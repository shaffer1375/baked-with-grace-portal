// app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import AdminNav from "./AdminNav";

type Order = {
  id: string;
  customer_name?: string;
  customer_email?: string;
  event_type?: string;
  event_date?: string | null;
  status?: string;
  created_at?: string;
};

type DashboardStats = {
  totalOrders: number;
  totalProducts: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMsg(null);

      // Total orders
      const { count: ordersCount, error: ordersError } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true });

      // Total products
      const { count: productsCount, error: productsError } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true });

      // Recent orders
      const { data: recent, error: recentError } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      if (ordersError || productsError || recentError) {
        console.error("Error loading dashboard data:", {
          ordersError,
          productsError,
          recentError,
        });
        setErrorMsg("We could not load everything. Try refreshing the page.");
      }

      setStats({
        totalOrders: ordersCount ?? 0,
        totalProducts: productsCount ?? 0,
      });

      setRecentOrders((recent as Order[]) || []);
      setLoading(false);
    };

    load();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-[#150c10] to-black text-gray-100">
      <AdminNav />

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-10 space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-pink-200/80 mb-1">
              Baked with Grace
            </p>
            <h1 className="text-3xl font-semibold">Admin dashboard</h1>
            <p className="text-xs md:text-sm text-gray-300 mt-1 max-w-xl">
              A quick overview of your orders and products so you can keep
              celebrations running smoothly.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 md:justify-end">
            <Link
              href="/order"
              className="inline-flex items-center gap-1 rounded-full border border-pink-100/60 bg-black/40 px-4 py-2 text-xs md:text-sm text-pink-100 hover:bg-pink-100/10 transition-colors"
            >
              View public order form →
            </Link>
          </div>
        </header>

        {/* Error message if any */}
        {errorMsg && (
          <div className="rounded-xl border border-red-400/60 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Stat cards */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400">
              Total orders
            </p>
            <p className="mt-2 text-3xl font-semibold text-pink-100">
              {loading ? "…" : stats.totalOrders}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              All inquiries submitted through your form.
            </p>
            <Link
              href="/admin/orders"
              className="mt-3 inline-block text-[11px] text-pink-200 hover:text-pink-100 underline"
            >
              Go to orders
            </Link>
          </div>

          <div className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400">
              Active products
            </p>
            <p className="mt-2 text-3xl font-semibold text-pink-100">
              {loading ? "…" : stats.totalProducts}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Items currently available on your menu.
            </p>
            <Link
              href="/admin/products"
              className="mt-3 inline-block text-[11px] text-pink-200 hover:text-pink-100 underline"
            >
              Manage products
            </Link>
          </div>

          <div className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4 flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400">
                Quick links
              </p>
              <p className="mt-2 text-xs text-gray-300">
                Jump straight into the most used areas.
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/menu"
                className="text-[11px] px-3 py-1.5 rounded-full border border-pink-100/40 text-pink-100 hover:bg-pink-100/10"
              >
                Public menu
              </Link>
              <Link
                href="/admin/products/new"
                className="text-[11px] px-3 py-1.5 rounded-full border border-pink-100/40 text-pink-100 hover:bg-pink-100/10"
              >
                New product
              </Link>
              <Link
                href="/admin/orders"
                className="text-[11px] px-3 py-1.5 rounded-full border border-pink-100/40 text-pink-100 hover:bg-pink-100/10"
              >
                Orders inbox
              </Link>
            </div>
          </div>
        </section>

        {/* Recent orders + Today focus */}
        <section className="grid gap-4 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)]">
          <div className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4 md:p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-pink-100">
                Recent orders
              </h2>
              <Link
                href="/admin/orders"
                className="text-[11px] text-pink-200 hover:text-pink-100 underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-gray-400">Loading…</p>
            ) : recentOrders.length === 0 ? (
              <p className="text-xs text-gray-400">
                No orders yet. Once someone submits your form, they will appear
                here.
              </p>
            ) : (
              <ul className="divide-y divide-pink-100/15">
                {recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-pink-50 truncate">
                        {order.customer_name || "Unknown customer"}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {order.event_type || "Event"}
                        {order.event_date &&
                          ` · ${new Date(
                            order.event_date
                          ).toLocaleDateString()}`}
                      </p>
                      {order.customer_email && (
                        <p className="text-[11px] text-gray-500 truncate">
                          {order.customer_email}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-[11px] text-pink-200 hover:text-pink-100 underline shrink-0"
                    >
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-pink-100/20 bg-black/40 backdrop-blur-sm p-4 md:p-5">
            <h2 className="text-sm font-semibold text-pink-100 mb-2">
              Today focus
            </h2>
            <p className="text-xs text-gray-300 mb-3">
              Use this as a quick check in when you sit down to work.
            </p>
            <ul className="text-xs text-gray-300 list-disc list-inside space-y-1.5">
              <li>Review any new inquiries in the orders inbox.</li>
              <li>Confirm dates and send follow ups for this week.</li>
              <li>Update or feature any seasonal products on the menu.</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
