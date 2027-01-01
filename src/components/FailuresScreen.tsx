import { useMemo, useState } from 'react';
import {
  ArrowRight,
  FilterX,
  Pin,
  RefreshCw,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import {
  ACTIVE_STATUS_OPTIONS,
  FAILURE_CATEGORY_OPTIONS,
} from '../utils/statusStyles';
import type { FailureItem, RepositoryItem } from '../types/autocure';

interface FailuresScreenProps {
  failures: FailureItem[];
  repositories: RepositoryItem[];
  initialRepoFilter?: string;
  lastSyncedSeconds: number;
  onRefresh: () => void;
  onOpenFailure: (failureId: string) => void;
}

export function FailuresScreen({
  failures,
  repositories,
  initialRepoFilter = 'all',
  lastSyncedSeconds,
  onRefresh,
  onOpenFailure,
}: FailuresScreenProps) {
  const [repoFilter, setRepoFilter] = useState(initialRepoFilter);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const activeFailures = useMemo(
    () => failures.filter((f) => f.isActive),
    [failures]
  );

  const repoOptions = useMemo(() => {
    const names = new Set<string>(repositories.map((r) => r.fullName));
    activeFailures.forEach((f) => names.add(f.fullRepo));
    return Array.from(names).sort();
  }, [repositories, activeFailures]);

  const filtered = useMemo(() => {
    return activeFailures.filter((item) => {
      if (repoFilter !== 'all' && item.fullRepo !== repoFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [activeFailures, repoFilter, statusFilter, categoryFilter]);

  const needsReview = useMemo(
    () => filtered.filter((f) => f.status === 'Awaiting review'),
    [filtered]
  );

  const otherActive = useMemo(
    () => filtered.filter((f) => f.status !== 'Awaiting review'),
    [filtered]
  );

  const hasFilters =
    repoFilter !== 'all' || statusFilter !== 'all' || categoryFilter !== 'all';

  const handleClearFilters = () => {
    setRepoFilter('all');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    window.setTimeout(() => setRefreshing(false), 380);
  };

  const getRowActionLabel = (status: FailureItem['status']) => {
    if (status === 'Explanation only') return 'Open';
    if (status === 'Diagnosing' || status === 'Collecting logs') return 'View';
    return 'Inspect';
  };

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-on-surface">
            Failures
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Monitor and review your CI/CD pipeline failures.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
            <RefreshCw className="w-3.5 h-3.5 text-success shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span>
              {lastSyncedSeconds < 2 ? 'Updated just now' : `Updated ${lastSyncedSeconds}s ago`}
            </span>
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low ac-transition whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 shrink-0 ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Horizontal Filter Bar */}
      <section
        aria-label="Filters"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-end gap-gutter-md"
      >
        <div className="flex flex-col gap-1 min-w-[180px] flex-1">
          <label
            htmlFor="filter-repo"
            className="font-label text-label-md text-on-surface-variant"
          >
            Repository
          </label>
          <select
            id="filter-repo"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            className="w-full rounded font-body text-body-md py-1.5 px-2.5"
          >
            <option value="all">All repositories</option>
            {repoOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[180px] flex-1">
          <label
            htmlFor="filter-status"
            className="font-label text-label-md text-on-surface-variant"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded font-body text-body-md py-1.5 px-2.5"
          >
            <option value="all">All active statuses</option>
            {ACTIVE_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[180px] flex-1">
          <label
            htmlFor="filter-category"
            className="font-label text-label-md text-on-surface-variant"
          >
            Failure category
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded font-body text-body-md py-1.5 px-2.5"
          >
            <option value="all">All categories</option>
            {FAILURE_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleClearFilters}
          disabled={!hasFilters}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded font-label text-label-md ac-transition whitespace-nowrap shrink-0 ${
            hasFilters
              ? 'text-primary hover:bg-primary-container'
              : 'text-outline cursor-not-allowed opacity-60'
          }`}
        >
          <FilterX className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Clear filters</span>
        </button>
      </section>

      {/* Empty state if filters match nothing */}
      {filtered.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <h2 className="font-headline text-title-lg font-semibold text-on-surface">
            No matching active failures
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            {hasFilters
              ? 'Adjust or clear your active filters to view all monitored pipeline failures.'
              : 'All connected workflows are currently clear. New failures will appear here automatically.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-2 inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container ac-transition"
            >
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <>
          {/* Needs Your Review Section (Pinned) */}
          {needsReview.length > 0 && (
            <section aria-labelledby="needs-review-heading" className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <Pin className="w-[18px] h-[18px] text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <h2
                    id="needs-review-heading"
                    className="font-headline text-title-lg font-semibold text-on-surface"
                  >
                    Needs your review
                  </h2>
                  <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
                    {needsReview.length}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Patches passed sandbox validation and await your decision
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
                {needsReview.map((item) => (
                  <article
                    key={item.id}
                    className="h-full bg-surface-container-lowest border border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-code text-code-md font-medium text-on-surface truncate">
                            {item.fullRepo}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {item.workflow} · Run #{item.runNumber}
                          </span>
                        </div>
                        <StatusBadge status={item.status} />
                      </div>

                      <div className="grid grid-cols-2 gap-x-gutter-md gap-y-1.5 pt-2 border-t border-outline-variant">
                        <div className="min-w-0">
                          <span className="block font-label text-label-sm text-on-surface-variant">
                            Branch
                          </span>
                          <span className="block font-code text-code-sm text-on-surface truncate">
                            {item.branch}
                          </span>
                        </div>
                        <div>
                          <span className="block font-label text-label-sm text-on-surface-variant">
                            Category
                          </span>
                          <span className="font-body text-body-sm text-on-surface">
                            {item.category}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="block font-label text-label-sm text-on-surface-variant">
                            Failed job &amp; step
                          </span>
                          <span className="font-body text-body-sm text-on-surface">
                            {item.jobStep}
                          </span>
                        </div>
                      </div>
                    </div>

                    <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        Detected {item.detectedAgo}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenFailure(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container ac-transition whitespace-nowrap shrink-0"
                      >
                        <span>Review fix</span>
                        <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Other Active Failures Table (Desktop & Tablet) + Mobile Stacked Cards */}
          {otherActive.length > 0 && (
            <section aria-labelledby="other-failures-heading" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2
                  id="other-failures-heading"
                  className="font-headline text-title-lg font-semibold text-on-surface"
                >
                  Other active failures
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {otherActive.length} active
                </span>
              </div>

              <div className="hidden md:block bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline-variant">
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                          Repository / Workflow
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant hidden lg:table-cell whitespace-nowrap">
                          Branch
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant hidden lg:table-cell whitespace-nowrap">
                          Failed job &amp; step
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                          Category
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                          Status
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                          Detected
                        </th>
                        <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {otherActive.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => onOpenFailure(item.id)}
                          className="hover:bg-surface-container-low ac-transition cursor-pointer"
                        >
                          <td className="py-3.5 px-gutter-md">
                            <div className="font-code text-code-sm font-medium text-on-surface">
                              {item.fullRepo}
                            </div>
                            <div className="font-body text-body-sm text-on-surface-variant tabular-nums">
                              {item.workflow} · Run #{item.runNumber}
                            </div>
                          </td>
                          <td className="py-3.5 px-gutter-md hidden lg:table-cell">
                            <span className="font-code text-code-sm text-on-surface">
                              {item.branch}
                            </span>
                          </td>
                          <td className="py-3.5 px-gutter-md hidden lg:table-cell">
                            <span className="font-body text-body-sm text-on-surface">
                              {item.jobStep}
                            </span>
                          </td>
                          <td className="py-3.5 px-gutter-md">
                            <span className="font-body text-body-sm text-on-surface whitespace-nowrap">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-gutter-md">
                            <StatusBadge status={item.status} />
                          </td>
                          <td className="py-3.5 px-gutter-md">
                            <span className="font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                              {item.detectedAgo}
                            </span>
                          </td>
                          <td className="py-3.5 px-gutter-md text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenFailure(item.id);
                              }}
                              className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
                            >
                              {getRowActionLabel(item.status)}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="flex flex-col gap-gutter-sm md:hidden">
                {otherActive.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenFailure(item.id)}
                    className="w-full text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-container-low ac-transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-code text-code-sm text-on-surface truncate">
                        {item.fullRepo}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">
                        {item.detectedAgo}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.category}
                      </span>
                      <StatusBadge status={item.status} compact />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
