/* Israel Votes: fits each of our frames to its widget's height. It reads nothing else on the page and stores nothing. */
(function () {
  "use strict";
  if (window.israelVotesEmbed) return;
  window.israelVotesEmbed = true;
  var ours = /^https:\/\/(www\.)?(israelvotes|israelielection)\.org\/([a-z]{2}\/)?embed\//;
  var base = document.currentScript && document.currentScript.src ? new URL(document.currentScript.src).origin : "";
  function frames() {
    return Array.prototype.filter.call(document.getElementsByTagName("iframe"), function (f) {
      return ours.test(f.src) || (base && f.src.indexOf(base + "/") === 0 && /\/embed\//.test(f.src));
    });
  }
  window.addEventListener("message", function (e) {
    var h = e.data && e.data.source === "israelvotes" && Number(e.data.height);
    if (!h || h < 40 || h > 6000) return;
    frames().forEach(function (f) { if (f.contentWindow === e.source) f.style.height = h + "px"; });
  });
  /* A frame that loaded before this script has already said its height: ask again. */
  function ask() { frames().forEach(function (f) { if (f.contentWindow) f.contentWindow.postMessage({ source: "israelvotes" }, "*"); }); }
  ask();
  window.addEventListener("load", ask);
})();
