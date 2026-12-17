import { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { OwnerLoginView } from './components/OwnerLoginView';
import {
  AdminTab,
  AppView,
  CartItem,
  DemoOrder,
  MenuCategory,
  MenuItem,
  RestaurantSettings,
  TableConfig,
} from './types/restaurant';
import {
  loadCart,
  loadCategories,
  loadMenuItems,
  loadOrders,
  loadOwnerSession,
  loadSelectedTable,
  loadSettings,
  loadTables,
  resetAllDemoData,
  saveCart,
  saveCategories,
  saveMenuItems,
  saveOrders,
  saveOwnerSession,
  saveSelectedTable,
  saveSettings,
  saveTables,
} from './utils/storage';
import { formatCurrencyINR } from './utils/whatsapp';

export default function App() {
  const [settings, setSettings] = useState<RestaurantSettings>(() =>
    loadSettings()
  );
  const [categories, setCategories] = useState<MenuCategory[]>(() =>
    loadCategories()
  );
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => loadMenuItems());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [tables, setTables] = useState<TableConfig[]>(() => loadTables());
  const [selectedTable, setSelectedTable] = useState<string>(() =>
    loadSelectedTable()
  );
  const [orders, setOrders] = useState<DemoOrder[]>(() => loadOrders());

  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(
    () => loadOwnerSession()
  );
  const [activeView, setActiveView] = useState<AppView>('menu');
  const [adminTab, setAdminTab] = useState<AdminTab>('settings');
  const [cartOpen, setCartOpen] = useState(false);

  // Sync all state slices to localStorage
  useEffect(() => {
    saveSettings(settings);
    document.title = `${settings.name} — Menu & Table Ordering`;
  }, [settings]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveMenuItems(menuItems);
  }, [menuItems]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveTables(tables);
  }, [tables]);

  useEffect(() => {
    saveSelectedTable(selectedTable);
  }, [selectedTable]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  const handleUpdateSettings = (nextSettings: RestaurantSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  // Cart helpers
  const handleAddToCart = (itemId: string) => {
    const target = menuItems.find((m) => m.id === itemId);
    if (!target || !target.available) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === itemId);
      if (existing) {
        return prev.map((c) =>
          c.itemId === itemId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { itemId, quantity: 1 }];
    });
  };

  const handleIncrementCart = (itemId: string) => {
    setCart((prev) =>
      prev.map((c) =>
        c.itemId === itemId ? { ...c, quantity: c.quantity + 1 } : c
      )
    );
  };

  const handleDecrementCart = (itemId: string) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.itemId === itemId ? { ...c, quantity: c.quantity - 1 } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.itemId !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleNavigate = (view: AppView, nextAdminTab?: AdminTab) => {
    if (view === 'admin' && !isOwnerAuthenticated) {
      setActiveView('owner-login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveView(view);
    if (nextAdminTab) {
      setAdminTab(nextAdminTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOwnerLoginSuccess = () => {
    setIsOwnerAuthenticated(true);
    saveOwnerSession(true);
    setAdminTab('settings');
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOwnerLogout = () => {
    setIsOwnerAuthenticated(false);
    saveOwnerSession(false);
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = (order: DemoOrder, shouldClearCart: boolean) => {
    setOrders((prev) => [order, ...prev]);
    if (shouldClearCart) {
      setCart([]);
    }
  };

  const handleResetAllDemo = () => {
    resetAllDemoData();
    setSettings(loadSettings());
    setCategories(loadCategories());
    setMenuItems(loadMenuItems());
    setCart([]);
    setTables(loadTables());
    setSelectedTable('05');
    setOrders([]);
  };

  const { cartCount, cartTotal } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const entry of cart) {
      const item = menuItems.find((m) => m.id === entry.itemId);
      if (!item) continue;
      count += entry.quantity;
      subtotal += item.price * entry.quantity;
    }
    const tax = settings.enableTax
      ? Math.round((subtotal * settings.taxRate) / 100)
      : 0;
    return { cartCount: count, cartTotal: subtotal + tax };
  }, [cart, menuItems, settings.enableTax, settings.taxRate]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-zinc-900">
      <Header
        settings={settings}
        activeView={activeView}
        isOwnerAuthenticated={isOwnerAuthenticated}
        cartCount={cartCount}
        selectedTable={selectedTable}
        onNavigate={(view) => handleNavigate(view)}
        onOpenCart={() => setCartOpen(true)}
        onOwnerLogout={handleOwnerLogout}
      />

      <main className="flex-1">
        {activeView === 'menu' && (
          <>
            <HeroSection
              settings={settings}
              tables={tables}
              selectedTable={selectedTable}
              onSelectTable={setSelectedTable}
            />
            <MenuSection
              settings={settings}
              categories={categories}
              menuItems={menuItems}
              cart={cart}
              onAdd={handleAddToCart}
              onIncrement={handleIncrementCart}
              onDecrement={handleDecrementCart}
            />
          </>
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            settings={settings}
            tables={tables}
            selectedTable={selectedTable}
            onSelectTable={setSelectedTable}
            cart={cart}
            menuItems={menuItems}
            onIncrement={handleIncrementCart}
            onDecrement={handleDecrementCart}
            onRemove={handleRemoveCartItem}
            onPlaceDemoOrder={handlePlaceOrder}
            onBackToMenu={() => handleNavigate('menu')}
          />
        )}

        {((activeView === 'owner-login' && !isOwnerAuthenticated) ||
          (activeView === 'admin' && !isOwnerAuthenticated)) && (
          <OwnerLoginView
            settings={settings}
            onSuccess={handleOwnerLoginSuccess}
            onCancel={() => handleNavigate('menu')}
          />
        )}

        {(activeView === 'admin' || activeView === 'owner-login') &&
          isOwnerAuthenticated && (
            <AdminDashboard
              activeTab={adminTab}
              onChangeTab={setAdminTab}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              categories={categories}
              onUpdateCategories={setCategories}
              menuItems={menuItems}
              onUpdateMenuItems={setMenuItems}
              tables={tables}
              onUpdateTables={setTables}
              orders={orders}
              onClearOrders={() => setOrders([])}
              onResetAllDemo={handleResetAllDemo}
              onLogout={handleOwnerLogout}
            />
          )}
      </main>

      {/* Mobile Floating Cart Bar when items are in cart on Menu view */}
      {activeView === 'menu' && cartCount > 0 && !cartOpen && (
        <div className="md:hidden fixed bottom-3 left-4 right-4 z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full h-13 px-4 rounded-2xl bg-zinc-900 text-white shadow-lg flex items-center justify-between gap-3 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="font-mono tabular-nums">{cartCount} items</span>
              <span aria-hidden="true" className="text-zinc-500">
                ·
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {formatCurrencyINR(cartTotal)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
              <span>View Cart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        menuItems={menuItems}
        settings={settings}
        onIncrement={handleIncrementCart}
        onDecrement={handleDecrementCart}
        onRemove={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />

      <footer className="border-t border-stone-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} {settings.name}. Fresh Kitchen &amp;
            Table Ordering.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('menu')}
              className="hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('checkout')}
              className="hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Checkout
            </button>
            {isOwnerAuthenticated ? (
              <button
                type="button"
                onClick={() => handleNavigate('admin', 'settings')}
                className="text-stone-400 hover:text-zinc-900 transition-colors cursor-pointer"
              >
                Owner Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('owner-login')}
                className="text-stone-400 hover:text-zinc-900 transition-colors cursor-pointer"
              >
                Restaurant Owner Login
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
