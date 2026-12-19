import { motion } from 'framer-motion';
import type { RiskLevel } from '@/types';
import { riskColorHex } from '@/utils/cn';
import { RiskBadge } from './RiskBadge';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  uncertaintyScore?: number;
  label?: string;
}

export function RiskGauge({ score, level, uncertaintyScore, label }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = riskColorHex(level);
  const radius = 72;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-32 w-48">
        <svg viewBox="0 0 180 104" className="h-full w-full overflow-visible">
          <path
            d="M 18 92 A 72 72 0 0 1 162 92"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <motion.path
            d="M 18 92 A 72 72 0 0 1 162 92"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ filter: `drop-shadow(0 0 10px ${color}88)` }}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
          <span className="text-3xl font-extrabold tabular-nums text-white">{clamped}</span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {label ?? 'Risk Score / 100'}
          </span>
        </div>
      </div>
      <RiskBadge level={level} className="mt-1" />
      {uncertaintyScore !== undefined && (
        <p className="mt-2 text-[11px] text-slate-400">
          Evidence uncertainty: <strong className="text-slate-200">{Math.round(uncertaintyScore * 100)}%</strong>
        </p>
      )}
    </div>
  );
}
