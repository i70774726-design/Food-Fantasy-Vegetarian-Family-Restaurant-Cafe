import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { CartItem, MenuItem, RestaurantSettings } from '../types/restaurant';
import { formatCurrencyINR } from '../utils/whatsapp';
import { DishArtwork } from './DishArtwork';
import { VegIndicator } from './VegIndicator';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  menuItems: MenuItem[];
  settings: RestaurantSettings;
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
  onRemove: (itemId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  menuItems,
  settings,
  onIncrement,
  onDecrement,
  onRemove,
  onClearCart,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const detailedItems = cart
    .map((entry) => {
      const item = menuItems.find((m) => m.id === entry.itemId);
      if (!item) return null;
      return { ...entry, item };
    })
    .filter((x): x is { itemId: string; quantity: number; item: MenuItem } =>
      Boolean(x)
    );

  const subtotal = detailedItems.reduce(
    (sum, row) => sum + row.item.price * row.quantity,
    0
  );
  const taxAmount = settings.enableTax
    ? Math.round((subtotal * settings.taxRate) / 100)
    : 0;
  const total = subtotal + taxAmount;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-stone-200 animate-panel-enter">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-zinc-900" />
            <h2 className="font-display text-lg font-semibold text-zinc-900">
              Your Table Cart
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {detailedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
              >
                Clear Cart
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart drawer"
              className="w-10 h-10 rounded-xl hover:bg-stone-100 text-stone-600 hover:text-zinc-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-medium text-zinc-900">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-stone-500 max-w-xs">
                Browse dishes from the menu and add items to prepare your table
                order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 min-h-[42px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            detailedItems.map(({ item, quantity }) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-stone-100 last:border-b-0"
              >
                <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-200">
                  <DishArtwork
                    image={item.image}
                    name={item.name}
                    className="!aspect-auto h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <VegIndicator isVeg={item.isVeg} />
                      <h3 className="text-sm font-semibold text-zinc-900 truncate">
                        {item.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="p-1 text-stone-400 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="mt-0.5 font-mono text-xs text-stone-500 tabular-nums">
                    {formatCurrencyINR(item.price)} each
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-stone-200 bg-[#FAF9F7]">
                      <button
                        type="button"
                        onClick={() => onDecrement(item.id)}
                        aria-label={`Decrease ${item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-stone-200/60 rounded-l-lg transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[26px] text-center font-mono text-xs font-semibold tabular-nums text-zinc-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onIncrement(item.id)}
                        aria-label={`Increase ${item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-stone-200/60 rounded-r-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900">
                      {formatCurrencyINR(item.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Action */}
        {detailedItems.length > 0 && (
          <div className="p-5 border-t border-stone-200 bg-[#FAF9F7] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyINR(subtotal)}
                </span>
              </div>
              {settings.enableTax && (
                <div className="flex items-center justify-between text-stone-600">
                  <span>GST ({settings.taxRate}%)</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyINR(taxAmount)}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-base font-semibold text-zinc-900">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyINR(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
