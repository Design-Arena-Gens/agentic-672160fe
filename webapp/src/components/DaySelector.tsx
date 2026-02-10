"use client";

import clsx from "clsx";
import { DayKey, dayFullLabels, dayLabels } from "@/types/workout";
import { formatMinutes } from "@/hooks/useWorkoutPlanner";

interface DaySelectorProps {
  activeDay: DayKey;
  setActiveDay: (day: DayKey) => void;
  dayTotals: Record<DayKey, number>;
}

export const DaySelector = ({ activeDay, setActiveDay, dayTotals }: DaySelectorProps) => {
  return (
    <nav className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
      {(Object.keys(dayLabels) as DayKey[]).map((day) => {
        const isActive = day === activeDay;
        const minutes = dayTotals[day] ?? 0;

        return (
          <button
            key={day}
            type="button"
            onClick={() => setActiveDay(day)}
            className={clsx(
              "flex flex-col rounded-2xl border px-3 py-2 text-left transition-all sm:w-28",
              isActive
                ? "border-transparent bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-white shadow-lg shadow-slate-900/25"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
            )}
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {dayLabels[day]}
            </span>
            <span className="text-sm font-semibold text-slate-900">
              {dayFullLabels[day]}
            </span>
            <span className="pt-1 text-xs text-slate-500">
              {minutes > 0 ? formatMinutes(minutes) : "Rest"}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
