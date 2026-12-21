# For Logseq: Return then Backspace puts a bullet's words into a property's value

Logseq 2.0.4 (Linux, DB graph), with no plugins switched on. Seen the same 4 times in 4 tries.

1. Make a bullet "Paid the gas bill twice" and give it a text property, for example ID = "Z-1", shown under the bullet.
2. Put the cursor between "ga" and "s" and press Return. The bullet splits into "Paid the ga" and a new bullet
   "s bill twice", as expected.
3. Press Backspace at the start of the new bullet, to join the two again.
4. Expected: the bullet reads "Paid the gas bill twice" again. What happens: the bullet stays "Paid the ga", the property
   reads "Z-1s bill twice", and the cursor is inside the property's value.

A bullet with no text value shown under it joins back correctly. Each Return-then-Backspace on the same bullet adds the
words to the value once more.
