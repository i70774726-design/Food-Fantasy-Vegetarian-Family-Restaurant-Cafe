import React, { useState } from 'react';
import { Flame, UtensilsCrossed } from 'lucide-react';

interface RestaurantLogoProps {
  logo: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RestaurantLogo: React.FC<RestaurantLogoProps> = ({
  logo,
  name,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-12 h-12 text-base'
        : 'w-9 h-9 text-sm';

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'TC';

  if (
    logo &&
    !logo.startsWith('monogram:') &&
    !logo.startsWith('icon:') &&
    !imgFailed
  ) {
    return (
      <div
        className={`${dims} rounded-xl overflow-hidden border border-stone-200 bg-white shrink-0 flex items-center justify-center`}
      >
        <img
          src={logo}
          alt={`${name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (logo === 'icon:flame') {
    return (
      <div
        className={`${dims} rounded-xl bg-zinc-900 text-amber-300 shrink-0 flex items-center justify-center`}
      >
        <Flame className={size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'} />
      </div>
    );
  }

  if (logo === 'icon:utensils') {
    return (
      <div
        className={`${dims} rounded-xl bg-emerald-900 text-emerald-50 shrink-0 flex items-center justify-center`}
      >
        <UtensilsCrossed className={size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'} />
      </div>
    );
  }

  const label = logo.startsWith('monogram:')
    ? logo.replace('monogram:', '').slice(0, 2).toUpperCase() || initials
    : initials;

  return (
    <div
      className={`${dims} rounded-xl bg-zinc-900 text-[#FAF9F7] font-display font-semibold tracking-tight shrink-0 flex items-center justify-center`}
    >
      {label}
    </div>
  );
};
