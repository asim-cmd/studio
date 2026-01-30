import { PageHeader } from "@/components/page-header";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function AboutPage() {
    const aboutImage1 = PlaceHolderImages.find(p => p.id === 'hero');
    const aboutImage2 = PlaceHolderImages.find(p => p.id === 'category-rings');
  return (
    <>
      <PageHeader title="Our Story" breadcrumbs={[{ label: "About Us", href: "/about" }]} />
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
                <h2 className="text-3xl font-headline font-bold text-primary">Crafting Memories, One Jewel at a Time</h2>
                <p className="text-muted-foreground leading-relaxed">
                    Welcome to Aurum, where timeless elegance meets modern craftsmanship. Our journey began with a simple passion: to create exquisite jewelry that doesn't just adorn, but tells a story. Each piece in our collection is a testament to the art of jewelry making, designed with meticulous attention to detail and a deep respect for the materials we use.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                    We believe that jewelry is more than just an accessory; it's a personal expression, a marker of moments, and a legacy to be passed down through generations. From the initial sketch to the final polish, our dedicated team of artisans pours their heart and soul into creating pieces that are as unique as the individuals who wear them.
                </p>
            </div>
            <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                {aboutImage1 && (
                    <Image
                        src={aboutImage1.imageUrl}
                        alt="Our Workshop"
                        fill
                        className="object-cover"
                        data-ai-hint="jewelry workshop"
                    />
                )}
            </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mt-16">
            <div className="aspect-square w-full relative rounded-lg overflow-hidden border md:order-2">
                {aboutImage2 && (
                    <Image
                        src={aboutImage2.imageUrl}
                        alt="Our Craftsmanship"
                        fill
                        className="object-cover"
                        data-ai-hint="artisan hands"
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
    </>
  );
}
