import React, { useEffect } from "react";
import { X } from "lucide-react";
import "./M3BottomNav.css";

interface M3BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: number;
}

/**
 * Material Design 3 Modal Bottom Sheet (mobile < 768px)
 * Gracefully renders as a standard centered dialog on desktop (>= 768px).
 */
export const M3BottomSheet: React.FC<M3BottomSheetProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 540,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="m3-sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="m3-sheet-container"
        style={{ maxWidth: window.innerWidth >= 768 ? maxWidth : undefined }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m3-sheet-drag-handle-wrap">
          <div className="m3-sheet-drag-handle" />
        </div>

        {title && (
          <div className="m3-sheet-header">
            <h3 className="m3-sheet-title">{title}</h3>
            <button
              type="button"
              className="m3-sheet-close-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="m3-sheet-body">{children}</div>
      </div>
    </div>
  );
};
