// app/admin/orders/[id]/page.tsx
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Order = {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  event_type: string | null;
  due_date: string | null;
  servings: number | null;
  flavor: string | null;
  filling: string | null;
  theme: string | null;
  delivery_option: string | null;
  delivery_address: string | null;
  delivery_city: string | null;
  delivery_zip: string | null;
  notes: string | null;
  status: string | null;
  payment_status: string | null;
  total_price: number | null;
  created_at: string | null;
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [status, setStatus] = useState('quote');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [totalPrice, setTotalPrice] = useState<string>('');

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      const { data, error } = await supabase
        .from('orders')
        .select(
          'id, customer_name, customer_email, customer_phone, event_type, due_date, servings, flavor, filling, theme, delivery_option, delivery_address, delivery_city, delivery_zip, notes, status, payment_status, total_price, created_at'
        )
        .eq('id', id)
        .single();

      if (error || !data) {
        console.error('Error loading order:', error);
        setErrorMsg('Could not load this order.');
        setOrder(null);
      } else {
        const o = data as Order;
        setOrder(o);
        setStatus(o.status || 'quote');
        setPaymentStatus(o.payment_status || 'pending');
        setTotalPrice(
          o.total_price != null ? o.total_price.toFixed(2) : ''
        );
      }

      setLoading(false);
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const numericTotal =
      totalPrice.trim() === '' ? null : Number(totalPrice);

    if (numericTotal !== null && Number.isNaN(numericTotal)) {
      setErrorMsg('Total price must be a valid number or left empty.');
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({
        status,
        payment_status: paymentStatus,
        total_price: numericTotal,
      })
      .eq('id', order.id);

    if (error) {
      console.error('Error updating order:', error);
      setErrorMsg('Failed to save changes.');
    } else {
      setSuccessMsg('Changes saved.');
      // Optionally refresh orders dashboard in background
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <p className="text-sm text-gray-500">Loading order…</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <p className="text-sm text-red-500 mb-4">
          {errorMsg || 'Order not found.'}
        </p>
        <button
          className="text-sm underline"
          onClick={() => router.push('/admin/orders')}
        >
          Back to orders
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <button
        className="text-sm underline mb-2"
        onClick={() => router.push('/admin/orders')}
      >
        ← Back to orders
      </button>

      <header>
        <h1 className="text-2xl font-semibold mb-1">
          {order.customer_name || 'Order'} – #{order.id.slice(0, 8)}
        </h1>
        <p className="text-sm text-gray-400">
          Event date: {formatDate(order.due_date)} • Created:{' '}
          {formatDate(order.created_at)}
        </p>
      </header>

      {/* Read-only event & order info */}
      <section className="border rounded-lg p-4 bg-black/10 space-y-2 text-sm">
        <div>
          <span className="font-medium">Event type:</span>{' '}
          {order.event_type || '—'}
        </div>
        <div>
          <span className="font-medium">Servings:</span>{' '}
          {order.servings ?? '—'}
        </div>
        <div>
          <span className="font-medium">Flavor:</span>{' '}
          {order.flavor || '—'}
        </div>
        <div>
          <span className="font-medium">Filling:</span>{' '}
          {order.filling || '—'}
        </div>
        <div>
          <span className="font-medium">Theme / colors:</span>{' '}
          {order.theme || '—'}
        </div>
        <div>
          <span className="font-medium">Pickup / Delivery:</span>{' '}
          {(order.delivery_option || 'pickup').toUpperCase()}
        </div>
        {order.delivery_option === 'delivery' && (
          <div>
            <span className="font-medium">Delivery address:</span>{' '}
            {[
              order.delivery_address,
              order.delivery_city,
              order.delivery_zip,
            ]
              .filter(Boolean)
              .join(', ') || '—'}
          </div>
        )}
        <div>
          <span className="font-medium">Notes:</span>{' '}
          {order.notes || '—'}
        </div>
        <div>
          <span className="font-medium">Contact:</span>{' '}
          {order.customer_email || '—'} • {order.customer_phone || '—'}
        </div>
      </section>

      {/* Editable admin fields */}
      <section className="border rounded-lg p-4 bg-black/10">
        <h2 className="text-lg font-semibold mb-3">Admin Controls</h2>

        <form className="space-y-4" onSubmit={handleSave}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">
                Order Status
              </label>
              <select
                className="w-full border rounded px-3 py-2 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="quote">Quote / New</option>
                <option value="confirmed">Confirmed / Booked</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Payment Status
              </label>
              <select
                className="w-full border rounded px-3 py-2 text-sm"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="deposit_paid">Deposit Paid</option>
                <option value="paid">Paid in Full</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Total Price (optional)
            </label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2 text-sm"
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
              placeholder="e.g., 325.00"
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave empty while quoting; set when you finalize the price.
            </p>
          </div>

          {errorMsg && (
            <p className="text-sm text-red-500">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-sm text-green-500">{successMsg}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-white text-black px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </section>
    </main>
  );
}
