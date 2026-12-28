// node render.js <mã> <ra.mp4>        dựng cả tập
// node render.js <mã> <ra.png> a,b,c  chỉ vẽ vài thời điểm để xem
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'); const { GlobalFonts } = require('@napi-rs/canvas');
const R = require('./rig'), { SETS, NAMES } = require('./sets'), stories = require('./stories'); const { lerp, clamp, ease, back, INK, RED, SUN } = R;
const [, , id, out, at] = process.argv, C = path.join(__dirname, '.cache'), FD = process.env.BVP || '/tmp/v/f', FPS = 24;
for (const [n, w] of [[500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']]) GlobalFonts.registerFromPath(`${FD}/${w}.ttf`, 'BV' + n);
const TL = JSON.parse(fs.readFileSync(`${C}/${id}.tl.json`)), ep = stories.find(e => e.id === id), VW = 1080, SH = 1250, VH = 1920;

// ---- dựng dòng thời gian trạng thái: mỗi mốc là một bản chụp đủ mọi nhân vật ----
const shots = []; let cur = null;
const actorDef = (who, o) => ({ who, x: 540, y: 1300, s: .95, rot: 0, pose: 'rest', f: 'calm', wear: {}, r: null, l: null, sweat: 0, mess: 0, tilt: 0, z: 0, ...o, born: 0 });
for (const it of TL.items) {
  if (it.i == null) continue; const b = ep.b[it.i];
  if (b.k === 'S') { cur = { t0: it.t0, set: b.set, flash: b.flash, keys: [] }; const who = {}; for (const [n, o] of Object.entries(b.who)) who[n] = actorDef(n, o); cur.keys.push({ t: it.t0 - 9, st: { ...b.st }, who, cam: null, sp: null }); shots.push(cur); continue; }
  const pv = cur.keys.at(-1), who = {}; for (const n in pv.who) who[n] = { ...pv.who[n], ...((b.do || {})[n] || {}) };
  if (b.add) for (const n in b.add) { who[n] = actorDef(n, b.add[n]); who[n].born = it.t0; if ((b.do || {})[n]) Object.assign(who[n], b.do[n]); }
  cur.keys.push({ t: it.t0, st: { ...pv.st, ...(b.st || {}) }, who, cam: b.cam ?? (b.k === 'L' ? b.who : null), sp: b.k === 'L' ? b.who : null, slow: b.slow, line: it, first: cur.keys.length === 1 });
}
shots.forEach((s, i) => s.t1 = shots[i + 1]?.t0 ?? TL.end);
const camOf = (k, n) => { const c = k.cam; if (Array.isArray(c)) return c; const a = c && c !== 'all' && k.who[c]; if (!a || n === 1) return [540, 625, n === 1 && a ? 1.05 : 1]; const toby = c === 'toby', z = n > 2 ? 1.07 : toby ? 1.2 : 1.13; return [lerp(540, a.x, .6), a.y - (toby ? 700 : 1025) * a.s + (toby ? 420 : 340) / z, z]; };
const num = (a, b, k) => typeof a === 'number' && typeof b === 'number' ? lerp(a, b, k) : b;

function scene(g, t, mute) {
  const s = shots.findLast(q => t >= q.t0 - 1e-6) || shots[0], c = g.c; let i = s.keys.findLastIndex(k => t >= k.t); if (i < 0) i = 0;
  const K = s.keys[i], P = s.keys[Math.max(0, i - 1)], kk = ease((t - K.t) / .42), ks = K.slow ? clamp((t - K.t) / K.slow, 0, 1) : kk, st = {};
  for (const q in K.st) st[q] = num(P.st[q] ?? (typeof K.st[q] === 'number' && q !== 'speed' ? 0 : K.st[q]), K.st[q], q === 'grow' ? ks : kk);
  if (st.fridge != null) st.fridge = K.st.fridge; for (const q of ['ring', 'noblanket', 'nopillow', 'night', 'h', 'm']) if (q in K.st) st[q] = K.st[q];
  const n = Object.keys(K.who).length, list = [];
  for (const name in K.who) {
    const a = K.who[name], b = P.who[name] || a, pa = R.pose(a.pose), pb = R.pose(b.pose), fa = R.FACES[a.f], fb = R.FACES[b.f]; let look = 0;
    if (!fa) throw Error('nét mặt ' + a.f);
    const sp = K.sp && K.who[K.sp] ? K.sp : null; if (sp && sp !== name) look = Math.sign(K.who[sp].x - a.x) * .8; else if (n > 1) { const o = Object.values(K.who).filter(z => z !== a); look = Math.sign(o.reduce((m, z) => m + z.x, 0) / o.length - a.x) * .55; }
    if (a.look != null) look = a.look;
    const ln = K.line, amp = !mute && sp === name && ln && ln.env ? (() => { const q = (t - ln.s) * FPS; return q < 0 ? 0 : ln.env[Math.floor(q)] || 0; })() : 0;
    const pop = a.born ? back((t - a.born) / .4) : 1;
    list.push({ ...a, a: 1, look: lerp(0, look, i ? 1 : 1), x: num(b.x, a.x, kk), y: num(b.y, a.y, kk) + (1 - pop) * 700, sweat: num(b.sweat, a.sweat, kk), f: fa.map((v, j) => lerp(fb[j], v, kk)), lh: pa[0].map((v, j) => lerp(pb[0][j], v, kk)), rh: pa[1].map((v, j) => lerp(pb[1][j], v, kk)), lp: a.l, rp: a.r, seed: name.length + name.charCodeAt(0) % 7, amp });
  }
  const c1 = camOf(K, n), c0 = i ? camOf(P, n) : c1, ck = ease((t - K.t) / .6), z = lerp(c0[2], c1[2], ck) * (1 + .012 * Math.sin(t * .5)) + .006; let cx = lerp(c0[0], c1[0], ck), cy = lerp(c0[1], c1[1], ck);
  if (K.sp && s.shake) cx += Math.sin(t * 50) * 6; cx = clamp(cx, 540 / z, 1080 - 540 / z); cy = clamp(cy, 625 / z, 1250 - 625 / z);
  c.save(); c.beginPath(); c.rect(0, 0, VW, SH); c.clip(); c.translate(540, 625); c.scale(z, z); c.translate(-cx, -cy);
  const [bk, fr, ov] = SETS[s.set](g, t, st); const put = z0 => list.filter(a => (a.z || 0) === z0).sort((a, b) => (a.who === 'toby') - (b.who === 'toby')).forEach(a => a.who === 'cow' ? g.E('cow', a.x, a.y - 230, 520, Math.sin(t * 3) * .02) : R.actor(g, a, t, a.amp));
  bk(); put(0); fr(); put(2); ov && ov(); c.restore();
  if (st.photo) { c.strokeStyle = '#fff'; c.lineWidth = 56; c.strokeRect(28, 28, VW - 56, SH - 56); }
  if (s.flash && t - s.t0 < .5) g.R(0, 0, VW, SH, 0, `rgba(255,255,255,${1 - (t - s.t0) / .5})`);
  if (st.dark == null && t - s.t0 < .18 && !s.flash) g.R(0, 0, VW, SH, 0, `rgba(27,26,22,${.5 * (1 - (t - s.t0) / .18)})`);
}
const wrap = (g, words, size, w, max) => { g.c.font = `${size}px BV${w}`; const sp = g.c.measureText(' ').width, L = [[]]; let x = 0; words.forEach((wd, i) => { const m = g.c.measureText(wd).width; if (x && x + m > max) { L.push([]); x = 0; } L.at(-1).push({ wd, i, x, m }); x += m + sp; }); return L; };
function text(g, str, y, size, w, col, max, lh = 1.3) { const L = wrap(g, str.split(' '), size, w, max); L.forEach((l, k) => g.T(l.map(q => q.wd).join(' '), 540, y + k * size * lh, size, col, w)); return L.length; }
const NM = { minh: ['Minh', '#2f63ad'], linh: ['Linh', '#c23a28'], toby: ['Toby', '#0a7d4d'], mom: ['Mẹ', '#6a4fa3'], sam: ['Phục vụ', '#5b4a44'], emma: [id === 'travel' ? 'Lễ tân' : 'Người bán', '#1f7a61'], carter: ['Sếp', '#8c2f4f'], doc: ['Bác sĩ', '#2f7f9d'], david: ['David', '#2f7a4b'], agent: ['Nhân viên', '#243f7a'], brown: ['Khách', '#6d5a45'] };
const lines = TL.items.filter(i => i.k === 'L'), got = TL.order.map(w => lines.flatMap(l => l.v).find(v => v.w === w).t);
function panel(g, t) {
  g.R(0, SH, VW, VH - SH, 0, '#fffdf6'); g.R(0, SH, VW, 10, 0, SUN);
  const ln = lines.findLast(l => t >= l.s - .12 && t < l.t1 + .25);
  if (ln) {
    const b = ep.b[ln.i], [nm, nc] = NM[b.who]; g.c.font = '34px BV800'; const nw = g.c.measureText(nm).width + 48; g.R(60, SH + 48, nw, 58, 29, nc); g.T(nm, 60 + nw / 2, SH + 89, 34, '#fff', 700);
    const ws = b.en.split(' '); let size = 76, L = wrap(g, ws, size, 700, 960); if (L.length > 2) { size = 68; L = wrap(g, ws, size, 700, 960); } if (L.length > 3) { size = 58; L = wrap(g, ws, size, 700, 960); }
    let y = SH + 190; const k = t - ln.s, now = ln.marks.findLastIndex(m => k >= m), voc = new Set(); for (const v of ln.v) for (let q = v.a; q < v.b; q++) voc.add(q);
    for (const l of L) { for (const q of l) { if (q.i === now && k < ln.d) g.R(60 + q.x - 9, y - size * .86, q.m + 18, size * 1.16, 14, SUN); g.T(q.wd, 60 + q.x, y, size, voc.has(q.i) ? '#d23420' : INK, 700, 'left'); } y += size * 1.27; }
    const V = wrap(g, b.vi.split(' '), 42, 500, 960); y += 4; for (const l of V) { g.T(l.map(q => q.wd).join(' '), 60, y, 42, '#68645a', 500, 'left'); y += 56; }
  }
  const n = TL.order.length, w = (960 - (n - 1) * 10) / n; got.forEach((tv, i) => { const k = t > tv ? back((t - tv) / .4) : 0; g.R(60 + i * (w + 10), 1846, w, 14, 7, '#e8e3d5'); if (k > 0) g.R(60 + i * (w + 10), 1846 - (k > 1 ? 2 : 0), w * Math.min(1, k), 14, 7, RED); });
}
function card(g, t) {
  const act = lines.flatMap(l => l.v.map((v, i) => ({ ...v, end: l.v[i + 1] ? Math.max(v.t + 1.1, l.v[i + 1].t - .05) : Math.max(v.t + 1.7, l.t1) }))).findLast(v => t >= v.t - .05 && t < v.end); if (!act) return;
  const k = back((t - act.t + .05) / .32), o = clamp((act.end - t) / .15, 0, 1), vi = TL.vi[act.w], c = g.c; c.save(); c.globalAlpha = o; c.translate(540, 128); c.rotate(-.025); c.scale(k, k);
  c.font = '74px BV800'; const a = c.measureText(act.w).width; c.font = '40px BV600'; const w = Math.min(1010, Math.max(a, c.measureText(vi).width) + 90), f = Math.min(1, (w - 60) / a); g.R(-w / 2 + 8, -86, w, 188, 26, 'rgba(27,26,22,.28)'); g.R(-w / 2, -96, w, 188, 26, SUN); g.T(act.w, 0, 4, 74 * f, INK, 800); g.T(vi, 0, 62, 40, '#4a4430', 600); c.restore();
}
const host = (g, x, y, s, f, ps, t, amp, wear = {}) => { const q = R.pose(ps); R.actor(g, { who: 'toby', x, y, s, rot: 0, a: 1, f: R.FACES[f], look: 0, tilt: 0, seed: 2, lh: q[0], rh: [q[1][0], q[1][1]], wear }, t, amp); };
const mic = (g, x, y, s, col) => g.at(x, y, s, () => { g.R(-13, -36, 26, 48, 13, col); g.S('M-26 -6a26 26 0 0 0 52 0M0 20v16M-14 36H14', col, 7); });
function frame(g, t) {
  const it = TL.items.findLast(q => ['title', 'bridge', 'rec', 'end'].includes(q.k) && t >= q.t0 && t < q.t1), u = it ? t - it.t0 : 0;
  if (!it) { scene(g, t); card(g, t); panel(g, t); return; }
  g.R(0, 0, VW, VH, 0, SUN);
  if (it.k === 'title') { const k = back(u / .5); g.T(`TẬP ${it.topic.n}`, 540, 330, 46, '#7a5b00', 700); const n = text(g, it.topic.en, 440, 104, 800, INK, 980, 1.08); text(g, it.topic.vi, 440 + n * 112 + 6, 54, 600, '#4a4430', 960); g.c.save(); g.c.globalAlpha = ease((u - .4) / .4); text(g, ep.en, 880, 60, 700, RED, 960); text(g, ep.vi, 950, 42, 500, '#4a4430', 960); g.c.restore(); host(g, 540, 1990 + (1 - k) * 800, 1.45, 'happy', 'wave', t, u > .7 && u < 2 ? .4 + .3 * Math.sin(t * 24) : 0); }
  if (it.k === 'bridge') { host(g, 540, 1640, 1.6, 'laugh', 'cheer', t, u > .3 && u < 1.8 ? .4 + .3 * Math.sin(t * 24) : 0); text(g, `Ôn lại ${it.n} từ`, 300, 92, 800, INK, 980); text(g, 'Nghe rồi nói theo nhé', 384, 48, 500, '#4a4430', 960); }
  if (it.k === 'rec') {
    const c = g.c, k = back(u / .35), s = shots.findLast(q => it.tv >= q.t0), be = TL.items.findLast(q => q.i != null && it.tv >= q.t0 - .01).t1, ts = clamp(it.tv + .4 + u * .4, s.t0 + .5, be - .05), w = 940, h = w * SH / VW * .84;
    c.save(); c.translate(540, 150 + h / 2); c.scale(k, k); g.R(-w / 2 + 12, -h / 2 + 14, w, h, 44, 'rgba(27,26,22,.22)'); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 44); c.save(); c.clip(); c.translate(-w / 2, -h / 2 - w * SH / VW * .1); c.scale(w / VW, w / VW); scene(g, ts, true); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 14; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 44); c.stroke(); c.restore();
    c.font = '112px BV800'; const fs0 = Math.min(112, 112 * 980 / c.measureText(it.w).width); g.T(it.w, 540, 1270, fs0, INK, 800); text(g, TL.vi[it.w], 1354, 54, 600, '#4a4430', 960);
    const sp = t >= it.say, q = (t - it.say) / (it.t1 - it.say); const mr = 82 + (sp ? Math.sin(t * 9) * 6 : 0); if (sp) g.C(540, 1560, mr + 22, 'rgba(229,64,42,.22)'); g.C(540, 1560, mr, sp ? RED : INK); mic(g, 540, 1558, 1.5, '#fff'); if (sp) { c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(540, 1560, 116, -1.571, -1.571 + 6.283 * clamp(q, 0, 1)); c.stroke(); }
    g.T(sp ? 'Đến lượt bạn' : 'Nghe', 540, 1735, 46, INK, 700); g.T(`${it.n + 1}/${TL.order.length}`, 540, 1830, 36, '#7a5b00', 600);
  }
  if (it.k === 'end') { text(g, 'Giỏi lắm!', 330, 120, 800, INK, 980); text(g, 'Giờ vào luyện nói từng từ cùng Toby', 424, 50, 500, '#4a4430', 900); host(g, 540, 1700, 1.65, 'laugh', 'wave', t, u > .3 && u < it.d + .3 ? .4 + .3 * Math.sin(t * 24) : 0); }
}
(async () => {
  const icons = new Set([...NAMES, 'cow', ...[...JSON.stringify(ep).matchAll(/"e":"([^"]+)"/g)].map(m => m[1]), 'cat', 'bust-in-silhouette']); for (const b of ep.b) for (const x of [...(b.st?.table || []), ...(b.st?.items || [])]) icons.add(x[0]); await R.loadEmoji([...icons]);
  if (at === 'poster') { const l = lines.find(l => ep.b[l.i].en.includes(stories.poster[id])), a = R.createCanvas(VW, SH), b = R.createCanvas(540, 625); scene(R.kit(a.getContext('2d')), l.s + l.d * .75); b.getContext('2d').drawImage(a, 0, 0, 540, 625); fs.writeFileSync(out, b.toBuffer('image/jpeg', 84)); return; }
  if (at) { const T = at === 'lines' ? lines.map(l => l.s + l.d * .7) : at.split(',').map(Number), n = T.length, cols = Math.min(n, 8), z = n > 3 ? .3 : .5, sh = R.createCanvas(cols * VW * z, Math.ceil(n / cols) * VH * z), sc = sh.getContext('2d'); T.forEach((t, i) => { const cv = R.createCanvas(VW, VH); frame(R.kit(cv.getContext('2d')), t); sc.drawImage(cv, (i % cols) * VW * z, Math.floor(i / cols) * VH * z, VW * z, VH * z); }); fs.writeFileSync(out, sh.toBuffer('image/png')); return; }
  const cv = R.createCanvas(VW, VH), g = R.kit(cv.getContext('2d')), n = Math.round(TL.dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${VW}x${VH}`, '-r', FPS, '-i', '-', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', `${C}/${id}.f32`, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,alimiter=limit=0.7:level=false', '-ar', '44100', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '25', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { frame(g, i / FPS); const c = g.c, d = c.getImageData(0, 0, VW, VH).data; if (!ff.stdin.write(Buffer.from(d.buffer, d.byteOffset, d.length))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); process.exitCode = await new Promise(r => ff.on('close', r));
})();
