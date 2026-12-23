import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, BookOpen } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { getAccent } from '@/utils/colors';
import { PageHeader } from '@/components/common/PageHeader';

export default function Glossary() {
  const [searchParams] = useSearchParams();
  const initialTerm = searchParams.get('term');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(GLOSSARY_TERMS.map((t) => t.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQuery =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.shortDefinition.toLowerCase().includes(q) ||
        item.simpleExplanation.toLowerCase().includes(q) ||
        item.relatedTerms.some((r) => r.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [query, category]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <PageHeader
        eyebrow="Reference"
        eyebrowColor="green"
        title="Technical Glossary"
        description="Search plain-English definitions and engineering explanations for essential AI, Transformer, training, inference, and RAG terminology."
      />

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter terms (e.g. KV Cache, Logits, RAG)..."
            className="w-full rounded-xl border border-white/[0.1] bg-[#181A23] py-2.5 pl-10 pr-4 text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none focus:border-[#86EFAC]/50"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'border-[#86EFAC]/40 bg-[#86EFAC]/12 text-[#86EFAC]'
                  : 'border-white/[0.08] bg-[#181A23] text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-[#71717A]">
        Showing {filtered.length} of {GLOSSARY_TERMS.length} terms
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#181A23] py-12 text-center text-sm text-[#A1A1AA]">
          No glossary entries match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const accent = getAccent(item.color);
            const isHighlighted = initialTerm === item.id;
            return (
              <article
                key={item.id}
                id={item.id}
                className={`flex flex-col rounded-2xl border bg-[#181A23] p-5 transition ${
                  isHighlighted
                    ? 'border-[#86EFAC]/60 ring-2 ring-[#86EFAC]/20'
                    : 'border-white/[0.08] hover:border-white/[0.16]'
                }`}
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#F4F4F5]">{item.term}</h2>
                  <span
                    className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      borderColor: `${accent.hex}35`,
                      backgroundColor: `${accent.hex}12`,
                      color: accent.hex,
                    }}
                  >
                    {item.category}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#D4D4D8]">{item.shortDefinition}</p>

                <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#101116]/60 p-3 text-xs leading-relaxed text-[#A1A1AA]">
                  <span className="font-medium text-[#A78BFA]">In simple terms: </span>
                  {item.simpleExplanation}
                </div>

                {item.technicalNote && (
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#71717A]">
                    {item.technicalNote}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {item.relatedTerms.map((rel) => (
                      <button
                        key={rel}
                        type="button"
                        onClick={() => setQuery(rel)}
                        className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition hover:bg-white/[0.09] hover:text-[#F4F4F5]"
                      >
                        {rel}
                      </button>
                    ))}
                  </div>

                  <Link
                    to={`/learn/${item.moduleId}?topic=${item.topicId}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium transition hover:opacity-80"
                    style={{ color: accent.hex }}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Lesson
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
