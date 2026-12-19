import {LIMITS,type Document,type Part,type Point} from '../model';
import {bounds} from './normalize';
import {collisionRing,netArea} from './validate';

type PlateSpace={width:number;length:number;gap:number;plateCount:number};

const vertices=(part:Part)=>part.outer.length+part.holes.reduce((n,r)=>n+r.length,0);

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
  const locked=document.placements?.find(copy=>copy.partId===part.id&&copy.orientationLocked);
  const angles=locked?[locked.angleDeg]
    :part.rotations.kind==='discrete'?part.rotations.degrees:[0,90];
  const possible=angles.map(degrees=>{
    const rad=degrees*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
    const rotated=envelope.map(([x,y]):Point=>[x*c-y*s,x*s+y*c]);
    const [minX,minY,maxX,maxY]=bounds(rotated);
    const w=maxX-minX,h=maxY-minY;
    if(!(w>0&&h>0))return 0;
    const across=Math.floor((space.width+space.gap+1e-7)/(w+space.gap));
    const down=Math.floor((space.length+space.gap+1e-7)/(h+space.gap));
    return Math.max(0,across*down*space.plateCount);
  });
  return Math.max(0,...possible);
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
 * Fill the current plates for several selected parts while preserving their
 * quantity ratio. A single-part selection keeps the exact box-grid capacity.
 */
export function safeFullPlateQuantities(document:Document,selected:Part[],plateCount=1):Map<string,number> {
  if(selected.length===1)return new Map([[selected[0].id,safeFullPlateQuantity(document,selected[0],plateCount)]]);
  if(!selected.length)throw Error('Tam plaka için en az bir parça seçin.');
  if(document.settings.materialType!=='sheet')throw Error('Tam plaka için malzeme tipini Plaka seçin.');
  const space=plateSpace(document,plateCount);
  const budgets=projectBudgets(document,new Set(selected.map(part=>part.id)));
  const bases=selected.map(part=>Math.max(1,part.quantity));
  const areas=selected.map(part=>Math.max(1e-9,netArea(part)));
  const partVertices=selected.map(vertices);
  const areaPerScale=bases.reduce((sum,base,index)=>sum+base*areas[index],0);
  const verticesPerScale=bases.reduce((sum,base,index)=>sum+base*partVertices[index],0);
  const copiesPerScale=bases.reduce((sum,base)=>sum+base,0);
  const maxArea=Math.max(0,space.width*space.length*plateCount-budgets.usedOtherArea);
  let scale=maxArea/areaPerScale;
  for(const [index,part] of selected.entries()){
    const slots=gridSlots(document,part,space);
    if(!slots)throw Error('Mevcut parçalar ve ölçüler bu plakaya sığmıyor. Parça adetlerini veya malzeme boyutunu kontrol edin.');
    scale=Math.min(scale,slots/bases[index]);
  }
  scale=Math.min(scale,budgets.copyBudget/copiesPerScale);
  if(verticesPerScale>0)scale=Math.min(scale,budgets.vertexBudget/verticesPerScale);
  if(!(scale>0))throw Error('Yeni kopyalar için proje sınırı dolu.');
  const quantities=new Map(selected.map((part,index)=>[part.id,Math.floor(bases[index]*scale)] as const));
  // Flooring keeps the total below the area budget, but a tiny scale must
  // still leave one copy of each selected part.
  for(const [index,part] of selected.entries()){
    const quantity=Math.max(1,quantities.get(part.id)!);
    if(quantity>gridSlots(document,part,space))throw Error('Mevcut parçalar ve ölçüler bu plakaya sığmıyor. Parça adetlerini veya malzeme boyutunu kontrol edin.');
    quantities.set(part.id,quantity);
  }
  const totalArea=selected.reduce((sum,part)=>sum+(quantities.get(part.id)??0)*Math.max(1e-9,netArea(part)),0);
  const totalCopies=selected.reduce((sum,part)=>sum+(quantities.get(part.id)??0),0);
  const totalVertices=selected.reduce((sum,part,index)=>sum+(quantities.get(part.id)??0)*partVertices[index],0);
  if(totalArea>maxArea+1e-6||totalCopies>budgets.copyBudget||totalVertices>budgets.vertexBudget)
    throw Error('Mevcut parçalar ve ölçüler bu plakaya sığmıyor. Parça adetlerini veya malzeme boyutunu kontrol edin.');
  return quantities;
}
