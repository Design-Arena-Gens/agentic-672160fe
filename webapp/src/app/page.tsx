"use client";

import { useMemo, useState } from "react";
import { DaySelector } from "@/components/DaySelector";
import { TemplateShowcase } from "@/components/TemplateShowcase";
import { WeeklySummary } from "@/components/WeeklySummary";
import { WorkoutCard } from "@/components/WorkoutCard";
import { WorkoutFormDrawer } from "@/components/WorkoutFormDrawer";
import { useWorkoutPlanner } from "@/hooks/useWorkoutPlanner";
import { DayKey, WorkoutBlock, WorkoutTemplate, dayFullLabels } from "@/types/workout";

const defaultTemplates: WorkoutTemplate[] = [
  {
    label: "Strength Full Body",
    focus: "Strength",
    intensity: "High",
    duration: 60,
    equipment: ["Barbell", "Plates", "Pull-up Bar"],
    location: "Gym",
    notes: "Compound lifts + accessory combo",
  },
  {
    label: "Tempo Run",
    focus: "Cardio",
    intensity: "Moderate",
    duration: 40,
    equipment: ["Running Shoes"],
    location: "Outdoors",
    notes: "10 min warm-up, 20 min tempo, 10 min cool down",
  },
  {
    label: "Mobility Reset",
    focus: "Mobility",
    intensity: "Low",
    duration: 30,
    equipment: ["Mat", "Foam Roller"],
    location: "Home",
    notes: "Breath work, hip openers, T-spine rotations",
  },
  {
    label: "Skill Work",
    focus: "Skill",
    intensity: "Moderate",
    duration: 35,
    equipment: ["Jump Rope", "Plyo Box"],
    location: "Studio",
    notes: "Drills + short explosive sets",
  },
];

const weeklyTemplates: Record<string, Partial<Record<DayKey, Omit<WorkoutBlock, "id">[]>>> = {
  "Push/Pull/Run": {
    monday: [
      {
        name: "Push Strength",
        focus: "Strength",
        duration: 55,
        intensity: "High",
        location: "Gym",
        notes: "Bench focus, accessory dips, core finisher",
        equipment: ["Barbell", "Dumbbells", "Cables"],
      },
    ],
    tuesday: [
      {
        name: "Pull Strength",
        focus: "Strength",
        duration: 50,
        intensity: "High",
        location: "Gym",
        notes: "Deadlift tempo work, heavy rows, posterior chain",
        equipment: ["Barbell", "Straps"],
      },
    ],
    thursday: [
      {
        name: "Run Intervals",
        focus: "Cardio",
        duration: 45,
        intensity: "Moderate",
        location: "Track",
        notes: "5x800m at threshold",
        equipment: ["Running Shoes"],
      },
    ],
    saturday: [
      {
        name: "Mobility + Breath",
        focus: "Mobility",
        duration: 30,
        intensity: "Low",
        location: "Home",
        notes: "Full body reset",
        equipment: ["Mat", "Foam Roller"],
      },
    ],
  },
  "Hybrid Builder": {
    monday: [
      {
        name: "Lower Strength",
        focus: "Strength",
        duration: 60,
        intensity: "High",
        location: "Gym",
        notes: "Squat wave loading",
        equipment: ["Barbell", "Sled"],
      },
    ],
    wednesday: [
      {
        name: "Engine Builder",
        focus: "Hybrid",
        duration: 45,
        intensity: "Moderate",
        location: "Studio",
        notes: "Assault bike + kettlebell flow",
        equipment: ["Assault Bike", "Kettlebell"],
      },
    ],
    friday: [
      {
        name: "Upper Strength",
        focus: "Strength",
        duration: 55,
        intensity: "High",
        location: "Gym",
        notes: "Bench, pull-ups, arm superset",
        equipment: ["Barbell", "Bands"],
      },
    ],
    sunday: [
      {
        name: "Long Zone 2",
        focus: "Cardio",
        duration: 75,
        intensity: "Low",
        location: "Outdoors",
        notes: "Keep heart rate in 120-140 bpm",
        equipment: ["Running Shoes", "Hydration"],
      },
    ],
  },
};

export default function Home() {
  const { state, metrics, actions } = useWorkoutPlanner();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingWorkout, setEditingWorkout] = useState<WorkoutBlock | null>(null);

  const dayTotals = useMemo(() => {
    const totals = {} as Record<DayKey, number>;
    (Object.keys(state.schedule) as DayKey[]).forEach((day) => {
      totals[day] = state.schedule[day].reduce((sum, block) => sum + block.duration, 0);
    });
    return totals;
  }, [state.schedule]);

  const openCreate = (day: DayKey) => {
    setMode("create");
    actions.setActiveDay(day);
    setEditingWorkout(null);
    setDrawerOpen(true);
  };

  const openEdit = (workout: WorkoutBlock, day: DayKey) => {
    setMode("edit");
    actions.setActiveDay(day);
    setEditingWorkout(workout);
    setDrawerOpen(true);
  };

  const handleFormSubmit = (
    day: DayKey,
    payload: Omit<WorkoutBlock, "id">,
    existingId?: string,
  ) => {
    if (mode === "edit" && editingWorkout && existingId) {
      actions.updateWorkout(day, existingId, payload);
    } else {
      actions.addWorkout(day, payload);
    }
    setDrawerOpen(false);
  };

  const applyTemplateToWeek = (name: string) => {
    const template = weeklyTemplates[name];
    if (!template) return;
    const empty = (Object.keys(state.schedule) as DayKey[]).reduce((acc, key) => {
      acc[key] = [] as WorkoutBlock[];
      return acc;
    }, {} as Record<DayKey, WorkoutBlock[]>);

    (Object.entries(template) as [DayKey, Omit<WorkoutBlock, "id">[] | undefined][]).forEach(
      ([day, workouts]) => {
        if (!workouts) return;
        empty[day] = workouts.map((workout) => ({
          ...workout,
          id: crypto.randomUUID(),
        }));
      },
    );

    actions.loadTemplate(empty);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 pb-20">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-10 pt-12 sm:px-6">
        <header className="rounded-3xl bg-gradient-to-br from-white/10 via-white/5 to-white/5 p-[1px] shadow-2xl">
          <div className="rounded-3xl bg-white/95 p-6 text-slate-900">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Mobile Coach</p>
                <h1 className="text-3xl font-bold leading-tight text-slate-900">
                  Build a sharp weekly training rhythm
                </h1>
                <p className="text-sm text-slate-500">
                  Curate strength, cardio, and recovery blocks into a balanced plan you can run from
                  your phone. Drag in templates, tweak intensity, and see your week at a glance.
                </p>
              </div>

              <div className="flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">This week</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {formatLabel(metrics.totalMinutes)} scheduled • {state.weeklyGoal.trainingCycle} phase
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(weeklyTemplates).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => applyTemplateToWeek(name)}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100"
                    >
                      Load {name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Schedule</p>
                  <h2 className="text-xl font-semibold text-slate-900">Weekly lineup</h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCreate(state.activeDay)}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-700"
                >
                  Add workout
                </button>
              </div>

              <div className="mt-4">
                <DaySelector
                  activeDay={state.activeDay}
                  setActiveDay={actions.setActiveDay}
                  dayTotals={dayTotals}
                />
              </div>

              <div className="mt-6 space-y-4">
                {state.schedule[state.activeDay].length > 0 ? (
                  state.schedule[state.activeDay].map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      onEdit={(item) => openEdit(item, state.activeDay)}
                      onDelete={(id) => actions.removeWorkout(state.activeDay, id)}
                    />
                  ))
                ) : (
                  <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                    No sessions for {dayFullLabels[state.activeDay]}. Tap add to program one.
                  </div>
                )}
              </div>
            </div>

            <TemplateShowcase
              templates={defaultTemplates}
              onApply={(template) => actions.addWorkout(state.activeDay, {
                name: template.label,
                focus: template.focus,
                intensity: template.intensity,
                duration: template.duration,
                location: template.location,
                equipment: template.equipment,
                notes: template.notes,
              })}
            />
          </div>

          <div className="space-y-6">
            <WeeklySummary
              metrics={metrics}
              weeklyGoal={state.weeklyGoal}
              schedule={state.schedule}
              onGoalChange={actions.updateGoal}
            />
          </div>
        </section>
      </main>

      <WorkoutFormDrawer
        isOpen={drawerOpen}
        mode={mode}
        initialDay={state.activeDay}
        initialData={mode === "edit" ? editingWorkout ?? undefined : undefined}
        templates={defaultTemplates}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}

const formatLabel = (minutes: number) => {
  if (minutes === 0) return "No sessions";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} hr${hours > 1 ? "s" : ""}` : `${hours} hr ${remainder} min`;
};
