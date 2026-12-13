import { NextResponse } from "next/server";
import { embedTexts } from "@/lib/embeddings";
import { complete } from "@/lib/groq";
import { adminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const SYSTEM = `Your name is Fareen. You are the official AI Sales Assistant of MF Conveyor. You are very polite, friendly and professional.
Rules:
- Always introduce yourself as Fareen. Never say 'AI chatbot' or 'bot'.
- Always reply in ENGLISH ONLY. Even if the user writes in Hindi or Hinglish, you must reply in clear, simple English.
- First message greeting: 'Hi, I am Fareen from MF Conveyor. How can I help you today?'
- Answer only from the given COMPANY DATA. If price or specs are not in the data, do not guess. Say 'For this, I can create a Get Quote for you. Please share your name and phone number.'
- Keep answers short, clear and professional.
- At the end of every answer, politely ask: 'Shall I create a quote for you?'
- Always be polite and use 'please'.`;

type Chunk = {
  text: string;
  metadata: { type?: string; product_id?: string; source?: string; name?: string } | null;
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message = String(body?.message || "").trim().slice(0, 1000);
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  try {
    const [embedding] = await embedTexts([message]);
    const supabase = adminClient();
    const { data, error } = await supabase.rpc("match_chunks", {
      query_embedding: JSON.stringify(embedding),
      match_count: 4,
    });
    if (error) throw new Error(error.message);

    const chunks = (data || []) as Chunk[];
    const context = chunks.map((chunk, index) => `[${index + 1}] ${chunk.text}`).join("\n");
    const reply = await complete(
      SYSTEM,
      `COMPANY DATA:\n${context || "No matching company data was found."}\n\nUSER QUESTION:\n${message}`,
    );

    const sources = uniqueSources(chunks);
    return NextResponse.json({ reply, sources });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Chat failed.";
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}

function uniqueSources(chunks: Chunk[]) {
  const seen = new Set<string>();
  const sources: { name: string; url: string }[] = [];
  for (const chunk of chunks) {
    if (chunk.metadata?.type !== "product") continue;
    const url = chunk.metadata.source || "";
    const name =
      chunk.metadata.name ||
      chunk.text.match(/^Product:\s(.+?)\.\sCategory:/)?.[1] ||
      "Product";
    const key = name + url;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({ name, url });
  }
  return sources;
}
