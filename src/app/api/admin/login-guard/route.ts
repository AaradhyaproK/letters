import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

const MAX_ATTEMPTS_TIER_1 = 5; // 15-minute lockout
const LOCKOUT_TIER_1_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_TIER_2 = 10; // 60-minute lockout
const LOCKOUT_TIER_2_MS = 60 * 60 * 1000;
const WINDOW_MS = 30 * 60 * 1000; // 30-minute rolling window
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5-minute challenge expiry

// In-memory fallback when Firestore Admin isn't available
const memoryStore = new Map<
  string,
  { failures: number; firstFailureAt: number; lockedUntil: number }
>();

function getSigningSecret(): string {
  return (
    process.env.ADMIN_CHALLENGE_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY ||
    "lovelink-admin-guard-fallback-secret"
  );
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  return realIp?.trim() || "unknown";
}

function hashKey(prefix: string, raw: string): string {
  return (
    prefix +
    "_" +
    crypto
      .createHash("sha256")
      .update(raw.trim().toLowerCase())
      .digest("hex")
      .slice(0, 32)
  );
}

function createSignedChallenge() {
  const a = crypto.randomInt(2, 19);
  const b = crypto.randomInt(2, 19);
  const useAdd = crypto.randomInt(0, 2) === 0;
  const answer = useAdd ? a + b : a + b; // keep simple addition/multiplication
  const question = useAdd ? `${a} + ${b}` : `${a} + ${b}`;
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `${nonce}.${answer}.${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");

  return {
    question,
    token: Buffer.from(`${payload}.${sig}`).toString("base64url"),
    expiresAt,
  };
}

function verifySignedChallenge(token: string, userAnswer: string): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(".");
    if (parts.length !== 4) return false;
    const [nonce, expectedAnswer, expiresAtStr, sig] = parts;
    const expiresAt = Number(expiresAtStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

    const payload = `${nonce}.${expectedAnswer}.${expiresAtStr}`;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(payload)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

    return userAnswer.trim() === expectedAnswer;
  } catch {
    return false;
  }
}

async function getAttemptState(key: string) {
  const now = Date.now();
  const adminDb = getAdminFirestore();

  if (adminDb) {
    const snap = await adminDb.collection("admin_login_attempts").doc(key).get();
    if (!snap.exists) {
      return { failures: 0, firstFailureAt: now, lockedUntil: 0 };
    }
    const data = snap.data() as {
      failures?: number;
      firstFailureAt?: number;
      lockedUntil?: number;
    };
    const firstFailureAt = Number(data.firstFailureAt || now);
    const lockedUntil = Number(data.lockedUntil || 0);
    // Reset expired window if not currently locked
    if (now > lockedUntil && now - firstFailureAt > WINDOW_MS) {
      return { failures: 0, firstFailureAt: now, lockedUntil: 0 };
    }
    return {
      failures: Number(data.failures || 0),
      firstFailureAt,
      lockedUntil,
    };
  }

  const mem = memoryStore.get(key);
  if (!mem) return { failures: 0, firstFailureAt: now, lockedUntil: 0 };
  if (now > mem.lockedUntil && now - mem.firstFailureAt > WINDOW_MS) {
    memoryStore.delete(key);
    return { failures: 0, firstFailureAt: now, lockedUntil: 0 };
  }
  return mem;
}

async function recordFailureForKey(key: string) {
  const now = Date.now();
  const current = await getAttemptState(key);
  const nextFailures = current.failures + 1;
  let lockedUntil = current.lockedUntil > now ? current.lockedUntil : 0;

  if (nextFailures >= MAX_ATTEMPTS_TIER_2) {
    lockedUntil = now + LOCKOUT_TIER_2_MS;
  } else if (nextFailures >= MAX_ATTEMPTS_TIER_1) {
    lockedUntil = Math.max(lockedUntil, now + LOCKOUT_TIER_1_MS);
  }

  const nextState = {
    failures: nextFailures,
    firstFailureAt: current.failures === 0 ? now : current.firstFailureAt,
    lockedUntil,
    updatedAt: new Date(now).toISOString(),
  };

  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb
      .collection("admin_login_attempts")
      .doc(key)
      .set(nextState, { merge: true });
  } else {
    memoryStore.set(key, nextState);
  }

  return nextState;
}

async function clearAttemptState(key: string) {
  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb.collection("admin_login_attempts").doc(key).delete();
  } else {
    memoryStore.delete(key);
  }
}

export async function GET(req: NextRequest) {
  const ipKey = hashKey("ip", getClientIp(req));
  const state = await getAttemptState(ipKey);
  const now = Date.now();
  const retryAfterSeconds =
    state.lockedUntil > now
      ? Math.ceil((state.lockedUntil - now) / 1000)
      : 0;

  return NextResponse.json({
    challenge: createSignedChallenge(),
    locked: retryAfterSeconds > 0,
    retryAfterSeconds,
    attemptsRemaining: Math.max(0, MAX_ATTEMPTS_TIER_1 - state.failures),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body?.action || "");
    const ipKey = hashKey("ip", getClientIp(req));
    const emailRaw = String(body?.email || "").trim().toLowerCase();
    const emailKey = emailRaw ? hashKey("email", emailRaw) : null;
    const now = Date.now();

    if (action === "verify_attempt") {
      const ipState = await getAttemptState(ipKey);
      const emailState = emailKey ? await getAttemptState(emailKey) : null;
      const lockedUntil = Math.max(
        ipState.lockedUntil,
        emailState?.lockedUntil || 0
      );

      if (lockedUntil > now) {
        const retryAfterSeconds = Math.ceil((lockedUntil - now) / 1000);
        return NextResponse.json(
          {
            allowed: false,
            locked: true,
            retryAfterSeconds,
            error: `Too many failed login attempts. Please wait ${Math.ceil(
              retryAfterSeconds / 60
            )} minute(s) before trying again.`,
          },
          { status: 429 }
        );
      }

      const token = String(body?.challengeToken || "");
      const answer = String(body?.challengeAnswer || "");
      if (!verifySignedChallenge(token, answer)) {
        return NextResponse.json(
          {
            allowed: false,
            challengeFailed: true,
            challenge: createSignedChallenge(),
            error: "Security verification answer is incorrect or expired.",
          },
          { status: 400 }
        );
      }

      return NextResponse.json({ allowed: true });
    }

    if (action === "record_failure") {
      const ipNext = await recordFailureForKey(ipKey);
      const emailNext = emailKey ? await recordFailureForKey(emailKey) : null;
      const lockedUntil = Math.max(
        ipNext.lockedUntil,
        emailNext?.lockedUntil || 0
      );
      const maxFailures = Math.max(ipNext.failures, emailNext?.failures || 0);
      const retryAfterSeconds =
        lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0;

      return NextResponse.json({
        locked: retryAfterSeconds > 0,
        retryAfterSeconds,
        attemptsRemaining: Math.max(0, MAX_ATTEMPTS_TIER_1 - maxFailures),
        challenge: createSignedChallenge(),
      });
    }

    if (action === "record_success") {
      const authHeader = req.headers.get("authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
      }
      const token = authHeader.slice(7);
      const adminAuth = getAdminAuth();
      const adminDb = getAdminFirestore();

      if (!adminAuth || !adminDb) {
        return NextResponse.json(
          { error: "Firebase Admin SDK is not configured." },
          { status: 500 }
        );
      }

      const decoded = await adminAuth.verifyIdToken(token);
      const adminEmail = process.env.ADMIN_EMAIL;
      const isEmailAdmin =
        Boolean(adminEmail) &&
        decoded.email?.toLowerCase() === adminEmail?.toLowerCase();
      const isClaimAdmin = decoded.admin === true;

      let isCollectionAdmin = false;
      if (!isEmailAdmin && !isClaimAdmin) {
        const adminDoc = await adminDb
          .collection("admins")
          .doc(decoded.uid)
          .get();
        isCollectionAdmin = adminDoc.exists;
      }

      if (!isEmailAdmin && !isClaimAdmin && !isCollectionAdmin) {
        await recordFailureForKey(ipKey);
        if (emailKey) await recordFailureForKey(emailKey);
        return NextResponse.json(
          { error: "This account does not have admin privileges." },
          { status: 403 }
        );
      }

      await clearAttemptState(ipKey);
      if (emailKey) await clearAttemptState(emailKey);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Admin login-guard error:", err);
    return NextResponse.json(
      { error: "Security check failed." },
      { status: 500 }
    );
  }
}
