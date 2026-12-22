// Only these two operations are available through Logseq's authenticated HTTP API.
(function () {
  const G = window.PluginDoor;
  G.captureModel = (add, progress) => logseq.provideModel({ add, progress });
})();
