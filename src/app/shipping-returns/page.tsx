import { PageHeader } from "@/components/page-header";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Truck, RotateCw, ShieldCheck } from "lucide-react";

export default function ShippingReturnsPage() {
    const shippingImage = PlaceHolderImages.find(p => p.id === 'shipping-hero');
  return (
    <>
      <PageHeader title="Shipping & Returns" breadcrumbs={[{ label: "Shipping & Returns", href: "/shipping-returns" }]} />
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3"><Truck className="h-8 w-8" /> Shipping Policy</h2>
                    <div className="mt-4 space-y-4 text-muted-foreground">
                        <p>We are committed to delivering your order with care and speed. All orders are processed within 1-2 business days.</p>
                        <p>We currently offer standard shipping across Pakistan. Delivery typically takes 3-5 business days after processing. Shipping is free on all orders over PKR 5,000.</p>
                        <p>Once your order has shipped, you will receive an email with tracking information so you can follow its journey to your doorstep.</p>
                    </div>
                </div>

                 <div>
                    <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3"><RotateCw className="h-8 w-8" /> Return Policy</h2>
                    <div className="mt-4 space-y-4 text-muted-foreground">
                        <p>Your satisfaction is our priority. If you're not completely in love with your purchase, we're here to help.</p>
                        <p>We accept returns on unworn, undamaged items within 14 days of delivery. To initiate a return, please contact our support team with your order number.</p>
                        <p>Please note that custom-made items are final sale and cannot be returned. For hygiene reasons, earrings are also non-returnable.</p>
                    </div>
                </div>
                 <div>
                    <h2 className="text-3xl font-headline font-bold text-primary flex items-center gap-3"><ShieldCheck className="h-8 w-8" /> Our Guarantee</h2>
                     <p className="mt-4 text-muted-foreground">We stand behind the quality of our craftsmanship. All our jewelry is inspected for quality before it is shipped to ensure it meets our high standards.</p>
                </div>
            </div>
            <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                {shippingImage && (
                    <Image
                        src={shippingImage.imageUrl}
                        alt="Shipping boxes"
                        fill
                        className="object-cover"
                        data-ai-hint="packaging boxes"
                    />
                )}
            </div>
        </div>
      </div>
    </>
  );
}
