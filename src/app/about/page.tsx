"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { ContentBlock } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

function AboutPageContent() {
    const firestore = useFirestore();

    const contentQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'content_blocks'), where('blockId', 'in', ['about-story', 'about-promise']));
    }, [firestore]);

    const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(contentQuery);

    const storyBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'about-story'), [contentBlocks]);
    const promiseBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'about-promise'), [contentBlocks]);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                    {isLoading ? <Skeleton className="h-10 w-3/4" /> : <h2 className="text-3xl font-headline font-bold text-primary">{storyBlock?.title || "Crafting Memories, One Jewel at a Time"}</h2>}
                    {isLoading ? (
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                        </div>
                    ) : (
                        <p className="text-muted-foreground leading-relaxed">
                            {storyBlock?.bodyText || "Welcome to Aurum, where timeless elegance meets modern craftsmanship. Our journey began with a simple passion: to create exquisite jewelry that doesn't just adorn, but tells a story. Each piece in our collection is a testament to the art of jewelry making, designed with meticulous attention to detail and a deep respect for the materials we use."}
                        </p>
                    )}
                </div>
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                     {isLoading || !storyBlock?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={storyBlock.imageUrl}
                            alt={storyBlock.altText || "Our Workshop"}
                            fill
                            className="object-cover"
                            data-ai-hint="jewelry workshop"
                        />
                    )}
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center mt-16">
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border md:order-2">
                     {isLoading || !promiseBlock?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={promiseBlock.imageUrl}
                            alt={promiseBlock.altText || "Our Craftsmanship"}
                            fill
                            className="object-cover"
                            data-ai-hint="artisan hands"
                        />
                    )}
                </div>
                <div className="space-y-6 md:order-1">
                    {isLoading ? <Skeleton className="h-10 w-3/4" /> : <h2 className="text-3xl font-headline font-bold text-primary">{promiseBlock?.title || "Our Promise of Quality"}</h2>}
                    {isLoading ? (
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                        </div>
                    ) : (
                        <p className="text-muted-foreground leading-relaxed">
                            {promiseBlock?.bodyText || "Quality is at the core of everything we do. We source only the finest materials, from ethically sourced gemstones to recycled precious metals, ensuring that our creations are not only beautiful but also sustainable. Our commitment to excellence extends to our customer service, as we strive to provide a seamless and memorable experience for everyone who chooses Aurum."}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}


export default function AboutPage() {
    return (
        <>
            <PageHeader title="Our Story" breadcrumbs={[{ label: "About Us", href: "/about" }]} />
            <AboutPageContent />
        </>
    );
}
