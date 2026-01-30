import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { products } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function CartPage() {
  const cartItems = products.slice(0, 3); // Mock cart items
  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const shipping = 10.00;
  const total = subtotal + shipping;

  return (
    <>
      <PageHeader title="Shopping Cart" breadcrumbs={[{ label: "Cart", href: "/cart" }]} />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Product</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cartItems.map(item => {
                  const productImage = PlaceHolderImages.find(p => p.id === item.imageIds[0]);
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="aspect-square w-20 h-20 relative rounded-md overflow-hidden">
                           {productImage && <Image src={productImage.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint={productImage.imageHint} />}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        <Link href={`/products/${item.slug}`} className="hover:underline">{item.name}</Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center border rounded-md w-fit">
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Minus className="w-4 h-4" /></Button>
                            <span className="w-8 text-center text-sm font-medium">1</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Plus className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <div className="border rounded-lg p-6">
                <h2 className="text-lg font-headline font-semibold mb-4">Order Summary</h2>
                <div className="space-y-2">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>${shipping.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
            <div className="border rounded-lg p-6">
                <h2 className="text-lg font-headline font-semibold mb-4">Coupon Code</h2>
                <div className="flex space-x-2">
                    <Input placeholder="Enter coupon" />
                    <Button variant="outline">Apply</Button>
                </div>
            </div>
            <Button asChild size="lg" className="w-full">
                <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
