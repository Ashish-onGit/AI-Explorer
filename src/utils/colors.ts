import { AccentColor } from '@/types/learning';

export interface ColorPalette {
  name: AccentColor;
  hex: string;
  text: string;
  bgSoft: string;
  borderSoft: string;
  badge: string;
  dot: string;
}

export const ACCENT_COLORS: Record<AccentColor, ColorPalette> = {
  purple: {
    name: 'purple',
    hex: '#A78BFA',
    text: 'text-[#A78BFA]',
    bgSoft: 'bg-[#A78BFA]/10',
    borderSoft: 'border-[#A78BFA]/25',
    badge: 'bg-[#A78BFA]/12 text-[#A78BFA] border-[#A78BFA]/25',
    dot: 'bg-[#A78BFA]',
  },
  cyan: {
    name: 'cyan',
    hex: '#67E8F9',
    text: 'text-[#67E8F9]',
    bgSoft: 'bg-[#67E8F9]/10',
    borderSoft: 'border-[#67E8F9]/25',
    badge: 'bg-[#67E8F9]/12 text-[#67E8F9] border-[#67E8F9]/25',
    dot: 'bg-[#67E8F9]',
  },
  green: {
    name: 'green',
    hex: '#86EFAC',
    text: 'text-[#86EFAC]',
    bgSoft: 'bg-[#86EFAC]/10',
    borderSoft: 'border-[#86EFAC]/25',
    badge: 'bg-[#86EFAC]/12 text-[#86EFAC] border-[#86EFAC]/25',
    dot: 'bg-[#86EFAC]',
  },
  orange: {
    name: 'orange',
    hex: '#FDBA74',
    text: 'text-[#FDBA74]',
    bgSoft: 'bg-[#FDBA74]/10',
    borderSoft: 'border-[#FDBA74]/25',
    badge: 'bg-[#FDBA74]/12 text-[#FDBA74] border-[#FDBA74]/25',
    dot: 'bg-[#FDBA74]',
  },
  pink: {
    name: 'pink',
    hex: '#F9A8D4',
    text: 'text-[#F9A8D4]',
    bgSoft: 'bg-[#F9A8D4]/10',
    borderSoft: 'border-[#F9A8D4]/25',
    badge: 'bg-[#F9A8D4]/12 text-[#F9A8D4] border-[#F9A8D4]/25',
    dot: 'bg-[#F9A8D4]',
  },
  blue: {
    name: 'blue',
    hex: '#93C5FD',
    text: 'text-[#93C5FD]',
    bgSoft: 'bg-[#93C5FD]/10',
    borderSoft: 'border-[#93C5FD]/25',
    badge: 'bg-[#93C5FD]/12 text-[#93C5FD] border-[#93C5FD]/25',
    dot: 'bg-[#93C5FD]',
  },
  yellow: {
    name: 'yellow',
    hex: '#FDE68A',
    text: 'text-[#FDE68A]',
    bgSoft: 'bg-[#FDE68A]/10',
    borderSoft: 'border-[#FDE68A]/25',
    badge: 'bg-[#FDE68A]/12 text-[#FDE68A] border-[#FDE68A]/25',
    dot: 'bg-[#FDE68A]',
  },
};

export function getAccent(color: AccentColor): ColorPalette {
  return ACCENT_COLORS[color] ?? ACCENT_COLORS.purple;
}
