import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-middleware";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";
    const offset = (page - 1) * limit;

    const client = getSupabaseServerClient();
    let query = client
      .from('users')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone_number.ilike.%${search}%`);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('Admin users fetch error:', error);
      return NextResponse.json({ users: [], total: 0, page, totalPages: 0 });
    }

    const users = (data || []).map((u: any) => ({
      id: u.id,
      fullName: u.full_name,
      email: u.email,
      phoneNumber: u.phone_number || '',
      walletBalance: Number(u.wallet_balance || 0),
      isPartner: Boolean(u.is_partner),
      status: u.is_partner ? 'Partner' : 'Active',
      createdAt: u.created_at,
    }));

    return NextResponse.json({
      users,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin users error:", error);
    return NextResponse.json({ message: "Failed to fetch users" }, { status: 500 });
  }
}
