
import React from 'react';
import { Stats } from '../types';
import { Zap, Target, Star, Flame } from 'lucide-react';

interface StatsHeaderProps {
  stats: Stats;
}

const StatsHeader: React.FC<StatsHeaderProps> = ({ stats }) => {
  const tasksInLevel = 10;
  const progressToNextLevel = (stats.totalCompleted % tasksInLevel) * (100 / tasksInLevel);
  const tasksLeft = tasksInLevel - (stats.totalCompleted % tasksInLevel);

  return (
    <div className="mb-8 space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <StatCard 
          icon={<Zap className="w-5 h-5 text-indigo-500" />} 
          label="Smashed" 
          value={stats.totalCompleted.toString()} 
        />
        <StatCard 
          icon={<Star className="w-5 h-5 text-amber-500" />} 
          label="Rank" 
          value={`Lv. ${stats.level}`} 
        />
        <StatCard 
          icon={<Flame className="w-5 h-5 text-orange-500" />} 
          label="Next In" 
          value={tasksLeft.toString()} 
        />
      </div>

      <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-xl">
              <Target className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-black text-slate-800 uppercase tracking-tight">Mastery Progress</span>
          </div>
          <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            {Math.round(progressToNextLevel)}%
          </span>
        </div>
        
        <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            style={{ width: `${progressToNextLevel}%` }} 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-full transition-all duration-1000 cubic-bezier(0.34, 1.56, 0.64, 1)"
          >
            <div className="absolute top-0 right-0 h-full w-4 bg-white/20 animate-pulse"></div>
          </div>
        </div>
        
        <p className="mt-3 text-[10px] font-bold text-slate-400 text-center uppercase tracking-[0.2em]">
          Complete {tasksLeft} more tasks to reach Level {stats.level + 1}
        </p>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string }> = ({ icon, label, value }) => (
  <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md hover:border-indigo-100 group">
    <div className="mb-3 p-2 w-fit bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-colors">{icon}</div>
    <p className="text-xl font-black text-slate-900 leading-none mb-1 tabular-nums tracking-tighter">{value}</p>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
  </div>
);

export default StatsHeader;
