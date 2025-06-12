import React, { useState } from 'react';
import { Trophy, Medal, Star, TrendingUp, Users, Crown, AlertCircle } from 'lucide-react';
import { useLeaderboard } from '../hooks/useLeaderboard';

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('global');
  const { globalLeaderboard, friendsLeaderboard, weeklyLeaderboard, loading, error } = useLeaderboard();

  const tabs = [
    { id: 'global', label: 'Global', icon: Trophy },
    { id: 'friends', label: 'Friends', icon: Users },
    { id: 'weekly', label: 'This Week', icon: TrendingUp },
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold">1</div>;
      case 2:
        return <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold">2</div>;
      case 3:
        return <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold">3</div>;
      default:
        return <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 font-bold">{rank}</div>;
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'friends':
        return friendsLeaderboard;
      case 'weekly':
        return weeklyLeaderboard;
      default:
        return globalLeaderboard;
    }
  };

  const currentData = getCurrentData();

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Leaderboard</h1>
          <p className="text-gray-600">Loading rankings...</p>
        </div>
        <div className="flex justify-center">
          <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Leaderboard</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Leaderboard</h1>
        <p className="text-gray-600">See how you stack up against other eco-champions</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex justify-center space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Top 3 Podium */}
        {currentData.length >= 3 && (
          <div className="p-8 bg-gradient-to-br from-emerald-50 to-blue-50">
            <div className="flex items-end justify-center space-x-8 mb-8">
              {/* 2nd Place */}
              <div className="text-center">
                <div className="w-16 h-16 text-4xl mb-2 mx-auto bg-white rounded-full flex items-center justify-center shadow-lg">
                  {currentData[1].avatar}
                </div>
                <div className="bg-white rounded-lg p-4 shadow-md min-w-[140px]">
                  <div className="flex justify-center mb-2">
                    <Medal className="w-6 h-6 text-gray-400" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm truncate">{currentData[1].name}</h3>
                  <p className="text-emerald-600 font-semibold">{currentData[1].totalPoints.toLocaleString()} pts</p>
                  <p className="text-gray-500 text-xs">Level {currentData[1].level}</p>
                </div>
              </div>

              {/* 1st Place */}
              <div className="text-center">
                <div className="w-20 h-20 text-5xl mb-2 mx-auto bg-white rounded-full flex items-center justify-center shadow-lg relative">
                  {currentData[0].avatar}
                  <Crown className="w-6 h-6 text-yellow-500 absolute -top-2 -right-1" />
                </div>
                <div className="bg-white rounded-lg p-6 shadow-lg min-w-[160px]">
                  <div className="flex justify-center mb-2">
                    <Trophy className="w-8 h-8 text-yellow-500" />
                  </div>
                  <h3 className="font-bold text-gray-900 truncate">{currentData[0].name}</h3>
                  <p className="text-emerald-600 font-bold text-lg">{currentData[0].totalPoints.toLocaleString()} pts</p>
                  <p className="text-gray-500 text-sm">Level {currentData[0].level}</p>
                </div>
              </div>

              {/* 3rd Place */}
              <div className="text-center">
                <div className="w-16 h-16 text-4xl mb-2 mx-auto bg-white rounded-full flex items-center justify-center shadow-lg">
                  {currentData[2].avatar}
                </div>
                <div className="bg-white rounded-lg p-4 shadow-md min-w-[140px]">
                  <div className="flex justify-center mb-2">
                    <Medal className="w-6 h-6 text-amber-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm truncate">{currentData[2].name}</h3>
                  <p className="text-emerald-600 font-semibold">{currentData[2].totalPoints.toLocaleString()} pts</p>
                  <p className="text-gray-500 text-xs">Level {currentData[2].level}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Rankings */}
        <div className="p-6">
          {currentData.length === 0 ? (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No rankings available</h3>
              <p className="text-gray-600">
                {activeTab === 'friends' 
                  ? 'Add friends to see friend rankings!' 
                  : activeTab === 'weekly'
                  ? 'Complete challenges this week to appear here!'
                  : 'Complete challenges to appear on the leaderboard!'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentData.map((user, index) => (
                <div
                  key={user.userId}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${
                    user.isCurrentUser 
                      ? 'bg-emerald-50 border-2 border-emerald-200' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    {getRankIcon(user.rank)}
                    <div className="text-2xl">{user.avatar}</div>
                    <div>
                      <h3 className={`font-semibold ${user.isCurrentUser ? 'text-emerald-900' : 'text-gray-900'}`}>
                        {user.name}
                        {user.isCurrentUser && <span className="text-emerald-600 ml-2">(You)</span>}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Level {user.level}</span>
                        <span>•</span>
                        <span>{user.completedChallenges} challenges</span>
                        <span>•</span>
                        <span>{user.currentStreak} day streak 🔥</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${user.isCurrentUser ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {user.totalPoints.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">points</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}