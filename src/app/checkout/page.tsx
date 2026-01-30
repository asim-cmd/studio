import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { products } from "@/lib/data";

export default function CheckoutPage() {
    const cartItems = products.slice(0, 2);
    const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
    const shipping = 10.00;
    const total = subtotal + shipping;

    return (
        <>
            <PageHeader title="Checkout" breadcrumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout", href: "/checkout" }]} />
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="font-headline">Shipping Information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="first-name">First Name</Label>
                                    <Input id="first-name" placeholder="John" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last-name">Last Name</Label>
                                    <Input id="last-name" placeholder="Doe" />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Input id="address" placeholder="123 Main St" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input id="city" placeholder="Anytown" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Input id="country" placeholder="Pakistan" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="postal-code">Postal Code</Label>
                                    <Input id="postal-code" placeholder="12345" />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input id="phone" type="tel" placeholder="+92 300 1234567" />
                                </div>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline">Payment Method</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup defaultValue="cod" className="space-y-4">
                                    <Label htmlFor="cod" className="flex items-center space-x-3 p-4 border rounded-md cursor-pointer has-[:checked]:border-primary">
                                        <RadioGroupItem value="cod" id="cod" />
                                        <span>Cash on Delivery (COD)</span>
                                    </Label>
                                    <Label htmlFor="easypaisa" className="flex items-center space-x-3 p-4 border rounded-md cursor-pointer has-[:checked]:border-primary">
                                        <RadioGroupItem value="easypaisa" id="easypaisa" />
                                        <span>EasyPaisa</span>
                                    </Label>
                                    <Label htmlFor="jazzcash" className="flex items-center space-x-3 p-4 border rounded-md cursor-pointer has-[:checked]:border-primary">
                                        <RadioGroupItem value="jazzcash" id="jazzcash" />
                                        <span>JazzCash</span>
                                    </Label>
                                </RadioGroup>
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
                                        <span>{item.name} x 1</span>
                                        <span className="font-medium">${item.price.toFixed(2)}</span>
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
                        <Button size="lg" className="w-full">Place Order</Button>
                    </div>
                </div>
            </div>
        </>
    );
}
