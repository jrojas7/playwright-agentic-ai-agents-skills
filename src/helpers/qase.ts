/**
 * Links a test to its Qase case (project TSTORE) through the annotation the Qase reporter reads. Set it in the
 * test details, not the body, so the link is kept even when a fixture fails.
 */
export function qaseCase(id: number) {
  return { type: 'QaseID', description: String(id) };
}
