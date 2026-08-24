/**
 * Supabase Database types reconstructed from the iOS implementation plan.
 * Replace with generated types from the qalam web repo when it is available.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      videos: {
        Row: {
          id: string;
          user_id: string;
          yt_id: string;
          title: string;
          channel: string | null;
          thumbnail_url: string | null;
          duration_seconds: number | null;
          progress_percent: number | null;
          last_position_ms: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          yt_id: string;
          title: string;
          channel?: string | null;
          thumbnail_url?: string | null;
          duration_seconds?: number | null;
          progress_percent?: number | null;
          last_position_ms?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          yt_id?: string;
          title?: string;
          channel?: string | null;
          thumbnail_url?: string | null;
          duration_seconds?: number | null;
          progress_percent?: number | null;
          last_position_ms?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      lines: {
        Row: {
          id: string;
          video_id: string;
          start_ms: number;
          end_ms: number | null;
          text: string;
          translation: string | null;
          idx: number;
        };
        Insert: {
          id?: string;
          video_id: string;
          start_ms: number;
          end_ms?: number | null;
          text: string;
          translation?: string | null;
          idx?: number;
        };
        Update: {
          id?: string;
          video_id?: string;
          start_ms?: number;
          end_ms?: number | null;
          text?: string;
          translation?: string | null;
          idx?: number;
        };
        Relationships: [];
      };
      cards: {
        Row: {
          id: string;
          user_id: string;
          video_id: string | null;
          line_id: string | null;
          token: string;
          sentence: string | null;
          meaning: string | null;
          root: string | null;
          lemma: string | null;
          pronunciation: string | null;
          pattern: string | null;
          grammar: string | null;
          context: string | null;
          analysis: Json | null;
          ease: number;
          interval_days: number;
          due_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          video_id?: string | null;
          line_id?: string | null;
          token: string;
          sentence?: string | null;
          meaning?: string | null;
          root?: string | null;
          lemma?: string | null;
          pronunciation?: string | null;
          pattern?: string | null;
          grammar?: string | null;
          context?: string | null;
          analysis?: Json | null;
          ease?: number;
          interval_days?: number;
          due_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          video_id?: string | null;
          line_id?: string | null;
          token?: string;
          sentence?: string | null;
          meaning?: string | null;
          root?: string | null;
          lemma?: string | null;
          pronunciation?: string | null;
          pattern?: string | null;
          grammar?: string | null;
          context?: string | null;
          analysis?: Json | null;
          ease?: number;
          interval_days?: number;
          due_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          user_id: string | null;
          card_id: string;
          rating: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          card_id: string;
          rating: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          card_id?: string;
          rating?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: string;
          status: string;
          current_period_end: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan?: string;
          status?: string;
          current_period_end?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan?: string;
          status?: string;
          current_period_end?: string | null;
          created_at?: string;
        };
        Relationships: [];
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

export type Video = Database['public']['Tables']['videos']['Row'];
export type Line = Database['public']['Tables']['lines']['Row'];
export type Card = Database['public']['Tables']['cards']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];

export interface WordAnalysis {
  root?: string;
  lemma?: string;
  pronunciation?: string;
  pattern?: string;
  meaning?: string;
  grammar?: string;
  context?: string;
  translation?: string;
}

export interface CaptionLine {
  text: string;
  translation?: string | null;
  start_ms: number;
  end_ms?: number | null;
  idx: number;
}
