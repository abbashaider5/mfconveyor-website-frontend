const REQUESTED = "llama-3.3-70b-versatile";
const AVAILABLE = "openai/gpt-oss-120b";

export async function complete(system: string, user: string) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is missing.");
  const preferred = process.env.GROQ_MODEL || REQUESTED;
  const first = await call(key, preferred, system, user);
  if (first.ok) return first.text;
  if (preferred !== AVAILABLE && first.status === 404) {
    const second = await call(key, AVAILABLE, system, user);
    if (second.ok) return second.text;
    throw new Error(second.error);
  }
  throw new Error(first.error);
}

async function call(key: string, model: string, system: string, user: string) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 900,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const body = await response.json();
  if (!response.ok) {
    return {
      ok: false as const,
      status: response.status,
      error: body?.error?.message || "Groq request failed.",
      text: "",
    };
  }
  return {
    ok: true as const,
    status: 200,
    error: "",
    text: body.choices?.[0]?.message?.content?.trim() || "",
  };
}
