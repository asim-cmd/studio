"use client";

import { Suspense } from 'react';
import { PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { Filters } from "./components/filters";
import { Sorting } from "./components/sorting";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function ProductGrid() {
  const firestore = useFirestore();
  const productsQuery = useMemoFirebase(() => firestore ? collection(firestore, "products") : null, [firestore]);
  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  return (
    <main className="lg:col-span-3">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-muted-foreground">
          {isLoading ? 'Loading...' : `${products?.length || 0} products`}
        </p>
        <Suspense>
          <Sorting />
        </Suspense>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {isLoading && Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="w-full aspect-[3/4]" />
        ))}
        {products?.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {/* TODO: Add pagination */}
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="animate-in fade-in-0 duration-500">
      <PageHeader title="Shop Collection" breadcrumbs={[{ label: "Shop", href: "/shop" }]} />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Suspense>
              <Filters />
            </Suspense>
          </aside>
          <ProductGrid />
        </div>
      </div>
    </div>
  );
}
