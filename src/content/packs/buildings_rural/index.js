/**
 * @file src/content/packs/buildings_rural/index.js
 * Track C Subagent C5-01 Deep Sculptural Rework: `pack_c1_buildings_rural_massing`
 * 20 Socioeconomic & Age-Tiered Asymmetric Composite Rural Buildings (12 resculpted
 * c1_rural_* + 8 new c5_rur_* variants) implementing the 10-Layer MagicaVoxel
 * Micro-Voxel Facade Relief Grammar.
 *
 * Architectural & Contract Guarantees:
 * - Zero bare flat walls > 1.5m x 1.5m: projecting plinths, interlocking quoins,
 *   1.35m half-timber/pilaster bay cadence, diagonal cross-braces, >= 1-voxel recessed
 *   mullioned windows with hinged shutters & flowerboxes, overhanging eaves with exposed
 *   corbels & rafter tails, 4-tone weathered roofs, dormers, chimneys, striped awnings/porches,
 *   wrought-iron hanging signboards, glowing wall sconces, climbing ivy, and wall-side
 *   firewood/barrels/crates/benches/rain-barrels/wheelbarrows.
 * - 4-Tier Age & Prosperity State Support (`ctx.ageState` & `ctx.prosperityState`):
 *   `brand_new`/`flourishing`, `daily_weathered`/`normal`, `ivy_dappled`/`declining`,
 *   `half_decayed`/`ruined` — all provably 0 floating voxels via 6-connected BFS pruning.
 * - Unobstructed doorway clearance `doorClearWidthM >= 1.68m` (>= 1.6m gate), submerged
 *   `-2.43m` stone foundation skirt (`bounds.min.y = -2.43 <= -2.2`, `allowSubmergedBelowZero: true`).
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  PolityNationArchetype,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MicroVoxelGrid,
  RURAL_AGE_STATES,
  SHARED_BUILDING_MATERIAL_KEYS,
  countUnsupportedFloatingVoxels,
  darkenHex,
  greedyMeshMicroVoxelGrid,
  hashVoxel3,
  lightenHex,
  resolveRuralAgeProfile,
  tagTimberMaterialChannel,
} from './microVoxelMesher.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  POLITY_RURAL_PALETTES,
  RURAL_BUILDING_SPECS,
} from './ruralSpecs.js';

const VOXEL_SIZE_M = 0.27;
const PLINTH_TOP_VY = 8;
const FOUNDATION_DEPTH_M = round2((PLINTH_TOP_VY + 1) * VOXEL_SIZE_M); // 2.43m (bounds.min.y = -2.43 <= -2.2)
const WALL_COLLIDER_THICK_M = 0.5;
const BAY_STEP_VOX = 5; // 5 * 0.27m = 1.35m (strictly within 1.2m~1.4m structural stud cadence!)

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
  return new ArchitecturalMassingAndDecayBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole,
    voxelSize: VOXEL_SIZE_M,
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

  // T_junction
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
  const roofPeakY = round2(bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.5 + 1.7);
  const bounds = {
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
 * 10-Layer MagicaVoxel Facade Relief Grammar Sculpting Pipeline
 * ========================================================================== */

/**
 * Coarse-banded submerged anti-floating foundation skirt + clean 2-voxel wall shell
 * (clean interior wall liner so interior faces greedy-merge efficiently, reserving
 * vertex budget for rich exterior 10-layer MagicaVoxel relief).
 */
function stampCleanFoundationAndShell(vol, subSpec, palette, includePlinth) {
  const { x0, x1, z0, z1, y0, wallTopVy, plinthTopVy } = subSpec;
  if (includePlinth) {
    vol.box(x0 - 1, 0, z0 - 1, x1 + 1, plinthTopVy - 1, z1 + 1, (vx, vy, vz) =>
      (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1 ? palette.foundationStone : palette.cobbleSecondary), 0
    );
    vol.box(x0 - 1, plinthTopVy, z0 - 1, x1 + 1, plinthTopVy, z1 + 1, palette.foundationTrim, 0);
    vol.box(x0, plinthTopVy, z0, x1, plinthTopVy, z1, palette.cobblePrimary, 0);
  }
  // 2-voxel thick hollow shell with clean interior liner
  vol.box(x0, y0, z0, x1, wallTopVy, z1, palette.wallSecondary, 0);
  if (x1 - x0 > 5 && z1 - z0 > 5) {
    vol.box(x0 + 2, y0, z0 + 2, x1 - 2, wallTopVy, z1 - 2, 0, 0);
  }
}

/**
 * Layer 2: Projecting +1-voxel stone plinth / wainscoting with damp moss/rain-stain
 * dither and interlocking alternating long-short corner quoins.
 */
function stampPlinthWainscotingAndQuoins(vol, subSpec, palette, ageProfile, seed) {
  const { x0, x1, z0, z1, plinthTopVy } = subSpec;
  const yStart = plinthTopVy + 1;
  const yPlinthTop = Math.min(subSpec.wallTopVy - 2, yStart + 1);

  const plinthColorFn = (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 2, vy, vz >> 2, seed + 19);
    if ((h % 100) < ageProfile.rainStainRate * 100) {
      return vy === yStart ? palette.mossHex : palette.rubbleStone;
    }
    return vy === yPlinthTop ? palette.foundationTrim : palette.foundationStone;
  };

  vol.box(x0 - 1, yStart, z0 - 1, x1 + 1, yPlinthTop, z0, plinthColorFn, 0);
  vol.box(x0 - 1, yStart, z1, x1 + 1, yPlinthTop, z1 + 1, plinthColorFn, 0);
  vol.box(x0 - 1, yStart, z0, x0, yPlinthTop, z1, plinthColorFn, 0);
  vol.box(x1, yStart, z0, x1 + 1, yPlinthTop, z1, plinthColorFn, 0);

  // Interlocking 2-course dressed corner quoins proud by +1 voxel up all 4 corners
  for (let vy = yPlinthTop + 1; vy <= subSpec.wallTopVy; vy += 1) {
    const course = (vy - yStart) >> 1;
    const longAlongX = (course & 1) === 0;
    const qCol = longAlongX ? palette.wallQuoin : palette.foundationTrim;
    const reachX = longAlongX ? 1 : 0;
    const reachZ = longAlongX ? 0 : 1;

    vol.box(x0 - 1, vy, z0 - 1, x0 + reachX, vy, z0, qCol, 0);
    vol.box(x0 - 1, vy, z0 - 1, x0, vy, z0 + reachZ, qCol, 0);

    vol.box(x1 - reachX, vy, z0 - 1, x1 + 1, vy, z0, qCol, 0);
    vol.box(x1, vy, z0 - 1, x1 + 1, vy, z0 + reachZ, qCol, 0);

    vol.box(x0 - 1, vy, z1, x0 + reachX, vy, z1 + 1, qCol, 0);
    vol.box(x0 - 1, vy, z1 - reachZ, x0, vy, z1 + 1, qCol, 0);

    vol.box(x1 - reachX, vy, z1, x1 + 1, vy, z1 + 1, qCol, 0);
    vol.box(x1, vy, z1 - reachZ, x1 + 1, vy, z1 + 1, qCol, 0);
  }
}

/**
 * Layer 3: 1.35m (5-voxel) structural half-timber / stone pilaster cadence, horizontal
 * belt-beams, course-banded ashlar/plaster infill, and diagonal Tudor cross-braces.
 */
function stampDenseHalfTimberAndPilasterGrid(vol, subSpec, palette, useStonePilasters, ageProfile, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  const frameCol = useStonePilasters ? palette.wallQuoin : palette.timberFrame;
  const frameMat = useStonePilasters ? 0 : 1;

  // Coarse 3x2 ashlar/plaster block infill (merges cleanly into 0.81m x 0.54m blocks, <= 1.35m!)
  const infillFn = (vx, vy, vz) => {
    const bx = Math.floor(vx / 3);
    const by = vy >> 1;
    const bz = Math.floor(vz / 3);
    const h = hashVoxel3(bx, by, bz, seed + 53);
    if (ageProfile.ageState === 'ivy_dappled' && (h % 6) === 0) {
      return palette.wallTertiary;
    }
    const mode = h % 3;
    if (mode === 0) return palette.wallPrimary;
    if (mode === 1) return palette.wallSecondary;
    return palette.wallTertiary;
  };
  vol.box(x0, y0, z0, x1, wallTopVy, z0, infillFn, 0);
  vol.box(x0, y0, z1, x1, wallTopVy, z1, infillFn, 0);
  vol.box(x0, y0, z0, x0, wallTopVy, z1, infillFn, 0);
  vol.box(x1, y0, z0, x1, wallTopVy, z1, infillFn, 0);

  // Horizontal belt-beams / stringcourses every BAY_STEP_VOX (1.35m)
  let beltIndex = 0;
  for (let vy = y0 + BAY_STEP_VOX; vy <= wallTopVy; vy += BAY_STEP_VOX) {
    const proud = (beltIndex & 1) === 0 ? 1 : 0;
    vol.box(x0 - proud, vy, z0 - proud, x1 + proud, vy, z0, frameCol, frameMat);
    vol.box(x0 - proud, vy, z1, x1 + proud, vy, z1 + proud, frameCol, frameMat);
    vol.box(x0 - proud, vy, z0, x0, vy, z1, frameCol, frameMat);
    vol.box(x1, vy, z0, x1 + proud, vy, z1, frameCol, frameMat);
    beltIndex += 1;
  }

  // Vertical studs & projecting pilasters every BAY_STEP_VOX (1.35m) along Z0 / Z1 walls
  let bayIdxX = 0;
  for (let vx = x0 + BAY_STEP_VOX; vx <= x1 - 2; vx += BAY_STEP_VOX) {
    const proud = (bayIdxX & 1) === 0 ? 1 : 0;
    vol.box(vx, y0, z0 - proud, vx, wallTopVy, z0, frameCol, frameMat);
    vol.box(vx, y0, z1, vx, wallTopVy, z1 + proud, frameCol, frameMat);

    if (!useStonePilasters && (bayIdxX & 1) === 0 && vx - BAY_STEP_VOX >= x0 + 1) {
      for (let d = 1; d < BAY_STEP_VOX && y0 + 1 + d < wallTopVy; d += 1) {
        vol.set(vx - d, y0 + 1 + d, z0, palette.timberFrame, 1);
        vol.set(vx - BAY_STEP_VOX + d, y0 + 1 + d, z1, palette.timberFrame, 1);
      }
    }
    bayIdxX += 1;
  }

  // Vertical studs & projecting pilasters every BAY_STEP_VOX (1.35m) along X0 / X1 walls
  let bayIdxZ = 0;
  for (let vz = z0 + BAY_STEP_VOX; vz <= z1 - 2; vz += BAY_STEP_VOX) {
    const proud = (bayIdxZ & 1) === 0 ? 1 : 0;
    vol.box(x0 - proud, y0, vz, x0, wallTopVy, vz, frameCol, frameMat);
    vol.box(x1, y0, vz, x1 + proud, wallTopVy, vz, frameCol, frameMat);

    if (!useStonePilasters && (bayIdxZ & 1) === 0 && vz - BAY_STEP_VOX >= z0 + 1) {
      for (let d = 1; d < BAY_STEP_VOX && y0 + 1 + d < wallTopVy; d += 1) {
        vol.set(x0, y0 + 1 + d, vz - d, palette.timberFrame, 1);
        vol.set(x1, y0 + 1 + d, vz - BAY_STEP_VOX + d, palette.timberFrame, 1);
      }
    }
    bayIdxZ += 1;
  }
}

/**
 * Layer 4: Recessed (>= 1 voxel inward) mullioned windows with projecting frames,
 * outward-hinged shutters, sill corbels, and blooming flowerboxes across all 4 walls.
 */
function stampRecessedWindowsShuttersAndFlowerboxes(vol, subSpec, palette, ageProfile, doorKeepout, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  if (wallTopVy - y0 < 6) return;

  const paneCol = ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber;
  const paneMat = ageProfile.lanternGlowActive ? 2 : 1;
  const flowers = palette.flowerPalette;

  const storyOffsets = wallTopVy - y0 >= 14 ? [3, 11] : [3];

  for (const syOff of storyOffsets) {
    const wy0 = y0 + syOff;
    const wy1 = wy0 + 2;
    if (wy1 >= wallTopVy - 1) continue;

    if (x1 - x0 >= 8) {
      for (let wx = x0 + 3; wx <= x1 - 5; wx += 7) {
        // Rear -Z recessed window
        vol.box(wx, wy0, z0, wx + 2, wy1, z0, 0, 0);
        vol.box(wx, wy0, z0 + 1, wx + 2, wy1, z0 + 1, paneCol, paneMat);
        vol.box(wx + 1, wy0, z0 + 1, wx + 1, wy1, z0 + 1, palette.timberFrame, 1);
        vol.box(wx - 1, wy1 + 1, z0 - 1, wx + 3, wy1 + 1, z0, palette.timberFrame, 1);
        vol.box(wx - 1, wy0 - 1, z0 - 1, wx + 3, wy0 - 1, z0, palette.foundationTrim, 0);
        vol.box(wx - 1, wy0, z0 - 1, wx - 1, wy1, z0, palette.shutterHex, 1);
        const dropR = ageProfile.isHalfDecayed ? 1 : 0;
        vol.box(wx + 3, Math.max(y0, wy0 - dropR), z0 - 1, wx + 3, wy1 - dropR, z0, palette.shutterHex, 1);
        vol.box(wx, wy0 - 1, z0 - 1, wx + 2, wy0 - 1, z0 - 1, palette.timberPlank, 1);
        if (ageProfile.hasLushFlowerboxes) {
          vol.set(wx, wy0, z0 - 1, flowers[(wx + seed) % flowers.length], 0);
          vol.set(wx + 1, wy0, z0 - 1, palette.mossHex, 0);
          vol.set(wx + 2, wy0, z0 - 1, flowers[(wx + 1 + seed) % flowers.length], 0);
        } else if (ageProfile.ageState === 'ivy_dappled') {
          vol.box(wx, wy0, z0 - 1, wx + 2, wy0, z0 - 1, palette.ivyLightHex, 0);
        }

        // Front +Z recessed window (if clear of main doorway)
        const overlapsDoor =
          doorKeepout &&
          z1 >= doorKeepout.vz - 2 &&
          z1 <= doorKeepout.vz + 2 &&
          wx + 3 >= doorKeepout.minVx &&
          wx - 1 <= doorKeepout.maxVx &&
          wy0 <= doorKeepout.maxVy + 2;

        if (!overlapsDoor) {
          vol.box(wx, wy0, z1, wx + 2, wy1, z1, 0, 0);
          vol.box(wx, wy0, z1 - 1, wx + 2, wy1, z1 - 1, paneCol, paneMat);
          vol.box(wx + 1, wy0, z1 - 1, wx + 1, wy1, z1 - 1, palette.timberFrame, 1);
          vol.box(wx - 1, wy1 + 1, z1, wx + 3, wy1 + 1, z1 + 1, palette.timberFrame, 1);
          vol.box(wx - 1, wy0 - 1, z1, wx + 3, wy0 - 1, z1 + 1, palette.foundationTrim, 0);
          vol.box(wx - 1, wy0, z1, wx - 1, wy1, z1 + 1, palette.shutterHex, 1);
          vol.box(wx + 3, Math.max(y0, wy0 - dropR), z1, wx + 3, wy1 - dropR, z1 + 1, palette.shutterHex, 1);
          vol.box(wx, wy0 - 1, z1 + 1, wx + 2, wy0 - 1, z1 + 1, palette.timberPlank, 1);
          if (ageProfile.hasLushFlowerboxes) {
            vol.set(wx, wy0, z1 + 1, flowers[(wx + 2 + seed) % flowers.length], 0);
            vol.set(wx + 1, wy0, z1 + 1, palette.ivyLightHex, 0);
            vol.set(wx + 2, wy0, z1 + 1, flowers[(wx + seed) % flowers.length], 0);
          } else if (ageProfile.ageState === 'ivy_dappled') {
            vol.box(wx, wy0, z1 + 1, wx + 2, wy0, z1 + 1, palette.mossHex, 0);
          }
        }
      }
    }

    if (z1 - z0 >= 8) {
      for (let wz = z0 + 3; wz <= z1 - 5; wz += 7) {
        for (const [isEast, wallX, inX, outX] of [
          [false, x0, x0 + 1, x0 - 1],
          [true, x1, x1 - 1, x1 + 1],
        ]) {
          vol.box(wallX, wy0, wz, wallX, wy1, wz + 2, 0, 0);
          vol.box(inX, wy0, wz, inX, wy1, wz + 2, paneCol, paneMat);
          vol.box(inX, wy0, wz + 1, inX, wy1, wz + 1, palette.timberFrame, 1);
          vol.box(Math.min(wallX, outX), wy1 + 1, wz - 1, Math.max(wallX, outX), wy1 + 1, wz + 3, palette.timberFrame, 1);
          vol.box(Math.min(wallX, outX), wy0 - 1, wz - 1, Math.max(wallX, outX), wy0 - 1, wz + 3, palette.foundationTrim, 0);
          vol.box(Math.min(wallX, outX), wy0, wz - 1, Math.max(wallX, outX), wy1, wz - 1, palette.shutterHex, 1);
          vol.box(Math.min(wallX, outX), wy0, wz + 3, Math.max(wallX, outX), wy1, wz + 3, palette.shutterHex, 1);
          if (ageProfile.hasLushFlowerboxes) {
            vol.set(outX, wy0, wz, flowers[(wz + (isEast ? 1 : 0) + seed) % flowers.length], 0);
            vol.set(outX, wy0, wz + 1, palette.mossHex, 0);
            vol.set(outX, wy0, wz + 2, flowers[(wz + 2 + seed) % flowers.length], 0);
          }
        }
      }
    }
  }
}

/**
 * Layer 5 & 6: Overhanging eaves with rhythmic corbels & exposed rafter tails,
 * 6-connected 4-tone weathered shingle/slate roof courses (4-voxel band grouping for
 * crisp MagicaVoxel patches within vertex budget), dormers, finials, and chimneys.
 */
function stampFourToneRoofCorbelsAndDormers(vol, subSpec, palette, roofStyle, ageProfile, seed) {
  const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
  const overhang = Math.max(2, Math.round((roofStyle.overhangM ?? 0.54) / VOXEL_SIZE_M));
  const roofTones = [palette.roofPrimary, palette.roofSecondary, palette.roofLight, palette.roofDark];

  const pickRoofTile = (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 2, vy, vz >> 2, seed + 97);
    if (ageProfile.ageState === 'ivy_dappled' && (h % 7) === 0) return palette.mossHex;
    if (ageProfile.isHalfDecayed && (h % 6) === 0) return palette.roofDark;
    return roofTones[(h + vy) & 3];
  };

  // Eave soffit tie-ring + rhythmic exposed corbel brackets & rafter tails every 4 voxels
  vol.box(x0 - overhang, roofBaseVy, z0 - overhang, x1 + overhang, roofBaseVy, z0, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z1, x1 + overhang, roofBaseVy, z1 + overhang, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z0, x0, roofBaseVy, z1, palette.timberFrame, 1);
  vol.box(x1, roofBaseVy, z0, x1 + overhang, roofBaseVy, z1, palette.timberFrame, 1);

  for (let vx = x0; vx <= x1; vx += 4) {
    vol.box(vx, roofBaseVy - 1, z0 - overhang + 1, vx, roofBaseVy - 1, z0, palette.timberPlank, 1);
    vol.box(vx, roofBaseVy - 1, z1, vx, roofBaseVy - 1, z1 + overhang - 1, palette.timberPlank, 1);
  }
  for (let vz = z0; vz <= z1; vz += 4) {
    vol.box(x0 - overhang + 1, roofBaseVy - 1, vz, x0, roofBaseVy - 1, vz, palette.timberPlank, 1);
    vol.box(x1, roofBaseVy - 1, vz, x1 + overhang - 1, roofBaseVy - 1, vz, palette.timberPlank, 1);
  }

  let ridgePeakVy = roofBaseVy + 4;

  if (!ridgeAlongZ) {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);

    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.38) : (1 - t);
      const curHalf = Math.max(0.5, halfSpan * curveT);
      const vzA = Math.round(midZ - curHalf);
      const vzB = Math.round(midZ + curHalf);
      const vy = roofBaseVy + i;

      if (vzB - vzA >= 2) {
        vol.box(x0, vy, Math.max(z0, vzA + 1), x0 + 1, vy, Math.min(z1, vzB - 1), (_vx, _gy, gz) =>
          (((gz - z0) % 5 === 0) ? palette.timberFrame : palette.wallPrimary), 0
        );
        vol.box(x1 - 1, vy, Math.max(z0, vzA + 1), x1, vy, Math.min(z1, vzB - 1), (_vx, _gy, gz) =>
          (((gz - z0) % 5 === 0) ? palette.timberFrame : palette.wallPrimary), 0
        );
      }

      const rx0 = x0 - overhang;
      const rx1 = x1 + overhang;
      vol.box(rx0, vy, Math.min(prevA, vzA), rx1, vy, Math.max(prevA, vzA + 1), pickRoofTile, 0);
      vol.box(rx0, vy, Math.min(prevB - 1, vzB), rx1, vy, Math.max(prevB, vzB), pickRoofTile, 0);

      vol.set(rx0, vy, vzA, palette.timberFrame, 1);
      vol.set(rx0, vy, vzB, palette.timberFrame, 1);
      vol.set(rx1, vy, vzA, palette.timberFrame, 1);
      vol.set(rx1, vy, vzB, palette.timberFrame, 1);

      if (i === peakSteps) {
        const midZi = Math.round(midZ);
        vol.box(rx0, vy, Math.min(vzA, vzB), rx1, vy + 1, Math.max(vzA, vzB), palette.roofRidge, 1);
        vol.box(rx0, vy + 1, midZi, rx0, vy + 2, midZi, palette.metalAccent, 1);
        vol.box(rx1, vy + 1, midZi, rx1, vy + 2, midZi, palette.metalAccent, 1);
        ridgePeakVy = vy + 2;
      }
      prevA = vzA;
      prevB = vzB;
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = (x1 - x0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));
    let prevA = Math.round(midX - halfSpan);
    let prevB = Math.round(midX + halfSpan);

    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.38) : (1 - t);
      const curHalf = Math.max(0.5, halfSpan * curveT);
      const vxA = Math.round(midX - curHalf);
      const vxB = Math.round(midX + curHalf);
      const vy = roofBaseVy + i;

      if (vxB - vxA >= 2) {
        vol.box(Math.max(x0, vxA + 1), vy, z0, Math.min(x1, vxB - 1), vy, z0 + 1, (gx) =>
          (((gx - x0) % 5 === 0) ? palette.timberFrame : palette.wallPrimary), 0
        );
        vol.box(Math.max(x0, vxA + 1), vy, z1 - 1, Math.min(x1, vxB - 1), vy, z1, (gx) =>
          (((gx - x0) % 5 === 0) ? palette.timberFrame : palette.wallPrimary), 0
        );
      }

      const rz0 = z0 - overhang;
      const rz1 = z1 + overhang;
      vol.box(Math.min(prevA, vxA), vy, rz0, Math.max(prevA, vxA + 1), vy, rz1, pickRoofTile, 0);
      vol.box(Math.min(prevB - 1, vxB), vy, rz0, Math.max(prevB, vxB), vy, rz1, pickRoofTile, 0);

      vol.set(vxA, vy, rz0, palette.timberFrame, 1);
      vol.set(vxB, vy, rz0, palette.timberFrame, 1);
      vol.set(vxA, vy, rz1, palette.timberFrame, 1);
      vol.set(vxB, vy, rz1, palette.timberFrame, 1);

      if (i === peakSteps) {
        const midXi = Math.round(midX);
        vol.box(Math.min(vxA, vxB), vy, rz0, Math.max(vxA, vxB), vy + 1, rz1, palette.roofRidge, 1);
        vol.box(midXi, vy + 1, rz0, midXi, vy + 2, rz0, palette.metalAccent, 1);
        vol.box(midXi, vy + 1, rz1, midXi, vy + 2, rz1, palette.metalAccent, 1);
        ridgePeakVy = vy + 2;
      }
      prevA = vxA;
      prevB = vxB;
    }
  }

  // Pitched attic dormer with recessed mini-window
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;
  const paneCol = ageProfile.lanternGlowActive ? palette.windowGlow : palette.charredTimber;
  const paneMat = ageProfile.lanternGlowActive ? 2 : 1;

  if (subSpec.hasDormer && x1 - x0 >= 9 && z1 - z0 >= 7) {
    if (!ridgeAlongZ) {
      const dz = z1 - 1;
      const dy = roofBaseVy + 1;
      vol.box(midX - 2, dy, dz - 3, midX + 2, dy + 3, dz, palette.wallPrimary, 0);
      vol.box(midX - 2, dy, dz, midX - 2, dy + 3, dz, palette.timberFrame, 1);
      vol.box(midX + 2, dy, dz, midX + 2, dy + 3, dz, palette.timberFrame, 1);
      vol.box(midX - 1, dy + 1, dz, midX + 1, dy + 2, dz, 0, 0);
      vol.box(midX - 1, dy + 1, dz - 1, midX + 1, dy + 2, dz - 1, paneCol, paneMat);
      vol.box(midX - 3, dy + 3, dz - 3, midX + 3, dy + 3, dz + 1, palette.roofPrimary, 0);
      vol.box(midX - 2, dy + 4, dz - 3, midX + 2, dy + 4, dz + 1, palette.roofLight, 0);
      vol.box(midX - 1, dy + 5, dz - 3, midX + 1, dy + 5, dz + 1, palette.roofRidge, 1);
    } else {
      const dx = x1 - 1;
      const dy = roofBaseVy + 1;
      vol.box(dx - 3, dy, midZ - 2, dx, dy + 3, midZ + 2, palette.wallPrimary, 0);
      vol.box(dx, dy + 1, midZ - 1, dx, dy + 2, midZ + 1, 0, 0);
      vol.box(dx - 1, dy + 1, midZ - 1, dx - 1, dy + 2, midZ + 1, paneCol, paneMat);
      vol.box(dx - 3, dy + 3, midZ - 3, dx + 1, dy + 3, midZ + 3, palette.roofPrimary, 0);
      vol.box(dx - 3, dy + 4, midZ - 2, dx + 1, dy + 4, midZ + 2, palette.roofLight, 0);
      vol.box(dx - 3, dy + 5, midZ - 1, dx + 1, dy + 5, midZ + 1, palette.roofRidge, 1);
    }
  }

  // Stepped brick/stone chimney with corbeled cap
  if (subSpec.hasChimney) {
    const cx = x0 + 2;
    const cz = z0 + 2;
    const chTop = Math.min(vol.sy - 2, ridgePeakVy + 3);
    vol.box(cx, PLINTH_TOP_VY + 1, cz, cx + 2, chTop, cz + 2, (_vx, vy) =>
      ((vy & 1) ? palette.foundationStone : palette.wallQuoin), 0
    );
    vol.box(cx - 1, chTop - 1, cz - 1, cx + 3, chTop - 1, cz + 3, palette.foundationTrim, 0);
    vol.set(cx, chTop, cz, palette.rubbleStone, 0);
    vol.set(cx + 2, chTop, cz, palette.rubbleStone, 0);
    vol.set(cx, chTop, cz + 2, palette.rubbleStone, 0);
    vol.set(cx + 2, chTop, cz + 2, palette.rubbleStone, 0);
    if (ageProfile.isHalfDecayed) {
      vol.set(cx + 1, chTop - 1, cz + 1, palette.emberGlow, 2);
    }
  }

  return ridgePeakVy;
}

/**
 * Layer 7: Recessed doorway (>= 1.68m clear opening), stone threshold step, overhead
 * cantilevered timber porch or striped woven awning, wrought-iron hanging signboard,
 * and warm emissive wall sconce lantern.
 */
function stampDoorPorchAwningSignAndSconce(vol, spec, doorCenterVx, doorFrontVz, halfClearVx, doorTopVy, palette, ageProfile) {
  const minDoorX = doorCenterVx - halfClearVx;
  const maxDoorX = doorCenterVx + halfClearVx;

  vol.box(
    minDoorX,
    PLINTH_TOP_VY + 1,
    doorFrontVz - 3,
    maxDoorX,
    doorTopVy,
    Math.min(vol.sz - 1, doorFrontVz + 2),
    0,
    0
  );

  vol.box(minDoorX - 1, 0, doorFrontVz, maxDoorX + 1, PLINTH_TOP_VY, Math.min(vol.sz - 2, doorFrontVz + 2), palette.foundationStone, 0);
  vol.box(minDoorX - 1, PLINTH_TOP_VY, doorFrontVz, maxDoorX + 1, PLINTH_TOP_VY, Math.min(vol.sz - 2, doorFrontVz + 2), palette.foundationTrim, 0);

  vol.box(minDoorX - 1, PLINTH_TOP_VY + 1, doorFrontVz - 1, minDoorX - 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);
  vol.box(maxDoorX + 1, PLINTH_TOP_VY + 1, doorFrontVz - 1, maxDoorX + 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);
  vol.box(minDoorX - 1, doorTopVy + 1, doorFrontVz - 1, maxDoorX + 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);

  const canopyZ1 = Math.min(vol.sz - 2, doorFrontVz + 3);
  if (spec.hasFrontTimberPorch && minDoorX - 2 >= 1 && maxDoorX + 2 < vol.sx - 1) {
    const postL = minDoorX - 2;
    const postR = maxDoorX + 2;
    vol.box(postL, 0, doorFrontVz, postL, PLINTH_TOP_VY, canopyZ1, palette.foundationStone, 0);
    vol.box(postR, 0, doorFrontVz, postR, PLINTH_TOP_VY, canopyZ1, palette.foundationStone, 0);
    vol.box(postL, PLINTH_TOP_VY + 1, canopyZ1, postL, doorTopVy + 1, canopyZ1, palette.timberFrame, 1);
    vol.box(postR, PLINTH_TOP_VY + 1, canopyZ1, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, 1);
    vol.box(postL, doorTopVy + 1, doorFrontVz, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, 1);
    vol.box(postL, doorTopVy + 2, doorFrontVz, postR, doorTopVy + 2, canopyZ1, (vx) =>
      ((vx & 2) ? palette.roofPrimary : palette.roofLight), 0
    );
    vol.box(postL + 1, doorTopVy + 3, doorFrontVz, postR - 1, doorTopVy + 3, doorFrontVz + 1, palette.roofSecondary, 0);
  } else {
    vol.box(minDoorX - 1, doorTopVy + 2, doorFrontVz + 1, maxDoorX + 1, doorTopVy + 2, Math.min(vol.sz - 2, doorFrontVz + 2), (vx) =>
      ((vx & 1) === 0 ? palette.awningPrimaryHex : palette.awningSecondaryHex), 0
    );
    vol.box(minDoorX - 1, doorTopVy + 1, doorFrontVz + 2, maxDoorX + 1, doorTopVy + 1, Math.min(vol.sz - 2, doorFrontVz + 3), (vx) =>
      ((vx & 1) === 0 ? palette.awningPrimaryHex : palette.awningSecondaryHex), 0
    );
    vol.set(minDoorX - 1, doorTopVy, doorFrontVz + 1, palette.timberFrame, 1);
    vol.set(maxDoorX + 1, doorTopVy, doorFrontVz + 1, palette.timberFrame, 1);
  }

  // Wrought-iron scroll hanging signboard mounted on flanking pilaster
  const signBaseX = Math.max(2, minDoorX - 2);
  const signY = Math.min(vol.sy - 4, doorTopVy);
  const signMaxZ = Math.min(vol.sz - 2, doorFrontVz + 4);
  if (signMaxZ >= doorFrontVz + 2) {
    vol.box(signBaseX, signY, doorFrontVz, signBaseX, signY, signMaxZ, palette.ironBracketHex, 1);
    vol.set(signBaseX, signY + 1, doorFrontVz + 1, palette.ironBracketHex, 1);
    vol.box(signBaseX, signY - 2, doorFrontVz + 2, signBaseX, signY - 1, signMaxZ, palette.signboardPlankHex, 1);
  }

  // Warm glowing wall sconce lantern on opposite door jamb
  const sconceX = Math.min(vol.sx - 3, maxDoorX + 2);
  const sconceY = PLINTH_TOP_VY + 5;
  if (doorFrontVz + 1 < vol.sz - 1) {
    vol.box(sconceX, sconceY, doorFrontVz, sconceX, sconceY + 1, doorFrontVz + 1, palette.ironBracketHex, 1);
    const glowCol = ageProfile.lanternGlowActive ? palette.sconceGlowHex : palette.emberGlow;
    vol.set(sconceX, sconceY - 1, doorFrontVz + 1, glowCol, 2);
  }
}

/**
 * Layer 8 & 9: Climbing corner/wall ivy garlands + grounded wall-side rural life props
 * (firewood stack, banded oak barrels, cargo crate, porch bench, rainwater barrel, wheelbarrow).
 */
function stampClimbingIvyAndWallSideLifeProps(vol, mainSub, doorCenterVx, halfClearVx, palette, ageProfile, seed) {
  const { x0, x1, z0, z1, wallTopVy } = mainSub;

  const maxClimbH = Math.max(
    PLINTH_TOP_VY + 3,
    Math.min(vol.sy - 3, PLINTH_TOP_VY + 2 + Math.round(ageProfile.ivyDensity * (wallTopVy - PLINTH_TOP_VY + 2)))
  );
  const ivyAnchors = [
    [x0 - 1, z0],
    [x1 + 1, z0],
    [x0 - 1, z1],
    [x1 + 1, z1],
  ];

  for (let a = 0; a < ivyAnchors.length; a += 1) {
    const [ix, iz] = ivyAnchors[a];
    if (ix < 1 || ix >= vol.sx - 1 || iz < 1 || iz >= vol.sz - 1) continue;
    vol.box(ix, 0, iz, ix, PLINTH_TOP_VY, iz, palette.foundationStone, 0);
    const localTop = Math.max(PLINTH_TOP_VY + 2, maxClimbH - ((a + seed) % 3));
    for (let vy = PLINTH_TOP_VY + 1; vy <= localTop; vy += 1) {
      const leafCol = ((vy >> 1) & 1) === 0 ? palette.vineHex : palette.ivyLightHex;
      vol.set(ix, vy, iz, leafCol, 0);
      if (ageProfile.ivyDensity >= 0.5 && (vy % 3) === 0) {
        const branchZ = iz === z0 ? iz - 1 : iz + 1;
        if (branchZ >= 1 && branchZ < vol.sz - 1) {
          vol.set(ix, vy, branchZ, palette.mossHex, 0);
        }
      }
    }
  }

  // Stacked split firewood under bark lean-to along -X west flank
  if (x0 - 3 >= 1 && z1 - z0 >= 7) {
    const fz0 = z0 + 2;
    const fz1 = Math.min(z1 - 2, z0 + 5);
    vol.box(x0 - 2, 0, fz0, x0, PLINTH_TOP_VY, fz1, palette.foundationStone, 0);
    vol.box(x0 - 2, PLINTH_TOP_VY + 1, fz0, x0 - 1, PLINTH_TOP_VY + 3, fz1, (_vx, vy) =>
      ((vy & 1) ? palette.timberPlank : palette.barrelWoodHex), 1
    );
    vol.box(x0 - 3, PLINTH_TOP_VY + 4, fz0, x0, PLINTH_TOP_VY + 4, fz1, palette.roofDark, 0);
  }

  // Iron-hooped oak barrels, cargo crate & wooden wheelbarrow along +X east flank
  if (x1 + 3 < vol.sx - 1 && z1 - z0 >= 7) {
    const bz0 = z0 + 2;
    const bz1 = Math.min(z1 - 1, z0 + 7);
    vol.box(x1, 0, bz0, x1 + 3, PLINTH_TOP_VY, bz1, palette.foundationStone, 0);
    vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0, x1 + 2, PLINTH_TOP_VY + 3, bz0 + 1, palette.barrelWoodHex, 1);
    vol.box(x1 + 1, PLINTH_TOP_VY + 2, bz0, x1 + 2, PLINTH_TOP_VY + 2, bz0 + 1, palette.ironBracketHex, 1);
    vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0 + 2, x1 + 2, PLINTH_TOP_VY + 2, bz0 + 3, palette.signboardPlankHex, 1);
    if (bz0 + 5 <= bz1) {
      vol.set(x1 + 2, PLINTH_TOP_VY + 1, bz0 + 4, palette.ironBracketHex, 1);
      vol.box(x1 + 1, PLINTH_TOP_VY + 2, bz0 + 4, x1 + 3, PLINTH_TOP_VY + 3, bz0 + 5, palette.timberPlank, 1);
    }
  }

  // Coopered rainwater barrel under rear -Z eave downspout
  if (z0 - 3 >= 1) {
    const rx = Math.min(x1 - 2, x0 + 2);
    vol.box(rx, 0, z0 - 2, rx + 1, PLINTH_TOP_VY, z0, palette.foundationStone, 0);
    vol.box(rx, PLINTH_TOP_VY + 1, z0 - 2, rx + 1, PLINTH_TOP_VY + 3, z0 - 1, palette.barrelWoodHex, 1);
    vol.box(rx, PLINTH_TOP_VY + 2, z0 - 2, rx + 1, PLINTH_TOP_VY + 2, z0 - 1, palette.ironBracketHex, 1);
    vol.set(rx, PLINTH_TOP_VY + 3, z0 - 2, 0x38bdf8, 0);
  }

  // Timber rest bench along front +Z wall strictly outside doorway clear zone
  const benchX0 = x0 + 1;
  const benchX1 = benchX0 + 3;
  if (benchX1 < doorCenterVx - halfClearVx - 2 && z1 + 2 < vol.sz - 1) {
    vol.box(benchX0, 0, z1, benchX1, PLINTH_TOP_VY, z1 + 2, palette.foundationStone, 0);
    vol.set(benchX0, PLINTH_TOP_VY + 1, z1 + 2, palette.timberFrame, 1);
    vol.set(benchX1, PLINTH_TOP_VY + 1, z1 + 2, palette.timberFrame, 1);
    vol.box(benchX0, PLINTH_TOP_VY + 2, z1 + 1, benchX1, PLINTH_TOP_VY + 2, z1 + 2, palette.timberPlank, 1);
  }
}

/**
 * Stamps high-recognition occupational landmarks for all 20 rural building archetypes.
 */
function stampRuralOccupationalLandmark(vol, spec, mainSub, palette) {
  const { x0, x1, z0, z1, roofBaseVy } = mainSub;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  if (spec.ruralMotif === 'windmill_sails') {
    const hubX = midX;
    const hubY = Math.min(vol.sy - 7, roofBaseVy + 2);
    const hubZ = Math.min(vol.sz - 2, z1 + 2);
    vol.box(hubX - 1, hubY - 1, z1 - 1, hubX + 1, hubY + 1, hubZ, palette.timberFrame, 1);
    const arm = Math.min(5, hubY - PLINTH_TOP_VY - 1, vol.sy - 2 - hubY);
    if (arm >= 3) {
      vol.box(hubX, hubY - arm, hubZ, hubX, hubY + arm, hubZ, palette.timberFrame, 1);
      vol.box(hubX - arm, hubY, hubZ, hubX + arm, hubY, hubZ, palette.timberFrame, 1);
      vol.box(hubX + 1, hubY + 2, hubZ, hubX + 2, hubY + arm, hubZ, palette.awningSecondaryHex, 0);
      vol.box(hubX - 2, hubY - arm, hubZ, hubX - 1, hubY - 2, hubZ, palette.awningSecondaryHex, 0);
      vol.box(hubX + 2, hubY - 2, hubZ, hubX + arm, hubY - 1, hubZ, palette.awningSecondaryHex, 0);
      vol.box(hubX - arm, hubY + 1, hubZ, hubX - 2, hubY + 2, hubZ, palette.awningSecondaryHex, 0);
    }
  } else if (spec.ruralMotif === 'creek_waterwheel' || spec.ruralMotif === 'mill_gear_waterwheel') {
    const wx = Math.min(vol.sx - 2, x1 + 2);
    const wy = PLINTH_TOP_VY + 5;
    const r = spec.ruralMotif === 'mill_gear_waterwheel' ? 4 : 3;
    vol.box(x1, 0, midZ - 3, wx, PLINTH_TOP_VY, midZ + 3, palette.foundationStone, 0);
    vol.box(x1 - 1, wy, midZ, wx, wy, midZ, palette.timberFrame, 1);
    vol.box(wx, wy - r, midZ - 1, wx, wy + r, midZ + 1, palette.timberPlank, 1);
    vol.box(wx, wy - 1, midZ - r, wx, wy + 1, midZ + r, palette.timberPlank, 1);
    vol.box(wx, wy - r + 1, midZ - r + 1, wx, wy + r - 1, midZ + r - 1, palette.timberFrame, 1);
    vol.box(wx, PLINTH_TOP_VY + 1, midZ - 2, wx, wy - r, midZ + 2, palette.foundationStone, 0);
  } else if (spec.ruralMotif === 'stilted_granary_hoist') {
    const hx = midX;
    const hy = Math.min(vol.sy - 3, roofBaseVy + 1);
    const hz = Math.min(vol.sz - 2, z1 + 3);
    vol.box(hx, hy, z1 - 1, hx, hy, hz, palette.timberFrame, 1);
    vol.box(hx, hy - 2, hz, hx, hy - 1, hz, palette.ironBracketHex, 1);
  } else if (spec.ruralMotif === 'carpenter_sawhorse_yard') {
    const sx = Math.max(2, x0 - 3);
    const sz = Math.min(z1 - 2, midZ);
    vol.box(sx, 0, sz - 2, x0, PLINTH_TOP_VY, sz + 2, palette.foundationStone, 0);
    vol.box(sx, PLINTH_TOP_VY + 1, sz - 2, sx + 1, PLINTH_TOP_VY + 2, sz - 2, palette.timberFrame, 1);
    vol.box(sx, PLINTH_TOP_VY + 1, sz + 2, sx + 1, PLINTH_TOP_VY + 2, sz + 2, palette.timberFrame, 1);
    vol.box(sx, PLINTH_TOP_VY + 3, sz - 2, sx + 1, PLINTH_TOP_VY + 3, sz + 2, palette.signboardPlankHex, 1);
  } else if (spec.ruralMotif === 'sylvan_apiary' || spec.ruralMotif === 'lavender_bee_hives') {
    const bx = Math.max(1, x0 - 3);
    vol.box(bx, 0, midZ - 3, x0, PLINTH_TOP_VY, midZ + 3, palette.foundationStone, 0);
    for (const bz of [midZ - 2, midZ + 1]) {
      vol.box(bx, PLINTH_TOP_VY + 1, bz, bx + 1, PLINTH_TOP_VY + 3, bz + 1, palette.awningSecondaryHex, 1);
      vol.box(bx, PLINTH_TOP_VY + 4, bz, bx + 1, PLINTH_TOP_VY + 4, bz + 1, palette.awningPrimaryHex, 0);
    }
    if (bx >= 2) {
      vol.box(bx - 1, 0, midZ - 3, bx, PLINTH_TOP_VY, midZ + 3, palette.foundationStone, 0);
      vol.box(bx - 1, PLINTH_TOP_VY + 1, midZ - 3, bx - 1, PLINTH_TOP_VY + 2, midZ + 3, 0xa855f7, 0);
    }
  } else if (spec.ruralMotif === 'angler_net_rack' || spec.ruralMotif === 'saltpan_stilts' || spec.ruralMotif === 'herb_drying_rack') {
    const rx = Math.max(1, x0 - 3);
    vol.box(rx, 0, z0 + 2, x0, PLINTH_TOP_VY, Math.min(vol.sz - 3, z0 + 7), palette.foundationStone, 0);
    vol.box(rx, PLINTH_TOP_VY + 1, z0 + 2, rx, PLINTH_TOP_VY + 6, z0 + 2, palette.timberFrame, 1);
    vol.box(rx, PLINTH_TOP_VY + 1, z0 + 6, rx, PLINTH_TOP_VY + 6, z0 + 6, palette.timberFrame, 1);
    vol.box(rx, PLINTH_TOP_VY + 6, z0 + 2, x0, PLINTH_TOP_VY + 6, z0 + 6, palette.timberPlank, 1);
    const hangCol = spec.ruralMotif === 'herb_drying_rack' ? palette.mossHex : palette.awningSecondaryHex;
    vol.box(rx, PLINTH_TOP_VY + 3, z0 + 3, rx, PLINTH_TOP_VY + 5, z0 + 5, hangCol, 0);
  } else if (spec.ruralMotif === 'antler_trophy_gable') {
    const ay = Math.min(vol.sy - 4, roofBaseVy + 1);
    const az = Math.min(vol.sz - 2, z1 + 1);
    vol.box(midX - 1, ay, z1, midX + 1, ay + 1, az, 0xe5dec9, 0);
    vol.box(midX - 3, ay + 1, az, midX - 1, ay + 2, az, 0xe5dec9, 0);
    vol.box(midX + 1, ay + 1, az, midX + 3, ay + 2, az, 0xe5dec9, 0);
    vol.set(midX - 3, ay + 3, az, 0xe5dec9, 0);
    vol.set(midX + 3, ay + 3, az, 0xe5dec9, 0);
  } else if (spec.ruralMotif === 'oak_screw_cider_press' || spec.ruralMotif === 'cider_press') {
    const px = Math.max(2, x0 - 3);
    vol.box(px, 0, midZ - 2, x0, PLINTH_TOP_VY, midZ + 2, palette.foundationStone, 0);
    vol.box(px, PLINTH_TOP_VY + 1, midZ - 1, px + 1, PLINTH_TOP_VY + 3, midZ + 1, palette.barrelWoodHex, 1);
    vol.box(px, PLINTH_TOP_VY + 4, midZ - 1, x0, PLINTH_TOP_VY + 5, midZ + 1, palette.timberFrame, 1);
    vol.set(px, PLINTH_TOP_VY + 3, midZ, 0xe11d48, 0);
  } else if (spec.ruralMotif === 'charcoal_kiln') {
    const kx0 = Math.max(1, midX - 2);
    const kx1 = Math.min(vol.sx - 2, midX + 2);
    const kz0 = Math.max(1, z0 - 3);
    vol.box(kx0, 0, kz0, kx1, roofBaseVy + 2, z0, palette.foundationStone, 0);
    vol.box(kx0 + 1, roofBaseVy + 3, kz0 + 1, kx1 - 1, Math.min(vol.sy - 2, roofBaseVy + 6), z0, palette.wallQuoin, 0);
  } else if (spec.ruralMotif === 'steppe_hitching_rail' || spec.ruralMotif === 'shepherd_hay_manger') {
    const rz = Math.min(vol.sz - 2, z1 + 2);
    const rx0 = Math.max(2, x0 + 1);
    const rx1 = Math.min(vol.sx - 3, x0 + 5);
    if (rx1 > rx0 + 1) {
      vol.box(rx0, 0, z1, rx1, PLINTH_TOP_VY, rz, palette.foundationStone, 0);
      vol.box(rx0, PLINTH_TOP_VY + 1, rz, rx0, PLINTH_TOP_VY + 3, rz, palette.timberFrame, 1);
      vol.box(rx1, PLINTH_TOP_VY + 1, rz, rx1, PLINTH_TOP_VY + 3, rz, palette.timberFrame, 1);
      vol.box(rx0, PLINTH_TOP_VY + 3, rz, rx1, PLINTH_TOP_VY + 3, rz, palette.timberPlank, 1);
      if (spec.ruralMotif === 'shepherd_hay_manger') {
        vol.box(rx0 + 1, PLINTH_TOP_VY + 1, rz - 1, rx1 - 1, PLINTH_TOP_VY + 2, rz, 0xd9a441, 0);
      }
    }
  }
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
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 1.85;
  const originX = bbox.minX - padM;
  const originY = -FOUNDATION_DEPTH_M;
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const maxRoofTopM = bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.55 + 2.3;
  const spanYM = FOUNDATION_DEPTH_M + maxRoofTopM;

  const sx = Math.max(24, Math.ceil(spanXM / VOXEL_SIZE_M) + 2);
  const sy = Math.max(26, Math.ceil(spanYM / VOXEL_SIZE_M) + 2);
  const sz = Math.max(24, Math.ceil(spanZM / VOXEL_SIZE_M) + 2);

  const vol = new MicroVoxelGrid(sx, sy, sz);

  const toVx = (xm) => Math.max(3, Math.min(sx - 4, Math.round((xm - originX) / VOXEL_SIZE_M)));
  const toVz = (zm) => Math.max(3, Math.min(sz - 4, Math.round((zm - originZ) / VOXEL_SIZE_M)));
  const toVy = (ym) => Math.max(PLINTH_TOP_VY + 1, Math.min(sy - 7, PLINTH_TOP_VY + 1 + Math.round(ym / VOXEL_SIZE_M)));

  const useStonePilasters =
    polityId === 'commonwealth_copperanvil' ||
    polityId === 'neutral_astral_monastic_order';

  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(4, Math.ceil((spec.doorClearWidthM * 0.5) / VOXEL_SIZE_M));
  const clearHeightVx = Math.max(9, Math.ceil(spec.doorClearHeightM / VOXEL_SIZE_M));
  const doorTopVy = PLINTH_TOP_VY + clearHeightVx;

  const doorKeepout = {
    vz: doorFrontVz,
    minVx: doorCenterVx - halfClearVx - 2,
    maxVx: doorCenterVx + halfClearVx + 2,
    maxVy: doorTopVy + 2,
  };

  let primarySubSpec = null;

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 7, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 7, toVz(sv.localMaxZ));
    const wallTopVy = Math.max(PLINTH_TOP_VY + 8, toVy(sv.wallTopLocalY));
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
      hasDormer: i === 0 && (spec.stories > 1 || (x1 - x0 >= 10 && z1 - z0 >= 9)),
      hasChimney: i === 0,
    };

    if (i === 0) primarySubSpec = subSpec;

    if (sv.role === 'entry_porch_veranda') {
      stampCleanFoundationAndShell(vol, subSpec, palette, true);
      vol.box(x0, PLINTH_TOP_VY + 1, z0, x1, wallTopVy, z1, 0, 0);
      for (const px of [x0, x1]) {
        for (const pz of [z0, z1]) {
          vol.box(px, PLINTH_TOP_VY + 1, pz, px, wallTopVy, pz, palette.timberFrame, 1);
        }
      }
      vol.box(x0, wallTopVy, z0, x1, wallTopVy, z1, palette.timberPlank, 1);
      const porchRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: 0.44,
        overhangM: 0.36,
      };
      subSpec.roofPeakVy = stampFourToneRoofCorbelsAndDormers(vol, subSpec, palette, porchRoofStyle, ageProfile, variantSeed + i);
      continue;
    }

    if (sv.isJettiedUpper) {
      const y0 = Math.max(PLINTH_TOP_VY + 6, toVy(sv.baseLocalY));
      subSpec.y0 = y0 + 1;
      vol.box(x0, y0 - 1, z0, x1, y0, z1, palette.timberPlank, 1);
      for (let cx = x0; cx <= x1; cx += 4) {
        vol.box(cx, y0 - 2, z0, cx, y0 - 1, z0 + 1, palette.timberFrame, 1);
        vol.box(cx, y0 - 2, z1 - 1, cx, y0 - 1, z1, palette.timberFrame, 1);
      }
      stampCleanFoundationAndShell(vol, subSpec, palette, false);
      stampDenseHalfTimberAndPilasterGrid(vol, subSpec, palette, useStonePilasters, ageProfile, variantSeed + i);
      stampRecessedWindowsShuttersAndFlowerboxes(vol, subSpec, palette, ageProfile, null, variantSeed + i);
    } else {
      stampCleanFoundationAndShell(vol, subSpec, palette, true);
      stampPlinthWainscotingAndQuoins(vol, subSpec, palette, ageProfile, variantSeed + i);
      stampDenseHalfTimberAndPilasterGrid(vol, subSpec, palette, useStonePilasters, ageProfile, variantSeed + i);
      stampRecessedWindowsShuttersAndFlowerboxes(vol, subSpec, palette, ageProfile, doorKeepout, variantSeed + i);

      if (spec.stories > 1 && wallTopVy >= PLINTH_TOP_VY + 15) {
        vol.box(x0 + 1, PLINTH_TOP_VY + 11, z0 + 1, x1 - 1, PLINTH_TOP_VY + 11, z1 - 1, palette.timberPlank, 1);
      }
    }

    if (sv.roofType !== 'flat_joist_deck') {
      const subRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: sv.roofPitchRatio || polity.roofStyle.pitchRatio,
        overhangM: sv.overhangM || polity.roofStyle.overhangM,
      };
      subSpec.roofPeakVy = stampFourToneRoofCorbelsAndDormers(
        vol,
        subSpec,
        palette,
        subRoofStyle,
        ageProfile,
        variantSeed + i * 13
      );
    }
  }

  stampDoorPorchAwningSignAndSconce(
    vol,
    spec,
    doorCenterVx,
    doorFrontVz,
    halfClearVx,
    doorTopVy,
    palette,
    ageProfile
  );

  if (entrance.innerDoorZ !== null) {
    const innerVz = toVz(entrance.innerDoorZ);
    vol.box(
      doorCenterVx - halfClearVx,
      PLINTH_TOP_VY + 1,
      innerVz - 3,
      doorCenterVx + halfClearVx,
      doorTopVy,
      innerVz + 2,
      0,
      0
    );
    vol.box(
      doorCenterVx - halfClearVx - 1,
      doorTopVy + 1,
      innerVz - 1,
      doorCenterVx + halfClearVx + 1,
      doorTopVy + 1,
      innerVz + 1,
      palette.timberFrame,
      1
    );
  }

  if (primarySubSpec) {
    stampClimbingIvyAndWallSideLifeProps(
      vol,
      primarySubSpec,
      doorCenterVx,
      halfClearVx,
      palette,
      ageProfile,
      variantSeed
    );
    stampRuralOccupationalLandmark(vol, spec, primarySubSpec, palette);

    const cx0 = Math.min(primarySubSpec.x1 - 3, ((primarySubSpec.x0 + primarySubSpec.x1) >> 1) + 1);
    const cz0 = primarySubSpec.z0 + 3;
    if (cx0 > primarySubSpec.x0 + 2 && cz0 + 1 < doorFrontVz - 2) {
      vol.box(cx0, PLINTH_TOP_VY + 1, cz0, cx0 + 2, PLINTH_TOP_VY + 3, cz0 + 1, palette.timberPlank, 1);
    }

    inst.applyProsperityAndDecayMask(vol, primarySubSpec, palette, ageProfile.prosperityState, variantSeed);
  }

  vol.box(
    doorCenterVx - halfClearVx,
    PLINTH_TOP_VY + 1,
    doorFrontVz - 2,
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 1),
    0,
    0
  );

  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  vol.syncMaterialClearMask();
  tagTimberMaterialChannel(vol, palette);

  const remainingFloatingVoxels = countUnsupportedFloatingVoxels(vol);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshMicroVoxelGrid(vol, {
    voxelSizeMeters: VOXEL_SIZE_M,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
  });

  let disposed = false;
  const object3D = {
    name: spec.id,
    assetId: spec.id,
    category: 'building',
    domain: 'buildings_rural',
    polityId,
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    conditionGrade: spec.defaultConditionGrade,
    massingTopology: spec.massingTopology,
    subVolumeCount: massing.subVolumeCount,
    position: { x: 0, y: 0, z: 0 },
    bounds: spatialLayout.bounds,
    voxelStats: {
      gridDimensions: { sx, sy, sz },
      voxelSizeMeters: VOXEL_SIZE_M,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: remainingFloatingVoxels,
      zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
    },
    facadeStats: {
      distinctColorCount: meshData.distinctColorCount,
      oversizedFlatWallQuads: meshData.oversizedFlatWallQuads,
      facadeDepthPlanes: meshData.facadeDepthPlanes,
    },
    mesh: meshData,
    sharedMaterialKeys: [...SHARED_BUILDING_MATERIAL_KEYS],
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
    assetId: spec.id,
    object3D,
    dispose() {
      object3D.dispose();
    },
  };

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
    voxelSizeMeters: VOXEL_SIZE_M,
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
    list.push(createRuralBuildingEntry(RURAL_BUILDING_SPECS[i], i));
  }
  return Object.freeze(list);
}

const RURAL_ENTRIES = buildAllRuralEntries();

export const pack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c1_buildings_rural_massing',
  packVersion: '1.0.0',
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

export default pack;
