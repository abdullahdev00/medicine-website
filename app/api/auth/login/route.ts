import { NextRequest, NextResponse } from "next/server";
import { AdminService, UsersService } from "@/lib/services";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    
    // 1. First check if this is an admin login
    const admin = await AdminService.login(cleanEmail, password);
    if (admin) {
      return NextResponse.json({ ...admin, userType: "admin" });
    }
    
    // 2. Otherwise authenticate via Supabase Auth
    const client = getSupabaseServerClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { message: error?.message || "Invalid credentials" },
        { status: 401 }
      );
    }

    // 3. Ensure profile in public.users is synced
    let userProfile = await UsersService.getById(data.user.id);
    if (!userProfile) {
      userProfile = await UsersService.syncFromAuth(
        data.user.id,
        cleanEmail,
        data.user.user_metadata?.full_name
      );
    }

    return NextResponse.json({
      ...(userProfile || {}),
      userType: "user",
      session: data.session,
      token: data.session?.access_token,
      refreshToken: data.session?.refresh_token,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Failed to log in" },
      { status: 500 }
    );
  }
}
