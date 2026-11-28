import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function getServiceAccountCredential() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.private_key) {
        parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
      }
      return parsed;
    } catch (err) {
      console.error("Invalid FIREBASE_SERVICE_ACCOUNT_KEY JSON:", err);
      return null;
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    };
  }

  return null;
}

export function getAdminAuth() {
  if (getApps().length > 0) {
    return { adminAuth: getAuth(), error: null };
  }

  const serviceAccount = getServiceAccountCredential();
  if (!serviceAccount) {
    return {
      adminAuth: null,
      error: "Firebase Admin credentials are not configured.",
    };
  }

  try {
    const app = initializeApp({
      credential: cert(serviceAccount),
    });
    return { adminAuth: getAuth(app), error: null };
  } catch (err) {
    console.error("Firebase Admin initialization error:", err);
    return {
      adminAuth: null,
      error: err?.message || "Failed to initialize Firebase Admin.",
    };
  }
}
