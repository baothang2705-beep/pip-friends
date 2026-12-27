// Chấm phát âm: so câu máy nghe được với câu mẫu theo từng từ và từng âm vị.
(function (G) {
const PH = 'AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ');
const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLM';
const IPA = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'e', ER: 'ɝː', EY: 'eɪ', F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'iː', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', OW: 'oʊ', OY: 'ɔɪ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'uː', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
const VOW = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' '));
const LEX = new Map();
function loadLex(txt) { for (const l of txt.split('\n')) { const i = l.indexOf(' '); if (i > 0) LEX.set(l.slice(0, i), l.slice(i + 1).split(',').map(parse)); } }
function parse(c) { const out = []; for (const x of c) { if (x === '1' || x === '2') out[out.length - 1].s = +x; else out.push({ p: PH[CH.indexOf(x)], s: 0 }); } return out; }
const clean = w => w.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '');
const pron = w => LEX.get(clean(w)) || null;

function ipa(phrase) {
  const out = [];
  for (const w of phrase.split(/\s+/)) {
    const p = pron(w); if (!p) return '';
    const ph = p[0], multi = ph.filter(x => VOW.has(x.p)).length > 1;
    const marks = {};
    if (multi) ph.forEach((x, i) => { // dấu nhấn đặt trước phụ âm đầu của âm tiết
      if (x.s !== 1) return; let k = i;
      if (k > 0 && !VOW.has(ph[k - 1].p) && ph[k - 1].p !== 'NG') k--;
      if (k > 0 && !VOW.has(ph[k - 1].p) && ('RLWY'.includes(ph[k].p) && 'P B T D K G F TH S SH'.split(' ').includes(ph[k - 1].p) || ph[k - 1].p === 'S' && 'PTK'.includes(ph[k].p))) k--;
      marks[k] = 'ˈ';
    });
    out.push(ph.map((x, i) => (marks[i] || '') + (x.p === 'AH' && !x.s ? 'ə' : x.p === 'ER' && !x.s ? 'ɚ' : x.p === 'IY' && !x.s ? 'i' : IPA[x.p])).join(''));
  }
  return '/' + out.join(' ') + '/';
}

// ---- Chuẩn hoá chữ ----
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function num(n) { n = +n; if (n < 20) return ONES[n]; if (n < 100) return TENS[n / 10 | 0] + (n % 10 ? ' ' + ONES[n % 10] : ''); if (n < 1000) return ONES[n / 100 | 0] + ' hundred' + (n % 100 ? ' ' + num(n % 100) : ''); if (n < 1e6) return num(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + num(n % 1000) : ''); return String(n); }
const MAP = { "can't": 'can not', "won't": 'will not', cannot: 'can not', gonna: 'going to', wanna: 'want to', gotta: 'got to', kinda: 'kind of', "let's": 'let us', ok: 'okay', mr: 'mister', "ma'am": 'madam', alright: 'all right', favour: 'favor', colour: 'color', pyjamas: 'pajamas', wifi: 'wi fi', cheque: 'check', "y'all": 'you all', 'til': 'until', yeah: 'yes' };
function norm(s) {
  s = s.toLowerCase().replace(/[’`]/g, "'").replace(/\$\s?(\d+)/g, '$1 dollars').replace(/(\d+)\s?%/g, '$1 percent')
    .replace(/(\d{1,2}):(\d\d)/g, (m, h, mm) => num(h) + (+mm ? ' ' + (+mm < 10 ? 'oh ' : '') + num(mm) : '')).replace(/\d+/g, m => ' ' + num(m) + ' ')
    .replace(/\bp\.?\s?j\.?'?s\b/g, 'pjs').replace(/[^a-z' ]/g, ' ');
  const out = [];
  for (let w of s.split(/\s+/)) {
    w = w.replace(/^'+|'+$/g, ''); if (!w) continue;
    if (MAP[w]) { out.push(...MAP[w].split(' ')); continue; }
    w = w.replace(/n't$/, ' not').replace(/'m$/, ' am').replace(/'re$/, ' are').replace(/'ll$/, ' will').replace(/'ve$/, ' have').replace(/'d$/, ' would')
      .replace(/^(it|that|what|where|who|he|she|there|how|when|here|why|one|today|name|everything)'s$/, '$1 is').replace(/'s$/, 's').replace(/'/g, '');
    out.push(...w.split(' '));
  }
  return out;
}

// ---- Độ giống nhau giữa hai từ theo âm vị ----
const NEAR = {}; // các cặp âm gần nhau chỉ trừ một phần điểm
for (const [a, b, c] of [['IH', 'IY', .5], ['UH', 'UW', .5], ['AE', 'EH', .5], ['AA', 'AO', .15], ['AH', 'AA', .5], ['AH', 'IH', .35], ['AH', 'EH', .5], ['AH', 'UH', .35], ['TH', 'T', .6], ['TH', 'S', .6], ['DH', 'D', .6], ['DH', 'Z', .6], ['S', 'Z', .4], ['T', 'D', .4], ['P', 'B', .5], ['K', 'G', .5], ['F', 'V', .5], ['SH', 'S', .6], ['CH', 'SH', .5], ['JH', 'CH', .5], ['JH', 'Z', .6], ['ZH', 'SH', .5], ['L', 'N', .7], ['V', 'W', .6], ['N', 'NG', .5], ['OW', 'AO', .5], ['ER', 'AH', .5]]) NEAR[a + b] = NEAR[b + a] = c;
function phAlign(A, B) {
  const n = A.length, m = B.length, D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i ? j ? 0 : i : j));
  const c = (a, b) => a === b ? 0 : NEAR[a + b] ?? 1;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + c(A[i - 1].p, B[j - 1].p), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const ops = []; let i = n, j = m;
  while (i || j) {
    if (i && j && D[i][j] === D[i - 1][j - 1] + c(A[i - 1].p, B[j - 1].p)) { if (A[i - 1].p !== B[j - 1].p) ops.unshift({ t: 'sub', want: A[i - 1].p, got: B[j - 1].p, at: i - 1, n }); i--; j--; }
    else if (i && D[i][j] === D[i - 1][j] + 1) { ops.unshift({ t: 'del', want: A[i - 1].p, at: i - 1, n }); i--; }
    else { ops.unshift({ t: 'ins', got: B[j - 1].p, at: i, n }); j--; }
  }
  return { sim: 1 - D[n][m] / Math.max(n, m, 1), ops };
}
const memo = new Map();
function cmp(a, b) { // so từ mẫu a với từ nghe được b
  if (a === b) return { sim: 1, ops: [] };
  const k = a + ' ' + b; if (memo.has(k)) return memo.get(k);
  const pa = LEX.get(a), pb = LEX.get(b); let best = null;
  if (pa && pb) for (const x of pa) for (const y of pb) { const r = phAlign(x, y); if (!best || r.sim > best.sim) best = r; }
  if (!best) best = { sim: 0, ops: [] };
  memo.set(k, best); return best;
}

// Khớp câu mẫu với câu nghe được. Trả về kết quả cho từng từ hiển thị.
function grade(target, said) {
  const words = target.split(/\s+/).filter(Boolean), T = [], own = [];
  words.forEach((w, i) => norm(w).forEach(t => { T.push(t); own.push(i); }));
  const S = norm(said), n = T.length, m = S.length;
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = 1; i <= n; i++) D[i][0] = i; for (let j = 1; j <= m; j++) D[0][j] = j * .3;
  const cost = (i, j) => { const s = cmp(T[i], S[j]).sim; return s > .999 ? 0 : s >= .5 ? 1.05 - s * .5 : 1.25; };
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + cost(i - 1, j - 1), D[i - 1][j] + 1, D[i][j - 1] + .3);
  const hit = new Array(n).fill(null); let i = n, j = m, extra = 0;
  while (i || j) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(i - 1, j - 1)) < 1e-9) { hit[i - 1] = S[j - 1]; i--; j--; }
    else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) i--;
    else { j--; extra++; }
  }
  const res = words.map(w => ({ w, tok: [], score: 0, heard: '', ops: [], miss: false }));
  T.forEach((t, k) => {
    const h = hit[k], c = h ? cmp(t, h) : { sim: 0, ops: [] };
    res[own[k]].tok.push({ s: c.sim > .999 ? 1 : c.sim >= .5 ? c.sim * .5 : 0, h, sim: c.sim, ops: c.ops });
  });
  res.forEach(r => {
    if (!r.tok.length) { r.score = 1; return; }
    r.score = r.tok.reduce((a, x) => a + x.s, 0) / r.tok.length;
    r.heard = r.tok.filter(x => x.h).map(x => x.h).join(' '); r.miss = !r.heard;
    r.ops = r.tok.flatMap(x => x.sim >= .34 ? x.ops : []);
  });
  let sc = n ? res.reduce((a, r) => a + r.tok.reduce((x, t) => x + t.s, 0), 0) / n : 0;
  sc = Math.max(0, sc - Math.max(0, extra - 2) * .03); // nói thừa nhiều từ thì trừ nhẹ
  return { score: sc, words: res, said };
}
// Nhiều phương án nghe được: ưu tiên phương án đầu, phương án sau bị trừ nhẹ vì máy ít chắc hơn
function best(target, alts) {
  let b = null;
  const one = norm(target).length <= 2;
  alts.forEach((a, k) => { const r = grade(target, a); r.rank = r.score - (k && !one ? .06 : 0); if (!b || r.rank > b.rank) b = r; });
  if (b) b.score = Math.max(0, Math.min(1, b.rank)); return b;
}

// ---- Cách sửa từng âm cho người Việt ----
const TIP = {
  TH: 'Đặt đầu lưỡi chạm nhẹ răng cửa trên, thò ra một chút, thổi hơi qua. Cổ không rung. Đừng đọc thành "th" hay "t" tiếng Việt.',
  DH: 'Lưỡi đặt giữa hai hàm răng như /θ/ nhưng rung cổ. Đừng đọc thành "d" hay "z".',
  S: 'Răng khép hờ, xì hơi ra như tiếng "xì". Phải nghe được tiếng xì ở cuối từ.',
  Z: 'Giống /s/ nhưng rung cổ, như tiếng ong bay "zzz".',
  SH: 'Chu môi tròn, xì hơi như khi bảo ai im lặng "suỵt".',
  ZH: 'Như /ʃ/ nhưng rung cổ.',
  CH: 'Chu môi, chặn hơi rồi bật mạnh "ch". Mạnh hơn "ch" tiếng Việt nhiều.',
  JH: 'Như /tʃ/ nhưng rung cổ, chu môi rồi bật ra.',
  R: 'Cong lưỡi về sau, không chạm vòm miệng, môi hơi tròn.',
  L: 'Đầu lưỡi chạm chân răng cửa trên. Cuối từ vẫn phải giữ lưỡi ở đó.',
  V: 'Răng trên chạm môi dưới, rung cổ. Đừng đọc thành "w" hay "d".',
  F: 'Răng trên chạm môi dưới, thổi hơi, cổ không rung.',
  T: 'Đầu lưỡi chạm chân răng rồi bật hơi. Cuối từ phải chặn hơi gọn, đừng bỏ mất.',
  D: 'Đầu lưỡi chạm chân răng, rung cổ rồi nhả nhẹ. Cuối từ đừng đọc thành "t".',
  P: 'Mím hai môi rồi bật hơi mạnh. Đầu từ phải có hơi, đừng đọc thành "b".',
  B: 'Mím môi, rung cổ rồi nhả ra.',
  K: 'Cuống lưỡi chặn ở họng rồi bật hơi. Cuối từ phải nghe được tiếng bật "k".',
  G: 'Như /k/ nhưng rung cổ.',
  W: 'Chu môi thật tròn rồi mở ra nhanh.', Y: 'Như "i" lướt thật nhanh sang âm sau.', HH: 'Thở nhẹ hơi ra từ họng.',
  M: 'Mím môi, hơi ra mũi.', N: 'Đầu lưỡi chạm chân răng, hơi ra mũi.', NG: 'Như "ng" cuối từ tiếng Việt, miệng vẫn mở.',
  IH: 'Âm "i" ngắn, thả lỏng miệng, gần giữa "i" và "ê".', IY: 'Âm "i" dài, kéo miệng sang hai bên như cười.',
  AE: 'Mở miệng rộng, nằm giữa "a" và "e".', EH: 'Như "e" tiếng Việt, ngắn.', AH: 'Như "ă/ơ" ngắn, miệng thả lỏng.', AA: 'Mở miệng to, như "a" dài.',
  AO: 'Tròn môi, như "o" dài.', OW: 'Đọc "ơu" lướt từ "ô" sang "u", đừng đọc "ô" cụt.', UH: 'Âm "u" ngắn, môi tròn lỏng.', UW: 'Âm "u" dài, chu môi.',
  EY: 'Đọc "ây" lướt từ "ê" sang "i", đừng đọc "ê" cụt.', AY: 'Như "ai", mở miệng to rồi khép.', AW: 'Như "ao", kết thúc bằng môi tròn.', OY: 'Như "oi".', ER: 'Như "ơ" cong lưỡi, có âm r.'
};
const HARD = ['TH', 'DH', 'ZH', 'JH', 'CH', 'SH', 'Z', 'V', 'R', 'S', 'L', 'AE', 'OW', 'EY', 'ER', 'K', 'T', 'D', 'P', 'F', 'IH', 'UH'];
function tip(r) { // r: một từ trong kết quả grade
  const s = [], w = clean(r.w), p = pron(r.w), last = p && p[0][p[0].length - 1];
  const op = r.ops.slice().sort((a, b) => rank(a) - rank(b))[0];
  if (r.heard && op) {
    const end = op.at >= op.n - 1;
    if (op.t === 'sub') s.push(`Máy nghe ra “${r.heard}”: âm /${IPA[op.want]}/ ${end ? 'cuối từ ' : ''}bị thành /${IPA[op.got]}/.`);
    else if (op.t === 'del') s.push(`Máy nghe ra “${r.heard}”: thiếu âm /${IPA[op.want]}/${end ? ' ở cuối từ' : ''}.`);
    else s.push(`Máy nghe ra “${r.heard}”: thừa âm /${IPA[op.got]}/.`);
    if (op.want) s.push(TIP[op.want]);
  } else {
    s.push(r.heard ? `Máy nghe ra “${r.heard}”.` : 'Máy không nghe thấy từ này, đọc rõ hơn.');
    if (p) {
      const h = HARD.find(x => p[0].some(y => y.p === x));
      if (last && !VOW.has(last.p) && ['S', 'Z', 'T', 'D', 'K', 'P', 'CH', 'SH', 'JH', 'F', 'V', 'TH', 'L'].includes(last.p)) s.push(`Nhớ đọc rõ âm cuối /${IPA[last.p]}/. ` + TIP[last.p]);
      else if (h) s.push(`Chú ý âm /${IPA[h]}/: ` + TIP[h]);
    }
  }
  if (p && p[0].filter(x => VOW.has(x.p)).length > 2) s.push('Từ dài: nhấn mạnh vào âm tiết sau dấu ˈ, các âm khác đọc nhẹ.');
  return s.join(' ');
}
function rank(o) { return o.t === 'ins' ? 50 : (o.at >= o.n - 1 ? 0 : 5) + Math.max(0, HARD.indexOf(o.want)) / 10; }
// Từ i nối âm sang từ i+1: phụ âm cuối gặp nguyên âm đầu
function links(en) {
  const w = en.split(' '); return w.map((x, i) => {
    if (i === w.length - 1 || /[.,!?;:]$/.test(x)) return false;
    const a = pron(x), b = pron(w[i + 1]); if (!a || !b) return false;
    const l = a[0][a[0].length - 1].p; return !VOW.has(l) && VOW.has(b[0][0].p);
  });
}
G.ENG = { loadLex, grade, best, tip, ipa, norm, links, pron, clean };
})(typeof window === 'undefined' ? globalThis : window);
