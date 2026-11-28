import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AdminService } from "@/lib/services";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const adminId = cookieStore.get("admin-id")?.value;
    const adminEmail = cookieStore.get("admin-email")?.value;

    if (!adminId || !adminEmail) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    const admin = await AdminService.getById(adminId);

    if (!admin || admin.email !== adminEmail || !admin.is_active) {
      return NextResponse.json(
        { message: "Invalid session" },
        { status: 401 }
      );
    }

    const { password: _, ...adminWithoutPassword } = admin;

    return NextResponse.json({
      isAdmin: true,
      user: adminWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
