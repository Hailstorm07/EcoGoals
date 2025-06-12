import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState, LoginCredentials, RegisterCredentials } from '../types';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          if (mounted) {
            setAuthState({
              isAuthenticated: false,
              user: null,
              isLoading: false,
              error: null,
            });
          }
          return;
        }

        if (session?.user && mounted) {
          await loadUserProfile(session.user);
        } else if (mounted) {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: null,
          });
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('Auth state change:', event, session?.user?.id);

      try {
        if (event === 'SIGNED_OUT' || !session?.user) {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: null,
          });
        } else if (session?.user) {
          await loadUserProfile(session.user);
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
          error: null,
        });
      }
    });

    // Listen for user stats updates
    const handleUserStatsUpdate = () => {
      if (authState.isAuthenticated && authState.user) {
        refreshUserProfile();
      }
    };

    window.addEventListener('userStatsUpdated', handleUserStatsUpdate);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('userStatsUpdated', handleUserStatsUpdate);
    };
  }, []);

  const loadUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      // Create a basic user object first to avoid getting stuck
      const basicUser: User = {
        id: supabaseUser.id,
        name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
        email: supabaseUser.email || '',
        avatar: '👤',
        level: 1,
        totalPoints: 0,
        completedChallenges: 0,
        currentStreak: 0,
        longestStreak: 0,
        badges: [],
        friends: [],
      };

      // Set authenticated state immediately with basic user
      setAuthState({
        isAuthenticated: true,
        user: basicUser,
        isLoading: false,
        error: null,
      });

      // Then try to load the full profile in the background
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', supabaseUser.id)
          .single();

        if (profile) {
          // Update with full profile data
          const fullUser: User = {
            id: profile.id,
            name: profile.name,
            email: supabaseUser.email || '',
            avatar: profile.avatar,
            level: profile.level,
            totalPoints: profile.total_points,
            completedChallenges: profile.completed_challenges,
            currentStreak: profile.current_streak,
            longestStreak: profile.longest_streak,
            badges: [],
            friends: [],
          };

          setAuthState({
            isAuthenticated: true,
            user: fullUser,
            isLoading: false,
            error: null,
          });
        }
      } catch (profileError) {
        console.error('Profile loading error (non-critical):', profileError);
        // Keep the basic user if profile loading fails
      }

    } catch (error) {
      console.error('Error loading user profile:', error);
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: 'Failed to load user profile',
      });
    }
  };

  const refreshUserProfile = async () => {
    try {
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (supabaseUser) {
        await loadUserProfile(supabaseUser);
      }
    } catch (error) {
      console.error('Error refreshing user profile:', error);
    }
  };

  const login = async (credentials: LoginCredentials): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) throw error;

      if (data.user) {
        await loadUserProfile(data.user);
      }
    } catch (error) {
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
      });
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      if (credentials.password !== credentials.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (credentials.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            name: credentials.name,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        await loadUserProfile(data.user);
      }
    } catch (error) {
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Registration failed',
      });
    }
  };

  const logout = async (): Promise<void> => {
    console.log('Starting logout process...');
    
    try {
      // First, clear the local state immediately
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: null,
      });

      // Then attempt to sign out from Supabase
      const { error } = await supabase.auth.signOut({
        scope: 'global' // This ensures all sessions are cleared
      });

      if (error) {
        console.error('Supabase signOut error:', error);
      }

      // Clear any local storage items that might be related to auth
      try {
        localStorage.removeItem('supabase.auth.token');
        sessionStorage.clear();
      } catch (storageError) {
        console.error('Storage clear error:', storageError);
      }

      console.log('Logout completed successfully');
      
    } catch (error) {
      console.error('Logout error:', error);
      // Even if there's an error, we've already cleared the local state
      // so the user will appear logged out
    }
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    refreshUser: refreshUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};