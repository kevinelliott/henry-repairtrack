import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get('shop_id');
  if (!shopId) return NextResponse.json({ error: 'shop_id required' }, { status: 400 });
  
  const db = supabaseAdmin();
  
  // Get job types with stats
  const { data: jobTypes } = await db.from('job_types')
    .select('*')
    .eq('shop_id', shopId)
    .order('total_revenue', { ascending: false });
  
  // Get all completed jobs for time analysis
  const { data: jobs } = await db.from('jobs')
    .select('*')
    .eq('shop_id', shopId)
    .eq('status', 'picked-up');
  
  // Calculate per-type profitability
  const analysis = (jobTypes || []).map(jt => {
    const totalCost = Number(jt.total_parts_cost) + Number(jt.total_labor_cost);
    const profit = Number(jt.total_revenue) - totalCost;
    const margin = jt.total_revenue > 0 ? (profit / Number(jt.total_revenue)) * 100 : 0;
    const avgProfit = jt.job_count > 0 ? profit / jt.job_count : 0;
    
    // Classification: High Margin + High Volume = Star, etc.
    return {
      ...jt,
      total_cost: totalCost,
      total_profit: profit,
      profit_margin: Math.round(margin * 10) / 10,
      avg_profit_per_job: Math.round(avgProfit * 100) / 100,
    };
  });
  
  // Classify using median splits
  if (analysis.length >= 2) {
    const medianMargin = analysis.map(a => a.profit_margin).sort((a, b) => a - b)[Math.floor(analysis.length / 2)];
    const medianVolume = analysis.map(a => a.job_count).sort((a, b) => a - b)[Math.floor(analysis.length / 2)];
    
    for (const a of analysis) {
      const highMargin = a.profit_margin >= medianMargin;
      const highVolume = a.job_count >= medianVolume;
      if (highMargin && highVolume) {
        (a as Record<string, unknown>).classification = '⭐ Star';
        (a as Record<string, unknown>).recommendation = 'Keep doing these — high profit, high demand. Consider raising prices slightly.';
      } else if (highMargin && !highVolume) {
        (a as Record<string, unknown>).classification = '🧩 Puzzle';
        (a as Record<string, unknown>).recommendation = 'Great margins but low volume. Market these more aggressively.';
      } else if (!highMargin && highVolume) {
        (a as Record<string, unknown>).classification = '🐴 Workhorse';
        (a as Record<string, unknown>).recommendation = 'Lots of demand but low margin. Raise prices or cut parts costs.';
      } else {
        (a as Record<string, unknown>).classification = '🐕 Dog';
        (a as Record<string, unknown>).recommendation = 'Low margin, low demand. Consider dropping or restructuring this service.';
      }
    }
  }
  
  // Summary stats
  const totalRevenue = analysis.reduce((s, a) => s + Number(a.total_revenue), 0);
  const totalProfit = analysis.reduce((s, a) => s + a.total_profit, 0);
  const totalJobs = analysis.reduce((s, a) => s + a.job_count, 0);
  const activeJobs = jobs?.filter(j => j.status !== 'picked-up').length || 0;
  
  return NextResponse.json({
    summary: {
      total_revenue: totalRevenue,
      total_profit: totalProfit,
      overall_margin: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 1000) / 10 : 0,
      total_completed_jobs: totalJobs,
      active_jobs: activeJobs,
      job_type_count: analysis.length,
    },
    job_types: analysis,
  });
}
