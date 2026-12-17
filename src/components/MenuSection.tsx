import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  QrCode,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import {
  CartItem,
  MenuCategory,
  MenuItem,
  RestaurantSettings,
} from '../types/restaurant';
import { FoodCard } from './FoodCard';
import { VegIndicator } from './VegIndicator';

interface MenuSectionProps {
  settings: RestaurantSettings;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  cart: CartItem[];
  onAdd: (itemId: string) => void;
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  settings,
  categories,
  menuItems,
  cart,
  onAdd,
  onIncrement,
  onDecrement,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const cartQuantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) map.set(entry.itemId, entry.quantity);
    return map;
  }, [cart]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (vegOnly && !item.isVeg) {
        return false;
      }
      if (query) {
        const cat = categoryNameMap.get(item.categoryId)?.toLowerCase() || '';
        return (
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          cat.includes(query)
        );
      }
      return true;
    });
  }, [menuItems, selectedCategory, vegOnly, searchQuery, categoryNameMap]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      {/* Menu Catalog Header + Search + Category Tabs */}
      <section id="menu-catalog" className="pt-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
              Today&apos;s Kitchen Menu
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {menuItems.filter((i) => i.available).length} dishes available right
              now
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes or ingredients..."
                aria-label="Search menu items"
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl border border-stone-200 bg-white text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-zinc-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Veg Only Toggle */}
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vegOnly
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
              }`}
            >
              <VegIndicator isVeg={true} />
              <span>Veg Only</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            All Dishes
          </button>
          {sortedCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center my-4">
            <p className="font-display text-lg font-medium text-zinc-900">
              No dishes match your current filter
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setVegOnly(false);
              }}
              className="mt-4 px-4 py-2.5 min-h-[42px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                categoryName={
                  categoryNameMap.get(item.categoryId) || 'Kitchen Special'
                }
                quantity={cartQuantityMap.get(item.id) || 0}
                onAdd={onAdd}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
              />
            ))}
          </div>
        )}
      </section>

      {/* Customer QR Ordering Flow Overview */}
      <section
        id="how-qr-works"
        className="mt-16 bg-white border border-stone-200 rounded-3xl p-6 sm:p-10"
      >
        <div className="pb-6 border-b border-stone-100">
          <h2 className="font-display text-2xl font-semibold text-zinc-900">
            How Table QR Ordering Works
          </h2>
          <p className="mt-1 text-sm text-stone-600 max-w-2xl">
            Table QR codes open WhatsApp directly with your table number
            pre-filled—no app download or account login needed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-zinc-900 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              01. Scan Table QR
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Scanning the table tent QR launches WhatsApp directly to{' '}
              <span className="font-medium text-zinc-800">{settings.name}</span>{' '}
              with a pre-filled greeting containing the table number.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              02. Receive Menu Link
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Tap Send in WhatsApp and our automatic greeting replies with the
              live menu link for your table.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-zinc-900 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              03. Send Order to Kitchen
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Add your favorite dishes to the cart and send your formatted table
              order straight from checkout.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
