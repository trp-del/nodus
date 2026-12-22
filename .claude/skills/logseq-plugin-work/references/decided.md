# What the owner has decided

Read this before proposing anything. A thing listed here is settled: do not raise it again unless the owner does.
When the owner decides something, add it here in the same turn, with the date and, where they said it, their words.
The code carries the same decisions as comments ("the owner, <date>"); search for the date to find the place.

Keep each entry to what was decided and why. No names or words from the owner's own notes.

## How the plugin looks

- **Delete is red everywhere**, in the plugin's own menus and in Logseq's (2 and 4 December 2026).
- **The buttons on a row stay on show at rest** on the Recycle list, Deleted-page backups and Untagged pages. They are
  not hidden until hover. (5 December 2026: "there is only two actions why you would be here. it is important that
  you know red is there because it is unreversible. what is the point of hiding")
- **Ontology's tick boxes come when wanted**: none at rest; the pointer on their column shows the column, and the row
  of actions comes only once something is ticked. Only Ontology: tick boxes elsewhere stay as they were. (6 December
  2026, in 0.52.0. Before that they were on show at rest; the owner changed it.)
- **An overdue date is red**: in Todo the library's red, on pages a softer red, and never on a finished task (6 December 2026, in 0.54.0: "yes go ahead, softer red").
- **On the Ontology page a tag's properties always stand at the right of the outline**, never under it (4 December 2026; again 6 December 2026, fixed in 0.57.2: "it should always be on right").
- **Key hints have no boxes around them**, except on the key sheet (4 December 2026).
- **Work on icons was dropped.** Do not propose icon changes. (The owner themselves asked for new file drawings on 10 December 2026, below; the rule stands
  for proposals of yours.)
- **A page's properties in the right sidebar open by themselves, and can be hidden**: Logseq's Hide shows under the pointer, and a page hidden by hand stays hidden until opened, after a restart too (7 December 2026, in 0.63.1 and 0.64.1: "allow properties to hide though as option, just not be default", "make it remember hidden after restart too").
- **A page in the right sidebar has the plugin's mark in its head** (diamond, P or #), as Favorites and Recent do, not Logseq's document picture (7 December 2026, asked by the owner, in 0.62.2: "Icon of pages in sidebar are docs, not diamonds").
- **A short message is a small capsule at the bottom centre**, not Logseq's card at the top right (3, 6 and 27
  November 2026). **A long one is a narrow card at the bottom right** that stays longer; a failure stays until closed
  (6 December 2026, in 0.52.0).
- **Finished tasks are not faded** (7 December 2026, in 0.65.0: "don't fade out done or completed todos"), nor crossed out,
  anywhere: pages, Todo, Relations, tables. This replaces the fading of 0.53.0 to 0.64.2 ("just fade them").
- **Todo's Show menu lists every status**, the finished ones apart and off until ticked; ticked, they are listed
  (6 December 2026, in 0.53.0: "let us see more statuses"). **Tasks in Todo stand 10 apart** (they marked the gaps in red).
- **A small dot in the top bar says the keys are free** for two-key shortcuts (6 December 2026, in 0.52.0); its place is a choice in Preferences: left after the menu button (the default), middle, or right before the search (in 0.56.0).
- **Preferences is sorted by what the person is doing**, not by feature (7 December 2026, in 0.66.0: "the current tabs aren't
  enough or they don't capture things", then "yes" to the layout): Search and moving around, Writing, Tags, Properties, Tasks,
  Pages, Look, Deleting import and export, Upkeep and other apps (just "Upkeep" since 0.82.0: no other app is left). Each Calm look switch stands with what it changes; its main
  switch under Look. An option away from its feature waits while that feature is off and says where it is.
- **Untagged pages has no count line over its rows**; the tab says the number (5 December 2026).
- **A page mentioned nowhere has no second line** on Untagged pages (5 December 2026).

## How the plugin behaves

- **Nodes opened inside the plugin's lists and relations keep their names in one column.** Do not make them
  horizontal. (5 December 2026: "don't do that with the nodes in relations. it would mess up formatting")
- **Escape in the quick Search empties the words first**, then closes.
- **The magnifier in the top bar opens Search in the right sidebar**, not the quick one; Cmd-K keeps the quick one (6 December 2026, in 0.56.0: "the search in the toolbar should open sidebar search, not the command-k search").
- **Shift-click ticks a range in Ontology** (6 December 2026, in 0.56.0: "yes do 7").
- **Which properties show as rows and which along a line** can be set by name and by a text rule (the owner chose
  "add both").
- **No message for what already shows on screen**: after putting a tag on several bullets or taking one off them,
  and after choosing from Auto-fill's menu (6 December 2026). The message stays where something was left as it was.
- **A page of the plugin's own, opened while it is already on screen, is drawn afresh** (6 December 2026).
- **"Update itself" is off unless the owner switches it on** (2 December 2026). Taken out altogether in 0.81.0 (below).
- **A text property that holds no words is an empty one**: out of sight at rest, counted in the number of empty ones, listed
  under it. Logseq keeps an empty value once such a property has been pressed; the plugin reads it as empty and writes
  nothing to the notes for it. **The P mark keeps its place when pressed, in a row opened in a list too**, and **a
  property on a line of its own stands before the empty ones** the mark brings. (7 December 2026, after a test of every
  place a bullet's properties show: "fix all five", in 0.61.1.)
- **The number of empty properties goes with its tags**: right after them wherever they stand (under the words in the
  sidebar, after a page's tag path), its middle level with theirs (7 December 2026, "yes" to fixing both faults of the tag
  test, in 0.62.1).
- **A property seldom filled on a tag is left out of a bullet's count of empty ones** (under 1 in 10 of the tag's
  notes, once it has 10), is said to be seldom filled on the tag, and is listed in Ontology's "To tidy" (6 December
  2026, "ok agree", in 0.51.0).
- **Auto-fill learns how sure to be from the owner's own notes and presses**, and a new way of reading is used only
  where the Auto-fill test shows it did better on their notes (6 December 2026, 0.48.0 to 0.50.1). Since the test went
  (0.81.0) it learns from the presses alone (and from the bullets the test kept on their Mac), and what it learned is
  used only where it does better than the rules alone on bullets it did not learn from.
- **The ontology review by a language model is not in the releases.** It lives on the branch `ontology-review`.

## Called "not important" (6 December 2026): do not raise again unasked

- Turning on "Update itself" to save trips to the plugins page (the setting is gone since 0.81.0).
- Making Auto-fill's menu fill a value on a press without a visit to Preferences.
- Merging "Auto-fill" and "Certain values" into one feature.
- Showing money with two decimals.

## How to work with the owner

- **Finished work goes straight to `main`, with no pull request** (3 December 2026).
- **When to release and how to number it is not asked** (4 December 2026).
- **Do not build new pieces unless asked.**
- **Explain in simple language, with short answers and pictures.**
- **Look at the plugin in action, not in still pictures** (5 December 2026).
- **The rule "wrong must be zero for anything written unasked" was struck from the handoff note** by the owner
  (6 December 2026), without a reason given, in the same message that called the note uninventive. Do not put it back
  as a hard rule in notes or plans. (My reading, not their words: do not let caution shrink the ideas; measure how
  often a method is right and show them the numbers.)

- **Tags suggested by meaning** (6 December 2026, built in 0.55.0): "go ahead and build the embedding tag suggestions".
  A bigger model may be downloaded when they pick it ("you can add download based on the model in the research":
  EmbeddingGemma, a setting; the built-in model stays the default). Every bullet of a tag is read, not the newest few
  ("read all since things can be very different": a tag like #Company can hold one subject one week and another the
  next). Where one tag is not sure enough, two may be offered side by side ("could it propose 2 tags", "yes build it").
- **A long download shows a progress bar** (6 December 2026: "add a progress bar for the download"; built in 0.56.1 for EmbeddingGemma).
- **Releases wait for work in progress elsewhere when they say so** (6 December 2026: "merge and release it but wait
  till the work on todos and color are done").

## What the owner is after now

See `HANDOFF.md` at the root: it is kept up to date release by release and says what comes next. In short
(6 December 2026): properties, tags and managing the ontology are what gets in the way, at four moments (choosing a
bullet's tag, filling its properties, deciding a tag's properties, tidying the tag tree), and they want novel ways to
fill things in through grammar, statistics and embeddings. The four findings from that look were agreed and built
(0.51.0), and the first of the new ways of reading are in (0.48.0 to 0.50.1).

Waiting on the owner (ask at most one of these at a time, and only where it fits what they are talking about):

- Whether the key for a task (Cmd-Return) still fails on their Mac. They reported it on 5 December 2026; it could not
  be made to fail in the test Logseq, and nothing has been heard since (the README's notes for 0.44.1 say what was
  tried).

This file can fall behind: other sessions work here too. Before trusting it, look at the newest notes at the end of
the README and the end of `HANDOFF.md`, and bring this file up to date if they say more.
- EmbeddingGemma has a Download button beside its menu in Preferences, and picking it downloads at once (the owner, 6 December 2026: "there should be a button to download next to menu").
- **A model helps with properties, five ways, all to be built without asking between them** (7 December 2026: "build 1",
  then "after build 1, then proceed to build 2 thru 5. you don't need to ask me, just proceed through the whole process"):
  1 values like last time (the bullets most like it), 2 the right property for a value that fits two, 3 values that mean
  the same shown together to make one, 4 a writing model that reads a whole sentence (a download, like EmbeddingGemma),
  5 a tag's properties suggested from what its bullets keep saying in words.
  All five built and released, 0.58.0 to 0.61.0 (7 December 2026). The writing model (4) is off unless picked: it is a
  download of about 620 MB and reads a bullet in about ten seconds.
- **Suggestions show while a bullet is written in**, under its words a second after the typing stops, and **Option-Return takes them all** without leaving the line (7 December 2026: "waiting till I am on the next bullet gets in the way of fluidity", "build the show-while-typing change with Option-Return"; built in 0.62.0). Tab stays Logseq's. The writing model still reads only a bullet left.
- **Say "accept" a suggestion, not "take" it**, in what the plugin shows (7 December 2026: "accepts all, not takes all. that is weird english").
- **The writing model reads while you pause**, and its suggestions join the line under the words (7 December 2026: "try making the writing model faster"; in 0.63.0). 
- **The writing model runs on the graphics chip** where the Mac has one (7 December 2026: "yes try the graphics chip"; in 0.64.0), on its own copy (about 570 MB); the processor's copy is let go once the chip works, and the processor is used by itself where the chip fails.
- **To tidy checks the ontology for coherence, four ways** (7 December 2026: "i need help with organizing and tidying ontology and properties and whether there is coherence"; asked which, they picked all four): doubles (two tags or two properties that are one), tags in the wrong place in the tree, properties on the wrong tag, and values that do not fit their property.
- **To tidy reads like History** (7 December 2026: "improve the interface take inspiration from other parts of ontology"; in 0.67.1): one set of columns for every kind, the thing, then the press that mends it saying what it will do with History's picture (Merge into, Move under, Move to, Tag, Add), then why, small and grey, right after the press (not at the far right: "the reasons on the right are too far from the names", 7 December 2026, in 0.67.2), or right after the name where there is no press; one short line of why under each heading.
- **A new layout uses only the plugin's own parts** (7 December 2026: "why did you suddenly use a macos butoon where that is used nowhere in thi sui", of a mock-up for To tidy with filled grey buttons and grey boxes). Take buttons, rules and lists from what the plugin already shows (Ontology's row of actions, the Properties tab's thin rules, History's columns), never from another app.
- **The merge box says "Use the other name"**, not "Keep the other name" (7 December 2026: "add Use the other name"; in 0.67.4), and says what happens to links in words: "links to # A will point to # B", not "links to the tag follow" (asked "What does links to the tag follow mean?").
- **To tidy is a list in the plugin's own parts** (7 December 2026: "yes" to the mock-up drawn with Ontology's own buttons and the Properties tab's thin rules; in 0.68.0): no grey line of why under a heading; each line says the change once as "this → that" with its reason small and grey right after it, and the press at the line's end; the kinds with a press first, those only to look at after, four lines each until "more" is pressed.
- **Every press in To tidy first shows what it would change** (7 December 2026: "yes" to "Shall I give Move, Tag and the value merge the same kind of box, with examples of what changes"; in 0.68.0): Move…, Tag…, Add… and the value's Merge… open a box under their line with examples, as the tags' merge box does, and write nothing until its first button.
- **Not this, in To tidy** (7 December 2026: "how do you say no to something", then "yes build it"; in 0.69.0): each box has Not this beside Cancel, and every line shows Not this, beside its button where it has one (under the pointer until 10 December 2026, at rest since: see below) (since 0.69.2: "I cannot say no or not this for tags it views as similar"). What was said no to stays away in that graph and is listed last under "Said no to", each with Bring back.
- **The tag's properties on Tags can be put away** (7 December 2026: "also allow the propertiy area hide/show"; in 0.69.0): a press "Hide properties" / "Show properties" beside the line that adds, remembered on that Mac.
- **Move values… only in Properties' row of actions** (7 December 2026: "the move value doesnt mske sense on tag section and should only appear when items are tagged", pointing at the row of actions; in 0.69.0): not at the top of the page, not on Tags nor on a tag's right-click; it shows once a property is ticked, and opens with that property as From.
- **No "In the sidebar" press on Ontology's page** (7 December 2026: "remove \"In the side\""; in 0.69.1): the command Ontology in the sidebar still opens it there.
- **To tidy never suggests a merge or a move across the top branches** (7 December 2026: asked "what would help this understand the decision so it doesn't make mistake?", then "yes build 1 and 2"; in 0.70.0): two tags under different top tags of the tree (for instance one under a top tag for work, one under a top tag for home) are not offered as one, nor is a tag offered a move from one top branch to another. A tag with no parent can still be offered.
- **Not this teaches To tidy** (same day, the "2" of "yes build 1 and 2"; in 0.70.0): saying no to two tags as one also keeps away other pairs between the same two parent tags, and saying no to a move keeps away moves of that tag, or its parent's other tags, to the same place or below it. Bring back undoes the lesson.
- **The writing model (Qwen3 0.6B) was tried as a judge of To tidy, and is not used for it** (7 December 2026: "then try qwen";
  Apple Intelligence was offered and not chosen, as it needs a helper app on the Mac). On made-up cases (24 pairs of tags, 12
  that are one and 12 only spelled or meant alike; 12 moves, 6 right and 6 wrong) asked Yes or No it was right on 14 of 24
  pairs and said yes to every move; asked to choose between the two places, 10 of 12 moves; let to think first, 12 of 24 pairs
  at about 29 s each, saying no to nearly all. The built-in meaning model on the same cases: 12 of 12 moves, 20 of 24 pairs
  (the two tags' bullets compared). A larger model would be needed to do better than what the plugin already has.
- **Liquid's LFM2.5-350M was tried in place of Qwen3 0.6B as the writing model, and is not used** (13 December 2026: "can you
  swap in and test it", after research found it newer, half the size and better at following instructions on Liquid's own
  tests). On 36 made-up bullets (97 properties, 60 of them with two values or more to choose between: two amounts, two days,
  two people), run the plugin's own way of choosing on both: LFM2.5-350M chose right 40 of 60 (42 at full precision), Qwen3
  0.6B 49 of 60; LFM2.5 was about twice as fast. Its larger sibling LFM2.5-1.2B chose 50 of 60, no better than Qwen3, and is
  slower with a larger download (about 760 MB). LFM2.5 would need a new word-cutting rule (numbers in threes) and its own
  inputs (no positions; a small memory per layer of the convolution kind), both worked out and taken back. Qwen3 stays.
  Asked then whether the question could suit Liquid better ("can your prompt be improved to be more aligned with liquid's
  model"): five other wordings were tried, then checked on 20 fresh bullets (99 choices in all). Best for both models is
  Liquid's own tool form (the properties as a tool whose arguments must be one of the values, the model writing the call):
  LFM2.5-350M 67 -> 82 of 99, Qwen3 0.6B 80 -> 90, LFM2.5-1.2B 83 -> 85. Qwen3 stays ahead; the plugin's question itself
  was then changed to the tool way (the owner: "after try MiniCPM5 1b or 2B after", read as yes; in 0.75.3).
- **MiniCPM5 (OpenBMB) was tried on the same 99 choices** (13 December 2026, same request): the 1B, from a copy made for
  browsers (about 900 MB), 79 asked plainly, 84 the tool way, 82 in its own tool form: below Qwen3 (90) and a larger download.
  The 2B, run at full quality outside the plugin (no copy for browsers exists), 89 plainly, **97 the tool way**, 96 in its own
  form: the only model tried that does clearly better than Qwen3. Its cost: about 2.3 billion numbers (four times Qwen3), so
  about 1.3 GB to download at 4 bits, near 2 GB of memory while it reads, roughly three times slower.
- **MiniCPM5 2B is a second choice under "Writing model"; Qwen3 stays the first** (13 December 2026: "yes add the 2B as a
  second choice"). It uses a copy made for browsers by another (Mike0021 on Hugging Face, a fixed revision, each file's SHA-256
  checked), which chose 97 of 99 like the full model, and is 1.8 GB, not the 1.3 GB guessed (its word table is kept at full
  size). That copy runs only on a graphics chip that can do half-size numbers; where none can, the plugin says so and does
  not run it. Only the model picked is kept on the Mac: once one has read a bullet, the other's files are let go.
- **Two tags spelled alike are offered as one only if their bullets are about the same kind of thing** (8 December 2026:
  "yes build the spelled-alike check"; in 0.70.1): where both have two bullets or more and the meaning model has read them,
  a pair whose bullets are less alike than most pairs of tags in the graph is left out ("Contact" and "Contract"). With
  fewer bullets the names alone still decide.
- **With the tag's properties put away, the tags stand in the middle; they move to the left as the properties come in**
  (8 December 2026, of the Tags page with two top tags: "they are too far apart even though it is wide mode", "it only goes
  wide if there multiple things", then, of 0.70.2 where they stayed at the left: "no they should be centered then can move to
  the left"; in 0.70.3): as far apart as beside the properties, never more than 240; they glide left as the properties come
  in (these after them, so the two never cross) and back to the middle after the properties go.
- **The tag's properties slide in from the right and out to it** (same day: "make the properties pane have motion as it comes
  in and out"; in 0.70.2): about 0.15 s, a fade and 16 pixels, only on the press, not when the page opens; none where the Mac
  asks for less motion.
- **The lines from a chosen tag glide with the tags** (8 December 2026, the owner's recording: "the lines don't move with the
  tags, there is a delay"; in 0.70.4): drawn where the tags end and moved with them frame by frame; the areas keep their width
  while they glide, so only their place changes.
- **"Production ready" means rock solid for the owner, not ready for other people** (8 December 2026, asked "Turn this plugin
  into a production ready product" and offered: ready for others (name, icon, guide, plugin store), rock solid for them, or
  both; they chose "Rock solid for me"). So: use it hard in the test Logseq, on a large made-up graph, and fix what breaks,
  slows down or loses words. No marketplace listing, renaming or welcome guide unless they ask.
- **The left sidebar's list of what the top rows show opens by a right-click on a row; its button is gone** (10 December
  2026: "remove the show / hide button above Journals. Just have a right click button on the items that show the exact same
  menu as in screenshot"; in 0.71.0). It is Logseq's own list, opened at the pointer, Ontology and Todo in it. This replaces
  the button that faded in under the pointer (28 November).
- **A day of two figures before Journals is smaller, on one line** (same day: "double digit dats extend. just make them
  smaller to fit vertically").
- **What a folded bullet says is under it: no arrow; one drawing for every document, a PDF too, a rectangle with ¶; a video
  a play triangle alone** (same day: "Remove the arrow", "have video as just play button", then, after asking for five
  proposals each for a PDF and a document icon: "actuallu combine pdf and documents into one icon. rectangle with p for
  paragraph"; in 0.71.0). No word "PDF". The same drawings mark files in Search.
- **Search finds files by kind and by type, both together** (same day: "as simple as `pdf` or kind and type, use both. for
  documents, you can do documents which would cover all or you can be more specific like pages or docx"; in 0.71.0).
- **Search has a simplified OR / NOT / quotes** (same day: "Add boolean search. tell me how complicated this would be. it can
  be a simplified version"; in 0.71.0): OR and NOT in capitals only, a minus before a word, quotes for words together, no
  brackets. Mine, not theirs: the capitals rule, so "or" and "not" in a sentence stay words.
- **To tidy** (same day: "To tidy really needs work"; in 0.71.0):
  - the bullets a line is about show in a panel at the right of the list, wider than the Tags page's ("either as below you
    just unfold or to the right of a sidebar"; under the line was built first, in 0.71.0; asked which, the same day: "the side
    panel could show much more bullets. go with that. the width can be bigger than the tags page since tidy up is just one
    column"; in 0.72.0). Under the line only where there is no room beside the list: Ontology in the right sidebar;
    the press for it stands at the line's right end, never as a chevron at the left (same day: "having a chevron at the left
    side seems like it would unfold. at something on the right side end"; in 0.72.1): a panel's mark and the count. A
    chevron at the left means "unfolds here", and is used only where it does (the sidebar);
  - every list has a press of its own where there is something to do ("Add the ability to act on sections like Tages one
    note holds and not just have Not this"): Delete… on unused and once-used tags and unused properties, Take off… on a
    property rarely filled in;
  - each press asks first in a box under its line, and the bottom message says what was done ("Have confirmation of actions");
  - nothing waits for the pointer ("don't have things appear on hover. always have them"): take this as a rule for the
    plugin's own pages, and ask before hiding a control behind hover anywhere new;
  - headings in everyday words ("Language needs to be clearer"; they asked "What does values that don't fit mean?"): say
    what the list holds, as "Possible duplicate tags", "Tags that may belong under another tag", never a figure of speech.
- **What is suggested under the words being written goes with the writing** (10 December 2026, a picture of a suggestion
  under an emptied bullet: "Suggestion does dissappear", read as "does not", and "Esc does not clear"; in 0.71.0): gone at
  once when the bullet is emptied, and when it is left by Escape, Return or a press elsewhere. Escape still leaves the
  bullet as in Logseq; it was not made a key of the suggestion's own (mine: ask before changing what Escape does).
- **Text properties that hold numbers or dates stay as they are in To tidy, with only Not this** (10 December 2026, asked
  whether a button to turn such a property into a number or date property was wanted: "this is fine if text properties do
  this"). Do not build that button unless asked.
- **Every To tidy line's press at its right end says how many bullets** (same day: "fix 4", after "Pages missing the tag
  their property expects" showed none; in 0.73.0).
- **In Search, `type:` and `kind:` offer the graph's file types and kinds** (same day: "when I type `type:` or `kind:` the
  file formats appear and I can type to select one"; in 0.73.0): most held first, letters narrow them, the first is lit, Tab
  or Enter or a press takes it; then only files of it are found, other words narrowing by name or by the words inside. Kinds
  are pictures, documents, videos, audio, other. The quick Search offers them too (mine: they were asked for by typing, so
  the rule that the quick Search shows no kinds or values does not stand in their way).
- **Search finds files by the words inside them** (same day: "Searching withing files would be good"; in 0.73.0): PDFs
  (with Logseq's own PDF reader), Word, Excel, PowerPoint, OpenDocument, Pages, Numbers, Keynote, RTF, EPUB, HTML and plain
  text. Each file is read once, in the background, when Search is first opened, and kept on the Mac; nothing leaves it. A
  file found so comes after the lines that hold the words, its type after its name, then the words around them (in the
  sidebar in place of the page it sits on: two lines hold one or the other). Not measured on the owner's graph: how long the
  first reading takes, and how well Pages files read (no Pages file could be made here to try).
- **The popup Search's hints include the key to the sidebar's Search, on the one line with the others** (10 December 2026,
  after asking which key it is: "can you add that to the the other shortcut hints"; in 0.73.1): "⌘⇧K full search".
- **The new name is Nodus** (12 December 2026: asked for a new name, they wanted something abstract, then philosophical,
  then Latin or Greek, then near "nodus" because Logseq has nodes; "choose nodus", then "yes rename it to Nodus"; in 0.73.3).
  Latin for "knot": a node, with everything tied to it. The repository is called nodus too (0.73.4). The plugin's id
  is "nodus" as well (12 December 2026, in 0.73.5): asked "the plugin id still says logseq-plugin", warned that it makes
  Logseq treat it as a new plugin (settings and keys start again, the old copy stays installed), the owner said "yes change".
  The names of the plugin's own databases (`logseq-plugin-inside`, `logseq-plugin-sense`) and console messages still begin
  "logseq-plugin"/"Logseq Plugin:" on purpose. Copies kept before a delete are under `~/.logseq/storages/<id>`, so the old ones stay with the old id.
- **Focus in Quiet sends only the words** (12 December 2026, of Quiet, the menu bar app for focus: "quiet is all about the
  experience, not the setup"; in 0.74.0 a setup of four Focus properties was read from the bullet and its page, then the owner
  found it odd on a project page and the whole thing "getting unwieldy": "yes, cut it down"; in 0.75.0). The bullet's words, or
  the page's name, become Quiet's sentence; nothing is read from the page or written. Do not bring back a setup unasked.
  Focus in Quiet itself was taken out in 0.82.0 (below).
- **The tag and property suggestions are not good enough yet** (13 December 2026: "the tag and property suggestions aren't very good"; asked which way, all four: wrong tags, wrong values, missing the plain ones, too much). First fixes in 0.75.1: a tag called by its name, "last time" only where the newest two agree, a done day not ahead. Ask for a screenshot of a bad one on their own notes before guessing further.
- **Suggestions tested with the owner's models** (13 December 2026: "test it with EmbeddingGemma and Qwen3 0.6B and the writing model. Do research if there is a newer model much more capable"). In 0.75.2 the tag by meaning wins where it and the words differ. Research found nothing much better for the same size: EmbeddingGemma 2 (October 2026) is a little worse on English text, Jina v5 nano a little better but not for commercial use; LFM2.5-350M lost to Qwen3 in its own trial (above). Both models stay.
- **EmbeddingGemma is not used for tags** (13 December 2026: "I found embeddinggemma not useful and overly tagging", then, offered turning tags by meaning off, stricter, or the small model: "back to the small model"). 0.75.4 sets the built-in model back once and takes back 0.75.2's meaning-wins. Do not make tags by meaning more eager.
- **The writing models can be timed from a release** (14 December 2026: "yes add the command", after the bench on their MacBook
  Neo, A18 Pro, 8 GB: Qwen3 0.57 s a bullet and 88 of 99 right, MiniCPM5 2B 1.5 s and 97 of 99, Chrome's graphics process about
  2.3 GB with either; they asked whether an M5 would be faster). In 0.77.0: "Auto-fill: Time the writing models on this Mac and
  copy the results", beside the Auto-fill test's command (no switch of its own). It downloads what is missing and removes it
  afterwards, and never lets go of a copy the person had. Qwen3 stays the first choice until they say otherwise.
  Their M5 (10 cores, 32 GB, Logseq 2.0.4, 0.77.0), the same day: Qwen3 0.20 s a bullet, MiniCPM5 2B 0.43 s, loads 1.2 and
  1.4 s, the same 88 and 97 of 99 right: the 2B on an M5 is faster than Qwen3 on the Neo.
- **MiniCPM5 2B is the first writing model; Qwen3 the second** (14 December 2026: "make MiniCPM5 2B the first choice", after
  the M5's 0.43 s a bullet; in 0.78.0). Listed first, and the Download press with nothing picked picks it, or Qwen3 where the
  graphics chip cannot do half-size numbers or the 2B failed on it before. A pick already made is not changed. This replaces
  "Qwen3 stays the first" above.
- **An email address is a link like a web one, with an envelope carrying ↗ after it** (14 December 2026: "emails shouldn't
  have this" of Logseq's blue, then "1, envelope with ↗" of three drawn: envelope with ↗, envelope with an arrow going out,
  paper plane; in 0.78.1). The ink, underlined, never blue; the envelope shows in properties too, where a web link has no arrow.
- **Five features cut** (16 December 2026, from a page of seventeen that could still go, each with its picture from
  Preferences: "Cut 1, 2, 5, 10, 13"; in 0.81.0): the **Auto-fill test**, **Diagnostics**, the setting **"Update itself"**
  (u p and Logseq's plugins page stay), **Alfred** (the plugin's side and the workflow in `alfred/`) and **Side-by-side
  pages** (⌘-click a link to open it beside). Offered and not picked, so kept: Derived relations, Certain values, Auto-fill
  as a whole, Import from a graph, Export, Smooth focus, Key sheet, Move values, Graph switcher, Auto-link names, the Calm
  look's switches. Do not offer those for cutting again unasked, and do not bring the five back unasked.
- **Focus in Quiet cut too** (16 December 2026, the same day, after 0.81.0: "Also remove 17"; in 0.82.0): the command, the
  bullet's and the page's menu line. Preferences' last group is now called Upkeep. Do not bring it back unasked.
- **The folded summary counts emails: bullets tagged Email** (16 December 2026, from a page of 31 look changes, of item 30:
  "for 30, we should at emails as part of the items to count", then "Bullets tagged #Email" of three ways asked: bullets tagged
  Email, an email address written in the bullet, both; in 0.86.0). An envelope and the number, after the tasks, counted the
  same way: at any depth under the folded bullet. The tag Email whatever its capitals, and any tag under it.
- **All 31 look changes stay** (16 December 2026: "Keep all 31", from a page of the plugin's 31 look changes, each pictured
  with and without: the 21 Calm look switches, the eight marks always on, the folded summary and the tag path; 16, Logseq's
  own search in the sidebar in the plugin's style, and 21, quotes, had been suggested for taking out). Do not offer them for
  cutting again unasked.
- **A page's note is drawn once, as the line under its title, and written in on that line** (20 December 2026: "notes are shown morphed on a tag page. since they are shown in subtitle in this instance, notes are not necessary", "it also shows improperly in the properties section too", "I clicked in subtitle and the one below showed up"; in 0.122.1 to 0.122.3). Never again as a row in the page's properties. In the right-hand panel, where no line is drawn under the name, the row stays and is the only place the note shows.
- **Telling a bullet's tag: ways compared on many notes, short, medium and long apart** (16 December 2026: "create a set of
  different approaches and statistical methods to associate meaning with tags, then test them over a large sample size, then
  we will compare results", and "the notes should be a mix of short, medium, long"). Before that, lining up a tag's bullets
  word for word to read their properties was turned down: "I don't wrote bullet in the same format for eveery tag". Eleven
  ways and all of them together were tested on 23,694 public notes (forum comments, short requests, emails): together named
  the right tag first for 47, 93 and 74 in 100, the way Auto-fill tags today for 5, 33 and 39 (it stays quiet when unsure);
  long notes easiest. A command that runs the same test on their own notes (counts only) was released **once**, in 0.83.0,
  and taken out again in 0.84.0 once they had pasted its counts (asked, as they cut the Auto-fill test that day: "yes release
  it once"). Do not bring the command back unasked. **Their notes, the same day:** 117 tagged bullets under 10 tags (67 short,
  49 medium, 1 long; 138 tagged in all, so their graph has few tagged bullets). Right first, in 100: Learned weights and All
  together 74, Word pieces 70, Auto-fill's way today 27, the commonest tag 18. Sure enough to tag by itself at 9 right in 10:
  Learned weights 59 (6 of them wrong), Auto-fill's way today 12. Short bullets, most of theirs: Learned weights 81. With so
  few bullets a figure can be off by about 8 either way. Auto-fill's tagging stays as it is until they say which way to use.
- **Auto-fill tells an untagged bullet's tag by Learned weights** (16 December 2026: asked "so what works best?", told Learned
  weights, then asked whether Auto-fill should suggest tags this way only where it is right 9 times in 10: "yes build it"; in
  0.85.0). Learned from their own tagged bullets in the background (the newest 3,000; a tag needs five bullets), and offered
  only where 9 in 10 as sure were right on their own bullets. Where it is not that sure, the old rules' tag is offered only
  where the learned one agrees, the tag is too new to learn, or the words name the tag (their 13 December fix stays). Mine,
  not theirs: that last rule, chosen from the public notes (the rules where the two agree were right 8 or 9 in 10, the rules
  alone 5 to 8). Still only offered, never put on unasked. Do not make it more eager without their counts or their word.
- **The old rules for telling a bullet's tag are taken out; only the learned way offers a tag** (16 December 2026, after
  0.85.0: "I don't like the old ways tag system"; in 0.87.0). This replaces the fallback in the entry above and the 13 December
  rule that a bullet naming a tag is offered it: "Called the dentist" is offered Call only if their own Call bullets taught it.
  Gone with it: the tag guessed from properties the words fit, the tag's name in the words, and the old word rules; suggestions
  those had left waiting are cleared. A tag with fewer than five bullets is never offered. Do not bring any of them back as a
  fallback. Untagged pages' guess of a tag from the properties a bullet holds is a separate thing and was left as it is.
- **Tag suggestions have their own switch, "Suggest a tag", under Auto-fill** (16 December 2026: asked whether tag
  suggestions had settings of their own, told they rode on "Fill as I leave a bullet", then "yes give tags their own switch";
  in 0.88.0). On by default. Either switch works without the other; with filling off, a tag pressed is put on and nothing is
  filled. Auto-fill's text and picture in Preferences now say it suggests a tag.
- **The old way of filling properties is taken out, before new ways are compared** (16 December 2026: "It is not that very
  good at filling in the properties. create proposals that don't use LLM"; offered six ways, then "Compare all seprately
  first to see, then, if needed, we can combine them to complement each other. get rid of the current system of filling
  properties first"; in 0.89.0). Until a new way is chosen, Auto-fill fills nothing and only suggests a tag; its two filling
  switches and its command are out of Preferences and the palette. The six ways to compare, each on its own, none a language
  model: (1) each property learned like the tags (words point to a value); (2) where in the sentence a value sits, learned
  from their filled bullets; (3) values that go together (an account and the company it pays); (4) the nearest earlier
  bullet of the tag, copied; (5) the usual value of a property; (6) learning from what they drop or change. Combine only if
  the counts say so. Certain values (`write/sure.js`, off unless switched on) is a feature of its own and was left as it is
  (mine; the owner was asked whether it goes too).
- **The six ways of filling are compared on the owner's own notes by a command run once** ("Auto-fill: Compare the ways
  of filling properties on my notes and copy the counts", 0.89.0; mine, following the tag ways test of 0.83.0 the owner
  ran and pasted). Counts only. Pasted the same day and taken out in 0.90.0: on their notes most values are not in the
  words, no way is sure enough to fill by itself, the best (the nearest twin, words point) are right about 3 in 10.
- **A task belongs to a project three ways, all counted** (16 December 2026, on the page of Todo ideas "Todo: projects and
  now": asked whether a task should count as part of a project only through a property, or also when it links to one or
  sits under one: "all of them"). A project is a node tagged #Project. A task counts when a node property on the Task tag
  points at the project (the owner proposed one like "Task of" [Project], a property of its own, not "Part of"), when its
  words link to the project, or when it sits anywhere under it. The task is never moved. Which of the page's seven ideas to
  build was still open.
- **Now is a pick of the owner's, not the Doing status** (16 December 2026, of idea 4 on "Todo: projects and now": "Doing
  doesn't necessarily mean doing at that moment but more in process, and there are things i want to start as i look through
  project i would like consolidated in a section, similar to 4 and 5"). Tasks picked while looking through projects are
  gathered in one section; a task's status is left as it is. It is kept as a checkbox property, **Now**, on the Task tag
  (asked "would we just add Now as a binary property?", then yes): Add to Now ticks it, Take out of Now unticks it, the
  plugin keeps it out of sight on the bullet, and **finishing a task unticks it** ("yes, untick Now when it's done").
- **Adding to Now is easier than a right-click** (16 December 2026: "I want it easier to add something to now than right
  clicking it"; of four ways offered they ticked two): a mark at the right end of a task's line, past its day, shown only
  under the pointer, that adds it in one press, and the key **n** with the pointer on a task (n again takes it out). The
  mark is **the word "Now"**, small and grey, blue while the task is in Now (picked from three drawn as idea 8 on "Todo:
  projects and now": "A, the word Now").
- **Built in 0.91.0 (Is project in 0.92.0): ideas 1 to 5 and 8 of "Todo: projects and now"** (16 December 2026: "Yes, build them"): By project, the
  project under a task, Project… in the right-click and "for <project>" in the line, Now first in every grouping, Now only, the
  word Now and the key n. Ideas 6 and 7 were built in 0.102.0 (below).
- **A project can also be a page or a tag ticked "Is project"** (16 December 2026). Asked how to treat a tag like Product
  Return, a project in practice but placed elsewhere in the tree: a second parent Project was set aside (its pages would get
  Project's properties, and the tree shows one parent only), then the owner: "should we just add Project as binary to tags
  properties so that is independent even of Todo plugin?", and, of six names, "Is project". A checkbox property **Is project**:
  ticked on a tag's page, every page of that tag (and of the tags under it) is a project; ticked on a page or bullet, that one
  is. The tag Project keeps working. It lives in the notes, so it holds without the plugin.
- **Ways of filling properties are judged by how often their guess is right, not by the 9-in-10 bar** (16 December 2026,
  after a report on maths for filling without a language model leaned on "right 9 times in 10" throughout: "Don't focus
  on 9 out of 10. that is probably not even accurate based on simple tests"). Compare ways by how often the first guess is
  right and how often the right value is among those offered, against the commonest value and the nearest twin. Whether
  and when to fill by itself is a later question, not the yardstick for choosing a way.
- **Before another way of filling is built, count where the filled values came from** (16 December 2026, an "origin audit", so
  that "we know which way of filling can help most"; in 0.93.0). A command run once on their notes, counts only, taken out again
  in the release after they paste the counts. The steps and their order are theirs: the bullet's words, a page it links, its
  parent's links or value, a bullet beside it, the journal day, a repeat, new. Mine, not theirs: a linked page's name is not
  counted as the bullet's own words, and tick boxes are counted apart.
- **A bullet's note, as in Workflowy** (16 December 2026: "Can we add a subtitle to bullets so they are always seen like in
  workflowy? maybe just make it notes property? ... access it with a modifier enter"; then "make it look like workflowy", "it
  should not dissappear when folded", "don't put Notes", "a different font than regular properties, a san-serif"; in 0.94.0).
  The note is the property **Note** (words), made on first use, so it stays in the notes without the plugin. It shows as the
  bullet's second line: no name, smaller and grey, in the face of the bullet's own words, folded too. **Ctrl-Return** goes into
  the note and back: Shift-Return stays Logseq's new line in a bullet ("no shift return add a new line"), Cmd-Return its task
  status, Option-Return takes suggestions. Return in a note is a new line of it; a note left empty is taken off.
  The same day the owner asked for Notes ("the default that comes with logseq"), then took it back: "actually just do Note
  and I was wrong that came with Logseq". The note stays **Note**. It stands right under the words, above the line of other
  properties (0.96.1).
- **The origin counts are in, and the command is out** (pasted 16 December 2026; out in 0.95.0). 39 in 100 of the owner's values
  stand nowhere else, 19 in the bullet's words, 12 a page it links, 15 a bullet beside it, 7 the journal day, 7 a repeat, 2 the
  parent (README, Origin count). Do not bring the command back unasked. Which way to build was not yet decided.
- **The three ideas the origin count favoured are tested on the owner's notes, in the order written, by a command run once**
  (16 December 2026: "Yes, test them"; in 0.96.0): reading what is written, copying from around the bullet, telling first whether a
  property is filled. Counts only, taken out again once pasted. Nothing is filled by it; whether to build any is still open.
- **The counts of the three ideas are in, and the command is out** (pasted 16 December 2026; out in 0.97.0). On their notes reading
  the words and copying from around the bullet together are right first for 38 in 100 values, against 15 for the nearest earlier
  bullet and 12 for the commonest value (README, Three ideas for filling). Asked whether to build it, only offered: "Yes,
  build it" (in 0.99.0): under a tagged bullet, pages, numbers and dates, to press; no text properties, nothing filled by itself,
  no guesses from earlier bullets' values. Do not bring the command back unasked.
  The same day the owner asked for Notes ("the default that comes with logseq"), then took it back: "actually just do Note
  and I was wrong that came with Logseq". The note stays **Note**. It stands right under the words, above the line of other
  properties (0.96.1).
- **Return in a note makes the next bullet; Shift-Return is a new line of the note** (16 December 2026, after 0.96.1 made
  Return a new line: "enter should go and create a new bullet. If I want to add a new line, ill use shift-enter like the
  common hotkey"; in 0.98.0). The next bullet is the first under it where it shows bullets under it, else the next beside it.
- **Nothing moves around a bullet's note** (16 December 2026, with a recording: "the subtitle on a node is extremely buggy"; typed
  in it: "this is not aligned"; in 0.99.1). The note stands in one place at rest, while written in and after, and the other
  properties stay in sight under it meanwhile (0.96.1 had put them out of sight: they went and came back, 36 px each way).
- **A note reads formatted once left** (16 December 2026: "it should allow md to be in formatted mode once out of there and maybe
  bolded items or italisized items should be darker too"; in 0.100.0): bold, italic, struck, marked, code and links drawn, bold and
  italic in the ink of the bullet's words; as typed while written in. Bold is darker only, not heavier (the same day: bold under a
  bullet that is not "looks sort of odd and less like a subtitle"; in 0.100.1); italic stays slanted and dark. A link in it goes where it leads (mine). **Return to the next
  bullet must be quick** (the same message: "the enter and creation of new node is slow").
- **No test Logseq on the owner's Mac** (16 December 2026: "don't control computer", said while a separate test Logseq was
  being driven on their screen). On their computer, check with `node tools/check.js` only, and write any real check for the
  cloud. Say what was not tried in a real Logseq.
- **Words pasted into a note stay in the note** (16 December 2026, an Alfred snippet "- **UPDATE, …:**" became a bullet; "Yes,
  fix it"; in 0.100.3), exactly as pasted: **the dash stays** (0.100.3 took it off, as Logseq does in a bullet; the owner: "it
  still takes away the -"; in 0.100.4).
- **Check what a change touches, not everything** (16 December 2026, of the full run of checks started for the subtitle's fix:
  "why do you do a 20 min check for an isolated ui issue"). For a fix in one place, run its own checks and its neighbours'.
- **A page that shows one of Logseq's tables is always wide, as Ontology is** (17 December 2026: "can we make pages with
  tables always in wide mode just like we did for ontology"; in 0.101.0): a tag's or a property's page, or any page with a
  table view, takes Logseq's wide-mode width whatever t w is set to. Only the main page; the sidebar keeps its width.
- **The last two Todo ideas are built** (17 December 2026: "now finish the two Todo ideas"; in 0.102.0), as drawn on "Todo: projects
  and now". 6: By project, a project shows its next step alone with "Show 3 more", and its heading says "2 of 6 done". 7: "What for
  today?", first in Todo on a new day while Now is empty, with what is overdue, due today and each project's next step; a press on
  a line adds it to Now, Done puts it away until tomorrow. Mine, not theirs: the button says "Show 3 more" as every list of the
  plugin does (the page drew "3 more"); a cancelled task is not counted and "0 of 3 done" is not said; the pick has a switch under
  Tasks; a task's day and project say why it is offered, in place of the page's words "Overdue" and "Next step". The pick learning
  from earlier days was only a "could" on the page and is not built.
- **The morning pick does not learn from earlier days** (17 December 2026, asked whether to leave the learning out for now: "Yes,
  leave it out. don't include it in future"). "What for today?" keeps its one order: overdue, due today, each project's next
  step. Do not build or propose the learning again unless the owner raises it.
- **Ontology's tag areas in a narrow window are fine as they are** (17 December 2026: asked whether they had seen the two areas
  drop under each other with the left sidebar open, "No").
- **Auto-link names never links inside a file's name** (18 December 2026: "the automatic creation of links is getting in the way
  of PDF names I create"; in 0.102.2). A bullet whose words hold a file's name (ending .pdf, .docx, .jpg …) is left as typed, all
  of it, and so is a file's own name: the case they meant ("this is with assets attached which often don't carry the actual
  filename"). Mine, not theirs: the whole bullet rather than only the name, and the list of endings.
- **Tags offered and properties filled are "not good"** (19 December 2026: "The current models and suggestions are not good",
  then, of four parts, "Tags offered" and "Properties filled in"). Tried in the test Logseq with about 85 made-up tagged bullets:
  the tag is offered only where a new bullet repeats a word of that tag's bullets ("Called…" gets Call, "rang the dentist"
  nothing): of 16 new bullets 7 right, 1 wrong, 8 nothing.
- **Not Qwen** (19 December 2026: "Qwen did not work well", of a proposal to have Qwen3.5 4B offer a tag where the words are
  not enough; it chose right 21 of 24 made-up bullets there). Do not propose a Qwen model again for this unasked. On the same 24
  bullets, given the tags with three bullets each: Nemotron 3.5 Bolt E4B (NVIDIA, on Gemma 4) 20, Gemma 4 E4B 18, LFM3 1.7B 16,
  Ministral 3 3B 15, MiniCPM5 2B 8. Nothing built yet.
- **Nemotron tried on their own notes, inside the plugin** (19 December 2026: "yes make the Nemotron test command", then "Go the
  route when I used qwen": downloaded once and run in Logseq on the graphics chip, as the writing model was up to 0.80.0; not
  through Ollama or another app; then "Why don't I just test it on my macbook"). In 0.103.0, a command run once: each tagged
  bullet asked of the model and of today's way, counts only copied, the 5 GB taken off the Mac after. The browser copy of the
  model chose right 16 of the 24 made-up bullets (the copy run otherwise, 20). When the counts come back, the command goes.
  The model is taken off the Mac after the run (asked "Should I keep the model on your Mac after the test instead of
  deleting it?": "no"). And a way to delete it whenever (19 December 2026: "make sure I get option to delete after"):
  a command, named in every notice of a run that leaves the model behind (0.104.1).
- **Changes reach main by a pull request I merge myself once its scan passes** (19 December 2026, first "open the pull request
  so I can merge it", then: "After every PR, wait for scan, then merge it. if there is an isssue, fix it, then merge fixed PR").
  GitHub holds every push to main until its code scan (CodeQL) has run, which it runs on pull requests: open one, wait for
  the scan, and merge it (squash or merge, by `gh api`); where the scan finds a problem, fix it on the same branch, wait for
  the scan again, then merge. The release builds once it is merged: tell the owner the version once it is out.
- **Today's tag suggestions are awful in use, though the tests grade them well** (19 December 2026, after the Nemotron counts and
  a proposal to have the learned way offer its best guess where it is not sure: "No, the one I have is awful. It grades better
  than it is", and before it "I need something fast"). Asked what is awful: **wrong tags** and **misses obvious ones**; not tags
  on bullets that need none, not slowness. Do not propose making the learned way more eager again, and do not trust a test's
  counts over what they see; whatever replaces it must answer fast.
- **Nemotron tried again, fast and only when sure** (19 December 2026: offered Nemotron reading the tags once and keeping them,
  offering a tag only when very sure, and knowing small tags too, at the cost of the 5 GB staying on the Mac, first as one more
  test run: "yes build the test"; in 0.106.0). Whether it goes into Auto-fill waits on those counts.
- **The Nemotron model stays on the Mac after a test run** (19 December 2026: asked "why is it download the model again", told a
  full run deleted it as they had chosen, then "yes keep the model"; in 0.107.2). This replaces the "no" to keeping it above.
  "Tags: Delete the Nemotron model from this Mac" deletes it whenever, and the run's last notice names it.
- **Nemotron, fast, is still not good enough to offer tags** (19 December 2026, their counts of 0.107.1): 0.23 s a bullet,
  but wrong 53 against 62 right, and wrong 36 against 53 right even when 95 in 100 sure; told so.
- **Nemotron can suggest tags, for the owner to judge in use** (19 December 2026, after its counts and my "not good enough":
  "can you just let me use it for myself"; in 0.109.0). "Suggest tags with Nemotron" under Auto-fill, off by default: in place of
  the learned way, every tag of two bullets or more, offered whatever Nemotron names (no sureness line: its sureness did not
  tell right from wrong), never put on by itself. The model is kept; deleting it switches this off. Their use decides, not a test.
- **Nemotron can suggest property values too** (19 December 2026: "I want it for properties too"; in 0.111.0). "Suggest values
  with Nemotron" under Auto-fill, off by default: for properties that take a page, a choice or words, one of the values the
  property already holds on that tag's bullets, or none; numbers and dates stay with the usual way. This sets aside, at their
  word, the 16 December "proposals that don't use LLM" for these properties. Asked whether the usual way still runs, told:
  for tags not while Nemotron's switch is on; for properties, only numbers and dates while the values switch is on.
- **Nemotron's values replace the usual way entirely** (19 December 2026: "turn off the old way for properties too"; in 0.111.1).
  With "Suggest values with Nemotron" on, core/around.js offers nothing; numbers and dates are asked of Nemotron too, chosen
  among those written in the bullet (and its journal day). Off, the usual way is back.
- **The old (non-language-model) suggestions are gone; Nemotron is Auto-fill's only way** (19 December 2026: "is settings clear
  about this?. the old system of auto suggesstion should be totally removed"; in 0.112.0). Two switches, "Suggest a tag" and
  "Suggest values", both Nemotron's and saying so, off until switched on (nothing downloads 5 GB unasked); after the update each
  stays on only where Nemotron was on for it. The Nemotron test command went with the old way. Do not bring back a learned or
  rule-based suggester alongside without asking.
- **A review of the ontology by Nemotron, in focused passes, not a bigger model yet** (19 December 2026, offered Nemotron or
  Gemma 4 26B through another app: "lets wait. maybe you could design nemotron to be more focused, so you have it look at
  ontology, then you can have it look at properties of tags, then the name of properties and what they are connected to,
  etc"). Run on command; one narrow question at a time with fixed answers, pass by pass.
- **The review is built into To tidy, tags and properties together, for the owner to try day to day** (19 December 2026: "test
  different ways of propmting", then "is this ready to be used, or you still have to write code. I would prefer to test myself
  day to day", then "I also need it for properties too"; in 0.113.0). "Review with Nemotron" at the top of Ontology's To tidy;
  what it finds joins the lines of the same kind (Move…, Merge…, Take off…, Change…, Not this) and is kept until the next review.
  Asked as the trials found best, on two made-up sets of notes with mistakes planted: a tag's place by "which broad tag should
  it be filed under", the tag and two of its bullets first (7 of 8 caught); doubles by names only, never against the tags above
  or below it (4 of 4); a property on the wrong tag, the tag and its bullets with what each property holds (5 of 5, 1 false
  alarm in 14); two names for one property (10 of 12, 9 false alarms in 32, many arguably doubles); the tag a property's pages
  should have, ignored where it names a tag that gives the property (the trial's every false alarm was that). A yes or no for
  each, worked examples, a definition first, or reasons first did no better.
- **The review does not know continuants from occurrents; a bigger model is to be tried for it, Inkling 2 Mini, on their Mac**
  (19 December 2026: "is it aware of ontology and the difference between occurent and continuant?", told no, then "perhaps we
  need a bigger model for this", "I only have 32gb", and "yes build the test for my mac but try Inkling 2 Mini"; in 0.114.0).
  Auto-fill keeps Nemotron (fast); only the review would move. A trial command on made-up notes compares Nemotron and Inkling 2
  Mini (Thinking Machines, 26B mixture of experts, through Ollama, about 20 GB, made for 32 GB Macs), each with and without a
  line saying what Continuant and Occurent hold. The two models never run at once. Which model the review uses waits on its counts.
- **The trial's made-up notes were too simple; it now starts with a tree the size and shape of theirs** (19 December 2026: "what
  does it test? these could be too simple", then showed their own tree and properties; in 0.115.0). The harder tree's mistakes are
  those a careful reader of an ontology sees (a role as a kind of person, a part as a kind of the whole, a paper under the
  happening it is about, a happening under the thing it happens to), with look-alikes that are not doubles. Every name in it is
  made up: their own tree is never copied into the repository, only its size. The test runs on their main computer (32 GB), by the
  command in Logseq; their development computer has too little memory for the bigger model.
- **Nemotron's counts in the review trial, on their main computer** (20 December 2026, 0.115.0, pasted by the owner). On the harder
  made-up tree, the size of theirs: asked plainly it caught 20 of 31 planted mistakes and raised 53 false alarms in 219 fine
  things; told what Continuant and Occurrent hold, 15 of 31 and 37; told the rules of a tag tree too, 2 of 11 and 24 in 80. So
  better wording does not do in place of a bigger model, and on a tree like theirs most of what Nemotron's review lists is wrong.
  Inkling 2 Mini did not answer in that run (a fault of the trial's, fixed in 0.115.1); the choice of model still waits on its
  counts. Nothing is decided about the review itself yet.
- **The review's way of asking is to be changed as the research found, tried in the test first** (20 December 2026, after the
  report `reports/Prompting local LLMs for ontology review.md`, asked for with "is this considered best practice for tasks like
  this"; told in short: fewer choices, show the tree, check each answer again, count before asking; "yes build those changes into
  the test"). The test gets a new way of asking beside the plain one; the review itself in To tidy stays as it is until the
  counts say which way and which model it should use. They also asked whether a normal review asks 800 questions: no, about 200
  for a tree their size, the test asks more because it asks several trees several ways.
- **The review trial asks Inkling 2 Mini alone** (20 December 2026: "that will take forever with inkling", "will it just test
  inkling now", then "yes release it but only test inkling"; in 0.116.1). Do not put Nemotron back into the trial unasked.
  One model in memory at a time: Nemotron is let go before Inkling loads ("my ram goes into red with inkling when it started").
- **Inkling 2 Mini is too much memory; a mid-size model is tried for the review** (20 December 2026: with Inkling loaded Ollama
  took 21 of their 32 GB, "that is too mich"; offered a mid-size model, staying with Nemotron, or finishing the one Inkling run,
  they chose the mid-size model; in 0.117.0). The trial asks Gemma 4 12B, about 8 GB. Do not propose a model of 20 GB or so again.
- **Ternary Bonsai 2.5 27B is tried for the review, beside Gemma 4 12B** (20 December 2026: "how about Ternary Bonsai 2.5 27B";
  in 0.118.0). Their pick is asked first. Which model the review uses still waits on the counts.
- **Each model in the review trial had its own command** (20 December 2026: "add commands to do seprate one for bonsai, the
  other gemma"; in 0.119.0). Replaced by one command when the trial moved to LM Studio (below).
- **Bigger models are tried through LM Studio, not Ollama** (20 December 2026, after Ollama could not read Ternary Bonsai 2.5
  27B: "i am going to switch to lm studio"; in 0.120.0). The owner downloads and loads the model in LM Studio; the plugin asks
  whichever is loaded and names it in the counts. Do not bring Ollama back unasked.
- **A model the plugin downloads shows its progress in the message at the bottom, as Nemotron's does** (20 December 2026: "next
  time, show a download indicator in the corner like past models"). Where another app downloads it (LM Studio), that app shows it.
- **Gemma 4 E4B's counts in the review trial** (20 December 2026, pasted by the owner; LM Studio, thinking on). Harder tree: in
  small steps 1 of 31 caught and no false alarm; the plain way 18 of 31 with 27 false alarms in 219 (Nemotron, built on it: 20
  of 31 with 53). As it stands the small-steps way is no use with this model; why is not known yet (0.120.1 makes the counts
  say). Nothing decided.
- **One trial command, for whichever model is loaded in LM Studio** (20 December 2026: asked "did you take away commands for
  both models?", told yes and offered two commands that load their own model, they said "no"). Keep the one command; the
  owner loads the model to test in LM Studio. (0.120.0 made this change without asking first: ask before undoing what they asked for.)
- **The review trial's questions are not precise enough, and its counts mislead** (20 December 2026, after seeing the questions
  asked: "your questions are not very precise or show nuances. your tests are a waste of time and misleading"). Do not present
  its counts as a verdict on a model, and do not run more models through it as it stands. Faults seen in it: "things that last
  or happen" in place of what an ontology distinguishes (a kind of, a part of, a role, a paper about, a quality or condition);
  the tag being placed shown inside its present group, which hints to leave it; made-up trees whose own placements can be
  argued. Next questions are shown to the owner to correct before any model is asked.
- **The ontology keeps the thing itself apart from its happening** (20 December 2026: "there needs to be a distinction for the
  thing itself and its temporal manifestation", and of the tree: "it is imperfect"). The thing sits under Continuant, its
  happening under Occurrent, joined by a property from the happening to the thing (as a stay points to its hotel, a payment to
  what is owed). Any review of the ontology, and any question put to a model about it, starts from this distinction: is a tag
  the thing or a happening, which thing, are the two kept apart and joined, which side a property describes. The confusing
  places in the tree are mostly where this is not yet clean; the review finds them, it does not impose BFO from outside.
- **The review's new questions are on a page for the owner to correct; nothing in it is decided yet** (20 December 2026). The page
  "Questions for the ontology review" (https://claude.ai/artifact/XBbToKUvJ5xTtFtcdMsxnA, the owner's own, with their real names:
  never copy it into the repository) writes the questions in full, worked by hand on their tree, and ends with the choices I
  made; they may comment on the page: read those before building. No model was asked and the test is unchanged. How the questions are built, mine until they say otherwise: (1) count first, with no model (what links to
  what, how often filled, the tags of the notes a property is on or links to); (2) the model reads a name without being shown
  where it is filed, what it links to or how it is kept; (3) the plugin compares, and where they agree nothing more is asked, so
  a finding is never "it did not say None"; (4) only a disagreement gets a second look, both sides shown, one test. The answers
  are the reasons (a kind of, a happening of, a record of, a part of, sorted on other grounds), never a place and never a free
  sentence; "the name is used both ways" and "the name does not say enough" are answers, and give a short list of names for the
  owner to write a line on, not a call to move or merge. The tests: a happening takes time and is partly there, a thing is all
  there and can change (asked of one note); which thing can it not do without (a repair and its machine); for a property on a
  happening, lay one thing beside all its happenings: a fact the same on each belongs to the thing (and tends to be filled once);
  a day on a thing is its own start or end, a deadline, or a happening folded in. Not to raise: a thing with no happening, a
  missing link to the owner themself, new groups or tags, anything by an outside rule, more than five at a time. Left out: which
  middle group a tag goes in (the groups' names do not say what they hold).
- **Do not ask the owner how their ontology should be read; decide, and write the questions for the model** (20 December 2026,
  after the page ended with eight questions to them and my message with one more: "But you are supposed to make the question
  for the LLM, not me. Why are you asking me questions?"). Where a question to the model can go two ways, choose, say which was
  chosen, and let "Not this" on a finding be their answer. The eight are settled so, mine: a happening is what takes time; a
  happening kept as one day on a thing is shown only where a tag for that happening exists; a name read two ways is left alone
  unless their links settle it, and they are not asked to define tags; the model sees names and counts only, no values or note
  titles; one "happening of", not sorted into types; no new groups and no moves between middle groups; two tags that sort the
  same things on different grounds are never offered as rivals.
- **No more models for the ontology review** (20 December 2026: "no more models", after Gemma 4 E4B and Ternary Bonsai 2.5 27B
  each caught almost nothing in small steps: 1 of 31 and 3 of 31, both saying "none" to nearly every double). Do not propose
  trying another model for the review unasked. Work on the small questions themselves, or on something else.
- **Every model, suggestion and prediction is taken out** (20 December 2026: asked to remove "any features with models or suggestion
  or predictions"; offered models only, or every guess too, they said "the other things really have not been useful either").
  Out: Auto-fill (the tags and property values offered under a bullet, Option-Return, the dashed suggestions), the model behind
  it, the ontology review and its trial commands, To tidy's guesses (doubles of tags, properties and values, tags that belong
  elsewhere, properties worth adding) and Todo's "What for today?" pick. Stays: what is counted, not guessed (unused tags and
  properties, tags used once, properties rarely filled), values written where exactly one thing can be meant, and the plugin's
  lists of what you press yourself. Do not propose bringing any of these back unasked.
- **Certain values are removed too** (20 December 2026: told what they and the links from names were, asked whether both go: "remove
  certain values"; in 0.122.0). Auto-link names and Link web addresses stay. Nothing is written into a property by itself any more.
- **What points at a page is headed "As <property>"** (20 December 2026, design only, not built: "the As makes it clearer").
  Each list of pages that name this page in one of their own facts reads "As Diagnosis · 3 patients", "As Payment Source ·
  Electricity, Internet". Group words were turned down one after another: "Things / Story" ("not a fan of names"),
  "Relations" ("too vague"), "Depends on it" ("doesn't make sense"), "Its role" / "Roles" ("Its doesn't apply to all things";
  "would role make sense in medical nodes, cancer, research"). Any word must fit every kind of page (people, diseases,
  research, money), not only the test bills; the meaning lives in the property's own name.
- **A property's list is never split** (20 December 2026, design only: "You are splitting "Ordered" property ... Are you sure
  you have a vision", after a drawing moved its 3 undated items to a list of names and its 6 dated ones to a shared timeline,
  and put the property name at the right). What points at a page stays grouped by the property, the owner's own word for the
  tie. Sorting by kind of thing (lasting / happened) is not a reason to break a property apart.
- **One step further (derived relations): ten ways reviewed** (20 December 2026, design only, in comments on the page "One step
  further: ten ways to show it"). Turned down: a grid of what she ordered × kinds ("won't apply to most things, confusing
  visually"), full sentences ("complicated"), curves on the time line joining a thing to its cause ("just no"), a map of rings
  ("no"), and routes drawn with arrows and property names ("way too much going on"). Liked: a rule set once on the tag ("decent
  idea") and margin notes ("Decent. How will you decide what to show?" - answered: by counting, rare kinds named, common ones
  as counts). Asked of folds under each row: you must be able to see all reports at once. A row of kinds over the list was
  questioned as no different from today's ƒ menu.
- **No margin notes beside each bullet** (20 December 2026: "this is repetitive information", circling the notes and the "What
  came of these" line drawn together). One step further is shown once, as one line of kinds under the property; what came of a
  single bullet is seen by digging it.
- **One step further sits apart, as queries** (20 December 2026, design only: ""What came of these" doesn't make sense for
  most things. It is good to separate it visually. can have this section as like a query you described with many already
  there or suggested"). Below the properties, on its own ground, each query is one line, "<kind> through <property>"
  ("Reports through Ordered 2"); kept ones are kept on the tag; the rest are offered by counting what the notes hold (the
  owner asked for these offers: they are counts, not guesses, so they do not undo the removal of suggestions).
- **What comes through a property sits under that property** (20 December 2026: "each can go under what they are related to ...
  reports and labresults are connected via ordered, so they should be under ordered not recommended"; of the list of kinds not
  kept: "that should not appear this large"). Right after a property's bullets, on a shaded ground, its kept kinds (Reports 2,
  Lab results 8), with no "through" word since the place says it; the kinds not kept are one small line ("Also: Pharmacy fills
  6 · Side effects 6 · +").
- **Under each property: "Direct connections", then "Derived connections"** (20 December 2026, the owner's own sketch: indented
  or shaded, the derived part "looks like part of last bullet" or "takes precedence"; "keep it in same indentation, just
  visually distinct ... Derived connections would take less prominent than Direct"). Same indent for both; the Derived
  heading quieter than the Direct one; derived bullets hollow.
- **Tags are written in small capitals, regular weight** (20 December 2026, design only, then "smaller caps": a size below the
  text, about 10.5 beside 16, counts beside them at the same small size; "first we have to make font change for tags
  to be all capitals, regular weight", after asking whether "Ordered" is a property and "Reports" a tag). So a tag never reads
  like a property or a page: TREATMENT SESSION after a bullet, REPORT 2 as a heading among derived connections, by the tag's
  own name (singular), not a plural made up for it.
- **A property's name in Relations ends with a colon** (20 December 2026, design only: "put `:` after each property"):
  "Ordered:", "Recommended:", so it reads as the line each bullet below holds ("Ordered: <this page>").
- **A derived row reads: the thing, an arrow, where it came from** (20 December 2026, design only: "a makes sense but the
  other way. since we would be scanning for reports"). "○ Pathology report → Second liver biopsy": the derived thing first,
  hollow bullet, then a grey arrow to the direct bullet it points at (the arrow follows the tie: the report points at the
  biopsy; corrected the same day after "is arrow in one direct make sense though?"); no date column. Turned down for this: grouping
  under each source, and counts on the direct bullets.
- **A property heading in Relations reads "Ordered: ◇"** (20 December 2026, design only, the owner's idea: "put `Property:
  [diamond glyph used elsewhere]` so that make it clear that the items below are from when `Property: Page` because it could
  look like the items are part of that property"). The ◇ is the plugin's page mark (search, Recent); it stands for this page,
  so the heading reads as the line each bullet below holds, without repeating the page's name.
- **Direct headings read "With Ordered: ◇"**, "With" in regular grey, never bold ("With should not be bolded. that
  doesn't make any sense") (20 December 2026, design only: "I mean With, so like nodes with "Ordered: ◇" are
  below"). One word for every property and every kind of thing, so nothing is split. Derived headings are to spell out the
  chain with the same word, avoiding guesswork and too many words or symbols ("REPORT with Report on: something with
  Ordered: ◇" offered; not chosen yet).
- **The property in a heading sits in a faint pill, apart from "With"** (20 December 2026, design only: "do something to make
  them visually apart they look like part of the same thing", then "that looks good"): "With [Ordered: ◇]", the pill in dark
  type on a faint grey ground, "With" plain grey before it. The same pill for each property in a derived heading.
- **"Name from the other side…" and "Hide on the pages it points to" are taken out** (20 December 2026, in 0.123.0: a list hidden
  by mistake could not be found again, "remove this feature"; "Ordered by" shown as "Ordered" made its nodes seem ordered,
  "remove the feature of changing prepositional or grammar of how it is read"). A property's list is named by the property's
  own name, word for word, everywhere (derived tabs too); every list hidden before is shown again. Do not reword a
  property's name by grammar again.
- **Tags are written in Charis SIL (Charter), upper and lower case** (20 December 2026, in 0.124.0). Small capitals in
  Relations alone would break "one meaning, one look": a tag looks the same everywhere ("they have to be consistent
  everywhere"). Source Serif 4 and Literata were "not distinct enough while still being readable"; italics, slabs and
  Fraunces were drawn too; then "try charter like fonts", and of those "try J charis sil". Same size (.92em, its small
  letters as tall as Commissioner's were) and grey. Small capitals for tags are set aside.
- **A property's list in Relations is headed "With [Property: ◇]"** (20 December 2026, in 0.124.0: "change on main and add
  the diamond"): the With pill from the design, built. The diamond is the page's own mark (the kind mark of a page).
- **Connections and Associations** (20 December 2026, in 0.125.0, from the owner's sketch: "Moving away from tabs may be
  better if items arise plus this show some logic"; "begin building the overall struucture. Be sure to treat everything else
  like dates the same. dont change"). The section is **Connections** (was Relations). A property's list goes by type: a
  heading per type over its nodes, no row of kinds; the ⋯ after "With [Property: ◇]". The ⋯'s **Organize by** offers Type
  and Flat list first (then a month or a property); Sort by, Timeline, Date and the rest unchanged. Derived relations stand
  under **Associations** below, one list per property they come through ("Via [Property: ◇]" for now). The Associations
  headings ("REPORT · [Report on:] a PROCEDURE EVENT above" offered) are still to be worked out with the owner.
- **Tags in PT Serif; the heading is the pill alone** (20 December 2026, in 0.126.0: "change serif to pt serif", "remove
  "With" Lighten grey background behind property and diamond"). Charis SIL lasted one release. A list's heading reads
  "[Ordered by: ◇]" on a lighter grey (4%). A type's heading is a tag at a tag's size (.92 of the words) and opens the tag;
  Sort by says Type as Organize by does ("reconcile two menus") and is hidden while the list goes by type; what is set and
  the days stand at the heading line's right end; the + under a type asks the name alone.

- **A property's list has no tabs; the heading is large and without grey; two menus, one for dates** (20 December 2026, in 0.127.0, on a call: "get rid of the tab", "make ordered by the property plus the diamond bigger, remove the gray", "date menu deals with dates, dots deal with sorting and more"). The label saying what is set and the days open Date, its position and Timeline alone; the ⋯ holds Organize by (Type, Flat list, Month, then properties), Sort by (Date, Last changed, Name), Select several and moving. A property is offered under Organize by only where most nodes hold it and its values are shared (core/view.js, offers): not changed; the owner wanted it placed below the other ways, written plainly (not with the diamond: on a page the diamond is that page). Still to settle: the words of the Associations headings.


- **The full check in the test Logseq runs only once enough has changed** (the owner, 20 December 2026: "I only want full check after I have made sufficient changes"). Between, run the quick checks and the one check that touches the change; the release and the pull request wait for that full check.


- **Associations rows read `Name ~ › Middle (Prop: ◇)`** (the owner, 20–21 December 2026, after "none" to the first five designs and a dotted line, then "do ~"): the ~ sits close to the names; the brackets hold the property from the middle node to this page with the page's diamond, turned round `(◇ Prop)` where this page holds it. Only two-step links belong in Associations: no direct connection ("why would you have a direct connection?"). Folded rows are plain, no boxes or outlines; a box only appears on unfold.
- **An unfolded middle node looks exactly like an unfolded node in Connections** (the owner, 21 December 2026): soft grey ground, thin line starting directly under its arrow, content indented under its name, one step in per unfold. The Associations heading is the property and the ⋯ (no "Via", no ƒ): the ⋯ holds Through (routes) and Look at (the views).


- **Associations, the drawn layout (not built yet)** (the owner, 21 December 2026, after "the heading is misleading" and many drawings): no property heading, only "Associations" and the ⋯; a flat list, each item with its type in grey right after its name and its date at the right; line 2 is the item's own link, quiet and not bold, `Bill Occurence of: › Internet`; line 3 is the middle page's property, bold with the page's diamond (`Payment Source: ◇`, turned round `◇ Prop` where this page holds it), indented to hang under its own middle name (further in under a longer one, less under a shorter one). **No tilde** and **no stair line** between the lines (asked and turned down: "no"); a thin line appears only when the middle page is fully unfolded.


- **The two sections are called "Pages directly linked" and "Derived links"** (the owner, 21 December 2026, after "connections and associations is too vague"; "Direct links" was said first, then changed to this): the first holds pages that wrote a link pointing at this page; the second holds what follows from two written links in a row, so nobody wrote it (the plugin works it out). Replaces "Connections" and "Associations" in the section headings and the words about them; not renamed in the code yet.

- **Built in 0.128.0 (not released)**: the Derived links layout of the owner's sketch ("use this", 21 December 2026): grouped by type, one line per node with a quiet `via Node`, the two links under it on a press, in a grey band. Where no direction word was drawn, a link held by the middle node reads `← Prop:`.

- **The first section is now "Direct Page Links"** (the owner, 21 December 2026), replacing "Pages directly linked" (and "Connections"); Derived links stays. In a derived row's band the node's properties are drawn as an opened node draws them: the name in a column, its value beside it (a page as a › and an underlined name, a tick as a box), the property that joins it to this page bold, with its real value.
- **Every unfold stands in a soft grey box with round corners** (the owner, 22 December 2026, in 0.128.1): a value opened by its arrow too, not only an opened bullet; corners 10.
- **A page's title has the page's diamond before it** (21 December 2026, asked by the owner, in 0.129.0: "add the diamond as the icon of pages next to them on the left", "I am referring to the actual page"): in the place, size and grey of Logseq's own # on a tag's page and P on a property's, which stay. A picked icon, or the tag's, stays in its place. Every such mark is centred on the title's line ("make it vertically centered with text", the same day), Logseq's own # and P too, and takes no more height than the words. Drawn like the diamond of a list's heading ("Located in: ◇"), not like Logseq's grey #: in the title's own ink, a little smaller, crisp ("make the diamond a bit smaller and darker like and sharper like the one used", the same day, in 0.129.1); Logseq's # and P and a picked icon follow it in ink and size. Its size stays the height of the title's capitals, not the heading's ratio (the heading's diamond is a fifth taller than its capitals, which a mark beside small words needs): asked "should it be same ratio as it is to property", shown both, "Keep A" (the same day). Not on a day's page (mine: the date is its mark, and the Journals list would carry one per day).

- **The section is "Relations", in two parts: "Direct" and "Derived"** (the owner, 21 December 2026: "the linked section will be called Relations and made up of Direct and Derived"). Replaces "Direct Page Links" and "Derived links". Relations keeps the section's word and thin line; Direct and Derived are the small quiet word of a group (13, semibold, grey), the ⋯ at the line's right end, no line of their own.
- **Direct goes by kind first; the property stands quietly on each kind's line** (the owner, 21 December 2026: "it makes more sense for the `Property: ◇` to go under rather than act like a heading"; shown two ways, the property on a line of its own under each kind, or on the kind's own line: "build it with the property on the kind's line"; "it should be smaller like a property is in general in Nodus"). "⌄ Action 1  For project: ◇": the property in the property's own look (the mono face, grey, regular), as large as the name after "via" in a Derived row (13; the owner, the same day: "payment source should be same size as the text after via"), a small "with" before it drawn as "via" is ("add "with" in between like "via"", the same day; "With" had been taken off the old list heading on 20 December: here it is asked back, between the type and its property), the diamond grey and small with it; no line of its own, no step further in. Every property list of a page is one Direct list; a kind tied by two properties has a line for each ("Action 2 For project: ◇", "Action 1 Owner: ◇"), one after the other. This bends "A property's list is never split" (20 December 2026): the owner chose kinds as the first way to find things, as Derived already has them. The + is on each kind's line (a node of that kind and that property); the ⋯ on the Direct line; Flat list gives the nodes under their property's line alone.

- **A tag suggested by Apple's on-device model is built, off by default** (the owner, 21 December 2026: "build plugin feature to nodus to use AFM 3 Core via fm serve or other means with logseq"; after trials on a tree the size of theirs, "it is pretty good, better than the score suggests. the ontology itself is not perfect"; shown the drawing, "Yes, build it"; in 0.131.0). This is asked for, so it is not the guessing taken out in 0.121.0 coming back unasked; the rest of that removal stands. In a bullet with no tag, Option-Return asks; one line under the words offers one tag of theirs; Option-Return again (or a press on the name) puts it on, one step of Undo. Never by itself, never a list at once, never written unasked. The drawing said Return would take it: built as Option-Return a second time, because Return is Logseq's new bullet (their rule: do not take keys the hands already use). Told them when it was reported.
- **How the model is asked follows Apple's own guidance, read before building** (the owner, 21 December 2026: "read best practices from apple before building"): instructions (ours: a role, the rule, their tags drawn as an outline) kept apart from the prompt (their words); fewer than five examples, here four of their own already-tagged bullets that read most like the note; one specific task; plain text, never a structured reply (asked for a structured reply, the model refused notes about health six times in seven; plain text, none); the model's answer followed down the real tree and cut where a name is not a real tag; nothing sent that could pass the 4,096 tokens, since Logseq's request hides why a 500 came. Counts on 24 made-up notes against a tree of their size and shape: Core without their own notes as examples 11 of 24, with four of them 22 of 24 (the made-up examples were written to match the test's kinds, so the second number is too good); Core Advanced on their other computer 17 of 24 with an earlier prompt. Full account: reports/AFM 3 Core with Logseq.md.
- **Not done in 0.131.0, said to the owner:** Preferences shows no live "model is running" mark (the line under the bullet says it plainly when asked); the licence for a plugin other people install is not settled (Apple's terms bar programmatic use "except as expressly permitted"; `fm serve` is Apple's own server for programs; the forum thread asking this sits behind a robot check); the real Logseq could not be run on the computer this was built on, so how the line looks under a bullet was not seen.

- **The link shows as a property line on each Relations bullet, folded too (built in 0.136.0; replaces "Direct goes by kind first; the property stands on each kind's line" and "Derived goes by type and by the node each bullet came through" below, both from 0.133.0, which stand turned down)** (the owner, 21 December 2026: "for direct and derived do the same, the nodes show will have what links them shown in a property that looks just like a regular property, but ... visible even when unfolded, sort of like the notes section"; then "we won't use diamond. just put the full name" and "no need to put (Specializes in ◇)"). Direct: under the name, `Specializes in  Bile duct stents` (the property, then this page's full name; no ◇). Derived: under the full title, `Performed by  Lance Uradomo and 2 more`, and under the middle name the property that joins it to this page, `Specializes in  Bile duct stents` (the owner, 21 December 2026: "put property under them that makes them connected"; no brackets), indented as an opened middle name's content is: its words start one step right of the line that would run down from the name's arrow ("the vertical line would go directly through the property name" if it sat at the arrow); "via" on the title's line goes. Where there are several, **all of them are listed, each with its own arrow ready to unfold and its own joining line under it; no "and 2 more"** (the owner, 21 December 2026: "you won't have and 2 more ... you'd have the list also ready to unfold"); an opened name stands in its own soft box with the line under its arrow, its joining property its first line, in the place it had folded (drawn, measured equal). Nothing shifts on unfolding (the owner: "there shouldn't be a shift of properties when unfolded ... already in the top space ready to go"): the link lines stand in the same place folded and unfolded, the arrow's room is kept, the grey box grows outward, and unfolding only adds the other properties below. Not yet decided: whether "with Specializes in: ◇" leaves the kind's line in Direct (asked 21 December 2026).
- **Derived: the names run across, as any property's values do** (the owner, 21 December 2026: "wouldn't they list the names of doctors horizontal when they are value of performed by"; "Yes, build it"; built in 0.136.0). Replaces the stacked list of names above: `Performed by  Lance Uradomo  Maria Okafor  Daniel Reyes` on one line, each with its arrow, and one joining line under them (`Specializes in  Bile duct stents`), the same in the same place folded and unfolded. An opened name drops its box below the joining line. Built: names that join through different properties get a line of their own each (a property, its names, its joining line); a link that runs outward from this page reads "← Property". Direct: first built as one line per bullet, the link on the name's line in a column ("Lance Uradomo   Specializes in  Bile duct stents", 0.136.0), then turned under the name by the next entry (0.137.0); a bullet tied by two properties stands once with two links; the type's line says only the type and its count, no "with", no "via". An opened node does not say the joining property a second time. In a narrow window the link drops under the name, never broken letter by letter.
- **Values for a tagged bullet, by the same key and model** (the owner, 21 December 2026: "ok lets try properties now", shown a line of the values a bullet's words state with Option-Return to fill it in, "this. lets develop it"; in 0.132.0). In a bullet with a tag, Option-Return asks what its empty properties hold; a line shows each as the property's name and the value (Amount 85, Date Mar 3, Payee Plumber); Option-Return writes them all, a press on one writes that one. Never unasked; what the words do not state stays empty; a name is offered only where a page of that name exists (none is made). The model copies and the plugin works out (days, numbers); a value the note does not hold is dropped. Its own switch, "Also suggest values", sits under "Suggest a tag and its values". Counts on 112 made-up properties of 31 notes: with four of their own bullets as examples 103 right, 1 wrong, 2 missed, 6 offered though not stated; without 97. A day with no year is this year (a renewal "5 January" read in December is this January, not the next; the line shows it and a press can be left).
- **Direct goes by kind first; the property stands quietly on each kind's line** (the owner, 21 December 2026: "it makes more sense for the `Property: ◇` to go under rather than act like a heading"; shown two ways, the property on a line of its own under each kind, or on the kind's own line: "build it with the property on the kind's line"; "it should be smaller like a property is in general in Nodus"). "⌄ Action 1  For project: ◇": the property in the property's own look (the mono face, grey, regular), as large as the name after "via" in a Derived row (13; the owner, the same day: "payment source should be same size as the text after via"), a small "with" before it drawn as "via" is ("add "with" in between like "via"", the same day; "With" had been taken off the old list heading on 20 December: here it is asked back, between the type and its property), the diamond grey and small with it; no line of its own, no step further in. Every property list of a page is one Direct list; a kind tied by two properties has a line for each ("Action 2 For project: ◇", "Action 1 Owner: ◇"). The lines of one property stand together, the property holding the most first, its kinds most held first, so the page still reads one property through (the owner, the same day, of a list where one property's line fell between two lines of another). This bends "A property's list is never split" (20 December 2026): the owner chose kinds as the first way to find things, as Derived already has them. The + is on each kind's line (a node of that kind and that property); the ⋯ on the Direct line; Flat list gives the nodes under their property's line alone.
- **A type's line is larger, so what it says after it can be larger** (the owner, 21 December 2026, in 0.133.0: "maybe make type large so via.... and with... can be larger"; "still not the case for derived"): a type's heading 18 over the 16 of the bullets' words; "with" and "via" 13, lighter; the property after "with" and the name after "via" 14, one size, as before.
- **Derived goes by type and by the node each bullet came through** (the owner, 21 December 2026, in 0.133.0: "it should be bill payment via internet, the those bullets, then bill payment via electricity"): "Bill payment 3  via Electricity" with its bullets under it, then "Bill payment 1  via Internet"; the bullets no longer say "via"; the lines of one type stand together, the one holding most first; a bullet that came through two stands under each. The name after "via" opens that node's page. This bends "pressing via on a Derived bullet shows its two links and its properties" (same day): that press now stands only where the bullets have no type; said to the owner, not answered, they went on to the face of tags.
- **Tags are written in Cutive Mono** (the owner, 21 December 2026, in 0.133.0: of PT Serif, "We need a different font for tags. It just throws off everything"). Turned down, so not to be offered again: twenty faces on every Mac (Inter heavier, San Francisco, Helvetica Neue, Avenir and Avenir Next, Seravek, Gill Sans, Optima, Futura, PT Sans, Trebuchet, Skia, Lucida Grande: "too similar to regular fonts or are ugly"); twenty free Google faces, serif and sans (Instrument Serif, Gloock, Young Serif, Bodoni Moda, Cormorant, DM Serif Display, Playfair, Libre Caslon, Bricolage, Syne, Space Grotesk, Familjen, Recursive, Sora, Unbounded, Josefin, Nunito, Plex Condensed, Outfit, Darker Grotesque), with the same answer; then "mono-esque fonts but that could not be mistaken for property font": Xanh Mono "hideous". Cutive Mono was chosen from those drawn light and dark (no teal: "I don't use teal") with the property as large as the type. Pictures for the owner are drawn in white and in Logseq's plain dark, never the teal dark.
- **Tags are written in iA Writer Quattro** (the owner, 21 December 2026, in 0.133.1: of Cutive Mono, "not good at all. try ia quatro", shown in white and dark, then "Yes, release"). Cutive Mono lasted one release; it is turned down too.
- **A type's count stands in a small circle** (the owner, 21 December 2026, in 0.133.2: "put a small circle around the number count next to types"): a hairline ring 18 across, the number 11 in its middle; two digits or more draw it into a capsule of the same height. Only a type's count: a month's or a value's heading keeps its plain number.

- **The review of 21 December 2026: every fault fixed, in 0.133.3** (the owner: "yes, all", of the twenty differences on the page "Recommended visual changes", then "ok you can change tgings but check newest updates first"). Taste, decided with the plan: **the number of empty properties one step darker** (contrast 4.3, was 1.9; B2), still beside the tag; **link rows keep their softer grey** (A1: the rows in Relations at 10.2 while a bullet on its own page is near black; not to be offered again). **The status circles keep their colours** (17: Doing yellow 1.7, Done green 2.3; asked whether to darken them, the owner: "Leave them", 21 December 2026): not to be offered again. Settled or overtaken, so not to be raised again: the two headings' sizes and Derived's press to fold (8, 18: Relations replaced them in 0.130.0), the values' height in an opened bullet (12), the dot in Search (16: it was the # and P of tag and property rows), and the "via" band's sizes and motion (4, 9, 15: a Derived bullet no longer says via since 0.133.0). Return in the middle then Backspace putting the words into the bullet's ID (1, 20) is Logseq's own; a note for Logseq is in the review's folder, for the owner to send.
- **What the fixes do, to keep** (0.133.3): Now is marked as it is pressed and the task rolls into the Now group, saved meanwhile; a group that comes or goes takes the room between groups with it. While a bullet opened in a row of Relations is written in, its tag stays out of sight, as at rest. Search leaves out what sits on Logseq's hidden pages ("$$$views"). In the sidebar Logseq's × for removing a tag shows just before the tag, so nothing after it moves. A bullet opened in a row lays out its properties as when zoomed into, and its Relations as a page's.


- **The ⋯ of Derived holds only the date position** (the owner, 21 December 2026, of the Through / Look at menu: "I don't understand ... too confusing for me"; asked what they wanted there: "Nothing, I just landed there"; then "get rid of the menu overall. also, i want to be able to change date position"; in 0.134.0): Beginning or End of the line, nothing else. Through and Look at (the views Compare, Timeline, Grouped by node) are gone from it, which sets aside the entry above that put them there. Do not bring a route or view chooser back there without asking.

- **Relations stay a couple of steps away, never a graph spreading out** (the owner, 21 December 2026, after seeing a scan listed under a doctor "via City of Hope" with no sign of the doctor's own link to City of Hope, and "that means any link from city of hope can come back": "the relations should just be things a couple degrees away, not connections like a graph spreading out"). Derived is two links and no more, and each row has to show both links, so the chain can be followed. Settled the same day, in the owner's words: "if there is an item that has the node in their property, then the different items that can chain back can be shown", and "yes" to: a page is shown only when it points at a node that points here (scan → City of Hope → the doctor). Pages that merely share a middle page with this one, and what this page or a node points at, are not shown. Built in 0.135.0. Still to do: each row says both its links (the second line drawn on 21 December).
- **In Derived, the second link is the middle page's property, not the bullet's, and must not look like the bullet's own** (the owner, 21 December 2026, shown two names in one column, "Bill Occurence of Internet" over "Payment Source Everyday Checking": "for A, those are not the same properties of Internet, October"). So the step in under the middle page's name stays; one column for both is turned down. Then chosen ("do b but with ∋"): both links on one line, the second after a ∋ (0.136.1), dropping under the names in a narrow window. Not C (the second link on its own line under its page).

- **The link stands under the bullet's name, where the other properties will stand when it is opened; Mentioned in is a third group; the open item is bold** (the owner, 21 December 2026, in 0.137.0, shown 0.136.0 on their Mac: "property should be underneath, aligned with where the other properties will appear unfolded. Also, now there is a bug of duplicate title. Mentioned In should probably a third group with same look as Direct and Derived, and Mentions. fine to bold the item selected too"). Direct and Derived alike: the link's property name begins where an opened node's names begin (16 in from the line's edge; 20 for a bullet that is not a page), its value one column on, the column as wide as the longest name of its list's links and of what the list's nodes hold (set per list); the opened node's properties take that same column, so the link does not move. This undoes "Direct: one line per bullet, the link on the name's line" (0.136.0, the owner: "Yes, build it" to that drawing; they then saw it on their notes and asked for it underneath). The first Derived arrow hangs in the gutter, as an opened node's arrows do, so the names stand in the values' column; the joining line stands 9 in from it. **Duplicate title:** a bullet (not a page) opened in a row that carries its link showed its own title again (Logseq draws a bullet's title in its first block, with its tags and the count of what points at it): that title is left out now, as a page's is. The words of such a bullet are not written in the opened row any more (its line says them); they are written on its own page. **Mentioned in** stands third, after Derived, its word and ⋯ as theirs; the item that is open (a Derived name, a value dug into) is bold. "and Mentions" (what this page mentions): not built, asked.

- **The mark between Derived's two links is smaller than the text, and may not stay ∋** (the owner, 21 December 2026, after seeing 0.137.0: "are there any other symbols aside from logic to use. also make it smaller than the text"). Made smaller in 0.137.1 (3 px under the small size: "too small"), then the small size itself, 13 (0.137.2). Shown to them beside five others (→, ›, ↳, ·, ◦); they kept the logic sign (21 December 2026: "I am trying to convey the right property is a value of Internet with the logic sign"): the second link says that the middle page itself holds that property. Keep ∋, smaller; do not swap it for an arrow. A long bullet in Direct keeps its words beside its dot (0.137.1).

- **Relations stands under the page's own words** (the owner, 21 December 2026, in 0.138.0: "Althogh I like the bigger text, the items have become too big to start at the top of the page. it should now be below regular text"). Replaces "A. Above the bullets, as now" of 28 November 2026. The larger types and names stay as they are.
- **The name in a link that stays under a folded bullet can be unfolded at any time** (the owner, 21 December 2026, in 0.138.0: "the value of the property that doesn't hide when folded should be able to be unfolded anytime"). In Direct and Derived alike, its arrow opens it whether the bullet is folded or open; the bullet and the name open and close each by itself.

- **Relations is to be redesigned from its purpose, and how it looks now is open again** (the owner, 22 December 2026, of a review that listed gaps and sizes: "There is so much wrong yet you focus on something and actually make worse", "Forget decisions of the past"; "I don't just want a review on simple tniy details. this is a full structural analysis but also take together as a whole of logseq since nodus wanted to standarize the visual elements of the same things everywhere. This has to redesign around the main function of relations, seeing the major revelations that can appear through the connecteion and displsying information that is useful for the page but not written on page"). Three things follow. It is a structural analysis, not a polish. It is done with the whole of Logseq in view: a tag, a property and its value, a date, a task, a page's name and a count look the same in Relations as everywhere else, and Relations gets no look of its own. It starts from what a page's connections reveal that the page itself does not say. Asked whether Relations should also work things out from what is connected (a total, the most recent, what is overdue, what is missing): "this as well". Mine: worked out means counted from what is written, never guessed, so the removal of guesses in 0.121.0 stands. Turned down the same day, not to be offered again: greying this page's own name in a link line ("It make there just not clickable"): a link has to look like something to press. Nothing is built yet; the earlier entries on Relations' look stand only until the owner picks a redesign.
- **What the design rests on, in the owner's words** (22 December 2026, for the redesign of Relations): "part of the design was based on the notion that too many elements or loudness took extra cognitive resources and human can only process so much text at them. it was also to strip only what was essentially, namely content while still allowing navigation without guessing or remembering too much". So: few elements, quiet; only the content is kept; and the way around stays in view, so nothing has to be guessed or remembered.
- **Agreed, not to be built yet: folded bullets in Relations show only their name** (the owner, 22 December 2026: "remove these elements. make sure they appear in property section what you unfold bullet", then "Yes. Don't build yet."). Direct and Derived alike: the link beside or under a folded bullet goes, Derived's second link (the middle page's property) too; unfolded, they stand with the bullet's other properties, the second link under the name it belongs to. The repeated title inside an unfolded bullet goes. Once built, replaces the link line that stays on folded bullets (0.136.0 on). Wait for the owner's word before building.
  - Added the same day, on a drawing, still not to be built: Derived's second link goes altogether, unfolded too ("Remove. Allow it to just be found in properties"): it is read in the middle page's own properties. This replaces "the second link under the name it belongs to" above. A large "Relations" inside an unfolded bullet looks odd to them; which way to draw it is being asked.
- **Relations go by property, with a tab for each tag; build it** (the owner, 22 December 2026, after drawings: "when the had the property then below it tabs of the tags", "can you take this design and apply it", "seprate derived below. you can still keep direct and derived separation", "Build it"). Direct above, Derived separately below, each a list per property with its tag tabs; folded bullets show only their name; Derived's second link goes; the repeated title goes. Sets aside "A property's list has no tabs" (0.127.0) and the link line on folded bullets (0.136.0 on). Alignment and sizes were drawn too and not agreed to.
- **Built in 0.142.0** (22 December 2026): the entry above, and no word Relations inside an opened bullet (drawn so in the picture they said "Build it" to).
