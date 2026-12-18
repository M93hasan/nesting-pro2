import { SOLVER_REVISION, type Document, type Result } from '../../model';
import { solverCopies } from '../../import/sparrow';
import type { Candidate } from '../../workers/protocol';

/** Maps Sparrow coordinates into Serula placements without altering geometry. */
export function candidateResult(doc:Document,candidate:Candidate,seed:string):Result {
  const copies=solverCopies(doc);
  const originals=new Map((doc.placements??[]).map(copy=>[`${copy.partId}:${copy.copyIndex}`,copy] as const));
  return {documentRevision:candidate.documentRevision,solverRevision:SOLVER_REVISION,seed:candidate.attemptSeed??seed,
    elapsedSeconds:candidate.elapsedMs/1000,usedLengthMm:candidate.solution.strip_width,
    placements:candidate.solution.layout.placed_items.map(p=>{
      if(p.transformation.reflected)throw Error('Solver returned a reflected part, but Serula reflection is disabled.');
      const copy=copies[p.item_id],partId=copy?.partId ?? `unknown:${p.item_id}`,copyIndex=copy?.copyIndex ?? 0;
      const original=originals.get(`${partId}:${copyIndex}`);
      // solverInput transposes the solver geometry. Swap the translation axes
      // back and invert the solver rotation so the original DXF orientation is
      // preserved while nesting advances down the material length.
      const yMm=p.transformation.translation[0];
      return {partId,copyIndex,xMm:p.transformation.translation[1],yMm,angleDeg:-p.transformation.rotation,
        ...(original?.mirrorX?{mirrorX:true}:{}),...(original?.mirrorY?{mirrorY:true}:{}),
        ...(original?.orientationLocked?{orientationLocked:true}:{})};
    }), validation:{status:'pending',overlapAreaMm2:0,maxBoundaryViolationMm:0,minClearanceMm:null,errors:[]}};
}
