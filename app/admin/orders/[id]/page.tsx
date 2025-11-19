// app/admin/orders/[id]/page.tsx

import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdminNav from '../../AdminNav';

export const revalidate = 0;

type OrderRow = {
  id: string;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  client_name?: string | null;
  client_email?: string | null;
  client_phone?: string | null;
  product_name?: string | null;
  product_type?: string | null;
  status?: string | null;
  due_date?: string | null;
  created_at?: string | null;
};

type PageProps = {
  params: { id?: string };
};

async function getOrder(id: string) {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!data) {
    return {
      order: null as OrderRow | null,
      errorMessage: error?.message ?? 'Order not found',
    };
  }

  return {
    order: data as OrderRow,
    errorMessage: null as string | null,
  };
}

function formatDate(value?: string | null) {
  if (!value) return '--';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const rawId = params.id;

  // Guard: if the route param is missing or literally "undefined",
  // do NOT call Supabase, just show a friendly message.
  if (!rawId || rawId === 'undefined') {
    return (
      <main className="min-h-screen bg-gradient-to-b from-black via-[#1a0f14] to-black text-gray-100">
        <AdminNav />
        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="mb-4">
            <Link
              href="/admin/orders"
              className="text-xs text-pink-200 hover:text-pink-100 underline"
            >
              ← Back to orders
            </Link>
          </div>
          <div className="rounded-2xl border border-red-500/40 bg-red-900/30 px-4 py-3 text-sm text-red-100">
            This order link does not have a valid ID.
            <br />
            URL param was: <span className="font-mono">{String(rawId)}</span>
          </div>
        </div>
      </main>
    );
  }

  const { order, errorMessage } = await getOrder(rawId);

  if (errorMessage && !order) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-black via-[#1a0f14] to-black text-gray-100">
        <AdminNav />
        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="mb-4">
            <Link
              href="/admin/orders"
              className="text-xs text-pink-200 hover:text-pink-100 underline"
            >
              ← Back to orders
            </Link>
          </div>
          <div className="rounded-2xl border border-red-500/40 bg-red-900/30 px-4 py-3 text-sm text-red-100">
            Could not load this order: {errorMessage}
          </div>
        </div>
      </main>
    );
  }

  if (!order) {
    return notFound();
  }

  const customerName =
    order.customer_name ||
    order.client_name ||
    'Unknown client';

  const customerEmail =
    order.customer_email ||
    order.client_email ||
    '';

  const customerPhone =
    order.customer_phone ||
    order.client_phone ||
    '';

  const productLabel =
    order.product_name ||
    order.product_type ||
    'Custom dessert';

  const status = (order.status || 'pending').toLowerCase();

  let statusColor =
    'bg-gray-700 text-gray-100 border-gray-500/70';
  if (status === 'pending') {
    statusColor = 'bg-amber-900/50 text-amber-200 border-amber-500/60';
  } else if (status === 'confirmed') {
    statusColor =
      'bg-emerald-900/50 text-emerald-200 border-emerald-500/60';
  } else if (status === 'completed') {
    statusColor =
      'bg-slate-800 text-slate-100 border-slate-500/60';
  } else if (status === 'cancelled') {
    statusColor = 'bg-red-900/50 text-red-200 border-red-500/60';
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#1a0f14] to-black text-gray-100">
      <AdminNav />

      <div className="max-w-4xl mx-auto px-4 py-8 md:py-10">
        {/* Back link */}
        <div className="mb-4">
          <Link
            href="/admin/orders"
            className="text-xs text-pink-200 hover:text-pink-100 underline"
          >
            ← Back to orders
          </Link>
        </div>

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/70 mb-1">
              Order detail
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold mb-1">
              {customerName}
            </h1>
            <p className="text-xs text-gray-400">
              {productLabel} ·{' '}
              {formatDate(order.due_date || order.created_at)}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            <span
              className={`inline-flex items-center justify-center rounded-full border px-3 py-1 text-[11px] font-semibold capitalize ${statusColor}`}
            >
              {status}
            </span>
            <p className="text-[11px] text-gray-400">
              Created {formatDate(order.created_at)}
            </p>
          </div>
        </header>

        {/* Two-column layout */}
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
          {/* Left: main info */}
          <section className="space-y-4">
            <div className="rounded-2xl border border-pink-100/20 bg-black/40 p-5">
              <h2 className="text-sm font-semibold text-pink-100 mb-3">
                Contact
              </h2>
              <div className="space-y-1 text-sm text-gray-200">
                <p>{customerName}</p>
                {customerEmail && (
                  <p className="text-gray-300">{customerEmail}</p>
                )}
                {customerPhone && (
                  <p className="text-gray-300">{customerPhone}</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-pink-100/20 bg-black/40 p-5">
              <h2 className="text-sm font-semibold text-pink-100 mb-3">
                Dessert and event
              </h2>
              <div className="space-y-2 text-sm text-gray-200">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Dessert</p>
                  <p>{productLabel}</p>
                  {order.product_type && (
                    <p className="text-[11px] text-gray-400">
                      Type: {order.product_type}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-pink-100/10 mt-2">
                  <p className="text-xs text-gray-400 mb-0.5">Due date</p>
                  <p>{formatDate(order.due_date || order.created_at)}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Right: meta */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-pink-100/20 bg-black/40 p-4 text-xs text-gray-300">
              <p className="mb-1 text-pink-100 font-medium">
                Internal notes
              </p>
              <p className="text-[11px] text-gray-400 mb-1">
                Right now the orders table only stores:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Customer name, email, phone</li>
                <li>Product name and type</li>
                <li>Due date</li>
                <li>Status</li>
                <li>Created at</li>
              </ul>
              <p className="text-[11px] text-gray-400 mt-2">
                If you want, we can add more columns later (event type, guest
                count, budget, design notes) and display them here too.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
