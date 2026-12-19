import {LIMITS,type Document,type Part,type Point,type Ring} from '../model';
import {bounds} from './normalize';
import {collisionRing,netArea} from './validate';

type PlateSpace={width:number;length:number;gap:number;plateCount:number};

const vertices=(part:Part)=>part.outer.length+part.holes.reduce((n,r)=>n+r.length,0);
const rotatedBox=(ring:Ring,degrees:number)=>{
  const rad=degrees*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  return bounds(ring.map(([x,y]):Point=>[x*c-y*s,x*s+y*c]));
};
const allowedAngles=(document:Document,part:Part):number[]=>{
  const locked=document.placements?.find(copy=>copy.partId===part.id&&copy.orientationLocked);
  return locked?[locked.angleDeg]
    :part.rotations.kind==='discrete'?part.rotations.degrees:[0,90];
};

function plateSpace(document:Document,plateCount:number):PlateSpace {
  if(!Number.isInteger(plateCount)||plateCount<1||plateCount>LIMITS.copies)throw Error('Plaka sayısı pozitif bir tam sayı olmalıdır.');
  const length=document.settings.materialLengthMm,width=document.settings.materialWidthMm,gap=document.settings.clearanceMm;
  if(!length||!Number.isFinite(length)||length<=0||!Number.isFinite(width)||width<=0||!Number.isFinite(gap)||gap<0)
    throw Error('Geçerli plaka ölçüleri ve parça aralığı girin.');
  const usableWidth=width-2*gap,usableLength=length-2*gap;
  if(usableWidth<=0||usableLength<=0)throw Error('Tam plaka için parça geometrisini ve plaka ölçülerini kontrol edin.');
  return {width:usableWidth,length:usableLength,gap,plateCount};
}

// A box grid is conservative: its slots never overlap even for concave DXF
// contours. Allowed orientations are considered, but user-locked angles win.
function gridSlots(document:Document,part:Part,space:PlateSpace):number {
  const envelope=collisionRing(part);
  const possible=allowedAngles(document,part).map(degrees=>{
    const [minX,minY,maxX,maxY]=rotatedBox(envelope,degrees);
    const w=maxX-minX,h=maxY-minY;
    if(!(w>0&&h>0))return 0;
    const across=Math.floor((space.width+space.gap+1e-7)/(w+space.gap));
    const down=Math.floor((space.length+space.gap+1e-7)/(h+space.gap));
    return Math.max(0,across*down*space.plateCount);
  });
  return Math.max(0,...possible);
}

// Mixed parts cannot be packed by a single box grid. Their conservative area
// budget uses the largest rotated bounding box the solver may choose, so the
// estimate never assumes the optimistic net contour area.
function footprintArea(document:Document,part:Part):number {
  const envelope=collisionRing(part);
  const locked=document.placements?.some(copy=>copy.partId===part.id&&copy.orientationLocked);
  const angles=part.rotations.kind==='continuous'&&!locked
    ? Array.from({length:12},(_,index)=>index*15)
    : allowedAngles(document,part);
  return Math.max(0,...angles.map(degrees=>{
    const [minX,minY,maxX,maxY]=rotatedBox(envelope,degrees);
    return (maxX-minX)*(maxY-minY);
  }));
}

function projectBudgets(document:Document,excluded:Set<string>) {
  const other=document.parts.filter(part=>!excluded.has(part.id));
  return {
    copyBudget:LIMITS.copies-other.reduce((sum,part)=>sum+part.quantity,0),
    vertexBudget:LIMITS.verticesTotal-other.reduce((sum,part)=>sum+part.quantity*vertices(part),0),
    usedOtherArea:other.reduce((sum,part)=>sum+netArea(part)*part.quantity,0),
  };
}

/** Conservative, bounded sheet capacity for a selected part without deleting any others. */
export function safeFullPlateQuantity(document:Document,selected:Part,plateCount=1):number {
  if(document.settings.materialType!=='sheet')throw Error('Tam plaka için malzeme tipini Plaka seçin.');
  const space=plateSpace(document,plateCount);
  const area=netArea(selected);
  if(!Number.isFinite(area)||area<=0)throw Error('Tam plaka için parça geometrisini ve plaka ölçülerini kontrol edin.');
  const budgets=projectBudgets(document,new Set([selected.id]));
  const vertexBudget=Math.floor(budgets.vertexBudget/vertices(selected));
  if(budgets.copyBudget<=0||vertexBudget<=0)throw Error('Yeni kopyalar için proje sınırı dolu.');
  const areaBudget=Math.floor(Math.max(0,space.width*space.length*plateCount-budgets.usedOtherArea)/area);
  const conservative=Math.min(budgets.copyBudget,vertexBudget,areaBudget,gridSlots(document,selected,space));
  if(!conservative||conservative<selected.quantity)
    throw Error('Mevcut parçalar ve ölçüler bu plakaya sığmıyor. Parça adetlerini veya malzeme boyutunu kontrol edin.');
  return conservative;
}

/**
 * Fill the current plates for several selected parts with an equal quantity
 * per part. A single-part selection keeps the exact box-grid capacity.
 */
export function safeFullPlateQuantities(document:Document,selected:Part[],plateCount=1):Map<string,number> {
  if(selected.length===1)return new Map([[selected[0].id,safeFullPlateQuantity(document,selected[0],plateCount)]]);
  if(!selected.length)throw Error('Tam plaka için en az bir parça seçin.');
  if(document.settings.materialType!=='sheet')throw Error('Tam plaka için malzeme tipini Plaka seçin.');
  const space=plateSpace(document,plateCount);
  const budgets=projectBudgets(document,new Set(selected.map(part=>part.id)));
  const totalFootprint=selected.reduce((sum,part)=>sum+Math.max(1e-9,footprintArea(document,part)),0);
  const totalVertices=selected.reduce((sum,part)=>sum+vertices(part),0);
  const maxArea=Math.max(0,space.width*space.length*plateCount-budgets.usedOtherArea);
  let quantity=Math.floor(maxArea/totalFootprint+1e-9);
  for(const part of selected)quantity=Math.min(quantity,gridSlots(document,part,space));
  quantity=Math.min(quantity,Math.floor(budgets.copyBudget/selected.length));
  if(totalVertices>0)quantity=Math.min(quantity,Math.floor(budgets.vertexBudget/totalVertices));
  if(!(quantity>=1)||selected.some(part=>quantity<part.quantity))
    throw Error('Mevcut parçalar ve ölçüler bu plakaya sığmıyor. Parça adetlerini veya malzeme boyutunu kontrol edin.');
  return new Map(selected.map(part=>[part.id,quantity]));
}

/**
 * Upper bound used by the full plate probe. It deliberately ignores the
 * conservative box grid and keeps only hard project and contour-area limits,
 * so the checked probe can discover layouts that interlock better.
 */
export function optimisticFullPlateQuantity(document:Document,selected:Part[],plateCount=1):number {
  if(!selected.length)throw Error('Tam plaka için en az bir parça seçin.');
  if(document.settings.materialType!=='sheet')throw Error('Tam plaka için malzeme tipini Plaka seçin.');
  const space=plateSpace(document,plateCount);
  const budgets=projectBudgets(document,new Set(selected.map(part=>part.id)));
  const totalNetArea=selected.reduce((sum,part)=>sum+Math.max(1e-9,netArea(part)),0);
  const totalVertices=selected.reduce((sum,part)=>sum+vertices(part),0);
  let quantity=Math.floor(Math.max(0,space.width*space.length*plateCount-budgets.usedOtherArea)/totalNetArea+1e-9);
  quantity=Math.min(quantity,Math.floor(budgets.copyBudget/selected.length));
  if(totalVertices>0)quantity=Math.min(quantity,Math.floor(budgets.vertexBudget/totalVertices));
  return Math.max(0,quantity);
}
