export function planningHref(planId: string, active = false, followUpId?: string): string {
  const pathname = `${planHref(planId)}/${active ? "weeks/new" : "planning"}`;
  return followUpId ? `${pathname}?followUp=${encodeURIComponent(followUpId)}` : pathname;
}

export function planHref(planId: string): string {
  return `/pip/${encodeURIComponent(planId)}`;
}
