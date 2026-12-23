import { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';

interface PlaygroundPanelProps {
  title: string;
  description: string;
  simulationNotice?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function PlaygroundPanel({
  title,
  description,
  simulationNotice = 'Illustrative simulation for conceptual understanding — not a live LLM API or exact proprietary tokenizer.',
  actions,
  children,
}: PlaygroundPanelProps) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#181A23] p-5 md:p-6">
      <div className="mb-5 flex flex-col gap-3 border-b border-white/[0.07] pb-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#FDBA74]/25 bg-[#FDBA74]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#FDBA74]">
            <FlaskConical className="h-3 w-3" />
            Interactive Simulation
          </div>
          <h2 className="text-lg font-semibold text-[#F4F4F5]">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-[#A1A1AA]">{description}</p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {children}

      <p className="mt-5 rounded-lg border border-white/[0.06] bg-[#101116]/60 px-3 py-2 text-[11px] leading-relaxed text-[#A1A1AA]">
        <strong className="text-[#FDBA74]">Note:</strong> {simulationNotice}
      </p>
    </div>
  );
}
