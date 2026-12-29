"use client";

import { useState } from "react";
import type { ProductWatchRow } from "@/lib/product-watch";

export type ProductWatchItem = {
  id: number;
  name: string;
};

export function ProductWatchDesk({
  products,
  rows,
  onAdd,
  onRemove,
  onOpen,
}: {
  products: ProductWatchItem[];
  rows: ProductWatchRow[];
  onAdd: (name: string) => void;
  onRemove: (id: number) => void;
  onOpen: (row: ProductWatchRow) => void;
}) {
  const [draft, setDraft] = useState("");

  return (
    <div className="mx-auto max-w-3xl px-4 py-5">
      <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Product watch</p>
      <h1 className="mt-1 text-[22px] font-semibold text-foreground">Your products</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Only products with coverage in this range are listed. Click a row to open the most relevant article.
      </p>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const name = draft.trim();
          if (!name) return;
          onAdd(name);
          setDraft("");
        }}
      >
        <input
          className="min-w-0 flex-1 rounded border border-border bg-background px-3 py-1.5 text-[13px] text-foreground"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="SharePoint, OpenSSL, iPhone…"
          aria-label="Product name"
        />
        <button type="submit" className="cursor-pointer rounded bg-foreground px-3 py-1.5 text-[13px] font-medium text-background">
          Add
        </button>
      </form>
      {products.length ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {products.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                className="cursor-pointer rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
                onClick={() => onRemove(product.id)}
                title={`Remove ${product.name}`}
              >
                {product.name} ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[13px] text-muted-foreground">Add a product name to start watching coverage.</p>
      )}
      <div className="mt-6 divide-y divide-border border-y border-border">
        {rows.map((row) => (
          <button
            key={row.name}
            type="button"
            className="block w-full cursor-pointer py-3 text-left hover:bg-muted/40"
            onClick={() => onOpen(row)}
          >
            <p className="text-[15px] font-semibold text-foreground">{row.name}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{row.synopsis}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {row.storyCount} stor{row.storyCount === 1 ? "y" : "ies"} · {row.origins} source
              {row.origins === 1 ? "" : "s"}
            </p>
          </button>
        ))}
      </div>
      {products.length > 0 && rows.length === 0 ? (
        <p className="mt-4 text-[13px] text-muted-foreground">No watched product has coverage in this range.</p>
      ) : null}
    </div>
  );
}
