import { useMemo } from 'react';
import katex from 'katex';
import { FormulaBlockData } from '@/types/learning';
import { Sigma } from 'lucide-react';

interface FormulaBlockProps {
  data: FormulaBlockData;
}

function renderLatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return latex;
  }
}

export function FormulaBlock({ data }: FormulaBlockProps) {
  const html = useMemo(() => renderLatex(data.latex, true), [data.latex]);

  return (
    <div className="rounded-xl border border-[#FDBA74]/20 bg-[#181A23] p-4 md:p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#FDBA74]">
        <Sigma className="h-3.5 w-3.5" />
        <span>{data.title ?? 'Mathematical Formulation'}</span>
      </div>

      <div
        className="overflow-x-auto rounded-lg bg-[#101116]/70 px-4 py-3 text-center"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {data.symbols.length > 0 && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {data.symbols.map((item) => (
            <div
              key={item.symbol}
              className="flex items-start gap-2.5 rounded-lg bg-white/[0.025] px-3 py-2 text-xs"
            >
              <span
                className="shrink-0 font-mono text-[#F4F4F5]"
                dangerouslySetInnerHTML={{ __html: renderLatex(item.symbol, false) }}
              />
              <span className="leading-relaxed text-[#A1A1AA]">{item.meaning}</span>
            </div>
          ))}
        </div>
      )}

      {data.explanation && (
        <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA]">{data.explanation}</p>
      )}
    </div>
  );
}
