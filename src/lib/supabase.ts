import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    url: !!supabaseUrl,
    key: !!supabaseAnonKey
  });
  throw new Error('Missing Supabase environment variables');
}

// Log the URL for debugging (without the key for security)
console.log('Connecting to Supabase:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'X-Client-Info': 'supabase-js-web'
    }
  }
});

// Test the connection
supabase.from('profiles').select('count', { count: 'exact', head: true })
  .then(({ error }) => {
    if (error) {
      console.error('Supabase connection test failed:', error);
    } else {
      console.log('Supabase connection successful');
    }
  })
  .catch((err) => {
    console.error('Supabase connection error:', err);
  });

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          avatar: string;
          level: number;
          total_points: number;
          completed_challenges: number;
          current_streak: number;
          longest_streak: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          avatar?: string;
          level?: number;
          total_points?: number;
          completed_challenges?: number;
          current_streak?: number;
          longest_streak?: number;
        };
        Update: {
          name?: string;
          avatar?: string;
          level?: number;
          total_points?: number;
          completed_challenges?: number;
          current_streak?: number;
          longest_streak?: number;
        };
      };
      challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: 'waste' | 'energy' | 'transport' | 'food' | 'water' | 'general';
          difficulty: 'easy' | 'medium' | 'hard';
          duration: number;
          points: number;
          participants: number;
          trending: boolean;
          tags: string[];
          rules: string[];
          tips: string[];
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          title: string;
          description: string;
          category: 'waste' | 'energy' | 'transport' | 'food' | 'water' | 'general';
          difficulty: 'easy' | 'medium' | 'hard';
          duration?: number;
          points?: number;
          participants?: number;
          trending?: boolean;
          tags?: string[];
          rules?: string[];
          tips?: string[];
          created_by?: string;
        };
        Update: {
          title?: string;
          description?: string;
          category?: 'waste' | 'energy' | 'transport' | 'food' | 'water' | 'general';
          difficulty?: 'easy' | 'medium' | 'hard';
          duration?: number;
          points?: number;
          participants?: number;
          trending?: boolean;
          tags?: string[];
          rules?: string[];
          tips?: string[];
        };
      };
      user_challenges: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          start_date: string;
          current_day: number;
          completed: boolean;
          points_earned: number;
          created_at: string;
        };
        Insert: {
          user_id: string;
          challenge_id: string;
          start_date?: string;
          current_day?: number;
          completed?: boolean;
          points_earned?: number;
        };
        Update: {
          current_day?: number;
          completed?: boolean;
          points_earned?: number;
        };
      };
      check_ins: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          user_challenge_id: string;
          date: string;
          completed: boolean;
          note: string;
          photo_url: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          challenge_id: string;
          user_challenge_id: string;
          date?: string;
          completed?: boolean;
          note?: string;
          photo_url?: string;
        };
        Update: {
          completed?: boolean;
          note?: string;
          photo_url?: string;
        };
      };
      badges: {
        Row: {
          id: string;
          name: string;
          description: string;
          icon: string;
          criteria: any;
          created_at: string;
        };
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          unlocked_at: string;
        };
        Insert: {
          user_id: string;
          badge_id: string;
        };
      };
      friendships: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          status: 'pending' | 'accepted' | 'blocked';
          created_at: string;
          accepted_at: string | null;
        };
        Insert: {
          user_id: string;
          friend_id: string;
          status?: 'pending' | 'accepted' | 'blocked';
        };
        Update: {
          status?: 'pending' | 'accepted' | 'blocked';
          accepted_at?: string;
        };
      };
      friend_requests: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          message: string;
          status: 'pending' | 'accepted' | 'rejected';
          created_at: string;
          responded_at: string | null;
        };
        Insert: {
          sender_id: string;
          receiver_id: string;
          message?: string;
          status?: 'pending' | 'accepted' | 'rejected';
        };
        Update: {
          status?: 'pending' | 'accepted' | 'rejected';
          responded_at?: string;
        };
      };
    };
    Functions: {
      get_mutual_friends_count: {
        Args: {
          user1_id: string;
          user2_id: string;
        };
        Returns: number;
      };
      get_potential_friends: {
        Args: {
          current_user_id: string;
          limit_count?: number;
        };
        Returns: {
          id: string;
          name: string;
          avatar: string;
          level: number;
          total_points: number;
          completed_challenges: number;
          mutual_friends_count: number;
          common_interests: string[];
        }[];
      };
      accept_friend_request: {
        Args: {
          request_id: string;
        };
        Returns: boolean;
      };
    };
  };
}