import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface ActivityFeedItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userLevel: number;
  actionType: 'completed' | 'check-in' | 'created' | 'joined' | 'badge_earned';
  challengeTitle?: string;
  badgeName?: string;
  content: string;
  metadata: any;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
}

export const useActivityFeed = () => {
  const [feedItems, setFeedItems] = useState<ActivityFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadActivityFeed();
    }
  }, [user]);

  const loadActivityFeed = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .rpc('get_activity_feed', {
          current_user_id: user.id,
          limit_count: 20
        });

      if (error) throw error;

      const feedData: ActivityFeedItem[] = (data || []).map((item: any) => ({
        id: item.id,
        userId: item.user_id,
        userName: item.user_name,
        userAvatar: item.user_avatar,
        userLevel: item.user_level,
        actionType: item.action_type,
        challengeTitle: item.challenge_title,
        badgeName: item.badge_name,
        content: item.content,
        metadata: item.metadata,
        createdAt: item.created_at,
        likesCount: item.likes_count,
        commentsCount: item.comments_count,
        isLiked: false, // Will be implemented later
      }));

      setFeedItems(feedData);
    } catch (error) {
      console.error('Error loading activity feed:', error);
      setError('Failed to load activity feed');
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (content: string) => {
    if (!user || !content.trim()) return;

    try {
      const { error } = await supabase
        .from('activity_feed')
        .insert({
          user_id: user.id,
          action_type: 'check-in',
          content: content.trim(),
          metadata: { type: 'user_post' }
        });

      if (error) throw error;

      // Reload feed
      await loadActivityFeed();
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  };

  const toggleLike = async (itemId: string) => {
    // Placeholder for future implementation
    setFeedItems(prev => prev.map(item => 
      item.id === itemId 
        ? { 
            ...item, 
            isLiked: !item.isLiked,
            likesCount: item.isLiked ? item.likesCount - 1 : item.likesCount + 1
          }
        : item
    ));
  };

  return {
    feedItems,
    loading,
    error,
    createPost,
    toggleLike,
    refetch: loadActivityFeed,
  };
};