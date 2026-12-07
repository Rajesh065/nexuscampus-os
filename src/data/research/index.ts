import type { ResearchProjectRecord } from '../../types/campus';

export async function loadAllResearch(): Promise<readonly ResearchProjectRecord[]> {
  const batches = await Promise.all([
    import('./batch_01').then((m) => m.RESEARCH_BATCH_01),
    import('./batch_02').then((m) => m.RESEARCH_BATCH_02),
    import('./batch_03').then((m) => m.RESEARCH_BATCH_03),
    import('./batch_04').then((m) => m.RESEARCH_BATCH_04),
    import('./batch_05').then((m) => m.RESEARCH_BATCH_05),
    import('./batch_06').then((m) => m.RESEARCH_BATCH_06),
    import('./batch_07').then((m) => m.RESEARCH_BATCH_07),
    import('./batch_08').then((m) => m.RESEARCH_BATCH_08),
    import('./batch_09').then((m) => m.RESEARCH_BATCH_09),
    import('./batch_10').then((m) => m.RESEARCH_BATCH_10),
    import('./batch_11').then((m) => m.RESEARCH_BATCH_11),
    import('./batch_12').then((m) => m.RESEARCH_BATCH_12),
    import('./batch_13').then((m) => m.RESEARCH_BATCH_13),
    import('./batch_14').then((m) => m.RESEARCH_BATCH_14),
  ]);
  return batches.flat();
}
