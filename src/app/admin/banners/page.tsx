"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { UploadCloud } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from "@/firebase";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import type { Banner } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminBannersPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const bannerId = "homepage-hero";
  
  const bannerRef = useMemoFirebase(() => {
      if (!firestore) return null;
      return doc(firestore, "banners", bannerId)
  }, [firestore, bannerId]);
  
  const { data: banner, isLoading } = useDoc<Banner>(bannerRef);

  // Local state for form fields
  const [altText, setAltText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (banner) {
      setAltText(banner.altText);
      setLinkUrl(banner.linkUrl || "");
      setImageUrl(banner.imageUrl || "");
    } else {
      // Pre-fill with placeholder if no banner document exists
      const placeholderHeroImage = PlaceHolderImages.find(p => p.id === 'hero');
      if (placeholderHeroImage) {
        setImageUrl(placeholderHeroImage.imageUrl);
        setAltText("Hero Banner Preview");
      }
    }
  }, [banner]);

  const handleSave = async () => {
      if (!firestore) return;
      setIsSubmitting(true);

      const docRef = doc(firestore, 'banners', bannerId);
      
      const dataToSave: Partial<Banner> = {
          imageUrl,
          altText,
          linkUrl,
      };

      setDocumentNonBlocking(docRef, dataToSave, { merge: true });

      toast({
          title: "Banner Updated",
          description: "The homepage banner details have been saved.",
      });
      setIsSubmitting(false);
  };
  
  const displayImage = imageUrl;
  const displayAlt = altText;
  const imageHint = PlaceHolderImages.find(p => p.id === 'hero')?.imageHint;


  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Banner Management</h2>
        <p className="text-muted-foreground">Update the main banner on your homepage.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Hero Banner</CardTitle>
          <CardDescription>This is the first image your customers see. Make it count.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Current Banner Preview</Label>
            <div className="mt-2 aspect-video w-full max-w-2xl relative rounded-md overflow-hidden border">
              {isLoading && <Skeleton className="w-full h-full" />}
              {!isLoading && displayImage && (
                <Image
                  src={displayImage}
                  alt={displayAlt}
                  fill
                  className="object-cover"
                  data-ai-hint={imageHint}
                />
              )}
               {!isLoading && !displayImage && (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                    <p className="text-muted-foreground">No Image URL</p>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input 
                id="imageUrl" 
                value={imageUrl} 
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                disabled={isLoading}
              />
          </div>
           <div className="space-y-2">
              <Label htmlFor="altText">Alt Text</Label>
              <Input 
                id="altText" 
                value={altText} 
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Descriptive text for screen readers"
                disabled={isLoading}
              />
          </div>
           <div className="space-y-2">
              <Label htmlFor="linkUrl">Link URL</Label>
              <Input 
                id="linkUrl" 
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="/shop/new-arrivals"
                disabled={isLoading}
              />
              <p className="text-sm text-muted-foreground">Where the banner should link to. Leave empty for no link.</p>
          </div>
          <div>
            <Label htmlFor="banner-upload">Upload New Banner (Coming Soon)</Label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-input px-6 py-10 opacity-50 cursor-not-allowed">
                <div className="text-center">
                    <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                    <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                        <Label
                            htmlFor="banner-upload-disabled"
                            className="relative cursor-not-allowed rounded-md font-semibold text-primary"
                        >
                            <span>Upload a file</span>
                            <Input id="banner-upload-disabled" name="banner-upload" type="file" className="sr-only" disabled />
                        </Label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs leading-5">PNG, JPG, GIF up to 10MB</p>
                </div>
            </div>
          </div>
        </CardContent>
        <CardHeader>
            <Button onClick={handleSave} disabled={isSubmitting || isLoading}>
              {isSubmitting ? "Saving..." : "Save Banner"}
            </Button>
        </CardHeader>
      </Card>
    </div>
  );
}
