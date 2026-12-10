"use client";

import { useLayoutEffect, useState } from "react";

/**
 * A key that changes each time the page is left. Next keeps a left page in a hidden `Activity`, which
 * keeps what a chart already drew: a new key mounts it anew, so it draws again on the way back.
 */
export function useRedrawKey(): number {
  const [run, setRun] = useState(0);
  useLayoutEffect(() => () => setRun((count) => count + 1), []);
  return run;
}
