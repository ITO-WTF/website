/* itô · entry choreography
   Sequence: “Unpacking...” loader (~900ms, once per session)
   → Brownian walk draws on → wordmark, lede, CTA rise.
   Fully skipped for prefers-reduced-motion and no-JS:
   the page then renders as the static, fully drawn composition. */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  /* Set before first paint (this file loads in <head>) so the
     path starts hidden without a flash of the drawn state. */
  root.classList.add("motion");

  var seen = false;
  try { seen = sessionStorage.getItem("ito-unpacked") === "1"; } catch (e) {}

  function draw() {
    root.classList.add("drawn");
  }

  function start() {
    var loader = document.getElementById("loader");

    if (!seen && loader) {
      root.classList.add("loading");
      loader.removeAttribute("hidden");
      window.setTimeout(function () {
        root.classList.remove("loading");
        loader.classList.add("done");
        window.setTimeout(function () { loader.setAttribute("hidden", ""); }, 420);
        try { sessionStorage.setItem("ito-unpacked", "1"); } catch (e) {}
        draw();
      }, 900);
    } else {
      draw();
    }

    /* Quiet scroll reveals for the content sections. */
    var revealed = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
      revealed.forEach(function (el) { io.observe(el); });
    } else {
      revealed.forEach(function (el) { el.classList.add("in"); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
