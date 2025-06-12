import React from 'react';
import { Calendar, Users, Star, Zap } from 'lucide-react';
import { Challenge } from '../types';

interface ChallengeCardProps {
  challenge: Challenge;
  isActive?: boolean;
  onSelect: (challenge: Challenge) => void;
  onJoin?: (challengeId: string) => void;
}

const categoryColors = {
  waste: 'bg-red-100 text-red-800',
  energy: 'bg-yellow-100 text-yellow-800',
  transport: 'bg-blue-100 text-blue-800',
  food: 'bg-green-100 text-green-800',
  water: 'bg-cyan-100 text-cyan-800',
  general: 'bg-purple-100 text-purple-800',
};

const difficultyColors = {
  easy: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  hard: 'bg-red-100 text-red-800',
};

export default function ChallengeCard({ challenge, isActive, onSelect, onJoin }: ChallengeCardProps) {
  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
      onClick={() => onSelect(challenge)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[challenge.category]}`}>
            {challenge.category}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${difficultyColors[challenge.difficulty]}`}>
            {challenge.difficulty}
          </span>
          {challenge.trending && (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 flex items-center space-x-1">
              <Zap className="w-3 h-3" />
              <span>Trending</span>
            </span>
          )}
        </div>
        {isActive && (
          <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
        )}
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">{challenge.title}</h3>
      <p className="text-gray-600 mb-4 line-clamp-2">{challenge.description}</p>

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-1">
          <Calendar className="w-4 h-4" />
          <span>{challenge.duration} days</span>
        </div>
        <div className="flex items-center space-x-1">
          <Users className="w-4 h-4" />
          <span>{challenge.participants.toLocaleString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Star className="w-4 h-4" />
          <span>{challenge.points} pts</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {challenge.tags.slice(0, 3).map((tag, index) => (
          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs">
            #{tag}
          </span>
        ))}
      </div>

      {!isActive && onJoin && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onJoin(challenge.id);
          }}
          className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors duration-200"
        >
          Join Challenge
        </button>
      )}

      {isActive && (
        <div className="bg-emerald-50 text-emerald-700 py-3 px-4 rounded-lg text-center font-semibold">
          Challenge Active
        </div>
      )}
    </div>
  );
}