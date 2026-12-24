import { resolveCanonicalAssetRef } from '../../../content/packs/AssetIdAliases.js';

/** Authoring vocabulary shared by admission, the handoff queue and scene hydration. */
export const questAssetCategories = [
  'buildings_and_architecture', 'small_props_culinary_relics', 'furnishings_and_interiors',
  'creatures_fauna_and_pets', 'flora_and_landforms', 'weapons_tools_and_wardrobe',
  'vehicles_ships_and_mechanisms', 'monumental_structures',
];
const channels = ['kineticParts','clothParts','glassPanes','waterFeatures','articulations','motionProfile'];

export function validDimensions(values) {
  return Array.isArray(values) && values.length === 3 &&
    values.every(n => Number.isFinite(n) && n >= .01 && n <= 200);
}

/** A fallback stays in the ordinary prop fields so older renderers can load the scene. */
export function validateRequests(q, refs, {shape, check, id, prose}) {
  const requests = q.customAssetRequests === undefined ? [] : q.customAssetRequests;
  check(Array.isArray(requests), 'Invalid customAssetRequests');
  const byId = new Map();
  for (const r of requests) {
    shape(r, 'assetId targetPackId category nameZh dimensionsMeters placement styleBriefZh fallbackAssetId fallbackPackId', 'dynamicHints');
    for (const key of ['assetId','targetPackId','fallbackAssetId','fallbackPackId']) id(r[key]);
    check(!byId.has(r.assetId) && r.assetId !== r.fallbackAssetId, 'Duplicate or self-referencing request '+r.assetId);
    check(questAssetCategories.includes(r.category), 'Invalid asset category');
    check(validDimensions(r.dimensionsMeters), 'Invalid dimensionsMeters');
    check(['dry','quay','slope'].includes(r.placement), 'Invalid request placement');
    prose(r.nameZh);
    prose(r.styleBriefZh);
    check(r.nameZh.length <= 32 && r.styleBriefZh.length >= 12 && r.styleBriefZh.length <= 500, 'Invalid asset brief');
    if (r.dynamicHints !== undefined) {
      shape(r.dynamicHints, '', channels.join(' '));
      for (const hint of Object.values(r.dynamicHints)) prose(hint);
    }
    if (refs) {
      check(refs.get(r.fallbackAssetId) === r.fallbackPackId, 'Unknown fallback pack/asset '+r.fallbackAssetId);
      check(!refs.has(r.assetId) || refs.get(r.assetId) === r.targetPackId, 'Wrong target pack '+r.assetId);
    }
    byId.set(r.assetId, r);
  }
  const used = new Set();
  for (const scene of q.scenes) for (const p of scene.props) {
    if (p.customAssetRef === undefined) continue;
    const r = byId.get(p.customAssetRef);
    check(r && scene.placement === r.placement && p.assetId === r.fallbackAssetId &&
      p.packId === r.fallbackPackId, 'Invalid customAssetRef '+p.customAssetRef);
    used.add(r.assetId);
  }
  check(used.size === byId.size, 'Unused custom asset request');
}

function canonical(value) {
  if (value && typeof value === 'object' && !Array.isArray(value))
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}

/** Collapse identical cross-quest requests, retaining ownership and every scene reference. */
export function collectQuestRequests(quests, refs = new Map()) {
  const records = new Map();
  for (const q of quests) for (const request of q.customAssetRequests ?? []) {
    const spec = canonical(request);
    const prior = records.get(spec.assetId);
    if (prior && JSON.stringify(prior.spec) !== JSON.stringify(spec))
      throw TypeError('Conflicting asset request '+spec.assetId);
    const row = prior ?? {spec, uses:[]};
    for (const scene of q.scenes) if (scene.props.some(p => p.customAssetRef === spec.assetId))
      row.uses.push({questId:q.id, sceneId:scene.id});
    records.set(spec.assetId, row);
  }
  return [...records.values()].map(({spec, uses}) => ({
    ...spec, uses, status:refs.get(spec.assetId) === spec.targetPackId ? 'fulfilled' : 'pending',
  })).sort((a,b) => a.assetId.localeCompare(b.assetId));
}

/** Never substitute the first model from a partially delivered pack. */
export function resolveQuestAsset(spec, request, hasAsset) {
  const target = request && resolveCanonicalAssetRef(request.targetPackId, request.assetId);
  const custom = target && hasAsset(target.packId, target.assetId);
  const ref = custom ? target : resolveCanonicalAssetRef(spec.packId, spec.assetId);
  return {...ref, requestedAssetId:request?.assetId ?? spec.assetId,
    resolvedAssetId:ref.assetId, usingFallback:!!request && !custom};
}
