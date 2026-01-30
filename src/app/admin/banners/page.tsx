"use client";

import React, { useState } from "react";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { Button } from "@/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Banner } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Skeleton } from "@/components/ui/skeleton";

function BannerForm({ banner, onSave, onCancel }: { banner?: Banner, onSave: (data: Partial<Banner>) => void, onCancel: () => void }) {
  const [imageUrl, setImageUrl] = useState(banner?.imageUrl || "");
  const [altText, setAltText] = useState(banner?.altText || "");
  const [linkUrl, setLinkUrl] = useState(banner?.linkUrl || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ imageUrl, altText, linkUrl });
  };
  
  const imageHint = PlaceHolderImages.find(p => p.id === 'hero')?.imageHint;

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{banner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
        <DialogDescription>
          Provide a URL for the banner image. You can upload your image to a service like Imgur or use a service like Unsplash.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="imageUrl" className="text-right">Image URL</Label>
          <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="col-span-3" placeholder="https://images.unsplash.com/..."/>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="altText" className="text-right">Alt Text</Label>
          <Input id="altText" value={altText} onChange={(e) => setAltText(e.target.value)} className="col-span-3" placeholder="Descriptive text for the image"/>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="linkUrl" className="text-right">Link URL</Label>
          <Input id="linkUrl" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="col-span-3" placeholder="/shop/new-arrivals"/>
        </div>
        {imageUrl && (
            <div className="col-span-4">
                <Label>Preview</Label>
                <div className="mt-2 aspect-video w-full relative rounded-md overflow-hidden border">
                    <Image
                    src={imageUrl}
                    alt={altText || "Banner preview"}
                    fill
                    className="object-cover"
                    data-ai-hint={imageHint}
                    />
                </div>
            </div>
        )}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save Banner</Button>
      </DialogFooter>
    </form>
  );
}


export default function AdminBannersPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | undefined>(undefined);

  const bannersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "banners");
  }, [firestore]);

  const { data: banners, isLoading } = useCollection<Banner>(bannersQuery);

  const handleSave = (data: Partial<Banner>) => {
    if (!firestore) return;
    
    if (editingBanner) {
      // Update
      const docRef = doc(firestore, "banners", editingBanner.id);
      updateDocumentNonBlocking(docRef, data);
      toast({ title: "Banner updated" });
    } else {
      // Create
      const collectionRef = collection(firestore, "banners");
      // For create, we also need an ID if we're not using Firestore's auto-ID.
      // For simplicity, we'll use a user-provided ID or slug as the ID.
      // Let's assume we need an ID for new banners.
      const id = data.altText?.toLowerCase().replace(/\s+/g, '-') || `banner-${Date.now()}`;
      const docRef = doc(firestore, 'banners', id);
      addDocumentNonBlocking(collectionRef, data);
      toast({ title: "Banner created" });
    }
    closeDialog();
  };
  
  const handleDelete = (bannerId: string) => {
    if (!firestore) return;
    if (confirm("Are you sure you want to delete this banner?")) {
      const docRef = doc(firestore, 'banners', bannerId);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: "Banner Deleted",
        description: "The banner has been successfully deleted.",
      });
    }
  };

  const openDialog = (banner?: Banner) => {
    setEditingBanner(banner);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setEditingBanner(undefined);
    setIsDialogOpen(false);
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Banner Management</h2>
          <p className="text-muted-foreground">Update the main banners on your website.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent>
            <BannerForm banner={editingBanner} onSave={handleSave} onCancel={closeDialog} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Preview</TableHead>
                <TableHead>Alt Text</TableHead>
                <TableHead>Link URL</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({length: 3}).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="w-24 h-12 rounded-md"/></TableCell>
                    <TableCell><Skeleton className="h-4 w-48"/></TableCell>
                    <TableCell><Skeleton className="h-4 w-32"/></TableCell>
                    <TableCell><Skeleton className="h-8 w-8"/></TableCell>
                </TableRow>
              ))}
              {!isLoading && banners?.map((banner) => (
                <TableRow key={banner.id}>
                  <TableCell>
                    <Image
                        src={banner.imageUrl}
                        alt={banner.altText}
                        width={100}
                        height={56}
                        className="rounded-md object-cover aspect-video"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{banner.altText}</TableCell>
                  <TableCell>{banner.linkUrl}</TableCell>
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
                        <DropdownMenuItem onClick={() => openDialog(banner)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(banner.id)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && !banners?.length && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                        No banners found. Start by adding one.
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
