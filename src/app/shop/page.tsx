import { Suspense } from 'react';
import { PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { Filters } from "./components/filters";
import { Sorting } from "./components/sorting";

export default function ShopPage() {
  return (
    <>
      <PageHeader title="Shop Collection" breadcrumbs={[{ label: "Shop", href: "/shop" }]} />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Suspense>
              <Filters />
            </Suspense>
          </aside>
          <main className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
                <p className="text-sm text-muted-foreground">{products.length} products</p>
                <Suspense>
                    <Sorting />
                </Suspense>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {/* TODO: Add pagination */}
          </main>
        </div>
      </div>
    </>
  );
}
