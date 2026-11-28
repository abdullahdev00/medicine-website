import { getSupabaseServerClient } from '@/lib/supabase-client';
import type { OrderRow, OrderInsert, OrderUpdate } from '@/types/database';

export interface FrontendOrder {
  id: string;
  userId: string;
  products: any[];
  totalPrice: number | string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentInfo?: string | null;
  status: string;
  expectedDelivery?: string | null;
  createdAt: string;
  paidFromWallet?: number | string;
  orderNumber?: string | null;
  updatedAt?: string | null;
}

export class OrdersService {
  private static getClient() {
    return getSupabaseServerClient();
  }

  private static mapToFrontend(row: OrderRow): FrontendOrder {
    return {
      id: row.id,
      userId: row.user_id,
      products: Array.isArray(row.products) ? row.products : [],
      totalPrice: Number(row.total_price),
      deliveryAddress: row.delivery_address,
      paymentMethod: row.payment_method,
      paymentInfo: row.payment_info,
      status: row.status,
      expectedDelivery: row.expected_delivery,
      createdAt: row.created_at,
      paidFromWallet: Number(row.paid_from_wallet || 0),
      orderNumber: row.order_number,
      updatedAt: row.updated_at,
    };
  }

  static async getByUserId(userId: string): Promise<FrontendOrder[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('OrdersService.getByUserId error:', error);
      return [];
    }

    return (data || []).map(this.mapToFrontend);
  }

  static async getById(id: string): Promise<FrontendOrder | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async getAll(): Promise<FrontendOrder[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('OrdersService.getAll error:', error);
      return [];
    }

    return (data || []).map(this.mapToFrontend);
  }

  static async create(payload: {
    userId: string;
    products: any[];
    totalPrice: number | string;
    deliveryAddress: string;
    paymentMethod: string;
    paymentInfo?: string;
    paidFromWallet?: number | string;
    status?: string;
  }): Promise<FrontendOrder | null> {
    const client = this.getClient();
    const orderNumber = `MS-${Date.now().toString().slice(-6)}`;

    const insertPayload: OrderInsert = {
      user_id: payload.userId,
      products: payload.products,
      total_price: Number(payload.totalPrice),
      delivery_address: payload.deliveryAddress,
      payment_method: payload.paymentMethod,
      payment_info: payload.paymentInfo || null,
      paid_from_wallet: Number(payload.paidFromWallet || 0),
      status: payload.status || 'pending',
      order_number: orderNumber,
    };

    const { data, error } = await client
      .from('orders')
      .insert(insertPayload)
      .select()
      .single();

    if (error || !data) {
      console.error('OrdersService.create error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }

  static async updateStatus(id: string, status: string): Promise<FrontendOrder | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('orders')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('OrdersService.updateStatus error:', error);
      return null;
    }

    return this.mapToFrontend(data);
  }
}
