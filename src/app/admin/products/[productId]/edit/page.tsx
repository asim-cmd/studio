"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useFirestore, useDoc, useMemoFirebase, useStorage } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { ProductForm } from "@/components/admin/product-form";
import type { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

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

export default function EditProductPage({ params }: { params: { productId: string } }) {
  const firestore = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const productRef = useMemoFirebase(() => {
      if (!firestore) return null;
      return doc(firestore, "products", params.productId)
  }, [firestore, params.productId]);
  
  const { data: product, isLoading } = useDoc<Product>(productRef);

  const onSubmit = async (values: FormValues, mainImage: File | null, galleryImages: File[]) => {
    if (!firestore || !product || !storage) return;
    setIsSubmitting(true);
    
    try {
      let imageUrl = product.imageUrl;
      // If a new main image is provided, upload it
      if (mainImage) {
        imageUrl = await uploadImageAndGetURL(storage, mainImage, "products");
      }
      
      // Overwrite gallery: upload new images and get URLs
      const galleryImageUrls = await Promise.all(
        galleryImages.map(file => {
          // If it's already a URL, just return it. If it's a file, upload it.
          if (typeof file === 'string') return Promise.resolve(file);
          return uploadImageAndGetURL(storage, file, "products/gallery");
        })
      );
      
      const updatedProductData = {
        ...values,
        imageUrl,
        // A simple implementation: we overwrite the gallery. A more complex one would merge.
        // For simplicity, let's assume the form gives us the final desired state of gallery files.
        galleryImageUrls, 
      };

      const docRef = doc(firestore, 'products', product.id);
      await setDoc(docRef, updatedProductData, { merge: true });

      toast({
        title: "Product Updated",
        description: "The product has been saved successfully.",
      });

      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "There was an error saving the product.",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight font-headline">Edit Product</h2>
      <Card>
        <CardContent className="pt-6">
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-10 w-1/4" />
              </div>
            )}
            {!isLoading && product && (
                <ProductForm product={product} onSubmit={onSubmit} isSubmitting={isSubmitting} />
            )}
            {!isLoading && !product && (
                <div>Product not found.</div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
