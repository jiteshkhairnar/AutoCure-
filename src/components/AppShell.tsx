import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  FolderGit2,
  History,
  LogOut,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { AppRoute, UserProfile } from '../types/autocure';

export interface BreadcrumbItem {
  label: string;
  mono?: boolean;
  onClick?: () => void;
}

interface AppShellProps {
  activeNav: 'failures' | 'history' | 'repositories';
  awaitingReviewCount: number;
  breadcrumbs: BreadcrumbItem[];
  user: UserProfile;
  onNavigate: (route: AppRoute) => void;
  onSignOut: () => void;
  hideMobileNav?: boolean;
  bottomPaddingClass?: string;
  children: ReactNode;
}

export function AppShell({
  activeNav,
  awaitingReviewCount,
  breadcrumbs,
  user,
  onNavigate,
  onSignOut,
  hideMobileNav = false,
  bottomPaddingClass = 'pb-20 md:pb-0',
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const navItemClass = (isActive: boolean) =>
    isActive
      ? 'flex items-center justify-center lg:justify-between px-2.5 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-lg whitespace-nowrap shrink-0'
      : 'flex items-center justify-center lg:justify-between px-2.5 py-2 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-label text-label-lg ac-transition whitespace-nowrap shrink-0';

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-surface">
      {/* Left Sidebar Navigation (Desktop labeled, Tablet icon rail) */}
      <aside className="hidden md:flex md:flex-col md:w-16 lg:w-[240px] shrink-0 bg-surface-container-lowest border-r border-outline-variant min-h-screen justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-lg p-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'failures' })}
            className="flex items-center gap-gutter-sm px-1 text-left rounded py-1 hover:bg-surface-container-low ac-transition"
          >
            <BrandMark size="sm" />
            <span className="hidden lg:inline font-headline text-title-lg font-semibold text-on-surface whitespace-nowrap shrink-0">
              AutoCure
            </span>
          </button>

          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'failures' })}
              aria-current={activeNav === 'failures' ? 'page' : undefined}
              className={navItemClass(activeNav === 'failures')}
            >
              <span className="flex items-center gap-gutter-sm">
                <AlertTriangle className="w-[19px] h-[19px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden lg:inline">Failures</span>
              </span>
              {awaitingReviewCount > 0 && (
                <span
                  className={`hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-label text-label-sm tabular-nums ${
                    activeNav === 'failures'
                      ? 'bg-primary text-on-primary'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  {awaitingReviewCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'history' })}
              aria-current={activeNav === 'history' ? 'page' : undefined}
              className={navItemClass(activeNav === 'history')}
            >
              <span className="flex items-center gap-gutter-sm">
                <History className="w-[19px] h-[19px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden lg:inline">History</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'repositories' })}
              aria-current={activeNav === 'repositories' ? 'page' : undefined}
              className={navItemClass(activeNav === 'repositories')}
            >
              <span className="flex items-center gap-gutter-sm">
                <FolderGit2 className="w-[19px] h-[19px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden lg:inline">Repositories</span>
              </span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:block p-gutter-md border-t border-outline-variant">
          <p className="font-body text-body-sm text-on-surface-variant">
            GitHub Actions · Synced locally
          </p>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className={`flex-1 flex flex-col min-w-0 ${bottomPaddingClass}`}>
        <header className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-3 flex items-center justify-between gap-gutter-md sticky top-0 z-10">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'failures' })}
              className="md:hidden font-headline text-title-lg font-semibold text-on-surface whitespace-nowrap shrink-0"
            >
              AutoCure
            </button>
            <span className="md:hidden text-outline-variant shrink-0">/</span>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap min-w-0">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5 min-w-0">
                    {index > 0 && (
                      <span className="text-outline shrink-0" aria-hidden="true">
                        /
                      </span>
                    )}
                    {crumb.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={crumb.onClick}
                        className={`whitespace-nowrap shrink-0 hover:text-on-surface ac-transition ${
                          crumb.mono
                            ? 'font-code text-code-sm text-on-surface-variant'
                            : 'font-label text-label-lg text-on-surface-variant'
                        }`}
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span
                        className={`truncate ${
                          crumb.mono
                            ? 'font-code text-code-sm text-on-surface-variant'
                            : 'font-label text-label-lg text-on-surface tabular-nums'
                        }`}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          {/* Account Menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-gutter-sm px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low ac-transition whitespace-nowrap shrink-0"
            >
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm">
                {user.initials}
              </span>
              <span className="hidden sm:inline font-label text-label-md text-on-surface">
                {user.handle}
              </span>
              <ChevronDown
                className="w-4 h-4 text-on-surface-variant shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-sm z-30 flex flex-col gap-1 shadow-sm"
              >
                <div className="px-2.5 py-2 border-b border-outline-variant">
                  <p className="font-body text-title-md font-semibold text-on-surface">
                    {user.name}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {user.provider} · {user.handle}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full flex items-center gap-gutter-sm px-2.5 py-2 rounded text-left text-on-surface hover:bg-surface-container-low font-label text-label-md ac-transition"
                >
                  <LogOut className="w-4 h-4 text-on-surface-variant shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {children}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      {!hideMobileNav && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 bg-surface-container-lowest border-t border-outline-variant grid grid-cols-3 z-20"
        >
          <button
            type="button"
            onClick={() => onNavigate({ page: 'failures' })}
            aria-current={activeNav === 'failures' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-2 font-label text-label-sm ${
              activeNav === 'failures' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <AlertTriangle className="w-5 h-5 mb-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span className="tabular-nums">
              {awaitingReviewCount > 0 ? `Failures (${awaitingReviewCount})` : 'Failures'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'history' })}
            aria-current={activeNav === 'history' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-2 font-label text-label-sm ${
              activeNav === 'history' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <History className="w-5 h-5 mb-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>History</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'repositories' })}
            aria-current={activeNav === 'repositories' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-2 font-label text-label-sm ${
              activeNav === 'repositories' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <FolderGit2 className="w-5 h-5 mb-0.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Repositories</span>
          </button>
        </nav>
      )}
    </div>
  );
}
