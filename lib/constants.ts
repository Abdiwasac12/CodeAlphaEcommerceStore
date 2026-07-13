// Shared, client-safe store configuration.
export const STORE = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "SOLE",
  tagline: "Move different.",
  // Fallback recipient if a customer's phone is missing/unusable. The order
  // WhatsApp deep link normally opens a chat with the customer's own number.
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  // Country dialing code (digits only) used to normalize local phone numbers
  // to international WhatsApp format. Default: 252 (Somalia).
  defaultCountryCode: process.env.NEXT_PUBLIC_DEFAULT_COUNTRY_CODE || "252",
  currency: "USD",
  freeShippingThreshold: 15000, // cents ($150)
  shippingFlat: 800, // cents ($8)
} as const;

export const CATEGORIES = [
  "Running",
  "Training",
  "Lifestyle",
  "Basketball",
  "Outdoor",
] as const;

export const GENDERS = ["Men", "Women", "Unisex"] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];
