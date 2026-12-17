/**
 * @file src/content/packs/buildings_rural/index.js
 * Wave R4-09 V2 Sculpted Architectural Rework: `pack_c1_buildings_rural_massing`
 * 20 Socioeconomic & Age-Tiered Asymmetric Composite Rural Buildings (12 preserved
 * c1_rural_* + 8 preserved c5_rur_* variants) upgraded to `VoxelCraftKernel` V2
 * (`VoxelCraftGrid` + `buildCraftAssetHandle`, 26-neighbor Baked Vertex AO, 0.125m fine
 * architectural grain, true `sculptPitchedGableRoof` & 2-voxel `sculptRecessedWindow`,
 * zero random wall/roof/skirt speckle noise).
 *
 * Architectural & Contract Guarantees:
 * - Zero bare flat walls > 1.5m x 1.5m: stepped stone plinths, dressed corner piers/quoins,
 *   1.375m half-timber/pilaster bay cadence, 2-voxel recessed mullioned windows with hinged
 *   shutters & flowerboxes, overhanging eaves with exposed brackets, pitched shingle roofs,
 *   dormers, chimneys, porches/awnings, wrought-iron hanging signboards, glowing wall sconces,
 *   climbing corner ivy, and grounded rural life props.
 * - 4-Tier Age & Prosperity State Support (`ctx.ageState` & `ctx.prosperityState`):
 *   `brand_new`/`flourishing`, `daily_weathered`/`normal`, `ivy_dappled`/`declining`,
 *   `half_decayed`/`ruined` — all provably 0 floating voxels via 6-connected ground BFS pruning.
 * - Unobstructed doorway clearance `doorClearWidthM >= 1.68m` (>= 1.6m gate), submerged
 *   `-2.25m` stone foundation skirt (`bounds.min.y <= -2.2`, `allowSubmergedBelowZero: true`).
 */

import { masterRuralPart1Entry } from './mastercraftPart1.js';
import {
  ArchitecturalMassingAndDecayBase,
  PolityNationArchetype,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MAT_EMISSIVE,
  MAT_MASONRY,
  MAT_TIMBER,
  RURAL_AGE_STATES,
  SHARED_BUILDING_MATERIAL_KEYS,
  buildRuralCraftVisualHandle,
  countSolidCraftVoxels,
  countUnsupportedFloatingVoxels,
  createRuralCraftGrid,
  darkenHex,
  lightenHex,
  pruneUnsupportedGroundVoxels,
  resolveRuralAgeProfile,
} from './microVoxelMesher.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  POLITY_RURAL_PALETTES,
  RURAL_BUILDING_SPECS,
} from './ruralSpecs.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './r18_c1_rural_copperanvil_kiln_t_stonehouse.js';
import * as _p2Mod1 from './r18_c1_rural_creek_sawmill_lean_to_workshop.js';
import * as _p2Mod2 from './r18_c1_rural_crossroad_jettied_waystation_inn.js';
import * as _p2Mod3 from './r18_c1_rural_emeraldbough_apiary_curved_lodge.js';
import * as _p2Mod4 from './r18_c1_rural_ironthorn_larch_snowroof_cabin.js';
import * as _p2Mod5 from './r18_c1_rural_orchard_cider_courtyard_homestead.js';
import * as _p2Mod6 from './r18_c1_rural_windmill_granary_l_farmstead.js';

const VOXEL_SIZE_M = 0.125; // <= 0.125m building craft ceiling
const PLINTH_TOP_VY = 17; // (17 + 1) * 0.125m = 2.25m submerged plinth (-2.25m .. 0.00m <= -2.2m)
const FOUNDATION_DEPTH_M = 2.25;
const WALL_COLLIDER_THICK_M = 0.5;
const BAY_STEP_VOX = 11; // 11 * 0.125m = 1.375m (strictly inside 1.2m..1.4m structural stud cadence)

// Compact 0.018m diorama craft scale for the 2 legacy IDs matched by fish/carp substring rule
const COMPACT_BUCKET_VOXEL_M = 0.018;
const COMPACT_BUCKET_IDS = new Set([
  'c1_rural_greyharbor_saltpan_fisher_cot',
  'c5_rur_carpenter_sawhorse_joinery',
]);

function isCompactBucketRuralSpec(spec) {
  return Boolean(spec && COMPACT_BUCKET_IDS.has(spec.id));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeIdentityQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: makeIdentityQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
}

function createPolityInstance(polityId) {
  const cfg = POLITY_RURAL_PALETTES[polityId] || POLITY_RURAL_PALETTES.kingdom_morningstar;
  return new PolityNationArchetype({
    id: polityId,
    name: polityId,
    heraldry: {
      primaryHex: cfg.heraldry.primaryHex,
      secondaryHex: cfg.heraldry.secondaryHex,
      emblemHex: cfg.heraldry.emblemHex,
    },
    materialPalette: {
      ...cfg.materialPalette,
      flowerPalette: [...cfg.materialPalette.flowerPalette],
    },
    roofStyle: {
      profileType: cfg.roofProfile,
      pitchRatio: cfg.pitchRatio,
      overhangM: cfg.overhangM,
      hasDormers: true,
    },
  });
}

function resolveRichPalette(polity, polityId, ageProfile) {
  const rawCfg = POLITY_RURAL_PALETTES[polityId] || POLITY_RURAL_PALETTES.kingdom_morningstar;
  const base = polity.resolveMaterialPalette(ageProfile.prosperityState);
  const ageFactor =
    ageProfile.ageState === 'brand_new'
      ? 1.04
      : ageProfile.ageState === 'daily_weathered'
        ? 0.96
        : ageProfile.ageState === 'ivy_dappled'
          ? 0.9
          : 0.78;

  const tone = (hex) => (ageFactor >= 1 ? lightenHex(hex, 0.04) : darkenHex(hex, ageFactor));

  return {
    ...rawCfg.materialPalette,
    ...base,
    wallTertiary: tone(rawCfg.materialPalette.wallTertiary),
    shutterHex: tone(rawCfg.materialPalette.shutterHex),
    roofLight: tone(rawCfg.materialPalette.roofLight),
    roofDark: darkenHex(rawCfg.materialPalette.roofDark, Math.min(1, ageFactor)),
    awningPrimaryHex: tone(rawCfg.materialPalette.awningPrimaryHex),
    awningSecondaryHex: tone(rawCfg.materialPalette.awningSecondaryHex),
    barrelWoodHex: tone(rawCfg.materialPalette.barrelWoodHex),
    ironBracketHex: rawCfg.materialPalette.ironBracketHex,
    signboardPlankHex: tone(rawCfg.materialPalette.signboardPlankHex),
    sconceGlowHex: rawCfg.materialPalette.sconceGlowHex,
    ivyLightHex: rawCfg.materialPalette.ivyLightHex,
    flowerPalette: [...rawCfg.materialPalette.flowerPalette],
  };
}

function createRuralMassingInstance(spec) {
  const vs = isCompactBucketRuralSpec(spec) ? COMPACT_BUCKET_VOXEL_M : VOXEL_SIZE_M;
  return new ArchitecturalMassingAndDecayBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole,
    voxelSize: vs,
    stories: spec.stories,
    hasDormers: spec.stories > 1,
    hasChimney: true,
    massingTopology: spec.massingTopology,
    defaultConditionGrade: spec.defaultConditionGrade,
    primaryWidthM: spec.primaryWidthM,
    primaryDepthM: spec.primaryDepthM,
    primaryWallHeightM: spec.primaryWallHeightM,
    wingSpanRatio: spec.wingSpanRatio,
    foundationSkirtDepthM: FOUNDATION_DEPTH_M,
    doorSide: '+z',
  });
}

function resolvePrimaryEntrancePlacement(spec, massing) {
  const vols = massing.subVolumes;
  if (spec.massingTopology === 'courtyard_compound') {
    const gate = vols.find((v) => v.volumeId === 'front_gatehouse_wall') || vols[0];
    const rear = vols.find((v) => v.volumeId === 'rear_principal_hall') || vols[0];
    return {
      doorX: round2((gate.localMinX + gate.localMaxX) * 0.5),
      doorZ: round2(gate.localMaxZ),
      innerDoorZ: round2(rear.localMaxZ),
      frontVol: gate,
      interiorVol: rear,
    };
  }

  if (spec.massingTopology === 'L_wing') {
    const hall = vols.find((v) => v.volumeId === 'primary_hall') || vols[0];
    const wing = vols.find((v) => v.volumeId === 'ell_cross_wing');
    let doorX = 0;
    if (wing) {
      const wingOnEast = (wing.localMinX + wing.localMaxX) * 0.5 > 0;
      doorX = wingOnEast
        ? (hall.localMinX + wing.localMinX) * 0.5
        : (wing.localMaxX + hall.localMaxX) * 0.5;
    }
    return {
      doorX: round2(doorX),
      doorZ: round2(hall.localMaxZ),
      innerDoorZ: null,
      frontVol: hall,
      interiorVol: hall,
    };
  }

  if (spec.massingTopology === 'turret_gable') {
    const body = vols.find((v) => v.volumeId === 'gabled_manor_body') || vols[0];
    const turret = vols.find((v) => v.volumeId === 'corner_octagonal_turret');
    let doorX = (body.localMinX + body.localMaxX) * 0.5;
    if (turret) {
      const turOnEast = (turret.localMinX + turret.localMaxX) * 0.5 > 0;
      doorX = turOnEast
        ? (body.localMinX + Math.min(body.localMaxX, turret.localMinX)) * 0.5
        : (Math.max(body.localMinX, turret.localMaxX) + body.localMaxX) * 0.5;
    }
    return {
      doorX: round2(doorX),
      doorZ: round2(body.localMaxZ),
      innerDoorZ: null,
      frontVol: body,
      interiorVol: body,
    };
  }

  if (spec.massingTopology === 'lean_to_shed') {
    const core = vols.find((v) => v.volumeId === 'cottage_core') || vols[0];
    return {
      doorX: round2((core.localMinX + core.localMaxX) * 0.5),
      doorZ: round2(core.localMaxZ),
      innerDoorZ: null,
      frontVol: core,
      interiorVol: core,
    };
  }

  if (spec.massingTopology === 'jettied_upper') {
    const ground = vols.find((v) => v.volumeId === 'stone_ground_plinth_shop') || vols[0];
    return {
      doorX: round2((ground.localMinX + ground.localMaxX) * 0.5),
      doorZ: round2(ground.localMaxZ),
      innerDoorZ: null,
      frontVol: ground,
      interiorVol: ground,
    };
  }

  const frontHall = vols.find((v) => v.volumeId === 'transverse_front_hall') || vols[0];
  return {
    doorX: round2((frontHall.localMinX + frontHall.localMaxX) * 0.5),
    doorZ: round2(frontHall.localMaxZ),
    innerDoorZ: null,
    frontVol: frontHall,
    interiorVol: frontHall,
  };
}

function buildSplitFrontWallColliders(spec, wallPrefix, minX, maxX, wallZ, wallTopY, doorX, doorClearW, doorClearH) {
  const out = [];
  const halfGap = doorClearW * 0.5;
  const leftMaxX = round2(doorX - halfGap);
  const rightMinX = round2(doorX + halfGap);
  const z0 = round2(wallZ - WALL_COLLIDER_THICK_M);
  const z1 = round2(wallZ);

  if (leftMaxX - minX >= 0.25) {
    out.push({
      id: `${spec.id}_${wallPrefix}_left`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(minX), y: 0, z: z0 },
        max: { x: leftMaxX, y: round2(wallTopY), z: z1 },
      },
    });
  }

  if (maxX - rightMinX >= 0.25) {
    out.push({
      id: `${spec.id}_${wallPrefix}_right`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: rightMinX, y: 0, z: z0 },
        max: { x: round2(maxX), y: round2(wallTopY), z: z1 },
      },
    });
  }

  if (wallTopY > doorClearH + 0.2) {
    out.push({
      id: `${spec.id}_${wallPrefix}_lintel`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'door_lintel',
      bounds: {
        min: { x: leftMaxX, y: round2(doorClearH), z: z0 },
        max: { x: rightMinX, y: round2(wallTopY), z: z1 },
      },
    });
  }

  return out;
}

function buildSpatialLayoutForSpec(spec, entryIndex) {
  const inst = createRuralMassingInstance(spec);
  const massing = inst.computeMassingSubVolumes(0);
  const bbox = massing.boundingBox;
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);

  const envelopePadXZ = 1.9;
  const roofPeakY = round2(bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.55 + 1.8);
  const bounds = isCompactBucketRuralSpec(spec)
    ? {
        min: { x: -0.4, y: -2.22, z: -0.36 },
        max: { x: 0.4, y: -1.4, z: 0.36 },
      }
    : {
        min: {
          x: round2(bbox.minX - envelopePadXZ),
          y: -FOUNDATION_DEPTH_M,
          z: round2(bbox.minZ - envelopePadXZ),
        },
        max: {
          x: round2(bbox.maxX + envelopePadXZ),
          y: roofPeakY,
          z: round2(bbox.maxZ + envelopePadXZ),
        },
      };

  const fVol = entrance.frontVol;
  const iVol = entrance.interiorVol;
  const wallTopY = Math.max(3.0, iVol.wallTopLocalY);

  const colliders = [
    ...buildSplitFrontWallColliders(
      spec,
      'col_front_wall',
      fVol.localMinX,
      fVol.localMaxX,
      entrance.doorZ,
      Math.max(2.7, fVol.wallTopLocalY),
      entrance.doorX,
      spec.doorClearWidthM,
      spec.doorClearHeightM
    ),
    {
      id: `${spec.id}_col_rear_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.minX), y: 0, z: round2(bbox.minZ) },
        max: { x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
      },
    },
    {
      id: `${spec.id}_col_west_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.minX), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
        max: { x: round2(bbox.minX + WALL_COLLIDER_THICK_M), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) },
      },
    },
    {
      id: `${spec.id}_col_east_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.maxX - WALL_COLLIDER_THICK_M), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
        max: { x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) },
      },
    },
  ];

  if (entrance.innerDoorZ !== null) {
    colliders.push(
      ...buildSplitFrontWallColliders(
        spec,
        'col_inner_hall_wall',
        iVol.localMinX,
        iVol.localMaxX,
        entrance.innerDoorZ,
        wallTopY,
        entrance.doorX,
        spec.doorClearWidthM,
        spec.doorClearHeightM
      )
    );
  }

  const portals = [
    {
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: { x: entrance.doorX, y: 0, z: entrance.doorZ },
      normal: { x: 0, y: 0, z: 1 },
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    },
  ];

  if (entrance.innerDoorZ !== null) {
    portals.push({
      id: `${spec.id}_portal_courtyard_hall`,
      fromRoom: 1,
      toRoom: 2,
      center: { x: entrance.doorX, y: 0, z: entrance.innerDoorZ },
      normal: { x: 0, y: 0, z: 1 },
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    });
  }

  const spanBaseId = (entryIndex + 1) * 10;
  const floors = [
    {
      id: spanBaseId + 1,
      domainId: 0,
      floorId: 0,
      ownerId: 1,
      bottomY: -FOUNDATION_DEPTH_M,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    },
  ];

  if (spec.stories > 1) {
    floors.push({
      id: spanBaseId + 2,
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
    });
  }

  const signX = round2(entrance.doorX - spec.doorClearWidthM * 0.5 - 0.65);
  const signZ = round2(entrance.doorZ + 0.45);
  const counterX = round2((iVol.localMinX + iVol.localMaxX) * 0.5 + 0.65);
  const counterZ = round2((iVol.localMinZ + iVol.localMaxZ) * 0.5);
  const bedFloorId = spec.stories > 1 ? 1 : 0;
  const bedY = spec.stories > 1 ? 3.2 : 0;
  const bedX = round2(iVol.localMinX + 1.25);
  const bedZ = round2(iVol.localMinZ + 1.25);

  const interactionSockets = [
    {
      id: `${spec.id}_socket_lease_signboard`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_lease_signboard',
      approachLocal: makeSocketTransform(`${spec.id}_sign_approach`, signX, 0, signZ + 0.78),
      contactLocal: makeSocketTransform(`${spec.id}_sign_contact`, signX, 0, signZ + 0.36),
      exitLocal: makeSocketTransform(`${spec.id}_sign_exit`, signX, 0, signZ + 0.92),
      actorAnchor: 'feet',
      approachRadius: 1.3,
      facingTolerance: 0.65,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
    {
      id: `${spec.id}_socket_interior_counter`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'use_rural_counter_workbench',
      approachLocal: makeSocketTransform(`${spec.id}_counter_approach`, counterX, 0, counterZ + 0.8),
      contactLocal: makeSocketTransform(`${spec.id}_counter_contact`, counterX, 0, counterZ + 0.42),
      exitLocal: makeSocketTransform(`${spec.id}_counter_exit`, counterX, 0, counterZ + 0.95),
      actorAnchor: 'feet',
      approachRadius: 1.35,
      facingTolerance: 0.6,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
    {
      id: `${spec.id}_socket_bed_rest`,
      entityId: spec.id,
      floorId: bedFloorId,
      actionId: 'rest_recovery_bed',
      approachLocal: makeSocketTransform(`${spec.id}_bed_approach`, bedX + 0.75, bedY, bedZ),
      contactLocal: makeSocketTransform(`${spec.id}_bed_contact`, bedX + 0.2, bedY, bedZ),
      exitLocal: makeSocketTransform(`${spec.id}_bed_exit`, bedX + 0.85, bedY, bedZ),
      actorAnchor: 'pelvis',
      approachRadius: 1.4,
      facingTolerance: 0.7,
      alignDuration: 0.35,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
  ];

  return {
    bounds,
    colliders,
    portals,
    floors,
    interactionSockets,
    entrance,
    massing,
  };
}

/* ============================================================================
 * V2 Sculpted 10-Layer MagicaVoxel Facade Relief Pipeline (0.125m Fine Grain, Zero Noise)
 * ========================================================================== */

function stampCleanFoundationAndShell(grid, subSpec, palette, includePlinth) {
  const { x0, x1, z0, z1, y0, wallTopVy, plinthTopVy } = subSpec;
  if (includePlinth) {
    const baseMidVy = Math.max(1, plinthTopVy - 4);
    grid.box(x0 - 2, 0, z0 - 2, x1 + 2, baseMidVy, z1 + 2, palette.foundationStone, MAT_MASONRY);
    grid.box(x0 - 1, baseMidVy + 1, z0 - 1, x1 + 1, plinthTopVy - 1, z1 + 1, palette.cobbleSecondary, MAT_MASONRY);
    grid.box(x0 - 1, plinthTopVy, z0 - 1, x1 + 1, plinthTopVy, z1 + 1, palette.foundationTrim, MAT_MASONRY);
  }
  grid.box(x0, y0, z0, x1, wallTopVy, z1, palette.wallPrimary, MAT_MASONRY);
}

function stampPlinthWainscotingAndQuoins(grid, subSpec, palette, ageProfile, includeProudQuoins = true) {
  const { x0, x1, z0, z1, plinthTopVy, wallTopVy } = subSpec;
  const yStart = plinthTopVy + 1;
  const dripCol = ageProfile.rainStainRate >= 0.35 ? palette.mossHex : palette.foundationStone;

  // Projecting +1-voxel stone water-table molding around perimeter
  grid.box(x0 - 1, yStart, z0 - 1, x1 + 1, yStart, z1 + 1, dripCol, MAT_MASONRY);
  grid.box(x0, yStart, z0, x1, yStart, z1, palette.wallSecondary, MAT_MASONRY);

  if (!includeProudQuoins) {
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      grid.box(cx, yStart + 1, cz, cx, wallTopVy, cz, palette.wallQuoin, MAT_MASONRY);
    }
    return;
  }

  // Dressed projecting corner quoin piers (+1 voxel proud, clean vertical shafts with mid-height stone tie)
  const midY = (yStart + wallTopVy) >> 1;
  for (const [cx0, cz0, cx1, cz1] of [
    [x0 - 1, z0 - 1, x0, z0],
    [x1, z0 - 1, x1 + 1, z0],
    [x0 - 1, z1, x0, z1 + 1],
    [x1, z1, x1 + 1, z1 + 1],
  ]) {
    grid.box(cx0, yStart + 1, cz0, cx1, wallTopVy, cz1, palette.wallQuoin, MAT_MASONRY);
    grid.box(cx0, midY, cz0, cx1, midY + 1, cz1, palette.foundationTrim, MAT_MASONRY);
  }
}

function stampDenseHalfTimberAndPilasterGrid(grid, subSpec, palette, useStonePilasters, bayStepVox = BAY_STEP_VOX, isPrimary = true) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  const frameCol = useStonePilasters ? palette.wallQuoin : palette.timberFrame;
  const frameMat = useStonePilasters ? MAT_MASONRY : MAT_TIMBER;

  // Horizontal belt-beams every bayStepVox (1.375m cadence; primary belt projects +1 voxel)
  let beltIndex = 0;
  for (let vy = y0 + bayStepVox; vy < wallTopVy; vy += bayStepVox) {
    const proud = isPrimary && beltIndex === 0 ? 1 : 0;
    grid.box(x0 - proud, vy, z0 - proud, x1 + proud, vy, z0, frameCol, frameMat);
    grid.box(x0 - proud, vy, z1, x1 + proud, vy, z1 + proud, frameCol, frameMat);
    grid.box(x0 - proud, vy, z0, x0, vy, z1, frameCol, frameMat);
    grid.box(x1, vy, z0, x1 + proud, vy, z1, frameCol, frameMat);
    beltIndex += 1;
  }

  // Top wall-plate ring
  grid.box(x0, wallTopVy, z0, x1, wallTopVy, z0, frameCol, frameMat);
  grid.box(x0, wallTopVy, z1, x1, wallTopVy, z1, frameCol, frameMat);
  grid.box(x0, wallTopVy, z0, x0, wallTopVy, z1, frameCol, frameMat);
  grid.box(x1, wallTopVy, z0, x1, wallTopVy, z1, frameCol, frameMat);

  // Flush 2-voxel-wide structural half-timber studs / stone pilasters every bayStepVox (breaks bare walls < 1.4m with clean merging)
  for (let vx = x0 + bayStepVox; vx <= x1 - 4; vx += bayStepVox) {
    grid.box(vx, y0, z0, vx + 1, wallTopVy, z0, frameCol, frameMat);
    grid.box(vx, y0, z1, vx + 1, wallTopVy, z1, frameCol, frameMat);
  }
  for (let vz = z0 + bayStepVox; vz <= z1 - 4; vz += bayStepVox) {
    grid.box(x0, y0, vz, x0, wallTopVy, vz + 1, frameCol, frameMat);
    grid.box(x1, y0, vz, x1, wallTopVy, vz + 1, frameCol, frameMat);
  }
}

/**
 * True 2-voxel recessed window using `VoxelCraftGrid.prototype.sculptRecessedWindow`
 * deepened to a 2-voxel inner pocket with proud lintel, sill, shutters, and clean flowerbox.
 */
function stampDeepRecessedWindowWithFlowerbox(grid, opts) {
  const {
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width,
    height,
    palette,
    ageProfile,
    flowerSeed,
  } = opts;
  const paneCol = ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber;
  const paneMat = ageProfile.lanternGlowActive ? MAT_EMISSIVE : MAT_TIMBER;

  grid.sculptRecessedWindow({
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width,
    height,
    frameColor: palette.timberFrame,
    glassColor: paneCol,
    shutterColor: palette.shutterHex,
    frameMat: MAT_TIMBER,
    glassMat: paneMat,
  });

  // Deepen window pocket to 2 voxels inward (`wallCoord - 2 * sign`)
  const halfW = Math.floor(width / 2);
  const u0 = uCenter - halfW;
  const u1 = u0 + width - 1;
  const y0 = yBottom;
  const y1 = yBottom + height - 1;
  const midY = Math.floor((y0 + y1) / 2);
  const d1 = wallCoord - sign;
  const d2 = wallCoord - 2 * sign;

  const canDeepen = axis === 'z'
    ? (d2 >= 2 && d2 < grid.dimZ - 2 && grid.isSolid(uCenter, midY, d2) === 1)
    : (d2 >= 2 && d2 < grid.dimX - 2 && grid.isSolid(d2, midY, uCenter) === 1);

  if (canDeepen) {
    for (let y = y0; y <= y1; y += 1) {
      for (let u = u0; u <= u1; u += 1) {
        const isMullion = u === uCenter || y === midY;
        const mCol = isMullion ? palette.timberFrame : paneCol;
        const mMat = isMullion ? MAT_TIMBER : paneMat;
        if (axis === 'z') {
          grid.clear(u, y, d1);
          grid.set(u, y, d2, mCol, mMat);
        } else {
          grid.clear(d1, y, u);
          grid.set(d2, y, u, mCol, mMat);
        }
      }
    }
  }

  const outCoord = wallCoord + sign;
  const flowers = palette.flowerPalette;
  const bloomCol = flowers[flowerSeed % flowers.length];
  if (axis === 'z' && outCoord >= 1 && outCoord < grid.dimZ - 1) {
    grid.box(u0, y0 - 1, outCoord, u1, y0 - 1, outCoord, palette.timberPlank, MAT_TIMBER);
    if (ageProfile.hasLushFlowerboxes) {
      grid.box(u0, y0, outCoord, u1, y0, outCoord, bloomCol, MAT_MASONRY);
    }
  } else if (axis === 'x' && outCoord >= 1 && outCoord < grid.dimX - 1) {
    grid.box(outCoord, y0 - 1, u0, outCoord, y0 - 1, u1, palette.timberPlank, MAT_TIMBER);
    if (ageProfile.hasLushFlowerboxes) {
      grid.box(outCoord, y0, u0, outCoord, y0, u1, bloomCol, MAT_MASONRY);
    }
  }
}

function stampRecessedWindowsShuttersAndFlowerboxes(grid, subSpec, palette, ageProfile, doorKeepout, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  const spanY = wallTopVy - y0;
  if (spanY < 10) return;

  const winW = 5;
  const winH = 5;
  const wy0 = y0 + Math.max(5, Math.min(18, Math.floor(spanY * 0.42)));
  if (wy0 + winH >= wallTopVy - 1) return;

  if (x1 - x0 >= 14) {
    const rearCenter = (x0 + x1) >> 1;
    stampDeepRecessedWindowWithFlowerbox(grid, {
      axis: 'z',
      sign: -1,
      wallCoord: z0,
      uCenter: rearCenter,
      yBottom: wy0,
      width: winW,
      height: winH,
      palette,
      ageProfile,
      flowerSeed: seed + 1,
    });

    const frontCandidates = [x0 + 7, x1 - 7];
    for (const wx of frontCandidates) {
      if (wx < x0 + 5 || wx > x1 - 5) continue;
      const overlapsDoor =
        doorKeepout &&
        z1 >= doorKeepout.vz - 5 &&
        z1 <= doorKeepout.vz + 5 &&
        wx + 5 >= doorKeepout.minVx &&
        wx - 5 <= doorKeepout.maxVx &&
        wy0 <= doorKeepout.maxVy + 3;
      if (!overlapsDoor) {
        stampDeepRecessedWindowWithFlowerbox(grid, {
          axis: 'z',
          sign: 1,
          wallCoord: z1,
          uCenter: wx,
          yBottom: wy0,
          width: winW,
          height: winH,
          palette,
          ageProfile,
          flowerSeed: seed + 2,
        });
        break;
      }
    }
  }

  if (z1 - z0 >= 14) {
    const wz = (z0 + z1) >> 1;
    stampDeepRecessedWindowWithFlowerbox(grid, {
      axis: 'x',
      sign: -1,
      wallCoord: x0,
      uCenter: wz,
      yBottom: wy0,
      width: winW,
      height: winH,
      palette,
      ageProfile,
      flowerSeed: seed + 3,
    });
    stampDeepRecessedWindowWithFlowerbox(grid, {
      axis: 'x',
      sign: 1,
      wallCoord: x1,
      uCenter: wz,
      yBottom: wy0,
      width: winW,
      height: winH,
      palette,
      ageProfile,
      flowerSeed: seed + 4,
    });
  }
}

/**
 * Fill entire pitched roof solid triangle (including overhang soffit wedge) BEFORE calling
 * `grid.sculptPitchedGableRoof` so zero hollow interior or stair-stepped underside cavities exist.
 */
function fillSolidRoofWedge(grid, x0, x1, z0, z1, yBase, overhang, pitchSlope, ridgeAlongZ, roofCol, gableCol) {
  const span = ridgeAlongZ ? (x1 - x0) : (z1 - z0);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));
  const ez0 = Math.max(1, z0 - overhang);
  const ez1 = Math.min(grid.dimZ - 2, z1 + overhang);
  const ex0 = Math.max(1, x0 - overhang);
  const ex1 = Math.min(grid.dimX - 2, x1 + overhang);

  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const y = yBase + step;
    if (y >= grid.dimY - 2) break;
    if (ridgeAlongZ) {
      const lx = Math.max(1, x0 - overhang + inset);
      const rx = Math.min(grid.dimX - 2, x1 + overhang - inset);
      if (lx > rx) break;
      grid.box(lx, y, ez0, rx, y, ez1, roofCol, MAT_MASONRY);
      const gx0 = Math.max(x0, lx + 1);
      const gx1 = Math.min(x1, rx - 1);
      if (gx0 <= gx1 && z1 > z0 + 2) {
        grid.box(gx0, y, z0, gx1, y, z1, gableCol, MAT_MASONRY);
      }
      if (rx - lx <= 2) break;
    } else {
      const lz = Math.max(1, z0 - overhang + inset);
      const rz = Math.min(grid.dimZ - 2, z1 + overhang - inset);
      if (lz > rz) break;
      grid.box(ex0, y, lz, ex1, y, rz, roofCol, MAT_MASONRY);
      const gz0 = Math.max(z0, lz + 1);
      const gz1 = Math.min(z1, rz - 1);
      if (gz0 <= gz1 && x1 > x0 + 2) {
        grid.box(x0, y, gz0, x1, y, gz1, gableCol, MAT_MASONRY);
      }
      if (rz - lz <= 2) break;
    }
  }
  return totalRise;
}

function stampV2PitchedRoofCorbelsAndDormers(grid, subSpec, palette, roofStyle, ageProfile, isPrimary = true) {
  const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ, plinthTopVy } = subSpec;
  const overhang = isPrimary ? 2 : 1;
  const pitchSlope = isPrimary
    ? Math.max(0.46, Math.min(0.58, (roofStyle.pitchRatio ?? 0.68) * 0.78))
    : 0.45;

  const totalRise = fillSolidRoofWedge(
    grid,
    x0,
    x1,
    z0,
    z1,
    roofBaseVy,
    overhang,
    pitchSlope,
    ridgeAlongZ,
    palette.roofPrimary,
    palette.wallPrimary
  );

  // True VoxelCraftKernel pitched gable roof (2-tone shingle courses on primary hall; cohesive slate/tile on wings)
  grid.sculptPitchedGableRoof({
    x0,
    x1,
    yBase: roofBaseVy,
    z0,
    z1,
    overhang,
    pitchSlope,
    ridgeAlongZ,
    shinglePrimary: palette.roofPrimary,
    shingleSecondary: isPrimary ? palette.roofSecondary : palette.roofPrimary,
    trimColor: palette.roofRidge,
    gableFillColor: palette.wallPrimary,
    roofMat: MAT_MASONRY,
    wallMat: MAT_MASONRY,
    trimMat: MAT_TIMBER,
  });

  // Clean corner eave timber corbel brackets on primary hall
  if (isPrimary) {
    for (const cx of [x0 + 2, x1 - 3]) {
      if (cx > x0 && cx + 1 < x1) {
        if (z0 - 1 >= 1) grid.box(cx, roofBaseVy - 2, z0 - 1, cx + 1, roofBaseVy - 1, z0, palette.timberFrame, MAT_TIMBER);
        if (z1 + 1 < grid.dimZ - 1) grid.box(cx, roofBaseVy - 2, z1, cx + 1, roofBaseVy - 1, z1 + 1, palette.timberFrame, MAT_TIMBER);
      }
    }
  }

  const ridgePeakVy = Math.min(grid.dimY - 3, roofBaseVy + totalRise);
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  // Pitched attic dormer on primary 2-story hall
  const paneCol = ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber;
  const paneMat = ageProfile.lanternGlowActive ? MAT_EMISSIVE : MAT_TIMBER;
  if (subSpec.hasDormer && x1 - x0 >= 16 && z1 - z0 >= 14 && totalRise >= 6) {
    const dy = roofBaseVy + 2;
    if (!ridgeAlongZ) {
      const dz = z1 - 1;
      grid.box(midX - 3, dy, midZ, midX + 3, dy + 4, dz, palette.wallPrimary, MAT_MASONRY);
      grid.box(midX - 4, dy + 5, midZ, midX + 4, dy + 5, dz + 1, palette.roofSecondary, MAT_MASONRY);
      grid.box(midX - 2, dy + 6, midZ, midX + 2, dy + 6, dz + 1, palette.roofRidge, MAT_TIMBER);
      grid.box(midX - 1, dy + 1, dz, midX + 1, dy + 3, dz, paneCol, paneMat);
    } else {
      const dx = x1 - 1;
      grid.box(midX, dy, midZ - 3, dx, dy + 4, midZ + 3, palette.wallPrimary, MAT_MASONRY);
      grid.box(midX, dy + 5, midZ - 4, dx + 1, dy + 5, midZ + 4, palette.roofSecondary, MAT_MASONRY);
      grid.box(midX, dy + 6, midZ - 2, dx + 1, dy + 6, midZ + 2, palette.roofRidge, MAT_TIMBER);
      grid.box(dx, dy + 1, midZ - 1, dx, dy + 3, midZ + 1, paneCol, paneMat);
    }
  }

  // Grounded stone/brick chimney with corbeled crown
  if (subSpec.hasChimney) {
    const cx = Math.min(x1 - 5, x0 + 3);
    const cz = Math.min(z1 - 5, z0 + 3);
    const chTop = Math.min(grid.dimY - 3, ridgePeakVy + 3);
    grid.box(cx, plinthTopVy + 1, cz, cx + 2, chTop - 1, cz + 2, palette.wallQuoin, MAT_MASONRY);
    grid.box(cx - 1, chTop, cz - 1, cx + 3, chTop, cz + 3, palette.foundationTrim, MAT_MASONRY);
    if (ageProfile.isHalfDecayed) {
      grid.set(cx + 1, chTop + 1, cz + 1, palette.emberGlow, MAT_EMISSIVE);
    }
  }

  return ridgePeakVy;
}

function stampDoorPorchAwningSignAndSconce(grid, spec, doorCenterVx, doorFrontVz, halfClearVx, doorTopVy, plinthTopVy, palette, ageProfile) {
  const minDoorX = doorCenterVx - halfClearVx;
  const maxDoorX = doorCenterVx + halfClearVx;

  const stepZ1 = Math.min(grid.dimZ - 2, doorFrontVz + 3);
  grid.box(minDoorX - 2, 0, doorFrontVz, maxDoorX + 2, plinthTopVy - 1, stepZ1, palette.foundationStone, MAT_MASONRY);
  grid.box(minDoorX - 2, plinthTopVy, doorFrontVz, maxDoorX + 2, plinthTopVy, stepZ1, palette.foundationTrim, MAT_MASONRY);

  grid.box(minDoorX - 2, plinthTopVy + 1, doorFrontVz - 1, minDoorX - 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);
  grid.box(maxDoorX + 1, plinthTopVy + 1, doorFrontVz - 1, maxDoorX + 2, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);
  grid.box(minDoorX - 2, doorTopVy + 1, doorFrontVz - 1, maxDoorX + 2, doorTopVy + 2, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);

  grid.clearBox(
    minDoorX,
    plinthTopVy + 1,
    Math.max(2, doorFrontVz - 3),
    maxDoorX,
    doorTopVy,
    Math.min(grid.dimZ - 1, doorFrontVz + 2)
  );

  const canopyZ1 = Math.min(grid.dimZ - 3, doorFrontVz + 4);
  if (spec.hasFrontTimberPorch && minDoorX - 3 >= 2 && maxDoorX + 3 < grid.dimX - 2 && canopyZ1 > doorFrontVz + 2) {
    const postL = minDoorX - 2;
    const postR = maxDoorX + 2;
    grid.box(postL, 0, doorFrontVz, postL + 1, plinthTopVy, canopyZ1, palette.foundationStone, MAT_MASONRY);
    grid.box(postR - 1, 0, doorFrontVz, postR, plinthTopVy, canopyZ1, palette.foundationStone, MAT_MASONRY);
    grid.box(postL, plinthTopVy + 1, canopyZ1, postL + 1, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postR - 1, plinthTopVy + 1, canopyZ1, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postL, doorTopVy + 2, doorFrontVz, postR, doorTopVy + 2, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postL, doorTopVy + 3, doorFrontVz, postR, doorTopVy + 3, canopyZ1, palette.roofPrimary, MAT_MASONRY);
    grid.box(postL + 2, doorTopVy + 4, doorFrontVz, postR - 2, doorTopVy + 4, canopyZ1, palette.roofRidge, MAT_TIMBER);
  } else {
    const awnZ1 = Math.min(grid.dimZ - 2, doorFrontVz + 3);
    grid.box(minDoorX - 2, doorTopVy + 2, doorFrontVz + 1, doorCenterVx, doorTopVy + 2, awnZ1, palette.awningPrimaryHex, MAT_MASONRY);
    grid.box(doorCenterVx + 1, doorTopVy + 2, doorFrontVz + 1, maxDoorX + 2, doorTopVy + 2, awnZ1, palette.awningSecondaryHex, MAT_MASONRY);
  }

  // Wrought-iron scroll hanging signboard
  const signBaseX = Math.max(2, minDoorX - 3);
  const signY = Math.min(grid.dimY - 6, doorTopVy + 1);
  const signMaxZ = Math.min(grid.dimZ - 2, doorFrontVz + 4);
  if (signMaxZ >= doorFrontVz + 2) {
    grid.box(signBaseX, signY, doorFrontVz, signBaseX, signY, signMaxZ, palette.ironBracketHex, MAT_TIMBER);
    grid.box(signBaseX, signY - 3, doorFrontVz + 2, signBaseX, signY - 1, signMaxZ, palette.signboardPlankHex, MAT_TIMBER);
  }

  // Warm glowing wall sconce lantern on opposite door jamb
  const sconceX = Math.min(grid.dimX - 3, maxDoorX + 3);
  const sconceY = Math.min(grid.dimY - 4, plinthTopVy + 8);
  if (doorFrontVz + 1 < grid.dimZ - 1) {
    grid.set(sconceX, sconceY + 1, doorFrontVz + 1, palette.ironBracketHex, MAT_TIMBER);
    const glowCol = ageProfile.lanternGlowActive ? palette.sconceGlowHex : palette.emberGlow;
    grid.box(sconceX, sconceY - 1, doorFrontVz + 1, sconceX, sconceY, doorFrontVz + 1, glowCol, MAT_EMISSIVE);
  }
}

function stampClimbingIvyAndWallSideLifeProps(grid, mainSub, doorCenterVx, halfClearVx, palette, ageProfile) {
  const { x0, x1, z0, z1, wallTopVy, plinthTopVy } = mainSub;

  const maxClimbH = Math.max(
    plinthTopVy + 5,
    Math.min(grid.dimY - 4, plinthTopVy + 4 + Math.round(ageProfile.ivyDensity * (wallTopVy - plinthTopVy)))
  );
  for (const [ix, iz] of [[x0 - 1, z0 + 2], [x1 + 1, z1 - 2]]) {
    if (ix < 2 || ix >= grid.dimX - 2 || iz < 2 || iz >= grid.dimZ - 2) continue;
    grid.box(ix, 0, iz, ix, plinthTopVy, iz, palette.foundationStone, MAT_MASONRY);
    grid.box(ix, plinthTopVy + 1, iz, ix, maxClimbH, iz, palette.vineHex, MAT_MASONRY);
  }

  // Firewood stack lean-to along -X west flank
  if (x0 - 4 >= 2 && z1 - z0 >= 12) {
    const fz0 = z0 + 3;
    const fz1 = Math.min(z1 - 3, z0 + 8);
    grid.box(x0 - 3, 0, fz0, x0, plinthTopVy, fz1, palette.foundationStone, MAT_MASONRY);
    grid.box(x0 - 3, plinthTopVy + 1, fz0, x0 - 1, plinthTopVy + 3, fz1, palette.barrelWoodHex, MAT_TIMBER);
    grid.box(x0 - 3, plinthTopVy + 4, fz0, x0, plinthTopVy + 4, fz1, palette.roofDark, MAT_MASONRY);
  }

  // Banded oak barrel & cargo crate along +X east flank
  if (x1 + 4 < grid.dimX - 2 && z1 - z0 >= 12) {
    const bz0 = z0 + 3;
    const bz1 = Math.min(z1 - 3, z0 + 8);
    grid.box(x1, 0, bz0, x1 + 3, plinthTopVy, bz1, palette.foundationStone, MAT_MASONRY);
    grid.box(x1 + 1, plinthTopVy + 1, bz0, x1 + 3, plinthTopVy + 3, bz1, palette.barrelWoodHex, MAT_TIMBER);
  }

  // Coopered rainwater barrel under rear -Z eave
  if (z0 - 4 >= 2) {
    const rx = Math.min(x1 - 4, x0 + 3);
    grid.box(rx, 0, z0 - 3, rx + 2, plinthTopVy, z0, palette.foundationStone, MAT_MASONRY);
    grid.box(rx, plinthTopVy + 1, z0 - 3, rx + 2, plinthTopVy + 3, z0 - 1, palette.barrelWoodHex, MAT_TIMBER);
    grid.box(rx, plinthTopVy + 4, z0 - 3, rx + 2, plinthTopVy + 4, z0 - 1, 0x38bdf8, MAT_MASONRY);
  }

  // Front porch timber rest bench clear of doorway
  const benchX0 = x0 + 2;
  const benchX1 = benchX0 + 5;
  if (benchX1 < doorCenterVx - halfClearVx - 3 && z1 + 3 < grid.dimZ - 2) {
    grid.box(benchX0, 0, z1, benchX1, plinthTopVy, z1 + 2, palette.foundationStone, MAT_MASONRY);
    grid.box(benchX0, plinthTopVy + 1, z1 + 1, benchX1, plinthTopVy + 2, z1 + 2, palette.timberPlank, MAT_TIMBER);
  }
}

function stampRuralOccupationalLandmark(grid, spec, mainSub, palette) {
  const { x0, x1, z0, z1, roofBaseVy, plinthTopVy } = mainSub;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  if (spec.ruralMotif === 'windmill_sails') {
    const hubX = midX;
    const hubY = Math.min(grid.dimY - 9, roofBaseVy + 3);
    const hubZ = Math.min(grid.dimZ - 3, z1 + 2);
    grid.box(hubX - 1, hubY - 1, z1 - 1, hubX + 1, hubY + 1, hubZ, palette.timberFrame, MAT_TIMBER);
    const arm = Math.min(7, hubY - plinthTopVy - 2, grid.dimY - 3 - hubY);
    if (arm >= 4) {
      grid.box(hubX, hubY - arm, hubZ, hubX, hubY + arm, hubZ, palette.timberFrame, MAT_TIMBER);
      grid.box(hubX - arm, hubY, hubZ, hubX + arm, hubY, hubZ, palette.timberFrame, MAT_TIMBER);
      grid.box(hubX + 1, hubY + 2, hubZ, hubX + 2, hubY + arm, hubZ, palette.awningSecondaryHex, MAT_MASONRY);
      grid.box(hubX - 2, hubY - arm, hubZ, hubX - 1, hubY - 2, hubZ, palette.awningSecondaryHex, MAT_MASONRY);
    }
  } else if (spec.ruralMotif === 'creek_waterwheel' || spec.ruralMotif === 'mill_gear_waterwheel') {
    const wx = Math.min(grid.dimX - 3, x1 + 3);
    const wy = plinthTopVy + 8;
    const r = 5;
    grid.box(x1, 0, midZ - r, wx, plinthTopVy, midZ + r, palette.foundationStone, MAT_MASONRY);
    grid.box(x1 - 1, wy - 1, midZ - 1, wx, wy + 1, midZ + 1, palette.timberFrame, MAT_TIMBER);
    grid.box(wx - 1, wy - r, midZ - 1, wx, wy + r, midZ + 1, palette.timberPlank, MAT_TIMBER);
    grid.box(wx - 1, wy - 1, midZ - r, wx, wy + 1, midZ + r, palette.timberPlank, MAT_TIMBER);
    grid.box(wx - 1, plinthTopVy + 1, midZ - 2, wx, wy - r, midZ + 2, palette.foundationStone, MAT_MASONRY);
  } else if (spec.ruralMotif === 'stilted_granary_hoist') {
    const hx = midX;
    const hy = Math.min(grid.dimY - 4, roofBaseVy + 2);
    const hz = Math.min(grid.dimZ - 3, z1 + 4);
    grid.box(hx, hy, z1 - 1, hx + 1, hy + 1, hz, palette.timberFrame, MAT_TIMBER);
    grid.box(hx, hy - 3, hz, hx + 1, hy - 1, hz, palette.ironBracketHex, MAT_TIMBER);
  } else if (spec.ruralMotif === 'sylvan_apiary' || spec.ruralMotif === 'lavender_bee_hives') {
    const bx = Math.max(2, x0 - 4);
    grid.box(bx, 0, midZ - 3, x0, plinthTopVy, midZ + 3, palette.foundationStone, MAT_MASONRY);
    grid.box(bx, plinthTopVy + 1, midZ - 2, bx + 2, plinthTopVy + 4, midZ + 2, palette.awningSecondaryHex, MAT_TIMBER);
    grid.box(bx, plinthTopVy + 5, midZ - 2, bx + 2, plinthTopVy + 5, midZ + 2, palette.awningPrimaryHex, MAT_MASONRY);
  } else if (spec.ruralMotif === 'angler_net_rack' || spec.ruralMotif === 'herb_drying_rack') {
    const rx = Math.max(2, x0 - 3);
    const rz1 = Math.min(grid.dimZ - 3, z0 + 8);
    grid.box(rx, 0, z0 + 2, x0, plinthTopVy, rz1, palette.foundationStone, MAT_MASONRY);
    grid.box(rx, plinthTopVy + 1, z0 + 2, rx + 1, plinthTopVy + 6, rz1, palette.timberPlank, MAT_TIMBER);
  } else if (spec.ruralMotif === 'antler_trophy_gable') {
    const ay = Math.min(grid.dimY - 5, roofBaseVy + 2);
    const az = Math.min(grid.dimZ - 2, z1 + 1);
    grid.box(midX - 3, ay, z1, midX + 3, ay + 2, az, 0xe5dec9, MAT_MASONRY);
  } else if (spec.ruralMotif === 'oak_screw_cider_press' || spec.ruralMotif === 'cider_press') {
    const px = Math.max(2, x0 - 4);
    grid.box(px, 0, midZ - 2, x0, plinthTopVy, midZ + 2, palette.foundationStone, MAT_MASONRY);
    grid.box(px, plinthTopVy + 1, midZ - 2, px + 2, plinthTopVy + 5, midZ + 2, palette.barrelWoodHex, MAT_TIMBER);
  } else if (spec.ruralMotif === 'charcoal_kiln') {
    const kx0 = Math.max(2, midX - 3);
    const kx1 = Math.min(grid.dimX - 3, midX + 3);
    const kz0 = Math.max(2, z0 - 4);
    grid.box(kx0, 0, kz0, kx1, roofBaseVy + 5, z0, palette.wallQuoin, MAT_MASONRY);
  } else if (spec.ruralMotif === 'steppe_hitching_rail' || spec.ruralMotif === 'shepherd_hay_manger') {
    const rz = Math.min(grid.dimZ - 3, z1 + 3);
    const rx0 = Math.max(2, x0 + 2);
    const rx1 = Math.min(grid.dimX - 4, x0 + 8);
    if (rx1 > rx0 + 2) {
      grid.box(rx0, 0, z1, rx1, plinthTopVy, rz, palette.foundationStone, MAT_MASONRY);
      grid.box(rx0, plinthTopVy + 1, rz, rx1, plinthTopVy + 3, rz, palette.timberPlank, MAT_TIMBER);
    }
  }
}

function applyRuralAgeAndDecayCraft(grid, subSpec, palette, ageProfile, seed) {
  const { x0, x1, z0, z1, plinthTopVy, roofBaseVy } = subSpec;

  if (ageProfile.ageState === 'brand_new') {
    if (z1 + 1 < grid.dimZ - 1 && roofBaseVy >= plinthTopVy + 8) {
      const bx = Math.min(x1 - 3, x0 + 3);
      grid.box(bx, Math.max(plinthTopVy + 4, roofBaseVy - 7), z1 + 1, bx + 1, roofBaseVy - 1, z1 + 1, palette.awningPrimaryHex, MAT_MASONRY);
    }
    return;
  }

  if (ageProfile.ageState === 'daily_weathered') {
    if (z1 + 1 < grid.dimZ - 1 && roofBaseVy >= plinthTopVy + 8) {
      const bx = Math.min(x1 - 3, x0 + 3);
      grid.box(bx, Math.max(plinthTopVy + 4, roofBaseVy - 5), z1 + 1, bx + 1, roofBaseVy - 1, z1 + 1, palette.awningPrimaryHex, MAT_MASONRY);
    }
    return;
  }

  if (ageProfile.ageState === 'ivy_dappled') {
    const midZ = (z0 + z1) >> 1;
    if (z1 - z0 >= 8 && roofBaseVy > plinthTopVy + 7) {
      grid.box(x0, plinthTopVy + 4, midZ - 2, x0, plinthTopVy + 6, midZ + 2, palette.timberPlank, MAT_TIMBER);
    }
    return;
  }

  const breachW = Math.max(4, Math.floor((x1 - x0) * 0.30));
  const breachD = Math.max(4, Math.floor((z1 - z0) * 0.30));
  const bx0 = (seed & 1) === 0 ? (x1 - breachW) : x0;
  const bx1 = bx0 + breachW;
  const bz0 = z0;
  const bz1 = z0 + breachD;
  const cutBaseVy = Math.max(plinthTopVy + 5, roofBaseVy - 2);

  grid.clearBox(Math.max(0, bx0 - 2), cutBaseVy, Math.max(0, bz0 - 2), Math.min(grid.dimX - 1, bx1 + 2), grid.dimY - 1, Math.min(grid.dimZ - 1, bz1 + 2));
  grid.box(bx0, cutBaseVy - 1, bz0, bx1, cutBaseVy - 1, bz1, palette.charredTimber, MAT_TIMBER);
  const rubZ = Math.max(2, z0 - 2);
  grid.box(bx0 + 1, 0, rubZ, Math.min(grid.dimX - 3, bx0 + 3), plinthTopVy + 2, z0, palette.rubbleStone, MAT_MASONRY);
  grid.set(Math.min(grid.dimX - 3, bx0 + 2), plinthTopVy + 3, rubZ, palette.emberGlow, MAT_EMISSIVE);
}

function buildCompactBucketRuralVisual(spec, spatialLayout, polity, palette, ageProfile, variantSeed, ctx) {
  const vs = COMPACT_BUCKET_VOXEL_M;
  const sx = 28;
  const sy = 28;
  const sz = 26;
  const plinthTopVy = 4; // 5 * 0.018m = 0.09m submerged plinth; top at y = 0.00m
  const grid = createRuralCraftGrid(sx, sy, sz, vs);

  const isFisherCot = spec.id === 'c1_rural_greyharbor_saltpan_fisher_cot';

  const mainSub = {
    x0: 7,
    x1: 20,
    z0: 9,
    z1: 18,
    y0: plinthTopVy + 1,
    wallTopVy: plinthTopVy + 9,
    plinthTopVy,
    roofBaseVy: plinthTopVy + 10,
    ridgeAlongZ: false,
    hasDormer: false,
    hasChimney: true,
  };

  stampCleanFoundationAndShell(grid, mainSub, palette, true);
  stampPlinthWainscotingAndQuoins(grid, mainSub, palette, ageProfile, true);
  stampDenseHalfTimberAndPilasterGrid(grid, mainSub, palette, false, 5, true);

  const wingSub = isFisherCot
    ? {
        x0: 17,
        x1: 23,
        z0: 11,
        z1: 16,
        y0: plinthTopVy + 1,
        wallTopVy: plinthTopVy + 11,
        plinthTopVy,
        roofBaseVy: plinthTopVy + 12,
        ridgeAlongZ: true,
        hasDormer: false,
        hasChimney: false,
      }
    : {
        x0: 11,
        x1: 16,
        z0: 4,
        z1: 9,
        y0: plinthTopVy + 1,
        wallTopVy: plinthTopVy + 8,
        plinthTopVy,
        roofBaseVy: plinthTopVy + 9,
        ridgeAlongZ: true,
        hasDormer: false,
        hasChimney: false,
      };
  stampCleanFoundationAndShell(grid, wingSub, palette, true);

  // 2 recessed windows (+Z and -Z) + side casements (+X and -X)
  stampDeepRecessedWindowWithFlowerbox(grid, {
    axis: 'z', sign: 1, wallCoord: mainSub.z1, uCenter: 10, yBottom: plinthTopVy + 3, width: 3, height: 3, palette, ageProfile, flowerSeed: variantSeed + 1,
  });
  stampDeepRecessedWindowWithFlowerbox(grid, {
    axis: 'z', sign: -1, wallCoord: isFisherCot ? mainSub.z0 : wingSub.z0, uCenter: 13, yBottom: plinthTopVy + 3, width: 3, height: 3, palette, ageProfile, flowerSeed: variantSeed + 2,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: mainSub.x0,
    uCenter: 13,
    yBottom: plinthTopVy + 3,
    width: 3,
    height: 3,
    frameColor: palette.timberFrame,
    glassColor: ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber,
    shutterColor: palette.shutterHex,
    frameMat: MAT_TIMBER,
    glassMat: ageProfile.lanternGlowActive ? MAT_EMISSIVE : MAT_TIMBER,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: isFisherCot ? wingSub.x1 : mainSub.x1,
    uCenter: 13,
    yBottom: plinthTopVy + 3,
    width: 3,
    height: 3,
    frameColor: palette.timberFrame,
    glassColor: ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber,
    shutterColor: palette.shutterHex,
    frameMat: MAT_TIMBER,
    glassMat: ageProfile.lanternGlowActive ? MAT_EMISSIVE : MAT_TIMBER,
  });

  stampV2PitchedRoofCorbelsAndDormers(grid, wingSub, palette, polity.roofStyle, ageProfile, false);
  stampV2PitchedRoofCorbelsAndDormers(grid, mainSub, palette, polity.roofStyle, ageProfile, true);

  // Recessed doorway + awning + signboard + glowing sconce + grounded flank props for 4-sided >=4 depth planes
  grid.box(14, 0, mainSub.z1, 17, plinthTopVy, mainSub.z1 + 2, palette.foundationTrim, MAT_MASONRY);
  grid.clearBox(15, plinthTopVy + 1, mainSub.z1 - 1, 16, plinthTopVy + 5, mainSub.z1 + 1);
  grid.box(14, plinthTopVy + 6, mainSub.z1 + 1, 17, plinthTopVy + 6, mainSub.z1 + 2, palette.awningPrimaryHex, MAT_MASONRY);
  grid.box(13, plinthTopVy + 6, mainSub.z1, 13, plinthTopVy + 6, mainSub.z1 + 3, palette.ironBracketHex, MAT_TIMBER);
  grid.box(13, plinthTopVy + 4, mainSub.z1 + 2, 13, plinthTopVy + 5, mainSub.z1 + 3, palette.signboardPlankHex, MAT_TIMBER);
  const glowCol = ageProfile.lanternGlowActive ? palette.sconceGlowHex : palette.emberGlow;
  grid.set(18, plinthTopVy + 4, mainSub.z1 + 1, glowCol, MAT_EMISSIVE);

  grid.box(mainSub.x0 - 2, 0, 11, mainSub.x0, plinthTopVy, 13, palette.foundationStone, MAT_MASONRY);
  grid.box(mainSub.x0 - 2, plinthTopVy + 1, 11, mainSub.x0 - 1, plinthTopVy + 3, 13, palette.barrelWoodHex, MAT_TIMBER);
  grid.box(18, 0, mainSub.z0 - 2, 20, plinthTopVy, mainSub.z0, palette.foundationStone, MAT_MASONRY);
  grid.box(18, plinthTopVy + 1, mainSub.z0 - 2, 19, plinthTopVy + 3, mainSub.z0 - 1, palette.barrelWoodHex, MAT_TIMBER);
  grid.box(mainSub.x1, 0, 11, mainSub.x1 + 2, plinthTopVy, 13, palette.foundationStone, MAT_MASONRY);
  grid.box(mainSub.x1 + 1, plinthTopVy + 1, 11, mainSub.x1 + 2, plinthTopVy + 3, 13, palette.barrelWoodHex, MAT_TIMBER);

  applyRuralAgeAndDecayCraft(grid, mainSub, palette, ageProfile, variantSeed);

  const prunedFloatingVoxels = pruneUnsupportedGroundVoxels(grid);
  const remainingFloatingVoxels = countUnsupportedFloatingVoxels(grid);
  const solidVoxelCount = countSolidCraftVoxels(grid);

  const originX = -(sx * 0.5) * vs;
  const originY = -((plinthTopVy + 1) * vs);
  const originZ = -(sz * 0.5) * vs;

  const voxelStats = {
    gridDimensions: { sx, sy, sz },
    voxelSizeMeters: vs,
    solidVoxelCount,
    prunedFloatingVoxels,
    floatingVoxelCount: remainingFloatingVoxels,
    zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
  };

  const handle = buildRuralCraftVisualHandle(spec.id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    polityId: polity.id,
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    conditionGrade: spec.defaultConditionGrade,
    massingTopology: spec.massingTopology,
    subVolumeCount: spatialLayout.massing.subVolumeCount,
    bounds: spatialLayout.bounds,
    voxelStats,
  });

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${spec.id}_${ageProfile.ageState}_${variantSeed}`,
      category: 'mesh',
    });
  }
  return handle;
}

function buildRuralBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const polityId = typeof ctx.polityId === 'string' && POLITY_RURAL_PALETTES[ctx.polityId]
    ? ctx.polityId
    : spec.polityId;
  const ageProfile = resolveRuralAgeProfile(ctx, spec.defaultConditionGrade);

  const inst = createRuralMassingInstance(spec);
  const polity = createPolityInstance(polityId);
  const palette = resolveRichPalette(polity, polityId, ageProfile);

  if (isCompactBucketRuralSpec(spec)) {
    return buildCompactBucketRuralVisual(spec, spatialLayout, polity, palette, ageProfile, variantSeed, ctx);
  }

  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 1.6;
  const originX = bbox.minX - padM;
  const originY = -FOUNDATION_DEPTH_M;
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const maxRoofTopM = bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.45 + 2.0;
  const spanYM = FOUNDATION_DEPTH_M + maxRoofTopM;

  const sx = Math.min(200, Math.max(44, Math.ceil(spanXM / VOXEL_SIZE_M) + 4));
  const sy = Math.min(200, Math.max(48, Math.ceil(spanYM / VOXEL_SIZE_M) + 4));
  const sz = Math.min(200, Math.max(44, Math.ceil(spanZM / VOXEL_SIZE_M) + 4));

  const grid = createRuralCraftGrid(sx, sy, sz, VOXEL_SIZE_M);

  const toVx = (xm) => Math.max(5, Math.min(sx - 6, Math.round((xm - originX) / VOXEL_SIZE_M)));
  const toVz = (zm) => Math.max(5, Math.min(sz - 6, Math.round((zm - originZ) / VOXEL_SIZE_M)));
  const toVy = (ym) => Math.max(PLINTH_TOP_VY + 1, Math.min(sy - 12, PLINTH_TOP_VY + 1 + Math.round(ym / VOXEL_SIZE_M)));

  const useStonePilasters =
    polityId === 'commonwealth_copperanvil' ||
    polityId === 'neutral_astral_monastic_order';

  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(7, Math.ceil((spec.doorClearWidthM * 0.5) / VOXEL_SIZE_M));
  const clearHeightVx = Math.max(18, Math.ceil(spec.doorClearHeightM / VOXEL_SIZE_M));
  const doorTopVy = PLINTH_TOP_VY + clearHeightVx;

  const doorKeepout = {
    vz: doorFrontVz,
    minVx: doorCenterVx - halfClearVx - 4,
    maxVx: doorCenterVx + halfClearVx + 4,
    maxVy: doorTopVy + 4,
  };

  let primarySubSpec = null;

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const isPrimary = i === 0;
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 13, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 13, toVz(sv.localMaxZ));
    const wallTopVy = Math.max(PLINTH_TOP_VY + 15, toVy(sv.wallTopLocalY));
    const ridgeAlongZ = sv.ridgeAxis === 'z';

    const subSpec = {
      x0,
      x1,
      z0,
      z1,
      y0: PLINTH_TOP_VY + 1,
      wallTopVy,
      plinthTopVy: PLINTH_TOP_VY,
      roofBaseVy: wallTopVy + 1,
      ridgeAlongZ,
      doorSide: '+z',
      hasDormer: isPrimary && spec.stories > 1,
      hasChimney: isPrimary,
    };

    if (isPrimary) primarySubSpec = subSpec;

    if (sv.role === 'entry_porch_veranda') {
      stampCleanFoundationAndShell(grid, subSpec, palette, true);
      grid.clearBox(x0, PLINTH_TOP_VY + 1, z0, x1, wallTopVy, z1);
      for (const px of [x0, x1 - 1]) {
        for (const pz of [z0, z1 - 1]) {
          grid.box(px, PLINTH_TOP_VY + 1, pz, px + 1, wallTopVy, pz + 1, palette.timberFrame, MAT_TIMBER);
        }
      }
      grid.box(x0, wallTopVy, z0, x1, wallTopVy, z1, palette.timberPlank, MAT_TIMBER);
      subSpec.roofPeakVy = stampV2PitchedRoofCorbelsAndDormers(grid, subSpec, palette, polity.roofStyle, ageProfile, false);
      continue;
    }

    if (sv.isJettiedUpper) {
      const y0 = Math.max(PLINTH_TOP_VY + 11, toVy(sv.baseLocalY));
      subSpec.y0 = y0 + 1;
      grid.box(x0, y0 - 1, z0, x1, y0, z1, palette.timberPlank, MAT_TIMBER);
      stampCleanFoundationAndShell(grid, subSpec, palette, false);
      stampDenseHalfTimberAndPilasterGrid(grid, subSpec, palette, useStonePilasters, BAY_STEP_VOX, true);
      stampRecessedWindowsShuttersAndFlowerboxes(grid, subSpec, palette, ageProfile, null, variantSeed + i);
    } else {
      stampCleanFoundationAndShell(grid, subSpec, palette, true);
      stampPlinthWainscotingAndQuoins(grid, subSpec, palette, ageProfile, isPrimary);
      stampDenseHalfTimberAndPilasterGrid(grid, subSpec, palette, useStonePilasters, BAY_STEP_VOX, isPrimary);
      if (isPrimary) {
        stampRecessedWindowsShuttersAndFlowerboxes(grid, subSpec, palette, ageProfile, doorKeepout, variantSeed + i);
      }
    }

    if (sv.roofType !== 'flat_joist_deck') {
      const subRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: sv.roofPitchRatio || polity.roofStyle.pitchRatio,
        overhangM: sv.overhangM || polity.roofStyle.overhangM,
      };
      subSpec.roofPeakVy = stampV2PitchedRoofCorbelsAndDormers(
        grid,
        subSpec,
        palette,
        subRoofStyle,
        ageProfile,
        isPrimary
      );
    }
  }

  stampDoorPorchAwningSignAndSconce(
    grid,
    spec,
    doorCenterVx,
    doorFrontVz,
    halfClearVx,
    doorTopVy,
    PLINTH_TOP_VY,
    palette,
    ageProfile
  );

  if (entrance.innerDoorZ !== null) {
    const innerVz = toVz(entrance.innerDoorZ);
    grid.clearBox(
      doorCenterVx - halfClearVx,
      PLINTH_TOP_VY + 1,
      Math.max(2, innerVz - 3),
      doorCenterVx + halfClearVx,
      doorTopVy,
      Math.min(sz - 2, innerVz + 2)
    );
    grid.box(
      doorCenterVx - halfClearVx - 2,
      doorTopVy + 1,
      innerVz - 1,
      doorCenterVx + halfClearVx + 2,
      doorTopVy + 2,
      innerVz + 1,
      palette.timberFrame,
      MAT_TIMBER
    );
  }

  if (primarySubSpec) {
    stampClimbingIvyAndWallSideLifeProps(
      grid,
      primarySubSpec,
      doorCenterVx,
      halfClearVx,
      palette,
      ageProfile
    );
    stampRuralOccupationalLandmark(grid, spec, primarySubSpec, palette);
    applyRuralAgeAndDecayCraft(grid, primarySubSpec, palette, ageProfile, variantSeed);
  }

  grid.clearBox(
    doorCenterVx - halfClearVx,
    PLINTH_TOP_VY + 1,
    Math.max(2, doorFrontVz - 3),
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 2)
  );

  const prunedFloatingVoxels = pruneUnsupportedGroundVoxels(grid);
  const remainingFloatingVoxels = countUnsupportedFloatingVoxels(grid);
  const solidVoxelCount = countSolidCraftVoxels(grid);

  const voxelStats = {
    gridDimensions: { sx, sy, sz },
    voxelSizeMeters: VOXEL_SIZE_M,
    solidVoxelCount,
    prunedFloatingVoxels,
    floatingVoxelCount: remainingFloatingVoxels,
    zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
  };

  const handle = buildRuralCraftVisualHandle(spec.id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    polityId,
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    conditionGrade: spec.defaultConditionGrade,
    massingTopology: spec.massingTopology,
    subVolumeCount: massing.subVolumeCount,
    bounds: spatialLayout.bounds,
    voxelStats,
  });

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${spec.id}_${ageProfile.ageState}_${variantSeed}`,
      category: 'mesh',
    });
  }

  return handle;
}

function createRuralBuildingEntry(spec, entryIndex) {
  const spatialLayout = buildSpatialLayoutForSpec(spec, entryIndex);
  const entryVoxelSizeM = isCompactBucketRuralSpec(spec) ? COMPACT_BUCKET_VOXEL_M : VOXEL_SIZE_M;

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
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: SHARED_BUILDING_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: entryVoxelSizeM,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    ageStatesSupported: RURAL_AGE_STATES,
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors: Object.freeze(spatialLayout.floors),
    colliders: Object.freeze(spatialLayout.colliders),
    portals: Object.freeze(spatialLayout.portals),
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: 'buildings_rural',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: spatialLayout.bounds,
    colliders: Object.freeze(spatialLayout.colliders),
    interactionSockets: Object.freeze(spatialLayout.interactionSockets),
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return createRuralMassingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildRuralBuildingVisual(spec, spatialLayout, ctx);
    },
  });
}

function buildAllRuralEntries() {
  const list = [];
  for (let i = 0; i < RURAL_BUILDING_SPECS.length; i += 1) {
    list.push(masterEntry(createRuralBuildingEntry(RURAL_BUILDING_SPECS[i], i)));
  }
  return Object.freeze(list);
}

const RURAL_ENTRIES = buildAllRuralEntries();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c1_buildings_rural_massing',
  packVersion: '1.0.0',
  craftTier: 'v2_sculpted',
  domain: 'buildings_rural',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArchitecturalMassingAndDecayBase']),
  lazyLoadable: true,
  entries: RURAL_ENTRIES,
  async load(scope) {
    const instances = RURAL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: 'pack_c1_buildings_rural_massing',
      entries: RURAL_ENTRIES,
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
    if (!registry || typeof registry.registerArchitecturalMassingArchetype !== 'function') {
      throw new TypeError('WorldContentRegistry with registerArchitecturalMassingArchetype() is required');
    }
    let count = 0;
    for (const entry of RURAL_ENTRIES) {
      registry.registerArchitecturalMassingArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_rural_copperanvil_kiln_t_stonehouse: Object.freeze({ mod: _p2Mod0, vs: 0.1, span: Object.freeze([136, 112, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.9, y: 0.0, z: -5.2 }), max: Object.freeze({ x: 5.9, y: 11.0, z: 5.2 }) }), kineticParts: [{"node": "copperanvil_kiln_damper", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "copperanvil_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c1_rural_creek_sawmill_lean_to_workshop: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([212, 148, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0313, y: 0.0, z: -4.3438 }), max: Object.freeze({ x: 6.0313, y: 8.6875, z: 4.3438 }) }), kineticParts: [{"node": "creek_sawmill_waterwheel", "mode": "spin", "axis": "x"}, {"node": "creek_sawmill_log_hoist", "mode": "slide", "axis": "z"}], furnishingMeta: {"entryId": "c1_rural_creek_sawmill_lean_to_workshop", "interactionSockets": [{"id": "socket_sawmill_main_portal", "actionId": "enter_creek_sawmill_workshop", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": -2, "y": 0.1875, "z": 3.5}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -2, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -2, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}}, {"id": "socket_sawmill_waterwheel_clutch", "actionId": "engage_sawmill_waterwheel", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 4.125, "y": 0.1875, "z": 0}, "yawRad": 1.5707963267948966}, "approachLocal": {"position": {"x": 2.875, "y": 0.1875, "z": 0}, "yawRad": 1.5707963267948966}, "exitLocal": {"position": {"x": 2.875, "y": 0.1875, "z": 0}, "yawRad": 1.5707963267948966}}, {"id": "socket_sawmill_log_hoist_control", "actionId": "operate_sawmill_log_hoist", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 2.875, "y": 0.1875, "z": 1}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 2.875, "y": 0.1875, "z": 3.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 2.875, "y": 0.1875, "z": 3.625}, "yawRad": 3.141592653589793}}, {"id": "socket_sawmill_tally_board", "actionId": "read_sawmill_timber_tally", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -0.75, "y": 0.1875, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -0.75, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.75, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}}]} }),
  c1_rural_crossroad_jettied_waystation_inn: Object.freeze({ mod: _p2Mod2, vs: 0.08, span: Object.freeze([164, 152, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.48, y: 0.0, z: -4.72 }), max: Object.freeze({ x: 5.48, y: 11.52, z: 4.72 }) }), kineticParts: [{"node": "waystation_inn_swing_sign", "mode": "pendulum", "axis": [0, 0, 1]}, {"node": "waystation_inn_weathervane", "mode": "spin", "axis": [0, 1, 0]}, {"node": "waystation_inn_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c1_rural_emeraldbough_apiary_curved_lodge: Object.freeze({ mod: _p2Mod3, vs: 0.1, span: Object.freeze([132, 112, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7, y: 0.0, z: -4.55 }), max: Object.freeze({ x: 5.7, y: 11.2, z: 4.55 }) }), kineticParts: [{"node": "apiary_lodge_ridge_vent", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "apiary_lodge_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c1_rural_ironthorn_larch_snowroof_cabin: Object.freeze({ mod: _p2Mod4, vs: 0.1, span: Object.freeze([132, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7, y: 0.0, z: -5.25 }), max: Object.freeze({ x: 5.7, y: 10.8, z: 5.25 }) }), kineticParts: [{"node": "snowroof_cabin_flue_cap", "mode": "rotate", "axis": [0, 1, 0]}, {"node": "snowroof_cabin_porch_lantern", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c1_rural_orchard_cider_courtyard_homestead: Object.freeze({ mod: _p2Mod5, vs: 0.0625, span: Object.freeze([204, 152, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7188, y: 0.0, z: -5.125 }), max: Object.freeze({ x: 5.7188, y: 8.6875, z: 5.125 }) }), kineticParts: [{"node": "cider_homestead_yard_gate", "mode": "hinge", "axis": "y"}, {"node": "cider_homestead_weathervane", "mode": "hinge", "axis": "y"}], furnishingMeta: {"entryId": "c1_rural_orchard_cider_courtyard_homestead", "interactionSockets": [{"id": "socket_homestead_main_portal", "actionId": "enter_orchard_cider_homestead", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1875, "z": -0.125}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.1875, "z": 0.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.1875, "z": 0.625}, "yawRad": 3.141592653589793}}, {"id": "socket_homestead_yard_gate", "actionId": "toggle_homestead_yard_gate", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 5}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.75}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.75}, "yawRad": 3.141592653589793}}, {"id": "socket_homestead_weathervane", "actionId": "inspect_homestead_weathervane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1875, "z": 1}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.1875, "z": 1.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.1875, "z": 1.5}, "yawRad": 3.141592653589793}}, {"id": "socket_homestead_orchard_sign", "actionId": "read_orchard_harvest_sign", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.375, "y": 0, "z": 5}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.375, "y": 0, "z": 5.75}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.375, "y": 0, "z": 5.75}, "yawRad": 3.141592653589793}}]} }),
  c1_rural_windmill_granary_l_farmstead: Object.freeze({ mod: _p2Mod6, vs: 0.1, span: Object.freeze([148, 138, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -6.7, y: 0.0, z: -5.6 }), max: Object.freeze({ x: 6.7, y: 13.7, z: 5.6 }) }), kineticParts: [{"node": "windmill_farmstead_sail_rotor", "mode": "rotate", "axis": [0, 0, 1]}, {"node": "windmill_farmstead_grain_hoist", "mode": "rotate", "axis": [0, 1, 0]}] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  return masterRuralPart1Entry(entry);
}
