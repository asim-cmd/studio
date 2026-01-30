"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useDoc, useFirestore, useUser, useMemoFirebase, useStorage } from "@/firebase";
import type { Order } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ImageUpload } from "@/components/admin/image-upload";
import { Loader2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function OrderDetailsSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-1/2 mb-8 animate-pulse"></div>
            <Card>
                <CardHeader>
                    <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                </CardHeader>
                <CardContent>
                    <div className="h-40 bg-gray-200 rounded animate-pulse"></div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function OrderDetailPage() {
    const { orderId } = useParams();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const storage = useStorage();
    const router = useRouter();
    const { toast } = useToast();
    
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const orderRef = useMemoFirebase(() => {
        if (!firestore || !user || !orderId) return null;
        return doc(firestore, `users/${user.uid}/orders`, orderId as string);
    }, [firestore, user, orderId]);

    const { data: order, isLoading: isOrderLoading, error } = useDoc<Order>(orderRef);

    const handleProofSubmit = async () => {
        if (!imageFile || !orderRef || !storage) {
            toast({
                variant: "destructive",
                title: "No image selected",
                description: "Please select an image file to upload as proof.",
            });
            return;
        }

        setIsUploading(true);
        try {
            const filePath = `payment_proofs/${user?.uid}/${orderId}_${Date.now()}`;
            const storageRef = ref(storage, filePath);
            await uploadBytes(storageRef, imageFile);
            const paymentProofUrl = await getDownloadURL(storageRef);

            await updateDoc(orderRef, {
                paymentProofUrl,
                status: 'Processing'
            });

            toast({
                title: "Upload Successful",
                description: "Your payment proof has been submitted for verification.",
            });

        } catch (e) {
            console.error("Failed to upload payment proof:", e);
            toast({
                variant: "destructive",
                title: "Upload Failed",
                description: "Could not upload your payment proof. Please try again.",
            });
        } finally {
            setIsUploading(false);
        }
    };

    if (isUserLoading || isOrderLoading) {
        return <OrderDetailsSkeleton />;
    }

    if (!order) {
        return <div className="container mx-auto px-4 py-8">Order not found.</div>
    }

    const showPaymentForm = order.status === 'Pending' && !order.paymentProofUrl;

    return (
        <>
            <PageHeader title={`Order #${order.id.substring(0, 7)}...`} breadcrumbs={[ { label: "Account", href: "/account"}, { label: "Orders", href: "/account/orders" }, { label: "Order Details", href: `/account/orders/${order.id}` }]} />
            <div className="container mx-auto px-4 py-8">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="font-headline">Order Summary</CardTitle>
                                <CardDescription>Placed on {order.orderDate.toDate().toLocaleDateString()}</CardDescription>
                            </div>
                            <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'} className="text-base">{order.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {showPaymentForm ? (
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Action Required: Upload Payment Proof</AlertTitle>
                                <AlertDescription>
                                    Your order is pending. To complete your purchase, please upload a screenshot or photo of your payment receipt. Your order will be processed within 24 hours after verification.
                                </AlertDescription>
                            </Alert>
                        ) : order.status === 'Processing' ? (
                            <Alert variant="default">
                                 <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Payment Under Review</AlertTitle>
                                <AlertDescription>
                                    We have received your payment proof and are currently verifying it. This may take up to 24 hours. You will be notified once your order is shipped.
                                </AlertDescription>
                            </Alert>
                        ) : null}
                    </CardContent>

                    {showPaymentForm && (
                        <CardFooter className="flex-col items-start gap-4 border-t pt-6">
                            <ImageUpload onFileSelect={setImageFile} label="Payment Proof Screenshot/Photo" />
                            <Button onClick={handleProofSubmit} disabled={isUploading || !imageFile}>
                                {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isUploading ? 'Submitting...' : 'Submit Proof'}
                            </Button>
                        </CardFooter>
                    )}
                </Card>
            </div>
        </>
    )
}
