import type { App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";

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
      // Lazy-require to avoid crashing routes at module load if Node/runtime differs
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { cert, getApps, initializeApp } = require("firebase-admin/app") as typeof import("firebase-admin/app");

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
  if (!app) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getFirestore } = require("firebase-admin/firestore") as typeof import("firebase-admin/firestore");
    return getFirestore(app);
  } catch (err) {
    console.error("Firestore init error:", err);
    return null;
  }
}

export function getAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  if (!app) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getAuth } = require("firebase-admin/auth") as typeof import("firebase-admin/auth");
    return getAuth(app);
  } catch (err) {
    console.error("Auth init error:", err);
    return null;
  }
}
