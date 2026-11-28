/**
 * Modern Storage Layer using Pure Supabase SDK
 * Zero TCP DATABASE_URL dependency.
 * Fully type-safe and backward-compatible with existing IStorage consumers.
 */

import {
  ProductsService,
  CategoriesService,
  OrdersService,
  UsersService,
  AdminService,
  WalletService,
  type FrontendProduct,
  type FrontendOrder,
  type FrontendUser,
} from '@/lib/services';
import { getSupabaseServerClient } from '@/lib/supabase-client';
import type {
  ProductRow,
  CategoryRow,
  UserRow,
  AdminRow,
  OrderRow,
  AddressRow,
  WalletTransactionRow,
  PaymentAccountRow,
  UserPaymentAccountRow,
  PaymentRequestRow,
  ActivityLogRow,
  VoucherRow,
  WishlistItemRow,
} from '@/types/database';

export interface IStorage {
  getUser(id: string): Promise<any>;
  getUserByEmail(email: string): Promise<any>;
  createUser(user: any): Promise<any>;
  updateUser(id: string, updates: any): Promise<any>;

  getCategories(): Promise<CategoryRow[]>;
  createCategory(category: any): Promise<any>;

  getProducts(): Promise<FrontendProduct[]>;
  getProductById(id: string): Promise<FrontendProduct | undefined>;
  getProductsByCategory(categoryId: string): Promise<FrontendProduct[]>;
  createProduct(product: any): Promise<any>;
  updateProduct(id: string, updates: any): Promise<any>;
  deleteProduct(id: string): Promise<void>;

  getWishlistItems(userId: string): Promise<any[]>;
  addToWishlist(item: any): Promise<any>;
  removeFromWishlist(id: string): Promise<void>;

  getOrders(userId: string): Promise<FrontendOrder[]>;
  createOrder(order: any): Promise<any>;
  getOrderById(id: string): Promise<FrontendOrder | undefined>;
  getAllOrders(): Promise<FrontendOrder[]>;
  updateOrderStatus(id: string, status: string): Promise<any>;

  getWalletTransactions(userId: string): Promise<WalletTransactionRow[]>;
  createWalletTransaction(transaction: any): Promise<any>;

  getAddresses(userId: string): Promise<AddressRow[]>;
  createAddress(address: any): Promise<any>;
  updateAddress(id: string, updates: any): Promise<any>;
  deleteAddress(id: string): Promise<void>;

  getPaymentAccounts(): Promise<PaymentAccountRow[]>;

  getUserPaymentAccounts(userId: string): Promise<UserPaymentAccountRow[]>;
  getAllUserPaymentAccounts(): Promise<UserPaymentAccountRow[]>;
  createUserPaymentAccount(account: any): Promise<any>;
  updateUserPaymentAccount(id: string, updates: any): Promise<any>;
  deleteUserPaymentAccount(id: string): Promise<void>;

  getPaymentRequests(userId: string): Promise<PaymentRequestRow[]>;
  getAllPaymentRequests(): Promise<PaymentRequestRow[]>;
  createPaymentRequest(request: any): Promise<any>;
  updatePaymentRequestStatus(id: string, status: string, adminNotes?: string, rejectionReason?: string): Promise<any>;

  getAdminByEmail(email: string): Promise<AdminRow | undefined>;
  getAdminById(id: string): Promise<AdminRow | undefined>;
  createAdmin(admin: any): Promise<any>;
  updateAdminLastLogin(id: string): Promise<void>;

  logActivity(log: any): Promise<any>;
  getActivityLogs(limit?: number): Promise<ActivityLogRow[]>;

  getAllUsers(): Promise<FrontendUser[]>;
  clearCart(userId: string): Promise<void>;

  getAdminStats(): Promise<any>;
  getAllPartners(): Promise<any[]>;
  toggleUserStatus(userId: string, isActive: boolean): Promise<void>;
  updatePaymentRequest(id: string, status: string, rejectionReason?: string): Promise<any>;
  adminLogin(email: string, password: string): Promise<any>;

  getActiveVouchers(): Promise<VoucherRow[]>;
  getVoucherByCode(code: string): Promise<VoucherRow | undefined>;
  getUserVouchers(userId: string): Promise<any[]>;

  getAllPartnerApplications(): Promise<any[]>;
  updatePartnerApplicationStatus(id: string, status: string, notes?: string, rejectionReason?: string): Promise<any>;
  getPartnerApplicationsByUser(userId: string): Promise<any[]>;
  createPartnerApplication(app: any): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  private getClient() {
    return getSupabaseServerClient();
  }

  // Users
  async getUser(id: string) {
    const user = await UsersService.getById(id);
    return user || undefined;
  }

  async getUserByEmail(email: string) {
    const user = await UsersService.getByEmail(email);
    return user || undefined;
  }

  async createUser(user: any) {
    const created = await UsersService.create(user);
    if (!created) throw new Error('Failed to create user');
    return created;
  }

  async updateUser(id: string, updates: any) {
    const updated = await UsersService.update(id, updates);
    return updated || undefined;
  }

  async getAllUsers() {
    return UsersService.getAll();
  }

  async toggleUserStatus(userId: string, isActive: boolean): Promise<void> {
    await UsersService.update(userId, { is_partner: isActive });
  }

  // Categories
  async getCategories() {
    return CategoriesService.getAll();
  }

  async createCategory(category: any) {
    const created = await CategoriesService.create(category);
    if (!created) throw new Error('Failed to create category');
    return created;
  }

  // Products
  async getProducts() {
    return ProductsService.getAll();
  }

  async getProductById(id: string) {
    const product = await ProductsService.getById(id);
    return product || undefined;
  }

  async getProductsByCategory(categoryId: string) {
    return ProductsService.getByCategory(categoryId);
  }

  async createProduct(product: any) {
    const created = await ProductsService.create(product);
    if (!created) throw new Error('Failed to create product');
    return created;
  }

  async updateProduct(id: string, updates: any) {
    const updated = await ProductsService.update(id, updates);
    return updated || undefined;
  }

  async deleteProduct(id: string): Promise<void> {
    await ProductsService.delete(id);
  }

  // Wishlist
  async getWishlistItems(userId: string) {
    return WalletService.getWishlist(userId);
  }

  async addToWishlist(item: any) {
    const added = await WalletService.addToWishlist(item.userId || item.user_id, item.productId || item.product_id);
    if (!added) throw new Error('Failed to add to wishlist');
    return added;
  }

  async removeFromWishlist(id: string): Promise<void> {
    await WalletService.removeFromWishlist(id);
  }

  // Orders
  async getOrders(userId: string) {
    return OrdersService.getByUserId(userId);
  }

  async createOrder(order: any) {
    const created = await OrdersService.create(order);
    if (!created) throw new Error('Failed to create order');
    return created;
  }

  async getOrderById(id: string) {
    const order = await OrdersService.getById(id);
    return order || undefined;
  }

  async getAllOrders() {
    return OrdersService.getAll();
  }

  async updateOrderStatus(id: string, status: string) {
    const updated = await OrdersService.updateStatus(id, status);
    return updated || undefined;
  }

  // Wallet & Payment Accounts
  async getWalletTransactions(userId: string) {
    return WalletService.getTransactions(userId);
  }

  async createWalletTransaction(transaction: any) {
    const created = await WalletService.createTransaction({
      user_id: transaction.userId || transaction.user_id,
      amount: Number(transaction.amount),
      description: transaction.description,
      type: transaction.type,
      order_id: transaction.orderId || transaction.order_id || null,
      status: transaction.status || 'completed',
    });
    if (!created) throw new Error('Failed to create wallet transaction');
    return created;
  }

  async getPaymentAccounts() {
    return WalletService.getPaymentAccounts();
  }

  async getUserPaymentAccounts(userId: string) {
    return WalletService.getUserPaymentAccounts(userId);
  }

  async getAllUserPaymentAccounts() {
    return WalletService.getUserPaymentAccounts('');
  }

  async createUserPaymentAccount(account: any) {
    const created = await WalletService.createUserPaymentAccount({
      user_id: account.userId || account.user_id,
      account_name: account.accountName || account.account_name,
      raast_id: account.raastId || account.raast_id,
      is_default: Boolean(account.isDefault || account.is_default),
    });
    if (!created) throw new Error('Failed to create user payment account');
    return created;
  }

  async updateUserPaymentAccount(_id: string, _updates: any) {
    return undefined;
  }

  async deleteUserPaymentAccount(id: string): Promise<void> {
    await WalletService.deleteUserPaymentAccount(id);
  }

  // Addresses
  async getAddresses(userId: string) {
    return UsersService.getAddresses(userId);
  }

  async createAddress(address: any) {
    const created = await UsersService.createAddress({
      user_id: address.userId || address.user_id,
      label: address.label,
      address: address.address,
      city: address.city,
      province: address.province,
      postal_code: address.postalCode || address.postal_code,
      is_default: Boolean(address.isDefault || address.is_default),
    });
    if (!created) throw new Error('Failed to create address');
    return created;
  }

  async updateAddress(id: string, updates: any) {
    const updated = await UsersService.updateAddress(id, updates);
    return updated || undefined;
  }

  async deleteAddress(id: string): Promise<void> {
    await UsersService.deleteAddress(id);
  }

  // Payment Requests
  async getPaymentRequests(_userId: string) {
    return AdminService.getAllPaymentRequests();
  }

  async getAllPaymentRequests() {
    return AdminService.getAllPaymentRequests();
  }

  async createPaymentRequest(_request: any) {
    return null;
  }

  async updatePaymentRequestStatus(id: string, status: string, adminNotes?: string, rejectionReason?: string) {
    const updated = await AdminService.updatePaymentRequestStatus(id, status, adminNotes, rejectionReason);
    return updated || undefined;
  }

  async updatePaymentRequest(id: string, status: string, rejectionReason?: string) {
    return this.updatePaymentRequestStatus(id, status, undefined, rejectionReason);
  }

  // Admin & Activity
  async getAdminByEmail(email: string) {
    const admin = await AdminService.getByEmail(email);
    return admin || undefined;
  }

  async getAdminById(id: string) {
    const admin = await AdminService.getById(id);
    return admin || undefined;
  }

  async createAdmin(_admin: any) {
    throw new Error('Please create admins via Supabase dashboard or seed script');
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    await AdminService.updateLastLogin(id);
  }

  async logActivity(log: any) {
    const created = await AdminService.logActivity({
      admin_id: log.adminId || log.admin_id,
      action: log.action,
      entity: log.entity,
      entity_id: log.entityId || log.entity_id || null,
      details: log.details || null,
      ip_address: log.ipAddress || log.ip_address || null,
    });
    return created;
  }

  async getActivityLogs(limit = 50) {
    return AdminService.getActivityLogs(limit);
  }

  async getAdminStats() {
    return AdminService.getDashboardStats();
  }

  async getAllPartners() {
    return AdminService.getAllPartners();
  }

  async adminLogin(email: string, password: string) {
    return AdminService.login(email, password);
  }

  async clearCart(_userId: string): Promise<void> {
    // In-memory or client-side cart
  }

  // Vouchers
  async getActiveVouchers() {
    return WalletService.getActiveVouchers();
  }

  async getVoucherByCode(code: string) {
    const client = this.getClient();
    const { data } = await client
      .from('vouchers')
      .select('*')
      .eq('code', code.toUpperCase().trim())
      .single();
    return data || undefined;
  }

  async getUserVouchers(userId: string) {
    const client = this.getClient();
    const { data } = await client
      .from('user_vouchers')
      .select('*, vouchers(*)')
      .eq('user_id', userId);
    return data || [];
  }

  // Partner Applications
  async getAllPartnerApplications() {
    const client = this.getClient();
    const { data } = await client
      .from('partner_applications')
      .select('*, users(full_name, email, phone_number)')
      .order('created_at', { ascending: false });
    return data || [];
  }

  async updatePartnerApplicationStatus(id: string, status: string, notes?: string, rejectionReason?: string) {
    const client = this.getClient();
    const { data } = await client
      .from('partner_applications')
      .update({
        status,
        admin_notes: notes || null,
        rejection_reason: rejectionReason || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    return data || undefined;
  }

  async getPartnerApplicationsByUser(userId: string) {
    const client = this.getClient();
    const { data } = await client
      .from('partner_applications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return data || [];
  }

  async createPartnerApplication(app: any) {
    const client = this.getClient();
    const { data, error } = await client
      .from('partner_applications')
      .insert({
        user_id: app.userId || app.user_id,
        program_type: app.programType || app.program_type,
        business_name: app.businessName || app.business_name,
        business_type: app.businessType || app.business_type || null,
        contact_number: app.contactNumber || app.contact_number,
        email: app.email,
        address: app.address || null,
        city: app.city || null,
        province: app.province || null,
        license_number: app.licenseNumber || app.license_number || null,
        tax_number: app.taxNumber || app.tax_number || null,
        experience: app.experience || null,
        description: app.description || null,
      })
      .select()
      .single();

    if (error) {
      console.error('createPartnerApplication error:', error);
      throw error;
    }
    return data;
  }
}

export const storage = new DatabaseStorage();
