/** Cap automatic parallelism by size, never override explicit preferences.
 * Native range, If-Range and Retry-After checks remain authoritative. */
export function plannedParts<T extends number>(
  preferred: T, custom: boolean, metered: boolean | null | undefined,
  file: { size: number | null; resumable: boolean; splittable?: boolean } | null,
): T | 16 {
  if (custom || preferred !== 8 || metered !== false || !file?.resumable ||
      file.splittable !== true || file.size == null || file.size < 128 * 1024 * 1024) return preferred;
  return 16;
}
