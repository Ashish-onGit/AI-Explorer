import { ReactNode } from 'react';
import { FlowStep } from '@/types/learning';
import { ArrowRight } from 'lucide-react';

interface DiagramContainerProps {
  title?: string;
  subtitle?: string;
  steps?: FlowStep[];
  accentHex?: string;
  children?: ReactNode;
}

export function DiagramContainer({
  title,
  subtitle,
  steps,
  accentHex = '#67E8F9',
  children,
}: DiagramContainerProps) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#181A23] p-4 md:p-5">
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-sm font-semibold text-[#F4F4F5]">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-[#A1A1AA]">{subtitle}</p>}
        </div>
      )}

      {steps && steps.length > 0 && (
        <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2">
          {steps.map((step, idx) => (
            <div key={`${step.label}-${idx}`} className="flex items-center gap-2">
              <div
                className="flex-1 rounded-lg border border-white/[0.09] bg-[#202330] px-3 py-2.5 md:flex-none"
                style={{ borderTopColor: accentHex, borderTopWidth: '2px' }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold text-[#101116]"
                    style={{ backgroundColor: accentHex }}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs font-medium text-[#F4F4F5]">{step.label}</span>
                </div>
                {step.detail && (
                  <p className="mt-1 pl-6 text-[11px] leading-snug text-[#A1A1AA]">
                    {step.detail}
                  </p>
                )}
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 text-[#71717A] md:block" />
              )}
            </div>
          ))}
        </div>
      )}

      {children}
    </div>
  );
}
