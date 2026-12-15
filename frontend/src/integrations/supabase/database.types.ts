export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type ProfileRecord = { id: string; full_name: string; created_at: string; updated_at: string }
export type PersonRecord = { id: string; user_id: string; full_name: string; relationship: string; description: string; profile_image_path: string | null; created_at: string; updated_at: string }
export type ConversationRecord = { id: string; user_id: string; person_id: string; summary: string; conversation_date: string; location_name: string | null; created_at: string; updated_at: string }
export type ReminderRecord = { id: string; user_id: string; person_id: string | null; title: string; description: string; kind: 'family' | 'health' | 'birthday' | 'other'; reminder_date: string; reminder_time: string | null; is_completed: boolean; created_at: string; updated_at: string }
export type ConsentRecord = { id: string; user_id: string; person_id: string; consent_type: 'enrollment' | 'profile_image' | 'conversation_storage' | 'identification'; consent_status: 'granted' | 'denied' | 'withdrawn'; recorded_at: string; withdrawn_at: string | null; notes: string | null }
export type FaceReferenceRecord = { person_id: string; user_id: string; embedding: number[]; model_version: string; created_at: string; updated_at: string }

export interface Database {
  public: {
    Tables: {
      profiles: { Row: ProfileRecord; Insert: Pick<ProfileRecord, 'id'> & Partial<Pick<ProfileRecord, 'full_name'>>; Update: Partial<Pick<ProfileRecord, 'full_name'>>; Relationships: [] }
      people: { Row: PersonRecord; Insert: Pick<PersonRecord, 'full_name'> & Partial<Pick<PersonRecord, 'relationship' | 'description' | 'profile_image_path' | 'user_id'>>; Update: Partial<Pick<PersonRecord, 'full_name' | 'relationship' | 'description' | 'profile_image_path'>>; Relationships: [] }
      conversations: { Row: ConversationRecord; Insert: Pick<ConversationRecord, 'person_id' | 'summary'> & Partial<Pick<ConversationRecord, 'user_id' | 'conversation_date' | 'location_name'>>; Update: Partial<Pick<ConversationRecord, 'person_id' | 'summary' | 'conversation_date' | 'location_name'>>; Relationships: [] }
      reminders: { Row: ReminderRecord; Insert: Pick<ReminderRecord, 'title' | 'reminder_date'> & Partial<Pick<ReminderRecord, 'user_id' | 'person_id' | 'description' | 'kind' | 'reminder_time' | 'is_completed'>>; Update: Partial<Pick<ReminderRecord, 'title' | 'reminder_date' | 'person_id' | 'description' | 'kind' | 'reminder_time' | 'is_completed'>>; Relationships: [] }
      consent_records: { Row: ConsentRecord; Insert: Pick<ConsentRecord, 'person_id' | 'consent_type' | 'consent_status'> & Partial<Pick<ConsentRecord, 'user_id' | 'withdrawn_at' | 'notes'>>; Update: Partial<Pick<ConsentRecord, 'consent_status' | 'withdrawn_at' | 'notes'>>; Relationships: [] }
      face_references: { Row: FaceReferenceRecord; Insert: Pick<FaceReferenceRecord, 'person_id' | 'embedding'> & Partial<Pick<FaceReferenceRecord, 'user_id' | 'model_version'>>; Update: Partial<Pick<FaceReferenceRecord, 'embedding' | 'model_version'>>; Relationships: [] }
    }
    Views: Record<string, never>; Functions: Record<string, never>; Enums: Record<string, never>; CompositeTypes: Record<string, never>
  }
}
