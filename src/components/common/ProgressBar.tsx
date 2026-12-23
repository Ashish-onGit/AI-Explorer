import { motion } from 'framer-motion';
import { AccentColor } from '@/types/learning';
import { getAccent } from '@/utils/colors';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: AccentColor;
  height?: 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
}

export function ProgressBar({
  value,
  color = 'purple',
  height = 'sm',
  showLabel = false,
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const accent = getAccent(color);

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between text-xs text-[#A1A1AA]">
          <span>{label ?? 'Progress'}</span>
          <span className="font-mono text-[#F4F4F5]">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-white/[0.06] ${
          height === 'md' ? 'h-2.5' : 'h-1.5'
        }`}
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: accent.hex }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
