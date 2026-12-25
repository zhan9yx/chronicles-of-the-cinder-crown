/**
 * @file src/content/packs/cultures/marches_ironthorn/index.js
 * Track C Subagent C3-04 Cultural Expansion Asset Pack (Resculpt Wave R2 V2 Upgrade):
 * `pack_c3_culture_marches_ironthorn` (Marches of Ironthorn & Frostspine - 铁荆与霜脊北境军政领)
 *
 * 12 Multi-Category V2 Sculpted Micro-Voxel Assets (26-neighbor Baked Vertex AO):
 *   1-2. Buildings (`BUILDING_VOXEL_M = 0.10m`, `bounds.min.y = -2.5`, `doorClearWidthM = 1.68m`,
 *        `sculptPitchedGableRoof`, `sculptRecessedWindow`, 10-layer 4-side relief, 0 random noise)
 *   3-4. Furnishings (`0.032–0.038m`, mortised stretchers, knee braces, drawer pulls & tabletop micro-props)
 *   5-6. Garments (`0.024m`, `sculptThinMembrane` 1-voxel coat skirts/tassets + layered wolf-fur mantle)
 *   7-8. Weapon & Instrument (`0.016–0.018m`, `sculptTaperedBlade` halberd + branching antler tagelharpa)
 *   9-10. Dishes & Tableware (`0.015–0.016m`, 1 DrawCall hollow iron cauldron & curved oxhorn firewater cup)
 *   11. A-Rank Relic (`0.016m`, molded velvet pedestal + split black-iron wolf-bastion tally seal)
 *   12. Companion Mastiff (`0.044m`, arched neck, pricked/folded ears, two-tone eyes, flexed knee/hock joints)
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  PolityNationArchetype,
  TameablePetArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  IronthornVoxelGrid,
  buildIronthornCraftHandle,
  lerpColorHex,
  shadeColorHex,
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
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgradeIronthornEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_antler_bowed_tagelharpa.js';
import * as _p3Mod1 from './p3f_frostspine_watch_mastiff.js';
import * as _p3Mod2 from './p3w_wep_blackiron_bearded_halberd.js';
import * as _p3s2Mod0 from './p3b_c3_it_bld_crenellated_signal_watchhouse.js';
import * as _p45Mod0 from './p5b_smoked_larch_pelt_storehouse.js';
import * as _p45Mod1 from './p5d_juniper_venison_iron_cauldron.js';
import * as _p45Mod2 from './p5d_spiced_rye_firewater_horn_cup.js';
import * as _p45Mod3 from './p5f_ironbound_pine_feast_bench_table.js';
import * as _p45Mod4 from './p5r_unyielding_bastion_iron_seal.js';
import * as _w8aMod0 from './standalone/w8_atomic_c3_it_furn_wolfpelt_bunk_alcove_bed.js';

const PACK_ID = 'pack_c3_culture_marches_ironthorn';
const PACK_DOMAIN = 'cultures';
const BUILDING_VOXEL_M = 0.1;
const BUILDING_PLINTH_TOP_VY = 25; // 25 * 0.10m = 2.50m submerged foundation skirt
const WALL_COLLIDER_THICK_M = 0.36;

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

function wrapVisualHandle(assetId, category, vol, voxelSizeMeters, yOffsetMeters, bounds, materialKeys, extraMeta, ctx) {
  return buildIronthornCraftHandle(assetId, category, vol, {
    voxelSizeMeters,
    yOffsetMeters,
    declaredBounds: bounds,
    extraMeta,
    ctx,
  });
}

/* ============================================================================
 * 1-2. Cultural Buildings (ArchitecturalMassingAndDecayBase, 0.10m V2 Sculpted)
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
      bottomY: 2.6,
      topY: 2.8,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }));
  }

  const signX = round2(entrance.doorX - halfGap - 0.52);
  const signZ = round2(entrance.doorZ + 0.36);
  const counterX = round2((fVol.localMinX + fVol.localMaxX) * 0.5 + 0.55);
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

/**
 * Stamps a zero-noise architectural hollow shell with battered foundation skirt (`vy = 0..plinthTop`),
 * coursed ashlar/log banding, corner quoins, mid-wall pilasters, and timber frieze cornice.
 */
function stampCleanIronthornVolumeShell(vol, box, palette, isLogStorehouse, isRuined) {
  const { x0, x1, z0, z1, plinthTop, wallTop } = box;
  const C = IRONTHORN_CULTURAL_COLORS;
  const baseStone = isRuined ? palette.rubbleStone : palette.foundationStone;
  const trimStone = palette.foundationTrim;
  const wallA = isRuined ? lerpColorHex(palette.wallPrimary, palette.charredTimber, 0.35) : palette.wallPrimary;
  const wallB = isRuined ? lerpColorHex(palette.wallSecondary, palette.charredTimber, 0.35) : palette.wallSecondary;
  const quoinCol = palette.wallQuoin;
  const frameCol = isRuined ? palette.charredTimber : palette.timberFrame;

  // 1. Battered submerged foundation skirt (`vy = 0 .. plinthTop`) with stepped batter ledge
  vol.box(x0 - 1, 0, z0 - 1, x1 + 1, plinthTop - 4, z1 + 1, baseStone, 0);
  vol.box(x0, plinthTop - 3, z0, x1, plinthTop, z1, trimStone, 0);
  if (isRuined) {
    vol.box(x0 - 1, plinthTop - 5, z0 - 1, x1 + 1, plinthTop - 4, z0, palette.mossHex, 0);
  }

  // 2. Clean solid structural wall core (eliminates hidden interior faces & horizontal noise bands!)
  const yStart = plinthTop + 1;
  const matIdx = isLogStorehouse ? 1 : 0;
  vol.box(x0, yStart, z0, x1, wallTop, z1, wallA, matIdx);
  // Lower wainscot / log sill band & upper frieze band
  vol.box(x0, yStart, z0, x1, Math.min(wallTop, yStart + 3), z1, wallB, matIdx);
  if (wallTop - yStart >= 14) {
    vol.box(x0, wallTop - 3, z0, x1, wallTop - 1, z1, wallB, matIdx);
  }

  // 3. Projecting corner piers / quoins with stepped stone blocks
  const qCol = isLogStorehouse ? frameCol : quoinCol;
  const qMat = isLogStorehouse ? 1 : 0;
  for (const [cx, cz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    const px0 = cx - (cx === x0 ? 1 : 0);
    const px1 = cx + (cx !== x0 ? 2 : 1);
    const pz0 = cz - (cz === z0 ? 1 : 0);
    const pz1 = cz + (cz !== z0 ? 2 : 1);
    vol.box(px0, yStart, pz0, px1, wallTop, pz1, qCol, qMat);
  }

  // 4. Mid-wall structural pilasters & iron tie-plates on all 4 sides
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;
  vol.box(midX - 1, plinthTop - 2, z0 - 1, midX + 1, wallTop, z0, quoinCol, 0);
  vol.box(x0 - 1, plinthTop - 2, midZ - 1, x0, wallTop, midZ + 1, quoinCol, 0);
  vol.box(x1, plinthTop - 2, midZ - 1, x1 + 1, wallTop, midZ + 1, quoinCol, 0);

  // 5. Horizontal iron-bound belt course & top eave wall-plate cornice
  vol.box(x0 - 1, wallTop, z0 - 1, x1 + 1, wallTop, z1 + 1, frameCol, 1);
  if (wallTop - yStart >= 24) {
    const midY = yStart + 24;
    vol.box(x0 - 1, midY, z0 - 1, x1 + 1, midY + 1, z1 + 1, frameCol, 1);
    vol.box(x0 + 2, midY, z0 + 2, x1 - 2, midY, z1 - 2, palette.timberPlank, 1);
    // Iron S-anchor tie-plates at mid-story band
    for (const ax of [x0 + 4, x1 - 4]) {
      vol.box(ax, midY, z1 + 1, ax + 1, midY + 1, z1 + 1, C.frostSteelEdge, 1);
      vol.box(ax, midY, z0 - 1, ax + 1, midY + 1, z0 - 1, C.frostSteelEdge, 1);
    }
  }
}

function buildIronthornBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const prosperityState = typeof ctx.prosperityState === 'string'
    ? ctx.prosperityState
    : (spec.defaultConditionGrade === 'prosperous_dressed_stone' ? 'prosperous' : 'weathered');
  const isRuined = prosperityState === 'ruined';

  const inst = createIronthornBuildingInstance(spec);
  const polity = createIronthornPolityInstance(spec.useSmokedLarchWalls);
  const palette = polity.resolveMaterialPalette(prosperityState);
  const C = IRONTHORN_CULTURAL_COLORS;
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolveBuildingEntrance(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 0.8;
  const originX = bbox.minX - padM;
  const originZ = bbox.minZ - padM;
  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const spanYM = spec.foundationDepthM + bbox.maxWallHeightM + 3.8;

  const sx = Math.max(48, Math.ceil(spanXM / BUILDING_VOXEL_M) + 2);
  const sy = Math.max(76, Math.ceil(spanYM / BUILDING_VOXEL_M) + 2);
  const sz = Math.max(44, Math.ceil(spanZM / BUILDING_VOXEL_M) + 2);

  const vol = new IronthornVoxelGrid(sx, sy, sz, {
    voxelSizeMeters: BUILDING_VOXEL_M,
    materialKeys: BUILDING_SHARED_MATERIALS,
  });

  const toVx = (xm) => Math.max(4, Math.min(sx - 5, Math.round((xm - originX) / BUILDING_VOXEL_M)));
  const toVz = (zm) => Math.max(4, Math.min(sz - 5, Math.round((zm - originZ) / BUILDING_VOXEL_M)));
  const toVy = (ym) => Math.max(BUILDING_PLINTH_TOP_VY + 2, Math.min(sy - 18, BUILDING_PLINTH_TOP_VY + Math.round(ym / BUILDING_VOXEL_M)));

  const glassCol = isRuined ? palette.emberGlow : palette.windowGlow;
  const shutterCol = spec.useSmokedLarchWalls ? C.blackIron : C.militarySlateWool;
  const placedBoxes = [];

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 16, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 16, toVz(sv.localMaxZ));
    const wallTop = Math.max(BUILDING_PLINTH_TOP_VY + 26, toVy(sv.wallTopLocalY));

    const bInfo = { x0, x1, z0, z1, plinthTop: BUILDING_PLINTH_TOP_VY, wallTop, sv };
    placedBoxes.push(bInfo);

    stampCleanIronthornVolumeShell(vol, bInfo, palette, spec.useSmokedLarchWalls, isRuined);

    if (sv.volumeId === 'corner_octagonal_turret' && spec.buildingMotif === 'signal_crenellated_beacon') {
      // Corbelled machicolation cornice + crenellated black-granite parapet merlons + signal beacon brazier
      vol.box(x0 - 1, wallTop - 1, z0 - 1, x1 + 1, wallTop + 1, z1 + 1, palette.wallQuoin, 0);
      vol.box(x0, wallTop + 1, z0, x1, wallTop + 1, z1, palette.foundationStone, 0);
      for (let vx = x0 - 1; vx <= x1; vx += 4) {
        vol.box(vx, wallTop + 2, z0 - 1, Math.min(x1 + 1, vx + 1), wallTop + 4, z0, palette.wallQuoin, 0);
        vol.box(vx, wallTop + 2, z1, Math.min(x1 + 1, vx + 1), wallTop + 4, z1 + 1, palette.wallQuoin, 0);
      }
      for (let vz = z0 + 2; vz <= z1 - 2; vz += 4) {
        vol.box(x0 - 1, wallTop + 2, vz, x0, wallTop + 4, Math.min(z1, vz + 1), palette.wallQuoin, 0);
        vol.box(x1, wallTop + 2, vz, x1 + 1, wallTop + 4, Math.min(z1, vz + 1), palette.wallQuoin, 0);
      }
      const bx = (x0 + x1) >> 1;
      const bz = (z0 + z1) >> 1;
      vol.box(bx - 2, wallTop + 2, bz - 2, bx + 2, wallTop + 4, bz + 2, C.blackIron, 1);
      vol.box(bx - 1, wallTop + 5, bz - 1, bx + 1, wallTop + 6, bz + 1, C.beaconEmber, 2);

      // Slit watch-windows on turret upper level
      vol.sculptRecessedWindow({
        axis: 'z',
        sign: 1,
        wallCoord: z1,
        uCenter: bx,
        yBottom: wallTop - 12,
        width: 3,
        height: 6,
        frameColor: palette.wallQuoin,
        glassColor: glassCol,
        shutterColor: null,
      });
      vol.sculptRecessedWindow({
        axis: 'x',
        sign: 1,
        wallCoord: x1,
        uCenter: bz,
        yBottom: wallTop - 12,
        width: 3,
        height: 6,
        frameColor: palette.wallQuoin,
        glassColor: glassCol,
        shutterColor: null,
      });
    } else {
      // Full-height snow-shedding slate gable roof (`sculptPitchedGableRoof`, zero random roof speckles!)
      const ridgeAlongZ = sv.ridgeAxis === 'z';
      vol.sculptPitchedGableRoof({
        x0,
        x1,
        yBase: wallTop + 1,
        z0,
        z1,
        overhang: 2,
        pitchSlope: spec.stories > 1 ? 0.52 : 0.62,
        ridgeAlongZ,
        shinglePrimary: palette.roofPrimary,
        shingleSecondary: palette.roofPrimary,
        trimColor: palette.timberFrame,
        gableFillColor: palette.wallSecondary,
      });

      // Heavy black-granite chimney stack rising cleanly through roof
      if (i === 0) {
        const chX = x0 + 4;
        const chZ = z0 + 4;
        const chTop = Math.min(sy - 3, wallTop + 17);
        vol.box(chX, BUILDING_PLINTH_TOP_VY + 1, chZ, chX + 4, chTop, chZ + 4, palette.foundationStone, 0);
        vol.box(chX - 1, chTop - 1, chZ - 1, chX + 5, chTop, chZ + 5, palette.wallQuoin, 0);
        vol.clearBox(chX + 1, chTop - 1, chZ + 1, chX + 3, chTop, chZ + 3);
      }
    }
  }

  // 2-voxel-deep recessed glowing windows (`sculptRecessedWindow`) on all 4 sides of primary body
  const mainBox = placedBoxes[0];
  if (mainBox) {
    const { x0, x1, z0, z1, plinthTop, wallTop } = mainBox;
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    const winY1 = plinthTop + 10;

    // Rear (-Z) windows
    for (const wx of [x0 + 9, x1 - 9]) {
      if (wx > x0 + 5 && wx < x1 - 5) {
        vol.sculptRecessedWindow({
          axis: 'z',
          sign: -1,
          wallCoord: z0,
          uCenter: wx,
          yBottom: winY1,
          width: 4,
          height: 6,
          frameColor: palette.timberFrame,
          glassColor: glassCol,
          shutterColor: shutterCol,
        });
      }
    }
    // West (-X) window
    vol.sculptRecessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: x0,
      uCenter: midZ,
      yBottom: winY1,
      width: 4,
      height: 6,
      frameColor: palette.timberFrame,
      glassColor: glassCol,
      shutterColor: shutterCol,
    });
    // East (+X) window on upper story or flank
    const eastBox = placedBoxes[placedBoxes.length - 1];
    vol.sculptRecessedWindow({
      axis: 'x',
      sign: 1,
      wallCoord: eastBox.x1,
      uCenter: (eastBox.z0 + eastBox.z1) >> 1,
      yBottom: plinthTop + 10,
      width: 4,
      height: 6,
      frameColor: palette.timberFrame,
      glassColor: glassCol,
      shutterColor: shutterCol,
    });

    // Second-story front & rear windows on 2-story watchhouse
    if (spec.stories > 1 && wallTop >= plinthTop + 42) {
      const winY2 = plinthTop + 32;
      for (const wx of [x0 + 10, midX + 6]) {
        if (wx < x1 - 6) {
          vol.sculptRecessedWindow({
            axis: 'z',
            sign: 1,
            wallCoord: z1,
            uCenter: wx,
            yBottom: winY2,
            width: 4,
            height: 6,
            frameColor: palette.timberFrame,
            glassColor: glassCol,
            shutterColor: shutterCol,
          });
        }
      }
      vol.sculptRecessedWindow({
        axis: 'z',
        sign: -1,
        wallCoord: z0,
        uCenter: midX,
        yBottom: winY2,
        width: 4,
        height: 6,
        frameColor: palette.timberFrame,
        glassColor: glassCol,
        shutterColor: shutterCol,
      });
    }
  }

  // Carve unobstructed front doorway (`doorClearWidthM = 1.68m >= 1.6m`, `doorClearHeightM = 2.40m`)
  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.ceil((spec.doorClearWidthM * 0.5) / BUILDING_VOXEL_M); // 9 -> 18 voxels = 1.80m clear!
  const clearHeightVx = Math.ceil(spec.doorClearHeightM / BUILDING_VOXEL_M); // 24 voxels = 2.40m clear!
  const doorTopVy = BUILDING_PLINTH_TOP_VY + clearHeightVx;

  // Stone entry stoop stairs grounded down through foundation skirt (`z = doorFrontVz + 1 .. doorFrontVz + 4`)
  const stepZ1 = Math.min(sz - 2, doorFrontVz + 4);
  vol.box(doorCenterVx - halfClearVx - 2, 0, doorFrontVz, doorCenterVx + halfClearVx + 2, BUILDING_PLINTH_TOP_VY, stepZ1, palette.foundationStone, 0);

  // Dark vestibule back-wall & carved 3-voxel-deep doorway aperture
  vol.box(
    doorCenterVx - halfClearVx - 1,
    BUILDING_PLINTH_TOP_VY,
    doorFrontVz - 4,
    doorCenterVx + halfClearVx + 1,
    doorTopVy + 1,
    doorFrontVz - 3,
    palette.timberFrame,
    1
  );
  vol.clearBox(
    doorCenterVx - halfClearVx,
    BUILDING_PLINTH_TOP_VY + 1,
    doorFrontVz - 2,
    doorCenterVx + halfClearVx,
    doorTopVy,
    doorFrontVz + 4
  );

  // Carved granite door jambs, overhanging timber porch canopy, hanging Ironthorn shield signboard & wall lantern
  const jambL = doorCenterVx - halfClearVx - 2;
  const jambR = doorCenterVx + halfClearVx + 2;
  vol.box(jambL, BUILDING_PLINTH_TOP_VY + 1, doorFrontVz, jambL + 1, doorTopVy + 2, doorFrontVz + 1, palette.wallQuoin, 0);
  vol.box(jambR - 1, BUILDING_PLINTH_TOP_VY + 1, doorFrontVz, jambR, doorTopVy + 2, doorFrontVz + 1, palette.wallQuoin, 0);
  vol.box(jambL - 1, doorTopVy + 1, doorFrontVz, jambR + 1, doorTopVy + 3, doorFrontVz + 3, palette.timberFrame, 1);
  vol.box(jambL, doorTopVy + 3, doorFrontVz, jambR, doorTopVy + 4, doorFrontVz + 2, palette.roofPrimary, 0);

  // Hanging iron-bracket bastion signboard & glowing entrance lantern
  const signBracketX = Math.max(3, jambL - 2);
  vol.box(signBracketX, BUILDING_PLINTH_TOP_VY + 18, doorFrontVz, jambL, BUILDING_PLINTH_TOP_VY + 19, doorFrontVz + 3, C.blackIron, 1);
  vol.box(signBracketX, BUILDING_PLINTH_TOP_VY + 13, doorFrontVz + 2, signBracketX + 1, BUILDING_PLINTH_TOP_VY + 17, doorFrontVz + 3, C.crimsonTrim, 1);
  vol.box(jambR, BUILDING_PLINTH_TOP_VY + 16, doorFrontVz + 1, jambR + 1, BUILDING_PLINTH_TOP_VY + 18, doorFrontVz + 2, glassCol, 2);

  // Motif micro-props: pelt drying rack & stacked firewood logs on storehouse
  if (mainBox && spec.buildingMotif === 'smoked_larch_pelt_racks') {
    const rx0 = Math.max(2, mainBox.x0 - 4);
    const rz0 = mainBox.z0 + 5;
    const rz1 = Math.min(sz - 4, mainBox.z0 + 18);
    vol.box(rx0, 0, rz0, mainBox.x0, BUILDING_PLINTH_TOP_VY, rz1, palette.foundationStone, 0);
    vol.box(rx0, BUILDING_PLINTH_TOP_VY + 1, rz0, rx0 + 1, BUILDING_PLINTH_TOP_VY + 13, rz0 + 1, palette.timberFrame, 1);
    vol.box(rx0, BUILDING_PLINTH_TOP_VY + 1, rz1 - 1, rx0 + 1, BUILDING_PLINTH_TOP_VY + 13, rz1, palette.timberFrame, 1);
    vol.box(rx0, BUILDING_PLINTH_TOP_VY + 13, rz0, mainBox.x0, BUILDING_PLINTH_TOP_VY + 14, rz1, palette.timberPlank, 1);
    // Stretched snow-wolf pelts hanging from beam + stacked firewood logs beneath
    vol.box(rx0 + 1, BUILDING_PLINTH_TOP_VY + 6, rz0 + 3, rx0 + 1, BUILDING_PLINTH_TOP_VY + 12, rz1 - 3, C.snowWolfFurLight, 0);
    vol.box(rx0 + 1, BUILDING_PLINTH_TOP_VY + 1, rz0 + 2, mainBox.x0 - 1, BUILDING_PLINTH_TOP_VY + 4, rz1 - 2, C.agedPine, 1);
  }

  return wrapVisualHandle(
    spec.id,
    'building',
    vol,
    BUILDING_VOXEL_M,
    -spec.foundationDepthM,
    spatialLayout.bounds,
    BUILDING_SHARED_MATERIALS,
    {
      prosperityState,
      massingTopology: spec.massingTopology,
      subVolumeCount: massing.subVolumeCount,
      basePrunedCount: 0,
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
 * 3-4. Interior Furnishings (PlaceableInteriorFurnishingBase, 0.032–0.038m)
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

  if (spec.furnishingMotif === 'ironbound_feast_table') {
    // 64 x 30 x 44 @ 0.032m (~2.05m x 0.96m x 1.41m): trestle table + stretchers + knee braces + drawer pulls + benches + candelabrum & tankards
    const vol = new IronthornVoxelGrid(64, 30, 44, {
      voxelSizeMeters: vs,
      materialKeys: FURNISHING_SHARED_MATERIALS,
    });

    // Four heavy trestle pine legs with black-iron shoes
    for (const lx of [8, 52]) {
      for (const lz of [13, 28]) {
        vol.box(lx, 0, lz, lx + 3, 2, lz + 2, C.blackIron, 1);
        vol.box(lx, 3, lz, lx + 3, 21, lz + 2, C.deepLarch, 0);
      }
      // Transverse trestle foot beam & upper crossbeam + diagonal knee braces
      vol.box(lx, 4, 15, lx + 3, 6, 28, C.smokedLarch, 0);
      vol.box(lx + 3, 15, 14, lx + 7, 19, 15, C.smokedLarch, 0);
      vol.box(lx - 4, 15, 28, lx, 19, 29, C.smokedLarch, 0);
    }
    // Longitudinal mortised stretcher rail with iron wedge pins
    vol.box(6, 6, 20, 57, 8, 23, C.smokedLarch, 0);
    vol.box(6, 6, 20, 7, 9, 23, C.blackIron, 1);
    vol.box(56, 6, 20, 57, 9, 23, C.blackIron, 1);

    // Under-table apron drawers with forged iron pull handles
    vol.box(11, 18, 13, 52, 21, 30, C.deepLarch, 0);
    for (const dx of [20, 40]) {
      vol.box(dx, 19, 31, dx + 4, 20, 31, C.frostSteelEdge, 1);
      vol.box(dx, 19, 12, dx + 4, 20, 12, C.frostSteelEdge, 1);
    }

    // Thick planked red-pine tabletop (`vy = 22..24`) with clean plank seams & riveted black-iron corner guards
    for (let pz = 11; pz <= 32; pz += 1) {
      const plankCol = Math.floor((pz - 11) / 4) % 2 === 0 ? C.agedPine : C.pineHighlight;
      vol.box(3, 22, pz, 60, 24, pz, plankCol, 0);
    }
    for (const [cx, cz] of [[3, 11], [58, 11], [3, 30], [58, 30]]) {
      vol.box(cx, 22, cz, cx + 2, 24, cz + 2, C.blackIron, 1);
      vol.set(cx + 1, 24, cz + 1, C.brassRivet, 1);
    }

    // Twin garrison benches along front (+Z) and rear (-Z) with iron gussets & stretchers
    for (const bz of [2, 38]) {
      for (const bx of [10, 50]) {
        vol.box(bx, 0, bz, bx + 3, 1, bz + 3, C.blackIron, 1);
        vol.box(bx, 2, bz, bx + 3, 11, bz + 3, C.deepLarch, 0);
      }
      vol.box(10, 4, bz + 1, 53, 5, bz + 2, C.smokedLarch, 0);
      vol.box(6, 12, bz, 57, 13, bz + 4, C.agedPine, 0);
      vol.box(6, 12, bz, 7, 13, bz + 4, C.blackIron, 1);
      vol.box(56, 12, bz, 57, 13, bz + 4, C.blackIron, 1);
    }

    // Tabletop garrison micro-props: wrought-iron candelabrum, pewter stew tureen & two tankards
    vol.box(30, 25, 20, 33, 26, 23, C.blackIron, 1);
    vol.box(31, 26, 21, 32, 29, 22, C.brassRivet, 1);
    vol.box(17, 25, 19, 21, 27, 23, C.forgedSteel, 1);
    vol.box(43, 25, 16, 46, 28, 19, C.smokedLarch, 0);
    vol.box(43, 26, 16, 46, 27, 19, C.brassRivet, 1);
    vol.box(20, 25, 26, 24, 26, 29, C.oxhornCream, 0);

    return wrapVisualHandle(
      spec.id,
      'furnishing',
      vol,
      vs,
      0,
      bounds,
      FURNISHING_SHARED_MATERIALS,
      { functionalSlotType: spec.functionalSlotType },
      ctx
    );
  }

  // wolfpelt_alcove_bunk (`0.038m`, 38 x 50 x 56): draft-proof paneled double bunk + under-drawers + ladder + wolf-fur bedding
  const vol = new IronthornVoxelGrid(38, 50, 56, {
    voxelSizeMeters: vs,
    materialKeys: FURNISHING_SHARED_MATERIALS,
  });

  // Four chamfered heavy corner posts grounded at vy = 0 with iron shoes
  for (const px of [2, 33]) {
    for (const pz of [2, 51]) {
      vol.box(px, 0, pz, px + 2, 2, pz + 2, C.blackIron, 1);
      vol.box(px, 3, pz, px + 2, 48, pz + 2, C.deepLarch, 0);
    }
  }

  // Draft-proof recessed wainscot panels on back (-X), head (-Z), and foot (+Z)
  vol.box(2, 4, 5, 4, 45, 50, C.smokedLarch, 0);
  vol.box(4, 8, 9, 4, 20, 46, C.agedPine, 0);
  vol.box(4, 29, 9, 4, 41, 46, C.agedPine, 0);
  vol.box(5, 4, 2, 32, 45, 4, C.smokedLarch, 0);
  vol.box(5, 4, 51, 32, 45, 53, C.smokedLarch, 0);

  // Twin under-bunk gear drawers (`vy = 2..7`) with iron ring pulls
  vol.box(5, 2, 6, 33, 7, 49, C.deepLarch, 0);
  vol.box(34, 4, 15, 34, 5, 20, C.frostSteelEdge, 1);
  vol.box(34, 4, 35, 34, 5, 40, C.frostSteelEdge, 1);

  // Lower bunk (`vy = 8..14`) & upper bunk (`vy = 27..33`) with 3-tone layered snow-wolf pelts & bolster pillows
  for (const bunkY of [8, 27]) {
    vol.box(4, bunkY, 5, 33, bunkY + 1, 50, C.agedPine, 0);
    vol.box(5, bunkY + 2, 6, 32, bunkY + 4, 49, C.snowWolfFurMid, 0);
    vol.box(7, bunkY + 4, 14, 31, bunkY + 5, 47, C.snowWolfFurLight, 0);
    // Rolled wolf-fur bolster pillow & crimson blanket stripe
    vol.box(7, bunkY + 5, 7, 30, bunkY + 7, 13, C.snowWolfFurShadow, 0);
    vol.box(6, bunkY + 4, 38, 32, bunkY + 5, 42, C.crimsonTrim, 0);
    // Iron-strapped safety rail
    vol.box(33, bunkY, 5, 34, bunkY + 3, 50, C.blackIron, 1);
  }

  // Front ironbound climbing ladder grounded at vy = 0 (`z = 38..47`)
  vol.box(34, 0, 38, 35, 33, 39, C.blackIron, 1);
  vol.box(34, 0, 46, 35, 33, 47, C.blackIron, 1);
  for (let ry = 5; ry <= 30; ry += 5) {
    vol.box(34, ry, 39, 35, ry + 1, 46, C.agedPine, 0);
  }

  // Stepped crown cornice & hanging brass lantern hook
  vol.box(1, 46, 1, 36, 48, 54, C.deepLarch, 0);
  vol.box(3, 49, 3, 34, 49, 52, C.agedPine, 0);
  vol.box(35, 41, 8, 36, 44, 10, C.brassRivet, 1);

  return wrapVisualHandle(
    spec.id,
    'furnishing',
    vol,
    vs,
    0,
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
 * 5-6. Cultural Garments (0.024m, 1-voxel sculptThinMembrane coat skirts/tassets)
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
    const vol = new IronthornVoxelGrid(28, 40, 18, {
      voxelSizeMeters: vs,
      materialKeys: GARMENT_SHARED_MATERIALS,
    });

    // Flared 1-voxel-thin coat skirt panels (`sculptThinMembrane`) grounded at vy = 0
    const coatMembraneCol = (_u, _v, _w, isEdge) => (isEdge ? C.crimsonTrim : C.militarySlateWool);
    vol.sculptThinMembrane(
      { x: 9, y: 17, z: 6 },
      { x: 5, y: 0, z: 5 },
      { x: 5, y: 0, z: 12 },
      { colorFn: coatMembraneCol, matIndex: 0 }
    );
    vol.sculptThinMembrane(
      { x: 18, y: 17, z: 6 },
      { x: 22, y: 0, z: 5 },
      { x: 22, y: 0, z: 12 },
      { colorFn: coatMembraneCol, matIndex: 0 }
    );
    vol.sculptThinMembrane(
      { x: 13, y: 17, z: 6 },
      { x: 6, y: 0, z: 5 },
      { x: 21, y: 0, z: 5 },
      { colorFn: (_u, _v, _w, isEdge) => (isEdge ? C.crimsonTrim : C.slateWoolShade), matIndex: 0 }
    );
    // Grounded inner wool skirt frame & front officer lapel panels
    vol.box(7, 0, 6, 11, 16, 11, C.militarySlateWool, 0);
    vol.box(16, 0, 6, 20, 16, 11, C.militarySlateWool, 0);
    vol.box(8, 8, 6, 19, 17, 10, C.slateWoolShade, 0);

    // Tailored double-breasted wool torso (`vy = 17..30`) + crimson lapel piping
    vol.box(8, 17, 6, 19, 30, 11, C.militarySlateWool, 0);
    vol.box(11, 20, 12, 16, 29, 12, C.crimsonTrim, 0);

    // Heavy garrison leather belt & forged black-iron buckle + double-breasted brass buttons
    vol.box(7, 16, 5, 20, 18, 12, C.tannedLeather, 1);
    vol.box(12, 16, 12, 15, 18, 13, C.blackIron, 1);
    vol.set(13, 17, 13, C.frostSteelEdge, 1);
    for (const by of [21, 24, 27]) {
      vol.set(11, by, 12, C.brassRivet, 1);
      vol.set(16, by, 12, C.brassRivet, 1);
    }

    // Articulated sleeves with upturned snow-wolf fur cuffs
    vol.box(4, 14, 7, 7, 29, 10, C.militarySlateWool, 0);
    vol.box(20, 14, 7, 23, 29, 10, C.militarySlateWool, 0);
    vol.box(3, 12, 6, 7, 14, 11, C.snowWolfFurLight, 0);
    vol.box(20, 12, 6, 24, 14, 11, C.snowWolfFurLight, 0);

    // Multi-layered plush snow-wolf fur shoulder mantle & high blizzard collar
    vol.box(5, 30, 5, 22, 33, 12, C.snowWolfFurMid, 0);
    vol.box(7, 33, 4, 20, 36, 11, C.snowWolfFurLight, 0);
    vol.box(9, 36, 4, 18, 38, 8, C.snowWolfFurShadow, 0);

    return wrapVisualHandle(
      spec.id,
      'garment',
      vol,
      vs,
      0,
      bounds,
      GARMENT_SHARED_MATERIALS,
      { slot: spec.slot, shellLayer: spec.shellLayer },
      ctx
    );
  }

  // brigandine_greaves (`0.024m`, 24 x 34 x 16): fluted iron shin greaves + knee poleyns + thin brigandine tasset flaps
  const vol = new IronthornVoxelGrid(24, 34, 16, {
    voxelSizeMeters: vs,
    materialKeys: GARMENT_SHARED_MATERIALS,
  });

  for (const lx of [5, 14]) {
    // Wool-lined leather leg core grounded at vy = 0
    vol.box(lx, 0, 5, lx + 4, 26, 9, C.tannedLeather, 0);
    // Fluted black-iron front shin greave + steel center ridge (`vy = 0..13`)
    vol.box(lx, 0, 10, lx + 4, 13, 10, C.blackIron, 1);
    vol.box(lx + 2, 1, 11, lx + 2, 12, 11, C.frostSteelEdge, 1);
    // Articulated winged knee poleyn (`vy = 13..16`)
    vol.box(lx - 1, 13, 6, lx + 5, 16, 11, C.forgedSteel, 1);
    // Upper thigh wool breeches & riveted brigandine plates (`vy = 16..26`)
    vol.box(lx, 16, 5, lx + 4, 26, 10, C.militarySlateWool, 0);
    vol.box(lx, 18, 10, lx + 4, 24, 11, C.tannedLeather, 0);
    vol.set(lx + 1, 20, 11, C.brassRivet, 1);
    vol.set(lx + 3, 20, 11, C.brassRivet, 1);
    vol.set(lx + 1, 23, 11, C.brassRivet, 1);
    vol.set(lx + 3, 23, 11, C.brassRivet, 1);
  }

  // 1-voxel-thin outward-flared hip tasset skirts (`sculptThinMembrane`)
  vol.sculptThinMembrane(
    { x: 5, y: 27, z: 5 },
    { x: 2, y: 18, z: 5 },
    { x: 2, y: 18, z: 11 },
    { color: C.tannedLeather, edgeColor: C.crimsonTrim, matIndex: 0 }
  );
  vol.sculptThinMembrane(
    { x: 18, y: 27, z: 5 },
    { x: 21, y: 18, z: 5 },
    { x: 21, y: 18, z: 11 },
    { color: C.tannedLeather, edgeColor: C.crimsonTrim, matIndex: 0 }
  );

  // Pelvis waistband, black-iron armored belt & crimson garrison codpiece piping
  vol.box(5, 26, 5, 18, 31, 10, C.militarySlateWool, 0);
  vol.box(4, 30, 4, 19, 32, 11, C.blackIron, 1);
  vol.box(10, 30, 11, 13, 32, 12, C.brassRivet, 1);
  vol.box(10, 26, 11, 13, 29, 11, C.crimsonTrim, 0);

  return wrapVisualHandle(
    spec.id,
    'garment',
    vol,
    vs,
    0,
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
    max: Object.freeze({ x: isCoat ? 0.32 : 0.26, y: isCoat ? 0.94 : 0.8, z: 0.2 }),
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
 * 7-8. Weapon & Musical Instrument (0.016–0.018m V2 Sculpted)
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
    // 26 x 100 x 12 @ 0.018m (1.80m tall polearm): butt-spike, leather-wrapped ash shaft, iron langets, fullered top pike & thin bearded axe blade
    const vol = new IronthornVoxelGrid(26, 100, 12, {
      voxelSizeMeters: vs,
      materialKeys: WEAPON_SHARED_MATERIALS,
    });

    // Tapered black-iron butt-spike grounded at vy = 0..7
    vol.box(12, 0, 5, 13, 3, 6, C.frostSteelEdge, 1);
    vol.box(11, 3, 5, 14, 7, 6, C.blackIron, 1);
    // Smoked ashwood pole shaft (`vy = 8..72`) with spiral leather grips & brass tack bands
    vol.box(11, 8, 5, 14, 72, 6, C.smokedLarch, 0);
    for (const gy of [24, 28, 32, 46, 50, 54]) {
      vol.box(11, gy, 4, 14, gy + 2, 7, C.tannedLeather, 0);
    }
    for (const ry of [23, 35, 45, 57]) {
      vol.box(11, ry, 4, 14, ry, 7, C.brassRivet, 1);
    }
    // Crimson frost-wolf tassel below halberd head
    vol.box(9, 64, 5, 10, 70, 6, C.crimsonTrim, 0);

    // Forged black-iron langet straps & crossbar socket (`vy = 68..80`)
    vol.box(11, 66, 4, 14, 80, 7, C.blackIron, 1);
    vol.box(9, 75, 4, 16, 78, 7, C.forgedSteel, 1);

    // Fullered armor-piercing top spike (`sculptTaperedBlade`, vy = 80..99)
    vol.sculptTaperedBlade({
      cx: 12,
      cz: 5,
      yStart: 80,
      yTip: 98,
      baseHalfW: 3,
      edgeColor: C.frostSteelEdge,
      coreColor: C.forgedSteel,
      fullerColor: C.blackIron,
      matIndex: 1,
    });

    // Broad bearded axe blade (+X, 1-2 voxels thin with razor edge & descending beard hook)
    vol.box(15, 72, 5, 19, 82, 6, C.blackIron, 1);
    vol.sculptThinMembrane(
      { x: 18, y: 84, z: 5 },
      { x: 23, y: 86, z: 5 },
      { x: 22, y: 63, z: 5 },
      { color: C.forgedSteel, edgeColor: C.frostSteelEdge, thickness: 2, matIndex: 1 }
    );

    // Rear curved armor-hooking beak fluke (-X)
    vol.sculptTaperedSpine(
      [
        { x: 10, y: 77, z: 5.5, r: 1.5, color: C.blackIron },
        { x: 6, y: 75, z: 5.5, r: 1.2, color: C.forgedSteel },
        { x: 3, y: 71, z: 5.5, r: 0.75, color: C.frostSteelEdge },
      ],
      { matIndex: 1, stepsPerSeg: 8 }
    );

    return wrapVisualHandle(
      spec.id,
      'weapon_tool',
      vol,
      vs,
      0,
      bounds,
      WEAPON_SHARED_MATERIALS,
      { propMotif: spec.propMotif },
      ctx
    );
  }

  // antler_tagelharpa (`0.016m`, 26 x 48 x 14): hollow spruce soundbox + f-holes + branching frost-deer antler yoke + 4 strings & arched horsehair bow
  const vol = new IronthornVoxelGrid(26, 48, 14, {
    voxelSizeMeters: vs,
    materialKeys: WEAPON_SHARED_MATERIALS,
  });

  // Iron end-pins & carved spruce soundbox (`vy = 0..27`) with hollow chamber & twin f-holes
  vol.box(7, 0, 5, 18, 1, 8, C.blackIron, 1);
  vol.box(6, 2, 4, 19, 27, 9, C.smokedLarch, 0);
  vol.box(7, 3, 9, 18, 26, 9, C.agedPine, 0);
  // Twin recessed f-holes & carved bone bridge + tailpiece
  vol.clearBox(8, 11, 8, 9, 19, 9);
  vol.clearBox(16, 11, 8, 17, 19, 9);
  vol.box(10, 4, 9, 15, 9, 10, C.deepLarch, 0);
  vol.box(10, 14, 9, 15, 15, 10, C.carvedAntler, 0);

  // Branching carved frost-deer antler yoke pillars & crown crossbar (`sculptTaperedSpine`)
  vol.sculptTaperedSpine(
    [
      { x: 7, y: 27, z: 6.5, r: 1.4, color: C.carvedAntler },
      { x: 6, y: 36, z: 6.5, r: 1.2, color: C.carvedAntler },
      { x: 5, y: 44, z: 6.5, r: 0.9, color: C.carvedAntler },
    ],
    { matIndex: 0, stepsPerSeg: 6 }
  );
  vol.sculptTaperedSpine(
    [
      { x: 18, y: 27, z: 6.5, r: 1.4, color: C.carvedAntler },
      { x: 19, y: 36, z: 6.5, r: 1.2, color: C.carvedAntler },
      { x: 20, y: 44, z: 6.5, r: 0.9, color: C.carvedAntler },
    ],
    { matIndex: 0, stepsPerSeg: 6 }
  );
  vol.box(3, 38, 6, 5, 41, 7, C.antlerShade, 0);
  vol.box(20, 38, 6, 22, 41, 7, C.antlerShade, 0);
  vol.box(5, 41, 5, 20, 43, 8, C.antlerShade, 0);

  // Three bass horsehair strings & forged iron tuning pegs
  for (const sx of [10, 12, 15]) {
    vol.box(sx, 43, 6, sx, 45, 7, C.blackIron, 1);
    vol.box(sx, 9, 10, sx, 41, 10, C.frostSteelEdge, 1);
  }

  // Arched horsehair bow resting across the bridge (`vy = 16..19`)
  vol.box(3, 16, 10, 22, 17, 11, C.frostSteelEdge, 1);
  vol.box(3, 17, 11, 6, 18, 12, C.deepLarch, 0);
  vol.box(6, 18, 11, 19, 19, 12, C.agedPine, 0);
  vol.box(19, 17, 11, 22, 18, 12, C.deepLarch, 0);

  return wrapVisualHandle(
    spec.id,
    'weapon_tool',
    vol,
    vs,
    0,
    bounds,
    WEAPON_SHARED_MATERIALS,
    { propMotif: spec.propMotif },
    ctx
  );
}

function createWeaponOrInstrumentEntry(spec) {
  const isHalberd = spec.propMotif === 'bearded_halberd';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.22, y: 0, z: -0.12 }),
    max: Object.freeze({ x: 0.22, y: isHalberd ? 1.8 : 0.76, z: 0.12 }),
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
 * 9-10. Dishes & Tableware (0.015–0.016m, strictly 1 DrawCall & <= 2200v)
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
    // Strictly 1 material key (`matIndex = 0`) -> 1 DrawCall!
    const vol = new IronthornVoxelGrid(24, 18, 22, {
      voxelSizeMeters: vs,
      materialKeys: CULINARY_SHARED_MATERIALS,
    });

    // Smoked-larch trivet coaster + resting carved soup spoon
    vol.box(4, 0, 3, 20, 1, 19, C.deepLarch, 0);
    vol.box(6, 1, 17, 15, 2, 18, C.agedPine, 0);
    vol.box(15, 1, 16, 18, 3, 19, C.smokedLarch, 0);

    // Three cast-iron cauldron legs + hollow rolled-rim iron pot (`vy = 1..13`)
    vol.box(6, 1, 6, 8, 4, 8, C.blackIron, 0);
    vol.box(16, 1, 6, 18, 4, 8, C.blackIron, 0);
    vol.box(11, 1, 13, 13, 4, 15, C.blackIron, 0);
    vol.box(6, 3, 5, 18, 12, 15, C.blackIron, 0);
    vol.box(5, 12, 4, 19, 13, 16, C.forgedSteel, 0);
    vol.clearBox(7, 6, 6, 17, 13, 14);

    // Open-loop square iron ear handles
    vol.box(3, 9, 8, 6, 12, 12, C.forgedSteel, 0);
    vol.box(18, 9, 8, 21, 12, 12, C.forgedSteel, 0);

    // Simmering juniper venison broth + glazed venison chunks, exposed marrow bone, carrots & juniper berries
    vol.box(7, 6, 6, 17, 11, 14, C.venisonBroth, 0);
    vol.box(8, 11, 7, 11, 14, 10, C.venisonChunk, 0);
    vol.box(9, 13, 8, 11, 15, 9, C.venisonGlaze, 0);
    vol.box(13, 11, 10, 16, 14, 13, C.venisonChunk, 0);
    vol.box(14, 14, 11, 16, 16, 12, C.carvedAntler, 0);
    vol.box(13, 11, 7, 15, 13, 9, C.rootCarrot, 0);
    vol.box(9, 11, 11, 11, 13, 13, C.juniperBerry, 0);

    return wrapVisualHandle(
      spec.id,
      'dish_tableware',
      vol,
      vs,
      0,
      bounds,
      CULINARY_SHARED_MATERIALS,
      { entryKind: 'dish' },
      ctx
    );
  }

  // firewater_horn_cup (`0.015m`, 1 DrawCall): slate coaster + wrought-iron cradle stand + curved hollow oxhorn cup + amber rye firewater & rye bread slice
  const vol = new IronthornVoxelGrid(24, 22, 18, {
    voxelSizeMeters: vs,
    materialKeys: CULINARY_SHARED_MATERIALS,
  });

  // Grounded black-granite slate coaster + slice of dark rye bread & juniper sprig
  vol.box(3, 0, 3, 21, 1, 15, C.blackGranite, 0);
  vol.box(14, 1, 10, 19, 4, 14, C.smokedLarch, 0);
  vol.box(15, 3, 11, 18, 5, 13, C.pineHighlight, 0);

  // Wrought black-iron tripod cradle stand
  vol.box(6, 1, 5, 15, 2, 7, C.blackIron, 0);
  vol.box(6, 1, 11, 15, 2, 13, C.blackIron, 0);
  vol.box(8, 2, 6, 11, 9, 12, C.blackIron, 0);
  vol.box(9, 5, 6, 10, 6, 12, C.brassRivet, 0);

  // Sweeping curved oxhorn vessel (`sculptTaperedSpine` from dark horn tip up to wide iron-banded rim)
  vol.sculptTaperedSpine(
    [
      { x: 4, y: 6, z: 9, r: 1.2, color: C.oxhornTip },
      { x: 8, y: 8, z: 9, r: 2.2, color: C.antlerShade },
      { x: 13, y: 13, z: 9, r: 3.1, color: C.oxhornCream },
      { x: 15, y: 18, z: 9, r: 3.6, color: C.oxhornCream },
    ],
    { matIndex: 0, stepsPerSeg: 8 }
  );
  // Riveted iron mouth collar + hollow cup cavity filled with glowing amber rye firewater
  vol.box(12, 17, 6, 18, 19, 12, C.forgedSteel, 0);
  vol.clearBox(13, 16, 7, 17, 20, 11);
  vol.box(13, 16, 7, 17, 18, 11, C.ryeFirewaterAmber, 0);
  vol.box(14, 18, 8, 16, 19, 10, C.firewaterGlow, 0);

  return wrapVisualHandle(
    spec.id,
    'dish_tableware',
    vol,
    vs,
    0,
    bounds,
    CULINARY_SHARED_MATERIALS,
    { entryKind: 'dish' },
    ctx
  );
}

function createDishEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.2, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.2, y: 0.32, z: 0.18 }),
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
 * 11. Rank-A Relic: Black-Iron Marshal Tally Seal (0.016m V2 Sculpted)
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
  const vol = new IronthornVoxelGrid(22, 22, 26, {
    voxelSizeMeters: vs,
    materialKeys: RELIC_SHARED_MATERIALS,
  });

  // 4-tier molded black-granite & crimson-velvet appraisal pedestal with brass corner shoes
  vol.box(2, 0, 2, 19, 1, 23, C.blackGranite, 0);
  for (const [cx, cz] of [[2, 2], [18, 2], [2, 22], [18, 22]]) {
    vol.box(cx, 0, cz, cx + 1, 1, cz + 1, C.brassRivet, 1);
  }
  vol.box(3, 2, 3, 18, 4, 22, C.graniteHighlight, 0);
  vol.box(8, 2, 22, 13, 4, 23, C.brassRivet, 1);
  vol.box(4, 5, 4, 17, 5, 21, C.crimsonTrim, 0);

  // Interlocking split black-iron bastion tally base (`vy = 6..9`) with sawtooth tally seam
  vol.box(5, 6, 5, 10, 9, 20, C.blackIron, 0);
  vol.box(11, 6, 5, 16, 9, 20, C.slateWoolShade, 0);
  for (let vz = 6; vz <= 19; vz += 2) {
    vol.set(10, 9, vz, C.frostSteelEdge, 1);
    vol.set(11, 9, vz + 1, C.brassRivet, 1);
  }

  // Sculpted crouching armored iron-wolf crest (`vy = 10..20`) with paws, arched chest, pricked ears & crenellated spine
  vol.box(6, 9, 15, 8, 11, 19, C.forgedSteel, 1);
  vol.box(13, 9, 15, 15, 11, 19, C.forgedSteel, 1);
  vol.sculptTaperedSpine(
    [
      { x: 10.5, y: 12, z: 7, r: 3.0, color: C.blackIron },
      { x: 10.5, y: 13.5, z: 13, r: 3.4, color: C.blackIron },
      { x: 10.5, y: 16, z: 17, r: 2.6, color: C.graniteHighlight },
    ],
    { matIndex: 0, stepsPerSeg: 8 }
  );
  // Snarling wolf muzzle, pricked ears & glowing brass/frost-rune eyes
  vol.box(9, 14, 18, 12, 17, 21, C.blackIron, 0);
  vol.box(7, 17, 15, 8, 20, 17, C.forgedSteel, 1);
  vol.box(13, 17, 15, 14, 20, 17, C.forgedSteel, 1);
  vol.set(8, 16, 19, C.beaconEmber, 1);
  vol.set(13, 16, 19, C.beaconEmber, 1);

  // Crenellated dorsal bastion teeth along the wolf's spine
  for (const rz of [8, 11, 14]) {
    vol.box(10, 16, rz, 11, 18, rz + 1, C.frostSteelEdge, 1);
  }

  return wrapVisualHandle(
    spec.id,
    'relic',
    vol,
    vs,
    0,
    bounds,
    RELIC_SHARED_MATERIALS,
    { requiredGuildPlateRank: spec.requiredGuildPlateRank },
    ctx
  );
}

function createRelicEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.21 }),
    max: Object.freeze({ x: 0.18, y: 0.34, z: 0.21 }),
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
 * 12. Companion Pet: Frostspine Watch Mastiff (0.044m V2 Organic Sculpted)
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
  const coatDark = shadeColorHex(pal.primary, 0.78);
  const vol = new IronthornVoxelGrid(22, 24, 34, {
    voxelSizeMeters: vs,
    materialKeys: PET_SHARED_MATERIALS,
  });

  // 1. Articulated forelegs & flexed-hock hindlegs with digitigrade paws & claws grounded at vy = 0
  for (const lx of [6, 13]) {
    // Forepaw + claws + foreleg knee + muscular shoulder
    vol.box(lx, 0, 20, lx + 2, 1, 23, pal.secondary, 0);
    vol.set(lx, 0, 24, pal.nose, 0);
    vol.set(lx + 2, 0, 24, pal.nose, 0);
    vol.box(lx, 2, 20, lx + 2, 5, 22, pal.primary, 0);
    vol.box(lx, 6, 19, lx + 2, 10, 22, coatDark, 0);

    // Hindpaw + angled hock joint + muscular haunch
    vol.box(lx, 0, 8, lx + 2, 1, 11, pal.secondary, 0);
    vol.set(lx + 1, 0, 12, pal.nose, 0);
    vol.box(lx, 2, 7, lx + 2, 5, 9, pal.primary, 0);
    vol.box(lx, 6, 8, lx + 2, 11, 12, pal.primary, 0);
  }

  // 2. Deep muscular chest, tucked waist & arched neck (`sculptTaperedSpine`, zero random speckles!)
  vol.sculptTaperedSpine(
    [
      { x: 10.5, y: 12, z: 8, rx: 3.6, ry: 3.4, rz: 3.4, color: pal.primary },
      { x: 10.5, y: 12.2, z: 14, rx: 4.0, ry: 3.8, rz: 4.0, color: pal.primary },
      { x: 10.5, y: 13.0, z: 20, rx: 4.6, ry: 4.4, rz: 4.2, color: coatDark },
      { x: 10.5, y: 16.2, z: 24, rx: 3.6, ry: 3.6, rz: 3.2, color: pal.accent },
    ],
    { matIndex: 0, stepsPerSeg: 10 }
  );
  // Light chest blaze & layered shaggy winter shoulder ruff
  vol.box(9, 9, 21, 12, 14, 25, pal.secondary, 0);
  vol.ellipsoid(10.5, 15.0, 21.5, 5.2, 3.8, 3.4, pal.accent, 0);

  // 3. Spiked iron-riveted anti-wolf leather collar (`matIndex = 1`)
  vol.box(6, 14, 22, 15, 17, 25, pal.gear, 1);
  for (const [sx, sy] of [[5, 15], [16, 15], [7, 18], [14, 18], [10, 19], [11, 19]]) {
    vol.set(sx, sy, 24, pal.hardware, 1);
  }

  // 4. Broad mastiff skull, heavy jowls, two-tone eyes (pupil + amber iris), folded guard ears & nose
  vol.ellipsoid(10.5, 18.0, 26.8, 3.5, 3.0, 3.2, pal.primary, 0);
  vol.box(8, 15, 28, 13, 18, 31, pal.accent, 0);
  vol.box(8, 14, 27, 9, 16, 30, coatDark, 0);
  vol.box(12, 14, 27, 13, 16, 30, coatDark, 0);
  vol.box(10, 17, 31, 11, 18, 32, pal.nose, 0);
  // Two-tone eyes (amber iris + dark brow/pupil)
  vol.set(8, 19, 29, pal.eye, 0);
  vol.set(7, 19, 29, pal.nose, 0);
  vol.set(13, 19, 29, pal.eye, 0);
  vol.set(14, 19, 29, pal.nose, 0);
  // Alert folded guard ears
  vol.box(6, 17, 25, 7, 21, 28, pal.accent, 0);
  vol.box(14, 17, 25, 15, 21, 28, pal.accent, 0);

  // 5. Thick curved plumed tail (`sculptTaperedSpine`)
  vol.sculptTaperedSpine(
    [
      { x: 10.5, y: 13, z: 7, r: 1.6, color: pal.primary },
      { x: 10.5, y: 15, z: 4, r: 1.8, color: coatDark },
      { x: 10.5, y: 18, z: 2, r: 1.3, color: pal.secondary },
    ],
    { matIndex: 0, stepsPerSeg: 8 }
  );

  return wrapVisualHandle(
    spec.id,
    'pet',
    vol,
    vs,
    0,
    bounds,
    PET_SHARED_MATERIALS,
    { coatPaletteIndex: palIdx, sizeTier: spec.sizeTier, rigCategory: spec.rigCategory },
    ctx
  );
}

function createMastiffEntry(spec) {
  const vs = spec.voxelSizeMeters;
  const bounds = Object.freeze({
    min: Object.freeze({ x: round3(-11 * vs), y: 0, z: round3(-17 * vs) }),
    max: Object.freeze({ x: round3(11 * vs), y: round3(22 * vs), z: round3(17 * vs) }),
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
  return Object.freeze(
    [
      ...IRONTHORN_BUILDING_SPECS.map((spec, idx) => createBuildingEntry(spec, idx)),
      ...IRONTHORN_FURNISHING_SPECS.map((spec) => createFurnishingEntry(spec)),
      ...IRONTHORN_GARMENT_SPECS.map((spec) => createGarmentEntry(spec)),
      ...IRONTHORN_WEAPON_INSTRUMENT_SPECS.map((spec) => createWeaponOrInstrumentEntry(spec)),
      ...IRONTHORN_DISH_SPECS.map((spec) => createDishEntry(spec)),
      createRelicEntry(IRONTHORN_RELIC_SPEC),
      createMastiffEntry(IRONTHORN_PET_SPEC),
    ].map((entry) => upgradeIronthornEntry(entry))
  );
}

const IRONTHORN_ENTRIES = buildAllIronthornEntries();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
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

const _PHASE2_OVERRIDES = Object.freeze({
  c3_it_inst_antler_bowed_tagelharpa: Object.freeze({ mod: _p3Mod0, vs: 0.007, span: Object.freeze([72, 104, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.224, y: 0.0, z: -0.0525 }), max: Object.freeze({ x: 0.224, y: 0.707, z: 0.0525 }) }) }),
  c3_it_pet_frostspine_watch_mastiff: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.27, y: 0.0, z: -0.68 }), max: Object.freeze({ x: 0.27, y: 0.98, z: 0.68 }) }) }),
  c3_it_wep_blackiron_bearded_halberd: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([64, 256, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.052 }), max: Object.freeze({ x: 0.196, y: 2.04, z: 0.052 }) }) }),
  c3_it_bld_crenellated_signal_watchhouse: Object.freeze({ mod: _p3s2Mod0, vs: 0.0625, span: Object.freeze([169, 204, 137]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2813, y: -1, z: -4.2813 }), max: Object.freeze({ x: 5.2813, y: 11.75, z: 4.2813 }) }), kineticParts: [{"id": "south_signal_lantern_pendulum", "node": "watchhouse_signal_lantern_arm", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [-1.04, 7.84, 3.52], "amplitudeRad": 0.14, "speedRadPerSec": 1.5}, {"id": "beacon_gantry_alarm_bell", "node": "watchhouse_alarm_bell", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [3.36, 8.64, -2.16], "amplitudeRad": 0.22, "speedRadPerSec": 2.1}, {"id": "turret_ironthorn_weathervane", "node": "watchhouse_ironthorn_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [3.36, 9.76, -2.16], "speedRadPerSec": 0.4}], furnishingMeta: {"category": "crenellated_signal_watchhouse", "stories": 3, "floors": 3, "interactionSockets": [{"id": "sock_south_portcullis_portal", "kind": "portal", "position": {"x": -1.04, "y": 0.16, "z": 3.52}, "approachLocal": {"position": {"x": -1.04, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": -1.04, "y": 0.16, "z": 3.36}}, "exitLocal": {"position": {"x": -1.04, "y": 0.16, "z": 2.4}}, "facingDeg": 180}, {"id": "sock_signal_lantern_crane", "kind": "control", "position": {"x": -1.04, "y": 6.48, "z": 2.4}, "approachLocal": {"position": {"x": -1.04, "y": 6.48, "z": 1.92}}, "contactLocal": {"position": {"x": -1.04, "y": 6.48, "z": 2.56}}, "exitLocal": {"position": {"x": -1.04, "y": 6.48, "z": 1.92}}, "facingDeg": 0}, {"id": "sock_alarm_bell_rope", "kind": "control", "position": {"x": 2.72, "y": 6.48, "z": -2.16}, "approachLocal": {"position": {"x": 2.24, "y": 6.48, "z": -2.16}}, "contactLocal": {"position": {"x": 2.8, "y": 6.48, "z": -2.16}}, "exitLocal": {"position": {"x": 2.24, "y": 6.48, "z": -2.16}}, "facingDeg": 90}, {"id": "sock_turret_vane_gauge", "kind": "control", "position": {"x": 3.36, "y": 6.48, "z": -1.12}, "approachLocal": {"position": {"x": 3.36, "y": 6.48, "z": -0.64}}, "contactLocal": {"position": {"x": 3.36, "y": 6.48, "z": -1.28}}, "exitLocal": {"position": {"x": 3.36, "y": 6.48, "z": -0.64}}, "facingDeg": 180}, {"id": "sock_frontier_dispatch_board", "kind": "inspect", "position": {"x": -2.48, "y": 0.16, "z": 3.84}, "approachLocal": {"position": {"x": -2.48, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": -2.48, "y": 0.16, "z": 3.68}}, "exitLocal": {"position": {"x": -2.48, "y": 0.16, "z": 4.32}}, "facingDeg": 180}]} }),
  c3_it_bld_smoked_larch_pelt_storehouse: Object.freeze({ mod: _p45Mod0, vs: 0.0625, span: Object.freeze([179, 166, 133]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: -1, z: -4.1563 }), max: Object.freeze({ x: 5.5938, y: 9.375, z: 4.1563 }) }), kineticParts: _p45Mod0.kineticParts, furnishingMeta: _p45Mod0.furnishingMeta }),
  c3_it_dish_juniper_venison_iron_cauldron: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 44, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.141 }), max: Object.freeze({ x: 0.141, y: 0.222, z: 0.141 }) }) }),
  c3_it_dish_spiced_rye_firewater_horn_cup: Object.freeze({ mod: _p45Mod2, vs: 0.006, span: Object.freeze([62, 40, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.162, y: 0.198, z: 0.096 }) }) }),
  c3_it_furn_ironbound_pine_feast_bench_table: Object.freeze({ mod: _p45Mod3, vs: 0.016, span: Object.freeze([132, 86, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0.0, z: -0.64 }), max: Object.freeze({ x: 0.96, y: 1.328, z: 0.64 }) }) }),
  c3_it_relic_unyielding_bastion_iron_seal: Object.freeze({ mod: _p45Mod4, vs: 0.008, span: Object.freeze([48, 38, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.164, y: 0.0, z: -0.1 }), max: Object.freeze({ x: 0.164, y: 0.296, z: 0.1 }) }) }),
  c3_it_furn_wolfpelt_bunk_alcove_bed: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([88, 116, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0, z: -1.04 }), max: Object.freeze({ x: 0.88, y: 2.32, z: 1.04 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c3_it_garment_frostwolf_collar_greatcoat.js';
import * as _w9cMod1 from '../../wardrobe/wave9c_v2/c3_it_garment_ironthorn_brigandine_greaves.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c3_it_garment_frostwolf_collar_greatcoat: _w9cMod0,
  c3_it_garment_ironthorn_brigandine_greaves: _w9cMod1,
});
export const pack = applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES);

export default pack;
