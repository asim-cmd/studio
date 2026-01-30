"use client";

import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from '../ui/alert';

interface ImageUploadProps {
  onFileSelect: (file: File | null) => void;
  initialImageUrl?: string | null;
  label?: string;
  className?: string;
}

export function ImageUpload({ onFileSelect, initialImageUrl, label = "Image", className }: ImageUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImageUrl || null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // Basic validation
      if (!selectedFile.type.startsWith("image/")) {
        setError("Please select a valid image file.");
        onFileSelect(null);
        setPreviewUrl(initialImageUrl || null);
        e.target.value = ""; // Reset file input
        return;
      }
      
      onFileSelect(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      onFileSelect(null);
      setPreviewUrl(initialImageUrl || null);
    }
  };

  return (
    <div className={className}>
      <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label htmlFor="picture">{label}</Label>
        <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
        {error && <Alert variant="destructive" className="mt-2"><AlertDescription>{error}</AlertDescription></Alert>}
      </div>

      <div className="mt-4">
        <Label>Preview</Label>
        <div className="mt-2 aspect-video w-full max-w-xs relative rounded-md overflow-hidden border">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Image preview"
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-muted">
              <span className="text-sm text-muted-foreground">No image selected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
