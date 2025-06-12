export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: 'waste' | 'energy' | 'transport' | 'food' | 'water' | 'general';
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number; // days
  points: number;
  participants: number;
  trending: boolean;
  tags: string[];
  createdBy: string;
  rules: string[];
  tips: string[];
}

export interface UserProgress {
  challengeId: string;
  userId: string;
  startDate: string;
  currentDay: number;
  completed: boolean;
  streak: number;
  checkIns: CheckIn[];
  points: number;
}

export interface CheckIn {
  date: string;
  success: boolean;
  note?: string;
  photo?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  level: number;
  totalPoints: number;
  completedChallenges: number;
  currentStreak: number;
  longestStreak: number;
  badges: Badge[];
  friends: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}