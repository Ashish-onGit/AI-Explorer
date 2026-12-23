import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Network,
  BookOpen,
  FlaskConical,
  BookMarked,
  Sparkles,
  CheckCircle2,
  Route,
} from 'lucide-react';
import { MODULES } from '@/data/modules';
import { useProgress } from '@/hooks/useProgress';
import { getAccent } from '@/utils/colors';
import { ProgressBar } from '@/components/common/ProgressBar';

export const PRIMARY_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/architecture', label: 'Architecture Explorer', icon: Network },
  { to: '/journey', label: 'Prompt Journey', icon: Route },
  { to: '/learn/fundamentals', label: 'Learning Modules', icon: BookOpen, matchPrefix: '/learn' },
  { to: '/playground', label: 'Interactive Playground', icon: FlaskConical },
  { to: '/glossary', label: 'Technical Glossary', icon: BookMarked },
];

export function AppSidebar() {
  const { overall, getModuleStats } = useProgress();
  const location = useLocation();

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#14161E] lg:sticky lg:top-0 lg:flex">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 border-b border-white/[0.07] px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#A78BFA]/30 to-[#67E8F9]/25 text-[#F4F4F5] ring-1 ring-white/15">
          <Sparkles className="h-4 w-4 text-[#A78BFA]" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight text-[#F4F4F5]">AI Explorer</div>
          <div className="text-[10px] text-[#71717A]">Interactive LLM Learning</div>
        </div>
      </div>

      {/* Primary Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Main navigation" className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) => {
                  const active =
                    isActive ||
                    (item.matchPrefix ? location.pathname.startsWith(item.matchPrefix) : false);
                  return `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                    active
                      ? 'bg-[#A78BFA]/12 text-[#F4F4F5] ring-1 ring-[#A78BFA]/25'
                      : 'text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]'
                  }`;
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Quick Module Links */}
        <div className="mt-6">
          <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
            Learning Path
          </div>
          <ul className="space-y-0.5">
            {MODULES.map((mod) => {
              const stats = getModuleStats(mod.id);
              const accent = getAccent(mod.color);
              return (
                <li key={mod.id}>
                  <NavLink
                    to={`/learn/${mod.id}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs transition ${
                        isActive
                          ? 'bg-white/[0.07] text-[#F4F4F5]'
                          : 'text-[#A1A1AA] hover:bg-white/[0.03] hover:text-[#F4F4F5]'
                      }`
                    }
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: stats.isCompleted ? '#86EFAC' : accent.hex }}
                    />
                    <span className="truncate flex-1">{mod.shortTitle}</span>
                    {stats.isCompleted ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-[#86EFAC]" />
                    ) : (
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {stats.completedTopics}/{stats.totalTopics}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Progress Footer */}
      <div className="border-t border-white/[0.07] p-4">
        <div className="rounded-xl border border-white/[0.07] bg-[#181A23] p-3">
          <ProgressBar
            value={overall.topicPercentage}
            color="purple"
            showLabel
            label="Overall Progress"
          />
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#71717A]">
            <span>
              {overall.completedTopics}/{overall.totalTopics} topics
            </span>
            <span>
              {overall.completedModules}/{overall.totalModules} modules
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
