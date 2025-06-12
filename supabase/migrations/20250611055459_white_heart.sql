/*
  # Fix user signup trigger

  1. Database Functions
    - Create or replace `handle_new_user()` function to automatically create profile when user signs up
    - This function will be triggered on INSERT to auth.users table

  2. Triggers
    - Create trigger on auth.users table to call handle_new_user function
    - Ensures every new user gets a profile record automatically

  3. Security
    - Function runs with security definer privileges to bypass RLS during profile creation
*/

-- Create or replace the handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY definer SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar, level, total_points, completed_challenges, current_streak, longest_streak)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'User'),
    '👤',
    1,
    0,
    0,
    0,
    0
  );
  RETURN new;
END;
$$;

-- Create the trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();