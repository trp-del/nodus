/* WRITING: web addresses made links. A web address typed without http:// in front is made a link on leaving the bullet
   (core/sure.js, addresses and linking). Making the link writes the bullet's words whole, and Logseq puts words written into a
   bullet that is open into its box: so the link is written only when nobody is writing in that bullet, asked right before the
   write, and only while the graph still holds the words that were left. Gone back into at once, the bullet gets its link when it
   is next left. Logseq's own Undo takes a link back. Off until switched on.
   (This part wrote values into properties as well, Certain values, taken out on 20 December 2026, the owner: "remove certain
   values"; its switch kept its name, so a person who had it on has the links on.) */
(function () {
const G = window.PluginDoor;
G.part({
  key: 'sure', title: 'Link web addresses', defaultOn: false, about: 'Writes to your graph unasked. A web address typed without http:// (example.com) is made a link on leaving the bullet, which rewrites the bullet\'s words.',
  start(base) {
    const busy = new Set();
    base.onStop(G.touch.left(async (uuid, left) => {
      if (busy.has(uuid) || G.sure.addresses(left) == null) return;   // only a bullet left with an address in its words is read for a link
      busy.add(uuid);
      try {
        const was = await G.read.asKept(uuid, left), kept = await G.read.typed(uuid);
        const linked = G.sure.linking({ kept, left: was, writing: (await G.touch.writingIn()) === uuid });   // asked last, right before the write
        if (linked != null) await G.write.setWords(uuid, linked, { onlyIf: kept });
      } catch (error) { console.error('Logseq Plugin: a web address could not be made a link', error); }
      busy.delete(uuid);
    }));
  },
});
})();
