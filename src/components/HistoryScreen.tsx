import { useMemo, useState } from 'react';
import { AlertCircle, Check, FilterX } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import {
  FAILURE_CATEGORY_OPTIONS,
  OUTCOME_OPTIONS,
} from '../utils/statusStyles';
import type { HistoryItem, RepositoryItem } from '../types/autocure';

interface HistoryScreenProps {
  history: HistoryItem[];
  repositories: RepositoryItem[];
  onOpenFailure: (failureId: string) => void;
}

export function HistoryScreen({
  history,
  repositories,
  onOpenFailure,
}: HistoryScreenProps) {
  const [repoFilter, setRepoFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2027-01-31');
  const [searchQuery, setSearchQuery] = useState('');

  const repoOptions = useMemo(() => {
    const names = new Set<string>(repositories.map((r) => r.fullName));
    history.forEach((h) => names.add(h.fullRepo));
    return Array.from(names).sort();
  }, [repositories, history]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (repoFilter !== 'all' && item.fullRepo !== repoFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (outcomeFilter !== 'all' && item.outcome !== outcomeFilter) return false;
      if (startDate && item.isoDate < startDate) return false;
      if (endDate && item.isoDate > endDate) return false;
      if (q) {
        const haystack = `${item.fullRepo} ${item.workflow} run #${item.runNumber} ${item.rootCauseSummary} ${item.actor}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [history, repoFilter, categoryFilter, outcomeFilter, startDate, endDate, searchQuery]);

  const hasCustomFilters =
    repoFilter !== 'all' ||
    categoryFilter !== 'all' ||
    outcomeFilter !== 'all' ||
    startDate !== '2026-12-01' ||
    endDate !== '2027-01-31' ||
    searchQuery.trim() !== '';

  const clearFilters = () => {
    setRepoFilter('all');
    setCategoryFilter('all');
    setOutcomeFilter('all');
    setStartDate('2026-12-01');
    setEndDate('2027-01-31');
    setSearchQuery('');
  };

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-on-surface">
            History
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Review previously processed pipeline failures and their outcomes.
          </p>
        </div>
        {hasCustomFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-primary hover:bg-primary-container font-label text-label-md ac-transition self-start sm:self-auto whitespace-nowrap"
          >
            <FilterX className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </section>

      {/* Filter Bar */}
      <section
        aria-label="History filters"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-md items-end"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="hist-repo" className="font-label text-label-md text-on-surface-variant">
            Repository
          </label>
          <select
            id="hist-repo"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          >
            <option value="all">All repositories</option>
            {repoOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hist-cat" className="font-label text-label-md text-on-surface-variant">
            Category
          </label>
          <select
            id="hist-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          >
            <option value="all">All categories</option>
            {FAILURE_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="hist-outcome"
            className="font-label text-label-md text-on-surface-variant"
          >
            Outcome
          </label>
          <select
            id="hist-outcome"
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          >
            <option value="all">All outcomes</option>
            {OUTCOME_OPTIONS.map((outcome) => (
              <option key={outcome} value={outcome}>
                {outcome}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hist-start" className="font-label text-label-md text-on-surface-variant">
            Start date
          </label>
          <input
            id="hist-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hist-end" className="font-label text-label-md text-on-surface-variant">
            End date
          </label>
          <input
            id="hist-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hist-search" className="font-label text-label-md text-on-surface-variant">
            Search
          </label>
          <input
            id="hist-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Root cause or run..."
            className="w-full rounded font-body text-body-sm py-1.5 px-2.5"
          />
        </div>
      </section>

      {/* History Table */}
      <section
        aria-label="Completed failures"
        className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
      >
        {filtered.length === 0 ? (
          <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-xs">
            <h2 className="font-headline text-title-lg font-semibold text-on-surface">
              No matching history entries
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Try widening your date range or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 inline-flex items-center px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container ac-transition"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Date
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Repository &amp; Workflow
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Category
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Root cause summary
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Validation
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Decision
                  </th>
                  <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    Recovery result
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onOpenFailure(item.failureId)}
                    className="hover:bg-surface-container-low ac-transition cursor-pointer"
                  >
                    <td className="py-3.5 px-gutter-md whitespace-nowrap">
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {item.date}
                      </span>
                    </td>
                    <td className="py-3.5 px-gutter-md">
                      <div className="font-code text-code-sm text-on-surface">{item.fullRepo}</div>
                      <div className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {item.workflow} · Run #{item.runNumber}
                      </div>
                    </td>
                    <td className="py-3.5 px-gutter-md">
                      <span className="font-body text-body-sm text-on-surface whitespace-nowrap">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-gutter-md max-w-xs">
                      <span className="font-body text-body-sm text-on-surface">
                        {item.rootCauseSummary}
                      </span>
                    </td>
                    <td className="py-3.5 px-gutter-md">
                      {item.validationStatus === 'Passed' ? (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-success whitespace-nowrap">
                          <Check className="w-[15px] h-[15px]" strokeWidth={2} aria-hidden="true" />
                          <span>Passed</span>
                        </span>
                      ) : item.validationStatus === 'Failed' ? (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-error whitespace-nowrap">
                          <AlertCircle className="w-[15px] h-[15px]" strokeWidth={2} aria-hidden="true" />
                          <span>Failed</span>
                        </span>
                      ) : (
                        <span className="font-label text-label-sm text-on-surface-variant">
                          Skipped
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-gutter-md whitespace-nowrap">
                      <span
                        className={`font-body text-body-sm ${
                          item.decision === 'Rejected'
                            ? 'text-on-surface-variant'
                            : 'text-on-surface'
                        }`}
                      >
                        {item.decision} ({item.actor})
                      </span>
                    </td>
                    <td className="py-3.5 px-gutter-md">
                      <StatusBadge status={item.outcome} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
