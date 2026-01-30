import { Timestamp } from "firebase/firestore";

export type Category = {
  id: number;
  name: string;
  slug: string;
  imageId: string;
};

export type Product = {
  id: string; // Changed to string for Firestore document ID
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number; // Keeping as number to match mock data for now
  imageIds: string[];
  sold?: number;
};

export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Timestamp;
};

export type Order = {
  id: string;
  userId: string; // Changed to string for Firestore user ID
  date: string;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: OrderItem[];
};

export type OrderItem = {
  productId: string; // Changed to string
  quantity: number;
  price: number;
};

export type Customer = {
  id: string; // Changed to string
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  joinDate: string;
};

export type Banner = {
  id: string;
  imageUrl: string;
  altText: string;
  linkUrl?: string;
};
