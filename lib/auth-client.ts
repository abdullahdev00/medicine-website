'use client';

import { supabase } from './supabase-client';

export { supabase };

// Email validation regex - only Gmail and Outlook
export const ALLOWED_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@(gmail\.com|outlook\.com|hotmail\.com|live\.com)$/i;

export const validateEmail = (email: string): boolean => {
  return ALLOWED_EMAIL_REGEX.test(email);
};

// User roles enum
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  BUYER = 'buyer',
  PARTNER = 'partner'
}

// Client-side auth helper functions using native Supabase Auth
export const signUp = async (email: string, password: string, fullName: string) => {
  // Validate email domain
  if (!validateEmail(email)) {
    throw new Error('Only Gmail and Outlook emails are allowed');
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!data.user) {
      throw new Error('Registration failed');
    }

    // Sync profile to public.users table
    try {
      await fetch('/api/users/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: data.user.id,
          email: data.user.email,
          fullName,
        }),
      });
    } catch (syncError) {
      console.warn('Profile sync background notice:', syncError);
    }

    const requiresVerification = !data.session && !data.user.email_confirmed_at;

    return {
      user: data.user,
      session: data.session,
      requiresVerification,
      message: requiresVerification
        ? 'Verification code sent to your email'
        : 'Registration successful!',
    };
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};

// OTP Verification function
export const verifyOTP = async (email: string, otp: string) => {
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.toLowerCase().trim(),
    token: otp,
    type: 'signup'
  });

  if (error) throw error;

  // Sync user profile after successful verification
  if (data.user) {
    try {
      await fetch('/api/users/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
        }),
      });
    } catch (e) {
      console.warn('Sync post-verification notice:', e);
    }
  }

  return data;
};

// Resend OTP function
export const resendOTP = async (email: string) => {
  const { data, error } = await supabase.auth.resend({
    type: 'signup',
    email: email.toLowerCase().trim()
  });

  if (error) throw error;
  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.toLowerCase().trim(),
    password
  });

  if (error) throw error;

  // Sync user profile on sign-in
  if (data.user) {
    try {
      await fetch('/api/users/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
        }),
      });
    } catch (e) {
      console.warn('Sync on signin notice:', e);
    }
  }

  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};
