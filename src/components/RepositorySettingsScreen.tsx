import { useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { RepoSettings, RepositoryItem } from '../types/autocure';

interface RepositorySettingsScreenProps {
  repository: RepositoryItem;
  onBack: () => void;
  onSave: (repoId: string, settings: RepoSettings) => void;
  onReconnect?: (fullName: string) => void;
}

export function RepositorySettingsScreen({
  repository,
  onBack,
  onSave,
  onReconnect,
}: RepositorySettingsScreenProps) {
  const [baseImage, setBaseImage] = useState(repository.settings.baseImage);
  const [installCommand, setInstallCommand] = useState(repository.settings.installCommand);
  const [buildCommand, setBuildCommand] = useState(repository.settings.buildCommand);
  const [testCommand, setTestCommand] = useState(repository.settings.testCommand);
  const [applyMethod, setApplyMethod] = useState<'pr' | 'workflow'>(
    repository.settings.applyMethod
  );
  const [branchPrefix, setBranchPrefix] = useState(repository.settings.branchPrefix);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    const trimmedImage = baseImage.trim();
    const trimmedBuild = buildCommand.trim();
    const trimmedTest = testCommand.trim();
    const trimmedPrefix = branchPrefix.trim();

    if (!trimmedImage) {
      setErrorMsg('Environment / Base image is required.');
      setSavedToast(false);
      return;
    }
    if (!trimmedBuild && !trimmedTest) {
      setErrorMsg('Provide at least one of Build command or Test command.');
      setSavedToast(false);
      return;
    }
    if (!trimmedPrefix) {
      setErrorMsg('Fix branch prefix is required.');
      setSavedToast(false);
      return;
    }

    setErrorMsg(null);
    setSaving(true);
    setSavedToast(false);

    window.setTimeout(() => {
      onSave(repository.id, {
        baseImage: trimmedImage,
        installCommand: installCommand.trim(),
        buildCommand: trimmedBuild,
        testCommand: trimmedTest,
        applyMethod,
        branchPrefix: trimmedPrefix,
      });
      setSaving(false);
      setSavedToast(true);
    }, 350);
  };

  return (
    <main className="flex-1 w-full max-w-[840px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg font-semibold text-on-surface">
            Repository settings
          </h1>
          <p className="font-code text-code-md text-on-surface-variant">{repository.fullName}</p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low ac-transition self-start sm:self-auto whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to repositories</span>
        </button>
      </section>

      {/* Read-only Connection Summary */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg font-semibold text-on-surface">
            Connection summary
          </h2>
          {repository.webhookStatus === 'Failed' && onReconnect && (
            <button
              type="button"
              onClick={() => onReconnect(repository.fullName)}
              className="font-label text-label-md text-warning hover:underline whitespace-nowrap"
            >
              Reconnect webhook
            </button>
          )}
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Owner</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">{repository.owner}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Repository</dt>
            <dd className="font-code text-code-sm text-on-surface mt-0.5">{repository.name}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">GitHub status</dt>
            <dd className="mt-0.5">
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                <CheckCircle2 className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                <span>Connected</span>
              </span>
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-on-surface-variant">Webhook status</dt>
            <dd className="mt-0.5">
              {repository.webhookStatus === 'Active' ? (
                <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                  <CheckCircle2 className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                  <span>Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-label text-label-sm text-warning">
                  <AlertTriangle className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
                  <span>Failed</span>
                </span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Validation Environment Form */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-title-lg font-semibold text-on-surface">
            Validation environment
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Commands run inside an isolated Docker sandbox. Do not enter production secrets or API keys.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <label htmlFor="base-image" className="font-label text-label-md text-on-surface">
              Environment / Base image <span className="text-error">*</span>
            </label>
            <input
              id="base-image"
              type="text"
              value={baseImage}
              onChange={(e) => {
                setBaseImage(e.target.value);
                setSavedToast(false);
              }}
              placeholder="python:3.12-slim"
              className="w-full rounded font-code text-code-sm py-2 px-3"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              Container image used to build and test candidate patches.
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="install-cmd" className="font-label text-label-md text-on-surface">
              Install command (optional)
            </label>
            <input
              id="install-cmd"
              type="text"
              value={installCommand}
              onChange={(e) => {
                setInstallCommand(e.target.value);
                setSavedToast(false);
              }}
              placeholder="pip install -r requirements.txt"
              className="w-full rounded font-code text-code-sm py-2 px-3"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              Installs project dependencies before running build or test commands.
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="build-cmd" className="font-label text-label-md text-on-surface">
              Build command
            </label>
            <input
              id="build-cmd"
              type="text"
              value={buildCommand}
              onChange={(e) => {
                setBuildCommand(e.target.value);
                setSavedToast(false);
              }}
              placeholder="e.g. python -m compileall app/"
              className="w-full rounded font-code text-code-sm py-2 px-3"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              At least one of Build command or Test command must be provided.
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="test-cmd" className="font-label text-label-md text-on-surface">
              Test command
            </label>
            <input
              id="test-cmd"
              type="text"
              value={testCommand}
              onChange={(e) => {
                setTestCommand(e.target.value);
                setSavedToast(false);
              }}
              placeholder="pytest tests/"
              className="w-full rounded font-code text-code-sm py-2 px-3"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              Runs automated tests to verify the patch before requesting review.
            </span>
          </div>
        </div>
      </section>

      {/* Git Workflow Configuration */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg font-semibold text-on-surface">
          Git workflow
        </h2>

        <fieldset className="flex flex-col gap-gutter-sm">
          <legend className="font-label text-label-md text-on-surface mb-1">
            Apply method
          </legend>
          <label
            className={`flex items-start gap-gutter-sm p-gutter-sm rounded border cursor-pointer ac-transition ${
              applyMethod === 'pr'
                ? 'border-primary bg-surface-container-low'
                : 'border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            <input
              type="radio"
              name="apply-method"
              value="pr"
              checked={applyMethod === 'pr'}
              onChange={() => {
                setApplyMethod('pr');
                setSavedToast(false);
              }}
              className="mt-0.5 accent-primary shrink-0"
            />
            <div>
              <span className="block font-body text-title-md font-semibold text-on-surface">
                Create a fix branch and pull request
              </span>
              <span className="block font-body text-body-sm text-on-surface-variant">
                Default. Opens a pull request against the failing branch for team review and merge.
              </span>
            </div>
          </label>

          <label
            className={`flex items-start gap-gutter-sm p-gutter-sm rounded border cursor-pointer ac-transition ${
              applyMethod === 'workflow'
                ? 'border-primary bg-surface-container-low'
                : 'border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            <input
              type="radio"
              name="apply-method"
              value="workflow"
              checked={applyMethod === 'workflow'}
              onChange={() => {
                setApplyMethod('workflow');
                setSavedToast(false);
              }}
              className="mt-0.5 accent-primary shrink-0"
            />
            <div>
              <span className="block font-body text-title-md font-semibold text-on-surface">
                Apply using the configured Git workflow
              </span>
              <span className="block font-body text-body-sm text-on-surface-variant">
                Commits directly to the repository&rsquo;s configured target branch after approval.
              </span>
            </div>
          </label>
        </fieldset>

        <div className="flex flex-col gap-1">
          <label htmlFor="branch-prefix" className="font-label text-label-md text-on-surface">
            Fix branch prefix <span className="text-error">*</span>
          </label>
          <input
            id="branch-prefix"
            type="text"
            value={branchPrefix}
            onChange={(e) => {
              setBranchPrefix(e.target.value);
              setSavedToast(false);
            }}
            className="w-full max-w-xs rounded font-code text-code-sm py-2 px-3"
          />
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-error-container text-on-error-container"
        >
          <AlertTriangle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="font-label text-label-md">{errorMsg}</span>
        </div>
      )}

      {savedToast && (
        <div
          role="status"
          className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-success-container text-on-success-container"
        >
          <CheckCircle2 className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="font-label text-label-md">Repository settings saved.</span>
        </div>
      )}

      <footer className="flex items-center justify-end gap-gutter-sm pb-gutter-lg">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low ac-transition"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className={`inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container ac-transition ${
            saving ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {saving ? 'Saving...' : 'Save settings'}
        </button>
      </footer>
    </main>
  );
}
