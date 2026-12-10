import type { CSSProperties } from "react";

interface CountUpProps {
  value: number;
  /** Written after the number, for example "%". */
  suffix?: string;
}

/**
 * A number that counts from 0 on each load, in CSS alone (`count-up`, motion.css). The drawn digits
 * are generated content, so a screen reader gets the final number from a text of its own.
 */
export function CountUp({ value, suffix = "" }: CountUpProps) {
  const whole = Math.round(value);

  return (
    <span className="tabular-nums">
      <span className="sr-only">{`${whole}${suffix}`}</span>
      <span aria-hidden="true" className="count-up" data-suffix={suffix} style={{ "--pms-count-to": whole } as CSSProperties} />
    </span>
  );
}
