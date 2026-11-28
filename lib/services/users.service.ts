import { getSupabaseServerClient } from '@/lib/supabase-client';
import type { UserRow, UserInsert, UserUpdate, AddressRow, AddressInsert, AddressUpdate } from '@/types/database';

export interface FrontendUser {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  whatsappNumber?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  affiliateCode?: string | null;
  referredBy?: string | null;
  walletBalance: number;
  totalEarnings: number;
  pendingEarnings: number;
  isPartner: boolean;
  createdAt: string;
}

export class UsersService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  static mapToFrontend(row: UserRow): FrontendUser {
    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phoneNumber: row.phone_number,
      whatsappNumber: row.whatsapp_number,
      address: row.address,
      city: row.city,
      province: row.province,
      postalCode: row.postal_code,
      affiliateCode: row.affiliate_code,
      referredBy: row.referred_by,
      walletBalance: Number(row.wallet_balance || 0),
      totalEarnings: Number(row.total_earnings || 0),
      pendingEarnings: Number(row.pending_earnings || 0),
      isPartner: Boolean(row.is_partner),
      createdAt: row.created_at,
    };
  }

  static async getById(id: string): Promise<FrontendUser | null> {
    const client = this.getClient();
    const { data, error } = await client.from('users').select('*').eq('id', id).single();
    if (error || !data) return null;
    return this.mapToFrontend(data);
  }

  static async getByEmail(email: string): Promise<UserRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('users').select('*').eq('email', email.toLowerCase().trim()).single();
    if (error || !data) return null;
    return data;
  }

  static async getAll(): Promise<FrontendUser[]> {
    const client = this.getClient();
    const { data, error } = await client.from('users').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('UsersService.getAll error:', error);
      return [];
    }
    return (data || []).map(this.mapToFrontend);
  }

  static async create(payload: {
    id?: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    whatsappNumber?: string;
    address?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    referredBy?: string;
  }): Promise<FrontendUser | null> {
    const client = this.getClient();
    const affiliateCode = `MS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const insertPayload: UserInsert = {
      ...(payload.id ? { id: payload.id } : {}),
      full_name: payload.fullName,
      email: payload.email.toLowerCase().trim(),
      phone_number: payload.phoneNumber || null,
      whatsapp_number: payload.whatsappNumber || null,
      address: payload.address || null,
      city: payload.city || null,
      province: payload.province || null,
      postal_code: payload.postalCode || null,
      affiliate_code: affiliateCode,
      referred_by: payload.referredBy || null,
      wallet_balance: 0,
      total_earnings: 0,
      pending_earnings: 0,
      is_partner: false,
    };

    const { data, error } = await client.from('users').insert(insertPayload).select().single();
    if (error || !data) {
      console.error('UsersService.create error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async syncFromAuth(id: string, email: string, fullName?: string): Promise<FrontendUser | null> {
    const client = this.getClient();
    
    // Check if user already exists
    const existing = await this.getById(id);
    if (existing) {
      return existing;
    }

    // Also check by email to prevent duplicate email constraint violations
    const byEmail = await this.getByEmail(email);
    if (byEmail) {
      return this.mapToFrontend(byEmail);
    }

    const affiliateCode = `MS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const insertPayload: UserInsert = {
      id,
      email: email.toLowerCase().trim(),
      full_name: fullName || email.split('@')[0],
      affiliate_code: affiliateCode,
      wallet_balance: 0,
      total_earnings: 0,
      pending_earnings: 0,
      is_partner: false,
    };

    const { data, error } = await client.from('users').insert(insertPayload).select().single();
    if (error || !data) {
      console.error('UsersService.syncFromAuth error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async update(id: string, updates: Partial<UserUpdate>): Promise<FrontendUser | null> {
    const client = this.getClient();
    const { data, error } = await client.from('users').update(updates).eq('id', id).select().single();
    if (error || !data) {
      console.error('UsersService.update error:', error);
      return null;
    }
    return this.mapToFrontend(data);
  }

  // Address sub-service
  static async getAddresses(userId: string): Promise<AddressRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async createAddress(payload: AddressInsert): Promise<AddressRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('addresses').insert(payload).select().single();
    if (error || !data) return null;
    return data;
  }

  static async updateAddress(id: string, updates: Partial<AddressUpdate>): Promise<AddressRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('addresses').update(updates).eq('id', id).select().single();
    if (error || !data) return null;
    return data;
  }

  static async deleteAddress(id: string): Promise<boolean> {
    const client = this.getClient();
    const { error } = await client.from('addresses').delete().eq('id', id);
    return !error;
  }
}
