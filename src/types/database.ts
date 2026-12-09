export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type RecordValue = Json | string | number | boolean | null

export type Database = {
  public: {
    Tables: Record<string, { Row: Record<string, RecordValue>; Insert: Record<string, RecordValue>; Update: Record<string, RecordValue>; Relationships: [] }>
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
