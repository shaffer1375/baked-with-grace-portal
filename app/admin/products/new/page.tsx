'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function NewProductPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Cakes');
  const [basePrice, setBasePrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function autoSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const priceNumber =
      basePrice.trim() === '' ? null : Number(basePrice.trim());
    if (priceNumber !== null && Number.isNaN(priceNumber)) {
      setErrorMsg('Base price must be a valid number or left empty.');
      setIsSubmitting(false);
      return;
    }

    const finalSlug = slug.trim() || autoSlug(name);

    const { error } = await supabase.from('products').insert([
      {
        name: name || null,
        slug: finalSlug || null,
        description: description || null,
        category: category || null,
        base_price: priceNumber,
        image_url: imageUrl || null,
        is_active: isActive,
      },
    ]);

    if (error) {
      console.error('Error creating product:', error);
      setErrorMsg('Failed to create product.');
      setIsSubmitting(false);
      return;
    }

    router.push('/admin/products');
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

      <h1 className="text-2xl font-semibold mb-2">Add new product</h1>
      <p className="text-xs text-gray-400 mb-6">
        Create a new menu item that will appear on your public menu (when
        active).
      </p>

      <form
        onSubmit={handleSubmit}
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
            placeholder="e.g., Signature Floral Bouqcake, Classic Wedding Cake"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) {
                setSlug(autoSlug(e.target.value));
              }
            }}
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
              placeholder="e.g., Cakes, Cupcakes, Bouqcakes, Cookies"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Base price (from)
            </label>
            <input
              type="text"
              className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
              placeholder="e.g., 65, 95, 125"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-gray-400">
              This is your starting price. You can always quote higher for
              custom work.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">
            Short description
          </label>
          <textarea
            className="w-full min-h-[80px] rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
            placeholder="Describe what makes this item special, who it’s perfect for, or how it’s typically styled."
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
            placeholder="Paste a hosted image URL here"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <p className="mt-1 text-[11px] text-gray-400">
            Later we can wire this up to Supabase Storage or another image
            uploader.
          </p>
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

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-full bg-pink-200 text-black px-6 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-pink-100 transition-colors"
          >
            {isSubmitting ? 'Creating…' : 'Create product'}
          </button>
        </div>
      </form>
    </main>
  );
}
