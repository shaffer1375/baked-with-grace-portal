'use client';

import { FormEvent, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type DeliveryOption = 'pickup' | 'delivery';

export default function OrderFormPage() {
  const searchParams = useSearchParams();
  const productNameFromUrl = searchParams.get('product') || '';
  const productSlugFromUrl = searchParams.get('slug') || '';

  // Form state
  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [servings, setServings] = useState('');
  const [flavor, setFlavor] = useState('');
  const [filling, setFilling] = useState('');
  const [theme, setTheme] = useState('');
  const [budgetRange, setBudgetRange] = useState(''); // NEW
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [deliveryZip, setDeliveryZip] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    const servingsNumber =
      servings.trim() === '' ? null : Number(servings.trim());

    if (servingsNumber !== null && Number.isNaN(servingsNumber)) {
      setSubmitError('Please enter a valid number of servings.');
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from('orders').insert([
      {
        customer_name: customerName || null,
        customer_email: customerEmail || null,
        customer_phone: customerPhone || null,
        event_type: eventType || null,
        due_date: eventDate || null,
        servings: servingsNumber,
        flavor: flavor || null,
        filling: filling || null,
        theme: theme || null,
        budget_range: budgetRange || null, // NEW
        delivery_option: deliveryOption,
        delivery_address:
          deliveryOption === 'delivery' ? deliveryAddress || null : null,
        delivery_city:
          deliveryOption === 'delivery' ? deliveryCity || null : null,
        delivery_zip:
          deliveryOption === 'delivery' ? deliveryZip || null : null,
        notes: notes || null,
        status: 'quote',
        payment_status: 'pending',
        // If you add "product_slug" to orders, you can store this too:
        // product_slug: productSlugFromUrl || null,
      },
    ]);

    if (error) {
      console.error('Error submitting order:', error);
      setSubmitError(
        'Something went wrong sending your request. Please try again or email us directly.'
      );
      setIsSubmitting(false);
      return;
    }

    setSubmitSuccess(true);
    setIsSubmitting(false);
  }

  const hasDeliveryDetails = deliveryOption === 'delivery';

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#150c10] to-black text-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header / Intro */}
        <header className="mb-8 md:mb-10 text-center md:text-left">
          <p className="text-xs tracking-[0.3em] uppercase text-pink-200/80 mb-3">
            Baked with Grace Inquiry
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-3">
            Custom Dessert & Event Consultation
          </h1>
          <p className="text-sm md:text-base text-gray-300 max-w-2xl">
            This form helps us understand your celebration and dessert vision so
            we can recommend the best options for you. It’s a request for a
            quote, not a contract—your date isn’t booked until we confirm
            availability and you approve your proposal.
          </p>
          {productNameFromUrl && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-pink-300/50 bg-black/40 px-4 py-1 text-xs text-pink-100">
              <span className="h-1.5 w-1.5 rounded-full bg-pink-300" />
              You’re interested in:{' '}
              <span className="font-semibold">{productNameFromUrl}</span>
            </p>
          )}
        </header>

        {/* Layout: form + summary */}
        <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="space-y-8 border border-pink-100/15 rounded-2xl bg-black/40 backdrop-blur-sm p-5 md:p-6"
          >
            {/* Step indicator */}
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
              <div className="flex-1 h-[2px] bg-pink-300/50 rounded-full" />
              <span>Guided consult • ~3 minutes</span>
              <div className="flex-1 h-[2px] bg-pink-300/20 rounded-full" />
            </div>

            {/* 1. Event Details */}
            <section>
              <h2 className="text-lg font-semibold mb-1">
                1. Your celebration
              </h2>
              <p className="text-xs text-gray-400 mb-4">
                Tell us what you’re celebrating and when so we can confirm
                availability and suggest the right desserts.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Event type
                  </label>
                  <select
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  >
                    <option>Wedding</option>
                    <option>Birthday</option>
                    <option>Anniversary</option>
                    <option>Baby Shower</option>
                    <option>Bridal Shower</option>
                    <option>Graduation</option>
                    <option>Corporate Event</option>
                    <option>Holiday Gathering</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Event date (approximate is okay)
                  </label>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    If you don’t have a firm date yet, choose your best estimate.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Estimated guest count / servings
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="e.g., 40, 75, 120"
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    This helps us recommend sizes and dessert quantities.
                  </p>
                </div>

                {/* Budget range field */}
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Estimated budget range
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="e.g., $150–$250, $400–$600, not sure yet"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    A ballpark range helps us suggest options that fit your
                    comfort zone.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Desserts & design */}
            <section>
              <h2 className="text-lg font-semibold mb-1">
                2. Desserts & design style
              </h2>
              <p className="text-xs text-gray-400 mb-4">
                Share flavors you love and the overall look you’re going for.
                You can always refine this later after we chat.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Cake / dessert flavors you’re considering
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="e.g., blackberry vanilla, lemon, chocolate, etc."
                    value={flavor}
                    onChange={(e) => setFlavor(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Fillings, dietary needs, or special requests
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="e.g., raspberry filling, no nuts, gluten-friendly options"
                    value={filling}
                    onChange={(e) => setFilling(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium mb-1">
                  Overall look, colors, and vibe
                </label>
                <textarea
                  className="w-full min-h-[80px] rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                  placeholder="e.g., Soft garden florals in blush and ivory, modern & minimal, bold jewel tones, kids’ birthday theme, corporate brand colors, etc."
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                />
              </div>
            </section>

            {/* 3. Pickup / delivery */}
            <section>
              <h2 className="text-lg font-semibold mb-1">
                3. Pickup or delivery
              </h2>
              <p className="text-xs text-gray-400 mb-4">
                We’ll confirm delivery availability and rates in your quote
                based on date, time, and location.
              </p>

              <div className="flex flex-wrap gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setDeliveryOption('pickup')}
                  className={`px-4 py-2 rounded-full border text-xs font-medium ${
                    deliveryOption === 'pickup'
                      ? 'bg-pink-200 text-black border-pink-200'
                      : 'border-pink-100/30 text-pink-100/80 bg-black/40'
                  }`}
                >
                  Pickup in Anamosa
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryOption('delivery')}
                  className={`px-4 py-2 rounded-full border text-xs font-medium ${
                    deliveryOption === 'delivery'
                      ? 'bg-pink-200 text-black border-pink-200'
                      : 'border-pink-100/30 text-pink-100/80 bg-black/40'
                  }`}
                >
                  Delivery to venue / location
                </button>
              </div>

              {hasDeliveryDetails && (
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium mb-1">
                      Venue / delivery address
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                      placeholder="Venue or home name + street address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                      placeholder="e.g., Cedar Rapids"
                      value={deliveryCity}
                      onChange={(e) => setDeliveryCity(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      ZIP code
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                      placeholder="ZIP"
                      value={deliveryZip}
                      onChange={(e) => setDeliveryZip(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* 4. Contact */}
            <section>
              <h2 className="text-lg font-semibold mb-1">
                4. Contact details
              </h2>
              <p className="text-xs text-gray-400 mb-4">
                We’ll use this to send your proposal, follow-up questions, and
                next steps.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="First & last name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    className="w-full rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                    placeholder="For quick questions or day-of coordination"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* 5. Final notes */}
            <section>
              <h2 className="text-lg font-semibold mb-1">
                5. Anything else we should know?
              </h2>
              <p className="text-xs text-gray-400 mb-4">
                Share inspiration, must-haves, or anything important about your
                story, guests, venue, or timeline.
              </p>

              <textarea
                className="w-full min-h-[90px] rounded-lg border border-pink-100/20 bg-black/40 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300"
                placeholder="Pinterest board links, color palette, theme, favorite desserts, allergies, schedule details…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </section>

            {/* Submission status */}
            {submitError && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}
            {submitSuccess && (
              <p className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 rounded-lg px-3 py-2">
                Thank you! Your inquiry has been received. We’ll review your
                details and follow up with next steps and a custom quote.
              </p>
            )}

            {/* Submit button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-full bg-pink-200 text-black px-6 py-2 text-sm font-semibold shadow-md shadow-pink-500/30 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-pink-100 transition-colors"
              >
                {isSubmitting ? 'Sending your inquiry…' : 'Submit dessert inquiry'}
              </button>
            </div>

            <p className="text-[10px] text-gray-500 text-right">
              Submitting this form does not book your date. Availability and
              details will be confirmed in your proposal.
            </p>
          </form>

          {/* Summary / “consultant notes” sidebar */}
          <aside className="space-y-4">
            <div className="border border-pink-100/20 rounded-2xl bg-black/50 backdrop-blur-sm p-4">
              <h3 className="text-sm font-semibold mb-2">
                Your celebration snapshot
              </h3>
              <div className="space-y-2 text-xs text-gray-300">
                <div>
                  <span className="font-medium text-pink-100">Event:</span>{' '}
                  {eventType || 'Event type'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">Date:</span>{' '}
                  {eventDate ? eventDate : 'TBD'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">
                    Estimated guests:
                  </span>{' '}
                  {servings || 'Not sure yet'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">
                    Budget range:
                  </span>{' '}
                  {budgetRange || 'Not shared yet'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">
                    Flavors:
                  </span>{' '}
                  {flavor || 'To be decided'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">
                    Look & vibe:
                  </span>{' '}
                  {theme || 'We’ll help you define this'}
                </div>
                <div>
                  <span className="font-medium text-pink-100">
                    Pickup / delivery:
                  </span>{' '}
                  {deliveryOption === 'pickup'
                    ? 'Pickup in Anamosa'
                    : 'Delivery to venue / location'}
                </div>
              </div>
            </div>

            <div className="border border-pink-100/20 rounded-2xl bg-black/40 px-4 py-3 text-xs text-gray-300">
              <h4 className="font-semibold text-pink-100 mb-1">
                What happens next?
              </h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>We review your details & confirm availability.</li>
                <li>
                  We follow up with questions and a custom quote or
                  recommendations.
                </li>
                <li>
                  Once you approve, we’ll send booking details/invoice to secure
                  your date.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
