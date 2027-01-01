/* ══════════ TIYAN · birthday v2 ══════════ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'tiyan.cfg.v2';

  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  var PUB = window.TIYAN_CONFIG || {};
  var FALLBACK_MSG = [
    'كل سنة وانتي بخير يا تيان، وكل سنة ضحكتك تفضل أحلى من اللي قبلها.',
    'انتي من الناس اللي الواحد بيبقى مبسوط إنهم في حياته، وخلاص كده.',
    'بتضحكي، وخفيفة، ومحدش زيك… وأحسن أسكت هنا.',
    'يا رب السنة الجاية تكون أهدى عليكي، وتقرّبك من كل حاجة نفسك فيها.',
    'ولو الدنيا زهقتك يوم، افتكري إن في ناس بيفرحوا إنك موجودة… وأنا أولهم.',
    'كل سنة وانتي بخير يا صاحبتي، ويا رب أشوفك مبسوطة على طول.'
  ];

  function normPhotos(a) {
    return (a || []).map(function (p) {
      if (typeof p === 'string') return { src: p, note: '' };
      return { src: p.src || '', f: p.f || '', iv: p.iv || '', note: p.note || '' };
    }).filter(function (p) { return !!(p.src || p.f); });
  }

  var BASE = {
    birth: PUB.birth || { d: 29, m: 12, y: 2009 },
    photos: normPhotos(PUB.photos),
    voice: PUB.voice || null,
    song: PUB.song || null,
    songs: Array.isArray(PUB.songs) ? PUB.songs.slice() : [],
    voices: Array.isArray(PUB.voices) ? PUB.voices.slice() : (PUB.voice ? [{ f: PUB.voice, title: 'فويس نوت' }] : []),
    msg: (PUB.msg && PUB.msg.length) ? PUB.msg.slice() : FALLBACK_MSG.slice(),
    hero: PUB.hero || '',
    endpoint: PUB.endpoint || '',
    whatsapp: PUB.whatsapp || '',
    replyMsg: PUB.replyMsg || '',
    vault: PUB.vault || {},
    lock: PUB.lock || null,
    contentV: PUB.contentV || 0
  };

  var CFG = load();
  function load() {
    var base = JSON.parse(JSON.stringify(BASE));
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var o = JSON.parse(raw);
      if (o.birth) base.birth = o.birth;
      if (o.photos) base.photos = normPhotos(o.photos);
      if (o.lock) base.lock = o.lock;
      if ('voice' in o) base.voice = o.voice || null;
      if (Array.isArray(o.voices)) base.voices = o.voices;
      if (Array.isArray(o.songs)) base.songs = o.songs;
      if ('song' in o) base.song = o.song || null;
      if (o.msg && o.msg.length) base.msg = o.msg;
      if (o.hero) base.hero = o.hero;
      if (o.endpoint != null) base.endpoint = o.endpoint;
      /* لو الموقع اتنشر بصور/كابشنز أحدث: ناخد كلام الصور الجديد وترتيبها بالملفات */
      if (BASE.contentV && o.contentV !== BASE.contentV && BASE.photos.length) {
        var byFile = {};
        BASE.photos.forEach(function (p) { if (p.f) byFile[p.f] = p; });
        var merged = [];
        (o.photos ? normPhotos(o.photos) : []).forEach(function (p) {
          var src = p.f ? byFile[p.f] : null;
          if (src) { merged.push({ f: src.f, iv: src.iv, note: src.note || '', src: src.src || '' }); return; }
          var pending = (p.src && p.src.indexOf('data:') === 0) || p.pending || (p.enc && p.iv);
          if (pending) merged.push(p);   /* صورة اترفعت من اللوحة ولسه متنشرتش */
        });
        BASE.photos.forEach(function (p) {
          var has = merged.some(function (m) { return m.f === p.f; });
          if (!has) merged.push({ f: p.f, iv: p.iv, note: p.note || '', src: p.src || '' });
        });
        base.photos = merged;
      }
      return base;
    } catch (e) { return base; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(CFG)); }
    catch (e) { console.warn('storage full', e); }
  }
  if ((!CFG.songs || !CFG.songs.length) && CFG.song) CFG.songs = [{ f: CFG.song, title: '' }];
  if ((!CFG.voices || !CFG.voices.length) && CFG.voice) CFG.voices = [{ f: CFG.voice, title: 'فويس نوت' }];
  CFG.audio = (CFG.songs && CFG.songs.length) ? CFG.songs[0].f : (CFG.song || null);
  CFG.voice = (CFG.voices && CFG.voices.length) ? CFG.voices[0].f : (CFG.voice || null);
  CFG.date = CFG.birth;

  /* ── date selects ── */
  function fillSelects(dayEl, monEl, yearEl, yFrom, yTo) {
    if (!dayEl) return;
    dayEl.add(new Option('—', ''));
    monEl.add(new Option('—', ''));
    yearEl.add(new Option('—', ''));
    for (var d = 1; d <= 31; d++) dayEl.add(new Option(d, d));
    MONTHS.forEach(function (m, i) { monEl.add(new Option(m, i + 1)); });
    for (var y = yTo; y >= yFrom; y--) yearEl.add(new Option(y, y));
  }
  fillSelects($('#fDay'), $('#fMonth'), $('#fYear'), 1950, 2020);
  fillSelects($('#aDay'), $('#aMonth'), $('#aYear'), 1950, 2020);

  function setDateUI(sel, date) {
    if (!sel.day) return;
    if (!date) { sel.day.value = ''; sel.mon.value = ''; sel.year.value = ''; return; }
    sel.day.value = date.d; sel.mon.value = date.m; sel.year.value = date.y;
  }
  var lockSel = { day: $('#fDay'), mon: $('#fMonth'), year: $('#fYear') };
  var adminSel = { day: $('#aDay'), mon: $('#aMonth'), year: $('#aYear') };
  setDateUI(adminSel, CFG.date);

  /* ── lock ── */
  var lock = $('#lock'), main = $('#main'), errEl = $('#lockErr');

  function chipText(date) {
    if (!date) return 'التاريخ لسه مستخبي';
    return date.d + ' ' + MONTHS[date.m - 1] + ' ' + date.y;
  }
  (function () { var hl = $('#heroLine'); if (hl && CFG.hero) hl.textContent = CFG.hero; })();

  function unlock() {
    if (V && CFG.photos && CFG.photos.some(function (p) { return p && p.f; })) {
      V.ready().then(function () { layout(); paintStack(); paintAlbum(); });
    }
    lock.classList.add('is-open');
    main.setAttribute('aria-hidden', 'false');
    window.scrollTo(0, 0);
    setTimeout(function () { lock.style.display = 'none'; }, 900);
    revealAll();
  }

  var LOCK_HASH = '3122b487b4abef93db269e8267e1f6e63e25c0d749ac32c33b20b12490d263e4';

  function lockCodeOk(code) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(false);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tiyan-lock:' + code))
      .then(function (d) {
        var hx = Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        return hx === ((CFG.lock && CFG.lock.hash) || LOCK_HASH);
      })
      .catch(function () { return false; });
  }

  function tryUnlock() {
    var inp = $('#lockPass');
    var code = ((inp && inp.value) || '').trim();
    if (!code) {
      errEl.textContent = 'اكتبي كلمة السر الأول.';
      errEl.classList.add('show');
      return;
    }
    lockCodeOk(code).then(function (ok) {
      if (ok) {
        errEl.classList.remove('show');
        if (inp) inp.value = '';
        unlock();
      } else {
        errEl.textContent = 'كلمة السر غلط… جرّبي تاني.';
        errEl.classList.add('show');
        lock.classList.remove('shake');
        void lock.offsetWidth;
        lock.classList.add('shake');
        if (inp) { inp.value = ''; try { inp.focus(); } catch (e) {} }
      }
    });
  }

  $('#unlockBtn').addEventListener('click', tryUnlock);
  /* القفل ممكن يتشال من اللوحة — لو متشال الصفحة بتفتح لوحدها */
  if (CFG.lock && CFG.lock.on === false) { setTimeout(function () { try { unlock(); } catch (e) {} }, 0); }
  (function () {
    var inp = $('#lockPass');
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); } });
  })();

  /* ── hearts drag · 17 → TIYAN (3ASHIK) ── */
  var hrow = $('#hrow'), heartMe = $('#heartMe'), ecgPath = $('#ecgPath'), slHint = $('#slHint');
  var dragP = 0, dragDone = false, sActive = false, sStart = 0, sBase = 0, sSign = 1;

  function setDrag(p) {
    dragP = Math.max(0, Math.min(1, p));
    if (!hrow) return;
    var track = hrow.clientWidth - 48;
    heartMe.style.transform = 'translateX(' + (dragP * track) + 'px)';
    if (dragP < 0.02) {
      ecgPath.setAttribute('d', '');
      ecgPath.setAttribute('stroke-dasharray', '0 999');
      return;
    }
    var x1 = 40, x2 = 40 + dragP * (track + 8);
    var mid = (x1 + x2) / 2, span = Math.max(4, x2 - x1);
    ecgPath.setAttribute('d',
      'M' + x1 + ' 24 H' + (mid - span * 0.30) +
      ' l' + (span * 0.05) + ' 0 l' + (span * 0.04) + ' -13 l' + (span * 0.05) + ' 26 l' + (span * 0.05) + ' -18 l' + (span * 0.04) + ' 5 H' + (mid + span * 0.18) +
      ' l' + (span * 0.04) + ' 0 l' + (span * 0.04) + ' -11 l' + (span * 0.05) + ' 24 l' + (span * 0.05) + ' -17 l' + (span * 0.04) + ' 4 H' + x2);
    ecgPath.setAttribute('stroke-dasharray', (span * 2) + ' 999');
    if (dragP > 0.92) completeDrag();
  }

  function completeDrag() {
    if (dragDone) return;
    dragDone = true;
    setDrag(1);
    hrow.classList.add('is-done');
    if (slHint) { slHint.textContent = 'الرسالة الصوتية شغالة… اسمعيها للآخر'; slHint.classList.remove('is-done-line'); }
    setTimeout(openVoice, 700);
    /* كل الأقسام بتظهر مع السحب — مش مستنية الصوت خالص */
    try { revealEverything(); } catch (e) {}
  }

  function snapBack() {
    var from = dragP, t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / 340);
      setDrag(from * (1 - k * k));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  var herName = hrow ? hrow.querySelector('.h.her') : null;
  if (heartMe && hrow) {
    /* السحب من أي اسم: الاسمين يقربوا من بعض، ولو وصلوا بيكمّل */
    function startDrag(e) {
      if (dragDone) return;
      var fromHer = herName && (e.target === herName || herName.contains(e.target));
      sActive = true; sStart = e.clientX; sBase = dragP; sSign = fromHer ? -1 : 1;
      try { (e.currentTarget || heartMe).setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function moveDrag(e) {
      if (!sActive) return;
      var track = Math.max(60, hrow.clientWidth - 48);
      setDrag(sBase + (sSign * (e.clientX - sStart)) / track);
    }
    function endDrag() {
      if (!sActive) return; sActive = false;
      /* لو قربوا خالص بيكمّل، وإلا يرجعوا لبعض في مكانهم القريب */
      if (dragP > 0.6) completeDrag(); else snapBack();
    }
    heartMe.addEventListener('pointerdown', startDrag);
    if (herName) herName.addEventListener('pointerdown', startDrag);
    heartMe.addEventListener('pointermove', moveDrag);
    if (herName) herName.addEventListener('pointermove', moveDrag);
    heartMe.addEventListener('pointerup', endDrag);
    if (herName) herName.addEventListener('pointerup', endDrag);
    heartMe.addEventListener('pointercancel', endDrag);
    if (herName) herName.addEventListener('pointercancel', endDrag);
    heartMe.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setDrag(dragP + 0.15); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setDrag(dragP - 0.15); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); completeDrag(); }
    });
    setDrag(0);
  }

  /* ── voice note ── */
  var wave = $('#wave'), vPlay = $('#vPlay'), vTime = $('#vTime'),
      vBar = $('#vBar'), vEl = null, vPlaying = false, vDone = false, vDur = 0, voiceMode = false;

  (function buildWave() {
    if (!wave) return;
    for (var i = 0; i < 34; i++) {
      var b = document.createElement('i');
      b.style.height = (16 + Math.random() * 74).toFixed(0) + '%';
      b.style.animationDelay = (i * 0.045).toFixed(2) + 's';
      wave.appendChild(b);
    }
  })();

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  var PLAY_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="3.6" height="14"/><rect x="14" y="5" width="3.6" height="14"/></svg>';

  function paintVoice() {
    if (vPlaying) { vPlay.innerHTML = PAUSE_ICO; wave.classList.add('is-playing'); }
    else { vPlay.innerHTML = PLAY_ICO; wave.classList.remove('is-playing'); }
  }

  function openVoice() {
    var vIn = $('#voiceIn');
    if (vIn && vIn.hidden) { vIn.hidden = false; vIn.classList.add('step-in'); }
    initVoice();
    var k = $('#hrow');
    if (k) k.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function initVoice() {
    if (vEl) return;
    if (!CFG.voice) {
      $('#voiceEmpty').hidden = false;
      $('#voiceSub').textContent = 'الفويس نوت لسه مكانه فاضي… كمّلي لحد الصور.';
      vPlay.disabled = true;
      vPlay.style.opacity = '.45';
      return;
    }
    /* نفس عنصر الصوت اللي اتفتح بلمسة المستخدم — الأغاني بتكمل عليه */
    vEl = audioEl || new Audio();
    voiceMode = true;
    vEl.preload = 'auto';
    try { if (vEl.getAttribute('src') !== absUrl(CFG.voice)) { vEl.src = absUrl(CFG.voice); vEl.load(); } } catch (e) {}
    vEl.addEventListener('loadedmetadata', function () { if (!voiceMode) return; vDur = vEl.duration || 0; vTime.textContent = fmt(vDur); });
    vEl.addEventListener('timeupdate', function () {
      if (!voiceMode) return;
      var d = vEl.duration || vDur || 1;
      vBar.style.width = Math.min(100, (vEl.currentTime / d) * 100).toFixed(1) + '%';
      vTime.textContent = fmt(vEl.currentTime);
    });
    vEl.addEventListener('ended', function () { if (voiceMode) finishVoice(); });
    /* لو الصوت مش راضي يحمّل، الصفحة تكمّل عادي — الزرار لازم يظهر */
    vEl.addEventListener('error', function () {
      var cur = vEl.getAttribute('src') || '';
      if (/\.m4a(\?|$)/i.test(cur) && !vEl.__triedMp3) {
        vEl.__triedMp3 = true;
        vEl.src = altAudio(cur);
        try { vEl.load(); } catch (e) {}
        playVoice();
        return;
      }
      finishVoice();
    });
    vEl.addEventListener('stalled', function () { setTimeout(function () { if (!vPlaying) finishVoice(); }, 4000); });
    setTimeout(function () { if (!vPlaying && (!vEl || vEl.readyState === 0)) finishVoice(); }, 5000);
    vEl.addEventListener('pause', function () { if (!voiceMode) return; vPlaying = false; paintVoice(); });
    vEl.addEventListener('play', function () { if (!voiceMode) return; vPlaying = true; paintVoice(); });
    playVoice();
    voiceWatch();
  }

  /* حرس الفويس نوت: مش مستنيين أي إيفنت من عنصر الصوت — بنقيس الوقت بنفسنا */
  function voiceWatch() {
    var t0 = Date.now(), lastT = 0, lastMove = Date.now();
    var iv = setInterval(function () {
      if (vDone) { clearInterval(iv); return; }
      var el = vEl;
      if (!el) { if (Date.now() - t0 > 6000) { clearInterval(iv); finishVoice(); } return; }
      var d = (el.duration && isFinite(el.duration)) ? el.duration : (vDur || 0);
      var t = el.currentTime || 0;
      if (el.ended || (d && t >= d - 0.25)) { clearInterval(iv); finishVoice(); return; }
      if (t > lastT + 0.05) { lastT = t; lastMove = Date.now(); }
      /* واقف مش بيتقدّم وهو المفروض شغّال */
      if (vPlaying && Date.now() - lastMove > 3500) { clearInterval(iv); finishVoice(); return; }
      /* سقف أمان: عمر الفويس + ١٢ ثانية، وبعدها الصفحة تكمّل لوحدها */
      var cap = (d ? d * 1000 : 30000) + 12000;
      if (Date.now() - t0 > cap) { clearInterval(iv); finishVoice(); return; }
    }, 700);
  }

  function playVoice() {
    if (!vEl) return;
    var pr = vEl.play();
    if (pr && pr.catch) pr.catch(function () {
      var fire = function () {
        ['pointerdown', 'touchstart', 'keydown'].forEach(function (e) {
          window.removeEventListener(e, fire, true);
        });
        vEl.play().catch(function () {});
      };
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (e) {
        window.addEventListener(e, fire, { capture: true, passive: true });
      });
    });
  }

  vPlay.addEventListener('click', function () {
    if (!vEl) return;
    if (vEl.paused) playVoice(); else vEl.pause();
  });

  function finishVoice() {
    if (vDone) return;
    vDone = true;
    if (vEl) vEl.pause();
    wave.classList.remove('is-playing');
    vBar.style.width = '100%';
    if (slHint) { slHint.textContent = ''; slHint.classList.remove('is-done-line'); }
    try { revealEverything(); } catch (e) {}
    /* الأغنية تبدأ لوحدها بعد الفويس نوت — من غير ما تدوسي حاجة */
    try { startMusic(); } catch (e) {}
    /* لو الصوت فشل بجد (المتصفح رفض يشغّل لوحده) بنوري مشغّل المتصفح — مفيش زرار تاني */
    setTimeout(function () {
      var playing = !!(audioEl && !audioEl.paused && !audioEl.ended);
      if (!playing && musicWanted) {
        try { syncMusicUI(); } catch (e) {}
        try { showAudioFallback(); } catch (e) {}
      }
    }, 2600);
    setTimeout(function () { var k = $('#hrow'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250);
  }

  /* كل الأقسام بعد الفويس تظهر مهما حصل للصوت — الصور والعداد والكلام مش مربوطين بالصوت */
  function revealEverything() {
    var ids = ['#sDots', '#sNewYear', '#sGrid', '#sWish', '#sLetter'];
    ids.forEach(function (sel) {
      var el = $(sel);
      if (el && el.hidden) { el.hidden = false; el.classList.add('step-in'); }
    });
    try { if (albumEl && !albumEl.children.length) paintAlbum(); } catch (e) {}
    if (musicBtn) { musicBtn.hidden = false; }
    var f = $('.foot');
    if (f && f.hidden) { f.hidden = false; f.classList.add('step-in'); }
    revealTail();
  }

  function revealShots() {
    var al = $('#sAlbum');
    var wasHidden = !!(al && al.hidden);
    if (wasHidden) { al.hidden = false; al.classList.add('step-in'); }
    if (wasHidden) setTimeout(function () {
      if (al) al.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }

  function revealTail() {
    ['#sWish', '#sLetter', '.foot'].forEach(function (sel) {
      var el = $(sel);
      if (el && el.hidden) { el.hidden = false; el.classList.add('step-in'); }
    });
  }

  var swiped = false;
  function showSwipeHint() {
    var h = $('#swipeHint');
    if (!h || swiped) return;
    h.hidden = false;
    setTimeout(function () { if (h) h.classList.add('is-off'); }, 5200);
  }
  function hideSwipeHint() {
    var h = $('#swipeHint');
    if (!h) return;
    swiped = true;
    h.classList.add('is-off');
    setTimeout(function () { h.hidden = true; }, 500);
  }
  function openPhotos() {
    var al = $('#sAlbum');
    if (!al) return;
    al.hidden = false;
    al.classList.add('step-in', 'is-fs');
    document.body.classList.add('no-scroll');
    try { layout(); paintStack(); } catch (e) {}
    window.scrollTo(0, 0);
    showSwipeHint();
  }

  /* ── reveal on scroll ── */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.16 }) : null;
  function revealAll() {
    $$('.rv').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  }

  /* كل الأقسام ظاهرة من أول ما القفل يتفتح — السلايدر بقى للرسالة الصوتية بس */
  function showAll() {
    ['#sAlbum', '#sWish', '#sLetter', '.foot'].forEach(function (sel) {
      var el = $(sel);
      if (el && el.hidden) { el.hidden = false; el.classList.add('step-in'); }
    });
  }

  /* ── wish box ── */
  var WKEY = 'tiyan.wishes.v2';
  function wishes() { try { return JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch (e) { return []; } }
  function paintWishes() {
    var list = $('#wishList'), ws = wishes();
    list.innerHTML = '';
    if (!ws.length) {
      var li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'لسه مفيش أمنيات مكتوبة.';
      list.appendChild(li);
    } else {
      ws.slice().reverse().forEach(function (w) {
        var li = document.createElement('li');
        li.textContent = w.t;
        list.appendChild(li);
      });
    }
    list.hidden = false;
  }
  $('#writeWish').addEventListener('click', function () {
    $('#wishBox').hidden = false;
    $('#wishText').focus();
  });
  $('#readWish').addEventListener('click', function () {
    if (!$('#wishList').hidden) { $('#wishList').hidden = true; return; }
    paintWishes();
  });
  function postWish(t) {
    if (!CFG.endpoint) return;
    try {
      fetch(CFG.endpoint, {
        method: 'POST', cache: 'no-store', redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'wish', text: 'أمنية: ' + t, ts: new Date().toISOString(), page: location.href })
      }).catch(function () {});
    } catch (e) {}
  }
  $('#saveWish').addEventListener('click', function () {
    var t = $('#wishText').value.trim();
    if (!t) return;
    var ws = wishes(); ws.push({ t: t, at: Date.now() });
    try { localStorage.setItem(WKEY, JSON.stringify(ws.slice(-40))); } catch (e) {}
    postWish(t);
    $('#wishText').value = '';
    $('#wishBox').hidden = true;
    paintWishes();
  });

  /* ── photos · fullscreen stack ── */
  var stack = $('#stack'), mdots = $('#mdots'), active = 0, LIST = [];
  var stackImgs = [], V = window.TIYAN_VAULT;

  /* صورة واحدة بتتفك عند الحاجة — objectURL بيتشال بعد ما تخرج من الشاشة */
  function warmStack(i) {
    var im = stackImgs[i], item = LIST[i];
    if (!im || !item || !item.f || im.dataset.on === '1' || !V) return;
    V.src(item, 's:' + (item.f || item.enc || i)).then(function (u) {
      if (!u) return;
      im.src = u; im.dataset.on = '1'; im.classList.remove('is-enc');
    });
  }
  function coolStack(i) {
    var im = stackImgs[i];
    if (!im || !im.dataset.on) return;
    im.removeAttribute('src'); im.dataset.on = '';
    im.classList.add('is-enc');
    if (V) V.release('s' + i);
  }

  function paintStack() {
    if (!stack) return;
    LIST = CFG.photos.length ? CFG.photos : [];
    stack.innerHTML = '';
    mdots.innerHTML = '';
    stackImgs = [];
    LIST.forEach(function (item, i) {
      var card = document.createElement('div');
      card.className = 'ph';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'صورة ' + (i + 1) + ' — دوسي تتقلب');

      var inner = document.createElement('div'); inner.className = 'ph-in';
      var front = document.createElement('div'); front.className = 'face front';
      if (item && (item.src || item.f)) {
        var im = document.createElement('img');
        im.alt = ''; im.decoding = 'async';
        if (item.src) im.src = item.src;
        else im.classList.add('is-enc');
        front.appendChild(im);
        stackImgs[i] = im;
      }
      var note = (item && item.note) ? String(item.note).trim() : '';
      inner.appendChild(front);
      if (note) {
        var back = document.createElement('div'); back.className = 'face back';
        back.innerHTML = '<span class="bk-mark">✦</span><p class="bk-txt">' + note.replace(/</g, '&lt;') + '</p>';
        var hint = document.createElement('span'); hint.className = 'flip-hint';
        hint.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 0 1 14-2M20 15A8 8 0 0 1 6 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        inner.appendChild(back);
        card.appendChild(hint);
        card.addEventListener('click', function () {
          if (card.dataset.moved === '1') { card.dataset.moved = '0'; return; }
          card.classList.toggle('is-flipped');
        });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
        });
      } else {
        card.removeAttribute('role'); card.removeAttribute('tabindex');
        card.setAttribute('aria-label', 'صورة ' + (i + 1));
      }
      card.appendChild(inner);
      stack.appendChild(card);

      var d = document.createElement('i');
      mdots.appendChild(d);
    });
    layout();
  }

  function layout() {
    if (!stack) return;
    var cards = $$('.ph', stack);
    cards.forEach(function (el, i) {
      var d = i - active;
      var ad = Math.abs(d);
      el.style.zIndex = String(50 - ad);
      el.style.opacity = ad > 2 ? '0' : '1';
      el.style.pointerEvents = d === 0 ? 'auto' : 'none';
      el.style.transform = d === 0
        ? 'translate3d(0,0,0) scale(1)'
        : 'translate3d(0,' + (d < 0 ? -14 : 14) + 'px,0) scale(' + (1 - Math.min(ad, 3) * 0.045) + ')';
      if (d !== 0) el.classList.remove('is-flipped');
      if (ad <= 1) warmStack(i); else if (ad > 2) coolStack(i);
    });
    $$('i', mdots).forEach(function (dot, i) { dot.classList.toggle('on', i === active); });
  }

  function outTransition() {
    var sec = $('#sAlbum');
    if (!sec || sec.classList.contains('is-out')) return;
    sec.classList.add('is-out');
    $$('.ph', stack).forEach(function (el, i) {
      el.style.transform = 'translate3d(0,' + (-70 - i * 4) + 'px,0) scale(.52)';
      el.style.opacity = '0';
    });
    setTimeout(function () {
      paintAlbum();
      sec.classList.remove('is-fs');
      document.body.classList.remove('no-scroll');
      var gr = $('#sGrid');
      if (gr && gr.hidden) { gr.hidden = false; gr.classList.add('step-in'); }
      var dt = $('#sDots');
      if (dt && dt.hidden) { dt.hidden = false; dt.classList.add('step-in'); }
      var cd = $('#sNewYear');
      if (cd && cd.hidden) { cd.hidden = false; cd.classList.add('step-in'); }
      revealTail();
      sec.style.display = 'none';
      var target = dt || cd || gr;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 560);
  }

  function go(d) {
    if (!LIST.length) return;
    hideSwipeHint();
    var next = active + d;
    if (next > LIST.length - 1) { outTransition(); return; }
    if (next < 0) return;
    active = next;
    layout();
  }
  var mNextEl = $('#mnext'), mPrevEl = $('#mprev');
  if (mNextEl) mNextEl.addEventListener('click', function () { go(1); });
  if (mPrevEl) mPrevEl.addEventListener('click', function () { go(-1); });

  (function swipe() {
    if (!stack) return;
    var sx = 0, sy = 0, on = false;
    stack.addEventListener('pointerdown', function (e) {
      on = true; sx = e.clientX; sy = e.clientY;
    });
    stack.addEventListener('pointerup', function (e) {
      if (!on) return; on = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      /* سحب أفقي = تنقّل بين الصور (القلب بالدوسة بس) */
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        var cards = $$('.ph', stack);
        if (cards[active]) cards[active].dataset.moved = '1';
        go(dx < 0 ? 1 : -1);
      }
    });
  })();

  paintStack();

  /* ── album grid (كل الصور بعد آخر صورة) ── */
  var albumEl = $('#album');
  var gridIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var im = e.target, i = im.dataset.gi, item = LIST[+i];
      if (!im || !item) return;
      if (e.isIntersecting) {
        if (im.dataset.on === '1' || !V) return;
        V.src(item, 'g' + i).then(function (u) {
          if (!u) return;
          im.src = u; im.dataset.on = '1'; im.classList.remove('is-enc');
        });
      }
      /* مش بنمسح الصور اللي اتحمّلت — تفضل ظاهرة زي ما هي */
    });
  }, { rootMargin: '900px 0px' }) : null;

  function watchGrid(im, item, i) {
    im.dataset.gi = i;
    if (gridIO) gridIO.observe(im);
    else if (V) V.src(item, 'g' + i).then(function (u) { if (u) { im.src = u; im.classList.remove('is-enc'); } });
  }

  function paintAlbum() {
    if (!albumEl) return;
    albumEl.innerHTML = '';
    LIST.forEach(function (item, i) {
      var card = document.createElement('div');
      card.className = 'ph';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'صورة ' + (i + 1) + ' — دوسي أو اسحبي تتقلب');

      var inner = document.createElement('div'); inner.className = 'ph-in';
      var front = document.createElement('div'); front.className = 'face front';
      if (item && (item.src || item.f)) {
        var im = document.createElement('img');
        im.alt = ''; im.decoding = 'async';
        if (item.src) im.src = item.src;
        else { im.classList.add('is-enc'); watchGrid(im, item, i); }
        front.appendChild(im);
      }
      var note = (item && item.note) ? String(item.note).trim() : '';
      inner.appendChild(front);
      if (note) {
        var back = document.createElement('div'); back.className = 'face back';
        back.innerHTML = '<span class="bk-mark">✦</span><p class="bk-txt">' + note.replace(/</g, '&lt;') + '</p>';
        var hint = document.createElement('span'); hint.className = 'flip-hint';
        hint.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 0 1 14-2M20 15A8 8 0 0 1 6 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        inner.appendChild(back);
        card.appendChild(hint);
        function toggle() { card.classList.toggle('is-flipped'); }
        card.addEventListener('click', function () {
          if (card.dataset.moved === '1') { card.dataset.moved = '0'; return; }
          toggle();
        });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
      } else {
        card.removeAttribute('role'); card.removeAttribute('tabindex');
        card.setAttribute('aria-label', 'صورة ' + (i + 1));
      }
      card.appendChild(inner);

      albumEl.appendChild(card);
    });
  }

  /* ── days counter (من تاريخ الميلاد) ── */
  var sinceSec = $('#sSince');
  function paintSince() {
    if (!sinceSec) return;
    var b = CFG.birth;
    if (!b || !b.y) return;
    var d0 = new Date(b.y, b.m - 1, b.d, 0, 0, 0);
    var pill = $('#sincePill');
    if (pill) pill.textContent = b.d + ' ' + MONTHS[b.m - 1] + ' ' + b.y;
    function set(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
    function tick() {
      var now = new Date();
      var days = Math.floor(Math.max(0, now - d0) / 86400000);
      var bd = $('#bigDays');
      if (bd) bd.textContent = String(days);
      var y = now.getFullYear() - d0.getFullYear();
      var m = now.getMonth() - d0.getMonth();
      var d = now.getDate() - d0.getDate();
      var h = now.getHours() - d0.getHours();
      var i = now.getMinutes() - d0.getMinutes();
      var s2 = now.getSeconds() - d0.getSeconds();
      if (s2 < 0) { s2 += 60; i--; }
      if (i < 0) { i += 60; h--; }
      if (h < 0) { h += 24; d--; }
      if (d < 0) { d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); m--; }
      if (m < 0) { m += 12; y--; }
      set('c-y', y); set('c-m', m); set('c-d', d);
      set('c-h', h); set('c-i', i); set('c-s', s2);
    }
    tick();
    setInterval(tick, 1000);
  }
  paintSince();

  /* ── reply ── */
  (function () {
    var btn = $('#sendReply');
    if (!btn) return;
    var box = $('#replyText'), noteEl = $('#replyNote');
    var waLink = $('#waReply');
    if (waLink) waLink.href = 'https://wa.me/' + CFG.whatsapp;

    function say(msg, bad) {
      if (!noteEl) return;
      noteEl.hidden = false;
      noteEl.textContent = msg;
      noteEl.style.color = bad ? '#E9A6A6' : '';
    }

    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      var t = (box && box.value || '').trim();
      if (!t) { say('اكتبي حاجة الأول.', true); return; }
      if (!CFG.endpoint) { say('الإرسال مش متظبط دلوقتي. جرّبي تبعتيها على واتساب من اللينك تحت.', true); return; }

      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'بيتبعت…';
      say('بيتبعت…');

      function finish(ok, why) {
        btn.disabled = false; btn.textContent = label;
        if (ok) { say('وصل ✓ شكرًا ليكي.'); if (box) box.value = ''; }
        else { say('مقدرتش أبعت دلوقتي' + (why ? ' (' + why + ')' : '') + '. جرّبي تاني، أو ابعتيها على واتساب.', true); }
      }

      var ctl = (typeof AbortController === 'function') ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      var opts = {
        method: 'POST', cache: 'no-store', redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'reply', text: t, ts: new Date().toISOString(), page: location.href })
      };
      if (ctl) opts.signal = ctl.signal;

      Promise.resolve()
        .then(function () { return fetch(CFG.endpoint, opts); })
        .then(function (r) { return r.text().then(function (txt) { return { ok: r.ok, txt: txt }; }); })
        .then(function (res) {
          clearTimeout(timer);
          var good = false;
          try { var d = JSON.parse(res.txt); good = !!(d && (d.ok === true || d.status === 'ok' || d.result === 'ok')); }
          catch (e) { good = res.ok; }
          finish(good, good ? '' : 'رد غير متوقع');
        })
        .catch(function (err) {
          clearTimeout(timer);
          finish(false, err && err.name === 'AbortError' ? 'الشبكة بطيئة' : 'الشبكة');
        });
    });
  })();

  /* ── رد بالصوت أو الفيديو ── */
  (function () {
    var recBtn = $('#recAudio'), vidIn = $('#vidPick'),
        state = $('#recState'), prev = $('#recPreview'), note = $('#replyNote');
    if (!recBtn) return;
    var rec = null, chunks = [], timer = null, blob = null, kind = 'audio', name = '', MAX_S = 60;

    function say(msg, bad) {
      if (!note) return;
      note.hidden = false; note.textContent = msg;
      note.style.color = bad ? '#E9A6A6' : '';
    }
    function setState(msg) {
      if (!state) return;
      if (!msg) { state.hidden = true; state.textContent = ''; return; }
      state.hidden = false; state.textContent = msg;
    }
    function clearPreview() {
      if (prev) { prev.hidden = true; prev.innerHTML = ''; }
      blob = null; name = '';
    }
    function showPreview(b, k, nm) {
      blob = b; kind = k; name = nm;
      if (!prev) return;
      prev.hidden = false;
      prev.innerHTML = '';
      var el = document.createElement(k === 'video' ? 'video' : 'audio');
      el.controls = true;
      el.src = URL.createObjectURL(b);
      var send = document.createElement('button');
      send.type = 'button'; send.className = 'btn btn-primary btn-sm'; send.textContent = 'ابعتي التسجيل';
      send.addEventListener('click', function () { sendMedia(send); });
      var cancel = document.createElement('button');
      cancel.type = 'button'; cancel.className = 'btn btn-ghost btn-sm'; cancel.textContent = 'امسحي';
      cancel.addEventListener('click', function () { clearPreview(); setState(''); });
      prev.appendChild(el); prev.appendChild(send); prev.appendChild(cancel);
    }
    function b64(b) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res(String(fr.result).split(',')[1] || ''); };
        fr.onerror = rej;
        fr.readAsDataURL(b);
      });
    }
    /* الملف بيترفع على مستضيف عام وبيتحفظ اللينك في الرد نفسه */
    var HOST_SMALL = 'https://envs.sh';
    function randHex(n) {
      var a = new Uint8Array(n);
      (window.crypto || window.msCrypto).getRandomValues(a);
      return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }
    function uploadMedia(b, fn) {
      var fd = new FormData();
      fd.append('file', b, fn);
      return fetch(HOST_SMALL, { method: 'POST', body: fd })
        .then(function (r) { if (!r.ok) throw new Error('up ' + r.status); return r.text(); })
        .then(function (t) {
          t = String(t || '').trim();
          if (!/^https?:\/\//.test(t)) throw new Error('no url');
          return t;
        });
    }
    function sendMedia(btn) {
      if (!blob) return;
      if (!CFG.endpoint) { say('الإرسال مش متظبط دلوقتي.', true); return; }
      btn.disabled = true; btn.textContent = 'بيتبعت…';
      var fn = name || (kind + '-' + Date.now() + (kind === 'video' ? '.mp4' : '.webm'));
      uploadMedia(blob, fn)
        .then(function (url) {
          url = String(url || '').trim();
          if (!/^https?:\/\//.test(url)) throw new Error('no url');
          var meta = { u: url, k: kind, m: blob.type || (kind === 'video' ? 'video/mp4' : 'audio/webm'), n: fn, s: blob.size };
          return fetch(CFG.endpoint, {
            method: 'POST', cache: 'no-store', redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'reply', text: '[[media]]' + JSON.stringify(meta), ts: new Date().toISOString(), page: location.href })
          });
        })
        .then(function (r) { return r.text(); })
        .then(function (txt) {
          var ok = false;
          try { var d = JSON.parse(txt); ok = !!(d && d.ok === true); } catch (e) { ok = false; }
          if (ok) { say('وصل ✓ شكرًا ليكي.'); clearPreview(); setState(''); }
          else { say('التسجيل مش عارف يوصل دلوقتي — جرّبي تبعيها على واتساب.', true); }
          btn.disabled = false; btn.textContent = 'ابعتي التسجيل';
        })
        .catch(function () {
          say('مقدرتش أرفع التسجيل دلوقتي. جرّبي تاني، أو ابعتيها على واتساب.', true);
          btn.disabled = false; btn.textContent = 'ابعتي التسجيل';
        });
    }

    recBtn.addEventListener('click', function () {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        say('التسجيل مش مدعوم على المتصفح ده — ابعتي فيديو أو على واتساب.', true); return;
      }
      clearPreview();
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var opts = { audioBitsPerSecond: 24000 };
        try { rec = new MediaRecorder(stream, opts); } catch (e) { rec = new MediaRecorder(stream); }
        chunks = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          recBtn.textContent = 'سجّلي صوتك';
          clearInterval(timer); setState('');
          var b = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          if (b.size) showPreview(b, 'audio', 'voice-' + Date.now() + '.webm');
        };
        rec.start();
        recBtn.textContent = 'وقفي التسجيل';
        var t0 = Date.now();
        setState('بسجّل… 0:00');
        timer = setInterval(function () {
          var s = Math.floor((Date.now() - t0) / 1000);
          setState('بسجّل… ' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2));
          if (s >= MAX_S) { rec.stop(); }
        }, 250);
      }).catch(function () {
        say('مش قادر أوصل للمايك — اسمحي للتسجيل من إعدادات المتصفح.', true);
      });
    });

    if (vidIn) vidIn.addEventListener('change', function () {
      var f = vidIn.files && vidIn.files[0];
      if (!f) return;
      if (f.size > 1700000) { say('الفيديو كبير — ابعتيه أقصر من ٣٠ ثانية أو بجودة أقل.', true); vidIn.value = ''; return; }
      clearPreview();
      showPreview(f, 'video', f.name || ('video-' + Date.now() + '.mp4'));
      setState('');
    });
  })();

  /* ── envelope + letter typing ── */
  var envOv = $('#envOv'), envCard = $('#envCard'), envOpened = false;
  var typed = false, letterFilled = false;

  function typeLetter() {
    if (typed) return; typed = true;
    var el = $('#letterText');
    if (!el) return;
    var full = (CFG.msg || []).join('\n');
    var per = 32;                            /* حرف حرف — بطيء وهادي زي اللي بيكتب بإيده */
    var i = 0, acc = '';
    el.textContent = '';
    function step() {
      if (letterFilled) return;
      if (i >= full.length) { envOv.classList.add('signed'); return; }
      var ch = full.charAt(i++);
      acc += ch;
      el.textContent = acc;
      var wait = per + Math.random() * 6;
      if (ch === '\n') wait += (i < full.length && full.charAt(i) === '\n') ? 480 : 220;
      setTimeout(step, wait);
    }
    step();
  }

  function openEnv() {
    if (!envOv || envOpened) return;
    envOpened = true;
    envOv.classList.add('show');
    envOv.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { envOv.classList.add('stage'); }, 450);
    setTimeout(function () { envOv.classList.add('opened'); typeLetter(); }, 1050);
  }
  function closeEnv() {
    if (!envOv) return;
    envOv.classList.remove('opened', 'stage', 'show', 'signed');
    envOv.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    envOpened = false;
  }
  if (envCard) {
    envCard.addEventListener('click', openEnv);
    envCard.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnv(); }
    });
  }
  var oe = $('#openEnv');
  if (oe) oe.addEventListener('click', function (e) { e.stopPropagation(); openEnv(); });
  var ec = $('#envClose');
  if (ec) ec.addEventListener('click', closeEnv);

  /* ── hearts canvas ── */
  (function hearts() {
    var cv = $('#hearts'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var ps = [];
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function make(init) {
      return {
        x: Math.random() * W,
        y: init ? Math.random() * H : H + 20,
        s: 5 + Math.random() * 9,
        v: 0.16 + Math.random() * 0.4,
        a: 0.10 + Math.random() * 0.30,
        ph: Math.random() * Math.PI * 2,
        sw: 0.4 + Math.random() * 0.9,
        hue: Math.random() < 0.4 ? '255,120,140' : '255,190,120'
      };
    }
    function heart(x, y, s, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 16, s / 16);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(0, 1, -3, -2, -6, -2);
      ctx.bezierCurveTo(-11, -2, -11, 5, -11, 5);
      ctx.bezierCurveTo(-11, 9, -6, 13, 0, 17);
      ctx.bezierCurveTo(6, 13, 11, 9, 11, 5);
      ctx.bezierCurveTo(11, 5, 11, -2, 6, -2);
      ctx.bezierCurveTo(3, -2, 0, 1, 0, 4);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    var last = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      if (t - last < 33) return;   /* ~30fps بدل 60 */
      last = t;
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.y -= p.v;
        p.x += Math.sin(t / 2200 + p.ph) * p.sw * 0.35;
        if (p.y < -30) Object.assign(p, make(false));
        ctx.fillStyle = 'rgba(' + p.hue + ',' + p.a + ')';
        heart(p.x, p.y, p.s, Math.sin(t / 2600 + p.ph) * 0.16);
      });
    }
    size();
    for (var i = 0; i < 10; i++) ps.push(make(true));
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
  })();

  /* ── music ── */
  var musicBtn = $('#musicBtn'), actx = null, padOn = false, audioEl = null, musicWanted = false;
  function pad() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    var master = actx.createGain(); master.gain.value = 0; master.connect(actx.destination);
    var freqs = [110, 164.81, 220, 329.63];
    var oscs = freqs.map(function (f, i) {
      var o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
      o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.value = 0.055 / (i * 0.55 + 1);
      lfo.frequency.value = 0.06 + i * 0.03; lg.gain.value = 0.02;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.connect(g); g.connect(master); o.start();
      return o;
    });
    return { master: master, oscs: oscs };
  }
  var padNode = null;
  var songList = [], songIdx = 0;
  function songsNow() {
    if (CFG.songs && CFG.songs.length) return CFG.songs;
    return CFG.audio ? [{ f: CFG.audio }] : [];
  }
  function playSong() {
    songList = songsNow();
    if (!songList.length) return false;
    if (songIdx >= songList.length) songIdx = 0;
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'auto';
      audioEl.setAttribute('playsinline', '');
      audioEl.addEventListener('ended', function () {
        if (voiceMode) return;
        songIdx = (songIdx + 1) % songList.length;
        audioEl.__triedMp3 = false;
        audioEl.src = absUrl(songList[songIdx].f);
        audioEl.play().catch(function () {});
      });
    }
    voiceMode = false;
    var want = absUrl(songList[songIdx].f);
    if (audioEl.getAttribute('src') !== want) { audioEl.__triedMp3 = false; audioEl.src = want; try { audioEl.load(); } catch (e) {} }
    audioEl.play().catch(function () {});
    return true;
  }
  /* الزرار بيعكس حالة الصوت الحقيقية — مش حالة متخزنة */
  var IN_APP = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|TikTok|musical_ly|Line\/|Twitter/i.test(navigator.userAgent || '');
  /* المسار المطلق — جوه متصفح التطبيقات المسار النسبي ساعات بيتحل غلط */
  var BUILD = 'v20261231jp';
  function absUrl(u) {
    var out;
    try { out = new URL(u, location.href).href; } catch (e) { out = u; }
    /* بصمة النسخة على ملفات الصوت — عشان الويب فيو ما يفضلش يقرأ نسخة قديمة */
    if (/\/audio\//.test(out) && out.indexOf('?') < 0) out += '?v=' + BUILD;
    return out;
  }
  /* النسخة الاحتياطية mp3 — لو الآيفون رفض m4a */
  function altAudio(u) { return /\.m4a(\?|$)/i.test(u) ? u.replace(/\.m4a(\?|$)/i, '.mp3') : u; }
  function syncMusicUI() {
    var on = !voiceMode && !!(audioEl && !audioEl.paused);
    var fb = $('#audioFallback');
    if (on && fb && fb.__auto && !fb.hidden) { fb.hidden = true; }
    if (on) {
      musicBtn.classList.add('is-on');
      musicBtn.setAttribute('aria-pressed', 'true');
      musicBtn.hidden = false;
    } else {
      musicBtn.classList.remove('is-on');
      musicBtn.setAttribute('aria-pressed', 'false');
    }
  }
  function hookAudio(a) {
    if (!a || a.__hooked) return;
    a.__hooked = true;
    if (a === audioEl) {
      a.addEventListener('error', function () {
        var cur = a.getAttribute('src') || '';
        if (/\.m4a(\?|$)/i.test(cur) && !a.__triedMp3) {
          a.__triedMp3 = true;
          a.src = altAudio(cur);
          try { a.load(); } catch (e) {}
          a.play().catch(function () {});
        }
      });
    }
    ['play', 'playing', 'pause', 'ended', 'stalled', 'error'].forEach(function (ev) {
      a.addEventListener(ev, function () {
        setTimeout(syncMusicUI, 0);
        /* الأغنية نفسها لو وقعت بعد ما بدأت: نوريه مشغّل المتصفح */
        if (a === audioEl && (ev === 'error' || ev === 'stalled')) {
          setTimeout(function () {
            var voiceBusy = !!(vEl && !vEl.paused && !vEl.ended);
            if (musicWanted && audioEl && audioEl.paused && !voiceBusy) { try { showAudioFallback(); } catch (e) {} }
          }, 2600);
        }
      });
    });
  }

  /* نحضّر عنصر الصوت من أول ما الصفحة تفتح — الآيفون بيرفض play() على عنصر اتظبط src بتاعه متأخر */
  function initAudio() {
    songList = songsNow();
    if (!songList.length) return;
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'auto';
      audioEl.setAttribute('playsinline', '');
      audioEl.addEventListener('ended', function () {
        if (voiceMode) return;
        songIdx = (songIdx + 1) % songList.length;
        audioEl.__triedMp3 = false;
        audioEl.src = absUrl(songList[songIdx].f);
        audioEl.play().catch(function () {});
      });
    }
    hookAudio(audioEl);
    if (!audioEl.getAttribute('src')) audioEl.src = absUrl(songList[0].f);
    try { audioEl.load(); } catch (e) {}
  }
  initAudio();

  /* أول لمسة من المستخدم بتحضّر عنصر الأغنية — كده التشغيل التلقائي بعد الفويس مسموح */
  var audioBlessed = false;
  function blessAudio() {
    if (audioBlessed || !audioEl) return;
    audioBlessed = true;
    try {
      audioEl.muted = true;
      var off = function () { try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) {} audioEl.muted = false; };
      var p = audioEl.play();
      if (p && p.then) p.then(off).catch(function () { audioEl.muted = false; });
      else off();
    } catch (e) { try { audioEl.muted = false; } catch (e2) {} }
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function once() {
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (e2) { window.removeEventListener(e2, once, true); });
      blessAudio();
    }, { capture: true, passive: true });
  });

  /* لو المتصفح رفض يشغّل الصوت، بنوريه زرار الصوت بتاع المتصفح نفسه */
  function showAudioFallback() {
    var box = $('#audioFallback');
    if (!box) return;
    if (box.firstChild) { box.hidden = false; return; }
    var list = songsNow();
    var src = (list[songIdx] || list[0] || {}).f || '';
    if (!src) return;
    var a = document.createElement('audio');
    a.controls = true; a.preload = 'auto'; a.setAttribute('playsinline', '');
    var s1 = document.createElement('source');
    s1.src = absUrl(src); s1.type = /\.m4a(\?|$)/i.test(src) ? 'audio/mp4' : 'audio/mpeg';
    a.appendChild(s1);
    if (/\.m4a(\?|$)/i.test(src)) {
      var s2 = document.createElement('source');
      s2.src = absUrl(altAudio(src)); s2.type = 'audio/mpeg';
      a.appendChild(s2);
    }
    a.addEventListener('error', function () {
      var cur = a.getAttribute('src') || '';
      if (/\.m4a(\?|$)/i.test(cur) && !a.__triedMp3) {
        a.__triedMp3 = true;
        a.src = altAudio(cur);
        try { a.load(); } catch (e) {}
        return;
      }
      if (box.querySelector('.audio-open')) return;
      var l = document.createElement('a');
      l.className = 'btn btn-ghost btn-sm audio-open';
      l.href = absUrl(src);
      l.target = '_blank'; l.rel = 'noopener';
      l.textContent = 'افتحي الأغنية';
      box.appendChild(l);
    });
    a.addEventListener('play', function () {
      musicBtn.classList.add('is-on');
      musicBtn.setAttribute('aria-pressed', 'true');
      musicBtn.hidden = false;
    });
    a.addEventListener('pause', function () {
      musicBtn.classList.remove('is-on');
      musicBtn.setAttribute('aria-pressed', 'false');
    });
    hookAudio(a);
    box.appendChild(a);
    box.__auto = true;
    box.hidden = false;
  }

  function startMusic() {
    if (vEl && !vEl.paused) vEl.pause();
    musicWanted = true;
    musicBtn.hidden = false;
    if (playSong()) {
      /* الأغاني بتشتغل بالترتيب، وحالة الأيقونة بتيجي من الصوت نفسه */
    } else {
      if (!padNode) padNode = pad();
      if (actx.state === 'suspended') actx.resume();
      padNode.master.gain.cancelScheduledValues(actx.currentTime);
      padNode.master.gain.setTargetAtTime(0.5, actx.currentTime, 0.8);
      musicBtn.classList.add('is-on');
      musicBtn.setAttribute('aria-pressed', 'true');
    }
  }
  function stopMusic() {
    musicWanted = false;
    if (audioEl) audioEl.pause();
    if (padNode && actx) padNode.master.gain.setTargetAtTime(0, actx.currentTime, 0.4);
    musicBtn.classList.remove('is-on');
    musicBtn.setAttribute('aria-pressed', 'false');
  }
  musicBtn.addEventListener('click', function () {
    if (musicBtn.classList.contains('is-on')) stopMusic(); else startMusic();
  });

  /* ── admin ── */
  function startAdmin() {
    lock.style.display = 'none';
    main.style.display = 'none';
    $('#admin').hidden = false;
    document.title = 'لوحة التحكم · TIYAN';
    var mb = $('#musicBtn'); if (mb) mb.style.display = 'none';

    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        $$('.tab').forEach(function (x) { x.classList.remove('is-on'); });
        $$('.pane').forEach(function (x) { x.classList.remove('is-on'); });
        t.classList.add('is-on');
        document.getElementById(t.dataset.tab).classList.add('is-on');
      });
    });

    /* — طابور فك التشفير: 3 صور بالكتير في نفس الوقت — */
    var admQueue = [], admBusy = 0;
    function admPump() {
      while (admBusy < 3 && admQueue.length) {
        (function (job) {
          admBusy++;
          Promise.resolve().then(job.fn).then(function (v) {
            admBusy--; job.resolve(v); setTimeout(admPump, 40);
          }, function () { admBusy--; job.resolve(null); setTimeout(admPump, 40); });
        })(admQueue.shift());
      }
    }
    function admQ(fn) {
      return new Promise(function (resolve) { admQueue.push({ fn: fn, resolve: resolve }); admPump(); });
    }

    /* — الصور — */
    function paintAdminPhotos() {
      var g = $('#adminPhotos'); g.innerHTML = '';
      if (!CFG.photos.length) {
        g.innerHTML = '<p class="admin-note">مفيش صور لسه.</p>';
        return;
      }
      CFG.photos.forEach(function (p, i) {
        var row = document.createElement('div'); row.className = 'arow';
        var th = document.createElement('div'); th.className = 'thumb';
        if (p._thumb || p.src) {
          var im = document.createElement('img'); im.src = p._thumb || p.src; th.appendChild(im);
        } else {
          th.classList.add('is-lock');
          th.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9z"/></svg>';
          if (p.f && V) {
            (function (cell, idx) {
              function load() {
                admQ(function () { return V.src(CFG.photos[idx], 'adm:' + (CFG.photos[idx].f || CFG.photos[idx].enc || idx)); }).then(function (u) {
                  if (!u) return;
                  cell.classList.remove('is-lock'); cell.innerHTML = '';
                  var im2 = document.createElement('img'); im2.src = u; cell.appendChild(im2);
                });
              }
              if ('IntersectionObserver' in window) {
                var ob = new IntersectionObserver(function (es) {
                  es.forEach(function (e) { if (e.isIntersecting) { ob.disconnect(); load(); } });
                }, { rootMargin: '140px' });
                ob.observe(cell);
              } else { load(); }
            })(th, i);
          }
        }
        var flds = document.createElement('div'); flds.className = 'fields';
        var posRow = document.createElement('div'); posRow.className = 'pos-row';
        var posLbl = document.createElement('span'); posLbl.textContent = 'رقمها:';
        var pos = document.createElement('input');
        pos.type = 'number'; pos.min = '1'; pos.max = String(CFG.photos.length); pos.step = '1';
        pos.className = 'posin'; pos.value = String(i + 1);
        pos.addEventListener('change', function () {
          var at = CFG.photos.indexOf(p);
          if (at < 0) return;
          var want = parseInt(pos.value, 10);
          if (!want || want < 1) want = 1;
          if (want > CFG.photos.length) want = CFG.photos.length;
          want = want - 1;
          if (want === at) { pos.value = String(at + 1); return; }
          CFG.photos.splice(at, 1);
          CFG.photos.splice(want, 0, p);
          if (V && V.releaseAll) V.releaseAll();
          save(); paintAdminPhotos(); paintStack(); paintAlbum();
        });
        posRow.appendChild(posLbl); posRow.appendChild(pos);
        var inp = document.createElement('input');
        inp.type = 'text'; inp.placeholder = 'الكلام اللي على ضهر الصورة…';
        inp.value = p.note || '';
        inp.addEventListener('input', function () { CFG.photos[i].note = inp.value; save(); });
        flds.appendChild(posRow);
        flds.appendChild(inp);
        var up = document.createElement('button'); up.type = 'button'; up.className = 'mini'; up.textContent = '↑';
        up.addEventListener('click', function () {
          var at = CFG.photos.indexOf(p);
          if (at <= 0) return;
          var t2 = CFG.photos[at - 1]; CFG.photos[at - 1] = CFG.photos[at]; CFG.photos[at] = t2;
          if (V && V.releaseAll) V.releaseAll();
          save(); paintAdminPhotos(); paintStack(); paintAlbum();
        });
        var dn = document.createElement('button'); dn.type = 'button'; dn.className = 'mini'; dn.textContent = '↓';
        dn.addEventListener('click', function () {
          var at2 = CFG.photos.indexOf(p);
          if (at2 < 0 || at2 >= CFG.photos.length - 1) return;
          var t3 = CFG.photos[at2 + 1]; CFG.photos[at2 + 1] = CFG.photos[at2]; CFG.photos[at2] = t3;
          if (V && V.releaseAll) V.releaseAll();
          save(); paintAdminPhotos(); paintStack(); paintAlbum();
        });
        var rp = document.createElement('button');
        rp.type = 'button'; rp.className = 'mini swap'; rp.textContent = 'استبدال';
        rp.addEventListener('click', function () {
          var at = CFG.photos.indexOf(p);
          if (at < 0) at = i;
          var fi = $('#photoSwap');
          if (!fi) return;
          fi.dataset.idx = String(at);
          fi.click();
        });
        var del = document.createElement('button'); del.type = 'button'; del.className = 'del'; del.textContent = '×';
        del.addEventListener('click', function () {
          var at = CFG.photos.indexOf(p);
          if (at < 0) at = i;
          if (!confirm('متأكد إنك عايز تمسح الصورة دي؟')) return;
          CFG.photos.splice(at, 1);
          if (V && V.releaseAll) V.releaseAll();
          save(); paintAdminPhotos(); paintStack(); paintAlbum();
        });
        flds.appendChild(rp);
        row.appendChild(th); row.appendChild(flds); row.appendChild(up); row.appendChild(dn); row.appendChild(del);
        g.appendChild(row);
      });
    }
    var restoreBtn = $('#restorePhotos');
    if (restoreBtn) restoreBtn.addEventListener('click', function () {
      if (!confirm('رجّع صور الموقع الأصلية (هيتم استبدال اللستة الحالية)؟')) return;
      CFG.photos = (BASE.photos || []).map(function (x) { return JSON.parse(JSON.stringify(x)); });
      if (V && V.releaseAll) V.releaseAll();
      save(); paintAdminPhotos(); paintStack(); paintAlbum();
    });
    paintAdminPhotos();

    $('#photoInput').addEventListener('change', function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      files.forEach(function (f) {
        var fr = new FileReader();
        fr.onload = function () {
          var img = new Image();
          img.onload = function () {
            var max = 1280, sc = Math.min(1, max / Math.max(img.width, img.height));
            var c = document.createElement('canvas');
            c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var preview = c.toDataURL('image/jpeg', 0.5);
            c.toBlob(function (blob) {
              if (!blob) return;
              blob.arrayBuffer().then(function (buf) {
                return V.encryptBuffer(buf);
              }).then(function (enc) {
                CFG.photos.push({ enc: enc.b64, iv: enc.iv, note: '', pending: true, _thumb: preview });
                save(); paintAdminPhotos(); paintStack(); paintAlbum();
              }).catch(function () {
                alert('مش قادر يشفّر الصورة — اتأكد إن المتصفح بيدعم التشفير.');
              });
            }, 'image/jpeg', 0.86);
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
      e.target.value = '';
    });
    /* — قفل الصفحة — */
    (function () {
      var st = $('#lockState');
      function paintLock() {
        if (!st) return;
        var on = !(CFG.lock && CFG.lock.on === false);
        st.textContent = on ? 'القفل شغال' : 'القفل متشال — الصفحة بتفتح لوحدها';
      }
      function hex(d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
      var saveBtn = $('#lockSave'), offBtn = $('#lockOff'), onBtn = $('#lockOn'), inp = $('#lockNew');
      if (saveBtn) saveBtn.addEventListener('click', function () {
        var v = (inp && inp.value || '').trim();
        if (!v) { alert('اكتبي كلمة السر الجديدة الأول.'); return; }
        crypto.subtle.digest('SHA-256', new TextEncoder().encode('tiyan-lock:' + v)).then(function (d) {
          CFG.lock = { on: true, hash: hex(d) };
          save(); paintLock();
          if (inp) inp.value = '';
          alert('اتغيرت. اضغطي «انشر الموقع» عشان تظهر لكل الناس.');
        });
      });
      if (offBtn) offBtn.addEventListener('click', function () {
        if (!confirm('تشيل القفل خالص؟ الموقع هيفتح لأي حد من غير كلمة سر.')) return;
        CFG.lock = { on: false, hash: (CFG.lock && CFG.lock.hash) || null };
        save(); paintLock();
        alert('اتشال. اضغطي «انشر الموقع» عشان تظهر لكل الناس.');
      });
      if (onBtn) onBtn.addEventListener('click', function () {
        CFG.lock = { on: true, hash: (CFG.lock && CFG.lock.hash) || null };
        save(); paintLock();
        alert('رجع. اضغطي «انشر الموقع».');
      });
      paintLock();
    })();

    /* — استبدال صورة واحدة من غير ما تمسحها وتضيفها من الأول — */
    (function () {
      var fi = $('#photoSwap');
      if (!fi) return;
      fi.addEventListener('change', function (e) {
        var f = (e.target.files || [])[0];
        var idx = parseInt(fi.dataset.idx, 10);
        e.target.value = '';
        if (!f || isNaN(idx) || !CFG.photos[idx]) return;
        var fr = new FileReader();
        fr.onload = function () {
          var img = new Image();
          img.onload = function () {
            var max = 1280, sc = Math.min(1, max / Math.max(img.width, img.height));
            var c = document.createElement('canvas');
            c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var preview = c.toDataURL('image/jpeg', 0.5);
            c.toBlob(function (blob) {
              if (!blob) return;
              blob.arrayBuffer().then(function (buf) { return V.encryptBuffer(buf); }).then(function (enc) {
                var keep = CFG.photos[idx].note || '';
                CFG.photos[idx] = { enc: enc.b64, iv: enc.iv, note: keep, pending: true, _thumb: preview };
                if (V && V.releaseAll) V.releaseAll();
                save(); paintAdminPhotos(); paintStack(); paintAlbum();
              }).catch(function () { alert('مش قادر يشفّر الصورة.'); });
            }, 'image/jpeg', 0.86);
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
    })();

    $('#clearPhotos').addEventListener('click', function () {
      if (!confirm('تمسح كل الصور؟')) return;
      CFG.photos = []; save(); paintAdminPhotos(); paintStack(); paintAlbum(); paintAlbum();
    });

    /* — الصوتيات: أغاني وفويسات — */
    var previewEl = null, previewKey = null;
    function preview(src, key) {
      if (!previewEl) previewEl = new Audio();
      if (previewKey === key && !previewEl.paused) { previewEl.pause(); previewKey = null; paintSongs(); paintVoices(); return; }
      previewEl.src = src;
      previewEl.play().catch(function () { alert('مش قادر يشغل الملف ده.'); });
      previewKey = key;
      previewEl.onended = function () { previewKey = null; paintSongs(); paintVoices(); };
      paintSongs(); paintVoices();
    }

    function audioRow(list, idx, key, container, repaint) {
      var item = list[idx];
      var row = document.createElement('div'); row.className = 'arow';
      var play = document.createElement('button');
      play.type = 'button'; play.className = 'mini';
      play.textContent = (previewKey === key + idx && previewEl && !previewEl.paused) ? '❚❚' : '▶';
      play.addEventListener('click', function () { preview(item.f, key + idx); });
      var flds = document.createElement('div'); flds.className = 'fields';
      var posRow = document.createElement('div'); posRow.className = 'pos-row';
      var lbl = document.createElement('span'); lbl.textContent = 'رقمها:';
      var pos = document.createElement('input');
      pos.type = 'number'; pos.min = '1'; pos.max = String(list.length); pos.step = '1';
      pos.className = 'posin'; pos.value = String(idx + 1);
      pos.addEventListener('change', function () {
        var at = list.indexOf(item);
        if (at < 0) return;
        var want = parseInt(pos.value, 10);
        if (!want || want < 1) want = 1;
        if (want > list.length) want = list.length;
        want = want - 1;
        if (want === at) { pos.value = String(at + 1); return; }
        list.splice(at, 1); list.splice(want, 0, item);
        save(); repaint();
      });
      posRow.appendChild(lbl); posRow.appendChild(pos);
      var inp = document.createElement('input');
      inp.type = 'text'; inp.placeholder = 'اسم الأغنية…';
      inp.value = item.title || '';
      inp.addEventListener('input', function () { item.title = inp.value; save(); });
      flds.appendChild(posRow); flds.appendChild(inp);
      var up = document.createElement('button'); up.type = 'button'; up.className = 'mini'; up.textContent = '↑';
      up.addEventListener('click', function () {
        var at = list.indexOf(item); if (at <= 0) return;
        var x = list[at - 1]; list[at - 1] = list[at]; list[at] = x;
        save(); repaint();
      });
      var dn = document.createElement('button'); dn.type = 'button'; dn.className = 'mini'; dn.textContent = '↓';
      dn.addEventListener('click', function () {
        var at = list.indexOf(item); if (at < 0 || at >= list.length - 1) return;
        var x = list[at + 1]; list[at + 1] = list[at]; list[at] = x;
        save(); repaint();
      });
      var del = document.createElement('button'); del.type = 'button'; del.className = 'del'; del.textContent = '×';
      del.addEventListener('click', function () {
        if (!confirm('متأكد إنك عايز تمسح ده؟')) return;
        var at = list.indexOf(item); if (at < 0) return;
        list.splice(at, 1);
        if (previewKey === key + idx) { if (previewEl) previewEl.pause(); previewKey = null; }
        save(); repaint();
      });
      row.appendChild(play); row.appendChild(flds); row.appendChild(up); row.appendChild(dn); row.appendChild(del);
      container.appendChild(row);
    }

    function paintSongs() {
      var box = $('#adminSongs'); if (!box) return;
      box.innerHTML = '';
      if (!CFG.songs.length) { box.innerHTML = '<p class="admin-note">مفيش أغاني مرفوعة — بيشتغل صوت هادي متولّد من المتصفح.</p>'; return; }
      CFG.songs.forEach(function (x, i) { audioRow(CFG.songs, i, 's', box, function () { paintSongs(); CFG.audio = CFG.songs.length ? CFG.songs[0].f : null; }); });
    }
    function paintVoices() {
      var box = $('#adminVoices'); if (!box) return;
      box.innerHTML = '';
      if (!CFG.voices.length) { box.innerHTML = '<p class="admin-note">مفيش فويس نوت مرفوع.</p>'; return; }
      CFG.voices.forEach(function (x, i) { audioRow(CFG.voices, i, 'v', box, function () { paintVoices(); CFG.voice = CFG.voices.length ? CFG.voices[0].f : null; }); });
    }

    /* تحويل أي صوت/فيديو لـ mp3 جوه المتصفح (WebAudio + lamejs) */
    function floatTo16(f32) {
      var out = new Int16Array(f32.length);
      for (var i = 0; i < f32.length; i++) {
        var v = Math.max(-1, Math.min(1, f32[i]));
        out[i] = v < 0 ? v * 0x8000 : v * 0x7FFF;
      }
      return out;
    }
    function encodeMp3(ab) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return Promise.reject(new Error('المتصفح مش بيدعم التحويل'));
      var ctx = new AC();
      function decoded(audio) {
        var sr = audio.sampleRate;
        var ch = Math.min(2, audio.numberOfChannels || 1);
        var work = audio;
        if (sr > 48000) {
          var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
          var target = 44100;
          var off = new OAC(ch, Math.ceil(audio.duration * target), target);
          var src = off.createBufferSource();
          src.buffer = audio; src.connect(off.destination); src.start(0);
          return off.startRendering().then(function (r) { return { buf: r, rate: target }; });
        }
        return Promise.resolve({ buf: work, rate: sr, ch: ch });
      }
      var p = new Promise(function (res, rej) {
        var r = ctx.decodeAudioData(ab, function (a) { res(a); }, function () { rej(new Error('الملف ده مش مقروء في المتصفح — جرّب mp4 أو mp3')); });
        if (r && r.then) r.then(res, function () { rej(new Error('الملف ده مش مقروء في المتصفح — جرّب mp4 أو mp3')); });
      });
      return p.then(decoded).then(function (o) {
        if (!window.lamejs) throw new Error('محوّل الصوت مش محمّل');
        var buf = o.buf, rate = o.rate;
        var ch = Math.min(2, buf.numberOfChannels || 1);
        var enc = new lamejs.Mp3Encoder(ch, rate, 128);
        var L = buf.getChannelData(0);
        var R = ch > 1 ? buf.getChannelData(1) : null;
        var n = 1152, parts = [];
        for (var i = 0; i < L.length; i += n) {
          var l = floatTo16(L.subarray(i, i + n));
          var out;
          if (ch > 1) {
            var rr = floatTo16(R.subarray(i, i + n));
            out = enc.encodeBuffer(l, rr);
          } else {
            out = enc.encodeBuffer(l);
          }
          if (out.length) parts.push(new Int8Array(out));
        }
        var tail = enc.flush();
        if (tail.length) parts.push(new Int8Array(tail));
        var total = parts.reduce(function (a, b2) { return a + b2.length; }, 0);
        var bytes = new Uint8Array(total), pos = 0;
        parts.forEach(function (pa) { bytes.set(new Uint8Array(pa.buffer), pos); pos += pa.length; });
        try { ctx.close(); } catch (e) {}
        return new Blob([bytes], { type: 'audio/mpeg' });
      });
    }
    function blobToDataUrl(b) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res(fr.result); };
        fr.onerror = function () { rej(new Error('مش قادر أجهّز الملف')); };
        fr.readAsDataURL(b);
      });
    }
    function isMp3(f) {
      return /^audio\/(mpeg|mp3)$/i.test(f.type || '') || /\.mp3$/i.test(f.name || '');
    }
    function addAudio(inputSel, list, repaint) {
      var el = $(inputSel);
      if (!el) return;
      var box = el.parentNode;
      var st = box.querySelector('.conv-note');
      if (!st) {
        st = document.createElement('p');
        st.className = 'admin-note conv-note';
        st.hidden = true;
        box.appendChild(st);
      }
      function say(t) { st.hidden = !t; st.textContent = t || ''; }
      el.addEventListener('change', function (e) {
        var files = Array.prototype.slice.call(e.target.files || []);
        e.target.value = '';
        var chain = Promise.resolve();
        files.forEach(function (f) {
          chain = chain.then(function () {
            var title = f.name.replace(/\.[a-z0-9]+$/i, '');
            if (f.size > 25 * 1024 * 1024) {
              say('«' + f.name + '» أكبر من ٢٥ ميجا — قصّره الأول.');
              return;
            }
            if (isMp3(f)) {
              return new Promise(function (res) {
                var fr = new FileReader();
                fr.onload = function () { res(fr.result); };
                fr.onerror = function () { say('مش قادر أقرا «' + f.name + '»'); res(null); };
                fr.readAsDataURL(f);
              }).then(function (u) {
                if (!u) return;
                list.push({ f: u, title: title, pending: true });
                save(); repaint(); say('');
              });
            }
            say('بيحوّل «' + f.name + '» لـ mp3… استنى شوية');
            return f.arrayBuffer().then(encodeMp3).then(blobToDataUrl).then(function (u) {
              list.push({ f: u, title: title, pending: true });
              save(); repaint(); say('اتحوّل لـ mp3 ✓ — «' + title + '»');
              setTimeout(function () { say(''); }, 2500);
            }).catch(function (err) {
              say('مش عارف أحوّل «' + f.name + '»: ' + (err && err.message ? err.message : 'خطأ'));
            });
          });
        });
        chain.then(function () { e.target.value = ''; });
      });
    }
    addAudio('#audioInput', CFG.songs, paintSongs);
    addAudio('#voiceInput', CFG.voices, paintVoices);
    paintSongs(); paintVoices();
    $('#clearAudio').addEventListener('click', function () {
      if (!confirm('تمسح كل الأغاني؟')) return;
      CFG.songs = []; CFG.audio = null; save(); paintSongs();
    });
    $('#clearVoice').addEventListener('click', function () {
      if (!confirm('تمسح كل الفويسات؟')) return;
      CFG.voices = []; CFG.voice = null; save(); paintVoices();
    });

    /* — الكلام — */
    $('#msgInput').value = CFG.msg.join('\n');
    $('#saveMsg').addEventListener('click', function () {
      var lines = $('#msgInput').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      CFG.msg = lines.length ? lines : FALLBACK_MSG.slice();
      save();
      $('#msgOk').hidden = false;
      setTimeout(function () { $('#msgOk').hidden = true; }, 1800);
    });
    $('#heroInput').value = CFG.hero || '';
    $('#saveHero').addEventListener('click', function () {
      CFG.hero = $('#heroInput').value.trim();
      save();
      var hl = $('#heroLine'); if (hl && CFG.hero) hl.textContent = CFG.hero;
      $('#heroOk').hidden = false;
      setTimeout(function () { $('#heroOk').hidden = true; }, 1800);
    });

    /* — الردود — */
    $('#endpointInput').value = CFG.endpoint || '';
    $('#saveEndpoint').addEventListener('click', function () {
      CFG.endpoint = $('#endpointInput').value.trim();
      save();
      $('#endpointOk').hidden = false;
      setTimeout(function () { $('#endpointOk').hidden = true; }, 1800);
    });
    var replyFilter = '';
    var lastList = [];
    var selfSlug = (function () {
      try { return (location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase(); } catch (e) { return ''; }
    })();
    function slugOf(page) {
      var p = String(page || '');
      if (!p) return '';
      var s = '';
      try { s = ((new URL(p)).pathname.split('/').filter(Boolean)[0] || '').toLowerCase(); } catch (e) {}
      if (!s) s = p.replace(/^https?:\/\//, '').split('/')[0].toLowerCase();
      /* اسم الريبو القديم لموقع تيان */
      if (s === 'ty-8f2a6c34') s = 'ty-2027';
      return s;
    }
    function paintSiteFilter(list) {
      var fb = $('#replyFilter');
      if (!fb) return;
      fb.innerHTML = '';
      var tags = {};
      list.forEach(function (it) { var s = it.local ? '' : slugOf(it.page); if (s) tags[s] = 1; });
      var keys = Object.keys(tags).sort();
      if (keys.length < 2) { fb.hidden = true; return; }
      fb.hidden = false;
      function chip(label, val) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'rf' + (replyFilter === val ? ' is-on' : '');
        b.textContent = label;
        b.addEventListener('click', function () { replyFilter = val; paintReplies(lastList); });
        fb.appendChild(b);
      }
      chip('الكل', '');
      keys.forEach(function (s) { chip(s + (s === selfSlug ? ' (ده)' : ''), s); });
    }
    function paintReplies(list) {
      var box = $('#repliesList');
      list = list || [];
      lastList = list.slice();
      /* صفوف تجربة قديمة اتسجلت وانا بختبر — مش ردود حقيقية */
      list = list.filter(function (it) {
        var tx = String(it.text || '');
        if (tx.indexOf('__probe') === 0 || tx.indexOf('اختبار —') === 0 || tx.indexOf('أمنية: اختبار') === 0) return false;
        if (String(it.page || '').indexOf('localhost') >= 0) return false;
        return true;
      });
      /* الأمنيات القديمة اللي اتكتبت على الجهاز ده ومش مرفوعة */
      var local = wishes().filter(function (w) {
        return !list.some(function (it) { return (it.text || '').indexOf(w.t) !== -1; });
      }).map(function (w) { return { text: 'أمنية: ' + w.t, ts: new Date(w.at).toISOString(), local: true }; });
      list = list.concat(local);
      if (!list.length) { box.innerHTML = '<p class="admin-note">مفيش ردود مسجلة لسه.</p>'; return; }
      box.innerHTML = '';
      paintSiteFilter(list);
      var view = list.filter(function (it) {
        return !replyFilter || (it.local ? '' : slugOf(it.page)) === replyFilter;
      });
      if (!view.length) { box.innerHTML = '<p class="admin-note">مفيش ردود من الموقع ده.</p>'; return; }
      view.slice().reverse().forEach(function (it) {
        var d = document.createElement('div'); d.className = 'reply-row';
        var txt = it.text || '';
        var meta = null;
        if (txt.indexOf('[[media]]') === 0) {
          try { meta = JSON.parse(txt.slice(9)); } catch (e) { meta = null; }
        }
        var isWish = txt.indexOf('أمنية:') === 0;
        var mUrl = (meta && meta.u) || it.url || '';
        var mKind = meta ? (meta.k === 'video' ? 'video' : 'audio') : (it.kind || '');
        var mName = (meta && meta.n) || it.name || '';
        var isMedia = !!mUrl && (mKind === 'audio' || mKind === 'video');
        var k = document.createElement('span');
        k.className = 'reply-kind ' + (isMedia ? (mKind === 'video' ? 'k-video' : 'k-audio') : (isWish ? 'k-wish' : 'k-reply'));
        k.textContent = isMedia ? (mKind === 'video' ? 'فيديو' : 'صوت') : (isWish ? 'أمنية' : 'رد');
        var t = document.createElement('p'); t.className = 'reply-txt';
        t.textContent = isMedia ? '' : (isWish ? txt.replace(/^أمنية:\s*/, '') : txt);
        var sg = it.local ? '' : slugOf(it.page);
        var sTag = document.createElement('span'); sTag.className = 'reply-site';
        sTag.textContent = it.local ? 'على الجهاز ده' : (sg ? ('من ' + sg + (sg === selfSlug ? ' · الموقع ده' : '')) : 'من غير موقع');
        d.appendChild(sTag);
        var m = document.createElement('span'); m.className = 'reply-when';
        try { m.textContent = new Date(it.ts).toLocaleString('ar-EG'); } catch (e) { m.textContent = it.ts || ''; }
        if (it.local) m.textContent += ' · على الجهاز ده';
        d.appendChild(k);
        if (!isMedia) d.appendChild(t);
        d.appendChild(m);
        if (isMedia) {
          var pl = document.createElement(mKind === 'video' ? 'video' : 'audio');
          pl.controls = true; pl.preload = 'metadata'; pl.src = mUrl;
          pl.className = 'reply-player';
          pl.addEventListener('error', function once() {
            pl.removeEventListener('error', once);
            fetch(mUrl, { mode: 'cors' }).then(function (r) { return r.blob(); }).then(function (b) {
              var bb = (meta && meta.m) ? new Blob([b], { type: meta.m }) : b;
              pl.src = URL.createObjectURL(bb);
            }).catch(function () {});
          });
          var dl = document.createElement('a');
          dl.className = 'btn btn-ghost btn-sm reply-dl';
          dl.href = mUrl; dl.setAttribute('download', mName || ('reply-' + mKind));
          dl.setAttribute('target', '_blank'); dl.setAttribute('rel', 'noopener');
          dl.textContent = 'نزّلي الملف';
          dl.addEventListener('click', function (ev) {
            ev.preventDefault();
            var nm = mName || ('reply-' + mKind);
            fetch(mUrl, { mode: 'cors' }).then(function (r) {
              if (!r.ok) throw new Error('x');
              return r.blob();
            }).then(function (b) {
              var u = URL.createObjectURL(b);
              var a2 = document.createElement('a');
              a2.href = u; a2.download = nm;
              document.body.appendChild(a2); a2.click(); a2.remove();
              setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
            }).catch(function () { window.open(mUrl, '_blank'); });
          });
          d.appendChild(pl); d.appendChild(dl);
        }
        box.appendChild(d);
      });
    }
    $('#loadReplies').addEventListener('click', function () {
      if (!CFG.endpoint) { $('#repliesList').innerHTML = '<p class="admin-note">مفيش لينك ردود متسجل. الردود بتيجي على واتساب.</p>'; return; }
      $('#repliesList').innerHTML = '<p class="admin-note">بيجيب الردود…</p>';
      fetch(CFG.endpoint, {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'list' })
      }).then(function (r) { return r.json(); }).then(function (d) {
        var list = Array.isArray(d) ? d : (d && d.replies) || [];
        paintReplies(list);
      }).catch(function () {
        $('#repliesList').innerHTML = '<p class="admin-note">معرفتش أجيب الردود — اتأكد من اللينك.</p>';
      });
    });

    /* — النشر على جيت هاب — */
    var GHK = 'tiyan.gh';
    function ghGet() { try { return JSON.parse(localStorage.getItem(GHK) || '{}'); } catch (e) { return {}; } }
    var g0 = ghGet();
    $('#ghOwner').value = g0.owner || 'hussain2202';
    $('#ghRepo').value = g0.repo || 'ty-8f2a6c34';
    $('#ghBranch').value = g0.branch || 'main';
    if (g0.token) $('#ghToken').value = g0.token;
    (function () {
      var o = $('#ghOwner').value, r = $('#ghRepo').value;
      $('#siteLink').innerHTML = 'الموقع: <b>https://' + o + '.github.io/' + r + '/</b> — اللوحة: <b>https://' + o + '.github.io/' + r + '/?admin=1</b>';
    })();

    function utf8b64(str) {
      return btoa(unescape(encodeURIComponent(str)));
    }
    function H(tok) { return { 'Authorization': 'token ' + tok, 'Accept': 'application/vnd.github+json' }; }
    function putFile(tok, owner, repo, branch, path, b64, message) {
      var api = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/' + path;
      return fetch(api + '?ref=' + encodeURIComponent(branch), { headers: H(tok) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (cur) {
          var body = { message: message, content: b64, branch: branch };
          if (cur && cur.sha) body.sha = cur.sha;
          return fetch(api, {
            method: 'PUT',
            headers: Object.assign({ 'Content-Type': 'application/json' }, H(tok)),
            body: JSON.stringify(body)
          });
        })
        .then(function (p) {
          if (!p.ok) return p.text().then(function (t) { throw new Error('رفض جيت هاب (' + p.status + ')'); });
          return true;
        });
    }
    function dataUrlToB64(u) { return u.slice(u.indexOf(',') + 1); }
    function extOf(u, fallback) {
      var m = /^data:([^;]+);/.exec(u);
      if (!m) return fallback;
      var t = m[1];
      if (t.indexOf('jpeg') >= 0) return 'jpg';
      if (t.indexOf('png') >= 0) return 'png';
      if (t.indexOf('webp') >= 0) return 'webp';
      if (t.indexOf('mpeg') >= 0) return 'mp3';
      if (t.indexOf('wav') >= 0) return 'wav';
      if (t.indexOf('mp4') >= 0) return 'm4a';
      if (t.indexOf('ogg') >= 0) return 'ogg';
      return fallback;
    }
    function buildConfig() {
      var o = {
        birth: CFG.birth,
        whatsapp: CFG.whatsapp,
        replyMsg: CFG.replyMsg,
        endpoint: CFG.endpoint,
        hero: CFG.hero,
        vault: CFG.vault || {},
        photos: CFG.photos.map(function (p) {
          return p.f ? { f: p.f, iv: p.iv, note: p.note || '' } : { src: p.src, note: p.note || '' };
        }),
        voice: (CFG.voices[0] && CFG.voices[0].f) || CFG.voice || '',
        song: (CFG.songs[0] && CFG.songs[0].f) || CFG.song || '',
        songs: CFG.songs.map(function (x) { return { f: x.f, title: x.title || '' }; }),
        voices: CFG.voices.map(function (x) { return { f: x.f, title: x.title || '' }; }),
        msg: CFG.msg,
        lock: CFG.lock || null
      };
      return '/* TIYAN · إعدادات الموقع */\nwindow.TIYAN_CONFIG = ' + JSON.stringify(o, null, 2) + ';\n';
    }

    function randName() {
      var a = new Uint8Array(12); crypto.getRandomValues(a);
      return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }

    /* كلمة سر الصور: بتغيّر مفتاح التشفير */
    (function vaultPassUI() {
      var inp = $('#vaultPass'), btn = $('#vaultPassSave'), st = $('#vaultState');
      if (!inp || !btn) return;
      if (V && V.needsPass()) st.textContent = 'المفتاح: تاريخ الميلاد + كلمة سر';
      btn.addEventListener('click', function () {
        var pass = inp.value.trim();
        if (!V) return;
        var hasEnc = CFG.photos.some(function (p) { return p.f || p.enc; });
        var oldPass = window.__admPass || '';
        st.textContent = 'بيحفظ…';
        V.setKey(oldPass).then(function (okOld) {
          if (hasEnc && !okOld) { st.textContent = 'محتاج كلمة السر الحالية الأول.'; return; }
          if (hasEnc && okOld) {
            /* فك تشفير كل الصور بالمفتاح القديم وإعادة تشفيرها بالجديد */
            var jobs = CFG.photos.map(function (p, i) {
              if (!p.f && !p.enc) return Promise.resolve();
              var bufP = p.enc ? Promise.resolve(V.b64ToBuf(p.enc)) : fetch(p.f).then(function (r) { return r.arrayBuffer(); });
              return bufP.then(function (buf) {
                return crypto.subtle.decrypt({ name: 'AES-GCM', iv: V.b64ToBuf(p.iv) }, window.__admKey, buf);
              });
            });
            return Promise.all(jobs).then(function (plains) {
              CFG.vault.verifier = '';
              return V.setKey(pass).then(function () {
                return Promise.all(plains.map(function (pl, i) {
                  return V.encryptBuffer(pl).then(function (enc) {
                    CFG.photos[i].enc = enc.b64; CFG.photos[i].iv = enc.iv; delete CFG.photos[i].f;
                  });
                }));
              });
            });
          }
          CFG.vault.verifier = '';
          return V.setKey(pass);
        }).then(function () {
          if (!V.hasKey()) { st.textContent = 'مش عارف يغيّر المفتاح — جرّب تاني.'; return; }
          window.__admPass = pass;
          return V.verifierOf(pass).then(function (h) {
            CFG.vault.verifier = pass ? h : '';
            if (!CFG.vault.salt) CFG.vault.salt = V.makeSalt();
            save();
            st.textContent = pass ? 'المفتاح: تاريخ الميلاد + كلمة سر ✓' : 'المفتاح: تاريخ الميلاد بس ✓';
          });
        }).catch(function () { st.textContent = 'حصلت مشكلة في تغيير المفتاح.'; });
      });
    })();

    $('#publish').addEventListener('click', function () {
      var tok = $('#ghToken').value.trim();
      var owner = $('#ghOwner').value.trim();
      var repo = $('#ghRepo').value.trim();
      var branch = $('#ghBranch').value.trim() || 'main';
      var st = $('#pubStatus');
      if (!tok || !owner || !repo) { st.textContent = 'محتاج التوكن والحساب والريبو.'; st.className = 'pub-status is-err'; return; }
      localStorage.setItem(GHK, JSON.stringify({ token: tok, owner: owner, repo: repo, branch: branch }));
      st.className = 'pub-status';
      st.textContent = 'بيبدأ النشر…';
      var ts = Date.now();
      var steps = [];

      CFG.photos.forEach(function (p, i) {
        if (p.enc) {
          var nm = 'img/d/' + randName() + '.bin';
          steps.push({ kind: 'encphoto', item: p, path: nm });
        } else if (p.src && p.src.indexOf('data:') === 0) {
          steps.push({ kind: 'photo', item: p, path: 'img/u/p' + ts + '-' + (i + 1) + '.' + extOf(p.src, 'jpg') });
        }
      });
      CFG.voices.forEach(function (v, i) {
        if (v.f && v.f.indexOf('data:') === 0) steps.push({ kind: 'voice', item: v, path: 'audio/voice-' + ts + '-' + (i + 1) + '.' + extOf(v.f, 'mp3') });
      });
      CFG.songs.forEach(function (sg, i) {
        if (sg.f && sg.f.indexOf('data:') === 0) steps.push({ kind: 'song', item: sg, path: 'audio/song-' + ts + '-' + (i + 1) + '.' + extOf(sg.f, 'mp3') });
      });

      var done = 0;
      function step() {
        if (done >= steps.length) return pushConfig();
        var s2 = steps[done];
        var src = s2.kind === 'photo' ? s2.item.src : (s2.item ? s2.item.f : null);
        var b64 = s2.kind === 'encphoto' ? s2.item.enc : dataUrlToB64(src);
        st.textContent = 'بيرفع ' + (done + 1) + ' من ' + (steps.length + 1) + '…';
        return putFile(tok, owner, repo, branch, s2.path, b64, 'upload ' + s2.path)
          .then(function () {
            if (s2.kind === 'encphoto') { s2.item.f = s2.path; delete s2.item.enc; delete s2.item.pending; }
            if (s2.kind === 'photo') { s2.item.src = s2.path; delete s2.item.pending; }
            if (s2.kind === 'voice') { s2.item.f = s2.path; delete s2.item.pending; CFG.voice = (CFG.voices[0] && CFG.voices[0].f) || s2.path; }
            if (s2.kind === 'song') { s2.item.f = s2.path; delete s2.item.pending; CFG.audio = (CFG.songs[0] && CFG.songs[0].f) || s2.path; }
            save();
            done++;
            return step();
          });
      }
      function pushConfig() {
        st.textContent = 'بيحفظ الإعدادات…';
        return putFile(tok, owner, repo, branch, 'config.js', utf8b64(buildConfig()), 'update config')
          .then(function () {
            localStorage.removeItem(KEY);
            st.className = 'pub-status is-ok';
            st.innerHTML = 'اتنشر ✓ — الموقع بيتحدث في خلال دقيقة: <b>https://' + owner + '.github.io/' + repo + '/</b>';
            paintAdminPhotos(); paintSongs(); paintVoices();
          });
      }
      step().catch(function (e) {
        st.className = 'pub-status is-err';
        st.textContent = 'حصلت مشكلة: ' + (e && e.message ? e.message : 'جرّب تاني') + ' — اتأكد إن التوكن عنده صلاحية repo.';
      });
    });
  }

  window.addEventListener('pagehide', function () { if (V) V.releaseAll(); });

  /* كلمة سر الصور (لو صاحب الموقع حطّها) */
  (function photoPass() {
    var row = $('#passRow'), inp = $('#passIn'), go = $('#passGo'), err = $('#passErr');
    if (!row || !inp || !go || !V) return;
    if (!V.needsPass()) return;
    row.hidden = false;
    function submit() {
      var val = inp.value;
      if (!val) return;
      V.setKey(val).then(function (ok) {
        if (!ok) { err.hidden = false; inp.value = ''; return; }
        err.hidden = true; row.hidden = true;
        paintStack(); paintAlbum();
      });
    }
    go.addEventListener('click', submit);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  })();

  /* ── admin gate (كلمة السر) ── */
  var ADM_HASH = '0f9ec0eb42078ba314cf6e89054a0110fa68c2050eac962bebca5a96759838ed';

  function hexOf(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function checkCode(code) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(false);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tiyan:' + code))
      .then(function (d) { return hexOf(d) === ADM_HASH; })
      .catch(function () { return false; });
  }
  function enterAdmin() {
    var g = $('#admGate');
    if (g) g.hidden = true;
    try { sessionStorage.setItem('tiyan.adm', '1'); } catch (e) {}
    startAdmin();
  }
  function openGate() {
    var g = $('#admGate');
    if (!g) return;
    g.hidden = false;
    lock.style.display = 'none';
    main.style.display = 'none';
    document.title = 'لوحة التحكم · TIYAN';
    var inp = $('#admCode');
    if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
  }

  (function initGate() {
    var g = $('#admGate'), inp = $('#admCode'), err = $('#admErr');
    if (!g || !inp) return;
    function submit() {
      var v = (inp.value || '').trim();
      if (!v) return;
      checkCode(v).then(function (good) {
        if (good) { err.textContent = ''; enterAdmin(); }
        else { err.textContent = 'الكلمة غلط… جرّب تاني.'; inp.value = ''; inp.focus(); }
      });
    }
    $('#admGo').addEventListener('click', submit);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });

    var hasParam = /[?&]admin\b/.test(location.search);
    var sess = false;
    try { sess = sessionStorage.getItem('tiyan.adm') === '1'; } catch (e) {}
    if (hasParam && sess) enterAdmin();
    else if (hasParam) openGate();
  })();

  /* ── long-press on the 3ASHIK logo → gate ── */
  (function longPressLogo() {
    var logo = $('#brandLogo');
    if (!logo) return;
    var timer = null, fired = false;
    function clear() { if (timer) { clearTimeout(timer); timer = null; } }
    function down(e) {
      if (e && e.button != null && e.button !== 0) return;
      clear(); fired = false;
      timer = setTimeout(function () {
        timer = null; fired = true;
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (err) {}
        openGate();
      }, 1500);
    }
    logo.addEventListener('pointerdown', down);
    logo.addEventListener('pointerup', clear);
    logo.addEventListener('pointercancel', clear);
    logo.addEventListener('pointerleave', clear);
    logo.addEventListener('pointermove', function (e) {
      if (timer && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) clear();
    });
    logo.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    logo.addEventListener('selectstart', function (e) { e.preventDefault(); });
    logo.addEventListener('dragstart', function (e) { e.preventDefault(); });
    logo.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length > 1) clear();
    }, { passive: true });
    logo.addEventListener('click', function (e) { e.preventDefault(); });
  })();

  /* ── capture hooks ── */
  window.__v2 = {
    unlock: function () { unlock(); },
    slide: function (p) { setDrag(p == null ? 1 : p); },
    flip: function (i) { var c = $$('.ph', $('#sGrid').hidden ? stack : albumEl); var t = c[i == null ? 0 : i]; if (t) t.classList.add('is-flipped'); },
    grid: function () { paintAlbum(); var g = $('#sGrid'); if (g) g.hidden = false; },
    go: function (d) { go(d); },
    finishSlide: function () { completeDrag(); },
    demoVoice: function (sec) {
      sec = sec || 5;
      var t0 = Date.now();
      wave.classList.add('is-playing');
      vPlay.innerHTML = PAUSE_ICO;
      var iv = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / (sec * 1000));
        vBar.style.width = (k * 100).toFixed(1) + '%';
        vTime.textContent = fmt(k * sec);
        if (k >= 1) { clearInterval(iv); finishVoice(); }
      }, 120);
    },
    finishVoice: function () { finishVoice(); },
    setDate: function (d, m, y) {
      var i = $('#lockPass');
      if (i) i.value = '2027';
    },
    click: function (sel) { var el = $(sel); if (el) el.click(); },
    typeLetter: typeLetter,
    skipSong: function () { if (audioEl) audioEl.dispatchEvent(new Event('ended')); },
    nowPlaying: function () {
      return audioEl ? { src: audioEl.currentSrc || audioEl.src, paused: audioEl.paused, idx: songIdx, count: songList.length } : null;
    },
    tail: function () { revealTail(); },
    openEnv: openEnv,
    fillLetter: function () {
      typed = true; letterFilled = true;
      var el = $('#letterText');
      if (el) el.textContent = CFG.msg.join('\n');
      if (envOv) { envOv.classList.add('show', 'stage', 'opened', 'signed'); }
      envOpened = true;
    },
    to: function (sel) { var el = $(sel); if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' }); },
    state: function () { return { date: CFG.date, photos: LIST.length, active: active, msg: CFG.msg.length }; }
  };
})();
