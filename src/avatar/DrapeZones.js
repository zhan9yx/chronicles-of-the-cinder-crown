const valid = id => typeof id === 'string' && !!id.trim() && id === id.trim();

// Panels are already expressed in socket-local metres. A name mapping is not
// enough to generate the missing cloth or to convert an exhibition mesh.
export function compileDrapeZones({hints,panels=[],boneMap={}} = {}) {
  const rows = hints?.softClothZones ?? [];
  if (!Array.isArray(rows) || !Array.isArray(panels)) throw TypeError('Invalid soft cloth declarations');
  const lookup = new Map(), zones = [], gaps = [], seen = new Set();
  for (const panel of panels) {
    if (!valid(panel?.zoneId) || lookup.has(panel.zoneId)) throw TypeError('Duplicate or unnamed cloth panel');
    lookup.set(panel.zoneId,panel);
  }
  for (const row of rows) {
    if (!valid(row?.zoneId) || !valid(row.anchorBoneId) || seen.has(row.zoneId))
      throw TypeError('Invalid or duplicate soft cloth zone');
    const {zoneId,anchorBoneId} = row;
    seen.add(zoneId);
    const socketId = boneMap instanceof Map ? boneMap.get(anchorBoneId) :
      boneMap && Object.hasOwn(boneMap,anchorBoneId) ? boneMap[anchorBoneId] : undefined;
    const panel = lookup.get(zoneId);
    const data = panel?.buffer ?? panel;
    if (!data || !(data.positions || data.attributes?.position ||
        (Number.isFinite(data.width) && data.width > 0 && Number.isFinite(data.length) && data.length > 0)))
      gaps.push({zoneId,reason:'missing_panel'});
    else if (panel.pinnedEdge !== 'top') gaps.push({zoneId,reason:'missing_pin'});
    else if (!valid(socketId) || panel.socketId !== socketId) gaps.push({zoneId,reason:'missing_socket_mapping'});
    else if (panel.channel != null && panel.channel !== 'cloth_wearable') gaps.push({zoneId,reason:'invalid_channel'});
    else zones.push({zoneId,socketId,panel});
  }
  for (const zoneId of lookup.keys()) if (!seen.has(zoneId)) gaps.push({zoneId,reason:'unknown_zone'});
  return {zones,gaps};
}
