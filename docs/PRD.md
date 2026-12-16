# Tài Liệu Đặc Tả Sản Phẩm (PRD): Rèn Phản Xạ — Toán & Tiếng Việt Lớp 1

## 1. Tổng quan & Mục tiêu

* **Tên dự án:** Rèn Phản Xạ (`renphanxa`)

* **Hình thức:** Ứng dụng web - Responsive Desktop / Ipad / Mobile, deploy bằng Vercel.

* **Đối tượng sử dụng:**

  * **Người chơi chính:** Trẻ lớp 1 (6–7 tuổi) thao tác chạm trực tiếp trên điện thoại hoặc máy tính bảng.

  * **Người quản lý:** Phụ huynh hoặc người hướng dẫn cấu hình phạm vi bài tập và theo dõi điểm yếu của bé.

* **Mục tiêu cốt lõi:**
  * **Toán lớp 1:** Rèn tư duy phản xạ tính nhẩm không đếm ngón tay, nhận diện nhanh số lượng theo cụm (Subitizing), tách gộp mốc tròn 10 (Number Bonds) và phân loại gom nhóm hình học.
  * **Tiếng Việt lớp 1 (GDPT 2018 — HK1, giọng miền Nam):** Rèn phản xạ ghép vần & thanh điệu, luật chính tả (`c/k, g/gh, ng/ngh`) & cặp chính tả miền Nam (`hỏi/ngã`, `d/gi`, `tr/ch`, `s/x`, `-n/-ng`, `-t/-c`), đọc trơn qua hình và xếp từ thành câu ngắn trong các phiên luyện ngắn 3–5 phút mỗi ngày.

* **Nguyên tắc thiết kế (Child-first):** Không quảng cáo, không pop-up, không chữ dài dòng, vùng chạm nút tối thiểu `56x56px` (ưu tiên `64px` trở lên cho nút đáp án), phản hồi âm thanh và hình ảnh tức thì, không phạt "Game Over" gây áp lực tiêu cực.

## 2. 4 Chế độ chơi cốt lõi (MVP)

| Chế độ (`mode`) | Cơ chế hiển thị | Tương tác của bé | Kỹ năng rèn luyện | 
| ----- | ----- | ----- | ----- | 
| **Nhìn nhanh đoán số** (`subitizing`) | Hiện 3–10 chấm tròn hoặc biểu tượng sắp theo cụm (khối bi 3d, khung dưới sàng, đa màu, tùy độ khó) trong `1.8s` rồi ẩn đi; có nút "Xem lại". | Chọn 1 trong 4 nút đáp án lớn. | Nhìn nhanh biết số lượng không cần đếm từng cái. | 
| **Ghép tròn 10** (`number-bonds`) | Hiện khung 10 ô (`Ten-Frame`) đã điền sẵn `a` ô màu kèm chữ số `a`. | Chọn số `b` còn thiếu để đủ `10` (mở rộng mốc `5` hoặc `20`). | Phản xạ tách gộp số làm nền tảng tính nhẩm qua 10. | 
| **Gom nhóm & Đếm hình** (`shape-grouping`) | Vẽ SVG ngẫu nhiên 6–14 hình (tròn, vuông, tam giác, ngôi sao) với 2–3 màu, đảm bảo không chồng lấn tọa độ. | Dạng 1: Đếm theo điều kiện (*"Có mấy tam giác đỏ?"*). Dạng 2: Chạm từng hình đúng điều kiện để gom vào giỏ rồi chọn tổng. | Phân loại thuộc tính, đếm theo nhóm, tập trung thị giác. | 
| **Phản xạ cộng trừ** (`quick-math`) | Hiện phép tính cộng/trừ theo dải số cấu hình (`0–10`, `0–20`, tròn chục `0–100`), hỗ trợ dạng `a + b = ?` và `a + ? = c`. | Chọn 4 đáp án lớn hoặc bấm bàn phím số custom trên màn hình. | Phản xạ tính nhẩm nhanh và hiểu quan hệ cộng–trừ. | 

### Quy tắc sinh đề an toàn

* Phép trừ tuyệt đối không sinh kết quả âm (`a >= b`).

* 3 đáp án nhiễu phải khác nhau, không âm, nằm gần đáp án đúng (lệch `±1`, `±2`, `±3` hoặc `±10` với bài tròn chục) và không bao giờ trùng đáp án đúng.

* Số lượng hình thực tế vẽ trên `ShapeCanvasSVG` phải khớp 100% với đáp án đúng của câu hỏi.

* Không lặp lại y hệt cùng một câu hỏi ở 2 lượt liên tiếp.

## 2B. 4 Chế độ chơi Tiếng Việt Lớp 1 (HK1 — Giọng Miền Nam)

* **3 mức trình độ HK1:** `hk1-early` (Đầu HK1: chữ cái, chữ ghép, tiếng mở), `hk1-mid` (Giữa–cuối HK1 — **mặc định**: học vần thông dụng, từ/câu ngắn), `hk1-late` (Cuối HK1–HK2: vần phức tạp, đọc nhanh & xếp câu 4–5 thẻ).

| Chế độ (`mode`) | Cơ chế hiển thị | Tương tác của bé | Kỹ năng rèn luyện |
| --- | --- | --- | --- |
| **Ghép vần & Thanh điệu** (`vn-blending`) | Hiện tranh SVG phẳng + nút Loa + công thức 3 khối màu (`Âm đầu` + `Vần` + `Dấu thanh`). | 3 dạng: Điền vần (4 nút), Chọn dấu (6 nút dấu thanh màu sắc), Ghép mảnh (chạm âm đầu/vần/dấu vào khay). Sai lần 2: tách màu + đọc chậm *âm đầu → vần → tiếng*. | Nắm cấu trúc tiếng và ghép vần linh hoạt. |
| **Thám tử chính tả** (`vn-spelling`) | Hiện tranh SVG + từ khuyết âm/vần/dấu + nút Loa. | Chọn 1 trong 2 nút đối lập lớn: luật bắt buộc (`c/k`, `g/gh`, `ng/ngh`) hoặc cặp dễ nhầm miền Nam (`hỏi/ngã`, `d/gi`, `tr/ch`, `s/x`, `-n/-ng`, `-t/-c`). Sai lần 2: tô sáng chữ `e/ê/i` hoặc hiện mẹo ngắn. | Phản xạ luật chính tả HK1 và sửa lỗi phát âm vùng miền. |
| **Nhìn nhanh bắt chữ** (`vn-sight-reading`) | Hỗ trợ 2 hướng: `Hình → Chữ` (1 tranh + 4 từ) và `Chữ → Hình` (1 từ + 4 tranh SVG, tùy chọn ẩn sau `3s` + **Xem lại**). | Chạm thẻ từ hoặc thẻ tranh đúng; từ nhiễu dùng cặp gần âm/vần để ép đọc thật. Sai lần 2: tách màu `âm đầu – vần` từng tiếng + đọc mẫu. | Chuyển từ đánh vần sang đọc trơn nhanh. |
| **Xếp câu & Đọc hiểu mini** (`vn-sentence`) | Tranh SVG minh họa + khay câu (3–5 thẻ từ xáo trộn) hoặc câu ngắn 1–2 dòng khuyết 1 từ. | Xếp câu: chạm lần lượt thẻ từ lên khay (chạm lại để gỡ) rồi bấm **Kiểm tra ✓**. Điền từ: chọn 1 trong 4 thẻ từ. Sai lần 2: khóa thẻ đầu câu viết hoa hoặc tô sáng từ khóa. | Tư duy trật tự câu và đọc hiểu câu ngắn. |

### Quy tắc sinh đề an toàn cho Tiếng Việt

* Từ vựng và câu ngắn bám sát chuẩn GDPT 2018, gần gũi với trẻ miền Nam; mọi tiếng trong `lexicon` phải khớp công thức `composeSyllable(onset, rime, tone) === targetSyllable`.
* Đáp án nhiễu khác nhau đôi một, không trùng đáp án đúng; dạng `word-to-picture` đảm bảo 4 thẻ hình có `svgId` phân biệt.
* Mọi `svgId` trong bộ từ vựng, chính tả và câu phải khớp 100% với bộ minh họa SVG phẳng nội bộ.
* Không lặp lại cùng một từ/câu ở 2 lượt liên tiếp.

## 3. Cơ chế sinh đề thích ứng & Phản hồi

### Thuật toán thích ứng (Client-side Adaptive Engine)

* Mỗi câu hỏi gắn một mã kỹ năng `skillKey` (ví dụ: `subitizing_7`, `bond_10_6`, `add_over_10`, `sub_within_20`, `shape_filter_color`).

* Sau mỗi câu trả lời, ứng dụng cập nhật `SkillMetric` trong `localStorage`:

  * `attempts`: Tổng số lần làm.

  * `correct`: Số lần đúng ngay lần chọn đầu tiên.

  * `avgResponseMs`: Thời gian phản xạ trung bình (EMA - Exponential Moving Average).

  * `lastSeenAt`: Mốc thời gian gần nhất.

* **Cách tính trọng số ưu tiên:** Các `skillKey` có tỷ lệ đúng thấp hơn `80%` hoặc `avgResponseMs > 4000ms` được nâng trọng số lên `2x–3x` để tự động xuất hiện lại thường xuyên hơn ở các phiên tiếp theo.

### Phản hồi & Gợi ý trực quan

* **Trả lời đúng:** Hiệu ứng nảy nhẹ + tiếng `ting` vui tai + cộng sao vào thanh tiến độ.

* **Trả lời sai lần 1:** Nút đáp án rung nhẹ + tiếng `boop` dịu (không gây giật mình), giữ nguyên câu để bé thử lại(có thể tráo đáp án khi chọn độ khó cao).

* **Trả lời sai lần 2:** Tự động hiện gợi ý trực quan (ví dụ: hiện khung 10 chấm minh họa phép cộng/trừ, hoặc làm mờ các hình không thuộc nhóm đang hỏi) để bé tự tìm ra đáp án thay vì ép chuyển câu.

* **Hoàn thành phiên (10 hoặc 15 câu):** Hiện màn hình thưởng sao, hiệu ứng pháo giấy (confetti) và cập nhật chuỗi ngày luyện tập (streak).

## 4. Yêu cầu UX/UI & Âm thanh

* **Responsive & Cảm ứng:** Tối ưu bố cục dọc cho điện thoại và máy tính bảng; tắt `user-select` và `touch-action: manipulation` để bé chạm liên tục không bị phóng to màn hình hay bôi đen chữ.

* **Nhập liệu không bật bàn phím hệ thống:** Không dùng thẻ `<input>` cho câu trả lời; sử dụng lưới 4 nút lớn (`ChoiceGrid`) hoặc bàn phím số custom (`CustomNumPad` gồm 0–9, Xóa, Xác nhận).

* **Âm thanh không cần file ngoài:** Dùng **Web Audio API** tổng hợp âm thanh bằng `OscillatorNode` (nhẹ, không trễ khi chạy offline).

* **Giọng đọc tiếng Việt (Hybrid Audio — ưu tiên giọng nữ miền Nam):**
  * **Lớp 1 (Ưu tiên):** Gói file `.mp3` tĩnh nhẹ tại `public/audio/vi-south/` (tạo từ **VieNeu-TTS** giọng nữ miền Nam như *Thục Đoan / Mỹ Duyên*, nén `24kHz / 48kbps mono` và cache offline qua PWA `CacheFirst`). Gia đình có thể ghi đè bất kỳ file nào bằng giọng thu âm của mẹ/chị mà không cần sửa code.
  * **Lớp 2 (Dự phòng):** Tự động fallback sang **Web Speech API** (`speechSynthesis`, ưu tiên giọng `vi-VN`) khi chưa có file tĩnh hoặc thiết bị không phát được MP3; luôn kèm hình minh họa SVG để bé chơi được ngay cả khi tắt loa.

## 5. Khu vực người lớn (Parent Zone)

* **Cổng khóa (Parent Gate):** Yêu cầu giải 1 phép nhân ngẫu nhiên (ví dụ `7 × 8 = ?`) trước khi mở trang Cài đặt nhằm tránh bé bấm nhầm.

* **Tùy chỉnh bài tập:**

  * Chọn phạm vi số: `0–10`, `0–20` (không nhớ / có nhớ), hoặc tròn chục `0–100`.

  * Chọn mốc tách gộp: `5`, `10`, `20`.

  * Chỉnh thời gian hiện hình ở chế độ Nhìn nhanh: `1.2s` (Nhanh), `1.8s` (Vừa), `2.5s` (Chậm).

  * Chọn số câu mỗi phiên (`10` hoặc `15`), bật/tắt âm thanh và giọng đọc.

* **Trang chủ 2 môn dùng chung phần thưởng:** Trang chủ có 2 tab chuyển môn lớn (`Toán` | `Tiếng Việt`), dùng chung Hũ sao, Mục tiêu ngày và Chuỗi ngày (`streak`).

* **Dashboard Báo cáo nhanh:** Hiển thị chuỗi ngày luyện (streak), bộ lọc môn (`Tất cả | Toán | Tiếng Việt`), độ chính xác theo 8 chế độ và Top 5 dạng bài bé hay sai hoặc phản xạ chậm nhất, kèm cài đặt trình độ HK1 & 7 nhóm chính tả miền Nam và nút reset dữ liệu.

## 6. Kiến trúc kỹ thuật, Triển khai 

* **Frontend Stack:** React 19 + Vite + TypeScript (strict mode) + Tailwind CSS + `lucide-react` + Zustand (`persist` middleware lưu vào `localStorage`).

* **Testing:** Vitest cho toàn bộ logic trong `src/engine/`.
* **Deploy:** Ở nền tảng Vercel
## 7. Cấu trúc thư mục dự án

```
renphanxa/
├── docs/
│   └── PRD.md                     # File đặc tả sản phẩm này
├── public/
│   ├── icons/
│   │   ├── icon-192.png
│   │   └── icon-512.png
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx                # Layout gốc, khóa touch-action, điều hướng
│   │   └── router.ts              # Điều hướng đơn giản giữa Home / Play / Parent
│   ├── components/
│   │   ├── ui/                    # BigButton, ProgressBar, StarReward, Confetti
│   │   ├── keypad/                # ChoiceGrid (4 nút lớn), CustomNumPad (0-9)
│   │   └── visuals/               # TenFrameSVG, DotClusterSVG, ShapeCanvasSVG
│   ├── engine/
│   │   ├── types.ts               # GameMode, Question, SkillMetric, AppSettings
│   │   ├── adaptive.ts            # Thuật toán trọng số lặp lại câu sai/chậm
│   │   ├── audio.ts               # Web Audio API tones + SpeechSynthesis vi-VN
│   │   └── generators/
│   │       ├── index.ts
│   │       ├── subitizing.ts      # Sinh bố cục chấm xúc xắc / khung 10 / cụm màu
│   │       ├── numberBonds.ts     # Sinh bài tách gộp mốc 5, 10, 20
│   │       ├── shapeGrouping.ts   # Sinh tọa độ hình SVG không chồng lấn
│   │       └── quickMath.ts       # Sinh cộng/trừ & điền ô trống có kiểm soát
│   ├── features/
│   │   ├── home/                  # Màn hình chính chọn 4 chế độ + streak
│   │   ├── play/                  # Màn hình chơi, gợi ý trực quan, tổng kết
│   │   └── parent/                # ParentGate, SettingsPanel, WeakSkillsReport
│   ├── store/
│   │   └── useAppStore.ts         # Zustand + localStorage persist
│   ├── index.css
│   └── main.tsx
├── vite.config.ts                 # Cấu hình vite-plugin-pwa
├── tsconfig.json
└── package.json

```