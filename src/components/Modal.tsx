import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  width?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

// Shared dialog frame: same perde, header and colours as the download manager's settings window.
export const Modal: React.FC<ModalProps> = ({ title, icon, onClose, width = "max-w-lg", children, footer }) => {
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 modal-perde backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true" aria-label={title}
        className={`bg-[var(--card)] border border-[var(--bdr-2)] rounded-xl w-full ${width} max-h-full flex flex-col shadow-2xl overflow-hidden text-[var(--text)] text-fs-sm font-sans`}
      >
        <div className="h-10 shrink-0 px-4 bg-[var(--surface)] border-b border-[var(--bdr-2)] flex items-center justify-between select-none">
          <div className="flex items-center space-x-2 min-w-0">
            {icon && <span className="text-[var(--muted)] shrink-0">{icon}</span>}
            <span className="font-medium text-[var(--text)] truncate">{title}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-[var(--muted)] hover:text-[var(--text)] p-1 rounded hover:bg-[var(--ovl-4)] transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="p-5 flex-1 min-h-0 overflow-y-auto">{children}</div>
        {footer && (
          <div className="shrink-0 flex items-center justify-end space-x-2 px-5 py-3 border-t border-[var(--bdr-2)] bg-[var(--card)]">{footer}</div>
        )}
      </div>
    </div>
  );
};

type ButtonKind = "primary" | "secondary" | "danger";

const KIND_CLASSES: Record<ButtonKind, string> = {
  primary: "is-birincil",
  secondary: "is-ikincil",
  danger: "is-tehlike",
};

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: ButtonKind }> = ({
  kind = "secondary",
  className = "",
  ...props
}) => (
  <button
    type="button"
    {...props}
    className={`tarus-ayar-dugme ${KIND_CLASSES[kind]} ${className}`}
  />
);

export const inputClass =
  "w-full bg-[var(--bg)] border border-[var(--bdr-2)] rounded-md px-3 py-1.5 text-fs-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-40";

export const Checkbox: React.FC<{ checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string }> = ({
  checked,
  disabled,
  onChange,
  label,
}) => (
  <label className={`flex items-center space-x-2 ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}>
    <input
      type="checkbox"
      checked={checked && !disabled}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="accent-[var(--accent)] w-4 h-4"
    />
    <span>{label}</span>
  </label>
);
