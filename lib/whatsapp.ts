import { STORE } from "./constants";
import { formatPrice } from "./format";

export type WhatsAppOrderLine = {
  name: string;
  quantity: number;
  price: number; // cents
  size?: number | null;
  color?: string | null;
};

export type WhatsAppOrder = {
  reference: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes?: string | null;
  items: WhatsAppOrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
};

/**
 * Normalizes a user-entered phone number into the digits-only international
 * format WhatsApp expects (no "+", spaces, dashes or leading zeros).
 *
 * Handles the common cases:
 *   "+252 63 779 6962"   -> "252637796962"
 *   "+2520637796962"     -> "252637796962"  (trunk 0 after country code)
 *   "0637796962"         -> "252637796962"  (local number with trunk 0)
 *   "00252637796962"     -> "252637796962"  (00 international prefix)
 *   "637796962"          -> "252637796962"  (bare local subscriber number)
 */
export function normalizeWhatsAppNumber(
  raw: string,
  countryCode: string
): string {
  let digits = (raw || "").replace(/\D/g, ""); // strips "+", spaces, dashes…
  if (!digits) return "";
  const cc = (countryCode || "").replace(/\D/g, "");

  // "00" international prefix.
  if (digits.startsWith("00")) digits = digits.slice(2);

  if (cc) {
    if (digits.startsWith(cc + "0")) {
      // Country code followed by a trunk 0, e.g. 252 0 63…
      digits = cc + digits.slice(cc.length + 1);
    } else if (digits.startsWith("0")) {
      // Local number with a leading trunk 0.
      digits = cc + digits.slice(1);
    } else if (!digits.startsWith(cc) && digits.length <= 9) {
      // Bare local subscriber number without country code.
      digits = cc + digits;
    }
  }
  return digits;
}

/**
 * Builds a wa.me deep link with a pre-filled order summary. The chat opens
 * with the *customer's* number (normalized), falling back to the store number
 * only if the customer's phone can't be used. Works on mobile and desktop.
 */
export function buildWhatsAppUrl(order: WhatsAppOrder): string {
  const lines: string[] = [];
  lines.push(`*New order — ${STORE.name}*`);
  lines.push(`Ref: ${order.reference}`);
  lines.push("");
  lines.push("*Items*");
  for (const item of order.items) {
    const variant = [
      item.color ? item.color : null,
      item.size ? `EU ${item.size}` : null,
    ]
      .filter(Boolean)
      .join(", ");
    const label = variant ? `${item.name} (${variant})` : item.name;
    lines.push(
      `• ${label} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`
    );
  }
  lines.push("");
  lines.push(`Subtotal: ${formatPrice(order.subtotal)}`);
  lines.push(
    `Shipping: ${order.shipping === 0 ? "Free" : formatPrice(order.shipping)}`
  );
  lines.push(`*Total: ${formatPrice(order.total)}*`);
  lines.push("");
  lines.push("*Deliver to*");
  lines.push(order.customerName);
  lines.push(order.customerPhone);
  lines.push(`${order.address}, ${order.city}`);
  if (order.notes) {
    lines.push("");
    lines.push(`Notes: ${order.notes}`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  // Open the chat with the customer's own number (what they entered at
  // checkout). Fall back to the configured store number if it's unusable.
  const recipient =
    normalizeWhatsAppNumber(order.customerPhone, STORE.defaultCountryCode) ||
    STORE.whatsappNumber;
  return `https://wa.me/${recipient}?text=${text}`;
}

type OrderRecordForWhatsApp = {
  reference: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  items: {
    name: string;
    quantity: number;
    price: number;
    size: number | null;
    color: string | null;
  }[];
};

/** Convenience wrapper that builds the deep link straight from an order record. */
export function buildWhatsAppUrlForOrder(order: OrderRecordForWhatsApp): string {
  return buildWhatsAppUrl({
    reference: order.reference,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.address,
    city: order.city,
    notes: order.notes,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    items: order.items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      size: i.size,
      color: i.color,
    })),
  });
}
