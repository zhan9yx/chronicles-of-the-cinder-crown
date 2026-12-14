/**
 * @file src/content/packs/weapons_tools/rigAndSocketHelpers.js
 * Unit-quaternion SocketTransform, AttachmentProfile, gripSockets, Collider,
 * InteractionSocket, VoxelBuildBudget, and IconRecipe builders for Track C C2-06.
 */

export const SHARED_WEAPON_MATERIAL_KEYS = Object.freeze([
  'mat_wep_timber_horn_leather',
  'mat_wep_forged_metal_gem',
]);

export const SOCKET_PARENT_BONE_MAP = Object.freeze({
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

function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

/**
 * Converts XYZ intrinsic Euler angles (radians) into a normalized unit quaternion.
 */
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

/**
 * Builds a column-major 4x4 affine matrix tuple from position, unit quaternion, and scale.
 */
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

  const sx = scale.x;
  const sy = scale.y;
  const sz = scale.z;

  return Object.freeze([
    round6((1 - (yy + zz)) * sx),
    round6((xy + wz) * sx),
    round6((xz - wy) * sx),
    0,
    round6((xy - wz) * sy),
    round6((1 - (xx + zz)) * sy),
    round6((yz + wx) * sy),
    0,
    round6((xz + wy) * sz),
    round6((yz - wx) * sz),
    round6((1 - (xx + yy)) * sz),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

export function createRigSocketTransform(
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

export function makeItemAabbCollider(id, ownerId, bounds, tag = 'weapon_tool_body') {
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

export function createItemInteractionSocket({
  id,
  entityId,
  actionId,
  contactPos,
  approachOffset = { x: 0, y: 0, z: 0.45 },
  yawRad = 0,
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
    approachLocal: createRigSocketTransform(
      `${id}_approach`,
      'root',
      approachPos,
      [0, yawRad, 0]
    ),
    contactLocal: createRigSocketTransform(
      `${id}_contact`,
      'root',
      contactPos,
      [0, yawRad, 0]
    ),
    exitLocal: createRigSocketTransform(
      `${id}_exit`,
      'root',
      exitPos,
      [0, yawRad, 0]
    ),
    actorAnchor,
    approachRadius: 0.9,
    facingTolerance: 0.75,
    alignDuration: 0.18,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function buildWeaponAttachmentAndSockets({
  id,
  bounds,
  primarySocket,
  primaryPos,
  primaryEuler,
  secondarySocket = null,
  secondaryPos = null,
  secondaryEuler = null,
  stowSocket,
  stowPos,
  stowEuler,
  exclusiveChannels,
  primaryActionId,
}) {
  const primaryBone = SOCKET_PARENT_BONE_MAP[primarySocket] || 'hand.R';
  const primaryGrip = createRigSocketTransform(
    primarySocket,
    primaryBone,
    primaryPos,
    primaryEuler
  );

  let secondaryGrip = null;
  if (secondarySocket && secondaryPos) {
    const secondaryBone = SOCKET_PARENT_BONE_MAP[secondarySocket] || 'hand.L';
    secondaryGrip = createRigSocketTransform(
      secondarySocket,
      secondaryBone,
      secondaryPos,
      secondaryEuler || [0, 0, 0]
    );
  }

  const stowBone = SOCKET_PARENT_BONE_MAP[stowSocket] || 'chest';
  const stowGrip = createRigSocketTransform(
    stowSocket,
    stowBone,
    stowPos,
    stowEuler
  );

  const clearanceCollider = makeItemAabbCollider(
    `${id}_clearance_aabb`,
    id,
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
    primarySocket,
    primaryGrip,
    stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: Object.freeze([clearanceCollider]),
    exclusiveChannels: Object.freeze([...exclusiveChannels]),
  };
  if (secondarySocket && secondaryGrip) {
    profileObj.secondarySocket = secondarySocket;
    profileObj.secondaryGrip = secondaryGrip;
  }

  const attachmentProfile = Object.freeze(profileObj);
  const gripSockets = Object.freeze(
    secondaryGrip
      ? [primaryGrip, secondaryGrip, stowGrip]
      : [primaryGrip, stowGrip]
  );

  const colliders = Object.freeze([
    makeItemAabbCollider(`${id}_col_main`, id, bounds, 'weapon_tool_solid'),
  ]);

  const interactionSockets = Object.freeze([
    createItemInteractionSocket({
      id: `${id}_sock_pickup`,
      entityId: id,
      actionId: 'pickup_or_equip_item',
      contactPos: primaryPos,
      approachOffset: { x: 0, y: 0.1, z: 0.45 },
      yawRad: 3.141593,
      actorAnchor: primaryBone,
    }),
    createItemInteractionSocket({
      id: `${id}_sock_use`,
      entityId: id,
      actionId: primaryActionId,
      contactPos: secondaryPos || primaryPos,
      approachOffset: { x: 0.15, y: 0.1, z: 0.4 },
      yawRad: 3.141593,
      actorAnchor: primaryBone,
    }),
    createItemInteractionSocket({
      id: `${id}_sock_appraise`,
      entityId: id,
      actionId: 'appraise_guild_artifact',
      contactPos: {
        x: 0,
        y: round3((bounds.max.y - bounds.min.y) * 0.5),
        z: 0,
      },
      approachOffset: { x: 0, y: 0.15, z: 0.55 },
      yawRad: 3.141593,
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

export function createWeaponVoxelBudget({
  declaredPrimitives,
  declaredVertices,
  voxelSizeMeters = 0.02,
}) {
  return Object.freeze({
    category: 'weapon_tool',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives,
    maxVertices: 3000,
    declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_WEAPON_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

export function createWeaponIconRecipe(
  assetId,
  {
    azimuthDeg = 35,
    elevationDeg = 24,
    outputSizePx = 128,
    cameraFramingRatio = 0.86,
  } = {}
) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx,
    cameraFramingRatio,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['mat_wep_forged_metal_gem']),
    secondaryMaterialIds: Object.freeze(['mat_wep_timber_horn_leather']),
    fixedMaterialIds: Object.freeze(['mat_wep_forged_metal_gem']),
  });
}
