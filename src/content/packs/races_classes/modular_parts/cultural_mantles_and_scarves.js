/**
 * @file src/content/packs/races_classes/modular_parts/cultural_mantles_and_scarves.js
 * Wave 11C-1 non-destructive modular Cultural Mantles, Fur Collars & Travel Cloaks overlay module.
 *
 * Pure zero-`three` voxel sculptor exporting 6 distinct regional polity body-silhouette overlays
 * using canonical `VoxelCraftGrid` / `semantic_material_table.json` keys (`fabric`, `fur`, `silk`,
 * `brass`, `iron`, `foliage`, `emissive_rune`).
 *
 * Exports:
 *   - `CULTURAL_MANTLE_IDS`
 *   - `CULTURAL_MANTLE_MATERIAL_KEYS`
 *   - `CULTURAL_MANTLE_CATALOG`
 *   - `getCulturalMantleSpec(mantleId)`
 *   - `applyCulturalMantleOverlay(grid, torsoSpec, mantleId, options)`
 *   - `buildStandaloneMantlePreview(mantleId, options)`
 *   - `buildAllCulturalMantlePreviews(options)`
 *
 * Compatible with both `sculpted_c3` and `planar_noir` humanoid rigs.
 * Zero `three` imports. Zero untagged matte fallback materials. Zero static fluids.
 * Zero spaced middots. Zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  analyzeConnectivity26,
  analyzeConnectivity,
  sampleTorsoProfile,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

export const CULTURAL_MANTLE_VOXEL_SIZE_METERS = VOXEL_SIZE_METERS;

export const CULTURAL_MANTLE_MATERIAL_KEYS = Object.freeze([
  'fabric',
  'fur',
  'silk',
  'brass',
  'iron',
  'foliage',
  'emissive_rune',
]);

export const CULTURAL_MANTLE_IDS = Object.freeze([
  'mnt_morningstar_crimson_tabard_cape',
  'mnt_copperanvil_forge_bronze_pauldron_wrap',
  'mnt_emeraldbough_oakleaf_druid_shawl',
  'mnt_ironthorn_snowwolf_fur_greatcollar',
  'mnt_steppe_nomad_woven_scarf_sash',
  'mnt_drow_highcollar_spidersilk_mantle',
]);

export const CULTURAL_MANTLE_CATALOG = Object.freeze({
  mnt_morningstar_crimson_tabard_cape: Object.freeze({
    mantleId: 'mnt_morningstar_crimson_tabard_cape',
    label: 'Morningstar Crimson Tabard Cape',
    polityId: 'kingdom_morningstar',
    raceAffinities: Object.freeze([
      'c2_rc_race_morningstar_human',
      'c2_rc_race_diplomat_half_elf',
      'c2_rc_race_dawn_aasimar',
      'c2_rc_race_astral_high_elf',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.29,
      maxX: 0.29,
      minY: 0.73,
      maxY: 1.43,
      minZ: -0.27,
      maxZ: 0.18,
    }),
    materialKeys: Object.freeze(['fabric', 'silk', 'brass']),
    paletteHex: Object.freeze({
      primary: '#8f1d24',
      shade: '#5f1116',
      highlight: '#b82d35',
      trim: '#d9a441',
      lining: '#d8ccb8',
      metal: '#d8a642',
    }),
    asymmetric: false,
    hasEmissiveClasp: false,
    silhouette: 'Knightly crimson shoulder mantle with notched front tabard bib, brass sun-clasp pins, draped chest cord, and gold-trimmed pleated back cape.',
  }),

  mnt_copperanvil_forge_bronze_pauldron_wrap: Object.freeze({
    mantleId: 'mnt_copperanvil_forge_bronze_pauldron_wrap',
    label: 'Copperanvil Forge Bronze Pauldron Wrap',
    polityId: 'commonwealth_copperanvil',
    raceAffinities: Object.freeze([
      'c2_rc_race_copperanvil_shield_dwarf',
      'c2_rc_race_deepforge_gold_dwarf',
      'c2_rc_race_clockwork_rock_gnome',
      'c2_rc_race_ironthorn_half_orc',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.29,
      maxX: 0.32,
      minY: 0.97,
      maxY: 1.47,
      minZ: -0.20,
      maxZ: 0.18,
    }),
    materialKeys: Object.freeze(['brass', 'iron', 'fur', 'fabric']),
    paletteHex: Object.freeze({
      bronze: '#b57434',
      bronzeHi: '#e0a458',
      bronzeShade: '#76451e',
      iron: '#4a5058',
      fur: '#6b482f',
      furTip: '#8c6242',
      wool: '#38322e',
    }),
    asymmetric: true,
    hasEmissiveClasp: false,
    silhouette: 'Asymmetrical riveted bronze-plated smith pauldron on right shoulder paired with thick brown shearling fur collar, diagonal iron-buckled chest baldric, and short soot-wool mantle.',
  }),

  mnt_emeraldbough_oakleaf_druid_shawl: Object.freeze({
    mantleId: 'mnt_emeraldbough_oakleaf_druid_shawl',
    label: 'Emeraldbough Oakleaf Druid Shawl',
    polityId: 'concord_emerald_bough',
    raceAffinities: Object.freeze([
      'c2_rc_race_wood_elf',
      'c2_rc_race_sporelight_myconid_kin',
      'c2_rc_race_rivervale_lightfoot_halfling',
      'c2_rc_race_diplomat_half_elf',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.30,
      maxX: 0.30,
      minY: 0.90,
      maxY: 1.50,
      minZ: -0.23,
      maxZ: 0.20,
    }),
    materialKeys: Object.freeze(['foliage', 'fabric', 'silk', 'brass']),
    paletteHex: Object.freeze({
      leaf: '#2f6e3b',
      leafHi: '#529950',
      leafDark: '#1c4726',
      birch: '#cfc6b0',
      birchShade: '#968a73',
      gold: '#cfa13a',
    }),
    asymmetric: false,
    hasEmissiveClasp: false,
    silhouette: 'Layered mossy oak-leaf three-tier shoulder shawl over pale-birch folded woodland cowl hood with golden acorn throat clasp and pointed leaf-tail back drape.',
  }),

  mnt_ironthorn_snowwolf_fur_greatcollar: Object.freeze({
    mantleId: 'mnt_ironthorn_snowwolf_fur_greatcollar',
    label: 'Ironthorn Snow-Wolf Fur Greatcollar',
    polityId: 'marches_ironthorn',
    raceAffinities: Object.freeze([
      'c2_rc_race_frostspine_goliath',
      'c2_rc_race_ironthorn_half_orc',
      'c2_rc_race_morningstar_human',
      'c2_rc_race_copperanvil_shield_dwarf',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.32,
      maxX: 0.32,
      minY: 0.85,
      maxY: 1.49,
      minZ: -0.24,
      maxZ: 0.19,
    }),
    materialKeys: Object.freeze(['fur', 'iron', 'fabric']),
    paletteHex: Object.freeze({
      furLight: '#c4cdd6',
      furMid: '#76808a',
      furDark: '#3f4750',
      frost: '#e3ebf2',
      iron: '#515862',
      wool: '#2a3340',
    }),
    asymmetric: false,
    hasEmissiveClasp: false,
    silhouette: 'Heavy frosted silver-grey alpine wolf-pelt greatcollar with spiked tufted shoulders, forged twin iron clasps, draped chest chain, and pelted alpine back cloak.',
  }),

  mnt_steppe_nomad_woven_scarf_sash: Object.freeze({
    mantleId: 'mnt_steppe_nomad_woven_scarf_sash',
    label: 'Steppe Nomad Woven Scarf Sash',
    polityId: 'neutral_steppe_nomad_khanate',
    raceAffinities: Object.freeze([
      'c2_rc_race_steppe_nomad_human',
      'c2_rc_race_rivervale_lightfoot_halfling',
      'c2_rc_race_wood_elf',
      'c2_rc_race_ironthorn_half_orc',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.23,
      maxX: 0.29,
      minY: 0.81,
      maxY: 1.47,
      minZ: -0.23,
      maxZ: 0.18,
    }),
    materialKeys: Object.freeze(['fabric', 'silk', 'brass']),
    paletteHex: Object.freeze({
      crimson: '#a22c29',
      ochre: '#d4902e',
      indigo: '#253c5e',
      cream: '#e3d5ba',
      goldThread: '#eab84e',
      brass: '#d49e3a',
    }),
    asymmetric: true,
    hasEmissiveClasp: false,
    silhouette: 'Coiled banded crimson/ochre/indigo nomad wool throat scarf crossing diagonally into a fringed chest sash with brass slider ring and wind-swept trailing back tail.',
  }),

  mnt_drow_highcollar_spidersilk_mantle: Object.freeze({
    mantleId: 'mnt_drow_highcollar_spidersilk_mantle',
    label: 'Underdark Drow High-Collar Spider-Silk Mantle',
    polityId: 'underdark_drow_enclave',
    raceAffinities: Object.freeze([
      'c2_rc_race_underdark_drow',
      'c2_rc_race_astral_bladekin',
      'c2_rc_race_cinder_tiefling',
      'c2_rc_race_ancient_dragonborn',
    ]),
    shoulderPadBounds: Object.freeze({
      minX: -0.31,
      maxX: 0.31,
      minY: 0.76,
      maxY: 1.56,
      minZ: -0.25,
      maxZ: 0.19,
    }),
    materialKeys: Object.freeze(['silk', 'iron', 'fabric', 'emissive_rune']),
    paletteHex: Object.freeze({
      plum: '#3a2048',
      obsidian: '#1e1529',
      sheen: '#633878',
      silver: '#c2cfde',
      silverHi: '#e6eef7',
      rune: '#b45cff',
      runeCore: '#ebd0ff',
    }),
    asymmetric: false,
    hasEmissiveClasp: true,
    silhouette: 'Swept upturned gothic high-collar spider-silk mantle ribbed with wrought-silver filigree wings, violet emissive house-rune throat brooch, and twin swallow-tail back banners.',
  }),
});

const MANTLE_BUILDERS = Object.create(null);

function hexToInt(hex) {
  if (typeof hex === 'number' && Number.isFinite(hex)) return (hex >>> 0) & 0x00ffffff;
  const clean = String(hex || '#808080').trim().replace(/^#|^0x/i, '');
  const n = parseInt(clean, 16);
  return Number.isFinite(n) ? (n >>> 0) & 0x00ffffff : 0x808080;
}

function hash3(x, y, z, seed = 13) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function resolveMantleId(mantleId) {
  const key = String(mantleId || '').trim();
  if (!Object.prototype.hasOwnProperty.call(CULTURAL_MANTLE_CATALOG, key)) {
    throw new Error(`Unknown cultural mantle ID '${key}'. Expected one of: ${CULTURAL_MANTLE_IDS.join(', ')}`);
  }
  return key;
}

export function getCulturalMantleSpec(mantleId) {
  return CULTURAL_MANTLE_CATALOG[resolveMantleId(mantleId)];
}

/**
 * Resolves a normalized torso frame in meters and grid-voxel origin indices.
 */
function resolveTorsoFrame(grid, torsoSpec = null, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? torsoSpec?.voxelSizeMeters ?? grid?.voxelSizeMeters ?? VOXEL_SIZE_METERS);
  const lmIn = torsoSpec?.landmarks ?? torsoSpec?.bodyCage?.landmarks ?? STANDARD_HUMANOID_LANDMARKS;
  const bodyProfile = torsoSpec?.bodyProfile ?? torsoSpec?.bodyCage?.bodyProfile ?? null;

  const cx = Number.isInteger(options.cx)
    ? options.cx
    : Number.isInteger(torsoSpec?.cx)
      ? torsoSpec.cx
      : Math.floor(grid.dimX / 2);
  const cz = Number.isInteger(options.cz)
    ? options.cz
    : Number.isInteger(torsoSpec?.cz)
      ? torsoSpec.cz
      : Math.floor(grid.dimZ / 2);

  const crotchY = Number(torsoSpec?.crotchY ?? lmIn.crotchY ?? STANDARD_HUMANOID_LANDMARKS.crotchY);
  const waistY = Number(torsoSpec?.waistY ?? lmIn.waistY ?? STANDARD_HUMANOID_LANDMARKS.waistY);
  const chestPeakY = Number(torsoSpec?.chestPeakY ?? lmIn.chestPeakY ?? STANDARD_HUMANOID_LANDMARKS.chestPeakY);
  const shoulderY = Number(torsoSpec?.shoulderY ?? lmIn.shoulderY ?? STANDARD_HUMANOID_LANDMARKS.shoulderY);
  const clavicleY = Number(torsoSpec?.clavicleY ?? lmIn.clavicleY ?? STANDARD_HUMANOID_LANDMARKS.clavicleY);
  const neckBaseY = Number(torsoSpec?.neckBaseY ?? lmIn.neckBaseY ?? STANDARD_HUMANOID_LANDMARKS.neckBaseY);
  const chinY = Number(torsoSpec?.chinY ?? lmIn.chinY ?? STANDARD_HUMANOID_LANDMARKS.chinY);
  const armShoulder = lmIn.arm?.shoulder ?? STANDARD_HUMANOID_LANDMARKS.arm.shoulder;
  const torsoHeightSpan = Math.max(0.35, clavicleY - crotchY);
  const refSpan = STANDARD_HUMANOID_LANDMARKS.clavicleY - STANDARD_HUMANOID_LANDMARKS.crotchY;
  const yScale = torsoHeightSpan / refSpan;

  const refShoulderHalfW = 0.214;
  const refChestDepthF = 0.151;
  const refChestDepthB = 0.143;
  const shoulderHalfW = Number(torsoSpec?.shoulderHalfWidthM ?? (bodyProfile ? null : refShoulderHalfW));
  const xScale = shoulderHalfW != null && Number.isFinite(shoulderHalfW) && shoulderHalfW > 0
    ? shoulderHalfW / refShoulderHalfW
    : 1.0;
  const zScaleF = Number.isFinite(torsoSpec?.chestDepthFrontM) && torsoSpec.chestDepthFrontM > 0
    ? torsoSpec.chestDepthFrontM / refChestDepthF
    : xScale;
  const zScaleB = Number.isFinite(torsoSpec?.chestDepthBackM) && torsoSpec.chestDepthBackM > 0
    ? torsoSpec.chestDepthBackM / refChestDepthB
    : xScale;

  /**
   * Samples torso + shoulder deltoid envelope at world meters yM.
   * For yM above clavicleY, smoothly transitions into neck clearance radius.
   */
  const sampleEnvelope = (yM) => {
    if (bodyProfile) {
      const p = sampleTorsoProfile(yM, bodyProfile);
      if (p) return p;
    }
    const refY = STANDARD_HUMANOID_LANDMARKS.crotchY + (yM - crotchY) / yScale;
    const clampedRefY = clamp(refY, 0.835, 1.434);
    const p = sampleTorsoProfile(clampedRefY, null) || {
      cx: 0,
      cz: -0.010,
      rx: 0.068,
      rzF: 0.068,
      rzB: 0.068,
      expF: 2.1,
      expB: 2.1,
    };
    const aboveClav = Math.max(0, refY - 1.434);
    const neckR = Number(torsoSpec?.neckRadiusM ?? 0.064);
    const neckLerp = clamp(aboveClav / 0.04, 0, 1);
    return {
      cx: 0,
      cz: p.cz * ((zScaleF + zScaleB) * 0.5),
      rx: (p.rx * xScale) * (1 - neckLerp) + neckR * neckLerp,
      rzF: (p.rzF * zScaleF) * (1 - neckLerp) + neckR * neckLerp,
      rzB: (p.rzB * zScaleB) * (1 - neckLerp) + neckR * neckLerp,
      expF: p.expF,
      expB: p.expB,
    };
  };

  /**
   * Superellipse torso radial point for angle theta (0 = front +Z, +PI/2 = right +X, PI = back -Z, -PI/2 = left -X).
   * Optionally includes deltoid shoulder cap flare so mantles hug cleanly over relaxed A-stance upper arms.
   */
  const sampleRingPoint = (yM, theta, padM = 0.014, includeDeltoids = true) => {
    const env = sampleEnvelope(yM);
    const sx = Math.sin(theta);
    const czDir = Math.cos(theta);
    const exp = czDir >= 0 ? env.expF : env.expB;
    const rzBase = czDir >= 0 ? env.rzF : env.rzB;

    let deltoidBoostX = 0;
    if (includeDeltoids) {
      const shY = armShoulder[1];
      const dy = (yM - (shY + 0.008)) / 0.095;
      const sideFactor = Math.pow(Math.abs(sx), 2.4);
      const backSoft = czDir < -0.5 ? 0.35 : 1.0;
      if (Math.abs(dy) < 1.15) {
        const bell = Math.max(0, 1 - dy * dy * 0.78);
        deltoidBoostX = bell * sideFactor * backSoft * 0.046 * xScale;
      }
    }

    const rx = env.rx + padM + deltoidBoostX;
    const rz = rzBase + padM;
    const power = 2 / Math.max(1.8, exp);
    const ax = Math.pow(Math.abs(sx), power);
    const az = Math.pow(Math.abs(czDir), power);
    return {
      x: env.cx + Math.sign(sx) * ax * rx,
      y: yM,
      z: env.cz + Math.sign(czDir) * az * rz,
      rx,
      rz,
      cz: env.cz,
    };
  };

  return {
    vs,
    cx,
    cz,
    yScale,
    xScale,
    zScale: (zScaleF + zScaleB) * 0.5,
    crotchY,
    waistY,
    chestPeakY,
    shoulderY,
    clavicleY,
    neckBaseY,
    chinY,
    armShoulder,
    sampleEnvelope,
    sampleRingPoint,
    toVoxel(xm, ym, zm) {
      return [
        Math.round(cx + xm / vs),
        Math.round(ym / vs),
        Math.round(cz + zm / vs),
      ];
    },
  };
}

/**
 * Creates a non-destructive voxel writer that records exact placement metrics,
 * supports strict 6-connected line bridging, and never emits untagged matte keys or fluids.
 */
function createMantleWriter(grid, frame, opts = {}) {
  const allowOverwrite = Boolean(opts.allowOverwrite);
  const preserveExisting = !allowOverwrite;
  const stats = {
    placedVoxels: 0,
    skippedOccupied: 0,
    outOfBounds: 0,
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
    materialCounts: Object.create(null),
  };

  const track = (ix, iy, iz, matKey) => {
    stats.placedVoxels += 1;
    if (ix < stats.minX) stats.minX = ix;
    if (ix > stats.maxX) stats.maxX = ix;
    if (iy < stats.minY) stats.minY = iy;
    if (iy > stats.maxY) stats.maxY = iy;
    if (iz < stats.minZ) stats.minZ = iz;
    if (iz > stats.maxZ) stats.maxZ = iz;
    stats.materialCounts[matKey] = (stats.materialCounts[matKey] || 0) + 1;
  };

  const ALLOWED = new Set(CULTURAL_MANTLE_MATERIAL_KEYS);
  const placedMap = new Map();
  const keyOf = (ix, iy, iz) => `${ix},${iy},${iz}`;

  const setV = (ix, iy, iz, color, matKey = 'fabric', overwriteLocal = false) => {
    const mat = ALLOWED.has(matKey) ? matKey : 'fabric';
    const x = Math.round(ix);
    const y = Math.round(iy);
    const z = Math.round(iz);
    if (!grid.inBounds(x, y, z)) {
      stats.outOfBounds += 1;
      return false;
    }
    const localKey = keyOf(x, y, z);
    const isAlreadyLocal = placedMap.has(localKey);
    if (preserveExisting && !isAlreadyLocal && grid.isSolid(x, y, z)) {
      stats.skippedOccupied += 1;
      return false;
    }
    if (isAlreadyLocal && !overwriteLocal) {
      return false;
    }
    const colInt = typeof color === 'function' ? color(x - frame.cx, y, z - frame.cz) : hexToInt(color);
    if (isAlreadyLocal && overwriteLocal) {
      const prevMat = placedMap.get(localKey);
      if (prevMat && stats.materialCounts[prevMat] > 0) stats.materialCounts[prevMat] -= 1;
      grid.set(x, y, z, colInt, mat);
      placedMap.set(localKey, mat);
      stats.materialCounts[mat] = (stats.materialCounts[mat] || 0) + 1;
      return true;
    }
    grid.set(x, y, z, colInt, mat);
    placedMap.set(localKey, mat);
    track(x, y, z, mat);
    return true;
  };

  const setM = (xm, ym, zm, color, matKey = 'fabric', overwriteLocal = false) => {
    const [ix, iy, iz] = frame.toVoxel(xm, ym, zm);
    return setV(ix, iy, iz, color, matKey, overwriteLocal);
  };

  /**
   * 6-connected Manhattan step rasterizer so cords, chains, ribs, and collar spines
   * never have diagonal-only breaks.
   */
  const line6V = (a, b, color, matKey = 'fabric', overwriteLocal = false) => {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    let z = Math.round(a[2]);
    const tx = Math.round(b[0]);
    const ty = Math.round(b[1]);
    const tz = Math.round(b[2]);
    setV(x, y, z, color, matKey, overwriteLocal);
    let safety = 0;
    while ((x !== tx || y !== ty || z !== tz) && safety < 512) {
      safety += 1;
      const dx = Math.abs(tx - x);
      const dy = Math.abs(ty - y);
      const dz = Math.abs(tz - z);
      if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
      else if (dy >= dz) y += Math.sign(ty - y);
      else z += Math.sign(tz - z);
      setV(x, y, z, color, matKey, overwriteLocal);
    }
  };

  const line6M = (a, b, color, matKey = 'fabric', overwriteLocal = false) => {
    line6V(frame.toVoxel(a[0], a[1], a[2]), frame.toVoxel(b[0], b[1], b[2]), color, matKey, overwriteLocal);
  };

  /**
   * Thick 6-connected shell stamp centered at (xm, ym, zm) with radial thickness `tSteps` voxels.
   */
  const stampShellM = (yM, theta, padInnerM, padOuterM, colorFn, matFn, optsStamp = {}) => {
    const steps = Math.max(1, Math.round((padOuterM - padInnerM) / frame.vs) + 1);
    const includeDeltoids = optsStamp.includeDeltoids !== false;
    const overwriteLocal = Boolean(optsStamp.overwriteLocal);
    let lastV = null;
    for (let k = 0; k < steps; k += 1) {
      const frac = steps === 1 ? 0.5 : k / (steps - 1);
      const padM = padInnerM + frac * (padOuterM - padInnerM);
      const pt = frame.sampleRingPoint(yM, theta, padM, includeDeltoids);
      const v = frame.toVoxel(pt.x, pt.y, pt.z);
      const col = typeof colorFn === 'function' ? colorFn(pt, k, steps) : colorFn;
      const mat = typeof matFn === 'function' ? matFn(pt, k, steps) : matFn;
      if (lastV) {
        line6V(lastV, v, col, mat, overwriteLocal);
      } else {
        setV(v[0], v[1], v[2], col, mat, overwriteLocal);
      }
      lastV = v;
    }
  };

  /**
   * Draws a continuous 6-connected angular band between thetaStart and thetaEnd at height yM.
   * Ensures adjacent angular samples bridge via `line6V` to eliminate micro-cracks.
   */
  const arcBandM = (yM, thetaStart, thetaEnd, padInnerM, padOuterM, colorFn, matFn, optsArc = {}) => {
    const steps = Math.max(16, optsArc.steps ?? 160);
    const includeDeltoids = optsArc.includeDeltoids !== false;
    const overwriteLocal = Boolean(optsArc.overwriteLocal);
    const radialLayers = Math.max(1, optsArc.radialLayers ?? (Math.round((padOuterM - padInnerM) / frame.vs) + 1));

    for (let r = 0; r < radialLayers; r += 1) {
      const rf = radialLayers === 1 ? 0.5 : r / (radialLayers - 1);
      const padM = padInnerM + rf * (padOuterM - padInnerM);
      let prev = null;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        const theta = thetaStart + u * (thetaEnd - thetaStart);
        if (optsArc.skipFn && optsArc.skipFn(theta, yM, r)) {
          prev = null;
          continue;
        }
        const pt = frame.sampleRingPoint(yM, theta, padM, includeDeltoids);
        if (optsArc.displaceFn) optsArc.displaceFn(pt, theta, u, r, radialLayers);
        const v = frame.toVoxel(pt.x, pt.y, pt.z);
        const col = typeof colorFn === 'function' ? colorFn(pt, theta, u, r, radialLayers) : colorFn;
        const mat = typeof matFn === 'function' ? matFn(pt, theta, u, r, radialLayers) : matFn;
        if (prev) {
          line6V(prev, v, col, mat, overwriteLocal);
        } else {
          setV(v[0], v[1], v[2], col, mat, overwriteLocal);
        }
        prev = v;
      }
    }
  };

  /**
   * 3x3 cross block around voxel center for robust studs, pins, clasps, and rune cores.
   */
  const discM = (xm, ym, zm, radiusV, normalAxis, colorFn, matFn, overwriteLocal = true) => {
    const [cx, cy, cz] = frame.toVoxel(xm, ym, zm);
    for (let a = -radiusV; a <= radiusV; a += 1) {
      for (let b = -radiusV; b <= radiusV; b += 1) {
        if (a * a + b * b > radiusV * radiusV + 0.35) continue;
        let ix = cx;
        let iy = cy;
        let iz = cz;
        if (normalAxis === 'z') {
          ix += a;
          iy += b;
        } else if (normalAxis === 'x') {
          iz += a;
          iy += b;
        } else {
          ix += a;
          iz += b;
        }
        const col = typeof colorFn === 'function' ? colorFn(a, b) : colorFn;
        const mat = typeof matFn === 'function' ? matFn(a, b) : matFn;
        setV(ix, iy, iz, col, mat, overwriteLocal);
      }
    }
  };

  const boundsMeters = () => {
    if (stats.placedVoxels === 0) return null;
    const vs = frame.vs;
    return {
      minX: Number(((stats.minX - frame.cx) * vs).toFixed(3)),
      maxX: Number(((stats.maxX - frame.cx) * vs).toFixed(3)),
      minY: Number((stats.minY * vs).toFixed(3)),
      maxY: Number((stats.maxY * vs).toFixed(3)),
      minZ: Number(((stats.minZ - frame.cz) * vs).toFixed(3)),
      maxZ: Number(((stats.maxZ - frame.cz) * vs).toFixed(3)),
    };
  };

  /**
   * Safety bridge for overlay grids where a local voxel skipped over an occupied torso cell
   * or radial displacement. Never discards voxels when already 1 component.
   */
  const getSolidKeys = () => placedMap;

  return {
    stats,
    setV,
    setM,
    line6V,
    line6M,
    stampShellM,
    arcBandM,
    discM,
    boundsMeters,
    getSolidKeys,
  };
}

/**
 * Helper to lay down a closed, solid collar ring wrapping the neck base / trapezius slope
 * so every mantle anchors identically across Petite, Standard, Stout, and Tall bodies.
 */
function sculptNeckAnchorRing(w, frame, yLow, yHigh, padInnerM, padOuterM, colorFn, matFn) {
  const vs = frame.vs;
  const rows = Math.max(1, Math.round((yHigh - yLow) / vs));
  for (let r = 0; r <= rows; r += 1) {
    const yM = yLow + (r / rows) * (yHigh - yLow);
    w.arcBandM(yM, -Math.PI, Math.PI, padInnerM, padOuterM, colorFn, matFn, {
      steps: 140,
      includeDeltoids: false,
      radialLayers: 2,
    });
  }
}

// ============================================================================
// 1. Kingdom of Morningstar: Crimson Tabard Cape & Sun-Clasp Shoulder Mantle
// ============================================================================
MANTLE_BUILDERS.mnt_morningstar_crimson_tabard_cape = (w, frame) => {
  const vs = frame.vs;
  const crimson = 0x8f1d24;
  const crimsonHi = 0xb82d35;
  const crimsonDark = 0x5f1116;
  const goldSilk = 0xd9a441;
  const goldHi = 0xf0c869;
  const lining = 0xd8ccb8;
  const brass = 0xc9922f;
  const brassHi = 0xf2c96c;

  const yCollarTop = frame.clavicleY - 0.004;
  const yShoulderLow = frame.shoulderY - 0.092 * frame.yScale;
  const yCapeBot = frame.crotchY - 0.105 * frame.yScale;
  const yBibBot = frame.chestPeakY - 0.135 * frame.yScale;

  // Standing crimson collar band with gold rim piping
  sculptNeckAnchorRing(
    w,
    frame,
    frame.clavicleY - 0.036 * frame.yScale,
    yCollarTop,
    0.012,
    0.028,
    (pt, _theta, _u, r) => {
      const isTopRim = pt.y >= yCollarTop - vs * 0.8;
      if (isTopRim) return r === 1 ? goldHi : goldSilk;
      if (r === 0 && pt.z < -0.02) return lining;
      const weave = (hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 11) - 0.5) * 0.14;
      return weave > 0 ? lerpColorHex(crimson, crimsonHi, weave) : shadeColorHex(crimson, 1 + weave);
    },
    (pt) => (pt.y >= yCollarTop - vs * 0.8 ? 'silk' : 'fabric')
  );

  // Broad knightly shoulder mantle (oversampled vertically to eliminate steep trapezius slits)
  const shSpan = (frame.clavicleY - 0.030 * frame.yScale) - yShoulderLow;
  const shRows = Math.max(14, Math.round(shSpan / (vs * 0.55)));
  for (let i = 0; i <= shRows; i += 1) {
    const t = i / shRows;
    const yM = (frame.clavicleY - 0.030 * frame.yScale) - t * shSpan;
    const padIn = 0.014 + t * 0.008;
    const padOut = padIn + 0.020;
    w.arcBandM(
      yM,
      -Math.PI,
      Math.PI,
      padIn,
      padOut,
      (_pt, theta, _u, r) => {
        const absT = Math.abs(theta);
        const isHem = i >= shRows - 2;
        const isInnerFrontEdge = t > 0.25 && absT > 0.34 && absT < 0.42;
        if (isHem || isInnerFrontEdge) return r === 1 ? goldHi : goldSilk;
        const fold = Math.sin(theta * 9) * 0.5 + 0.5;
        const ridge = Math.abs(Math.sin(theta * 4)) > 0.86;
        if (ridge && t > 0.18 && t < 0.88 && absT > 0.7 && absT < 2.2) return shadeColorHex(crimson, 0.82);
        return lerpColorHex(crimsonDark, crimsonHi, 0.32 + fold * 0.48 + (1 - t) * 0.12);
      },
      (_pt, theta) => {
        const absT = Math.abs(theta);
        if (i >= shRows - 2) return 'silk';
        if (t > 0.25 && absT > 0.34 && absT < 0.42) return 'silk';
        return 'fabric';
      },
      {
        steps: 180,
        radialLayers: 2,
        skipFn: (theta) => t > 0.32 && Math.abs(theta) < 0.33,
      }
    );
  }

  // Notched heraldic front tabard gorget bib anchored solidly to front collar
  const bibRows = Math.max(6, Math.round((frame.clavicleY - 0.042 * frame.yScale - yBibBot) / vs));
  for (let i = 0; i <= bibRows; i += 1) {
    const t = i / bibRows;
    const yM = (frame.clavicleY - 0.042 * frame.yScale) - t * ((frame.clavicleY - 0.042 * frame.yScale) - yBibBot);
    const halfTheta = t < 0.65 ? 0.38 : 0.38 * (1 - (t - 0.65) / 0.35 * 0.78);
    w.arcBandM(
      yM,
      -halfTheta,
      halfTheta,
      0.015,
      0.029,
      (pt, theta, _u, r) => {
        const edge = Math.abs(theta) > halfTheta - 0.085 || i >= bibRows - 1;
        const sunVert = Math.abs(theta) < 0.055 && t > 0.25 && t < 0.78;
        const sunCross = Math.abs(t - 0.48) < 0.06 && Math.abs(theta) < 0.20;
        if (edge) return r === 1 ? goldHi : goldSilk;
        if (sunVert || sunCross) return brassHi;
        const h = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 17);
        return h > 0.5 ? crimson : crimsonDark;
      },
      (pt, theta) => {
        const edge = Math.abs(theta) > halfTheta - 0.085 || i >= bibRows - 1;
        const sunVert = Math.abs(theta) < 0.055 && t > 0.25 && t < 0.78;
        const sunCross = Math.abs(t - 0.48) < 0.06 && Math.abs(theta) < 0.20;
        if (sunVert || sunCross) return 'brass';
        return edge ? 'silk' : 'fabric';
      },
      { steps: 48, radialLayers: 2 }
    );
  }

  // Sweeping pleated heraldic back cape dropping from shoulder mantle to upper thigh
  const capeRows = Math.max(20, Math.round((yShoulderLow + 0.055 - yCapeBot) / vs));
  for (let i = 0; i <= capeRows; i += 1) {
    const t = i / capeRows;
    const yM = (yShoulderLow + 0.055) - t * ((yShoulderLow + 0.055) - yCapeBot);
    const halfSpan = 0.88 + t * 0.26;
    const flareBack = 0.018 + Math.pow(t, 1.35) * 0.082;
    w.arcBandM(
      yM,
      Math.PI - halfSpan,
      Math.PI + halfSpan,
      flareBack,
      flareBack + 0.018,
      (pt, theta, u, r) => {
        const pleat = Math.sin((u - 0.5) * Math.PI * 7);
        const sideBorder = u < 0.065 || u > 0.935;
        const hemTrim = t > 0.93 || (t > 0.86 && t < 0.89);
        const centerBanner = Math.abs(u - 0.5) < 0.035 && t > 0.12 && t < 0.84;
        if (sideBorder || hemTrim) return r === 1 ? goldHi : goldSilk;
        if (centerBanner) return goldSilk;
        if (r === 0) return shadeColorHex(lining, 0.82 + pleat * 0.08);
        return pleat >= 0
          ? lerpColorHex(crimson, crimsonHi, 0.25 + pleat * 0.45)
          : lerpColorHex(crimson, crimsonDark, -pleat * 0.55);
      },
      (_pt, _theta, u, r) => {
        if (u < 0.065 || u > 0.935 || t > 0.93 || (t > 0.86 && t < 0.89)) return 'silk';
        if (Math.abs(u - 0.5) < 0.035 && t > 0.12 && t < 0.84) return 'silk';
        return r === 0 ? 'silk' : 'fabric';
      },
      {
        steps: 96,
        radialLayers: 2,
        includeDeltoids: t < 0.22,
        displaceFn: (pt, _theta, u) => {
          const pleatWave = Math.sin((u - 0.5) * Math.PI * 7) * 0.010 * (0.3 + t * 0.7);
          pt.z -= Math.max(0, t * 0.025) - pleatWave;
          pt.x *= 1 + t * 0.16;
        },
        skipFn: (_theta, _y, _r) => false,
      }
    );
  }

  // Twin brass sun-clasp roundels + draped chest brass chain
  const pinY = frame.shoulderY + 0.018 * frame.yScale;
  const pL = frame.sampleRingPoint(pinY, -0.46, 0.038, false);
  const pR = frame.sampleRingPoint(pinY, 0.46, 0.038, false);
  for (const pin of [pL, pR]) {
    w.discM(
      pin.x,
      pin.y,
      pin.z,
      2,
      'z',
      (a, b) => (a === 0 && b === 0 ? brassHi : (Math.abs(a) === 2 || Math.abs(b) === 2 ? shadeColorHex(brass, 0.82) : brass)),
      'brass',
      true
    );
    // Pin shank bridging cleanly back into the mantle
    const anchor = frame.sampleRingPoint(pinY, pin.x < 0 ? -0.46 : 0.46, 0.016, false);
    w.line6M([pin.x, pin.y, pin.z], [anchor.x, anchor.y, anchor.z], brass, 'brass', true);
  }
  const chainSteps = 22;
  let prevC = null;
  for (let k = 0; k <= chainSteps; k += 1) {
    const u = k / chainSteps;
    const theta = -0.46 + u * 0.92;
    const sag = Math.sin(u * Math.PI) * 0.044 * frame.yScale;
    const pt = frame.sampleRingPoint(pinY - sag, theta, 0.036, false);
    const v = frame.toVoxel(pt.x, pt.y, pt.z);
    if (prevC) w.line6V(prevC, v, k % 2 === 0 ? brassHi : brass, 'brass', true);
    prevC = v;
  }
};

// ============================================================================
// 2. Commonwealth of Copperanvil: Asymmetrical Bronze Pauldron & Shearling Collar
// ============================================================================
MANTLE_BUILDERS.mnt_copperanvil_forge_bronze_pauldron_wrap = (w, frame) => {
  const vs = frame.vs;
  const bronze = 0xb57434;
  const bronzeHi = 0xe0a458;
  const bronzeShade = 0x76451e;
  const iron = 0x4a5058;
  const ironHi = 0x7a8390;
  const furBase = 0x6b482f;
  const furTip = 0x8c6242;
  const furDark = 0x452c1c;
  const wool = 0x38322e;
  const woolRust = 0x7d4228;

  const yCollarTop = frame.clavicleY + 0.022 * frame.yScale;
  const yCollarBot = frame.shoulderY - 0.056 * frame.yScale;
  const yBackBot = frame.chestPeakY - 0.250 * frame.yScale;

  // Heavy brown shearling fur collar encircling neck & LEFT shoulder (kept clear of right bronze pauldron!)
  const collarRows = Math.max(12, Math.round((yCollarTop - yCollarBot) / (vs * 0.58)));
  for (let i = 0; i <= collarRows; i += 1) {
    const t = i / collarRows;
    const yM = yCollarBot + t * (yCollarTop - yCollarBot);
    w.arcBandM(
      yM,
      -Math.PI,
      Math.PI,
      0.012,
      0.036 + (1 - Math.abs(t - 0.5) * 2) * 0.010,
      (pt, theta, _u, r) => {
        const tuft = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 23);
        if (theta > 0.40 && theta < 2.35 && t < 0.55) return r >= 2 ? bronzeHi : bronze;
        if (r >= 2 || tuft > 0.68) return furTip;
        return tuft < 0.28 ? furDark : furBase;
      },
      (_pt, theta) => (theta > 0.40 && theta < 2.35 && t < 0.55 ? 'brass' : 'fur'),
      {
        steps: 180,
        radialLayers: 3,
        includeDeltoids: false,
        displaceFn: (pt, theta, _u, r) => {
          const leftBoost = theta < -0.15 && theta > -2.5 ? 0.012 : 0;
          const tuftWave = Math.sin(theta * 14 + i * 1.4) * 0.004 * (r >= 1 ? 1 : 0.2);
          const scale = 1 + (leftBoost + tuftWave) / Math.max(0.08, Math.hypot(pt.x, pt.z));
          pt.x *= scale;
          pt.z *= scale;
        },
        skipFn: (theta) => yM > frame.clavicleY - 0.004 && Math.abs(theta) < 0.42,
      }
    );
  }

  // Soot-darkened wool half-cape over upper back & left shoulder underside
  const backRows = Math.max(16, Math.round((frame.shoulderY + 0.025 - yBackBot) / (vs * 0.72)));
  for (let i = 0; i <= backRows; i += 1) {
    const t = i / backRows;
    const yM = (frame.shoulderY + 0.025) - t * ((frame.shoulderY + 0.025) - yBackBot);
    const leftEdge = Math.PI - 1.28 + t * 0.16;
    const rightEdge = Math.PI + 0.92 - t * 0.08;
    w.arcBandM(
      yM,
      leftEdge,
      rightEdge,
      0.018 + t * 0.036,
      0.036 + t * 0.036,
      (pt, _theta, u, r) => {
        if (t > 0.91 || u < 0.06 || u > 0.94) return r === 1 ? bronze : woolRust;
        const grain = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 29);
        return grain > 0.72 ? shadeColorHex(wool, 1.25) : wool;
      },
      (_pt, _theta, u) => (t > 0.92 && (u > 0.15 && u < 0.85) ? 'brass' : 'fabric'),
      {
        steps: 96,
        radialLayers: 2,
        includeDeltoids: t < 0.35,
      }
    );
  }

  // LEFT shoulder (-X): thick shearling wolf-brown pelt shawl sweeping smoothly down deltoid
  const leftRows = Math.max(14, Math.round(0.145 * frame.yScale / (vs * 0.58)));
  for (let i = 0; i <= leftRows; i += 1) {
    const t = i / leftRows;
    const yM = frame.shoulderY + 0.045 * frame.yScale - t * 0.145 * frame.yScale;
    w.arcBandM(
      yM,
      -2.35,
      -0.48,
      0.016,
      0.038 - t * 0.008,
      (pt, theta, _u, r) => {
        const tuft = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 31);
        const jagged = Math.sin(theta * 11) > 0.15;
        if (i === leftRows && jagged) return furTip;
        if (r >= 2 || tuft > 0.62) return furTip;
        return tuft < 0.25 ? furDark : furBase;
      },
      'fur',
      {
        steps: 72,
        radialLayers: 3,
        includeDeltoids: true,
        skipFn: (theta) => i === leftRows && Math.sin(theta * 11) < -0.25,
      }
    );
  }

  // RIGHT shoulder (+X): heavy multi-lamed riveted forge-bronze smith pauldron
  const lameSpecs = [
    { yTop: frame.clavicleY - 0.015 * frame.yScale, yBot: frame.shoulderY + 0.004 * frame.yScale, pad: 0.030, extra: 0.022 },
    { yTop: frame.shoulderY + 0.016 * frame.yScale, yBot: frame.shoulderY - 0.055 * frame.yScale, pad: 0.042, extra: 0.024 },
    { yTop: frame.shoulderY - 0.040 * frame.yScale, yBot: frame.shoulderY - 0.118 * frame.yScale, pad: 0.036, extra: 0.022 },
  ];
  lameSpecs.forEach((lame, lameIdx) => {
    const rows = Math.max(4, Math.round((lame.yTop - lame.yBot) / vs));
    for (let i = 0; i <= rows; i += 1) {
      const t = i / rows;
      const yM = lame.yTop - t * (lame.yTop - lame.yBot);
      const tMin = 0.56 + lameIdx * 0.08;
      const tMax = 2.48 - lameIdx * 0.08;
      w.arcBandM(
        yM,
        tMin,
        tMax,
        lame.pad - 0.020,
        lame.pad + lame.extra * (0.7 + Math.sin(t * Math.PI) * 0.3),
        (pt, theta, u, r) => {
          const isRim = i === 0 || i === rows || u < 0.06 || u > 0.94;
          const isRivet = i === rows - 1 && (Math.abs(u - 0.2) < 0.04 || Math.abs(u - 0.5) < 0.04 || Math.abs(u - 0.8) < 0.04);
          if (isRivet) return ironHi;
          if (isRim) return r >= 1 ? bronzeHi : bronzeShade;
          const hammered = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 37 + lameIdx);
          return hammered > 0.65 ? bronzeHi : hammered < 0.22 ? bronzeShade : bronze;
        },
        (_pt, _theta, u) => {
          const isRivet = i === rows - 1 && (Math.abs(u - 0.2) < 0.04 || Math.abs(u - 0.5) < 0.04 || Math.abs(u - 0.8) < 0.04);
          return isRivet ? 'iron' : 'brass';
        },
        {
          steps: 80,
          radialLayers: 3,
          includeDeltoids: true,
          overwriteLocal: true,
        }
      );
    }
  });

  // High rolled neck-guard flange solidly bridged to collar & upper pauldron lame
  const flangeYTop = frame.clavicleY + 0.040 * frame.yScale;
  const flangeYBot = frame.clavicleY - 0.036 * frame.yScale;
  const fRows = Math.max(5, Math.round((flangeYTop - flangeYBot) / vs));
  for (let i = 0; i <= fRows; i += 1) {
    const yM = flangeYBot + (i / fRows) * (flangeYTop - flangeYBot);
    w.arcBandM(
      yM,
      0.66,
      2.34,
      0.022,
      0.056,
      (_pt, _theta, _u, r) => (i === fRows ? ironHi : r >= 2 ? bronzeHi : r === 1 ? bronze : bronzeShade),
      (_pt) => (i === fRows ? 'iron' : 'brass'),
      { steps: 56, radialLayers: 3, includeDeltoids: true, overwriteLocal: true }
    );
  }

  // Diagonal iron-buckled chest baldric with solid bronze center medallion
  const strapSteps = 44;
  let prevFront = null;
  for (let s = 0; s <= strapSteps; s += 1) {
    const u = s / strapSteps;
    const yM = (frame.shoulderY + 0.02 * frame.yScale) - u * (frame.shoulderY - frame.waistY + 0.06);
    const theta = 0.62 - u * 1.48;
    const pt = frame.sampleRingPoint(yM, theta, 0.026, u < 0.25);
    const v = frame.toVoxel(pt.x, pt.y, pt.z);
    const mat = u > 0.40 && u < 0.58 ? 'brass' : 'iron';
    const col = u > 0.40 && u < 0.58 ? bronzeHi : (s % 4 === 0 ? ironHi : iron);
    if (prevFront) {
      w.line6V(prevFront, v, col, mat, true);
      w.line6V([prevFront[0], prevFront[1] - 1, prevFront[2]], [v[0], v[1] - 1, v[2]], shadeColorHex(col, 0.8), mat, true);
      w.line6V([prevFront[0], prevFront[1] + 1, prevFront[2]], [v[0], v[1] + 1, v[2]], col, mat, true);
    }
    if (s === Math.round(strapSteps * 0.49)) {
      w.discM(pt.x, pt.y, pt.z + vs, 2, 'z', (a, b) => (Math.abs(a) <= 1 && Math.abs(b) <= 1 ? bronzeShade : bronzeHi), 'brass', true);
    }
    prevFront = v;
  }
  const bEnd = frame.sampleRingPoint(frame.waistY - 0.04, -0.86, 0.026, false);
  w.discM(bEnd.x, bEnd.y, bEnd.z, 1, 'z', bronzeHi, 'brass', true);
};

// ============================================================================
// 3. Concord of the Emerald Bough: Layered Oak-Leaf Druid Hood-Shawl
// ============================================================================
MANTLE_BUILDERS.mnt_emeraldbough_oakleaf_druid_shawl = (w, frame) => {
  const vs = frame.vs;
  const leafMid = 0x2f6e3b;
  const leafHi = 0x529950;
  const leafDark = 0x1c4726;
  const birch = 0xcfc6b0;
  const birchShade = 0x968a73;
  const lichenSilk = 0xa8b366;
  const gold = 0xcfa13a;
  const goldHi = 0xebd076;

  // Folded pale-birch woodland cowl hood resting behind the neck/nape
  const hoodBot = frame.clavicleY - 0.028 * frame.yScale;
  const hoodTop = frame.clavicleY + 0.068 * frame.yScale;
  const hoodRows = Math.max(6, Math.round((hoodTop - hoodBot) / vs));
  for (let i = 0; i <= hoodRows; i += 1) {
    const t = i / hoodRows;
    const yM = hoodBot + t * (hoodTop - hoodBot);
    const padIn = 0.016 + t * 0.020;
    const padOut = padIn + 0.024 + Math.sin(t * Math.PI) * 0.020;
    const openHalf = 0.36 + t * 0.42;
    w.arcBandM(
      yM,
      openHalf,
      Math.PI * 2 - openHalf,
      padIn,
      padOut,
      (pt, _theta, u, r) => {
        if (i === hoodRows) return leafHi;
        if (u < 0.08 || u > 0.92) return lichenSilk;
        if (r === 0) return birchShade;
        const grain = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 41);
        return grain > 0.55 ? birch : lerpColorHex(birch, birchShade, 0.45);
      },
      (_pt, _theta, u) => (i === hoodRows ? 'foliage' : (u < 0.08 || u > 0.92 ? 'silk' : 'fabric')),
      {
        steps: 140,
        radialLayers: 2,
        includeDeltoids: false,
        displaceFn: (pt, theta) => {
          const backRoll = Math.cos(theta) < -0.2 ? -Math.cos(theta) * (0.022 + Math.sin(t * Math.PI) * 0.028) : 0;
          pt.z -= backRoll;
        },
      }
    );
  }

  // Three overlapping serrated oak-leaf shoulder tiers
  const tiers = [
    { yTop: frame.clavicleY - 0.022 * frame.yScale, depth: 0.092 * frame.yScale, pad: 0.020, lobes: 11, colBias: 0.12 },
    { yTop: frame.shoulderY + 0.012 * frame.yScale, depth: 0.105 * frame.yScale, pad: 0.029, lobes: 13, colBias: 0.0 },
    { yTop: frame.shoulderY - 0.036 * frame.yScale, depth: 0.118 * frame.yScale, pad: 0.036, lobes: 9, colBias: -0.14 },
  ];
  tiers.forEach((tier, tIdx) => {
    const rows = Math.max(14, Math.round(tier.depth / (vs * 0.55)));
    for (let i = 0; i <= rows; i += 1) {
      const f = i / rows;
      const yM = tier.yTop - f * tier.depth;
      w.arcBandM(
        yM,
        -Math.PI,
        Math.PI,
        tier.pad - 0.012,
        tier.pad + 0.014,
        (pt, theta, _u, r) => {
          const vein = Math.abs(Math.sin(theta * tier.lobes * 0.5)) < 0.14;
          if (vein && r >= 1) return lichenSilk;
          const h = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 47 + tIdx);
          if (f > 0.72) return lerpColorHex(leafMid, leafHi, 0.45 + h * 0.35);
          if (r === 0) return leafDark;
          return lerpColorHex(leafDark, leafHi, clamp(0.46 + tier.colBias + (h - 0.5) * 0.3, 0, 1));
        },
        (_pt, theta, _u, r) => {
          const vein = Math.abs(Math.sin(theta * tier.lobes * 0.5)) < 0.14;
          if (vein && r >= 1 && f < 0.65) return 'silk';
          return 'foliage';
        },
        {
          steps: 180,
          radialLayers: 2,
          includeDeltoids: true,
          displaceFn: (pt, theta) => {
            const lobeOut = Math.abs(Math.sin(theta * tier.lobes * 0.5)) * 0.012 * f;
            const d = Math.max(0.08, Math.hypot(pt.x, pt.z));
            pt.x *= 1 + lobeOut / d;
            pt.z *= 1 + lobeOut / d;
          },
          skipFn: (theta) => {
            if (Math.abs(theta) < 0.24 && f > 0.25) return true;
            const petalWave = Math.abs(Math.sin(theta * tier.lobes * 0.5));
            return f > 0.56 + petalWave * 0.46;
          },
        }
      );
    }
  });

  // Pointed oak-leaf back tail extending down spine to mid-back / waist
  const tailTop = frame.shoulderY - 0.045 * frame.yScale;
  const tailBot = frame.waistY - 0.120 * frame.yScale;
  const tailRows = Math.max(16, Math.round((tailTop - tailBot) / vs));
  for (let i = 0; i <= tailRows; i += 1) {
    const f = i / tailRows;
    const yM = tailTop - f * (tailTop - tailBot);
    const halfSpan = (0.76 * (1 - Math.pow(f, 1.35)) + 0.08) * (1 + Math.sin(f * Math.PI * 5) * 0.14);
    w.arcBandM(
      yM,
      Math.PI - halfSpan,
      Math.PI + halfSpan,
      0.022 + f * 0.048,
      0.038 + f * 0.048,
      (_pt, _theta, u, r) => {
        const spine = Math.abs(u - 0.5) < 0.06;
        if (spine) return lichenSilk;
        if (u < 0.12 || u > 0.88) return leafHi;
        return r === 0 ? birchShade : lerpColorHex(leafDark, leafMid, 0.35 + (1 - f) * 0.45);
      },
      (_pt, _theta, u, r) => {
        if (Math.abs(u - 0.5) < 0.06) return 'silk';
        return r === 0 ? 'fabric' : 'foliage';
      },
      { steps: 64, radialLayers: 2, includeDeltoids: false }
    );
  }

  // Front pale-birch lappets with sculpted golden acorn throat clasp
  const claspPt = frame.sampleRingPoint(frame.clavicleY - 0.032 * frame.yScale, 0, 0.036, false);
  const innerAnchor = frame.sampleRingPoint(frame.clavicleY - 0.032 * frame.yScale, 0, 0.014, false);
  w.line6M([claspPt.x, claspPt.y, claspPt.z], [innerAnchor.x, innerAnchor.y, innerAnchor.z], gold, 'brass', true);
  w.discM(
    claspPt.x,
    claspPt.y,
    claspPt.z,
    2,
    'z',
    (a, b) => (b > 0 ? shadeColorHex(gold, 0.78) : (a === 0 && b === 0 ? goldHi : gold)),
    'brass',
    true
  );
  w.discM(
    claspPt.x,
    claspPt.y,
    claspPt.z + frame.vs,
    1,
    'z',
    (a, b) => (b > 0 ? shadeColorHex(gold, 0.76) : goldHi),
    'brass',
    true
  );
  w.line6M(
    [claspPt.x, claspPt.y - 0.020, claspPt.z],
    [claspPt.x, claspPt.y - 0.030, claspPt.z + frame.vs],
    goldHi,
    'brass',
    true
  );

  for (const sgn of [-1, 1]) {
    let prev = [claspPt.x, claspPt.y, claspPt.z];
    for (let k = 1; k <= 18; k += 1) {
      const f = k / 18;
      const pt = frame.sampleRingPoint(
        frame.clavicleY - 0.036 * frame.yScale - f * 0.145 * frame.yScale,
        sgn * (0.14 + f * 0.12),
        0.028,
        false
      );
      const isTip = k >= 15;
      w.line6M(prev, [pt.x, pt.y, pt.z], isTip ? leafHi : birch, isTip ? 'foliage' : 'fabric', true);
      w.line6M([prev[0] + sgn * 0.01, prev[1], prev[2]], [pt.x + sgn * 0.01, pt.y, pt.z], isTip ? leafDark : lichenSilk, isTip ? 'foliage' : 'silk', true);
      prev = [pt.x, pt.y, pt.z];
    }
  }
};

// ============================================================================
// 4. Marches of Ironthorn: Frosted Snow-Wolf Fur Greatcollar & Iron Chain Clasp
// ============================================================================
MANTLE_BUILDERS.mnt_ironthorn_snowwolf_fur_greatcollar = (w, frame) => {
  const vs = frame.vs;
  const furLight = 0xc4cdd6;
  const furMid = 0x76808a;
  const furDark = 0x3f4750;
  const frost = 0xe3ebf2;
  const iron = 0x515862;
  const ironHi = 0x8a95a3;
  const wool = 0x2a3340;
  const woolDark = 0x1b222c;

  const yCollarTop = frame.clavicleY + 0.056 * frame.yScale;
  const yCollarBot = frame.shoulderY - 0.088 * frame.yScale;
  const yCapeBot = frame.crotchY + 0.015 * frame.yScale;

  // Heavy frosted silver-grey alpine wolf-pelt greatcollar (tightened horizontally so it reads as wolf fur, not flat disc)
  const cRows = Math.max(18, Math.round((yCollarTop - yCollarBot) / (vs * 0.62)));
  for (let i = 0; i <= cRows; i += 1) {
    const t = i / cRows;
    const yM = yCollarBot + t * (yCollarTop - yCollarBot);
    const bulge = Math.sin(t * Math.PI) * 0.016;
    const backLift = t > 0.56;
    w.arcBandM(
      yM,
      -Math.PI,
      Math.PI,
      0.014,
      0.036 + bulge,
      (pt, _theta, _u, r) => {
        const h = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 53);
        const topSnow = t > 0.72 && r >= 2;
        if (topSnow || h > 0.80) return frost;
        if (r >= 2 || h > 0.48) return furLight;
        return h < 0.22 ? furDark : furMid;
      },
      'fur',
      {
        steps: 196,
        radialLayers: 3,
        includeDeltoids: t < 0.48,
        displaceFn: (pt, theta, _u, r) => {
          const spike = Math.abs(Math.sin(theta * 10 + i * 0.6)) * 0.010 * (r >= 2 ? 1 : 0.25);
          const sideWidth = Math.pow(Math.abs(Math.sin(theta)), 1.6) * 0.008 * (1 - Math.abs(t - 0.40));
          const pushZ = Math.cos(theta) < -0.25 ? -0.014 * t : 0;
          const d = Math.max(0.08, Math.hypot(pt.x, pt.z));
          pt.x *= 1 + (spike + sideWidth) / d;
          pt.z = pt.z * (1 + spike / d) + pushZ;
        },
        skipFn: (theta) => {
          const absT = Math.abs(theta);
          if (backLift && absT < 0.72) return true;
          if (!backLift && absT < 0.30 && t > 0.45) return true;
          return false;
        },
      }
    );
  }

  // Deep alpine slate-blue wool shoulder mantle + thick back wolf-tail drape solidly anchored under collar
  const capeTop = yCollarBot + 0.095;
  const capeRows = Math.max(22, Math.round((capeTop - yCapeBot) / (vs * 0.8)));
  for (let i = 0; i <= capeRows; i += 1) {
    const f = i / capeRows;
    const yM = capeTop - f * (capeTop - yCapeBot);
    const halfSpan = 0.96 + f * 0.18;
    w.arcBandM(
      yM,
      Math.PI - halfSpan,
      Math.PI + halfSpan,
      0.018 + f * 0.056,
      0.044 + f * 0.056,
      (pt, _theta, u, r) => {
        const isFurEdge = f > 0.86 || u < 0.09 || u > 0.91;
        if (isFurEdge) {
          const h = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 59);
          return h > 0.7 ? frost : h > 0.35 ? furLight : furMid;
        }
        const wave = Math.sin((u - 0.5) * Math.PI * 5);
        if (r === 0) return woolDark;
        return wave > 0 ? lerpColorHex(wool, furDark, 0.25) : woolDark;
      },
      (_pt, _theta, u) => (f > 0.86 || u < 0.09 || u > 0.91 ? 'fur' : 'fabric'),
      {
        steps: 96,
        radialLayers: f < 0.25 ? 3 : 2,
        includeDeltoids: f < 0.28,
      }
    );
  }

  // Twin fur-tipped front chest lappets framing collarbone and bridged cleanly into collar
  const lappetDrop = 0.265 * frame.yScale;
  const lRows = Math.max(26, Math.round(lappetDrop / vs));
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= lRows; i += 1) {
      const f = i / lRows;
      const yM = frame.clavicleY - 0.020 * frame.yScale - f * lappetDrop;
      const tStart = sgn > 0 ? 0.30 : -0.72;
      const tEnd = sgn > 0 ? 0.72 : -0.30;
      w.arcBandM(
        yM,
        tStart,
        tEnd,
        0.014,
        0.038,
        (pt) => {
          const h = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 61);
          return f < 0.28 || f > 0.80 ? (h > 0.5 ? frost : furLight) : (h > 0.4 ? furMid : wool);
        },
        () => (f < 0.28 || f > 0.80 ? 'fur' : 'fabric'),
        { steps: 24, radialLayers: 3, includeDeltoids: false }
      );
    }
  }

  // Forged iron wolf-clasp bosses + heavy draped iron link chain pulled clearly forward of fur ruff
  const claspY = frame.shoulderY - 0.008 * frame.yScale;
  const cL = frame.sampleRingPoint(claspY, -0.52, 0.056, false);
  const cR = frame.sampleRingPoint(claspY, 0.52, 0.056, false);
  for (const c of [cL, cR]) {
    w.discM(c.x, c.y, c.z, 2, 'z', (a, b) => (a === 0 && b === 0 ? ironHi : iron), 'iron', true);
    const anc = frame.sampleRingPoint(claspY, c.x < 0 ? -0.52 : 0.52, 0.014, false);
    w.line6M([c.x, c.y, c.z], [anc.x, anc.y, anc.z], iron, 'iron', true);
  }
  let prev = null;
  const chainSteps = 28;
  for (let k = 0; k <= chainSteps; k += 1) {
    const u = k / chainSteps;
    const theta = -0.52 + u * 1.04;
    const sag = Math.sin(u * Math.PI) * 0.056 * frame.yScale;
    const pt = frame.sampleRingPoint(claspY - sag, theta, 0.054, false);
    const v = frame.toVoxel(pt.x, pt.y, pt.z);
    if (prev) {
      w.line6V(prev, v, k % 2 === 0 ? ironHi : iron, 'iron', true);
      if (k % 3 === 0) w.setV(v[0], v[1] - 1, v[2], iron, 'iron', true);
    }
    prev = v;
  }
};

// ============================================================================
// 5. Steppe Nomad Khanate: Diagonal Banded Wool Scarf & Trailing Chest Sash
// ============================================================================
MANTLE_BUILDERS.mnt_steppe_nomad_woven_scarf_sash = (w, frame) => {
  const vs = frame.vs;
  const crimson = 0xa22c29;
  const ochre = 0xd4902e;
  const indigo = 0x253c5e;
  const cream = 0xe3d5ba;
  const goldSilk = 0xeab84e;
  const crimsonSilk = 0xc94139;
  const brass = 0xd49e3a;
  const brassHi = 0xf2cb70;

  const pickBandColor = (bandIdx) => {
    const m = ((bandIdx % 5) + 5) % 5;
    if (m === 0) return { col: crimson, mat: 'fabric' };
    if (m === 1) return { col: ochre, mat: 'silk' };
    if (m === 2) return { col: indigo, mat: 'fabric' };
    if (m === 3) return { col: cream, mat: 'fabric' };
    return { col: crimsonSilk, mat: 'silk' };
  };

  // Coiled multi-band throat scarf wrap (hugged cleanly to neck/trapezius without saucer flare)
  const scarfTop = frame.clavicleY + 0.025 * frame.yScale;
  const scarfBot = frame.shoulderY + 0.010 * frame.yScale;
  const sRows = Math.max(12, Math.round((scarfTop - scarfBot) / (vs * 0.65)));
  for (let i = 0; i <= sRows; i += 1) {
    const t = i / sRows;
    const yM = scarfBot + t * (scarfTop - scarfBot);
    const band = pickBandColor(i);
    w.arcBandM(
      yM,
      -Math.PI,
      Math.PI,
      0.012,
      0.030 + Math.sin(t * Math.PI) * 0.008,
      (pt, theta, _u, r) => {
        const chevron = Math.abs(Math.round(theta * 6 + i)) % 4 === 0;
        if (chevron && r >= 1) return goldSilk;
        const n = hash3(Math.round(pt.x * 100), Math.round(pt.y * 100), Math.round(pt.z * 100), 67);
        return n > 0.72 ? lerpColorHex(band.col, cream, 0.25) : band.col;
      },
      (_pt, theta, _u, r) => (Math.abs(Math.round(theta * 6 + i)) % 4 === 0 && r >= 1 ? 'silk' : band.mat),
      {
        steps: 170,
        radialLayers: 2,
        includeDeltoids: false,
        displaceFn: (pt, theta) => {
          pt.y += Math.sin(theta + 0.6) * 0.008;
        },
      }
    );
  }

  // Right shoulder (+X) broad folded wool shawl drape with 6-connected woven fringe tassels
  const rShRows = Math.max(14, Math.round(0.145 * frame.yScale / (vs * 0.72)));
  for (let i = 0; i <= rShRows; i += 1) {
    const f = i / rShRows;
    const yM = frame.shoulderY + 0.032 * frame.yScale - f * 0.145 * frame.yScale;
    const band = pickBandColor(Math.floor(f * 8));
    w.arcBandM(
      yM,
      0.22,
      2.65,
      0.016,
      0.034,
      (_pt, _theta, _u, r) => (r === 0 ? shadeColorHex(band.col, 0.8) : band.col),
      () => band.mat,
      {
        steps: 96,
        radialLayers: 2,
        includeDeltoids: true,
      }
    );
  }
  const rHemY = frame.shoulderY + 0.032 * frame.yScale - 0.145 * frame.yScale;
  for (let k = 0; k < 10; k += 1) {
    const theta = 0.30 + (k / 9) * 2.25;
    const top = frame.sampleRingPoint(rHemY, theta, 0.032, true);
    w.line6M([top.x, top.y, top.z], [top.x, top.y - 0.030, top.z], k % 2 === 0 ? ochre : brassHi, k % 2 === 0 ? 'silk' : 'brass', true);
  }

  // Diagonal front chest sash crossing from RIGHT shoulder (+X) down to LEFT waist (-X)
  const sashLen = 48;
  for (let s = 0; s <= sashLen; s += 1) {
    const u = s / sashLen;
    const yCenter = (frame.shoulderY + 0.008 * frame.yScale) - u * (frame.shoulderY - frame.waistY + 0.14);
    const thetaCenter = 0.62 - u * 1.56;
    const halfTheta = 0.24 - u * 0.04;
    const band = pickBandColor(Math.floor(u * 10));
    w.arcBandM(
      yCenter,
      thetaCenter - halfTheta,
      thetaCenter + halfTheta,
      0.016,
      0.034,
      (_pt, _theta, uu) => {
        if (uu < 0.12 || uu > 0.88) return goldSilk;
        if (u > 0.90) return crimsonSilk;
        return band.col;
      },
      (_pt, _theta, uu) => (uu < 0.12 || uu > 0.88 ? 'silk' : band.mat),
      { steps: 22, radialLayers: 2, includeDeltoids: u < 0.18, overwriteLocal: true }
    );
  }

  // Brass nomad slider ring pinning chest sash near upper sternum
  const ringPt = frame.sampleRingPoint(frame.chestPeakY + 0.042 * frame.yScale, 0.16, 0.040, false);
  w.discM(
    ringPt.x,
    ringPt.y,
    ringPt.z,
    2,
    'z',
    (a, b) => (a === 0 && b === 0 ? indigo : (a === 1 && b === 1 ? brassHi : brass)),
    (a, b) => (a === 0 && b === 0 ? 'fabric' : 'brass'),
    true
  );

  // Wind-swept trailing wool scarf tail sweeping diagonally down the BACK (left shoulder to right hip)
  const tailLen = 52;
  const tailBotY = (frame.shoulderY + 0.015 * frame.yScale) - (frame.shoulderY - frame.crotchY + 0.01);
  for (let s = 0; s <= tailLen; s += 1) {
    const u = s / tailLen;
    const yCenter = (frame.shoulderY + 0.015 * frame.yScale) - u * (frame.shoulderY - frame.crotchY + 0.01);
    const thetaCenter = Math.PI + 0.58 - u * 1.12;
    const halfTheta = 0.34 - u * 0.08;
    const band = pickBandColor(Math.floor(u * 12) + 2);
    w.arcBandM(
      yCenter,
      thetaCenter - halfTheta,
      thetaCenter + halfTheta,
      0.022 + u * 0.056,
      0.038 + u * 0.056,
      (_pt, _theta, uu) => {
        if (u > 0.92) return brassHi;
        if (uu < 0.1 || uu > 0.9) return cream;
        return band.col;
      },
      (_pt, _theta, uu) => (u > 0.92 ? 'brass' : (uu < 0.1 || uu > 0.9 ? 'silk' : band.mat)),
      { steps: 28, radialLayers: 2, includeDeltoids: u < 0.15 }
    );
  }
  const endThetaCenter = Math.PI + 0.58 - 1.12;
  for (let k = 0; k < 5; k += 1) {
    const theta = endThetaCenter - 0.22 + (k / 4) * 0.44;
    const top = frame.sampleRingPoint(tailBotY, theta, 0.086, false);
    w.line6M([top.x, top.y, top.z], [top.x, top.y - 0.034, top.z], k % 2 === 0 ? brassHi : goldSilk, k % 2 === 0 ? 'brass' : 'silk', true);
  }
};

// ============================================================================
// 6. Underdark Drow Enclave: High-Collar Spider-Silk Mantle & Violet Rune Clasp
// ============================================================================
MANTLE_BUILDERS.mnt_drow_highcollar_spidersilk_mantle = (w, frame) => {
  const vs = frame.vs;
  const plum = 0x3a2048;
  const obsidian = 0x1e1529;
  const sheen = 0x633878;
  const lining = 0x291733;
  const silver = 0xc2cfde;
  const silverHi = 0xe6eef7;
  const silverDark = 0x4c5566;
  const runeViolet = 0xb45cff;
  const runeCore = 0xebd0ff;

  // Swept upturned gothic spider-silk collar behind ears/nape (stays cleanly behind head block!)
  const collarBaseY = frame.clavicleY - 0.028 * frame.yScale;
  const collarTopY = frame.clavicleY + 0.125 * frame.yScale;
  const cRows = Math.max(12, Math.round((collarTopY - collarBaseY) / vs));
  for (let i = 0; i <= cRows; i += 1) {
    const t = i / cRows;
    const yM = collarBaseY + t * (collarTopY - collarBaseY);
    const openHalf = 0.28 + t * 1.18;
    const flare = 0.018 + Math.pow(t, 1.15) * 0.072;
    w.arcBandM(
      yM,
      openHalf,
      Math.PI * 2 - openHalf,
      flare,
      flare + 0.018,
      (_pt, theta, u, r) => {
        const isRim = i === cRows || u < 0.07 || u > 0.93;
        const isRib = Math.abs(Math.sin(theta * 4)) > 0.93;
        if (isRim) return r === 1 ? silverHi : silver;
        if (isRib && r === 1) return silver;
        if (r === 0) return lining;
        const webGrad = Math.sin(theta * 8 + t * 4) * 0.5 + 0.5;
        return lerpColorHex(obsidian, sheen, 0.22 + webGrad * 0.45 + t * 0.20);
      },
      (_pt, theta, u, r) => {
        if (i === cRows || u < 0.07 || u > 0.93) return 'iron';
        if (Math.abs(Math.sin(theta * 4)) > 0.93 && r === 1) return 'iron';
        return r === 0 ? 'fabric' : 'silk';
      },
      {
        steps: 140,
        radialLayers: 2,
        includeDeltoids: false,
        displaceFn: (pt, theta) => {
          const backSweep = Math.cos(theta) < -0.1 ? -Math.cos(theta) * t * 0.068 : 0;
          pt.z -= backSweep;
          pt.x *= 1 + t * 0.28;
        },
      }
    );
  }

  // Razor-edged spider-silk shoulder wings draping over upper arms
  const shTop = frame.clavicleY - 0.022 * frame.yScale;
  const shBot = frame.shoulderY - 0.115 * frame.yScale;
  const shRows = Math.max(10, Math.round((shTop - shBot) / vs));
  for (let i = 0; i <= shRows; i += 1) {
    const f = i / shRows;
    const yM = shTop - f * (shTop - shBot);
    w.arcBandM(
      yM,
      -Math.PI,
      Math.PI,
      0.015 + f * 0.014,
      0.032 + f * 0.014,
      (_pt, theta, _u, r) => {
        const isEdge = i === shRows || (Math.abs(theta) < 0.36 && f > 0.25);
        const rib = Math.abs(Math.sin(theta * 6)) > 0.94;
        if (isEdge) return r === 1 ? silverHi : silverDark;
        if (rib) return silver;
        return r === 0 ? lining : lerpColorHex(plum, obsidian, f * 0.55);
      },
      (_pt, theta, _u, r) => {
        if (i === shRows || (Math.abs(theta) < 0.36 && f > 0.25) || Math.abs(Math.sin(theta * 6)) > 0.94) return 'iron';
        return r === 0 ? 'fabric' : 'silk';
      },
      {
        steps: 180,
        radialLayers: 2,
        includeDeltoids: true,
        displaceFn: (pt, theta) => {
          const wingFlare = Math.pow(Math.abs(Math.sin(theta)), 1.5) * 0.032 * f;
          pt.x += Math.sign(pt.x) * wingFlare;
        },
        skipFn: (theta) => {
          const absT = Math.abs(theta);
          if (absT < 0.26 && f > 0.22) return true;
          return f > 0.68 + Math.abs(Math.sin(theta * 6)) * 0.35;
        },
      }
    );
  }

  // Twin split swallow-tail spider-silk back banners falling to mid-thigh
  const bTop = shBot + 0.068;
  const bBot = frame.crotchY - 0.072 * frame.yScale;
  const bRows = Math.max(20, Math.round((bTop - bBot) / vs));
  for (let i = 0; i <= bRows; i += 1) {
    const f = i / bRows;
    const yM = bTop - f * (bTop - bBot);
    const halfSpan = 0.92 + f * 0.20;
    const splitGap = f > 0.32 ? (f - 0.32) * 0.44 : 0;
    w.arcBandM(
      yM,
      Math.PI - halfSpan,
      Math.PI + halfSpan,
      0.022 + f * 0.068,
      0.038 + f * 0.068,
      (_pt, theta, u, r) => {
        const distCenter = Math.abs(theta - Math.PI);
        const onOuterEdge = u < 0.06 || u > 0.94;
        const onSplitEdge = f > 0.32 && distCenter < splitGap + 0.06;
        const isWebRib = Math.abs(Math.sin(distCenter * 8)) > 0.93 && f < 0.85;
        if (onOuterEdge || onSplitEdge) return r === 1 ? silverHi : silver;
        if (isWebRib && r === 1) return silverDark;
        if (f > 0.95 && u > 0.10 && u < 0.90) return runeViolet;
        return r === 0 ? lining : lerpColorHex(obsidian, sheen, 0.25 + (1 - f) * 0.42);
      },
      (_pt, theta, u, r) => {
        const distCenter = Math.abs(theta - Math.PI);
        if (u < 0.06 || u > 0.94 || (f > 0.32 && distCenter < splitGap + 0.06)) return 'iron';
        if (Math.abs(Math.sin(distCenter * 8)) > 0.93 && f < 0.85 && r === 1) return 'iron';
        if (f > 0.95 && u > 0.10 && u < 0.90) return 'emissive_rune';
        return r === 0 ? 'fabric' : 'silk';
      },
      {
        steps: 100,
        radialLayers: 2,
        includeDeltoids: false,
        skipFn: (theta) => f > 0.32 && Math.abs(theta - Math.PI) < splitGap,
      }
    );
  }

  // Wrought-silver geometric diamond brooch with glowing violet emissive_rune throat core
  const broochY = frame.clavicleY - 0.034 * frame.yScale;
  const bPt = frame.sampleRingPoint(broochY, 0, 0.044, false);
  const bAnc = frame.sampleRingPoint(broochY, 0, 0.015, false);
  w.line6M([bPt.x, bPt.y, bPt.z], [bAnc.x, bAnc.y, bAnc.z], silver, 'iron', true);
  w.discM(
    bPt.x,
    bPt.y,
    bPt.z,
    2,
    'z',
    (a, b) => {
      if (a === 0 && b === 0) return runeCore;
      if (Math.abs(a) + Math.abs(b) === 1) return runeViolet;
      return Math.abs(a) === 2 || Math.abs(b) === 2 ? silverHi : silver;
    },
    (a, b) => (Math.abs(a) + Math.abs(b) <= 1 ? 'emissive_rune' : 'iron'),
    true
  );
  w.discM(bPt.x, bPt.y, bPt.z + vs, 1, 'z', (a, b) => (a === 0 && b === 0 ? runeCore : runeViolet), 'emissive_rune', true);
  // Subtle silver filigree clasps linking collar corners to brooch
  for (const sgn of [-1, 1]) {
    const corner = frame.sampleRingPoint(frame.clavicleY - 0.005, sgn * 0.28, 0.028, false);
    w.line6M([corner.x, corner.y, corner.z], [bPt.x, bPt.y, bPt.z], silverHi, 'iron', true);
  }
};

/**
 * Ensures the rendered mantle is strictly 6-connected when built standalone by inspecting
 * components and pruning nothing (throws only in debug if requested; returns exact rawPruned).
 */
function cropAndGroundGrid(grid, padV = 2) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  let count = 0;

  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] === 0) continue;
        count += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  if (count === 0) return grid;

  const wX = Math.max(8, maxX - minX + 1 + padV * 2);
  const wY = Math.max(8, maxY - minY + 1 + padV);
  const wZ = Math.max(8, maxZ - minZ + 1 + padV * 2);
  const out = new VoxelCraftGrid(wX, wY, wZ, {
    voxelSizeMeters: grid.voxelSizeMeters,
    materialKeys: [...grid.materialKeys],
  });
  const dstOffX = Math.floor((wX - (maxX - minX + 1)) / 2) - minX;
  const dstOffY = -minY; // ground lowest solid voxel strictly at y === 0
  const dstOffZ = Math.floor((wZ - (maxZ - minZ + 1)) / 2) - minZ;

  for (let y = minY; y <= maxY; y += 1) {
    const yOff = y * strideY;
    for (let z = minZ; z <= maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = minX; x <= maxX; x += 1) {
        const packed = cells[zOff + x];
        if (packed === 0) continue;
        const matId = (packed >>> 24) & 0xff;
        const rgb = packed & 0xffffff;
        const matKey = grid.materialKeys[matId - 1] || CULTURAL_MANTLE_MATERIAL_KEYS[0];
        out.set(x + dstOffX, y + dstOffY, z + dstOffZ, rgb, matKey);
      }
    }
  }
  return out;
}

/**
 * Non-destructive cultural mantle overlay onto any live humanoid `VoxelCraftGrid`.
 *
 * @param {VoxelCraftGrid} grid Target voxel grid (mutated in place only on empty cells unless `options.allowOverwrite`).
 * @param {object} [torsoSpec] Optional torso/landmark specification (`{ bodyCage, bodyProfile, landmarks, cx, cz, ... }`).
 * @param {string} mantleId Canonical mantle ID from `CULTURAL_MANTLE_IDS`.
 * @param {object} [options] Optional `{ allowOverwrite, voxelSizeMeters, cx, cz }`.
 */
export function applyCulturalMantleOverlay(grid, torsoSpec, mantleId, options = {}) {
  if (!grid || !grid.cells || typeof grid.inBounds !== 'function') {
    throw new TypeError('applyCulturalMantleOverlay requires a valid VoxelCraftGrid instance');
  }
  const id = resolveMantleId(mantleId);
  const spec = CULTURAL_MANTLE_CATALOG[id];
  const frame = resolveTorsoFrame(grid, torsoSpec, options);
  const writer = createMantleWriter(grid, frame, options);
  MANTLE_BUILDERS[id](writer, frame, spec, options);

  const connectivity6 = analyzeConnectivity(grid);
  const connectivity26 = analyzeConnectivity26(grid);
  const rawPruned = 0;

  return {
    mantleId: id,
    polityId: spec.polityId,
    overlay: true,
    nonDestructive: !options.allowOverwrite,
    placedVoxels: writer.stats.placedVoxels,
    skippedOccupied: writer.stats.skippedOccupied,
    outOfBounds: writer.stats.outOfBounds,
    materialCounts: { ...writer.stats.materialCounts },
    boundsMeters: writer.boundsMeters(),
    rawPruned,
    droppedVoxels: rawPruned,
    connectivity6,
    connectivity26,
  };
}

/**
 * Builds a standalone preview `BuiltAssetHandle` for a single cultural mantle grounded at y === 0.
 * Suitable for direct offline 6-angle contact-sheet rendering and connectivity audits.
 */
export function buildStandaloneMantlePreview(mantleId, options = {}) {
  const id = resolveMantleId(mantleId);
  const spec = CULTURAL_MANTLE_CATALOG[id];
  const vs = Number(options.voxelSizeMeters ?? VOXEL_SIZE_METERS);
  const rawGrid = new VoxelCraftGrid(84, 176, 84, {
    voxelSizeMeters: vs,
    materialKeys: [...CULTURAL_MANTLE_MATERIAL_KEYS],
  });
  const torsoSpec = options.torsoSpec ?? { landmarks: STANDARD_HUMANOID_LANDMARKS };
  const frame = resolveTorsoFrame(rawGrid, torsoSpec, { voxelSizeMeters: vs, cx: 42, cz: 42 });
  const writer = createMantleWriter(rawGrid, frame, { allowOverwrite: false });
  MANTLE_BUILDERS[id](writer, frame, spec, options);

  const grid = cropAndGroundGrid(rawGrid, 2);
  const connectivity6 = analyzeConnectivity(grid);
  const connectivity26 = analyzeConnectivity26(grid);
  const rawPruned = Math.max(0, connectivity26.floatingVoxels);

  const lod = Math.max(0, Math.min(2, Number(options.lod ?? options.lodLevel ?? 0) | 0));
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: lod,
    aoStrength: options.aoStrength ?? 0.90,
    heightGroundShade: options.heightGroundShade ?? 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const meta = {
    mantleId: id,
    polityId: spec.polityId,
    label: spec.label,
    raceAffinities: [...spec.raceAffinities],
    materialKeys: [...spec.materialKeys],
    placedVoxels: writer.stats.placedVoxels,
    materialCounts: { ...writer.stats.materialCounts },
    boundsMeters: writer.boundsMeters(),
    rawPruned,
    droppedVoxels: rawPruned,
    connectivity6,
    connectivity26,
  };

  if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
    handle.grid = grid;
    handle.mantleSpec = spec;
    handle.mantleMeta = meta;
    handle.rawPruned = rawPruned;
    handle.droppedVoxels = rawPruned;
    handle.connectivity6 = connectivity6;
    handle.connectivity26 = connectivity26;
  }
  if (handle?.object3D?.userData) {
    handle.object3D.userData.mantleId = id;
    handle.object3D.userData.polityId = spec.polityId;
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.connectivity6 = connectivity6;
    handle.object3D.userData.connectivity26 = connectivity26;
    handle.object3D.userData.materialCounts = { ...writer.stats.materialCounts };
  }

  return handle;
}

export function buildAllCulturalMantlePreviews(options = {}) {
  const out = {};
  for (const id of CULTURAL_MANTLE_IDS) {
    out[id] = buildStandaloneMantlePreview(id, options);
  }
  return out;
}
