import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = clean(body?.name, 120);
  const phone = clean(body?.phone, 40);
  const email = clean(body?.email, 160);
  const requirement = clean(body?.requirement, 2000);
  const productName = clean(body?.product_name, 200);

  if (name.length < 2 || phone.length < 8) {
    return NextResponse.json(
      { error: "Name and a valid phone number are required." },
      { status: 400 },
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email looks invalid." }, { status: 400 });
  }

  const { error } = await adminClient().from("leads").insert({
    name,
    phone,
    email: email || null,
    requirement: requirement || null,
    product_name: productName || null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

function clean(value: unknown, max: number) {
  return String(value || "").trim().slice(0, max);
}
