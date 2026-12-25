/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/index.js
 * Round C6 / Wave R4-04: `pack_c6_homeland_spawns_villages`
 * Multi-Culture Homeland Spawn Villages and Random Settlement Modules (28 Entries = 7 Cultural
 * Circles x [3 Composite V2 Sculpted 4-Facade Buildings + 1 Carved Village Boundary Stele Prop]).
 *
 * Wave R4-04 Craft & Performance Guarantees:
 * - Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + 26-neighbor 4-corner Baked AO);
 * - Building `voxelSizeMeters = 0.12m` (`<= 0.125m`), boundary stele `voxelSizeMeters = 0.035m`;
 * - Zero `hashVoxel3` flat-wall/roof/plinth random noise: clean plaster, timber, ashlar, and
 *   stepped shingle planes merge cleanly with AO-aware greedy meshing while structural half-timber
 *   beams, corner pilasters, bargeboards, and projecting rafter tails sculpt authentic depth;
 * - 4-sided 2-voxel recessed cross-mullion windows (`sculptRecessedWindow`) + shutters + flower boxes,
 *   and full-height CSG-unioned pitched gable & cross-gable roofs (`sculptPitchedGableRoof`) + chimneys;
 * - 100% lore-anchored micro-props across all 28 homeland entries (split birch firewood with visible
 *   round end-grain & golden tied wheat-straw bales on `c6_homeland_human_birch_farmhouse`, etc.).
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
  countSolidCraftVoxels,
  createHomelandCraftGrid,
  darkenHex,
  lightenHex,
  meshHomelandCraftGridWithAO,
  resolveHomelandAgeProfile,
  sweepUnsupportedFloatingVoxels,
} from './homelandVoxelMesher.js';
import {
  HOMELAND_SPAWN_SPECS,
  HOMELAND_ZONE_PALETTES,
  SEVEN_HOMELAND_POLITY_IDS,
} from './homelandSpecs.js';
import { upgradeHomelandPart1Entry } from './mastercraftPart1.js';
import { upgradeHomelandPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c6_homeland_demon_ravine_watchpost.js';
import * as _p2Mod1 from './r18_c6_homeland_dragon_basalt_dwelling.js';
import * as _p2Mod2 from './r18_c6_homeland_harbor_hawser_waystation.js';
import * as _p3s2Mod0 from './p3b_c6_homeland_demon_slate_cottage.js';
import * as _p3s2Mod1 from './p3b_c6_homeland_elf_bough_cottage.js';
import * as _p3s2Mod2 from './p3b_c6_homeland_human_birch_farmhouse.js';
import * as _p45Mod0 from './p4s2_demon_crystal_sundry_stall.js';
import * as _p45Mod1 from './p4s2_dragon_magma_forge_shed.js';
import * as _p45Mod2 from './p4s2_dragon_obsidian_ware_stall.js';
import * as _p45Mod3 from './p4s2_dwarf_copperfurnace_smithy.js';
import * as _p45Mod4 from './p4s2_dwarf_greystone_house.js';
import * as _p45Mod5 from './p4s2_dwarf_ore_market_stall.js';
import * as _p45Mod6 from './p4s2_elf_root_teapost.js';
import * as _p45Mod7 from './p4s2_elf_vine_herb_stall.js';
import * as _p45Mod8 from './p4s2_harbor_canvas_seafood_stall.js';
import * as _p45Mod9 from './p4s2_harbor_shipwood_cot.js';
import * as _p45Mod10 from './p4s2_human_postroad_stable.js';
import * as _p45Mod11 from './p4s2_human_wheat_market_pavilion.js';
import * as _p45Mod12 from './p4s2_orc_hide_yurt_lodge.js';
import * as _p45Mod13 from './p4s2_orc_pelt_bazaar_stall.js';
import * as _p45Mod14 from './p4s2_orc_rib_butcher_shed.js';
import * as _p6bMod0 from './p6b_c6_homeland_demon_twinhorn_stele.js';
import * as _p6bMod1 from './p6b_c6_homeland_dragon_scale_pillar.js';
import * as _p6bMod2 from './p6b_c6_homeland_dwarf_anvil_marker.js';
import * as _p6bMod3 from './p6b_c6_homeland_harbor_bronze_anchor_stele.js';
import * as _p6bMod4 from './p6b_c6_homeland_human_bluestone_stele.js';
import * as _p6bMod5 from './p6b_c6_homeland_orc_horn_totem_post.js';
import * as _w8aMod0 from './standalone/w8_atomic_c6_homeland_elf_moss_waystone.js';

const PACK_ID = 'pack_c6_homeland_spawns_villages';
const PACK_DOMAIN = 'buildings_rural';

const VOXEL_SIZE_BUILDING_M = 0.12;
const PLINTH_TOP_VY = 18;
const FOUNDATION_DEPTH_M = round2((PLINTH_TOP_VY + 1) * VOXEL_SIZE_BUILDING_M); // 2.28m -> bounds.min.y = -2.28 <= -2.0
const WALL_COLLIDER_THICK_M = 0.48;
const BELT_COURSE_STEP_VOX = 11; // 11 * 0.12m = 1.32m vertical panel height (< 1.505m)
const STUD_BAY_STEP_VOX = 18; // 18 * 0.12m = 2.16m structural bay cadence

const VOXEL_SIZE_PROP_M = 0.035;

const MAT_MASONRY = 'voxel_masonry_matte_shared';
const MAT_TIMBER = 'voxel_timber_matte_shared';
const MAT_EMISSIVE = 'voxel_window_emissive_shared';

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
        ? 0.97
        : ageProfile.ageState === 'ivy_dappled'
          ? 0.91
          : 0.82;

  const tone = (hex) => (ageFactor >= 1 ? lightenHex(hex, 0.03) : darkenHex(hex, ageFactor));
  return {
    ...cfg.materialPalette,
    ...base,
    wallPrimary: tone(cfg.materialPalette.wallPrimary),
    wallSecondary: tone(cfg.materialPalette.wallSecondary),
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
    brickChimneyPrimary: cfg.materialPalette.brickChimneyPrimary || cfg.materialPalette.foundationStone,
    brickChimneySecondary: cfg.materialPalette.brickChimneySecondary || cfg.materialPalette.wallQuoin,
    birchBarkHex: cfg.materialPalette.birchBarkHex || 0xd9d2c4,
    splitWoodEndHex: cfg.materialPalette.splitWoodEndHex || 0xc8985c,
    splitWoodCoreHex: cfg.materialPalette.splitWoodCoreHex || 0xa6763f,
    strawBaleHex: cfg.materialPalette.strawBaleHex || 0xd8b454,
    strawBaleShadeHex: cfg.materialPalette.strawBaleShadeHex || 0xbf973a,
    strawTieHex: cfg.materialPalette.strawTieHex || 0x6b4c2d,
    boneIvoryHex: cfg.materialPalette.boneIvoryHex || 0xded5c1,
    obsidianHex: cfg.materialPalette.obsidianHex || 0x181a21,
    copperPipeHex: cfg.materialPalette.copperPipeHex || 0x9e5e34,
    verdigrisHex: cfg.materialPalette.verdigrisHex || 0x4e8a7d,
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
  const roofPeakY = round2(env.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.5 + 1.65);

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round2(env.minX - 1.55),
      y: round2(-FOUNDATION_DEPTH_M),
      z: round2(env.minZ - 1.55),
    }),
    max: Object.freeze({
      x: round2(env.maxX + 1.55),
      y: roofPeakY,
      z: round2(env.maxZ + 1.55),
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
 * V2 Clean AO-Aware Greedy-Friendly Architectural Sculptors
 * (Zero `hashVoxel3` Wall/Roof/Plinth Noise!)
 * ========================================================================== */

function stampSubVolumeFoundationAndCore(grid, subSpec, palette) {
  const { x0, x1, z0, z1, y0, wallTopVy, plinthTopVy, isJettiedUpper, baseVy } = subSpec;
  if (isJettiedUpper) {
    grid.box(x0, baseVy - 1, z0, x1, baseVy, z1, palette.timberPlank, MAT_TIMBER);
    for (const cx of [x0 + 2, (x0 + x1) >> 1, x1 - 3]) {
      if (cx >= x0 + 1 && cx + 1 <= x1 - 1) {
        grid.box(cx, baseVy - 2, z0, cx + 1, baseVy - 1, z0, palette.timberFrame, MAT_TIMBER);
        grid.box(cx, baseVy - 2, z1, cx + 1, baseVy - 1, z1, palette.timberFrame, MAT_TIMBER);
      }
    }
    grid.box(x0, y0, z0, x1, wallTopVy, z1, palette.wallPrimary, MAT_MASONRY);
  } else {
    grid.box(x0 - 1, 0, z0 - 1, x1 + 1, plinthTopVy + 2, z1 + 1, palette.foundationStone, MAT_MASONRY);
    grid.box(x0 - 1, plinthTopVy + 3, z0 - 1, x1 + 1, plinthTopVy + 3, z1 + 1, palette.foundationTrim, MAT_MASONRY);
    grid.box(x0, plinthTopVy, z0, x1, plinthTopVy, z1, palette.cobblePrimary, MAT_MASONRY);
    grid.box(x0, y0, z0, x1, wallTopVy, z1, palette.wallPrimary, MAT_MASONRY);
  }
}

function isExposedExteriorWallCell(grid, vx, vy, vz, nx, ny, nz) {
  return grid.get(vx + nx, vy + ny, vz + nz) === 0;
}

function stampExposedHalfTimberAndCornerPosts(grid, subSpec, palette, useStonePilasters) {
  const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
  const frameCol = useStonePilasters ? palette.wallQuoin : palette.timberFrame;
  const frameMat = useStonePilasters ? MAT_MASONRY : MAT_TIMBER;
  const yWallStart = subSpec.isJettiedUpper ? y0 : Math.max(y0, PLINTH_TOP_VY + 4);

  const paintWall = (vx, vy, vz, nx, nz, col, mat) => {
    if (grid.get(vx, vy, vz) !== 0 && isExposedExteriorWallCell(grid, vx, vy, vz, nx, 0, nz)) {
      grid.set(vx, vy, vz, col, mat);
    }
  };

  // 1. Clean flush corner timber posts / dressed ashlar corner pilasters
  for (let vy = yWallStart; vy <= wallTopVy; vy += 1) {
    for (const [cx, cz, sx, sz] of [
      [x0, z0, -1, -1],
      [x1, z0, 1, -1],
      [x0, z1, -1, 1],
      [x1, z1, 1, 1],
    ]) {
      paintWall(cx, vy, cz, sx, 0, frameCol, frameMat);
      paintWall(cx, vy, cz, 0, sz, frameCol, frameMat);
    }
  }

  // 2. Flush horizontal half-timbered waist rails / stone stringcourses every 11 voxels (1.32m < 1.505m) + top wall plate
  const beltRows = [];
  for (let vy = yWallStart + BELT_COURSE_STEP_VOX - 2; vy < wallTopVy; vy += BELT_COURSE_STEP_VOX) {
    beltRows.push(vy);
  }
  beltRows.push(wallTopVy);

  for (const vy of beltRows) {
    for (let vx = x0; vx <= x1; vx += 1) {
      paintWall(vx, vy, z0, 0, -1, frameCol, frameMat);
      paintWall(vx, vy, z1, 0, 1, frameCol, frameMat);
    }
    for (let vz = z0; vz <= z1; vz += 1) {
      paintWall(x0, vy, vz, -1, 0, frameCol, frameMat);
      paintWall(x1, vy, vz, 1, 0, frameCol, frameMat);
    }
  }

  // 3. Flush vertical half-timbered bay studs every 18 voxels
  for (let vx = x0 + STUD_BAY_STEP_VOX; vx <= x1 - 6; vx += STUD_BAY_STEP_VOX) {
    for (let vy = yWallStart; vy <= wallTopVy; vy += 1) {
      paintWall(vx, vy, z0, 0, -1, frameCol, frameMat);
      paintWall(vx, vy, z1, 0, 1, frameCol, frameMat);
    }
  }
  for (let vz = z0 + STUD_BAY_STEP_VOX; vz <= z1 - 6; vz += STUD_BAY_STEP_VOX) {
    for (let vy = yWallStart; vy <= wallTopVy; vy += 1) {
      paintWall(x0, vy, vz, -1, 0, frameCol, frameMat);
      paintWall(x1, vy, vz, 1, 0, frameCol, frameMat);
    }
  }
}

function stampAllSubVolumePitchedRoofsCSG(grid, subSpecs, spec, palette, ageProfile) {
  let primaryRidgePeakVy = PLINTH_TOP_VY + 24;

  // Step A: Solidify interior triangular attic cores for ALL sub-volumes FIRST
  for (const subSpec of subSpecs) {
    if (subSpec.sub.roofType === 'flat_joist_deck') continue;
    const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
    const pitchSlope = Math.max(0.60, Math.min(0.72, subSpec.sub.roofPitchRatio || palette.roofStyle.pitchRatio || 0.66));
    const span = ridgeAlongZ ? (x1 - x0) : (z1 - z0);
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round(halfSpan * pitchSlope));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * halfSpan);
      const vy = roofBaseVy + step;
      if (vy >= grid.dimY - 2) break;
      if (ridgeAlongZ) {
        const lx = x0 + inset;
        const rx = x1 - inset;
        if (lx > rx) break;
        if (lx + 1 <= rx - 1) {
          grid.box(lx + 1, vy, z0, rx - 1, vy, z1, palette.wallPrimary, MAT_MASONRY);
        }
        if (rx - lx <= 2) break;
      } else {
        const lz = z0 + inset;
        const rz = z1 - inset;
        if (lz > rz) break;
        if (lz + 1 <= rz - 1) {
          grid.box(x0, vy, lz + 1, x1, vy, rz - 1, palette.wallPrimary, MAT_MASONRY);
        }
        if (rz - lz <= 2) break;
      }
    }
  }

  // Step B: Stamp outer pitched roof shells, coplanar gable raking bargeboards, side eaves & rafter tails
  for (let idx = 0; idx < subSpecs.length; idx += 1) {
    const subSpec = subSpecs[idx];
    if (subSpec.sub.roofType === 'flat_joist_deck') continue;
    const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
    const pitchSlope = Math.max(0.60, Math.min(0.72, subSpec.sub.roofPitchRatio || palette.roofStyle.pitchRatio || 0.66));
    const span = ridgeAlongZ ? (x1 - x0) : (z1 - z0);
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round(halfSpan * pitchSlope));

    const placeShell = (vx, vy, vz, col, mat) => {
      if (idx === 0 || grid.get(vx, vy, vz) === 0) {
        grid.set(vx, vy, vz, col, mat);
      }
    };

    if (idx === 0) {
      grid.sculptPitchedGableRoof({
        x0,
        x1,
        yBase: roofBaseVy,
        z0,
        z1,
        overhang: 0,
        pitchSlope,
        ridgeAlongZ,
        shinglePrimary: palette.roofPrimary,
        shingleSecondary: palette.roofPrimary,
        trimColor: palette.timberFrame,
        gableFillColor: palette.wallPrimary,
        roofMat: MAT_MASONRY,
        wallMat: MAT_MASONRY,
        trimMat: MAT_TIMBER,
      });
    }

    let prevLx = null;
    let prevRx = null;
    let localPeakVy = roofBaseVy + totalRise;

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * halfSpan);
      const vy = roofBaseVy + step;
      if (vy >= grid.dimY - 2) break;

      if (ridgeAlongZ) {
        const lx = x0 + inset;
        const rx = x1 - inset;
        if (lx > rx) break;

        if (idx > 0) {
          for (let z = z0; z <= z1; z += 1) {
            const isBarge = z === z0 || z === z1;
            const col = isBarge ? palette.timberFrame : palette.roofPrimary;
            const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
            placeShell(lx, vy, z, col, mat);
            placeShell(rx, vy, z, col, mat);
            if (lx + 1 <= rx) placeShell(lx + 1, vy, z, palette.roofPrimary, MAT_MASONRY);
            if (rx - 1 >= lx) placeShell(rx - 1, vy, z, palette.roofPrimary, MAT_MASONRY);
          }
        }

        if (prevLx !== null && lx > prevLx + 1) {
          for (let z = z0; z <= z1; z += 1) {
            const isBarge = z === z0 || z === z1;
            const col = isBarge ? palette.timberFrame : palette.roofPrimary;
            const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
            for (let bx = prevLx + 1; bx <= lx; bx += 1) placeShell(bx, vy - 1, z, col, mat);
            for (let bx = rx; bx <= prevRx - 1; bx += 1) placeShell(bx, vy - 1, z, col, mat);
          }
        }
        prevLx = lx;
        prevRx = rx;

        if (rx - lx <= 2) {
          localPeakVy = vy;
          for (let z = z0 - 1; z <= z1 + 1; z += 1) {
            for (let bx = lx; bx <= rx; bx += 1) placeShell(bx, vy, z, palette.timberFrame, MAT_TIMBER);
          }
          const midX = (lx + rx) >> 1;
          if (grid.get(midX, vy + 1, z0 - 1) === 0) grid.box(midX, vy, z0 - 1, midX, Math.min(grid.dimY - 2, vy + 2), z0 - 1, palette.timberFrame, MAT_TIMBER);
          if (grid.get(midX, vy + 1, z1 + 1) === 0) grid.box(midX, vy, z1 + 1, midX, Math.min(grid.dimY - 2, vy + 2), z1 + 1, palette.timberFrame, MAT_TIMBER);
          break;
        }
      } else {
        const lz = z0 + inset;
        const rz = z1 - inset;
        if (lz > rz) break;

        if (idx > 0) {
          for (let x = x0; x <= x1; x += 1) {
            const isBarge = x === x0 || x === x1;
            const col = isBarge ? palette.timberFrame : palette.roofPrimary;
            const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
            placeShell(x, vy, lz, col, mat);
            placeShell(x, vy, rz, col, mat);
            if (lz + 1 <= rz) placeShell(x, vy, lz + 1, palette.roofPrimary, MAT_MASONRY);
            if (rz - 1 >= lz) placeShell(x, vy, rz - 1, palette.roofPrimary, MAT_MASONRY);
          }
        }

        if (prevLx !== null && lz > prevLx + 1) {
          for (let x = x0; x <= x1; x += 1) {
            const isBarge = x === x0 || x === x1;
            const col = isBarge ? palette.timberFrame : palette.roofPrimary;
            const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
            for (let bz = prevLx + 1; bz <= lz; bz += 1) placeShell(x, vy - 1, bz, col, mat);
            for (let bz = rz; bz <= prevRx - 1; bz += 1) placeShell(x, vy - 1, bz, col, mat);
          }
        }
        prevLx = lz;
        prevRx = rz;

        if (rz - lz <= 2) {
          localPeakVy = vy;
          for (let x = x0 - 1; x <= x1 + 1; x += 1) {
            for (let bz = lz; bz <= rz; bz += 1) placeShell(x, vy, bz, palette.timberFrame, MAT_TIMBER);
          }
          const midZ = (lz + rz) >> 1;
          if (grid.get(x0 - 1, vy + 1, midZ) === 0) grid.box(x0 - 1, vy, midZ, x0 - 1, Math.min(grid.dimY - 2, vy + 2), midZ, palette.timberFrame, MAT_TIMBER);
          if (grid.get(x1 + 1, vy + 1, midZ) === 0) grid.box(x1 + 1, vy, midZ, x1 + 1, Math.min(grid.dimY - 2, vy + 2), midZ, palette.timberFrame, MAT_TIMBER);
          break;
        }
      }
    }

    // Overhanging rain-shedding side eaves (+2 voxels = 0.24m) & projecting principal rafter tails!
    if (ridgeAlongZ) {
      for (let z = z0; z <= z1; z += 1) {
        const isBarge = z === z0 || z === z1;
        const col = isBarge ? palette.timberFrame : palette.roofSecondary;
        const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
        if (grid.get(x0 - 1, roofBaseVy - 1, z) === 0) grid.set(x0 - 1, roofBaseVy - 1, z, col, mat);
        if (grid.get(x0 - 2, roofBaseVy - 1, z) === 0) grid.set(x0 - 2, roofBaseVy - 1, z, col, mat);
        if (grid.get(x1 + 1, roofBaseVy - 1, z) === 0) grid.set(x1 + 1, roofBaseVy - 1, z, col, mat);
        if (grid.get(x1 + 2, roofBaseVy - 1, z) === 0) grid.set(x1 + 2, roofBaseVy - 1, z, col, mat);
      }
      for (const rz of [z0 + 3, z1 - 4]) {
        if (rz >= z0 + 1 && rz + 1 <= z1 - 1) {
          if (grid.get(x0 - 2, roofBaseVy - 2, rz) === 0) grid.box(x0 - 2, roofBaseVy - 2, rz, x0 - 1, roofBaseVy - 2, rz + 1, palette.timberPlank, MAT_TIMBER);
          if (grid.get(x1 + 2, roofBaseVy - 2, rz) === 0) grid.box(x1 + 1, roofBaseVy - 2, rz, x1 + 2, roofBaseVy - 2, rz + 1, palette.timberPlank, MAT_TIMBER);
        }
      }
    } else {
      for (let x = x0; x <= x1; x += 1) {
        const isBarge = x === x0 || x === x1;
        const col = isBarge ? palette.timberFrame : palette.roofSecondary;
        const mat = isBarge ? MAT_TIMBER : MAT_MASONRY;
        if (grid.get(x, roofBaseVy - 1, z0 - 1) === 0) grid.set(x, roofBaseVy - 1, z0 - 1, col, mat);
        if (grid.get(x, roofBaseVy - 1, z0 - 2) === 0) grid.set(x, roofBaseVy - 1, z0 - 2, col, mat);
        if (grid.get(x, roofBaseVy - 1, z1 + 1) === 0) grid.set(x, roofBaseVy - 1, z1 + 1, col, mat);
        if (grid.get(x, roofBaseVy - 1, z1 + 2) === 0) grid.set(x, roofBaseVy - 1, z1 + 2, col, mat);
      }
      for (const rx of [x0 + 3, x1 - 4]) {
        if (rx >= x0 + 1 && rx + 1 <= x1 - 1) {
          if (grid.get(rx, roofBaseVy - 2, z0 - 2) === 0) grid.box(rx, roofBaseVy - 2, z0 - 2, rx + 1, roofBaseVy - 2, z0 - 1, palette.timberPlank, MAT_TIMBER);
          if (grid.get(rx, roofBaseVy - 2, z1 + 2) === 0) grid.box(rx, roofBaseVy - 2, z1 + 1, rx + 1, roofBaseVy - 2, z1 + 2, palette.timberPlank, MAT_TIMBER);
        }
      }
    }

    if (idx === 0) primaryRidgePeakVy = localPeakVy;

    if (subSpec.isTurretCupola) {
      const tcx = (x0 + x1) >> 1;
      const tcz = (z0 + z1) >> 1;
      const cupTop = Math.min(grid.dimY - 3, localPeakVy + 5);
      grid.box(tcx - 2, localPeakVy - 1, tcz - 2, tcx + 2, cupTop - 2, tcz + 2, palette.timberFrame, MAT_TIMBER);
      grid.set(tcx, cupTop - 3, tcz + 2, palette.windowGlow, MAT_EMISSIVE);
      grid.set(tcx, cupTop - 3, tcz - 2, palette.windowGlow, MAT_EMISSIVE);
      grid.box(tcx - 3, cupTop - 1, tcz - 3, tcx + 3, cupTop - 1, tcz + 3, palette.roofPrimary, MAT_MASONRY);
      grid.box(tcx - 1, cupTop, tcz - 1, tcx + 1, cupTop + 1, tcz + 1, palette.roofRidge, MAT_TIMBER);
    }
  }

  // Step C: Clean horizontal gable collar tie-beams on exposed outer gable triangles (< 1.44m vertical span!)
  for (const subSpec of subSpecs) {
    if (subSpec.sub.roofType === 'flat_joist_deck') continue;
    const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
    for (let vy = roofBaseVy + 8; vy < grid.dimY - 4; vy += 10) {
      if (ridgeAlongZ) {
        for (let gx = x0 + 1; gx <= x1 - 1; gx += 1) {
          if (grid.get(gx, vy, z0) !== 0 && grid.get(gx, vy, z0 - 1) === 0) grid.set(gx, vy, z0, palette.timberFrame, MAT_TIMBER);
          if (grid.get(gx, vy, z1) !== 0 && grid.get(gx, vy, z1 + 1) === 0) grid.set(gx, vy, z1, palette.timberFrame, MAT_TIMBER);
        }
      } else {
        for (let gz = z0 + 1; gz <= z1 - 1; gz += 1) {
          if (grid.get(x0, vy, gz) !== 0 && grid.get(x0 - 1, vy, gz) === 0) grid.set(x0, vy, gz, palette.timberFrame, MAT_TIMBER);
          if (grid.get(x1, vy, gz) !== 0 && grid.get(x1 + 1, vy, gz) === 0) grid.set(x1, vy, gz, palette.timberFrame, MAT_TIMBER);
        }
      }
    }
  }

  // Step D: Stepped Red-Brick / Ashlar Chimney Stack with Corbeled Necking Collar & Chimney Cap on primary hall
  if (subSpecs.length > 0) {
    const pSub = subSpecs[0];
    const chimneyCount = spec.id === 'c6_homeland_dragon_magma_forge_shed' ? 2 : 1;
    const isWideForge = spec.id === 'c6_homeland_dwarf_copperfurnace_smithy' || spec.id === 'c6_homeland_dragon_magma_forge_shed';
    const chSize = isWideForge ? 5 : 4;

    for (let cIdx = 0; cIdx < chimneyCount; cIdx += 1) {
      const cx = cIdx === 0 ? pSub.x0 + 3 : Math.max(pSub.x0 + 4, pSub.x1 - chSize - 3);
      const cz = pSub.z0 + 3;
      const chTop = Math.min(grid.dimY - 3, primaryRidgePeakVy + 5);

      grid.box(cx, PLINTH_TOP_VY + 1, cz, cx + chSize - 1, chTop - 2, cz + chSize - 1, palette.brickChimneyPrimary, MAT_MASONRY);
      grid.box(cx - 1, chTop - 2, cz - 1, cx + chSize, chTop - 2, cz + chSize, palette.foundationTrim, MAT_MASONRY);
      grid.box(cx, chTop - 1, cz, cx + chSize - 1, chTop - 1, cz + chSize - 1, palette.brickChimneySecondary, MAT_MASONRY);
      if (spec.homelandArchetype === 'waystation_smithy') {
        grid.box(cx + 1, chTop, cz + 1, cx + chSize - 2, chTop, cz + chSize - 2, palette.emberGlow, MAT_EMISSIVE);
      } else {
        grid.box(cx + 1, chTop, cz + 1, cx + chSize - 2, chTop, cz + chSize - 2, palette.roofDark, MAT_MASONRY);
      }
    }

    if (ageProfile.eaveNotchDecay && pSub.x1 - pSub.x0 >= 14) {
      grid.clearBox(pSub.x1 - 3, pSub.roofBaseVy - 1, pSub.z0, pSub.x1 - 1, pSub.roofBaseVy + 1, pSub.z0 + 1);
    }
  }
}

function canPlaceWindowOnWall(grid, axis, sign, wallCoord, uCenter, yBottom, width, height) {
  const halfW = Math.floor(width / 2) + 1;
  for (let y = yBottom - 1; y <= yBottom + height; y += 1) {
    for (let u = uCenter - halfW; u <= uCenter + halfW; u += 1) {
      for (let d = 1; d <= 3; d += 1) {
        const wc = wallCoord + d * sign;
        const cell = axis === 'z' ? grid.get(u, y, wc) : grid.get(wc, y, u);
        if (cell !== 0) return false;
      }
      const w0 = axis === 'z' ? grid.get(u, y, wallCoord) : grid.get(wallCoord, y, u);
      const wIn = axis === 'z' ? grid.get(u, y, wallCoord - sign) : grid.get(wallCoord - sign, y, u);
      if (w0 === 0 || wIn === 0) return false;
    }
  }
  return true;
}

function stampCleanFlowerBoxUnderWindow(grid, axis, sign, wallCoord, uCenter, yBottom, palette, useGlowHerb, seed) {
  const sillY = yBottom - 1;
  const out2 = wallCoord + sign * 2;
  const flowers = palette.flowerPalette;
  const bloomCol = useGlowHerb ? palette.eerieGlow : flowers[seed % flowers.length];
  const bloomMat = useGlowHerb ? MAT_EMISSIVE : MAT_MASONRY;

  if (axis === 'z') {
    grid.box(uCenter - 1, sillY, out2, uCenter + 1, sillY, out2, palette.timberPlank, MAT_TIMBER);
    grid.box(uCenter - 1, sillY + 1, out2, uCenter + 1, sillY + 1, out2, bloomCol, bloomMat);
  } else {
    grid.box(out2, sillY, uCenter - 1, out2, sillY, uCenter + 1, palette.timberPlank, MAT_TIMBER);
    grid.box(out2, sillY + 1, uCenter - 1, out2, sillY + 1, uCenter + 1, bloomCol, bloomMat);
  }
}

function stampBuildingRecessedWindows(grid, subSpecs, spec, palette, ageProfile, doorKeepout, seed) {
  const paneCol = ageProfile.eaveNotchDecay ? palette.emberGlow : palette.windowGlow;
  const useGlowHerb = spec.culturalMotif === 'wormwood_lantern_yard';
  const winW = 5;
  const winH = 7;

  const countByDir = { pz: 0, nz: 0, px: 0, nx: 0 };
  const maxPerDir = spec.stories > 1 ? 2 : 1;

  for (const subSpec of subSpecs) {
    const { x0, x1, z0, z1, y0, wallTopVy } = subSpec;
    if (wallTopVy - y0 < 13) continue;
    const storyOffsets = wallTopVy - y0 >= 30 ? [8, 22] : [8];

    for (const sOff of storyOffsets) {
      const yBottom = y0 + sOff;
      if (yBottom + winH + 2 >= wallTopVy) continue;

      if (x1 - x0 >= 16) {
        const midX = Math.round((x0 + x1) * 0.5);
        const candidatesX = [midX, x0 + Math.round((x1 - x0) * 0.28), x0 + Math.round((x1 - x0) * 0.72)];

        if (countByDir.nz < maxPerDir && canPlaceWindowOnWall(grid, 'z', -1, z0, midX, yBottom, winW, winH)) {
          grid.sculptRecessedWindow({
            axis: 'z',
            sign: -1,
            wallCoord: z0,
            uCenter: midX,
            yBottom,
            width: winW,
            height: winH,
            frameColor: palette.timberFrame,
            glassColor: paneCol,
            shutterColor: palette.shutterHex,
            frameMat: MAT_TIMBER,
            glassMat: MAT_EMISSIVE,
          });
          stampCleanFlowerBoxUnderWindow(grid, 'z', -1, z0, midX, yBottom, palette, useGlowHerb, seed + midX);
          countByDir.nz += 1;
        }

        if (countByDir.pz < maxPerDir) {
          for (const candX of candidatesX) {
            const overlapsDoor =
              !subSpec.isJettiedUpper &&
              doorKeepout &&
              z1 >= doorKeepout.vz - 4 &&
              z1 <= doorKeepout.vz + 4 &&
              candX + 5 >= doorKeepout.minVx &&
              candX - 5 <= doorKeepout.maxVx &&
              yBottom <= doorKeepout.maxVy + 3;
            if (!overlapsDoor && canPlaceWindowOnWall(grid, 'z', 1, z1, candX, yBottom, winW, winH)) {
              grid.sculptRecessedWindow({
                axis: 'z',
                sign: 1,
                wallCoord: z1,
                uCenter: candX,
                yBottom,
                width: winW,
                height: winH,
                frameColor: palette.timberFrame,
                glassColor: paneCol,
                shutterColor: palette.shutterHex,
                frameMat: MAT_TIMBER,
                glassMat: MAT_EMISSIVE,
              });
              stampCleanFlowerBoxUnderWindow(grid, 'z', 1, z1, candX, yBottom, palette, useGlowHerb, seed + candX + 3);
              countByDir.pz += 1;
              break;
            }
          }
        }
      }

      if (z1 - z0 >= 16) {
        const midZ = Math.round((z0 + z1) * 0.5);
        if (countByDir.nx < maxPerDir && canPlaceWindowOnWall(grid, 'x', -1, x0, midZ, yBottom, winW, winH)) {
          grid.sculptRecessedWindow({
            axis: 'x',
            sign: -1,
            wallCoord: x0,
            uCenter: midZ,
            yBottom,
            width: winW,
            height: winH,
            frameColor: palette.timberFrame,
            glassColor: paneCol,
            shutterColor: palette.shutterHex,
            frameMat: MAT_TIMBER,
            glassMat: MAT_EMISSIVE,
          });
          stampCleanFlowerBoxUnderWindow(grid, 'x', -1, x0, midZ, yBottom, palette, useGlowHerb, seed + midZ + 5);
          countByDir.nx += 1;
        }

        if (countByDir.px < maxPerDir && canPlaceWindowOnWall(grid, 'x', 1, x1, midZ, yBottom, winW, winH)) {
          grid.sculptRecessedWindow({
            axis: 'x',
            sign: 1,
            wallCoord: x1,
            uCenter: midZ,
            yBottom,
            width: winW,
            height: winH,
            frameColor: palette.timberFrame,
            glassColor: paneCol,
            shutterColor: palette.shutterHex,
            frameMat: MAT_TIMBER,
            glassMat: MAT_EMISSIVE,
          });
          stampCleanFlowerBoxUnderWindow(grid, 'x', 1, x1, midZ, yBottom, palette, useGlowHerb, seed + midZ + 7);
          countByDir.px += 1;
        }
      }
    }
  }
}

/* ============================================================================
 * Bespoke Lore-Anchored Doorways, Porches & Courtyard Micro-Props (All 21 Buildings)
 * ========================================================================== */

function ensureExteriorGroundPad(grid, x0, z0, x1, z1, palette, anchorSub = null) {
  let ax = Math.max(1, Math.min(grid.dimX - 2, Math.min(x0, x1)));
  let bx = Math.max(1, Math.min(grid.dimX - 2, Math.max(x0, x1)));
  let az = Math.max(1, Math.min(grid.dimZ - 2, Math.min(z0, z1)));
  let bz = Math.max(1, Math.min(grid.dimZ - 2, Math.max(z0, z1)));

  if (anchorSub) {
    if (bx < anchorSub.x0 - 1) bx = anchorSub.x0 - 1;
    if (ax > anchorSub.x1 + 1) ax = anchorSub.x1 + 1;
    if (bz < anchorSub.z0 - 1) bz = anchorSub.z0 - 1;
    if (az > anchorSub.z1 + 1) az = anchorSub.z1 + 1;
  }

  grid.box(ax, PLINTH_TOP_VY - 1, az, bx, PLINTH_TOP_VY, bz, palette.cobbleSecondary, MAT_MASONRY);
}

function sculptSplitFirewoodStack(grid, xBase, z0, z1, outwardSignX, palette, anchorSub) {
  const xOuter = xBase + outwardSignX * 2;
  const minX = Math.min(xBase, xOuter);
  const maxX = Math.max(xBase, xOuter);
  ensureExteriorGroundPad(grid, minX, z0 - 1, maxX, z1 + 1, palette, anchorSub);

  const gy = PLINTH_TOP_VY + 1;
  grid.box(minX, gy, z0 - 1, maxX, gy + 3, z0 - 1, palette.timberFrame, MAT_TIMBER);
  grid.box(minX, gy, z1 + 1, maxX, gy + 3, z1 + 1, palette.timberFrame, MAT_TIMBER);

  grid.box(minX, gy, z0, maxX, gy + 1, z1, palette.birchBarkHex, MAT_TIMBER);
  grid.box(minX, gy + 2, z0, maxX, gy + 3, z1, palette.timberPlank, MAT_TIMBER);
  grid.box(minX + 1, gy, z1, maxX - 1, gy + 1, z1, palette.splitWoodEndHex, MAT_TIMBER);
  grid.box(minX + 1, gy + 2, z1, maxX - 1, gy + 3, z1, palette.splitWoodCoreHex, MAT_TIMBER);
  grid.box(minX + 1, gy, z0, maxX - 1, gy + 1, z0, palette.splitWoodEndHex, MAT_TIMBER);
  grid.box(minX + 1, gy + 2, z0, maxX - 1, gy + 3, z0, palette.splitWoodCoreHex, MAT_TIMBER);
  const midZ = (z0 + z1) >> 1;
  grid.box(xOuter, gy + 1, midZ - 1, xOuter, gy + 2, midZ + 1, palette.splitWoodEndHex, MAT_TIMBER);

  grid.box(minX, gy + 4, z0 - 1, maxX, gy + 4, z1 + 1, palette.roofSecondary, MAT_MASONRY);
}

function sculptWheatStrawBales(grid, xStart, zStart, palette, anchorSub) {
  const gy = PLINTH_TOP_VY + 1;
  ensureExteriorGroundPad(grid, xStart, zStart, xStart + 3, zStart + 7, palette, anchorSub);

  grid.box(xStart, gy, zStart, xStart + 3, gy + 2, zStart + 3, palette.strawBaleHex, MAT_MASONRY);
  grid.box(xStart, gy, zStart + 1, xStart + 3, gy + 2, zStart + 1, palette.strawTieHex, MAT_TIMBER);

  grid.box(xStart, gy, zStart + 4, xStart + 3, gy + 2, zStart + 7, palette.strawBaleShadeHex, MAT_MASONRY);
  grid.box(xStart, gy, zStart + 6, xStart + 3, gy + 2, zStart + 6, palette.strawTieHex, MAT_TIMBER);

  grid.box(xStart, gy + 3, zStart + 2, xStart + 2, gy + 5, zStart + 5, palette.strawBaleHex, MAT_MASONRY);
  grid.box(xStart, gy + 3, zStart + 3, xStart + 2, gy + 5, zStart + 3, palette.strawTieHex, MAT_TIMBER);
}

function sculptBandedWoodBarrel(grid, bx, bz, heightVox, palette, fillTopHex = null, anchorSub = null) {
  const gy = PLINTH_TOP_VY + 1;
  ensureExteriorGroundPad(grid, bx, bz, bx + 2, bz + 2, palette, anchorSub);
  grid.box(bx, gy, bz, bx + 2, gy + heightVox - 1, bz + 2, palette.barrelWoodHex, MAT_TIMBER);
  grid.box(bx, gy + 1, bz, bx + 2, gy + 1, bz + 2, palette.ironBracketHex, MAT_MASONRY);
  if (fillTopHex !== null) {
    grid.set(bx + 1, gy + heightVox - 1, bz + 1, fillTopHex, MAT_MASONRY);
  }
}

function stampDoorwayPorchAndLoreMicroProps(
  grid,
  spec,
  mainSub,
  doorCenterVx,
  doorFrontVz,
  halfClearVx,
  doorTopVy,
  palette
) {
  const minDoorX = doorCenterVx - halfClearVx;
  const maxDoorX = doorCenterVx + halfClearVx;
  const gy = PLINTH_TOP_VY + 1;

  const stepZ1 = Math.min(grid.dimZ - 2, doorFrontVz + 5);
  grid.box(minDoorX - 3, PLINTH_TOP_VY - 1, doorFrontVz, maxDoorX + 3, PLINTH_TOP_VY, stepZ1, palette.foundationTrim, MAT_MASONRY);
  grid.box(minDoorX - 2, PLINTH_TOP_VY, stepZ1, maxDoorX + 2, PLINTH_TOP_VY, stepZ1, palette.cobblePrimary, MAT_MASONRY);

  const vestZ0 = Math.max(mainSub.z0 + 3, doorFrontVz - 5);
  grid.clearBox(minDoorX, gy, vestZ0, maxDoorX, doorTopVy, Math.min(grid.dimZ - 1, doorFrontVz + 2));
  grid.box(doorCenterVx - 1, gy + 9, vestZ0, doorCenterVx + 1, gy + 11, vestZ0, palette.sconceGlowHex, MAT_EMISSIVE);

  grid.box(minDoorX - 2, gy, doorFrontVz, minDoorX - 1, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);
  grid.box(maxDoorX + 1, gy, doorFrontVz, maxDoorX + 2, doorTopVy + 1, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);
  grid.box(minDoorX - 2, doorTopVy + 1, doorFrontVz, maxDoorX + 2, doorTopVy + 2, doorFrontVz + 1, palette.timberFrame, MAT_TIMBER);

  const canopyZ1 = Math.min(grid.dimZ - 2, doorFrontVz + 5);
  const useStripedAwning = spec.homelandArchetype === 'market_stall' || !spec.hasFrontTimberPorch;

  if (!useStripedAwning && minDoorX - 3 >= 2 && maxDoorX + 3 < grid.dimX - 2) {
    const postL = minDoorX - 3;
    const postR = maxDoorX + 3;
    grid.box(postL, PLINTH_TOP_VY - 1, doorFrontVz, postL + 1, PLINTH_TOP_VY, canopyZ1, palette.foundationTrim, MAT_MASONRY);
    grid.box(postR - 1, PLINTH_TOP_VY - 1, doorFrontVz, postR, PLINTH_TOP_VY, canopyZ1, palette.foundationTrim, MAT_MASONRY);
    grid.box(postL, gy, canopyZ1, postL + 1, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postR - 1, gy, canopyZ1, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postL, doorTopVy + 1, doorFrontVz, postL + 1, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postR - 1, doorTopVy + 1, doorFrontVz, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(postL, doorTopVy + 1, canopyZ1, postR, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);

    const midCanopyZ = Math.min(grid.dimZ - 2, doorFrontVz + 3);
    grid.box(postL - 1, doorTopVy + 3, doorFrontVz + 1, postR + 1, doorTopVy + 3, midCanopyZ, palette.roofPrimary, MAT_MASONRY);
    grid.box(postL - 1, doorTopVy + 2, midCanopyZ, postR + 1, doorTopVy + 2, canopyZ1, palette.roofSecondary, MAT_MASONRY);

    const lanternX = Math.min(grid.dimX - 3, postR - 1);
    const lanternZ = Math.max(doorFrontVz + 2, canopyZ1 - 1);
    grid.box(lanternX, doorTopVy - 2, lanternZ, lanternX, doorTopVy, lanternZ, palette.sconceGlowHex, MAT_EMISSIVE);
    grid.set(lanternX, doorTopVy - 3, lanternZ, palette.ironBracketHex, MAT_MASONRY);
  } else {
    const awX0 = Math.max(2, minDoorX - 4);
    const awX1 = Math.min(grid.dimX - 3, maxDoorX + 4);
    grid.box(awX0, PLINTH_TOP_VY - 1, doorFrontVz, awX0, PLINTH_TOP_VY, canopyZ1, palette.foundationTrim, MAT_MASONRY);
    grid.box(awX1, PLINTH_TOP_VY - 1, doorFrontVz, awX1, PLINTH_TOP_VY, canopyZ1, palette.foundationTrim, MAT_MASONRY);
    grid.box(awX0, gy, canopyZ1, awX0, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(awX1, gy, canopyZ1, awX1, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);
    grid.box(awX0, doorTopVy + 1, canopyZ1, awX1, doorTopVy + 1, canopyZ1, palette.timberFrame, MAT_TIMBER);

    const midCanopyZ = Math.min(grid.dimZ - 2, doorFrontVz + 3);
    for (let vx = awX0; vx <= awX1; vx += 1) {
      const stripe = (Math.floor((vx - awX0) / 4) & 1) === 0 ? palette.awningPrimaryHex : palette.awningSecondaryHex;
      grid.box(vx, doorTopVy + 3, doorFrontVz + 1, vx, doorTopVy + 3, midCanopyZ, stripe, MAT_MASONRY);
      grid.box(vx, doorTopVy + 2, midCanopyZ, vx, doorTopVy + 2, canopyZ1, stripe, MAT_MASONRY);
    }
    grid.box(awX1, doorTopVy - 2, canopyZ1 - 1, awX1, doorTopVy, canopyZ1 - 1, palette.sconceGlowHex, MAT_EMISSIVE);
  }

  const { x0, x1, z0, z1 } = mainSub;
  if (z0 - 4 >= 2 && x1 - x0 >= 14) {
    sculptBandedWoodBarrel(grid, x0 + 4, z0 - 3, 4, palette, 0x4b748a, mainSub);
    ensureExteriorGroundPad(grid, x0 + 8, z0 - 4, x0 + 12, z0 - 1, palette, mainSub);
    grid.box(x0 + 8, gy, z0 - 3, x0 + 12, gy + 2, z0 - 1, palette.timberPlank, MAT_TIMBER);
    grid.box(x0 + 8, gy + 3, z0 - 4, x0 + 12, gy + 3, z0, palette.roofSecondary, MAT_MASONRY);
  }

  const westX = Math.max(4, x0 - 1);
  const eastX = Math.min(grid.dimX - 6, x1 + 1);
  const propZ0 = z0 + 4;
  const propZ1 = Math.min(z1 - 4, z0 + 12);

  switch (spec.id) {
    case 'c6_homeland_human_birch_farmhouse': {
      // Lore: 白桦半木农舍，石灰墙根堆着干劈柴与麦草捆 + 青石台阶、木水桶与门廊挂灯
      sculptSplitFirewoodStack(grid, westX, propZ0, propZ1, -1, palette, mainSub);
      sculptWheatStrawBales(grid, eastX, propZ0, palette, mainSub);
      if (minDoorX - 5 >= 2 && doorFrontVz + 3 < grid.dimZ - 2) {
        sculptBandedWoodBarrel(grid, minDoorX - 5, doorFrontVz + 1, 3, palette, 0x5c8aa3, mainSub);
      }
      break;
    }

    case 'c6_homeland_human_postroad_stable': {
      ensureExteriorGroundPad(grid, westX - 3, propZ0, westX, propZ0 + 8, palette, mainSub);
      grid.box(westX - 3, gy, propZ0, westX - 1, gy + 2, propZ0 + 8, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 2, gy + 2, propZ0 + 1, westX - 2, gy + 3, propZ0 + 7, palette.strawBaleHex, MAT_MASONRY);
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 3, propZ0 + 7, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 1, gy + 1, propZ0 + 4, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX + 1, gy, propZ0 + 5, eastX + 2, gy + 1, propZ0 + 6, palette.barrelWoodHex, MAT_TIMBER);
      grid.box(eastX, gy + 2, propZ0 + 5, eastX + 3, gy + 2, propZ0 + 6, palette.ironBracketHex, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_human_wheat_market_pavilion': {
      sculptSplitFirewoodStack(grid, westX, propZ0, propZ0 + 6, -1, palette, mainSub);
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 3, propZ0 + 8, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 3, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX, gy + 4, propZ0, eastX + 1, gy + 5, propZ0 + 1, 0xebe5d8, MAT_MASONRY);
      grid.box(eastX, gy + 4, propZ0 + 3, eastX + 1, gy + 4, propZ0 + 4, 0xc23b2b, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, eastX, propZ0 + 6, 4, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_dwarf_greystone_house': {
      ensureExteriorGroundPad(grid, westX - 3, propZ0, westX, propZ0 + 5, palette, mainSub);
      grid.box(westX - 3, gy, propZ0, westX - 1, gy + 2, propZ0 + 4, palette.timberPlank, MAT_TIMBER);
      grid.box(westX - 2, gy + 3, propZ0 + 2, westX - 2, gy + 5, propZ0 + 2, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 3, gy + 5, propZ0 + 2, westX - 1, gy + 5, propZ0 + 2, palette.metalPrimary, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, eastX, propZ0 + 1, 4, palette, palette.charredTimber, mainSub);
      sculptBandedWoodBarrel(grid, eastX, propZ0 + 5, 4, palette, palette.charredTimber, mainSub);
      break;
    }

    case 'c6_homeland_dwarf_copperfurnace_smithy': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 3, propZ0 + 7, palette, mainSub);
      grid.box(eastX + 1, gy, propZ0 + 1, eastX + 2, gy + 1, propZ0 + 2, palette.barrelWoodHex, MAT_TIMBER);
      grid.box(eastX, gy + 2, propZ0 + 1, eastX + 3, gy + 3, propZ0 + 2, palette.ironBracketHex, MAT_MASONRY);
      grid.box(eastX, gy, propZ0 + 4, eastX + 2, gy + 2, propZ0 + 7, palette.wallQuoin, MAT_MASONRY);
      grid.box(eastX + 1, gy + 2, propZ0 + 5, eastX + 1, gy + 2, propZ0 + 6, 0x4b748a, MAT_MASONRY);
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 5, palette, mainSub);
      grid.box(westX - 1, gy, propZ0, westX - 1, gy + 5, propZ0 + 4, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 2, gy + 3, propZ0 + 1, westX - 2, gy + 4, propZ0 + 3, palette.metalPrimary, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_dwarf_ore_market_stall': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 3, propZ0 + 6, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX + 1, gy + 4, propZ0 + 1, eastX + 1, gy + 6, propZ0 + 1, palette.metalAccent, MAT_MASONRY);
      grid.box(eastX + 1, gy + 6, propZ0, eastX + 1, gy + 6, propZ0 + 2, palette.metalAccent, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 3, palette.metalAccent, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 4, palette.ironBracketHex, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 5, palette.foundationTrim, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_elf_bough_cottage': {
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 3, palette, mainSub);
      grid.box(westX - 2, gy, propZ0, westX - 1, gy + 3, propZ0 + 1, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 1, gy + 3, propZ0, westX, gy + 6, propZ0 + 1, palette.timberPlank, MAT_TIMBER);
      ensureExteriorGroundPad(grid, eastX, propZ0 + 1, eastX + 2, propZ0 + 4, palette, mainSub);
      grid.box(eastX + 1, gy, propZ0 + 1, eastX + 2, gy + 3, propZ0 + 2, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX, gy + 3, propZ0 + 1, eastX + 1, gy + 6, propZ0 + 2, palette.timberPlank, MAT_TIMBER);
      const herbX = Math.max(x0 + 2, minDoorX - 4);
      grid.box(herbX, doorTopVy - 2, doorFrontVz + 1, herbX, doorTopVy, doorFrontVz + 1, palette.flowerPalette[0], MAT_MASONRY);
      grid.box(herbX + 2, doorTopVy - 3, doorFrontVz + 1, herbX + 2, doorTopVy, doorFrontVz + 1, palette.timberPlank, MAT_TIMBER);
      break;
    }

    case 'c6_homeland_elf_root_teapost': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 5, palette, mainSub);
      grid.box(eastX, gy, propZ0 + 1, eastX + 2, gy + 1, propZ0 + 3, palette.foundationTrim, MAT_MASONRY);
      grid.set(eastX + 1, gy + 1, propZ0 + 2, palette.emberGlow, MAT_EMISSIVE);
      grid.box(eastX + 1, gy + 2, propZ0 + 2, eastX + 1, gy + 3, propZ0 + 2, 0xb87338, MAT_MASONRY);
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 5, palette, mainSub);
      grid.box(westX - 2, gy, propZ0, westX - 1, gy + 3, propZ0 + 4, palette.timberPlank, MAT_TIMBER);
      grid.box(westX - 2, gy + 4, propZ0 + 1, westX - 2, gy + 4, propZ0 + 2, palette.strawBaleHex, MAT_MASONRY);
      grid.set(westX - 2, gy + 4, propZ0 + 3, palette.mossHex, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_elf_vine_herb_stall': {
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 6, palette, mainSub);
      grid.box(westX - 1, gy, propZ0, westX - 1, gy + 6, propZ0 + 5, palette.vineHex, MAT_MASONRY);
      grid.box(westX - 2, gy + 3, propZ0 + 1, westX - 2, gy + 4, propZ0 + 2, 0xedf0e6, MAT_MASONRY);
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 6, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 1, gy + 4, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      grid.set(eastX + 1, gy + 5, propZ0 + 1, 0xd49b38, MAT_MASONRY);
      grid.set(eastX + 1, gy + 5, propZ0 + 3, palette.mossHex, MAT_MASONRY);
      grid.set(eastX + 1, gy + 5, propZ0 + 4, palette.ivyLightHex, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_orc_hide_yurt_lodge': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX + 1, gy, propZ0, eastX + 1, gy + 6, propZ0, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX + 1, gy, propZ0 + 6, eastX + 1, gy + 6, propZ0 + 6, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX + 1, gy + 6, propZ0, eastX + 1, gy + 6, propZ0 + 6, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX + 1, gy + 3, propZ0 + 1, eastX + 1, gy + 5, propZ0 + 2, 0x853224, MAT_MASONRY);
      grid.box(eastX + 1, gy + 3, propZ0 + 4, eastX + 1, gy + 5, propZ0 + 5, 0x853224, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 1, 3, palette, null, mainSub);
      grid.box(westX - 1, gy + 3, propZ0 + 2, westX - 1, gy + 6, propZ0 + 2, palette.splitWoodEndHex, MAT_TIMBER);
      break;
    }

    case 'c6_homeland_orc_rib_butcher_shed': {
      for (const ribX of [Math.max(2, minDoorX - 3), Math.min(grid.dimX - 3, maxDoorX + 3)]) {
        const ribZ = Math.min(grid.dimZ - 3, doorFrontVz + 4);
        grid.box(ribX, PLINTH_TOP_VY - 1, doorFrontVz, ribX, PLINTH_TOP_VY, ribZ, palette.foundationTrim, MAT_MASONRY);
        grid.box(ribX, gy, ribZ, ribX, gy + 7, ribZ, palette.boneIvoryHex, MAT_MASONRY);
        grid.box(ribX, gy + 7, ribZ - 1, ribX, doorTopVy + 1, ribZ - 1, palette.boneIvoryHex, MAT_MASONRY);
        grid.box(ribX, doorTopVy + 1, doorFrontVz, ribX, doorTopVy + 2, ribZ - 1, palette.boneIvoryHex, MAT_MASONRY);
      }
      grid.box(minDoorX - 2, doorTopVy - 3, doorFrontVz + 2, minDoorX - 2, doorTopVy, doorFrontVz + 2, 0x853224, MAT_MASONRY);
      ensureExteriorGroundPad(grid, eastX, propZ0 + 1, eastX + 3, propZ0 + 5, palette, mainSub);
      grid.box(eastX, gy, propZ0 + 1, eastX + 3, gy + 1, propZ0 + 4, palette.foundationStone, MAT_MASONRY);
      grid.set(eastX + 1, gy + 1, propZ0 + 2, palette.emberGlow, MAT_EMISSIVE);
      grid.box(eastX, gy + 2, propZ0 + 1, eastX + 3, gy + 3, propZ0 + 4, palette.ironBracketHex, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_orc_pelt_bazaar_stall': {
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 6, palette, mainSub);
      grid.box(westX - 1, gy, propZ0, westX - 1, gy + 6, propZ0, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 1, gy, propZ0 + 5, westX - 1, gy + 6, propZ0 + 5, palette.timberFrame, MAT_TIMBER);
      grid.box(westX - 1, gy + 6, propZ0, westX - 1, gy + 6, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      grid.box(westX - 2, gy + 2, propZ0 + 1, westX - 1, gy + 5, propZ0 + 2, 0x737578, MAT_MASONRY);
      grid.box(westX - 2, gy + 3, propZ0 + 3, westX - 1, gy + 5, propZ0 + 4, 0x7a4928, MAT_TIMBER);
      ensureExteriorGroundPad(grid, eastX, propZ0 + 1, eastX + 2, propZ0 + 5, palette, mainSub);
      grid.box(eastX, gy, propZ0 + 1, eastX + 2, gy + 3, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      grid.set(eastX + 1, gy + 4, propZ0 + 2, palette.boneIvoryHex, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 4, palette.awningPrimaryHex, MAT_MASONRY);
      break;
    }

    case 'c6_homeland_dragon_basalt_dwelling': {
      ensureExteriorGroundPad(grid, westX - 1, propZ0, westX, propZ0 + 7, palette, mainSub);
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 1, propZ0 + 7, palette, mainSub);
      grid.box(westX - 1, gy + 2, propZ0, westX - 1, gy + 2, propZ0 + 6, palette.copperPipeHex, MAT_MASONRY);
      grid.box(westX - 1, gy, propZ0 + 1, westX - 1, gy + 2, propZ0 + 1, palette.copperPipeHex, MAT_MASONRY);
      grid.box(eastX, gy + 2, propZ0, eastX, gy + 2, propZ0 + 6, palette.copperPipeHex, MAT_MASONRY);
      grid.box(eastX, gy, propZ0 + 5, eastX, gy + 2, propZ0 + 5, palette.copperPipeHex, MAT_MASONRY);
      grid.set(eastX, gy + 1, propZ0 + 3, palette.emberGlow, MAT_EMISSIVE);
      break;
    }

    case 'c6_homeland_dragon_magma_forge_shed': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 2, propZ0 + 3, palette.wallQuoin, MAT_MASONRY);
      grid.set(eastX + 1, gy + 3, propZ0 + 1, palette.emberGlow, MAT_EMISSIVE);
      grid.box(eastX, gy, propZ0 + 4, eastX + 1, gy + 5, propZ0 + 6, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX + 2, gy + 1, propZ0 + 4, eastX + 2, gy + 4, propZ0 + 5, palette.roofLight, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, palette.obsidianHex, mainSub);
      break;
    }

    case 'c6_homeland_dragon_obsidian_ware_stall': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 3, propZ0 + 6, palette.foundationTrim, MAT_MASONRY);
      grid.box(eastX + 1, gy + 4, propZ0 + 1, eastX + 1, gy + 4, propZ0 + 2, palette.obsidianHex, MAT_MASONRY);
      grid.box(eastX + 1, gy + 4, propZ0 + 4, eastX + 1, gy + 5, propZ0 + 4, palette.roofRidge, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 5, 0xd4a438, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_demon_slate_cottage': {
      ensureExteriorGroundPad(grid, westX - 2, propZ0, westX, propZ0 + 5, palette, mainSub);
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 1, propZ0 + 5, palette, mainSub);
      grid.box(westX - 2, gy, propZ0 + 1, westX - 1, gy + 1, propZ0 + 4, palette.timberPlank, MAT_TIMBER);
      grid.box(westX - 2, gy + 2, propZ0 + 1, westX - 1, gy + 3, propZ0 + 4, palette.eerieGlow, MAT_EMISSIVE);
      grid.box(eastX, gy, propZ0 + 1, eastX + 1, gy + 1, propZ0 + 4, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX, gy + 2, propZ0 + 1, eastX + 1, gy + 3, propZ0 + 4, palette.eerieGlow, MAT_EMISSIVE);
      break;
    }

    case 'c6_homeland_demon_ravine_watchpost': {
      for (const [lx, lz] of [[Math.max(2, x0 - 2), z1], [Math.min(grid.dimX - 3, x1 + 2), z1]]) {
        grid.box(Math.min(lx, lx < x0 ? x0 : x1), doorTopVy + 2, lz, Math.max(lx, lx < x0 ? x0 : x1), doorTopVy + 2, lz, palette.ironBracketHex, MAT_MASONRY);
        grid.box(lx, doorTopVy, lz, lx, doorTopVy + 1, lz, palette.sconceGlowHex, MAT_EMISSIVE);
      }
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 6, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 1, propZ0 + 2, palette.foundationStone, MAT_MASONRY);
      grid.set(eastX + 1, gy + 2, propZ0 + 1, palette.metalPrimary, MAT_MASONRY);
      grid.box(eastX, gy, propZ0 + 3, eastX + 2, gy + 2, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_demon_crystal_sundry_stall': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 6, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 1, gy + 4, propZ0 + 5, palette.timberPlank, MAT_TIMBER);
      grid.set(eastX + 1, gy + 5, propZ0 + 1, palette.eerieGlow, MAT_EMISSIVE);
      grid.set(eastX + 1, gy + 5, propZ0 + 3, palette.flowerPalette[0], MAT_MASONRY);
      grid.set(eastX + 1, gy + 5, propZ0 + 4, palette.awningSecondaryHex, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, palette.flowerPalette[1], mainSub);
      break;
    }

    case 'c6_homeland_harbor_shipwood_cot': {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX + 1, gy, propZ0, eastX + 1, gy + 6, propZ0, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX + 1, gy, propZ0 + 6, eastX + 1, gy + 6, propZ0 + 6, palette.timberFrame, MAT_TIMBER);
      grid.box(eastX + 1, gy + 6, propZ0, eastX + 1, gy + 6, propZ0 + 6, palette.timberPlank, MAT_TIMBER);
      grid.set(eastX + 1, gy + 4, propZ0 + 1, palette.flowerPalette[2], MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 2, palette.flowerPalette[0], MAT_MASONRY);
      grid.box(eastX + 1, gy + 2, propZ0 + 4, eastX + 1, gy + 5, propZ0 + 5, palette.vineHex, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 3, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_harbor_hawser_waystation': {
      const bollardX = Math.max(2, minDoorX - 5);
      const bollardZ = Math.min(grid.dimZ - 3, doorFrontVz + 3);
      ensureExteriorGroundPad(grid, bollardX - 1, doorFrontVz, bollardX + 1, bollardZ + 1, palette, mainSub);
      grid.box(bollardX, gy, bollardZ, bollardX, gy + 5, bollardZ, palette.timberFrame, MAT_TIMBER);
      grid.box(bollardX - 1, gy + 1, bollardZ - 1, bollardX + 1, gy + 2, bollardZ + 1, 0xb89f6d, MAT_TIMBER);
      sculptBandedWoodBarrel(grid, eastX, propZ0 + 1, 4, palette, 0x5c8aa3, mainSub);
      sculptBandedWoodBarrel(grid, eastX, propZ0 + 5, 3, palette, palette.charredTimber, mainSub);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, null, mainSub);
      break;
    }

    case 'c6_homeland_harbor_canvas_seafood_stall':
    default: {
      ensureExteriorGroundPad(grid, eastX, propZ0, eastX + 2, propZ0 + 7, palette, mainSub);
      grid.box(eastX, gy, propZ0, eastX + 2, gy + 3, propZ0 + 6, palette.timberPlank, MAT_TIMBER);
      grid.box(eastX + 1, gy + 4, propZ0 + 1, eastX + 1, gy + 4, propZ0 + 2, 0x7b96a6, MAT_MASONRY);
      grid.box(eastX + 1, gy + 4, propZ0 + 3, eastX + 1, gy + 4, propZ0 + 4, 0xd47d5c, MAT_MASONRY);
      grid.set(eastX + 1, gy + 4, propZ0 + 5, 0xede8dc, MAT_MASONRY);
      sculptBandedWoodBarrel(grid, westX - 2, propZ0 + 2, 4, palette, null, mainSub);
      break;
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
  const sx = Math.max(40, Math.ceil((bMax.x - bMin.x) / VOXEL_SIZE_BUILDING_M) + 2);
  const sy = Math.max(40, Math.ceil((bMax.y - bMin.y) / VOXEL_SIZE_BUILDING_M) + 4);
  const sz = Math.max(40, Math.ceil((bMax.z - bMin.z) / VOXEL_SIZE_BUILDING_M) + 2);

  const originX = -(sx * VOXEL_SIZE_BUILDING_M) * 0.5;
  const originY = -FOUNDATION_DEPTH_M;
  const originZ = -(sz * VOXEL_SIZE_BUILDING_M) * 0.5;

  const worldToVx = (wx) => Math.max(5, Math.min(sx - 6, Math.round((wx - originX) / VOXEL_SIZE_BUILDING_M)));
  const worldToVz = (wz) => Math.max(5, Math.min(sz - 6, Math.round((wz - originZ) / VOXEL_SIZE_BUILDING_M)));
  const worldToVy = (wy) => Math.max(PLINTH_TOP_VY + 2, Math.min(sy - 8, Math.round((wy - originY) / VOXEL_SIZE_BUILDING_M)));

  const grid = createHomelandCraftGrid(sx, sy, sz, VOXEL_SIZE_BUILDING_M, HOMELAND_BUILDING_MATERIAL_KEYS);
  const entrance = spatialLayout.entrance;
  const doorCenterVx = worldToVx(entrance.doorX);
  const doorFrontVz = worldToVz(entrance.doorZ);
  const halfClearVx = Math.max(6, Math.ceil((spec.doorClearWidthM * 0.5) / VOXEL_SIZE_BUILDING_M));
  const doorTopVy = Math.min(sy - 10, PLINTH_TOP_VY + Math.ceil(spec.doorClearHeightM / VOXEL_SIZE_BUILDING_M));

  const doorKeepout = {
    vz: doorFrontVz,
    minVx: doorCenterVx - halfClearVx - 3,
    maxVx: doorCenterVx + halfClearVx + 3,
    maxVy: doorTopVy + 2,
  };

  if (spec.massingTopology === 'courtyard_compound') {
    const cx0 = worldToVx(massing.boundingBox.minX + 0.3);
    const cx1 = worldToVx(massing.boundingBox.maxX - 0.3);
    const cz0 = worldToVz(massing.boundingBox.minZ + 0.3);
    const cz1 = worldToVz(massing.boundingBox.maxZ - 0.3);
    grid.box(cx0, 0, cz0, cx1, PLINTH_TOP_VY - 1, cz1, palette.foundationStone, MAT_MASONRY);
    grid.box(cx0, PLINTH_TOP_VY, cz0, cx1, PLINTH_TOP_VY, cz1, palette.cobblePrimary, MAT_MASONRY);
  }

  const useStonePilasters = spec.zoneKey === 'dwarf_mining' || spec.zoneKey === 'dragon_volcanic';
  const subSpecs = [];

  for (let sIdx = 0; sIdx < massing.subVolumes.length; sIdx += 1) {
    const sub = massing.subVolumes[sIdx];
    const x0 = worldToVx(sub.localMinX);
    const x1 = Math.max(x0 + 14, worldToVx(sub.localMaxX));
    const z0 = worldToVz(sub.localMinZ);
    const z1 = Math.max(z0 + 14, worldToVz(sub.localMaxZ));
    const wallTopVy = Math.max(PLINTH_TOP_VY + 18, worldToVy(sub.wallTopLocalY));
    const baseVy = sub.isJettiedUpper ? Math.max(PLINTH_TOP_VY + 14, worldToVy(sub.baseLocalY)) : PLINTH_TOP_VY;

    const subSpec = {
      sub,
      sIdx,
      x0,
      x1,
      z0,
      z1,
      baseVy,
      y0: sub.isJettiedUpper ? baseVy + 1 : PLINTH_TOP_VY + 1,
      plinthTopVy: PLINTH_TOP_VY,
      wallTopVy,
      roofBaseVy: wallTopVy + 1,
      ridgeAlongZ: sub.ridgeAxis === 'z',
      isJettiedUpper: Boolean(sub.isJettiedUpper),
      hasChimney: sIdx === 0,
      isTurretCupola: sub.volumeId === 'corner_octagonal_turret' && spec.id === 'c6_homeland_demon_slate_cottage',
    };
    subSpecs.push(subSpec);
    stampSubVolumeFoundationAndCore(grid, subSpec, palette);
  }

  for (const subSpec of subSpecs) {
    stampExposedHalfTimberAndCornerPosts(grid, subSpec, palette, useStonePilasters);

    if (subSpec.isJettiedUpper && spec.id === 'c6_homeland_elf_root_teapost') {
      grid.box(subSpec.x0 + 3, subSpec.baseVy + 1, subSpec.z1 + 1, subSpec.x1 - 3, subSpec.baseVy + 1, subSpec.z1 + 1, palette.timberPlank, MAT_TIMBER);
      grid.box(subSpec.x0 + 4, subSpec.baseVy + 2, subSpec.z1 + 1, subSpec.x1 - 4, subSpec.baseVy + 2, subSpec.z1 + 1, palette.flowerPalette[0], MAT_MASONRY);
    }
  }

  stampAllSubVolumePitchedRoofsCSG(grid, subSpecs, spec, palette, ageProfile);
  stampBuildingRecessedWindows(grid, subSpecs, spec, palette, ageProfile, doorKeepout, variantSeed + 23);

  if (subSpecs.length > 0) {
    stampDoorwayPorchAndLoreMicroProps(
      grid,
      spec,
      subSpecs[0],
      doorCenterVx,
      doorFrontVz,
      halfClearVx,
      doorTopVy,
      palette
    );
  }

  if (entrance.innerDoorZ !== null) {
    const innerVz = worldToVz(entrance.innerDoorZ);
    grid.clearBox(doorCenterVx - halfClearVx, PLINTH_TOP_VY + 1, innerVz - 4, doorCenterVx + halfClearVx, doorTopVy, innerVz + 4);
  }

  grid.clearBox(
    doorCenterVx - halfClearVx,
    PLINTH_TOP_VY + 1,
    doorFrontVz - 4,
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 2)
  );

  const prunedFloatingVoxels = sweepUnsupportedFloatingVoxels(grid, true);
  const remainingFloatingVoxels = sweepUnsupportedFloatingVoxels(grid, false);
  const solidVoxelCount = countSolidCraftVoxels(grid);

  const meshData = meshHomelandCraftGridWithAO(grid, {
    lodLevel: ctx.lodLevel ?? 0,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    enforceWallSpanCap: true,
  });

  return wrapVisualHandle(spec, spatialLayout.bounds, grid, VOXEL_SIZE_BUILDING_M, meshData, {
    ageState: ageProfile.ageState,
    prosperityState: ageProfile.prosperityState,
    prunedFloatingVoxels,
    remainingFloatingVoxels,
    solidVoxelCount,
    sharedMaterialKeys: HOMELAND_BUILDING_MATERIAL_KEYS,
  }, ctx);
}

/* ============================================================================
 * 7 Cultural Village Boundary Stele / Territory Marker Prop Sculptors
 * (`voxelSizeMeters = 0.035m`, target `2,450–3,100v`, `1–2` DrawCalls)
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
  const palette = resolveZonePalette(spec.zoneKey, ageProfile);

  const sx = Math.max(44, Math.round(spec.widthM / VOXEL_SIZE_PROP_M));
  const sy = Math.max(72, Math.round(spec.heightM / VOXEL_SIZE_PROP_M));
  const sz = Math.max(44, Math.round(spec.depthM / VOXEL_SIZE_PROP_M));

  const originX = -(sx * VOXEL_SIZE_PROP_M) * 0.5;
  const originY = 0;
  const originZ = -(sz * VOXEL_SIZE_PROP_M) * 0.5;

  const grid = createHomelandCraftGrid(sx, sy, sz, VOXEL_SIZE_PROP_M, HOMELAND_PROP_MATERIAL_KEYS);
  const cx = sx >> 1;
  const cz = sz >> 1;

  grid.box(cx - 15, 0, cz - 15, cx + 15, 3, cz + 15, palette.foundationStone, MAT_MASONRY);
  grid.box(cx - 12, 4, cz - 12, cx + 12, 7, cz + 12, palette.cobblePrimary, MAT_MASONRY);
  grid.box(cx - 9, 8, cz - 9, cx + 9, 10, cz + 9, palette.foundationTrim, MAT_MASONRY);

  grid.box(cx - 12, 8, cz - 12, cx - 10, 10, cz - 10, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx + 10, 8, cz - 12, cx + 12, 10, cz - 10, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx - 12, 8, cz + 10, cx - 10, 10, cz + 12, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx + 10, 8, cz + 10, cx + 12, 10, cz + 12, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx - 14, 4, cz + 9, cx - 12, 5, cz + 13, palette.mossHex, MAT_MASONRY);
  grid.set(cx - 13, 6, cz + 11, palette.flowerPalette[0], MAT_MASONRY);

  const shaftBot = 11;
  const shaftTop = sy - 20;
  grid.box(cx - 7, shaftBot, cz - 5, cx + 7, shaftTop, cz + 5, palette.wallPrimary, MAT_MASONRY);
  grid.box(cx - 7, shaftBot, cz - 5, cx - 6, shaftTop, cz - 4, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx + 6, shaftBot, cz - 5, cx + 7, shaftTop, cz - 4, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx - 7, shaftBot, cz + 4, cx - 6, shaftTop, cz + 5, palette.wallQuoin, MAT_MASONRY);
  grid.box(cx + 6, shaftBot, cz + 4, cx + 7, shaftTop, cz + 5, palette.wallQuoin, MAT_MASONRY);

  const midShaftY = Math.floor((shaftBot + shaftTop) * 0.5);
  grid.box(cx - 8, midShaftY, cz - 6, cx + 8, midShaftY + 1, cz + 6, palette.foundationTrim, MAT_MASONRY);

  const tabY0 = shaftBot + 5;
  const tabY1 = shaftTop - 5;
  grid.clearBox(cx - 4, tabY0, cz + 5, cx + 4, tabY1, cz + 5);
  grid.clearBox(cx - 4, tabY0, cz - 5, cx + 4, tabY1, cz - 5);
  grid.box(cx - 4, tabY0, cz + 4, cx + 4, tabY1, cz + 4, palette.roofDark, MAT_MASONRY);
  grid.box(cx - 4, tabY0, cz - 4, cx + 4, tabY1, cz - 4, palette.roofDark, MAT_MASONRY);

  for (const gy of [tabY0 + 5, tabY1 - 6]) {
    if (gy > tabY0 + 1 && gy < tabY1 - 1) {
      grid.box(cx - 2, gy, cz + 4, cx + 2, gy + 1, cz + 4, palette.metalAccent, MAT_MASONRY);
      grid.box(cx - 2, gy, cz - 4, cx + 2, gy + 1, cz - 4, palette.awningSecondaryHex, MAT_MASONRY);
    }
  }

  grid.box(cx - 8, shaftTop + 1, cz - 6, cx + 8, shaftTop + 2, cz + 6, palette.roofSecondary, MAT_MASONRY);
  grid.box(cx - 9, shaftTop + 3, cz - 7, cx + 9, shaftTop + 4, cz + 7, palette.roofPrimary, MAT_MASONRY);

  if (spec.steleStyle === 'bluestone_milestone') {
    grid.box(cx - 7, shaftTop + 5, cz - 6, cx + 7, shaftTop + 7, cz + 6, palette.roofLight, MAT_MASONRY);
    grid.box(cx - 4, shaftTop + 8, cz - 5, cx + 4, shaftTop + 10, cz + 5, palette.roofPrimary, MAT_MASONRY);
    grid.box(cx - 1, shaftTop + 11, cz - 4, cx + 1, shaftTop + 12, cz + 4, palette.roofRidge, MAT_MASONRY);
    grid.box(cx + 4, 8, cz + 10, cx + 8, 11, cz + 12, palette.barrelWoodHex, MAT_MASONRY);
    grid.box(cx + 5, 12, cz + 11, cx + 7, 13, cz + 11, palette.metalAccent, MAT_MASONRY);
    grid.box(cx - 4, 8, cz + 11, cx + 10, 8, cz + 11, palette.timberPlank, MAT_MASONRY);
    grid.box(cx + 7, shaftTop - 3, cz - 1, cx + 12, shaftTop - 2, cz + 1, palette.ironBracketHex, MAT_MASONRY);
    grid.box(cx + 10, shaftTop - 7, cz - 1, cx + 12, shaftTop - 4, cz + 1, palette.sconceGlowHex, MAT_EMISSIVE);
  } else if (spec.steleStyle === 'anvil_crest_pillar') {
    grid.box(cx - 4, shaftTop + 5, cz - 3, cx + 4, shaftTop + 8, cz + 3, palette.metalPrimary, MAT_MASONRY);
    grid.box(cx - 7, shaftTop + 9, cz - 4, cx + 6, shaftTop + 12, cz + 4, palette.ironBracketHex, MAT_MASONRY);
    grid.box(cx + 7, shaftTop + 10, cz - 2, cx + 11, shaftTop + 11, cz + 2, palette.ironBracketHex, MAT_MASONRY);
    grid.box(cx - 3, midShaftY - 6, cz + 5, cx + 3, midShaftY - 4, cz + 5, palette.metalAccent, MAT_MASONRY);
    grid.box(cx + 7, shaftTop - 2, cz - 1, cx + 13, shaftTop - 1, cz + 1, palette.metalAccent, MAT_MASONRY);
    grid.box(cx + 11, shaftTop - 7, cz - 1, cx + 13, shaftTop - 3, cz + 1, palette.sconceGlowHex, MAT_EMISSIVE);
    grid.box(cx - 8, shaftBot + 5, cz - 2, cx - 8, shaftTop - 5, cz + 2, palette.wallSecondary, MAT_MASONRY);
  } else if (spec.steleStyle === 'moss_lantern_waystone') {
    grid.box(cx - 6, shaftTop + 5, cz - 5, cx + 6, shaftTop + 8, cz + 5, palette.mossHex, MAT_MASONRY);
    grid.box(cx - 3, shaftTop + 9, cz - 3, cx + 3, shaftTop + 12, cz + 3, palette.ivyLightHex, MAT_MASONRY);
    grid.clearBox(cx - 3, midShaftY - 6, cz + 2, cx + 3, midShaftY - 1, cz + 5);
    grid.box(cx - 2, midShaftY - 5, cz + 2, cx + 2, midShaftY - 2, cz + 4, palette.eerieGlow, MAT_EMISSIVE);
    grid.box(cx - 14, 8, cz + 6, cx - 10, 12, cz + 10, palette.mossHex, MAT_MASONRY);
    grid.box(cx + 10, 8, cz + 7, cx + 14, 12, cz + 11, palette.ivyLightHex, MAT_MASONRY);
  } else if (spec.steleStyle === 'ox_horn_timber_post') {
    grid.box(cx - 10, shaftTop + 5, cz - 2, cx + 10, shaftTop + 7, cz + 2, palette.awningPrimaryHex, MAT_MASONRY);
    grid.box(cx - 14, shaftTop + 7, cz - 2, cx - 10, shaftTop + 11, cz + 2, palette.awningPrimaryHex, MAT_MASONRY);
    grid.box(cx + 10, shaftTop + 7, cz - 2, cx + 14, shaftTop + 11, cz + 2, palette.awningPrimaryHex, MAT_MASONRY);
    grid.box(cx - 15, shaftTop + 11, cz - 1, cx - 13, shaftTop + 14, cz + 1, palette.boneIvoryHex, MAT_MASONRY);
    grid.box(cx + 13, shaftTop + 11, cz - 1, cx + 15, shaftTop + 14, cz + 1, palette.boneIvoryHex, MAT_MASONRY);
    grid.box(cx - 2, shaftTop + 8, cz - 1, cx + 2, shaftTop + 11, cz + 2, palette.sconceGlowHex, MAT_EMISSIVE);
  } else if (spec.steleStyle === 'basalt_ember_column') {
    for (const vy of [shaftBot + 8, shaftBot + 22]) {
      if (vy + 3 < shaftTop) {
        grid.box(cx - 8, vy, cz - 3, cx - 8, vy + 3, cz + 3, palette.roofRidge, MAT_MASONRY);
        grid.box(cx + 8, vy, cz - 3, cx + 8, vy + 3, cz + 3, palette.roofRidge, MAT_MASONRY);
      }
    }
    grid.box(cx - 7, shaftTop + 5, cz - 6, cx + 7, shaftTop + 9, cz + 6, palette.ironBracketHex, MAT_MASONRY);
    grid.box(cx - 4, shaftTop + 10, cz - 3, cx + 4, shaftTop + 13, cz + 3, palette.emberGlow, MAT_EMISSIVE);
  } else if (spec.steleStyle === 'twin_horn_slate_stele') {
    grid.box(cx - 9, shaftTop + 5, cz - 3, cx - 4, shaftTop + 9, cz + 3, palette.roofPrimary, MAT_MASONRY);
    grid.box(cx - 11, shaftTop + 9, cz - 2, cx - 7, shaftTop + 14, cz + 2, palette.roofLight, MAT_MASONRY);
    grid.box(cx + 4, shaftTop + 5, cz - 3, cx + 9, shaftTop + 9, cz + 3, palette.roofPrimary, MAT_MASONRY);
    grid.box(cx + 7, shaftTop + 9, cz - 2, cx + 11, shaftTop + 14, cz + 2, palette.roofLight, MAT_MASONRY);
    grid.box(cx - 3, midShaftY - 6, cz + 5, cx + 3, midShaftY - 2, cz + 5, palette.metalAccent, MAT_MASONRY);
    grid.box(cx - 2, shaftTop + 5, cz - 1, cx + 2, shaftTop + 9, cz + 2, palette.sconceGlowHex, MAT_EMISSIVE);
  } else {
    grid.box(cx - 1, tabY0 + 3, cz + 5, cx + 1, tabY1 - 4, cz + 6, palette.metalAccent, MAT_MASONRY);
    grid.box(cx - 4, tabY1 - 6, cz + 5, cx + 4, tabY1 - 5, cz + 6, palette.metalAccent, MAT_MASONRY);
    grid.box(cx - 5, tabY0 + 3, cz + 5, cx + 5, tabY0 + 5, cz + 6, palette.verdigrisHex, MAT_MASONRY);
    grid.box(cx - 5, shaftTop + 5, cz - 5, cx + 5, shaftTop + 6, cz + 5, palette.ironBracketHex, MAT_MASONRY);
    grid.box(cx - 3, shaftTop + 7, cz - 3, cx + 3, shaftTop + 12, cz + 3, palette.sconceGlowHex, MAT_EMISSIVE);
  }

  const prunedFloatingVoxels = sweepUnsupportedFloatingVoxels(grid, true);
  const remainingFloatingVoxels = sweepUnsupportedFloatingVoxels(grid, false);
  const solidVoxelCount = countSolidCraftVoxels(grid);

  const meshData = meshHomelandCraftGridWithAO(grid, {
    lodLevel: ctx.lodLevel ?? 0,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    enforceWallSpanCap: false,
  });

  return wrapVisualHandle(spec, spatialLayout.bounds, grid, VOXEL_SIZE_PROP_M, meshData, {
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
 * (Single-Path `object3D.mesh.subMeshes` — Zero Double-Buffer Mounting!)
 * ========================================================================== */

let _homelandVisualSeq = 0;

function wrapVisualHandle(spec, bounds, grid, voxelSizeMeters, meshData, stats, ctx) {
  let disposed = false;
  let scopedResourceHandle = null;

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    domain: PACK_DOMAIN,
    polityId: spec.polityId,
    ageState: stats.ageState,
    prosperityState: stats.prosperityState,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    measuredBounds: meshData.measuredBounds,
    stats: meshData.stats,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: meshData.stats,
    },
    voxelStats: {
      gridDimensions: { sx: grid.dimX, sy: grid.dimY, sz: grid.dimZ },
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
    craftTier: 'v2_sculpted',
    stats: meshData.stats,
    bounds: meshData.measuredBounds,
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
    list.push(upgradeHomelandPart2Entry(upgradeHomelandPart1Entry(createHomelandEntry(HOMELAND_SPAWN_SPECS[i], i))));
  }
  return Object.freeze(list);
}

const HOMELAND_ENTRIES = buildAllHomelandEntries();

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c6_homeland_demon_ravine_watchpost: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([180, 172, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4063, y: 0.0, z: -3.375 }), max: Object.freeze({ x: 4.4063, y: 10.5625, z: 3.375 }) }), kineticParts: [{"node": "watchpost_alarm_bell", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "watchpost_signal_arm", "mode": "hinge", "axis": [0, 0, 1]}], furnishingMeta: {"id": "c6_homeland_demon_ravine_watchpost", "name": "裂谷魔裔哨所", "nameEn": "Demonfolk Ravine Watchpost", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_watchpost_main_portal", "actionId": "enter_demon_ravine_watchpost", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.375}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4}, "yawRad": 3.141592653589793}}, {"id": "socket_alarm_bell_pull", "actionId": "ring_watchpost_alarm_bell", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 3.375, "z": 0.5}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 3.375, "z": 1.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 3.375, "z": 1.125}, "yawRad": 3.141592653589793}}, {"id": "socket_signal_arm_lever", "actionId": "operate_watchpost_signal_arm", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 3.375, "y": 3.375, "z": 0}, "yawRad": -1.5707963267948966}, "approachLocal": {"position": {"x": 2.75, "y": 3.375, "z": 0}, "yawRad": -1.5707963267948966}, "exitLocal": {"position": {"x": 2.75, "y": 3.375, "z": 0}, "yawRad": -1.5707963267948966}}, {"id": "socket_garrison_edict_plaque", "actionId": "read_ravine_watchpost_edict", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.375, "y": 0, "z": 3.375}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.375, "y": 0, "z": 4}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.375, "y": 0, "z": 4}, "yawRad": 3.141592653589793}}]} }),
  c6_homeland_dragon_basalt_dwelling: Object.freeze({ mod: _p2Mod1, vs: 0.1, span: Object.freeze([128, 108, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1, y: 0.0, z: -4.05 }), max: Object.freeze({ x: 5.1, y: 10.8, z: 4.05 }) }), kineticParts: [{"node": "basalt_dwelling_flue_damper", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "basalt_dwelling_porch_chime", "mode": "rotate", "axis": [0, 0, 1]}] }),
  c6_homeland_harbor_hawser_waystation: Object.freeze({ mod: _p2Mod2, vs: 0.0625, span: Object.freeze([176, 160, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4688, y: 0.0, z: -4.4063 }), max: Object.freeze({ x: 4.4688, y: 10.0, z: 4.4063 }) }), kineticParts: [{"node": "waystation_hawser_capstan", "mode": "spin", "axis": [0, 1, 0]}, {"node": "waystation_harbor_vane", "mode": "pendulum", "axis": [0, 1, 0]}, {"node": "waystation_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c6_homeland_demon_slate_cottage: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([152, 128, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.04, y: 0.0, z: -4.04 }), max: Object.freeze({ x: 5.04, y: 9.84, z: 4.04 }) }), kineticParts: [{"id": "demon_cottage_iron_door", "node": "demon_cottage_iron_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 3.04], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.7}, {"id": "demon_cottage_cage_lantern", "node": "demon_cottage_cage_lantern", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.08, 3.44, 3.68], "amplitudeRad": 0.14, "speedRadPerSec": 1.5}, {"id": "demon_cottage_spire_vane", "node": "demon_cottage_spire_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0.08, 9.04, -0.24], "speedRadPerSec": 0.42}], furnishingMeta: {"category": "homeland_demon_slate_cottage", "stories": 2, "floors": 2, "storageProfile": {"kind": "demon_cottage_wardrobe_and_shelf", "slots": 16}, "interactionSockets": [{"id": "sock_south_pointed_portal", "kind": "portal", "position": {"x": 0.08, "y": 0.16, "z": 3.2}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.56}}, "facingDeg": 180}, {"id": "sock_caged_porch_lantern", "kind": "control", "position": {"x": 0.08, "y": 0.16, "z": 3.76}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.24}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.76}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.24}}, "facingDeg": 180}, {"id": "sock_hearth_alchemy_table", "kind": "station", "position": {"x": -1.12, "y": 0.16, "z": -0.48}, "approachLocal": {"position": {"x": -0.32, "y": 0.16, "z": 0}}, "contactLocal": {"position": {"x": -1.12, "y": 0.16, "z": -0.48}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 0.32}}, "facingDeg": 270}, {"id": "sock_ground_bookshelf", "kind": "storage", "position": {"x": -3.36, "y": 0.16, "z": 1.12}, "approachLocal": {"position": {"x": -2.56, "y": 0.16, "z": 1.12}}, "contactLocal": {"position": {"x": -3.36, "y": 0.16, "z": 1.12}}, "exitLocal": {"position": {"x": -2.4, "y": 0.16, "z": 1.12}}, "facingDeg": 270}, {"id": "sock_attic_wardrobe", "kind": "storage", "position": {"x": -3.2, "y": 3.28, "z": -0.32}, "approachLocal": {"position": {"x": -2.4, "y": 3.28, "z": -0.32}}, "contactLocal": {"position": {"x": -3.2, "y": 3.28, "z": -0.32}}, "exitLocal": {"position": {"x": -2.24, "y": 3.28, "z": 0}}, "facingDeg": 270}]} }),
  c6_homeland_elf_bough_cottage: Object.freeze({ mod: _p3s2Mod1, vs: 0.0625, span: Object.freeze([129, 171, 129]), bounds: Object.freeze({ min: Object.freeze({ x: -4.0313, y: -0.875, z: -4.0313 }), max: Object.freeze({ x: 4.0313, y: 9.8125, z: 4.0313 }) }), kineticParts: [], furnishingMeta: {"style": "elven_living_bough_woodland_cottage", "interactionSockets": [{"id": "door_south_bough_arch", "kind": "door", "label": "精灵林屋尖拱正门", "approachLocal": {"position": {"x": 0, "y": 0.2, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.2, "z": 2.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0.2, "z": 2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "seat_tea_parlor", "kind": "seat", "label": "一层白桦花茶雅座", "approachLocal": {"position": {"x": -0.5, "y": 0.2, "z": 0.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.5, "y": 0.6, "z": -0.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.5, "y": 0.2, "z": 0.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "light_firefly_hearth", "kind": "light", "label": "萤火叶灯与暖茶火盆", "approachLocal": {"position": {"x": -2.6, "y": 0.2, "z": -0.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.3, "y": 0.8, "z": -0.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2.4, "y": 0.2, "z": -0.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "text_canopy_study_desk", "kind": "text", "label": "二层观林书案与林语卷轴", "approachLocal": {"position": {"x": -2.1, "y": 3.4, "z": 0.5}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2.9, "y": 4.3, "z": 0.5}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.9, "y": 3.4, "z": 0.5}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "rest_canopy_bed", "kind": "rest", "label": "二层翠幔白桦寝床", "approachLocal": {"position": {"x": -1.5, "y": 3.4, "z": -2.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2.5, "y": 4, "z": -2.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.3, "y": 3.4, "z": -2.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "clue_vine_balcony_view", "kind": "clue", "label": "二层藤蔓观林露台", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 3.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 0, "y": 4.3, "z": 3.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}], "props": ["living_tree_corner_trunks", "silver_stone_floral_plinth", "birch_woodland_tea_table", "elven_tea_brazier_hearth", "canopy_silk_birch_bed", "forest_view_scroll_desk", "vine_balcony_blossom_boxes", "firefly_leaf_lanterns"]} }),
  c6_homeland_human_birch_farmhouse: Object.freeze({ mod: _p3s2Mod2, vs: 0.1, span: Object.freeze([148, 104, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.75 }), max: Object.freeze({ x: 6.25, y: 10.1, z: 4.75 }) }), kineticParts: [{"node": "birch_porch_lantern", "kind": "birch_porch_lantern", "mode": "rotate", "axis": [1, 0, 0], "pivot": [-1.3, 3, 4.3], "amplitude": 0.16, "periodSec": 4.4, "phase": 0.2}, {"node": "farmhouse_rooster_vane", "kind": "farmhouse_rooster_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [-5.4, 9.4, -0.4], "amplitude": 0.72, "periodSec": 7.6, "phase": 1}], furnishingMeta: {"buildingRole": "homeland_spawn_dwelling", "storageProfile": {"kind": "homeland_farmhouse_chest", "slots": 16}, "interactionSockets": [{"id": "socket_farmhouse_south_portal", "role": "entrance", "approachLocal": {"position": {"x": -1.3, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": -1.3, "y": 0, "z": 3.6}}, "exitLocal": {"position": {"x": -1.3, "y": 0, "z": 2.6}}}, {"id": "socket_homestead_hearth_station", "role": "station", "approachLocal": {"position": {"x": -3.8, "y": 0, "z": -0.5}}, "contactLocal": {"position": {"x": -4.5, "y": 0, "z": -0.5}}, "exitLocal": {"position": {"x": -3.4, "y": 0, "z": -0.5}}}, {"id": "socket_farmhouse_pantry_counter", "role": "counter", "approachLocal": {"position": {"x": -3, "y": 0, "z": -2.2}}, "contactLocal": {"position": {"x": -3, "y": 0, "z": -2.8}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": -1.8}}}, {"id": "socket_birch_loft_chest_storage", "role": "storage", "approachLocal": {"position": {"x": -1.2, "y": 3.2, "z": -2.2}}, "contactLocal": {"position": {"x": -1.2, "y": 3.2, "z": -2.8}}, "exitLocal": {"position": {"x": -1.2, "y": 3.2, "z": -1.8}}}, {"id": "socket_birch_porch_lantern", "role": "control", "part": "birch_porch_lantern", "approachLocal": {"position": {"x": -1.3, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": -1.3, "y": 0, "z": 4.3}}, "exitLocal": {"position": {"x": -1.3, "y": 0, "z": 4.8}}}, {"id": "socket_farmhouse_rooster_vane", "role": "control", "part": "farmhouse_rooster_vane", "approachLocal": {"position": {"x": -5.4, "y": 3.2, "z": 0}}, "contactLocal": {"position": {"x": -5.4, "y": 3.2, "z": -0.4}}, "exitLocal": {"position": {"x": -5, "y": 3.2, "z": 0}}}]} }),
  c6_homeland_demon_crystal_sundry_stall: Object.freeze({ mod: _p45Mod0, vs: 0.08, span: Object.freeze([120, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.32, y: 0.0, z: -3.68 }), max: Object.freeze({ x: 4.32, y: 6.8, z: 3.68 }) }) }),
  c6_homeland_dragon_magma_forge_shed: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([148, 144, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -4.96, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 4.96, y: 10.48, z: 4.16 }) }) }),
  c6_homeland_dragon_obsidian_ware_stall: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([128, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 4.8, y: 6.64, z: 3.84 }) }) }),
  c6_homeland_dwarf_copperfurnace_smithy: Object.freeze({ mod: _p45Mod3, vs: 0.0625, span: Object.freeze([196, 168, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9688, y: -0.875, z: -4.4375 }), max: Object.freeze({ x: 4.9688, y: 9, z: 4.4375 }) }) }),
  c6_homeland_dwarf_greystone_house: Object.freeze({ mod: _p45Mod4, vs: 0.0625, span: Object.freeze([175, 182, 138]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4688, y: -0.875, z: -4.3125 }), max: Object.freeze({ x: 5.4688, y: 10.5, z: 4.3125 }) }) }),
  c6_homeland_dwarf_ore_market_stall: Object.freeze({ mod: _p45Mod5, vs: 0.0625, span: Object.freeze([180, 136, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -4.6563, y: -0.875, z: -3.875 }), max: Object.freeze({ x: 4.6563, y: 7.4375, z: 3.875 }) }) }),
  c6_homeland_elf_root_teapost: Object.freeze({ mod: _p45Mod6, vs: 0.0625, span: Object.freeze([199, 138, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -6.2188, y: -0.875, z: -4.5 }), max: Object.freeze({ x: 6.2188, y: 7.75, z: 4.5 }) }), kineticParts: [{"id":"left_flower_lantern","node":"left_flower_lantern","mode":"oscillate","axis":[0,0,1],"pivot":[-1.2813,3.4375,3.6875],"amplitude":0.16,"speed":1.4},{"id":"right_flower_lantern","node":"right_flower_lantern","mode":"oscillate","axis":[0,0,1],"pivot":[1.2188,3.4375,3.6875],"amplitude":0.16,"speed":1.5},{"id":"tea_hall_door_leaf","node":"tea_hall_door_leaf","mode":"actuator","travel":"rotate","axis":[0,1,0],"pivot":[-0.8438,0,2.25],"amplitude":1.45,"speed":1.3},{"id":"wisteria_wind_chime","node":"wisteria_wind_chime","mode":"wind","axis":[0,1,0],"pivot":[3.8438,3.4375,3.6875],"amplitude":0.45,"speed":0.9}] }),
  c6_homeland_elf_vine_herb_stall: Object.freeze({ mod: _p45Mod7, vs: 0.0625, span: Object.freeze([163, 141, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0938, y: -0.875, z: -3.4688 }), max: Object.freeze({ x: 5.0938, y: 7.9375, z: 3.4688 }) }), kineticParts: [{"id":"herb_mortar_sign","node":"herb_mortar_sign","label":"白桦药叶悬招","mode":"wind","axis":[0,0,1],"amplitude":0.16,"speed":1.4,"phase":0,"pivot":[-4.9063,2.625,2.4688]},{"id":"herb_drying_bundle_rack","node":"herb_drying_bundle_rack","label":"悬吊晒干薄荷草束环","mode":"oscillate","axis":[0,1,0],"amplitude":0.28,"speed":1.05,"phase":0.6,"pivot":[-2.2813,3.375,0.9688]},{"id":"herb_canopy_wind_chime","node":"herb_canopy_wind_chime","label":"银铜叶纹檐下风铃","mode":"oscillate","axis":[1,0,0],"amplitude":0.22,"speed":1.9,"phase":1.1,"pivot":[3.8438,3.375,2.5938]}] }),
  c6_homeland_harbor_canvas_seafood_stall: Object.freeze({ mod: _p45Mod8, vs: 0.1, span: Object.freeze([112, 72, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -4.6, y: 0.0, z: -3.7 }), max: Object.freeze({ x: 4.6, y: 5.8, z: 3.7 }) }) }),
  c6_homeland_harbor_shipwood_cot: Object.freeze({ mod: _p45Mod9, vs: 0.08, span: Object.freeze([152, 116, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -4.68 }), max: Object.freeze({ x: 5.64, y: 8.32, z: 4.68 }) }) }),
  c6_homeland_human_postroad_stable: Object.freeze({ mod: _p45Mod10, vs: 0.0625, span: Object.freeze([147, 115, 123]), bounds: Object.freeze({ min: Object.freeze({ x: -4.5938, y: -0.875, z: -3.8438 }), max: Object.freeze({ x: 4.5938, y: 6.3125, z: 3.8438 }) }), kineticParts: [{"id":"stable_hay_hoist_hook","node":"stable_hay_hoist_hook","label":"草楼铁滑轮吊钩","mode":"oscillate","axis":[1,0,0],"amplitude":0.2,"speed":1.3,"phase":0,"pivot":[0,5.1875,3.4688]},{"id":"stable_horseshoe_sign","node":"stable_horseshoe_sign","label":"铁艺马蹄铁驿牌","mode":"oscillate","axis":[0,0,1],"amplitude":0.16,"speed":1.55,"phase":0.5,"pivot":[4.0313,2.4375,2.875]},{"id":"stable_ridge_weathercock","node":"stable_ridge_weathercock","label":"屋脊青铜风向标","mode":"rotate","axis":[0,1,0],"speed":0.45,"pivot":[1.625,6.1875,-0.2813]}], furnishingMeta: _p45Mod10.furnishingMeta }),
  c6_homeland_human_wheat_market_pavilion: Object.freeze({ mod: _p45Mod11, vs: 0.08, span: Object.freeze([120, 92, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.32, y: 0.0, z: -3.68 }), max: Object.freeze({ x: 4.32, y: 6.56, z: 3.68 }) }) }),
  c6_homeland_orc_hide_yurt_lodge: Object.freeze({ mod: _p45Mod12, vs: 0.08, span: Object.freeze([148, 128, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 4.8, y: 9.2, z: 4.8 }) }) }),
  c6_homeland_orc_pelt_bazaar_stall: Object.freeze({ mod: _p45Mod13, vs: 0.0625, span: Object.freeze([160, 128, 125]), bounds: Object.freeze({ min: Object.freeze({ x: -5, y: 0, z: -3.9063 }), max: Object.freeze({ x: 5, y: 8, z: 3.9063 }) }), kineticParts: [{"id":"pelt_stall_storage_door","node":"pelt_stall_storage_door","mode":"actuator","travel":"rotate","axis":[0,1,0],"pivot":[-0.8125,0.9375,-0.0625],"amplitude":1.45,"speed":2},{"id":"pelt_stall_horn_sign","node":"pelt_stall_horn_sign","mode":"oscillate","axis":[1,0,0],"pivot":[0.0313,4.5625,3.2188],"amplitude":0.14,"speed":1.5,"phase":0.3},{"id":"pelt_stall_totem_lantern","node":"pelt_stall_totem_lantern","mode":"oscillate","axis":[0,0,1],"pivot":[0.0313,4.5,1.1563],"amplitude":0.15,"speed":1.35,"phase":1.2}], furnishingMeta: _p45Mod13.furnishingMeta }),
  c6_homeland_orc_rib_butcher_shed: Object.freeze({ mod: _p45Mod14, vs: 0.1, span: Object.freeze([112, 76, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.2, y: 7.3, z: 4.4 }) }) }),
  c6_homeland_demon_twinhorn_stele: Object.freeze({ mod: _p6bMod0, vs: 0.0075, span: Object.freeze([90, 154, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2662, y: 0, z: -0.1837 }), max: Object.freeze({ x: 0.2662, y: 1.155, z: 0.1837 }) }) }),
  c6_homeland_dragon_scale_pillar: Object.freeze({ mod: _p6bMod1, vs: 0.0075, span: Object.freeze([80, 152, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2062, y: 0, z: -0.2063 }), max: Object.freeze({ x: 0.2063, y: 1.1175, z: 0.2062 }) }) }),
  c6_homeland_dwarf_anvil_marker: Object.freeze({ mod: _p6bMod2, vs: 0.0075, span: Object.freeze([86, 134, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.255, y: 0, z: -0.1987 }), max: Object.freeze({ x: 0.255, y: 0.9675, z: 0.1987 }) }) }),
  c6_homeland_harbor_bronze_anchor_stele: Object.freeze({ mod: _p6bMod3, vs: 0.024, span: Object.freeze([76, 116, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.708, y: 0, z: -0.708 }), max: Object.freeze({ x: 0.708, y: 2.76, z: 0.708 }) }) }),
  c6_homeland_human_bluestone_stele: Object.freeze({ mod: _p6bMod4, vs: 0.016, span: Object.freeze([88, 146, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.568, y: 0, z: -0.424 }), max: Object.freeze({ x: 0.568, y: 2.304, z: 0.424 }) }) }),
  c6_homeland_orc_horn_totem_post: Object.freeze({ mod: _p6bMod5, vs: 0.0075, span: Object.freeze([96, 156, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3337, y: 0, z: -0.1988 }), max: Object.freeze({ x: 0.3338, y: 1.155, z: 0.1987 }) }) }),
  c6_homeland_elf_moss_waystone: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([45, 93, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0, z: -0.45 }), max: Object.freeze({ x: 0.45, y: 1.86, z: 0.45 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
