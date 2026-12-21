# How bullets and the links under a page look and move (Nodus 0.128.2)

A review only: nothing was changed and nothing released. Everything below was done in the test Logseq in the cloud, on
made-up notes, and every number was read from the page itself, never from a picture. Sizes and distances are in points
(a point is one dot of the window at normal zoom); times are from the press of the mouse or key. The full record, with
every table and every try, sits beside this report.

## Faults, most disturbing first

### 1. Return in the middle of a bullet, then Backspace, puts the bullet's words into its ID

What you see: a bullet "Paid the gas bill twice" with an ID "Z-1" under it. You press Return between "ga" and "s": the
bullet splits into "Paid the ga" and a new bullet "s bill twice". You press Backspace to join them again: the bullet
stays "Paid the ga" and the ID now reads "Z-1s bill twice", with the cursor inside the ID.

Numbers: the same in 4 of 4 tries, twice with the plugin on and twice with it switched off. A bullet with no written value
under it (only a tag, or only a note) joined back correctly.

Likely cause: Logseq's own Backspace joins the words into the last written value shown under the bullet above, not into
the bullet's words. It happens with the plugin off, so it is Logseq's, not the plugin's.

Fix: Logseq's to make. I would tell Logseq, with these four steps. I list it first because it quietly changes a value you
did not touch; you would not see it unless you looked at the ID.

![1](pictures/01-return-then-backspace.png)

### 2. Writing in a bullet opened in Direct Page Links pushes everything below down 24, and back up when you leave

What you see: on a page, under Direct Page Links, you open a tagged bullet in place and press into its words. Everything
under it drops by one line at once. When you leave (Escape, a press elsewhere, the empty page, or the Down key) it all
jumps back up at once.

Numbers: 19–22 lines move 24 down in a single screen refresh, 40–80 ms after the press; and 24 up, 38–84 ms after leaving.
The bullet itself grows from 73 to 97 tall (one tag) or 168 to 192 (a tag and properties). Same in every try. A task with
no tag does not move. Adding a tag there while writing does the same, and the number of empty properties then jumps 820.5
to the left with it.

Likely cause: in an opened row the bullet's tag is hidden (the type heading above already says it); while you write, the
tag comes back and, with no room beside the words, takes a line of its own under them.

Fix: keep the tag hidden while writing in an opened row too, so the bullet keeps its height. On the bullet's own page
nothing moves when you press into it or leave it; this would make the opened row the same.

![2](pictures/02-row-jumps.png)

### 3. Now waits about half a second or more, then the task jumps across the list

What you see: in Todo you press Now on a task. Nothing happens for a moment; then the task is suddenly at the top in the
Now group and the tasks it passed are each one row lower.

Numbers: the wait is 679 and 779 ms in the right sidebar, 485 and 477 ms on Todo's own page. Then, in a single screen
refresh, the task moves 542 up and the others 56 down. Ticking a task Done, by contrast, shows the tick at once and, after
the pause it is meant to have (1.6–1.7 s), lets the lines close up smoothly over 132 ms.

Likely cause: the list is drawn again from scratch once Now is saved, instead of the task being moved.

Fix: mark the task as Now the moment it is pressed, then let it slide to the Now group over about 150 ms, as a type
folds; the tasks it passes slide down with it.

![3](pictures/03-now-waits-then-jumps.png)

### 4. Things unfold at three different speeds; a derived row's grey band appears all at once

What you see: in Derived links you press "via Review: Middle" on a row: its grey band, and the shift of everything below
it, appear complete at once. Close it and it is gone at once. Every other unfold in the links sections slides open.

Numbers: the band is complete 42 ms after the press, with no steps between (3 of 4 tries; the fourth took 127 ms). A type
opens and shuts over 150 ms; a property's list 117–130 ms; a bullet opened in place 456–505 ms,
closed 165–176 ms; the whole Direct Page Links section 133–162 ms; Show more 145–165 ms. At the other end, a value opened by its arrow inside an opened bullet takes about
a second to open: 905, 982, 1036 and 1337 ms in four tries. Organize by and Sort by also redraw the list at once, which
reads as a change of view rather than an unfold, so I leave those as they are.

Likely cause: the band is shown without the slide the other unfolds have, and the value's unfold waits for the opened
page's own links to be found before it finishes growing.

Fix: give the band the same slide as a type (about 150 ms), and let a value's grey box open in the same time, filling in
what is found inside it afterwards. This keeps your rule "Every unfold stands in a soft grey box with round corners"
(22 December 2026) and makes the box move the same way each time.

![4](pictures/04-band-in-one-frame.png)

### 5. Search offers seven rows of Logseq's hidden records

What you see: in the plugin's Search (Cmd-K, and Search in the sidebar), typing "Linked" lists three of your bullets and
then seven rows that each read "Linked references", with "$$$views" under them as if it were their page.

Numbers: 7 of the 10 rows. "$$$views" is a hidden page Logseq keeps for itself (how each page's linked references are
shown); it is not a note. Searching "bill" gave only real bullets and pages.

Likely cause: Search reads every bullet in the graph, Logseq's hidden pages included.

Fix: leave out Logseq's hidden pages (their names begin with "$$$").

![5](pictures/05-search-hidden-records.png)

### 6. Inside a bullet opened in place, its two headings stand in two columns

What you see: open a bullet under Direct Page Links; inside it are its own "Direct Page Links" and "Derived links".
Derived links stands further to the right than Direct Page Links, though on a page the two share one left edge.

Numbers: inside the opened bullet Direct Page Links starts at 207.5 and Derived links at 227.5: 20 apart. On the page both
start at 178.5. The types under them stand 38 in from Direct Page Links inside the bullet, against 11 on the page.

Likely cause: Derived links is indented once more inside an opened bullet, where Direct Page Links is not.

Fix: start both headings at 207.5, as on the page. Your rule "Nodes opened inside the plugin's lists and relations keep
their names in one column" (5 December 2026) points the same way.

![6](pictures/06-inner-derived-heading.png)

### 7. Mentioned in has a line with only one tab on it, so its first row sits twice as far down

What you see: under "Mentioned in" there is a line holding just "All 3" and "⋯", then the rows. Under every other heading
the rows (or the type above them) follow straight away.

Numbers: from Mentioned in to its first row 59, base line to base line; from Derived links to its first type 31, a type to
its first row 29.

Likely cause: the line of tabs is shown even when there is only one tab, "All".

Fix: when there is only one tab, put "All 3 ⋯" on the heading's own line, after "Mentioned in"; the rows then start 35
under the heading, like the others.

![7](pictures/07-mentioned-in-line.png)

### 8. Derived links' heading is larger than Direct Page Links'

What you see: the two section headings are the same grey and font, but Derived links is a size larger.

Numbers: Derived links 16, Direct Page Links 14. Same grey (contrast 4.3), same weight.

Likely cause: the Derived links heading takes the size of a bullet's words, the other the size of a heading.

Fix: 14 for both. You decided "the Derived heading quieter than the Direct one" (20 December 2026, for the headings under
each property); today it is the louder of the two, so 14 is the least it needs.

![8](pictures/08-heading-sizes.png)

### 9. In a derived row's grey band, the two values are 13 and 16

What you see: the band under a derived row shows "Related to: › Review: Middle" small and "Part of › Review: Hub" large
and bold. The same bullet opened under Direct Page Links, or on its own page, shows its values all at one size.

Numbers: in the band "Review: Middle" is 13 and "Review: Hub" 16 bold; opened under Direct Page Links and on its own page,
every value is 14. Property names: 13 in the band and in an opened bullet, 12.18 on a page.

Likely cause: the band draws its two lines with their own sizes instead of the sizes of an opened bullet.

Fix: both values 14, "Review: Hub" kept bold. You decided "In a derived row's band the node's properties are drawn as an
opened node draws them … the property that joins it to this page bold" (21 December 2026); this makes the sizes match too.

![9](pictures/09-band-value-sizes.png)

### 10. A number among a bullet's properties is darker than the values beside it

What you see: under "Paid the electricity bill", the amount "120" is black while "second", "B-1042" and "Electricity" on
the same lines are the plugin's softer grey.

Numbers: "120" at contrast 17.5 (near black); the other values at 10.2.

Likely cause: a number is shown by Logseq's own number field, which keeps Logseq's ink; text and page values get the
plugin's grey.

Fix: give numbers the same grey as the other values.

![10](pictures/10-number-ink.png)

## Questions of taste

### A. The words of bullets in the links sections: quieter, or as on their own page?

The same bullet is near black on its own page, in a journal, zoomed or in the sidebar (contrast 17.5), and a softer grey
in Direct Page Links, Derived links and Mentioned in (10.2). A1 keeps that; A2 gives them the ink they have on their page.
In dark mode the two are already equal.

I recommend A1, as now: the links are the page's surroundings, not the page, and 10.2 still reads easily.

![A](pictures/A-link-row-ink.png)

### B. The number of empty properties: faint, or one step darker?

The small number after a tag (2, 5, 6) is the faintest mark on the screen: contrast 1.9. B2 gives it the grey of the tags
and headings (4.3). It keeps its place by the tag, as you decided ("The number of empty properties goes with its tags",
7 December 2026).

I recommend B2: at 1.9 it is hard to read at all, and 4.3 still sits behind the tag.

![B](pictures/B-empty-count.png)

## The smaller differences, and everything checked again on 0.130.0

Asked "After 3 hours that is all you found?", I put the differences I had held back on the page too, numbered 11 to 20,
and measured all twenty again in the afternoon on 0.130.0, which had come out meanwhile (the links section is now
Relations, in two parts, Direct and Derived; Direct goes by type first).

Settled by 0.130.0 itself:
- 8: Direct and Derived are now the same small word (13, semibold); no size difference left.
- 12 (two heights of values inside an opened bullet): every value now sits 1 below its name.
- 18 (one heading folds when pressed, the other does nothing): both now behave alike; the word Relations folds the section.

Withdrawn, my mistake:
- 16, and the line here this morning "the dot before a bullet is grey 144 in Search": a bullet's dot in Search is 210
  (1.5), as everywhere. The 144 (2.9) belongs to the # and P marks of tags and properties, which are meant to differ.

Still there on 0.130.0, each with its picture:

### 11. Property names: 13 in an opened bullet, 12.18 under the same bullet on its page
(13.92 at a page's top is Logseq's own.) Fix: 12.18 in an opened bullet.
![11](pictures/11-property-name-size.png)

### 13. From the words to the first property: 2 in an opened bullet, 6 on its page
Fix: 6 in both.
![13](pictures/13-words-to-properties.png)

### 14. A task's words: 36 after the dot in the plugin's lists, 34 on a page
Fix: 34 in both.
![14](pictures/14-task-words.png)

### 15. Rows 30 apart in Derived, 28 in Direct
The "via" after each Derived row is 25 tall, taller than its 24 line. Fix: "via" fits its line; 28 in both.
![15](pictures/15-row-pitch.png)

### 17. A finished task's tick, light green at 2.3, lighter than the open circle (3.6)
A question of taste: one step darker (4.2), the open circle as it is. Doing's yellow is 1.7 (this morning's number).
![17](pictures/17-status-circles.png)

### 19. In the sidebar, the number of empty properties jumps 17 right when the pointer comes onto its tag
It is the pointer arriving, not the press (2 of 2; pointing at the words moves nothing): Logseq draws the tag as a grey
pill with an ×, and the number after it is pushed along in one refresh. Fix: the number keeps its place.
![19](pictures/19-sidebar-count-jump.png)

### 20. In the sidebar, a bullet stays 24 taller after Return then Backspace
The same fault as 1: its ID took the joined words and wrapped onto a second line. Nothing of its own to fix.

Measured again and unchanged: 2 (24 down in one refresh, 4 of 4), 3 (602 and 664 ms of nothing, then 542 in one
refresh), 4 (the band in one refresh in 3 of 4; a value 822–1033 ms; a type 150), 5 (7 "$$$views" rows), 6 (inside an
opened bullet Derived at 227.5 against Relations at 207.5; on the page all three at 178.5), 7 (59 from the heading to the
first row), 9 (13 and 16 bold), 10 (17.5 against 10.2), B (1.9). The pictures of 6 and 7 were taken again on 0.130.0.

Also still noted and not proposed: words are 14 in Todo and Search, 16 everywhere else (Todo's rows are 56 apart, as decided).

## Earlier findings, checked again

- The opened bullet's 24-point jump when you press in and its jump back on Escape: still there; cause found (fault 2).
- Now's jump: now a wait of 477–779 ms, then 542 for the task and 56 for the others (fault 3).
- The list moving while typing a long task: the rows below move in steps of at most 26 as the words wrap to new lines,
  which is what wrapping does; not a fault.
- Fold speeds: types 150 ms, lists 117–130 ms, the whole section 133–162 ms (before: 170–240, 135–170, 70–130).
- Waits before a fold starts: a bullet opened in place 128–140 ms (before 235–300), a value 85–161 ms (before 270–300).
- A derived row's band closing in one screen refresh: still so, and opening too (fault 4).
- Inside an opened bullet, Derived links 20 further in than Direct Page Links: still so (fault 6).
- I also took back two findings of my own: the line under the links section is not out of line (I had measured it
  wrong), and the arrow by Derived links is hidden on purpose, so pressing its place doing nothing is not a fault.

## Messages behind the screen

I listened to everything Logseq and the plugin wrote to their message log from start to end. There was not one error,
warning or failed request from either, in any action: writing and leaving, folding, the grey bands, Todo, Search, the
menus, dark mode, the sidebar and the narrow window. The plugin wrote one ordinary note (it had linked a page's name as I
typed it in a task). Logseq wrote its own bookkeeping when I switched the plugin off and on for fault 1.

## What I could not check

- How any of this looks or moves on your Mac: the times come from the test Logseq in the cloud, which may be slower or
  faster than your computer.
- Closing a value opened by its arrow: the measurements say the lines below it stay put while its box shuts, then jump
  up 235 about 300 ms after the press; the pictures of the same moment show them following the box. The two disagree, so
  I have left it out of the faults.
- Your own notes: the test notes are small and made up (210 bullets naming one page is the largest list), so I cannot say
  how many hidden "$$$views" rows your Search would show.
- While I worked, 0.129.0 and 0.129.1 came out. They add a small diamond before a page's title and change nothing
  else on screen, so none of the findings above should change; I did not run them again on 0.129.1.
- Recent and Favorites list pages only, and the tag's table and Timeline are Logseq's own cells, so they hold no bullet of
  the plugin's to compare.

In short: a bullet keeps its sizes, distances and alignment in nearly every place it is drawn, in light, dark and narrow;
the exceptions worth fixing are the five look faults above (6 to 10). The things you would feel are movement: a bullet
opened under Direct Page Links jumps a line when you write in it (2), Now waits and then jumps (3), and unfolds open at
three speeds (4). The worst single thing is Logseq's own: Return then Backspace can put a bullet's words into its ID (1).
I recommend fixing 2 to 10, telling Logseq about 1, keeping the softer link rows (A1) and darkening the empty-properties
number (B2).
