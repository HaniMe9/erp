/**
 * Controlled <select> with numeric option values must always use a value that exists
 * in the options list. Otherwise the browser shows a blank selection (common when
 * state is 0 before data loads, or stale after a list refresh).
 */
export function selectValueForIds(value: number | null | undefined, ids: number[]): string {
  if (ids.length === 0) return "";
  const v = value ?? 0;
  if (v === 0 || !ids.includes(v)) return String(ids[0]);
  return String(v);
}

/** String enums — keep value in sync with <option value="..."> list */
export function selectStringInList(
  value: string,
  allowed: readonly string[],
  fallbackIndex = 0,
): string {
  if (allowed.length === 0) return "";
  return allowed.includes(value) ? value : allowed[fallbackIndex] ?? "";
}
