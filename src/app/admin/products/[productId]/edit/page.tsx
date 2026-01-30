"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { doc } from "firebase/firestore";
import { useFirestore, useDoc, updateDocumentNonBlocking, useMemoFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { ProductForm } from "@/components/admin/product-form";
import type { Product } from "@/lib/types";

const formSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  categoryId: z.number().int(),
});

export default function EditProductPage({ params }: { params: { productId: string } }) {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const productRef = useMemoFirebase(() => {
      if (!firestore) return null;
      return doc(firestore, "products", params.productId)
  }, [firestore, params.productId]);
  
  const { data: product, isLoading } = useDoc<Product>(productRef);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !product) return;
    setIsSubmitting(true);
    
    try {
      const docRef = doc(firestore, 'products', product.id);
      updateDocumentNonBlocking(docRef, values);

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

  if (isLoading) {
    return <div>Loading product...</div>;
  }

  if (!product) {
    return <div>Product not found.</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight font-headline">Edit Product</h2>
      <Card>
        <CardContent className="pt-6">
            <ProductForm product={product} onSubmit={onSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
}
