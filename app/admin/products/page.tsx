// app/admin/products/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import AdminNav from "../AdminNav";

type Product = {
  id: string;
  name: string;
  category: string | null;
  base_price: number | null;
  is_active: boolean;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Error loading products:", error);
        setErrorMsg("We couldn’t load products. Please try again.");
        setProducts([]);
      } else {
        setProducts((data as Product[]) || []);
      }

      setLoading(false);
    };

    loadProducts();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#1a0f14] to-black text-gray-100">
      <AdminNav />

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/70 mb-1">
              Products
            </p>
            <h1 className="text-3xl font-semibold mb-1">All products</h1>
            <p className="text-xs text-gray-400">
              Manage items that appear on your ordering menu.
            </p>
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1 rounded-full bg-pink-200 text-black px-5 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 hover:bg-pink-100 transition-colors"
          >
            + Add Product
          </Link>
        </header>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-400/60 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="text-center py-16 border border-pink-100/15 rounded-2xl bg-black/30">
            <p className="text-gray-300 text-sm">Loading products…</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 border border-pink-100/15 rounded-2xl bg-black/30">
            <p className="text-gray-300 text-sm">No products yet.</p>
            <Link
              href="/admin/products/new"
              className="mt-3 inline-block text-pink-200 hover:text-pink-100 text-sm underline"
            >
              Create your first one
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-pink-100/15 bg-black/20 backdrop-blur-sm">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-black/30 text-gray-300">
                <tr className="border-b border-pink-100/10">
                  <th className="py-3 px-4 text-left font-medium">Name</th>
                  <th className="py-3 px-4 text-left font-medium">Category</th>
                  <th className="py-3 px-4 text-center font-medium">Price</th>
                  <th className="py-3 px-4 text-center font-medium">Status</th>
                  <th className="py-3 px-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-pink-100/10 hover:bg-black/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-pink-100">
                      {p.name}
                    </td>
                    <td className="py-3 px-4 text-gray-300">
                      {p.category || "--"}
                    </td>
                    <td className="py-3 px-4 text-center text-gray-300">
                      {p.base_price !== null
                        ? `$${p.base_price.toFixed(2)}`
                        : "--"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {p.is_active ? (
                        <span className="text-emerald-300 text-xs font-semibold">
                          Active
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs font-semibold">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="text-pink-200 text-xs hover:text-pink-100 underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
