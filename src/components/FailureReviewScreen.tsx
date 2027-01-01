import { Fragment, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  ShieldCheck,
  UnfoldVertical,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { ApproveFixDialog } from './ApproveFixDialog';
import { RejectFixDialog } from './RejectFixDialog';
import type { FailureItem, RepoSettings } from '../types/autocure';

interface FailureReviewScreenProps {
  failure: FailureItem;
  repoSettings?: RepoSettings;
  onApprove: (failureId: string) => void;
  onReject: (failureId: string, reason: string) => void;
  onBackToFailures: () => void;
}

const STAGES = ['Logs', 'Diagnosis', 'Fix', 'Validation', 'Review', 'Apply', 'Verify'];

export function FailureReviewScreen({
  failure,
  repoSettings,
  onApprove,
  onReject,
  onBackToFailures,
}: FailureReviewScreenProps) {
  const [logSearch, setLogSearch] = useState('');
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [copiedDiff, setCopiedDiff] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const visibleLogLines = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return failure.logLines;
    return failure.logLines.filter((l) => l.text.toLowerCase().includes(q));
  }, [failure.logLines, logSearch]);

  const totalAdds = failure.affectedFiles.reduce((acc, f) => acc + f.additions, 0);
  const totalDels = failure.affectedFiles.reduce((acc, f) => acc + f.deletions, 0);
  const canReview = failure.status === 'Awaiting review';

  const handleCopyDiff = async () => {
    const text = failure.diffLines
      .map((l) => {
        const prefix = l.type === 'added' ? '+' : l.type === 'removed' ? '-' : ' ';
        return `${prefix} ${l.content}`;
      })
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    setCopiedDiff(true);
    window.setTimeout(() => setCopiedDiff(false), 1800);
  };

  const renderStageCircle = (idx: number) => {
    const isCompleted =
      failure.status === 'Recovered' ||
      failure.status === 'Still failing' ||
      idx < failure.stageIndex;
    const isCurrent =
      failure.status !== 'Recovered' &&
      failure.status !== 'Still failing' &&
      idx === failure.stageIndex;

    if (isCompleted) {
      return (
        <span className="w-6 h-6 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
        </span>
      );
    }

    if (isCurrent) {
      return (
        <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm tabular-nums shrink-0">
          {idx + 1}
        </span>
      );
    }

    return (
      <span className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-label text-label-sm tabular-nums shrink-0">
        {idx + 1}
      </span>
    );
  };

  const renderConnectorClass = (idx: number) => {
    if (failure.status === 'Recovered' || idx < failure.stageIndex - 1) {
      return 'bg-success';
    }
    if (idx === failure.stageIndex - 1) {
      return failure.status === 'Rejected' ? 'bg-outline-variant' : 'bg-primary';
    }
    return 'bg-outline-variant';
  };

  return (
    <>
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {/* Failure Header */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <StatusBadge status={failure.status} />
                <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface">
                  {failure.category}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Detected {failure.detectedAgo} · {failure.detectedAt}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg font-semibold text-on-surface tabular-nums">
                {failure.fullRepo} · Run #{failure.runNumber}
              </h1>
              <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-1 text-on-surface-variant">
                <span className="font-body text-body-sm">
                  Workflow: <strong className="font-medium text-on-surface">{failure.workflow}</strong>
                </span>
                <span className="font-body text-body-sm">
                  Branch: <code className="font-code text-code-sm text-on-surface">{failure.branch}</code>
                </span>
                <span className="font-body text-body-sm">
                  Job &amp; Step: <strong className="font-medium text-on-surface">{failure.jobStep}</strong>
                </span>
              </div>
            </div>

            <a
              href={failure.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low ac-transition shrink-0 whitespace-nowrap"
            >
              <span>View on GitHub</span>
              <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          {/* Horizontal 7-Stage Progress Tracker */}
          <div aria-label="Processing stages" className="pt-gutter-md border-t border-outline-variant overflow-x-auto">
            <ol className="flex items-center justify-between min-w-[640px] gap-2">
              {STAGES.map((stage, idx) => {
                const isCurrent =
                  failure.status !== 'Recovered' &&
                  failure.status !== 'Still failing' &&
                  idx === failure.stageIndex;
                const isPast =
                  failure.status === 'Recovered' ||
                  failure.status === 'Still failing' ||
                  idx < failure.stageIndex;
                return (
                  <Fragment key={stage}>
                    <li className="flex items-center gap-2 whitespace-nowrap">
                      {renderStageCircle(idx)}
                      <span
                        className={`font-label text-label-md ${
                          isCurrent
                            ? 'font-semibold text-primary'
                            : isPast
                              ? 'text-on-surface'
                              : 'text-on-surface-variant'
                        }`}
                      >
                        {stage}
                      </span>
                    </li>
                    {idx < STAGES.length - 1 && (
                      <li className={`flex-1 h-px ${renderConnectorClass(idx)}`} aria-hidden="true" />
                    )}
                  </Fragment>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Two-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Main Column (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* 1. Root Cause Analysis */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-lg font-semibold text-on-surface">
                  1. Root cause analysis
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-surface-container-low font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  {failure.category}
                </span>
              </div>
              <p className="font-body text-body-lg text-on-surface font-medium">
                {failure.rootCauseTitle}{' '}
                {failure.rootCauseInlineCode && (
                  <code className="font-code text-code-md bg-surface-container-low px-1 rounded">
                    {failure.rootCauseInlineCode}
                  </code>
                )}{' '}
                {failure.rootCauseSuffix}
              </p>
              <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
                {failure.rootCauseDetail}
              </p>
            </section>

            {/* 2. Error Log Excerpt */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col">
              <div className="p-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-lg font-semibold text-on-surface">
                  2. Error log excerpt
                </h2>
                <div className="flex items-center gap-gutter-sm">
                  <input
                    type="search"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Search logs..."
                    aria-label="Search logs"
                    className="rounded font-body text-body-sm py-1 px-2.5 w-44"
                  />
                  <button
                    type="button"
                    onClick={() => setLogsExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container-low font-label text-label-sm ac-transition whitespace-nowrap"
                  >
                    <UnfoldVertical className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{logsExpanded ? 'Collapse' : 'Expand'}</span>
                  </button>
                </div>
              </div>
              <pre
                className={`p-gutter-md bg-surface-container-low font-code text-code-sm text-on-surface overflow-x-auto leading-relaxed ${
                  logsExpanded ? 'max-h-none' : 'max-h-64'
                }`}
              >
                <code>
                  {visibleLogLines.length === 0 ? (
                    <span className="text-on-surface-variant">No log lines match &ldquo;{logSearch}&rdquo;.</span>
                  ) : (
                    visibleLogLines.map((line) => (
                      <span
                        key={line.number}
                        className={
                          line.isError
                            ? 'bg-error-container text-on-error-container block px-2 -mx-2 rounded-sm'
                            : 'block'
                        }
                      >
                        <span className={line.isError ? 'opacity-80 tabular-nums' : 'text-on-surface-variant tabular-nums'}>
                          {line.number}
                        </span>
                        {'  '}
                        {line.text}
                      </span>
                    ))
                  )}
                </code>
              </pre>
            </section>

            {/* 3. Similar Past Failures (Collapsed by default) */}
            <details className="bg-surface-container-lowest border border-outline-variant rounded-md group">
              <summary className="p-gutter-md cursor-pointer flex items-center justify-between gap-gutter-sm list-none hover:bg-surface-container-low ac-transition">
                <div className="flex items-center gap-gutter-sm">
                  <ChevronDown
                    className="w-[18px] h-[18px] text-on-surface-variant transition-transform duration-150 group-open:rotate-180 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h2 className="font-headline text-title-lg font-semibold text-on-surface">
                    3. Similar past failures
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container font-label text-label-sm text-on-surface-variant tabular-nums">
                    {failure.similarFailures.length}{' '}
                    {failure.similarFailures.length === 1 ? 'match' : 'matches'}
                  </span>
                </div>
                <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
                  Click to expand
                </span>
              </summary>
              <div className="px-gutter-md pb-gutter-md pt-3 border-t border-outline-variant flex flex-col gap-gutter-sm">
                {failure.similarFailures.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    No similar historical failures found in this repository.
                  </p>
                ) : (
                  failure.similarFailures.map((match) => (
                    <div key={`${match.runLabel}-${match.date}`} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-title-md font-semibold text-on-surface tabular-nums">
                          {match.runLabel} · {match.date}
                        </span>
                        <StatusBadge status={match.outcome} compact />
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {match.summary}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </details>

            {/* 4. Proposed Fix (Unified Diff) */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col">
              <div className="p-gutter-md border-b border-outline-variant flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-title-lg font-semibold text-on-surface">
                    4. Proposed fix
                  </h2>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-code text-code-sm text-on-surface-variant tabular-nums">
                      {failure.patchId
                        ? `${failure.patchId} · ${failure.affectedFiles.length} ${
                            failure.affectedFiles.length === 1 ? 'file' : 'files'
                          }`
                        : 'No patch'}
                    </span>
                    {failure.diffLines.length > 0 && (
                      <button
                        type="button"
                        onClick={handleCopyDiff}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container-low font-label text-label-sm ac-transition"
                      >
                        {copiedDiff ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-success" strokeWidth={2} aria-hidden="true" />
                            <span className="text-success">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {failure.patchSummary}
                </p>
              </div>

              {failure.diffLines.length > 0 ? (
                <>
                  <div className="px-gutter-md py-2 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-code text-code-sm text-on-surface truncate">
                      {failure.affectedFiles[0]?.path}
                    </span>
                    <span className="font-code text-code-sm text-on-surface-variant tabular-nums shrink-0">
                      +{totalAdds} −{totalDels}
                    </span>
                  </div>
                  <pre className="p-gutter-md bg-surface-container-lowest font-code text-code-sm text-on-surface overflow-x-auto leading-relaxed">
                    <code>
                      {failure.diffLines.map((line, i) => {
                        if (line.type === 'removed') {
                          return (
                            <span
                              key={`rem-${i}`}
                              className="bg-error-container text-on-error-container block px-2 -mx-2"
                            >
                              − {line.lineNumber}   {line.content}
                            </span>
                          );
                        }
                        if (line.type === 'added') {
                          return (
                            <span
                              key={`add-${i}`}
                              className="bg-success-container text-on-success-container block px-2 -mx-2"
                            >
                              + {line.lineNumber}   {line.content}
                            </span>
                          );
                        }
                        return (
                          <span key={`ctx-${i}`} className="text-on-surface-variant block">
                            {'  '}
                            {line.lineNumber}   {line.content}
                          </span>
                        );
                      })}
                    </code>
                  </pre>
                </>
              ) : (
                <div className="p-gutter-md bg-surface-container-low font-body text-body-sm text-on-surface-variant">
                  No automated code diff is available for this failure state.
                </div>
              )}
            </section>

            {/* 5. Validation Details */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-lg font-semibold text-on-surface">
                  5. Validation details
                </h2>
                {failure.validation.status === 'passed' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-success-container text-on-success-container font-label text-label-md tabular-nums">
                    <CheckCircle2 className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                    <span>Passed · {failure.validation.duration}</span>
                  </span>
                )}
                {failure.validation.status === 'failed' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-error-container text-on-error-container font-label text-label-md tabular-nums">
                    <AlertCircle className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                    <span>Failed · {failure.validation.duration}</span>
                  </span>
                )}
                {failure.validation.status === 'pending' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-md">
                    <span>{failure.validation.duration}</span>
                  </span>
                )}
                {failure.validation.status === 'skipped' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-md">
                    <span>Skipped</span>
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  Commands executed in Docker sandbox ({failure.validation.dockerImage})
                </span>
                <code className="font-code text-code-sm bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 text-on-surface">
                  {failure.validation.command}
                </code>
              </div>

              <pre className="p-gutter-md rounded bg-surface-container-low border border-outline-variant font-code text-code-sm text-on-surface overflow-x-auto">
                <code>{failure.validation.output}</code>
              </pre>

              <p className="font-body text-body-sm text-on-surface-variant">
                {failure.validation.note}
              </p>
            </section>
          </div>

          {/* Right Side Panel (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
            {/* Validation Summary */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <h3 className="font-body text-title-md font-semibold text-on-surface">
                Validation result
              </h3>
              <div className="flex items-center justify-between gap-2">
                {failure.validation.status === 'passed' ? (
                  <span className="inline-flex items-center gap-1.5 text-success font-label text-label-md">
                    <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                    <span>Sandbox passed</span>
                  </span>
                ) : failure.validation.status === 'failed' ? (
                  <span className="inline-flex items-center gap-1.5 text-error font-label text-label-md">
                    <AlertCircle className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                    <span>Sandbox failed</span>
                  </span>
                ) : (
                  <span className="font-label text-label-md text-on-surface-variant">
                    {failure.validation.status === 'pending' ? 'In progress' : 'Not run'}
                  </span>
                )}
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {failure.validation.duration}
                </span>
              </div>
            </div>

            {/* Affected Files */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <h3 className="font-body text-title-md font-semibold text-on-surface tabular-nums">
                Affected files ({failure.affectedFiles.length})
              </h3>
              {failure.affectedFiles.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  No repository files modified.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-outline-variant">
                  {failure.affectedFiles.map((file) => (
                    <div
                      key={file.path}
                      className="flex items-center justify-between gap-2 py-1.5"
                    >
                      <span className="font-code text-code-sm text-on-surface truncate">
                        {file.path}
                      </span>
                      <span className="font-code text-code-sm text-on-surface-variant tabular-nums shrink-0">
                        +{file.additions} −{file.deletions}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Decision record (for completed items) */}
            {failure.decision && (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <h3 className="font-body text-title-md font-semibold text-on-surface">
                  Decision
                </h3>
                <p className="font-body text-body-sm text-on-surface">
                  {failure.decision.action} by{' '}
                  <span className="font-code text-code-sm">{failure.decision.actor}</span>
                </p>
                <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {failure.decision.timestamp}
                </p>
                {failure.decision.reason && (
                  <p className="font-body text-body-sm text-on-surface-variant pt-1 border-t border-outline-variant mt-1">
                    {failure.decision.reason}
                  </p>
                )}
              </div>
            )}

            {/* Activity Record */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <h3 className="font-body text-title-md font-semibold text-on-surface">
                Activity record
              </h3>
              <ul className="flex flex-col gap-2">
                {failure.activity.map((entry, idx) => (
                  <li key={`${entry.title}-${idx}`} className="flex flex-col gap-0.5">
                    <span className="font-body text-body-sm text-on-surface">{entry.title}</span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {entry.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      {/* Sticky Decision Bar */}
      <div className="fixed bottom-0 inset-x-0 md:left-16 lg:left-[240px] bg-surface-container-lowest border-t border-outline-variant px-gutter-md lg:px-gutter-xl py-3 z-20 flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          {canReview ? (
            <>
              <CheckCircle2 className="w-[18px] h-[18px] text-success shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="font-label text-label-lg text-on-surface">Validation passed</span>
              <span className="text-outline-variant" aria-hidden="true">·</span>
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                {failure.affectedFiles.length}{' '}
                {failure.affectedFiles.length === 1 ? 'affected file' : 'affected files'}
              </span>
            </>
          ) : (
            <>
              <StatusBadge status={failure.status} compact />
              <span className="font-body text-body-sm text-on-surface-variant">
                {failure.isActive
                  ? 'Approval actions are disabled for this status.'
                  : 'This failure has already been processed.'}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-gutter-sm w-full sm:w-auto">
          {canReview ? (
            <>
              <button
                type="button"
                onClick={() => setShowRejectDialog(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition whitespace-nowrap"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => setShowApproveDialog(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition whitespace-nowrap"
              >
                Approve fix
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onBackToFailures}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition whitespace-nowrap"
            >
              Back to failures
            </button>
          )}
        </div>
      </div>

      {showApproveDialog && (
        <ApproveFixDialog
          failure={failure}
          repoSettings={repoSettings}
          onClose={() => setShowApproveDialog(false)}
          onConfirm={() => {
            setShowApproveDialog(false);
            onApprove(failure.id);
          }}
        />
      )}

      {showRejectDialog && (
        <RejectFixDialog
          failure={failure}
          onClose={() => setShowRejectDialog(false)}
          onConfirm={(reason) => {
            setShowRejectDialog(false);
            onReject(failure.id, reason);
          }}
        />
      )}
    </>
  );
}
