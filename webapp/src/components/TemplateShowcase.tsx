"use client";

import { WorkoutTemplate } from "@/types/workout";

interface TemplateShowcaseProps {
  templates: WorkoutTemplate[];
  onApply: (template: WorkoutTemplate) => void;
}

export const TemplateShowcase = ({ templates, onApply }: TemplateShowcaseProps) => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Blueprints</p>
          <h2 className="text-lg font-semibold text-slate-900">Suggested splits</h2>
        </div>
      </header>
      <div className="space-y-3">
        {templates.map((template) => (
          <button
            key={template.label}
            type="button"
            onClick={() => onApply(template)}
            className="w-full rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white px-4 py-3 text-left transition hover:border-slate-300 hover:shadow-sm"
          >
            <p className="text-sm font-semibold text-slate-800">{template.label}</p>
            <p className="text-xs text-slate-500">
              {template.focus} • {template.intensity} • {template.duration} min • {template.location}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
};
