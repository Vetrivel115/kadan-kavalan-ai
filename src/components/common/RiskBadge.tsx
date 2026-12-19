import type { RiskLevel } from '@/types';
import { cn, riskBadgeStyles } from '@/utils/cn';
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  const Icon =
    level === 'HIGH RISK'
      ? ShieldAlert
      : level === 'MEDIUM RISK'
      ? AlertTriangle
      : level === 'LOW RISK'
      ? CheckCircle2
      : HelpCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide',
        riskBadgeStyles(level),
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {level}
    </span>
  );
}
