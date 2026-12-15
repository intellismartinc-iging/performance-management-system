"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { PINNED_BODY_CLASS } from "@/constants/pinned-layout";

interface PinnedBodyProps {
  /** The accessible name of the region. */
  label: string;
  /** A new value shows the body from its top: another tab, for example. */
  resetKey?: string;
  children: ReactNode;
  className?: string;
}

/**
 * The part of a page that scrolls while its header stays in place (the `pinned` variant).
 * On a small screen it is a plain block, and the whole page scrolls.
 */
export function PinnedBody({ label, resetKey, children, className = "" }: PinnedBodyProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [resetKey]);

  return (
    <div ref={ref} data-slot="pinned-body" role="region" aria-label={label} tabIndex={0} className={`${PINNED_BODY_CLASS} ${className}`}>
      {children}
    </div>
  );
}
