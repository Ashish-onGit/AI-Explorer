import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#A1A1AA]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3 w-3 text-[#71717A]" />}
            {item.to && !isLast ? (
              <Link to={item.to} className="transition hover:text-[#F4F4F5]">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-[#F4F4F5]' : ''}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
