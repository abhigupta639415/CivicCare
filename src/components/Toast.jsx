import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function Toast({ message, type = "info", onClose }) {
  if (!message) return null;
  const Icon = ICONS[type] || Info;
  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="toast-icon" />
      <span>{message}</span>
      {onClose && (
        <button type="button" className="toast-close" onClick={onClose} aria-label="Dismiss notification">
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
