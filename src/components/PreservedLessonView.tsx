export interface PreservedLessonMeta {
  id: string;
  shortTitle: string;
  title: string;
  pattern: string;
  description: string;
  contrastWithLesson7: string;
}

export const PRESERVED_LESSONS: PreservedLessonMeta[] = [
  {
    id: 'lesson5',
    shortTitle: 'Lesson 5 · Built-in',
    title: 'Lesson 5 – Built-in Delegation Playground',
    pattern: 'Built-in Delegation',
    description:
      'Preserved Voice Architecture Lab slot for the built-in delegation playground module.',
    contrastWithLesson7:
      'Unlike Lesson 7’s client-delegation flow where your app executes backend ordering tools and enforces approval locally, built-in delegation relies on provider-managed tool execution.',
  },
  {
    id: 'lesson6-responses',
    shortTitle: 'Lesson 6 · Responses',
    title: 'Lesson 6 – Responses Delegation',
    pattern: 'Responses Delegation',
    description:
      'Preserved Voice Architecture Lab slot for Responses API delegation.',
    contrastWithLesson7:
      'Lesson 7 intentionally implements Client Delegation—not Responses Delegation—so your Express backend owns pricing, quotation expiry, delivery checks, and order storage.',
  },
  {
    id: 'lesson6-decisions-local',
    shortTitle: 'Lesson 6 · Decisions Sim',
    title: 'Lesson 6 – Decisions Local Simulation',
    pattern: 'Decisions Delegation',
    description:
      'Preserved Voice Architecture Lab slot for the Decisions local simulation module.',
    contrastWithLesson7:
      'Lesson 7 uses deterministic backend tool contracts (calculate_order_total, check_delivery_availability, place_order) instead of a Decisions policy router.',
  },
  {
    id: 'lesson6-decisions-scaffold',
    shortTitle: 'Lesson 6 · Guardrail Scaffold',
    title: 'Lesson 6 – Decisions Guardrail-Transport Readiness Scaffold',
    pattern: 'Transport Readiness',
    description:
      'Preserved Voice Architecture Lab slot for the Decisions guardrail-transport readiness scaffold.',
    contrastWithLesson7:
      'Lesson 7 documents all missing official GPT-Live client-delegation schemas transparently and keeps live transport disabled until verified.',
  },
];

interface PreservedLessonViewProps {
  lesson: PreservedLessonMeta;
  onOpenLesson7: () => void;
}

export function PreservedLessonView({ lesson, onOpenLesson7 }: PreservedLessonViewProps) {
  return (
    <section className="max-w-3xl space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 space-y-4">
        <p className="text-xs font-medium text-amber-800">
          {lesson.pattern} · Not present in this fresh workspace snapshot
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">
          {lesson.title}
        </h1>
        <p className="text-sm leading-relaxed text-stone-600">
          {lesson.description} This starter workspace did not contain the original Lesson 5 or
          Lesson 6 source files, services, or regression test scripts, so no placeholder behavior
          or synthetic test results have been fabricated for this module.
        </p>
        <div className="border-t border-stone-200 pt-4 space-y-2">
          <h2 className="text-sm font-semibold text-stone-900">
            How it differs from Lesson 7
          </h2>
          <p className="text-sm leading-relaxed text-stone-600">
            {lesson.contrastWithLesson7}
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenLesson7}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap"
          >
            Open Lesson 7 – Sona Restaurant
          </button>
        </div>
      </div>
    </section>
  );
}
