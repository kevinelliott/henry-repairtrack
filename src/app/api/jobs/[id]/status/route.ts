import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

const STATUS_ORDER = ['checked-in', 'diagnosing', 'waiting-parts', 'in-repair', 'quality-check', 'ready', 'picked-up'];
const STATUS_LABELS: Record<string, string> = {
  'checked-in': '📦 Checked In',
  'diagnosing': '🔍 Diagnosing',
  'waiting-parts': '📋 Waiting for Parts',
  'in-repair': '🔧 In Repair',
  'quality-check': '✅ Quality Check',
  'ready': '🎉 Ready for Pickup',
  'picked-up': '👋 Picked Up',
};

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { status, note, actual_cost, parts_cost, labor_hours } = await req.json();
  const db = supabaseAdmin();
  
  if (!STATUS_ORDER.includes(status)) {
    return NextResponse.json({ error: `Invalid status. Valid: ${STATUS_ORDER.join(', ')}` }, { status: 400 });
  }
  
  // Update job
  const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (actual_cost !== undefined) updates.actual_cost = actual_cost;
  if (parts_cost !== undefined) updates.parts_cost = parts_cost;
  if (labor_hours !== undefined) updates.labor_hours = labor_hours;
  
  const { data: job, error } = await db.from('jobs').update(updates).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  
  // Add status history
  await db.from('status_history').insert({
    job_id: id,
    status,
    note: note || STATUS_LABELS[status] || status,
  });
  
  // If job is completed (picked-up), update job_types stats
  if (status === 'picked-up' && job) {
    const totalLabor = (job.labor_hours || 0) * (job.labor_rate || 75);
    const totalRevenue = job.actual_cost || job.estimated_cost || 0;
    
    // Upsert job type stats based on device_type
    const { data: existing } = await db.from('job_types')
      .select('*')
      .eq('shop_id', job.shop_id)
      .eq('name', job.device_type)
      .single();
    
    if (existing) {
      await db.from('job_types').update({
        job_count: existing.job_count + 1,
        total_revenue: Number(existing.total_revenue) + Number(totalRevenue),
        total_parts_cost: Number(existing.total_parts_cost) + Number(job.parts_cost || 0),
        total_labor_cost: Number(existing.total_labor_cost) + Number(totalLabor),
        avg_charge: (Number(existing.total_revenue) + Number(totalRevenue)) / (existing.job_count + 1),
        avg_parts_cost: (Number(existing.total_parts_cost) + Number(job.parts_cost || 0)) / (existing.job_count + 1),
        avg_labor_hours: (Number(existing.avg_labor_hours) * existing.job_count + Number(job.labor_hours || 0)) / (existing.job_count + 1),
      }).eq('id', existing.id);
    } else {
      await db.from('job_types').insert({
        shop_id: job.shop_id,
        name: job.device_type,
        job_count: 1,
        total_revenue: totalRevenue,
        total_parts_cost: job.parts_cost || 0,
        total_labor_cost: totalLabor,
        avg_charge: totalRevenue,
        avg_parts_cost: job.parts_cost || 0,
        avg_labor_hours: job.labor_hours || 0,
      });
    }
  }
  
  return NextResponse.json(job);
}
