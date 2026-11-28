import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const client = getSupabaseServerClient();

    if (body.isDefault) {
      const { data: current } = await client
        .from("addresses")
        .select("user_id")
        .eq("id", id)
        .single();

      if (current) {
        await client
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", current.user_id);
      }
    }

    const updated = await UsersService.updateAddress(id, {
      label: body.label || body.title,
      address: body.address || body.full_address,
      city: body.city,
      province: body.province,
      postal_code: body.postalCode || body.postal_code,
      is_default: body.isDefault,
    });

    if (!updated) {
      return NextResponse.json(
        { message: "Address not found or update failed" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: updated.id,
      userId: updated.user_id,
      label: updated.label,
      address: updated.address,
      city: updated.city,
      province: updated.province,
      postalCode: updated.postal_code,
      isDefault: updated.is_default,
      createdAt: updated.created_at,
    });
  } catch (error: any) {
    console.error("Update address error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update address" },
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
    const success = await UsersService.deleteAddress(id);

    if (!success) {
      return NextResponse.json(
        { message: "Failed to delete address" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Address deleted" });
  } catch (error: any) {
    console.error("Delete address error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to delete address" },
      { status: 500 }
    );
  }
}
