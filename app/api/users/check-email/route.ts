import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "@/lib/services";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const existingUser = await UsersService.getByEmail(email);

    if (existingUser) {
      return NextResponse.json(
        { exists: true, message: "Email already exists" },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { exists: false, message: "Email is available" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Check email error:', error);
    return NextResponse.json(
      { message: error.message || "Failed to check email" },
      { status: 500 }
    );
  }
}
