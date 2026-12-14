"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { ChatActionLink } from "@/lib/chatbot-knowledge";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: ChatActionLink[];
  suggestions?: string[];
}

const INITIAL_SUGGESTIONS = [
  "Pricing & what's included?",
  "Which template is best?",
  "How do QR cards & voice notes work?",
  "Write a romantic note for me",
];

function formatMessageLine(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#3D101A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm **LoveLink AI**. Ask me anything about pricing (starts at ₹49), our 5 templates, voice notes, QR cards — or ask me to write a romantic note for your partner!",
      suggestions: INITIAL_SUGGESTIONS,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919511779317";
  const whatsappHref = `https://wa.me/${number}?text=${encodeURIComponent(
    "Hi LoveLink! I need help creating a surprise website for my partner ❤️"
  )}`;

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 200);
      return () => clearTimeout(t);
    }
  }, [open]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        links?: ChatActionLink[];
        suggestions?: string[];
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "I couldn't process that right now. You can also reach us directly on WhatsApp!",
          links: data.links,
          suggestions: data.suggestions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: "assistant",
          content:
            "Network hiccup! Please try again in a moment, or tap WhatsApp above to chat with our team.",
          suggestions: INITIAL_SUGGESTIONS.slice(0, 2),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            role="dialog"
            aria-label="LoveLink AI Assistant"
            className="fixed bottom-20 right-4 z-50 flex max-h-[76vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#E5D7C6] bg-[#FAF6F0] shadow-2xl shadow-[#3D101A]/20 sm:bottom-24 sm:right-5 sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#4E1818] px-4 py-3.5 text-[#FAF6F0]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-amber-200">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-serif text-sm font-bold leading-tight">
                    LoveLink AI Assistant
                  </p>
                  <p className="text-[11px] text-rose-100/80">
                    Instant answers • Templates, ₹49 pricing &amp; notes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat with human support on WhatsApp"
                  className="inline-flex items-center gap-1 rounded-full bg-[#25D366] px-2.5 py-1 text-[11px] font-semibold text-white transition-transform hover:scale-105"
                >
                  <MessageCircle className="h-3 w-3 fill-white" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI chat"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-rose-100 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-sm"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-md bg-[#4E1818] text-[#FAF6F0]"
                        : "rounded-bl-md border border-[#E5D7C6] bg-white text-[#2A1118] shadow-sm"
                    }`}
                  >
                    <div className="space-y-1.5 whitespace-pre-line text-[13px]">
                      {msg.role === "assistant"
                        ? msg.content
                            .split("\n")
                            .map((line, i) => (
                              <div key={i}>{formatMessageLine(line)}</div>
                            ))
                        : msg.content}
                    </div>

                    {msg.links && msg.links.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 pt-1">
                        {msg.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#4E1818]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4E1818] transition-colors hover:bg-[#4E1818] hover:text-white"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === "assistant" &&
                    msg.suggestions &&
                    msg.suggestions.length > 0 &&
                    msg.id === messages[messages.length - 1]?.id && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void sendMessage(suggestion)}
                            className="rounded-full border border-[#DECFC0] bg-[#F5EFE6] px-2.5 py-1 text-[11px] font-medium text-[#4E1818] transition-colors hover:border-[#4E1818]/40 hover:bg-white"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#E5D7C6] bg-white px-3.5 py-2.5 text-xs text-[#7D4E57] shadow-sm">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4E1818]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4E1818] [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4E1818] [animation-delay:240ms]" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[#E5D7C6] bg-white px-3 py-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about pricing, templates, notes..."
                className="flex-1 bg-transparent px-2 py-1 text-[13px] text-[#2A1118] placeholder:text-[#9A727B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4E1818] text-white transition-transform hover:scale-105 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Need Help? Trigger */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close LoveLink AI chat" : "Open LoveLink AI Assistant"}
        aria-expanded={open}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#4E1818] px-4 py-3 text-sm font-semibold text-[#FAF6F0] shadow-xl shadow-[#3D101A]/30 ring-4 ring-white/85"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <Sparkles className="h-5 w-5 text-amber-200" />
        )}
        <span className="hidden sm:inline">
          {open ? "Close" : "Need Help?"}
        </span>
      </motion.button>
    </>
  );
}
