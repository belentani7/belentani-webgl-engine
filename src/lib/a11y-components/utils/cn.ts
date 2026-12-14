
export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

function flattenClassValues(value: ClassValue): string[] {
  if (!value) return [];
  if (typeof value === 'string' || typeof value === 'number') return [String(value)];
  if (Array.isArray(value)) return value.flatMap(flattenClassValues);
  return Object.entries(value)
    .filter(([, enabled]) => enabled)
    .map(([className]) => className);
}

/** Compose optional class names without requiring a runtime styling dependency. */
export function cn(...inputs: ClassValue[]): string {
  return inputs.flatMap(flattenClassValues).join(' ');
}
