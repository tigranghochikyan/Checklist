
import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { Check, Trash2, Sparkles, Pencil, X, Save, Clock, Calendar, AlertCircle, Copy, CheckCircle2 } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (text: string) => void;
}

const CATEGORY_COLORS: Record<Task['category'], string> = {
  General: 'bg-slate-100 text-slate-600',
  Work: 'bg-indigo-100 text-indigo-600',
  Personal: 'bg-purple-100 text-purple-600',
  Health: 'bg-emerald-100 text-emerald-600',
  Urgent: 'bg-rose-100 text-rose-600'
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [copied, setCopied] = useState(false);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const isRecentlyAdded = Date.now() - task.createdAt < 120000; // 2 minutes
    if (isRecentlyAdded) {
      setIsNew(true);
      const timer = setTimeout(() => setIsNew(false), 30000);
      return () => clearTimeout(timer);
    }
  }, [task.createdAt]);

  const handleSave = () => {
    if (editText.trim()) {
      onEdit(editText.trim());
      setIsEditing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(task.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDeadlineInfo = () => {
    if (!task.deadline || task.completed) return null;
    const now = Date.now();
    const diff = task.deadline - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return { label: 'Overdue', color: 'bg-rose-500 text-white', icon: <AlertCircle size={10} /> };
    if (days === 0) return { label: 'Today', color: 'bg-amber-500 text-white', icon: <Clock size={10} /> };
    if (days === 1) return { label: 'Tomorrow', color: 'bg-amber-400 text-slate-900', icon: <Clock size={10} /> };
    return { label: `${days}d Left`, color: 'bg-indigo-50 text-indigo-600', icon: <Calendar size={10} /> };
  };

  const deadlineInfo = getDeadlineInfo();

  return (
    <div className={`
      group relative flex items-center gap-5 p-6 bg-white rounded-[2.5rem] border transition-all duration-500 task-enter
      ${task.completed ? 'border-transparent bg-slate-50/70 opacity-60 scale-[0.98]' : 'border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-indigo-100/30 hover:border-indigo-100 hover:-translate-y-1'}
    `}>
      <button
        onClick={() => onToggle(task.id)}
        className={`
          flex-shrink-0 w-10 h-10 rounded-[1.25rem] border-2 flex items-center justify-center transition-all duration-300
          ${task.completed 
            ? 'bg-indigo-600 border-indigo-600 text-white' 
            : 'border-slate-200 hover:border-indigo-500 text-transparent hover:scale-110 active:scale-90'}
        `}
      >
        <Check className={`w-6 h-6 transition-all duration-500 ${task.completed ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
      </button>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <div className="flex items-center gap-3">
            <input
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="w-full bg-slate-50 border-none outline-none py-2 px-4 rounded-xl text-lg font-bold text-slate-800"
            />
            <button onClick={handleSave} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors"><Save size={20} /></button>
            <button onClick={() => setIsEditing(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors"><X size={20} /></button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {isNew && !task.completed && (
                <span className="animate-pulse bg-emerald-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-tighter">New</span>
              )}
              <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg ${CATEGORY_COLORS[task.category]}`}>
                {task.category}
              </span>
              {deadlineInfo && (
                <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm ${deadlineInfo.color}`}>
                  {deadlineInfo.icon}
                  {deadlineInfo.label}
                </span>
              )}
              {task.isAIGenerated && (
                <span className="bg-indigo-50 text-indigo-500 p-1 rounded-lg" title="AI Generated">
                  <Sparkles size={12} />
                </span>
              )}
            </div>
            <p 
              onClick={() => !task.completed && setIsEditing(true)}
              className={`
                text-xl font-bold transition-all duration-500 cursor-text leading-tight
                ${task.completed ? 'text-slate-400 line-through decoration-indigo-300' : 'text-slate-800'}
              `}
            >
              {task.text}
            </p>
          </>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
        <button
          onClick={handleCopy}
          className={`p-2.5 rounded-2xl transition-all ${copied ? 'text-emerald-500 bg-emerald-50' : 'text-slate-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
          title="Copy text"
        >
          {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
        </button>
        {!task.completed && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all"
          >
            <Pencil size={18} />
          </button>
        )}
        <button
          onClick={() => onDelete(task.id)}
          className="p-2.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
