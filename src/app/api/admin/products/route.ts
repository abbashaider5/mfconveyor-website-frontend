import { NextResponse } from "next/server";
import { embedTexts, productFacts } from "@/lib/embeddings";
import { adminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type ProductInput = {
  id?: string;
  name?: string;
  category?: string;
  price?: string;
  specs?: string;
  description?: string;
  features?: string[];
  applications?: string[];
  url?: string;
  image?: string;
};

export async function GET() {
  const { data, error } = await adminClient()
    .from("products")
    .select("id,name,category,price,specs,description,features,applications,url,image")
    .order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data || [] });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as ProductInput | null;
  const product = normalize(body);
  if (!product) {
    return NextResponse.json({ error: "Name and id are required." }, { status: 400 });
  }
  const supabase = adminClient();
  const { error } = await supabase.from("products").upsert(product);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const refreshed = await replaceChunks(product);
  if (refreshed) return NextResponse.json({ error: refreshed }, { status: 500 });
  return NextResponse.json({ ok: true, product });
}

export async function PATCH(request: Request) {
  return POST(request);
}

function normalize(body: ProductInput | null) {
  const name = String(body?.name || "").trim();
  const id = String(body?.id || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!name || !id) return null;
  return {
    id,
    name,
    category: String(body?.category || "Conveyor").trim(),
    price: String(body?.price || "On Quote").trim() || "On Quote",
    specs: String(body?.specs || "").trim(),
    description: String(body?.description || "").trim(),
    features: Array.isArray(body?.features) ? body.features.map(String) : [],
    applications: Array.isArray(body?.applications) ? body.applications.map(String) : [],
    url: String(body?.url || `/products/${id}`).trim(),
    image: String(body?.image || "").trim(),
    updated_at: new Date().toISOString(),
  };
}

async function replaceChunks(product: NonNullable<ReturnType<typeof normalize>>) {
  const texts = productFacts(product);
  const embeddings = await embedTexts(texts);
  const supabase = adminClient();
  const { error: removed } = await supabase
    .from("rag_chunks")
    .delete()
    .eq("metadata->>product_id", product.id);
  if (removed) return removed.message;
  const rows = texts.map((text, index) => ({
    text,
    metadata: {
      type: "product",
      product_id: product.id,
      name: product.name,
      category: product.category,
      source: product.url,
    },
    embedding: JSON.stringify(embeddings[index]),
  }));
  const { error } = await supabase.from("rag_chunks").insert(rows);
  return error?.message || "";
}
