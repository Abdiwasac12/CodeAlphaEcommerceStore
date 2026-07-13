import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type ProductSeed = {
  slug: string;
  name: string;
  description: string;
  brand: string;
  category: string;
  gender: string;
  price: number; // cents
  compareAt?: number;
  images: string[];
  colors: string[];
  sizes: number[];
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
};

const EU_SIZES = [39, 40, 41, 42, 43, 44, 45];

const products: ProductSeed[] = [
  {
    slug: "aero-glide-runner",
    name: "Aero Glide Runner",
    description:
      "Engineered for the daily miles. A featherlight knit upper wraps the foot while a responsive foam midsole returns energy on every stride. Breathable, seamless, and built to disappear on your feet.",
    brand: "Sole Labs",
    category: "Running",
    gender: "Unisex",
    price: 12900,
    compareAt: 15900,
    images: ["/products/1g.png", "/products/1gr.png", "/products/1p.png"],
    colors: ["Olive", "Graphite", "Plum"],
    sizes: EU_SIZES,
    stock: 42,
    rating: 4.8,
    reviewCount: 214,
    featured: true,
  },
  {
    slug: "cloud-strider-lite",
    name: "Cloud Strider Lite",
    description:
      "The everyday trainer reimagined. Plush yet stable, the Cloud Strider Lite pairs a cushioned collar with a grippy rubber outsole so you can move from the gym to the street without missing a beat.",
    brand: "Sole Labs",
    category: "Training",
    gender: "Men",
    price: 10900,
    images: ["/products/2g.png", "/products/2gr.png"],
    colors: ["Olive", "Graphite"],
    sizes: EU_SIZES,
    stock: 30,
    rating: 4.6,
    reviewCount: 138,
    featured: true,
  },
  {
    slug: "meridian-court",
    name: "Meridian Court",
    description:
      "A clean, court-inspired silhouette with premium coated leather and a minimalist profile. The Meridian Court is the versatile sneaker that finishes every outfit.",
    brand: "Atlas",
    category: "Lifestyle",
    gender: "Unisex",
    price: 13900,
    compareAt: 16500,
    images: ["/products/3b.png", "/products/3bl.png", "/products/3gr.png"],
    colors: ["Black", "Blue", "Graphite"],
    sizes: EU_SIZES,
    stock: 55,
    rating: 4.9,
    reviewCount: 402,
    featured: true,
  },
  {
    slug: "nova-knit-slip",
    name: "Nova Knit Slip-On",
    description:
      "Effortless from door to destination. A one-piece stretch-knit upper slips on instantly and hugs the foot, while the sculpted footbed keeps you comfortable all day.",
    brand: "Atlas",
    category: "Lifestyle",
    gender: "Women",
    price: 9900,
    images: ["/products/4p.png", "/products/4w.png"],
    colors: ["Plum", "White"],
    sizes: EU_SIZES,
    stock: 24,
    rating: 4.5,
    reviewCount: 96,
    featured: false,
  },
  {
    slug: "velocity-track-pro",
    name: "Velocity Track Pro",
    description:
      "Race-day ready. A carbon-infused plate and ultra-light foam propel you forward, while the locked-in heel keeps everything tight through the final sprint.",
    brand: "Sole Labs",
    category: "Running",
    gender: "Unisex",
    price: 17900,
    compareAt: 19900,
    images: ["/products/5bl.png", "/products/5o.png", "/products/5r.png"],
    colors: ["Blue", "Orange", "Red"],
    sizes: EU_SIZES,
    stock: 18,
    rating: 4.9,
    reviewCount: 311,
    featured: true,
  },
  {
    slug: "terra-trail-gtx",
    name: "Terra Trail GTX",
    description:
      "Grip that goes anywhere. Aggressive lugs bite into loose terrain and a water-resistant shell keeps the elements out, so the trail is never off-limits.",
    brand: "Ridgeline",
    category: "Outdoor",
    gender: "Men",
    price: 15900,
    images: ["/products/6g.png", "/products/6w.png"],
    colors: ["Olive", "White"],
    sizes: EU_SIZES,
    stock: 27,
    rating: 4.7,
    reviewCount: 152,
    featured: false,
  },
  {
    slug: "halo-lifestyle-mid",
    name: "Halo Lifestyle Mid",
    description:
      "Street-smart and statement-ready. A mid-cut profile, tonal detailing, and a cushioned collar make the Halo the pair you reach for when the fit matters.",
    brand: "Atlas",
    category: "Lifestyle",
    gender: "Unisex",
    price: 14500,
    compareAt: 17000,
    images: ["/products/7g.png", "/products/7p.png"],
    colors: ["Olive", "Plum"],
    sizes: EU_SIZES,
    stock: 33,
    rating: 4.6,
    reviewCount: 187,
    featured: true,
  },
  {
    slug: "apex-hoops-elite",
    name: "Apex Hoops Elite",
    description:
      "Built for the hardwood. High-rebound cushioning absorbs hard landings while the multidirectional tread locks in traction for every cut, crossover, and drive.",
    brand: "Ridgeline",
    category: "Basketball",
    gender: "Men",
    price: 16900,
    images: ["/products/8b.png", "/products/8gr.png"],
    colors: ["Black", "Graphite"],
    sizes: EU_SIZES,
    stock: 21,
    rating: 4.8,
    reviewCount: 143,
    featured: false,
  },
];

async function main() {
  console.log("Seeding database...");

  // Users
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const demoPassword = await bcrypt.hash("Demo@1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@sole.store" },
    update: {},
    create: {
      name: "Store Admin",
      email: "admin@sole.store",
      password: adminPassword,
      role: "ADMIN",
      phone: "252612345678",
    },
  });

  await prisma.user.upsert({
    where: { email: "demo@sole.store" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "demo@sole.store",
      password: demoPassword,
      role: "USER",
      phone: "252611111111",
    },
  });

  // Products
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { ...p },
      create: { ...p },
    });
  }

  console.log(`Seeded ${products.length} products and 2 users.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
