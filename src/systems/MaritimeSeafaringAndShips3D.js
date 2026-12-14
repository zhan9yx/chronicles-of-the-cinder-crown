/**
 * src/systems/MaritimeSeafaringAndShips3D.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V19 Seafaring, Four 3D Micro-Voxel Vessels,
 * Coastal Harbor Dockmaster Operations, Wind-Sail Polar Fluid & Wave Physics,
 * and Eight Offshore Islands & Pelagic Expedition System.
 *
 * Architectural & Visual Invariants:
 *   - 100% pure stepped micro-voxel BufferGeometry built via MicroVoxelVolume + buildGreedyVoxelGeometry.
 *   - ZERO smooth curved Three.js primitive geometries; all meshes are stepped micro-voxel BufferGeometry.
 *   - ZERO Unicode emojis and ZERO spaced middle-dots anywhere in this file.
 *   - Right-handed Three.js 3D space: +Y is UP, local +Z is vessel Bow (forward), local -Z is Stern,
 *     local +X is Port/Starboard lateral axis (with group.rotation.y = headingYaw, forward = (sin(yaw), 0, cos(yaw))).
 *   - Strict physical place-bound interaction: players must walk in person to one of the 6 coastal
 *     Harbor Dockmasters (<= 7.5m) to rent, purchase, repair, provision, or settle sea-trade cargo,
 *     and stand beside the moored vessel gunwale (<= 6.5m) to press [F] Board & Cast Off.
 */

import * as THREE from 'three';
import { resolveTerm } from '../i18n/index.js';

const LEX_LONGBAY_COAST = resolveTerm('region.longbay_coast');
const LEX_FOUR_REALMS = resolveTerm('region.four_realms');
const LEX_UNDERLANDS = resolveTerm('region.underlands');
const LEX_DAWNCREST = resolveTerm('city.dawncrest');
const LEX_WHITEBIRCH = resolveTerm('city.whitebirch');
const LEX_CLIFFERRY = resolveTerm('city.clifferry');
const LEX_CLIFFERRY_FOLK = resolveTerm('race.clifferry_folk');
const LEX_DEEPWELL = resolveTerm('landmark.deepwell');
const LEX_GLASSBACK = resolveTerm('creature.glassback');
const LEX_MOSSBACK_BEAR = resolveTerm('creature.mossback_bear');
const LEX_FRAN = resolveTerm('npc.fran_maret');
const LEX_RUDA = resolveTerm('npc.ruda_pell');
const LEX_OREN = resolveTerm('npc.oren_hale');
const LEX_UNDERLAND_COOKING = resolveTerm('system.underland_cooking');
const LEX_VEINSILVER = resolveTerm('material.veinsilver');

import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  SEA_LEVEL_Y,
  WORLD_HALF_M,
  SeededRNG,
} from '../world/MacroWorldGraph.js';
import * as BaseRegistry from '../registry/PolymorphicBaseClasses.js';
import {
  SEA_SHANTY_DECK_INSTRUMENT_IDS_5,
  SEA_SHANTY_SONG_IDS_8,
  SEA_SHANTY_NAUTICAL_PROFILES_8,
  LUTHIER_PELAGIC_TONEWOOD_CATALOG,
  evaluateBardicSeaShantyDeckResonance,
} from './BardicMusicAndInstruments3D.js';
import {
  HullCollisionSolver,
  createHullProfile,
  createHarborPierColliderAndDockSocket,
  solveDockingTransform,
  composeRigidMatrix4,
  multiplyMatrix4,
  transformPointByMatrix4,
  eulerYXZToQuat,
  computeHelmHandTargetsLocal,
  computeWorldDeckSurfaceSpans,
  queryVesselDeckSupport,
  MIN_UNDER_KEEL_CLEARANCE_M,
} from '../physics/HullCollision.js';
import {
  PelagicEightIslandsRegistry,
  PELAGIC_EIGHT_ISLANDS_BY_ID,
  CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP,
  resolvePelagicIslandId,
} from '../extensions/exploration/PelagicEightIslandsRegistry.js';

export {
  PelagicEightIslandsRegistry,
  PELAGIC_EIGHT_ISLANDS_BY_ID,
  CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP,
  resolvePelagicIslandId,
};

export {
  HullCollisionSolver,
  createHullProfile,
  createHarborPierColliderAndDockSocket,
  solveDockingTransform,
  queryVesselDeckSupport,
  MIN_UNDER_KEEL_CLEARANCE_M,
};

export {
  SEA_SHANTY_DECK_INSTRUMENT_IDS_5,
  SEA_SHANTY_SONG_IDS_8,
  SEA_SHANTY_NAUTICAL_PROFILES_8,
  LUTHIER_PELAGIC_TONEWOOD_CATALOG,
};

/* ============================================================================
 * 1. Polymorphic Base Fallback & Core Maritime Constants
 * ========================================================================== */

const FallbackPolymorphicEntity =
  BaseRegistry.PolymorphicEntityBase ||
  class FallbackPolymorphicEntity {
    constructor(config = {}) {
      this.id = String(config.id || 'maritime_entity');
      this.name = String(config.name || config.nameZh || this.id);
      this.nameEn = String(config.nameEn || '');
      this.tags = Array.isArray(config.tags) ? [...config.tags] : [];
      this.icon = String(config.icon || 'icon_anchor');
      this.lore = String(config.lore || config.description || '');
    }

    hasTag(tag) {
      return this.tags.includes(tag);
    }
  };

const RegistryVesselBase = BaseRegistry.SeafaringVesselArchetypeBase || FallbackPolymorphicEntity;

const RIG_MAP = {
  skiff: "oar_skiff",
  cutter: "single_mast_lateen",
  caravel: "twin_mast_square_brig",
  steam_paddle_barge: "paddlewheel_steam_craft",
};

export class SeafaringVesselArchetypeBase extends RegistryVesselBase {
  constructor(config = {}) {
    const ds = config.deckStations || {};
    const stationAnchors = [];
    if (ds.helmsmanPos) {
      stationAnchors.push({ stationId: "helm_stern", role: "helm", labelZh: "掌舵位", localOffset: ds.helmsmanPos });
    }
    if (Array.isArray(ds.companionPositions)) {
      ds.companionPositions.forEach((cp, idx) => {
        stationAnchors.push({ stationId: "companion_" + (idx + 1), role: "crew_deck", labelZh: "同伴站位", localOffset: cp });
      });
    }
    if (ds.bowPetLookoutPos) {
      stationAnchors.push({ stationId: "prow_pet_perch", role: "pet_station", labelZh: "船头宠物眺望位", localOffset: ds.bowPetLookoutPos });
    }
    super({
      ...config,
      propulsionRigType: config.propulsionRigType || RIG_MAP[config.vesselClass] || "single_mast_lateen",
      beamWidthM: config.hullBeamM ?? config.beamWidthM ?? 2.2,
      baseCruiseSpeedMps: config.baseSpeedMps ?? config.baseCruiseSpeedMps ?? 5.5,
      maxHullDurability: config.maxHullHp ?? config.maxHullDurability ?? 120,
      logisticsSpec: {
        cargoCapacityKg: config.cargoCapacityKg ?? 160,
        cargoHoldSlots: config.cargoCrateSlots ?? 4,
        freshWaterCapacityLiters: (config.maxFreshWaterRations ?? 16) * 5,
        rationCapacityUnits: config.maxFreshWaterRations ?? 16,
      },
      deckStationAnchors: stationAnchors.length > 0 ? stationAnchors : undefined,
    });
      this.vesselClass = String(config.vesselClass || 'skiff');
      this.voxelSize = Number(config.voxelSize ?? 0.12);
      this.hullLengthM = Number(config.hullLengthM ?? 6.0);
      this.hullBeamM = Number(config.hullBeamM ?? 2.2);
      this.draftDepthM = Number(config.draftDepthM ?? 0.5);
      this.minSafeWaterDepthM = Number(config.minSafeWaterDepthM ?? 0.6);
      this.canRent = Boolean(config.canRent);
      this.rentalPriceGold = config.rentalPriceGold !== null && config.rentalPriceGold !== undefined
        ? Number(config.rentalPriceGold)
        : null;
      this.purchasePriceGold = Number(config.purchasePriceGold ?? 140);
      this.repairCostPer10HpGold = Number(config.repairCostPer10HpGold ?? 4);
      this.maxHullHp = Number(config.maxHullHp ?? 120);
      this.cargoCapacityKg = Number(config.cargoCapacityKg ?? 160);
      this.fishHoldCapacityKg = Number(config.fishHoldCapacityKg ?? 60);
      this.cargoCrateSlots = Number(config.cargoCrateSlots ?? 2);
      this.maxFreshWaterRations = Number(config.maxFreshWaterRations ?? 16);
      this.baseSpeedMps = Number(config.baseSpeedMps ?? 5.5);
      this.turnRateRadPerSec = Number(config.turnRateRadPerSec ?? 1.2);
      this.stormWaveResistance = Number(config.stormWaveResistance ?? 0.45);
      this.pirateDeterrenceScore = Number(config.pirateDeterrenceScore ?? 15);
      this.ignoresDoldrumsAndHeadwind = Boolean(config.ignoresDoldrumsAndHeadwind);
      this.propulsionMode = String(config.propulsionMode || 'sail_and_oar');
      this.deckStations = config.deckStations || {};
    }

  buildVessel3D(_options = {}) {
    throw new Error(`[SeafaringVesselArchetypeBase] Subclass ${this.id} must implement buildVessel3D()`);
  }
}

export const MARITIME_INTERACTION_RANGES_M = Object.freeze({
  DOCKMASTER_TALK_MAX_M: 7.5,
  SHIP_GUNWALE_BOARD_MAX_M: 6.5,
  SLIPWAY_HULL_REPAIR_MAX_M: 5.0,
  ISLAND_ANCHORAGE_BUFFER_M: 26.0,
  ISLAND_DISEMBARK_MAX_M: 34.0,
  SALVAGE_REACHING_MAX_M: 28.0,
});

export const SHIPWRIGHT_HULL_REPAIR_RECIPE_V19 = Object.freeze({
  hpRestoredPerBatch: 55,
  bronzeNailsPerBatch: 2,
  ashTimberLogsPerBatch: 1,
  waterproofPitchPerBatch: 1,
  bronzeNailAcceptedIds: Object.freeze([
    'hardware_bronze_ship_nails',
    'hardware_bronze_ship_rivets',
  ]),
  ashTimberAcceptedIds: Object.freeze([
    'white_ash_shipwright_timber_log',
    'seasoned_oak_plank_bundle',
    'ash_ship_timber_log',
  ]),
  waterproofPitchAcceptedIds: Object.freeze([
    'waterproof_pine_resin_pitch',
    'hemp_cordage_and_pitch_cask',
    'shipwright_pitch_caulking_kit',
    'harbor_emerald_resin_caulk_crate',
  ]),
  bronzeFastenedStormResistBonus: 0.06,
  masterShipwrightLaborGoldPer10Hp: 5,
});

export const SAIL_TRIM_POLAR_MULTIPLIERS = Object.freeze({
  BEAM_REACH_PEAK: 1.45,       // 侧风横切最高升力效率 1.45x
  RUNNING_DOWNWIND: 1.35,      // 顺风满帆推进效率 1.35x
  HEADWIND_TACK_OR_OAR: 0.55,  // 顶风折线抢风或收帆划桨 0.55x
  STEAM_PADDLE_STEADY: 1.22,   // 铜砧矮人明轮蒸汽机恒定推进效率
});

export const MAX_MARITIME_PROFIT_MULTIPLIER = 2.15;

export const MARITIME_PROVISIONS_PRICING = Object.freeze({
  fresh_water_cask: Object.freeze({
    id: 'fresh_water_cask',
    nameZh: '远洋橡木淡水桶',
    nameEn: 'Oak Fresh-Water Cask',
    unitGold: 3,
    restoresWaterUnits: 10,
    weightKg: 8,
  }),
  anti_scurvy_lemon_hardtack: Object.freeze({
    id: 'anti_scurvy_lemon_hardtack',
    nameZh: '腌柠檬航海干粮匣',
    nameEn: 'Anti-Scurvy Preserved Lemon & Hardtack Crate',
    unitGold: 6,
    restoresRationUnits: 10,
    weightKg: 6,
  }),
  tarred_oakum_hull_patch: Object.freeze({
    id: 'tarred_oakum_hull_patch',
    nameZh: '焦油麻絮应急补船板包',
    nameEn: 'Tarred Oakum Hull-Patching Kit',
    unitGold: 18,
    emergencyRepairHp: 55,
    weightKg: 10,
  }),
  anthracite_boiler_coal_sack: Object.freeze({
    id: 'anthracite_boiler_coal_sack',
    nameZh: '精洗无烟锅炉煤袋',
    nameEn: 'Copperanvil Washed Boiler Anthracite Sack',
    unitGold: 14,
    restoresSteamCoalUnits: 25,
    weightKg: 15,
  }),
});

/* ============================================================================
 * 2. Deterministic Math, Angle & Micro-Voxel Mesh Helpers
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function wrapAnglePi(rad) {
  let a = Number(rad) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function shadeRgb(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 0xff) * mul), 1, 255);
  const g = clamp(Math.round(((hex >>> 8) & 0xff) * mul), 1, 255);
  const b = clamp(Math.round((hex & 0xff) * mul), 1, 255);
  return (r << 16) | (g << 8) | b;
}

function grainChecker(x, y, z, baseHex, darkMul = 0.91, lightMul = 1.07) {
  const h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;
  const band = h & 7;
  if (band <= 1) return shadeRgb(baseHex, darkMul);
  if (band >= 6) return shadeRgb(baseHex, lightMul);
  return baseHex;
}

function freezeDualLookupCatalog(items) {
  const list = items.map((item) => Object.freeze(item));
  for (const item of list) {
    if (item && item.id) {
      Object.defineProperty(list, item.id, {
        value: item,
        enumerable: false,
        configurable: false,
        writable: false,
      });
    }
  }
  return Object.freeze(list);
}

export function createMaritimeMaterialBundle(overrides = {}) {
  return {
    opaqueMaterial:
      overrides.opaqueMaterial ||
      createVoxelPBRMaterial({
        roughness: 0.76,
        metalness: 0.08,
      }),
    metalMaterial:
      overrides.metalMaterial ||
      createVoxelPBRMaterial({
        roughness: 0.34,
        metalness: 0.86,
      }),
    emissiveMaterial:
      overrides.emissiveMaterial ||
      createVoxelEmissiveMaterial(),
  };
}

/**
 * Converts a MicroVoxelVolume into a THREE.Group containing strictly pure BufferGeometry meshes
 * (opaque + optional HDR emissive), with centered/custom local origin offset.
 */
function buildVoxelPartGroup(name, volume, voxelSize, originOffset, materials) {
  const res = buildGreedyVoxelGeometry(volume, voxelSize, originOffset);
  const group = new THREE.Group();
  group.name = name;
  if (res.geometry && res.geometry.attributes?.position?.count > 0) {
    res.geometry.computeBoundingBox();
    res.geometry.computeBoundingSphere();
    const solidMesh = new THREE.Mesh(res.geometry, materials.opaqueMaterial);
    solidMesh.name = `${name}_solid`;
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }
  if (res.hasEmissive && res.emissiveGeometry && res.emissiveGeometry.attributes?.position?.count > 0) {
    res.emissiveGeometry.computeBoundingBox();
    res.emissiveGeometry.computeBoundingSphere();
    const emMesh = new THREE.Mesh(res.emissiveGeometry, materials.emissiveMaterial);
    emMesh.name = `${name}_emissive`;
    emMesh.castShadow = false;
    emMesh.receiveShadow = false;
    group.add(emMesh);
  }
  group.userData.voxelStats = res.stats;
  return group;
}

/* ============================================================================
 * 3. Reusable Micro-Voxel Ship Fittings (Helm Wheel, Anchor, Crate, Sail, Paddlewheel)
 * ========================================================================== */

function buildSteppedHelmWheelGroup(voxelSize, wheelRadiusVox, woodHex, brassHex, materials) {
  const r = Math.max(4, wheelRadiusVox | 0);
  const sx = r * 2 + 5;
  const sy = r * 2 + 5;
  const sz = 5;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = (sx - 1) >> 1;
  const cy = (sy - 1) >> 1;
  const cz = 2;

  for (let y = 0; y < sy; y++) {
    for (let x = 0; x < sx; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist <= 1.45) {
        vol.set(x, y, cz, brassHex, MAT_METAL);
        vol.set(x, y, cz - 1, woodHex, MAT_MATTE);
      } else if (Math.abs(dist - (r - 0.8)) <= 0.85) {
        vol.set(x, y, cz, grainChecker(x, y, cz, woodHex), MAT_MATTE);
      }
      // 8 stepped spokes + outer handle pins
      const onAxis = Math.abs(dx) <= 0.55 || Math.abs(dy) <= 0.55;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.65;
      if ((onAxis || onDiag) && dist <= r + 1.15) {
        const col = dist > r - 0.2 ? brassHex : woodHex;
        const flag = dist > r - 0.2 ? MAT_METAL : MAT_MATTE;
        vol.set(x, y, cz, col, flag);
      }
    }
  }

  return buildVoxelPartGroup(
    'ShipHelmWheel',
    vol,
    voxelSize,
    { x: -cx * voxelSize, y: -cy * voxelSize, z: -cz * voxelSize },
    materials
  );
}

function buildSteppedIronAnchorGroup(voxelSize, heightVox, ironHex, chainHex, materials) {
  const h = Math.max(9, heightVox | 0);
  const w = Math.max(9, (h * 0.78) | 0);
  const sx = w + 2;
  const sy = h + 4;
  const sz = 5;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = (sx - 1) >> 1;
  const cz = 2;

  // Vertical shank & top ring
  vol.box(cx, 2, cz, cx, h - 2, cz, ironHex, MAT_METAL);
  // Top timber/iron stock crossbar
  vol.box(cx - 3, h - 3, cz - 1, cx + 3, h - 3, cz + 1, 0x5c422c, MAT_MATTE);
  vol.box(cx - 1, h - 1, cz, cx + 1, h + 1, cz, chainHex, MAT_METAL);
  vol.set(cx, h, cz, 0);

  // Curved stepped crown & twin flukes
  const armSpan = (w >> 1) - 1;
  for (let dx = -armSpan; dx <= armSpan; dx++) {
    const lift = Math.round((dx * dx) / Math.max(2.5, armSpan * 0.95));
    const ay = clamp(1 + lift, 0, sy - 2);
    vol.set(cx + dx, ay, cz, ironHex, MAT_METAL);
    vol.set(cx + dx, Math.min(sy - 1, ay + 1), cz, ironHex, MAT_METAL);
    if (Math.abs(dx) >= armSpan - 1) {
      vol.box(cx + dx, ay, cz - 1, cx + dx, Math.min(sy - 1, ay + 2), cz + 1, chainHex, MAT_METAL);
    }
  }

  return buildVoxelPartGroup(
    'ShipIronAnchor',
    vol,
    voxelSize,
    { x: -cx * voxelSize, y: -h * voxelSize, z: -cz * voxelSize },
    materials
  );
}

function buildSteppedCargoCrateGroup(voxelSize, variantIdx, materials) {
  const sx = 8;
  const sy = 7;
  const sz = 8;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const crateTones = [0x8b623b, 0x7a5330, 0x946d43, 0x69482a];
  const baseWood = crateTones[variantIdx % crateTones.length];
  const bandIron = 0x484f58;

  for (let y = 0; y < sy; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const edgeX = x === 0 || x === sx - 1;
        const edgeY = y === 0 || y === sy - 1;
        const edgeZ = z === 0 || z === sz - 1;
        const cornerCount = (edgeX ? 1 : 0) + (edgeY ? 1 : 0) + (edgeZ ? 1 : 0);
        if (cornerCount >= 2) {
          const isMetalCorner = cornerCount === 3;
          vol.set(x, y, z, isMetalCorner ? bandIron : shadeRgb(baseWood, 0.84), isMetalCorner ? MAT_METAL : MAT_MATTE);
        } else {
          vol.set(x, y, z, grainChecker(x, y, z, baseWood), MAT_MATTE);
        }
      }
    }
  }
  // Top tarpaulin or brass seal accent
  if (variantIdx % 3 === 1) {
    vol.box(1, sy - 1, 1, sx - 2, sy - 1, sz - 2, 0x3f6458, MAT_MATTE);
  } else if (variantIdx % 3 === 2) {
    vol.box(3, 3, sz - 1, 4, 4, sz - 1, 0xc79c42, MAT_METAL);
  }

  return buildVoxelPartGroup(
    `MaritimeCargoCrate_${variantIdx}`,
    vol,
    voxelSize,
    { x: -0.5 * sx * voxelSize, y: 0, z: -0.5 * sz * voxelSize },
    materials
  );
}

function buildBillowedSquareSailGroup(name, voxelSize, widthVox, heightVox, bellyVox, canvasHex, stripeHex, sparHex, materials) {
  const w = Math.max(11, widthVox | 0);
  const h = Math.max(10, heightVox | 0);
  const b = Math.max(3, bellyVox | 0);
  const sx = w + 4;
  const sy = h + 4;
  const sz = b + 5;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = (sx - 1) >> 1;
  const zSpar = 1;

  // Upper & lower timber yardarms + iron mast collar
  vol.box(1, h + 1, zSpar, sx - 2, h + 2, zSpar + 1, sparHex, MAT_MATTE);
  vol.box(2, 1, zSpar, sx - 3, 1, zSpar, shadeRgb(sparHex, 0.9), MAT_MATTE);
  vol.box(cx - 1, h + 1, zSpar - 1, cx + 1, h + 2, zSpar + 2, 0x454c54, MAT_METAL);

  // Parabolic stepped billowed canvas sail curving forward (+Z)
  const halfW = (w - 1) * 0.5;
  for (let y = 2; y <= h; y++) {
    const vNorm = (y - 2) / Math.max(1, h - 2);
    const vertArch = Math.sin(vNorm * Math.PI);
    for (let ix = 0; ix < w; ix++) {
      const x = 2 + ix;
      const uNorm = (ix - halfW) / Math.max(1, halfW);
      const horizArch = Math.max(0, 1 - uNorm * uNorm * 0.82);
      const bulge = Math.round(b * vertArch * horizArch);
      const zCanvas = clamp(zSpar + 1 + bulge, 1, sz - 2);

      const stripeBand = stripeHex && Math.abs(ix - halfW) >= halfW * 0.34 && Math.abs(ix - halfW) <= halfW * 0.56;
      const baseCol = stripeBand ? stripeHex : canvasHex;
      const shaded = grainChecker(x, y, zCanvas, baseCol, 0.95, 1.04);
      vol.set(x, y, zCanvas, shaded, MAT_MATTE);
      // Seam thickness so diagonal steps have zero 1D gaps
      if (bulge >= 2) {
        vol.set(x, y, zCanvas - 1, shadeRgb(baseCol, 0.92), MAT_MATTE);
      }
    }
  }

  return buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -cx * voxelSize, y: -(h + 1) * voxelSize, z: -zSpar * voxelSize },
    materials
  );
}

function buildBillowedLateenSailGroup(name, voxelSize, spanVox, heightVox, bellyVox, canvasHex, accentHex, sparHex, materials) {
  const span = Math.max(14, spanVox | 0);
  const h = Math.max(14, heightVox | 0);
  const b = Math.max(3, bellyVox | 0);
  const sx = b + 6;
  const sy = h + 4;
  const sz = span + 4;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const xMast = 2;
  const zPivot = Math.round(sz * 0.52);

  // Diagonal lateen yardarm sloping from low bow (+Z) up to high stern peak (-Z)
  for (let iz = 2; iz < sz - 2; iz++) {
    const t = (iz - 2) / Math.max(1, sz - 5); // 0 = stern (-Z), 1 = bow (+Z)
    const yTop = Math.round(lerp(h + 1, 4, t));
    vol.box(xMast, Math.max(1, yTop - 1), iz, xMast + 1, Math.min(sy - 2, yTop), iz, sparHex, MAT_MATTE);

    // Triangular canvas sheet dropping from diagonal yardarm down to boom line y = 2..3
    const yBottom = Math.round(lerp(3, 2, t));
    if (yTop > yBottom + 1) {
      for (let y = yBottom; y < yTop; y++) {
        const vNorm = (y - yBottom) / Math.max(1, yTop - yBottom);
        const belly = Math.round(b * Math.sin(vNorm * Math.PI) * Math.sin(t * Math.PI));
        const xCanvas = clamp(xMast + 1 + belly, 1, sx - 2);
        const isTrim = accentHex && (y === yBottom || y === yBottom + 1 || Math.abs(vNorm - 0.5) < 0.09);
        const col = isTrim ? accentHex : canvasHex;
        vol.set(xCanvas, y, iz, grainChecker(xCanvas, y, iz, col, 0.95, 1.04), MAT_MATTE);
        if (belly >= 2) {
          vol.set(xCanvas - 1, y, iz, shadeRgb(col, 0.93), MAT_MATTE);
        }
      }
    }
  }

  return buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -xMast * voxelSize, y: -Math.round(h * 0.55) * voxelSize, z: -zPivot * voxelSize },
    materials
  );
}

function buildDwarvenPaddleWheelGroup(name, voxelSize, radiusVox, widthVox, ironHex, bronzeHex, oakHex, materials) {
  const r = Math.max(6, radiusVox | 0);
  const w = Math.max(5, widthVox | 0);
  const sx = w + 2;
  const sy = r * 2 + 3;
  const sz = r * 2 + 3;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cy = (sy - 1) >> 1;
  const cz = (sz - 1) >> 1;

  // Heavy central iron axle
  vol.box(0, cy - 1, cz - 1, sx - 1, cy + 1, cz + 1, ironHex, MAT_METAL);

  for (let z = 0; z < sz; z++) {
    for (let y = 0; y < sy; y++) {
      const dy = y - cy;
      const dz = z - cz;
      const dist = Math.hypot(dy, dz);
      // Twin armored outer & inner wheel rims
      if (Math.abs(dist - (r - 1.0)) <= 0.85 || Math.abs(dist - (r * 0.56)) <= 0.75) {
        vol.set(1, y, z, bronzeHex, MAT_METAL);
        vol.set(sx - 2, y, z, bronzeHex, MAT_METAL);
      }
      // 8 radial iron spokes + transverse hardwood/iron paddle buckets
      const onAxis = Math.abs(dy) <= 0.65 || Math.abs(dz) <= 0.65;
      const onDiag = Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.75;
      if ((onAxis || onDiag) && dist >= 1.5 && dist <= r + 0.4) {
        vol.set(1, y, z, ironHex, MAT_METAL);
        vol.set(sx - 2, y, z, ironHex, MAT_METAL);
        if (dist >= r - 2.2) {
          for (let x = 1; x <= sx - 2; x++) {
            vol.set(x, y, z, x === 1 || x === sx - 2 ? bronzeHex : oakHex, x === 1 || x === sx - 2 ? MAT_METAL : MAT_MATTE);
          }
        }
      }
    }
  }

  return buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -0.5 * sx * voxelSize, y: -cy * voxelSize, z: -cz * voxelSize },
    materials
  );
}

function buildStormMastLanternIntoVolume(vol, cx, baseY, cz, metalHex, glowHex) {
  vol.box(cx - 1, baseY, cz - 1, cx + 1, baseY, cz + 1, metalHex, MAT_METAL);
  vol.box(cx - 1, baseY + 1, cz - 1, cx + 1, baseY + 2, cz + 1, glowHex, MAT_EMISSIVE);
  vol.box(cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 3, cz + 1, metalHex, MAT_METAL);
  vol.set(cx, baseY + 4, cz, metalHex, MAT_METAL);
}

/* ============================================================================
 * 4. Four Polymorphic 3D Micro-Voxel Vessel Builders (SEAFARING_VESSELS_CATALOG)
 * ========================================================================== */

/**
 * Helper: carves & planks a classic tapered clinker/carvel hull shell inside a MicroVoxelVolume.
 */
function sculptSteppedShipHull(vol, cfg) {
  const {
    cx,
    zStern,
    zBow,
    yKeel,
    yDeck,
    yBulwark,
    maxHalfBeamVox,
    hullTimberHex,
    keelTimberHex,
    deckPlankHex,
    railTrimHex,
    waterlineCopperHex = null,
    ironcladArmorHex = null,
    forecastleEndZ = null,
    forecastleRaiseVox = 0,
    sterncastleStartZ = null,
    sterncastleRaiseVox = 0,
  } = cfg;

  const totalLen = Math.max(8, zBow - zStern);

  for (let z = zStern; z <= zBow; z++) {
    const t = (z - zStern) / totalLen; // 0 at stern (-Z), 1 at bow (+Z)
    // Smooth fullness midships (t ~ 0.42), tapered sharp bow (t -> 1), rounded transom stern (t -> 0)
    let beamFactor;
    if (t < 0.42) {
      const u = t / 0.42;
      beamFactor = 0.62 + 0.38 * Math.sin(u * Math.PI * 0.5);
    } else {
      const u = (t - 0.42) / 0.58;
      beamFactor = Math.max(0.08, Math.cos(u * Math.PI * 0.48));
    }

    // Sheer line: deck & bulwark gently rise toward stern and bow
    const sheerRise = Math.round(
      1.6 * Math.pow(Math.max(0, (0.34 - t) / 0.34), 1.6) +
      2.1 * Math.pow(Math.max(0, (t - 0.62) / 0.38), 1.5)
    );

    let castleExtra = 0;
    if (sterncastleStartZ !== null && z <= sterncastleStartZ) {
      castleExtra = sterncastleRaiseVox;
    } else if (forecastleEndZ !== null && z >= forecastleEndZ) {
      castleExtra = forecastleRaiseVox;
    }

    const localDeckY = clamp(yDeck + sheerRise, yKeel + 2, vol.sy - 5);
    const localTopY = clamp(yBulwark + sheerRise + castleExtra, localDeckY + 2, vol.sy - 2);

    // Central spine keel & stempost/sternpost
    const keelDrop = t > 0.9 ? Math.round((t - 0.9) * 14) : 0;
    const localKeelY = clamp(yKeel + keelDrop, 0, localDeckY - 1);
    vol.box(cx - 1, localKeelY, z, cx + 1, localKeelY + 1, z, keelTimberHex, ironcladArmorHex ? MAT_METAL : MAT_MATTE);

    for (let y = localKeelY + 1; y <= localTopY; y++) {
      const v = (y - localKeelY) / Math.max(1, localDeckY - localKeelY);
      const flare = y <= localDeckY
        ? 0.32 + 0.68 * Math.pow(clamp(v, 0, 1), 0.58)
        : 1.0 + 0.04 * (y - localDeckY);
      const halfW = Math.max(1, Math.round(maxHalfBeamVox * beamFactor * flare));

      for (let dx = -halfW; dx <= halfW; dx++) {
        const x = cx + dx;
        if (!vol.inBounds(x, y, z)) continue;
        const absDx = Math.abs(dx);
        const isOuterShell = absDx >= halfW - 1 || z === zStern || z >= zBow - 1;

        if (y < localDeckY) {
          if (isOuterShell || y <= localKeelY + 1) {
            let hullCol = hullTimberHex;
            let matFlag = MAT_MATTE;
            if (ironcladArmorHex && y >= localKeelY + 2) {
              hullCol = grainChecker(x, y, z, ironcladArmorHex, 0.92, 1.06);
              matFlag = MAT_METAL;
            } else if (waterlineCopperHex && y <= localKeelY + Math.max(2, Math.round((localDeckY - localKeelY) * 0.45))) {
              hullCol = grainChecker(x, y, z, waterlineCopperHex, 0.93, 1.05);
              matFlag = MAT_METAL;
            } else {
              hullCol = grainChecker(x, y, z, hullTimberHex, 0.90, 1.07);
            }
            vol.set(x, y, z, hullCol, matFlag);
          }
        } else if (y === localDeckY) {
          const plankCol = (dx & 1) === 0 ? deckPlankHex : shadeRgb(deckPlankHex, 0.93);
          vol.set(x, y, z, isOuterShell ? railTrimHex : grainChecker(x, y, z, plankCol, 0.94, 1.04), ironcladArmorHex && isOuterShell ? MAT_METAL : MAT_MATTE);
        } else if (castleExtra > 0 && y < localDeckY + castleExtra) {
          //Enclosed stern/fore castle cabin walls & upper castle deck
          if (isOuterShell) {
            const isCabinWindow = z === zStern && Math.abs(dx) >= 2 && Math.abs(dx) <= halfW - 2 && y === localDeckY + Math.max(2, castleExtra - 2);
            if (isCabinWindow) {
              vol.set(x, y, z, 0xffb85c, MAT_EMISSIVE);
            } else {
              vol.set(x, y, z, grainChecker(x, y, z, hullTimberHex, 0.91, 1.06), ironcladArmorHex ? MAT_METAL : MAT_MATTE);
            }
          }
        } else if (castleExtra > 0 && y === localDeckY + castleExtra) {
          vol.set(x, y, z, isOuterShell ? railTrimHex : grainChecker(x, y, z, deckPlankHex, 0.94, 1.04), MAT_MATTE);
        } else {
          // Open deck bulwark railing with periodic stanchion posts & scupper openings
          if (isOuterShell) {
            const isRailCap = y === localTopY;
            const isPost = (z % 4 === 0) || z <= zStern + 1 || z >= zBow - 2;
            if (isRailCap || isPost) {
              vol.set(x, y, z, railTrimHex, ironcladArmorHex ? MAT_METAL : MAT_MATTE);
            }
          }
        }
      }
    }
  }
}

function buildArticulatedOarGroup(name, voxelSize, sideSign, materials) {
  const sx = 24;
  const sy = 5;
  const sz = 5;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const wood = 0x8b653e;
  const blade = 0x735130;
  // Shaft from inner grip (x=2) outward to blade (x=17..22)
  for (let x = 2; x <= 22; x++) {
    const y = x >= 14 ? 1 : 2;
    vol.set(x, y, 2, grainChecker(x, y, 2, wood), MAT_MATTE);
    if (x >= 17) {
      vol.box(x, y, 1, x, y, 3, blade, MAT_MATTE);
    }
  }
  vol.box(5, 2, 1, 6, 2, 3, 0x454c54, MAT_METAL); // Rowlock leather/iron collar
  const grp = buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -5 * voxelSize, y: -2 * voxelSize, z: -2 * voxelSize },
    materials
  );
  if (sideSign < 0) {
    grp.rotation.y = Math.PI;
  }
  return grp;
}

function buildDeckBallistaGroup(name, voxelSize, materials) {
  const sx = 13;
  const sy = 9;
  const sz = 14;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = 6;
  // Swivel oak pedestal & iron pintle
  vol.box(cx - 2, 0, 5, cx + 2, 1, 9, 0x5d4228, MAT_MATTE);
  vol.box(cx - 1, 2, 6, cx + 1, 4, 8, 0x4a525d, MAT_METAL);
  // Flight stock & iron bolt groove pointing outward (+Z local)
  vol.box(cx, 5, 2, cx, 5, 13, 0x735334, MAT_MATTE);
  vol.box(cx - 1, 4, 3, cx + 1, 4, 11, 0x5d4228, MAT_MATTE);
  // Torsion skein arms & steel bowlimbs
  vol.box(cx - 3, 4, 10, cx - 2, 6, 11, 0x3b424c, MAT_METAL);
  vol.box(cx + 2, 4, 10, cx + 3, 6, 11, 0x3b424c, MAT_METAL);
  vol.line(cx - 3, 5, 10, 1, 5, 6, 0x7c5a38, MAT_MATTE);
  vol.line(cx + 3, 5, 10, sx - 2, 5, 6, 0x7c5a38, MAT_MATTE);
  // Iron-tipped ballista bolt
  vol.box(cx, 6, 4, cx, 6, 12, 0xb7905e, MAT_MATTE);
  vol.set(cx, 6, 13, 0x9aa4b0, MAT_METAL);

  return buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -cx * voxelSize, y: 0, z: -7 * voxelSize },
    materials
  );
}

/**
 * 1) coastal_wooden_skiff (近岸双桨木舢板)
 */
export class CoastalWoodenSkiffArchetype extends SeafaringVesselArchetypeBase {
  constructor() {
    super({
      id: 'coastal_wooden_skiff',
      name: '近岸双桨木舢板',
      nameEn: 'Coastal Twin-Oar Wooden Skiff',
      vesselClass: 'skiff',
      voxelSize: 0.10,
      hullLengthM: 5.6,
      hullBeamM: 2.1,
      draftDepthM: 0.38,
      minSafeWaterDepthM: 0.45,
      canRent: true,
      rentalPriceGold: 12,
      purchasePriceGold: 140,
      repairCostPer10HpGold: 2,
      maxHullHp: 120,
      cargoCapacityKg: 160,
      fishHoldCapacityKg: 75,
      cargoCrateSlots: 2,
      maxFreshWaterRations: 16,
      baseSpeedMps: 5.4,
      turnRateRadPerSec: 1.48,
      stormWaveResistance: 0.36,
      pirateDeterrenceScore: 10,
      ignoresDoldrumsAndHeadwind: false,
      propulsionMode: 'lug_sail_and_twin_oars',
      tags: ['seafaring_vessel', 'shallow_draft', 'rentable_skiff', 'cave_capable'],
      lore: '吃水仅三十八厘米的轻便橡木双桨小舢板，配有一面可快速收放的斜桁辅助布帆与船头防风铜灯，既能在近海海湾垂钓，也能钻入狭窄的海蚀溶洞或直接抢滩登陆浅沙环礁。',
      deckStations: Object.freeze({
        helmsmanPos: Object.freeze({ x: 0.0, y: 0.32, z: -1.88 }),
        companionPositions: Object.freeze([
          Object.freeze({ x: -0.46, y: 0.48, z: -0.15 }),
          Object.freeze({ x: 0.46, y: 0.48, z: -0.15 }),
          Object.freeze({ x: 0.0, y: 0.48, z: 0.85 }),
        ]),
        bowPetLookoutPos: Object.freeze({ x: 0.0, y: 0.72, z: 2.25 }),
        cargoHoldCratePositions: Object.freeze([
          Object.freeze({ x: -0.34, y: 0.42, z: -0.82 }),
          Object.freeze({ x: 0.34, y: 0.42, z: 0.38 }),
        ]),
      }),
    });
  }

  buildVessel3D(options = {}) {
    const materials = createMaritimeMaterialBundle(options.materials);
    const vs = this.voxelSize; // 0.10m
    const sx = 25;
    const sy = 44;
    const sz = 60;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 12;

    sculptSteppedShipHull(vol, {
      cx,
      zStern: 3,
      zBow: 56,
      yKeel: 1,
      yDeck: 6,
      yBulwark: 9,
      maxHalfBeamVox: 9,
      hullTimberHex: 0x7c5636,
      keelTimberHex: 0x4d341f,
      deckPlankHex: 0x9b744b,
      railTrimHex: 0x5c3e26,
    });

    // Rowing thwarts (benches), bow stemhead post & storm lantern, light mast
    vol.box(cx - 7, 7, 16, cx + 7, 7, 18, 0x8a633d, MAT_MATTE);
    vol.box(cx - 7, 7, 29, cx + 7, 7, 31, 0x8a633d, MAT_MATTE);
    vol.box(cx - 5, 7, 42, cx + 5, 7, 44, 0x8a633d, MAT_MATTE);

    // Light auxiliary mast stepped at z=35
    vol.box(cx, 6, 35, cx, 36, 35, 0x6b4b2e, MAT_MATTE);
    // Bow lantern bracket & warm storm lantern
    vol.box(cx, 9, 55, cx, 14, 55, 0x5b4027, MAT_MATTE);
    buildStormMastLanternIntoVolume(vol, cx, 14, 56, 0x49515c, 0xffbe55);
    // Stern rudder blade, wooden tiller linkage & compact stern helm binnacle post
    vol.box(cx, 1, 0, cx, 9, 2, 0x5a3d24, MAT_MATTE);
    vol.box(cx, 10, 2, cx, 10, 8, 0x8c653e, MAT_MATTE);
    vol.box(cx, 7, 14, cx, 17, 15, 0x5c3e26, MAT_MATTE);

    const root = new THREE.Group();
    root.name = 'Vessel_coastal_wooden_skiff';

    const hullGroup = buildVoxelPartGroup(
      'SkiffHullAndMast',
      vol,
      vs,
      { x: -cx * vs, y: -4.8 * vs, z: -30 * vs },
      materials
    );
    root.add(hullGroup);

    // Rotatable auxiliary lug sail pivoted on mast (z = +0.5m)
    const mainSail = buildBillowedSquareSailGroup(
      'SkiffLugSail',
      vs,
      15,
      19,
      4,
      0xe6dcc8,
      0xb85d43,
      0x6b4b2e,
      materials
    );
    mainSail.position.set(0, (34 - 4.8) * vs, (35 - 30) * vs);
    root.add(mainSail);

    // Compact stern helm wheel aligned with helmsman hands (gripRadius = 4 * 0.06 = 0.24m)
    const helmWheel = buildSteppedHelmWheelGroup(0.06, 4, 0x6b4b2e, 0xb88d3c, materials);
    helmWheel.position.set(0, 1.24, -1.52);
    root.add(helmWheel);

    // Twin articulated oars
    const portOar = buildArticulatedOarGroup('SkiffPortOar', vs, -1, materials);
    portOar.position.set(-0.88, 0.44, -0.05);
    const starboardOar = buildArticulatedOarGroup('SkiffStarboardOar', vs, 1, materials);
    starboardOar.position.set(0.88, 0.44, -0.05);
    root.add(portOar, starboardOar);

    // Bow iron grapnel anchor
    const anchorGroup = buildSteppedIronAnchorGroup(vs, 10, 0x454d57, 0x646e7a, materials);
    anchorGroup.position.set(0.45, 0.52, 2.15);
    root.add(anchorGroup);

    // Cargo crate container
    const cargoGroup = new THREE.Group();
    cargoGroup.name = 'SkiffCargoHold';
    const crateMeshes = this.deckStations.cargoHoldCratePositions.map((pos, idx) => {
      const c = buildSteppedCargoCrateGroup(0.08, idx, materials);
      c.position.set(pos.x, pos.y, pos.z);
      c.visible = false;
      cargoGroup.add(c);
      return c;
    });
    root.add(cargoGroup);

    root.userData.vesselRig = {
      archetypeId: this.id,
      hullGroup,
      sails: [mainSail],
      helmWheel,
      oars: [portOar, starboardOar],
      paddleWheels: [],
      anchorGroup,
      anchorRestY: 0.52,
      cargoGroup,
      crateMeshes,
      deckStations: this.deckStations,
    };
    return root;
  }
}

/**
 * 2) lateen_merchant_cutter (单桅三角帆轻快商船)
 */
export class LateenMerchantCutterArchetype extends SeafaringVesselArchetypeBase {
  constructor() {
    super({
      id: 'lateen_merchant_cutter',
      name: '单桅三角帆轻快商船',
      nameEn: 'Single-Mast Lateen Merchant Cutter',
      vesselClass: 'cutter',
      voxelSize: 0.12,
      hullLengthM: 11.2,
      hullBeamM: 3.8,
      draftDepthM: 1.15,
      minSafeWaterDepthM: 1.30,
      canRent: false,
      rentalPriceGold: null,
      purchasePriceGold: 480,
      repairCostPer10HpGold: 4,
      maxHullHp: 320,
      cargoCapacityKg: 540,
      fishHoldCapacityKg: 190,
      cargoCrateSlots: 6,
      maxFreshWaterRations: 45,
      baseSpeedMps: 8.4,
      turnRateRadPerSec: 1.08,
      stormWaveResistance: 0.64,
      pirateDeterrenceScore: 34,
      ignoresDoldrumsAndHeadwind: false,
      propulsionMode: 'lateen_fore_and_aft_sail',
      tags: ['seafaring_vessel', 'lateen_rig', 'merchant_cutter', 'upwind_agile'],
      lore: `采用斜桅巨幅三角纵帆与包铜水线船底的${LEX_LONGBAY_COAST}轻快商船，侧风横切与逆风折线抢风性能极佳，中舱设有活水鱼舱与六格防潮特产货舱，是穿梭南洋诸岛与大陆商港的主力贸易船。`,
      deckStations: Object.freeze({
        helmsmanPos: Object.freeze({ x: 0.0, y: 0.78, z: -3.92 }),
        companionPositions: Object.freeze([
          Object.freeze({ x: -1.05, y: 0.88, z: -0.60 }),
          Object.freeze({ x: 1.05, y: 0.88, z: -0.60 }),
          Object.freeze({ x: 0.0, y: 0.94, z: 2.35 }),
        ]),
        bowPetLookoutPos: Object.freeze({ x: 0.0, y: 1.38, z: 4.65 }),
        cargoHoldCratePositions: Object.freeze([
          Object.freeze({ x: -0.68, y: 0.84, z: -1.55 }),
          Object.freeze({ x: 0.68, y: 0.84, z: -1.55 }),
          Object.freeze({ x: -0.68, y: 0.84, z: 0.25 }),
          Object.freeze({ x: 0.68, y: 0.84, z: 0.25 }),
          Object.freeze({ x: -0.58, y: 0.84, z: 1.65 }),
          Object.freeze({ x: 0.58, y: 0.84, z: 1.65 }),
        ]),
      }),
    });
  }

  buildVessel3D(options = {}) {
    const materials = createMaritimeMaterialBundle(options.materials);
    const vs = this.voxelSize; // 0.12m
    const sx = 35;
    const sy = 76;
    const sz = 98;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 17;

    sculptSteppedShipHull(vol, {
      cx,
      zStern: 4,
      zBow: 85,
      yKeel: 1,
      yDeck: 11,
      yBulwark: 15,
      maxHalfBeamVox: 14,
      hullTimberHex: 0x6e472b,
      keelTimberHex: 0x422a18,
      deckPlankHex: 0xa27b50,
      railTrimHex: 0x4e321d,
      waterlineCopperHex: 0x577568,
      sterncastleStartZ: 22,
      sterncastleRaiseVox: 3,
    });

    // Bowsprit spar projecting forward (+Z = 85..96)
    for (let z = 82; z <= 96; z++) {
      const y = 14 + Math.round((z - 82) * 0.28);
      vol.box(cx, y, z, cx, y + 1, z, 0x68472b, MAT_MATTE);
    }

    // Midship aerated fish-well hatch & brass ventilation grille
    vol.box(cx - 4, 12, 40, cx + 4, 13, 50, 0x5c3d24, MAT_MATTE);
    vol.box(cx - 3, 13, 41, cx + 3, 13, 49, 0x5a7076, MAT_METAL);

    // Tall single mast stepped at z=52 + masthead storm lantern
    vol.box(cx - 1, 8, 52, cx + 1, 66, 53, 0x66462a, MAT_MATTE);
    vol.box(cx - 3, 52, 50, cx + 3, 53, 55, 0x543820, MAT_MATTE); // Crosstrees lookout perch
    buildStormMastLanternIntoVolume(vol, cx, 67, 52, 0x4b535e, 0xffc668);

    // Quarterdeck helm binnacle post & stern rudder
    vol.box(cx, 15, 16, cx, 23, 17, 0x593a22, MAT_MATTE);
    vol.set(cx, 24, 17, 0xd4a64a, MAT_METAL);
    vol.box(cx, 1, 1, cx, 13, 3, 0x4a2f1b, MAT_MATTE);

    const root = new THREE.Group();
    root.name = 'Vessel_lateen_merchant_cutter';

    const hullGroup = buildVoxelPartGroup(
      'CutterHullAndMast',
      vol,
      vs,
      { x: -cx * vs, y: -9.5 * vs, z: -46 * vs },
      materials
    );
    root.add(hullGroup);

    // Sweeping diagonal triangular lateen sail pivoted around mast
    const lateenSail = buildBillowedLateenSailGroup(
      'CutterLateenMainSail',
      vs,
      54,
      44,
      6,
      0xf0e7d5,
      0x2f6b66,
      0x68472b,
      materials
    );
    lateenSail.position.set(0, (38 - 9.5) * vs, (52 - 46) * vs);
    root.add(lateenSail);

    // Quarterdeck helm wheel (gripRadius = 5 * 0.08 = 0.40m)
    const helmWheel = buildSteppedHelmWheelGroup(0.08, 5, 0x6b4728, 0xc99f44, materials);
    helmWheel.position.set(0, 1.74, -3.54);
    root.add(helmWheel);

    // Starboard cathead iron anchor
    const anchorGroup = buildSteppedIronAnchorGroup(0.10, 13, 0x3e454f, 0x656f7c, materials);
    anchorGroup.position.set(1.38, 0.88, 3.85);
    root.add(anchorGroup);

    const cargoGroup = new THREE.Group();
    cargoGroup.name = 'CutterCargoHold';
    const crateMeshes = this.deckStations.cargoHoldCratePositions.map((pos, idx) => {
      const c = buildSteppedCargoCrateGroup(0.09, idx, materials);
      c.position.set(pos.x, pos.y, pos.z);
      c.visible = false;
      cargoGroup.add(c);
      return c;
    });
    root.add(cargoGroup);

    root.userData.vesselRig = {
      archetypeId: this.id,
      hullGroup,
      sails: [lateenSail],
      helmWheel,
      oars: [],
      paddleWheels: [],
      anchorGroup,
      anchorRestY: 0.88,
      cargoGroup,
      crateMeshes,
      deckStations: this.deckStations,
    };
    return root;
  }
}

/**
 * 3) twin_mast_armed_caravel (双桅武装卡拉维尔远洋帆船)
 */
export class TwinMastArmedCaravelArchetype extends SeafaringVesselArchetypeBase {
  constructor() {
    super({
      id: 'twin_mast_armed_caravel',
      name: '双桅武装远洋帆船',
      nameEn: 'Twin-Mast Armed Ocean Caravel',
      vesselClass: 'caravel',
      voxelSize: 0.14,
      hullLengthM: 17.6,
      hullBeamM: 5.6,
      draftDepthM: 1.95,
      minSafeWaterDepthM: 2.20,
      canRent: false,
      rentalPriceGold: null,
      purchasePriceGold: 1250,
      repairCostPer10HpGold: 6,
      maxHullHp: 680,
      cargoCapacityKg: 1280,
      fishHoldCapacityKg: 320,
      cargoCrateSlots: 12,
      maxFreshWaterRations: 110,
      baseSpeedMps: 9.6,
      turnRateRadPerSec: 0.78,
      stormWaveResistance: 0.90,
      pirateDeterrenceScore: 85,
      ignoresDoldrumsAndHeadwind: false,
      propulsionMode: 'twin_mast_square_and_lateen_sails',
      tags: ['seafaring_vessel', 'ocean_caravel', 'armed_ballistae', 'storm_worthy'],
      lore: '配备高耸首尾楼、前桅双层横帆与主桅巨幅三角帆的远洋武装卡拉维尔帆船，两舷架设扭力弩炮并拥有十二格深底货舱，足以顶住南洋季风狂浪并威慑黑帆海盗快船。',
      deckStations: Object.freeze({
        helmsmanPos: Object.freeze({ x: 0.0, y: 1.54, z: -6.13 }),
        companionPositions: Object.freeze([
          Object.freeze({ x: -1.78, y: 1.42, z: 0.65 }),
          Object.freeze({ x: 1.78, y: 1.42, z: 0.65 }),
          Object.freeze({ x: 0.0, y: 2.22, z: 5.35 }),
        ]),
        bowPetLookoutPos: Object.freeze({ x: 0.0, y: 2.55, z: 7.45 }),
        cargoHoldCratePositions: Object.freeze([
          Object.freeze({ x: -1.05, y: 1.36, z: -2.40 }),
          Object.freeze({ x: 0.0, y: 1.36, z: -2.40 }),
          Object.freeze({ x: 1.05, y: 1.36, z: -2.40 }),
          Object.freeze({ x: -1.05, y: 1.36, z: -1.10 }),
          Object.freeze({ x: 0.0, y: 1.36, z: -1.10 }),
          Object.freeze({ x: 1.05, y: 1.36, z: -1.10 }),
          Object.freeze({ x: -1.05, y: 1.36, z: 1.40 }),
          Object.freeze({ x: 0.0, y: 1.36, z: 1.40 }),
          Object.freeze({ x: 1.05, y: 1.36, z: 1.40 }),
          Object.freeze({ x: -0.95, y: 1.36, z: 2.75 }),
          Object.freeze({ x: 0.0, y: 1.36, z: 2.75 }),
          Object.freeze({ x: 0.95, y: 1.36, z: 2.75 }),
        ]),
      }),
    });
  }

  buildVessel3D(options = {}) {
    const materials = createMaritimeMaterialBundle(options.materials);
    const vs = this.voxelSize; // 0.14m
    const sx = 45;
    const sy = 104;
    const sz = 132;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 22;

    sculptSteppedShipHull(vol, {
      cx,
      zStern: 5,
      zBow: 114,
      yKeel: 1,
      yDeck: 14,
      yBulwark: 19,
      maxHalfBeamVox: 19,
      hullTimberHex: 0x5f3d24,
      keelTimberHex: 0x3b2414,
      deckPlankHex: 0x9c764c,
      railTrimHex: 0x452b18,
      waterlineCopperHex: 0x4c685d,
      sterncastleStartZ: 32,
      sterncastleRaiseVox: 7,
      forecastleEndZ: 92,
      forecastleRaiseVox: 5,
    });

    // Heavy bowsprit & carved lion-crest figurehead stepped blocks
    for (let z = 110; z <= 129; z++) {
      const y = 21 + Math.round((z - 110) * 0.32);
      vol.box(cx - 1, y, z, cx + 1, y + 1, z, 0x624026, MAT_MATTE);
    }
    vol.box(cx - 1, 17, 115, cx + 1, 20, 118, 0xc79b42, MAT_METAL);

    // Stern gallery triple brass lanterns
    buildStormMastLanternIntoVolume(vol, cx - 6, 26, 4, 0xc59a40, 0xffc258);
    buildStormMastLanternIntoVolume(vol, cx, 28, 3, 0xc59a40, 0xffce6e);
    buildStormMastLanternIntoVolume(vol, cx + 6, 26, 4, 0xc59a40, 0xffc258);

    // Foremast (z=82) with crow's nest basket + Main/Mizzen mast (z=44)
    vol.box(cx - 1, 10, 82, cx + 1, 94, 83, 0x5c3c22, MAT_MATTE);
    vol.box(cx - 4, 72, 79, cx + 4, 76, 86, 0x4b301b, MAT_MATTE);
    vol.carve(cx - 2, 74, 81, cx + 2, 76, 84);
    vol.box(cx - 1, 72, 82, cx + 1, 94, 83, 0x5c3c22, MAT_MATTE);
    buildStormMastLanternIntoVolume(vol, cx, 95, 82, 0x4b535e, 0xffc966);

    vol.box(cx - 1, 10, 44, cx + 1, 86, 45, 0x5c3c22, MAT_MATTE);
    buildStormMastLanternIntoVolume(vol, cx, 87, 44, 0x4b535e, 0xffc966);

    // Main cargo hold coaming & timber grating
    vol.box(cx - 6, 15, 56, cx + 6, 16, 70, 0x4d311c, MAT_MATTE);
    vol.box(cx - 5, 16, 57, cx + 5, 16, 69, 0x84603c, MAT_MATTE);

    // Poop deck helm binnacle post & deep ocean rudder
    vol.box(cx, 22, 21, cx, 29, 22, 0x4b301b, MAT_MATTE);
    vol.box(cx, 1, 1, cx, 18, 4, 0x422917, MAT_MATTE);

    const root = new THREE.Group();
    root.name = 'Vessel_twin_mast_armed_caravel';

    const hullGroup = buildVoxelPartGroup(
      'CaravelHullAndMasts',
      vol,
      vs,
      { x: -cx * vs, y: -12 * vs, z: -62 * vs },
      materials
    );
    root.add(hullGroup);

    // Fore lower square mainsail + fore upper topsail + aft lateen mizzen sail
    const foreMainSail = buildBillowedSquareSailGroup(
      'CaravelForeMainSail',
      vs,
      31,
      28,
      7,
      0xf2e9d8,
      0x9e3e34,
      0x5c3c22,
      materials
    );
    foreMainSail.position.set(0, (66 - 12) * vs, (82 - 62) * vs);

    const foreTopSail = buildBillowedSquareSailGroup(
      'CaravelForeTopSail',
      vs,
      21,
      16,
      4,
      0xf2e9d8,
      0xc69b42,
      0x5c3c22,
      materials
    );
    foreTopSail.position.set(0, (91 - 12) * vs, (82 - 62) * vs);

    const mizzenLateenSail = buildBillowedLateenSailGroup(
      'CaravelMizzenLateenSail',
      vs,
      44,
      38,
      6,
      0xefe5d2,
      0x9e3e34,
      0x5c3c22,
      materials
    );
    mizzenLateenSail.position.set(0, (54 - 12) * vs, (44 - 62) * vs);
    root.add(foreMainSail, foreTopSail, mizzenLateenSail);

    // Poop deck ship's wheel
    const helmWheel = buildSteppedHelmWheelGroup(0.09, 6, 0x5c3b20, 0xd1a447, materials);
    helmWheel.position.set(0, 2.52, -5.75);
    root.add(helmWheel);

    // Port & Starboard broadside swivel ballistae
    const portBallista = buildDeckBallistaGroup('CaravelPortBallista', 0.10, materials);
    portBallista.position.set(-2.22, 1.44, 0.35);
    portBallista.rotation.y = -Math.PI * 0.5;
    const starboardBallista = buildDeckBallistaGroup('CaravelStarboardBallista', 0.10, materials);
    starboardBallista.position.set(2.22, 1.44, 0.35);
    starboardBallista.rotation.y = Math.PI * 0.5;
    root.add(portBallista, starboardBallista);

    // Heavy bower anchor
    const anchorGroup = buildSteppedIronAnchorGroup(0.12, 15, 0x3b424c, 0x677280, materials);
    anchorGroup.position.set(2.05, 1.65, 6.25);
    root.add(anchorGroup);

    const cargoGroup = new THREE.Group();
    cargoGroup.name = 'CaravelCargoHold';
    const crateMeshes = this.deckStations.cargoHoldCratePositions.map((pos, idx) => {
      const c = buildSteppedCargoCrateGroup(0.10, idx, materials);
      c.position.set(pos.x, pos.y, pos.z);
      c.visible = false;
      cargoGroup.add(c);
      return c;
    });
    root.add(cargoGroup);

    root.userData.vesselRig = {
      archetypeId: this.id,
      hullGroup,
      sails: [foreMainSail, foreTopSail, mizzenLateenSail],
      helmWheel,
      oars: [],
      ballistae: [portBallista, starboardBallista],
      paddleWheels: [],
      anchorGroup,
      anchorRestY: 1.65,
      cargoGroup,
      crateMeshes,
      deckStations: this.deckStations,
    };
    return root;
  }
}

/**
 * 4) dwarven_steam_paddle_barge (铜砧矮人铁甲明轮蒸汽船)
 */
export class DwarvenSteamPaddleBargeArchetype extends SeafaringVesselArchetypeBase {
  constructor() {
    super({
      id: 'dwarven_steam_paddle_barge',
      name: '铜砧矮人铁甲明轮蒸汽船',
      nameEn: 'Copperanvil Dwarven Ironclad Steam Paddle Barge',
      vesselClass: 'steam_paddle_barge',
      voxelSize: 0.14,
      hullLengthM: 18.8,
      hullBeamM: 6.8,
      draftDepthM: 1.55,
      minSafeWaterDepthM: 1.75,
      canRent: false,
      rentalPriceGold: null,
      purchasePriceGold: 1850,
      repairCostPer10HpGold: 8,
      maxHullHp: 960,
      cargoCapacityKg: 2200,
      fishHoldCapacityKg: 420,
      cargoCrateSlots: 18,
      maxFreshWaterRations: 140,
      baseSpeedMps: 8.8,
      turnRateRadPerSec: 0.86,
      stormWaveResistance: 0.95,
      pirateDeterrenceScore: 96,
      ignoresDoldrumsAndHeadwind: true,
      propulsionMode: 'twin_steam_paddlewheels_and_auxiliary_sail',
      tags: ['seafaring_vessel', 'dwarven_ironclad', 'steam_paddle', 'ignores_headwind', 'heavy_freighter'],
      lore: '由铜砧矮人深炉工坊铆接黑铁装甲板打造的重型蒸汽明轮货船，中央高压燃煤锅炉驱动两侧八叶青铜明轮水车与双联黄铜烟囱，彻底无视远洋无风带与顶头逆风，是跨洋重矿与巨量贸易的海上移动堡垒。',
      deckStations: Object.freeze({
        helmsmanPos: Object.freeze({ x: 0.0, y: 2.10, z: 2.00 }),
        companionPositions: Object.freeze([
          Object.freeze({ x: -1.85, y: 1.38, z: 4.35 }),
          Object.freeze({ x: 1.85, y: 1.38, z: 4.35 }),
          Object.freeze({ x: 0.0, y: 1.42, z: -5.45 }),
        ]),
        bowPetLookoutPos: Object.freeze({ x: 0.0, y: 2.15, z: 8.10 }),
        cargoHoldCratePositions: Object.freeze(
          Array.from({ length: 18 }, (_, idx) => {
            const col = (idx % 3) - 1;
            const row = Math.floor(idx / 3);
            const zOff = row < 3 ? -6.2 + row * 1.25 : 3.6 + (row - 3) * 1.25;
            return Object.freeze({
              x: Number((col * 1.15).toFixed(2)),
              y: 1.32,
              z: Number(zOff.toFixed(2)),
            });
          })
        ),
      }),
    });
  }

  buildVessel3D(options = {}) {
    const materials = createMaritimeMaterialBundle(options.materials);
    const vs = this.voxelSize; // 0.14m
    const sx = 55;
    const sy = 82;
    const sz = 136;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = 27;

    sculptSteppedShipHull(vol, {
      cx,
      zStern: 4,
      zBow: 128,
      yKeel: 1,
      yDeck: 13,
      yBulwark: 17,
      maxHalfBeamVox: 19,
      hullTimberHex: 0x4a392c,
      keelTimberHex: 0x2f353e,
      deckPlankHex: 0x7b5d41,
      railTrimHex: 0xb0843c,
      ironcladArmorHex: 0x414854,
      sterncastleStartZ: 18,
      sterncastleRaiseVox: 3,
      forecastleEndZ: 112,
      forecastleRaiseVox: 3,
    });

    // Dwarven bronze ram bow & rune headlamp
    vol.box(cx - 2, 4, 127, cx + 2, 13, 133, 0xb8893c, MAT_METAL);
    buildStormMastLanternIntoVolume(vol, cx, 20, 127, 0xc79842, 0xffb347);

    // Central armored boiler house (z = 52..78) & elevated pilothouse bridge (z = 74..86)
    vol.box(cx - 9, 14, 52, cx + 9, 23, 78, 0x3b414c, MAT_METAL);
    vol.box(cx - 10, 23, 51, cx + 10, 24, 79, 0xa87d39, MAT_METAL);
    // Glowing coal furnace firebox grate on aft boiler bulkhead
    vol.box(cx - 4, 15, 51, cx + 4, 18, 52, 0xff6b24, MAT_EMISSIVE);
    // Elevated bridge deck
    vol.box(cx - 8, 24, 72, cx + 8, 25, 86, 0x6f5339, MAT_MATTE);
    vol.box(cx - 8, 26, 85, cx + 8, 28, 86, 0xa87d39, MAT_METAL);

    // Twin riveted brass smokestacks (x = cx - 4, cx + 4 at z = 63)
    for (const sxOff of [-4, 4]) {
      vol.cylinder(cx + sxOff, 63, 24, 54, 2.3, 2.1, 0xc49540, MAT_METAL);
      vol.cylinder(cx + sxOff, 63, 52, 55, 2.8, 2.8, 0x393f49, MAT_METAL);
      vol.set(cx + sxOff, 54, 63, 0xff8538, MAT_EMISSIVE);
    }

    // Port & Starboard armored paddlewheel sponson fenders (open below for paddlewheels)
    vol.box(2, 13, 54, 8, 21, 76, 0x3f4652, MAT_METAL);
    vol.box(2, 21, 55, 8, 22, 75, 0xb5883d, MAT_METAL);
    vol.carve(3, 4, 56, 7, 20, 74);

    vol.box(sx - 9, 13, 54, sx - 3, 21, 76, 0x3f4652, MAT_METAL);
    vol.box(sx - 9, 21, 55, sx - 3, 22, 75, 0xb5883d, MAT_METAL);
    vol.carve(sx - 8, 4, 56, sx - 4, 20, 74);

    // Fore auxiliary steadying mast (z = 102)
    vol.box(cx - 1, 13, 102, cx + 1, 66, 103, 0x4c535e, MAT_METAL);
    buildStormMastLanternIntoVolume(vol, cx, 67, 102, 0xc49540, 0xffce6b);

    // Twin armored rudders
    vol.box(cx - 5, 1, 1, cx - 5, 13, 3, 0x3c434e, MAT_METAL);
    vol.box(cx + 5, 1, 1, cx + 5, 13, 3, 0x3c434e, MAT_METAL);

    const root = new THREE.Group();
    root.name = 'Vessel_dwarven_steam_paddle_barge';

    const hullGroup = buildVoxelPartGroup(
      'SteamBargeHullAndBoiler',
      vol,
      vs,
      { x: -cx * vs, y: -11 * vs, z: -68 * vs },
      materials
    );
    root.add(hullGroup);

    // Port & Starboard rotatable 8-blade micro-voxel paddlewheels
    const portWheel = buildDwarvenPaddleWheelGroup(
      'SteamBargePortPaddleWheel',
      vs,
      9,
      5,
      0x3c434e,
      0xc2933f,
      0x7c5836,
      materials
    );
    portWheel.position.set((-cx + 5) * vs, (11 - 11) * vs + 0.12, (65 - 68) * vs);

    const starboardWheel = buildDwarvenPaddleWheelGroup(
      'SteamBargeStarboardPaddleWheel',
      vs,
      9,
      5,
      0x3c434e,
      0xc2933f,
      0x7c5836,
      materials
    );
    starboardWheel.position.set((sx - 6 - cx) * vs, (11 - 11) * vs + 0.12, (65 - 68) * vs);
    root.add(portWheel, starboardWheel);

    // Auxiliary storm steadying sail on foremast
    const auxSail = buildBillowedSquareSailGroup(
      'SteamBargeAuxSail',
      vs,
      21,
      20,
      4,
      0xd8cfc0,
      0xb58538,
      0x4c535e,
      materials
    );
    auxSail.position.set(0, (58 - 11) * vs, (102 - 68) * vs);
    root.add(auxSail);

    // Stepped micro-voxel steam puff cluster above twin smokestacks
    const steamVol = new MicroVoxelVolume(16, 10, 14);
    steamVol.ellipsoid(4, 4, 6, 3, 2, 3, 0xe9eef2, MAT_MATTE);
    steamVol.ellipsoid(11, 5, 7, 3, 2, 3, 0xe3e9ee, MAT_MATTE);
    steamVol.ellipsoid(8, 7, 4, 3, 2, 3, 0xf2f5f8, MAT_MATTE);
    const steamPuffGroup = buildVoxelPartGroup(
      'SteamBargeSmokePlume',
      steamVol,
      vs,
      { x: -8 * vs, y: 0, z: -7 * vs },
      materials
    );
    steamPuffGroup.position.set(0, (56 - 11) * vs, (63 - 68) * vs);
    root.add(steamPuffGroup);

    // Bridge brass helm wheel (gripRadius = 6 * 0.09 = 0.54m)
    const helmWheel = buildSteppedHelmWheelGroup(0.09, 6, 0x5c3e24, 0xd4a64a, materials);
    helmWheel.position.set(0, 3.06, 2.38);
    root.add(helmWheel);

    // Heavy dwarven anvil-fluke anchor
    const anchorGroup = buildSteppedIronAnchorGroup(0.12, 15, 0x39404a, 0xc2933f, materials);
    anchorGroup.position.set(2.15, 1.48, 7.15);
    root.add(anchorGroup);

    const cargoGroup = new THREE.Group();
    cargoGroup.name = 'SteamBargeCargoHold';
    const crateMeshes = this.deckStations.cargoHoldCratePositions.map((pos, idx) => {
      const c = buildSteppedCargoCrateGroup(0.10, idx + 1, materials);
      c.position.set(pos.x, pos.y, pos.z);
      c.visible = false;
      cargoGroup.add(c);
      return c;
    });
    root.add(cargoGroup);

    root.userData.vesselRig = {
      archetypeId: this.id,
      hullGroup,
      sails: [auxSail],
      helmWheel,
      oars: [],
      paddleWheels: [portWheel, starboardWheel],
      steamPuffGroup,
      anchorGroup,
      anchorRestY: 1.48,
      cargoGroup,
      crateMeshes,
      deckStations: this.deckStations,
    };
    return root;
  }
}

export const SEAFARING_VESSEL_ARCHETYPE_INSTANCES = Object.freeze({
  coastal_wooden_skiff: new CoastalWoodenSkiffArchetype(),
  lateen_merchant_cutter: new LateenMerchantCutterArchetype(),
  twin_mast_armed_caravel: new TwinMastArmedCaravelArchetype(),
  dwarven_steam_paddle_barge: new DwarvenSteamPaddleBargeArchetype(),
});

export const SEAFARING_VESSELS_CATALOG = freezeDualLookupCatalog(
  Object.values(SEAFARING_VESSEL_ARCHETYPE_INSTANCES).map((arch) => ({
    id: arch.id,
    name: arch.name,
    nameZh: arch.name,
    nameEn: arch.nameEn,
    vesselClass: arch.vesselClass,
    voxelSize: arch.voxelSize,
    hullLengthM: arch.hullLengthM,
    hullBeamM: arch.hullBeamM,
    draftDepthM: arch.draftDepthM,
    minSafeWaterDepthM: arch.minSafeWaterDepthM,
    canRent: arch.canRent,
    rentalPriceGold: arch.rentalPriceGold,
    purchasePriceGold: arch.purchasePriceGold,
    repairCostPer10HpGold: arch.repairCostPer10HpGold,
    maxHullHp: arch.maxHullHp,
    cargoCapacityKg: arch.cargoCapacityKg,
    fishHoldCapacityKg: arch.fishHoldCapacityKg,
    cargoCrateSlots: arch.cargoCrateSlots,
    maxFreshWaterRations: arch.maxFreshWaterRations,
    baseSpeedMps: arch.baseSpeedMps,
    turnRateRadPerSec: arch.turnRateRadPerSec,
    stormWaveResistance: arch.stormWaveResistance,
    pirateDeterrenceScore: arch.pirateDeterrenceScore,
    ignoresDoldrumsAndHeadwind: arch.ignoresDoldrumsAndHeadwind,
    propulsionMode: arch.propulsionMode,
    deckStations: arch.deckStations,
    hullProfile: createHullProfile(arch),
    tags: Object.freeze([...arch.tags]),
    lore: arch.lore,
  }))
);

export const SEAFARING_VESSELS_BY_ID = Object.freeze(
  Object.fromEntries(SEAFARING_VESSELS_CATALOG.map((v) => [v.id, v]))
);

export function buildSeafaringVessel3D(vesselId, options = {}) {
  const arch = SEAFARING_VESSEL_ARCHETYPE_INSTANCES[vesselId];
  if (!arch) {
    throw new Error(`[MaritimeSeafaringAndShips3D] Unknown vessel archetype "${vesselId}"`);
  }
  return arch.buildVessel3D(options);
}

/* ============================================================================
 * 5. Six Southern & Western Coastal Harbor Wharves & Dockmaster NPCs
 * ========================================================================== */

export const SIX_COASTAL_HARBOR_WHARVES = freezeDualLookupCatalog([
  {
    id: 'harbor_01_seagull_estuary_port',
    nameZh: '白鸥海湾王家商港码头',
    nameEn: 'Seagull Estuary Royal Harbor Wharf',
    coastSector: 'southern_coast',
    polityId: 'kingdom_morningstar',
    linkedSettlementNameZh: '白鸥海湾港镇',
    x: 320,
    y: SEA_LEVEL_Y,
    z: 746,
    seawardYaw: 0.0,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'lateen_merchant_cutter', 'twin_mast_armed_caravel']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_harold_saltbeard',
      nameZh: '老港务官哈罗德',
      titleZh: '白鸥王家船坞港务官',
      greetingZh: '海风正顺，冒险者！要租双桨木舢板去近湾垂钓，还是置办一艘三角帆商船直奔南洋珊瑚环礁？所有船契、修船麻絮与防败血腌柠檬都在我这本港务册上当面结清。',
    }),
    localExportCommodityId: 'harbor_morningstar_spiced_ale_cask',
    demandedIslandImports: Object.freeze([
      'maritime_rainbow_sea_pearl',
      'maritime_brine_gilded_spice_chest',
      'maritime_albatross_guano_sack',
    ]),
  },
  {
    id: 'harbor_02_coralwatch_emerald_wharf',
    nameZh: '珊瑚望海翠环木栈港',
    nameEn: 'Coralwatch Emerald-Bough Timber Wharf',
    coastSector: 'southeastern_coast',
    polityId: 'concord_emerald_bough',
    linkedSettlementNameZh: '珊瑚望海商埠',
    x: 880,
    y: SEA_LEVEL_Y,
    z: 754,
    seawardYaw: 0.12,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'lateen_merchant_cutter']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_lyra_tidestar',
      nameZh: '潮星港务司莉拉',
      titleZh: '翠环海港领航与船坞司',
      greetingZh: '潮汐与星辰都在低语。若你要远航东南白垩鸟崖或珍珠环礁，记得在栈桥补足淡水桶与柠檬干粮，再走到船舷旁解缆起航。',
    }),
    localExportCommodityId: 'harbor_emerald_resin_caulk_crate',
    demandedIslandImports: Object.freeze([
      'maritime_moonstone_astrolabe_shard',
      'maritime_rainbow_sea_pearl',
      'maritime_volcanic_brimstone_crystal',
    ]),
  },
  {
    id: 'harbor_03_bellchannel_free_anchorage',
    nameZh: '圣钟海峡自由锚地栈桥',
    nameEn: 'Bell-Channel Free League Anchorage Pier',
    coastSector: 'south_central_coast',
    polityId: 'kingdom_morningstar',
    linkedSettlementNameZh: '圣钟海口商驿',
    x: -180,
    y: SEA_LEVEL_Y,
    z: 822,
    seawardYaw: 0.0,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'lateen_merchant_cutter', 'twin_mast_armed_caravel']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_barnaby_ropehand',
      nameZh: '断锚港务长巴纳比',
      titleZh: '自由海商联盟栈桥长',
      greetingZh: '正南方三百多米外就是断崖古灯塔孤岛，再往南便是黄金沉船暗礁区！想捞古海图和盐渍香料箱，没艘结实船壳可回不来！',
    }),
    localExportCommodityId: 'harbor_salted_herring_ration_barrel',
    demandedIslandImports: Object.freeze([
      'maritime_brine_gilded_spice_chest',
      'maritime_smuggler_ambergris_cask',
      'maritime_volcanic_brimstone_crystal',
    ]),
  },
  {
    id: 'harbor_04_warmbay_copperanvil_foundry_pier',
    nameZh: '暖湾矮人铁栈煤港',
    nameEn: 'Warmbay Copperanvil Ironclad Coaling Pier',
    coastSector: 'southwestern_coast',
    polityId: 'commonwealth_copperanvil',
    linkedSettlementNameZh: '黑曜锤港埠',
    x: -760,
    y: SEA_LEVEL_Y,
    z: 814,
    seawardYaw: 0.18,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'dwarven_steam_paddle_barge', 'twin_mast_armed_caravel']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_thorek_brasswheel',
      nameZh: '铜轮港务官托雷克',
      titleZh: '铜砧远洋蒸汽船坞总管',
      greetingZh: '风帆看老天脸色，咱们矮人的铁甲明轮蒸汽船只认炉膛里的精洗无烟煤！不管无风带还是顶头逆风，明轮一转照样满载矿石劈浪前行！',
    }),
    localExportCommodityId: 'harbor_dwarven_boiler_ingot_crate',
    demandedIslandImports: Object.freeze([
      'maritime_volcanic_brimstone_crystal',
      'maritime_brine_gilded_spice_chest',
      'maritime_moonstone_astrolabe_shard',
    ]),
  },
  {
    id: 'harbor_05_sunset_cove_west_jetty',
    nameZh: '落日西湾礁石长栈',
    nameEn: 'Sunset Cove Western Reef Jetty',
    coastSector: 'western_coast',
    polityId: 'marches_ironthorn',
    linkedSettlementNameZh: '西风望海戍堡',
    x: -1068,
    y: SEA_LEVEL_Y,
    z: 520,
    seawardYaw: -Math.PI * 0.5,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'lateen_merchant_cutter']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_mira_westwind',
      nameZh: '西风领航官米拉',
      titleZh: '西洋航道灯标港务官',
      greetingZh: '从这儿朝正西驶出四百米外，浓雾里藏着古精灵的航海星盘遗迹岛。检查好船壳吃水与淡水储备，别在暗礁浅滩莽撞冲滩。',
    }),
    localExportCommodityId: 'harbor_westmarch_tarred_cordage_bale',
    demandedIslandImports: Object.freeze([
      'maritime_moonstone_astrolabe_shard',
      'maritime_smuggler_ambergris_cask',
      'maritime_albatross_guano_sack',
    ]),
  },
  {
    id: 'harbor_06_mistcape_northwest_wharf',
    nameZh: '雾角西海捕鲸古码头',
    nameEn: 'Mistcape Western Whaling Wharf',
    coastSector: 'upper_western_coast',
    polityId: 'marches_ironthorn',
    linkedSettlementNameZh: '雾角渔港村',
    x: -1194,
    y: SEA_LEVEL_Y,
    z: 240,
    seawardYaw: -Math.PI * 0.5,
    defaultMooredVessels: Object.freeze(['coastal_wooden_skiff', 'twin_mast_armed_caravel']),
    dockmaster: Object.freeze({
      npcId: 'dockmaster_garrick_harpoon',
      nameZh: '老鱼叉港务长加里克',
      titleZh: '雾角远洋渔业与船坞长',
      greetingZh: '西洋冷水域常有巨鲸伴航喷水，也是钓蓝鳍金枪鱼与银吻剑鱼的宝地！若在远海船板受损，可去西边老伊什梅尔的浮木补给栈岛歇脚。',
    }),
    localExportCommodityId: 'harbor_smoked_whale_oil_lantern_case',
    demandedIslandImports: Object.freeze([
      'maritime_smuggler_ambergris_cask',
      'maritime_rainbow_sea_pearl',
      'maritime_albatross_guano_sack',
    ]),
  },
]);

/* ============================================================================
 * 6. Eight Causal Offshore Islands, Reefs & Maritime Trade Cargo Catalogs
 * ========================================================================== */

export const MARITIME_SPECIALTY_CARGO_CATALOG = freezeDualLookupCatalog([
  {
    id: 'maritime_rainbow_sea_pearl',
    nameZh: '南洋虹彩珍珠母贝匣',
    nameEn: 'South-Sea Rainbow Mother-of-Pearl Coffer',
    sourceIslandId: 'island_02_coral_atoll_pearl_lagoon',
    baseAcquireCostGold: 68,
    mainlandBaseSellGold: 124,
    unitWeightKg: 18,
    maxHarvestPerVoyage: 4,
  },
  {
    id: 'maritime_brine_gilded_spice_chest',
    nameZh: '沉船盐渍金纹香料货箱',
    nameEn: 'Sunken Galleon Brine-Sealed Gilded Spice Chest',
    sourceIslandId: 'island_03_sunken_golden_galleon_reef',
    baseAcquireCostGold: 0,
    salvageStaminaCost: 1,
    mainlandBaseSellGold: 138,
    unitWeightKg: 32,
    maxHarvestPerVoyage: 3,
  },
  {
    id: 'item_ancient_nautical_star_chart',
    nameZh: '黄金商船羊皮古海图',
    nameEn: 'Ancient Gilded-Galleon Parchment Nautical Chart',
    sourceIslandId: 'island_03_sunken_golden_galleon_reef',
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 165,
    unitWeightKg: 4,
    maxHarvestPerVoyage: 1,
  },
  {
    id: 'maritime_smuggler_ambergris_cask',
    nameZh: '溶洞灰琥珀龙涎香桶',
    nameEn: 'Sea-Cave Smuggler Grey Ambergris Cask',
    sourceIslandId: 'island_04_sea_cave_smuggler_cove',
    baseAcquireCostGold: 85,
    mainlandBaseSellGold: 154,
    unitWeightKg: 24,
    maxHarvestPerVoyage: 4,
  },
  {
    id: 'maritime_volcanic_brimstone_crystal',
    nameZh: '黑沙海底火山纯硫晶箱',
    nameEn: 'Volcanic Black-Sand Geothermal Brimstone Crate',
    sourceIslandId: 'island_05_volcanic_hotspring_blacksand',
    baseAcquireCostGold: 42,
    mainlandBaseSellGold: 86,
    unitWeightKg: 35,
    maxHarvestPerVoyage: 5,
  },
  {
    id: 'maritime_albatross_guano_sack',
    nameZh: '白垩崖信天翁灵肥麻袋',
    nameEn: 'Chalk-Cliff Albatross Alchemical Guano Sack',
    sourceIslandId: 'island_06_chalk_cliff_seabird_roost',
    baseAcquireCostGold: 28,
    mainlandBaseSellGold: 62,
    unitWeightKg: 26,
    maxHarvestPerVoyage: 6,
  },
  {
    id: 'maritime_moonstone_astrolabe_shard',
    nameZh: '月长石航海星盘芯',
    nameEn: 'Ancient Elven Moonstone Astrolabe Core',
    sourceIslandId: 'island_07_mist_elven_astrolabe_ruins',
    baseAcquireCostGold: 95,
    mainlandBaseSellGold: 176,
    unitWeightKg: 14,
    maxHarvestPerVoyage: 2,
  },
  {
    id: 'harbor_morningstar_spiced_ale_cask',
    nameZh: '晨星王港肉桂麦酒桶',
    nameEn: 'Morningstar Harbor Spiced Ale Barrel',
    sourceHarborId: 'harbor_01_seagull_estuary_port',
    baseAcquireCostGold: 52,
    mainlandBaseSellGold: 78,
    unitWeightKg: 28,
    maxHarvestPerVoyage: 10,
  },
  {
    id: 'harbor_emerald_resin_caulk_crate',
    nameZh: '翠环灵松防水船胶箱',
    nameEn: 'Emerald-Bough Pine Resin Caulking Crate',
    sourceHarborId: 'harbor_02_coralwatch_emerald_wharf',
    baseAcquireCostGold: 58,
    mainlandBaseSellGold: 88,
    unitWeightKg: 25,
    maxHarvestPerVoyage: 10,
  },
  {
    id: 'harbor_salted_herring_ration_barrel',
    nameZh: '圣钟海盐腌鲱鱼木桶',
    nameEn: 'Bell-Channel Sea-Salt Herring Barrel',
    sourceHarborId: 'harbor_03_bellchannel_free_anchorage',
    baseAcquireCostGold: 38,
    mainlandBaseSellGold: 59,
    unitWeightKg: 24,
    maxHarvestPerVoyage: 12,
  },
  {
    id: 'harbor_dwarven_boiler_ingot_crate',
    nameZh: '耐蚀青铜船用铆锭箱',
    nameEn: 'Copperanvil Naval Bronze Rivet & Ingot Crate',
    sourceHarborId: 'harbor_04_warmbay_copperanvil_foundry_pier',
    baseAcquireCostGold: 92,
    mainlandBaseSellGold: 140,
    unitWeightKg: 45,
    maxHarvestPerVoyage: 12,
  },
  {
    id: 'harbor_westmarch_tarred_cordage_bale',
    nameZh: '西境焦油大麻缆绳捆',
    nameEn: 'Westmarch Tarred Hemp Cordage Bale',
    sourceHarborId: 'harbor_05_sunset_cove_west_jetty',
    baseAcquireCostGold: 44,
    mainlandBaseSellGold: 68,
    unitWeightKg: 22,
    maxHarvestPerVoyage: 10,
  },
  {
    id: 'harbor_smoked_whale_oil_lantern_case',
    nameZh: '雾角精炼防风鲸油灯箱',
    nameEn: 'Mistcape Refined Storm-Lantern Oil Case',
    sourceHarborId: 'harbor_06_mistcape_northwest_wharf',
    baseAcquireCostGold: 64,
    mainlandBaseSellGold: 98,
    unitWeightKg: 26,
    maxHarvestPerVoyage: 10,
  },
  // V19 Pelagic Eight-Island Ecological & Salvage Specialties -> Mainland Luthier, 3-Story Restaurant & Royal Auction House
  {
    id: 'pelagic_wind_seasoned_spruce_soundboard',
    nameZh: '海风陈化云杉音板木',
    nameEn: 'Three-Year Sea-Wind Seasoned Spruce Luthier Soundboard',
    sourceIslandId: 'island_01_cliff_lighthouse_islet',
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop', 'royal_auction_house']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 118,
    unitWeightKg: 12,
    maxHarvestPerVoyage: 3,
  },
  {
    id: 'golden_sea_urchin_roe',
    nameZh: '珊瑚礁紫棘海胆黄',
    nameEn: 'Coral-Atoll Purple Spiny Sea-Urchin Golden Roe',
    sourceIslandId: 'island_02_coral_atoll_pearl_lagoon',
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant']),
    culinaryDishUnlockId: 'v19_sea_08_sea_urchin_sashimi_boat',
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 76,
    unitWeightKg: 6,
    maxHarvestPerVoyage: 5,
  },
  {
    id: 'prime_plump_coconut_crab_meat',
    nameZh: '环礁巨钳椰子蟹腿肉',
    nameEn: 'Atoll Giant Pincer Coconut-Crab Leg Meat',
    sourceIslandId: 'island_02_coral_atoll_pearl_lagoon',
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 84,
    unitWeightKg: 9,
    maxHarvestPerVoyage: 4,
  },
  {
    id: 'salvaged_unidentified_pelagic_relic',
    nameZh: '沉船未鉴定古遗物',
    nameEn: 'Low-Tide Salvaged Unidentified Pelagic Relic',
    sourceIslandId: 'island_03_sunken_golden_galleon_reef',
    downstreamMainlandVenues: Object.freeze(['royal_auction_house']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 188,
    unitWeightKg: 10,
    maxHarvestPerVoyage: 2,
  },
  {
    id: 'smuggler_aged_black_rum_keg',
    nameZh: '封蜡陈年黑朗姆酒桶',
    nameEn: 'Sea-Cave Wax-Sealed Aged Black Rum Keg',
    sourceIslandId: 'island_04_sea_cave_smuggler_cove',
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant', 'royal_auction_house']),
    baseAcquireCostGold: 36,
    mainlandBaseSellGold: 82,
    unitWeightKg: 16,
    maxHarvestPerVoyage: 4,
  },
  {
    id: 'volcanic_natural_pumice_stone',
    nameZh: '黑礁天然多孔浮石箱',
    nameEn: 'Volcanic Black-Reef Natural Porous Pumice Crate',
    sourceIslandId: 'island_05_volcanic_hotspring_blacksand',
    downstreamMainlandVenues: Object.freeze(['timber_stone_building_material_yard', 'alchemy_and_metallurgy_guild']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 66,
    unitWeightKg: 15,
    maxHarvestPerVoyage: 5,
  },
  {
    id: 'pelagic_albatross_wind_pinion',
    nameZh: '信天翁落羽白垩粉匣',
    nameEn: 'Chalk-Cliff Molted Albatross Pinion & Pure Chalk Coffer',
    sourceIslandId: 'island_06_chalk_cliff_seabird_roost',
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop', 'alchemy_and_metallurgy_guild']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 64,
    unitWeightKg: 8,
    maxHarvestPerVoyage: 5,
  },
  {
    id: 'elven_astral_silver_string_filament',
    nameZh: '星辉银弦共鸣晶丝',
    nameEn: 'Ancient Elven Astral Silver Harp-String Filament',
    sourceIslandId: 'island_07_mist_elven_astrolabe_ruins',
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop', 'royal_auction_house']),
    baseAcquireCostGold: 0,
    mainlandBaseSellGold: 162,
    unitWeightKg: 5,
    maxHarvestPerVoyage: 2,
  },
  {
    id: 'seasoned_whalebone_bridge_blank',
    nameZh: '海风陈化鲸骨琴码坯料',
    nameEn: 'Sea-Cured Bleached Whalebone Luthier Bridge Blank',
    sourceIslandId: 'island_08_whaler_driftwood_supply_cay',
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop']),
    baseAcquireCostGold: 18,
    mainlandBaseSellGold: 74,
    unitWeightKg: 7,
    maxHarvestPerVoyage: 4,
  },
  {
    id: 'pelagic_cold_smoked_tuna_cask',
    nameZh: '果木冷熏金枪鱼腹桶',
    nameEn: 'Driftwood-Cay Applewood Cold-Smoked Bluefin Toro Cask',
    sourceIslandId: 'island_08_whaler_driftwood_supply_cay',
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant']),
    baseAcquireCostGold: 32,
    mainlandBaseSellGold: 88,
    unitWeightKg: 14,
    maxHarvestPerVoyage: 4,
  },
]);

export const PELAGIC_DEEP_SEA_FISH_CATALOG = freezeDualLookupCatalog([
  {
    id: 'pelagic_bluefin_tuna',
    nameZh: '远洋蓝鳍金枪鱼',
    nameEn: 'Pelagic Bluefin Tuna',
    rarity: 'rare',
    avgWeightKg: 24.0,
    baseSellGold: 54,
    culinaryYieldIngredientId: 'ing_pelagic_bluefin_toro',
    primaryHueHex: 0x285580,
    bellyHueHex: 0xd9e4ec,
  },
  {
    id: 'pelagic_silver_swordfish',
    nameZh: '银吻长剑鱼',
    nameEn: 'Silver-Bill Pelagic Swordfish',
    rarity: 'epic',
    avgWeightKg: 32.0,
    baseSellGold: 78,
    culinaryYieldIngredientId: 'ing_swordfish_steak_cut',
    primaryHueHex: 0x486e8e,
    bellyHueHex: 0xe6eef4,
  },
  {
    id: 'pelagic_abyssal_giant_octopus',
    nameZh: '深海巨型章鱼',
    nameEn: 'Abyssal Giant Pelagic Octopus',
    rarity: 'legendary',
    avgWeightKg: 44.0,
    baseSellGold: 112,
    culinaryYieldIngredientId: 'ing_giant_octopus_tentacle',
    primaryHueHex: 0x8c3b38,
    bellyHueHex: 0xd6967c,
  },
]);

export const OFFSHORE_ISLANDS_AND_REEFS = freezeDualLookupCatalog([
  {
    id: 'island_01_cliff_lighthouse_islet',
    index: 1,
    nameZh: '断崖古灯塔孤岛',
    nameEn: 'Crag-Cliff Ancient Lighthouse Islet',
    oceanRegion: 'southern_ocean',
    archetype: 'cliff_lighthouse_islet',
    x: -240,
    y: SEA_LEVEL_Y,
    z: 1120,
    islandRadiusM: 28.0,
    anchorageRadiusM: 54.0,
    minApproachDraftM: 0.4,
    anchoragePoint: Object.freeze({ x: -240, y: SEA_LEVEL_Y, z: 1084 }),
    landingBeachPos: Object.freeze({ x: -240, y: SEA_LEVEL_Y + 0.65, z: 1096 }),
    residentNpc: Object.freeze({
      npcId: 'npc_old_keeper_orion',
      nameZh: '守塔老水手奥里安',
      roleZh: '孤岛古灯塔守望人',
      posOffset: Object.freeze({ x: 2.5, y: 5.4, z: -3.0 }),
      dialogueZh: '这盏鲸油透镜灯火在南洋亮了四十年。往东南偏东驶向 (180, 1290) 的黑齿暗礁，那里沉着昔日王室的黄金香料大帆船，切记先收帆抛锚再下潜打捞！',
    }),
    specialtyCargoId: 'item_ancient_nautical_star_chart',
    canLandOnFoot: true,
    loreZh: '南洋怒涛中拔海而起的玄武岩断崖孤岛，石阶盘旋通向风化花岗岩古灯塔，守塔老水手奥里安常年在此为远航船只指引暗礁航道。',
  },
  {
    id: 'island_02_coral_atoll_pearl_lagoon',
    index: 2,
    nameZh: '珊瑚环礁珍珠浅湾',
    nameEn: 'Coral Atoll Pearl Lagoon',
    oceanRegion: 'southeastern_warm_sea',
    archetype: 'coral_atoll_lagoon',
    x: 640,
    y: SEA_LEVEL_Y,
    z: 1140,
    islandRadiusM: 34.0,
    anchorageRadiusM: 60.0,
    minApproachDraftM: 0.4,
    anchoragePoint: Object.freeze({ x: 640, y: SEA_LEVEL_Y, z: 1098 }),
    landingBeachPos: Object.freeze({ x: 640, y: SEA_LEVEL_Y + 0.55, z: 1112 }),
    residentNpc: null,
    specialtyCargoId: 'maritime_rainbow_sea_pearl',
    canLandOnFoot: true,
    loreZh: '由白沙浅滩与鹿角红珊围合的翡翠色温暖泻湖，清澈浅湾内栖息着孕育南洋虹彩海珠的巨型砗磲母贝。',
  },
  {
    id: 'island_03_sunken_golden_galleon_reef',
    index: 3,
    nameZh: '沉没黄金商船暗礁区',
    nameEn: 'Sunken Golden Galleon Jagged Reefs',
    oceanRegion: 'deep_southern_reefs',
    archetype: 'sunken_galleon_reef',
    x: 180,
    y: SEA_LEVEL_Y,
    z: 1290,
    islandRadiusM: 30.0,
    anchorageRadiusM: 58.0,
    minApproachDraftM: 0.45,
    anchoragePoint: Object.freeze({ x: 180, y: SEA_LEVEL_Y, z: 1252 }),
    landingBeachPos: Object.freeze({ x: 184, y: SEA_LEVEL_Y + 0.60, z: 1278 }),
    residentNpc: null,
    specialtyCargoId: 'maritime_brine_gilded_spice_chest',
    secondarySalvageId: 'item_ancient_nautical_star_chart',
    requiresAnchoredSalvage: true,
    canLandOnFoot: true,
    loreZh: '黑曜礁牙刺破海面的险峻暗礁群，一艘倾斜折断的镀金远洋大商船卡在礁盘裂隙间，抛锚后可打捞羊皮古海图与蜡封完好的盐渍香料货箱。',
  },
  {
    id: 'island_04_sea_cave_smuggler_cove',
    index: 4,
    nameZh: '海蚀溶洞走私者藏船湾',
    nameEn: 'Sea-Cave Smuggler Hidden Cove',
    oceanRegion: 'southwestern_sea_stacks',
    archetype: 'sea_erosion_smuggler_cove',
    x: -820,
    y: SEA_LEVEL_Y,
    z: 1160,
    islandRadiusM: 32.0,
    anchorageRadiusM: 58.0,
    minApproachDraftM: 0.38,
    anchoragePoint: Object.freeze({ x: -820, y: SEA_LEVEL_Y, z: 1122 }),
    landingBeachPos: Object.freeze({ x: -820, y: SEA_LEVEL_Y + 0.62, z: 1146 }),
    residentNpc: Object.freeze({
      npcId: 'npc_cove_broker_vesper',
      nameZh: '暗潮账房维斯帕',
      roleZh: '海蚀洞窟黑市货栈行商',
      posOffset: Object.freeze({ x: -3.2, y: 1.5, z: 2.0 }),
      dialogueZh: '能找到这道海蚀石拱门的舵手都是行家。吃水浅的木舢板甚至能直接划进洞腹，我这儿的灰琥珀龙涎香运回大陆王港能赚翻倍差价！',
    }),
    specialtyCargoId: 'maritime_smuggler_ambergris_cask',
    canLandOnFoot: true,
    loreZh: '被巨浪掏空的石灰岩海蚀穹顶溶洞，洞内悬挑木栈道上堆满走私朗姆酒桶与稀世灰琥珀龙涎香。',
  },
  {
    id: 'island_05_volcanic_hotspring_blacksand',
    index: 5,
    nameZh: '火山温泉黑沙岛',
    nameEn: 'Volcanic Hot-Spring Black-Sand Island',
    oceanRegion: 'southwestern_volcanic_trench',
    archetype: 'volcanic_hotspring_blacksand',
    x: -1360,
    y: SEA_LEVEL_Y,
    z: 960,
    islandRadiusM: 34.0,
    anchorageRadiusM: 62.0,
    minApproachDraftM: 0.5,
    anchoragePoint: Object.freeze({ x: -1320, y: SEA_LEVEL_Y, z: 942 }),
    landingBeachPos: Object.freeze({ x: -1336, y: SEA_LEVEL_Y + 0.65, z: 952 }),
    residentNpc: null,
    specialtyCargoId: 'maritime_volcanic_brimstone_crystal',
    restoresPartyVitalsOnSoak: true,
    canLandOnFoot: true,
    loreZh: '由海底地热喷发堆叠而成的黑曜细沙火山岛，半山腰分布着冒着袅袅白雾的翠蓝硫磺温泉池，可洗去船员远航疲惫并采集高纯度火山硫晶。',
  },
  {
    id: 'island_06_chalk_cliff_seabird_roost',
    index: 6,
    nameZh: '远洋海鸟栖息白垩崖岛',
    nameEn: 'Pelagic Seabird Chalk-Cliff Roost Island',
    oceanRegion: 'southeastern_pelagic_shelf',
    archetype: 'chalk_cliff_seabird_roost',
    x: 1080,
    y: SEA_LEVEL_Y,
    z: 1110,
    islandRadiusM: 29.0,
    anchorageRadiusM: 55.0,
    minApproachDraftM: 0.45,
    anchoragePoint: Object.freeze({ x: 1080, y: SEA_LEVEL_Y, z: 1072 }),
    landingBeachPos: Object.freeze({ x: 1076, y: SEA_LEVEL_Y + 0.62, z: 1086 }),
    residentNpc: null,
    specialtyCargoId: 'maritime_albatross_guano_sack',
    canLandOnFoot: true,
    loreZh: '如白雪屏风般矗立在碧海之上的白垩岩台地孤岛，成千上万只远洋信天翁与海鹦在此筑巢，崖顶沉积的灵肥是大陆农庄千金难求的沃土秘宝。',
  },
  {
    id: 'island_07_mist_elven_astrolabe_ruins',
    index: 7,
    nameZh: '迷雾古星盘遗迹岛',
    nameEn: 'Mist-Shrouded Elven Celestial Astrolabe Ruin Island',
    oceanRegion: 'far_western_mist_sea',
    archetype: 'elven_astrolabe_ruins',
    x: -1480,
    y: SEA_LEVEL_Y,
    z: 620,
    islandRadiusM: 32.0,
    anchorageRadiusM: 60.0,
    minApproachDraftM: 0.5,
    anchoragePoint: Object.freeze({ x: -1438, y: SEA_LEVEL_Y, z: 620 }),
    landingBeachPos: Object.freeze({ x: -1454, y: SEA_LEVEL_Y + 0.68, z: 620 }),
    residentNpc: null,
    specialtyCargoId: 'maritime_moonstone_astrolabe_shard',
    grantsNavigationWindBonus: 0.08,
    canLandOnFoot: true,
    loreZh: '西洋薄雾深处环列着白色大理石残柱的古精灵圣岛，中央青铜与月长石交织的巨型立体航海星盘至今仍随星象缓缓自转。',
  },
  {
    id: 'island_08_whaler_driftwood_supply_cay',
    index: 8,
    nameZh: '远洋捕鲸浮木栈岛',
    nameEn: 'Pelagic Whaler & Old Fisherman Driftwood Supply Cay',
    oceanRegion: 'northwestern_pelagic_grounds',
    archetype: 'whaler_driftwood_supply_cay',
    x: -1460,
    y: SEA_LEVEL_Y,
    z: 310,
    islandRadiusM: 27.0,
    anchorageRadiusM: 54.0,
    minApproachDraftM: 0.4,
    anchoragePoint: Object.freeze({ x: -1422, y: SEA_LEVEL_Y, z: 310 }),
    landingBeachPos: Object.freeze({ x: -1436, y: SEA_LEVEL_Y + 0.72, z: 310 }),
    residentNpc: Object.freeze({
      npcId: 'npc_old_whaler_ishmael',
      nameZh: '老捕鲸人伊什梅尔',
      roleZh: '远洋浮木栈岛补给与修船匠',
      posOffset: Object.freeze({ x: 3.0, y: 1.4, z: 1.5 }),
      dialogueZh: '在西洋深海漂久了吧？把船抛锚靠稳，我这儿有雨水桶、腌柠檬干粮与补船焦油板，你若钓到了蓝鳍金枪鱼或大章鱼，我也按高价收！',
    }),
    offersMidOceanResupplyAndRepair: true,
    specialtyCargoId: 'maritime_smuggler_ambergris_cask',
    canLandOnFoot: true,
    loreZh: '由巨鲸肋骨拱门、粗大浮木桩与熏鱼棚架搭建在远洋浅礁上的海上驿站，老捕鲸人伊什梅尔在此为远航船队提供宝贵的中途修船与淡水补给。',
  },
].map((isl) => {
  const auth = PELAGIC_EIGHT_ISLANDS_BY_ID[isl.id];
  return {
    ...isl,
    islandId: isl.id,
    legacyPlatformId: CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP[isl.id] || null,
    landingAnchorPos: auth ? auth.landingAnchorPos : isl.landingBeachPos,
    returnEmbarkAnchorPos: auth ? auth.returnEmbarkAnchorPos : isl.landingBeachPos,
    homeReturnHarborId: auth ? auth.homeReturnHarborId : 'harbor_01_seagull_estuary_port',
    returnVoyageRoute: auth ? auth.returnVoyageRoute : null,
    explorationMarkers: auth ? auth.explorationMarkers : Object.freeze([]),
  };
}));

export const OFFSHORE_ISLANDS_BY_ID = Object.freeze(
  Object.fromEntries(OFFSHORE_ISLANDS_AND_REEFS.map((isl) => [isl.id, isl]))
);

/**
 * V19 Causal Ecological & Salvage Resource Nodes across all 8 Non-Overlapping Pelagic Islands.
 * Directly feeds Mainland Celestial Luthier Workshops, Three-Story Grand Restaurants,
 * Royal Auction Houses, Metallurgy/Alchemy Guilds, and Building-Material Yards.
 */
export const PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG = freezeDualLookupCatalog([
  // Island 01: Crag-Cliff Lighthouse Islet
  {
    id: 'node_lighthouse_wind_seasoned_spruce',
    islandId: 'island_01_cliff_lighthouse_islet',
    nameZh: '背风崖陈化云杉木架',
    localOffset: Object.freeze({ x: -4.5, y: 5.2, z: -2.0 }),
    yieldItemId: 'pelagic_wind_seasoned_spruce_soundboard',
    yieldNameZh: '三年海风风干云杉音板木',
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop', 'royal_auction_house']),
    harvestLoreZh: '守塔老水手奥里安在背风石檐下架起风干三载的高寒云杉板，盐雾洗尽油脂后木纹致密通透，是天籁乐器坊梦寐以求的顶级音板琴材。',
  },
  // Island 02: Coral Atoll Pearl Lagoon
  {
    id: 'node_atoll_purple_sea_urchin_bed',
    islandId: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '泻湖红珊海胆礁盘',
    localOffset: Object.freeze({ x: -3.6, y: 0.4, z: 2.2 }),
    yieldItemId: 'golden_sea_urchin_roe',
    yieldNameZh: '珊瑚礁紫棘海胆黄',
    minYieldQty: 2,
    maxYieldQty: 3,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant']),
    harvestLoreZh: '清澈温暖的环礁浅水里簇拥着紫黑长棘海胆，撬开后金黄饱满的海胆黄甘甜如凝脂，正是王都三层大酒楼桧木刺身船的镇店头牌主料。',
  },
  {
    id: 'node_atoll_giant_coconut_crab_burrow',
    islandId: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '椰林巨钳椰子蟹穴',
    localOffset: Object.freeze({ x: 4.8, y: 0.8, z: -1.8 }),
    yieldItemId: 'prime_plump_coconut_crab_meat',
    yieldNameZh: '环礁巨钳椰子蟹腿肉',
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['three_story_grand_restaurant']),
    harvestLoreZh: '栖息在环礁椰林珊瑚洞穴中的紫甲巨钳椰子蟹，雪白蟹腿肉带着淡淡椰奶清甜。',
  },
  {
    id: 'node_atoll_rainbow_pearl_oyster',
    islandId: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '深潭虹彩珍珠母贝床',
    localOffset: Object.freeze({ x: 0.8, y: 0.2, z: 3.6 }),
    yieldItemId: 'maritime_rainbow_sea_pearl',
    yieldNameZh: '南洋虹彩珍珠母贝匣',
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['royal_auction_house', 'tailor_and_jewelry_boutique']),
    harvestLoreZh: '砗磲母贝内壁流转粉青虹彩，既可镶嵌华贵礼服与手风琴圆键，亦是皇家拍卖行竞价奇珍。',
  },
  // Island 03: Sunken Golden Galleon Reef (Low-Tide / Anchored Salvage)
  {
    id: 'node_sunken_galleon_low_tide_hold',
    islandId: 'island_03_sunken_golden_galleon_reef',
    nameZh: '沉船镀金尾舱打捞点',
    localOffset: Object.freeze({ x: 3.2, y: 0.3, z: 1.5 }),
    yieldItemId: 'item_ancient_nautical_star_chart',
    yieldNameZh: '受潮封蜡古航海星图',
    bonusYieldIds: Object.freeze(['maritime_brine_gilded_spice_chest', 'salvaged_unidentified_pelagic_relic']),
    minYieldQty: 1,
    maxYieldQty: 1,
    maxUsesPerVoyage: 1,
    requiresAnchoredShip: true,
    requiresLowTide: true,
    downstreamMainlandVenues: Object.freeze(['royal_auction_house', 'three_story_grand_restaurant']),
    harvestLoreZh: '趁暗礁退潮露出一截倾斜尾楼，可从铁箍樟木舱内一举捞出蜡封古航海星图、外海香料箱与待皇家拍卖行鉴定的神秘古遗物！',
  },
  // Island 04: Sea-Cave Smuggler Cove
  {
    id: 'node_smuggler_cove_ambergris_cache',
    islandId: 'island_04_sea_cave_smuggler_cove',
    nameZh: '溶洞龙涎香朗姆秘窖',
    localOffset: Object.freeze({ x: -3.0, y: 1.5, z: 0.5 }),
    yieldItemId: 'maritime_smuggler_ambergris_cask',
    yieldNameZh: '溶洞秘藏灰琥珀龙涎香桶',
    bonusYieldIds: Object.freeze(['smuggler_aged_black_rum_keg']),
    minYieldQty: 1,
    maxYieldQty: 1,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['royal_auction_house', 'three_story_grand_restaurant']),
    harvestLoreZh: '溶洞潮水冲刷上岸的陈年龙涎香与私酿黑朗姆原桶，是王都贵胄拍卖与酒楼调饮的紧俏货。',
  },
  // Island 05: Volcanic Hot-Spring Black-Sand Island
  {
    id: 'node_volcanic_pumice_and_brimstone_vent',
    islandId: 'island_05_volcanic_hotspring_blacksand',
    nameZh: '黑礁浮石硫晶喷口',
    localOffset: Object.freeze({ x: 3.4, y: 4.5, z: 2.8 }),
    yieldItemId: 'volcanic_natural_pumice_stone',
    yieldNameZh: '黑礁火山天然多孔浮石箱',
    bonusYieldIds: Object.freeze(['maritime_volcanic_brimstone_crystal']),
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['alchemy_and_metallurgy_guild', 'timber_stone_building_material_yard']),
    harvestLoreZh: '黑礁海岸漂聚着轻盈耐磨的天然多孔浮石，地热喷口边缘凝结着明黄高纯硫磺晶，备受制琴打磨师与炼金高炉青睐。',
  },
  // Island 06: Chalk-Cliff Seabird Roost
  {
    id: 'node_chalk_cliff_guano_and_plume_ledge',
    islandId: 'island_06_chalk_cliff_seabird_roost',
    nameZh: '白垩崖信天翁灵肥台',
    localOffset: Object.freeze({ x: 1.5, y: 8.5, z: -2.5 }),
    yieldItemId: 'maritime_albatross_guano_sack',
    yieldNameZh: '白垩崖信天翁灵肥麻袋',
    bonusYieldIds: Object.freeze(['pelagic_albatross_wind_pinion']),
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['homestead_agriculture', 'celestial_luthier_workshop']),
    harvestLoreZh: '崖顶白垩台地堆积着肥力惊人的海鸟灵肥与自然脱落的坚韧长风羽。',
  },
  // Island 07: Mist-Shrouded Elven Astrolabe Ruins
  {
    id: 'node_elven_astrolabe_moonstone_altar',
    islandId: 'island_07_mist_elven_astrolabe_ruins',
    nameZh: '迷雾星盘月长石台',
    localOffset: Object.freeze({ x: 0.0, y: 5.8, z: 2.2 }),
    yieldItemId: 'maritime_moonstone_astrolabe_shard',
    yieldNameZh: '古精灵月长石航海星盘芯',
    bonusYieldIds: Object.freeze(['elven_astral_silver_string_filament']),
    minYieldQty: 1,
    maxYieldQty: 1,
    maxUsesPerVoyage: 1,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['royal_auction_house', 'celestial_luthier_workshop']),
    harvestLoreZh: '古精灵星盘基座散落的月长石碎芯与秘银共鸣晶丝，既可送交皇家拍卖行，亦可交由翠枝月弦琴阁捻制极品竖琴银弦。',
  },
  // Island 08: Whaler & Old Fisherman Driftwood Supply Cay
  {
    id: 'node_whaler_cay_whalebone_and_tuna_rack',
    islandId: 'island_08_whaler_driftwood_supply_cay',
    nameZh: '浮木岛鲸骨熏鱼棚',
    localOffset: Object.freeze({ x: -2.5, y: 1.6, z: 2.4 }),
    yieldItemId: 'seasoned_whalebone_bridge_blank',
    yieldNameZh: '海风陈化鲸骨琴码坯料',
    bonusYieldIds: Object.freeze(['pelagic_cold_smoked_tuna_cask']),
    minYieldQty: 1,
    maxYieldQty: 2,
    maxUsesPerVoyage: 2,
    requiresLowTide: false,
    downstreamMainlandVenues: Object.freeze(['celestial_luthier_workshop', 'three_story_grand_restaurant']),
    harvestLoreZh: '老捕鲸人伊什梅尔用果木慢熏的远洋金枪鱼腹与陈化白鲸骨坯，直供大陆大酒楼与制琴作坊。',
  },
]);

export const PELAGIC_ISLAND_SPECIALTY_NODES_BY_ISLAND_ID = Object.freeze(
  OFFSHORE_ISLANDS_AND_REEFS.reduce((acc, isl) => {
    acc[isl.id] = Object.freeze(
      PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG.filter((n) => n.islandId === isl.id)
    );
    return acc;
  }, {})
);

export const MARITIME_DYNAMIC_EVENTS_CATALOG = freezeDualLookupCatalog([
  {
    id: 'whale_pod_escort_spout',
    nameZh: '近海巨鲸伴航喷水奇观',
    nameEn: 'Escorting Leviathan Whale Pod & Water-Column Spout',
    tailwindSpeedBonusMul: 1.12,
    moraleBonus: 2,
    durationSec: 28.0,
  },
  {
    id: 'sudden_pelagic_storm_squall',
    nameZh: '海上突发风暴巨浪',
    nameEn: 'Sudden Pelagic Storm Squall & Rogue Swells',
    waveAmplitudeMul: 2.35,
    windSpeedOverrideMps: 15.8,
    durationSec: 24.0,
  },
  {
    id: 'pirate_fast_cutter_intercept',
    nameZh: '黑帆快船接舷对峙',
    nameEn: 'Black-Sail Pirate Fast Cutter Intercept & Deterrence',
    deterrenceThreshold: 60,
    repelBountyGold: 65,
    durationSec: 22.0,
  },
]);

/* ============================================================================
 * 7. Pure Micro-Voxel 3D Builders for Harbors, Dockmasters, Islands & Sea FX
 * ========================================================================== */

function buildMicroVoxelNpcFigureGroup(name, palette, materials, voxelSize = 0.09) {
  const sx = 11;
  const sy = 22;
  const sz = 9;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = 5;
  const cz = 4;

  // Boots & trousers
  vol.box(cx - 2, 0, cz - 1, cx - 1, 3, cz + 1, palette.bootsHex || 0x2c241d, MAT_MATTE);
  vol.box(cx + 1, 0, cz - 1, cx + 2, 3, cz + 1, palette.bootsHex || 0x2c241d, MAT_MATTE);
  vol.box(cx - 2, 4, cz - 1, cx - 1, 7, cz, palette.trousersHex || 0x3b4652, MAT_MATTE);
  vol.box(cx + 1, 4, cz - 1, cx + 2, 7, cz, palette.trousersHex || 0x3b4652, MAT_MATTE);

  // Oilskin naval coat torso & brass belt buckle
  vol.box(cx - 3, 8, cz - 1, cx + 3, 14, cz + 1, palette.coatHex || 0x2f4f5f, MAT_MATTE);
  vol.box(cx - 3, 9, cz - 1, cx + 3, 9, cz + 1, 0x3d2a1a, MAT_MATTE);
  vol.set(cx, 9, cz + 1, 0xd4a648, MAT_METAL);

  // Arms + brass spyglass / harbor ledger
  vol.box(cx - 4, 9, cz - 1, cx - 4, 13, cz, palette.coatHex || 0x2f4f5f, MAT_MATTE);
  vol.box(cx + 4, 10, cz, cx + 4, 13, cz + 1, palette.coatHex || 0x2f4f5f, MAT_MATTE);
  vol.box(cx + 4, 10, cz + 2, cx + 4, 11, cz + 4, 0xc89b40, MAT_METAL); // Spyglass
  vol.box(cx - 4, 8, cz + 1, cx - 3, 10, cz + 2, 0x8c6239, MAT_MATTE); // Harbor ledger

  // Head, weathered beard & naval tricorn/peaked cap
  vol.box(cx - 2, 15, cz - 1, cx + 2, 18, cz + 1, palette.skinHex || 0xd6a47e, MAT_MATTE);
  if (palette.beardHex) {
    vol.box(cx - 2, 14, cz + 1, cx + 2, 16, cz + 2, palette.beardHex, MAT_MATTE);
  }
  vol.box(cx - 3, 19, cz - 2, cx + 3, 20, cz + 2, palette.hatHex || 0x23303d, MAT_MATTE);
  vol.set(cx, 20, cz + 2, 0xd4a648, MAT_METAL);

  return buildVoxelPartGroup(
    name,
    vol,
    voxelSize,
    { x: -cx * voxelSize, y: 0, z: -cz * voxelSize },
    materials
  );
}

export function buildHarborWharfAndDockmaster3D(harborSpec, options = {}) {
  const materials = createMaritimeMaterialBundle(options.materials);
  const vs = 0.25;
  const sx = 32; // 8.0m wide timber pier
  const sy = 28; // -3.25m seabed pilings up to +3.75m crane/lanterns
  const sz = 56; // 14.0m extending seaward along local +Z
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = 16;
  const ySea = 13; // 13 * 0.25 = 3.25m piling depth below sea surface
  const yDeck = 16; // +0.75m above SEA_LEVEL_Y

  // Deep seabed-sunk oak pilings & cross-bracing beams
  for (let z = 2; z <= 53; z += 7) {
    for (const px of [3, 11, 20, 28]) {
      vol.box(px - 1, 0, z - 1, px, yDeck, z, 0x4b3522, MAT_MATTE);
      // Barnacle/moss wet waterline band
      vol.box(px - 1, ySea - 1, z - 1, px, ySea + 1, z, 0x425648, MAT_MATTE);
    }
    vol.box(3, yDeck - 1, z - 1, 28, yDeck - 1, z, 0x5c4028, MAT_MATTE);
  }

  // Heavy timber plank pier deck & side wheel-guards
  for (let z = 0; z <= 54; z++) {
    for (let x = 2; x <= 29; x++) {
      const col = (z & 1) === 0 ? 0x8b6743 : 0x7e5c3b;
      vol.set(x, yDeck, z, grainChecker(x, yDeck, z, col), MAT_MATTE);
    }
    vol.set(2, yDeck + 1, z, 0x5c4028, MAT_MATTE);
    vol.set(29, yDeck + 1, z, 0x5c4028, MAT_MATTE);
  }

  // Iron mooring bollards along both gunwale edges
  for (const bz of [18, 34, 50]) {
    vol.box(2, yDeck + 1, bz, 3, yDeck + 3, bz + 1, 0x3e454f, MAT_METAL);
    vol.box(28, yDeck + 1, bz, 29, yDeck + 3, bz + 1, 0x3e454f, MAT_METAL);
  }

  // Harbor Master's ledger kiosk & supply barrels near landward root (z = 4..12)
  vol.box(4, yDeck + 1, 4, 12, yDeck + 7, 11, 0x6c4c30, MAT_MATTE);
  vol.carve(5, yDeck + 1, 5, 11, yDeck + 5, 11);
  vol.box(3, yDeck + 7, 3, 13, yDeck + 8, 12, 0x485864, MAT_MATTE);
  // Provision casks (fresh water & lemon rations)
  vol.cylinder(25, 8, yDeck + 1, yDeck + 4, 1.8, 1.8, 0x7d5836, MAT_MATTE);
  vol.cylinder(25, 13, yDeck + 1, yDeck + 4, 1.8, 1.8, 0x8a643e, MAT_MATTE);

  // V19 Harbor Shipwright Repair Slipway Trestle, White-Ash Timber Stack, Bronze Nail Crate & Hot Pitch Kettle (z = 36..43)
  vol.box(22, yDeck + 1, 36, 27, yDeck + 2, 41, 0x9c7a52, MAT_MATTE); // Stacked white-ash shipwright timber logs
  vol.box(23, yDeck + 3, 37, 26, yDeck + 3, 40, 0xae895e, MAT_MATTE);
  vol.box(22, yDeck + 1, 42, 24, yDeck + 3, 44, 0xb6843a, MAT_METAL); // Smelted naval bronze nails & rivets chest
  vol.cylinder(26, 43, yDeck + 1, yDeck + 4, 1.5, 1.6, 0x2c3138, MAT_METAL); // Waterproof pine-resin pitch cauldron
  vol.set(26, yDeck + 1, 43, 0xff7a26, MAT_EMISSIVE); // Glowing charcoal brazier under pitch kettle

  // Pierhead wooden cargo crane & storm beacon post (z = 49)
  vol.box(cx - 1, yDeck + 1, 48, cx, yDeck + 10, 49, 0x5c3f26, MAT_MATTE);
  vol.line(cx, yDeck + 9, 49, cx + 6, yDeck + 11, 53, 0x6b4a2d, MAT_MATTE);
  buildStormMastLanternIntoVolume(vol, 4, yDeck + 7, 51, 0x474f5a, 0xffc662);

  const root = new THREE.Group();
  root.name = `HarborWharf_${harborSpec.id}`;

  const pierGroup = buildVoxelPartGroup(
    `PierStructure_${harborSpec.id}`,
    vol,
    vs,
    { x: -cx * vs, y: -ySea * vs, z: 0 },
    materials
  );
  root.add(pierGroup);

  // Articulated 3D Micro-Voxel Dockmaster NPC standing by the ledger booth (local x = -0.8m, z = 3.6m)
  const dockmasterGroup = buildMicroVoxelNpcFigureGroup(
    `Dockmaster_${harborSpec.dockmaster.npcId}`,
    {
      coatHex: harborSpec.polityId === 'commonwealth_copperanvil' ? 0x5c3c28 : 0x2a4b5c,
      hatHex: 0x222d38,
      beardHex: /harold|barnaby|thorek|garrick/.test(harborSpec.dockmaster.npcId) ? 0xc8c4bc : null,
    },
    materials,
    0.09
  );
  dockmasterGroup.position.set(-0.8, (yDeck - ySea + 1) * vs, 3.6);
  root.add(dockmasterGroup);

  root.position.set(harborSpec.x, SEA_LEVEL_Y, harborSpec.z);
  root.rotation.y = harborSpec.seawardYaw;

  const sinY = Math.sin(harborSpec.seawardYaw);
  const cosY = Math.cos(harborSpec.seawardYaw);
  const localToWorld = (lx, ly, lz) => ({
    x: Number((harborSpec.x + lx * cosY + lz * sinY).toFixed(3)),
    y: Number((SEA_LEVEL_Y + ly).toFixed(3)),
    z: Number((harborSpec.z - lx * sinY + lz * cosY).toFixed(3)),
  });

  root.userData.harborMeta = {
    harborId: harborSpec.id,
    dockmasterWorldPos: localToWorld(-0.8, (yDeck - ySea + 1) * vs, 3.6),
    slipwayRepairWorldPos: localToWorld(2.4, (yDeck - ySea + 1) * vs, 10.0),
    berthGunwaleWorldPos: localToWorld(4.0, (yDeck - ySea + 1) * vs, 10.5),
    shipMooringWorldPos: localToWorld(7.6, 0, 9.5),
    seawardLaunchWorldPos: localToWorld(7.6, 0, 24.5),
  };

  return root;
}

/**
 * Builds each of the 8 Offshore Islands & Reefs using 100% pure stepped micro-voxels!
 */
export function buildOffshoreIsland3D(islandSpec, options = {}) {
  const materials = createMaritimeMaterialBundle(options.materials);
  const vs = 0.50; // 0.50m stepped coastal cliff/coral/arch micro-voxels across ~36m..44m island span
  const sx = 84;
  const sy = 56;
  const sz = 84;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = 42;
  const cz = 42;
  const ySea = 8; // -4.0m submerged reef apron below SEA_LEVEL_Y

  const rng = new SeededRNG(`v19_island_${islandSpec.id}`);
  const arch = islandSpec.archetype;

  // 1. Base island geological plinth + submerged reef skirt (zero floating overhang)
  for (let z = 4; z < sz - 4; z++) {
    for (let x = 4; x < sx - 4; x++) {
      const dx = (x - cx) * vs;
      const dz = (z - cz) * vs;
      const r = Math.hypot(dx, dz);
      const maxR = islandSpec.islandRadiusM * 0.62;
      const angle = Math.atan2(dz, dx);
      const lobe = 1.0 + 0.14 * Math.sin(angle * 3 + islandSpec.index) + 0.08 * Math.cos(angle * 5);
      const effR = maxR * lobe;
      if (r > effR + 3.5) continue;

      if (arch === 'coral_atoll_lagoon') {
        // Ring-shaped coral atoll with turquoise central lagoon & southern opening
        const ringDist = Math.abs(r - effR * 0.72);
        const channelGap = dz < -effR * 0.35 && Math.abs(dx) < 3.2;
        if (!channelGap && ringDist <= 5.5) {
          const hVox = ySea + Math.max(1, Math.round((1 - ringDist / 5.5) * 4));
          for (let y = 0; y <= hVox; y++) {
            const col = y <= ySea ? 0x3b6e6c : y >= hVox - 1 ? 0xe7d9b9 : 0xcab894;
            vol.set(x, y, z, grainChecker(x, y, z, col), MAT_MATTE);
          }
          // Polychrome staghorn coral clusters along inner/outer reef rim
          if (ringDist > 3.2 && ((x * 13 + z * 7) % 11 === 0)) {
            const coralPalette = [0xd46a7e, 0x48b8a8, 0xe09f48];
            const cHex = coralPalette[(x + z) % coralPalette.length];
            vol.box(x, ySea, z, x, ySea + 2, z, cHex, MAT_MATTE);
          }
        } else if (r < effR * 0.72) {
          vol.box(x, 0, z, x, ySea - 2, z, 0x4b8e8c, MAT_MATTE);
        }
      } else if (arch === 'sunken_galleon_reef') {
        // Jagged black basalt reef fangs around sunken golden galleon
        const spire = Math.sin(dx * 0.45) * Math.cos(dz * 0.45);
        if (r < effR && spire > -0.15) {
          const hVox = ySea + Math.round(clamp((1 - r / effR) * 8 * (0.5 + spire), -2, 9));
          for (let y = 0; y <= Math.max(2, hVox); y++) {
            const col = y <= ySea + 1 ? 0x2e373c : 0x424a52;
            vol.set(x, y, z, grainChecker(x, y, z, col), MAT_MATTE);
          }
        }
      } else {
        // Elevated rocky/sandy/volcanic/chalk island landform with landing beach apron
        const norm = clamp(1 - r / (effR + 2.0), 0, 1);
        const cliffFactor =
          arch === 'chalk_cliff_seabird_roost' || arch === 'cliff_lighthouse_islet'
            ? Math.pow(norm, 0.52) * 18
            : arch === 'volcanic_hotspring_blacksand'
              ? Math.pow(norm, 0.75) * 20
              : Math.pow(norm, 0.72) * 12;
        const hVox = clamp(ySea + Math.round(cliffFactor), 1, sy - 16);

        for (let y = 0; y <= hVox; y++) {
          let col;
          if (arch === 'volcanic_hotspring_blacksand') {
            col = y <= ySea + 2 ? 0x2b2d33 : y === hVox && y > ySea + 8 ? 0x4c3b34 : 0x383a42;
          } else if (arch === 'chalk_cliff_seabird_roost') {
            col = y === hVox && y > ySea + 6 ? 0x567a44 : y <= ySea + 1 ? 0x9aa2a8 : 0xdadbd4;
          } else if (arch === 'whaler_driftwood_supply_cay') {
            col = y <= ySea + 2 ? 0xcbbd9b : 0x8b7e66;
          } else {
            col = y <= ySea + 2 ? 0xd9caa8 : y === hVox ? 0x557644 : 0x6a6761;
          }
          vol.set(x, y, z, grainChecker(x, y, z, col), MAT_MATTE);
        }
      }
    }
  }

  // 2. Signature 3D Landmark Architecture per Island Archetype
  if (arch === 'cliff_lighthouse_islet') {
    // Granite lighthouse tower on summit + glowing amber Fresnel lantern + driftwood jetty
    const topY = ySea + 17;
    vol.cylinder(cx, cz, topY - 3, topY + 18, 5.2, 3.6, (x, y, z) => (
      ((Math.floor(y / 4) & 1) === 0) ? grainChecker(x, y, z, 0xcac6bc) : grainChecker(x, y, z, 0x864c3c)
    ), MAT_MATTE);
    vol.cylinder(cx, cz, topY + 18, topY + 19, 4.4, 4.4, 0x3e454e, MAT_METAL);
    vol.cylinder(cx, cz, topY + 19, topY + 23, 2.8, 2.8, 0xffc65a, MAT_EMISSIVE);
    vol.cone(cx, cz, topY + 23, topY + 27, 3.8, 0.4, 0x3b4854, MAT_METAL);
    // Landing timber pier on north (-Z) beach
    vol.box(cx - 2, 0, 8, cx + 2, ySea + 2, 18, 0x735336, MAT_MATTE);
    // Three-year sea-wind seasoned spruce luthier soundboard drying rack under sheltered cliff lee
    vol.box(cx - 10, topY, cz - 5, cx - 6, topY + 3, cz - 3, 0x6b4c30, MAT_MATTE);
    vol.box(cx - 10, topY + 2, cz - 5, cx - 6, topY + 2, cz - 3, 0xd8ba86, MAT_MATTE);
  } else if (arch === 'coral_atoll_pearl_lagoon' || arch === 'coral_atoll_lagoon') {
    // Spiny purple sea-urchin clusters & giant coconut-crab coral burrow on atoll reef shelf
    for (const [ux, uz] of [[cx - 7, cz + 4], [cx - 6, cz + 5], [cx + 6, cz - 3]]) {
      vol.set(ux, ySea + 1, uz, 0x4b2354, MAT_MATTE);
      vol.set(ux + 1, ySea + 1, uz, 0xe8a628, MAT_EMISSIVE);
    }
    // Giant pearl-oyster beds in shallow turquoise lagoon & wooden pearl-diver marker buoy
    for (const [ox, oz] of [[cx - 4, cz - 2], [cx + 4, cz + 1], [cx, cz + 4]]) {
      vol.box(ox - 1, ySea - 1, oz - 1, ox + 1, ySea, oz + 1, 0x7c7484, MAT_MATTE);
      vol.set(ox, ySea, oz, 0xfff3df, MAT_EMISSIVE);
    }
    vol.box(cx, ySea - 2, cz - 10, cx, ySea + 5, cz - 10, 0x7a5738, MAT_MATTE);
    vol.set(cx, ySea + 6, cz - 10, 0x56e2d2, MAT_EMISSIVE);
  } else if (arch === 'sunken_galleon_reef') {
    // Half-submerged canted golden merchant galleon wreck wedged across central reef!
    for (let i = -14; i <= 14; i++) {
      const gx = cx + i;
      const gz = cz + Math.round(i * 0.35);
      const gy = ySea - 1 + Math.round((i + 14) * 0.28);
      const hw = Math.max(2, 6 - Math.floor(Math.abs(i) * 0.28));
      vol.box(gx - 1, Math.max(1, gy - 2), gz - hw, gx + 1, gy + 3, gz + hw, 0x624126, MAT_MATTE);
      vol.carve(gx, gy, gz - hw + 1, gx, gy + 3, gz + hw - 1);
      if (i >= 8) {
        // Broken gilded stern gallery & glowing treasure chest glint
        vol.box(gx, gy + 2, gz - hw, gx + 1, gy + 5, gz + hw, 0xc79a40, MAT_METAL);
      }
    }
    // Broken canted mast & tattered canvas shred
    vol.line(cx - 2, ySea + 1, cz, cx - 5, ySea + 16, cz + 4, 0x593a22, MAT_MATTE);
    vol.box(cx + 4, ySea + 2, cz + 1, cx + 6, ySea + 4, cz + 3, 0xd4a646, MAT_METAL);
    vol.set(cx + 5, ySea + 4, cz + 2, 0xffd26a, MAT_EMISSIVE);
  } else if (arch === 'sea_erosion_smuggler_cove') {
    // Hollowed sea-arch cavern open from -Z to center + suspended smuggler catwalk & lanterns
    vol.carve(cx - 7, 1, 6, cx + 7, ySea + 8, cz + 6);
    vol.box(cx - 7, ySea + 2, cz - 6, cx - 4, ySea + 2, cz + 5, 0x7c5938, MAT_MATTE);
    vol.box(cx - 6, ySea + 3, cz - 2, cx - 5, ySea + 4, cz + 2, 0x8b623c, MAT_MATTE);
    buildStormMastLanternIntoVolume(vol, cx - 4, ySea + 4, cz - 5, 0x454d56, 0xffad48);
  } else if (arch === 'volcanic_hotspring_blacksand') {
    // Steaming mineral turquoise geothermal hot-spring pools carved into basalt terrace
    vol.cylinder(cx, cz, ySea + 16, ySea + 21, 7.5, 5.0, 0x3b383f, MAT_MATTE);
    vol.cylinder(cx, cz, ySea + 18, ySea + 22, 4.8, 4.2, 0x42d6c6, MAT_EMISSIVE);
    // Yellow volcanic brimstone crystal outcrops around rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const bx = cx + Math.round(Math.cos(a) * 6.5);
      const bz = cz + Math.round(Math.sin(a) * 6.5);
      vol.box(bx, ySea + 19, bz, bx + 1, ySea + 22, bz + 1, 0xd9be3b, MAT_MATTE);
    }
  } else if (arch === 'chalk_cliff_seabird_roost') {
    // Albatross nests, guano white caps & rope climbing ladder on north chalk face
    const topY = ySea + 17;
    for (let k = 0; k < 7; k++) {
      const nx = cx + Math.round(rng.range(-8, 8));
      const nz = cz + Math.round(rng.range(-8, 8));
      vol.box(nx - 1, topY + 1, nz - 1, nx + 1, topY + 1, nz + 1, 0x9c8458, MAT_MATTE);
      vol.set(nx, topY + 2, nz, 0xf2f4f5, MAT_MATTE);
    }
    for (let y = ySea + 1; y <= topY + 1; y++) {
      vol.set(cx - 1, y, 16, 0x7b5938, MAT_MATTE);
      vol.set(cx + 1, y, 16, 0x7b5938, MAT_MATTE);
      if ((y & 1) === 0) vol.set(cx, y, 16, 0x9b754c, MAT_MATTE);
    }
  } else if (arch === 'elven_astrolabe_ruins') {
    // Circle of fluted white marble columns + rotating bronze & moonstone celestial astrolabe
    const basePodiumY = ySea + 11;
    vol.cylinder(cx, cz, basePodiumY - 2, basePodiumY, 12, 11, 0xd8dad4, MAT_MATTE);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const px = cx + Math.round(Math.cos(a) * 9.5);
      const pz = cz + Math.round(Math.sin(a) * 9.5);
      const colH = basePodiumY + 7 + (k % 3) * 2;
      vol.box(px - 1, basePodiumY + 1, pz - 1, px + 1, colH, pz + 1, 0xe3e5df, MAT_MATTE);
    }
  } else if (arch === 'whaler_driftwood_supply_cay') {
    // Driftwood stilt platform, giant bleached whale-rib archway & fish-smoking cabin
    const deckY = ySea + 3;
    vol.box(cx - 12, deckY, cz - 10, cx + 12, deckY, cz + 10, 0x846443, MAT_MATTE);
    for (const px of [cx - 11, cx, cx + 11]) {
      for (const pz of [cz - 9, cz, cz + 9]) {
        vol.box(px, 0, pz, px + 1, deckY, pz + 1, 0x523b26, MAT_MATTE);
      }
    }
    // Bleached whalebone rib arch
    for (let dx = -6; dx <= 6; dx++) {
      const archY = deckY + 1 + Math.round(8 - (dx * dx) * 0.18);
      vol.box(cx + dx, archY, cz - 8, cx + dx, archY + 1, cz - 8, 0xe5e0d3, MAT_MATTE);
    }
    // Smokehouse hut & warm brazier
    vol.box(cx - 8, deckY + 1, cz + 1, cx - 2, deckY + 6, cz + 7, 0x6b4d31, MAT_MATTE);
    buildStormMastLanternIntoVolume(vol, cx + 8, deckY + 4, cz - 7, 0x48505a, 0xffb952);
  }

  const root = new THREE.Group();
  root.name = `OffshoreIsland_${islandSpec.id}`;

  const terrainGroup = buildVoxelPartGroup(
    `IslandTerrain_${islandSpec.id}`,
    vol,
    vs,
    { x: -cx * vs, y: -ySea * vs, z: -cz * vs },
    materials
  );
  root.add(terrainGroup);

  // Rotating bronze & moonstone astrolabe ring for island_07
  if (arch === 'elven_astrolabe_ruins') {
    const astroVol = new MicroVoxelVolume(19, 19, 7);
    for (let y = 0; y < 19; y++) {
      for (let x = 0; x < 19; x++) {
        const d = Math.hypot(x - 9, y - 9);
        if (Math.abs(d - 7.5) <= 0.85 || Math.abs(d - 4.5) <= 0.7) {
          astroVol.set(x, y, 3, 0xc79e48, MAT_METAL);
        }
        if (d <= 2.0) {
          astroVol.set(x, y, 3, 0x7ef2e8, MAT_EMISSIVE);
        }
      }
    }
    const astroGroup = buildVoxelPartGroup(
      'ElvenAstrolabeRing',
      astroVol,
      0.22,
      { x: -9 * 0.22, y: -9 * 0.22, z: -3 * 0.22 },
      materials
    );
    astroGroup.position.set(0, 8.2, 0);
    root.add(astroGroup);
    root.userData.astrolabeRing = astroGroup;
  }

  // Resident island NPC figure if present (Old Lighthouse Keeper / Smuggler Broker / Old Whaler)
  if (islandSpec.residentNpc) {
    const npcGroup = buildMicroVoxelNpcFigureGroup(
      `IslandNPC_${islandSpec.residentNpc.npcId}`,
      {
        coatHex: 0x3b4d44,
        hatHex: 0x4f3a24,
        beardHex: 0xd8d5ce,
      },
      materials,
      0.09
    );
    const off = islandSpec.residentNpc.posOffset;
    npcGroup.position.set(off.x, off.y, off.z);
    root.add(npcGroup);
    root.userData.residentNpcGroup = npcGroup;
  }

  root.position.set(islandSpec.x, SEA_LEVEL_Y, islandSpec.z);
  root.userData.islandSpec = islandSpec;
  return root;
}

/**
 * Builds stepped micro-voxel Bow Spray & Fading Dual Stern Wake pools (ZERO smooth primitives, ZERO per-frame GC).
 */
function buildBowSprayAndDualSternWakePools(materials) {
  const sprayVol = new MicroVoxelVolume(5, 4, 5);
  sprayVol.box(1, 0, 1, 3, 2, 3, 0xf2f7fa, MAT_MATTE);
  sprayVol.set(0, 2, 2, 0xe5f0f6, MAT_MATTE);
  sprayVol.set(4, 3, 2, 0xffffff, MAT_MATTE);
  const sprayProto = buildGreedyVoxelGeometry(sprayVol, 0.14, { x: -0.35, y: 0, z: -0.35 }).geometry;
  sprayProto.computeBoundingBox();

  const wakeVol = new MicroVoxelVolume(7, 2, 9);
  wakeVol.box(1, 0, 0, 5, 0, 8, 0xeaf3f8, MAT_MATTE);
  wakeVol.box(2, 1, 2, 4, 1, 6, 0xf7fbfe, MAT_MATTE);
  const wakeProto = buildGreedyVoxelGeometry(wakeVol, 0.16, { x: -0.56, y: -0.08, z: -0.72 }).geometry;
  wakeProto.computeBoundingBox();

  const bowSprayGroup = new THREE.Group();
  bowSprayGroup.name = 'SteppedBowSprayPool';
  const bowSprayNodes = [];
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(sprayProto, materials.opaqueMaterial);
    mesh.name = `BowSprayFoam_${i}`;
    mesh.visible = false;
    bowSprayGroup.add(mesh);
    bowSprayNodes.push({
      mesh,
      side: i < 4 ? -1 : 1,
      phase: (i % 4) * 0.25,
    });
  }

  const sternWakeGroup = new THREE.Group();
  sternWakeGroup.name = 'SteppedDualSternWakePool';
  const wakePairs = [];
  for (let i = 0; i < 16; i++) {
    const portMesh = new THREE.Mesh(wakeProto, materials.opaqueMaterial);
    const stbdMesh = new THREE.Mesh(wakeProto, materials.opaqueMaterial);
    portMesh.name = `SternWakePort_${i}`;
    stbdMesh.name = `SternWakeStarboard_${i}`;
    portMesh.visible = false;
    stbdMesh.visible = false;
    sternWakeGroup.add(portMesh, stbdMesh);
    wakePairs.push({
      active: false,
      ageSec: 0,
      maxAgeSec: 4.8,
      wx: 0,
      wz: 0,
      yaw: 0,
      halfBeam: 1.2,
      portMesh,
      stbdMesh,
    });
  }

  return {
    bowSprayGroup,
    bowSprayNodes,
    sternWakeGroup,
    wakePairs,
    sprayProto,
    wakeProto,
  };
}

/**
 * Builds 3D Micro-Voxel Escorting Whale + Water-Column Spout for Dynamic Sea Encounter.
 */
export function buildEscortingWhaleAndSpout3D(options = {}) {
  const materials = createMaritimeMaterialBundle(options.materials);
  const vs = 0.22;
  const vol = new MicroVoxelVolume(21, 16, 54);
  const cx = 10;

  for (let z = 4; z <= 49; z++) {
    const t = (z - 4) / 45; // 0 tail flukes, 1 head
    const bodyR = t < 0.25 ? 1.2 + t * 11 : Math.sin(t * Math.PI * 0.88) * 5.6;
    const rX = Math.max(1, Math.round(bodyR));
    const rY = Math.max(1, Math.round(bodyR * 0.78));
    for (let dy = -rY; dy <= rY; dy++) {
      for (let dx = -rX; dx <= rX; dx++) {
        if ((dx * dx) / (rX * rX + 0.5) + (dy * dy) / (rY * rY + 0.5) <= 1.0) {
          const col = dy < -1 ? 0xcad6df : 0x2f4659;
          vol.set(cx + dx, 7 + dy, z, grainChecker(cx + dx, 7 + dy, z, col), MAT_MATTE);
        }
      }
    }
  }
  // Horizontal tail flukes & pectoral fins
  vol.box(cx - 7, 7, 1, cx + 7, 8, 5, 0x2a3f50, MAT_MATTE);
  vol.box(1, 5, 28, 4, 6, 34, 0x354f64, MAT_MATTE);
  vol.box(16, 5, 28, 19, 6, 34, 0x354f64, MAT_MATTE);

  const root = new THREE.Group();
  root.name = 'EscortingLeviathanWhale3D';
  root.add(buildVoxelPartGroup('WhaleBody', vol, vs, { x: -cx * vs, y: -8 * vs, z: -27 * vs }, materials));

  // Stepped micro-voxel white water spout column
  const spoutVol = new MicroVoxelVolume(9, 22, 9);
  spoutVol.cylinder(4, 4, 0, 16, 1.1, 2.2, 0xeaf4fa, MAT_MATTE);
  spoutVol.ellipsoid(4, 18, 4, 3.5, 2.5, 3.5, 0xf6fbff, MAT_MATTE);
  const spoutGroup = buildVoxelPartGroup('WhaleWaterSpout', spoutVol, 0.16, { x: -4 * 0.16, y: 0, z: -4 * 0.16 }, materials);
  spoutGroup.position.set(0, 1.1, 3.2);
  root.add(spoutGroup);
  root.userData.spoutGroup = spoutGroup;
  return root;
}

/**
 * Builds 100% pure stepped micro-voxel Escorting Coastal White Seagull Flock (ZERO smooth primitives)
 * attracted by shipboard sea-shanty performances.
 */
export function buildEscortingSeagullFlock3D(options = {}) {
  const materials = createMaritimeMaterialBundle(options.materials);
  const count = clamp(Math.floor(Number(options.gullCount) || 3), 1, 5);
  const vs = 0.06;

  const bodyVol = new MicroVoxelVolume(5, 4, 11);
  bodyVol.box(1, 1, 2, 3, 2, 8, 0xf3f6f9, MAT_MATTE);
  bodyVol.box(2, 2, 8, 2, 3, 9, 0xffffff, MAT_MATTE);
  bodyVol.set(2, 2, 10, 0xe6a832, MAT_MATTE); // Amber beak
  bodyVol.box(1, 1, 0, 3, 1, 1, 0x62707e, MAT_MATTE); // Slate tail tips

  const wingVol = new MicroVoxelVolume(9, 2, 5);
  wingVol.box(0, 0, 1, 6, 0, 3, 0xe9eef4, MAT_MATTE);
  wingVol.box(6, 0, 1, 8, 0, 2, 0x45515e, MAT_MATTE); // Dark wingtips

  const flockGroup = new THREE.Group();
  flockGroup.name = 'EscortingSeaShantySeagullFlock3D';
  const gullNodes = [];

  for (let i = 0; i < count; i++) {
    const bird = new THREE.Group();
    bird.name = `EscortSeagull_${i}`;
    bird.add(buildVoxelPartGroup(`GullBody_${i}`, bodyVol, vs, { x: -2 * vs, y: -1 * vs, z: -5 * vs }, materials));

    const leftWing = buildVoxelPartGroup(`GullWingL_${i}`, wingVol, vs, { x: 0, y: 0, z: -2 * vs }, materials);
    leftWing.position.set(1.5 * vs, 1.5 * vs, 0);
    const rightWing = buildVoxelPartGroup(`GullWingR_${i}`, wingVol, vs, { x: 0, y: 0, z: -2 * vs }, materials);
    rightWing.scale.x = -1;
    rightWing.position.set(-1.5 * vs, 1.5 * vs, 0);

    bird.add(leftWing, rightWing);
    flockGroup.add(bird);
    gullNodes.push({
      bird,
      leftWing,
      rightWing,
      orbitPhase: (i / count) * Math.PI * 2,
      radiusOffM: 3.2 + i * 1.15,
      heightOffM: 4.2 + (i % 2) * 1.1,
    });
  }
  flockGroup.userData.gullNodes = gullNodes;
  return flockGroup;
}

/**
 * Builds 100% pure stepped micro-voxel Leaping Bow-Wave Dolphin Pod (ZERO smooth primitives)
 * attracted by lively shipboard fiddle, flute, and accordion sea shanties.
 */
export function buildLeapingDolphinPod3D(options = {}) {
  const materials = createMaritimeMaterialBundle(options.materials);
  const vs = 0.09;
  const vol = new MicroVoxelVolume(9, 9, 24);
  const cx = 4;

  for (let z = 2; z <= 21; z++) {
    const t = (z - 2) / 19;
    const archY = Math.round(Math.sin(t * Math.PI) * 2.2);
    const r = t > 0.85 ? 1 : Math.max(1, Math.round(Math.sin(t * Math.PI) * 2.4));
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 1) {
          const col = dy < 0 ? 0xd9e5ee : 0x3d6482;
          vol.set(cx + dx, clamp(3 + archY + dy, 0, 8), z, col, MAT_MATTE);
        }
      }
    }
  }
  // Dorsal fin, rostrum beak & horizontal tail flukes
  vol.box(cx, 6, 10, cx, 8, 12, 0x335570, MAT_MATTE);
  vol.box(cx, 3, 22, cx, 3, 23, 0x48708e, MAT_MATTE);
  vol.box(cx - 2, 3, 0, cx + 2, 3, 2, 0x335570, MAT_MATTE);

  const podGroup = new THREE.Group();
  podGroup.name = 'EscortingBowWaveDolphinPod3D';
  const dolphins = [];
  for (let i = 0; i < 2; i++) {
    const dGroup = buildVoxelPartGroup(`LeapingDolphin_${i}`, vol, vs, { x: -cx * vs, y: -3 * vs, z: -12 * vs }, materials);
    podGroup.add(dGroup);
    dolphins.push({
      mesh: dGroup,
      sideSign: i === 0 ? 1 : -1,
      leapPhaseOffset: i * 1.45,
    });
  }
  podGroup.userData.dolphins = dolphins;
  return podGroup;
}

/**
 * Builds 3D Micro-Voxel Pelagic Fish Trophy Mesh (Bluefin Tuna / Swordfish / Giant Octopus).
 */
export function buildPelagicFishTrophy3D(fishId, options = {}) {
  const spec = PELAGIC_DEEP_SEA_FISH_CATALOG.find((f) => f.id === fishId) || PELAGIC_DEEP_SEA_FISH_CATALOG[0];
  const materials = createMaritimeMaterialBundle(options.materials);
  const vs = 0.08;
  const vol = new MicroVoxelVolume(15, 13, 25);
  const cx = 7;

  if (spec.id === 'pelagic_abyssal_giant_octopus') {
    vol.ellipsoid(cx, 8, 12, 4, 4, 5, spec.primaryHueHex, MAT_MATTE);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const tx = clamp(cx + Math.round(Math.cos(a) * 6), 1, 13);
      const tz = clamp(12 + Math.round(Math.sin(a) * 9), 1, 23);
      vol.line(cx, 5, 12, tx, 1, tz, k & 1 ? spec.primaryHueHex : spec.bellyHueHex, MAT_MATTE);
    }
  } else {
    for (let z = 3; z <= 20; z++) {
      const t = (z - 3) / 17;
      const r = Math.max(1, Math.round(Math.sin(t * Math.PI) * 3.2));
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -Math.max(1, r - 1); dx <= Math.max(1, r - 1); dx++) {
          vol.set(cx + dx, 6 + dy, z, dy < 0 ? spec.bellyHueHex : spec.primaryHueHex, MAT_MATTE);
        }
      }
    }
    vol.box(cx, 4, 1, cx, 8, 3, spec.primaryHueHex, MAT_MATTE); // Tail fin
    if (spec.id === 'pelagic_silver_swordfish') {
      vol.box(cx, 6, 21, cx, 6, 24, 0xcad6e0, MAT_METAL); // Long silver sword bill
    }
  }

  return buildVoxelPartGroup(`PelagicFish_${spec.id}`, vol, vs, { x: -cx * vs, y: -4 * vs, z: -12 * vs }, materials);
}

/* ============================================================================
 * 8. Wind-Sail Polar Fluid Aerodynamics & Multi-Swell Wave Buoyancy Physics
 * ========================================================================== */

/**
 * Computes wind-to-sail polar propulsion efficiency, point-of-sail classification,
 * and optimal yardarm/sail trim rotation angle:
 *   - Running Downwind (顺风满帆, 0..32 deg off downwind): ~1.35x
 *   - Beam Reach (侧风横切, ~75..105 deg off downwind): peak 1.45x
 *   - Headwind / Close-Hauled Tacking or Reefed Oars (顶风折线抢风或收帆划桨, 145..180 deg): 0.55x
 *   - Dwarven Steam Paddle Barge: ignores doldrums & headwind (>= 1.22x steady mechanical drive)
 */
export function computeSailPolarEfficiency(vesselSpec, headingYawRad, windToAzimuthRad, windSpeedMps = 7.5, extraNavBonus = 0) {
  const relAngle = wrapAnglePi(headingYawRad - windToAzimuthRad);
  const absAngle = Math.abs(relAngle); // 0 = pure downwind (顺风), PI/2 = beam reach (侧风), PI = pure headwind (顶风)

  if (vesselSpec?.ignoresDoldrumsAndHeadwind) {
    const auxWindBoost = windSpeedMps > 2.0 && absAngle < 2.1 ? 0.08 * Math.cos(absAngle * 0.5) : 0;
    return {
      pointOfSailId: 'steam_paddle_drive',
      pointOfSailZh: '蒸汽明轮恒定推进',
      relativeWindAngleDeg: Number(((absAngle * 180) / Math.PI).toFixed(1)),
      polarMultiplier: Number((SAIL_TRIM_POLAR_MULTIPLIERS.STEAM_PADDLE_STEADY + auxWindBoost + extraNavBonus).toFixed(4)),
      effectiveWindFactor: 1.0,
      optimalSailYawRad: clamp(-relAngle * 0.35, -0.68, 0.68),
      sailBillowScale: 1.04,
    };
  }

  let polar;
  let pointOfSailId;
  let pointOfSailZh;

  const deg = (absAngle * 180) / Math.PI;
  if (deg <= 45) {
    // 0 deg -> 1.35x, smoothly rising toward beam reach
    const t = smoothstep(10, 45, deg);
    polar = lerp(SAIL_TRIM_POLAR_MULTIPLIERS.RUNNING_DOWNWIND, 1.40, t);
    pointOfSailId = 'running_downwind';
    pointOfSailZh = '顺风满帆';
  } else if (deg <= 112) {
    // Beam reach peak 1.45x around 90 deg
    const distFrom90 = Math.abs(deg - 90) / 45;
    polar = SAIL_TRIM_POLAR_MULTIPLIERS.BEAM_REACH_PEAK - 0.05 * distFrom90 * distFrom90;
    pointOfSailId = 'beam_reach';
    pointOfSailZh = '侧风横切';
  } else if (deg <= 148) {
    // Close-hauled transition from 1.40x down to 0.55x
    const t = smoothstep(112, 148, deg);
    const lateenBonus = vesselSpec?.vesselClass === 'cutter' ? 0.12 * (1 - t * 0.5) : 0;
    polar = lerp(1.36, SAIL_TRIM_POLAR_MULTIPLIERS.HEADWIND_TACK_OR_OAR, t) + lateenBonus;
    pointOfSailId = 'close_hauled';
    pointOfSailZh = '迎风斜切抢风';
  } else {
    // Direct headwind tacking / reefed oar propulsion 0.55x
    polar = SAIL_TRIM_POLAR_MULTIPLIERS.HEADWIND_TACK_OR_OAR;
    pointOfSailId = 'headwind_tacking_or_oars';
    pointOfSailZh = vesselSpec?.vesselClass === 'skiff' ? '顶风收帆双桨划行' : '顶风折线抢风';
  }

  // Wind speed scaling (normalized around 7.5 m/s trade wind; skiff oars keep floor in doldrums)
  const calmFloor = vesselSpec?.vesselClass === 'skiff' ? 0.58 : 0.24;
  const windNorm = clamp(windSpeedMps / 7.5, calmFloor, 1.38);
  const sign = relAngle >= 0 ? 1 : -1;
  const optimalSailYawRad = deg > 150
    ? 0.0
    : clamp(-sign * lerp(0.06, 0.78, clamp(deg / 125, 0, 1)), -0.82, 0.82);
  const sailBillowScale = deg > 152 ? 0.86 : Number((1.0 + 0.14 * clamp(windNorm, 0.3, 1.25)).toFixed(3));

  return {
    pointOfSailId,
    pointOfSailZh,
    relativeWindAngleDeg: Number(deg.toFixed(1)),
    polarMultiplier: Number((polar + extraNavBonus).toFixed(4)),
    effectiveWindFactor: Number(windNorm.toFixed(4)),
    optimalSailYawRad: Number(optimalSailYawRad.toFixed(4)),
    sailBillowScale,
  };
}

/**
 * Evaluates multi-directional ocean wave surface elevation (around SEA_LEVEL_Y = 3.8m)
 * for 4-point hull pitch, roll, and heave buoyancy.
 */
export function sampleOceanWaveElevation(wx, wz, elapsedSec, waveAmpScale = 1.0) {
  const t = Number(elapsedSec) || 0;
  const amp = clamp(Number(waveAmpScale) || 1.0, 0.1, 3.0);
  const swell1 = Math.sin(wx * 0.055 + wz * 0.072 + t * 1.45) * 0.34;
  const swell2 = Math.cos(wx * -0.088 + wz * 0.046 + t * 1.92) * 0.19;
  const chop3 = Math.sin((wx + wz) * 0.16 - t * 2.65) * 0.08;
  return SEA_LEVEL_Y + (swell1 + swell2 + chop3) * amp;
}

/* ============================================================================
 * 9. MaritimeSeafaringDirector3D — Full Harbor, Sailing, Island & Trade Director
 * ========================================================================== */

const VESSEL_ID_ALIASES = Object.freeze({
  coastal_sloop: 'coastal_wooden_skiff',
  coastal_skiff: 'coastal_wooden_skiff',
  skiff: 'coastal_wooden_skiff',
  lateen_cutter: 'lateen_merchant_cutter',
  cutter: 'lateen_merchant_cutter',
  armed_caravel: 'twin_mast_armed_caravel',
  caravel: 'twin_mast_armed_caravel',
  steam_paddle_barge: 'dwarven_steam_paddle_barge',
  steam_barge: 'dwarven_steam_paddle_barge',
});

function resolveCanonicalVesselArchetypeId(rawId) {
  const key = String(rawId || 'coastal_wooden_skiff').trim();
  if (SEAFARING_VESSELS_BY_ID[key]) return key;
  if (VESSEL_ID_ALIASES[key]) return VESSEL_ID_ALIASES[key];
  return key;
}

export class MaritimeSeafaringDirector3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.macroGraph = options.macroGraph || options.macroWorld || null;
    this.seed = String(options.seed || 'CINDER-7042-GORGE::v19_maritime');
    this.rng = new SeededRNG(this.seed);
    this.headlessMetadataOnly = Boolean(options.headlessMetadataOnly);
    this.proximityMaterializeRadiusM = Math.max(
      40.0,
      Number(options.proximityMaterializeRadiusM ?? 160.0)
    );
    this._rawMaterialOptions = options.materials || null;
    this._materials = null;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'MaritimeSeafaringRoot3D';
    if (!this.headlessMetadataOnly && this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    this.harborsGroup = new THREE.Group();
    this.harborsGroup.name = 'SixCoastalHarbors3D';
    this.islandsGroup = new THREE.Group();
    this.islandsGroup.name = 'EightOffshoreIslands3D';
    this.vesselsGroup = new THREE.Group();
    this.vesselsGroup.name = 'ActiveAndMooredVessels3D';
    this.fxGroup = new THREE.Group();
    this.fxGroup.name = 'MaritimeSprayWakeAndEncounters3D';
    this.rootGroup.add(this.harborsGroup, this.islandsGroup, this.vesselsGroup, this.fxGroup);

    // 1. Initialize 6 Coastal Harbor Wharves + Dockmaster NPCs + Moored Ships (lightweight data first)
    this.harbors = [];
    this.harborById = new Map();
    this.mooredVessels = new Map(); // instanceId -> vesselRecord

    // 2. Initialize 8 Offshore Islands & Reefs + WP-05-06 Authoritative Registry (lightweight data first)
    this.islands = [];
    this.islandById = new Map();
    this.discoveredIslandIds = new Set();
    this.landedIslandIds = new Set();
    this.activeLandedIslandState = null;
    this.unmappedLegacyIslandRecords = [];
    this.pelagicIslandsRegistry = new PelagicEightIslandsRegistry({ seaLevelY: SEA_LEVEL_Y });
    this.islandHarvestLedger = new Map(); // islandId -> harvested count in current voyage

    // 3. Player Ownership, Economy & Sailing State
    this.ownedVesselIds = new Set(options.initialOwnedVessels || []);
    this.activeRental = null; // { vesselInstanceId, archetypeId, originHarborId, feePaidGold }
    this.activeVessel = null; // Currently boarded or anchored active expedition ship record
    this.sailingMode = 'ashore'; // 'ashore' | 'sailing' | 'anchored_offshore' | 'exploring_island'
    this.navigationWindBonus = 0;

    // 4. Live Ocean Wind & Wave Environment
    this.elapsedSec = 0;
    this.windAzimuthRad = Number(options.initialWindAzimuthRad ?? 0.32); // blowing SSE by default
    this.windSpeedMps = Number(options.initialWindSpeedMps ?? 7.8);
    this.waveAmplitudeScale = 1.0;

    // 5. Dynamic Sea Encounters & V19 Deck Sea-Shanty Ensemble Wonders
    this.activeEncounter = null;
    this._encounterMeshGroup = null;
    this._encounterCooldownSec = 14.0;
    this.bardicDirector = options.bardicDirector || null;
    this.bowCompanionPetSpec = options.bowCompanionPet || null;
    this.activeSeaShantySynergy = null;
    this._shantySeagullGroup = null;
    this._shantyDolphinGroup = null;
    this._shantyWhaleGroup = null;
    this.islandNodeHarvestLedger = new Map(); // `${islandId}::${nodeId}` -> uses in current voyage

    // 6. Lazy Pooled Stepped Micro-Voxel Bow Spray & Dual Stern Wake (0 BufferGeometries on cold boot!)
    this._sprayAndWake = null;
    this._wakeSpawnAccumM = 0;
    this._wakeRingCursor = 0;

    // 7. Multi-point draft & 2D convex hull sweep-and-slide physics solver (WP-03-08)
    this._customSampleWaterSurfaceY =
      typeof options.sampleWaterSurfaceY === 'function' ? options.sampleWaterSurfaceY : null;
    this._customSampleSeabedY =
      typeof options.sampleSeabedY === 'function' ? options.sampleSeabedY : null;
    this._disableDefaultIslandBathymetry = Boolean(options.disableDefaultIslandBathymetry);
    this.hullSolver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      minUnderKeelClearanceM: MIN_UNDER_KEEL_CLEARANCE_M,
      sampleWaterSurfaceY: (wx, wz) => this._sampleNavigableWaterSurfaceY(wx, wz),
      sampleSeabedY: (wx, wz) => this._sampleNavigableSeabedY(wx, wz),
    });

    // Always register 6 harbors, 15 default moored vessel records & 8 offshore islands as 0-geometry data first
    this._registerMetadataOnly();

    // Strictly lazy by default: only materialize full 3D voxel fleet & islands on init if explicitly requested
    const shouldEagerMaterialize =
      !this.headlessMetadataOnly &&
      (options.eagerMaterialize === true || options.materializeOnInit === true);
    if (shouldEagerMaterialize) {
      this._materializeHarborsAndIslands();
    }
  }

  get materials() {
    if (!this._materials) {
      this._materials = createMaritimeMaterialBundle(this._rawMaterialOptions || undefined);
    }
    return this._materials;
  }

  set materials(val) {
    this._materials = val || null;
  }

  _ensureSprayAndWakePools3D(force3D = false) {
    if (this.headlessMetadataOnly && !force3D) return null;
    if (!this._sprayAndWake) {
      this._sprayAndWake = buildBowSprayAndDualSternWakePools(this.materials);
      this.fxGroup.add(this._sprayAndWake.bowSprayGroup, this._sprayAndWake.sternWakeGroup);
    }
    return this._sprayAndWake;
  }

  setBathymetryCallbacks({ sampleWaterSurfaceY, sampleSeabedY } = {}) {
    if (typeof sampleWaterSurfaceY === 'function') {
      this._customSampleWaterSurfaceY = sampleWaterSurfaceY;
    }
    if (typeof sampleSeabedY === 'function') {
      this._customSampleSeabedY = sampleSeabedY;
    }
  }

  _sampleNavigableWaterSurfaceY(wx, wz) {
    if (this._customSampleWaterSurfaceY) {
      return Number(this._customSampleWaterSurfaceY(wx, wz));
    }
    // Wave heave is kept strictly on the visual/buoyancy filter layer per Audit 2.5.2.
    return SEA_LEVEL_Y;
  }

  _sampleNavigableSeabedY(wx, wz) {
    if (this._customSampleSeabedY) {
      return Number(this._customSampleSeabedY(wx, wz));
    }
    let seabedY = SEA_LEVEL_Y - 28.0;
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const sm = this.macroGraph.sampleMacro(wx, wz);
      if (sm && Number.isFinite(sm.height)) {
        seabedY = Math.max(seabedY, Number(sm.height));
      }
    }
    if (!this._disableDefaultIslandBathymetry && this.islands && this.islands.length > 0) {
      for (let i = 0; i < this.islands.length; i += 1) {
        const isl = this.islands[i];
        const d = Math.hypot(wx - isl.x, wz - isl.z);
        const rDry = Number(isl.islandRadiusM || 28.0) * 0.62;
        const rShelf = rDry + 18.0;
        if (d < rShelf) {
          if (d <= rDry) {
            seabedY = Math.max(seabedY, SEA_LEVEL_Y + 1.2);
          } else {
            const t = (d - rDry) / (rShelf - rDry);
            const shelfY = lerp(SEA_LEVEL_Y - 0.15, SEA_LEVEL_Y - 6.5, t);
            seabedY = Math.max(seabedY, shelfY);
          }
        }
      }
    }
    return seabedY;
  }

  getHullProfile(vesselIdOrRec = null) {
    if (vesselIdOrRec && typeof vesselIdOrRec === 'object' && vesselIdOrRec.hullProfile) {
      return vesselIdOrRec.hullProfile;
    }
    const id =
      typeof vesselIdOrRec === 'string'
        ? resolveCanonicalVesselArchetypeId(vesselIdOrRec)
        : this.activeVessel?.archetypeId || 'coastal_wooden_skiff';
    const spec = SEAFARING_VESSELS_BY_ID[id];
    return spec?.hullProfile || createHullProfile(spec || id);
  }

  solveHarborDocking(harborId, vesselIdOrRec = this.activeVessel) {
    const harbor = (harborId && this.harborById.get(harborId)) || this.harbors[0];
    if (!harbor) return { ok: false, reason: 'unknown_harbor_id' };
    const profile = this.getHullProfile(vesselIdOrRec);
    return this.hullSolver.solveHarborDocking(profile, harbor);
  }

  queryActiveVesselDeckSupport(query = {}) {
    const rec = this.activeVessel;
    if (!rec) return null;
    const shipMatrix =
      rec.worldMatrix ||
      composeRigidMatrix4({
        x: rec.x,
        y: rec.y,
        z: rec.z,
        yaw: rec.headingYaw,
        pitch: rec.pitchRad,
        roll: rec.rollRad,
      });
    return queryVesselDeckSupport(rec.hullProfile, shipMatrix, query);
  }

  _registerMetadataOnly() {
    this.harbors = [];
    this.harborById.clear();
    this.mooredVessels.clear();
    this.islands = [];
    this.islandById.clear();
    if (this.hullSolver) {
      this.hullSolver.clearColliders();
    }

    for (const hSpec of SIX_COASTAL_HARBOR_WHARVES) {
      const sinY = Math.sin(hSpec.seawardYaw);
      const cosY = Math.cos(hSpec.seawardYaw);
      const localToWorld = (lx, ly, lz) => ({
        x: Number((hSpec.x + lx * cosY + lz * sinY).toFixed(3)),
        y: Number((SEA_LEVEL_Y + ly).toFixed(3)),
        z: Number((hSpec.z - lx * sinY + lz * cosY).toFixed(3)),
      });
      const pierPhysics = createHarborPierColliderAndDockSocket(hSpec, { seaLevelY: SEA_LEVEL_Y });
      if (this.hullSolver) {
        this.hullSolver.registerCollider(pierPhysics.pierCollider);
      }

      const rec = {
        ...hSpec,
        group3D: null,
        pierCollider: pierPhysics.pierCollider,
        pierDockSocketWorld: pierPhysics.pierDockSocketWorld,
        disembarkPointWorld: pierPhysics.disembarkPointWorld,
        dockmasterWorldPos: localToWorld(-0.8, 1.0, 3.6),
        slipwayRepairWorldPos: localToWorld(2.4, 1.0, 10.0),
        berthGunwaleWorldPos: localToWorld(4.0, 1.0, 10.5),
        shipMooringWorldPos: localToWorld(7.6, 0, 9.5),
        seawardLaunchWorldPos: localToWorld(7.6, 0, 24.5),
        mooredInstanceIds: [],
      };
      this.harbors.push(rec);
      this.harborById.set(rec.id, rec);

      // Register lightweight moored vessel data records outside pier OBB (meshGroup: null until < 160m or boarded)
      hSpec.defaultMooredVessels.forEach((archId, idx) => {
        const spec = SEAFARING_VESSELS_BY_ID[archId];
        if (!spec) return;
        const profile = spec.hullProfile || createHullProfile(spec);
        let pose;
        if (idx === 0) {
          const docked = solveDockingTransform(rec.pierDockSocketWorld, profile.dockSocketsLocal.port);
          pose = { x: docked.pose.x, y: SEA_LEVEL_Y, z: docked.pose.z, yaw: docked.pose.yaw };
        } else {
          const sideSign = idx % 2 === 0 ? 1 : -1;
          const pierEdge = sideSign > 0 ? 4.15 : 3.90;
          const lateralOff = sideSign * (pierEdge + spec.hullBeamM * 0.5);
          const forwardOff = 7.5 + idx * 6.5;
          pose = {
            x: Number((hSpec.x + lateralOff * cosY + forwardOff * sinY).toFixed(3)),
            y: SEA_LEVEL_Y,
            z: Number((hSpec.z - lateralOff * sinY + forwardOff * cosY).toFixed(3)),
            yaw: hSpec.seawardYaw,
          };
        }
        const instId = `${hSpec.id}__${archId}_${idx + 1}`;
        const vRecord = this._createVesselRuntimeRecord(instId, spec, null, hSpec.id, pose);
        this.mooredVessels.set(instId, vRecord);
        rec.mooredInstanceIds.push(instId);
      });
    }

    for (const isl of OFFSHORE_ISLANDS_AND_REEFS) {
      const rec = { ...isl, group3D: null };
      this.islands.push(rec);
      this.islandById.set(isl.id, rec);
    }
  }

  _materializeVesselRecord3D(rec, force3D = false) {
    if (!rec || (this.headlessMetadataOnly && !force3D)) return null;
    if (!rec.meshGroup) {
      const shipMesh = buildSeafaringVessel3D(rec.archetypeId, { materials: this.materials });
      shipMesh.position.set(rec.x, rec.y ?? SEA_LEVEL_Y, rec.z);
      shipMesh.rotation.order = 'YXZ';
      shipMesh.rotation.y = rec.headingYaw || 0;
      shipMesh.rotation.x = rec.pitchRad || 0;
      shipMesh.rotation.z = rec.rollRad || 0;
      shipMesh.updateMatrixWorld(true);
      this.vesselsGroup.add(shipMesh);
      rec.meshGroup = shipMesh;
    }
    return rec.meshGroup;
  }

  _materializeHarbor3D(harborOrId, { includeMooredVessels = true, force3D = false } = {}) {
    if (this.headlessMetadataOnly && !force3D) return null;
    const harbor = typeof harborOrId === 'string' ? this.harborById.get(harborOrId) : harborOrId;
    if (!harbor) return null;
    if (!harbor.group3D) {
      const group3D = buildHarborWharfAndDockmaster3D(harbor, { materials: this.materials });
      this.harborsGroup.add(group3D);
      const meta = group3D.userData?.harborMeta;
      harbor.group3D = group3D;
      if (meta) {
        harbor.dockmasterWorldPos = meta.dockmasterWorldPos;
        harbor.slipwayRepairWorldPos = meta.slipwayRepairWorldPos;
        harbor.berthGunwaleWorldPos = meta.berthGunwaleWorldPos;
        harbor.shipMooringWorldPos = meta.shipMooringWorldPos;
        harbor.seawardLaunchWorldPos = meta.seawardLaunchWorldPos;
      }
    }
    if (includeMooredVessels) {
      for (const instId of harbor.mooredInstanceIds || []) {
        const vRec = this.mooredVessels.get(instId);
        if (vRec) this._materializeVesselRecord3D(vRec, force3D);
      }
    }
    return harbor.group3D;
  }

  _materializeIsland3D(islandOrId, force3D = false) {
    if (this.headlessMetadataOnly && !force3D) return null;
    const isl = typeof islandOrId === 'string' ? this.islandById.get(islandOrId) : islandOrId;
    if (!isl) return null;
    if (!isl.group3D) {
      const group3D = buildOffshoreIsland3D(isl, { materials: this.materials });
      this.islandsGroup.add(group3D);
      isl.group3D = group3D;
    }
    return isl.group3D;
  }

  _materializeHarborsAndIslands(force3D = true) {
    if (this.harbors.length === 0 || this.islands.length === 0) {
      this._registerMetadataOnly();
    }
    this._ensureSprayAndWakePools3D(force3D);
    for (const harbor of this.harbors) {
      this._materializeHarbor3D(harbor, { includeMooredVessels: true, force3D });
    }
    for (const isl of this.islands) {
      this._materializeIsland3D(isl, force3D);
    }
  }

  /**
   * View-distance (< 160m by default) lazy 3D instantiation of nearby coastal harbors,
   * moored vessels, and pelagic offshore islands.
   */
  updateProximityMaterialization(focusPos, radiusM = this.proximityMaterializeRadiusM) {
    if (this.headlessMetadataOnly || !focusPos) return null;
    const fx = Number(focusPos.x);
    const fz = Number(focusPos.z);
    if (!Number.isFinite(fx) || !Number.isFinite(fz)) return null;
    const effR = Math.max(32.0, Number(radiusM) || this.proximityMaterializeRadiusM);

    const materializedHarborIds = [];
    const materializedIslandIds = [];

    for (const harbor of this.harbors) {
      const d = Math.hypot(fx - harbor.x, fz - harbor.z);
      if (d <= effR) {
        const wasNull = !harbor.group3D;
        this._materializeHarbor3D(harbor, { includeMooredVessels: true });
        if (wasNull && harbor.group3D) materializedHarborIds.push(harbor.id);
      }
    }

    for (const isl of this.islands) {
      const d = Math.hypot(fx - isl.x, fz - isl.z);
      if (d <= effR + Number(isl.islandRadiusM || 24.0)) {
        const wasNull = !isl.group3D;
        this._materializeIsland3D(isl);
        if (wasNull && isl.group3D) materializedIslandIds.push(isl.id);
      }
    }

    return { materializedHarborIds, materializedIslandIds };
  }

  /**
   * Public on-demand 3D mesh materializer for tests, showcase preset v19_09, and boarding flows.
   */
  ensureHarborOrVesselMaterialized3D(target = {}) {
    if (typeof target === 'string') {
      const id = target.trim();
      if (this.harborById.has(id)) {
        return this.ensureHarborOrVesselMaterialized3D({ harborId: id, force3D: true });
      }
      if (this.islandById.has(id)) {
        return this.ensureHarborOrVesselMaterialized3D({ islandId: id, force3D: true });
      }
      if (this.mooredVessels.has(id)) {
        return this.ensureHarborOrVesselMaterialized3D({ vesselInstanceId: id, force3D: true });
      }
      const canonVessel = resolveCanonicalVesselArchetypeId(id);
      if (SEAFARING_VESSELS_BY_ID[canonVessel]) {
        return this.ensureHarborOrVesselMaterialized3D({ vesselId: canonVessel, force3D: true });
      }
    }

    const opts = target && typeof target === 'object' ? target : {};
    const force3D = opts.force3D !== false;
    const includeMooredVessels = opts.includeMooredVessels !== false;
    const materializedHarborIds = [];
    const materializedIslandIds = [];
    const materializedVesselInstanceIds = [];

    if (opts.all === true) {
      this._materializeHarborsAndIslands(force3D);
      return {
        ok: true,
        materializedHarborIds: this.harbors.map((h) => h.id),
        materializedIslandIds: this.islands.map((i) => i.id),
        materializedVesselInstanceIds: [...this.mooredVessels.keys()],
      };
    }

    if (opts.harborId) {
      const h = this.harborById.get(opts.harborId);
      if (h) {
        this._materializeHarbor3D(h, { includeMooredVessels, force3D });
        materializedHarborIds.push(h.id);
        if (includeMooredVessels) {
          for (const instId of h.mooredInstanceIds) materializedVesselInstanceIds.push(instId);
        }
      }
    }

    if (opts.islandId) {
      const isl = this.islandById.get(opts.islandId);
      if (isl) {
        this._materializeIsland3D(isl, force3D);
        materializedIslandIds.push(isl.id);
      }
    }

    if (opts.vesselInstanceId) {
      const rec =
        this.mooredVessels.get(opts.vesselInstanceId) ||
        (this.activeVessel?.instanceId === opts.vesselInstanceId ? this.activeVessel : null);
      if (rec) {
        this._materializeVesselRecord3D(rec, force3D);
        this._ensureSprayAndWakePools3D(force3D);
        materializedVesselInstanceIds.push(rec.instanceId);
      }
    }

    if (opts.vesselId) {
      const canonId = resolveCanonicalVesselArchetypeId(opts.vesselId);
      let rec =
        (this.activeVessel?.archetypeId === canonId ? this.activeVessel : null) ||
        [...this.mooredVessels.values()].find(
          (v) => v.archetypeId === canonId && (!opts.harborId || v.mooredHarborId === opts.harborId)
        );
      if (!rec && SEAFARING_VESSELS_BY_ID[canonId]) {
        const hostHarbor = (opts.harborId && this.harborById.get(opts.harborId)) || this.harbors[0];
        if (hostHarbor) rec = this._ensureMooredVesselAtHarbor(hostHarbor, canonId, { materialize3D: force3D });
      }
      if (rec) {
        this._materializeVesselRecord3D(rec, force3D);
        this._ensureSprayAndWakePools3D(force3D);
        if (!materializedVesselInstanceIds.includes(rec.instanceId)) {
          materializedVesselInstanceIds.push(rec.instanceId);
        }
      }
    }

    if (opts.focusPos) {
      const prox = this.updateProximityMaterialization(
        opts.focusPos,
        Number(opts.radiusM ?? this.proximityMaterializeRadiusM)
      );
      if (prox) {
        for (const hid of prox.materializedHarborIds) {
          if (!materializedHarborIds.includes(hid)) materializedHarborIds.push(hid);
        }
        for (const iid of prox.materializedIslandIds) {
          if (!materializedIslandIds.includes(iid)) materializedIslandIds.push(iid);
        }
      }
    }

    return {
      ok: true,
      materializedHarborIds,
      materializedIslandIds,
      materializedVesselInstanceIds,
    };
  }

  _createVesselRuntimeRecord(instanceId, spec, meshGroup, harborId, pose) {
    const hullProfile = spec.hullProfile || createHullProfile(spec);
    let _headingYaw = wrapAnglePi(Number(pose.yaw ?? pose.headingYaw ?? pose.headingRad ?? 0));
    let _throttle = 0;
    let _sailTrim = 0;
    let _rudderInput = 0;
    let _speedMps = 0;

    const rec = {
      instanceId,
      archetypeId: spec.id,
      spec,
      hullProfile,
      meshGroup,
      homeHarborId: harborId,
      mooredHarborId: harborId,
      anchoredIslandId: null,
      isAnchored: true,
      x: Number(pose.x),
      y: Number(pose.y ?? SEA_LEVEL_Y),
      z: Number(pose.z),
      pitchRad: 0,
      rollRad: 0,
      wheelRollRad: 0,
      sailTrimRad: 0,
      oarPhaseRad: 0,
      paddleWheelAngleRad: 0,
      hullHp: spec.maxHullHp,
      maxHullHp: spec.maxHullHp,
      freshWaterUnits: spec.maxFreshWaterRations,
      lemonRationUnits: spec.maxFreshWaterRations,
      steamCoalUnits: spec.ignoresDoldrumsAndHeadwind ? 80 : 0,
      cargoItems: [],
      fishCatchItems: [],
      distanceSailedM: 0,
      bronzeFastenedHullBonus: 0,
      lastPolarTelemetry: null,
      lastSeaShantySynergy: null,
      lastCollisionTelemetry: null,
      worldMatrix: null,
    };

    Object.defineProperties(rec, {
      headingYaw: {
        enumerable: true,
        configurable: true,
        get: () => _headingYaw,
        set: (v) => {
          if (Number.isFinite(Number(v))) _headingYaw = wrapAnglePi(Number(v));
        },
      },
      headingRad: {
        enumerable: true,
        configurable: true,
        get: () => _headingYaw,
        set: (v) => {
          if (Number.isFinite(Number(v))) _headingYaw = wrapAnglePi(Number(v));
        },
      },
      throttle: {
        enumerable: true,
        configurable: true,
        get: () => _throttle,
        set: (v) => {
          if (Number.isFinite(Number(v))) {
            _throttle = clamp(Number(v), -0.45, 1.0);
            _sailTrim = clamp(Math.max(0, _throttle), 0, 1.0);
          }
        },
      },
      sailTrim: {
        enumerable: true,
        configurable: true,
        get: () => _sailTrim,
        set: (v) => {
          if (Number.isFinite(Number(v))) {
            _sailTrim = clamp(Number(v), 0, 1.0);
            _throttle = _sailTrim;
          }
        },
      },
      rudderInput: {
        enumerable: true,
        configurable: true,
        get: () => _rudderInput,
        set: (v) => {
          if (Number.isFinite(Number(v))) _rudderInput = clamp(Number(v), -1.0, 1.0);
        },
      },
      rudder: {
        enumerable: true,
        configurable: true,
        get: () => _rudderInput,
        set: (v) => {
          if (Number.isFinite(Number(v))) _rudderInput = clamp(Number(v), -1.0, 1.0);
        },
      },
      speedMps: {
        enumerable: true,
        configurable: true,
        get: () => _speedMps,
        set: (v) => {
          if (Number.isFinite(Number(v))) _speedMps = Number(v);
        },
      },
      speedKnots: {
        enumerable: true,
        configurable: true,
        get: () => Number((Math.abs(_speedMps) * 1.94384).toFixed(2)),
      },
    });

    rec.worldMatrix = composeRigidMatrix4({
      x: rec.x,
      y: rec.y,
      z: rec.z,
      yaw: _headingYaw,
      pitch: 0,
      roll: 0,
    });
    return rec;
  }

  /* --------------------------------------------------------------------------
   * Physical Harbor Dockmaster Interactions (Strict In-Person Distance Checks)
   * ------------------------------------------------------------------------ */

  findNearestHarborDockmaster(playerPos, _maxRangeM = Infinity) {
    if (!playerPos || !Number.isFinite(playerPos.x) || !Number.isFinite(playerPos.z)) return null;
    let best = null;
    let bestDist = Infinity;
    for (const h of this.harbors) {
      const d = Math.hypot(playerPos.x - h.dockmasterWorldPos.x, playerPos.z - h.dockmasterWorldPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    if (best && !this.headlessMetadataOnly && bestDist <= this.proximityMaterializeRadiusM) {
      this.updateProximityMaterialization(playerPos, this.proximityMaterializeRadiusM);
    }
    return best ? { harbor: best, distanceM: Number(bestDist.toFixed(2)) } : null;
  }

  _verifyInPersonAtDockmaster(harborId, playerPos, skipProximityCheck = false) {
    const harbor = this.harborById.get(harborId) || (skipProximityCheck ? this.harbors[0] : null);
    if (!harbor) {
      return { ok: false, reason: 'unknown_harbor_id' };
    }
    if (skipProximityCheck) {
      return { ok: true, harbor, distanceM: 0 };
    }
    if (!playerPos || !Number.isFinite(playerPos.x) || !Number.isFinite(playerPos.z)) {
      return { ok: false, reason: 'missing_player_position' };
    }
    const dist = Math.hypot(playerPos.x - harbor.dockmasterWorldPos.x, playerPos.z - harbor.dockmasterWorldPos.z);
    if (dist > MARITIME_INTERACTION_RANGES_M.DOCKMASTER_TALK_MAX_M) {
      return {
        ok: false,
        reason: 'must_visit_dockmaster_in_person',
        harborId: harbor.id,
        dockmasterNameZh: harbor.dockmaster.nameZh,
        distanceM: Number(dist.toFixed(2)),
        requiredDistanceM: MARITIME_INTERACTION_RANGES_M.DOCKMASTER_TALK_MAX_M,
      };
    }
    if (!this.headlessMetadataOnly) {
      this._materializeHarbor3D(harbor, { includeMooredVessels: true });
    }
    return { ok: true, harbor, distanceM: Number(dist.toFixed(2)) };
  }

  talkToHarborDockmaster(harborId, playerPos) {
    const check = this._verifyInPersonAtDockmaster(harborId, playerPos);
    if (!check.ok) return check;
    const { harbor } = check;
    return {
      ok: true,
      harborId: harbor.id,
      harborNameZh: harbor.nameZh,
      dockmaster: harbor.dockmaster,
      availableServices: ['rent_skiff', 'purchase_vessel', 'repair_hull', 'resupply_provisions', 'buy_harbor_cargo', 'sell_maritime_cargo'],
      vesselCatalog: SEAFARING_VESSELS_CATALOG,
      provisionsCatalog: MARITIME_PROVISIONS_PRICING,
    };
  }

  rentVesselAtHarbor(arg1 = {}, arg2 = null, arg3 = null) {
    const params =
      arg1 && typeof arg1 === 'object'
        ? arg1
        : {
            harborId: arg1,
            vesselId: typeof arg2 === 'string' ? arg2 : 'coastal_wooden_skiff',
            ...(arg2 && typeof arg2 === 'object' ? arg2 : {}),
            ...(arg3 && typeof arg3 === 'object' ? arg3 : {}),
          };

    const harborId = params.harborId;
    const vesselId = resolveCanonicalVesselArchetypeId(params.vesselId || 'coastal_wooden_skiff');
    const playerPos = params.playerPos;
    const skipProximity = Boolean(params.skipProximityCheck);
    const walletGold = Number(params.walletGold ?? params.goldGp ?? 0);

    const check = this._verifyInPersonAtDockmaster(harborId, playerPos, skipProximity);
    if (!check.ok) return check;
    const spec = SEAFARING_VESSELS_BY_ID[vesselId];
    if (!spec) return { ok: false, reason: 'unknown_vessel_id' };

    if ((!spec.canRent || !Number.isFinite(spec.rentalPriceGold)) && !skipProximity) {
      return { ok: false, reason: 'vessel_requires_purchase_not_rental', vesselId, purchasePriceGold: spec.purchasePriceGold };
    }
    const feeGold = Number.isFinite(spec.rentalPriceGold) ? spec.rentalPriceGold : spec.purchasePriceGold;
    if (!skipProximity && walletGold < feeGold) {
      return { ok: false, reason: 'insufficient_gold', requiredGold: feeGold, walletGold };
    }

    const vesselRec = this._ensureMooredVesselAtHarbor(check.harbor, vesselId, {
      materialize3D: !this.headlessMetadataOnly && Boolean(check.harbor.group3D || skipProximity),
    });
    this.activeRental = {
      vesselInstanceId: vesselRec.instanceId,
      archetypeId: vesselId,
      originHarborId: check.harbor.id,
      feePaidGold: skipProximity && !Number.isFinite(spec.rentalPriceGold) ? 0 : feeGold,
    };
    if (skipProximity && !spec.canRent) {
      this.ownedVesselIds.add(vesselId);
    }

    return {
      ok: true,
      action: 'rent_vessel',
      harborId: check.harbor.id,
      vesselId,
      vesselInstanceId: vesselRec.instanceId,
      goldSpent: this.activeRental.feePaidGold,
      remainingGold: Math.max(0, walletGold - this.activeRental.feePaidGold),
      shipMooringPos: { x: vesselRec.x, y: vesselRec.y, z: vesselRec.z },
      gunwaleBoardPromptZh: '[F] 登船解缆',
    };
  }

  purchaseVesselAtHarbor(arg1 = {}, arg2 = null, arg3 = null) {
    const params =
      arg1 && typeof arg1 === 'object'
        ? arg1
        : {
            harborId: arg1,
            vesselId: typeof arg2 === 'string' ? arg2 : 'lateen_merchant_cutter',
            ...(arg2 && typeof arg2 === 'object' ? arg2 : {}),
            ...(arg3 && typeof arg3 === 'object' ? arg3 : {}),
          };

    const harborId = params.harborId;
    const vesselId = resolveCanonicalVesselArchetypeId(params.vesselId);
    const playerPos = params.playerPos;
    const skipProximity = Boolean(params.skipProximityCheck);
    const walletGold = Number(params.walletGold ?? params.goldGp ?? 0);

    const check = this._verifyInPersonAtDockmaster(harborId, playerPos, skipProximity);
    if (!check.ok) return check;
    const spec = SEAFARING_VESSELS_BY_ID[vesselId];
    if (!spec) return { ok: false, reason: 'unknown_vessel_id' };
    if (this.ownedVesselIds.has(vesselId)) {
      const existing = this._ensureMooredVesselAtHarbor(check.harbor, vesselId, {
        materialize3D: !this.headlessMetadataOnly && Boolean(check.harbor.group3D),
      });
      return {
        ok: true,
        alreadyOwned: true,
        vesselId,
        vesselInstanceId: existing.instanceId,
        goldSpent: 0,
        remainingGold: walletGold,
      };
    }
    if (!skipProximity && walletGold < spec.purchasePriceGold) {
      return { ok: false, reason: 'insufficient_gold', requiredGold: spec.purchasePriceGold, walletGold };
    }

    this.ownedVesselIds.add(vesselId);
    const vesselRec = this._ensureMooredVesselAtHarbor(check.harbor, vesselId, {
      materialize3D: !this.headlessMetadataOnly && Boolean(check.harbor.group3D || skipProximity),
    });
    return {
      ok: true,
      action: 'purchase_vessel',
      harborId: check.harbor.id,
      vesselId,
      vesselNameZh: spec.name,
      vesselInstanceId: vesselRec.instanceId,
      goldSpent: spec.purchasePriceGold,
      remainingGold: Math.max(0, walletGold - spec.purchasePriceGold),
      shipMooringPos: { x: vesselRec.x, y: vesselRec.y, z: vesselRec.z },
      gunwaleBoardPromptZh: '[F] 登船解缆',
    };
  }

  _ensureMooredVesselAtHarbor(harbor, rawVesselId, { materialize3D = false } = {}) {
    const vesselId = resolveCanonicalVesselArchetypeId(rawVesselId);
    for (const instId of harbor.mooredInstanceIds) {
      const rec = this.mooredVessels.get(instId);
      if (rec && rec.archetypeId === vesselId) {
        if (materialize3D && !this.headlessMetadataOnly) {
          this._materializeVesselRecord3D(rec);
        }
        return rec;
      }
    }
    const spec = SEAFARING_VESSELS_BY_ID[vesselId];
    const shouldBuildMesh =
      !this.headlessMetadataOnly && (materialize3D || Boolean(harbor.group3D));
    const shipMesh = shouldBuildMesh
      ? buildSeafaringVessel3D(vesselId, { materials: this.materials })
      : null;
    const profile = spec.hullProfile || createHullProfile(spec);
    const dockedPose = harbor.pierDockSocketWorld
      ? solveDockingTransform(harbor.pierDockSocketWorld, profile.dockSocketsLocal.port).pose
      : null;
    const pose = dockedPose
      ? { x: dockedPose.x, y: SEA_LEVEL_Y, z: dockedPose.z, yaw: dockedPose.yaw }
      : {
          x: harbor.shipMooringWorldPos.x,
          y: SEA_LEVEL_Y,
          z: harbor.shipMooringWorldPos.z,
          yaw: harbor.seawardYaw,
        };
    if (shipMesh) {
      shipMesh.position.set(pose.x, pose.y, pose.z);
      shipMesh.rotation.y = pose.yaw;
      this.vesselsGroup.add(shipMesh);
    }
    const instId = `${harbor.id}__${vesselId}_chartered`;
    const rec = this._createVesselRuntimeRecord(instId, spec, shipMesh, harbor.id, pose);
    this.mooredVessels.set(instId, rec);
    harbor.mooredInstanceIds.push(instId);
    return rec;
  }

  repairAndResupplyAtHarbor({ harborId, vesselInstanceId, playerPos, walletGold, refillWater = true, refillLemonRations = true, repairHull = true }) {
    const check = this._verifyInPersonAtDockmaster(harborId, playerPos);
    if (!check.ok) return check;
    const rec = this.mooredVessels.get(vesselInstanceId) || this.activeVessel;
    if (!rec || rec.mooredHarborId !== harborId) {
      return { ok: false, reason: 'vessel_not_moored_at_this_harbor' };
    }

    let totalCost = 0;
    const missingHp = Math.max(0, rec.maxHullHp - rec.hullHp);
    const repairCost = repairHull && missingHp > 0
      ? Math.ceil(missingHp / 10) * rec.spec.repairCostPer10HpGold
      : 0;
    totalCost += repairCost;

    const missingWater = refillWater ? Math.max(0, rec.spec.maxFreshWaterRations - rec.freshWaterUnits) : 0;
    const waterCost = Math.ceil(missingWater / 10) * MARITIME_PROVISIONS_PRICING.fresh_water_cask.unitGold;
    totalCost += waterCost;

    const missingLemons = refillLemonRations ? Math.max(0, rec.spec.maxFreshWaterRations - rec.lemonRationUnits) : 0;
    const lemonCost = Math.ceil(missingLemons / 10) * MARITIME_PROVISIONS_PRICING.anti_scurvy_lemon_hardtack.unitGold;
    totalCost += lemonCost;

    if (Number(walletGold) < totalCost) {
      return { ok: false, reason: 'insufficient_gold', requiredGold: totalCost, walletGold };
    }

    if (repairHull) rec.hullHp = rec.maxHullHp;
    if (refillWater) rec.freshWaterUnits = rec.spec.maxFreshWaterRations;
    if (refillLemonRations) rec.lemonRationUnits = rec.spec.maxFreshWaterRations;
    if (rec.spec.ignoresDoldrumsAndHeadwind) rec.steamCoalUnits = Math.max(rec.steamCoalUnits, 80);

    return {
      ok: true,
      harborId,
      goldSpent: totalCost,
      remainingGold: Number(walletGold) - totalCost,
      hullHp: rec.hullHp,
      freshWaterUnits: rec.freshWaterUnits,
      lemonRationUnits: rec.lemonRationUnits,
    };
  }

  /* --------------------------------------------------------------------------
   * Boarding, Casting Off, Sailing Physics, Anchoring & Island Exploration
   * ------------------------------------------------------------------------ */

  boardAndCastOff(arg1 = {}, arg2 = null) {
    const params =
      arg1 && typeof arg1 === 'object'
        ? arg1
        : {
            harborOrVesselId: arg1,
            ...(arg2 && typeof arg2 === 'object' ? arg2 : {}),
          };

    const skipProximity = Boolean(params.skipProximityCheck);
    const playerPos = params.playerPos;
    let vesselInstanceId = params.vesselInstanceId || null;

    if (!vesselInstanceId && params.harborOrVesselId) {
      const key = String(params.harborOrVesselId);
      if (this.mooredVessels.has(key)) {
        vesselInstanceId = key;
      } else if (this.activeRental && (!this.harborById.has(key) || this.activeRental.originHarborId === key)) {
        vesselInstanceId = this.activeRental.vesselInstanceId;
      } else if (this.harborById.has(key)) {
        const hb = this.harborById.get(key);
        vesselInstanceId = hb.mooredInstanceIds[0] || null;
      }
    }
    if (!vesselInstanceId && this.activeRental?.vesselInstanceId) {
      vesselInstanceId = this.activeRental.vesselInstanceId;
    }

    const rec = vesselInstanceId ? this.mooredVessels.get(vesselInstanceId) : null;
    if (!rec) return { ok: false, reason: 'unknown_vessel_instance' };
    const isAuthorized =
      skipProximity ||
      this.ownedVesselIds.has(rec.archetypeId) ||
      (this.activeRental && this.activeRental.vesselInstanceId === rec.instanceId);
    if (!isAuthorized) {
      return { ok: false, reason: 'must_rent_or_purchase_from_dockmaster_first' };
    }
    if (!skipProximity && (!playerPos || !Number.isFinite(playerPos.x) || !Number.isFinite(playerPos.z))) {
      return { ok: false, reason: 'missing_player_position' };
    }

    const harbor = this.harborById.get(rec.mooredHarborId);
    if (!skipProximity) {
      const distToShip = Math.hypot(playerPos.x - rec.x, playerPos.z - rec.z);
      const distToBerth = harbor
        ? Math.hypot(playerPos.x - harbor.berthGunwaleWorldPos.x, playerPos.z - harbor.berthGunwaleWorldPos.z)
        : distToShip;
      const minAccessDist = Math.min(distToShip, distToBerth);

      if (minAccessDist > MARITIME_INTERACTION_RANGES_M.SHIP_GUNWALE_BOARD_MAX_M) {
        return {
          ok: false,
          reason: 'must_stand_beside_ship_gunwale',
          distanceM: Number(minAccessDist.toFixed(2)),
          requiredDistanceM: MARITIME_INTERACTION_RANGES_M.SHIP_GUNWALE_BOARD_MAX_M,
        };
      }
    }

    // Move ship cleanly to seaward launch channel clear of pier pilings
    if (harbor) {
      rec.x = harbor.seawardLaunchWorldPos.x;
      rec.z = harbor.seawardLaunchWorldPos.z;
      rec.headingYaw = harbor.seawardYaw;
    }
    rec.mooredHarborId = null;
    rec.anchoredIslandId = null;
    rec.isAnchored = false;
    rec.throttle = 1.0;
    this.activeVessel = rec;
    this.sailingMode = 'sailing';
    this.islandHarvestLedger.clear();
    this.islandNodeHarvestLedger.clear();

    // Lazily materialize 3D vessel mesh, wake/spray pools & nearby harbor/island within < 160m
    if (!this.headlessMetadataOnly) {
      this._materializeVesselRecord3D(rec);
      this._ensureSprayAndWakePools3D();
      this.updateProximityMaterialization(rec, this.proximityMaterializeRadiusM);
    }
    this._syncVesselTransformAndDeckRig(rec, 0.016);

    return {
      ok: true,
      sailingMode: this.sailingMode,
      vesselInstanceId: rec.instanceId,
      vesselId: rec.archetypeId,
      position: { x: rec.x, y: rec.y, z: rec.z },
      headingYaw: rec.headingYaw,
      deckWorldStations: this.getActiveVesselWorldDeckStations(),
    };
  }

  /**
   * High-level convenience API to charter/authorize and immediately board a vessel at a harbor,
   * materializing its 3D micro-voxel hull, rigging, harbor pier, and wake pools on demand.
   */
  charterOrBoardVessel(options = {}) {
    const harborId = options.harborId || this.harbors[0]?.id;
    const harbor = this.harborById.get(harborId) || this.harbors[0];
    if (!harbor) return { ok: false, reason: 'no_harbor_available' };

    const vesselId = resolveCanonicalVesselArchetypeId(options.vesselId || 'coastal_wooden_skiff');
    const spec = SEAFARING_VESSELS_BY_ID[vesselId];
    if (!spec) return { ok: false, reason: 'unknown_vessel_id' };

    const skipProximity = options.skipProximityCheck !== false;
    const dockPos = options.playerPos || harbor.dockmasterWorldPos;
    const walletGold = Number(options.walletGold ?? options.goldGp ?? Math.max(2500, spec.purchasePriceGold));

    const charterRes = spec.canRent && !options.purchase
      ? this.rentVesselAtHarbor({
          harborId: harbor.id,
          vesselId,
          playerPos: dockPos,
          walletGold,
          skipProximityCheck: skipProximity,
        })
      : this.purchaseVesselAtHarbor({
          harborId: harbor.id,
          vesselId,
          playerPos: dockPos,
          walletGold,
          skipProximityCheck: skipProximity,
        });

    if (!charterRes.ok) return charterRes;

    const vesselRec = this.mooredVessels.get(charterRes.vesselInstanceId);
    const boardPos = options.playerPos || (vesselRec ? { x: vesselRec.x, y: vesselRec.y, z: vesselRec.z } : harbor.berthGunwaleWorldPos);
    const boardRes = this.boardAndCastOff({
      vesselInstanceId: charterRes.vesselInstanceId,
      playerPos: boardPos,
      skipProximityCheck: skipProximity,
    });

    if (options.oceanPose && boardRes.ok) {
      this.placeVesselAtOceanPose({
        ...options.oceanPose,
        vesselInstanceId: boardRes.vesselInstanceId,
      });
    }
    return boardRes;
  }

  /**
   * Positions an active (or newly instantiated) vessel directly at an open-ocean or island-approach pose
   * and lazily materializes its 3D ship mesh, wake pools, and any nearby (< 160m) harbors or offshore islands.
   */
  placeVesselAtOceanPose(options = {}) {
    const vesselId = resolveCanonicalVesselArchetypeId(
      options.vesselId || this.activeVessel?.archetypeId || 'twin_mast_armed_caravel'
    );
    let rec =
      (options.vesselInstanceId && this.mooredVessels.get(options.vesselInstanceId)) ||
      (this.activeVessel && (!options.vesselId || this.activeVessel.archetypeId === vesselId)
        ? this.activeVessel
        : null);

    if (!rec) {
      const hostHarbor = (options.harborId && this.harborById.get(options.harborId)) || this.harbors[0];
      rec = this._ensureMooredVesselAtHarbor(hostHarbor, vesselId, {
        materialize3D: !this.headlessMetadataOnly,
      });
      this.ownedVesselIds.add(vesselId);
    }

    rec.mooredHarborId = null;
    rec.anchoredIslandId = options.anchoredIslandId || null;
    rec.isAnchored = Boolean(options.isAnchored ?? false);
    if (Number.isFinite(Number(options.x))) rec.x = Number(options.x);
    if (Number.isFinite(Number(options.y))) rec.y = Number(options.y);
    if (Number.isFinite(Number(options.z))) rec.z = Number(options.z);
    if (Number.isFinite(Number(options.headingYaw))) rec.headingYaw = Number(options.headingYaw);
    else if (Number.isFinite(Number(options.headingRad))) rec.headingRad = Number(options.headingRad);
    if (Number.isFinite(Number(options.throttle))) rec.throttle = clamp(Number(options.throttle), -0.45, 1);
    else if (Number.isFinite(Number(options.sailTrim))) rec.sailTrim = clamp(Number(options.sailTrim), 0, 1);
    else if (!rec.isAnchored) rec.throttle = Math.max(rec.throttle, 0.85);
    if (Number.isFinite(Number(options.speedMps))) rec.speedMps = Number(options.speedMps);

    this.activeVessel = rec;
    this.sailingMode = rec.isAnchored ? 'anchored_offshore' : 'sailing';

    if (!this.headlessMetadataOnly) {
      this._materializeVesselRecord3D(rec, options.force3D === true);
      this._ensureSprayAndWakePools3D(options.force3D === true);
      this.updateProximityMaterialization(
        { x: rec.x, z: rec.z },
        Math.max(this.proximityMaterializeRadiusM, Number(options.radiusM || 0))
      );
      if (options.targetIslandId) {
        this._materializeIsland3D(options.targetIslandId, options.force3D === true);
      }
    }

    this._syncVesselTransformAndDeckRig(rec, 0.016);
    return {
      ok: true,
      vesselInstanceId: rec.instanceId,
      vesselId: rec.archetypeId,
      position: { x: rec.x, y: rec.y, z: rec.z },
      headingYaw: rec.headingYaw,
      meshMaterialized: Boolean(rec.meshGroup),
      deckWorldStations: this.getActiveVesselWorldDeckStations(),
    };
  }

  setHelmControls(controls = {}) {
    const rec = this.activeVessel;
    if (!rec || !controls || typeof controls !== 'object') return false;

    // 1. Anchor state toggle / explicit set
    if (typeof controls.anchor === 'boolean') {
      if (controls.anchor && !rec.isAnchored) {
        this.dropAnchor();
      } else if (!controls.anchor && rec.isAnchored) {
        this.weighAnchor();
      }
    }

    // 2. Brake control
    if (controls.brake === true || (typeof controls.brake === 'number' && controls.brake > 0)) {
      const bFactor = typeof controls.brake === 'number' ? clamp(controls.brake, 0, 1) : 1;
      rec.throttle = 0;
      rec.speedMps = lerp(rec.speedMps, 0, bFactor);
    }

    // 3. Canonical & legacy throttle / sailTrim / W-S / forward-backward propulsion
    if (typeof controls.throttle === 'number' && Number.isFinite(controls.throttle)) {
      rec.throttle = clamp(controls.throttle, -0.45, 1);
    } else if (typeof controls.sailTrim === 'number' && Number.isFinite(controls.sailTrim)) {
      rec.sailTrim = clamp(controls.sailTrim, 0, 1);
    } else if (typeof controls.sailDelta === 'number' && Number.isFinite(controls.sailDelta)) {
      rec.throttle = clamp(rec.throttle + controls.sailDelta, -0.45, 1);
    } else if (typeof controls.throttleDelta === 'number' && Number.isFinite(controls.throttleDelta)) {
      rec.throttle = clamp(rec.throttle + controls.throttleDelta, -0.45, 1);
    } else if (
      controls.w !== undefined ||
      controls.s !== undefined ||
      controls.forward !== undefined ||
      controls.backward !== undefined
    ) {
      const parseAxis = (primary, alias) => {
        if (typeof primary === 'number' && Number.isFinite(primary)) return clamp(primary, -1, 1);
        if (primary === true) return 1;
        if (typeof alias === 'number' && Number.isFinite(alias)) return clamp(alias, -1, 1);
        if (alias === true) return 1;
        return 0;
      };
      const fwd = parseAxis(controls.forward, controls.w);
      const bwd = parseAxis(controls.backward, controls.s);
      const stepScale =
        typeof controls.throttleStep === 'number' && Number.isFinite(controls.throttleStep)
          ? controls.throttleStep
          : 0.20;
      const delta = (fwd - bwd) * stepScale;
      if (delta !== 0) {
        rec.throttle = clamp(rec.throttle + delta, -0.45, 1);
      }
    }

    // 4. Canonical & legacy rudder / rudderInput / rudderAngle / turn / A-D / targetHeadingYaw
    const targetHeadingYaw = controls.targetHeadingYaw;
    if (typeof targetHeadingYaw === 'number' && Number.isFinite(targetHeadingYaw)) {
      const diff = wrapAnglePi(targetHeadingYaw - rec.headingYaw);
      rec.rudderInput = clamp(diff * 1.4, -1, 1);
    } else if (typeof controls.rudder === 'number' && Number.isFinite(controls.rudder)) {
      rec.rudderInput = clamp(controls.rudder, -1, 1);
    } else if (typeof controls.rudderInput === 'number' && Number.isFinite(controls.rudderInput)) {
      rec.rudderInput = clamp(controls.rudderInput, -1, 1);
    } else if (typeof controls.turn === 'number' && Number.isFinite(controls.turn)) {
      rec.rudderInput = clamp(controls.turn, -1, 1);
    } else if (typeof controls.rudderAngle === 'number' && Number.isFinite(controls.rudderAngle)) {
      rec.rudderInput = clamp(controls.rudderAngle / 0.65, -1, 1);
    } else if (controls.a !== undefined || controls.d !== undefined) {
      const left =
        typeof controls.a === 'number' && Number.isFinite(controls.a)
          ? clamp(controls.a, 0, 1)
          : controls.a === true
            ? 1
            : 0;
      const right =
        typeof controls.d === 'number' && Number.isFinite(controls.d)
          ? clamp(controls.d, 0, 1)
          : controls.d === true
            ? 1
            : 0;
      rec.rudderInput = clamp(left - right, -1, 1);
    }

    return true;
  }

  setOceanWind(windAzimuthRad, windSpeedMps) {
    if (Number.isFinite(windAzimuthRad)) this.windAzimuthRad = wrapAnglePi(windAzimuthRad);
    if (Number.isFinite(windSpeedMps)) this.windSpeedMps = clamp(windSpeedMps, 0, 24);
  }

  /**
   * Advances real-time wind-sail fluid mechanics, 4-point wave pitch/roll/heave buoyancy,
   * rotatable micro-voxel sails/oars/paddlewheels, bow spray, and dual stern wake ribbons.
   */
  update(dt = 0.016, focusPos = null) {
    const safeDt = clamp(Number(dt) || 0.016, 0.001, 0.1);
    this.elapsedSec += safeDt;

    if (focusPos && !this.headlessMetadataOnly) {
      this.updateProximityMaterialization(focusPos, this.proximityMaterializeRadiusM);
    }

    // Gentle natural wind drift unless overridden by storm squall
    if (!this.activeEncounter || this.activeEncounter.id !== 'sudden_pelagic_storm_squall') {
      this.waveAmplitudeScale = lerp(this.waveAmplitudeScale, 1.0, safeDt * 1.5);
    }

    // Rotate elven astrolabe ring on Island 07 if materialized
    const isl07 = this.islandById.get('island_07_mist_elven_astrolabe_ruins');
    if (isl07?.group3D?.userData?.astrolabeRing) {
      isl07.group3D.userData.astrolabeRing.rotation.z = this.elapsedSec * 0.45;
      isl07.group3D.userData.astrolabeRing.rotation.y = Math.sin(this.elapsedSec * 0.3) * 0.35;
    }

    // Gently bob moored harbor vessels that have been materialized within view range
    for (const rec of this.mooredVessels.values()) {
      if (rec === this.activeVessel) continue;
      if (rec.meshGroup) {
        const wy = sampleOceanWaveElevation(rec.x, rec.z, this.elapsedSec, 0.25);
        rec.y = wy;
        rec.meshGroup.position.y = wy;
        rec.meshGroup.rotation.x = Math.sin(this.elapsedSec * 1.3 + rec.x * 0.1) * 0.018;
        rec.meshGroup.rotation.z = Math.cos(this.elapsedSec * 1.1 + rec.z * 0.1) * 0.022;
      }
    }

    if (this.activeVessel) {
      if (!this.headlessMetadataOnly) {
        this._materializeVesselRecord3D(this.activeVessel);
        this._ensureSprayAndWakePools3D();
        this.updateProximityMaterialization(this.activeVessel, this.proximityMaterializeRadiusM);
      }
      this._stepActiveVesselPhysics(this.activeVessel, safeDt);
      this._updateDynamicSeaEncounters(this.activeVessel, safeDt);
    }

    if (this._sprayAndWake) {
      this._updateSternWakeDecay(safeDt);
    }
  }

  _stepActiveVesselPhysics(rec, dt) {
    const spec = rec.spec;
    const effWindSpeed =
      this.activeEncounter?.id === 'sudden_pelagic_storm_squall'
        ? MARITIME_DYNAMIC_EVENTS_CATALOG.sudden_pelagic_storm_squall.windSpeedOverrideMps
        : this.windSpeedMps;

    const polar = computeSailPolarEfficiency(
      spec,
      rec.headingYaw,
      this.windAzimuthRad,
      effWindSpeed,
      this.navigationWindBonus
    );
    rec.lastPolarTelemetry = polar;

    if (this.bardicDirector && typeof this.bardicDirector.getActiveShipboardPerformances === 'function') {
      const livePerformers = this.bardicDirector.getActiveShipboardPerformances(rec.instanceId);
      if (livePerformers.length > 0) {
        this.evaluateShipboardSeaShantySynergy({ performers: livePerformers });
      } else if (this.activeSeaShantySynergy?.autoFromBardDirector) {
        this.clearShipboardSeaShantySynergy();
      }
    }
    const shanty = this.activeSeaShantySynergy && this.activeSeaShantySynergy.active
      ? this.activeSeaShantySynergy
      : null;
    rec.lastSeaShantySynergy = shanty;

    if (!rec.isAnchored && this.sailingMode === 'sailing') {
      const shantyTurnMul = shanty ? clamp(shanty.turnRateMultiplier, 1.0, 1.15) : 1.0;
      const turnAuthority =
        0.35 + 0.65 * clamp(Math.abs(rec.speedMps) / Math.max(1, spec.baseSpeedMps), 0, 1);
      const reverseSteerSign = rec.speedMps < -0.15 ? -1 : 1;
      const desiredAngularVel =
        rec.rudderInput * spec.turnRateRadPerSec * shantyTurnMul * turnAuthority * reverseSteerSign;

      const whaleBoost =
        this.activeEncounter?.id === 'whale_pod_escort_spout'
          ? MARITIME_DYNAMIC_EVENTS_CATALOG.whale_pod_escort_spout.tailwindSpeedBonusMul
          : 1.0;
      const shantyTrimMul = shanty ? clamp(shanty.sailTrimSpeedMultiplier, 1.0, 1.06) : 1.0;

      const cargoKg = this.getVesselLoadedWeightKg(rec);
      const loadPenalty = 1.0 - 0.16 * clamp(cargoKg / Math.max(1, spec.cargoCapacityKg), 0, 1.1);

      let targetSpeed;
      if (rec.throttle >= 0) {
        const rawTargetSpeed =
          rec.throttle *
          spec.baseSpeedMps *
          polar.polarMultiplier *
          polar.effectiveWindFactor *
          whaleBoost *
          shantyTrimMul *
          loadPenalty;
        targetSpeed = clamp(rawTargetSpeed, 0, Math.min(14.5, spec.baseSpeedMps * 1.55));
      } else {
        // Astern / backing-water propulsion (oars or reverse paddlewheel)
        const maxReverseSpeed = spec.baseSpeedMps * 0.42;
        targetSpeed = clamp(rec.throttle * spec.baseSpeedMps * loadPenalty, -maxReverseSpeed, 0);
      }

      const desiredSpeedMps = lerp(rec.speedMps, targetSpeed, clamp(dt * 1.85, 0, 1));
      const prevX = rec.x;
      const prevZ = rec.z;

      const sweepRes = this.hullSolver.sweepAndSlide(
        rec.hullProfile,
        { x: rec.x, y: rec.y, z: rec.z, headingYaw: rec.headingYaw },
        { speedMps: desiredSpeedMps, angularVelocity: desiredAngularVel },
        dt,
        { ignoreOwnerId: rec.archetypeId }
      );

      rec.x = sweepRes.pose.x;
      rec.z = sweepRes.pose.z;
      rec.headingYaw = sweepRes.pose.headingYaw;
      rec.speedMps = sweepRes.velocity.speedMps;
      rec.lastCollisionTelemetry = sweepRes;

      const stepDist = Math.hypot(rec.x - prevX, rec.z - prevZ);
      if (stepDist > 0) {
        rec.distanceSailedM += stepDist;
        this._wakeSpawnAccumM += stepDist;

        if (
          rec.distanceSailedM > 0 &&
          Math.floor(rec.distanceSailedM / 320) >
            Math.floor((rec.distanceSailedM - stepDist) / 320)
        ) {
          rec.freshWaterUnits = Math.max(0, rec.freshWaterUnits - 1);
          rec.lemonRationUnits = Math.max(0, rec.lemonRationUnits - 1);
          if (spec.ignoresDoldrumsAndHeadwind) {
            rec.steamCoalUnits = Math.max(0, rec.steamCoalUnits - 1);
          }
        }
      }

      // Check offshore island discovery proximity
      for (const isl of this.islands) {
        const dIsl = Math.hypot(rec.x - isl.x, rec.z - isl.z);
        if (dIsl <= isl.anchorageRadiusM + 28.0) {
          this.discoveredIslandIds.add(isl.id);
        }
      }
    } else {
      rec.speedMps = lerp(rec.speedMps, 0, clamp(dt * 4.0, 0, 1));
    }

    this._syncVesselTransformAndDeckRig(rec, dt);
    this._updateBowSprayAndSpawnSternWake(rec, dt);
    this._updateShipboardShantyWonders3D(rec, dt);
  }

  _syncVesselTransformAndDeckRig(rec, dt) {
    const spec = rec.spec;
    const halfL = spec.hullLengthM * 0.42;
    const halfB = spec.hullBeamM * 0.42;
    const sinY = Math.sin(rec.headingYaw);
    const cosY = Math.cos(rec.headingYaw);

    const amp = rec.isAnchored ? 0.45 * this.waveAmplitudeScale : this.waveAmplitudeScale;
    const hBow = sampleOceanWaveElevation(rec.x + sinY * halfL, rec.z + cosY * halfL, this.elapsedSec, amp);
    const hStern = sampleOceanWaveElevation(rec.x - sinY * halfL, rec.z - cosY * halfL, this.elapsedSec, amp);
    const hStbd = sampleOceanWaveElevation(rec.x + cosY * halfB, rec.z - sinY * halfB, this.elapsedSec, amp);
    const hPort = sampleOceanWaveElevation(rec.x - cosY * halfB, rec.z + sinY * halfB, this.elapsedSec, amp);

    const effWaveResist = clamp(
      spec.stormWaveResistance +
        (Number(rec.bronzeFastenedHullBonus) || 0) +
        (rec.lastSeaShantySynergy?.crossSwellStabilityBonus || 0),
      0,
      0.95
    );
    const stabilityDamp = 1.0 - 0.48 * effWaveResist;
    const targetPitch = clamp(Math.atan2(hStern - hBow, halfL * 2) * stabilityDamp, -0.26, 0.26);
    const targetRoll = clamp(Math.atan2(hPort - hStbd, halfB * 2) * stabilityDamp, -0.30, 0.30);
    const avgWaveY = 0.25 * (hBow + hStern + hStbd + hPort);

    rec.pitchRad = lerp(rec.pitchRad, targetPitch, clamp(dt * 5.0, 0, 1));
    rec.rollRad = lerp(rec.rollRad, targetRoll, clamp(dt * 5.0, 0, 1));
    rec.y = avgWaveY - spec.draftDepthM * 0.16;
    rec.wheelRollRad = lerp(rec.wheelRollRad || 0, -rec.rudderInput * 1.35, clamp(dt * 6.0, 0, 1));
    rec.worldMatrix = composeRigidMatrix4({
      x: rec.x,
      y: rec.y,
      z: rec.z,
      yaw: rec.headingYaw,
      pitch: rec.pitchRad,
      roll: rec.rollRad,
    });

    const mesh = rec.meshGroup;
    if (!mesh) return;

    mesh.position.set(rec.x, rec.y, rec.z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = rec.headingYaw;
    mesh.rotation.x = rec.pitchRad;
    mesh.rotation.z = rec.rollRad;
    mesh.updateMatrixWorld(true);

    const rig = mesh.userData?.vesselRig;
    if (!rig) return;

    const polar = rec.lastPolarTelemetry || computeSailPolarEfficiency(spec, rec.headingYaw, this.windAzimuthRad, this.windSpeedMps);
    const targetSailYaw = rec.isAnchored ? 0 : polar.optimalSailYawRad;
    rec.sailTrimRad = lerp(rec.sailTrimRad, targetSailYaw, clamp(dt * 3.2, 0, 1));

    for (const sail of rig.sails || []) {
      sail.rotation.y = rec.sailTrimRad;
      const billowZ = rec.isAnchored ? 0.38 : polar.sailBillowScale;
      sail.scale.set(1.0, rec.isAnchored ? 0.55 : 1.0, billowZ);
    }

    if (rig.helmWheel) {
      rig.helmWheel.rotation.z = rec.wheelRollRad;
      rig.helmWheel.updateMatrixWorld(true);
    }

    // Skiff twin oars sweep rhythmically when rowing in headwind or moving
    if (rig.oars && rig.oars.length === 2) {
      if (!rec.isAnchored && rec.speedMps > 0.25) {
        rec.oarPhaseRad += dt * (2.6 + rec.speedMps * 0.55);
        const sweep = Math.sin(rec.oarPhaseRad) * 0.46;
        const dip = Math.cos(rec.oarPhaseRad) * 0.22;
        rig.oars[0].rotation.y = Math.PI - sweep;
        rig.oars[0].rotation.z = -dip;
        rig.oars[1].rotation.y = sweep;
        rig.oars[1].rotation.z = dip;
      }
    }

    // Dwarven ironclad paddlewheels spin continuously proportional to forward speed
    if (rig.paddleWheels && rig.paddleWheels.length === 2) {
      const wheelOmega = rec.isAnchored ? 0 : (rec.speedMps / 1.25) + rec.throttle * 1.4;
      rec.paddleWheelAngleRad = (rec.paddleWheelAngleRad + wheelOmega * dt) % (Math.PI * 2);
      rig.paddleWheels[0].rotation.x = rec.paddleWheelAngleRad;
      rig.paddleWheels[1].rotation.x = rec.paddleWheelAngleRad;
    }

    if (rig.steamPuffGroup) {
      const puffPulse = 0.85 + 0.22 * Math.sin(this.elapsedSec * 4.2);
      rig.steamPuffGroup.scale.set(puffPulse, puffPulse, puffPulse);
    }

    // Lower / raise 3D iron anchor
    if (rig.anchorGroup) {
      const targetAnchorY = rec.isAnchored ? -1.45 : rig.anchorRestY;
      rig.anchorGroup.position.y = lerp(rig.anchorGroup.position.y, targetAnchorY, clamp(dt * 5.0, 0, 1));
    }

    // Toggle visible 3D cargo crates in hold according to loaded cargo & fish count
    const occupiedCrates = Math.min(
      rig.crateMeshes.length,
      rec.cargoItems.reduce((acc, it) => acc + Math.max(1, Math.ceil(it.quantity / 2)), 0) +
        (rec.fishCatchItems.length > 0 ? 1 : 0)
    );
    for (let i = 0; i < rig.crateMeshes.length; i++) {
      rig.crateMeshes[i].visible = i < occupiedCrates;
    }
  }

  _updateBowSprayAndSpawnSternWake(rec, dt) {
    const sw = this._sprayAndWake || this._ensureSprayAndWakePools3D();
    if (!sw) return;
    const speedRatio = clamp(rec.speedMps / Math.max(1, rec.spec.baseSpeedMps), 0, 1.4);
    const sinY = Math.sin(rec.headingYaw);
    const cosY = Math.cos(rec.headingYaw);
    const bowDist = rec.spec.hullLengthM * 0.46;
    const sternDist = rec.spec.hullLengthM * 0.46;
    const halfBeam = rec.spec.hullBeamM * 0.44;

    // 1. Stepped micro-voxel bow spray arcs
    const showSpray = !rec.isAnchored && rec.speedMps > 1.25;
    for (const node of sw.bowSprayNodes) {
      if (!showSpray) {
        node.mesh.visible = false;
        continue;
      }
      node.phase = (node.phase + dt * (1.4 + speedRatio * 1.3)) % 1.0;
      const arc = Math.sin(node.phase * Math.PI);
      const outLat = node.side * (halfBeam * 0.55 + node.phase * (0.9 + speedRatio * 0.8));
      const backZ = bowDist - node.phase * 1.8;
      const wx = rec.x + outLat * cosY + backZ * sinY;
      const wz = rec.z - outLat * sinY + backZ * cosY;
      const wy = rec.y + 0.15 + arc * (0.45 + 0.55 * speedRatio);
      node.mesh.visible = true;
      node.mesh.position.set(wx, wy, wz);
      const sc = Math.max(0.2, (1.0 - node.phase * 0.55) * (0.65 + 0.5 * speedRatio));
      node.mesh.scale.set(sc, sc, sc);
      node.mesh.rotation.y = rec.headingYaw + node.side * 0.45;
    }

    // 2. Spawn dual white stern wake segments every 2.1m sailed
    if (!rec.isAnchored && this._wakeSpawnAccumM >= 2.1) {
      this._wakeSpawnAccumM = 0;
      const slot = sw.wakePairs[this._wakeRingCursor];
      this._wakeRingCursor = (this._wakeRingCursor + 1) % sw.wakePairs.length;
      slot.active = true;
      slot.ageSec = 0;
      slot.wx = rec.x - sinY * sternDist;
      slot.wz = rec.z - cosY * sternDist;
      slot.yaw = rec.headingYaw;
      slot.halfBeam = Math.max(0.65, halfBeam * 0.68);
      slot.portMesh.visible = true;
      slot.stbdMesh.visible = true;
    }
  }

  _updateSternWakeDecay(dt) {
    if (!this._sprayAndWake) return;
    for (const slot of this._sprayAndWake.wakePairs) {
      if (!slot.active) continue;
      slot.ageSec += dt;
      if (slot.ageSec >= slot.maxAgeSec) {
        slot.active = false;
        slot.portMesh.visible = false;
        slot.stbdMesh.visible = false;
        continue;
      }
      const p = slot.ageSec / slot.maxAgeSec;
      const spread = slot.halfBeam + p * 2.35;
      const sinY = Math.sin(slot.yaw);
      const cosY = Math.cos(slot.yaw);
      const wy = SEA_LEVEL_Y + 0.03 * (1 - p);
      const scaleW = 0.85 + p * 0.9;
      const scaleH = Math.max(0.12, 1.0 - p * 0.88);

      slot.portMesh.position.set(slot.wx - spread * cosY, wy, slot.wz + spread * sinY);
      slot.portMesh.rotation.y = slot.yaw - 0.16;
      slot.portMesh.scale.set(scaleW * (1 - p * 0.5), scaleH, 1.0 - p * 0.45);

      slot.stbdMesh.position.set(slot.wx + spread * cosY, wy, slot.wz - spread * sinY);
      slot.stbdMesh.rotation.y = slot.yaw + 0.16;
      slot.stbdMesh.scale.set(scaleW * (1 - p * 0.5), scaleH, 1.0 - p * 0.45);
    }
  }

  getActiveVesselWorldDeckStations(vesselRec = this.activeVessel) {
    const rec = vesselRec;
    if (!rec) return null;
    const ds = rec.spec.deckStations;
    const profile = rec.hullProfile || this.getHullProfile(rec);
    const shipMatrix =
      rec.worldMatrix ||
      composeRigidMatrix4({
        x: rec.x,
        y: rec.y,
        z: rec.z,
        yaw: rec.headingYaw,
        pitch: rec.pitchRad,
        roll: rec.rollRad,
      });

    const toWorld = (pt) => transformPointByMatrix4(pt, shipMatrix);

    const helmLocal = profile.helmSocketLocal;
    const feetWorldPos = toWorld(helmLocal.feetLocal);
    const deckSurfaceWorldPos = toWorld({
      x: helmLocal.feetLocal.x,
      y: helmLocal.deckSurfaceLocalY,
      z: helmLocal.feetLocal.z,
    });
    const wheelHubWorldPos = toWorld(helmLocal.wheelHubLocal);
    const wheelRotZ = Number(rec.wheelRollRad) || 0;
    const localHands = computeHelmHandTargetsLocal(
      helmLocal.wheelHubLocal,
      helmLocal.wheelGripRadiusM,
      wheelRotZ
    );
    const leftHandWorld = toWorld(localHands.leftHandPos);
    const rightHandWorld = toWorld(localHands.rightHandPos);
    const orientation = eulerYXZToQuat(rec.pitchRad, rec.headingYaw, rec.rollRad);

    const helmSocket = {
      socketId: helmLocal.id,
      entityId: rec.instanceId,
      floorId: helmLocal.floorId,
      actionId: helmLocal.actionId,
      actorAnchor: 'feet',
      worldMatrix: multiplyMatrix4(shipMatrix, helmLocal.contactLocal),
      position: feetWorldPos,
      feetWorldPos,
      deckSurfaceWorldPos,
      wheelHubWorldPos,
      wheelRotationZ: wheelRotZ,
      handTargetsWorld: {
        leftHand: leftHandWorld,
        rightHand: rightHandWorld,
        leftHandMatrix: multiplyMatrix4(shipMatrix, localHands.leftHandMatrix),
        rightHandMatrix: multiplyMatrix4(shipMatrix, localHands.rightHandMatrix),
      },
      orientation,
      headingRad: rec.headingRad,
      headingYaw: rec.headingYaw,
      contractSocket: helmLocal,
    };

    const harbor = rec.mooredHarborId ? this.harborById.get(rec.mooredHarborId) : null;
    const deckFloorsWorld = computeWorldDeckSurfaceSpans(profile, shipMatrix, {
      includeGangplank: Boolean(harbor),
      pierDeckWorldY: harbor?.disembarkPointWorld?.y,
    });

    return {
      helmSocket,
      helm: { ...feetWorldPos },
      helmsmanPos: { ...feetWorldPos },
      helmWorldPos: { ...feetWorldPos },
      helmWheel: { ...wheelHubWorldPos },
      headingRad: rec.headingRad,
      headingYaw: rec.headingYaw,
      orientation,
      shipWorldMatrix: shipMatrix,
      deckFloorsWorld,
      companionPositions: ds.companionPositions.map(toWorld),
      bowPetLookoutPos: toWorld(ds.bowPetLookoutPos),
      cargoHoldCratePositions: ds.cargoHoldCratePositions.map(toWorld),
    };
  }

  /**
   * Drops anchor in shallow offshore reef / island waters or returns to harbor mooring!
   */
  dropAnchor() {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };

    let nearestIsland = null;
    let minIslDist = Infinity;
    for (const isl of this.islands) {
      const d = Math.hypot(rec.x - isl.x, rec.z - isl.z);
      if (d < minIslDist) {
        minIslDist = d;
        nearestIsland = isl;
      }
    }

    rec.isAnchored = true;
    rec.speedMps = 0;
    rec.throttle = 0;

    if (nearestIsland && minIslDist <= nearestIsland.anchorageRadiusM + MARITIME_INTERACTION_RANGES_M.ISLAND_ANCHORAGE_BUFFER_M) {
      rec.anchoredIslandId = nearestIsland.id;
      this.discoveredIslandIds.add(nearestIsland.id);
      this.pelagicIslandsRegistry.recordDiscovery(nearestIsland.id, 'dropAnchor');
      this.sailingMode = 'anchored_offshore';
      this._syncVesselTransformAndDeckRig(rec, 0.05);
      return {
        ok: true,
        anchoredAt: 'offshore_island',
        islandId: nearestIsland.id,
        islandNameZh: nearestIsland.nameZh,
        distanceToIslandCenterM: Number(minIslDist.toFixed(2)),
        canDisembarkToBeach: Boolean(nearestIsland.canLandOnFoot),
        landingBeachPos: nearestIsland.landingBeachPos,
        landingAnchorPos: nearestIsland.landingAnchorPos || nearestIsland.landingBeachPos,
      };
    }

    this.sailingMode = 'anchored_offshore';
    this._syncVesselTransformAndDeckRig(rec, 0.05);
    return {
      ok: true,
      anchoredAt: 'open_sea',
      islandId: null,
      position: { x: rec.x, y: rec.y, z: rec.z },
    };
  }

  weighAnchor() {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };
    rec.isAnchored = false;
    rec.anchoredIslandId = null;
    this.sailingMode = 'sailing';
    return { ok: true, sailingMode: this.sailingMode };
  }

  resolveIslandId(rawIslandId, sourceField = 'maritime_director') {
    const res = this.pelagicIslandsRegistry.resolveIslandId(rawIslandId, sourceField);
    if (!res.ok && res.unmappedRecord) {
      this.pelagicIslandsRegistry.ingestLegacyIslandSaveRecords([rawIslandId], sourceField);
      this.unmappedLegacyIslandRecords = this.pelagicIslandsRegistry.getUnmappedLegacyIslandRecords();
    }
    return res;
  }

  getIslandByAnyVerifiedId(rawIslandId) {
    const res = resolvePelagicIslandId(rawIslandId, 'lookup');
    if (!res.ok || !res.canonicalIslandId) return null;
    return this.islandById.get(res.canonicalIslandId) || null;
  }

  getIslandLandingSupportY(rawIslandId, wx, wz) {
    return this.pelagicIslandsRegistry.sampleIslandGroundElevation(rawIslandId, wx, wz);
  }

  disembarkToIsland(options = {}) {
    const rec = this.activeVessel;
    if (!rec || !rec.isAnchored || !rec.anchoredIslandId) {
      return { ok: false, reason: 'must_drop_anchor_near_island_first' };
    }
    const isl = this.getIslandByAnyVerifiedId(rec.anchoredIslandId) || this.islandById.get(rec.anchoredIslandId);
    if (!isl) return { ok: false, reason: 'unknown_island' };

    const originHarborId =
      options.originHarborId ||
      this.activeRental?.originHarborId ||
      rec.homeHarborId ||
      isl.homeReturnHarborId ||
      'harbor_01_seagull_estuary_port';

    const regLand = this.pelagicIslandsRegistry.landOnIsland(isl.id, {
      vesselInstanceId: rec.instanceId,
      vesselArchetypeId: rec.archetypeId,
      vesselAnchoragePos: { x: rec.x, y: rec.y, z: rec.z },
      originHarborId,
      customLandingPos: options.customLandingPos || null,
    });

    this.discoveredIslandIds.add(isl.id);
    this.landedIslandIds.add(isl.id);
    this.sailingMode = 'exploring_island';
    const landingPos = regLand.ok
      ? { ...regLand.landingAnchorPos }
      : { ...(isl.landingAnchorPos || isl.landingBeachPos) };
    this.activeLandedIslandState = {
      islandId: isl.id,
      islandNameZh: isl.nameZh,
      playerLandingPos: landingPos,
      originHarborId,
      vesselInstanceId: rec.instanceId,
    };

    if (isl.grantsNavigationWindBonus) {
      this.navigationWindBonus = Math.max(this.navigationWindBonus, isl.grantsNavigationWindBonus);
    }

    return {
      ok: true,
      sailingMode: this.sailingMode,
      islandId: isl.id,
      legacyPlatformId: isl.legacyPlatformId || null,
      islandNameZh: isl.nameZh,
      playerBeachLandingPos: { ...isl.landingBeachPos },
      landingAnchorPos: landingPos,
      returnEmbarkAnchorPos: isl.returnEmbarkAnchorPos || null,
      returnVoyageRoute: isl.returnVoyageRoute || null,
      explorationMarkers: isl.explorationMarkers || [],
      residentNpc: isl.residentNpc || null,
      restoredPartyVitals: Boolean(isl.restoresPartyVitalsOnSoak),
      navigationWindBonus: this.navigationWindBonus,
    };
  }

  boardAnchoredShipFromIsland(playerPos) {
    const rec = this.activeVessel;
    if (!rec || !rec.isAnchored) {
      return { ok: false, reason: 'no_anchored_ship' };
    }
    if (playerPos) {
      const isl = rec.anchoredIslandId ? this.getIslandByAnyVerifiedId(rec.anchoredIslandId) : null;
      const refPos = isl ? isl.landingBeachPos : rec;
      const d = Math.hypot(playerPos.x - refPos.x, playerPos.z - refPos.z);
      if (d > MARITIME_INTERACTION_RANGES_M.ISLAND_DISEMBARK_MAX_M) {
        return { ok: false, reason: 'too_far_from_landing_beach', distanceM: Number(d.toFixed(2)) };
      }
    }
    this.pelagicIslandsRegistry.embarkReturnToShip(playerPos);
    this.activeLandedIslandState = null;
    this.sailingMode = 'anchored_offshore';
    return {
      ok: true,
      sailingMode: this.sailingMode,
      deckWorldStations: this.getActiveVesselWorldDeckStations(),
    };
  }

  /**
   * Executes the deterministic return voyage from an offshore island (ashore or anchored)
   * back to the origin or specified mainland coastal harbor wharf.
   */
  returnFromIslandToHarbor({ harborId = null, playerPos = null } = {}) {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };

    if (this.sailingMode === 'exploring_island') {
      const boardRes = this.boardAnchoredShipFromIsland(playerPos);
      if (!boardRes.ok) return boardRes;
    }

    const activeIsl = rec.anchoredIslandId ? this.getIslandByAnyVerifiedId(rec.anchoredIslandId) : null;
    const resolvedHarborId =
      (harborId && this.harborById.has(harborId) ? harborId : null) ||
      this.activeLandedIslandState?.originHarborId ||
      this.activeRental?.originHarborId ||
      rec.homeHarborId ||
      activeIsl?.homeReturnHarborId ||
      this.harbors[0]?.id;

    const targetHarbor = this.harborById.get(resolvedHarborId) || this.harbors[0];
    if (!targetHarbor) return { ok: false, reason: 'no_coastal_harbor_found' };

    const regVoyage = this.pelagicIslandsRegistry.voyageReturnToMainlandHarbor(
      targetHarbor.id,
      activeIsl?.id || null
    );
    this.weighAnchor();
    rec.x = targetHarbor.seawardLaunchWorldPos.x;
    rec.z = targetHarbor.seawardLaunchWorldPos.z;
    rec.headingYaw = targetHarbor.seawardYaw;
    this.activeLandedIslandState = null;

    const moorRes = this.moorAtHarbor(targetHarbor.id);
    if (!moorRes.ok) return moorRes;

    return {
      ...moorRes,
      departedIslandId: activeIsl?.id || regVoyage.departedIslandId || null,
      voyageDistanceM: regVoyage.voyageDistanceM,
      waypoints: regVoyage.waypoints,
    };
  }

  moorAtHarbor(harborId = null) {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };

    let targetHarbor = harborId ? this.harborById.get(harborId) : null;
    if (!targetHarbor) {
      let bestD = Infinity;
      for (const h of this.harbors) {
        const d = Math.hypot(rec.x - h.x, rec.z - h.z);
        if (d < bestD) {
          bestD = d;
          targetHarbor = h;
        }
      }
    }
    if (!targetHarbor) return { ok: false, reason: 'no_coastal_harbor_found' };

    const dist = Math.hypot(rec.x - targetHarbor.x, rec.z - targetHarbor.z);
    if (dist > 68.0) {
      return {
        ok: false,
        reason: 'must_sail_closer_to_harbor_wharf',
        harborId: targetHarbor.id,
        distanceM: Number(dist.toFixed(2)),
        requiredApproachM: 68.0,
      };
    }

    const dockSolution = this.solveHarborDocking(targetHarbor.id, rec);
    rec.isAnchored = true;
    rec.speedMps = 0;
    rec.throttle = 0;
    rec.mooredHarborId = targetHarbor.id;
    rec.anchoredIslandId = null;
    if (dockSolution && dockSolution.pose) {
      rec.x = dockSolution.pose.x;
      rec.z = dockSolution.pose.z;
      rec.headingYaw = dockSolution.pose.yaw;
    } else {
      rec.x = targetHarbor.shipMooringWorldPos.x;
      rec.z = targetHarbor.shipMooringWorldPos.z;
      rec.headingYaw = targetHarbor.seawardYaw;
    }
    this._syncVesselTransformAndDeckRig(rec, 0.05);

    this.sailingMode = 'ashore';
    return {
      ok: true,
      sailingMode: this.sailingMode,
      harborId: targetHarbor.id,
      harborNameZh: targetHarbor.nameZh,
      shipWorldMatrix: dockSolution?.shipWorldMatrix || rec.worldMatrix,
      deckSpansWorld: dockSolution?.deckSpansWorld || null,
      playerPierDisembarkPos: { ...(targetHarbor.disembarkPointWorld || targetHarbor.berthGunwaleWorldPos) },
      dockmasterWorldPos: { ...targetHarbor.dockmasterWorldPos },
    };
  }

  /* --------------------------------------------------------------------------
   * Place-Bound Maritime Cargo Harvesting, Salvage, Deep-Sea Fishing & Trade
   * ------------------------------------------------------------------------ */

  getVesselLoadedWeightKg(rec = this.activeVessel) {
    if (!rec) return 0;
    const cargoW = rec.cargoItems.reduce((sum, it) => sum + it.quantity * it.unitWeightKg, 0);
    const fishW = rec.fishCatchItems.reduce((sum, f) => sum + f.weightKg, 0);
    return Number((cargoW + fishW).toFixed(2));
  }

  harvestOrSalvageAtAnchoredIsland({ quantity = 1, walletGold = 0 } = {}) {
    const rec = this.activeVessel;
    if (!rec || !rec.isAnchored || !rec.anchoredIslandId) {
      return { ok: false, reason: 'must_anchor_at_offshore_island' };
    }
    const isl = this.islandById.get(rec.anchoredIslandId);
    if (!isl) return { ok: false, reason: 'unknown_island' };

    const comm = MARITIME_SPECIALTY_CARGO_CATALOG[isl.specialtyCargoId];
    if (!comm) return { ok: false, reason: 'no_specialty_cargo_on_island' };

    const alreadyTaken = this.islandHarvestLedger.get(isl.id) || 0;
    const avail = Math.max(0, comm.maxHarvestPerVoyage - alreadyTaken);
    const qty = clamp(Math.floor(quantity), 1, Math.max(1, avail));
    if (avail <= 0) {
      return { ok: false, reason: 'island_voyage_quota_exhausted', islandId: isl.id };
    }

    const totalWeight = qty * comm.unitWeightKg;
    if (this.getVesselLoadedWeightKg(rec) + totalWeight > rec.spec.cargoCapacityKg) {
      return { ok: false, reason: 'cargo_hold_weight_exceeded', capacityKg: rec.spec.cargoCapacityKg };
    }

    const totalCost = qty * comm.baseAcquireCostGold;
    if (totalCost > 0 && Number(walletGold) < totalCost) {
      return { ok: false, reason: 'insufficient_gold_for_island_purchase', requiredGold: totalCost };
    }

    this._addCargoToVessel(rec, comm, qty, comm.baseAcquireCostGold, isl.x, isl.z);
    this.islandHarvestLedger.set(isl.id, alreadyTaken + qty);

    const bonusItems = [];
    if (isl.secondarySalvageId && alreadyTaken === 0) {
      const chartSpec = MARITIME_SPECIALTY_CARGO_CATALOG[isl.secondarySalvageId];
      if (chartSpec && this.getVesselLoadedWeightKg(rec) + chartSpec.unitWeightKg <= rec.spec.cargoCapacityKg) {
        this._addCargoToVessel(rec, chartSpec, 1, 0, isl.x, isl.z);
        bonusItems.push(chartSpec.id);
      }
    }

    this._syncVesselTransformAndDeckRig(rec, 0.016);
    return {
      ok: true,
      islandId: isl.id,
      commodityId: comm.id,
      commodityNameZh: comm.nameZh,
      quantityLoaded: qty,
      bonusSalvagedIds: bonusItems,
      goldSpent: totalCost,
      remainingGold: Number(walletGold) - totalCost,
      loadedWeightKg: this.getVesselLoadedWeightKg(rec),
    };
  }

  buyHarborMaritimeCargo({ harborId, playerPos, quantity = 1, walletGold = 0 }) {
    const check = this._verifyInPersonAtDockmaster(harborId, playerPos);
    if (!check.ok) return check;
    const rec = this.activeVessel || [...this.mooredVessels.values()].find((v) => v.mooredHarborId === harborId);
    if (!rec || rec.mooredHarborId !== harborId) {
      return { ok: false, reason: 'no_moored_ship_at_this_harbor' };
    }
    const comm = MARITIME_SPECIALTY_CARGO_CATALOG[check.harbor.localExportCommodityId];
    if (!comm) return { ok: false, reason: 'no_local_export_commodity' };

    const qty = clamp(Math.floor(quantity), 1, comm.maxHarvestPerVoyage);
    const totalWeight = qty * comm.unitWeightKg;
    if (this.getVesselLoadedWeightKg(rec) + totalWeight > rec.spec.cargoCapacityKg) {
      return { ok: false, reason: 'cargo_hold_weight_exceeded' };
    }
    const totalCost = qty * comm.baseAcquireCostGold;
    if (Number(walletGold) < totalCost) {
      return { ok: false, reason: 'insufficient_gold', requiredGold: totalCost };
    }

    this._addCargoToVessel(rec, comm, qty, comm.baseAcquireCostGold, check.harbor.x, check.harbor.z);
    this._syncVesselTransformAndDeckRig(rec, 0.016);
    return {
      ok: true,
      harborId,
      commodityId: comm.id,
      quantityLoaded: qty,
      goldSpent: totalCost,
      remainingGold: Number(walletGold) - totalCost,
    };
  }

  _addCargoToVessel(rec, comm, qty, paidUnitGold, originX, originZ) {
    const existing = rec.cargoItems.find((it) => it.commodityId === comm.id);
    if (existing) {
      existing.quantity += qty;
    } else {
      rec.cargoItems.push({
        commodityId: comm.id,
        nameZh: comm.nameZh,
        quantity: qty,
        unitWeightKg: comm.unitWeightKg,
        paidUnitGold,
        mainlandBaseSellGold: comm.mainlandBaseSellGold,
        originX,
        originZ,
      });
    }
  }

  /**
   * Must stand in person at the destination Harbor Dockmaster (<= 7.5m) with the ship moored at that harbor
   * to unload & sell island specialty cargo and deep-sea fish catches!
   * Price is strictly capped by MAX_MARITIME_PROFIT_MULTIPLIER (no numerical explosion).
   */
  sellMaritimeCargoAtHarbor({ harborId, playerPos }) {
    const check = this._verifyInPersonAtDockmaster(harborId, playerPos);
    if (!check.ok) return check;
    const { harbor } = check;
    const rec = this.activeVessel && this.activeVessel.mooredHarborId === harborId
      ? this.activeVessel
      : [...this.mooredVessels.values()].find((v) => v.mooredHarborId === harborId && (v.cargoItems.length > 0 || v.fishCatchItems.length > 0));
    if (!rec) {
      return { ok: false, reason: 'no_laden_ship_moored_at_this_harbor' };
    }

    let cargoRevenueGold = 0;
    let totalCostBasisGold = 0;
    const soldLines = [];

    for (const item of rec.cargoItems) {
      if (item.commodityId === harbor.localExportCommodityId) {
        // Selling local export right back at same port yields only 90% refund (prevents stationary arbitrage loop!)
        const refund = Math.round(item.paidUnitGold * 0.90) * item.quantity;
        cargoRevenueGold += refund;
        totalCostBasisGold += item.paidUnitGold * item.quantity;
        soldLines.push({ commodityId: item.commodityId, quantity: item.quantity, revenueGold: refund });
        continue;
      }

      const seaHaulDistM = Math.hypot(harbor.x - item.originX, harbor.z - item.originZ);
      const distBonus = clamp(seaHaulDistM / 1800, 0.0, 0.28);
      const demandBonus = harbor.demandedIslandImports.includes(item.commodityId) ? 0.16 : 0.0;
      const rawUnitPrice = item.mainlandBaseSellGold * (1.0 + distBonus + demandBonus);
      const maxCappedUnitPrice = item.paidUnitGold > 0
        ? Math.min(rawUnitPrice, item.paidUnitGold * MAX_MARITIME_PROFIT_MULTIPLIER)
        : Math.min(rawUnitPrice, item.mainlandBaseSellGold * 1.35);

      const unitSellGold = Math.max(1, Math.round(maxCappedUnitPrice));
      const lineGold = unitSellGold * item.quantity;
      cargoRevenueGold += lineGold;
      totalCostBasisGold += item.paidUnitGold * item.quantity;
      soldLines.push({
        commodityId: item.commodityId,
        nameZh: item.nameZh,
        quantity: item.quantity,
        unitSellGold,
        revenueGold: lineGold,
      });
    }

    let fishRevenueGold = 0;
    for (const f of rec.fishCatchItems) {
      fishRevenueGold += f.baseSellGold;
    }
    const fishSoldCount = rec.fishCatchItems.length;

    rec.cargoItems = [];
    rec.fishCatchItems = [];
    this._syncVesselTransformAndDeckRig(rec, 0.016);

    const totalRevenueGold = cargoRevenueGold + fishRevenueGold;
    return {
      ok: true,
      harborId: harbor.id,
      harborNameZh: harbor.nameZh,
      cargoRevenueGold,
      fishRevenueGold,
      totalRevenueGold,
      netProfitOverPurchaseGold: totalRevenueGold - totalCostBasisGold,
      soldLines,
      fishSoldCount,
    };
  }

  /**
   * Deep-sea pelagic fishing (Bluefin Tuna / Silver Swordfish / Abyssal Giant Octopus).
   */
  castPelagicDeepSeaFishing() {
    const rec = this.activeVessel;
    if (!rec || this.sailingMode === 'ashore') {
      return { ok: false, reason: 'must_be_at_sea_aboard_vessel' };
    }
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const sm = this.macroGraph.sampleMacro(rec.x, rec.z);
      const depth = SEA_LEVEL_Y - sm.height;
      if (!sm.isOcean || depth < 4.5) {
        return { ok: false, reason: 'water_too_shallow_for_pelagic_fish', depthM: Number(depth.toFixed(2)) };
      }
    }

    const roll = this.rng.next();
    const species = roll < 0.52
      ? PELAGIC_DEEP_SEA_FISH_CATALOG[0]
      : roll < 0.84
        ? PELAGIC_DEEP_SEA_FISH_CATALOG[1]
        : PELAGIC_DEEP_SEA_FISH_CATALOG[2];

    const weightKg = Number((species.avgWeightKg * (0.85 + this.rng.next() * 0.35)).toFixed(1));
    const currentFishWeight = rec.fishCatchItems.reduce((s, f) => s + f.weightKg, 0);
    if (currentFishWeight + weightKg > rec.spec.fishHoldCapacityKg) {
      return { ok: false, reason: 'fish_hold_full', fishHoldCapacityKg: rec.spec.fishHoldCapacityKg };
    }

    const trophyGold = Math.round(species.baseSellGold * (weightKg / species.avgWeightKg));
    rec.fishCatchItems.push({
      fishId: species.id,
      nameZh: species.nameZh,
      weightKg,
      baseSellGold: trophyGold,
      culinaryYieldIngredientId: species.culinaryYieldIngredientId,
    });
    this._syncVesselTransformAndDeckRig(rec, 0.016);

    return {
      ok: true,
      fishId: species.id,
      fishNameZh: species.nameZh,
      weightKg,
      estimatedGold: trophyGold,
      culinaryYieldIngredientId: species.culinaryYieldIngredientId,
    };
  }

  /* --------------------------------------------------------------------------
   * Dynamic Pelagic Encounters (Whale Escort, Storm Squall, Pirate Cutter)
   * ------------------------------------------------------------------------ */

  triggerSeaEncounter(eventId) {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };
    const evSpec = MARITIME_DYNAMIC_EVENTS_CATALOG[eventId];
    if (!evSpec) return { ok: false, reason: 'unknown_event_id' };

    this._clearEncounterMesh();
    const state = {
      id: evSpec.id,
      nameZh: evSpec.nameZh,
      remainingSec: evSpec.durationSec,
      outcome: 'active',
      bountyGold: 0,
      hullDamageTaken: 0,
    };

    if (evSpec.id === 'whale_pod_escort_spout') {
      const whaleMesh = buildEscortingWhaleAndSpout3D({ materials: this.materials });
      const sinY = Math.sin(rec.headingYaw);
      const cosY = Math.cos(rec.headingYaw);
      whaleMesh.position.set(rec.x + 11.5 * cosY + 4.0 * sinY, SEA_LEVEL_Y - 0.15, rec.z - 11.5 * sinY + 4.0 * cosY);
      whaleMesh.rotation.y = rec.headingYaw;
      this.fxGroup.add(whaleMesh);
      this._encounterMeshGroup = whaleMesh;
      state.outcome = 'blessed_escort';
    } else if (evSpec.id === 'sudden_pelagic_storm_squall') {
      this.waveAmplitudeScale = evSpec.waveAmplitudeMul;
      const rawStress = 24 * (1.0 - rec.spec.stormWaveResistance);
      const dmg = Math.max(0, Math.round(rawStress));
      rec.hullHp = Math.max(15, rec.hullHp - dmg);
      state.hullDamageTaken = dmg;
      state.outcome = 'weathering_squall';
    } else if (evSpec.id === 'pirate_fast_cutter_intercept') {
      const pirateShip = buildSeafaringVessel3D('lateen_merchant_cutter', { materials: this.materials });
      pirateShip.name = 'BlackSailPirateFastCutter3D';
      pirateShip.position.set(rec.x - 18.0, SEA_LEVEL_Y, rec.z + 16.0);
      pirateShip.rotation.y = rec.headingYaw + 0.25;
      this.fxGroup.add(pirateShip);
      this._encounterMeshGroup = pirateShip;

      if (rec.spec.pirateDeterrenceScore >= evSpec.deterrenceThreshold) {
        state.outcome = 'pirates_deterred_by_heavy_armament';
        state.bountyGold = evSpec.repelBountyGold;
      } else {
        state.outcome = 'evasive_maneuver_engaged';
      }
    }

    this.activeEncounter = state;
    return { ok: true, encounter: { ...state } };
  }

  _updateDynamicSeaEncounters(rec, dt) {
    if (!this.activeEncounter) {
      if (this.sailingMode === 'sailing' && rec.speedMps > 2.5) {
        this._encounterCooldownSec -= dt;
        if (this._encounterCooldownSec <= 0) {
          this._encounterCooldownSec = 36.0;
          const pick = MARITIME_DYNAMIC_EVENTS_CATALOG[Math.floor(this.rng.next() * MARITIME_DYNAMIC_EVENTS_CATALOG.length)];
          this.triggerSeaEncounter(pick.id);
        }
      }
      return;
    }

    this.activeEncounter.remainingSec -= dt;
    if (this._encounterMeshGroup && this.activeEncounter.id === 'whale_pod_escort_spout') {
      const sinY = Math.sin(rec.headingYaw);
      const cosY = Math.cos(rec.headingYaw);
      this._encounterMeshGroup.position.set(
        rec.x + 11.5 * cosY + 4.0 * sinY,
        SEA_LEVEL_Y - 0.15 + Math.sin(this.elapsedSec * 1.8) * 0.32,
        rec.z - 11.5 * sinY + 4.0 * cosY
      );
      this._encounterMeshGroup.rotation.y = rec.headingYaw;
      const spout = this._encounterMeshGroup.userData?.spoutGroup;
      if (spout) {
        const pulse = Math.max(0.05, Math.sin(this.elapsedSec * 2.4));
        spout.visible = pulse > 0.18;
        spout.scale.set(0.8 + 0.35 * pulse, pulse * 1.25, 0.8 + 0.35 * pulse);
      }
    }

    if (this.activeEncounter.remainingSec <= 0) {
      this._clearEncounterMesh();
      this.activeEncounter = null;
      this.waveAmplitudeScale = 1.0;
    }
  }

  _clearEncounterMesh() {
    if (this._encounterMeshGroup) {
      this.fxGroup.remove(this._encounterMeshGroup);
      this._encounterMeshGroup = null;
    }
  }

  /* --------------------------------------------------------------------------
   * Natural Maritime Soundscape Telemetry & Save/Load Serialization
   * ------------------------------------------------------------------------ */

  getMaritimeAudioTelemetry() {
    const rec = this.activeVessel;
    const atSea = this.sailingMode === 'sailing' || this.sailingMode === 'anchored_offshore';
    const spdNorm = rec ? clamp(Math.abs(rec.speedMps) / Math.max(1, rec.spec.baseSpeedMps), 0, 1.3) : 0;
    return {
      active: atSea,
      sailingMode: this.sailingMode,
      atSea,
      throttle: rec ? rec.throttle : 0,
      sailTrim: rec ? rec.sailTrim : 0,
      speedMps: rec ? rec.speedMps : 0,
      speedKnots: rec ? rec.speedKnots : 0,
      headingRad: rec ? rec.headingRad : 0,
      headingYaw: rec ? rec.headingYaw : 0,
      isAnchored: rec ? Boolean(rec.isAnchored) : true,
      hullWaveLapGain: atSea ? Number((0.28 + 0.55 * spdNorm).toFixed(3)) : 0.12,
      riggingCreakGain: atSea ? Number((0.18 + 0.42 * this.waveAmplitudeScale * 0.5).toFixed(3)) : 0.05,
      canvasSailFlapGain: rec && !rec.isAnchored && !rec.spec.ignoresDoldrumsAndHeadwind ? Number((0.22 + 0.48 * spdNorm).toFixed(3)) : 0,
      steamPaddleChugGain: rec && !rec.isAnchored && rec.spec.ignoresDoldrumsAndHeadwind ? Number((0.35 + 0.55 * spdNorm).toFixed(3)) : 0,
      coastalSeagullFlockGain: this.sailingMode === 'ashore' || this.sailingMode === 'exploring_island' ? 0.46 : 0.18,
      activeEncounterCue: this.activeEncounter ? this.activeEncounter.id : null,
    };
  }

  serializeState() {
    return {
      ownedVesselIds: [...this.ownedVesselIds],
      discoveredIslandIds: [...this.discoveredIslandIds],
      landedIslandIds: [...this.landedIslandIds],
      activeLandedIslandState: this.activeLandedIslandState
        ? {
            ...this.activeLandedIslandState,
            playerLandingPos: this.activeLandedIslandState.playerLandingPos
              ? { ...this.activeLandedIslandState.playerLandingPos }
              : null,
          }
        : null,
      unmappedLegacyIslandRecords: this.pelagicIslandsRegistry.getUnmappedLegacyIslandRecords(),
      pelagicIslandsRegistryState: this.pelagicIslandsRegistry.serialize(),
      navigationWindBonus: this.navigationWindBonus,
      sailingMode: this.sailingMode,
      activeRental: this.activeRental ? { ...this.activeRental } : null,
      activeVessel: this.activeVessel
        ? {
            instanceId: this.activeVessel.instanceId,
            archetypeId: this.activeVessel.archetypeId,
            mooredHarborId: this.activeVessel.mooredHarborId,
            anchoredIslandId: this.activeVessel.anchoredIslandId,
            isAnchored: this.activeVessel.isAnchored,
            x: this.activeVessel.x,
            y: this.activeVessel.y,
            z: this.activeVessel.z,
            headingYaw: this.activeVessel.headingYaw,
            hullHp: this.activeVessel.hullHp,
            freshWaterUnits: this.activeVessel.freshWaterUnits,
            lemonRationUnits: this.activeVessel.lemonRationUnits,
            steamCoalUnits: this.activeVessel.steamCoalUnits,
            cargoItems: this.activeVessel.cargoItems.map((c) => ({ ...c })),
            fishCatchItems: this.activeVessel.fishCatchItems.map((f) => ({ ...f })),
            distanceSailedM: this.activeVessel.distanceSailedM,
          }
        : null,
    };
  }

  deserializeState(saved = {}) {
    if (!saved || typeof saved !== 'object') return false;
    this.ownedVesselIds = new Set(
      Array.isArray(saved.ownedVesselIds) ? saved.ownedVesselIds.map(resolveCanonicalVesselArchetypeId) : []
    );

    if (saved.pelagicIslandsRegistryState && typeof saved.pelagicIslandsRegistryState === 'object') {
      this.pelagicIslandsRegistry.restore(saved.pelagicIslandsRegistryState);
    } else {
      this.pelagicIslandsRegistry.restore({});
    }

    if (Array.isArray(saved.unmappedLegacyIslandRecords)) {
      for (const rec of saved.unmappedLegacyIslandRecords) {
        if (rec && rec.rawId !== undefined) {
          this.pelagicIslandsRegistry.ingestLegacyIslandSaveRecords([rec.rawRecord ?? rec.rawId], rec.sourceField || 'saved_unmapped');
        }
      }
    }
    if (Array.isArray(saved.discoveredIslandIds)) {
      this.pelagicIslandsRegistry.ingestLegacyIslandSaveRecords(saved.discoveredIslandIds, 'discoveredIslandIds');
    }
    if (Array.isArray(saved.discoveredOffshoreIslandIds)) {
      this.pelagicIslandsRegistry.ingestLegacyIslandSaveRecords(
        saved.discoveredOffshoreIslandIds,
        'discoveredOffshoreIslandIds'
      );
    }
    if (Array.isArray(saved.landedIslandIds)) {
      this.pelagicIslandsRegistry.ingestLegacyIslandSaveRecords(saved.landedIslandIds, 'landedIslandIds', {
        markLanded: true,
      });
    }

    this.discoveredIslandIds = new Set(this.pelagicIslandsRegistry.getDiscoveredIslandIds());
    this.landedIslandIds = new Set(this.pelagicIslandsRegistry.getLandedIslandIds());
    this.unmappedLegacyIslandRecords = this.pelagicIslandsRegistry.getUnmappedLegacyIslandRecords();

    this.navigationWindBonus = Number(saved.navigationWindBonus || 0);
    this.sailingMode = String(saved.sailingMode || 'ashore');
    this.activeRental = saved.activeRental ? { ...saved.activeRental } : null;
    this.activeLandedIslandState = null;

    if (saved.activeVessel && (saved.activeVessel.archetypeId || saved.activeVessel.vesselClassId)) {
      const av = saved.activeVessel;
      const archId = resolveCanonicalVesselArchetypeId(av.archetypeId || av.vesselClassId);
      let rec = av.instanceId ? this.mooredVessels.get(av.instanceId) : null;
      if (!rec) {
        const harbor = (av.mooredHarborId && this.harborById.get(av.mooredHarborId)) || this.harbors[0];
        rec = this._ensureMooredVesselAtHarbor(harbor, archId);
      }
      rec.mooredHarborId = av.mooredHarborId || null;

      let resolvedAnchoredId = null;
      if (av.anchoredIslandId !== undefined && av.anchoredIslandId !== null && av.anchoredIslandId !== '') {
        const ancRes = this.resolveIslandId(av.anchoredIslandId, 'activeVessel.anchoredIslandId');
        resolvedAnchoredId = ancRes.ok ? ancRes.canonicalIslandId : null;
      }
      rec.anchoredIslandId = resolvedAnchoredId;
      rec.isAnchored = Boolean(av.isAnchored);
      rec.x = Number(av.x ?? rec.x);
      rec.y = Number(av.y ?? SEA_LEVEL_Y);
      rec.z = Number(av.z ?? rec.z);
      rec.headingYaw = Number(av.headingYaw ?? 0);
      rec.hullHp = Number(av.hullHp ?? rec.maxHullHp);
      rec.freshWaterUnits = Number(av.freshWaterUnits ?? rec.spec.maxFreshWaterRations);
      rec.lemonRationUnits = Number(av.lemonRationUnits ?? rec.spec.maxFreshWaterRations);
      rec.steamCoalUnits = Number(av.steamCoalUnits ?? 0);
      rec.cargoItems = Array.isArray(av.cargoItems) ? av.cargoItems.map((c) => ({ ...c })) : [];
      rec.fishCatchItems = Array.isArray(av.fishCatchItems) ? av.fishCatchItems.map((f) => ({ ...f })) : [];
      rec.distanceSailedM = Number(av.distanceSailedM ?? 0);
      this.activeVessel = rec;
      this._syncVesselTransformAndDeckRig(rec, 0.016);
    }

    if (saved.activeLandedIslandState && typeof saved.activeLandedIslandState === 'object') {
      const al = saved.activeLandedIslandState;
      const res = this.resolveIslandId(al.islandId, 'activeLandedIslandState');
      if (res.ok && res.canonicalIslandId) {
        const isl = this.islandById.get(res.canonicalIslandId);
        const rawPos = al.playerLandingPos || isl?.landingAnchorPos || isl?.landingBeachPos;
        const safeY = Math.max(SEA_LEVEL_Y + 0.45, Number(rawPos?.y ?? (SEA_LEVEL_Y + 0.65)));
        this.activeLandedIslandState = {
          islandId: res.canonicalIslandId,
          islandNameZh: isl?.nameZh || String(al.islandNameZh || ''),
          playerLandingPos: {
            x: Number(rawPos?.x ?? isl?.landingBeachPos?.x ?? 0),
            y: safeY,
            z: Number(rawPos?.z ?? isl?.landingBeachPos?.z ?? 0),
          },
          originHarborId: al.originHarborId || isl?.homeReturnHarborId || 'harbor_01_seagull_estuary_port',
          vesselInstanceId: al.vesselInstanceId || this.activeVessel?.instanceId || null,
        };
        this.landedIslandIds.add(res.canonicalIslandId);
        this.discoveredIslandIds.add(res.canonicalIslandId);
        this.pelagicIslandsRegistry.landOnIsland(res.canonicalIslandId, {
          vesselInstanceId: this.activeLandedIslandState.vesselInstanceId,
          vesselAnchoragePos: this.activeVessel
            ? { x: this.activeVessel.x, y: this.activeVessel.y, z: this.activeVessel.z }
            : isl?.anchoragePoint,
          originHarborId: this.activeLandedIslandState.originHarborId,
          customLandingPos: this.activeLandedIslandState.playerLandingPos,
        });
      }
    } else if (this.sailingMode === 'exploring_island' && this.activeVessel?.anchoredIslandId) {
      const isl = this.islandById.get(this.activeVessel.anchoredIslandId);
      if (isl) {
        this.activeLandedIslandState = {
          islandId: isl.id,
          islandNameZh: isl.nameZh,
          playerLandingPos: { ...(isl.landingAnchorPos || isl.landingBeachPos) },
          originHarborId: this.activeVessel.homeHarborId || isl.homeReturnHarborId,
          vesselInstanceId: this.activeVessel.instanceId,
        };
        this.landedIslandIds.add(isl.id);
      }
    }

    this.unmappedLegacyIslandRecords = this.pelagicIslandsRegistry.getUnmappedLegacyIslandRecords();
    return true;
  }

  /* --------------------------------------------------------------------------
   * V19 R7-05 Deep Cross-System Integrations:
   *   1) Shipboard Sea-Shanty Ensemble Synergy & 3D Marine Fauna / Bow-Pet Wonders
   *   2) Pelagic 8-Island Causal Specialty Node Harvesting -> Mainland Industries
   *   3) Harbor Slipway Hull Repair with Blast-Furnace Bronze Nails & Ash Timber
   * ------------------------------------------------------------------------ */

  bindBardicPerformanceDirector(bardicDirector) {
    this.bardicDirector = bardicDirector || null;
    return this.bardicDirector;
  }

  setBowCompanionPet(petSpec = null) {
    this.bowCompanionPetSpec = petSpec
      ? {
          speciesId: String(petSpec.speciesId || petSpec.id || 'pastoral_hound'),
          nameZh: String(petSpec.nameZh || petSpec.name || '随行田园猎犬'),
          mesh3D: petSpec.mesh3D || null,
        }
      : null;
    return this.bowCompanionPetSpec;
  }

  applyVoyageHullWear(wearHp = 18, reason = 'reef_or_squall_scrape') {
    const rec = this.activeVessel;
    if (!rec) return { ok: false, reason: 'no_active_vessel' };
    const resistFactor = 1.0 - clamp(Number(rec.bronzeFastenedHullBonus) || 0, 0, 0.25);
    const loss = Math.max(1, Math.round(Math.max(0, Number(wearHp) || 0) * resistFactor));
    rec.hullHp = Math.max(10, rec.hullHp - loss);
    return {
      ok: true,
      reason,
      hullDamageApplied: loss,
      hullHp: rec.hullHp,
      maxHullHp: rec.maxHullHp,
    };
  }

  clearShipboardSeaShantySynergy() {
    this.activeSeaShantySynergy = null;
    if (this._shantySeagullGroup) this._shantySeagullGroup.visible = false;
    if (this._shantyDolphinGroup) this._shantyDolphinGroup.visible = false;
    if (this._shantyWhaleGroup) this._shantyWhaleGroup.visible = false;
  }

  evaluateShipboardSeaShantySynergy(input = {}) {
    const rec = input.vesselRecord || this.activeVessel;
    const atSeaOrDeck =
      Boolean(rec) &&
      (this.sailingMode === 'sailing' ||
        this.sailingMode === 'anchored_offshore' ||
        input.allowMooredDeckTest === true);
    if (!atSeaOrDeck) {
      return {
        ok: false,
        active: false,
        reason: 'must_stand_on_sailing_or_anchored_vessel_deck',
      };
    }

    let performers = Array.isArray(input.performers) ? input.performers : null;
    let autoFromBardDirector = false;
    if (!performers && !input.songId && this.bardicDirector) {
      performers = this.bardicDirector.getActiveShipboardPerformances(rec.instanceId);
      autoFromBardDirector = true;
    }

    const petSpeciesId =
      input.bowPetSpeciesId ||
      this.bowCompanionPetSpec?.speciesId ||
      null;

    const resonance = evaluateBardicSeaShantyDeckResonance({
      performers,
      actorId: input.actorId || 'player',
      songId: input.songId,
      instrumentId: input.instrumentId,
      hasPelagicSpruceUpgrade: Boolean(input.hasPelagicSpruceUpgrade),
      bowPetSpeciesId: petSpeciesId,
      elapsedSec: this.elapsedSec,
      voyageSeedBucket: input.voyageSeedBucket ?? Math.floor(rec.distanceSailedM / 120),
    });

    if (!resonance.active) {
      this.clearShipboardSeaShantySynergy();
      return { ok: true, ...resonance, vesselId: rec.archetypeId };
    }

    this.activeSeaShantySynergy = {
      ...resonance,
      vesselInstanceId: rec.instanceId,
      vesselId: rec.archetypeId,
      autoFromBardDirector,
    };
    rec.lastSeaShantySynergy = this.activeSeaShantySynergy;
    this._materializeAndPositionShantyWonders3D(rec, this.activeSeaShantySynergy);

    return {
      ok: true,
      ...this.activeSeaShantySynergy,
      deckWorldStations: this.getActiveVesselWorldDeckStations(),
    };
  }

  _materializeAndPositionShantyWonders3D(rec, synergy) {
    if (!rec) return;
    if (synergy.seagullFlockAttracted) {
      if (!this._shantySeagullGroup) {
        this._shantySeagullGroup = buildEscortingSeagullFlock3D({ materials: this.materials, gullCount: 3 });
        this.fxGroup.add(this._shantySeagullGroup);
      }
      this._shantySeagullGroup.visible = true;
    } else if (this._shantySeagullGroup) {
      this._shantySeagullGroup.visible = false;
    }

    if (synergy.leapingDolphinPodAttracted) {
      if (!this._shantyDolphinGroup) {
        this._shantyDolphinGroup = buildLeapingDolphinPod3D({ materials: this.materials });
        this.fxGroup.add(this._shantyDolphinGroup);
      }
      this._shantyDolphinGroup.visible = true;
    } else if (this._shantyDolphinGroup) {
      this._shantyDolphinGroup.visible = false;
    }

    if (synergy.baleenWhaleSpoutAttracted && this.activeEncounter?.id !== 'whale_pod_escort_spout') {
      if (!this._shantyWhaleGroup) {
        this._shantyWhaleGroup = buildEscortingWhaleAndSpout3D({ materials: this.materials });
        this._shantyWhaleGroup.name = 'SeaShantyResonantBaleenWhale3D';
        this.fxGroup.add(this._shantyWhaleGroup);
      }
      this._shantyWhaleGroup.visible = true;
    } else if (this._shantyWhaleGroup) {
      this._shantyWhaleGroup.visible = false;
    }

    this._updateShipboardShantyWonders3D(rec, 0.016);
  }

  _updateShipboardShantyWonders3D(rec, _dt) {
    const synergy = this.activeSeaShantySynergy;
    if (!rec || !synergy || !synergy.active) return;

    const sinY = Math.sin(rec.headingYaw);
    const cosY = Math.cos(rec.headingYaw);
    const t = this.elapsedSec;

    if (this._shantySeagullGroup && this._shantySeagullGroup.visible) {
      this._shantySeagullGroup.position.set(rec.x, rec.y, rec.z);
      const gullNodes = this._shantySeagullGroup.userData?.gullNodes || [];
      for (const g of gullNodes) {
        const ang = t * 1.15 + g.orbitPhase;
        const lx = Math.cos(ang) * g.radiusOffM;
        const lz = Math.sin(ang) * g.radiusOffM;
        const flap = Math.sin(t * 7.2 + g.orbitPhase) * 0.42;
        g.bird.position.set(lx, g.heightOffM + Math.sin(t * 2.1 + g.orbitPhase) * 0.28, lz);
        g.bird.rotation.y = -ang;
        g.leftWing.rotation.z = flap;
        g.rightWing.rotation.z = -flap;
      }
    }

    if (this._shantyDolphinGroup && this._shantyDolphinGroup.visible) {
      const bowAhead = rec.spec.hullLengthM * 0.52 + 2.4;
      this._shantyDolphinGroup.position.set(
        rec.x + sinY * bowAhead,
        SEA_LEVEL_Y,
        rec.z + cosY * bowAhead
      );
      this._shantyDolphinGroup.rotation.y = rec.headingYaw;
      const dolphins = this._shantyDolphinGroup.userData?.dolphins || [];
      for (const d of dolphins) {
        const phase = (t * 1.85 + d.leapPhaseOffset) % (Math.PI * 2);
        const leapY = Math.sin(phase) * 1.15;
        d.mesh.position.set(d.sideSign * (rec.spec.hullBeamM * 0.55 + 1.1), leapY - 0.25, Math.cos(phase) * 0.8);
        d.mesh.rotation.x = -Math.cos(phase) * 0.48;
      }
    }

    if (this._shantyWhaleGroup && this._shantyWhaleGroup.visible) {
      const lat = -(rec.spec.hullBeamM * 0.5 + 10.5);
      const fwd = 3.5;
      this._shantyWhaleGroup.position.set(
        rec.x + lat * cosY + fwd * sinY,
        SEA_LEVEL_Y - 0.18 + Math.sin(t * 1.6) * 0.28,
        rec.z - lat * sinY + fwd * cosY
      );
      this._shantyWhaleGroup.rotation.y = rec.headingYaw;
      const spout = this._shantyWhaleGroup.userData?.spoutGroup;
      if (spout) {
        const pulse = Math.max(0.08, Math.sin(t * 2.2));
        spout.visible = pulse > 0.16;
        spout.scale.set(0.8 + 0.32 * pulse, 0.25 + pulse * 1.15, 0.8 + 0.32 * pulse);
      }
    }

    if (this.bowCompanionPetSpec?.mesh3D && synergy.bowPetReaction) {
      const prowWorld = this.getActiveVesselWorldDeckStations()?.bowPetLookoutPos;
      const petMesh = this.bowCompanionPetSpec.mesh3D;
      if (prowWorld) {
        petMesh.position.set(prowWorld.x, prowWorld.y, prowWorld.z);
      }
      const wagHz = synergy.bowPetReaction.tailWagHz || 3.2;
      petMesh.rotation.y = rec.headingYaw + Math.sin(t * wagHz * Math.PI * 2) * 0.14;
    }
  }

  /**
   * Harvests an authentic ecological or low-tide shipwreck specialty node on one of the 8 Offshore Islands,
   * routing rare items (3-year wind-seasoned spruce soundboards, purple sea-urchin roe, coconut crab legs,
   * rainbow mother-of-pearl, wax-sealed star charts, pumice & brimstone) into the vessel hold & player inventory.
   */
  harvestPelagicIslandSpecialtyNode({
    islandId = null,
    nodeId = null,
    playerPos = null,
    tidePhase = 'low_tide',
    inventory = null,
    loadIntoCargoHold = true,
    walletGold = Infinity,
  } = {}) {
    const rec = this.activeVessel;
    const resolvedIslandId = islandId || rec?.anchoredIslandId || null;
    const isl = resolvedIslandId ? this.islandById.get(resolvedIslandId) : null;
    if (!isl) {
      return { ok: false, reason: 'must_anchor_or_land_at_offshore_island' };
    }

    const onAnchoredIsland =
      rec &&
      rec.isAnchored &&
      (rec.anchoredIslandId === isl.id ||
        Math.hypot(rec.x - isl.x, rec.z - isl.z) <= isl.anchorageRadiusM + MARITIME_INTERACTION_RANGES_M.ISLAND_ANCHORAGE_BUFFER_M);
    const onFootNearIsland =
      playerPos &&
      Number.isFinite(playerPos.x) &&
      Number.isFinite(playerPos.z) &&
      Math.hypot(playerPos.x - isl.landingBeachPos.x, playerPos.z - isl.landingBeachPos.z) <=
        MARITIME_INTERACTION_RANGES_M.ISLAND_DISEMBARK_MAX_M + 12.0;

    if (!onAnchoredIsland && !onFootNearIsland) {
      return {
        ok: false,
        reason: 'must_physically_land_or_anchor_at_island',
        islandId: isl.id,
      };
    }

    const nodesOnIsland = PELAGIC_ISLAND_SPECIALTY_NODES_BY_ISLAND_ID[isl.id] || [];
    if (nodesOnIsland.length === 0) {
      return { ok: false, reason: 'no_specialty_nodes_bound_to_island', islandId: isl.id };
    }

    const chosenNode = nodeId
      ? nodesOnIsland.find((n) => n.id === nodeId || n.yieldItemId === nodeId)
      : nodesOnIsland[0];
    if (!chosenNode) {
      return {
        ok: false,
        reason: 'unknown_specialty_node_on_island',
        islandId: isl.id,
        availableNodeIds: nodesOnIsland.map((n) => n.id),
      };
    }

    if (chosenNode.requiresAnchoredShip && (!rec || !rec.isAnchored)) {
      return { ok: false, reason: 'must_drop_anchor_before_reef_salvage', nodeId: chosenNode.id };
    }
    if (chosenNode.requiresLowTide && tidePhase !== 'low_tide' && tidePhase !== 'ebb_tide') {
      return {
        ok: false,
        reason: 'sunken_wreck_submerged_wait_for_low_tide',
        nodeId: chosenNode.id,
        currentTidePhase: tidePhase,
      };
    }

    const ledgerKey = `${isl.id}::${chosenNode.id}`;
    const usedCount = this.islandNodeHarvestLedger.get(ledgerKey) || 0;
    if (usedCount >= chosenNode.maxUsesPerVoyage) {
      return { ok: false, reason: 'specialty_node_depleted_this_voyage', nodeId: chosenNode.id };
    }

    const primaryComm = MARITIME_SPECIALTY_CARGO_CATALOG[chosenNode.yieldItemId];
    if (!primaryComm) {
      return { ok: false, reason: 'missing_specialty_cargo_definition', itemId: chosenNode.yieldItemId };
    }

    const span = Math.max(0, chosenNode.maxYieldQty - chosenNode.minYieldQty);
    const qty = chosenNode.minYieldQty + (span > 0 ? Math.floor(this.rng.next() * (span + 1)) : 0);
    const totalCost = qty * (primaryComm.baseAcquireCostGold || 0);
    if (totalCost > 0 && Number(walletGold) < totalCost) {
      return { ok: false, reason: 'insufficient_gold_for_island_specialty', requiredGold: totalCost };
    }

    const harvestedItems = [];
    const tryStoreItem = (commSpec, count, unitCost) => {
      if (inventory && typeof inventory === 'object') {
        inventory[commSpec.id] = (Number(inventory[commSpec.id]) || 0) + count;
      }
      let storedInHold = false;
      if (loadIntoCargoHold && rec) {
        const nextWeight = this.getVesselLoadedWeightKg(rec) + count * commSpec.unitWeightKg;
        if (nextWeight <= rec.spec.cargoCapacityKg) {
          this._addCargoToVessel(rec, commSpec, count, unitCost, isl.x, isl.z);
          storedInHold = true;
        }
      }
      harvestedItems.push({
        itemId: commSpec.id,
        nameZh: commSpec.nameZh,
        quantity: count,
        storedInHold,
        unitWeightKg: commSpec.unitWeightKg,
        mainlandBaseSellGold: commSpec.mainlandBaseSellGold,
      });
    };

    tryStoreItem(primaryComm, qty, primaryComm.baseAcquireCostGold || 0);

    if (Array.isArray(chosenNode.bonusYieldIds)) {
      for (const bonusId of chosenNode.bonusYieldIds) {
        const bonusComm = MARITIME_SPECIALTY_CARGO_CATALOG[bonusId];
        if (bonusComm) {
          tryStoreItem(bonusComm, 1, 0);
        }
      }
    }

    this.islandNodeHarvestLedger.set(ledgerKey, usedCount + 1);
    this.discoveredIslandIds.add(isl.id);
    if (rec) this._syncVesselTransformAndDeckRig(rec, 0.016);

    return {
      ok: true,
      islandId: isl.id,
      islandNameZh: isl.nameZh,
      nodeId: chosenNode.id,
      nodeNameZh: chosenNode.nameZh,
      harvestedItems,
      downstreamMainlandVenues: [...chosenNode.downstreamMainlandVenues],
      harvestLoreZh: chosenNode.harvestLoreZh,
      goldSpent: totalCost,
      remainingGold: Number.isFinite(Number(walletGold)) ? Number(walletGold) - totalCost : null,
      loadedWeightKg: rec ? this.getVesselLoadedWeightKg(rec) : 0,
    };
  }

  /**
   * Repairs a worn vessel hull in person at a Coastal Harbor Slipway (`<= 5.0m`),
   * consuming blast-furnace smelted Bronze Ship Nails (`hardware_bronze_ship_nails`) +
   * Building-Material Yard White-Ash Timber Logs (`white_ash_shipwright_timber_log`) +
   * Waterproof Pine-Resin Pitch (`waterproof_pine_resin_pitch`), or paying the old master shipwright.
   */
  repairVesselHullAtHarborSlipway({
    harborId,
    vesselInstanceId = null,
    playerPos,
    inventory = null,
    repairMode = 'auto',
    walletGold = 0,
  } = {}) {
    const harbor = this.harborById.get(harborId);
    if (!harbor) return { ok: false, reason: 'unknown_harbor_id' };
    if (!playerPos || !Number.isFinite(playerPos.x) || !Number.isFinite(playerPos.z)) {
      return { ok: false, reason: 'missing_player_position' };
    }

    const rec =
      (vesselInstanceId && this.mooredVessels.get(vesselInstanceId)) ||
      (this.activeVessel && this.activeVessel.mooredHarborId === harbor.id ? this.activeVessel : null) ||
      [...this.mooredVessels.values()].find((v) => v.mooredHarborId === harbor.id);

    if (!rec || rec.mooredHarborId !== harbor.id) {
      return { ok: false, reason: 'vessel_not_moored_at_this_harbor', harborId: harbor.id };
    }

    const slipPos = harbor.slipwayRepairWorldPos || harbor.berthGunwaleWorldPos;
    const dSlipway = Math.hypot(playerPos.x - slipPos.x, playerPos.z - slipPos.z);
    const dBerth = Math.hypot(playerPos.x - harbor.berthGunwaleWorldPos.x, playerPos.z - harbor.berthGunwaleWorldPos.z);
    const dShip = Math.hypot(playerPos.x - rec.x, playerPos.z - rec.z);
    const minSlipDist = Math.min(dSlipway, dBerth, dShip);

    if (minSlipDist > MARITIME_INTERACTION_RANGES_M.SLIPWAY_HULL_REPAIR_MAX_M) {
      return {
        ok: false,
        reason: 'must_stand_at_harbor_slipway_within_5m',
        harborId: harbor.id,
        distanceM: Number(minSlipDist.toFixed(2)),
        requiredDistanceM: MARITIME_INTERACTION_RANGES_M.SLIPWAY_HULL_REPAIR_MAX_M,
      };
    }

    const missingHp = Math.max(0, rec.maxHullHp - rec.hullHp);
    if (missingHp <= 0) {
      return {
        ok: true,
        alreadyFullHp: true,
        harborId: harbor.id,
        hullHp: rec.hullHp,
        maxHullHp: rec.maxHullHp,
        goldSpent: 0,
        materialsConsumed: {},
      };
    }

    const recipe = SHIPWRIGHT_HULL_REPAIR_RECIPE_V19;
    const batchesNeeded = Math.max(1, Math.ceil(missingHp / recipe.hpRestoredPerBatch));

    const countPool = (acceptedIds) => {
      if (!inventory || typeof inventory !== 'object') return { total: 0, matchedKey: acceptedIds[0] };
      for (const key of acceptedIds) {
        if ((Number(inventory[key]) || 0) > 0) {
          return { total: Number(inventory[key]) || 0, matchedKey: key };
        }
      }
      return { total: 0, matchedKey: acceptedIds[0] };
    };

    const nailsEntry = countPool(recipe.bronzeNailAcceptedIds);
    const timberEntry = countPool(recipe.ashTimberAcceptedIds);
    const pitchEntry = countPool(recipe.waterproofPitchAcceptedIds);

    const craftableBatches = Math.min(
      batchesNeeded,
      Math.floor(nailsEntry.total / recipe.bronzeNailsPerBatch),
      Math.floor(timberEntry.total / recipe.ashTimberLogsPerBatch),
      Math.floor(pitchEntry.total / recipe.waterproofPitchPerBatch)
    );

    const materialsConsumed = {};
    let hpRestoredByMaterials = 0;
    let goldSpent = 0;

    if (repairMode !== 'paid_shipwright' && craftableBatches > 0 && inventory) {
      const usedNails = craftableBatches * recipe.bronzeNailsPerBatch;
      const usedTimber = craftableBatches * recipe.ashTimberLogsPerBatch;
      const usedPitch = craftableBatches * recipe.waterproofPitchPerBatch;

      inventory[nailsEntry.matchedKey] -= usedNails;
      inventory[timberEntry.matchedKey] -= usedTimber;
      inventory[pitchEntry.matchedKey] -= usedPitch;

      materialsConsumed[nailsEntry.matchedKey] = usedNails;
      materialsConsumed[timberEntry.matchedKey] = usedTimber;
      materialsConsumed[pitchEntry.matchedKey] = usedPitch;

      hpRestoredByMaterials = Math.min(missingHp, craftableBatches * recipe.hpRestoredPerBatch);
      rec.hullHp = Math.min(rec.maxHullHp, rec.hullHp + hpRestoredByMaterials);
      rec.bronzeFastenedHullBonus = recipe.bronzeFastenedStormResistBonus;
    }

    const remainingMissingHp = Math.max(0, rec.maxHullHp - rec.hullHp);
    if (remainingMissingHp > 0) {
      if (repairMode === 'self_materials') {
        if (hpRestoredByMaterials === 0) {
          return {
            ok: false,
            reason: 'insufficient_bronze_nails_timber_or_pitch',
            requiredMaterials: {
              hardware_bronze_ship_nails: batchesNeeded * recipe.bronzeNailsPerBatch,
              white_ash_shipwright_timber_log: batchesNeeded * recipe.ashTimberLogsPerBatch,
              waterproof_pine_resin_pitch: batchesNeeded * recipe.waterproofPitchPerBatch,
            },
          };
        }
      } else {
        const feeRate = rec.spec.repairCostPer10HpGold || recipe.masterShipwrightLaborGoldPer10Hp;
        const laborGold = Math.ceil(remainingMissingHp / 10) * feeRate;
        if (Number(walletGold) < laborGold) {
          return {
            ok: false,
            reason: 'insufficient_gold_and_materials_for_slipway_repair',
            requiredGold: laborGold,
            walletGold: Number(walletGold),
            hpRestoredByMaterials,
          };
        }
        goldSpent = laborGold;
        rec.hullHp = rec.maxHullHp;
      }
    }

    return {
      ok: true,
      harborId: harbor.id,
      harborNameZh: harbor.nameZh,
      vesselInstanceId: rec.instanceId,
      vesselId: rec.archetypeId,
      slipwayDistanceM: Number(minSlipDist.toFixed(2)),
      hpRestoredTotal: missingHp - Math.max(0, rec.maxHullHp - rec.hullHp),
      hpRestoredByMaterials,
      materialsConsumed,
      bronzeRivetedHullReinforced: rec.bronzeFastenedHullBonus > 0,
      bronzeStormWaveResistBonus: rec.bronzeFastenedHullBonus,
      goldSpent,
      remainingGold: Number(walletGold) - goldSpent,
      hullHp: rec.hullHp,
      maxHullHp: rec.maxHullHp,
    };
  }

  dispose() {
    this._clearEncounterMesh();
    for (const grp of [this._shantySeagullGroup, this._shantyDolphinGroup, this._shantyWhaleGroup]) {
      if (grp && grp.parent) grp.parent.remove(grp);
    }
    const seenGeoms = new Set();
    this.rootGroup.traverse((obj) => {
      if (obj?.geometry && !seenGeoms.has(obj.geometry)) {
        seenGeoms.add(obj.geometry);
        obj.geometry.dispose?.();
      }
    });
    if (this.scene && this.rootGroup.parent === this.scene) {
      this.scene.remove(this.rootGroup);
    }
  }
}

/**
 * Standalone & Director-compatible entry point:
 * Evaluates shipboard sea-shanty deck ensemble synergy (+12% bounded steering & wave-stability,
 * 0 supersonic bloat, plus escorting seagulls / dolphins / baleen whale spout & bow-pet tail-wag).
 */
export function evaluateShipboardSeaShantySynergy(directorOrContext = {}, maybeInput = {}) {
  if (
    directorOrContext &&
    typeof directorOrContext.evaluateShipboardSeaShantySynergy === 'function'
  ) {
    return directorOrContext.evaluateShipboardSeaShantySynergy(maybeInput);
  }
  return evaluateBardicSeaShantyDeckResonance(directorOrContext);
}

/**
 * Standalone & Director-compatible entry point:
 * Harvests causal specialty resource nodes on any of the 8 Pelagic Offshore Islands
 * (wind-seasoned spruce soundboards, purple sea-urchin roe, coconut crab legs, rainbow pearls,
 * low-tide sunken star charts/spices/relics, volcanic pumice & brimstone).
 */
export function harvestPelagicIslandSpecialtyNode(director, params = {}) {
  if (!director || typeof director.harvestPelagicIslandSpecialtyNode !== 'function') {
    return { ok: false, reason: 'invalid_maritime_director_instance' };
  }
  return director.harvestPelagicIslandSpecialtyNode(params);
}

/**
 * Standalone & Director-compatible entry point:
 * Repairs vessel hull wear in person at a Coastal Harbor Slipway (`<= 5.0m`) using
 * blast-furnace smelted `hardware_bronze_ship_nails` + building-yard `white_ash_shipwright_timber_log`
 * & `waterproof_pine_resin_pitch` or hired master shipwright service.
 */
export function repairVesselHullAtHarborSlipway(director, params = {}) {
  if (!director || typeof director.repairVesselHullAtHarborSlipway !== 'function') {
    return { ok: false, reason: 'invalid_maritime_director_instance' };
  }
  return director.repairVesselHullAtHarborSlipway(params);
}

export default MaritimeSeafaringDirector3D;
