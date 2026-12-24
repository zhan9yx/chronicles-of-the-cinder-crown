import registry from '../../../data/asset_standards/asset_id_aliases.v1.json' with { type: 'json' };

const aliases = new Map(Object.entries(registry.aliases));

export function resolveCanonicalAssetId(id) {
  let canonicalId = id;
  for (let hops = 0; aliases.has(canonicalId); hops += 1) {
    if (hops === aliases.size) throw new Error(`Cyclic asset ID alias: ${id}`);
    canonicalId = aliases.get(canonicalId).canonicalId;
  }
  return canonicalId;
}

export function isRetiredAssetId(id) {
  return aliases.has(id) && aliases.get(id).catalogRemovalDeferred !== true;
}

// Legacy references may carry the retired pack as well as the retired entry ID.
export function resolveCanonicalAssetRef(packId, assetId) {
  const alias = aliases.get(assetId);
  if (!alias || (packId !== alias.retiredPackId && packId !== alias.canonicalPackId)) {
    return { packId, assetId };
  }
  const canonicalId = resolveCanonicalAssetId(assetId);
  let canonicalPackId = alias.canonicalPackId;
  for (let id = alias.canonicalId; id !== canonicalId; id = aliases.get(id).canonicalId) {
    canonicalPackId = aliases.get(id).canonicalPackId ?? canonicalPackId;
  }
  return { packId: canonicalPackId ?? packId, assetId: canonicalId };
}
