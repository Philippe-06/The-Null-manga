/* THE NULL · lecteur en ligne (tomes 1 à 4)
   Intro (texte qui s'écrit) → pixelisation → couverture → lecteur à pages qui tournent */
(() => {
  'use strict';

  // 0 = couverture, 1-82 = pages, 83 = « À suivre »
  const TOMES = {
    1: { title: 'Déconnecté', dir: '/pages/', last: 83, pages: 82, thumbs: '/thumbs/t1.webp',
         desc: 'Cotonou, 2079. Philippe, rejeté par la Clé, est le seul à se souvenir de ceux que les Effaceurs font disparaître.',
         chap: [[0, 'Couverture'], [1, 'Chapitre 1 · Déconnecté'], [20, 'Chapitre 2 · Le Réveil'], [41, 'Chapitre 3 · La Cellule Fâ'], [56, 'Chapitre 4 · La Nuit des Brèches'], [83, 'À suivre']] },
    2: { title: 'Agoo', dir: '/pages/t2/', last: 83, pages: 82, thumbs: '/thumbs/t2.webp',
         desc: 'Les mains captent, les pieds frappent. Un piège sur le Pont-Haut, deux Généraux… et Kuon.',
         chap: [[0, 'Couverture'], [1, 'Fichier Fâ #00 · Philippe'], [2, 'Chapitre 5 · Agoo'], [21, 'Fichier Fâ #01 · L\'Àṣẹ'], [22, 'Chapitre 6 · Le Traceur'], [41, 'Fichier Fâ #02 · Agoo et les Clauses'], [42, 'Chapitre 7 · Le Pont-Haut'], [65, 'Fichier Fâ #03 · Kuon'], [66, 'Chapitre 8 · Éraflure'], [83, 'À suivre · Tome 3']] },
    3: { title: 'Signal perdu', dir: '/pages/t3/', last: 81, pages: 80, thumbs: '/thumbs/t3p.webp',
         desc: 'Le NULL est mort. Ses amis continuent sans lui… et une silhouette en capuche rôde la nuit.',
         chap: [[0, 'Couverture'], [1, 'Fichier Fâ #04 · Les effacés'], [2, 'Chapitre 9 · Après la pluie'], [21, 'Fichier Fâ #05 · Les Matières'], [22, 'Chapitre 10 · Vapeur contre Flamme'], [41, 'Fichier Fâ #06 · La source'], [42, 'Chapitre 11 · Sauvegarde'], [61, 'Fichier Fâ #07 · Sauvegarde'], [62, 'Chapitre 12 · Signal perdu'], [81, 'À suivre · Tome 4']] },
    4: { title: '0x00', dir: '/pages/t4/', last: 82, pages: 80, thumbs: '/thumbs/t4p.webp',
         desc: 'Le NULL revient. Le vrai combat contre Kuon, sous la ville, au pied de la source.',
         chap: [[0, 'Couverture'], [1, 'Fichier Fâ #08 · Le retour'], [2, 'Chapitre 13 · Agoo'], [21, 'Fichier Fâ #09 · Les parents'], [22, 'Chapitre 14 · L\'eau et la pierre'], [41, 'Fichier Fâ #10 · Kuon'], [42, 'Chapitre 15 · Sous la ville'], [61, 'Fichier Fâ #11 · Les 7 points'], [62, 'Chapitre 16 · Remise à zéro'], [74, 'La leçon de Chibi-Philippe'], [81, 'Merci !']] }
  };
  const SOON = {};
  let tome = 1, LAST = 83, PAGES = 82;
  const KEY = (t = tome) => `null-t${t}-page`;
  const SEEN = 'null-t1-intro';
  const src = (i, t = tome) => `${TOMES[t].dir}${String(i).padStart(2, '0')}.webp`;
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
    const k = tome + ':' + i;
    if (!cache.has(k)) {
      const im = new Image();
      im.decoding = 'async';
      im.src = src(i);
      cache.set(k, (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => im));
    }
    return cache.get(k);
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
    $('library').hidden = true;
    if (location.hash) history.replaceState(null, '', location.pathname);
    updateResume();
    focusRead();
  }
  function focusRead() { setTimeout(() => $('read').focus({ preventScroll: true }), 50); updateResume(); }
  function updateResume() {
    const lt = TOMES[+store.get('null-last-tome')] ? +store.get('null-last-tome') : 1;
    const saved = parseInt(store.get(KEY(lt)), 10);
    const btn = $('resume');
    if (saved > 1 && saved <= TOMES[lt].pages) {
      btn.hidden = false; btn.textContent = `Reprendre · tome ${lt}, page ${saved}`;
      btn.dataset.page = saved; btn.dataset.tome = lt;
    } else btn.hidden = true;
  }

  $('read').addEventListener('click', () => openReader(1, 1));
  $('resume').addEventListener('click', e => openReader(parseInt(e.currentTarget.dataset.page, 10) || 1, +e.currentTarget.dataset.tome || 1));
  $('libBtn').addEventListener('click', () => openLibrary());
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

  function setTome(t) {
    t = TOMES[t] ? t : 1;
    if (t === tome && $('chap').options.length) return;
    tome = t; LAST = TOMES[t].last; PAGES = TOMES[t].pages;
    $('chap').innerHTML = TOMES[t].chap.map(([p, n]) => `<option value="${p}">${n}</option>`).join('');
    $('range').max = LAST;
    $('tomeTag').textContent = `Tome ${t}`;
  }

  function openReader(page, t = tome) {
    introRun++;
    setTome(t);
    $('intro').hidden = true;
    $('home').hidden = true;
    $('library').hidden = true;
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
    $('count').textContent = label(i);
    resetZoom(false);
    $('range').value = i;
    const chap = $('chap');
    let cur = '0';
    for (const o of chap.options) if (+o.value <= i) cur = o.value;
    chap.value = cur;
    if (i > 0 && i <= PAGES) { store.set(KEY(), String(i)); store.set('null-last-tome', String(tome)); }
    history.replaceState(null, '', tome === 1 ? `#p${i}` : `#t${tome}p${i}`);
    preloadAround(i);
  }

  function label(i) { return i === 0 ? 'Couverture' : i > PAGES ? 'À suivre' : `${i} / ${PAGES}`; }

  /* ---- zoom ---- */
  const z = { s: 1, tx: 0, ty: 0 };
  function clampZoom() {
    const w = book.offsetWidth * z.s, h = book.offsetHeight * z.s;
    const lx = w > innerWidth ? (w - innerWidth) / 2 + 24 : 0;
    const ly = h > innerHeight ? (h - innerHeight) / 2 + 24 : 0;
    z.tx = clamp(z.tx, -lx, lx); z.ty = clamp(z.ty, -ly, ly);
  }
  function applyZoom(anim) {
    clampZoom();
    if (anim) { book.classList.add('zanim'); setTimeout(() => book.classList.remove('zanim'), 300); }
    book.style.transform = z.s > 1.001 ? `translate3d(${z.tx.toFixed(1)}px,${z.ty.toFixed(1)}px,0) scale(${z.s.toFixed(3)})` : '';
    reader.classList.toggle('zoomed', z.s > 1.001);
  }
  function resetZoom(anim) { z.s = 1; z.tx = 0; z.ty = 0; applyZoom(anim); }
  // zoom vers un facteur s autour d'un point écran (cx, cy)
  function zoomAt(s, cx, cy, anim) {
    s = clamp(s, 1, 4);
    const mx = cx - innerWidth / 2, my = cy - innerHeight / 2;
    z.tx = mx - (mx - z.tx) * (s / z.s);
    z.ty = my - (my - z.ty) * (s / z.s);
    z.s = s;
    if (s <= 1.001) { z.tx = 0; z.ty = 0; }
    applyZoom(anim);
  }
  function toggleZoom(cx = innerWidth / 2, cy = innerHeight / 2) {
    if (z.s > 1.001) resetZoom(true); else zoomAt(2.2, cx, cy, true);
  }

  /* ---- sens de lecture : manga (droite → gauche) par défaut ---- */
  let rtl = store.get('null-dir') !== 'ltr';
  function applyDir() {
    book.classList.toggle('rtl', rtl);
    $('dirBtn').textContent = rtl ? 'Manga ←' : 'Occidental →';
    $('dirBtn').setAttribute('aria-label', rtl ? 'Sens de lecture : manga, de droite à gauche' : 'Sens de lecture : occidental, de gauche à droite');
    $('hint').textContent = rtl
      ? 'Sens manga : glisse vers la droite ou touche le bord gauche pour tourner · Pince pour zoomer'
      : 'Glisse vers la gauche ou touche le bord droit pour tourner · Pince pour zoomer';
  }

  function setAngle(a) {              // a ∈ [-180, 0]
    flip.style.transform = `rotateY(${(rtl ? -a : a).toFixed(2)}deg)`;
    const t = Math.abs(a) / 180;
    shade.style.opacity = (0.55 * (1 - t)).toFixed(3);
    gloss.style.opacity = (Math.sin(t * Math.PI) * 0.95).toFixed(3);
    back.style.opacity = clamp((180 - Math.abs(a)) / 35, 0, 1).toFixed(3);
  }

  // prépare un tour de page ; renvoie null s'il n'y a pas de page
  function begin(dir) {
    const target = idx + dir;
    if (target < 0) return null;
    if (target > LAST) {
      if (TOMES[tome + 1]) { const nt = tome + 1; toast(`<b>Tome ${nt} · ${TOMES[nt].title}</b><br>Bonne lecture !`); setTimeout(() => openReader(0, nt), 60); }
      else toast(`<b>Fin du tome ${tome}</b><br>La suite arrive bientôt.`);
      return null;
    }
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

  /* ---- gestes : glisser pour tourner, pincer / double-toucher pour zoomer ---- */
  const pts = new Map();
  let drag = null, pinch = null, pan = null, lastTap = { t: 0, x: 0, y: 0 }, tapTimer = 0;

  function cancelDrag() {
    if (drag && drag.c) { setAngle(drag.c.from); settle(drag.c, false); }
    drag = null;
  }
  function tap(e) {
    const now = performance.now();
    const dbl = now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40;
    lastTap = { t: dbl ? 0 : now, x: e.clientX, y: e.clientY };
    if (dbl) { clearTimeout(tapTimer); toggleZoom(e.clientX, e.clientY); return; }
    if (z.s > 1.001) return;                       // zoomé : on attend un éventuel double-toucher
    const b = book.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const right = x > 0.68, left = x < 0.32;
    if (right) turn(rtl ? -1 : 1);
    else if (left) turn(rtl ? 1 : -1);
    else { clearTimeout(tapTimer); tapTimer = setTimeout(toggleUI, 280); }
  }

  stage.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);
    if (pts.size === 2) {                          // début du pincement
      cancelDrag(); pan = null;
      const [p1, p2] = [...pts.values()];
      pinch = { d0: Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1, s0: z.s, tx0: z.tx, ty0: z.ty,
        mx0: (p1.x + p2.x) / 2 - innerWidth / 2, my0: (p1.y + p2.y) / 2 - innerHeight / 2 };
      return;
    }
    if (pts.size > 2 || busy) return;
    if (z.s > 1.001) { pan = { x0: e.clientX, y0: e.clientY, tx0: z.tx, ty0: z.ty, moved: false }; return; }
    drag = { x0: e.clientX, y0: e.clientY, axis: null, c: null, p: 0, hist: [] };
  });

  stage.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch) {
      if (pts.size < 2) return;
      const [p1, p2] = [...pts.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const s = clamp(pinch.s0 * d / pinch.d0, 1, 4);
      const mx = (p1.x + p2.x) / 2 - innerWidth / 2, my = (p1.y + p2.y) / 2 - innerHeight / 2;
      z.tx = mx - (pinch.mx0 - pinch.tx0) * (s / pinch.s0);
      z.ty = my - (pinch.my0 - pinch.ty0) * (s / pinch.s0);
      z.s = s;
      applyZoom(false);
      return;
    }
    if (pan) {
      const dx = e.clientX - pan.x0, dy = e.clientY - pan.y0;
      if (Math.hypot(dx, dy) > 6) pan.moved = true;
      z.tx = pan.tx0 + dx; z.ty = pan.ty0 + dy;
      applyZoom(false);
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
      drag.sgn = drag.axis === 'x' && rtl ? -1 : 1;   // sens manga : glisser vers la droite = page suivante
      const d = (drag.axis === 'y' ? dy : dx) * drag.sgn;
      busy = true;
      drag.c = begin(d < 0 ? 1 : -1);
      if (!drag.c) { busy = false; drag = null; return; }
      calm();
    }
    const d = (drag.axis === 'y' ? dy : dx) * drag.sgn;
    const len = drag.axis === 'y' ? book.clientHeight * 0.45 : book.clientWidth * 0.9;
    drag.p = clamp((-d * drag.c.dir) / len, 0, 1);
    drag.hist.push({ t: performance.now(), d });
    if (drag.hist.length > 6) drag.hist.shift();
    setAngle(drag.c.dir > 0 ? -180 * drag.p : -180 * (1 - drag.p));
  });

  const endPointer = async e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pinch) {
      if (pts.size < 2) {
        pinch = null;
        if (z.s < 1.08) resetZoom(true);
        // le doigt restant peut continuer à déplacer la page zoomée
        if (pts.size === 1 && z.s > 1.001) { const p = [...pts.values()][0]; pan = { x0: p.x, y0: p.y, tx0: z.tx, ty0: z.ty, moved: true }; }
      }
      return;
    }
    if (pan) { const g = pan; pan = null; if (!g.moved && e.type === 'pointerup') tap(e); return; }
    if (!drag) return;
    const g = drag; drag = null;
    if (!g.axis) { if (e.type === 'pointerup') tap(e); return; }
    if (!g.c) return;
    const h = g.hist, v = h.length > 1 ? (h[h.length - 1].d - h[0].d) / Math.max(1, h[h.length - 1].t - h[0].t) : 0;
    const fling = (-v * g.sgn * g.c.dir) > 0.45;          // geste rapide dans le bon sens
    const done = g.p > 0.32 || (fling && g.p > 0.04);
    const cur = g.c.dir > 0 ? -180 * g.p : -180 * (1 - g.p);
    const to = done ? g.c.to : g.c.from;
    const rest = Math.abs(to - cur) / 180;
    await tween(cur, to, reduce ? 0 : 160 + 420 * rest, easeOut);
    await settle(g.c, done);
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('dblclick', e => e.preventDefault());

  /* ---- molette / pavé tactile ---- */
  let wAcc = 0, wT = 0;
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    if (e.ctrlKey) { zoomAt(z.s * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY, false); return; }   // pincement pavé tactile / Ctrl+molette
    if (z.s > 1.001) { z.tx -= e.deltaX; z.ty -= e.deltaY; applyZoom(false); return; }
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
      if (!$('library').hidden && e.key === 'Escape') { if (!$('tomeView').hidden) showTomes(); else showHome(); return; }
      if (!$('intro').hidden && (e.key === 'Escape' || e.key === 'Enter')) $('skip').click();
      return;
    }
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    const k = e.key;
    const fwd = ['ArrowDown', 'PageDown', ' ', rtl ? 'ArrowLeft' : 'ArrowRight'];
    const bwd = ['ArrowUp', 'PageUp', rtl ? 'ArrowRight' : 'ArrowLeft'];
    if (fwd.includes(k)) { e.preventDefault(); resetZoom(false); turn(1); }
    else if (bwd.includes(k)) { e.preventDefault(); resetZoom(false); turn(-1); }
    else if (k === '+' || k === '=') zoomAt(z.s * 1.4, innerWidth / 2, innerHeight / 2, true);
    else if (k === '-') zoomAt(z.s / 1.4, innerWidth / 2, innerHeight / 2, true);
    else if (k === '0') resetZoom(true);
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

  $('homeBtn').addEventListener('click', () => openLibrary(tome));
  $('dirBtn').addEventListener('click', () => { rtl = !rtl; store.set('null-dir', rtl ? 'rtl' : 'ltr'); applyDir(); wake(); });
  applyDir();
  $('zoomBtn').addEventListener('click', () => { toggleZoom(); wake(); });
  addEventListener('resize', () => applyZoom(false));
  $('chap').addEventListener('change', e => { jump(+e.target.value); wake(); });
  const range = $('range');
  range.addEventListener('input', () => { $('count').textContent = label(+range.value); wake(); });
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

  /* ================= 5. BIBLIOTHÈQUE + RECHERCHE ================= */
  const lib = $('library'), search = $('search');
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function openLibrary(t) {
    introRun++;
    $('intro').hidden = true; $('home').hidden = true; reader.hidden = true;
    lib.hidden = false;
    if (location.hash) history.replaceState(null, '', location.pathname);
    if (t && TOMES[t]) showTome(t); else showTomes();
  }
  function showTomes() {
    $('tomeView').hidden = true; $('tomeWrap').hidden = false;
    renderSearch(search.value);
    setTimeout(() => search.focus({ preventScroll: true }), 30);
  }
  function card(t) {
    const T = TOMES[t];
    return `<button class="tcard" data-tome="${t}" type="button">
      <img src="${src(0, t)}" alt="" loading="lazy" width="1240" height="1754">
      <span class="tnum">TOME ${t}</span><span class="tname">${T.title}</span><span class="tdesc">${T.desc}</span>
      <span class="tpages">${T.pages} pages · ${T.chap.filter(c => /^Chapitre/.test(c[1])).length} chapitres</span></button>`;
  }
  function renderSearch(q) {
    const box = $('tomeList'), n = norm(q.trim());
    let html = '';
    // « t2 17 », « tome 2 page 17 », « 17 »
    const m = /^(?:t(?:ome)?\s*(\d+)[\s,·-]*)?(?:p(?:age)?\s*)?(\d{1,2})$/.exec(n);
    if (n && m) {
      const t = TOMES[+m[1]] ? +m[1] : (m[1] ? 0 : tome);
      const p = +m[2];
      if (t && p <= TOMES[t].last) html += `<button class="hit" data-tome="${t}" data-page="${p}" type="button">Aller au tome ${t}, page ${p} ›</button>`;
    }
    if (n && !m) {
      for (const t of Object.keys(TOMES)) for (const [p, name] of TOMES[t].chap) {
        if (norm(name).includes(n)) html += `<button class="hit" data-tome="${t}" data-page="${p}" type="button">Tome ${t} · ${name} <small>page ${p}</small> ›</button>`;
      }
    }
    const tomes = Object.keys(TOMES).filter(t => !n || m || norm(`tome ${t} ${TOMES[t].title} ${TOMES[t].desc} ${TOMES[t].chap.map(c => c[1]).join(' ')}`).includes(n));
    html += `<div class="tgrid">${tomes.map(card).join('')}`;
    if (!n) for (const t of Object.keys(SOON)) html += `<div class="tcard soon"><img src="${SOON[t].cover}" alt="" loading="lazy" width="620" height="877"><span class="tnum">TOME ${t}</span><span class="tname">${SOON[t].title}</span><span class="tdesc">Bientôt…</span></div>`;
    html += '</div>';
    if (n && !tomes.length && !html.includes('hit')) html = '<p class="none">Aucun résultat. Essaie « tome 2 », « Kuon », « Pont-Haut » ou « t2 17 ».</p>';
    box.innerHTML = html;
  }
  function showTome(t) {
    const T = TOMES[t];
    $('tomeWrap').hidden = true; $('tomeView').hidden = false;
    $('tvTitle').textContent = `Tome ${t} · ${T.title}`;
    $('tvRead').onclick = () => openReader(0, +t);
    $('tvChaps').innerHTML = T.chap.map(([p, n]) => `<button class="chip" data-tome="${t}" data-page="${p}" type="button">${n}</button>`).join('');
    const cols = 12, rows = Math.ceil((T.last + 1) / cols);
    let g = '';
    for (let i = 0; i <= T.last; i++) {
      const x = (i % cols) / (cols - 1) * 100, y = Math.floor(i / cols) / (rows - 1) * 100;
      g += `<button class="thumb" data-tome="${t}" data-page="${i}" type="button" aria-label="${i === 0 ? 'Couverture' : i > T.pages ? 'À suivre' : 'Page ' + i}" style="background-image:url(${T.thumbs});background-size:${cols * 100}% ${rows * 100}%;background-position:${x}% ${y}%"><span>${i === 0 ? 'C' : i > T.pages ? '›' : i}</span></button>`;
    }
    $('tvGrid').innerHTML = g;
    lib.scrollTop = 0;
  }
  search.addEventListener('input', () => renderSearch(search.value));
  lib.addEventListener('click', e => {
    const b = e.target.closest('[data-tome]');
    if (!b || b.classList.contains('soon')) return;
    if (b.dataset.page !== undefined) openReader(+b.dataset.page, +b.dataset.tome);
    else showTome(+b.dataset.tome);
  });
  $('libBack').addEventListener('click', () => { if (!$('tomeView').hidden) showTomes(); else showHome(); });

  /* ================= démarrage ================= */
  const HASH = /^#(?:t(\d+))?p(\d+)$/;
  const m = HASH.exec(location.hash);
  if (m) openReader(parseInt(m[2], 10), +(m[1] || 1));
  else if (location.hash === '#bibliotheque') openLibrary();
  else playIntro();

  addEventListener('hashchange', () => {
    const h = HASH.exec(location.hash);
    if (!h) return;
    const t = +(h[1] || 1), p = +h[2];
    if (reader.hidden || t !== tome) openReader(p, t); else if (p !== idx) jump(clamp(p, 0, LAST));
  });
})();
