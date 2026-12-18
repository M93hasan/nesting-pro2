import type {Document,Part,Placement,Result,Ring} from '../model';
import {collisionRing} from './validate';

const rotatedBounds=(ring:Ring,angleDeg:number,mirrorX=false,mirrorY=false)=>{
  const a=angleDeg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const [x,y] of ring){
    const mx=mirrorX?-x:x,my=mirrorY?-y:y;
    const rx=mx*c-my*s,ry=mx*s+my*c;
    x0=Math.min(x0,rx);y0=Math.min(y0,ry);x1=Math.max(x1,rx);y1=Math.max(y1,ry);
  }
  return [x0,y0,x1,y1] as const;
};

export function orientToStartCorner(doc:Document,result:Result):Result {
  if(!result.placements.length)return result;
  const width=doc.settings.materialWidthMm,inset=0;
  const parts=new Map(doc.parts.map(part=>[part.id,part] as const));
  const envelopes=new Map(doc.parts.map(part=>[part.id,collisionRing(part)] as const));
  const placements:Placement[]=result.placements.map(placement=>({...placement}));
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const placement of placements){
    const part=parts.get(placement.partId);
    if(!part)throw Error('Yerleşimde bilinmeyen parça bulundu.');
    const b=rotatedBounds(envelopes.get(part.id)!,placement.angleDeg,placement.mirrorX,placement.mirrorY);
    minX=Math.min(minX,placement.xMm+b[0]);maxX=Math.max(maxX,placement.xMm+b[2]);
    minY=Math.min(minY,placement.yMm+b[1]);maxY=Math.max(maxY,placement.yMm+b[3]);
  }
  const boundaryLength=result.usedLengthMm;
  if(!boundaryLength)throw Error('Yerleşim uzunluğu bulunamadı.');
  const dx=width-inset-maxX;
  // Workspace renders manufacturing +Y upward with an SVG Y flip:
  // y=0 is the visual bottom edge, y=boundaryLength is the visual top edge.
  const dy=(doc.settings.startCorner??'right-bottom')==='right-bottom'?inset-minY:boundaryLength-inset-maxY;
  for(const placement of placements){placement.xMm+=dx;placement.yMm+=dy;}
  return {...result,placements};
}
