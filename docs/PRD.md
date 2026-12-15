# Tài Liệu Đặc Tả Sản Phẩm (PRD): Toán Phản Xạ Lớp 1

## 1. Tổng quan & Mục tiêu

* **Tên dự án:** Rèn Phản Xạ (`renphanxa`)

* **Hình thức:** Ứng dụng web - Responsive Desktop / Ipad / Mobile, deploy bằng Vercel.

* **Đối tượng sử dụng:**

  * **Người chơi chính:** Trẻ lớp 1 (6–7 tuổi) thao tác chạm trực tiếp trên điện thoại hoặc máy tính bảng.

  * **Người quản lý:** Phụ huynh hoặc người hướng dẫn cấu hình phạm vi bài tập và theo dõi điểm yếu của bé.

* **Mục tiêu cốt lõi:** Rèn tư duy phản xạ tính nhẩm không đếm ngón tay, nhận diện nhanh số lượng theo cụm (Subitizing), tách gộp mốc tròn 10 (Number Bonds) và phân loại gom nhóm hình học trong các phiên luyện ngắn 3–5 phút mỗi ngày.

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

* **Giọng đọc tiếng Việt (tùy chọn):** Tích hợp **Web Speech API** (`speechSynthesis`, ưu tiên giọng `vi-VN`) đọc câu hỏi ở chế độ Gom nhóm hình học hoặc khi bé bấm nút loa; có công tắc bật/tắt độc lập trong Cài đặt.

## 5. Khu vực người lớn (Parent Zone)

* **Cổng khóa (Parent Gate):** Yêu cầu giải 1 phép nhân ngẫu nhiên (ví dụ `7 × 8 = ?`) trước khi mở trang Cài đặt nhằm tránh bé bấm nhầm.

* **Tùy chỉnh bài tập:**

  * Chọn phạm vi số: `0–10`, `0–20` (không nhớ / có nhớ), hoặc tròn chục `0–100`.

  * Chọn mốc tách gộp: `5`, `10`, `20`.

  * Chỉnh thời gian hiện hình ở chế độ Nhìn nhanh: `1.2s` (Nhanh), `1.8s` (Vừa), `2.5s` (Chậm).

  * Chọn số câu mỗi phiên (`10` hoặc `15`), bật/tắt âm thanh và giọng đọc.

* **Dashboard Báo cáo nhanh:** Hiển thị chuỗi ngày luyện (streak), độ chính xác theo 4 chế độ và Top 5 dạng bài bé hay sai hoặc phản xạ chậm nhất, kèm nút reset dữ liệu.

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