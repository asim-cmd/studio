"use client";

import React, { useState } from "react";
import { collection, doc, addDoc, setDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useFirestore, useCollection, useMemoFirebase, useStorage } from "@/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/admin/image-upload";


function BannerForm({ banner, onSave, onCancel, isSaving }: { banner?: Banner, onSave: (data: Omit<Banner, 'id' | 'imageUrl'>, imageFile: File | null) => void, onCancel: () => void, isSaving: boolean }) {
  const [altText, setAltText] = useState(banner?.altText || "");
  const [linkUrl, setLinkUrl] = useState(banner?.linkUrl || "");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ altText, linkUrl }, imageFile);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{banner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
        <DialogDescription>
          Upload an image and provide the banner details.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <ImageUpload 
          onFileSelect={setImageFile}
          initialImageUrl={banner?.imageUrl}
          label="Banner Image"
        />
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="altText" className="text-right">Alt Text</Label>
          <Input id="altText" value={altText} onChange={(e) => setAltText(e.target.value)} className="col-span-3" placeholder="Descriptive text for the image"/>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="linkUrl" className="text-right">Link URL</Label>
          <Input id="linkUrl" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="col-span-3" placeholder="/shop/new-arrivals"/>
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Banner'}</Button>
      </DialogFooter>
    </form>
  );
}


export default function AdminBannersPage() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | undefined>(undefined);

  const bannersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "banners");
  }, [firestore]);

  const { data: banners, isLoading } = useCollection<Banner>(bannersQuery);

  const handleSave = async (data: Omit<Banner, 'id' | 'imageUrl'>, imageFile: File | null) => {
    if (!firestore || !storage) return;
    
    setIsSaving(true);
    try {
      let imageUrl = editingBanner?.imageUrl || "";

      if (imageFile) {
        const filePath = `banners/${Date.now()}_${imageFile.name}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }

      if (!imageUrl) {
        toast({ variant: "destructive", title: "Image is required" });
        setIsSaving(false);
        return;
      }
      
      const bannerData = { ...data, imageUrl };

      if (editingBanner) {
        // Update
        const docRef = doc(firestore, "banners", editingBanner.id);
        await setDoc(docRef, bannerData, { merge: true });
        toast({ title: "Banner updated" });
      } else {
        // Create
        const collectionRef = collection(firestore, "banners");
        await addDoc(collectionRef, bannerData);
        toast({ title: "Banner created" });
      }
      closeDialog();
    } catch (error) {
      console.error("Failed to save banner:", error);
      toast({ variant: "destructive", title: "An error occurred", description: "Could not save the banner."})
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleDelete = async (bannerId: string) => {
    if (!firestore) return;
    if (confirm("Are you sure you want to delete this banner?")) {
      try {
        const docRef = doc(firestore, 'banners', bannerId);
        await deleteDoc(docRef);
        toast({
          title: "Banner Deleted",
          description: "The banner has been successfully deleted.",
        });
      } catch (error) {
        console.error("Failed to delete banner:", error);
        toast({ variant: "destructive", title: "An error occurred", description: "Could not delete the banner."})
      }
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
            <BannerForm banner={editingBanner} onSave={handleSave} onCancel={closeDialog} isSaving={isSaving} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Banners</CardTitle>
        </CardHeader>
        <CardContent>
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
