export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type ProfileRecord = { id: string; full_name: string; created_at: string; updated_at: string }
export type PersonRecord = { id: string; user_id: string; full_name: string; relationship: string; description: string; profile_image_path: string | null; created_at: string; updated_at: string }
export type ConversationStatus = 'pending' | 'listening' | 'processing' | 'completed' | 'failed' | 'cancelled'
export type ConversationRecord = { id: string; user_id: string; person_id: string | null; summary: string | null; conversation_date: string; location_name: string | null; started_at: string; ended_at: string | null; duration_seconds: number; processing_status: ConversationStatus; analysis_started_at: string | null; summary_status: 'ai_generated' | 'reviewed'; consent_acknowledged_at: string | null; topics: string[]; important_events: Json; relationships_mentioned: string[]; people_mentioned: string[]; places_mentioned: string[]; dates_and_approximate_dates: string[]; uncertainties: string[]; potential_contradictions: string[]; created_at: string; updated_at: string }
export type MemoryRecord = { id: string; user_id: string; description: string; people_mentioned: string[]; event_date: string | null; date_context: string | null; place: string | null; confidence: number; evidence_type: 'explicit' | 'inferred' | 'uncertain'; verification_status: 'pending' | 'confirmed'; source_conversation_id: string; confirmed_at: string | null; created_at: string; updated_at: string }
export type ReminderRecord = { id: string; user_id: string; person_id: string | null; title: string; description: string; kind: 'family' | 'health' | 'birthday' | 'other'; reminder_date: string; reminder_time: string | null; is_completed: boolean; created_at: string; updated_at: string }
export type ConsentRecord = { id: string; user_id: string; person_id: string; consent_type: 'enrollment' | 'profile_image' | 'conversation_storage' | 'identification'; consent_status: 'granted' | 'denied' | 'withdrawn'; recorded_at: string; withdrawn_at: string | null; notes: string | null }
export type FaceReferenceRecord = { person_id: string; user_id: string; embedding: number[]; model_version: string; created_at: string; updated_at: string }

export interface Database {
  public: {
    Tables: {
      profiles: { Row: ProfileRecord; Insert: Pick<ProfileRecord, 'id'> & Partial<Pick<ProfileRecord, 'full_name'>>; Update: Partial<Pick<ProfileRecord, 'full_name'>>; Relationships: [] }
      people: { Row: PersonRecord; Insert: Pick<PersonRecord, 'full_name'> & Partial<Pick<PersonRecord, 'relationship' | 'description' | 'profile_image_path' | 'user_id'>>; Update: Partial<Pick<PersonRecord, 'full_name' | 'relationship' | 'description' | 'profile_image_path'>>; Relationships: [] }
      conversations: { Row: ConversationRecord; Insert: Partial<Omit<ConversationRecord, 'id' | 'created_at' | 'updated_at'>> & Pick<ConversationRecord, 'conversation_date'>; Update: Partial<Omit<ConversationRecord, 'id' | 'user_id' | 'created_at'>>; Relationships: [] }
      memories: { Row: MemoryRecord; Insert: Partial<Pick<MemoryRecord, 'user_id' | 'people_mentioned' | 'event_date' | 'date_context' | 'place' | 'verification_status' | 'confirmed_at'>> & Pick<MemoryRecord, 'description' | 'confidence' | 'evidence_type' | 'source_conversation_id'>; Update: Partial<Pick<MemoryRecord, 'description' | 'people_mentioned' | 'event_date' | 'date_context' | 'place' | 'confidence' | 'evidence_type' | 'verification_status' | 'confirmed_at'>>; Relationships: [] }
      reminders: { Row: ReminderRecord; Insert: Pick<ReminderRecord, 'title' | 'reminder_date'> & Partial<Pick<ReminderRecord, 'user_id' | 'person_id' | 'description' | 'kind' | 'reminder_time' | 'is_completed'>>; Update: Partial<Pick<ReminderRecord, 'title' | 'reminder_date' | 'person_id' | 'description' | 'kind' | 'reminder_time' | 'is_completed'>>; Relationships: [] }
      consent_records: { Row: ConsentRecord; Insert: Pick<ConsentRecord, 'person_id' | 'consent_type' | 'consent_status'> & Partial<Pick<ConsentRecord, 'user_id' | 'withdrawn_at' | 'notes'>>; Update: Partial<Pick<ConsentRecord, 'consent_status' | 'withdrawn_at' | 'notes'>>; Relationships: [] }
      face_references: { Row: FaceReferenceRecord; Insert: Pick<FaceReferenceRecord, 'person_id' | 'embedding'> & Partial<Pick<FaceReferenceRecord, 'user_id' | 'model_version'>>; Update: Partial<Pick<FaceReferenceRecord, 'embedding' | 'model_version'>>; Relationships: [] }
    }
    Views: Record<string, never>; Functions: { persist_conversation_analysis: { Args: { p_conversation_id: string; p_summary: string; p_analysis: Json; p_memories: Json }; Returns: undefined } }; Enums: Record<string, never>; CompositeTypes: Record<string, never>
  }
}
