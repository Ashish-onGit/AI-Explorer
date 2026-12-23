import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  ListTree,
  Network,
  X,
} from 'lucide-react';
import { MODULES, getModuleById } from '@/data/modules';
import { getAdjacentTopics, getTopicsByModule } from '@/data/topics';
import { getQuizzesForTopic } from '@/data/quizzes';
import { useProgress } from '@/hooks/useProgress';
import { getAccent } from '@/utils/colors';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProgressBar } from '@/components/common/ProgressBar';
import { ModuleIcon } from '@/components/common/ModuleIcon';
import { DiagramContainer } from '@/components/common/DiagramContainer';
import { ConceptCallout } from '@/components/common/ConceptCallout';
import { FormulaBlock } from '@/components/common/FormulaBlock';
import { CodeBlock } from '@/components/common/CodeBlock';
import { MarkdownRenderer } from '@/components/common/MarkdownRenderer';
import { CompletionButton } from '@/components/common/CompletionButton';
import { ExplanationLevels } from '@/components/lessons/ExplanationLevels';
import { QuizCard } from '@/components/lessons/QuizCard';
import { RelatedTopics } from '@/components/lessons/RelatedTopics';
import { TableOfContents, TocItem } from '@/components/lessons/TableOfContents';
import { LessonSectionBlock } from '@/components/lessons/LessonSectionBlock';

export default function Lesson() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [topicDrawerOpen, setTopicDrawerOpen] = useState(false);

  const {
    isTopicComplete,
    toggleTopicComplete,
    getModuleStats,
    setLastVisited,
  } = useProgress();

  const module = getModuleById(moduleId ?? '') ?? MODULES[0];
  const moduleTopics = getTopicsByModule(module.id);
  const requestedTopicId = searchParams.get('topic');
  const activeTopic =
    moduleTopics.find((t) => t.id === requestedTopicId) ?? moduleTopics[0];

  const accent = getAccent(module.color);
  const moduleStats = getModuleStats(module.id);
  const quizzes = activeTopic ? getQuizzesForTopic(activeTopic.id) : [];
  const { prev, next } = activeTopic ? getAdjacentTopics(activeTopic.id) : {};

  useEffect(() => {
    if (activeTopic) {
      setLastVisited(module.id, activeTopic.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [module.id, activeTopic?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeTopic) {
    return (
      <div className="py-16 text-center text-sm text-[#A1A1AA]">
        Module not found.{' '}
        <Link to="/" className="text-[#A78BFA] underline">
          Return home
        </Link>
      </div>
    );
  }

  const tocItems: TocItem[] = [
    { id: 'objective', label: '1. Learning Objective' },
    { id: 'progressive-levels', label: 'Progressive Depth' },
    { id: 'simple-explanation', label: '2. Simple Explanation' },
    { id: 'real-world', label: '3. Real-World Example' },
    { id: 'technical', label: '4. Technical Explanation' },
    { id: 'visual-flow', label: '5. Visual Pipeline' },
    { id: 'low-level-design', label: '6. Low-Level Design' },
    ...(activeTopic.formula ? [{ id: 'formula', label: 'Math Formula' }] : []),
    ...(activeTopic.codeExample ? [{ id: 'code', label: '7. Code Implementation' }] : []),
    { id: 'related-concepts', label: '8. Related Concepts' },
    ...(quizzes.length > 0 ? [{ id: 'knowledge-check', label: '9. Knowledge Check' }] : []),
  ];

  const selectTopic = (topicId: string) => {
    setSearchParams({ topic: topicId });
    setTopicDrawerOpen(false);
  };

  const TopicSidebarList = (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/[0.08] bg-[#181A23] p-3.5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${accent.hex}18`, color: accent.hex }}
          >
            <ModuleIcon name={module.icon} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase" style={{ color: accent.hex }}>
              Module {String(module.number).padStart(2, '0')}
            </div>
            <div className="truncate text-xs font-semibold text-[#F4F4F5]">
              {module.shortTitle}
            </div>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar
            value={moduleStats.percentage}
            color={module.color}
            showLabel
            label={`${moduleStats.completedTopics}/${moduleStats.totalTopics} done`}
          />
        </div>
      </div>

      <div>
        <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
          Topics in this module
        </div>
        <ul className="space-y-1">
          {moduleTopics.map((t, idx) => {
            const active = t.id === activeTopic.id;
            const done = isTopicComplete(t.id);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => selectTopic(t.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                    active
                      ? 'bg-[#202330] font-medium text-[#F4F4F5] ring-1 ring-white/[0.12]'
                      : 'text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86EFAC]" />
                  ) : (
                    <span
                      className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border font-mono text-[9px]"
                      style={{
                        borderColor: active ? accent.hex : 'rgba(255,255,255,0.2)',
                        color: active ? accent.hex : '#71717A',
                      }}
                    >
                      {idx + 1}
                    </span>
                  )}
                  <span className="leading-snug">{t.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-white/[0.07] pt-3">
        <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
          Switch Module
        </div>
        <div className="space-y-0.5">
          {MODULES.map((m) => (
            <Link
              key={m.id}
              to={`/learn/${m.id}`}
              onClick={() => setTopicDrawerOpen(false)}
              className={`block rounded-lg px-2.5 py-1.5 text-[11px] transition ${
                m.id === module.id
                  ? 'bg-white/[0.06] font-medium text-[#F4F4F5]'
                  : 'text-[#71717A] hover:bg-white/[0.03] hover:text-[#D4D4D8]'
              }`}
            >
              {m.number}. {m.shortTitle}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Desktop Left Topic Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
          {TopicSidebarList}
        </div>
      </aside>

      {/* Mobile Topic Drawer */}
      <AnimatePresence>
        {topicDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setTopicDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.1] bg-[#14161E] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F4F4F5]">Module Topics</span>
                <button
                  type="button"
                  onClick={() => setTopicDrawerOpen(false)}
                  className="rounded-md p-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
                  aria-label="Close topic menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{TopicSidebarList}</div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Center Lesson Content */}
      <motion.article
        key={activeTopic.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="min-w-0 flex-1 space-y-8"
      >
        <div>
          <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setTopicDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#181A23] px-3 py-1.5 text-xs font-medium text-[#F4F4F5]"
            >
              <ListTree className="h-3.5 w-3.5 text-[#A78BFA]" />
              Topics ({moduleTopics.length})
            </button>
            <CompletionButton
              completed={isTopicComplete(activeTopic.id)}
              onToggle={() => toggleTopicComplete(activeTopic.id)}
              label={isTopicComplete(activeTopic.id) ? 'Done' : 'Complete'}
            />
          </div>

          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: `Module ${module.number}: ${module.shortTitle}`, to: `/learn/${module.id}` },
              { label: activeTopic.title },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize"
              style={{
                borderColor: `${accent.hex}40`,
                backgroundColor: `${accent.hex}12`,
                color: accent.hex,
              }}
            >
              {activeTopic.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#A1A1AA]">
              <Clock className="h-3.5 w-3.5" />
              {activeTopic.estimatedMinutes} min read
            </span>
            {activeTopic.architectureNodeId && (
              <Link
                to={`/architecture?node=${activeTopic.architectureNodeId}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#A1A1AA] transition hover:border-[#A78BFA]/40 hover:text-[#A78BFA]"
              >
                <Network className="h-3 w-3" />
                View in Architecture Map
              </Link>
            )}
            {activeTopic.playgroundTab && (
              <Link
                to={`/playground?tab=${activeTopic.playgroundTab}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#A1A1AA] transition hover:border-[#67E8F9]/40 hover:text-[#67E8F9]"
              >
                <FlaskConical className="h-3 w-3" />
                Try Simulation
              </Link>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F4F5] md:text-3xl">
            {activeTopic.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA] md:text-[15px]">
            {activeTopic.description}
          </p>
        </div>

        {/* Mobile Collapsible TOC */}
        <TableOfContents items={tocItems} mobileCollapsible />

        {/* 1. Learning Objective */}
        <LessonSectionBlock id="objective" number="01" title="Learning Objective" accentHex={accent.hex}>
          <ConceptCallout title="After completing this lesson, you will be able to:" variant="tip">
            {activeTopic.objective}
          </ConceptCallout>
        </LessonSectionBlock>

        {/* Progressive Depth Switcher */}
        <div id="progressive-levels" className="scroll-mt-24">
          <ExplanationLevels levels={activeTopic.levels} />
        </div>

        {/* 2. Simple Explanation */}
        <LessonSectionBlock id="simple-explanation" number="02" title="Simple Explanation" accentHex={accent.hex}>
          <div className="rounded-xl border border-white/[0.08] bg-[#181A23] p-4 md:p-5">
            <MarkdownRenderer content={activeTopic.simpleExplanation} />
          </div>
        </LessonSectionBlock>

        {/* 3. Real-World Example */}
        <LessonSectionBlock id="real-world" number="03" title="Real-World Example" accentHex={accent.hex}>
          <ConceptCallout title="Concrete Analogy & Example" variant="analogy">
            <MarkdownRenderer content={activeTopic.realWorldExample} />
          </ConceptCallout>
        </LessonSectionBlock>

        {/* 4. Technical Explanation */}
        <LessonSectionBlock id="technical" number="04" title="Technical Explanation" accentHex={accent.hex}>
          <div className="rounded-xl border border-white/[0.08] bg-[#181A23] p-4 md:p-5">
            <MarkdownRenderer content={activeTopic.technicalExplanation} />
          </div>
        </LessonSectionBlock>

        {activeTopic.callout && (
          <ConceptCallout title={activeTopic.callout.title} variant={activeTopic.callout.variant}>
            {activeTopic.callout.content}
          </ConceptCallout>
        )}

        {/* 5. Visual Explanation */}
        <LessonSectionBlock id="visual-flow" number="05" title="Visual Flow" accentHex={accent.hex}>
          <DiagramContainer
            title="Step-by-Step Mechanism"
            subtitle="Follow how data transforms at each stage."
            steps={activeTopic.pipeline}
            accentHex={accent.hex}
          />
        </LessonSectionBlock>

        {/* 6. Low-Level Design */}
        <LessonSectionBlock id="low-level-design" number="06" title="Low-Level Design" accentHex={accent.hex}>
          <div className="rounded-xl border border-white/[0.08] bg-[#14161F] p-4 font-mono text-xs leading-relaxed text-[#67E8F9]">
            <pre className="whitespace-pre-wrap">{activeTopic.lowLevelDesign}</pre>
          </div>
        </LessonSectionBlock>

        {activeTopic.formula && (
          <div id="formula" className="scroll-mt-24">
            <FormulaBlock data={activeTopic.formula} />
          </div>
        )}

        {/* 7. Code Implementation */}
        {activeTopic.codeExample && (
          <LessonSectionBlock id="code" number="07" title="Code Implementation" accentHex={accent.hex}>
            <CodeBlock data={activeTopic.codeExample} />
          </LessonSectionBlock>
        )}

        {/* 8. Related Concepts */}
        <RelatedTopics topicIds={activeTopic.relatedTopics} />

        {/* 9. Quick Knowledge Check */}
        <QuizCard topicId={activeTopic.id} questions={quizzes} />

        {/* 10. Mark Complete & Next/Prev */}
        <div className="flex flex-col gap-4 border-t border-white/[0.08] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#181A23] p-4">
            <div>
              <div className="text-sm font-semibold text-[#F4F4F5]">Finished this concept?</div>
              <div className="text-xs text-[#A1A1AA]">
                Save progress locally and keep building your roadmap.
              </div>
            </div>
            <CompletionButton
              completed={isTopicComplete(activeTopic.id)}
              onToggle={() => toggleTopicComplete(activeTopic.id)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link
                to={`/learn/${prev.moduleId}?topic=${prev.id}`}
                className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#181A23] p-4 transition hover:border-white/[0.16] hover:bg-[#202330]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#A1A1AA] transition group-hover:-translate-x-0.5" />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#71717A]">Previous topic</div>
                  <div className="truncate text-sm font-medium text-[#F4F4F5]">{prev.title}</div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {next && (
              <Link
                to={`/learn/${next.moduleId}?topic=${next.id}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#181A23] p-4 text-right transition hover:border-[#A78BFA]/40 hover:bg-[#202330]"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-[#71717A]">Next topic</div>
                  <div className="truncate text-sm font-medium text-[#F4F4F5]">{next.title}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#A78BFA] transition group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>
      </motion.article>

      {/* Desktop Right Table of Contents */}
      <aside className="hidden w-48 shrink-0 xl:block">
        <TableOfContents items={tocItems} />
      </aside>
    </div>
  );
}
