import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = supabaseAdmin();
  
  const { data: job, error } = await db.from('jobs')
    .select('id, ticket_number, device_type, issue_description, status, estimated_cost, estimated_completion, created_at, updated_at')
    .eq('tracking_token', token)
    .single();
  
  if (error || !job) return NextResponse.json({ error: 'Repair ticket not found' }, { status: 404 });
  
  const { data: history } = await db.from('status_history')
    .select('*')
    .eq('job_id', job.id)
    .order('created_at', { ascending: true });
  
  return NextResponse.json({ job, history: history || [] });
}
