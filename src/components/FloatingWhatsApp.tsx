"use client";

import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export function FloatingWhatsApp() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";
  const text = encodeURIComponent(
    "Hi LoveLink! I need help creating a surprise website for my partner ❤️"
  );
  const href = `https://wa.me/${number}?text=${text}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with LoveLink support on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-emerald-600/30 ring-4 ring-white/80"
    >
      <MessageCircle className="h-5 w-5 fill-white" />
      <span className="hidden sm:inline">Need Help?</span>
    </motion.a>
  );
}
