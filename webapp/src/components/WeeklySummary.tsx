"use client";

import { Fragment } from "react";
import { PlannerState, WeeklyGoal, dayFullLabels } from "@/types/workout";
import { formatMinutes } from "@/hooks/useWorkoutPlanner";

interface WeeklySummaryProps {
  metrics: {
    totalMinutes: number;
    averageDuration: number;
    focusBreakdown: Record<string, number>;
    longestDay: { day: keyof PlannerState["schedule"]; minutes: number } | null;
  };
  weeklyGoal: WeeklyGoal;
  schedule: PlannerState["schedule"];
  onGoalChange: (payload: Partial<WeeklyGoal>) => void;
}

const progressColor = (percent: number) => {
  if (percent >= 100) return "bg-emerald-500";
  if (percent >= 70) return "bg-sky-500";
  if (percent >= 40) return "bg-amber-500";
  return "bg-rose-500";
};

export const WeeklySummary = ({ metrics, weeklyGoal, schedule, onGoalChange }: WeeklySummaryProps) => {
  const targetMinutes = Math.max(1, weeklyGoal.targetMinutes);
  const goalProgress = Math.min(100, Math.round((metrics.totalMinutes / targetMinutes) * 100));

  const focusEntries = Object.entries(metrics.focusBreakdown).sort(([, a], [, b]) => b - a);

  return (
    <section className="space-y-5 rounded-3xl bg-white p-5 shadow-sm">
      <header className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-wide text-slate-500">Weekly Pulse</p>
        <h2 className="text-lg font-semibold text-slate-900">Training Overview</h2>
      </header>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Volume goal</span>
            <span>
              {metrics.totalMinutes} / {targetMinutes} min
            </span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full ${progressColor(goalProgress)} transition-all`}
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Cycle</p>
            <p className="text-base font-semibold text-slate-900">{weeklyGoal.trainingCycle}</p>
            <select
              value={weeklyGoal.trainingCycle}
              onChange={(event) =>
                onGoalChange({ trainingCycle: event.target.value as WeeklyGoal["trainingCycle"] })
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 focus:border-slate-400 focus:outline-none"
            >
              {(["Base", "Build", "Peak", "Deload"] as WeeklyGoal["trainingCycle"][]).map((phase) => (
                <option key={phase}>{phase}</option>
              ))}
            </select>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Focus area</p>
            <input
              value={weeklyGoal.focusArea}
              onChange={(event) => onGoalChange({ focusArea: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 focus:border-slate-400 focus:outline-none"
            />
            <p className="mt-3 text-xs text-slate-500">Avg session {formatMinutes(metrics.averageDuration)}</p>
          </div>
        </div>

        {focusEntries.length > 0 ? (
          <div className="rounded-2xl border border-slate-100 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Focus distribution</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {focusEntries.map(([focus, minutes]) => (
                <span
                  key={focus}
                  className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-600"
                >
                  {focus} • {formatMinutes(minutes)}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
            Add workouts to visualize where your training time is going.
          </p>
        )}

        {metrics.longestDay ? (
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-5 text-slate-100">
            <p className="text-xs uppercase tracking-wide text-slate-300">Biggest push</p>
            <p className="mt-1 text-xl font-semibold">
              {dayFullLabels[metrics.longestDay.day as keyof typeof dayFullLabels]}
            </p>
            <p className="text-sm text-slate-200">
              {formatMinutes(metrics.longestDay.minutes)} scheduled
            </p>
          </div>
        ) : null}
      </div>

      <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
        <p className="font-semibold uppercase tracking-wide text-slate-400">Deload reminder</p>
        <p className="mt-1 text-slate-500">
          Balance high intensity days with recovery sessions. Consider shifting one workout into
          mobility or technique work if fatigue builds up.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(schedule).map(([day, workouts]) => (
            <Fragment key={day}>
              {workouts.length === 0 ? (
                <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500">
                  {dayFullLabels[day as keyof typeof dayFullLabels]}
                </span>
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};
