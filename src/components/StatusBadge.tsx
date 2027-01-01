import {
  AlertCircle,
  Ban,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Info,
  RefreshCw,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { getStatusStyle, type AnyStatus } from '../utils/statusStyles';

interface StatusBadgeProps {
  status: AnyStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const { containerClass, iconName } = getStatusStyle(status);
  const iconClass = compact ? 'w-3.5 h-3.5 shrink-0' : 'w-[15px] h-[15px] shrink-0';

  const renderIcon = () => {
    switch (iconName) {
      case 'rate_review':
        return <ClipboardCheck className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'terminal':
        return <Terminal className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'error':
        return <AlertCircle className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'info':
        return <Info className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'psychology':
        return <BrainCircuit className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'check_circle':
        return <CheckCircle2 className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'replay':
        return <RotateCcw className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'block':
        return <Ban className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'help':
        return <HelpCircle className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
      case 'sync':
        return <RefreshCw className={iconClass} strokeWidth={1.8} aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm font-label whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-label-sm' : 'px-2.5 py-1 text-label-md'
      } ${containerClass}`}
    >
      {renderIcon()}
      <span>{status}</span>
    </span>
  );
}
