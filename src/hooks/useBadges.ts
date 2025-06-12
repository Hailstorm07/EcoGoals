import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export const useBadges = () => {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadUserBadges();
    }
  }, [user]);

  const loadUserBadges = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .rpc('get_user_badges', {
          target_user_id: user.id
        });

      if (error) throw error;

      const badgesData: Badge[] = (data || []).map((badge: any) => ({
        id: badge.badge_id,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        unlockedAt: badge.unlocked_at,
      }));

      setBadges(badgesData);
    } catch (error) {
      console.error('Error loading badges:', error);
      setError('Failed to load badges');
    } finally {
      setLoading(false);
    }
  };

  return {
    badges,
    loading,
    error,
    refetch: loadUserBadges,
  };
};