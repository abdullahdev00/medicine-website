import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { message: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();
    const { data, error } = await client.auth.verifyOtp({
      email,
      token: otp,
      type: 'signup',
    });

    if (error) {
      console.error('OTP verification error:', error);
      return NextResponse.json(
        { message: error.message || "Invalid verification code" },
        { status: 400 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { message: "Verification failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.user_metadata?.full_name,
        isConfirmed: true,
      },
      session: data.session,
    });
  } catch (error: any) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to verify code" },
      { status: 500 }
    );
  }
}
