import type { CourseRecord } from '../../types/campus';

export async function loadAllCourses(): Promise<readonly CourseRecord[]> {
  const batches = await Promise.all([
    import('./batch_01').then((m) => m.COURSES_BATCH_01),
    import('./batch_02').then((m) => m.COURSES_BATCH_02),
    import('./batch_03').then((m) => m.COURSES_BATCH_03),
    import('./batch_04').then((m) => m.COURSES_BATCH_04),
    import('./batch_05').then((m) => m.COURSES_BATCH_05),
    import('./batch_06').then((m) => m.COURSES_BATCH_06),
    import('./batch_07').then((m) => m.COURSES_BATCH_07),
    import('./batch_08').then((m) => m.COURSES_BATCH_08),
    import('./batch_09').then((m) => m.COURSES_BATCH_09),
    import('./batch_10').then((m) => m.COURSES_BATCH_10),
    import('./batch_11').then((m) => m.COURSES_BATCH_11),
    import('./batch_12').then((m) => m.COURSES_BATCH_12),
    import('./batch_13').then((m) => m.COURSES_BATCH_13),
    import('./batch_14').then((m) => m.COURSES_BATCH_14),
    import('./batch_15').then((m) => m.COURSES_BATCH_15),
    import('./batch_16').then((m) => m.COURSES_BATCH_16),
    import('./batch_17').then((m) => m.COURSES_BATCH_17),
    import('./batch_18').then((m) => m.COURSES_BATCH_18),
    import('./batch_19').then((m) => m.COURSES_BATCH_19),
    import('./batch_20').then((m) => m.COURSES_BATCH_20),
    import('./batch_21').then((m) => m.COURSES_BATCH_21),
  ]);
  return batches.flat();
}
