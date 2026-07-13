// Client-safe product shape passed from Server Components to Client Components.
export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  description: string;
  brand: string;
  category: string;
  gender: string;
  price: number;
  compareAt: number | null;
  images: string[];
  colors: string[];
  sizes: number[];
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
};

type ProductLike = {
  id: string;
  slug: string;
  name: string;
  description: string;
  brand: string;
  category: string;
  gender: string;
  price: number;
  compareAt: number | null;
  images: string[];
  colors: string[];
  sizes: number[];
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
};

export function toProductDTO(p: ProductLike): ProductDTO {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    brand: p.brand,
    category: p.category,
    gender: p.gender,
    price: p.price,
    compareAt: p.compareAt,
    images: p.images,
    colors: p.colors,
    sizes: p.sizes,
    stock: p.stock,
    rating: p.rating,
    reviewCount: p.reviewCount,
    featured: p.featured,
  };
}
