import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatar: string;
  level: number;
  totalPoints: number;
  completedChallenges: number;
  currentStreak: number;
  isCurrentUser: boolean;
}

export const useLeaderboard = () => {
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [friendsLeaderboard, setFriendsLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadLeaderboards();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadLeaderboards = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      console.log('Loading leaderboards for user:', user.id);

      // Load global leaderboard with fallback
      let globalData = [];
      try {
        const { data, error } = await supabase
          .rpc('get_leaderboard_data', {
            leaderboard_type: 'global',
            current_user_id: user.id,
            limit_count: 50
          });

        if (error) {
          console.warn('RPC function not available, using fallback query:', error);
          // Fallback to direct query
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('profiles')
            .select('id, name, avatar, level, total_points, completed_challenges, current_streak')
            .order('total_points', { ascending: false })
            .limit(50);

          if (fallbackError) throw fallbackError;

          globalData = (fallbackData || []).map((profile, index) => ({
            rank: index + 1,
            user_id: profile.id,
            name: profile.name,
            avatar: profile.avatar,
            level: profile.level,
            total_points: profile.total_points,
            completed_challenges: profile.completed_challenges,
            current_streak: profile.current_streak,
            is_current_user: profile.id === user.id,
          }));
        } else {
          globalData = data || [];
        }
      } catch (err) {
        console.error('Error loading global leaderboard:', err);
        globalData = [];
      }

      // Load friends leaderboard with fallback
      let friendsData = [];
      try {
        const { data, error } = await supabase
          .rpc('get_leaderboard_data', {
            leaderboard_type: 'friends',
            current_user_id: user.id,
            limit_count: 50
          });

        if (error) {
          console.warn('Friends leaderboard RPC not available, using fallback');
          // Fallback: get friends and their stats
          const { data: friendships, error: friendshipError } = await supabase
            .from('friendships')
            .select(`
              friend_id,
              profiles!friendships_friend_id_fkey (
                id, name, avatar, level, total_points, completed_challenges, current_streak
              )
            `)
            .eq('user_id', user.id)
            .eq('status', 'accepted');

          if (!friendshipError && friendships) {
            const friendProfiles = friendships
              .map(f => f.profiles)
              .filter(p => p)
              .sort((a, b) => b.total_points - a.total_points);

            friendsData = friendProfiles.map((profile, index) => ({
              rank: index + 1,
              user_id: profile.id,
              name: profile.name,
              avatar: profile.avatar,
              level: profile.level,
              total_points: profile.total_points,
              completed_challenges: profile.completed_challenges,
              current_streak: profile.current_streak,
              is_current_user: profile.id === user.id,
            }));

            // Add current user if not already included
            if (!friendsData.find(f => f.is_current_user)) {
              const { data: currentUserData } = await supabase
                .from('profiles')
                .select('id, name, avatar, level, total_points, completed_challenges, current_streak')
                .eq('id', user.id)
                .single();

              if (currentUserData) {
                friendsData.push({
                  rank: friendsData.length + 1,
                  user_id: currentUserData.id,
                  name: currentUserData.name,
                  avatar: currentUserData.avatar,
                  level: currentUserData.level,
                  total_points: currentUserData.total_points,
                  completed_challenges: currentUserData.completed_challenges,
                  current_streak: currentUserData.current_streak,
                  is_current_user: true,
                });
              }
            }
          }
        } else {
          friendsData = data || [];
        }
      } catch (err) {
        console.error('Error loading friends leaderboard:', err);
        friendsData = [];
      }

      // Load weekly leaderboard with fallback
      let weeklyData = [];
      try {
        const { data, error } = await supabase
          .rpc('get_leaderboard_data', {
            leaderboard_type: 'weekly',
            current_user_id: user.id,
            limit_count: 50
          });

        if (error) {
          console.warn('Weekly leaderboard RPC not available, using simplified version');
          // Simplified weekly leaderboard - just show recent active users
          const oneWeekAgo = new Date();
          oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

          const { data: recentActivity, error: activityError } = await supabase
            .from('check_ins')
            .select(`
              user_id,
              profiles (id, name, avatar, level, total_points, completed_challenges, current_streak)
            `)
            .gte('created_at', oneWeekAgo.toISOString())
            .order('created_at', { ascending: false });

          if (!activityError && recentActivity) {
            const userMap = new Map();
            recentActivity.forEach(activity => {
              if (activity.profiles && !userMap.has(activity.user_id)) {
                userMap.set(activity.user_id, activity.profiles);
              }
            });

            const activeUsers = Array.from(userMap.values())
              .sort((a, b) => b.total_points - a.total_points);

            weeklyData = activeUsers.map((profile, index) => ({
              rank: index + 1,
              user_id: profile.id,
              name: profile.name,
              avatar: profile.avatar,
              level: profile.level,
              total_points: profile.total_points,
              completed_challenges: profile.completed_challenges,
              current_streak: profile.current_streak,
              is_current_user: profile.id === user.id,
            }));
          }
        } else {
          weeklyData = data || [];
        }
      } catch (err) {
        console.error('Error loading weekly leaderboard:', err);
        weeklyData = [];
      }

      // Transform data
      const transformData = (data: any[]): LeaderboardEntry[] => 
        data.map(entry => ({
          rank: entry.rank,
          userId: entry.user_id,
          name: entry.name,
          avatar: entry.avatar,
          level: entry.level,
          totalPoints: entry.total_points,
          completedChallenges: entry.completed_challenges,
          currentStreak: entry.current_streak,
          isCurrentUser: entry.is_current_user,
        }));

      setGlobalLeaderboard(transformData(globalData));
      setFriendsLeaderboard(transformData(friendsData));
      setWeeklyLeaderboard(transformData(weeklyData));

      console.log('Leaderboards loaded successfully:', {
        global: globalData.length,
        friends: friendsData.length,
        weekly: weeklyData.length
      });

    } catch (error) {
      console.error('Error loading leaderboards:', error);
      setError('Failed to load leaderboards');
    } finally {
      setLoading(false);
    }
  };

  return {
    globalLeaderboard,
    friendsLeaderboard,
    weeklyLeaderboard,
    loading,
    error,
    refetch: loadLeaderboards,
  };
};