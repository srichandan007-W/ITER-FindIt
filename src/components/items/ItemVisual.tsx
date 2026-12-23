import { useState } from 'react';
import {
  Backpack,
  BookOpen,
  CreditCard,
  Droplets,
  Glasses,
  KeyRound,
  Package,
  Shirt,
  Smartphone,
} from 'lucide-react';
import { ItemCategory } from '../../types';

interface ItemVisualProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  colorHint?: string;
  className?: string;
  aspectClass?: string;
}

const CATEGORY_META: Record<
  ItemCategory,
  { Icon: typeof Package; bg: string; stroke: string; accent: string }
> = {
  Electronics: { Icon: Smartphone, bg: '#EEF2F6', stroke: '#46576B', accent: '#2457A7' },
  'ID Cards': { Icon: CreditCard, bg: '#EDF2F7', stroke: '#3B4F6B', accent: '#2457A7' },
  Bags: { Icon: Backpack, bg: '#EFF1F3', stroke: '#3A4652', accent: '#17212B' },
  Books: { Icon: BookOpen, bg: '#F2F3EE', stroke: '#4B5647', accent: '#27866A' },
  Accessories: { Icon: Glasses, bg: '#F4F2EE', stroke: '#5D5446', accent: '#B87B25' },
  'Water Bottles': { Icon: Droplets, bg: '#EDF3F4', stroke: '#355A64', accent: '#2457A7' },
  Keys: { Icon: KeyRound, bg: '#F4F2EC', stroke: '#635942', accent: '#B87B25' },
  Clothing: { Icon: Shirt, bg: '#F0F2F0', stroke: '#47554B', accent: '#27866A' },
  Other: { Icon: Package, bg: '#F1F2F3', stroke: '#525E69', accent: '#66717D' },
};

export function ItemVisual({
  src,
  alt,
  category,
  colorHint,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ItemVisualProps) {
  const [failed, setFailed] = useState(false);
  const meta = CATEGORY_META[category] ?? CATEGORY_META.Other;
  const Icon = meta.Icon;

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAECEF] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${aspectClass} ${className}`}
      style={{ backgroundColor: meta.bg }}
      role="img"
      aria-label={`${alt} — no photograph provided`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 75% 20%, rgba(255,255,255,0.85), transparent 55%)',
        }}
      />
      <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-xl border border-[#DCE2E6] bg-white/85">
        <Icon className="h-8 w-8" style={{ color: meta.stroke }} strokeWidth={1.5} aria-hidden="true" />
      </div>
      <span className="relative z-10 mt-3 text-xs font-medium text-[#525E69]">
        {category}
        {colorHint ? ` · ${colorHint}` : ''}
      </span>
    </div>
  );
}
