import {expect,test} from 'vitest';
import {DEFAULT_SETTINGS,newPart,type Document,type Placement,type Result} from '../src/model';
import {packResultIntoSheets,sheetCapacityMm} from '../src/geometry/sheetPacking';
import {validate} from '../src/geometry/validate';

const part=(height:number,quantity=1)=>({...newPart([[0,0],[4,0],[4,height],[0,height]]),id:'p',name:'p',quantity});
const raw=(placements:Placement[],usedLengthMm=8):Result=>({documentRevision:1,solverRevision:'test',seed:'1',elapsedSeconds:0,
  usedLengthMm,sheetCount:1,placements,validation:{status:'pending',overlapAreaMm2:0,maxBoundaryViolationMm:0,minClearanceMm:null,errors:[]}});
const document=(overrides:{parts?:Document['parts'];settings?:Partial<Document['settings']>}={}):Document=>({
  name:'remnant',parts:overrides.parts??[part(4,2)],
  settings:{...DEFAULT_SETTINGS,materialType:'sheet',materialWidthMm:10,materialLengthMm:8,clearanceMm:0,startCorner:'right-bottom',...overrides.settings},
});

test('usable length caps every plate and increases the sheet count',()=>{
  const doc=document({settings:{sheetUsableLengthMm:5}});
  const packed=packResultIntoSheets(doc,raw([
    {partId:'p',copyIndex:0,xMm:0,yMm:0,angleDeg:0},
    {partId:'p',copyIndex:1,xMm:0,yMm:4,angleDeg:0},
  ]));
  expect(packed.sheetCount).toBe(2);
  expect(packed.placements.map(placement=>placement.sheetIndex)).toEqual([0,1]);
  expect(validate(doc,packed).status).toBe('passed');
});

test('remnant reports the free usable length on the last plate',()=>{
  const doc=document({parts:[part(3)],settings:{sheetUsableLengthMm:6}});
  const packed=packResultIntoSheets(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:0,angleDeg:0}]));
  expect(validate(doc,packed)).toMatchObject({status:'passed',lastSheetRemnantLengthMm:3});
});

test('a part taller than the usable length is rejected',()=>{
  const doc=document({parts:[part(6)],settings:{sheetUsableLengthMm:5}});
  expect(()=>packResultIntoSheets(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:0,angleDeg:0}])))
    .toThrow('sığmıyor');
});

test('validate rejects placements outside the usable region',()=>{
  const doc=document({parts:[part(2)],settings:{sheetUsableLengthMm:5}});
  expect(validate(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:0,angleDeg:0}]))).toMatchObject({status:'passed'});
  expect(validate(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:4,angleDeg:0}]))).toMatchObject({status:'failed'});
});

test('the usable region follows the start corner',()=>{
  const doc=document({parts:[part(2)],settings:{sheetUsableLengthMm:5,startCorner:'right-top'}});
  expect(validate(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:6,angleDeg:0}]))).toMatchObject({status:'passed',lastSheetRemnantLengthMm:3});
  expect(validate(doc,raw([{partId:'p',copyIndex:0,xMm:0,yMm:0,angleDeg:0}]))).toMatchObject({status:'failed'});
});

test('capacity defaults to the full plate and stays undefined without a length',()=>{
  expect(sheetCapacityMm({...DEFAULT_SETTINGS,materialLengthMm:8})).toBe(8);
  expect(sheetCapacityMm({...DEFAULT_SETTINGS,materialLengthMm:8,sheetUsableLengthMm:5})).toBe(5);
  expect(sheetCapacityMm({...DEFAULT_SETTINGS,materialLengthMm:8,sheetUsableLengthMm:20})).toBe(8);
  expect(sheetCapacityMm(DEFAULT_SETTINGS)).toBeUndefined();
});
