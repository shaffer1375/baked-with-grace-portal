// app/admin/orders/[id]/page.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type OrderType = {
  id: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  event_type?: string;
  event_date?: string | null;
  due_date?: string | null;
  product_type?: string;
  budget_range?: string;
  notes?: string;
  status?: string;
  payment_status?: string | null;
  total_price?: number | null;
  created_at?: string;
};

type PageProps = {
  params: { id: string };
};

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];
const PAYMENT_OPTIONS = ["unpaid", "deposit paid", "paid in full", "refunded"];

export default function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = params;
  const router = useRouter();

  const [order, setOrder] = useState<OrderType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [status, setStatus] = useState<string>("pending");
  const [paymentStatus, setPaymentStatus] = useState<string>("unpaid");
  const [totalPrice, setTotalPrice] = useState<string>("");
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const mountedRef = useRef(true);

  // Load order on mount
  useEffect(() => {
    mountedRef.current = true;

    const loadOrder = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        const { data, error } = await supabase
          .from("orders")
          .select("*")
          .eq("id", id)
          .single();

        if (error || !data) {
          console.error("Error loading order:", error);
          setErrorMsg("We couldn’t load this order. Please try again.");
          setOrder(null);
          return;
        }

        const o = data as OrderType;
        if (!mountedRef.current) return;
        setOrder(o);

        setStatus(o.status || "pending");
        setPaymentStatus(o.payment_status || "unpaid");
        setTotalPrice(typeof o.total_price === "number" ? String(o.total_price) : "");
        setIsDirty(false);
      } catch (err) {
        console.error("Unexpected error loading order:", err);
        setErrorMsg("An unexpected error occurred while loading the order.");
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    loadOrder();

    return () => {
      mountedRef.current = false;
    };
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!order) return;
    if (!isDirty) return;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validate totalPrice input
    let parsedTotal: number | null = null;
    if (totalPrice.trim() !== "") {
      parsedTotal = Number.parseFloat(totalPrice);
      if (!Number.isFinite(parsedTotal)) {
        setErrorMsg("Please enter a valid total price or leave it empty.");
        setSaving(false);
        return;
      }
    }

    try {
      const { error } = await supabase
        .from("orders")
        .update({
          status,
          payment_status: paymentStatus,
          total_price: parsedTotal,
        })
        .eq("id", order.id);

      if (error) {
        console.error("Error saving order:", error);
        setErrorMsg("There was a problem saving your changes.");
      } else {
        setSuccessMsg("Order updated.");
        setIsDirty(false);
      }
    } catch (err) {
      console.error("Unexpected error saving order:", err);
      setErrorMsg("An unexpected error occurred while saving.");
    } finally {
      setSaving(false);
    }
  }, [order, status, paymentStatus, totalPrice, isDirty]);

  const eventDate = order?.event_date ?? order?.due_date ?? null;

  // mark dirty when any editable value differs from original order
  useEffect(() => {
    if (!order) {
      setIsDirty(false);
      return;
    }

    const originalTotal = typeof order.total_price === "number" ? String(order.total_price) : "";
    const dirty = status !== (order.status || "pending") ||
      paymentStatus !== (order.payment_status || "unpaid") ||
      totalPrice !== originalTotal;

    setIsDirty(dirty);
  }, [status, paymentStatus, totalPrice, order]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={() => router.back()}
            className="text-xs text-gray-500 hover:text-gray-800 mb-1"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-semibold">
            Order detail
            {order?.customer_name ? ` – ${order.customer_name}` : ""}
          </h1>
          {order?.id && (
            <p className="text-xs text-gray-500 mt-1">Order ID: {order.id}</p>
          )}
        </div>

        <Link
          href="/admin/orders"
          className="text-xs px-3 py-1.5 rounded-full border border-gray-300 hover:bg-gray-100"
        >
          View all orders
        </Link>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div
          className="mb-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
          role="alert"
          aria-live="assertive"
        >
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          className="mb-4 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800"
          role="status"
          aria-live="polite"
        >
          {successMsg}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-600">Loading order…</p>
      ) : !order ? (
        <p className="text-sm text-gray-600">Order not found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-[2fr,1.4fr]">
          {/* LEFT: read-only detail */}
          <section className="space-y-4">
            {/* Customer */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-semibold mb-3 uppercase tracking-wide text-gray-500">
                Customer
              </h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Name</dt>
                  <dd className="text-gray-900">{order.customer_name || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Email</dt>
                  <dd className="text-gray-900">{order.customer_email || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="text-gray-900">{order.customer_phone || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Created</dt>
                  <dd className="text-gray-900">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString()
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Event */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-semibold mb-3 uppercase tracking-wide text-gray-500">
                Event
              </h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Event type</dt>
                  <dd className="text-gray-900">{order.event_type || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Event date</dt>
                  <dd className="text-gray-900">
                    {eventDate
                      ? new Date(eventDate).toLocaleDateString()
                      : "—"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Product / package</dt>
                  <dd className="text-gray-900">{order.product_type || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Budget range</dt>
                  <dd className="text-gray-900">{order.budget_range || "—"}</dd>
                </div>
              </dl>
            </div>

            {/* Notes */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-semibold mb-3 uppercase tracking-wide text-gray-500">
                Notes
              </h2>
              <p className="text-sm text-gray-800 whitespace-pre-wrap">
                {order.notes || "No additional notes."}
              </p>
            </div>
          </section>

          {/* RIGHT: editable admin controls */}
          <section className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-semibold mb-3 uppercase tracking-wide text-gray-500">
                Admin controls
              </h2>

              <div className="space-y-3 text-sm">
                {/* Status */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Order status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Payment status */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Payment status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    {PAYMENT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Total price */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Total price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  These fields are only visible in your admin portal.
                </p>
                <button
                  onClick={handleSave}
                  disabled={saving || !isDirty}
                  className="inline-flex items-center rounded-full bg-purple-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-purple-700 disabled:opacity-60"
                  aria-disabled={saving || !isDirty}
                >
                  {saving ? "Saving…" : isDirty ? "Save changes" : "No changes"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
