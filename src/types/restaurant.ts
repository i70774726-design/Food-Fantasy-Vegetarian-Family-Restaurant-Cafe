export interface RestaurantSettings {
  name: string;
  logo: string;
  whatsappNumber: string;
  websiteUrl: string;
  welcomeMessage: string;
  currency: 'INR';
  enableTax: boolean;
  taxRate: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image: string;
  isVeg: boolean;
  available: boolean;
}

export interface CartItem {
  itemId: string;
  quantity: number;
}

export interface TableConfig {
  id: string;
  number: string;
  label: string;
  seats: number;
}

export interface OrderItemSnapshot {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  customerName: string;
  tableNumber: string;
  notes: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  taxAmount: number;
  total: number;
  channel: 'demo' | 'whatsapp';
}

export type AppView = 'menu' | 'checkout' | 'owner-login' | 'admin';
export type AdminTab = 'settings' | 'qr' | 'menu' | 'orders';
