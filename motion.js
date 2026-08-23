/* itô · motion
   All math is computed live — Box-Muller for Gaussian increments, applied as
   Geometric Brownian Motion in 2D. Inspect element and you can read the
   stochastic processes the page is rendering. */

(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fieldId = 0;

  /* ---------- Math ---------- */

  // Standard normal sample via Box-Muller transform.
  function boxMuller() {
    var u1 = Math.random();
    var u2 = Math.random();
    if (u1 < 1e-9) u1 = 1e-9;
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  // 2D Brownian path (GBM increments) from origin, with optional drift and curl.
  function generatePath(origin, steps, scale, drift, curl) {
    drift = drift || [0, 0];
    curl = curl || 0;
    var pts = new Float32Array(steps * 2);
    var x = origin[0], y = origin[1];
    var vx = drift[0], vy = drift[1];
    for (var i = 0; i < steps; i++) {
      pts[i * 2] = x;
      pts[i * 2 + 1] = y;
      if (curl) {
        var c = Math.cos(curl), s = Math.sin(curl);
        var nvx = vx * c - vy * s;
        var nvy = vx * s + vy * c;
        vx = nvx; vy = nvy;
      }
      x += vx + boxMuller() * scale;
      y += vy + boxMuller() * scale;
    }
    return pts;
  }

  function pathToD(pts) {
    if (pts.length < 2) return '';
    var d = 'M ' + pts[0].toFixed(2) + ' ' + pts[1].toFixed(2);
    for (var i = 2; i < pts.length; i += 2) {
      d += ' L ' + pts[i].toFixed(2) + ' ' + pts[i + 1].toFixed(2);
    }
    return d;
  }

  function approxLength(pts) {
    var L = 0;
    for (var i = 2; i < pts.length; i += 2) {
      L += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    }
    return L;
  }

  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* ---------- BrownianField — the signature visual ----------
     N faint stochastic walks emanating from a center with a slow dash-reveal
     sweep and ambient regenerate cycle. Optionally one thick accent walk —
     the brand mark — drawn once and left standing. */

  function brownianField(host, opts) {
    if (!host) return;
    var o = Object.assign({
      count: 11, steps: 240, scale: 5.4, drift: 0.55,
      origin: [50, 50], width: 1400, height: 900,
      loopMs: 12000, revealMs: 7500, staggerMs: 250,
      signature: false
    }, opts || {});

    var mobile = window.matchMedia('(max-width: 720px)').matches;
    var n = mobile ? 6 : o.count;
    var steps = mobile ? Math.floor(o.steps * 0.7) : o.steps;
    var uid = 'bw' + (fieldId++);
    var ox = (o.origin[0] / 100) * o.width;
    var oy = (o.origin[1] / 100) * o.height;

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + o.width + ' ' + o.height,
      preserveAspectRatio: 'xMidYMid slice',
      'aria-hidden': 'true'
    });
    svg.style.cssText = 'width:100%;height:100%;display:block';

    // Radial fade so walks dissolve toward the edges of the stage.
    var defs = svgEl('defs');
    var grad = svgEl('radialGradient', { id: uid + '-g', cx: '50%', cy: '50%', r: '65%' });
    [['0%', '1'], ['65%', '0.75'], ['100%', '0']].forEach(function (stop) {
      grad.appendChild(svgEl('stop', { offset: stop[0], 'stop-color': '#fff', 'stop-opacity': stop[1] }));
    });
    var mask = svgEl('mask', { id: uid + '-m' });
    mask.appendChild(svgEl('rect', { width: o.width, height: o.height, fill: 'url(#' + uid + '-g)' }));
    defs.appendChild(grad);
    defs.appendChild(mask);

    var faint = svgEl('g', {
      mask: 'url(#' + uid + '-m)', fill: 'none', stroke: '#A78BFA',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '0.9'
    });
    svg.appendChild(defs);
    svg.appendChild(faint);

    var sig = null;
    if (o.signature) {
      sig = svgEl('g', { mask: 'url(#' + uid + '-m)', fill: 'none' });
      svg.appendChild(sig);
    }
    host.appendChild(svg);

    function stylePath(p, L, op, animation) {
      p.style.setProperty('--len', L);
      p.style.setProperty('--op', op);
      p.style.strokeDasharray = L;
      if (reduced || !animation) {
        p.style.strokeOpacity = op;
        p.style.strokeDashoffset = 0;
      } else {
        p.style.strokeOpacity = 0;
        p.style.strokeDashoffset = L;
        p.style.animation = animation;
      }
    }

    function draw() {
      faint.textContent = '';
      for (var i = 0; i < n; i++) {
        var angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
        var pts = generatePath(
          [ox, oy], steps, o.scale,
          [Math.cos(angle) * o.drift, Math.sin(angle) * o.drift],
          (Math.random() - 0.5) * 0.012
        );
        var d = pathToD(pts);
        var L = approxLength(pts);
        var op = 0.07 + Math.random() * 0.15;
        var p = svgEl('path', { d: d });
        stylePath(p, L, op,
          'bw-draw ' + o.revealMs + 'ms cubic-bezier(.22,.6,.2,1) ' + (i * o.staggerMs) + 'ms forwards, ' +
          'bw-fade ' + o.loopMs + 'ms ease-in-out ' + (i * o.staggerMs) + 'ms infinite');
        faint.appendChild(p);
      }
    }

    // The brand mark: one thick lilac walk rising left to right — the same
    // path as the wordmark's still, drawn live. Steady x, Brownian y with
    // upward drift, clamped to the stage.
    function drawSignature() {
      var K = 72;
      var xStart = o.width * 0.16, xEnd = o.width * 0.84;
      var yStart = o.height * 0.68, yEnd = o.height * 0.28;
      var pts = new Float32Array(K * 2);
      var y = yStart;
      var trend = (yEnd - yStart) / (K - 1);
      for (var i = 0; i < K; i++) {
        pts[i * 2] = xStart + (i / (K - 1)) * (xEnd - xStart);
        pts[i * 2 + 1] = y;
        y += trend + boxMuller() * 16;
        y = Math.max(o.height * 0.12, Math.min(o.height * 0.86, y));
      }
      var d = pathToD(pts);
      var L = approxLength(pts);
      var p = svgEl('path', {
        d: d, stroke: '#6D28D9', 'stroke-width': '7.5',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      stylePath(p, L, 0.92, 'bw-draw 6500ms cubic-bezier(.22,.6,.2,1) 900ms forwards');
      sig.appendChild(p);

      var dot = svgEl('circle', {
        cx: pts[pts.length - 2].toFixed(2),
        cy: pts[pts.length - 1].toFixed(2),
        r: 4.2, fill: '#6D28D9'
      });
      if (reduced) {
        dot.style.opacity = 0.9;
      } else {
        dot.style.opacity = 0;
        dot.style.animation = 'dot-in .6s ease 9200ms forwards';
      }
      sig.appendChild(dot);
    }

    draw();
    if (o.signature) drawSignature();
    if (!reduced) setInterval(draw, o.loopMs);
  }

  /* ---------- Band path — a single walk across a thin band ---------- */

  function bandPath(host, opts) {
    if (!host) return;
    var o = Object.assign({
      width: 1600, height: 90, steps: 360, scale: 1.6,
      durationMs: 28000, opacity: 0.5, reverse: false
    }, opts || {});

    var ox = o.reverse ? o.width - 20 : 20;
    var dir = o.reverse ? -1 : 1;
    var pts = generatePath([ox, o.height / 2], o.steps, o.scale, [dir * (o.width / o.steps) * 0.92, 0], 0);
    for (var i = 1; i < pts.length / 2; i++) {
      pts[i * 2 + 1] = Math.max(8, Math.min(o.height - 8, pts[i * 2 + 1]));
    }
    var d = pathToD(pts);
    var L = approxLength(pts);

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + o.width + ' ' + o.height,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true'
    });
    var p = svgEl('path', {
      d: d, fill: 'none', stroke: '#A78BFA', 'stroke-width': '1',
      'stroke-opacity': o.opacity, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    p.style.setProperty('--len', L);
    p.style.strokeDasharray = L;
    if (reduced) {
      p.style.strokeDashoffset = 0;
    } else {
      p.style.strokeDashoffset = L;
      p.style.animation = 'band-draw ' + o.durationMs + 'ms linear infinite';
    }
    svg.appendChild(p);
    host.appendChild(svg);
  }

  /* ---------- Lineage — pinned horizontal timeline ----------
     A single Brownian walk drawn through the era anchors; scroll progress
     translates the track and extends the drawn portion of the path. */

  function initTimeline() {
    var stage = document.getElementById('timeline-stage');
    if (!stage) return;
    var inner = document.getElementById('timeline-inner');
    var track = document.getElementById('timeline-track');
    var svgHost = document.getElementById('timeline-svg');
    var bar = document.getElementById('timeline-bar');
    var cards = Array.prototype.slice.call(track.querySelectorAll('.timeline-card'));
    var N = cards.length;

    var spacing = 540, padL = 140, trackH = 380;
    var trackWidth = padL + spacing * N;

    stage.style.height = (N * 75) + 'vh';
    track.style.width = trackWidth + 'px';
    track.style.height = trackH + 'px';
    svgHost.style.width = trackWidth + 'px';
    svgHost.style.height = trackH + 'px';
    svgHost.style.left = '0';
    svgHost.style.top = '0';

    var anchors = cards.map(function (_, i) {
      return { x: padL + 130 + i * spacing, y: 60 + Math.sin(i * 1.5) * 18 };
    });

    cards.forEach(function (card, i) {
      card.style.position = 'absolute';
      card.style.left = (anchors[i].x - 160) + 'px';
      card.style.top = (anchors[i].y + 28) + 'px';
      card.style.width = '320px';
    });

    // Brownian walk through the anchors — wiggle vanishes at each anchor.
    var M = 1000;
    var pts = new Float32Array(M * 2);
    var y = anchors[0].y;
    pts[0] = anchors[0].x; pts[1] = y;
    var ai = 0;
    var x0 = anchors[0].x, x1 = anchors[N - 1].x;
    for (var i = 1; i < M; i++) {
      var t = i / (M - 1);
      var x = x0 + t * (x1 - x0);
      while (ai < N - 1 && x > anchors[ai + 1].x) ai++;
      var a = anchors[ai];
      var b = anchors[Math.min(ai + 1, N - 1)];
      var segT = (x - a.x) / Math.max(1, b.x - a.x);
      y = a.y + (b.y - a.y) * segT + boxMuller() * 7.0 * Math.sin(segT * Math.PI);
      pts[i * 2] = x; pts[i * 2 + 1] = y;
    }
    var d = pathToD(pts);
    var L = approxLength(pts);

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + trackWidth + ' ' + trackH,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true'
    });
    svg.style.cssText = 'width:100%;height:100%;display:block';
    svg.appendChild(svgEl('path', {
      d: d, fill: 'none', stroke: '#D6CFC0', 'stroke-width': '1', 'stroke-opacity': '.6'
    }));
    var drawn = svgEl('path', {
      d: d, fill: 'none', stroke: '#6D28D9', 'stroke-width': '1.4',
      'stroke-linecap': 'round', 'stroke-dasharray': '0 ' + L
    });
    svg.appendChild(drawn);
    var dots = anchors.map(function (a) {
      var c = svgEl('circle', { cx: a.x, cy: a.y, r: 2.5, fill: '#FFFFFF', stroke: '#D6CFC0', 'stroke-width': '1' });
      svg.appendChild(c);
      return c;
    });
    svgHost.appendChild(svg);

    function update() {
      var r = stage.getBoundingClientRect();
      var total = stage.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      var progress = Math.max(0, Math.min(1, -r.top / total));
      var maxTx = Math.max(0, trackWidth - window.innerWidth + 80);
      inner.style.transform = 'translateX(' + (-progress * maxTx) + 'px)';
      var pp = Math.min(1, progress * 1.05);
      drawn.setAttribute('stroke-dasharray', (L * pp) + ' ' + L);
      if (bar) bar.style.setProperty('--p', (progress * 100).toFixed(1) + '%');
      cards.forEach(function (card, i) {
        card.classList.toggle('active', pp >= i / (N - 1) - 0.02);
      });
      dots.forEach(function (dot, i) {
        var reached = (anchors[i].x - x0) / (x1 - x0) <= pp;
        dot.setAttribute('r', reached ? 4 : 2.5);
        dot.setAttribute('fill', reached ? '#6D28D9' : '#FFFFFF');
        dot.setAttribute('stroke', reached ? '#6D28D9' : '#D6CFC0');
      });
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  /* ---------- Chrome ---------- */

  function initTopbar() {
    var bar = document.getElementById('topbar');
    if (!bar) return;
    function onScroll() {
      bar.classList.toggle('scrolled', window.scrollY > 80);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initReveals() {
    var nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Boot ---------- */

  brownianField(document.getElementById('hero-field'), {
    count: 17, steps: 240, scale: 5.4, drift: 0.55,
    width: 1400, height: 900, loopMs: 12000, revealMs: 7500,
    signature: true
  });
  brownianField(document.getElementById('closer-field'), {
    count: 12, steps: 200, scale: 4.0, drift: 0.35,
    width: 1600, height: 700, loopMs: 14000, revealMs: 9000
  });
  document.querySelectorAll('[data-band]').forEach(function (el) {
    bandPath(el, {
      width: 1600, height: 90, steps: 360, scale: 1.2,
      durationMs: 28000, opacity: 0.55,
      reverse: el.hasAttribute('data-reverse')
    });
  });
  bandPath(document.getElementById('footer-band'), {
    width: 1800, height: 120, steps: 420, scale: 2.0,
    durationMs: 90000, opacity: 0.35
  });

  initTimeline();
  initTopbar();
  initReveals();
})();
