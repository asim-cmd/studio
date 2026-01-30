"use client";

import { useMemo } from "react";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import { collection, doc, updateDoc } from "firebase/firestore";
import { useDoc, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Order, OrderItem, UserProfile } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Printer, Download } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const orderStatuses: Order['status'][] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function OrderDetailSkeleton() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <Skeleton className="h-8 w-1/4" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="h-40 w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="h-20 w-full" /></CardContent></Card>
        </div>
        <div>
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
        </div>
      </div>
    </div>
  );
}


export default function AdminOrderDetailPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const params = useParams();
  const searchParams = useSearchParams();

  const orderId = params.orderId as string;
  const userId = searchParams.get("userId");

  const orderRef = useMemoFirebase(() => {
    if (!firestore || !userId || !orderId) return null;
    return doc(firestore, "users", userId, "orders", orderId);
  }, [firestore, userId, orderId]);

  const { data: order, isLoading: isLoadingOrder } = useDoc<Order>(orderRef);
  
  const orderItemsQuery = useMemoFirebase(() => {
    if (!orderRef) return null;
    return collection(orderRef, "order_items");
  }, [orderRef]);
  const { data: orderItems, isLoading: isLoadingItems } = useCollection<OrderItem>(orderItemsQuery);
  
  const userRef = useMemoFirebase(() => {
    if(!firestore || !userId) return null;
    return doc(firestore, "users", userId);
  }, [firestore, userId]);
  const { data: user, isLoading: isLoadingUser } = useDoc<UserProfile>(userRef);

  const handleStatusChange = async (newStatus: Order['status']) => {
    if (!orderRef) return;
    try {
      await updateDoc(orderRef, { status: newStatus });
      toast({ title: "Status Updated", description: `Order status changed to ${newStatus}.` });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update order status." });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isLoading = isLoadingOrder || isLoadingItems || isLoadingUser;

  if (isLoading) {
    return <OrderDetailSkeleton />;
  }

  if (!order || !user) {
    return <div className="p-8">Order or user not found.</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 print:p-0">
       <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area, #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none;
          }
        }
      `}</style>

      <div className="no-print flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Order Details</h2>
          <p className="text-muted-foreground">Order #{order.id.substring(0, 7)}</p>
        </div>
        <Button onClick={handlePrint} variant="outline">
          <Printer className="mr-2 h-4 w-4" />
          Print Order
        </Button>
      </div>

      <div id="printable-area" className="grid gap-6 md:grid-cols-5 print:block">
        <div className="md:col-span-3 lg:col-span-3 space-y-6">
          <Card>
             <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Items</CardTitle>
                </div>
                <Badge variant="secondary">{order.status}</Badge>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                        </TableRow>
                    </TableHeader>
                     <TableBody>
                        {orderItems?.map(item => (
                            <TableRow key={item.id}>
                                <TableCell>
                                    <Image src={item.imageUrl} alt={item.name} width={64} height={64} className="rounded-md object-cover aspect-square"/>
                                </TableCell>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-right">{item.quantity}</TableCell>
                                <TableCell className="text-right">${item.unitPrice.toFixed(2)}</TableCell>
                                <TableCell className="text-right">${(item.unitPrice * item.quantity).toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
          </Card>
           {order.paymentProofUrl && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Proof</CardTitle>
                <CardDescription>Image uploaded by the customer as proof of payment.</CardDescription>
              </CardHeader>
              <CardContent>
                <a href={order.paymentProofUrl} target="_blank" rel="noopener noreferrer">
                  <Image src={order.paymentProofUrl} alt="Payment Proof" width={500} height={500} className="rounded-md border object-contain"/>
                </a>
              </CardContent>
            </Card>
          )}

        </div>
        <div className="md:col-span-2 lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Customer Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <Separator/>
                    <h3 className="font-bold pt-2">Shipping Address</h3>
                    <address className="not-italic text-muted-foreground">
                        {order.shippingInfo.address}<br/>
                        {order.shippingInfo.city}, {order.shippingInfo.postalCode}<br/>
                        {order.shippingInfo.country}<br/>
                        Phone: {order.shippingInfo.phone}
                    </address>
                </CardContent>
            </Card>
            <Card className="no-print">
                <CardHeader>
                    <CardTitle>Order Actions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label>Change Order Status</Label>
                         <Select value={order.status} onValueChange={(value) => handleStatusChange(value as Order['status'])}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a status" />
                            </SelectTrigger>
                            <SelectContent>
                                {orderStatuses.map(s => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
