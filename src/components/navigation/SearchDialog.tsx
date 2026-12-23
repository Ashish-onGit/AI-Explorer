import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  BookOpen,
  Network,
  FileText,
  Layers,
  X,
  ArrowRight,
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { MODULES } from '@/data/modules';
import { TOPICS } from '@/data/topics';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { ARCHITECTURE_NODES } from '@/data/architectureNodes';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  kind: 'module' | 'topic' | 'glossary' | 'node';
  to: string;
}

const KIND_META = {
  module: { label: 'Module', color: 'text-[#A78BFA] bg-[#A78BFA]/10', Icon: Layers },
  topic: { label: 'Lesson', color: 'text-[#67E8F9] bg-[#67E8F9]/10', Icon: BookOpen },
  node: { label: 'Architecture', color: 'text-[#F9A8D4] bg-[#F9A8D4]/10', Icon: Network },
  glossary: { label: 'Glossary', color: 'text-[#86EFAC] bg-[#86EFAC]/10', Icon: FileText },
};

export function SearchDialog() {
  const open = useUIStore((s) => s.searchOpen);
  const setOpen = useUIStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const allItems = useMemo<SearchResult[]>(() => {
    const mods: SearchResult[] = MODULES.map((m) => ({
      id: `mod-${m.id}`,
      title: `${m.number}. ${m.title}`,
      subtitle: m.description,
      kind: 'module',
      to: `/learn/${m.id}`,
    }));

    const topics: SearchResult[] = TOPICS.map((t) => ({
      id: `top-${t.id}`,
      title: t.title,
      subtitle: t.description,
      kind: 'topic',
      to: `/learn/${t.moduleId}?topic=${t.id}`,
    }));

    const nodes: SearchResult[] = ARCHITECTURE_NODES.filter((n) => !n.isGroupHeader).map((n) => ({
      id: `node-${n.id}`,
      title: n.title,
      subtitle: n.description,
      kind: 'node',
      to: `/architecture?node=${n.id}`,
    }));

    const glossary: SearchResult[] = GLOSSARY_TERMS.map((g) => ({
      id: `gl-${g.id}`,
      title: g.term,
      subtitle: g.shortDefinition,
      kind: 'glossary',
      to: `/glossary?term=${g.id}`,
    }));

    return [...mods, ...topics, ...nodes, ...glossary];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 10);
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q),
      )
      .slice(0, 16);
  }, [allItems, query]);

  const goTo = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#181A23] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#A78BFA]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(i + 1, results.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter' && results[activeIndex]) {
                    e.preventDefault();
                    goTo(results[activeIndex].to);
                  }
                }}
                placeholder="Search modules, topics, architecture nodes, or glossary..."
                className="flex-1 bg-transparent text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#A1A1AA]">
                  No results matching &ldquo;{query}&rdquo;. Try terms like{' '}
                  <span className="text-[#67E8F9]">attention</span>,{' '}
                  <span className="text-[#A78BFA]">tokenizer</span>, or{' '}
                  <span className="text-[#86EFAC]">softmax</span>.
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {results.map((item, idx) => {
                    const meta = KIND_META[item.kind];
                    const Icon = meta.Icon;
                    const active = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => goTo(item.to)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                            active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-medium text-[#F4F4F5]">
                                {item.title}
                              </span>
                              <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[#A1A1AA]">
                                {meta.label}
                              </span>
                            </div>
                            <p className="truncate text-xs text-[#A1A1AA]">{item.subtitle}</p>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#101116]/60 px-4 py-2 text-[11px] text-[#71717A]">
              <span>Use ↑↓ arrows and Enter to jump directly</span>
              <span className="font-mono">Ctrl / ⌘ + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
