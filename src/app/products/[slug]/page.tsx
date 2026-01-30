import Image from "next/image";
import { notFound } from "next/navigation";
import { products, categories } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { ProductCard } from "@/components/product-card";

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = products.find((p) => p.slug === params.slug);
  if (!product) {
    notFound();
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const relatedProducts = products.filter(p => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4);
  const productImage = PlaceHolderImages.find(p => p.id === product.imageIds[0]);

  return (
    <>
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
          <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
              {productImage && (
                  <Image
                  src={productImage.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  data-ai-hint={productImage.imageHint}
                  />
              )}
          </div>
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
              <p className="text-sm text-muted-foreground">{product.stock} in stock</p>
            </div>

             <div className="flex gap-4">
                <Button size="lg" className="flex-1">
                    <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                </Button>
                <Button size="lg" variant="outline">
                    <Heart className="mr-2 h-5 w-5" /> Wishlist
                </Button>
            </div>

            <Accordion />
          </div>
        </div>
      </div>

       {/* Related Products Section */}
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
    </>
  );
}


function Accordion() {
    return (
        <div className="w-full text-sm">
            <div className="border-b">
                <h3 className="font-semibold py-3">Product Details</h3>
                <div className="pb-3 text-muted-foreground">
                    <p>Details about the materials, dimensions, and care instructions will be listed here.</p>
                </div>
            </div>
            <div className="border-b">
                <h3 className="font-semibold py-3">Shipping & Returns</h3>
                <div className="pb-3 text-muted-foreground">
                    <p>Information about shipping options, delivery times, and our return policy will be here.</p>
                </div>
            </div>
        </div>
    )
}
