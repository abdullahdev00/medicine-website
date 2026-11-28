import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/server/storage";
import { insertWishlistItemSchema } from "@shared/schema";
import { z } from "zod";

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

    const items = await storage.getWishlistItems(userId);
    const safeItems = Array.isArray(items) ? items : [];

    const itemsWithProducts = await Promise.all(
      safeItems.map(async (item: any) => {
        try {
          const productId = item.product_id || item.productId;
          const product = await storage.getProductById(productId);
          return {
            id: item.id,
            userId: item.user_id || item.userId,
            productId,
            product: product || null,
            createdAt: item.created_at || item.createdAt,
          };
        } catch (error) {
          console.error("Error fetching product:", error);
          return { ...item, product: null };
        }
      })
    );

    return NextResponse.json(itemsWithProducts);
  } catch (error: any) {
    console.error("Wishlist API error:", error);
    return NextResponse.json(
      { message: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertWishlistItemSchema.parse(body);
    const item = await storage.addToWishlist(validatedData);

    if (!item) {
      return NextResponse.json(
        { message: "Failed to add item to wishlist" },
        { status: 500 }
      );
    }

    return NextResponse.json(item, { status: 201 });
  } catch (error: any) {
    console.error("Wishlist POST API error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Validation error", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
