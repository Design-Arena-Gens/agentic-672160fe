"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import {
  DayKey,
  PlannerState,
  WeeklyGoal,
  WeeklySchedule,
  WorkoutBlock,
  dayFullLabels,
} from "@/types/workout";

const STORAGE_KEY = "mobile-workout-planner-v1";

const defaultSchedule = (): WeeklySchedule => ({
  monday: [],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
  sunday: [],
});

const defaultGoal: WeeklyGoal = {
  targetMinutes: 300,
  focusArea: "Full Body Strength",
  trainingCycle: "Build",
};

type UsePlanner = {
  state: PlannerState;
  metrics: {
    totalMinutes: number;
    averageDuration: number;
    focusBreakdown: Record<string, number>;
    longestDay: { day: DayKey; minutes: number } | null;
  };
  actions: {
    setActiveDay: (day: DayKey) => void;
    addWorkout: (day: DayKey, block: Omit<WorkoutBlock, "id">) => void;
    updateWorkout: (
      day: DayKey,
      blockId: string,
      changes: Partial<WorkoutBlock>,
    ) => void;
    removeWorkout: (day: DayKey, blockId: string) => void;
    updateGoal: (goal: Partial<WeeklyGoal>) => void;
    loadTemplate: (template: WeeklySchedule) => void;
  };
};

const deserializeState = (raw: string | null): PlannerState | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PlannerState;
    if (!parsed?.schedule) return null;
    return {
      schedule: { ...defaultSchedule(), ...parsed.schedule },
      weeklyGoal: { ...defaultGoal, ...parsed.weeklyGoal },
      activeDay: parsed.activeDay ?? "monday",
    } satisfies PlannerState;
  } catch (error) {
    console.warn("Failed to parse planner state", error);
    return null;
  }
};

export const useWorkoutPlanner = (): UsePlanner => {
  const [state, setState] = useState<PlannerState>(() => ({
    schedule: defaultSchedule(),
    weeklyGoal: defaultGoal,
    activeDay: "monday",
  }));

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = deserializeState(window.localStorage.getItem(STORAGE_KEY));
    if (stored) {
      startTransition(() => {
        setState(stored);
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const metrics = useMemo(() => {
    const totalMinutes = (Object.keys(state.schedule) as DayKey[]).reduce(
      (acc, day) =>
        acc + state.schedule[day].reduce((sum, block) => sum + block.duration, 0),
      0,
    );

    const focusBreakdown = (Object.keys(state.schedule) as DayKey[]).reduce(
      (map, day) => {
        state.schedule[day].forEach(({ focus, duration }) => {
          map[focus] = (map[focus] ?? 0) + duration;
        });
        return map;
      },
      {} as Record<string, number>,
    );

    const dayTotals = (Object.keys(state.schedule) as DayKey[]).map((day) => ({
      day,
      minutes: state.schedule[day].reduce(
        (sum, block) => sum + block.duration,
        0,
      ),
    }));

    const longestDay = dayTotals.reduce<{
      day: DayKey;
      minutes: number;
    } | null>((acc, current) => {
      if (!acc || current.minutes > acc.minutes) {
        return current;
      }
      return acc;
    }, null);

    const sessionCount = dayTotals.reduce(
      (sum, day) => sum + state.schedule[day.day].length,
      0,
    );

    return {
      totalMinutes,
      focusBreakdown,
      longestDay,
      averageDuration: sessionCount > 0 ? Math.round(totalMinutes / sessionCount) : 0,
    } as UsePlanner["metrics"];
  }, [state.schedule]);

  const setActiveDay = (day: DayKey) => {
    setState((prev) => ({ ...prev, activeDay: day }));
  };

  const addWorkout: UsePlanner["actions"]["addWorkout"] = (day, block) => {
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: [
          ...prev.schedule[day],
          {
            ...block,
            id: crypto.randomUUID(),
          },
        ],
      },
    }));
  };

  const updateWorkout: UsePlanner["actions"]["updateWorkout"] = (
    day,
    blockId,
    changes,
  ) => {
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: prev.schedule[day].map((block) =>
          block.id === blockId ? { ...block, ...changes, id: block.id } : block,
        ),
      },
    }));
  };

  const removeWorkout: UsePlanner["actions"]["removeWorkout"] = (day, blockId) => {
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: prev.schedule[day].filter((block) => block.id !== blockId),
      },
    }));
  };

  const updateGoal: UsePlanner["actions"]["updateGoal"] = (goal) => {
    setState((prev) => ({
      ...prev,
      weeklyGoal: { ...prev.weeklyGoal, ...goal },
    }));
  };

  const loadTemplate: UsePlanner["actions"]["loadTemplate"] = (template) => {
    setState((prev) => ({
      ...prev,
      schedule: template,
    }));
  };

  return {
    state,
    metrics,
    actions: {
      setActiveDay,
      addWorkout,
      updateWorkout,
      removeWorkout,
      updateGoal,
      loadTemplate,
    },
  };
};

export const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (remainder === 0) return `${hours} hr${hours === 1 ? "" : "s"}`;
  return `${hours} hr ${remainder} min`;
};

export const humanizeDay = (day: DayKey) => dayFullLabels[day];
