/* Installing and offline use. Does nothing when the app is opened from disk. */
(function () {
  "use strict";
  var button = document.getElementById("install"), note = document.getElementById("update"), offer = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); offer = e; if (button) { button.hidden = false; } });
  window.addEventListener("appinstalled", function () { offer = null; if (button) { button.hidden = true; } });
  if (button) {
    button.addEventListener("click", function () { if (offer) { offer.prompt(); offer = null; button.hidden = true; } });
  }
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol) || !window.isSecureContext) { return; }
  var had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (had && note) { note.hidden = false; } /* never reload by itself: someone may be typing */
    had = true;
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { reg.update().catch(function () {}); } });
  }).catch(function () { /* the app works without it */ });
})();
