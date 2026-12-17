import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { RestaurantSettings } from '../types/restaurant';

const INITIAL_OWNER_PIN = '111111';

interface OwnerLoginViewProps {
  settings: RestaurantSettings;
  onSuccess: () => void;
  onCancel: () => void;
}

export const OwnerLoginView: React.FC<OwnerLoginViewProps> = ({
  settings,
  onSuccess,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === INITIAL_OWNER_PIN) {
      setError('');
      setPin('');
      onSuccess();
    } else {
      setError('Incorrect PIN. Please enter the 6-digit owner PIN.');
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-20 animate-panel-enter">
      <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-white flex items-center justify-center mb-5">
          <Lock className="w-5 h-5" />
        </div>

        <h1 className="font-display text-2xl font-semibold text-zinc-900">
          Restaurant Owner Login
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
          Sign in with your owner PIN to manage {settings.name} settings, QR
          codes, menus, and orders.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="owner-pin-input"
              className="block text-xs font-semibold text-zinc-800 mb-1.5"
            >
              Owner PIN
            </label>
            <div className="relative">
              <input
                id="owner-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                required
                value={pin}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/[^\d]/g, '');
                  setPin(digitsOnly);
                  if (error) setError('');
                }}
                placeholder="Enter 6-digit PIN"
                className="w-full min-h-[46px] pl-4 pr-11 py-2.5 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-base tracking-[0.25em] text-zinc-900 placeholder:tracking-normal placeholder:text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-stone-500 hover:text-zinc-900 flex items-center justify-center cursor-pointer"
              >
                {showPin ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all cursor-pointer"
          >
            Unlock Owner Dashboard
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-stone-200 bg-white text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Restaurant Menu</span>
          </button>
        </form>

        <p className="mt-6 pt-4 border-t border-stone-100 text-[11px] text-stone-500 leading-relaxed">
          Note: This PIN screen is an initial demo-level access gate for local
          browser preview and is not production-grade authentication.
        </p>
      </div>
    </section>
  );
};
