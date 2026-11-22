-- Migration 002: Add USN (University Seat Number) to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS usn VARCHAR(30) DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_profiles_usn ON public.profiles(usn);
