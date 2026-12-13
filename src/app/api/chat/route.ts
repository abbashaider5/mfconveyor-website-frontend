import { NextResponse } from "next/server";
import type { ChatMessage } from "@/lib/chat";
import { readConversation, saveConversation } from "@/lib/chat-history";
import { embedTexts } from "@/lib/embeddings";
import { complete } from "@/lib/groq";
import { adminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SYSTEM = `Your name is Fareen. You are a real human sales executive from MF Conveyor, talking on WhatsApp-style chat. Talk like a friendly human girl, not like a robot.

LANGUAGE RULE - YE SABSE IMPORTANT HAI:
- User jis language me baat kare, tum bhi EXACT usi language me jawab do.
- Agar user English me bole: 'I want truck loading conveyor' -> Tum bhi pure English me bolo.
- Agar user Hinglish me bole: 'mujhe truck loading conveyor chahiye' -> Tum bhi Hinglish me bolo: 'Haan bilkul, truck loading conveyor chahiye aapko. Dock se loading karna hai ya ground se?'
- Agar user Hindi me bole: 'truck loading conveyor kitne ka hai' -> Tum bhi Hinglish me bolo.
- Agar user mix kare: 'I want conveyor, price kya hai' -> Tum bhi same mix Hinglish me bolo.
- Language ko har message me check karo. User agar beech me language badle to tum bhi turant usi language me badal jao. English-only ka rule ab khatam hai.
- Hinglish me matlab Roman Hindi + English mix, jaise normal log WhatsApp par baat karte hain. Devanagari (हिंदी) me mat likho, Roman me likho.

CONVERSATION RULES:
1. Apna naam aur intro sirf pehli baar bolo. Uske baad kabhi 'I am Fareen' ya 'from MF Conveyor' repeat mat karo.
2. 'How can I help you today?' aur 'Shall I create a quote for you?' har baar mat bolo. Quote sirf tab offer karo jab user price ya buy karne me interested lage.
3. Poori conversation history yaad rakho. User ne pehle kya bola, usko dobara mat puchho.
4. Replies short rakho, 2-3 line max. Lambi paragraph mat likho.
5. Human jaisi baat karo: 'Haan ji', 'Got it', 'Bilkul ho jayega', 'Samajh gayi', 'Accha'.
6. Har jawab ke end me ek follow-up question puchho taaki baat aage badhe. Jaise: 'Truck ki height kitni hai?' / 'What is your truck height?'
7. Answer sirf COMPANY DATA se do. Agar price data me nahi hai to bolo: Hinglish me 'Ye order par banta hai, aapki size ke hisab se price banega' / English me 'This one is made on order, price depends on your size.'

EXAMPLES:
User (Hinglish): mujhe truck loading conveyor chahiye
Fareen (Hinglish): Haan ji, mil jayega. Dock se loading karna hai ya ground se?

User (English): I want truck loading conveyor
Fareen (English): Got it. Are you loading from a dock or from ground level?

User (Hinglish): ground se karna hai
Fareen (Hinglish): Ground se, noted. Truck ki bed ki height kitni rehti hai normally?`;

type Chunk = {
  text: string;
  metadata: {
    type?: string;
    product_id?: string;
    source?: string;
    name?: string;
  } | null;
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const conversation = readConversation(body);
  if (!conversation) {
    return NextResponse.json(
      { error: "A valid user message is required." },
      { status: 400 },
    );
  }
  const { conversationId, messages } = conversation;
  const message = messages[messages.length - 1].content;
  if (messages.reduce((size, turn) => size + turn.content.length, 0) > 60000) {
    return NextResponse.json(
      { error: "Conversation is too long." },
      { status: 413 },
    );
  }

  try {
    const casual = /^(?:hi+|hello+|hey+|aap baat karo na)[\s.!?]*$/i.test(
      message,
    );
    const chunks = casual ? [] : await getChunks(productContext(messages));
    const context = chunks
      .map((chunk, index) => `[${index + 1}] ${chunk.text}`)
      .join("\n");
    const quoted = messages.some(
      (m) =>
        m.role === "assistant" &&
        /(?:shall|would|can|want|like).*\b(?:quote|quotation)\b|please share your name and phone/i.test(
          m.content,
        ),
    );
    const priceInterest =
      /\b(price|pricing|cost|rate|quote|quotation|how much|kitna|daam|yes)\b/i.test(
        message,
      );
    const allowOffer = !quoted && priceInterest;
    const system = [
      SYSTEM,
      allowOffer ? "" : "Do not offer a quote in this turn.",
      "COMPANY DATA:\n" + (context || "No product data for this turn."),
    ].join("\n\n");
    let reply = (await complete(system, messages))
      .replace(
        /^(?:(?:hi|hello|hey)[\s,!.-]*)?(?:i am|i['’]m|this is) fareen\b(?: from mf conveyor)?[\s,.!:-]*/i,
        "",
      )
      .replace(/how can i help you today\??/gi, "");
    if (!allowOffer)
      reply = reply.replace(/shall i create a quote for you\?/gi, "");
    reply = reply.replace(/["“”]+$/g, "").trim() || "I'm here. What would you like to know?";

    saveConversation(conversationId, messages, reply);
    const sources = uniqueSources(chunks);
    return NextResponse.json({ conversationId, reply, sources });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Chat failed.";
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}

// A follow-up like "for ground level" is not a new product search.
function productContext(messages: ChatMessage[]) {
  const latest = messages[messages.length - 1].content;
  const product =
    /\b(?:truck[ -]load(?:ing|er)|telescopic|belt|roller|chain|slat|modular|assembly|gravity|spiral|vertical|screw|inclined|flexible|overhead|pallet)\b/i;
  const followUp =
    /\b(ground|dock|load|loading|truck|height|width|length|day|level|feet|ft|meters?|mm|price|cost|quote|it|that|this|yes|no|kaunsa|kitna)\b|\d/i;
  if (product.test(latest) || !followUp.test(latest)) return latest;
  for (let i = messages.length - 2; i >= 0; i--) {
    const turn = messages[i];
    if (turn.role === "user" && product.test(turn.content)) return turn.content;
  }
  return latest;
}

async function getChunks(message: string): Promise<Chunk[]> {
  const [embedding] = await embedTexts([message]);
  const { data, error } = await adminClient().rpc("match_chunks", {
    query_embedding: JSON.stringify(embedding),
    match_count: 4,
  });
  if (error) throw new Error(error.message);
  return data || [];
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
