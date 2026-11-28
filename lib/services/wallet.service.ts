import { getSupabaseServerClient } from '@/lib/supabase-client';
import type { 
  WalletTransactionRow, WalletTransactionInsert, 
  PaymentAccountRow, UserPaymentAccountRow, UserPaymentAccountInsert,
  VoucherRow, WishlistItemRow, WishlistItemInsert 
} from '@/types/database';

export class WalletService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  static async getTransactions(userId: string): Promise<WalletTransactionRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('wallet_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async createTransaction(payload: WalletTransactionInsert): Promise<WalletTransactionRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('wallet_transactions').insert(payload).select().single();
    if (error || !data) return null;
    return data;
  }

  static async getPaymentAccounts(): Promise<PaymentAccountRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('payment_accounts')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async getUserPaymentAccounts(userId: string): Promise<UserPaymentAccountRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('user_payment_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async createUserPaymentAccount(payload: UserPaymentAccountInsert): Promise<UserPaymentAccountRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('user_payment_accounts').insert(payload).select().single();
    if (error || !data) return null;
    return data;
  }

  static async deleteUserPaymentAccount(id: string): Promise<boolean> {
    const client = this.getClient();
    const { error } = await client.from('user_payment_accounts').delete().eq('id', id);
    return !error;
  }

  static async getActiveVouchers(): Promise<VoucherRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('vouchers')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async getWishlist(userId: string) {
    const client = this.getClient();
    const { data, error } = await client
      .from('wishlist_items')
      .select('*, products(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async addToWishlist(userId: string, productId: string): Promise<WishlistItemRow | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('wishlist_items')
      .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' })
      .select()
      .single();

    if (error || !data) return null;
    return data;
  }

  static async removeFromWishlist(id: string): Promise<boolean> {
    const client = this.getClient();
    const { error } = await client.from('wishlist_items').delete().eq('id', id);
    return !error;
  }
}
