import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.80.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ElectricityDataPoint {
  month: string;
  usage: number;
  cost: number;
}

interface HistoryRecord {
  date: string;
  usage: string;
  cost: string;
  status: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const url = new URL(req.url);
    const dataType = url.searchParams.get('type') || 'monthly';

    console.log(`Fetching electricity data of type: ${dataType} for user: ${user.id}`);

    let responseData: any;

    if (dataType === 'monthly') {
      // Get current month billing data
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1;
      const currentYear = currentDate.getFullYear();

      const { data: billing } = await supabase
        .from('billing')
        .select('*')
        .eq('user_id', user.id)
        .eq('month', currentMonth)
        .eq('year', currentYear)
        .maybeSingle();

      // Get last 6 months of billing data for chart
      const { data: monthlyData } = await supabase
        .from('billing')
        .select('*')
        .eq('user_id', user.id)
        .order('year', { ascending: false })
        .order('month', { ascending: false })
        .limit(6);

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const chartData = (monthlyData || []).reverse().map(record => ({
        month: monthNames[record.month - 1],
        usage: record.total_kwh,
        cost: record.total_cost,
      }));

      responseData = {
        chartData,
        stats: {
          currentUsage: billing?.total_kwh || 0,
          monthlyCost: billing?.total_cost || 0,
          averageDaily: billing ? (billing.total_kwh / 30).toFixed(1) : 0,
          billingDays: currentDate.getDate(),
        }
      };
    } else if (dataType === 'history') {
      // Get all billing history
      const { data: billingHistory } = await supabase
        .from('billing')
        .select('*')
        .eq('user_id', user.id)
        .order('year', { ascending: false })
        .order('month', { ascending: false });

      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      
      const records = (billingHistory || []).map(record => ({
        date: `${monthNames[record.month - 1]} ${record.year}`,
        usage: `${record.total_kwh} kWh`,
        cost: `$${record.total_cost.toFixed(2)}`,
        status: 'Paid',
      }));

      const totalUsage = (billingHistory || []).reduce((sum, record) => sum + record.total_kwh, 0);
      const totalCost = (billingHistory || []).reduce((sum, record) => sum + record.total_cost, 0);
      const averageMonthlyCost = billingHistory && billingHistory.length > 0 
        ? totalCost / billingHistory.length 
        : 0;

      responseData = {
        records,
        summary: {
          totalUsage,
          totalCost,
          averageMonthlyCost,
        }
      };
    } else {
      throw new Error(`Unknown data type: ${dataType}`);
    }

    console.log(`Successfully fetched ${dataType} electricity data`);

    return new Response(
      JSON.stringify(responseData),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in electricity-data function:', error);
    const status = error instanceof Error && error.message === 'Unauthorized' ? 401 : 500;
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
