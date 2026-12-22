/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/index.js
 * Track C Subagent C4-04 Cultural Expansion Asset Pack (V2 Sculpted Resculpt):
 * `pack_c4_culture_ironthorn_frostpass_garrison`
 * (Ironthorn Frostpass Garrison, Geothermal Bath Barracks & Twelve-Beacon Patrol)
 *
 * 12 Multi-Category V2 Sculpted Cultural Micro-Voxel Assets across 6 Polymorphic Base Classes:
 *   1-2. Buildings (ArchitecturalMassingAndDecayBase, 0.10m, bounds.min.y = -2.5, door >= 1.66m, 0 floating voxels)
 *   3-4. Furnishings (PlaceableInteriorFurnishingBase, 1x1 potbelly coal stove + 2x1 halberd/shield armory stand)
 *   5-6. Garments (IsekaiRelicAndGuildArtifactBase, shellLayer 3 bearskin ushanka + shellLayer 4 marchwarden fur cloak)
 *   7-8. Weapon & Wardrum (IsekaiRelicAndGuildArtifactBase, spiked pavise w/ ice-pick + rawhide march wardrum)
 *   9-10. Dishes & Tableware (MonsterCulinaryIngredientAndDishBase, 1 draw call smoked arctic char + butter pine broth)
 *   11. Patrol Territory Sand-Table (FactionTerritoryBase, category: 'prop')
 *   12. Frost-Crag Wendigo Brute (IsekaiMonsterEcologyArchetypeBase, category: 'creature', AC 16, fire weakness & harvestable parts)
 */

import {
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
import { MASTER, upgradeFrostpassEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c4_it_bld_timber_hotspring_bath_barracks.js';
import * as _p2Mod1 from './cul_p2_smoked_arctic_char_slate_platter.js';
import * as _p2Mod2 from './at4_p2_c4_it_furn_halberd_shield_armory_stand.js';
import * as _p3Mod0 from './p3a_furn_castiron_potbelly_coal_stove.js';
import * as _p3Mod1 from './p3w_inst_rawskin_march_wardrum.js';
import * as _p3Mod2 from './p3f_rimehide_crag_wendigo_brute.js';
import * as _p3Mod3 from './p3w_wep_spiked_ironwood_pavise_shield.js';
import * as _p3s2Mod0 from './p3b_c4_it_bld_frostpass_portcullis_tollgate.js';
import * as _p45Mod0 from './p5d_pine_needle_butter_hot_broth.js';
import * as _p6aMod0 from './p6a_c4_it_faction_frostspine_beacon_patrol.js';

const PACK_ID = 'pack_c4_culture_ironthorn_frostpass_garrison';
const PACK_DOMAIN = 'cultures';
const BUILDING_VOXEL_M = 0.125;
const BUILDING_PLINTH_TOP_VY = 19; // vy = 0..24 (25 layers * 0.10m = 2.50m submerged plinth -> bounds.min.y === -2.5m)
const WALL_COLLIDER_THICK_M = 0.44;

const BUILDING_SHARED_MATERIALS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

const FURNISHING_SHARED_MATERIALS = Object.freeze([
  'voxel_castiron_timber_matte_shared',
  'voxel_ember_hardware_glow_shared',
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
  const remainingFloating = sweepFrostpassFloatingVoxels6BFS(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const meshData = greedyMeshFrostpassGrid(vol, {
    voxelSizeMeters,
    origin,
    materialKeys,
    lodLevel,
  });

  let disposed = false;
  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters,
    solidVoxelCount,
    prunedFloatingVoxels,
    floatingVoxelCount: remainingFloating,
    zeroFloatingVoxelsVerified: remainingFloating === 0,
    hasBakedAO: true,
    craftTier: 'v2_sculpted',
  };

  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    category,
    domain: PACK_DOMAIN,
    polityId: FROSTPASS_POLITY_ID,
    ...extraMeta,
    position: { x: 0, y: 0, z: 0 },
    bounds: meshData.bounds || bounds,
    buffers: meshData.buffers,
    children: meshData.children,
    stats: meshData.stats,
    voxelStats,
    mesh: meshData,
    sharedMaterialKeys: [...materialKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      voxelStats,
      stats: meshData.stats,
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
      this.buffers.length = 0;
      this.children.length = 0;
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: object3D.bounds,
    stats: meshData.stats,
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  };

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${assetId}_${Math.random().toString(36).slice(2, 7)}`,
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

function buildFrostpassBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const prosperityState = typeof ctx.prosperityState === 'string'
    ? ctx.prosperityState
    : (spec.defaultConditionGrade === 'prosperous_dressed_stone' ? 'prosperous' : 'weathered');
  const isRuined = prosperityState === 'ruined';

  const inst = createFrostpassBuildingInstance(spec);
  const polity = createFrostpassPolityInstance(spec.useColdPineWalls);
  const palette = polity.resolveMaterialPalette(prosperityState);
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolveBuildingEntrance(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 0.85;
  const originX = bbox.minX - padM;
  const originY = -spec.foundationDepthM; // -2.50m exact
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const spanYM = spec.foundationDepthM + bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.46 + 1.8;

  const sx = Math.max(48, Math.ceil(spanXM / BUILDING_VOXEL_M) + 2);
  const sy = Math.max(64, Math.ceil(spanYM / BUILDING_VOXEL_M) + 2);
  const sz = Math.max(48, Math.ceil(spanZM / BUILDING_VOXEL_M) + 2);

  const vol = new FrostpassVoxelGrid(sx, sy, sz, BUILDING_VOXEL_M, BUILDING_SHARED_MATERIALS);
  const toVx = (xm) => Math.max(4, Math.min(sx - 5, Math.round((xm - originX) / BUILDING_VOXEL_M)));
  const toVz = (zm) => Math.max(4, Math.min(sz - 5, Math.round((zm - originZ) / BUILDING_VOXEL_M)));
  const toVy = (ym) => Math.max(BUILDING_PLINTH_TOP_VY + 4, Math.min(sy - 12, BUILDING_PLINTH_TOP_VY + 1 + Math.round(ym / BUILDING_VOXEL_M)));

  let mainBounds = null;

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 14, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 14, toVz(sv.localMaxZ));
    const wallTopVy = Math.max(BUILDING_PLINTH_TOP_VY + 26, toVy(sv.wallTopLocalY));
    const ridgeAlongZ = sv.ridgeAxis === 'z';
    if (i === 0) mainBounds = { x0, x1, z0, z1, wallTopVy };

    // 1. Stepped submerged basalt foundation plinth (vy = 0..24 -> y = -2.50m .. 0.00m, zero random noise!)
    vol.box(x0 - 2, 0, z0 - 2, x1 + 2, 13, z1 + 2, palette.foundationStone, 0);
    vol.box(x0 - 1, 14, z0 - 1, x1 + 1, BUILDING_PLINTH_TOP_VY - 1, z1 + 1, palette.foundationTrim, 0);
    vol.box(x0 - 1, BUILDING_PLINTH_TOP_VY, z0 - 1, x1 + 1, BUILDING_PLINTH_TOP_VY, z1 + 1, palette.cobblePrimary, 0);

    if (sv.role === 'entry_porch_veranda') {
      if (spec.buildingMotif === 'hotspring_bath_basin') {
        // Steaming outdoor basalt-curbed geothermal mineral bath basin + pine duckboard step & towel rack
        vol.box(x0, BUILDING_PLINTH_TOP_VY + 1, z0, x1, BUILDING_PLINTH_TOP_VY + 6, z1, FROSTPASS_COLORS.blackBasalt, 0);
        if (x1 - x0 >= 6 && z1 - z0 >= 6) {
          vol.box(
            x0 + 2,
            BUILDING_PLINTH_TOP_VY + 2,
            z0 + 2,
            x1 - 2,
            BUILDING_PLINTH_TOP_VY + 5,
            z1 - 2,
            isRuined ? FROSTPASS_COLORS.basaltMid : FROSTPASS_COLORS.hotspringTeal,
            isRuined ? 0 : 2
          );
          if (!isRuined) {
            vol.box(x0 + 4, BUILDING_PLINTH_TOP_VY + 5, z0 + 4, x1 - 4, BUILDING_PLINTH_TOP_VY + 5, z1 - 4, FROSTPASS_COLORS.hotspringMineral, 2);
          }
        }
        // Wooden bathside towel rack micro-prop
        vol.box(x0 + 1, BUILDING_PLINTH_TOP_VY + 7, z0 + 1, x0 + 1, BUILDING_PLINTH_TOP_VY + 15, z0 + 1, FROSTPASS_COLORS.smokedLarch, 1);
        vol.box(x0 + 1, BUILDING_PLINTH_TOP_VY + 7, z0 + 7, x0 + 1, BUILDING_PLINTH_TOP_VY + 15, z0 + 7, FROSTPASS_COLORS.smokedLarch, 1);
        vol.box(x0 + 1, BUILDING_PLINTH_TOP_VY + 14, z0 + 1, x0 + 1, BUILDING_PLINTH_TOP_VY + 14, z0 + 7, FROSTPASS_COLORS.coldPine, 1);
      } else {
        // Guarded covered tollgate inspection porch
        for (const px of [x0, x1]) {
          for (const pz of [z0, z1]) {
            vol.box(px, BUILDING_PLINTH_TOP_VY + 1, pz, px + 1, BUILDING_PLINTH_TOP_VY + 24, pz + 1, palette.timberFrame, 1);
          }
        }
        vol.box(x0 - 1, BUILDING_PLINTH_TOP_VY + 25, z0 - 1, x1 + 1, BUILDING_PLINTH_TOP_VY + 26, z1 + 1, palette.timberPlank, 1);
      }
      continue;
    }

    // 2. Clean multi-plane dressed basalt / cold-pine walls (solid structural massing eliminates invisible inner wall quads!)
    vol.box(x0, BUILDING_PLINTH_TOP_VY + 1, z0, x1, wallTopVy, z1, palette.wallPrimary, 0);

    // Architectural corner quoins, mid-wall timber stringcourses & eaves cornice
    for (const [qx, qz] of [[x0, z0], [x1 - 2, z0], [x0, z1 - 2], [x1 - 2, z1 - 2]]) {
      vol.box(qx, BUILDING_PLINTH_TOP_VY + 1, qz, qx + 2, wallTopVy, qz + 2, palette.wallQuoin, 0);
    }
    vol.box(x0 - 1, BUILDING_PLINTH_TOP_VY + 14, z0 - 1, x1 + 1, BUILDING_PLINTH_TOP_VY + 15, z1 + 1, palette.timberFrame, 1);
    vol.box(x0 - 1, wallTopVy - 1, z0 - 1, x1 + 1, wallTopVy, z1 + 1, palette.timberFrame, 1);

    if (spec.stories > 1 && wallTopVy >= BUILDING_PLINTH_TOP_VY + 36) {
      vol.box(x0 + 2, BUILDING_PLINTH_TOP_VY + 28, z0 + 2, x1 - 2, BUILDING_PLINTH_TOP_VY + 29, z1 - 2, palette.timberPlank, 1);
      vol.box(x0 - 1, BUILDING_PLINTH_TOP_VY + 28, z0 - 1, x1 + 1, BUILDING_PLINTH_TOP_VY + 30, z1 + 1, palette.timberFrame, 1);
    }

    // 3. True 2-voxel recessed mullioned garrison windows across outer facades
    const glassHex = isRuined ? palette.charredTimber : palette.windowGlow;
    const glassMat = isRuined ? 0 : 2;
    const midX = Math.round((x0 + x1) * 0.5);
    const midZ = Math.round((z0 + z1) * 0.5);
    const winY1 = BUILDING_PLINTH_TOP_VY + 10;
    const winY2 = BUILDING_PLINTH_TOP_VY + 34;

    const isFrontOuter = z1 >= toVz(bbox.maxZ) - 4;
    const isRearOuter = z0 <= toVz(bbox.minZ) + 4;
    const isWestOuter = x0 <= toVx(bbox.minX) + 4;
    const isEastOuter = x1 >= toVx(bbox.maxX) - 4;

    if (x1 - x0 >= 26) {
      for (const wx of [x0 + 8, x1 - 8]) {
        if (isFrontOuter) {
          vol.sculptRecessedWindow({
            axis: 'z',
            sign: 1,
            wallCoord: z1,
            uCenter: wx,
            yBottom: winY1,
            width: 5,
            height: 7,
            frameColor: palette.timberFrame,
            glassColor: glassHex,
            shutterColor: palette.timberPlank,
            frameMatIndex: 1,
            glassMatIndex: glassMat,
          });
          if (spec.stories > 1 && wallTopVy >= winY2 + 8) {
            vol.sculptRecessedWindow({
              axis: 'z',
              sign: 1,
              wallCoord: z1,
              uCenter: wx,
              yBottom: winY2,
              width: 5,
              height: 6,
              frameColor: palette.timberFrame,
              glassColor: glassHex,
              shutterColor: palette.timberPlank,
              frameMatIndex: 1,
              glassMatIndex: glassMat,
            });
          }
        }
        if (isRearOuter) {
          vol.sculptRecessedWindow({
            axis: 'z',
            sign: -1,
            wallCoord: z0,
            uCenter: wx,
            yBottom: winY1,
            width: 5,
            height: 7,
            frameColor: palette.timberFrame,
            glassColor: glassHex,
            shutterColor: palette.timberPlank,
            frameMatIndex: 1,
            glassMatIndex: glassMat,
          });
        }
      }
    }
    if (z1 - z0 >= 20) {
      if (isWestOuter) {
        vol.sculptRecessedWindow({
          axis: 'x',
          sign: -1,
          wallCoord: x0,
          uCenter: midZ,
          yBottom: winY1,
          width: 5,
          height: 7,
          frameColor: palette.timberFrame,
          glassColor: glassHex,
          shutterColor: palette.timberPlank,
          frameMatIndex: 1,
          glassMatIndex: glassMat,
        });
      }
      if (isEastOuter) {
        vol.sculptRecessedWindow({
          axis: 'x',
          sign: 1,
          wallCoord: x1,
          uCenter: midZ,
          yBottom: winY1,
          width: 5,
          height: 7,
          frameColor: palette.timberFrame,
          glassColor: glassHex,
          shutterColor: palette.timberPlank,
          frameMatIndex: 1,
          glassMatIndex: glassMat,
        });
      }
    }

    // 4. Full-height overhanging pitched gable roof (`sculptPitchedGableRoof`) + stone chimney stack
    vol.sculptPitchedGableRoof({
      x0,
      x1,
      yBase: wallTopVy + 1,
      z0,
      z1,
      overhang: 2,
      pitchSlope: 0.56,
      ridgeAlongZ,
      shinglePrimary: palette.roofPrimary,
      shingleSecondary: palette.roofPrimary,
      trimColor: palette.timberFrame,
      gableFillColor: palette.wallSecondary,
      roofMatIndex: 0,
      wallMatIndex: 0,
      trimMatIndex: 1,
    });

    if (i === 0) {
      const chX = Math.min(x1 - 5, midX + 10);
      const chZ = z0 + 3;
      const chTop = Math.min(sy - 3, wallTopVy + 18);
      vol.box(chX, BUILDING_PLINTH_TOP_VY + 1, chZ, chX + 3, chTop, chZ + 3, FROSTPASS_COLORS.blackBasalt, 0);
      vol.box(chX - 1, chTop, chZ - 1, chX + 4, chTop + 1, chZ + 4, FROSTPASS_COLORS.castIron, 1);
    }
  }

  // 5. Carve unobstructed front doorway (>= 1.66m clear width, >= 2.40m clear height) + porch signboard micro-prop
  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(8, Math.ceil((spec.doorClearWidthM * 0.5) / BUILDING_VOXEL_M));
  const clearHeightVx = Math.max(24, Math.ceil(spec.doorClearHeightM / BUILDING_VOXEL_M));
  const doorTopVy = BUILDING_PLINTH_TOP_VY + clearHeightVx;

  vol.clearBox(
    doorCenterVx - halfClearVx,
    BUILDING_PLINTH_TOP_VY + 1,
    doorFrontVz - 5,
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 3)
  );
  // Heavy stone architrave jambs & lintel framing the portal
  vol.box(doorCenterVx - halfClearVx - 2, BUILDING_PLINTH_TOP_VY + 1, doorFrontVz - 1, doorCenterVx - halfClearVx - 1, doorTopVy + 3, doorFrontVz + 1, palette.wallQuoin, 0);
  vol.box(doorCenterVx + halfClearVx + 1, BUILDING_PLINTH_TOP_VY + 1, doorFrontVz - 1, doorCenterVx + halfClearVx + 2, doorTopVy + 3, doorFrontVz + 1, palette.wallQuoin, 0);
  vol.box(doorCenterVx - halfClearVx - 2, doorTopVy + 1, doorFrontVz - 1, doorCenterVx + halfClearVx + 2, doorTopVy + 3, doorFrontVz + 1, palette.wallQuoin, 0);

  // Porch iron-framed garrison signboard & wall lantern micro-props anchored 6-connected to left jamb
  const signPostX = Math.max(3, doorCenterVx - halfClearVx - 3);
  if (doorFrontVz + 3 < sz) {
    vol.box(signPostX - 3, BUILDING_PLINTH_TOP_VY + 16, doorFrontVz, signPostX, BUILDING_PLINTH_TOP_VY + 17, doorFrontVz + 2, FROSTPASS_COLORS.castIron, 1);
    vol.box(signPostX - 3, BUILDING_PLINTH_TOP_VY + 11, doorFrontVz + 2, signPostX - 1, BUILDING_PLINTH_TOP_VY + 15, doorFrontVz + 2, FROSTPASS_COLORS.coldPine, 1);
    if (!isRuined) {
      const lampX = Math.min(sx - 4, doorCenterVx + halfClearVx + 3);
      vol.box(lampX, BUILDING_PLINTH_TOP_VY + 18, doorFrontVz, lampX + 1, BUILDING_PLINTH_TOP_VY + 19, doorFrontVz + 2, FROSTPASS_COLORS.castIron, 1);
      vol.box(lampX, BUILDING_PLINTH_TOP_VY + 15, doorFrontVz + 2, lampX + 1, BUILDING_PLINTH_TOP_VY + 17, doorFrontVz + 2, FROSTPASS_COLORS.coalEmberBright, 2);
    }
  }

  // Raised spiked black-iron portcullis grate above clear doorway threshold on tollgate
  if (spec.buildingMotif === 'portcullis_tollgate') {
    vol.box(
      doorCenterVx - halfClearVx,
      doorTopVy + 4,
      doorFrontVz,
      doorCenterVx + halfClearVx,
      doorTopVy + 10,
      doorFrontVz,
      FROSTPASS_COLORS.castIron,
      1
    );
    for (let vx = doorCenterVx - halfClearVx + 1; vx <= doorCenterVx + halfClearVx - 1; vx += 3) {
      vol.box(vx, doorTopVy + 2, doorFrontVz, vx, doorTopVy + 3, doorFrontVz, FROSTPASS_COLORS.iceSteelEdge, 1);
    }
  }

  // Controlled upper-corner breach & grounded rubble for 'ruined' prosperity state
  if (isRuined && mainBounds) {
    const bx = (variantSeed & 1) === 0 ? mainBounds.x0 : mainBounds.x1 - 10;
    vol.clearBox(bx, mainBounds.wallTopVy - 8, mainBounds.z0, bx + 10, sy - 1, mainBounds.z0 + 10);
    vol.box(bx + 1, BUILDING_PLINTH_TOP_VY + 1, mainBounds.z0 + 1, bx + 6, BUILDING_PLINTH_TOP_VY + 4, mainBounds.z0 + 5, palette.rubbleStone, 0);
  }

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
    const vol = new FrostpassVoxelGrid(18, 40, 18, vs, FURNISHING_SHARED_MATERIALS);
    vol.box(2, 0, 2, 15, 1, 15, C.blackBasalt, 0);
    vol.box(3, 1, 3, 14, 2, 14, C.basaltMid, 0);
    for (const lx of [5, 11]) {
      for (const lz of [5, 11]) {
        vol.box(lx, 2, lz, lx + 1, 9, lz + 1, C.castIron, 0);
      }
    }
    vol.ellipsoid(8.5, 11, 8.5, 5.0, 5.6, 5.0, C.castIron, 0);
    vol.box(4, 10, 4, 13, 11, 13, C.forgedSteel, 0);
    vol.box(6, 6, 13, 11, 8, 14, C.castIron, 0);
    vol.set(8, 7, 15, C.brassRivet, 1);
    vol.box(6, 9, 13, 11, 13, 14, C.coalEmberBright, 1);
    vol.box(8, 9, 14, 9, 13, 14, C.castIron, 0);

    vol.box(4, 16, 4, 13, 17, 13, C.forgedSteel, 0);
    vol.box(5, 18, 9, 8, 21, 12, C.brassRivet, 1);
    vol.box(6, 21, 10, 7, 22, 11, C.castIron, 0);
    vol.set(4, 19, 10, C.brassRivet, 1);
    vol.box(8, 17, 5, 10, 39, 7, C.castIron, 0);
    vol.box(7, 27, 4, 11, 28, 8, C.forgedSteel, 0);
    vol.set(12, 27, 6, C.brassRivet, 1);
    vol.box(7, 37, 4, 11, 38, 8, C.forgedSteel, 0);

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

  // halberd_shield_stand (2x1 armory rack with mortised drawers, 3 tapered-blade halberds & 2 bossed shields)
  const vol = new FrostpassVoxelGrid(34, 36, 16, vs, FURNISHING_SHARED_MATERIALS);
  vol.box(3, 0, 3, 30, 2, 12, C.smokedLarch, 0);
  vol.box(5, 2, 4, 28, 6, 11, C.ironwoodDark, 0);
  vol.box(8, 3, 12, 15, 5, 12, C.coldPine, 0);
  vol.box(18, 3, 12, 25, 5, 12, C.coldPine, 0);
  vol.set(11, 4, 13, C.brassRivet, 1);
  vol.set(21, 4, 13, C.brassRivet, 1);

  for (const px of [4, 28]) {
    vol.box(px, 2, 6, px + 1, 26, 9, C.ironwoodDark, 0);
    vol.box(px, 2, 10, px + 1, 11, 11, C.smokedLarch, 0);
    vol.box(px, 24, 5, px + 1, 26, 10, C.castIron, 1);
  }
  vol.box(4, 14, 6, 29, 16, 9, C.coldPine, 0);
  vol.box(4, 23, 6, 29, 25, 8, C.castIron, 1);

  for (const hx of [9, 16, 23]) {
    vol.box(hx, 6, 7, hx, 28, 7, C.coldPine, 0);
    vol.sculptTaperedBlade({
      cx: hx,
      cz: 7,
      yStart: 28,
      yTip: 34,
      baseHalfW: 1,
      edgeColor: C.iceSteelEdge,
      coreColor: C.forgedSteel,
      fullerColor: C.castIron,
      matIndex: 1,
    });
    vol.box(hx + 1, 26, 7, hx + 3, 30, 7, C.forgedSteel, 1);
  }

  for (const scx of [8, 19]) {
    vol.box(scx, 8, 10, scx + 6, 14, 10, C.coldPine, 0);
    vol.box(scx + 1, 7, 10, scx + 5, 15, 10, C.castIron, 1);
    vol.box(scx + 2, 10, 11, scx + 4, 12, 11, C.brassRivet, 1);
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

  if (spec.garmentMotif === 'bearskin_ushanka_helm') {
    const vol = new FrostpassVoxelGrid(20, 20, 20, vs, GARMENT_SHARED_MATERIALS);
    // Rounded bearskin earflaps with chin-strap tabs grounded at vy = 0..12 + rear neck curtain
    vol.box(2, 0, 6, 4, 12, 13, C.frostBearFurDark, 0);
    vol.box(15, 0, 6, 17, 12, 13, C.frostBearFurDark, 0);
    vol.box(3, 2, 7, 5, 11, 12, C.frostBearFurTip, 0);
    vol.box(14, 2, 7, 16, 11, 12, C.frostBearFurTip, 0);
    vol.box(4, 3, 3, 15, 12, 5, C.frostBearFurDark, 0);

    // Thick upturned bearskin brow visor & hollow head cavity
    vol.ellipsoid(9.5, 11, 9.5, 7.2, 4.2, 7.2, C.frostBearFurDark, 0);
    vol.box(5, 9, 15, 14, 14, 17, C.frostBearFurTip, 0);
    vol.clearBox(5, 0, 6, 14, 12, 14);

    // Riveted black-iron skullcap dome, medial steel crest & brass Ironthorn badge (bucket 1)
    vol.ellipsoid(9.5, 14.5, 9.5, 6.0, 4.2, 6.0, C.castIron, 1);
    vol.box(9, 14, 4, 10, 19, 15, C.forgedSteel, 1);
    vol.box(8, 12, 17, 11, 14, 17, C.brassRivet, 1);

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

  // marchwarden_fur_cloak (shellLayer 4 heavy wolf-and-bearskin mantled cloak with 1-voxel swept membrane wings)
  const vol = new FrostpassVoxelGrid(22, 34, 14, vs, GARMENT_SHARED_MATERIALS);
  for (let vx = 4; vx <= 17; vx += 1) {
    const yStart = (vx % 3 === 0) ? 1 : 0;
    const pleatZ = ((vx >> 2) & 1) === 0 ? 3 : 4;
    vol.box(vx, yStart, pleatZ, vx, 25, pleatZ + 1, C.marchwardenWool, 0);
  }
  vol.sculptThinMembrane(
    { x: 4, y: 26, z: 4 },
    { x: 2, y: 25, z: 9 },
    { x: 3, y: 4, z: 7 },
    { color: C.marchwardenWool, edgeColor: C.marchwardenWool, matIndex: 0, steps: 12 }
  );
  vol.sculptThinMembrane(
    { x: 17, y: 26, z: 4 },
    { x: 19, y: 25, z: 9 },
    { x: 18, y: 4, z: 7 },
    { color: C.marchwardenWool, edgeColor: C.marchwardenWool, matIndex: 0, steps: 12 }
  );
  vol.ellipsoid(10.5, 28, 5.5, 8.2, 3.8, 3.8, C.marchwardenFurMid, 0);
  vol.ellipsoid(10.5, 29.8, 5.5, 6.8, 2.8, 3.2, C.marchwardenFurLight, 0);
  vol.clearBox(7, 26, 6, 14, 33, 12);
  vol.box(5, 26, 9, 16, 27, 10, C.castIron, 1);
  vol.box(5, 26, 10, 7, 28, 11, C.brassRivet, 1);
  vol.box(14, 26, 10, 16, 28, 11, C.brassRivet, 1);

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
    const vol = new FrostpassVoxelGrid(28, 52, 16, vs, WEAPON_SHARED_MATERIALS);
    // Three tapered ground-planting steel earth spikes at vy = 0..3
    for (const sx of [7, 13, 19]) {
      vol.box(sx, 0, 8, sx + 1, 3, 9, C.iceSteelEdge, 1);
    }
    // Curved stepped ironwood pavise plank body (center projects forward +Z for anti-ballistic ridge!)
    vol.box(4, 3, 7, 23, 46, 8, C.ironwoodDark, 0);
    vol.box(8, 3, 8, 19, 48, 9, C.smokedLarch, 0);
    // Central forged-iron spine boss, Ironthorn chevron & riveted perimeter iron binding
    vol.box(12, 3, 9, 15, 48, 10, C.castIron, 1);
    vol.box(13, 22, 10, 14, 28, 11, C.forgedSteel, 1);
    vol.box(4, 3, 8, 23, 5, 9, C.castIron, 1);
    vol.box(4, 45, 8, 23, 47, 9, C.castIron, 1);
    vol.box(4, 3, 8, 5, 47, 9, C.castIron, 1);
    vol.box(22, 3, 8, 23, 47, 9, C.castIron, 1);
    for (const ry of [12, 24, 36]) {
      vol.set(5, ry, 10, C.brassRivet, 1);
      vol.set(22, ry, 10, C.brassRivet, 1);
    }
    // Armored viewing vision slit near upper crest
    vol.clearBox(9, 39, 7, 18, 40, 10);

    // Strapped companion ice-pick warhammer mounted on rear face (-Z) with tapered steel spike
    vol.box(16, 12, 5, 17, 36, 6, C.coldPine, 0);
    vol.box(15, 22, 5, 18, 24, 7, C.castIron, 1);
    vol.box(12, 34, 5, 21, 36, 6, C.forgedSteel, 1);
    vol.sculptTaperedBlade({
      cx: 16,
      cz: 5,
      yStart: 36,
      yTip: 42,
      baseHalfW: 1,
      edgeColor: C.iceSteelEdge,
      coreColor: C.forgedSteel,
      fullerColor: C.castIron,
      matIndex: 1,
    });
    vol.box(10, 33, 5, 12, 35, 6, C.iceSteelEdge, 1);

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

  // rawskin_march_wardrum (stepped octagonal larch stave drum + iron hoops + crimson cords + twin mallet sticks)
  const vol = new FrostpassVoxelGrid(18, 20, 18, vs, WEAPON_SHARED_MATERIALS);
  vol.box(5, 0, 5, 12, 1, 12, C.castIron, 1);
  vol.box(4, 1, 5, 13, 2, 12, C.rawhideRim, 0);
  vol.box(3, 2, 3, 14, 15, 14, C.smokedLarch, 0);
  vol.box(2, 5, 5, 15, 12, 12, C.smokedLarch, 0);
  vol.box(5, 5, 2, 12, 12, 15, C.smokedLarch, 0);
  for (const [cx, cz] of [[3, 3], [3, 14], [14, 3], [14, 14]]) {
    vol.clearBox(cx, 1, cz, cx, 16, cz);
  }
  for (const cx of [6, 11]) {
    vol.box(cx, 3, 2, cx, 14, 2, C.crimsonCord, 0);
    vol.box(cx, 3, 15, cx, 14, 15, C.crimsonCord, 0);
    vol.box(2, 3, cx, 2, 14, cx, C.crimsonCord, 0);
    vol.box(15, 3, cx, 15, 14, cx, C.crimsonCord, 0);
  }
  vol.box(3, 15, 4, 14, 16, 13, C.castIron, 1);
  vol.box(4, 15, 3, 13, 16, 14, C.castIron, 1);
  vol.box(4, 16, 4, 13, 16, 13, C.rawhideDrumhead, 0);
  vol.set(3, 15, 8, C.brassRivet, 1);
  vol.set(14, 15, 8, C.brassRivet, 1);
  vol.box(4, 17, 7, 13, 17, 7, C.coldPine, 0);
  vol.box(13, 17, 6, 14, 18, 8, C.rawhideRim, 0);
  vol.box(8, 17, 4, 8, 17, 13, C.coldPine, 0);
  vol.box(7, 17, 13, 9, 18, 14, C.rawhideRim, 0);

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
    const vol = new FrostpassVoxelGrid(26, 12, 18, vs, CULINARY_SHARED_MATERIALS);
    // Split black-slate rectangular serving slab with bevelled rim grounded at vy = 0..2
    vol.box(2, 0, 3, 23, 1, 14, C.slatePlatter, 0);
    vol.box(1, 1, 2, 24, 2, 15, C.blackBasalt, 0);
    // Aromatic cold-pine bough bed
    vol.box(4, 3, 4, 20, 3, 13, C.pineNeedleGreen, 0);

    // Sculpted whole smoked Arctic char fillet with plump orange-red flesh, dark smoked skin & forked tail fin
    vol.sculptTaperedSpine(
      [
        { x: 5, y: 5, z: 8.5, rx: 1.4, ry: 1.3, rz: 1.5 },
        { x: 11, y: 5.2, z: 8.5, rx: 2.6, ry: 2.0, rz: 3.0 },
        { x: 17, y: 5, z: 8.5, rx: 1.8, ry: 1.5, rz: 2.1 },
      ],
      { color: C.smokedCharFlesh, matIndex: 0, stepsPerSeg: 6 }
    );
    vol.box(6, 4, 5, 17, 5, 6, C.smokedCharSkin, 0);
    // 1-voxel thin forked tail fin & small slate salt-pinch ramekin
    vol.sculptThinMembrane(
      { x: 18, y: 5, z: 8 },
      { x: 22, y: 6, z: 5 },
      { x: 22, y: 4, z: 12 },
      { color: C.smokedCharSkin, edgeColor: C.smokedCharSkin, matIndex: 0, steps: 10 }
    );
    vol.box(19, 3, 11, 22, 5, 13, C.basaltMid, 0);
    vol.box(20, 5, 12, 21, 6, 12, C.sandTableSnowPeak, 0);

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

  // butter_pine_broth (turned iron-banded birchwood bowl + golden yak-butter broth + pine needles & ladle, 1 draw call)
  const vol = new FrostpassVoxelGrid(16, 13, 16, vs, CULINARY_SHARED_MATERIALS);
  vol.ellipsoid(7.5, 0.8, 7.5, 3.8, 1.0, 3.8, C.smokedLarch, 0);
  vol.ellipsoid(7.5, 5.0, 7.5, 5.8, 4.2, 5.8, C.coldPine, 0);
  vol.ellipsoid(7.5, 3.8, 7.5, 6.0, 0.7, 6.0, C.castIron, 0);
  vol.ellipsoid(7.5, 6.8, 7.5, 6.1, 0.7, 6.1, C.castIron, 0);
  vol.clearBox(0, 8, 0, 15, 12, 15);
  vol.ellipsoid(7.5, 7.2, 7.5, 4.8, 1.0, 4.8, C.yakButterBroth, 0);
  vol.box(6, 8, 6, 8, 8, 7, C.brothCream, 0);
  vol.box(8, 8, 8, 10, 8, 9, C.smokedCharFlesh, 0);
  vol.box(5, 8, 8, 7, 8, 9, C.pineNeedleGreen, 0);
  vol.box(9, 8, 7, 14, 10, 8, C.smokedLarch, 0);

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
  const vol = new FrostpassVoxelGrid(28, 22, 20, vs, PROP_SHARED_MATERIALS);
  for (const lx of [2, 24]) {
    for (const lz of [2, 16]) {
      vol.box(lx, 0, lz, lx + 1, 1, lz + 1, C.castIron, 1);
      vol.box(lx, 2, lz, lx + 1, 12, lz + 1, C.ironwoodDark, 0);
    }
  }
  vol.box(2, 5, 3, 25, 5, 16, C.smokedLarch, 0);
  vol.box(6, 6, 7, 14, 7, 9, C.rawhideDrumhead, 0);
  vol.box(6, 6, 11, 13, 7, 12, C.rawhideRim, 0);

  vol.box(1, 12, 1, 26, 15, 18, C.smokedLarch, 0);
  vol.box(1, 13, 1, 26, 15, 1, C.castIron, 1);
  vol.box(1, 13, 18, 26, 15, 18, C.castIron, 1);
  for (const [cx, cz] of [[1, 1], [26, 1], [1, 18], [26, 18]]) {
    vol.box(cx, 13, cz, cx, 15, cz, C.brassRivet, 1);
  }

  vol.box(2, 15, 2, 25, 15, 17, C.sandTableTerrain, 0);
  vol.box(3, 16, 5, 11, 17, 11, C.basaltMid, 0);
  vol.box(5, 18, 6, 9, 19, 10, C.sandTableSnowPeak, 0);
  vol.box(16, 16, 6, 24, 17, 12, C.basaltMid, 0);
  vol.box(18, 18, 7, 22, 20, 11, C.sandTableSnowPeak, 0);
  vol.box(12, 15, 3, 15, 16, 16, C.sandTableRoad, 0);
  vol.box(12, 16, 9, 15, 18, 11, C.blackBasalt, 0);

  for (const [bx, bz, by] of [[4, 7, 18], [7, 8, 20], [13, 10, 19], [17, 8, 18], [20, 9, 21], [23, 10, 18]]) {
    vol.set(bx, by, bz, C.crimsonCord, 1);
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
  const vol = new FrostpassVoxelGrid(26, 36, 22, vs, CREATURE_SHARED_MATERIALS);

  for (const side of [-1, 1]) {
    const lx = 12.5 + side * 3.8;
    const fx = Math.round(lx) - 1;
    vol.box(fx, 0, 8, fx + 2, 1, 13, C.wendigoClaw, 1);
    vol.set(fx, 0, 14, C.wendigoClaw, 1);
    vol.set(fx + 2, 0, 14, C.wendigoClaw, 1);
    vol.sculptTaperedSpine(
      [
        { x: lx, y: 1, z: 10, rx: 1.6, ry: 1.6, rz: 1.8 },
        { x: lx + side * 0.5, y: 7, z: 9, rx: 1.9, ry: 2.0, rz: 2.0 },
        { x: lx, y: 13, z: 10, rx: 2.3, ry: 2.3, rz: 2.4 },
      ],
      { color: C.wendigoShadowFur, matIndex: 0, stepsPerSeg: 5 }
    );
  }

  vol.sculptTaperedSpine(
    [
      { x: 12.5, y: 13.5, z: 10, rx: 4.3, ry: 3.2, rz: 3.4 },
      { x: 12.5, y: 19, z: 11, rx: 6.0, ry: 4.4, rz: 4.5 },
      { x: 12.5, y: 24, z: 12, rx: 6.4, ry: 4.2, rz: 4.6 },
    ],
    { color: C.wendigoFrostHide, matIndex: 0, stepsPerSeg: 6 }
  );
  vol.ellipsoid(12.5, 17.5, 13.5, 3.6, 3.8, 2.2, C.wendigoShadowFur, 0);

  for (const side of [-1, 1]) {
    const sx = 12.5 + side * 7.2;
    const wx = 12.5 + side * 8.5;
    vol.sculptTaperedSpine(
      [
        { x: sx, y: 23.5, z: 11.5, rx: 2.5, ry: 2.5, rz: 2.5 },
        { x: wx, y: 16, z: 12, rx: 2.1, ry: 2.1, rz: 2.1 },
        { x: wx, y: 8.5, z: 13.5, rx: 2.3, ry: 2.2, rz: 2.4 },
      ],
      { color: C.wendigoFrostHide, matIndex: 0, stepsPerSeg: 5 }
    );
    const hx = Math.round(wx) - 1;
    vol.box(hx, 6, 13, hx + 2, 8, 16, C.wendigoClaw, 1);
    vol.box(hx, 4, 15, hx, 6, 17, C.wendigoClaw, 1);
    vol.box(hx + 2, 4, 15, hx + 2, 6, 17, C.wendigoClaw, 1);
  }

  for (const [ix, iz, y0, y1, hw] of [
    [5, 11, 24, 30, 1],
    [20, 11, 24, 30, 1],
    [10, 8, 23, 30, 1],
    [15, 8, 23, 30, 1],
    [12, 7, 25, 32, 2],
  ]) {
    vol.sculptTaperedBlade({
      cx: ix,
      cz: iz,
      yStart: y0,
      yTip: y1,
      baseHalfW: hw,
      edgeColor: C.hotspringMineral,
      coreColor: C.wendigoCragIce,
      fullerColor: C.forgedSteel,
      matIndex: 1,
    });
  }

  vol.ellipsoid(12.5, 26.5, 15.5, 3.3, 3.0, 3.4, C.wendigoFrostHide, 0);
  vol.box(10, 23, 16, 15, 25, 19, C.wendigoBoneHorn, 0);
  vol.set(11, 27, 18, C.wendigoCragIce, 1);
  vol.set(14, 27, 18, C.wendigoCragIce, 1);
  for (const side of [-1, 1]) {
    vol.sculptTaperedSpine(
      [
        { x: 12.5 + side * 2.5, y: 28, z: 15, rx: 1.2, ry: 1.2, rz: 1.2 },
        { x: 12.5 + side * 4.8, y: 31, z: 14, rx: 1.0, ry: 1.0, rz: 1.0 },
        { x: 12.5 + side * 3.8, y: 34, z: 17, rx: 0.7, ry: 0.7, rz: 0.7 },
      ],
      { color: C.wendigoBoneHorn, matIndex: 0, stepsPerSeg: 4 }
    );
  }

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
    min: Object.freeze({ x: round3(-13 * vs), y: 0, z: round3(-11 * vs) }),
    max: Object.freeze({ x: round3(13 * vs), y: round3(36 * vs), z: round3(11 * vs) }),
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
  return Object.freeze(
    [
      ...FROSTPASS_BUILDING_SPECS.map((spec, idx) => createBuildingEntry(spec, idx)),
      ...FROSTPASS_FURNISHING_SPECS.map((spec) => createFurnishingEntry(spec)),
      ...FROSTPASS_GARMENT_SPECS.map((spec) => createGarmentEntry(spec)),
      ...FROSTPASS_WEAPON_INSTRUMENT_SPECS.map((spec) => createWeaponOrInstrumentEntry(spec)),
      ...FROSTPASS_DISH_SPECS.map((spec) => createDishEntry(spec)),
      createFactionPropEntry(FROSTPASS_FACTION_PROP_SPEC),
      createWendigoMonsterEntry(FROSTPASS_MONSTER_SPEC),
    ].map((entry) => upgradeFrostpassEntry(entry))
  );
}

const FROSTPASS_ENTRIES = buildAllFrostpassEntries();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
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

const _PHASE2_OVERRIDES = Object.freeze({
  c4_it_bld_timber_hotspring_bath_barracks: Object.freeze({ mod: _p2Mod0, vs: 0.1, span: Object.freeze([144, 112, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.45 }), max: Object.freeze({ x: 6.25, y: 11.0, z: 4.45 }) }), kineticParts: [{"node": "hotspring_inlet_valve_wheel", "mode": "rotate", "axis": [0, 0, 1]}, {"node": "bathhouse_steam_louver", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c4_it_dish_smoked_arctic_char_slate_platter: Object.freeze({ mod: _p2Mod1, vs: 0.006, span: Object.freeze([70, 16, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.204, y: 0.078, z: 0.114 }) }) }),
  c4_it_furn_halberd_shield_armory_stand: Object.freeze({ mod: _p2Mod2, vs: 0.016, span: Object.freeze([90, 112, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.648, y: 0.0, z: -0.264 }), max: Object.freeze({ x: 0.648, y: 1.712, z: 0.264 }) }) }),
  c4_it_furn_castiron_potbelly_coal_stove: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([80, 130, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0.0, z: -0.66 }), max: Object.freeze({ x: 0.76, y: 2.54, z: 0.66 }) }), kineticParts: [] }),
  c4_it_inst_rawskin_march_wardrum: Object.freeze({ mod: _p3Mod1, vs: 0.007, span: Object.freeze([72, 58, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2415, y: 0.0, z: -0.2065 }), max: Object.freeze({ x: 0.2415, y: 0.371, z: 0.2065 }) }) }),
  c4_it_mon_rimehide_crag_wendigo_brute: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -0.855, y: 0.0, z: -0.525 }), max: Object.freeze({ x: 0.855, y: 2.55, z: 0.525 }) }) }),
  c4_it_wep_spiked_ironwood_pavise_shield: Object.freeze({ mod: _p3Mod3, vs: 0.009, span: Object.freeze([66, 148, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2565, y: 0.0, z: -0.09 }), max: Object.freeze({ x: 0.2565, y: 1.26, z: 0.09 }) }) }),
  c4_it_bld_frostpass_portcullis_tollgate: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([200, 160, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -7.24, y: 0.0, z: -5.44 }), max: Object.freeze({ x: 7.24, y: 11.92, z: 5.44 }) }), kineticParts: [{"node": "frostpass_tollgate_portcullis", "mode": "slide", "axis": [0, 1, 0], "pivot": [0, 2.88, 3.52], "amplitude": 2.2, "speed": 0.35}, {"node": "frostpass_portcullis_winch", "mode": "spin", "axis": [1, 0, 0], "pivot": [0, 4.32, 0], "amplitude": 6.2832, "speed": 0.45}, {"node": "frostpass_watch_bell", "mode": "pendulum", "axis": [1, 0, 0], "pivot": [0, 8.64, 0], "amplitude": 0.42, "speed": 0.75}], furnishingMeta: {"category": "frostpass_military_tollgate", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_portcullis_gate", "role": "control", "label": "千斤黑铁破骑落闸", "at": [0, 2.4, 3.52], "approachLocal": {"position": {"x": 0, "y": 1.6, "z": 4.62}}, "contactLocal": {"position": {"x": 0, "y": 2.4, "z": 3.52}}, "exitLocal": {"position": {"x": 0, "y": 1.6, "z": 4.62}}}, {"id": "sock_portcullis_winch", "role": "control", "label": "二层跨道落闸绞盘滚筒", "at": [0, 4.16, 0], "approachLocal": {"position": {"x": 0, "y": 3.36, "z": 0.9}}, "contactLocal": {"position": {"x": 0, "y": 4.16, "z": 0}}, "exitLocal": {"position": {"x": 0, "y": 3.36, "z": 0.9}}}, {"id": "sock_watch_bell", "role": "control", "label": "霜关戒备铜警钟", "at": [0, 8.32, 0], "approachLocal": {"position": {"x": 0, "y": 7.52, "z": 0.8}}, "contactLocal": {"position": {"x": 0, "y": 8.32, "z": 0}}, "exitLocal": {"position": {"x": 0, "y": 7.52, "z": 0.8}}}, {"id": "sock_carriageway_arch", "role": "door", "label": "中央商道车行主拱道", "at": [0, 1.28, 4.48], "approachLocal": {"position": {"x": 0, "y": 0.48, "z": 5.68}}, "contactLocal": {"position": {"x": 0, "y": 1.28, "z": 4.48}}, "exitLocal": {"position": {"x": 0, "y": 0.48, "z": 5.68}}}, {"id": "sock_tariff_plaque", "role": "text", "label": "霜脊关隘通关税率铁铭牌", "at": [-2.72, 1.6, 4.56], "approachLocal": {"position": {"x": -2.72, "y": 0.8, "z": 5.36}}, "contactLocal": {"position": {"x": -2.72, "y": 1.6, "z": 4.56}}, "exitLocal": {"position": {"x": -2.72, "y": 0.8, "z": 5.36}}}]} }),
  c4_it_dish_pine_needle_butter_hot_broth: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([48, 34, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.126, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.126, y: 0.198, z: 0.105 }) }) }),
  c4_it_faction_frostspine_beacon_patrol: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([56, 78, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5781, y: 0, z: -0.5781 }), max: Object.freeze({ x: 0.5781, y: 2.4063, z: 0.5781 }) }) }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c4_it_garment_tattered_marchwarden_fur_cloak.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c4_it_garment_tattered_marchwarden_fur_cloak: _w9cMod0,
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c4_it_garment_bearskin_earflap_ushanka_helm.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c4_it_garment_bearskin_earflap_ushanka_helm: _w15bMod0,
});
export const pack = applyWave15bV2Pack(
  applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES),
  _WAVE15B_V2_OVERRIDES
);

export default pack;
