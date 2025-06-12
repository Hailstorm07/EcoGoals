/*
  # Fix Production Issues

  1. New Functions
    - `get_leaderboard_data` - Get dynamic leaderboard data
    - `get_user_badges` - Get user's earned badges
    - `calculate_co2_saved` - Calculate CO2 savings from challenges
    - `get_activity_feed` - Get real activity feed data
    - `get_friends_with_challenges` - Optimized friends loading

  2. New Tables
    - Add missing columns to profiles table
    - Add activity_feed table for social features

  3. Badge System
    - Automatic badge awarding system
    - Badge criteria evaluation
*/

-- Add missing columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN bio text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'location'
  ) THEN
    ALTER TABLE profiles ADD COLUMN location text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'co2_saved'
  ) THEN
    ALTER TABLE profiles ADD COLUMN co2_saved numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'challenges_created'
  ) THEN
    ALTER TABLE profiles ADD COLUMN challenges_created integer DEFAULT 0;
  END IF;
END $$;

-- Create activity feed table
CREATE TABLE IF NOT EXISTS activity_feed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action_type text NOT NULL CHECK (action_type IN ('completed', 'check-in', 'created', 'joined', 'badge_earned')),
  challenge_id uuid REFERENCES challenges(id) ON DELETE CASCADE,
  badge_id uuid REFERENCES badges(id) ON DELETE CASCADE,
  content text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on activity feed
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;

-- Activity feed policies
CREATE POLICY "Users can view activity from friends and themselves"
  ON activity_feed
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    user_id IN (
      SELECT CASE 
        WHEN f.user_id = auth.uid() THEN f.friend_id 
        ELSE f.user_id 
      END
      FROM friendships f
      WHERE (f.user_id = auth.uid() OR f.friend_id = auth.uid())
        AND f.status = 'accepted'
    )
  );

CREATE POLICY "Users can insert own activity"
  ON activity_feed
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Function to get leaderboard data
CREATE OR REPLACE FUNCTION get_leaderboard_data(
  leaderboard_type text DEFAULT 'global',
  current_user_id uuid DEFAULT NULL,
  limit_count integer DEFAULT 50
)
RETURNS TABLE (
  rank integer,
  user_id uuid,
  name text,
  avatar text,
  level integer,
  total_points integer,
  completed_challenges integer,
  current_streak integer,
  is_current_user boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF leaderboard_type = 'friends' AND current_user_id IS NOT NULL THEN
    RETURN QUERY
    WITH friend_ids AS (
      SELECT CASE 
        WHEN f.user_id = current_user_id THEN f.friend_id 
        ELSE f.user_id 
      END as friend_id
      FROM friendships f
      WHERE (f.user_id = current_user_id OR f.friend_id = current_user_id)
        AND f.status = 'accepted'
      UNION
      SELECT current_user_id
    ),
    ranked_users AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY p.total_points DESC, p.level DESC) as user_rank,
        p.id,
        p.name,
        p.avatar,
        p.level,
        p.total_points,
        p.completed_challenges,
        p.current_streak,
        (p.id = current_user_id) as is_user
      FROM profiles p
      INNER JOIN friend_ids fi ON p.id = fi.friend_id
      ORDER BY p.total_points DESC, p.level DESC
      LIMIT limit_count
    )
    SELECT 
      user_rank::integer,
      id,
      name,
      avatar,
      level,
      total_points,
      completed_challenges,
      current_streak,
      is_user
    FROM ranked_users;
  ELSIF leaderboard_type = 'weekly' THEN
    RETURN QUERY
    WITH weekly_points AS (
      SELECT 
        uc.user_id,
        SUM(ci.completed::integer * (c.points / c.duration)) as week_points
      FROM check_ins ci
      JOIN user_challenges uc ON ci.user_challenge_id = uc.id
      JOIN challenges c ON uc.challenge_id = c.id
      WHERE ci.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY uc.user_id
    ),
    ranked_weekly AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY wp.week_points DESC) as user_rank,
        p.id,
        p.name,
        p.avatar,
        p.level,
        COALESCE(wp.week_points, 0)::integer as total_points,
        p.completed_challenges,
        p.current_streak,
        (p.id = current_user_id) as is_user
      FROM profiles p
      LEFT JOIN weekly_points wp ON p.id = wp.user_id
      WHERE wp.week_points > 0 OR p.id = current_user_id
      ORDER BY wp.week_points DESC NULLS LAST
      LIMIT limit_count
    )
    SELECT 
      user_rank::integer,
      id,
      name,
      avatar,
      level,
      total_points,
      completed_challenges,
      current_streak,
      is_user
    FROM ranked_weekly;
  ELSE
    -- Global leaderboard
    RETURN QUERY
    WITH ranked_users AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY p.total_points DESC, p.level DESC) as user_rank,
        p.id,
        p.name,
        p.avatar,
        p.level,
        p.total_points,
        p.completed_challenges,
        p.current_streak,
        (p.id = current_user_id) as is_user
      FROM profiles p
      ORDER BY p.total_points DESC, p.level DESC
      LIMIT limit_count
    )
    SELECT 
      user_rank::integer,
      id,
      name,
      avatar,
      level,
      total_points,
      completed_challenges,
      current_streak,
      is_user
    FROM ranked_users;
  END IF;
END;
$$;

-- Function to get user badges
CREATE OR REPLACE FUNCTION get_user_badges(target_user_id uuid)
RETURNS TABLE (
  badge_id uuid,
  name text,
  description text,
  icon text,
  unlocked_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id,
    b.name,
    b.description,
    b.icon,
    ub.unlocked_at
  FROM user_badges ub
  JOIN badges b ON ub.badge_id = b.id
  WHERE ub.user_id = target_user_id
  ORDER BY ub.unlocked_at DESC;
END;
$$;

-- Function to calculate CO2 saved
CREATE OR REPLACE FUNCTION calculate_co2_saved(target_user_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  co2_total numeric := 0;
BEGIN
  -- Calculate CO2 saved based on completed challenges
  -- These are rough estimates for demonstration
  SELECT COALESCE(SUM(
    CASE c.category
      WHEN 'transport' THEN c.duration * 2.5  -- kg CO2 per day
      WHEN 'energy' THEN c.duration * 1.8
      WHEN 'food' THEN c.duration * 1.2
      WHEN 'waste' THEN c.duration * 0.8
      WHEN 'water' THEN c.duration * 0.3
      ELSE c.duration * 0.5
    END
  ), 0) INTO co2_total
  FROM user_challenges uc
  JOIN challenges c ON uc.challenge_id = c.id
  WHERE uc.user_id = target_user_id AND uc.completed = true;
  
  RETURN co2_total;
END;
$$;

-- Function to get activity feed
CREATE OR REPLACE FUNCTION get_activity_feed(
  current_user_id uuid,
  limit_count integer DEFAULT 20
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  user_name text,
  user_avatar text,
  user_level integer,
  action_type text,
  challenge_title text,
  badge_name text,
  content text,
  metadata jsonb,
  created_at timestamptz,
  likes_count integer,
  comments_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    af.id,
    af.user_id,
    p.name,
    p.avatar,
    p.level,
    af.action_type,
    c.title,
    b.name,
    af.content,
    af.metadata,
    af.created_at,
    0 as likes_count,  -- Placeholder for future likes feature
    0 as comments_count -- Placeholder for future comments feature
  FROM activity_feed af
  JOIN profiles p ON af.user_id = p.id
  LEFT JOIN challenges c ON af.challenge_id = c.id
  LEFT JOIN badges b ON af.badge_id = b.id
  WHERE af.user_id = current_user_id OR af.user_id IN (
    SELECT CASE 
      WHEN f.user_id = current_user_id THEN f.friend_id 
      ELSE f.user_id 
    END
    FROM friendships f
    WHERE (f.user_id = current_user_id OR f.friend_id = current_user_id)
      AND f.status = 'accepted'
  )
  ORDER BY af.created_at DESC
  LIMIT limit_count;
END;
$$;

-- Optimized function to get friends with their current challenges
CREATE OR REPLACE FUNCTION get_friends_with_challenges(current_user_id uuid)
RETURNS TABLE (
  friend_id uuid,
  name text,
  avatar text,
  level integer,
  total_points integer,
  current_challenge_title text,
  is_online boolean,
  friendship_date timestamptz,
  mutual_friends_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.avatar,
    p.level,
    p.total_points,
    current_challenge.title,
    (RANDOM() > 0.5) as is_online, -- Mock for now
    f.accepted_at,
    get_mutual_friends_count(current_user_id, p.id)
  FROM friendships f
  JOIN profiles p ON (
    CASE 
      WHEN f.user_id = current_user_id THEN p.id = f.friend_id
      ELSE p.id = f.user_id
    END
  )
  LEFT JOIN LATERAL (
    SELECT c.title
    FROM user_challenges uc
    JOIN challenges c ON uc.challenge_id = c.id
    WHERE uc.user_id = p.id AND uc.completed = false
    ORDER BY uc.created_at DESC
    LIMIT 1
  ) current_challenge ON true
  WHERE (f.user_id = current_user_id OR f.friend_id = current_user_id)
    AND f.status = 'accepted'
    AND p.id != current_user_id;
END;
$$;

-- Function to check and award badges
CREATE OR REPLACE FUNCTION check_and_award_badges(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_stats record;
  badge_record record;
BEGIN
  -- Get user stats
  SELECT 
    total_points,
    completed_challenges,
    current_streak,
    longest_streak,
    challenges_created
  INTO user_stats
  FROM profiles
  WHERE id = target_user_id;

  -- Check each badge criteria
  FOR badge_record IN 
    SELECT id, name, criteria 
    FROM badges 
    WHERE id NOT IN (
      SELECT badge_id FROM user_badges WHERE user_id = target_user_id
    )
  LOOP
    -- First Steps badge
    IF badge_record.name = 'First Steps' AND user_stats.completed_challenges >= 1 THEN
      INSERT INTO user_badges (user_id, badge_id) VALUES (target_user_id, badge_record.id);
      INSERT INTO activity_feed (user_id, action_type, badge_id, content)
      VALUES (target_user_id, 'badge_earned', badge_record.id, 'Earned the First Steps badge!');
    END IF;

    -- Week Warrior badge
    IF badge_record.name = 'Week Warrior' AND user_stats.current_streak >= 7 THEN
      INSERT INTO user_badges (user_id, badge_id) VALUES (target_user_id, badge_record.id);
      INSERT INTO activity_feed (user_id, action_type, badge_id, content)
      VALUES (target_user_id, 'badge_earned', badge_record.id, 'Earned the Week Warrior badge!');
    END IF;

    -- Green Pioneer badge
    IF badge_record.name = 'Green Pioneer' AND user_stats.challenges_created >= 1 THEN
      INSERT INTO user_badges (user_id, badge_id) VALUES (target_user_id, badge_record.id);
      INSERT INTO activity_feed (user_id, action_type, badge_id, content)
      VALUES (target_user_id, 'badge_earned', badge_record.id, 'Earned the Green Pioneer badge!');
    END IF;
  END LOOP;
END;
$$;

-- Function to update user stats and check badges
CREATE OR REPLACE FUNCTION update_user_stats_and_badges(
  target_user_id uuid,
  points_to_add integer,
  challenge_completed boolean DEFAULT false,
  challenge_created boolean DEFAULT false
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_stats record;
  new_level integer;
BEGIN
  -- Get current stats
  SELECT 
    total_points,
    completed_challenges,
    current_streak,
    longest_streak,
    level,
    challenges_created
  INTO current_stats
  FROM profiles
  WHERE id = target_user_id;

  -- Calculate new values
  new_level := FLOOR((current_stats.total_points + points_to_add) / 500) + 1;

  -- Update profile
  UPDATE profiles
  SET 
    total_points = current_stats.total_points + points_to_add,
    completed_challenges = current_stats.completed_challenges + (CASE WHEN challenge_completed THEN 1 ELSE 0 END),
    current_streak = current_stats.current_streak + 1,
    longest_streak = GREATEST(current_stats.longest_streak, current_stats.current_streak + 1),
    level = new_level,
    challenges_created = current_stats.challenges_created + (CASE WHEN challenge_created THEN 1 ELSE 0 END),
    co2_saved = calculate_co2_saved(target_user_id),
    updated_at = now()
  WHERE id = target_user_id;

  -- Check and award badges
  PERFORM check_and_award_badges(target_user_id);
END;
$$;

-- Trigger to create activity feed entries for check-ins
CREATE OR REPLACE FUNCTION create_checkin_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO activity_feed (user_id, action_type, challenge_id, content)
  SELECT 
    NEW.user_id,
    'check-in',
    NEW.challenge_id,
    'Checked in to ' || c.title || CASE WHEN NEW.note != '' THEN ': ' || NEW.note ELSE '' END
  FROM challenges c
  WHERE c.id = NEW.challenge_id;
  
  RETURN NEW;
END;
$$;

-- Trigger to create activity feed entries for completed challenges
CREATE OR REPLACE FUNCTION create_completion_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.completed = true AND OLD.completed = false THEN
    INSERT INTO activity_feed (user_id, action_type, challenge_id, content)
    SELECT 
      NEW.user_id,
      'completed',
      NEW.challenge_id,
      'Completed the ' || c.title || ' challenge!'
    FROM challenges c
    WHERE c.id = NEW.challenge_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to create activity feed entries for joining challenges
CREATE OR REPLACE FUNCTION create_join_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO activity_feed (user_id, action_type, challenge_id, content)
  SELECT 
    NEW.user_id,
    'joined',
    NEW.challenge_id,
    'Joined the ' || c.title || ' challenge'
  FROM challenges c
  WHERE c.id = NEW.challenge_id;
  
  RETURN NEW;
END;
$$;

-- Create triggers
DROP TRIGGER IF EXISTS on_check_in_created ON check_ins;
CREATE TRIGGER on_check_in_created
  AFTER INSERT ON check_ins
  FOR EACH ROW EXECUTE FUNCTION create_checkin_activity();

DROP TRIGGER IF EXISTS on_challenge_completed ON user_challenges;
CREATE TRIGGER on_challenge_completed
  AFTER UPDATE ON user_challenges
  FOR EACH ROW EXECUTE FUNCTION create_completion_activity();

DROP TRIGGER IF EXISTS on_challenge_joined ON user_challenges;
CREATE TRIGGER on_challenge_joined
  AFTER INSERT ON user_challenges
  FOR EACH ROW EXECUTE FUNCTION create_join_activity();

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_activity_feed_user_id ON activity_feed(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_feed_created_at ON activity_feed(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_total_points ON profiles(total_points DESC);
CREATE INDEX IF NOT EXISTS idx_user_challenges_completed ON user_challenges(completed, user_id);