/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell, type BreadcrumbItem } from './components/AppShell';
import { ConnectRepositoryScreen } from './components/ConnectRepositoryScreen';
import { FailureReviewScreen } from './components/FailureReviewScreen';
import { FailuresScreen } from './components/FailuresScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { RepositoriesScreen } from './components/RepositoriesScreen';
import { RepositorySettingsScreen } from './components/RepositorySettingsScreen';
import { SignInScreen } from './components/SignInScreen';
import {
  AVAILABLE_GITHUB_REPOS,
  CURRENT_USER,
  INITIAL_FAILURES,
  INITIAL_HISTORY,
  INITIAL_REPOSITORIES,
} from './data/seedData';
import type {
  AppRoute,
  AvailableGitHubRepo,
  FailureItem,
  HistoryItem,
  RepoSettings,
  RepositoryItem,
} from './types/autocure';

const STORAGE_KEY = 'autocure_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  failures: FailureItem[];
  history: HistoryItem[];
  repositories: RepositoryItem[];
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        isAuthenticated: true,
        failures: INITIAL_FAILURES,
        history: INITIAL_HISTORY,
        repositories: INITIAL_REPOSITORIES,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      isAuthenticated: typeof parsed.isAuthenticated === 'boolean' ? parsed.isAuthenticated : true,
      failures: Array.isArray(parsed.failures) ? parsed.failures : INITIAL_FAILURES,
      history: Array.isArray(parsed.history) ? parsed.history : INITIAL_HISTORY,
      repositories: Array.isArray(parsed.repositories) ? parsed.repositories : INITIAL_REPOSITORIES,
    };
  } catch {
    return {
      isAuthenticated: true,
      failures: INITIAL_FAILURES,
      history: INITIAL_HISTORY,
      repositories: INITIAL_REPOSITORIES,
    };
  }
}

function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '') || '/failures';
  const [pathPart, queryPart] = cleaned.split('?');
  const params = new URLSearchParams(queryPart ?? '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments[0] === 'sign-in') {
    return { page: 'sign-in' };
  }
  if (segments[0] === 'history') {
    return { page: 'history' };
  }
  if (segments[0] === 'repositories') {
    if (segments[1] === 'connect') {
      return {
        page: 'connect-repository',
        reconnectRepo: params.get('reconnect') || undefined,
      };
    }
    if (segments.length >= 4 && segments[3] === 'settings') {
      return {
        page: 'repository-settings',
        owner: decodeURIComponent(segments[1]),
        repo: decodeURIComponent(segments[2]),
      };
    }
    return { page: 'repositories' };
  }
  if (segments[0] === 'failures' && segments[1]) {
    return { page: 'failure-review', failureId: decodeURIComponent(segments[1]) };
  }
  return {
    page: 'failures',
    repoFilter: params.get('repo') || undefined,
  };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'sign-in':
      return '#/sign-in';
    case 'failures':
      return route.repoFilter
        ? `#/failures?repo=${encodeURIComponent(route.repoFilter)}`
        : '#/failures';
    case 'failure-review':
      return `#/failures/${encodeURIComponent(route.failureId)}`;
    case 'history':
      return '#/history';
    case 'repositories':
      return '#/repositories';
    case 'connect-repository':
      return route.reconnectRepo
        ? `#/repositories/connect?reconnect=${encodeURIComponent(route.reconnectRepo)}`
        : '#/repositories/connect';
    case 'repository-settings':
      return `#/repositories/${encodeURIComponent(route.owner)}/${encodeURIComponent(route.repo)}/settings`;
  }
}

export default function App() {
  const initialState = useMemo(() => loadState(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(initialState.isAuthenticated);
  const [failures, setFailures] = useState<FailureItem[]>(initialState.failures);
  const [history, setHistory] = useState<HistoryItem[]>(initialState.history);
  const [repositories, setRepositories] = useState<RepositoryItem[]>(initialState.repositories);
  const [route, setRoute] = useState<AppRoute>(() =>
    initialState.isAuthenticated ? parseHashRoute(window.location.hash) : { page: 'sign-in' }
  );
  const [lastSyncedSeconds, setLastSyncedSeconds] = useState(14);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        failures,
        history,
        repositories,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [isAuthenticated, failures, history, repositories]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLastSyncedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (!isAuthenticated && parsed.page !== 'sign-in') {
        setRoute({ page: 'sign-in' });
        return;
      }
      setRoute(parsed);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isAuthenticated]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const showNotice = useCallback((message: string) => {
    setBannerNotice(message);
    const id = window.setTimeout(() => {
      setBannerNotice((prev) => (prev === message ? null : prev));
    }, 3800);
    timersRef.current.push(id);
  }, []);

  const awaitingReviewCount = useMemo(
    () => failures.filter((f) => f.isActive && f.status === 'Awaiting review').length,
    [failures]
  );

  const handleSignIn = () => {
    setIsAuthenticated(true);
    navigate({ page: 'failures' });
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    navigate({ page: 'sign-in' });
  };

  const handleRefresh = () => {
    setLastSyncedSeconds(0);
  };

  const handleApproveFailure = (failureId: string) => {
    const nowTime = '11:26 UTC';
    const nowLabel = 'Jan 1, 2027 · 11:26 UTC';

    setFailures((prev) =>
      prev.map((item) => {
        if (item.id !== failureId) return item;
        return {
          ...item,
          status: 'Applying fix',
          stageIndex: 5,
          decision: {
            action: 'Approved',
            actor: CURRENT_USER.handle,
            timestamp: nowLabel,
          },
          activity: [
            ...item.activity,
            {
              title: `Approved by ${CURRENT_USER.handle}`,
              detail: nowLabel,
              timestamp: nowTime,
            },
            {
              title: `Pushing fix branch ${item.applyBranchName}`,
              detail: 'Opening pull request on GitHub',
              timestamp: nowTime,
            },
          ],
        };
      })
    );

    showNotice('Fix approved. Applying branch and running verification...');

    // Simulate realistic progression: Applying fix -> Verifying -> Recovered
    const verifyTimer = window.setTimeout(() => {
      setFailures((prev) =>
        prev.map((item) => {
          if (item.id !== failureId) return item;
          return {
            ...item,
            status: 'Verifying',
            stageIndex: 6,
            activity: [
              ...item.activity,
              {
                title: 'Pull request opened; verifying CI workflow',
                detail: 'Waiting for GitHub Actions check run',
                timestamp: '11:27 UTC',
              },
            ],
          };
        })
      );
    }, 1800);

    const recoveredTimer = window.setTimeout(() => {
      let targetItem: FailureItem | undefined;
      setFailures((prev) =>
        prev.map((item) => {
          if (item.id !== failureId) return item;
          targetItem = item;
          return {
            ...item,
            status: 'Recovered',
            isActive: false,
            stageIndex: 6,
            activity: [
              ...item.activity,
              {
                title: 'Workflow verification passed',
                detail: 'Jan 1, 2027 · 11:28 UTC · Status: Recovered',
                timestamp: '11:28 UTC',
              },
            ],
          };
        })
      );

      if (targetItem) {
        const resolved = targetItem;
        setHistory((prev) => {
          if (prev.some((h) => h.failureId === resolved.id)) return prev;
          return [
            {
              id: `hist-${resolved.id}`,
              failureId: resolved.id,
              date: 'Jan 1, 2027',
              isoDate: '2027-01-01',
              owner: resolved.owner,
              repo: resolved.repo,
              fullRepo: resolved.fullRepo,
              workflow: resolved.workflow,
              runNumber: resolved.runNumber,
              category: resolved.category,
              rootCauseSummary: resolved.patchSummary,
              validationStatus: 'Passed',
              decision: 'Approved',
              actor: CURRENT_USER.handle,
              outcome: 'Recovered',
            },
            ...prev,
          ];
        });
        showNotice(`Run #${resolved.runNumber} verified as Recovered and moved to History.`);
      }
    }, 3800);

    timersRef.current.push(verifyTimer, recoveredTimer);
  };

  const handleRejectFailure = (failureId: string, reason: string) => {
    const nowLabel = 'Jan 1, 2027 · 11:26 UTC';
    let targetItem: FailureItem | undefined;

    setFailures((prev) =>
      prev.map((item) => {
        if (item.id !== failureId) return item;
        targetItem = item;
        return {
          ...item,
          status: 'Rejected',
          isActive: false,
          decision: {
            action: 'Rejected',
            actor: CURRENT_USER.handle,
            timestamp: nowLabel,
            reason: reason || undefined,
          },
          activity: [
            ...item.activity,
            {
              title: `Rejected by ${CURRENT_USER.handle}`,
              detail: reason ? `${nowLabel} — ${reason}` : nowLabel,
              timestamp: '11:26 UTC',
            },
          ],
        };
      })
    );

    if (targetItem) {
      const resolved = targetItem;
      setHistory((prev) => {
        if (prev.some((h) => h.failureId === resolved.id)) return prev;
        return [
          {
            id: `hist-${resolved.id}`,
            failureId: resolved.id,
            date: 'Jan 1, 2027',
            isoDate: '2027-01-01',
            owner: resolved.owner,
            repo: resolved.repo,
            fullRepo: resolved.fullRepo,
            workflow: resolved.workflow,
            runNumber: resolved.runNumber,
            category: resolved.category,
            rootCauseSummary: resolved.patchSummary,
            validationStatus: resolved.validation.status === 'passed' ? 'Passed' : 'Failed',
            decision: 'Rejected',
            actor: CURRENT_USER.handle,
            outcome: 'Rejected',
            rejectionReason: reason || undefined,
          },
          ...prev,
        ];
      });
    }

    showNotice('Proposed fix rejected. No repository code was changed.');
  };

  const handleConnectRepo = (selected: AvailableGitHubRepo, isReconnect: boolean) => {
    if (isReconnect) {
      setRepositories((prev) =>
        prev.map((r) =>
          r.fullName === selected.fullName
            ? {
                ...r,
                connectionStatus: 'Connected',
                webhookStatus: 'Active',
                lastWebhookLabel: 'Just now',
                lastWebhookError: false,
              }
            : r
        )
      );
      showNotice(`Webhook reconnected for ${selected.fullName}.`);
    } else {
      setRepositories((prev) => {
        if (prev.some((r) => r.fullName === selected.fullName)) return prev;
        return [
          ...prev,
          {
            id: `repo-${selected.name}`,
            owner: selected.owner,
            name: selected.name,
            fullName: selected.fullName,
            connectionStatus: 'Connected',
            webhookStatus: 'Active',
            lastWebhookLabel: 'Just now',
            lastWebhookError: false,
            visibility: selected.visibility,
            language: selected.language,
            settings: {
              baseImage: selected.defaultBaseImage,
              installCommand: selected.defaultInstallCmd,
              buildCommand: selected.defaultBuildCmd,
              testCommand: selected.defaultTestCmd,
              applyMethod: 'pr',
              branchPrefix: 'autocure/',
            },
          },
        ];
      });
      showNotice(`Connected ${selected.fullName}. Monitoring GitHub Actions runs.`);
    }
    navigate({ page: 'repositories' });
  };

  const handleSaveRepoSettings = (repoId: string, settings: RepoSettings) => {
    setRepositories((prev) =>
      prev.map((r) => (r.id === repoId ? { ...r, settings } : r))
    );
  };

  if (!isAuthenticated || route.page === 'sign-in') {
    return <SignInScreen onSignIn={handleSignIn} />;
  }

  // Determine active nav, breadcrumbs, and screen content
  let activeNav: 'failures' | 'history' | 'repositories' = 'failures';
  let breadcrumbs: BreadcrumbItem[] = [{ label: 'Failures' }];
  let hideMobileNav = false;
  let bottomPaddingClass = 'pb-20 md:pb-0';
  let content = null;

  if (route.page === 'failures') {
    activeNav = 'failures';
    breadcrumbs = [{ label: 'Failures' }];
    content = (
      <FailuresScreen
        key={route.repoFilter ?? 'all'}
        failures={failures}
        repositories={repositories}
        initialRepoFilter={route.repoFilter ?? 'all'}
        lastSyncedSeconds={lastSyncedSeconds}
        onRefresh={handleRefresh}
        onOpenFailure={(failureId) => navigate({ page: 'failure-review', failureId })}
      />
    );
  } else if (route.page === 'failure-review') {
    const failure = failures.find((f) => f.id === route.failureId) ?? failures[0];
    const repoMatch = repositories.find((r) => r.fullName === failure.fullRepo);
    activeNav = failure.isActive ? 'failures' : 'history';
    hideMobileNav = true;
    bottomPaddingClass = 'pb-24';
    breadcrumbs = [
      {
        label: failure.isActive ? 'Failures' : 'History',
        onClick: () => navigate({ page: failure.isActive ? 'failures' : 'history' }),
      },
      { label: failure.owner, mono: true },
      { label: failure.repo, mono: true },
      { label: `Run #${failure.runNumber}` },
    ];
    content = (
      <FailureReviewScreen
        failure={failure}
        repoSettings={repoMatch?.settings}
        onApprove={handleApproveFailure}
        onReject={handleRejectFailure}
        onBackToFailures={() => navigate({ page: failure.isActive ? 'failures' : 'history' })}
      />
    );
  } else if (route.page === 'history') {
    activeNav = 'history';
    breadcrumbs = [{ label: 'History' }];
    content = (
      <HistoryScreen
        history={history}
        repositories={repositories}
        onOpenFailure={(failureId) => navigate({ page: 'failure-review', failureId })}
      />
    );
  } else if (route.page === 'repositories') {
    activeNav = 'repositories';
    breadcrumbs = [{ label: 'Repositories' }];
    content = (
      <RepositoriesScreen
        repositories={repositories}
        failures={failures}
        onConnectRepo={() => navigate({ page: 'connect-repository' })}
        onReconnectRepo={(fullName) =>
          navigate({ page: 'connect-repository', reconnectRepo: fullName })
        }
        onViewRepoFailures={(fullName) =>
          navigate({ page: 'failures', repoFilter: fullName })
        }
        onOpenRepoSettings={(owner, repo) =>
          navigate({ page: 'repository-settings', owner, repo })
        }
      />
    );
  } else if (route.page === 'connect-repository') {
    activeNav = 'repositories';
    hideMobileNav = true;
    bottomPaddingClass = 'pb-8';
    breadcrumbs = [
      {
        label: 'Repositories',
        onClick: () => navigate({ page: 'repositories' }),
      },
      {
        label: route.reconnectRepo ? 'Reconnect repository' : 'Connect repository',
      },
    ];
    content = (
      <ConnectRepositoryScreen
        user={CURRENT_USER}
        connectedRepos={repositories}
        availableRepos={AVAILABLE_GITHUB_REPOS}
        reconnectRepoFullName={route.reconnectRepo}
        onCancel={() => navigate({ page: 'repositories' })}
        onConfirmConnect={handleConnectRepo}
      />
    );
  } else if (route.page === 'repository-settings') {
    const repo =
      repositories.find((r) => r.owner === route.owner && r.name === route.repo) ??
      repositories[0];
    activeNav = 'repositories';
    hideMobileNav = true;
    bottomPaddingClass = 'pb-8';
    breadcrumbs = [
      {
        label: 'Repositories',
        onClick: () => navigate({ page: 'repositories' }),
      },
      { label: repo.owner, mono: true },
      { label: repo.name, mono: true },
      { label: 'Settings' },
    ];
    content = (
      <RepositorySettingsScreen
        repository={repo}
        onBack={() => navigate({ page: 'repositories' })}
        onSave={handleSaveRepoSettings}
        onReconnect={(fullName) =>
          navigate({ page: 'connect-repository', reconnectRepo: fullName })
        }
      />
    );
  }

  return (
    <AppShell
      activeNav={activeNav}
      awaitingReviewCount={awaitingReviewCount}
      breadcrumbs={breadcrumbs}
      user={CURRENT_USER}
      onNavigate={navigate}
      onSignOut={handleSignOut}
      hideMobileNav={hideMobileNav}
      bottomPaddingClass={bottomPaddingClass}
    >
      {bannerNotice && (
        <div
          role="status"
          className="bg-primary-container text-on-primary-container border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-2.5 flex items-center justify-between gap-gutter-md"
        >
          <span className="font-label text-label-md">{bannerNotice}</span>
          <button
            type="button"
            onClick={() => setBannerNotice(null)}
            className="font-label text-label-sm hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      {content}
    </AppShell>
  );
}
