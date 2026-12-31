/* ═══════════════════════════════════════════════
   راس السنة — العدّاد + النقط اللي بتتكوّن
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1 · العدّاد ───────────────────────────── */
  var TARGET = new Date('2027-01-01T00:00:00+02:00').getTime();
  var card = document.getElementById('clockCard');
  var el = {
    d: document.getElementById('cdD'), h: document.getElementById('cdH'),
    m: document.getElementById('cdM'), s: document.getElementById('cdS')
  };
  function pad(n) { n = String(n); while (n.length < 2) n = '0' + n; return n; }
  function setNum(node, v) {
    if (!node || node.textContent === v) return;
    node.textContent = v;
    if (reduce) return;
    node.classList.remove('tick');
    void node.offsetWidth;
    node.classList.add('tick');
  }
  var timer = null;
  function tick() {
    var left = TARGET - Date.now();
    if (left <= 0) {
      if (card) {
        card.classList.add('is-done');
        /* بعد ما السنة تبدأ: العنوان والوصف يتغيّروا — مفيش كلام عن «آخر ساعات السنة» */
        var sw = card.querySelectorAll('[data-done]');
        for (var q = 0; q < sw.length; q++) {
          var dv = sw[q].getAttribute('data-done');
          if (dv && sw[q].textContent !== dv) sw[q].textContent = dv;
        }
      }
      if (timer) { clearInterval(timer); timer = null; }
      return;
    }
    var s = Math.floor(left / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    setNum(el.d, pad(d)); setNum(el.h, pad(h));
    setNum(el.m, pad(m)); setNum(el.s, pad(s));
  }
  if (el.s) { tick(); timer = setInterval(tick, 1000); }

  /* ── 2 · النقط اللي بتتكوّن ─────────────────── */
  var cv = document.getElementById('dotCanvas');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var WORDS = ['كل سنة', 'كل سنة وانتي طيبة يا أغلى ما ليا', 'وكل سنة وانتي معايا', 'تيان'];
  var GOLD = ['#F3DCAC', '#D9B36A', '#EBCE92', '#C79E52', '#FFF1D2'];
  var dots = [], stray = [], W = 0, H = 0, ratio = 1;
  var wordIdx = 0, t0 = 0, raf = null, running = false, stamp = 0;
  var FORM = 1.15, HOLD = 1.9, FADE = 0.85;

  function sizeCanvas() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth || 320;
    H = cv.clientHeight || 230;
    cv.width = Math.round(W * ratio);
    cv.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function fitSize(text) {
    var probe = document.createElement('canvas').getContext('2d');
    var base = Math.min(H * 0.66, W * 0.5);
    probe.font = '700 ' + base + 'px Amiri, serif';
    var w = probe.measureText(text).width || 1;
    var fit = base * (W * 0.90) / w;
    return Math.max(11, Math.min(H * 0.66, fit));
  }

  function sample(text) {
    var off = document.createElement('canvas');
    off.width = Math.round(W * ratio);
    off.height = Math.round(H * ratio);
    var o = off.getContext('2d');
    o.setTransform(ratio, 0, 0, ratio, 0, 0);
    var size = fitSize(text);
    o.font = '700 ' + size + 'px Amiri, serif';
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';
    o.fillText(text, W / 2, H / 2 + size * 0.04);
    var data = o.getImageData(0, 0, off.width, off.height).data;
    var step = Math.max(4, Math.round(4.2 * ratio));
    var pts = [], x, y, i;
    for (y = 0; y < off.height; y += step) {
      for (x = 0; x < off.width; x += step) {
        i = (y * off.width + x) * 4;
        if (data[i + 3] > 120) pts.push([x / ratio, y / ratio]);
      }
    }
    return pts;
  }

  function build(pts) {
    dots = pts.map(function (p) {
      var a = Math.random() * Math.PI * 2, r = Math.min(W, H) * (0.55 + Math.random() * 0.55);
      return {
        tx: p[0], ty: p[1],
        ox: W / 2 + Math.cos(a) * r, oy: H / 2 + Math.sin(a) * r * 0.7,
        delay: Math.random() * 0.5,
        size: 1.5 + Math.random() * 1.1,
        col: GOLD[(Math.random() * GOLD.length) | 0],
        ph: Math.random() * Math.PI * 2
      };
    });
    stray = [];
    var k = Math.round(W / 26);
    for (var i = 0; i < k; i++) {
      stray.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.9 + Math.random() * 1.2, sp: 0.25 + Math.random() * 0.6,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function draw(now) {
    /* ساعة واحدة مضمونة: rAF timestamps بتختلف عن performance.now في بعض المتصفحات */
    var t = (performance.now() - t0) / 1000;
    if (!(t >= 0)) t = 0;
    var total = FORM + HOLD + FADE;
    ctx.clearRect(0, 0, W, H);

    /* نقط سايبة في الخلفية */
    for (var s = 0; s < stray.length; s++) {
      var d0 = stray[s];
      var sx = d0.x + Math.sin(t * d0.sp + d0.ph) * 9;
      var sy = (d0.y + Math.cos(t * d0.sp * 0.7 + d0.ph) * 7);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#D9B36A';
      ctx.beginPath();
      ctx.arc(sx, sy, d0.r, 0, 6.2832);
      ctx.fill();
    }

    var fade = t > FORM + HOLD ? Math.max(0, 1 - (t - FORM - HOLD) / FADE) : 1;
    var formIn = Math.min(1, Math.max(0, t / (FORM * 0.7)));
    paintWord(fade * (0.30 + 0.62 * easeOut(formIn)));
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      var p = Math.min(1, Math.max(0, (t - d.delay) / FORM));
      var e = easeOut(p);
      var x = d.ox + (d.tx - d.ox) * e;
      var y = d.oy + (d.ty - d.oy) * e;
      if (p >= 1) y += Math.sin(t * 1.7 + d.ph) * 0.7;
      var sc = 0.4 + e * 0.6;
      ctx.globalAlpha = fade * (0.55 + 0.45 * e);
      ctx.fillStyle = d.col;
      ctx.fillRect(x - d.size / 2, y - d.size / 2, d.size * sc, d.size * sc);
    }
    ctx.globalAlpha = 1;

    if (t > total) {
      wordIdx = (wordIdx + 1) % WORDS.length;
      startWord(performance.now());
      return;
    }
    raf = requestAnimationFrame(draw);
  }

  var curText = WORDS[0], curSize = 0;

  function startWord(now) {
    t0 = now || performance.now();
    curText = WORDS[wordIdx];
    curSize = fitSize(curText);
    build(sample(curText));
    raf = requestAnimationFrame(draw);
  }

  /* الكلمة نفسها مرسومة بالذهب تحت النقط — تفضل باينة مهما حصل */
  function paintWord(alpha) {
    if (!curSize) return;
    var g = ctx.createLinearGradient(0, H / 2 - curSize / 2, 0, H / 2 + curSize / 2);
    g.addColorStop(0, '#FFF3D6');
    g.addColorStop(0.45, '#E7C583');
    g.addColorStop(1, '#C99B4E');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 ' + curSize + 'px Amiri, serif';
    ctx.shadowColor = 'rgba(226,178,96,0.55)';
    ctx.shadowBlur = 26;
    ctx.fillText(curText, W / 2, H / 2 + curSize * 0.04);
    ctx.restore();
  }

  function drawStatic() {
    sizeCanvas();
    var pts = sample(WORDS[0]);
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = GOLD[i % GOLD.length];
      ctx.fillRect(pts[i][0] - 0.9, pts[i][1] - 0.9, 1.9, 1.9);
    }
    ctx.globalAlpha = 1;
  }

  function start() {
    if (running) return;
    running = true;
    sizeCanvas();
    startWord(performance.now());
  }
  function stop() {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function boot() {
    sizeCanvas();
    if (reduce) { drawStatic(); return; }
    start();
    if ('IntersectionObserver' in window) {
      try {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
        }, { threshold: 0.15 });
        io.observe(cv);
      } catch (e) {}
    }
    var rt = null;
    window.addEventListener('resize', function () {
      if (rt) clearTimeout(rt);
      rt = setTimeout(function () {
        var was = running;
        stop(); sizeCanvas();
        if (reduce) { drawStatic(); return; }
        if (was) start();
      }, 250);
    });
  }

  function ready() {
    boot();
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 40px Amiri').then(function () {
        var was = running;
        stop(); sizeCanvas();
        if (reduce) { drawStatic(); return; }
        if (was) start();
      }).catch(function () {});
    }
  }
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready);
})();

/* ── 3 · الكلام اللي ورا صور تيان ───────────── */
(function () {
  function build() {
    var CFG = window.TIYAN_CONFIG || {};
    var lines = CFG.backdrop || [];
    if (!lines.length) return;
    var hosts = [];
    var g = document.querySelector('#sGrid .album'); if (g) hosts.push(g);
    function ensure(host) {
      if (!host || host.querySelector('.ph-back')) return;
      host.classList.add('has-back');
      var wrap = document.createElement('div');
      wrap.className = 'ph-back';
      wrap.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < 3; k++) {
        for (var i = 0; i < lines.length; i++) {
          var sp = document.createElement('span');
          sp.textContent = lines[i];
          wrap.appendChild(sp);
        }
      }
      host.insertBefore(wrap, host.firstChild);
    }
    hosts.forEach(ensure);

    /* الألبوم بيتعاد بناؤه لما الصور تتفرّع، فبنرجّع الخلفية بعد كل rebuild */
    hosts.forEach(function (host) {
      if (!host || !('MutationObserver' in window)) return;
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; ensure(host); }, 60);
      }).observe(host, { childList: true });
    });
  }
  if (document.readyState === 'complete') build();
  else window.addEventListener('load', build);
})();
