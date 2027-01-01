import { AlertTriangle, CheckCircle2, PlusCircle } from 'lucide-react';
import type { FailureItem, RepositoryItem } from '../types/autocure';

interface RepositoriesScreenProps {
  repositories: RepositoryItem[];
  failures: FailureItem[];
  onConnectRepo: () => void;
  onReconnectRepo: (fullName: string) => void;
  onViewRepoFailures: (fullName: string) => void;
  onOpenRepoSettings: (owner: string, repo: string) => void;
}

export function RepositoriesScreen({
  repositories,
  failures,
  onConnectRepo,
  onReconnectRepo,
  onViewRepoFailures,
  onOpenRepoSettings,
}: RepositoriesScreenProps) {
  const attentionRepos = repositories.filter(
    (r) => r.connectionStatus === 'Needs attention'
  );

  const countActiveFailures = (fullName: string) =>
    failures.filter((f) => f.isActive && f.fullRepo === fullName).length;

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-on-surface">
            Repositories
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage your connected GitHub repositories.
          </p>
        </div>

        <button
          type="button"
          onClick={onConnectRepo}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span>Connect repository</span>
        </button>
      </section>

      {/* Needs Attention Banner */}
      {attentionRepos.map((repo) => (
        <div
          key={repo.id}
          role="status"
          className="bg-warning-container border border-warning rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm"
        >
          <div className="flex items-start gap-gutter-sm text-on-warning-container">
            <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-title-md font-semibold">
                Webhook delivery failed for {repo.fullName}
              </span>
              <span className="font-body text-body-sm">
                Recent workflow failure events may not arrive until you reconnect the repository webhook.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onReconnectRepo(repo.fullName)}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low ac-transition shrink-0 whitespace-nowrap"
          >
            Reconnect
          </button>
        </div>
      ))}

      {/* Repository Table */}
      <section
        aria-label="Connected repositories"
        className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto"
      >
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant">
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                Owner
              </th>
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                Repository
              </th>
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                Connection status
              </th>
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                Last webhook received
              </th>
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant whitespace-nowrap">
                Active failures
              </th>
              <th className="py-3 px-gutter-md font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {repositories.map((repo) => {
              const activeCount = countActiveFailures(repo.fullName);
              return (
                <tr key={repo.id} className="hover:bg-surface-container-low ac-transition">
                  <td className="py-3.5 px-gutter-md">
                    <span className="font-code text-code-sm text-on-surface-variant">
                      {repo.owner}
                    </span>
                  </td>
                  <td className="py-3.5 px-gutter-md">
                    <span className="font-code text-code-md font-medium text-on-surface">
                      {repo.name}
                    </span>
                  </td>
                  <td className="py-3.5 px-gutter-md">
                    {repo.connectionStatus === 'Connected' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
                        <CheckCircle2 className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                        <span>Connected</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap">
                        <AlertTriangle className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                        <span>Needs attention</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-gutter-md">
                    <span
                      className={`font-body text-body-sm tabular-nums whitespace-nowrap ${
                        repo.lastWebhookError ? 'text-error' : 'text-on-surface-variant'
                      }`}
                    >
                      {repo.lastWebhookLabel}
                    </span>
                  </td>
                  <td className="py-3.5 px-gutter-md">
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {activeCount}
                    </span>
                  </td>
                  <td className="py-3.5 px-gutter-md text-right">
                    <div className="inline-flex items-center gap-gutter-md whitespace-nowrap">
                      {repo.connectionStatus === 'Needs attention' && (
                        <button
                          type="button"
                          onClick={() => onReconnectRepo(repo.fullName)}
                          className="font-label text-label-md text-warning hover:underline"
                        >
                          Reconnect
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onViewRepoFailures(repo.fullName)}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        View failures
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenRepoSettings(repo.owner, repo.name)}
                        className="font-label text-label-md text-on-surface-variant hover:text-on-surface ac-transition"
                      >
                        Settings
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </main>
  );
}
