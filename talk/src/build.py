"""Đọc topics.txt, levels.txt, plays.txt -> ../data.js, ../lex.txt, ../au/*.mp3
Chạy: python3 build.py <thư mục chứa gói npm cmu-pronouncing-dictionary>
Cần: pip install edge-tts wordfreq. Giọng thu được giữ ở .cache để lần sau chỉ thu câu mới."""
import asyncio, json, os, re, sys, pathlib, hashlib
import edge_tts
from wordfreq import top_n_list

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent
CACHE = HERE / ".cache"
AVA, ANDREW, EMMA, BRIAN = (f"en-US-{n}Neural" for n in ("Ava", "Andrew", "Emma", "Brian"))
WORD_PACKS = 16


def fnv(s):
    h = 0x811C9DC5
    for b in s.encode():
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def rows(name):
    for line in (HERE / name).read_text().splitlines():
        if line.strip():
            yield line


def cells(s):
    return [c.strip() for c in s.split("|")]


def plain(en):
    return en.replace(" / ", " ")


topics, levels, clips = [], [], {}  # clips: pack -> [(text, voice, rate, pitch)]


def clip(pack, text, voice, rate="-4%", pitch="+0Hz"):
    clips.setdefault(pack, []).append((text, voice, rate, pitch))


n = 0
for line in rows("topics.txt"):
    if line[0] == "#":
        tid, vi, en = cells(line[1:])
        topics.append({"id": tid, "vi": vi, "en": en, "words": []})
    elif line[0] == "@":
        w, vi = cells(line[1:])
        topics[-1]["words"].append({"en": w, "vi": vi, "s": []})
        clip(topics[-1]["id"], w, AVA, "-12%")
    else:
        ctx, en, vi, note = cells(line)
        topics[-1]["words"][-1]["s"].append([ctx, en, vi, note])
        clip(topics[-1]["id"], plain(en), (AVA, ANDREW, EMMA, BRIAN)[n % 4])
        n += 1
for line in rows("levels.txt"):
    if line[0] == "#":
        i, vi, sub = cells(line[1:])
        levels.append({"id": "L" + i, "vi": vi, "sub": sub, "s": []})
    else:
        en, vi, note = cells(line)
        levels[-1]["s"].append([en, vi, note])
        clip(levels[-1]["id"], plain(en), (EMMA, BRIAN, AVA, ANDREW)[len(levels[-1]["s"]) % 4], "+0%")
by_id = {t["id"]: t for t in topics}
cur = None
for line in rows("plays.txt"):
    if line[0] == "#":
        tid, vi = cells(line[1:])
        cur = by_id[tid]["play"] = {"vi": vi, "l": []}
    else:
        who, rest = line[0], line[1:]
        en, vi = cells(rest)
        cur["l"].append([who, en, vi])
        # Toby có giọng riêng; câu của người học dùng giọng Emma
        clip("p-" + tid, en, ANDREW if who == "R" else EMMA, "-4%", "+18Hz" if who == "R" else "+0Hz")

# ---- Từ điển phiên âm (CMUdict): mỗi âm vị là một ký tự, sau nguyên âm nhấn có 1 hoặc 2 ----
PH = "AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH".split()
CODE = {p: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLM"[i] for i, p in enumerate(PH)}
js = (pathlib.Path(sys.argv[1]) / "index.js").read_text()
cmu = {}
for m in re.finditer(r"""^\s*['"]?([a-z'.\-]+?)(?:\((\d)\))?['"]?:\s*['"]([A-Z0-9 ]+)['"],?$""", js, re.M):
    cmu.setdefault(m[1], []).append(m[3])
EXTRA = {"pjs": "P IY1 JH EY2 Z", "minh": "M IH1 N", "toby": "T OW1 B IY0", "gonna": "G AA1 N AH0",
         "wanna": "W AA1 N AH0", "gotta": "G AA1 T AH0", "checkout": "CH EH1 K AW2 T", "rebalancing": "R IY0 B AE1 L AH0 N S IH0 NG",
         "pajamas": "P AH0 JH AA1 M AH0 Z", "hogging": "HH AA1 G IH0 NG", "reschedule": "R IY0 S K EH1 JH UH0 L"}


def enc(p):
    return "".join(CODE[x.rstrip("012")] + (x[-1] if x[-1] in "12" else "") for x in p.split())


words = set()
for pack in clips.values():
    for text, *_ in pack:
        words |= {w.strip("'") for w in re.findall(r"[a-z']+", text.lower())}
words.discard("")
lex = {}
for w in sorted(words | set(top_n_list("en", 16000))):
    ps = ([EXTRA[w]] if w in EXTRA else cmu.get(w, []))[:3]
    if ps:
        lex[w] = ",".join(dict.fromkeys(enc(p) for p in ps))
missing = sorted(w for w in words if w not in lex)
print("thiếu phiên âm:", missing)
(OUT / "lex.txt").write_text("\n".join(f"{w} {c}" for w, c in lex.items()))
for w in sorted(words):
    clip("w%d" % (int(fnv(w), 16) % WORD_PACKS), w, AVA, "-12%")

# ---- Thu giọng ----
sem = asyncio.Semaphore(10)


async def tts(text, voice, rate, pitch):
    CACHE.mkdir(exist_ok=True)
    f = CACHE / hashlib.sha1("|".join((text, voice, rate, pitch)).encode()).hexdigest()
    if f.with_suffix(".json").exists():
        return f.with_suffix(".mp3").read_bytes(), json.loads(f.with_suffix(".json").read_text())
    async with sem:
        for k in range(7):
            try:
                audio, marks = b"", []
                async for x in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary",
                                                    proxy=os.environ.get("HTTPS_PROXY")).stream():
                    if x["type"] == "audio":
                        audio += x["data"]
                    else:
                        marks.append([x["text"], x["offset"] // 10000, x["duration"] // 10000])
                break
            except Exception:
                if k == 6:
                    raise
                await asyncio.sleep(1.5 * 2 ** k)
    f.with_suffix(".mp3").write_bytes(audio)
    f.with_suffix(".json").write_text(json.dumps(marks))
    return audio, marks


def starts(text, marks):
    """Mốc bắt đầu (ms) của từng từ hiển thị, cộng mốc kết thúc câu."""
    out, i, split = [], 0, []
    for t, st, du in marks:  # đôi khi máy gộp hai từ vào một mốc
        ps = t.split() or [t]
        split += [[p, st + du * k // len(ps), du // len(ps)] for k, p in enumerate(ps)]
    marks = split
    clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    for w in text.split():
        c, got = clean(w), None
        acc = ""
        while i < len(marks) and len(acc) < len(c):
            got = marks[i][1] if got is None else got
            acc += clean(marks[i][0])
            i += 1
        if acc != c:
            print("lệch mốc:", text, "|", w, acc)
        out.append(got if got is not None else (out[-1] if out else 0))
    return out + [marks[-1][1] + marks[-1][2]]


async def word_batch(ws):
    """Thu nhiều từ rời trong một lượt rồi cắt theo khung MP3 (48 kbps, 24 kHz: 144 byte = 24 ms)."""
    key = lambda w: CACHE / hashlib.sha1("|".join((w, AVA, "-12%", "+0Hz")).encode()).hexdigest()
    ws = [w for w in ws if not key(w).with_suffix(".json").exists()]
    if len(ws) < 4:
        return
    audio, marks = await tts(" ".join(w.capitalize() + "." for w in ws), AVA, "-12%", "+0Hz")
    same = lambda a, b: re.sub("[^a-z]", "", a.lower()) == re.sub("[^a-z]", "", b.lower())
    if len(marks) != len(ws) or not all(same(m[0], w) for m, w in zip(marks, ws)):
        if len(ws) > 4:
            await asyncio.gather(word_batch(ws[: len(ws) // 2]), word_batch(ws[len(ws) // 2:]))
        return  # nhóm nhỏ vẫn lệch thì main() thu lẻ từng từ
    for i, (w, (_, st, du)) in enumerate(zip(ws, marks)):
        nxt = marks[i + 1][1] if i + 1 < len(marks) else st + du + 400
        a, b = max(0, st - 70) // 24, min(st + du + 220, nxt - 40) // 24
        key(w).with_suffix(".mp3").write_bytes(audio[a * 144: b * 144])
        key(w).with_suffix(".json").write_text(json.dumps([[w, st - a * 24, du]]))


async def main():
    ws = sorted(words)
    await asyncio.gather(*(word_batch(ws[i: i + 30]) for i in range(0, len(ws), 30)))
    print("xong từ rời", flush=True)
    au = OUT / "au"
    au.mkdir(exist_ok=True)
    index = {}
    for pack, items in clips.items():
        items = list({t[0]: t for t in items}.values())
        res = await asyncio.gather(*(tts(*t) for t in items))
        blob, idx = b"", {}
        for (text, *_), (audio, marks) in zip(items, res):
            idx[fnv(text)] = [len(blob), len(audio)] + ([] if pack[0] == "w" and pack[1:].isdigit() else [starts(text, marks)])
            blob += audio
        (au / f"{pack}.mp3").write_bytes(blob)
        index[pack] = idx
        print(pack, len(items), len(blob) // 1024, "KB", flush=True)
    (OUT / "data.js").write_text(
        "// Tạo bởi src/build.py, không sửa tay\nwindow.DATA=" +
        json.dumps({"topics": topics, "levels": levels, "au": index, "wp": WORD_PACKS}, ensure_ascii=False, separators=(",", ":")) + ";\n")


asyncio.run(main())
