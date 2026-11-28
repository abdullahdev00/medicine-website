import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-middleware";
import { ProductsService } from "@/lib/services";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await ProductsService.getById(id);
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await verifyAdmin();
    const { id } = await params;
    const productData = await request.json();

    const updated = await ProductsService.update(id, {
      name: productData.name,
      description: productData.description,
      category_id: productData.categoryId,
      images: productData.images || (productData.imageUrl ? [productData.imageUrl] : undefined),
      image_url: (productData.images && productData.images[0]) || productData.imageUrl,
      price: productData.price ? Number(productData.price) : undefined,
      rating: productData.rating ? Number(productData.rating) : undefined,
      variants: productData.variants,
      in_stock: productData.inStock,
    });

    if (!updated) {
      return NextResponse.json({ message: "Product not found or update failed" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Update product error:", error);
    return NextResponse.json({ message: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await verifyAdmin();
    const { id } = await params;
    const success = await ProductsService.delete(id);

    if (!success) {
      return NextResponse.json({ message: "Failed to delete product" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Delete product error:", error);
    return NextResponse.json({ message: "Failed to delete product" }, { status: 500 });
  }
}
