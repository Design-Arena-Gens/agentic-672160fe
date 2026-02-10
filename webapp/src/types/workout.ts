export type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface WorkoutBlock {
  id: string;
  name: string;
  focus: "Strength" | "Cardio" | "Mobility" | "Recovery" | "Skill" | "Hybrid";
  duration: number; // minutes
  intensity: "Low" | "Moderate" | "High";
  location: string;
  notes?: string;
  equipment: string[];
}

export type DailyPlan = WorkoutBlock[];

export type WeeklySchedule = Record<DayKey, DailyPlan>;

export interface WeeklyGoal {
  targetMinutes: number;
  focusArea: string;
  trainingCycle: "Base" | "Build" | "Peak" | "Deload";
}

export interface PlannerState {
  schedule: WeeklySchedule;
  weeklyGoal: WeeklyGoal;
  activeDay: DayKey;
}

export interface WorkoutTemplate {
  label: string;
  focus: WorkoutBlock["focus"];
  intensity: WorkoutBlock["intensity"];
  duration: number;
  equipment: string[];
  location: string;
  notes?: string;
}

export const dayLabels: Record<DayKey, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

export const dayFullLabels: Record<DayKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export const focusColors: Record<WorkoutBlock["focus"], string> = {
  Strength: "from-rose-500 to-rose-400",
  Cardio: "from-sky-500 to-sky-400",
  Mobility: "from-emerald-500 to-emerald-400",
  Recovery: "from-amber-500 to-amber-400",
  Skill: "from-violet-500 to-violet-400",
  Hybrid: "from-slate-500 to-slate-400",
};
