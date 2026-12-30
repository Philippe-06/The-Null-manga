/* NULL — Tome 1 · lecteur en ligne
   Intro (texte qui s'écrit) → pixelisation → couverture → lecteur à pages qui tournent */
(() => {
  'use strict';

  const LAST = 82;                       // dernière page (0 = couverture)
  const KEY = 'null-t1-page';
  const SEEN = 'null-t1-intro';
  const src = i => `/pages/${String(i).padStart(2, '0')}.webp`;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } }
  };

  /* ---------------- préchargement des pages ---------------- */
  const cache = new Map();
  function load(i) {
    if (i < 0 || i > LAST) return Promise.resolve(null);
    if (!cache.has(i)) {
      const im = new Image();
      im.decoding = 'async';
      im.src = src(i);
      cache.set(i, (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => im));
    }
    return cache.get(i);
  }
  function preloadAround(i) { [1, 2, 3, -1, -2].forEach(d => load(i + d)); }

  /* ================= 1. INTRO ================= */
  const LINES = [
    '> Bienvenue dans un monde où l\'on oublie ceux qui disparaissent.',
    '',
    '*Cotonou, 2079.*',
    'À dix-huit ans, tout le monde reçoit la Clé :',
    'un implant qui éveille un pouvoir.',
    'Tout le monde, sauf Philippe.',
    '',
    'Neuf essais. Neuf rejets.',
    'Pour la ville d\'en haut, il n\'est qu\'un *NULL*.',
    'Un bug dans le système.',
    '',
    'Puis le ciel se fend.',
    'Les *Effaceurs* effacent les gens… jusqu\'à leur souvenir.',
    'Ce soir-là, le monde entier oublie le petit Kofi.',
    '#Sauf Philippe.#',
    '',
    'Le Réseau l\'a rejeté.',
    'C\'est peut-être la seule chose qui puisse le sauver.'
  ];

  let introRun = 0;             // identifiant de l'intro en cours (pour l'annuler)
  let skipped = false;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function charDelay(ch) {
    if (ch === '.' || ch === '…' || ch === ':') return 200;
    if (ch === ',') return 90;
    if (ch === ' ') return 10;
    return 19;
  }

  async function typeIntro(run) {
    const box = $('type');
    box.textContent = '';
    const caret = document.createElement('span');
    caret.className = 'caret';
    for (const line of LINES) {
      if (skipped || run !== introRun) return;
      const row = document.createElement('div');
      row.className = 'row';
      box.append(row);
      if (!line) { row.append(caret); await sleep(260); continue; }
      // *mot* = cyan, #mot# = blanc gras
      const parts = line.split(/([*#][^*#]+[*#])/).filter(Boolean);
      for (const part of parts) {
        const el = document.createElement('span');
        let text = part;
        if (part[0] === '*') { el.className = 'hl'; text = part.slice(1, -1); }
        else if (part[0] === '#') { el.className = 'strong'; text = part.slice(1, -1); }
        row.append(el, caret);
        const node = document.createTextNode('');
        el.append(node);
        for (const ch of text) {
          if (skipped || run !== introRun) return;
          node.data += ch;
          await sleep(charDelay(ch));
        }
      }
      // garde la dernière ligne visible sur les petits écrans
      const term = $('term');
      if (box.scrollHeight > term.clientHeight - 40) box.scrollTop = box.scrollHeight;
      await sleep(280);
    }
    await sleep(800);
  }

  /* ================= 2. PIXELISATION ================= */
  function pixelTransition() {
    return new Promise(async resolve => {
      const cv = $('fx');
      const ctx = cv.getContext('2d', { alpha: true });
      const W = innerWidth, H = innerHeight;
      cv.width = W; cv.height = H;
      cv.style.display = 'block';
      cv.style.opacity = '1';
      ctx.imageSmoothingEnabled = false;

      const S = Math.max(12, Math.round(Math.min(W, H) / 34));
      const cols = Math.ceil(W / S), rows = Math.ceil(H / S);
      const n = cols * rows;
      const t1 = new Float32Array(n), t2 = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        const x = (k % cols) / cols, y = Math.floor(k / cols) / rows;
        t1[k] = Math.random() * 0.75 + y * 0.25;                       // efface de haut en bas
        const dx = x - 0.5, dy = y - 0.5;
        t2[k] = Math.random() * 0.55 + Math.min(1, Math.hypot(dx, dy) * 1.25) * 0.45; // révèle depuis le centre
      }
      const CY = '#2ad4ff';

      // --- phase A : les Effaceurs mangent le texte ---
      $('term').classList.add('glitch');
      await animate(900, p => {
        ctx.clearRect(0, 0, W, H);
        for (let k = 0; k < n; k++) {
          const t = t1[k];
          if (t < p) {
            ctx.fillStyle = (p - t < 0.07) ? CY : '#050608';
            ctx.fillRect((k % cols) * S, Math.floor(k / cols) * S, S, S);
          }
        }
      });
      ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, W, H);

      // --- prépare l'accueil derrière le canvas ---
      $('intro').hidden = true;
      const home = $('home');
      home.classList.add('pre');
      home.hidden = false;
      const img = $('cover');
      if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; });
      try { await img.decode(); } catch { /* déjà décodée */ }
      await sleep(120);
      const r = img.getBoundingClientRect();
      const off = document.createElement('canvas');
      const octx = off.getContext('2d');

      // --- phase B : la couverture se reconstruit pixel par pixel ---
      await animate(1700, p => {
        const e = 1 - Math.pow(1 - p, 3);
        const blk = Math.max(1, Math.round(44 * Math.pow(1 - e, 2)));
        const pw = Math.max(1, Math.round(r.width / blk)), ph = Math.max(1, Math.round(r.height / blk));
        off.width = pw; off.height = ph;
        octx.drawImage(img, 0, 0, pw, ph);
        ctx.fillStyle = '#050608';
        ctx.fillRect(0, 0, W, H);
        ctx.imageSmoothingEnabled = blk <= 1;
        ctx.drawImage(off, 0, 0, pw, ph, r.left, r.top, r.width, r.height);
        const q = p * 1.15;
        for (let k = 0; k < n; k++) {
          const t = t2[k];
          if (t > q) {
            ctx.fillStyle = (t - q < 0.06) ? CY : '#050608';
            ctx.fillRect((k % cols) * S, Math.floor(k / cols) * S, S, S);
          }
        }
      });

      home.classList.remove('pre');
      cv.style.transition = 'opacity .45s ease';
      cv.style.opacity = '0';
      await sleep(470);
      cv.style.display = 'none';
      cv.style.transition = '';
      $('term').classList.remove('glitch');
      resolve();
    });
  }

  function animate(ms, draw) {
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / ms);
        draw(p);
        p < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
  }

  async function playIntro() {
    const run = ++introRun;
    skipped = false;
    $('skip').hidden = false;
    $('reader').hidden = true;
    $('home').hidden = true;
    $('intro').hidden = false;
    load(0);
    if (reduce) { showHome(); return; }
    await typeIntro(run);
    if (run !== introRun || skipped) return;
    skipped = true;
    $('skip').hidden = true;
    store.set(SEEN, '1');
    await pixelTransition();
    focusRead();
  }

  $('skip').addEventListener('click', async () => {
    if (skipped) return;
    skipped = true;
    $('skip').hidden = true;
    store.set(SEEN, '1');
    await pixelTransition();
    focusRead();
  });

  /* ================= 3. ACCUEIL ================= */
  function showHome() {
    introRun++;
    $('intro').hidden = true;
    $('reader').hidden = true;
    $('home').classList.remove('pre');
    $('home').hidden = false;
    if (location.hash) history.replaceState(null, '', location.pathname);
    updateResume();
    focusRead();
  }
  function focusRead() { setTimeout(() => $('read').focus({ preventScroll: true }), 50); updateResume(); }
  function updateResume() {
    const saved = parseInt(store.get(KEY), 10);
    const btn = $('resume');
    if (saved > 1 && saved <= LAST) { btn.hidden = false; btn.textContent = `Reprendre page ${saved}`; btn.dataset.page = saved; }
    else btn.hidden = true;
  }

  $('read').addEventListener('click', () => openReader(1));
  $('resume').addEventListener('click', e => openReader(parseInt(e.currentTarget.dataset.page, 10) || 1));
  $('replay').addEventListener('click', playIntro);

  // légère inclinaison 3D de la couverture (souris)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
    const wrap = $('coverWrap'), cover = $('cover');
    let raf = 0;
    wrap.addEventListener('pointermove', e => {
      const b = cover.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        cover.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
        cover.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
      });
    });
    wrap.addEventListener('pointerleave', () => { cover.style.setProperty('--ry', '0deg'); cover.style.setProperty('--rx', '0deg'); });
  }

  /* ================= 4. LECTEUR ================= */
  const reader = $('reader'), stage = $('stage'), book = $('book');
  const baseImg = $('baseImg'), flipImg = $('flipImg'), flip = $('flip');
  const shade = $('shade'), gloss = $('gloss'), back = $('back');
  let idx = 1, busy = false, lastTurn = 0, calmTimer = 0;

  function openReader(page) {
    introRun++;
    $('intro').hidden = true;
    $('home').hidden = true;
    reader.hidden = false;
    show(clamp(page, 0, LAST));
    wake();
    if (store.get('null-t1-hint')) $('hint').style.display = 'none';
  }

  function show(i) {
    idx = i;
    baseImg.src = src(i);
    baseImg.alt = i === 0 ? 'Couverture' : `Page ${i}`;
    flip.style.visibility = 'hidden';
    shade.style.opacity = '0';
    $('count').textContent = i === 0 ? 'Couverture' : `${i} / ${LAST}`;
    $('range').value = i;
    const chap = $('chap');
    let cur = '0';
    for (const o of chap.options) if (+o.value <= i) cur = o.value;
    chap.value = cur;
    if (i > 0) store.set(KEY, String(i));
    history.replaceState(null, '', `#p${i}`);
    preloadAround(i);
  }

  function setAngle(a) {              // a ∈ [-180, 0]
    flip.style.transform = `rotateY(${a.toFixed(2)}deg)`;
    const t = Math.abs(a) / 180;
    shade.style.opacity = (0.55 * (1 - t)).toFixed(3);
    gloss.style.opacity = (Math.sin(t * Math.PI) * 0.95).toFixed(3);
    back.style.opacity = clamp((180 - Math.abs(a)) / 35, 0, 1).toFixed(3);
  }

  // prépare un tour de page ; renvoie null s'il n'y a pas de page
  function begin(dir) {
    const target = idx + dir;
    if (target < 0) return null;
    if (target > LAST) { toast('<b>Fin du tome 1</b><br>La suite arrive bientôt.'); return null; }
    if (dir > 0) {
      flipImg.src = src(idx);
      flip.style.visibility = 'visible';
      setAngle(0);
      baseImg.src = src(target);
      return { dir, target, from: 0, to: -180 };
    }
    flipImg.src = src(target);
    setAngle(-180);
    flip.style.visibility = 'visible';
    return { dir, target, from: -180, to: 0 };
  }

  async function settle(c, done) {
    if (done) {
      if (c.dir < 0) { baseImg.src = src(c.target); try { await baseImg.decode(); } catch {} }
      show(c.target);
    } else {
      if (c.dir > 0) { baseImg.src = src(idx); try { await baseImg.decode(); } catch {} }
      flip.style.visibility = 'hidden';
      shade.style.opacity = '0';
    }
    lastTurn = performance.now();
    busy = false;
  }

  const easeInOut = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  function tween(from, to, ms, ease) {
    if (ms <= 0) { setAngle(to); return Promise.resolve(); }
    return animate(ms, p => setAngle(from + (to - from) * ease(p)));
  }

  async function turn(dir) {
    if (busy) return;
    busy = true;
    const c = begin(dir);
    if (!c) { busy = false; return; }
    await tween(c.from, c.to, reduce ? 0 : 720, easeInOut);
    await settle(c, true);
  }

  async function jump(i) {
    if (busy || i === idx) return;
    await load(i);
    show(i);
  }

  /* ---- glisser (doigt / souris) : la page suit le geste ---- */
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if (busy || e.button > 0) return;
    drag = { x0: e.clientX, y0: e.clientY, t0: performance.now(), axis: null, c: null, p: 0, hist: [] };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
      const d = drag.axis === 'y' ? dy : dx;
      busy = true;
      drag.c = begin(d < 0 ? 1 : -1);
      if (!drag.c) { busy = false; drag = null; return; }
      calm();
    }
    const d = drag.axis === 'y' ? dy : dx;
    const len = drag.axis === 'y' ? book.clientHeight * 0.45 : book.clientWidth * 0.9;
    drag.p = clamp((-d * drag.c.dir) / len, 0, 1);
    drag.hist.push({ t: performance.now(), d });
    if (drag.hist.length > 6) drag.hist.shift();
    setAngle(drag.c.dir > 0 ? -180 * drag.p : -180 * (1 - drag.p));
  });
  const endDrag = async e => {
    if (!drag) return;
    const g = drag; drag = null;
    if (!g.axis) {                      // simple toucher
      const b = book.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width;
      if (x > 0.68) turn(1);
      else if (x < 0.32) turn(-1);
      else toggleUI();
      return;
    }
    if (!g.c) return;
    const h = g.hist, v = h.length > 1 ? (h[h.length - 1].d - h[0].d) / Math.max(1, h[h.length - 1].t - h[0].t) : 0;
    const fling = (-v * g.c.dir) > 0.45;          // geste rapide dans le bon sens
    const done = g.p > 0.32 || (fling && g.p > 0.04);
    const cur = g.c.dir > 0 ? -180 * g.p : -180 * (1 - g.p);
    const to = done ? g.c.to : g.c.from;
    const rest = Math.abs(to - cur) / 180;
    await tween(cur, to, reduce ? 0 : 160 + 420 * rest, easeOut);
    await settle(g.c, done);
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  /* ---- molette / pavé tactile ---- */
  let wAcc = 0, wT = 0;
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    const now = performance.now();
    if (busy || now - lastTurn < 380) { wAcc = 0; wT = now; return; }
    if (now - wT > 220) wAcc = 0;
    wT = now;
    wAcc += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(wAcc) > 40) { const d = wAcc > 0 ? 1 : -1; wAcc = 0; calm(); turn(d); }
  }, { passive: false });

  /* ---- clavier ---- */
  addEventListener('keydown', e => {
    if (reader.hidden) {
      if (!$('intro').hidden && (e.key === 'Escape' || e.key === 'Enter')) $('skip').click();
      return;
    }
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); turn(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); turn(-1); }
    else if (k === 'Home') jump(0);
    else if (k === 'End') jump(LAST);
    else if (k === 'Escape') showHome();
    else if (k === 'f' || k === 'F') toggleFs();
  });

  /* ---- barres, chapitres, curseur, plein écran ---- */
  function wake() { reader.classList.remove('calm'); clearTimeout(calmTimer); calmTimer = setTimeout(calm, 3200); }
  function calm() {
    reader.classList.add('calm');
    clearTimeout(calmTimer);
    if ($('hint').style.display !== 'none') { store.set('null-t1-hint', '1'); setTimeout(() => { $('hint').style.display = 'none'; }, 400); }
  }
  function toggleUI() { reader.classList.contains('calm') ? wake() : calm(); }
  reader.querySelectorAll('.bar').forEach(b => {
    b.addEventListener('pointerdown', e => { e.stopPropagation(); wake(); });
  });
  addEventListener('mousemove', e => { if (!reader.hidden && (e.clientY < 90 || e.clientY > innerHeight - 110)) wake(); });

  $('homeBtn').addEventListener('click', showHome);
  $('chap').addEventListener('change', e => { jump(+e.target.value); wake(); });
  const range = $('range');
  range.addEventListener('input', () => { const v = +range.value; $('count').textContent = v === 0 ? 'Couverture' : `${v} / ${LAST}`; wake(); });
  range.addEventListener('change', () => jump(+range.value));

  const fsBtn = $('fs');
  const canFs = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  if (!canFs) fsBtn.hidden = true;
  function toggleFs() {
    const d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (el.requestFullscreen || el.webkitRequestFullscreen).call(el).catch?.(() => {});
  }
  fsBtn.addEventListener('click', toggleFs);

  let toastT = 0;
  function toast(html) {
    const t = $('toast');
    t.innerHTML = html;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2400);
  }

  /* ================= démarrage ================= */
  const m = /^#p(\d+)$/.exec(location.hash);
  if (m) openReader(parseInt(m[1], 10));
  else playIntro();

  addEventListener('hashchange', () => {
    const h = /^#p(\d+)$/.exec(location.hash);
    if (h && +h[1] !== idx) { if (reader.hidden) openReader(+h[1]); else jump(clamp(+h[1], 0, LAST)); }
  });
})();
