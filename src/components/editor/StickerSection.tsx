import { useRef, useState } from 'react';
import {
  AlertCircle,
  Copy,
  FlipHorizontal2,
  Layers,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BIRTHDAY_DECORATIVE_ASSETS,
  DECORATIVE_ASSET_CATEGORIES,
  loadDecorativeAssetDataUrl,
  type DecorativeAssetCategory,
  type DecorativeAssetPreset,
} from '../../config/decorativeAssets';
import {
  PANEL_HEIGHT,
  PANEL_WIDTH,
  type CardFormat,
  type StickerItem,
} from '../../types/invitation';
import { processUploadedImage } from '../../utils/imageUpload';

interface StickerSectionProps {
  format: CardFormat;
  stickers: StickerItem[];
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onAddSticker: (sticker: StickerItem) => void;
  onUpdateSticker: (id: string, patch: Partial<StickerItem>) => void;
  onDuplicateSticker: (id: string) => void;
  onDeleteSticker: (id: string) => void;
  onClearStickers: () => void;
}

function createStickerId(): string {
  return `sticker-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StickerSection({
  format,
  stickers,
  selectedStickerId,
  onSelectSticker,
  onAddSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
  onClearStickers,
}: StickerSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<DecorativeAssetCategory>('all');
  const [loadingAssetId, setLoadingAssetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const visibleAssets =
    activeCategory === 'all'
      ? BIRTHDAY_DECORATIVE_ASSETS
      : BIRTHDAY_DECORATIVE_ASSETS.filter((a) => a.category === activeCategory);

  const selectedSticker =
    stickers.find((s) => s.id === selectedStickerId) ?? null;

  const getNextSpawnPosition = (assetId: string) => {
    const count = stickers.length;
    const baseCenterX = format === 'double' ? PANEL_WIDTH / 2 : PANEL_WIDTH / 2;
    const staggerX = ((count % 3) - 1) * 44;
    const staggerY = ((Math.floor(count / 3) % 3) - 1) * 44;

    if (assetId === 'bunting-garland') {
      return { x: baseCenterX, y: 95 };
    }
    return {
      x: Math.max(80, Math.min(PANEL_WIDTH - 80, baseCenterX + staggerX)),
      y: Math.max(120, Math.min(PANEL_HEIGHT - 120, 220 + staggerY)),
    };
  };

  const handleAddPreset = async (preset: DecorativeAssetPreset) => {
    setError(null);
    setLoadingAssetId(preset.id);
    try {
      const dataUrl = await loadDecorativeAssetDataUrl(preset.src);
      const pos = getNextSpawnPosition(preset.id);
      const next: StickerItem = {
        id: createStickerId(),
        assetId: preset.id,
        label: preset.label,
        src: dataUrl,
        x: pos.x,
        y: pos.y,
        width: preset.defaultWidth,
        rotation: 0,
        opacity: 1,
        flipX: false,
        layer: preset.defaultLayer,
      };
      onAddSticker(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể thêm asset trang trí.',
      );
    } finally {
      setLoadingAssetId(null);
    }
  };

  const handleUploadCustomSticker = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const uploaded = await processUploadedImage(file);
      const pos = getNextSpawnPosition('custom');
      const label = uploaded.fileName.replace(/\.[^.]+$/, '') || 'Sticker riêng';
      onAddSticker({
        id: createStickerId(),
        assetId: 'custom',
        label,
        src: uploaded.dataUrl,
        x: pos.x,
        y: pos.y,
        width: 160,
        rotation: 0,
        opacity: 1,
        flipX: false,
        layer: 'front',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải sticker riêng lên.',
      );
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3">
      {/* Header + Upload Custom */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-xs font-semibold text-stone-800">
            Kho asset sinh nhật ({BIRTHDAY_DECORATIVE_ASSETS.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => uploadInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-stone-50 px-2 py-1 text-[11px] font-medium text-stone-700 transition hover:bg-stone-100 cursor-pointer"
        >
          <Upload className="h-3 w-3" />
          <span>Tải ảnh riêng</span>
        </button>
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/png,image/webp,image/svg+xml,image/jpeg"
          onChange={handleUploadCustomSticker}
          className="hidden"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1">
        {DECORATIVE_ASSET_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Asset Picker Grid */}
      <div className="grid max-h-[220px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
        {visibleAssets.map((asset) => {
          const isLoading = loadingAssetId === asset.id;
          return (
            <button
              key={asset.id}
              type="button"
              disabled={loadingAssetId !== null}
              onClick={() => void handleAddPreset(asset)}
              title={`Nhấn để thêm "${asset.label}" lên thiệp`}
              className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white text-left transition hover:border-stone-400 hover:shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <div
                className={`relative flex aspect-square w-full items-center justify-center p-2 ${
                  asset.darkPreviewBg
                    ? 'bg-stone-900'
                    : 'bg-[radial-gradient(#e7e5e4_1px,transparent_1px)] [background-size:8px_8px] bg-stone-50'
                }`}
              >
                <img
                  src={asset.src}
                  alt={asset.label}
                  className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                />
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                    <Loader2 className="h-4 w-4 animate-spin text-stone-900" />
                  </div>
                )}
              </div>
              <div className="border-t border-stone-100 px-1.5 py-1">
                <p className="truncate text-center text-[10px] font-medium text-stone-700">
                  {asset.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-1.5 rounded-md bg-red-50 px-2.5 py-2 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Placed Stickers List */}
      {stickers.length > 0 && (
        <div className="space-y-2.5 border-t border-stone-100 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              Đang đặt trên thiệp ({stickers.length})
            </span>
            <button
              type="button"
              onClick={onClearStickers}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              Xóa tất cả
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {stickers.map((s, idx) => {
              const isSelected = s.id === selectedStickerId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSticker(isSelected ? null : s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400'
                  }`}
                >
                  <img
                    src={s.src}
                    alt=""
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                  <span className="max-w-[110px] truncate">
                    {idx + 1}. {s.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Sticker Fine-Tune Inspector */}
          {selectedSticker ? (
            <div className="space-y-2.5 rounded-lg border border-stone-200 bg-stone-50/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-stone-800">
                  Chỉnh: {selectedSticker.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSticker(selectedSticker.id, {
                        flipX: !selectedSticker.flipX,
                      })
                    }
                    title="Lật ngang"
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      selectedSticker.flipX
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3 w-3" />
                    Lật
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSticker(selectedSticker.id)}
                    title="Nhân đôi"
                    className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-700 transition hover:bg-stone-100 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    Nhân đôi
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSticker(selectedSticker.id)}
                    title="Xóa"
                    className="inline-flex items-center gap-1 rounded border border-rose-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Layer Toggle */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-stone-600">
                  <Layers className="h-3 w-3" />
                  Lớp hiển thị
                </span>
                <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSticker(selectedSticker.id, { layer: 'back' })
                    }
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                      selectedSticker.layer === 'back'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Dưới chữ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSticker(selectedSticker.id, { layer: 'front' })
                    }
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                      selectedSticker.layer === 'front'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Trên chữ
                  </button>
                </div>
              </div>

              {/* Size Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-600">
                  <label htmlFor="sticker-size">Kích thước</label>
                  <span className="font-semibold text-stone-800 tabular-nums">
                    {selectedSticker.width} px
                  </span>
                </div>
                <input
                  id="sticker-size"
                  type="range"
                  min={40}
                  max={480}
                  step={4}
                  value={selectedSticker.width}
                  onChange={(e) =>
                    onUpdateSticker(selectedSticker.id, {
                      width: Number(e.target.value),
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>

              {/* Rotation Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-600">
                  <label htmlFor="sticker-rotation">Góc xoay</label>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-stone-800 tabular-nums">
                      {selectedSticker.rotation}°
                    </span>
                    {selectedSticker.rotation !== 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSticker(selectedSticker.id, { rotation: 0 })
                        }
                        className="inline-flex items-center gap-0.5 rounded border border-stone-200 bg-white px-1 py-0.5 text-[10px] text-stone-600 hover:bg-stone-100 cursor-pointer"
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        0°
                      </button>
                    )}
                  </div>
                </div>
                <input
                  id="sticker-rotation"
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={selectedSticker.rotation}
                  onChange={(e) =>
                    onUpdateSticker(selectedSticker.id, {
                      rotation: Number(e.target.value),
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>

              {/* Opacity Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-600">
                  <label htmlFor="sticker-opacity">Độ mờ (Opacity)</label>
                  <span className="font-semibold text-stone-800 tabular-nums">
                    {Math.round(selectedSticker.opacity * 100)}%
                  </span>
                </div>
                <input
                  id="sticker-opacity"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={Math.round(selectedSticker.opacity * 100)}
                  onChange={(e) =>
                    onUpdateSticker(selectedSticker.id, {
                      opacity: Number(e.target.value) / 100,
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-stone-500">
              Nhấn vào sticker trên thiệp (hoặc danh sách trên) để phóng to, xoay, lật hoặc đổi lớp Dưới/Trên chữ.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
