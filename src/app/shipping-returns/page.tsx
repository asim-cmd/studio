"use client";

import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { Truck, RotateCw, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { ContentBlock } from "@/lib/types";


function ShippingPageContent() {
    const firestore = useFirestore();
    const contentQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'content_blocks'), where('blockId', '==', 'shipping-image')) : null, [firestore]);
    const { data: contentData, isLoading } = useCollection<ContentBlock>(contentQuery);
    const imageBlock = contentData?.[0];

    return (
        <div className="container mx-auto px-4 py-12 animate-in fade-in-0 duration-700">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <Truck className="h-8 w-8" />
                            Shipping Policy
                        </h2>
                        <div className="mt-4 space-y-4 text-muted-foreground">
                           <p>We are committed to delivering your order with care and speed. All orders are processed within 1-2 business days.</p>
                           <p>Shipping is free on all orders above PKR 5,000. For orders below this amount, a flat rate of PKR 250 applies. Delivery typically takes 3-5 business days.</p>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <RotateCw className="h-8 w-8" />
                            Return Policy
                        </h2>
                        <div className="mt-4 space-y-4 text-muted-foreground">
                             <p>Your satisfaction is our priority. If you're not completely in love with your purchase, we're here to help. We accept returns for unworn items in their original packaging within 14 days of delivery. To initiate a return, please contact our support team.</p>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <ShieldCheck className="h-8 w-8" />
                             Our Guarantee
                        </h2>
                        <p className="mt-4 text-muted-foreground">We stand behind the quality of our craftsmanship. All our jewelry is inspected for quality before it is shipped to ensure it meets our high standards.</p>
                    </div>
                </div>
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                    {isLoading || !imageBlock?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={imageBlock.imageUrl}
                            alt={imageBlock.altText || "Shipping boxes"}
                            fill
                            className="object-cover"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHeader title="Shipping &amp; Returns" breadcrumbs={[{ label: "Shipping &amp; Returns", href: "/shipping-returns" }]} />
      <ShippingPageContent />
    </>
  );
}
