import { ReactNode } from 'react';
import { AlertTriangle, Info, Lightbulb, Sparkles } from 'lucide-react';

interface ConceptCalloutProps {
  title: string;
  variant?: 'info' | 'analogy' | 'warning' | 'tip';
  children: ReactNode;
}

const VARIANT_STYLES = {
  info: {
    border: 'border-[#67E8F9]/25',
    bg: 'bg-[#67E8F9]/[0.06]',
    title: 'text-[#67E8F9]',
    Icon: Info,
  },
  analogy: {
    border: 'border-[#A78BFA]/25',
    bg: 'bg-[#A78BFA]/[0.06]',
    title: 'text-[#A78BFA]',
    Icon: Sparkles,
  },
  warning: {
    border: 'border-[#FDBA74]/25',
    bg: 'bg-[#FDBA74]/[0.06]',
    title: 'text-[#FDBA74]',
    Icon: AlertTriangle,
  },
  tip: {
    border: 'border-[#86EFAC]/25',
    bg: 'bg-[#86EFAC]/[0.06]',
    title: 'text-[#86EFAC]',
    Icon: Lightbulb,
  },
};

export function ConceptCallout({
  title,
  variant = 'info',
  children,
}: ConceptCalloutProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.Icon;

  return (
    <div className={`rounded-xl border ${style.border} ${style.bg} p-4`}>
      <div className={`mb-1.5 flex items-center gap-2 text-xs font-semibold ${style.title}`}>
        <Icon className="h-4 w-4 shrink-0" />
        <span>{title}</span>
      </div>
      <div className="text-sm leading-relaxed text-[#D4D4D8]">{children}</div>
    </div>
  );
}
