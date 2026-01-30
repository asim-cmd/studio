"use client";

import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Skeleton } from "@/components/ui/skeleton";

function AboutPageContent() {
    const storyBlockImage = PlaceHolderImages.find(p => p.id === 'about-story');
    const promiseBlockImage = PlaceHolderImages.find(p => p.id === 'about-promise');

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                    <h2 className="text-3xl font-headline font-bold text-primary">Crafting Memories, One Jewel at a Time</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        Welcome to Aurum, where timeless elegance meets modern craftsmanship. Our journey began with a simple passion: to create exquisite jewelry that doesn't just adorn, but tells a story. Each piece in our collection is a testament to the art of jewelry making, designed with meticulous attention to detail and a deep respect for the materials we use.
                    </p>
                </div>
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                     {!storyBlockImage?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={storyBlockImage.imageUrl}
                            alt={"Our Workshop"}
                            fill
                            className="object-cover"
                            data-ai-hint={storyBlockImage.imageHint}
                        />
                    )}
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center mt-16">
                <div className="aspect-square w-full relative rounded-lg overflow-hidden border md:order-2">
                     {!promiseBlockImage?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                        <Image
                            src={promiseBlockImage.imageUrl}
                            alt={"Our Craftsmanship"}
                            fill
                            className="object-cover"
                            data-ai-hint={promiseBlockImage.imageHint}
                        />
                    )}
                </div>
                <div className="space-y-6 md:order-1">
                    <h2 className="text-3xl font-headline font-bold text-primary">Our Promise of Quality</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        Quality is at the core of everything we do. We source only the finest materials, from ethically sourced gemstones to recycled precious metals, ensuring that our creations are not only beautiful but also sustainable. Our commitment to excellence extends to our customer service, as we strive to provide a seamless and memorable experience for everyone who chooses Aurum.
                    </p>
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
