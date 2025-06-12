import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  level: number;
  totalPoints: number;
  currentChallenge?: string;
  status?: string;
  mutualFriends: number;
  isOnline: boolean;
  friendshipDate: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderLevel: number;
  message?: string;
  createdAt: string;
}

export interface PotentialFriend {
  id: string;
  name: string;
  avatar: string;
  level: number;
  totalPoints: number;
  completedChallenges: number;
  mutualFriends: number;
  location?: string;
  commonInterests: string[];
}

export const useFriends = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [potentialFriends, setPotentialFriends] = useState<PotentialFriend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadFriendsData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadFriendsData = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        loadFriends(),
        loadFriendRequests(),
        loadSentRequests(),
        loadPotentialFriends(),
      ]);
    } catch (error) {
      console.error('Error loading friends data:', error);
      setError('Failed to load friends data');
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    if (!user) return;

    try {
      // Use optimized RPC function to avoid N+1 queries
      const { data, error } = await supabase
        .rpc('get_friends_with_challenges', {
          current_user_id: user.id
        });

      if (error) throw error;

      const friendsData: Friend[] = (data || []).map((friend: any) => ({
        id: friend.friend_id,
        name: friend.name,
        avatar: friend.avatar,
        level: friend.level,
        totalPoints: friend.total_points,
        currentChallenge: friend.current_challenge_title,
        status: undefined,
        mutualFriends: friend.mutual_friends_count,
        isOnline: friend.is_online,
        friendshipDate: friend.friendship_date,
      }));

      setFriends(friendsData);
    } catch (error) {
      console.error('Error loading friends:', error);
      setFriends([]);
    }
  };

  const loadFriendRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select(`
          id,
          message,
          created_at,
          sender:profiles!friend_requests_sender_id_fkey (
            id,
            name,
            avatar,
            level
          )
        `)
        .eq('receiver_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const requestsData: FriendRequest[] = (data || []).map((request: any) => ({
        id: request.id,
        senderId: request.sender.id,
        senderName: request.sender.name,
        senderAvatar: request.sender.avatar,
        senderLevel: request.sender.level,
        message: request.message,
        createdAt: request.created_at,
      }));

      setFriendRequests(requestsData);
    } catch (error) {
      console.error('Error loading friend requests:', error);
      setFriendRequests([]);
    }
  };

  const loadSentRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select('receiver_id')
        .eq('sender_id', user.id)
        .eq('status', 'pending');

      if (error) throw error;

      setSentRequests((data || []).map(req => req.receiver_id));
    } catch (error) {
      console.error('Error loading sent requests:', error);
      setSentRequests([]);
    }
  };

  const loadPotentialFriends = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .rpc('get_potential_friends', {
          current_user_id: user.id,
          limit_count: 20
        });

      if (error) throw error;

      const potentialData: PotentialFriend[] = (data || []).map((person: any) => ({
        id: person.id,
        name: person.name,
        avatar: person.avatar,
        level: person.level,
        totalPoints: person.total_points,
        completedChallenges: person.completed_challenges,
        mutualFriends: person.mutual_friends_count,
        location: undefined,
        commonInterests: person.common_interests || [],
      }));

      setPotentialFriends(potentialData);
    } catch (error) {
      console.error('Error loading potential friends:', error);
      setPotentialFriends([]);
    }
  };

  const sendFriendRequest = async (userId: string, message?: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: user.id,
          receiver_id: userId,
          message: message || '',
          status: 'pending'
        });

      if (error) throw error;

      setSentRequests(prev => [...prev, userId]);
      setPotentialFriends(prev => prev.filter(pf => pf.id !== userId));

      return { success: true };
    } catch (error) {
      console.error('Error sending friend request:', error);
      throw error;
    }
  };

  const acceptFriendRequest = async (requestId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase
        .rpc('accept_friend_request', {
          request_id: requestId
        });

      if (error) throw error;

      if (data) {
        await loadFriendsData();
        return { success: true };
      } else {
        throw new Error('Failed to accept friend request');
      }
    } catch (error) {
      console.error('Error accepting friend request:', error);
      throw error;
    }
  };

  const rejectFriendRequest = async (requestId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({
          status: 'rejected',
          responded_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .eq('receiver_id', user.id);

      if (error) throw error;

      setFriendRequests(prev => prev.filter(r => r.id !== requestId));

      return { success: true };
    } catch (error) {
      console.error('Error rejecting friend request:', error);
      throw error;
    }
  };

  const removeFriend = async (friendId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase
        .from('friendships')
        .delete()
        .or(`and(user_id.eq.${user.id},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${user.id})`);

      if (error) throw error;

      setFriends(prev => prev.filter(f => f.id !== friendId));

      return { success: true };
    } catch (error) {
      console.error('Error removing friend:', error);
      throw error;
    }
  };

  const blockUser = async (userId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await removeFriend(userId);

      const { error } = await supabase
        .from('friendships')
        .insert({
          user_id: user.id,
          friend_id: userId,
          status: 'blocked'
        });

      if (error) throw error;

      setFriends(prev => prev.filter(f => f.id !== userId));
      setFriendRequests(prev => prev.filter(r => r.senderId !== userId));
      setPotentialFriends(prev => prev.filter(pf => pf.id !== userId));

      return { success: true };
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  };

  return {
    friends,
    friendRequests,
    sentRequests,
    potentialFriends,
    loading,
    error,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    blockUser,
    refetch: loadFriendsData,
  };
};