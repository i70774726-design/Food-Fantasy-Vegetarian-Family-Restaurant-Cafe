import React from 'react';
import { ArrowLeft, LogOut, ShoppingBag } from 'lucide-react';
import { AppView, RestaurantSettings } from '../types/restaurant';
import { RestaurantLogo } from './RestaurantLogo';

interface HeaderProps {
  settings: RestaurantSettings;
  activeView: AppView;
  isOwnerAuthenticated: boolean;
  cartCount: number;
  selectedTable: string;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
  onOwnerLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  activeView,
  isOwnerAuthenticated,
  cartCount,
  selectedTable,
  onNavigate,
  onOpenCart,
  onOwnerLogout,
}) => {
  const isOwnerView = activeView === 'admin' && isOwnerAuthenticated;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          className="flex items-center gap-3 text-left min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-lg py-1 cursor-pointer"
        >
          <RestaurantLogo logo={settings.logo} name={settings.name} size="md" />
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap truncate max-w-[180px] sm:max-w-[260px]">
            {settings.name}
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        {isOwnerView ? (
          <nav
            aria-label="Owner workspace navigation"
            className="hidden md:flex items-center gap-5 text-sm font-medium text-stone-600"
          >
            <span className="text-zinc-900 font-semibold whitespace-nowrap shrink-0">
              Restaurant Owner Dashboard
            </span>
          </nav>
        ) : (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900 cursor-pointer ${
                activeView === 'menu'
                  ? 'text-zinc-900 underline underline-offset-8 decoration-2 decoration-emerald-700'
                  : ''
              }`}
            >
              Menu
            </button>
            <a
              href="#how-qr-works"
              onClick={(e) => {
                if (activeView !== 'menu') {
                  e.preventDefault();
                  onNavigate('menu');
                  setTimeout(() => {
                    document
                      .getElementById('how-qr-works')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 60);
                }
              }}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900"
            >
              QR Flow
            </a>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900 cursor-pointer ${
                activeView === 'checkout'
                  ? 'text-zinc-900 underline underline-offset-8 decoration-2 decoration-emerald-700'
                  : ''
              }`}
            >
              Checkout
            </button>
            <span className="text-stone-300 select-none" aria-hidden="true">
              |
            </span>
            <span className="text-xs font-mono tabular-nums text-stone-500 whitespace-nowrap shrink-0">
              Table {selectedTable}
            </span>
          </nav>
        )}

        {/* Zone 3: Customer Cart OR Owner Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {isOwnerView ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-stone-200 bg-white text-zinc-900 text-sm font-medium hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Customer Menu</span>
              </button>
              <button
                type="button"
                onClick={onOwnerLogout}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-emerald-600 text-white font-mono text-xs font-semibold tabular-nums">
                {cartCount}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
