import { CheckCircle2, Circle } from 'lucide-react';
import { motion } from 'framer-motion';

interface CompletionButtonProps {
  completed: boolean;
  onToggle: () => void;
  label?: string;
}

export function CompletionButton({ completed, onToggle, label }: CompletionButtonProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
        completed
          ? 'border-[#86EFAC]/40 bg-[#86EFAC]/12 text-[#86EFAC] hover:bg-[#86EFAC]/20'
          : 'border-white/[0.12] bg-[#202330] text-[#F4F4F5] hover:border-[#A78BFA]/40 hover:bg-[#272B3A]'
      }`}
    >
      {completed ? (
        <CheckCircle2 className="h-4 w-4 text-[#86EFAC]" />
      ) : (
        <Circle className="h-4 w-4 text-[#A1A1AA]" />
      )}
      <span>{label ?? (completed ? 'Completed' : 'Mark as completed')}</span>
    </motion.button>
  );
}
