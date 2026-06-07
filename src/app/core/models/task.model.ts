export type TaskStatus = 'done' | 'next' | 'late';

export type TaskCategory =
  | 'medication'
  | 'hydration'
  | 'hygiene'
  | 'exercise'
  | 'wellness'
  | 'observation'
  | 'routine'
  | 'exam'
  | 'therapy';

export type TaskPriority = 'normal' | 'attention' | 'priority';

export interface Task {
  id: string;
  elderlyId: string;
  title: string;
  detail: string;
  time: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  icon: string;
  guideId?: string;
  /** Route to navigate when user taps the arrow. */
  guideRoute?: string;
  createdByUserId: string;
  createdAt: string;
  completedByUserId?: string;
  completedAt?: string;
}

/** Payload for creating a new task via the add-task form. */
export interface TaskDraft {
  title: string;
  detail: string;
  time: string;
  category: TaskCategory;
  priority: TaskPriority;
  guideRoute?: string;
}

/** Pre-defined task templates shown in the add-task modal. */
export interface TaskTemplate {
  id: string;
  title: string;
  category: TaskCategory;
  icon: string;
  guideRoute?: string;
}
