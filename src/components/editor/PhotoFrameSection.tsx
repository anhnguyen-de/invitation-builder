import { useRef, useState } from 'react';
import {
  AlertCircle,
  Copy,
  Frame,
  ImagePlus,
  Layers,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PANEL_HEIGHT,
  PANEL_WIDTH,
  type CardFormat,
  type PhotoFrameItem,
  type PhotoFrameShape,
} from '../../types/invitation';
import { IMAGE_ACCEPT_ATTR, processUploadedImage } from '../../utils/imageUpload';

interface PhotoFrameSectionProps {
  format: CardFormat;
  frames: PhotoFrameItem[];
  selectedFrameId: string | null;
  onSelectFrame: (id: string | null) => void;
  onAddFrame: (frame: PhotoFrameItem) => void;
  onUpdateFrame: (id: string, patch: Partial<PhotoFrameItem>) => void;
  onDuplicateFrame: (id: string) => void;
  onDeleteFrame: (id: string) => void;
  onClearFrames: () => void;
}

const FRAME_SHAPES: {
  id: PhotoFrameShape;
  label: string;
  defaultBorderColor: string;
  defaultBorderWidth: number;
  previewClass: string;
}[] = [
  {
    id: 'circle',
    label: 'Tròn',
    defaultBorderColor: '#ffffff',
    defaultBorderWidth: 6,
    previewClass: 'rounded-full aspect-square w-7 border-2 border-stone-500',
  },
  {
    id: 'arch',
    label: 'Vòm (Arch)',
    defaultBorderColor: '#ffffff',
    defaultBorderWidth: 6,
    previewClass:
      'rounded-t-full rounded-b-[3px] w-6 h-8 border-2 border-stone-500',
  },
  {
    id: 'polaroid',
    label: 'Polaroid',
    defaultBorderColor: '#ffffff',
    defaultBorderWidth: 6,
    previewClass:
      'rounded-[2px] w-6 h-8 border-2 border-stone-500 border-b-[7px]',
  },
  {
    id: 'rounded',
    label: 'Bo góc',
    defaultBorderColor: '#ffffff',
    defaultBorderWidth: 5,
    previewClass: 'rounded-md w-6 h-8 border-2 border-stone-500',
  },
  {
    id: 'double-luxe',
    label: 'Viền đôi',
    defaultBorderColor: '#d4af37',
    defaultBorderWidth: 5,
    previewClass:
      'rounded-[4px] w-6 h-8 border-2 border-amber-600 outline outline-1 outline-offset-1 outline-amber-500/70',
  },
  {
    id: 'heart',
    label: 'Trái tim',
    defaultBorderColor: '#ffffff',
    defaultBorderWidth: 5,
    previewClass: '',
  },
];

const BORDER_COLOR_SWATCHES = [
  { label: 'Trắng', value: '#ffffff' },
  { label: 'Vàng kim', value: '#d4af37' },
  { label: 'Kem ấm', value: '#faf3e0' },
  { label: 'Hồng pastel', value: '#f4a6b8' },
  { label: 'Xanh pastel', value: '#93c5fd' },
  { label: 'Đen', value: '#1c1917' },
];

function createFrameId(): string {
  return `frame-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PhotoFrameSection({
  format,
  frames,
  selectedFrameId,
  onSelectFrame,
  onAddFrame,
  onUpdateFrame,
  onDuplicateFrame,
  onDeleteFrame,
  onClearFrames,
}: PhotoFrameSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const quickUploadInputRef = useRef<HTMLInputElement | null>(null);

  const selectedFrame = frames.find((f) => f.id === selectedFrameId) ?? null;

  const getSpawnPosition = () => {
    const count = frames.length;
    const baseCenterX = format === 'double' ? PANEL_WIDTH / 2 : PANEL_WIDTH / 2;
    const stagger = (count % 4) * 24;
    return {
      x: Math.min(PANEL_WIDTH - 100, baseCenterX + stagger),
      y: Math.min(PANEL_HEIGHT - 140, 250 + stagger),
    };
  };

  const handleAddEmptyFrame = (shapeId: PhotoFrameShape) => {
    setError(null);
    const meta = FRAME_SHAPES.find((s) => s.id === shapeId) ?? FRAME_SHAPES[0];
    const pos = getSpawnPosition();
    onAddFrame({
      id: createFrameId(),
      shape: shapeId,
      label: `Khung ${meta.label}`,
      image: null,
      x: pos.x,
      y: pos.y,
      width: 210,
      rotation: 0,
      borderColor: meta.defaultBorderColor,
      borderWidth: meta.defaultBorderWidth,
      shadow: true,
      photoScale: 1,
      photoOffsetX: 0,
      photoOffsetY: 0,
      caption: '',
      layer: 'front',
    });
  };

  const handleQuickUploadNewFrame = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const uploaded = await processUploadedImage(file);
      const pos = getSpawnPosition();
      const baseName = uploaded.fileName.replace(/\.[^.]+$/, '') || 'Ảnh thật';
      onAddFrame({
        id: createFrameId(),
        shape: 'arch',
        label: baseName,
        image: uploaded,
        x: pos.x,
        y: pos.y,
        width: 210,
        rotation: 0,
        borderColor: '#ffffff',
        borderWidth: 6,
        shadow: true,
        photoScale: 1,
        photoOffsetX: 0,
        photoOffsetY: 0,
        caption: '',
        layer: 'front',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể tải ảnh vào khung.',
      );
    }
  };

  const handleReplacePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedFrame) return;
    setError(null);
    try {
      const uploaded = await processUploadedImage(file);
      onUpdateFrame(selectedFrame.id, { image: uploaded });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể thay ảnh cho khung.',
      );
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3">
      {/* Header + Quick Upload Photo Button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Frame className="h-3.5 w-3.5 text-stone-700" />
          <span className="text-xs font-semibold text-stone-800">
            Thêm khung ảnh ({FRAME_SHAPES.length} kiểu)
          </span>
        </div>
        <button
          type="button"
          onClick={() => quickUploadInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-stone-800 cursor-pointer"
        >
          <ImagePlus className="h-3 w-3" />
          <span>Chọn ảnh ngay</span>
        </button>
        <input
          ref={quickUploadInputRef}
          type="file"
          accept={IMAGE_ACCEPT_ATTR}
          onChange={handleQuickUploadNewFrame}
          className="hidden"
        />
      </div>

      {/* Frame Shape Picker */}
      <div className="grid grid-cols-3 gap-1.5">
        {FRAME_SHAPES.map((shape) => (
          <button
            key={shape.id}
            type="button"
            onClick={() => handleAddEmptyFrame(shape.id)}
            title={`Thêm khung dáng ${shape.label}`}
            className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50/70 px-2 py-2 text-center transition hover:border-stone-400 hover:bg-stone-100 cursor-pointer"
          >
            <div className="flex h-8 items-center justify-center">
              {shape.id === 'heart' ? (
                <svg viewBox="0 0 100 100" className="h-7 w-7">
                  <path
                    d="M50 86 C47 83 12 58 12 34 C12 20 22.5 11 34.5 11 C42 11 47.5 15.5 50 21 C52.5 15.5 58 11 65.5 11 C77.5 11 88 20 88 34 C88 58 53 83 50 86 Z"
                    fill="none"
                    stroke="#78716c"
                    strokeWidth="7"
                  />
                </svg>
              ) : (
                <span className={shape.previewClass} />
              )}
            </div>
            <span className="text-[10px] font-medium text-stone-700">
              {shape.label}
            </span>
          </button>
        ))}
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

      {/* Placed Photo Frames */}
      {frames.length > 0 && (
        <div className="space-y-2.5 border-t border-stone-100 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              Khung ảnh trên thiệp ({frames.length})
            </span>
            <button
              type="button"
              onClick={onClearFrames}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              Xóa tất cả
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {frames.map((frame, idx) => {
              const isSelected = frame.id === selectedFrameId;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => onSelectFrame(isSelected ? null : frame.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400'
                  }`}
                >
                  {frame.image ? (
                    <img
                      src={frame.image.dataUrl}
                      alt=""
                      className="h-4 w-4 shrink-0 rounded-xs object-cover"
                    />
                  ) : (
                    <Frame className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  )}
                  <span className="max-w-[115px] truncate">
                    {idx + 1}. {frame.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Frame Inspector */}
          {selectedFrame ? (
            <div className="space-y-2.5 rounded-lg border border-stone-200 bg-stone-50/70 p-2.5">
              {/* Upload / Replace Photo Bar */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => replaceInputRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {selectedFrame.image ? 'Đổi ảnh trong khung' : 'Tải ảnh thật vào khung'}
                  </span>
                </button>
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT_ATTR}
                  onChange={handleReplacePhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => onDuplicateFrame(selectedFrame.id)}
                  title="Nhân đôi khung"
                  className="rounded-md border border-stone-300 bg-white p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteFrame(selectedFrame.id)}
                  title="Xóa khung"
                  className="rounded-md border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Switch Frame Shape */}
              <div className="space-y-1">
                <span className="block text-[11px] text-stone-600">Dáng khung</span>
                <div className="grid grid-cols-3 gap-1">
                  {FRAME_SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        onUpdateFrame(selectedFrame.id, { shape: s.id })
                      }
                      className={`rounded px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                        selectedFrame.shape === s.id
                          ? 'bg-stone-900 text-white'
                          : 'border border-stone-200 bg-white text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Polaroid Caption */}
              {selectedFrame.shape === 'polaroid' && (
                <div className="space-y-1">
                  <label
                    htmlFor="frame-polaroid-caption"
                    className="block text-[11px] text-stone-600"
                  >
                    Chú thích dưới khung Polaroid (tuỳ chọn)
                  </label>
                  <input
                    id="frame-polaroid-caption"
                    type="text"
                    value={selectedFrame.caption}
                    onChange={(e) =>
                      onUpdateFrame(selectedFrame.id, {
                        caption: e.target.value,
                      })
                    }
                    placeholder="VD: Happy Birthday 2026"
                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-800 focus:border-stone-900 focus:outline-none"
                  />
                </div>
              )}

              {/* Frame Size & Rotation */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-600">
                    <label htmlFor="frame-width">Kích thước</label>
                    <span className="font-semibold text-stone-800 tabular-nums">
                      {selectedFrame.width}px
                    </span>
                  </div>
                  <input
                    id="frame-width"
                    type="range"
                    min={84}
                    max={460}
                    step={4}
                    value={selectedFrame.width}
                    onChange={(e) =>
                      onUpdateFrame(selectedFrame.id, {
                        width: Number(e.target.value),
                      })
                    }
                    className="h-1.5 w-full accent-stone-900 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-600">
                    <label htmlFor="frame-rotation">Xoay khung</label>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-stone-800 tabular-nums">
                        {selectedFrame.rotation}°
                      </span>
                      {selectedFrame.rotation !== 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateFrame(selectedFrame.id, { rotation: 0 })
                          }
                          className="rounded border border-stone-200 bg-white px-1 py-0.5 text-[9px] text-stone-600 hover:bg-stone-100 cursor-pointer"
                        >
                          0°
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    id="frame-rotation"
                    type="range"
                    min={-45}
                    max={45}
                    step={1}
                    value={selectedFrame.rotation}
                    onChange={(e) =>
                      onUpdateFrame(selectedFrame.id, {
                        rotation: Number(e.target.value),
                      })
                    }
                    className="h-1.5 w-full accent-stone-900 cursor-pointer"
                  />
                </div>
              </div>

              {/* Inner Photo Zoom & Pan */}
              {selectedFrame.image && (
                <div className="space-y-2 border-t border-stone-200/80 pt-2">
                  <div className="flex items-center justify-between text-[11px] font-medium text-stone-700">
                    <span>Căn ảnh bên trong khung</span>
                    {(selectedFrame.photoScale !== 1 ||
                      selectedFrame.photoOffsetX !== 0 ||
                      selectedFrame.photoOffsetY !== 0) && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFrame(selectedFrame.id, {
                            photoScale: 1,
                            photoOffsetX: 0,
                            photoOffsetY: 0,
                          })
                        }
                        className="inline-flex items-center gap-0.5 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] text-stone-600 hover:bg-stone-100 cursor-pointer"
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        Mặc định
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-stone-600">
                      <label htmlFor="frame-photo-scale">Phóng to ảnh</label>
                      <span className="font-semibold text-stone-800 tabular-nums">
                        {Math.round(selectedFrame.photoScale * 100)}%
                      </span>
                    </div>
                    <input
                      id="frame-photo-scale"
                      type="range"
                      min={100}
                      max={250}
                      step={5}
                      value={Math.round(selectedFrame.photoScale * 100)}
                      onChange={(e) =>
                        onUpdateFrame(selectedFrame.id, {
                          photoScale: Number(e.target.value) / 100,
                        })
                      }
                      className="h-1.5 w-full accent-stone-900 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-stone-600">
                        <label htmlFor="frame-photo-x">Dịch ngang</label>
                        <span className="tabular-nums text-stone-700">
                          {selectedFrame.photoOffsetX}%
                        </span>
                      </div>
                      <input
                        id="frame-photo-x"
                        type="range"
                        min={-50}
                        max={50}
                        step={2}
                        value={selectedFrame.photoOffsetX}
                        onChange={(e) =>
                          onUpdateFrame(selectedFrame.id, {
                            photoOffsetX: Number(e.target.value),
                          })
                        }
                        className="h-1.5 w-full accent-stone-900 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-stone-600">
                        <label htmlFor="frame-photo-y">Dịch dọc</label>
                        <span className="tabular-nums text-stone-700">
                          {selectedFrame.photoOffsetY}%
                        </span>
                      </div>
                      <input
                        id="frame-photo-y"
                        type="range"
                        min={-50}
                        max={50}
                        step={2}
                        value={selectedFrame.photoOffsetY}
                        onChange={(e) =>
                          onUpdateFrame(selectedFrame.id, {
                            photoOffsetY: Number(e.target.value),
                          })
                        }
                        className="h-1.5 w-full accent-stone-900 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Border Color, Width, Shadow & Layer */}
              <div className="space-y-2 border-t border-stone-200/80 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-600">
                    {selectedFrame.shape === 'polaroid'
                      ? 'Màu nền khung'
                      : 'Màu viền'}
                  </span>
                  <div className="flex items-center gap-1">
                    {BORDER_COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.value}
                        type="button"
                        title={swatch.label}
                        onClick={() =>
                          onUpdateFrame(selectedFrame.id, {
                            borderColor: swatch.value,
                          })
                        }
                        className={`h-5 w-5 rounded-full border cursor-pointer ${
                          selectedFrame.borderColor.toLowerCase() ===
                          swatch.value.toLowerCase()
                            ? 'ring-2 ring-stone-900 ring-offset-1 border-stone-400'
                            : 'border-stone-300'
                        }`}
                        style={{ backgroundColor: swatch.value }}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label="Chọn màu viền tùy chỉnh"
                      value={selectedFrame.borderColor}
                      onChange={(e) =>
                        onUpdateFrame(selectedFrame.id, {
                          borderColor: e.target.value,
                        })
                      }
                      className="h-5 w-6 cursor-pointer rounded border border-stone-300 bg-white p-0"
                    />
                  </div>
                </div>

                {selectedFrame.shape !== 'polaroid' && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-stone-600">
                      <label htmlFor="frame-border-width">Độ dày viền</label>
                      <span className="font-semibold text-stone-800 tabular-nums">
                        {selectedFrame.borderWidth} px
                      </span>
                    </div>
                    <input
                      id="frame-border-width"
                      type="range"
                      min={0}
                      max={16}
                      step={1}
                      value={selectedFrame.borderWidth}
                      onChange={(e) =>
                        onUpdateFrame(selectedFrame.id, {
                          borderWidth: Number(e.target.value),
                        })
                      }
                      className="h-1.5 w-full accent-stone-900 cursor-pointer"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedFrame.shadow}
                      onChange={(e) =>
                        onUpdateFrame(selectedFrame.id, {
                          shadow: e.target.checked,
                        })
                      }
                      className="h-3.5 w-3.5 rounded accent-stone-900"
                    />
                    <span>Đổ bóng mềm</span>
                  </label>

                  <div className="inline-flex items-center gap-1">
                    <Layers className="h-3 w-3 text-stone-500" />
                    <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFrame(selectedFrame.id, { layer: 'back' })
                        }
                        className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                          selectedFrame.layer === 'back'
                            ? 'bg-stone-900 text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Dưới chữ
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFrame(selectedFrame.id, { layer: 'front' })
                        }
                        className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                          selectedFrame.layer === 'front'
                            ? 'bg-stone-900 text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Trên chữ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-stone-500">
              Nhấn vào khung ảnh trên thiệp (hoặc danh sách trên) để thay ảnh, đổi dáng khung, zoom/căn mặt hoặc chỉnh viền.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
