import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Language, SeverityLevel, SupplyStatus } from '../types/aquagrid';

export function supplyStatusToSeverity(status: SupplyStatus): SeverityLevel {
  if (status === 'available') return 'nominal';
  if (status === 'low_supply') return 'warning';
  return 'critical';
}

export function StatusBadgeText({
  severity,
  lang,
  labelOverride,
}: {
  severity: SeverityLevel;
  lang: Language;
  labelOverride?: string;
}) {
  const defaultLabels: Record<SeverityLevel, { en: string; hi: string }> = {
    nominal: { en: 'Available', hi: 'उपलब्ध' },
    warning: { en: 'Low Supply', hi: 'कम आपूर्ति' },
    critical: { en: 'Interrupted', hi: 'बाधित' },
  };

  const colorClass: Record<SeverityLevel, string> = {
    nominal: 'text-emerald-700 dark:text-emerald-300',
    warning: 'text-amber-700 dark:text-amber-300',
    critical: 'text-red-700 dark:text-red-300',
  };

  const Icon =
    severity === 'nominal' ? CheckCircle2 : severity === 'warning' ? AlertTriangle : ShieldAlert;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass[severity]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{labelOverride ?? defaultLabels[severity][lang]}</span>
    </span>
  );
}
