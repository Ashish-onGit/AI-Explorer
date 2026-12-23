import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, BookOpen } from 'lucide-react';
import { LearningModule } from '@/types/learning';
import { getAccent } from '@/utils/colors';
import { ModuleIcon } from './ModuleIcon';
import { ProgressBar } from './ProgressBar';

interface ModuleCardProps {
  module: LearningModule;
  completedTopics: number;
  totalTopics: number;
  percentage: number;
  isCompleted: boolean;
}

export function ModuleCard({
  module,
  completedTopics,
  totalTopics,
  percentage,
  isCompleted,
}: ModuleCardProps) {
  const accent = getAccent(module.color);

  return (
    <Link
      to={`/learn/${module.id}`}
      className="group relative flex h-full flex-col rounded-2xl border border-white/[0.08] bg-[#202330] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.16] hover:bg-[#252938]"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl border"
          style={{
            backgroundColor: `${accent.hex}14`,
            borderColor: `${accent.hex}38`,
            color: accent.hex,
          }}
        >
          <ModuleIcon name={module.icon} className="h-5 w-5" />
        </div>

        <div className="flex items-center gap-2">
          <span
            className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium"
            style={{
              backgroundColor: `${accent.hex}10`,
              borderColor: `${accent.hex}30`,
              color: accent.hex,
            }}
          >
            Module {String(module.number).padStart(2, '0')}
          </span>
          {isCompleted && (
            <span
              title="Module completed"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#86EFAC]/15 text-[#86EFAC]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>

      <h3 className="text-[16px] font-semibold leading-snug text-[#F4F4F5] transition group-hover:text-white">
        {module.title}
      </h3>
      <p className="mt-2 flex-1 text-xs leading-relaxed text-[#A1A1AA]">{module.description}</p>

      <div className="mt-5 space-y-3 border-t border-white/[0.06] pt-4">
        <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {completedTopics}/{totalTopics} topics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />~{module.estimatedMinutes} min
          </span>
        </div>

        <ProgressBar value={percentage} color={module.color} />

        <div className="flex items-center justify-between pt-0.5 text-xs font-medium">
          <span style={{ color: isCompleted ? '#86EFAC' : accent.hex }}>
            {isCompleted
              ? 'Review module'
              : completedTopics > 0
                ? 'Continue learning'
                : 'Start learning'}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA] transition group-hover:translate-x-0.5 group-hover:text-[#F4F4F5]" />
        </div>
      </div>
    </Link>
  );
}
