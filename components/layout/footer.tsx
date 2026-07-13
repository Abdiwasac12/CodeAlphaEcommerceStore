import Link from "next/link";
import { STORE, CATEGORIES } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <span className="text-lg font-semibold tracking-tight">
            {STORE.name}
          </span>
          <p className="max-w-xs text-sm text-muted-foreground">
            Performance and lifestyle footwear, designed to move different.
            Order in seconds, checkout over WhatsApp.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Shop</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/products" className="hover:text-foreground">
                All products
              </Link>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link
                  href={`/products?category=${c}`}
                  className="hover:text-foreground"
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Account</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/account" className="hover:text-foreground">
                My account
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="hover:text-foreground">
                Order history
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-foreground">
                Cart
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Support</h3>
          <p className="text-sm text-muted-foreground">
            Questions about sizing or delivery? Message us on WhatsApp and we&apos;ll
            help you out.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {STORE.name}. All rights reserved.
          </p>
          <p>Built with Next.js, Prisma &amp; PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
