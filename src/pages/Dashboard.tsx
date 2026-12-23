import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Network,
  BookOpen,
  FlaskConical,
  BookMarked,
  CheckCircle2,
  Layers,
  Target,
  TrendingUp,
  RotateCcw,
  Route,
} from 'lucide-react';
import { MODULES } from '@/data/modules';
import { getTopicById } from '@/data/topics';
import { useProgress } from '@/hooks/useProgress';
import { ModuleCard } from '@/components/common/ModuleCard';
import { ProgressBar } from '@/components/common/ProgressBar';

export default function Dashboard() {
  const { overall, getModuleStats, lastVisitedTopicId, lastVisitedModuleId, resetAllProgress } =
    useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const resumeTopic = lastVisitedTopicId ? getTopicById(lastVisitedTopicId) : undefined;
  const resumeHref = resumeTopic
    ? `/learn/${resumeTopic.moduleId}?topic=${resumeTopic.id}`
    : lastVisitedModuleId
      ? `/learn/${lastVisitedModuleId}`
      : '/learn/fundamentals';

  const statsCards = [
    {
      label: 'Total Modules',
      value: overall.totalModules,
      sub: 'Guided learning path',
      color: '#A78BFA',
      Icon: Layers,
    },
    {
      label: 'Completed Modules',
      value: overall.completedModules,
      sub: `${overall.completedTopics} of ${overall.totalTopics} topics done`,
      color: '#86EFAC',
      Icon: CheckCircle2,
    },
    {
      label: 'Total Topics',
      value: overall.totalTopics,
      sub: 'With quizzes & code',
      color: '#67E8F9',
      Icon: Target,
    },
    {
      label: 'Learning Progress',
      value: `${Math.round(overall.topicPercentage)}%`,
      sub: 'Saved locally in browser',
      color: '#FDBA74',
      Icon: TrendingUp,
    },
  ];

  const shortcuts = [
    {
      to: '/architecture',
      title: 'Interactive Architecture',
      description: 'Explore all 11 connected levels from prompt to rendered UI.',
      color: '#A78BFA',
      Icon: Network,
    },
    {
      to: resumeHref,
      title: resumeTopic ? 'Resume Learning' : 'Learning Modules',
      description: resumeTopic
        ? `Pick up where you left off: ${resumeTopic.title}`
        : 'Start Module 1 with beginner-friendly analogies and code.',
      color: '#67E8F9',
      Icon: BookOpen,
    },
    {
      to: '/glossary',
      title: 'Important Concepts',
      description: 'Searchable glossary covering tokens, Q/K/V, KV cache, RAG & more.',
      color: '#86EFAC',
      Icon: BookMarked,
    },
    {
      to: '/playground',
      title: 'Practical Playground',
      description: 'Experiment with tokenization, attention, temperature, and streaming.',
      color: '#F9A8D4',
      Icon: FlaskConical,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 lg:space-y-10"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#181A23] via-[#171925] to-[#12131A] p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#A78BFA]/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#67E8F9]/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-1 text-xs font-medium text-[#A78BFA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
            Interactive Visual AI & LLM Platform
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-[#F4F4F5] sm:text-4xl lg:text-[42px]">
            Understand How AI Actually Works.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            From a simple text prompt to an intelligent response. Explore the technology behind
            modern AI systems.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/architecture"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#101116] transition hover:bg-[#b89ffd]"
            >
              <Network className="h-4 w-4" />
              Explore AI Architecture
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/journey"
              className="inline-flex items-center gap-2 rounded-xl border border-[#67E8F9]/35 bg-[#67E8F9]/12 px-4 py-2.5 text-sm font-medium text-[#67E8F9] transition hover:bg-[#67E8F9]/20"
            >
              <Route className="h-4 w-4" />
              Live Prompt Journey
            </Link>
            <Link
              to="/playground"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#F4F4F5] transition hover:bg-white/[0.08]"
            >
              <FlaskConical className="h-4 w-4 text-[#F9A8D4]" />
              Playground
            </Link>
          </div>
        </div>
      </section>

      {/* Learning Statistics */}
      <section aria-label="Learning statistics" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.Icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.08] bg-[#181A23] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#A1A1AA]">{stat.label}</span>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${stat.color}16`, color: stat.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 font-mono text-2xl font-semibold text-[#F4F4F5]">
                {stat.value}
              </div>
              <p className="mt-1 text-[11px] text-[#71717A]">{stat.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Quick Navigation */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F4F4F5]">Quick Start</h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((item) => {
            const Icon = item.Icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-2xl border border-white/[0.08] bg-[#181A23] p-4 transition hover:border-white/[0.16] hover:bg-[#202330]"
              >
                <div
                  className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${item.color}18`, color: item.color }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F4F4F5]">{item.title}</h3>
                  <ArrowRight className="h-3.5 w-3.5 text-[#71717A] transition group-hover:translate-x-0.5 group-hover:text-[#F4F4F5]" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{item.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Learning Roadmap */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-[#151720] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
              Guided Curriculum
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
              Learning Roadmap
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Eight connected modules taking you from AI basics to full-stack streaming applications.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#101116] px-3.5 py-2 text-center">
              <div className="font-mono text-xs font-semibold text-[#F4F4F5]">
                ~{Math.round(MODULES.reduce((s, m) => s + m.estimatedMinutes, 0) / 60 * 10) / 10} hrs
              </div>
              <div className="text-[10px] text-[#71717A]">Total est.</div>
            </div>
            <div className="w-40 rounded-xl border border-white/[0.08] bg-[#101116] px-3.5 py-2">
              <ProgressBar value={overall.topicPercentage} color="green" showLabel label="Path" />
            </div>
            {(overall.completedTopics > 0 || lastVisitedTopicId) && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-[#A1A1AA] transition hover:border-[#F9A8D4]/40 hover:text-[#F9A8D4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Track 1: Core Foundations & Model Internals */}
        {[
          {
            label: 'Track 01',
            title: 'Foundations & Model Internals',
            subtitle: 'Understand how prompts turn into vectors and flow through Transformer attention.',
            accent: '#A78BFA',
            gradient: 'linear-gradient(90deg, #A78BFA, #67E8F9, #FDBA74, #F9A8D4)',
            slice: MODULES.slice(0, 4),
          },
          {
            label: 'Track 02',
            title: 'Training, Systems & Production AI',
            subtitle: 'Learn how models decode, scale with KV cache, retrieve facts, and stream to React.',
            accent: '#86EFAC',
            gradient: 'linear-gradient(90deg, #86EFAC, #93C5FD, #FDE68A, #67E8F9)',
            slice: MODULES.slice(4, 8),
          },
        ].map((track) => (
          <div key={track.label} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5">
                <span
                  className="rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    borderColor: `${track.accent}40`,
                    backgroundColor: `${track.accent}14`,
                    color: track.accent,
                  }}
                >
                  {track.label}
                </span>
                <h3 className="text-sm font-semibold text-[#F4F4F5]">{track.title}</h3>
              </div>
              <span className="text-xs text-[#71717A]">{track.subtitle}</span>
            </div>

            <div className="relative">
              {/* Subtle connecting spine line behind cards on desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-10 hidden h-[2px] rounded-full opacity-25 xl:block"
                style={{ backgroundImage: track.gradient }}
              />

              <div className="relative z-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {track.slice.map((mod) => {
                  const stats = getModuleStats(mod.id);
                  return (
                    <ModuleCard
                      key={mod.id}
                      module={mod}
                      completedTopics={stats.completedTopics}
                      totalTopics={stats.totalTopics}
                      percentage={stats.percentage}
                      isCompleted={stats.isCompleted}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Reset Progress Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#181A23] p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-[#F4F4F5]">Reset all learning progress?</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
              This will clear all completed topics, quiz scores, and your last visited lesson from
              local storage. This action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#F9A8D4] px-3.5 py-2 text-xs font-semibold text-[#101116] hover:bg-[#fbc0df]"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
