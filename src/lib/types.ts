export type Category = {
  id: number;
  name: string;
  slug: string;
  imageId: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  imageIds: string[];
  sold?: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string;
};

export type Order = {
  id: string;
  userId: number;
  date: string;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: OrderItem[];
};

export type OrderItem = {
  productId: number;
  quantity: number;
  price: number;
};

export type Customer = {
  id: number;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  joinDate: string;
};
