import { useEffect, useRef, useState } from 'react';
import { Languages } from 'lucide-react';

/**
 * Manages per-item Vietnamese translation reveal state.
 * - When global `showVietnamese` is false (default full-Japanese mode), each item starts hidden
 *   and can be revealed/hidden independently via `toggle()`.
 * - When global `showVietnamese` is true, translations are always shown and per-item toggle buttons hide.
 * - Turning global `showVietnamese` from true -> false cleanly resets local reveals back to full Japanese.
 */
export function useViReveal(globalShowVi: boolean) {
  const [localOpen, setLocalOpen] = useState(false);
  const prevGlobalRef = useRef(globalShowVi);

  useEffect(() => {
    if (prevGlobalRef.current && !globalShowVi) {
      setLocalOpen(false);
    }
    prevGlobalRef.current = globalShowVi;
  }, [globalShowVi]);

  return {
    isShown: globalShowVi || localOpen,
    isLocalOpen: localOpen,
    showButton: !globalShowVi,
    toggle: () => setLocalOpen((prev) => !prev),
  };
}

interface ViToggleButtonProps {
  open: boolean;
  onToggle: () => void;
  label?: string;
  compact?: boolean;
  text?: string;
}

export function ViToggleButton({
  open,
  onToggle,
  label,
  compact = true,
  text,
}: ViToggleButtonProps) {
  const ariaLabel =
    label ?? (open ? 'ベトナム語訳を隠す' : 'ベトナム語訳を表示');

  return (
    <button
      type="button"
      className={`vi-toggle-btn ${open ? 'vi-toggle-btn--active' : ''} ${
        compact ? 'vi-toggle-btn--compact' : ''
      }`}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-expanded={open}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      {!compact && <Languages size={12} />}
      <span>{text ?? '訳'}</span>
    </button>
  );
}
