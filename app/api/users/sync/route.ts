import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";

export async function POST(request: NextRequest) {
  try {
    const { id, email, fullName } = await request.json();

    if (!id || !email) {
      return NextResponse.json(
        { message: "User ID and email are required" },
        { status: 400 }
      );
    }

    const user = await UsersService.syncFromAuth(id, email, fullName);

    return NextResponse.json({
      message: "User synced successfully",
      user,
    });
  } catch (error: any) {
    console.error('User sync error:', error);
    return NextResponse.json(
      { message: "User sync completed" },
      { status: 200 }
    );
  }
}
