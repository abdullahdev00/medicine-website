export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: string
          ip_address: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "admins"
            referencedColumns: ["id"]
          },
        ]
      }
      addresses: {
        Row: {
          address: string
          city: string
          created_at: string
          id: string
          is_default: boolean
          label: string
          postal_code: string
          province: string
          user_id: string
        }
        Insert: {
          address: string
          city: string
          created_at?: string
          id?: string
          is_default?: boolean
          label: string
          postal_code: string
          province: string
          user_id: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string
          postal_code?: string
          province?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      admins: {
        Row: {
          avatar_url: string | null
          created_at: string
          department: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean
          last_login: string | null
          password: string
          permissions: Json
          phone_number: string | null
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          email: string
          full_name: string
          id?: string
          is_active?: boolean
          last_login?: string | null
          password: string
          permissions?: Json
          phone_number?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          last_login?: string | null
          password?: string
          permissions?: Json
          phone_number?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          selected_package: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          selected_package?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          selected_package?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_products_id_fk"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_user_id_users_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          description: string | null
          icon: string
          id: string
          name: string
        }
        Insert: {
          description?: string | null
          icon: string
          id?: string
          name: string
        }
        Update: {
          description?: string | null
          icon?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          delivery_address: string
          expected_delivery: string | null
          id: string
          order_number: string | null
          paid_from_wallet: number | null
          payment_info: string | null
          payment_method: string
          products: Json
          status: string
          total_price: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          delivery_address: string
          expected_delivery?: string | null
          id?: string
          order_number?: string | null
          paid_from_wallet?: number | null
          payment_info?: string | null
          payment_method: string
          products: Json
          status?: string
          total_price: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_address?: string
          expected_delivery?: string | null
          id?: string
          order_number?: string | null
          paid_from_wallet?: number | null
          payment_info?: string | null
          payment_method?: string
          products?: Json
          status?: string
          total_price?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_user_id_users_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_applications: {
        Row: {
          address: string | null
          admin_notes: string | null
          business_name: string
          business_type: string | null
          city: string | null
          contact_number: string
          created_at: string
          description: string | null
          email: string
          experience: string | null
          id: string
          license_number: string | null
          program_type: string
          province: string | null
          rejection_reason: string | null
          status: string
          tax_number: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          admin_notes?: string | null
          business_name: string
          business_type?: string | null
          city?: string | null
          contact_number: string
          created_at?: string
          description?: string | null
          email: string
          experience?: string | null
          id?: string
          license_number?: string | null
          program_type: string
          province?: string | null
          rejection_reason?: string | null
          status?: string
          tax_number?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          business_name?: string
          business_type?: string | null
          city?: string | null
          contact_number?: string
          created_at?: string
          description?: string | null
          email?: string
          experience?: string | null
          id?: string
          license_number?: string | null
          program_type?: string
          province?: string | null
          rejection_reason?: string | null
          status?: string
          tax_number?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          business_name: string
          business_type: string
          commission_rate: number
          created_at: string
          id: string
          program_type: string
          status: string
          total_sales: number
          user_id: string
        }
        Insert: {
          business_name: string
          business_type: string
          commission_rate?: number
          created_at?: string
          id?: string
          program_type: string
          status?: string
          total_sales?: number
          user_id: string
        }
        Update: {
          business_name?: string
          business_type?: string
          commission_rate?: number
          created_at?: string
          id?: string
          program_type?: string
          status?: string
          total_sales?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_accounts: {
        Row: {
          account_name: string
          account_number: string
          created_at: string
          id: string
          is_active: boolean
          method: string
        }
        Insert: {
          account_name: string
          account_number: string
          created_at?: string
          id?: string
          is_active?: boolean
          method: string
        }
        Update: {
          account_name?: string
          account_number?: string
          created_at?: string
          id?: string
          is_active?: boolean
          method?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          id: string
          order_data: Json | null
          order_id: string | null
          payment_account_id: string | null
          payment_method: string | null
          receipt_url: string | null
          rejection_reason: string | null
          status: string
          type: string
          updated_at: string
          user_id: string
          user_payment_account_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          id?: string
          order_data?: Json | null
          order_id?: string | null
          payment_account_id?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          rejection_reason?: string | null
          status?: string
          type: string
          updated_at?: string
          user_id: string
          user_payment_account_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          id?: string
          order_data?: Json | null
          order_id?: string | null
          payment_account_id?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          rejection_reason?: string | null
          status?: string
          type?: string
          updated_at?: string
          user_id?: string
          user_payment_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_requests_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "payment_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_requests_user_payment_account_id_fkey"
            columns: ["user_payment_account_id"]
            isOneToOne: false
            referencedRelation: "user_payment_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string
          created_at: string
          description: string
          id: string
          image_url: string
          images: string[]
          in_stock: boolean
          name: string
          package_options: Json | null
          price: number
          rating: number | null
          variants: Json
        }
        Insert: {
          category_id: string
          created_at?: string
          description: string
          id?: string
          image_url: string
          images?: string[]
          in_stock?: boolean
          name: string
          package_options?: Json | null
          price: number
          rating?: number | null
          variants?: Json
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          images?: string[]
          in_stock?: boolean
          name?: string
          package_options?: Json | null
          price?: number
          rating?: number | null
          variants?: Json
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_categories_id_fk"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_stats: {
        Row: {
          id: string
          total_commission: number
          total_orders: number
          total_referrals: number
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          total_commission?: number
          total_orders?: number
          total_referrals?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          total_commission?: number
          total_orders?: number
          total_referrals?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_payment_accounts: {
        Row: {
          account_name: string
          created_at: string
          id: string
          is_default: boolean
          raast_id: string
          user_id: string
        }
        Insert: {
          account_name: string
          created_at?: string
          id?: string
          is_default?: boolean
          raast_id: string
          user_id: string
        }
        Update: {
          account_name?: string
          created_at?: string
          id?: string
          is_default?: boolean
          raast_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_payment_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_vouchers: {
        Row: {
          created_at: string
          id: string
          order_id: string | null
          used_at: string | null
          user_id: string
          voucher_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id: string
          voucher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string
          voucher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_vouchers_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_vouchers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_vouchers_voucher_id_fkey"
            columns: ["voucher_id"]
            isOneToOne: false
            referencedRelation: "vouchers"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          address: string | null
          affiliate_code: string | null
          city: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_partner: boolean
          pending_earnings: number
          phone_number: string | null
          postal_code: string | null
          province: string | null
          referred_by: string | null
          total_earnings: number
          wallet_balance: number
          whatsapp_number: string | null
        }
        Insert: {
          address?: string | null
          affiliate_code?: string | null
          city?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          is_partner?: boolean
          pending_earnings?: number
          phone_number?: string | null
          postal_code?: string | null
          province?: string | null
          referred_by?: string | null
          total_earnings?: number
          wallet_balance?: number
          whatsapp_number?: string | null
        }
        Update: {
          address?: string | null
          affiliate_code?: string | null
          city?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_partner?: boolean
          pending_earnings?: number
          phone_number?: string | null
          postal_code?: string | null
          province?: string | null
          referred_by?: string | null
          total_earnings?: number
          wallet_balance?: number
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      vouchers: {
        Row: {
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          expiry_date: string | null
          id: string
          is_active: boolean
          max_discount: number | null
          min_order_amount: number | null
          title: string
          usage_limit: number | null
          used_count: number
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          expiry_date?: string | null
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_order_amount?: number | null
          title: string
          usage_limit?: number | null
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          expiry_date?: string | null
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_order_amount?: number | null
          title?: string
          usage_limit?: number | null
          used_count?: number
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string
          id: string
          order_id: string | null
          status: string
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description: string
          id?: string
          order_id?: string | null
          status?: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          id?: string
          order_id?: string | null
          status?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlist_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_products_id_fk"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_user_id_users_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const


// Convenience Model Types
export type ProductRow = Tables<'products'>;
export type ProductInsert = TablesInsert<'products'>;
export type ProductUpdate = TablesUpdate<'products'>;

export type CategoryRow = Tables<'categories'>;
export type CategoryInsert = TablesInsert<'categories'>;

export type UserRow = Tables<'users'>;
export type UserInsert = TablesInsert<'users'>;
export type UserUpdate = TablesUpdate<'users'>;

export type AdminRow = Tables<'admins'>;
export type AdminInsert = TablesInsert<'admins'>;
export type AdminUpdate = TablesUpdate<'admins'>;

export type OrderRow = Tables<'orders'>;
export type OrderInsert = TablesInsert<'orders'>;
export type OrderUpdate = TablesUpdate<'orders'>;

export type CartItemRow = Tables<'cart_items'>;
export type CartItemInsert = TablesInsert<'cart_items'>;

export type WishlistItemRow = Tables<'wishlist_items'>;
export type WishlistItemInsert = TablesInsert<'wishlist_items'>;

export type AddressRow = Tables<'addresses'>;
export type AddressInsert = TablesInsert<'addresses'>;
export type AddressUpdate = TablesUpdate<'addresses'>;

export type WalletTransactionRow = Tables<'wallet_transactions'>;
export type WalletTransactionInsert = TablesInsert<'wallet_transactions'>;

export type VoucherRow = Tables<'vouchers'>;
export type VoucherInsert = TablesInsert<'vouchers'>;

export type PartnerRow = Tables<'partners'>;
export type PartnerInsert = TablesInsert<'partners'>;

export type PartnerApplicationRow = Tables<'partner_applications'>;
export type PartnerApplicationInsert = TablesInsert<'partner_applications'>;

export type ReferralStatsRow = Tables<'referral_stats'>;
export type ReferralStatsInsert = TablesInsert<'referral_stats'>;

export type PaymentAccountRow = Tables<'payment_accounts'>;
export type PaymentAccountInsert = TablesInsert<'payment_accounts'>;

export type UserPaymentAccountRow = Tables<'user_payment_accounts'>;
export type UserPaymentAccountInsert = TablesInsert<'user_payment_accounts'>;

export type PaymentRequestRow = Tables<'payment_requests'>;
export type PaymentRequestInsert = TablesInsert<'payment_requests'>;

export type ActivityLogRow = Tables<'activity_logs'>;
export type ActivityLogInsert = TablesInsert<'activity_logs'>;
