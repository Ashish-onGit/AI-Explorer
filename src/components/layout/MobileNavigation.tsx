import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { PRIMARY_NAV } from './AppSidebar';
import { MODULES } from '@/data/modules';
import { useProgress } from '@/hooks/useProgress';
import { getAccent } from '@/utils/colors';
import { ProgressBar } from '@/components/common/ProgressBar';

export function MobileNavigation() {
  const open = useUIStore((s) => s.mobileMenuOpen);
  const setOpen = useUIStore((s) => s.setMobileMenuOpen);
  const { overall, getModuleStats } = useProgress();
  const location = useLocation();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.1] bg-[#14161E] shadow-2xl"
          >
            <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#A78BFA]/20 text-[#A78BFA]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-[#F4F4F5]">AI Explorer</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <nav className="space-y-1">
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.exact}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => {
                        const active =
                          isActive ||
                          (item.matchPrefix
                            ? location.pathname.startsWith(item.matchPrefix)
                            : false);
                        return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          active
                            ? 'bg-[#A78BFA]/12 text-[#F4F4F5] ring-1 ring-[#A78BFA]/25'
                            : 'text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]'
                        }`;
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-6">
                <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Modules
                </div>
                <ul className="space-y-0.5">
                  {MODULES.map((mod) => {
                    const stats = getModuleStats(mod.id);
                    const accent = getAccent(mod.color);
                    return (
                      <li key={mod.id}>
                        <NavLink
                          to={`/learn/${mod.id}`}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition ${
                              isActive
                                ? 'bg-white/[0.08] text-[#F4F4F5]'
                                : 'text-[#A1A1AA] hover:bg-white/[0.04]'
                            }`
                          }
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: stats.isCompleted ? '#86EFAC' : accent.hex }}
                          />
                          <span className="flex-1 truncate">{mod.title}</span>
                          {stats.isCompleted && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#86EFAC]" />
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="border-t border-white/[0.07] p-4">
              <ProgressBar
                value={overall.topicPercentage}
                color="purple"
                showLabel
                label="Overall Progress"
              />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
