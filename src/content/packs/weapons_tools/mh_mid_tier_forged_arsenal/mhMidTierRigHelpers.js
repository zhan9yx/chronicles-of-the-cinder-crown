/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mhMidTierRigHelpers.js
 * Pure-JS unit-quaternion SocketTransform, AttachmentProfile, gripSockets, Collider,
 * InteractionSocket, GarmentAssetMeta, Route C v2 HybridRenderHints (`mode: 'route_c_v2'`),
 * and AssetDiscoveryMeta builders for Wave 8 Round C11 `pack_c11_mh_mid_tier_forged_arsenal`.
 *
 * Strictly enforces the Track C authority boundary: defines visual silhouette, sockets,
 * dye channels, Route C cloth physics hints, and suggested rarityTier (2-3) with zero
 * combat attack/defense values or drop probability numbers.
 */

import { SHARED_MH_MID_TIER_MATERIALS } from './mhMidTierVoxelEngine.js';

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

const SOCKET_PARENT_BONE_MAP = Object.freeze({
  'grip.R': 'hand.R',
  'grip.L': 'hand.L',
  'back.high': 'chest',
  'back.low': 'spine',
  'belt.L': 'pelvis',
  'belt.R': 'pelvis',
  'cape.root': 'chest',
});

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

export function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

export function eulerToUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;

  const len = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze({
    x: round6(qx / len),
    y: round6(qy / len),
    z: round6(qz / len),
    w: round6(qw / len),
  });
}

export function composeColumnMajorMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  return Object.freeze([
    round6((1 - (yy + zz)) * scale.x),
    round6((xy + wz) * scale.x),
    round6((xz - wy) * scale.x),
    0,
    round6((xy - wz) * scale.y),
    round6((1 - (xx + zz)) * scale.y),
    round6((yz + wx) * scale.y),
    0,
    round6((xz + wy) * scale.z),
    round6((yz - wx) * scale.z),
    round6((1 - (xx + yy)) * scale.z),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

export function createGearSocketTransform(
  socketId,
  parentBoneId,
  pos = { x: 0, y: 0, z: 0 },
  eulerRad = [0, 0, 0]
) {
  const position = Object.freeze({
    x: round3(pos.x ?? 0),
    y: round3(pos.y ?? 0),
    z: round3(pos.z ?? 0),
  });
  const rotation = eulerToUnitQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = composeColumnMajorMat4(position, rotation, scale);

  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix,
  });
}

export function makeGearAabbCollider(id, ownerId, bounds, tag = 'weapon_tool_solid', isTrigger = false) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: isTrigger ? 0 : 2,
    isTrigger,
    ownerId,
    floorId: 0,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round3(bounds.min.x),
        y: round3(bounds.min.y),
        z: round3(bounds.min.z),
      }),
      max: Object.freeze({
        x: round3(bounds.max.x),
        y: round3(bounds.max.y),
        z: round3(bounds.max.z),
      }),
    }),
  });
}

export function createGearInteractionSocket({
  id,
  entityId,
  actionId,
  contactPos,
  approachOffset = { x: 0, y: 0.1, z: 0.45 },
  yawRad = 3.141593,
  actorAnchor = 'hand.R',
}) {
  const approachPos = {
    x: contactPos.x + approachOffset.x,
    y: contactPos.y + approachOffset.y,
    z: contactPos.z + approachOffset.z,
  };
  const exitPos = {
    x: contactPos.x + approachOffset.x * 1.2,
    y: contactPos.y + approachOffset.y * 1.2,
    z: contactPos.z + approachOffset.z * 1.2,
  };

  return Object.freeze({
    id,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: createGearSocketTransform(`${id}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: createGearSocketTransform(`${id}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: createGearSocketTransform(`${id}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 0.9,
    facingTolerance: 0.75,
    alignDuration: 0.18,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const ARCHETYPE_ATTACHMENT_PRESETS = Object.freeze({
  greatsword: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
  },
  katana: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'belt.L',
    exclusiveChannels: ['HAND_R', 'HAND_L'],
  },
  heavy_maul: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
  },
  twin_daggers: {
    handedness: 'dual_wield',
    equipmentSlot: 'dual_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.low',
    exclusiveChannels: ['HAND_R', 'HAND_L'],
  },
  charge_shield: {
    handedness: 'off_hand_shield',
    equipmentSlot: 'off_hand',
    primarySocket: 'grip.L',
    secondarySocket: null,
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_L', 'BACK_CENTER'],
  },
  hunting_bow: {
    handedness: 'two_handed',
    equipmentSlot: 'ranged_main',
    primarySocket: 'grip.L',
    secondarySocket: 'grip.R',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_LEFT'],
  },
  battleaxe: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
  },
  heavy_lance: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_RIGHT'],
  },
  heavy_arbalest: {
    handedness: 'two_handed',
    equipmentSlot: 'ranged_main',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
  },
  crystal_staff: {
    handedness: 'two_handed',
    equipmentSlot: 'main_hand',
    primarySocket: 'grip.R',
    secondarySocket: 'grip.L',
    stowSocket: 'back.high',
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_LEFT'],
  },
});

export function buildMidTierWeaponBundle(spec, bounds) {
  const preset = ARCHETYPE_ATTACHMENT_PRESETS[spec.gearArchetype] || ARCHETYPE_ATTACHMENT_PRESETS.greatsword;
  const h = bounds.max.y - bounds.min.y;
  const primaryBone = SOCKET_PARENT_BONE_MAP[preset.primarySocket] || 'hand.R';
  const primaryPos = { x: 0, y: round3(h * 0.2), z: 0 };
  const primaryGrip = createGearSocketTransform(preset.primarySocket, primaryBone, primaryPos, [0, 0, 0]);

  let secondaryGrip = null;
  if (preset.secondarySocket) {
    const secondaryBone = SOCKET_PARENT_BONE_MAP[preset.secondarySocket] || 'hand.L';
    secondaryGrip = createGearSocketTransform(
      preset.secondarySocket,
      secondaryBone,
      { x: 0, y: round3(h * 0.3), z: 0 },
      [0, 0, 0]
    );
  }

  const stowBone = SOCKET_PARENT_BONE_MAP[preset.stowSocket] || 'chest';
  const stowGrip = createGearSocketTransform(
    preset.stowSocket,
    stowBone,
    { x: 0, y: round3(h * 0.48), z: -0.06 },
    [0, 0, 0.38]
  );

  const clearanceCollider = makeGearAabbCollider(
    `${spec.id}_clearance_aabb`,
    spec.id,
    {
      min: { x: bounds.min.x - 0.02, y: bounds.min.y, z: bounds.min.z - 0.02 },
      max: { x: bounds.max.x + 0.02, y: bounds.max.y + 0.02, z: bounds.max.z + 0.02 },
    },
    'attachment_clearance',
    false
  );

  const profileObj = {
    handedness: preset.handedness,
    primarySocket: preset.primarySocket,
    primaryGrip,
    stowSocket: preset.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: Object.freeze([clearanceCollider]),
    exclusiveChannels: Object.freeze([...preset.exclusiveChannels]),
  };
  if (preset.secondarySocket && secondaryGrip) {
    profileObj.secondarySocket = preset.secondarySocket;
    profileObj.secondaryGrip = secondaryGrip;
  }

  const attachmentProfile = Object.freeze(profileObj);
  const gripSockets = Object.freeze(
    secondaryGrip ? [primaryGrip, secondaryGrip, stowGrip] : [primaryGrip, stowGrip]
  );
  const colliders = Object.freeze([
    makeGearAabbCollider(`${spec.id}_col_main`, spec.id, bounds, 'mh_forged_weapon_solid', false),
  ]);
  const interactionSockets = Object.freeze([
    createGearInteractionSocket({
      id: `${spec.id}_sock_equip`,
      entityId: spec.id,
      actionId: 'equip_monster_forged_weapon',
      contactPos: primaryPos,
      actorAnchor: primaryBone,
    }),
    createGearInteractionSocket({
      id: `${spec.id}_sock_exhibit`,
      entityId: spec.id,
      actionId: 'mount_on_guild_trophy_rack',
      contactPos: { x: 0, y: round3(h * 0.5), z: 0 },
      actorAnchor: 'feet',
    }),
  ]);

  return {
    preset,
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  };
}

export function buildRouteCV2GarmentBundle(spec, bounds, iconRecipe) {
  const gs = spec.garmentSpec;
  const clearanceByRegion = {};
  for (const region of gs.bodyMask) {
    clearanceByRegion[region] = gs.shellOffsetMeters;
  }

  const dyeChannels = Object.freeze({
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  const dualDyeMask = Object.freeze({
    primaryChannel: true,
    secondaryChannel: true,
    fixedHardwareTrim: true,
    primaryZoneLabel: gs.primaryZoneLabel,
    secondaryZoneLabel: gs.secondaryZoneLabel,
  });

  const softClothZones = Object.freeze([
    Object.freeze({
      zoneId: `${spec.id}_cloth_zone`,
      anchorBoneId: gs.anchorBone,
      colliderProxyType: 'obb_chain',
      swingWeightRange: Object.freeze([0.15, 0.92]),
      stiffness: gs.stiffness,
      damping: gs.damping,
      windResponse: gs.windScale,
      collisionRadiusM: gs.collisionRadius,
    }),
  ]);

  const hybridRenderHints = Object.freeze({
    mode: 'route_c_v2',
    routeVersion: 'route_c_v2',
    partArchetype: spec.gearArchetype,
    detachablePart: true,
    colliderProxyType: 'obb_chain',
    anchorBone: gs.anchorBone,
    clothZone: `${spec.id}_cloth_zone`,
    stiffness: gs.stiffness,
    damping: gs.damping,
    windScale: gs.windScale,
    collisionRadius: gs.collisionRadius,
    maxSwingDeg: gs.maxSwingDeg,
    materialFinish: gs.materialFinish,
    dyeChannels,
    dualDyeMask,
    softClothZones,
    expressionBlendTags: Object.freeze(['hunter_ready', 'wind_brace', 'sprint_pelage_flare']),
  });

  const garmentMeta = Object.freeze({
    slot: gs.slot,
    shellLayer: gs.shellLayer,
    shellOffsetMeters: gs.shellOffsetMeters,
    bodyMask: Object.freeze([...gs.bodyMask]),
    requiredBones: Object.freeze([...gs.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([]),
    dyeChannels,
    defaultPrimaryDyeId: gs.defaultPrimaryDyeId,
    defaultSecondaryDyeId: gs.defaultSecondaryDyeId,
    collectionId: 'c11_mh_mid_tier_forged_armors',
    acquisitionChannels: Object.freeze(['monster_material_guild_forge']),
    hybridRenderHints,
    iconRecipe,
  });

  const midY = round3((bounds.max.y - bounds.min.y) * 0.5);
  const colliders = Object.freeze([
    makeGearAabbCollider(`${spec.id}_col_garment`, spec.id, bounds, `garment_${gs.slot}`, true),
  ]);
  const interactionSockets = Object.freeze([
    createGearInteractionSocket({
      id: `${spec.id}_sock_equip_armor`,
      entityId: spec.id,
      actionId: 'equip_monster_hunter_garment',
      contactPos: { x: 0, y: midY, z: 0 },
      actorAnchor: 'hand.R',
    }),
    createGearInteractionSocket({
      id: `${spec.id}_sock_display_stand`,
      entityId: spec.id,
      actionId: 'inspect_hunter_armor_stand',
      contactPos: { x: 0, y: midY, z: 0 },
      approachOffset: { x: 0, y: 0.14, z: 0.55 },
      actorAnchor: 'feet',
    }),
  ]);

  return {
    garmentMeta,
    hybridRenderHints,
    colliders,
    interactionSockets,
  };
}

export function buildMidTierIconRecipe(spec) {
  const isGarment = spec.category === 'garment';
  return Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: isGarment && spec.garmentSpec?.slot === 'cloak_backpiece' ? 146 : 36,
    elevationDeg: 25,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_MH_MID_TIER_MATERIALS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_MH_MID_TIER_MATERIALS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_MH_MID_TIER_MATERIALS[1]]),
    ...(isGarment ? { canonicalBodyProfile: 'human_balanced_v1' } : {}),
  });
}

export function buildMidTierDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const isGarment = spec.category === 'garment';
  const base = {
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: isGarment ? 'signature_appearance' : 'weapon',
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `sig_v1_${spec.id}`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([spec.polityId, 'guild_monster_forge']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  };
  if (isGarment) {
    base.hybridProfileId = 'route_c_v2_cloth';
  }
  return Object.freeze(base);
}
