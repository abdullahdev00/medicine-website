import { getSupabaseServerClient } from '@/lib/supabase-client';
import type { CategoryRow, CategoryInsert } from '@/types/database';

export class CategoriesService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  static async getAll(): Promise<CategoryRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('CategoriesService.getAll error:', error);
      return [];
    }

    return data || [];
  }

  static async getById(id: string): Promise<CategoryRow | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('categories')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  }

  static async create(payload: CategoryInsert): Promise<CategoryRow | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('categories')
      .insert(payload)
      .select()
      .single();

    if (error || !data) {
      console.error('CategoriesService.create error:', error);
      return null;
    }

    return data;
  }
}
