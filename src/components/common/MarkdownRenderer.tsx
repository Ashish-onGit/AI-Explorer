import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import katex from 'katex';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Renders markdown with GFM tables and inline $...$ KaTeX expressions safely.
 * Note: For inline math, we split text segments on non-escaped $...$ pairs.
 */
function renderInlineMath(text: string): React.ReactNode {
  if (!text.includes('$')) return text;

  const parts: React.ReactNode[] = [];
  const regex = /\$([^$]+)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const expr = match[1].trim();
    try {
      const html = katex.renderToString(expr, {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
      parts.push(
        <span
          key={`math-${match.index}`}
          className="inline-block align-baseline"
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    } catch {
      parts.push(match[0]);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function processChildren(children: React.ReactNode): React.ReactNode {
  if (typeof children === 'string') return renderInlineMath(children);
  if (Array.isArray(children)) {
    return children.map((child, idx) =>
      typeof child === 'string' ? (
        <span key={idx}>{renderInlineMath(child)}</span>
      ) : (
        child
      ),
    );
  }
  return children;
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  return (
    <div className={`space-y-3 text-sm leading-relaxed text-[#D4D4D8] ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="mt-5 text-lg font-semibold text-[#F4F4F5]">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 text-base font-semibold text-[#F4F4F5]">{children}</h3>
          ),
          p: ({ children }) => <p className="leading-relaxed">{processChildren(children)}</p>,
          ul: ({ children }) => (
            <ul className="ml-5 list-disc space-y-1.5 marker:text-[#A78BFA]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="ml-5 list-decimal space-y-1.5 marker:text-[#A78BFA]">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{processChildren(children)}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#F4F4F5]">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-[#E4E4E7]">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#A78BFA]/50 bg-[#A78BFA]/[0.05] py-2 pl-4 pr-3 text-[#D4D4D8]">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-white/[0.08]">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-white/[0.08] bg-[#181A23] text-[#F4F4F5]">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-3.5 py-2.5 font-semibold">{children}</th>,
          td: ({ children }) => (
            <td className="border-t border-white/[0.05] px-3.5 py-2.5 text-[#D4D4D8]">
              {processChildren(children)}
            </td>
          ),
          code: ({ className: codeClass, children }) => {
            const match = /language-(\w+)/.exec(codeClass ?? '');
            const text = String(children).replace(/\n$/, '');
            if (match) {
              const lang = (['python', 'typescript', 'javascript', 'json'].includes(match[1])
                ? match[1]
                : 'typescript') as 'python' | 'typescript' | 'javascript' | 'json';
              return <CodeBlock data={{ title: 'Example', language: lang, code: text }} />;
            }
            return (
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[12.5px] text-[#67E8F9]">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
