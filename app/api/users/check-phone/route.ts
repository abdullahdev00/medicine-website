import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, whatsappNumber } = await request.json();
    const client = getSupabaseServerClient();

    const results = {
      phoneExists: false,
      whatsappExists: false,
      message: '',
    };

    if (phoneNumber) {
      const { data } = await client
        .from('users')
        .select('id')
        .eq('phone_number', phoneNumber)
        .limit(1);

      if (data && data.length > 0) {
        results.phoneExists = true;
      }
    }

    if (whatsappNumber) {
      const { data } = await client
        .from('users')
        .select('id')
        .eq('whatsapp_number', whatsappNumber)
        .limit(1);

      if (data && data.length > 0) {
        results.whatsappExists = true;
      }
    }

    return NextResponse.json(results);
  } catch (error: any) {
    console.error('Phone check error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to check phone number" },
      { status: 500 }
    );
  }
}
