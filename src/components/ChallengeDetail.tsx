import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Users, Star, CheckCircle, Camera, Share2, Trophy } from 'lucide-react';
import { Challenge } from '../types';
import { useCheckIns } from '../hooks/useCheckIns';
import { useChallenges } from '../hooks/useChallenges';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface ChallengeDetailProps {
  challenge: Challenge;
  onBack: () => void;
}

interface UserChallengeProgress {
  id: string;
  currentDay: number;
  totalDays: number;
  completed: boolean;
  pointsEarned: number;
  startDate: string;
}

export default function ChallengeDetail({ challenge, onBack }: ChallengeDetailProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [checkInNote, setCheckInNote] = useState('');
  const [progress, setProgress] = useState<UserChallengeProgress | null>(null);
  const [checkInHistory, setCheckInHistory] = useState<any[]>([]);
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  
  const { user } = useAuth();
  const { createCheckIn } = useCheckIns();
  const { joinChallenge, userChallenges } = useChallenges();

  useEffect(() => {
    if (user) {
      loadUserProgress();
      loadCheckInHistory();
      setHasJoined(userChallenges.includes(challenge.id));
    }
  }, [user, challenge.id, userChallenges]);

  const loadUserProgress = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', user.id)
        .eq('challenge_id', challenge.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading progress:', error);
        return;
      }

      if (data) {
        setProgress({
          id: data.id,
          currentDay: data.current_day,
          totalDays: challenge.duration,
          completed: data.completed,
          pointsEarned: data.points_earned,
          startDate: data.start_date,
        });
      }
    } catch (error) {
      console.error('Error loading user progress:', error);
    }
  };

  const loadCheckInHistory = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('check_ins')
        .select('*')
        .eq('user_id', user.id)
        .eq('challenge_id', challenge.id)
        .order('date', { ascending: false });

      if (error) {
        console.error('Error loading check-in history:', error);
        return;
      }

      setCheckInHistory(data || []);
    } catch (error) {
      console.error('Error loading check-in history:', error);
    }
  };

  const handleJoinChallenge = async () => {
    if (!user) return;

    setIsJoining(true);
    try {
      await joinChallenge(challenge.id);
      setHasJoined(true);
      await loadUserProgress();
    } catch (error) {
      console.error('Error joining challenge:', error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleCheckIn = async () => {
    if (!user || !progress) return;

    try {
      await createCheckIn(challenge.id, progress.id, checkInNote);
      setCheckInNote('');
      await loadUserProgress();
      await loadCheckInHistory();
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const progressPercentage = progress ? (progress.currentDay / progress.totalDays) * 100 : 0;
  const todayDate = new Date().toISOString().split('T')[0];
  const todayCheckIn = checkInHistory.find(ci => ci.date === todayDate);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'progress', label: 'My Progress' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{challenge.title}</h1>
          <p className="text-gray-600 mt-1">{challenge.description}</p>
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Share2 className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Challenge Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-sm text-gray-500">Duration</p>
              <p className="font-bold text-gray-900">{challenge.duration} days</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm text-gray-500">Participants</p>
              <p className="font-bold text-gray-900">{challenge.participants.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="text-sm text-gray-500">Points</p>
              <p className="font-bold text-gray-900">{challenge.points}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm text-gray-500">Difficulty</p>
              <p className="font-bold text-gray-900 capitalize">{challenge.difficulty}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Join Challenge Button */}
      {!hasJoined && user && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to take on this challenge?</h3>
          <p className="text-gray-600 mb-4">Join now and start making a positive impact!</p>
          <button
            onClick={handleJoinChallenge}
            disabled={isJoining}
            className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isJoining ? 'Joining...' : 'Join Challenge'}
          </button>
        </div>
      )}

      {/* Progress Bar */}
      {progress && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Challenge Progress</h3>
            <span className="text-sm text-gray-500">Day {progress.currentDay} of {progress.totalDays}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{progressPercentage.toFixed(1)}% Complete</span>
            <div className="flex items-center space-x-4">
              <span className="text-emerald-600 font-medium">{progress.pointsEarned} points earned</span>
              {progress.completed && (
                <div className="flex items-center space-x-1 text-green-600">
                  <Trophy className="w-4 h-4" />
                  <span className="font-medium">Completed!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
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
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Challenge Rules</h4>
                {challenge.rules.length > 0 ? (
                  <ul className="space-y-2">
                    {challenge.rules.map((rule, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{rule}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">No specific rules defined for this challenge.</p>
                )}
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Tips for Success</h4>
                {challenge.tips.length > 0 ? (
                  <ul className="space-y-2">
                    {challenge.tips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <Star className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">No tips provided for this challenge.</p>
                )}
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Tags</h4>
                {challenge.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {challenge.tags.map((tag, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No tags assigned to this challenge.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-6">
              {!hasJoined ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Join this challenge to track your progress!</p>
                </div>
              ) : (
                <>
                  {/* Today's Check-in */}
                  {!todayCheckIn && progress && !progress.completed && (
                    <div className="bg-emerald-50 rounded-lg p-4">
                      <h4 className="text-lg font-semibold text-emerald-900 mb-2">Today's Check-in</h4>
                      <p className="text-emerald-700 mb-4">How did you do with your challenge today?</p>
                      
                      <textarea
                        value={checkInNote}
                        onChange={(e) => setCheckInNote(e.target.value)}
                        placeholder="Share your experience, challenges, or wins..."
                        className="w-full p-3 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 mb-4"
                        rows={3}
                      />
                      
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={handleCheckIn}
                          className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Check In Success</span>
                        </button>
                        <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                          <Camera className="w-4 h-4" />
                          <span>Add Photo</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Already checked in today */}
                  {todayCheckIn && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h4 className="text-lg font-semibold text-green-900">Checked in for today!</h4>
                      </div>
                      {todayCheckIn.note && (
                        <p className="text-green-700">{todayCheckIn.note}</p>
                      )}
                    </div>
                  )}
                  
                  {/* Check-in History */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Check-in History</h4>
                    {checkInHistory.length > 0 ? (
                      <div className="space-y-3">
                        {checkInHistory.map((checkIn, index) => (
                          <div key={checkIn.id} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-gray-900">
                                  {new Date(checkIn.date).toLocaleDateString()}
                                </span>
                                <span className="text-sm text-gray-500">
                                  {new Date(checkIn.created_at).toLocaleTimeString()}
                                </span>
                              </div>
                              {checkIn.note && (
                                <p className="text-gray-700">{checkIn.note}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">No check-ins yet. Start your first check-in today!</p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'community' && (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Community Features Coming Soon!</h3>
              <p className="text-gray-500 mb-4">Connect with other participants, share progress, and motivate each other.</p>
              <div className="bg-gray-50 rounded-lg p-4 text-left">
                <h4 className="font-semibold text-gray-900 mb-2">Planned Features:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• View other participants' progress</li>
                  <li>• Share photos and updates</li>
                  <li>• Comment and encourage others</li>
                  <li>• Form challenge groups</li>
                  <li>• Leaderboards for this challenge</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}