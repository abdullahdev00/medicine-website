import { getSupabaseServerClient } from '@/lib/supabase-client';
import type { ProductRow, ProductInsert, ProductUpdate } from '@/types/database';

export interface FrontendProduct {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  images: string[];
  rating: number;
  variants: Array<{ name: string; price: string; wholesalePrice?: string }>;
  inStock: boolean;
  createdAt: string;
  price?: number;
}

export class ProductsService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  private static mapToFrontend(row: ProductRow): FrontendProduct {
    const rawVariants = Array.isArray(row.variants) ? row.variants : [];
    const variants = rawVariants.map((v: any) => ({
      name: String(v.name || ''),
      price: String(v.price || ''),
      wholesalePrice: v.wholesalePrice ? String(v.wholesalePrice) : undefined,
    }));

    return {
      id: row.id,
      name: row.name,
      description: row.description || '',
      categoryId: row.category_id,
      images: Array.isArray(row.images) ? row.images : (row.image_url ? [row.image_url] : []),
      rating: Number(row.rating || 0),
      variants,
      inStock: Boolean(row.in_stock),
      createdAt: row.created_at,
      price: Number(row.price || 0),
    };
  }

  static async getAll(categoryId?: string): Promise<FrontendProduct[]> {
    const client = this.getClient();
    let query = client.from('products').select('*').order('created_at', { ascending: false });

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query;
    if (error) {
      console.error('ProductsService.getAll error:', error);
      return [];
    }

    return (data || []).map(this.mapToFrontend);
  }

  static async getById(id: string): Promise<FrontendProduct | null> {
    const client = this.getClient();
    const { data, error } = await client.from('products').select('*').eq('id', id).single();

    if (error || !data) {
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async getByCategory(categoryId: string): Promise<FrontendProduct[]> {
    return this.getAll(categoryId);
  }

  static async create(payload: Partial<ProductInsert> & { categoryId?: string }): Promise<FrontendProduct | null> {
    const client = this.getClient();
    const insertPayload: ProductInsert = {
      name: payload.name || '',
      description: payload.description || '',
      category_id: payload.category_id || payload.categoryId || '',
      image_url: payload.image_url || (payload.images && payload.images[0]) || '',
      images: payload.images || [],
      price: payload.price || 0,
      rating: payload.rating || 0,
      variants: (payload.variants as any) || [],
      in_stock: payload.in_stock !== undefined ? payload.in_stock : true,
    };

    const { data, error } = await client.from('products').insert(insertPayload).select().single();
    if (error || !data) {
      console.error('ProductsService.create error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async update(id: string, payload: Partial<ProductUpdate> & { categoryId?: string }): Promise<FrontendProduct | null> {
    const client = this.getClient();
    const updatePayload: ProductUpdate = {};

    if (payload.name !== undefined) updatePayload.name = payload.name;
    if (payload.description !== undefined) updatePayload.description = payload.description;
    if (payload.category_id !== undefined) updatePayload.category_id = payload.category_id;
    if (payload.categoryId !== undefined) updatePayload.category_id = payload.categoryId;
    if (payload.image_url !== undefined) updatePayload.image_url = payload.image_url;
    if (payload.images !== undefined) updatePayload.images = payload.images;
    if (payload.price !== undefined) updatePayload.price = payload.price;
    if (payload.rating !== undefined) updatePayload.rating = payload.rating;
    if (payload.variants !== undefined) updatePayload.variants = payload.variants as any;
    if (payload.in_stock !== undefined) updatePayload.in_stock = payload.in_stock;

    const { data, error } = await client.from('products').update(updatePayload).eq('id', id).select().single();
    if (error || !data) {
      console.error('ProductsService.update error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async delete(id: string): Promise<boolean> {
    const client = this.getClient();
    const { error } = await client.from('products').delete().eq('id', id);
    if (error) {
      console.error('ProductsService.delete error:', error);
      return false;
    }
    return true;
  }
}
