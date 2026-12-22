/*
 * Storage adapters. The app talks to a store through three calls:
 *   load()            -> Promise<state>
 *   apply(ops, state) -> Promise<void>   persist a batch of ops (the app has
 *                                         already applied them to `state`)
 *   onChange(cb)      -> called with a fresh state when another tab or device
 *                        changes the data
 * The Supabase store adds getSession / onAuth / signIn / signOut.
 */
(function(){
  var STATE_KEY = 'cilly-log.state';
  // One app_state row per person: 'prefs:someone@example.com'. The key is the
  // address they signed in with, so the rows cannot collide and each phone
  // reads only its own.
  var PREFS_PREFIX = 'prefs:';

  function emptyState(){
    return {
      status: { asleep: false, since: null, settleNotes: '', putDown: '' },
      // bedtimeBasis: 'night' aims bedtime at nightStart, 'age' at the
      // published range for the age band. See bedtimeRange in js/app.js.
      // settleView and nightMode were shared before they became one person's
      // choice. They stay here as the value a phone inherits until whoever is
      // on it picks for themselves - see personalChoice in js/app.js.
      settings: {
        dob: '', nightStart: '19:00', nightEnd: '06:00', milkUnit: 'ml',
        bedtimeBasis: 'night', settleView: 'total', nightMode: false
      },
      // Settings are shared: both phones read the same row. Preferences are
      // not - they are stored per signed-in person, so one parent choosing a
      // light app does not change the other's.
      prefs: { theme: 'system' },
      entries: [],
      feeds: [],
      solids: [],
      meds: [],
      // What was going on: teething, a cold, a week away. Few enough to live
      // in one app_state row rather than a table of their own, which keeps
      // them working on any database without a migration. If they ever grow
      // past a handful a month, give them a table.
      markers: [],
      // email -> display name ("Dad", "Mum"), loaded from the database so no
      // personal addresses live in this repo.
      people: {},
      me: ''
    };
  }

  function normalize(s){
    s = s && typeof s === 'object' ? s : {};
    var base = emptyState();
    s.status = Object.assign(base.status, s.status || {});
    s.settings = Object.assign(base.settings, s.settings || {});
    s.prefs = Object.assign(base.prefs, s.prefs || {});
    s.entries = Array.isArray(s.entries) ? s.entries : [];
    s.feeds = Array.isArray(s.feeds) ? s.feeds : [];
    s.solids = Array.isArray(s.solids) ? s.solids : [];
    s.meds = Array.isArray(s.meds) ? s.meds : [];
    s.markers = Array.isArray(s.markers) ? s.markers : [];
    s.people = s.people && typeof s.people === 'object' ? s.people : {};
    s.me = typeof s.me === 'string' ? s.me : '';
    return s;
  }

  // ---------------------------------------------------------------
  // Local store: one browser, one device. Used until Supabase is set up.
  // ---------------------------------------------------------------
  function localStore(){
    var listeners = [];
    function read(){
      try {
        var raw = window.localStorage.getItem(STATE_KEY);
        return normalize(raw ? JSON.parse(raw) : null);
      } catch (e) {
        return emptyState();
      }
    }
    window.addEventListener('storage', function(ev){
      if (ev.key !== STATE_KEY) return;
      var next = read();
      listeners.forEach(function(cb){ cb(next); });
    });
    return {
      kind: 'local',
      load: function(){ return Promise.resolve(read()); },
      apply: function(ops, state){
        try {
          window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
          return Promise.resolve();
        } catch (e) {
          return Promise.reject({ code: 'storage_failed', message: String(e) });
        }
      },
      onChange: function(cb){ listeners.push(cb); }
    };
  }

  // ---------------------------------------------------------------
  // Supabase store: shared between everyone who is signed in and allowed.
  // ---------------------------------------------------------------
  function supabaseStore(cfg){
    // A phone coming back from sleep can hand out a connection that is already
    // dead, and a request on it may never answer. Nothing in the client gives
    // up on its own, so the whole load would wait for good. Give every request
    // a limit; running out counts as a network failure and is retried.
    var REQUEST_LIMIT_MS = 15000;
    // Just after the app renews its sign-in on opening, the database can
    // turn the new token away with PGRST303, "JWT issued at future": the
    // sign-in server's clock is a little ahead of the database's, so by the
    // database's reckoning the token has not been issued yet. A second or two
    // later it is accepted. That was the "Couldn't load the log" on opening,
    // so wait and send the same request again rather than report a failure.
    var EARLY_TOKEN_WAITS_MS = [1000, 2000, 4000];
    function isEarlyToken(res){
      if (res.status !== 401) return Promise.resolve(false);
      return res.clone().json()
        .then(function(body){ return !!body && body.code === 'PGRST303'; })
        .catch(function(){ return false; });
    }
    function fetchWithLimit(input, init){
      var url = input && input.url ? input.url : String(input);
      if (url.indexOf('/rest/v1/') < 0) return fetchOnce(input, init);
      var attempt = 0;
      function send(){
        return fetchOnce(input, init).then(function(res){
          if (attempt >= EARLY_TOKEN_WAITS_MS.length) return res;
          return isEarlyToken(res).then(function(early){
            if (!early) return res;
            var wait = EARLY_TOKEN_WAITS_MS[attempt++];
            return new Promise(function(r){ setTimeout(r, wait); }).then(send);
          });
        });
      }
      return send();
    }
    function fetchOnce(input, init){
      if (typeof AbortController === 'undefined') return fetch(input, init);
      init = init || {};
      var controller = new AbortController();
      var timer = setTimeout(function(){ controller.abort(); }, REQUEST_LIMIT_MS);
      if (init.signal){
        if (init.signal.aborted) controller.abort();
        else init.signal.addEventListener('abort', function(){ controller.abort(); });
      }
      return fetch(input, Object.assign({}, init, { signal: controller.signal }))
        .finally(function(){ clearTimeout(timer); });
    }
    var client = window.supabase.createClient(cfg.url, cfg.anonKey, { global: { fetch: fetchWithLimit } });
    var listeners = [];
    var channel = null;
    var reloadTimer = null;

    function rowToSleep(r){
      return { id: r.id, date: r.date, start: r.start_time, end: r.end_time,
        putDown: r.put_down || '', settleNotes: r.settle_notes || '', wakeNotes: r.wake_notes || '',
        createdBy: r.created_by || '' };
    }
    function sleepToRow(e){
      return { id: e.id, date: e.date, start_time: e.start, end_time: e.end,
        put_down: e.putDown || '', settle_notes: e.settleNotes || '', wake_notes: e.wakeNotes || '',
        created_by: e.createdBy || null };
    }
    function rowToFeed(r){
      var amount = r.amount_ml == null ? null : Number(r.amount_ml);
      return { id: r.id, date: r.date, time: r.time,
        // Rows logged before bottles and breast feeds were told apart: an
        // amount meant a bottle.
        kind: r.kind || (amount ? 'bottle' : 'breast'),
        amountMl: amount, notes: r.notes || '', createdBy: r.created_by || '' };
    }
    function feedToRow(f){
      return { id: f.id, date: f.date, time: f.time, kind: f.kind || 'breast',
        amount_ml: f.amountMl == null ? null : f.amountMl,
        notes: f.notes || '', created_by: f.createdBy || null };
    }
    function rowToSolid(r){
      return { id: r.id, date: r.date, time: r.time, foods: Array.isArray(r.foods) ? r.foods : [],
        // Rows written before snacks existed, and by any build without the
        // column, are meals - which is what they were.
        kind: r.kind === 'snack' ? 'snack' : 'meal',
        notes: r.notes || '', createdBy: r.created_by || '' };
    }
    function solidToRow(s){
      return { id: s.id, date: s.date, time: s.time, foods: s.foods || [],
        kind: s.kind === 'snack' ? 'snack' : 'meal',
        notes: s.notes || '', created_by: s.createdBy || null };
    }
    function rowToMed(r){
      return { id: r.id, date: r.date, time: r.time, name: r.name || '', dose: r.dose || '',
        gapMin: r.gap_min == null ? null : Number(r.gap_min),
        notes: r.notes || '', createdBy: r.created_by || '' };
    }
    function medToRow(m){
      return { id: m.id, date: m.date, time: m.time, name: m.name || '', dose: m.dose || '',
        gap_min: m.gapMin == null ? null : m.gapMin,
        notes: m.notes || '', created_by: m.createdBy || null };
    }

    var TABLE = { entries: 'sleeps', feeds: 'feeds', solids: 'solids', meds: 'meds' };
    var TO_ROW = { entries: sleepToRow, feeds: feedToRow, solids: solidToRow, meds: medToRow };

    function isMissingColumn(error, column){
      if (!error) return false;
      if (error.code === '42703') return true;
      return String(error.message || '').indexOf(column) >= 0;
    }

    var myEmail = '';
    async function whoAmI(){
      if (myEmail) return myEmail;
      var r = await client.auth.getUser();
      myEmail = r.data && r.data.user && r.data.user.email ? r.data.user.email.toLowerCase() : '';
      return myEmail;
    }

    // Supabase keeps the session in localStorage under sb-<project>-auth-token.
    function hasStoredSession(){
      try {
        for (var i = 0; i < localStorage.length; i++){
          var k = localStorage.key(i);
          if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true;
        }
      } catch (e) {}
      return false;
    }

    // The access token lasts an hour, so opening the app after a while means
    // swapping it for a new one first. On a phone that has just woken up the
    // network is often not ready for that, and the swap fails: Supabase then
    // reports no session even though the sign-in is still good and is kept.
    // So a missing session with one still stored is tried again a few times
    // before anyone is told they are signed out.
    //
    // Supabase remembers a failed renewal for a minute and hands the same
    // failure back to anyone who asks again with the same token, without
    // asking the server. That turned every retry here, and every retry of the
    // load, into the failure from the moment the app opened, so the log only
    // came back when the page was reloaded. Forget it before each try.
    function forgetFailedRefresh(){
      if (client.auth && 'lastRefreshFailure' in client.auth) client.auth.lastRefreshFailure = null;
    }
    // What the last renewal said when it failed, for the reason line under
    // the "Couldn't load" notice. Error text only: never a token.
    var lastAuthError = '';
    function describe(error){
      if (!error) return '';
      var bits = [error.name, error.status, error.code, error.message].filter(function(b){ return b !== undefined && b !== null && b !== ''; });
      return bits.join(' ').slice(0, 160);
    }
    async function getSession(){
      lastAuthError = '';
      var delays = [0, 800, 2000, 4000];
      for (var i = 0; i < delays.length; i++){
        if (delays[i]) await new Promise(function(r){ setTimeout(r, delays[i]); });
        forgetFailedRefresh();
        var r = await client.auth.getSession();
        var session = r.data ? r.data.session : null;
        if (session) return session;
        if (r.error) lastAuthError = describe(r.error);
        if (!hasStoredSession()) return null;
        forgetFailedRefresh();
        var fresh = await client.auth.refreshSession().catch(function(e){ return { error: e }; });
        if (fresh && fresh.data && fresh.data.session) return fresh.data.session;
        if (fresh && fresh.error) lastAuthError = describe(fresh.error);
        if (!hasStoredSession()) return null;
      }
      return null;
    }

    async function load(){
      // Without a session every query runs as anonymous and comes back empty
      // rather than failing, which would show an empty log. Fail instead.
      if (!(await getSession())){
        throw new Error('sign-in not renewed' + (lastAuthError ? ': ' + lastAuthError : ''));
      }
      var results = await Promise.all([
        client.from('sleeps').select('*'),
        client.from('feeds').select('*'),
        client.from('solids').select('*'),
        client.from('app_state').select('*')
      ]);
      var tables = ['sleeps', 'feeds', 'solids', 'app_state'];
      for (var i = 0; i < results.length; i++){
        if (results[i].error) throw new Error(tables[i] + ': ' + describe(results[i].error));
      }
      var state = emptyState();
      state.entries = results[0].data.map(rowToSleep);
      state.feeds = results[1].data.map(rowToFeed);
      state.solids = results[2].data.map(rowToSolid);
      // Medicine arrived after the other tables. A database that has not had
      // the migration run simply has no doses, rather than failing to load.
      var meds = await client.from('meds').select('*');
      state.meds = meds.error ? [] : meds.data.map(rowToMed);
      // Everyone's preferences live in the same table, one row each, keyed by
      // the address they signed in with. Only this person's row is read, so
      // the other parent's choices never reach this phone.
      var me = await whoAmI();
      results[3].data.forEach(function(row){
        if (row.key === 'status') state.status = Object.assign(state.status, row.value || {});
        if (row.key === 'settings') state.settings = Object.assign(state.settings, row.value || {});
        if (row.key === 'markers' && Array.isArray(row.value)) state.markers = row.value;
        if (me && row.key === PREFS_PREFIX + me) state.prefs = Object.assign(state.prefs, row.value || {});
      });
      // Names are a nicety: if there are none to be had, entries simply show
      // no chip. family_names() takes them from the Google profile behind each
      // account, which the browser cannot read for itself; a database that has
      // not had supabase/migrations/004_family_names.sql run falls back to
      // whatever was typed into the table.
      var names = await client.rpc('family_names');
      if (names.error) names = await client.from('allowed_users').select('email, display_name');
      if (!names.error && names.data){
        names.data.forEach(function(row){
          if (row.email && row.display_name) state.people[String(row.email).toLowerCase()] = row.display_name;
        });
      }
      state.me = await whoAmI();
      return normalize(state);
    }

    async function apply(ops){
      var me = await whoAmI();
      for (var i = 0; i < ops.length; i++){
        var op = ops[i], res = null;
        if (op.type === 'upsert'){
          if (!op.record.createdBy) op.record.createdBy = me;
          var row = TO_ROW[op.collection](op.record);
          res = await client.from(TABLE[op.collection]).upsert(row);
          // A database that predates a column still accepts the entry; it
          // just stores less about it.
          var optional = ['created_by', 'kind'];
          for (var c = 0; c < optional.length; c++){
            if (res.error && isMissingColumn(res.error, optional[c])){
              delete row[optional[c]];
              res = await client.from(TABLE[op.collection]).upsert(row);
            }
          }
        }
        else if (op.type === 'delete') res = await client.from(TABLE[op.collection]).delete().eq('id', op.id);
        else if (op.type === 'status'){
          if (op.status.asleep && !op.status.createdBy) op.status.createdBy = me;
          res = await client.from('app_state').upsert({ key: 'status', value: op.status });
        }
        else if (op.type === 'settings') res = await client.from('app_state').upsert({ key: 'settings', value: op.settings });
        else if (op.type === 'markers') res = await client.from('app_state').upsert({ key: 'markers', value: op.markers });
        else if (op.type === 'prefs'){
          // Nothing to write to if we do not know who this is; the choice
          // still applies on this device from its own cache.
          if (me) res = await client.from('app_state').upsert({ key: PREFS_PREFIX + me, value: op.prefs });
        }
        if (res && res.error) throw res.error;
      }
    }

    function scheduleReload(){
      if (reloadTimer) clearTimeout(reloadTimer);
      reloadTimer = setTimeout(function(){
        load().then(function(next){ listeners.forEach(function(cb){ cb(next); }); }).catch(function(){});
      }, 250);
    }

    function subscribe(){
      if (channel) return;
      channel = client.channel('cilly-log-changes');
      ['sleeps', 'feeds', 'solids', 'meds', 'app_state'].forEach(function(table){
        channel.on('postgres_changes', { event: '*', schema: 'public', table: table }, scheduleReload);
      });
      channel.subscribe();
    }

    return {
      kind: 'supabase',
      load: load,
      apply: apply,
      onChange: function(cb){ listeners.push(cb); subscribe(); },
      getSession: getSession,
      hasStoredSession: hasStoredSession,
      // true or false when the database answered, null when it could not be
      // asked. A request sent without a live session goes out as anonymous and
      // is told "no", which is not the same as this account not being allowed.
      isAllowed: async function(){
        if (!(await getSession())) return null;
        var r = await client.rpc('is_family');
        if (r.error) return null;
        return r.data === true;
      },
      onAuth: function(cb){
        client.auth.onAuthStateChange(function(event, session){ cb(session, event); });
      },
      signIn: function(email){
        var redirect = window.location.origin + window.location.pathname;
        return client.auth.signInWithOtp({ email: email, options: { emailRedirectTo: redirect } });
      },
      signInWithGoogle: function(){
        var redirect = window.location.origin + window.location.pathname;
        return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirect } });
      },
      signOut: function(){ return client.auth.signOut(); }
    };
  }

  window.CillyStore = {
    emptyState: emptyState,
    normalize: normalize,
    local: localStore,
    supabase: supabaseStore
  };
})();
