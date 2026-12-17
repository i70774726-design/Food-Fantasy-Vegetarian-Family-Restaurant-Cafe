import {
  MenuCategory,
  MenuItem,
  RestaurantSettings,
  TableConfig,
} from '../types/restaurant';

export const HERO_IMAGE_PATH =
  '/src/assets/images/hero_restaurant_spread_1797514205746.jpg';

export const IMAGE_PRESETS: Array<{ label: string; value: string }> = [
  {
    label: 'Charred Paneer Tikka',
    value: '/src/assets/images/dish_paneer_tikka_1797514208098.jpg',
  },
  {
    label: 'Smoked Butter Chicken',
    value: '/src/assets/images/dish_butter_chicken_1797514206541.jpg',
  },
  {
    label: 'Saffron Dum Biryani',
    value: '/src/assets/images/dish_dum_biryani_1797514208794.jpg',
  },
  {
    label: 'Crispy Lotus Stem',
    value: '/src/assets/images/dish_crispy_lotus_stem_1797514207874.jpg',
  },
  {
    label: 'Saffron Rasmalai',
    value: '/src/assets/images/dish_saffron_rasmalai_1797514208098.jpg',
  },
  {
    label: 'Illustrated Garlic Naan',
    value: 'svg:naan',
  },
  {
    label: 'Illustrated Kokum Cooler',
    value: 'svg:kokum',
  },
  {
    label: 'Illustrated Masala Chai',
    value: 'svg:chai',
  },
];

export const getDefaultSettings = (): RestaurantSettings => ({
  name: 'Tamarind & Copper',
  logo: 'monogram:TC',
  whatsappNumber: '',
  websiteUrl:
    typeof window !== 'undefined'
      ? window.location.origin
      : '',
  welcomeMessage:
    'Contemporary charcoal-fired plates, slow-simmered curries, and seasonal regional specials prepared fresh for your table.',
  currency: 'INR',
  enableTax: true,
  taxRate: 5,
});

export const DEFAULT_CATEGORIES: MenuCategory[] = [
  { id: 'cat-starters', name: 'Starters & Grill', sortOrder: 1 },
  { id: 'cat-mains', name: 'Signature Mains', sortOrder: 2 },
  { id: 'cat-biryani-breads', name: 'Biryani & Breads', sortOrder: 3 },
  { id: 'cat-desserts-drinks', name: 'Desserts & Coolers', sortOrder: 4 },
];

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'item-paneer-tikka',
    name: 'Charred Malai Paneer Tikka',
    description:
      'Cottage cheese marinated in roasted cumin, Kashmiri chili, and hung curd, blistered over charcoal with mint chutney and pickled shallots.',
    price: 360,
    categoryId: 'cat-starters',
    image: '/src/assets/images/dish_paneer_tikka_1797514208098.jpg',
    isVeg: true,
    available: true,
  },
  {
    id: 'item-lotus-stem',
    name: 'Crispy Honey-Chili Lotus Stem',
    description:
      'Thinly sliced lotus root flash-crisped and glazed in wildflower honey, toasted sesame, spring scallions, and crushed red chili.',
    price: 340,
    categoryId: 'cat-starters',
    image: '/src/assets/images/dish_crispy_lotus_stem_1797514207874.jpg',
    isVeg: true,
    available: true,
  },
  {
    id: 'item-butter-chicken',
    name: 'Old Delhi Smoked Butter Chicken',
    description:
      'Tandoor-roasted chicken tikka simmered in heirloom tomato makhani, cultured white butter, and dried kasuri methi. Served with garlic naan.',
    price: 540,
    categoryId: 'cat-mains',
    image: '/src/assets/images/dish_butter_chicken_1797514206541.jpg',
    isVeg: false,
    available: true,
  },
  {
    id: 'item-dum-biryani',
    name: 'Awadhi Saffron Chicken Dum Biryani',
    description:
      'Long-grain aged basmati sealed in a copper handi with saffron milk, caramelized shallots, fresh mint, and roasted cumin cucumber raita.',
    price: 580,
    categoryId: 'cat-biryani-breads',
    image: '/src/assets/images/dish_dum_biryani_1797514208794.jpg',
    isVeg: false,
    available: true,
  },
  {
    id: 'item-garlic-naan',
    name: 'Roasted Garlic & Kalonji Naan',
    description:
      '48-hour fermented sourdough flatbread baked against clay tandoor walls, brushed with browned garlic butter and nigella seeds.',
    price: 120,
    categoryId: 'cat-biryani-breads',
    image: 'svg:naan',
    isVeg: true,
    available: true,
  },
  {
    id: 'item-rasmalai',
    name: 'Saffron Pistachio Rasmalai Cake',
    description:
      'Chilled cardamom milk sponge soaked in Kashmiri saffron rabri, finished with crushed Iranian pistachios and dried Damask rose petals.',
    price: 290,
    categoryId: 'cat-desserts-drinks',
    image: '/src/assets/images/dish_saffron_rasmalai_1797514208098.jpg',
    isVeg: true,
    available: true,
  },
  {
    id: 'item-kokum-fizz',
    name: 'Spiced Kokum & Curry Leaf Cooler',
    description:
      'Coastal sun-dried kokum reduction shaken with charred curry leaf syrup, black salt, lime, and chilled sparkling water.',
    price: 195,
    categoryId: 'cat-desserts-drinks',
    image: 'svg:kokum',
    isVeg: true,
    available: true,
  },
  {
    id: 'item-masala-chai',
    name: 'Single-Estate Assam Masala Chai',
    description:
      'Whole crushed green cardamom, fresh ginger root, and Tellicherry black peppercorn brewed slow with Assam orthodox leaves.',
    price: 140,
    categoryId: 'cat-desserts-drinks',
    image: 'svg:chai',
    isVeg: true,
    available: false,
  },
];

export const DEFAULT_TABLES: TableConfig[] = [
  { id: 'tbl-01', number: '01', label: 'Window Booth 01', seats: 2 },
  { id: 'tbl-02', number: '02', label: 'Window Booth 02', seats: 4 },
  { id: 'tbl-03', number: '03', label: 'Main Dining 03', seats: 4 },
  { id: 'tbl-04', number: '04', label: 'Main Dining 04', seats: 6 },
  { id: 'tbl-05', number: '05', label: 'Courtyard Table 05', seats: 4 },
  { id: 'tbl-06', number: '06', label: 'Chef Counter 06', seats: 2 },
];
