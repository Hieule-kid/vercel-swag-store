export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Price in cents (USD). */
  price: number;
  currency: string;
  category: string;
  images: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
};

export type Category = {
  slug: string;
  name: string;
  productCount: number;
};

export type Stock = {
  productId: string;
  stock: number;
  inStock: boolean;
  lowStock: boolean;
};

export type Promotion = {
  id: string;
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  validFrom: string;
  validUntil: string;
  active: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
  addedAt: string;
  product: Product;
  /** Line total in cents. */
  lineTotal: number;
};

export type Cart = {
  token: string;
  items: CartItem[];
  totalItems: number;
  /** Subtotal in cents. */
  subtotal: number;
  currency: string;
};
