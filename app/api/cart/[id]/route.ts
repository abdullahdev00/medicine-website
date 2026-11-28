import { NextRequest, NextResponse } from "next/server";
import { ProductsService } from "@/lib/services";
import { inMemoryCart } from "@/lib/cart/in-memory-cart";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { message: "userId is required" },
        { status: 400 }
      );
    }

    const { id } = await params;
    const updatedCart = inMemoryCart.remove(userId, id);

    const cartWithProducts = await Promise.all(
      updatedCart.map(async (item: any) => {
        const product = await ProductsService.getById(item.productId);
        return product ? { ...item, product } : item;
      })
    );

    return NextResponse.json({ success: true, cart: cartWithProducts });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const { quantity } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { message: "userId is required" },
        { status: 400 }
      );
    }

    const { id } = await params;
    inMemoryCart.update(userId, id, quantity);
    const updatedCart = inMemoryCart.get(userId);

    const cartWithProducts = await Promise.all(
      updatedCart.map(async (item: any) => {
        const product = await ProductsService.getById(item.productId);
        return product ? { ...item, product } : item;
      })
    );

    return NextResponse.json({ success: true, cart: cartWithProducts });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
