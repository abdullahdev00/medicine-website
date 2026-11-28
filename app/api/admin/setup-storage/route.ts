import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-client";

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseServerClient();
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      return NextResponse.json(
        { message: "Error listing buckets", error: listError.message },
        { status: 500 }
      );
    }

    const bucketExists = buckets?.some(bucket => bucket.name === 'product-images');

    if (bucketExists) {
      return NextResponse.json({
        message: "Bucket already exists",
        bucket: 'product-images',
      });
    }

    const { data, error: createError } = await supabase.storage.createBucket('product-images', {
      public: true,
      allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
      fileSizeLimit: 5242880, // 5MB
    });

    if (createError) {
      return NextResponse.json(
        { message: "Error creating bucket", error: createError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Bucket created successfully",
      bucket: 'product-images',
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Failed to setup storage" },
      { status: 500 }
    );
  }
}
