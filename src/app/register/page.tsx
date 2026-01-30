"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useState } from "react";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, collection, getDocs, query, limit } from "firebase/firestore";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!firestore) {
        setError("Database service is not available.");
        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: "Database service is not available.",
        });
        return;
    }
    try {
      // Check if this will be the first user, to make them an admin.
      const adminRolesQuery = query(collection(firestore, "roles_admin"), limit(1));
      const adminRolesSnapshot = await getDocs(adminRolesQuery);
      const isFirstUser = adminRolesSnapshot.empty;

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const [firstName, ...lastNameParts] = name.split(' ');
      const lastName = lastNameParts.join(' ') || '';
      
      const userDocRef = doc(firestore, "users", user.uid);
      const userData = {
        id: user.uid,
        firstName,
        lastName,
        email: user.email,
        createdAt: serverTimestamp(),
      };
      
      setDocumentNonBlocking(userDocRef, userData, { merge: true });
      
      if (isFirstUser) {
        const adminRoleDocRef = doc(firestore, "roles_admin", user.uid);
        setDocumentNonBlocking(adminRoleDocRef, { createdAt: serverTimestamp() }, { merge: true });
        toast({
          title: "Admin Account Created",
          description: "You have been registered as the first user and granted admin privileges.",
        });
      } else {
        toast({
          title: "Account Created",
          description: "You have been successfully registered.",
        });
      }

      router.push("/account");
    } catch (err: any) {
      setError(err.message);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: err.message,
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] bg-background">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleRegister}>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
            <CardDescription>
              Enter your information to create an account.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" type="submit">Create Account</Button>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
