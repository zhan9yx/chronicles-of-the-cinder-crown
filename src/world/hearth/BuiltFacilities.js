import { buildingGrid } from '../architecture/BuildingSurvey.js';
import { surveyFlue } from './FlueSurvey.js';

// Retain only the cells actually read by the passage, sides and sky probes.
// Do not retain an entire author's colour canvas in the prototype cache.
function probeFromSamples({dimX,dimY,dimZ,cellM,origin},samples) {
  return {dimX,dimY,dimZ,cellM,origin,
    solid:(x,y,z)=>samples.get((y*dimZ+z)*dimX+x)};
}

export function builtFacilities(entry,handle,raw) {
  const spec=handle?.facilities??entry.facilities;
  if (!spec?.hearths?.length) return spec;
  const measured=buildingGrid(raw,handle);
  // An author cannot attest to clearance by supplying a replacement probe.
  if (!measured) return {...spec,hearths:spec.hearths.map(row=>({...row,grid:null}))};
  const samples=new Map();
  const grid=probeFromSamples(measured,samples);
  const probe={...measured,solid(x,y,z) {
    const value=measured.solid(x,y,z);
    samples.set((y*measured.dimZ+z)*measured.dimX+x,value);
    return value;
  }};
  const hearths=spec.hearths.map(row=>{
    surveyFlue(probe,row.flue);
    return {...row,grid};
  });
  return {...spec,hearths};
}
