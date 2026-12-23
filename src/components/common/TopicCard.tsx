import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ArrowUpRight } from 'lucide-react';
import { LearningTopic } from '@/types/learning';

interface TopicCardProps {
  topic: LearningTopic;
  completed?: boolean;
  compact?: boolean;
}

const DIFFICULTY_STYLES = {
  beginner: 'text-[#86EFAC] bg-[#86EFAC]/10 border-[#86EFAC]/25',
  intermediate: 'text-[#67E8F9] bg-[#67E8F9]/10 border-[#67E8F9]/25',
  advanced: 'text-[#FDBA74] bg-[#FDBA74]/10 border-[#FDBA74]/25',
};

export function TopicCard({ topic, completed = false, compact = false }: TopicCardProps) {
  return (
    <Link
      to={`/learn/${topic.moduleId}?topic=${topic.id}`}
      className={`group flex flex-col rounded-xl border border-white/[0.08] bg-[#181A23] transition hover:border-white/[0.16] hover:bg-[#202330] ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {completed && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#86EFAC]" />}
          <span className="text-sm font-medium text-[#F4F4F5] group-hover:text-white">
            {topic.title}
          </span>
        </div>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#71717A] transition group-hover:text-[#A78BFA]" />
      </div>

      {!compact && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
          {topic.description}
        </p>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${DIFFICULTY_STYLES[topic.difficulty]}`}
        >
          {topic.difficulty}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#71717A]">
          <Clock className="h-3 w-3" />
          {topic.estimatedMinutes} min
        </span>
      </div>
    </Link>
  );
}
