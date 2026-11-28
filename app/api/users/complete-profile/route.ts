import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";

export async function POST(request: NextRequest) {
  try {
    const profileData = await request.json();
    const userId = profileData.userId;

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    const updatedUser = await UsersService.update(userId, {
      phone_number: profileData.phoneNumber || null,
      whatsapp_number: profileData.whatsappNumber || null,
      address: profileData.address || null,
      city: profileData.city || null,
      province: profileData.province || null,
      postal_code: profileData.postalCode || null,
      referred_by: profileData.referredBy || null,
    });

    if (profileData.address && profileData.city) {
      await UsersService.createAddress({
        user_id: userId,
        label: 'Home',
        address: profileData.address,
        city: profileData.city,
        province: profileData.province || 'Federal',
        postal_code: profileData.postalCode || '44000',
        is_default: true,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Profile completed successfully",
      profile: updatedUser,
    });
  } catch (error: any) {
    console.error("Complete profile API error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to complete profile" },
      { status: 500 }
    );
  }
}
