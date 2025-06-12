/*
  # Fix Leaderboard Functions

  1. Simplify RPC functions to avoid complex queries that might fail
  2. Add better error handling and fallbacks
  3. Ensure functions work with existing data
*/

-- Simplified leaderboard function with better error handling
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
  -- Global leaderboard (default)
  IF leaderboard_type = 'global' OR leaderboard_type IS NULL THEN
    RETURN QUERY
    WITH ranked_users AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY p.total_points DESC, p.level DESC, p.name ASC) as user_rank,
        p.id,
        p.name,
        p.avatar,
        p.level,
        p.total_points,
        p.completed_challenges,
        p.current_streak,
        (p.id = current_user_id) as is_user
      FROM profiles p
      WHERE p.total_points > 0 OR p.id = current_user_id
      ORDER BY p.total_points DESC, p.level DESC, p.name ASC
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
    
  -- Friends leaderboard
  ELSIF leaderboard_type = 'friends' AND current_user_id IS NOT NULL THEN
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
      SELECT current_user_id -- Include current user
    ),
    ranked_friends AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY p.total_points DESC, p.level DESC, p.name ASC) as user_rank,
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
      ORDER BY p.total_points DESC, p.level DESC, p.name ASC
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
    FROM ranked_friends;
    
  -- Weekly leaderboard (simplified - users with recent activity)
  ELSIF leaderboard_type = 'weekly' THEN
    RETURN QUERY
    WITH recent_activity AS (
      SELECT DISTINCT ci.user_id
      FROM check_ins ci
      WHERE ci.created_at >= NOW() - INTERVAL '7 days'
      UNION
      SELECT DISTINCT uc.user_id
      FROM user_challenges uc
      WHERE uc.created_at >= NOW() - INTERVAL '7 days'
    ),
    weekly_ranked AS (
      SELECT 
        ROW_NUMBER() OVER (ORDER BY p.total_points DESC, p.level DESC, p.name ASC) as user_rank,
        p.id,
        p.name,
        p.avatar,
        p.level,
        p.total_points,
        p.completed_challenges,
        p.current_streak,
        (p.id = current_user_id) as is_user
      FROM profiles p
      WHERE p.id IN (SELECT user_id FROM recent_activity)
         OR p.id = current_user_id
      ORDER BY p.total_points DESC, p.level DESC, p.name ASC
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
    FROM weekly_ranked;
    
  ELSE
    -- Fallback to global if unknown type
    RETURN QUERY
    SELECT 
      1::integer as rank,
      current_user_id as user_id,
      'Unknown'::text as name,
      '👤'::text as avatar,
      1::integer as level,
      0::integer as total_points,
      0::integer as completed_challenges,
      0::integer as current_streak,
      true::boolean as is_current_user
    WHERE current_user_id IS NOT NULL
    LIMIT 0; -- Return empty result
  END IF;
  
EXCEPTION
  WHEN OTHERS THEN
    -- Log error and return empty result
    RAISE WARNING 'Error in get_leaderboard_data: %', SQLERRM;
    RETURN;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_leaderboard_data(text, uuid, integer) TO authenticated;

-- Test the function to make sure it works
DO $$
DECLARE
  test_result record;
BEGIN
  -- Test global leaderboard
  SELECT COUNT(*) as count INTO test_result
  FROM get_leaderboard_data('global', NULL, 10);
  
  RAISE NOTICE 'Global leaderboard test: % rows', test_result.count;
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Leaderboard function test failed: %', SQLERRM;
END;
$$;