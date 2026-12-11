# LoveLink — Setup & Deployment Guide

Follow these steps to connect **Firebase**, **Cloudinary**, **Razorpay**, and deploy to **Vercel**.

## 1. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

## 2. Firebase Setup (Firestore + Auth)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g. `lovelink-prod`).
2. **Enable Firestore Database**:
   - Go to **Build → Firestore Database → Create database** (Production mode, region `asia-south1` Mumbai recommended).
   - Deploy `firestore.rules` from this repo (via Firebase Console Rules tab or `firebase deploy --only firestore:rules`).
3. **Enable Authentication**:
   - Go to **Build → Authentication → Get started**.
   - Enable **Email/Password** provider.
   - Add your admin user under **Users → Add user** (e.g. `admin@lovelink.in`).
   - Grant admin privileges by creating a document in Firestore at `admins/{USER_UID}` (with `{ email: "admin@lovelink.in" }`) OR setting `ADMIN_EMAIL=admin@lovelink.in` in `.env.local`.
4. **Client SDK Keys**:
   - **Project Settings → Your apps → Web app (`</>`)** → copy `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` into `NEXT_PUBLIC_FIREBASE_*` in `.env.local`.
5. **Admin SDK Keys**:
   - **Project Settings → Service accounts → Generate new private key**.
   - Copy `project_id`, `client_email`, and `private_key` into `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` in `.env.local`.

## 3. Cloudinary Setup (Unsigned Image Uploads)
1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. Go to **Settings → Upload → Upload presets → Add upload preset**.
3. Set **Signing Mode** to **Unsigned** and name it `lovelink_unsigned`.
4. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` in `.env.local`.

## 4. Razorpay Setup (Test Mode)
1. Sign in to [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Switch to **Test Mode** and go to **Settings → API Keys → Generate Test Key**.
3. Add `NEXT_PUBLIC_RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` to `.env.local`.

## 5. Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all variables from `.env.example` in **Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your `https://yourdomain.com` for WhatsApp Open Graph previews).
4. Click **Deploy**.
