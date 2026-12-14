/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/provenanceRigAndSockets.js
 * Pure-JS unit-quaternion SocketTransform, AttachmentProfile, gripSockets, Collider,
 * InteractionSocket, VoxelBuildBudget, IconRecipe, and C9 AssetDiscoveryMeta builders
 * for `pack_c9_signature_provenance_weapons`.
 *
 * Strictly respects the Track C authority boundary: defines visual silhouette, grip
 * sockets, dye/material channels, and suggested rarityTier (2-4) with zero combat
 * damage dice or drop probability numbers.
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

export const WEAPON_FAMILY_IDS = Object.freeze([
  'c9_family_longsword_greatsword',
  'c9_family_saber_hunting_blade',
  'c9_family_warhammer_maul',
  'c9_family_spear_halberd',
  'c9_family_battleaxe_hatchet',
  'c9_family_longbow_heavy_arbalest',
  'c9_family_arcane_astral_staff',
  'c9_family_dagger_stiletto',
  'c9_family_greatshield_targe',
]);

export const SHARED_PROVENANCE_WEAPON_MATERIALS = Object.freeze([
  'mat_c9_wpn_timber_horn_leather_shared',
  'mat_c9_wpn_bimetallic_crystal_shared',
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

export function createWeaponSocketTransform(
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
  const rotation = eulerToUnitQuat(
    eulerRad[0] ?? 0,
    eulerRad[1] ?? 0,
    eulerRad[2] ?? 0
  );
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

export function makeWeaponAabbCollider(id, ownerId, bounds, tag = 'weapon_tool_solid') {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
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

export function createWeaponInteractionSocket({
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
    approachLocal: createWeaponSocketTransform(`${id}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: createWeaponSocketTransform(`${id}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: createWeaponSocketTransform(`${id}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 0.9,
    facingTolerance: 0.75,
    alignDuration: 0.18,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function buildProvenanceAttachmentBundle(spec, bounds) {
  const att = spec.attachment;
  const primaryBone = SOCKET_PARENT_BONE_MAP[att.primarySocket] || 'hand.R';
  const primaryGrip = createWeaponSocketTransform(
    att.primarySocket,
    primaryBone,
    att.primaryPos,
    att.primaryEuler
  );

  let secondaryGrip = null;
  if (att.secondarySocket && att.secondaryPos) {
    const secondaryBone = SOCKET_PARENT_BONE_MAP[att.secondarySocket] || 'hand.L';
    secondaryGrip = createWeaponSocketTransform(
      att.secondarySocket,
      secondaryBone,
      att.secondaryPos,
      att.secondaryEuler || [0, 0, 0]
    );
  }

  const stowBone = SOCKET_PARENT_BONE_MAP[att.stowSocket] || 'chest';
  const stowGrip = createWeaponSocketTransform(
    att.stowSocket,
    stowBone,
    att.stowPos,
    att.stowEuler
  );

  const clearanceCollider = makeWeaponAabbCollider(
    `${spec.id}_clearance_aabb`,
    spec.id,
    {
      min: {
        x: bounds.min.x - 0.02,
        y: bounds.min.y,
        z: bounds.min.z - 0.02,
      },
      max: {
        x: bounds.max.x + 0.02,
        y: bounds.max.y + 0.02,
        z: bounds.max.z + 0.02,
      },
    },
    'attachment_clearance'
  );

  const profileObj = {
    primarySocket: att.primarySocket,
    primaryGrip,
    stowSocket: att.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: Object.freeze([clearanceCollider]),
    exclusiveChannels: Object.freeze([...att.exclusiveChannels]),
  };
  if (att.secondarySocket && secondaryGrip) {
    profileObj.secondarySocket = att.secondarySocket;
    profileObj.secondaryGrip = secondaryGrip;
  }

  const attachmentProfile = Object.freeze(profileObj);
  const gripSockets = Object.freeze(
    secondaryGrip ? [primaryGrip, secondaryGrip, stowGrip] : [primaryGrip, stowGrip]
  );
  const colliders = Object.freeze([
    makeWeaponAabbCollider(`${spec.id}_col_main`, spec.id, bounds, 'weapon_tool_solid'),
  ]);
  const interactionSockets = Object.freeze([
    createWeaponInteractionSocket({
      id: `${spec.id}_sock_pickup`,
      entityId: spec.id,
      actionId: 'pickup_or_equip_provenance_weapon',
      contactPos: att.primaryPos,
      actorAnchor: primaryBone,
    }),
    createWeaponInteractionSocket({
      id: `${spec.id}_sock_exhibit`,
      entityId: spec.id,
      actionId: 'mount_on_provenance_weapon_rack',
      contactPos: att.secondaryPos || att.primaryPos,
      approachOffset: { x: 0.14, y: 0.1, z: 0.42 },
      actorAnchor: primaryBone,
    }),
    createWeaponInteractionSocket({
      id: `${spec.id}_sock_appraise`,
      entityId: spec.id,
      actionId: 'appraise_forge_hallmark',
      contactPos: {
        x: 0,
        y: round3((bounds.max.y - bounds.min.y) * 0.5),
        z: 0,
      },
      approachOffset: { x: 0, y: 0.15, z: 0.55 },
      actorAnchor: 'feet',
    }),
  ]);

  return {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  };
}

export function buildProvenanceDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'weapon',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([spec.polityId, ...spec.extraCultureTags]),
    sourceEventTags: Object.freeze([...spec.sourceEventTags]),
    interactionPurpose: 'equip_or_exhibit_provenance_weapon',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}
