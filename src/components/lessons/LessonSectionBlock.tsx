import { ReactNode } from 'react';

interface LessonSectionBlockProps {
  id: string;
  number?: string;
  title: string;
  accentHex?: string;
  children: ReactNode;
}

export function LessonSectionBlock({
  id,
  number,
  title,
  accentHex = '#A78BFA',
  children,
}: LessonSectionBlockProps) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <div className="flex items-center gap-2.5">
        {number && (
          <span
            className="rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
            style={{ backgroundColor: `${accentHex}1A`, color: accentHex }}
          >
            {number}
          </span>
        )}
        <h2 className="text-lg font-semibold text-[#F4F4F5]">{title}</h2>
      </div>
      {children}
    </section>
  );
}
