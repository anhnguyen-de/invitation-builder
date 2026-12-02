import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import type {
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
  const [state, setState] = useState<InvitationState>(INITIAL_INVITATION_STATE);
  const [scheduleOverflow, setScheduleOverflow] = useState(false);
  const [exportScale, setExportScale] = useState<ExportScale>(2);
  const [exportTarget, setExportTarget] = useState<ArtworkRenderTarget>('full');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void preloadInvitationFonts();
  }, []);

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
  }, []);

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
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-stone-900 sm:text-lg">
              Trình tạo thiệp mời doanh nghiệp
            </h1>
            <p className="hidden text-xs text-stone-500 sm:block">
              Chỉnh sửa trực tiếp, bật/tắt linh hoạt từng thông tin và xuất ảnh PNG sắc nét
            </p>
          </div>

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
        </div>
      </header>

      {/* Main Two-Area Workspace (Desktop: Editor left + Sticky Preview right; Mobile: Preview top + Editor below) */}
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
