"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { LogoIcon } from "@/components/icons";
import {
  BarChart,
  Gem,
  LayoutDashboard,
  Package,
  Users,
  Wallet,
  Image as ImageIcon,
  LogOut,
  FolderKanban,
  Terminal,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAdmin } from "@/hooks/use-admin";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Gem },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: BarChart },
];

const settingsNavItems = [
  { href: "/admin/settings", label: "Payment Settings", icon: Wallet },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const avatarImage = PlaceHolderImages.find(p => p.id === 'user-avatar-1');
  const { isAdmin, isLoading, user, adminRoleError } = useAdmin();
  const router = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    // Only redirect if done loading, not an admin, and there wasn't a specific permission error
    if (!isLoading && !isAdmin && !adminRoleError) {
      toast({
        variant: "destructive",
        title: "Unauthorized",
        description: "You do not have permission to access the admin panel.",
      });
      router.push("/");
    }
  }, [isAdmin, isLoading, adminRoleError, router, toast]);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Verifying admin permissions...</div>;
  }
  
  if (adminRoleError) {
     return (
        <div className="flex h-screen items-center justify-center p-4 bg-background">
            <Alert variant="destructive" className="max-w-2xl">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Permission Denied: Cannot Verify Admin Role</AlertTitle>
              <AlertDescription>
                <div className="space-y-4">
                    <p>The application could not verify your admin status because of a database permission error. This almost always means there is a mismatch between your currently logged-in user and the admin role document in your Firestore database.</p>
                    
                    {user && (
                      <div>
                        <p className="font-medium">Your current User UID is:</p>
                        <p className="font-mono bg-muted p-2 rounded-md text-sm break-all">{user.uid}</p>
                        <p className="text-xs mt-1 text-muted-foreground">This is your unique identifier in Firebase Authentication.</p>
                      </div>
                    )}

                    <div>
                      <p className="font-medium">Please very carefully check the following in your Firebase project:</p>
                      <ol className="list-decimal list-inside space-y-2 text-sm pl-4 mt-2">
                          <li>You are logged into the application with the correct account.</li>
                          <li>In your Firestore database, you have a collection named <strong className="font-semibold">exactly `roles_admin`</strong> (all lowercase).</li>
                          <li>Inside the `roles_admin` collection, there must be a document whose ID <strong className="font-semibold">exactly matches your User UID</strong> shown above. The contents of this document do not matter, only its ID.</li>
                      </ol>
                    </div>
                    <p className="pt-2">If you have confirmed all of the above and still see this error, there may be an issue with your project's security rules preventing you from reading your own role document.</p>
                </div>
              </AlertDescription>
            </Alert>
        </div>
     )
  }

  if (!isAdmin) {
    // This state is briefly hit before the useEffect redirects.
    return <div className="flex h-screen items-center justify-center">Redirecting...</div>;
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <LogoIcon className="size-7 text-primary" />
            <span className="text-xl font-bold font-headline">Aurum Admin</span>
            <SidebarTrigger className="ml-auto" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {adminNavItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label, side: "right" }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <SidebarMenu>
            <p className="px-4 text-xs text-muted-foreground">Settings</p>
            {settingsNavItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label, side: "right" }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2">
            <Avatar className="size-8">
              {avatarImage && <AvatarImage src={avatarImage.imageUrl} alt="Admin" data-ai-hint={avatarImage.imageHint} />}
              <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col text-sm">
                <span className="font-semibold">Admin User</span>
                <span className="text-muted-foreground text-xs">{user?.email}</span>
            </div>
            <Link href="/" className="ml-auto">
              <LogOut className="size-5 text-muted-foreground hover:text-foreground transition-colors"/>
            </Link>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
