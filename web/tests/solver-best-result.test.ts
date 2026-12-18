import { describe, expect, it } from 'vitest';
import type { Result } from '../src/model';
import { selectBestNestingResult } from '../src/application/nesting/selectBestNestingResult';

const result = (usedLengthMm: number, status: 'passed'|'failed'='passed'): Result => ({
  documentRevision: 1,
  solverRevision: 'test',
  seed: 'test',
  elapsedSeconds: 0,
  usedLengthMm,
  placements: [],
  validation: { status, overlapAreaMm2: 0, maxBoundaryViolationMm: 0, minClearanceMm: null, errors: [] },
});

describe('best validated candidate selection', () => {
  it('accepts the first roll result, then only strictly shorter results', () => {
    const first = result(100), improved = result(80), equal = result(80);
    expect(selectBestNestingResult({ candidate: first })).toEqual({ accepted: true, best: first });
    expect(selectBestNestingResult({ best: first, candidate: improved })).toEqual({ accepted: true, best: improved });
    expect(selectBestNestingResult({ best: improved, candidate: equal })).toEqual({ accepted: false, best: improved });
  });

  it('rejects unvalidated or failed candidates even if they look better', () => {
    const best = result(90);
    const candidate = result(1, 'failed');
    expect(selectBestNestingResult({ best, candidate })).toEqual({ accepted: false, best });
  });

  it('returns explicit state without mutating the best candidate', () => {
    const best = result(90), candidate = result(95);
    const outcome = selectBestNestingResult({ best, candidate });
    expect(outcome).toEqual({ accepted: false, best });
    expect(outcome.best).toBe(best);
  });
});
