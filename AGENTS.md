# AGENTS.md — Hướng dẫn phát triển dự án Rèn Phản Xạ (`renphanxa`)

Tài liệu đặc tả chính thức của dự án nằm tại [docs/PRD.md](docs/PRD.md). Mọi tính năng mới phải bám sát các quy tắc trong PRD và hướng dẫn dưới đây.

## 1. Tech Stack & Lệnh thường dùng

- **Stack:** React 19 + Vite + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Tailwind CSS v4 + `lucide-react` + Zustand (`persist` vào `localStorage`) + `vite-plugin-pwa`.
- **Testing:** Vitest cho toàn bộ logic trong `src/engine/`.
- **Deploy mục tiêu:** Vercel (kèm PWA offline).

```bash
npm run dev        # Chạy dev server
npm run typecheck  # Kiểm tra TypeScript (tsc --noEmit)
npm test           # Chạy Vitest (src/**/*.test.ts)
npm run build      # Kiểm tra TypeScript + build production Vite
```

Trước khi kết thúc bất kỳ thay đổi mã nguồn nào, luôn chạy `npm run typecheck`, `npm test` và `npm run build`.

## 2. Cấu trúc thư mục & Ranh giới module

```
renphanxa/
├── public/audio/vi-south/ # Gói audio MP3 tĩnh giọng nữ miền Nam (+ README ghi đè giọng gia đình)
├── scripts/               # Script export danh mục & sinh audio VieNeu-TTS + ffmpeg
└── src/
    ├── app/         # App shell, router trạng thái (Home / Play / Parent)
    ├── components/
    │   ├── ui/      # BigButton, ProgressBar, StarReward, Confetti, Mascot
    │   ├── keypad/  # ChoiceGrid, TextChoiceGrid, CustomNumPad (0-9, Xóa, Xác nhận)
    │   └── visuals/ # TenFrameSVG, DotClusterSVG, ShapeCanvasSVG, vn/ (SVG phẳng + PlayCards)
    ├── engine/
    │   ├── types.ts
    │   ├── adaptive.ts    # Thuật toán trọng số lặp lại câu sai/chậm
    │   ├── audio.ts       # Web Audio API + Hybrid Audio (MP3 vi-south + SpeechSynthesis fallback)
    │   ├── vietnamese/    # phonology, svgIds, lexicon, spellingBank, sentenceBank, audioManifest
    │   └── generators/    # subitizing, numberBonds, shapeGrouping, quickMath, vnBlending, vnSpelling, vnSightReading, vnSentence
    ├── features/
    │   ├── home/    # Chọn 2 môn (Toán | Tiếng Việt) + 4 thẻ chế độ + streak/mục tiêu/hũ sao
    │   ├── play/    # Màn hình chơi Toán & Tiếng Việt, gợi ý trực quan, tổng kết phiên
    │   └── parent/  # ParentGate, SettingsPanel (2 tab), ParentDashboard (lọc môn)
    └── store/
        └── useAppStore.ts # Zustand + localStorage persist
```

- **Tách biệt Engine và UI:** Các generator (`src/engine/generators/*`) và `src/engine/adaptive.ts` phải là pure TypeScript functions, không phụ thuộc React/DOM để test trực tiếp bằng Vitest trên Node.
- **Alias đường dẫn:** Sử dụng `@/` trỏ tới `src/` (đã cấu hình trong `tsconfig.json` và `vite.config.ts`).

## 3. Quy tắc thiết kế Child-First (Trẻ 6–7 tuổi)

- **Không gây áp lực tiêu cực:** Không quảng cáo, không pop-up, không chữ dài dòng, không có màn hình "Game Over" hay trừ điểm phạt nặng.
- **Thao tác chạm (Touch-first):**
  - Kích thước nút tối thiểu `56x56px`; các nút đáp án ưu tiên từ `64px` trở lên.
  - Giữ `user-select: none` và `touch-action: manipulation` ở cấp toàn cục (`src/index.css`) để tránh zoom/bôi đen chữ khi bé chạm liên tục.
  - **Không dùng `<input>` hệ thống** cho câu trả lời của bé (tránh bật bàn phím ảo trên iPad/điện thoại). Dùng `ChoiceGrid` hoặc `CustomNumPad`.
- **Âm thanh & Giọng đọc (Hybrid Audio):**
  - Dùng Web Audio API (`OscillatorNode`) tổng hợp âm thanh phản hồi (`ting` khi đúng, `boop` dịu khi sai), không phụ thuộc file audio ngoài.
  - Phần Tiếng Việt ưu tiên phát file MP3 tĩnh nhẹ tại `public/audio/vi-south/*.mp3` (giọng nữ miền Nam) và tự động fallback sang Web Speech API (`speechSynthesis`, ưu tiên giọng `vi-VN`) khi thiếu file hoặc thiết bị hạn chế; luôn có nút loa phát lại và tranh SVG phẳng nội bộ để chơi được ngay cả khi tắt loa.
- **Phản hồi 2 bước khi sai:**
  - Sai lần 1: Rung nhẹ nút + tiếng `boop` dịu, giữ nguyên câu hỏi để bé thử lại.
  - Sai lần 2: Hiện gợi ý trực quan (khung 10 ô, làm mờ hình nhiễu, v.v.) giúp bé tự tìm ra đáp án thay vì ép bỏ qua.

## 4. Quy tắc bất biến khi sinh đề (`src/engine/generators/`)

Mọi generator bắt buộc tuân thủ các bất biến sau và phải có unit test Vitest kiểm chứng:

### Bất biến cho Toán
1. **Không số âm:** Phép trừ luôn đảm bảo `a >= b` (kết quả `>= 0`).
2. **Đáp án nhiễu hợp lệ:** 3 đáp án nhiễu phải khác nhau đôi một, `>= 0`, không bao giờ trùng đáp án đúng, và nằm gần đáp án đúng (lệch `±1`, `±2`, `±3`, hoặc `±10` với bài tròn chục).
3. **Khớp hình vẽ SVG:** Ở chế độ `shape-grouping`, số lượng hình thực tế render trên `ShapeCanvasSVG` phải khớp 100% với đáp án đúng và không chồng lấn tọa độ.
4. **Không lặp liên tiếp:** Không sinh hai câu hỏi y hệt nhau ở 2 lượt kề nhau.

### Bất biến cho Tiếng Việt
1. **Toàn vẹn âm vị & từ vựng:** Mọi mục trong `lexicon.ts` phải thỏa `composeSyllable(onset, rime, tone) === targetSyllable` theo quy tắc bỏ dấu chuẩn GDPT 2018.
2. **Khớp hình vẽ SVG nội bộ:** Mọi `svgId` trong `lexicon.ts`, `spellingBank.ts`, `sentenceBank.ts` phải tồn tại trong `VN_SVG_IDS` và `VN_ILLUSTRATION_MAP`.
3. **Đáp án nhiễu sư phạm hợp lệ:** Các lựa chọn khác nhau đôi một, chứa đáp án đúng; `word-to-picture` có 4 thẻ `svgId` phân biệt; `order-words` không khởi đầu ở trạng thái đã xếp đúng sẵn.
4. **Không lặp liên tiếp:** Không sinh hai mục cùng `id` ở 2 lượt kề nhau.

## 5. Adaptive Engine & Khu vực phụ huynh

- Mỗi câu hỏi gắn `skillKey` cụ thể (ví dụ `subitizing_7`, `bond_10_6`, `add_over_10`, `sub_within_20`, `shape_filter_color`).
- Lưu `SkillMetric` (`attempts`, `correct` lần đầu, EMA `avgResponseMs`, `lastSeenAt`) vào `localStorage` qua Zustand `persist`.
- Các `skillKey` có tỷ lệ đúng `< 80%` hoặc `avgResponseMs > 4000ms` được tăng trọng số `2x–3x`.
- **Parent Zone:** Bắt buộc qua `ParentGate` (giải phép nhân ngẫu nhiên) trước khi vào cài đặt, báo cáo Top 5 kỹ năng yếu/chậm, hoặc nút reset dữ liệu.
