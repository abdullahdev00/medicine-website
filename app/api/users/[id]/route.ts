import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await UsersService.getById(id);

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber || "",
      whatsappNumber: user.whatsappNumber || "",
      address: user.address || "",
      city: user.city || "",
      province: user.province || "",
      postalCode: user.postalCode || "",
      profileCompleted: Boolean(user.phoneNumber),
      affiliateCode: user.affiliateCode || "",
      walletBalance: user.walletBalance,
      totalEarnings: user.totalEarnings,
      pendingEarnings: user.pendingEarnings,
      isPartner: user.isPartner,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to get user" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updated = await UsersService.update(id, {
      full_name: body.fullName,
      phone_number: body.phoneNumber,
      whatsapp_number: body.whatsappNumber,
      address: body.address,
      city: body.city,
      province: body.province,
      postal_code: body.postalCode,
      affiliate_code: body.affiliateCode,
      wallet_balance: body.walletBalance !== undefined ? Number(body.walletBalance) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ message: "Failed to update user" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}
