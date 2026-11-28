import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { OrdersService, UsersService, WalletService } from "@/lib/services";
import { inMemoryCart } from "@/lib/cart/in-memory-cart";

const insertOrderSchema = z.object({
  userId: z.string().uuid(),
  products: z.array(
    z.object({
      productId: z.string().optional(),
      id: z.string().optional(),
      name: z.string(),
      quantity: z.number().min(1),
      price: z.union([z.string(), z.number()]),
      variantName: z.string().optional(),
      variant: z.string().optional(),
    })
  ),
  totalPrice: z.union([z.string(), z.number()]),
  deliveryAddress: z.string(),
  paymentMethod: z.string(),
  paidFromWallet: z.union([z.string(), z.number()]).optional().default("0"),
  status: z.string().optional().default("pending"),
});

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

    const orders = await OrdersService.getByUserId(userId);
    return NextResponse.json(orders);
  } catch (error: any) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertOrderSchema.parse(body);

    const paidFromWallet = Number(validatedData.paidFromWallet || 0);

    // If paid from wallet, verify balance
    if (paidFromWallet > 0) {
      const user = await UsersService.getById(validatedData.userId);

      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        );
      }

      if (user.walletBalance < paidFromWallet) {
        return NextResponse.json(
          { message: "Insufficient wallet balance" },
          { status: 400 }
        );
      }

      // Deduct from user's wallet
      await UsersService.update(validatedData.userId, {
        wallet_balance: user.walletBalance - paidFromWallet,
      });
    }

    const order = await OrdersService.create({
      userId: validatedData.userId,
      products: validatedData.products,
      totalPrice: validatedData.totalPrice,
      deliveryAddress: validatedData.deliveryAddress,
      paymentMethod: validatedData.paymentMethod,
      paidFromWallet,
      status: validatedData.status || "pending",
    });

    if (!order) {
      return NextResponse.json(
        { message: "Failed to create order" },
        { status: 500 }
      );
    }

    // Record wallet transaction
    if (paidFromWallet > 0) {
      await WalletService.createTransaction({
        user_id: validatedData.userId,
        type: "debit",
        amount: paidFromWallet,
        description: `Payment for Order #${order.id.slice(0, 8)}`,
        order_id: order.id,
        status: "completed",
      });
    }

    // Clear user's cart
    inMemoryCart.clear(validatedData.userId);

    return NextResponse.json(order, { status: 201 });
  } catch (error: any) {
    console.error("Create order error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Validation error", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}
