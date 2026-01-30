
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
import type { Category } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/admin/image-upload";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";


function CategoryForm({ category, onSave, onCancel, isSaving }: { category?: Category, onSave: (data: Omit<Category, 'id' | 'imageUrl'>, imageFile: File | null) => void, onCancel: () => void, isSaving: boolean }) {
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, slug }, imageFile);
  };
  
  React.useEffect(() => {
    if (!category) {
        const generatedSlug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        setSlug(generatedSlug);
    }
  }, [name, category]);

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{category ? "Edit Category" : "Add New Category"}</DialogTitle>
        <DialogDescription>
          Fill in the details for the category.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <ImageUpload 
          onFileSelect={setImageFile}
          initialImageUrl={category?.imageUrl}
          label="Category Image"
        />
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="name" className="text-right">Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="slug" className="text-right">Slug</Label>
          <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="col-span-3" />
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminCategoriesPage() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "categories");
  }, [firestore]);

  const { data: categories, isLoading } = useCollection<Category>(categoriesQuery);

  const handleSave = async (data: Omit<Category, 'id' | 'imageUrl'>, imageFile: File | null) => {
    if (!firestore || !storage) return;
    
    setIsSaving(true);
    try {
      let imageUrl = editingCategory?.imageUrl || "";

      if (imageFile) {
        const filePath = `categories/${Date.now()}_${imageFile.name}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }

      if (!imageUrl) {
        toast({ variant: "destructive", title: "Image is required" });
        setIsSaving(false);
        return;
      }
      
      const categoryData = { ...data, imageUrl };

      if (editingCategory) {
        // Update
        const docRef = doc(firestore, "categories", editingCategory.id);
        await setDoc(docRef, categoryData, { merge: true });
        toast({ title: "Category updated" });
      } else {
        // Create
        const collectionRef = collection(firestore, "categories");
        await addDoc(collectionRef, categoryData);
        toast({ title: "Category created" });
      }
      closeDialog();
    } catch (error) {
      console.error("Failed to save category:", error);
      toast({ variant: "destructive", title: "An error occurred", description: "Could not save the category."})
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!firestore) return;
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        const docRef = doc(firestore, 'categories', categoryId);
        await deleteDoc(docRef);
        toast({
          title: "Category Deleted",
          description: "The category has been successfully deleted.",
        });
      } catch (error) {
        console.error("Failed to delete category:", error);
        toast({ variant: "destructive", title: "An error occurred", description: "Could not delete the category."})
      }
    }
  };

  const openDialog = (category?: Category) => {
    setEditingCategory(category);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setEditingCategory(undefined);
    setIsDialogOpen(false);
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Categories</h2>
          <p className="text-muted-foreground">Manage your product categories.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <CategoryForm category={editingCategory} onSave={handleSave} onCancel={closeDialog} isSaving={isSaving} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>All Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({length: 3}).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="w-12 h-12 rounded-md"/></TableCell>
                    <TableCell><Skeleton className="h-4 w-32"/></TableCell>
                    <TableCell><Skeleton className="h-4 w-32"/></TableCell>
                    <TableCell><Skeleton className="h-8 w-8"/></TableCell>
                </TableRow>
              ))}
              {!isLoading && categories?.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <Image 
                        src={category.imageUrl}
                        alt={category.name}
                        width={48}
                        height={48}
                        className="rounded-md object-cover aspect-square"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{category.slug}</TableCell>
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
                        <DropdownMenuItem onClick={() => openDialog(category)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(category.id)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && !categories?.length && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                        No categories found.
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
