"use client";

import { focusColors, WorkoutBlock } from "@/types/workout";
import { formatMinutes } from "@/hooks/useWorkoutPlanner";

interface WorkoutCardProps {
  workout: WorkoutBlock;
  onEdit: (workout: WorkoutBlock) => void;
  onDelete: (id: string) => void;
}

export const WorkoutCard = ({ workout, onEdit, onDelete }: WorkoutCardProps) => {
  const gradient = focusColors[workout.focus];

  return (
    <article className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}`} />
      <div className="flex flex-col gap-4 p-4">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{workout.name}</h3>
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {workout.focus} • {workout.intensity}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {formatMinutes(workout.duration)}
          </span>
        </header>

        <div className="space-y-2 text-sm text-slate-600">
          <p>
            <span className="font-semibold text-slate-500">Location:</span> {workout.location}
          </p>
          {workout.equipment.length > 0 && (
            <p>
              <span className="font-semibold text-slate-500">Equipment:</span> {workout.equipment.join(", ")}
            </p>
          )}
          {workout.notes && (
            <p className="whitespace-pre-line text-slate-500">{workout.notes}</p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => onEdit(workout)}
            className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(workout.id)}
            className="rounded-full border border-transparent bg-rose-500 px-3 py-1 font-semibold text-white shadow-sm transition hover:bg-rose-600"
          >
            Remove
          </button>
        </footer>
      </div>
    </article>
  );
};
