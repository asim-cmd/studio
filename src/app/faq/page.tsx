"use client";

import { PageHeader } from "@/components/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { ContentBlock } from "@/lib/types";

const faqs = [
  {
    question: "What materials do you use?",
    answer: "We use a variety of high-quality materials, including 18k gold, sterling silver, and ethically sourced gemstones. Each product description contains detailed information about the materials used.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Currently, we only ship within Pakistan. We are working on expanding our shipping options to include international destinations in the near future.",
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 14-day return policy for unused and unworn items. Please visit our Shipping & Returns page for detailed information on how to initiate a return.",
  },
  {
    question: "How do I care for my jewelry?",
    answer: "To keep your jewelry looking its best, avoid contact with chemicals, perfumes, and lotions. Store your pieces in a soft cloth or jewelry box. For specific care instructions, please refer to the product page.",
  },
  {
    question: "Can I place a custom order?",
    answer: "Yes, we love creating custom pieces! Please contact us through our contact page with your ideas, and our design team will get in touch with you to discuss the process.",
  },
];

function FaqPageContent() {
    const firestore = useFirestore();
    const contentQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'content_blocks'), where('blockId', '==', 'faq-image')) : null, [firestore]);
    const { data: contentData, isLoading } = useCollection<ContentBlock>(contentQuery);
    const faqImage = contentData?.[0];

    return (
        <div className="container mx-auto px-4 py-12 animate-in fade-in-0 duration-700">
            <div className="grid md:grid-cols-2 gap-12 items-start">
                <div className="space-y-6">
                    <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
                        {isLoading || !faqImage?.imageUrl ? <Skeleton className="w-full h-full" /> : (
                            <Image
                                src={faqImage.imageUrl}
                                alt={faqImage.altText || "Person thinking"}
                                fill
                                className="object-cover"
                            />
                        )}
                    </div>
                </div>
                <div>
                    <Accordion type="single" collapsible className="w-full">
                        {faqs.map((faq, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger className="font-headline text-lg">{faq.question}</AccordionTrigger>
                                <AccordionContent className="text-muted-foreground">
                                    {faq.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </div>
    );
}

export default function FAQPage() {
  return (
    <>
      <PageHeader title="Frequently Asked Questions" breadcrumbs={[{ label: "FAQ", href: "/faq" }]} />
      <FaqPageContent />
    </>
  );
}
