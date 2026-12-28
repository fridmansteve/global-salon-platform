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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          id: number
          metadata: NonNullable<Json>
          resource_id: string | null
          resource_type: string
          salon_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type: string
          salon_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type?: string
          salon_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_checkins: {
        Row: {
          attempts: number
          booking_id: string
          created_at: string
          expires_at: string
          otp_hash: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          booking_id: string
          created_at?: string
          expires_at: string
          otp_hash: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          booking_id?: string
          created_at?: string
          expires_at?: string
          otp_hash?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_checkins_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_items: {
        Row: {
          booking_id: string
          currency: string
          duration_minutes: number
          id: string
          quantity: number
          service_id: string | null
          service_name_snapshot: string
          unit_price_minor: number
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          currency: string
          duration_minutes: number
          id?: string
          quantity?: number
          service_id?: string | null
          service_name_snapshot: string
          unit_price_minor: number
        }
        Update: {
          booking_id?: string
          currency?: string
          duration_minutes?: number
          id?: string
          quantity?: number
          service_id?: string | null
          service_name_snapshot?: string
          unit_price_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_items_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "salon_services"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          branch_id: string
          created_at: string
          currency: string
          customer_id: string
          customer_note: string | null
          discount_minor: number
          ends_at: string
          id: string
          idempotency_key: string
          salon_id: string
          staff_id: string | null
          starts_at: string
          status: Database["public"]["Enums"]["booking_status"]
          service_started_at: string | null
          subtotal_minor: number
          tax_minor: number
          timezone: string
          total_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          created_at?: string
          currency: string
          customer_id: string
          customer_note?: string | null
          discount_minor?: number
          ends_at: string
          id?: string
          idempotency_key: string
          salon_id: string
          staff_id?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["booking_status"]
          service_started_at?: string | null
          subtotal_minor: number
          tax_minor?: number
          timezone: string
          total_minor: number
          updated_at?: string
        }
        Update: {
          branch_id?: string
          created_at?: string
          currency?: string
          customer_id?: string
          customer_note?: string | null
          discount_minor?: number
          ends_at?: string
          id?: string
          idempotency_key?: string
          salon_id?: string
          staff_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["booking_status"]
          subtotal_minor?: number
          tax_minor?: number
          timezone?: string
          total_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "salon_branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "salon_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      branch_business_hours: {
        Row: {
          branch_id: string
          closes_at: string | null
          id: string
          is_closed: boolean
          opens_at: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          closes_at?: string | null
          id?: string
          is_closed?: boolean
          opens_at?: string | null
          weekday: number
        }
        Update: {
          branch_id?: string
          closes_at?: string | null
          id?: string
          is_closed?: boolean
          opens_at?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "branch_business_hours_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "salon_branches"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_addresses: {
        Row: {
          id: string
          customer_id: string
          label: string
          formatted_address: string
          city: string | null
          state: string | null
          postal_code: string | null
          country_code: string
          latitude: number | null
          longitude: number | null
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id?: string
          label: string
          formatted_address: string
          city?: string | null
          state?: string | null
          postal_code?: string | null
          country_code?: string
          latitude?: number | null
          longitude?: number | null
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          label?: string
          formatted_address?: string
          city?: string | null
          state?: string | null
          postal_code?: string | null
          country_code?: string
          latitude?: number | null
          longitude?: number | null
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_favorites: {
        Row: {
          created_at: string
          customer_id: string
          salon_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          salon_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          salon_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_favorites_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_outbox: {
        Row: {
          attempts: number
          available_at: string
          channel: string
          created_at: string
          id: string
          payload: NonNullable<Json>
          sent_at: string | null
          status: string
          template_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          available_at?: string
          channel: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          template_key: string
          user_id: string
        }
        Update: {
          attempts?: number
          available_at?: string
          channel?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          template_key?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_minor: number
          booking_id: string
          created_at: string
          currency: string
          customer_id: string
          id: string
          idempotency_key: string
          provider: string
          provider_order_id: string | null
          provider_payload: NonNullable<Json>
          provider_payment_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          booking_id: string
          created_at?: string
          currency: string
          customer_id: string
          id?: string
          idempotency_key: string
          provider: string
          provider_order_id?: string | null
          provider_payload?: NonNullable<Json>
          provider_payment_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          booking_id?: string
          created_at?: string
          currency?: string
          customer_id?: string
          id?: string
          idempotency_key?: string
          provider?: string
          provider_order_id?: string | null
          provider_payload?: NonNullable<Json>
          provider_payment_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          role: Database["public"]["Enums"]["platform_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by?: string | null
          role: Database["public"]["Enums"]["platform_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          role?: Database["public"]["Enums"]["platform_role"]
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          display_name: string | null
          id: string
          phone_e164: string | null
          preferred_currency: string
          preferred_locale: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          phone_e164?: string | null
          preferred_currency?: string
          preferred_locale?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone_e164?: string | null
          preferred_currency?: string
          preferred_locale?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      promotions: {
        Row: {
          code: string | null
          created_at: string
          currency: string | null
          description: string | null
          discount_type: string
          discount_value: number
          ends_at: string
          id: string
          is_active: boolean
          max_redemptions: number | null
          redemption_count: number
          salon_id: string | null
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          discount_type: string
          discount_value: number
          ends_at: string
          id?: string
          is_active?: boolean
          max_redemptions?: number | null
          redemption_count?: number
          salon_id?: string | null
          starts_at: string
          title: string
        }
        Update: {
          code?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          ends_at?: string
          id?: string
          is_active?: boolean
          max_redemptions?: number | null
          redemption_count?: number
          salon_id?: string | null
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotions_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          body: string | null
          booking_id: string
          created_at: string
          customer_id: string
          id: string
          moderation_status: string
          rating: number
          salon_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          booking_id: string
          created_at?: string
          customer_id: string
          id?: string
          moderation_status?: string
          rating: number
          salon_id: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          booking_id?: string
          created_at?: string
          customer_id?: string
          id?: string
          moderation_status?: string
          rating?: number
          salon_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salon_branches: {
        Row: {
          address_line_1: string
          address_line_2: string | null
          city: string
          country_code: string
          created_at: string
          currency: string
          id: string
          is_active: boolean
          latitude: number | null
          locality: string | null
          longitude: number | null
          name: string
          postal_code: string | null
          region: string | null
          salon_id: string
          slug: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line_1: string
          address_line_2?: string | null
          city: string
          country_code: string
          created_at?: string
          currency: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          locality?: string | null
          longitude?: number | null
          name: string
          postal_code?: string | null
          region?: string | null
          salon_id: string
          slug: string
          timezone: string
          updated_at?: string
        }
        Update: {
          address_line_1?: string
          address_line_2?: string | null
          city?: string
          country_code?: string
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          locality?: string | null
          longitude?: number | null
          name?: string
          postal_code?: string | null
          region?: string | null
          salon_id?: string
          slug?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salon_branches_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salon_members: {
        Row: {
          created_at: string
          is_active: boolean
          role: Database["public"]["Enums"]["salon_member_role"]
          salon_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_active?: boolean
          role: Database["public"]["Enums"]["salon_member_role"]
          salon_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["salon_member_role"]
          salon_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salon_members_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salon_services: {
        Row: {
          category_id: string | null
          created_at: string
          currency: string
          description: string | null
          duration_minutes: number
          id: string
          is_active: boolean
          name: string
          price_minor: number
          salon_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          currency: string
          description?: string | null
          duration_minutes: number
          id?: string
          is_active?: boolean
          name: string
          price_minor: number
          salon_id: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          is_active?: boolean
          name?: string
          price_minor?: number
          salon_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salon_services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salon_services_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salon_staff: {
        Row: {
          avatar_path: string | null
          bio: string | null
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          is_bookable: boolean
          salon_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          bio?: string | null
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          is_bookable?: boolean
          salon_id: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          is_bookable?: boolean
          salon_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salon_staff_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salons: {
        Row: {
          country_code: string
          created_at: string
          created_by: string
          default_currency: string
          description: string | null
          display_name: string
          id: string
          legal_name: string
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string
          created_at?: string
          created_by: string
          default_currency?: string
          description?: string | null
          display_name: string
          id?: string
          legal_name: string
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string
          default_currency?: string
          description?: string | null
          display_name?: string
          id?: string
          legal_name?: string
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      staff_services: {
        Row: {
          service_id: string
          staff_id: string
        }
        ComputedFields: never
        Insert: {
          service_id: string
          staff_id: string
        }
        Update: {
          service_id?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "salon_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_services_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "salon_staff"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_branch_availability: {
        Args: {
          p_branch_id: string
          p_service_ids: string[]
          p_local_date: string
          p_staff_id?: string | null
        }
        Returns: {
          staff_id: string
          starts_at: string
          ends_at: string
          duration_minutes: number
          timezone: string
        }[]
      }
      cancel_booking: {
        Args: { p_booking_id: string; p_reason?: string | null }
        Returns: {
          booking_id: string
          booking_status: Database["public"]["Enums"]["booking_status"]
          cancelled_at: string
          cancelled_by_user_id: string
          replayed: boolean
        }[]
      }
      issue_booking_checkin_code: {
        Args: { p_booking_id: string }
        Returns: { booking_id: string; checkin_code: string; checkin_qr_token: string; expires_at: string }[]
      }
      verify_booking_checkin: {
        Args: { p_booking_id: string; p_code: string }
        Returns: {
          booking_id: string
          booking_status: Database["public"]["Enums"]["booking_status"]
          service_started_at: string | null
          attempts_remaining: number
        }[]
      }
      verify_booking_checkin_qr: {
        Args: { p_booking_id: string; p_qr_token: string }
        Returns: {
          booking_id: string
          booking_status: Database["public"]["Enums"]["booking_status"]
          service_started_at: string | null
        }[]
      }
      set_customer_default_address: {
        Args: { p_address_id: string }
        Returns: { address_id: string; is_default: boolean }[]
      }
      set_customer_favorite: {
        Args: { p_salon_id: string; p_is_favorite: boolean }
        Returns: { salon_id: string; is_favorite: boolean }[]
      }
    }
    Enums: {
      booking_status:
        | "pending_payment"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "no_show"
        | "expired"
      platform_role: "super_admin" | "operations" | "support"
      salon_member_role: "owner" | "manager" | "staff"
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
    Enums: {
      booking_status: [
        "pending_payment",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
        "expired",
      ],
      platform_role: ["super_admin", "operations", "support"],
      salon_member_role: ["owner", "manager", "staff"],
    },
  },
} as const
