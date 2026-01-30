"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { collection } from "firebase/firestore";
import { useFirestore, addDocumentNonBlocking } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/admin/product-form";

const formSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  categoryId: z.number().int(),
});

export default function NewProductPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);
    
    try {
      const productsCollection = collection(firestore, "products");
      // This is non-blocking
      addDocumentNonBlocking(productsCollection, {
        ...values,
        imageIds: ['product-1'], // Mock image
        sold: 0,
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
