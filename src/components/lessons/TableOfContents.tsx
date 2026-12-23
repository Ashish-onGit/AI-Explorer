import { useState } from 'react';
import { ChevronDown, List } from 'lucide-react';

export interface TocItem {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  items: TocItem[];
  mobileCollapsible?: boolean;
}

export function TableOfContents({ items, mobileCollapsible = false }: TableOfContentsProps) {
  const [open, setOpen] = useState(false);

  if (mobileCollapsible) {
    return (
      <div className="mb-5 rounded-xl border border-white/[0.08] bg-[#181A23] xl:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-[#F4F4F5]"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-3.5 w-3.5 text-[#A78BFA]" />
            On this page
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#A1A1AA] transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
        {open && (
          <ul className="space-y-1 border-t border-white/[0.06] px-4 py-2.5">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className="block py-1 text-xs text-[#A1A1AA] transition hover:text-[#F4F4F5]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <nav aria-label="Table of contents" className="sticky top-24 space-y-2.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
        On this page
      </div>
      <ul className="space-y-1 border-l border-white/[0.08] pl-3">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block py-1 text-xs text-[#A1A1AA] transition hover:text-[#F4F4F5]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
