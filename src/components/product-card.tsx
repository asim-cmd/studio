import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Heart } from "lucide-react";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const productImage = PlaceHolderImages.find((p) => p.id === product.imageIds[0]);

  return (
    <Card className="group overflow-hidden relative">
      <Link href={`/products/${product.slug}`}>
        <CardContent className="p-0">
          <div className="aspect-[3/4] w-full relative">
            {productImage && (
              <Image
                src={productImage.imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                data-ai-hint={productImage.imageHint}
              />
            )}
          </div>
          <div className="p-4 border-t">
            <h3 className="text-sm font-semibold truncate">{product.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">${product.price.toFixed(2)}</p>
          </div>
        </CardContent>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
        aria-label="Add to wishlist"
      >
        <Heart className="h-5 w-5" />
      </Button>
    </Card>
  );
}
