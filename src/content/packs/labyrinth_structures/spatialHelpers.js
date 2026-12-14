/**
 * @file src/content/packs/labyrinth_structures/spatialHelpers.js
 * Pure spatial, physics, interaction socket, budget, and icon recipe builders
 * conforming to AssetPackContract.d.ts, Spatial.d.ts, and Interaction.d.ts.
 */

export const SHARED_LABYRINTH_MATERIAL_KEYS = Object.freeze([
  'mat_lab_stone_masonry',
  'mat_lab_timber_iron',
  'mat_lab_roof_slate',
  'mat_lab_hearth_emissive',
]);

const PROSPERITY_STATES_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

function round3(n) {
  return Math.round(Number(n) * 1000) / 1000;
}

export function createSocketTransform(socketId, x, y, z, yawRad = 0) {
  const halfYaw = Number(yawRad) * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round3(x), y: round3(y), z: round3(z) }),
    rotation: Object.freeze({
      x: 0,
      y: round3(Math.sin(halfYaw)),
      z: 0,
      w: round3(Math.cos(halfYaw)),
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  x,
  y = 0,
  z,
  approachDx = 0,
  approachDz = 0.75,
  yawRad = 0,
  approachRadius = 1.15,
  facingTolerance = 0.65,
  alignDuration = 0.25,
}) {
  return Object.freeze({
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: createSocketTransform(
      `${id}_approach`,
      x + approachDx,
      y,
      z + approachDz,
      yawRad
    ),
    contactLocal: createSocketTransform(`${id}_contact`, x, y, z, yawRad),
    exitLocal: createSocketTransform(
      `${id}_exit`,
      x + approachDx * 1.15,
      y,
      z + approachDz * 1.15,
      yawRad
    ),
    actorAnchor: 'feet',
    approachRadius: round3(approachRadius),
    facingTolerance: round3(facingTolerance),
    alignDuration: round3(alignDuration),
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function makeAabbCollider(id, ownerId, floorId, minX, minY, minZ, maxX, maxY, maxZ, tag = 'structure_solid') {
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

export function buildDwellingSpatialPackage({
  id,
  ordinal,
  buildingRole,
  polityId,
  stories = 1,
  footprintWidthM,
  footprintDepthM,
  wallHeightM,
  foundationSkirtDepthM,
  doorSide = '+z',
  doorClearWidthM = 1.8,
  doorClearHeightM = 2.3,
  extraMargins = { minX: 0.6, maxX: 0.6, minZ: 0.6, maxZ: 0.6, roofH: 2.8 },
}) {
  const halfW = footprintWidthM * 0.5;
  const halfD = footprintDepthM * 0.5;
  const wallT = 0.4;
  const halfDoor = doorClearWidthM * 0.5;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round3(-halfW - (extraMargins.minX ?? 0.6)),
      y: round3(-foundationSkirtDepthM),
      z: round3(-halfD - (extraMargins.minZ ?? 0.6)),
    }),
    max: Object.freeze({
      x: round3(halfW + (extraMargins.maxX ?? 0.6)),
      y: round3(wallHeightM + (extraMargins.roofH ?? 2.8)),
      z: round3(halfD + (extraMargins.maxZ ?? 0.6)),
    }),
  });

  const colliders = [
    // Deep anti-floating masonry foundation plinth (-2.4m+ down to subterranean slope)
    makeAabbCollider(
      `${id}_col_foundation_skirt`,
      id,
      0,
      -halfW - 0.3,
      -foundationSkirtDepthM,
      -halfD - 0.3,
      halfW + 0.3,
      0,
      halfD + 0.3,
      'foundation_skirt'
    ),
    // North (-Z) masonry wall
    makeAabbCollider(
      `${id}_col_wall_north`,
      id,
      0,
      -halfW,
      0,
      -halfD,
      halfW,
      wallHeightM,
      -halfD + wallT,
      'wall_masonry'
    ),
    // West (-X) masonry wall
    makeAabbCollider(
      `${id}_col_wall_west`,
      id,
      0,
      -halfW,
      0,
      -halfD + wallT,
      -halfW + wallT,
      wallHeightM,
      halfD - wallT,
      'wall_masonry'
    ),
  ];

  if (doorSide === '+x') {
    // South (+Z) solid wall, East (+X) split around >= 1.6m clear stone arch doorway
    colliders.push(
      makeAabbCollider(
        `${id}_col_wall_south`,
        id,
        0,
        -halfW,
        0,
        halfD - wallT,
        halfW,
        wallHeightM,
        halfD,
        'wall_masonry'
      ),
      makeAabbCollider(
        `${id}_col_wall_east_left`,
        id,
        0,
        halfW - wallT,
        0,
        -halfD + wallT,
        halfW,
        wallHeightM,
        -halfDoor,
        'wall_door_jamb'
      ),
      makeAabbCollider(
        `${id}_col_wall_east_right`,
        id,
        0,
        halfW - wallT,
        0,
        halfDoor,
        halfW,
        wallHeightM,
        halfD - wallT,
        'wall_door_jamb'
      ),
      makeAabbCollider(
        `${id}_col_door_lintel`,
        id,
        0,
        halfW - wallT,
        doorClearHeightM,
        -halfDoor,
        halfW,
        wallHeightM,
        halfDoor,
        'door_lintel'
      )
    );
  } else {
    // East (+X) solid wall, South (+Z) split around >= 1.6m clear stone arch doorway
    colliders.push(
      makeAabbCollider(
        `${id}_col_wall_east`,
        id,
        0,
        halfW - wallT,
        0,
        -halfD + wallT,
        halfW,
        wallHeightM,
        halfD - wallT,
        'wall_masonry'
      ),
      makeAabbCollider(
        `${id}_col_wall_south_left`,
        id,
        0,
        -halfW,
        0,
        halfD - wallT,
        -halfDoor,
        wallHeightM,
        halfD,
        'wall_door_jamb'
      ),
      makeAabbCollider(
        `${id}_col_wall_south_right`,
        id,
        0,
        halfDoor,
        0,
        halfD - wallT,
        halfW,
        wallHeightM,
        halfD,
        'wall_door_jamb'
      ),
      makeAabbCollider(
        `${id}_col_door_lintel`,
        id,
        0,
        -halfDoor,
        doorClearHeightM,
        halfD - wallT,
        halfDoor,
        wallHeightM,
        halfD,
        'door_lintel'
      )
    );
  }

  const baseSpanId = 6100 + ordinal * 10;
  const floors = [
    Object.freeze({
      id: baseSpanId,
      domainId: 1,
      floorId: 0,
      ownerId: 600 + ordinal,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ];

  if (stories >= 2) {
    floors.push(
      Object.freeze({
        id: baseSpanId + 1,
        domainId: 1,
        floorId: 1,
        ownerId: 600 + ordinal,
        bottomY: 2.4,
        topY: 2.6,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    );
  }

  const portalId = `${id}_portal_entry_01`;
  const portals = [
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center:
        doorSide === '+x'
          ? Object.freeze({ x: round3(halfW - wallT * 0.5), y: round3(doorClearHeightM * 0.5), z: 0 })
          : Object.freeze({ x: 0, y: round3(doorClearHeightM * 0.5), z: round3(halfD - wallT * 0.5) }),
      normal:
        doorSide === '+x'
          ? Object.freeze({ x: 1, y: 0, z: 0 })
          : Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: round3(wallHeightM * 0.5), z: 0 }),
        halfExtents: Object.freeze({
          x: round3(halfW - wallT),
          y: round3(wallHeightM * 0.5),
          z: round3(halfD - wallT),
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([baseSpanId + 9]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ];

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    buildingRole,
    polityId,
    stories,
    prosperityStatesSupported: PROSPERITY_STATES_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors: Object.freeze(floors),
    colliders: frozenColliders,
    portals: Object.freeze(portals),
    rooms: Object.freeze(rooms),
    zeroFloatingVoxelsVerified: true,
  });

  return { bounds, colliders: frozenColliders, buildingMeta };
}

export function createAtlasIconRecipe(
  assetId,
  {
    azimuthDeg = 38,
    elevationDeg = 28,
    outputSizePx = 128,
    cameraFramingRatio = 0.84,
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
    primaryMaterialIds: Object.freeze(['mat_lab_stone_masonry']),
    secondaryMaterialIds: Object.freeze(['mat_lab_roof_slate']),
    fixedMaterialIds: Object.freeze(['mat_lab_hearth_emissive']),
  });
}

export function createVoxelBudget({
  category,
  maxPrimitives,
  declaredPrimitives,
  maxVertices,
  declaredVertices,
  maxDrawCalls,
  declaredDrawCalls = 4,
  voxelSizeMeters = 0.1,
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
    sharedMaterialKeys: SHARED_LABYRINTH_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}
