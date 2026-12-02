import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import type { ScheduleItem, TextTheme } from '../../types/invitation';
import { FIXED_SCHEDULE_HEADING } from '../../types/invitation';
import type { FontOptionId } from '../../config/fonts';
import { parseTime24 } from '../../utils/dateTime';
import { TEXT_LENGTH_GUIDELINES } from '../../utils/typography';
import { VisibilityFieldCard } from './VisibilityFieldCard';
import { FontAndColorControl } from './FontAndColorControl';

interface ScheduleEditorProps {
  items: ScheduleItem[];
  visible: boolean;
  isOverflowing: boolean;
  textTheme: TextTheme;
  headingFont: FontOptionId;
  bodyFont: FontOptionId;
  headingColor: string;
  bodyColor: string;
  headingFontSize: number | null;
  bodyFontSize: number | null;
  onChangeHeadingFont: (font: FontOptionId) => void;
  onChangeBodyFont: (font: FontOptionId) => void;
  onChangeHeadingColor: (color: string) => void;
  onChangeBodyColor: (color: string) => void;
  onChangeHeadingFontSize: (size: number | null) => void;
  onChangeBodyFontSize: (size: number | null) => void;
  onToggleVisibility: (visible: boolean) => void;
  onChangeItems: (items: ScheduleItem[]) => void;
}

function createScheduleItem(): ScheduleItem {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return { id, time: '', activity: '' };
}

export function ScheduleEditor({
  items,
  visible,
  isOverflowing,
  textTheme,
  headingFont,
  bodyFont,
  headingColor,
  bodyColor,
  headingFontSize,
  bodyFontSize,
  onChangeHeadingFont,
  onChangeBodyFont,
  onChangeHeadingColor,
  onChangeBodyColor,
  onChangeHeadingFontSize,
  onChangeBodyFontSize,
  onToggleVisibility,
  onChangeItems,
}: ScheduleEditorProps) {
  const handleAdd = () => {
    onChangeItems([...items, createScheduleItem()]);
  };

  const handleUpdate = (id: string, patch: Partial<ScheduleItem>) => {
    onChangeItems(
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const handleRemove = (id: string) => {
    onChangeItems(items.filter((item) => item.id !== id));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeItems(next);
  };

  return (
    <VisibilityFieldCard
      id="schedule-panel-visibility"
      label={FIXED_SCHEDULE_HEADING}
      description="Hiển thị trên Mặt 2 của thiệp gấp đôi"
      visible={visible}
      onToggleVisibility={onToggleVisibility}
    >
      <div className="space-y-3">
        <div className="space-y-2">
          <FontAndColorControl
            id="schedule-heading"
            label="Tiêu đề Mặt 2"
            font={headingFont}
            color={headingColor}
            fontSize={headingFontSize}
            defaultFontSize={24}
            minFontSize={16}
            maxFontSize={36}
            textTheme={textTheme}
            onChangeFont={onChangeHeadingFont}
            onChangeColor={onChangeHeadingColor}
            onChangeFontSize={onChangeHeadingFontSize}
          />
          <FontAndColorControl
            id="schedule-body"
            label="Nội dung lịch trình"
            font={bodyFont}
            color={bodyColor}
            fontSize={bodyFontSize}
            defaultFontSize={items.length >= 9 ? 13 : 14}
            minFontSize={10}
            maxFontSize={22}
            textTheme={textTheme}
            onChangeFont={onChangeBodyFont}
            onChangeColor={onChangeBodyColor}
            onChangeFontSize={onChangeBodyFontSize}
          />
        </div>

        {isOverflowing && visible && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                Nội dung lịch trình đang vượt quá chiều cao khung Mặt 2
              </p>
              <p className="mt-0.5 text-amber-800">
                Nội dung sẽ không bị cắt ngầm, nhưng có thể tràn khung khi xuất ảnh.
                Gợi ý: rút gọn mô tả hoạt động hoặc gộp bớt khung giờ.
              </p>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-stone-200 bg-stone-50 px-3 py-4 text-center text-xs text-stone-500">
            Chưa có khung giờ nào. Nhấn &ldquo;Thêm khung giờ&rdquo; để tạo lịch trình chương trình.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item, index) => {
              const hasInvalidTime =
                item.time.trim().length > 0 && parseTime24(item.time) === null;
              const isLongActivity =
                item.activity.trim().length >
                TEXT_LENGTH_GUIDELINES.scheduleActivity;

              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-stone-200 bg-stone-50/70 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                      Mục {index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(index, -1)}
                        disabled={index === 0}
                        title="Chuyển lên"
                        aria-label={`Chuyển mục ${index + 1} lên`}
                        className="rounded p-1 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, 1)}
                        disabled={index === items.length - 1}
                        title="Chuyển xuống"
                        aria-label={`Chuyển mục ${index + 1} xuống`}
                        className="rounded p-1 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        title="Xóa khung giờ"
                        aria-label={`Xóa mục ${index + 1}`}
                        className="rounded p-1 text-red-500 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[112px_1fr]">
                    <div>
                      <label
                        htmlFor={`schedule-time-${item.id}`}
                        className="mb-1 block text-[11px] font-medium text-stone-600"
                      >
                        Giờ (24h)
                      </label>
                      <input
                        id={`schedule-time-${item.id}`}
                        type="time"
                        value={item.time}
                        onChange={(e) =>
                          handleUpdate(item.id, { time: e.target.value })
                        }
                        className="w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-900 tabular-nums focus:border-stone-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`schedule-activity-${item.id}`}
                        className="mb-1 block text-[11px] font-medium text-stone-600"
                      >
                        Hoạt động
                      </label>
                      <textarea
                        id={`schedule-activity-${item.id}`}
                        rows={2}
                        value={item.activity}
                        onChange={(e) =>
                          handleUpdate(item.id, { activity: e.target.value })
                        }
                        placeholder="Nhập nội dung hoạt động..."
                        className="w-full resize-y rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {hasInvalidTime && (
                    <p className="text-[11px] text-red-600">
                      Giờ không hợp lệ. Vui lòng nhập theo định dạng 24 giờ (HH:mm).
                    </p>
                  )}
                  {isLongActivity && (
                    <p className="text-[11px] text-amber-700">
                      Mô tả khá dài ({item.activity.trim().length} ký tự), có thể chiếm nhiều dòng trên thiệp.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 transition hover:bg-stone-100 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm khung giờ
        </button>
      </div>
    </VisibilityFieldCard>
  );
}
