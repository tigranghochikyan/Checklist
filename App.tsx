
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Task, Stats } from './types';
import { breakdownTask, getDailyZenTip } from './services/geminiService';
import TaskItem from './components/TaskItem';
import StatsHeader from './components/StatsHeader';
import { Plus, Sparkles, Trophy, ListTodo, Ghost, Trash2, Quote, Search, Volume2, VolumeX, CheckSquare } from 'lucide-react';

declare global {
  interface Window {
    confetti: any;
  }
}

const CATEGORIES: Task['category'][] = ['General', 'Work', 'Personal', 'Health', 'Urgent'];
const TIME_OPTIONS = [
  { label: 'No Limit', days: null },
  { label: 'Today', days: 1 },
  { label: '3 Days', days: 3 },
  { label: '7 Days', days: 7 },
];

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zen_tasks_v4');
    return saved ? JSON.parse(saved) : [];
  });

  const [stats, setStats] = useState<Stats>(() => {
    const saved = localStorage.getItem('zen_stats_v4');
    return saved ? JSON.parse(saved) : { totalCompleted: 0, currentStreak: 0, level: 1 };
  });

  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<Task['category']>('General');
  const [selectedDays, setSelectedDays] = useState<number | null>(null);
  const [zenTip, setZenTip] = useState<string>('Loading your daily motivation...');
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('zen_tasks_v4', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('zen_stats_v4', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    getDailyZenTip().then(setZenTip);
  }, []);

  const playPopSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error('Audio play failed', e);
    }
  }, [soundEnabled]);

  const addTask = useCallback((text: string, isAIGenerated = false, category: Task['category'] = 'General', days: number | null = null) => {
    if (!text.trim()) return;
    
    let deadline: number | undefined;
    if (days !== null) {
      const date = new Date();
      date.setHours(23, 59, 59, 999);
      date.setDate(date.getDate() + (days - 1));
      deadline = date.getTime();
    }

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      text: text.trim(),
      completed: false,
      createdAt: Date.now(),
      deadline,
      priority: 'medium',
      category: category || selectedCategory,
      isAIGenerated,
      alreadyCounted: false
    };
    setTasks(prev => [newTask, ...prev]);
    setInput('');
  }, [selectedCategory]);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      return prev.map(t => {
        if (t.id === id) {
          const isCompleting = !t.completed;
          
          if (isCompleting) {
            playPopSound();
            window.confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.7 },
              colors: ['#6366f1', '#10b981', '#f59e0b']
            });

            if (!t.alreadyCounted) {
              setStats(s => {
                const newTotal = s.totalCompleted + 1;
                const newLevel = Math.floor(newTotal / 10) + 1;
                return { ...s, totalCompleted: newTotal, level: newLevel };
              });
              return { ...t, completed: true, alreadyCounted: true };
            }
          }
          return { ...t, completed: isCompleting };
        }
        return t;
      });
    });
  }, [playPopSound]);

  const editTask = useCallback((id: string, newText: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const markAllDone = () => {
    tasks.forEach(t => {
      if (!t.completed) toggleTask(t.id);
    });
  };

  const handleAIDecomposition = async () => {
    if (!input.trim()) {
      inputRef.current?.focus();
      return;
    }
    setIsBreakingDown(true);
    const subtasks = await breakdownTask(input);
    subtasks.forEach(st => addTask(st, true, selectedCategory, selectedDays));
    setIsBreakingDown(false);
    setInput('');
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = activeFilter === 'All' || t.category === activeFilter;
      return matchesSearch && matchesFilter;
    }).sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.deadline && b.deadline) return a.deadline - b.deadline;
      if (a.deadline) return -1;
      if (b.deadline) return 1;
      return b.createdAt - a.createdAt;
    });
  }, [tasks, searchQuery, activeFilter]);

  return (
    <div className="min-h-screen pb-48 px-4 md:px-0 bg-[#fbfcfd]">
      <div className="max-w-2xl mx-auto pt-10">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">ZenCheck</h1>
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl transition-all ${soundEnabled ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 bg-slate-100'}`}
            >
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={markAllDone}
              className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl hover:bg-emerald-100 transition-colors flex items-center gap-2"
            >
              <CheckSquare size={14} />
              Finish All
            </button>
          </div>
        </div>

        {/* Daily Tip */}
        <div className="mb-8 bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-100 relative overflow-hidden group">
          <Quote className="absolute -right-6 -bottom-6 w-40 h-40 text-indigo-500 opacity-20 group-hover:scale-110 transition-transform duration-1000" />
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200 mb-3">Today's Wisdom</p>
            <p className="text-2xl font-semibold leading-relaxed">"{zenTip}"</p>
          </div>
        </div>

        <StatsHeader stats={stats} />

        {/* Filters and Search */}
        <div className="space-y-4 mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {['All', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                  activeFilter === cat 
                  ? 'bg-slate-900 text-white shadow-lg' 
                  : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your goals..."
              className="w-full bg-white border border-slate-100 outline-none py-4 pl-14 pr-6 rounded-[1.5rem] text-slate-800 font-bold shadow-sm focus:ring-4 focus:ring-indigo-50/50 transition-all"
            />
          </div>
        </div>

        {/* Action Center (Adding Tasks) */}
        <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 mb-8 space-y-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  selectedCategory === cat 
                  ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                  : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask(input, false, selectedCategory, selectedDays)}
              placeholder={`Create a ${selectedCategory.toLowerCase()} task...`}
              className="w-full bg-slate-50 border-none outline-none py-5 px-6 rounded-3xl text-slate-800 placeholder:text-slate-400 font-bold text-xl transition-all focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 p-1 bg-slate-50 rounded-2xl">
              {TIME_OPTIONS.map(opt => (
                <button
                  key={opt.label}
                  onClick={() => setSelectedDays(opt.days)}
                  className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    selectedDays === opt.days 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleAIDecomposition}
                disabled={isBreakingDown}
                className="p-4 bg-indigo-50 text-indigo-600 rounded-[1.25rem] hover:bg-indigo-100 transition-all active:scale-95 disabled:opacity-50"
              >
                {isBreakingDown ? <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" /> : <Sparkles className="w-6 h-6" />}
              </button>
              <button
                onClick={() => addTask(input, false, selectedCategory, selectedDays)}
                className="px-6 py-4 bg-indigo-600 text-white rounded-[1.25rem] hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100 flex items-center gap-2 font-black uppercase text-sm tracking-widest"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
              <ListTodo className="w-4 h-4" />
              {activeFilter} Journey
            </h3>
            {tasks.some(t => t.completed) && (
              <button 
                onClick={clearCompleted}
                className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Clear Completed
              </button>
            )}
          </div>

          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 group">
                <Ghost className="w-20 h-20 mx-auto mb-6 text-slate-100 group-hover:text-indigo-100 group-hover:animate-bounce transition-colors" />
                <p className="text-slate-400 font-bold text-xl">{searchQuery ? "No matches found." : "This path is clear."}</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onDelete={deleteTask}
                  onEdit={(text) => editTask(task.id, text)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Floating Level Meter */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-10 py-6 rounded-[3rem] shadow-2xl flex items-center gap-8 z-50 border border-slate-800 backdrop-blur-xl bg-opacity-90 hover:scale-[1.02] transition-transform">
        <div className="flex flex-col items-center">
          <div className="bg-indigo-500 p-3 rounded-2xl shadow-lg mb-1">
            <Trophy className="w-7 h-7 text-white" />
          </div>
          <span className="text-[10px] font-black text-indigo-300 uppercase">LVL {stats.level}</span>
        </div>
        <div className="h-12 w-[1px] bg-slate-700"></div>
        <div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mb-1">Total Accomplished</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black tabular-nums tracking-tighter">{stats.totalCompleted}</p>
            <span className="text-slate-500 font-bold uppercase text-xs">Smashed</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
