import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const { data, error } = await adminClient()
    .from("leads")
    .select("id,name,phone,email,requirement,product_name,created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ leads: data || [] });
}
