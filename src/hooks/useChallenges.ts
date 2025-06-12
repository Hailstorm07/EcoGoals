import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Challenge } from '../types';

export const useChallenges = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChallenges();
    loadUserChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      setError(null);
      const { data, error } = await supabase
        .from('challenges')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading challenges:', error);
        throw error;
      }

      const formattedChallenges: Challenge[] = (data || []).map(challenge => ({
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        category: challenge.category,
        difficulty: challenge.difficulty,
        duration: challenge.duration,
        points: challenge.points,
        participants: challenge.participants || 0,
        trending: challenge.trending || false,
        tags: challenge.tags || [],
        createdBy: challenge.created_by || 'System',
        rules: challenge.rules || [],
        tips: challenge.tips || [],
      }));

      setChallenges(formattedChallenges);
    } catch (error) {
      console.error('Error loading challenges:', error);
      setError('Failed to load challenges');
      setChallenges([]); // Set empty array on error
    }
  };

  const loadUserChallenges = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setUserChallenges([]);
        return;
      }

      const { data, error } = await supabase
        .from('user_challenges')
        .select('challenge_id')
        .eq('user_id', user.id)
        .eq('completed', false);

      if (error) {
        console.error('Error loading user challenges:', error);
        throw error;
      }

      setUserChallenges((data || []).map(uc => uc.challenge_id));
    } catch (error) {
      console.error('Error loading user challenges:', error);
      setUserChallenges([]);
    } finally {
      setLoading(false);
    }
  };

  const joinChallenge = async (challengeId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Check if user already joined this challenge
      const { data: existingChallenge } = await supabase
        .from('user_challenges')
        .select('id')
        .eq('user_id', user.id)
        .eq('challenge_id', challengeId)
        .single();

      if (existingChallenge) {
        throw new Error('You have already joined this challenge');
      }

      // Insert new user challenge
      const { error } = await supabase
        .from('user_challenges')
        .insert({
          user_id: user.id,
          challenge_id: challengeId,
        });

      if (error) {
        console.error('Error joining challenge:', error);
        throw error;
      }

      // Update participants count using the RPC function
      const { error: updateError } = await supabase.rpc('increment_participants', {
        challenge_id: challengeId,
      });

      if (updateError) {
        console.error('Error updating participants:', updateError);
        // Don't throw here as the main operation succeeded
      }

      // Reload data
      await Promise.all([loadUserChallenges(), loadChallenges()]);
    } catch (error) {
      console.error('Error joining challenge:', error);
      throw error;
    }
  };

  const refetch = async () => {
    setLoading(true);
    try {
      await Promise.all([loadChallenges(), loadUserChallenges()]);
    } finally {
      setLoading(false);
    }
  };

  return {
    challenges,
    userChallenges,
    loading,
    error,
    joinChallenge,
    refetch,
  };
};