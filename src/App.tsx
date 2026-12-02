import { useCallback, useEffect, useRef, useState } from 'react';
import { Cake, Download, Loader2, Mail, RotateCcw } from 'lucide-react';
import type {
  ActivePageTab,
  BlockOffset,
  ExportScale,
  FieldColors,
  FieldFonts,
  FieldFontSizes,
  InvitationState,
  MovableBlockKey,
  VisibilityState,
} from './types/invitation';
import type { FontOptionId } from './config/fonts';
import {
  DEFAULT_BLOCK_OFFSETS,
  INITIAL_INVITATION_STATE,
} from './types/invitation';
import { COMPANY_LOGO_PRESETS, loadPresetLogo } from './config/companyLogos';
import { preloadInvitationFonts } from './config/fonts';
import { EditorPanel, type ExportTarget } from './components/editor/EditorPanel';
import { PreviewStage } from './components/preview/PreviewStage';
import {
  InvitationArtwork,
  getArtworkDimensions,
  type ArtworkRenderTarget,
} from './components/preview/InvitationArtwork';
import { buildExportFileName, exportElementToPng } from './utils/exportPng';

export function App() {
  const [activeTab, setActiveTab] = useState<ActivePageTab>('invitation');
  const [state, setState] = useState<InvitationState>(INITIAL_INVITATION_STATE);
  const [scheduleOverflow, setScheduleOverflow] = useState(false);
  const [exportScale, setExportScale] = useState<ExportScale>(2);
  const [exportTarget, setExportTarget] = useState<ArtworkRenderTarget>('full');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);

  const loadDefaultPresetLogo = useCallback(async () => {
    const defaultPreset = COMPANY_LOGO_PRESETS[0];
    if (!defaultPreset) return;
    try {
      const loaded = await loadPresetLogo(defaultPreset);
      setState((prev) =>
        prev.companyLogo ? prev : { ...prev, companyLogo: loaded },
      );
    } catch {
      // Non-fatal if logo cannot be preloaded
    }
  }, []);

  useEffect(() => {
    void preloadInvitationFonts();
    void loadDefaultPresetLogo();
  }, [loadDefaultPresetLogo]);

  const handleChangeState = useCallback((patch: Partial<InvitationState>) => {
    setState((prev) => ({ ...prev, ...patch }));
    setExportSuccess(null);
    setExportError(null);
  }, []);

  const handleChangeVisibility = useCallback(
    <K extends keyof VisibilityState>(key: K, value: boolean) => {
      setState((prev) => ({
        ...prev,
        visibility: {
          ...prev.visibility,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [],
  );

  const handleChangeFont = useCallback(
    <K extends keyof FieldFonts>(key: K, value: FontOptionId) => {
      setState((prev) => ({
        ...prev,
        fonts: {
          ...prev.fonts,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [],
  );

  const handleChangeColor = useCallback(
    <K extends keyof FieldColors>(key: K, value: string) => {
      setState((prev) => ({
        ...prev,
        colors: {
          ...prev.colors,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [],
  );

  const handleChangeFontSize = useCallback(
    <K extends keyof FieldFontSizes>(key: K, value: number | null) => {
      setState((prev) => ({
        ...prev,
        fontSizes: {
          ...prev.fontSizes,
          [key]: value,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [],
  );

  const handleChangeBlockOffset = useCallback(
    (key: MovableBlockKey, offset: BlockOffset) => {
      setState((prev) => ({
        ...prev,
        offsets: {
          ...prev.offsets,
          [key]: offset,
        },
      }));
      setExportSuccess(null);
      setExportError(null);
    },
    [],
  );

  const handleResetPositions = useCallback(() => {
    setState((prev) => ({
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
  }, []);

  const handleReset = useCallback(() => {
    setState(INITIAL_INVITATION_STATE);
    setScheduleOverflow(false);
    setExportError(null);
    setExportSuccess(null);
    void loadDefaultPresetLogo();
  }, [loadDefaultPresetLogo]);

  const handleExport = useCallback(
    async (target: ExportTarget) => {
      setIsExporting(true);
      setExportError(null);
      setExportSuccess(null);
      setExportTarget(target);

      // Wait two animation frames so offscreen export surface re-renders with target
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

        const fileName = buildExportFileName(suffix, state.programTitleText);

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
    [state, exportScale],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f2ee] text-stone-900 overflow-x-clip">
      {/* Top Studio Header with Navigation Tabs */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-stone-900 sm:text-lg">
                Trình tạo thiệp
              </h1>
              <p className="hidden text-[11px] text-stone-500 md:block">
                Thiết kế &amp; xuất ảnh PNG sắc nét
              </p>
            </div>

            <nav
              aria-label="Loại thiệp"
              className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-100 p-1"
            >
              <button
                type="button"
                onClick={() => setActiveTab('invitation')}
                aria-current={activeTab === 'invitation' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'invitation'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Thiệp mời</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('birthday')}
                aria-current={activeTab === 'birthday' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'birthday'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Cake className="h-3.5 w-3.5" />
                <span>Thiệp sinh nhật</span>
              </button>
            </nav>
          </div>

          {activeTab === 'invitation' && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 cursor-pointer"
                title="Đặt lại toàn bộ biểu mẫu"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Đặt lại</span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExport('full')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
              >
                {isExporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>Xuất thiệp</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {activeTab === 'birthday' ? (
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-xs space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-700">
              <Cake className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-stone-900">
                Thiệp sinh nhật
              </h2>
              <p className="text-sm text-stone-500">
                Khu vực thiết kế Thiệp sinh nhật đã sẵn sàng trên thanh điều hướng. Gửi yêu cầu bố cục &amp; nội dung mẫu để kích hoạt trình chỉnh sửa cho mục này.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('invitation')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              Quay lại Thiệp mời
            </button>
          </div>
        </main>
      ) : (
        /* Main Two-Area Workspace (Desktop: Editor left + Sticky Preview right; Mobile: Preview top + Editor below) */
        <main className="flex flex-1 flex-col-reverse lg:flex-row">
        {/* Editor Area */}
        <aside className="w-full shrink-0 border-t border-stone-200 bg-[#f7f5f1] px-4 pt-5 lg:w-[440px] lg:border-t-0 lg:border-r lg:px-5 xl:w-[472px]">
          <EditorPanel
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
          />
        </aside>

        {/* Live Preview Area (Sticky on both desktop and mobile so it always follows scroll) */}
        <section
          aria-label="Xem trước thiệp mời"
          className="sticky top-[57px] z-20 flex-1 min-w-0 border-b border-stone-200/80 bg-[#ebe7e0] shadow-xs lg:top-[61px] lg:z-10 lg:h-[calc(100vh-61px)] lg:self-start lg:border-b-0 lg:shadow-none"
        >
          <PreviewStage
            state={state}
            exportScale={exportScale}
            scheduleOverflow={scheduleOverflow}
            onScheduleOverflowChange={setScheduleOverflow}
            onChangeBlockOffset={handleChangeBlockOffset}
          />
        </section>
      </main>
      )}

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
  );
}

export default App;
