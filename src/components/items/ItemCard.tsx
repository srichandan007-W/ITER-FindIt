import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ItemReport } from '../../types';
import { formatShortDate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';
import { ItemVisual } from './ItemVisual';

interface ItemCardProps {
  item: ItemReport;
  showStatusOverride?: boolean;
}

export function ItemCard({ item, showStatusOverride = false }: ItemCardProps) {
  return (
    <article className="group card-surface flex h-full flex-col overflow-hidden transition-colors duration-200 hover:border-[#B9C4CC]">
      <Link
        to={`/items/${item.id}`}
        className="flex h-full flex-col focus-visible:outline-offset-[-2px]"
      >
        <ItemVisual
          src={item.imageUrl}
          alt={item.title}
          category={item.category}
          colorHint={item.color}
        />

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <StatusBadge kind={showStatusOverride && item.status !== 'active' ? item.status : item.type} />
            <span className="text-xs text-[#66717D] tabular-nums">
              {formatShortDate(item.dateOccurred)}
            </span>
          </div>

          <h3 className="font-display text-[15px] font-semibold leading-snug text-[#17212B] group-hover:text-[#2457A7] transition-colors line-clamp-2">
            {item.title}
          </h3>

          <p className="mt-1.5 text-xs text-[#66717D] line-clamp-1">
            <span>{item.category}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{item.location}</span>
          </p>

          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between border-t border-[#EDF0F2] pt-3 text-xs font-medium text-[#2457A7]">
              <span>View Details</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
