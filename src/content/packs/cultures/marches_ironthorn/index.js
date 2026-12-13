/**
 * @file src/content/packs/cultures/marches_ironthorn/index.js
 * Track C Subagent C3-04 Cultural Expansion Asset Pack:
 * `pack_c3_culture_marches_ironthorn` (Marches of Ironthorn & Frostspine - 铁荆与霜脊北境军政领)
 *
 * 12 Multi-Category Cultural Micro-Voxel Assets:
 *   1-2. Buildings (ArchitecturalMassingAndDecayBase, bounds.min.y = -2.5, door >= 1.35m, 0 floating voxels)
 *   3-4. Furnishings (PlaceableInteriorFurnishingBase, 3x2 feast table w/ 4 seats + 2x3 wolf-pelt bunk)
 *   5-6. Garments (IsekaiRelicAndGuildArtifactBase, shellLayer 3 frostwolf greatcoat + brigandine greaves)
 *   7-8. Weapon & Instrument (IsekaiRelicAndGuildArtifactBase, bearded halberd + antler tagelharpa w/ unit-quat attachmentProfile)
 *   9-10. Dishes & Tableware (MonsterCulinaryIngredientAndDishBase, 1 draw call venison cauldron + rye firewater horn cup)
 *   11. A-Rank Relic (IsekaiRelicAndGuildArtifactBase, Lord-Marshal black-iron tally seal)
 *   12. Companion Mastiff (TameablePetArchetypeBase, 北境巡防獒犬, 0 raw numeric affinity leak)
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  PolityNationArchetype,
  TameablePetArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  IronthornVoxelGrid,
  greedyMeshIronthornGrid,
  hashIronthornCell,
  sweepFloatingVoxels6BFS,
} from './voxelMesher.js';
import {
  IRONTHORN_ARCHITECTURE_PALETTE,
  IRONTHORN_BUILDING_SPECS,
  IRONTHORN_CULTURAL_COLORS,
  IRONTHORN_DISH_SPECS,
  IRONTHORN_FURNISHING_SPECS,
  IRONTHORN_GARMENT_SPECS,
  IRONTHORN_LARCH_STOREHOUSE_PALETTE,
  IRONTHORN_PET_SPEC,
  IRONTHORN_POLITY_ID,
  IRONTHORN_RELIC_SPEC,
  IRONTHORN_WEAPON_INSTRUMENT_SPECS,
} from './ironthornSpecs.js';

const PACK_ID = 'pack_c3_culture_marches_ironthorn';
const PACK_DOMAIN = 'cultures';
const BUILDING_VOXEL_M = 0.22;
const BUILDING_PLINTH_TOP_VY = 11;
const WALL_COLLIDER_THICK_M = 0.44;

const BUILDING_SHARED_MATERIALS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

const FURNISHING_SHARED_MATERIALS = Object.freeze([
  'voxel_timber_matte_shared',
  'voxel_iron_hardware_shared',
]);

const GARMENT_SHARED_MATERIALS = Object.freeze([
  'voxel_cloth_fur_matte_shared',
  'voxel_iron_hardware_shared',
]);

const WEAPON_SHARED_MATERIALS = Object.freeze([
  'voxel_timber_bone_matte_shared',
  'voxel_forged_iron_shared',
]);

const CULINARY_SHARED_MATERIALS = Object.freeze([
  'voxel_ironthorn_culinary_matte_shared',
]);

const RELIC_SHARED_MATERIALS = Object.freeze([
  'voxel_blackiron_matte_shared',
  'voxel_frost_rune_accent_shared',
]);

const PET_SHARED_MATERIALS = Object.freeze([
  'voxel_creature_fur_matte_shared',
  'voxel_pet_collar_trim_shared',
]);

const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'TameablePetArchetypeBase',
]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeUnitQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round3(x), y: round3(y), z: round3(z) }),
    rotation: makeUnitQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
}

function makeIconRecipe(assetId, outputSizePx = 128) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${assetId}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function wrapVisualHandle(assetId, category, vol, voxelSizeMeters, origin, bounds, materialKeys, extraMeta, ctx) {
  const prunedFloatingVoxels = sweepFloatingVoxels6BFS(vol, true);
  vol.syncMaterialClearMask();
  const remainingFloating = sweepFloatingVoxels6BFS(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshIronthornGrid(vol, {
    voxelSizeMeters,
    origin,
    materialKeys,
  });

  let disposed = false;
  const object3D = {
    name: assetId,
    assetId,
    category,
    domain: PACK_DOMAIN,
    polityId: IRONTHORN_POLITY_ID,
    ...extraMeta,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    voxelStats: {
      gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
      voxelSizeMeters,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: remainingFloating,
      zeroFloatingVoxelsVerified: remainingFloating === 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...materialKeys],
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId,
    object3D,
    dispose() {
      object3D.dispose();
    },
  };

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${assetId}`,
      category: 'mesh',
    });
  }

  return handle;
}

/* ============================================================================
 * 1-2. Cultural Buildings (ArchitecturalMassingAndDecayBase)
 * ========================================================================== */

function createIronthornPolityInstance(useSmokedLarchWalls = false) {
  const basePal = useSmokedLarchWalls
    ? IRONTHORN_LARCH_STOREHOUSE_PALETTE
    : IRONTHORN_ARCHITECTURE_PALETTE.materialPalette;
  return new PolityNationArchetype({
    id: IRONTHORN_POLITY_ID,
    name: '铁荆与霜脊北境军政领',
    heraldry: { ...IRONTHORN_ARCHITECTURE_PALETTE.heraldry },
    materialPalette: {
      ...basePal,
      flowerPalette: [...basePal.flowerPalette],
    },
    roofStyle: {
      profileType: IRONTHORN_ARCHITECTURE_PALETTE.roofProfile,
      pitchRatio: IRONTHORN_ARCHITECTURE_PALETTE.pitchRatio,
      overhangM: IRONTHORN_ARCHITECTURE_PALETTE.overhangM,
      hasDormers: true,
    },
  });
}

function createIronthornBuildingInstance(spec) {
  return new ArchitecturalMassingAndDecayBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole,
    voxelSize: BUILDING_VOXEL_M,
    stories: spec.stories,
    hasDormers: spec.stories > 1,
    hasChimney: true,
    massingTopology: spec.massingTopology,
    defaultConditionGrade: spec.defaultConditionGrade,
    primaryWidthM: spec.primaryWidthM,
    primaryDepthM: spec.primaryDepthM,
    primaryWallHeightM: spec.primaryWallHeightM,
    wingSpanRatio: spec.wingSpanRatio,
    foundationSkirtDepthM: spec.foundationDepthM,
    doorSide: '+z',
  });
}

function resolveBuildingEntrance(spec, massing) {
  const vols = massing.subVolumes;
  if (spec.massingTopology === 'turret_gable') {
    const body = vols.find((v) => v.volumeId === 'gabled_manor_body') || vols[0];
    const turret = vols.find((v) => v.volumeId === 'corner_octagonal_turret');
    let doorX = (body.localMinX + body.localMaxX) * 0.5;
    if (turret) {
      const turEast = (turret.localMinX + turret.localMaxX) * 0.5 > 0;
      doorX = turEast
        ? (body.localMinX + Math.min(body.localMaxX, turret.localMinX)) * 0.5
        : (Math.max(body.localMinX, turret.localMaxX) + body.localMaxX) * 0.5;
    }
    return { doorX: round2(doorX), doorZ: round2(body.localMaxZ), frontVol: body, interiorVol: body };
  }
  const core = vols.find((v) => v.volumeId === 'cottage_core') || vols[0];
  return {
    doorX: round2((core.localMinX + core.localMaxX) * 0.5),
    doorZ: round2(core.localMaxZ),
    frontVol: core,
    interiorVol: core,
  };
}

function buildBuildingSpatialLayout(spec, idx) {
  const inst = createIronthornBuildingInstance(spec);
  const massing = inst.computeMassingSubVolumes(0);
  const bbox = massing.boundingBox;
  const entrance = resolveBuildingEntrance(spec, massing);

  const pad = 0.72;
  const roofPeakY = round2(bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.48 + 1.1);
  const bounds = Object.freeze({
    min: Object.freeze({ x: round2(bbox.minX - pad), y: -spec.foundationDepthM, z: round2(bbox.minZ - pad) }),
    max: Object.freeze({ x: round2(bbox.maxX + pad), y: roofPeakY, z: round2(bbox.maxZ + pad) }),
  });

  const fVol = entrance.frontVol;
  const wallTopY = Math.max(2.9, fVol.wallTopLocalY);
  const halfGap = spec.doorClearWidthM * 0.5;
  const leftMaxX = round2(entrance.doorX - halfGap);
  const rightMinX = round2(entrance.doorX + halfGap);
  const fz0 = round2(entrance.doorZ - WALL_COLLIDER_THICK_M);
  const fz1 = round2(entrance.doorZ);

  const colliders = [];
  if (leftMaxX - fVol.localMinX >= 0.25) {
    colliders.push(Object.freeze({
      id: `${spec.id}_col_front_left`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(fVol.localMinX), y: 0, z: fz0 }),
        max: Object.freeze({ x: leftMaxX, y: round2(wallTopY), z: fz1 }),
      }),
    }));
  }
  if (fVol.localMaxX - rightMinX >= 0.25) {
    colliders.push(Object.freeze({
      id: `${spec.id}_col_front_right`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: Object.freeze({
        min: Object.freeze({ x: rightMinX, y: 0, z: fz0 }),
        max: Object.freeze({ x: round2(fVol.localMaxX), y: round2(wallTopY), z: fz1 }),
      }),
    }));
  }
  if (wallTopY > spec.doorClearHeightM + 0.2) {
    colliders.push(Object.freeze({
      id: `${spec.id}_col_front_lintel`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'door_lintel',
      bounds: Object.freeze({
        min: Object.freeze({ x: leftMaxX, y: round2(spec.doorClearHeightM), z: fz0 }),
        max: Object.freeze({ x: rightMinX, y: round2(wallTopY), z: fz1 }),
      }),
    }));
  }

  colliders.push(
    Object.freeze({
      id: `${spec.id}_col_rear`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(bbox.minX), y: 0, z: round2(bbox.minZ) }),
        max: Object.freeze({ x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_west`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(bbox.minX), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) }),
        max: Object.freeze({ x: round2(bbox.minX + WALL_COLLIDER_THICK_M), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_east`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(bbox.maxX - WALL_COLLIDER_THICK_M), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) }),
        max: Object.freeze({ x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) }),
      }),
    })
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: entrance.doorX, y: 0, z: entrance.doorZ }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const floors = [
    Object.freeze({
      id: (idx + 1) * 10 + 1,
      domainId: 0,
      floorId: 0,
      ownerId: 1,
      bottomY: -spec.foundationDepthM,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ];
  if (spec.stories > 1) {
    floors.push(Object.freeze({
      id: (idx + 1) * 10 + 2,
      domainId: 0,
      floorId: 1,
      ownerId: 1,
      bottomY: 2.98,
      topY: 3.2,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }));
  }

  const signX = round2(entrance.doorX - halfGap - 0.55);
  const signZ = round2(entrance.doorZ + 0.36);
  const counterX = round2((fVol.localMinX + fVol.localMaxX) * 0.5 + 0.6);
  const counterZ = round2((fVol.localMinZ + fVol.localMaxZ) * 0.5);

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_garrison_plaque`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_lease_signboard',
      approachLocal: makeSocketTransform(`${spec.id}_sign_approach`, 'root', signX, 0, signZ + 0.72),
      contactLocal: makeSocketTransform(`${spec.id}_sign_contact`, 'root', signX, 0, signZ + 0.34),
      exitLocal: makeSocketTransform(`${spec.id}_sign_exit`, 'root', signX, 0, signZ + 0.88),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.65,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_quartermaster_desk`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'use_quartermaster_counter',
      approachLocal: makeSocketTransform(`${spec.id}_desk_approach`, 'root', counterX, 0, counterZ + 0.8),
      contactLocal: makeSocketTransform(`${spec.id}_desk_contact`, 'root', counterX, 0, counterZ + 0.4),
      exitLocal: makeSocketTransform(`${spec.id}_desk_exit`, 'root', counterX, 0, counterZ + 0.95),
      actorAnchor: 'feet',
      approachRadius: 1.35,
      facingTolerance: 0.65,
      alignDuration: 0.24,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  return {
    bounds,
    colliders: Object.freeze(colliders),
    portals,
    floors: Object.freeze(floors),
    interactionSockets,
  };
}

function reinforceSteppedRoof6Connected(vol, subSpec, palette, roofStyle) {
  const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
  const overhang = Math.max(1, Math.round((roofStyle.overhangM ?? 0.48) / BUILDING_VOXEL_M));

  vol.box(x0 - overhang, roofBaseVy, z0 - overhang, x1 + overhang, roofBaseVy, z0, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z1, x1 + overhang, roofBaseVy, z1 + overhang, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z0, x0, roofBaseVy, z1, palette.timberFrame, 1);
  vol.box(x1, roofBaseVy, z0, x1 + overhang, roofBaseVy, z1, palette.timberFrame, 1);

  if (!ridgeAlongZ) {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.82)));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);
    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curHalf = Math.max(0.5, halfSpan * (1 - t));
      const vzA = Math.round(midZ - curHalf);
      const vzB = Math.round(midZ + curHalf);
      const vy = roofBaseVy + i;
      vol.box(x0 - overhang, vy, Math.min(prevA, vzA), x1 + overhang, vy, Math.max(prevA, vzA), palette.roofSecondary, 0);
      vol.box(x0 - overhang, vy, Math.min(prevB, vzB), x1 + overhang, vy, Math.max(prevB, vzB), palette.roofSecondary, 0);
      if (i === peakSteps) {
        vol.box(x0 - overhang, vy, Math.min(vzA, vzB), x1 + overhang, vy, Math.max(vzA, vzB), palette.roofRidge, 1);
      }
      prevA = vzA;
      prevB = vzB;
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = (x1 - x0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.82)));
    let prevA = Math.round(midX - halfSpan);
    let prevB = Math.round(midX + halfSpan);
    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curHalf = Math.max(0.5, halfSpan * (1 - t));
      const vxA = Math.round(midX - curHalf);
      const vxB = Math.round(midX + curHalf);
      const vy = roofBaseVy + i;
      vol.box(Math.min(prevA, vxA), vy, z0 - overhang, Math.max(prevA, vxA), vy, z1 + overhang, palette.roofSecondary, 0);
      vol.box(Math.min(prevB, vxB), vy, z0 - overhang, Math.max(prevB, vxB), vy, z1 + overhang, palette.roofSecondary, 0);
      if (i === peakSteps) {
        vol.box(Math.min(vxA, vxB), vy, z0 - overhang, Math.max(vxA, vxB), vy, z1 + overhang, palette.roofRidge, 1);
      }
      prevA = vxA;
      prevB = vxB;
    }
  }
}

function buildIronthornBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const prosperityState = typeof ctx.prosperityState === 'string'
    ? ctx.prosperityState
    : (spec.defaultConditionGrade === 'prosperous_dressed_stone' ? 'prosperous' : 'weathered');

  const inst = createIronthornBuildingInstance(spec);
  const polity = createIronthornPolityInstance(spec.useSmokedLarchWalls);
  const palette = polity.resolveMaterialPalette(prosperityState);
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolveBuildingEntrance(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 1.32;
  const originX = bbox.minX - padM;
  const originY = -spec.foundationDepthM;
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const spanYM = spec.foundationDepthM + bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.56 + 2.4;

  const sx = Math.max(24, Math.ceil(spanXM / BUILDING_VOXEL_M) + 2);
  const sy = Math.max(30, Math.ceil(spanYM / BUILDING_VOXEL_M) + 2);
  const sz = Math.max(24, Math.ceil(spanZM / BUILDING_VOXEL_M) + 2);

  const vol = new IronthornVoxelGrid(sx, sy, sz);
  const toVx = (xm) => Math.max(2, Math.min(sx - 3, Math.round((xm - originX) / BUILDING_VOXEL_M)));
  const toVz = (zm) => Math.max(2, Math.min(sz - 3, Math.round((zm - originZ) / BUILDING_VOXEL_M)));
  const toVy = (ym) => Math.max(BUILDING_PLINTH_TOP_VY + 1, Math.min(sy - 6, BUILDING_PLINTH_TOP_VY + 1 + Math.round(ym / BUILDING_VOXEL_M)));

  let primarySubSpec = null;
  let turretSubSpec = null;

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 6, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 6, toVz(sv.localMaxZ));
    const wallTopVy = Math.max(BUILDING_PLINTH_TOP_VY + 8, toVy(sv.wallTopLocalY));
    const ridgeAlongZ = sv.ridgeAxis === 'z';

    const subSpec = {
      x0,
      x1,
      z0,
      z1,
      plinthTopVy: BUILDING_PLINTH_TOP_VY,
      roofBaseVy: wallTopVy + 1,
      ridgeAlongZ,
      doorSide: '+z',
      hasDormer: spec.stories > 1 && i === 0,
      hasChimney: i === 0,
    };

    if (i === 0) primarySubSpec = subSpec;
    if (sv.volumeId === 'corner_octagonal_turret') turretSubSpec = subSpec;

    inst.stampFoundationPlinth(vol, subSpec, palette);
    inst.stampStaggeredMasonryWalls(vol, subSpec, palette, {
      y0: BUILDING_PLINTH_TOP_VY + 1,
      y1: wallTopVy,
      wallThick: 2,
      usePlaster: false,
      carveDoor: false,
    });
    inst.stampFramingAndPilasters(vol, subSpec, palette, polity, {
      y0: BUILDING_PLINTH_TOP_VY + 1,
      y1: wallTopVy,
    });

    if (spec.stories > 1 && wallTopVy >= BUILDING_PLINTH_TOP_VY + 18) {
      vol.box(x0 + 1, BUILDING_PLINTH_TOP_VY + 14, z0 + 1, x1 - 1, BUILDING_PLINTH_TOP_VY + 14, z1 - 1, palette.timberPlank, 1);
    }

    if (sv.volumeId === 'corner_octagonal_turret' && spec.buildingMotif === 'signal_crenellated_beacon') {
      // Crenellated black-granite parapet deck & iron signal beacon brazier
      vol.box(x0, wallTopVy, z0, x1, wallTopVy, z1, palette.foundationStone, 0);
      for (let vx = x0; vx <= x1; vx += 2) {
        vol.set(vx, wallTopVy + 1, z0, palette.wallQuoin, 0);
        vol.set(vx, wallTopVy + 1, z1, palette.wallQuoin, 0);
      }
      for (let vz = z0; vz <= z1; vz += 2) {
        vol.set(x0, wallTopVy + 1, vz, palette.wallQuoin, 0);
        vol.set(x1, wallTopVy + 1, vz, palette.wallQuoin, 0);
      }
      const bx = (x0 + x1) >> 1;
      const bz = (z0 + z1) >> 1;
      vol.box(bx - 1, wallTopVy + 1, bz - 1, bx + 1, wallTopVy + 2, bz + 1, IRONTHORN_CULTURAL_COLORS.blackIron, 1);
      vol.set(bx, wallTopVy + 3, bz, IRONTHORN_CULTURAL_COLORS.beaconEmber, 2);
    } else {
      const subRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: sv.roofPitchRatio || polity.roofStyle.pitchRatio,
        overhangM: sv.overhangM || polity.roofStyle.overhangM,
      };
      subSpec.roofPeakVy = inst.stampRoofAndGables(vol, subSpec, palette, subRoofStyle);
      reinforceSteppedRoof6Connected(vol, subSpec, palette, subRoofStyle);
      inst.stampDormersWindowsAndChimney(vol, subSpec, palette, prosperityState);
    }
  }

  // Carve unobstructed front doorway (>= 1.40m clear width, >= 2.3m clear height)
  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(3, Math.ceil((spec.doorClearWidthM * 0.5) / BUILDING_VOXEL_M));
  const clearHeightVx = Math.max(11, Math.ceil(spec.doorClearHeightM / BUILDING_VOXEL_M));
  const doorTopVy = BUILDING_PLINTH_TOP_VY + clearHeightVx;

  vol.box(
    doorCenterVx - halfClearVx,
    BUILDING_PLINTH_TOP_VY + 1,
    doorFrontVz - 3,
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 2),
    0
  );
  vol.box(
    doorCenterVx - halfClearVx - 1,
    doorTopVy + 1,
    doorFrontVz - 1,
    doorCenterVx + halfClearVx + 1,
    doorTopVy + 1,
    doorFrontVz,
    palette.timberFrame,
    1
  );

  // Smoked-larch pelt drying rack & stacked winter firewood motif
  if (primarySubSpec && spec.buildingMotif === 'smoked_larch_pelt_racks') {
    const rx = Math.max(1, primarySubSpec.x0 - 2);
    const rz0 = primarySubSpec.z0 + 2;
    const rz1 = Math.min(sz - 3, primarySubSpec.z0 + 8);
    vol.box(rx, 0, rz0, primarySubSpec.x0, BUILDING_PLINTH_TOP_VY, rz1, palette.foundationStone, 0);
    vol.box(rx, BUILDING_PLINTH_TOP_VY + 1, rz0, rx, BUILDING_PLINTH_TOP_VY + 6, rz0, palette.timberFrame, 1);
    vol.box(rx, BUILDING_PLINTH_TOP_VY + 1, rz1, rx, BUILDING_PLINTH_TOP_VY + 6, rz1, palette.timberFrame, 1);
    vol.box(rx, BUILDING_PLINTH_TOP_VY + 6, rz0, primarySubSpec.x0, BUILDING_PLINTH_TOP_VY + 6, rz1, palette.timberPlank, 1);
    vol.box(rx, BUILDING_PLINTH_TOP_VY + 3, rz0 + 1, rx, BUILDING_PLINTH_TOP_VY + 5, rz1 - 1, IRONTHORN_CULTURAL_COLORS.snowWolfFurMid, 0);
  }

  if (primarySubSpec) {
    inst.applyProsperityAndDecayMask(vol, turretSubSpec || primarySubSpec, palette, prosperityState, variantSeed);
  }

  // Mandatory 6-connected ground BFS sweep from ArchitecturalBuildingBase
  const basePruned = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  vol.syncMaterialClearMask();

  return wrapVisualHandle(
    spec.id,
    'building',
    vol,
    BUILDING_VOXEL_M,
    { x: round2(originX), y: round2(originY), z: round2(originZ) },
    spatialLayout.bounds,
    BUILDING_SHARED_MATERIALS,
    {
      prosperityState,
      massingTopology: spec.massingTopology,
      subVolumeCount: massing.subVolumeCount,
      basePrunedCount: basePruned,
    },
    ctx
  );
}

function createBuildingEntry(spec, idx) {
  const spatial = buildBuildingSpatialLayout(spec, idx);
  const iconRecipe = makeIconRecipe(spec.id, 128);
  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: spatial.bounds,
    colliders: spatial.colliders,
    interactionSockets: spatial.interactionSockets,
    budget: Object.freeze({
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 24000,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 6,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: BUILDING_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: BUILDING_VOXEL_M,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    buildingMeta: Object.freeze({
      buildingRole: spec.buildingRole,
      polityId: IRONTHORN_POLITY_ID,
      stories: spec.stories,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: spec.doorClearWidthM,
      doorClearHeightM: spec.doorClearHeightM,
      floors: spatial.floors,
      colliders: spatial.colliders,
      portals: spatial.portals,
      zeroFloatingVoxelsVerified: true,
    }),
    createInstance() {
      return createIronthornBuildingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildIronthornBuildingVisual(spec, spatial, ctx);
    },
  });
}

/* ============================================================================
 * 3-4. Interior Furnishings (PlaceableInteriorFurnishingBase)
 * ========================================================================== */

function createFurnishingInstance(spec) {
  return new PlaceableInteriorFurnishingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    voxelSize: spec.voxelSizeMeters,
    purchaseCostGp: spec.purchaseCostGp,
    requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
    contributionSpec: { ...spec.contributionSpec },
    voxelPalette: {
      primaryHex: IRONTHORN_CULTURAL_COLORS.agedPine,
      secondaryHex: IRONTHORN_CULTURAL_COLORS.smokedLarch,
      accentHex: IRONTHORN_CULTURAL_COLORS.blackIron,
      emissiveHex: IRONTHORN_CULTURAL_COLORS.beaconEmber,
    },
  });
}

function buildFurnishingVisual(spec, bounds, ctx = {}) {
  const C = IRONTHORN_CULTURAL_COLORS;
  const vs = spec.voxelSizeMeters;
  const seed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;

  if (spec.furnishingMotif === 'ironbound_feast_table') {
    const vol = new IronthornVoxelGrid(28, 13, 18);
    // Four heavy trestle pine legs & black-iron foot brackets grounded at vy = 0
    for (const lx of [3, 23]) {
      for (const lz of [5, 11]) {
        vol.box(lx, 0, lz, lx + 1, 1, lz + 1, C.blackIron, 1);
        vol.box(lx, 2, lz, lx + 1, 9, lz + 1, C.deepLarch, 0);
      }
    }
    // Stretcher cross-beams
    vol.box(3, 3, 6, 24, 4, 6, C.smokedLarch, 0);
    vol.box(3, 3, 11, 24, 4, 11, C.smokedLarch, 0);
    // Thick split-pine tabletop with riveted iron corner straps
    vol.box(1, 10, 4, 26, 11, 13, (vx, _vy, vz) =>
      (((vx + seed) & 3) === 0 || (vz & 1) === 0 ? C.agedPine : C.smokedLarch), 0
    );
    for (const cx of [1, 25]) {
      for (const cz of [4, 12]) {
        vol.box(cx, 10, cz, cx + 1, 11, cz + 1, C.blackIron, 1);
      }
    }
    // Two attached garrison benches along +Z and -Z sides grounded at vy = 0
    for (const bz of [1, 15]) {
      vol.box(4, 0, bz, 5, 5, bz + 1, C.deepLarch, 0);
      vol.box(22, 0, bz, 23, 5, bz + 1, C.deepLarch, 0);
      vol.box(2, 5, bz, 25, 6, bz + 1, C.agedPine, 0);
      vol.set(2, 5, bz, C.blackIron, 1);
      vol.set(25, 5, bz, C.blackIron, 1);
    }

    return wrapVisualHandle(
      spec.id,
      'furnishing',
      vol,
      vs,
      { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
      bounds,
      FURNISHING_SHARED_MATERIALS,
      { functionalSlotType: spec.functionalSlotType },
      ctx
    );
  }

  // wolfpelt_alcove_bunk (2x3 footprint, double-bunk draft-proof alcove bed)
  const vol = new IronthornVoxelGrid(18, 24, 26);
  // Four heavy corner posts grounded at vy = 0
  for (const px of [1, 15]) {
    for (const pz of [1, 23]) {
      vol.box(px, 0, pz, px + 1, 23, pz + 1, C.deepLarch, 0);
      vol.box(px, 0, pz, px + 1, 1, pz + 1, C.blackIron, 1);
    }
  }
  // Draft-proof back (-X) and head/foot (-Z, +Z) smoked-larch alcove panels
  vol.box(1, 2, 2, 2, 21, 23, C.smokedLarch, 0);
  vol.box(2, 2, 1, 15, 21, 2, C.smokedLarch, 0);
  vol.box(2, 2, 23, 15, 21, 24, C.smokedLarch, 0);
  // Lower bunk frame (vy = 4..5) & upper bunk frame (vy = 13..14) + plush snow-wolf fur bedding
  for (const bunkY of [4, 13]) {
    vol.box(2, bunkY, 2, 15, bunkY, 23, C.agedPine, 0);
    vol.box(3, bunkY + 1, 3, 14, bunkY + 2, 22, (vx, _vy, vz) =>
      ((hashIronthornCell(vx, bunkY, vz, seed) % 3 === 0) ? C.snowWolfFurMid : C.snowWolfFurLight), 0
    );
    // Fur pillow bolster at head end
    vol.box(4, bunkY + 3, 3, 13, bunkY + 3, 6, C.snowWolfFurShadow, 0);
    vol.box(15, bunkY, 2, 16, bunkY + 1, 23, C.blackIron, 1);
  }
  // Climbing side ladder on front +X opening grounded at vy = 0
  vol.box(15, 0, 17, 16, 16, 17, C.blackIron, 1);
  vol.box(15, 0, 21, 16, 16, 21, C.blackIron, 1);
  for (let ry = 3; ry <= 15; ry += 3) {
    vol.box(15, ry, 17, 16, ry, 21, C.agedPine, 0);
  }
  // Top alcove canopy cornice
  vol.box(1, 22, 1, 16, 23, 24, C.deepLarch, 0);

  return wrapVisualHandle(
    spec.id,
    'furnishing',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    FURNISHING_SHARED_MATERIALS,
    { functionalSlotType: spec.functionalSlotType },
    ctx
  );
}

function createFurnishingEntry(spec) {
  const halfW = round3((spec.footprintW * 0.75) * 0.5);
  const halfD = round3((spec.footprintD * 0.75) * 0.5);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: spec.heightM, z: halfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'furnishing_solid',
      bounds,
    }),
  ]);

  let interactionSockets;
  if (spec.functionalSlotType === 'dining_table') {
    const seatCoords = [
      ['seat_nw', -0.52, 0.78],
      ['seat_ne', 0.52, 0.78],
      ['seat_sw', -0.52, -0.78],
      ['seat_se', 0.52, -0.78],
    ];
    interactionSockets = Object.freeze(
      seatCoords.map(([suffix, sx, sz]) =>
        Object.freeze({
          id: `${spec.id}_socket_${suffix}`,
          entityId: spec.id,
          floorId: 0,
          actionId: 'sit_feast_bench',
          approachLocal: makeSocketTransform(`${spec.id}_${suffix}_app`, 'root', sx, 0, sz * 1.35),
          contactLocal: makeSocketTransform(`${spec.id}_${suffix}_con`, 'pelvis', sx, 0.45, sz * 0.72),
          exitLocal: makeSocketTransform(`${spec.id}_${suffix}_ext`, 'root', sx, 0, sz * 1.45),
          actorAnchor: 'pelvis',
          approachRadius: 1.1,
          facingTolerance: 0.65,
          alignDuration: 0.25,
          occupancy: 'free',
          occupantId: null,
          revision: 1,
        })
      )
    );
  } else {
    interactionSockets = Object.freeze([
      Object.freeze({
        id: `${spec.id}_socket_lower_bunk`,
        entityId: spec.id,
        floorId: 0,
        actionId: 'rest_recovery_bed',
        approachLocal: makeSocketTransform(`${spec.id}_low_app`, 'root', halfW + 0.48, 0, 0),
        contactLocal: makeSocketTransform(`${spec.id}_low_con`, 'pelvis', 0, 0.48, 0),
        exitLocal: makeSocketTransform(`${spec.id}_low_ext`, 'root', halfW + 0.56, 0, 0),
        actorAnchor: 'pelvis',
        approachRadius: 1.25,
        facingTolerance: 0.7,
        alignDuration: 0.32,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      }),
      Object.freeze({
        id: `${spec.id}_socket_upper_bunk`,
        entityId: spec.id,
        floorId: 0,
        actionId: 'rest_upper_alcove_bunk',
        approachLocal: makeSocketTransform(`${spec.id}_up_app`, 'root', halfW + 0.48, 0, 0.45),
        contactLocal: makeSocketTransform(`${spec.id}_up_con`, 'pelvis', 0, 1.18, 0),
        exitLocal: makeSocketTransform(`${spec.id}_up_ext`, 'root', halfW + 0.56, 0, 0.45),
        actorAnchor: 'pelvis',
        approachRadius: 1.25,
        facingTolerance: 0.7,
        alignDuration: 0.38,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      }),
    ]);
  }

  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 4800,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: FURNISHING_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    furnishingMeta: Object.freeze({
      functionalSlotType: spec.functionalSlotType,
      footprintW: spec.footprintW,
      footprintD: spec.footprintD,
      heightM: spec.heightM,
      requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
      colliders,
      interactionSockets,
      contributionSpec: spec.contributionSpec,
      iconRecipe,
    }),
    createInstance() {
      return createFurnishingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildFurnishingVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 5-6. Cultural Garments (IsekaiRelicAndGuildArtifactBase, category: 'garment')
 * ========================================================================== */

function createGarmentArtifactInstance(spec) {
  return new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    appraisalDifficultyDc: 11,
    unidentifiedMask: {
      maskedNameZh: spec.name,
      maskedLoreZh: spec.lore,
      apparentRarity: 'uncommon',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'blessed',
      trueRarity: 'rare',
      trueStats: { coldWardBonus: 4, armorShellLayer: spec.shellLayer },
      passivePowers: ['ironthorn_blizzard_insulation'],
    },
  });
}

function buildGarmentVisual(spec, bounds, ctx = {}) {
  const C = IRONTHORN_CULTURAL_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.garmentMotif === 'frostwolf_greatcoat') {
    const vol = new IronthornVoxelGrid(18, 28, 12);
    // Coat skirt hem grounded on display stand plane vy = 0 up to shoulders
    vol.box(5, 0, 4, 12, 11, 8, C.militarySlateWool, 0);
    // Carve front coat split at bottom hem while keeping side skirts grounded
    vol.box(8, 0, 7, 9, 4, 8, 0, 0);
    // Upper torso double-breasted military wool chest & back
    vol.box(5, 11, 4, 12, 21, 8, C.militarySlateWool, 0);
    // Double-breasted brass/black-iron buttons & heavy belt buckle (bucket 1)
    vol.box(5, 11, 3, 12, 12, 8, C.tannedLeather, 1);
    vol.box(8, 11, 3, 9, 12, 9, C.blackIron, 1);
    for (const by of [14, 16, 18]) {
      vol.set(7, by, 8, C.brassRivet, 1);
      vol.set(10, by, 8, C.brassRivet, 1);
    }
    // Sleeves descending from shoulders with wolf-fur cuffs
    vol.box(2, 10, 4, 4, 21, 7, C.militarySlateWool, 0);
    vol.box(13, 10, 4, 15, 21, 7, C.militarySlateWool, 0);
    vol.box(2, 9, 4, 4, 10, 7, C.snowWolfFurLight, 0);
    vol.box(13, 9, 4, 15, 10, 7, C.snowWolfFurLight, 0);
    // Lush snow-wolf fur mantle & high storm collar
    vol.box(3, 21, 3, 14, 24, 8, (vx, vy, vz) =>
      (((vx + vy + vz) & 1) === 0 ? C.snowWolfFurLight : C.snowWolfFurMid), 0
    );
    vol.box(5, 24, 3, 12, 26, 6, C.snowWolfFurLight, 0);

    return wrapVisualHandle(
      spec.id,
      'garment',
      vol,
      vs,
      { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
      bounds,
      GARMENT_SHARED_MATERIALS,
      { slot: spec.slot, shellLayer: spec.shellLayer },
      ctx
    );
  }

  // brigandine_greaves (lower_outfit)
  const vol = new IronthornVoxelGrid(16, 24, 10);
  // Left and right greave cuffs grounded at vy = 0 rising through shins and thighs
  for (const lx of [4, 9]) {
    // Black-iron fluted shin greaves (vy = 0..10, bucket 1)
    vol.box(lx, 0, 3, lx + 2, 10, 6, C.tannedLeather, 0);
    vol.box(lx, 0, 6, lx + 2, 10, 7, C.blackIron, 1);
    vol.box(lx, 9, 3, lx + 2, 11, 7, C.forgedSteel, 1);
    // Riveted brigandine thigh plates (vy = 11..18)
    vol.box(lx, 11, 3, lx + 2, 18, 6, C.militarySlateWool, 0);
    vol.box(lx, 12, 6, lx + 2, 17, 7, C.tannedLeather, 0);
    vol.set(lx + 1, 14, 7, C.brassRivet, 1);
    vol.set(lx + 1, 16, 7, C.brassRivet, 1);
  }
  // Pelvis waistband & crimson garrison piping
  vol.box(4, 18, 3, 11, 22, 6, C.militarySlateWool, 0);
  vol.box(4, 21, 3, 11, 22, 7, C.blackIron, 1);
  vol.box(7, 19, 7, 8, 21, 7, C.crimsonTrim, 0);

  return wrapVisualHandle(
    spec.id,
    'garment',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    GARMENT_SHARED_MATERIALS,
    { slot: spec.slot, shellLayer: spec.shellLayer },
    ctx
  );
}

function createGarmentEntry(spec) {
  const isCoat = spec.slot === 'upper_outfit';
  const bounds = Object.freeze({
    min: Object.freeze({ x: isCoat ? -0.32 : -0.26, y: 0, z: -0.2 }),
    max: Object.freeze({ x: isCoat ? 0.32 : 0.26, y: isCoat ? 0.96 : 0.82, z: 0.2 }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_trigger`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'garment_bounds',
      bounds,
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 4200,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: GARMENT_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    garmentMeta: Object.freeze({
      slot: spec.slot,
      shellLayer: spec.shellLayer,
      shellOffsetMeters: spec.shellOffsetMeters,
      bodyMask: spec.bodyMask,
      preserveMask: spec.preserveMask,
      requiredBones: spec.requiredBones,
      clearanceByRegion: spec.clearanceByRegion,
      incompatibleTags: spec.incompatibleTags,
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
      defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
      collectionId: spec.collectionId,
      acquisitionChannels: spec.acquisitionChannels,
      iconRecipe,
    }),
    createInstance() {
      return createGarmentArtifactInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildGarmentVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 7-8. Weapon & Musical Instrument (IsekaiRelicAndGuildArtifactBase, weapon_tool)
 * ========================================================================== */

function createWeaponInstrumentArtifactInstance(spec, attachmentProfile) {
  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    appraisalDifficultyDc: 12,
    unidentifiedMask: {
      maskedNameZh: spec.name,
      maskedLoreZh: spec.lore,
      apparentRarity: 'uncommon',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'blessed',
      trueRarity: 'rare',
      trueStats: spec.propMotif === 'bearded_halberd'
        ? { meleeDamage: '1d10+2', armorPierceBonus: 2, reachM: 2.2 }
        : { moraleInspireBonus: 3, coldCampCalmAuraM: 8 },
    },
  });
  inst.attachmentProfile = attachmentProfile;
  return inst;
}

function buildWeaponOrInstrumentVisual(spec, bounds, ctx = {}) {
  const C = IRONTHORN_CULTURAL_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.propMotif === 'bearded_halberd') {
    const vol = new IronthornVoxelGrid(12, 52, 8);
    // Iron butt-spike grounded at vy = 0 + smoked ashwood pole shaft
    vol.box(5, 0, 3, 6, 3, 4, C.blackIron, 1);
    vol.box(5, 4, 3, 6, 38, 4, C.smokedLarch, 0);
    // Leather grip wraps
    vol.box(5, 14, 3, 6, 18, 4, C.tannedLeather, 0);
    vol.box(5, 24, 3, 6, 28, 4, C.tannedLeather, 0);
    // Black-iron langets & socket collar
    vol.box(5, 36, 3, 6, 44, 4, C.blackIron, 1);
    // Armor-piercing top spike
    vol.box(5, 45, 3, 6, 50, 4, C.frostSteelEdge, 1);
    // Forward bearded axe blade (+X) descending into hooked beard
    vol.box(7, 37, 3, 9, 43, 4, C.blackIron, 1);
    vol.box(9, 34, 3, 10, 44, 4, C.frostSteelEdge, 1);
    vol.box(8, 34, 3, 9, 36, 4, C.forgedSteel, 1);
    // Rear armor-hooking fluke (-X)
    vol.box(3, 40, 3, 4, 42, 4, C.blackIron, 1);
    vol.box(2, 38, 3, 3, 41, 4, C.frostSteelEdge, 1);

    return wrapVisualHandle(
      spec.id,
      'weapon_tool',
      vol,
      vs,
      { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
      bounds,
      WEAPON_SHARED_MATERIALS,
      { propMotif: spec.propMotif },
      ctx
    );
  }

  // antler_tagelharpa (bowed bass lyre with deer-antler crossbar)
  const vol = new IronthornVoxelGrid(14, 28, 8);
  // Smoked spruce soundbox grounded at vy = 0 with iron end-pins
  vol.box(3, 0, 3, 10, 1, 4, C.blackIron, 1);
  vol.box(3, 1, 2, 10, 16, 5, C.smokedLarch, 0);
  // Carve central sound-hole recess & bridge
  vol.box(5, 7, 5, 8, 10, 5, C.deepLarch, 0);
  vol.box(5, 5, 5, 8, 5, 5, C.carvedAntler, 0);
  // Twin carved antler yoke arms & antler crown crossbar
  vol.box(3, 16, 3, 4, 24, 4, C.carvedAntler, 0);
  vol.box(9, 16, 3, 10, 24, 4, C.carvedAntler, 0);
  vol.box(2, 24, 3, 11, 26, 4, C.carvedAntler, 0);
  vol.set(2, 27, 3, C.antlerShade, 0);
  vol.set(11, 27, 3, C.antlerShade, 0);
  // Four tuning pegs & horsehair strings
  for (const sx of [5, 6, 7, 8]) {
    vol.set(sx, 26, 4, C.blackIron, 1);
    vol.box(sx, 5, 4, sx, 24, 4, C.antlerShade, 0);
  }
  // Attached horsehair bow resting diagonally across bridge (connected at vy = 9..11)
  vol.box(1, 9, 5, 12, 10, 6, C.agedPine, 0);
  vol.box(2, 10, 6, 11, 10, 6, C.frostSteelEdge, 1);

  return wrapVisualHandle(
    spec.id,
    'weapon_tool',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    WEAPON_SHARED_MATERIALS,
    { propMotif: spec.propMotif },
    ctx
  );
}

function createWeaponOrInstrumentEntry(spec) {
  const isHalberd = spec.propMotif === 'bearded_halberd';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.22, y: 0, z: -0.14 }),
    max: Object.freeze({ x: 0.22, y: isHalberd ? 1.82 : 0.78, z: 0.14 }),
  });

  const clearanceCollider = Object.freeze({
    id: `${spec.id}_col_clearance`,
    kind: 'aabb',
    layerMask: 0,
    isTrigger: true,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: 'weapon_tool_clearance',
    bounds,
  });
  const colliders = Object.freeze([clearanceCollider]);

  const attachmentProfile = Object.freeze({
    primarySocket: spec.primarySocket,
    primaryGrip: makeSocketTransform(
      `${spec.id}_primary_grip`,
      spec.primarySocket,
      0,
      isHalberd ? 0.62 : 0.34,
      0
    ),
    secondarySocket: spec.secondarySocket,
    secondaryGrip: makeSocketTransform(
      `${spec.id}_secondary_grip`,
      spec.secondarySocket,
      0,
      isHalberd ? 1.05 : 0.28,
      isHalberd ? 0 : 0.06
    ),
    stowSocket: spec.stowSocket,
    stowGrip: makeSocketTransform(
      `${spec.id}_stow_grip`,
      spec.stowSocket,
      0,
      isHalberd ? 0.85 : 0.36,
      -0.08
    ),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: spec.exclusiveChannels,
  });

  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    attachmentProfile,
    budget: Object.freeze({
      category: 'weapon_tool',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 3000,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: WEAPON_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    createInstance() {
      return createWeaponInstrumentArtifactInstance(spec, attachmentProfile);
    },
    buildVisual(ctx = {}) {
      return buildWeaponOrInstrumentVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 9-10. Northern Cold-Warding Dishes & Tableware (MonsterCulinaryIngredientAndDishBase)
 * ========================================================================== */

function createDishInstance(spec) {
  return new MonsterCulinaryIngredientAndDishBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    entryKind: 'dish',
    prepRequirements: [
      {
        stepId: `${spec.id}_prep_trim`,
        method: 'bloodlet',
        labelZh: '雪水浸泡去腥并以杜松木烟轻熏',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: spec.cookwareType,
      heatLevel: spec.heatLevel,
      cookDurationSec: spec.cookDurationSec,
      optionalSeasonings: ['crushed_juniper_berry', 'rock_salt'],
    },
    nutritionAndBuffs: {
      caloriesKcal: spec.caloriesKcal,
      satietyRestore: spec.satietyRestore,
      hpRestore: spec.hpRestore,
      manaRestore: spec.manaRestore,
      durationMinutes: spec.durationMinutes,
      resistancesGranted: [...spec.resistancesGranted],
      wellFedBuffId: `buff_${spec.id}`,
      wellFedBuffNameZh: `${spec.name}御寒暖流`,
    },
    defaultTastingLineZh: '松脂与杜松子的辛香裹着滚烫汤酒滑入喉间，北境刺骨寒风顿时不再难熬。',
  });
}

function buildDishVisual(spec, bounds, ctx = {}) {
  const C = IRONTHORN_CULTURAL_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.dishMotif === 'venison_iron_cauldron') {
    // 100% single material bucket (bucket 0 -> declaredDrawCalls === 1)
    const vol = new IronthornVoxelGrid(16, 14, 16);
    // Three stepped cast-iron legs grounded at vy = 0..2
    vol.box(3, 0, 4, 4, 2, 5, C.blackIron, 0);
    vol.box(11, 0, 4, 12, 2, 5, C.blackIron, 0);
    vol.box(7, 0, 11, 8, 2, 12, C.blackIron, 0);
    // Stepped octagonal iron pot belly & flanged rim
    vol.box(4, 2, 4, 11, 3, 11, C.blackIron, 0);
    vol.box(3, 3, 3, 12, 9, 12, C.blackIron, 0);
    // Square iron side handles
    vol.box(1, 7, 6, 2, 9, 9, C.forgedSteel, 0);
    vol.box(13, 7, 6, 14, 9, 9, C.forgedSteel, 0);
    // Rich simmering venison stew surface with meat chunks, carrots, and juniper berries
    vol.box(4, 8, 4, 11, 9, 11, C.venisonBroth, 0);
    vol.box(5, 9, 5, 7, 10, 7, C.venisonChunk, 0);
    vol.box(8, 9, 8, 10, 10, 9, C.venisonChunk, 0);
    vol.set(9, 10, 6, C.rootCarrot, 0);
    vol.set(6, 10, 9, C.juniperBerry, 0);
    vol.set(8, 10, 5, C.juniperBerry, 0);

    return wrapVisualHandle(
      spec.id,
      'dish_tableware',
      vol,
      vs,
      { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
      bounds,
      CULINARY_SHARED_MATERIALS,
      { entryKind: 'dish' },
      ctx
    );
  }

  // firewater_horn_cup (Iron tripod stand + curved stepped oxhorn vessel + amber rye firewater, 1 draw call)
  const vol = new IronthornVoxelGrid(14, 16, 14);
  // Wrought black-iron stand feet grounded at vy = 0 & cradle forks
  vol.box(3, 0, 4, 10, 1, 5, C.blackIron, 0);
  vol.box(3, 0, 8, 10, 1, 9, C.blackIron, 0);
  vol.box(5, 1, 4, 8, 5, 9, C.blackIron, 0);
  // Stepped curved oxhorn body sweeping from narrow dark horn tip (-X) up to wide iron-banded mouth (+X)
  vol.box(2, 3, 6, 4, 5, 7, C.oxhornTip, 0);
  vol.box(4, 4, 5, 7, 7, 8, C.oxhornCream, 0);
  vol.box(6, 6, 4, 10, 11, 9, C.oxhornCream, 0);
  // Riveted iron mouth band & amber spiced rye firewater surface
  vol.box(6, 11, 4, 10, 12, 9, C.forgedSteel, 0);
  vol.box(7, 12, 5, 9, 12, 8, C.ryeFirewaterAmber, 0);

  return wrapVisualHandle(
    spec.id,
    'dish_tableware',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    CULINARY_SHARED_MATERIALS,
    { entryKind: 'dish' },
    ctx
  );
}

function createDishEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.2, y: 0, z: -0.2 }),
    max: Object.freeze({ x: 0.2, y: 0.34, z: 0.2 }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_dish`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'dish_prop',
      bounds,
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 96);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 2400,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: CULINARY_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    createInstance() {
      return createDishInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildDishVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 11. Rank-A Relic: Black-Iron Marshal Tally Seal (IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createRelicInstance(spec) {
  return new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    artifactCategory: spec.artifactCategory,
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    appraisalDifficultyDc: spec.appraisalDifficultyDc,
    unidentifiedMask: {
      maskedNameZh: spec.maskedNameZh,
      maskedLoreZh: spec.maskedLoreZh,
      apparentRarity: 'uncommon',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'blessed',
      trueRarity: 'epic',
      trueStats: { ...spec.trueStats },
      passivePowers: [...spec.passivePowers],
      otherworldInscriptionZh: spec.otherworldInscriptionZh,
    },
  });
}

function buildRelicVisual(spec, bounds, ctx = {}) {
  const C = IRONTHORN_CULTURAL_COLORS;
  const vs = spec.voxelSizeMeters;
  const vol = new IronthornVoxelGrid(16, 14, 18);

  // Stepped angular bastion black-iron seal plinth grounded at vy = 0
  vol.box(2, 0, 2, 13, 2, 15, C.blackGranite, 0);
  vol.box(3, 2, 3, 12, 4, 14, C.blackIron, 0);
  // Interlocking split tally seam & frost-silver command rune inlays (bucket 1)
  for (let vz = 4; vz <= 13; vz += 2) {
    vol.set(7, 4, vz, C.frostSteelEdge, 1);
    vol.set(8, 4, vz + 1, C.brassRivet, 1);
  }
  // Crouching angular iron-wolf bastion crest atop the tally seal
  vol.box(4, 5, 5, 11, 8, 12, C.blackIron, 0);
  vol.box(5, 8, 10, 10, 11, 14, C.blackIron, 0);
  vol.set(5, 12, 11, C.forgedSteel, 1);
  vol.set(10, 12, 11, C.forgedSteel, 1);
  vol.set(6, 10, 14, C.brassRivet, 1);
  vol.set(9, 10, 14, C.brassRivet, 1);
  // Crenellated dorsal bastion spine teeth
  for (const rz of [5, 7, 9]) {
    vol.box(7, 9, rz, 8, 10, rz, C.frostSteelEdge, 1);
  }

  return wrapVisualHandle(
    spec.id,
    'relic',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    RELIC_SHARED_MATERIALS,
    { requiredGuildPlateRank: spec.requiredGuildPlateRank },
    ctx
  );
}

function createRelicEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.19, y: 0, z: -0.22 }),
    max: Object.freeze({ x: 0.19, y: 0.34, z: 0.22 }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_relic`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'relic_tally_seal',
      bounds,
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'relic',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 72,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 3600,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: RELIC_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    createInstance() {
      return createRelicInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildRelicVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 12. Companion Pet: Frostspine Watch Mastiff (TameablePetArchetypeBase)
 * ========================================================================== */

function createMastiffInstance(spec) {
  return new TameablePetArchetypeBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    petSpeciesKey: spec.id,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    bodySizeM: spec.bodySizeM,
    voxelSize: spec.voxelSizeMeters,
    habitatMedium: spec.habitatMedium,
    dietType: spec.dietType,
    favoriteBaits: spec.favoriteBaits.map((b) => ({ ...b })),
    dislikedBaitIds: [...spec.dislikedBaitIds],
    followGaitSpec: { ...spec.followGaitSpec },
    fieldSpecialtySpec: { ...spec.fieldSpecialtySpec },
    homePremisesBehaviorSpec: { ...spec.homePremisesBehaviorSpec },
  });
}

function buildMastiffVisual(spec, bounds, ctx = {}) {
  const seed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const palIdx = ((Math.abs(seed) % spec.coatPalettes.length) + spec.coatPalettes.length) % spec.coatPalettes.length;
  const pal = spec.coatPalettes[palIdx];
  const vs = spec.voxelSizeMeters;
  const vol = new IronthornVoxelGrid(16, 16, 22);

  // Heavy mastiff paws grounded at vy = 0 and thick winter-furred legs
  for (const lx of [4, 10]) {
    for (const lz of [6, 14]) {
      vol.box(lx, 0, lz, lx + 1, 1, lz + 1, pal.secondary, 0);
      vol.box(lx, 2, lz, lx + 1, 5, lz + 1, pal.primary, 0);
    }
  }
  // Deep-chested muscular barrel & shaggy snow-shedding mane
  vol.box(4, 5, 5, 11, 9, 15, (vx, vy, vz) => {
    if (vy === 5 && vx >= 6 && vx <= 9) return pal.secondary;
    if (vz >= 12 && vy >= 7) return pal.accent;
    return ((hashIronthornCell(vx, vy, vz, seed) % 6) === 0) ? pal.secondary : pal.primary;
  }, 0);
  vol.box(3, 7, 12, 12, 10, 15, pal.accent, 0);

  // Spiked iron-riveted anti-wolf leather collar (bucket 1)
  vol.box(4, 8, 14, 11, 10, 16, pal.gear, 1);
  vol.set(3, 9, 15, pal.hardware, 1);
  vol.set(12, 9, 15, pal.hardware, 1);
  vol.set(7, 11, 15, pal.hardware, 1);
  vol.set(8, 11, 15, pal.hardware, 1);

  // Broad mastiff skull, heavy jowls, dark muzzle, amber eyes, and drop ears
  vol.box(5, 9, 16, 10, 12, 19, pal.primary, 0);
  vol.box(6, 8, 19, 9, 10, 20, pal.accent, 0);
  vol.set(7, 10, 20, pal.nose, 0);
  vol.set(5, 11, 19, pal.eye, 0);
  vol.set(10, 11, 19, pal.eye, 0);
  vol.box(4, 9, 16, 4, 11, 18, pal.accent, 0);
  vol.box(11, 9, 16, 11, 11, 18, pal.accent, 0);

  // Thick plumed guard tail
  vol.box(7, 8, 3, 8, 10, 5, pal.primary, 0);
  vol.box(7, 9, 2, 8, 11, 3, pal.secondary, 0);

  return wrapVisualHandle(
    spec.id,
    'pet',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    PET_SHARED_MATERIALS,
    { coatPaletteIndex: palIdx, sizeTier: spec.sizeTier, rigCategory: spec.rigCategory },
    ctx
  );
}

function createMastiffEntry(spec) {
  const vs = spec.voxelSizeMeters;
  const bounds = Object.freeze({
    min: Object.freeze({ x: round3(-8 * vs), y: 0, z: round3(-11 * vs) }),
    max: Object.freeze({ x: round3(8 * vs), y: round3(16 * vs), z: round3(11 * vs) }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_body`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'pet_body_hitbox',
      bounds,
    }),
  ]);
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_feed`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'feed_pet_favorite_bait',
      approachLocal: makeSocketTransform(`${spec.id}_feed_app`, 'root', 0, 0, bounds.max.z + 0.55),
      contactLocal: makeSocketTransform(`${spec.id}_feed_con`, 'hand.R', 0, 0.62, bounds.max.z + 0.06),
      exitLocal: makeSocketTransform(`${spec.id}_feed_ext`, 'root', 0, 0, bounds.max.z + 0.65),
      actorAnchor: 'hand.R',
      approachRadius: 1.2,
      facingTolerance: 0.75,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_pat`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'pet_and_stroke_companion',
      approachLocal: makeSocketTransform(`${spec.id}_pat_app`, 'root', 0.52, 0, 0.15),
      contactLocal: makeSocketTransform(`${spec.id}_pat_con`, 'hand.R', 0, 0.72, 0.08),
      exitLocal: makeSocketTransform(`${spec.id}_pat_ext`, 'root', 0.62, 0, 0.2),
      actorAnchor: 'hand.R',
      approachRadius: 1.15,
      facingTolerance: 0.85,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'pet',
    domain: PACK_DOMAIN,
    baseClass: 'TameablePetArchetypeBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'pet',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 110,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 5400,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: PET_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: vs,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    creatureMeta: Object.freeze({
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      voxelSizeMeters: vs,
      sockets: Object.freeze([
        makeSocketTransform(`${spec.id}_spiked_collar`, 'neck', 0, 0.58, 0.28),
        makeSocketTransform(`${spec.id}_head_pat`, 'head', 0, 0.74, 0.44),
      ]),
      colliders,
      plainNamingVerified: true,
      animateStates: spec.animateStates,
    }),
    createInstance() {
      return createMastiffInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildMastiffVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * Pack Assembly & Polymorphic WorldContentRegistry Dispatch
 * ========================================================================== */

const REGISTRY_DISPATCH_BY_BASE = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  TameablePetArchetypeBase: 'registerTameablePetArchetype',
});

function buildAllIronthornEntries() {
  return Object.freeze([
    ...IRONTHORN_BUILDING_SPECS.map((spec, idx) => createBuildingEntry(spec, idx)),
    ...IRONTHORN_FURNISHING_SPECS.map((spec) => createFurnishingEntry(spec)),
    ...IRONTHORN_GARMENT_SPECS.map((spec) => createGarmentEntry(spec)),
    ...IRONTHORN_WEAPON_INSTRUMENT_SPECS.map((spec) => createWeaponOrInstrumentEntry(spec)),
    ...IRONTHORN_DISH_SPECS.map((spec) => createDishEntry(spec)),
    createRelicEntry(IRONTHORN_RELIC_SPEC),
    createMastiffEntry(IRONTHORN_PET_SPEC),
  ]);
}

const IRONTHORN_ENTRIES = buildAllIronthornEntries();

export const pack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: Object.freeze([IRONTHORN_POLITY_ID]),
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: IRONTHORN_ENTRIES,
  async load(scope) {
    const instances = IRONTHORN_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: IRONTHORN_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of IRONTHORN_ENTRIES) {
      const method = REGISTRY_DISPATCH_BY_BASE[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(`Registry missing method "${method}" for baseClass "${entry.baseClass}"`);
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
