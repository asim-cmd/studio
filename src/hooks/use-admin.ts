"use client";
import { useMemo } from "react";
import { doc } from "firebase/firestore";
import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";

export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const adminRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, "roles_admin", user.uid);
  }, [firestore, user]);

  const { data: adminRole, isLoading: isAdminRoleLoading, error: adminRoleError } = useDoc(adminRoleRef);

  const isAdmin = !!adminRole;
  const isLoading = isUserLoading || isAdminRoleLoading;

  return { isAdmin, isLoading, user, adminRoleError };
}
