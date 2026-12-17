import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  CartItem,
  DemoOrder,
  MenuItem,
  OrderItemSnapshot,
  RestaurantSettings,
  TableConfig,
} from '../types/restaurant';
import {
  buildWhatsAppOrderUrl,
  formatCurrencyINR,
  formatWhatsAppOrderMessage,
  normalizeWhatsAppNumber,
} from '../utils/whatsapp';
import { VegIndicator } from './VegIndicator';

interface CheckoutViewProps {
  settings: RestaurantSettings;
  tables: TableConfig[];
  selectedTable: string;
  onSelectTable: (tableNumber: string) => void;
  cart: CartItem[];
  menuItems: MenuItem[];
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
  onRemove: (itemId: string) => void;
  onPlaceDemoOrder: (order: DemoOrder, clearCart: boolean) => void;
  onBackToMenu: () => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  settings,
  tables,
  selectedTable,
  onSelectTable,
  cart,
  menuItems,
  onIncrement,
  onDecrement,
  onRemove,
  onPlaceDemoOrder,
  onBackToMenu,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [tableInput, setTableInput] = useState(selectedTable);
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<DemoOrder | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const detailedItems = useMemo(() => {
    return cart
      .map((entry) => {
        const item = menuItems.find((m) => m.id === entry.itemId);
        if (!item) return null;
        return { ...entry, item };
      })
      .filter((x): x is { itemId: string; quantity: number; item: MenuItem } =>
        Boolean(x)
      );
  }, [cart, menuItems]);

  const subtotal = detailedItems.reduce(
    (sum, row) => sum + row.item.price * row.quantity,
    0
  );
  const taxAmount = settings.enableTax
    ? Math.round((subtotal * settings.taxRate) / 100)
    : 0;
  const total = subtotal + taxAmount;

  const orderSnapshots: OrderItemSnapshot[] = detailedItems.map((row) => ({
    itemId: row.item.id,
    name: row.item.name,
    price: row.item.price,
    quantity: row.quantity,
    isVeg: row.item.isVeg,
  }));

  const effectiveTable = tableInput.trim() || '01';

  const whatsappPreviewText = formatWhatsAppOrderMessage({
    restaurantName: settings.name,
    tableNumber: effectiveTable,
    customerName,
    notes,
    items: orderSnapshots,
    subtotal,
    taxAmount,
    enableTax: settings.enableTax,
    taxRate: settings.taxRate,
    total,
  });

  const whatsappOrderUrl = buildWhatsAppOrderUrl(settings.whatsappNumber, {
    restaurantName: settings.name,
    tableNumber: effectiveTable,
    customerName,
    notes,
    items: orderSnapshots,
    subtotal,
    taxAmount,
    enableTax: settings.enableTax,
    taxRate: settings.taxRate,
    total,
  });

  const hasValidWhatsApp =
    normalizeWhatsAppNumber(settings.whatsappNumber).length >= 10;

  const generateOrderId = () => {
    const prefix =
      settings.name
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 2)
        .toUpperCase() || 'TC';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${randomNum}`;
  };

  const handleTableChange = (val: string) => {
    setTableInput(val);
    if (val.trim()) {
      onSelectTable(val.trim());
    }
  };

  const handleDemoOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (detailedItems.length === 0) return;

    const newOrder: DemoOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim() || 'Walk-in Guest',
      tableNumber: effectiveTable,
      notes: notes.trim(),
      items: orderSnapshots,
      subtotal,
      taxAmount,
      total,
      channel: 'demo',
    };

    onPlaceDemoOrder(newOrder, true);
    setConfirmedOrder(newOrder);
  };

  const handleWhatsAppLog = () => {
    if (detailedItems.length === 0) return;
    const newOrder: DemoOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim() || 'WhatsApp Guest',
      tableNumber: effectiveTable,
      notes: notes.trim(),
      items: orderSnapshots,
      subtotal,
      taxAmount,
      total,
      channel: 'whatsapp',
    };
    onPlaceDemoOrder(newOrder, false);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPreviewText);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // Confirmation Screen after Demo Order
  if (confirmedOrder) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 animate-panel-enter">
        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <p className="text-xs font-medium text-emerald-800">
            Demo Order Confirmed
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
            Order {confirmedOrder.id}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Sent to the {settings.name} demo kitchen queue for{' '}
            <span className="font-mono font-semibold text-zinc-900">
              Table {confirmedOrder.tableNumber}
            </span>
            .
          </p>

          <div className="mt-8 text-left border border-stone-200 rounded-2xl p-5 bg-[#FAF9F7] space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-500 pb-3 border-b border-stone-200">
              <span>Guest: {confirmedOrder.customerName}</span>
              <span className="font-mono tabular-nums">
                {new Date(confirmedOrder.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            <div className="space-y-2">
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.itemId}
                  className="flex items-center justify-between text-sm text-zinc-900"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <VegIndicator isVeg={item.isVeg} />
                    <span className="font-mono text-xs text-stone-500">
                      {item.quantity}x
                    </span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatCurrencyINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {confirmedOrder.notes && (
              <div className="pt-2 border-t border-stone-200 text-xs text-stone-600">
                <span className="font-semibold text-zinc-800">Notes:</span>{' '}
                {confirmedOrder.notes}
              </div>
            )}

            <div className="pt-3 border-t border-stone-200 space-y-1 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyINR(confirmedOrder.subtotal)}
                </span>
              </div>
              {confirmedOrder.taxAmount > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>Taxes</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyINR(confirmedOrder.taxAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-zinc-900 pt-1">
                <span>Total Paid (Demo)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyINR(confirmedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onBackToMenu();
              }}
              className="px-6 py-3 min-h-[46px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Order More Dishes
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Empty Cart Checkout State
  if (detailedItems.length === 0) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-stone-200 rounded-3xl p-10">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-zinc-900">
            No items in your order yet
          </h1>
          <p className="mt-2 text-sm text-stone-600 max-w-md mx-auto">
            Add dishes from the {settings.name} menu first, then return here to
            send your order via WhatsApp or place a demo order.
          </p>
          <button
            type="button"
            onClick={onBackToMenu}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Menu</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>
        <h1 className="mt-3 font-display text-3xl font-semibold text-zinc-900">
          Table Checkout
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Confirm your table number and send your order directly via WhatsApp or
          try the instant demo checkout. No phone number required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Guest & Table Details + WhatsApp Message Preview */}
        <form
          onSubmit={handleDemoOrder}
          className="lg:col-span-7 space-y-6 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8"
        >
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-zinc-900">
              Table &amp; Guest Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-table"
                  className="block text-sm font-medium text-zinc-800 mb-1.5"
                >
                  Table Number
                </label>
                <div className="space-y-2">
                  <input
                    id="checkout-table"
                    type="text"
                    required
                    value={tableInput}
                    onChange={(e) => handleTableChange(e.target.value)}
                    placeholder="e.g. 05"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {tables.slice(0, 6).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTableChange(t.number)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-xs font-medium transition-colors cursor-pointer ${
                          tableInput === t.number
                            ? 'bg-zinc-900 text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {t.number}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-medium text-zinc-800 mb-1.5"
                >
                  Your Name <span className="text-stone-400">(Optional)</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Aarav"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                Kitchen Notes <span className="text-stone-400">(Optional)</span>
              </label>
              <textarea
                id="checkout-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Spice preference, allergies, or cutlery requests..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>

          {/* WhatsApp Message Preview */}
          <div className="pt-5 border-t border-stone-100">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-stone-700">
                Formatted WhatsApp Order Preview
              </span>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-zinc-900 cursor-pointer"
              >
                {copiedMsg ? (
                  <>
                    <ClipboardCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-[#FAF9F7] border border-stone-200 text-xs font-mono text-zinc-700 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {whatsappPreviewText}
            </pre>
          </div>

          {/* Dual Checkout Actions */}
          <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hasValidWhatsApp ? (
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppLog}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>
            ) : (
              <span className="inline-flex items-center justify-center px-5 py-3.5 min-h-[48px] rounded-xl bg-stone-200 text-stone-600 text-sm font-medium text-center">
                WhatsApp Ordering Unavailable
              </span>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Place Demo Order</span>
            </button>
          </div>
        </form>

        {/* Right: Selected Food Items & Totals */}
        <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-zinc-900">
              Selected Items
            </h2>
            <span className="font-mono text-xs text-stone-500 tabular-nums">
              {detailedItems.reduce((s, r) => s + r.quantity, 0)} items
            </span>
          </div>

          <div className="divide-y divide-stone-100">
            {detailedItems.map(({ item, quantity }) => (
              <div
                key={item.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <VegIndicator isVeg={item.isVeg} />
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {item.name}
                    </p>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-stone-500 tabular-nums">
                    {formatCurrencyINR(item.price)} each
                  </p>
                  <div className="mt-2 inline-flex items-center rounded-lg border border-stone-200 bg-[#FAF9F7]">
                    <button
                      type="button"
                      onClick={() => onDecrement(item.id)}
                      aria-label={`Decrease ${item.name}`}
                      className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-stone-200/70 rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="min-w-[24px] text-center font-mono text-xs font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrement(item.id)}
                      aria-label={`Increase ${item.name}`}
                      className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-stone-200/70 rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900">
                    {formatCurrencyINR(item.price * quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatCurrencyINR(subtotal)}
              </span>
            </div>
            {settings.enableTax && (
              <div className="flex justify-between text-stone-600">
                <span>GST ({settings.taxRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyINR(taxAmount)}
                </span>
              </div>
            )}
            <div className="pt-3 border-t border-stone-200 flex justify-between text-base font-semibold text-zinc-900">
              <span>Total Amount</span>
              <span className="font-mono tabular-nums">
                {formatCurrencyINR(total)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
