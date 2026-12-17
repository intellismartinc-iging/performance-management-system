import { useEffect, useRef } from "react";

/**
 * Where the focus goes in the cycle wizard, whose body scrolls under a footer that stays. A step
 * that was refused gets the focus on its first wrong field, or shows its notice. A change of step
 * gives the focus to the title of the step. The first render takes nothing.
 *
 * `attempt` counts the refusals, so the same refusal twice moves the focus twice.
 */
export function useWizardFocus(step: number, attempt: number) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const last = useRef({ step, attempt });

  useEffect(() => {
    const moved = last.current.step !== step;
    const refused = last.current.attempt !== attempt;
    last.current = { step, attempt };

    const field = refused ? bodyRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') : null;
    if (field) {
      field.focus();
      return;
    }
    if (moved) titleRef.current?.focus();
    if (refused) bodyRef.current?.querySelector('[role="alert"]')?.scrollIntoView?.({ block: "nearest" });
  }, [step, attempt]);

  return { bodyRef, titleRef };
}
