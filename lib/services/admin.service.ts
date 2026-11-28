import { getSupabaseServerClient } from '@/lib/supabase-client';
import bcrypt from 'bcrypt';
import type { AdminRow, AdminInsert, ActivityLogRow, ActivityLogInsert, PaymentRequestRow } from '@/types/database';

export class AdminService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  static async getByEmail(email: string): Promise<AdminRow | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('admins')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (error || !data) return null;
    return data;
  }

  static async getById(id: string): Promise<AdminRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('admins').select('*').eq('id', id).single();
    if (error || !data) return null;
    return data;
  }

  static async login(email: string, password: string): Promise<Omit<AdminRow, 'password'> | null> {
    const admin = await this.getByEmail(email);
    if (!admin) return null;

    if (!admin.is_active) {
      console.warn('Admin account is disabled:', email);
      return null;
    }

    let isValid = false;
    try {
      isValid = await bcrypt.compare(password, admin.password);
    } catch {
      isValid = false;
    }

    // Fallback if password was stored as plain text
    if (!isValid && admin.password === password) {
      isValid = true;
    }

    if (!isValid) return null;

    await this.updateLastLogin(admin.id);
    const { password: _, ...adminWithoutPassword } = admin;
    return adminWithoutPassword;
  }

  static async updateLastLogin(id: string): Promise<void> {
    const client = this.getClient();
    await client
      .from('admins')
      .update({ last_login: new Date().toISOString() })
      .eq('id', id);
  }

  static async logActivity(payload: ActivityLogInsert): Promise<ActivityLogRow | null> {
    const client = this.getClient();
    const { data, error } = await client.from('activity_logs').insert(payload).select().single();
    if (error || !data) return null;
    return data;
  }

  static async getActivityLogs(limit = 50): Promise<ActivityLogRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return [];
    return data || [];
  }

  static async getDashboardStats() {
    const client = this.getClient();

    const [
      { count: usersCount },
      { count: ordersCount },
      { count: productsCount },
      { data: ordersData }
    ] = await Promise.all([
      client.from('users').select('*', { count: 'exact', head: true }),
      client.from('orders').select('*', { count: 'exact', head: true }),
      client.from('products').select('*', { count: 'exact', head: true }),
      client.from('orders').select('total_price, status'),
    ]);

    const totalRevenue = (ordersData || []).reduce((sum, order) => sum + Number(order.total_price || 0), 0);
    const pendingOrders = (ordersData || []).filter(order => order.status === 'pending').length;

    return {
      totalUsers: usersCount || 0,
      totalOrders: ordersCount || 0,
      totalProducts: productsCount || 0,
      totalRevenue,
      pendingOrders,
    };
  }

  static async getAllPaymentRequests(): Promise<PaymentRequestRow[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('payment_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }

  static async updatePaymentRequestStatus(
    id: string,
    status: string,
    adminNotes?: string,
    rejectionReason?: string
  ): Promise<PaymentRequestRow | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('payment_requests')
      .update({
        status,
        admin_notes: adminNotes || null,
        rejection_reason: rejectionReason || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;
    return data;
  }

  static async getAllPartners() {
    const client = this.getClient();
    const { data, error } = await client
      .from('partners')
      .select('*, users(full_name, email, phone_number)')
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  }
}
