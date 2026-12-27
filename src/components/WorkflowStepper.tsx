import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { WorkflowStep } from '../types/internship';
import { toPersianDigits } from '../utils/format';

interface WorkflowStepperProps {
  steps: WorkflowStep[];
}

export function WorkflowStepper({ steps }: WorkflowStepperProps) {
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | null>(null);

  return (
    <section
      aria-label="مراحل گردش‌کار پرونده"
      className="bg-surface border border-outline-variant rounded-xl p-4"
    >
      <div className="overflow-x-auto pb-1">
        <ol className="grid grid-cols-8 min-w-[680px] gap-2 items-start">
          {steps.map((step) => {
            const isSelected = selectedStep?.number === step.number;
            return (
              <li key={step.number} className="flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedStep((prev) =>
                      prev?.number === step.number ? null : step,
                    )
                  }
                  aria-expanded={isSelected}
                  className="group flex flex-col items-center gap-1.5 w-full rounded-lg p-1.5 hover:bg-surface-container-low transition-colors"
                >
                  {step.status === 'completed' && (
                    <span className="w-6 h-6 rounded-full bg-success text-on-success flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>
                  )}
                  {step.status === 'active' && (
                    <span className="w-6 h-6 rounded-full bg-primary text-on-primary ring-4 ring-primary-container flex items-center justify-center font-mono text-label-sm tabular-nums">
                      {toPersianDigits(step.number)}
                    </span>
                  )}
                  {step.status === 'upcoming' && (
                    <span className="w-6 h-6 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant flex items-center justify-center font-mono text-label-sm tabular-nums">
                      {toPersianDigits(step.number)}
                    </span>
                  )}
                  <span
                    className={[
                      'font-label text-label-sm whitespace-nowrap',
                      step.status === 'active'
                        ? 'text-primary font-semibold'
                        : step.status === 'completed'
                          ? 'text-on-surface'
                          : 'text-on-surface-variant',
                    ].join(' ')}
                  >
                    {step.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {selectedStep && (
        <div className="mt-3 pt-3 border-t border-outline-variant flex items-start justify-between gap-4 text-body-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-on-surface">
              <span className="font-label text-label-md">
                مرحله {toPersianDigits(selectedStep.number)}: {selectedStep.title}
              </span>
              {selectedStep.date && (
                <>
                  <span className="text-outline" aria-hidden="true">·</span>
                  <span dir="ltr" className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                    {selectedStep.date}
                  </span>
                </>
              )}
              {selectedStep.reviewer && (
                <>
                  <span className="text-outline" aria-hidden="true">·</span>
                  <span className="text-on-surface-variant">{selectedStep.reviewer}</span>
                </>
              )}
            </div>
            <p className="text-on-surface-variant">{selectedStep.note}</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedStep(null)}
            aria-label="بستن جزئیات مرحله"
            className="p-1 rounded text-on-surface-variant hover:bg-surface-container shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
