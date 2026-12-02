# Corporate Invitation Card Builder — Implementation & Testing Report

**Project Root:** `D:\Homework\InvitationBuilder`  
**Stack:** React 19, TypeScript 5, Vite 6, Tailwind CSS 4, `html-to-image`, `lucide-react`, Vitest  
**Date:** 2026-12-02

---

## 1. Implemented Features

All core requirements from the Corporate Invitation Card Builder brief and the Existing Font Library requirement have been implemented in a standalone project at `D:\Homework\InvitationBuilder`:

1. **Two Invitation Formats (`Thiệp đơn` & `Thiệp gấp đôi`)**
   - **Single-panel (`560 × 792 px` logical base):** Displays the Invitation Information panel (Panel A) over the user-supplied background.
   - **Double-panel (`1120 × 792 px` logical base):** Displays flat, side-by-side Panel A (left — Invitation Information) and Panel B (right — Program Schedule) with a preview-only center fold guide line and fold-direction annotation bar (`Mặt 1 (Trái): Thông tin thiệp | Đường gấp dọc ở giữa | Mặt 2 (Phải): Nội dung chương trình`).

2. **Exact Panel A Content Order & Controls**
   Implemented in strict 1-to-8 visual and editor order, each with an independent visibility checkbox (`Hiển thị` / `Đang ẩn`) that hides the block without reserving blank space and keeps editor inputs intact:
   1. **Tên công ty** — editable text with responsive sizing and long-text guidance.
   2. **Logo công ty** — upload, preview (checkerboard transparency preview), replace, remove; accepts PNG, JPG, JPEG, WebP, SVG (sanitized); preserves aspect ratio (`object-contain`) with balanced max bounds (`240 × 76 px`).
   3. **"Trân trọng kính mời"** — fixed Vietnamese invitation line with visibility toggle.
   4. **Tên người tham dự** — responsive typography scaling progressively from `32px` (short names) down to `17px` (very long names), centered with `text-wrap: balance` and clean multi-line wrapping.
   5. **Tên chương trình** — primary headline supporting **Văn bản (Text)** mode (responsive `34px` → `18px`) and **Hình ảnh (Image)** mode (`object-contain`, zero distortion). Switching modes preserves entered content in both modes.
   6. **Thời gian** — date & 24-hour time inputs with validation, automatically deriving the Vietnamese weekday and rendering in the exact required format: **`Thứ | Giờ:phút | Ngày/Tháng/Năm`** (e.g., `Thứ Sáu | 18:30 | 25/12/2026`).
   7. **Địa điểm** — single logical visibility block with two distinct lines: **Tên địa điểm** and **Địa chỉ**, with natural multi-line wrapping.

3. **Panel B — Program Schedule (`Nội dung chương trình`)**
   - Fixed heading **"Nội dung chương trình"** with a whole-panel visibility toggle that retains the two-panel structure when hidden.
   - Full CRUD schedule manager: add row (`Thêm khung giờ`), edit 24-hour time and activity description, reorder up/down, and delete.
   - Automatic density adjustment for longer lists plus live `ResizeObserver` overflow detection that surfaces clear Vietnamese warnings in both the editor and preview chrome without silently clipping content.

4. **Background Artwork & Legibility**
   - Upload, replace, and remove custom background images with `cover` / `contain` fit modes and focal-position controls (`Chính giữa`, `Canh trên`, `Canh dưới`, `Canh trái`, `Canh phải`).
   - Double-panel supports shared background across both panels by default (`Dùng chung 2 mặt`) and an optional per-panel mode (`Ảnh nền riêng từng mặt`).
   - Neutral placeholder background (`#faf9f6`) when no background is uploaded (no hard-coded decorative artwork).
   - Text tone switch (`Chữ tối` / `Chữ sáng`) and optional contrast overlay slider (`0%–60%`, default `0%`) so text remains legible on any uploaded background.

5. **Zero Fabricated Data & Preview/Export Separation**
   - Initial state starts completely empty with no invented names, dates, venues, or schedule items.
   - Preview displays muted dashed placeholders for empty visible fields so layout structure is clear.
   - Export mode strips all empty-field placeholders, preview fold guides, and warning chrome so exported PNGs contain only user-provided content and visible fixed copy.

6. **Responsive Vietnamese Editor UI**
   - Desktop: calm two-area layout with scrollable Editor on the left and sticky visual-priority Live Preview on the right.
   - Mobile/Tablet: vertically stacked layout (`Preview` on top, full-width `Editor` below) with automatic `ResizeObserver` preview scaling and zero horizontal overflow.

---

## 2. Font Library Audit & Configuration (`D:\Font chữ`)

The directory `D:\Font chữ` was inspected strictly **read-only**; no original files were modified, renamed, moved, or deleted.

### Inventory Summary (`D:\Font chữ`)
- **Total files discovered:** 15,708 files across font families and subdirectories.
- **Font file formats:** 11,464 `.ttf`, 3,133 `.otf`, 16 `.woff2`, 5 `.ttc`, 1 `.woff` (plus preview images, archives, and license/readme files).
- **Notable Vietnamese-ready corporate families found:** `BeVietnam` (Be Vietnam Pro, 18 weights/styles), `Source_Serif_4` (static & variable optical sizes + `OFL.txt`), `IBM_Plex_Serif` (14 styles + `OFL.txt`), `Montserrat` (variable + `OFL.txt`), `Full Font Inter`, `Open_Sans`, `Manrope`, `Lexend`, `Nunito`, `Quicksand`.

### Selected Fonts & Copied Assets
Only the required weights/styles were copied into `D:\Homework\InvitationBuilder\public\fonts\`:

| Role | Font Family | Source Directory (Read-Only) | Copied Files (`public/fonts/`) | Weights & Styles | License |
|---|---|---|---|---|---|
| **Sans-serif** (UI, Company Name, Date/Time, Venue, Schedule) | `Be Vietnam Pro` | `D:\Font chữ\BeVietnam\` | `be-vietnam-pro/BeVietnamPro-{Regular,Italic,Medium,SemiBold,Bold}.ttf` | 400 normal, 400 italic, 500, 600, 700 | SIL Open Font License 1.1 (OFL) |
| **Display Serif** (Attendee Name, Program Title, Schedule Heading) | `Source Serif 4` | `D:\Font chữ\Source_Serif_4\static\` | `source-serif-4/SourceSerif4-{Regular,Italic,Medium,SemiBold,Bold}.ttf`, `OFL.txt` | 400 normal, 400 italic, 500, 600, 700 | SIL Open Font License 1.1 (OFL) |

### Centralized Font Architecture
- **`src/styles/fonts.css`**: Declares local `@font-face` rules pointing to `/fonts/be-vietnam-pro/*.ttf` and `/fonts/source-serif-4/*.ttf`.
- **`src/config/fonts.ts`**: Central registry (`INVITATION_FONTS`, `REGISTERED_FONT_FACES`) plus `preloadInvitationFonts()`, which explicitly loads all 10 faces with a Vietnamese diacritic sample string (`Trân trọng kính mời — Nội dung chương trình Đđ Ăă Ââ Êê Ôô Ơơ Ưư`) and awaits `document.fonts.ready` before PNG export.
- **`src/index.css`**: Exposes `--invitation-font-sans` and `--invitation-font-display` CSS custom properties used identically by both live preview and export artwork.

---

## 3. Export Method

- **Engine:** `html-to-image` (`toPng`) capturing a dedicated, unscaled offscreen mount of the exact same `<InvitationArtwork mode="export" />` React component used by the live preview.
- **Asset & Font Readiness:** Before capture, `exportElementToPng` awaits `preloadInvitationFonts()`, two animation frames, and completion/decoding of every `<img>` inside the artwork container.
- **Output Resolution:** User-configurable **2×** (default) or **3×** pixel ratio:
  - Single-panel / Separate Panel A or B: `1120 × 1584 px` (2×) or `1680 × 2376 px` (3×).
  - Double-panel flat card: `2240 × 1584 px` (2×) or `3360 × 2376 px` (3×).
- **Double-panel Export Options:** Full flat 2-panel PNG (primary), plus separate Panel 1 (`Xuất riêng Mặt 1`) and Panel 2 (`Xuất riêng Mặt 2`) PNG exports.
- **Transparency & Error Handling:** Uploaded PNG/SVG logos and title images preserve alpha transparency; export errors surface clear Vietnamese messages.

---

## 4. Files Created

- `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- `public/fonts/be-vietnam-pro/*` (5 `.ttf` files)
- `public/fonts/source-serif-4/*` (5 `.ttf` files + `OFL.txt`)
- `src/main.tsx`, `src/App.tsx`, `src/index.css`
- `src/styles/fonts.css`
- `src/config/fonts.ts`
- `src/types/invitation.ts`
- `src/utils/dateTime.ts`
- `src/utils/typography.ts`
- `src/utils/imageUpload.ts`
- `src/utils/exportPng.ts`
- `src/components/editor/VisibilityFieldCard.tsx`
- `src/components/editor/ImageUploadControl.tsx`
- `src/components/editor/BackgroundSection.tsx`
- `src/components/editor/ScheduleEditor.tsx`
- `src/components/editor/EditorPanel.tsx`
- `src/components/preview/PanelBackgroundLayer.tsx`
- `src/components/preview/InvitationInfoPanel.tsx`
- `src/components/preview/SchedulePanel.tsx`
- `src/components/preview/InvitationArtwork.tsx`
- `src/components/preview/PreviewStage.tsx`
- `src/utils/__tests__/invitationUtils.test.ts`
- `src/components/preview/__tests__/InvitationArtwork.test.tsx`
- `INVITATION_BUILDER_REPORT.md`

---

## 5. Tests Performed

| Test Category | Command / Method | Result |
|---|---|---|
| **Unit Tests** (`dateTime`, `typography`, `imageUpload`, `exportPng`, `fonts`) | `npm test` (`vitest run`) | **10 / 10 passed** — verified weekday derivation across all 7 days, `Thứ Sáu \| 18:30 \| 25/12/2026`, invalid date/time validation, progressive font scaling for short/medium/long Vietnamese names & titles, file validation & SVG sanitization, Vietnamese filename slugification, and font registry. |
| **Component & Export Parity Tests** (`InvitationArtwork`) | `npm test` (`vitest run`) | **6 / 6 passed** — verified exact 1-to-8 Panel A order, zero placeholder text in export mode, visibility toggles hiding content cleanly while preserving double-panel structure, Title Image mode (`object-contain`), flat dimensions (`560×792` / `1120×792`), and preview-only fold guide exclusion from export. |
| **TypeScript & Production Build** | `npm run build` (`tsc -b && vite build`) | **Passed** — zero TypeScript errors; built `dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`. |
| **Dev Server & Local Font Serving** | `vite --port 5173` + HTTP HEAD checks | **Passed** — HTTP 200 for `/` and local `.ttf` files under `/fonts/be-vietnam-pro/` and `/fonts/source-serif-4/`. |

---

## 6. Known Limitations & Decisions for User Input

1. **Automated Live Browser Visual/Download Verification:** Automated Chrome DevTools testing could not connect because Chrome remote debugging (`DevToolsActivePort`) was not active in the current desktop session. The app is running locally at `http://localhost:5173/` and ready for direct visual inspection and PNG download testing in your browser.
2. **Session-Only Asset Storage:** Uploaded logos, title artwork, and backgrounds are kept in memory as data URLs for the current browser session (no backend or `localStorage` persistence) to avoid storage quota issues with high-resolution images.
3. **Future Enhancements (Optional Input):**
   - Whether to add an interactive font-family switcher in the UI (using additional families from `D:\Font chữ` such as `IBM Plex Serif` or `Montserrat`).
   - Whether to support custom card aspect ratios (e.g., 16:9 digital invite, square 1:1, or print A5 with bleed marks) and optional PDF export alongside PNG.
