import { NextRequest, NextResponse } from "next/server";
import { WalletService } from "@/lib/services";

export async function GET(request: NextRequest) {
  try {
    const accounts = await WalletService.getPaymentAccounts();

    const transformed = accounts.map((a) => ({
      id: a.id,
      method: a.method,
      accountName: a.account_name,
      accountNumber: a.account_number,
      isActive: a.is_active,
      createdAt: a.created_at,
    }));

    return NextResponse.json(transformed);
  } catch (error: any) {
    console.error("Get payment accounts error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch payment accounts" },
      { status: 500 }
    );
  }
}
