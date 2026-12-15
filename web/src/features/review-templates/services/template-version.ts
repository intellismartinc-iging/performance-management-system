/** The version that the address asks for, or none: a whole number from 1. */
export function parseTemplateVersion(raw: string | string[] | undefined): number | undefined {
  return typeof raw === "string" && /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : undefined;
}
