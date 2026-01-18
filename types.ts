
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  deadline?: number; // Optional timestamp for when the task is due
  priority: 'low' | 'medium' | 'high';
  category: 'General' | 'Work' | 'Personal' | 'Health' | 'Urgent';
  isAIGenerated?: boolean;
  alreadyCounted?: boolean; // Prevents double-counting for stats
}

export interface Stats {
  totalCompleted: number;
  currentStreak: number;
  level: number;
}
