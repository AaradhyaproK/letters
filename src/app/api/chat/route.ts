import { NextRequest, NextResponse } from "next/server";
import {
  getInbuiltAiReply,
  LOVELINK_SYSTEM_PROMPT,
} from "@/lib/chatbot-knowledge";

interface HistoryItem {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      history?: HistoryItem[];
    };
    const message = (body.message || "").trim().slice(0, 1000);
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const inbuilt = getInbuiltAiReply(message);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const contents = [
          ...history.map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: String(item.content || "").slice(0, 1000) }],
          })),
          { role: "user", parts: [{ text: message }] },
        ];

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              system_instruction: {
                parts: [{ text: LOVELINK_SYSTEM_PROMPT }],
              },
              contents,
              generationConfig: {
                temperature: 0.65,
                maxOutputTokens: 350,
              },
            }),
          }
        );

        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: {
              content?: { parts?: { text?: string }[] };
            }[];
          };
          const aiText =
            data.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || "")
              .join("")
              .trim() || "";

          if (aiText) {
            return NextResponse.json({
              reply: aiText,
              links: inbuilt.links,
              suggestions: inbuilt.suggestions,
              mode: "gemini",
            });
          }
        }
      } catch {
        // Fall back to inbuilt AI knowledge engine
      }
    }

    return NextResponse.json({
      reply: inbuilt.reply,
      links: inbuilt.links,
      suggestions: inbuilt.suggestions,
      mode: "inbuilt",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process chat message." },
      { status: 500 }
    );
  }
}
