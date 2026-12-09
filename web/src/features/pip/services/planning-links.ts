export function planningHref(planId: string, active = false, followUpId?: string): string {
  const pathname = `/pip/${planId}/${active ? "weeks/new" : "planning"}`;
  return followUpId ? `${pathname}?followUp=${encodeURIComponent(followUpId)}` : pathname;
}

export function planRegisterHref(planId: string): string {
  return `/pip?plan=${encodeURIComponent(planId)}`;
}
