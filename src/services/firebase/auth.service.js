import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  signOut,
} from "firebase/auth";
import { addDoc, collection } from "firebase/firestore";
import { toast } from "react-toastify";
import { toastStyle } from "@/utils/toast";
import { auth, db } from "./config";

// RESET PASSWORD
export async function resetPassword(email) {
  try {
    if (typeof window !== "undefined") {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          origin: window.location.origin,
        }),
      });
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : null;

      if (response.ok && data?.success) {
        toast.success(
          "Password reset link has been sent to your email.",
          toastStyle
        );
        return { success: true };
      }

      if (data && !data.fallback) {
        const message = data?.error || "Failed to send reset link.";
        toast.error(message, toastStyle);
        return { success: false, error: message };
      }
    }

    const actionCodeSettings =
      typeof window !== "undefined"
        ? {
            url: `${window.location.origin}/admin-panel-auth`,
            handleCodeInApp: false,
          }
        : undefined;

    await sendPasswordResetEmail(auth, email, actionCodeSettings);
    toast.success(
      "Password reset link has been sent to your email.",
      toastStyle
    );
    return { success: true };
  } catch (error) {
    console.error("RESET ERROR:", error);
    const message =
      error.code === "auth/user-not-found"
        ? "No account found with this email address."
        : error.code === "auth/invalid-email"
        ? "Please enter a valid email address."
        : error.code === "auth/too-many-requests"
        ? "Too many requests. Please try again later."
        : error.message;
    toast.error(message, toastStyle);
    return { success: false, error: message };
  }
}

// VERIFY PASSWORD RESET CODE
export async function verifyResetCode(oobCode) {
  try {
    const email = await verifyPasswordResetCode(auth, oobCode);
    return { success: true, email };
  } catch (error) {
    console.error("VERIFY RESET CODE ERROR:", error);
    return {
      success: false,
      error: "This password reset link is invalid or has expired.",
    };
  }
}

// CONFIRM NEW PASSWORD
export async function confirmNewPassword(oobCode, newPassword) {
  try {
    await confirmPasswordReset(auth, oobCode, newPassword);
    toast.success(
      "Password updated successfully! Please sign in with your new password.",
      toastStyle
    );
    return { success: true };
  } catch (error) {
    console.error("CONFIRM RESET ERROR:", error);
    const message =
      error.code === "auth/expired-action-code" ||
      error.code === "auth/invalid-action-code"
        ? "This reset link has expired or already been used."
        : error.code === "auth/weak-password"
        ? "Password is too weak. Please choose a stronger password."
        : error.message;
    toast.error(message, toastStyle);
    return { success: false, error: message };
  }
}

// SIGNUP USER
export async function register(userInfo) {
  try {
    const { email, password, fullName } = userInfo;
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await updateProfile(userCredential.user, { displayName: fullName });
    await addDoc(collection(db, "users"), {
      fullName,
      email,
    });

    toast.success("Administrator account registered successfully!", toastStyle);
    return { success: true, user: userCredential.user };
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      toast.error("An account with this email already exists.", toastStyle);
    } else {
      console.error("Error signing up:", error);
      toast.error(error.message, toastStyle);
    }
    return { success: false, error: error.message };
  }
}

// SIGNIN USER
export async function login(userInfo) {
  try {
    const { email, password } = userInfo;
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    toast.success("Panel successfully logged In", toastStyle);
    return { success: true, user: userCredential.user };
  } catch (error) {
    if (error.code === "auth/invalid-credential") {
      toast.error(
        "Invalid credentials. Please check your email and password.",
        toastStyle
      );
    } else if (error.code === "auth/network-request-failed") {
      toast.error("Something went wrong", toastStyle);
    } else {
      toast.error(error.message, toastStyle);
    }
    return { success: false, error: error.message };
  }
}

// LOGOUT USER
export async function logout() {
  try {
    await signOut(auth);
    toast.success("Successfully logged out", toastStyle);
    return { success: true };
  } catch (error) {
    console.error("Error signing out:", error);
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

