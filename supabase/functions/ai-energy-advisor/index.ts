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

interface GeminiMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface ElectricityData {
  currentMonth: {
    total_cost: number;
    total_kwh: number;
    peak_cost: number;
    normal_cost: number;
  };
  recentUsage: ElectricityUsage[];
}

interface ElectricityUsage {
  date: string;
  hour: number;
  [key: string]: any; // for other potential fields
}

interface BillingData {
  total_cost: number;
  total_kwh: number;
  peak_cost: number;
  normal_cost: number;
  user_id: string;
  month: number;
  year: number;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts: Array<{
        text?: string;
      }>;
    };
  }>;
}

interface StreamController {
  enqueue(chunk: Uint8Array): void;
  close(): void;
  error(e: Error): void;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader: string | null = req.headers.get('Authorization');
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

    const { messages }: { messages: Message[] } = await req.json();
    const GEMINI_API_KEY: string | undefined = Deno.env.get("GEMINI_API_KEY");

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    // Fetch user's electricity data from database
    const currentDate: Date = new Date();
    const currentMonth: number = currentDate.getMonth() + 1;
    const currentYear: number = currentDate.getFullYear();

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

    const electricityData: ElectricityData = {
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
    const systemPrompt: string = `You are an intelligent energy advisor AI that analyzes electricity consumption patterns and provides personalized recommendations.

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

    // Convert messages from OpenAI format to Gemini format
    const geminiMessages: GeminiMessage[] = [];

    // Handle system prompt as initial user/model exchange
    geminiMessages.push({
      role: 'user',
      parts: [{ text: systemPrompt }]
    });
    geminiMessages.push({
      role: 'model',
      parts: [{ text: 'I understand. I will act as an intelligent energy advisor and analyze the electricity data you\'ve provided to give personalized recommendations.' }]
    });

    // Convert remaining messages
    for (const msg of messages) {
      if (msg.role !== 'system') {
        geminiMessages.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }
    }

    // Make request to Gemini API
    const geminiResponse: Response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:streamGenerateContent?key=${GEMINI_API_KEY}&alt=sse`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: geminiMessages,
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      if (geminiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText: string = await geminiResponse.text();
      console.error("Gemini API error:", geminiResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: "Gemini API error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming AI response from Gemini");

    // Transform Gemini SSE stream to OpenAI-compatible SSE format
    const reader: ReadableStreamDefaultReader<Uint8Array> | undefined = geminiResponse.body?.getReader();
    const encoder: TextEncoder = new TextEncoder();
    const decoder: TextDecoder = new TextDecoder();

    const stream: ReadableStream = new ReadableStream({
      async start(controller: StreamController) {
        try {
          if (!reader) {
            controller.close();
            return;
          }

          let buffer: string = '';

          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              // Send final done message
              controller.enqueue(encoder.encode('data: [DONE]\n\n'));
              controller.close();
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines: string[] = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const jsonStr: string = line.slice(6).trim();
                  if (jsonStr === '[DONE]') {
                    continue;
                  }

                  const data: GeminiResponse = JSON.parse(jsonStr);

                  // Extract text from Gemini response format
                  if (data.candidates && data.candidates[0]?.content?.parts) {
                    const text: string = data.candidates[0].content.parts
                      .map((part: { text?: string }) => part.text || '')
                      .join('');

                    if (text) {
                      // Convert to OpenAI-compatible SSE format
                      const sseData = {
                        choices: [{
                          delta: {
                            content: text
                          }
                        }]
                      };
                      controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify(sseData)}\n\n`)
                      );
                    }
                  }
                } catch (e) {
                  console.error("Error parsing Gemini SSE data:", e);
                }
              }
            }
          }
        } catch (e) {
          console.error("Stream error:", e);
          controller.error(e as Error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive"
      },
    });

  } catch (e) {
    console.error("AI Energy Advisor error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
