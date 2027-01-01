export type ActiveFailureStatus =
  | 'Awaiting review'
  | 'Collecting logs'
  | 'Diagnosing'
  | 'Generating fix'
  | 'Validating'
  | 'Validation failed'
  | 'Explanation only'
  | 'Analysis error'
  | 'Applying fix'
  | 'Apply failed'
  | 'Verifying'
  | 'Verification unknown';

export type OutcomeStatus =
  | 'Recovered'
  | 'Still failing'
  | 'Rejected'
  | 'Verification unknown';

export type FailureCategory =
  | 'Dependency'
  | 'Build and compilation'
  | 'Test execution'
  | 'CI/CD configuration'
  | 'Other';

export interface LogLine {
  number: number;
  text: string;
  isError?: boolean;
  isMasked?: boolean;
}

export interface DiffLine {
  type: 'context' | 'removed' | 'added';
  lineNumber: number;
  content: string;
}

export interface AffectedFile {
  path: string;
  additions: number;
  deletions: number;
}

export interface SimilarPastFailure {
  runLabel: string;
  date: string;
  outcome: OutcomeStatus;
  summary: string;
}

export interface ActivityEntry {
  title: string;
  detail: string;
  timestamp: string;
}

export interface FailureItem {
  id: string;
  owner: string;
  repo: string;
  fullRepo: string;
  workflow: string;
  runNumber: number;
  branch: string;
  jobStep: string;
  category: FailureCategory;
  status: ActiveFailureStatus | OutcomeStatus;
  isActive: boolean;
  detectedAgo: string;
  detectedAt: string;
  githubUrl: string;
  stageIndex: number; // 0..6 (Logs, Diagnosis, Fix, Validation, Review, Apply, Verify)
  rootCauseTitle: string;
  rootCauseInlineCode?: string;
  rootCauseSuffix?: string;
  rootCauseDetail: string;
  logLines: LogLine[];
  similarFailures: SimilarPastFailure[];
  patchId: string | null;
  patchSummary: string;
  diffLines: DiffLine[];
  affectedFiles: AffectedFile[];
  validation: {
    status: 'passed' | 'failed' | 'pending' | 'skipped';
    duration: string;
    summaryLabel: string;
    dockerImage: string;
    command: string;
    output: string;
    note: string;
  };
  applyBranchName: string;
  decision?: {
    action: 'Approved' | 'Rejected';
    actor: string;
    timestamp: string;
    reason?: string;
  };
  activity: ActivityEntry[];
}

export interface HistoryItem {
  id: string;
  failureId: string;
  date: string;
  isoDate: string; // YYYY-MM-DD for range filter
  owner: string;
  repo: string;
  fullRepo: string;
  workflow: string;
  runNumber: number;
  category: FailureCategory;
  rootCauseSummary: string;
  validationStatus: 'Passed' | 'Failed' | 'Skipped';
  decision: 'Approved' | 'Rejected';
  actor: string;
  outcome: OutcomeStatus;
  rejectionReason?: string;
}

export type ConnectionStatus = 'Connected' | 'Needs attention';

export interface RepoSettings {
  baseImage: string;
  installCommand: string;
  buildCommand: string;
  testCommand: string;
  applyMethod: 'pr' | 'workflow';
  branchPrefix: string;
}

export interface RepositoryItem {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  connectionStatus: ConnectionStatus;
  webhookStatus: 'Active' | 'Failed';
  lastWebhookLabel: string;
  lastWebhookError: boolean;
  visibility: 'Private' | 'Internal' | 'Public';
  language: string;
  settings: RepoSettings;
}

export interface AvailableGitHubRepo {
  fullName: string;
  owner: string;
  name: string;
  visibility: 'Private' | 'Internal' | 'Public';
  language: string;
  workflowDetected: boolean;
  defaultBaseImage: string;
  defaultInstallCmd: string;
  defaultBuildCmd: string;
  defaultTestCmd: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  initials: string;
  provider: string;
}

export type AppRoute =
  | { page: 'sign-in' }
  | { page: 'failures'; repoFilter?: string }
  | { page: 'failure-review'; failureId: string }
  | { page: 'history' }
  | { page: 'repositories' }
  | { page: 'connect-repository'; reconnectRepo?: string }
  | { page: 'repository-settings'; owner: string; repo: string };
