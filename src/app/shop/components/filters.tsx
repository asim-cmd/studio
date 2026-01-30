"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { categories } from "@/lib/data";

export function Filters() {
    return (
        <div className="space-y-6">
            <Accordion type="multiple" defaultValue={['category', 'price']} className="w-full">
                <AccordionItem value="category">
                    <AccordionTrigger className="text-base font-headline">Category</AccordionTrigger>
                    <AccordionContent>
                        <RadioGroup defaultValue="all" className="space-y-2 pt-2">
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="all" id="cat-all" />
                                <Label htmlFor="cat-all">All</Label>
                            </div>
                            {categories.map(category => (
                                <div key={category.id} className="flex items-center space-x-2">
                                    <RadioGroupItem value={category.slug} id={`cat-${category.slug}`} />
                                    <Label htmlFor={`cat-${category.slug}`}>{category.name}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="price">
                    <AccordionTrigger className="text-base font-headline">Price Range</AccordionTrigger>
                    <AccordionContent>
                        <div className="pt-4">
                            <Slider defaultValue={[50]} max={100} step={1} />
                            <div className="flex justify-between text-sm text-muted-foreground mt-2">
                                <span>$0</span>
                                <span>$1500</span>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="stock">
                    <AccordionTrigger className="text-base font-headline">Availability</AccordionTrigger>
                    <AccordionContent>
                        <div className="flex items-center space-x-2 pt-4">
                            <Checkbox id="in-stock" />
                            <Label htmlFor="in-stock" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                In Stock
                            </Label>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    )
}
