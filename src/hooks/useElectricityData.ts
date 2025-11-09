import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const BACKEND_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/electricity-data`;

export interface ElectricityDataPoint {
  month: string;
  usage: number;
  cost: number;
}

export interface ElectricityStats {
  currentUsage: number;
  monthlyCost: number;
  averageDaily: number;
  billingDays: number;
}

export interface HistoryRecord {
  date: string;
  usage: string;
  cost: string;
  status: string;
}

export interface HistorySummary {
  totalUsage: number;
  totalCost: number;
  averageMonthlyCost: number;
}

export const useMonthlyElectricityData = () => {
  return useQuery({
    queryKey: ["electricity-data", "monthly"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${BACKEND_URL}?type=monthly`, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch monthly electricity data");
      }
      const data = await response.json();
      return {
        chartData: data.chartData as ElectricityDataPoint[],
        stats: data.stats as ElectricityStats,
      };
    },
  });
};

export const useElectricityHistory = () => {
  return useQuery({
    queryKey: ["electricity-data", "history"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${BACKEND_URL}?type=history`, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch electricity history");
      }
      const data = await response.json();
      return {
        records: data.records as HistoryRecord[],
        summary: data.summary as HistorySummary,
      };
    },
  });
};
