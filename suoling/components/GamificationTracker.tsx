import React from 'react';
import { UserStats } from '../types';

interface GamificationTrackerProps {
  stats: UserStats;
  onProfileClick: () => void;
  userAvatar?: string;
}

export const GamificationTracker: React.FC<GamificationTrackerProps> = ({ stats, onProfileClick, userAvatar }) => {
  const avatarUrl = userAvatar || "https://picsum.photos/seed/user/100/100";

  return (
    <div className="w-full flex items-center justify-between bg-white px-6 py-3 shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="flex items-center space-x-2">
        <h1 className="text-xl font-bold tracking-tighter text-soul-500">SOULINGO</h1>
      </div>

      <div className="flex items-center space-x-6">
        {/* Streak Counter */}
        <div className="flex items-center space-x-1 group cursor-help" title="Günlük Seri">
          <span className="text-2xl transition-transform group-hover:scale-110">🔥</span>
          <span className="text-slate-600 font-bold text-lg">{stats.streak}</span>
        </div>

        {/* Gems/Score */}
        <div className="flex items-center space-x-1 group cursor-help" title="Toplam Elmas">
          <span className="text-2xl transition-transform group-hover:scale-110">💎</span>
          <span className="text-primary-600 font-bold text-lg">{stats.score}</span>
        </div>
        
        {/* Avatar/Profile */}
        <button onClick={onProfileClick} className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border-2 border-slate-100 hover:ring-2 hover:ring-soul-500 transition-all">
           <img src={avatarUrl} alt="User" className="w-full h-full object-cover" />
        </button>
      </div>
    </div>
  );
};