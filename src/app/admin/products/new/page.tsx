"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { collection, serverTimestamp, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useFirestore, useStorage } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { ProductForm } from "@/components/admin/product-form";

const formSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1),
});

type FormValues = z.infer<typeof formSchema>;

async function uploadImageAndGetURL(storage: any, file: File, path: string): Promise<string> {
    const filePath = `${path}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, filePath);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
}

export default function NewProductPage() {
  const firestore = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: FormValues, mainImage: File | null, galleryImages: File[]) => {
    if (!firestore || !storage) return;
    if (!mainImage) {
        toast({
            variant: "destructive",
            title: "Main image is required",
            description: "Please upload a main product image."
        });
        return;
    }
    setIsSubmitting(true);
    
    try {
      // 1. Upload main image
      const imageUrl = await uploadImageAndGetURL(storage, mainImage, "products");

      // 2. Upload gallery images in parallel
      const galleryImageUrls = await Promise.all(
        galleryImages.map(file => uploadImageAndGetURL(storage, file, "products/gallery"))
      );

      // 3. Add product to Firestore
      const productsCollection = collection(firestore, "products");
      await addDoc(productsCollection, {
        ...values,
        imageUrl,
        galleryImageUrls,
        sold: 0,
        createdAt: serverTimestamp(),
      });

      toast({
        title: "Product Created",
        description: "The new product has been added successfully.",
      });

      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "There was an error creating the product.",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Add New Product</h2>
          <p className="text-muted-foreground">Fill out the form to add a new product to your store.</p>
        </div>
      </div>
      <Card>
        <CardContent className="pt-6">
            <ProductForm onSubmit={onSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
}
