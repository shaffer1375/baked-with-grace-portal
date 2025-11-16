'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type Product = {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  category: string | null;
  base_price: number | null;
  is_active: boolean | null;
  image_url: string | null;
  created_at?: string | null;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('products')
      .select(
        'id, name, slug, description, category, base_price, is_active, image_url, created_at'
      )
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      console.error('Error loading products:', error);
      setErrorMsg('Could not load products.');
      setProducts([]);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function toggleActive(product: Product) {
    const newValue = !product.is_active;
    setTogglingId(product.id);
    setErrorMsg(null);

    const { error } = await supabase
      .from('products')
      .update({ is_active: newValue })
      .eq('id', product.id);

    if (error) {
      console.error('Error updating product:', error);
      setErrorMsg('Failed to update product status.');
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_active: newValue } : p
        )
      );
    }

    setTogglingId(null);
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 text-gray-100">
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-semibold mb-1">Product Library</h1>
          <p className="text-xs text-gray-400">
            Manage your menu items, categories, and availability without leaving
            your site.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-pink-200 text-black px-4 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 hover:bg-pink-100 transition-colors"
        >
          + Add new product
        </Link>
      </div>

      {errorMsg && (
        <p className="mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-400">Loading products…</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-400">
          No products yet. Click &ldquo;Add new product&rdquo; to create your
          first menu item.
        </p>
      ) : (
        <div className="overflow-x-auto border border-pink-100/20 rounded-2xl bg-black/30">
          <table className="min-w-full text-sm">
            <thead className="bg-black/40">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Name</th>
                <th className="px-3 py-2 text-left font-medium">Category</th>
                <th className="px-3 py-2 text-left font-medium">Base price</th>
                <th className="px-3 py-2 text-left font-medium">Slug</th>
                <th className="px-3 py-2 text-center font-medium">Active</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isActive = product.is_active ?? true;
                return (
                  <tr
                    key={product.id}
                    className="border-t border-gray-800 hover:bg-white/5"
                  >
                    <td className="px-3 py-2 align-top">
                      <div className="font-medium">{product.name}</div>
                      <div className="text-[11px] text-gray-400 line-clamp-1">
                        {product.description || 'No description'}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top whitespace-nowrap">
                      {product.category || 'Uncategorized'}
                    </td>
                    <td className="px-3 py-2 align-top whitespace-nowrap">
                      {product.base_price != null
                        ? `$${product.base_price.toFixed(2)}`
                        : 'Set price'}
                    </td>
                    <td className="px-3 py-2 align-top text-xs text-gray-400">
                      {product.slug || '—'}
                    </td>
                    <td className="px-3 py-2 align-top text-center">
                      <button
                        type="button"
                        onClick={() => toggleActive(product)}
                        disabled={togglingId === product.id}
                        className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium border ${
                          isActive
                            ? 'bg-emerald-400/15 text-emerald-200 border-emerald-300/60'
                            : 'bg-gray-500/10 text-gray-300 border-gray-500/60'
                        } disabled:opacity-60`}
                      >
                        {togglingId === product.id
                          ? 'Updating…'
                          : isActive
                          ? 'Active'
                          : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-3 py-2 align-top text-right whitespace-nowrap">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-xs underline text-pink-200 hover:text-pink-100"
                      >
                        Edit details
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
