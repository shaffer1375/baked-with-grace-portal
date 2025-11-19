'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Status = 'active' | 'draft';

const CATEGORY_OPTIONS = [
  'Bouqcakes',
  'Cupcakes',
  'Cakes',
  'Cookies',
  'Seasonal',
  'Corporate',
  'Other',
];

type FormState = {
  name: string;
  slug: string;
  category: string;
  basePrice: string;
  description: string;
  status: Status;
};

export default function NewProductPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    name: '',
    slug: '',
    category: '',
    basePrice: '',
    description: '',
    status: 'active',
  });

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function toSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function handleChange(
    key: keyof FormState,
    value: string | Status,
  ) {
    setForm((prev) => {
      const updated: FormState = { ...prev, [key]: value } as FormState;

      // Auto-generate slug from name while slug hasn't been manually edited
      if (key === 'name' && !slugManuallyEdited) {
        updated.slug = toSlug(value as string);
      }

      return updated;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!form.name.trim()) {
      setErrorMsg('Please enter a product name.');
      setIsSubmitting(false);
      return;
    }

    if (!form.slug.trim()) {
      setErrorMsg('Please enter a product slug.');
      setIsSubmitting(false);
      return;
    }

    const parsedPrice =
      form.basePrice.trim() === '' ? null : Number(form.basePrice.trim());

    if (parsedPrice !== null && Number.isNaN(parsedPrice)) {
      setErrorMsg('Base price must be a valid number.');
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from('products').insert([
      {
        name: form.name.trim(),
        slug: form.slug.trim(),
        category: form.category || null,
        base_price: parsedPrice,
        description: form.description || null,
        is_active: form.status === 'active',
      },
    ]);

    if (error) {
      console.error('Error creating product:', error);
      setErrorMsg(
        error.message ||
          'Could not save product. Please try again.'
      );
      setIsSubmitting(false);
      return;
    }

    setSuccessMsg('Product created successfully.');

    // tiny delay so you can see the message, then go back to list
    setTimeout(() => {
      router.push('/admin/products');
    }, 600);
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#150c10] to-black text-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-10">
        {/* Header */}
        <header className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/80 mb-2">
              Baked with Grace · Admin
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold">
              New product
            </h1>
            <p className="text-xs md:text-sm text-gray-300 mt-1 max-w-xl">
              Create a new menu item. You can always edit this later.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="self-start inline-flex items-center gap-1 rounded-full border border-pink-100/40 bg-black/40 px-3 py-1.5 text-xs text-pink-100 hover:bg-pink-100/10 transition-colors"
          >
            ← Back to products
          </button>
        </header>

        <div className="grid gap-6 md:grid-cols-[minmax(0,2.3fr)_minmax(260px,1fr)]">
          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-pink-100/15 bg-black/40 backdrop-blur-sm p-5 md:p-6 space-y-6"
          >
            {/* Name & Slug */}
            <section className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Product name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g., Signature Floral Bouqcake"
                  className="w-full rounded-lg border border-pink-100/30 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  URL slug
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      handleChange('slug', e.target.value);
                    }}
                    placeholder="signature-floral-bouqcake"
                    className="flex-1 rounded-lg border border-pink-100/30 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSlugManuallyEdited(true);
                      handleChange('slug', toSlug(form.name));
                    }}
                    className="px-3 py-2 text-xs rounded-lg border border-pink-100/40 bg-black/40 text-pink-100 hover:bg-pink-100/10 transition-colors"
                  >
                    Auto
                  </button>
                </div>
              </div>
            </section>

            {/* Category & Price */}
            <section className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full rounded-lg border border-pink-100/30 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                >
                  <option value="">Select a category</option>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Starting price (optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    $
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={form.basePrice}
                    onChange={(e) =>
                      handleChange('basePrice', e.target.value)
                    }
                    placeholder="e.g., 75"
                    className="w-full rounded-lg border border-pink-100/30 bg-black/40 pl-6 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                  />
                </div>
              </div>
            </section>

            {/* Description */}
            <section>
              <label className="block text-xs font-medium mb-1">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  handleChange('description', e.target.value)
                }
                placeholder="Describe flavors, style, serving size, and when you recommend this dessert."
                className="w-full min-h-[120px] rounded-lg border border-pink-100/30 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
              />
            </section>

            {/* Visibility */}
            <section className="space-y-2 rounded-xl border border-pink-100/20 bg-black/40 px-3 py-3">
              <p className="text-xs font-medium mb-1">Visibility</p>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => handleChange('status', 'active')}
                  className={`px-3 py-1.5 rounded-full border ${
                    form.status === 'active'
                      ? 'bg-emerald-300 text-black border-emerald-300'
                      : 'border-emerald-300/40 text-emerald-100/80 bg-black/40'
                  }`}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('status', 'draft')}
                  className={`px-3 py-1.5 rounded-full border ${
                    form.status === 'draft'
                      ? 'bg-gray-500 text-black border-gray-500'
                      : 'border-gray-400/40 text-gray-200/80 bg-black/40'
                  }`}
                >
                  Draft
                </button>
              </div>
            </section>

            {/* Messages */}
            {errorMsg && (
              <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/40 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}
            {successMsg && (
              <p className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 rounded-lg px-3 py-2">
                {successMsg}
              </p>
            )}

            {/* Actions */}
            <div className="flex justify-between items-center pt-1">
              <p className="text-[11px] text-gray-500">
                You can edit or archive this product anytime.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-full bg-pink-200 text-black px-5 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-pink-100 transition-colors"
              >
                {isSubmitting ? 'Saving…' : 'Save product'}
              </button>
            </div>
          </form>

          {/* Preview sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-pink-100/20 bg-black/50 backdrop-blur-sm p-4">
              <h2 className="text-sm font-semibold mb-2">
                Preview card
              </h2>
              <div className="rounded-xl border border-pink-100/20 bg-black/60 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-pink-100">
                    {form.name || 'Product name'}
                  </h3>
                  {form.basePrice && (
                    <span className="text-[11px] text-pink-100/90">
                      Starting at ${form.basePrice}
                    </span>
                  )}
                </div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-gray-400">
                  {form.category || 'Category'}
                </p>
                <p className="text-xs text-gray-300 line-clamp-3">
                  {form.description ||
                    'A short description of this dessert will appear here on your future menu.'}
                </p>
                <p className="text-[11px] text-gray-400 pt-1">
                  Status:{' '}
                  <span
                    className={
                      form.status === 'active'
                        ? 'text-emerald-300'
                        : 'text-gray-300'
                    }
                  >
                    {form.status === 'active' ? 'Active' : 'Draft'}
                  </span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

