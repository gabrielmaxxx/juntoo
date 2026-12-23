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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          metadata: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      availability: {
        Row: {
          city: string | null
          created_at: string
          expires_at: string
          id: string
          interests: string[]
          is_active: boolean
          location_lat: number | null
          location_lng: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          expires_at: string
          id?: string
          interests?: string[]
          is_active?: boolean
          location_lat?: number | null
          location_lng?: number | null
          user_id: string
        }
        Update: {
          city?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          interests?: string[]
          is_active?: boolean
          location_lat?: number | null
          location_lng?: number | null
          user_id?: string
        }
        Relationships: []
      }
      business_verifications: {
        Row: {
          cnpj: string
          company_document_url: string
          company_name: string
          created_at: string
          id: string
          owner_document_url: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          status: string
          trade_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cnpj: string
          company_document_url: string
          company_name: string
          created_at?: string
          id?: string
          owner_document_url: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: string
          trade_name?: string | null
          user_id: string
        }
        Update: {
          cnpj?: string
          company_document_url?: string
          company_name?: string
          created_at?: string
          id?: string
          owner_document_url?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: string
          trade_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      communities: {
        Row: {
          avatar_url: string | null
          category: string
          city: string | null
          created_at: string
          creator_id: string
          description: string | null
          id: string
          is_public: boolean
          member_count: number
          name: string
          rules: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          category: string
          city?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          is_public?: boolean
          member_count?: number
          name: string
          rules?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          category?: string
          city?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          is_public?: boolean
          member_count?: number
          name?: string
          rules?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      community_members: {
        Row: {
          community_id: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["community_member_role"]
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["community_member_role"]
          status?: string
          user_id: string
        }
        Update: {
          community_id?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["community_member_role"]
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          community_id: string
          created_at: string
          id: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          created_at?: string
          id?: string
          message: string
          user_id: string
        }
        Update: {
          community_id?: string
          created_at?: string
          id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      deletion_audit: {
        Row: {
          completed_at: string | null
          id: string
          legal_hold: boolean
          requested_at: string
          status: string
          user_hash: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          legal_hold?: boolean
          requested_at?: string
          status?: string
          user_hash: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          legal_hold?: boolean
          requested_at?: string
          status?: string
          user_hash?: string
        }
        Relationships: []
      }
      deletion_jobs: {
        Row: {
          audit_id: string
          created_at: string
          email_hash: string
          lease_id: string | null
          lease_until: string | null
          stage: number
          updated_at: string
          user_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audit_id: string
          created_at?: string
          email_hash: string
          lease_id?: string | null
          lease_until?: string | null
          stage?: number
          updated_at?: string
          user_hash: string
          user_id: string
        }
        Update: {
          audit_id?: string
          created_at?: string
          email_hash?: string
          lease_id?: string | null
          lease_until?: string | null
          stage?: number
          updated_at?: string
          user_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deletion_jobs_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "deletion_audit"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read?: boolean
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "direct_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      event_message_reads: {
        Row: {
          event_id: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_message_reads_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_message_reads_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      event_messages: {
        Row: {
          created_at: string
          event_id: string
          id: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      event_participants: {
        Row: {
          attendance_status: string
          event_id: string
          id: string
          joined_at: string
          safety_acknowledged: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attendance_status?: string
          event_id: string
          id?: string
          joined_at?: string
          safety_acknowledged?: boolean
          user_id: string
        }
        Update: {
          attendance_status?: string
          event_id?: string
          id?: string
          joined_at?: string
          safety_acknowledged?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      event_reviews: {
        Row: {
          comment: string | null
          created_at: string
          event_id: string
          id: string
          rating: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          event_id: string
          id?: string
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          event_id?: string
          id?: string
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          category: string
          city: string | null
          created_at: string
          created_by: string
          date: string
          description: string | null
          id: string
          image_url: string | null
          is_featured: boolean
          is_private: boolean | null
          is_recurring: boolean | null
          is_sponsored: boolean
          location: string
          max_participants: number | null
          parent_event_id: string | null
          price: number | null
          private_code: string | null
          recurrence_end_date: string | null
          recurrence_type: string | null
          sponsor_expires_at: string | null
          sponsor_tier: string | null
          state: string | null
          time: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          category: string
          city?: string | null
          created_at?: string
          created_by: string
          date: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean
          is_private?: boolean | null
          is_recurring?: boolean | null
          is_sponsored?: boolean
          location: string
          max_participants?: number | null
          parent_event_id?: string | null
          price?: number | null
          private_code?: string | null
          recurrence_end_date?: string | null
          recurrence_type?: string | null
          sponsor_expires_at?: string | null
          sponsor_tier?: string | null
          state?: string | null
          time: string
          title: string
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: string
          city?: string | null
          created_at?: string
          created_by?: string
          date?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean
          is_private?: boolean | null
          is_recurring?: boolean | null
          is_sponsored?: boolean
          location?: string
          max_participants?: number | null
          parent_event_id?: string | null
          price?: number | null
          private_code?: string | null
          recurrence_end_date?: string | null
          recurrence_type?: string | null
          sponsor_expires_at?: string | null
          sponsor_tier?: string | null
          state?: string | null
          time?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      friendships: {
        Row: {
          created_at: string
          friend_id: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_id: string
          id?: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_id?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      marketplace_dispute_messages: {
        Row: {
          author_id: string
          created_at: string
          dispute_id: string
          id: string
          is_internal: boolean
          message: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          dispute_id: string
          id?: string
          is_internal?: boolean
          message: string
        }
        Update: {
          author_id?: string
          created_at?: string
          dispute_id?: string
          id?: string
          is_internal?: boolean
          message?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_dispute_messages_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "marketplace_disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_disputes: {
        Row: {
          buyer_id: string
          category: string
          created_at: string
          decision: string | null
          decision_notes: string | null
          description: string
          evidence_urls: string[]
          id: string
          moderator_id: string | null
          opened_by: string
          order_id: string
          organizer_id: string
          resolved_at: string | null
          respond_by: string
          status: Database["public"]["Enums"]["marketplace_dispute_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          category: string
          created_at?: string
          decision?: string | null
          decision_notes?: string | null
          description: string
          evidence_urls?: string[]
          id?: string
          moderator_id?: string | null
          opened_by: string
          order_id: string
          organizer_id: string
          resolved_at?: string | null
          respond_by?: string
          status?: Database["public"]["Enums"]["marketplace_dispute_status"]
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          category?: string
          created_at?: string
          decision?: string | null
          decision_notes?: string | null
          description?: string
          evidence_urls?: string[]
          id?: string
          moderator_id?: string | null
          opened_by?: string
          order_id?: string
          organizer_id?: string
          resolved_at?: string | null
          respond_by?: string
          status?: Database["public"]["Enums"]["marketplace_dispute_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_orders: {
        Row: {
          buyer_id: string
          cancelled_at: string | null
          commission_cents: number
          commission_percent: number
          created_at: string
          currency: string
          gateway: Database["public"]["Enums"]["marketplace_gateway"]
          gateway_charge_id: string | null
          id: string
          organizer_id: string
          organizer_net_cents: number
          paid_at: string | null
          payment_method: string | null
          product_id: string
          quantity: number
          status: Database["public"]["Enums"]["marketplace_order_status"]
          total_cents: number
          unit_price_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          cancelled_at?: string | null
          commission_cents?: number
          commission_percent?: number
          created_at?: string
          currency?: string
          gateway?: Database["public"]["Enums"]["marketplace_gateway"]
          gateway_charge_id?: string | null
          id?: string
          organizer_id: string
          organizer_net_cents?: number
          paid_at?: string | null
          payment_method?: string | null
          product_id: string
          quantity?: number
          status?: Database["public"]["Enums"]["marketplace_order_status"]
          total_cents: number
          unit_price_cents: number
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          cancelled_at?: string | null
          commission_cents?: number
          commission_percent?: number
          created_at?: string
          currency?: string
          gateway?: Database["public"]["Enums"]["marketplace_gateway"]
          gateway_charge_id?: string | null
          id?: string
          organizer_id?: string
          organizer_net_cents?: number
          paid_at?: string | null
          payment_method?: string | null
          product_id?: string
          quantity?: number
          status?: Database["public"]["Enums"]["marketplace_order_status"]
          total_cents?: number
          unit_price_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "marketplace_products"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_products: {
        Row: {
          commission_percent: number
          created_at: string
          currency: string
          description: string | null
          event_id: string | null
          id: string
          image_url: string | null
          organizer_id: string
          price_cents: number
          product_type: Database["public"]["Enums"]["marketplace_product_type"]
          status: Database["public"]["Enums"]["marketplace_product_status"]
          stock: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_percent?: number
          created_at?: string
          currency?: string
          description?: string | null
          event_id?: string | null
          id?: string
          image_url?: string | null
          organizer_id: string
          price_cents: number
          product_type?: Database["public"]["Enums"]["marketplace_product_type"]
          status?: Database["public"]["Enums"]["marketplace_product_status"]
          stock?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          commission_percent?: number
          created_at?: string
          currency?: string
          description?: string | null
          event_id?: string | null
          id?: string
          image_url?: string | null
          organizer_id?: string
          price_cents?: number
          product_type?: Database["public"]["Enums"]["marketplace_product_type"]
          status?: Database["public"]["Enums"]["marketplace_product_status"]
          stock?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_products_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_products_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_refunds: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          order_id: string
          policy_reference: string
          processed_at: string | null
          reason: string
          refund_kind: Database["public"]["Enums"]["marketplace_refund_kind"]
          requested_by: string
          respond_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["marketplace_refund_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          order_id: string
          policy_reference?: string
          processed_at?: string | null
          reason: string
          refund_kind?: Database["public"]["Enums"]["marketplace_refund_kind"]
          requested_by: string
          respond_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["marketplace_refund_status"]
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          order_id?: string
          policy_reference?: string
          processed_at?: string | null
          reason?: string
          refund_kind?: Database["public"]["Enums"]["marketplace_refund_kind"]
          requested_by?: string
          respond_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["marketplace_refund_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          metadata: Json | null
          reason: string | null
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          reason?: string | null
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          reason?: string | null
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          event_join: boolean
          event_reminder: boolean
          event_updated: boolean
          friend_request: boolean
          id: string
          new_event: boolean
          new_message: boolean
          participant_joined: boolean
          push_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_join?: boolean
          event_reminder?: boolean
          event_updated?: boolean
          friend_request?: boolean
          id?: string
          new_event?: boolean
          new_message?: boolean
          participant_joined?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_join?: boolean
          event_reminder?: boolean
          event_updated?: boolean
          friend_request?: boolean
          id?: string
          new_event?: boolean
          new_message?: boolean
          participant_joined?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          event_id: string | null
          id: string
          message: string
          read: boolean
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id?: string | null
          id?: string
          message: string
          read?: boolean
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string | null
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      partnership_leads: {
        Row: {
          business_verification_id: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          establishment_name: string
          id: string
          last_interaction_at: string
          modality: Database["public"]["Enums"]["partnership_modality"]
          monthly_value: number | null
          notes: string | null
          status: Database["public"]["Enums"]["partnership_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_verification_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          establishment_name: string
          id?: string
          last_interaction_at?: string
          modality?: Database["public"]["Enums"]["partnership_modality"]
          monthly_value?: number | null
          notes?: string | null
          status?: Database["public"]["Enums"]["partnership_status"]
          updated_at?: string
        }
        Update: {
          business_verification_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          establishment_name?: string
          id?: string
          last_interaction_at?: string
          modality?: Database["public"]["Enums"]["partnership_modality"]
          monthly_value?: number | null
          notes?: string | null
          status?: Database["public"]["Enums"]["partnership_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partnership_leads_business_verification_id_fkey"
            columns: ["business_verification_id"]
            isOneToOne: false
            referencedRelation: "business_verifications"
            referencedColumns: ["id"]
          },
        ]
      }
      pinned_events: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pinned_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      pinned_messages: {
        Row: {
          created_at: string
          event_id: string
          id: string
          message_id: string
          pinned_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          message_id: string
          pinned_by: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          message_id?: string
          pinned_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "pinned_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_messages_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "event_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      privacy_preferences: {
        Row: {
          allow_direct_messages: boolean
          allow_friend_requests: boolean
          created_at: string
          id: string
          show_events_participated: boolean
          show_location: boolean
          show_online_status: boolean
          show_profile_public: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allow_direct_messages?: boolean
          allow_friend_requests?: boolean
          created_at?: string
          id?: string
          show_events_participated?: boolean
          show_location?: boolean
          show_online_status?: boolean
          show_profile_public?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_direct_messages?: boolean
          allow_friend_requests?: boolean
          created_at?: string
          id?: string
          show_events_participated?: boolean
          show_location?: boolean
          show_online_status?: boolean
          show_profile_public?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profile_private: {
        Row: {
          birth_date: string | null
          suspended_at: string | null
          suspended_reason: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          suspended_at?: string | null
          suspended_reason?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          birth_date?: string | null
          suspended_at?: string | null
          suspended_reason?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          avatar_url: string | null
          bio: string | null
          business_verified: boolean
          city: string | null
          created_at: string
          full_name: string
          id: string
          interests: string[] | null
          onboarding_completed: boolean
          updated_at: string
          user_id: string
          user_number: number
          username: string | null
          verification_level: number
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          avatar_url?: string | null
          bio?: string | null
          business_verified?: boolean
          city?: string | null
          created_at?: string
          full_name: string
          id?: string
          interests?: string[] | null
          onboarding_completed?: boolean
          updated_at?: string
          user_id: string
          user_number?: number
          username?: string | null
          verification_level?: number
          verified?: boolean
        }
        Update: {
          account_type?: string
          avatar_url?: string | null
          bio?: string | null
          business_verified?: boolean
          city?: string | null
          created_at?: string
          full_name?: string
          id?: string
          interests?: string[] | null
          onboarding_completed?: boolean
          updated_at?: string
          user_id?: string
          user_number?: number
          username?: string | null
          verification_level?: number
          verified?: boolean
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recurring_community_events: {
        Row: {
          category: string
          community_id: string
          created_at: string
          day_of_week: number
          description: string | null
          id: string
          is_active: boolean
          location: string
          max_participants: number | null
          recurrence: Database["public"]["Enums"]["community_recurrence"]
          time: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          community_id: string
          created_at?: string
          day_of_week: number
          description?: string | null
          id?: string
          is_active?: boolean
          location: string
          max_participants?: number | null
          recurrence?: Database["public"]["Enums"]["community_recurrence"]
          time: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          community_id?: string
          created_at?: string
          day_of_week?: number
          description?: string | null
          id?: string
          is_active?: boolean
          location?: string
          max_participants?: number | null
          recurrence?: Database["public"]["Enums"]["community_recurrence"]
          time?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_community_events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          category: Database["public"]["Enums"]["report_category"]
          created_at: string
          description: string
          evidence_image_url: string | null
          id: string
          is_urgent: boolean
          legal_hold: boolean
          reported_event_id: string | null
          reported_message_id: string | null
          reported_user_id: string | null
          reporter_user_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["report_status"]
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["report_category"]
          created_at?: string
          description?: string
          evidence_image_url?: string | null
          id?: string
          is_urgent?: boolean
          legal_hold?: boolean
          reported_event_id?: string | null
          reported_message_id?: string | null
          reported_user_id?: string | null
          reporter_user_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["report_status"]
        }
        Update: {
          category?: Database["public"]["Enums"]["report_category"]
          created_at?: string
          description?: string
          evidence_image_url?: string | null
          id?: string
          is_urgent?: boolean
          legal_hold?: boolean
          reported_event_id?: string | null
          reported_message_id?: string | null
          reported_user_id?: string | null
          reporter_user_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["report_status"]
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_event_id_fkey"
            columns: ["reported_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_event_id_fkey"
            columns: ["reported_event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      retained_evidence: {
        Row: {
          case_id: string
          content_text: string | null
          created_at: string
          expires_at: string | null
          id: string
          legal_hold: boolean
          object_path: string | null
          source_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          content_text?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          legal_hold?: boolean
          object_path?: string | null
          source_path?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string
          content_text?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          legal_hold?: boolean
          object_path?: string | null
          source_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "retained_evidence_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "retained_safety_records"
            referencedColumns: ["id"]
          },
        ]
      }
      retained_safety_records: {
        Row: {
          category: string
          created_at: string
          decided_at: string | null
          decision: string
          expires_at: string | null
          id: string
          legal_hold: boolean
          source_id: string
          subject_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          decided_at?: string | null
          decision: string
          expires_at?: string | null
          id?: string
          legal_hold?: boolean
          source_id: string
          subject_hash: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          decided_at?: string | null
          decision?: string
          expires_at?: string | null
          id?: string
          legal_hold?: boolean
          source_id?: string
          subject_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      sponsored_events_log: {
        Row: {
          action: string
          amount_charged: number | null
          created_at: string
          created_by: string | null
          event_id: string
          expires_at: string | null
          id: string
          notes: string | null
          sponsor_tier: string
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          amount_charged?: number | null
          created_at?: string
          created_by?: string | null
          event_id: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          sponsor_tier: string
          starts_at?: string
          updated_at?: string
        }
        Update: {
          action?: string
          amount_charged?: number | null
          created_at?: string
          created_by?: string | null
          event_id?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          sponsor_tier?: string
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sponsored_events_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sponsored_events_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          badge_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_consents: {
        Row: {
          accepted_privacy_version: string
          accepted_terms_version: string
          created_at: string
          id: string
          ip_address: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_privacy_version?: string
          accepted_terms_version?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          user_id: string
        }
        Update: {
          accepted_privacy_version?: string
          accepted_terms_version?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_data_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          request_type: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          request_type: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          request_type?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      user_penalties: {
        Row: {
          blocked_feature: string | null
          created_at: string
          duration_days: number | null
          expires_at: string | null
          id: string
          is_active: boolean
          legal_hold: boolean
          moderator_id: string
          penalty_type: string
          reason: string
          reputation_impact: number | null
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_feature?: string | null
          created_at?: string
          duration_days?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          legal_hold?: boolean
          moderator_id: string
          penalty_type: string
          reason: string
          reputation_impact?: number | null
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          blocked_feature?: string | null
          created_at?: string
          duration_days?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          legal_hold?: boolean
          moderator_id?: string
          penalty_type?: string
          reason?: string
          reputation_impact?: number | null
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_reputation_log: {
        Row: {
          change_amount: number
          created_at: string
          id: string
          moderator_id: string | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_amount: number
          created_at?: string
          id?: string
          moderator_id?: string | null
          reason: string
          user_id: string
        }
        Update: {
          change_amount?: number
          created_at?: string
          id?: string
          moderator_id?: string | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_restrictions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          legal_hold: boolean
          reason: string | null
          restriction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          legal_hold?: boolean
          reason?: string | null
          restriction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          legal_hold?: boolean
          reason?: string | null
          restriction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_reviews: {
        Row: {
          comment: string | null
          communication_rating: number
          created_at: string
          event_id: string
          id: string
          overall_rating: number
          punctuality_rating: number
          reliability_rating: number
          respect_rating: number
          reviewed_user_id: string
          reviewer_user_id: string
          safety_rating: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          communication_rating: number
          created_at?: string
          event_id: string
          id?: string
          overall_rating?: never
          punctuality_rating: number
          reliability_rating: number
          respect_rating: number
          reviewed_user_id: string
          reviewer_user_id: string
          safety_rating: number
        }
        Update: {
          comment?: string | null
          communication_rating?: number
          created_at?: string
          event_id?: string
          id?: string
          overall_rating?: never
          punctuality_rating?: number
          reliability_rating?: number
          respect_rating?: number
          reviewed_user_id?: string
          reviewer_user_id?: string
          safety_rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_trust_score_overrides: {
        Row: {
          created_at: string
          delta: number
          id: string
          moderator_id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delta: number
          id?: string
          moderator_id: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          id?: string
          moderator_id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_trust_scores: {
        Row: {
          score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_trust_scores_backup_2026_08: {
        Row: {
          score: number
          snapshotted_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          score: number
          snapshotted_at?: string
          updated_at: string
          user_id: string
        }
        Update: {
          score?: number
          snapshotted_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_verifications: {
        Row: {
          created_at: string
          document_url: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          selfie_url: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_url: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          selfie_url: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_url?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          selfie_url?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      events_with_details: {
        Row: {
          average_rating: number | null
          category: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          creator_avatar: string | null
          creator_name: string | null
          date: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_featured: boolean | null
          is_private: boolean | null
          is_recurring: boolean | null
          is_sponsored: boolean | null
          location: string | null
          max_participants: number | null
          parent_event_id: string | null
          participants_count: number | null
          price: number | null
          private_code: string | null
          recurrence_end_date: string | null
          recurrence_type: string | null
          review_count: number | null
          sponsor_expires_at: string | null
          sponsor_tier: string | null
          state: string | null
          time: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events_with_details"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      apply_penalty: {
        Args: {
          p_blocked_feature?: string
          p_duration_days?: number
          p_moderator_id: string
          p_penalty_type: string
          p_reason: string
          p_reputation_impact?: number
          p_user_id: string
        }
        Returns: string
      }
      approve_business_verification: {
        Args: { p_moderator_id: string; p_verification_id: string }
        Returns: undefined
      }
      approve_user_verification: {
        Args: { p_moderator_id: string; p_verification_id: string }
        Returns: undefined
      }
      begin_user_deletion: {
        Args: {
          p_email_hash: string
          p_lease: string
          p_user_hash: string
          p_user_id: string
        }
        Returns: Json
      }
      calculate_reputation_score: { Args: { p_user_id: string }; Returns: Json }
      can_send_notification: { Args: { p_user_id: string }; Returns: boolean }
      check_and_grant_achievements: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      cleanup_expired_availability: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_user_data: { Args: { p_user_id: string }; Returns: undefined }
      find_or_create_conversation: {
        Args: { other_user_id: string }
        Returns: string
      }
      finish_user_deletion: {
        Args: { p_lease: string; p_user_id: string }
        Returns: undefined
      }
      generate_private_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_available_users: {
        Args: { p_city?: string; p_interests?: string[]; p_user_id: string }
        Returns: {
          avatar_url: string
          city: string
          common_interests: string[]
          created_at: string
          expires_at: string
          full_name: string
          id: string
          interests: string[]
          location_lat: number
          location_lng: number
          user_id: string
        }[]
      }
      get_complete_schema: { Args: Record<PropertyKey, never>; Returns: Json }
      get_friends_events: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          average_rating: number | null
          category: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          creator_avatar: string | null
          creator_name: string | null
          date: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_featured: boolean | null
          is_private: boolean | null
          is_recurring: boolean | null
          is_sponsored: boolean | null
          location: string | null
          max_participants: number | null
          parent_event_id: string | null
          participants_count: number | null
          price: number | null
          private_code: string | null
          recurrence_end_date: string | null
          recurrence_type: string | null
          review_count: number | null
          sponsor_expires_at: string | null
          sponsor_tier: string | null
          state: string | null
          time: string | null
          title: string | null
          updated_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "events_with_details"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_moderation_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_platform_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      get_public_profile_by_id: { Args: { p_user_id: string }; Returns: Json }
      get_public_profile_by_username: {
        Args: { p_username: string }
        Returns: Json
      }
      get_reported_users: { Args: Record<PropertyKey, never>; Returns: Json }
      get_unread_counts: { Args: { p_user_id: string }; Returns: Json }
      get_user_reputation: { Args: { target_user_id: string }; Returns: Json }
      get_user_restrictions: { Args: { p_user_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_community_admin: {
        Args: { p_community_id: string; p_user_id: string }
        Returns: boolean
      }
      is_community_member: {
        Args: { p_community_id: string; p_user_id: string }
        Returns: boolean
      }
      is_conversation_member: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      is_deletion_pending: { Args: { p_user: string }; Returns: boolean }
      is_event_participant: {
        Args: { _event_id: string; _user_id: string }
        Returns: boolean
      }
      is_privileged_write: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_profile_public: { Args: { target_user_id: string }; Returns: boolean }
      is_service_role: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: { _uid: string }; Returns: boolean }
      is_user_blocked: { Args: { _uid: string }; Returns: boolean }
      join_private_event: { Args: { p_code: string }; Returns: string }
      refresh_user_trust_score: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      retention_deadline: {
        Args: { p_ended_at: string; p_kind: string; p_legal_hold?: boolean }
        Returns: string
      }
      revoke_penalty: {
        Args: { p_moderator_id: string; p_penalty_id: string }
        Returns: undefined
      }
      safe_uuid: { Args: { p_text: string }; Returns: string }
      set_profile_suspension: {
        Args: { p_reason: string; p_user_id: string }
        Returns: undefined
      }
      user_wants_notification:
        | { Args: { p_type: string; p_user_id: string }; Returns: boolean }
        | { Args: { p_type: string; p_user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "super_admin"
      community_member_role: "admin" | "member"
      community_recurrence: "weekly" | "biweekly" | "monthly"
      marketplace_dispute_status:
        | "aberta"
        | "em_analise"
        | "resolvida_comprador"
        | "resolvida_organizador"
        | "encerrada"
      marketplace_gateway: "nao_definido" | "mercado_pago" | "stripe"
      marketplace_order_status:
        | "aguardando_pagamento"
        | "pago"
        | "cancelado"
        | "reembolsado"
        | "parcialmente_reembolsado"
        | "falhou"
      marketplace_product_status:
        | "rascunho"
        | "publicado"
        | "pausado"
        | "arquivado"
      marketplace_product_type: "produto" | "experiencia" | "ingresso"
      marketplace_refund_kind: "integral" | "parcial"
      marketplace_refund_status:
        | "solicitado"
        | "aprovado"
        | "recusado"
        | "processado"
      partnership_modality:
        | "troca_de_valor"
        | "destaque_simples"
        | "comissao_evento"
        | "assinatura_empresarial"
      partnership_status:
        | "prospeccao"
        | "conversa_aberta"
        | "teste_agendado"
        | "parceria_ativa"
        | "encerrada"
      report_category:
        | "harassment"
        | "hate_speech"
        | "sexual_content"
        | "spam"
        | "fraud"
        | "fake_profile"
        | "suspicious_behavior"
        | "dangerous_event"
        | "misleading_event"
        | "other"
      report_status: "created" | "under_review" | "resolved" | "dismissed"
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
      app_role: ["admin", "moderator", "user", "super_admin"],
      community_member_role: ["admin", "member"],
      community_recurrence: ["weekly", "biweekly", "monthly"],
      marketplace_dispute_status: [
        "aberta",
        "em_analise",
        "resolvida_comprador",
        "resolvida_organizador",
        "encerrada",
      ],
      marketplace_gateway: ["nao_definido", "mercado_pago", "stripe"],
      marketplace_order_status: [
        "aguardando_pagamento",
        "pago",
        "cancelado",
        "reembolsado",
        "parcialmente_reembolsado",
        "falhou",
      ],
      marketplace_product_status: [
        "rascunho",
        "publicado",
        "pausado",
        "arquivado",
      ],
      marketplace_product_type: ["produto", "experiencia", "ingresso"],
      marketplace_refund_kind: ["integral", "parcial"],
      marketplace_refund_status: [
        "solicitado",
        "aprovado",
        "recusado",
        "processado",
      ],
      partnership_modality: [
        "troca_de_valor",
        "destaque_simples",
        "comissao_evento",
        "assinatura_empresarial",
      ],
      partnership_status: [
        "prospeccao",
        "conversa_aberta",
        "teste_agendado",
        "parceria_ativa",
        "encerrada",
      ],
      report_category: [
        "harassment",
        "hate_speech",
        "sexual_content",
        "spam",
        "fraud",
        "fake_profile",
        "suspicious_behavior",
        "dangerous_event",
        "misleading_event",
        "other",
      ],
      report_status: ["created", "under_review", "resolved", "dismissed"],
    },
  },
} as const
