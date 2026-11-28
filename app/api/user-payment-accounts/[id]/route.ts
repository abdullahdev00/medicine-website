import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const client = getSupabaseServerClient();

    const updateData: any = {};
    if (body.accountName) updateData.account_name = body.accountName;
    if (body.accountNumber || body.raastId) updateData.raast_id = body.accountNumber || body.raastId;
    if (body.isDefault !== undefined) updateData.is_default = body.isDefault;

    if (body.isDefault) {
      const { data: current } = await client
        .from("user_payment_accounts")
        .select("user_id")
        .eq("id", id)
        .single();

      if (current) {
        await client
          .from("user_payment_accounts")
          .update({ is_default: false })
          .eq("user_id", current.user_id);
      }
    }

    const { data: account, error } = await client
      .from("user_payment_accounts")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error || !account) {
      return NextResponse.json(
        { message: "Account not found or update failed" },
        { status: 404 }
      );
    }

    return NextResponse.json(account);
  } catch (error: any) {
    console.error("Update payment account error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update account" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = getSupabaseServerClient();
    const { error } = await client
      .from("user_payment_accounts")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { message: "Failed to delete account" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Account deleted" });
  } catch (error: any) {
    console.error("Delete payment account error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to delete account" },
      { status: 500 }
    );
  }
}
