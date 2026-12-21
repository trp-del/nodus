# AFM 3 Core (Apple's on-device model) with Logseq

Researched 21 December 2026 on macOS 27.3 (the development computer: A18 Pro, 8 GB). All test notes were made up; no
note of the owner's was used. Nothing in the plugin was built or changed.

## How it is reached

- `fm serve` (Apple's own command, macOS 27) is a local server with `GET /health`, `GET /v1/models` and
  `POST /v1/chat/completions` (OpenAI's shape). It listens on 127.0.0.1 only. The model is called `system`; `pcc`
  (Private Cloud Compute) needs an iCloud sign-in and sends text to Apple: leave it off.
- A request carrying a browser origin (`Origin: lsp://logseq.com`) is refused with 403 "Cross-site requests are not
  allowed". A request with no origin works. So the plugin has to go through Logseq's own request route (`logseq.Net`), as
  the LM Studio trial did (ground/lmstudio.js, removed in 0.121.0, in git history). Not yet tried from inside Logseq.
- Streaming is on unless `"stream": false`. `max_tokens` is ignored by reports; `max_completion_tokens` is kept. Tools
  are accepted and ignored.
- A plugin cannot start the server. Something on the Mac has to (a login item / launch agent).

## Size and speed

- Apple's technical note TN3193 says 4,096 tokens per session, covering instructions, prompt, schema and answer together.
  Third-party reports say 8K from macOS 27.2 on newer chips. Measured here: 8,016 tokens fine, 9,216 refused with "The
  session's transcript exceeded the model's context size". Prose is about 1.08 tokens a word. Design for 4,096 and cut
  longer pages; read the error and cut again.
- Warm: 0.5 to 1 s for a short question over a page of 250 tokens. After a few seconds idle: about 2.4 s. An 8,000-token
  prompt took 8 to 9 s.

## What it is good and bad at

Made-up page of eight bullets, fourteen questions each:

- Asked to point at the bullets that answer a question, in plain words ("4" or "none"): right every time on the
  questions that have an answer, "none" where nothing answers (5 of 5).
- Asked for a written answer inside a structured reply, it often wrote the bullet number in place of the answer ("4",
  "3", "7"), and gave bullets for a "Not on this page" answer. Others report it invents (a command that does not exist,
  the wrong macOS name), cannot reason, and should not be given code or sums (Apple's own advice).
- **Guardrails and health notes.** The same questions on a page about iron tablets, a scan and a lab result: asked for a
  structured (schema) reply, 6 of 7 were refused ("The model refused to answer", HTTP 500); asked for plain text, 0 of 7.
  The same page rebuilt around a plumber: 0 of 14 refused in structured mode. `fm respond --guardrails
  permissive-content-transformations` made no difference, and `fm serve` has no such flag.

## Choosing a tag from the owner's tree (21 December 2026)

Trial on 24 made-up notes against a tree the size and shape of the owner's (two top groups, Continuant and Occurrent; the
real tag names are not copied here). Asked through `fm serve`, plain text, nothing written.

- A prompt that names the two groups in a sentence each, says "if someone did something, it is a happening even when it
  names a document", shows the tree indented, and asks for **the path from the group down to the tag**, did best.
  Asking for a bare tag name stopped too high (a parent such as Document, Product) and mixed a thing with its payment.
- Asking for the path gives invented or surplus names after the right tag. The plugin keeps the path only as far as each
  step is a real tag under the one before (a step may skip a level) and drops the rest. Without that check the answers
  were wrong in ways a reader would not see.
- One small numbered question per level (a list of at most nine, "reply with the number") was far worse: 7 of 24.
- Counts, tag exactly right: AFM 3 Core, bare tag name 13 of 24; path 14 to 16 of 24 (it varies between runs at the same
  settings). AFM 3 Core Advanced (the owner's other computer): 17 of 24, with the same prompt. The owner: "pretty good,
  better than the score suggests; the ontology itself is not perfect" (some of the test's own expected answers can be argued).
- Faults seen in Advanced: three notes went to the payment tag that the prompt's worked example uses (a cancelled
  subscription, money moved into a fund, an invoice received): the example pulls. Use examples from other kinds of notes.
- The prompt is about 520 tokens for 90 tags, well inside 4,096.
- Apple's own guidance, read before building (WWDC25 session 248; "Improving the safety of generative model output"; "Generating
  content and performing tasks"; TN3193): instructions are obeyed over a prompt, so only trusted words go in them; one specific
  task; fewer than five examples; ALL CAPS "DO NOT" to stop something; a role at the start with leave to work in the app's subjects
  lessens needless refusals; guided generation (an enum) bounds the output but the permissive mode that spares sensitive notes works
  for plain text only; retest prompts when the system model changes.
- Tried on Core against the bare path prompt (14 of 24): a role line, capital-letter DO NOT lines, four varied fixed examples, no
  examples, other examples, a structured enum reply: 8 to 12 of 24 each, and the enum reply refused 3 of 30. So Apple's tips alone did
  not help this model. What did: four of the person's own already-tagged bullets as the examples, picked by shared words: 19 of 24;
  with the role and the DO NOT line 20; the shipped code (core/tagchoice.js) 22 of 24, and 11 of 24 with no examples (the first use,
  before many bullets are tagged). The pool of made-up tagged bullets was written to match the test's kinds, so 22 is too good.
- Answers are the same run after run (temperature 0, new server each time); only a changed prompt changes them.

## Licence

`fm license`: using the command means agreeing not to "programmatically access or use Apple models through Apple software
or services except as expressly permitted". `fm serve` is Apple's own server for programs, and its help recommends it for
scripts, but whether a plugin that other people install may call it is not answered in what I could read. An Apple
Developer Forums thread asks exactly this (thread 842813); it sits behind a robot check, which I did not get past. Open.

## What follows for a design

- Let it point, never write: ask which bullets answer, show those bullets themselves.
- Plain replies, not structured ones, checked by the plugin (only numbers that exist).
- Cut pages to fit; say plainly when a page was cut.
- Say plainly when the server is not running, and fall back to nothing, never to a wrong answer.

Sources: Apple TN3193 (developer.apple.com/documentation/technotes/tn3193-managing-the-on-device-foundation-model-s-context-window),
modelfit.io's write-up of the `fm` command, `fm --help`, `fm serve --help`, `fm license`, and my own runs.

## Filling a tagged bullet's properties (21 December 2026)

Seven made-up tags with properties (a bill: amount, date, payee, payment source; a hotel stay, a call, a consultation, a flight, a
subscription, a symptom) and 31 made-up notes, 112 properties in all, some of them not stated by the note, to see whether a tag's
empty properties can be filled from the words alone. Plain text back (one `Property: value` line each), as for tags; the model
copies the value as the note writes it and the plugin works out the day and the number and checks the rest (core/propchoice.js).

- Bare question, then the plugin's checks: 91 of 112 before the checks, 92 after (they take out a 0 written for an amount never
  given and the page's title written as a payee; they also drop a good value or two, "three" written as 3).
- The role line and the DO NOT lines (the page's title, general words, guessing) moved the "offered though not stated" count from 8
  to 11 on the plain question: no help alone. Three of the person's own notes of the same tag as examples, each with the values as
  its words say them: 96 of 112, 12 offered though not stated; after the checks and the fixes found on the way (spelled-out
  numbers, "1st of March", a number the model wrote as a digit where the note spells it): 103 right, 1 wrong, 2 missed, 6 offered
  though not stated. Without examples 97.
- No refusals in any run, health notes included (plain text again).
- What goes wrong is of two kinds. A value the note does not state but a reader might guess: "neurologist" as a doctor, "nothing" as
  advice, a time as a flight number, a choice for a call "about the flat" ("no answer"). Each shows on the line, and each can be
  left. And a day said without a year, which the plugin reads as this year: "renews on 5 January" in December is next January.

