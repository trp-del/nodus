# Writing in a node and leaving it: summary

Per action (each done twice; "1/2" give both). moved = lines that changed place or height (scroll added back), with the largest change in points and whether in one or two frames (jump) or over more (eased). own: the node's own height before → while in → after. caret: where the caret landed (letter index) against the letter pressed. still: last change to the page after the action, in ms. fl: flashes (drawn and gone within 200 ms).

## page

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| plain | click-start | 1 | nothing | nothing | 28→28→28 | 0 of 23 | 158 | 0/0 | words y 175→173 |
| plain | click-start | 2 | nothing | nothing | 28→28→28 | 0 of 23 | 158 | 0/0 | words y 175→173 |
| plain | click-mid | 1 | nothing | nothing | 28→28→28 | 11 (pressed 11) | 155 | 0/0 | words y 175→173 |
| plain | click-mid | 2 | nothing | nothing | 28→28→28 | 11 (pressed 11) | 156 | 0/0 | words y 175→173 |
| plain | click-end | 1 | nothing | nothing | 28→28→28 | 23 of 23 | 190 | 0/0 | words y 175→173 |
| plain | click-end | 2 | nothing | nothing | 28→28→28 | 23 of 23 | 192 | 0/0 | words y 175→173 |
| plain | type | 1 | nothing |  | 28→28→28 |  | 2551 | 20 | words y 175→173 |
| plain | type | 2 | nothing |  | 28→28→28 |  | 2525 | 20 | words y 175→173 |
| plain | hash-tag | 1 | nothing |  | 28→28→28 |  | 2555 | 48 | tags -→Waiting; words y 175→173 |
| plain | hash-tag | 2 | nothing |  | 28→28→28 |  | 2446 | 49 | tags -→Waiting; words y 175→173 |
| plain | new-tag | 1 | nothing |  | 28→28→28 |  | 2933 | 93 | tags -→Rvnewtag; words y 175→173 |
| plain | new-tag | 2 | nothing |  | 28→28→28 |  | 2974 | 97 | tags -→Rvnewtag; words y 175→173 |
| plain | leave-other | 1 | nothing |  | 28→28→28 |  | 178 | 0 |  |
| plain | leave-other | 2 | nothing |  | 28→28→28 |  | 191 | 0 |  |
| plain | leave-empty | 1 | nothing |  | 28→28→28 |  | 134 | 0 |  |
| plain | leave-empty | 2 | nothing |  | 28→28→28 |  | 135 | 0 |  |
| plain | leave-down | 1 | nothing |  | 28→28→28 |  | 200 | 0 |  |
| plain | leave-down | 2 | nothing |  | 28→28→28 |  | 238 | 0 |  |
| plain | split-join | 1 | nothing |  | 28→28→28 |  | 1369 | 0 | words y 175→173 |
| plain | split-join | 2 | nothing |  | 28→28→28 |  | 1211 | 0 | words y 175→173 |
| plain | tab | 1 | nothing |  | 28→28→28 |  | 0 | 0 | words y 175→173 |
| plain | tab | 2 | nothing |  | 28→28→28 |  | 0 | 0 | words y 175→173 |
| tag1 | click-start | 1 | nothing | nothing | 56→56→56 | 0 of 34 | 177 | 0/0 | words y 359→357 |
| tag1 | click-start | 2 | nothing | nothing | 56→56→56 | 0 of 34 | 178 | 0/0 | words y 359→357 |
| tag1 | click-mid | 1 | nothing | nothing | 56→56→56 | 17 (pressed 17) | 160 | 0/0 | words y 359→357 |
| tag1 | click-mid | 2 | nothing | nothing | 56→56→56 | 17 (pressed 17) | 156 | 0/0 | words y 359→357 |
| tag1 | click-end | 1 | nothing | nothing | 56→56→56 | 34 of 34 | 170 | 0/0 | words y 359→357 |
| tag1 | click-end | 2 | nothing | nothing | 56→56→56 | 34 of 34 | 169 | 0/0 | words y 359→357 |
| tag1 | click-tag | 1 | 3 lines, up to 128.5 (3 in one frame, 0 eased) from +605 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Call" x-128.5, ls-page-title:"Call" x-128.5 | nothing | 56→undefined→undefined |  | 1666 | 0/0 |  |
| tag1 | click-tag | 2 | 3 lines, up to 128.5 (3 in one frame, 0 eased) from +243 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Call" x-128.5, ls-page-title:"Call" x-128.5 | nothing | 56→undefined→undefined |  | 1051 | 2/0 |  |
| tag1 | type | 1 | nothing |  | 56→56→56 |  | 2798 | 20 | words y 359→357 |
| tag1 | type | 2 | nothing |  | 56→56→56 |  | 2445 | 20 | words y 359→357 |
| tag1 | hash-tag | 1 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2396 ms; sideways: block-tags:"#Call" x-59 |  | 56→56→56 |  | 2485 | 49 | tags Call→Waiting,Call; words y 359→357 |
| tag1 | hash-tag | 2 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2518 ms; sideways: block-tags:"#Call" x-59 |  | 56→56→56 |  | 2601 | 48 | tags Call→Waiting,Call; words y 359→357 |
| tag1 | new-tag | 1 | 1 lines, up to 71.5 (1 in one frame, 0 eased) from +2599 ms; sideways: block-tags:"#Call" x-71.5 |  | 56→56→56 |  | 2703 | 98 | tags Call→Call,Rvnewtag; words y 359→357 |
| tag1 | new-tag | 2 | 1 lines, up to 71.5 (1 in one frame, 0 eased) from +2814 ms; sideways: block-tags:"#Call" x-71.5 |  | 56→56→56 |  | 2914 | 99 | tags Call→Call,Rvnewtag; words y 359→357 |
| tag1 | leave-other | 1 | nothing |  | 56→56→56 |  | 180 | 0 |  |
| tag1 | leave-other | 2 | nothing |  | 56→56→56 |  | 197 | 0 |  |
| tag1 | leave-empty | 1 | nothing |  | 56→56→56 |  | 159 | 0 |  |
| tag1 | leave-empty | 2 | nothing |  | 56→56→56 |  | 170 | 0 |  |
| tag1 | leave-down | 1 | nothing |  | 56→56→56 |  | 154 | 0 |  |
| tag1 | leave-down | 2 | nothing |  | 56→56→56 |  | 155 | 0 |  |
| tag1 | split-join | 1 | nothing |  | 56→56→56 |  | 1255 | 0 | words y 359→357 |
| tag1 | split-join | 2 | nothing |  | 56→56→56 |  | 1282 | 0 | words y 359→357 |
| tag1 | tab | 1 | 1 lines, up to 30 (0 in one frame, 1 eased) from +122 ms; grew: ls-block h+28; sideways: ls-block:"Called the gar" x-30 |  | 56→56→56 |  | 1212 | 0 | words y 359→357 |
| tag1 | tab | 2 | 2 lines, up to 30 (2 in one frame, 0 eased) from +100 ms; sideways: ls-block:"Called the gar" x-30, lk-note-line:"They said Thur" x+30 |  | 56→56→56 |  | 1195 | 0 | words y 359→357 |
| filled | click-start | 1 | nothing | nothing | 84→84→84 | 0 of 25 | 164 | 0/0 | words y 471→469 |
| filled | click-start | 2 | nothing | nothing | 84→84→84 | 0 of 25 | 165 | 0/0 | words y 471→469 |
| filled | click-mid | 1 | nothing | nothing | 84→84→84 | 12 (pressed 12) | 163 | 0/0 | words y 471→469 |
| filled | click-mid | 2 | nothing | nothing | 84→84→84 | 12 (pressed 12) | 171 | 0/0 | words y 471→469 |
| filled | click-end | 1 | nothing | nothing | 84→84→84 | 24 of 25 | 200 | 0/0 | words y 471→469 |
| filled | click-end | 2 | nothing | nothing | 84→84→84 | 24 of 25 | 167 | 0/0 | words y 471→469 |
| filled | click-tag | 1 | 16 lines, up to 128.5 (3 in one frame, 0 eased) from +434 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Bill payment" x-128.5, ls-page-title:"Bill payment" x-128.5 | nothing | 84→undefined→undefined |  | 1667 | 1/0 |  |
| filled | click-tag | 2 | 3 lines, up to 128.5 (3 in one frame, 0 eased) from +239 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Bill payment" x-128.5, ls-page-title:"Bill payment" x-128.5 | nothing | 84→undefined→undefined |  | 1064 | 2/0 |  |
| filled | click-count | 1 | nothing | nothing | 84→84→84 |  | 153 | 0/0 |  |
| filled | click-count | 2 | nothing | nothing | 84→84→84 |  | 150 | 0/0 |  |
| filled | click-value | 1 | nothing | nothing | 84→84→84 |  | 176 | 0/0 |  |
| filled | click-value | 2 | nothing | nothing | 84→84→84 |  | 156 | 0/0 |  |
| filled | type | 1 | nothing |  | 84→84→84 |  | 2714 | 20 | words y 471→469 |
| filled | type | 2 | nothing |  | 84→84→84 |  | 2698 | 20 | words y 471→469 |
| filled | hash-tag | 1 | nothing |  | 84→84→84 |  | 2621 | 46 | tags Bill payment→Waiting,Bill payment; words y 471→469 |
| filled | hash-tag | 2 | nothing |  | 84→84→84 |  | 2652 | 48 | tags Bill payment→Waiting,Bill payment; words y 471→469 |
| filled | new-tag | 1 | nothing |  | 84→84→84 |  | 3050 | 97 | tags Bill payment→Bill payment,Rvnewtag; words y 471→469 |
| filled | new-tag | 2 | nothing |  | 84→84→84 |  | 2873 | 97 | tags Bill payment→Bill payment,Rvnewtag; words y 471→469 |
| filled | leave-other | 1 | nothing |  | 84→84→84 |  | 177 | 0 |  |
| filled | leave-other | 2 | nothing |  | 84→84→84 |  | 206 | 0 |  |
| filled | leave-empty | 1 | nothing |  | 84→84→84 |  | 156 | 0 |  |
| filled | leave-empty | 2 | nothing |  | 84→84→84 |  | 153 | 0 |  |
| filled | leave-down | 1 | nothing |  | 84→84→84 |  | 178 | 0 |  |
| filled | leave-down | 2 | nothing |  | 84→84→84 |  | 158 | 0 |  |
| filled | split-join | 1 | nothing |  | 84→84→84 |  | 1216 | 0 |  |
| filled | split-join | 2 | nothing |  | 84→84→84 |  | 1246 | 0 |  |
| filled | tab | 1 | 1 lines, up to 30 (0 in one frame, 1 eased) from +173 ms; grew: ls-block h+24; sideways: ls-block:"Paid the elect" x-30 |  | 84→84→84 |  | 1388 | 0 | words y 471→469 |
| filled | tab | 2 | 1 lines, up to 30 (0 in one frame, 1 eased) from +253 ms; grew: ls-block h+24; sideways: ls-block:"Paid the elect" x-30 |  | 84→84→84 |  | 1276 | 0 | words y 471→469 |
| taskdl | click-start | 1 | nothing | nothing | 60→60→60 | 0 of 23 | 159 | 0/0 | words y 695→693 |
| taskdl | click-start | 2 | nothing | nothing | 60→60→60 | 0 of 23 | 174 | 0/0 | words y 695→693 |
| taskdl | click-mid | 1 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 178 | 0/0 | words y 695→693 |
| taskdl | click-mid | 2 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 161 | 0/0 | words y 695→693 |
| taskdl | click-end | 1 | nothing | nothing | 60→60→60 | 23 of 23 | 162 | 0/0 | words y 695→693 |
| taskdl | click-end | 2 | nothing | nothing | 60→60→60 | 23 of 23 | 153 | 0/0 | words y 695→693 |
| taskdl | click-value | 1 | nothing | nothing | 60→undefined→undefined |  | 309 | 1/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 60→undefined→undefined |  | 404 | 1/0 |  |
| taskdl | type | 1 | nothing |  | 60→60→60 |  | 2517 | 20 | words y 695→693 |
| taskdl | type | 2 | nothing |  | 60→60→60 |  | 2642 | 20 | words y 695→693 |
| taskdl | hash-tag | 1 | nothing |  | 60→60→60 |  | 2573 | 49 | tags -→Waiting; words y 695→693 |
| taskdl | hash-tag | 2 | nothing |  | 60→60→60 |  | 2685 | 47 | tags -→Waiting; words y 695→693 |
| taskdl | new-tag | 1 | nothing |  | 60→60→60 |  | 2634 | 99 | tags -→Rvnewtag; words y 695→693 |
| taskdl | new-tag | 2 | nothing |  | 60→60→60 |  | 2816 | 96 | tags -→Rvnewtag; words y 695→693 |
| taskdl | leave-other | 1 | nothing |  | 60→60→60 |  | 175 | 0 |  |
| taskdl | leave-other | 2 | nothing |  | 60→60→60 |  | 199 | 0 |  |
| taskdl | leave-empty | 1 | nothing |  | 60→60→60 |  | 150 | 0 |  |
| taskdl | leave-empty | 2 | nothing |  | 60→60→60 |  | 154 | 0 |  |
| taskdl | leave-down | 1 | nothing |  | 60→60→60 |  | 166 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 60→60→60 |  | 170 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 60→60→60 |  | 1285 | 0 | words y 695→693 |
| taskdl | split-join | 2 | nothing |  | 60→60→60 |  | 1277 | 0 | words y 695→693 |
| taskdl | tab | 1 | nothing |  | 60→60→60 |  | 1166 | 0 | words y 695→693 |
| taskdl | tab | 2 | nothing |  | 60→60→60 |  | 1187 | 0 | words y 695→693 |
| empty | click-start | 1 | nothing | nothing | 28→28→28 | 0 of 22 | 176 | 0/0 | words y 639→637 |
| empty | click-start | 2 | nothing | nothing | 28→28→28 | 0 of 22 | 167 | 0/0 | words y 639→637 |
| empty | click-mid | 1 | nothing | nothing | 28→28→28 | 11 (pressed 11) | 159 | 0/0 | words y 639→637 |
| empty | click-mid | 2 | nothing | nothing | 28→28→28 | 11 (pressed 11) | 165 | 0/0 | words y 639→637 |
| empty | click-end | 1 | nothing | nothing | 28→28→28 | 22 of 22 | 157 | 0/0 | words y 639→637 |
| empty | click-end | 2 | nothing | nothing | 28→28→28 | 22 of 22 | 165 | 0/0 | words y 639→637 |
| empty | click-tag | 1 | 4 lines, up to 128.5 (4 in one frame, 0 eased) from +35 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Bill payment" x-128.5, ls-page-title:"Bill payment" x-128.5 | nothing | 28→undefined→undefined |  | 915 | 2/0 |  |
| empty | click-tag | 2 | 4 lines, up to 128.5 (4 in one frame, 0 eased) from +39 ms; grew: ls-block h+27, ls-page-title h+27; sideways: ls-block:"Bill payment" x-128.5, ls-page-title:"Bill payment" x-128.5 | nothing | 28→undefined→undefined |  | 1063 | 2/0 |  |
| empty | click-count | 1 | nothing | nothing | 28→28→28 |  | 160 | 0/0 |  |
| empty | click-count | 2 | nothing | nothing | 28→28→28 |  | 157 | 0/0 |  |
| empty | type | 1 | nothing |  | 28→28→28 |  | 2416 | 20 | words y 639→637 |
| empty | type | 2 | nothing |  | 28→28→28 |  | 2471 | 20 | words y 639→637 |
| empty | hash-tag | 1 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2519 ms; sideways: block-tags:"#Bill payment" x-59 |  | 28→28→28 |  | 2612 | 47 | tags Bill payment→Waiting,Bill payment; words y 639→637 |
| empty | hash-tag | 2 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2362 ms; sideways: block-tags:"#Bill payment" x-59 |  | 28→28→28 |  | 2462 | 48 | tags Bill payment→Waiting,Bill payment; words y 639→637 |
| empty | new-tag | 1 | 1 lines, up to 71.5 (1 in one frame, 0 eased) from +2617 ms; sideways: block-tags:"#Bill payment" x-71.5 |  | 28→28→28 |  | 2707 | 99 | tags Bill payment→Bill payment,Rvnewtag; words y 639→637 |
| empty | new-tag | 2 | 1 lines, up to 71.5 (1 in one frame, 0 eased) from +2482 ms; sideways: block-tags:"#Bill payment" x-71.5 |  | 28→28→28 |  | 2583 | 99 | tags Bill payment→Bill payment,Rvnewtag; words y 639→637 |
| empty | leave-other | 1 | nothing |  | 28→28→28 |  | 188 | 0 |  |
| empty | leave-other | 2 | nothing |  | 28→28→28 |  | 209 | 0 |  |
| empty | leave-empty | 1 | nothing |  | 28→28→28 |  | 136 | 0 |  |
| empty | leave-empty | 2 | nothing |  | 28→28→28 |  | 140 | 0 |  |
| empty | leave-down | 1 | nothing |  | 28→28→28 |  | 164 | 0 |  |
| empty | leave-down | 2 | nothing |  | 28→28→28 |  | 157 | 0 |  |
| empty | split-join | 1 | nothing |  | 28→28→28 |  | 1217 | 0 | words y 639→637 |
| empty | split-join | 2 | nothing |  | 28→28→28 |  | 1231 | 0 | words y 639→637 |
| empty | tab | 1 | nothing |  | 28→28→28 |  | 1229 | 0 | words y 639→637 |
| empty | tab | 2 | nothing |  | 28→28→28 |  | 1287 | 0 | words y 639→637 |

## row

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| tag1 | click-start | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +58 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +55 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 0 of 27 | 177 | 0/0 | words y 462→460 |
| tag1 | click-start | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +51 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +39 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 0 of 27 | 169 | 0/0 | words y 462→460 |
| tag1 | click-mid | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +41 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +38 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 13 (pressed 13) | 159 | 0/0 | words y 462→460 |
| tag1 | click-mid | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +59 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +60 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 13 (pressed 13) | 175 | 0/0 | words y 462→460 |
| tag1 | click-end | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +44 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +43 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 27 of 27 | 163 | 0/0 | words y 462→460 |
| tag1 | click-end | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +60 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Call" x-195.5 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +47 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 | 73→97→73 | 27 of 27 | 177 | 0/0 | words y 462→460 |
| tag1 | click-tag | 1 | nothing | 20 lines, up to 326 (3 in one frame, 17 eased) from +20 ms; grew: ls-block h-682, lk-row h-682, lk-open h-677.5; sideways: lk-row:"Linked plannin" x-56, lk-row:"Linked task: r" x-56 | 73→73→undefined |  | 0 | 0/0 |  |
| tag1 | click-tag | 2 | nothing | 20 lines, up to 326 (3 in one frame, 17 eased) from +27 ms; grew: ls-block h-682, lk-row h-682, lk-open h-677.5; sideways: lk-row:"Linked plannin" x-56, lk-row:"Linked task: r" x-56 | 73→73→undefined |  | 0 | 0/0 |  |
| tag1 | type | 1 | nothing |  | 73→97→73 |  | 2417 | 20 | words y 462→460 |
| tag1 | type | 2 | nothing |  | 73→97→73 |  | 2281 | 20 | words y 462→460 |
| tag1 | hash-tag | 1 | nothing |  | 73→97→73 |  | 2347 | 49 | tags -→Waiting; words y 462→460 |
| tag1 | hash-tag | 2 | nothing |  | 73→97→73 |  | 2531 | 49 | tags -→Waiting; words y 462→460 |
| tag1 | leave-other | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +57 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→73 |  | 164 | 0 |  |
| tag1 | leave-other | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +60 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→73 |  | 160 | 0 |  |
| tag1 | leave-empty | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +49 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→73 |  | 151 | 0 |  |
| tag1 | leave-empty | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +53 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→73 |  | 159 | 0 |  |
| tag1 | leave-down | 1 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +45 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→undefined |  | 150 | 0 |  |
| tag1 | leave-down | 2 | 19 lines, up to 195.5 (14 in one frame, 0 eased) from +67 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Call" x+195.5 |  | 73→73→undefined |  | 165 | 0 |  |
| tag1 | split-join | 1 | 2 lines, up to 24 (2 in one frame, 0 eased) from +143 ms |  | 73→97→73 |  | 1271 | 0 | words y 462→460 |
| tag1 | split-join | 2 | 2 lines, up to 24 (2 in one frame, 0 eased) from +128 ms |  | 73→97→73 |  | 1210 | 0 | words y 462→460 |
| tag1 | tab | 1 | nothing |  | 73→97→73 |  | 1169 | 0 | words y 462→460 |
| tag1 | tab | 2 | nothing |  | 73→97→73 |  | 1165 | 0 | words y 462→460 |
| filled | click-start | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +51 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +54 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 0 of 20 | 169 | 0/0 | words y 372→370 |
| filled | click-start | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +53 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +43 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 0 of 20 | 170 | 0/0 | words y 372→370 |
| filled | click-mid | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +56 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +67 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 10 (pressed 10) | 171 | 0/0 | words y 372→370 |
| filled | click-mid | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +50 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +60 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 10 (pressed 10) | 168 | 0/0 | words y 372→370 |
| filled | click-end | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +52 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +54 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 20 of 20 | 170 | 0/0 | words y 372→370 |
| filled | click-end | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +83 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24; sideways: block-tags:"#Bill payment" x-144.5 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +48 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 | 168→192→168 | 20 of 20 | 199 | 0/0 | words y 372→370 |
| filled | click-tag | 1 | nothing | 21 lines, up to 405 (2 in one frame, 19 eased) from +26 ms; grew: ls-block h-897, lk-row h-897, lk-open h-891; sideways: lk-row:"Linked phone b" x-56, lk-group-head:"Call2" x-56 | 168→168→undefined |  | 0 | 0/0 |  |
| filled | click-tag | 2 | nothing | 21 lines, up to 405 (2 in one frame, 19 eased) from +23 ms; grew: ls-block h-897, lk-row h-897, lk-open h-890.5; sideways: lk-row:"Linked phone b" x-56, lk-group-head:"Call2" x-56 | 168→168→undefined |  | 0 | 0/0 |  |
| filled | click-count | 1 | nothing | nothing | 168→168→168 |  | 159 | 0/0 |  |
| filled | click-count | 2 | nothing | nothing | 168→168→168 |  | 153 | 0/0 |  |
| filled | click-value | 1 | nothing | nothing | 168→168→168 |  | 177 | 0/0 |  |
| filled | click-value | 2 | nothing | nothing | 168→168→168 |  | 188 | 0/0 |  |
| filled | type | 1 | nothing |  | 168→192→168 |  | 2350 | 20 | words y 372→370 |
| filled | type | 2 | nothing |  | 168→192→168 |  | 2466 | 20 | words y 372→370 |
| filled | hash-tag | 1 | 1 lines, up to 820.5 (1 in one frame, 0 eased) from +2181 ms; sideways: lk-empty-count:"2" x-820.5 |  | 168→192→168 |  | 2298 | 49 | tags -→Waiting; words y 372→370 |
| filled | hash-tag | 2 | 1 lines, up to 820.5 (1 in one frame, 0 eased) from +2293 ms; sideways: lk-empty-count:"2" x-820.5 |  | 168→192→168 |  | 2410 | 49 | tags -→Waiting; words y 372→370 |
| filled | leave-other | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +46 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→168 |  | 152 | 0 |  |
| filled | leave-other | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +84 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→168 |  | 175 | 0 |  |
| filled | leave-empty | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +62 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→168 |  | 166 | 0 |  |
| filled | leave-empty | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +56 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→168 |  | 157 | 0 |  |
| filled | leave-down | 1 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +72 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→undefined |  | 175 | 0 |  |
| filled | leave-down | 2 | 22 lines, up to 144.5 (17 in one frame, 0 eased) from +80 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+144.5 |  | 168→168→undefined |  | 179 | 0 |  |
| filled | split-join | 1 | 23 lines, up to 81.5 (7 in one frame, 16 eased) from +125 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+81.5 |  | 168→168→168 |  | 2515 | 0 |  |
| filled | split-join | 2 | 23 lines, up to 81.5 (7 in one frame, 16 eased) from +191 ms; grew: ls-block h-24, ls-block h-24, lk-row h-24; sideways: block-tags:"#Bill payment" x+81.5 |  | 168→168→168 |  | 2317 | 0 |  |
| filled | tab | 1 | nothing |  | 168→192→168 |  | 1144 | 0 | words y 372→370 |
| filled | tab | 2 | nothing |  | 168→192→168 |  | 1170 | 0 | words y 372→370 |
| taskdl | click-start | 1 | nothing | nothing | 129→129→129 | 0 of 29 | 165 | 0/0 | words y 552→550 |
| taskdl | click-start | 2 | nothing | nothing | 129→129→129 | 0 of 29 | 185 | 0/0 | words y 552→550 |
| taskdl | click-mid | 1 | nothing | nothing | 129→129→129 | 14 (pressed 14) | 195 | 0/0 | words y 552→550 |
| taskdl | click-mid | 2 | nothing | nothing | 129→129→129 | 14 (pressed 14) | 162 | 0/0 | words y 552→550 |
| taskdl | click-end | 1 | nothing | nothing | 129→129→129 | 29 of 29 | 170 | 0/0 | words y 552→550 |
| taskdl | click-end | 2 | nothing | nothing | 129→129→129 | 29 of 29 | 165 | 0/0 | words y 552→550 |
| taskdl | click-value | 1 | nothing | nothing | 129→undefined→undefined |  | 438 | 0/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 129→undefined→undefined |  | 344 | 1/0 |  |
| taskdl | type | 1 | nothing |  | 129→129→129 |  | 2350 | 20 | words y 552→550 |
| taskdl | type | 2 | nothing |  | 129→129→129 |  | 2360 | 20 | words y 552→550 |
| taskdl | hash-tag | 1 | 14 lines, up to 24 (9 in one frame, 0 eased) from +2276 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24 |  | 129→153→129 |  | 2380 | 50 | tags -→Waiting; words y 552→550 |
| taskdl | hash-tag | 2 | 14 lines, up to 24 (9 in one frame, 0 eased) from +2862 ms; grew: ls-block h+24, ls-block h+24, lk-row h+24 |  | 129→153→129 |  | 2962 | 41 | tags -→Waiting; words y 552→550 |
| taskdl | leave-other | 1 | nothing |  | 129→129→129 |  | 163 | 0 |  |
| taskdl | leave-other | 2 | nothing |  | 129→129→129 |  | 150 | 0 |  |
| taskdl | leave-empty | 1 | nothing |  | 129→129→129 |  | 150 | 0 |  |
| taskdl | leave-empty | 2 | nothing |  | 129→129→129 |  | 151 | 0 |  |
| taskdl | leave-down | 1 | nothing |  | 129→129→undefined |  | 158 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 129→129→undefined |  | 179 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 129→129→129 |  | 1314 | 0 | words y 552→550 |
| taskdl | split-join | 2 | nothing |  | 129→129→129 |  | 1244 | 0 | words y 552→550 |
| taskdl | tab | 1 | nothing |  | 129→129→129 |  | 1187 | 0 | words y 552→550 |
| taskdl | tab | 2 | nothing |  | 129→129→129 |  | 1176 | 0 | words y 552→550 |

## sidebar

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| tag1 | click-start | 1 | nothing | nothing | 80→80→80 | 0 of 34 | 180 | 0/0 | words y 438→436 |
| tag1 | click-start | 2 | nothing | nothing | 80→80→80 | 0 of 34 | 200 | 0/0 | words y 438→436 |
| tag1 | click-mid | 1 | nothing | nothing | 80→80→80 | 17 (pressed 17) | 183 | 0/0 | words y 438→436 |
| tag1 | click-mid | 2 | nothing | nothing | 80→80→80 | 17 (pressed 17) | 179 | 0/0 | words y 438→436 |
| tag1 | click-end | 1 | nothing | nothing | 80→80→80 | 34 of 34 | 178 | 0/0 | words y 438→436 |
| tag1 | click-end | 2 | nothing | nothing | 80→80→80 | 34 of 34 | 190 | 0/0 | words y 438→436 |
| tag1 | click-tag | 1 | nothing | nothing | 80→80→80 |  | 143 | 0/0 |  |
| tag1 | click-tag | 2 | nothing | nothing | 80→80→80 |  | 151 | 0/0 |  |
| tag1 | type | 1 | 22 lines, up to 24 (21 in one frame, 0 eased) from +1667 ms; grew: ls-block h+24 |  | 80→104→104 |  | 2601 | 20 | words y 438→436 |
| tag1 | type | 2 | 22 lines, up to 24 (21 in one frame, 0 eased) from +1748 ms; grew: ls-block h+24 |  | 80→104→104 |  | 2641 | 20 | words y 438→436 |
| tag1 | hash-tag | 1 | nothing |  | 80→80→80 |  | 2970 | 40 | tags Call→Waiting,Call; words y 438→436 |
| tag1 | hash-tag | 2 | nothing |  | 80→80→80 |  | 2892 | 41 | tags Call→Waiting,Call; words y 438→436 |
| tag1 | leave-other | 1 | nothing |  | 80→80→80 |  | 210 | 0 |  |
| tag1 | leave-other | 2 | nothing |  | 80→80→80 |  | 202 | 0 |  |
| tag1 | leave-empty | 1 | nothing |  | 80→80→80 |  | 191 | 0 |  |
| tag1 | leave-empty | 2 | nothing |  | 80→80→80 |  | 168 | 0 |  |
| tag1 | leave-down | 1 | nothing |  | 80→80→80 |  | 184 | 0 |  |
| tag1 | leave-down | 2 | nothing |  | 80→80→80 |  | 187 | 0 |  |
| tag1 | split-join | 1 | nothing |  | 80→80→80 |  | 1276 | 0 | words y 438→436 |
| tag1 | split-join | 2 | nothing |  | 80→80→80 |  | 1319 | 0 | words y 438→436 |
| tag1 | tab | 1 | 1 lines, up to 30 (0 in one frame, 1 eased) from +158 ms; grew: ls-block h+28; sideways: ls-block:"Called the gar" x-30 |  | 80→80→80 |  | 1250 | 0 | words y 438→436 |
| tag1 | tab | 2 | 1 lines, up to 30 (0 in one frame, 1 eased) from +168 ms; grew: ls-block h+28; sideways: ls-block:"Called the gar" x-30 |  | 80→80→80 |  | 1231 | 0 | words y 438→436 |
| filled | click-start | 1 | nothing | nothing | 108→108→108 | 0 of 25 | 192 | 0/0 | words y 622→620 |
| filled | click-start | 2 | nothing | nothing | 108→108→108 | 0 of 25 | 178 | 0/0 | words y 622→620 |
| filled | click-mid | 1 | nothing | nothing | 108→108→108 | 12 (pressed 12) | 213 | 0/0 | words y 622→620 |
| filled | click-mid | 2 | nothing | nothing | 108→108→108 | 12 (pressed 12) | 198 | 0/0 | words y 622→620 |
| filled | click-end | 1 | nothing | nothing | 108→108→108 | 25 of 25 | 195 | 0/0 | words y 622→620 |
| filled | click-end | 2 | nothing | nothing | 108→108→108 | 25 of 25 | 186 | 0/0 | words y 622→620 |
| filled | click-tag | 1 | 1 lines, up to 17 (1 in one frame, 0 eased) from +63 ms; sideways: lk-empty-count:"2" x+17 | nothing | 108→108→108 |  | 140 | 0/0 |  |
| filled | click-tag | 2 | 1 lines, up to 17 (1 in one frame, 0 eased) from +51 ms; sideways: lk-empty-count:"2" x+17 | nothing | 108→108→108 |  | 142 | 0/0 |  |
| filled | click-count | 1 | nothing | nothing | 108→108→108 |  | 173 | 0/0 |  |
| filled | click-count | 2 | nothing | nothing | 108→108→108 |  | 177 | 0/0 |  |
| filled | click-value | 1 | nothing | nothing | 108→108→108 |  | 191 | 0/0 |  |
| filled | click-value | 2 | nothing | nothing | 108→108→108 |  | 174 | 0/0 |  |
| filled | type | 1 | nothing |  | 108→108→108 |  | 2810 | 20 | words y 622→620 |
| filled | type | 2 | nothing |  | 108→108→108 |  | 2874 | 20 | words y 622→620 |
| filled | hash-tag | 1 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2633 ms; sideways: lk-empty-count:"2" x+59 |  | 108→108→108 |  | 2725 | 45 | tags Bill payment→Waiting,Bill payment; words y 622→620 |
| filled | hash-tag | 2 | 1 lines, up to 59 (1 in one frame, 0 eased) from +2632 ms; sideways: lk-empty-count:"2" x+59 |  | 108→108→108 |  | 2725 | 46 | tags Bill payment→Waiting,Bill payment; words y 622→620 |
| filled | leave-other | 1 | nothing |  | 108→108→108 |  | 234 | 0 |  |
| filled | leave-other | 2 | nothing |  | 108→108→108 |  | 200 | 0 |  |
| filled | leave-empty | 1 | nothing |  | 108→108→108 |  | 170 | 0 |  |
| filled | leave-empty | 2 | nothing |  | 108→108→108 |  | 160 | 0 |  |
| filled | leave-down | 1 | nothing |  | 108→108→108 |  | 172 | 0 |  |
| filled | leave-down | 2 | nothing |  | 108→108→108 |  | 168 | 0 |  |
| filled | split-join | 1 | 12 lines, up to 170.5 (10 in one frame, 0 eased) from +142 ms; grew: ls-block h+24, ls-block-properties h+24; sideways: ls-block:"B-1042ctricity" x-170.5 |  | 108→132→132 |  | 2291 | 0 |  |
| filled | split-join | 2 | nothing |  | 132→132→132 |  | 1333 | 0 |  |
| filled | tab | 1 | 1 lines, up to 30 (0 in one frame, 1 eased) from +207 ms; grew: ls-block h+48; sideways: ls-block:"Paid the elect" x-30 |  | 132→132→132 |  | 2035 | 0 | words y 622→620 |
| filled | tab | 2 | 1 lines, up to 30 (0 in one frame, 1 eased) from +323 ms; grew: ls-block h+48; sideways: ls-block:"Paid the elect" x-30 |  | 132→132→132 |  | 1270 | 0 | words y 622→620 |
| taskdl | click-start | 1 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-start | 2 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-mid | 1 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-mid | 2 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-end | 1 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-end | 2 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-value | 1 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 60→60→60 |  | 0 | 0/0 |  |
| taskdl | type | 1 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | type | 2 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | hash-tag | 1 | nothing |  | 60→60→60 |  | 1756 | 0 |  |
| taskdl | hash-tag | 2 | nothing |  | 60→60→60 |  | 1760 | 0 |  |
| taskdl | leave-other | 1 | nothing |  | 60→60→60 |  | 176 | 0 |  |
| taskdl | leave-other | 2 | nothing |  | 60→60→60 |  | 193 | 0 |  |
| taskdl | leave-empty | 1 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | leave-empty | 2 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | leave-down | 1 | 49 lines, up to 24 (2 in one frame, 46 eased) from +82 ms |  | 60→60→60 |  | 0 | 0 | words y 960→936 |
| taskdl | leave-down | 2 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | split-join | 2 | nothing |  | 60→60→60 |  | 0 | 0 |  |
| taskdl | tab | 1 | nothing |  | 60→60→60 |  | 0 | 0 | words y 936→312 |
| taskdl | tab | 2 | nothing |  | 60→60→60 |  | 0 | 0 | words y 936→312 |

## sidebar-task

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| taskdl | click-start | 1 | nothing | nothing | 60→60→60 | 0 of 23 | 182 | 0/0 | words y 420→418 |
| taskdl | click-start | 2 | nothing | nothing | 60→60→60 | 0 of 23 | 182 | 0/0 | words y 420→418 |
| taskdl | click-mid | 1 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 179 | 0/0 | words y 420→418 |
| taskdl | click-mid | 2 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 186 | 0/0 | words y 420→418 |
| taskdl | click-end | 1 | nothing | nothing | 60→60→60 | 23 of 23 | 180 | 0/0 | words y 420→418 |
| taskdl | click-end | 2 | nothing | nothing | 60→60→60 | 23 of 23 | 193 | 0/0 | words y 420→418 |
| taskdl | click-value | 1 | nothing | nothing | 60→60→60 |  | 334 | 1/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 60→60→60 |  | 330 | 1/0 |  |
| taskdl | type | 1 | nothing |  | 60→60→60 |  | 2876 | 20 | words y 420→418 |
| taskdl | type | 2 | nothing |  | 60→60→60 |  | 2870 | 20 | words y 420→418 |
| taskdl | hash-tag | 1 | 14 lines, up to 24 (13 in one frame, 0 eased) from +2843 ms; grew: ls-block h+24 |  | 60→84→84 |  | 2921 | 43 | tags -→Waiting; words y 420→418 |
| taskdl | hash-tag | 2 | 14 lines, up to 24 (13 in one frame, 0 eased) from +3039 ms; grew: ls-block h+24 |  | 60→84→84 |  | 3118 | 43 | tags -→Waiting; words y 420→418 |
| taskdl | leave-other | 1 | nothing |  | 60→60→60 |  | 191 | 0 |  |
| taskdl | leave-other | 2 | nothing |  | 60→60→60 |  | 195 | 0 |  |
| taskdl | leave-empty | 1 | nothing |  | 60→60→60 |  | 165 | 0 |  |
| taskdl | leave-empty | 2 | nothing |  | 60→60→60 |  | 157 | 0 |  |
| taskdl | leave-down | 1 | nothing |  | 60→60→60 |  | 196 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 60→60→60 |  | 181 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 60→60→60 |  | 1409 | 0 | words y 420→418 |
| taskdl | split-join | 2 | nothing |  | 60→60→60 |  | 1282 | 0 | words y 420→418 |
| taskdl | tab | 1 | nothing |  | 60→60→60 |  | 1221 | 0 | words y 420→418 |
| taskdl | tab | 2 | nothing |  | 60→60→60 |  | 1234 | 0 | words y 420→418 |

## zoomed

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| tag1 | click-mid | 1 | nothing | nothing | 56→56→56 | 17 (pressed 17) | 150 | 0/0 | words y 173.6→171.6 |
| tag1 | click-mid | 2 | nothing | nothing | 56→56→56 | 17 (pressed 17) | 152 | 0/0 | words y 173.6→171.6 |
| tag1 | click-end | 1 | nothing | nothing | 56→56→56 | 34 of 34 | 148 | 0/0 | words y 173.6→171.6 |
| tag1 | click-end | 2 | nothing | nothing | 56→56→56 | 34 of 34 | 150 | 0/0 | words y 173.6→171.6 |
| tag1 | type | 1 | nothing |  | 56→56→56 |  | 2611 | 20 | words y 173.6→171.6 |
| tag1 | type | 2 | nothing |  | 56→56→56 |  | 2364 | 20 | words y 173.6→171.6 |
| tag1 | leave-down | 1 | nothing |  | 56→56→56 |  | 143 | 0 |  |
| tag1 | leave-down | 2 | nothing |  | 56→56→56 |  | 158 | 0 |  |
| tag1 | split-join | 1 | nothing |  | 56→56→56 |  | 1157 | 0 | words y 173.6→171.6 |
| tag1 | split-join | 2 | nothing |  | 56→56→56 |  | 1148 | 0 | words y 173.6→171.6 |
| filled | click-mid | 1 | nothing | nothing | 84→84→84 | 12 (pressed 12) | 154 | 0/0 | words y 173.6→171.6 |
| filled | click-mid | 2 | nothing | nothing | 84→84→84 | 12 (pressed 12) | 143 | 0/0 | words y 173.6→171.6 |
| filled | click-end | 1 | nothing | nothing | 84→84→84 | 24 of 25 | 145 | 0/0 | words y 173.6→171.6 |
| filled | click-end | 2 | nothing | nothing | 84→84→84 | 24 of 25 | 144 | 0/0 | words y 173.6→171.6 |
| filled | click-value | 1 | nothing | nothing | 84→84→84 |  | 141 | 0/0 |  |
| filled | click-value | 2 | nothing | nothing | 84→84→84 |  | 153 | 0/0 |  |
| filled | type | 1 | nothing |  | 84→84→84 |  | 2234 | 20 | words y 173.6→171.6 |
| filled | type | 2 | nothing |  | 84→84→84 |  | 2163 | 20 | words y 173.6→171.6 |
| filled | leave-down | 1 | nothing |  | 84→84→84 |  | 148 | 0 |  |
| filled | leave-down | 2 | nothing |  | 84→84→84 |  | 153 | 0 |  |
| filled | split-join | 1 | nothing |  | 84→84→84 |  | 1312 | 0 |  |
| filled | split-join | 2 | nothing |  | 84→84→84 |  | 1297 | 0 |  |
| taskdl | click-mid | 1 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 147 | 0/0 | words y 173.6→171.6 |
| taskdl | click-mid | 2 | nothing | nothing | 60→60→60 | 11 (pressed 11) | 152 | 0/0 | words y 173.6→171.6 |
| taskdl | click-end | 1 | nothing | nothing | 60→60→60 | 23 of 23 | 141 | 0/0 | words y 173.6→171.6 |
| taskdl | click-end | 2 | nothing | nothing | 60→60→60 | 23 of 23 | 140 | 0/0 | words y 173.6→171.6 |
| taskdl | click-value | 1 | nothing | nothing | 60→60→undefined |  | 205 | 0/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 60→60→undefined |  | 217 | 0/0 |  |
| taskdl | type | 1 | nothing |  | 60→60→60 |  | 2155 | 20 | words y 173.6→171.6 |
| taskdl | type | 2 | nothing |  | 60→60→60 |  | 2776 | 18 | words y 173.6→171.6 |
| taskdl | leave-down | 1 | nothing |  | 60→60→60 |  | 143 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 60→60→60 |  | 149 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 60→60→60 |  | 1237 | 0 | words y 173.6→171.6 |
| taskdl | split-join | 2 | nothing |  | 60→60→60 |  | 1208 | 0 | words y 173.6→171.6 |

## journal

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| tag1 | click-mid | 1 | nothing | nothing | 60→60→60 | 15 (pressed 15) | 144 | 0/0 | words y 231→229 |
| tag1 | click-mid | 2 | nothing | nothing | 60→60→60 | 15 (pressed 15) | 145 | 0/0 | words y 231→229 |
| tag1 | click-end | 1 | nothing | nothing | 60→60→60 | 30 of 30 | 153 | 0/0 | words y 231→229 |
| tag1 | click-end | 2 | nothing | nothing | 60→60→60 | 30 of 30 | 148 | 0/0 | words y 231→229 |
| tag1 | type | 1 | nothing |  | 60→60→60 |  | 2284 | 20 | words y 231→229 |
| tag1 | type | 2 | nothing |  | 60→60→60 |  | 2317 | 20 | words y 231→229 |
| tag1 | leave-down | 1 | nothing |  | 60→60→60 |  | 149 | 0 |  |
| tag1 | leave-down | 2 | nothing |  | 60→60→60 |  | 144 | 0 |  |
| tag1 | split-join | 1 | nothing |  | 60→60→60 |  | 1177 | 0 | words y 231→229 |
| tag1 | split-join | 2 | nothing |  | 60→60→60 |  | 1196 | 0 | words y 231→229 |
| taskdl | click-mid | 1 | nothing | nothing | 28→28→28 | 8 (pressed 8) | 144 | 0/0 | words y 175→173 |
| taskdl | click-mid | 2 | nothing | nothing | 28→28→28 | 8 (pressed 8) | 144 | 0/0 | words y 175→173 |
| taskdl | click-end | 1 | nothing | nothing | 28→28→28 | 16 of 16 | 147 | 0/0 | words y 175→173 |
| taskdl | click-end | 2 | nothing | nothing | 28→28→28 | 16 of 16 | 144 | 0/0 | words y 175→173 |
| taskdl | click-value | 1 | nothing | nothing | 28→28→28 |  | 0 | 0/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 28→28→28 |  | 0 | 0/0 |  |
| taskdl | type | 1 | nothing |  | 28→28→28 |  | 2368 | 20 | words y 175→173 |
| taskdl | type | 2 | nothing |  | 28→28→28 |  | 2176 | 20 | words y 175→173 |
| taskdl | leave-down | 1 | nothing |  | 28→28→28 |  | 193 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 28→28→28 |  | 194 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 28→28→28 |  | 1211 | 0 | words y 175→173 |
| taskdl | split-join | 2 | nothing |  | 28→28→28 |  | 1184 | 0 | words y 175→173 |

## linkedpage

| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |
|---|---|---|---|---|---|---|---|---|---|
| tag1 | click-mid | 1 | nothing | nothing | 60→60→60 | 13 (pressed 13) | 158 | 0/0 | words y 379→377 |
| tag1 | click-mid | 2 | nothing | nothing | 60→60→60 | 13 (pressed 13) | 170 | 0/0 | words y 379→377 |
| tag1 | click-end | 1 | nothing | nothing | 60→60→60 | 27 of 27 | 170 | 0/0 | words y 379→377 |
| tag1 | click-end | 2 | nothing | nothing | 60→60→60 | 27 of 27 | 187 | 0/0 | words y 379→377 |
| tag1 | type | 1 | nothing |  | 60→60→60 |  | 2464 | 20 | words y 379→377 |
| tag1 | type | 2 | nothing |  | 60→60→60 |  | 2449 | 20 | words y 379→377 |
| tag1 | leave-down | 1 | nothing |  | 60→60→60 |  | 155 | 0 |  |
| tag1 | leave-down | 2 | nothing |  | 60→60→60 |  | 156 | 0 |  |
| tag1 | split-join | 1 | nothing |  | 60→60→60 |  | 1298 | 0 | words y 379→377 |
| tag1 | split-join | 2 | nothing |  | 60→60→60 |  | 1289 | 0 | words y 379→377 |
| filled | click-mid | 1 | nothing | nothing | 84→84→84 | 10 (pressed 10) | 164 | 0/0 | words y 559→557 |
| filled | click-mid | 2 | nothing | nothing | 84→84→84 | 10 (pressed 10) | 170 | 0/0 | words y 559→557 |
| filled | click-end | 1 | nothing | nothing | 84→84→84 | 20 of 20 | 160 | 0/0 | words y 559→557 |
| filled | click-end | 2 | nothing | nothing | 84→84→84 | 20 of 20 | 161 | 0/0 | words y 559→557 |
| filled | click-value | 1 | nothing | nothing | 84→84→84 |  | 155 | 0/0 |  |
| filled | click-value | 2 | nothing | nothing | 84→84→84 |  | 154 | 0/0 |  |
| filled | type | 1 | nothing |  | 84→84→84 |  | 2763 | 20 | words y 559→557 |
| filled | type | 2 | nothing |  | 84→84→84 |  | 2701 | 20 | words y 559→557 |
| filled | leave-down | 1 | nothing |  | 84→84→84 |  | 183 | 0 |  |
| filled | leave-down | 2 | nothing |  | 84→84→84 |  | 156 | 0 |  |
| filled | split-join | 1 | nothing |  | 84→84→84 |  | 1244 | 0 |  |
| filled | split-join | 2 | nothing |  | 84→84→84 |  | 1247 | 0 |  |
| taskdl | click-mid | 1 | nothing | nothing | 60→60→60 | 14 (pressed 14) | 178 | 0/0 | words y 424→422 |
| taskdl | click-mid | 2 | nothing | nothing | 60→60→60 | 14 (pressed 14) | 161 | 0/0 | words y 424→422 |
| taskdl | click-end | 1 | nothing | nothing | 60→60→60 | 29 of 29 | 165 | 0/0 | words y 424→422 |
| taskdl | click-end | 2 | nothing | nothing | 60→60→60 | 29 of 29 | 165 | 0/0 | words y 424→422 |
| taskdl | click-value | 1 | nothing | nothing | 60→undefined→undefined |  | 481 | 1/0 |  |
| taskdl | click-value | 2 | nothing | nothing | 60→undefined→undefined |  | 338 | 1/0 |  |
| taskdl | type | 1 | nothing |  | 60→60→60 |  | 2665 | 20 | words y 424→422 |
| taskdl | type | 2 | nothing |  | 60→60→60 |  | 2496 | 20 | words y 424→422 |
| taskdl | leave-down | 1 | nothing |  | 60→60→60 |  | 163 | 0 |  |
| taskdl | leave-down | 2 | nothing |  | 60→60→60 |  | 162 | 0 |  |
| taskdl | split-join | 1 | nothing |  | 60→60→60 |  | 1280 | 0 | words y 424→422 |
| taskdl | split-join | 2 | nothing |  | 60→60→60 |  | 1268 | 0 | words y 424→422 |
