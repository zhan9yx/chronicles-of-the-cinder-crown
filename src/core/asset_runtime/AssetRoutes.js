import { readAtomicSpec } from '../../world/interaction/AtomicSpec.js';
import { replacementSystem } from './WorldAssetPolicy.js';
import { featureSpec } from './KineticAndWaterDriver.js';
import { resolveCanonicalAssetRef } from '../../content/packs/AssetIdAliases.js';

// A capability describes an available input. It never grants permission, stock,
// room membership, NPC spawns, quest progress or a right to a network command.
export function describeAsset(packId,entry) {
  const assetId=entry?.assetId ?? entry?.id;
  if (![packId,assetId].every(s=>typeof s==='string' && s.trim()===s && s.length))
    throw Error('Missing pack or asset identity');
  const routed=replacementSystem(packId,entry);
  const canBuild=typeof entry.buildVisual==='function';
  const physical=canBuild && !routed;
  const spec=readAtomicSpec(entry);
  const family=entry.creatureFamily?.id ?? null;
  if (entry.creatureFamily!==undefined && !(typeof family==='string' && family.trim()))
    throw Error('Missing family identity '+assetId);
  if (!physical && (spec || family)) throw Error('Nonphysical binding '+assetId);
  const uses=[];
  if (canBuild) uses.push('gallery');
  if (physical) {
    uses.push('world');
    if (entry.furnishingMeta) uses.push('furnishing');
    if (family) uses.push('family');
    if (spec?.ports) uses.push('host');
    if (spec?.item) uses.push('item');
  }
  return Object.freeze({packId,assetId,category:entry.category,system:routed,
    uses:Object.freeze(uses),family,channels:Object.freeze(Object.keys(featureSpec(null,entry))),
    ports:Object.freeze((spec?.ports??[]).map(p=>p.kind))});
}

export function indexPackEntries(packId,entries) {
  const byId=new Map();
  for (const entry of entries) {
    const key=entry.assetId ?? entry.id;
    if (typeof key!=='string' || !key.trim() || byId.has(key))
      throw Error('Duplicate or missing asset '+packId+'/'+key);
    byId.set(key,entry);
  }
  return byId;
}

/** Compile enabled descriptors once. No mesh builds, global cache or mutation of pack data. */
export function compileAssetRoutes(packs) {
  const byId=new Map(), byUse=new Map(), seen=new Set();
  for (const pack of packs) {
    if (seen.has(pack.packId)) throw Error('Duplicate pack '+pack.packId);
    seen.add(pack.packId);
    for (const entry of indexPackEntries(pack.packId,pack.entries).values()) {
      const row=describeAsset(pack.packId,entry);
      if (byId.has(row.assetId)) throw Error('Ambiguous asset '+row.assetId);
      byId.set(row.assetId,row);
      for (const use of row.uses) {
        if (!byUse.has(use)) byUse.set(use,[]);
        byUse.get(use).push(row);
      }
    }
  }
  const sorted=rows=>Object.freeze([...rows].sort((a,b)=>a.assetId<b.assetId?-1:a.assetId>b.assetId?1:0));
  const all=sorted(byId.values());
  for (const [key,rows] of byUse) byUse.set(key,sorted(rows));
  const empty=Object.freeze([]);
  return Object.freeze({
    all, select:use=>byUse.get(use) ?? empty,
    exact(packId,assetId,use='world') {
      const ref=resolveCanonicalAssetRef(packId,assetId);
      const row=byId.get(ref.assetId);
      return row?.packId===ref.packId && row.uses.includes(use) ? row : null;
    },
  });
}
