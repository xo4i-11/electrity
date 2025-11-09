import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.80.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    if (req.method === 'POST') {
      const { date, hour, kwh, peak_hour } = await req.json();
      
      if (!date || hour === undefined || !kwh) {
        throw new Error('Missing required fields: date, hour, kwh');
      }

      // Calculate cost (example rates: peak $0.20/kWh, normal $0.15/kWh)
      const ratePerKwh = peak_hour ? 0.20 : 0.15;
      const cost = kwh * ratePerKwh;

      // Insert usage data
      const { data: usage, error: usageError } = await supabase
        .from('electricity_usage')
        .insert({
          user_id: user.id,
          date,
          hour,
          kwh,
          cost,
          peak_hour: peak_hour || false,
        })
        .select()
        .single();

      if (usageError) throw usageError;

      // Update billing for the month
      const usageDate = new Date(date);
      const month = usageDate.getMonth() + 1;
      const year = usageDate.getFullYear();
      const resetDate = new Date(year, month - 1, 1);

      // Get existing billing record
      const { data: existingBilling } = await supabase
        .from('billing')
        .select('*')
        .eq('user_id', user.id)
        .eq('month', month)
        .eq('year', year)
        .maybeSingle();

      if (existingBilling) {
        // Update existing billing
        const { error: billingError } = await supabase
          .from('billing')
          .update({
            total_cost: existingBilling.total_cost + cost,
            total_kwh: existingBilling.total_kwh + kwh,
            peak_cost: peak_hour ? existingBilling.peak_cost + cost : existingBilling.peak_cost,
            normal_cost: !peak_hour ? existingBilling.normal_cost + cost : existingBilling.normal_cost,
          })
          .eq('id', existingBilling.id);

        if (billingError) throw billingError;
      } else {
        // Create new billing record
        const { error: billingError } = await supabase
          .from('billing')
          .insert({
            user_id: user.id,
            month,
            year,
            total_cost: cost,
            total_kwh: kwh,
            peak_cost: peak_hour ? cost : 0,
            normal_cost: !peak_hour ? cost : 0,
            reset_date: resetDate.toISOString().split('T')[0],
          });

        if (billingError) throw billingError;
      }

      console.log(`Usage data added for user ${user.id}: ${kwh} kWh at ${hour}:00`);

      return new Response(
        JSON.stringify({ success: true, usage }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    } else if (req.method === 'GET') {
      const url = new URL(req.url);
      const date = url.searchParams.get('date');

      let query = supabase
        .from('electricity_usage')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .order('hour', { ascending: false });

      if (date) {
        query = query.eq('date', date);
      }

      const { data, error } = await query.limit(100);

      if (error) throw error;

      return new Response(
        JSON.stringify({ data }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    throw new Error('Method not allowed');

  } catch (error) {
    console.error('Error in electricity-usage function:', error);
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
