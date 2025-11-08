import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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

// This function will later integrate with ML models for predictions
// Currently returns sample data for electricity consumption analysis
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const dataType = url.searchParams.get('type') || 'monthly';

    console.log(`Fetching electricity data of type: ${dataType}`);

    let responseData: any;

    if (dataType === 'monthly') {
      // Monthly consumption data for charts
      // TODO: Replace with actual database query and ML predictions
      responseData = {
        chartData: [
          { month: "Jan", usage: 450, cost: 67 },
          { month: "Feb", usage: 380, cost: 57 },
          { month: "Mar", usage: 520, cost: 78 },
          { month: "Apr", usage: 490, cost: 73 },
          { month: "May", usage: 610, cost: 91 },
          { month: "Jun", usage: 720, cost: 108 },
        ] as ElectricityDataPoint[],
        stats: {
          currentUsage: 720,
          monthlyCost: 108,
          averageDaily: 24,
          billingDays: 12,
        }
      };
    } else if (dataType === 'history') {
      // Historical billing records
      // TODO: Replace with actual database query
      responseData = {
        records: [
          { date: "June 2024", usage: "720 kWh", cost: "$108.00", status: "Paid" },
          { date: "May 2024", usage: "610 kWh", cost: "$91.50", status: "Paid" },
          { date: "April 2024", usage: "490 kWh", cost: "$73.50", status: "Paid" },
          { date: "March 2024", usage: "520 kWh", cost: "$78.00", status: "Paid" },
          { date: "February 2024", usage: "380 kWh", cost: "$57.00", status: "Paid" },
          { date: "January 2024", usage: "450 kWh", cost: "$67.50", status: "Paid" },
        ] as HistoryRecord[],
        summary: {
          totalUsage: 3170,
          totalCost: 475.50,
          averageMonthlyCost: 79.25,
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
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
