# Báo cáo Triển khai Module Tiếng Việt Lớp 1 (`renphanxa`)

- **Ngày thực hiện:** 2026-12-16
- **Tài liệu tham chiếu:** [PRD.md](../PRD.md), [AGENTS.md](../../AGENTS.md), [2026-12-16-mvp-implementation-report.md](./2026-12-16-mvp-implementation-report.md), [2026-12-16-uiux-claymorphism-bento-report.md](./2026-12-16-uiux-claymorphism-bento-report.md)
- **Phạm vi hoàn thành:** Mở rộng toàn diện ứng dụng từ Toán lớp 1 sang **Toán & Tiếng Việt Lớp 1 (HK1, ưu tiên giọng miền Nam)** gồm 4 chế độ chơi mới, lõi âm vị học & ngân hàng dữ liệu chuẩn GDPT 2018, bộ minh họa SVG phẳng nội bộ, gói **292 file MP3 giọng nữ miền Nam** (`VieNeu-TTS` + `ffmpeg`), Trang chủ 2 Tab dùng chung Hũ sao/Mục tiêu/Streak và Khu vực Phụ huynh lọc theo môn.

---

## 1. Tổng quan các hạng mục đã triển khai

| Hạng mục | Trạng thái | Tóm tắt triển khai |
| --- | --- | --- |
| **Tài liệu PRD & AGENTS** | Hoàn thành | Cập nhật [PRD.md](../PRD.md) và [AGENTS.md](../../AGENTS.md) với đặc tả 4 chế độ Tiếng Việt, 4 bất biến kiểm thử, Hybrid Audio miền Nam và bộ lọc Phụ huynh. |
| **Kiểu dữ liệu, Store & Hybrid Audio** | Hoàn thành | Mở rộng `types.ts`, `useAppStore.ts` (giữ tương thích ngược `renphanxa-storage-v1`), nâng cấp `audio.ts` ưu tiên MP3 tĩnh `/audio/vi-south/*.mp3` + fallback `speechSynthesis` (`vi-VN`). |
| **Lõi Tiếng Việt thuần TypeScript** | Hoàn thành | Xây dựng `phonology.ts`, `svgIds.ts`, `lexicon.ts`, `spellingBank.ts`, `sentenceBank.ts` và 4 generator (`vnBlending`, `vnSpelling`, `vnSightReading`, `vnSentence`). |
| **Minh họa SVG & UI dùng chung** | Hoàn thành | Bộ tranh SVG phẳng nội bộ (4 nhóm chủ đề), `TextChoiceGrid`, `PictureChoiceGrid`, `ModePreviewSVG` 8 chế độ và `HomeScreen` 2 Tab (`Toán` \| `Tiếng Việt`). |
| **4 Màn hình chơi Tiếng Việt** | Hoàn thành | `VnBlendingPlayView`, `VnSpellingPlayView`, `VnSightReadingPlayView`, `VnSentencePlayView` chuẩn Zero-Scroll trên mobile + phản hồi 2 bước cùng `Mascot`. |
| **Khu vực Phụ huynh** | Hoàn thành | `ParentDashboard` thêm bộ lọc `Tất cả \| Toán \| Tiếng Việt`, biểu đồ 8 chế độ, nhãn `vn_*` ở Top 5 Adaptive; `SettingsPanel` tách 2 tab cài đặt + nút nghe thử giọng miền Nam. |
| **Gói Audio Miền Nam & PWA** | Hoàn thành | Xuất danh mục bằng `export-vn-audio-manifest.ts`, tổng hợp **292 file MP3** (`1.03 MB`) bằng `VieNeu-TTS` (preset nữ miền Nam `Thục Đoan`) + `ffmpeg`, cấu hình Workbox `CacheFirst`. |

---

## 2. Chi tiết các file đã thêm mới & cập nhật

### 2.1. Engine Tiếng Việt (`src/engine/`)
- [types.ts](../../src/engine/types.ts): Thêm `SubjectId`, `MathGameMode`, `VietnameseGameMode`, `VnLevelSetting`, `VnTone`, `VnSpellingGroup`, `VnQuestion` và trường cấu hình Tiếng Việt trong `AppSettings`.
- [audio.ts](../../src/engine/audio.ts): Thêm `playVietnameseAudio`, `playPhoneticSequence`, `stopAllAudio` kết hợp manifest tĩnh và fallback Web Speech API.
- **Mới** [src/engine/vietnamese/phonology.ts](../../src/engine/vietnamese/phonology.ts): Bảng 29 chữ cái + 11 phụ âm ghép theo âm vị chuẩn lớp 1, thuật toán bỏ dấu `applyToneToRime` / `composeSyllable`, tách âm-vần `splitWordForHighlight` và chuẩn hóa ID ASCII `rimeToAudioId`.
- **Mới** [src/engine/vietnamese/svgIds.ts](../../src/engine/vietnamese/svgIds.ts), [lexicon.ts](../../src/engine/vietnamese/lexicon.ts), [spellingBank.ts](../../src/engine/vietnamese/spellingBank.ts), [sentenceBank.ts](../../src/engine/vietnamese/sentenceBank.ts), [audioManifest.ts](../../src/engine/vietnamese/audioManifest.ts).
- **Mới** 4 generator trong `src/engine/generators/`: [vnBlending.ts](../../src/engine/generators/vnBlending.ts), [vnSpelling.ts](../../src/engine/generators/vnSpelling.ts), [vnSightReading.ts](../../src/engine/generators/vnSightReading.ts), [vnSentence.ts](../../src/engine/generators/vnSentence.ts) và cập nhật [index.ts](../../src/engine/generators/index.ts).

### 2.2. Giao diện, SVG & Màn hình (`src/components/`, `src/features/`)
- **Mới** Bộ SVG phẳng nội bộ `src/components/visuals/vn/`: [animals.tsx](../../src/components/visuals/vn/animals.tsx), [food.tsx](../../src/components/visuals/vn/food.tsx), [objects.tsx](../../src/components/visuals/vn/objects.tsx), [nature.tsx](../../src/components/visuals/vn/nature.tsx), [VnIllustrationSVG.tsx](../../src/components/visuals/vn/VnIllustrationSVG.tsx).
- **Mới** 4 thẻ bài chơi `src/components/visuals/vn/`: [BlendingCard.tsx](../../src/components/visuals/vn/BlendingCard.tsx), [SpellingCard.tsx](../../src/components/visuals/vn/SpellingCard.tsx), [SightReadingCard.tsx](../../src/components/visuals/vn/SightReadingCard.tsx), [SentenceCard.tsx](../../src/components/visuals/vn/SentenceCard.tsx).
- **Mới** [TextChoiceGrid.tsx](../../src/components/keypad/TextChoiceGrid.tsx) (gồm `TextChoiceGrid` và `PictureChoiceGrid`).
- **Mới** 4 màn hình chơi trong `src/features/play/`: [VnBlendingPlayView.tsx](../../src/features/play/VnBlendingPlayView.tsx), [VnSpellingPlayView.tsx](../../src/features/play/VnSpellingPlayView.tsx), [VnSightReadingPlayView.tsx](../../src/features/play/VnSightReadingPlayView.tsx), [VnSentencePlayView.tsx](../../src/features/play/VnSentencePlayView.tsx).
- Cập nhật [HomeScreen.tsx](../../src/features/home/HomeScreen.tsx), [PlayScreen.tsx](../../src/features/play/PlayScreen.tsx), [PlayTopBar.tsx](../../src/features/play/PlayTopBar.tsx), [ProgressBar.tsx](../../src/components/ui/ProgressBar.tsx), [ModePreviewSVG.tsx](../../src/components/visuals/ModePreviewSVG.tsx), [ParentDashboard.tsx](../../src/features/parent/ParentDashboard.tsx), [SettingsPanel.tsx](../../src/features/parent/SettingsPanel.tsx), [useAppStore.ts](../../src/store/useAppStore.ts).

### 2.3. Pipeline Audio Giọng Nữ Miền Nam (`scripts/`, `public/audio/vi-south/`)
- **Mới** [scripts/export-vn-audio-manifest.ts](../../scripts/export-vn-audio-manifest.ts) & [scripts/generate-vi-audio.py](../../scripts/generate-vi-audio.py).
- **Mới** 292 file MP3 mono `24kHz / 48kbps` tại `public/audio/vi-south/` (tổng **1.03 MB**) + [public/audio/vi-south/README.md](../../public/audio/vi-south/README.md) hướng dẫn gia đình tự thu âm ghi đè nếu muốn.
- Cập nhật [vite.config.ts](../../vite.config.ts) (cache `CacheFirst` cho `/audio/vi-south/*.mp3`) và [index.html](../../index.html).

---

## 3. Kết quả kiểm thử & kiểm chứng

### 3.1. Kiểm tra tự động (CLI)
- `npm run typecheck` (`tsc --noEmit`): **Pass** (0 lỗi strict mode).
- `npm test` (`vitest run`): **Pass** — **12/12 test files**, **38/38 test cases** (25 test Toán cũ + 13 test Tiếng Việt mới ở `vnPhonology.test.ts`, `vnBlending.test.ts`, `vnSpelling.test.ts`, `vnSightReading.test.ts`, `vnSentence.test.ts`).
- `npm run build` (`tsc -b && vite build`): **Pass** (`dist/` build thành công, PWA `dist/sw.js` sinh hợp lệ).

### 3.2. Kiểm chứng giao diện thực tế trên trình duyệt
Kiểm tra trên `http://localhost:5173/` qua subagent trình duyệt với **0 lỗi console** và **19/19 request `/audio/vi-south/*.mp3` trả về HTTP 206 (`ok: true`)**:
1. **Mobile (`390×844`):**
   - Trang chủ chuyển mượt giữa 2 tab `Toán` và `Tiếng Việt`; 4 thẻ Tiếng Việt hiển thị đầy đủ kèm `ModePreviewSVG`.
   - Cả 4 chế độ Tiếng Việt vừa trọn 1 màn hình (Zero-Scroll); phản hồi sai lần 1 khóa/rung nút sai, sai lần 2 hiện gợi ý trực quan cùng `Mascot`; hoàn thành trọn phiên 10 câu `Thám tử chính tả` cập nhật đúng `+10 sao vào Hũ sao`, `Mục tiêu` và `Chuỗi ngày`.
2. **Desktop / iPad (`1024×768`):**
   - Mở khóa `ParentGate`, kiểm tra `ParentDashboard` với bộ lọc `Tất cả | Toán | Tiếng Việt`, 8 thanh độ chính xác chế độ, Top 5 kỹ năng Adaptive có nhãn Tiếng Việt rõ ràng và toàn bộ tab `Cài đặt Tiếng Việt` (kèm nút `Nghe thử giọng miền Nam` phát `sample_greeting.mp3`).
