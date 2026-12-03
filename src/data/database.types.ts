// GENERATED from the database schema — do not edit by hand.
// Regenerate after every migration: npm run db:types (needs the local Supabase stack: npx supabase start).

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      account_fingerprint_secret: {
        Row: {
          id: number
          secret: string
        }
        Insert: {
          id?: number
          secret: string
        }
        Update: {
          id?: number
          secret?: string
        }
        Relationships: []
      }
      account_fingerprints: {
        Row: {
          created_at: string
          hash: string
          id: number
          kind: string
          reason: string
          released_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          hash: string
          id?: never
          kind: string
          reason: string
          released_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          hash?: string
          id?: never
          kind?: string
          reason?: string
          released_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_display_id: string | null
          actor_role: string | null
          admin_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          reason: string | null
          redacted: string[] | null
          session_id: string | null
        }
        Insert: {
          action: string
          actor_display_id?: string | null
          actor_role?: string | null
          admin_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          reason?: string | null
          redacted?: string[] | null
          session_id?: string | null
        }
        Update: {
          action?: string
          actor_display_id?: string | null
          actor_role?: string | null
          admin_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          reason?: string | null
          redacted?: string[] | null
          session_id?: string | null
        }
        Relationships: []
      }
      area_waitlist: {
        Row: {
          area: string
          categories: string[]
          client_id: string
          created_at: string
          locality: string | null
          notified_at: string | null
          updated_at: string
        }
        Insert: {
          area: string
          categories?: string[]
          client_id: string
          created_at?: string
          locality?: string | null
          notified_at?: string | null
          updated_at?: string
        }
        Update: {
          area?: string
          categories?: string[]
          client_id?: string
          created_at?: string
          locality?: string | null
          notified_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "area_waitlist_area_fkey"
            columns: ["area"]
            isOneToOne: false
            referencedRelation: "service_areas"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "area_waitlist_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_email_domains: {
        Row: {
          domain: string
        }
        Insert: {
          domain: string
        }
        Update: {
          domain?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          car_id?: string | null
          car_snapshot?: Json
          checked_by?: string | null
          claimed_at?: string | null
          client_email?: string | null
          client_id?: string | null
          client_lang?: string
          client_name?: string | null
          client_phone?: string | null
          closed_reason?: string | null
          company_id?: string | null
          company_vehicle_id?: string | null
          confirmed_at?: string | null
          cost?: number | null
          created_at?: string
          date: string
          decline_reason?: string | null
          done_at?: string | null
          extra_service_ids?: string[]
          followup_sent_at?: string | null
          id?: string
          inspection_started_at?: string | null
          intake_confirmed_at?: string | null
          intake_sent_at?: string | null
          invite_sent_at?: string | null
          invite_token?: string | null
          loyalty_level?: number | null
          loyalty_percent?: number | null
          note?: string | null
          odometer?: number | null
          offer_kind?: string | null
          offer_percent?: number | null
          quote_number?: number | null
          ref?: string
          reminder_sent_at?: string | null
          service_id: string
          share_history?: boolean
          share_history_at?: string | null
          shop_id: string
          slot: string
          source?: string
          started_at?: string | null
          status?: string
          status_changed_at?: string
          updated_at?: string
          warranty_months?: number | null
          warranty_until?: string | null
          work?: string | null
          work_by?: string | null
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          car_id?: string | null
          car_snapshot?: Json
          checked_by?: string | null
          claimed_at?: string | null
          client_email?: string | null
          client_id?: string | null
          client_lang?: string
          client_name?: string | null
          client_phone?: string | null
          closed_reason?: string | null
          company_id?: string | null
          company_vehicle_id?: string | null
          confirmed_at?: string | null
          cost?: number | null
          created_at?: string
          date?: string
          decline_reason?: string | null
          done_at?: string | null
          extra_service_ids?: string[]
          followup_sent_at?: string | null
          id?: string
          inspection_started_at?: string | null
          intake_confirmed_at?: string | null
          intake_sent_at?: string | null
          invite_sent_at?: string | null
          invite_token?: string | null
          loyalty_level?: number | null
          loyalty_percent?: number | null
          note?: string | null
          odometer?: number | null
          offer_kind?: string | null
          offer_percent?: number | null
          quote_number?: number | null
          ref?: string
          reminder_sent_at?: string | null
          service_id?: string
          share_history?: boolean
          share_history_at?: string | null
          shop_id?: string
          slot?: string
          source?: string
          started_at?: string | null
          status?: string
          status_changed_at?: string
          updated_at?: string
          warranty_months?: number | null
          warranty_until?: string | null
          work?: string | null
          work_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_company_vehicle_id_fkey"
            columns: ["company_vehicle_id"]
            isOneToOne: false
            referencedRelation: "company_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "bookings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      car_merges: {
        Row: {
          created_at: string
          dropped_car: Json
          id: number
          kept_car_id: string
          moved_bookings: string[]
          moved_reports: string[]
          owner_id: string | null
        }
        Insert: {
          created_at?: string
          dropped_car: Json
          id?: never
          kept_car_id: string
          moved_bookings?: string[]
          moved_reports?: string[]
          owner_id?: string | null
        }
        Update: {
          created_at?: string
          dropped_car?: Json
          id?: never
          kept_car_id?: string
          moved_bookings?: string[]
          moved_reports?: string[]
          owner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "car_merges_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cars: {
        Row: {
          created_at: string
          id: string
          itp_expiry: string | null
          last_oil_change: string | null
          make: string
          model: string
          oil_change_months: number | null
          owner_id: string
          plate: string | null
          plate_norm: string | null
          rca_expiry: string | null
          reminded: Json
          updated_at: string
          vignette_expiry: string | null
          vin: string | null
          year: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          itp_expiry?: string | null
          last_oil_change?: string | null
          make: string
          model: string
          oil_change_months?: number | null
          owner_id?: string
          plate?: string | null
          plate_norm?: string | null
          rca_expiry?: string | null
          reminded?: Json
          updated_at?: string
          vignette_expiry?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          itp_expiry?: string | null
          last_oil_change?: string | null
          make?: string
          model?: string
          oil_change_months?: number | null
          owner_id?: string
          plate?: string | null
          plate_norm?: string | null
          rca_expiry?: string | null
          reminded?: Json
          updated_at?: string
          vignette_expiry?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cars_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_referrals: {
        Row: {
          booking_id: string | null
          client_id: string
          code: string
          created_at: string
          credit_id: string | null
          decided_at: string | null
          fingerprints: string[]
          referrer_id: string | null
          refused_reason: string | null
          status: string
        }
        Insert: {
          booking_id?: string | null
          client_id: string
          code: string
          created_at?: string
          credit_id?: string | null
          decided_at?: string | null
          fingerprints?: string[]
          referrer_id?: string | null
          refused_reason?: string | null
          status?: string
        }
        Update: {
          booking_id?: string | null
          client_id?: string
          code?: string
          created_at?: string
          credit_id?: string | null
          decided_at?: string | null
          fingerprints?: string[]
          referrer_id?: string | null
          refused_reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_referrals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_referrals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_referrals_credit_id_fkey"
            columns: ["credit_id"]
            isOneToOne: false
            referencedRelation: "report_credits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_reminders: {
        Row: {
          booking_id: string
          kind: string
          sent_at: string
          service_id: string
        }
        Insert: {
          booking_id: string
          kind: string
          sent_at?: string
          service_id?: string
        }
        Update: {
          booking_id?: string
          kind?: string
          sent_at?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_reminders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          archived_at: string | null
          budget_monthly: number | null
          budget_yearly: number | null
          created_at: string
          created_by: string | null
          id: string
          manager_approval_limit: number | null
          name: string
          reg_com: string | null
          updated_at: string
          vat_id: string | null
        }
        Insert: {
          address?: string | null
          archived_at?: string | null
          budget_monthly?: number | null
          budget_yearly?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          manager_approval_limit?: number | null
          name: string
          reg_com?: string | null
          updated_at?: string
          vat_id?: string | null
        }
        Update: {
          address?: string | null
          archived_at?: string | null
          budget_monthly?: number | null
          budget_yearly?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          manager_approval_limit?: number | null
          name?: string
          reg_com?: string | null
          updated_at?: string
          vat_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          company_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          company_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: never
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          company_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "company_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_audit_log_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_members: {
        Row: {
          accepted_at: string | null
          approval_limit: number | null
          company_id: string
          created_at: string
          extra_caps: string[]
          id: string
          invite_token_hash: string | null
          invited_at: string
          invited_by: string | null
          invited_email: string
          role: string
          user_id: string | null
        }
        Insert: {
          accepted_at?: string | null
          approval_limit?: number | null
          company_id: string
          created_at?: string
          extra_caps?: string[]
          id?: string
          invite_token_hash?: string | null
          invited_at?: string
          invited_by?: string | null
          invited_email: string
          role: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          approval_limit?: number | null
          company_id?: string
          created_at?: string
          extra_caps?: string[]
          id?: string
          invite_token_hash?: string | null
          invited_at?: string
          invited_by?: string | null
          invited_email?: string
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_quote_decisions: {
        Row: {
          amount: number
          booking_id: string
          company_id: string
          created_at: string
          decision: string
          id: number
          quote_id: string
          reason: string | null
          role: string
          user_id: string | null
        }
        Insert: {
          amount: number
          booking_id: string
          company_id: string
          created_at?: string
          decision: string
          id?: never
          quote_id: string
          reason?: string | null
          role: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string
          company_id?: string
          created_at?: string
          decision?: string
          id?: never
          quote_id?: string
          reason?: string | null
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_quote_decisions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_quote_decisions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_quote_decisions_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_quote_decisions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_subscriptions: {
        Row: {
          billing_months: number
          cancel_at_period_end: boolean
          company_id: string
          created_at: string
          current_period_end: string | null
          custom_included_members: number | null
          custom_member_limit: number | null
          custom_vehicle_limit: number | null
          ended_reason: string | null
          member_price_ron: number | null
          plan_key: string
          price_ron: number | null
          status: string
          status_changed_at: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          trial_started_at: string | null
        }
        Insert: {
          billing_months?: number
          cancel_at_period_end?: boolean
          company_id: string
          created_at?: string
          current_period_end?: string | null
          custom_included_members?: number | null
          custom_member_limit?: number | null
          custom_vehicle_limit?: number | null
          ended_reason?: string | null
          member_price_ron?: number | null
          plan_key: string
          price_ron?: number | null
          status: string
          status_changed_at?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_started_at?: string | null
        }
        Update: {
          billing_months?: number
          cancel_at_period_end?: boolean
          company_id?: string
          created_at?: string
          current_period_end?: string | null
          custom_included_members?: number | null
          custom_member_limit?: number | null
          custom_vehicle_limit?: number | null
          ended_reason?: string | null
          member_price_ron?: number | null
          plan_key?: string
          price_ron?: number | null
          status?: string
          status_changed_at?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_subscriptions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_subscriptions_plan_key_fkey"
            columns: ["plan_key"]
            isOneToOne: false
            referencedRelation: "fleet_plans"
            referencedColumns: ["key"]
          },
        ]
      }
      company_vehicles: {
        Row: {
          archived_at: string | null
          company_id: string
          created_at: string
          created_by: string | null
          department: string | null
          driver_member_id: string | null
          id: string
          itp_expiry: string | null
          make: string
          model: string
          plate: string | null
          plate_norm: string | null
          rca_expiry: string | null
          unavailable: boolean
          updated_at: string
          vehicle_type: string | null
          vignette_expiry: string | null
          vin: string | null
          year: number | null
        }
        Insert: {
          archived_at?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          department?: string | null
          driver_member_id?: string | null
          id?: string
          itp_expiry?: string | null
          make: string
          model: string
          plate?: string | null
          plate_norm?: string | null
          rca_expiry?: string | null
          unavailable?: boolean
          updated_at?: string
          vehicle_type?: string | null
          vignette_expiry?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          archived_at?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          department?: string | null
          driver_member_id?: string | null
          id?: string
          itp_expiry?: string | null
          make?: string
          model?: string
          plate?: string | null
          plate_norm?: string | null
          rca_expiry?: string | null
          unavailable?: boolean
          updated_at?: string
          vehicle_type?: string | null
          vignette_expiry?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "company_vehicles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_vehicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_vehicles_driver_member_id_fkey"
            columns: ["driver_member_id"]
            isOneToOne: false
            referencedRelation: "company_members"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_log: {
        Row: {
          key: string
          kind: string
          sent_at: string
          user_id: string | null
        }
        Insert: {
          key: string
          kind: string
          sent_at?: string
          user_id?: string | null
        }
        Update: {
          key?: string
          kind?: string
          sent_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "engagement_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          client_id: string
          created_at: string
          shop_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          shop_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "favorites_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_events: {
        Row: {
          actor: string | null
          attempts: number
          booking_id: string | null
          company_id: string
          created_at: string
          data: Json
          entity_id: string
          event: string
          event_key: string
          failed_at: string | null
          id: number
          last_error: string | null
          last_error_code: string | null
          locked_until: string | null
          next_attempt_at: string
          processed_at: string | null
        }
        Insert: {
          actor?: string | null
          attempts?: number
          booking_id?: string | null
          company_id: string
          created_at?: string
          data?: Json
          entity_id: string
          event: string
          event_key: string
          failed_at?: string | null
          id?: never
          last_error?: string | null
          last_error_code?: string | null
          locked_until?: string | null
          next_attempt_at?: string
          processed_at?: string | null
        }
        Update: {
          actor?: string | null
          attempts?: number
          booking_id?: string | null
          company_id?: string
          created_at?: string
          data?: Json
          entity_id?: string
          event?: string
          event_key?: string
          failed_at?: string | null
          id?: never
          last_error?: string | null
          last_error_code?: string | null
          locked_until?: string | null
          next_attempt_at?: string
          processed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fleet_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_expenses: {
        Row: {
          amount: number
          booking_id: string | null
          category: string
          company_id: string
          created_at: string
          created_by: string | null
          currency: string
          day: string
          deleted_at: string | null
          description: string | null
          fuel_type: string | null
          full_tank: boolean | null
          id: string
          liters: number | null
          odometer: number | null
          receipt_path: string | null
          status: string
          supplier: string | null
          updated_at: string | null
          vehicle_id: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          category: string
          company_id: string
          created_at?: string
          created_by?: string | null
          currency?: string
          day: string
          deleted_at?: string | null
          description?: string | null
          fuel_type?: string | null
          full_tank?: boolean | null
          id?: string
          liters?: number | null
          odometer?: number | null
          receipt_path?: string | null
          status?: string
          supplier?: string | null
          updated_at?: string | null
          vehicle_id: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          category?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          day?: string
          deleted_at?: string | null
          description?: string | null
          fuel_type?: string | null
          full_tank?: boolean | null
          id?: string
          liters?: number | null
          odometer?: number | null
          receipt_path?: string | null
          status?: string
          supplier?: string | null
          updated_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_expenses_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_expenses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_expenses_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "company_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_issue_events: {
        Row: {
          at: string
          booking_id: string | null
          by_user: string | null
          from_status: string | null
          id: number
          issue_id: string
          note: string | null
          photos_added: number
          to_status: string | null
        }
        Insert: {
          at?: string
          booking_id?: string | null
          by_user?: string | null
          from_status?: string | null
          id?: never
          issue_id: string
          note?: string | null
          photos_added?: number
          to_status?: string | null
        }
        Update: {
          at?: string
          booking_id?: string | null
          by_user?: string | null
          from_status?: string | null
          id?: never
          issue_id?: string
          note?: string | null
          photos_added?: number
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fleet_issue_events_by_user_fkey"
            columns: ["by_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_issue_events_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "fleet_issues"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_issues: {
        Row: {
          booking_id: string | null
          company_id: string
          created_at: string
          description: string | null
          happened_on: string
          id: string
          kind: string
          photos: string[]
          reported_by: string | null
          status: string
          title: string
          updated_at: string | null
          vehicle_id: string
          vehicle_label: Json
        }
        Insert: {
          booking_id?: string | null
          company_id: string
          created_at?: string
          description?: string | null
          happened_on: string
          id: string
          kind: string
          photos?: string[]
          reported_by?: string | null
          status?: string
          title: string
          updated_at?: string | null
          vehicle_id: string
          vehicle_label: Json
        }
        Update: {
          booking_id?: string | null
          company_id?: string
          created_at?: string
          description?: string | null
          happened_on?: string
          id?: string
          kind?: string
          photos?: string[]
          reported_by?: string | null
          status?: string
          title?: string
          updated_at?: string | null
          vehicle_id?: string
          vehicle_label?: Json
        }
        Relationships: [
          {
            foreignKeyName: "fleet_issues_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_issues_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_issues_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_issues_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "company_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_maintenance: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          interval_km: number | null
          interval_months: number | null
          kind: string
          label: string | null
          last_booking_id: string | null
          last_done_km: number | null
          last_done_on: string | null
          updated_at: string | null
          vehicle_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          kind: string
          label?: string | null
          last_booking_id?: string | null
          last_done_km?: number | null
          last_done_on?: string | null
          updated_at?: string | null
          vehicle_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          kind?: string
          label?: string | null
          last_booking_id?: string | null
          last_done_km?: number | null
          last_done_on?: string | null
          updated_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_maintenance_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_maintenance_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_maintenance_last_booking_id_fkey"
            columns: ["last_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_maintenance_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "company_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_notices: {
        Row: {
          created_at: string
          dedupe_key: string
          fleet_event_id: number
          id: number
          notification_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          dedupe_key: string
          fleet_event_id: number
          id?: never
          notification_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          fleet_event_id?: number
          id?: never
          notification_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_notices_fleet_event_id_fkey"
            columns: ["fleet_event_id"]
            isOneToOne: false
            referencedRelation: "fleet_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_notices_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notification_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_odometer_ignored_jobs: {
        Row: {
          at: string
          booking_id: string
          by_user: string | null
          company_id: string
          reason: string
        }
        Insert: {
          at?: string
          booking_id: string
          by_user?: string | null
          company_id: string
          reason: string
        }
        Update: {
          at?: string
          booking_id?: string
          by_user?: string | null
          company_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_odometer_ignored_jobs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_odometer_ignored_jobs_by_user_fkey"
            columns: ["by_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_odometer_ignored_jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_odometer_import_exceptions: {
        Row: {
          day: string
          expense_id: string
          km: number
          reasons: string[]
          vehicle_id: string
        }
        Insert: {
          day: string
          expense_id: string
          km: number
          reasons: string[]
          vehicle_id: string
        }
        Update: {
          day?: string
          expense_id?: string
          km?: number
          reasons?: string[]
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_odometer_import_exceptions_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: true
            referencedRelation: "fleet_expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_odometer_readings: {
        Row: {
          company_id: string
          corrected_from: number | null
          correction_reason: string | null
          created_at: string
          created_by: string | null
          day: string
          deleted_at: string | null
          id: string
          km: number
          ref_id: string | null
          source: string
          updated_at: string | null
          vehicle_id: string
        }
        Insert: {
          company_id: string
          corrected_from?: number | null
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          day: string
          deleted_at?: string | null
          id?: string
          km: number
          ref_id?: string | null
          source: string
          updated_at?: string | null
          vehicle_id: string
        }
        Update: {
          company_id?: string
          corrected_from?: number | null
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          day?: string
          deleted_at?: string | null
          id?: string
          km?: number
          ref_id?: string | null
          source?: string
          updated_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_odometer_readings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_odometer_readings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_odometer_readings_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "company_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_plans: {
        Row: {
          active: boolean
          features: string[]
          included_members: number | null
          key: string
          member_limit: number | null
          member_price_ron: number | null
          name_en: string
          name_ro: string
          position: number
          price_ron: number | null
          public: boolean
          updated_at: string
          vehicle_limit: number | null
        }
        Insert: {
          active?: boolean
          features?: string[]
          included_members?: number | null
          key: string
          member_limit?: number | null
          member_price_ron?: number | null
          name_en: string
          name_ro: string
          position?: number
          price_ron?: number | null
          public?: boolean
          updated_at?: string
          vehicle_limit?: number | null
        }
        Update: {
          active?: boolean
          features?: string[]
          included_members?: number | null
          key?: string
          member_limit?: number | null
          member_price_ron?: number | null
          name_en?: string
          name_ro?: string
          position?: number
          price_ron?: number | null
          public?: boolean
          updated_at?: string
          vehicle_limit?: number | null
        }
        Relationships: []
      }
      fleet_trial_claims: {
        Row: {
          claimed_at: string
          company_id: string
          id: string
          user_id: string | null
          vat_id: string | null
        }
        Insert: {
          claimed_at?: string
          company_id: string
          id?: string
          user_id?: string | null
          vat_id?: string | null
        }
        Update: {
          claimed_at?: string
          company_id?: string
          id?: string
          user_id?: string | null
          vat_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fleet_trial_claims_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_trial_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      history_reports: {
        Row: {
          amount_paid: number
          car_id: string | null
          car_snapshot: Json
          client_id: string | null
          code: string
          created_at: string
          generated_at: string | null
          id: string
          job_count: number
          jobs: Json
          lang: string
          latest_odometer: number | null
          odometer_out_of_order: boolean
          paid_at: string | null
          pdf_url: string | null
          period_from: string | null
          period_to: string | null
          price: number
          request_id: string | null
          status: string
          stripe_session_id: string | null
          total_amount: number
          vehicle_key: string | null
          void_reason: string | null
          voided_at: string | null
        }
        Insert: {
          amount_paid?: number
          car_id?: string | null
          car_snapshot: Json
          client_id?: string | null
          code?: string
          created_at?: string
          generated_at?: string | null
          id?: string
          job_count?: number
          jobs?: Json
          lang?: string
          latest_odometer?: number | null
          odometer_out_of_order?: boolean
          paid_at?: string | null
          pdf_url?: string | null
          period_from?: string | null
          period_to?: string | null
          price?: number
          request_id?: string | null
          status?: string
          stripe_session_id?: string | null
          total_amount?: number
          vehicle_key?: string | null
          void_reason?: string | null
          voided_at?: string | null
        }
        Update: {
          amount_paid?: number
          car_id?: string | null
          car_snapshot?: Json
          client_id?: string | null
          code?: string
          created_at?: string
          generated_at?: string | null
          id?: string
          job_count?: number
          jobs?: Json
          lang?: string
          latest_odometer?: number | null
          odometer_out_of_order?: boolean
          paid_at?: string | null
          pdf_url?: string | null
          period_from?: string | null
          period_to?: string | null
          price?: number
          request_id?: string | null
          status?: string
          stripe_session_id?: string | null
          total_amount?: number
          vehicle_key?: string | null
          void_reason?: string | null
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "history_reports_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "history_reports_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      imported_jobs: {
        Row: {
          car_id: string | null
          car_snapshot: Json
          client_id: string | null
          client_name: string | null
          client_phone: string | null
          cost: number | null
          created_at: string
          day: string
          dedupe_key: string
          id: string
          import_id: string
          odometer: number | null
          search_text: string | null
          shop_id: string
          work: string | null
        }
        Insert: {
          car_id?: string | null
          car_snapshot?: Json
          client_id?: string | null
          client_name?: string | null
          client_phone?: string | null
          cost?: number | null
          created_at?: string
          day: string
          dedupe_key: string
          id?: string
          import_id: string
          odometer?: number | null
          search_text?: string | null
          shop_id: string
          work?: string | null
        }
        Update: {
          car_id?: string | null
          car_snapshot?: Json
          client_id?: string | null
          client_name?: string | null
          client_phone?: string | null
          cost?: number | null
          created_at?: string
          day?: string
          dedupe_key?: string
          id?: string
          import_id?: string
          odometer?: number | null
          search_text?: string | null
          shop_id?: string
          work?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "imported_jobs_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "shop_client_cars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imported_jobs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "shop_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imported_jobs_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "shop_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imported_jobs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "imported_jobs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          issued_at: string | null
          number: string | null
          pdf_url: string | null
          period_end: string | null
          provider: string | null
          provider_ref: string | null
          receipt_url: string | null
          reversed_at: string | null
          reversed_reason: string | null
          series: string | null
          shop_id: string
          status: string
          stripe_invoice_id: string | null
          vat_amount: number
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          issued_at?: string | null
          number?: string | null
          pdf_url?: string | null
          period_end?: string | null
          provider?: string | null
          provider_ref?: string | null
          receipt_url?: string | null
          reversed_at?: string | null
          reversed_reason?: string | null
          series?: string | null
          shop_id: string
          status?: string
          stripe_invoice_id?: string | null
          vat_amount?: number
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          issued_at?: string | null
          number?: string | null
          pdf_url?: string | null
          period_end?: string | null
          provider?: string | null
          provider_ref?: string | null
          receipt_url?: string | null
          reversed_at?: string | null
          reversed_reason?: string | null
          series?: string | null
          shop_id?: string
          status?: string
          stripe_invoice_id?: string | null
          vat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "invoices_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_hold_reviews: {
        Row: {
          hold_id: string
          id: string
          next_due_at: string
          note: string
          reviewed_at: string
          reviewed_by: string
        }
        Insert: {
          hold_id: string
          id?: string
          next_due_at: string
          note: string
          reviewed_at?: string
          reviewed_by: string
        }
        Update: {
          hold_id?: string
          id?: string
          next_due_at?: string
          note?: string
          reviewed_at?: string
          reviewed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_hold_reviews_hold_id_fkey"
            columns: ["hold_id"]
            isOneToOne: false
            referencedRelation: "legal_holds"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_hold_subjects: {
        Row: {
          account_deleted_at: string | null
          captured_at: string
          display_id: string
          email: string | null
          name: string | null
          phone: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          account_deleted_at?: string | null
          captured_at?: string
          display_id: string
          email?: string | null
          name?: string | null
          phone?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          account_deleted_at?: string | null
          captured_at?: string
          display_id?: string
          email?: string | null
          name?: string | null
          phone?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: []
      }
      legal_holds: {
        Row: {
          basis: string
          created_at: string
          created_by: string
          id: string
          reason: string
          reference: string
          release_reason: string | null
          released_at: string | null
          released_by: string | null
          responsible_id: string
          review_due_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          subject_display_id: string
          subject_id: string
          suggestion_id: string | null
        }
        Insert: {
          basis: string
          created_at?: string
          created_by: string
          id?: string
          reason: string
          reference: string
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          responsible_id: string
          review_due_at: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject_display_id: string
          subject_id: string
          suggestion_id?: string | null
        }
        Update: {
          basis?: string
          created_at?: string
          created_by?: string
          id?: string
          reason?: string
          reference?: string
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          responsible_id?: string
          review_due_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject_display_id?: string
          subject_id?: string
          suggestion_id?: string | null
        }
        Relationships: []
      }
      member_rights_versions: {
        Row: {
          changed_at: string
          company_id: string
          user_id: string
          version: number
        }
        Insert: {
          changed_at?: string
          company_id: string
          user_id: string
          version?: number
        }
        Update: {
          changed_at?: string
          company_id?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "member_rights_versions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_rights_versions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          booking_id: string | null
          created_at: string
          event: string | null
          id: string
          kind: string
          params: Json
          sender_id: string | null
          thread_id: string
        }
        Insert: {
          body?: string | null
          booking_id?: string | null
          created_at?: string
          event?: string | null
          id?: string
          kind: string
          params?: Json
          sender_id?: string | null
          thread_id: string
        }
        Update: {
          body?: string | null
          booking_id?: string | null
          created_at?: string
          event?: string | null
          id?: string
          kind?: string
          params?: Json
          sender_id?: string | null
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "threads"
            referencedColumns: ["id"]
          },
        ]
      }
      no_show_acknowledgements: {
        Row: {
          booking_id: string | null
          client_id: string
          created_at: string
          id: string
          used_at: string | null
        }
        Insert: {
          booking_id?: string | null
          client_id: string
          created_at?: string
          id?: string
          used_at?: string | null
        }
        Update: {
          booking_id?: string | null
          client_id?: string
          created_at?: string
          id?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "no_show_acknowledgements_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      no_show_disputes: {
        Row: {
          booking_id: string
          client_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          id: string
          reason: string
          status: string
        }
        Insert: {
          booking_id: string
          client_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          reason: string
          status?: string
        }
        Update: {
          booking_id?: string
          client_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "no_show_disputes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "no_show_disputes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "no_show_disputes_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notice_reads: {
        Row: {
          notice_id: string
          read_at: string
          user_id: string
        }
        Insert: {
          notice_id: string
          read_at?: string
          user_id?: string
        }
        Update: {
          notice_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_reads_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: false
            referencedRelation: "notices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notice_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          audience: string
          body_en: string
          body_ro: string
          city: string | null
          created_at: string
          created_by: string | null
          id: string
          push_recipients: number
          recipients: number
          send_push: boolean
          title_en: string
          title_ro: string
        }
        Insert: {
          audience: string
          body_en: string
          body_ro: string
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          push_recipients?: number
          recipients?: number
          send_push?: boolean
          title_en: string
          title_ro: string
        }
        Update: {
          audience?: string
          body_en?: string
          body_ro?: string
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          push_recipients?: number
          recipients?: number
          send_push?: boolean
          title_en?: string
          title_ro?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_events: {
        Row: {
          attempts: number
          booking_id: string | null
          channels: string[]
          channels_done: string[]
          created_at: string
          event: string
          id: string
          last_error: string | null
          locked_until: string | null
          not_before: string | null
          params: Json
          processed_at: string | null
          user_id: string | null
        }
        Insert: {
          attempts?: number
          booking_id?: string | null
          channels?: string[]
          channels_done?: string[]
          created_at?: string
          event: string
          id?: string
          last_error?: string | null
          locked_until?: string | null
          not_before?: string | null
          params?: Json
          processed_at?: string | null
          user_id?: string | null
        }
        Update: {
          attempts?: number
          booking_id?: string | null
          channels?: string[]
          channels_done?: string[]
          created_at?: string
          event?: string
          id?: string
          last_error?: string | null
          locked_until?: string | null
          not_before?: string | null
          params?: Json
          processed_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications_log: {
        Row: {
          channel: string
          error: string | null
          event_id: string | null
          id: string
          sent_at: string
          status: string
          user_id: string | null
        }
        Insert: {
          channel: string
          error?: string | null
          event_id?: string | null
          id?: string
          sent_at?: string
          status: string
          user_id?: string | null
        }
        Update: {
          channel?: string
          error?: string | null
          event_id?: string | null
          id?: string
          sent_at?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "notification_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_verifications: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          phone: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "phone_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          default_cancel_deadline_hours: number
          default_cars_per_slot: number
          default_daily_capacity: number
          default_max_advance_days: number
          default_min_notice_hours: number
          default_slot_minutes: number
          fleet_billing_enabled: boolean
          fleet_enabled: boolean
          fleet_trial_days: number
          fleet_trial_plan: string
          id: number
          launch_price_ron: number
          launch_shops: number
          launch_slots_per_city: number
          limits: Json
          notification_texts: Json
          period_discount_12: number
          period_discount_3: number
          period_discount_6: number
          quote_expiry_days: number
          ranking_prior_avg: number
          ranking_prior_weight: number
          report_price_ron: number
          staff_free_seats: number
          staff_seat_price_ron: number
          subscription_price_ron: number
          trial_days: number
          updated_at: string
          updated_by: string | null
          vat_rate: number
          vat_rate_percent: number
        }
        Insert: {
          default_cancel_deadline_hours?: number
          default_cars_per_slot?: number
          default_daily_capacity?: number
          default_max_advance_days?: number
          default_min_notice_hours?: number
          default_slot_minutes?: number
          fleet_billing_enabled?: boolean
          fleet_enabled?: boolean
          fleet_trial_days?: number
          fleet_trial_plan?: string
          id?: number
          launch_price_ron?: number
          launch_shops?: number
          launch_slots_per_city?: number
          limits?: Json
          notification_texts?: Json
          period_discount_12?: number
          period_discount_3?: number
          period_discount_6?: number
          quote_expiry_days?: number
          ranking_prior_avg?: number
          ranking_prior_weight?: number
          report_price_ron?: number
          staff_free_seats?: number
          staff_seat_price_ron?: number
          subscription_price_ron?: number
          trial_days?: number
          updated_at?: string
          updated_by?: string | null
          vat_rate?: number
          vat_rate_percent?: number
        }
        Update: {
          default_cancel_deadline_hours?: number
          default_cars_per_slot?: number
          default_daily_capacity?: number
          default_max_advance_days?: number
          default_min_notice_hours?: number
          default_slot_minutes?: number
          fleet_billing_enabled?: boolean
          fleet_enabled?: boolean
          fleet_trial_days?: number
          fleet_trial_plan?: string
          id?: number
          launch_price_ron?: number
          launch_shops?: number
          launch_slots_per_city?: number
          limits?: Json
          notification_texts?: Json
          period_discount_12?: number
          period_discount_3?: number
          period_discount_6?: number
          quote_expiry_days?: number
          ranking_prior_avg?: number
          ranking_prior_weight?: number
          report_price_ron?: number
          staff_free_seats?: number
          staff_seat_price_ron?: number
          subscription_price_ron?: number
          trial_days?: number
          updated_at?: string
          updated_by?: string | null
          vat_rate?: number
          vat_rate_percent?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          support_level: string | null
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        Insert: {
          app_tips?: boolean
          company_address?: string | null
          company_name?: string | null
          company_reg_com?: string | null
          company_vat_id?: string | null
          created_at?: string
          deleted_at?: string | null
          display_id: string
          doc_party?: string
          email_verified_at?: string | null
          fleet_beta?: boolean
          guide_hidden_at?: string | null
          id: string
          lang?: string
          last_active_at?: string | null
          location_prompt_dismissed_at?: string | null
          name?: string | null
          person_address?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          phone_verified_by_admin?: boolean
          promo_notifications?: boolean
          push_prompt_dismissed_at?: string | null
          review_requests?: boolean
          role: string
          season_reminders?: boolean
          service_reminders?: boolean
          share_history?: boolean
          support_level?: string | null
          suspended?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          tour_seen_at?: string | null
        }
        Update: {
          app_tips?: boolean
          company_address?: string | null
          company_name?: string | null
          company_reg_com?: string | null
          company_vat_id?: string | null
          created_at?: string
          deleted_at?: string | null
          display_id?: string
          doc_party?: string
          email_verified_at?: string | null
          fleet_beta?: boolean
          guide_hidden_at?: string | null
          id?: string
          lang?: string
          last_active_at?: string | null
          location_prompt_dismissed_at?: string | null
          name?: string | null
          person_address?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          phone_verified_by_admin?: boolean
          promo_notifications?: boolean
          push_prompt_dismissed_at?: string | null
          review_requests?: boolean
          role?: string
          season_reminders?: boolean
          service_reminders?: boolean
          share_history?: boolean
          support_level?: string | null
          suspended?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          tour_seen_at?: string | null
        }
        Relationships: []
      }
      push_config: {
        Row: {
          dispatch_token: string
          dispatch_url: string | null
          extra_push_origins: string[]
          id: number
          updated_at: string
          vapid_private_jwk: Json | null
          vapid_public_key: string | null
        }
        Insert: {
          dispatch_token?: string
          dispatch_url?: string | null
          extra_push_origins?: string[]
          id?: number
          updated_at?: string
          vapid_private_jwk?: Json | null
          vapid_public_key?: string | null
        }
        Update: {
          dispatch_token?: string
          dispatch_url?: string | null
          extra_push_origins?: string[]
          id?: number
          updated_at?: string
          vapid_private_jwk?: Json | null
          vapid_public_key?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          last_success_at: string | null
          subscription: Json
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          endpoint: string
          last_success_at?: string | null
          subscription: Json
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          last_success_at?: string | null
          subscription?: Json
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_items: {
        Row: {
          approved: boolean | null
          brand: string | null
          created_at: string
          id: string
          kind: string | null
          name: string
          option_group: number | null
          position: number
          price: number
          quantity: number | null
          quote_id: string
          unit_price: number | null
          variant: string | null
        }
        Insert: {
          approved?: boolean | null
          brand?: string | null
          created_at?: string
          id?: string
          kind?: string | null
          name: string
          option_group?: number | null
          position: number
          price: number
          quantity?: number | null
          quote_id: string
          unit_price?: number | null
          variant?: string | null
        }
        Update: {
          approved?: boolean | null
          brand?: string | null
          created_at?: string
          id?: string
          kind?: string | null
          name?: string
          option_group?: number | null
          position?: number
          price?: number
          quantity?: number | null
          quote_id?: string
          unit_price?: number | null
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          booking_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_by_user: string | null
          est_hours: number | null
          expires_at: string | null
          expiry_reminded_at: string | null
          id: string
          inspection_fee: number
          issuer: Json | null
          note: string | null
          recipient: Json | null
          sent_at: string
          sent_by: string | null
          status: string
          terms: string | null
          total_approved: number | null
          total_sent: number
          vat_rate: number | null
          version: number
        }
        Insert: {
          booking_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_by_user?: string | null
          est_hours?: number | null
          expires_at?: string | null
          expiry_reminded_at?: string | null
          id?: string
          inspection_fee?: number
          issuer?: Json | null
          note?: string | null
          recipient?: Json | null
          sent_at?: string
          sent_by?: string | null
          status?: string
          terms?: string | null
          total_approved?: number | null
          total_sent: number
          vat_rate?: number | null
          version: number
        }
        Update: {
          booking_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_by_user?: string | null
          est_hours?: number | null
          expires_at?: string | null
          expiry_reminded_at?: string | null
          id?: string
          inspection_fee?: number
          issuer?: Json | null
          note?: string | null
          recipient?: Json | null
          sent_at?: string
          sent_by?: string | null
          status?: string
          terms?: string | null
          total_approved?: number | null
          total_sent?: number
          vat_rate?: number | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_decided_by_user_fkey"
            columns: ["decided_by_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_events: {
        Row: {
          at: string
          id: number
          kind: string
          subject: string
        }
        Insert: {
          at?: string
          id?: never
          kind: string
          subject: string
        }
        Update: {
          at?: string
          id?: never
          kind?: string
          subject?: string
        }
        Relationships: []
      }
      report_credits: {
        Row: {
          client_id: string
          created_at: string
          id: string
          referral_client_id: string | null
          report_id: string | null
          source: string
          used_at: string | null
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          referral_client_id?: string | null
          report_id?: string | null
          source?: string
          used_at?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          referral_client_id?: string | null
          report_id?: string | null
          source?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_credits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_credits_referral_client_id_fkey"
            columns: ["referral_client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_credits_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: true
            referencedRelation: "history_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      request_log: {
        Row: {
          created_at: string
          fn: string
          request_id: string
          result: Json | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          fn: string
          request_id: string
          result?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fn?: string
          request_id?: string
          result?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      retention_jobs: {
        Row: {
          batch_size: number
          changed_at: string | null
          changed_by: string | null
          changed_by_display_id: string | null
          enabled: boolean
          enabled_counts: Json | null
          key: string
          last_run_at: string | null
          locked_reason: string | null
          reason: string | null
        }
        Insert: {
          batch_size?: number
          changed_at?: string | null
          changed_by?: string | null
          changed_by_display_id?: string | null
          enabled?: boolean
          enabled_counts?: Json | null
          key: string
          last_run_at?: string | null
          locked_reason?: string | null
          reason?: string | null
        }
        Update: {
          batch_size?: number
          changed_at?: string | null
          changed_by?: string | null
          changed_by_display_id?: string | null
          enabled?: boolean
          enabled_counts?: Json | null
          key?: string
          last_run_at?: string | null
          locked_reason?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      retention_runs: {
        Row: {
          counts: Json
          failed: number
          finished_at: string
          id: number
          job: string
          remaining: number
          started_at: string
        }
        Insert: {
          counts: Json
          failed?: number
          finished_at?: string
          id?: number
          job: string
          remaining?: number
          started_at: string
        }
        Update: {
          counts?: Json
          failed?: number
          finished_at?: string
          id?: number
          job?: string
          remaining?: number
          started_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          client_display_name: string
          client_id: string | null
          created_at: string
          id: string
          rating: number
          removed_at: string | null
          reply: string | null
          reply_at: string | null
          report_decided_at: string | null
          report_note: string | null
          report_reason: string | null
          report_status: string | null
          reported_at: string | null
          shop_id: string
          signals_cleared_at: string | null
          text: string | null
          updated_at: string
        }
        Insert: {
          booking_id: string
          client_display_name: string
          client_id?: string | null
          created_at?: string
          id?: string
          rating: number
          removed_at?: string | null
          reply?: string | null
          reply_at?: string | null
          report_decided_at?: string | null
          report_note?: string | null
          report_reason?: string | null
          report_status?: string | null
          reported_at?: string | null
          shop_id: string
          signals_cleared_at?: string | null
          text?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string
          client_display_name?: string
          client_id?: string | null
          created_at?: string
          id?: string
          rating?: number
          removed_at?: string | null
          reply?: string | null
          reply_at?: string | null
          report_decided_at?: string | null
          report_note?: string | null
          report_reason?: string | null
          report_status?: string | null
          reported_at?: string | null
          shop_id?: string
          signals_cleared_at?: string | null
          text?: string | null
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
            foreignKeyName: "reviews_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "reviews_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      schema_version: {
        Row: {
          id: number
          version: number
        }
        Insert: {
          id?: number
          version: number
        }
        Update: {
          id?: number
          version?: number
        }
        Relationships: []
      }
      service_areas: {
        Row: {
          anchors: Json
          code: string
          created_at: string
          launched_at: string | null
          mode: string
          name_en: string
          name_ro: string
        }
        Insert: {
          anchors: Json
          code: string
          created_at?: string
          launched_at?: string | null
          mode?: string
          name_en: string
          name_ro: string
        }
        Update: {
          anchors?: Json
          code?: string
          created_at?: string
          launched_at?: string | null
          mode?: string
          name_en?: string
          name_ro?: string
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          enabled: boolean
          key: string
          name_en: string
          name_ro: string
          position: number
        }
        Insert: {
          enabled?: boolean
          key: string
          name_en: string
          name_ro: string
          position?: number
        }
        Update: {
          enabled?: boolean
          key?: string
          name_en?: string
          name_ro?: string
          position?: number
        }
        Relationships: []
      }
      services: {
        Row: {
          category_key: string
          enabled: boolean
          icon: string | null
          id: string
          name_en: string
          name_ro: string
          position: number
          reminder_months: number | null
        }
        Insert: {
          category_key: string
          enabled?: boolean
          icon?: string | null
          id: string
          name_en: string
          name_ro: string
          position?: number
          reminder_months?: number | null
        }
        Update: {
          category_key?: string
          enabled?: boolean
          icon?: string | null
          id?: string
          name_en?: string
          name_ro?: string
          position?: number
          reminder_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_key_fkey"
            columns: ["category_key"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["key"]
          },
        ]
      }
      shop_billing: {
        Row: {
          anaf_address: string | null
          anaf_checked_at: string | null
          anaf_cui: string | null
          anaf_hidden_at: string | null
          anaf_name: string | null
          anaf_name_match: boolean | null
          anaf_name_notified_at: string | null
          anaf_problem_since: string | null
          anaf_status: string | null
          anaf_vat_payer: boolean | null
          bank_name: string | null
          billing_email: string | null
          created_at: string
          iban: string | null
          legal_address: string | null
          legal_name: string | null
          legal_rep: string | null
          reg_com: string | null
          shop_id: string
          updated_at: string
          vat_id: string | null
          vat_payer: boolean
        }
        Insert: {
          anaf_address?: string | null
          anaf_checked_at?: string | null
          anaf_cui?: string | null
          anaf_hidden_at?: string | null
          anaf_name?: string | null
          anaf_name_match?: boolean | null
          anaf_name_notified_at?: string | null
          anaf_problem_since?: string | null
          anaf_status?: string | null
          anaf_vat_payer?: boolean | null
          bank_name?: string | null
          billing_email?: string | null
          created_at?: string
          iban?: string | null
          legal_address?: string | null
          legal_name?: string | null
          legal_rep?: string | null
          reg_com?: string | null
          shop_id: string
          updated_at?: string
          vat_id?: string | null
          vat_payer?: boolean
        }
        Update: {
          anaf_address?: string | null
          anaf_checked_at?: string | null
          anaf_cui?: string | null
          anaf_hidden_at?: string | null
          anaf_name?: string | null
          anaf_name_match?: boolean | null
          anaf_name_notified_at?: string | null
          anaf_problem_since?: string | null
          anaf_status?: string | null
          anaf_vat_payer?: boolean | null
          bank_name?: string | null
          billing_email?: string | null
          created_at?: string
          iban?: string | null
          legal_address?: string | null
          legal_name?: string | null
          legal_rep?: string | null
          reg_com?: string | null
          shop_id?: string
          updated_at?: string
          vat_id?: string | null
          vat_payer?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "shop_billing_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_billing_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_client_cars: {
        Row: {
          added_to_garage_at: string | null
          client_id: string | null
          created_at: string
          id: string
          import_id: string | null
          make: string
          model: string
          plate: string | null
          plate_norm: string | null
          shop_id: string
          vin: string | null
          year: number | null
        }
        Insert: {
          added_to_garage_at?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          import_id?: string | null
          make: string
          model?: string
          plate?: string | null
          plate_norm?: string | null
          shop_id: string
          vin?: string | null
          year?: number | null
        }
        Update: {
          added_to_garage_at?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          import_id?: string | null
          make?: string
          model?: string
          plate?: string | null
          plate_norm?: string | null
          shop_id?: string
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_client_cars_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "shop_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_client_cars_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "shop_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_client_cars_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_client_cars_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_clients: {
        Row: {
          client_id: string | null
          created_at: string
          email: string | null
          id: string
          import_id: string | null
          name: string
          phone: string | null
          shop_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          import_id?: string | null
          name: string
          phone?: string | null
          shop_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          import_id?: string | null
          name?: string
          phone?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_clients_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_clients_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "shop_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_clients_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_clients_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_closures: {
        Row: {
          created_at: string
          end_date: string
          id: string
          label: string | null
          shop_id: string
          start_date: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          label?: string | null
          shop_id: string
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          label?: string | null
          shop_id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_closures_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_closures_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_hours: {
        Row: {
          close_time: string | null
          is_closed: boolean
          open_time: string | null
          shop_id: string
          weekday: number
        }
        Insert: {
          close_time?: string | null
          is_closed?: boolean
          open_time?: string | null
          shop_id: string
          weekday: number
        }
        Update: {
          close_time?: string | null
          is_closed?: boolean
          open_time?: string | null
          shop_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "shop_hours_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_hours_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_imports: {
        Row: {
          cars: number
          clients: number
          created_at: string
          created_by: string | null
          file_name: string | null
          id: string
          jobs: number
          row_count: number
          shop_id: string
          undone_at: string | null
        }
        Insert: {
          cars?: number
          clients?: number
          created_at?: string
          created_by?: string | null
          file_name?: string | null
          id?: string
          jobs?: number
          row_count?: number
          shop_id: string
          undone_at?: string | null
        }
        Update: {
          cars?: number
          clients?: number
          created_at?: string
          created_by?: string | null
          file_name?: string | null
          id?: string
          jobs?: number
          row_count?: number
          shop_id?: string
          undone_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_imports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_imports_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_imports_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_photos: {
        Row: {
          created_at: string
          id: string
          path: string
          position: number
          shop_id: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          path: string
          position?: number
          shop_id: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          position?: number
          shop_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_photos_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_photos_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_quote_numbers: {
        Row: {
          next_number: number
          shop_id: string
        }
        Insert: {
          next_number?: number
          shop_id: string
        }
        Update: {
          next_number?: number
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_quote_numbers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_quote_numbers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_referrals: {
        Row: {
          applied_at: string | null
          code: string
          created_at: string
          decided_at: string | null
          referred_vat_id: string | null
          referrer_shop_id: string
          refused_reason: string | null
          reversed_amount: number | null
          reversed_at: string | null
          revoked_at: string | null
          revoked_reason: string | null
          reward_amount: number | null
          reward_days: number | null
          reward_kind: string | null
          shop_id: string
          status: string
          stripe_balance_transaction: string | null
          stripe_reversal_transaction: string | null
        }
        Insert: {
          applied_at?: string | null
          code: string
          created_at?: string
          decided_at?: string | null
          referred_vat_id?: string | null
          referrer_shop_id: string
          refused_reason?: string | null
          reversed_amount?: number | null
          reversed_at?: string | null
          revoked_at?: string | null
          revoked_reason?: string | null
          reward_amount?: number | null
          reward_days?: number | null
          reward_kind?: string | null
          shop_id: string
          status?: string
          stripe_balance_transaction?: string | null
          stripe_reversal_transaction?: string | null
        }
        Update: {
          applied_at?: string | null
          code?: string
          created_at?: string
          decided_at?: string | null
          referred_vat_id?: string | null
          referrer_shop_id?: string
          refused_reason?: string | null
          reversed_amount?: number | null
          reversed_at?: string | null
          revoked_at?: string | null
          revoked_reason?: string | null
          reward_amount?: number | null
          reward_days?: number | null
          reward_kind?: string | null
          shop_id?: string
          status?: string
          stripe_balance_transaction?: string | null
          stripe_reversal_transaction?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_referrals_referrer_shop_id_fkey"
            columns: ["referrer_shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_referrals_referrer_shop_id_fkey"
            columns: ["referrer_shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_referrals_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_referrals_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_services: {
        Row: {
          created_at: string
          service_id: string
          shop_id: string
        }
        Insert: {
          created_at?: string
          service_id: string
          shop_id: string
        }
        Update: {
          created_at?: string
          service_id?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_services_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_services_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_staff: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invite_emailed_at: string | null
          invite_emailed_hash: string | null
          invite_token_hash: string | null
          invited_at: string
          invited_email: string | null
          role: string
          shop_id: string
          user_id: string | null
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invite_emailed_at?: string | null
          invite_emailed_hash?: string | null
          invite_token_hash?: string | null
          invited_at?: string
          invited_email?: string | null
          role?: string
          shop_id: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invite_emailed_at?: string | null
          invite_emailed_hash?: string | null
          invite_token_hash?: string | null
          invited_at?: string
          invited_email?: string | null
          role?: string
          shop_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_staff_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_staff_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_staff_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          active: boolean
          amenities: string[]
          area: string | null
          auto_confirm: boolean
          billing_reminder_dismissed_at: string | null
          cancel_deadline_hours: number
          capacity_reviewed_at: string | null
          cars_per_slot: number
          city: string
          county: string | null
          created_at: string
          daily_capacity: number
          daily_digest: boolean
          description: string | null
          facebook: string | null
          founder: boolean
          hours_reviewed_at: string | null
          id: string
          inspection_fee: number
          labor_rate: number | null
          lang: string
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          loyalty_l1: number | null
          loyalty_l2: number | null
          max_advance_days: number
          min_notice_hours: number
          monthly_report: boolean
          name: string
          new_client_offer: number | null
          new_client_offer_services: string[] | null
          new_client_offer_until: string | null
          owner_id: string
          phone: string | null
          phone2: string | null
          postal_code: string | null
          quiet_day_offer: number | null
          quiet_days: number[]
          quote_terms: string | null
          setup_completed_at: string | null
          slot_minutes: number
          sms_on_new_booking: boolean
          street: string | null
          suspended: boolean
          updated_at: string
          website: string | null
          year_established: number | null
        }
        Insert: {
          active?: boolean
          amenities?: string[]
          area?: string | null
          auto_confirm?: boolean
          billing_reminder_dismissed_at?: string | null
          cancel_deadline_hours?: number
          capacity_reviewed_at?: string | null
          cars_per_slot?: number
          city: string
          county?: string | null
          created_at?: string
          daily_capacity?: number
          daily_digest?: boolean
          description?: string | null
          facebook?: string | null
          founder?: boolean
          hours_reviewed_at?: string | null
          id?: string
          inspection_fee?: number
          labor_rate?: number | null
          lang?: string
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          loyalty_l1?: number | null
          loyalty_l2?: number | null
          max_advance_days?: number
          min_notice_hours?: number
          monthly_report?: boolean
          name: string
          new_client_offer?: number | null
          new_client_offer_services?: string[] | null
          new_client_offer_until?: string | null
          owner_id: string
          phone?: string | null
          phone2?: string | null
          postal_code?: string | null
          quiet_day_offer?: number | null
          quiet_days?: number[]
          quote_terms?: string | null
          setup_completed_at?: string | null
          slot_minutes?: number
          sms_on_new_booking?: boolean
          street?: string | null
          suspended?: boolean
          updated_at?: string
          website?: string | null
          year_established?: number | null
        }
        Update: {
          active?: boolean
          amenities?: string[]
          area?: string | null
          auto_confirm?: boolean
          billing_reminder_dismissed_at?: string | null
          cancel_deadline_hours?: number
          capacity_reviewed_at?: string | null
          cars_per_slot?: number
          city?: string
          county?: string | null
          created_at?: string
          daily_capacity?: number
          daily_digest?: boolean
          description?: string | null
          facebook?: string | null
          founder?: boolean
          hours_reviewed_at?: string | null
          id?: string
          inspection_fee?: number
          labor_rate?: number | null
          lang?: string
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          loyalty_l1?: number | null
          loyalty_l2?: number | null
          max_advance_days?: number
          min_notice_hours?: number
          monthly_report?: boolean
          name?: string
          new_client_offer?: number | null
          new_client_offer_services?: string[] | null
          new_client_offer_until?: string | null
          owner_id?: string
          phone?: string | null
          phone2?: string | null
          postal_code?: string | null
          quiet_day_offer?: number | null
          quiet_days?: number[]
          quote_terms?: string | null
          setup_completed_at?: string | null
          slot_minutes?: number
          sms_on_new_booking?: boolean
          street?: string | null
          suspended?: boolean
          updated_at?: string
          website?: string | null
          year_established?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shops_area_fkey"
            columns: ["area"]
            isOneToOne: false
            referencedRelation: "service_areas"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "shops_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_completions: {
        Row: {
          created_at: string
          email: string | null
          email_confirmed_at: string | null
          id: string
          raw_app_meta_data: Json
          raw_user_meta_data: Json
        }
        Insert: {
          created_at?: string
          email?: string | null
          email_confirmed_at?: string | null
          id: string
          raw_app_meta_data: Json
          raw_user_meta_data: Json
        }
        Update: {
          created_at?: string
          email?: string | null
          email_confirmed_at?: string | null
          id?: string
          raw_app_meta_data?: Json
          raw_user_meta_data?: Json
        }
        Relationships: []
      }
      slot_waitlist: {
        Row: {
          client_id: string
          created_at: string
          date: string
          notified_at: string | null
          shop_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          date: string
          notified_at?: string | null
          shop_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          date?: string
          notified_at?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "slot_waitlist_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slot_waitlist_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "slot_waitlist_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_events: {
        Row: {
          created_at: string
          id: string
          payload: Json
          processed_at: string | null
          type: string
        }
        Insert: {
          created_at?: string
          id: string
          payload: Json
          processed_at?: string | null
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          payload?: Json
          processed_at?: string | null
          type?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billed_seats: number | null
          billing_months: number
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          ended_reason: string | null
          free_seats: number
          launch_offer: boolean
          next_payment_attempt: string | null
          payment_failed_at: string | null
          payment_failed_key: string | null
          period_discount: number
          price_ron: number
          seat_price_ron: number
          seats: number
          shop_id: string
          status: string
          status_changed_at: string | null
          stripe_customer_id: string | null
          stripe_status: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          trial_reminded: Json
          updated_at: string
        }
        Insert: {
          billed_seats?: number | null
          billing_months?: number
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          ended_reason?: string | null
          free_seats?: number
          launch_offer?: boolean
          next_payment_attempt?: string | null
          payment_failed_at?: string | null
          payment_failed_key?: string | null
          period_discount?: number
          price_ron: number
          seat_price_ron?: number
          seats?: number
          shop_id: string
          status?: string
          status_changed_at?: string | null
          stripe_customer_id?: string | null
          stripe_status?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_reminded?: Json
          updated_at?: string
        }
        Update: {
          billed_seats?: number | null
          billing_months?: number
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          ended_reason?: string | null
          free_seats?: number
          launch_offer?: boolean
          next_payment_attempt?: string | null
          payment_failed_at?: string | null
          payment_failed_key?: string | null
          period_discount?: number
          price_ron?: number
          seat_price_ron?: number
          seats?: number
          shop_id?: string
          status?: string
          status_changed_at?: string | null
          stripe_customer_id?: string | null
          stripe_status?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_reminded?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "subscriptions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_files: {
        Row: {
          attached_at: string | null
          created_at: string
          from_staff: boolean
          id: string
          message_id: string | null
          mime: string
          name: string
          path: string
          sha256: string
          size: number
          suggestion_id: string | null
          uploaded_by: string | null
        }
        Insert: {
          attached_at?: string | null
          created_at?: string
          from_staff: boolean
          id?: string
          message_id?: string | null
          mime: string
          name: string
          path: string
          sha256: string
          size: number
          suggestion_id?: string | null
          uploaded_by?: string | null
        }
        Update: {
          attached_at?: string | null
          created_at?: string
          from_staff?: boolean
          id?: string
          message_id?: string | null
          mime?: string
          name?: string
          path?: string
          sha256?: string
          size?: number
          suggestion_id?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_files_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "suggestion_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestion_files_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestion_files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_messages: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          from_staff: boolean
          id: string
          suggestion_id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          from_staff: boolean
          id?: string
          suggestion_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          from_staff?: boolean
          id?: string
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestion_messages_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_notes: {
        Row: {
          author_display_id: string | null
          author_id: string | null
          body: string
          created_at: string
          id: string
          suggestion_id: string
        }
        Insert: {
          author_display_id?: string | null
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          suggestion_id: string
        }
        Update: {
          author_display_id?: string | null
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestion_notes_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestions: {
        Row: {
          assigned_at: string | null
          assigned_to: string | null
          author_id: string | null
          author_read_at: string | null
          author_role: string
          body: string
          booking_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          escalated_at: string | null
          escalated_by: string | null
          escalated_to: string | null
          escalation_reason: string | null
          first_response_at: string | null
          former_author_id: string | null
          id: string
          last_activity_at: string
          last_staff_message_at: string | null
          last_user_message_at: string | null
          resolved_at: string | null
          shop_id: string | null
          status: string
          title: string | null
          updated_at: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_to?: string | null
          author_id?: string | null
          author_read_at?: string | null
          author_role: string
          body: string
          booking_id?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          escalated_at?: string | null
          escalated_by?: string | null
          escalated_to?: string | null
          escalation_reason?: string | null
          first_response_at?: string | null
          former_author_id?: string | null
          id?: string
          last_activity_at?: string
          last_staff_message_at?: string | null
          last_user_message_at?: string | null
          resolved_at?: string | null
          shop_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          assigned_at?: string | null
          assigned_to?: string | null
          author_id?: string | null
          author_read_at?: string | null
          author_role?: string
          body?: string
          booking_id?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          escalated_at?: string | null
          escalated_by?: string | null
          escalated_to?: string | null
          escalation_reason?: string | null
          first_response_at?: string | null
          former_author_id?: string | null
          id?: string
          last_activity_at?: string
          last_staff_message_at?: string | null
          last_user_message_at?: string | null
          resolved_at?: string | null
          shop_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestions_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_category_fkey"
            columns: ["category"]
            isOneToOne: false
            referencedRelation: "support_categories"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "suggestions_escalated_by_fkey"
            columns: ["escalated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "suggestions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestions_anonymous: {
        Row: {
          author_role: string
          created_month: string
          final_status: string
          findings: Json
          id: string
          pending_text: string | null
          proposed_text: string | null
          review_due_at: string | null
          text: string | null
          text_state: string
        }
        Insert: {
          author_role: string
          created_month: string
          final_status: string
          findings?: Json
          id?: string
          pending_text?: string | null
          proposed_text?: string | null
          review_due_at?: string | null
          text?: string | null
          text_state?: string
        }
        Update: {
          author_role?: string
          created_month?: string
          final_status?: string
          findings?: Json
          id?: string
          pending_text?: string | null
          proposed_text?: string | null
          review_due_at?: string | null
          text?: string | null
          text_state?: string
        }
        Relationships: []
      }
      support_categories: {
        Row: {
          active: boolean
          created_at: string
          key: string
          name_en: string
          name_ro: string
          position: number
          roles: string[]
        }
        Insert: {
          active?: boolean
          created_at?: string
          key: string
          name_en: string
          name_ro: string
          position?: number
          roles?: string[]
        }
        Update: {
          active?: boolean
          created_at?: string
          key?: string
          name_en?: string
          name_ro?: string
          position?: number
          roles?: string[]
        }
        Relationships: []
      }
      support_file_deletions: {
        Row: {
          path: string
          queued_at: string
        }
        Insert: {
          path: string
          queued_at?: string
        }
        Update: {
          path?: string
          queued_at?: string
        }
        Relationships: []
      }
      support_signals: {
        Row: {
          audience: string
          author_id: string | null
          changed_at: string
          id: number
          suggestion_id: string
        }
        Insert: {
          audience: string
          author_id?: string | null
          changed_at?: string
          id?: never
          suggestion_id: string
        }
        Update: {
          audience?: string
          author_id?: string | null
          changed_at?: string
          id?: never
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_signals_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      support_stats_monthly: {
        Row: {
          author_role: string
          category: string
          escalated: number
          first_response_count: number
          first_response_minutes: number
          month: string
          requests: number
          resolution_count: number
          resolution_minutes: number
          resolved: number
        }
        Insert: {
          author_role: string
          category: string
          escalated?: number
          first_response_count?: number
          first_response_minutes?: number
          month: string
          requests?: number
          resolution_count?: number
          resolution_minutes?: number
          resolved?: number
        }
        Update: {
          author_role?: string
          category?: string
          escalated?: number
          first_response_count?: number
          first_response_minutes?: number
          month?: string
          requests?: number
          resolution_count?: number
          resolution_minutes?: number
          resolved?: number
        }
        Relationships: []
      }
      threads: {
        Row: {
          client_id: string | null
          client_last_read_at: string | null
          client_name: string | null
          created_at: string
          id: string
          last_message_at: string | null
          shop_id: string
          shop_last_read_at: string | null
        }
        Insert: {
          client_id?: string | null
          client_last_read_at?: string | null
          client_name?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          shop_id: string
          shop_last_read_at?: string | null
        }
        Update: {
          client_id?: string | null
          client_last_read_at?: string | null
          client_name?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          shop_id?: string
          shop_last_read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "threads_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "threads_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "threads_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_intakes: {
        Row: {
          booking_id: string
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          created_by: string | null
          damages: Json
          fuel: number | null
          keep_parts: boolean | null
          notes: string | null
          odometer: number | null
          personal_items: string | null
          photos: string[]
          road_test: boolean | null
          shop_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          booking_id: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string | null
          damages?: Json
          fuel?: number | null
          keep_parts?: boolean | null
          notes?: string | null
          odometer?: number | null
          personal_items?: string | null
          photos?: string[]
          road_test?: boolean | null
          shop_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          booking_id?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string | null
          damages?: Json
          fuel?: number | null
          keep_parts?: boolean | null
          notes?: string | null
          odometer?: number | null
          personal_items?: string | null
          photos?: string[]
          road_test?: boolean | null
          shop_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_intakes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_intakes_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_intakes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_intakes_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shop_ratings"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "vehicle_intakes_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_intakes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      shop_ratings: {
        Row: {
          average: number | null
          rating_sum: number | null
          review_count: number | null
          shop_id: string | null
          weighted_score: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_company_invite: {
        Args: { p_request_id: string; p_token: string }
        Returns: Json
      }
      accepted_quote_lines: { Args: { p_booking_id: string }; Returns: Json }
      account_email: { Args: { p_user_id: string }; Returns: string }
      account_fingerprint: {
        Args: { p_kind: string; p_value: string }
        Returns: string
      }
      account_fingerprints_of: {
        Args: { p_user_id: string }
        Returns: {
          hash: string
          kind: string
        }[]
      }
      acknowledge_no_show_notice: {
        Args: { p_request_id: string }
        Returns: Json
      }
      active_no_show_count: {
        Args: { p_client_id: string; p_days?: number }
        Returns: number
      }
      add_account_fingerprints: {
        Args: { p_reason: string; p_user_id: string }
        Returns: undefined
      }
      add_local_days: {
        Args: { p_at: string; p_days: number }
        Returns: string
      }
      admin_account_activity: {
        Args: {
          p_before?: string
          p_before_key?: string
          p_category?: string
          p_id: string
          p_kind: string
          p_limit?: number
          p_q?: string
        }
        Returns: Json
      }
      admin_account_deletion: {
        Args: {
          p_admin_id: string
          p_reason: string
          p_session: string
          p_user_id: string
        }
        Returns: string
      }
      admin_audit: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_entity_id: string
          p_entity_type: string
        }
        Returns: undefined
      }
      admin_audit_key: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_entity_id: string
          p_entity_type: string
        }
        Returns: undefined
      }
      admin_audit_privacy_report: { Args: never; Returns: Json }
      admin_create_category: {
        Args: {
          p_key: string
          p_name_en: string
          p_name_ro: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_create_service: {
        Args: {
          p_category_key: string
          p_icon: string
          p_id: string
          p_name_en: string
          p_name_ro: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_decide_no_show_dispute: {
        Args: {
          p_decision: string
          p_dispute_id: string
          p_note: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_decide_review: {
        Args: {
          p_decision: string
          p_note: string
          p_request_id: string
          p_review_id: string
        }
        Returns: Json
      }
      admin_decide_suspect_review: {
        Args: {
          p_decision: string
          p_note: string
          p_request_id: string
          p_review_id: string
        }
        Returns: Json
      }
      admin_digest_counts: { Args: { p_now?: string }; Returns: Json }
      admin_end_admin_sessions: {
        Args: { p_reason: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      admin_end_my_other_sessions: {
        Args: { p_reason: string; p_request_id: string }
        Returns: Json
      }
      admin_export: {
        Args: { p_filters?: Json; p_kind: string; p_reason?: string }
        Returns: Json
      }
      admin_extend_company_trial: {
        Args: { p_company: string; p_days: number; p_reason?: string; p_request_id: string }
        Returns: Json
      }
      admin_extend_trial: {
        Args: { p_days: number; p_reason?: string; p_request_id: string; p_shop_id: string }
        Returns: Json
      }
      admin_force_cancel: {
        Args: { p_booking_id: string; p_reason: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_get_booking: { Args: { p_booking_id: string }; Returns: Json }
      admin_get_client: { Args: { p_user_id: string }; Returns: Json }
      admin_get_legal_hold: { Args: { p_id: string }; Returns: Json }
      admin_get_settings: { Args: never; Returns: Json }
      admin_get_shop: { Args: { p_shop_id: string }; Returns: Json }
      admin_grant_report_credit: {
        Args: { p_reason?: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      admin_grant_support: {
        Args: { p_account: string; p_level?: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      admin_help_delete_article: {
        Args: { p_id: string; p_request_id: string }
        Returns: Json
      }
      admin_help_delete_category: {
        Args: { p_id: string; p_request_id: string }
        Returns: Json
      }
      admin_help_get_article: { Args: { p_id: string }; Returns: Json }
      admin_help_list: { Args: never; Returns: Json }
      admin_procedure_acknowledgements: { Args: { p_id: string }; Returns: Json }
      admin_procedure_approve: {
        Args: { p_publish: boolean; p_request_id: string; p_version_id: string }
        Returns: Json
      }
      admin_procedure_archive: {
        Args: { p_archived: boolean; p_id: string; p_request_id: string }
        Returns: Json
      }
      admin_procedure_publish: {
        Args: { p_request_id: string; p_version_id: string }
        Returns: Json
      }
      admin_procedure_set_responsible: {
        Args: { p_category: string; p_request_id: string; p_user: string | null }
        Returns: Json
      }
      admin_procedure_set_settings: {
        Args: { p_id: string; p_procedure: Json; p_request_id: string }
        Returns: Json
      }
      admin_help_move: {
        Args: {
          p_direction: number
          p_id: string
          p_kind: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_help_save_article: {
        Args: { p_article: Json; p_id: string | null; p_request_id: string }
        Returns: Json
      }
      admin_help_save_category: {
        Args: { p_category: Json; p_id: string | null; p_request_id: string }
        Returns: Json
      }
      admin_help_set_article_status: {
        Args: { p_id: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      admin_list_admins: { Args: never; Returns: Json }
      admin_list_audit: {
        Args: { p_before?: string; p_limit?: number }
        Returns: Json
      }
      admin_list_bookings: {
        Args: {
          p_client_id?: string
          p_from?: string
          p_limit?: number
          p_q?: string
          p_shop_id?: string
          p_statuses?: string[]
          p_to?: string
        }
        Returns: Json
      }
      admin_list_catalog: { Args: never; Returns: Json }
      admin_list_clients: { Args: never; Returns: Json }
      admin_list_company_checks: { Args: never; Returns: Json }
      admin_list_failed_fleet_events: { Args: never; Returns: Json }
      admin_list_fleet_companies: { Args: never; Returns: Json }
      admin_list_history_reports: { Args: never; Returns: Json }
      admin_list_legal_holds: { Args: { p_state?: string }; Returns: Json }
      admin_list_no_show_disputes: { Args: never; Returns: Json }
      admin_list_notices: { Args: never; Returns: Json }
      admin_list_retention_jobs: { Args: never; Returns: Json }
      admin_list_reviews: { Args: { p_q?: string }; Returns: Json }
      admin_list_service_areas: { Args: never; Returns: Json }
      admin_list_shops: { Args: never; Returns: Json }
      admin_list_subscriptions: { Args: never; Returns: Json }
      admin_list_suggestions: { Args: never; Returns: Json }
      admin_list_support_agents: { Args: never; Returns: Json }
      admin_list_suspect_reviews: { Args: never; Returns: Json }
      admin_move_catalog_item: {
        Args: {
          p_direction: number
          p_id: string
          p_kind: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_no_show_dispute_json: {
        Args: { p: Database["public"]["Tables"]["no_show_disputes"]["Row"] }
        Returns: Json
      }
      admin_notice_preview: {
        Args: { p_audience: string; p_city: string }
        Returns: Json
      }
      admin_overview: { Args: never; Returns: Json }
      admin_pending_reports: { Args: never; Returns: number }
      admin_place_legal_hold: {
        Args: {
          p_account: string
          p_basis: string
          p_reason: string
          p_reference: string
          p_request_id: string
          p_responsible: string
          p_suggestion: string
        }
        Returns: Json
      }
      admin_release_legal_hold: {
        Args: { p_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      admin_retention_preview: { Args: { p_job: string }; Returns: Json }
      admin_retry_fleet_event: {
        Args: { p_id: number; p_request_id: string }
        Returns: Json
      }
      admin_return_request: {
        Args: { p_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      admin_review_json: {
        Args: { p_review: Database["public"]["Tables"]["reviews"]["Row"] }
        Returns: Json
      }
      admin_review_legal_hold: {
        Args: {
          p_id: string
          p_note: string
          p_request_id: string
          p_responsible: string
        }
        Returns: Json
      }
      admin_revoke_support: {
        Args: { p_reason: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      admin_security_events: {
        Args: { p_before?: string; p_limit?: number; p_severity?: string }
        Returns: Json
      }
      admin_send_notice: {
        Args: {
          p_audience: string
          p_body_en: string
          p_body_ro: string
          p_city: string
          p_push: boolean
          p_request_id: string
          p_title_en: string
          p_title_ro: string
        }
        Returns: Json
      }
      admin_set_support_level: {
        Args: { p_level: string; p_reason: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      admin_set_account_suspended: {
        Args: {
          p_reason: string
          p_request_id: string
          p_suspended: boolean
          p_user_id: string
        }
        Returns: Json
      }
      admin_set_admin_suspended: {
        Args: {
          p_reason: string
          p_request_id: string
          p_suspended: boolean
          p_user_id: string
        }
        Returns: Json
      }
      admin_set_area_mode: {
        Args: { p_code: string; p_mode: string; p_request_id: string }
        Returns: Json
      }
      admin_set_company_plan: {
        Args: { p_company: string; p_plan_key: string; p_reason?: string; p_request_id: string }
        Returns: Json
      }
      admin_set_notification_text: {
        Args: {
          p_body_en: string
          p_body_ro: string
          p_key: string
          p_request_id: string
          p_title_en: string
          p_title_ro: string
        }
        Returns: Json
      }
      admin_set_retention_job: {
        Args: {
          p_batch_size: number
          p_enabled: boolean
          p_expected: Json
          p_job: string
          p_reason: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_set_service_reminder: {
        Args: { p_id: string; p_months: number; p_request_id: string }
        Returns: Json
      }
      admin_set_shop_suspended: {
        Args: {
          p_reason: string
          p_request_id: string
          p_shop_id: string
          p_suspended: boolean
        }
        Returns: Json
      }
      admin_set_subscription_price: {
        Args: { p_price: number; p_reason?: string; p_request_id: string; p_shop_id: string }
        Returns: Json
      }
      admin_set_subscription_status: {
        Args: { p_request_id: string; p_shop_id: string; p_status: string }
        Returns: Json
      }
      admin_set_suggestion_status: {
        Args: { p_id: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      admin_subscription_rows: { Args: never; Returns: Json }
      admin_support_stats: { Args: { p_from: string; p_to: string }; Returns: Json }
      admin_team_admins: { Args: never; Returns: Json }
      admin_update_category: {
        Args: {
          p_enabled: boolean
          p_key: string
          p_name_en: string
          p_name_ro: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_update_fleet_plan: {
        Args: {
          p_included_members: number
          p_key: string
          p_member_price_ron: number
          p_price_ron: number
          p_request_id: string
          p_vehicle_limit: number
        }
        Returns: Json
      }
      admin_update_service: {
        Args: {
          p_category_key: string
          p_enabled: boolean
          p_icon: string
          p_id: string
          p_name_en: string
          p_name_ro: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_update_settings: {
        Args: { p_reason?: string; p_request_id: string; p_settings: Json }
        Returns: Json
      }
      admin_update_shop: {
        Args: {
          p_billing: Json
          p_reason?: string
          p_request_id: string
          p_shop: Json
          p_shop_id: string
        }
        Returns: Json
      }
      admin_vehicle_duplicates: { Args: never; Returns: Json }
      admin_verify_phone: {
        Args: { p_reason?: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      admin_void_history_report: {
        Args: { p_reason: string; p_report_id: string; p_request_id: string }
        Returns: Json
      }
      admin_withdraw_notice: {
        Args: { p_notice_id: string; p_request_id: string }
        Returns: Json
      }
      app_limit: { Args: { p_default: number; p_key: string }; Returns: number }
      apply_quote_answer: {
        Args: { p_ids: string[]; p_quote_id: string }
        Returns: {
          approved: number
          choices: number
          total: number
        }[]
      }
      area_for_address: {
        Args: { p_city: string; p_county: string; p_lat: number; p_lng: number }
        Returns: string
      }
      area_for_point: {
        Args: { p_lat: number; p_lng: number }
        Returns: string
      }
      area_key: { Args: { p: string }; Returns: string }
      area_live: { Args: { p_code: string }; Returns: boolean }
      assign_quote_number: {
        Args: { p_booking: Database["public"]["Tables"]["bookings"]["Row"] }
        Returns: number
      }
      audit_entries: {
        Args: { p_entity_ids: string[]; p_limit?: number }
        Returns: Json
      }
      begin_history_report: {
        Args: {
          p_booking_id: string
          p_car_id: string
          p_lang: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      booking_event_params: {
        Args: { p_booking: Database["public"]["Tables"]["bookings"]["Row"] }
        Returns: Json
      }
      booking_for_caller: {
        Args: { b: Database["public"]["Tables"]["bookings"]["Row"] }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "bookings"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      booking_offer: {
        Args: {
          p_client_id: string
          p_date: string
          p_except?: string
          p_plate_norm: string
          p_services: string[]
          p_shop_id: string
          p_source: string
        }
        Returns: {
          kind: string
          percent: number
        }[]
      }
      booking_thread: { Args: { p_booking_id: string }; Returns: string }
      bucharest_today: { Args: never; Returns: string }
      bump_rights_version: {
        Args: { p_company: string; p_user: string }
        Returns: undefined
      }
      caller_aal: { Args: never; Returns: string }
      caller_can_write: { Args: never; Returns: boolean }
      caller_session_alive: { Args: never; Returns: boolean }
      can_read_booking: { Args: { p_booking_id: string }; Returns: boolean }
      can_read_booking_money: {
        Args: { p_booking_id: string }
        Returns: boolean
      }
      can_read_notice: {
        Args: { p_audience: string; p_city: string; p_created_at: string }
        Returns: boolean
      }
      can_read_shop: { Args: { p_shop_id: string }; Returns: boolean }
      can_read_thread: { Args: { p_thread_id: string }; Returns: boolean }
      cancel_booking: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancel_booking_t77: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancel_email_change: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      car_match: {
        Args: {
          p_except: string
          p_owner: string
          p_plate_norm: string
          p_vin: string
        }
        Returns: string
      }
      car_same: {
        Args: {
          p_plate_a: string
          p_plate_b: string
          p_vin_a: string
          p_vin_b: string
        }
        Returns: boolean
      }
      catalog_icon: { Args: { p_icon: string }; Returns: string }
      catalog_names: {
        Args: { p_name_en: string; p_name_ro: string }
        Returns: string[]
      }
      check_client_invite_code: { Args: { p_code: string }; Returns: boolean }
      check_phone_code: {
        Args: { p_code: string; p_request_id: string }
        Returns: Json
      }
      check_referral_code: { Args: { p_code: string }; Returns: boolean }
      check_slot: {
        Args: {
          p_client_rules: boolean
          p_date: string
          p_exclude_booking: string
          p_shop: Database["public"]["Tables"]["shops"]["Row"]
          p_slot: string
        }
        Returns: undefined
      }
      check_vehicle_fields: { Args: { p: Json }; Returns: undefined }
      city_key: { Args: { p: string }; Returns: string }
      claim_booking: { Args: { p_token: string }; Returns: Json }
      claim_notifications: { Args: { p_limit?: number }; Returns: Json }
      clean_intake_damages: { Args: { p_damages: Json }; Returns: Json }
      clean_quote_lines: {
        Args: { p_items: Json }
        Returns: {
          brand: string
          kind: string
          name: string
          option_group: number
          pos: number
          price: number
          quantity: number
          unit_price: number
          variant: string
        }[]
      }
      clean_text: { Args: { p: string }; Returns: string }
      client_no_show_count: {
        Args: { p_client_id: string; p_days?: number }
        Returns: number
      }
      close_resolved_support_requests: {
        Args: { p_now?: string }
        Returns: number
      }
      close_stale_bookings: { Args: { p_now?: string }; Returns: number }
      company_admin_count: { Args: { p_company: string }; Returns: number }
      company_audit: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_company: string
          p_entity_id: string
          p_entity_type: string
        }
        Returns: undefined
      }
      company_check_consequences: {
        Args: { p_billing: Database["public"]["Tables"]["shop_billing"]["Row"] }
        Returns: {
          anaf_address: string | null
          anaf_checked_at: string | null
          anaf_cui: string | null
          anaf_hidden_at: string | null
          anaf_name: string | null
          anaf_name_match: boolean | null
          anaf_name_notified_at: string | null
          anaf_problem_since: string | null
          anaf_status: string | null
          anaf_vat_payer: boolean | null
          bank_name: string | null
          billing_email: string | null
          created_at: string
          iban: string | null
          legal_address: string | null
          legal_name: string | null
          legal_rep: string | null
          reg_com: string | null
          shop_id: string
          updated_at: string
          vat_id: string | null
          vat_payer: boolean
        }
        SetofOptions: {
          from: "shop_billing"
          to: "shop_billing"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      company_check_target: {
        Args: { p_aal: string; p_shop_id: string; p_user_id: string }
        Returns: Json
      }
      company_checks_due: {
        Args: { p_limit?: number; p_now?: string }
        Returns: Json
      }
      company_deletion_blockers: { Args: { p_user: string }; Returns: Json }
      company_fix_deadline: { Args: { p_since: string }; Returns: string }
      company_json: {
        Args: { c: Database["public"]["Tables"]["companies"]["Row"] }
        Returns: Json
      }
      company_plan: { Args: { p_company: string }; Returns: Json }
      company_read_only: { Args: { p_company: string }; Returns: boolean }
      company_role: { Args: { p_company: string }; Returns: string }
      complete_job: {
        Args: {
          p_booking_id: string
          p_checked_by?: string
          p_confirm_jump?: boolean
          p_cost?: number
          p_odometer: number
          p_request_id: string
          p_warranty_months?: number
          p_work?: string
          p_work_by?: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      complete_signup: {
        Args: {
          p_city?: string
          p_lang: string
          p_name: string
          p_phone: string
          p_referral_code?: string
          p_request_id: string
          p_role: string
          p_shop_name?: string
          p_terms_version: string
        }
        Returns: Json
      }
      confirm_booking: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirm_vehicle_intake: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: Json
      }
      create_booking: {
        Args: {
          p_car?: Json
          p_car_id?: string
          p_company_vehicle_id?: string
          p_date: string
          p_extra_service_ids?: string[]
          p_note?: string
          p_request_id: string
          p_save_car?: boolean
          p_service_id: string
          p_share_history?: boolean
          p_shop_id: string
          p_slot: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_company: {
        Args: {
          p_address: string
          p_name: string
          p_reg_com: string
          p_request_id: string
          p_vat_id: string
        }
        Returns: Json
      }
      create_support_request: {
        Args: {
          p_body: string
          p_booking_ref: string
          p_category: string
          p_file_ids?: string[]
          p_request_id: string
          p_title: string
        }
        Returns: Json
      }
      create_support_request_a3a: {
        Args: {
          p_body: string
          p_booking_ref: string
          p_category: string
          p_request_id: string
          p_title: string
        }
        Returns: Json
      }
      current_sent_quote: {
        Args: { p_booking_id: string }
        Returns: {
          booking_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_by_user: string | null
          est_hours: number | null
          expires_at: string | null
          expiry_reminded_at: string | null
          id: string
          inspection_fee: number
          issuer: Json | null
          note: string | null
          recipient: Json | null
          sent_at: string
          sent_by: string | null
          status: string
          terms: string | null
          total_approved: number | null
          total_sent: number
          vat_rate: number | null
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_quote: {
        Args: {
          p_approved_item_ids: string[]
          p_booking_id: string
          p_quote_id: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_quote_t77: {
        Args: {
          p_approved_item_ids: string[]
          p_booking_id: string
          p_quote_id: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decline_booking: {
        Args: { p_booking_id: string; p_reason?: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dispatch_sweep: { Args: never; Returns: boolean }
      dispute_no_show: {
        Args: { p_booking_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      email_domain_blocked: { Args: { p_email: string }; Returns: boolean }
      end_expired_trials: { Args: { p_now?: string }; Returns: number }
      enforce_company_deadlines: { Args: { p_now?: string }; Returns: number }
      enqueue_referral_credit: {
        Args: { p_referral_shop_id: string }
        Returns: undefined
      }
      enqueue_referral_reversal: {
        Args: { p_referral_shop_id: string }
        Returns: undefined
      }
      ensure_thread: {
        Args: { p_client_id: string; p_shop_id: string }
        Returns: string
      }
      expire_quotes: { Args: never; Returns: number }
      expire_unanswered_requests: { Args: { p_now?: string }; Returns: number }
      export_my_data: { Args: never; Returns: Json }
      export_my_data_a3a: { Args: never; Returns: Json }
      export_my_data_a3b: { Args: never; Returns: Json }
      export_my_data_base: { Args: never; Returns: Json }
      export_my_data_t32: { Args: never; Returns: Json }
      export_my_data_t35: { Args: never; Returns: Json }
      export_my_data_t37b: { Args: never; Returns: Json }
      export_my_data_t77: { Args: never; Returns: Json }
      fail: { Args: { p_code: string; p_params?: Json }; Returns: undefined }
      finish_history_report: {
        Args: { p_generated_at?: string; p_path: string; p_report_id: string }
        Returns: boolean
      }
      finish_notifications: { Args: { p_results: Json }; Returns: number }
      fleet_add_reading: {
        Args: {
          p_company: string
          p_day: string
          p_km: number
          p_request_id: string
          p_vehicle: string
        }
        Returns: Json
      }
      fleet_archive_vehicle: {
        Args: { p_archived: boolean; p_request_id: string; p_vehicle: string }
        Returns: Json
      }
      fleet_assign_driver: {
        Args: { p_member: string; p_request_id: string; p_vehicle: string }
        Returns: Json
      }
      fleet_bookable_vehicles: { Args: never; Returns: Json }
      fleet_can: {
        Args: { p_capability: string; p_company: string }
        Returns: boolean
      }
      fleet_cancel_booking: {
        Args: { p_booking_id: string; p_reason: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fleet_claim_event: { Args: never; Returns: number }
      fleet_correct_reading: {
        Args: {
          p_km: number
          p_reading: string
          p_reason: string
          p_request_id: string
        }
        Returns: Json
      }
      fleet_daily: { Args: { p_today?: string }; Returns: Json }
      fleet_decide_quote: {
        Args: {
          p_approved_item_ids: string[]
          p_booking_id: string
          p_quote_id: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fleet_delete_expense: {
        Args: { p_expense: string; p_request_id: string }
        Returns: Json
      }
      fleet_delete_maintenance: {
        Args: { p_item: string; p_request_id: string }
        Returns: Json
      }
      fleet_enqueue: {
        Args: {
          p_booking: string
          p_company: string
          p_data: Json
          p_entity: string
          p_event: string
          p_key: string
        }
        Returns: undefined
      }
      fleet_event_failed: {
        Args: { p_code: string; p_error: string; p_id: number }
        Returns: undefined
      }
      fleet_expense_json: {
        Args: { e: Database["public"]["Tables"]["fleet_expenses"]["Row"] }
        Returns: Json
      }
      fleet_file_begin: {
        Args: {
          p_company: string
          p_issue: string
          p_mime: string
          p_size: number
          p_vehicle: string
        }
        Returns: Json
      }
      fleet_file_can_write: {
        Args: { p_company: string; p_vehicle: string }
        Returns: boolean
      }
      fleet_file_ticket: {
        Args: { p_path: string; p_user: string }
        Returns: undefined
      }
      fleet_file_ticket_done: { Args: { p_path: string }; Returns: undefined }
      fleet_file_ticket_ok: { Args: { p_name: string }; Returns: boolean }
      fleet_fuel_stats: {
        Args: {
          p_company: string
          p_from: string
          p_to: string
          p_vehicle: string
        }
        Returns: Json
      }
      fleet_has_feature: {
        Args: { p_company: string; p_feature: string }
        Returns: boolean
      }
      fleet_ignore_job_odometer: {
        Args: { p_booking: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      fleet_import_expense_readings: { Args: never; Returns: Json }
      fleet_issue_can_read: {
        Args: { p_issue: Database["public"]["Tables"]["fleet_issues"]["Row"] }
        Returns: boolean
      }
      fleet_issue_can_report: {
        Args: { p_company: string; p_vehicle: string }
        Returns: boolean
      }
      fleet_issue_check_photos: {
        Args: {
          p_company: string
          p_issue: string
          p_photos: Json
          p_vehicle: string
        }
        Returns: string[]
      }
      fleet_issue_detail: { Args: { p_issue: string }; Returns: Json }
      fleet_issue_json: {
        Args: { i: Database["public"]["Tables"]["fleet_issues"]["Row"] }
        Returns: Json
      }
      fleet_issue_path: { Args: { p_name: string }; Returns: boolean }
      fleet_issue_photo_can_delete: {
        Args: { p_name: string; p_owner: string }
        Returns: boolean
      }
      fleet_issue_photo_can_read: {
        Args: { p_name: string; p_owner: string }
        Returns: boolean
      }
      fleet_issue_photo_can_upload: {
        Args: { p_name: string }
        Returns: boolean
      }
      fleet_issue_photo_orphan: { Args: { p_name: string }; Returns: boolean }
      fleet_issue_photo_orphans: {
        Args: { p_limit?: number }
        Returns: string[]
      }
      fleet_job_json: {
        Args: {
          b: Database["public"]["Tables"]["bookings"]["Row"]
          p_money: boolean
        }
        Returns: Json
      }
      fleet_ledger: {
        Args: { p_company: string }
        Returns: {
          amount: number
          category: string
          day: string
          done: boolean
          id: string
          odometer: number
          shop_id: string
          shop_name: string
          vehicle_id: string
        }[]
      }
      fleet_log_export: {
        Args: { p_company: string; p_kind: string; p_rows: number }
        Returns: undefined
      }
      fleet_maintenance_json: {
        Args: { m: Database["public"]["Tables"]["fleet_maintenance"]["Row"] }
        Returns: Json
      }
      fleet_maintenance_status: {
        Args: {
          m: Database["public"]["Tables"]["fleet_maintenance"]["Row"]
          p_today?: string
        }
        Returns: Json
      }
      fleet_mark_expense: {
        Args: { p_expense: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      fleet_mark_maintenance_done: {
        Args: { p_fields: Json; p_item: string; p_request_id: string }
        Returns: Json
      }
      fleet_member_can: {
        Args: { p_capability: string; p_extra: string[]; p_role: string }
        Returns: boolean
      }
      fleet_odometer_check: {
        Args: {
          p_day: string
          p_km: number
          p_skip?: string
          p_vehicle: string
        }
        Returns: undefined
      }
      fleet_odometer_points: {
        Args: { p_vehicle: string }
        Returns: {
          day: string
          id: string
          km: number
          ref_id: string
          source: string
        }[]
      }
      fleet_overview: { Args: { p_company: string }; Returns: Json }
      fleet_plan_summary: { Args: { p_company: string }; Returns: Json }
      fleet_process_event: { Args: { p_id: number }; Returns: Json }
      fleet_reading_json: {
        Args: {
          r: Database["public"]["Tables"]["fleet_odometer_readings"]["Row"]
        }
        Returns: Json
      }
      fleet_report: {
        Args: {
          p_company: string
          p_filters?: Json
          p_from: string
          p_prev_from?: string
          p_prev_to?: string
          p_to: string
        }
        Returns: Json
      }
      fleet_report_entries: {
        Args: {
          p_categories: string[]
          p_company: string
          p_shops: string[]
          p_vehicles: string[]
        }
        Returns: {
          amount: number
          category: string
          day: string
          done: boolean
          id: string
          odometer: number
          shop_id: string
          shop_name: string
          vehicle_id: string
        }[]
      }
      fleet_report_issue: {
        Args: {
          p_company: string
          p_fields: Json
          p_issue: string
          p_request_id: string
        }
        Returns: Json
      }
      fleet_request_quote_changes: {
        Args: {
          p_booking_id: string
          p_quote_id: string
          p_reason: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fleet_role_can: {
        Args: { p_capability: string; p_role: string }
        Returns: boolean
      }
      fleet_save_expense: {
        Args: {
          p_company: string
          p_expense: string
          p_fields: Json
          p_request_id: string
        }
        Returns: Json
      }
      fleet_save_maintenance: {
        Args: {
          p_company: string
          p_fields: Json
          p_item: string
          p_request_id: string
        }
        Returns: Json
      }
      fleet_save_vehicle: {
        Args: {
          p_company: string
          p_fields: Json
          p_request_id: string
          p_vehicle: string
        }
        Returns: Json
      }
      fleet_set_unavailable: {
        Args: {
          p_request_id: string
          p_unavailable: boolean
          p_vehicle: string
        }
        Returns: Json
      }
      fleet_subscription: { Args: { p_company: string }; Returns: Json }
      fleet_sync_expense_reading: {
        Args: { e: Database["public"]["Tables"]["fleet_expenses"]["Row"] }
        Returns: undefined
      }
      fleet_update_issue: {
        Args: { p_fields: Json; p_issue: string; p_request_id: string }
        Returns: Json
      }
      fleet_user_can: {
        Args: { p_capability: string; p_company: string; p_user: string }
        Returns: boolean
      }
      fleet_vehicle_cost_per_km: {
        Args: {
          p_company: string
          p_from: string
          p_to: string
          p_vehicle: string
        }
        Returns: Json
      }
      fold_text: { Args: { p: string }; Returns: string }
      format_sequence_id: {
        Args: { p_number: number; p_prefix: string; p_width?: number }
        Returns: string
      }
      get_availability: {
        Args: {
          p_days?: number
          p_exclude_booking?: string
          p_from?: string
          p_shop_id: string
          p_slots_for?: string
        }
        Returns: Json
      }
      get_company: { Args: { p_company: string }; Returns: Json }
      get_company_invite: { Args: { p_token: string }; Returns: Json }
      get_my_support_request: { Args: { p_id: string }; Returns: Json }
      get_my_support_request_a3a: { Args: { p_id: string }; Returns: Json }
      get_schema_version: { Args: never; Returns: number }
      get_shop_page: { Args: { p_shop_id: string }; Returns: Json }
      get_shop_setup: { Args: never; Returns: Json }
      get_staff_invite: { Args: { p_token: string }; Returns: Json }
      grant_client_referral_credit: {
        Args: { p_booking_id: string }
        Returns: string
      }
      grant_referral_reward: { Args: { p_shop_id: string }; Returns: undefined }
      help_center: { Args: { p_lang: string }; Returns: Json }
      security_report: {
        Args: {
          p_detail?: Json
          p_kind: string
          p_severity: string
          p_user: string
        }
        Returns: undefined
      }
      shop_writable: { Args: { p_shop_id: string }; Returns: boolean }
      staff_procedure_acknowledge: {
        Args: { p_request_id: string; p_version_id: string }
        Returns: Json
      }
      staff_procedure_create: {
        Args: {
          p_content_en: Json
          p_content_ro: Json
          p_procedure: Json
          p_request_id: string
        }
        Returns: Json
      }
      staff_procedure_get: { Args: { p_id: string }; Returns: Json }
      staff_procedure_new_version: {
        Args: { p_procedure_id: string; p_request_id: string }
        Returns: Json
      }
      staff_procedure_save: {
        Args: {
          p_content_en: Json
          p_content_ro: Json
          p_procedure: Json
          p_request_id: string
          p_version_id: string
        }
        Returns: Json
      }
      staff_procedure_step: {
        Args: { p_request_id: string; p_step: string; p_version_id: string }
        Returns: Json
      }
      staff_procedures: { Args: never; Returns: Json }
      support_procedures_for_request: {
        Args: { p_request: string }
        Returns: Json
      }
      help_send_feedback: {
        Args: { p_article: string; p_helpful: boolean; p_request_id: string }
        Returns: Json
      }
      history_report_for: {
        Args: { p_aal?: string; p_report_id: string; p_user_id: string }
        Returns: Json
      }
      history_report_preview: {
        Args: { p_booking_id?: string; p_car_id?: string }
        Returns: Json
      }
      imported_job_json: {
        Args: { j: Database["public"]["Tables"]["imported_jobs"]["Row"] }
        Returns: Json
      }
      in_notice_audience: {
        Args: { p_audience: string; p_city: string; p_user_id: string }
        Returns: boolean
      }
      insert_quote: {
        Args: {
          p_booking: Database["public"]["Tables"]["bookings"]["Row"]
          p_est_hours?: number
          p_items: Json
          p_note: string
        }
        Returns: {
          booking_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_by_user: string | null
          est_hours: number | null
          expires_at: string | null
          expiry_reminded_at: string | null
          id: string
          inspection_fee: number
          issuer: Json | null
          note: string | null
          recipient: Json | null
          sent_at: string
          sent_by: string | null
          status: string
          terms: string | null
          total_approved: number | null
          total_sent: number
          vat_rate: number | null
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      instant_for_client: { Args: { p_client_id: string }; Returns: boolean }
      invite_company_member: {
        Args: {
          p_company: string
          p_email: string
          p_request_id: string
          p_role: string
          p_token: string
        }
        Returns: Json
      }
      invite_preview: { Args: { p_token: string }; Returns: Json }
      invite_staff: {
        Args: { p_email: string; p_request_id: string; p_token: string }
        Returns: Json
      }
      invite_staff_base: {
        Args: { p_email: string; p_request_id: string; p_token: string }
        Returns: Json
      }
      invite_token_hash: { Args: { p_token: string }; Returns: string }
      is_active_status: { Args: { p_status: string }; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
      is_booking_shop_member: {
        Args: { p_booking_id: string }
        Returns: boolean
      }
      is_dispatch_token: { Args: { p_token: string }; Returns: boolean }
      is_new_client: {
        Args: {
          p_client_id: string
          p_except?: string
          p_plate_norm: string
          p_shop_id: string
        }
        Returns: boolean
      }
      is_push_endpoint: { Args: { p_url: string }; Returns: boolean }
      is_quiet_event: { Args: { p_event: string }; Returns: boolean }
      is_quote_price: { Args: { p_text: string }; Returns: boolean }
      is_quote_quantity: { Args: { p_text: string }; Returns: boolean }
      is_shop_member: { Args: { p_shop_id: string }; Returns: boolean }
      is_shop_owner: { Args: { p_shop_id: string }; Returns: boolean }
      is_shop_public: { Args: { p_shop_id: string }; Returns: boolean }
      is_support_request_author: {
        Args: { p_suggestion_id: string }
        Returns: boolean
      }
      is_suspect_review: { Args: { p_signals: string[] }; Returns: boolean }
      is_valid_cui: { Args: { p: string }; Returns: boolean }
      is_valid_iban: { Args: { p: string }; Returns: boolean }
      is_valid_postal_code: { Args: { p: string }; Returns: boolean }
      is_valid_regcom: { Args: { p: string }; Returns: boolean }
      is_valid_vin: { Args: { p: string }; Returns: boolean }
      job_document_data: {
        Args: {
          p_aal?: string
          p_booking_id: string
          p_kind: string
          p_user_id: string
        }
        Returns: Json
      }
      job_document_data_t77: {
        Args: {
          p_aal?: string
          p_booking_id: string
          p_kind: string
          p_user_id: string
        }
        Returns: Json
      }
      join_area_waitlist: {
        Args: {
          p_area: string
          p_categories: string[]
          p_locality: string
          p_request_id: string
        }
        Returns: Json
      }
      join_slot_waitlist: {
        Args: { p_date: string; p_request_id: string; p_shop_id: string }
        Returns: Json
      }
      jsonb_changes: {
        Args: { p_after: Json; p_before: Json; p_keys: string[] }
        Returns: Json
      }
      kick_company_checks: { Args: never; Returns: boolean }
      kick_dispatcher: { Args: never; Returns: boolean }
      kick_fleet_files_cleanup: { Args: never; Returns: boolean }
      kick_support_files_cleanup: { Args: never; Returns: boolean }
      last_odometer_for_booking: {
        Args: { p_booking_id: string }
        Returns: number
      }
      last_odometer_for_plate: {
        Args: { p_plate_norm: string }
        Returns: number
      }
      last_seen: { Args: { p_user_id: string }; Returns: string }
      launch_slots_left: { Args: { p_city: string }; Returns: number }
      leave_area_waitlist: { Args: { p_request_id: string }; Returns: Json }
      leave_slot_waitlist: {
        Args: { p_date: string; p_request_id: string; p_shop_id: string }
        Returns: Json
      }
      legal_hold_apply_rules: {
        Args: { p_now?: string; p_subject: string }
        Returns: Json
      }
      legal_hold_capture_subject: {
        Args: { p_user: string }
        Returns: undefined
      }
      legal_hold_check_text: {
        Args: { p_field: string; p_max: number; p_min: number; p_value: string }
        Returns: string
      }
      legal_hold_covers: {
        Args: { p_subject: string; p_suggestion: string }
        Returns: boolean
      }
      legal_hold_covers_request: {
        Args: { p_suggestion: string }
        Returns: boolean
      }
      legal_hold_has_subject: { Args: { p_user: string }; Returns: boolean }
      legal_hold_item: {
        Args: { h: Database["public"]["Tables"]["legal_holds"]["Row"] }
        Returns: Json
      }
      legal_hold_responsible: {
        Args: { p_default: string; p_id: string }
        Returns: string
      }
      legal_holds_for_request: { Args: { p_suggestion: string }; Returns: Json }
      limit_range: { Args: { p_key: string }; Returns: unknown }
      link_imported: {
        Args: { p_profile: string; p_shop: string }
        Returns: number
      }
      list_company_members: { Args: { p_company: string }; Returns: Json }
      list_imported_jobs: {
        Args: {
          p_before_day?: string
          p_before_id?: string
          p_limit?: number
          p_query?: string
        }
        Returns: Json
      }
      list_my_shop_reviews: { Args: never; Returns: Json }
      list_service_areas: { Args: never; Returns: Json }
      list_shop_bookings: { Args: never; Returns: Json }
      list_shop_history: { Args: never; Returns: Json }
      list_shop_staff: { Args: never; Returns: Json }
      list_threads: {
        Args: never
        Returns: {
          client_id: string
          client_name: string
          last_body: string
          last_event: string
          last_kind: string
          last_message_at: string
          last_own: boolean
          last_params: Json
          shop_id: string
          shop_logo_url: string
          shop_name: string
          thread_id: string
          unread: number
        }[]
      }
      lock_booking_as_client: {
        Args: { p_booking_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      lock_booking_as_shop: {
        Args: { p_booking_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_history_report_paid: {
        Args: {
          p_amount: number
          p_paid_at?: string
          p_report_id: string
          p_session_id: string
        }
        Returns: Json
      }
      mark_no_show: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_referral_credit_applied: {
        Args: { p_referral_shop_id: string; p_transaction: string }
        Returns: undefined
      }
      mark_referral_reversed: {
        Args: {
          p_amount: number
          p_referral_shop_id: string
          p_transaction: string
        }
        Returns: undefined
      }
      mark_thread_read: { Args: { p_thread_id: string }; Returns: string }
      mask_email: { Args: { p_email: string }; Returns: string }
      mask_plate: { Args: { p_plate: string }; Returns: string }
      merge_cars: {
        Args: { p_drop: string; p_keep: string; p_request_id: string }
        Returns: Json
      }
      message_is_own_side: {
        Args: {
          p_client_id: string
          p_message: Database["public"]["Tables"]["messages"]["Row"]
          p_side: string
        }
        Returns: boolean
      }
      my_approval_limit: { Args: { p_company: string }; Returns: number }
      my_client_referrals: { Args: never; Returns: Json }
      my_companies: { Args: never; Returns: Json }
      my_company_bookings: { Args: never; Returns: Json }
      my_fleet_access: { Args: never; Returns: boolean }
      my_imported_jobs: { Args: never; Returns: Json }
      my_member_id: { Args: { p_company: string }; Returns: string }
      my_no_show_summary: { Args: never; Returns: Json }
      my_phone_verification: { Args: never; Returns: Json }
      my_quote_numbering: { Args: never; Returns: Json }
      my_referrals: { Args: never; Returns: Json }
      my_shop_id: { Args: never; Returns: string }
      my_subscription_offers: { Args: never; Returns: Json }
      my_support_requests: { Args: never; Returns: Json }
      new_client_offers: {
        Args: { p_shop_ids: string[] }
        Returns: {
          percent: number
          shop_id: string
        }[]
      }
      next_history_report_code: { Args: never; Returns: string }
      no_show_dispute_json: {
        Args: { p: Database["public"]["Tables"]["no_show_disputes"]["Row"] }
        Returns: Json
      }
      no_show_from: {
        Args: { p_booking: Database["public"]["Tables"]["bookings"]["Row"] }
        Returns: string
      }
      no_show_level: { Args: { p_count: number }; Returns: number }
      normalize_code: { Args: { p: string }; Returns: string }
      notify_area_launches: {
        Args: { p_area?: string; p_now?: string }
        Returns: number
      }
      notify_shop: {
        Args: {
          p_booking_id: string
          p_event: string
          p_owner_channels?: string[]
          p_params: Json
          p_shop_id: string
        }
        Returns: undefined
      }
      notify_shop_owner: {
        Args: {
          p_channels?: string[]
          p_event: string
          p_params: Json
          p_shop_id: string
        }
        Returns: undefined
      }
      notify_slot_waitlist: {
        Args: { p_date: string; p_shop_id: string }
        Returns: number
      }
      notify_user: {
        Args: {
          p_booking_id: string
          p_channels?: string[]
          p_event: string
          p_params: Json
          p_user_id: string
        }
        Returns: undefined
      }
      oil_service_ids: { Args: never; Returns: string[] }
      period_discount_now: { Args: { p_months: number }; Returns: number }
      phone_code_hash: {
        Args: { p_code: string; p_id: string }
        Returns: string
      }
      phone_digits: { Args: { p_phone: string }; Returns: string }
      phone_verify_begin: {
        Args: { p_code: string; p_user_id: string }
        Returns: Json
      }
      phone_verify_cancel: { Args: { p_id: string }; Returns: undefined }
      plate_norm: { Args: { p_plate: string }; Returns: string }
      plate_valid: { Args: { p_plate: string }; Returns: boolean }
      post_booking_event: {
        Args: {
          p_booking: Database["public"]["Tables"]["bookings"]["Row"]
          p_by: string
          p_event: string
          p_params?: Json
        }
        Returns: undefined
      }
      prepare_account_deletion: { Args: { p_user_id: string }; Returns: string }
      promote_to_admin: { Args: { p_email: string }; Returns: string }
      public_pricing: { Args: never; Returns: Json }
      purge_account_fingerprints: { Args: { p_now?: string }; Returns: number }
      purge_request_log: { Args: { p_now?: string }; Returns: number }
      quiet_until: { Args: { p_now?: string }; Returns: string }
      quote_issuer: { Args: { p_shop_id: string }; Returns: Json }
      quote_item_json: {
        Args: { qi: Database["public"]["Tables"]["quote_items"]["Row"] }
        Returns: Json
      }
      quote_recipient: { Args: { p_client_id: string }; Returns: Json }
      rate_take: {
        Args: {
          p_kind: string
          p_max: number
          p_subject: string
          p_window: string
        }
        Returns: boolean
      }
      record_company_check: {
        Args: { p_cui: string; p_result: Json; p_shop_id: string }
        Returns: Json
      }
      record_invoice_reversed: {
        Args: { p_customer: string; p_invoice_id: string; p_reason: string }
        Returns: boolean
      }
      record_payment_failed: {
        Args: { p_customer: string; p_invoice: Json }
        Returns: boolean
      }
      record_stripe_invoice: {
        Args: { p_customer: string; p_invoice: Json }
        Returns: Json
      }
      redeem_report_credit: {
        Args: { p_report_id: string; p_user_id: string }
        Returns: Json
      }
      referral_code_client: { Args: { p_code: string }; Returns: string }
      referral_code_shop: { Args: { p_code: string }; Returns: string }
      referral_credit_info: {
        Args: { p_referral_shop_id: string }
        Returns: Json
      }
      referral_reversal_info: {
        Args: { p_referral_shop_id: string }
        Returns: Json
      }
      referral_rules: { Args: never; Returns: Json }
      refresh_account_fingerprints: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      remind_expiring_quotes: { Args: { p_now?: string }; Returns: number }
      remove_account_fingerprints: {
        Args: { p_reason: string; p_user_id: string }
        Returns: undefined
      }
      remove_company_member: {
        Args: { p_member: string; p_request_id: string }
        Returns: Json
      }
      replace_quote: {
        Args: {
          p_booking_id: string
          p_est_hours?: number
          p_items: Json
          p_note?: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reply_my_support_request: {
        Args: {
          p_body: string
          p_file_ids?: string[]
          p_id: string
          p_request_id: string
        }
        Returns: Json
      }
      reply_my_support_request_a3a: {
        Args: { p_body: string; p_id: string; p_request_id: string }
        Returns: Json
      }
      reply_review: {
        Args: { p_reply: string; p_request_id: string; p_review_id: string }
        Returns: {
          booking_id: string
          client_display_name: string
          client_id: string | null
          created_at: string
          id: string
          rating: number
          removed_at: string | null
          reply: string | null
          reply_at: string | null
          report_decided_at: string | null
          report_note: string | null
          report_reason: string | null
          report_status: string | null
          reported_at: string | null
          shop_id: string
          signals_cleared_at: string | null
          text: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "reviews"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      report_facts: { Args: { p_jobs: Json }; Returns: Json }
      report_jobs: {
        Args: { p_client_id: string; p_vehicle_key: string }
        Returns: Json
      }
      report_jobs_t77: {
        Args: { p_client_id: string; p_vehicle_key: string }
        Returns: Json
      }
      report_review: {
        Args: { p_reason: string; p_request_id: string; p_review_id: string }
        Returns: {
          booking_id: string
          client_display_name: string
          client_id: string | null
          created_at: string
          id: string
          rating: number
          removed_at: string | null
          reply: string | null
          reply_at: string | null
          report_decided_at: string | null
          report_note: string | null
          report_reason: string | null
          report_status: string | null
          reported_at: string | null
          shop_id: string
          signals_cleared_at: string | null
          text: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "reviews"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      report_vehicle: {
        Args: { p_booking_id: string; p_car_id: string; p_client_id: string }
        Returns: Json
      }
      request_begin: {
        Args: { p_fn: string; p_request_id: string }
        Returns: Json
      }
      request_finish: {
        Args: { p_request_id: string; p_result: Json }
        Returns: undefined
      }
      require_admin: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_caller: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_company: {
        Args: { p_capability: string; p_company: string }
        Returns: {
          address: string | null
          archived_at: string | null
          budget_monthly: number | null
          budget_yearly: number | null
          created_at: string
          created_by: string | null
          id: string
          manager_approval_limit: number | null
          name: string
          reg_com: string | null
          updated_at: string
          vat_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_company_admin: {
        Args: { p_company: string }
        Returns: {
          address: string | null
          archived_at: string | null
          budget_monthly: number | null
          budget_yearly: number | null
          created_at: string
          created_by: string | null
          id: string
          manager_approval_limit: number | null
          name: string
          reg_com: string | null
          updated_at: string
          vat_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_fleet_client: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_my_shop: { Args: never; Returns: string }
      require_my_shop_owner: { Args: never; Returns: string }
      require_reader: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_staff: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_status: {
        Args: {
          p_allowed: string[]
          p_booking: Database["public"]["Tables"]["bookings"]["Row"]
        }
        Returns: undefined
      }
      require_support_author: {
        Args: never
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reschedule_booking: {
        Args: {
          p_booking_id: string
          p_date: string
          p_request_id: string
          p_slot: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reschedule_booking_t77: {
        Args: {
          p_booking_id: string
          p_date: string
          p_request_id: string
          p_slot: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_display_name: { Args: { p_name: string }; Returns: string }
      review_signals: {
        Args: { p_review: Database["public"]["Tables"]["reviews"]["Row"] }
        Returns: string[]
      }
      review_window_days: { Args: never; Returns: number }
      revoke_referral_reward: {
        Args: { p_reason: string; p_shop_id: string }
        Returns: undefined
      }
      run_hourly_jobs: { Args: { p_now?: string }; Returns: Json }
      run_quote_jobs: { Args: { p_now?: string }; Returns: Json }
      same_person: { Args: { p_a: string; p_b: string }; Returns: boolean }
      save_native_push_token: {
        Args: { p_platform: string; p_token: string; p_user_agent?: string }
        Returns: undefined
      }
      save_push_subscription: {
        Args: {
          p_endpoint: string
          p_subscription: Json
          p_user_agent?: string
        }
        Returns: undefined
      }
      save_shop_hours: {
        Args: { p_hours: Json; p_request_id: string }
        Returns: Json
      }
      save_vehicle_intake: {
        Args: { p_booking_id: string; p_data: Json; p_request_id: string }
        Returns: Json
      }
      schedule_notification_jobs: { Args: never; Returns: string }
      search_card_extras: {
        Args: { p_day?: string; p_shop_ids: string[] }
        Returns: {
          amenities: string[]
          auto_confirm: boolean
          free_date: string
          free_slot: string
          response: string
          shop_id: string
        }[]
      }
      search_cities: {
        Args: never
        Returns: {
          city: string
          shop_count: number
        }[]
      }
      search_fold: { Args: { p_text: string }; Returns: string }
      search_shops: {
        Args: {
          p_category?: string
          p_city?: string
          p_lat?: number
          p_lng?: number
          p_q?: string
          p_sort?: string
        }
        Returns: {
          average: number
          city: string
          distance_km: number
          is_favorite: boolean
          latitude: number
          logo_url: string
          longitude: number
          matched_service_en: string
          matched_service_id: string
          matched_service_ro: string
          name: string
          review_count: number
          service_count: number
          shop_id: string
          street: string
          weighted_score: number
        }[]
      }
      search_words: { Args: { p_q: string }; Returns: string[] }
      send_admin_digest: { Args: { p_now?: string }; Returns: boolean }
      send_appointment_reminders: { Args: { p_now?: string }; Returns: number }
      send_booking_followups: { Args: { p_now?: string }; Returns: number }
      send_daily_digests: { Args: { p_now?: string }; Returns: number }
      send_doc_expiry_reminders: { Args: { p_today?: string }; Returns: number }
      send_message: {
        Args: { p_body: string; p_request_id: string; p_thread_id: string }
        Returns: {
          body: string | null
          booking_id: string | null
          created_at: string
          event: string | null
          id: string
          kind: string
          params: Json
          sender_id: string | null
          thread_id: string
        }
        SetofOptions: {
          from: "*"
          to: "messages"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      send_monthly_reports: { Args: { p_now?: string }; Returns: number }
      send_quote: {
        Args: {
          p_booking_id: string
          p_est_hours?: number
          p_items: Json
          p_note?: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      send_request_daily_reminders: {
        Args: { p_now?: string }
        Returns: number
      }
      send_request_last_calls: { Args: { p_now?: string }; Returns: number }
      send_request_waiting_reminders: {
        Args: { p_now?: string }
        Returns: number
      }
      send_review_requests: { Args: { p_now?: string }; Returns: number }
      send_service_reminders: { Args: { p_today?: string }; Returns: number }
      send_tip: {
        Args: {
          p_event: string
          p_key: string
          p_kind: string
          p_now?: string
          p_params: Json
          p_user: string
        }
        Returns: boolean
      }
      send_tire_season_reminders: { Args: { p_now?: string }; Returns: number }
      send_trial_warnings: { Args: { p_now?: string }; Returns: number }
      send_welcome_tips: { Args: { p_now?: string }; Returns: number }
      service_names: { Args: { p_ids: string[] }; Returns: Json }
      services_label: {
        Args: { p_extra: string[]; p_lang: string; p_service_id: string }
        Returns: string
      }
      set_billed_seats: {
        Args: { p_seats: number; p_shop_id: string }
        Returns: undefined
      }
      set_booking_history_share: {
        Args: { p_booking_id: string; p_request_id: string; p_share: boolean }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_booking_history_share_t77: {
        Args: { p_booking_id: string; p_request_id: string; p_share: boolean }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_company_member_rights: {
        Args: {
          p_approval_limit: number
          p_caps: string[]
          p_member: string
          p_request_id: string
        }
        Returns: Json
      }
      set_company_member_role: {
        Args: { p_member: string; p_request_id: string; p_role: string }
        Returns: Json
      }
      set_company_rules: {
        Args: {
          p_budget_monthly: number
          p_budget_yearly: number
          p_company: string
          p_manager_approval_limit: number
          p_request_id: string
        }
        Returns: Json
      }
      set_history_report_session: {
        Args: { p_report_id: string; p_session_id: string }
        Returns: undefined
      }
      set_quote_next_number: {
        Args: { p_next: number; p_request_id: string }
        Returns: Json
      }
      set_shop_services: {
        Args: { p_request_id: string; p_service_ids: string[] }
        Returns: Json
      }
      set_stripe_customer: {
        Args: { p_customer_id: string; p_shop_id: string }
        Returns: string
      }
      set_subscription_status: {
        Args: { p_reason?: string; p_shop_id: string; p_status: string }
        Returns: undefined
      }
      shop_cancel_booking: {
        Args: { p_booking_id: string; p_reason: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_colleague_count: { Args: { p_shop_id: string }; Returns: number }
      shop_create_booking: {
        Args: {
          p_car: Json
          p_client_email?: string
          p_client_lang?: string
          p_client_name: string
          p_client_phone: string
          p_date: string
          p_extra_service_ids?: string[]
          p_note?: string
          p_request_id: string
          p_send_invite?: boolean
          p_service_id: string
          p_slot: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_decide_quote: {
        Args: {
          p_approved_item_ids: string[]
          p_booking_id: string
          p_quote_id: string
          p_request_id: string
        }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_hidden_reasons: { Args: { p_shop_id: string }; Returns: string[] }
      shop_import_add: {
        Args: { p_import_id: string; p_request_id: string; p_rows: Json }
        Returns: {
          cars: number
          clients: number
          created_at: string
          created_by: string | null
          file_name: string | null
          id: string
          jobs: number
          row_count: number
          shop_id: string
          undone_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "shop_imports"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_import_begin: {
        Args: { p_file_name: string; p_request_id: string }
        Returns: {
          cars: number
          clients: number
          created_at: string
          created_by: string | null
          file_name: string | null
          id: string
          jobs: number
          row_count: number
          shop_id: string
          undone_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "shop_imports"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_import_undo: {
        Args: { p_import_id: string; p_request_id: string }
        Returns: {
          cars: number
          clients: number
          created_at: string
          created_by: string | null
          file_name: string | null
          id: string
          jobs: number
          row_count: number
          shop_id: string
          undone_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "shop_imports"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_link_preview: { Args: { p_shop_id: string }; Returns: Json }
      shop_month_numbers: {
        Args: { p_month: string; p_shop_id: string }
        Returns: Json
      }
      shop_offers: { Args: { p_shop_ids: string[] }; Returns: Json }
      shop_reports: { Args: never; Returns: Json }
      shop_response_badge: { Args: { p_shop_id: string }; Returns: string }
      shop_seat_count: { Args: { p_shop_id: string }; Returns: number }
      shop_state: { Args: { p_shop_id: string }; Returns: string }
      shop_vehicle_file: { Args: { p_booking_id: string }; Returns: Json }
      signup_pending: {
        Args: { p_app_meta: Json; p_user_meta: Json }
        Returns: boolean
      }
      slot_starts_at: {
        Args: { p_date: string; p_slot: string }
        Returns: string
      }
      staff_audit: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_entity_id: string
          p_entity_type: string
          p_reason?: string
        }
        Returns: undefined
      }
      start_inspection: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      start_work: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      stripe_event_begin: {
        Args: { p_id: string; p_payload: Json; p_type: string }
        Returns: boolean
      }
      stripe_event_done: { Args: { p_id: string }; Returns: undefined }
      stripe_seat_info: {
        Args: { p_customer?: string; p_shop_id?: string }
        Returns: Json
      }
      submit_review: {
        Args: {
          p_booking_id: string
          p_rating: number
          p_request_id: string
          p_text?: string
        }
        Returns: {
          booking_id: string
          client_display_name: string
          client_id: string | null
          created_at: string
          id: string
          rating: number
          removed_at: string | null
          reply: string | null
          reply_at: string | null
          report_decided_at: string | null
          report_note: string | null
          report_reason: string | null
          report_status: string | null
          reported_at: string | null
          shop_id: string
          signals_cleared_at: string | null
          text: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "reviews"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_suggestion: {
        Args: { p_body: string; p_request_id: string }
        Returns: Json
      }
      subscription_checkout_info: { Args: { p_user_id: string }; Returns: Json }
      subscription_for_customer: {
        Args: { p_customer: string; p_shop_id?: string }
        Returns: {
          billed_seats: number | null
          billing_months: number
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          ended_reason: string | null
          free_seats: number
          launch_offer: boolean
          next_payment_attempt: string | null
          payment_failed_at: string | null
          payment_failed_key: string | null
          period_discount: number
          price_ron: number
          seat_price_ron: number
          seats: number
          shop_id: string
          status: string
          status_changed_at: string | null
          stripe_customer_id: string | null
          stripe_status: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          trial_reminded: Json
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "subscriptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      subscription_monthly_ron: {
        Args: { p: Database["public"]["Tables"]["subscriptions"]["Row"] }
        Returns: number
      }
      subscription_next_billing: {
        Args: { p: Database["public"]["Tables"]["subscriptions"]["Row"] }
        Returns: string
      }
      subscription_offers: {
        Args: { p: Database["public"]["Tables"]["subscriptions"]["Row"] }
        Returns: Json
      }
      subscription_ok: {
        Args: {
          p_status: string
          p_stripe_status: string
          p_trial_ends_at: string
        }
        Returns: boolean
      }
      subscription_period_price: {
        Args: { p_discount: number; p_monthly: number; p_months: number }
        Returns: number
      }
      support_account_card: { Args: { p_id: string }; Returns: Json }
      support_add_note: {
        Args: { p_body: string; p_id: string; p_request_id: string }
        Returns: Json
      }
      support_apply_status: {
        Args: {
          p_me: Database["public"]["Tables"]["profiles"]["Row"]
          p_status: string
          s: Database["public"]["Tables"]["suggestions"]["Row"]
        }
        Returns: string
      }
      support_assign_request: {
        Args: { p_assignee: string; p_id: string; p_request_id: string }
        Returns: Json
      }
      support_attach_files: {
        Args: {
          p_files: string[]
          p_message: string
          p_suggestion: string
          p_user: string
        }
        Returns: undefined
      }
      support_booking_ref: { Args: { p_booking_id: string }; Returns: Json }
      support_categories_for_me: { Args: never; Returns: Json }
      support_dashboard: { Args: never; Returns: Json }
      support_escalate_request: {
        Args: { p_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      support_file_begin: {
        Args: { p_aal: string; p_session: string; p_user: string }
        Returns: Json
      }
      support_file_caller: {
        Args: { p_aal: string; p_session: string; p_user: string }
        Returns: {
          app_tips: boolean
          company_address: string | null
          company_name: string | null
          company_reg_com: string | null
          company_vat_id: string | null
          created_at: string
          deleted_at: string | null
          display_id: string
          doc_party: string
          email_verified_at: string | null
          fleet_beta: boolean
          guide_hidden_at: string | null
          id: string
          lang: string
          last_active_at: string | null
          location_prompt_dismissed_at: string | null
          name: string | null
          person_address: string | null
          phone: string | null
          phone_verified_at: string | null
          phone_verified_by_admin: boolean
          promo_notifications: boolean
          push_prompt_dismissed_at: string | null
          review_requests: boolean
          role: string
          season_reminders: boolean
          service_reminders: boolean
          share_history: boolean
          suspended: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tour_seen_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      support_file_deletions_done: {
        Args: { p_paths: string[] }
        Returns: number
      }
      support_file_deletions_next: {
        Args: { p_limit?: number }
        Returns: string[]
      }
      support_file_open: {
        Args: {
          p_aal: string
          p_file: string
          p_session: string
          p_user: string
        }
        Returns: Json
      }
      support_file_register: {
        Args: {
          p_aal: string
          p_mime: string
          p_name: string
          p_path: string
          p_session: string
          p_sha256: string
          p_size: number
          p_user: string
        }
        Returns: Json
      }
      support_files_collect: { Args: { p_now?: string }; Returns: number }
      support_files_stray: {
        Args: { p_limit?: number; p_now?: string }
        Returns: string[]
      }
      support_get_account: { Args: { p_id: string }; Returns: Json }
      support_get_request: { Args: { p_id: string }; Returns: Json }
      support_get_request_a3a: { Args: { p_id: string }; Returns: Json }
      support_guard: {
        Args: {
          p_me: Database["public"]["Tables"]["profiles"]["Row"]
          s: Database["public"]["Tables"]["suggestions"]["Row"]
        }
        Returns: undefined
      }
      support_inbox: {
        Args: {
          p_after_at?: string
          p_after_id?: string
          p_after_open?: boolean
          p_age?: number
          p_category?: string
          p_limit?: number
          p_owner?: string
          p_status?: string
        }
        Returns: Json
      }
      support_list_requests: { Args: never; Returns: Json }
      support_list_staff: { Args: never; Returns: Json }
      support_list_suggestion_reviews: { Args: { p_state?: string }; Returns: Json }
      support_list_suggestions: { Args: never; Returns: Json }
      support_reopen_until: {
        Args: { s: Database["public"]["Tables"]["suggestions"]["Row"] }
        Returns: string
      }
      support_reply_request: {
        Args: {
          p_body: string
          p_file_ids?: string[]
          p_id: string
          p_request_id: string
          p_status: string
        }
        Returns: Json
      }
      support_reply_request_a3a: {
        Args: {
          p_body: string
          p_id: string
          p_request_id: string
          p_status: string
        }
        Returns: Json
      }
      support_request_files: {
        Args: { p_suggestion: string; p_with_opens: boolean }
        Returns: Json
      }
      support_request_label: {
        Args: { s: Database["public"]["Tables"]["suggestions"]["Row"] }
        Returns: string
      }
      support_request_open: { Args: { p_status: string }; Returns: boolean }
      support_review_suggestion_text: {
        Args: { p_action: string; p_id: string; p_request_id: string; p_text: string }
        Returns: Json
      }
      support_search_accounts: { Args: { p_q: string }; Returns: Json }
      support_set_request_status: {
        Args: { p_id: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      support_set_suggestion_status: {
        Args: { p_id: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      support_signal: {
        Args: { p_author: boolean; p_suggestion: string }
        Returns: undefined
      }
      support_signal_reader: { Args: never; Returns: boolean }
      support_signal_team_visible: {
        Args: { p_suggestion: string }
        Returns: boolean
      }
      support_staff_ref: { Args: { p_id: string }; Returns: Json }
      support_status_allowed: {
        Args: { p_category: string; p_status: string }
        Returns: boolean
      }
      support_team_load: { Args: never; Returns: Json }
      support_take_request: {
        Args: { p_id: string; p_request_id: string }
        Returns: Json
      }
      support_waiting_since: {
        Args: { s: Database["public"]["Tables"]["suggestions"]["Row"] }
        Returns: string
      }
      sync_stripe_subscription: {
        Args: { p_customer: string; p_shop_id: string; p_sub: Json }
        Returns: Json
      }
      text_has_secret: { Args: { p_text: string }; Returns: boolean }
      tire_season: { Args: { p_today: string }; Returns: string }
      toggle_favorite: {
        Args: { p_request_id: string; p_shop_id: string }
        Returns: boolean
      }
      touch_last_active: { Args: never; Returns: undefined }
      transfer_company_admin: {
        Args: { p_member: string; p_request_id: string }
        Returns: Json
      }
      try_uuid: { Args: { p: string }; Returns: string }
      update_company: {
        Args: {
          p_address: string
          p_company: string
          p_name: string
          p_reg_com: string
          p_request_id: string
          p_vat_id: string
        }
        Returns: Json
      }
      vehicle_json: {
        Args: { v: Database["public"]["Tables"]["company_vehicles"]["Row"] }
        Returns: Json
      }
      vehicle_key: { Args: { p_car: Json }; Returns: string }
      verify_phone_manually: { Args: { p_email: string }; Returns: string }
      verify_report: { Args: { p_code: string }; Returns: Json }
      withdraw_quote: {
        Args: { p_booking_id: string; p_request_id: string }
        Returns: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          car_id: string | null
          car_snapshot: Json
          checked_by: string | null
          claimed_at: string | null
          client_email: string | null
          client_id: string | null
          client_lang: string
          client_name: string | null
          client_phone: string | null
          closed_reason: string | null
          company_id: string | null
          company_vehicle_id: string | null
          confirmed_at: string | null
          cost: number | null
          created_at: string
          date: string
          decline_reason: string | null
          done_at: string | null
          extra_service_ids: string[]
          followup_sent_at: string | null
          id: string
          inspection_started_at: string | null
          intake_confirmed_at: string | null
          intake_sent_at: string | null
          invite_sent_at: string | null
          invite_token: string | null
          loyalty_level: number | null
          loyalty_percent: number | null
          note: string | null
          odometer: number | null
          offer_kind: string | null
          offer_percent: number | null
          quote_number: number | null
          ref: string
          reminder_sent_at: string | null
          service_id: string
          share_history: boolean
          share_history_at: string | null
          shop_id: string
          slot: string
          source: string
          started_at: string | null
          status: string
          status_changed_at: string
          updated_at: string
          warranty_months: number | null
          warranty_until: string | null
          work: string | null
          work_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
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

