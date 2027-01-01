import { useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import type { FailureItem } from '../types/autocure';

interface RejectFixDialogProps {
  failure: FailureItem;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function RejectFixDialog({ failure, onClose, onConfirm }: RejectFixDialogProps) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  const handleSubmit = () => {
    setSubmitting(true);
    setConfirmed(true);
    window.setTimeout(() => {
      onConfirm(reason.trim());
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-dialog-title"
        className="w-full max-w-[540px] bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg shadow-lg"
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2
              id="reject-dialog-title"
              className="font-headline text-headline-md font-semibold text-on-surface"
            >
              Reject proposed fix
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Are you sure you want to reject this generated patch?
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container-low ac-transition shrink-0"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        {/* Patch Summary */}
        <dl className="bg-surface-container-low border border-outline-variant rounded p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Repository</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5 break-all">
              {failure.fullRepo}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Failure run</dt>
            <dd className="font-body text-body-sm text-on-surface mt-0.5 tabular-nums">
              Run #{failure.runNumber}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Patch ID</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">
              {failure.patchId ?? '—'}
            </dd>
          </div>
          <div className="sm:col-span-3">
            <dt className="font-label text-label-sm text-on-surface-variant">
              Proposed fix summary
            </dt>
            <dd className="font-body text-body-sm text-on-surface mt-0.5">
              {failure.patchSummary}
            </dd>
          </div>
        </dl>

        {/* Optional Rejection Reason */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="reject-reason"
              className="font-label text-label-md text-on-surface"
            >
              Reason for rejection (optional)
            </label>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {reason.length} / 500
            </span>
          </div>
          <textarea
            id="reject-reason"
            rows={3}
            maxLength={500}
            disabled={submitting}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this fix is not suitable..."
            className="w-full rounded font-body text-body-md p-2.5"
          />
        </div>

        {confirmed && (
          <div className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-surface-container-low border border-outline-variant text-on-surface">
            <Info className="w-[18px] h-[18px] text-on-surface-variant shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-body text-body-sm">
              Fix rejected. No repository code was changed and status is now Rejected.
            </span>
          </div>
        )}

        <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-lg hover:opacity-90 ac-transition ${
              submitting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {submitting ? 'Rejecting...' : 'Reject fix'}
          </button>
        </footer>
      </div>
    </div>
  );
}
