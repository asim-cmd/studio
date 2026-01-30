"use client";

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
  import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
  import { collection } from "firebase/firestore";
  import type { UserProfile } from "@/lib/types";
  
  function formatJoinDate(timestamp: any) {
    if (!timestamp) return 'N/A';
    // Firebase timestamps can be objects with seconds and nanoseconds
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleDateString();
    }
    // Or they might already be Date objects
    return new Date(timestamp).toLocaleDateString();
  }

  export default function AdminCustomersPage() {
    const firestore = useFirestore();
    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, "users");
    }, [firestore]);

    const { data: customers, isLoading } = useCollection<UserProfile>(usersQuery);

    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">Customers</h2>
            <p className="text-muted-foreground">Manage your customer base.</p>
          </div>
        </div>
  
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      Loading customers...
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && customers && customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{`${customer.firstName} ${customer.lastName}`.trim()}</TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{formatJoinDate(customer.createdAt)}</TableCell>
                  </TableRow>
                ))}
                 {!isLoading && !customers?.length && (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">
                        No customers found.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }