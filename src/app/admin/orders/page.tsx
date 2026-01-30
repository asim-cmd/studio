
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { collection, collectionGroup, doc } from "firebase/firestore";
import type { Order, UserProfile } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const orderStatuses: Order['status'][] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function UpdateStatusDialog({ order, isOpen, onOpenChange, onUpdate }: { order: Order | null, isOpen: boolean, onOpenChange: (open: boolean) => void, onUpdate: (status: Order['status']) => void }) {
    const [status, setStatus] = useState<Order['status']>('Pending');

    React.useEffect(() => {
        if (order) {
            setStatus(order.status);
        }
    }, [order]);
    
    if (!order) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Update Order Status</DialogTitle>
                    <DialogDescription>
                        Update the status for order #{order.id.substring(0,7)}.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Select value={status} onValueChange={(value) => setStatus(value as Order['status'])}>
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
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={() => onUpdate(status)}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function AdminOrdersPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const ordersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collectionGroup(firestore, "orders");
    }, [firestore]);
    const { data: orders, isLoading: isLoadingOrders } = useCollection<Order>(ordersQuery);

    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, "users");
    }, [firestore]);
    const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);

    const usersMap = useMemoFirebase(() => {
        if (!users) return new Map();
        return new Map(users.map(u => [u.id, `${u.firstName} ${u.lastName}`]));
    }, [users]);
    
    const handleOpenUpdateStatus = (order: Order) => {
        setSelectedOrder(order);
        setIsStatusDialogOpen(true);
    };
    
    const handleUpdateStatus = (status: Order['status']) => {
        if (!firestore || !selectedOrder) return;
        
        const orderRef = doc(firestore, 'users', selectedOrder.userId, 'orders', selectedOrder.id);
        updateDocumentNonBlocking(orderRef, { status });

        toast({
            title: "Order Updated",
            description: `Order status has been updated to ${status}.`
        });
        setIsStatusDialogOpen(false);
        setSelectedOrder(null);
    }
    
    const isLoading = isLoadingOrders || isLoadingUsers;

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight font-headline">Orders</h2>
                    <p className="text-muted-foreground">View and manage customer orders.</p>
                </div>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={6} className="text-center h-24">Loading orders...</TableCell></TableRow>}
                            {!isLoading && orders?.map((order) => {
                                const customerName = usersMap.get(order.userId) || "Unknown User";
                                return (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-medium">#{order.id.substring(0, 7)}...</TableCell>
                                        <TableCell>{customerName}</TableCell>
                                        <TableCell>{order.orderDate.toDate().toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'}>{order.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">${order.totalAmount.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Toggle menu</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/orders/${order.id}?userId=${order.userId}`}>View Details</Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleOpenUpdateStatus(order)}>Update Status</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                             {!isLoading && !orders?.length && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                    No orders found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <UpdateStatusDialog 
                isOpen={isStatusDialogOpen} 
                onOpenChange={setIsStatusDialogOpen}
                order={selectedOrder}
                onUpdate={handleUpdateStatus}
            />
        </div>
    );
}
