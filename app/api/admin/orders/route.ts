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
      .from('orders')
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
      console.error('Admin orders fetch error:', error);
      return NextResponse.json({ orders: [], total: 0, page, totalPages: 0 });
    }

    const orders = (data || []).map((o: any) => ({
      id: o.id,
      userId: o.user_id,
      userName: o.users?.full_name || 'Customer',
      userEmail: o.users?.email || '',
      userPhone: o.users?.phone_number || '',
      products: o.products || [],
      totalPrice: Number(o.total_price || 0),
      deliveryAddress: o.delivery_address,
      paymentMethod: o.payment_method,
      status: o.status,
      createdAt: o.created_at,
      expectedDelivery: o.expected_delivery,
      orderNumber: o.order_number,
    }));

    return NextResponse.json({
      orders,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin orders error:", error);
    return NextResponse.json({ message: "Failed to fetch orders" }, { status: 500 });
  }
}
