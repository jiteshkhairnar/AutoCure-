import { useMemo, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import type {
  AvailableGitHubRepo,
  RepositoryItem,
  UserProfile,
} from '../types/autocure';

interface ConnectRepositoryScreenProps {
  user: UserProfile;
  connectedRepos: RepositoryItem[];
  availableRepos: AvailableGitHubRepo[];
  reconnectRepoFullName?: string;
  onCancel: () => void;
  onConfirmConnect: (repo: AvailableGitHubRepo, isReconnect: boolean) => void;
}

export function ConnectRepositoryScreen({
  user,
  connectedRepos,
  availableRepos,
  reconnectRepoFullName,
  onCancel,
  onConfirmConnect,
}: ConnectRepositoryScreenProps) {
  const isReconnectMode = Boolean(reconnectRepoFullName);

  const connectedNames = useMemo(
    () => new Set(connectedRepos.map((r) => r.fullName)),
    [connectedRepos]
  );

  const defaultSelected = useMemo(() => {
    if (reconnectRepoFullName) return reconnectRepoFullName;
    const firstAvailable = availableRepos.find((r) => !connectedNames.has(r.fullName));
    return firstAvailable?.fullName ?? '';
  }, [reconnectRepoFullName, availableRepos, connectedNames]);

  const [step, setStep] = useState<2 | 3>(2);
  const [search, setSearch] = useState('');
  const [selectedFullName, setSelectedFullName] = useState(defaultSelected);
  const [submitting, setSubmitting] = useState(false);

  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableRepos;
    return availableRepos.filter((r) => r.fullName.toLowerCase().includes(q));
  }, [availableRepos, search]);

  const selectedRepo = availableRepos.find((r) => r.fullName === selectedFullName);

  const handleConfirm = () => {
    if (!selectedRepo) return;
    setSubmitting(true);
    window.setTimeout(() => {
      onConfirmConnect(selectedRepo, isReconnectMode && selectedRepo.fullName === reconnectRepoFullName);
    }, 450);
  };

  return (
    <main className="flex-1 w-full max-w-[840px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Header & 3-Step Indicator */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-on-surface">
            {isReconnectMode ? 'Reconnect repository webhook' : 'Connect repository'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {isReconnectMode
              ? `Restore webhook delivery for ${reconnectRepoFullName} to continue monitoring CI/CD failures.`
              : 'Connect your GitHub repository to start monitoring CI/CD failures.'}
          </p>
        </div>

        <ol
          aria-label="Connection steps"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-2 overflow-x-auto"
        >
          <li className="flex items-center gap-2 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-label text-label-md text-on-surface">1. Authorize</span>
          </li>
          <li className="flex-1 h-px bg-primary min-w-[24px]" aria-hidden="true" />
          <li className="flex items-center gap-2 whitespace-nowrap">
            {step === 3 ? (
              <span className="w-6 h-6 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            ) : (
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm shrink-0">
                2
              </span>
            )}
            <span
              className={`font-label text-label-md ${
                step === 2 ? 'font-semibold text-primary' : 'text-on-surface'
              }`}
            >
              2. Select repository
            </span>
          </li>
          <li
            className={`flex-1 h-px min-w-[24px] ${step === 3 ? 'bg-primary' : 'bg-outline-variant'}`}
            aria-hidden="true"
          />
          <li className="flex items-center gap-2 whitespace-nowrap">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${
                step === 3
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              3
            </span>
            <span
              className={`font-label text-label-md ${
                step === 3 ? 'font-semibold text-primary' : 'text-on-surface-variant'
              }`}
            >
              3. Confirm
            </span>
          </li>
        </ol>
      </section>

      {/* Step 1 Summary (Authorized) */}
      <section className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <ShieldCheck className="w-5 h-5 text-success shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <div>
            <p className="font-body text-title-md font-semibold text-on-surface">
              GitHub access authorized for {user.handle}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Least-privilege permissions granted for workflow logs, webhooks, and approved fix branches.
            </p>
          </div>
        </div>
        <span className="font-label text-label-sm text-success shrink-0">Authorized</span>
      </section>

      {step === 2 ? (
        /* Step 2: Select Repository Picker */
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg font-semibold text-on-surface">
              Select a repository
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {isReconnectMode
                ? 'Confirm the repository whose webhook connection you want to restore.'
                : 'Choose an available repository to connect. Already connected repositories are disabled.'}
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories by owner or name..."
            aria-label="Search repositories"
            className="w-full rounded font-body text-body-md py-2 px-3"
          />

          <div className="border border-outline-variant rounded divide-y divide-outline-variant">
            {filteredRepos.length === 0 ? (
              <div className="p-gutter-md font-body text-body-sm text-on-surface-variant">
                No repositories match &ldquo;{search}&rdquo;.
              </div>
            ) : (
              filteredRepos.map((repo) => {
                const isAlreadyConnected =
                  connectedNames.has(repo.fullName) &&
                  repo.fullName !== reconnectRepoFullName;
                const isChecked = selectedFullName === repo.fullName;

                if (isAlreadyConnected) {
                  return (
                    <div
                      key={repo.fullName}
                      className="flex items-center justify-between gap-gutter-md p-gutter-md bg-surface-container-low"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <input
                          type="radio"
                          name="repo"
                          disabled
                          className="accent-primary cursor-not-allowed shrink-0"
                        />
                        <span className="font-code text-code-md text-on-surface-variant truncate">
                          {repo.fullName}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm whitespace-nowrap shrink-0">
                        Already connected
                      </span>
                    </div>
                  );
                }

                return (
                  <label
                    key={repo.fullName}
                    className={`flex items-center justify-between gap-gutter-md p-gutter-md cursor-pointer ac-transition ${
                      isChecked ? 'bg-secondary-container/40' : 'hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <input
                        type="radio"
                        name="repo"
                        value={repo.fullName}
                        checked={isChecked}
                        onChange={() => setSelectedFullName(repo.fullName)}
                        className="accent-primary shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <span className="font-code text-code-md font-medium text-on-surface truncate">
                            {repo.fullName}
                          </span>
                          <span className="px-2 py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm">
                            {repo.visibility}
                          </span>
                          {repo.fullName === reconnectRepoFullName && (
                            <span className="px-2 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                              Webhook failed
                            </span>
                          )}
                        </div>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {repo.language} ·{' '}
                          {repo.workflowDetected
                            ? 'GitHub Actions detected'
                            : 'No workflows detected'}
                        </span>
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition"
            >
              Back
            </button>
            <button
              type="button"
              disabled={!selectedRepo}
              onClick={() => setStep(3)}
              className={`inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition ${
                !selectedRepo ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              Continue
            </button>
          </footer>
        </section>
      ) : (
        /* Step 3: Confirm */
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg font-semibold text-on-surface">
              {isReconnectMode ? 'Confirm webhook reconnection' : 'Confirm repository connection'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              AutoCure will register a GitHub Actions workflow webhook and initialize default sandbox validation settings.
            </p>
          </div>

          {selectedRepo && (
            <dl className="bg-surface-container-low border border-outline-variant rounded p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">Repository</dt>
                <dd className="font-code text-code-sm text-on-surface mt-0.5">
                  {selectedRepo.fullName}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">Visibility</dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">
                  {selectedRepo.visibility} · {selectedRepo.language}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">
                  Default sandbox image
                </dt>
                <dd className="font-code text-code-sm text-on-surface mt-0.5">
                  {selectedRepo.defaultBaseImage}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">
                  Fix apply method
                </dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">
                  Create fix branch and pull request
                </dd>
              </div>
            </dl>
          )}

          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setStep(2)}
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition"
            >
              Back
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className={`inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition ${
                submitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {submitting
                ? isReconnectMode
                  ? 'Reconnecting...'
                  : 'Connecting...'
                : isReconnectMode
                  ? 'Reconnect webhook'
                  : 'Connect repository'}
            </button>
          </footer>
        </section>
      )}
    </main>
  );
}
