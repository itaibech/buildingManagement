
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admin_audit": {
                  Row: {
                    "action": string,"actor": string | null,"apartment_id": string | null,"building_id": string,"created_at": string,"details": NonNullable<Json>,"id": string,"target_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor"?: string | null,"apartment_id"?: string | null,"building_id"?: string,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: string,"target_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor"?: string | null,"apartment_id"?: string | null,"building_id"?: string,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: string,"target_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "admin_audit_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "admin_audit_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"announcement_reads": {
                  Row: {
                    "announcement_id": string,"building_id": string,"created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "announcement_id": string,"building_id"?: string,"created_at"?: string,"user_id": string
                  }
                  Update: {
                    "announcement_id"?: string,"building_id"?: string,"created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "announcement_reads_announcement_id_fkey"
      columns: ["announcement_id"]
isOneToOne: false
      referencedRelation: "announcements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "announcement_reads_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "announcement_reads_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"announcements": {
                  Row: {
                    "author_id": string | null,"body": string,"building_id": string,"created_at": string,"expires_at": string | null,"id": string,"link": string | null,"pinned": boolean,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"created_at"?: string,"expires_at"?: string | null,"id"?: string,"link"?: string | null,"pinned"?: boolean,"title": string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"created_at"?: string,"expires_at"?: string | null,"id"?: string,"link"?: string | null,"pinned"?: boolean,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "announcements_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "announcements_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"apartment_billing": {
                  Row: {
                    "apartment_id": string,"building_id": string,"created_at": string,"payment_method": string,"standing_order_from": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id": string,"building_id"?: string,"created_at"?: string,"payment_method"?: string,"standing_order_from"?: string | null
                  }
                  Update: {
                    "apartment_id"?: string,"building_id"?: string,"created_at"?: string,"payment_method"?: string,"standing_order_from"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "apartment_billing_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "apartment_billing_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "apartment_billing_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "apartment_billing_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "apartment_billing_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"apartment_fee_overrides": {
                  Row: {
                    "amount": number | null,"apartment_id": string,"building_id": string,"created_at": string,"effective_from": string,"id": string,"mode": string,"restore_amount": number | null,"restore_mode": string | null,"source": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"apartment_id": string,"building_id"?: string,"created_at"?: string,"effective_from": string,"id"?: string,"mode"?: string,"restore_amount"?: number | null,"restore_mode"?: string | null,"source"?: string
                  }
                  Update: {
                    "amount"?: number | null,"apartment_id"?: string,"building_id"?: string,"created_at"?: string,"effective_from"?: string,"id"?: string,"mode"?: string,"restore_amount"?: number | null,"restore_mode"?: string | null,"source"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "apartment_fee_overrides_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "apartment_fee_overrides_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "apartment_fee_overrides_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "apartment_fee_overrides_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "apartment_fee_overrides_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"apartments": {
                  Row: {
                    "archived_at": string | null,"building_id": string,"created_at": string,"floor": number | null,"id": string,"is_committee": boolean,"notes": string | null,"number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"building_id"?: string,"created_at"?: string,"floor"?: number | null,"id"?: string,"is_committee"?: boolean,"notes"?: string | null,"number": number
                  }
                  Update: {
                    "archived_at"?: string | null,"building_id"?: string,"created_at"?: string,"floor"?: number | null,"id"?: string,"is_committee"?: boolean,"notes"?: string | null,"number"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "apartments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "apartments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"app_settings": {
                  Row: {
                    "key": string,"value": string
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"value": string
                  }
                  Update: {
                    "key"?: string,"value"?: string
                  }
                  Relationships: [
                    
                  ]
                },"budget_defaults": {
                  Row: {
                    "amount": number,"building_id": string,"category_id": string,"created_at": string,"effective_from_year": number,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"building_id"?: string,"category_id": string,"created_at"?: string,"effective_from_year": number,"id"?: string
                  }
                  Update: {
                    "amount"?: number,"building_id"?: string,"category_id"?: string,"created_at"?: string,"effective_from_year"?: number,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budget_defaults_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "budget_defaults_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_defaults_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"budgets": {
                  Row: {
                    "amount": number,"building_id": string,"category_id": string,"created_at": string,"id": string,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"building_id"?: string,"category_id": string,"created_at"?: string,"id"?: string,"year": number
                  }
                  Update: {
                    "amount"?: number,"building_id"?: string,"category_id"?: string,"created_at"?: string,"id"?: string,"year"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "budgets_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "budgets_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budgets_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"building_document_versions": {
                  Row: {
                    "created_at": string,"created_by": string | null,"document_id": string,"file_name": string,"file_path": string,"id": string,"size_bytes": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"document_id": string,"file_name": string,"file_path": string,"id"?: string,"size_bytes": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"document_id"?: string,"file_name"?: string,"file_path"?: string,"id"?: string,"size_bytes"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "building_document_versions_document_id_fkey"
      columns: ["document_id"]
isOneToOne: false
      referencedRelation: "building_documents"
      referencedColumns: ["id"]
    }
                  ]
                },"building_documents": {
                  Row: {
                    "building_id": string,"category": string,"created_at": string,"created_by": string | null,"description": string,"document_date": string | null,"expires_on": string | null,"id": string,"title": string,"updated_at": string,"visibility": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"category"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"document_date"?: string | null,"expires_on"?: string | null,"id"?: string,"title": string,"updated_at"?: string,"visibility"?: string
                  }
                  Update: {
                    "building_id"?: string,"category"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"document_date"?: string | null,"expires_on"?: string | null,"id"?: string,"title"?: string,"updated_at"?: string,"visibility"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "building_documents_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "building_documents_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"buildings": {
                  Row: {
                    "address": string | null,"billing_start": string | null,"committee_contact": string | null,"created_at": string,"id": string,"name": string,"opening_cash": number,"opening_cash_date": string | null,"payment_instructions": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"billing_start"?: string | null,"committee_contact"?: string | null,"created_at"?: string,"id"?: string,"name": string,"opening_cash"?: number,"opening_cash_date"?: string | null,"payment_instructions"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"billing_start"?: string | null,"committee_contact"?: string | null,"created_at"?: string,"id"?: string,"name"?: string,"opening_cash"?: number,"opening_cash_date"?: string | null,"payment_instructions"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"calendar_events": {
                  Row: {
                    "all_day": boolean,"building_id": string,"category": string,"created_at": string,"created_by": string | null,"description": string,"ends_at": string | null,"id": string,"location": string,"recurrence": string,"recurrence_until": string | null,"starts_at": string,"title": string,"visibility": string
                  }
                  ComputedFields: never
                  Insert: {
                    "all_day"?: boolean,"building_id"?: string,"category"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"ends_at"?: string | null,"id"?: string,"location"?: string,"recurrence"?: string,"recurrence_until"?: string | null,"starts_at": string,"title": string,"visibility"?: string
                  }
                  Update: {
                    "all_day"?: boolean,"building_id"?: string,"category"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"ends_at"?: string | null,"id"?: string,"location"?: string,"recurrence"?: string,"recurrence_until"?: string | null,"starts_at"?: string,"title"?: string,"visibility"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "calendar_events_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "calendar_events_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"charges": {
                  Row: {
                    "amount": number,"apartment_id": string,"building_id": string,"created_at": string,"ev_reading_id": string | null,"id": string,"is_special": boolean | null,"kind": string,"label": string,"month": string,"note": string,"settlement_id": string | null,"source": string,"special_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"apartment_id": string,"building_id"?: string,"created_at"?: string,"ev_reading_id"?: string | null,"id"?: string,"is_special"?: never,"kind": string,"label"?: string,"month": string,"note"?: string,"settlement_id"?: string | null,"source"?: string,"special_id"?: string | null
                  }
                  Update: {
                    "amount"?: number,"apartment_id"?: string,"building_id"?: string,"created_at"?: string,"ev_reading_id"?: string | null,"id"?: string,"is_special"?: never,"kind"?: string,"label"?: string,"month"?: string,"note"?: string,"settlement_id"?: string | null,"source"?: string,"special_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "charges_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "charges_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "charges_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "charges_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "charges_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "charges_ev_reading_id_fkey"
      columns: ["ev_reading_id"]
isOneToOne: false
      referencedRelation: "ev_readings"
      referencedColumns: ["id"]
    }
                  ]
                },"committee_messages": {
                  Row: {
                    "apartment_number": number | null,"body": string,"building_id": string,"created_at": string,"id": string,"recipient_id": string | null,"sender_email": string | null,"sender_id": string | null,"sender_name": string,"subject": string
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_number"?: number | null,"body": string,"building_id": string,"created_at"?: string,"id"?: string,"recipient_id"?: string | null,"sender_email"?: string | null,"sender_id"?: string | null,"sender_name"?: string,"subject": string
                  }
                  Update: {
                    "apartment_number"?: number | null,"body"?: string,"building_id"?: string,"created_at"?: string,"id"?: string,"recipient_id"?: string | null,"sender_email"?: string | null,"sender_id"?: string | null,"sender_name"?: string,"subject"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "committee_messages_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "committee_messages_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"community_comments": {
                  Row: {
                    "author_id": string | null,"body": string,"building_id": string,"created_at": string,"hidden_at": string | null,"hidden_by": string | null,"hidden_reason": string | null,"id": string,"post_author_id": string | null,"post_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body": string,"building_id"?: string,"created_at"?: string,"hidden_at"?: string | null,"hidden_by"?: string | null,"hidden_reason"?: string | null,"id"?: string,"post_author_id"?: string | null,"post_id": string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"created_at"?: string,"hidden_at"?: string | null,"hidden_by"?: string | null,"hidden_reason"?: string | null,"id"?: string,"post_author_id"?: string | null,"post_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "community_comments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "community_comments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "community_comments_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "community_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"community_posts": {
                  Row: {
                    "author_id": string | null,"body": string,"building_id": string,"category": string,"created_at": string,"expires_at": string,"hidden_at": string | null,"hidden_by": string | null,"hidden_reason": string | null,"id": string,"photo_path": string | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"category"?: string,"created_at"?: string,"expires_at"?: string,"hidden_at"?: string | null,"hidden_by"?: string | null,"hidden_reason"?: string | null,"id"?: string,"photo_path"?: string | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"category"?: string,"created_at"?: string,"expires_at"?: string,"hidden_at"?: string | null,"hidden_by"?: string | null,"hidden_reason"?: string | null,"id"?: string,"photo_path"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "community_posts_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "community_posts_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"community_quota_events": {
                  Row: {
                    "created_at": string,"id": string,"kind": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"community_removals": {
                  Row: {
                    "building_id": string,"created_at": string,"id": string,"kind": string,"reason": string,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id": string,"created_at"?: string,"id"?: string,"kind": string,"reason": string,"title": string,"user_id": string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"reason"?: string,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "community_removals_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "community_removals_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"debt_followup_settings": {
                  Row: {
                    "building_id": string,"enabled": boolean,"firm_days": number,"firm_on": boolean,"friendly_days": number,"friendly_on": boolean,"letter_days": number,"letter_on": boolean,"min_amount": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id": string,"enabled"?: boolean,"firm_days"?: number,"firm_on"?: boolean,"friendly_days"?: number,"friendly_on"?: boolean,"letter_days"?: number,"letter_on"?: boolean,"min_amount"?: number,"updated_at"?: string
                  }
                  Update: {
                    "building_id"?: string,"enabled"?: boolean,"firm_days"?: number,"firm_on"?: boolean,"friendly_days"?: number,"friendly_on"?: boolean,"letter_days"?: number,"letter_on"?: boolean,"min_amount"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "debt_followup_settings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: true
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "debt_followup_settings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: true
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"debt_followups": {
                  Row: {
                    "apartment_id": string,"building_id": string,"claimed_at": string | null,"created_at": string,"days_overdue": number,"debt_amount": number,"done_at": string | null,"done_by": string | null,"email_log_id": string | null,"episode_closed_at": string | null,"id": string,"oldest_month": string,"recipients": number | null,"sent_at": string | null,"skip_reason": string | null,"status": string,"step": number
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id": string,"building_id": string,"claimed_at"?: string | null,"created_at"?: string,"days_overdue": number,"debt_amount": number,"done_at"?: string | null,"done_by"?: string | null,"email_log_id"?: string | null,"episode_closed_at"?: string | null,"id"?: string,"oldest_month": string,"recipients"?: number | null,"sent_at"?: string | null,"skip_reason"?: string | null,"status": string,"step": number
                  }
                  Update: {
                    "apartment_id"?: string,"building_id"?: string,"claimed_at"?: string | null,"created_at"?: string,"days_overdue"?: number,"debt_amount"?: number,"done_at"?: string | null,"done_by"?: string | null,"email_log_id"?: string | null,"episode_closed_at"?: string | null,"id"?: string,"oldest_month"?: string,"recipients"?: number | null,"sent_at"?: string | null,"skip_reason"?: string | null,"status"?: string,"step"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "debt_followups_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "debt_followups_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "debt_followups_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "debt_followups_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "debt_followups_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "debt_followups_email_log_id_fkey"
      columns: ["email_log_id"]
isOneToOne: false
      referencedRelation: "email_log"
      referencedColumns: ["id"]
    }
                  ]
                },"email_log": {
                  Row: {
                    "apartment_ids": (string)[] | null,"building_id": string,"created_at": string,"dry_run": boolean,"error": string | null,"failed": number,"id": string,"kind": string,"recipients": number,"ref_id": string | null,"sent": number,"sent_by": string | null,"skipped": number,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_ids"?: (string)[] | null,"building_id": string,"created_at"?: string,"dry_run"?: boolean,"error"?: string | null,"failed"?: number,"id"?: string,"kind": string,"recipients"?: number,"ref_id"?: string | null,"sent"?: number,"sent_by"?: string | null,"skipped"?: number,"status"?: string
                  }
                  Update: {
                    "apartment_ids"?: (string)[] | null,"building_id"?: string,"created_at"?: string,"dry_run"?: boolean,"error"?: string | null,"failed"?: number,"id"?: string,"kind"?: string,"recipients"?: number,"ref_id"?: string | null,"sent"?: number,"sent_by"?: string | null,"skipped"?: number,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "email_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "email_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"ev_chargers": {
                  Row: {
                    "active": boolean,"apartment_id": string,"building_id": string,"created_at": string,"id": string,"initial_reading": number,"label": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"apartment_id": string,"building_id"?: string,"created_at"?: string,"id"?: string,"initial_reading"?: number,"label"?: string
                  }
                  Update: {
                    "active"?: boolean,"apartment_id"?: string,"building_id"?: string,"created_at"?: string,"id"?: string,"initial_reading"?: number,"label"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ev_chargers_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "ev_chargers_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ev_chargers_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: true
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "ev_chargers_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ev_chargers_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"ev_rates": {
                  Row: {
                    "building_id": string,"created_at": string,"effective_from": string,"id": string,"rate": number
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"effective_from": string,"id"?: string,"rate": number
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"effective_from"?: string,"id"?: string,"rate"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ev_rates_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ev_rates_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"ev_readings": {
                  Row: {
                    "amount": number | null,"building_id": string,"charger_id": string,"created_at": string,"id": string,"kwh": number | null,"month": string,"note": string,"rate": number | null,"read_on": string | null,"reading": number,"source": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"building_id"?: string,"charger_id": string,"created_at"?: string,"id"?: string,"kwh"?: number | null,"month": string,"note"?: string,"rate"?: number | null,"read_on"?: string | null,"reading": number,"source"?: string
                  }
                  Update: {
                    "amount"?: number | null,"building_id"?: string,"charger_id"?: string,"created_at"?: string,"id"?: string,"kwh"?: number | null,"month"?: string,"note"?: string,"rate"?: number | null,"read_on"?: string | null,"reading"?: number,"source"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ev_readings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ev_readings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ev_readings_charger_id_fkey"
      columns: ["charger_id"]
isOneToOne: false
      referencedRelation: "ev_chargers"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_categories": {
                  Row: {
                    "building_id": string,"created_at": string,"id": string,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"id"?: string,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"id"?: string,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_categories_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "expense_categories_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_receipts": {
                  Row: {
                    "created_at": string,"expense_id": string,"file_name": string,"id": string,"mime": string,"path": string,"size_bytes": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"expense_id": string,"file_name": string,"id"?: string,"mime": string,"path": string,"size_bytes"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"expense_id"?: string,"file_name"?: string,"id"?: string,"mime"?: string,"path"?: string,"size_bytes"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_receipts_expense_id_fkey"
      columns: ["expense_id"]
isOneToOne: false
      referencedRelation: "expenses"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_templates": {
                  Row: {
                    "amount": number,"building_id": string,"category_id": string,"created_at": string,"id": string,"label": string,"vendor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"building_id"?: string,"category_id": string,"created_at"?: string,"id"?: string,"label": string,"vendor"?: string
                  }
                  Update: {
                    "amount"?: number,"building_id"?: string,"category_id"?: string,"created_at"?: string,"id"?: string,"label"?: string,"vendor"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_templates_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "expense_templates_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_templates_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"expenses": {
                  Row: {
                    "amount": number,"building_id": string,"category_id": string,"created_at": string,"id": string,"note": string,"project_id": string | null,"receipt_name": string | null,"receipt_path": string | null,"source": string,"special_id": string | null,"spent_on": string,"template_id": string | null,"ticket_id": string | null,"vendor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"building_id"?: string,"category_id": string,"created_at"?: string,"id"?: string,"note"?: string,"project_id"?: string | null,"receipt_name"?: string | null,"receipt_path"?: string | null,"source"?: string,"special_id"?: string | null,"spent_on"?: string,"template_id"?: string | null,"ticket_id"?: string | null,"vendor"?: string
                  }
                  Update: {
                    "amount"?: number,"building_id"?: string,"category_id"?: string,"created_at"?: string,"id"?: string,"note"?: string,"project_id"?: string | null,"receipt_name"?: string | null,"receipt_path"?: string | null,"source"?: string,"special_id"?: string | null,"spent_on"?: string,"template_id"?: string | null,"ticket_id"?: string | null,"vendor"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "expenses_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "expenses_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "expense_templates"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"fee_schedule": {
                  Row: {
                    "amount": number,"building_id": string,"created_at": string,"effective_from": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"building_id"?: string,"created_at"?: string,"effective_from": string,"id"?: string
                  }
                  Update: {
                    "amount"?: number,"building_id"?: string,"created_at"?: string,"effective_from"?: string,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fee_schedule_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "fee_schedule_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"group_permissions": {
                  Row: {
                    "group_id": string,"permission": string
                  }
                  ComputedFields: never
                  Insert: {
                    "group_id": string,"permission": string
                  }
                  Update: {
                    "group_id"?: string,"permission"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_permissions_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "user_groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_permissions_permission_fkey"
      columns: ["permission"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["key"]
    }
                  ]
                },"maintenance_log": {
                  Row: {
                    "building_id": string,"cost": number | null,"created_at": string,"done_on": string,"expense_id": string | null,"id": string,"note": string,"report_name": string | null,"report_path": string | null,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"cost"?: number | null,"created_at"?: string,"done_on"?: string,"expense_id"?: string | null,"id"?: string,"note"?: string,"report_name"?: string | null,"report_path"?: string | null,"task_id": string
                  }
                  Update: {
                    "building_id"?: string,"cost"?: number | null,"created_at"?: string,"done_on"?: string,"expense_id"?: string | null,"id"?: string,"note"?: string,"report_name"?: string | null,"report_path"?: string | null,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "maintenance_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "maintenance_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "maintenance_log_expense_id_fkey"
      columns: ["expense_id"]
isOneToOne: false
      referencedRelation: "expenses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "maintenance_log_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "maintenance_tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"maintenance_reminder_settings": {
                  Row: {
                    "building_id": string,"days_before": number[],"enabled": boolean,"include_overdue": boolean,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id": string,"days_before"?: number[],"enabled"?: boolean,"include_overdue"?: boolean,"updated_at"?: string
                  }
                  Update: {
                    "building_id"?: string,"days_before"?: number[],"enabled"?: boolean,"include_overdue"?: boolean,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "maintenance_reminder_settings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: true
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "maintenance_reminder_settings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: true
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"maintenance_reminders_log": {
                  Row: {
                    "building_id": string,"created_at": string,"dry_run": boolean,"due_on": string,"email_log_id": string | null,"id": string,"item_id": string,"item_kind": string,"offset_days": number,"recipient": string,"sent_on": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id": string,"created_at"?: string,"dry_run"?: boolean,"due_on": string,"email_log_id"?: string | null,"id"?: string,"item_id": string,"item_kind": string,"offset_days": number,"recipient": string,"sent_on": string,"title": string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"dry_run"?: boolean,"due_on"?: string,"email_log_id"?: string | null,"id"?: string,"item_id"?: string,"item_kind"?: string,"offset_days"?: number,"recipient"?: string,"sent_on"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "maintenance_reminders_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "maintenance_reminders_log_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "maintenance_reminders_log_email_log_id_fkey"
      columns: ["email_log_id"]
isOneToOne: false
      referencedRelation: "email_log"
      referencedColumns: ["id"]
    }
                  ]
                },"maintenance_tasks": {
                  Row: {
                    "building_id": string,"created_at": string,"frequency": string,"id": string,"next_due": string | null,"remind_days": number,"supplier_id": string | null,"title": string,"vendor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"frequency": string,"id"?: string,"next_due"?: string | null,"remind_days"?: number,"supplier_id"?: string | null,"title": string,"vendor"?: string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"frequency"?: string,"id"?: string,"next_due"?: string | null,"remind_days"?: number,"supplier_id"?: string | null,"title"?: string,"vendor"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "maintenance_tasks_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "maintenance_tasks_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "maintenance_tasks_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "suppliers"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_addenda": {
                  Row: {
                    "body": string,"created_at": string,"created_by": string | null,"id": string,"meeting_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"meeting_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"meeting_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_addenda_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_agenda_items": {
                  Row: {
                    "added_during_meeting": boolean,"attendees_at_vote": number | null,"created_at": string,"decision": string,"decision_number": number | null,"discussion": string,"id": string,"item_status": string,"meeting_id": string,"position": number,"title": string,"updated_at": string,"votes_abstain": number | null,"votes_against": number | null,"votes_for": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "added_during_meeting"?: boolean,"attendees_at_vote"?: number | null,"created_at"?: string,"decision"?: string,"decision_number"?: number | null,"discussion"?: string,"id"?: string,"item_status"?: string,"meeting_id": string,"position"?: number,"title": string,"updated_at"?: string,"votes_abstain"?: number | null,"votes_against"?: number | null,"votes_for"?: number | null
                  }
                  Update: {
                    "added_during_meeting"?: boolean,"attendees_at_vote"?: number | null,"created_at"?: string,"decision"?: string,"decision_number"?: number | null,"discussion"?: string,"id"?: string,"item_status"?: string,"meeting_id"?: string,"position"?: number,"title"?: string,"updated_at"?: string,"votes_abstain"?: number | null,"votes_against"?: number | null,"votes_for"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_agenda_items_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_attendance": {
                  Row: {
                    "apartment_id": string | null,"apartment_number": number,"arrived_at": string | null,"attendee_name": string,"id": string,"left_at": string | null,"meeting_id": string,"proxy_file_path": string | null,"proxy_name": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id"?: string | null,"apartment_number"?: number,"arrived_at"?: string | null,"attendee_name"?: string,"id"?: string,"left_at"?: string | null,"meeting_id": string,"proxy_file_path"?: string | null,"proxy_name"?: string,"status": string,"updated_at"?: string
                  }
                  Update: {
                    "apartment_id"?: string | null,"apartment_number"?: number,"arrived_at"?: string | null,"attendee_name"?: string,"id"?: string,"left_at"?: string | null,"meeting_id"?: string,"proxy_file_path"?: string | null,"proxy_name"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_attendance_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "meeting_attendance_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "meeting_attendance_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "meeting_attendance_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_documents": {
                  Row: {
                    "created_at": string,"created_by": string | null,"file_name": string,"file_path": string,"id": string,"meeting_id": string,"size_bytes": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"file_name": string,"file_path": string,"id"?: string,"meeting_id": string,"size_bytes": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"file_name"?: string,"file_path"?: string,"id"?: string,"meeting_id"?: string,"size_bytes"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_documents_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_events": {
                  Row: {
                    "actor": string | null,"created_at": string,"details": NonNullable<Json>,"id": string,"kind": string,"meeting_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor"?: string | null,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: string,"kind": string,"meeting_id": string
                  }
                  Update: {
                    "actor"?: string | null,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: string,"kind"?: string,"meeting_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_events_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meeting_signatures": {
                  Row: {
                    "id": string,"image_path": string,"meeting_id": string,"method": string,"recorded_by": string | null,"role": string,"signed_at": string,"signer_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"image_path": string,"meeting_id": string,"method"?: string,"recorded_by"?: string | null,"role": string,"signed_at"?: string,"signer_name": string
                  }
                  Update: {
                    "id"?: string,"image_path"?: string,"meeting_id"?: string,"method"?: string,"recorded_by"?: string | null,"role"?: string,"signed_at"?: string,"signer_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meeting_signatures_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"meetings": {
                  Row: {
                    "building_id": string,"chair_name": string,"closed_at": string | null,"created_at": string,"created_by": string | null,"id": string,"invite_announcement_id": string | null,"invited_at": string | null,"kind": string,"location": string,"opened_at": string | null,"opened_without_quorum": boolean,"postponed_at": string | null,"postponed_to": string | null,"publish_announcement_id": string | null,"published_at": string | null,"quick_started": boolean,"quorum_mode": string,"quorum_note": string,"quorum_value": number | null,"reopened_from": string | null,"scheduled_at": string,"secretary_name": string,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"chair_name"?: string,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"invite_announcement_id"?: string | null,"invited_at"?: string | null,"kind"?: string,"location"?: string,"opened_at"?: string | null,"opened_without_quorum"?: boolean,"postponed_at"?: string | null,"postponed_to"?: string | null,"publish_announcement_id"?: string | null,"published_at"?: string | null,"quick_started"?: boolean,"quorum_mode"?: string,"quorum_note"?: string,"quorum_value"?: number | null,"reopened_from"?: string | null,"scheduled_at": string,"secretary_name"?: string,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "building_id"?: string,"chair_name"?: string,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"invite_announcement_id"?: string | null,"invited_at"?: string | null,"kind"?: string,"location"?: string,"opened_at"?: string | null,"opened_without_quorum"?: boolean,"postponed_at"?: string | null,"postponed_to"?: string | null,"publish_announcement_id"?: string | null,"published_at"?: string | null,"quick_started"?: boolean,"quorum_mode"?: string,"quorum_note"?: string,"quorum_value"?: number | null,"reopened_from"?: string | null,"scheduled_at"?: string,"secretary_name"?: string,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meetings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "meetings_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "meetings_invite_announcement_id_fkey"
      columns: ["invite_announcement_id"]
isOneToOne: false
      referencedRelation: "announcements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "meetings_publish_announcement_id_fkey"
      columns: ["publish_announcement_id"]
isOneToOne: false
      referencedRelation: "announcements"
      referencedColumns: ["id"]
    }
                  ]
                },"payment_proof_trash": {
                  Row: {
                    "path": string,"queued_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "path": string,"queued_at"?: string
                  }
                  Update: {
                    "path"?: string,"queued_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"payments": {
                  Row: {
                    "amount": number,"apartment_id": string,"building_id": string,"created_at": string,"for_month": string | null,"id": string,"is_special": boolean | null,"method": string,"note": string,"paid_on": string,"proof_path": string | null,"settlement_id": string | null,"source": string,"special_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"apartment_id": string,"building_id"?: string,"created_at"?: string,"for_month"?: string | null,"id"?: string,"is_special"?: never,"method": string,"note"?: string,"paid_on"?: string,"proof_path"?: string | null,"settlement_id"?: string | null,"source"?: string,"special_id"?: string | null
                  }
                  Update: {
                    "amount"?: number,"apartment_id"?: string,"building_id"?: string,"created_at"?: string,"for_month"?: string | null,"id"?: string,"is_special"?: never,"method"?: string,"note"?: string,"paid_on"?: string,"proof_path"?: string | null,"settlement_id"?: string | null,"source"?: string,"special_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "payments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "payments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "payments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"permissions": {
                  Row: {
                    "description": string,"key": string,"label": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"key": string,"label": string,"sort_order"?: number
                  }
                  Update: {
                    "description"?: string,"key"?: string,"label"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"poll_apartments": {
                  Row: {
                    "apartment_id": string,"poll_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id": string,"poll_id": string
                  }
                  Update: {
                    "apartment_id"?: string,"poll_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "poll_apartments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "poll_apartments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "poll_apartments_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "poll_apartments_poll_id_fkey"
      columns: ["poll_id"]
isOneToOne: false
      referencedRelation: "polls"
      referencedColumns: ["id"]
    }
                  ]
                },"poll_votes": {
                  Row: {
                    "apartment_id": string,"by_admin": boolean,"choice": number,"poll_id": string,"voted_at": string,"voted_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id": string,"by_admin"?: boolean,"choice": number,"poll_id": string,"voted_at"?: string,"voted_by"?: string | null
                  }
                  Update: {
                    "apartment_id"?: string,"by_admin"?: boolean,"choice"?: number,"poll_id"?: string,"voted_at"?: string,"voted_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "poll_votes_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "poll_votes_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "poll_votes_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "poll_votes_poll_id_fkey"
      columns: ["poll_id"]
isOneToOne: false
      referencedRelation: "polls"
      referencedColumns: ["id"]
    }
                  ]
                },"polls": {
                  Row: {
                    "announcement_id": string | null,"building_id": string,"closed_at": string | null,"closes_at": string,"created_at": string,"created_by": string | null,"description": string,"final_result": Json | null,"id": string,"kind": string,"majority": string,"majority_base": string,"majority_percent": number | null,"opened_at": string | null,"opens_at": string,"options": (string)[],"question": string,"results_visibility": string,"scope": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "announcement_id"?: string | null,"building_id"?: string,"closed_at"?: string | null,"closes_at": string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"final_result"?: Json | null,"id"?: string,"kind"?: string,"majority"?: string,"majority_base"?: string,"majority_percent"?: number | null,"opened_at"?: string | null,"opens_at"?: string,"options"?: (string)[],"question": string,"results_visibility"?: string,"scope"?: string,"status"?: string
                  }
                  Update: {
                    "announcement_id"?: string | null,"building_id"?: string,"closed_at"?: string | null,"closes_at"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"final_result"?: Json | null,"id"?: string,"kind"?: string,"majority"?: string,"majority_base"?: string,"majority_percent"?: number | null,"opened_at"?: string | null,"opens_at"?: string,"options"?: (string)[],"question"?: string,"results_visibility"?: string,"scope"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "polls_announcement_id_fkey"
      columns: ["announcement_id"]
isOneToOne: false
      referencedRelation: "announcements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "polls_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "polls_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "approved_at": string | null,"building_id": string,"created_at": string,"email": string | null,"full_name": string,"group_id": string | null,"is_super_admin": boolean,"resident_id": string | null,"role": string,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"building_id": string,"created_at"?: string,"email"?: string | null,"full_name"?: string,"group_id"?: string | null,"is_super_admin"?: boolean,"resident_id"?: string | null,"role"?: string,"status"?: string,"user_id": string
                  }
                  Update: {
                    "approved_at"?: string | null,"building_id"?: string,"created_at"?: string,"email"?: string | null,"full_name"?: string,"group_id"?: string | null,"is_super_admin"?: boolean,"resident_id"?: string | null,"role"?: string,"status"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "profiles_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "profiles_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "user_groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "profiles_resident_id_fkey"
      columns: ["resident_id"]
isOneToOne: false
      referencedRelation: "residents"
      referencedColumns: ["id"]
    }
                  ]
                },"project_events": {
                  Row: {
                    "actor": string | null,"created_at": string,"id": string,"project_id": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor"?: string | null,"created_at"?: string,"id"?: string,"project_id": string,"status": string
                  }
                  Update: {
                    "actor"?: string | null,"created_at"?: string,"id"?: string,"project_id"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_events_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    }
                  ]
                },"project_quotes": {
                  Row: {
                    "amount": number,"created_at": string,"created_by": string | null,"file_name": string | null,"file_path": string | null,"file_size": number | null,"id": string,"is_chosen": boolean,"notes": string,"project_id": string,"vendor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"created_by"?: string | null,"file_name"?: string | null,"file_path"?: string | null,"file_size"?: number | null,"id"?: string,"is_chosen"?: boolean,"notes"?: string,"project_id": string,"vendor": string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"created_by"?: string | null,"file_name"?: string | null,"file_path"?: string | null,"file_size"?: number | null,"id"?: string,"is_chosen"?: boolean,"notes"?: string,"project_id"?: string,"vendor"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_quotes_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "building_id": string,"created_at": string,"created_by": string | null,"decision_meeting_id": string | null,"decision_note": string,"description": string,"end_date": string | null,"estimated_cost": number | null,"final_cost": number | null,"id": string,"levy_label": string | null,"levy_month": string | null,"show_quotes": boolean,"start_date": string | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"created_by"?: string | null,"decision_meeting_id"?: string | null,"decision_note"?: string,"description"?: string,"end_date"?: string | null,"estimated_cost"?: number | null,"final_cost"?: number | null,"id"?: string,"levy_label"?: string | null,"levy_month"?: string | null,"show_quotes"?: boolean,"start_date"?: string | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"created_by"?: string | null,"decision_meeting_id"?: string | null,"decision_note"?: string,"description"?: string,"end_date"?: string | null,"estimated_cost"?: number | null,"final_cost"?: number | null,"id"?: string,"levy_label"?: string | null,"levy_month"?: string | null,"show_quotes"?: boolean,"start_date"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "projects_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "projects_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_decision_meeting_id_fkey"
      columns: ["decision_meeting_id"]
isOneToOne: false
      referencedRelation: "meetings"
      referencedColumns: ["id"]
    }
                  ]
                },"receipt_trash": {
                  Row: {
                    "path": string,"queued_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "path": string,"queued_at"?: string
                  }
                  Update: {
                    "path"?: string,"queued_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"residents": {
                  Row: {
                    "apartment_id": string,"building_id": string,"created_at": string,"email": string | null,"full_name": string,"id": string,"is_owner": boolean,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "apartment_id": string,"building_id"?: string,"created_at"?: string,"email"?: string | null,"full_name": string,"id"?: string,"is_owner"?: boolean,"phone"?: string | null
                  }
                  Update: {
                    "apartment_id"?: string,"building_id"?: string,"created_at"?: string,"email"?: string | null,"full_name"?: string,"id"?: string,"is_owner"?: boolean,"phone"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "residents_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartment_balances"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "residents_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "apartments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "residents_apartment_id_fkey"
      columns: ["apartment_id"]
isOneToOne: false
      referencedRelation: "monthly_fees"
      referencedColumns: ["apartment_id"]
    },{
      foreignKeyName: "residents_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "residents_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"supplier_contract_files": {
                  Row: {
                    "contract_id": string,"created_at": string,"file_name": string,"file_path": string,"id": string,"size_bytes": number
                  }
                  ComputedFields: never
                  Insert: {
                    "contract_id": string,"created_at"?: string,"file_name": string,"file_path": string,"id"?: string,"size_bytes": number
                  }
                  Update: {
                    "contract_id"?: string,"created_at"?: string,"file_name"?: string,"file_path"?: string,"id"?: string,"size_bytes"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "supplier_contract_files_contract_id_fkey"
      columns: ["contract_id"]
isOneToOne: false
      referencedRelation: "supplier_contracts"
      referencedColumns: ["id"]
    }
                  ]
                },"supplier_contracts": {
                  Row: {
                    "amount": number | null,"auto_renews": boolean,"created_at": string,"ends_on": string | null,"id": string,"notes": string,"period": string,"remind_days": number,"starts_on": string | null,"supplier_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"auto_renews"?: boolean,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"notes"?: string,"period"?: string,"remind_days"?: number,"starts_on"?: string | null,"supplier_id": string,"title": string
                  }
                  Update: {
                    "amount"?: number | null,"auto_renews"?: boolean,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"notes"?: string,"period"?: string,"remind_days"?: number,"starts_on"?: string | null,"supplier_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "supplier_contracts_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "suppliers"
      referencedColumns: ["id"]
    }
                  ]
                },"suppliers": {
                  Row: {
                    "building_id": string,"category": string,"contact_name": string,"created_at": string,"email": string,"expense_category_id": string | null,"id": string,"is_draft": boolean,"name": string,"notes": string,"phone": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"category"?: string,"contact_name"?: string,"created_at"?: string,"email"?: string,"expense_category_id"?: string | null,"id"?: string,"is_draft"?: boolean,"name": string,"notes"?: string,"phone"?: string
                  }
                  Update: {
                    "building_id"?: string,"category"?: string,"contact_name"?: string,"created_at"?: string,"email"?: string,"expense_category_id"?: string | null,"id"?: string,"is_draft"?: boolean,"name"?: string,"notes"?: string,"phone"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "suppliers_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "suppliers_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "suppliers_expense_category_id_fkey"
      columns: ["expense_category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"sync_runs": {
                  Row: {
                    "building_id": string,"counts": NonNullable<Json>,"created_at": string,"created_by": string | null,"created_by_name": string,"file_name": string,"id": string,"operations": NonNullable<Json>,"run_key": string,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"counts"?: NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"created_by_name"?: string,"file_name"?: string,"id"?: string,"operations"?: NonNullable<Json>,"run_key": string,"year": number
                  }
                  Update: {
                    "building_id"?: string,"counts"?: NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"created_by_name"?: string,"file_name"?: string,"id"?: string,"operations"?: NonNullable<Json>,"run_key"?: string,"year"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "sync_runs_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "sync_runs_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_admin_details": {
                  Row: {
                    "building_id": string,"cost": number | null,"supplier_id": string | null,"ticket_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"cost"?: number | null,"supplier_id"?: string | null,"ticket_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "building_id"?: string,"cost"?: number | null,"supplier_id"?: string | null,"ticket_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_admin_details_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ticket_admin_details_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_admin_details_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "suppliers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_admin_details_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: true
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_comments": {
                  Row: {
                    "author_id": string | null,"body": string,"building_id": string,"created_at": string,"event": string | null,"id": string,"ticket_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body": string,"building_id"?: string,"created_at"?: string,"event"?: string | null,"id"?: string,"ticket_id": string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"building_id"?: string,"created_at"?: string,"event"?: string | null,"id"?: string,"ticket_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_comments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ticket_comments_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_comments_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_file_trash": {
                  Row: {
                    "path": string,"queued_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "path": string,"queued_at"?: string
                  }
                  Update: {
                    "path"?: string,"queued_at"?: string
                  }
                  Relationships: []
                },"ticket_files": {
                  Row: {
                    "building_id": string,"created_at": string,"created_by": string | null,"file_name": string,"id": string,"path": string,"size_bytes": number,"ticket_id": string,"visible_to_residents": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"created_by"?: string | null,"file_name": string,"id"?: string,"path": string,"size_bytes": number,"ticket_id": string,"visible_to_residents"?: boolean
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"created_by"?: string | null,"file_name"?: string,"id"?: string,"path"?: string,"size_bytes"?: number,"ticket_id"?: string,"visible_to_residents"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_files_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ticket_files_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_files_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_photos": {
                  Row: {
                    "building_id": string,"created_at": string,"id": string,"path": string,"ticket_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"id"?: string,"path": string,"ticket_id": string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"id"?: string,"path"?: string,"ticket_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_photos_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "ticket_photos_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_photos_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_seen": {
                  Row: {
                    "seen_at": string,"ticket_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "seen_at"?: string,"ticket_id": string,"user_id": string
                  }
                  Update: {
                    "seen_at"?: string,"ticket_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_seen_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"tickets": {
                  Row: {
                    "building_id": string,"created_at": string,"description": string,"fix_details": string,"id": string,"last_activity_by": string | null,"last_activity_kind": string,"location": string,"opened_by": string | null,"status": string,"suggested_solution": string,"title": string,"updated_at": string,"vendor": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"description"?: string,"fix_details"?: string,"id"?: string,"last_activity_by"?: string | null,"last_activity_kind"?: string,"location"?: string,"opened_by"?: string | null,"status"?: string,"suggested_solution"?: string,"title": string,"updated_at"?: string,"vendor"?: string | null
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"description"?: string,"fix_details"?: string,"id"?: string,"last_activity_by"?: string | null,"last_activity_kind"?: string,"location"?: string,"opened_by"?: string | null,"status"?: string,"suggested_solution"?: string,"title"?: string,"updated_at"?: string,"vendor"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tickets_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "tickets_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                },"user_groups": {
                  Row: {
                    "building_id": string,"created_at": string,"description": string,"id": string,"is_default": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "building_id"?: string,"created_at"?: string,"description"?: string,"id"?: string,"is_default"?: boolean,"name": string
                  }
                  Update: {
                    "building_id"?: string,"created_at"?: string,"description"?: string,"id"?: string,"is_default"?: boolean,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_groups_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "building_cash"
      referencedColumns: ["building_id"]
    },{
      foreignKeyName: "user_groups_building_id_fkey"
      columns: ["building_id"]
isOneToOne: false
      referencedRelation: "buildings"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "apartment_balances": {
                  Row: {
                    "apartment_id": string,"balance": number | null,"charged": number | null,"current_fee": number | null,"current_fee_mode": string | null,"paid": number | null,"scheduled_charges": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"apartment_ledger": {
                  Row: {
                    "adjusted": number | null,"apartment_id": string | null,"charged": number | null,"month": string | null,"paid": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"building_cash": {
                  Row: {
                    "balance": number | null,"building_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "balance"?: never,"building_id"?: string | null
                         }
                        Update: {
                           "balance"?: never,"building_id"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"monthly_fees": {
                  Row: {
                    "amount": number | null,"apartment_id": string,"fee_mode": string | null,"month": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"receipt_trash_pending": {
                  Row: {
                    "path": string | null,"queued_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "path"?: string | null,"queued_at"?: string | null
                         }
                        Update: {
                           "path"?: string | null,"queued_at"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "add_addendum":
{ Args: { "p_body": string,"p_meeting": string }; Returns: string
                           },
"add_special_charge":
{ Args: { "p_amount": number,"p_apartment_id": string,"p_category_id"?: string,"p_date_mode"?: string,"p_expense"?: boolean,"p_label": string,"p_method"?: string,"p_month": string,"p_note"?: string,"p_paid"?: boolean }; Returns: Json
                           },
"admin_record_vote":
{ Args: { "p_apartment": string,"p_choice": number,"p_poll": string }; Returns: undefined
                           },
"apartment_fee_at":
{ Args: { "p_apartment_id": string,"p_month": string }; Returns: {
              "amount": number,"fee_mode": string
            }[]
                           },
"apartment_history":
{ Args: { "p_id": string }; Returns: Json
                           },
"apartment_lock":
{ Args: { "p_id": string }; Returns: {
              "archived_at": string | null,
"building_id": string,
"created_at": string,
"floor": number | null,
"id": string,
"is_committee": boolean,
"notes": string | null,
"number": number
            }
                          SetofOptions: {
        from: "*"
        to: "apartments"
        isOneToOne: true
        isSetofReturn: false
      } },
"apply_excel_sync":
{ Args: { "p_checks": Json,"p_file_name": string,"p_ops": Json,"p_run_key": string,"p_year": number }; Returns: Json
                           },
"apply_standing_orders":
{ Args: { "p_apartment_id"?: string }; Returns: number
                           },
"archive_apartment":
{ Args: { "p_id": string }; Returns: undefined
                           },
"auth_user_by_email":
{ Args: { "p_email": string }; Returns: {
              "invited_at": string,"last_sign_in_at": string,"user_id": string
            }[]
                           },
"budget_for_year":
{ Args: { "p_year": number }; Returns: {
              "amount": number,"category": string,"category_id": string,"sort_order": number,"source": string
            }[]
                           },
"budget_summary":
{ Args: { "p_year": number }; Returns: {
              "actual_expenses": number,"actual_income": number,"expected_balance": number,"expected_income": number,"projected_expenses": number
            }[]
                           },
"building_cash_balance":
{ Args: { "p_building_id": string }; Returns: number
                           },
"building_doc_readable":
{ Args: { "p_name": string }; Returns: boolean
                           },
"building_expense_report":
{ Args: { "p_year": number }; Returns: {
              "category": string,"category_id": string,"month": string,"sort_order": number,"total": number
            }[]
                           },
"building_fee_at":
{ Args: { "p_building_id": string,"p_month": string }; Returns: number
                           },
"can_manage_community_post":
{ Args: { "p_post_id": string }; Returns: boolean
                           },
"can_manage_ticket":
{ Args: { "p_ticket_id": string }; Returns: boolean
                           },
"can_read_apartment_ev":
{ Args: { "p_apartment_id": string }; Returns: boolean
                           },
"can_read_apartment_finance":
{ Args: { "p_apartment_id": string }; Returns: boolean
                           },
"cancel_postponement":
{ Args: { "p_meeting": string }; Returns: undefined
                           },
"cast_poll_vote":
{ Args: { "p_choice": number,"p_poll": string }; Returns: undefined
                           },
"choose_project_quote":
{ Args: { "p_meeting"?: string,"p_note"?: string,"p_project": string,"p_quote"?: string }; Returns: undefined
                           },
"claim_maintenance_reminders":
{ Args: { "p_rows": Json }; Returns: {
              "due_on": string,"id": string,"item_id": string,"item_kind": string,"offset_days": number,"recipient": string
            }[]
                           },
"close_meeting":
{ Args: { "p_closed_at"?: string,"p_meeting": string }; Returns: undefined
                           },
"close_poll":
{ Args: { "p_poll": string }; Returns: Json
                           },
"collection_summary":
{ Args: { "p_month": string }; Returns: {
              "amount_due_total": number,"apartments_paid_up": number,"apartments_total": number
            }[]
                           },
"committee_members":
{ Args: Record<PropertyKey, never>; Returns: {
              "full_name": string,"user_id": string
            }[]
                           },
"community_authors":
{ Args: { "ids": (string)[] }; Returns: {
              "apartment_number": number,"full_name": string,"user_id": string
            }[]
                           },
"community_check_quota":
{ Args: { "p_kind": string }; Returns: undefined
                           },
"community_moderate":
{ Args: { "p_action": string,"p_id": string,"p_kind": string,"p_reason"?: string }; Returns: undefined
                           },
"complete_debt_followup_task":
{ Args: { "p_id": string }; Returns: boolean
                           },
"create_building_document":
{ Args: { "p_category": string,"p_description"?: string,"p_document_date"?: string,"p_expires_on"?: string,"p_file_name": string,"p_file_path": string,"p_id": string,"p_size_bytes": number,"p_title": string,"p_visibility": string }; Returns: string
                           },
"cron_reminders_secret":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"current_month":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"debt_followup_candidates":
{ Args: { "p_building": string,"p_now"?: string }; Returns: {
              "apartment_id": string,"balance": number,"days_overdue": number,"oldest_month": string,"skip": string
            }[]
                           },
"debt_followup_cron":
{ Args: { "p_now"?: string }; Returns: number
                           },
"debt_followup_due_hour":
{ Args: { "p_now": string }; Returns: boolean
                           },
"debt_followup_run":
{ Args: { "p_building": string,"p_now"?: string }; Returns: Json
                           },
"debt_followup_sendable":
{ Args: { "p_building": string }; Returns: {
              "apartment_id": string,"balance": number,"days_overdue": number,"id": string,"step": number
            }[]
                           },
"debt_followup_step":
{ Args: { "days": number,"s": Omit<Database["public"]['Tables']["debt_followup_settings"]['Row'], Database["public"]['Tables']["debt_followup_settings"]['ComputedFields']> }; Returns: number
                           },
"debt_followup_step_due":
{ Args: { "days": number,"s": Omit<Database["public"]['Tables']["debt_followup_settings"]['Row'], Database["public"]['Tables']["debt_followup_settings"]['ComputedFields']>,"step": number }; Returns: boolean
                           },
"debt_followup_sweep":
{ Args: { "p_building": string,"p_now"?: string }; Returns: number
                           },
"debt_followups_ready":
{ Args: { "p_building": string,"p_claim"?: boolean }; Returns: {
              "apartment_id": string,"balance": number,"days_overdue": number,"id": string,"step": number
            }[]
                           },
"default_building_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"delete_apartment_cascade":
{ Args: { "p_confirm_number": number,"p_id": string }; Returns: Json
                           },
"delete_ev_rate":
{ Args: { "p_id": string }; Returns: number
                           },
"delete_ev_reading":
{ Args: { "p_reading_id": string }; Returns: undefined
                           },
"email_sent_today":
{ Args: { "p_building": string }; Returns: number
                           },
"ev_charge_reading":
{ Args: { "p_reading_id": string }; Returns: Json
                           },
"ev_covered":
{ Args: { "p": Json }; Returns: {
              "month": string,"number": number
            }[]
                           },
"ev_import_charger":
{ Args: { "b": string,"c": Json }; Returns: Json
                           },
"ev_import_payments":
{ Args: { "b": string,"p": Json }; Returns: number
                           },
"ev_import_rates":
{ Args: { "b": string,"p": Json }; Returns: undefined
                           },
"ev_is_month":
{ Args: { "j": Json }; Returns: boolean
                           },
"ev_is_number":
{ Args: { "hi": number,"j": Json,"lo": number }; Returns: boolean
                           },
"ev_lock_all":
{ Args: { "b": string }; Returns: undefined
                           },
"ev_recompute_from":
{ Args: { "b": string,"p_from": string }; Returns: number
                           },
"ev_recompute_next":
{ Args: { "p_charger_id": string,"p_month": string }; Returns: undefined
                           },
"ev_replace_main":
{ Args: { "b": string,"p": Json }; Returns: Json
                           },
"ev_validate":
{ Args: { "p": Json }; Returns: undefined
                           },
"expense_receipts_backfill":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"finish_debt_followups":
{ Args: { "p_building": string,"p_claimed": (string)[],"p_log": string,"p_sent": Json }; Returns: number
                           },
"has_permission":
{ Args: { "p_key": string }; Returns: boolean
                           },
"import_check":
{ Args: { "ok": boolean,"what": string }; Returns: undefined
                           },
"import_ev":
{ Args: { "payload": Json }; Returns: Json
                           },
"import_ev_paid":
{ Args: { "p_apartment": string,"p_note": string,"p_paid_on": string }; Returns: boolean
                           },
"import_exempt":
{ Args: { "b": string,"p": Json,"y0": string }; Returns: Json
                           },
"import_fees":
{ Args: { "b": string,"p": Json,"y0": string,"y1": string }; Returns: Json
                           },
"import_is_amount":
{ Args: { "j": Json }; Returns: boolean
                           },
"import_is_ev_charge":
{ Args: { "p_apartment": string,"p_kind": string,"p_label": string }; Returns: boolean
                           },
"import_is_int":
{ Args: { "hi": number,"j": Json,"lo": number }; Returns: boolean
                           },
"import_is_month":
{ Args: { "j": Json,"y": number }; Returns: boolean
                           },
"import_is_text":
{ Args: { "hi": number,"j": Json,"lo": number }; Returns: boolean
                           },
"import_money":
{ Args: { "b": string,"p": Json }; Returns: Json
                           },
"import_people":
{ Args: { "b": string,"p": Json }; Returns: Json
                           },
"import_replaced_kinds":
{ Args: { "p": Json }; Returns: (string)[]
                           },
"import_spending":
{ Args: { "b": string,"p": Json }; Returns: Json
                           },
"import_validate_exempt":
{ Args: { "p": Json }; Returns: undefined
                           },
"import_validate_keep":
{ Args: { "p": Json }; Returns: undefined
                           },
"import_validate_refs":
{ Args: { "p": Json }; Returns: undefined
                           },
"import_validate_rows":
{ Args: { "p": Json }; Returns: undefined
                           },
"import_validate_shape":
{ Args: { "p": Json }; Returns: undefined
                           },
"import_year":
{ Args: { "payload": Json }; Returns: Json
                           },
"invite_meeting":
{ Args: { "p_confirm_short_notice"?: boolean,"p_include_details"?: boolean,"p_meeting": string }; Returns: string
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_approved":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_building_doc_file_path":
{ Args: { "p_document": string,"p_name": string }; Returns: boolean
                           },
"is_building_doc_storage_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"is_payment_proof_file_path":
{ Args: { "p_name": string,"p_payment": string }; Returns: boolean
                           },
"is_payment_proof_storage_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"is_meeting_file_path":
{ Args: { "p_meeting": string,"p_name": string }; Returns: boolean
                           },
"is_meeting_storage_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"is_project_storage_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"is_receipt_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"is_supplier_file_path":
{ Args: { "p_folder": string,"p_name": string }; Returns: boolean
                           },
"is_supplier_storage_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"maintenance_reminders_cron":
{ Args: { "p_now"?: string }; Returns: number
                           },
"maintenance_reminders_due_hour":
{ Args: { "p_now": string }; Returns: boolean
                           },
"mark_task_done":
{ Args: { "p_category_id"?: string,"p_cost"?: number,"p_done_on": string,"p_note": string,"p_report_name"?: string,"p_report_path"?: string,"p_task_id": string }; Returns: string
                           },
"mark_tickets_seen":
{ Args: { "p_ids"?: (string)[] }; Returns: undefined
                           },
"meeting_agenda_titles":
{ Args: { "p_meeting": string }; Returns: {
              "id": string,"item_position": number,"title": string
            }[]
                           },
"meeting_announce":
{ Args: { "m": Omit<Database["public"]['Tables']["meetings"]['Row'], Database["public"]['Tables']["meetings"]['ComputedFields']>,"p_body": string,"p_pinned": boolean,"p_title": string }; Returns: string
                           },
"meeting_do_open":
{ Args: { "m": Omit<Database["public"]['Tables']["meetings"]['Row'], Database["public"]['Tables']["meetings"]['ComputedFields']>,"p_chair": string,"p_opened_at": string,"p_override": boolean,"p_quick": boolean,"p_secretary": string }; Returns: undefined
                           },
"meeting_file_status":
{ Args: { "p_name": string }; Returns: string
                           },
"meeting_invitation_body":
{ Args: { "p_details"?: boolean,"p_meeting": string }; Returns: string
                           },
"meeting_kind_label":
{ Args: { "p_kind": string }; Returns: string
                           },
"meeting_local":
{ Args: { "p_at": string,"p_format": string }; Returns: string
                           },
"meeting_lock":
{ Args: { "p_meeting": string }; Returns: {
              "building_id": string,
"chair_name": string,
"closed_at": string | null,
"created_at": string,
"created_by": string | null,
"id": string,
"invite_announcement_id": string | null,
"invited_at": string | null,
"kind": string,
"location": string,
"opened_at": string | null,
"opened_without_quorum": boolean,
"postponed_at": string | null,
"postponed_to": string | null,
"publish_announcement_id": string | null,
"published_at": string | null,
"quick_started": boolean,
"quorum_mode": string,
"quorum_note": string,
"quorum_value": number | null,
"reopened_from": string | null,
"scheduled_at": string,
"secretary_name": string,
"status": string,
"title": string,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "meetings"
        isOneToOne: true
        isSetofReturn: false
      } },
"meeting_quorum":
{ Args: { "p_meeting": string }; Returns: {
              "attending": number,"met": boolean,"required": number,"total": number
            }[]
                           },
"meeting_require":
{ Args: { "p_ok": boolean,"p_reason": string }; Returns: undefined
                           },
"my_apartment_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"my_permissions":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"my_ticket_activity":
{ Args: Record<PropertyKey, never>; Returns: {
              "activity_at": string,"activity_by": string,"activity_kind": string,"apartment_number": number,"opened_by": string,"status": string,"ticket_id": string,"title": string,"unseen": boolean
            }[]
                           },
"open_meeting":
{ Args: { "p_chair"?: string,"p_meeting": string,"p_opened_at"?: string,"p_override_quorum"?: boolean,"p_secretary"?: string }; Returns: undefined
                           },
"open_poll":
{ Args: { "p_poll": string }; Returns: string
                           },
"payment_proof_readable":
{ Args: { "p_name": string }; Returns: boolean
                           },
"poll_announcement_body":
{ Args: { "p_poll": string }; Returns: string
                           },
"poll_choice_count":
{ Args: { "p_kind": string,"p_options": (string)[] }; Returns: number
                           },
"poll_local":
{ Args: { "p_at": string }; Returns: string
                           },
"poll_options_ok":
{ Args: { "p_kind": string,"p_options": (string)[] }; Returns: boolean
                           },
"poll_outcome":
{ Args: { "p_base": string,"p_kind": string,"p_majority": string,"p_percent": number,"p_tally": Json }; Returns: Json
                           },
"poll_require":
{ Args: { "p_ok": boolean,"p_reason": string }; Returns: undefined
                           },
"poll_require_admin":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"poll_results":
{ Args: { "p_poll": string }; Returns: Json
                           },
"poll_tally":
{ Args: { "p_poll": string }; Returns: Json
                           },
"poll_write_vote":
{ Args: { "p_apartment": string,"p_by_admin": boolean,"p_choice": number,"p_poll": string }; Returns: undefined
                           },
"postpone_meeting":
{ Args: { "p_meeting": string }; Returns: string
                           },
"project_file_shown":
{ Args: { "p_name": string }; Returns: boolean
                           },
"project_levy_lines":
{ Args: { "p_building": string }; Returns: {
              "amount": number,"apartment_id": string,"month": string,"open": number,"project_id": string,"written_off": number
            }[]
                           },
"project_progress":
{ Args: Record<PropertyKey, never>; Returns: {
              "apartments_charged": number,"apartments_open": number,"counts_hidden": boolean,"expense_count": number,"levy_collected": number,"levy_due": number,"levy_total": number,"levy_written_off": number,"project_id": string,"spent": number
            }[]
                           },
"publish_meeting":
{ Args: { "p_meeting": string }; Returns: string
                           },
"queue_payment_proof":
{ Args: { "p_path": string }; Returns: undefined
                           },
"queue_receipt":
{ Args: { "p_path": string }; Returns: undefined
                           },
"queue_ticket_file":
{ Args: { "p_path": string }; Returns: undefined
                           },
"quick_start_meeting":
{ Args: { "p_chair": string,"p_meeting": string,"p_override_quorum"?: boolean,"p_secretary": string }; Returns: undefined
                           },
"receipt_mime_of":
{ Args: { "p_path": string }; Returns: string
                           },
"receipt_name_of":
{ Args: { "p_name": string,"p_path": string }; Returns: string
                           },
"record_ev_reading":
{ Args: { "p_charger_id": string,"p_month": string,"p_note"?: string,"p_read_on"?: string,"p_reading": number }; Returns: Json
                           },
"refresh_debt_followups":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"reopen_meeting":
{ Args: { "p_meeting": string }; Returns: undefined
                           },
"reserve_email_quota":
{ Args: { "p_apartment_ids"?: (string)[],"p_building": string,"p_cap": number,"p_count": number,"p_kind": string,"p_ref_id"?: string,"p_sent_by": string }; Returns: string
                           },
"resolve_debt_followup":
{ Args: { "p_id": string,"p_sent": boolean }; Returns: boolean
                           },
"restore_apartment":
{ Args: { "p_id": string }; Returns: undefined
                           },
"is_ticket_file_path":
{ Args: { "p_name": string }; Returns: boolean
                           },
"restore_fee_gap":
{ Args: { "p_apartment": string,"p_archived_at": string,"p_building": string }; Returns: undefined
                           },
"save_apartment":
{ Args: { "p_ev"?: boolean,"p_ev_initial"?: number,"p_fee"?: number,"p_floor"?: number,"p_id"?: string,"p_is_committee"?: boolean,"p_notes"?: string,"p_number"?: number,"p_payment_method"?: string,"p_standing_order_from"?: string }; Returns: string
                           },
"save_apartment_fee":
{ Args: { "p_committee": boolean,"p_fee": number,"p_id": string,"p_month": string,"p_was_committee": boolean }; Returns: boolean
                           },
"save_apartment_validate":
{ Args: { "p_ev_initial": number,"p_fee": number,"p_number": number,"p_payment_method": string,"p_standing_order_from": string }; Returns: undefined
                           },
"save_ev_rate":
{ Args: { "p_effective_from": string,"p_rate": number }; Returns: number
                           },
"save_poll":
{ Args: { "p_apartments"?: (string)[],"p_closes_at": string,"p_description": string,"p_kind": string,"p_majority": string,"p_majority_base": string,"p_majority_percent"?: number,"p_opens_at": string,"p_options": (string)[],"p_poll"?: string,"p_question": string,"p_results_visibility": string,"p_scope": string }; Returns: string
                           },
"save_ticket_details":
{ Args: { "p_cost"?: number,"p_description"?: string,"p_fix_details": string,"p_location"?: string,"p_suggested_solution": string,"p_supplier_id"?: string,"p_ticket_id": string,"p_title"?: string,"p_vendor": string }; Returns: undefined
                           },
"seed_common_suppliers":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"set_apartment_fee":
{ Args: { "p_amount"?: number,"p_apartment_id": string,"p_effective_from": string,"p_mode": string }; Returns: boolean
                           },
"set_budgets":
{ Args: { "p_lines": Json,"p_scope": string,"p_year": number }; Returns: number
                           },
"set_default_group":
{ Args: { "p_group_id": string }; Returns: undefined
                           },
"settle_debt":
{ Args: { "p_apartment_id": string,"p_date_mode"?: string,"p_method"?: string,"p_mode": string,"p_months": (string)[],"p_note"?: string }; Returns: Json
                           },
"settlement_plan":
{ Args: { "p_apartment_id": string,"p_months": (string)[] }; Returns: {
              "amount": number,"month": string
            }[]
                           },
"sign_meeting":
{ Args: { "p_image_path": string,"p_meeting": string,"p_method"?: string,"p_role": string,"p_signer_name": string }; Returns: string
                           },
"standing_order_due":
{ Args: { "p_apartment_id": string }; Returns: {
              "amount": number,"apartment_id": string,"building_id": string,"month": string
            }[]
                           },
"store_committee_message":
{ Args: { "p_apartment_number": number,"p_body": string,"p_building": string,"p_recipient": string,"p_sender": string,"p_sender_email": string,"p_sender_name": string,"p_subject": string }; Returns: string
                           },
"supplier_directory":
{ Args: Record<PropertyKey, never>; Returns: {
              "category": string,"contact_name": string,"email": string,"id": string,"name": string,"phone": string
            }[]
                           },
"ticket_file_readable":
{ Args: { "p_name": string }; Returns: boolean
                           },
"undo_settlement":
{ Args: { "p_settlement_id": string }; Returns: Json
                           },
"undo_special_charge":
{ Args: { "p_special_id": string }; Returns: Json
                           },
"update_meeting_invitation":
{ Args: { "p_include_details"?: boolean,"p_meeting": string }; Returns: string
                           },
"user_names":
{ Args: { "ids": (string)[] }; Returns: {
              "full_name": string,"user_id": string
            }[]
                           },
"user_sign_in_status":
{ Args: Record<PropertyKey, never>; Returns: {
              "invited_at": string,"last_sign_in_at": string,"user_id": string
            }[]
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
