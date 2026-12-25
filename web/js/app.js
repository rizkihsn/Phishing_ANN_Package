(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const fmt = (n) => Number(n).toLocaleString('id-ID');
  const pct = (x, d = 1) => (x * 100).toFixed(d).replace('.', ',') + '%';

  /* ---------- definisi fitur ---------- */
  const GROUPS = [
    ['Struktur URL', [
      ['UsingIP', 'Alamat IP di URL', 'Domain berupa angka IP'],
      ['LongURL', 'Panjang URL', 'Makin panjang makin mencurigakan'],
      ['ShortURL', 'Layanan URL pendek', 'bit.ly, tinyurl, dan sejenisnya'],
      ['Symbol@', 'Simbol @ di URL', 'Browser mengabaikan teks sebelum @'],
      ['Redirecting//', "Pengalihan lewat '//'", 'Posisi // yang tidak wajar'],
      ['PrefixSuffix-', "Tanda '-' di domain", 'Meniru merek, mis. paypal-secure'],
      ['SubDomains', 'Jumlah subdomain', 'Terlalu banyak titik di domain'],
      ['HTTPSDomainURL', "Kata 'https' di nama domain", 'Trik agar tampak aman'],
      ['AbnormalURL', 'URL tidak wajar', 'Nama host tidak cocok dengan data WHOIS']]],
    ['Domain & keamanan', [
      ['HTTPS', 'Sertifikat HTTPS', 'Penerbit tepercaya dan usia sertifikat'],
      ['DomainRegLen', 'Masa registrasi domain', 'Domain phishing jarang didaftar lama'],
      ['NonStdPort', 'Port non-standar', 'Port yang seharusnya tertutup terbuka'],
      ['AgeofDomain', 'Umur domain', 'Domain baru lebih berisiko'],
      ['DNSRecording', 'Catatan DNS', 'Tidak ada catatan DNS untuk domain'],
      ['WebsiteForwarding', 'Jumlah redirect', 'Banyak pengalihan halaman']]],
    ['Konten halaman', [
      ['Favicon', 'Favicon dari domain lain', 'Ikon dimuat dari luar domain'],
      ['RequestURL', 'Objek dari domain lain', 'Gambar/video dimuat dari luar'],
      ['AnchorURL', 'Tautan <a> ke domain lain', 'Atau tautan kosong (#)'],
      ['LinksInScriptTags', 'Tautan di tag Meta/Script/Link', 'Banyak yang menuju domain lain'],
      ['ServerFormHandler', 'Penangan form (SFH)', 'Kosong atau menuju domain lain'],
      ['InfoEmail', 'Form mengirim ke email', 'Memakai mail() atau mailto:'],
      ['StatusBarCust', 'Status bar diubah', 'onMouseOver menyembunyikan URL asli'],
      ['DisableRightClick', 'Klik kanan dinonaktifkan', 'Menyembunyikan kode sumber'],
      ['UsingPopupWindow', 'Pop-up berisi form', 'Meminta data lewat jendela pop-up'],
      ['IframeRedirection', 'Iframe tersembunyi', 'Frame tanpa batas (frameBorder)']]],
    ['Reputasi', [
      ['WebsiteTraffic', 'Lalu lintas situs', 'Peringkat Alexa rendah atau tidak ada'],
      ['PageRank', 'PageRank', 'Skor kepercayaan halaman'],
      ['GoogleIndex', 'Terindeks Google', 'Situs phishing sering belum terindeks'],
      ['LinksPointingToPage', 'Tautan masuk (backlink)', 'Sedikit atau tidak ada'],
      ['StatsReport', 'Laporan statistik', 'Host/IP masuk daftar phishing']]]
  ];
  const OPT = { 1: '1', 0: '0', '-1': '-1' };

  let net = null, metrics = null, rawNames = [], allowed = {}, state = {};

  /* ---------- reveal, rail, orb ---------- */
  const sections = $$('main > section');
  const rail = $('.rail');
  sections.forEach((s) => {
    const a = document.createElement('a');
    a.href = '#' + s.id; a.textContent = s.dataset.label; a.dataset.for = s.id;
    rail.appendChild(a);
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal, .road').forEach((n) => io.observe(n));

  const orbMain = $('.orb-main'), orbA = $('.orb-a'), orbB = $('.orb-b');
  const cur = { x: 62, y: 50, s: 1.05, h: 0 };
  let anchors = [], tgt = { x: 62, y: 50, s: 1.05, h: 0 };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function measure() { anchors = sections.map((s) => ({ top: s.offsetTop, orb: s.dataset.orb.split(',').map(Number) })); }
  function updateTarget() {
    const y = window.scrollY;
    let i = 0;
    for (let k = 0; k < anchors.length; k++) if (anchors[k].top <= y + 1) i = k;
    const a = anchors[i], b = anchors[Math.min(i + 1, anchors.length - 1)];
    const span = Math.max(1, b.top - a.top);
    const t = i === anchors.length - 1 ? 0 : smooth(0.1, 0.9, (y - a.top) / span);
    const L = (k) => a.orb[k] + (b.orb[k] - a.orb[k]) * t;
    tgt = { x: L(0), y: L(1), s: L(2), h: L(3) };
    const act = (y + innerHeight * 0.4 >= anchors[i].top) ? i : 0;
    $$('a', rail).forEach((n, k) => n.classList.toggle('on', k === act));
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(ts) {
    const k = reduce ? 1 : 0.07;
    for (const p in cur) cur[p] += (tgt[p] - cur[p]) * k;
    const w = innerWidth, h = innerHeight, tt = ts / 1000;
    const bob = Math.sin(tt * 0.6) * 10;
    const blur = cur.s > 1.3 ? (cur.s - 1.3) * 7 : 0;
    orbMain.style.transform = `translate(${cur.x / 100 * w}px,${cur.y / 100 * h + bob}px) scale(${cur.s})`;
    orbMain.style.filter = `hue-rotate(${cur.h}deg) blur(${blur}px)`;
    const sy = window.scrollY;
    const ax = (0.12 + 0.5 * ((cur.x / 100 + 0.35) % 1)) * w, ay = (((0.78 - sy * 0.00007) % 1 + 1) % 1 * 0.6 + 0.15) * h + Math.sin(tt * 0.9) * 14;
    orbA.style.transform = `translate(${ax}px,${ay}px) scale(${0.8 + 0.4 * Math.sin(tt * 0.4)})`;
    const bx = (1 - cur.x / 100 * 0.6) * w * 0.9, by = (0.2 + 0.55 * (cur.y / 100)) * h + Math.cos(tt * 0.7) * 12;
    orbB.style.transform = `translate(${bx}px,${by}px) scale(${0.5 + 0.2 * Math.cos(tt * 0.5)})`;
    orbA.style.filter = `hue-rotate(${cur.h}deg)`; orbB.style.filter = `hue-rotate(${-cur.h}deg) blur(1px)`;
    requestAnimationFrame(frame);
  }
  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', () => { measure(); updateTarget(); drawRing(true); });
  window.addEventListener('load', () => { measure(); updateTarget(); });
  measure(); updateTarget(); requestAnimationFrame(frame);

  /* ---------- jaringan (SVG) ---------- */
  (function buildNet() {
    const svg = $('#net');
    const cols = [{ n: 9, x: 70, l: 'Input 46' }, { n: 8, x: 195, l: 'Dense 64' }, { n: 7, x: 320, l: 'Dense 32' }, { n: 6, x: 445, l: 'Dense 16' }, { n: 1, x: 570, l: 'Sigmoid' }];
    const pos = cols.map((c) => Array.from({ length: c.n }, (_, i) => ({ x: c.x, y: 210 + (i - (c.n - 1) / 2) * 36 })));
    const gE = el('g', {}, svg);
    for (let c = 0; c < cols.length - 1; c++)
      pos[c].forEach((a) => pos[c + 1].forEach((b) => el('line', { class: 'edge', x1: a.x, y1: a.y, x2: b.x, y2: b.y }, gE)));
    pos.forEach((col, c) => col.forEach((p) => el('circle', { class: 'node' + (c === cols.length - 1 ? ' out' : ''), cx: p.x, cy: p.y, r: c === cols.length - 1 ? 11 : 7 }, svg)));
    cols.forEach((c) => { const t = el('text', { x: c.x, y: 405, 'text-anchor': 'middle' }, svg); t.textContent = c.l; });
    for (let k = 0; k < 14; k++) {
      let c = 0, path = '';
      const pts = [];
      let idx = Math.floor(Math.random() * pos[0].length);
      pts.push(pos[0][idx]);
      for (c = 1; c < cols.length; c++) { idx = Math.floor(Math.random() * pos[c].length); pts.push(pos[c][idx]); }
      path = 'M' + pts.map((p) => p.x + ' ' + p.y).join(' L');
      const dot = el('circle', { class: 'pulse', r: 3 }, svg);
      const an = el('animateMotion', { dur: (3 + Math.random() * 2).toFixed(1) + 's', begin: (Math.random() * 4).toFixed(1) + 's', repeatCount: 'indefinite', path }, dot);
      el('animate', { attributeName: 'opacity', values: '0;1;1;0', dur: an.getAttribute('dur'), begin: an.getAttribute('begin'), repeatCount: 'indefinite' }, dot);
    }
  })();

  /* ---------- alur kerja ---------- */
  (function buildRoad() {
    const steps = [
      ['01 Dataset', 'Phishing Website Detector dari Kaggle'],
      ['02 Pembersihan', 'Buang kolom Index dan baris duplikat'],
      ['03 Encoding', 'Label Encoder, One-Hot, StandardScaler'],
      ['04 Training', 'ANN 3 hidden layer, Adam, EarlyStopping'],
      ['05 Evaluasi', 'Kurva, confusion matrix, classification report'],
      ['06 Deploy', 'Bobot model diekspor ke JSON, berjalan di Vercel']
    ];
    const path = $('#roadPath'); path.setAttribute('pathLength', 1);
    const fr = [0.0, 0.19, 0.38, 0.58, 0.78, 0.95], total = 1;
    const real = path.getTotalLength ? path : null;
    // pathLength dinormalisasi untuk animasi; hitung posisi dengan panjang nyata
    const clone = path.cloneNode(); clone.removeAttribute('pathLength');
    const tmp = el('svg', {}); tmp.style.cssText = 'position:absolute;width:0;height:0'; document.body.appendChild(tmp); tmp.appendChild(clone);
    const L = clone.getTotalLength();
    const ol = $('#roadNodes');
    steps.forEach((s, i) => {
      const p = clone.getPointAtLength(L * fr[i]);
      const li = document.createElement('li');
      li.style.left = (p.x / 10) + '%'; li.style.top = (p.y / 260 * 100) + '%';
      li.style.transitionDelay = (0.4 + i * 0.35) + 's';
      if (i === steps.length - 1) { li.style.textAlign = 'right'; li.style.marginLeft = '-134px'; }
      li.innerHTML = `<b>${s[0]}</b><span>${s[1]}</span>`;
      ol.appendChild(li);
    });
    tmp.remove(); void total; void real;
  })();

  /* ---------- cincin partikel (kontak) ---------- */
  const ring = $('#ring'), rctx = ring.getContext('2d');
  let parts = [], ringOn = false, rw = 0, rh = 0;
  function drawRing(resize) {
    if (resize) {
      const d = Math.min(devicePixelRatio || 1, 2);
      rw = ring.clientWidth; rh = ring.clientHeight; ring.width = rw * d; ring.height = rh * d; rctx.setTransform(d, 0, 0, d, 0, 0);
    }
  }
  drawRing(true);
  for (let i = 0; i < 900; i++) parts.push({ a: Math.random() * 6.283, r: 0.78 + Math.pow(Math.random(), 1.6) * 0.5, s: 0.7 + Math.random() * 1.8, v: (0.04 + Math.random() * 0.12) * (Math.random() < .5 ? 1 : 1), c: Math.random() });
  new IntersectionObserver((e) => { ringOn = e[0].isIntersecting; if (ringOn) loopRing(); }, { threshold: 0.05 }).observe($('#contact'));
  function loopRing() {
    if (!ringOn) return;
    rctx.clearRect(0, 0, rw, rh);
    const cx = rw * 0.72, cy = rh * 0.68, A = Math.min(rw, rh) * 0.62, B = A * 0.24, tilt = -0.18;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (const p of parts) {
      p.a += p.v * 0.012 * (1.4 - p.r * 0.6);
      const x = Math.cos(p.a) * A * p.r, y = Math.sin(p.a) * B * p.r;
      const X = cx + x * ct - y * st, Y = cy + x * st + y * ct;
      const back = Math.sin(p.a) < 0 ? 0.45 : 1;
      rctx.fillStyle = p.c < 0.6 ? `rgba(196,181,253,${0.55 * back})` : `rgba(232,121,249,${0.5 * back})`;
      rctx.fillRect(X, Y, p.s, p.s);
    }
    requestAnimationFrame(loopRing);
  }

  /* ---------- analyzer ---------- */
  function buildFields() {
    const root = $('#fields');
    GROUPS.forEach(([g, items]) => {
      const h = document.createElement('div'); h.className = 'grp'; h.textContent = g; root.appendChild(h);
      items.forEach(([key, title, hint]) => {
        const vals = (allowed[key] || [-1, 0, 1]).slice().sort((a, b) => b - a);
        const row = document.createElement('div'); row.className = 'field'; row.dataset.key = key;
        row.innerHTML = `<div class="t">${title}<small>${hint}</small></div><div class="seg">${vals.map((v) => `<button type="button" data-v="${v}" title="Kode dataset: ${v}">${OPT[v]}</button>`).join('')}</div>`;
        root.appendChild(row);
      });
    });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      state[b.closest('.field').dataset.key] = Number(b.dataset.v);
      render(true);
    });
  }
  const toRaw = (s) => rawNames.map((n) => s[n]);
  function setState(vals) { rawNames.forEach((n, i) => { state[n] = vals[i]; }); render(true); }
  function render(animate) {
    $$('.field').forEach((r) => $$('button', r).forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === state[r.dataset.key])));
    const raw = toRaw(state), p = net.pPhishing(raw);
    const arc = $('#gArc'), C = 515.2;
    const kind = p >= 0.5 ? 'bad' : p >= 0.35 ? 'warn' : 'ok';
    const col = { bad: 'var(--bad)', warn: 'var(--warn)', ok: 'var(--ok)' }[kind];
    arc.style.stroke = col; arc.style.color = col; arc.style.strokeDashoffset = C * (1 - p);
    $('#gPct').textContent = pct(p, 1);
    const v = $('#verdict'); v.className = 'verdict ' + kind;
    v.textContent = { bad: 'TERINDIKASI PHISHING', warn: 'WASPADA', ok: 'KEMUNGKINAN SAH' }[kind];
    $('#verdictSub').textContent = kind === 'bad' ? 'Probabilitas phishing di atas ambang 50%.' : kind === 'warn' ? 'Di bawah ambang 50%, tetapi cukup dekat. Periksa manual.' : 'Probabilitas phishing rendah menurut model.';
    // pengaruh tiap sinyal: seberapa turun risiko jika sinyal itu bernilai lain
    const rows = [];
    rawNames.forEach((n, i) => {
      let best = 0;
      allowed[n].forEach((v) => {
        if (v === state[n]) return;
        const alt = raw.slice(); alt[i] = v;
        best = Math.max(best, p - net.pPhishing(alt));
      });
      if (best > 0.005) rows.push({ n, d: best });
    });
    rows.sort((a, b) => b.d - a.d);
    const top = rows.slice(0, 5), max = top.length ? top[0].d : 1;
    const titles = {}; GROUPS.forEach(([, it]) => it.forEach(([k, t]) => { titles[k] = t; }));
    $('#factors').innerHTML = top.length ? top.map((r) => `<li><span>${titles[r.n]}</span><em>-${(r.d * 100).toFixed(1).replace('.', ',')} poin</em><div class="bar"><i style="width:${(r.d / max * 100).toFixed(0)}%"></i></div></li>`).join('') : '<li class="none">Tidak ada sinyal yang menaikkan risiko secara berarti.</li>';
  }
  function preset(kind) {
    const S = metrics.samples;
    const pick = (lab) => { const a = S.filter((s) => s.label === lab); return a[Math.floor(Math.random() * a.length)].values; };
    if (kind === 'legit') return setState(pick(1));
    if (kind === 'phish') return setState(pick(0));
    if (kind === 'allok') return setState(rawNames.map(() => 1));
    if (kind === 'random') return setState(rawNames.map((n) => { const a = allowed[n]; return a[Math.floor(Math.random() * a.length)]; }));
  }

  /* ---------- performa ---------- */
  function buildPerf() {
    const m = metrics, names = ['Phishing', 'Sah'];
    $('#tab0').innerHTML = `
      <div class="stat-row">
        <div class="stat"><b>${pct(m.accuracy)}</b><small>Akurasi test</small></div>
        <div class="stat"><b>${pct(m.baseline)}</b><small>Baseline</small></div>
        <div class="stat"><b>${m.best_epoch}</b><small>Epoch terbaik</small></div>
        <div class="stat"><b>${m.epochs_run}</b><small>Epoch berjalan</small></div>
      </div>
      <table class="mtable"><thead><tr><th>Kelas</th><th>Precision</th><th>Recall</th><th>F1</th><th>Support</th></tr></thead><tbody>
      ${names.map((n, i) => `<tr><td>${n}<span class="bar"><i style="width:${m.f1[i] * 100}%"></i></span></td><td>${m.precision[i].toFixed(3)}</td><td>${m.recall[i].toFixed(3)}</td><td>${m.f1[i].toFixed(3)}</td><td>${m.support[i]}</td></tr>`).join('')}
      </tbody></table>`;
    const cm = m.confusion_matrix, mx = Math.max(...cm.flat());
    const cell = (v, ok, lab) => `<div class="c" style="background:rgba(${ok ? '139,92,246' : '251,113,133'},${(0.1 + 0.5 * v / mx).toFixed(2)})">${v}<small>${lab}</small></div>`;
    $('#tab1').innerHTML = `<div class="cm">
      <div></div><div class="h">Prediksi<br>Phishing</div><div class="h">Prediksi<br>Sah</div>
      <div class="h">Aktual<br>Phishing</div>${cell(cm[0][0], true, 'benar')}${cell(cm[0][1], false, 'phishing lolos')}
      <div class="h">Aktual<br>Sah</div>${cell(cm[1][0], false, 'salah alarm')}${cell(cm[1][1], true, 'benar')}</div>
      <p class="cm-note">${cm[0][1]} situs phishing lolos diprediksi sah (${pct(cm[0][1] / (cm[0][0] + cm[0][1]))} dari semua phishing). Ini kesalahan yang paling berbahaya.</p>`;
    $('#tab2').innerHTML = `<div id="curves"></div><div class="legend"><span><i style="background:#c4b5fd"></i>Train</span><span><i style="background:#e879f9"></i>Validation</span><span>Garis putus-putus: epoch terbaik</span></div>`;
    const box = $('#curves');
    box.appendChild(curve(m.history.loss, m.history.val_loss, 'Loss', m.best_epoch));
    box.appendChild(curve(m.history.accuracy, m.history.val_accuracy, 'Accuracy', m.best_epoch));
    box.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px';
    $$('.tabs button').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.tab);
      $$('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
      $$('.tabview').forEach((t, k) => t.classList.toggle('on', k === i));
      $('#pgCur').textContent = '0' + (i + 1);
    }));
  }
  function curve(a, b, title, best) {
    const W = 300, H = 210, pl = 34, pr = 8, pt = 22, pb = 24;
    const svg = el('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}` });
    const all = a.concat(b), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.06;
    const y0 = lo - pad, y1 = hi + pad, n = a.length;
    const X = (i) => pl + (i / (n - 1)) * (W - pl - pr), Y = (v) => pt + (1 - (v - y0) / (y1 - y0)) * (H - pt - pb);
    el('text', { x: pl, y: 12 }, svg).textContent = title;
    for (let k = 0; k <= 4; k++) {
      const v = y0 + (y1 - y0) * k / 4, y = Y(v);
      el('line', { class: 'gl', x1: pl, x2: W - pr, y1: y, y2: y }, svg);
      el('text', { x: pl - 5, y: y + 3, 'text-anchor': 'end' }, svg).textContent = v.toFixed(2);
    }
    el('line', { class: 'ax', x1: pl, x2: W - pr, y1: H - pb, y2: H - pb }, svg);
    [0, Math.floor(n / 2), n - 1].forEach((i) => el('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, svg).textContent = i + 1);
    el('line', { x1: X(best - 1), x2: X(best - 1), y1: pt, y2: H - pb, stroke: 'rgba(255,255,255,.35)', 'stroke-dasharray': '3 3' }, svg);
    const line = (arr, c) => el('path', { d: arr.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' '), fill: 'none', stroke: c, 'stroke-width': 1.6 }, svg);
    line(a, '#c4b5fd'); line(b, '#e879f9');
    return svg;
  }

  /* ---------- isi angka dinamis ---------- */
  function fillNumbers() {
    const d = metrics.dataset, map = {
      rows_clean: fmt(d.rows_clean), rows_raw: fmt(d.rows_raw), n_raw_features: d.n_raw_features, n_model_features: d.n_model_features,
      n_test: fmt(d.n_test), accuracy_pct: pct(metrics.accuracy), baseline_pct: pct(metrics.baseline)
    };
    $$('[data-fill]').forEach((n) => { if (map[n.dataset.fill] !== undefined) n.textContent = map[n.dataset.fill]; });
  }

  /* ---------- muat model ---------- */
  Promise.all([fetch('model/model.json').then((r) => r.json()), fetch('model/metrics.json').then((r) => r.json())])
    .catch((err) => { if (window.PG_DATA) return [window.PG_DATA.model, window.PG_DATA.metrics]; throw err; })
    .then(([m, mt]) => {
    net = new PhishNet(m); metrics = mt; rawNames = m.raw_features;
    rawNames.forEach((n) => { allowed[n] = []; });
    // nilai yang valid per fitur diambil dari contoh data + kode encoding
    m.encoding.forEach((e) => { if (e.type === 'onehot' && !allowed[e.src].includes(e.value)) allowed[e.src].push(e.value); });
    rawNames.forEach((n) => { if (!allowed[n].length) allowed[n] = n === 'WebsiteForwarding' ? [0, 1] : [-1, 1]; });
    buildFields(); fillNumbers(); buildPerf(); preset('legit');
    $$('.presets button').forEach((b) => b.addEventListener('click', () => preset(b.dataset.preset)));
  }).catch(() => {
    $('#result').insertAdjacentHTML('afterbegin', '<p class="muted">Model tidak dapat dimuat. Jalankan lewat server (bukan file://) atau deploy ke Vercel.</p>');
  });
})();
