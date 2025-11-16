// app/admin/orders/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type OrderRow = {
  id: string;
  customer_name: string | null;
  event_type: string | null;
  status: string | null;
  payment_status: string | null;
  due_date: string | null; // ISO date
  total_price: number | null;
  delivery_option: string | null;
  created_at: string | null;
};

type Filter = 'all' | 'upcoming' | 'past';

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

function formatMoney(amount: number | null) {
  if (amount == null) return 'Quote';
  return `$${amount.toFixed(2)}`;
}

function filterOrders(orders: OrderRow[], filter: Filter): OrderRow[] {
  if (filter === 'all') return orders;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return orders.filter((o) => {
    if (!o.due_date) return false;
    const d = new Date(o.due_date);
    if (Number.isNaN(d.getTime())) return false;

    d.setHours(0, 0, 0, 0);

    if (filter === 'upcoming') {
      return d >= today;
    } else {
      // past
      return d < today;
    }
  });
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from('orders')
        .select(
          'id, customer_name, event_type, status, payment_status, due_date, total_price, delivery_option, created_at'
        )
        .order('due_date', { ascending: true });

      if (error) {
        console.error('Error fetching orders:', error);
        setErrorMsg('Could not load orders.');
        setOrders([]);
      } else {
        setOrders((data || []) as OrderRow[]);
      }

      setLoading(false);
    };

    fetchOrders();
  }, []);

  const filteredOrders = filterOrders(orders, filter);

  const totalOrders = orders.length;
  const quoteCount = orders.filter(
    (o) => (o.status || '').toLowerCase() === 'quote'
  ).length;
  const pendingPaymentCount = orders.filter(
    (o) => (o.payment_status || '').toLowerCase() === 'pending'
  ).length;

  const labelForFilter =
    filter === 'all'
      ? 'All orders'
      : filter === 'upcoming'
      ? 'Upcoming orders'
      : 'Past orders';

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-semibold mb-6">Orders Dashboard</h1>

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <div className="border rounded-lg p-4 bg-black/10">
          <p className="text-xs uppercase text-gray-400 mb-1">Total Orders</p>
          <p className="text-2xl font-semibold">{totalOrders}</p>
        </div>
        <div className="border rounded-lg p-4 bg-black/10">
          <p className="text-xs uppercase text-gray-400 mb-1">
            Quotes / Inquiries
          </p>
          <p className="text-2xl font-semibold">{quoteCount}</p>
        </div>
        <div className="border rounded-lg p-4 bg-black/10">
          <p className="text-xs uppercase text-gray-400 mb-1">
            Pending Payment
          </p>
          <p className="text-2xl font-semibold">{pendingPaymentCount}</p>
        </div>
      </div>

      {/* Filter buttons */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <span className="text-gray-400">Filter:</span>
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-full border ${
            filter === 'all'
              ? 'bg-white text-black border-white'
              : 'border-gray-600 text-gray-200'
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setFilter('upcoming')}
          className={`px-3 py-1 rounded-full border ${
            filter === 'upcoming'
              ? 'bg-white text-black border-white'
              : 'border-gray-600 text-gray-200'
          }`}
        >
          Upcoming
        </button>
        <button
          type="button"
          onClick={() => setFilter('past')}
          className={`px-3 py-1 rounded-full border ${
            filter === 'past'
              ? 'bg-white text-black border-white'
              : 'border-gray-600 text-gray-200'
          }`}
        >
          Past
        </button>
      </div>

      <p className="text-xs text-gray-400 mb-4">
        Showing:{' '}
        <span className="font-medium text-gray-200">{labelForFilter}</span> (
        {filteredOrders.length} of {orders.length})
      </p>

      {errorMsg && (
        <p className="text-sm text-red-500 mb-4">{errorMsg}</p>
      )}

      {/* Orders table */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading orders…</p>
      ) : filteredOrders.length === 0 ? (
        <p className="text-sm text-gray-500">
          No orders match this filter. Try another filter or submit a test
          order.
        </p>
      ) : (
        <div className="overflow-x-auto border rounded-lg bg-black/10">
          <table className="min-w-full text-sm">
            <thead className="bg-black/40">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Event Date</th>
                <th className="px-3 py-2 text-left font-medium">Customer</th>
                <th className="px-3 py-2 text-left font-medium">Event</th>
                <th className="px-3 py-2 text-left font-medium">Delivery</th>
                <th className="px-3 py-2 text-left font-medium">Status</th>
                <th className="px-3 py-2 text-left font-medium">Payment</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const status = (order.status || 'quote').toLowerCase();
                const payment = (order.payment_status || 'pending').toLowerCase();

                return (
                  <tr
                    key={order.id}
                    className="border-t border-gray-700 hover:bg-white/5"
                  >
                    <td className="px-3 py-2 align-top whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="block w-full h-full"
                      >
                        {formatDate(order.due_date)}
                      </Link>
                    </td>
                    <td className="px-3 py-2 align-top">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="block w-full h-full"
                      >
                        <div className="font-medium">
                          {order.customer_name || 'Unknown'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(order.created_at)} • #
                          {order.id.slice(0, 8)}
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-2 align-top">
                      {order.event_type || '—'}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {(order.delivery_option || 'pickup').toUpperCase()}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs capitalize ${
                          status === 'quote'
                            ? 'bg-yellow-500/20 text-yellow-300'
                            : status === 'confirmed'
                            ? 'bg-green-500/20 text-green-300'
                            : 'bg-gray-500/20 text-gray-200'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-2 align-top">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs capitalize ${
                          payment === 'paid'
                            ? 'bg-green-500/20 text-green-300'
                            : payment === 'pending'
                            ? 'bg-orange-500/20 text-orange-300'
                            : 'bg-gray-500/20 text-gray-200'
                        }`}
                      >
                        {payment}
                      </span>
                    </td>
                    <td className="px-3 py-2 align-top text-right whitespace-nowrap">
                      {formatMoney(order.total_price)}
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

