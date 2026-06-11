export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  rating: number;
}

export interface ProductQuery {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  categories?: string[];
  sortBy?: keyof Pick<Product, 'title' | 'category' | 'price' | 'stock'>;
  sortDirection?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
}
