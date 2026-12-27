export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamp = string;

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          username: string | null;
          phone_e164: string | null;
          avatar_path: string | null;
          preferred_locale: string;
          preferred_currency: string;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          username?: string | null;
          phone_e164?: string | null;
          avatar_path?: string | null;
          preferred_locale?: string;
          preferred_currency?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      salons: {
        Row: {
          id: string;
          legal_name: string;
          display_name: string;
          slug: string;
          description: string | null;
          status: string;
          country_code: string;
          default_currency: string;
          created_by: string;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          legal_name: string;
          display_name: string;
          slug: string;
          description?: string | null;
          status?: string;
          country_code?: string;
          default_currency?: string;
          created_by: string;
        };
        Update: Partial<Database["public"]["Tables"]["salons"]["Insert"]>;
        Relationships: [];
      };
      salon_branches: {
        Row: {
          id: string;
          salon_id: string;
          name: string;
          slug: string;
          address_line_1: string;
          address_line_2: string | null;
          locality: string | null;
          city: string;
          region: string | null;
          postal_code: string | null;
          country_code: string;
          timezone: string;
          currency: string;
          latitude: number | null;
          longitude: number | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: Omit<Database["public"]["Tables"]["salon_branches"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["salon_branches"]["Insert"]>;
        Relationships: [];
      };
      salon_services: {
        Row: {
          id: string;
          salon_id: string;
          category_id: string | null;
          name: string;
          description: string | null;
          duration_minutes: number;
          price_minor: number;
          currency: string;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          salon_id: string;
          category_id?: string | null;
          name: string;
          description?: string | null;
          duration_minutes: number;
          price_minor: number;
          currency: string;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["salon_services"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          customer_id: string;
          salon_id: string;
          branch_id: string;
          status: "pending_payment" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show" | "expired";
          starts_at: Timestamp;
          ends_at: Timestamp;
          timezone: string;
          currency: string;
          subtotal_minor: number;
          discount_minor: number;
          tax_minor: number;
          total_minor: number;
          idempotency_key: string;
          customer_note: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          customer_id: string;
          salon_id: string;
          branch_id: string;
          status?: Database["public"]["Tables"]["bookings"]["Row"]["status"];
          starts_at: Timestamp;
          ends_at: Timestamp;
          timezone: string;
          currency: string;
          subtotal_minor: number;
          discount_minor?: number;
          tax_minor?: number;
          total_minor: number;
          idempotency_key: string;
          customer_note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [];
      };
      booking_items: {
        Row: {
          id: string;
          booking_id: string;
          service_id: string | null;
          service_name_snapshot: string;
          duration_minutes: number;
          unit_price_minor: number;
          quantity: number;
          currency: string;
        };
        Insert: Omit<Database["public"]["Tables"]["booking_items"]["Row"], "id"> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["booking_items"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      platform_role: "super_admin" | "operations" | "support";
      salon_member_role: "owner" | "manager" | "staff";
      booking_status: Database["public"]["Tables"]["bookings"]["Row"]["status"];
    };
    CompositeTypes: Record<string, never>;
  };
}
