import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface CheckInItem {
  id: string;
  challengeId: string;
  challengeTitle: string;
  userChallengeId: string;
  completed: boolean;
  note: string;
  date: string;
}

export const useCheckIns = () => {
  const [todayCheckIns, setTodayCheckIns] = useState<CheckInItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTodayCheckIns();
  }, []);

  const loadTodayCheckIns = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];

      const { data: userChallenges, error: ucError } = await supabase
        .from('user_challenges')
        .select(`
          id,
          challenge_id,
          challenges (
            id,
            title
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', false);

      if (ucError) throw ucError;

      const { data: checkIns, error: ciError } = await supabase
        .from('check_ins')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today);

      if (ciError) throw ciError;

      const checkInItems: CheckInItem[] = userChallenges.map(uc => {
        const existingCheckIn = checkIns.find(ci => ci.challenge_id === uc.challenge_id);
        
        return {
          id: existingCheckIn?.id || `temp-${uc.id}`,
          challengeId: uc.challenge_id,
          challengeTitle: uc.challenges.title,
          userChallengeId: uc.id,
          completed: !!existingCheckIn,
          note: existingCheckIn?.note || '',
          date: today,
        };
      });

      setTodayCheckIns(checkInItems);
    } catch (error) {
      console.error('Error loading check-ins:', error);
      setError('Failed to load check-ins');
    } finally {
      setLoading(false);
    }
  };

  const createCheckIn = async (challengeId: string, userChallengeId: string, note: string = '') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('check_ins')
        .insert({
          user_id: user.id,
          challenge_id: challengeId,
          user_challenge_id: userChallengeId,
          date: today,
          completed: true,
          note,
        })
        .select()
        .single();

      if (error) throw error;

      setTodayCheckIns(prev => 
        prev.map(item => 
          item.challengeId === challengeId 
            ? { ...item, id: data.id, completed: true, note }
            : item
        )
      );

      await updateChallengeProgress(userChallengeId);

    } catch (error) {
      console.error('Error creating check-in:', error);
      throw error;
    }
  };

  const updateChallengeProgress = async (userChallengeId: string) => {
    try {
      const { data: userChallenge, error } = await supabase
        .from('user_challenges')
        .select(`
          current_day, 
          challenge_id, 
          user_id,
          points_earned,
          challenges(duration, points)
        `)
        .eq('id', userChallengeId)
        .single();

      if (error) throw error;

      const newDay = userChallenge.current_day + 1;
      const isCompleted = newDay > userChallenge.challenges.duration;
      
      const dailyPoints = Math.floor(userChallenge.challenges.points / userChallenge.challenges.duration);
      const completionBonus = isCompleted ? Math.floor(userChallenge.challenges.points * 0.2) : 0;
      const totalPointsEarned = dailyPoints + completionBonus;

      const { error: updateError } = await supabase
        .from('user_challenges')
        .update({
          current_day: newDay,
          completed: isCompleted,
          points_earned: userChallenge.points_earned + totalPointsEarned,
        })
        .eq('id', userChallengeId);

      if (updateError) throw updateError;

      // Use the new RPC function to update user stats and check badges
      const { error: statsError } = await supabase
        .rpc('update_user_stats_and_badges', {
          target_user_id: userChallenge.user_id,
          points_to_add: totalPointsEarned,
          challenge_completed: isCompleted,
          challenge_created: false
        });

      if (statsError) {
        console.error('Error updating user stats:', statsError);
      }

      console.log(`Check-in successful! Earned ${totalPointsEarned} points`);
      window.dispatchEvent(new CustomEvent('userStatsUpdated'));

    } catch (error) {
      console.error('Error updating challenge progress:', error);
    }
  };

  return {
    todayCheckIns,
    loading,
    error,
    createCheckIn,
    refetch: loadTodayCheckIns,
  };
};