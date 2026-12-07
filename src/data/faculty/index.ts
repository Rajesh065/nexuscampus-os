import type { FacultyRecord } from '../../types/campus';

export async function loadAllFaculty(): Promise<readonly FacultyRecord[]> {
  const batches = await Promise.all([
    import('./batch_01').then((m) => m.FACULTY_BATCH_01),
    import('./batch_02').then((m) => m.FACULTY_BATCH_02),
    import('./batch_03').then((m) => m.FACULTY_BATCH_03),
    import('./batch_04').then((m) => m.FACULTY_BATCH_04),
    import('./batch_05').then((m) => m.FACULTY_BATCH_05),
    import('./batch_06').then((m) => m.FACULTY_BATCH_06),
    import('./batch_07').then((m) => m.FACULTY_BATCH_07),
    import('./batch_08').then((m) => m.FACULTY_BATCH_08),
    import('./batch_09').then((m) => m.FACULTY_BATCH_09),
  ]);
  return batches.flat();
}
