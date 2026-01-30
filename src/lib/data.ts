import type { Product, Category, Order, Customer } from './types';

export const categories: Category[] = [
  { id: 1, name: 'Rings', slug: 'rings', imageId: 'category-rings' },
  { id: 2, name: 'Necklaces', slug: 'necklaces', imageId: 'category-necklaces' },
  { id: 3, name: 'Bracelets', slug: 'bracelets', imageId: 'category-bracelets' },
  { id: 4, name: 'Earrings', slug: 'earrings', imageId: 'category-earrings' },
];

export const products: Product[] = [
  { id: '1', name: 'Golden Serenity Ring', slug: 'golden-serenity-ring', description: 'A beautiful ring with a classic design.', price: 299.99, stock: 10, categoryId: 1, imageIds: ['product-1'], sold: 150 },
  { id: '2', name: 'Silver Moonstone Necklace', slug: 'silver-moonstone-necklace', description: 'Elegant necklace featuring a radiant moonstone.', price: 189.50, stock: 15, categoryId: 2, imageIds: ['product-2'], sold: 210 },
  { id: '3', name: 'Rose Gold Charm Bracelet', slug: 'rose-gold-charm-bracelet', description: 'A charming bracelet to hold your memories.', price: 150.00, stock: 20, categoryId: 3, imageIds: ['product-3'], sold: 180 },
  { id: '4', name: 'Diamond Stud Earrings', slug: 'diamond-stud-earrings', description: 'Timeless diamond studs for any occasion.', price: 750.00, stock: 5, categoryId: 4, imageIds: ['product-4'], sold: 95 },
  { id: '5', name: 'Emerald Pendant', slug: 'emerald-pendant', description: 'A vibrant emerald pendant on a fine gold chain.', price: 450.00, stock: 8, categoryId: 2, imageIds: ['product-5'], sold: 110 },
  { id: '6', name: 'Sapphire Engagement Ring', slug: 'sapphire-engagement-ring', description: 'A stunning sapphire ring for a special moment.', price: 1200.00, stock: 3, categoryId: 1, imageIds: ['product-6'], sold: 40 },
  { id: '7', name: 'Pearl Drop Necklace', slug: 'pearl-drop-necklace', description: 'Classic beauty with a single pearl drop.', price: 220.00, stock: 12, categoryId: 2, imageIds: ['product-7'], sold: 130 },
  { id: '8', name: 'Gold Bangle', slug: 'gold-bangle', description: 'A simple yet elegant gold bangle.', price: 350.00, stock: 18, categoryId: 3, imageIds: ['product-8'], sold: 175 },
  { id: '9', name: 'Ruby Teardrop Earrings', slug: 'ruby-teardrop-earrings', description: 'Passionate ruby earrings in a teardrop shape.', price: 600.00, stock: 7, categoryId: 4, imageIds: ['product-9'], sold: 88 },
  { id: '10', name: 'Opal Statement Ring', slug: 'opal-statement-ring', description: 'A mesmerizing opal ring that makes a statement.', price: 480.00, stock: 9, categoryId: 1, imageIds: ['product-10'], sold: 105 },
  { id: '11', name: 'Amethyst Locket', slug: 'amethyst-locket', description: 'A vintage-inspired locket with a central amethyst.', price: 195.00, stock: 14, categoryId: 2, imageIds: ['product-11'], sold: 92 },
  { id: '12', name: 'Turquoise Cuff', slug: 'turquoise-cuff', description: 'A bold turquoise cuff bracelet for a bohemian look.', price: 210.00, stock: 11, categoryId: 3, imageIds: ['product-12'], sold: 140 },
];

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
