"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { ContentBlock } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

function ContactPageContent() {
  const firestore = useFirestore();

  const contentQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'content_blocks'), where('blockId', 'in', ['contact-image', 'contact-info']));
  }, [firestore]);

  const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(contentQuery);

  const imageBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'contact-image'), [contentBlocks]);
  const infoBlock = useMemo(() => contentBlocks?.find(b => b.blockId === 'contact-info'), [contentBlocks]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <div>
            {isLoading ? <Skeleton className="h-10 w-3/4" /> : <h2 className="text-3xl font-headline font-bold text-primary">{infoBlock?.title || "Get in Touch"}</h2>}
            {isLoading ? <Skeleton className="h-4 w-full mt-2" /> : <p className="text-muted-foreground mt-2">{infoBlock?.bodyText || "Have a question or a special request? We'd love to hear from you. Reach out to us, and we'll get back to you as soon as possible."}</p>}
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-primary" />
              <a href="mailto:support@aurum.com" className="text-muted-foreground hover:text-primary">support@aurum.com</a>
            </div>
            <div className="flex items-center gap-4">
              <Phone className="h-5 w-5 text-primary" />
              <span className="text-muted-foreground">+92 300 1234567</span>
            </div>
            <div className="flex items-center gap-4">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="text-muted-foreground">123 Jewelry Lane, Karachi, Pakistan</span>
            </div>
          </div>
          <Card>
            <CardContent className="p-6">
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your Name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="your@email.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" placeholder="Question about an order" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" placeholder="Your message..." />
                </div>
                <Button type="submit" className="w-full">Send Message</Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
          {isLoading || !imageBlock?.imageUrl ? <Skeleton className="w-full h-full" /> : (
            <Image
              src={imageBlock.imageUrl}
              alt={imageBlock.altText || "Contact Us"}
              fill
              className="object-cover"
              data-ai-hint="jewelry storefront"
            />
          )}
        </div>
      </div>
    </div>
  );
}


export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact Us" breadcrumbs={[{ label: "Contact", href: "/contact" }]} />
      <ContactPageContent />
    </>
  );
}
