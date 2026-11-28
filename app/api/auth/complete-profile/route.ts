import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      phoneNumber,
      whatsappNumber,
      address,
      city,
      province,
      postalCode,
      referredBy,
    } = body;

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    const updatedUser = await UsersService.update(userId, {
      phone_number: phoneNumber || null,
      whatsapp_number: whatsappNumber || null,
      address: address || null,
      city: city || null,
      province: province || null,
      postal_code: postalCode || null,
      referred_by: referredBy || null,
    });

    if (address && city) {
      await UsersService.createAddress({
        user_id: userId,
        label: 'Home',
        address,
        city,
        province: province || 'Federal',
        postal_code: postalCode || '44000',
        is_default: true,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Profile completed successfully!",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error('Complete profile API error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to complete profile" },
      { status: 500 }
    );
  }
}
