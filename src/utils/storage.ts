import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU_ITEMS,
  DEFAULT_TABLES,
  getDefaultSettings,
} from '../data/defaultData';
import {
  CartItem,
  DemoOrder,
  MenuCategory,
  MenuItem,
  RestaurantSettings,
  TableConfig,
} from '../types/restaurant';

const STORAGE_KEYS = {
  settings: 'tc_qr_demo_settings_v1',
  categories: 'tc_qr_demo_categories_v1',
  menuItems: 'tc_qr_demo_menu_items_v1',
  cart: 'tc_qr_demo_cart_v1',
  tables: 'tc_qr_demo_tables_v1',
  selectedTable: 'tc_qr_demo_selected_table_v1',
  orders: 'tc_qr_demo_orders_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully in demo mode
  }
}

export function loadSettings(): RestaurantSettings {
  const defaults = getDefaultSettings();
  const saved = readStorage<Partial<RestaurantSettings>>(
    STORAGE_KEYS.settings,
    {}
  );
  return { ...defaults, ...saved, currency: 'INR' };
}

export function saveSettings(settings: RestaurantSettings): void {
  writeStorage(STORAGE_KEYS.settings, settings);
}

export function loadCategories(): MenuCategory[] {
  return readStorage<MenuCategory[]>(
    STORAGE_KEYS.categories,
    DEFAULT_CATEGORIES
  );
}

export function saveCategories(categories: MenuCategory[]): void {
  writeStorage(STORAGE_KEYS.categories, categories);
}

export function loadMenuItems(): MenuItem[] {
  return readStorage<MenuItem[]>(STORAGE_KEYS.menuItems, DEFAULT_MENU_ITEMS);
}

export function saveMenuItems(items: MenuItem[]): void {
  writeStorage(STORAGE_KEYS.menuItems, items);
}

export function loadCart(): CartItem[] {
  return readStorage<CartItem[]>(STORAGE_KEYS.cart, []);
}

export function saveCart(cart: CartItem[]): void {
  writeStorage(STORAGE_KEYS.cart, cart);
}

export function loadTables(): TableConfig[] {
  return readStorage<TableConfig[]>(STORAGE_KEYS.tables, DEFAULT_TABLES);
}

export function saveTables(tables: TableConfig[]): void {
  writeStorage(STORAGE_KEYS.tables, tables);
}

export function loadSelectedTable(): string {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (tableParam && tableParam.trim()) {
      const cleaned = tableParam.trim();
      writeStorage(STORAGE_KEYS.selectedTable, cleaned);
      return cleaned;
    }
  }
  return readStorage<string>(STORAGE_KEYS.selectedTable, '05');
}

export function saveSelectedTable(tableNumber: string): void {
  writeStorage(STORAGE_KEYS.selectedTable, tableNumber);
}

export function loadOrders(): DemoOrder[] {
  return readStorage<DemoOrder[]>(STORAGE_KEYS.orders, []);
}

export function saveOrders(orders: DemoOrder[]): void {
  writeStorage(STORAGE_KEYS.orders, orders);
}

export function resetAllDemoData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  });
}

const OWNER_SESSION_KEY = 'tc_qr_owner_auth_v1';

export function loadOwnerSession(): boolean {
  try {
    return sessionStorage.getItem(OWNER_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveOwnerSession(authenticated: boolean): void {
  try {
    if (authenticated) {
      sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

