# Relations, three redesigns (22 December 2026): design only, nothing built

- `index.html` with `img/`: the page shown to the owner (A The statement, B The calendar, C The timetable; C recommended).
- `proto.js`: the drawings, put into the test Logseq's page: `PROTO.draw(wrap, title, 'A'|'B'|'C', side)`. It reads the test graph
  and works the answers out by rule. A drawing, not the plugin's code: today's date in it is fixed to 22 December 2026.
- `seed.js`, then `post.js`: the made-up notes (an account, bills, a doctor, a project, a card with 200 purchases), after
  `tools/ontology-graph.js`. Register the plugin with its plain folder path, as `real.js` does. seed.js may not end by itself:
  the notes are in once `[:find (count ?b) ...]` finds them.
- `final.js <full|rest|open|side|many|proj|narrow>`: the pictures and the numbers; `kinds.js`: the same rules on a company, a bill, a day and a clinic.

Waiting for the owner's pick. Rules the drawings follow: a property's kind decides what is worked out; late = an open task past its
deadline, or a day gone by with a date empty that most of its kind have; missing = filled in at least 60% of three or more, empty here.
