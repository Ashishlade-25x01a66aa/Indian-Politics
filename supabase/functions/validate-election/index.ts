// Supabase Edge Function: Server-side Election Validation & Turn Audit
// Deploy with: supabase functions deploy validate-election

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ValidationRequest {
  sessionId: string;
  electionType: 'MLA' | 'MP';
  stateId?: string;
  totalSeats: number;
  partySeats: Record<string, number>;
  budgetSpentLakhs: number;
  availableFundsLakhs: number;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload: ValidationRequest = await req.json();

    // Validate seat conservation
    const seatSum = Object.values(payload.partySeats).reduce((acc, v) => acc + v, 0);
    const seatsValid = seatSum === payload.totalSeats && payload.totalSeats > 0;
    const budgetValid = payload.budgetSpentLakhs >= 0 && payload.budgetSpentLakhs <= payload.availableFundsLakhs + 0.01;
    const majorityMark = Math.floor(payload.totalSeats / 2) + 1;

    const valid = seatsValid && budgetValid;

    return new Response(
      JSON.stringify({
        valid,
        majorityMark,
        seatSum,
        reasons: [
          ...(!seatsValid ? [`Seat sum (${seatSum}) does not equal total seats (${payload.totalSeats})`] : []),
          ...(!budgetValid ? ['Campaign expenditure exceeds available party funds'] : []),
        ],
        validatedAt: new Date().toISOString(),
        userId: user.id,
      }),
      {
        status: valid ? 200 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
