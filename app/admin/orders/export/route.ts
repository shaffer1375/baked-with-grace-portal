// app/admin/orders/export/route.ts

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 0;

export async function GET(req: Request) {
  const supabase = createClient();
  const url = new URL(req.url);
  const status = (url.searchParams.get("status") || "all").toLowerCase();
  const q = (url.searchParams.get("q") || "").trim();

  const allowedStatus = ["all", "pending", "confirmed", "completed", "cancelled"];
  const statusFilter = allowedStatus.includes(status) ? status : "all";

  let query = supabase.from("orders").select("*").order("created_at", {
    ascending: false,
  });

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  if (q) {
    query = query.or(
      `client_name.ilike.%${q}%,client_email.ilike.%${q}%,event_type.ilike.%${q}%`
    );
  }

  const { data: orders, error } = await query;

  if (error) {
    console.error("Error exporting orders:", error);
    return NextResponse.json(
      { error: "Failed to export orders" },
      { status: 500 }
    );
  }

  const headers = [
    "id",
    "client_name",
    "client_email",
    "client_phone",
    "event_type",
    "event_date",
    "product_type",
    "status",
    "created_at",
  ];

  const rows = (orders || []).map((o: any) => [
    o.id,
    o.client_name || "",
    o.client_email || "",
    o.client_phone || "",
    o.event_type || "",
    o.event_date || "",
    o.product_type || "",
    o.status || "",
    o.created_at || "",
  ]);

  const csvLines = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((value) => {
          const v = String(value ?? "");
          if (v.includes(",") || v.includes('"') || v.includes("\n")) {
            return `"${v.replace(/"/g, '""')}"`;
          }
          return v;
        })
        .join(",")
    ),
  ];

  const csv = csvLines.join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orders.csv"',
    },
  });
}
