/*
  # Add handle_new_user function and trigger

  1. New Functions
    - `handle_new_user()` - Automatically creates a profile entry when a new user signs up
    - `update_updated_at_column()` - Updates the updated_at timestamp on profile changes

  2. New Triggers
    - Trigger on auth.users table to call handle_new_user() after insert
    - Trigger on profiles table to update updated_at column

  3. Security
    - Ensures new users automatically get a profile entry
    - Maintains data consistency between auth.users and profiles tables

  This migration fixes the "Database error saving new user" issue by ensuring
  the database can properly handle new user registrations.
*/

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar, level, total_points, completed_challenges, current_streak, longest_streak)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    '👤',
    1,
    0,
    0,
    0,
    0
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically create profile for new users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Ensure the update trigger exists on profiles table
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();