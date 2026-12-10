export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      experiments: {
        Row: {
          created_at: string;
          id: string;
          options: string[];
          predict_question: string | null;
          question: string;
          reveal_body: string;
          reveal_title: string;
          reveal_value: number | null;
          slug: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          options: string[];
          predict_question?: string | null;
          question: string;
          reveal_body: string;
          reveal_title: string;
          reveal_value?: number | null;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          options?: string[];
          predict_question?: string | null;
          question?: string;
          reveal_body?: string;
          reveal_title?: string;
          reveal_value?: number | null;
          slug?: string;
        };
        Relationships: [];
      };
      global_votes: {
        Row: {
          created_at: string;
          experiment_id: string;
          first_option: number;
          guess: number | null;
          reason: string | null;
          second_option: number | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          experiment_id: string;
          first_option: number;
          guess?: number | null;
          reason?: string | null;
          second_option?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          experiment_id?: string;
          first_option?: number;
          guess?: number | null;
          reason?: string | null;
          second_option?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "global_votes_experiment_id_fkey";
            columns: ["experiment_id"];
            isOneToOne: false;
            referencedRelation: "experiments";
            referencedColumns: ["id"];
          },
        ];
      };
      participants: {
        Row: {
          created_at: string;
          id: string;
          room_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          room_id: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participants_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
        ];
      };
      predictions: {
        Row: {
          created_at: string;
          guess: number;
          id: string;
          room_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          guess: number;
          id?: string;
          room_id: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          guess?: number;
          id?: string;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "predictions_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
        ];
      };
      responses: {
        Row: {
          created_at: string;
          id: string;
          option: number;
          room_id: string;
          round: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          option: number;
          room_id: string;
          round: number;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          option?: number;
          room_id?: string;
          round?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "responses_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
        ];
      };
      rooms: {
        Row: {
          code: string;
          created_at: string;
          experiment_id: string;
          host_id: string;
          id: string;
          phase_started_at: string;
          status: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          experiment_id: string;
          host_id?: string;
          id?: string;
          phase_started_at?: string;
          status?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          experiment_id?: string;
          host_id?: string;
          id?: string;
          phase_started_at?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rooms_experiment_id_fkey";
            columns: ["experiment_id"];
            isOneToOne: false;
            referencedRelation: "experiments";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database["public"];

export type Tables<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Update"];
