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
              <AlertTitle>Permission Denied</AlertTitle>
              <AlertDescription>
                <div className="space-y-2">
                    <p>We could not verify your admin status due to a database permission error. This usually means the required admin role document is missing or misconfigured in Firestore.</p>
                    <p>Please very carefully check the following:</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm pl-4">
                        <li>You have registered an account and are currently logged in.</li>
                        <li>In your Firestore database, you have a collection named exactly <strong>roles_admin</strong> (all lowercase).</li>
                        <li>Inside `roles_admin`, there is a document whose ID is <strong>exactly your User UID</strong> from the Firebase Authentication page. The content of the document does not matter.</li>
                    </ol>
                    <p className="pt-2">If you have confirmed all of the above and still see this error, there may be an issue with your project's security rules.</p>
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
