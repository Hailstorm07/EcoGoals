/*
  # Friends System Implementation

  1. New Tables
    - `friendships`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `friend_id` (uuid, references profiles)
      - `status` (enum: pending, accepted, blocked)
      - `created_at` (timestamp)
      - `accepted_at` (timestamp, nullable)
    
    - `friend_requests`
      - `id` (uuid, primary key)
      - `sender_id` (uuid, references profiles)
      - `receiver_id` (uuid, references profiles)
      - `message` (text, nullable)
      - `status` (enum: pending, accepted, rejected)
      - `created_at` (timestamp)
      - `responded_at` (timestamp, nullable)

  2. Security
    - Enable RLS on both tables
    - Add policies for users to manage their own friendships and requests

  3. Functions
    - Function to get mutual friends count
    - Function to get potential friends with common interests
*/

-- Create enum types
CREATE TYPE friendship_status AS ENUM ('pending', 'accepted', 'blocked');
CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'rejected');

-- Create friendships table
CREATE TABLE IF NOT EXISTS friendships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  friend_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status friendship_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  UNIQUE(user_id, friend_id),
  CHECK (user_id != friend_id)
);

-- Create friend_requests table
CREATE TABLE IF NOT EXISTS friend_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message text DEFAULT '',
  status request_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  responded_at timestamptz,
  UNIQUE(sender_id, receiver_id),
  CHECK (sender_id != receiver_id)
);

-- Enable RLS
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;

-- Friendships policies
CREATE POLICY "Users can view their own friendships"
  ON friendships
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR friend_id = auth.uid());

CREATE POLICY "Users can create friendships"
  ON friendships
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR friend_id = auth.uid());

CREATE POLICY "Users can update their own friendships"
  ON friendships
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR friend_id = auth.uid());

CREATE POLICY "Users can delete their own friendships"
  ON friendships
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() OR friend_id = auth.uid());

-- Friend requests policies
CREATE POLICY "Users can view requests they sent or received"
  ON friend_requests
  FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send friend requests"
  ON friend_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Users can update requests they received"
  ON friend_requests
  FOR UPDATE
  TO authenticated
  USING (receiver_id = auth.uid());

CREATE POLICY "Users can delete requests they sent"
  ON friend_requests
  FOR DELETE
  TO authenticated
  USING (sender_id = auth.uid());

-- Function to get mutual friends count
CREATE OR REPLACE FUNCTION get_mutual_friends_count(user1_id uuid, user2_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  mutual_count integer;
BEGIN
  SELECT COUNT(*)::integer INTO mutual_count
  FROM (
    -- Friends of user1
    SELECT CASE 
      WHEN f1.user_id = user1_id THEN f1.friend_id 
      ELSE f1.user_id 
    END as friend_id
    FROM friendships f1
    WHERE (f1.user_id = user1_id OR f1.friend_id = user1_id)
      AND f1.status = 'accepted'
  ) user1_friends
  INNER JOIN (
    -- Friends of user2
    SELECT CASE 
      WHEN f2.user_id = user2_id THEN f2.friend_id 
      ELSE f2.user_id 
    END as friend_id
    FROM friendships f2
    WHERE (f2.user_id = user2_id OR f2.friend_id = user2_id)
      AND f2.status = 'accepted'
  ) user2_friends ON user1_friends.friend_id = user2_friends.friend_id;
  
  RETURN COALESCE(mutual_count, 0);
END;
$$;

-- Function to get potential friends
CREATE OR REPLACE FUNCTION get_potential_friends(current_user_id uuid, limit_count integer DEFAULT 20)
RETURNS TABLE (
  id uuid,
  name text,
  avatar text,
  level integer,
  total_points integer,
  completed_challenges integer,
  mutual_friends_count integer,
  common_interests text[]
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
    p.completed_challenges,
    get_mutual_friends_count(current_user_id, p.id) as mutual_friends_count,
    ARRAY[]::text[] as common_interests -- Simplified for now
  FROM profiles p
  WHERE p.id != current_user_id
    -- Not already friends
    AND NOT EXISTS (
      SELECT 1 FROM friendships f 
      WHERE ((f.user_id = current_user_id AND f.friend_id = p.id) 
         OR (f.user_id = p.id AND f.friend_id = current_user_id))
        AND f.status IN ('accepted', 'pending')
    )
    -- No pending friend request
    AND NOT EXISTS (
      SELECT 1 FROM friend_requests fr
      WHERE ((fr.sender_id = current_user_id AND fr.receiver_id = p.id)
         OR (fr.sender_id = p.id AND fr.receiver_id = current_user_id))
        AND fr.status = 'pending'
    )
  ORDER BY 
    p.total_points DESC,
    get_mutual_friends_count(current_user_id, p.id) DESC
  LIMIT limit_count;
END;
$$;

-- Function to accept friend request and create friendship
CREATE OR REPLACE FUNCTION accept_friend_request(request_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  req_record friend_requests;
BEGIN
  -- Get the request details
  SELECT * INTO req_record
  FROM friend_requests
  WHERE id = request_id AND receiver_id = auth.uid() AND status = 'pending';
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Update request status
  UPDATE friend_requests
  SET status = 'accepted', responded_at = now()
  WHERE id = request_id;
  
  -- Create friendship (bidirectional)
  INSERT INTO friendships (user_id, friend_id, status, accepted_at)
  VALUES 
    (req_record.sender_id, req_record.receiver_id, 'accepted', now()),
    (req_record.receiver_id, req_record.sender_id, 'accepted', now())
  ON CONFLICT (user_id, friend_id) DO NOTHING;
  
  RETURN true;
END;
$$;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON friend_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON friend_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON friend_requests(status);