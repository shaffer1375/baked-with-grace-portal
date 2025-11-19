// app/admin/orders/page.tsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import AdminNav from '../AdminNav'; // keep using your existing admin top nav if you like

export const revalidate = 0; // always fetch fresh data

type OrderRow = {
  id: string;
  customer_name: string | null;
  customer_email?: string | null;
  due_date: string | null;
  product_name: string | null;
  product_type: string | null;
  payment_status: string | null;
  status: string | null;
};

async function getOrders(): Promise<OrderRow[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, customer_name, customer_email, due_date, product_name, product_type, payment_status, status'
    )
    .order('due_date', { ascending: true });

  if (error) {
    console.error('Error loading orders:', error);
    return [];
  }

  return data ?? [];
}

function formatDueDate(due: string | null): string {
  if (!due) return 'No date set';

  const date = new Date(due);
  if (Number.isNaN(date.getTime())) return 'No date set';

  const opts: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };

  return new Intl.DateTimeFormat('en-US', opts).format(date);
}

function isUpcoming(due: string | null): boolean {
  if (!due) return false;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const d = new Date(due);
  if (Number.isNaN(d.getTime())) return false;
  return d >= todayStart;
}

function paymentLabel(order: OrderRow): string {
  const value = (order.payment_status || order.status || '').toLowerCase();

  if (value === 'paid' || value === 'complete' || value === 'completed') return 'paid';
  if (value === 'deposit' || value === 'partial') return 'deposit';
  if (value === 'cancelled' || value === 'canceled') return 'cancelled';

  return 'unpaid';
}

function paymentClass(label: string): string {
  switch (label) {
    case 'paid':
      return 'text-emerald-500';
    case 'deposit':
      return 'text-amber-500';
    case 'cancelled':
      return 'text-rose-500';
    default:
      return 'text-gray-500';
  }
}

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  if (!orders) return notFound();

  const upcomingOrders = orders.filter((o) => isUpcoming(o.due_date));
  const pastOrders = orders.filter((o) => !isUpcoming(o.due_date));

  return (
    <main className="min-h-screen bg-white text-slate-900 pb-16">
      {/* Optional existing admin nav at very top */}
      <AdminNav />

      {/* App style header */}
      <header className="px-4 pt-4 pb-3 border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="flex items-center gap-3 mb-4">
          {/* Round logo placeholder */}
          <div className="w-11 h-11 rounded-full bg-pink-100 border border-pink-200 flex items-center justify-center text-[10px] font-semibold text-pink-700 uppercase tracking-wide">
            BG
          </div>

          <div className="flex-1 flex gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center rounded-full border border-sky-400 text-sky-700 font-semibold text-xs py-2 px-3 bg-sky-50"
            >
              My Baked with Grace Link
            </Link>

            <Link
              href="/order"
              className="inline-flex items-center justify-center rounded-full bg-sky-500 text-white font-semibold text-xs py-2 px-4 shadow-md"
            >
              Create Order
            </Link>
          </div>
        </div>

        {/* "Upcoming orders" row with simple view toggle icons */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Upcoming Orders</h1>
          <div className="flex items-center gap-3 text-sky-500">
            {/* Calendar icon style stub */}
            <button
              type="button"
              className="w-8 h-8 rounded-full border border-sky-200 flex items-center justify-center text-lg"
              aria-label="Calendar view (future)"
            >
              📅
            </button>
            {/* List icon style stub */}
            <button
              type="button"
              className="w-8 h-8 rounded-full border border-sky-200 flex items-center justify-center text-lg bg-sky-50"
              aria-label="List view"
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Upcoming orders list */}
      <section className="pt-2">
        {upcomingOrders.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500">
            You do not have any upcoming orders yet. New inquiries will appear here after you
            approve them.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {upcomingOrders.map((order) => {
              const label = paymentLabel(order);
              return (
                <li key={order.id} className="bg-white">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="block px-4 py-3 active:bg-slate-50"
                  >
                    <p className="text-base font-semibold">
                      {order.customer_name || 'Unknown client'}
                    </p>

                    <p className="mt-1 text-[13px] text-slate-600">
                      <span className="font-semibold">Order Due: </span>
                      {formatDueDate(order.due_date)}
                    </p>

                    <p className="mt-1 text-sm text-slate-700">
                      {order.product_name || order.product_type || 'Custom desserts'}
                    </p>

                    <p
                      className={`mt-1 text-sm font-semibold text-right ${paymentClass(
                        label
                      )}`}
                    >
                      {label}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Optional: quick past orders summary, simple text for now */}
      {pastOrders.length > 0 && (
        <section className="mt-6 border-t border-slate-200 pt-3">
          <h2 className="px-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Past Orders
          </h2>
          <p className="px-4 pb-2 text-[11px] text-slate-500">
            You can still tap into a past order to check details or duplicate it for a new event.
          </p>

          <ul className="divide-y divide-slate-100">
            {pastOrders.slice(0, 5).map((order) => {
              const label = paymentLabel(order);
              return (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="block px-4 py-2.5 active:bg-slate-50"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">
                          {order.customer_name || 'Unknown client'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {formatDueDate(order.due_date)}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold ${paymentClass(
                          label
                        )}`}
                      >
                        {label}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Bottom tab bar (visual only for now) */}
      <nav className="fixed bottom-0 inset-x-0 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="flex justify-around py-1.5 text-[11px]">
          <Link href="/admin/orders" className="flex flex-col items-center text-sky-600">
            <span className="text-lg leading-none">📆</span>
            <span className="mt-0.5 font-semibold">Schedule</span>
          </Link>

          <button
            type="button"
            className="flex flex-col items-center text-slate-500"
            aria-disabled="true"
          >
            <span className="text-lg leading-none">🧾</span>
            <span className="mt-0.5">Orders</span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center text-slate-500"
            aria-disabled="true"
          >
            <span className="text-lg leading-none">💬</span>
            <span className="mt-0.5">Messages</span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center text-slate-500"
            aria-disabled="true"
          >
            <span className="text-lg leading-none">👤</span>
            <span className="mt-0.5">Account</span>
          </button>
        </div>
      </nav>
    </main>
  );
}
