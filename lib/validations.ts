import { z } from "zod";
import { CATEGORIES, GENDERS } from "./constants";

// ---- Auth ----
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    email: z.email("Please enter a valid email").trim().toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-zA-Z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// ---- Account ----
const phoneField = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(20, "Enter a valid phone number")
  .regex(/^[+0-9()\-\s]+$/, "Enter a valid phone number");

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  phone: phoneField.optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-zA-Z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must differ from the current one",
    path: ["newPassword"],
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ---- Cart / order ----
export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  size: z.number().int().nullable().optional(),
  color: z.string().nullable().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(80),
  customerEmail: z.email("Enter a valid email").trim().toLowerCase(),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .regex(/^[+0-9()\-\s]+$/, "Enter a valid phone number"),
  address: z.string().trim().min(5, "Address is required").max(200),
  city: z.string().trim().min(2, "City is required").max(80),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(cartItemSchema).min(1, "Your cart is empty"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

// Editing delivery/contact details on an existing (pending) order.
export const orderContactSchema = z.object({
  reference: z.string().trim().min(1),
  customerName: z.string().trim().min(2, "Full name is required").max(80),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .regex(/^[+0-9()\-\s]+$/, "Enter a valid phone number"),
  address: z.string().trim().min(5, "Address is required").max(200),
  city: z.string().trim().min(2, "City is required").max(80),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export type OrderContactInput = z.infer<typeof orderContactSchema>;

// ---- Admin: product management ----
export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(120),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required")
      .max(140)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
    description: z.string().trim().min(10, "Add a longer description").max(4000),
    brand: z.string().trim().min(1, "Brand is required").max(60),
    category: z.enum(CATEGORIES),
    gender: z.enum(GENDERS),
    price: z.number().int("Invalid price").min(1, "Price must be greater than 0"),
    compareAt: z.number().int().min(0).nullable().optional(),
    images: z.array(z.string().trim().min(1)).min(1, "Add at least one image"),
    colors: z.array(z.string().trim().min(1)).default([]),
    sizes: z.array(z.number().int().min(1)).default([]),
    stock: z.number().int().min(0, "Stock cannot be negative"),
    rating: z.number().min(0).max(5).default(0),
    reviewCount: z.number().int().min(0).default(0),
    featured: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.compareAt == null || d.compareAt === 0 || d.compareAt > d.price, {
    message: "Compare-at price should be higher than the price",
    path: ["compareAt"],
  });

export type ProductInput = z.infer<typeof productSchema>;

export const updateOrderStatusSchema = z.object({
  reference: z.string().trim().min(1),
  status: z.enum(ORDER_STATUSES),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

// Admin editing every contact/delivery field on an order (any status).
export const adminOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(80),
  customerEmail: z.email("Enter a valid email").trim().toLowerCase(),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .regex(/^[+0-9()\-\s]+$/, "Enter a valid phone number"),
  address: z.string().trim().min(5, "Address is required").max(200),
  city: z.string().trim().min(2, "City is required").max(80),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  status: z.enum(ORDER_STATUSES),
});

export type AdminOrderInput = z.infer<typeof adminOrderSchema>;

// ---- Admin: customer management ----
export const ROLES = ["USER", "ADMIN"] as const;

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[a-zA-Z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  password: passwordField,
  phone: phoneField.optional().or(z.literal("")),
  role: z.enum(ROLES),
});

export const updateCustomerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  phone: phoneField.optional().or(z.literal("")),
  role: z.enum(ROLES),
  // Optional — only sets a new password when provided.
  newPassword: passwordField.optional().or(z.literal("")),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

// ---- Product filters (parsed from search params) ----
export const productFilterSchema = z.object({
  q: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
  gender: z.enum(GENDERS).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc", "rating"]).default("newest"),
});
