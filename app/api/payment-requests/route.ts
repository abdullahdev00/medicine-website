import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { message: "userId is required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();
    const { data: requests, error } = await client
      .from("payment_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get payment requests error:", error);
      return NextResponse.json(
        { message: "Failed to fetch payment requests" },
        { status: 500 }
      );
    }

    return NextResponse.json(requests || []);
  } catch (error: any) {
    console.error("Get payment requests error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch payment requests" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.userId || !body.amount) {
      return NextResponse.json(
        { message: "User ID and amount are required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();
    const { data, error } = await client
      .from("payment_requests")
      .insert({
        user_id: body.userId,
        amount: Number(body.amount),
        type: body.type || "deposit",
        payment_method: body.paymentMethod || null,
        payment_account_id: body.paymentAccountId || null,
        user_payment_account_id: body.userPaymentAccountId || null,
        receipt_url: body.receiptUrl || null,
        status: body.status || "pending",
        order_id: body.orderId || null,
        order_data: body.orderData || null,
      })
      .select()
      .single();

    if (error || !data) {
      console.error("Create payment request error:", error);
      return NextResponse.json(
        { message: "Failed to create payment request" },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error("Create payment request error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create payment request" },
      { status: 500 }
    );
  }
}
