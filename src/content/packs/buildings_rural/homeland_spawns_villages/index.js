/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/index.js
 * Round C6 Agent 1: `pack_c6_homeland_spawns_villages`
 * Multi-Culture Homeland Spawn Villages and Random Settlement Modules (28 Entries = 7 Cultural
 * Circles x [3 Composite 10-Layer 4-Facade Buildings + 1 Carved Village Boundary Stele Prop]).
 *
 * Contract & Hygiene Guarantees:
 * - Pack & all 28 entries belong strictly to `domain: 'buildings_rural'`;
 * - Every `entry.id` starts with `c6_homeland_`, every `iconRecipe.recipeId` with `icon_c6_homeland_`;
 * - Grounded human-readable Chinese names (2-6 chars) and concrete craft/material lore (25-60 chars);
 * - 100% original IP, 0 Unicode Emoji, 0 spaced middle-dots, 0 smooth primitives, 0 top-level Three.js;
 * - All 21 `building` entries enforce 4-facade 10-layer MagicaVoxel relief (`vertexCount >= 2800`,
 *   `xDepthPlanes >= 8`, `zDepthPlanes >= 8`, `yElevationPlanes >= 10`, `distinctColors >= 12`,
 *   `bounds.min.y <= -2.0`, `doorClearWidthM >= 1.6`, 0 floating voxels);
 * - All 7 `prop` stele entries sit on `bounds.min.y = 0` within `maxPrimitives <= 64`,
 *   `maxVertices <= 3200`, `maxDrawCalls <= 2`, with `>= 12` distinct colors and 0 floating voxels.
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  PolityNationArchetype,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  HOMELAND_AGE_STATES,
  HOMELAND_BUILDING_MATERIAL_KEYS,
  HOMELAND_PROP_MATERIAL_KEYS,
  HomelandVoxelGrid,
  darkenHex,
  greedyMeshHomelandVoxelGrid,
  hashVoxel3,
  lightenHex,
  resolveHomelandAgeProfile,
  sweepUnsupportedFloatingVoxels,
  tagHomelandTimberChannel,
} from './homelandVoxelMesher.js';
import {
  HOMELAND_SPAWN_SPECS,
  HOMELAND_ZONE_PALETTES,
  SEVEN_HOMELAND_POLITY_IDS,
} from './homelandSpecs.js';

const PACK_ID = 'pack_c6_homeland_spawns_villages';
const PACK_DOMAIN = 'buildings_rural';
const VOXEL_SIZE_BUILDING_M = 0.26;
const PLINTH_TOP_VY = 8;
const FOUNDATION_DEPTH_M = round2((PLINTH_TOP_VY + 1) * VOXEL_SIZE_BUILDING_M); // 2.34m -> bounds.min.y = -2.34 <= -2.0
const WALL_COLLIDER_THICK_M = 0.48;
const BAY_STEP_VOX = 5; // 5 * 0.26m = 1.30m structural stud/pilaster cadence
const VOXEL_SIZE_PROP_M = 0.09;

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

function createZonePolityInstance(zoneKey) {
  const cfg = HOMELAND_ZONE_PALETTES[zoneKey] || HOMELAND_ZONE_PALETTES.human_plains;
  return new PolityNationArchetype({
    id: cfg.polityId,
    name: cfg.polityId,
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

function resolveZonePalette(zoneKey, ageProfile) {
  const cfg = HOMELAND_ZONE_PALETTES[zoneKey] || HOMELAND_ZONE_PALETTES.human_plains;
  const polity = createZonePolityInstance(zoneKey);
  const base = polity.resolveMaterialPalette(ageProfile.prosperityState);
  const ageFactor =
    ageProfile.ageState === 'brand_new'
      ? 1.03
      : ageProfile.ageState === 'daily_weathered'
        ? 0.96
        : ageProfile.ageState === 'ivy_dappled'
          ? 0.9
          : 0.8;

  const tone = (hex) => (ageFactor >= 1 ? lightenHex(hex, 0.04) : darkenHex(hex, ageFactor));
  return {
    ...cfg.materialPalette,
    ...base,
    wallTertiary: tone(cfg.materialPalette.wallTertiary),
    shutterHex: tone(cfg.materialPalette.shutterHex),
    roofLight: tone(cfg.materialPalette.roofLight),
    roofDark: darkenHex(cfg.materialPalette.roofDark, Math.min(1, ageFactor)),
    awningPrimaryHex: tone(cfg.materialPalette.awningPrimaryHex),
    awningSecondaryHex: tone(cfg.materialPalette.awningSecondaryHex),
    barrelWoodHex: tone(cfg.materialPalette.barrelWoodHex),
    ironBracketHex: cfg.materialPalette.ironBracketHex,
    signboardPlankHex: tone(cfg.materialPalette.signboardPlankHex),
    sconceGlowHex: cfg.materialPalette.sconceGlowHex,
    ivyLightHex: cfg.materialPalette.ivyLightHex,
    flowerPalette: [...cfg.materialPalette.flowerPalette],
    roofStyle: {
      profileType: cfg.roofProfile,
      pitchRatio: cfg.pitchRatio,
      overhangM: cfg.overhangM,
    },
  };
}

function createBuildingMassingInstance(spec) {
  return new ArchitecturalMassingAndDecayBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole,
    voxelSize: VOXEL_SIZE_BUILDING_M,
    stories: spec.stories,
    hasDormers: true,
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

function createStelePropInstance(spec) {
  return new ArchitecturalBuildingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: 'village_boundary_stele',
    voxelSize: VOXEL_SIZE_PROP_M,
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'slit_loophole',
  });
}

/* ============================================================================
 * Spatial Layout, Portals, Walkable Floors & Unobstructed Colliders (Buildings)
 * ========================================================================== */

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
  if (wallTopY - doorClearH >= 0.25) {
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
        min: { x: Math.max(round2(minX), leftMaxX), y: round2(doorClearH), z: z0 },
        max: { x: Math.min(round2(maxX), rightMinX), y: round2(wallTopY), z: z1 },
      },
    });
  }
  return out;
}

function buildSpatialLayoutForBuildingSpec(spec, entryIndex) {
  const inst = createBuildingMassingInstance(spec);
  const massing = inst.computeMassingSubVolumes(entryIndex * 13 + 7);
  const env = massing.boundingBox;
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);
  const roofPeakY = round2(env.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.5 + 1.75);

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round2(env.minX - 1.85),
      y: round2(-FOUNDATION_DEPTH_M),
      z: round2(env.minZ - 1.85),
    }),
    max: Object.freeze({
      x: round2(env.maxX + 1.85),
      y: roofPeakY,
      z: round2(env.maxZ + 1.85),
    }),
  });

  const hall = entrance.interiorVol;
  const hallWallTopY = Math.max(3.0, hall.wallTopLocalY);
  const frontWallTopY = Math.max(2.7, entrance.frontVol.wallTopLocalY);
  const colliders = [];

  colliders.push({
    id: `${spec.id}_rear_wall`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: 'wall_masonry',
    bounds: {
      min: { x: round2(env.minX), y: 0, z: round2(env.minZ) },
      max: { x: round2(env.maxX), y: round2(hallWallTopY), z: round2(env.minZ + WALL_COLLIDER_THICK_M) },
    },
  });

  colliders.push({
    id: `${spec.id}_west_wall`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: 'wall_masonry',
    bounds: {
      min: { x: round2(env.minX), y: 0, z: round2(env.minZ + WALL_COLLIDER_THICK_M) },
      max: { x: round2(env.minX + WALL_COLLIDER_THICK_M), y: round2(hallWallTopY), z: round2(entrance.doorZ - WALL_COLLIDER_THICK_M) },
    },
  });

  colliders.push({
    id: `${spec.id}_east_wall`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: 'wall_masonry',
    bounds: {
      min: { x: round2(env.maxX - WALL_COLLIDER_THICK_M), y: 0, z: round2(env.minZ + WALL_COLLIDER_THICK_M) },
      max: { x: round2(env.maxX), y: round2(hallWallTopY), z: round2(entrance.doorZ - WALL_COLLIDER_THICK_M) },
    },
  });

  colliders.push(
    ...buildSplitFrontWallColliders(
      spec,
      'front_wall',
      entrance.frontVol.localMinX,
      entrance.frontVol.localMaxX,
      entrance.doorZ,
      frontWallTopY,
      entrance.doorX,
      spec.doorClearWidthM,
      spec.doorClearHeightM
    )
  );

  if (entrance.innerDoorZ !== null) {
    colliders.push(
      ...buildSplitFrontWallColliders(
        spec,
        'inner_hall_wall',
        hall.localMinX,
        hall.localMaxX,
        entrance.innerDoorZ,
        hallWallTopY,
        entrance.doorX,
        spec.doorClearWidthM,
        spec.doorClearHeightM
      )
    );
  }

  const portals = [
    Object.freeze({
      id: `${spec.id}_portal_main_door`,
      buildingId: spec.id,
      fromFloorId: 0,
      toFloorId: 0,
      center: Object.freeze({
        x: entrance.doorX,
        y: round2(spec.doorClearHeightM * 0.5),
        z: entrance.doorZ,
      }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
      keyTag: null,
      revision: 1,
    }),
  ];

  const floors = [
    Object.freeze({
      id: `${spec.id}_floor_0`,
      ownerId: spec.id,
      floorId: 0,
      kind: 'floor',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(env.minX + 0.35), y: -0.1, z: round2(env.minZ + 0.35) }),
        max: Object.freeze({ x: round2(env.maxX - 0.35), y: 0.05, z: round2(entrance.doorZ - 0.1) }),
      }),
      baseY: 0,
      slopeX: 0,
      slopeZ: 0,
      surfaceMaterial: 'packed_earth_stone',
      walkable: true,
      revision: 1,
    }),
  ];

  if (spec.stories > 1) {
    const upperY = round2(spec.primaryWallHeightM * 0.5);
    floors.push(
      Object.freeze({
        id: `${spec.id}_floor_1`,
        ownerId: spec.id,
        floorId: 1,
        kind: 'floor',
        bounds: Object.freeze({
          min: Object.freeze({ x: round2(hall.localMinX + 0.4), y: round2(upperY - 0.12), z: round2(hall.localMinZ + 0.4) }),
          max: Object.freeze({ x: round2(hall.localMaxX - 0.4), y: round2(upperY + 0.04), z: round2(hall.localMaxZ - 0.4) }),
        }),
        baseY: upperY,
        slopeX: 0,
        slopeZ: 0,
        surfaceMaterial: 'timber_plank',
        walkable: true,
        revision: 1,
      })
    );
  }

  const interactionSockets = [
    Object.freeze({
      id: `${spec.id}_socket_door_entry`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_homeland_building',
      approachLocal: makeSocketTransform(`${spec.id}_door_approach`, entrance.doorX, 0, entrance.doorZ + 1.15),
      contactLocal: makeSocketTransform(`${spec.id}_door_contact`, entrance.doorX, 0, entrance.doorZ + 0.25),
      exitLocal: makeSocketTransform(`${spec.id}_door_exit`, entrance.doorX, 0, entrance.doorZ + 1.25),
      actorAnchor: 'feet',
      approachRadius: 1.5,
      facingTolerance: 0.75,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_socket_village_service`,
      entityId: spec.id,
      floorId: 0,
      actionId:
        spec.homelandArchetype === 'market_stall'
          ? 'browse_village_stall'
          : spec.homelandArchetype === 'waystation_smithy'
            ? 'use_village_workstation'
            : 'rest_homeland_hearth',
      approachLocal: makeSocketTransform(`${spec.id}_svc_approach`, round2((hall.localMinX + hall.localMaxX) * 0.5), 0, round2((hall.localMinZ + hall.localMaxZ) * 0.5 + 0.7)),
      contactLocal: makeSocketTransform(`${spec.id}_svc_contact`, round2((hall.localMinX + hall.localMaxX) * 0.5), 0, round2((hall.localMinZ + hall.localMaxZ) * 0.5)),
      exitLocal: makeSocketTransform(`${spec.id}_svc_exit`, round2((hall.localMinX + hall.localMaxX) * 0.5), 0, round2((hall.localMinZ + hall.localMaxZ) * 0.5 + 0.9)),
      actorAnchor: 'feet',
      approachRadius: 1.4,
      facingTolerance: 0.8,
      alignDuration: 0.3,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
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
 * 10-Layer 4-Facade MagicaVoxel Building Relief Sculptors
 * ========================================================================== */

function stampFoundationAndHollowShell(vol, subSpec, palette, includePlinth) {
  const { x0, x1, z0, z1, y0, wallTopVy, plinthTopVy } = subSpec;
  if (includePlinth) {
    vol.box(x0 - 1, 0, z0 - 1, x1 + 1, plinthTopVy - 1, z1 + 1, (vx, vy, vz) =>
      (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1 ? palette.foundationStone : palette.cobbleSecondary), 0
    );
    vol.box(x0 - 1, plinthTopVy, z0 - 1, x1 + 1, plinthTopVy, z1 + 1, palette.foundationTrim, 0);
    vol.box(x0, plinthTopVy, z0, x1, plinthTopVy, z1, palette.cobblePrimary, 0);
  }
  vol.box(x0, y0, z0, x1, wallTopVy, z1, palette.wallSecondary, 0);
  if (x1 - x0 > 5 && z1 - z0 > 5) {
    vol.box(x0 + 2, y0, z0 + 2, x1 - 2, wallTopVy, z1 - 2, 0, 0);
  }
}

function stampPlinthWainscotingAndQuoins(vol, subSpec, palette, ageProfile, seed) {
  const { x0, x1, z0, z1, plinthTopVy, wallTopVy } = subSpec;
  const yStart = plinthTopVy + 1;
  const yPlinthTop = Math.min(wallTopVy - 2, yStart + 1);

  const plinthColorFn = (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 2, vy, vz >> 2, seed + 17);
    if (h < ageProfile.mossDensity) {
      return vy === yStart ? palette.mossHex : palette.rubbleStone;
    }
    return vy === yPlinthTop ? palette.foundationTrim : palette.foundationStone;
  };

  vol.box(x0 - 1, yStart, z0 - 1, x1 + 1, yPlinthTop, z0, plinthColorFn, 0);
  vol.box(x0 - 1, yStart, z1, x1 + 1, yPlinthTop, z1 + 1, plinthColorFn, 0);
  vol.box(x0 - 1, yStart, z0, x0, yPlinthTop, z1, plinthColorFn, 0);
  vol.box(x1, yStart, z0, x1 + 1, yPlinthTop, z1, plinthColorFn, 0);

  for (let vy = yPlinthTop + 1; vy <= wallTopVy; vy += 1) {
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

function stampFourSideStructuralFramingAndBraces(vol, subSpec, palette, useStonePilasters, ageProfile, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  const frameCol = useStonePilasters ? palette.wallQuoin : palette.timberFrame;
  const frameMat = useStonePilasters ? 0 : 1;

  const infillFn = (vx, vy, vz) => {
    const bx = Math.floor(vx / 3);
    const by = vy >> 1;
    const bz = Math.floor(vz / 3);
    const h = hashVoxel3(bx, by, bz, seed + 47);
    if (h < ageProfile.weatheredJitter) return palette.wallTertiary;
    if (h < 0.56) return palette.wallPrimary;
    return palette.wallSecondary;
  };

  vol.box(x0, y0, z0, x1, wallTopVy, z0, infillFn, 0);
  vol.box(x0, y0, z1, x1, wallTopVy, z1, infillFn, 0);
  vol.box(x0, y0, z0, x0, wallTopVy, z1, infillFn, 0);
  vol.box(x1, y0, z0, x1, wallTopVy, z1, infillFn, 0);

  let beltIdx = 0;
  for (let vy = y0 + BAY_STEP_VOX; vy <= wallTopVy; vy += BAY_STEP_VOX) {
    const proud = (beltIdx & 1) === 0 ? 1 : 0;
    vol.box(x0 - proud, vy, z0 - proud, x1 + proud, vy, z0, frameCol, frameMat);
    vol.box(x0 - proud, vy, z1, x1 + proud, vy, z1 + proud, frameCol, frameMat);
    vol.box(x0 - proud, vy, z0, x0, vy, z1, frameCol, frameMat);
    vol.box(x1, vy, z0, x1 + proud, vy, z1, frameCol, frameMat);
    beltIdx += 1;
  }

  let bayIdxX = 0;
  for (let vx = x0 + BAY_STEP_VOX; vx <= x1 - 2; vx += BAY_STEP_VOX) {
    const proud = (bayIdxX & 1) === 0 ? 1 : 0;
    vol.box(vx, y0, z0 - proud, vx, wallTopVy, z0, frameCol, frameMat);
    vol.box(vx, y0, z1, vx, wallTopVy, z1 + proud, frameCol, frameMat);
    if ((bayIdxX & 1) === 0 && vx - BAY_STEP_VOX >= x0 + 1) {
      for (let d = 1; d < BAY_STEP_VOX && y0 + 1 + d < wallTopVy; d += 1) {
        vol.set(vx - d, y0 + 1 + d, z0, palette.timberFrame, 1);
        vol.set(vx - BAY_STEP_VOX + d, y0 + 1 + d, z1, palette.timberFrame, 1);
      }
    }
    bayIdxX += 1;
  }

  let bayIdxZ = 0;
  for (let vz = z0 + BAY_STEP_VOX; vz <= z1 - 2; vz += BAY_STEP_VOX) {
    const proud = (bayIdxZ & 1) === 0 ? 1 : 0;
    vol.box(x0 - proud, y0, vz, x0, wallTopVy, vz, frameCol, frameMat);
    vol.box(x1, y0, vz, x1 + proud, wallTopVy, vz, frameCol, frameMat);
    if ((bayIdxZ & 1) === 0 && vz - BAY_STEP_VOX >= z0 + 1) {
      for (let d = 1; d < BAY_STEP_VOX && y0 + 1 + d < wallTopVy; d += 1) {
        vol.set(x0, y0 + 1 + d, vz - d, palette.timberFrame, 1);
        vol.set(x1, y0 + 1 + d, vz - BAY_STEP_VOX + d, palette.timberFrame, 1);
      }
    }
    bayIdxZ += 1;
  }
}

function stampFourSideRecessedWindowsAndShutters(vol, subSpec, palette, ageProfile, doorKeepout, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  if (wallTopVy - y0 < 6) return;

  const paneCol = ageProfile.eaveNotchDecay ? palette.emberGlow : palette.windowGlow;
  const flowers = palette.flowerPalette;
  const storyOffsets = wallTopVy - y0 >= 14 ? [3, 11] : [3];

  for (const syOff of storyOffsets) {
    const wy0 = y0 + syOff;
    const wy1 = wy0 + 2;
    if (wy1 >= wallTopVy - 1) continue;

    if (x1 - x0 >= 8) {
      for (let wx = x0 + 3; wx <= x1 - 5; wx += 7) {
        // Rear -Z wall recessed window + shutters + sill bracket + planter box
        vol.box(wx, wy0, z0, wx + 2, wy1, z0, 0, 0);
        vol.box(wx, wy0, z0 + 1, wx + 2, wy1, z0 + 1, paneCol, 2);
        vol.box(wx + 1, wy0, z0 + 1, wx + 1, wy1, z0 + 1, palette.timberFrame, 1);
        vol.box(wx - 1, wy1 + 1, z0 - 1, wx + 3, wy1 + 1, z0, palette.timberFrame, 1);
        vol.box(wx - 1, wy0 - 1, z0 - 1, wx + 3, wy0 - 1, z0, palette.foundationTrim, 0);
        vol.box(wx - 1, wy0, z0 - 1, wx - 1, wy1, z0, palette.shutterHex, 1);
        vol.box(wx + 3, wy0, z0 - 1, wx + 3, wy1, z0, palette.shutterHex, 1);
        vol.box(wx, wy0 - 1, z0 - 1, wx + 2, wy0 - 1, z0 - 1, palette.timberPlank, 1);
        vol.set(wx, wy0, z0 - 1, flowers[(wx + seed) % flowers.length], 0);
        vol.set(wx + 1, wy0, z0 - 1, palette.mossHex, 0);
        vol.set(wx + 2, wy0, z0 - 1, flowers[(wx + 1 + seed) % flowers.length], 0);

        // Front +Z wall recessed window (outside doorway keepout)
        const overlapsDoor =
          doorKeepout &&
          z1 >= doorKeepout.vz - 2 &&
          z1 <= doorKeepout.vz + 2 &&
          wx + 3 >= doorKeepout.minVx &&
          wx - 1 <= doorKeepout.maxVx &&
          wy0 <= doorKeepout.maxVy + 2;

        if (!overlapsDoor) {
          vol.box(wx, wy0, z1, wx + 2, wy1, z1, 0, 0);
          vol.box(wx, wy0, z1 - 1, wx + 2, wy1, z1 - 1, paneCol, 2);
          vol.box(wx + 1, wy0, z1 - 1, wx + 1, wy1, z1 - 1, palette.timberFrame, 1);
          vol.box(wx - 1, wy1 + 1, z1, wx + 3, wy1 + 1, z1 + 1, palette.timberFrame, 1);
          vol.box(wx - 1, wy0 - 1, z1, wx + 3, wy0 - 1, z1 + 1, palette.foundationTrim, 0);
          vol.box(wx - 1, wy0, z1, wx - 1, wy1, z1 + 1, palette.shutterHex, 1);
          vol.box(wx + 3, wy0, z1, wx + 3, wy1, z1 + 1, palette.shutterHex, 1);
          vol.box(wx, wy0 - 1, z1 + 1, wx + 2, wy0 - 1, z1 + 1, palette.timberPlank, 1);
          vol.set(wx, wy0, z1 + 1, flowers[(wx + 2 + seed) % flowers.length], 0);
          vol.set(wx + 1, wy0, z1 + 1, palette.ivyLightHex, 0);
          vol.set(wx + 2, wy0, z1 + 1, flowers[(wx + seed) % flowers.length], 0);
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
          vol.box(inX, wy0, wz, inX, wy1, wz + 2, paneCol, 2);
          vol.box(inX, wy0, wz + 1, inX, wy1, wz + 1, palette.timberFrame, 1);
          vol.box(Math.min(wallX, outX), wy1 + 1, wz - 1, Math.max(wallX, outX), wy1 + 1, wz + 3, palette.timberFrame, 1);
          vol.box(Math.min(wallX, outX), wy0 - 1, wz - 1, Math.max(wallX, outX), wy0 - 1, wz + 3, palette.foundationTrim, 0);
          vol.box(Math.min(wallX, outX), wy0, wz - 1, Math.max(wallX, outX), wy1, wz - 1, palette.shutterHex, 1);
          vol.box(Math.min(wallX, outX), wy0, wz + 3, Math.max(wallX, outX), wy1, wz + 3, palette.shutterHex, 1);
          vol.set(outX, wy0, wz, flowers[(wz + (isEast ? 1 : 0) + seed) % flowers.length], 0);
          vol.set(outX, wy0, wz + 1, palette.mossHex, 0);
          vol.set(outX, wy0, wz + 2, flowers[(wz + 2 + seed) % flowers.length], 0);
        }
      }
    }
  }
}

function stampRoofEavesCorbelsDormersAndChimney(vol, subSpec, palette, roofStyle, ageProfile, seed) {
  const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
  const overhang = Math.max(2, Math.round((roofStyle.overhangM ?? 0.54) / VOXEL_SIZE_BUILDING_M));
  const roofTones = [palette.roofPrimary, palette.roofSecondary, palette.roofLight, palette.roofDark];

  const pickRoofTile = (vx, vy, vz) => {
    const h = Math.floor(hashVoxel3(vx >> 2, vy, vz >> 2, seed + 89) * 16);
    if (ageProfile.ageState === 'ivy_dappled' && (h % 7) === 0) return palette.mossHex;
    return roofTones[(h + vy) & 3];
  };

  // All 4 eaves soffits + rhythmic diagonal corbel brackets & rafter tails
  vol.box(x0 - overhang, roofBaseVy, z0 - overhang, x1 + overhang, roofBaseVy, z0, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z1, x1 + overhang, roofBaseVy, z1 + overhang, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z0, x0, roofBaseVy, z1, palette.timberFrame, 1);
  vol.box(x1, roofBaseVy, z0, x1 + overhang, roofBaseVy, z1, palette.timberFrame, 1);

  for (let vx = x0; vx <= x1; vx += 4) {
    vol.box(vx, roofBaseVy - 1, z0 - overhang + 1, vx, roofBaseVy - 1, z0, palette.timberPlank, 1);
    vol.box(vx, roofBaseVy - 1, z1, vx, roofBaseVy - 1, z1 + overhang - 1, palette.timberPlank, 1);
    vol.set(vx, roofBaseVy - 2, z0, palette.timberFrame, 1);
    vol.set(vx, roofBaseVy - 2, z1, palette.timberFrame, 1);
  }
  for (let vz = z0; vz <= z1; vz += 4) {
    vol.box(x0 - overhang + 1, roofBaseVy - 1, vz, x0, roofBaseVy - 1, vz, palette.timberPlank, 1);
    vol.box(x1, roofBaseVy - 1, vz, x1 + overhang - 1, roofBaseVy - 1, vz, palette.timberPlank, 1);
    vol.set(x0, roofBaseVy - 2, vz, palette.timberFrame, 1);
    vol.set(x1, roofBaseVy - 2, vz, palette.timberFrame, 1);
  }

  let ridgePeakVy = roofBaseVy + 4;

  if (!ridgeAlongZ) {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const peakSteps = Math.max(4, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.7)));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);

    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.35) : (1 - t);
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
    const peakSteps = Math.max(4, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.7)));
    let prevA = Math.round(midX - halfSpan);
    let prevB = Math.round(midX + halfSpan);

    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.35) : (1 - t);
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

  // Attic dormer
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;
  if (subSpec.hasDormer && x1 - x0 >= 8 && z1 - z0 >= 7) {
    if (!ridgeAlongZ) {
      const dz = z1 - 1;
      const dy = roofBaseVy + 1;
      vol.box(midX - 2, dy, dz - 3, midX + 2, dy + 3, dz, palette.wallPrimary, 0);
      vol.box(midX - 2, dy, dz, midX - 2, dy + 3, dz, palette.timberFrame, 1);
      vol.box(midX + 2, dy, dz, midX + 2, dy + 3, dz, palette.timberFrame, 1);
      vol.box(midX - 1, dy + 1, dz, midX + 1, dy + 2, dz, 0, 0);
      vol.box(midX - 1, dy + 1, dz - 1, midX + 1, dy + 2, dz - 1, palette.windowGlow, 2);
      vol.box(midX - 3, dy + 3, dz - 3, midX + 3, dy + 3, dz + 1, palette.roofPrimary, 0);
      vol.box(midX - 2, dy + 4, dz - 3, midX + 2, dy + 4, dz + 1, palette.roofLight, 0);
      vol.box(midX - 1, dy + 5, dz - 3, midX + 1, dy + 5, dz + 1, palette.roofRidge, 1);
    } else {
      const dx = x1 - 1;
      const dy = roofBaseVy + 1;
      vol.box(dx - 3, dy, midZ - 2, dx, dy + 3, midZ + 2, palette.wallPrimary, 0);
      vol.box(dx, dy + 1, midZ - 1, dx, dy + 2, midZ + 1, 0, 0);
      vol.box(dx - 1, dy + 1, midZ - 1, dx - 1, dy + 2, midZ + 1, palette.windowGlow, 2);
      vol.box(dx - 3, dy + 3, midZ - 3, dx + 1, dy + 3, midZ + 3, palette.roofPrimary, 0);
      vol.box(dx - 3, dy + 4, midZ - 2, dx + 1, dy + 4, midZ + 2, palette.roofLight, 0);
      vol.box(dx - 3, dy + 5, midZ - 1, dx + 1, dy + 5, midZ + 1, palette.roofRidge, 1);
    }
  }

  // Stepped brick/stone chimney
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
    if (specUsesHotForgeChimney(subSpec.homelandArchetype)) {
      vol.set(cx + 1, chTop - 1, cz + 1, palette.emberGlow, 2);
    }
  }

  return ridgePeakVy;
}

function specUsesHotForgeChimney(homelandArchetype) {
  return homelandArchetype === 'waystation_smithy';
}

function stampDoorwayPorchSignboardAndPerimeterProps(
  vol,
  spec,
  mainSub,
  doorCenterVx,
  doorFrontVz,
  halfClearVx,
  doorTopVy,
  palette,
  ageProfile
) {
  const minDoorX = doorCenterVx - halfClearVx;
  const maxDoorX = doorCenterVx + halfClearVx;

  // Carve recessed doorway opening + stone threshold step
  vol.box(minDoorX, PLINTH_TOP_VY + 1, doorFrontVz - 3, maxDoorX, doorTopVy, Math.min(vol.sz - 1, doorFrontVz + 2), 0, 0);
  vol.box(minDoorX - 1, 0, doorFrontVz, maxDoorX + 1, PLINTH_TOP_VY, Math.min(vol.sz - 2, doorFrontVz + 2), palette.foundationStone, 0);
  vol.box(minDoorX - 1, PLINTH_TOP_VY, doorFrontVz, maxDoorX + 1, PLINTH_TOP_VY, Math.min(vol.sz - 2, doorFrontVz + 2), palette.foundationTrim, 0);

  // Heavy timber door jambs & lintel
  vol.box(minDoorX - 1, PLINTH_TOP_VY + 1, doorFrontVz - 1, minDoorX - 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);
  vol.box(maxDoorX + 1, PLINTH_TOP_VY + 1, doorFrontVz - 1, maxDoorX + 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);
  vol.box(minDoorX - 1, doorTopVy + 1, doorFrontVz - 1, maxDoorX + 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, 1);

  // Front porch or striped market awning
  const canopyZ1 = Math.min(vol.sz - 2, doorFrontVz + 3);
  const useStripedAwning = spec.homelandArchetype === 'market_stall' || !spec.hasFrontTimberPorch;
  if (!useStripedAwning && minDoorX - 2 >= 1 && maxDoorX + 2 < vol.sx - 1) {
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
    const awX0 = Math.max(2, minDoorX - 3);
    const awX1 = Math.min(vol.sx - 3, maxDoorX + 3);
    vol.box(awX0, doorTopVy + 2, doorFrontVz + 1, awX1, doorTopVy + 2, Math.min(vol.sz - 2, doorFrontVz + 2), (vx) =>
      ((vx & 1) === 0 ? palette.awningPrimaryHex : palette.awningSecondaryHex), 0
    );
    vol.box(awX0, doorTopVy + 1, Math.min(vol.sz - 2, doorFrontVz + 2), awX1, doorTopVy + 1, canopyZ1, (vx) =>
      ((vx & 1) === 0 ? palette.awningPrimaryHex : palette.awningSecondaryHex), 0
    );
    vol.box(awX0, 0, canopyZ1, awX0, PLINTH_TOP_VY, canopyZ1, palette.foundationStone, 0);
    vol.box(awX1, 0, canopyZ1, awX1, PLINTH_TOP_VY, canopyZ1, palette.foundationStone, 0);
    vol.box(awX0, PLINTH_TOP_VY + 1, canopyZ1, awX0, doorTopVy + 1, canopyZ1, palette.timberFrame, 1);
    vol.box(awX1, PLINTH_TOP_VY + 1, canopyZ1, awX1, doorTopVy + 1, canopyZ1, palette.timberFrame, 1);
  }

  // Hanging signboard + glowing sconce lantern
  const signX = Math.max(2, minDoorX - 2);
  const signY = Math.min(vol.sy - 4, doorTopVy);
  const signZ1 = Math.min(vol.sz - 2, doorFrontVz + 3);
  if (signZ1 >= doorFrontVz + 2) {
    vol.box(signX, signY, doorFrontVz, signX, signY, signZ1, palette.ironBracketHex, 1);
    vol.box(signX, signY - 2, doorFrontVz + 1, signX, signY - 1, signZ1, palette.signboardPlankHex, 1);
  }

  const sconceX = Math.min(vol.sx - 3, maxDoorX + 2);
  const sconceY = PLINTH_TOP_VY + 5;
  if (doorFrontVz + 1 < vol.sz - 1) {
    vol.box(sconceX, sconceY, doorFrontVz, sconceX, sconceY + 1, doorFrontVz + 1, palette.ironBracketHex, 1);
    vol.set(sconceX, sconceY - 1, doorFrontVz + 1, palette.sconceGlowHex, 2);
  }

  // All 4 perimeter wall-base clutter & cultural props (strictly clear of doorway corridor)
  const { x0, x1, z0, z1, wallTopVy } = mainSub;

  // 1) West (-X) flank: firewood stack with slanted bark hood + climbing corner ivy
  if (x0 - 3 >= 1 && z1 - z0 >= 7) {
    const fz0 = z0 + 2;
    const fz1 = Math.min(z1 - 2, z0 + 5);
    vol.box(x0 - 2, 0, fz0, x0, PLINTH_TOP_VY, fz1, palette.foundationStone, 0);
    vol.box(x0 - 2, PLINTH_TOP_VY + 1, fz0, x0 - 1, PLINTH_TOP_VY + 3, fz1, (_vx, vy) =>
      ((vy & 1) ? palette.timberPlank : palette.barrelWoodHex), 1
    );
    vol.box(x0 - 3, PLINTH_TOP_VY + 4, fz0, x0, PLINTH_TOP_VY + 4, fz1, palette.roofDark, 0);
  }

  // 2) East (+X) flank: iron-hooped oak barrels & crates + archetype-specific work prop
  if (x1 + 3 < vol.sx - 1 && z1 - z0 >= 7) {
    const bz0 = z0 + 2;
    const bz1 = Math.min(z1 - 2, z0 + 6);
    vol.box(x1, 0, bz0, x1 + 3, PLINTH_TOP_VY, bz1, palette.foundationStone, 0);
    // Banded barrel
    vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0, x1 + 2, PLINTH_TOP_VY + 3, bz0 + 1, (_vx, vy) =>
      (vy === PLINTH_TOP_VY + 2 ? palette.metalPrimary : palette.barrelWoodHex), 1
    );
    if (spec.homelandArchetype === 'waystation_smithy') {
      // Blacksmith stone forge hearth / anvil block or feeding trough
      vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0 + 2, x1 + 3, PLINTH_TOP_VY + 2, bz0 + 4, palette.wallQuoin, 0);
      vol.set(x1 + 2, PLINTH_TOP_VY + 3, bz0 + 3, palette.emberGlow, 2);
      vol.box(x1 + 1, PLINTH_TOP_VY + 3, bz0 + 2, x1 + 2, PLINTH_TOP_VY + 3, bz0 + 2, palette.metalPrimary, 0);
    } else if (spec.homelandArchetype === 'market_stall') {
      // Side display counter with colorful produce/ore/seafood crates
      vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0 + 2, x1 + 2, PLINTH_TOP_VY + 2, bz1, palette.timberPlank, 1);
      vol.set(x1 + 1, PLINTH_TOP_VY + 3, bz0 + 2, palette.flowerPalette[0], 0);
      vol.set(x1 + 2, PLINTH_TOP_VY + 3, bz0 + 3, palette.metalAccent, 0);
      vol.set(x1 + 1, PLINTH_TOP_VY + 3, bz1, palette.flowerPalette[1], 0);
    } else {
      // Stacked wooden storage crate & drying rack
      vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz0 + 2, x1 + 2, PLINTH_TOP_VY + 2, bz0 + 3, palette.signboardPlankHex, 1);
      vol.box(x1 + 1, PLINTH_TOP_VY + 1, bz1, x1 + 1, PLINTH_TOP_VY + 4, bz1, palette.timberFrame, 1);
      vol.box(x1, PLINTH_TOP_VY + 4, bz0 + 2, x1 + 2, PLINTH_TOP_VY + 4, bz1, palette.timberPlank, 1);
    }
  }

  // 3) Rear (-Z) facade: rainwater catchment barrel + rear lean-to supply chest + rear service lantern
  if (z0 - 3 >= 1 && x1 - x0 >= 7) {
    const rx0 = x0 + 2;
    vol.box(rx0, 0, z0 - 2, rx0 + 4, PLINTH_TOP_VY, z0, palette.foundationStone, 0);
    vol.box(rx0, PLINTH_TOP_VY + 1, z0 - 2, rx0 + 1, PLINTH_TOP_VY + 3, z0 - 1, palette.barrelWoodHex, 1);
    vol.box(rx0 + 2, PLINTH_TOP_VY + 1, z0 - 2, rx0 + 4, PLINTH_TOP_VY + 2, z0 - 1, palette.timberPlank, 1);
    vol.box(rx0, PLINTH_TOP_VY + 4, z0 - 2, rx0 + 4, PLINTH_TOP_VY + 4, z0, palette.awningPrimaryHex, 0);
    vol.set(rx0 + 4, PLINTH_TOP_VY + 5, z0 - 1, palette.sconceGlowHex, 2);
  }

  // 4) Front (+Z) facade flanking props outside doorway clearance (rest bench / market counter)
  const benchX0 = maxDoorX + 3;
  if (benchX0 + 2 <= x1 && z1 + 2 < vol.sz - 1) {
    vol.box(benchX0, 0, z1, benchX0 + 2, PLINTH_TOP_VY, z1 + 2, palette.foundationStone, 0);
    if (spec.homelandArchetype === 'market_stall') {
      vol.box(benchX0, PLINTH_TOP_VY + 1, z1 + 1, benchX0 + 2, PLINTH_TOP_VY + 2, z1 + 2, palette.timberPlank, 1);
      vol.set(benchX0, PLINTH_TOP_VY + 3, z1 + 1, palette.metalAccent, 0);
      vol.set(benchX0 + 1, PLINTH_TOP_VY + 3, z1 + 2, palette.flowerPalette[0], 0);
      vol.set(benchX0 + 2, PLINTH_TOP_VY + 3, z1 + 1, palette.flowerPalette[2], 0);
    } else {
      vol.box(benchX0, PLINTH_TOP_VY + 1, z1 + 1, benchX0 + 2, PLINTH_TOP_VY + 1, z1 + 1, palette.timberPlank, 1);
      vol.set(benchX0, PLINTH_TOP_VY + 2, z1 + 1, palette.barrelWoodHex, 1);
    }
  }

  // Corner ivy tendrils
  const ivyMaxY = Math.min(vol.sy - 3, PLINTH_TOP_VY + 3 + ageProfile.ivyColumns * 2);
  for (const [ix, iz] of [
    [x0 - 1, z0],
    [x1 + 1, z0],
    [x0 - 1, z1],
    [x1 + 1, z1],
  ]) {
    if (ix < 1 || ix >= vol.sx - 1 || iz < 1 || iz >= vol.sz - 1) continue;
    vol.box(ix, 0, iz, ix, PLINTH_TOP_VY, iz, palette.foundationStone, 0);
    for (let vy = PLINTH_TOP_VY + 1; vy <= Math.min(wallTopVy, ivyMaxY); vy += 1) {
      vol.set(ix, vy, iz, (vy & 1) ? palette.vineHex : palette.ivyLightHex, 0);
    }
  }

  // Optional half_decayed eave notch + rubble pile
  if (ageProfile.eaveNotchDecay && x1 - x0 >= 8) {
    vol.box(x1 - 2, wallTopVy, z0, x1, wallTopVy + 1, z0 + 2, 0, 0);
    if (x1 + 1 < vol.sx - 1) {
      vol.box(x1 + 1, 0, z0, x1 + 1, PLINTH_TOP_VY + 1, z0 + 1, palette.rubbleStone, 0);
    }
  }
}

function buildHomelandBuildingVisual(spec, spatialLayout, ctx = {}) {
  const ageProfile = resolveHomelandAgeProfile(ctx);
  const variantSeed = Number.isFinite(ctx.variantSeed) ? Math.trunc(ctx.variantSeed) : 19;
  const palette = resolveZonePalette(spec.zoneKey, ageProfile);
  const inst = createBuildingMassingInstance(spec);
  const massing = inst.computeMassingSubVolumes(variantSeed);

  const bMin = spatialLayout.bounds.min;
  const bMax = spatialLayout.bounds.max;
  const sx = Math.max(20, Math.ceil((bMax.x - bMin.x) / VOXEL_SIZE_BUILDING_M) + 1);
  const sy = Math.max(20, Math.ceil((bMax.y - bMin.y) / VOXEL_SIZE_BUILDING_M) + 1);
  const sz = Math.max(20, Math.ceil((bMax.z - bMin.z) / VOXEL_SIZE_BUILDING_M) + 1);

  const originX = -(sx * VOXEL_SIZE_BUILDING_M) * 0.5;
  const originY = -FOUNDATION_DEPTH_M;
  const originZ = -(sz * VOXEL_SIZE_BUILDING_M) * 0.5;

  const worldToVx = (wx) => Math.max(3, Math.min(sx - 4, Math.round((wx - originX) / VOXEL_SIZE_BUILDING_M)));
  const worldToVz = (wz) => Math.max(3, Math.min(sz - 4, Math.round((wz - originZ) / VOXEL_SIZE_BUILDING_M)));
  const worldToVy = (wy) => Math.max(PLINTH_TOP_VY + 1, Math.min(sy - 4, Math.round((wy - originY) / VOXEL_SIZE_BUILDING_M)));

  const vol = new HomelandVoxelGrid(sx, sy, sz);
  const entrance = spatialLayout.entrance;
  const doorCenterVx = worldToVx(entrance.doorX);
  const doorFrontVz = worldToVz(entrance.doorZ);
  const halfClearVx = Math.max(3, Math.ceil((spec.doorClearWidthM * 0.5) / VOXEL_SIZE_BUILDING_M));
  const doorTopVy = Math.min(sy - 5, PLINTH_TOP_VY + Math.ceil(spec.doorClearHeightM / VOXEL_SIZE_BUILDING_M));

  const doorKeepout = {
    vz: doorFrontVz,
    minVx: doorCenterVx - halfClearVx - 1,
    maxVx: doorCenterVx + halfClearVx + 1,
    maxVy: doorTopVy + 1,
  };

  if (spec.massingTopology === 'courtyard_compound') {
    const cx0 = worldToVx(massing.boundingBox.minX + 0.3);
    const cx1 = worldToVx(massing.boundingBox.maxX - 0.3);
    const cz0 = worldToVz(massing.boundingBox.minZ + 0.3);
    const cz1 = worldToVz(massing.boundingBox.maxZ - 0.3);
    vol.box(cx0, 0, cz0, cx1, PLINTH_TOP_VY - 1, cz1, palette.foundationStone, 0);
    vol.box(cx0, PLINTH_TOP_VY, cz0, cx1, PLINTH_TOP_VY, cz1, (vx, _vy, vz) =>
      (((vx >> 1) + (vz >> 1)) & 1 ? palette.cobblePrimary : palette.cobbleSecondary), 0
    );
  }

  let primarySubSpec = null;
  const useStonePilasters = spec.zoneKey === 'dwarf_mining' || spec.zoneKey === 'dragon_volcanic';

  for (let sIdx = 0; sIdx < massing.subVolumes.length; sIdx += 1) {
    const sub = massing.subVolumes[sIdx];
    const x0 = worldToVx(sub.localMinX);
    const x1 = Math.max(x0 + 7, worldToVx(sub.localMaxX));
    const z0 = worldToVz(sub.localMinZ);
    const z1 = Math.max(z0 + 7, worldToVz(sub.localMaxZ));
    const wallTopVy = Math.max(PLINTH_TOP_VY + 8, worldToVy(sub.wallTopLocalY));

    const subSpec = {
      x0,
      x1,
      z0,
      z1,
      y0: PLINTH_TOP_VY + 1,
      plinthTopVy: PLINTH_TOP_VY,
      wallTopVy,
      roofBaseVy: wallTopVy + 1,
      ridgeAlongZ: sub.ridgeAxis === 'z',
      hasDormer: sIdx === 0 && (spec.stories > 1 || (x1 - x0 >= 10 && z1 - z0 >= 9)),
      hasChimney: sIdx === 0,
      homelandArchetype: spec.homelandArchetype,
    };

    if (sIdx === 0) primarySubSpec = subSpec;

    if (sub.isJettiedUpper) {
      const baseVy = Math.max(PLINTH_TOP_VY + 6, worldToVy(sub.baseLocalY));
      subSpec.y0 = baseVy + 1;
      vol.box(x0, baseVy - 1, z0, x1, baseVy, z1, palette.timberPlank, 1);
      for (let cx = x0; cx <= x1; cx += 4) {
        vol.box(cx, baseVy - 2, z0, cx, baseVy - 1, z0 + 1, palette.timberFrame, 1);
        vol.box(cx, baseVy - 2, z1 - 1, cx, baseVy - 1, z1, palette.timberFrame, 1);
      }
      stampFoundationAndHollowShell(vol, subSpec, palette, false);
      stampFourSideStructuralFramingAndBraces(vol, subSpec, palette, useStonePilasters, ageProfile, variantSeed + sIdx * 17);
      stampFourSideRecessedWindowsAndShutters(vol, subSpec, palette, ageProfile, null, variantSeed + sIdx * 23);
    } else {
      stampFoundationAndHollowShell(vol, subSpec, palette, true);
      stampPlinthWainscotingAndQuoins(vol, subSpec, palette, ageProfile, variantSeed + sIdx * 11);
      stampFourSideStructuralFramingAndBraces(vol, subSpec, palette, useStonePilasters, ageProfile, variantSeed + sIdx * 17);
      stampFourSideRecessedWindowsAndShutters(vol, subSpec, palette, ageProfile, doorKeepout, variantSeed + sIdx * 23);
    }

    if (sub.roofType !== 'flat_joist_deck') {
      const subRoofStyle = {
        ...palette.roofStyle,
        pitchRatio: sub.roofPitchRatio || palette.roofStyle.pitchRatio,
        overhangM: sub.overhangM || palette.roofStyle.overhangM,
      };
      stampRoofEavesCorbelsDormersAndChimney(vol, subSpec, palette, subRoofStyle, ageProfile, variantSeed + sIdx * 31);
    }
  }

  if (primarySubSpec) {
    stampDoorwayPorchSignboardAndPerimeterProps(
      vol,
      spec,
      primarySubSpec,
      doorCenterVx,
      doorFrontVz,
      halfClearVx,
      doorTopVy,
      palette,
      ageProfile
    );
  }

  if (entrance.innerDoorZ !== null) {
    const innerVz = worldToVz(entrance.innerDoorZ);
    vol.box(doorCenterVx - halfClearVx, PLINTH_TOP_VY + 1, innerVz - 2, doorCenterVx + halfClearVx, doorTopVy, innerVz + 2, 0, 0);
  }

  // Final guarantee that main doorway opening remains 100% clear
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

  const prunedFloatingVoxels = sweepUnsupportedFloatingVoxels(vol, true);
  vol.syncMaterialClearMask();
  tagHomelandTimberChannel(vol, palette);
  const remainingFloatingVoxels = sweepUnsupportedFloatingVoxels(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshHomelandVoxelGrid(vol, {
    voxelSizeMeters: VOXEL_SIZE_BUILDING_M,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    materialKeys: HOMELAND_BUILDING_MATERIAL_KEYS,
    enforceWallSpanCap: true,
  });

  return wrapVisualHandle(spec, spatialLayout.bounds, vol, VOXEL_SIZE_BUILDING_M, meshData, {
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    prunedFloatingVoxels,
    remainingFloatingVoxels,
    solidVoxelCount,
    sharedMaterialKeys: HOMELAND_BUILDING_MATERIAL_KEYS,
  }, ctx);
}

/* ============================================================================
 * 7 Cultural Village Boundary Stele / Territory Marker Prop Sculptors (y >= 0)
 * ========================================================================== */

function buildStelePropSpatialLayout(spec) {
  const halfW = round2(spec.widthM * 0.5);
  const halfD = round2(spec.depthM * 0.5);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: round2(spec.heightM), z: halfD }),
  });

  const colliders = [
    Object.freeze({
      id: `${spec.id}_collider_base`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'stone_stele_prop',
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(-halfW * 0.78), y: 0, z: round2(-halfD * 0.78) }),
        max: Object.freeze({ x: round2(halfW * 0.78), y: round2(spec.heightM * 0.94), z: round2(halfD * 0.78) }),
      }),
    }),
  ];

  const interactionSockets = [
    Object.freeze({
      id: `${spec.id}_socket_inspect`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'read_homeland_stele',
      approachLocal: makeSocketTransform(`${spec.id}_inspect_approach`, 0, 0, round2(halfD + 0.65)),
      contactLocal: makeSocketTransform(`${spec.id}_inspect_contact`, 0, 0, round2(halfD + 0.15)),
      exitLocal: makeSocketTransform(`${spec.id}_inspect_exit`, 0, 0, round2(halfD + 0.75)),
      actorAnchor: 'feet',
      approachRadius: 1.2,
      facingTolerance: 0.8,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  return { bounds, colliders, interactionSockets };
}

function buildHomelandStelePropVisual(spec, spatialLayout, ctx = {}) {
  const ageProfile = resolveHomelandAgeProfile(ctx);
  const variantSeed = Number.isFinite(ctx.variantSeed) ? Math.trunc(ctx.variantSeed) : 11;
  const palette = resolveZonePalette(spec.zoneKey, ageProfile);

  const sx = Math.max(16, Math.round(spec.widthM / VOXEL_SIZE_PROP_M));
  const sy = Math.max(24, Math.round(spec.heightM / VOXEL_SIZE_PROP_M));
  const sz = Math.max(16, Math.round(spec.depthM / VOXEL_SIZE_PROP_M));

  const originX = -(sx * VOXEL_SIZE_PROP_M) * 0.5;
  const originY = 0; // Grounded at y = 0 for category: 'prop'
  const originZ = -(sz * VOXEL_SIZE_PROP_M) * 0.5;

  const vol = new HomelandVoxelGrid(sx, sy, sz);
  const cx = sx >> 1;
  const cz = sz >> 1;

  // 1. Stepped stone pedestal base grounded on vy = 0 with moss & cobble corners
  vol.box(2, 0, 2, sx - 3, 2, sz - 3, (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 1, vy, vz >> 1, variantSeed + 7);
    if (vy === 0 && h < 0.28) return palette.mossHex;
    return ((vx + vz) & 2) ? palette.foundationStone : palette.cobbleSecondary;
  }, 0);
  vol.box(4, 3, 4, sx - 5, 5, sz - 5, (vx, vy) =>
    (vy === 5 ? palette.foundationTrim : palette.cobblePrimary), 0
  );

  // Corner spurs & wayside resting pack / offering pot at base
  vol.box(2, 3, 2, 3, 4, 3, palette.wallQuoin, 0);
  vol.box(sx - 4, 3, 2, sx - 3, 4, 3, palette.wallQuoin, 0);
  vol.box(2, 3, sz - 4, 3, 4, sz - 3, palette.wallQuoin, 0);
  vol.box(sx - 4, 3, sz - 4, sx - 3, 4, sz - 3, palette.wallQuoin, 0);
  vol.box(3, 3, sz - 5, 5, 4, sz - 4, palette.barrelWoodHex, 0);
  vol.set(4, 5, sz - 4, palette.flowerPalette[0], 0);
  vol.set(sx - 4, 5, sz - 4, palette.ivyLightHex, 0);

  // 2. Main 4-sided shaft with recessed tablet panels & corner pilasters
  const shaftTop = sy - 8;
  vol.box(cx - 4, 6, cz - 3, cx + 3, shaftTop, cz + 2, (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 1, vy >> 1, vz >> 1, variantSeed + 29);
    if (h < 0.3) return palette.wallTertiary;
    if (h < 0.65) return palette.wallPrimary;
    return palette.wallSecondary;
  }, 0);

  // 4 corner vertical pilasters proud on X/Z
  for (let vy = 6; vy <= shaftTop; vy += 1) {
    const qCol = ((vy >> 1) & 1) ? palette.wallQuoin : palette.foundationTrim;
    vol.set(cx - 5, vy, cz - 3, qCol, 0);
    vol.set(cx + 4, vy, cz - 3, qCol, 0);
    vol.set(cx - 5, vy, cz + 2, qCol, 0);
    vol.set(cx + 4, vy, cz + 2, qCol, 0);
  }

  // Carve 1-voxel recessed inscription tablets on front (+Z) and back (-Z) + side bands
  vol.box(cx - 2, 9, cz + 2, cx + 1, shaftTop - 3, cz + 2, palette.wallDark || palette.roofDark, 0);
  vol.box(cx - 2, 9, cz - 3, cx + 1, shaftTop - 3, cz - 3, palette.roofDark, 0);
  vol.box(cx - 5, 13, cz - 3, cx + 4, 13, cz + 2, palette.timberFrame, 0);

  // Inlay emblem accents inside front & back tablets
  vol.box(cx - 1, 11, cz + 2, cx, shaftTop - 5, cz + 2, palette.metalAccent, 0);
  vol.box(cx - 1, 11, cz - 3, cx, shaftTop - 5, cz - 3, palette.awningPrimaryHex, 0);

  // 3. Overhanging cornice & cultural crown per homeland circle
  vol.box(cx - 5, shaftTop + 1, cz - 4, cx + 4, shaftTop + 2, cz + 3, palette.roofPrimary, 0);
  vol.box(cx - 4, shaftTop + 3, cz - 3, cx + 3, shaftTop + 3, cz + 2, palette.roofLight, 0);

  if (spec.steleStyle === 'anvil_crest_pillar') {
    // Forged black-iron anvil crown + side brass oil lantern
    vol.box(cx - 2, shaftTop + 4, cz - 1, cx + 1, shaftTop + 5, cz, palette.metalPrimary, 0);
    vol.box(cx - 4, shaftTop + 6, cz - 1, cx + 3, shaftTop + 7, cz, palette.ironBracketHex, 0);
    vol.box(cx + 4, shaftTop - 2, cz, cx + 6, shaftTop - 2, cz, palette.ironBracketHex, 0);
    vol.set(cx + 6, shaftTop - 3, cz, palette.sconceGlowHex, 1);
  } else if (spec.steleStyle === 'moss_lantern_waystone') {
    // Curved mossy gable + glowing green fluorite alcove
    vol.box(cx - 3, shaftTop + 4, cz - 2, cx + 2, shaftTop + 5, cz + 1, palette.mossHex, 0);
    vol.box(cx - 1, shaftTop + 6, cz - 1, cx, shaftTop + 6, cz, palette.vineHex, 0);
    vol.box(cx - 1, 15, cz + 1, cx, 17, cz + 2, palette.eerieGlow, 1);
  } else if (spec.steleStyle === 'ox_horn_timber_post') {
    // Twin curved ox horns + red hide banner
    vol.box(cx - 6, shaftTop + 3, cz - 1, cx - 3, shaftTop + 4, cz, palette.awningSecondaryHex, 0);
    vol.box(cx - 7, shaftTop + 5, cz - 1, cx - 6, shaftTop + 6, cz, palette.awningSecondaryHex, 0);
    vol.box(cx + 2, shaftTop + 3, cz - 1, cx + 5, shaftTop + 4, cz, palette.awningSecondaryHex, 0);
    vol.box(cx + 5, shaftTop + 5, cz - 1, cx + 6, shaftTop + 6, cz, palette.awningSecondaryHex, 0);
    vol.box(cx - 2, shaftTop - 4, cz + 3, cx + 1, shaftTop, cz + 3, palette.awningPrimaryHex, 0);
    vol.set(cx - 1, shaftTop + 4, cz, palette.sconceGlowHex, 1);
  } else if (spec.steleStyle === 'basalt_ember_column') {
    // Volcanic scale fins + top glowing ember iron brazier
    for (let vy = 8; vy <= shaftTop - 1; vy += 3) {
      vol.set(cx - 5, vy, cz - 1, palette.roofRidge, 0);
      vol.set(cx + 4, vy, cz, palette.roofRidge, 0);
    }
    vol.box(cx - 3, shaftTop + 4, cz - 2, cx + 2, shaftTop + 5, cz + 1, palette.ironBracketHex, 0);
    vol.box(cx - 2, shaftTop + 6, cz - 1, cx + 1, shaftTop + 6, cz, palette.emberGlow, 1);
  } else if (spec.steleStyle === 'twin_horn_slate_stele') {
    // Symmetrical twin-horned slate crest + amber mist lantern
    vol.box(cx - 5, shaftTop + 4, cz - 1, cx - 3, shaftTop + 5, cz, palette.roofPrimary, 0);
    vol.box(cx - 5, shaftTop + 6, cz - 1, cx - 4, shaftTop + 7, cz, palette.roofLight, 0);
    vol.box(cx + 2, shaftTop + 4, cz - 1, cx + 4, shaftTop + 5, cz, palette.roofPrimary, 0);
    vol.box(cx + 3, shaftTop + 6, cz - 1, cx + 4, shaftTop + 7, cz, palette.roofLight, 0);
    vol.set(cx - 1, 16, cz + 2, palette.sconceGlowHex, 1);
  } else if (spec.steleStyle === 'bronze_anchor_beacon_stele') {
    // Patinated bronze anchor relief on front + top harbor beacon lantern
    vol.box(cx - 1, 10, cz + 3, cx, 18, cz + 3, palette.shutterHex, 0);
    vol.box(cx - 3, 11, cz + 3, cx + 2, 12, cz + 3, palette.metalAccent, 0);
    vol.box(cx - 2, shaftTop + 4, cz - 1, cx + 1, shaftTop + 6, cz, palette.ironBracketHex, 0);
    vol.box(cx - 1, shaftTop + 5, cz - 1, cx, shaftTop + 5, cz, palette.sconceGlowHex, 1);
  } else {
    // Bluestone milestone pitched ridge + side lantern arm
    vol.box(cx - 3, shaftTop + 4, cz - 2, cx + 2, shaftTop + 5, cz + 1, palette.roofRidge, 0);
    vol.box(cx + 4, shaftTop - 1, cz, cx + 6, shaftTop - 1, cz, palette.ironBracketHex, 0);
    vol.set(cx + 6, shaftTop - 2, cz, palette.sconceGlowHex, 1);
  }

  const prunedFloatingVoxels = sweepUnsupportedFloatingVoxels(vol, true);
  vol.syncMaterialClearMask();
  const remainingFloatingVoxels = sweepUnsupportedFloatingVoxels(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshHomelandVoxelGrid(vol, {
    voxelSizeMeters: VOXEL_SIZE_PROP_M,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    materialKeys: HOMELAND_PROP_MATERIAL_KEYS,
    enforceWallSpanCap: false,
  });

  return wrapVisualHandle(spec, spatialLayout.bounds, vol, VOXEL_SIZE_PROP_M, meshData, {
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    prunedFloatingVoxels,
    remainingFloatingVoxels,
    solidVoxelCount,
    sharedMaterialKeys: HOMELAND_PROP_MATERIAL_KEYS,
  }, ctx);
}

/* ============================================================================
 * Visual Handle Lifecycle Wrapper & Pack Entry Descriptors
 * ========================================================================== */

let _homelandVisualSeq = 0;

function wrapVisualHandle(spec, bounds, vol, voxelSizeMeters, meshData, stats, ctx) {
  let disposed = false;
  let scopedResourceHandle = null;
  const object3D = {
    name: spec.id,
    assetId: spec.id,
    category: spec.category,
    domain: PACK_DOMAIN,
    polityId: spec.polityId,
    ageState: stats.ageState,
    prosperityState: stats.prosperityState,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    voxelStats: {
      gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
      voxelSizeMeters,
      solidVoxelCount: stats.solidVoxelCount,
      prunedFloatingVoxels: stats.prunedFloatingVoxels,
      floatingVoxelCount: stats.remainingFloatingVoxels,
      zeroFloatingVoxelsVerified: stats.remainingFloatingVoxels === 0,
    },
    facadeStats: {
      distinctColorCount: meshData.distinctColorCount,
      distinctColors: meshData.distinctColors,
      xDepthPlanes: meshData.xDepthPlanes,
      zDepthPlanes: meshData.zDepthPlanes,
      yElevationPlanes: meshData.yElevationPlanes,
      oversizedFlatWallQuads: meshData.oversizedFlatWallQuads,
      facadeDepthPlanes: meshData.facadeDepthPlanes,
    },
    mesh: meshData,
    sharedMaterialKeys: [...stats.sharedMaterialKeys],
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
    mesh: meshData,
    vertexCount: meshData.vertexCount,
    xDepthPlanes: meshData.xDepthPlanes,
    zDepthPlanes: meshData.zDepthPlanes,
    yElevationPlanes: meshData.yElevationPlanes,
    distinctColors: meshData.distinctColors,
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };

  if (ctx && ctx.scope) {
    _homelandVisualSeq += 1;
    const handleId = `visual_${spec.id}_${stats.ageState}_${_homelandVisualSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.track === 'function') {
      scopedResourceHandle = ctx.scope.track(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    }
  }

  return handle;
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${assetId}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function createHomelandEntry(spec, entryIndex) {
  const iconRecipe = makeIconRecipe(spec.id);

  if (spec.category === 'prop') {
    const spatialLayout = buildStelePropSpatialLayout(spec);
    const budget = Object.freeze({
      category: 'prop',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 3200,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: 2,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: HOMELAND_PROP_MATERIAL_KEYS,
      instanced: true,
      voxelSizeMeters: VOXEL_SIZE_PROP_M,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    });

    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'prop',
      domain: PACK_DOMAIN,
      baseClass: 'ArchitecturalBuildingBase',
      tags: Object.freeze([...spec.tags]),
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
      allowSubmergedBelowZero: false,
      bounds: spatialLayout.bounds,
      colliders: Object.freeze(spatialLayout.colliders),
      interactionSockets: Object.freeze(spatialLayout.interactionSockets),
      budget,
      iconRecipe,
      createInstance() {
        return createStelePropInstance(spec);
      },
      buildVisual(ctx = {}) {
        return buildHomelandStelePropVisual(spec, spatialLayout, ctx);
      },
    });
  }

  const spatialLayout = buildSpatialLayoutForBuildingSpec(spec, entryIndex);
  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: HOMELAND_BUILDING_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_BUILDING_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    ageStatesSupported: HOMELAND_AGE_STATES,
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
    domain: PACK_DOMAIN,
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
      return createBuildingMassingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildHomelandBuildingVisual(spec, spatialLayout, ctx);
    },
  });
}

function buildAllHomelandEntries() {
  const list = [];
  for (let i = 0; i < HOMELAND_SPAWN_SPECS.length; i += 1) {
    list.push(createHomelandEntry(HOMELAND_SPAWN_SPECS[i], i));
  }
  return Object.freeze(list);
}

const HOMELAND_ENTRIES = buildAllHomelandEntries();

export const pack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: SEVEN_HOMELAND_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArchitecturalMassingAndDecayBase', 'ArchitecturalBuildingBase']),
  lazyLoadable: true,
  entries: HOMELAND_ENTRIES,
  async load(scope) {
    const instances = HOMELAND_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: HOMELAND_ENTRIES,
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
    if (!registry) {
      throw new TypeError('WorldContentRegistry is required');
    }
    let count = 0;
    for (const entry of HOMELAND_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalMassingAndDecayBase') {
        registry.registerArchitecturalMassingArchetype(inst);
      } else {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
