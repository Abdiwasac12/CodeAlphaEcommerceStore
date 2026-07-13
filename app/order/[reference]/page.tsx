import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderByReference } from "@/lib/orders";
import { buildWhatsAppUrlForOrder } from "@/lib/whatsapp";
import { OrderView } from "@/components/order/order-view";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

type Params = Promise<{ reference: string }>;

export default async function OrderConfirmationPage({
  params,
}: {
  params: Params;
}) {
  const { reference } = await params;
  const order = await getOrderByReference(reference);
  if (!order) notFound();

  const whatsappUrl = buildWhatsAppUrlForOrder(order);

  return (
    <OrderView
      initialWhatsappUrl={whatsappUrl}
      order={{
        reference: order.reference,
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        address: order.address,
        city: order.city,
        notes: order.notes,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        items: order.items.map((i) => ({
          id: i.id,
          name: i.name,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
      }}
    />
  );
}
