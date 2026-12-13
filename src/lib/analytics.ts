"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...(params || {}) });
    }
  } catch {
    // ignore analytics errors
  }
}
