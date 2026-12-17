import type { Ref } from "react";

interface StepCardProps {
  /** 1-based. */
  step: number;
  total: number;
  title: string;
  /** What the step is for, in one sentence. */
  line: string;
  /** The title takes the focus when the step changes. */
  titleRef?: Ref<HTMLHeadingElement>;
}

/** The card at the head of a step: which step of how many, its title, and what it is for. */
export function StepCard({ step, total, title, line, titleRef }: StepCardProps) {
  return (
    <div data-slot="step-card" className="grid min-w-0 gap-1 rounded-pms-card border border-border bg-card p-4 md:p-5">
      <p className="text-pms-label text-muted-foreground uppercase">
        Step {step} of {total}
      </p>
      <h2 ref={titleRef} tabIndex={-1} className="text-pms-card-title">
        {title}
      </h2>
      <p className="text-pms-table text-(color:--pms-subtitle)">{line}</p>
    </div>
  );
}
