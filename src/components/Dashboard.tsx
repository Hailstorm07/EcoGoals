import React, { useState, useEffect } from 'react';
import { Calendar, Flame, Target, Trophy, TrendingUp, CheckCircle, Plus, Award, Zap } from 'lucide-react';
import ChallengeCard from './ChallengeCard';
import { Challenge } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useChallenges } from '../hooks/useChallenges';
import { useCheckIns } from '../hooks/useCheckIns';

interface DashboardProps {
  onSelectChallenge: (challenge: Challenge) => void;
}

interface QuickStat {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
}

export default function Dashboard({ onSelectChallenge }: DashboardProps) {
  const { user, refreshUser } = useAuth();
  const { challenges, userChallenges } = useChallenges();
  const { todayCheckIns, createCheckIn } = useCheckIns();
  
  const [checkInNotes, setCheckInNotes] = useState<{ [key: string]: string }>({});
  const [showCheckInForm, setShowCheckInForm] = useState<string | null>(null);
  const [quickStats, setQuickStats] = useState<QuickStat[]>([]);

  const activeChallenges = challenges.filter(c => userChallenges.includes(c.id));
  
  // Use actual user stats from auth context
  const userStats = {
    level: user?.level || 1,
    totalPoints: user?.totalPoints || 0,
    currentStreak: user?.currentStreak || 0,
    completedChallenges: user?.completedChallenges || 0,
  };

  useEffect(() => {
    // Calculate quick stats
    const stats: QuickStat[] = [
      {
        label: 'This Week',
        value: `${todayCheckIns.filter(ci => ci.completed).length}/${todayCheckIns.length}`,
        change: '+2 from last week',
        trend: 'up'
      },
      {
        label: 'Points Today',
        value: '0', // Would calculate from today's check-ins
        change: 'Complete check-ins to earn',
        trend: 'neutral'
      },
      {
        label: 'Active Challenges',
        value: activeChallenges.length.toString(),
        change: activeChallenges.length > 0 ? 'Keep it up!' : 'Join a challenge',
        trend: activeChallenges.length > 0 ? 'up' : 'neutral'
      }
    ];
    setQuickStats(stats);
  }, [todayCheckIns, activeChallenges]);

  const handleCheckIn = async (checkInItem: any) => {
    try {
      const note = checkInNotes[checkInItem.challengeId] || '';
      await createCheckIn(checkInItem.challengeId, checkInItem.userChallengeId, note);
      
      // Clear the note and close form
      setCheckInNotes(prev => ({ ...prev, [checkInItem.challengeId]: '' }));
      setShowCheckInForm(null);
      
      // Refresh user data to show updated stats
      await refreshUser();
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleNoteChange = (challengeId: string, note: string) => {
    setCheckInNotes(prev => ({ ...prev, [challengeId]: note }));
  };

  const toggleCheckInForm = (challengeId: string) => {
    setShowCheckInForm(showCheckInForm === challengeId ? null : challengeId);
  };

  const completedToday = todayCheckIns.filter(ci => ci.completed).length;
  const totalToday = todayCheckIns.length;
  const progressPercentage = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name || 'Eco Champion'}!</h1>
            <p className="text-emerald-100 text-lg">Ready to make a positive impact today?</p>
            {totalToday > 0 && (
              <div className="mt-4">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-emerald-100">Today's Progress:</span>
                  <span className="font-semibold">{completedToday}/{totalToday} check-ins</span>
                </div>
                <div className="w-64 h-2 bg-white/20 rounded-full">
                  <div 
                    className="h-2 bg-white rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
              <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center">
                <Target className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">{stat.label}</h3>
              <div className={`flex items-center space-x-1 text-xs ${
                stat.trend === 'up' ? 'text-green-600' : 
                stat.trend === 'down' ? 'text-red-600' : 'text-gray-500'
              }`}>
                {stat.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                {stat.trend === 'down' && <TrendingUp className="w-3 h-3 rotate-180" />}
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.change}</div>
          </div>
        ))}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Level</p>
              <p className="text-2xl font-bold text-gray-900">{userStats.level}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Points</p>
              <p className="text-2xl font-bold text-gray-900">{userStats.totalPoints.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Streak</p>
              <p className="text-2xl font-bold text-gray-900">{userStats.currentStreak}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{userStats.completedChallenges}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Check-ins */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Calendar className="w-6 h-6 text-emerald-600" />
          <h2 className="text-xl font-bold text-gray-900">Today's Check-ins</h2>
          {completedToday > 0 && (
            <div className="flex items-center space-x-1 text-emerald-600">
              <Award className="w-4 h-4" />
              <span className="text-sm font-medium">{completedToday} completed!</span>
            </div>
          )}
        </div>
        
        {todayCheckIns.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">No active challenges. Join a challenge to start checking in!</p>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'challenges' }))}
              className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Browse Challenges
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {todayCheckIns.map((checkIn) => (
              <div key={checkIn.challengeId} className="border border-gray-200 rounded-lg p-4 hover:border-emerald-200 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      checkIn.completed ? 'bg-emerald-500' : 'bg-gray-300'
                    }`}>
                      {checkIn.completed && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{checkIn.challengeTitle}</h3>
                      {checkIn.completed && checkIn.note && (
                        <p className="text-sm text-gray-600 mt-1">{checkIn.note}</p>
                      )}
                    </div>
                  </div>
                  
                  {!checkIn.completed && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => toggleCheckInForm(checkIn.challengeId)}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Note</span>
                      </button>
                      <button
                        onClick={() => handleCheckIn(checkIn)}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                      >
                        Check In
                      </button>
                    </div>
                  )}
                  
                  {checkIn.completed && (
                    <div className="flex items-center space-x-2 text-emerald-600">
                      <CheckCircle className="w-5 h-5" />
                      <span className="text-sm font-medium">Completed!</span>
                    </div>
                  )}
                </div>
                
                {/* Check-in form */}
                {showCheckInForm === checkIn.challengeId && !checkIn.completed && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <textarea
                      value={checkInNotes[checkIn.challengeId] || ''}
                      onChange={(e) => handleNoteChange(checkIn.challengeId, e.target.value)}
                      placeholder="Share your experience, challenges, or wins..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                      rows={2}
                    />
                    <div className="flex items-center justify-end space-x-2 mt-2">
                      <button
                        onClick={() => setShowCheckInForm(null)}
                        className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleCheckIn(checkIn)}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                      >
                        Check In
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Challenges */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Your Active Challenges</h2>
          {activeChallenges.length > 0 && (
            <div className="flex items-center space-x-1 text-emerald-600">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">{activeChallenges.length} active</span>
            </div>
          )}
        </div>
        
        {activeChallenges.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to start your eco journey?</h3>
            <p className="text-gray-600 mb-6">Join challenges to track your progress and make a positive impact!</p>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'challenges' }))}
              className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Browse Challenges
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                isActive={true}
                onSelect={onSelectChallenge}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}