// app/menu/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import AdminNav from "../admin/AdminNav";

type Product = {
  id: string;
  name: string;
  category: string | null;
  base_price: number | null;
  description?: string | null;
  image_url?: string | null;
  is_active: boolean;
};

// Try to infer order form product_type from category text
function inferProductType(product: Product): string {
  const c = (product.category || "").toLowerCase();

  if (c.includes("bouqcake")) return "bouqcake";
  if (c.includes("cupcake")) return "cupcakes";
  if (c.includes("cookie")) return "cookies";
  if (c.includes("dessert")) return "dessert-table";
  if (c.includes("class") || c.includes("workshop")) return "class";
  if (c.includes("cake")) return "cake";

  return "other";
}

export default function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("category", { ascending: true })
        .order("name", { ascending: true });

      if (error) {
        console.error("Error loading menu products:", error);
        setErrorMsg("We could not load the menu. Please try again.");
        setProducts([]);
        setSelected(null);
      } else {
        const list = (data as Product[]) || [];
        setProducts(list);
        setSelected(list[0] ?? null);
      }

      setLoading(false);
    };

    loadProducts();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#150c10] to-black text-gray-100">
      <AdminNav />

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-10">
        {/* Header */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/80 mb-1">
              Baked with Grace
            </p>
            <h1 className="text-3xl font-semibold mb-1">Menu</h1>
            <p className="text-xs md:text-sm text-gray-300 max-w-xl">
              A peek at signature bouqcakes, cakes, cupcakes, and sweets available
              to customize for your celebration.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 md:justify-end">
            <Link
              href="/order"
              className="inline-flex items-center gap-1 rounded-full border border-pink-100/60 bg-black/40 px-4 py-2 text-xs md:text-sm text-pink-100 hover:bg-pink-100/10 transition-colors"
            >
              Start an order
            </Link>
          </div>
        </header>

        {/* Error */}
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-400/60 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)] items-start">
          {/* LEFT: product list */}
          <section className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4 md:p-5">
            <h2 className="text-sm font-semibold text-pink-100 mb-3">
              Available items
            </h2>

            {loading ? (
              <p className="text-xs text-gray-300 py-4">Loading menu…</p>
            ) : products.length === 0 ? (
              <p className="text-xs text-gray-300 py-4">
                No active products yet. Once you mark items active in your admin
                panel, they will show here.
              </p>
            ) : (
              <ul className="space-y-2 max-h-[480px] overflow-auto pr-1">
                {products.map((p) => {
                  const isActive = selected?.id === p.id;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className={[
                          "w-full text-left rounded-xl px-3 py-3 md:px-4 md:py-3 flex items-center justify-between gap-3 transition-colors border",
                          isActive
                            ? "bg-pink-200 text-black border-pink-200"
                            : "bg-black/40 text-gray-100 border-pink-100/20 hover:bg-pink-100/10",
                        ].join(" ")}
                      >
                        <div className="min-w-0">
                          <p
                            className={[
                              "text-sm font-semibold truncate",
                              isActive ? "text-black" : "text-pink-100",
                            ].join(" ")}
                          >
                            {p.name}
                          </p>
                          <p
                            className={[
                              "text-[11px] truncate",
                              isActive ? "text-black/70" : "text-gray-400",
                            ].join(" ")}
                          >
                            {p.category || "Uncategorized"}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p
                            className={[
                              "text-xs font-semibold",
                              isActive ? "text-black" : "text-gray-100",
                            ].join(" ")}
                          >
                            {p.base_price !== null
                              ? `$${p.base_price.toFixed(2)}+`
                              : "Custom"}
                          </p>
                          <p
                            className={[
                              "text-[10px]",
                              isActive ? "text-black/70" : "text-gray-500",
                            ].join(" ")}
                          >
                            View details
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* RIGHT: preview pane */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-pink-100/20 bg-black/50 backdrop-blur-sm p-4 md:p-5">
              <p className="text-[11px] uppercase tracking-[0.25em] text-pink-200/80 mb-2">
                Selection preview
              </p>

              {loading ? (
                <p className="text-xs text-gray-300">Loading…</p>
              ) : !selected ? (
                <p className="text-xs text-gray-300">
                  Choose an item from the menu list to see details here.
                </p>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-pink-50 mb-1">
                    {selected.name}
                  </h2>
                  <p className="text-[11px] text-gray-400 mb-3">
                    {selected.category || "Uncategorized item"}
                  </p>

                  {/* Image if available */}
                  {selected.image_url && (
                    <div className="mb-3 rounded-xl overflow-hidden border border-pink-100/20 bg-black/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selected.image_url}
                        alt={selected.name}
                        className="w-full h-40 object-cover"
                      />
                    </div>
                  )}

                  {/* Price */}
                  <p className="text-sm font-semibold text-pink-100 mb-1">
                    {selected.base_price !== null
                      ? `$${selected.base_price.toFixed(2)}+`
                      : "Custom pricing"}
                  </p>

                  {/* Description */}
                  <p className="text-xs text-gray-200 mb-3 whitespace-pre-wrap">
                    {selected.description ||
                      "This item can be customized with your flavors, colors, and floral style. Share what you are dreaming of when you submit your inquiry."}
                  </p>

                  {/* CTA wired with product_name and product_type */}
                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      href={`/order?product_name=${encodeURIComponent(
                        selected.name
                      )}&product_type=${encodeURIComponent(
                        inferProductType(selected)
                      )}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-pink-200 text-black px-5 py-2 text-xs font-semibold shadow-md shadow-pink-500/30 hover:bg-pink-100 transition-colors"
                    >
                      Start an inquiry about this item
                    </Link>
                    <p className="text-[10px] text-gray-400">
                      The item name and dessert type will be filled in for you on
                      the inquiry form.
                    </p>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

