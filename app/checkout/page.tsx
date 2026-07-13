import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  // Hard server-side guard: even if the proxy is bypassed, an unauthenticated
  // user can never render the checkout page.
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/checkout");
  }

  return (
    <CheckoutForm
      user={{ name: user.name, email: user.email, phone: user.phone }}
    />
  );
}
