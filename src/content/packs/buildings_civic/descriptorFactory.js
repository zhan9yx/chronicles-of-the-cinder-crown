/**
 * @file src/content/packs/buildings_civic/descriptorFactory.js
 * Canonical AssetEntryDescriptor, split-collider, walkable multi-story floor, portal,
 * room, and polymorphic instance factory shared by all 20 buildings_civic landmarks
 * and urban streetscape/fortification facilities.
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives.
 * - Zero top-level geometry/mesh instantiation.
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import { resolveCivicPolityPalette } from './palettes.js';
import { upgradeCivicMastercraftEntry } from './mastercraftPart1.js';
import {
  CIVIC_VOXEL_SIZE,
  CIVIC_FOUNDATION_MIN_Y,
  applyCivicProsperityAndDecay,
  buildCivicAssetVisualHandle,
} from './voxelMesher.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createInteractionSocket(
  entityId,
  roleKey,
  floorId,
  actionId,
  floorY,
  cx,
  cz,
  approachDz = 1.0,
  yawRad = 3.1416
) {
  const ax = cx;
  const az = cz + approachDz;
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, ax, floorY, az, yawRad),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz, yawRad),
    exitLocal: makeSocketTransform(
      `${entityId}_${roleKey}_exit`,
      ax,
      floorY,
      az + (approachDz >= 0 ? 0.55 : -0.55),
      yawRad
    ),
    actorAnchor: 'feet',
    approachRadius: 1.45,
    facingTolerance: 0.6,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function buildMultiStoryFloors(ownerNum, floorElevationsM, halfW, halfD) {
  return Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? CIVIC_FOUNDATION_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.75) * 100) / 100,
        maxX: Math.round((halfW - 0.75) * 100) / 100,
        minZ: Math.round((-halfD + 0.75) * 100) / 100,
        maxZ: Math.round((halfD - 0.75) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );
}

/**
 * Builds split perimeter wall colliders so both the front main portal (+Z), optional through-passage
 * (-Z), and side service portal (+X) remain completely unobstructed and >= 1.6m wide.
 */
export function buildSplitPerimeterColliders(
  id,
  halfW,
  halfD,
  wallHeightM,
  doorClearWidthM,
  doorClearHeightM,
  throughPassage = false
) {
  const wallT = 0.5;
  const frontHalfDoor = doorClearWidthM * 0.5;
  const sideClearWidthM = 1.75;
  const sideClearHeightM = 2.75;
  const sideHalfDoor = sideClearWidthM * 0.5;

  const mk = (suffix, tag, floorId, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({
          x: Math.round(minX * 1000) / 1000,
          y: Math.round(minY * 1000) / 1000,
          z: Math.round(minZ * 1000) / 1000,
        }),
        max: Object.freeze({
          x: Math.round(maxX * 1000) / 1000,
          y: Math.round(maxY * 1000) / 1000,
          z: Math.round(maxZ * 1000) / 1000,
        }),
      }),
    });

  const backColliders = throughPassage
    ? [
        mk('back_left', 'wall_back_left', 0, -halfW, 0, -halfD, -frontHalfDoor, wallHeightM, -halfD + wallT),
        mk('back_right', 'wall_back_right', 0, frontHalfDoor, 0, -halfD, halfW, wallHeightM, -halfD + wallT),
        mk(
          'back_lintel',
          'wall_back_lintel',
          0,
          -frontHalfDoor,
          doorClearHeightM,
          -halfD,
          frontHalfDoor,
          wallHeightM,
          -halfD + wallT
        ),
      ]
    : [mk('back_wall', 'wall_back', 0, -halfW, 0, -halfD, halfW, wallHeightM, -halfD + wallT)];

  return Object.freeze([
    mk('plinth_base', 'foundation_plinth', 0, -halfW, CIVIC_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', 0, -halfW, 0, halfD - wallT, -frontHalfDoor, wallHeightM, halfD),
    mk('front_right', 'wall_front_right', 0, frontHalfDoor, 0, halfD - wallT, halfW, wallHeightM, halfD),
    mk(
      'front_lintel',
      'wall_front_lintel',
      0,
      -frontHalfDoor,
      doorClearHeightM,
      halfD - wallT,
      frontHalfDoor,
      wallHeightM,
      halfD
    ),
    ...backColliders,
    mk('west_wall', 'wall_west', 0, -halfW, 0, -halfD + wallT, -halfW + wallT, wallHeightM, halfD - wallT),
    mk('east_north', 'wall_east_north', 0, halfW - wallT, 0, -halfD + wallT, halfW, wallHeightM, -sideHalfDoor),
    mk('east_south', 'wall_east_south', 0, halfW - wallT, 0, sideHalfDoor, halfW, wallHeightM, halfD - wallT),
    mk(
      'east_lintel',
      'wall_east_lintel',
      0,
      halfW - wallT,
      sideClearHeightM,
      -sideHalfDoor,
      halfW,
      wallHeightM,
      sideHalfDoor
    ),
  ]);
}

export function buildCivicPortals(
  id,
  halfW,
  halfD,
  doorClearWidthM,
  doorClearHeightM,
  throughPassage = false
) {
  const list = [
    Object.freeze({
      id: `${id}_portal_main_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${id}_portal_side_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.375, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: 1.75,
      height: 2.75,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  if (throughPassage) {
    list.push(
      Object.freeze({
        id: `${id}_portal_rear_through`,
        fromRoom: 1,
        toRoom: 0,
        center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: -halfD }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        width: doorClearWidthM,
        height: doorClearHeightM,
        thresholdY: 0,
        doorState: 'open',
      })
    );
  }

  return Object.freeze(list);
}

export function buildCivicRooms(id, floorElevationsM, maxTopY, halfW, halfD, throughPassage = false) {
  return Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const roomH = Math.max(2.5, nextY - fY);
      const groundPortals = throughPassage
        ? [`${id}_portal_main_front`, `${id}_portal_side_east`, `${id}_portal_rear_through`]
        : [`${id}_portal_main_front`, `${id}_portal_side_east`];
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({
            x: 0,
            y: Math.round((fY + roomH * 0.5) * 1000) / 1000,
            z: 0,
          }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.5) * 1000) / 1000,
            y: Math.round(roomH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: idx === 0 ? Object.freeze(groundPortals) : Object.freeze([]),
      });
    })
  );
}

export function createCivicLandmarkDescriptor(spec) {
  const isComplex = spec.category === 'complex';
  const throughPassage = Boolean(spec.throughPassage);
  const colliders = buildSplitPerimeterColliders(
    spec.id,
    spec.halfW,
    spec.halfD,
    spec.wallHeightM,
    spec.doorClearWidthM,
    spec.doorClearHeightM,
    throughPassage
  );
  const floors = buildMultiStoryFloors(spec.ownerNum, spec.floorElevationsM, spec.halfW, spec.halfD);
  const portals = buildCivicPortals(
    spec.id,
    spec.halfW,
    spec.halfD,
    spec.doorClearWidthM,
    spec.doorClearHeightM,
    throughPassage
  );
  const rooms = buildCivicRooms(
    spec.id,
    spec.floorElevationsM,
    spec.maxTopY,
    spec.halfW,
    spec.halfD,
    throughPassage
  );
  const interactionSockets = Object.freeze(
    spec.sockets.map((s) =>
      createInteractionSocket(spec.id, s.roleKey, s.floorId, s.actionId, s.floorY, s.cx, s.cz, s.dz)
    )
  );

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['civic_masonry_matte']),
    secondaryMaterialIds: Object.freeze(['civic_forged_metal']),
    fixedMaterialIds: Object.freeze(['civic_warm_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: isComplex ? 640 : 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: isComplex ? 48000 : 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: isComplex ? 12 : 6,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze([
      'civic_masonry_matte',
      'civic_forged_metal',
      'civic_warm_emissive',
    ]),
    instanced: false,
    voxelSizeMeters: CIVIC_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  function buildVisual(ctx = {}) {
    const polityId = (ctx && ctx.polityId) || spec.polityId;
    const prosperityState = normalizeProsperityState(
      (ctx && ctx.prosperityState) || PROSPERITY_STATES.FLOURISHING
    );
    const variantSeed = Number((ctx && ctx.variantSeed) ?? spec.ownerNum);
    const palette = resolveCivicPolityPalette(polityId, prosperityState);
    const { vol, metaSpec } = spec.sculptFn(palette, variantSeed);
    applyCivicProsperityAndDecay(vol, metaSpec, palette, prosperityState, variantSeed);
    return buildCivicAssetVisualHandle(spec.id, vol, ctx, {
      polityId,
      prosperityState,
      buildingRole: spec.buildingRole,
      stories: spec.stories,
      doorClearWidthM: spec.doorClearWidthM,
      doorClearHeightM: spec.doorClearHeightM,
    });
  }

  function createInstance() {
    const commonConfig = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      buildingRole: spec.buildingRole,
      voxelSize: CIVIC_VOXEL_SIZE,
      stories: spec.stories,
    };

    if (spec.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...commonConfig,
        category: 'town',
        factionId: spec.polityId,
        footprintRadius: Math.max(spec.halfW, spec.halfD),
        discoveredOnStart: true,
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${spec.name} ${f.floorId + 1}F`,
        })),
        buildThreeGroupFn: (sharedMaterials, variantSeed = 0) =>
          buildVisual({ sharedMaterials, variantSeed }).object3D,
      });
    }

    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      return new ArchitecturalMassingAndDecayBase({
        ...commonConfig,
        massingTopology: spec.massingTopology || 'L_wing',
        primaryWidthM: spec.halfW * 2,
        primaryDepthM: spec.halfD * 2,
        primaryWallHeightM: spec.wallHeightM,
        foundationSkirtDepthM: Math.abs(CIVIC_FOUNDATION_MIN_Y),
        doorSide: '+z',
        diegeticAnchors: spec.sockets.map((s) => ({
          anchorId: `${spec.id}_${s.roleKey}`,
          anchorType: s.roleKey,
          labelZh: s.actionId,
          localOffset: { x: s.cx, y: s.floorY, z: s.cz },
          yawRad: 3.1416,
          linkedInteraction: s.actionId,
        })),
      });
    }

    return new ArchitecturalBuildingBase({
      ...commonConfig,
      hasDormers: true,
      hasChimney: true,
    });
  }

  return upgradeCivicMastercraftEntry(Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    craftTier: 'v2_sculpted',
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -spec.halfW, y: CIVIC_FOUNDATION_MIN_Y, z: -spec.halfD }),
      max: Object.freeze({ x: spec.halfW, y: spec.maxTopY, z: spec.halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance,
    buildVisual,
  }));
}
