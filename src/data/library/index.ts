import type { LibraryResourceRecord } from '../../types/campus';

export async function loadAllLibrary(): Promise<readonly LibraryResourceRecord[]> {
  const batches = await Promise.all([
    import('./batch_01').then((m) => m.LIBRARY_BATCH_01),
    import('./batch_02').then((m) => m.LIBRARY_BATCH_02),
    import('./batch_03').then((m) => m.LIBRARY_BATCH_03),
    import('./batch_04').then((m) => m.LIBRARY_BATCH_04),
    import('./batch_05').then((m) => m.LIBRARY_BATCH_05),
    import('./batch_06').then((m) => m.LIBRARY_BATCH_06),
    import('./batch_07').then((m) => m.LIBRARY_BATCH_07),
    import('./batch_08').then((m) => m.LIBRARY_BATCH_08),
    import('./batch_09').then((m) => m.LIBRARY_BATCH_09),
    import('./batch_10').then((m) => m.LIBRARY_BATCH_10),
    import('./batch_11').then((m) => m.LIBRARY_BATCH_11),
    import('./batch_12').then((m) => m.LIBRARY_BATCH_12),
    import('./batch_13').then((m) => m.LIBRARY_BATCH_13),
    import('./batch_14').then((m) => m.LIBRARY_BATCH_14),
    import('./batch_15').then((m) => m.LIBRARY_BATCH_15),
    import('./batch_16').then((m) => m.LIBRARY_BATCH_16),
    import('./batch_17').then((m) => m.LIBRARY_BATCH_17),
    import('./batch_18').then((m) => m.LIBRARY_BATCH_18),
    import('./batch_19').then((m) => m.LIBRARY_BATCH_19),
    import('./batch_20').then((m) => m.LIBRARY_BATCH_20),
    import('./batch_21').then((m) => m.LIBRARY_BATCH_21),
    import('./batch_22').then((m) => m.LIBRARY_BATCH_22),
    import('./batch_23').then((m) => m.LIBRARY_BATCH_23),
    import('./batch_24').then((m) => m.LIBRARY_BATCH_24),
  ]);
  return batches.flat();
}
