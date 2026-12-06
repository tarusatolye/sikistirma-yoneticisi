import React, { useEffect } from "react";
import { X } from "lucide-react";
import { Anahtar, Dugme, SimgeDugmesi } from "./ayarlar";

interface ModalProps {
  title: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  /** Kapat düğmesinin erişilebilir adı (verilmezse başlık). */
  closeLabel?: string;
  width?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

// Shared dialog frame: same perde, header and colours as the download manager's settings window.
export const Modal: React.FC<ModalProps> = ({ title, icon, onClose, closeLabel, width = "max-w-lg", children, footer }) => {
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
        className={`bg-panel border border-bdr-2 rounded-tok-lg w-full ${width} max-h-full flex flex-col shadow-tok-lg overflow-hidden text-fg text-fs-sm font-sans`}
      >
        <div className="h-10 shrink-0 px-4 bg-surface border-b border-bdr-2 flex items-center justify-between select-none">
          <div className="flex items-center space-x-2 min-w-0">
            {icon && <span className="text-muted shrink-0">{icon}</span>}
            <span className="font-medium text-fg truncate">{title}</span>
          </div>
          {onClose && (
            <SimgeDugmesi simge={X} etiket={closeLabel ?? title} onClick={onClose} />
          )}
        </div>
        <div className="p-5 flex-1 min-h-0 overflow-y-auto">{children}</div>
        {footer && (
          <div className="shrink-0 flex items-center justify-end space-x-2 px-5 py-3 border-t border-bdr-2 bg-panel">{footer}</div>
        )}
      </div>
    </div>
  );
};

type ButtonKind = "primary" | "secondary" | "danger";

const KIND_CLASSES = { primary: "birincil", secondary: "ikincil", danger: "tehlike" } as const;

export const Button: React.FC<Omit<React.ComponentProps<typeof Dugme>, "gorunum"> & { kind?: ButtonKind }> = ({ kind = "secondary", ...props }) => (
  <Dugme gorunum={KIND_CLASSES[kind]} {...props} />
);

export const inputClass =
  "w-full bg-base border border-bdr-2 rounded-tok-sm px-3 py-1.5 text-fs-sm text-fg placeholder-muted focus:outline-none focus:border-accent transition-colors disabled:opacity-40";

export const Checkbox: React.FC<{ checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string }> = ({
  checked,
  disabled,
  onChange,
  label,
}) => (
  <div className={`flex items-center space-x-2 ${disabled ? "opacity-40" : ""}`}>
    <Anahtar acik={checked && !disabled} devreDisi={disabled} onDegis={onChange} etiket={label} />
    <span>{label}</span>
  </div>
);
