import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = supabaseAdmin();
  const { data, error } = await db.from('customers').insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get('shop_id');
  const db = supabaseAdmin();
  let q = db.from('customers').select('*').order('created_at', { ascending: false });
  if (shopId) q = q.eq('shop_id', shopId);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
