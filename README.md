# SOLE — E-commerce Store

A modern, mobile-first e-commerce store for a shoe brand, built as CodeAlpha Internship **Task 1**. Customers browse products, manage a cart, and place orders that hand off to **WhatsApp** for confirmation and payment.

## Stack

- **Next.js 16.2** (App Router, Server Components, Server Actions, Route Handlers, `proxy.ts`)
- **React 19**
- **Prisma 7** ORM with the **`@prisma/adapter-pg`** driver adapter → **PostgreSQL** (Prisma Postgres cloud)
- **Auth:** custom JWT sessions signed with **jose**, stored in an httpOnly cookie; passwords hashed with **bcryptjs**
- **Validation:** **Zod** (shared between client forms and server actions)
- **Client data:** **TanStack React Query** (product browsing/filtering) + **React Hook Form** (checkout)
- **Cart:** **Zustand** with `localStorage` persistence
- **UI:** Tailwind CSS v4 + shadcn/ui (radix-ui), **sonner** toasts, a restrained neutral palette

## Features

- Product listings with live search, category/gender filters, and sorting (React Query + shareable URLs)
- Product detail pages with image gallery, color/size selection, stock awareness
- Persistent shopping cart (slide-out drawer + full cart page)
- Checkout with validated form; **order handoff to WhatsApp** with a pre-filled order summary
- Order confirmation page + user order history
- User registration / login / logout with protected `/account` routes
- Prices stored in minor units (cents) to avoid float errors; server **recomputes totals** from the DB (never trusts the client)

## Getting started

```bash
pnpm install

# Environment (.env)
#   DATABASE_URL=...            # PostgreSQL connection string
#   SESSION_SECRET=...          # openssl rand -base64 32
#   NEXT_PUBLIC_WHATSAPP_NUMBER=252612345678   # digits only, international format
#   NEXT_PUBLIC_STORE_NAME=SOLE

pnpm db:generate   # generate Prisma client
pnpm db:push       # sync schema to the database
pnpm db:seed       # seed 8 products + demo users

pnpm dev           # http://localhost:3000
```

### Demo accounts

| Role  | Email             | Password    |
| ----- | ----------------- | ----------- |
| User  | demo@sole.store   | Demo@1234   |
| Admin | admin@sole.store  | Admin@123   |

## Project structure

```
app/
  actions/          Server Actions (auth, orders)
  api/              Route Handlers (products, me)
  products/         Listing + [slug] detail
  cart/ checkout/   Cart + checkout (WhatsApp handoff)
  order/[reference] Order confirmation
  account/          Profile + order history (protected)
  login/ register/  Auth pages
components/
  layout/ product/ cart/ ui/
lib/
  prisma.ts session.ts dal.ts validations.ts
  products.ts orders.ts whatsapp.ts cart-store.ts
prisma/
  schema.prisma seed.ts
proxy.ts            Route protection (optimistic session check)
```

## Notes

- Money is stored as integer cents throughout.
- Server Actions and Route Handlers each verify the session server-side; `proxy.ts` only does optimistic cookie checks for redirects.
