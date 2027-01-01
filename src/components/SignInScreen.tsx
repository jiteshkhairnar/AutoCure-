import { useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface SignInScreenProps {
  onSignIn: () => void;
}

export function SignInScreen({ onSignIn }: SignInScreenProps) {
  const [connecting, setConnecting] = useState(false);

  const handleSignIn = () => {
    setConnecting(true);
    window.setTimeout(() => {
      onSignIn();
    }, 550);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-gutter-lg py-section bg-surface">
      <main className="w-full max-w-[440px] flex flex-col gap-gutter-lg">
        {/* Brand header */}
        <header className="flex flex-col items-center text-center gap-gutter-sm">
          <BrandMark size="lg" />
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg font-bold text-on-surface text-balance">
            AutoCure
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
            Diagnose failed GitHub Actions runs, review validated patches, and approve fixes.
          </p>
        </header>

        {/* Sign in card */}
        <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md font-semibold text-on-surface">
              Sign in to continue
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Authenticate with your GitHub account to view active workflow failures and approve fixes.
            </p>
          </div>

          <button
            type="button"
            disabled={connecting}
            onClick={handleSignIn}
            className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-primary text-on-primary font-label text-label-lg ac-transition hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              connecting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>{connecting ? 'Connecting to GitHub' : 'Continue with GitHub'}</span>
          </button>

          {/* Least-privilege access note */}
          <section
            aria-label="Requested permissions"
            className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm text-on-surface">
              <ShieldCheck className="w-[18px] h-[18px] text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="font-body text-title-md font-semibold text-on-surface">
                Least-privilege GitHub access
              </h3>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              AutoCure requests only the permissions required to inspect failed runs. No code is modified without your explicit approval.
            </p>
            <ul className="flex flex-col gap-1.5 pt-1">
              <li className="flex items-start gap-gutter-sm">
                <Check className="w-4 h-4 text-on-surface-variant mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-body text-body-sm text-on-surface-variant">
                  Verify your GitHub identity and repository write access
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <Check className="w-4 h-4 text-on-surface-variant mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-body text-body-sm text-on-surface-variant">
                  Read workflow run metadata and cleaned failure logs
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <Check className="w-4 h-4 text-on-surface-variant mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-body text-body-sm text-on-surface-variant">
                  Create fix branches and pull requests only after you click Approve
                </span>
              </li>
            </ul>
          </section>
        </article>

        <footer className="text-center">
          <p className="font-body text-body-sm text-on-surface-variant">
            Single sign-on via GitHub OAuth · Every fix approval is recorded with your identity and timestamp
          </p>
        </footer>
      </main>
    </div>
  );
}
