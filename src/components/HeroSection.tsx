import React from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/defaultData';
import { RestaurantSettings, TableConfig } from '../types/restaurant';

interface HeroSectionProps {
  settings: RestaurantSettings;
  tables: TableConfig[];
  selectedTable: string;
  onSelectTable: (tableNumber: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  tables,
  selectedTable,
  onSelectTable,
}) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Editorial Content */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-stone-200 rounded-3xl p-6 sm:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 mb-4">
              <span>Table Ordering</span>
              <span aria-hidden="true">·</span>
              <span>Currency: {settings.currency}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-emerald-800">
                Table {selectedTable}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-zinc-900 leading-[1.12] [text-wrap:balance]">
              {settings.name}
            </h1>

            <p className="mt-4 text-base text-stone-600 leading-relaxed max-w-xl">
              {settings.welcomeMessage}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-100 space-y-5">
            {/* Table selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="hero-table-select"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Active Dining Table
                </label>
                <p className="text-xs text-stone-500">
                  Selected table for your order
                </p>
              </div>
              <select
                id="hero-table-select"
                value={selectedTable}
                onChange={(e) => onSelectTable(e.target.value)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm font-mono font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.number}>
                    Table {t.number} — {t.label}
                  </option>
                ))}
                {!tables.some((t) => t.number === selectedTable) && (
                  <option value={selectedTable}>Table {selectedTable}</option>
                )}
              </select>
            </div>

            {/* Primary CTA */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#menu-catalog"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                <span>Explore Menu</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Hero Photography */}
        <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-stone-200 bg-zinc-900 min-h-[260px] sm:min-h-[340px]">
          <img
            src={HERO_IMAGE_PATH}
            alt={`${settings.name} dining spread`}
            referrerPolicy="no-referrer"
            className="w-full h-full lg:absolute lg:inset-0 object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
            <p className="text-xs font-medium text-stone-200">
              Fresh from the Charcoal Tandoor &amp; Kitchen
            </p>
            <p className="mt-1 font-display text-lg sm:text-xl font-medium text-white">
              Browse the kitchen menu and send your table order directly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
