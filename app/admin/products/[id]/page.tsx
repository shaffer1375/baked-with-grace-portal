'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
};

function autoSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      const { data, error } = await supabase
        .from('products')
        .select(
          'id, name, slug, description, category, base_price, is_active, image_url'
        )
        .eq('id', id)
        .single();

      if (error || !data) {
        console.error('Error loading product:', error);
        setErrorMsg('Could not load this product.');
        setProduct(null);
        setLoading(false);
        return;
      }

      const p = data as Product;
      setProduct(p);
      setName(p.name || '');
      setSlug(p.slug || '');
      setDescription(p.description || '');
      setCategory(p.category || '');
      setBasePrice(p.base_price != null ? String(p.base_price) : '');
      setImageUrl(p.image_url || '');
      setIsActive(p.is_active ?? true);
      setLoading(false);
    }

    if (id) {
      loadProduct();
    }
  }, [id]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!product) return;

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const priceNumber =
      basePrice.trim() === '' ? null : Number(basePrice.trim());
    if (priceNumber !== null && Number.isNaN(priceNumber)) {
      setErrorMsg('Base price must be a valid number or left empty.');
      setSaving(false);
      return;
    }

    const finalSlug = slug.trim() || autoSlug(name);

    const { error } = await supabase
      .from('products')
      .update({
        name: name || null,
        slug: finalSlug || null,
        description: description || null,
        category: category || null,
        base_price: priceNumber,
        image_url: imageUrl || null,
        is_active: isActive,
      })
      .eq('id', product.id);

    if (error) {
      console.error('Error updating product:', error);
      setErrorMsg('Failed to save changes.');
      setSaving(false);
      return;
    }

    setSuccessMsg('Changes saved.');
    setSaving(false);
  }

  async function handleDelete() {
    if (!product) return;
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this product? This cannot be undone.'
    );
    if (!confirmed) return;

    setDeleting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);

    if (error) {
      console.error('Error deleting product:', error);
      setErrorMsg('Failed to delete product.');
      setDeleting(false);
      return;
    }

    router.push('/admin/products');
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10 text-gray-100">
        <p className="text-sm text-gray-400">Loading product…</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10 text-gray-100">
        <p className="text-sm text-red-400 mb-4">
          {errorMsg || 'Product not found.'}
        </p>
        <button
          className="text-xs underline"
          onClick={() => router.push('/admin/products')}
        >
          ← Back to products
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 text-gray-100">
      <button
        type="button"
        className="text-xs underline mb-4"
        onClick={() => router.push('/admin/products')}
      >
        ← Back to products
      </button>

      <h1 className="text-2xl font-semibold mb-1">
        Edit product – {product.name}
      </h1>
      <p className="text-xs text-gray-400 mb-6">
        Update how this item appears on your menu and whether it’s visible to
        customers.
      </p>

      <form
        onSubmit={handleSave}
        className="space-y-6 border border-pink-100/20 rounded-2xl bg-black/40 backdrop-blur-sm p-5"
      >
        <div>
          <label className="block text-xs font-medium mb-1">
            Product name
          </label>
          <input
            type="text"
            required
            className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">
              Category
            </label>
            <input
              type="text"
              className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Cakes, Cupcakes, Bouqcakes, Cookies"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Base price (from)
            </label>
            <input
              type="text"
              className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              placeholder="e.g., 65, 95, 125"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">
            Slug (URL-friendly)
          </label>
          <input
            type="text"
            className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated-from-name if left blank"
          />
          <p className="mt-1 text-[11px] text-gray-400">
            Used in links like /product?slug=your-slug-here
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">
            Short description
          </label>
          <textarea
            className="w-full min-h-[80px] rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">
            Image URL (optional)
          </label>
          <input
            type="text"
            className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Paste a hosted image URL here"
          />
          {imageUrl && (
            <div className="mt-3">
              <p className="text-[11px] text-gray-400 mb-1">Preview:</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={name}
                className="w-full max-w-xs rounded-xl border border-pink-100/30 bg-black/30 object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            id="is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-pink-200/50 bg-black/40"
          />
          <label htmlFor="is_active" className="text-xs text-gray-300">
            Show this product on the public menu
          </label>
        </div>

        {errorMsg && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg px-3 py-2">
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 rounded-lg px-3 py-2">
            {successMsg}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs text-red-300 underline disabled:opacity-60"
          >
            {deleting ? 'Deleting…' : 'Delete product'}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-pink-200 text-black px-6 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-pink-100 transition-colors"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </main>
  );
}
