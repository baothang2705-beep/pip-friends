"""Dựng video tình huống. Chạy: python3 build.py [mã chủ đề ...]   (cần ffmpeg, node, pip install edge-tts numpy)
Trước đó: npm i @napi-rs/canvas @iconify-json/fluent-emoji-flat, và font Be Vietnam Pro (.ttf) ở $BVP."""
import asyncio, hashlib, json, os, pathlib, re, subprocess, sys
import edge_tts, numpy as np
H = pathlib.Path(__file__).parent; CA = H / ".cache"; CA.mkdir(exist_ok=True); OUT = pathlib.Path(os.environ.get("OUT", H / "out")); OUT.mkdir(exist_ok=True); SR = 44100
V = {"minh": ("Brian", "-6%", "+0Hz"), "linh": ("Ava", "-6%", "+0Hz"), "toby": ("Andrew", "+0%", "+38Hz"), "mom": ("Michelle", "-4%", "-8Hz"), "sam": ("Roger", "-6%", "+0Hz"), "emma": ("Emma", "-6%", "+8Hz"),
     "carter": ("Aria", "-8%", "-6Hz"), "doc": ("Jenny", "-8%", "+0Hz"), "david": ("Guy", "-6%", "+0Hz"), "agent": ("Christopher", "-6%", "+0Hz"), "brown": ("Eric", "-8%", "-14Hz"), "word": ("Ava", "-14%", "+0Hz")}
sem = asyncio.Semaphore(8)


async def tts(who, text):
    n, r, p = V[who]; f = CA / hashlib.sha1(f"{n}{r}{p}{text}".encode()).hexdigest()
    if not f.with_suffix(".json").exists():
        async with sem:
            for k in range(6):
                try:
                    a, m = b"", []
                    async for x in edge_tts.Communicate(text, f"en-US-{n}Neural", rate=r, pitch=p, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY")).stream():
                        if x["type"] == "audio": a += x["data"]
                        else: m.append([x["text"], x["offset"] / 1e7, x["duration"] / 1e7])
                    break
                except Exception:
                    if k == 5: raise
                    await asyncio.sleep(2 ** k)
        f.with_suffix(".mp3").write_bytes(a); f.with_suffix(".json").write_text(json.dumps(m))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f.with_suffix(".mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, "f4").copy(); on = np.where(np.abs(a) > .012)[0]; s = max(0, on[0] - 1300); e = min(len(a), on[-1] + 3000)
    a = a[s:e]; a *= .12 / (np.sqrt(np.mean(a[np.abs(a) > .01] ** 2)) + 1e-6)
    return np.clip(a, -.95, .95), [[t, o - s / SR, d] for t, o, d in json.loads(f.with_suffix(".json").read_text())]


T = lambda d: np.arange(int(d * SR)) / SR
rng = np.random.default_rng(3)
noise = lambda d: rng.standard_normal(int(d * SR))
def lp(x, k):
    n = max(1, int(k)); return np.convolve(x, np.ones(n) / n, "same")
def tone(f, d, dec=8, h=(1, .3, .1)):
    t = T(d); return sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(h)) * np.exp(-dec * t) * np.minimum(1, t * 300)
def seq(*xs):
    n = max(int(o * SR) + len(x) for o, x in xs); r = np.zeros(n)
    for o, x in xs: r[int(o * SR):int(o * SR) + len(x)] += x
    return r
def sweep(a, b, d): t = T(d); f = a + (b - a) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-3 * t / d)
def moo():
    t = T(1.3); f = 135 + 40 * np.sin(np.pi * t / 1.3); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp(sum(np.sin(ph * k) / k for k in range(1, 14)), 34) * np.sin(np.pi * t / 1.3) ** .5 * .8
def goat():
    t = T(.8); f = 430 + 35 * np.sin(2 * np.pi * 11 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp(sum(np.sin(ph * k) / k for k in range(1, 9)), 10) * (.6 + .4 * np.sin(2 * np.pi * 11 * t)) * np.sin(np.pi * t / .8) ** .4 * .5
SFX = {
    "pop": lambda: sweep(420, 980, .11) * .5, "ding": lambda: tone(1318, .9, 5) * .4 + 0, "click": lambda: seq((0, noise(.012) * .5), (.09, noise(.01) * .3)),
    "boing": lambda: sweep(180, 620, .16) * .5 if 0 else seq((0, np.sin(2 * np.pi * np.cumsum(260 + 160 * np.sin(2 * np.pi * 9 * T(.55)) * np.exp(-3 * T(.55))) / SR) * np.exp(-5 * T(.55)) * .5)),
    "alarm": lambda: seq(*[(i * .5 + j * .11, tone(1760, .09, 6, (1, .5, .4)) * .4) for i in range(3) for j in range(3)]), "bang": lambda: seq(*[(i * .32, (lp(noise(.3), 8) * 2.4 + tone(110, .3, 10)) * np.exp(-14 * T(.3)) * .6) for i in range(5)]),
    "crash": lambda: seq(*[(d, (noise(.4) * .25 + tone(f, .4, 12) * .5) * np.exp(-9 * T(.4))) for d, f in ((0, 2400), (.07, 3300), (.16, 2900), (.25, 3900))]),
    "spray": lambda: lp(noise(2.6), 4) * .32 * np.minimum(1, (2.6 - T(2.6)) * 1.5), "bell": lambda: seq((0, tone(784, .8, 4) * .5), (.38, tone(622, 1, 4) * .5)),
    "horn": lambda: seq(*[(o, sum(np.sign(np.sin(2 * np.pi * f * T(d))) for f in (392, 494)) * .1) for o, d in ((0, .22), (.32, .5))]), "goat": goat, "moo": moo,
    "type": lambda: seq(*[(i * .07 + rng.random() * .02, lp(noise(.03), 5) * np.exp(-150 * T(.03)) * .3) for i in range(24)]), "ring": lambda: seq(*[(i * .05, tone(480 if i % 2 else 440, .06, 1) * .22) for i in range(18)]),
    "dead": lambda: seq(*[(1.2 + i * .34, tone(440, .2, 1, (1,)) * .3) for i in range(3)]), "thunder": lambda: lp(noise(1.9), 90) * 7 * np.exp(-2.2 * T(1.9)) + lp(noise(1.9), 3) * .1,
    "whoosh": lambda: lp(noise(1.2), 12) * np.sin(np.pi * T(1.2) / 1.2) * .7, "shutter": lambda: seq((0, noise(.03) * .5), (.1, noise(.05) * .4)),
}


def music(n):  # đàn gảy nhẹ, bốn hợp âm lặp lại
    def pluck(f, d=1.6):
        N = int(SR / f); b = lp(rng.standard_normal(N), 3); out = np.empty(int(d * SR)); L = len(out)
        for i in range(0, L, N): out[i:i + N] = b[:min(N, L - i)]; b = .497 * (b + np.roll(b, 1))
        return out * np.minimum(1, (d - T(d)) * 6)[:L]
    ch = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]; P = {m: pluck(440 * 2 ** ((m - 69) / 12)) for c in ch for m in c + [c[0] - 12]}
    st = .27; loop = np.zeros(int(st * 32 * SR) + 2 * SR)
    for b, c in enumerate(ch):
        for i, k in enumerate([-1, 1, 2, 3, 2, 1, 3, 2]):
            m = c[0] - 12 if k < 0 else c[k]; o = int((b * 8 + i) * st * SR); loop[o:o + len(P[m])] += P[m] * (1 if k < 0 else .7)
    N = int(st * 32 * SR); body = loop[:N]; body[:len(loop) - N] += loop[N:]; body /= np.abs(body).max()
    return np.tile(body, n // N + 1)[:n]


async def build(ep, topic):
    from itertools import count
    items, au = [], []; t = 0.0
    def put(a, at): au.append((at, a))
    a, m = await tts("word", topic["en"]); items.append({"k": "title", "t0": 0, "t1": 2.9, "topic": topic}); put(a, .7); put(SFX["pop"](), .25); t = 2.9
    lines = await asyncio.gather(*[tts(b["who"], re.sub(r"\.\.\.", ",", b["en"])) if b["k"] == "L" else asyncio.sleep(0) for b in ep["b"]])
    vocab, rec = {}, {}
    for i, (b, r) in enumerate(zip(ep["b"], lines)):
        it = {"k": b["k"], "i": i, "t0": t}
        if b["k"] == "S": it["t1"] = t; items.append(it); (b.get("sfx") and put(SFX[b["sfx"]]() * (1 if b["sfx"] in ("alarm", "bell") else .45), t + .05)); t += 0 if ep["b"][i + 1]["k"] == "A" else .35; items.append({"k": "gap", "t0": it["t0"], "t1": t}); continue
        if b["k"] == "A": t += b["d"]; b.get("sfx") and put(SFX[b["sfx"]](), it["t0"] + .1)
        else:
            a, marks = r; s = t + b.get("pre", .12); put(a, s); D = len(a) / SR; env = [float(np.sqrt(np.mean(a[int(k * SR / 24):int((k + 1.6) * SR / 24)] ** 2))) for k in range(int(D * 24) + 1)]
            it["s"], it["d"], it["env"] = s, D, [round(min(1, e / .2), 2) for e in env]
            ws = b["en"].split(); mk, j = [], 0  # khớp từ hiển thị với mốc của máy đọc
            cl = lambda z: re.sub(r"[^a-z0-9]", "", z.lower())
            fl = [(cl(x), st) for tx, st, du in marks for x in [tx]]
            for w in ws:
                c = cl(w); q = next((k for k in range(j, min(j + 3, len(fl))) if fl[k][0] and (fl[k][0].startswith(c) or c.startswith(fl[k][0]))), None)
                if q is None: mk.append(mk[-1] + .1 if mk else 0)
                else:
                    mk.append(fl[q][1]); acc = fl[q][0]; j = q + 1
                    while j < len(fl) and len(acc) < len(c) and c.startswith(acc + fl[j][0]): acc += fl[j][0]; j += 1
            it["marks"] = [round(x, 3) for x in mk]; it["v"] = []
            for v in b.get("v", []):
                k, sub = v if isinstance(v, list) else (v, v); pre = b["en"].lower().index(sub.lower()); wi = len(b["en"][:pre].split()); tv = s + mk[min(wi, len(mk) - 1)]
                it["v"].append({"w": k, "t": tv, "a": wi, "b": wi + len(sub.split())}); vocab[k] = tv; put(SFX["pop"]() * .5, max(0, tv - .06))
            b.get("sfx") and put(SFX[b["sfx"]]() * (.7 if b["sfx"] == "dead" else .35), s + (D * .2 if b["sfx"] != "dead" else D - .6)); t = s + D
            if b.get("sfxEnd"): put(SFX[b["sfxEnd"]](), t + .1)
            t += b.get("post", .42)
        it["t1"] = t; items.append(it)
        for w in b.get("rec", []): rec[w] = it["t0"] + .2  # ôn từ bằng cảnh khác rõ nghĩa hơn
    story_end = t; items.append({"k": "bridge", "t0": t, "t1": t + 2.2, "n": len(vocab)}); a, _ = await tts("toby", "Now, say it with me!"); put(a, t + .3); t += 2.2
    order = sorted(vocab, key=vocab.get)
    for n, w in enumerate(order):
        a, _ = await tts("word", w); d = len(a) / SR; say = 1.5 + d * 1.1; items.append({"k": "rec", "t0": t, "t1": t + .35 + d + say, "w": w, "n": n, "tv": rec.get(w, vocab[w]), "say": t + .35 + d + .1}); put(a, t + .35); put(SFX["pop"]() * .35, t + .05); t += .35 + d + say
    a, _ = await tts("toby", "Great job! Now practice with me in the app."); items.append({"k": "end", "t0": t, "t1": t + 3.6, "s": t + .3, "d": len(a) / SR}); put(SFX["ding"](), t + .05); put(a, t + .3); t += 3.6
    n = int(t * SR) + 1; mix = np.zeros(n)
    for at, x in au: o = int(at * SR); x = x[:n - o]; mix[o:o + len(x)] += x
    e = lp(np.abs(mix), SR // 5); mu = music(n) * .05 * (1 - .55 * np.clip(e / .05, 0, 1)); mu[-SR:] *= np.linspace(1, 0, SR); mix += mu
    f = CA / f"{ep['id']}.f32"; mix.astype("f4").tofile(f)
    (CA / f"{ep['id']}.tl.json").write_text(json.dumps({"id": ep["id"], "dur": t, "end": story_end, "items": items, "order": order, "vi": {w["en"]: w["vi"] for w in topic["words"]}}))
    return t


def topics():
    r = []
    for l in (H.parent / "topics.txt").read_text().splitlines():
        if l[:1] == "#": i, vi, en = [c.strip() for c in l[1:].split("|")]; r.append({"id": i, "vi": vi, "en": en, "words": []})
        elif l[:1] == "@": en, vi = [c.strip() for c in l[1:].split("|")]; r[-1]["words"].append({"en": en, "vi": vi})
    return r


async def main():
    eps = json.loads(subprocess.run(["node", "-e", "process.stdout.write(JSON.stringify(require('./stories')))"], cwd=H, capture_output=True, check=True).stdout); tp = topics(); want = sys.argv[1:] or [e["id"] for e in eps]
    for i, t in enumerate(tp): t["n"] = i + 1
    for e in eps:
        if e["id"] in want: print(e["id"], round(await build(e, next(t for t in tp if t["id"] == e["id"])), 1), "giây", flush=True)
    if os.environ.get("NORENDER"): return
    q = list(want); run = []
    async def worker():
        while q:
            i = q.pop(0); p = await asyncio.create_subprocess_exec("node", "render.js", i, str(OUT / f"{i}.mp4"), cwd=H)
            if await p.wait(): raise SystemExit(f"lỗi dựng {i}")
            print("xong", i, flush=True)
    await asyncio.gather(*[worker() for _ in range(3)])
    # đưa vào app: ../../vid/<mã>.mp4, .jpg và danh sách phim
    import shutil
    d = H.parent.parent / "vid"; d.mkdir(exist_ok=True); F = {}
    for e in eps:
        m = OUT / f"{e['id']}.mp4"
        if e["id"] in want: shutil.copy(m, d); subprocess.run(["node", "render.js", e["id"], str(d / f"{e['id']}.jpg"), "poster"], cwd=H, check=True)
        if (d / m.name).exists(): F[e["id"]] = [e["en"], e["vi"], round(json.loads((CA / f"{e['id']}.tl.json").read_text())["dur"])]
    (d / "films.js").write_text("window.FILMS = " + json.dumps(F, ensure_ascii=False) + ";\n")
asyncio.run(main())
