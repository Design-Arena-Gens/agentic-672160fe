"use client";

import { FormEvent, startTransition, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { DayKey, WorkoutBlock, WorkoutTemplate, dayFullLabels } from "@/types/workout";

const focusOptions: WorkoutBlock["focus"][] = [
  "Strength",
  "Cardio",
  "Mobility",
  "Recovery",
  "Skill",
  "Hybrid",
];

const intensityOptions: WorkoutBlock["intensity"][] = [
  "Low",
  "Moderate",
  "High",
];

export interface WorkoutFormState {
  name: string;
  day: DayKey;
  focus: WorkoutBlock["focus"];
  intensity: WorkoutBlock["intensity"];
  duration: number;
  location: string;
  equipment: string;
  notes: string;
}

const defaultState: WorkoutFormState = {
  name: "",
  day: "monday",
  focus: "Strength",
  intensity: "Moderate",
  duration: 45,
  location: "Gym",
  equipment: "Dumbbells",
  notes: "",
};

interface WorkoutFormDrawerProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialDay: DayKey;
  initialData?: WorkoutBlock;
  templates: WorkoutTemplate[];
  onClose: () => void;
  onSubmit: (
    day: DayKey,
    payload: Omit<WorkoutBlock, "id">,
    existingId?: string,
  ) => void;
}

export const WorkoutFormDrawer = ({
  isOpen,
  mode,
  initialDay,
  initialData,
  templates,
  onClose,
  onSubmit,
}: WorkoutFormDrawerProps) => {
  const [state, setState] = useState<WorkoutFormState>({
    ...defaultState,
    day: initialDay,
  });

  useEffect(() => {
    if (!isOpen) return;
    const nextState =
      mode === "edit" && initialData
        ? {
            name: initialData.name,
            day: initialDay,
            focus: initialData.focus,
            intensity: initialData.intensity,
            duration: initialData.duration,
            location: initialData.location,
            equipment: initialData.equipment.join(", "),
            notes: initialData.notes ?? "",
          }
        : {
            ...defaultState,
            day: initialDay,
          };

    startTransition(() => {
      setState(nextState);
    });
  }, [isOpen, mode, initialData, initialDay]);

  const isDisabled = useMemo(() => state.name.trim().length === 0, [state.name]);

  const applyTemplate = (template: WorkoutTemplate) => {
    setState((prev) => ({
      ...prev,
      focus: template.focus,
      intensity: template.intensity,
      duration: template.duration,
      location: template.location,
      equipment: template.equipment.join(", "),
      notes: template.notes ?? prev.notes,
      name: template.label,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(
      state.day,
      {
        name: state.name.trim(),
        focus: state.focus,
        intensity: state.intensity,
        duration: Number(state.duration),
        location: state.location.trim(),
        notes: state.notes.trim() || undefined,
        equipment: state.equipment
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      },
      initialData?.id,
    );
  };

  return (
    <div
      className={clsx(
        "fixed inset-0 z-40 flex items-end bg-slate-900/50 px-2 pb-3 pt-12 text-slate-900 transition-opacity sm:items-center",
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {mode === "create" ? "Add Workout" : "Update Workout"}
            </h2>
            <p className="text-xs text-slate-500">{dayFullLabels[state.day]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-transparent bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
          >
            Close
          </button>
        </div>
        <form className="flex flex-col gap-4 px-5 pb-6 pt-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-slate-600">Workout name</span>
            <input
              required
              value={state.name}
              onChange={(event) => setState((prev) => ({ ...prev, name: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              placeholder="e.g., Lower Body Strength"
            />
          </label>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="flex flex-col gap-2">
              <span className="font-semibold text-slate-600">Day</span>
              <select
                value={state.day}
                onChange={(event) =>
                  setState((prev) => ({ ...prev, day: event.target.value as DayKey }))
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              >
                {Object.entries(dayFullLabels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="font-semibold text-slate-600">Duration (min)</span>
              <input
                type="number"
                min={10}
                step={5}
                value={state.duration}
                onChange={(event) =>
                  setState((prev) => ({
                    ...prev,
                    duration: Number.parseInt(event.target.value, 10) || 0,
                  }))
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="flex flex-col gap-2">
              <span className="font-semibold text-slate-600">Focus</span>
              <select
                value={state.focus}
                onChange={(event) =>
                  setState((prev) => ({ ...prev, focus: event.target.value as WorkoutBlock["focus"] }))
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              >
                {focusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="font-semibold text-slate-600">Intensity</span>
              <select
                value={state.intensity}
                onChange={(event) =>
                  setState((prev) => ({
                    ...prev,
                    intensity: event.target.value as WorkoutBlock["intensity"],
                  }))
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              >
                {intensityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-slate-600">Location</span>
            <input
              value={state.location}
              onChange={(event) => setState((prev) => ({ ...prev, location: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-slate-600">Equipment (comma separated)</span>
            <input
              value={state.equipment}
              onChange={(event) => setState((prev) => ({ ...prev, equipment: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              placeholder="Kettlebell, Resistance Bands"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-slate-600">Notes</span>
            <textarea
              value={state.notes}
              onChange={(event) => setState((prev) => ({ ...prev, notes: event.target.value }))}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
              placeholder="Key movements, pacing, or intent"
            />
          </label>

          {templates.length > 0 && (
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Quick templates
              </p>
              <div className="flex flex-wrap gap-2">
                {templates.map((template) => (
                  <button
                    key={template.label}
                    type="button"
                    onClick={() => applyTemplate(template)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100"
                  >
                    {template.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isDisabled}
              className={clsx(
                "rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-md transition",
                isDisabled ? "cursor-not-allowed opacity-60" : "hover:bg-slate-700",
              )}
            >
              {mode === "create" ? "Add to week" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
