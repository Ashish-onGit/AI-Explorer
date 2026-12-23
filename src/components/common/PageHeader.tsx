import { ReactNode } from 'react';
import { AccentColor } from '@/types/learning';
import { getAccent } from '@/utils/colors';

interface PageHeaderProps {
  eyebrow?: string;
  eyebrowColor?: AccentColor;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  eyebrowColor = 'purple',
  title,
  description,
  actions,
}: PageHeaderProps) {
  const accent = getAccent(eyebrowColor);

  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-white/[0.07] pb-5 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accent.hex }}
            />
            <span style={{ color: accent.hex }}>{eyebrow}</span>
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-[#F4F4F5] md:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA] md:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}
