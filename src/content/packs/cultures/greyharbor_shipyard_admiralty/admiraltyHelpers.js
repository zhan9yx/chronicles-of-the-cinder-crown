/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyHelpers.js
 * Spatial collider, unit-quaternion socket, attachmentProfile, budget, and atlas
 * icon recipe helpers for Track C C4-06 (`pack_c4_culture_greyharbor_shipyard_admiralty`).
 */

export const POLITY_GREYHARBOR = 'kingdom_greyharbor_south';
export const DOMAIN_CULTURES = 'cultures';

export const MAT_KEYS_SHIPYARD_ARCH = Object.freeze([
  'mat_c4_gh_coral_ashlar',
  'mat_c4_gh_teak_gantry',
  'mat_c4_gh_sea_slate_roof',
  'mat_c4_gh_gilded_brass_glow',
]);

export const MAT_KEYS_DUAL_ADMIRALTY = Object.freeze([
  'mat_c4_gh_teak_felt_canvas',
  'mat_c4_gh_gilded_brass_steel',
]);

export const MAT_KEYS_SINGLE_BANQUET = Object.freeze([
  'mat_c4_gh_harbor_banquet',
]);

export const SOCKET_PARENT_BONES = Object.freeze({
  'grip.R': 'hand.R',
  'grip.L': 'hand.L',
  'back.high': 'chest',
  'back.low': 'spine',
  'belt.L': 'pelvis',
  'belt.R': 'pelvis',
  'cape.root': 'chest',
});

function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

export function eulerToUnitQuaternion(rx = 0, ry = 0, rz = 0) {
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
  const norm = Math.hypot(qx, qy, qz, qw) || 1;

  return Object.freeze({
    x: round6(qx / norm),
    y: round6(qy / norm),
    z: round6(qz / norm),
    w: round6(qw / norm),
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

export function createSocketTransform(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: round3(pos.x ?? 0),
    y: round3(pos.y ?? 0),
    z: round3(pos.z ?? 0),
  });
  const rotation = eulerToUnitQuaternion(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix: composeColumnMajorMat4(position, rotation, scale),
  });
}

export function makeAabbCollider(id, ownerId, minX, minY, minZ, maxX, maxY, maxZ, tag = 'solid_aabb', floorId = 0) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: round3(minX), y: round3(minY), z: round3(minZ) }),
      max: Object.freeze({ x: round3(maxX), y: round3(maxY), z: round3(maxZ) }),
    }),
  });
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  x,
  y = 0,
  z,
  dx = 0,
  dz = 0.7,
  yawRad = 3.141593,
  actorAnchor = 'feet',
  approachRadius = 1.05,
}) {
  return Object.freeze({
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: createSocketTransform(`${id}_approach`, 'root', { x: x + dx, y, z: z + dz }, [0, yawRad, 0]),
    contactLocal: createSocketTransform(`${id}_contact`, 'root', { x, y, z }, [0, yawRad, 0]),
    exitLocal: createSocketTransform(`${id}_exit`, 'root', { x: x + dx * 1.2, y, z: z + dz * 1.2 }, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: round3(approachRadius),
    facingTolerance: 0.7,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createAdmiraltyIconRecipe(
  assetId,
  {
    azimuthDeg = 36,
    elevationDeg = 26,
    outputSizePx = 128,
    cameraFramingRatio = 0.85,
    primaryMat = 'mat_c4_gh_teak_felt_canvas',
    secondaryMat = 'mat_c4_gh_gilded_brass_steel',
    fixedMat = 'mat_c4_gh_gilded_brass_steel',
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
    primaryMaterialIds: Object.freeze([primaryMat]),
    secondaryMaterialIds: Object.freeze([secondaryMat]),
    fixedMaterialIds: Object.freeze([fixedMat]),
  });
}

export function createAdmiraltyVoxelBudget({
  category,
  maxPrimitives,
  declaredPrimitives,
  maxVertices,
  declaredVertices,
  maxDrawCalls,
  declaredDrawCalls,
  sharedMaterialKeys,
  voxelSizeMeters,
}) {
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives,
    declaredPrimitives,
    maxVertices,
    declaredVertices,
    maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

export function buildAdmiraltyAttachment({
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
}) {
  const pBone = SOCKET_PARENT_BONES[primarySocket] || 'hand.R';
  const primaryGrip = createSocketTransform(primarySocket, pBone, primaryPos, primaryEuler);

  let secondaryGrip = null;
  if (secondarySocket && secondaryPos) {
    const sBone = SOCKET_PARENT_BONES[secondarySocket] || 'hand.L';
    secondaryGrip = createSocketTransform(secondarySocket, sBone, secondaryPos, secondaryEuler);
  }

  const stBone = SOCKET_PARENT_BONES[stowSocket] || 'pelvis';
  const stowGrip = createSocketTransform(stowSocket, stBone, stowPos, stowEuler);

  const clearance = makeAabbCollider(
    `${id}_clearance`,
    id,
    bounds.min.x - 0.02,
    bounds.min.y,
    bounds.min.z - 0.02,
    bounds.max.x + 0.02,
    bounds.max.y + 0.02,
    bounds.max.z + 0.02,
    'attachment_clearance'
  );

  const raw = {
    primarySocket,
    primaryGrip,
    stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: Object.freeze([clearance]),
    exclusiveChannels: Object.freeze([...exclusiveChannels]),
  };
  if (secondarySocket && secondaryGrip) {
    raw.secondarySocket = secondarySocket;
    raw.secondaryGrip = secondaryGrip;
  }

  return {
    attachmentProfile: Object.freeze(raw),
    gripSockets: Object.freeze(
      secondaryGrip ? [primaryGrip, secondaryGrip, stowGrip] : [primaryGrip, stowGrip]
    ),
  };
}
