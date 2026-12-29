import "server-only";

import { getDb } from "./db";
import { MAX_PRODUCTS, normalizeProductName } from "./product-watch";

export type ProductWatchRecord = {
  id: number;
  name: string;
  createdAt: number;
};

export function listProductWatch(): ProductWatchRecord[] {
  const rows = getDb()
    .prepare("SELECT id, name, created_at FROM product_watch ORDER BY name COLLATE NOCASE")
    .all() as { id: number; name: string; created_at: number }[];
  return rows.map((row) => ({ id: row.id, name: row.name, createdAt: row.created_at }));
}

export function addProductWatch(raw: string): ProductWatchRecord {
  const name = normalizeProductName(raw);
  if (name.length < 2) throw new Error("Product name is too short.");
  const db = getDb();
  const count = (db.prepare("SELECT COUNT(*) AS n FROM product_watch").get() as { n: number }).n;
  if (count >= MAX_PRODUCTS) throw new Error(`Product watch holds ${MAX_PRODUCTS} names.`);
  const existing = db
    .prepare("SELECT id, name, created_at FROM product_watch WHERE name = ? COLLATE NOCASE")
    .get(name) as { id: number; name: string; created_at: number } | undefined;
  if (existing) return { id: existing.id, name: existing.name, createdAt: existing.created_at };
  const createdAt = Date.now();
  const result = db.prepare("INSERT INTO product_watch (name, created_at) VALUES (?, ?)").run(name, createdAt);
  return { id: Number(result.lastInsertRowid), name, createdAt };
}

export function deleteProductWatch(id: number) {
  getDb().prepare("DELETE FROM product_watch WHERE id = ?").run(id);
}
