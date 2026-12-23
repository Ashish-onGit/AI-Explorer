import { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { Check, Copy, Terminal } from 'lucide-react';
import { CodeBlockData } from '@/types/learning';

interface CodeBlockProps {
  data: CodeBlockData;
}

export function CodeBlock({ data }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#14161F]">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#181A23] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <Terminal className="h-3.5 w-3.5 text-[#67E8F9]" />
          <span className="font-medium text-[#F4F4F5]">{data.title}</span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#A1A1AA]">
            {data.language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#86EFAC]" />
              <span className="text-[#86EFAC]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 text-[13px] leading-relaxed">
        <Highlight theme={themes.nightOwl} code={data.code.trim()} language={data.language}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`${className} m-0 bg-transparent font-mono`}
              style={{ ...style, backgroundColor: 'transparent' }}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })} className="flex">
                  <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-xs text-[#71717A]">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>

      {data.lineNotes && data.lineNotes.length > 0 && (
        <div className="border-t border-white/[0.07] bg-[#181A23]/60 px-4 py-3">
          <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
            Line-by-Line Notes
          </div>
          <ul className="space-y-1.5">
            {data.lineNotes.map((item) => (
              <li key={item.line} className="flex items-start gap-2 text-xs text-[#A1A1AA]">
                <span className="shrink-0 rounded bg-[#67E8F9]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#67E8F9]">
                  L{item.line}
                </span>
                <span className="leading-relaxed">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
