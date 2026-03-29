import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';
import { Profile } from '../types';
import { TURF_CONFIG } from '../turfConfig';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ role: 'user' | 'admin' } | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DUMMY_USER_ID = '00000000-0000-0000-0000-000000000001';
const DUMMY_ADMIN_ID = '00000000-0000-0000-0000-000000000002';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for dummy session
    const savedUser = localStorage.getItem('dummy_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchProfile(parsedUser.id, parsedUser.email === 'admin' ? 'admin' : 'user');
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (userId: string, role: 'user' | 'admin') => {
    try {
      // For dummy auth, we'll try to get the profile from Supabase, 
      // but we'll fallback to a local object if RLS blocks us
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        // If profile doesn't exist or RLS blocks, use dummy profile
        setProfile({
          id: userId,
          role: role,
          full_name: role === 'admin' ? 'Admin User' : 'Regular User',
          phone: '1234567890'
        });
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Get current admin credentials from settings
    let adminUser = TURF_CONFIG.turf.adminUsername || 'admin';
    let adminPass = TURF_CONFIG.turf.adminPassword || 'admin';

    try {
      const { data: settings } = await supabase.from('settings').select('admin_username, admin_password').single();
      if (settings?.admin_username) adminUser = settings.admin_username;
      if (settings?.admin_password) adminPass = settings.admin_password;
    } catch (err) {
      console.log('Using default config credentials');
    }

    if (email === adminUser && password === adminPass) {
      const adminSession = { id: DUMMY_ADMIN_ID, email: adminUser };
      setUser(adminSession);
      localStorage.setItem('dummy_user', JSON.stringify(adminSession));
      await fetchProfile(DUMMY_ADMIN_ID, 'admin');
      return { role: 'admin' };
    } else if (email === 'user' && password === 'user') {
      const regularUser = { id: DUMMY_USER_ID, email: 'user' };
      setUser(regularUser);
      localStorage.setItem('dummy_user', JSON.stringify(regularUser));
      await fetchProfile(DUMMY_USER_ID, 'user');
      return { role: 'user' };
    } else {
      setLoading(false);
      throw new Error('Invalid email or password');
    }
  };

  const signOut = async () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('dummy_user');
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut }}>
      {children}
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
