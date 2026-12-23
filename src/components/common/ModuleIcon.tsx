import {
  Compass,
  Binary,
  Sigma,
  Network,
  Sliders,
  Zap,
  Database,
  Layers,
  BookOpen,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Compass,
  Binary,
  Sigma,
  Network,
  Sliders,
  Zap,
  Database,
  Layers,
  BookOpen,
};

interface ModuleIconProps extends LucideProps {
  name: string;
}

export function ModuleIcon({ name, ...props }: ModuleIconProps) {
  const Icon = ICON_MAP[name] ?? BookOpen;
  return <Icon {...props} />;
}
