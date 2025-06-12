/*
  # Add function to increment participants count

  1. New Functions
    - `increment_participants` - Safely increment the participants count for a challenge
*/

CREATE OR REPLACE FUNCTION increment_participants(challenge_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE challenges 
  SET participants = participants + 1 
  WHERE id = challenge_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;