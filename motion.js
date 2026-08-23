(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bar = document.getElementById("topbar");
  function onScroll() {
    if (!bar) return;
    bar.classList.toggle("scrolled", window.scrollY > 80);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function boxMuller() {
    var u1 = Math.random() || 1e-9;
    var u2 = Math.random();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  function drawField(canvas) {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: w, h: h };
    }
    function paths(w, h) {
      var n = w < 720 ? 5 : 11;
      var steps = w < 720 ? 150 : 220;
      var out = [];
      var ox = w * 0.5, oy = h * 0.46;
      for (var i = 0; i < n; i++) {
        var angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
        var x = ox, y = oy;
        var vx = Math.cos(angle) * 0.55;
        var vy = Math.sin(angle) * 0.55;
        var pts = [];
        for (var s = 0; s < steps; s++) {
          pts.push(x, y);
          x += vx + boxMuller() * 5.2;
          y += vy + boxMuller() * 5.2;
        }
        out.push({ pts: pts, op: 0.14 + Math.random() * 0.3 });
      }
      return out;
    }
    function paint(list, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      list.forEach(function (p) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(167,139,250," + p.op + ")";
        var pts = p.pts;
        ctx.moveTo(pts[0], pts[1]);
        for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
        ctx.stroke();
      });
    }
    var dim = size();
    var list = paths(dim.w, dim.h);
    paint(list, dim.w, dim.h);
    if (reduce) return;
    var t = 0;
    window.addEventListener("resize", function () {
      dim = size();
      list = paths(dim.w, dim.h);
      paint(list, dim.w, dim.h);
    });
    setInterval(function () {
      t++;
      if (t % 12 === 0) {
        dim = size();
        list = paths(dim.w, dim.h);
        paint(list, dim.w, dim.h);
      }
    }, 1000);
  }

  function band(svg, reverse) {
    if (!svg) return;
    var w = 1600, h = 90;
    var x = reverse ? w - 20 : 20;
    var y = h / 2;
    var dir = reverse ? -1 : 1;
    var d = "M " + x.toFixed(1) + " " + y.toFixed(1);
    var steps = 360;
    for (var i = 1; i < steps; i++) {
      x += dir * (w / steps) * 0.92;
      y += boxMuller() * 1.6;
      y = Math.max(8, Math.min(h - 8, y));
      d += " L " + x.toFixed(1) + " " + y.toFixed(1);
    }
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#A78BFA");
    path.setAttribute("stroke-width", "1");
    path.setAttribute("stroke-opacity", "0.55");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
  }

  drawField(document.getElementById("field"));
  band(document.getElementById("band-a"), false);
  band(document.getElementById("band-b"), true);
})();
