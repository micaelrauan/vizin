export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      condominiums: {
        Row: {
          id: string;
          name: string;
          slug: string;
          address: string | null;
          phone: string | null;
          email: string | null;
          admin_name: string | null;
          admin_email: string | null;
          admin_phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          address?: string | null;
          phone?: string | null;
          email?: string | null;
          admin_name?: string | null;
          admin_email?: string | null;
          admin_phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          address?: string | null;
          phone?: string | null;
          email?: string | null;
          admin_name?: string | null;
          admin_email?: string | null;
          admin_phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          condominium_id: string | null;
          name: string;
          short_name: string | null;
          email: string;
          cpf: string | null;
          phone: string | null;
          block: string | null;
          apartment: string | null;
          role: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id?: string | null;
          name: string;
          short_name?: string | null;
          email: string;
          cpf?: string | null;
          phone?: string | null;
          block?: string | null;
          apartment?: string | null;
          role?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string | null;
          name?: string;
          short_name?: string | null;
          email?: string;
          cpf?: string | null;
          phone?: string | null;
          block?: string | null;
          apartment?: string | null;
          role?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      spaces: {
        Row: {
          id: string;
          condominium_id: string;
          name: string;
          capacity: string;
          rules: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          name: string;
          capacity: string;
          rules?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          name?: string;
          capacity?: string;
          rules?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reservations: {
        Row: {
          id: string;
          condominium_id: string;
          space_id: string;
          resident_id: string;
          year: number;
          month: number;
          day: number;
          shift: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          space_id: string;
          resident_id: string;
          year: number;
          month: number;
          day: number;
          shift: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          space_id?: string;
          resident_id?: string;
          year?: number;
          month?: number;
          day?: number;
          shift?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notices: {
        Row: {
          id: string;
          condominium_id: string;
          author_id: string;
          title: string;
          category: string;
          summary: string;
          full_text: string;
          important: boolean;
          published_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          author_id: string;
          title: string;
          category: string;
          summary: string;
          full_text: string;
          important?: boolean;
          published_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          author_id?: string;
          title?: string;
          category?: string;
          summary?: string;
          full_text?: string;
          important?: boolean;
          published_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notice_reads: {
        Row: {
          id: string;
          notice_id: string;
          profile_id: string;
          read_at: string;
        };
        Insert: {
          id?: string;
          notice_id: string;
          profile_id: string;
          read_at?: string;
        };
        Update: {
          id?: string;
          notice_id?: string;
          profile_id?: string;
          read_at?: string;
        };
        Relationships: [];
      };
      visitors: {
        Row: {
          id: string;
          condominium_id: string;
          resident_id: string | null;
          name: string;
          document: string;
          visit_date: string;
          expected_time: string;
          display_date: string | null;
          status: string;
          access_code: string;
          type: string;
          apartment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          resident_id?: string | null;
          name: string;
          document: string;
          visit_date: string;
          expected_time: string;
          display_date?: string | null;
          status?: string;
          access_code?: string;
          type?: string;
          apartment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          resident_id?: string | null;
          name?: string;
          document?: string;
          visit_date?: string;
          expected_time?: string;
          display_date?: string | null;
          status?: string;
          access_code?: string;
          type?: string;
          apartment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      occurrences: {
        Row: {
          id: string;
          condominium_id: string;
          resident_id: string;
          code: string;
          title: string;
          category: string;
          description: string;
          status: string;
          admin_note: string | null;
          images: string[] | null;
          updated_by: string | null;
          updated_at_label: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          resident_id: string;
          code?: string;
          title: string;
          category: string;
          description: string;
          status?: string;
          admin_note?: string | null;
          images?: string[] | null;
          updated_by?: string | null;
          updated_at_label?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          resident_id?: string;
          code?: string;
          title?: string;
          category?: string;
          description?: string;
          status?: string;
          admin_note?: string | null;
          images?: string[] | null;
          updated_by?: string | null;
          updated_at_label?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      packages: {
        Row: {
          id: string;
          condominium_id: string;
          resident_id: string | null;
          title: string;
          carrier: string;
          recipient: string;
          apartment: string;
          status: string;
          pickup_code: string;
          arrival_label: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          resident_id?: string | null;
          title: string;
          carrier: string;
          recipient: string;
          apartment: string;
          status?: string;
          pickup_code?: string;
          arrival_label?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          resident_id?: string | null;
          title?: string;
          carrier?: string;
          recipient?: string;
          apartment?: string;
          status?: string;
          pickup_code?: string;
          arrival_label?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: {
          id: string;
          condominium_id: string;
          profile_id: string;
          month_label: string;
          amount: number;
          status: string;
          due_date_label: string;
          paid_date_label: string | null;
          barcode: string | null;
          pix_code: string | null;
          payment_confirmed_at: string | null;
          payment_method: string | null;
          payment_reference: string | null;
          confirmed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          condominium_id: string;
          profile_id: string;
          month_label: string;
          amount: number;
          status?: string;
          due_date_label: string;
          paid_date_label?: string | null;
          barcode?: string | null;
          pix_code?: string | null;
          payment_confirmed_at?: string | null;
          payment_method?: string | null;
          payment_reference?: string | null;
          confirmed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string;
          profile_id?: string;
          month_label?: string;
          amount?: number;
          status?: string;
          due_date_label?: string;
          paid_date_label?: string | null;
          barcode?: string | null;
          pix_code?: string | null;
          payment_confirmed_at?: string | null;
          payment_method?: string | null;
          payment_reference?: string | null;
          confirmed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notification_prefs: {
        Row: {
          id: string;
          profile_id: string;
          avisos_urgentes: boolean;
          chegada_encomendas: boolean;
          lembrete_reservas: boolean;
          vencimento_boletos: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          avisos_urgentes?: boolean;
          chegada_encomendas?: boolean;
          lembrete_reservas?: boolean;
          vencimento_boletos?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          avisos_urgentes?: boolean;
          chegada_encomendas?: boolean;
          lembrete_reservas?: boolean;
          vencimento_boletos?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      privacy_prefs: {
        Row: {
          id: string;
          profile_id: string;
          mostrar_no_diretorio: boolean;
          autorizacao_rapida_portaria: boolean;
          receber_resumo_mensal: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          mostrar_no_diretorio?: boolean;
          autorizacao_rapida_portaria?: boolean;
          receber_resumo_mensal?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          mostrar_no_diretorio?: boolean;
          autorizacao_rapida_portaria?: boolean;
          receber_resumo_mensal?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          id: string;
          condominium_id: string | null;
          profile_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          details: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          condominium_id?: string | null;
          profile_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          details?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          condominium_id?: string | null;
          profile_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          details?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_auth_profile_condominium_id: {
        Args: {};
        Returns: string;
      };
      get_auth_profile_role: {
        Args: {};
        Returns: string;
      };
      handle_new_user: {
        Args: {
          id: string;
          email: string;
          raw_user_meta_data: Json;
        };
        Returns: undefined;
      };
      is_auth_portaria: {
        Args: {};
        Returns: boolean;
      };
      is_auth_sindico: {
        Args: {};
        Returns: boolean;
      };
      update_updated_at_column: {
        Args: {};
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
