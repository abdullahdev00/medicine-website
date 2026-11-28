import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";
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

    const addresses = await UsersService.getAddresses(userId);

    const transformed = addresses.map((addr) => ({
      id: addr.id,
      userId: addr.user_id,
      label: addr.label,
      address: addr.address,
      city: addr.city,
      province: addr.province,
      postalCode: addr.postal_code,
      isDefault: addr.is_default,
      createdAt: addr.created_at,
    }));

    return NextResponse.json(transformed);
  } catch (error: any) {
    console.error("Get addresses error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch addresses" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.userId || !body.address || !body.city) {
      return NextResponse.json(
        { message: "User ID, address, and city are required" },
        { status: 400 }
      );
    }

    const client = getSupabaseServerClient();

    if (body.isDefault) {
      await client
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", body.userId);
    }

    const created = await UsersService.createAddress({
      user_id: body.userId,
      label: body.label || body.title || "Home",
      address: body.address || body.full_address,
      city: body.city,
      province: body.province || "Federal",
      postal_code: body.postalCode || body.postal_code || "44000",
      is_default: Boolean(body.isDefault),
    });

    if (!created) {
      return NextResponse.json(
        { message: "Failed to create address" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        id: created.id,
        userId: created.user_id,
        label: created.label,
        address: created.address,
        city: created.city,
        province: created.province,
        postalCode: created.postal_code,
        isDefault: created.is_default,
        createdAt: created.created_at,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create address error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create address" },
      { status: 500 }
    );
  }
}
