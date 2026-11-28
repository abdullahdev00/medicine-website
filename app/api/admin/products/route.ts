import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-middleware";
import { getSupabaseServerClient } from "@/lib/supabase-client";
import { ProductsService } from "@/lib/services";

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const inStock = searchParams.get("inStock");
    const offset = (page - 1) * limit;

    const client = getSupabaseServerClient();
    let query = client
      .from('products')
      .select('*, categories(name)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }
    if (inStock === "true") {
      query = query.eq('in_stock', true);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('Admin products fetch error:', error);
      return NextResponse.json({
        products: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      });
    }

    const products = (data || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      categoryId: p.category_id,
      categoryName: p.categories?.name || 'General',
      images: Array.isArray(p.images) ? p.images : (p.image_url ? [p.image_url] : []),
      rating: Number(p.rating || 0),
      variants: Array.isArray(p.variants) ? p.variants : [],
      inStock: Boolean(p.in_stock),
      createdAt: p.created_at,
      price: Number(p.price || 0),
    }));

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin products error:", error);
    return NextResponse.json({ message: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await verifyAdmin();

    const productData = await request.json();

    if (!productData.name || !productData.categoryId) {
      return NextResponse.json(
        { message: "Name and category are required" },
        { status: 400 }
      );
    }

    if (!productData.variants || productData.variants.length === 0) {
      return NextResponse.json(
        { message: "At least one variant is required" },
        { status: 400 }
      );
    }

    const created = await ProductsService.create({
      name: productData.name,
      description: productData.description || '',
      category_id: productData.categoryId,
      images: productData.images || (productData.imageUrl ? [productData.imageUrl] : []),
      image_url: (productData.images && productData.images[0]) || productData.imageUrl || '',
      price: Number(productData.price || productData.variants[0]?.price || 0),
      rating: Number(productData.rating || 0),
      variants: productData.variants,
      in_stock: productData.inStock !== false,
    });

    if (!created) {
      return NextResponse.json({ message: "Failed to create product" }, { status: 500 });
    }

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("Create product error:", error);
    return NextResponse.json({ message: "Failed to create product" }, { status: 500 });
  }
}
