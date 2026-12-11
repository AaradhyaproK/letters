import { cert, getApps, initializeApp, App } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";

export function isFirebaseAdminConfigured(): boolean {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  return Boolean(
    projectId &&
      clientEmail &&
      privateKey &&
      !projectId.startsWith("your_") &&
      !privateKey.includes("YOUR_PRIVATE_KEY_HERE")
  );
}

let adminApp: App | null = null;

export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) return null;

  if (!adminApp) {
    try {
      if (getApps().length > 0) {
        adminApp = getApps()[0];
      } else {
        const rawKey = process.env.FIREBASE_PRIVATE_KEY || "";
        const cleanedKey = rawKey
          .trim()
          .replace(/^["']|["']$/g, "")
          .replace(/\\n/g, "\n");

        adminApp = initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID?.trim(),
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim(),
            privateKey: cleanedKey,
          }),
        });
      }
    } catch (err) {
      console.error("Firebase Admin initialization error:", err);
      return null;
    }
  }
  return adminApp;
}

export function getAdminFirestore(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}

export function getAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  return app ? getAuth(app) : null;
}
