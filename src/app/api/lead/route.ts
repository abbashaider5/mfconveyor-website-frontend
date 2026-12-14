import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";
import { validContact } from "@/lib/quote";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const field = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";
  const name = field(body?.name),
    phone = field(body?.phone).replace(/[\s()-]/g, ""),
    email = field(body?.email);
  if (!validContact(name, phone, email))
    return NextResponse.json(
      { error: "Invalid contact details." },
      { status: 400 },
    );
  const source = body?.source === "Fari" ? "Fari" : "Website";
  const safeCell = (value: string) =>
    /^[=+\-@]/.test(value) ? "'" + value : value;
  const product = safeCell(field(body.product_name).slice(0, 200));
  const requirement = safeCell(field(body.requirement).slice(0, 500));
  const url = process.env.GOOGLE_SHEETS_WEB_APP_URL?.trim();
  if (
    !url ||
    !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)
  ) {
    console.error("Google Sheets webhook not configured");
    return NextResponse.json(
      { error: "Quote service unavailable." },
      { status: 503 },
    );
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(18000),
      body: JSON.stringify({
        name,
        phone,
        email,
        source,
        product,
        product_name: product,
        requirement,
        requirements: requirement,
      }),
    });
    if (!response.ok || (await response.json()).success !== true)
      throw new Error();
  } catch {
    return NextResponse.json(
      { error: "Could not confirm receipt." },
      { status: 502 },
    );
  }
  // Keep the existing admin leads view in sync. Never resend a confirmed sheet row.
  try {
    const { error } = await adminClient()
      .from("leads")
      .insert({
        name,
        phone,
        email,
        requirement: requirement || null,
        product_name: product || null,
      })
      .abortSignal(AbortSignal.timeout(4000));
    if (error) console.warn("Quote saved to Sheets but admin sync failed");
  } catch {
    console.warn("Admin sync unavailable");
  }
  return NextResponse.json({ ok: true });
}
