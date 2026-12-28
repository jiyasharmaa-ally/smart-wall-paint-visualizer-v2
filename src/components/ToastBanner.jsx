import { CheckCircle2, X } from 'lucide-react';

export function ToastBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
    >
      <div className="flex items-center gap-gutter-sm">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-label text-label-md">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="text-light-on-secondary-container hover:opacity-75"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
