"use client";

import { FormEvent, useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  price: string;
  specs: string;
  description: string;
  features: string[];
  applications: string[];
  url: string;
  image: string;
};

type Lead = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  requirement: string | null;
  product_name: string | null;
  created_at: string;
};

const blank: Product = {
  id: "",
  name: "",
  category: "Belt Conveyors",
  price: "On Quote",
  specs: "",
  description: "",
  features: [],
  applications: [],
  url: "",
  image: "",
};

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selected, setSelected] = useState<Product>(blank);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const [productRes, leadRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/leads"),
    ]);
    const productBody = await productRes.json();
    const leadBody = await leadRes.json();
    if (!productRes.ok) throw new Error(productBody.error || "Could not load products.");
    if (!leadRes.ok) throw new Error(leadBody.error || "Could not load leads.");
    setProducts(productBody.products);
    setLeads(leadBody.leads);
  }

  useEffect(() => {
    load().catch((error) => setMessage(error.message));
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage("Saving...");
    const response = await fetch("/api/admin/products", {
      method: adding ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...selected,
        features: textList(selected.features),
        applications: textList(selected.applications),
      }),
    });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.error || "Save failed.");
      return;
    }
    setAdding(false);
    setSelected(blank);
    await load();
    setMessage("Saved. Product and embedding updated.");
  }

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 80px", color: "#0a1a2f" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Catalogue admin</h1>
      <p style={{ marginBottom: 20 }}>{message || `${products.length} products · ${leads.length} leads`}</p>
      <button
        type="button"
        onClick={() => {
          setAdding(true);
          setSelected(blank);
        }}
        style={buttonStyle}
      >
        Add product
      </button>
      {(adding || selected.id) && (
        <form onSubmit={save} style={{ display: "grid", gap: 10, margin: "18px 0", maxWidth: 720 }}>
          <input placeholder="Name" required value={selected.name} onChange={(event) => setSelected({ ...selected, name: event.target.value })} style={field} />
          <input placeholder="Id" value={selected.id} onChange={(event) => setSelected({ ...selected, id: event.target.value })} style={field} />
          <input placeholder="Category" value={selected.category} onChange={(event) => setSelected({ ...selected, category: event.target.value })} style={field} />
          <input placeholder="Price" value={selected.price} onChange={(event) => setSelected({ ...selected, price: event.target.value })} style={field} />
          <textarea placeholder="Specs" value={selected.specs} onChange={(event) => setSelected({ ...selected, specs: event.target.value })} style={area} />
          <textarea placeholder="Description" value={selected.description} onChange={(event) => setSelected({ ...selected, description: event.target.value })} style={area} />
          <button type="submit" style={buttonStyle}>Save</button>
        </form>
      )}
      <div style={{ overflow: "auto", marginTop: 18 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>Product</th>
              <th style={cell}>Category</th>
              <th style={cell}>Price</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td style={cell}>
                  <button type="button" onClick={() => { setAdding(false); setSelected(product); }} style={{ background: "none", border: 0, color: "#0a1a2f", cursor: "pointer", fontWeight: 700 }}>
                    {product.name}
                  </button>
                </td>
                <td style={cell}>{product.category}</td>
                <td style={cell}>{product.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 style={{ marginTop: 36 }}>Leads</h2>
      <div style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>Name</th>
              <th style={cell}>Phone</th>
              <th style={cell}>Email</th>
              <th style={cell}>Requirement</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td style={cell}>{lead.name}</td>
                <td style={cell}>{lead.phone}</td>
                <td style={cell}>{lead.email}</td>
                <td style={cell}>{lead.requirement}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function textList(value: string[] | string) {
  if (Array.isArray(value)) return value;
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const field = { border: "1px solid #d5d8e0", borderRadius: 8, padding: "10px 12px" };
const area = { ...field, minHeight: 90 };
const cell = { borderBottom: "1px solid #e6e8ee", padding: "10px 8px", textAlign: "left" as const };
const buttonStyle = { background: "#fbb401", color: "#0a1a2f", border: 0, borderRadius: 999, padding: "10px 16px", fontWeight: 700, cursor: "pointer" };
