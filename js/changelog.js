/*
 * What changed, in the order it reached the live app.
 *
 * Newest first. Every push to main is a release, so add an entry here in the
 * same change that ships it, written for whoever is reading it at 3am: what
 * they will notice, not what was refactored. Where a release changed nothing
 * they can see, say that plainly rather than dressing it up.
 *
 * Versions are semantic versioning 2.0.0 (https://semver.org). The spec asks
 * for a declared public API; nobody calls this app from code, so its public
 * API is what a parent can do in it and the shape of the records both phones
 * read:
 *
 *   MAJOR  something a parent could do stops working the way it did - a way
 *          in, a screen, a field or a figure is taken away or changes meaning
 *          - or older builds can no longer read the stored records.
 *   MINOR  something is added and everything already there still works.
 *   PATCH  a fix, or a change nobody using the app can see.
 *
 * There has been no major yet. The nearest thing was 1.3.1, where the emailed
 * sign-in link was hidden: it had stopped working — Supabase rate-limited it
 * — so taking it away fixed a dead end rather than removing something that
 * worked. Judge it that way next time too: a way out that was already broken
 * is a fix, a working one being removed is a major.
 */
window.CILLY_CHANGELOG = [
  {
    version: '1.22.2',
    date: '2026-12-22',
    title: 'Nothing you will notice',
    notes: [
      'The app now always uses the same version of the database library, instead of whatever its makers released last. A change on their side can no longer quietly bring back the \u201cCouldn\u2019t load the log\u201d problem.'
    ]
  },
  {
    version: '1.22.1',
    date: '2026-12-22',
    title: 'No more \u201cCouldn\u2019t load the log\u201d on opening',
    notes: [
      'Opening the app after a while could show \u201cCouldn\u2019t load the log\u201d and an empty home screen until you pressed refresh. It was never your connection: the database briefly turned away the phone\u2019s freshly renewed sign-in because its clock runs a second or two behind the sign-in server\u2019s. The app now waits a moment and asks again, so the log simply loads.',
      'If the notice ever does come back, the small line under it still says why.'
    ]
  },
  {
    version: '1.22.0',
    date: '2026-12-21',
    title: 'The sleep charts keep the same scale',
    notes: [
      'The scale up the side of Sleep trend and Time to settle no longer changes as you scroll or zoom. A bar is the same height wherever it is, so one week can be compared with another by eye.',
      'The scale is in hours and minutes you can read at a glance: 4h, 8h, 12h on Sleep trend, and 30m, 1h, 1h30 on Time to settle, with a line at each.',
      'An unusually long evening of settling no longer squashes every other day flat. It runs off the top of the chart with two cuts across it, and its real time is written above it. Tap it for the full detail as before.'
    ]
  },
  {
    version: '1.21.1',
    date: '2026-12-21',
    title: 'The sleep charts no longer get stuck',
    notes: [
      'If a finger slid off a chart while you were pinching, the chart could freeze half way between two days, and dragging then zoomed instead of scrolling. It now keeps track of each finger until it lifts, wherever that is, and always settles on whole days.',
      'Pinching works the same whichever way your fingers are angled, not only side to side.'
    ]
  },
  {
    version: '1.21.0',
    date: '2026-12-21',
    title: 'Scroll back and zoom out on the sleep charts',
    notes: [
      'Drag a finger sideways across Sleep trend or Time to settle to go back through earlier days. The two charts move together, so the same days are always lined up.',
      'Pinch either chart to fit more days in, up to about three months, or spread your fingers to get back to a closer view.',
      'Each bar now has its date under it as well as the day of the week. Zoomed out, only the Mondays are labelled, and a faint line marks the start of each week.',
      'The heading shows which dates you are looking at. Under it, \u201cBack to today\u201d lights up once you have scrolled away and brings you back to the latest days.'
    ]
  },
  {
    version: '1.20.3',
    date: '2026-12-21',
    title: 'The \u201cCouldn\u2019t load the log\u201d notice says why',
    notes: [
      'The notice can still appear when the app is first opened. Under it there is now a small line saying how many times it has tried and what went wrong. If you see it, a screenshot of that line is what is needed to fix it for good.'
    ]
  },
  {
    version: '1.20.2',
    date: '2026-12-16',
    title: 'The log loads by itself after a bad start',
    notes: [
      'If the phone had no signal for the first moments after opening, the app showed \u201cCouldn\u2019t load the log\u201d and stayed that way until you pressed refresh. It now gets going again on its own as soon as the connection is back.',
      'The same thing could leave the sign-in screen showing when you were still signed in. That is fixed too.'
    ]
  },
  {
    version: '1.20.1',
    date: '2026-12-12',
    title: 'The button on the home screen says what it does',
    notes: [
      'While he is asleep it said "Awake now", right beside the word Asleep, so it read as a second opinion on how he was rather than the thing that happens when you press it. It now says "Just woke up", which is also what the form it opens is called.'
    ]
  },
  {
    version: '1.20.0',
    date: '2026-12-12',
    title: 'His first year',
    notes: [
      'Insights \u2192 Share has His first year: the whole log read back as a page rather than a table. Every logged day drawn against the clock in one picture, his longest sleep and the day it happened, the night he went down and stayed down, the order he met his food, what was going on when weeks were hard, and how many times each of you reached for a phone.',
      'It says plainly which day the log starts on, because the months before that are not in it.',
      'It prints, for anyone who would rather have it on paper.'
    ]
  },
  {
    version: '1.19.0',
    date: '2026-12-12',
    title: 'The home screen answers the question you opened it with',
    notes: [
      'It opens on whether he is asleep or awake and how long it has been, in one figure big enough to read in the dark, with the button to change it underneath. Marking him down or awake no longer means finding the Sleep page first.',
      'Under it, today in four figures: naps, milk, meals and snacks. The six sections are still there, quieter, one line each.',
      'The labels that used to shout in capitals \u2014 AWAKE, NIGHT SO FAR, TODAY \u2014 are in sentence case, and the tiles say one thing in a sentence rather than three joined by dots.',
      'The header says how old he is instead of what the app is for.'
    ]
  },
  {
    version: '1.18.1',
    date: '2026-12-11',
    title: 'No more sign-in screen on opening',
    notes: [
      'Opening the app after a while could show the sign-in screen, or say the account was not on the family list, until you tapped refresh. You were never signed out: the phone just had not found its connection yet. It now waits for it and carries on by itself.',
      'If the log cannot load, it tries again on its own a few seconds later and whenever the phone comes back online, so you do not need to tap refresh.'
    ]
  },
  {
    version: '1.18.0',
    date: '2026-09-22',
    title: 'Snacks',
    notes: [
      'A Snacks section, alongside Solids: what he had between meals, with the same foods, times and notes.',
      'Snacks are deliberately left out of the meal count. Three meals and two rice cakes reads as three meals everywhere — on the home screen, in the figures, in the day-by-day table and in the day you open from the calendar, where snacks now have a column and a line of their own.',
      'Foods so far still covers both, because "when did he last have egg?" does not care whether it came at the table or in the buggy. The spreadsheet and the consultant log say which was which.'
    ]
  },
  {
    version: '1.17.0',
    date: '2026-09-21',
    title: 'Who logged it, and a shorter sleep form',
    notes: [
      'Every entry now has a Logged by switch, so when one of you writes up the other’s night the name on it can say so. It starts on whoever is signed in, and only appears once both of you are on the family list.',
      'The consultant log takes any period rather than stopping at 14 days: 3, 7, 14, 30 or 90 days, or everything logged so far. It works the same way as the spreadsheet on the Share tab.',
      'The "5m ago" and "10m before" shortcuts under the sleep times are gone. Nobody used them, and they stood between you and the Save button.',
      'Tapping the last bar on a chart no longer pushes its label off the side of the screen and leaves the page scrolling sideways.',
      'The name on an entry now comes from your Google account where there is one, so neither of you has to set it. A name typed in by hand still wins, and an account with nothing to go on falls back to the front of its email address.'
    ]
  },
  {
    version: '1.16.0',
    date: '2026-09-20',
    title: 'Nothing lost, the shape of his days, and Irish figures',
    notes: [
      'The age ranges now follow the HSE, so the app judges him the way a public health nurse here would: 10 to 12 hours a night and two naps of 1 to 2 hours at his age, rather than the narrower figures from parenting charts. Some days that read as short before will read as ordinary now, and his naps stop being flagged as long.',
      'An info button beside "Usual for his age" and the month grid opens every source behind the figures, with links: the HSE pages, the American Academy of Sleep Medicine consensus on 24-hour totals, the review behind treating night waking as normal, and the NHS. It also says plainly that wake windows come from parenting charts rather than any health service.',
      'A save that cannot reach the database no longer disappears. It waits on the phone, stays on screen, and goes up on the next open or as soon as the connection is back. A quiet line at the top says how many are waiting.',
      'Insights → Overview has The shape of his days: a row a day drawn against the clock, so you can see bedtime drifting, a night breaking in two, or a third nap creeping back — things a column of totals cannot show. Tap a row to open that day.',
      'Insights → Calendar has What was going on: mark teething, a cold, a week away, first days at nursery. Marked days carry a dot on the calendar, show in the day, and go into the consultant log as their own line, which is the first thing she asks about a rough week.'
    ]
  },
  {
    version: '1.15.1',
    date: '2026-09-20',
    title: 'An early night is a night, not a nap',
    notes: [
      'A sleep that started just before your night start counted as a nap, however long it ran. Going down at 5:55pm with night starting at 6 made 3h20 of night sleep into a nap, emptied that night and left the app blaming day sleep for the waking that followed.',
      'What counts as night sleep now looks at where the sleep actually happened: it is night if it started in your night hours, as before, or if most of it fell inside them. A late nap that merely runs past your night start is still a nap.',
      'Nothing that was counted as night sleep before changes, but a few past days may read differently now they are counted properly.'
    ]
  },
  {
    version: '1.15.0',
    date: '2026-09-19',
    title: 'Settings of your own, and Insights',
    notes: [
      'Summary is now Insights, in three tabs. Overview has the figures and how they compare with his age, Calendar has the month grid, and Share has the spreadsheet, the printout and the consultant log.',
      'Each tab carries only the control that belongs to it. The 1 week / 4 weeks / 12 weeks choice used to sit above a month grid and an export it never had anything to do with; it is on Overview now, with a line saying what it changes.',
      'Printing still prints all of it, whichever tab you are on.',
      'Settings is now in two parts: Shared, which both phones see, and Just for you, which is kept on your account and changes nothing on the other phone.',
      'Night mode and the time-to-settle chart have moved into Just for you, so one of you can have night mode without the other. Both keep whatever was set for them until you change them.',
      'Anything under Just for you takes effect as you tap it; Save is for the shared settings.',
      'A third section, About, says which version this phone is running and holds the change log.',
      'Appearance: System, Light or Dark. System is what the app has always done — it follows whatever your phone is set to. Light and dark are both proper themes; this just lets you pick one and stay there.',
      'The choice takes effect as you tap it, and the app opens in it next time rather than flashing the other one first.',
      'Night mode still takes over between your night times, whichever you choose.'
    ]
  },
  {
    version: '1.14.0',
    date: '2026-09-19',
    title: 'A month at a glance',
    notes: [
      'Summary has a calendar of the month, each day green, amber or red: green if he got the sleep usual for his age, amber within an hour of it, red further below. A day with nothing logged is left empty rather than marked red, and today is not judged until the night has finished.',
      'Every day shows its hours as well as its colour, and under the grid is the month in a line: how many days were enough, how many were short, and the average.',
      'Colour by total sleep, night sleep or naps. A run of short nights is easier to see than to remember.',
      'Tap a day to see that day in full — night, naps, feeds, meals and every sleep with its notes — then open it in the log to change anything.',
      'Arrows or a swipe move between months, back as far as the first thing logged. Printing the Summary now includes the month.'
    ]
  },
  {
    version: '1.13.0',
    date: '2026-09-19',
    title: 'Night mode is now your choice',
    notes: [
      'Night mode has moved into Settings, and it starts off. Until you switch it on, the app looks the same at 3am as it does at noon.',
      'Switched on, it works as before: between your night times the screen dims and the Sleep page drops to the toggle and the card, with "Show the rest" to bring everything back.',
      'The choice is shared, like every other setting, so both phones follow it.'
    ]
  },
  {
    version: '1.12.1',
    date: '2026-09-19',
    title: 'Blank screen at night fixed',
    notes: [
      'Opening a sleep during night hours showed a dark, empty screen instead of the form. Tapping asleep did the same. The rule that strips the Sleep page back at night was also hiding the form itself.'
    ]
  },
  {
    version: '1.12.0',
    date: '2026-09-19',
    title: 'The consultant log as a Word file',
    notes: [
      'Save as Word writes a real .docx with the table in it, ready to attach to an email.',
      'The log is now strictly the two columns she asks for: every row is one event, the date and time on the left and what happened on the right. The per-day heading rows have gone; the day totals are still on the Summary page.'
    ]
  },
  {
    version: '1.11.0',
    date: '2026-09-19',
    title: 'A log for the sleep consultant',
    notes: [
      'Summary has a Consultant log: the last 3, 7 or 14 days written out as a table, a line per event in order, saying what happened and what the notes say about how he was.',
      'Print it, save it as a PDF, or copy it and paste it straight into the document with its columns intact.',
      'It says how many sleeps in the stretch have no settling or waking note, since those lines come out as times only.'
    ]
  },
  {
    version: '1.10.1',
    date: '2026-09-19',
    title: 'Doses in millilitres',
    notes: [
      'The dose on a medicine entry is a number of millilitres rather than free text, so "2.5" and "2.5ml" and "2.5 ML" cannot all mean the same thing. Anything already logged keeps its number.'
    ]
  },
  {
    version: '1.10.0',
    date: '2026-09-19',
    title: 'Medicine is on',
    notes: [
      'The Medicine page is now switched on here: doses, and when the next one may be given, shared between both phones.'
    ]
  },
  {
    version: '1.9.0',
    date: '2026-09-19',
    title: 'Medicine, longer trends, food history and a night mode',
    notes: [
      'Medicine: a page for what was given, with the next dose worked out from the gap you enter. It shows both of you the same times, so nobody gives a second dose too early. Switched on per environment once its table exists.',
      'Summary covers 1 week, 4 weeks or 12 weeks. Longer stretches show a row a week rather than a row a day, which is where a change of pattern shows up.',
      'Solids has a Foods so far list: every food, when it was last given and how many times, with a search box for "when did he last have egg?".',
      'Night mode: between your night times the app dims and the Sleep page drops to the toggle and the card. "Show the rest" brings everything back.'
    ]
  },
  {
    version: '1.8.2',
    date: '2026-09-19',
    title: 'Version numbers now mean something',
    notes: [
      'Versions follow semantic versioning: the first number changes when something you could do stops working the way it did, the second when something is added, the third for fixes.',
      'Every past release has been renumbered to match, so the numbers in this list have changed. Nothing about the app itself changed with this update.'
    ]
  },
  {
    version: '1.8.1',
    date: '2026-09-19',
    title: 'Staying where you were',
    notes: [
      'Opening a sleep, feed or meal from a log no longer throws the page behind it back to the top. Saving or cancelling leaves you where you were reading.'
    ]
  },
  {
    version: '1.8.0',
    date: '2026-09-19',
    title: 'Settling times',
    notes: [
      'A put-down time that cannot come before the sleep is now refused when you save, rather than quietly producing no settling time at all.',
      'A put-down more than three hours before they fell asleep asks whether that is right before saving it.',
      'A sleep already saved with times that do not fit says so on the entry, so it can be found and corrected.',
      'A sleep with no put-down time says "No put-down" rather than showing nothing, and the form says what a put-down time is for. It is still optional.',
      'Time to settle adds up all the settling in a day instead of averaging it. Settings can switch it back to the average per sleep.'
    ]
  },
  {
    version: '1.7.0',
    date: '2026-09-18',
    title: 'This change log',
    notes: [
      'Settings has a Change log button listing every update so far.'
    ]
  },
  {
    version: '1.6.0',
    date: '2026-09-18',
    title: 'What the age comparison rests on',
    notes: [
      '"Usual for his age" now says how many of the last 7 days it is based on.',
      'Each row shows its own day count, and below three days gives no verdict at all rather than one it cannot support.'
    ]
  },
  {
    version: '1.5.0',
    date: '2026-09-18',
    title: 'One way to log, and a check before deleting',
    notes: [
      'Milk and solids now open from a card at the top of the page, the same as sleep.',
      'Every form opens over the page instead of scrolling to it.',
      'Saving shows a short confirmation naming what was logged, then closes the form.',
      'Deleting asks first, and says what is about to go.'
    ]
  },
  {
    version: '1.4.0',
    date: '2026-09-18',
    title: 'The sleep guide learned about night',
    notes: [
      'Wake windows no longer run during night hours. A night waking shows night sleep so far and says to settle them back, rather than counting down to a sleep three hours away.',
      'After 45 minutes awake at night it shows what was logged that day, since a long waking usually starts with too much day sleep or a late last nap.',
      'Sleep ranges now come from a by-age model, with separate gaps before the first nap, between naps and before bed.',
      'Bedtime is aimed at your night start, or at the usual range for his age. New choice in Settings.',
      'Summary compares the week with the usual night, nap and total sleep for his age.'
    ]
  },
  {
    version: '1.3.2',
    date: '2026-09-18',
    title: 'Bedtime, not a nap',
    notes: [
      'A sleep window falling inside night hours is called bedtime rather than a nap, and a daytime window stops at night start.'
    ]
  },
  {
    version: '1.3.1',
    date: '2026-09-18',
    title: 'Google sign-in only',
    notes: [
      'The emailed sign-in link is hidden. Google is the only way in, which stopped the rate-limit errors.'
    ]
  },
  {
    version: '1.3.0',
    date: '2026-09-17',
    title: 'Sleep edits and bottle feeds',
    notes: [
      'Edit a sleep while it is still running, without ending it.',
      'A wake time earlier than the asleep time is now refused.',
      'Feeds are breast by default, with a Bottle feed tick box and an amount in ml or fl oz.',
      'Settings opens as a blurred overlay with a close button.',
      'The milk column in the day-by-day table counts feeds rather than adding millilitres.'
    ]
  },
  {
    version: '1.2.3',
    date: '2026-09-17',
    title: 'Behind the scenes',
    notes: [
      'Nothing to see. An automatic check now blocks any email address or key from reaching the public code.'
    ]
  },
  {
    version: '1.2.2',
    date: '2026-09-17',
    title: 'Fairer averages',
    notes: [
      'Day-by-day averages skip days with nothing logged, so a missed day no longer drags the average down.'
    ]
  },
  {
    version: '1.2.1',
    date: '2026-09-17',
    title: 'Blank Summary fixed',
    notes: [
      'An update could leave a phone running a new page with old code, which showed Summary as a blank screen. Each release now carries its own version.'
    ]
  },
  {
    version: '1.2.0',
    date: '2026-09-17',
    title: 'Summary and export',
    notes: [
      'Weekly summary, with each figure compared against the week before.',
      'Export to a spreadsheet, or print the page for the health visitor or GP.',
      'Every entry shows whether Mum or Dad logged it.'
    ]
  },
  {
    version: '1.1.1',
    date: '2026-09-17',
    title: 'Text fix',
    notes: [
      'Fixed the odd characters that were showing up in place of dashes and quotation marks.'
    ]
  },
  {
    version: '1.1.0',
    date: '2026-09-17',
    title: 'Sign in with Google',
    notes: [
      'Added Continue with Google, alongside the emailed link.'
    ]
  },
  {
    version: '1.0.0',
    date: '2026-09-17',
    title: 'First version',
    notes: [
      'Sleep, milk and solids in one app, shared between both phones.',
      'One tap for asleep and awake, with notes on how settling and waking went.',
      'Sleep trend and time-to-settle charts.',
      'Installs on the home screen and keeps working offline.'
    ]
  }
];
