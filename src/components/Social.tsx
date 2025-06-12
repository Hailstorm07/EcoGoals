import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, MessageCircle, Heart, Award, Search, Filter, Send, X, 
  Check, UserX, MoreVertical, Mail, Calendar, Trophy, Star, MapPin,
  Clock, UserCheck, AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends, Friend, FriendRequest, PotentialFriend } from '../hooks/useFriends';
import { useActivityFeed, ActivityFeedItem } from '../hooks/useActivityFeed';

export default function Social() {
  const [activeTab, setActiveTab] = useState('feed');
  const [friendsSubTab, setFriendsSubTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [friendRequestMessage, setFriendRequestMessage] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedPotentialFriend, setSelectedPotentialFriend] = useState<PotentialFriend | null>(null);

  const { user } = useAuth();
  const { 
    friends, 
    friendRequests, 
    sentRequests, 
    potentialFriends,
    loading: friendsLoading,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    blockUser
  } = useFriends();

  const {
    feedItems,
    loading: feedLoading,
    createPost,
    toggleLike
  } = useActivityFeed();

  const handleSendFriendRequest = async () => {
    if (!selectedPotentialFriend) return;

    try {
      await sendFriendRequest(selectedPotentialFriend.id, friendRequestMessage);
      setShowRequestModal(false);
      setFriendRequestMessage('');
      setSelectedPotentialFriend(null);
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId);
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await rejectFriendRequest(requestId);
    } catch (error) {
      console.error('Error rejecting friend request:', error);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    if (window.confirm('Are you sure you want to remove this friend?')) {
      try {
        await removeFriend(friendId);
        setShowFriendModal(false);
        setSelectedFriend(null);
      } catch (error) {
        console.error('Error removing friend:', error);
      }
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;

    try {
      await createPost(newPostContent);
      setNewPostContent('');
      setShowNewPost(false);
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const filteredFriends = friends.filter(friend =>
    friend.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPotentialFriends = potentialFriends.filter(person =>
    person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tabs = [
    { id: 'feed', label: 'Activity Feed' },
    { id: 'friends', label: 'Friends' },
    { id: 'discover', label: 'Discover People' },
  ];

  const friendsTabs = [
    { id: 'all', label: `All Friends (${friends.length})` },
    { id: 'requests', label: `Requests (${friendRequests.length})` },
    { id: 'online', label: `Online (${friends.filter(f => f.isOnline).length})` },
  ];

  const getActionText = (item: ActivityFeedItem) => {
    switch (item.actionType) {
      case 'completed':
        return 'completed';
      case 'check-in':
        return 'checked in to';
      case 'created':
        return 'created';
      case 'joined':
        return 'joined';
      case 'badge_earned':
        return 'earned';
      default:
        return 'updated';
    }
  };

  const getActionTarget = (item: ActivityFeedItem) => {
    if (item.actionType === 'badge_earned' && item.badgeName) {
      return `the ${item.badgeName} badge`;
    }
    return item.challengeTitle || 'a challenge';
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (friendsLoading && feedLoading) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Social Hub</h1>
          <p className="text-gray-600">Loading your social feed...</p>
        </div>
        <div className="flex justify-center">
          <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Social Hub</h1>
        <p className="text-gray-600">Connect with fellow eco-champions and share your journey</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex justify-center space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'feed' && (
            <div className="space-y-6">
              {/* Create Post */}
              <div className="bg-gray-50 rounded-xl p-4">
                {!showNewPost ? (
                  <button
                    onClick={() => setShowNewPost(true)}
                    className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-emerald-300 transition-colors"
                  >
                    <span className="text-gray-500">Share your eco journey...</span>
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-lg">
                        {user?.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user?.name}</p>
                        <p className="text-sm text-gray-500">Level {user?.level}</p>
                      </div>
                    </div>
                    <textarea
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="Share your progress, tips, or eco-friendly discoveries..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                      rows={3}
                    />
                    <div className="flex items-center justify-end space-x-3">
                      <button
                        onClick={() => {
                          setShowNewPost(false);
                          setNewPostContent('');
                        }}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleCreatePost}
                        disabled={!newPostContent.trim()}
                        className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Feed Posts */}
              {feedItems.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No activity yet</h3>
                  <p className="text-gray-600 mb-4">Start following friends or complete challenges to see activity here!</p>
                  <button 
                    onClick={() => setActiveTab('discover')}
                    className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Discover People
                  </button>
                </div>
              ) : (
                feedItems.map((item) => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-start space-x-4">
                      <div className="relative">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-xl shadow-sm">
                          {item.userAvatar}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                          {item.userLevel}
                        </div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{item.userName}</h3>
                          <span className="text-gray-500">{getActionText(item)}</span>
                          <span className="font-medium text-emerald-600">{getActionTarget(item)}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-500">{getTimeAgo(item.createdAt)}</span>
                        </div>
                        
                        {item.actionType === 'badge_earned' && (
                          <div className="flex items-center space-x-2 mb-3">
                            <Award className="w-4 h-4 text-yellow-500" />
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                              🏆 {item.badgeName}
                            </span>
                          </div>
                        )}
                        
                        <p className="text-gray-700 mb-4">{item.content}</p>
                        
                        <div className="flex items-center space-x-6">
                          <button 
                            onClick={() => toggleLike(item.id)}
                            className={`flex items-center space-x-2 transition-colors ${
                              item.isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                            }`}
                          >
                            <Heart className={`w-5 h-5 ${item.isLiked ? 'fill-current' : ''}`} />
                            <span>{item.likesCount}</span>
                          </button>
                          <button className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors">
                            <MessageCircle className="w-5 h-5" />
                            <span>{item.commentsCount}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="space-y-6">
              {/* Friends Sub-tabs */}
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8">
                  {friendsTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFriendsSubTab(tab.id)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                        friendsSubTab === tab.id
                          ? 'border-emerald-500 text-emerald-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search friends..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Friends Content */}
              {friendsSubTab === 'all' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">All Friends</h3>
                    <button 
                      onClick={() => setActiveTab('discover')}
                      className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Find Friends</span>
                    </button>
                  </div>
                  
                  {filteredFriends.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No friends yet</h3>
                      <p className="text-gray-600 mb-4">Start connecting with other eco-champions!</p>
                      <button 
                        onClick={() => setActiveTab('discover')}
                        className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                      >
                        Discover People
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredFriends.map((friend) => (
                        <div key={friend.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="relative">
                              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl">
                                {friend.avatar}
                              </div>
                              {friend.isOnline && (
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900">{friend.name}</h3>
                              <p className="text-sm text-gray-500">Level {friend.level} • {friend.totalPoints.toLocaleString()} pts</p>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedFriend(friend);
                                setShowFriendModal(true);
                              }}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                            >
                              <MoreVertical className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                          
                          {friend.currentChallenge && (
                            <div className="bg-emerald-50 rounded-lg p-3 mb-4">
                              <p className="text-sm font-medium text-emerald-900 mb-1">Current Challenge:</p>
                              <p className="text-sm text-emerald-700">{friend.currentChallenge}</p>
                            </div>
                          )}
                          
                          {friend.status && (
                            <p className="text-gray-600 text-sm mb-4">{friend.status}</p>
                          )}
                          
                          <div className="flex space-x-2">
                            <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                              View Profile
                            </button>
                            <button className="flex-1 bg-emerald-100 text-emerald-700 py-2 rounded-lg hover:bg-emerald-200 transition-colors text-sm">
                              Message
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {friendsSubTab === 'requests' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Friend Requests</h3>
                  
                  {friendRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No friend requests</h3>
                      <p className="text-gray-600">When someone sends you a friend request, it will appear here.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {friendRequests.map((request) => (
                        <div key={request.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                          <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl">
                              {request.senderAvatar}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-semibold text-gray-900">{request.senderName}</h3>
                                <span className="text-sm text-gray-500">Level {request.senderLevel}</span>
                                <span className="text-gray-400">•</span>
                                <span className="text-sm text-gray-500">
                                  {new Date(request.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              {request.message && (
                                <p className="text-gray-700 mb-4">{request.message}</p>
                              )}
                              <div className="flex space-x-3">
                                <button
                                  onClick={() => handleAcceptRequest(request.id)}
                                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                                >
                                  <Check className="w-4 h-4" />
                                  <span>Accept</span>
                                </button>
                                <button
                                  onClick={() => handleRejectRequest(request.id)}
                                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                  <X className="w-4 h-4" />
                                  <span>Decline</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {friendsSubTab === 'online' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Online Friends</h3>
                  
                  {friends.filter(f => f.isOnline).length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No friends online</h3>
                      <p className="text-gray-600">Your friends will appear here when they're active.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {friends.filter(f => f.isOnline).map((friend) => (
                        <div key={friend.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 border-l-4 border-l-green-500">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="relative">
                              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl">
                                {friend.avatar}
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900">{friend.name}</h3>
                              <p className="text-sm text-green-600 font-medium">Online now</p>
                            </div>
                          </div>
                          
                          {friend.status && (
                            <p className="text-gray-600 text-sm mb-4">{friend.status}</p>
                          )}
                          
                          <button className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                            Send Message
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'discover' && (
            <div className="space-y-6">
              <div className="text-center">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Discover Eco Champions</h3>
                <p className="text-gray-600 mb-6">Find and connect with like-minded people</p>
              </div>
              
              <div className="flex items-center justify-center space-x-4 mb-8">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by name or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 w-80"
                  />
                </div>
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPotentialFriends.map((person) => (
                  <div key={person.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="text-center mb-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                        {person.avatar}
                      </div>
                      <h3 className="font-semibold text-gray-900">{person.name}</h3>
                      <p className="text-sm text-gray-500 mb-1">Level {person.level}</p>
                      {person.location && (
                        <div className="flex items-center justify-center space-x-1 text-sm text-gray-600 mb-2">
                          <MapPin className="w-3 h-3" />
                          <span>{person.location}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Points:</span>
                        <span className="font-semibold text-emerald-600">{person.totalPoints.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Challenges:</span>
                        <span className="font-semibold">{person.completedChallenges}</span>
                      </div>
                      {person.mutualFriends > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Mutual friends:</span>
                          <span className="font-semibold text-blue-600">{person.mutualFriends}</span>
                        </div>
                      )}
                    </div>

                    {person.commonInterests.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 mb-2">Common interests:</p>
                        <div className="flex flex-wrap gap-1">
                          {person.commonInterests.slice(0, 3).map((interest, index) => (
                            <span key={index} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs">
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {sentRequests.includes(person.id) ? (
                      <div className="flex items-center justify-center space-x-2 py-2 text-gray-500">
                        <UserCheck className="w-4 h-4" />
                        <span className="text-sm">Request sent</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedPotentialFriend(person);
                          setShowRequestModal(true);
                        }}
                        className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                      >
                        Send Friend Request
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Friend Details Modal */}
      {showFriendModal && selectedFriend && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Friend Details</h2>
                <button
                  onClick={() => setShowFriendModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
                  {selectedFriend.avatar}
                </div>
                <h3 className="text-xl font-semibold text-gray-900">{selectedFriend.name}</h3>
                <p className="text-gray-600">Level {selectedFriend.level}</p>
                <div className="flex items-center justify-center space-x-1 text-sm text-gray-500 mt-2">
                  <Calendar className="w-4 h-4" />
                  <span>Friends since {new Date(selectedFriend.friendshipDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-emerald-600">{selectedFriend.totalPoints.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Total Points</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{selectedFriend.mutualFriends}</div>
                      <div className="text-sm text-gray-600">Mutual Friends</div>
                    </div>
                  </div>
                </div>

                {selectedFriend.currentChallenge && (
                  <div className="bg-emerald-50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-900 mb-1">Current Challenge</h4>
                    <p className="text-emerald-700">{selectedFriend.currentChallenge}</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <button className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors">
                  View Full Profile
                </button>
                <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors">
                  Send Message
                </button>
                <button
                  onClick={() => handleRemoveFriend(selectedFriend.id)}
                  className="w-full border border-red-300 text-red-600 py-3 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Remove Friend
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Friend Request Modal */}
      {showRequestModal && selectedPotentialFriend && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Send Friend Request</h2>
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                  {selectedPotentialFriend.avatar}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedPotentialFriend.name}</h3>
                <p className="text-gray-600">Level {selectedPotentialFriend.level}</p>
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Add a message (optional)
                </label>
                <textarea
                  id="message"
                  value={friendRequestMessage}
                  onChange={(e) => setFriendRequestMessage(e.target.value)}
                  placeholder="Hi! I'd love to connect and share our eco journey together..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows={3}
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1">{friendRequestMessage.length}/200 characters</p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendFriendRequest}
                  className="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Send Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}