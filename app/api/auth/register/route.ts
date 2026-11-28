import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";
import { UsersService } from "@/lib/services";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertUserSchema.parse(body);

    if (!validatedData.password) {
      return NextResponse.json(
        { message: "Password is required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();
    const { data, error } = await client.auth.signUp({
      email: validatedData.email.toLowerCase().trim(),
      password: validatedData.password,
      options: {
        data: {
          full_name: validatedData.fullName,
        },
      },
    });

    if (error) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { message: "Registration failed" },
        { status: 400 }
      );
    }

    // Sync user profile to public.users table
    const userProfile = await UsersService.syncFromAuth(
      data.user.id,
      data.user.email!,
      validatedData.fullName
    );

    const requiresVerification = !data.session && !data.user.email_confirmed_at;

    return NextResponse.json({
      ...(userProfile || {}),
      user: data.user,
      session: data.session,
      message: requiresVerification
        ? "Verification code sent to email"
        : "Registration successful!",
      requiresVerification,
      isConfirmed: !requiresVerification,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Register API error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Validation error", errors: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
