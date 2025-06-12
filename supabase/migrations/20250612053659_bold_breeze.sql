/*
  # Create function to increment challenge participants

  This function safely increments the participants count for a challenge
  when a user joins it. It's used by the frontend when joining challenges.
*/

CREATE OR REPLACE FUNCTION increment_participants(challenge_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE challenges 
  SET participants = participants + 1
  WHERE id = challenge_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION increment_participants(uuid) TO authenticated;