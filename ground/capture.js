// These operations are available through Logseq's authenticated HTTP API.
(function () {
  const G = window.PluginDoor;
  G.todoModel = (todoFocus, todoAddNow) => logseq.provideModel({ todoFocus, todoAddNow });
  G.captureModel = (add, progress) => logseq.provideModel({ add, progress });
})();
