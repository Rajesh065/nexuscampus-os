import type { PlacementOpportunityRecord } from '../../types/campus';

export async function loadAllPlacements(): Promise<readonly PlacementOpportunityRecord[]> {
  const batches = await Promise.all([
    import('./batch_01').then((m) => m.PLACEMENTS_BATCH_01),
    import('./batch_02').then((m) => m.PLACEMENTS_BATCH_02),
    import('./batch_03').then((m) => m.PLACEMENTS_BATCH_03),
    import('./batch_04').then((m) => m.PLACEMENTS_BATCH_04),
    import('./batch_05').then((m) => m.PLACEMENTS_BATCH_05),
    import('./batch_06').then((m) => m.PLACEMENTS_BATCH_06),
    import('./batch_07').then((m) => m.PLACEMENTS_BATCH_07),
    import('./batch_08').then((m) => m.PLACEMENTS_BATCH_08),
    import('./batch_09').then((m) => m.PLACEMENTS_BATCH_09),
  ]);
  return batches.flat();
}
