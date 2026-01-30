import { Timestamp } from "firebase/firestore";

export type Category = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  imageUrl: string;
  galleryImageUrls?: string[];
  sold?: number;
  createdAt: Timestamp;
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
  userId: string;
  orderDate: Timestamp;
  totalAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentProofUrl?: string;
  shippingInfo: { [key: string]: string };
  // items are in a subcollection
};

export type OrderItem = {
  id: string;
  productId: string;
  name: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  joinDate: string;
};

export type ContentBlock = {
  id: string;
  blockId: string;
  title?: string;
  subtitle?: string;
  bodyText?: string;
  imageUrl?: string;
  altText?: string;
  linkUrl?: string;
};
