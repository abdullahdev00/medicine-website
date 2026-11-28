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
    const userId = searchParams.get("userId") || "";
    const offset = (page - 1) * limit;

    const client = getSupabaseServerClient();
    let query = client
      .from('payment_requests')
      .select('*, users(full_name, email, phone_number)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }
    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('Admin payment requests fetch error:', error);
      return NextResponse.json({ requests: [], total: 0, page, totalPages: 0 });
    }

    const requests = (data || []).map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      userName: r.users?.full_name || 'User',
      userEmail: r.users?.email || '',
      type: r.type,
      amount: Number(r.amount || 0),
      status: r.status,
      paymentMethod: r.payment_method,
      receiptUrl: r.receipt_url,
      rejectionReason: r.rejection_reason,
      adminNotes: r.admin_notes,
      orderId: r.order_id,
      orderData: r.order_data,
      paymentAccountId: r.payment_account_id,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    return NextResponse.json({
      requests,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin payment requests error:", error);
    return NextResponse.json({ message: "Failed to fetch requests" }, { status: 500 });
  }
}
