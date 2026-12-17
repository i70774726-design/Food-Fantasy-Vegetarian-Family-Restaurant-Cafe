import { OrderItemSnapshot, RestaurantSettings } from '../types/restaurant';

/**
 * Strips spaces, "+", and punctuation so wa.me links strictly receive digits.
 */
export function sanitizeWhatsAppNumber(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

/**
 * Normalizes a phone number for wa.me links, automatically prepending Indian
 * country code 91 for 10-digit numbers or 11-digit numbers starting with 0.
 */
export function normalizeWhatsAppNumber(phone: string): string {
  const digits = sanitizeWhatsAppNumber(phone);
  if (!digits) return '';
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Formats a WhatsApp number for readable UI display (e.g. +91 98765 43210).
 */
export function formatWhatsAppDisplay(phone: string): string {
  const normalized = normalizeWhatsAppNumber(phone);
  if (!normalized) return '';
  if (normalized.startsWith('91') && normalized.length === 12) {
    return `+91 ${normalized.slice(2, 7)} ${normalized.slice(7)}`;
  }
  return `+${normalized}`;
}

/**
 * Formats an amount in INR (₹) cleanly with tabular readability.
 */
export function formatCurrencyINR(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Builds the exact WhatsApp Click-to-Chat URL encoded inside table QR codes.
 * Scanning the QR opens WhatsApp directly with a pre-filled table message.
 */
export function buildWhatsAppQrUrl(
  whatsappNumber: string,
  tableNumber: string
): string {
  const cleanNumber = normalizeWhatsAppNumber(whatsappNumber);
  if (!cleanNumber) return '';
  const safeTable = tableNumber.trim() || '01';
  const message = `Hello, I want to view the menu. Table: ${safeTable}`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds the WhatsApp Business automatic greeting template the owner can paste
 * into WhatsApp Business "Greeting Message" settings.
 */
export function buildWhatsAppAutoReplyTemplate(
  settings: RestaurantSettings
): string {
  const url =
    settings.websiteUrl.trim() ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  return `Welcome to ${settings.name}! Tap below to browse our live menu and place your table order:\n${url}`;
}

export interface WhatsAppOrderMessageInput {
  restaurantName: string;
  tableNumber: string;
  customerName?: string;
  notes?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  taxAmount: number;
  enableTax: boolean;
  taxRate: number;
  total: number;
}

/**
 * Formats a clean, human-readable WhatsApp order message for checkout.
 */
export function formatWhatsAppOrderMessage(
  input: WhatsAppOrderMessageInput
): string {
  const lines: string[] = [
    `*New Table Order — ${input.restaurantName}*`,
    `Table: ${input.tableNumber.trim() || 'Not specified'}`,
  ];

  if (input.customerName && input.customerName.trim()) {
    lines.push(`Guest Name: ${input.customerName.trim()}`);
  }

  lines.push('', '*Order Items:*');

  for (const item of input.items) {
    const lineTotal = item.price * item.quantity;
    lines.push(
      `• ${item.quantity}x ${item.name} (${formatCurrencyINR(item.price)} each) = ${formatCurrencyINR(lineTotal)}`
    );
  }

  lines.push('');
  lines.push(`Subtotal: ${formatCurrencyINR(input.subtotal)}`);

  if (input.enableTax && input.taxAmount > 0) {
    lines.push(`GST (${input.taxRate}%): ${formatCurrencyINR(input.taxAmount)}`);
  }

  lines.push(`*Total Amount: ${formatCurrencyINR(input.total)}*`);

  if (input.notes && input.notes.trim()) {
    lines.push('', `Notes: ${input.notes.trim()}`);
  }

  return lines.join('\n');
}

/**
 * Builds the final WhatsApp checkout URL using the editable restaurant WhatsApp number.
 */
export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  input: WhatsAppOrderMessageInput
): string {
  const cleanNumber = normalizeWhatsAppNumber(whatsappNumber);
  if (!cleanNumber) return '';
  const message = formatWhatsAppOrderMessage(input);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
