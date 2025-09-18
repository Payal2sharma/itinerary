import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, AuthError, Session, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  userProfile: { username: string } | null;
  loading: boolean;
  error: string | null;
  needsUsernameSetup: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, username: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  updateUsername: (username: string) => Promise<{ error: string | null }>;
  completeUsernameSetup: () => void;
}

interface ProfileData {
  username: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<{ username: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsUsernameSetup, setNeedsUsernameSetup] = useState(false);

  // Fetch user profile data
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', userId)
        .single();

      if (error) {
        // If no profile exists, mark that user needs to set up username
        if (error.code === 'PGRST116') {
          setUserProfile(null);
          setNeedsUsernameSetup(true);
          return;
        }
        
        setError(error.message);
        return;
      }

      setUserProfile(data);
      // Check if the username looks like a default one and suggest setup
      if (data.username.startsWith('user_') || data.username.includes('_')) {
        setNeedsUsernameSetup(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error fetching profile');
    }
  };

  useEffect(() => {
    let mounted = true;
    
    const initialize = async () => {
      try {
        if (!supabase.auth) {
          throw new Error('Supabase client is not properly configured. Please check your environment variables.');
        }

        // Check active session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          throw sessionError;
        }
        
        if (mounted) {
          setUser(session?.user ?? null);
          if (session?.user) {
            await fetchUserProfile(session.user.id);
          }
          setLoading(false);
        }

        // Set up auth state change listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event: AuthChangeEvent, session: Session | null) => {
            if (mounted) {
              setUser(session?.user ?? null);
              if (session?.user) {
                await fetchUserProfile(session.user.id);
              } else {
                setUserProfile(null);
              }
            }
          }
        );

        return () => {
          mounted = false;
          subscription.unsubscribe();
        };
      } catch (err) {
        if (mounted) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to initialize auth';
          setError(errorMessage);
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error };
    } catch (err) {
      return { error: err as AuthError };
    }
  };

  const signUp = async (email: string, password: string, username: string = '') => {
    try {
      const { error: signUpError, data } = await supabase.auth.signUp({ 
        email, 
        password 
      });

      if (signUpError) {
        return { error: signUpError };
      }

      if (data.user) {
        // Only create profile if username is provided, otherwise let the user set it later
        if (username.trim()) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert([{ 
              id: data.user.id,
              username,
              created_at: new Date().toISOString()
            }]);

          if (profileError) {
            return { error: new Error(`Failed to create user profile: ${profileError.message}`) as AuthError };
          }
        } else {
          // Mark that user needs to set username
          setNeedsUsernameSetup(true);
        }
      }

      return { error: null };
    } catch (err) {
      if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
        return { error: new Error('Network error: Unable to connect to authentication service. Please check your internet connection and try again.') as AuthError };
      }
      return { error: err as AuthError };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      
      if (error) {
        return { error };
      }
      
      return { error };
    } catch (err) {
      return { error: err as AuthError };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUserProfile(null);
    } catch (err) {
      throw err;
    }
  };

  const updateUsername = async (username: string) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({ 
          id: user.id,
          username,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (error) return { error: error.message };

      setUserProfile({ username });
      setNeedsUsernameSetup(false);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to update username' };
    }
  };

  const completeUsernameSetup = () => {
    setNeedsUsernameSetup(false);
  };

  const value = {
    user,
    userProfile,
    loading,
    error,
    needsUsernameSetup,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    updateUsername,
    completeUsernameSetup
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 