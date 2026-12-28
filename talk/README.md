# Nói tiếng Anh cùng Toby

App luyện nghe nói cho người lớn mới học. Trang tĩnh, mở bằng Safari hoặc Chrome.

- `app.js` giao diện, micro, trò chuyện. `engine.js` chấm phát âm theo âm vị và gợi ý sửa.
- `data.js`, `lex.txt`, `au/` do `src/build.py` tạo ra từ `src/topics.txt`, `src/levels.txt`, `src/plays.txt`.
- Phiên âm: CMU Pronouncing Dictionary (BSD). Giọng đọc: Microsoft Edge neural TTS.

## Phim tình huống (`vid/`)

12 tập, mỗi chủ đề một tập, dựng bằng mã trong `src/video`: `stories.js` kịch bản, `rig.js` nhân vật, `sets.js` bối cảnh, `render.js` vẽ từng khung hình, `build.py` thu giọng, trộn tiếng và xuất ra `vid/`.

- Kiểm tra kịch bản đủ từ vựng: `node src/video/check.js`. Dựng lại một tập: `python3 src/video/build.py bed`.
- Đồ vật trong phim: Fluent Emoji (Microsoft, MIT). Font: Be Vietnam Pro (OFL).
