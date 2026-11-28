import { NextRequest, NextResponse } from "next/server";
import { WalletService } from "@/lib/services";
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

    const accounts = await WalletService.getUserPaymentAccounts(userId);
    return NextResponse.json(accounts);
  } catch (error: any) {
    console.error("Get user payment accounts error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch user payment accounts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.userId || !body.accountName || (!body.raastId && !body.accountNumber)) {
      return NextResponse.json(
        { message: "User ID, Account Name, and Raast ID are required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();

    if (body.isDefault) {
      await client
        .from("user_payment_accounts")
        .update({ is_default: false })
        .eq("user_id", body.userId);
    }

    const created = await WalletService.createUserPaymentAccount({
      user_id: body.userId,
      account_name: body.accountName,
      raast_id: body.raastId || body.accountNumber,
      is_default: Boolean(body.isDefault),
    });

    if (!created) {
      return NextResponse.json(
        { message: "Failed to create account" },
        { status: 500 }
      );
    }

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    console.error("Create user payment account error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create account" },
      { status: 500 }
    );
  }
}
