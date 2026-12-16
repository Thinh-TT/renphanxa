# Báo cáo Triển khai MVP — Rèn Phản Xạ Toán Lớp 1 (`renphanxa`)

- **Ngày thực hiện:** 2026-12-16
- **Tài liệu tham chiếu:** [PRD.md](../PRD.md), [AGENTS.md](../../AGENTS.md)
- **Phạm vi hoàn thành:** Toàn bộ lõi Engine, giao diện Child-First, 4 chế độ chơi MVP (`subitizing`, `number-bonds`, `shape-grouping`, `quick-math`), thuật toán thích ứng, hệ thống âm thanh Web Audio/Speech và Khu vực Phụ huynh (`ParentGate` + `SettingsPanel`).

---

## 1. Tổng quan công việc đã hoàn thành

Từ khung dự án mẫu ban đầu (`HomeScreen`, `PlayScreen`, `ParentScreen` và các stub trong `src/engine/`), phiên làm việc đã thiết kế, thống nhất yêu cầu và triển khai trọn vẹn ứng dụng luyện phản xạ toán lớp 1 theo đúng nguyên tắc Child-First:

| Hạng mục | Trạng thái | Tóm tắt triển khai |
| --- | --- | --- |
| **Lõi Engine & Thích ứng** | Hoàn thành | Sinh đề thuần TypeScript cho 4 chế độ, tính trọng số lặp lại `2x–3x` cho kỹ năng yếu/chậm, âm thanh Web Audio & giọng đọc `vi-VN`. |
| **Dạng bài 1: Nhìn nhanh đoán số** (`subitizing`) | Hoàn thành | Sinh `3–10` chấm (`dice-3d`, `ten-frame`, `color-groups`), hiện theo tốc độ `1.2s / 1.8s / 2.5s`, chọn ngay hoặc **Xem lại**, gợi ý chia nhóm khi sai lần 2. |
| **Dạng bài 2: Ghép tròn 10** (`number-bonds`) | Hoàn thành | Tách gộp mốc `5 / 10 / 20`, kết hợp **Sơ đồ tách gộp** và **TenFrameSVG**, lấp đầy màu thứ 2 khi đúng và nổi bật ô trống khi sai lần 2. |
| **Dạng bài 3: Gom nhóm & Đếm hình** (`shape-grouping`) | Hoàn thành | Sinh `6–14` hình học không chồng lấn (`circle`, `square`, `triangle`, `star`) với 3 mức lọc (`color`, `kind`, `both`), hỗ trợ cả **Đếm hình** và **Chạm gom vào giỏ**. |
| **Dạng bài 4: Phản xạ cộng trừ** (`quick-math`) | Hoàn thành | Hỗ trợ 4 dải số (`0-10`, `0-20-no-carry`, `0-20-carry`, `0-100-tens`), 4 dạng biểu thức (`a ± b = ?`, `a ± ? = c`), chuyển đổi nhanh `ChoiceGrid` ↔ `CustomNumPad`, gợi ý Ten-Frame / thẻ chục `10`. |
| **Trang chủ & Phụ huynh** | Hoàn thành | Hiển thị chuỗi ngày luyện (`streakDays`), `ParentGate` (phép nhân ngẫu nhiên dùng `CustomNumPad`), `SettingsPanel` đầy đủ thông số + Dashboard 4 chế độ & Top kỹ năng Adaptive. |

---

## 2. Chi tiết các module đã xây dựng & cập nhật

### 2.1. Engine thuần TypeScript (`src/engine/`)
- [types.ts](../../src/engine/types.ts): Định nghĩa union `QuestionVisual` (`SubitizingVisual | NumberBondVisual | ShapeGroupingVisual | QuickMathVisual`), `ModeStats` và các kiểu cấu hình.
- [adaptive.ts](../../src/engine/adaptive.ts):
  - `getSkillWeight`: Nâng trọng số lên `2x` khi tỷ lệ đúng `< 80%` hoặc `avgResponseMs > 4000ms`; nâng lên `3x` khi thỏa mãn cả hai điều kiện hoặc tỷ lệ đúng `< 60%`.
  - `updateSkillMetric`: Cập nhật thống kê và trung bình trượt hàm mũ (EMA, `α = 0.3`) cho `avgResponseMs`.
  - `pickWeightedItem`: Chọn ngẫu nhiên theo trọng số ưu tiên (hỗ trợ truyền `rng` để kiểm thử xác định).
- [audio.ts](../../src/engine/audio.ts): Tổng hợp âm `ting` (đúng), `boop` dịu (sai), chuỗi arpeggio chúc mừng hoàn thành phiên bằng `OscillatorNode`, cùng `speakVietnamese` / `stopSpeech` (`vi-VN`).
- [shared.ts](../../src/engine/generators/shared.ts): Helper dùng chung `shuffleWithRng` và `buildNearbyChoices` đảm bảo 4 đáp án khác nhau đôi một, không âm, chứa đáp án đúng và các số nhiễu nằm gần đáp án đúng.
- [subitizing.ts](../../src/engine/generators/subitizing.ts): `generateSubitizingQuestion` sinh `3–10` chấm (khởi đầu `3–6` ở 3 câu đầu), khoảng cách tâm `>= 36` đơn vị, không lặp `(correctAnswer, layout)` liên tiếp.
- [numberBonds.ts](../../src/engine/generators/numberBonds.ts): `generateNumberBondQuestion` sinh bài tách gộp cho mốc `5`, `10`, `20` (`1 <= given <= target - 1`), gắn `skillKey = bond_<target>_<given>`.
- [shapeGrouping.ts](../../src/engine/generators/shapeGrouping.ts): `generateShapeGroupingQuestion` đặt `6–14` hình trên lưới `5×3` (`360×240`) với khoảng cách tâm `>= 50` đơn vị, gắn `skillKey` `shape_filter_color` / `shape_filter_kind` / `shape_filter_both`.
- [quickMath.ts](../../src/engine/generators/quickMath.ts): `generateQuickMathQuestion` kiểm soát chặt ràng buộc không âm (`a >= b`), không nhớ / có nhớ qua 10 và tròn chục `0–100`.

### 2.2. Lưu trữ trạng thái (`src/store/`)
- [useAppStore.ts](../../src/store/useAppStore.ts): Lưu trữ `localStorage` qua Zustand `persist` (`renphanxa-storage-v1`), bổ sung `lastPracticeDate`, `modeStats` và các action `updateSettings`, `recordAnswerMetric`, `completeSession`, `resetProgress` (tính chuỗi ngày `streakDays` liên tiếp theo ngày local).

### 2.3. Thành phần giao diện & SVG (`src/components/`, `src/index.css`)
- **UI primitives (`src/components/ui/`):** [BigButton.tsx](../../src/components/ui/BigButton.tsx), [ProgressBar.tsx](../../src/components/ui/ProgressBar.tsx), [StarReward.tsx](../../src/components/ui/StarReward.tsx), [Confetti.tsx](../../src/components/ui/Confetti.tsx) và keyframes CSS (`gentle-shake`, `pop-celebrate`, `flash-drain`, `confetti-drop`) trong [index.css](../../src/index.css).
- **Keypad (`src/components/keypad/`):** [ChoiceGrid.tsx](../../src/components/keypad/ChoiceGrid.tsx) (4 nút lớn `min-h-20 sm:min-h-24`, hỗ trợ trạng thái loại trừ/rung/đúng) và [CustomNumPad.tsx](../../src/components/keypad/CustomNumPad.tsx) (bàn phím số `0–9`, Xóa, Xác nhận, không dùng `<input>` hệ thống).
- **Visuals (`src/components/visuals/`):**
  - [DotClusterSVG.tsx](../../src/components/visuals/DotClusterSVG.tsx): Chấm bi 3D SVG, khung 10 ô, thanh đếm ngược thời gian nhìn nhanh, nút **Xem lại**, và viền gợi ý chia nhóm khi sai lần 2.
  - [TenFrameSVG.tsx](../../src/components/visuals/TenFrameSVG.tsx): Sơ đồ tách gộp kết hợp khung `1×5` / `2×5` / `2×10`, làm nổi bật ô trống khi sai lần 2 và lấp đầy bi màu thứ 2 khi đúng.
  - [ShapeCanvasSVG.tsx](../../src/components/visuals/ShapeCanvasSVG.tsx): Render 4 hình học với vùng chạm `r="28"`, khay **Giỏ của bé** (không lộ sẵn tổng số) và làm mờ hình nhiễu khi sai lần 2.
  - [QuickMathCardSVG.tsx](../../src/components/visuals/QuickMathCardSVG.tsx): Hiển thị phép tính lớn, đồng bộ giá trị đang gõ từ `CustomNumPad` và mở khung minh họa Ten-Frame / thẻ chục `10` khi sai lần 2.

### 2.4. Màn hình tính năng (`src/features/`)
- **Trang chủ:** [HomeScreen.tsx](../../src/features/home/HomeScreen.tsx) hiển thị chuỗi ngày luyện và thẻ 4 chế độ đã kích hoạt đầy đủ.
- **Màn hình chơi (`src/features/play/`):** [PlayScreen.tsx](../../src/features/play/PlayScreen.tsx), [SubitizingPlayView.tsx](../../src/features/play/SubitizingPlayView.tsx), [NumberBondsPlayView.tsx](../../src/features/play/NumberBondsPlayView.tsx), [ShapeGroupingPlayView.tsx](../../src/features/play/ShapeGroupingPlayView.tsx), [QuickMathPlayView.tsx](../../src/features/play/QuickMathPlayView.tsx) và màn hình tổng kết dùng chung [SessionSummary.tsx](../../src/features/play/SessionSummary.tsx).
- **Khu vực phụ huynh (`src/features/parent/`):** [ParentScreen.tsx](../../src/features/parent/ParentScreen.tsx), [ParentGate.tsx](../../src/features/parent/ParentGate.tsx) (xác thực phép nhân bằng `CustomNumPad`) và [SettingsPanel.tsx](../../src/features/parent/SettingsPanel.tsx) (cài đặt đầy đủ cho 4 chế độ, âm thanh, giọng đọc, báo cáo theo 4 chế độ, Top kỹ năng Adaptive và nút xóa dữ liệu xác nhận 2 bước).

---

## 3. Kết quả kiểm thử & kiểm chứng

### 3.1. Kiểm tra tự động (CLI)
Chạy sau lần chỉnh sửa mã nguồn cuối cùng:
- `npm run typecheck` (`tsc --noEmit`): **Pass** (0 lỗi TypeScript strict mode).
- `npm test` (`vitest run`): **Pass** — **6/6 test files**, **22/22 test cases**:
  - [smoke.test.ts](../../src/engine/__tests__/smoke.test.ts): 1 test
  - [adaptive.test.ts](../../src/engine/__tests__/adaptive.test.ts): 4 tests
  - [subitizing.test.ts](../../src/engine/__tests__/subitizing.test.ts): 3 tests
  - [numberBonds.test.ts](../../src/engine/__tests__/numberBonds.test.ts): 5 tests
  - [shapeGrouping.test.ts](../../src/engine/__tests__/shapeGrouping.test.ts): 3 tests
  - [quickMath.test.ts](../../src/engine/__tests__/quickMath.test.ts): 6 tests
- `npm run build` (`tsc -b && vite build`): **Pass** (`dist/` build thành công, `vite-plugin-pwa` sinh `dist/sw.js` với 8 precache entries).

### 3.2. Kiểm chứng giao diện thực tế trên trình duyệt
Kiểm tra trên `http://localhost:5173/` qua subagent trình duyệt cho cả 4 chế độ và Khu vực Phụ huynh (0 lỗi console):
1. **Dạng bài 1:** Hiện chấm theo thời gian cài đặt, tự ẩn và mở lại bằng nút **Xem lại**, chọn nhanh tốc độ `2.5s / 1.8s / 1.2s`, sai lần 1 khóa nút sai, sai lần 2 hiện gợi ý nhóm.
2. **Dạng bài 2:** Chuyển đổi mượt giữa `Mốc 5`, `Mốc 10`, `Mốc 20`, sai lần 2 nổi viền ô trống, chọn đúng lấp đầy màu thứ 2 trước khi sang câu mới.
3. **Dạng bài 3:** Hoạt động đầy đủ cả **Đếm hình** trực tiếp và **Gom vào giỏ** (chạm từng hình vào giỏ rồi chọn tổng), làm mờ hình nhiễu khi sai 2 lần.
4. **Dạng bài 4:** Chuyển đổi qua cả 4 dải số (`0–10`, `0–20`, `Qua 10`, `Tròn chục`) và 2 kiểu nhập (`4 đáp án` / `Bàn phím số`), hiện gợi ý Ten-Frame và thẻ chục `10` khi sai 2 lần.
5. **Khu vực Phụ huynh:** Giải phép nhân mở khóa `ParentGate`, hiển thị đầy đủ cài đặt và báo cáo Adaptive cho cả 4 chế độ.
