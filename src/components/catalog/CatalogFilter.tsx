// Catalog list with filters. Filters are kept in the URL (?q=&type=&product=&contains=),
// so a filtered view can be shared or bookmarked. Rendered on the server first, so the full
// list is there without JavaScript.
import { useEffect, useMemo, useState } from "react";

export interface CatalogRow {
  id: string;
  title: string;
  description: string;
  type: string;
  typeLabel: string;
  products: string[];
  contains: string[];
  updated: string;
  updatedLabel: string;
  tested: boolean;
  draft: boolean;
}

interface Option {
  id: string;
  label: string;
}

interface Props {
  items: CatalogRow[];
  types: Option[];
  products: Option[];
  contents: Option[];
}

interface Filters {
  q: string;
  type: string;
  product: string;
  contains: string[];
}

const EMPTY: Filters = { q: "", type: "", product: "", contains: [] };

function fromUrl(): Filters {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get("q") ?? "",
    type: p.get("type") ?? "",
    product: p.get("product") ?? "",
    contains: (p.get("contains") ?? "").split(",").filter(Boolean),
  };
}

function toUrl(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.type) p.set("type", f.type);
  if (f.product) p.set("product", f.product);
  if (f.contains.length) p.set("contains", f.contains.join(","));
  const qs = p.toString().replace(/%2C/g, ",");
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

export default function CatalogFilter({ items, types, products, contents }: Props) {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFilters(fromUrl());
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) toUrl(filters);
  }, [filters, ready]);

  const shown = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (!q || `${i.title} ${i.description}`.toLowerCase().includes(q)) &&
        (!filters.type || i.type === filters.type) &&
        (!filters.product || i.products.includes(filters.product)) &&
        filters.contains.every((c) => i.contains.includes(c)),
    );
  }, [items, filters]);

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const toggle = (id: string) =>
    set({
      contains: filters.contains.includes(id)
        ? filters.contains.filter((c) => c !== id)
        : [...filters.contains, id],
    });
  const active = filters.q || filters.type || filters.product || filters.contains.length > 0;
  const label = Object.fromEntries([...products, ...contents].map((o) => [o.id, o.label]));

  const select = "border-rule bg-raised text-ink w-full rounded-md border px-3 py-2 text-[0.95rem]";

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <form
        role="search"
        aria-label="Filter the catalog"
        onSubmit={(e) => e.preventDefault()}
        className="space-y-5"
      >
        <div>
          <label htmlFor="catalog-q" className="text-ink block text-sm font-medium">
            Search
          </label>
          <input
            id="catalog-q"
            type="search"
            value={filters.q}
            onChange={(e) => set({ q: e.target.value })}
            className={`${select} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="catalog-type" className="text-ink block text-sm font-medium">
            Type
          </label>
          <select
            id="catalog-type"
            value={filters.type}
            onChange={(e) => set({ type: e.target.value })}
            className={`${select} mt-1.5`}
          >
            <option value="">Any type</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="catalog-product" className="text-ink block text-sm font-medium">
            Product
          </label>
          <select
            id="catalog-product"
            value={filters.product}
            onChange={(e) => set({ product: e.target.value })}
            className={`${select} mt-1.5`}
          >
            <option value="">Any product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="text-ink text-sm font-medium">Contains</legend>
          <div className="mt-1.5 space-y-1">
            {contents.map((c) => (
              <label key={c.id} className="text-ink flex items-center gap-2 text-[0.95rem]">
                <input
                  type="checkbox"
                  checked={filters.contains.includes(c.id)}
                  onChange={() => toggle(c.id)}
                  className="accent-[var(--link)]"
                />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
        {active && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY)}
            className="text-link text-sm underline underline-offset-2"
          >
            Clear filters
          </button>
        )}
      </form>

      <div>
        <p className="text-muted text-sm" aria-live="polite">
          {shown.length} of {items.length} {items.length === 1 ? "item" : "items"}
        </p>
        {shown.length === 0 ? (
          <p className="text-muted border-rule mt-3 border-t py-8">
            Nothing matches these filters.
          </p>
        ) : (
          <ul className="border-rule mt-3 border-t">
            {shown.map((i) => (
              <li key={i.id} className="border-rule border-b py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2 className="text-ink text-lg font-semibold">
                    <a href={`/catalog/${i.id}/`} className="text-ink no-underline hover:underline">
                      {i.title}
                    </a>
                  </h2>
                  <span className="text-muted text-sm">
                    Updated <time dateTime={i.updated}>{i.updatedLabel}</time>
                  </span>
                </div>
                <p className="text-muted mt-1 max-w-[65ch]">{i.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <Tag>{i.typeLabel}</Tag>
                  {i.products.map((p) => (
                    <Tag key={p}>{label[p] ?? p}</Tag>
                  ))}
                  {i.contains.map((c) => (
                    <Tag key={c}>{label[c] ?? c}</Tag>
                  ))}
                  {i.tested ? (
                    <Tag tone="added">Tested</Tag>
                  ) : (
                    <Tag tone="change">Not yet tested</Tag>
                  )}
                  {i.draft && <Tag tone="warn">Draft, not published</Tag>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Tag({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "added" | "change" | "warn";
}) {
  const tones = {
    added: "text-added border-added/40",
    change: "text-ink border-change bg-change/15",
    warn: "text-warn border-warn/40",
  };
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-1.5 py-px text-[0.8rem] leading-5 font-medium whitespace-nowrap ${tone ? tones[tone] : "text-muted border-rule"}`}
    >
      {children}
    </span>
  );
}
