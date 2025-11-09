import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.80.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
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

    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Fetch user's electricity data from database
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

    const { data: recentUsage } = await supabase
      .from('electricity_usage')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .order('hour', { ascending: false })
      .limit(24);

    const electricityData = {
      currentMonth: {
        total_cost: billing?.total_cost || 0,
        total_kwh: billing?.total_kwh || 0,
        peak_cost: billing?.peak_cost || 0,
        normal_cost: billing?.normal_cost || 0,
      },
      recentUsage: recentUsage || [],
    };

    console.log("AI Energy Advisor request received for user:", user.id);

    // System prompt with electricity analysis context
    const systemPrompt = `You are an intelligent energy advisor AI that analyzes electricity consumption patterns and provides personalized recommendations.

CURRENT ELECTRICITY DATA:
${JSON.stringify(electricityData, null, 2)}

YOUR CAPABILITIES:
1. Analyze electricity usage patterns from historical data
2. Identify peak usage times and cost-saving opportunities
3. Recommend optimal times for high-energy activities (cooking, laundry, charging devices)
4. Suggest energy-saving strategies based on usage patterns
5. Predict potential savings from behavioral changes
6. Calculate ROI for energy-efficient appliances

ANALYSIS GUIDELINES:
- Consider time-of-use pricing (peak hours typically 4 PM - 9 PM are most expensive)
- Off-peak hours (10 PM - 6 AM) usually have 40-60% lower rates
- Mid-peak hours (6 AM - 4 PM & 9 PM - 10 PM) have moderate rates
- Each 100 kWh reduction can save approximately $15-20/month
- Cooking uses ~1-3 kWh per meal (electric stove/oven)
- Washing machine: 0.3-2 kWh per load
- Dryer: 2-5 kWh per load
- Dishwasher: 1-2 kWh per cycle

RECOMMENDATION STYLE:
- Be specific with times and estimated savings
- Provide actionable steps
- Use data from their usage patterns
- Give percentage-based comparisons
- Suggest gradual changes for easy adoption

Always base your recommendations on the actual electricity data provided and be specific about potential savings.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming AI response");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (e) {
    console.error("AI Energy Advisor error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
