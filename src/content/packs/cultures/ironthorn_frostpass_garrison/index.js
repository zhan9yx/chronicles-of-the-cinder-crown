/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/index.js
 * Track C Subagent C4-04 Cultural Expansion Asset Pack:
 * `pack_c4_culture_ironthorn_frostpass_garrison`
 * (Ironthorn Frostpass Garrison, Geothermal Bath Barracks & Twelve-Beacon Patrol)
 *
 * 12 Multi-Category Cultural Micro-Voxel Assets across 6 Polymorphic Base Classes:
 *   1-2. Buildings (ArchitecturalMassingAndDecayBase, bounds.min.y = -2.5, door >= 1.4m, 0 floating voxels)
 *   3-4. Furnishings (PlaceableInteriorFurnishingBase, 1x1 potbelly coal stove + 2x1 halberd/shield armory stand)
 *   5-6. Garments (IsekaiRelicAndGuildArtifactBase, shellLayer 3 bearskin ushanka + shellLayer 4 marchwarden fur cloak)
 *   7-8. Weapon & Wardrum (IsekaiRelicAndGuildArtifactBase, spiked pavise w/ ice-pick + rawhide march wardrum)
 *   9-10. Dishes & Tableware (MonsterCulinaryIngredientAndDishBase, 1 draw call smoked arctic char + butter pine broth)
 *   11. Patrol Territory Sand-Table (FactionTerritoryBase, category: 'prop')
 *   12. Frost-Crag Wendigo Brute (IsekaiMonsterEcologyArchetypeBase, category: 'creature', AC 16, fire weakness & harvestable parts)
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  FactionTerritoryBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  PolityNationArchetype,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  FrostpassVoxelGrid,
  greedyMeshFrostpassGrid,
  hashFrostpassCell,
  sweepFrostpassFloatingVoxels6BFS,
} from './voxelMesher.js';
import {
  FROSTPASS_ARCHITECTURE_PALETTE,
  FROSTPASS_BUILDING_SPECS,
  FROSTPASS_COLORS,
  FROSTPASS_DISH_SPECS,
  FROSTPASS_FACTION_PROP_SPEC,
  FROSTPASS_FURNISHING_SPECS,
  FROSTPASS_GARMENT_SPECS,
  FROSTPASS_HOTSPRING_PALETTE,
  FROSTPASS_MONSTER_SPEC,
  FROSTPASS_POLITY_ID,
  FROSTPASS_WEAPON_INSTRUMENT_SPECS,
} from './frostpassSpecs.js';

const PACK_ID = 'pack_c4_culture_ironthorn_frostpass_garrison';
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
  'voxel_castiron_timber_matte_shared',
  'voxel_ember_hardware_shared',
]);

const GARMENT_SHARED_MATERIALS = Object.freeze([
  'voxel_fur_wool_matte_shared',
  'voxel_blackiron_trim_shared',
]);

const WEAPON_SHARED_MATERIALS = Object.freeze([
  'voxel_ironwood_rawhide_matte_shared',
  'voxel_forged_blackiron_shared',
]);

const CULINARY_SHARED_MATERIALS = Object.freeze([
  'voxel_frostpass_culinary_matte_shared',
]);

const PROP_SHARED_MATERIALS = Object.freeze([
  'voxel_sandtable_basalt_matte_shared',
  'voxel_beacon_marker_accent_shared',
]);

const CREATURE_SHARED_MATERIALS = Object.freeze([
  'voxel_wendigo_fur_matte_shared',
  'voxel_rime_ice_carapace_shared',
]);

const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'FactionTerritoryBase',
  'IsekaiMonsterEcologyArchetypeBase',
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
  const prunedFloatingVoxels = sweepFrostpassFloatingVoxels6BFS(vol, true);
  vol.syncMaterialClearMask();
  const remainingFloating = sweepFrostpassFloatingVoxels6BFS(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshFrostpassGrid(vol, {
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
    polityId: FROSTPASS_POLITY_ID,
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
 * 1-2. Frontier Pass Buildings (ArchitecturalMassingAndDecayBase)
 * ========================================================================== */

function createFrostpassPolityInstance(useColdPineWalls = false) {
  const basePal = useColdPineWalls
    ? FROSTPASS_HOTSPRING_PALETTE
    : FROSTPASS_ARCHITECTURE_PALETTE.materialPalette;
  return new PolityNationArchetype({
    id: FROSTPASS_POLITY_ID,
    name: '铁荆与霜脊北境军政领',
    heraldry: { ...FROSTPASS_ARCHITECTURE_PALETTE.heraldry },
    materialPalette: {
      ...basePal,
      flowerPalette: [...basePal.flowerPalette],
    },
    roofStyle: {
      profileType: FROSTPASS_ARCHITECTURE_PALETTE.roofProfile,
      pitchRatio: FROSTPASS_ARCHITECTURE_PALETTE.pitchRatio,
      overhangM: FROSTPASS_ARCHITECTURE_PALETTE.overhangM,
      hasDormers: true,
    },
  });
}

function createFrostpassBuildingInstance(spec) {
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
  if (spec.massingTopology === 'L_wing') {
    const hall = vols.find((v) => v.volumeId === 'primary_hall') || vols[0];
    const wing = vols.find((v) => v.volumeId === 'ell_cross_wing');
    let doorX = 0;
    if (wing) {
      const wingEast = (wing.localMinX + wing.localMaxX) * 0.5 > 0;
      doorX = wingEast
        ? (hall.localMinX + wing.localMinX) * 0.5
        : (wing.localMaxX + hall.localMaxX) * 0.5;
    }
    return { doorX: round2(doorX), doorZ: round2(hall.localMaxZ), frontVol: hall };
  }
  const frontHall = vols.find((v) => v.volumeId === 'transverse_front_hall') || vols[0];
  return {
    doorX: round2((frontHall.localMinX + frontHall.localMaxX) * 0.5),
    doorZ: round2(frontHall.localMaxZ),
    frontVol: frontHall,
  };
}

function buildBuildingSpatialLayout(spec, idx) {
  const inst = createFrostpassBuildingInstance(spec);
  const massing = inst.computeMassingSubVolumes(0);
  const bbox = massing.boundingBox;
  const entrance = resolveBuildingEntrance(spec, massing);

  const pad = 0.75;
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
      id: `${spec.id}_socket_pass_plaque`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_lease_signboard',
      approachLocal: makeSocketTransform(`${spec.id}_sign_app`, 'root', signX, 0, signZ + 0.72),
      contactLocal: makeSocketTransform(`${spec.id}_sign_con`, 'root', signX, 0, signZ + 0.34),
      exitLocal: makeSocketTransform(`${spec.id}_sign_ext`, 'root', signX, 0, signZ + 0.88),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.65,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_duty_station`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.buildingMotif === 'hotspring_bath_basin' ? 'soak_hotspring_recovery' : 'pay_or_audit_pass_toll',
      approachLocal: makeSocketTransform(`${spec.id}_st_app`, 'root', counterX, 0, counterZ + 0.8),
      contactLocal: makeSocketTransform(`${spec.id}_st_con`, 'root', counterX, 0, counterZ + 0.4),
      exitLocal: makeSocketTransform(`${spec.id}_st_ext`, 'root', counterX, 0, counterZ + 0.95),
      actorAnchor: 'feet',
      approachRadius: 1.35,
      facingTolerance: 0.65,
      alignDuration: 0.25,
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

function reinforceRoofDeck6Connected(vol, subSpec, palette, roofStyle) {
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

function buildFrostpassBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const prosperityState = typeof ctx.prosperityState === 'string'
    ? ctx.prosperityState
    : (spec.defaultConditionGrade === 'prosperous_dressed_stone' ? 'prosperous' : 'weathered');

  const inst = createFrostpassBuildingInstance(spec);
  const polity = createFrostpassPolityInstance(spec.useColdPineWalls);
  const palette = polity.resolveMaterialPalette(prosperityState);
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolveBuildingEntrance(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 1.35;
  const originX = bbox.minX - padM;
  const originY = -spec.foundationDepthM;
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const spanYM = spec.foundationDepthM + bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.56 + 2.4;

  const sx = Math.max(24, Math.ceil(spanXM / BUILDING_VOXEL_M) + 2);
  const sy = Math.max(30, Math.ceil(spanYM / BUILDING_VOXEL_M) + 2);
  const sz = Math.max(24, Math.ceil(spanZM / BUILDING_VOXEL_M) + 2);

  const vol = new FrostpassVoxelGrid(sx, sy, sz);
  const toVx = (xm) => Math.max(2, Math.min(sx - 3, Math.round((xm - originX) / BUILDING_VOXEL_M)));
  const toVz = (zm) => Math.max(2, Math.min(sz - 3, Math.round((zm - originZ) / BUILDING_VOXEL_M)));
  const toVy = (ym) => Math.max(BUILDING_PLINTH_TOP_VY + 1, Math.min(sy - 6, BUILDING_PLINTH_TOP_VY + 1 + Math.round(ym / BUILDING_VOXEL_M)));

  let primarySubSpec = null;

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

    if (sv.role === 'entry_porch_veranda') {
      inst.stampFoundationPlinth(vol, subSpec, palette);
      if (spec.buildingMotif === 'hotspring_bath_basin') {
        // Outdoor basalt-curbed geothermal mineral bath basin in L-wing courtyard alcove
        vol.box(x0, BUILDING_PLINTH_TOP_VY + 1, z0, x1, BUILDING_PLINTH_TOP_VY + 3, z1, FROSTPASS_COLORS.blackBasalt, 0);
        if (x1 - x0 >= 3 && z1 - z0 >= 3) {
          vol.box(
            x0 + 1,
            BUILDING_PLINTH_TOP_VY + 1,
            z0 + 1,
            x1 - 1,
            BUILDING_PLINTH_TOP_VY + 2,
            z1 - 1,
            FROSTPASS_COLORS.hotspringTeal,
            2
          );
        }
      } else {
        for (const px of [x0, x1]) {
          for (const pz of [z0, z1]) {
            vol.box(px, BUILDING_PLINTH_TOP_VY + 1, pz, px, wallTopVy, pz, palette.timberFrame, 1);
          }
        }
        vol.box(x0, wallTopVy, z0, x1, wallTopVy, z1, palette.timberPlank, 1);
      }
      continue;
    }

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

    const subRoofStyle = {
      ...polity.roofStyle,
      pitchRatio: sv.roofPitchRatio || polity.roofStyle.pitchRatio,
      overhangM: sv.overhangM || polity.roofStyle.overhangM,
    };
    subSpec.roofPeakVy = inst.stampRoofAndGables(vol, subSpec, palette, subRoofStyle);
    reinforceRoofDeck6Connected(vol, subSpec, palette, subRoofStyle);
    inst.stampDormersWindowsAndChimney(vol, subSpec, palette, prosperityState);
  }

  // Carve unobstructed front doorway (>= 1.44m clear width, >= 2.3m clear height)
  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(4, Math.ceil((spec.doorClearWidthM * 0.5) / BUILDING_VOXEL_M));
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
    doorTopVy + 2,
    doorFrontVz,
    palette.wallQuoin,
    0
  );

  // Raised spiked black-iron portcullis grate above clear doorway threshold on tollgate
  if (spec.buildingMotif === 'portcullis_tollgate') {
    vol.box(
      doorCenterVx - halfClearVx,
      doorTopVy + 2,
      doorFrontVz,
      doorCenterVx + halfClearVx,
      doorTopVy + 5,
      doorFrontVz,
      FROSTPASS_COLORS.castIron,
      1
    );
    for (let vx = doorCenterVx - halfClearVx + 1; vx <= doorCenterVx + halfClearVx - 1; vx += 2) {
      vol.set(vx, doorTopVy + 1, doorFrontVz, FROSTPASS_COLORS.iceSteelEdge, 1);
    }
  }

  if (primarySubSpec) {
    inst.applyProsperityAndDecayMask(vol, primarySubSpec, palette, prosperityState, variantSeed);
  }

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
      polityId: FROSTPASS_POLITY_ID,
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
      return createFrostpassBuildingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildFrostpassBuildingVisual(spec, spatial, ctx);
    },
  });
}

/* ============================================================================
 * 3-4. Barracks Interior Furnishings (PlaceableInteriorFurnishingBase)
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
      primaryHex: FROSTPASS_COLORS.castIron,
      secondaryHex: FROSTPASS_COLORS.smokedLarch,
      accentHex: FROSTPASS_COLORS.brassRivet,
      emissiveHex: FROSTPASS_COLORS.coalEmberBright,
    },
  });
}

function buildFurnishingVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.furnishingMotif === 'potbelly_coal_stove') {
    const vol = new FrostpassVoxelGrid(14, 30, 14);
    // Stone hearth floor slab & four cast-iron stove legs grounded at vy = 0
    vol.box(2, 0, 2, 11, 1, 11, C.blackBasalt, 0);
    for (const lx of [3, 9]) {
      for (const lz of [3, 9]) {
        vol.box(lx, 1, lz, lx + 1, 3, lz + 1, C.castIron, 0);
      }
    }
    // Bulging stepped potbelly cast-iron firebox & glowing coal grate door (bucket 1)
    vol.box(3, 3, 3, 10, 11, 10, C.castIron, 0);
    vol.box(2, 5, 2, 11, 9, 11, C.castIron, 0);
    vol.box(5, 6, 11, 8, 8, 11, C.coalEmberBright, 1);
    vol.set(6, 7, 11, C.coalEmberDeep, 1);
    // Top warming plate, brass kettle, and vertical iron chimney flue pipe
    vol.box(3, 11, 3, 10, 12, 10, C.forgedSteel, 0);
    vol.box(4, 13, 6, 6, 15, 8, C.brassRivet, 1);
    vol.box(6, 12, 4, 8, 29, 6, C.castIron, 0);
    vol.box(5, 22, 3, 9, 23, 7, C.forgedSteel, 1);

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

  // halberd_shield_stand (2x1 armory rack with upright halberds & iron-rimmed shields)
  const vol = new FrostpassVoxelGrid(24, 26, 12);
  // Heavy smoked-larch base beam & side A-frame uprights grounded at vy = 0
  vol.box(2, 0, 3, 21, 2, 8, C.smokedLarch, 0);
  vol.box(2, 2, 4, 3, 19, 7, C.ironwoodDark, 0);
  vol.box(20, 2, 4, 21, 19, 7, C.ironwoodDark, 0);
  vol.box(2, 11, 4, 21, 12, 7, C.coldPine, 0);
  vol.box(2, 17, 4, 21, 18, 6, C.castIron, 1);
  // Three upright black-iron halberds slotted into rack
  for (const hx of [6, 11, 16]) {
    vol.box(hx, 2, 5, hx, 22, 5, C.coldPine, 0);
    vol.box(hx, 22, 5, hx, 25, 5, C.iceSteelEdge, 1);
    vol.box(hx + 1, 20, 5, hx + 2, 23, 5, C.forgedSteel, 1);
  }
  // Two octagonal stepped iron-banded wooden shields mounted on front hooks
  for (const sx of [5, 13]) {
    vol.box(sx, 5, 8, sx + 5, 10, 8, C.coldPine, 0);
    vol.box(sx + 1, 4, 8, sx + 4, 11, 8, C.castIron, 1);
    vol.box(sx + 2, 7, 9, sx + 3, 8, 9, C.brassRivet, 1);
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

  const actionId = spec.functionalSlotType === 'cooking_hearth'
    ? 'stoke_coal_stove_and_warm'
    : 'inspect_garrison_armory_stand';

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_front`,
      entityId: spec.id,
      floorId: 0,
      actionId,
      approachLocal: makeSocketTransform(`${spec.id}_app`, 'root', 0, 0, halfD + 0.55),
      contactLocal: makeSocketTransform(`${spec.id}_con`, 'hand.R', 0, 0.85, halfD + 0.12),
      exitLocal: makeSocketTransform(`${spec.id}_ext`, 'root', 0, 0, halfD + 0.68),
      actorAnchor: 'feet',
      approachRadius: 1.2,
      facingTolerance: 0.7,
      alignDuration: 0.24,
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
 * 5-6. Cold-Pass Winter Military Garments (IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createGarmentInstance(spec) {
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
      trueStats: { frostbiteImmunityBonus: 5, shellLayer: spec.shellLayer },
      passivePowers: ['frostpass_gale_shielding'],
    },
  });
}

function buildGarmentVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;
  const seed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;

  if (spec.garmentMotif === 'bearskin_ushanka_helm') {
    const vol = new FrostpassVoxelGrid(14, 14, 14);
    // Hanging bearskin earflaps grounded at vy = 0 on left, right, and rear neck guard
    vol.box(2, 0, 4, 3, 8, 9, C.frostBearFurDark, 0);
    vol.box(10, 0, 4, 11, 8, 9, C.frostBearFurDark, 0);
    vol.box(3, 2, 2, 10, 8, 3, C.frostBearFurDark, 0);
    // Thick bearskin brow visor & crown band
    vol.box(3, 6, 3, 10, 9, 11, (vx, vy, vz) =>
      ((hashFrostpassCell(vx, vy, vz, seed) & 1) ? C.frostBearFurDark : C.frostBearFurTip), 0
    );
    // Riveted black-iron skullcap dome & brass Ironthorn crest badge (bucket 1)
    vol.box(4, 9, 4, 9, 11, 10, C.castIron, 1);
    vol.box(5, 11, 5, 8, 12, 9, C.forgedSteel, 1);
    vol.box(6, 8, 11, 7, 9, 11, C.brassRivet, 1);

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

  // marchwarden_fur_cloak (shellLayer 4 heavy fur-mantled frontier cloak with weathered hem)
  const vol = new FrostpassVoxelGrid(18, 28, 10);
  // Tattered stepped bottom hem touching vy = 0 (even columns reach vy = 0, odd reach vy = 1, bridged at vy = 1)
  for (let vx = 3; vx <= 14; vx += 1) {
    const yStart = ((vx + seed) & 1) === 0 ? 0 : 1;
    vol.box(vx, yStart, 2, vx, 20, 4, C.marchwardenWool, 0);
  }
  // Draped side folds wrapping shoulders
  vol.box(2, 6, 3, 3, 22, 6, C.marchwardenWool, 0);
  vol.box(14, 6, 3, 15, 22, 6, C.marchwardenWool, 0);
  // Thick rime-silver wolf & bearskin shoulder pelts (vy = 20..26)
  vol.box(2, 20, 2, 15, 25, 7, (vx, vy, vz) =>
    ((hashFrostpassCell(vx, vy, vz, seed) % 3 === 0) ? C.marchwardenFurMid : C.marchwardenFurLight), 0
  );
  // Heavy black-iron chain clasp across throat (bucket 1)
  vol.box(5, 22, 7, 12, 23, 8, C.castIron, 1);
  vol.set(5, 22, 8, C.brassRivet, 1);
  vol.set(12, 22, 8, C.brassRivet, 1);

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
  const isHelm = spec.slot === 'headwear_hat';
  const bounds = Object.freeze({
    min: Object.freeze({ x: isHelm ? -0.18 : -0.34, y: 0, z: isHelm ? -0.18 : -0.18 }),
    max: Object.freeze({ x: isHelm ? 0.18 : 0.34, y: isHelm ? 0.36 : 1.02, z: isHelm ? 0.18 : 0.18 }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_garment`,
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
      return createGarmentInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildGarmentVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 7-8. Heavy Shield Armament & March Wardrum (IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createWeaponInstrumentInstance(spec, attachmentProfile) {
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
      trueStats: spec.propMotif === 'pavise_and_icepick'
        ? { acBonus: 3, icePickPierceDamage: '1d6+2' }
        : { marchCadenceSpeedBonusMps: 1.0, fearResistBonus: 2 },
    },
  });
  inst.attachmentProfile = attachmentProfile;
  return inst;
}

function buildWeaponOrInstrumentVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.propMotif === 'pavise_and_icepick') {
    const vol = new FrostpassVoxelGrid(18, 32, 10);
    // Ground-planting steel earth spikes at vy = 0..1 (bucket 1)
    for (const sx of [5, 8, 11]) {
      vol.box(sx, 0, 5, sx + 1, 1, 5, C.iceSteelEdge, 1);
    }
    // Tall ironwood pavise plank body with central iron spine ridge & perimeter iron binding
    vol.box(3, 2, 5, 14, 29, 6, C.ironwoodDark, 0);
    vol.box(8, 2, 6, 9, 29, 7, C.castIron, 1);
    vol.box(3, 2, 6, 14, 3, 6, C.castIron, 1);
    vol.box(3, 28, 6, 14, 29, 6, C.castIron, 1);
    vol.box(3, 2, 6, 4, 29, 6, C.castIron, 1);
    vol.box(13, 2, 6, 14, 29, 6, C.castIron, 1);
    // Viewing vision slit near upper crest
    vol.box(6, 24, 5, 11, 24, 6, 0, 0);
    // Strapped companion ice-pick mounted on rear face (-Z)
    vol.box(10, 8, 3, 11, 22, 4, C.coldPine, 0);
    vol.box(8, 21, 3, 13, 22, 4, C.iceSteelEdge, 1);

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

  // rawskin_march_wardrum (octagonal stepped larch drum shell + stretched rawhide heads + twin drumsticks)
  const vol = new FrostpassVoxelGrid(16, 16, 16);
  // Bottom iron rim feet grounded at vy = 0 & bottom rawhide drumhead
  vol.box(4, 0, 4, 11, 1, 11, C.castIron, 1);
  vol.box(3, 1, 4, 12, 2, 11, C.rawhideRim, 0);
  // Stepped octagonal smoked-larch drum shell with crimson tension cords
  vol.box(3, 2, 3, 12, 12, 12, (vx, vy, vz) => {
    if ((vx === 3 || vx === 12 || vz === 3 || vz === 12) && ((vx + vy + vz) % 3 === 0)) {
      return C.crimsonCord;
    }
    return C.smokedLarch;
  }, 0);
  // Carve 4 corners to form crisp stepped octagonal silhouette
  for (const [cx, cz] of [[3, 3], [3, 12], [12, 3], [12, 12]]) {
    vol.box(cx, 1, cz, cx, 13, cz, 0, 0);
  }
  // Top iron hoop & taut rawhide batter head
  vol.box(3, 12, 4, 12, 13, 11, C.castIron, 1);
  vol.box(4, 12, 3, 11, 13, 12, C.castIron, 1);
  vol.box(4, 13, 4, 11, 13, 11, C.rawhideDrumhead, 0);
  // Crossed larch drumsticks resting atop batter head
  vol.box(3, 14, 6, 12, 14, 6, C.coldPine, 0);
  vol.box(5, 14, 4, 5, 14, 11, C.coldPine, 0);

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
  const isPavise = spec.propMotif === 'pavise_and_icepick';
  const bounds = Object.freeze({
    min: Object.freeze({ x: isPavise ? -0.32 : -0.24, y: 0, z: isPavise ? -0.18 : -0.24 }),
    max: Object.freeze({ x: isPavise ? 0.32 : 0.24, y: isPavise ? 1.15 : 0.48, z: isPavise ? 0.18 : 0.24 }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_clearance`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'weapon_tool_clearance',
      bounds,
    }),
  ]);

  const attachmentProfile = Object.freeze({
    primarySocket: spec.primarySocket,
    primaryGrip: makeSocketTransform(
      `${spec.id}_primary_grip`,
      spec.primarySocket,
      0,
      isPavise ? 0.54 : 0.24,
      0
    ),
    secondarySocket: spec.secondarySocket,
    secondaryGrip: makeSocketTransform(
      `${spec.id}_secondary_grip`,
      spec.secondarySocket,
      0.12,
      isPavise ? 0.52 : 0.36,
      -0.06
    ),
    stowSocket: spec.stowSocket,
    stowGrip: makeSocketTransform(
      `${spec.id}_stow_grip`,
      spec.stowSocket,
      0,
      isPavise ? 0.58 : 0.25,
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
      return createWeaponInstrumentInstance(spec, attachmentProfile);
    },
    buildVisual(ctx = {}) {
      return buildWeaponOrInstrumentVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 9-10. Frontier Smoked & Hot Broth Dishes (MonsterCulinaryIngredientAndDishBase)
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
        stepId: `${spec.id}_prep_smoke`,
        method: 'parboil',
        labelZh: '粗盐搓洗去除冰腥并以寒松枝慢熏提香',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: spec.cookwareType,
      heatLevel: spec.heatLevel,
      cookDurationSec: spec.cookDurationSec,
      optionalSeasonings: ['pine_needles', 'yak_butter', 'coarse_rock_salt'],
    },
    nutritionAndBuffs: {
      caloriesKcal: spec.caloriesKcal,
      satietyRestore: spec.satietyRestore,
      hpRestore: spec.hpRestore,
      manaRestore: spec.manaRestore,
      durationMinutes: spec.durationMinutes,
      resistancesGranted: [...spec.resistancesGranted],
      wellFedBuffId: `buff_${spec.id}`,
      wellFedBuffNameZh: `${spec.name}寒关元气`,
    },
    defaultTastingLineZh: '丰腴油脂与寒松清香在舌尖化开，连指尖都被热腾腾的北境风味暖透了。',
  });
}

function buildDishVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;

  if (spec.dishMotif === 'smoked_char_platter') {
    // Strictly 1 material bucket (bucket 0 -> declaredDrawCalls === 1)
    const vol = new FrostpassVoxelGrid(18, 8, 12);
    // Split black-slate rectangular serving slab grounded at vy = 0..1
    vol.box(1, 0, 2, 16, 1, 9, C.slatePlatter, 0);
    // Pine-bough bed & whole smoked Arctic char fillet with orange-red flesh
    vol.box(3, 2, 3, 14, 2, 8, C.pineNeedleGreen, 0);
    vol.box(3, 3, 4, 13, 4, 7, C.smokedCharFlesh, 0);
    vol.box(3, 3, 4, 13, 3, 4, C.smokedCharSkin, 0);
    // Tail fin & coarse salt crystals
    vol.box(14, 3, 3, 15, 3, 8, C.smokedCharSkin, 0);
    vol.set(6, 5, 5, C.sandTableSnowPeak, 0);
    vol.set(10, 5, 6, C.sandTableSnowPeak, 0);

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

  // butter_pine_broth (iron-banded birchwood bowl + golden yak-butter broth + pine needles, 1 draw call)
  const vol = new FrostpassVoxelGrid(14, 11, 14);
  // Grounded birchwood foot & stepped octagonal bowl walls
  vol.box(4, 0, 4, 9, 1, 9, C.smokedLarch, 0);
  vol.box(3, 2, 3, 10, 7, 10, C.coldPine, 0);
  // Twin black-iron bands around exterior (kept in bucket 0 for 1-draw-call dish budget!)
  vol.box(3, 3, 3, 10, 3, 10, C.castIron, 0);
  vol.box(3, 6, 3, 10, 6, 10, C.castIron, 0);
  // Golden yak-butter broth surface & pine-needle garnish
  vol.box(4, 7, 4, 9, 7, 9, C.yakButterBroth, 0);
  vol.box(5, 8, 5, 6, 8, 6, C.brothCream, 0);
  vol.box(7, 8, 6, 8, 8, 8, C.pineNeedleGreen, 0);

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
    min: Object.freeze({ x: -0.22, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.22, y: 0.26, z: 0.18 }),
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
 * 11. Twelve-Beacon Patrol Territory Sand-Table (FactionTerritoryBase, prop)
 * ========================================================================== */

function createFactionSandTableInstance(spec) {
  return new FactionTerritoryBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    bannerColorHex: spec.bannerColorHex,
    capitalSettlementId: spec.capitalSettlementId,
    controlledSettlementIds: [...spec.controlledSettlementIds],
    territoryCenters: spec.territoryCenters.map((c) => ({ ...c })),
    initialStanding: spec.initialStanding,
    allies: [...spec.allies],
    rivals: [...spec.rivals],
    patrolRoutes: spec.patrolRoutes.map((r) => ({
      ...r,
      waypoints: r.waypoints.map((w) => ({ ...w })),
    })),
    rankRewards: spec.rankRewards.map((rw) => ({ ...rw })),
    philosophy: '以十二连环烽燧锁死霜脊险隘，风雪不息则巡戟不止。',
  });
}

function buildFactionSandTableVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;
  const vol = new FrostpassVoxelGrid(24, 18, 18);

  // Four iron-strapped larch table legs grounded at vy = 0 + lower map shelf
  for (const lx of [2, 20]) {
    for (const lz of [2, 14]) {
      vol.box(lx, 0, lz, lx + 1, 1, lz + 1, C.castIron, 1);
      vol.box(lx, 2, lz, lx + 1, 10, lz + 1, C.ironwoodDark, 0);
    }
  }
  vol.box(2, 4, 3, 21, 4, 14, C.smokedLarch, 0);

  // Raised iron-bound sand-table tray (vy = 10..12)
  vol.box(1, 10, 1, 22, 12, 16, C.smokedLarch, 0);
  vol.box(1, 11, 1, 22, 12, 1, C.castIron, 1);
  vol.box(1, 11, 16, 22, 12, 16, C.castIron, 1);

  // Miniature stepped Frostspine mountain ridge relief & pass corridor
  vol.box(2, 12, 2, 21, 12, 15, C.sandTableTerrain, 0);
  vol.box(3, 13, 4, 19, 14, 7, C.basaltMid, 0);
  vol.box(5, 15, 5, 9, 16, 6, C.sandTableSnowPeak, 0);
  vol.box(13, 15, 5, 17, 16, 6, C.sandTableSnowPeak, 0);
  // Pass gorge cut between peaks
  vol.box(10, 13, 3, 12, 14, 14, C.sandTableRoad, 0);

  // Miniature red-wax & brass patrol beacon pins along the ridge (bucket 1)
  for (const [bx, bz, by] of [[4, 5, 15], [7, 5, 17], [11, 9, 15], [15, 5, 17], [19, 6, 15], [11, 13, 15]]) {
    vol.set(bx, by, bz, C. crimsonCord, 1);
    vol.set(bx, by - 1, bz, C.brassRivet, 1);
  }

  return wrapVisualHandle(
    spec.id,
    'prop',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    PROP_SHARED_MATERIALS,
    { capitalSettlementId: spec.capitalSettlementId },
    ctx
  );
}

function createFactionPropEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.66, y: 0, z: -0.5 }),
    max: Object.freeze({ x: 0.66, y: 0.99, z: 0.5 }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_table`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'tactical_sandtable',
      bounds,
    }),
  ]);
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_plan_patrol`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_frostspine_patrol_sandtable',
      approachLocal: makeSocketTransform(`${spec.id}_app`, 'root', 0, 0, 0.92),
      contactLocal: makeSocketTransform(`${spec.id}_con`, 'hand.R', 0, 0.72, 0.35),
      exitLocal: makeSocketTransform(`${spec.id}_ext`, 'root', 0, 0, 1.05),
      actorAnchor: 'feet',
      approachRadius: 1.3,
      facingTolerance: 0.7,
      alignDuration: 0.25,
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
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'FactionTerritoryBase',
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
      category: 'prop',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 3200,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: PROP_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: spec.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe,
    createInstance() {
      return createFactionSandTableInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildFactionSandTableVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * 12. Frost-Crag Wendigo Brute (IsekaiMonsterEcologyArchetypeBase, creature)
 * ========================================================================== */

function createWendigoMonsterInstance(spec) {
  return new IsekaiMonsterEcologyArchetypeBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    rigCategory: spec.rigCategory,
    voxelSize: spec.voxelSizeMeters,
    primaryStratumIndex: spec.primaryStratumIndex,
    habitatStrata: [...spec.habitatStrata],
    dietCategory: spec.dietCategory,
    trophicTier: spec.trophicTier,
    circadianHabit: spec.circadianHabit,
    activeHoursRange: [...spec.activeHoursRange],
    magicStoneTier: spec.magicStoneTier,
    combatStats: {
      ...spec.combatStats,
      abilities: { ...spec.combatStats.abilities },
      actions: [...spec.combatStats.actions],
    },
    ecologicalWeaknesses: spec.ecologicalWeaknesses.map((w) => ({
      ...w,
      triggerTags: [...w.triggerTags],
    })),
    culinaryAnatomyParts: spec.culinaryAnatomyParts.map((p) => ({ ...p })),
  });
}

function buildWendigoMonsterVisual(spec, bounds, ctx = {}) {
  const C = FROSTPASS_COLORS;
  const vs = spec.voxelSizeMeters;
  const seed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const vol = new FrostpassVoxelGrid(22, 30, 18);

  // Heavy clawed feet grounded at vy = 0 & pillar-like frost-furred legs
  for (const lx of [6, 13]) {
    vol.box(lx, 0, 7, lx + 2, 1, 11, C.wendigoClaw, 1);
    vol.box(lx, 2, 7, lx + 2, 10, 10, C.wendigoShadowFur, 0);
  }
  // Pelvis & broad hunched brute torso
  vol.box(6, 10, 7, 15, 13, 10, C.wendigoShadowFur, 0);
  vol.box(5, 13, 6, 16, 21, 11, (vx, vy, vz) =>
    ((hashFrostpassCell(vx, vy, vz, seed) & 3) === 0 ? C.wendigoShadowFur : C.wendigoFrostHide), 0
  );
  // Jagged rime-ice carapace plates crusted over back & broad shoulders (bucket 1)
  vol.box(3, 18, 6, 6, 22, 11, C.wendigoCragIce, 1);
  vol.box(15, 18, 6, 18, 22, 11, C.wendigoCragIce, 1);
  vol.box(7, 16, 5, 14, 22, 6, C.wendigoCragIce, 1);
  vol.set(4, 23, 8, C.wendigoCragIce, 1);
  vol.set(17, 23, 8, C.wendigoCragIce, 1);

  // Long gorilla-like arms descending to black-ice rending claws
  vol.box(2, 8, 7, 4, 19, 10, C.wendigoFrostHide, 0);
  vol.box(17, 8, 7, 19, 19, 10, C.wendigoFrostHide, 0);
  vol.box(2, 6, 8, 4, 7, 11, C.wendigoClaw, 1);
  vol.box(17, 6, 8, 19, 7, 11, C.wendigoClaw, 1);

  // Hunched skull, glowing frost eyes, fanged jaw, and swept bone-and-rime horns
  vol.box(8, 21, 9, 13, 25, 13, C.wendigoFrostHide, 0);
  vol.box(9, 20, 12, 12, 21, 14, C.wendigoBoneHorn, 0);
  vol.set(9, 23, 13, C.wendigoCragIce, 1);
  vol.set(12, 23, 13, C.wendigoCragIce, 1);
  // Swept horns
  vol.box(6, 24, 10, 7, 27, 11, C.wendigoBoneHorn, 0);
  vol.box(14, 24, 10, 15, 27, 11, C.wendigoBoneHorn, 0);
  vol.set(6, 28, 12, C.wendigoCragIce, 1);
  vol.set(15, 28, 12, C.wendigoCragIce, 1);

  return wrapVisualHandle(
    spec.id,
    'creature',
    vol,
    vs,
    { x: round3(-(vol.sx * vs) * 0.5), y: 0, z: round3(-(vol.sz * vs) * 0.5) },
    bounds,
    CREATURE_SHARED_MATERIALS,
    { ac: spec.combatStats.ac, magicStoneTier: spec.magicStoneTier },
    ctx
  );
}

function createWendigoMonsterEntry(spec) {
  const vs = spec.voxelSizeMeters;
  const bounds = Object.freeze({
    min: Object.freeze({ x: round3(-11 * vs), y: 0, z: round3(-9 * vs) }),
    max: Object.freeze({ x: round3(11 * vs), y: round3(30 * vs), z: round3(9 * vs) }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_hitbox`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'monster_combat_hitbox',
      bounds,
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 128);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'creature',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 160,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 8000,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 4,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: CREATURE_SHARED_MATERIALS,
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
        makeSocketTransform(`${spec.id}_chest_core`, 'chest', 0, 1.45, 0.12),
        makeSocketTransform(`${spec.id}_claw_r`, 'hand.R', -0.68, 0.58, 0.16),
        makeSocketTransform(`${spec.id}_claw_l`, 'hand.L', 0.68, 0.58, 0.16),
      ]),
      colliders,
      plainNamingVerified: true,
      animateStates: spec.animateStates,
    }),
    createInstance() {
      return createWendigoMonsterInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildWendigoMonsterVisual(spec, bounds, ctx);
    },
  });
}

/* ============================================================================
 * Pack Assembly & 6-Class Polymorphic WorldContentRegistry Dispatch
 * ========================================================================== */

const REGISTRY_DISPATCH_BY_BASE = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  FactionTerritoryBase: 'registerFaction',
  IsekaiMonsterEcologyArchetypeBase: 'registerIsekaiMonsterEcology',
});

function buildAllFrostpassEntries() {
  return Object.freeze([
    ...FROSTPASS_BUILDING_SPECS.map((spec, idx) => createBuildingEntry(spec, idx)),
    ...FROSTPASS_FURNISHING_SPECS.map((spec) => createFurnishingEntry(spec)),
    ...FROSTPASS_GARMENT_SPECS.map((spec) => createGarmentEntry(spec)),
    ...FROSTPASS_WEAPON_INSTRUMENT_SPECS.map((spec) => createWeaponOrInstrumentEntry(spec)),
    ...FROSTPASS_DISH_SPECS.map((spec) => createDishEntry(spec)),
    createFactionPropEntry(FROSTPASS_FACTION_PROP_SPEC),
    createWendigoMonsterEntry(FROSTPASS_MONSTER_SPEC),
  ]);
}

const FROSTPASS_ENTRIES = buildAllFrostpassEntries();

export const pack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: Object.freeze([FROSTPASS_POLITY_ID]),
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: FROSTPASS_ENTRIES,
  async load(scope) {
    const instances = FROSTPASS_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: FROSTPASS_ENTRIES,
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
    for (const entry of FROSTPASS_ENTRIES) {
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
