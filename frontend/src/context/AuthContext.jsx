import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. If Supabase is live, listen for real auth events
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          fetchProfile(session.user.id);
        } else {
          setLoading(false);
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser(session.user);
          fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
          setLoading(false);
        }
      });

      return () => subscription.unsubscribe();
    } else {
      // 2. Dev mode fallback: load cached user from localStorage
      const cached = localStorage.getItem('campusly_mock_user');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setUser(parsed.user);
          setProfile(parsed.profile);
        } catch (e) {
          console.error(e);
        }
      }
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (err) {
      console.warn('Profile fetch notice:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Student Registration (Accepts ANY student email + USN)
  const register = async ({ email, usn, password, fullName, username, department, semester }) => {
    const cleanUsn = (usn || '').trim().toUpperCase();

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName,
            username: username.toLowerCase(),
            usn: cleanUsn,
            department,
            semester: parseInt(semester, 10),
            role: 'student',
            is_verified: true,
          },
        },
      });
      if (error) throw error;
      return data;
    } else {
      // Local session
      const mockId = 'usr_' + Date.now();
      const mockProfile = {
        id: mockId,
        email: email.trim().toLowerCase(),
        usn: cleanUsn,
        full_name: fullName,
        username: username.toLowerCase(),
        department,
        semester: parseInt(semester, 10),
        role: 'student',
        is_verified: true,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        created_at: new Date().toISOString(),
      };
      const mockUser = { id: mockId, email: email.trim().toLowerCase() };
      setUser(mockUser);
      setProfile(mockProfile);
      localStorage.setItem('campusly_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
      localStorage.setItem('campusly_token', 'dev_token_' + mockId);
      return { user: mockUser, profile: mockProfile };
    }
  };

  // Student Login
  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw error;
      if (data.session?.access_token) {
        localStorage.setItem('campusly_token', data.session.access_token);
      }
      return data;
    } else {
      // Dev mode login
      const mockProfile = {
        id: 'usr_campus_lead',
        email: cleanEmail,
        usn: '02JST22CS045',
        full_name: 'Campus Student',
        username: cleanEmail.split('@')[0] || 'student',
        department: 'Computer Science',
        semester: 6,
        role: cleanEmail.startsWith('admin') ? 'admin' : 'student',
        is_verified: true,
        bio: 'CS student • Hackathon lead 💻',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
        followers_count: 142,
        following_count: 98,
      };
      const mockUser = { id: 'usr_campus_lead', email: cleanEmail };
      setUser(mockUser);
      setProfile(mockProfile);
      localStorage.setItem('campusly_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
      localStorage.setItem('campusly_token', 'dev_token_campus_lead');
      return { user: mockUser, profile: mockProfile };
    }
  };

  // Logout
  const logout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('campusly_mock_user');
    localStorage.removeItem('campusly_token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
