import type { ActiveFailureStatus, OutcomeStatus } from '../types/autocure';

export type AnyStatus = ActiveFailureStatus | OutcomeStatus;

export interface StatusStyle {
  containerClass: string;
  iconName:
    | 'rate_review'
    | 'terminal'
    | 'error'
    | 'info'
    | 'psychology'
    | 'check_circle'
    | 'replay'
    | 'block'
    | 'help'
    | 'sync';
}

export function getStatusStyle(status: AnyStatus): StatusStyle {
  switch (status) {
    case 'Awaiting review':
      return {
        containerClass: 'bg-info-container text-on-info-container',
        iconName: 'rate_review',
      };
    case 'Validating':
    case 'Applying fix':
    case 'Verifying':
    case 'Generating fix':
    case 'Collecting logs':
      return {
        containerClass: 'bg-secondary-container text-on-secondary-container',
        iconName: 'terminal',
      };
    case 'Validation failed':
    case 'Analysis error':
    case 'Apply failed':
      return {
        containerClass: 'bg-error-container text-on-error-container',
        iconName: 'error',
      };
    case 'Still failing':
      return {
        containerClass: 'bg-error-container text-on-error-container',
        iconName: 'replay',
      };
    case 'Explanation only':
      return {
        containerClass: 'bg-warning-container text-on-warning-container',
        iconName: 'info',
      };
    case 'Verification unknown':
      return {
        containerClass: 'bg-warning-container text-on-warning-container',
        iconName: 'help',
      };
    case 'Diagnosing':
      return {
        containerClass: 'bg-surface-container text-on-surface',
        iconName: 'psychology',
      };
    case 'Recovered':
      return {
        containerClass: 'bg-success-container text-on-success-container',
        iconName: 'check_circle',
      };
    case 'Rejected':
      return {
        containerClass: 'bg-surface-container text-on-surface-variant',
        iconName: 'block',
      };
    default:
      return {
        containerClass: 'bg-surface-container text-on-surface-variant',
        iconName: 'info',
      };
  }
}

export const ACTIVE_STATUS_OPTIONS: ActiveFailureStatus[] = [
  'Awaiting review',
  'Collecting logs',
  'Diagnosing',
  'Generating fix',
  'Validating',
  'Validation failed',
  'Explanation only',
  'Analysis error',
  'Applying fix',
  'Apply failed',
  'Verifying',
  'Verification unknown',
];

export const FAILURE_CATEGORY_OPTIONS = [
  'Dependency',
  'Build and compilation',
  'Test execution',
  'CI/CD configuration',
  'Other',
] as const;

export const OUTCOME_OPTIONS: OutcomeStatus[] = [
  'Recovered',
  'Still failing',
  'Rejected',
  'Verification unknown',
];
