"use client";
import { auth } from "@/services/firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";

const useAuthRedirect = () => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const [currentUser, setCurrentUser] = useState(null);
  const isPanelRoute = pathname?.includes("/panel");
  const isAuthRoute = pathname === "/admin-panel-auth";
  const [isCheckingAuth, setIsCheckingAuth] = useState(
    Boolean(isPanelRoute || isAuthRoute)
  );

  useEffect(() => {
    if (!isPanelRoute && !isAuthRoute) {
      setIsCheckingAuth(false);
      return;
    }

    setIsCheckingAuth(true);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        };
        setCurrentUser(user);
        dispatch(setUser(userData));

        if (isAuthRoute && typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          if (params.get("mode") !== "resetPassword") {
            router.replace("/panel/dashboard");
            return;
          }
        }
        setIsCheckingAuth(false);
      } else {
        setCurrentUser(null);
        dispatch(setUser(null));
        if (isPanelRoute) {
          router.replace("/admin-panel-auth");
          return;
        }
        setIsCheckingAuth(false);
      }
    });

    return () => unsubscribe();
  }, [isPanelRoute, isAuthRoute, router, dispatch]);

  return { currentUser, isCheckingAuth };
};

export default useAuthRedirect;

