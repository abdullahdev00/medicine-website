import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-middleware";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const status = searchParams.get("status") || "";
    const search = searchParams.get("search") || "";
    const offset = (page - 1) * limit;

    const client = getSupabaseServerClient();
    let query = client
      .from('partners')
      .select('*, users(full_name, email, phone_number)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }
    if (search) {
      query = query.ilike('business_name', `%${search}%`);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('Admin partners fetch error:', error);
      return NextResponse.json({ partners: [], total: 0, page, totalPages: 0 });
    }

    const partnersList = (data || []).map((p: any) => ({
      id: p.id,
      userId: p.user_id,
      userName: p.users?.full_name || 'Partner',
      userEmail: p.users?.email || '',
      userPhone: p.users?.phone_number || '',
      businessName: p.business_name,
      businessType: p.business_type,
      status: p.status,
      commissionRate: Number(p.commission_rate || 10),
      totalSales: Number(p.total_sales || 0),
      totalOrders: 0,
      totalCommissions: (Number(p.total_sales || 0) * Number(p.commission_rate || 10)) / 100,
      createdAt: p.created_at,
    }));

    return NextResponse.json({
      partners: partnersList,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin partners error:", error);
    return NextResponse.json({ message: "Failed to fetch partners" }, { status: 500 });
  }
}
