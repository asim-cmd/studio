import type { Product, Category, Order, Customer } from './types';

export const categories: Category[] = [];

export const products: Product[] = [];

export const orders: Order[] = [
    { id: 'AU-12034', userId: '1', date: '2023-10-26', total: 750.00, status: 'Delivered', items: [{ productId: '4', quantity: 1, price: 750.00 }] },
    { id: 'AU-12035', userId: '2', date: '2023-10-28', total: 189.50, status: 'Shipped', items: [{ productId: '2', quantity: 1, price: 189.50 }] },
    { id: 'AU-12036', userId: '1', date: '2023-11-05', total: 350.00, status: 'Processing', items: [{ productId: '8', quantity: 1, price: 350.00 }] },
    { id: 'AU-12037', userId: '3', date: '2023-11-10', total: 600.00, status: 'Pending', items: [{ productId: '9', quantity: 1, price: 600.00 }] },
    { id: 'AU-12038', userId: '4', date: '2023-11-12', total: 409.99, status: 'Delivered', items: [{ productId: '1', quantity: 1, price: 299.99}, { productId: '5', quantity: 1, price: 110.00 }] },
];

export const customers: Customer[] = [
    { id: '1', name: 'Alice Johnson', email: 'alice@example.com', totalOrders: 2, totalSpent: 1100.00, joinDate: '2023-01-15' },
    { id: '2', name: 'Bob Williams', email: 'bob@example.com', totalOrders: 1, totalSpent: 189.50, joinDate: '2023-02-20' },
    { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', totalOrders: 1, totalSpent: 600.00, joinDate: '2023-03-01' },
    { id: '4', name: 'Diana Prince', email: 'diana@example.com', totalOrders: 1, totalSpent: 409.99, joinDate: '2023-04-11' },
    { id: '5', name: 'Ethan Hunt', email: 'ethan@example.com', totalOrders: 0, totalSpent: 0, joinDate: '2023-05-21' },
];
