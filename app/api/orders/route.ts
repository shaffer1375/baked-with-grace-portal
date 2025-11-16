// app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

// GET /api/orders  (for future admin dashboard)
export async function GET() {
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, customer_name, event_type, status, due_date, total_price, delivery_option'
    )
    .order('due_date', { ascending: true });

  if (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/orders  (called by order form)
export async function POST(req: Request) {
  const body = await req.json();

  const {
    customer_name,
    customer_email,
    customer_phone,
    event_type,
    due_date,
    servings,
    flavor,
    filling,
    theme,
    delivery_option,
    delivery_address,
    delivery_city,
    delivery_zip,
    notes,
    productId,
  } = body;

  if (!customer_name || !due_date) {
    return NextResponse.json(
      { error: 'Name and event date are required.' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('orders')
    .insert([
      {
        customer_name,
        customer_email,
        customer_phone,
        event_type,
        due_date,
        servings,
        flavor,
        filling,
        theme,
        delivery_option,
        delivery_address,
        delivery_city,
        delivery_zip,
        notes,
        product_id: productId || null,
        status: 'quote',
        source: 'website',
        payment_status: 'pending',
        total_price: null, // will be set once you quote or integrate Stripe
      },
    ])
    .select('id')
    .single();

  if (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}
