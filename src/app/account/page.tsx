import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ListOrdered, Heart } from 'lucide-react';
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AccountDashboardPage() {
    const userName = "Jane Doe";
    const recentOrder = { id: "AU-12036", status: "Processing" };
    const wishlistCount = 5;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Welcome, {userName}!</CardTitle>
                    <CardDescription>Here's a quick overview of your account.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">From your account dashboard you can view your recent orders, manage your shipping and billing addresses, and edit your password and account details.</p>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Recent Order</CardTitle>
                        <ListOrdered className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Order #{recentOrder.id} is currently <span className="font-semibold text-foreground">{recentOrder.status}</span>.</p>
                        <Button variant="outline" size="sm" className="mt-4" asChild>
                            <Link href="/account/orders">View All Orders</Link>
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Wishlist</CardTitle>
                        <Heart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">You have <span className="font-semibold text-foreground">{wishlistCount} items</span> in your wishlist.</p>
                         <Button variant="outline" size="sm" className="mt-4" asChild>
                            <Link href="/account/wishlist">View Wishlist</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
