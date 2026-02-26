import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = supabaseAdmin();
  
  // Generate ticket number and tracking token
  const ticketNum = `RT-${Date.now().toString(36).toUpperCase()}`;
  const trackingToken = randomBytes(8).toString('hex');
  
  const { data, error } = await db.from('jobs').insert({
    ...body,
    ticket_number: ticketNum,
    tracking_token: trackingToken,
  }).select('*, customers(name, phone, email)').single();
  
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  
  // Create initial status history entry
  await db.from('status_history').insert({
    job_id: data.id,
    status: 'checked-in',
    note: 'Device checked in'
  });
  
  return NextResponse.json(data, { status: 201 });
}

export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get('shop_id');
  const status = req.nextUrl.searchParams.get('status');
  const db = supabaseAdmin();
  
  let q = db.from('jobs').select('*, customers(name, phone, email)').order('created_at', { ascending: false });
  if (shopId) q = q.eq('shop_id', shopId);
  if (status) q = q.eq('status', status);
  
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
