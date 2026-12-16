import { buildingGrid } from '../architecture/BuildingSurvey.js';
import { surveyFlue } from './FlueSurvey.js';

const EMPTY_GAPS = Object.freeze([]);
const positive = value => typeof value === 'number' && Number.isFinite(value) && value > 0;
const isId = value => typeof value === 'string' && value.length > 0 && value === value.trim();

function nonEmpty(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function isPoint(value, test) {
  return Array.isArray(value) && value.length === 3 &&
    Object.hasOwn(value, 0) && Object.hasOwn(value, 1) && Object.hasOwn(value, 2) &&
    test(value[0]) && test(value[1]) && test(value[2]);
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

export function sortFacilityGaps(list) {
  if (!Array.isArray(list) || list.length === 0) return EMPTY_GAPS;
  const seen = new Set();
  const out = [];
  for (const gap of list) {
    if (!gap || typeof gap !== 'object') continue;
    const dedupe = JSON.stringify([
      gap.scope ?? 'hearth',
      gap.hostId ?? null,
      gap.assetId ?? null,
      gap.portId ?? null,
      gap.target ?? null,
      gap.reason ?? '',
      gap.detail ?? '',
    ]);
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    out.push(Object.freeze(gap));
  }
  if (!out.length) return EMPTY_GAPS;
  out.sort((a, b) =>
    compareCodePoint(a.scope, b.scope) ||
    compareCodePoint(a.hostId ?? '', b.hostId ?? '') ||
    compareCodePoint(a.assetId ?? '', b.assetId ?? '') ||
    compareCodePoint(a.portId ?? '', b.portId ?? '') ||
    compareCodePoint(a.target ?? '', b.target ?? '') ||
    compareCodePoint(a.reason, b.reason) ||
    compareCodePoint(a.detail, b.detail));
  return Object.freeze(out);
}

export function hearthGap({ hostId, assetId, portId, hearthId, flueId, reason, detail }) {
  const cleanHost = nonEmpty(hostId);
  const cleanAsset = nonEmpty(assetId);
  const cleanPort = nonEmpty(portId);
  const cleanHearth = nonEmpty(hearthId);
  const cleanFlue = nonEmpty(flueId);
  const member = cleanPort ?? cleanHearth;
  const target = cleanAsset && member ? `${cleanAsset}::${member}` : (member ?? cleanAsset);
  return Object.freeze({
    scope: 'hearth',
    target,
    assetId: cleanAsset,
    portId: cleanPort,
    reason,
    detail,
    ...(cleanHost ? { hostId: cleanHost } : {}),
    ...(cleanHearth ? { hearthId: cleanHearth } : {}),
    ...(cleanFlue ? { flueId: cleanFlue } : {}),
  });
}

export function inspectHearthFlue(flue) {
  if (flue == null) {
    return { ok: false, id: null, incomplete: false, reason: 'missing_flue', detail: 'hearth lacks a flue declaration' };
  }
  if (typeof flue !== 'object' || Array.isArray(flue)) {
    return { ok: false, id: null, incomplete: false, reason: 'invalid_flue', detail: 'hearth flue must be an object' };
  }
  const { id, inlet, outlet, passageCells, minWidthM } = flue;
  if (!isId(id)) {
    return { ok: false, id: null, incomplete: false, reason: 'missing_flue_id', detail: 'hearth flue lacks a valid id' };
  }
  if (inlet == null || outlet == null || passageCells == null || minWidthM == null) {
    return {
      ok: true,
      id,
      incomplete: true,
      reason: 'missing_flue_data',
      detail: 'hearth flue is missing inlet, outlet, passageCells, or minWidthM',
    };
  }
  if (!positive(minWidthM) || !Array.isArray(passageCells) ||
      !isPoint(inlet, Number.isSafeInteger) || !isPoint(outlet, Number.isSafeInteger)) {
    return {
      ok: false,
      id,
      incomplete: false,
      reason: 'invalid_flue_layout',
      detail: 'hearth flue layout requires integer inlet/outlet, passageCells array, and positive minWidthM',
    };
  }
  const seen = new Set();
  for (let i = 0; i < passageCells.length; i += 1) {
    if (!Object.hasOwn(passageCells, i) || !isPoint(passageCells[i], Number.isSafeInteger)) {
      return {
        ok: false,
        id,
        incomplete: false,
        reason: 'invalid_flue_passage',
        detail: 'hearth flue passageCells must contain only integer 3-tuples',
      };
    }
    const cellKey = `${passageCells[i][0]},${passageCells[i][1]},${passageCells[i][2]}`;
    if (seen.has(cellKey)) {
      return {
        ok: false,
        id,
        incomplete: false,
        reason: 'duplicate_flue_cell',
        detail: 'hearth flue passageCells contains duplicate coordinates',
      };
    }
    seen.add(cellKey);
  }
  return { ok: true, id, incomplete: false, reason: null, detail: '' };
}

export function inspectHearthGrid(grid) {
  if (grid == null) {
    return { ok: false, reason: 'missing_grid', detail: 'hearth lacks a measured voxel grid' };
  }
  if (typeof grid !== 'object' || Array.isArray(grid)) {
    return { ok: false, reason: 'invalid_grid', detail: 'hearth grid must be an object' };
  }
  const { dimX, dimY, dimZ, cellM, origin, solid } = grid;
  const dims = [dimX, dimY, dimZ];
  const validDims = dims.every(n => Number.isSafeInteger(n) && n > 0);
  const validOrigin = isPoint(origin, Number.isFinite);
  const validBounds = validDims && validOrigin && positive(cellM) &&
    dims.every((d, i) => Number.isFinite(origin[i] + d * cellM));
  if (!validBounds || (solid != null && typeof solid !== 'function')) {
    return {
      ok: false,
      reason: 'invalid_grid',
      detail: 'hearth grid has invalid dimensions, cellM, origin, or solid probe',
    };
  }
  return { ok: true, reason: null, detail: '' };
}

// Retain only the cells actually read by the passage, sides and sky probes.
// Do not retain an entire author's colour canvas in the prototype cache.
function probeFromSamples({dimX,dimY,dimZ,cellM,origin},samples) {
  return {dimX,dimY,dimZ,cellM,origin,
    solid:(x,y,z)=>samples.get((y*dimZ+z)*dimX+x)};
}

export function builtFacilities(entry,handle,raw) {
  const spec=handle?.facilities??entry?.facilities;
  if (!Array.isArray(spec?.hearths) || !spec.hearths.length) return spec;
  const assetId=nonEmpty(entry?.assetId)??nonEmpty(entry?.id)??nonEmpty(handle?.assetId)??nonEmpty(handle?.id);
  const measured=buildingGrid(raw,handle);
  const gaps=[];
  const addGap=(row,reason,detail)=>gaps.push(hearthGap({
    assetId,
    portId:row?.portId,
    hearthId:row?.id,
    flueId:row?.flue?.id,
    reason,
    detail,
  }));
  // An author cannot attest to clearance by supplying a replacement probe.
  if (!measured) {
    const hearths=spec.hearths.map(row=>{
      if (!row || typeof row!=='object' || Array.isArray(row)) {
        addGap(null,'invalid_hearth','hearth entry must be an object');
        return row;
      }
      const flueCheck=inspectHearthFlue(row.flue);
      if (!flueCheck.ok || flueCheck.incomplete) addGap(row,flueCheck.reason,flueCheck.detail);
      addGap(row,'missing_grid','hearth lacks a measured voxel grid');
      return {...row,grid:null};
    });
    return {...spec,hearths,gaps:sortFacilityGaps(gaps)};
  }
  const samples=new Map();
  const grid=probeFromSamples(measured,samples);
  const probe={...measured,solid(x,y,z) {
    const value=measured.solid(x,y,z);
    samples.set((y*measured.dimZ+z)*measured.dimX+x,value);
    return value;
  }};
  const hearths=spec.hearths.map(row=>{
    if (!row || typeof row!=='object' || Array.isArray(row)) {
      addGap(null,'invalid_hearth','hearth entry must be an object');
      return row;
    }
    const flueCheck=inspectHearthFlue(row.flue);
    if (!flueCheck.ok) {
      addGap(row,flueCheck.reason,flueCheck.detail);
      return {...row,grid:null};
    }
    if (flueCheck.incomplete) addGap(row,flueCheck.reason,flueCheck.detail);
    surveyFlue(probe,row.flue);
    return {...row,grid};
  });
  const sorted=sortFacilityGaps(gaps);
  return sorted.length ? {...spec,hearths,gaps:sorted} : {...spec,hearths};
}
