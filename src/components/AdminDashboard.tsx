import React, { useEffect, useState } from 'react';
import {
  Check,
  ClipboardList,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  UtensilsCrossed,
  Pencil,
  X,
} from 'lucide-react';
import { IMAGE_PRESETS } from '../data/defaultData';
import {
  AdminTab,
  DemoOrder,
  MenuCategory,
  MenuItem,
  RestaurantSettings,
  TableConfig,
} from '../types/restaurant';
import {
  formatCurrencyINR,
  formatWhatsAppDisplay,
  normalizeWhatsAppNumber,
} from '../utils/whatsapp';
import { DishArtwork } from './DishArtwork';
import { QrCodeGenerator } from './QrCodeGenerator';
import { RestaurantLogo } from './RestaurantLogo';
import { VegIndicator } from './VegIndicator';

interface AdminDashboardProps {
  activeTab: AdminTab;
  onChangeTab: (tab: AdminTab) => void;
  settings: RestaurantSettings;
  onUpdateSettings: (settings: RestaurantSettings) => void;
  categories: MenuCategory[];
  onUpdateCategories: (categories: MenuCategory[]) => void;
  menuItems: MenuItem[];
  onUpdateMenuItems: (items: MenuItem[]) => void;
  tables: TableConfig[];
  onUpdateTables: (tables: TableConfig[]) => void;
  orders: DemoOrder[];
  onClearOrders: () => void;
  onResetAllDemo: () => void;
  onLogout: () => void;
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeTab,
  onChangeTab,
  settings,
  onUpdateSettings,
  categories,
  onUpdateCategories,
  menuItems,
  onUpdateMenuItems,
  tables,
  onUpdateTables,
  orders,
  onClearOrders,
  onResetAllDemo,
  onLogout,
}) => {
  // Draft settings committed explicitly on Save Settings (and kept synced on external resets)
  const [draftSettings, setDraftSettings] =
    useState<RestaurantSettings>(settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  // Category state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  // Food item modal/editor state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showItemForm, setShowItemForm] = useState(false);
  const [itemForm, setItemForm] = useState<{
    name: string;
    description: string;
    price: string;
    categoryId: string;
    image: string;
    isVeg: boolean;
    available: boolean;
  }>({
    name: '',
    description: '',
    price: '',
    categoryId: categories[0]?.id || '',
    image: IMAGE_PRESETS[0].value,
    isVeg: true,
    available: true,
  });

  const handleDraftField = <K extends keyof RestaurantSettings>(
    field: K,
    value: RestaurantSettings[K]
  ) => {
    setDraftSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = normalizeWhatsAppNumber(
      draftSettings.whatsappNumber
    );
    const committed: RestaurantSettings = {
      ...draftSettings,
      name: draftSettings.name.trim() || settings.name,
      whatsappNumber: normalizedPhone,
      websiteUrl: draftSettings.websiteUrl.trim(),
      welcomeMessage: draftSettings.welcomeMessage.trim(),
    };
    setDraftSettings(committed);
    onUpdateSettings(committed);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 2400);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      handleDraftField('logo', dataUrl);
    } catch {
      // Ignore invalid image
    }
  };

  const handleDishImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setItemForm((prev) => ({ ...prev, image: dataUrl }));
    } catch {
      // Ignore
    }
  };

  // Category CRUD
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const nextOrder =
      categories.reduce((max, c) => Math.max(max, c.sortOrder), 0) + 1;
    const created: MenuCategory = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      sortOrder: nextOrder,
    };
    onUpdateCategories([...categories, created]);
    setNewCategoryName('');
  };

  const handleSaveCategoryRename = (id: string) => {
    const trimmed = editingCatName.trim();
    if (!trimmed) return;
    onUpdateCategories(
      categories.map((c) => (c.id === id ? { ...c, name: trimmed } : c))
    );
    setEditingCatId(null);
    setEditingCatName('');
  };

  const handleDeleteCategory = (id: string) => {
    if (categories.length <= 1) return;
    const fallbackCat = categories.find((c) => c.id !== id);
    if (!fallbackCat) return;
    onUpdateCategories(categories.filter((c) => c.id !== id));
    onUpdateMenuItems(
      menuItems.map((item) =>
        item.categoryId === id
          ? { ...item, categoryId: fallbackCat.id }
          : item
      )
    );
  };

  // Menu Item CRUD
  const openCreateItemForm = () => {
    setEditingItemId(null);
    setItemForm({
      name: '',
      description: '',
      price: '280',
      categoryId: categories[0]?.id || '',
      image: IMAGE_PRESETS[0].value,
      isVeg: true,
      available: true,
    });
    setShowItemForm(true);
  };

  const openEditItemForm = (item: MenuItem) => {
    setEditingItemId(item.id);
    setItemForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      categoryId: item.categoryId,
      image: item.image,
      isVeg: item.isVeg,
      available: item.available,
    });
    setShowItemForm(true);
  };

  const handleSaveMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = itemForm.name.trim();
    const parsedPrice = Math.max(0, Number(itemForm.price) || 0);
    if (!cleanName) return;

    if (editingItemId) {
      onUpdateMenuItems(
        menuItems.map((item) =>
          item.id === editingItemId
            ? {
                ...item,
                name: cleanName,
                description: itemForm.description.trim(),
                price: parsedPrice,
                categoryId: itemForm.categoryId || categories[0]?.id || '',
                image: itemForm.image.trim() || IMAGE_PRESETS[0].value,
                isVeg: itemForm.isVeg,
                available: itemForm.available,
              }
            : item
        )
      );
    } else {
      const created: MenuItem = {
        id: `item-${Date.now()}`,
        name: cleanName,
        description: itemForm.description.trim(),
        price: parsedPrice,
        categoryId: itemForm.categoryId || categories[0]?.id || '',
        image: itemForm.image.trim() || IMAGE_PRESETS[0].value,
        isVeg: itemForm.isVeg,
        available: itemForm.available,
      };
      onUpdateMenuItems([created, ...menuItems]);
    }

    setShowItemForm(false);
    setEditingItemId(null);
  };

  const handleToggleAvailability = (itemId: string) => {
    onUpdateMenuItems(
      menuItems.map((item) =>
        item.id === itemId ? { ...item, available: !item.available } : item
      )
    );
  };

  const handleDeleteItem = (itemId: string) => {
    onUpdateMenuItems(menuItems.filter((item) => item.id !== itemId));
  };

  const previewNormalizedPhone = normalizeWhatsAppNumber(
    draftSettings.whatsappNumber
  );
  const previewFormattedPhone = formatWhatsAppDisplay(
    draftSettings.whatsappNumber
  );

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'settings',
      label: 'Restaurant Settings',
      icon: <Settings className="w-4 h-4" />,
    },
    {
      id: 'qr',
      label: 'QR Code Generator',
      icon: <QrCode className="w-4 h-4" />,
    },
    {
      id: 'menu',
      label: 'Menus & Categories',
      icon: <UtensilsCrossed className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: `Demo Orders (${orders.length})`,
      icon: <ClipboardList className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Owner Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Owner Workspace · Saved locally in browser
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Restaurant Owner Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={onResetAllDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-stone-200 bg-white text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Owner dashboard sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-stone-200"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-t-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeTab === tab.id
                ? 'border-zinc-900 text-zinc-900 bg-white'
                : 'border-transparent text-stone-500 hover:text-zinc-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: RESTAURANT SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6 animate-panel-enter"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div>
              <h2 className="font-display text-2xl font-semibold text-zinc-900">
                Restaurant Settings &amp; WhatsApp Number
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                This is the single source of truth for your restaurant profile
                and WhatsApp ordering number.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settingsSavedMsg ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Settings Saved</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="admin-rest-name"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                Restaurant Name
              </label>
              <input
                id="admin-rest-name"
                type="text"
                required
                value={draftSettings.name}
                onChange={(e) => handleDraftField('name', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="admin-wa-number"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                WhatsApp Business Number (with country code)
              </label>
              <input
                id="admin-wa-number"
                type="tel"
                value={draftSettings.whatsappNumber}
                onChange={(e) =>
                  handleDraftField('whatsappNumber', e.target.value)
                }
                placeholder="+91 XXXXX XXXXX"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              <p className="mt-1.5 text-xs text-stone-500">
                10-digit Indian numbers automatically format with{' '}
                <span className="font-mono font-medium text-zinc-700">+91</span>
                .{' '}
                {previewNormalizedPhone && (
                  <span className="font-mono text-emerald-800">
                    Link target: wa.me/{previewNormalizedPhone} (
                    {previewFormattedPhone})
                  </span>
                )}
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-website-url"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                Website URL (for WhatsApp Business Auto-Reply)
              </label>
              <input
                id="admin-website-url"
                type="url"
                value={draftSettings.websiteUrl}
                onChange={(e) => handleDraftField('websiteUrl', e.target.value)}
                placeholder="https://your-restaurant.vercel.app"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="admin-currency"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                Currency &amp; Taxes
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="admin-currency"
                  type="text"
                  value="INR (₹)"
                  readOnly
                  className="w-32 min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-100 font-mono text-sm text-zinc-700"
                />
                <label className="inline-flex items-center gap-2 text-sm text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.enableTax}
                    onChange={(e) =>
                      handleDraftField('enableTax', e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-zinc-900"
                  />
                  <span>Enable GST</span>
                </label>
                {draftSettings.enableTax && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.5}
                      value={draftSettings.taxRate}
                      onChange={(e) =>
                        handleDraftField(
                          'taxRate',
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                      aria-label="GST percentage"
                      className="w-20 min-h-[44px] px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                    <span className="text-xs font-mono text-stone-500">%</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Restaurant Logo Editor */}
          <div className="pt-4 border-t border-stone-100 space-y-3">
            <label className="block text-sm font-medium text-zinc-800">
              Restaurant Logo
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <RestaurantLogo
                logo={draftSettings.logo}
                name={draftSettings.name}
                size="lg"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDraftField('logo', 'monogram:TC')}
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-xs font-medium text-zinc-800 hover:bg-stone-100 cursor-pointer"
                >
                  Monogram
                </button>
                <button
                  type="button"
                  onClick={() => handleDraftField('logo', 'icon:flame')}
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-xs font-medium text-zinc-800 hover:bg-stone-100 cursor-pointer"
                >
                  Tandoor Flame
                </button>
                <button
                  type="button"
                  onClick={() => handleDraftField('logo', 'icon:utensils')}
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-xs font-medium text-zinc-800 hover:bg-stone-100 cursor-pointer"
                >
                  Cutlery Emblem
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs font-medium text-zinc-800 hover:bg-stone-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <input
              type="text"
              value={draftSettings.logo}
              onChange={(e) => handleDraftField('logo', e.target.value)}
              placeholder="Or paste custom logo image URL..."
              aria-label="Custom logo URL or preset key"
              className="w-full max-w-lg min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          {/* Welcome Message */}
          <div className="pt-4 border-t border-stone-100">
            <label
              htmlFor="admin-welcome-msg"
              className="block text-sm font-medium text-zinc-800 mb-1.5"
            >
              Restaurant Welcome Message
            </label>
            <textarea
              id="admin-welcome-msg"
              rows={3}
              value={draftSettings.welcomeMessage}
              onChange={(e) =>
                handleDraftField('welcomeMessage', e.target.value)
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </form>
      )}

      {/* TAB 2: QR CODE GENERATOR */}
      {activeTab === 'qr' && (
        <div className="animate-panel-enter">
          <QrCodeGenerator
            settings={settings}
            tables={tables}
            onUpdateTables={onUpdateTables}
            onOpenSettings={() => onChangeTab('settings')}
          />
        </div>
      )}

      {/* TAB 3: MENUS & CATEGORIES */}
      {activeTab === 'menu' && (
        <div className="space-y-8 animate-panel-enter">
          {/* Categories Manager */}
          <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-zinc-900">
                  Menu Categories
                </h2>
                <p className="text-sm text-stone-600">
                  Add, rename, or remove navigation tabs shown on the customer
                  menu.
                </p>
              </div>

              <form
                onSubmit={handleAddCategory}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name..."
                  aria-label="New category name"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-3.5 rounded-2xl border border-stone-200 bg-[#FAF9F7] flex items-center justify-between gap-2"
                >
                  {editingCatId === cat.id ? (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <input
                        type="text"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        className="w-full px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-sm text-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveCategoryRename(cat.id)}
                        aria-label="Save category name"
                        className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs text-stone-500 font-mono tabular-nums">
                          {
                            menuItems.filter((m) => m.categoryId === cat.id)
                              .length
                          }{' '}
                          items
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditingCatName(cat.name);
                          }}
                          aria-label={`Rename ${cat.name}`}
                          className="p-1.5 text-stone-500 hover:text-zinc-900 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            aria-label={`Delete ${cat.name}`}
                            className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Food Items Manager */}
          <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-zinc-900">
                  Food Items ({menuItems.length})
                </h2>
                <p className="text-sm text-stone-600">
                  Edit names, descriptions, INR prices, photos, and live
                  availability.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateItemForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Food Item</span>
              </button>
            </div>

            {/* Add / Edit Item Form */}
            {showItemForm && (
              <form
                onSubmit={handleSaveMenuItem}
                className="p-6 rounded-2xl border border-stone-200 bg-[#FAF9F7] space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-zinc-900">
                    {editingItemId ? 'Edit Food Item' : 'Create New Food Item'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowItemForm(false)}
                    aria-label="Close food item editor"
                    className="p-1.5 text-stone-500 hover:text-zinc-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="item-name"
                      className="block text-xs font-semibold text-zinc-800 mb-1"
                    >
                      Dish Name
                    </label>
                    <input
                      id="item-name"
                      type="text"
                      required
                      value={itemForm.name}
                      onChange={(e) =>
                        setItemForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Truffle Dal Makhani"
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm text-zinc-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-price"
                      className="block text-xs font-semibold text-zinc-800 mb-1"
                    >
                      Price (INR ₹)
                    </label>
                    <input
                      id="item-price"
                      type="number"
                      min={0}
                      step={1}
                      required
                      value={itemForm.price}
                      onChange={(e) =>
                        setItemForm((p) => ({ ...p, price: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-stone-200 bg-white font-mono text-sm text-zinc-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-category"
                      className="block text-xs font-semibold text-zinc-800 mb-1"
                    >
                      Category
                    </label>
                    <select
                      id="item-category"
                      value={itemForm.categoryId}
                      onChange={(e) =>
                        setItemForm((p) => ({
                          ...p,
                          categoryId: e.target.value,
                        }))
                      }
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm text-zinc-900"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="item-desc"
                    className="block text-xs font-semibold text-zinc-800 mb-1"
                  >
                    Description
                  </label>
                  <textarea
                    id="item-desc"
                    rows={2}
                    value={itemForm.description}
                    onChange={(e) =>
                      setItemForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Key ingredients and preparation..."
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm text-zinc-900"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <div className="space-y-2">
                    <label
                      htmlFor="item-image-url"
                      className="block text-xs font-semibold text-zinc-800"
                    >
                      Food Image (Preset, URL, or File Upload)
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Choose image preset"
                        value={
                          IMAGE_PRESETS.some((p) => p.value === itemForm.image)
                            ? itemForm.image
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setItemForm((p) => ({
                              ...p,
                              image: e.target.value,
                            }));
                          }
                        }}
                        className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs text-zinc-900"
                      >
                        <option value="">Select preset artwork...</option>
                        {IMAGE_PRESETS.map((preset) => (
                          <option key={preset.value} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                      </select>

                      <label className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-stone-200 bg-white text-xs font-medium text-zinc-800 hover:bg-stone-50 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleDishImageUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <input
                      id="item-image-url"
                      type="text"
                      value={itemForm.image}
                      onChange={(e) =>
                        setItemForm((p) => ({ ...p, image: e.target.value }))
                      }
                      placeholder="Image URL or /src/assets/images/..."
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-200 bg-white font-mono text-xs text-zinc-800"
                    />
                  </div>

                  <div className="flex items-center gap-4 pt-2 md:pt-6">
                    <div className="w-28 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                      <DishArtwork
                        image={itemForm.image}
                        name={itemForm.name || 'Preview'}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setItemForm((p) => ({ ...p, isVeg: true }))
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            itemForm.isVeg
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                              : 'border-stone-200 bg-white text-stone-600'
                          }`}
                        >
                          <VegIndicator isVeg={true} showLabel />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItemForm((p) => ({ ...p, isVeg: false }))
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            !itemForm.isVeg
                              ? 'border-red-600 bg-red-50 text-red-900'
                              : 'border-stone-200 bg-white text-stone-600'
                          }`}
                        >
                          <VegIndicator isVeg={false} showLabel />
                        </button>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={itemForm.available}
                          onChange={(e) =>
                            setItemForm((p) => ({
                              ...p,
                              available: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded accent-zinc-900"
                        />
                        <span>Available for ordering</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowItemForm(false)}
                    className="px-4 py-2 min-h-[40px] rounded-xl border border-stone-200 bg-white text-sm font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 cursor-pointer"
                  >
                    {editingItemId ? 'Save Changes' : 'Create Item'}
                  </button>
                </div>
              </form>
            )}

            {/* Menu Items List */}
            <div className="divide-y divide-stone-100">
              {menuItems.map((item) => {
                const catName =
                  categories.find((c) => c.id === item.categoryId)?.name ||
                  'Uncategorized';
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-16 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                        <DishArtwork
                          image={item.image}
                          name={item.name}
                          unavailable={!item.available}
                          className="!aspect-auto h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <VegIndicator isVeg={item.isVeg} />
                          <p className="text-sm font-semibold text-zinc-900 truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-500 truncate">
                          {catName} ·{' '}
                          <span className="font-mono font-semibold text-zinc-800 tabular-nums">
                            {formatCurrencyINR(item.price)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item.id)}
                        className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          item.available
                            ? 'border-emerald-700/30 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                            : 'border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {item.available ? 'Available' : 'Unavailable'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditItemForm(item)}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:text-zinc-900 hover:bg-stone-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="p-2 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: DEMO ORDERS */}
      {activeTab === 'orders' && (
        <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6 animate-panel-enter">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-zinc-900">
                Recent Demo Orders
              </h2>
              <p className="text-sm text-stone-600">
                Orders placed via Demo Checkout or initiated via WhatsApp in
                this browser.
              </p>
            </div>
            {orders.length > 0 && (
              <button
                type="button"
                onClick={onClearOrders}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-stone-200 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer self-start sm:self-auto"
              >
                Clear History
              </button>
            )}
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl">
              <p className="text-sm font-medium text-zinc-800">
                No demo orders placed yet
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Add items to your cart and complete a checkout to see orders
                appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl border border-stone-200 bg-[#FAF9F7] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono font-semibold text-zinc-900">
                        {order.id}
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className="font-mono text-xs text-emerald-800 font-medium">
                        Table {order.tableNumber}
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className="text-xs text-stone-600">
                        {order.customerName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-medium text-zinc-700">
                        {order.channel === 'whatsapp'
                          ? 'WhatsApp Checkout'
                          : 'Demo Order'}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {order.items.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex justify-between text-sm text-zinc-800"
                      >
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatCurrencyINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-sm font-semibold text-zinc-900">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrencyINR(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
