import { MAX_NAME_LENGTH, parseSystem, type NumerologySystem } from "./numerology";

export type ReportInput = { name: string; birthDate: string; system: NumerologySystem };

/**
 * A profile's address. The details come after "#", which browsers never send, so a name and
 * birth date stay on the visitor's device. `seen` skips the reveal.
 */
export function reportHref(locale: string, { name, birthDate, system }: ReportInput, { seen = false } = {}): string {
  const details = new URLSearchParams({ n: name, d: birthDate, s: system, ...(seen && { seen: "1" }) });
  return `/${locale}/report#${details}`;
}

/** Reads the part of a profile's address after "#". Nothing in it is trusted yet. */
export function parseReport(details: string): ReportInput & { seen: boolean } {
  const params = new URLSearchParams(details);
  return {
    // One letter over the limit is kept, so a long name is still reported as too long.
    name: (params.get("n") ?? "").slice(0, MAX_NAME_LENGTH + 1),
    birthDate: (params.get("d") ?? "").slice(0, 20),
    system: parseSystem(params.get("s") ?? undefined),
    seen: params.has("seen"),
  };
}
