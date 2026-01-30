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

export default function AdminBannersPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero');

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
            <Label>Current Banner</Label>
            <div className="mt-2 aspect-video w-full max-w-2xl relative rounded-md overflow-hidden border">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt="Hero Banner Preview"
                  fill
                  className="object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="banner-upload">Upload New Banner</Label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-input px-6 py-10">
                <div className="text-center">
                    <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                    <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                        <Label
                            htmlFor="banner-upload"
                            className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80"
                        >
                            <span>Upload a file</span>
                            <Input id="banner-upload" name="banner-upload" type="file" className="sr-only" />
                        </Label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs leading-5">PNG, JPG, GIF up to 10MB</p>
                </div>
            </div>
          </div>
        </CardContent>
        <CardHeader>
            <Button>Save Banner</Button>
        </CardHeader>
      </Card>
    </div>
  );
}
