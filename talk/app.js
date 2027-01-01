{
const D = window.DATA, E = window.ENG;
const $ = s => document.querySelector(s), view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const plain = en => en.replace(/ \/ /g, ' ');
const dayStr = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function fnv(s) { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); }
const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', play: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  slow: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l-3 2M9.500 2.500h5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  next: '<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.700"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  cmp: '<path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/>', cut: '<path d="M4 12h4M10 12h4M16 12h4"/>', kb: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',
  bed: '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7 12.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z"/>', morning: '<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 5V3M5 9L3.500 7.500M19 9l1.500-1.500"/>',
  home: '<path d="M4 11h13v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 13h4M8 7V4M12.500 7V4"/>', food: '<path d="M7 3v7M4.500 3v4.500a2.500 2.500 0 0 0 5 0V3M7 10v11M17 21v-7h-2.500V7c0-2.500 1.500-4 2.500-4z"/>',
  move: '<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', shop: '<path d="M5 8h14l1 13H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
  work: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>', phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
  health: '<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11zM7 11.500h2.500l1.500-2.500 2 4.500 1.200-2H17"/>', social: '<circle cx="8.500" cy="9" r="3"/><circle cx="16.500" cy="10" r="2.500"/><path d="M3 19c0-3.500 2.500-5 5.500-5s5.500 1.500 5.500 5M16 14.500c3 0 5 1.500 5 4.500"/>',
  travel: '<path d="M3 13l18-8-5 15-4-6zM12 14l9-9"/>', client: '<path d="M4 20h16M6 16l4-5 3.500 3L20 6M20 6h-4.500M20 6v4.500"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const BOT = `<svg class="bot" viewBox="0 0 200 190" aria-hidden="true"><path d="M100 34V18" stroke="#1b1a16" stroke-width="6" stroke-linecap="round"/><circle class="ant" cx="100" cy="13" r="9" fill="#fff" stroke="#1b1a16" stroke-width="5"/><g class="ears"><rect x="14" y="72" width="22" height="44" rx="11" fill="#e5402a"/><rect x="164" y="72" width="22" height="44" rx="11" fill="#b82f1c"/></g><rect x="28" y="34" width="144" height="116" rx="44" fill="#fff"/><path d="M128 34a44 44 0 0 1 44 44v28a44 44 0 0 1-44 44h-14c30-8 40-28 40-58s-8-50-26-58z" fill="#d9e3ea"/><rect x="46" y="58" width="108" height="68" rx="28" fill="#1b1a16"/><path d="M60 68c6-5 16-6 26-6" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" fill="none"/><g fill="#8df0ff"><rect class="eye" x="70" y="76" width="14" height="22" rx="7"/><rect class="eye" x="116" y="76" width="14" height="22" rx="7"/><rect class="mouth" x="86" y="107" width="28" height="6" rx="3"/></g><path d="M62 190c0-22 14-34 38-34s38 12 38 34z" fill="#fff"/><path d="M116 158c14 5 22 15 22 32h-22c4-12 4-22 0-32z" fill="#d9e3ea"/><circle cx="96" cy="176" r="7" fill="#e5402a"/></svg>`;
let toastT; const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 3800); };

// ================= Lưu tiến độ =================
const LS = 'toby-talk-v1', BOX = [0, 1, 2, 4, 7, 15, 30];
let S = { it: {}, days: {}, bad: {}, fx: [], opt: { reps: 2, pass: .85, lvl: 'elementary', auto: 0 } };
const mergeS = d => { if (!d) return; for (const k in d.it || {}) if (!S.it[k] || (d.it[k].n || 0) > (S.it[k].n || 0)) S.it[k] = d.it[k]; for (const k in d.days || {}) S.days[k] = Math.max(S.days[k] || 0, d.days[k]); for (const k in d.bad || {}) S.bad[k] ??= d.bad[k]; if (d.fx?.length > S.fx.length) S.fx = d.fx; Object.assign(S.opt, d.opt || {}); };
try { mergeS(JSON.parse(localStorage.getItem(LS))); } catch (e) {}
let dbRef = null, busyDb = false, againDb = false;
function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} pushDb(); }
async function pushDb() { if (!dbRef) return; if (busyDb) { againDb = true; return; } busyDb = true; try { await dbRef.set(JSON.parse(JSON.stringify(S))); } catch (e) {} busyDb = false; if (againDb) { againDb = false; pushDb(); } }
const cl = {}; // các khả năng của trang khi mở trong claude.ai
const inClaude = !!window.claude?.use;
if (inClaude) {
  for (const n of ['tts', 'dictation', 'sample']) window.claude.use(n).then(v => { cl[n] = v; if (n === 'dictation' && v) wireDict(v); if (n === 'sample' && v && cur.tab === 'toby') go('toby'); }).catch(() => {});
  (async () => { try { const [db, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !u) return; const id = await u.id(); if (!id) return; const ref = db.doc('data/users/' + id + '/toby'), sn = await ref.get(); if (sn.exists) mergeS(sn.data()); else if (sn.metadata?.fromCache) return; dbRef = ref; save(); if (!document.body.classList.contains('full')) go(cur.tab); } catch (e) {} })();
}
const learned = en => S.it[fnv(plain(en))];
function mark(en, clean) { // ôn ngắt quãng: đúng ngay thì giãn ngày ôn, sai nhiều thì kéo gần lại
  const k = fnv(plain(en)), p = S.it[k] || { b: 0, n: 0 };
  if (!S.it[k] || p.d <= dayStr() || !clean) p.b = clean ? Math.min(p.b + 1, BOX.length - 1) : 1;
  p.n++; p.d = dayStr(BOX[p.b]); S.it[k] = p; S.days[dayStr()] = (S.days[dayStr()] || 0) + 1; save();
}

// iPhone/iPad. Lỗi WebKit 321436 (iOS 26.6 đến 27.x): micro nhận giọng chỉ chạy lượt đầu, các lượt sau im lặng.
// Cách né: không dùng thẻ <audio>, đọc câm một câu ngắn bằng speechSynthesis trước mỗi lượt, không bao giờ stop()/abort().
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const micLog = []; const mlog = t => { micLog.push(((performance.now() / 100 | 0) / 10) + 's ' + t); if (micLog.length > 24) micLog.shift(); };
// ================= Âm thanh =================
const packOf = {}, buf = {};
for (const p in D.au) for (const k in D.au[p]) (packOf[k] ??= []).push(p);
const A = new Audio(); A.preload = 'auto'; let playTok = 0, unlocked = false;
const SIL = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
addEventListener('pointerup', () => { if (IOS) { ctxOn(); if (!unlocked) { unlocked = true; primeSoon(); } return; } if (unlocked) return; unlocked = true; if (A.paused) { A.src = SIL; A.play().catch(() => { unlocked = false; }); } try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }, true);
function load(p) { return buf[p] ??= fetch('au/' + p + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete buf[p]; throw e; }); }
function clipOf(text) { const k = fnv(text), p = packOf[k]?.find(x => !/^w\d+$/.test(x)) || packOf[k]?.[0]; if (p) return { p, c: D.au[p][k] }; const w = E.clean(text), kw = fnv(w), pw = packOf[kw]?.[0]; return pw && !/\s/.test(text.trim()) ? { p: pw, c: D.au[pw][kw] } : null; }
async function clipBlob(text) { const h = clipOf(text); if (!h) return null; const b = await load(h.p); return { blob: new Blob([b.slice(h.c[0], h.c[0] + h.c[1])], { type: 'audio/mpeg' }), t: h.c[2] }; }
let ac, srcNode; const ctxOn = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; };
const session = t => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} };
// Kéo giãn thời gian mà giữ nguyên cao độ (WSOLA), vì Web Audio đổi tốc độ sẽ làm trầm giọng
function stretch(b, rate) {
  const x = b.getChannelData(0), sr = b.sampleRate, N = sr * .04 & ~1, H = N / 2, K = sr * .01 | 0, out = new Float32Array(x.length / rate + N | 0), w = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  let want = 0; for (let o = 0, k = 0; o + N < out.length; o += H, k++) {
    const c = k * H * rate | 0; let bestAt = c, bv = -Infinity;
    if (k) for (let d = -K; d <= K; d += 4) { const a = c + d; if (a < 0 || a + N >= x.length) continue; let v = 0; for (let i = 0; i < H; i += 6) v += x[a + i] * (x[want + i] || 0); if (v > bv) { bv = v; bestAt = a; } }
    for (let i = 0; i < N; i++) out[o + i] += (x[bestAt + i] || 0) * w[i]; want = bestAt + H;
  }
  const r = ac.createBuffer(1, out.length, sr); r.getChannelData(0).set(out); return r;
}
async function playCtx(c, rate, o, tok) {
  ctxOn(); const raw = await c.blob.arrayBuffer(); let b = await new Promise((ok, no) => ac.decodeAudioData(raw, ok, no)); if (tok !== playTok) return; if (rate !== 1) b = stretch(b, rate);
  const t = c.t, from = o.from || 0, to = o.to ?? (t ? t.length - 1 : 0), cut = t && to < t.length - 1, st = t && from ? Math.max(0, t[from] - 45) / 1000 / rate : 0, en = cut ? (t[to] - 25) / 1000 / rate : b.duration;
  session('playback'); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), wait(600)]); if (tok !== playTok) return;
  const n = srcNode = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination); const t0 = ac.currentTime + .03; n.start(t0, st, Math.max(.05, en - st));
  await new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; clearInterval(iv); clearTimeout(lim); o.onWord?.(-1); res(); }; n.onended = fin; const lim = setTimeout(fin, (en - st) * 1000 + 1500);
    const iv = setInterval(() => { if (tok !== playTok) return fin(); if (!t || !o.onWord) return; const ms = (ac.currentTime - t0 + st) * rate * 1000; let i = -1; for (let k = from; k < to; k++) if (ms >= t[k] - 20) i = k; o.onWord(i); }, 40); });
}
function stopAll() { playTok++; try { srcNode?.stop(); } catch (e) {} srcNode = null; A.pause(); if (!priming) try { speechSynthesis.cancel(); } catch (e) {} try { cl.tts?.stop(); } catch (e) {} }
let urlOld;
// Đọc text. o: {rate, from, to (chỉ số từ), onWord(i)}
async function speak(text, o = {}) {
  if (!IOS) return voice(text, o);
  unprime(); const p = voice(text, o), tok = talking = playTok; try { await p; } finally { if (talking === tok) talking = 0; if (tok === playTok) primeSoon(); }
}
async function voice(text, o) {
  stopAll(); const tok = playTok, rate = o.rate || 1; let c = null;
  if (IOS) { await quiet(); if (tok !== playTok) return; }
  try { c = await clipBlob(text); } catch (e) {}
  if (tok !== playTok) return;
  if (!c) return synth(text, rate, tok);
  if (IOS) try { return await playCtx(c, rate, o, tok); } catch (e) { mlog('loi phat ' + e); return; }
  if (urlOld) URL.revokeObjectURL(urlOld); urlOld = URL.createObjectURL(c.blob);
  A.src = urlOld; A.playbackRate = rate; A.preservesPitch = A.webkitPreservesPitch = true;
  const t = c.t, from = o.from || 0, to = o.to ?? (t ? t.length - 1 : 0), end = t && to < t.length - 1 ? t[to] - 25 : Infinity, start = t && from ? Math.max(0, t[from] - 45) : 0;
  await new Promise(res => {
    let raf, done = false; const fin = () => { if (done) return; done = true; cancelAnimationFrame(raf); clearTimeout(lim); A.onended = A.onerror = null; o.onWord?.(-1); res(); };
    const lim = setTimeout(fin, 25000);
    const tick = () => { if (tok !== playTok) return fin(); const ms = A.currentTime * 1000; if (ms >= end) { A.pause(); return fin(); } if (t && o.onWord) { let i = -1; for (let k = from; k < to; k++) if (ms >= t[k] - 20) i = k; o.onWord(i); } raf = requestAnimationFrame(tick); };
    A.onended = fin; A.onerror = fin;
    if (start) { const seek = () => { try { A.currentTime = start / 1000; } catch (e) {} }; A.readyState ? seek() : A.addEventListener('loadedmetadata', seek, { once: true }); }
    A.play().then(() => { A.playbackRate = rate; tick(); }).catch(fin);
  });
}
function synth(text, rate, tok) {
  if (cl.tts) return cl.tts.speak(text, { language: 'en', rate: Math.max(.7, rate * .92) }).catch(() => sysVoice(text, rate));
  return sysVoice(text, rate);
}
function sysVoice(text, rate) {
  return new Promise(res => { try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate * .92;
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)), v = vs.find(v => /premium|enhanced|natural|samantha|ava|google/i.test(v.name)) || vs[0]; if (v) u.voice = v;
    const lim = setTimeout(res, 3000 + text.length * 130); u.onend = u.onerror = () => { clearTimeout(lim); res(); }; speechSynthesis.speak(u);
  } catch (e) { res(); } });
}
function ding(ok) { try { ctxOn(); (ok ? [660, 990] : [260]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); }); } catch (e) {} }

// ================= Nghe giọng người học =================
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let micDead = false, job = null;
let live = null, deaf = false, blanks = 0; // live: phiên nhận giọng iOS chưa tự kết thúc
const quiet = async () => { for (let i = 0; live && i < 80; i++) await wait(100); };
// iOS chỉ mở lại đường tiếng cho micro sau một câu đọc bằng speechSynthesis (WebKit 321436). Câu này đọc câm,
// chạy ngầm ngay sau mỗi lượt nói hoặc mỗi lần app phát tiếng, nên lúc bấm micro không phải chờ.
// Nếu máy nào vẫn treo 2 lần liền thì mới quay về đọc thành tiếng lúc bấm micro.
let primed = false, priming = null, primeTok = 0, hangs = 0, talking = 0, aloud = false; try { aloud = localStorage.getItem('toby-cue') === '1'; } catch (e) {}
const prime = () => priming ??= new Promise(res => {
  const k = ++primeTok, fin = ok => { if (k !== primeTok) return res(); primeTok++; clearTimeout(lim); priming = null; primed = ok; res(); };
  const lim = setTimeout(() => { if (k === primeTok) mlog('cau moi khong ket thuc'); fin(true); }, 3500);
  try { session('auto'); const u = new SpeechSynthesisUtterance(aloud ? 'Okay, your turn.' : 'Okay.'); u.lang = 'en-US'; u.volume = aloud ? 1 : 0; u.onend = () => setTimeout(fin, aloud ? 250 : 60, true); u.onerror = () => { if (k === primeTok) mlog('loi cau moi'); fin(true); }; speechSynthesis.speak(u); } catch (e) { fin(true); }
});
const unprime = () => { primed = false; primeTok++; priming = null; };
const primeSoon = () => { if (IOS && !aloud && !live && !job && !primed && talking !== playTok && micMode() === 'sr') prime(); };
async function iosListen(j, text, onText) {
  const tell = t => { const e = $('#res'); if (e && job === j) e.innerHTML = `<p class="heard">${t}</p>`; };
  clearTimeout(j.t); clearTimeout(j.max); if (live || !primed) tell('Chuẩn bị…'); await quiet(); if (job !== j) return; while (!primed && job === j) await (talking === playTok ? wait(100) : prime()); if (job !== j) return; primed = false;
  const r = new SR(); live = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false; mlog('bat dau');
  const free = () => { if (live === r) { live = null; setTimeout(primeSoon); } }; let got = false;
  const dead = why => { mlog('treo: ' + why); deaf = true; if (++hangs > 1 && !aloud) { aloud = true; try { localStorage.setItem('toby-cue', '1'); } catch (e) {} } try { r.abort(); } catch (e) {} free(); if (job === j) endJob([], 'deaf'); };
  j.max = setTimeout(() => !got && dead('khong co ket qua'), 12000);
  r.onstart = () => { mlog('start'); tell('Nói đi, máy đang nghe…'); }; r.onaudiostart = () => mlog('audiostart'); r.onspeechstart = () => mlog('speechstart');
  r.onresult = ev => { if (!got) mlog('co chu'); got = true; blanks = hangs = 0; if (job === j) { clearTimeout(j.max); j.read(ev); } };
  r.onerror = e => { mlog('error ' + e.error); if (job !== j) return; j.err = e.error; if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { micDead = true; free(); endJob([], e.error); } };
  r.onend = () => { mlog('end'); free(); if (job !== j) return; if (!got && ++blanks > 1) { deaf = true; return endJob([], 'deaf'); } endJob(got ? j.alts : [], j.err); };
  // nếu iOS không tự đóng phiên thì đành đóng sau 20 giây
  setTimeout(() => { if (live === r) { mlog('phai tu dong'); try { r.abort(); } catch (e) {} free(); } }, 20000);
  try { r.start(); } catch (e) { mlog('start loi ' + e); free(); endJob([], 'start'); }
}
const micMode = () => micDead || deaf ? 'type' : cl.dictation ? 'dict' : SR ? 'sr' : 'type';
function endJob(alts, err) { const j = job; if (!j) return; job = null; clearTimeout(j.t); clearTimeout(j.max); j.stop?.(); j.res({ alts: alts.filter(Boolean), err }); }
function wireDict(d) {
  d.onPartial(({ text }) => { if (job?.k === 'dict') { job.p = text; job.beat(); } });
  d.onFinal(({ text }) => { if (job?.k === 'dict') { job.f = (job.f + ' ' + text).trim(); job.p = ''; job.beat(); } });
  d.onState(({ state }) => { if (job?.k !== 'dict') return; if (state === 'listening') job.live = true; else if (state === 'idle' && job.live) { const j = job; setTimeout(() => job === j && endJob([(j.f + ' ' + j.p).trim()]), 250); } });
}
// Trả về {alts:[...], err}. goal: câu mẫu, nghe đủ thì dừng sớm.
function listen({ goal, onText, pause = 1300 } = {}) {
  if (job) { finishListen(); return Promise.resolve({ alts: [], err: 'busy' }); }
  stopAll(); const kind = micMode();
  return new Promise(res => {
    const j = job = { k: kind, res, f: '', p: '', alts: [] };
    const text = () => (j.f + ' ' + j.p).trim();
    j.beat = () => { onText?.(text()); clearTimeout(j.t); const full = goal && E.grade(goal, text()).score > .99; j.t = setTimeout(() => finishListen(), full ? 350 : pause); };
    j.max = setTimeout(() => finishListen(), 22000); j.t = setTimeout(() => finishListen(), 7500);
    if (kind === 'dict') { cl.dictation.start().catch(e => { if (e?.code === 'not_granted') cl.dictation = null; endJob([], e?.code || 'denied'); }); return; }
    if (IOS) { j.ios = 1; j.read = ev => take(ev); iosListen(j, text, onText); return; }
    const r = new SR(); j.r = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    r.onresult = ev => take(ev);
    function take(ev) {
      if (job !== j) return; let f = '', p = ''; const alts = [];
      for (let i = 0; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) f += ' ' + x[0].transcript; else p += ' ' + x[0].transcript; for (let a = 0; a < x.length; a++) alts[a] = ((alts[a] ?? '') + ' ' + x[a].transcript).trim(); }
      f = f.trim(); p = p.trim(); const now = (f + ' ' + p).trim();
      if (j.last && now.length < j.last.length * .5 && !j.last.toLowerCase().startsWith(now.toLowerCase())) j.keep = ((j.keep || '') + ' ' + j.last).trim(); // iOS 18 xoá phần đã nghe sau quãng nghỉ
      j.last = now; j.f = ((j.keep || '') + ' ' + f).trim(); j.p = p; j.alts = j.keep ? [text()] : [now, ...alts.slice(1)]; if (now) j.beat();
    }
    r.onerror = e => { if (job !== j) return; j.err = e.error; if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { micDead = true; endJob([], e.error); } };
    r.onend = () => job === j && endJob(j.alts.length ? j.alts : [text()], j.err);
    j.stop = () => { try { r.abort(); } catch (e) {} };
    try { r.start(); } catch (e) { endJob([], 'start'); }
  });
}
function finishListen() {
  const j = job; if (!j) return;
  if (j.ios) { if (j.last) endJob(j.alts); return; } // không cắt phiên trên iOS, chỉ chấm phần đã nghe
  clearTimeout(j.t);
  if (j.k === 'dict') { cl.dictation?.stop().catch(() => {}); j.t = setTimeout(() => job === j && endJob([(j.f + ' ' + j.p).trim()]), 1500); return; }
  try { j.r.stop(); } catch (e) {} j.t = setTimeout(() => job === j && endJob(j.alts.length ? j.alts : [j.f || j.p]), 700); // Safari đôi khi không báo kết thúc
}
const micErr = e => e === 'deaf' ? 'Micro của Safari bị treo (lỗi của iOS). Đọc bằng micro trên bàn phím ở dưới, hoặc đóng hẳn trình duyệt rồi mở lại.<details><summary>Chi tiết để báo lỗi</summary>' + esc((navigator.userAgent.match(/OS [\d_]+|Version\/[\d.]+/g) || []).join(' ') + (navigator.standalone ? ' màn hình chính' : '') + ' | ' + micLog.join(' | ')) + '</details>' : /not-allowed|not_granted|service|capture/.test(e || '') ? 'Micro đang bị chặn. Chuyển sang bàn phím: chạm biểu tượng micro trên bàn phím tiếng Anh rồi đọc.' : e === 'network' ? 'Mất mạng nên máy chưa nghe được.' : 'Chưa nghe thấy gì. Bấm micro rồi đọc to, rõ.';
// Khối nhập bằng bàn phím khi không có micro. Trả về html và gắn sự kiện sau.
const typeBox = ph => `<form class="typ" id="typ"><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" enterkeyhint="done" placeholder="${ph}"><button class="btn red">Gửi</button><small>Để nói: chạm biểu tượng micro trên bàn phím (chọn bàn phím English).${deaf ? ' <button type="button" id="unmute" style="text-decoration:underline;min-height:44px">Thử lại micro</button>' : ''}</small></form>`;
view.addEventListener('click', e => { if (e.target.id === 'unmute') { deaf = false; blanks = 0; onMic?.(); } });

// ================= Điều hướng =================
let cur = { tab: 'learn' }, onMic = null;
const TABS = { learn, listen: listenTab, toby: tobyTab, review: reviewTab };
function go(tab) { leave(); cur = { tab }; document.body.classList.remove('full'); for (const b of document.querySelectorAll('#tabs button')) { b.classList.toggle('on', b.dataset.tab === tab); b.toggleAttribute('aria-current', b.dataset.tab === tab); } TABS[tab](); scrollTo(0, 0); }
function leave() { onMic = null; stopAll(); if (job) endJob([]); if (recState) stopRec(true); setTimeout(primeSoon); }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.tab); };
const on = (sel, fn, root = view) => { for (const e of root.querySelectorAll(sel)) e.onclick = ev => fn(e, ev); };

// ================= Chủ đề =================
const topicItems = t => t.words.flatMap(w => [w.en, ...w.s.map(s => s[1])]);
const cnt = arr => arr.filter(x => learned(x)).length;
const wordDrill = (t, w) => [{ en: w.en, vi: w.vi, ctx: 'Từ vựng', word: 1 }, ...w.s.map(([ctx, en, vi, note]) => ({ en, vi, ctx, note, key: w.en }))];
function nextWord() { for (const t of D.topics) for (const w of t.words) { const l = wordDrill(t, w); if (cnt(l.map(x => x.en)) < l.length) return { t, w }; } return null; }
function learn() {
  const nx = nextWord(), today = S.days[dayStr()] || 0; let streak = 0; for (let i = today ? 0 : 1; S.days[dayStr(-i)]; i++) streak++;
  view.innerHTML = `<div class="hero"><div class="in"><div class="txt"><h1>Nói tiếng Anh cùng Toby</h1><p>Đọc đến khi chuẩn mới qua câu.</p>${nx ? `<button class="btn" id="cont">Học: ${esc(nx.w.en)}</button>` : ''}</div>${BOT}</div></div>
  <div class="in"><div class="stat"><div><b>${today}</b><span>câu đạt hôm nay</span></div><div><b>${streak}</b><span>ngày liên tiếp</span></div><div><b>${Object.keys(S.it).length}</b><span>câu đã học</span></div></div>
  ${window.FILMS ? `<div class="sec"><h2>Phim tình huống</h2><p>Mỗi tập có đủ từ vựng của một chủ đề.</p><div class="films">${D.topics.filter(t => film(t.id)).map(t => `<button data-v="${t.id}"><span class="ph"><img src="vid/${t.id}.jpg" alt="" width="540" height="625" loading="lazy"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></i></span><b>${esc(t.vi)}</b><small lang="en">${esc(film(t.id)[0])}</small></button>`).join('')}</div></div>` : ''}
  <div class="sec"><h2>Chủ đề</h2><p>Mỗi từ đi kèm nhiều cách nói của người bản xứ.</p><ul class="list">${D.topics.map(t => { const a = topicItems(t), c = cnt(a); return `<li><button class="row ${c === a.length ? 'done' : ''}" data-t="${t.id}"><span class="ic">${ic(t.id)}</span><span><b>${esc(t.vi)}</b><small lang="en">${esc(t.en)}</small><span class="bar" style="display:block"><i style="width:${c / a.length * 100}%"></i></span></span><span class="n">${t.words.length} từ</span></button></li>`; }).join('')}</ul></div>
  <div class="sec"><h2>Cách chấm</h2><div class="set"><label for="oReps">Số lần phải đọc đúng mỗi câu<select id="oReps"><option value="1">1 lần</option><option value="2">2 lần</option><option value="3">3 lần</option></select></label><label for="oPass">Độ khó<select id="oPass"><option value="0.7">Dễ, 70%</option><option value="0.85">Chuẩn, 85%</option><option value="0.95">Khắt khe, 95%</option></select></label></div></div></div>`;
  $('#oReps').value = S.opt.reps; $('#oPass').value = S.opt.pass;
  $('#oReps').onchange = e => { S.opt.reps = +e.target.value; save(); }; $('#oPass').onchange = e => { S.opt.pass = +e.target.value; save(); };
  if (nx) $('#cont').onclick = () => { load(nx.t.id).catch(() => {}); drill({ items: wordDrill(nx.t, nx.w), back: () => go('learn'), again: () => { const n = nextWord(); n && drill({ items: wordDrill(n.t, n.w), back: () => go('learn') }); } }); };
  on('[data-t]', b => topic(b.dataset.t)); on('[data-v]', b => watch(b.dataset.v, () => topic(b.dataset.v)));
}
// Phim tình huống: vid/<chủ đề>.mp4, dựng bằng src/video
const film = id => (window.FILMS || {})[id], mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
function watch(id, back) {
  leave(); const f = film(id), t = D.topics.find(x => x.id === id); document.body.classList.add('full');
  view.innerHTML = `<div class="film"><button class="ib" id="bk" aria-label="Đóng phim">${ic('x')}</button><video id="vd" controls playsinline autoplay preload="auto" poster="vid/${id}.jpg" src="vid/${id}.mp4"></video></div>`;
  const v = $('#vd'), close = () => { v.pause(); v.removeAttribute('src'); v.load(); unprime(); back(); };
  if (IOS && navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {}
  $('#bk').onclick = close; v.onended = close; v.onerror = () => { if (v.getAttribute('src')) { back(); toast('Chưa tải được phim. Kiểm tra mạng rồi thử lại.'); } }; v.play().catch(() => {}); scrollTo(0, 0);
}
function topic(id) {
  leave(); const t = D.topics.find(x => x.id === id); cur = { tab: 'learn', topic: id }; load(id).catch(() => {}); document.body.classList.remove('full');
  view.innerHTML = `<div class="head"><div class="in"><div class="top"><button class="ib" id="bk" aria-label="Quay lại">${ic('back')}</button></div><h1>${esc(t.vi)}</h1><p>Xem phim trước cho dễ nhớ, rồi chọn một từ để luyện nói.</p></div></div>
  <div class="in">${film(id) ? `<button class="fcard" id="fm"><span class="ph"><img src="vid/${id}.jpg" alt="" width="540" height="625"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></i></span><span><b lang="en">${esc(film(id)[0])}</b><small>${esc(film(id)[1])}</small><small>${mmss(film(id)[2])}, đủ ${t.words.length} từ của chủ đề</small></span></button>` : ''}<ul class="list">${t.words.map((w, i) => { const a = [w.en, ...w.s.map(s => s[1])], c = cnt(a); return `<li><button class="row ${c === a.length ? 'done' : ''}" data-w="${i}"><span class="ic">${c === a.length ? ic('ok') : i + 1}</span><span><b lang="en">${esc(w.en)}</b><small>${esc(E.ipa(w.en))}</small><small>${esc(w.vi)}</small></span><span class="n">${c}/${a.length} câu</span></button></li>`; }).join('')}
  <li><button class="row" id="rp"><span class="ic">${ic('social')}</span><span><b>Đóng vai: ${esc(t.play.vi)}</b><small>Nói chuyện với Toby bằng các câu vừa học</small></span><span></span></button></li></ul></div>`;
  $('#bk').onclick = () => go('learn'); $('#rp').onclick = () => play(t, () => topic(id)); if (film(id)) $('#fm').onclick = () => watch(id, () => topic(id)); scrollTo(0, 0);
  on('[data-w]', b => { const i = +b.dataset.w, run = k => drill({ items: wordDrill(t, t.words[k]), back: () => topic(id), again: t.words[k + 1] ? () => run(k + 1) : null, againLabel: t.words[k + 1] ? 'Từ tiếp theo: ' + t.words[k + 1].en : '' }); run(i); });
}

// ================= Nghe và bắt chước =================
function listenTab() {
  view.innerHTML = `<div class="hero"><div class="in"><div class="txt"><h1>Nghe rồi bắt chước</h1><p>Chưa cần hiểu. Nghe, nhại lại y hệt, rồi mới xem chữ và nghĩa.</p></div>${BOT}</div></div><div class="in"><ul class="list">${D.levels.map((l, i) => { const a = l.s.map(s => s[0]), c = cnt(a); return `<li><button class="row ${c === a.length ? 'done' : ''}" data-l="${i}"><span class="ic">${i + 1}</span><span><b>${esc(l.vi)}</b><small>${esc(l.sub)}</small><span class="bar" style="display:block"><i style="width:${c / a.length * 100}%"></i></span></span><span class="n">${c}/${a.length}</span></button></li>`; }).join('')}</ul></div>`;
  on('[data-l]', b => { const l = D.levels[+b.dataset.l]; load(l.id).catch(() => {}); let a = l.s.filter(s => !learned(s[0])); if (!a.length) a = l.s; const run = () => drill({ blind: 1, items: a.slice(0, 7).map(([en, vi, note]) => ({ en, vi, note, ctx: l.vi })), back: () => go('listen') }); run(); });
}

// ================= Màn luyện nói =================
function drill(o) {
  leave(); document.body.classList.add('full'); const items = o.items.slice(); let ix = 0, it, streak, fails, shown, res, part, parts, passed = 0, hard = 0, rate = 1, cmpOn = false, fixed;
  const full = () => plain(it.en), W = () => full().split(' ');
  function start(auto = true) {
    it = items[ix]; streak = 0; fails = 0; shown = !o.blind; res = null; cmpOn = false; fixed = {}; part = null; parts = null; rate = 1;
    if (o.blind && / \/ /.test(it.en)) cutUp();
    draw(); if (auto) wait(280).then(() => it === items[ix] && !job && hear());
  }
  // Chia câu dài thành khúc, luyện cộng dồn: khúc 1, khúc 2, ..., cả câu
  function cutUp() { let a = 0; const segs = it.en.split(' / ').map(s => { const n = s.split(' ').length, r = [a, a + n]; a += n; return r; }); parts = [...segs, [0, a]]; if (segs.length > 2) parts.splice(2, 0, [0, segs[1][1]]); part = 0; streak = 0; }
  const seg = () => parts ? parts[part] : [0, W().length];
  const goal = () => W().slice(...seg()).join(' ');
  const reps = () => parts && part < parts.length - 1 ? 1 : S.opt.reps;
  const recall = () => !it.word && !o.blind && reps() > 1 && streak === reps() - 1 && !res && !shown2; let shown2 = false;
  function hear(r) { if (r) rate = r; const wv = $('.wave'); wv?.classList.add('on'); const [a, b] = seg(); return speak(full(), { rate, from: a, to: b, onWord: i => { for (const e of view.querySelectorAll('.en .w')) e.classList.toggle('now', +e.dataset.i === i); } }).then(() => wv?.classList.remove('on')); }
  function sentence() {
    const [a, b] = seg(), w = W();
    if (o.blind && !shown) return `<div class="ear"><div class="wave">${[30, 55, 80, 45, 95, 60, 100, 50, 85, 40, 65, 30].map(h => `<i style="--h:${h}%"></i>`).join('')}</div><p>Nghe kỹ rồi nhại lại y hệt, chưa cần hiểu.</p></div>`;
    if (recall()) return `<p class="en hid" aria-label="Câu đang được che">${esc(w.map(x => x.replace(/[A-Za-z']/g, '_')).join(' '))}</p>`;
    const lk = o.blind || it.word ? E.links(full()) : [];
    return `<p class="en" lang="en">${w.map((x, i) => { if (i < a || i >= b) return ''; const r = res?.words[i - a]; return `<span class="w ${r ? r.score > .99 ? 'hit' : r.score > .3 ? 'near' : 'miss' : ''}" data-i="${i}">${esc(x)}</span>` + (i < b - 1 ? lk[i] ? '<span class="lk">‿</span>' : ' ' : ''); }).join('')}</p>`;
  }
  function draw() {
    const need = reps(), rc = recall(), bads = res && !res.ok ? res.words.filter(r => r.score < .99) : res ? res.words.filter(r => r.score < .5) : [];
    const step = parts ? part < parts.length - 1 ? `Khúc ${part + 1}/${parts.length - 1}` : 'Cả câu' : '';
    view.innerHTML = `<div id="drill"><div class="in top"><button class="ib" id="bk" aria-label="Thoát">${ic('x')}</button><div class="prog"><i style="width:${ix / items.length * 100}%"></i></div><span>${ix + 1}/${items.length}</span></div>
    <div class="body in"><span class="ctx">${esc(it.ctx)}${step ? ' · ' + step : ''}</span>${sentence()}${it.word ? `<p class="ipa">${esc(E.ipa(it.en))}</p>` : ''}
    ${shown ? `<p class="vi">${esc(it.vi)}</p>` : ''}${rc ? '<p class="tipn">Lần cuối: nhìn nghĩa, tự nói lại câu tiếng Anh. <button id="peek" style="text-decoration:underline;min-height:44px">Xem câu</button></p>' : shown && it.note ? `<p class="tipn">${esc(it.note)}</p>` : ''}
    <div class="ply"><button id="p1">${ic('play')}Nghe</button><button id="p2">${ic('slow')}Chậm</button>${o.blind && !shown ? `<button id="rv">${ic('eye')}Hiện chữ</button>` : ''}${canRec && o.blind ? `<button id="cm">${ic('cmp')}So giọng</button>` : ''}${!parts && / \/ /.test(it.en) ? `<button id="ct">${ic('cut')}Tập từng khúc</button>` : ''}</div>
    ${cmpOn ? '<div class="cv" id="cv"><div><span>Bản xứ</span><span id="d1"></span></div><canvas id="c1"></canvas><div><span>Bạn</span><span id="d2">Bấm “Thu giọng” rồi nhại lại</span></div><canvas id="c2"></canvas><div class="ply" style="margin:0"><button id="rc">Thu giọng</button><button id="pb" hidden>Nghe hai giọng</button></div></div>' : ''}
    <div class="steps">${Array.from({ length: need }, (_, i) => `<i class="${i < streak ? 'on' : ''}"></i>`).join('')}<span>${need > 1 ? `Đúng ${streak}/${need} lần liên tiếp` : streak ? 'Đạt' : 'Đọc đúng một lần để qua'}</span></div>
    <div class="res" id="res" aria-live="polite">${res ? `<div class="score ${res.ok ? 'good' : 'bad'}"><b>${Math.round(res.score * 100)}%</b><span>${res.ok ? 'Chuẩn rồi!' : 'Chưa chuẩn, sửa các từ dưới đây rồi đọc lại.'}</span></div><p class="heard">Máy nghe được: “${esc(res.said)}”</p>` : ''}</div>
    ${bads.slice(0, 4).map((r, i) => { const w = E.clean(r.w); return `<div class="fix ${fixed[w] ? 'ok' : ''}" data-f="${esc(w)}"><b lang="en">${esc(r.w.replace(/[.,!?]/g, ''))}<small>${esc(E.ipa(r.w))}</small></b><button class="ib" data-ph="${esc(w)}" aria-label="Nghe từ ${esc(w)}">${ic('play')}</button>${micMode() === 'type' ? '<span></span>' : `<button class="ib mic2" data-mc="${esc(w)}" aria-label="Đọc từ ${esc(w)}">${ic(fixed[w] ? 'ok' : 'mic')}</button>`}<p>${esc(fixed[w] ? 'Đã đọc đúng từ này.' : E.tip(r))}</p></div>`; }).join('')}</div>
    <div class="dock"><div class="in">${micMode() === 'type' ? typeBox('Đọc hoặc gõ câu tiếng Anh') : `<button class="sd" id="again">${ic('play')}Nghe lại</button><button class="mic" id="mic" aria-label="Bấm để đọc">${ic('mic')}</button><button class="sd" id="skip">${ic('next')}Để sau</button>`}</div>${micMode() === 'type' ? '<div class="in" style="display:block;text-align:center;margin-top:6px"><button class="sd" id="skip" style="display:inline-block">Để sau</button></div>' : ''}</div></div>`;
    $('#bk').onclick = () => { leave(); o.back(); }; $('#p1').onclick = () => hear(1); $('#p2').onclick = () => hear(.65);
    if ($('#again')) $('#again').onclick = () => hear(); $('#skip').onclick = () => { hard++; next(); };
    if ($('#peek')) $('#peek').onclick = () => { shown2 = true; draw(); }; if ($('#rv')) $('#rv').onclick = () => { shown = true; draw(); };
    if ($('#ct')) $('#ct').onclick = () => { res = null; cutUp(); draw(); hear(); };
    if ($('#cm')) $('#cm').onclick = () => { cmpOn = !cmpOn; draw(); if (cmpOn) { $('#cv').scrollIntoView({ block: 'center' }); wireCmp(full()); } };
    if (cmpOn) wireCmp(full());
    if ($('#mic')) $('#mic').onclick = talk; if ($('#typ')) $('#typ').onsubmit = e => { e.preventDefault(); const v = $('#typed').value.trim(); if (v) judge([v]); };
    on('[data-ph]', b => speak(b.dataset.ph, { rate: .85 })); on('[data-mc]', b => one(b));
  }
  async function talk() {
    if (job) return finishListen(); const m = $('#mic'); m.classList.add('rec'); $('#res').innerHTML = '<p class="heard">Đang nghe…</p>'; const at = ix;
    const r = await listen({ goal: goal(), onText: t => { const e = $('#res'); if (e) e.innerHTML = `<p class="heard">Đang nghe: “${esc(t)}”</p>`; } });
    if (at !== ix || !m.isConnected) return; m.classList.remove('rec');
    if (!r.alts.length) { if (r.err === 'busy') return; const dead = micMode() === 'type'; if (dead) draw(); $('#res').innerHTML = `<div class="bad">${micErr(r.err)}</div>`; return; }
    judge(r.alts);
  }
  async function judge(alts) {
    const g = E.best(goal(), alts), keyW = it.key ? new Set(E.norm(it.key)) : null;
    // từ khoá của bài phải đọc đúng, không cho bù điểm bằng các từ khác
    const keyBad = keyW && g.words.some(r => r.score < .5 && E.norm(r.w).some(t => keyW.has(t) && t.length > 2));
    g.ok = g.score >= S.opt.pass && !keyBad; res = g; ding(g.ok);
    if (!g.ok) { fails++; streak = 0; shown2 = false; for (const r of g.words) if (r.score < .5) { const w = E.clean(r.w); if (w.length > 1) S.bad[w] = (S.bad[w] || 0) + 1; } save(); if (o.blind && fails > 1) shown = true; draw(); $('.fix')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    streak++; const doneSeg = streak >= reps(); if (o.blind && doneSeg && (!parts || part === parts.length - 1)) shown = true; draw();
    const at = ix; if (doneSeg && (!parts || part === parts.length - 1)) { mark(it.en, fails < 2); passed++; }
    await wait(o.blind && doneSeg && shown ? 2600 : 1300); if (at !== ix || !$('#drill')) return; res = null; shown2 = false;
    if (!doneSeg) { draw(); if (!recall()) hear(); } else if (parts && part < parts.length - 1) { part++; streak = 0; draw(); hear(); } else next();
  }
  async function one(b) {
    if (job) return finishListen(); const w = b.dataset.mc; b.classList.add('rec'); const r = await listen({ goal: w, pause: 900 }); if (!b.isConnected) return; b.classList.remove('rec'); const p = b.closest('.fix').querySelector('p');
    if (!r.alts.length) { if (deaf) { draw(); $('#res').insertAdjacentHTML('beforeend', `<div class="bad">${micErr(r.err)}</div>`); } else p.textContent = micErr(r.err); return; }
    const g = E.best(w, r.alts); if (g.score > .9) { fixed[w] = 1; ding(true); if (S.bad[w]) { S.bad[w]--; if (S.bad[w] < 1) delete S.bad[w]; } save(); draw(); } else { ding(false); p.textContent = E.tip(g.words[0]); }
  }
  function next() { leave(); ix++; if (ix < items.length) return start(); finish(); }
  function finish() {
    view.innerHTML = `<div class="end">${BOT}<h1>${passed === items.length ? 'Tuyệt, đọc chuẩn hết!' : `Đạt ${passed}/${items.length} câu`}</h1><p>${hard ? 'Câu để sau vẫn nằm trong bài, quay lại lúc nào cũng được.' : 'Các câu này sẽ quay lại ở mục Ôn lại đúng lúc sắp quên.'}</p>${o.again ? `<button class="btn" id="ag">${esc(o.againLabel || 'Học tiếp')}</button>` : ''}<button class="btn ${o.again ? 'sec' : ''}" id="hm">Xong</button></div>`;
    if ($('#ag')) $('#ag').onclick = o.again; $('#hm').onclick = o.back; scrollTo(0, 0);
  }
  onMic = () => $('#drill') && (res = null, draw());
  if (!items.length) return o.back(); start();
}

// ================= Thu giọng để so nhịp với bản xứ =================
const canRec = !IOS && !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); let recState = null, mine = null;
function stopRec(drop) { const r = recState; recState = null; if (!r) return; r.drop = drop; clearTimeout(r.t); try { r.m.stop(); } catch (e) {} }
async function wavOf(blob) { ctxOn(); const b = await new Promise(async (ok, no) => ac.decodeAudioData(await blob.arrayBuffer(), ok, no)); const d = b.getChannelData(0), n = b.sampleRate * .02 | 0, e = []; for (let i = 0; i + n < d.length; i += n) { let s = 0; for (let k = 0; k < n; k++) s += d[i + k] ** 2; e.push(Math.sqrt(s / n)); } const mx = Math.max(...e, 1e-6), th = mx * .09; let a = e.findIndex(x => x > th), z = e.length; while (z > a && e[z - 1] <= th) z--; return e.slice(Math.max(0, a), z).map(x => x / mx); }
function drawWav(c, w, span) { if (!c) return; const r = devicePixelRatio || 1, W = c.width = c.clientWidth * r, H = c.height = c.clientHeight * r, g = c.getContext('2d'), s = W / span; g.fillStyle = c.id === 'c1' ? '#ffcf1f' : '#e5402a'; w.forEach((v, i) => { const h = Math.max(2 * r, v * H); g.fillRect(i * s, (H - h) / 2, Math.max(1, s * .7), h); }); }
async function wireCmp(text) {
  let nat; try { nat = await wavOf((await clipBlob(text)).blob); } catch (e) { return; } if (!$('#cv')) return;
  const show = u => { const sp = Math.max(nat.length, u?.length || 0); drawWav($('#c1'), nat, sp); $('#d1').textContent = (nat.length * .02).toFixed(1) + ' giây'; if (u) { drawWav($('#c2'), u, sp); const q = u.length / nat.length; $('#d2').textContent = (u.length * .02).toFixed(1) + ' giây' + (q > 1.35 ? ', chậm hơn, thử nối các từ liền nhau' : q < .75 ? ', nhanh hơn, giữ đủ âm cuối' : ', nhịp tốt'); } };
  show(); mine = null;
  $('#pb').onclick = async () => { await speak(text); if (!mine) return; await wait(250); const t = playTok; A.src = URL.createObjectURL(mine); A.playbackRate = 1; if (t === playTok) A.play().catch(() => {}); };
  $('#rc').onclick = async () => {
    if (recState) return stopRec(); stopAll(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Micro đang bị chặn nên chưa thu được giọng.'); return; }
    const m = new MediaRecorder(st), ch = [], me = recState = { m }; m.ondataavailable = e => ch.push(e.data);
    m.onstop = async () => { st.getTracks().forEach(t => t.stop()); if (me.drop || !$('#rc')) return; $('#rc').textContent = 'Thu lại'; mine = new Blob(ch, { type: m.mimeType }); $('#pb').hidden = false; try { show(await wavOf(mine)); } catch (e) { $('#d2').textContent = 'Đã thu, bấm nghe để so'; } };
    m.start(); $('#rc').textContent = 'Dừng thu'; $('#d2').textContent = 'Đang thu…'; me.t = setTimeout(() => stopRec(), 12000);
  };
}

// ================= Toby: đóng vai theo kịch bản =================
const face = s => { const b = $('.stage'); if (b) b.className = 'stage ' + s; };
function chatShell(title, back) {
  leave(); document.body.classList.add('full');
  view.innerHTML = `<div id="chat"><div class="stage"><div class="in"><div class="top"><button class="ib" id="bk" aria-label="Thoát">${ic('x')}</button><b>${esc(title)}</b></div>${BOT}</div></div><div class="msgs" id="msgs" aria-live="polite"><div class="in" id="ml"></div></div><div class="dock" id="dock"></div></div>`;
  $('#bk').onclick = () => { leave(); back(); };
}
function bubble(who, text, vi) {
  const d = document.createElement('div'); d.className = 'm ' + (who === 'U' ? 'me' : '');
  d.innerHTML = `<span class="bb" lang="en">${esc(text)}</span>${who === 'R' ? `<div class="ac"><button data-a="p">Nghe</button><button data-a="s">Chậm</button>${vi ? '<button data-a="v">Dịch</button>' : ''}</div><div class="tr" hidden>${esc(vi)}</div>` : ''}`;
  on('[data-a]', b => { const a = b.dataset.a; if (a === 'v') { const t = d.querySelector('.tr'); t.hidden = !t.hidden; } else toby(text, a === 's' ? .65 : 1); }, d);
  $('#ml').append(d); $('#msgs').scrollTop = 1e6; return d;
}
async function toby(t, rate) { face('talk'); await speak(t, { rate }); face(''); }
function play(t, back) {
  chatShell(t.play.vi, back); load('p-' + t.id).catch(() => {}); const L = t.play.l; let i = 0, fails = 0, ok = 0, hide = false;
  async function step() {
    if (i >= L.length) { $('#dock').innerHTML = `<div class="in" style="display:block"><p style="margin-bottom:10px"><b>Xong.</b> Bạn nói đạt ${ok}/${L.length / 2} câu.</p><button class="btn wide" id="re">${hide ? 'Tập lại, hiện câu mẫu' : 'Tập lại, che câu mẫu'}</button></div>`; $('#re').onclick = () => { hide = !hide; i = ok = 0; $('#ml').innerHTML = ''; step(); }; return; }
    const [w, en, vi] = L[i];
    if (w === 'R') { bubble('R', en, vi); $('#dock').innerHTML = ''; const at = i; await toby(en, 1); if (!$('#chat') || at !== i) return; i++; return step(); }
    fails = 0; ask();
  }
  function ask(res, err) {
    const [, en, vi] = L[i], show = !hide || fails > 0;
    $('#dock').innerHTML = `<div class="in say" style="display:block"><p class="vi">Đến lượt bạn: ${esc(vi)}</p><p class="en" lang="en">${show ? res ? res.words.map(r => `<span class="w ${r.score > .99 ? 'hit' : r.score > .3 ? 'near' : 'miss'}">${esc(r.w)}</span>`).join(' ') : esc(en) : '…'}</p><div class="res" id="res">${err ? `<span class="bad">${err}</span>` : res ? `<span class="bad">${Math.round(res.score * 100)}%.</span> ${(r => `<b lang="en">${esc(r.w.replace(/[.,!?]/g, ''))}</b>: ${esc(E.tip(r))}`)(res.words.filter(r => r.score < .99).sort((a, b) => a.score - b.score)[0])}` : ''}</div></div>
    <div class="in">${micMode() === 'type' ? typeBox('Đọc hoặc gõ câu của bạn') : `<button class="sd" id="h">${ic('play')}Nghe mẫu</button><button class="mic" id="mic" aria-label="Bấm để nói">${ic('mic')}</button><button class="sd" id="sk">${ic('next')}Bỏ qua</button>`}</div>`;
    onMic = () => ask();
    const done = alts => { const g = E.best(en, alts); if (g.score >= Math.min(S.opt.pass, .85)) { ding(true); ok++; mark(en, !fails); pass(); } else { ding(false); fails++; for (const r of g.words) if (r.score < .5) { const w = E.clean(r.w); if (w.length > 1) S.bad[w] = (S.bad[w] || 0) + 1; } save(); ask(g); } };
    const pass = () => { bubble('U', en); i++; step(); };
    if ($('#h')) $('#h').onclick = () => speak(en); if ($('#sk')) $('#sk').onclick = pass;
    if ($('#typ')) $('#typ').onsubmit = e => { e.preventDefault(); const v = $('#typed').value.trim(); if (v) done([v]); };
    if ($('#mic')) $('#mic').onclick = async e => { if (job) return finishListen(); const m = e.currentTarget; m.classList.add('rec'); face('listen'); const r = await listen({ goal: en, onText: t => { if ($('#res')) $('#res').textContent = t; } }); face(''); if (!m.isConnected) return; if (!r.alts.length) return ask(null, micErr(r.err)); done(r.alts); };
    $('#msgs').scrollTop = 1e6;
  }
  step();
}

// ================= Toby: trò chuyện AI =================
const GK = 'toby-gemini-key', getKey = () => { try { return localStorage.getItem(GK) || ''; } catch (e) { return ''; } };
const hasAI = () => !!cl.sample || !!getKey();
const LV = { beginner: 'complete beginner (A1): use only very common words, sentences under 8 words', elementary: 'elementary (A2): short everyday sentences, under 12 words each', intermediate: 'intermediate (B1): natural everyday English with common phrasal verbs' };
function rules(scene) {
  return `You are Toby, a cheerful little robot who teaches spoken English to a Vietnamese adult. You talk like a warm native American friend, not like a textbook.
Learner level: ${LV[S.opt.lvl] || LV.elementary}.
${scene ? 'Role-play scene: "' + scene + '". Take the natural other role (for example waiter, doctor, coworker, client) and stay in it while still teaching.' : 'Free chat about daily life. Follow the topics the learner brings up.'}
The learner's words come from speech recognition, so ignore punctuation, capitals and obvious mishearings.
Each turn: react to what they said in one or two short spoken sentences, then ask exactly one easy question to keep them talking. Never use emoji, lists or markdown, because your words are read aloud.
If they write or say something in Vietnamese, or ask how to say something, teach them the natural English sentence and invite them to say it.
"fix" is for real mistakes in grammar or word choice, or clearly unnatural phrasing in their LAST message: give the sentence a native would say and a short reason in Vietnamese. If their sentence was fine, or there is no learner message yet, fix is null.
"hints" are two different short replies the learner could say next to your question, at their level.
Vietnamese text must be natural and use full diacritics.
Answer with only this JSON: {"say":"what you say in English","vi":"Vietnamese translation of say","fix":null or {"better":"corrected English sentence","why":"lý do ngắn bằng tiếng Việt"},"hints":[{"en":"...","vi":"..."},{"en":"...","vi":"..."}]}`;
}
async function askAI(sys, hist, signal) {
  const h = hist.slice(-24); while (h[0]?.role === 'assistant') h.shift(); let v;
  if (cl.sample) {
    const ms = h.map((m, i) => i ? m : { role: 'user', content: sys + '\n\nThe conversation starts now. Learner: ' + m.content });
    v = await cl.sample.json(ms, { cache: false, signal });
  } else {
    const body = JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: h.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })), generationConfig: { responseMimeType: 'application/json' } });
    let last; for (const model of ['gemini-flash-latest', 'gemini-3.5-flash-lite']) { // hết lượt miễn phí ở model đầu thì thử model nhẹ
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': getKey() }, body, signal });
      if (r.ok) { const j = await r.json(), t = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''); v = JSON.parse(t.replace(/^```(json)?|```$/g, '').trim()); break; }
      last = r.status; if (![429, 404, 500, 503].includes(r.status)) break;
    }
    if (!v) throw { code: last === 429 ? 'rate_limited' : last === 400 || last === 401 || last === 403 ? 'bad_key' : 'http ' + last };
  }
  if (!v || typeof v.say !== 'string' || !v.say.trim()) throw { code: 'format' };
  return { say: v.say.trim(), vi: String(v.vi || ''), fix: v.fix && typeof v.fix.better === 'string' ? { better: v.fix.better, why: String(v.fix.why || '') } : null, hints: (Array.isArray(v.hints) ? v.hints : []).filter(x => x && typeof x.en === 'string').slice(0, 3) };
}
const aiErr = e => ({ rate_limited: 'Hết lượt AI tạm thời. Chờ một lát rồi gửi lại.', not_granted: 'Bạn chưa cho phép trang dùng Claude nên Toby chưa trả lời được.', bad_key: 'Khoá Gemini không đúng. Vào mục Toby để dán lại.' }[e?.code] || 'Toby chưa trả lời được. Kiểm tra mạng rồi gửi lại.');
function chat(scene, back) {
  chatShell(scene || 'Trò chuyện tự do', back); const sys = rules(scene), hist = []; let hints = [], busy = false, ctl;
  const alive = () => !!$('#ml') && $('#chat').dataset.c === id, id = String(Math.random()); $('#chat').dataset.c = id;
  function dock(msg = '', draft = '') {
    onMic = () => dock();
    $('#dock').innerHTML = `<div class="in" style="display:block"><div class="hint">${hints.map((h, i) => `<button data-h="${i}"><span lang="en">${esc(h.en)}</span><small>${esc(h.vi)}</small></button>`).join('')}</div><p class="heard" id="res" style="margin-bottom:8px">${msg}</p></div>
    <div class="in">${micMode() === 'type' ? typeBox('Nói hoặc gõ, tiếng Việt cũng được') : `<button class="sd" id="kb">${ic('kb')}Gõ chữ</button><button class="mic" id="mic" aria-label="Bấm để nói">${ic('mic')}</button><button class="sd" id="au" aria-pressed="${!!S.opt.auto}">${ic('social')}Rảnh tay: ${S.opt.auto ? 'bật' : 'tắt'}</button>`}</div>`;
    on('[data-h]', b => speak(hints[+b.dataset.h].en), $('#dock'));
    if ($('#mic')) $('#mic').onclick = mic; if ($('#au')) $('#au').onclick = () => { S.opt.auto = S.opt.auto ? 0 : 1; save(); dock(S.opt.auto ? 'Toby nói xong sẽ tự bật micro.' : ''); };
    const wire = () => { $('#typed').value = draft; $('#typ').onsubmit = e => { e.preventDefault(); const v = $('#typed').value.trim(); if (v && !busy) send(v); }; };
    if ($('#typ')) wire(); if ($('#kb')) $('#kb').onclick = () => { $('#dock').lastElementChild.innerHTML = typeBox('Gõ tiếng Anh hoặc tiếng Việt'); wire(); $('#typed').focus(); };
    $('#msgs').scrollTop = 1e6;
  }
  async function mic() {
    if (job) return finishListen(); if (busy) return; const m = $('#mic'); m.classList.add('rec'); face('listen');
    const r = await listen({ pause: 1900, onText: t => { if ($('#res')) $('#res').textContent = t; } }); if (!alive()) return; face(''); if (!r.alts.length) return dock(micErr(r.err)); send(r.alts[0]);
  }
  async function send(text, retry) {
    busy = true; stopAll(); let me; if (!retry) { if (text) me = bubble('U', text); hist.push({ role: 'user', content: text || (scene ? '(The learner has just arrived. Start the scene.)' : '(Say hi and start the chat.)') }); } else me = $('#ml .me:last-of-type');
    hints = []; $('#dock').innerHTML = '<div class="in" style="display:block"><p class="heard">Toby đang nghĩ…</p></div>'; face('think'); $('#msgs').scrollTop = 1e6; ctl = new AbortController(); const lim = setTimeout(() => ctl.abort(), 45000);
    let v; try { v = await askAI(sys, hist, ctl.signal); } catch (e) { clearTimeout(lim); if (!alive()) return; busy = false; face(''); $('#dock').innerHTML = `<div class="in" style="display:block"><p class="bad" style="margin-bottom:10px">${aiErr(e)}</p><button class="btn wide" id="rt">Gửi lại</button></div>`; $('#rt').onclick = () => send(text, true); return; }
    clearTimeout(lim); if (!alive()) return; busy = false; hist.push({ role: 'assistant', content: JSON.stringify(v) });
    if (v.fix && me && E.norm(v.fix.better).join(' ') !== E.norm(text).join(' ')) {
      const c = document.createElement('div'); c.className = 'cor'; c.innerHTML = `Người bản xứ sẽ nói<b lang="en">${esc(v.fix.better)}</b><span>${esc(v.fix.why)}</span><div class="ply"><button data-x="p">${ic('play')}Nghe</button><button data-x="m">${ic('mic')}Đọc lại câu này</button></div>`; me.append(c);
      S.fx = [{ en: v.fix.better, vi: v.fix.why }, ...S.fx.filter(x => x.en !== v.fix.better)].slice(0, 60); save();
      on('[data-x]', async (b) => { if (b.dataset.x === 'p') return speak(v.fix.better); if (micMode() === 'type') return toast('Cần micro để chấm câu này.'); if (job) return finishListen(); const r = await listen({ goal: v.fix.better, onText: t => { b.lastChild.textContent = t; } }); if (!r.alts.length) { b.lastChild.textContent = 'Chưa nghe rõ, đọc lại'; return; } const g = E.best(v.fix.better, r.alts), ok = g.score >= S.opt.pass; ding(ok); b.lastChild.textContent = ok ? 'Chuẩn rồi!' : 'Chưa chuẩn, đọc lại'; const bad = g.words.filter(x => x.score < .99); c.querySelector('span').textContent = ok ? v.fix.why : bad.map(x => x.w.replace(/[.,!?]/g, '')).join(', ') + ': ' + E.tip(bad[0]); }, c);
    }
    hints = v.hints; bubble('R', v.say, v.vi); dock(); const n = hist.length; await toby(v.say, S.opt.lvl === 'beginner' ? .85 : 1); if (alive() && n === hist.length && S.opt.auto && !job && !busy && $('#mic')) { await wait(250); if (alive() && !job && !busy) mic(); }
  }
  send('');
}
function tobyTab() {
  const ai = hasAI();
  view.innerHTML = `<div class="hero"><div class="in"><div class="txt"><h1>Nói chuyện với Toby</h1><p>Toby nghe, trả lời, sửa câu sai và gợi ý câu đáp.</p>${ai ? '<button class="btn" id="free">Trò chuyện tự do</button>' : ''}</div>${BOT}</div></div><div class="in">
  ${ai ? '' : inClaude ? '<div class="sec"><h2>AI chưa sẵn sàng</h2><p>Đăng nhập Claude để trò chuyện tự do. Phần đóng vai bên dưới vẫn dùng được.</p></div>' : `<div class="sec"><h2>Bật trò chuyện tự do</h2><p>Bản này cần một khoá Gemini miễn phí của Google. Phần đóng vai bên dưới không cần khoá.</p><form class="keyf" id="kf"><ol><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>, đăng nhập, bấm tạo khoá API.</li><li>Dán khoá vào đây. Khoá chỉ lưu trên máy này.</li></ol><input id="gkey" type="password" autocomplete="off" placeholder="Khoá API" aria-label="Khoá API Gemini"><button class="btn red">Bật Toby AI</button><small style="color:var(--mute);font-size:14px">Google có thể dùng nội dung ở gói miễn phí để cải thiện sản phẩm, nên đừng nói thông tin riêng tư hay của khách hàng.</small></form></div>`}
  <div class="sec"><h2>Đóng vai tình huống</h2><p>Tập theo kịch bản trước, thuộc rồi nói tự do.</p><ul class="list">${D.topics.map((t, i) => `<li><div class="row" style="border:0;padding-bottom:9px"><span class="ic">${ic(t.id)}</span><span><b>${esc(t.play.vi)}</b><small>${esc(t.vi)}</small></span><span></span></div><div class="two"><button data-s="${i}">Theo kịch bản</button>${ai ? `<button data-f="${i}">Nói tự do</button>` : ''}</div></li>`).join('')}</ul></div>
  <div class="sec"><h2>Trình độ của Toby</h2><div class="set"><label for="oL">Toby nói chuyện ở mức<select id="oL"><option value="beginner">Mới bắt đầu</option><option value="elementary">Cơ bản</option><option value="intermediate">Khá hơn</option></select></label></div>${!inClaude && getKey() ? '<button id="rmk" style="margin-top:10px;min-height:44px;text-decoration:underline;color:var(--mute)">Xoá khoá Gemini khỏi máy này</button>' : ''}</div></div>`;
  const bk = () => go('toby'); if ($('#free')) $('#free').onclick = () => chat('', bk); $('#oL').value = S.opt.lvl; $('#oL').onchange = e => { S.opt.lvl = e.target.value; save(); };
  if ($('#kf')) $('#kf').onsubmit = e => { e.preventDefault(); const k = $('#gkey').value.trim(); if (!k) return; try { localStorage.setItem(GK, k); } catch (x) {} go('toby'); };
  if ($('#rmk')) $('#rmk').onclick = () => { try { localStorage.removeItem(GK); } catch (x) {} go('toby'); };
  on('[data-s]', b => play(D.topics[+b.dataset.s], bk)); on('[data-f]', b => { const t = D.topics[+b.dataset.f]; chat(t.play.vi, bk); });
}

// ================= Ôn lại =================
const ALL = new Map();
for (const t of D.topics) { for (const w of t.words) for (const x of wordDrill(t, w)) ALL.set(fnv(plain(x.en)), x); for (const [who, en, vi] of t.play.l) if (who === 'U' && !ALL.has(fnv(en))) ALL.set(fnv(en), { en, vi, ctx: t.play.vi }); }
for (const l of D.levels) for (const [en, vi, note] of l.s) if (!ALL.has(fnv(plain(en)))) ALL.set(fnv(plain(en)), { en, vi, note, ctx: l.vi });
function reviewTab() {
  const td = dayStr(), due = Object.keys(S.it).filter(k => S.it[k].d <= td && ALL.has(k)).sort((a, b) => S.it[a].d < S.it[b].d ? -1 : 1), bad = Object.entries(S.bad).filter(([w]) => clipOf(w)).sort((a, b) => b[1] - a[1]).slice(0, 12), nx = Object.values(S.it).map(x => x.d).filter(d => d > td).sort()[0];
  view.innerHTML = `<div class="hero"><div class="in"><div class="txt"><h1>${due.length ? due.length + ' câu cần ôn' : 'Hôm nay ôn xong rồi'}</h1><p>${due.length ? 'Ôn đúng lúc sắp quên thì nhớ lâu hơn.' : nx ? 'Lượt ôn tiếp theo: ' + nx.split('-').reverse().slice(0, 2).join('/') + '.' : 'Học vài câu, chúng sẽ quay lại đây.'}</p>${due.length ? '<button class="btn" id="rv">Ôn ngay</button>' : ''}</div>${BOT}</div></div><div class="in">
  <div class="sec"><h2>Từ bạn hay đọc sai</h2>${bad.length ? `<ul class="list">${bad.map(([w, n]) => `<li><button class="row" data-b="${esc(w)}"><span class="ic">${ic('mic')}</span><span><b lang="en">${esc(w)}</b><small>${esc(E.ipa(w))}</small></span><span class="n">sai ${n} lần</span></button></li>`).join('')}</ul><button class="btn sec wide" id="allb" style="margin-top:14px">Luyện cả ${bad.length} từ</button>` : '<p>Chưa có từ nào. Từ đọc sai sẽ tự vào danh sách này.</p>'}</div>
  <div class="sec"><h2>Câu Toby đã sửa</h2>${S.fx.length ? `<ul class="list">${S.fx.slice(0, 20).map((f, i) => `<li><button class="row" data-x="${i}"><span class="ic">${ic('play')}</span><span><b lang="en">${esc(f.en)}</b><small>${esc(f.vi)}</small></span><span></span></button></li>`).join('')}</ul>` : '<p>Nói chuyện với Toby, câu nào sai sẽ được lưu ở đây.</p>'}</div></div>`;
  const bk = () => go('review'), wd = w => ({ en: w, vi: '', ctx: 'Từ hay sai', word: 1 });
  if ($('#rv')) $('#rv').onclick = () => drill({ items: due.slice(0, 12).map(k => ALL.get(k)), back: bk });
  const clr = ws => ({ items: ws.map(wd), back: () => { for (const w of ws) if (learned(w)?.d > dayStr()) delete S.bad[w]; save(); bk(); } });
  on('[data-b]', b => drill(clr([b.dataset.b]))); if ($('#allb')) $('#allb').onclick = () => drill(clr(bad.map(x => x[0]))); on('[data-x]', b => speak(S.fx[+b.dataset.x].en));
}

document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAll(); if (job) endJob([]); } });
fetch('lex.txt').then(r => r.text()).then(E.loadLex).catch(() => {}).finally(() => go('learn'));
}
