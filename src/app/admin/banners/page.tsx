"use client";

import React, { useState } from "react";
import { collection, doc, addDoc, setDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useFirestore, useCollection, useMemoFirebase, useStorage } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ContentBlock } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/admin/image-upload";
import { Textarea } from "@/components/ui/textarea";

function ContentBlockForm({ contentBlock, onSave, onCancel, isSaving }: { contentBlock?: ContentBlock, onSave: (data: Omit<ContentBlock, 'id'>, imageFile: File | null) => void, onCancel: () => void, isSaving: boolean }) {
  const [blockId, setBlockId] = useState(contentBlock?.blockId || "");
  const [title, setTitle] = useState(contentBlock?.title || "");
  const [subtitle, setSubtitle] = useState(contentBlock?.subtitle || "");
  const [bodyText, setBodyText] = useState(contentBlock?.bodyText || "");
  const [altText, setAltText] = useState(contentBlock?.altText || "");
  const [linkUrl, setLinkUrl] = useState(contentBlock?.linkUrl || "");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ blockId, title, subtitle, bodyText, altText, linkUrl, imageUrl: contentBlock?.imageUrl }, imageFile);
  };
  
  return (
    <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-1">
      <DialogHeader>
        <DialogTitle>{contentBlock ? "Edit Content Block" : "Add New Content Block"}</DialogTitle>
        <DialogDescription>
          Manage reusable content for your website. The Block ID is used by the code to place this content.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="blockId">Block ID (Required)</Label>
          <Input id="blockId" value={blockId} onChange={(e) => setBlockId(e.target.value)} placeholder="e.g., homepage-hero" required/>
           <p className="text-xs text-muted-foreground">A unique ID for this content (e.g., `about-story`). Do not change this unless you update the website code.</p>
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
          label="Image (Optional)"
        />
        <div className="space-y-2">
          <Label htmlFor="altText">Image Alt Text</Label>
          <Input id="altText" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Descriptive text for the image"/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="linkUrl">Link URL (Optional)</Label>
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


export default function AdminContentBlocksPage() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ContentBlock | undefined>(undefined);

  const blocksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "content_blocks");
  }, [firestore]);

  const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(blocksQuery);

  const handleSave = async (data: Omit<ContentBlock, 'id'>, imageFile: File | null) => {
    if (!firestore || !storage) return;
    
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

      if (editingBlock) {
        // Update
        const docRef = doc(firestore, "content_blocks", editingBlock.id);
        await setDoc(docRef, blockData, { merge: true });
        toast({ title: "Content Block updated" });
      } else {
        // Create
        const collectionRef = collection(firestore, "content_blocks");
        await addDoc(collectionRef, blockData);
        toast({ title: "Content Block created" });
      }
      closeDialog();
    } catch (error) {
      console.error("Failed to save content block:", error);
      toast({ variant: "destructive", title: "An error occurred", description: "Could not save the content block."})
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleDelete = async (blockId: string) => {
    if (!firestore) return;
    if (confirm("Are you sure you want to delete this content block?")) {
      try {
        const docRef = doc(firestore, 'content_blocks', blockId);
        await deleteDoc(docRef);
        toast({
          title: "Content Block Deleted",
          description: "The content block has been successfully deleted.",
        });
      } catch (error) {
        console.error("Failed to delete block:", error);
        toast({ variant: "destructive", title: "An error occurred", description: "Could not delete the content block."})
      }
    }
  };

  const openDialog = (block?: ContentBlock) => {
    setEditingBlock(block);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setEditingBlock(undefined);
    setIsDialogOpen(false);
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Page Content Management</h2>
          <p className="text-muted-foreground">Update content (text and images) across your website's main pages.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Content Block
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <ContentBlockForm contentBlock={editingBlock} onSave={handleSave} onCancel={closeDialog} isSaving={isSaving} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Content Blocks</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Block ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Image Preview</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({length: 3}).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-32"/></TableCell>
                    <TableCell><Skeleton className="h-4 w-48"/></TableCell>
                    <TableCell><Skeleton className="w-24 h-12 rounded-md"/></TableCell>
                    <TableCell><Skeleton className="h-8 w-8"/></TableCell>
                </TableRow>
              ))}
              {!isLoading && contentBlocks?.map((block) => (
                <TableRow key={block.id}>
                   <TableCell className="font-mono text-xs">{block.blockId}</TableCell>
                  <TableCell className="font-medium">{block.title}</TableCell>
                  <TableCell>
                    {block.imageUrl ? (
                        <Image
                            src={block.imageUrl}
                            alt={block.altText || ''}
                            width={100}
                            height={56}
                            className="rounded-md object-cover aspect-video"
                        />
                    ) : (
                        <div className="text-xs text-muted-foreground">No Image</div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openDialog(block)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(block.id)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && !contentBlocks?.length && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                        No content blocks found. Start by adding one.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
