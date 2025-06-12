import React, { useState } from 'react';
import { Search, Filter, Plus, X, Save } from 'lucide-react';
import ChallengeCard from './ChallengeCard';
import { Challenge } from '../types';
import { useChallenges } from '../hooks/useChallenges';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface ChallengeListProps {
  onSelectChallenge: (challenge: Challenge) => void;
}

export default function ChallengeList({ onSelectChallenge }: ChallengeListProps) {
  const { challenges, userChallenges, joinChallenge, refetch } = useChallenges();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [newChallenge, setNewChallenge] = useState({
    title: '',
    description: '',
    category: 'general' as const,
    difficulty: 'easy' as const,
    duration: 7,
    points: 100,
    tags: '',
    rules: '',
    tips: '',
  });

  const categories = ['all', 'waste', 'energy', 'transport', 'food', 'water', 'general'];
  const difficulties = ['all', 'easy', 'medium', 'hard'];

  const filteredChallenges = challenges.filter(challenge => {
    const matchesSearch = challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         challenge.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || challenge.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || challenge.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const trendingChallenges = filteredChallenges.filter(c => c.trending);
  const otherChallenges = filteredChallenges.filter(c => !c.trending);

  const handleJoinChallenge = async (challengeId: string) => {
    try {
      await joinChallenge(challengeId);
    } catch (error) {
      console.error('Failed to join challenge:', error);
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setCreateError('You must be logged in to create a challenge');
      return;
    }

    // Validate required fields
    if (!newChallenge.title.trim()) {
      setCreateError('Title is required');
      return;
    }

    if (!newChallenge.description.trim()) {
      setCreateError('Description is required');
      return;
    }

    if (newChallenge.duration < 1 || newChallenge.duration > 365) {
      setCreateError('Duration must be between 1 and 365 days');
      return;
    }

    if (newChallenge.points < 10 || newChallenge.points > 1000) {
      setCreateError('Points must be between 10 and 1000');
      return;
    }

    setIsCreating(true);
    setCreateError(null);

    try {
      // Process arrays with better error handling
      const tagsArray = newChallenge.tags 
        ? newChallenge.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
        : [];
      
      const rulesArray = newChallenge.rules 
        ? newChallenge.rules.split('\n').map(rule => rule.trim()).filter(rule => rule.length > 0)
        : [];
      
      const tipsArray = newChallenge.tips 
        ? newChallenge.tips.split('\n').map(tip => tip.trim()).filter(tip => tip.length > 0)
        : [];

      console.log('Creating challenge with user ID:', user.id);

      // First, verify the user exists in the profiles table
      const { data: profileCheck, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      if (profileError || !profileCheck) {
        console.error('Profile check failed:', profileError);
        throw new Error('User profile not found. Please try logging out and back in.');
      }

      console.log('Profile verified, creating challenge...');

      // Create the challenge with the user's ID
      const challengeData = {
        title: newChallenge.title.trim(),
        description: newChallenge.description.trim(),
        category: newChallenge.category,
        difficulty: newChallenge.difficulty,
        duration: newChallenge.duration,
        points: newChallenge.points,
        tags: tagsArray,
        rules: rulesArray,
        tips: tipsArray,
        participants: 0,
        trending: false,
        created_by: user.id, // Include the user ID since we verified the profile exists
      };

      console.log('Inserting challenge data:', challengeData);

      const { data, error } = await supabase
        .from('challenges')
        .insert(challengeData)
        .select()
        .single();

      if (error) {
        console.error('Supabase error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        
        // Handle specific error cases
        if (error.code === '23503') {
          throw new Error('Database reference error. Please ensure your profile is properly set up.');
        } else if (error.code === '23514') {
          throw new Error('Invalid category or difficulty selected. Please check your inputs.');
        } else if (error.message.includes('duplicate')) {
          throw new Error('A challenge with this title already exists.');
        } else if (error.code === '42501') {
          throw new Error('Permission denied. Please check your account permissions.');
        } else {
          throw new Error(`Database error: ${error.message}`);
        }
      }

      if (!data) {
        throw new Error('Challenge was not created properly - no data returned');
      }

      console.log('Challenge created successfully:', data);

      // Reset form and close modal
      setNewChallenge({
        title: '',
        description: '',
        category: 'general',
        difficulty: 'easy',
        duration: 7,
        points: 100,
        tags: '',
        rules: '',
        tips: '',
      });
      setShowCreateForm(false);
      
      // Refresh challenges list
      await refetch();
      
    } catch (error) {
      console.error('Error creating challenge:', error);
      setCreateError(error instanceof Error ? error.message : 'Failed to create challenge. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCancelCreate = () => {
    if (isCreating) {
      // If currently creating, don't allow cancel to prevent stuck state
      return;
    }
    
    setShowCreateForm(false);
    setCreateError(null);
    setIsCreating(false);
    setNewChallenge({
      title: '',
      description: '',
      category: 'general',
      difficulty: 'easy',
      duration: 7,
      points: 100,
      tags: '',
      rules: '',
      tips: '',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Discover Challenges</h1>
          <p className="text-gray-600 mt-2">Find your next eco-friendly adventure</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Create Challenge</span>
        </button>
      </div>

      {/* Create Challenge Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Create New Challenge</h2>
                <button
                  onClick={handleCancelCreate}
                  disabled={isCreating}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              {createError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{createError}</p>
                  <button
                    onClick={() => setCreateError(null)}
                    className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <form onSubmit={handleCreateChallenge} className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Challenge Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={newChallenge.title}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, title: e.target.value }))}
                    required
                    disabled={isCreating}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Enter challenge title"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    id="description"
                    value={newChallenge.description}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, description: e.target.value }))}
                    required
                    disabled={isCreating}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Describe your challenge"
                    maxLength={500}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      id="category"
                      value={newChallenge.category}
                      onChange={(e) => setNewChallenge(prev => ({ ...prev, category: e.target.value as any }))}
                      disabled={isCreating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="general">General</option>
                      <option value="waste">Waste</option>
                      <option value="energy">Energy</option>
                      <option value="transport">Transport</option>
                      <option value="food">Food</option>
                      <option value="water">Water</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty *
                    </label>
                    <select
                      id="difficulty"
                      value={newChallenge.difficulty}
                      onChange={(e) => setNewChallenge(prev => ({ ...prev, difficulty: e.target.value as any }))}
                      disabled={isCreating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (days) *
                    </label>
                    <input
                      type="number"
                      id="duration"
                      value={newChallenge.duration}
                      onChange={(e) => setNewChallenge(prev => ({ ...prev, duration: parseInt(e.target.value) || 7 }))}
                      min="1"
                      max="365"
                      required
                      disabled={isCreating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="points" className="block text-sm font-medium text-gray-700 mb-2">
                    Points Reward *
                  </label>
                  <input
                    type="number"
                    id="points"
                    value={newChallenge.points}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, points: parseInt(e.target.value) || 100 }))}
                    min="10"
                    max="1000"
                    required
                    disabled={isCreating}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="tags"
                    value={newChallenge.tags}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, tags: e.target.value }))}
                    disabled={isCreating}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="sustainable, eco-friendly, green"
                  />
                </div>

                <div>
                  <label htmlFor="rules" className="block text-sm font-medium text-gray-700 mb-2">
                    Rules (one per line)
                  </label>
                  <textarea
                    id="rules"
                    value={newChallenge.rules}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, rules: e.target.value }))}
                    disabled={isCreating}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Rule 1&#10;Rule 2&#10;Rule 3"
                  />
                </div>

                <div>
                  <label htmlFor="tips" className="block text-sm font-medium text-gray-700 mb-2">
                    Tips for Success (one per line)
                  </label>
                  <textarea
                    id="tips"
                    value={newChallenge.tips}
                    onChange={(e) => setNewChallenge(prev => ({ ...prev, tips: e.target.value }))}
                    disabled={isCreating}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Tip 1&#10;Tip 2&#10;Tip 3"
                  />
                </div>

                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancelCreate}
                    disabled={isCreating}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreating ? 'Creating...' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || !newChallenge.title.trim() || !newChallenge.description.trim()}
                    className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Create Challenge</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search challenges..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          
          <div className="flex space-x-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
            
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty === 'all' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Trending Challenges */}
      {trendingChallenges.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <span>🔥 Trending Challenges</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                isActive={userChallenges.includes(challenge.id)}
                onSelect={onSelectChallenge}
                onJoin={!userChallenges.includes(challenge.id) ? handleJoinChallenge : undefined}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Challenges */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">All Challenges ({otherChallenges.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherChallenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              isActive={userChallenges.includes(challenge.id)}
              onSelect={onSelectChallenge}
              onJoin={!userChallenges.includes(challenge.id) ? handleJoinChallenge : undefined}
            />
          ))}
        </div>
      </div>

      {filteredChallenges.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No challenges found matching your criteria.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
            }}
            className="mt-4 text-emerald-600 hover:text-emerald-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}