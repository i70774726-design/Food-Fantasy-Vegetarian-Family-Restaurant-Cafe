import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { MenuItem } from '../types/restaurant';
import { formatCurrencyINR } from '../utils/whatsapp';
import { DishArtwork } from './DishArtwork';
import { VegIndicator } from './VegIndicator';

interface FoodCardProps {
  item: MenuItem;
  categoryName: string;
  quantity: number;
  onAdd: (itemId: string) => void;
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  categoryName,
  quantity,
  onAdd,
  onIncrement,
  onDecrement,
}) => {
  return (
    <article className="group flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <DishArtwork
          image={item.image}
          name={item.name}
          unavailable={!item.available}
        />
        {!item.available && (
          <div className="absolute inset-0 bg-zinc-950/40 flex items-end p-3">
            <span className="text-xs font-medium text-white bg-zinc-900/90 px-2.5 py-1 rounded-md">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <VegIndicator isVeg={item.isVeg} />
              <span className="truncate">{categoryName}</span>
            </div>
            <span
              className={`shrink-0 font-medium ${
                item.available ? 'text-emerald-800' : 'text-stone-400'
              }`}
            >
              {item.available ? 'Available' : 'Sold out'}
            </span>
          </div>

          <h3 className="text-base font-semibold text-zinc-900 leading-snug">
            {item.name}
          </h3>

          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
          <span className="font-mono text-base font-semibold tabular-nums text-zinc-900">
            {formatCurrencyINR(item.price)}
          </span>

          {!item.available ? (
            <button
              type="button"
              disabled
              className="px-4 py-2 min-h-[40px] rounded-xl bg-stone-100 text-stone-400 text-sm font-medium cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Unavailable
            </button>
          ) : quantity === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          ) : (
            <div
              className="inline-flex items-center rounded-xl border border-zinc-900 bg-zinc-900 text-white overflow-hidden"
              role="group"
              aria-label={`Quantity controls for ${item.name}`}
            >
              <button
                type="button"
                onClick={() => onDecrement(item.id)}
                aria-label={`Decrease quantity of ${item.name}`}
                className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[28px] text-center font-mono text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onIncrement(item.id)}
                aria-label={`Increase quantity of ${item.name}`}
                className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
