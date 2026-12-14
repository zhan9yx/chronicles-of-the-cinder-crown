/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/urbanFurnishingHelpers.js
 * Pure-JS SocketTransform, InteractionSocket, AABB Collider, IconRecipe, and C10
 * AssetDiscoveryMeta builders for `pack_c10_urban_streets_lanterns_and_clutter`.
 */

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const URBAN_FAMILY_IDS = Object.freeze([
  'c10_family_street_lanterns_awnings',
  'c10_family_market_stalls_crates_carts',
  'c10_family_wells_notices_alley_fixtures',
]);

export const SHARED_URBAN_FURNISHING_MATERIALS = Object.freeze([
  'voxel_c10_urban_wood_masonry_shared',
  'voxel_c10_urban_iron_lantern_shared',
]);

export function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

export function round2(n) {
  const v = Math.round(Number(n) * 100) / 100;
  return Object.is(v, -0) ? 0 : v;
}

export function makeUrbanSocketTransform(socketId, x, y, z, yawRad = 0, parentBoneId = 'root') {
  const half = yawRad * 0.5;
  const sinHalf = round4(Math.sin(half));
  const cosHalf = round4(Math.cos(half));
  const len = Math.hypot(sinHalf, cosHalf) || 1;
  const qy = round4(sinHalf / len);
  const qw = round4(cosHalf / len);
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);

  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: 0, y: qy, z: 0, w: qw }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

export function makeUrbanInteractionSocket({
  entityId,
  socketSuffix = 'front',
  actionId,
  actorAnchor = 'feet',
  contactZ = 0.65,
  contactX = 0,
  contactY = 0,
  yawRad = 3.141593,
}) {
  const socketId = `sock_${entityId}_${socketSuffix}`;
  const signZ = contactZ >= 0 ? 1 : -1;
  const approachPos = {
    x: contactX,
    y: contactY,
    z: round4(contactZ + 0.28 * signZ),
  };
  const exitPos = {
    x: contactX,
    y: contactY,
    z: round4(contactZ + 0.42 * signZ),
  };

  return Object.freeze({
    id: socketId,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeUrbanSocketTransform(
      `${socketId}_approach`,
      approachPos.x,
      approachPos.y,
      approachPos.z,
      yawRad
    ),
    contactLocal: makeUrbanSocketTransform(
      `${socketId}_contact`,
      contactX,
      contactY,
      contactZ,
      yawRad
    ),
    exitLocal: makeUrbanSocketTransform(
      `${socketId}_exit`,
      exitPos.x,
      exitPos.y,
      exitPos.z,
      yawRad
    ),
    actorAnchor,
    approachRadius: 0.65,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function makeUrbanAabbCollider(entityId, bounds, tag) {
  return Object.freeze({
    id: `col_${entityId}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entityId,
    floorId: 0,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round4(bounds.min.x),
        y: round4(bounds.min.y),
        z: round4(bounds.min.z),
      }),
      max: Object.freeze({
        x: round4(bounds.max.x),
        y: round4(bounds.max.y),
        z: round4(bounds.max.z),
      }),
    }),
  });
}

export function makeUrbanIconRecipe(entityId, azimuthDeg = 38, elevationDeg = 28) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_URBAN_FURNISHING_MATERIALS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_URBAN_FURNISHING_MATERIALS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_URBAN_FURNISHING_MATERIALS[1]]),
  });
}

export function buildUrbanDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['urban_street', 'market_plaza', 'town_alley']),
    climateTags: Object.freeze(['temperate']),
    cultureTags: Object.freeze(['four_realms_civic_life']),
    interactionPurpose: spec.interactionActionId,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}
