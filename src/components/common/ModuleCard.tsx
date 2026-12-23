import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, BookOpen, Circle } from 'lucide-react';
import { LearningModule } from '@/types/learning';
import { getTopicById } from '@/data/topics';
import { getAccent } from '@/utils/colors';
import { useProgress } from '@/hooks/useProgress';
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
  const { isTopicComplete } = useProgress();
  const numStr = String(module.number).padStart(2, '0');

  const previewTopics = module.topicIds
    .map((id) => getTopicById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <Link
      to={`/learn/${module.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#171923] p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-[#1C1F2B] hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.75)]"
      style={{
        backgroundImage: `radial-gradient(260px circle at 100% 0%, ${accent.hex}16, transparent 62%), linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 42%)`,
      }}
    >
      {/* Top gradient accent hairline */}
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, ${accent.hex}00 0%, ${accent.hex} 45%, ${accent.hex}00 100%)`,
        }}
      />

      {/* Hover tinted border glow */}
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-colors duration-300"
        style={{
          boxShadow: `inset 0 0 0 1px ${accent.hex}00`,
        }}
      />
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${accent.hex}4A`,
        }}
      />

      {/* Oversized faint editorial number watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-3 select-none font-mono text-[68px] font-bold leading-none tracking-tighter opacity-[0.045] transition-opacity duration-300 group-hover:opacity-[0.09]"
        style={{ color: accent.hex }}
      >
        {numStr}
      </span>

      {/* Header row */}
      <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105"
          style={{
            background: `linear-gradient(135deg, ${accent.hex}26 0%, ${accent.hex}0D 100%)`,
            borderColor: `${accent.hex}45`,
            color: accent.hex,
            boxShadow: `0 6px 18px -6px ${accent.hex}55`,
          }}
        >
          <ModuleIcon name={module.icon} className="h-5 w-5" />
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-wide"
            style={{
              backgroundColor: `${accent.hex}14`,
              borderColor: `${accent.hex}36`,
              color: accent.hex,
            }}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3 w-3 text-[#86EFAC]" />
            ) : (
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent.hex }}
              />
            )}
            MOD {numStr}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
            {module.category}
          </span>
        </div>
      </div>

      {/* Title & description */}
      <div className="relative z-10">
        <h3 className="text-[15.5px] font-semibold leading-snug tracking-tight text-[#F4F4F5] transition-colors group-hover:text-white">
          {module.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
          {module.description}
        </p>
      </div>

      {/* Topic checklist preview */}
      <ul className="relative z-10 mt-4 flex-1 space-y-1.5 rounded-xl border border-white/[0.05] bg-[#101116]/55 p-3">
        {previewTopics.slice(0, 4).map((topic) => {
          const done = isTopicComplete(topic.id);
          return (
            <li
              key={topic.id}
              className="flex items-center gap-2 text-[11.5px] leading-snug"
            >
              {done ? (
                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#86EFAC]" />
              ) : (
                <Circle
                  className="h-2.5 w-2.5 shrink-0 opacity-55"
                  style={{ color: accent.hex }}
                />
              )}
              <span
                className={`truncate ${
                  done ? 'text-[#D4D4D8] line-through decoration-white/25' : 'text-[#A1A1AA] group-hover:text-[#D4D4D8]'
                }`}
              >
                {topic.title}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Footer stats + progress + action */}
      <div className="relative z-10 mt-4 space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <BookOpen className="h-3 w-3 opacity-80" style={{ color: accent.hex }} />
            {completedTopics}/{totalTopics} done
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[#71717A]">
            <Clock className="h-3 w-3" />~{module.estimatedMinutes}m
          </span>
        </div>

        <ProgressBar value={percentage} color={isCompleted ? 'green' : module.color} />

        <div className="flex items-center justify-between pt-1">
          <span
            className="text-xs font-semibold transition-opacity group-hover:opacity-100"
            style={{ color: isCompleted ? '#86EFAC' : accent.hex }}
          >
            {isCompleted
              ? 'Review module'
              : completedTopics > 0
                ? 'Continue learning'
                : 'Start learning'}
          </span>

          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#D4D4D8] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[#101116]"
            style={{
              backgroundColor: undefined,
            }}
          >
            <ArrowRight
              className="h-3.5 w-3.5 transition-colors group-hover:text-white"
              style={{ color: accent.hex }}
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
