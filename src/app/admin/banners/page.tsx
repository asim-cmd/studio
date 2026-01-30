"use client";

import React, { useState, useMemo } from "react";
import { collection, doc, addDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useFirestore, useCollection, useMemoFirebase, useStorage } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ContentBlock } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/admin/image-upload";
import { Textarea } from "@/components/ui/textarea";

// Form component for editing a content block
function ContentBlockForm({ contentBlock, onSave, onCancel, isSaving }: { contentBlock: Partial<ContentBlock>, onSave: (data: Omit<ContentBlock, 'id'>, imageFile: File | null) => void, onCancel: () => void, isSaving: boolean }) {
  const [title, setTitle] = useState(contentBlock?.title || "");
  const [subtitle, setSubtitle] = useState(contentBlock?.subtitle || "");
  const [bodyText, setBodyText] = useState(contentBlock?.bodyText || "");
  const [altText, setAltText] = useState(contentBlock?.altText || "");
  const [linkUrl, setLinkUrl] = useState(contentBlock?.linkUrl || "");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ 
      blockId: contentBlock.blockId!, 
      title, 
      subtitle, 
      bodyText, 
      altText, 
      linkUrl, 
      imageUrl: contentBlock?.imageUrl 
    }, imageFile);
  };
  
  return (
    <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-1">
      <DialogHeader>
        <DialogTitle>Edit Content Area</DialogTitle>
        <DialogDescription>
          Update the content for this section of your website. Changes will be live immediately after saving.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="blockId">Block ID (Reference)</Label>
          <Input id="blockId" value={contentBlock.blockId} disabled />
           <p className="text-xs text-muted-foreground">This ID is used by the code to place content. It cannot be changed.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Main heading for the block" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subtitle">Subtitle</Label>
          <Input id="subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Optional subtitle" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bodyText">Body Text</Label>
          <Textarea id="bodyText" value={bodyText} onChange={(e) => setBodyText(e.target.value)} placeholder="Main content, if any." />
        </div>
        <ImageUpload 
          onFileSelect={setImageFile}
          initialImageUrl={contentBlock?.imageUrl}
          label="Image"
        />
        <div className="space-y-2">
          <Label htmlFor="altText">Image Alt Text</Label>
          <Input id="altText" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Descriptive text for the image"/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="linkUrl">Link URL (for buttons/links)</Label>
          <Input id="linkUrl" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="/shop/new-arrivals"/>
        </div>
      </div>
      <DialogFooter className="sticky bottom-0 bg-background pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Content'}</Button>
      </DialogFooter>
    </form>
  );
}

// Define the content areas that are editable on the site
const editableContentAreas = [
  { id: 'homepage-hero', name: 'Homepage Hero', description: 'The main banner at the top of the homepage.' },
  { id: 'homepage-promo-1', name: 'Homepage Promo Section', description: 'A promotional banner displayed on the homepage, after New Arrivals.' },
  { id: 'about-story', name: 'About Page - Story', description: 'The first content section on the About Us page.' },
  { id: 'about-promise', name: 'About Page - Promise', description: 'The second content section on the About Us page.' },
  { id: 'contact-image', name: 'Contact Page Image', description: 'The image displayed on the contact page.' },
  { id: 'faq-image', name: 'FAQ Page Image', description: 'The image displayed on the FAQ page.' },
  { id: 'shipping-image', name: 'Shipping & Returns Page Image', description: 'The image displayed on the shipping page.' },
];

export default function AdminContentBlocksPage() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Partial<ContentBlock> | undefined>(undefined);

  const blocksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "content_blocks");
  }, [firestore]);

  const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(blocksQuery);

  const blocksMap = useMemo(() => {
    if (!contentBlocks) return new Map<string, ContentBlock>();
    return new Map(contentBlocks.map(block => [block.blockId, block]));
  }, [contentBlocks]);

  const handleSave = async (data: Omit<ContentBlock, 'id'>, imageFile: File | null) => {
    if (!firestore || !storage || !editingBlock?.blockId) return;
    
    setIsSaving(true);
    try {
      let imageUrl = editingBlock?.imageUrl || data.imageUrl || "";

      if (imageFile) {
        const filePath = `content_blocks/${Date.now()}_${imageFile.name}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }
      
      const blockData = { ...data, imageUrl };

      if (editingBlock.id) {
        // Update existing document
        const docRef = doc(firestore, "content_blocks", editingBlock.id);
        await setDoc(docRef, blockData, { merge: true });
        toast({ title: "Content Area Updated" });
      } else {
        // Create new document because it didn't exist
        const collectionRef = collection(firestore, "content_blocks");
        await addDoc(collectionRef, blockData);
        toast({ title: "Content Area Created" });
      }
      closeDialog();
    } catch (error) {
      console.error("Failed to save content block:", error);
      toast({ variant: "destructive", title: "An error occurred", description: "Could not save the content block."})
    } finally {
      setIsSaving(false);
    }
  };

  const openDialog = (area: { id: string }) => {
    const existingBlock = blocksMap.get(area.id);
    setEditingBlock(existingBlock || { blockId: area.id });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setEditingBlock(undefined);
    setIsDialogOpen(false);
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 animate-in fade-in-0 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Page Content</h2>
          <p className="text-muted-foreground">Update content (text and images) for specific sections of your website.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({length: 6}).map((_, i) => (
            <Card key={i}><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
        ))}
        {!isLoading && editableContentAreas.map((area) => {
          const block = blocksMap.get(area.id);
          return (
            <Card key={area.id}>
              <CardHeader>
                <CardTitle className="text-lg">{area.name}</CardTitle>
                <CardDescription>{area.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4">
                    {block?.imageUrl ? (
                        <Image
                            src={block.imageUrl}
                            alt={block.altText || area.name}
                            width={80}
                            height={80}
                            className="rounded-md object-cover aspect-square border"
                        />
                    ) : (
                        <div className="w-20 h-20 bg-muted rounded-md border flex items-center justify-center">
                            <span className="text-xs text-muted-foreground text-center">No Image</span>
                        </div>
                    )}
                    <div className="space-y-1 text-sm">
                        <p className="font-semibold">{block?.title || <span className="text-muted-foreground italic">No title set</span>}</p>
                        <p className="text-muted-foreground line-clamp-2">{block?.subtitle || <span className="italic">No subtitle</span>}</p>
                    </div>
                </div>
                <Button className="w-full" variant="outline" onClick={() => openDialog(area)}>
                  Edit Content
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editingBlock && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl">
            <ContentBlockForm contentBlock={editingBlock} onSave={handleSave} onCancel={closeDialog} isSaving={isSaving} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
