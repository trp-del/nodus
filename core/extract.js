/* How many slips apart two words are: the small reader Search takes for a word typed with one letter wrong. No Logseq here.
   (It held the readers of amounts and days that Auto-fill and Ontology's To tidy used; they were taken out on 20 December 2026,
   the owner: "remove any features with models or suggestion or predictions".)
     slips(a, b) -> 0, 1 or 2 (2: more than one). */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
// How many slips apart two words are: letters added, taken, changed, or two side by side swapped (more than 1 answers 2).
function slips(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(x) === b.slice(y);
  return rest(i + 1, i + 1) || rest(i + 1, i) || rest(i, i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2)) ? 1 : 2;
}
const api = { slips };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).extract = api;
})(typeof window !== 'undefined' ? window : globalThis);
