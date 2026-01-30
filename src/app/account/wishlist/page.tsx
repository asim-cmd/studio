import { ProductCard } from "@/components/product-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { products } from "@/lib/data";

export default function AccountWishlistPage() {
    const wishlistItems = products.slice(4, 8); // Mock wishlist items

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">My Wishlist</CardTitle>
                <CardDescription>Your collection of favorite items.</CardDescription>
            </CardHeader>
            <CardContent>
                {wishlistItems.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistItems.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Your wishlist is empty.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
