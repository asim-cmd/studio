"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { Truck, RotateCw, ShieldCheck } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { ContentBlock } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";


function ShippingPageContent() {
    const firestore = useFirestore();

    const contentQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'content_blocks'), where('blockId', 'in', ['shipping-image', 'shipping-policy', 'return-policy', 'guarantee-policy']));
    }, [firestore]);

    const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(contentQuery);

    const imageBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'shipping-image'), [contentBlocks]);
    const shippingBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'shipping-policy'), [contentBlocks]);
    const returnBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'return-policy'), [contentBlocks]);
    const guaranteeBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'guarantee-policy'), [contentBlocks]);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <Truck className="h-8 w-8" />
                            {isLoading ? <Skeleton className="h-8 w-48" /> : (shippingBlock?.title || "Shipping Policy")}
                        </h2>
                        <div className="mt-4 space-y-4 text-muted-foreground">
                            {isLoading ? <>
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                            </> : (
                                shippingBlock?.bodyText?.split('\n').map((p, i) => <p key={i}>{p}</p>) || <p>We are committed to delivering your order with care and speed. All orders are processed within 1-2 business days.</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <RotateCw className="h-8 w-8" />
                            {isLoading ? <Skeleton className="h-8 w-48" /> : (returnBlock?.title || "Return Policy")}
                        </h2>
                        <div className="mt-4 space-y-4 text-muted-foreground">
                             {isLoading ? <>
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                            </> : (
                                returnBlock?.bodyText?.split('\n').map((p, i) => <p key={i}>{p}</p>) || <p>Your satisfaction is our priority. If you're not completely in love with your purchase, we're here to help.</p>
                            )}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
                            <ShieldCheck className="h-8 w-8" />
                             {isLoading ? <Skeleton className="h-8 w-48" /> : (guaranteeBlock?.title || "Our Guarantee")}
                        </h2>
                        {isLoading ? <Skeleton className="h-4 w-full mt-4" /> : <p className="mt-4 text-muted-foreground">{guaranteeBlock?.bodyText || "We stand behind the quality of our craftsmanship. All our jewelry is inspected for quality before it is shipped to ensure it meets our high standards."}</p>}
                    </div>
                </div>
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                    {isLoading || !imageBlock?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={imageBlock.imageUrl}
                            alt={imageBlock.altText || "Shipping boxes"}
                            fill
                            className="object-cover"
                            data-ai-hint="packaging boxes"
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
      <PageHeader title="Shipping & Returns" breadcrumbs={[{ label: "Shipping & Returns", href: "/shipping-returns" }]} />
      <ShippingPageContent />
    </>
  );
}
