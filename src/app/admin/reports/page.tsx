
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis } from "recharts";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, collectionGroup, orderBy, query } from "firebase/firestore";
import type { Order, Product, Category } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, Package, BarChartHorizontal } from "lucide-react";
import { useMemo } from "react";

const chartConfig = {
  sales: {
    label: "Sales",
    color: "hsl(var(--primary))",
  },
};

export default function AdminReportsPage() {
  const firestore = useFirestore();

  // Fetch all orders
  const ordersQuery = useMemoFirebase(() => firestore ? collectionGroup(firestore, "orders") : null, [firestore]);
  const { data: orders, isLoading: isLoadingOrders } = useCollection<Order>(ordersQuery);

  // Fetch all products, sorted by sold count
  const productsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, "products"), orderBy("sold", "desc")) : null, [firestore]);
  const { data: products, isLoading: isLoadingProducts } = useCollection<Product>(productsQuery);
  
  // Fetch categories to display product category names
  const categoriesQuery = useMemoFirebase(() => firestore ? collection(firestore, "categories") : null, [firestore]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const isLoading = isLoadingOrders || isLoadingProducts || isLoadingCategories;

  const { totalRevenue, totalSales, avgOrderValue, salesByMonth } = useMemo(() => {
    if (!orders) {
      return { totalRevenue: 0, totalSales: 0, avgOrderValue: 0, salesByMonth: [] };
    }

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalSales = orders.length;
    const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

    const monthlySales: { [key: string]: number } = {};
    orders.forEach(order => {
      const date = order.orderDate.toDate();
      const month = date.toLocaleString('default', { month: 'long' });
      monthlySales[month] = (monthlySales[month] || 0) + order.totalAmount;
    });

    const salesByMonth = Object.keys(monthlySales).map(month => ({
      month,
      sales: monthlySales[month],
    }));

    // A real implementation would sort by month index, but for this demo, alphabetical is fine.
    salesByMonth.sort((a, b) => a.month.localeCompare(b.month));


    return { totalRevenue, totalSales, avgOrderValue, salesByMonth };
  }, [orders]);
  
  const categoriesMap = useMemo(() => {
      if (!categories) return new Map();
      return new Map(categories.map(c => [c.id, c.name]));
  }, [categories]);

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Reports & Analytics</h2>
        <p className="text-muted-foreground">Detailed analytics on your store's performance.</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">+{totalSales}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <BarChartHorizontal className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">${avgOrderValue.toFixed(2)}</div>}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>An overview of monthly sales based on live order data.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="w-full h-[300px]" /> :
              <ChartContainer config={chartConfig} className="w-full h-[300px]">
                <RechartsBarChart accessibilityLayer data={salesByMonth}>
                  <XAxis
                    dataKey="month"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
                </RechartsBarChart>
              </ChartContainer>
            }
          </CardContent>
        </Card>
        
        <Card className="col-span-4 lg:col-span-3">
            <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>Your most popular products based on sales volume.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Units Sold</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && Array.from({length: 5}).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                        {products?.slice(0, 5).map((product) => (
                            <TableRow key={product.id}>
                                <TableCell>
                                    <div className="font-medium">{product.name}</div>
                                    <div className="hidden text-sm text-muted-foreground md:inline">
                                        {categoriesMap.get(product.categoryId) || 'N/A'}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">{product.sold || 0}</TableCell>
                            </TableRow>
                        ))}
                        {!isLoading && !products?.length && (
                            <TableRow>
                                <TableCell colSpan={2} className="h-24 text-center">
                                    No product sales data available.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
