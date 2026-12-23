import { Link } from 'react-router-dom';
import { Menu, Search, Sparkles, Network } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useProgress } from '@/hooks/useProgress';

export function Header() {
  const toggleMobileMenu = useUIStore((s) => s.toggleMobileMenu);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const { overall } = useProgress();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#101116]/85 px-4 backdrop-blur-md lg:h-16 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleMobileMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181A23] text-[#F4F4F5] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <Link to="/" className="flex items-center gap-2 lg:hidden">
          <Sparkles className="h-4 w-4 text-[#A78BFA]" />
          <span className="text-sm font-semibold text-[#F4F4F5]">AI Explorer</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="hidden items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#181A23] px-3.5 py-2 text-xs text-[#A1A1AA] transition hover:border-white/[0.15] hover:text-[#F4F4F5] md:flex md:w-72 lg:w-80"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search topics, nodes, glossary...</span>
          <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181A23] text-[#A1A1AA] md:hidden"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#181A23] px-3 py-1 text-xs text-[#A1A1AA] sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#86EFAC]" />
          <span className="font-mono text-[#F4F4F5]">{Math.round(overall.topicPercentage)}%</span>
          <span>complete</span>
        </div>

        <Link
          to="/architecture"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/12 px-3 py-1.5 text-xs font-medium text-[#A78BFA] transition hover:bg-[#A78BFA]/20"
        >
          <Network className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Architecture Map</span>
        </Link>
      </div>
    </header>
  );
}
