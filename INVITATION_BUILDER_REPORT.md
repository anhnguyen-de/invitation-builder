# Corporate Invitation & Birthday Card Builder — Implementation & Testing Report

**Project Root:** `D:\Homework\InvitationBuilder`  
**Repository:** https://github.com/anhnguyen-de/invitation-builder  
**Production URL (Vercel):** https://invitation-builder-chi.vercel.app  
**Stack:** React 19, TypeScript 5, Vite 6, Tailwind CSS 4, `html-to-image`, `lucide-react`, Vitest  
**Last Updated:** 2026-12-03

---

## 1. Implemented Features

### Navigation & Workspaces
- **Top Navigation Header:** Switches between **Thiệp mời** (Corporate Invitation) and **Thiệp sinh nhật** (Birthday Card) with independent session states.
- **Thiệp mời:** Pre-configured with corporate fixed/custom headers (`BỘ CÔNG AN`, `TỔNG CÔNG TY CÔNG NGHỆ CÔNG NGHIỆP TOÀN CẦU`, `Phòng Phát triển Dự án 2`, `Trân trọng kính mời`, selectable `Tham dự` / `Đến tham dự` / `Tới tham dự` / `Tham dự chương trình`) and default **GTINX ICT** logo.
- **Thiệp sinh nhật:** Full-featured identical workspace with all text fields set to custom/blank by default and `thiep-sinh-nhat-...png` export filenames.

### Card Formats & Layout
- **Single-panel (`560 × 792 px` logical base):** Panel A (Invitation Information).
- **Double-panel (`1120 × 792 px` logical base):** Flat side-by-side Panel A (left) and Panel B (right — Program Schedule) with preview-only vertical fold guide and fold-direction banner.
- **Sticky Live Preview:** Stays pinned in view while scrolling the editor on both desktop (`lg:sticky`) and mobile (compact pinned preview with expand/collapse toggle).

### Content Controls, Flexibility & Free Positioning
- **Fixed vs. Custom Text Modes:** Every previously fixed line (`Cơ quan chủ quản`, `Tên công ty`, `Phòng ban / Đơn vị`, `Lời mở đầu`, `Lời dẫn tham dự`) supports switching between **Dòng cố định / Chọn mẫu** and **Tự nhập nội dung** without erasing entered text.
- **Swappable Header Order:** 1-click toggle between `Chữ trên — Logo dưới` and `Logo trên — Chữ dưới`.
- **Company Logo:** 2-mode selector (**Logo mặc định — GTINX ICT** with 3 versions: Color, White, Black vs. **Tự tải ảnh lên**), plus aspect-ratio-preserving **Kích thước logo (`40–150 px`)** slider.
- **Attendee Name & Program Title:** Responsive auto-scaling typography with manual `px` override; Program Title supports **Văn bản (Text)** and **Hình ảnh (Image)** modes without losing the other mode's content.
- **Event Date & Time (`Thứ | Giờ:phút | Ngày/Tháng/Năm`):** Automatic Vietnamese weekday derivation, 24-hour time validation, and separate typography controls for **`Thứ & Ngày/Tháng/Năm`** vs. **`Giờ:phút (riêng)`** (each with independent font, size, solid/gradient color, and optional CSS text stroke).
- **Venue Block:** Two distinct lines (**Tên địa điểm** and **Địa chỉ**) under one visibility toggle with independent font/size/color controls.
- **Program Schedule (Panel B):** Add, edit, reorder up/down, and delete 24-hour schedule rows; whole-panel visibility toggle; live `ResizeObserver` overflow warning.
- **Drag-and-Drop Free Positioning:** Every text block, logo, and schedule container can be dragged freely directly on the live preview (with center-snap at `X = 0`, live `X · Y px` readout, and double-click reset), plus whole-panel alignment (`Trái / Giữa / Phải`), `X/Y` shift sliders, and 1-click reset.

### Backgrounds, Block Surfaces, Gradients & Vector Strokes
- **20 Sample Backgrounds:** 8 vertical single-panel backgrounds (`public/backgrounds/single/`) and 12 full-spread double-panel backgrounds (`public/backgrounds/double/`), plus custom image upload/replace/remove.
- **Seamless Double-Panel Spread:** Shared double-panel backgrounds span continuously across `1120 × 792 px` and accurately slice left/right halves for separate Panel 1 / Panel 2 exports.
- **Background Controls:** `Opacity (10%–100%)`, `Zoom (50%–200%)`, `Cover / Contain`, focal position, solid/gradient base fill, and **Viền thiệp (SVG Vector Stroke — Solid/Gradient, 1–10px, opacity, inset)**.
- **Per-Block Surfaces (Double-Panel):** Independent **Nền khối** (None / Solid / Gradient + Opacity), **Lớp phủ khối** (None / Solid / Gradient / Image + Zoom + Opacity), and **Viền khối (SVG Vector Stroke)** for both Panel A and Panel B.
- **Unified Solid & Gradient Color System:** Available for every text line, card/block background, overlay, and SVG stroke.

---

## 2. Font System (`D:\Font chữ`, Local System Fonts & Google Fonts)

1. **Bundled Local Fonts (`public/fonts/`, read-only copied from `D:\Font chữ` & `Mona_Sans`):**
   - **Sans-serif:** `Mona Sans` (default for header lines, OFL 1.1), `Be Vietnam Pro` (OFL 1.1), `Montserrat` (OFL 1.1), `Manrope` (OFL 1.1), `Quicksand` (OFL 1.1), `UTM Avo`.
   - **Serif:** `Source Serif 4` (OFL 1.1), `IBM Plex Serif` (OFL 1.1).
   - **Script:** `SVN-Ameyallinda Signature`.
2. **Local System Font Scanner (`window.queryLocalFonts()`):**
   - Allows Chrome/Edge desktop users to scan all locally installed Windows fonts (`Quét font máy`) and use them on any line without uploading gigabytes of font files.
   - Automatically embeds selected local font blobs as inline `@font-face` data URLs prior to PNG export.
3. **Google Fonts Integration (`src/utils/googleFonts.ts`):**
   - Direct link to Vietnamese-filtered Google Fonts (`https://fonts.google.com/?subset=vietnamese`).
   - 26 curated Vietnamese Google Fonts lazy-loaded on selection, plus a paste-URL/name loader (`Dán link hoặc tên font Google`) supporting `fonts.google.com/specimen/...` links or plain family names.
   - Inlines remote `.woff2` font subsets as base64 data URLs before PNG export for CORS-free rendering.

---

## 3. Export Method

- **Engine:** `html-to-image` (`toPng`) capturing a dedicated unscaled offscreen `<InvitationArtwork mode="export" />` surface (zero preview placeholders, drag outlines, or fold guides).
- **Readiness Guarantees:** Awaits `preloadInvitationFonts()`, `embedUsedLocalFonts()`, `embedUsedGoogleFonts()`, two animation frames, and completion/decoding of all `<img>` elements.
- **Resolution & Targets:** Configurable **2×** or **3×** scale; exports full flat card (`1120×1584` / `2240×1584` at 2×) and separate Panel 1 / Panel 2 PNGs in double-panel mode.

---

## 4. Tests & Verification

| Check | Command | Result |
|---|---|---|
| **Unit & Component Tests** | `npm test` (`vitest run`) | **16 / 16 passed** (`invitationUtils.test.ts`, `InvitationArtwork.test.tsx`) |
| **TypeScript & Production Build** | `npm run build` (`tsc -b && vite build`) | **Passed** (0 errors) |
| **Deployment** | GitHub `main` → Vercel Production | **Live** at https://invitation-builder-chi.vercel.app |
