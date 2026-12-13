const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
loadEnv(path.join(root, ".env.local"));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: "Bearer " + key,
  "Content-Type": "application/json",
};

async function main() {
  const products = JSON.parse(fs.readFileSync(path.join(root, "data", "products.json"), "utf8"));
  const chunks = fs
    .readFileSync(path.join(root, "data", "rag_chunks.jsonl"), "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line));

  console.log("Clearing products and rag_chunks...");
  await rest("DELETE", "/products?id=not.is.null");
  await rest("DELETE", "/rag_chunks?id=not.is.null");

  for (let i = 0; i < products.length; i += 10) {
    const batch = products.slice(i, i + 10);
    await rest("POST", "/products", batch);
    console.log(`Products ${Math.min(i + 10, products.length)}/${products.length}`);
  }

  for (let i = 0; i < chunks.length; i += 10) {
    const batch = chunks.slice(i, i + 10);
    const embeddings = await embed(batch.map((row) => row.text));
    const rows = batch.map((row, index) => ({
      text: row.text,
      metadata: row.metadata || {},
      embedding: JSON.stringify(embeddings[index]),
    }));
    await rest("POST", "/rag_chunks", rows);
    console.log(`Chunks ${Math.min(i + 10, chunks.length)}/${chunks.length}`);
  }

  const productCount = await count("products");
  const chunkCount = await count("rag_chunks");
  console.log(`Uploaded products: ${productCount}`);
  console.log(`Uploaded chunks: ${chunkCount}`);
}

async function embed(input) {
  return embedLocal(input);
}

let localExtractor;

async function embedLocal(input) {
  if (!localExtractor) {
    console.log("Loading local embedding model (768).");
    const { pipeline, env } = await import("@huggingface/transformers");
    env.localModelPath = path.join(root, "models");
    env.allowLocalModels = true;
    env.allowRemoteModels = false;
    localExtractor = await pipeline("feature-extraction", "Xenova/jina-embeddings-v2-base-en", {
      dtype: "q8",
    });
  }
  const output = await localExtractor(input, { pooling: "mean", normalize: true });
  const rows = output.tolist();
  if (!rows[0] || rows[0].length !== 768) {
    throw new Error("Local embedding did not return 768 dimensions.");
  }
  return rows;
}

async function rest(method, pathname, body) {
  const response = await fetch(url + "/rest/v1" + pathname, {
    method,
    headers: {
      ...headers,
      Prefer: method === "POST" ? "return=minimal" : "return=minimal",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(method + " " + pathname + " failed: " + text);
  }
}

async function count(table) {
  const response = await fetch(url + "/rest/v1/" + table + "?select=id", {
    headers: { ...headers, Prefer: "count=exact", Range: "0-0" },
  });
  const range = response.headers.get("content-range") || "";
  const total = range.split("/")[1];
  return Number(total || 0);
}

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    process.env[match[1]] = match[2].trim();
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
