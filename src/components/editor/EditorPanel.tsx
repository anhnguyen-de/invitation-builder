import { useState } from 'react';
import {
  Download,
  Type,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowUpDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Move,
  RotateCcw,
  ExternalLink,
  Plus,
} from 'lucide-react';
import type {
  ContentAlign,
  ExportScale,
  FieldColors,
  FieldFonts,
  FieldFontSizes,
  HeaderOrder,
  InvitationState,
  PhotoFrameItem,
  StickerItem,
  TextSourceMode,
  TitleMode,
  VisibilityState,
} from '../../types/invitation';
import {
  ATTEND_LINE_OPTIONS,
  FIXED_COMPANY_NAME,
  FIXED_DEPARTMENT_NAME,
  FIXED_INVITATION_LINE,
  FIXED_MINISTRY_NAME,
} from '../../types/invitation';
import type { FontOptionId } from '../../config/fonts';
import { validateEventDateTime } from '../../utils/dateTime';
import {
  getAttendeeNameTypography,
  getCompanyNameTypography,
  getProgramTitleTypography,
  TEXT_LENGTH_GUIDELINES,
} from '../../utils/typography';
import { VisibilityFieldCard } from './VisibilityFieldCard';
import { ImageUploadControl } from './ImageUploadControl';
import { CompanyLogoSelector } from './CompanyLogoSelector';
import { FontAndColorControl } from './FontAndColorControl';
import { BackgroundSection } from './BackgroundSection';
import { PhotoFrameSection } from './PhotoFrameSection';
import { StickerSection } from './StickerSection';
import { ScheduleEditor } from './ScheduleEditor';
import { useLocalFonts } from '../../context/LocalFontsContext';
import { GOOGLE_FONTS_VIETNAMESE_URL } from '../../utils/googleFonts';

export type ExportTarget = 'full' | 'panelA' | 'panelB';

export type EditorToolTab =
  | 'background'
  | 'content'
  | 'frames'
  | 'stickers'
  | 'schedule'
  | 'export';

interface EditorPanelProps {
  activeToolTab: EditorToolTab;
  state: InvitationState;
  onChangeState: (patch: Partial<InvitationState>) => void;
  onChangeVisibility: <K extends keyof VisibilityState>(
    key: K,
    value: boolean,
  ) => void;
  onChangeFont: <K extends keyof FieldFonts>(
    key: K,
    value: FontOptionId,
  ) => void;
  onChangeColor: <K extends keyof FieldColors>(
    key: K,
    value: string,
  ) => void;
  onChangeFontSize: <K extends keyof FieldFontSizes>(
    key: K,
    value: number | null,
  ) => void;
  onResetPositions: () => void;
  scheduleOverflow: boolean;
  exportScale: ExportScale;
  onChangeExportScale: (scale: ExportScale) => void;
  isExporting: boolean;
  exportError: string | null;
  exportSuccess: string | null;
  onExport: (target: ExportTarget) => void;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onAddSticker: (sticker: StickerItem) => void;
  onUpdateSticker: (id: string, patch: Partial<StickerItem>) => void;
  onDuplicateSticker: (id: string) => void;
  onDeleteSticker: (id: string) => void;
  onClearStickers: () => void;
  selectedPhotoFrameId: string | null;
  onSelectPhotoFrame: (id: string | null) => void;
  onAddPhotoFrame: (frame: PhotoFrameItem) => void;
  onUpdatePhotoFrame: (id: string, patch: Partial<PhotoFrameItem>) => void;
  onDuplicatePhotoFrame: (id: string) => void;
  onDeletePhotoFrame: (id: string) => void;
  onClearPhotoFrames: () => void;
}

export function EditorPanel({
  activeToolTab,
  state,
  onChangeState,
  onChangeVisibility,
  onChangeFont,
  onChangeColor,
  onChangeFontSize,
  onResetPositions,
  scheduleOverflow,
  exportScale,
  onChangeExportScale,
  isExporting,
  exportError,
  exportSuccess,
  onExport,
  selectedStickerId,
  onSelectSticker,
  onAddSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
  onClearStickers,
  selectedPhotoFrameId,
  onSelectPhotoFrame,
  onAddPhotoFrame,
  onUpdatePhotoFrame,
  onDuplicatePhotoFrame,
  onDeletePhotoFrame,
  onClearPhotoFrames,
}: EditorPanelProps) {
  const {
    localFontFamilies,
    isScanning: isScanningFonts,
    scanError: fontScanError,
    isSupported: isLocalFontSupported,
    scanLocalFonts,
    isLoadingGoogleFont,
    googleFontError,
    googleFontSuccess,
    addGoogleFontFromInput,
  } = useLocalFonts();

  const [googleFontInput, setGoogleFontInput] = useState('');

  const handleAddGoogleFont = async (e: React.FormEvent) => {
    e.preventDefault();
    const added = await addGoogleFontFromInput(googleFontInput);
    if (added) {
      setGoogleFontInput('');
    }
  };

  const dateTimeCheck = validateEventDateTime(state.eventDate, state.eventTime);
  const companyTypo = getCompanyNameTypography(FIXED_COMPANY_NAME);
  const attendeeTypo = getAttendeeNameTypography(state.attendeeName);
  const titleTypo = getProgramTitleTypography(state.programTitleText);

  const handleHeaderOrderChange = (headerOrder: HeaderOrder) => {
    onChangeState({ headerOrder });
  };

  const handleTitleModeChange = (titleMode: TitleMode) => {
    onChangeState({ titleMode });
  };

  const renderModeToggle = (
    mode: TextSourceMode,
    onSelect: (next: TextSourceMode) => void,
    fixedLabel = 'Dòng cố định',
  ) => (
    <div className="grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-1">
      <button
        type="button"
        onClick={() => onSelect('fixed')}
        aria-pressed={mode === 'fixed'}
        className={`rounded-md px-2 py-1 text-xs font-medium transition cursor-pointer ${
          mode === 'fixed'
            ? 'bg-stone-900 text-white shadow-xs'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        {fixedLabel}
      </button>
      <button
        type="button"
        onClick={() => onSelect('custom')}
        aria-pressed={mode === 'custom'}
        className={`rounded-md px-2 py-1 text-xs font-medium transition cursor-pointer ${
          mode === 'custom'
            ? 'bg-stone-900 text-white shadow-xs'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        Tự nhập nội dung
      </button>
    </div>
  );

  const ministryCard = (
    <VisibilityFieldCard
      id="field-ministry-name"
      orderNumber={state.headerOrder === 'logo-first' ? 2 : 1}
      label="Cơ quan chủ quản"
      description={
        state.ministryMode === 'fixed' ? FIXED_MINISTRY_NAME : 'Nội dung tự nhập'
      }
      visible={state.visibility.ministryName}
      onToggleVisibility={(v) => onChangeVisibility('ministryName', v)}
    >
      <div className="space-y-2">
        {renderModeToggle(state.ministryMode, (ministryMode) =>
          onChangeState({ ministryMode }),
        )}
        {state.ministryMode === 'fixed' ? (
          <p className="rounded-md bg-stone-100/80 px-2.5 py-1.5 text-xs font-semibold text-stone-800">
            {FIXED_MINISTRY_NAME}
          </p>
        ) : (
          <input
            id="field-ministry-name"
            type="text"
            value={state.customMinistryName}
            onChange={(e) =>
              onChangeState({ customMinistryName: e.target.value })
            }
            placeholder="Nhập tên cơ quan chủ quản..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
        )}
        <FontAndColorControl
          id="ministry-name"
          font={state.fonts.ministryName}
          color={state.colors.ministryName}
          fontSize={state.fontSizes.ministryName}
          defaultFontSize={14}
          minFontSize={10}
          maxFontSize={28}
          textTheme={state.textTheme}
          onChangeFont={(font) => onChangeFont('ministryName', font)}
          onChangeColor={(color) => onChangeColor('ministryName', color)}
          onChangeFontSize={(size) => onChangeFontSize('ministryName', size)}
        />
      </div>
    </VisibilityFieldCard>
  );

  const companyCard = (
    <VisibilityFieldCard
      id="field-company-name"
      orderNumber={state.headerOrder === 'logo-first' ? 3 : 2}
      label="Tên công ty"
      description={
        state.companyMode === 'fixed' ? FIXED_COMPANY_NAME : 'Nội dung tự nhập'
      }
      visible={state.visibility.companyName}
      onToggleVisibility={(v) => onChangeVisibility('companyName', v)}
    >
      <div className="space-y-2">
        {renderModeToggle(state.companyMode, (companyMode) =>
          onChangeState({ companyMode }),
        )}
        {state.companyMode === 'fixed' ? (
          <p className="rounded-md bg-stone-100/80 px-2.5 py-1.5 text-xs font-semibold text-stone-800">
            {FIXED_COMPANY_NAME}
          </p>
        ) : (
          <input
            id="field-company-name"
            type="text"
            value={state.customCompanyName}
            onChange={(e) =>
              onChangeState({ customCompanyName: e.target.value })
            }
            placeholder="Nhập tên công ty..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
        )}
        <FontAndColorControl
          id="company-name"
          font={state.fonts.companyName}
          color={state.colors.companyName}
          fontSize={state.fontSizes.companyName}
          defaultFontSize={companyTypo.fontSizePx}
          minFontSize={10}
          maxFontSize={26}
          textTheme={state.textTheme}
          onChangeFont={(font) => onChangeFont('companyName', font)}
          onChangeColor={(color) => onChangeColor('companyName', color)}
          onChangeFontSize={(size) => onChangeFontSize('companyName', size)}
        />
      </div>
    </VisibilityFieldCard>
  );

  const departmentCard = (
    <VisibilityFieldCard
      id="field-department-name"
      orderNumber={state.headerOrder === 'logo-first' ? 4 : 3}
      label="Phòng ban / Đơn vị"
      description={
        state.departmentMode === 'fixed'
          ? FIXED_DEPARTMENT_NAME
          : 'Nội dung tự nhập'
      }
      visible={state.visibility.departmentName}
      onToggleVisibility={(v) => onChangeVisibility('departmentName', v)}
    >
      <div className="space-y-2">
        {renderModeToggle(state.departmentMode, (departmentMode) =>
          onChangeState({ departmentMode }),
        )}
        {state.departmentMode === 'fixed' ? (
          <p className="rounded-md bg-stone-100/80 px-2.5 py-1.5 text-xs font-semibold text-stone-800">
            {FIXED_DEPARTMENT_NAME}
          </p>
        ) : (
          <input
            id="field-department-name"
            type="text"
            value={state.customDepartmentName}
            onChange={(e) =>
              onChangeState({ customDepartmentName: e.target.value })
            }
            placeholder="Nhập tên phòng ban / đơn vị..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
        )}
        <FontAndColorControl
          id="department-name"
          font={state.fonts.departmentName}
          color={state.colors.departmentName}
          fontSize={state.fontSizes.departmentName}
          defaultFontSize={13}
          minFontSize={10}
          maxFontSize={26}
          textTheme={state.textTheme}
          onChangeFont={(font) => onChangeFont('departmentName', font)}
          onChangeColor={(color) => onChangeColor('departmentName', color)}
          onChangeFontSize={(size) => onChangeFontSize('departmentName', size)}
        />
      </div>
    </VisibilityFieldCard>
  );

  const logoCard = (
    <VisibilityFieldCard
      id="field-company-logo"
      orderNumber={state.headerOrder === 'logo-first' ? 1 : 4}
      label="Logo công ty"
      visible={state.visibility.companyLogo}
      onToggleVisibility={(v) => onChangeVisibility('companyLogo', v)}
    >
      <CompanyLogoSelector
        id="field-company-logo"
        logoMode={state.logoMode}
        presetLogo={state.companyLogo}
        customLogo={state.customCompanyLogo}
        logoHeight={state.companyLogoHeight}
        onChangeLogoMode={(logoMode) => onChangeState({ logoMode })}
        onChangePresetLogo={(companyLogo) => onChangeState({ companyLogo })}
        onChangeCustomLogo={(customCompanyLogo) =>
          onChangeState({ customCompanyLogo })
        }
        onChangeLogoHeight={(companyLogoHeight) =>
          onChangeState({ companyLogoHeight })
        }
      />
    </VisibilityFieldCard>
  );

  return (
    <div className="space-y-4 pb-6">
      {/* Background Tab */}
      {activeToolTab === 'background' && (
        <section aria-labelledby="section-background" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="section-background"
              className="text-sm font-semibold text-zinc-900"
            >
              Ảnh nền &amp; Khung viền
            </h2>
            <span className="text-[11px] text-zinc-400">
              {state.format === 'double' ? 'Thiệp gấp đôi' : 'Thiệp đơn'}
            </span>
          </div>
          <BackgroundSection
            format={state.format}
            backgroundMode={state.backgroundMode}
            sharedBackground={state.sharedBackground}
            panelABackground={state.panelABackground}
            panelBBackground={state.panelBBackground}
            panelASurface={state.panelASurface}
            panelBSurface={state.panelBSurface}
            textTheme={state.textTheme}
            overlayOpacity={state.overlayOpacity}
            onBackgroundModeChange={(backgroundMode) =>
              onChangeState({ backgroundMode })
            }
            onSharedBackgroundChange={(sharedBackground) =>
              onChangeState({ sharedBackground })
            }
            onPanelABackgroundChange={(panelABackground) =>
              onChangeState({ panelABackground })
            }
            onPanelBBackgroundChange={(panelBBackground) =>
              onChangeState({ panelBBackground })
            }
            onPanelASurfaceChange={(panelASurface) =>
              onChangeState({ panelASurface })
            }
            onPanelBSurfaceChange={(panelBSurface) =>
              onChangeState({ panelBSurface })
            }
            onTextThemeChange={(textTheme) => onChangeState({ textTheme })}
            onOverlayOpacityChange={(overlayOpacity) =>
              onChangeState({ overlayOpacity })
            }
          />
        </section>
      )}

      {/* Photo Frames Tab */}
      {activeToolTab === 'frames' && (
        <section aria-labelledby="section-photo-frames" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="section-photo-frames"
              className="text-sm font-semibold text-zinc-900"
            >
              Khung ảnh thật
            </h2>
            <span className="text-[11px] text-zinc-400">
              Kéo thả trực tiếp trên thiệp
            </span>
          </div>
          <PhotoFrameSection
            format={state.format}
            frames={state.photoFrames}
            selectedFrameId={selectedPhotoFrameId}
            onSelectFrame={onSelectPhotoFrame}
            onAddFrame={onAddPhotoFrame}
            onUpdateFrame={onUpdatePhotoFrame}
            onDuplicateFrame={onDuplicatePhotoFrame}
            onDeleteFrame={onDeletePhotoFrame}
            onClearFrames={onClearPhotoFrames}
          />
        </section>
      )}

      {/* Decorative Stickers Tab */}
      {activeToolTab === 'stickers' && (
        <section aria-labelledby="section-stickers" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="section-stickers"
              className="text-sm font-semibold text-zinc-900"
            >
              Sticker &amp; Asset trang trí
            </h2>
            <span className="text-[11px] text-zinc-400">
              Nhấn để thêm lên thiệp
            </span>
          </div>
          <StickerSection
            format={state.format}
            stickers={state.stickers}
            selectedStickerId={selectedStickerId}
            onSelectSticker={onSelectSticker}
            onAddSticker={onAddSticker}
            onUpdateSticker={onUpdateSticker}
            onDuplicateSticker={onDuplicateSticker}
            onDeleteSticker={onDeleteSticker}
            onClearStickers={onClearStickers}
          />
        </section>
      )}

      {/* Content Tab */}
      {activeToolTab === 'content' && (
      <section aria-labelledby="section-content" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="section-content"
            className="text-sm font-semibold text-zinc-900"
          >
            Nội dung &amp; Chữ
          </h2>
          <span className="text-[11px] text-zinc-400">
            Nhấn từng dòng để chỉnh
          </span>
        </div>

        {/* Local System Fonts + Google Fonts Bar */}
        <div className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 space-y-2.5">
          {/* Row 1: Local system font scanner */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-stone-800">
                  Font chữ đã cài trên máy
                </p>
                <p className="text-[11px] text-stone-500">
                  {localFontFamilies.length > 0
                    ? `Đã nạp ${localFontFamilies.length} font từ máy vào danh sách chọn`
                    : isLocalFontSupported
                      ? 'Quét để dùng trực tiếp font đã cài trong Windows (Chrome/Edge)'
                      : 'Chỉ hỗ trợ trên Chrome / Edge máy tính'}
                </p>
              </div>
              <button
                type="button"
                disabled={isScanningFonts || !isLocalFontSupported}
                onClick={() => void scanLocalFonts()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 transition hover:bg-stone-100 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                {isScanningFonts ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Type className="h-3.5 w-3.5" />
                )}
                <span>
                  {isScanningFonts
                    ? 'Đang quét...'
                    : localFontFamilies.length > 0
                      ? 'Quét lại'
                      : 'Quét font máy'}
                </span>
              </button>
            </div>
            {fontScanError && (
              <p className="text-[11px] text-red-600">{fontScanError}</p>
            )}
          </div>

          {/* Row 2: Google Fonts link + paste URL/name loader */}
          <div className="border-t border-stone-100 pt-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-stone-800">
                Google Fonts (Tiếng Việt)
              </p>
              <a
                href={GOOGLE_FONTS_VIETNAMESE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 underline decoration-stone-300 underline-offset-2 hover:text-stone-900"
              >
                Mở Google Fonts
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <form onSubmit={handleAddGoogleFont} className="flex gap-1.5">
              <input
                type="text"
                value={googleFontInput}
                onChange={(e) => setGoogleFontInput(e.target.value)}
                placeholder="Dán link hoặc tên font Google (VD: Playfair Display)..."
                className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoadingGoogleFont || !googleFontInput.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                {isLoadingGoogleFont ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>Thêm</span>
              </button>
            </form>

            {googleFontError && (
              <p className="text-[11px] text-red-600">{googleFontError}</p>
            )}
            {googleFontSuccess && !googleFontError && (
              <p className="text-[11px] text-emerald-700">{googleFontSuccess}</p>
            )}
          </div>
        </div>

        {/* Swappable Header Order & Background Positioning Controls */}
        <div className="rounded-xl border border-stone-200 bg-white p-3 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
              <ArrowUpDown className="h-3.5 w-3.5 text-stone-500" />
              <span>Thứ tự phần đầu thiệp (2 dòng tên &amp; Logo)</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => handleHeaderOrderChange('text-first')}
                aria-pressed={state.headerOrder === 'text-first'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  state.headerOrder === 'text-first'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Chữ trên — Logo dưới
              </button>
              <button
                type="button"
                onClick={() => handleHeaderOrderChange('logo-first')}
                aria-pressed={state.headerOrder === 'logo-first'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  state.headerOrder === 'logo-first'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Logo trên — Chữ dưới
              </button>
            </div>
          </div>

          <div className="border-t border-stone-100 pt-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
                <Move className="h-3.5 w-3.5 text-stone-500" />
                <span>Căn chỉnh vị trí theo ảnh nền</span>
              </div>
              <button
                type="button"
                onClick={onResetPositions}
                className="inline-flex items-center gap-1 rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại vị trí
              </button>
            </div>

            {/* Alignment: Left / Center / Right */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-stone-500">Căn lề nội dung</span>
              <div className="inline-flex rounded-md border border-stone-200 bg-stone-100 p-0.5">
                {(
                  [
                    { value: 'left', label: 'Trái', Icon: AlignLeft },
                    { value: 'center', label: 'Giữa', Icon: AlignCenter },
                    { value: 'right', label: 'Phải', Icon: AlignRight },
                  ] as const
                ).map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      onChangeState({ contentAlign: value as ContentAlign })
                    }
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                      state.contentAlign === value
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Whole-panel vertical & horizontal shift */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <label htmlFor="content-offset-y">Dịch lên / xuống</label>
                  <span className="font-medium text-stone-700 tabular-nums">
                    {state.contentOffset.y}px
                  </span>
                </div>
                <input
                  id="content-offset-y"
                  type="range"
                  min={-180}
                  max={180}
                  step={2}
                  value={state.contentOffset.y}
                  onChange={(e) =>
                    onChangeState({
                      contentOffset: {
                        ...state.contentOffset,
                        y: Number(e.target.value),
                      },
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <label htmlFor="content-offset-x">Dịch trái / phải</label>
                  <span className="font-medium text-stone-700 tabular-nums">
                    {state.contentOffset.x}px
                  </span>
                </div>
                <input
                  id="content-offset-x"
                  type="range"
                  min={-140}
                  max={140}
                  step={2}
                  value={state.contentOffset.x}
                  onChange={(e) =>
                    onChangeState({
                      contentOffset: {
                        ...state.contentOffset,
                        x: Number(e.target.value),
                      },
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>
            </div>

            <p className="text-[11px] text-stone-500">
              Bạn cũng có thể <strong>kéo thả trực tiếp</strong> từng dòng chữ hoặc logo ngay trên khung xem trước bên cạnh.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {/* 1, 2, 3, 4: Header blocks in active order */}
          {state.headerOrder === 'logo-first' ? (
            <>
              {logoCard}
              {ministryCard}
              {companyCard}
              {departmentCard}
            </>
          ) : (
            <>
              {ministryCard}
              {companyCard}
              {departmentCard}
              {logoCard}
            </>
          )}

          {/* 5. Invitation Line (Fixed or Custom) */}
          <VisibilityFieldCard
            id="field-invitation-line"
            orderNumber={5}
            label="Lời mở đầu"
            description={
              state.invitationLineMode === 'fixed'
                ? FIXED_INVITATION_LINE
                : 'Nội dung tự nhập'
            }
            visible={state.visibility.invitationLine}
            onToggleVisibility={(v) => onChangeVisibility('invitationLine', v)}
          >
            <div className="space-y-2">
              {renderModeToggle(
                state.invitationLineMode,
                (invitationLineMode) => onChangeState({ invitationLineMode }),
              )}
              {state.invitationLineMode === 'fixed' ? (
                <p className="rounded-md bg-stone-100/80 px-2.5 py-1.5 text-xs font-semibold text-stone-800">
                  {FIXED_INVITATION_LINE}
                </p>
              ) : (
                <input
                  id="field-invitation-line"
                  type="text"
                  value={state.customInvitationLine}
                  onChange={(e) =>
                    onChangeState({ customInvitationLine: e.target.value })
                  }
                  placeholder="Nhập lời mở đầu..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
              )}
              <FontAndColorControl
                id="invitation-line"
                font={state.fonts.invitationLine}
                color={state.colors.invitationLine}
                fontSize={state.fontSizes.invitationLine}
                defaultFontSize={
                  state.fonts.invitationLine === 'svn-ameyallinda' ? 24 : 15
                }
                minFontSize={11}
                maxFontSize={36}
                textTheme={state.textTheme}
                onChangeFont={(font) => onChangeFont('invitationLine', font)}
                onChangeColor={(color) => onChangeColor('invitationLine', color)}
                onChangeFontSize={(size) =>
                  onChangeFontSize('invitationLine', size)
                }
              />
            </div>
          </VisibilityFieldCard>

          {/* 6. Attendee Name */}
          <VisibilityFieldCard
            id="field-attendee-name"
            orderNumber={6}
            label="Tên người tham dự"
            defaultOpen
            visible={state.visibility.attendeeName}
            onToggleVisibility={(v) => onChangeVisibility('attendeeName', v)}
          >
            <div className="space-y-2">
              <input
                id="field-attendee-name"
                type="text"
                value={state.attendeeName}
                onChange={(e) => onChangeState({ attendeeName: e.target.value })}
                placeholder="Nhập tên khách mời..."
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
              />
              <FontAndColorControl
                id="attendee-name"
                font={state.fonts.attendeeName}
                color={state.colors.attendeeName}
                fontSize={state.fontSizes.attendeeName}
                defaultFontSize={attendeeTypo.fontSizePx}
                minFontSize={14}
                maxFontSize={48}
                textTheme={state.textTheme}
                onChangeFont={(font) => onChangeFont('attendeeName', font)}
                onChangeColor={(color) => onChangeColor('attendeeName', color)}
                onChangeFontSize={(size) =>
                  onChangeFontSize('attendeeName', size)
                }
              />
            </div>
            {attendeeTypo.isLongWarning && state.fontSizes.attendeeName === null && (
              <p className="mt-1.5 text-[11px] text-amber-700">
                Tên khá dài — đã tự động thu gọn cỡ chữ ({attendeeTypo.fontSizePx}px)
              </p>
            )}
          </VisibilityFieldCard>

          {/* 7. Selectable or Custom Attend Line */}
          <VisibilityFieldCard
            id="field-attend-line"
            orderNumber={7}
            label="Lời dẫn tham dự"
            description="Hiển thị giữa tên khách mời và tên chương trình"
            visible={state.visibility.attendLine}
            onToggleVisibility={(v) => onChangeVisibility('attendLine', v)}
          >
            <div className="space-y-2">
              {renderModeToggle(
                state.attendLineMode,
                (attendLineMode) => onChangeState({ attendLineMode }),
                'Chọn mẫu có sẵn',
              )}

              {state.attendLineMode === 'fixed' ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {ATTEND_LINE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={state.attendLineText === option}
                      onClick={() => onChangeState({ attendLineText: option })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        state.attendLineText === option
                          ? 'border-stone-900 bg-stone-900 text-white shadow-xs'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  id="field-attend-line"
                  type="text"
                  value={state.customAttendLine}
                  onChange={(e) =>
                    onChangeState({ customAttendLine: e.target.value })
                  }
                  placeholder="Nhập lời dẫn tham dự..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
              )}

              <FontAndColorControl
                id="attend-line"
                font={state.fonts.attendLine}
                color={state.colors.attendLine}
                fontSize={state.fontSizes.attendLine}
                defaultFontSize={
                  state.fonts.attendLine === 'svn-ameyallinda' ? 24 : 15
                }
                minFontSize={11}
                maxFontSize={36}
                textTheme={state.textTheme}
                onChangeFont={(font) => onChangeFont('attendLine', font)}
                onChangeColor={(color) => onChangeColor('attendLine', color)}
                onChangeFontSize={(size) =>
                  onChangeFontSize('attendLine', size)
                }
              />
            </div>
          </VisibilityFieldCard>

          {/* 8. Program / Event Title (Text or Image Mode) */}
          <VisibilityFieldCard
            id="field-program-title"
            orderNumber={8}
            label="Tên chương trình"
            visible={state.visibility.programTitle}
            onToggleVisibility={(v) => onChangeVisibility('programTitle', v)}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-stone-600">
                  Dạng tiêu đề
                </span>
                <div
                  role="group"
                  aria-label="Dạng tiêu đề"
                  className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => handleTitleModeChange('text')}
                    aria-pressed={state.titleMode === 'text'}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      state.titleMode === 'text'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    Văn bản
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTitleModeChange('image')}
                    aria-pressed={state.titleMode === 'image'}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      state.titleMode === 'image'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Hình ảnh
                  </button>
                </div>
              </div>

              {state.titleMode === 'text' ? (
                <div className="space-y-2">
                  <textarea
                    id="field-program-title"
                    rows={2}
                    value={state.programTitleText}
                    onChange={(e) =>
                      onChangeState({ programTitleText: e.target.value })
                    }
                    placeholder="Nhập tên chương trình / sự kiện..."
                    className="w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                  />
                  <FontAndColorControl
                    id="program-title"
                    font={state.fonts.programTitle}
                    color={state.colors.programTitle}
                    fontSize={state.fontSizes.programTitle}
                    defaultFontSize={titleTypo.fontSizePx}
                    minFontSize={14}
                    maxFontSize={52}
                    textTheme={state.textTheme}
                    onChangeFont={(font) => onChangeFont('programTitle', font)}
                    onChangeColor={(color) =>
                      onChangeColor('programTitle', color)
                    }
                    onChangeFontSize={(size) =>
                      onChangeFontSize('programTitle', size)
                    }
                  />
                  {titleTypo.isLongWarning &&
                    state.fontSizes.programTitle === null && (
                      <p className="text-[11px] text-amber-700">
                        Tiêu đề dài — hãy kiểm tra bố cục trên bản xem trước
                      </p>
                    )}
                </div>
              ) : (
                <ImageUploadControl
                  id="field-program-title-image"
                  image={state.programTitleImage}
                  onChange={(programTitleImage) =>
                    onChangeState({ programTitleImage })
                  }
                  uploadLabel="Tải ảnh tiêu đề chương trình"
                  helperText="Giữ nguyên tỉ lệ gốc, ưu tiên PNG nền trong suốt hoặc SVG"
                />
              )}
            </div>
          </VisibilityFieldCard>

          {/* 9. Event Date and Time */}
          <VisibilityFieldCard
            id="field-event-date"
            orderNumber={9}
            label="Thời gian"
            visible={state.visibility.dateTime}
            onToggleVisibility={(v) => onChangeVisibility('dateTime', v)}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-event-date"
                    className="mb-1 block text-xs font-medium text-stone-600"
                  >
                    Ngày tổ chức
                  </label>
                  <input
                    id="field-event-date"
                    type="date"
                    value={state.eventDate}
                    onChange={(e) =>
                      onChangeState({ eventDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-event-time"
                    className="mb-1 block text-xs font-medium text-stone-600"
                  >
                    Giờ bắt đầu (24h)
                  </label>
                  <input
                    id="field-event-time"
                    type="time"
                    value={state.eventTime}
                    onChange={(e) =>
                      onChangeState({ eventTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-stone-900 tabular-nums focus:border-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              {dateTimeCheck.dateError && (
                <p className="text-xs text-red-600">{dateTimeCheck.dateError}</p>
              )}
              {dateTimeCheck.timeError && (
                <p className="text-xs text-red-600">{dateTimeCheck.timeError}</p>
              )}

              {dateTimeCheck.formattedDisplay && (
                <div className="rounded-md bg-stone-100 px-2.5 py-1.5 text-xs text-stone-700">
                  <span className="text-stone-500">Hiển thị: </span>
                  <span className="font-medium">
                    {dateTimeCheck.formattedDisplay}
                  </span>
                </div>
              )}

              <FontAndColorControl
                id="date-time"
                label="Thứ & Ngày/Tháng/Năm"
                font={state.fonts.dateTime}
                color={state.colors.dateTime}
                fontSize={state.fontSizes.dateTime}
                defaultFontSize={15}
                minFontSize={11}
                maxFontSize={32}
                textTheme={state.textTheme}
                textStroke={state.dateTimeStroke}
                onChangeFont={(font) => onChangeFont('dateTime', font)}
                onChangeColor={(color) => onChangeColor('dateTime', color)}
                onChangeFontSize={(size) => onChangeFontSize('dateTime', size)}
                onChangeTextStroke={(dateTimeStroke) =>
                  onChangeState({ dateTimeStroke })
                }
              />

              <FontAndColorControl
                id="event-time"
                label="Giờ:phút (riêng)"
                font={state.fonts.eventTime}
                color={state.colors.eventTime}
                fontSize={state.fontSizes.eventTime}
                defaultFontSize={18}
                minFontSize={11}
                maxFontSize={40}
                textTheme={state.textTheme}
                textStroke={state.eventTimeStroke}
                onChangeFont={(font) => onChangeFont('eventTime', font)}
                onChangeColor={(color) => onChangeColor('eventTime', color)}
                onChangeFontSize={(size) => onChangeFontSize('eventTime', size)}
                onChangeTextStroke={(eventTimeStroke) =>
                  onChangeState({ eventTimeStroke })
                }
              />
            </div>
          </VisibilityFieldCard>

          {/* 10. Venue Block (Two lines: Name + Address) */}
          <VisibilityFieldCard
            id="field-venue-name"
            orderNumber={10}
            label="Địa điểm"
            visible={state.visibility.venue}
            onToggleVisibility={(v) => onChangeVisibility('venue', v)}
          >
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="field-venue-name"
                  className="block text-xs font-medium text-stone-600"
                >
                  Tên địa điểm
                </label>
                <input
                  id="field-venue-name"
                  type="text"
                  value={state.venueName}
                  onChange={(e) => onChangeState({ venueName: e.target.value })}
                  placeholder="Nhập tên địa điểm..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
                <FontAndColorControl
                  id="venue-name"
                  label="Tên địa điểm"
                  font={state.fonts.venueName}
                  color={state.colors.venueName}
                  fontSize={state.fontSizes.venueName}
                  defaultFontSize={15}
                  minFontSize={11}
                  maxFontSize={28}
                  textTheme={state.textTheme}
                  onChangeFont={(font) => onChangeFont('venueName', font)}
                  onChangeColor={(color) => onChangeColor('venueName', color)}
                  onChangeFontSize={(size) =>
                    onChangeFontSize('venueName', size)
                  }
                />
                {state.venueName.trim().length >
                  TEXT_LENGTH_GUIDELINES.venueName && (
                  <p className="text-[11px] text-amber-700">
                    Tên địa điểm khá dài ({state.venueName.trim().length} ký tự).
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="field-venue-address"
                  className="block text-xs font-medium text-stone-600"
                >
                  Địa chỉ
                </label>
                <textarea
                  id="field-venue-address"
                  rows={2}
                  value={state.venueAddress}
                  onChange={(e) =>
                    onChangeState({ venueAddress: e.target.value })
                  }
                  placeholder="Nhập địa chỉ chi tiết..."
                  className="w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
                <FontAndColorControl
                  id="venue-address"
                  label="Địa chỉ"
                  font={state.fonts.venueAddress}
                  color={state.colors.venueAddress}
                  fontSize={state.fontSizes.venueAddress}
                  defaultFontSize={13}
                  minFontSize={10}
                  maxFontSize={24}
                  textTheme={state.textTheme}
                  onChangeFont={(font) => onChangeFont('venueAddress', font)}
                  onChangeColor={(color) =>
                    onChangeColor('venueAddress', color)
                  }
                  onChangeFontSize={(size) =>
                    onChangeFontSize('venueAddress', size)
                  }
                />
                {state.venueAddress.trim().length >
                  TEXT_LENGTH_GUIDELINES.venueAddress && (
                  <p className="text-[11px] text-amber-700">
                    Địa chỉ khá dài ({state.venueAddress.trim().length} ký tự), sẽ tự xuống dòng trong khung thiệp.
                  </p>
                )}
              </div>
            </div>
          </VisibilityFieldCard>
        </div>
      </section>
      )}

      {/* Schedule Tab (Double-Panel Format) */}
      {activeToolTab === 'schedule' && state.format === 'double' && (
        <section aria-labelledby="section-schedule" className="space-y-3">
          <h2
            id="section-schedule"
            className="text-sm font-semibold text-zinc-900"
          >
            Nội dung chương trình (Mặt 2)
          </h2>
          <ScheduleEditor
            items={state.scheduleItems}
            visible={state.visibility.schedulePanel}
            isOverflowing={scheduleOverflow}
            textTheme={state.textTheme}
            headingFont={state.fonts.scheduleHeading}
            bodyFont={state.fonts.scheduleBody}
            headingColor={state.colors.scheduleHeading}
            bodyColor={state.colors.scheduleBody}
            headingFontSize={state.fontSizes.scheduleHeading}
            bodyFontSize={state.fontSizes.scheduleBody}
            onChangeHeadingFont={(font) =>
              onChangeFont('scheduleHeading', font)
            }
            onChangeBodyFont={(font) => onChangeFont('scheduleBody', font)}
            onChangeHeadingColor={(color) =>
              onChangeColor('scheduleHeading', color)
            }
            onChangeBodyColor={(color) => onChangeColor('scheduleBody', color)}
            onChangeHeadingFontSize={(size) =>
              onChangeFontSize('scheduleHeading', size)
            }
            onChangeBodyFontSize={(size) =>
              onChangeFontSize('scheduleBody', size)
            }
            onToggleVisibility={(v) => onChangeVisibility('schedulePanel', v)}
            onChangeItems={(scheduleItems) => onChangeState({ scheduleItems })}
          />
        </section>
      )}

      {/* Export Tab */}
      {activeToolTab === 'export' && (
      <section aria-labelledby="section-export" className="space-y-3">
        <h2
          id="section-export"
          className="text-sm font-semibold text-zinc-900"
        >
          Xuất file PNG
        </h2>
        <div className="rounded-lg border border-zinc-200 bg-white p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-700">
              Độ phân giải xuất ảnh (PNG)
            </span>
            <div className="inline-flex rounded-md border border-stone-200 bg-stone-100 p-0.5">
              <button
                type="button"
                onClick={() => onChangeExportScale(2)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  exportScale === 2
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                2× (Sắc nét)
              </button>
              <button
                type="button"
                onClick={() => onChangeExportScale(3)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  exportScale === 3
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                3× (Siêu nét)
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => onExport('full')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {isExporting
              ? 'Đang xuất ảnh PNG...'
              : state.format === 'double'
                ? 'Xuất thiệp gấp đôi (PNG 2 mặt)'
                : 'Xuất thiệp (PNG)'}
          </button>

          {state.format === 'double' && (
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => onExport('panelA')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Xuất riêng Mặt 1
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => onExport('panelB')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Xuất riêng Mặt 2
              </button>
            </div>
          )}

          {exportError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{exportError}</span>
            </div>
          )}

          {exportSuccess && !exportError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{exportSuccess}</span>
            </div>
          )}
        </div>
      </section>
      )}
    </div>
  );
}
