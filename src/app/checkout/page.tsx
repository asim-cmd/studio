"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { products } from "@/lib/data"; // Using mock data for cart items
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function CheckoutPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    // Mock cart items for demonstration
    const cartItems = products.slice(0, 2).map(p => ({...p, quantity: 1}));
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shipping = 10.00;
    const total = subtotal + shipping;

    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isUserLoading) return;
        if (!user) {
            toast({
                variant: "destructive",
                title: "Not logged in",
                description: "Please log in to place an order.",
            });
            router.push("/login");
            return;
        }
        if (!firestore) return;

        setIsPlacingOrder(true);

        const formData = new FormData(e.target as HTMLFormElement);
        const shippingInfo = Object.fromEntries(formData.entries());

        try {
            // 1. Create the main order document
            const ordersCollection = collection(firestore, `users/${user.uid}/orders`);
            const newOrderRef = await addDoc(ordersCollection, {
                userId: user.uid,
                orderDate: serverTimestamp(),
                totalAmount: total,
                status: 'Pending',
                shippingInfo,
            });

            // 2. Create the order_items subcollection
            const orderItemsCollection = collection(firestore, newOrderRef.path, 'order_items');
            for (const item of cartItems) {
                await addDoc(orderItemsCollection, {
                    productId: item.id,
                    name: item.name, // Denormalize for easier display
                    imageUrl: item.imageUrl, // Denormalize
                    quantity: item.quantity,
                    unitPrice: item.price,
                });
            }

            toast({
                title: "Order Placed!",
                description: "Your order has been successfully placed.",
            });
            
            // Redirect to the order details page for payment proof upload
            router.push(`/account/orders/${newOrderRef.id}`);

        } catch (error) {
            console.error("Error placing order:", error);
            toast({
                variant: "destructive",
                title: "Order Failed",
                description: "There was an error placing your order. Please try again.",
            });
            setIsPlacingOrder(false);
        }
    };


    return (
        <>
            <PageHeader title="Checkout" breadcrumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout", href: "/checkout" }]} />
            <div className="container mx-auto px-4 py-8">
                <form onSubmit={handlePlaceOrder}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="font-headline">Shipping Information</CardTitle>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input name="firstName" id="firstName" placeholder="John" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input name="lastName" id="lastName" placeholder="Doe" required/>
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <Label htmlFor="address">Address</Label>
                                        <Input name="address" id="address" placeholder="123 Main St" required/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="city">City</Label>
                                        <Input name="city" id="city" placeholder="Anytown" required/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="country">Country</Label>
                                        <Input name="country" id="country" placeholder="Pakistan" required/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="postalCode">Postal Code</Label>
                                        <Input name="postalCode" id="postalCode" placeholder="12345" required/>
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <Input name="phone" id="phone" type="tel" placeholder="+92 300 1234567" required/>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="lg:col-span-1 space-y-6">
                             <Card>
                                <CardHeader>
                                    <CardTitle className="font-headline">Order Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {cartItems.map(item => (
                                        <div key={item.id} className="flex justify-between items-center text-sm">
                                            <span>{item.name} x {item.quantity}</span>
                                            <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    ))}
                                    <Separator />
                                    <div className="flex justify-between text-sm">
                                        <span>Subtotal</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Shipping</span>
                                        <span>${shipping.toFixed(2)}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between font-bold text-lg">
                                        <span>Total</span>
                                        <span>${total.toFixed(2)}</span>
                                    </div>
                                </CardContent>
                            </Card>
                            <Button type="submit" size="lg" className="w-full" disabled={isPlacingOrder || isUserLoading}>
                                {isPlacingOrder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}
