import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supbase';
import { makeRedirectUri } from 'expo-auth-session';

const redirectTo = makeRedirectUri({
  scheme: 'microfeed',
  path: 'auth/callback'
});

interface UserData {
  id: string;
  email: string;
  username: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export function useUser() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkStoredUser = useCallback(async () => {
    try {
      const storedUserData = await AsyncStorage.getItem('userData');
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error loading user from AsyncStorage:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshUserData = useCallback(async () => {
    await checkStoredUser();
  }, [checkStoredUser]);

  useEffect(() => {
    checkStoredUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const userData: UserData = {
            id: session.user.id,
            email: session.user.email || '',
            username: session.user.user_metadata?.username || '',
            accessToken: session.access_token || '',
            refreshToken: session.refresh_token || '',
            expiresAt: session.expires_at || 0,
          };
          
          try {
            await AsyncStorage.setItem('userData', JSON.stringify(userData));
            setUser(userData);
          } catch (error) {
            console.error("Error saving user to AsyncStorage:", error);
          }
        } else if (event === 'SIGNED_OUT') {
          try {
            await AsyncStorage.removeItem('userData');
            setUser(null);
          } catch (error) {
            console.error("Error clearing user from AsyncStorage:", error);
          }
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [checkStoredUser]);

  return { data: user, isLoading, refreshUserData };
}

export function useMagicLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['auth', 'magicLink'],
    mutationFn: async (email: string) => {
      const { data, error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
          shouldCreateUser: false,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'user'] });
    },
  });
}

export function useSignUp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['auth', 'signUp'],
    mutationFn: async (email: string) => {
      const { data, error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
          shouldCreateUser: true,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'user'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      try {
        await AsyncStorage.removeItem('userData');
      } catch (storageError) {
        console.error("Error clearing AsyncStorage:", storageError);
      }
      
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'user'] });
    },
  });
}

export { redirectTo };


