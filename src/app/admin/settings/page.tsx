
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function AdminSettingsPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Settings</h2>
        <p className="text-muted-foreground">Manage your store settings and payment integrations.</p>
      </div>

      <div className="grid gap-6">
        <Card>
            <CardHeader>
                <CardTitle>EasyPaisa Integration</CardTitle>
                <CardDescription>Configure your EasyPaisa API credentials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                    <Switch id="easypaisa-enabled" defaultChecked />
                    <Label htmlFor="easypaisa-enabled">Enable EasyPaisa</Label>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="easypaisa-key">API Key</Label>
                    <Input id="easypaisa-key" placeholder="Enter your API Key" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="easypaisa-secret">API Secret</Label>
                    <Input id="easypaisa-secret" type="password" placeholder="Enter your API Secret" />
                </div>
            </CardContent>
            <CardFooter>
                <Button>Save EasyPaisa Settings</Button>
            </CardFooter>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>JazzCash Integration</CardTitle>
                <CardDescription>Configure your JazzCash API credentials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-center space-x-2">
                    <Switch id="jazzcash-enabled" />
                    <Label htmlFor="jazzcash-enabled">Enable JazzCash</Label>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="jazzcash-key">API Key</Label>
                    <Input id="jazzcash-key" placeholder="Enter your API Key" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="jazzcash-secret">API Secret</Label>
                    <Input id="jazzcash-secret" type="password" placeholder="Enter your API Secret" />
                </div>
            </CardContent>
            <CardFooter>
                <Button>Save JazzCash Settings</Button>
            </CardFooter>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Bank Transfer</CardTitle>
                <CardDescription>Configure bank account details for direct payments.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-center space-x-2">
                    <Switch id="bank-enabled" />
                    <Label htmlFor="bank-enabled">Enable Bank Transfers</Label>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bank-name">Bank Name</Label>
                    <Input id="bank-name" placeholder="e.g., HBL" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="account-title">Account Title</Label>
                    <Input id="account-title" placeholder="e.g., Aurum Online" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="account-number">Account Number / IBAN</Label>
                    <Input id="account-number" placeholder="Enter your account number or IBAN" />
                </div>
            </CardContent>
            <CardFooter>
                <Button>Save Bank Settings</Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
