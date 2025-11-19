'use client';

import { useState, useMemo, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type OrderFormProps = {
  initialProductName?: string;
  initialProductType?: string;
};

type OrderFormState = {
  product_name: string;
  product_type: string;

  event_date: string;
  event_type: string;
  guest_count: string;

  budget_range: string;
  flavor_ideas: string;
  design_notes: string;

  client_name: string;
  client_email: string;
  client_phone: string;

  referral_source: string;
  additional_notes: string;
};

export default function OrderFormClient({
  initialProductName = '',
  initialProductType = '',
}: OrderFormProps) {
  const [form, setForm] = useState<OrderFormState>({
    product_name: initialProductName,
    product_type: initialProductType,

    event_date: '',
    event_type: '',
    guest_count: '',

    budget_range: '',
    flavor_ideas: '',
    design_notes: '',

    client_name: '',
    client_email: '',
    client_phone: '',

    referral_source: '',
    additional_notes: '',
  });

  const [inspirationFiles, setInspirationFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChange(
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFilesChange(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;

    const filesArray = Array.from(e.target.files);
    const maxFiles = 6;
    const maxSizeBytes = 5 * 1024 * 1024;

    const valid: File[] = [];
    const problems: string[] = [];

    for (const file of filesArray) {
      if (!file.type.startsWith('image/')) {
        problems.push(`${file.name}: not an image file`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        problems.push(`${file.name}: larger than 5 MB`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length > maxFiles) {
      problems.push(`You can attach up to ${maxFiles} images per inquiry.`);
      valid.splice(maxFiles);
    }

    if (problems.length > 0) {
      setUploadError(problems.join(' | '));
    } else {
      setUploadError(null);
    }

    setInspirationFiles(valid);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const dueDate =
        form.event_date && form.event_date.trim().length > 0
          ? form.event_date
          : new Date().toISOString().slice(0, 10);

      const payload = {
        customer_name: form.client_name || null,
        customer_email: form.client_email || null,
        customer_phone: form.client_phone || null,

        product_name: form.product_name || null,
        product_type: form.product_type || null,

        due_date: dueDate,
        status: 'pending' as const,
      };

      console.log('Submitting order payload:', payload);

      const { error } = await supabase.from('orders').insert([payload]);

      if (error) {
        console.error(
          'Supabase Insert Error:',
          error.message,
          'Details:',
          (error as any).details,
          'Hint:',
          (error as any).hint
        );
        setErrorMsg(
          'Something went wrong while sending your inquiry. Please try again.'
        );
        return;
      }

      setSuccessMsg('Thank you. Your inquiry has been received.');

      setForm((prev) => ({
        product_name: prev.product_name,
        product_type: prev.product_type,
        event_date: '',
        event_type: '',
        guest_count: '',
        budget_range: '',
        flavor_ideas: '',
        design_notes: '',
        client_name: '',
        client_email: '',
        client_phone: '',
        referral_source: '',
        additional_notes: '',
      }));

      setInspirationFiles([]);
      setUploadError(null);
    } catch (err) {
      console.error('Unexpected error:', err);
      setErrorMsg('Something went wrong. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  }

  const previewGuestCount = useMemo(() => {
    if (!form.guest_count) return undefined;
    const n = Number(form.guest_count);
    return Number.isNaN(n) ? undefined : n;
  }, [form.guest_count]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-[#1a0f14] to-black text-gray-100">
      {/* Top nav */}
      <header className="border-b border-pink-100/10 bg-black/40 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full border border-pink-200/40 flex items-center justify-center text-xs font-semibold tracking-[0.22em] uppercase text-pink-100">
              BG
            </div>
            <div className="leading-tight">
              <p className="text-xs tracking-[0.28em] uppercase text-pink-200/70">
                Baked with Grace
              </p>
              <p className="text-[11px] text-gray-400">
                Custom cakes, cupcakes and bouqcakes
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-4 text-xs">
            <Link href="/menu" className="hover:text-pink-100 text-gray-300">
              Menu
            </Link>
            <Link href="/order" className="hover:text-pink-100 text-pink-200">
              Start an inquiry
            </Link>
            <Link
              href="/admin/orders"
              className="hover:text-pink-100 text-gray-400"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-8 md:py-10">
        {/* Page header */}
        <header className="mb-8 max-w-2xl">
          <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/70 mb-2">
            Custom dessert inquiry
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">
            Tell me about your celebration
          </h1>
          <p className="text-sm text-gray-300">
            Share a few details and I will follow up with availability, ideas,
            and next steps. This form is great for weddings, birthdays, showers,
            corporate events, and everything in between.
          </p>
        </header>

        {/* Two column layout */}
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start">
          {/* LEFT: Form */}
          <section className="bg-black/40 border border-pink-100/20 rounded-2xl p-5 md:p-6 shadow-xl shadow-black/40">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Section: Dessert details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-pink-100">
                    Dessert details
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    What you have in mind
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Product type
                    </label>
                    <select
                      name="product_type"
                      value={form.product_type}
                      onChange={handleChange}
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    >
                      <option value="">Select one</option>
                      <option value="bouqcake">Floral bouqcake</option>
                      <option value="cupcakes">Cupcakes</option>
                      <option value="cake">Cake</option>
                      <option value="cookies">Decorated cookies</option>
                      <option value="dessert-table">Dessert table</option>
                      <option value="class">
                        Decorating class or workshop
                      </option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Product name or package
                    </label>
                    <input
                      type="text"
                      name="product_name"
                      value={form.product_name}
                      onChange={handleChange}
                      placeholder="e.g. Signature Floral Bouqcake"
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      This can auto fill when you start from the Menu page.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">
                    What are you celebrating
                  </label>
                  <input
                    type="text"
                    name="event_type"
                    value={form.event_type}
                    onChange={handleChange}
                    placeholder="Wedding, birthday, shower, corporate event..."
                    className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                  />
                </div>
              </div>

              {/* Section: Event info */}
              <div className="space-y-3 border-t border-pink-100/10 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-pink-100">
                    Event info
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Helps with portioning and timing
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Event date
                    </label>
                    <input
                      type="date"
                      name="event_date"
                      value={form.event_date}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Approx. guest count
                    </label>
                    <input
                      type="number"
                      name="guest_count"
                      min={0}
                      value={form.guest_count}
                      onChange={handleChange}
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Budget range
                    </label>
                    <input
                      type="text"
                      name="budget_range"
                      value={form.budget_range}
                      onChange={handleChange}
                      placeholder="$150 to 300, $300 to 500, etc."
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                </div>
              </div>

              {/* Section: Design and flavors */}
              <div className="space-y-3 border-t border-pink-100/10 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-pink-100">
                    Design and flavors
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Share the look and taste you love
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Favorite flavors or must haves
                    </label>
                    <textarea
                      name="flavor_ideas"
                      value={form.flavor_ideas}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Share any flavors you love or want to avoid."
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Design notes
                    </label>
                    <textarea
                      name="design_notes"
                      value={form.design_notes}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Colors, florals, theme, or overall vibe."
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">
                    Inspiration photos
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFilesChange}
                    className="w-full text-xs text-gray-300 file:text-xs file:px-3 file:py-1.5 file:rounded-full file:border-0 file:bg-pink-200 file:text-black file:mr-3"
                  />
                  {uploadError && (
                    <p className="text-[11px] text-red-300 mt-1">
                      {uploadError}
                    </p>
                  )}
                  {inspirationFiles.length > 0 && !uploadError && (
                    <ul className="mt-2 text-[11px] text-gray-300 space-y-1">
                      {inspirationFiles.map((file, idx) => (
                        <li key={idx}>
                          {file.name} ({Math.round(file.size / 1024)} KB)
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Section: Contact */}
              <div className="space-y-3 border-t border-pink-100/10 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-pink-100">
                    Contact and notes
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    So I can follow up with you
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Your name
                    </label>
                    <input
                      type="text"
                      name="client_name"
                      value={form.client_name}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      name="client_email"
                      value={form.client_email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      Phone (optional)
                    </label>
                    <input
                      type="tel"
                      name="client_phone"
                      value={form.client_phone}
                      onChange={handleChange}
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">
                      How did you hear about Baked with Grace
                    </label>
                    <input
                      type="text"
                      name="referral_source"
                      value={form.referral_source}
                      onChange={handleChange}
                      placeholder="Instagram, friend, venue, Google..."
                      className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">
                    Anything else you would like me to know
                  </label>
                  <textarea
                    name="additional_notes"
                    value={form.additional_notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Timing, allergies, delivery details, or anything special."
                    className="w-full rounded-lg bg-black/70 border border-pink-100/25 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300/70"
                  />
                </div>
              </div>

              {/* Messages and submit */}
              <div className="space-y-2 pt-2">
                {successMsg && (
                  <p className="text-sm text-emerald-300 bg-emerald-900/30 border border-emerald-500/40 rounded-lg px-3 py-2">
                    {successMsg}
                  </p>
                )}
                {errorMsg && (
                  <p className="text-sm text-red-300 bg-red-900/30 border border-red-500/40 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] text-gray-400 max-w-xs">
                    This form starts the conversation. Your date is confirmed
                    only after we chat and a retainer is placed.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center rounded-full bg-pink-200 text-black px-5 py-2.5 text-sm font-semibold shadow-md shadow-pink-500/30 hover:bg-pink-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    {submitting ? 'Sending...' : 'Send inquiry'}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* RIGHT: Preview */}
          <aside className="space-y-4">
            <div className="bg-gradient-to-b from-[#2a181f] to-black border border-pink-100/25 rounded-2xl p-5 shadow-xl shadow-black/50">
              <p className="text-[11px] tracking-[0.25em] uppercase text-pink-200/80 mb-2">
                Live preview
              </p>
              <h2 className="text-lg font-semibold mb-3 text-pink-50">
                {form.product_name || 'Custom dessert inquiry'}
              </h2>

              <div className="space-y-3 text-xs text-gray-200">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-pink-200/80 mb-1">
                    Contact
                  </p>
                  <p>{form.client_name || 'Name not entered yet'}</p>
                  <p className="text-gray-300">
                    {form.client_email || 'Email not entered yet'}
                  </p>
                  {form.client_phone && (
                    <p className="text-gray-300">{form.client_phone}</p>
                  )}
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-pink-200/80 mb-1">
                    Event
                  </p>
                  <p>
                    {form.event_type || 'Event type not entered yet'}
                    {form.event_date && ` · ${form.event_date}`}
                  </p>
                  {previewGuestCount && (
                    <p className="text-gray-300">
                      Approx. {previewGuestCount} guests
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-pink-200/80 mb-1">
                    Budget and design
                  </p>
                  <p>
                    {form.budget_range
                      ? `Budget: ${form.budget_range}`
                      : 'Budget range not entered yet'}
                  </p>
                  {form.design_notes && (
                    <p className="text-gray-300 mt-1">{form.design_notes}</p>
                  )}
                </div>

                {inspirationFiles.length > 0 && !uploadError && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-pink-200/80 mb-1">
                      Inspiration
                    </p>
                    <p>{inspirationFiles.length} image(s) attached</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-black/40 border border-pink-100/20 rounded-2xl p-4 text-xs text-gray-300">
              <p className="mb-1 text-pink-100 font-medium">
                What happens next
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>You send your details and ideas.</li>
                <li>I confirm availability and send a quote.</li>
                <li>Once you are ready, a retainer reserves your date.</li>
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
