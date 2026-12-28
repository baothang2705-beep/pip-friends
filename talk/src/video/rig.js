// Nhân vật và nét vẽ cơ bản cho video tình huống (canvas 2D, không cần trình duyệt)
const { createCanvas, loadImage, Path2D } = require('@napi-rs/canvas');
const EM = require('@iconify-json/fluent-emoji-flat/icons.json').icons;
const INK = '#1b1a16', RED = '#e5402a', SUN = '#ffcf1f';
const imgs = {};
async function loadEmoji(names) {
  for (const n of names) if (!imgs[n]) {
    if (!EM[n]) throw Error('không có hình: ' + n);
    imgs[n] = await loadImage(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 32 32">${EM[n].body}</svg>`));
  }
}
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k, 0, 1); const c = 1.6; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };

// g: ngữ cảnh vẽ có thêm các nét hay dùng
function kit(c) {
  const g = {
    c,
    R(x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
    C(x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    O(x, y, a, b, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); },
    P(d, f) { c.fillStyle = f; c.fill(new Path2D(d)); },
    S(d, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); },
    E(n, x, y, s, rot = 0, a = 1, flip = 1) { const i = imgs[n]; if (!i) throw Error('chưa nạp ' + n); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(flip, 1); c.drawImage(i, -s / 2, -s / 2, s, s); c.restore(); },
    T(t, x, y, size, f, w = 800, al = 'center') { c.font = `${size}px BV${w}`; c.fillStyle = f; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); },
    G(y0, y1, a, b) { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; },
    at(x, y, s, fn, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, Math.abs(s)); fn(); c.restore(); },
  };
  return g;
}

// ---------- tư thế: vị trí hai bàn tay so với chân nhân vật ----------
const REST = [[-136, -408], [136, -408]];
const POSES = {
  rest: REST, talk: [REST[0], [206, -600]], talk2: [[-206, -590], [206, -590]], hold: [REST[0], [120, -590]],
  tray: [[-74, -560], [74, -560]], wave: [REST[0], [215, -985]], mouth: [REST[0], [58, -838]], phone: [REST[0], [98, -885]],
  look: [REST[0], [70, -660]], think: [REST[0], [48, -800]], palm: [REST[0], [30, -935]], point: [REST[0], [290, -720]],
  drive: [[-122, -372], [122, -372]], phone2: [[-128, -640], [98, -885]], cheer: [[-205, -985], [205, -985]], shrug: [[-225, -640], [225, -640]], belly: [[-46, -540], [46, -540]],
  type: [[-85, -560], [85, -560]], head: [[-108, -930], [108, -930]], up: [REST[0], [165, -1010]], hips: [[-150, -500], [150, -500]], shield: [[-90, -760], [90, -760]],
};
function pose(n) { const m = n.endsWith('<'), p = POSES[m ? n.slice(0, -1) : n]; if (!p) throw Error('tư thế ' + n); return m ? [[-p[1][0], p[1][1]], [-p[0][0], p[0][1]]] : p; }

function arm(g, sx, sy, hx, hy, side, len, wU, wF, cU, cF, hand, handR) {
  // hai đốt: vai -> khuỷu -> bàn tay
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; const max = len * 2 - 2; len = clamp(d * .6, len * .6, len);
  if (d > max) { hx = sx + dx / d * max; hy = sy + dy / d * max; dx = hx - sx; dy = hy - sy; d = max; }
  const h = Math.sqrt(Math.max(0, len * len - d * d / 4)); let nx = -dy / d, ny = dx / d;
  if (nx * side * (dy < -90 ? 1 : .55) + ny < 0) { nx = -nx; ny = -ny; }
  const ex = sx + dx / 2 + nx * h, ey = sy + dy / 2 + ny * h, c = g.c;
  c.lineCap = c.lineJoin = 'round';
  if (cF !== cU) { c.strokeStyle = cF; c.lineWidth = wF; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke(); }
  c.strokeStyle = cU; c.lineWidth = wU; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey);
  if (cF === cU) c.lineTo(lerp(ex, hx, .86), lerp(ey, hy, .86)); else c.lineTo(lerp(ex, hx, .18), lerp(ey, hy, .18));
  c.stroke(); g.C(hx, hy, handR, hand);
  return [hx, hy, Math.atan2(hy - ey, hx - ex)];
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).slice(1); };

const CAST = {
  minh: { skin: '#f2bd93', hair: '#2b211d', cut: 'side', top: 'shirt', col: '#3f7fd6', pants: '#2f3a52', brow: 8 },
  linh: { skin: '#f8cda6', hair: '#3a2320', cut: 'bob', top: 'tee', col: '#e8604c', pants: '#41557a', fem: 1, brow: 5 },
  mom: { skin: '#f3c49c', hair: '#8d8a88', cut: 'bun', top: 'tee', col: '#7a5fb0', pants: '#4a3d5e', fem: 1, glasses: 1, brow: 5 },
  sam: { skin: '#a96b42', hair: '#1d1613', cut: 'curl', top: 'waiter', col: '#ffffff', pants: '#23222a', brow: 8 },
  emma: { skin: '#fbd6b8', hair: '#c9672c', cut: 'tail', top: 'tee', col: '#1f8a70', pants: '#2c3b4d', fem: 1, brow: 5 },
  carter: { skin: '#8d5636', hair: '#1d1514', cut: 'bun', top: 'suit', col: '#8c2f4f', pants: '#3a2230', fem: 1, brow: 6 },
  doc: { skin: '#fbd6b8', hair: '#d9a441', cut: 'tail', top: 'coat', col: '#5aa9c9', pants: '#48617a', fem: 1, glasses: 1, brow: 5 },
  david: { skin: '#fbd2b0', hair: '#b5642b', cut: 'beard', top: 'tee', col: '#3b8f5a', pants: '#5b4a3a', brow: 9 },
  agent: { skin: '#c98c5f', hair: '#241a17', cut: 'side', top: 'suit', col: '#243f7a', pants: '#1c2c54', brow: 8 },
  brown: { skin: '#f6caa6', hair: '#d8d5cf', cut: 'bald', top: 'suit', col: '#6d5a45', pants: '#4b3e30', glasses: 1, brow: 9 },
};
const FACES = { // miệng cong, mày cao, mày xếch, mắt mở, má hồng
  happy: [1, 0, 0, 1, .5], calm: [.75, 2, -.05, 1, .25], sad: [-.7, 4, -.22, .9, 0], angry: [-.6, -7, .3, .85, .2], shock: [-.2, 16, 0, 1.3, 0],
  sleepy: [0, 0, -.1, .38, 0], sick: [-.55, 3, -.2, .55, 1], proud: [.9, 6, 0, .35, .3], worry: [-.45, 8, -.24, 1.1, 0], laugh: [1.25, 6, 0, .12, .8], closed: [.4, 0, 0, .05, .2], hot: [-.3, 14, -.1, 1.25, 1.6],
};

function person(g, a, t, amp) {
  const o = { ...CAST[a.who], ...(a.wear || {}) }, c = g.c, sk = o.skin, skd = shade(sk, -.16), f = a.f, sway = Math.sin(t * 1.9 + a.seed) * 3, br = Math.sin(t * 2.2 + a.seed) * 3;
  const talk = amp > .04 ? amp : 0, W = o.fem ? .9 : 1;
  // chân
  if (o.bare) { for (const s of [-1, 1]) { g.S(`M${s * 44} -440L${s * 46} -40`, sk, 62); g.R(s * 46 - 38 + s * 8, -34, 78, 36, 18, s > 0 ? '#e5402a' : '#8a5a3a'); } g.P('M-104 -500H104L112 -330H8L0 -400L-8 -330H-112Z', '#fff'); for (const [x, y] of [[-70, -440], [-40, -370], [44, -450], [80, -380], [0, -460], [-90, -380], [50, -350]]) g.P(`M${x} ${y + 12}l-13 -14a8 8 0 0 1 13 -9a8 8 0 0 1 13 9z`, RED); }
  else { for (const s of [-1, 1]) { g.S(`M${s * 44} -430L${s * 48} -40`, o.top === 'pj' ? o.col : o.pants, 82); g.R(s * 50 - 44 + s * 8, -36, 90, 40, 20, o.top === 'pj' ? '#f3efe4' : '#24201d'); } g.R(-92 * W, -500, 184 * W, 110, 30, o.top === 'pj' ? o.col : o.pants); }
  c.save(); c.translate(0, br * .4);
  // thân
  const body = `M${-62 * W} -776C${-108 * W} -768 ${-128 * W} -748 ${-126 * W} -700L${-98 * W} -${o.fem ? 575 : 560}L${-104 * W} -440Q0 -420 ${104 * W} -440L${98 * W} -${o.fem ? 575 : 560}L${126 * W} -700C${128 * W} -748 ${108 * W} -768 ${62 * W} -776Q0 -752 ${-62 * W} -776Z`;
  // tóc phía sau
  c.save(); const tilt = a.tilt + Math.sin(t * 1.3 + a.seed) * .015 + talk * Math.sin(t * 9) * .02, HX = sway, HY = -905 + br * .5;
  const headT = fn => { c.save(); c.translate(HX, HY); c.translate(0, 90); c.rotate(tilt); c.translate(0, -90); fn(); c.restore(); };
  headT(() => {
    if (o.cut === 'bob') g.P('M-108 -30C-118 -130 118 -130 108 -30C116 40 124 92 112 138C70 158 -70 158 -112 138C-124 92 -116 40 -108 -30Z', shade(o.hair, -.15));
    if (o.cut === 'tail') { const w = Math.sin(t * 2.4) * 8; g.P(`M60 -70C150 -70 ${160 + w} 30 ${134 + w} 130C${96 + w} 110 96 30 60 0Z`, shade(o.hair, -.1)); }
    if (o.cut === 'bun') g.C(0, -128, 46, shade(o.hair, -.12));
  });
  c.restore();
  g.S('M0 -800L0 -760', skd, 66); g.P(body, o.col);
  c.save(); c.clip(new Path2D(body));
  const dk = shade(o.col, -.13);
  g.P(`M${70 * W} -790L${140 * W} -790V-420H${52 * W}Q${84 * W} -600 ${70 * W} -790Z`, dk);
  if (o.top === 'pj') { for (let x = -120; x < 130; x += 34) g.R(x, -800, 8, 400, 0, 'rgba(255,255,255,.45)'); g.P('M-50 -790L0 -700L50 -790Z', sk); g.S('M-52 -782L0 -696L52 -782', shade(o.col, -.25), 9); for (const y of [-650, -590, -530]) g.C(0, y, 7, '#fff'); }
  if (o.top === 'tee') { g.O(0, -780, 44, 30, sk); }
  if (o.top === 'shirt') { g.P('M-40 -790L0 -716L40 -790Z', sk); g.P('M-58 -790L-34 -712L0 -730L-34 -790Z', shade(o.col, .35)); g.P('M58 -790L34 -712L0 -730L34 -790Z', shade(o.col, .25)); g.R(-3, -724, 6, 300, 0, dk); for (const y of [-680, -620, -560, -500]) g.C(0, y, 5, '#fff'); if (o.tie) g.P('M-14 -728H14L9 -704L20 -560L0 -536L-20 -560L-9 -704Z', o.tie); }
  if (o.top === 'suit' || o.top === 'coat') { const inn = o.top === 'coat' ? '#5aa9c9' : '#fff', out = o.top === 'coat' ? '#fbfcfd' : o.col; if (o.top === 'coat') { g.R(-140, -800, 280, 400, 0, out); g.P(`M80 -790L140 -790V-420H60Q90 -600 80 -790Z`, '#dfe7ec'); } g.P('M-46 -800L0 -600L46 -800Z', inn); if (o.top === 'suit' && !o.fem) g.P('M-12 -752H12L8 -730L15 -640L0 -612L-15 -640L-8 -730Z', RED); else g.P('M-24 -800L0 -740L24 -800Z', sk); g.P('M-50 -800L-84 -730L-60 -716L-66 -700L0 -590L-34 -720Z', shade(out, -.1)); g.P('M50 -800L84 -730L60 -716L66 -700L0 -590L34 -720Z', shade(out, -.2)); g.C(0, -550, 7, shade(out, -.4)); }
  if (o.top === 'waiter') { g.R(-140, -800, 280, 400, 0, '#fff'); g.P('M-130 -800L-50 -800L0 -640L50 -800L130 -800V-400H-130Z', '#2b2a33'); g.P('M-34 -742L-2 -728L-34 -712ZM34 -742L2 -728L34 -712Z', RED); }
  if (o.apron) { g.R(-70, -690, 140, 300, 16, o.apron); g.S('M-60 -690L-44 -790M60 -690L44 -790', o.apron, 12); g.R(-40, -560, 80, 60, 12, shade(o.apron, -.12)); }
  if (o.robe) { g.R(-140, -800, 280, 400, 0, '#fff'); g.P('M-44 -800L0 -660L44 -800Z', sk); g.S('M-46 -800L4 -650V-420', '#d7dee3', 10); g.R(-140, -560, 280, 26, 0, '#c9d3da'); }
  c.restore();
  if (o.bag) g.S(`M-80 -770L90 -500`, '#7a4a2a', 14);
  // đầu
  headT(() => {
    const lx = a.look * 20, hc = o.hair, hd = shade(hc, .12);
    if (o.cut !== 'bob') { g.C(-90 + lx * -.3, 14, 20, skd); g.C(90 + lx * -.3, 14, 20, skd); }
    g.P('M-90 -28C-92 -112 92 -112 90 -28C94 32 74 104 0 112C-74 104 -94 32 -90 -28Z', sk);
    c.save(); c.clip(new Path2D('M-90 -28C-92 -112 92 -112 90 -28C94 32 74 104 0 112C-74 104 -94 32 -90 -28Z'));
    if (o.cut === 'beard') g.P('M-100 20C-70 34 -60 44 -44 44C-20 30 20 30 44 44C60 44 70 34 100 20V130H-100Z', hc);
    if (f[4] > 1) g.R(-100, -120, 200, 240, 0, `rgba(226,52,30,${clamp((f[4] - 1) * .75, 0, .5)})`);
    if (f[4] > 0) for (const s of [-1, 1]) g.O(s * 54 + lx, 34, 20, 13, `rgba(232,84,60,${.36 * Math.min(1, f[4])})`);
    c.restore();
    // mắt
    const bl = (t * .37 + a.seed) % 1 < .035 ? .1 : 1, open = f[3] * bl;
    for (const s of [-1, 1]) {
      const ex = s * 36 + lx * 1.15, ey = -4;
      if (open < .2) g.S(f[0] > .7 ? `M${ex - 13} ${ey + 4}Q${ex} ${ey - 12} ${ex + 13} ${ey + 4}` : `M${ex - 13} ${ey}Q${ex} ${ey + 8} ${ex + 13} ${ey}`, INK, 6);
      else { if (f[3] > 1.15) g.O(ex, ey, 19, 21, '#fff'); g.O(ex + a.look * 2, ey, f[3] > 1.15 ? 9 : 11, (f[3] > 1.15 ? 10 : 15) * Math.min(1, open), INK); if (open > .5) g.C(ex + 4 + a.look * 2, ey - 5, 3.6, '#fff'); if (o.fem && open > .3) { const q = 15 * Math.min(1, open); g.S(`M${ex - s * 11} ${ey - q * .55}Q${ex - s * 2} ${ey - q * 1.5} ${ex + s * 13} ${ey - q * .5}l${s * 6} -7`, INK, 4.5); } if (f[3] < .7) g.S(`M${ex - 14} ${ey - 9 * open - 2}H${ex + 14}`, skd, 6); }
      const by = ey - (o.fem ? 40 : 34) - f[1], sl = f[2] * 26 * s; g.S(`M${ex - 17} ${by - (s > 0 ? -sl : sl) * .5 * 1}Q${ex} ${by - (o.fem ? 13 : 8)} ${ex + 17} ${by + (s > 0 ? -sl : sl) * .5}`, o.cut === 'bald' ? '#a9a59d' : hc, o.brow);
      if (o.glasses) { c.strokeStyle = '#3b3633'; c.lineWidth = 5; c.beginPath(); c.roundRect(ex - 26, ey - 22, 52, 44, 18); c.stroke(); }
    }
    if (o.glasses) g.S(`M${-10 + lx} -6Q${lx} -12 ${10 + lx} -6`, '#3b3633', 5);
    g.S(`M${lx * 1.5 - 2} 14Q${lx * 1.5 + 12} 30 ${lx * 1.5 - 4} 32`, skd, 6);
    // miệng
    const mx = lx * 1.2, my = 62, m = f[0];
    if (talk) { const h = 7 + talk * 34, w = 25 - talk * 5 + Math.sin(t * 21) * 3; c.save(); const p = new Path2D(`M${mx - w} ${my - 5 - m * 4}Q${mx} ${my - 10 + m * 5} ${mx + w} ${my - 5 - m * 4}Q${mx + w * .8} ${my + h} ${mx} ${my + h}Q${mx - w * .8} ${my + h} ${mx - w} ${my - 5 - m * 4}Z`); c.fillStyle = '#7a1f1c'; c.fill(p); c.clip(p); g.R(mx - 30, my - 14, 60, 13, 4, '#fff'); g.O(mx, my + h + 2, 17, 11, '#ea6a5c'); c.restore(); }
    else if (m > .95 && f[3] < 1.2) { g.P(`M${mx - 27} ${my - 7}Q${mx} ${my + 1} ${mx + 27} ${my - 7}Q${mx + 18} ${my + 21} ${mx} ${my + 21}Q${mx - 18} ${my + 21} ${mx - 27} ${my - 7}Z`, '#7a1f1c'); g.P(`M${mx - 24} ${my - 6}Q${mx} ${my + 1} ${mx + 24} ${my - 6}L${mx + 20} ${my + 3}Q${mx} ${my + 9} ${mx - 20} ${my + 3}Z`, '#fff'); }
    else if (f[3] > 1.2 && m < 0) g.O(mx, my + 3, 12, 15, '#7a1f1c');
    else g.S(`M${mx - 22} ${my - m * 5}Q${mx} ${my + m * 17} ${mx + 22} ${my - m * 5}`, o.cut === 'beard' ? '#6e2c1c' : '#a14436', 6.5);
    // tóc phía trước
    if (o.cut === 'side' || o.cut === 'beard') { g.P('M-98 -6C-110 -92 -84 -140 -20 -140C50 -152 106 -118 98 -6C88 -20 84 -40 80 -62C40 -56 -8 -66 -40 -86C-52 -64 -78 -50 -84 -36C-88 -24 -90 -14 -98 -6Z', hc); g.S('M-34 -108Q20 -84 70 -88', hd, 7); }
    if (o.cut === 'curl') { for (const [x, y, r] of [[-78, -52, 28], [-56, -86, 34], [-18, -104, 38], [24, -104, 38], [60, -84, 34], [80, -50, 27]]) g.C(x, y, r, hc); }
    if (o.cut === 'bob') { g.P('M-102 24C-122 -100 -70 -142 0 -140C70 -142 122 -100 102 24C92 0 88 -34 70 -64C30 -44 -40 -46 -58 -76C-74 -48 -90 -20 -102 24Z', hc); g.S('M-20 -112Q34 -108 72 -70', hd, 7); }
    if (o.cut === 'tail' || o.cut === 'bun') { g.P('M-96 0C-112 -96 -66 -138 0 -138C66 -138 112 -96 96 0C92 -34 76 -66 34 -82C-10 -70 -78 -60 -96 0Z', hc); g.S('M-10 -112Q44 -106 74 -64', hd, 7); }
    if (o.cut === 'bald') { g.P('M-94 26C-110 -10 -102 -44 -90 -52C-84 -30 -88 -4 -94 26ZM94 26C110 -10 102 -44 90 -52C84 -30 88 -4 94 26Z', hc); g.P('M-36 44C-20 34 20 34 36 44C20 52 -20 52 -36 44Z', hc); }
    if (o.towel) { g.P('M-104 -40C-124 -170 124 -170 104 -40C60 -74 -60 -74 -104 -40Z', '#fff'); g.S('M-70 -84Q0 -120 74 -92', '#d5dde2', 8); }
    if (a.mess) for (const [x, r] of [[-50, -.5], [-10, -.1], [34, .3]]) g.at(x, -128, 1, () => g.P('M-12 8Q-6 -34 4 -44Q10 -20 16 8Z', hc), r);
    if (a.sweat > .05) for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; g.O([-104, 100, 74][i], -70 + k * 90, 7, 10, `rgba(90,180,235,${a.sweat * (1 - k)})`); }
  });
  // tay
  const slv = o.robe || o.top === 'coat' ? '#fbfcfd' : o.top === 'waiter' ? '#f2f0ec' : o.col, long = o.top !== 'tee', out = {};
  for (const [s, k] of [[-1, 'l'], [1, 'r']]) {
    const [hx, hy] = a[k + 'h'], gst = talk ? Math.sin(t * 5 + s) * 12 * (Math.abs(hx) > 150 ? 1 : .2) : 0;
    const sh = [s * 104 * W, -728];
    out[k] = () => { const hp = [hx, hy + gst + br * .3]; const pr = a[k + 'p'], under = pr && pr.under; if (under) prop(g, pr, hp, t); const e = arm(g, sh[0], sh[1], hp[0], hp[1], s, 168, 66, 50, shade(slv, s > 0 ? -.13 : -.04), long ? shade(slv, s > 0 ? -.13 : -.04) : sk, sk, 31); if (pr && !under) { prop(g, pr, e, t); if (!pr.over) { g.S(`M${e[0] - 14} ${e[1] - 8}L${e[0] + 16} ${e[1] - 6}M${e[0] - 14} ${e[1] + 10}L${e[0] + 14} ${e[1] + 11}`, skd, 5); } } };
  }
  out.l(); out.r();
  c.restore();
}
// Đồ cầm tay: {e: tên hình, s, dx, dy, rot, flip} hoặc {d: hàm vẽ}
function prop(g, p, [x, y], t) { const wob = p.wob ? Math.sin(t * p.wob) : 0; if (p.d) return g.at(x + (p.dx || 0) + wob * (p.wx || 0), y + (p.dy || 0), 1, () => p.d(g, t), p.rot || 0); g.E(p.e, x + (p.dx || 0) + wob * (p.wx || 0), y + (p.dy || 0), p.s || 130, p.rot || 0, 1, p.flip || 1); }

function toby(g, a, t, amp) {
  const c = g.c, f = a.f, w = a.wear || {}, bob = Math.sin(t * 2.4 + a.seed) * 5, white = '#fff', gr = '#d3dee6';
  const map = ([x, y]) => [x * 1.02, y > -735 ? -310 + (y + 735) * .58 : -310 + (y + 735) * 1.05];
  for (const s of [-1, 1]) { g.S(`M${s * 46} -120V-36`, '#9fb0bc', 34); g.R(s * 46 - 44, -40, 88, 42, 20, RED); }
  c.save(); c.translate(0, bob * .5);
  const body = 'M-92 -300C-92 -356 92 -356 92 -300L104 -150C106 -96 -106 -96 -104 -150Z';
  g.P(body, w.col || white); c.save(); c.clip(new Path2D(body)); g.P('M40 -360H120V-80H20Q64 -200 40 -360Z', w.col ? shade(w.col, -.13) : gr);
  if (w.pj) { for (let x = -100; x < 110; x += 30) g.R(x, -360, 7, 280, 0, 'rgba(255,255,255,.5)'); for (const y of [-280, -230, -180]) g.C(0, y, 8, '#fff'); }
  else if (w.jacket) { g.R(-4, -350, 8, 260, 0, '#7a5b00'); g.R(-80, -210, 52, 46, 8, shade(w.col, -.12)); g.R(28, -210, 52, 46, 8, shade(w.col, -.22)); }
  else if (w.tie) g.P('M-16 -340H16L10 -316L20 -200L0 -176L-20 -200L-10 -316Z', w.tie);
  else { g.C(0, -240, 17, RED); g.C(-4, -245, 5, 'rgba(255,255,255,.6)'); }
  c.restore();
  // đầu theo đúng Toby trong app
  c.save(); c.translate(Math.sin(t * 1.4 + a.seed) * 4, -468 + bob * .6); c.rotate(a.tilt + Math.sin(t * 1.7 + a.seed) * .02 + (amp > .04 ? Math.sin(t * 8) * .025 : 0)); c.scale(1.9, 1.9); c.translate(-100, -92);
  g.S('M100 34V18', INK, 6); g.C(100, 13, 11.5, INK); g.C(100, 13, 6.8, a.ant || white);
  g.R(14, 72, 22, 44, 11, RED); g.R(164, 72, 22, 44, 11, '#b82f1c'); g.R(28, 34, 144, 116, 44, white);
  g.P('M128 34a44 44 0 0 1 44 44v28a44 44 0 0 1-44 44h-14c30-8 40-28 40-58s-8-50-26-58z', gr); g.R(46, 58, 108, 68, 28, INK); g.S('M60 68c6-5 16-6 26-6', 'rgba(255,255,255,.35)', 5);
  const lx = a.look * 9, bl = (t * .31 + a.seed) % 1 < .03 ? .12 : 1, cy = f[0] < -.5 && f[2] > .1 ? '#ff9b8a' : '#8df0ff', op = f[3] * bl;
  for (const s of [-1, 1]) { const ex = 100 + s * 23 + lx; if (op < .42) g.S(f[0] > .5 ? `M${ex - 9} 91Q${ex} 76 ${ex + 9} 91` : `M${ex - 9} 88H${ex + 9}`, cy, 5.5); else { const h = 22 * Math.min(1.25, op), ww = 14 * (f[3] > 1.1 ? 1.2 : 1); g.R(ex - ww / 2, 87 - h / 2, ww, h, ww / 2, cy); } if (f[2] > .15) g.S(`M${ex - 9 * s - 0} ${76}L${ex + 9 * s} ${70}`, cy, 4); if (f[2] < -.15) g.S(`M${ex - 9 * s} ${69}L${ex + 9 * s} ${75}`, cy, 4); }
  const mx = 100 + lx, m = f[0];
  if (amp > .04) g.R(mx - 13, 110 - (5 + amp * 15) / 2, 26, 5 + amp * 15, Math.min(9, (5 + amp * 15) / 2), cy); else g.S(`M${mx - 12} ${110 - m * 2.5}Q${mx} ${110 + m * 8} ${mx + 12} ${110 - m * 2.5}`, cy, 5);
  if (w.cap) { g.P('M52 46C60 -4 130 -14 150 30C176 34 184 58 178 72C166 60 150 50 146 46Z', w.cap); g.C(180, 76, 11, '#fff'); g.R(44, 36, 112, 20, 10, '#fff'); }
  c.restore();
  if (w.over) w.over(g, t);
  for (const [s, k] of [[-1, 'l'], [1, 'r']]) {
    const h = map(a[k + 'h']), gst = amp > .04 && Math.abs(h[0]) > 150 ? Math.sin(t * 6 + s) * 12 : 0, hp = [h[0], h[1] + gst], pr = a[k + 'p'];
    if (pr && pr.under) prop(g, pr, hp, t); const e = arm(g, s * 94, -296, hp[0], hp[1], s, 118, 36, 30, w.col ? shade(w.col, -.08) : '#c3d0d9', '#c3d0d9', w.glove || RED, 27); if (pr && !pr.under) prop(g, pr, e, t);
  }
  c.restore();
}
function actor(g, a, t, amp) { if (a.a < .01) return; g.c.save(); g.c.globalAlpha *= a.a; g.at(a.x, a.y, a.s, () => (a.who === 'toby' ? toby : person)(g, a, t, amp), a.rot); g.c.restore(); }
module.exports = { createCanvas, loadEmoji, kit, actor, toby, pose, FACES, CAST, lerp, clamp, ease, back, INK, RED, SUN, shade, EM };
