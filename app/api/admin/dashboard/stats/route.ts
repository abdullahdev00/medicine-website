import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-middleware";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin();

    const client = getSupabaseServerClient();

    const [
      { count: totalUsers },
      { count: totalOrders },
      { count: pendingOrdersCount },
      { count: pendingPaymentsCount },
      { data: deliveredOrders },
      { data: recentOrdersData },
    ] = await Promise.all([
      client.from('users').select('*', { count: 'exact', head: true }),
      client.from('orders').select('*', { count: 'exact', head: true }),
      client.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      client.from('payment_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      client.from('orders').select('total_price').eq('status', 'delivered'),
      client
        .from('orders')
        .select('id, user_id, status, total_price, payment_method, created_at, users(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    const totalRevenue = (deliveredOrders || []).reduce(
      (sum, o) => sum + Number(o.total_price || 0),
      0
    );

    const recentOrders = (recentOrdersData || []).map((o: any) => ({
      id: o.id,
      userId: o.user_id,
      status: o.status,
      totalPrice: Number(o.total_price || 0),
      paymentMethod: o.payment_method,
      createdAt: o.created_at,
      userName: o.users?.full_name || 'Customer',
      userEmail: o.users?.email || '',
    }));

    return NextResponse.json({
      totalUsers: totalUsers || 0,
      totalOrders: totalOrders || 0,
      totalRevenue,
      pendingOrders: pendingOrdersCount || 0,
      pendingPayments: pendingPaymentsCount || 0,
      recentOrders,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ message: "Failed to fetch stats" }, { status: 500 });
  }
}
