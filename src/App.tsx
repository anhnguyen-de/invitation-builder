import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Cake,
  Download,
  FileText,
  Frame,
  Image as ImageIcon,
  ListOrdered,
  Loader2,
  Mail,
  RotateCcw,
  Sparkles,
  Type,
} from 'lucide-react';
import type {
  ActivePageTab,
  BlockOffset,
  ExportScale,
  FieldColors,
  FieldFonts,
  FieldFontSizes,
  InvitationState,
  MovableBlockKey,
  PhotoFrameItem,
  StickerItem,
  VisibilityState,
} from './types/invitation';
import type { FontOptionId } from './config/fonts';
import {
  DEFAULT_BLOCK_OFFSETS,
  INITIAL_BIRTHDAY_STATE,
  INITIAL_INVITATION_STATE,
} from './types/invitation';
import { COMPANY_LOGO_PRESETS, loadPresetLogo } from './config/companyLogos';
import { preloadInvitationFonts } from './config/fonts';
import { LocalFontsProvider } from './context/LocalFontsContext';
import { embedUsedLocalFonts } from './utils/localFonts';
import { embedUsedGoogleFonts } from './utils/googleFonts';
import {
  EditorPanel,
  type EditorToolTab,
  type ExportTarget,
} from './components/editor/EditorPanel';
import { PreviewStage } from './components/preview/PreviewStage';
import {
  InvitationArtwork,
  getArtworkDimensions,
  type ArtworkRenderTarget,
} from './components/preview/InvitationArtwork';
import { buildExportFileName, exportElementToPng } from './utils/exportPng';

export function App() {
  const [activeTab, setActiveTab] = useState<ActivePageTab>('invitation');
  const [activeToolTab, setActiveToolTab] =
    useState<EditorToolTab>('background');
  const [invitationState, setInvitationState] = useState<InvitationState>(
    INITIAL_INVITATION_STATE,
  );
  const [birthdayState, setBirthdayState] = useState<InvitationState>(
    INITIAL_BIRTHDAY_STATE,
  );

  const [scheduleOverflow, setScheduleOverflow] = useState(false);
  const [exportScale, setExportScale] = useState<ExportScale>(2);
  const [exportTarget, setExportTarget] = useState<ArtworkRenderTarget>('full');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(
    null,
  );
  const [selectedPhotoFrameId, setSelectedPhotoFrameId] = useState<
    string | null
  >(null);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);

  const state = activeTab === 'birthday' ? birthdayState : invitationState;

  const updateActiveState = useCallback(
    (updater: (prev: InvitationState) => InvitationState) => {
      if (activeTab === 'birthday') {
        setBirthdayState(updater);
      } else {
        setInvitationState(updater);
      }
    },
    [activeTab],
  );

  const loadDefaultPresetLogo = useCallback(async (targetTab?: ActivePageTab) => {
    const defaultPreset = COMPANY_LOGO_PRESETS[0];
    if (!defaultPreset) return;
    try {
      const loaded = await loadPresetLogo(defaultPreset);
      if (!targetTab || targetTab === 'invitation') {
        setInvitationState((prev) =>
          prev.companyLogo ? prev : { ...prev, companyLogo: loaded },
        );
      }
      if (!targetTab || targetTab === 'birthday') {
        setBirthdayState((prev) =>
          prev.companyLogo ? prev : { ...prev, companyLogo: loaded },
        );
      }
    } catch {
      // Non-fatal if logo cannot be preloaded
    }
  }, []);

  useEffect(() => {
    void preloadInvitationFonts();
    void loadDefaultPresetLogo();
  }, [loadDefaultPresetLogo]);

  const handleSwitchTab = useCallback((nextTab: ActivePageTab) => {
    setActiveTab(nextTab);
    setSelectedStickerId(null);
    setSelectedPhotoFrameId(null);
    setScheduleOverflow(false);
    setExportError(null);
    setExportSuccess(null);
  }, []);

  const handleChangeState = useCallback(
    (patch: Partial<InvitationState>) => {
      updateActiveState((prev) => ({ ...prev, ...patch }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleChangeVisibility = useCallback(
    <K extends keyof VisibilityState>(key: K, value: boolean) => {
      updateActiveState((prev) => ({
        ...prev,
        visibility: {
          ...prev.visibility,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleChangeFont = useCallback(
    <K extends keyof FieldFonts>(key: K, value: FontOptionId) => {
      updateActiveState((prev) => ({
        ...prev,
        fonts: {
          ...prev.fonts,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleChangeColor = useCallback(
    <K extends keyof FieldColors>(key: K, value: string) => {
      updateActiveState((prev) => ({
        ...prev,
        colors: {
          ...prev.colors,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleChangeFontSize = useCallback(
    <K extends keyof FieldFontSizes>(key: K, value: number | null) => {
      updateActiveState((prev) => ({
        ...prev,
        fontSizes: {
          ...prev.fontSizes,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleChangeBlockOffset = useCallback(
    (key: MovableBlockKey, offset: BlockOffset) => {
      updateActiveState((prev) => ({
        ...prev,
        offsets: {
          ...prev.offsets,
          [key]: offset,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleResetPositions = useCallback(() => {
    updateActiveState((prev) => ({
      ...prev,
      contentAlign: 'center',
      contentOffset: { x: 0, y: 0 },
      offsets: {
        ministryName: { ...DEFAULT_BLOCK_OFFSETS.ministryName },
        companyName: { ...DEFAULT_BLOCK_OFFSETS.companyName },
        departmentName: { ...DEFAULT_BLOCK_OFFSETS.departmentName },
        companyLogo: { ...DEFAULT_BLOCK_OFFSETS.companyLogo },
        invitationLine: { ...DEFAULT_BLOCK_OFFSETS.invitationLine },
        attendeeName: { ...DEFAULT_BLOCK_OFFSETS.attendeeName },
        attendLine: { ...DEFAULT_BLOCK_OFFSETS.attendLine },
        programTitle: { ...DEFAULT_BLOCK_OFFSETS.programTitle },
        dateTime: { ...DEFAULT_BLOCK_OFFSETS.dateTime },
        venue: { ...DEFAULT_BLOCK_OFFSETS.venue },
        schedulePanel: { ...DEFAULT_BLOCK_OFFSETS.schedulePanel },
      },
    }));
    setExportSuccess(null);
    setExportError(null);
  }, [updateActiveState]);

  const handleReset = useCallback(() => {
    if (activeTab === 'birthday') {
      setBirthdayState(INITIAL_BIRTHDAY_STATE);
    } else {
      setInvitationState(INITIAL_INVITATION_STATE);
    }
    setSelectedStickerId(null);
    setSelectedPhotoFrameId(null);
    setScheduleOverflow(false);
    setExportError(null);
    setExportSuccess(null);
    void loadDefaultPresetLogo(activeTab);
  }, [activeTab, loadDefaultPresetLogo]);

  const handleSelectSticker = useCallback((id: string | null) => {
    setSelectedStickerId(id);
    if (id !== null) {
      setSelectedPhotoFrameId(null);
      setActiveToolTab('stickers');
    }
  }, []);

  const handleSelectPhotoFrame = useCallback((id: string | null) => {
    setSelectedPhotoFrameId(id);
    if (id !== null) {
      setSelectedStickerId(null);
      setActiveToolTab('frames');
    }
  }, []);

  const handleAddSticker = useCallback(
    (sticker: StickerItem) => {
      updateActiveState((prev) => ({
        ...prev,
        stickers: [...prev.stickers, sticker],
      }));
      setSelectedStickerId(sticker.id);
      setSelectedPhotoFrameId(null);
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleUpdateSticker = useCallback(
    (id: string, patch: Partial<StickerItem>) => {
      updateActiveState((prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) =>
          s.id === id ? { ...s, ...patch } : s,
        ),
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleDuplicateSticker = useCallback(
    (id: string) => {
      const nextId = `sticker-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      updateActiveState((prev) => {
        const target = prev.stickers.find((s) => s.id === id);
        if (!target) return prev;
        const copy: StickerItem = {
          ...target,
          id: nextId,
          x: target.x + 28,
          y: target.y + 28,
        };
        return {
          ...prev,
          stickers: [...prev.stickers, copy],
        };
      });
      setSelectedStickerId(nextId);
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleDeleteSticker = useCallback(
    (id: string) => {
      updateActiveState((prev) => ({
        ...prev,
        stickers: prev.stickers.filter((s) => s.id !== id),
      }));
      setSelectedStickerId((prev) => (prev === id ? null : prev));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleClearStickers = useCallback(() => {
    updateActiveState((prev) => ({
      ...prev,
      stickers: [],
    }));
    setSelectedStickerId(null);
    setExportSuccess(null);
    setExportError(null);
  }, [updateActiveState]);

  const handleAddPhotoFrame = useCallback(
    (frame: PhotoFrameItem) => {
      updateActiveState((prev) => ({
        ...prev,
        photoFrames: [...prev.photoFrames, frame],
      }));
      setSelectedPhotoFrameId(frame.id);
      setSelectedStickerId(null);
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleUpdatePhotoFrame = useCallback(
    (id: string, patch: Partial<PhotoFrameItem>) => {
      updateActiveState((prev) => ({
        ...prev,
        photoFrames: prev.photoFrames.map((f) =>
          f.id === id ? { ...f, ...patch } : f,
        ),
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleDuplicatePhotoFrame = useCallback(
    (id: string) => {
      const nextId = `frame-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      updateActiveState((prev) => {
        const target = prev.photoFrames.find((f) => f.id === id);
        if (!target) return prev;
        const copy: PhotoFrameItem = {
          ...target,
          id: nextId,
          x: target.x + 28,
          y: target.y + 28,
        };
        return {
          ...prev,
          photoFrames: [...prev.photoFrames, copy],
        };
      });
      setSelectedPhotoFrameId(nextId);
      setSelectedStickerId(null);
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleDeletePhotoFrame = useCallback(
    (id: string) => {
      updateActiveState((prev) => ({
        ...prev,
        photoFrames: prev.photoFrames.filter((f) => f.id !== id),
      }));
      setSelectedPhotoFrameId((prev) => (prev === id ? null : prev));
      setExportSuccess(null);
      setExportError(null);
    },
    [updateActiveState],
  );

  const handleClearPhotoFrames = useCallback(() => {
    updateActiveState((prev) => ({
      ...prev,
      photoFrames: [],
    }));
    setSelectedPhotoFrameId(null);
    setExportSuccess(null);
    setExportError(null);
  }, [updateActiveState]);

  const handleExport = useCallback(
    async (target: ExportTarget) => {
      setIsExporting(true);
      setExportError(null);
      setExportSuccess(null);
      setExportTarget(target);

      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );

      try {
        const element = exportContainerRef.current;
        if (!element) {
          throw new Error('Không tìm thấy vùng dựng ảnh để xuất.');
        }

        const { width, height } = getArtworkDimensions(state, target);
        const suffix =
          target === 'panelA'
            ? 'mat-1-thong-tin'
            : target === 'panelB'
              ? 'mat-2-chuong-trinh'
              : state.format === 'double'
                ? 'thiep-gap-doi'
                : 'thiep-don';

        const defaultPrefix =
          activeTab === 'birthday' ? 'thiep-sinh-nhat' : 'thiep-moi';

        const fileName = buildExportFileName(
          suffix,
          state.programTitleText,
          defaultPrefix,
        );

        await Promise.all([
          embedUsedLocalFonts(Object.values(state.fonts)),
          embedUsedGoogleFonts(Object.values(state.fonts)),
        ]);

        await exportElementToPng({
          element,
          width,
          height,
          scale: exportScale,
          fileName,
        });

        setExportSuccess(
          `Đã xuất ảnh PNG thành công (${width * exportScale} × ${height * exportScale} px).`,
        );
      } catch (err) {
        setExportError(
          err instanceof Error
            ? err.message
            : 'Đã xảy ra lỗi khi xuất ảnh PNG. Vui lòng thử lại.',
        );
      } finally {
        setIsExporting(false);
      }
    },
    [state, exportScale, activeTab],
  );

  const toolTabs: {
    id: EditorToolTab;
    label: string;
    Icon: typeof ImageIcon;
    badge?: number;
  }[] = [
    { id: 'background', label: 'Nền', Icon: ImageIcon },
    { id: 'content', label: 'Nội dung', Icon: Type },
    {
      id: 'frames',
      label: 'Khung ảnh',
      Icon: Frame,
      badge: state.photoFrames.length || undefined,
    },
    {
      id: 'stickers',
      label: 'Sticker',
      Icon: Sparkles,
      badge: state.stickers.length || undefined,
    },
    ...(state.format === 'double'
      ? [{ id: 'schedule' as const, label: 'Lịch trình', Icon: ListOrdered }]
      : []),
    { id: 'export', label: 'Xuất ảnh', Icon: Download },
  ];

  const effectiveToolTab: EditorToolTab =
    activeToolTab === 'schedule' && state.format !== 'double'
      ? 'content'
      : activeToolTab;

  return (
    <LocalFontsProvider>
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[#f3f4f6] text-zinc-900 overflow-x-clip">
      {/* Slim Studio Topbar */}
      <header className="sticky top-0 z-30 h-[52px] shrink-0 border-b border-zinc-200 bg-white">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-4">
          {/* Left: Minimal Brand + Document Type */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-white text-xs font-bold tracking-tight">
                TS
              </span>
              <span className="hidden text-sm font-semibold tracking-tight text-zinc-900 sm:inline">
                Thiệp Studio
              </span>
            </div>

            <span className="hidden h-4 w-px bg-zinc-200 sm:block" />

            <nav
              aria-label="Loại thiệp"
              className="inline-flex items-center rounded-md bg-zinc-100 p-0.5"
            >
              <button
                type="button"
                onClick={() => handleSwitchTab('invitation')}
                aria-current={activeTab === 'invitation' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTab === 'invitation'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Thiệp mời</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab('birthday')}
                aria-current={activeTab === 'birthday' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTab === 'birthday'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Cake className="h-3.5 w-3.5" />
                <span>Sinh nhật</span>
              </button>
            </nav>
          </div>

          {/* Center: Direct Card Format Switcher */}
          <div
            role="group"
            aria-label="Định dạng thiệp"
            className="hidden md:inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 p-0.5"
          >
            <button
              type="button"
              onClick={() => handleChangeState({ format: 'single' })}
              aria-pressed={state.format === 'single'}
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                state.format === 'single'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Thiệp đơn</span>
            </button>
            <button
              type="button"
              onClick={() => handleChangeState({ format: 'double' })}
              aria-pressed={state.format === 'double'}
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                state.format === 'double'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Gấp đôi</span>
            </button>
          </div>

          {/* Right: Reset & Primary Export */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
              title="Đặt lại toàn bộ biểu mẫu"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExport('full')}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Xuất PNG</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace: Left Tool Rail + Inspector Drawer + Canvas */}
      <main className="flex flex-1 min-h-0 flex-col-reverse lg:flex-row">
        {/* Left Tool Rail + Inspector */}
        <aside className="flex w-full shrink-0 flex-col border-t border-zinc-200 bg-white lg:w-[436px] lg:flex-row lg:border-t-0 lg:border-r xl:w-[456px]">
          {/* Tool Rail (Horizontal on mobile, Vertical 68px rail on desktop) */}
          <nav
            aria-label="Công cụ thiết kế"
            className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-zinc-200 bg-zinc-50/80 px-2 py-1.5 lg:w-[68px] lg:flex-col lg:overflow-x-visible lg:border-r lg:border-b-0 lg:px-1.5 lg:py-2.5"
          >
            {toolTabs.map(({ id, label, Icon, badge }) => {
              const isActive = effectiveToolTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveToolTab(id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative flex shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-[10px] font-medium transition cursor-pointer lg:w-full lg:px-1 ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="leading-none whitespace-nowrap">{label}</span>
                  {badge !== undefined && (
                    <span
                      className={`absolute top-1 right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-blue-500 text-white'
                          : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Focused Inspector Drawer */}
          <div className="studio-scroll flex-1 min-w-0 overflow-y-auto px-3.5 pt-3.5 lg:h-full">
            {/* Mobile-only compact format switcher */}
            <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 md:hidden">
              <span className="text-[11px] font-medium text-zinc-600">
                Kiểu thiệp
              </span>
              <div className="inline-flex rounded-md bg-white p-0.5 ring-1 ring-zinc-200">
                <button
                  type="button"
                  onClick={() => handleChangeState({ format: 'single' })}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                    state.format === 'single'
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600'
                  }`}
                >
                  Đơn
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeState({ format: 'double' })}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                    state.format === 'double'
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600'
                  }`}
                >
                  Gấp đôi
                </button>
              </div>
            </div>

            <EditorPanel
              activeToolTab={effectiveToolTab}
              state={state}
              onChangeState={handleChangeState}
              onChangeVisibility={handleChangeVisibility}
              onChangeFont={handleChangeFont}
              onChangeColor={handleChangeColor}
              onChangeFontSize={handleChangeFontSize}
              onResetPositions={handleResetPositions}
              scheduleOverflow={scheduleOverflow}
              exportScale={exportScale}
              onChangeExportScale={setExportScale}
              isExporting={isExporting}
              exportError={exportError}
              exportSuccess={exportSuccess}
              onExport={handleExport}
              selectedStickerId={selectedStickerId}
              onSelectSticker={handleSelectSticker}
              onAddSticker={handleAddSticker}
              onUpdateSticker={handleUpdateSticker}
              onDuplicateSticker={handleDuplicateSticker}
              onDeleteSticker={handleDeleteSticker}
              onClearStickers={handleClearStickers}
              selectedPhotoFrameId={selectedPhotoFrameId}
              onSelectPhotoFrame={handleSelectPhotoFrame}
              onAddPhotoFrame={handleAddPhotoFrame}
              onUpdatePhotoFrame={handleUpdatePhotoFrame}
              onDuplicatePhotoFrame={handleDuplicatePhotoFrame}
              onDeletePhotoFrame={handleDeletePhotoFrame}
              onClearPhotoFrames={handleClearPhotoFrames}
            />
          </div>
        </aside>

        {/* Live Studio Canvas */}
        <section
          aria-label={
            activeTab === 'birthday'
              ? 'Xem trước thiệp sinh nhật'
              : 'Xem trước thiệp mời'
          }
          className="sticky top-[52px] z-20 flex-1 min-w-0 border-b border-zinc-200 lg:static lg:z-auto lg:h-full lg:border-b-0"
        >
          <PreviewStage
            state={state}
            exportScale={exportScale}
            scheduleOverflow={scheduleOverflow}
            onScheduleOverflowChange={setScheduleOverflow}
            onChangeBlockOffset={handleChangeBlockOffset}
            selectedStickerId={selectedStickerId}
            onSelectSticker={handleSelectSticker}
            onUpdateSticker={handleUpdateSticker}
            onDuplicateSticker={handleDuplicateSticker}
            onDeleteSticker={handleDeleteSticker}
            selectedPhotoFrameId={selectedPhotoFrameId}
            onSelectPhotoFrame={handleSelectPhotoFrame}
            onUpdatePhotoFrame={handleUpdatePhotoFrame}
            onDuplicatePhotoFrame={handleDuplicatePhotoFrame}
            onDeletePhotoFrame={handleDeletePhotoFrame}
          />
        </section>
      </main>

      {/* Dedicated Offscreen Unscaled Export Surface (Zero preview-only chrome) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <div ref={exportContainerRef}>
          <InvitationArtwork
            state={state}
            mode="export"
            renderTarget={exportTarget}
          />
        </div>
      </div>
    </div>
    </LocalFontsProvider>
  );
}

export default App;
