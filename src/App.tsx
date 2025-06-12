import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthForm from './components/AuthForm';
import LoadingSpinner from './components/LoadingSpinner';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import ChallengeList from './components/ChallengeList';
import ChallengeDetail from './components/ChallengeDetail';
import Leaderboard from './components/Leaderboard';
import Social from './components/Social';
import Profile from './components/Profile';
import { Challenge } from './types';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  // Listen for navigation events from other components
  useEffect(() => {
    const handleNavigate = (event: CustomEvent) => {
      setActiveTab(event.detail);
      setSelectedChallenge(null);
    };

    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('navigate', handleNavigate as EventListener);
  }, []);

  const handleSelectChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
  };

  const handleBackFromChallenge = () => {
    setSelectedChallenge(null);
  };

  const renderContent = () => {
    if (selectedChallenge) {
      return (
        <ChallengeDetail 
          challenge={selectedChallenge} 
          onBack={handleBackFromChallenge}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onSelectChallenge={handleSelectChallenge} />;
      case 'challenges':
        return <ChallengeList onSelectChallenge={handleSelectChallenge} />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'social':
        return <Social />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard onSelectChallenge={handleSelectChallenge} />;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <AuthForm />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Main Content */}
      <div className="md:ml-64 min-h-screen">
        <main className="p-4 md:p-8 pb-20 md:pb-8 pt-20 md:pt-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;