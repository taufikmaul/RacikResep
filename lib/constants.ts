export const CURRENCIES = [
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "GBP", label: "British Pound (£)" },
  { value: "JPY", label: "Japanese Yen (¥)" },
  { value: "IDR", label: "Indonesian Rupiah (Rp)" },
];

export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "id", label: "Bahasa Indonesia" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "zh", label: "中文" },
  { value: "ja", label: "日本語" },
];

export const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const PROFIT_MARGIN_THRESHOLDS = {
  EXCELLENT: 50,
  GOOD: 35,
  FAIR: 25,
  LOW: 0,
};

export const PROFIT_MARGIN_LEVELS = [
  {
    threshold: PROFIT_MARGIN_THRESHOLDS.EXCELLENT,
    label: "Excellent",
    color: "bg-green-100 text-green-800",
  },
  {
    threshold: PROFIT_MARGIN_THRESHOLDS.GOOD,
    label: "Good",
    color: "bg-emerald-100 text-emerald-800",
  },
  {
    threshold: PROFIT_MARGIN_THRESHOLDS.FAIR,
    label: "Fair",
    color: "bg-yellow-100 text-yellow-800",
  },
  {
    threshold: PROFIT_MARGIN_THRESHOLDS.LOW,
    label: "Low",
    color: "bg-orange-100 text-orange-800",
  },
  {
    threshold: -Infinity,
    label: "Loss",
    color: "bg-red-100 text-red-800",
  },
];

export const CHART_COLORS = {
  COGS: "hsl(var(--chart-1))",
  ESTIMATED_PRICE: "hsl(var(--chart-2))",
  INGREDIENTS: "hsl(220, 70%, 60%)",
  RECIPES: "hsl(142, 70%, 60%)",
  PROFIT: "hsl(280, 70%, 60%)",
};

export const CHART_CONFIG = {
  cogs: { label: "COGS", color: CHART_COLORS.COGS },
  estimated_price: {
    label: "Est. Price",
    color: CHART_COLORS.ESTIMATED_PRICE,
  },
  ingredients: { label: "Ingredients", color: CHART_COLORS.INGREDIENTS },
  recipes: { label: "Recipes", color: CHART_COLORS.RECIPES },
  profit: { label: "Profit", color: CHART_COLORS.PROFIT },
};

export const ACTIVITY_COLORS: Record<string, string> = {
  ingredient: "bg-blue-100 text-blue-800",
  recipe: "bg-green-100 text-green-800",
  pricing: "bg-purple-100 text-purple-800",
  category: "bg-orange-100 text-orange-800",
  default: "bg-gray-100 text-gray-800",
};
