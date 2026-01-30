
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, addDoc } from 'firebase/firestore';
import type { ContentBlock } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

type PaymentField = {
  id: keyof Omit<ContentBlock, 'id' | 'blockId' | 'imageUrl' | 'altText' | 'linkUrl'>;
  label: string;
  placeholder: string;
  type?: string;
}

type PaymentMethodProps = {
  blockId: string;
  title: string;
  description: string;
  fields: PaymentField[];
  contentBlocks: Map<string, ContentBlock>;
  isLoading: boolean;
};

function PaymentMethodCard({ blockId, title, description, fields, contentBlocks, isLoading }: PaymentMethodProps) {
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [isSaving, setIsSaving] = useState(false);
    const [isEnabled, setIsEnabled] = useState(false);
    const [fieldValues, setFieldValues] = useState<{[key: string]: string}>({});
    
    const existingBlock = useMemo(() => contentBlocks.get(blockId), [contentBlocks, blockId]);

    useEffect(() => {
        if (existingBlock) {
            setIsEnabled(existingBlock.linkUrl === "true");
            const values: {[key: string]: string} = {};
            fields.forEach(field => {
                values[field.id] = existingBlock[field.id] || "";
            });
            setFieldValues(values);
        }
    }, [existingBlock, fields]);

    const handleFieldChange = (id: string, value: string) => {
        setFieldValues(prev => ({...prev, [id]: value}));
    }

    const handleSave = async () => {
        if (!firestore) return;
        setIsSaving(true);
        
        const dataToSave: Partial<ContentBlock> = {
            blockId,
            linkUrl: isEnabled ? "true" : "false",
            ...fieldValues
        };

        try {
            if (existingBlock) {
                const docRef = doc(firestore, 'content_blocks', existingBlock.id);
                await setDoc(docRef, dataToSave, { merge: true });
            } else {
                await addDoc(collection(firestore, 'content_blocks'), dataToSave);
            }
            toast({ title: "Settings Saved", description: `${title} settings have been updated.` });
        } catch (error) {
            console.error(`Failed to save ${title} settings:`, error);
            toast({ variant: "destructive", title: "Save Failed", description: "Could not save settings."});
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className='h-6 w-1/2' />
                    <Skeleton className='h-4 w-3/4' />
                </CardHeader>
                <CardContent className='space-y-4'>
                    <Skeleton className='h-8 w-24' />
                    {fields.map(f => <Skeleton key={f.id} className='h-10 w-full' />)}
                </CardContent>
                <CardFooter><Skeleton className='h-10 w-24' /></CardFooter>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                    <Switch id={`${blockId}-enabled`} checked={isEnabled} onCheckedChange={setIsEnabled} />
                    <Label htmlFor={`${blockId}-enabled`}>Enable {title}</Label>
                </div>
                {fields.map(field => (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={`${blockId}-${field.id}`}>{field.label}</Label>
                        <Input
                            id={`${blockId}-${field.id}`}
                            type={field.type || "text"}
                            placeholder={field.placeholder}
                            value={fieldValues[field.id] || ""}
                            onChange={(e) => handleFieldChange(field.id, e.target.value)}
                            disabled={!isEnabled}
                        />
                    </div>
                ))}
            </CardContent>
            <CardFooter>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? "Saving..." : `Save ${title} Settings`}
                </Button>
            </CardFooter>
        </Card>
    );
}

export default function AdminSettingsPage() {
    const firestore = useFirestore();
    const blocksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'content_blocks') : null, [firestore]);
    const { data: contentBlocks, isLoading } = useCollection<ContentBlock>(blocksQuery);

    const blocksMap = useMemo(() => {
        if (!contentBlocks) return new Map<string, ContentBlock>();
        return new Map(contentBlocks.map(block => [block.blockId, block]));
    }, [contentBlocks]);

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight font-headline">Settings</h2>
                <p className="text-muted-foreground">Manage your store settings and payment integrations.</p>
            </div>

            <div className="grid gap-6">
                <PaymentMethodCard
                    blockId="payment-easypaisa"
                    title="EasyPaisa Integration"
                    description="Configure your EasyPaisa API credentials."
                    fields={[
                        { id: 'title', label: 'API Key', placeholder: 'Enter your API Key' },
                        { id: 'subtitle', label: 'API Secret', placeholder: 'Enter your API Secret', type: 'password' },
                    ]}
                    contentBlocks={blocksMap}
                    isLoading={isLoading}
                />
                <PaymentMethodCard
                    blockId="payment-jazzcash"
                    title="JazzCash Integration"
                    description="Configure your JazzCash API credentials."
                    fields={[
                        { id: 'title', label: 'API Key', placeholder: 'Enter your API Key' },
                        { id: 'subtitle', label: 'API Secret', placeholder: 'Enter your API Secret', type: 'password' },
                    ]}
                    contentBlocks={blocksMap}
                    isLoading={isLoading}
                />
                 <PaymentMethodCard
                    blockId="payment-bank"
                    title="Bank Transfer"
                    description="Configure bank account details for direct payments."
                    fields={[
                        { id: 'title', label: 'Bank Name', placeholder: 'e.g., HBL' },
                        { id: 'subtitle', label: 'Account Title', placeholder: 'e.g., Aurum Online' },
                        { id: 'bodyText', label: 'Account Number / IBAN', placeholder: 'Enter your account number or IBAN' },
                    ]}
                    contentBlocks={blocksMap}
                    isLoading={isLoading}
                />
            </div>
        </div>
    );
}
