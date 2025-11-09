import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface UsageData {
  date: string;
  hour: number;
  kwh: number;
  peak_hour: boolean;
}

export const useAddElectricityUsage = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (usage: UsageData) => {
      const { data, error } = await supabase.functions.invoke('electricity-usage', {
        body: usage
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["electricity-data"] });
      toast({
        title: "Usage Added",
        description: "Your electricity usage has been recorded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });
};

export const useElectricityUsageHistory = (date?: string) => {
  return useQuery({
    queryKey: ["electricity-usage", date],
    queryFn: async () => {
      const url = date 
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/electricity-usage?date=${date}`
        : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/electricity-usage`;

      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch usage history");
      }

      const result = await response.json();
      return result.data;
    },
  });
};
