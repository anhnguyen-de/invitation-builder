import { useState, type ReactNode } from 'react';
import { ChevronRight, Eye, EyeOff } from 'lucide-react';

interface VisibilityFieldCardProps {
  id: string;
  label: string;
  visible: boolean;
  onToggleVisibility: (visible: boolean) => void;
  orderNumber?: number;
  description?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

export function VisibilityFieldCard({
  id,
  label,
  visible,
  onToggleVisibility,
  description,
  defaultOpen = false,
  children,
}: VisibilityFieldCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={`border-b border-zinc-200/80 last:border-b-0 transition-colors ${
        visible ? 'bg-white' : 'bg-zinc-50/70'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer group"
        >
          <ChevronRight
            className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:text-zinc-700 ${
              isOpen ? 'rotate-90 text-zinc-700' : ''
            }`}
          />
          <div className="min-w-0 flex-1">
            <span
              className={`block truncate text-[13px] font-medium ${
                visible
                  ? 'text-zinc-900'
                  : 'text-zinc-400 line-through decoration-zinc-300'
              }`}
            >
              {label}
            </span>
            {description && !isOpen && (
              <span className="block truncate text-[11px] text-zinc-400">
                {description}
              </span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleVisibility(!visible)}
          aria-label={visible ? `Ẩn ${label}` : `Hiển thị ${label}`}
          aria-pressed={visible}
          title={visible ? 'Đang hiển thị (nhấn để ẩn)' : 'Đang ẩn (nhấn để hiện)'}
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition cursor-pointer ${
            visible
              ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
              : 'bg-zinc-100 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700'
          }`}
        >
          {visible ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {isOpen && children && (
        <div
          id={`${id}-panel`}
          className={`px-3 pb-3.5 pt-1 ${visible ? '' : 'opacity-60'}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
