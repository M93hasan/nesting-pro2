import type { Result } from '../../model';

/**
 * Rank validated candidates by strictly shorter used roll length.
 * Returned state is explicit so a rejected candidate cannot mutate the run.
 */
export function selectBestNestingResult(input: {
  best?: Result;
  candidate: Result;
}): { accepted: boolean; best?: Result } {
  const { best, candidate } = input;
  if (candidate.validation.status !== 'passed') {
    return { accepted: false, best };
  }
  const accepted = !best || candidate.usedLengthMm < best.usedLengthMm;
  return { accepted, best: accepted ? candidate : best };
}
