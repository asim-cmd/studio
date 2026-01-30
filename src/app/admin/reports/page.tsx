import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
  
  export default function AdminReportsPage() {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Reports</h2>
          <p className="text-muted-foreground">Analytics on sales, revenue, and customers.</p>
        </div>
  
        <Card>
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>Detailed reports and analytics are under development.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>This section will provide in-depth analytics to help you understand your business performance.</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  