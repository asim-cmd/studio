"use client";

import Image from "next/image";
import { notFound } from "next/navigation";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit, getDocs } from "firebase/firestore";
import type { Product, Category } from "@/lib/types";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductImageGallery } from "@/components/product-image-gallery";
import { useEffect, useState } from "react";


function ProductPageSkeleton() {
  return (
    <>
      <div className="bg-muted/40 py-8 border-b">
        <div className="container mx-auto px-4">
          <Skeleton className="h-5 w-1/3 mb-4" />
          <Skeleton className="h-10 w-2/3" />
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-6">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-20 w-full" />
            <Separator />
            <div className="flex gap-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 flex-1" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


export default function ProductPage({ params }: { params: { slug: string } }) {
  const firestore = useFirestore();
  const [category, setCategory] = useState<Category | null>(null);

  const productQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "products"), where("slug", "==", params.slug), limit(1));
  }, [firestore, params.slug]);

  const { data: products, isLoading: isLoadingProduct } = useCollection<Product>(productQuery);
  const product = products?.[0];
  
  const relatedProductsQuery = useMemoFirebase(() => {
    if (!firestore || !product?.categoryId) return null;
    return query(collection(firestore, "products"), where("categoryId", "==", product.categoryId), where("slug", "!=", product.slug), limit(4));
  }, [firestore, product]);

  const { data: relatedProducts, isLoading: isLoadingRelated } = useCollection<Product>(relatedProductsQuery);

  useEffect(() => {
    const fetchCategory = async () => {
        if (firestore && product?.categoryId) {
            const catQuery = query(collection(firestore, 'categories'), where('__name__', '==', product.categoryId));
            const catSnapshot = await getDocs(catQuery);
            if (!catSnapshot.empty) {
                setCategory({ id: catSnapshot.docs[0].id, ...catSnapshot.docs[0].data() } as Category);
            }
        }
    };
    fetchCategory();
  }, [firestore, product?.categoryId]);

  if (isLoadingProduct || (product && !category)) {
    return <ProductPageSkeleton />;
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="animate-in fade-in-0 duration-500">
      <PageHeader
        title={product.name}
        breadcrumbs={[
          { label: "Shop", href: "/shop" },
          { label: category?.name || 'Category', href: `/shop?category=${category?.slug}` },
          { label: product.name, href: `/products/${product.slug}` },
        ]}
      />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          <ProductImageGallery 
            mainImageUrl={product.imageUrl}
            galleryImageUrls={product.galleryImageUrls}
            altText={product.name}
          />

          <div className="space-y-6">
            <div>
                <span className="text-sm text-primary font-medium">{category?.name}</span>
                <h1 className="text-4xl font-headline font-bold">{product.name}</h1>
                <p className="text-3xl font-semibold mt-2">${product.price.toFixed(2)}</p>
            </div>
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            
            <Separator />

            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon"><Minus className="w-4 h-4" /></Button>
                <span className="w-8 text-center font-medium">1</span>
                <Button variant="ghost" size="icon"><Plus className="w-4 h-4" /></Button>
              </div>
              <p className="text-sm text-muted-foreground">{product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}</p>
            </div>

             <div className="flex gap-4">
                <Button size="lg" className="flex-1" disabled={product.stock === 0}>
                    <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                </Button>
                <Button size="lg" variant="outline">
                    <Heart className="mr-2 h-5 w-5" /> Wishlist
                </Button>
            </div>
          </div>
        </div>
      </div>

       {/* Related Products Section */}
       {relatedProducts && relatedProducts.length > 0 && (
          <div className="container mx-auto px-4 py-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-headline font-bold">You Might Also Like</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
