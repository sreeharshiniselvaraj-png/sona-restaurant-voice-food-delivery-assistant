import { useState } from 'react';
import { Lesson7View } from './lesson7/Lesson7View';
import { Lesson8EvalView } from './lesson8/Lesson8EvalView';
import {
  PRESERVED_LESSONS,
  PreservedLessonView,
} from './components/PreservedLessonView';

type ActiveModuleId =
  | 'lesson7'
  | 'lesson8'
  | 'lesson5'
  | 'lesson6-responses'
  | 'lesson6-decisions-local'
  | 'lesson6-decisions-scaffold';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModuleId>('lesson8');

  const selectedPreserved = PRESERVED_LESSONS.find((item) => item.id === activeModule);

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-stone-900 flex flex-col">
      {/* Top Bar Contract: single-row 3-zone header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#lesson8"
            onClick={(e) => {
              e.preventDefault();
              setActiveModule('lesson8');
            }}
            className="font-display text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded"
          >
            Voice Architecture Lab
          </a>

          <nav
            aria-label="Primary lab modules"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <button
              type="button"
              onClick={() => setActiveModule('lesson7')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded ${
                activeModule === 'lesson7'
                  ? 'text-stone-900 underline underline-offset-4'
                  : 'hover:text-stone-900'
              }`}
            >
              Lesson 7
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('lesson5')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded ${
                activeModule === 'lesson5'
                  ? 'text-stone-900 underline underline-offset-4'
                  : 'hover:text-stone-900'
              }`}
            >
              Lesson 5
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('lesson6-responses')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded ${
                activeModule === 'lesson6-responses'
                  ? 'text-stone-900 underline underline-offset-4'
                  : 'hover:text-stone-900'
              }`}
            >
              Responses
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('lesson6-decisions-local')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded ${
                activeModule === 'lesson6-decisions-local'
                  ? 'text-stone-900 underline underline-offset-4'
                  : 'hover:text-stone-900'
              }`}
            >
              Decisions
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setActiveModule('lesson8')}
            className="rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            Lesson 8 Evaluation
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Lab Module Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          <div className="space-y-1.5">
            <p className="px-3 text-xs font-semibold text-stone-500">Lab Modules</p>
            <nav aria-label="All Voice Architecture Lab modules" className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveModule('lesson8')}
                className={`w-auto lg:w-full rounded-lg px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap lg:whitespace-normal shrink-0 ${
                  activeModule === 'lesson8'
                    ? 'bg-emerald-900 text-white font-semibold'
                    : 'text-stone-700 hover:bg-stone-200/60'
                }`}
              >
                <span className="block">Lesson 8 – Evaluation Dashboard</span>
                <span
                  className={`mt-0.5 block text-[11px] font-normal ${
                    activeModule === 'lesson8' ? 'text-emerald-200' : 'text-stone-500'
                  }`}
                >
                  Local simulation harness · Scenarios &amp; P50/P90
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModule('lesson7')}
                className={`w-auto lg:w-full rounded-lg px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap lg:whitespace-normal shrink-0 ${
                  activeModule === 'lesson7'
                    ? 'bg-emerald-900 text-white font-semibold'
                    : 'text-stone-700 hover:bg-stone-200/60'
                }`}
              >
                <span className="block">Lesson 7 – Sona Restaurant</span>
                <span
                  className={`mt-0.5 block text-[11px] font-normal ${
                    activeModule === 'lesson7' ? 'text-emerald-200' : 'text-stone-500'
                  }`}
                >
                  Client delegation · Local simulation
                </span>
              </button>

              {PRESERVED_LESSONS.map((lesson) => {
                const isSelected = activeModule === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveModule(lesson.id as ActiveModuleId)}
                    className={`w-auto lg:w-full rounded-lg px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap lg:whitespace-normal shrink-0 ${
                      isSelected
                        ? 'bg-white border border-stone-200 text-stone-900 font-semibold'
                        : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900'
                    }`}
                  >
                    <span className="block">{lesson.shortTitle}</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-stone-500">
                      Preserved slot · Not in snapshot
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block border-t border-stone-200 pt-4 px-3 space-y-1.5 text-xs text-stone-500">
            <p className="font-semibold text-stone-700">Evaluation Mode</p>
            <p className="leading-relaxed">
              Lesson 8 executes local simulation evaluation harness tests, verifying task completion, tool accuracy, code-based graders, and P50/P90 latency.
            </p>
          </div>
        </aside>

        {/* Main Workspace Stage */}
        <main className="min-w-0 flex-1">
          {activeModule === 'lesson8' ? (
            <Lesson8EvalView />
          ) : activeModule === 'lesson7' ? (
            <Lesson7View />
          ) : (
            selectedPreserved && (
              <PreservedLessonView
                lesson={selectedPreserved}
                onOpenLesson7={() => setActiveModule('lesson7')}
              />
            )
          )}
        </main>
      </div>

      <footer className="border-t border-stone-200 bg-white mt-12">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Voice Architecture Lab · Lesson 8 Evaluation Dashboard (Local Simulation)</span>
          <span>Deterministic test harness · No live LLM or voice API calls required</span>
        </div>
      </footer>
    </div>
  );
}
