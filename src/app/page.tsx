"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ProductCard } from "@/components/product-card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit, orderBy } from "firebase/firestore";
import type { Product, Category, ContentBlock } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

function PromoSection({ block }: { block?: ContentBlock }) {
  if (!block || !block.imageUrl) {
    // If there's no block or no image URL for it, don't render anything.
    // This allows admins to effectively "disable" the section by removing its content.
    return null; 
  }

  return (
    <section className="container mx-auto px-4">
      <div className="relative h-[40vh] md:h-[50vh] w-full my-12 md:my-16 lg:my-20 rounded-lg overflow-hidden border">
        <Image
          src={block.imageUrl}
          alt={block.altText || block.title || "Promotional banner"}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white p-4 animate-in fade-in-0 slide-in-from-bottom-12 duration-1000">
          <h2 className="text-3xl md:text-5xl font-headline font-bold tracking-tight text-shadow-lg">
            {block.title || "Special Collection"}
          </h2>
          <p className="mt-4 max-w-2xl text-md md:text-lg">
            {block.subtitle || "Explore our limited edition items."}
          </p>
          {block.linkUrl && (
            <Button asChild size="lg" className="mt-8 font-bold">
              <Link href={block.linkUrl}>Shop Now</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const firestore = useFirestore();

  const heroContentQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'content_blocks'), where('blockId', '==', 'homepage-hero'), limit(1)) : null, [firestore]);
  const { data: heroContent, isLoading: isLoadingBanner } = useCollection<ContentBlock>(heroContentQuery);
  const heroBlock = heroContent?.[0];

  const promoBlockQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'content_blocks'), where('blockId', '==', 'homepage-promo-1'), limit(1)) : null, [firestore]);
  const { data: promoBlockData, isLoading: isLoadingPromo } = useCollection<ContentBlock>(promoBlockQuery);
  const promoBlock = promoBlockData?.[0];

  const categoriesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, "categories"), limit(4)) : null, [firestore]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const newArrivalsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, "products"), orderBy("createdAt", "desc"), limit(8)) : null, [firestore]);
  const { data: newArrivals, isLoading: isLoadingNewArrivals } = useCollection<Product>(newArrivalsQuery);
  
  const bestSellersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, "products"), orderBy("sold", "desc"), limit(4)) : null, [firestore]);
  const { data: bestSellers, isLoading: isLoadingBestSellers } = useCollection<Product>(bestSellersQuery);
  
  return (
    <div className="space-y-12 md:space-y-16 lg:space-y-20 animate-in fade-in-0 duration-500">
      {/* Hero Section */}
      <section className="relative h-[60vh] md:h-[80vh] w-full">
        {isLoadingBanner && <Skeleton className="h-full w-full" />}
        {!isLoadingBanner && heroBlock?.imageUrl && (
            <Image
              src={heroBlock.imageUrl}
              alt={heroBlock.altText || "Hero background"}
              fill
              className="object-cover"
              priority
            />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white p-4 animate-in fade-in-0 slide-in-from-bottom-12 duration-1000">
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight text-shadow-lg">
            {heroBlock?.title || "Timeless Elegance, Modern Style"}
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            {heroBlock?.subtitle || "Discover our exclusive collection of handcrafted jewelry, designed to make every moment shine."}
          </p>
          <Button asChild size="lg" className="mt-8 font-bold">
            <Link href={heroBlock?.linkUrl || "/shop"}>Shop Collection</Link>
          </Button>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-headline font-bold">Shop by Category</h2>
          <p className="text-muted-foreground mt-2">Find your next treasure in our curated collections.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoadingCategories && Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="aspect-square w-full" />)}
          {categories?.map((category) => {
            return (
              <Link href={`/shop?category=${category.slug}`} key={category.id}>
                <Card className="overflow-hidden group transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-xl">
                  <CardContent className="p-0 relative">
                    <div className="aspect-square w-full relative">
                      {category.imageUrl ? (
                        <Image
                          src={category.imageUrl}
                          alt={category.name}
                          fill
                          className="object-cover"
                        />
                      ) : <Skeleton className="w-full h-full" />}
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                    </div>
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/60 to-transparent">
                      <h3 className="text-xl font-headline font-semibold text-white">{category.name}</h3>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-headline font-bold">New Arrivals</h2>
          <p className="text-muted-foreground mt-2">Be the first to wear our latest designs.</p>
        </div>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {isLoadingNewArrivals && Array.from({length: 4}).map((_, i) => <CarouselItem key={i} className="sm:basis-1/2 md:basis-1/3 lg:basis-1/4"><div className="p-1"><Skeleton className="aspect-[3/4] w-full" /></div></CarouselItem>)}
            {newArrivals?.map((product) => (
              <CarouselItem key={product.id} className="sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                <div className="p-1">
                  <ProductCard product={product} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden lg:flex" />
          <CarouselNext className="hidden lg:flex" />
        </Carousel>
      </section>

      {/* Promo Section */}
      {isLoadingPromo && (
        <section className="container mx-auto px-4">
            <Skeleton className="h-[40vh] md:h-[50vh] w-full my-12 md:my-16 lg:my-20 rounded-lg" />
        </section>
      )}
      {!isLoadingPromo && <PromoSection block={promoBlock} />}


      {/* Best Sellers Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-headline font-bold">Our Best Sellers</h2>
          <p className="text-muted-foreground mt-2">Loved by many, chosen for you.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {isLoadingBestSellers && Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="aspect-[3/4] w-full" />)}
          {bestSellers?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
         <div className="text-center mt-12">
            <Button asChild size="lg" variant="outline">
                <Link href="/shop">View All Products</Link>
            </Button>
        </div>
      </section>
    </div>
  );
}
