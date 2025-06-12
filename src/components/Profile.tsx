import React, { useState, useEffect } from 'react';
import { Camera, Edit3, Settings, Award, Calendar, TrendingUp, Users, Target, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBadges } from '../hooks/useBadges';
import { supabase } from '../lib/supabase';

interface ProfileStats {
  totalPoints: number;
  level: number;
  completedChallenges: number;
  currentStreak: number;
  longestStreak: number;
  friends: number;
  challengesCreated: number;
  co2Saved: number;
}

interface RecentActivity {
  action: string;
  challenge: string;
  points: number;
  date: string;
}

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { badges, loading: badgesLoading } = useBadges();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || 'Eco Champion',
    bio: '',
    location: '',
    joinDate: 'January 2024',
  });

  const [stats, setStats] = useState<ProfileStats>({
    totalPoints: user?.totalPoints || 0,
    level: user?.level || 1,
    completedChallenges: user?.completedChallenges || 0,
    currentStreak: user?.currentStreak || 0,
    longestStreak: user?.longestStreak || 0,
    friends: 0,
    challengesCreated: 0,
    co2Saved: 0,
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    publicProfile: true,
    friendRequests: false,
  });

  useEffect(() => {
    if (user) {
      setProfile(prev => ({
        ...prev,
        name: user.name,
      }));
      setStats(prev => ({
        ...prev,
        totalPoints: user.totalPoints,
        level: user.level,
        completedChallenges: user.completedChallenges,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
      }));
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;

    try {
      // Load full profile data including bio, location, etc.
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('bio, location, challenges_created, co2_saved, created_at')
        .eq('id', user.id)
        .single();

      if (!profileError && profileData) {
        setProfile(prev => ({
          ...prev,
          bio: profileData.bio || '',
          location: profileData.location || '',
          joinDate: new Date(profileData.created_at).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long' 
          }),
        }));
        setStats(prev => ({
          ...prev,
          challengesCreated: profileData.challenges_created || 0,
          co2Saved: parseFloat(profileData.co2_saved) || 0,
        }));
      }

      // Load friends count
      const { data: friendsData, error: friendsError } = await supabase
        .from('friendships')
        .select('id')
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
        .eq('status', 'accepted');

      if (!friendsError && friendsData) {
        setStats(prev => ({ ...prev, friends: friendsData.length }));
      }

      // Load recent activity from activity feed
      const { data: activityData, error: activityError } = await supabase
        .from('activity_feed')
        .select(`
          action_type,
          content,
          created_at,
          challenges (title, points)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!activityError && activityData) {
        const activities: RecentActivity[] = activityData.map(activity => ({
          action: activity.action_type === 'check-in' ? 'Check-in' : 
                  activity.action_type === 'completed' ? 'Completed' :
                  activity.action_type === 'joined' ? 'Joined' : 'Activity',
          challenge: activity.challenges?.title || 'General Activity',
          points: Math.floor((activity.challenges?.points || 100) / 7),
          date: new Date(activity.created_at).toLocaleDateString(),
        }));
        setRecentActivity(activities);
      }

    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: profile.name,
          bio: profile.bio,
          location: profile.location,
        })
        .eq('id', user.id);

      if (error) throw error;

      setIsEditing(false);
      await refreshUser();
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setProfile({
      name: user?.name || 'Eco Champion',
      bio: '',
      location: '',
      joinDate: profile.joinDate,
    });
    setIsEditing(false);
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    const avatars = ['👤', '🌱', '🌍', '♻️', '🌿', '🌳', '🌊', '☀️', '🌙', '⭐'];
    const currentIndex = avatars.indexOf(user.avatar);
    const nextIndex = (currentIndex + 1) % avatars.length;
    const newAvatar = avatars[nextIndex];

    setIsUploadingAvatar(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ avatar: newAvatar })
        .eq('id', user.id);

      if (error) throw error;
      await refreshUser();
    } catch (error) {
      console.error('Error updating avatar:', error);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const toggleSetting = async (setting: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [setting]: !prev[setting] }));
  };

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
          <div className="relative">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl">
              {user?.avatar || '👤'}
            </div>
            <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
                disabled={isUploadingAvatar}
              />
              {isUploadingAvatar ? (
                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Camera className="w-4 h-4 text-emerald-600" />
              )}
            </label>
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-3 mb-4">
              {isEditing ? (
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                    className="text-3xl font-bold bg-white/20 border border-white/30 rounded-lg px-3 py-1 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                    placeholder="Your name"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                      className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {isSaving ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-3xl font-bold">{profile.name}</h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={profile.bio}
                  onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  className="w-full bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Your location"
                  className="w-full bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
            ) : (
              <div className="space-y-2">
                {profile.bio && (
                  <p className="text-emerald-100">{profile.bio}</p>
                )}
                <div className="flex items-center justify-center md:justify-start space-x-4 text-sm text-emerald-100">
                  <span>📅 Joined {profile.joinDate}</span>
                  {profile.location && (
                    <>
                      <span>•</span>
                      <span>📍 {profile.location}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>🌱 {stats.completedChallenges} challenges completed</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold mb-1">Level {stats.level}</div>
            <div className="text-emerald-100 text-sm">Eco Champion</div>
            <div className="w-16 h-2 bg-white/20 rounded-full mt-2">
              <div 
                className="h-2 bg-white rounded-full transition-all duration-300"
                style={{ width: `${((stats.totalPoints % 500) / 500) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-emerald-100 mt-1">
              {stats.totalPoints % 500}/500 to next level
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
          <TrendingUp className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{stats.totalPoints.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Points</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
          <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{stats.completedChallenges}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
          <div className="text-2xl mb-2">🔥</div>
          <div className="text-2xl font-bold text-gray-900">{stats.currentStreak}</div>
          <div className="text-sm text-gray-500">Current Streak</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
          <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{stats.friends}</div>
          <div className="text-sm text-gray-500">Eco Friends</div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Environmental Impact</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">CO₂ Saved</span>
              <span className="font-semibold text-green-600">{stats.co2Saved.toFixed(1)} kg</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Longest Streak</span>
              <span className="font-semibold text-orange-600">{stats.longestStreak} days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Challenges Created</span>
              <span className="font-semibold text-blue-600">{stats.challengesCreated}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <div>
                      <span className="font-medium text-gray-900">{activity.action}</span>
                      <span className="text-gray-600 ml-1">{activity.challenge}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-600 font-semibold">+{activity.points} pts</div>
                    <div className="text-xs text-gray-500">{activity.date}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No recent activity. Start a challenge to see your progress here!</p>
          )}
        </div>
      </div>

      {/* Badges & Achievements */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Badges & Achievements</h2>
          <Award className="w-6 h-6 text-yellow-500" />
        </div>
        
        {badgesLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
        ) : badges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {badges.map((badge) => (
              <div key={badge.id} className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-4 border border-emerald-200">
                <div className="flex items-start space-x-3">
                  <div className="text-2xl">{badge.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-emerald-900">{badge.name}</h3>
                    <p className="text-sm text-emerald-700 mb-2">{badge.description}</p>
                    <p className="text-xs text-emerald-600">
                      {new Date(badge.unlockedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No badges yet</h3>
            <p className="text-gray-600">Complete challenges to earn your first badge!</p>
          </div>
        )}
      </div>

      {/* Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Settings className="w-6 h-6 text-gray-600" />
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Email Notifications</h3>
              <p className="text-sm text-gray-500">Receive updates about your challenges</p>
            </div>
            <button 
              onClick={() => toggleSetting('emailNotifications')}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                settings.emailNotifications ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                settings.emailNotifications ? 'right-0.5' : 'left-0.5'
              }`}></div>
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Public Profile</h3>
              <p className="text-sm text-gray-500">Show your profile in leaderboards</p>
            </div>
            <button 
              onClick={() => toggleSetting('publicProfile')}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                settings.publicProfile ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                settings.publicProfile ? 'right-0.5' : 'left-0.5'
              }`}></div>
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Friend Requests</h3>
              <p className="text-sm text-gray-500">Allow others to send friend requests</p>
            </div>
            <button 
              onClick={() => toggleSetting('friendRequests')}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                settings.friendRequests ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                settings.friendRequests ? 'right-0.5' : 'left-0.5'
              }`}></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}