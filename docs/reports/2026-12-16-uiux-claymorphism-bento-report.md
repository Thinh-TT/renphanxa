# Báo cáo Nâng cấp UI/UX — Rèn Phản Xạ Toán Lớp 1 (`renphanxa`)

- **Ngày thực hiện:** 2026-12-16
- **Tài liệu tham chiếu:** [PRD.md](../PRD.md), [AGENTS.md](../../AGENTS.md), [2026-12-16-mvp-implementation-report.md](./2026-12-16-mvp-implementation-report.md)
- **Phạm vi hoàn thành:** Nâng cấp toàn diện giao diện & trải nghiệm người dùng theo 2 hệ thống thiết kế từ OpenDesign — **Claymorphism 3D trên nền kem ấm (`#FFF8EE`)** cho Không gian Bé (`Home` & `Play`) và **Bento Clean (`#F6F7FB`)** cho Khu vực Phụ huynh (`Parent`), bổ sung Linh vật SVG thuần, Mục tiêu ngày & Hũ sao, tối ưu Zero-Scroll mobile/iPad và Dashboard trực quan cho phụ huynh.

---

## 1. Tổng quan các hạng mục đã triển khai

| Hạng mục | Trạng thái | Tóm tắt triển khai |
| --- | --- | --- |
| **Tokens, Font tiếng Việt & PWA** | Hoàn thành | Nạp `Baloo 2` + `Nunito`, cấu hình cache font offline trong PWA, xây dựng bộ class `.clay-canvas`, `.clay-card`, `.clay-btn-*`, `.bento-card` và keyframes micro-interactions. |
| **Mục tiêu ngày & Hũ sao** | Hoàn thành | Bổ sung pure helper `progress.ts`, mở rộng `AppSettings` và Zustand `persist` (`totalStars`, `todaySessionsCount`, `todaySessionsDate`, `dailyGoalSessions`) tương thích ngược dữ liệu cũ. |
| **Linh vật SVG & UI Claymorphism** | Hoàn thành | Tạo linh vật **"Bé Cú Mây"** (`Mascot`) bằng SVG thuần 100% offline (`happy` / `encourage` / `celebrate`), nâng cấp `BigButton`, `ProgressBar`, `StarReward`, `ChoiceGrid`, `CustomNumPad`. |
| **Trang chủ Playground** | Hoàn thành | Thêm thẻ Companion Hero, dải 3 KPI (Mục tiêu ngày, Hũ sao, Chuỗi ngày) và 4 thẻ chế độ kèm minh họa SVG mini (`ModePreviewSVG`). |
| **Màn hình chơi Zero-Scroll** | Hoàn thành | Tạo `PlayTopBar` gộp nút Quay lại, tiến độ, Popover chọn nhanh và Âm thanh; cập nhật 4 `PlayView`, 4 `Visual` SVG (gắn Mascot gợi ý sai lần 2) và `SessionSummary`. |
| **Khu vực Phụ huynh Bento Clean** | Hoàn thành | Tách `ParentDashboard` với 3 thẻ KPI Bento, biểu đồ thanh ngang 4 chế độ, Top 5 kỹ năng Adaptive kèm nhãn tốc độ; thêm chọn Mục tiêu mỗi ngày (`1 / 2 / 3 phiên`). |

---

## 2. Chi tiết các file đã thêm mới & cập nhật

### 2.1. Cấu hình, Font & Design System
- [index.html](../../index.html): Thêm `preconnect` và Google Fonts **Baloo 2** (`600;700;800`) + **Nunito** (`500–900`), cập nhật `<meta name="theme-color" content="#FFF8EE" />`.
- [vite.config.ts](../../vite.config.ts): Đổi `manifest.theme_color` và `background_color` sang `#FFF8EE`, bổ sung `workbox.runtimeCaching` (`CacheFirst`) cho Google Fonts stylesheets & webfonts.
- [src/index.css](../../src/index.css): Khai báo CSS tokens (`--canvas-kid`, `--canvas-parent`, `--ink-kid`, `--ink-muted`, `--font-body`, `--font-display`), utility `.clay-canvas`, `.clay-card`, `.clay-card-soft`, `.clay-btn-*`, `.bento-card`, keyframes `mascot-float`, `mascot-hop`, `star-burst`, `clay-pop-in` và `@media (prefers-reduced-motion: reduce)`.

### 2.2. Engine thuần TypeScript & Lưu trữ trạng thái (`src/engine/`, `src/store/`)
- **Mới** [src/engine/progress.ts](../../src/engine/progress.ts): Pure helpers `getLocalDateKey`, `getEffectiveTodaySessions` (reset bộ đếm khi sang ngày mới), `computeDailyGoalProgress`.
- **Mới** [src/engine/__tests__/progress.test.ts](../../src/engine/__tests__/progress.test.ts): 3 unit test Vitest kiểm chứng format ngày, reset bộ đếm qua ngày mới và tính phần trăm mục tiêu ngày.
- [src/engine/types.ts](../../src/engine/types.ts): Thêm `DailyGoalSetting = 1 | 2 | 3` và trường tùy chọn `dailyGoalSessions` vào `AppSettings`.
- [src/store/useAppStore.ts](../../src/store/useAppStore.ts): Bổ sung `totalStars`, `todaySessionsCount`, `todaySessionsDate`, cập nhật `completeSession` (nhận `starsEarned`), `resetProgress` và cấu hình `merge` an toàn cho `renphanxa-storage-v1`.

### 2.3. Thành phần UI & Hình ảnh trực quan (`src/components/`)
- **Mới** [src/components/ui/Mascot.tsx](../../src/components/ui/Mascot.tsx) & [src/components/ui/index.ts](../../src/components/ui/index.ts): Linh vật SVG **"Bé Cú Mây"** với 3 trạng thái `happy`, `encourage`, `celebrate`.
- **Mới** [src/components/visuals/ModePreviewSVG.tsx](../../src/components/visuals/ModePreviewSVG.tsx) & [src/components/visuals/index.ts](../../src/components/visuals/index.ts): Hình minh họa SVG mini cho 4 chế độ (`subitizing`, `number-bonds`, `shape-grouping`, `quick-math`).
- [src/components/ui/BigButton.tsx](../../src/components/ui/BigButton.tsx): Hỗ trợ `surface?: 'clay' | 'clean'` và các biến thể màu Claymorphism (`primary`, `secondary`, `emerald`, `amber`, `violet`, `danger`, `ghost`).
- [src/components/ui/ProgressBar.tsx](../../src/components/ui/ProgressBar.tsx): Thanh tiến độ Claymorphism đổi màu theo chế độ + hiệu ứng `animate-star-burst` khi tăng sao.
- [src/components/ui/StarReward.tsx](../../src/components/ui/StarReward.tsx): Nâng cấp thành 3 ngôi sao SVG 3D gradient vàng mật ong bật lên lần lượt.
- [src/components/keypad/ChoiceGrid.tsx](../../src/components/keypad/ChoiceGrid.tsx): 4 nút đáp án `.clay-btn-white`, chữ số `font-display tabular-nums`, hỗ trợ `accent` theo chế độ.
- [src/components/keypad/CustomNumPad.tsx](../../src/components/keypad/CustomNumPad.tsx): Hỗ trợ `variant?: 'clay' | 'clean'` (`clay` cho bé ở chế độ Cộng trừ, `clean` cho người lớn ở `ParentGate`).
- [src/components/visuals/DotClusterSVG.tsx](../../src/components/visuals/DotClusterSVG.tsx), [TenFrameSVG.tsx](../../src/components/visuals/TenFrameSVG.tsx), [ShapeCanvasSVG.tsx](../../src/components/visuals/ShapeCanvasSVG.tsx), [QuickMathCardSVG.tsx](../../src/components/visuals/QuickMathCardSVG.tsx): Bọc vỏ `.clay-card` giữ nguyên nền SVG phẳng tương phản cao, tối ưu tỷ lệ chiều cao mobile và thay icon gợi ý sai lần 2 bằng `<Mascot mood="encourage" size="sm" />`.

### 2.4. Màn hình tính năng (`src/app/`, `src/features/`)
- [src/app/App.tsx](../../src/app/App.tsx): Chuyển đổi nền động giữa Không gian Bé (`clay-canvas`) và Khu vực Phụ huynh (`bg-[var(--canvas-parent)]`), tối ưu khung `100dvh`.
- [src/features/home/HomeScreen.tsx](../../src/features/home/HomeScreen.tsx): Thẻ Companion Hero, dải KPI 3 cột (Mục tiêu ngày, Hũ sao, Chuỗi ngày) và 4 thẻ chế độ Claymorphism kèm `ModePreviewSVG`.
- **Mới** [src/features/play/PlayTopBar.tsx](../../src/features/play/PlayTopBar.tsx): Thanh trên cùng thống nhất có nút Quay lại, `ProgressBar`, nút pill mở Popover tùy chỉnh nhanh và nút Âm thanh.
- [src/features/play/PlayScreen.tsx](../../src/features/play/PlayScreen.tsx), [SubitizingPlayView.tsx](../../src/features/play/SubitizingPlayView.tsx), [NumberBondsPlayView.tsx](../../src/features/play/NumberBondsPlayView.tsx), [ShapeGroupingPlayView.tsx](../../src/features/play/ShapeGroupingPlayView.tsx), [QuickMathPlayView.tsx](../../src/features/play/QuickMathPlayView.tsx): Tích hợp `PlayTopBar` đưa các bộ chọn nhanh vào Popover để đạt bố cục Zero-Scroll và truyền `starsEarned` khi hoàn thành phiên.
- [src/features/play/SessionSummary.tsx](../../src/features/play/SessionSummary.tsx): Thẻ ăn mừng `.clay-card` với `Mascot` (`celebrate`), `StarReward` 3D, `Confetti` và huy hiệu `+{starsAdded} sao vào Hũ sao`.
- **Mới** [src/features/parent/ParentDashboard.tsx](../../src/features/parent/ParentDashboard.tsx): Dashboard Bento Clean gồm 3 thẻ KPI, biểu đồ thanh ngang độ chính xác 4 chế độ và Top 5 kỹ năng Adaptive kèm nhãn tốc độ (`Nhanh` / `Vừa` / `Chậm`) và trọng số `2x / 3x`.
- [src/features/parent/ParentScreen.tsx](../../src/features/parent/ParentScreen.tsx), [ParentGate.tsx](../../src/features/parent/ParentGate.tsx), [SettingsPanel.tsx](../../src/features/parent/SettingsPanel.tsx): Áp dụng `.bento-card`, `CustomNumPad` `variant="clean"`, nhúng `ParentDashboard` và thêm cài đặt **Mục tiêu mỗi ngày (`1 / 2 / 3 phiên`)**.

---

## 3. Kết quả kiểm chứng

### 3.1. Kiểm tra tự động (CLI)
Chạy sau lần chỉnh sửa mã nguồn cuối cùng:
- `npm run typecheck` (`tsc --noEmit`): **Pass** (0 lỗi TypeScript strict mode).
- `npm test` (`vitest run`): **Pass** — **7/7 test files**, **25/25 test cases** (22 test MVP cũ + 3 test mới ở [progress.test.ts](../../src/engine/__tests__/progress.test.ts)).
- `npm run build` (`tsc -b && vite build`): **Pass** (`dist/` build thành công, `vite-plugin-pwa` sinh `dist/sw.js` với 8 precache entries).

### 3.2. Kiểm chứng giao diện thực tế trên trình duyệt
Kiểm tra trên `http://localhost:5173/` qua subagent trình duyệt ở cả 2 kích thước màn hình với **0 lỗi console**:
1. **Mobile (`390×844`):**
   - Trang chủ hiển thị đầy đủ nền kem ấm, thẻ Claymorphism 3D, `Mascot`, Hũ sao, Mục tiêu ngày và 4 thẻ `ModePreviewSVG`.
   - Cả 4 chế độ chơi vừa trọn 1 màn hình (Zero-Scroll); Popover chọn nhanh (tốc độ `1.2s / 1.8s / 2.5s`, mốc `5 / 10 / 20`, kiểu gom nhóm, dải số & chuyển `4 đáp án` ↔ `Bàn phím`) hoạt động mượt; sai lần 2 hiển thị gợi ý cùng `Mascot`.
   - Hoàn thành trọn phiên 10 câu `Ghép tròn 10`, màn hình tổng kết hiển thị `+10 sao vào Hũ sao` và Trang chủ cập nhật đúng `Hũ sao = 10`, `Mục tiêu = 1/2`, `Chuỗi ngày = 1 ngày`.
2. **Desktop / iPad (`1024×768`):**
   - `ParentGate` hiển thị trên nền Bento Clean (`#F6F7FB`), giải phép nhân mở khóa `ParentDashboard` + `SettingsPanel`, kiểm tra biểu đồ thanh ngang 4 chế độ, Top 5 kỹ năng Adaptive và chuyển đổi `Mục tiêu mỗi ngày` (`1 / 2 / 3 phiên`).
3. **Tinh chỉnh sau kiểm chứng trình duyệt:**
   - Gọn khoảng đệm dải 3 KPI ở [HomeScreen.tsx](../../src/features/home/HomeScreen.tsx) để không bị cắt chữ (`...`) hay xuống dòng trên màn hình `390px`.
   - Điều chỉnh biên dưới khung nét đứt gợi ý trong [DotClusterSVG.tsx](../../src/components/visuals/DotClusterSVG.tsx) để không chạm vào thanh gợi ý `Mascot`.
   - Đã chạy lại `npm run typecheck`, `npm test` và `npm run build` sau 2 tinh chỉnh trên — tất cả đều **Pass**.
