import type { ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface VisibilityFieldCardProps {
  id: string;
  label: string;
  visible: boolean;
  onToggleVisibility: (visible: boolean) => void;
  orderNumber?: number;
  description?: string;
  children?: ReactNode;
}

export function VisibilityFieldCard({
  id,
  label,
  visible,
  onToggleVisibility,
  orderNumber,
  description,
  children,
}: VisibilityFieldCardProps) {
  return (
    <div
      className={`rounded-xl border transition-colors ${
        visible
          ? 'border-stone-200 bg-white'
          : 'border-dashed border-stone-300 bg-stone-50/80'
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {orderNumber !== undefined && (
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                visible
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-200 text-stone-500'
              }`}
            >
              {orderNumber}
            </span>
          )}
          <div className="min-w-0">
            <label
              htmlFor={id}
              className={`block text-sm font-medium truncate ${
                visible ? 'text-stone-900' : 'text-stone-500'
              }`}
            >
              {label}
            </label>
            {description && (
              <p className="text-xs text-stone-500">{description}</p>
            )}
          </div>
        </div>

        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 select-none">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => onToggleVisibility(e.target.checked)}
            aria-label={`Hiển thị ${label}`}
            className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-700 accent-stone-900 cursor-pointer"
          />
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              visible
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-stone-200/80 text-stone-600'
            }`}
          >
            {visible ? (
              <>
                <Eye className="h-3 w-3" />
                Hiển thị
              </>
            ) : (
              <>
                <EyeOff className="h-3 w-3" />
                Đang ẩn
              </>
            )}
          </span>
        </label>
      </div>

      {children && (
        <div
          className={`border-t px-3.5 py-3 ${
            visible
              ? 'border-stone-100'
              : 'border-stone-200/70 opacity-75'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
