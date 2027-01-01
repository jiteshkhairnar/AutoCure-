import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { FailureItem, RepoSettings } from '../types/autocure';

interface ApproveFixDialogProps {
  failure: FailureItem;
  repoSettings?: RepoSettings;
  onClose: () => void;
  onConfirm: () => void;
}

export function ApproveFixDialog({
  failure,
  repoSettings,
  onClose,
  onConfirm,
}: ApproveFixDialogProps) {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  const handleConfirm = () => {
    setSubmitting(true);
    window.setTimeout(() => {
      onConfirm();
    }, 450);
  };

  const applyMethodLabel =
    repoSettings?.applyMethod === 'workflow'
      ? `Apply directly via configured Git workflow (${repoSettings.branchPrefix}run-${failure.runNumber})`
      : `Create fix branch (${repoSettings?.branchPrefix ?? 'autocure/'}run-${failure.runNumber}) and open pull request`;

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
        aria-labelledby="approve-dialog-title"
        className="w-full max-w-[540px] bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg shadow-lg"
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2
              id="approve-dialog-title"
              className="font-headline text-headline-md font-semibold text-on-surface"
            >
              Approve and apply fix
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-balance">
              Review the details below before allowing AutoCure to apply this patch.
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

        {/* Validation Passed Callout */}
        <div className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-success-container text-on-success-container">
          <CheckCircle2 className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="font-label text-label-md">{failure.validation.summaryLabel}</span>
        </div>

        {/* Read-Only Summary */}
        <dl className="bg-surface-container-low border border-outline-variant rounded p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Repository</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">{failure.fullRepo}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Base branch</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">{failure.branch}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Patch ID</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">
              {failure.patchId ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Affected files</dt>
            <dd className="font-body text-body-sm text-on-surface mt-0.5 tabular-nums">
              {failure.affectedFiles.length}{' '}
              {failure.affectedFiles.length === 1 ? 'file' : 'files'}
              {failure.affectedFiles[0] && (
                <>
                  {' '}
                  (<code className="font-code text-code-sm">{failure.affectedFiles[0].path}</code>)
                </>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-label text-label-sm text-on-surface-variant">
              Selected application method
            </dt>
            <dd className="font-body text-body-sm text-on-surface mt-0.5">{applyMethodLabel}</dd>
          </div>
        </dl>

        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
          Approving this patch authorizes AutoCure to push the fix branch and open a pull request using the repository&rsquo;s configured Git workflow.
        </p>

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
            onClick={handleConfirm}
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition ${
              submitting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {submitting ? 'Applying fix...' : 'Approve and apply'}
          </button>
        </footer>
      </div>
    </div>
  );
}
