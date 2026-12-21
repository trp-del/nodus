# Record: review of the node and the links sections

A running record, written as the work went. The report (REPORT.md) is written from this.

## Setup

- Date: 21 December 2026 (the container's clock; work started 08:56 UTC).
- Branch reviewed: `main` at `fd2783e` ("Merge pull request #108"), plugin **0.128.2** (package.json and the frame's
  address `nodus_index.html?__v__=0.128.2`). The newest notes in the README are "Fixed in 0.128.2: the grey boxes reach a
  little past the dates". `HANDOFF.md` ends with 0.122.0's notes (it lags the README).
- Logseq **2.0.4** (Linux AppImage, `get_app_info` → `{"version":"2.0.4","supportDb":true}`; Electron 42, Chrome 148),
  headless under Xvfb in the cloud container, debugging port 9333, started with `sh tools/virtual/start.sh`.
  (The first start failed on a dpkg lock held by its own first try; the first copy came up and is the one used throughout.)
- Test graph: `node tools/ontology-graph.js --port 9333` (35 tags, 27 properties, 49 nodes) and `node tools/virtual/real-seed.js`.
  The plugin registered from the repository folder (the same call `tools/virtual/real.js` makes); 29 parts started.
- Window: 1280 × 900 points at scale 1 for every measurement (1280 × 820 for the first looks), 900 wide for the narrow pass.
  Theme: Logseq's light and dark (`set_theme_mode`).
- Made-up test notes (tools/seed.js, seed2.js, seed3.js):
  - **Review: Node kinds**: plain one line; two and three lines; a link inside the words; one tag (Call, with a note under
    it); two tags (Call, Project); a long tag ("Correspondence with the regional planning office"); a Bill payment with
    four properties filled (Dollar Amount, Bill Occurence of, Installment, ID: the first two drawn along the line by
    Logseq, the other two laid on a line by the plugin) and 2 empty; one with Notes (a text on a line of its own) and 5 empty;
    one with none filled (6 empty); a task; a task with Deadline; with Scheduled; with Task of (the plugin's property); a
    finished task; a folded bullet with three under it; an unfolded one with three levels; a last plain bullet.
  - **Review: Linked kinds**: the same kinds again (14), each with "Related to: Review: Middle"; **Review: Middle** has
    "Part of: Review: Hub". So each kind is a row in Middle's Direct Page Links and in Hub's Derived links.
  - **Review: Dana Okafor** (Person, a note, three properties): four calls "Related to" her (+1 on the journal day), a
    project "Made by" her, three bullets that name her inside their words (Mentioned in), a letter related to one of the
    calls (a Derived link). **Review: One link** (one), **Review: No links** (none), **Review: Busy place** (named by 210
    bullets: Call, Correspondence, Waiting in turn).
  - The journal day Dec 21st, 2026: a task, a task Doing, a tagged call, a plain bullet, a finished task.
- Console: a listener (tools/listen.js) attached from 08:58 to the end to Logseq's page and every frame in it (the
  plugin's frame included): console messages, page errors, failed requests, HTTP errors, CDP's Log domain, uncaught
  exceptions, and an `unhandledrejection` hook put into both frames. Each line carries the action running at that moment
  (tools write it to action.txt). It was restarted once at 09:13 (a few seconds' gap) to label the frames' hooks; its
  working was checked twice with deliberate probe messages and one deliberate rejection in the plugin's frame (marked
  "rv-probe" in data/console.jsonl; they are mine, not the plugin's).

## How numbers were read

- Boxes: `getBoundingClientRect()` with the scroll of the element's own scroller added back.
- Base line: a `Range` around the first letter gives the text box; its top plus the font's ascent
  (`measureText().fontBoundingBoxAscent` for the computed font) is the base line. The Range's height was checked equal to
  ascent + descent for every part measured (it was, to 0.1), so the font named is the one drawn.
- Middle of small letters (x-middle): the base line minus half the x-height (`actualBoundingBoxAscent` of "x").
- Ink and contrast: the computed colour, its alpha, times every ancestor's opacity, laid over every background from the
  page up to the element; contrast is WCAG's ratio of that ink to that ground. For a drawn mark (a dot, a circle, an arrow)
  the fill, stroke or background, and for the plugin's dot the `::before` that draws it (its size, its own opacity .8).
- The fold arrows are hidden until pointed at (opacity 0): at rest they read as contrast 1; their places are still exact.
- Movement: tools/move.js, built on the skill's record.js: every animation frame (every 16.7–17.4 ms here), the place
  (scroll added back), height and, for the faint pieces, opacity of every line on screen; a MutationObserver for what
  was put in and taken out; `transitionstart`/`transitionrun`/`animationstart` with their lengths; where the keys are and
  where the caret is. "Jump": a line that moved 3 points or more in one or two frames. "Still": the last change to the
  page's markup after the action.

## Part 1: every kind at rest

Places listed from the README's features, the commands (`lk-todo`, `lk-todo-side`, `lk-search`, `lk-search-side`,
`lk-relations-find`, …) and the page itself:

1. the node's page; 2. a journal day, alone and in the journals feed; 3. zoomed into the node; 4. the right sidebar at its
default width (512) and at its narrowest (350, by dragging its edge); 5. a row in Direct Page Links, closed and opened in
place; 6. a value opened inside an opened row; 7. a row in Derived links and its grey band; 8. Mentioned in; 9. Todo in the
sidebar and as its own page; 10. the quick Search (Cmd-K) and Search in the sidebar; 11. a tag's page (Logseq's table of
its nodes); 12. Timeline (a view of a list, from its date menu). Recent and Favorites in the left sidebar list pages only,
not bullets, so they hold no node to compare.

Data: `data/rest-light-1280.json`, `data/rest-dark-1280.json`, `data/rest-light-900.json`; tables made from them by
tools/analyze.js: `data/tables-light-1280.md`, `data/tables-dark-1280.md`, `data/tables-light-900.md`.

### Part 1 results (light, 1280 wide, unless said)

Dark (1280) and 900 wide were measured the same way. Every relative number (section 2 of the tables) is the same in dark
as in light, to the tenth, except where the words wrap differently (one three-line bullet is four lines in dark: 76 → 100
tall). At 900 wide the only changes are wrapping: in the sidebar a tag goes to a third line under longer words (tag base
47.5 under the words' instead of 23.5), a folded bullet's summary wraps (28 → 52). Name→value 8.1 → 8.0.

**Same everywhere (good):**

| measure | value | where |
|---|---|---|
| dot centre → first letter of the words | 12 | every place, every kind without a status |
| dot middle − middle of the small letters | −1.5 | pages, journal, zoom, sidebar, all link rows; −1 in Todo and Search |
| tag base line − words base line | −0.5 | every place the tag is beside the words |
| number of empty properties, middle − tag's middle | −0.5 (dark too) | every place it shows |
| gap tag → number of empty properties | 9 | every place |
| tag look | PT Serif 14.72 (0.92 of 16), grey 122,120,115, contrast 4.3 | every place (4.2 inside an opened row, its ground is the grey box) |
| dot | 6.4 drawn, grey 210, contrast 1.5 | pages and link rows; Search 144 grey, contrast 2.9 (see below) |

**Differ between places (candidates):**

| what | place A | place B | numbers |
|---|---|---|---|
| words' ink | the bullet on its page, journal, zoom, sidebar: 23,23,23 (17.5) | the same bullet in Direct Page Links, Derived links, Mentioned in, opened rows: 67,63,56 (10.2; 9.6 in the grey box) | dark: both 164,181,182 — equal |
| words' size | 16 everywhere | Todo 14, Search 14 | |
| a task's words after the status circle | 34 from the dot (status gap 4) on pages | 36 (status gap 5) in every list of the plugin | 2 |
| property name size | 12.18 on a bullet (page, journal, zoom, sidebar) | 13.0 in an opened row; 13.92 at a page's top | 3 sizes |
| property value size | 14 on bullets and in rows | 16 at a page's top | |
| a number value's ink | "120" 23,23,23 (17.5) | other values of the same bullet 67,63,56 (10.2) | same bullet, same line |
| name → value | 8.1 along a line | 23 / 22.2 / 38.8 / 54.2 in opened rows (one column per bullet, decided 5 Dec) | |
| name−value base line | +1 (value 1 lower) on bullets | −1 in opened rows for text values, +1 for others | within one opened row: 2 apart |
| words → first property line | 8 on a page | 6 in an opened row; 32 in the sidebar (tags under the words, decided) | |
| status circle | Logseq's checkbox mark, 14, contrast 3.6 | the plugin's 16 circle in rows, contrast 3.6; done green 2.3; doing yellow 1.7 | |
| the dot in Search | 144 grey, contrast 2.9 | 210 grey, 1.5 everywhere else | |
| tags inside an opened row | none on the node itself (its type heading above says it) | the second tag (Project) shows in a closed row beside the words | |
| row pitch | Direct Page Links 28 | Derived links 30 (its "via" press is 25 tall); Mentioned in 46 (two lines); Todo 56 (46 + 10, decided); Search 46 | |
| number of empty properties | contrast 1.9 (grey 187 at 50 % on 70 %) | | lowest-contrast word-like mark of all |
| note line | contrast 3.0 | via 11 px, contrast 3.0 | |

Places with nothing of a bullet's to compare: Recent and Favorites (pages only), Timeline and the tag's table (Logseq's own
cells; the plugin's tag face 13 Fragment 500 contrast 4.4 for the "self" name in the tag table).

## Part 2: writing in a node and leaving it

Tool: tools/write.js, every action done twice, each recorded frame by frame (tools/move.js); a press into the words is
followed by Escape, recorded too ("leaving by Escape"). Data: `data/write-page.json/.md`, `data/write-row.json/.md`,
`data/write-sidebar.json/.md` (+ `write-sidebar-task.*`, the task again after it had been below the window's edge in the
first run), `data/write-zoomed|journal|linkedpage.*`; summary table: `data/write-summary.md` (tools/write-an.js).
Kinds: plain, one tag + a note line, tag + filled properties + number of empty ones, a task with a deadline, a tag with
only empty properties. Logs: `data/run-write-*.log`.

### What moved

| place | action | moved | how |
|---|---|---|---|
| page, journal, zoom, sidebar | press at start / middle / end, then Escape | nothing | caret lands on the letter pressed (11 of 11, 17 of 17, 12 of 12…), start 0, end = last letter; one exception: a bullet whose words end in a link-like value, end gave 24 of 25 |
| page, sidebar | leave by a press on another bullet, on the empty page, by Down | nothing | |
| **opened row (Direct Page Links)** | **press anywhere in the words of a tagged bullet** | **19–22 lines, 24 down, in one frame, 40–80 ms after the press** | bullet 73 → 97 (one tag) or 168 → 192 (tag + properties); the tag, hidden at rest, appears under the words: it moves 195.5 left (Call) / 144.5 left (Bill payment) in that frame |
| **opened row** | **leave by Escape, another bullet, the empty page, or Down** | **the same 19–22 lines, 24 up, in one frame** | 38–84 ms after |
| opened row | the same with a task that has no tag | nothing | the cause: only a tag makes the new line |
| opened row | " #Waitin" + Return on a bullet with only empty properties | the number of empty ones jumps 820.5 left in one frame | it goes with the new tag |
| opened row | " #Waitin" + Return on the task | 14 lines 24 down, one frame | the new tag line |
| page, sidebar | " #Waitin" + Return on a bullet with a tag | the tag already there jumps 59 left (page) / the number 59 right (sidebar), one frame, ~2.4 s after the first key (at the Return) | the new tag takes its place: Logseq's |
| page, sidebar | Tab then Shift-Tab | the bullet slides 30 in and out over 120–320 ms | Logseq's own easing |
| page, row, sidebar | Return in the middle, then Backspace | 13–33 lines (the new bullet and back) | expected: the split itself |
| sidebar | Return + Backspace on the bullet with properties | it stayed 24 taller after (108 → 132), both runs after the first | see "Left behind" under the next heading |
| sidebar | press on a tag (Bill payment) | the number of empty ones moves 17 right in one frame | |
| every place | press into any bullet | the words' box moves up 2 (e.g. 175 → 173) while written in, back on leaving | checked separately for the base line: see below |

The tag menu while writing " #Waitin" is rebuilt at every letter (5–8 times, each replaced within 200 ms); after the
Return a menu with "Today, Tomorrow, Yesterday, Next week" is put in and taken out within 200 ms, every time (40 of 40
recordings): checked separately below whether it is ever drawn.

Waits: the screen is still 135–240 ms after a press, a leave, Escape (the editor's own drawing); 2.3–3.1 s after
typing a tag (the typing itself is 1.6–1.9 s of it).

### Return in the middle, then Backspace: the words go into a property's value (Logseq's own)

Found after the matrix: the made-up bullet "Paid the electricity bill" had its ID value "B-1042" turned into
"B-1042ctricity billctricity billctricity bill…" (once per Return-then-Backspace run on it: page, sidebar, zoom), and
"Linked gas bill paid" its ID "G-77" into "G-77bill paidbill paidbill paidbill paid" (opened row and its page). The
matrix put the bullet's words back each time, which hid it.

Checked on its own (tools/join.js; data/join-on-page.json, data/join-off-page.json), on a fresh made-up bullet "Paid the gas
bill twice", tagged Bill payment, ID "Z-1", a bullet after it; press between "ga" and "s", Return, Backspace, Escape. Twice
with the plugin on, twice with it switched off (LSPluginCore.disable, checked off during the run):

| step | the bullet | ID | where the caret is |
|---|---|---|---|
| before | Paid the gas bill twice | Z-1 | |
| Return | Paid the ga (+ a new bullet "s bill twice") | Z-1 | the new bullet, at 0 |
| Backspace | Paid the ga | **Z-1s bill twice** | in the ID value, at 3 |
| Escape | Paid the ga | Z-1s bill twice | |

Same four results in all four runs, plugin on and off: it is Logseq 2.0.4's own Backspace, which joins into the last text
value shown under the bullet above rather than into its words. The bullet with only a note line (Called the garage…)
and the one without text values joined back correctly. The two spoiled values were put back (tools/fixvals.js,
fixvals2.js).

Left behind: in the sidebar the bullet with properties stayed 24 taller after each Return-then-Backspace run (108 → 132).
Most likely the same join: its ID value had grown by the joined words and wrapped to a second line.

### Two suspicions cleared (tools/probe2.js; data/probe2-page.json, probe2-row.json)

- The words' box moves up 2 while written in, but the base line does not: page 351 → 351 → 351, opened row 364 → 364 →
  364, left edge 190.5 / 207.5 unchanged (the edit box is 2 taller at the top, its text in the same place). Not a fault.
- The date menu (Today, Tomorrow, …) after a tag is chosen with Return: on screen in exactly one frame, at opacity 0, at
  191,361 (page) / 208,374 (row): never seen. Not a fault.

## Part 3: the links sections at rest

Tool: tools/links.js (light and dark), tables by tools/links-an.js: `data/links-light.md`, `data/links-dark.md` (raw:
`links-*.json`). Pages: Review: Dana Okafor (many links: two property lists, Mentioned in, Derived links), Review: One link,
Review: No links, Review: Busy place (named by 210 bullets), Review: Hub (only Derived links), Review: Middle; Dana and Hub
again in the right sidebar; a row opened in place on Middle (Linked gas bill paid) with its own sections inside; a derived
row's band on Hub. Dark: every place and size the same as light; only inks differ.

**Headings (main, light):**

| heading | face | size | weight | ink / contrast | left edge | its line |
|---|---|---|---|---|---|---|
| Direct Page Links | Inter | 14 | 400 | 122 grey, 4.3 | 178.5 | hairline from 305.9 to 1112.5, 5.5 above its base line |
| a property's list ("Related to" ◇) | Fragment Mono | 14 | 700 | 67, 10.2 | 178.5 | none |
| a type ("Call", "Bill payment") | PT Serif | 14.72 | 400 | 122 grey, 4.3 | 189.5 | none; count Inter 13, 3.0 |
| "No tag" (in the place of a type) | Inter | 13 | 600 | 122 grey, 4.3 | 189.5 | |
| Mentioned in | Inter | 14 | 400 | 122 grey, 4.3 | 178.5 | none; under it a second line holding one tab, "All 3", and the ⋯ |
| **Derived links** | Inter | **16** | 400 | 122 grey, 4.3 | 178.5 | hairline 284.2 → 1056.5, 6 above its base line, ends at its ⋯ |
| Show 58 more | Inter | 13 | 400 | 4.3 | 207.5 (the rows' words) | |
| end of the section | | | | | 178.5 → 1112.5 | the closing hairline, 40 under the last row (re-measured, see below) |

The closing hairline first read 161 → 1095, 17.5 left of everything else. That was my error: it is drawn under the
section with the section's inner margin (18) before it, and my first measure left that margin out. Measured again with it
(tools/hairfix.js, data/hairfix.json): main 50 → 731.3 against the heading's words at 50 → 731.3 (sidebar open, so the
page is narrower), sidebar 800.3 → 1237 against 800.3 → 1237. It lines up in both. Not a fault.

**Base line to base line, down Dana's page (main and sidebar the same):**

| from → to | step |
|---|---|
| Direct Page Links → "Related to" | 50.5 |
| a property heading → its first type | 33 |
| Derived links → its first type | 31 |
| a type → its first row | 29 |
| row → row, Direct Page Links | 28 |
| row → row, Derived links | 30 (the "via" press is 25 tall) |
| row → row, Mentioned in | 46 (two lines each) |
| last row → next type | 33 (Direct) / 35 (Derived) |
| last row → next property heading | 52 |
| last row → Mentioned in | 53 |
| Mentioned in → its first row | **59** (the line with "All 3 ⋯" between) |
| last row of Direct Page Links → Derived links | 94 (Dana, after Mentioned in) / 76 (Middle) |
| Type heading box gaps above | 6 after a property heading, 8 between types, 10 above "No tag" |

**Inside a row opened in place (Middle › Linked gas bill paid):**

| | page | inside the opened row |
|---|---|---|
| Direct Page Links, left | 178.5 | 207.5 (no arrow of its own) |
| Derived links, left | 178.5 (same as above) | **227.5** (20 further in than its own Direct Page Links) |
| Direct Page Links → Derived links | 94 / 76 | 47 (nothing in between) |
| Derived links → first type | 31 | 31 |
| type left / row words left | 189.5 / 207.5 | 245.5 / 263.5 (56 in) |
| headings' ink | 122, 4.3 | 121, 4.2 (the grey box) |

**The derived band (Hub › Linked gas bill paid › via Review: Middle), and the same node elsewhere:**

| part | in the band | opened in a Direct Page Links row | on its own page |
|---|---|---|---|
| property name | Fragment 13 400 ("Related to:"), Fragment 13 700 ("Part of") | Fragment 13 400 | Fragment 12.18 400 |
| value | **Inter 13 400** ("Review: Middle") and **Inter 16 700** ("Review: Hub") | Inter 14 400 | Inter 14 400 |
| name → value | arrow between, 2 + 14 | one column per node, 23–54 | 8.1 |
| words | Inter 16, 67 ink, 9.6 | Inter 16, 67 ink, 9.6 | Inter 16, 23 ink, 17.5 |
| line 2 of the band | 27.5–28.5 under line 1 | | |

## Part 3: the links sections in motion

Recorded with tools/fold.js (move.js underneath: every line's place read on every frame, frames taken by the browser's
own screencast where asked). Each action twice. "Wait" is from the pointer going down to the first change on the page;
"length" from the first change to the last. Outputs: data/fold-b.json/.md, data/fold-c.json/.md, data/fold-value.json/.md
(with frames in data/frames/fold), and data/run-fold-first.log (the first run, which stopped half way; its numbers for the
type, list and section folds and the opened row are kept, the rest were run again).

| action | where | wait (ms) | length (ms) | how it moves |
|---|---|---|---|---|
| fold / unfold a type ("Call 5") | Dana, Direct Page Links | 42–47 | 150 | eased, the rows below follow |
| fold a property's list | Dana | 50–64 | 117–119 | eased |
| unfold a property's list | Dana | 18–21 | 127–130 | eased |
| fold / unfold the whole Direct Page Links section (a press on its heading) | Dana | 31–48 | 133–162 | eased |
| press the heading Derived links | Dana | — | — | nothing happens (7 rows before and after); see below |
| open a row in place | Middle, Linked gas bill paid | 128–140 | 456–505 | eased, the grey box grows |
| close that row | Middle | 32–35 | 165–176 | eased |
| open a value by its arrow ("Bill Occurence of › Electricity") inside the opened row | Middle | 85–161 (404 once) | 905–1337 | the grey box grows over about 1 s; see the note below |
| close that value | Middle | 29–38 | 195–272 | the box shuts in 130 ms; see the note below |
| open a row inside an opened row | Middle | 78 | 469–515 | eased |
| open / close a derived row's band ("via Review: Middle") | Hub | 14–20 | **0 in 3 of 4** (127 once) | **one frame**: the band and everything below it is there, or gone, at once |
| open a derived row by its arrow | Hub | 104–109 | 444–455 | eased |
| Show 58 more | Busy place | 49–85 | 145–165 | eased |
| Show fewer | Busy place | 62–79 | 151 | eased; 58 rows go out together |
| the find line, opened and typed in | Busy place | 24 | 167 | eased; 103 rows come and go as it filters |
| Organize by: Flat list, and back to Type | Dana | — | 0 | one frame: the list is redrawn at once (21 lines move) |
| Sort by: Name | Dana | — | 0 | one frame (3 lines change places) |
| Select several | Dana | — | 161–166 | eased (21 lines move) |

The waits for Organize by and Sort by read 1780–1830 in the file because they are counted from the first press (on the ⋯),
through the menu and its second menu; from the press on the choice itself the list changed in the next frame.

The band against a type, side by side in pictures/04-band-in-one-frame.png: the band is complete 42 ms after the press;
a type opening on the same screen takes 180 ms in steps.

**Note on a value opened by its arrow (unresolved, not reported as a fault).** The opening is slow: about 1 s from first
change to last (905, 982, 1036, 1337 ms in four runs), against 150–500 ms for every other unfold. On closing, the line
reader saw the grey box shut over 130 ms (36–167 ms after the press) and the lines under it (Installment, ID, Derived
links) stay where they were, then move up 235 points in one step about 300 ms after the press, in both runs of
data/fold-value.json. The frames of the same run (data/frames/fold/close a value by its arrow-1-*.jpg) show those lines
following the box: under the half-shut box at the frame marked 179 ms, under the shut box at 246 ms. The two clocks
disagree, so I cannot say which is right; the 1 s opening is certain, the snap on closing is not.

**The arrow by Derived links (cleared).** Pressed, it does nothing (7 rows before and after, data/dlcheck.json), while the
arrows by Mentioned in (3 → 0) and a property's list (5 → 0) fold. It is hidden on purpose (the plugin draws Derived links
as a word and a line, like Direct Page Links, which has no arrow either), so nothing invites the press. Not a fault in itself; but a press on the words "Direct Page Links" folds that whole
section, while a press on the words "Derived links" does nothing: two headings drawn alike act differently (noted in the
report, not proposed).

**One family: the same node opened three ways** (Linked gas bill paid; table above "The derived band"): opened in a
Direct Page Links row and on its own page its values are Inter 14; in the derived band they are Inter 13 and Inter 16
bold. Its property names: 13 / 13 / 12.18.

## Part 2 (continued): Todo

Recorded with tools/todo.js (data/todo-side.json/.md, data/todo-page.json/.md) and tools/todo2.js (data/todo2-side.json/.md),
in the sidebar (Todo at its default width) and as its own page; each action twice.

| action | sidebar | page | what is seen |
|---|---|---|---|
| press Now on a task's line | waits 679 / 779 ms | waits 485 / 477 ms | then in one frame the task goes up 542 to the Now group and the tasks between move down 56 |
| status → Done (from the status menu) | waits 1613 / 1747 ms | — | ticked at once; after about 1.7 s the line leaves and the lines below close up over 132 ms, eased (as the README says: ticked, waits a moment, then leaves) |
| put it back to Todo | — | — | comes back; no jump seen |
| type in "Add or find a todo" | rows filter from the first letter: 58 ms after the key, lines go 106 up | the same | the README says it filters as you type: designed |
| type a long task's words | lines below go down 111–118 in steps of at most 26 over 1.7–5.4 s, as the words wrap | the same | natural; once in four runs the edited task's own line read 432.5 in one step, which I could not explain from the frames: record only |
| open a task's editor | the inner part moves 46 in one step | — | Logseq's editor opening |
| press the day | nothing happens (it is not a button) | — | |
| every grouping (Day, Project, Page, Parent, Tag, Priority, Status) | 12 rows each | | |

Earlier findings checked again: "Now jumps 50/106" now reads a wait of 480–780 ms and then a jump of 542 for the task and
56 for the others (the old 50/106 were on a smaller list); "the list moving 23 while typing a long task" now reads steps
of at most 26 as the words wrap (natural); "the opened row jumping 24 on entering and back on Escape" is still there, and
its cause is found (Part 2, "What moved": a hidden tag wraps to a blank line under the words while editing).

The views were left as found: Show statuses "All open", grouping "By day"; Book the boiler back to Todo (tools/fixstatus.js
after a first put-back left it without a status).

## Part 1 (continued): Search

Plugin's quick Search (Cmd-K) and Search in the sidebar, with "bill" and "Linked" (data/search-rows.json):
- "bill": every row a bullet or page of the test notes; tags shown as their Tag/Property labels. Fine.
- "Linked": 3 rows of the test notes, then **7 rows reading "Linked references" with "$$$views" under them**: Logseq's own
  hidden page "$$$views" (the graph holds it and "$$$favorites"; data/search-rows.json, "db"), not notes. They are
  offered as if they were bullets of a page called "$$$views". I did not press them, and did not compare with Logseq's own
  search.
- Words 14, dot 144 grey (2.9) against 210 (1.5) everywhere else (Part 1 table).

## Console

A listener (tools/listen.js, copy in the scratch folder) heard Logseq's page and every frame in it from 08:58 to the end
(restarted at 09:13 and at 11:13, when it reached its two-hour limit; nothing was run in the seconds between).
data/console.jsonl, 59 lines:

| from | what | count | during | what it means |
|---|---|---|---|---|
| plugin | info: "a name was made a link on bullet …" | 1 | typing in a task on a page | the plugin linking a page's name as it was typed: its normal work, not a fault |
| Logseq | log: shortcuts registered / unregistered for the plugin | 33 + 13 | switching the plugin off and on for the join test | Logseq's own bookkeeping |
| Logseq | debug: "Using MessagePort for communication" | 2 | the same | the same |
| mine | the deliberate "rv-probe" messages and one deliberate rejection | 7 | checks that the listener heard each frame | not the plugin's |
| listener starts / my ping | | 4 | | |

Not one error, warning, failed request or uncaught rejection from the plugin or from Logseq during any action: not in
writing and leaving, folding, the bands, Todo, Search, the menus, dark mode, the sidebar or the narrow window.

## What I could not check

- How any of this looks or moves on the owner's Mac (fonts, the Mac's own smoothing, a faster or slower machine): the
  timings above are from the headless test Logseq.
- The first run of fold.js stopped half way; the actions it did not finish were run again (fold-b, fold-c).
- Closing a value opened by its arrow: the line reader and the frames disagree (above).
- Real notes: the test notes are made up and small (210 bullets naming one page is the largest list).
- Search's "$$$views" rows: whether they show on the owner's notes depends on how many pages have had their linked
  references shown a certain way; the test notes have 7.

## Clean-up

tools/cleanup.js (data/cleanup-go.json, data/cleanup-after.json), then the same by hand for the pages:
- The five journal bullets of 21 December 2026 that I made: removed (none left).
- The tags I made, "Correspondence with the regional planning office" and "Rvnewtag" (from the new-tag test): removed.
- The twelve pages "Review: …" (with every bullet on them, the 210 of Busy log included): deleted. Logseq keeps a deleted
  page in its Recycle (it is marked deleted, not wiped); a second delete does not empty it. The project's own checks leave
  their pages the same way.
- The values spoiled by the Return-then-Backspace test were put back before (tools/fixvals.js, fixvals2.js), and then went
  with their pages.
- Todo's own settings back to "All open" and "By day"; light theme; right sidebar closed and empty; no style of mine left
  on the page (the look's tidy()).
- The plugin was switched off and on once for the join test, and was on at the end, at 0.128.2.

## Afternoon: all twenty checked again on 0.130.0

- Main moved to 0.130.0 (Relations, in two parts Direct and Derived; Direct by type first). The cloud container had
  restarted (uptime 0); Logseq started again (tools/virtual/start.sh), same Demo graph, the plugin at 0.130.0 from the
  folder. The listener writes to data/console2.jsonl; tools/action.txt is now a link to the scratchpad's, which the scripts write.
- The twelve "Review: …" pages brought back from Logseq's Recycle with its own restore_page (all twelve, bullets with
  their fixed IDs). The long tag "Correspondence with the regional planning office" had gone for good: made again and put
  on its two bullets. Restoring Dana's page did not bring back the links to it inside other bullets' words (deleting the page
  had turned them to plain text): written back as links on the four bullets ("Lunch with …", "Met …", "Ask …", "Linked, met …").
- tools/recheck.js (data: console output above, recheck-0.130.0-b.json), tools/recheck-move.js (recheck-move-0.130.0.*),
  fold.js again with RV_OUT=fold-130 / fold-130-band.

| # | 0.128.2 (morning) | 0.130.0 (afternoon) |
|---|---|---|
| 2 | 19–22 lines 24 down in one frame | 34 tracks moved, 24 in one frame, 4 of 4 (press and Escape) |
| 3 | wait 679/779 (side), jump 542 | wait 664 and 602 ms, jump 542 |
| 4 | band 42 ms one frame; value 905–1337 | band one frame in 3 of 4 (one 122 ms); value 822 and 1033; type 150 |
| 5 | 7 "$$$views" for "Linked" | 7 |
| 6 | inner Derived links 227.5 vs Direct Page Links 207.5 | inner Derived 227.5 vs Relations 207.5; types 245.5; page: all 178.5, types 189.5 |
| 7 | 59 heading to first row | 59 (base to base); 33 with "All 3 ⋯" beside the heading |
| 8 | 16 vs 14 | Direct and Derived both 13, 600: **settled** |
| 9 | 13 / 16 bold | 13 / 16 bold |
| 10 | 17.5 vs 10.2 | 17.5 vs 10.2 |
| 11 | 12.18 / 13 / 13.92 | 12.18 / 13 / 13.92 |
| 12 | text −1, others +1 in an opened row | all +1 in an opened row: **settled** (on a page the plugin's laid line is 0, Logseq's +1) |
| 13 | 8 / 6 (other measure) | words box bottom to first property: page 6, opened 2 |
| 14 | 34 / 36 | 34 / 36 |
| 15 | 28 / 30 | 28 / 30, via 25 tall |
| 16 | Search dot 144 (2.9) | **withdrawn**: bullet dots in Search 210 (1.5); 144–149 (2.9–3.0) are the # and P of tag and property rows (data/dot16.json) |
| 17 | done 2.3, doing 1.7, open 3.6 | done 2.3, open 3.6 (doing not measured again) |
| 18 | Direct Page Links folds on a press, Derived links nothing | neither Direct nor Derived folds (cursor grab, they drag); Relations folds: **settled** |
| 19 | 17 right on a press on the tag (sidebar) | it is the pointer arriving: 17 right at 120–150 ms after the pointer, 2 of 2; pointing at the words: nothing (data/hover19.json). Logseq draws the tag as a pill with ×. |
| B | 1.9 | 1.9 |

Proposals measured with their style laid on (data/shots/*.json, tools/pics2.js): 6 Derived to 207.5, types 225.5; 7 33;
11 12.18; 13 6; 14 34; 15 28 (via 20); 17 done green × 0.72 = rgb(66,133,101), contrast 4.2 by hand (the page's own
reading ignores a filter). New pictures: 06, 07 (taken again), 11, 13, 14, 15, 17, 19. 16 removed.
Fault 1 written up for Logseq: note-for-logseq.md.
