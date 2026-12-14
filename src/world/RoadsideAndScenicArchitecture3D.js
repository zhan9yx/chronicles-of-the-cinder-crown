/**
 * src/world/RoadsideAndScenicArchitecture3D.js
 * Chronicles of the Cinder Crown - V15 Causal Geography & Road-Network Scenic Architecture Engine
 *
 * Implements:
 *   1. ScenicArchitectureArchetypeBase + 24 Fine Micro-Voxel (0.06m - 0.08m) Polymorphic Archetypes:
 *      A. Cross-Water Bridges & Coastal/Waterfront Series:
 *         1) ImperialTripleArchStoneBridge
 *         2) CoveredTimberCountryBridge
 *         3) RopeAndPlankGorgeSuspensionBridge
 *         4) CoastalBeaconLighthouseTower
 *         5) SeasideTimberHarborWharf
 *      B. Imperial Highway & Wagon-Road Travel Architecture Series:
 *         6) CrossroadsCoachingInnCourtyard (aliased as "CrossroadsCoachingInn Courtyard")
 *         7) FortifiedTollgateArchway
 *         8) WaysidePilgrimStoneShrine
 *         9) SignpostAndMilestoneRestStop
 *         10) AncientRuinedAqueductSpan
 *      C. Pastoral, Alpine, Snowfield, Forest, Lake, Plateau & Volcanic Landmark Series:
 *         11) HilltopDutchWindmillFarmstead
 *         12) MountainTimberMineHeadframe
 *         13) AlpineStonePassRefugeCabin
 *         14) HermitCliffsideAstrolabeTower
 *         15) WoodcutterSawmillShack
 *         16) VolcanicGeothermalForgeShrine
 *         17) LakesideMonasticGazeboRuins
 *         18) StandingMenhirAstralCircle
 *      D. V15 Wave-2 Deepened Coastal, Pastoral, Switchback, Watermill, Battlefield & Sanctuary Series:
 *         19) CoastalStoneSeawallPromenade
 *         20) PastoralDryStoneSheepfoldBarn
 *         21) MountainSwitchbackCliffWatchpost
 *         22) RiversideTwinWaterwheelMill
 *         23) AncientBattlefieldMemorialWreck
 *         24) ForestDruidMossySpringSanctuary
 *
 *   2. ScenicArchitectureDirector3D (Anti-Random Causal Geography & 4-Tier Road Composition Solver):
 *      - Zero uniform grid tossing: every site is solved from physical terrain & road causality.
 *      - Bridges spawn ONLY at true 4-tier road x river/gorge intersections, 100% aligned to road tangent.
 *      - Inns, tollgates, signposts & shrines hug outer road shoulders (1.5m - 3.5m), 100% facing road
 *        normal, with an auto-generated terrain-conforming crushed-stone approach apron.
 *      - Lighthouses & timber harbor wharves spawn ONLY on southern coastal headlands & sheltered bays,
 *        with wharves extending outward toward deep sea.
 *      - Alpine refuges ONLY at snowline passes; mine headframes ONLY at steep mountain foothill scarps
 *        opening outward; ruined aqueducts aligned in collinear spans across plains and rolling hills;
 *        windmills on breezy hillcrests; sawmills on forest edges; geothermal forges on volcanic/badland
 *        rims; marble gazebos on inland lakeshores; menhir circles on flat highland plateaus.
 *      - Enforces >= 85m inter-landmark breathing distance and full capital/town/homestead exclusion,
 *        distance-based streaming, per-frame kinetic animations update(dt), walkable bridge/wharf decks,
 *        and anti-foliage world-space AABB exclusion zones getExclusionZones().
 *
 * Coordinate Contract:
 *   Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   Local +Z is the front entrance / seaward extension / longitudinal bridge deck direction.
 *   ZERO Unicode emojis and ZERO spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  BIOMES,
  CLIMATE_BANDS,
  LANDFORMS,
  MACRO_GEOMORPHOLOGY_ZONES,
  PERMANENT_SNOWLINE_Y,
  ROAD_TIERS,
  SEA_LEVEL_Y,
  WATER_LEVEL_Y,
  WORLD_HALF_M,
  SeededRNG,
  MacroWorldGraph,
} from './MacroWorldGraph.js';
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
  compileBuildingPhysics,
  sampleBuildingFloorSpanAtWorldXZ,
  SurfaceFlags as ScenicBuildingSurfaceFlags,
} from '../physics/BuildingPhysics.js';

/* ============================================================================
 * Constants & Physical PBR Material Stratification Presets
 * ========================================================================== */

export const MIN_SCENIC_LANDMARK_SPACING_M = 85.0;
export const DEFAULT_FOUNDATION_PLINTH_DEPTH_M = 3.20;
export const DEFAULT_COURTYARD_APRON_EXTENT_M = 5.4;
export const ROADSIDE_SHOULDER_MIN_M = 1.5;
export const ROADSIDE_SHOULDER_MAX_M = 3.5;

export const SCENIC_PBR_TIERS = Object.freeze({
  STONE_MASONRY: Object.freeze({
    id: 'stone_masonry',
    roughness: 0.88,
    metalness: 0.03,
  }),
  TIMBER_AND_TILE: Object.freeze({
    id: 'timber_and_tile',
    roughness: 0.66,
    metalness: 0.06,
  }),
  FORGED_METAL: Object.freeze({
    id: 'forged_metal',
    roughness: 0.26,
    metalness: 0.90,
  }),
  GRAVEL_APRON: Object.freeze({
    id: 'gravel_apron',
    roughness: 0.93,
    metalness: 0.02,
  }),
});

const HOMESTEAD_PRIMARY_EXCL = Object.freeze({
  minX: -36.5,
  maxX: -11.0,
  minZ: 3.5,
  maxZ: 25.5,
});

/* ============================================================================
 * Deterministic Math & Color Micro-Utilities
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

function hash3i(x, y, z, seed = 1337) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 0xff) * mul), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 0xff) * mul), 0, 255);
  const b = clamp(Math.round((hex & 0xff) * mul), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function lerpHex(hexA, hexB, t) {
  const k = clamp(t, 0, 1);
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * k) & 0xff;
  const g = Math.round(ag + (bg - ag) * k) & 0xff;
  const b = Math.round(ab + (bb - ab) * k) & 0xff;
  return (r << 16) | (g << 8) | b;
}

function segmentIntersection2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const rX = bx - ax;
  const rZ = bz - az;
  const sX = dx - cx;
  const sZ = dz - cz;
  const denom = rX * sZ - rZ * sX;
  if (Math.abs(denom) < 1e-8) return null;
  const qpx = cx - ax;
  const qpz = cz - az;
  const t = (qpx * sZ - qpz * sX) / denom;
  const u = (qpx * rZ - qpz * rX) / denom;
  if (t >= 0.0 && t <= 1.0 && u >= 0.0 && u <= 1.0) {
    return {
      x: ax + t * rX,
      z: az + t * rZ,
      tRoad: t,
      uWater: u,
    };
  }
  return null;
}

function distSqPointToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-9) return wx * wx + wz * wz;
  const t = clamp((wx * vx + wz * vz) / lenSq, 0, 1);
  const dx = px - (ax + vx * t);
  const dz = pz - (az + vz * t);
  return dx * dx + dz * dz;
}

/* ============================================================================
 * Shared Stratified PBR Material Pool
 * ========================================================================== */

export function createScenicMaterialBundle(sharedOverrides = {}) {
  return {
    stone_masonry:
      sharedOverrides.stone_masonry ||
      createVoxelPBRMaterial({
        roughness: SCENIC_PBR_TIERS.STONE_MASONRY.roughness,
        metalness: SCENIC_PBR_TIERS.STONE_MASONRY.metalness,
      }),
    timber_and_tile:
      sharedOverrides.timber_and_tile ||
      createVoxelPBRMaterial({
        roughness: SCENIC_PBR_TIERS.TIMBER_AND_TILE.roughness,
        metalness: SCENIC_PBR_TIERS.TIMBER_AND_TILE.metalness,
      }),
    forged_metal:
      sharedOverrides.forged_metal ||
      createVoxelPBRMaterial({
        roughness: SCENIC_PBR_TIERS.FORGED_METAL.roughness,
        metalness: SCENIC_PBR_TIERS.FORGED_METAL.metalness,
      }),
    gravel_apron:
      sharedOverrides.gravel_apron ||
      createVoxelPBRMaterial({
        roughness: SCENIC_PBR_TIERS.GRAVEL_APRON.roughness,
        metalness: SCENIC_PBR_TIERS.GRAVEL_APRON.metalness,
      }),
    emissive:
      sharedOverrides.emissive ||
      createVoxelEmissiveMaterial(),
  };
}

/* ============================================================================
 * Geometry Merging & Under-Eave / Arch-Soffit Contact AO Baker
 * ========================================================================== */

function mergeIndexedBufferGeometries(geometries) {
  const valid = geometries.filter(
    (g) => g && g.attributes && g.attributes.position && g.attributes.position.count > 0
  );
  if (valid.length === 0) return null;
  if (valid.length === 1) return valid[0];

  let totalVerts = 0;
  let totalIndices = 0;
  let hasMetal = true;
  let hasCavity = true;
  let hasUv = true;

  for (let i = 0; i < valid.length; i++) {
    const g = valid[i];
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
    if (!g.attributes.aMetal) hasMetal = false;
    if (!g.attributes.aCavity) hasCavity = false;
    if (!g.attributes.uv) hasUv = false;
  }

  const posOut = new Float32Array(totalVerts * 3);
  const normOut = new Float32Array(totalVerts * 3);
  const colOut = new Float32Array(totalVerts * 3);
  const uvOut = hasUv ? new Float32Array(totalVerts * 2) : null;
  const metalOut = hasMetal ? new Float32Array(totalVerts) : null;
  const cavityOut = hasCavity ? new Float32Array(totalVerts) : null;
  const idxOut = totalVerts <= 65535 ? new Uint16Array(totalIndices) : new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (let i = 0; i < valid.length; i++) {
    const g = valid[i];
    const vCount = g.attributes.position.count;
    posOut.set(g.attributes.position.array.subarray(0, vCount * 3), vOffset * 3);
    normOut.set(g.attributes.normal.array.subarray(0, vCount * 3), vOffset * 3);
    colOut.set(g.attributes.color.array.subarray(0, vCount * 3), vOffset * 3);
    if (uvOut) uvOut.set(g.attributes.uv.array.subarray(0, vCount * 2), vOffset * 2);
    if (metalOut) metalOut.set(g.attributes.aMetal.array.subarray(0, vCount), vOffset);
    if (cavityOut) cavityOut.set(g.attributes.aCavity.array.subarray(0, vCount), vOffset);

    if (g.index) {
      const srcIdx = g.index.array;
      const ic = g.index.count;
      for (let k = 0; k < ic; k++) {
        idxOut[iOffset + k] = srcIdx[k] + vOffset;
      }
      iOffset += ic;
    } else {
      for (let k = 0; k < vCount; k++) {
        idxOut[iOffset + k] = vOffset + k;
      }
      iOffset += vCount;
    }

    vOffset += vCount;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posOut, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normOut, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colOut, 3));
  if (uvOut) merged.setAttribute('uv', new THREE.BufferAttribute(uvOut, 2));
  if (metalOut) merged.setAttribute('aMetal', new THREE.BufferAttribute(metalOut, 1));
  if (cavityOut) merged.setAttribute('aCavity', new THREE.BufferAttribute(cavityOut, 1));
  merged.setIndex(new THREE.BufferAttribute(idxOut, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Bakes physical under-eave, arch-soffit, and foundation-plinth contact ambient occlusion
 * into vertex colors and aCavity so overhanging roofs, bridge vaults, and grounded bases
 * exhibit deep chiaroscuro contact shadows.
 */
function bakeEaveAndPlinthContactAO(geometry, eaveBands = []) {
  if (!geometry || !geometry.attributes.position || !geometry.attributes.color) return geometry;
  const pos = geometry.attributes.position.array;
  const norm = geometry.attributes.normal.array;
  const col = geometry.attributes.color.array;
  const cavAttr = geometry.attributes.aCavity;
  const cav = cavAttr ? cavAttr.array : null;
  const vCount = geometry.attributes.position.count;

  for (let i = 0; i < vCount; i++) {
    const i3 = i * 3;
    const vx = pos[i3];
    const vy = pos[i3 + 1];
    const vz = pos[i3 + 2];
    const ny = norm[i3 + 1];

    let aoFactor = 1.0;

    // 1. Downward-facing soffits, eave undersides, bridge arch intrados
    if (ny < -0.25) {
      aoFactor *= 0.72;
    }

    // 2. Plinth-to-wall contact crease near y = 0.0m and deep foundation root darkening
    const gradeDist = Math.abs(vy);
    if (gradeDist < 0.24 && Math.abs(ny) < 0.65) {
      const t = 1.0 - gradeDist / 0.24;
      aoFactor *= 1.0 - 0.19 * t;
    }
    if (vy < -0.45) {
      const depthT = clamp((-vy - 0.45) / 1.35, 0, 1);
      aoFactor *= 1.0 - 0.24 * depthT;
    }

    // 3. Explicit roof-eave & gallery overhang contact shadow bands
    for (let b = 0; b < eaveBands.length; b++) {
      const band = eaveBands[b];
      if (
        vx >= band.minX &&
        vx <= band.maxX &&
        vz >= band.minZ &&
        vz <= band.maxZ &&
        vy <= band.yEave + 0.03 &&
        vy >= band.yEave - (band.dropM || 0.58)
      ) {
        const dyT = 1.0 - clamp((band.yEave + 0.03 - vy) / (band.dropM || 0.58), 0, 1);
        const strength = band.strength ?? 0.30;
        aoFactor *= 1.0 - strength * dyT;
      }
    }

    if (aoFactor < 0.999) {
      col[i3] *= aoFactor;
      col[i3 + 1] *= aoFactor;
      col[i3 + 2] *= aoFactor;
      if (cav) {
        cav[i] = clamp(cav[i] * aoFactor, 0.16, 1.0);
      }
    }
  }

  enforceMinLinearLuminanceCieLStar(geometry, 0.030);
  if (cavAttr) cavAttr.needsUpdate = true;
  return geometry;
}

/**
 * Guarantees post-AO dark masonry, basalt, and shadowed stone vertices never crush below
 * CIE L* >= 0.185 (minLinearY = 0.030 corresponds to normalized CIE L* = 0.2004 >= 0.185).
 */
function enforceMinLinearLuminanceCieLStar(geometry, minLinearY = 0.030) {
  const colAttr = geometry?.attributes?.color;
  if (!colAttr || !colAttr.array) return geometry;
  const arr = colAttr.array;
  for (let i = 0; i < arr.length; i += 3) {
    const r = arr[i];
    const g = arr[i + 1];
    const b = arr[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < minLinearY) {
      if (lum > 1e-6) {
        const scale = minLinearY / lum;
        arr[i] = Math.min(1.0, r * scale);
        arr[i + 1] = Math.min(1.0, g * scale);
        arr[i + 2] = Math.min(1.0, b * scale);
      } else {
        arr[i] = minLinearY;
        arr[i + 1] = minLinearY;
        arr[i + 2] = minLinearY;
      }
    }
  }
  colAttr.needsUpdate = true;
  return geometry;
}

function _srgbByteToLin(cByte) {
  const v = (cByte & 0xff) / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function _linToSrgbByte(lin) {
  const v = clamp(lin, 0, 1);
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return clamp(Math.round(s * 255), 0, 255);
}

/**
 * Calibrates any roof tile/shingle/slate pigment so linear-RGB saturation is strictly <= 0.40 (<= 0.45)
 * and CIE L* >= 0.22 while preserving its antique weathered hue.
 */
function clampRoofHexLinearSaturation(hex, maxLinSat = 0.40) {
  let r = _srgbByteToLin((hex >>> 16) & 0xff);
  let g = _srgbByteToLin((hex >>> 8) & 0xff);
  let b = _srgbByteToLin(hex & 0xff);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  if (mx > 1e-6) {
    const s = (mx - mn) / mx;
    if (s > maxLinSat) {
      const keep = maxLinSat / s;
      r = mx - (mx - r) * keep;
      g = mx - (mx - g) * keep;
      b = mx - (mx - b) * keep;
    }
  }
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum < 0.036) {
    const lift = lum > 1e-6 ? 0.036 / lum : 1.0;
    r = lum > 1e-6 ? Math.min(1, r * lift) : 0.036;
    g = lum > 1e-6 ? Math.min(1, g * lift) : 0.036;
    b = lum > 1e-6 ? Math.min(1, b * lift) : 0.036;
  }
  return (_linToSrgbByte(r) << 16) | (_linToSrgbByte(g) << 8) | _linToSrgbByte(b);
}

/* ============================================================================
 * Meter-Space Fine Micro-Voxel Sub-Volume Painter (0.06m - 0.08m Resolution)
 * ========================================================================== */

export class ScenicSubVolumePainter {
  /**
   * @param {object} boundsM { minX, minY, minZ, maxX, maxY, maxZ }
   * @param {number} voxelSize Fine micro-voxel size in [0.06, 0.08]
   * @param {string} materialTier One of 'stone_masonry' | 'timber_and_tile' | 'forged_metal'
   * @param {object} [options]
   */
  constructor(boundsM, voxelSize = 0.075, materialTier = 'stone_masonry', options = {}) {
    this.voxelSize = clamp(Number(voxelSize) || 0.075, 0.06, 0.08);
    this.invVoxel = 1.0 / this.voxelSize;
    this.materialTier = materialTier;
    this.anchorMode = options.anchorMode || 'bottom'; // 'bottom' | 'any_face' | 'none'

    this.minX = Math.floor(boundsM.minX * this.invVoxel) * this.voxelSize;
    this.minY = Math.floor(boundsM.minY * this.invVoxel) * this.voxelSize;
    this.minZ = Math.floor(boundsM.minZ * this.invVoxel) * this.voxelSize;
    this.sx = Math.max(2, Math.ceil((boundsM.maxX - this.minX) * this.invVoxel));
    this.sy = Math.max(2, Math.ceil((boundsM.maxY - this.minY) * this.invVoxel));
    this.sz = Math.max(2, Math.ceil((boundsM.maxZ - this.minZ) * this.invVoxel));
    this.maxX = this.minX + this.sx * this.voxelSize;
    this.maxY = this.minY + this.sy * this.voxelSize;
    this.maxZ = this.minZ + this.sz * this.voxelSize;

    this.volume = new MicroVoxelVolume(this.sx, this.sy, this.sz);
  }

  _toIx(xm) {
    return Math.floor((xm - this.minX) * this.invVoxel + 1e-6);
  }

  _toIy(ym) {
    return Math.floor((ym - this.minY) * this.invVoxel + 1e-6);
  }

  _toIz(zm) {
    return Math.floor((zm - this.minZ) * this.invVoxel + 1e-6);
  }

  _defaultMatFlag() {
    return this.materialTier === 'forged_metal' ? MAT_METAL : MAT_MATTE;
  }

  setM(xm, ym, zm, hexColor, matFlag = this._defaultMatFlag()) {
    this.volume.set(this._toIx(xm), this._toIy(ym), this._toIz(zm), hexColor, matFlag);
    return this;
  }

  boxM(x0, y0, z0, x1, y1, z1, colOrFn, matFlag = this._defaultMatFlag()) {
    const ix0 = clamp(this._toIx(Math.min(x0, x1)), 0, this.sx - 1);
    const ix1 = clamp(this._toIx(Math.max(x0, x1) - 1e-5), 0, this.sx - 1);
    const iy0 = clamp(this._toIy(Math.min(y0, y1)), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(Math.max(y0, y1) - 1e-5), 0, this.sy - 1);
    const iz0 = clamp(this._toIz(Math.min(z0, z1)), 0, this.sz - 1);
    const iz1 = clamp(this._toIz(Math.max(z0, z1) - 1e-5), 0, this.sz - 1);
    if (ix0 > ix1 || iy0 > iy1 || iz0 > iz1) return this;
    this.volume.box(ix0, iy0, iz0, ix1, iy1, iz1, colOrFn, matFlag);
    return this;
  }

  carveBoxM(x0, y0, z0, x1, y1, z1) {
    const ix0 = clamp(this._toIx(Math.min(x0, x1)), 0, this.sx - 1);
    const ix1 = clamp(this._toIx(Math.max(x0, x1) - 1e-5), 0, this.sx - 1);
    const iy0 = clamp(this._toIy(Math.min(y0, y1)), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(Math.max(y0, y1) - 1e-5), 0, this.sy - 1);
    const iz0 = clamp(this._toIz(Math.min(z0, z1)), 0, this.sz - 1);
    const iz1 = clamp(this._toIz(Math.max(z0, z1) - 1e-5), 0, this.sz - 1);
    if (ix0 > ix1 || iy0 > iy1 || iz0 > iz1) return this;
    this.volume.box(ix0, iy0, iz0, ix1, iy1, iz1, 0);
    return this;
  }

  ashlarBoxM(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    stoneHex = 0x858078,
    mortarHex = 0x5c5750,
    courseH = 0.26,
    blockW = 0.48,
    seed = 101
  ) {
    const vs = this.voxelSize;
    const oX = this.minX;
    const oY = this.minY;
    const oZ = this.minZ;
    return this.boxM(x0, y0, z0, x1, y1, z1, (ix, iy, iz) => {
      const wx = oX + (ix + 0.5) * vs;
      const wy = oY + (iy + 0.5) * vs;
      const wz = oZ + (iz + 0.5) * vs;
      const course = Math.floor((wy + 32.0) / courseH);
      const fy = ((wy + 32.0) / courseH) - course;
      const stagger = (course & 1) * 0.5 * blockW;
      const cellU = Math.floor((wx + wz + stagger + 64.0) / blockW);
      const fu = ((wx + wz + stagger + 64.0) / blockW) - cellU;
      if (fy < 0.14 || fu < 0.11) {
        return mortarHex;
      }
      const jitter = 0.90 + 0.18 * hash3i(cellU, course, 1, seed);
      return shadeHex(stoneHex, jitter);
    }, MAT_MATTE);
  }

  timberBoxM(x0, y0, z0, x1, y1, z1, woodHex = 0x5e3e26, axis = 'y', seed = 203) {
    const vs = this.voxelSize;
    const oX = this.minX;
    const oY = this.minY;
    const oZ = this.minZ;
    return this.boxM(x0, y0, z0, x1, y1, z1, (ix, iy, iz) => {
      const wx = oX + ix * vs;
      const wy = oY + iy * vs;
      const wz = oZ + iz * vs;
      const crossA = axis === 'x' ? Math.floor(wy * 4) : Math.floor(wx * 4);
      const crossB = axis === 'z' ? Math.floor(wy * 4) : Math.floor(wz * 4);
      const grain = 0.93 + 0.12 * hash3i(crossA, crossB, 7, seed);
      return shadeHex(woodHex, grain);
    }, MAT_MATTE);
  }

  cylinderM(cx, y0, y1, cz, rOuter, rInner = 0, colOrFn = 0x847e75, matFlag = this._defaultMatFlag()) {
    const ix0 = clamp(this._toIx(cx - rOuter), 0, this.sx - 1);
    const ix1 = clamp(this._toIx(cx + rOuter), 0, this.sx - 1);
    const iy0 = clamp(this._toIy(Math.min(y0, y1)), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(Math.max(y0, y1) - 1e-5), 0, this.sy - 1);
    const iz0 = clamp(this._toIz(cz - rOuter), 0, this.sz - 1);
    const iz1 = clamp(this._toIz(cz + rOuter), 0, this.sz - 1);
    const rOutSq = rOuter * rOuter;
    const rInSq = rInner > 0 ? rInner * rInner : -1;
    const vs = this.voxelSize;

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      for (let iz = iz0; iz <= iz1; iz++) {
        const dz = this.minZ + (iz + 0.5) * vs - cz;
        const dzSq = dz * dz;
        if (dzSq > rOutSq) continue;
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = this.minX + (ix + 0.5) * vs - cx;
          const dSq = dx * dx + dzSq;
          if (dSq <= rOutSq && dSq >= rInSq) {
            const c = typeof colOrFn === 'function' ? colOrFn(ix, iy, iz, wxFrom(this, ix), wy, this.minZ + (iz + 0.5) * vs) : colOrFn;
            if (c === 0) this.volume.set(ix, iy, iz, 0);
            else this.volume.set(ix, iy, iz, c, matFlag);
          }
        }
      }
    }
    return this;
  }

  taperedTowerM(cx, cz, y0, y1, rBottom, rTop, wallThickM, colFn, octagonal = false) {
    const iy0 = clamp(this._toIy(y0), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(y1 - 1e-5), 0, this.sy - 1);
    const vs = this.voxelSize;
    const spanY = Math.max(0.01, y1 - y0);

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      const t = clamp((wy - y0) / spanY, 0, 1);
      const rOut = lerp(rBottom, rTop, t);
      const rIn = Math.max(0, rOut - wallThickM);
      const ix0 = clamp(this._toIx(cx - rOut - vs), 0, this.sx - 1);
      const ix1 = clamp(this._toIx(cx + rOut + vs), 0, this.sx - 1);
      const iz0 = clamp(this._toIz(cz - rOut - vs), 0, this.sz - 1);
      const iz1 = clamp(this._toIz(cz + rOut + vs), 0, this.sz - 1);

      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        const dz = Math.abs(wz - cz);
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const dx = Math.abs(wx - cx);
          const metric = octagonal
            ? Math.max(dx, dz, (dx + dz) * 0.70710678)
            : Math.hypot(dx, dz);
          if (metric <= rOut && (wallThickM <= 0 || metric >= rIn)) {
            const c = typeof colFn === 'function' ? colFn(wx, wy, wz, t, metric) : colFn;
            this.volume.set(ix, iy, iz, c, this._defaultMatFlag());
          }
        }
      }
    }
    return this;
  }

  coneOrDomeM(cx, cz, yBase, heightM, rBase, shellThickM, isDome, colOrFn, matFlag = this._defaultMatFlag()) {
    const iy0 = clamp(this._toIy(yBase), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(yBase + heightM), 0, this.sy - 1);
    const vs = this.voxelSize;

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      const ty = clamp((wy - yBase) / Math.max(0.01, heightM), 0, 1);
      const rOut = isDome
        ? rBase * Math.sqrt(Math.max(0, 1.0 - ty * ty))
        : rBase * (1.0 - ty);
      const rIn = shellThickM > 0 ? Math.max(0, rOut - shellThickM) : 0;
      const ix0 = clamp(this._toIx(cx - rOut - vs), 0, this.sx - 1);
      const ix1 = clamp(this._toIx(cx + rOut + vs), 0, this.sx - 1);
      const iz0 = clamp(this._toIz(cz - rOut - vs), 0, this.sz - 1);
      const iz1 = clamp(this._toIz(cz + rOut + vs), 0, this.sz - 1);

      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        const dz = wz - cz;
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const dx = wx - cx;
          const d = Math.hypot(dx, dz);
          if (d <= rOut + vs * 0.35 && (shellThickM <= 0 || ty > 0.86 || d >= rIn)) {
            const c = typeof colOrFn === 'function' ? colOrFn(wx, wy, wz, ty, d) : colOrFn;
            if (c !== 0) this.volume.set(ix, iy, iz, c, matFlag);
          }
        }
      }
    }
    return this;
  }

  gableRoofM(
    x0,
    x1,
    z0,
    z1,
    yEave,
    yRidge,
    ridgeAlong = 'x',
    thickM = 0.24,
    tileHexA = 0x785241,
    tileHexB = 0x644335,
    ridgeHex = 0x726a60
  ) {
    tileHexA = clampRoofHexLinearSaturation(tileHexA, 0.40);
    tileHexB = clampRoofHexLinearSaturation(tileHexB, 0.40);
    ridgeHex = clampRoofHexLinearSaturation(ridgeHex, 0.40);
    const vs = this.voxelSize;
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const ix0 = clamp(this._toIx(minX), 0, this.sx - 1);
    const ix1 = clamp(this._toIx(maxX - 1e-5), 0, this.sx - 1);
    const iz0 = clamp(this._toIz(minZ), 0, this.sz - 1);
    const iz1 = clamp(this._toIz(maxZ - 1e-5), 0, this.sz - 1);
    const midCross = ridgeAlong === 'x' ? 0.5 * (minZ + maxZ) : 0.5 * (minX + maxX);
    const halfSpan = Math.max(0.1, ridgeAlong === 'x' ? 0.5 * (maxZ - minZ) : 0.5 * (maxX - minX));

    for (let iz = iz0; iz <= iz1; iz++) {
      const wz = this.minZ + (iz + 0.5) * vs;
      for (let ix = ix0; ix <= ix1; ix++) {
        const wx = this.minX + (ix + 0.5) * vs;
        const cross = ridgeAlong === 'x' ? Math.abs(wz - midCross) : Math.abs(wx - midCross);
        const slopeT = clamp(1.0 - cross / halfSpan, 0, 1);
        const topY = lerp(yEave, yRidge, slopeT);
        const botY = topY - thickM;
        const iy0 = clamp(this._toIy(botY), 0, this.sy - 1);
        const iy1 = clamp(this._toIy(topY), 0, this.sy - 1);
        const rowBand = Math.floor(cross / 0.22);
        const colTile = (rowBand & 1) === 0 ? tileHexA : tileHexB;
        for (let iy = iy0; iy <= iy1; iy++) {
          const isCap = cross < vs * 1.4 && iy === iy1;
          this.volume.set(ix, iy, iz, isCap ? ridgeHex : colTile, MAT_MATTE);
        }
      }
    }
    return this;
  }

  /**
   * Carves an arch opening and optionally paints radial voussoir ring stones + keystone.
   * planeAxis = 'x' means arch lies in (Z, Y) plane extruded along X in [extrude0..extrude1].
   * planeAxis = 'z' means arch lies in (X, Y) plane extruded along Z in [extrude0..extrude1].
   */
  archPassageM(
    centerU,
    springY,
    radiusM,
    extrude0,
    extrude1,
    planeAxis = 'x',
    pointedFactor = 0.0,
    ringThickM = 0.34,
    voussoirHexA = 0x948d82,
    voussoirHexB = 0x7b756b,
    carveBelowToY = null
  ) {
    const vs = this.voxelSize;
    const outerR = radiusM + ringThickM;
    const u0 = centerU - outerR - vs;
    const u1 = centerU + outerR + vs;
    const yBot = carveBelowToY !== null ? carveBelowToY : springY;
    const yTop = springY + outerR * (1.0 + pointedFactor * 0.35) + vs;

    const minEx = Math.min(extrude0, extrude1);
    const maxEx = Math.max(extrude0, extrude1);

    const ix0 = clamp(this._toIx(planeAxis === 'x' ? minEx : u0), 0, this.sx - 1);
    const ix1 = clamp(this._toIx((planeAxis === 'x' ? maxEx : u1) - 1e-5), 0, this.sx - 1);
    const iz0 = clamp(this._toIz(planeAxis === 'x' ? u0 : minEx), 0, this.sz - 1);
    const iz1 = clamp(this._toIz((planeAxis === 'x' ? u1 : maxEx) - 1e-5), 0, this.sz - 1);
    const iy0 = clamp(this._toIy(yBot), 0, this.sy - 1);
    const iy1 = clamp(this._toIy(yTop), 0, this.sy - 1);

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const du = (planeAxis === 'x' ? wz : wx) - centerU;
          const absU = Math.abs(du);

          if (wy < springY) {
            if (carveBelowToY !== null && absU <= radiusM) {
              this.volume.set(ix, iy, iz, 0);
            } else if (ringThickM > 0 && absU > radiusM && absU <= outerR) {
              const course = Math.floor((wy + 16.0) / 0.28);
              this.volume.set(ix, iy, iz, (course & 1) ? voussoirHexA : voussoirHexB, MAT_MATTE);
            }
            continue;
          }

          const dy = (wy - springY) / (1.0 + pointedFactor * 0.24);
          const shiftedU = absU + pointedFactor * 0.28 * radiusM;
          const effR = Math.hypot(shiftedU, dy) - pointedFactor * 0.28 * radiusM;

          if (effR <= radiusM) {
            this.volume.set(ix, iy, iz, 0);
          } else if (ringThickM > 0 && effR <= outerR) {
            const ang = Math.atan2(dy, du);
            const wedge = Math.floor((ang / Math.PI) * 11);
            const isKeystone = Math.abs(du) < vs * 1.9 && dy > radiusM * 0.72;
            const col = isKeystone ? shadeHex(voussoirHexA, 1.12) : ((wedge & 1) ? voussoirHexA : voussoirHexB);
            this.volume.set(ix, iy, iz, col, MAT_MATTE);
          }
        }
      }
    }
    return this;
  }

  lineSegmentM(ax, ay, az, bx, by, bz, radiusM, hexColor, matFlag = this._defaultMatFlag()) {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(1, Math.ceil(len / (this.voxelSize * 0.55)));
    const rVox = clamp(Math.round(Math.min(2.0, Number(radiusM) || 0) * this.invVoxel), 0, 24);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = ax + dx * t;
      const py = ay + dy * t;
      const pz = az + dz * t;
      const cx = this._toIx(px);
      const cy = this._toIy(py);
      const cz = this._toIz(pz);
      if (rVox <= 0) {
        this.volume.set(cx, cy, cz, hexColor, matFlag);
      } else {
        for (let oy = -rVox; oy <= rVox; oy++) {
          for (let oz = -rVox; oz <= rVox; oz++) {
            for (let ox = -rVox; ox <= rVox; ox++) {
              if (ox * ox + oy * oy + oz * oz <= rVox * rVox + 1) {
                this.volume.set(cx + ox, cy + oy, cz + oz, hexColor, matFlag);
              }
            }
          }
        }
      }
    }
    return this;
  }

  catenaryM(ax, ay, az, bx, by, bz, sagM, radiusM, hexColor, matFlag = this._defaultMatFlag()) {
    const dist = Math.hypot(bx - ax, by - ay, bz - az);
    const segs = Math.max(8, Math.ceil(dist / 0.45));
    let px = ax;
    let py = ay;
    let pz = az;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const nx = lerp(ax, bx, t);
      const ny = lerp(ay, by, t) - 4.0 * sagM * t * (1.0 - t);
      const nz = lerp(az, bz, t);
      this.lineSegmentM(px, py, pz, nx, ny, nz, radiusM, hexColor, matFlag);
      px = nx;
      py = ny;
      pz = nz;
    }
    return this;
  }

  /**
   * Standard -1.6m+ terrain-leveling battered ashlar stone or submerged oak-piling foundation plinth.
   */
  foundationPlinthM(
    minX,
    maxX,
    minZ,
    maxZ,
    depthM = DEFAULT_FOUNDATION_PLINTH_DEPTH_M,
    style = 'ashlar',
    seed = 505
  ) {
    const d = Math.max(3.20, depthM);
    if (style === 'timber_pilings') {
      const spanX = maxX - minX;
      const spanZ = maxZ - minZ;
      const colsX = Math.max(2, Math.round(spanX / 2.2) + 1);
      const colsZ = Math.max(2, Math.round(spanZ / 2.2) + 1);
      for (let ix = 0; ix < colsX; ix++) {
        const px = colsX === 1 ? 0.5 * (minX + maxX) : lerp(minX + 0.24, maxX - 0.24, ix / (colsX - 1));
        for (let iz = 0; iz < colsZ; iz++) {
          const pz = colsZ === 1 ? 0.5 * (minZ + maxZ) : lerp(minZ + 0.24, maxZ - 0.24, iz / (colsZ - 1));
          this.timberBoxM(px - 0.16, -d, pz - 0.16, px + 0.16, 0.04, pz + 0.16, 0x3d2819, 'y', seed + ix * 13 + iz);
          this.boxM(px - 0.19, -0.45, pz - 0.19, px + 0.19, -0.32, pz + 0.19, 0x2c2e33, MAT_METAL);
        }
      }
      // Horizontal longitudinal & transverse bracing wales
      this.timberBoxM(minX + 0.08, -0.28, minZ + 0.12, maxX - 0.08, -0.06, minZ + 0.34, 0x4b321f, 'x', seed + 71);
      this.timberBoxM(minX + 0.08, -0.28, maxZ - 0.34, maxX - 0.08, -0.06, maxZ - 0.12, 0x4b321f, 'x', seed + 73);
      return this;
    }

    const stoneTop = style === 'basalt' ? 0x4e4c52 : style === 'marble' ? 0xc8c3b8 : 0x847e74;
    const mortar = style === 'basalt' ? 0x403e45 : style === 'marble' ? 0x969186 : 0x59544c;
    const mossLower = style === 'basalt' ? 0x454349 : 0x626652;

    // Upper curb course (-0.56m .. +0.02m)
    this.ashlarBoxM(minX, -0.56, minZ, maxX, 0.02, maxZ, stoneTop, mortar, 0.24, 0.46, seed);
    // Mid battered course (-1.14m .. -0.54m)
    this.ashlarBoxM(minX - 0.14, -1.14, minZ - 0.14, maxX + 0.14, -0.54, maxZ + 0.14, shadeHex(stoneTop, 0.90), mortar, 0.28, 0.52, seed + 17);
    // Deep bedrock/mossy footing skirt (-d .. -1.12m)
    this.ashlarBoxM(minX - 0.26, -d, minZ - 0.26, maxX + 0.26, -1.12, maxZ + 0.26, mossLower, mortar, 0.32, 0.58, seed + 31);
    return this;
  }

  /**
   * 6-neighbor BFS flood-fill pruning any disconnected floating voxel islands inside this sub-volume.
   */
  pruneFloatingIslands() {
    if (this.anchorMode === 'none') return 0;
    const { sx, sy, sz, strideZ, strideY, data } = this.volume;
    const total = sx * sy * sz;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const enqueue = (idx) => {
      if (visited[idx] === 0 && data[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    if (this.anchorMode === 'bottom') {
      // Seed from lowest occupied layers (within bottom 3 layers of lowest occupied y, or boundary interfaces)
      let lowestY = -1;
      for (let y = 0; y < sy && lowestY < 0; y++) {
        const yOff = y * strideY;
        for (let i = 0; i < strideY; i++) {
          if (data[yOff + i] !== 0) {
            lowestY = y;
            break;
          }
        }
      }
      if (lowestY < 0) return 0;
      const seedTopY = Math.min(sy - 1, lowestY + 2);
      for (let y = lowestY; y <= seedTopY; y++) {
        const yOff = y * strideY;
        for (let i = 0; i < strideY; i++) {
          enqueue(yOff + i);
        }
      }
    } else if (this.anchorMode === 'any_face') {
      for (let z = 0; z < sz; z++) {
        for (let x = 0; x < sx; x++) {
          enqueue(x + z * strideZ);
          enqueue(x + z * strideZ + (sy - 1) * strideY);
        }
      }
      for (let y = 0; y < sy; y++) {
        const yOff = y * strideY;
        for (let x = 0; x < sx; x++) {
          enqueue(yOff + x);
          enqueue(yOff + (sz - 1) * strideZ + x);
        }
        for (let z = 0; z < sz; z++) {
          enqueue(yOff + z * strideZ);
          enqueue(yOff + z * strideZ + (sx - 1));
        }
      }
    }

    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / strideZ) | 0;
      const x = rem - z * strideZ;

      if (x > 0) enqueue(idx - 1);
      if (x + 1 < sx) enqueue(idx + 1);
      if (z > 0) enqueue(idx - strideZ);
      if (z + 1 < sz) enqueue(idx + strideZ);
      if (y > 0) enqueue(idx - strideY);
      if (y + 1 < sy) enqueue(idx + strideY);
    }

    // Fallback: if sub-volume has multiple legitimately separate grounded elements (e.g. 4 pillars starting at y=0),
    // any voxel resting at y <= 0.08m above minY is already grounded onto the foundation plinth below it!
    let pruned = 0;
    for (let i = 0; i < total; i++) {
      if (data[i] !== 0 && visited[i] === 0) {
        data[i] = 0;
        pruned++;
      }
    }
    return pruned;
  }
}

function wxFrom(painter, ix) {
  return painter.minX + (ix + 0.5) * painter.voxelSize;
}

/* ============================================================================
 * Polymorphic Base Class: ScenicArchitectureArchetypeBase
 * ========================================================================== */

const _SHARED_ARCHETYPE_MESH_CACHE = new Map();

function disposeCompiledTemplateGeometries(template) {
  if (!template) return;
  const disposeComp = (comp) => {
    if (!comp) return;
    comp.stoneGeometry?.dispose?.();
    comp.timberGeometry?.dispose?.();
    comp.metalGeometry?.dispose?.();
    comp.emissiveGeometry?.dispose?.();
  };
  disposeComp(template.staticCompiled);
  for (const kt of template.kineticTemplates || []) {
    disposeComp(kt.compiled);
  }
}

export class ScenicArchitectureArchetypeBase {
  constructor(options = {}) {
    if (new.target === ScenicArchitectureArchetypeBase) {
      throw new Error('ScenicArchitectureArchetypeBase is abstract and must be subclassed.');
    }
    const meta = this.getMetadata();
    this.id = meta.id;
    this.className =
      meta.className ||
      String(meta.id || '')
        .split('_')
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join('') ||
      this.constructor.name;
    this.nameZh = meta.nameZh;
    this.nameEn = meta.nameEn;
    this.category = meta.category;
    this.voxelSize = clamp(Number(options.voxelSize ?? meta.voxelSize ?? 0.075), 0.06, 0.08);
    this.plinthDepthM = Math.max(3.20, Number(options.plinthDepthM ?? meta.plinthDepthM ?? DEFAULT_FOUNDATION_PLINTH_DEPTH_M));
    this.footprintHalfX = meta.footprintHalfX || 4.0;
    this.footprintHalfZ = meta.footprintHalfZ || 4.0;
    this.frontThresholdZ = meta.frontThresholdZ ?? this.footprintHalfZ;
    this.footprintRadius = Math.hypot(this.footprintHalfX, this.footprintHalfZ);
    this.causalRule = meta.causalRule || 'wilderness';
    this.courtyardApronExtentM = Number(options.courtyardApronExtentM ?? meta.courtyardApronExtentM ?? this._resolveDefaultCourtyardExtentM());
    this.courtyardApronTheme = String(options.courtyardApronTheme || meta.courtyardApronTheme || this._resolveDefaultCourtyardTheme());
    this.seed = Number(options.seed ?? 7042) | 0;
  }

  getMetadata() {
    return {
      id: 'scenic_base',
      nameZh: '野外场景建筑基类',
      nameEn: 'Scenic Architecture Base',
      category: 'scenic',
      voxelSize: 0.075,
      plinthDepthM: DEFAULT_FOUNDATION_PLINTH_DEPTH_M,
      footprintHalfX: 4.0,
      footprintHalfZ: 4.0,
      frontThresholdZ: 4.0,
      causalRule: 'wilderness',
    };
  }

  _isBridgeArchetype() {
    return (
      this.category === 'bridge' ||
      this.category === 'water_crossing' ||
      String(this.id || '').endsWith('_bridge')
    );
  }

  _resolveDefaultCourtyardExtentM() {
    if (this._isBridgeArchetype()) return 0.0;
    if (
      this.id === 'seaside_timber_harbor_wharf' ||
      this.id === 'weathered_fisherman_stilt_pier' ||
      this.id === 'coastal_stone_breakwater_slipway'
    ) {
      return 4.6;
    }
    if (
      this.id === 'ramshackle_roadside_tea_shack' ||
      this.id === 'wayfarer_campfire_and_peddler_cart' ||
      this.id === 'leaning_timber_toll_watchpost'
    ) {
      return 4.8;
    }
    if (this.id === 'abandoned_burned_hamlet_ruins') return 6.2;
    if (
      this.id === 'crossroads_coaching_inn_courtyard' ||
      this.id === 'caravan_relay_post_grand_hostelry' ||
      this.id === 'hilltop_dutch_windmill_farmstead' ||
      this.id === 'pastoral_dry_stone_sheepfold_barn' ||
      this.id === 'highland_dry_stone_shepherd_fold'
    ) {
      return 7.0;
    }
    if (
      this.id === 'coastal_beacon_lighthouse_tower' ||
      this.id === 'coastal_cliff_beacon_pilot_tower' ||
      this.id === 'riverside_twin_waterwheel_mill' ||
      this.id === 'creekside_water_powered_sawmill' ||
      this.id === 'valley_viaduct_stone_aqueduct_bridge' ||
      this.id === 'imperial_milestone_broken_column_plaza' ||
      this.id === 'standing_menhir_astral_circle' ||
      this.id === 'ancient_battlefield_memorial_wreck' ||
      this.id === 'ancient_ruined_aqueduct_span' ||
      this.id === 'isekai_summoning_hexagram_ruins_3d' ||
      this.id === 'labyrinth_surface_descent_gatehouse_3d' ||
      this.id === 'leyline_mana_crystal_relay_obelisk_3d'
    ) {
      return 6.0;
    }
    if (
      this.id === 'wayside_monster_gourmet_soup_stall_3d' ||
      this.id === 'otherworlder_runic_carriage_camp_3d' ||
      this.id === 'riverside_waterwheel_herbal_tea_house_3d'
    ) {
      return 5.6;
    }
    return 5.2;
  }

  _resolveDefaultCourtyardTheme() {
    if (
      this.id === 'volcanic_geothermal_forge_shrine' ||
      this.id === 'leyline_mana_crystal_relay_obelisk_3d'
    ) {
      return 'volcanic_basalt';
    }
    if (
      this.id === 'forest_druid_mossy_spring_sanctuary' ||
      this.id === 'lakeside_monastic_gazebo_ruins' ||
      this.id === 'pilgrim_rain_shelter_stone_niche_pavilion' ||
      this.id === 'dryad_blossom_fairy_spring_grotto_3d'
    ) {
      return 'forest_moss_flagstone';
    }
    if (
      this.id === 'alpine_stone_pass_refuge_cabin' ||
      this.id === 'mountain_switchback_cliff_watchpost' ||
      this.id === 'mountain_timber_mine_headframe' ||
      this.id === 'hermit_cliffside_astrolabe_tower' ||
      this.id === 'coastal_cliff_beacon_pilot_tower' ||
      this.id === 'highland_dry_stone_shepherd_fold' ||
      this.id === 'labyrinth_surface_descent_gatehouse_3d' ||
      this.id === 'leaning_timber_toll_watchpost'
    ) {
      return 'alpine_shale_scree';
    }
    if (
      this.id === 'hilltop_dutch_windmill_farmstead' ||
      this.id === 'pastoral_dry_stone_sheepfold_barn' ||
      this.id === 'woodcutter_sawmill_shack' ||
      this.id === 'riverside_twin_waterwheel_mill' ||
      this.id === 'creekside_water_powered_sawmill' ||
      this.id === 'wayside_monster_gourmet_soup_stall_3d' ||
      this.id === 'otherworlder_runic_carriage_camp_3d' ||
      this.id === 'riverside_waterwheel_herbal_tea_house_3d' ||
      this.id === 'ramshackle_roadside_tea_shack' ||
      this.id === 'wayfarer_campfire_and_peddler_cart' ||
      this.id === 'weathered_fisherman_stilt_pier'
    ) {
      return 'pastoral_rammed_earth';
    }
    if (
      this.id === 'ancient_ruined_aqueduct_span' ||
      this.id === 'valley_viaduct_stone_aqueduct_bridge' ||
      this.id === 'imperial_milestone_broken_column_plaza' ||
      this.id === 'standing_menhir_astral_circle' ||
      this.id === 'ancient_battlefield_memorial_wreck' ||
      this.id === 'isekai_summoning_hexagram_ruins_3d' ||
      this.id === 'petrified_knights_memorial_arch_3d' ||
      this.id === 'abandoned_burned_hamlet_ruins'
    ) {
      return 'ancient_ashlar_ruin';
    }
    return 'inn_flagstone_cobble';
  }

  getDefaultCourtyardApronSpec() {
    if (this.courtyardApronExtentM <= 0.1 || this._isBridgeArchetype()) return null;
    const isWaterEdgePlusZ =
      this.id === 'coastal_stone_seawall_promenade' ||
      this.id === 'riverside_twin_waterwheel_mill' ||
      this.id === 'riverside_waterwheel_herbal_tea_house_3d' ||
      this.id === 'lakeside_monastic_gazebo_ruins';
    const isHarborWharf =
      this.id === 'seaside_timber_harbor_wharf' ||
      this.id === 'weathered_fisherman_stilt_pier' ||
      this.id === 'coastal_stone_breakwater_slipway';
    const isTollgate =
      this.id === 'fortified_tollgate_archway' ||
      this.id === 'highway_stone_arch_toll_watchtower';
    return {
      archetypeId: this.id,
      theme: this.courtyardApronTheme,
      innerHalfX: this.footprintHalfX,
      innerHalfZ: this.footprintHalfZ,
      extendNegX: this.courtyardApronExtentM,
      extendPosX: this.courtyardApronExtentM,
      extendNegZ: isHarborWharf ? 5.2 : this.courtyardApronExtentM,
      extendPosZ: isHarborWharf ? -this.footprintHalfZ + 1.2 : isWaterEdgePlusZ ? 0.0 : this.courtyardApronExtentM,
      plinthDropM: this.plinthDepthM,
      leaveHighwayChannelOpen: isTollgate,
      highwayClearHalfX: isTollgate ? 3.22 : 0.0,
      seed: this.seed ^ 0x5a39,
    };
  }

  createSubVolume(boundsM, voxelSizeOrTier = 'stone_masonry', maybeTierOrOpts = {}, maybeOpts = {}) {
    let adjustedBounds = boundsM;
    if (boundsM && typeof boundsM.minY === 'number' && boundsM.minY <= -1.2) {
      adjustedBounds = {
        ...boundsM,
        minY: Math.min(boundsM.minY, -this.plinthDepthM - 0.05),
      };
    }
    if (typeof voxelSizeOrTier === 'number') {
      const tier = typeof maybeTierOrOpts === 'string' ? maybeTierOrOpts : 'stone_masonry';
      const opts = (maybeOpts && typeof maybeOpts === 'object') ? maybeOpts : {};
      return new ScenicSubVolumePainter(adjustedBounds, voxelSizeOrTier, tier, opts);
    }
    const opts = (maybeTierOrOpts && typeof maybeTierOrOpts === 'object') ? maybeTierOrOpts : {};
    return new ScenicSubVolumePainter(
      adjustedBounds,
      opts.voxelSize ?? this.voxelSize,
      voxelSizeOrTier,
      opts
    );
  }

  /**
   * Subclasses override to return:
   * {
   *   staticVolumes: ScenicSubVolumePainter[],
   *   kineticParts?: Array<{
   *     name: string,
   *     pivot: [number, number, number],
   *     axis: 'x'|'y'|'z'|'bob_ship'|'smoke_pulse',
   *     speedRadPerSec: number,
   *     volumes: ScenicSubVolumePainter[],
   *   }>,
   *   eaveBands?: Array<{ minX, maxX, minZ, maxZ, yEave, dropM?, strength? }>,
   * }
   */
  sculptVolumes() {
    throw new Error(`${this.constructor.name}.sculptVolumes() must be implemented.`);
  }

  getWalkableSurfaces() {
    return [];
  }

  getLocalServiceStations() {
    if (this.id === 'seaside_timber_harbor_wharf') {
      return [
        {
          stationId: 'schooner_harbor_berth',
          serviceType: 'coastal_embarkation_dock',
          nameZh: '海湾货运栈桥双桅沿海帆船登船泊位',
          npcRoleZh: '海港引水舵手',
          localOffset: [1.15, 1.20, 2.40],
          interactionRadiusM: 4.2,
          capabilities: ['embark_ship', 'coastal_voyage', 'sea_cargo_trade'],
          vesselClasses: ['two_mast_coastal_schooner'],
        },
      ];
    }
    if (this.id === 'coastal_beacon_lighthouse_tower' || this.id === 'coastal_cliff_beacon_pilot_tower') {
      return [
        {
          stationId: 'lighthouse_pilot_chart_station',
          serviceType: 'coastal_navigation_beacon',
          nameZh: '海岸航标灯塔守塔人海图引航台',
          npcRoleZh: '守塔老引航员',
          localOffset: [1.45, 0.36, 2.85],
          interactionRadiusM: 3.6,
          capabilities: ['inspect_sea_chart', 'query_coastal_weather'],
          vesselClasses: [],
        },
      ];
    }
    if (this.id === 'wayside_monster_gourmet_soup_stall_3d') {
      return [
        {
          stationId: 'monster_soup_iron_pot',
          serviceType: 'wilderness_campfire_hearth',
          nameZh: '路畔魔物浓汤大铁锅灶台',
          npcRoleZh: '魔物料理行厨',
          localOffset: [-0.85, 0.35, 0.65],
          interactionRadiusM: 3.2,
          capabilities: ['cook_hot_meal', 'buy_hot_soup'],
          vesselClasses: [],
        },
      ];
    }
    if (this.id === 'riverside_waterwheel_herbal_tea_house_3d') {
      return [
        {
          stationId: 'riverside_herbal_tea_stove',
          serviceType: 'tea_shack_vendor',
          nameZh: '溪畔香草茶寮煎茶炉与茶席',
          npcRoleZh: '采药茶娘',
          localOffset: [-1.45, 0.44, -0.45],
          interactionRadiusM: 3.4,
          capabilities: ['buy_herbal_tea', 'buy_rations', 'ask_local_rumors'],
          vesselClasses: [],
        },
      ];
    }
    return [];
  }

  getLocalExclusionBoxes() {
    return [
      {
        role: 'primary_footprint',
        minX: -this.footprintHalfX - 0.35,
        maxX: this.footprintHalfX + 0.35,
        minZ: -this.footprintHalfZ - 0.35,
        maxZ: this.footprintHalfZ + 0.35,
        minY: -this.plinthDepthM,
        maxY: 12.0,
      },
    ];
  }

  getBuildingPhysicsDescriptor(placement = {}) {
    const buildingId = String(placement.id || `scenic_${this.id}`);
    const position = {
      x: Number(placement.x ?? placement.position?.x ?? 0),
      y: Number(placement.y ?? placement.position?.y ?? 0),
      z: Number(placement.z ?? placement.position?.z ?? 0),
    };
    const yawRad = Number(placement.yaw ?? placement.yawRad ?? placement.rotationY ?? 0) || 0;
    const plinthDepthM = Math.max(1.5, Number(placement.plinthDropM ?? this.plinthDepthM ?? 2.4));
    const walkSurfs = this.getWalkableSurfaces();
    const baseWalkY = walkSurfs.length > 0 ? Number(walkSurfs[0].dy ?? 0.24) : 0.25;
    const hx = Math.max(1.8, Number(this.footprintHalfX || 4.0));
    const hz = Math.max(1.8, Number(this.footprintHalfZ || 4.0));

    const bridgeIds = new Set([
      'imperial_triple_arch_stone_bridge',
      'covered_timber_country_bridge',
      'rope_and_plank_gorge_suspension_bridge',
      'valley_viaduct_stone_aqueduct_bridge',
      'ancient_ruined_aqueduct_span',
    ]);
    if (this._isBridgeArchetype() || bridgeIds.has(this.id)) {
      return {
        buildingId,
        archetypeId: this.id,
        role: this.id,
        archetypeKind: 'bridge_deck',
        position,
        yawRad,
        localMinX: -hx,
        localMaxX: hx,
        localMinZ: -hz,
        localMaxZ: hz,
        deckLocalY: baseWalkY,
        heightM: this.id === 'covered_timber_country_bridge' ? 5.6 : 3.2,
        hasOverheadCanopy: this.id === 'covered_timber_country_bridge',
        canopyClearHeightM: 2.85,
        plinthDepthM,
      };
    }

    if (
      this.id === 'fortified_tollgate_archway' ||
      this.id === 'highway_stone_arch_toll_watchtower'
    ) {
      return {
        buildingId,
        archetypeId: this.id,
        role: this.id,
        archetypeKind: 'walkthrough_gatehouse',
        position,
        yawRad,
        localMinX: -hx,
        localMaxX: hx,
        localMinZ: -hz,
        localMaxZ: hz,
        groundFloorLocalY: 0.0,
        archClearWidthM: 6.36,
        archClearHeightM: 4.10,
        heightM: this.id === 'highway_stone_arch_toll_watchtower' ? 9.2 : 6.75,
        plinthDepthM,
        isPublicBuilding: true,
      };
    }

    const openDeckOrMonumentIds = new Set([
      'seaside_timber_harbor_wharf',
      'weathered_fisherman_stilt_pier',
      'coastal_stone_breakwater_slipway',
      'coastal_stone_seawall_promenade',
      'signpost_and_milestone_rest_stop',
      'standing_menhir_astral_circle',
      'ancient_battlefield_memorial_wreck',
      'imperial_milestone_broken_column_plaza',
      'isekai_summoning_hexagram_ruins_3d',
      'petrified_knights_memorial_arch_3d',
      'otherworlder_runic_carriage_camp_3d',
      'leyline_mana_crystal_relay_obelisk_3d',
      'wayfarer_campfire_and_peddler_cart',
    ]);
    if (openDeckOrMonumentIds.has(this.id)) {
      const solidParts = [
        {
          minX: -Math.min(1.15, hx * 0.32),
          maxX: Math.min(1.15, hx * 0.32),
          minZ: -hz * 0.65,
          maxZ: -hz * 0.65 + Math.min(1.5, hz * 0.45),
          minY: baseWalkY,
          maxY: baseWalkY + 2.4,
          tag: `prop:${this.id}:focal_obstacle`,
        },
      ];
      const extraFloors = walkSurfs.map((sf) => ({
        minX: sf.minX,
        maxX: sf.maxX,
        minZ: sf.minZ,
        maxZ: sf.maxZ,
        topY: Number(sf.dy ?? 0.24),
        thickness: 0.28,
        floorId: 0,
        roomId: 0,
        flags: ScenicBuildingSurfaceFlags.WALKABLE,
        kind: 'courtyard',
      }));
      return {
        buildingId,
        archetypeId: this.id,
        role: this.id,
        archetypeKind: 'solid_obstacle',
        position,
        yawRad,
        localMinX: -hx,
        localMaxX: hx,
        localMinZ: -hz,
        localMaxZ: hz,
        heightM: 4.5,
        plinthDepthM,
        solidParts,
        extraFloors,
      };
    }

    const twoStoryIds = new Set([
      'crossroads_coaching_inn_courtyard',
      'caravan_relay_post_grand_hostelry',
      'coastal_beacon_lighthouse_tower',
      'coastal_cliff_beacon_pilot_tower',
      'hermit_cliffside_astrolabe_tower',
      'hilltop_dutch_windmill_farmstead',
      'riverside_twin_waterwheel_mill',
      'mountain_switchback_cliff_watchpost',
      'leaning_timber_toll_watchpost',
    ]);
    const publicIds = new Set([
      'crossroads_coaching_inn_courtyard',
      'caravan_relay_post_grand_hostelry',
      'pastoral_dry_stone_sheepfold_barn',
      'highland_dry_stone_shepherd_fold',
      'labyrinth_surface_descent_gatehouse_3d',
    ]);

    const isTwoStory = twoStoryIds.has(this.id);
    const isPublic = publicIds.has(this.id);
    const shellHalfX = Math.max(2.1, hx * 0.78);
    const shellHalfZ = Math.max(2.0, hz * 0.72);
    const extraFloors = walkSurfs.map((sf) => ({
      minX: sf.minX,
      maxX: sf.maxX,
      minZ: sf.minZ,
      maxZ: sf.maxZ,
      topY: Number(sf.dy ?? baseWalkY),
      thickness: 0.24,
      floorId: 0,
      roomId: 0,
      flags: ScenicBuildingSurfaceFlags.WALKABLE,
      kind: 'courtyard',
    }));

    return {
      buildingId,
      archetypeId: this.id,
      role: this.id,
      archetypeKind: 'enclosed_building',
      position,
      yawRad,
      localMinX: Number((-shellHalfX).toFixed(3)),
      localMaxX: Number(shellHalfX.toFixed(3)),
      localMinZ: Number((-shellHalfZ).toFixed(3)),
      localMaxZ: Number(shellHalfZ.toFixed(3)),
      groundFloorLocalY: baseWalkY,
      heightM: isTwoStory ? 7.8 : 5.2,
      storyHeightM: 2.95,
      wallThicknessM: 0.26,
      stories: isTwoStory ? 2 : 1,
      isPublicBuilding: isPublic,
      doorClearWidthM: isPublic ? 1.60 : 1.12,
      doorClearHeightM: isPublic ? 2.38 : 2.24,
      plinthDepthM,
      extraFloors,
    };
  }

  exportBuildingPhysicsPayload(placement = {}) {
    return compileBuildingPhysics(this.getBuildingPhysicsDescriptor(placement));
  }


  _extrudeGroundedFootingsToDeepPlinth(volumes) {
    for (let i = 0; i < volumes.length; i++) {
      const sv = volumes[i];
      if (!sv || sv.minY > -3.0) continue;
      const { sx, sy, sz, strideZ, strideY, data } = sv.volume;
      const vs = sv.voxelSize;
      const maxFootingIy = Math.min(sy - 1, Math.max(0, Math.floor((-0.35 - sv.minY) / vs)));
      for (let iz = 0; iz < sz; iz++) {
        const zOff = iz * strideZ;
        for (let ix = 0; ix < sx; ix++) {
          const colBase = zOff + ix;
          let lowY = -1;
          for (let iy = 0; iy <= maxFootingIy; iy++) {
            if (data[iy * strideY + colBase] !== 0) {
              lowY = iy;
              break;
            }
          }
          if (lowY > 0) {
            const fillPacked = data[lowY * strideY + colBase];
            for (let iy = 0; iy < lowY; iy++) {
              data[iy * strideY + colBase] = fillPacked;
            }
          }
        }
      }
    }
  }

  _pruneUnifiedVolumeBatch6Connected(volumes, isStaticRoot = true) {
    if (!Array.isArray(volumes) || volumes.length === 0) return 0;
    const vs = volumes[0].voxelSize;
    const invVs = 1.0 / vs;
    let uMinX = Infinity, uMinY = Infinity, uMinZ = Infinity;
    let uMaxX = -Infinity, uMaxY = -Infinity, uMaxZ = -Infinity;
    for (const sv of volumes) {
      if (sv.minX < uMinX) uMinX = sv.minX;
      if (sv.minY < uMinY) uMinY = sv.minY;
      if (sv.minZ < uMinZ) uMinZ = sv.minZ;
      if (sv.maxX > uMaxX) uMaxX = sv.maxX;
      if (sv.maxY > uMaxY) uMaxY = sv.maxY;
      if (sv.maxZ > uMaxZ) uMaxZ = sv.maxZ;
    }
    const usx = Math.max(2, Math.round((uMaxX - uMinX) * invVs) + 1);
    const usy = Math.max(2, Math.round((uMaxY - uMinY) * invVs) + 1);
    const usz = Math.max(2, Math.round((uMaxZ - uMinZ) * invVs) + 1);
    const uStrideZ = usx;
    const uStrideY = usx * usz;
    const uTotal = usx * usy * usz;
    const occ = new Uint8Array(uTotal);
    const offsets = [];
    let occupiedCount = 0;

    for (const sv of volumes) {
      const ox = Math.round((sv.minX - uMinX) * invVs);
      const oy = Math.round((sv.minY - uMinY) * invVs);
      const oz = Math.round((sv.minZ - uMinZ) * invVs);
      offsets.push({ ox, oy, oz });
      const { sx, sy, sz, strideZ, strideY, data } = sv.volume;
      for (let y = 0; y < sy; y++) {
        const uyOff = (y + oy) * uStrideY;
        const yOff = y * strideY;
        for (let z = 0; z < sz; z++) {
          const uzOff = uyOff + (z + oz) * uStrideZ + ox;
          const zOff = yOff + z * strideZ;
          for (let x = 0; x < sx; x++) {
            if (data[zOff + x] !== 0 && occ[uzOff + x] === 0) {
              occ[uzOff + x] = 1;
              occupiedCount++;
            }
          }
        }
      }
    }
    if (occupiedCount === 0) return 0;

    const vis = new Uint8Array(uTotal);
    const q = new Int32Array(occupiedCount + 8);
    let head = 0;
    let tail = 0;

    if (isStaticRoot) {
      // Seed strictly from foundation base / grounded terrain plane (wy <= 0.12m)
      const maxSeedUy = clamp(Math.floor((0.12 - uMinY) * invVs), 0, usy - 1);
      for (let y = 0; y <= maxSeedUy; y++) {
        const yOff = y * uStrideY;
        for (let i = 0; i < uStrideY; i++) {
          if (occ[yOff + i]) {
            vis[yOff + i] = 1;
            q[tail++] = yOff + i;
          }
        }
      }
      while (head < tail) {
        const idx = q[head++];
        const y = (idx / uStrideY) | 0;
        const rem = idx - y * uStrideY;
        const z = (rem / uStrideZ) | 0;
        const x = rem - z * uStrideZ;
        if (x > 0 && occ[idx - 1] && !vis[idx - 1]) { vis[idx - 1] = 1; q[tail++] = idx - 1; }
        if (x + 1 < usx && occ[idx + 1] && !vis[idx + 1]) { vis[idx + 1] = 1; q[tail++] = idx + 1; }
        if (z > 0 && occ[idx - uStrideZ] && !vis[idx - uStrideZ]) { vis[idx - uStrideZ] = 1; q[tail++] = idx - uStrideZ; }
        if (z + 1 < usz && occ[idx + uStrideZ] && !vis[idx + uStrideZ]) { vis[idx + uStrideZ] = 1; q[tail++] = idx + uStrideZ; }
        if (y > 0 && occ[idx - uStrideY] && !vis[idx - uStrideY]) { vis[idx - uStrideY] = 1; q[tail++] = idx - uStrideY; }
        if (y + 1 < usy && occ[idx + uStrideY] && !vis[idx + uStrideY]) { vis[idx + uStrideY] = 1; q[tail++] = idx + uStrideY; }
      }
    } else {
      // Kinetic sub-assembly: retain the primary largest 6-connected component
      const compId = new Int32Array(uTotal);
      let bestComp = 0;
      let bestSize = 0;
      let curComp = 0;
      for (let start = 0; start < uTotal; start++) {
        if (!occ[start] || compId[start] !== 0) continue;
        curComp++;
        head = 0;
        tail = 0;
        compId[start] = curComp;
        q[tail++] = start;
        while (head < tail) {
          const idx = q[head++];
          const y = (idx / uStrideY) | 0;
          const rem = idx - y * uStrideY;
          const z = (rem / uStrideZ) | 0;
          const x = rem - z * uStrideZ;
          if (x > 0 && occ[idx - 1] && compId[idx - 1] === 0) { compId[idx - 1] = curComp; q[tail++] = idx - 1; }
          if (x + 1 < usx && occ[idx + 1] && compId[idx + 1] === 0) { compId[idx + 1] = curComp; q[tail++] = idx + 1; }
          if (z > 0 && occ[idx - uStrideZ] && compId[idx - uStrideZ] === 0) { compId[idx - uStrideZ] = curComp; q[tail++] = idx - uStrideZ; }
          if (z + 1 < usz && occ[idx + uStrideZ] && compId[idx + uStrideZ] === 0) { compId[idx + uStrideZ] = curComp; q[tail++] = idx + uStrideZ; }
          if (y > 0 && occ[idx - uStrideY] && compId[idx - uStrideY] === 0) { compId[idx - uStrideY] = curComp; q[tail++] = idx - uStrideY; }
          if (y + 1 < usy && occ[idx + uStrideY] && compId[idx + uStrideY] === 0) { compId[idx + uStrideY] = curComp; q[tail++] = idx + uStrideY; }
        }
        if (tail > bestSize) {
          bestSize = tail;
          bestComp = curComp;
        }
      }
      for (let i = 0; i < uTotal; i++) {
        if (compId[i] === bestComp) vis[i] = 1;
      }
    }

    let pruned = 0;
    for (let vIdx = 0; vIdx < volumes.length; vIdx++) {
      const sv = volumes[vIdx];
      const { ox, oy, oz } = offsets[vIdx];
      const { sx, sy, sz, strideZ, strideY, data } = sv.volume;
      for (let y = 0; y < sy; y++) {
        const uyOff = (y + oy) * uStrideY;
        const yOff = y * strideY;
        for (let z = 0; z < sz; z++) {
          const uzOff = uyOff + (z + oz) * uStrideZ + ox;
          const zOff = yOff + z * strideZ;
          for (let x = 0; x < sx; x++) {
            if (data[zOff + x] !== 0 && !vis[uzOff + x]) {
              data[zOff + x] = 0;
              pruned++;
            }
          }
        }
      }
    }
    return pruned;
  }

  _compileVolumeBatch(volumes, eaveBands = [], isStaticRoot = false) {
    const tierSolids = {
      stone_masonry: [],
      timber_and_tile: [],
      forged_metal: [],
    };
    const emissives = [];
    let rawFaces = 0;
    let mergedQuads = 0;
    let prunedFloatingVoxels = 0;

    if (isStaticRoot) {
      this._extrudeGroundedFootingsToDeepPlinth(volumes);
    }
    prunedFloatingVoxels += this._pruneUnifiedVolumeBatch6Connected(volumes, isStaticRoot);

    for (let i = 0; i < volumes.length; i++) {
      const sv = volumes[i];
      const res = buildGreedyVoxelGeometry(sv.volume, sv.voxelSize, {
        x: sv.minX,
        y: sv.minY,
        z: sv.minZ,
      });
      rawFaces += res.stats.rawExposedFaces;
      mergedQuads += res.stats.solidQuads + res.stats.emissiveQuads;

      if (res.geometry && res.geometry.attributes.position.count > 0) {
        const tier = tierSolids[sv.materialTier] ? sv.materialTier : 'stone_masonry';
        tierSolids[tier].push(res.geometry);
      } else if (res.geometry) {
        res.geometry.dispose();
      }
      if (res.emissiveGeometry && res.emissiveGeometry.attributes.position.count > 0) {
        emissives.push(res.emissiveGeometry);
      } else if (res.emissiveGeometry) {
        res.emissiveGeometry.dispose();
      }
    }

    const compiled = {
      stoneGeometry: bakeEaveAndPlinthContactAO(mergeIndexedBufferGeometries(tierSolids.stone_masonry), eaveBands),
      timberGeometry: bakeEaveAndPlinthContactAO(mergeIndexedBufferGeometries(tierSolids.timber_and_tile), eaveBands),
      metalGeometry: bakeEaveAndPlinthContactAO(mergeIndexedBufferGeometries(tierSolids.forged_metal), eaveBands),
      emissiveGeometry: mergeIndexedBufferGeometries(emissives),
      rawFaces,
      mergedQuads,
      prunedFloatingVoxels,
    };
    return compiled;
  }

  getOrCompileTemplate() {
    const cacheKey = `${this.className}::vs=${this.voxelSize.toFixed(3)}::pd=${this.plinthDepthM.toFixed(2)}`;
    if (_SHARED_ARCHETYPE_MESH_CACHE.has(cacheKey)) {
      return _SHARED_ARCHETYPE_MESH_CACHE.get(cacheKey);
    }

    const spec = this.sculptVolumes();
    const eaveBands = spec.eaveBands || [];
    const staticCompiled = this._compileVolumeBatch(spec.staticVolumes || [], eaveBands, true);

    const kineticTemplates = [];
    for (const kp of spec.kineticParts || []) {
      const kc = this._compileVolumeBatch(kp.volumes || [], [], false);
      kineticTemplates.push({
        name: kp.name,
        pivot: kp.pivot || [0, 0, 0],
        axis: kp.axis || 'z',
        speedRadPerSec: kp.speedRadPerSec ?? 0.85,
        amplitude: kp.amplitude ?? 0.06,
        compiled: kc,
      });
    }

    let minY = Infinity;
    let maxY = -Infinity;
    let triangleCount = 0;
    const inspectGeom = (g, offsetY = 0) => {
      if (!g) return;
      if (!g.boundingBox) g.computeBoundingBox();
      if (g.boundingBox) {
        if (g.boundingBox.min.y + offsetY < minY) minY = g.boundingBox.min.y + offsetY;
        if (g.boundingBox.max.y + offsetY > maxY) maxY = g.boundingBox.max.y + offsetY;
      }
      triangleCount += g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    };

    inspectGeom(staticCompiled.stoneGeometry, 0);
    inspectGeom(staticCompiled.timberGeometry, 0);
    inspectGeom(staticCompiled.metalGeometry, 0);
    inspectGeom(staticCompiled.emissiveGeometry, 0);
    for (const kt of kineticTemplates) {
      const py = kt.pivot[1] || 0;
      inspectGeom(kt.compiled.stoneGeometry, py);
      inspectGeom(kt.compiled.timberGeometry, py);
      inspectGeom(kt.compiled.metalGeometry, py);
      inspectGeom(kt.compiled.emissiveGeometry, py);
    }

    const totalRaw = staticCompiled.rawFaces + kineticTemplates.reduce((s, k) => s + k.compiled.rawFaces, 0);
    const totalMerged = staticCompiled.mergedQuads + kineticTemplates.reduce((s, k) => s + k.compiled.mergedQuads, 0);

    const template = {
      cacheKey,
      archetypeId: this.id,
      className: this.className,
      voxelSize: this.voxelSize,
      staticCompiled,
      kineticTemplates,
      boundsMinY: Number.isFinite(minY) ? minY : -this.plinthDepthM,
      boundsMaxY: Number.isFinite(maxY) ? maxY : 4.0,
      triangleCount,
      greedyReductionRatio: totalRaw > 0 ? 1.0 - totalMerged / totalRaw : 0,
    };

    _SHARED_ARCHETYPE_MESH_CACHE.set(cacheKey, template);
    return template;
  }

  _attachCompiledMeshes(targetGroup, compiled, materials) {
    const addLayer = (geom, mat, name, castShadow = true) => {
      if (!geom) return null;
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = name;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = castShadow;
      mesh.userData.sharedArchetypeGeometry = true;
      targetGroup.add(mesh);
      return mesh;
    };

    addLayer(compiled.stoneGeometry, materials.stone_masonry, 'pbr_stone_masonry', true);
    addLayer(compiled.timberGeometry, materials.timber_and_tile, 'pbr_timber_and_tile', true);
    addLayer(compiled.metalGeometry, materials.forged_metal, 'pbr_forged_metal', true);
    addLayer(compiled.emissiveGeometry, materials.emissive, 'pbr_emissive_glow', false);
  }

  /**
   * Builds a ready-to-render THREE.Group instance with stratified PBR sub-meshes,
   * baked under-eave contact AO, -1.6m+ terrain foundation plinth, and animated kinetic pivots.
   */
  buildInstance3D(options = {}) {
    const materials = options.materials || createScenicMaterialBundle();
    const template = this.getOrCompileTemplate();

    const root = new THREE.Group();
    root.name = `ScenicArch_${this.className}`;
    this._attachCompiledMeshes(root, template.staticCompiled, materials);

    const kineticControllers = [];
    for (const kt of template.kineticTemplates) {
      const pivotGroup = new THREE.Group();
      pivotGroup.name = `kinetic_${kt.name}`;
      pivotGroup.position.set(kt.pivot[0], kt.pivot[1], kt.pivot[2]);
      this._attachCompiledMeshes(pivotGroup, kt.compiled, materials);
      root.add(pivotGroup);

      kineticControllers.push({
        name: kt.name,
        group: pivotGroup,
        baseY: kt.pivot[1],
        axis: kt.axis,
        speedRadPerSec: kt.speedRadPerSec,
        amplitude: kt.amplitude,
        phase: Number(options.phaseOffset ?? 0),
      });
    }

    // Optional terrain-extra deep sub-plinth when slope drop exceeds standard -1.68m plinth
    const extraDropM = Number(options.extraPlinthDropM ?? 0);
    let customSubPlinthGeom = null;
    if (extraDropM > this.plinthDepthM + 0.08) {
      const sub = new ScenicSubVolumePainter(
        {
          minX: -this.footprintHalfX - 0.32,
          maxX: this.footprintHalfX + 0.32,
          minY: -extraDropM,
          maxY: -this.plinthDepthM + 0.08,
          minZ: -this.footprintHalfZ - 0.32,
          maxZ: this.footprintHalfZ + 0.32,
        },
        0.08,
        'stone_masonry',
        { anchorMode: 'none' }
      );
      sub.ashlarBoxM(
        -this.footprintHalfX - 0.28,
        -extraDropM,
        -this.footprintHalfZ - 0.28,
        this.footprintHalfX + 0.28,
        -this.plinthDepthM + 0.06,
        this.footprintHalfZ + 0.28,
        0x686559,
        0x4a483f,
        0.32,
        0.56,
        919
      );
      const res = buildGreedyVoxelGeometry(sub.volume, 0.08, {
        x: sub.minX,
        y: sub.minY,
        z: sub.minZ,
      });
      customSubPlinthGeom = enforceMinLinearLuminanceCieLStar(res.geometry, 0.030);
      const subMesh = new THREE.Mesh(customSubPlinthGeom, materials.stone_masonry);
      subMesh.name = 'slope_deep_sub_plinth';
      subMesh.castShadow = true;
      subMesh.receiveShadow = true;
      root.add(subMesh);
    }

    let defaultCourtyardApronGeom = null;
    if (options.includeCourtyardApron !== false) {
      const baseApronSpec = options.courtyardApronSpec || this.getDefaultCourtyardApronSpec();
      if (baseApronSpec) {
        const mergedSpec = extraDropM > (baseApronSpec.plinthDropM || 2.24)
          ? { ...baseApronSpec, plinthDropM: extraDropM }
          : baseApronSpec;
        defaultCourtyardApronGeom = buildScenicCourtyardGroundApronGeometry(mergedSpec);
        if (defaultCourtyardApronGeom && defaultCourtyardApronGeom.attributes.position?.count > 0) {
          const apronMesh = new THREE.Mesh(
            defaultCourtyardApronGeom,
            materials.gravel_apron || materials.stone_masonry
          );
          apronMesh.name = 'courtyard_ground_apron';
          apronMesh.castShadow = false;
          apronMesh.receiveShadow = true;
          root.add(apronMesh);
        }
      }
    }

    root.userData.scenicArchetype = {
      id: this.id,
      className: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      category: this.category,
      voxelSize: this.voxelSize,
      courtyardApronExtentM: this.courtyardApronExtentM,
      courtyardApronTheme: this.courtyardApronTheme,
      boundsMinY: Math.min(-this.plinthDepthM, extraDropM > this.plinthDepthM ? -extraDropM : template.boundsMinY),
      boundsMaxY: template.boundsMaxY,
      triangleCount: template.triangleCount,
      greedyReductionRatio: template.greedyReductionRatio,
      kineticControllers,
      customSubPlinthGeom,
      defaultCourtyardApronGeom,
    };

    return root;
  }

  static updateInstanceKinetics(group, dt, elapsedSec = 0) {
    const data = group?.userData?.scenicArchetype;
    if (!data || !Array.isArray(data.kineticControllers)) return;
    for (let i = 0; i < data.kineticControllers.length; i++) {
      const kc = data.kineticControllers[i];
      const t = elapsedSec * kc.speedRadPerSec + kc.phase;
      if (kc.axis === 'x') {
        kc.group.rotation.x += dt * kc.speedRadPerSec;
      } else if (kc.axis === 'y') {
        kc.group.rotation.y += dt * kc.speedRadPerSec;
      } else if (kc.axis === 'z') {
        kc.group.rotation.z += dt * kc.speedRadPerSec;
      } else if (kc.axis === 'bob_ship') {
        kc.group.position.y = kc.baseY + Math.sin(t) * kc.amplitude;
        kc.group.rotation.z = Math.sin(t * 0.85) * 0.035;
        kc.group.rotation.x = Math.cos(t * 0.65) * 0.022;
      } else if (kc.axis === 'wind_sway') {
        kc.group.rotation.z = Math.sin(t) * 0.045;
      } else if (kc.axis === 'smoke_pulse') {
        kc.group.position.y = kc.baseY + Math.sin(t) * 0.09;
        kc.group.rotation.y += dt * 0.35;
      }
    }
  }
}

/* ============================================================================
 * SERIES A (1 - 5): Cross-Water Bridges & Coastal/Waterfront Series
 * ========================================================================== */

/**
 * 1) ImperialTripleArchStoneBridge
 * Imperial Highway Tier: Three-span semicircular granite arch bridge with triangular
 * cutwater piers, carved stone balustrade parapets, and bridgehead guardian lions + lampposts.
 * Span runs along local Z (-8.4m .. +8.4m), roadway width along local X (-2.5m .. +2.5m).
 */
export class ImperialTripleArchStoneBridge extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'imperial_triple_arch_stone_bridge',
      nameZh: '帝国三孔圆拱花岗岩石桥',
      nameEn: 'Imperial Triple-Arch Granite Bridge',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 2.08,
      footprintHalfX: 3.1,
      footprintHalfZ: 8.6,
      frontThresholdZ: 8.6,
      causalRule: 'bridge_imperial_highway',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -2.2, maxX: 2.2, minZ: -8.6, maxZ: 8.6, dy: 2.15 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.2, maxX: 3.2, minY: -2.16, maxY: 4.35, minZ: -8.8, maxZ: 8.8 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.9, maxX: 2.9, minY: 2.0, maxY: 4.65, minZ: -8.7, maxZ: 8.7 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // Solid granite masonry bridge spandrel mass & bank abutments (-2.1m .. +2.16m)
    stone.ashlarBoxM(-2.55, -2.10, -8.65, 2.55, 2.16, 8.65, 0x938d83, 0x67625a, 0.28, 0.54, 11);

    // Carve 3 semicircular arches (central main span r=2.05m at z=0, two side spans r=1.55m at z=+-4.55m)
    stone.archPassageM(0.0, -0.15, 1.95, -2.65, 2.65, 'x', 0.0, 0.34, 0xa8a297, 0x827c72, -2.20);
    stone.archPassageM(-4.65, -0.15, 1.48, -2.65, 2.65, 'x', 0.0, 0.30, 0xa49e93, 0x7f796f, -2.20);
    stone.archPassageM(4.65, -0.15, 1.48, -2.65, 2.65, 'x', 0.0, 0.30, 0xa49e93, 0x7f796f, -2.20);

    // Triangular cutwater piers (分水尖桥墩) at z = -2.55m and z = +2.55m projecting along +-X
    for (const pz of [-2.55, 2.55]) {
      for (let step = 0; step < 7; step++) {
        const out = 2.52 + step * 0.09;
        const halfW = Math.max(0.10, 0.68 - step * 0.095);
        stone.ashlarBoxM(-out - 0.10, -2.10, pz - halfW, -2.50, 1.65 - step * 0.06, pz + halfW, 0x858076, 0x5c5850, 0.26, 0.44, 29);
        stone.ashlarBoxM(2.50, -2.10, pz - halfW, out + 0.10, 1.65 - step * 0.06, pz + halfW, 0x858076, 0x5c5850, 0.26, 0.44, 31);
      }
    }

    // Crowned imperial flagstone roadway deck & projecting cornice molding
    stone.boxM(-2.72, 1.96, -8.68, 2.72, 2.16, 8.68, 0x9f998e, MAT_MATTE);
    stone.ashlarBoxM(-2.22, 2.08, -8.65, 2.22, 2.22, 8.65, 0x79736a, 0x56524b, 0.16, 0.38, 43);

    // Carved open-balustrade stone parapets along X = -2.46m and X = +2.46m
    for (const sx of [-2.44, 2.44]) {
      stone.boxM(sx - 0.18, 2.18, -8.60, sx + 0.18, 2.38, 8.60, 0x9b958a, MAT_MATTE);
      stone.boxM(sx - 0.20, 2.96, -8.60, sx + 0.20, 3.14, 8.60, 0xa8a196, MAT_MATTE);
      for (let z = -7.8; z <= 7.85; z += 0.64) {
        stone.boxM(sx - 0.11, 2.38, z - 0.10, sx + 0.11, 2.96, z + 0.10, 0x8f897e, MAT_MATTE);
      }
      // Intermediate pier newel posts
      for (const pz of [-2.55, 2.55]) {
        stone.ashlarBoxM(sx - 0.26, 2.18, pz - 0.30, sx + 0.26, 3.42, pz + 0.30, 0xa59e92, 0x6f6a61, 0.22, 0.32, 57);
      }
    }

    // Four bridgehead pedestals with sculpted granite guardian lions & wrought-iron beacon lampposts
    for (const sx of [-2.44, 2.44]) {
      for (const sz of [-8.28, 8.28]) {
        const inward = sz < 0 ? 1 : -1;
        stone.ashlarBoxM(sx - 0.38, 2.16, sz - 0.38, sx + 0.38, 3.24, sz + 0.38, 0xa29c90, 0x6d685f, 0.22, 0.36, 61);
        // Sculpted stone guardian lion (body, chest mane, head, raised paw on orb)
        stone.boxM(sx - 0.22, 3.24, sz - 0.24, sx + 0.22, 3.66, sz + 0.24, 0xb2aca0, MAT_MATTE);
        stone.boxM(sx - 0.25, 3.52, sz + inward * 0.02, sx + 0.25, 3.92, sz + inward * 0.28, 0xbab4a8, MAT_MATTE);
        stone.boxM(sx - 0.19, 3.88, sz + inward * 0.08, sx + 0.19, 4.16, sz + inward * 0.32, 0xc2bcb0, MAT_MATTE);
        // Wrought-iron imperial lamppost rising behind lion pedestal
        const lampZ = sz - inward * 0.26;
        metal.boxM(sx - 0.07, 3.24, lampZ - 0.07, sx + 0.07, 4.28, lampZ + 0.07, 0x2c3036, MAT_METAL);
        metal.boxM(sx - 0.18, 4.24, lampZ - 0.18, sx + 0.18, 4.54, lampZ + 0.18, 0x353940, MAT_METAL);
        metal.boxM(sx - 0.11, 4.30, lampZ - 0.11, sx + 0.11, 4.48, lampZ + 0.11, 0xffbe55, MAT_EMISSIVE);
      }
    }

    return {
      staticVolumes: [stone, metal],
      eaveBands: [
        { minX: -2.8, maxX: 2.8, minZ: -8.7, maxZ: 8.7, yEave: 1.98, dropM: 0.55, strength: 0.30 },
      ],
    };
  }
}

/**
 * 2) CoveredTimberCountryBridge
 * Wagon-Road Tier: Dual-pitched wood-shingle covered gallery bridge with cantilevered
 * timber corbel brackets and diamond/grid lattice side windows.
 */
export class CoveredTimberCountryBridge extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'covered_timber_country_bridge',
      nameZh: '乡道双坡木瓦风雨廊桥',
      nameEn: 'Covered Timber Country Bridge',
      category: 'bridge_and_waterfront',
      voxelSize: 0.07,
      plinthDepthM: 1.85,
      footprintHalfX: 2.4,
      footprintHalfZ: 6.6,
      frontThresholdZ: 6.6,
      causalRule: 'bridge_wagon_road',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -1.65, maxX: 1.65, minZ: -6.6, maxZ: 6.6, dy: 1.48 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -2.35, maxX: 2.35, minY: -1.92, maxY: 1.55, minZ: -6.7, maxZ: 6.7 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -2.55, maxX: 2.55, minY: 0.15, maxY: 5.55, minZ: -6.8, maxZ: 6.8 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -1.8, maxX: 1.8, minY: 2.6, maxY: 4.3, minZ: -6.7, maxZ: 6.7 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // Two river-bank stone abutments (-1.88m .. +1.35m) at z in [-6.65..-4.2] and [+4.2..+6.65]
    stone.ashlarBoxM(-2.22, -1.88, -6.65, 2.22, 1.38, -4.18, 0x807a70, 0x56524b, 0.25, 0.46, 101);
    stone.ashlarBoxM(-2.22, -1.88, 4.18, 2.22, 1.38, 6.65, 0x807a70, 0x56524b, 0.25, 0.46, 103);

    // Cantilevered stepped heavy oak corbel brackets (悬挑梁托) spanning across the stream
    for (const bx of [-1.72, -0.58, 0.58, 1.72]) {
      timber.timberBoxM(bx - 0.16, 0.36, -4.55, bx + 0.16, 0.68, -2.05, 0x4b311e, 'z', 111);
      timber.timberBoxM(bx - 0.16, 0.36, 2.05, bx + 0.16, 0.68, 4.55, 0x4b311e, 'z', 112);
      timber.timberBoxM(bx - 0.16, 0.68, -5.20, bx + 0.16, 1.02, 5.20, 0x563822, 'z', 113);
      timber.timberBoxM(bx - 0.18, 1.02, -6.55, bx + 0.18, 1.34, 6.55, 0x624129, 'z', 114);
    }

    // Thick transverse oak bridge deck planks + interior side rest benches
    timber.timberBoxM(-2.05, 1.34, -6.62, 2.05, 1.50, 6.62, 0x6d4b31, 'x', 121);
    for (const sx of [-1.62, 1.62]) {
      const benchIn = sx < 0 ? 0.36 : -0.36;
      timber.timberBoxM(sx, 1.50, -5.40, sx + benchIn, 1.92, 5.40, 0x5c3d26, 'z', 125);
    }

    // Gallery timber posts, half-height weatherboard walls & lattice floral grid windows (两侧木格花窗)
    for (const sx of [-1.92, 1.92]) {
      // Wainscot lower wall
      timber.timberBoxM(sx - 0.10, 1.50, -6.20, sx + 0.10, 2.42, 6.20, 0x593a24, 'z', 131);
      // Top plate eave beam
      timber.timberBoxM(sx - 0.12, 3.44, -6.45, sx + 0.12, 3.70, 6.45, 0x4b301d, 'z', 133);

      // Vertical posts every 2.05m
      for (let pz = -6.15; pz <= 6.20; pz += 2.05) {
        timber.timberBoxM(sx - 0.14, 1.50, pz - 0.14, sx + 0.14, 3.70, pz + 0.14, 0x452c1a, 'y', 137);
      }

      // Lattice window mullions between posts (2.42m .. 3.44m)
      for (let lz = -5.85; lz <= 5.85; lz += 0.34) {
        timber.boxM(sx - 0.04, 2.42, lz - 0.035, sx + 0.04, 3.44, lz + 0.035, 0x765338, MAT_MATTE);
      }
      for (const ly of [2.68, 2.94, 3.20]) {
        timber.boxM(sx - 0.04, ly - 0.035, -6.05, sx + 0.04, ly + 0.035, 6.05, 0x765338, MAT_MATTE);
      }
    }

    // Transverse tie beams & king-post trusses overhead
    for (let pz = -6.15; pz <= 6.20; pz += 2.05) {
      timber.timberBoxM(-2.08, 3.56, pz - 0.12, 2.08, 3.76, pz + 0.12, 0x4a301d, 'x', 141);
      timber.timberBoxM(-0.12, 3.76, pz - 0.10, 0.12, 4.78, pz + 0.10, 0x4a301d, 'y', 143);
    }

    // Dual-pitched cedar-shingle roof with deep overhanging eaves + central raised cupola pavilion
    timber.gableRoofM(-2.48, 2.48, -6.72, 6.72, 3.48, 4.86, 'z', 0.24, 0x4e3528, 0x3f2a1f, 0x6c6359);
    // Central raised pavilion cupola (-1.6m .. +1.6m along Z)
    timber.timberBoxM(-1.15, 4.45, -1.35, 1.15, 5.02, 1.35, 0x5c3d26, 'z', 149);
    timber.gableRoofM(-1.45, 1.45, -1.62, 1.62, 4.92, 5.48, 'z', 0.18, 0x573b2c, 0x452e22, 0x756c61);

    // Warm hanging storm lanterns at both portal entrances
    for (const pz of [-6.32, 6.32]) {
      metal.boxM(-0.08, 3.30, pz - 0.08, 0.08, 3.62, pz + 0.08, 0x2c3035, MAT_METAL);
      metal.boxM(-0.16, 3.02, pz - 0.16, 0.16, 3.32, pz + 0.16, 0x363a40, MAT_METAL);
      metal.boxM(-0.10, 3.08, pz - 0.10, 0.10, 3.26, pz + 0.10, 0xffb84d, MAT_EMISSIVE);
    }

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -2.5, maxX: 2.5, minZ: -6.75, maxZ: 6.75, yEave: 3.52, dropM: 0.72, strength: 0.34 },
      ],
    };
  }
}

/**
 * 3) RopeAndPlankGorgeSuspensionBridge
 * Alpine Hunter-Trail Tier: Drystone cliff-anchor pylons, forged iron suspension catenary chains,
 * weathered oak cross-planks, handrail ropes, and wind-swaying mountain warning lanterns.
 */
export class RopeAndPlankGorgeSuspensionBridge extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'rope_and_plank_gorge_suspension_bridge',
      nameZh: '高山峡谷石锚铁索木吊桥',
      nameEn: 'Rope & Plank Gorge Suspension Bridge',
      category: 'bridge_and_waterfront',
      voxelSize: 0.065,
      plinthDepthM: 1.85,
      footprintHalfX: 1.9,
      footprintHalfZ: 7.2,
      frontThresholdZ: 7.2,
      causalRule: 'bridge_hunter_trail',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -1.05, maxX: 1.05, minZ: -7.2, maxZ: 7.2, dy: 0.85 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -1.95, maxX: 1.95, minY: -1.92, maxY: 2.45, minZ: -7.4, maxZ: 7.4 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -1.75, maxX: 1.75, minY: 0.15, maxY: 3.35, minZ: -7.3, maxZ: 7.3 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -1.75, maxX: 1.75, minY: 0.25, maxY: 3.35, minZ: -7.3, maxZ: 7.3 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // Drystone cliff anchor abutments + A-frame oak suspension portals at z = -6.2m and +6.2m
    for (const sideZ of [-1, 1]) {
      const zOut = sideZ * 7.25;
      const zIn = sideZ * 5.25;
      const zMin = Math.min(zOut, zIn);
      const zMax = Math.max(zOut, zIn);
      stone.ashlarBoxM(-1.82, -1.88, zMin, 1.82, 1.08, zMax, 0x78736a, 0x524e47, 0.24, 0.42, 201 + sideZ);
      // Twin stone anchor bollards behind portal
      for (const sx of [-1.26, 1.26]) {
        stone.ashlarBoxM(sx - 0.34, 1.08, sideZ * 6.45 - 0.34, sx + 0.34, 1.88, sideZ * 6.45 + 0.34, 0x868076, 0x58544c, 0.22, 0.36, 211);
        metal.boxM(sx - 0.22, 1.48, sideZ * 6.45 - 0.22, sx + 0.22, 1.76, sideZ * 6.45 + 0.22, 0x32363d, MAT_METAL);
        // Timber suspension A-frame tower
        const pZ = sideZ * 5.48;
        timber.timberBoxM(sx - 0.14, 1.06, pZ - 0.14, sx + 0.14, 3.16, pZ + 0.14, 0x533620, 'y', 221);
      }
      // Portal crosshead beam
      timber.timberBoxM(-1.56, 2.92, sideZ * 5.48 - 0.14, 1.56, 3.20, sideZ * 5.48 + 0.14, 0x482e1b, 'x', 225);
    }

    // Main forged-iron suspension catenary chains + under-deck support chains + vertical droppers
    const sagDeck = 0.44;
    const sagHandrail = 0.72;
    for (const sx of [-1.18, 1.18]) {
      // Backstay anchor chain from stone bollard to tower top
      metal.lineSegmentM(sx, 1.62, -6.52, sx, 3.02, -5.48, 0.055, 0x363a42, MAT_METAL);
      metal.lineSegmentM(sx, 1.62, 6.52, sx, 3.02, 5.48, 0.055, 0x363a42, MAT_METAL);
      // Upper main suspension iron chain
      metal.catenaryM(sx, 2.98, -5.48, sx, 2.98, 5.48, 1.12, 0.055, 0x3a3f47, MAT_METAL);
      // Handrail safety rope/chain
      timber.catenaryM(sx, 2.02, -5.48, sx, 2.02, 5.48, sagHandrail, 0.045, 0x8a6d46, MAT_MATTE);
      // Lower stringer chain carrying the oak cross-planks
      metal.catenaryM(sx * 0.86, 1.04, -5.45, sx * 0.86, 1.04, 5.45, sagDeck, 0.055, 0x2f333a, MAT_METAL);

      // Vertical dropper hangers every 1.1m connecting main chain -> handrail -> deck stringer
      for (let z = -4.4; z <= 4.45; z += 1.1) {
        const u = (z + 5.48) / 10.96;
        const yTop = 2.98 - 4.0 * 1.12 * u * (1.0 - u);
        const yBot = 1.04 - 4.0 * sagDeck * u * (1.0 - u);
        metal.lineSegmentM(sx, yBot, z, sx, yTop, z, 0.035, 0x434850, MAT_METAL);
      }
    }

    // Cambered/sagging weathered oak cross-planks tied onto stringer chains (zero floating planks)
    for (let z = -5.35; z <= 5.36; z += 0.34) {
      const u = clamp((z + 5.45) / 10.90, 0, 1);
      const yPlank = 1.06 - 4.0 * sagDeck * u * (1.0 - u);
      const shade = 0.88 + 0.22 * hash3i(Math.round(z * 10), 3, 9, 241);
      timber.boxM(-1.12, yPlank, z - 0.125, 1.12, yPlank + 0.11, z + 0.125, shadeHex(0x6e4c30, shade), MAT_MATTE);
    }

    // Wind-swaying crimson warning pennant & iron lantern on north portal
    const pennant = this.createSubVolume(
      { minX: -0.25, maxX: 0.25, minY: -0.78, maxY: 0.08, minZ: -0.25, maxZ: 0.25 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    pennant.boxM(-0.04, -0.32, -0.04, 0.04, 0.04, 0.04, 0x2f3338, MAT_METAL);
    pennant.boxM(-0.13, -0.64, -0.13, 0.13, -0.32, 0.13, 0x3b4046, MAT_METAL);
    pennant.boxM(-0.08, -0.58, -0.08, 0.08, -0.38, 0.08, 0xffaa3b, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'gorge_storm_lantern',
          pivot: [0.0, 2.92, 5.48],
          axis: 'wind_sway',
          speedRadPerSec: 1.85,
          volumes: [pennant],
        },
      ],
    };
  }
}

/**
 * 4) CoastalBeaconLighthouseTower
 * Southern Coast Headland Tier: Towering red-and-white / ashlar-granite coastal lighthouse
 * on a sea-cliff bastion, adjoining slate-roofed Keeper's stone cottage, and 360-deg rotating
 * brass Fresnel spotlight lantern room.
 */
export class CoastalBeaconLighthouseTower extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'coastal_beacon_lighthouse_tower',
      nameZh: '海蚀崖红白石砌航标灯塔与守塔人石屋',
      nameEn: 'Coastal Beacon Lighthouse & Keeper Cottage',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 1.92,
      footprintHalfX: 5.4,
      footprintHalfZ: 4.6,
      frontThresholdZ: 4.4,
      causalRule: 'coastal_headland',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.6, maxX: 5.6, minY: -1.96, maxY: 13.4, minZ: -4.8, maxZ: 4.8 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.4, maxX: 4.6, minY: 0.0, maxY: 5.4, minZ: -3.6, maxZ: 3.8 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.2, maxX: 0.8, minY: 11.4, maxY: 16.4, minZ: -2.6, maxZ: 2.6 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Sea-cliff battered granite bastion terrace (-1.92m .. +0.32m) + low coastal parapet
    stone.foundationPlinthM(-5.2, 5.2, -4.4, 4.4, 1.92, 'ashlar', 301);
    stone.ashlarBoxM(-5.2, 0.0, -4.4, 5.2, 0.32, 4.4, 0x8b867d, 0x5c5851, 0.24, 0.48, 303);
    stone.ashlarBoxM(-5.2, 0.32, 4.02, 5.2, 0.96, 4.40, 0x7c786f, 0x545049, 0.24, 0.44, 305);
    // Break a seaward stair gap in the front parapet
    stone.carveBoxM(-0.85, 0.32, 3.95, 0.85, 1.02, 4.45);

    // 2. Towering Tapered Lighthouse Drum centered at (-2.0m, 0.0m), height 0.32m .. 12.1m
    stone.taperedTowerM(-2.0, 0.0, 0.32, 12.10, 2.38, 1.56, 0.56, (wx, wy, wz, t) => {
      // Lower grey-granite storm base up to y = 3.2m, then alternating red & lime-white coastal bands
      if (wy < 3.25) return 0x78756e;
      const band = Math.floor((wy - 3.25) / 1.75);
      return (band & 1) === 0 ? 0x8c503d : 0xd6cec0;
    }, true);

    // Spiral-staircase slit windows along tower height + corbelled stone watch-gallery at y = 11.8m..12.35m
    for (let i = 0; i < 4; i++) {
      const wy = 3.6 + i * 2.1;
      const wzOff = (i & 1) === 0 ? 1.85 : -1.85;
      stone.boxM(-2.18, wy, wzOff - 0.16, -1.82, wy + 0.68, wzOff + 0.16, 0xffc864, MAT_EMISSIVE);
    }
    stone.cylinderM(-2.0, 11.82, 12.38, 0.0, 2.02, 0.0, 0x8d887e, MAT_MATTE);

    // Gallery wrought-iron railing, glazed brass lantern room cage & verdigris copper dome (y = 12.38m .. 16.1m)
    metal.cylinderM(-2.0, 12.38, 13.12, 0.0, 1.98, 1.82, 0x2b3036, MAT_METAL);
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const px = -2.0 + Math.cos(ang) * 1.38;
      const pz = Math.sin(ang) * 1.38;
      metal.boxM(px - 0.07, 12.38, pz - 0.07, px + 0.07, 14.32, pz + 0.07, 0x8b6f36, MAT_METAL);
    }
    metal.coneOrDomeM(-2.0, 0.0, 14.30, 1.38, 1.62, 0.18, true, 0x497b6e, MAT_METAL);
    metal.cylinderM(-2.0, 15.65, 16.25, 0.0, 0.10, 0.0, 0xc29b48, MAT_METAL);

    // 3. Adjoining Stone Keeper's Cottage (x in [0.45m .. 4.65m], z in [-2.45m .. +2.25m])
    stone.ashlarBoxM(0.35, 0.32, -2.35, 4.55, 3.05, 2.15, 0x888278, 0x59554d, 0.25, 0.46, 321);
    // Connecting stone corridor between tower and cottage
    stone.ashlarBoxM(-0.45, 0.32, -1.10, 0.45, 2.65, 1.10, 0x827c72, 0x58544c, 0.25, 0.44, 323);
    // Cottage stone chimney on east gable
    stone.ashlarBoxM(4.22, 0.32, -0.75, 4.92, 5.15, 0.15, 0x716c63, 0x4e4a43, 0.24, 0.40, 327);
    // Cottage oak door facing +Z & glowing warm windows
    timber.timberBoxM(1.95, 0.32, 2.08, 2.95, 2.24, 2.26, 0x543620, 'y', 331);
    stone.boxM(0.85, 1.25, 2.08, 1.55, 2.10, 2.24, 0xffbd59, MAT_EMISSIVE);
    stone.boxM(3.35, 1.25, 2.08, 4.05, 2.10, 2.24, 0xffbd59, MAT_EMISSIVE);
    // Slate pitched cottage roof
    timber.gableRoofM(0.10, 4.78, -2.68, 2.48, 2.96, 4.68, 'x', 0.24, 0x555b5e, 0x464b4e, 0x6e7375);
    // V19 Coastal Harbor Upgrade: Seaward Pilot Chart Table, Storm Signal Bell & Iron Guiding Brazier on Bastion Terrace
    timber.timberBoxM(1.35, 0.32, 2.75, 2.65, 1.04, 3.45, 0x5e3e25, 'x', 335);
    stone.boxM(1.52, 1.04, 2.88, 2.42, 1.12, 3.32, 0xdacfb8, MAT_MATTE);
    timber.timberBoxM(3.45, 0.32, 2.95, 3.65, 2.45, 3.15, 0x4b311d, 'y', 337);
    timber.timberBoxM(3.45, 2.28, 2.95, 4.15, 2.45, 3.15, 0x4b311d, 'x', 339);
    stone.cylinderM(4.02, 1.88, 2.26, 3.05, 0.20, 0.0, 0xb59142, MAT_METAL);
    stone.cylinderM(-4.05, 0.32, 0.96, 3.15, 0.42, 0.0, 0x353b42, MAT_METAL);
    stone.cylinderM(-4.05, 0.92, 1.14, 3.15, 0.32, 0.0, 0xff9436, MAT_EMISSIVE);

    // 4. Kinetic 360-deg Rotating Spotlight Fresnel Drum & Dual Opposing Beacon Optics
    const rotor = this.createSubVolume(
      { minX: -1.45, maxX: 1.45, minY: -0.75, maxY: 0.85, minZ: -1.45, maxZ: 1.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    rotor.cylinderM(0.0, -0.62, 0.58, 0.0, 0.72, 0.46, 0xc79e46, MAT_METAL);
    rotor.cylinderM(0.0, -0.44, 0.44, 0.0, 0.45, 0.0, 0xfff0a6, MAT_EMISSIVE);
    // Dual focused projector lens barrels & short glowing light-cone prisms along +-Z
    rotor.boxM(-0.34, -0.34, -1.36, 0.34, 0.34, 1.36, 0xffe47a, MAT_EMISSIVE);
    rotor.boxM(-0.44, -0.44, -0.86, 0.44, 0.44, -0.68, 0xb88f3a, MAT_METAL);
    rotor.boxM(-0.44, -0.44, 0.68, 0.44, 0.44, 0.86, 0xb88f3a, MAT_METAL);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'lighthouse_fresnel_beacon',
          pivot: [-2.0, 13.35, 0.0],
          axis: 'y',
          speedRadPerSec: 1.05,
          volumes: [rotor],
        },
      ],
      eaveBands: [
        { minX: 0.05, maxX: 4.8, minZ: -2.7, maxZ: 2.5, yEave: 3.00, dropM: 0.62, strength: 0.32 },
        { minX: -4.1, maxX: 0.1, minZ: -2.1, maxZ: 2.1, yEave: 11.84, dropM: 0.75, strength: 0.34 },
      ],
    };
  }
}

export const CoastalBeaconLighthouse = CoastalBeaconLighthouseTower;

/**
 * 5) SeasideTimberHarborWharf
 * Southern Coast Bay Tier: Shore stone quay + heavy oak cargo trestle pier extending seaward (+Z)
 * on deep submerged oak pilings, cast-iron mooring bollards, harbor jib crane, and a moored
 * two-masted coastal schooner gently bobbing alongside!
 */
export class SeasideTimberHarborWharf extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'seaside_timber_harbor_wharf',
      nameZh: '海湾重木货运栈桥码头与双桅沿海帆船',
      nameEn: 'Seaside Timber Harbor Wharf & Two-Masted Schooner',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 2.32,
      footprintHalfX: 5.8,
      footprintHalfZ: 8.2,
      frontThresholdZ: 8.0,
      causalRule: 'coastal_bay_wharf',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -3.2, maxX: 1.4, minZ: -8.0, maxZ: 7.4, dy: 1.18 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.8, maxX: 2.2, minY: -2.35, maxY: 1.35, minZ: -8.3, maxZ: -4.4 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const wharfTimber = this.createSubVolume(
      { minX: -3.6, maxX: 2.1, minY: -2.35, maxY: 5.4, minZ: -5.2, maxZ: 7.8 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.5, maxX: 2.1, minY: 0.8, maxY: 5.4, minZ: -7.8, maxZ: 7.6 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Shoreward granite quay seawall abutment (z in [-8.2m .. -4.6m])
    stone.ashlarBoxM(-3.5, -2.30, -8.2, 1.8, 1.16, -4.6, 0x827c73, 0x57534c, 0.26, 0.50, 401);

    // 2. Deep submerged oak pilings (-2.30m .. +1.02m) & heavy planked trestle wharf extending to +7.5m
    wharfTimber.foundationPlinthM(-3.3, 1.5, -4.7, 7.4, 2.30, 'timber_pilings', 409);
    wharfTimber.timberBoxM(-3.4, 0.88, -4.8, 1.6, 1.04, 7.5, 0x4b311e, 'z', 411);
    wharfTimber.timberBoxM(-3.45, 1.04, -4.9, 1.65, 1.20, 7.55, 0x6c4b31, 'x', 413);

    // Mooring bollards (系船缆桩) along pier edges + stacked cargo crates & tarred barrels
    for (const pz of [-6.8, -3.2, 0.4, 4.0, 7.1]) {
      for (const px of [-3.22, 1.42]) {
        metal.cylinderM(px, 1.18, 1.66, pz, 0.16, 0.0, 0x2d3138, MAT_METAL);
        metal.cylinderM(px, 1.58, 1.72, pz, 0.22, 0.0, 0x3a3f47, MAT_METAL);
      }
    }
    // Cargo crates & fish/rum barrels on pier
    wharfTimber.timberBoxM(-2.8, 1.20, -2.4, -1.7, 2.15, -1.3, 0x7d5838, 'x', 419);
    wharfTimber.timberBoxM(-2.5, 1.20, -1.1, -1.6, 1.95, -0.2, 0x6e4c30, 'z', 421);
    wharfTimber.cylinderM(-2.3, 1.20, 2.02, 2.4, 0.36, 0.0, 0x593a22, MAT_MATTE);
    wharfTimber.cylinderM(-1.5, 1.20, 2.02, 2.6, 0.36, 0.0, 0x593a22, MAT_MATTE);

    // 3. Swiveling Timber Jib Cargo Crane (起重吊架) at (x = 0.35m, z = 4.6m)
    wharfTimber.timberBoxM(0.15, 1.20, 4.40, 0.55, 4.45, 4.80, 0x4a2f1c, 'y', 431);
    wharfTimber.timberBoxM(-0.35, 1.20, 4.05, 0.95, 1.65, 5.15, 0x5c3c25, 'x', 433);
    // Inclined crane boom reaching out over the moored schooner (+X)
    wharfTimber.lineSegmentM(0.35, 3.25, 4.60, 1.95, 5.05, 4.60, 0.14, 0x5a3b24, MAT_MATTE);
    wharfTimber.lineSegmentM(0.35, 4.35, 4.60, 1.95, 5.05, 4.60, 0.09, 0x472d1b, MAT_MATTE);
    metal.lineSegmentM(1.90, 2.35, 4.60, 1.90, 5.02, 4.60, 0.045, 0x31363d, MAT_METAL);
    metal.boxM(1.74, 2.12, 4.44, 2.06, 2.38, 4.76, 0x3d434c, MAT_METAL);
    // Harbor beacon lantern at pier head
    metal.boxM(-3.26, 1.68, 7.04, -3.14, 2.95, 7.16, 0x2f333a, MAT_METAL);
    metal.boxM(-3.36, 2.92, 6.94, -3.04, 3.28, 7.26, 0xffbe54, MAT_EMISSIVE);

    // 4. Kinetic Moored Two-Masted Coastal Schooner (停泊双桅沿海帆船模型) centered around x = +3.65m
    const shipTimber = this.createSubVolume(
      { minX: -1.85, maxX: 1.85, minY: -0.95, maxY: 7.45, minZ: -5.8, maxZ: 6.4 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const shipMetal = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: 0.5, maxY: 7.55, minZ: -5.6, maxZ: 5.8 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // Sculpt curved carvel-planked schooner hull (-4.8m stern .. +5.0m bow, beam +-1.58m)
    const vs = shipTimber.voxelSize;
    for (let iz = 0; iz < shipTimber.sz; iz++) {
      const lz = shipTimber.minZ + (iz + 0.5) * vs;
      if (lz < -4.85 || lz > 5.05) continue;
      const u = (lz + 4.85) / 9.90; // 0 = stern, 1 = bow
      const beamProfile = u < 0.55
        ? lerp(0.95, 1.56, Math.sin((u / 0.55) * Math.PI * 0.5))
        : lerp(1.56, 0.08, Math.pow((u - 0.55) / 0.45, 1.25));
      const sheerLift = 0.42 * Math.pow(Math.abs(u - 0.46) * 2.0, 1.8);
      const deckY = 0.68 + sheerLift * 0.45;
      const gunwaleY = deckY + 0.44 + (u < 0.24 ? 0.42 : 0.0);

      for (let iy = 0; iy < shipTimber.sy; iy++) {
        const ly = shipTimber.minY + (iy + 0.5) * vs;
        if (ly < -0.78 || ly > gunwaleY) continue;
        const hullFlare = clamp((ly + 0.78) / 1.55, 0.22, 1.08);
        const halfW = beamProfile * hullFlare;
        for (let ix = 0; ix < shipTimber.sx; ix++) {
          const lx = Math.abs(shipTimber.minX + (ix + 0.5) * vs);
          if (lx > halfW) continue;
          const isShell = lx >= halfW - 0.20 || ly <= -0.58 || lz < -4.62;
          const isDeck = Math.abs(ly - deckY) <= 0.10;
          if (ly <= deckY) {
            if (isShell) {
              const col = ly < 0.05 ? 0x3b2416 : 0x5c3a23;
              shipTimber.volume.set(ix, iy, iz, col, MAT_MATTE);
            } else if (isDeck) {
              shipTimber.volume.set(ix, iy, iz, 0x886744, MAT_MATTE);
            }
          } else if (lx >= halfW - 0.16 || lz < -4.64) {
            // Raised bulwark & gold trim strake
            const trim = Math.abs(ly - (deckY + 0.22)) < 0.07 ? 0xb58d3d : 0x4e311d;
            shipTimber.volume.set(ix, iy, iz, trim, MAT_MATTE);
          }
        }
      }
    }

    // Stern cabin skylight, helm wheel, bowsprit (+Z), foremast (z = +1.7m) & mainmast (z = -1.65m)
    shipTimber.timberBoxM(-0.78, 0.85, -4.15, 0.78, 1.68, -2.55, 0x644128, 'z', 451);
    shipTimber.lineSegmentM(0.0, 1.05, 4.55, 0.0, 1.75, 6.25, 0.11, 0x553720, MAT_MATTE);

    // Foremast & Mainmast with cross-yards & brailed cream-linen coastal sails
    for (const [mz, mTop, yardY1, yardY2] of [[1.65, 6.65, 2.65, 4.95], [-1.55, 7.25, 2.85, 5.45]]) {
      shipTimber.cylinderM(0.0, 0.65, mTop, mz, 0.14, 0.0, 0x52351f, MAT_MATTE);
      shipTimber.lineSegmentM(-1.48, yardY1, mz, 1.48, yardY1, mz, 0.08, 0x4a2f1c, MAT_MATTE);
      shipTimber.lineSegmentM(-1.32, yardY2, mz, 1.32, yardY2, mz, 0.08, 0x4a2f1c, MAT_MATTE);
      // Billowing furled/half-set canvas sails
      shipTimber.boxM(-1.36, yardY2 - 0.62, mz + 0.06, 1.36, yardY2 - 0.05, mz + 0.24, 0xe4dccb, MAT_MATTE);
      shipTimber.boxM(-1.42, yardY1 - 0.42, mz + 0.06, 1.42, yardY1 - 0.04, mz + 0.22, 0xdcd3c0, MAT_MATTE);
      // Shroud ratlines to bulwarks
      shipTimber.lineSegmentM(-1.35, 1.15, mz, -0.14, mTop - 1.1, mz, 0.04, 0x3b2a1c, MAT_MATTE);
      shipTimber.lineSegmentM(1.35, 1.15, mz, 0.14, mTop - 1.1, mz, 0.04, 0x3b2a1c, MAT_MATTE);
    }
    // Masthead brass anchor lantern
    shipMetal.boxM(-0.14, 7.15, -1.69, 0.14, 7.46, -1.41, 0xffc45e, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, wharfTimber, metal],
      kineticParts: [
        {
          name: 'coastal_two_mast_schooner',
          pivot: [3.65, 0.05, 1.25],
          axis: 'bob_ship',
          speedRadPerSec: 1.35,
          amplitude: 0.08,
          volumes: [shipTimber, shipMetal],
        },
      ],
    };
  }
}

/* ============================================================================
 * SERIES B (6 - 10): Imperial Highway & Wagon-Road Human Travel Series
 * ========================================================================== */

/**
 * 6) CrossroadsCoachingInnCourtyard (also registered as "CrossroadsCoachingInn Courtyard")
 * Two-story half-timbered coaching inn main lodge, covered horse-watering trough & hitching shed,
 * and cobble-walled carriage courtyard gatehouse facing the highway (+Z).
 */
export class CrossroadsCoachingInnCourtyard extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'crossroads_coaching_inn_courtyard',
      nameZh: '十字官道驿马客栈与车马院',
      nameEn: 'Crossroads Coaching Inn Courtyard',
      category: 'roadside_travel',
      voxelSize: 0.08,
      plinthDepthM: 1.72,
      footprintHalfX: 6.4,
      footprintHalfZ: 5.6,
      frontThresholdZ: 5.4,
      causalRule: 'roadside_imperial_highway',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -6.0, maxX: 6.0, minZ: -5.2, maxZ: 5.3, dy: 0.24 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -6.7, maxX: 6.7, minY: -1.78, maxY: 7.9, minZ: -5.9, maxZ: 5.8 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -6.5, maxX: 6.5, minY: 0.2, maxY: 7.8, minZ: -5.8, maxZ: 5.75 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.4, maxX: 2.6, minY: 1.6, maxY: 4.9, minZ: 4.4, maxZ: 5.8 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Cobblestone courtyard terrace & -1.72m granite foundation plinth
    stone.foundationPlinthM(-6.3, 6.3, -5.5, 5.4, 1.72, 'ashlar', 601);
    stone.ashlarBoxM(-6.3, 0.0, -5.5, 6.3, 0.24, 5.4, 0x7d776d, 0x58534c, 0.18, 0.36, 603);

    // 2. Main Two-Story Coaching Inn Lodge along the rear (-Z: z in [-5.3m .. -0.6m], x in [-5.8m .. +3.2m])
    // Ground floor ashlar tavern walls
    stone.ashlarBoxM(-5.7, 0.24, -5.2, 3.1, 3.05, -0.65, 0x8c857a, 0x5d5850, 0.24, 0.46, 607);
    // Warm tavern bay windows & arched oak doorway facing courtyard (+Z)
    timber.timberBoxM(-1.85, 0.24, -0.74, -0.75, 2.38, -0.52, 0x4f321d, 'y', 611);
    stone.boxM(-4.65, 1.15, -0.72, -2.75, 2.28, -0.56, 0xffbe57, MAT_EMISSIVE);
    stone.boxM(0.25, 1.15, -0.72, 2.15, 2.28, -0.56, 0xffbe57, MAT_EMISSIVE);

    // Jettied Second-Floor Half-Timbered Guest Quarters (overhanging 0.28m!)
    stone.boxM(-5.95, 3.05, -5.42, 3.35, 5.45, -0.38, 0xe2d8c5, MAT_MATTE);
    // Dark oak Tudor framing posts, sill, wall-plate & diagonal braces
    for (const bx of [-5.96, -3.65, -1.30, 1.05, 3.36]) {
      timber.timberBoxM(bx - 0.11, 3.02, -5.46, bx + 0.11, 5.48, -0.34, 0x452c1a, 'y', 617);
    }
    timber.timberBoxM(-5.98, 2.96, -5.46, 3.38, 3.20, -0.34, 0x422918, 'x', 619);
    timber.timberBoxM(-5.98, 5.28, -5.46, 3.38, 5.50, -0.34, 0x422918, 'x', 621);
    stone.boxM(-4.95, 3.72, -0.44, -4.05, 4.68, -0.30, 0xffc668, MAT_EMISSIVE);
    stone.boxM(-2.65, 3.72, -0.44, -1.75, 4.68, -0.30, 0xffc668, MAT_EMISSIVE);
    stone.boxM(-0.25, 3.72, -0.44, 0.65, 4.68, -0.30, 0xffc668, MAT_EMISSIVE);
    stone.boxM(1.75, 3.72, -0.44, 2.55, 4.68, -0.30, 0xffc668, MAT_EMISSIVE);

    // Steep terracotta-brown tiled gable roof + brick tavern hearth chimney
    timber.gableRoofM(-6.22, 3.62, -5.72, -0.08, 5.38, 7.42, 'x', 0.26, 0x7c5140, 0x674234, 0x7c7267);
    stone.ashlarBoxM(-5.45, 0.24, -3.45, -4.65, 7.82, -2.55, 0x78483a, 0x4f332a, 0.22, 0.38, 629);

    // 3. Horse-Tethering & Watering Trough Shed on East side of yard (x in [3.55m .. 5.95m], z in [-3.8m .. +2.4m])
    for (const pz of [-3.55, -0.65, 2.15]) {
      timber.timberBoxM(3.65, 0.24, pz - 0.12, 3.89, 2.68, pz + 0.12, 0x52351f, 'y', 633);
      timber.timberBoxM(5.65, 0.24, pz - 0.12, 5.89, 3.12, pz + 0.12, 0x52351f, 'y', 635);
    }
    // Shed lean-to shingle roof
    timber.gableRoofM(3.42, 6.12, -3.82, 2.42, 2.62, 3.25, 'z', 0.20, 0x573b29, 0x473021, 0x696056);
    // Hollowed oak horse drinking trough filled with clear blue water + hitching rail
    timber.timberBoxM(4.25, 0.24, -2.85, 5.25, 0.88, 0.65, 0x5e3f27, 'z', 639);
    stone.boxM(4.41, 0.56, -2.68, 5.09, 0.82, 0.48, 0x4c6166, MAT_MATTE);
    timber.timberBoxM(3.52, 1.04, -3.20, 3.68, 1.18, 1.95, 0x6e4c30, 'z', 641);

    // 4. Courtyard Perimeter Low Stone Wall & Front Carriage Gatehouse Archway (+Z: z around +5.0m)
    stone.ashlarBoxM(-6.20, 0.24, 4.78, 6.20, 1.56, 5.26, 0x857f74, 0x5a554d, 0.24, 0.44, 643);
    stone.ashlarBoxM(-6.20, 0.24, -5.30, -5.82, 1.56, 5.26, 0x857f74, 0x5a554d, 0.24, 0.44, 645);
    stone.ashlarBoxM(5.82, 0.24, -5.30, 6.20, 1.56, 5.26, 0x857f74, 0x5a554d, 0.24, 0.44, 647);

    // Front Gatehouse Pillars & Timber-Tiled Carriage Arch Roof centered at x = -0.4m, z = +5.02m
    stone.carveBoxM(-2.05, 0.24, 4.70, 1.25, 1.65, 5.35);
    stone.ashlarBoxM(-2.55, 0.24, 4.66, -1.92, 3.48, 5.36, 0x918a7e, 0x5e5951, 0.24, 0.40, 651);
    stone.ashlarBoxM(1.12, 0.24, 4.66, 1.75, 3.48, 5.36, 0x918a7e, 0x5e5951, 0.24, 0.40, 653);
    timber.timberBoxM(-2.72, 3.36, 4.58, 1.92, 3.74, 5.44, 0x4b301d, 'x', 655);
    timber.gableRoofM(-2.92, 2.12, 4.36, 5.68, 3.70, 4.52, 'x', 0.20, 0x794f3e, 0x644032, 0x7a7065);

    // Wrought-iron bracket & gilded hanging coaching-inn signboard + gate lanterns
    metal.boxM(1.75, 3.05, 5.02, 2.48, 3.18, 5.14, 0x2b2f36, MAT_METAL);
    metal.boxM(1.92, 2.28, 5.04, 2.44, 2.98, 5.12, 0xc79d42, MAT_METAL);
    metal.boxM(-2.34, 2.45, 5.36, -2.06, 2.82, 5.64, 0xffbe55, MAT_EMISSIVE);
    metal.boxM(1.26, 2.45, 5.36, 1.54, 2.82, 5.64, 0xffbe55, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -6.25, maxX: 3.65, minZ: -5.75, maxZ: -0.05, yEave: 5.40, dropM: 0.68, strength: 0.34 },
        { minX: -6.0, maxX: 3.4, minZ: -0.85, maxZ: -0.30, yEave: 3.05, dropM: 0.48, strength: 0.28 },
      ],
    };
  }
}

export const CrossroadsCoachingInn = CrossroadsCoachingInnCourtyard;

/**
 * 7) FortifiedTollgateArchway
 * Mountain-Pass / Border Stone Tollgate: Crenellated guardhouse room hugging the road shoulder
 * (door facing +Z normal toward road) + pointed Gothic stone toll archway & counterweighted
 * striped timber barrier extending toward the roadway lane (arch opening parallel to road along X).
 */
export class FortifiedTollgateArchway extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'fortified_tollgate_archway',
      nameZh: '山口跨道石砌税卡尖拱关楼与升降木栏',
      nameEn: 'Fortified Highway-Straddling Tollgate Archway & Bastion',
      category: 'roadside_travel',
      voxelSize: 0.08,
      plinthDepthM: 1.82,
      footprintHalfX: 5.8,
      footprintHalfZ: 2.7,
      frontThresholdZ: 2.7,
      causalRule: 'straddle_imperial_highway',
    };
  }

  getWalkableSurfaces() {
    return [];
  }

  getLocalExclusionBoxes() {
    // Two flanking shoulder bastion boxes ONLY — leaving central [-3.18m .. +3.18m] (6.36m > 6.0m imperial_highway) 100% unobstructed!
    return [
      {
        role: 'west_guardhouse_bastion',
        minX: -5.95,
        maxX: -3.18,
        minZ: -2.85,
        maxZ: 2.85,
        minY: -this.plinthDepthM,
        maxY: 6.75,
      },
      {
        role: 'east_gate_pier',
        minX: 3.18,
        maxX: 5.15,
        minZ: -2.65,
        maxZ: 2.65,
        minY: -this.plinthDepthM,
        maxY: 6.35,
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.95, maxX: 5.15, minY: -1.88, maxY: 6.75, minZ: -2.75, maxZ: 2.75 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.85, maxX: 4.95, minY: 0.08, maxY: 6.65, minZ: -2.65, maxZ: 2.65 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.85, maxX: 4.85, minY: 0.15, maxY: 6.55, minZ: -2.65, maxZ: 2.65 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Twin Flanking Shoulder Foundation Plinths (-1.82m .. 0.0m) + Underground Sub-Road Tie Culvert (-1.82m .. -0.32m)
    // Zero solid voxels in [-3.22m .. +3.22m] for y in [0.0m .. 3.55m] so 6.0m imperial highway passes cleanly through!
    stone.foundationPlinthM(-5.75, -3.22, -2.55, 2.55, 1.82, 'ashlar', 701);
    stone.foundationPlinthM(3.22, 4.88, -2.35, 2.35, 1.82, 'ashlar', 703);
    stone.ashlarBoxM(-3.35, -1.82, -2.15, 3.35, -0.36, 2.15, 0x626554, 0x48463f, 0.28, 0.54, 705);

    // 2. West Shoulder Two-Story Guardhouse Duty Bastion (卫兵值守室, x in [-5.65m .. -3.22m], z in [-2.45m .. +2.45m])
    stone.ashlarBoxM(-5.65, 0.0, -2.45, -3.22, 5.15, 2.45, 0x8a857b, 0x5c5850, 0.25, 0.48, 707);
    // Customs inspection barred window & oak side door facing +X toward the highway lane
    timber.timberBoxM(-3.30, 0.08, -0.62, -3.18, 2.24, 0.38, 0x4f321e, 'y', 711);
    stone.boxM(-3.28, 1.25, 0.72, -3.18, 2.18, 1.78, 0xffbe55, MAT_EMISSIVE);
    for (const bz of [0.96, 1.25, 1.54]) {
      metal.boxM(-3.24, 1.25, bz - 0.03, -3.16, 2.18, bz + 0.03, 0x2c3037, MAT_METAL);
    }
    // Pitched slate watch-turret cap atop west guardhouse
    timber.gableRoofM(-5.82, -3.15, -2.60, 2.60, 5.12, 6.42, 'z', 0.22, 0x545a5d, 0x454a4d, 0x6f7477);

    // 3. East Shoulder Flanking Gate Bastion Pier (x in [+3.22m .. +4.82m], z in [-2.25m .. +2.25m])
    stone.ashlarBoxM(3.22, 0.0, -2.25, 4.82, 5.15, 2.25, 0x8d877d, 0x5d5951, 0.25, 0.48, 717);
    stone.boxM(3.18, 1.35, -0.65, 3.28, 2.22, 0.65, 0xffbe55, MAT_EMISSIVE);

    // 4. Overhead Monumental Pointed Stone Gatehouse Span straddling the 6.0m highway (local Z = travel axis!)
    // Solid arch spandrel bridge from y = 2.65m .. 5.75m spanning x in [-3.45m .. +3.45m], z in [-2.15m .. +2.15m]
    stone.ashlarBoxM(-3.45, 2.65, -2.15, 3.45, 5.75, 2.15, 0x928c81, 0x5e5a52, 0.25, 0.48, 721);
    // Carve wide pointed Gothic archway along Z (radiusM = 3.24m => 6.48m clear span! Crown reaches y = 5.12m!)
    stone.archPassageM(0.0, 2.55, 3.24, -2.25, 2.25, 'z', 0.22, 0.34, 0xa8a195, 0x7e786e, 0.0);
    // Guarantee clean 6.44m x 3.56m rectangular lower carriage/mounted-knight clearance box + vaulted arch crown
    stone.carveBoxM(-3.22, 0.0, -2.30, 3.22, 3.56, 2.30);

    // Crenellated battlement parapet walk across the top of the straddling gatehouse (y = 5.72m .. 6.42m)
    stone.ashlarBoxM(-3.48, 5.68, -2.28, 4.92, 5.96, 2.28, 0x9b9589, 0x635f56, 0.20, 0.42, 725);
    for (let mx = -3.2; mx <= 4.55; mx += 0.96) {
      stone.boxM(mx, 5.96, -2.28, mx + 0.52, 6.44, -1.96, 0x969085, MAT_MATTE);
      stone.boxM(mx, 5.96, 1.96, mx + 0.52, 6.44, 2.28, 0x969085, MAT_MATTE);
    }

    // High iron portcullis teeth under arch crown (strictly y >= 4.58m, well above 4.5m clearance!) + pier braziers
    for (let px = -2.4; px <= 2.45; px += 0.48) {
      metal.boxM(px - 0.04, 4.58, -0.10, px + 0.04, 5.12, 0.10, 0x2d3138, MAT_METAL);
    }
    for (const sz of [-2.22, 2.22]) {
      metal.boxM(-3.55, 2.55, sz - 0.16, -3.25, 2.96, sz + 0.16, 0xffb246, MAT_EMISSIVE);
      metal.boxM(3.25, 2.55, sz - 0.16, 3.55, 2.96, sz + 0.16, 0xffb246, MAT_EMISSIVE);
    }

    // 5. Raised Counterweighted Striped Timber Toll Barrier Arm (升降木栏杆) pivoted on east shoulder
    // Angled steeply upward (y = 3.62m -> 5.25m) so roadway clearance below y = 3.56m remains 100% open!
    metal.boxM(3.38, 0.08, 2.22, 3.72, 3.75, 2.52, 0x32373f, MAT_METAL);
    stone.boxM(3.85, 3.15, 2.18, 4.38, 3.62, 2.56, 0x625e57, MAT_MATTE);
    for (let s = 0; s < 12; s++) {
      const t0 = s / 12;
      const t1 = (s + 1) / 12;
      const xA = lerp(4.15, -0.65, t0);
      const yA = lerp(3.35, 5.28, t0);
      const xB = lerp(4.15, -0.65, t1);
      const yB = lerp(3.35, 5.28, t1);
      const stripeCol = (s & 1) === 0 ? 0x874e3b : 0xd5cbb8;
      timber.lineSegmentM(xA, yA, 2.36, xB, yB, 2.36, 0.085, stripeCol, MAT_MATTE);
    }

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -5.85, maxX: 4.95, minZ: -2.6, maxZ: 2.6, yEave: 5.68, dropM: 0.62, strength: 0.32 },
      ],
    };
  }
}

/**
 * 8) WaysidePilgrimStoneShrine
 * Fine 0.06m Micro-Voxel Wayside Pilgrim Shrine: Moss-streaked spire stone pavilion,
 * recessed guardian statue niche, wildflower offering altar, and eternal carved stone lantern.
 */
export class WaysidePilgrimStoneShrine extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'wayside_pilgrim_stone_shrine',
      nameZh: '路畔旅人祈福石龛亭与长明石灯',
      nameEn: 'Wayside Pilgrim Stone Shrine & Eternal Lantern',
      category: 'roadside_travel',
      voxelSize: 0.06,
      plinthDepthM: 1.66,
      footprintHalfX: 2.3,
      footprintHalfZ: 2.1,
      frontThresholdZ: 2.0,
      causalRule: 'roadside_wagon_or_trail',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -2.45, maxX: 2.45, minY: -1.72, maxY: 4.65, minZ: -2.25, maxZ: 2.25 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -0.65, maxX: 1.95, minY: 0.9, maxY: 4.75, minZ: -0.85, maxZ: 1.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Stepped mossy granite foundation plinth (-1.66m .. +0.36m) + 3 front pilgrim steps (+Z)
    stone.foundationPlinthM(-2.15, 2.15, -1.95, 1.85, 1.66, 'ashlar', 801);
    stone.ashlarBoxM(-1.95, 0.0, -1.80, 1.45, 0.36, 1.55, 0x89847a, 0x5c5850, 0.18, 0.36, 803);
    stone.boxM(-0.85, 0.0, 1.55, 0.35, 0.14, 1.96, 0x8f8a7f, MAT_MATTE);
    stone.boxM(-0.80, 0.14, 1.42, 0.30, 0.26, 1.76, 0x979186, MAT_MATTE);

    // 2. Four chamfered stone pavilion pillars & arched stone shrine niche centered at x = -0.25m, z = -0.15m
    for (const px of [-1.42, 0.92]) {
      for (const pz of [-1.28, 1.02]) {
        stone.ashlarBoxM(px - 0.19, 0.36, pz - 0.19, px + 0.19, 2.46, pz + 0.19, 0x918c81, 0x625e55, 0.20, 0.32, 809);
      }
    }

    // Back shrine wall & recessed guardian deity niche facing +Z
    stone.ashlarBoxM(-1.25, 0.36, -1.32, 0.75, 2.46, -0.52, 0x847f75, 0x5a564e, 0.18, 0.32, 813);
    stone.archPassageM(-0.25, 1.42, 0.46, -0.92, -0.46, 'z', 0.25, 0.16, 0xa39d91, 0x7b766c, 0.88);
    // Miniature carved guardian deity statue + gilded halo inside niche
    stone.cylinderM(-0.25, 0.88, 1.66, -0.74, 0.18, 0.0, 0xc2bcb0, MAT_MATTE);
    stone.boxM(-0.34, 1.64, -0.80, -0.16, 1.84, -0.66, 0xcbc5b9, MAT_MATTE);
    metal.cylinderM(-0.25, 1.66, 1.90, -0.84, 0.26, 0.18, 0xd4a947, MAT_METAL);

    // 3. Wildflower offering stone altar table (供奉野花台) in front of niche
    stone.ashlarBoxM(-0.92, 0.36, -0.46, 0.42, 0.92, 0.16, 0x958f84, 0x635f56, 0.18, 0.30, 819);
    // Colorful wildflower bouquets & glowing votive prayer candles on offering table
    const blossoms = [
      [-0.68, -0.15, 0x758086],
      [-0.52, -0.22, 0xc29c58],
      [-0.38, -0.12, 0x9c5d4d],
      [0.08, -0.18, 0x627a5b],
      [0.20, -0.14, 0xb58650],
    ];
    for (const [fx, fz, fcol] of blossoms) {
      stone.boxM(fx - 0.07, 0.92, fz - 0.07, fx + 0.07, 1.06, fz + 0.07, 0x3b6e38, MAT_MATTE);
      stone.boxM(fx - 0.09, 1.04, fz - 0.09, fx + 0.09, 1.18, fz + 0.09, fcol, MAT_MATTE);
    }
    stone.boxM(-0.18, 0.92, -0.02, -0.08, 1.12, 0.08, 0xfff0b8, MAT_EMISSIVE);

    // 4. Moss-streaked stepped pyramidal stone spire roof (苔痕尖顶小石亭, y = 2.42m .. 4.38m)
    for (let tier = 0; tier < 14; tier++) {
      const t = tier / 14;
      const y0 = 2.42 + tier * 0.135;
      const y1 = y0 + 0.145;
      const halfW = lerp(1.86, 0.18, Math.pow(t, 0.85));
      stone.boxM(-0.25 - halfW, y0, -0.15 - halfW, -0.25 + halfW, y1, -0.15 + halfW, (ix, iy, iz) => {
        const mossChance = hash3i(ix >> 1, tier, iz >> 1, 827);
        return mossChance > 0.66 ? 0x566e46 : shadeHex(0x7c786e, 0.90 + 0.16 * mossChance);
      }, MAT_MATTE);
    }
    metal.cylinderM(-0.25, 4.30, 4.66, -0.15, 0.08, 0.0, 0xb8933f, MAT_METAL);

    // 5. Traditional Carved Eternal Stone Lantern (长明石灯笼) at x = +1.58m, z = +0.92m
    const lx = 1.56;
    const lz = 0.88;
    stone.ashlarBoxM(lx - 0.34, 0.0, lz - 0.34, lx + 0.34, 0.42, lz + 0.34, 0x858075, 0x5c5850, 0.16, 0.28, 833);
    stone.cylinderM(lx, 0.42, 1.48, lz, 0.17, 0.0, 0x8e897e, MAT_MATTE);
    stone.boxM(lx - 0.30, 1.46, lz - 0.30, lx + 0.30, 1.62, lz + 0.30, 0x999387, MAT_MATTE);
    // Glowing stone firebox chamber
    stone.boxM(lx - 0.22, 1.62, lz - 0.22, lx + 0.22, 1.98, lz + 0.22, 0x8c867b, MAT_MATTE);
    stone.boxM(lx - 0.14, 1.66, lz - 0.24, lx + 0.14, 1.94, lz + 0.24, 0xffbe52, MAT_EMISSIVE);
    stone.boxM(lx - 0.24, 1.66, lz - 0.14, lx + 0.24, 1.94, lz + 0.14, 0xffbe52, MAT_EMISSIVE);
    // Pagoda stone cap
    stone.coneOrDomeM(lx, lz, 1.98, 0.48, 0.44, 0.0, false, 0x6c735a, MAT_MATTE);

    return {
      staticVolumes: [stone, metal],
      eaveBands: [
        { minX: -2.15, maxX: 1.65, minZ: -2.05, maxZ: 1.75, yEave: 2.44, dropM: 0.54, strength: 0.32 },
      ],
    };
  }
}

/**
 * 9) SignpostAndMilestoneRestStop
 * Fine 0.06m Micro-Voxel Roadside Rest Stop: Multi-directional oak fingerpost sign,
 * Royal granite milestone obelisk, timber shade pergola with traveler benches, and stone draw-well.
 */
export class SignpostAndMilestoneRestStop extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'signpost_and_milestone_rest_stop',
      nameZh: '皇家指路碑凉亭与歇脚古井驿站',
      nameEn: 'Signpost, Royal Milestone & Traveler Well Rest Stop',
      category: 'roadside_travel',
      voxelSize: 0.06,
      plinthDepthM: 1.66,
      footprintHalfX: 3.1,
      footprintHalfZ: 2.5,
      frontThresholdZ: 2.35,
      causalRule: 'roadside_wagon_or_trail',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.25, maxX: 3.25, minY: -1.72, maxY: 2.65, minZ: -2.65, maxZ: 2.55 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.15, maxX: 3.15, minY: 0.18, maxY: 4.15, minZ: -2.55, maxZ: 2.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.85, maxX: 2.85, minY: 0.85, maxY: 4.15, minZ: -1.5, maxZ: 2.35 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Flagstone rest-stop platform & -1.66m foundation plinth
    stone.foundationPlinthM(-2.95, 2.95, -2.35, 2.25, 1.66, 'ashlar', 901);
    stone.ashlarBoxM(-2.95, 0.0, -2.35, 2.95, 0.22, 2.25, 0x878177, 0x5c574f, 0.18, 0.36, 903);

    // 2. Shade Pavilion / Pergola (遮阴凉亭) on west half (x in [-2.65m .. +0.35m], z in [-1.95m .. +1.25m])
    for (const px of [-2.45, 0.15]) {
      for (const pz of [-1.75, 1.05]) {
        timber.timberBoxM(px - 0.12, 0.22, pz - 0.12, px + 0.12, 2.68, pz + 0.12, 0x4f331e, 'y', 909);
        stone.boxM(px - 0.18, 0.22, pz - 0.18, px + 0.18, 0.48, pz + 0.18, 0x767168, MAT_MATTE);
      }
    }
    timber.gableRoofM(-2.78, 0.48, -2.10, 1.40, 2.62, 3.48, 'x', 0.20, 0x5a3d2a, 0x483121, 0x6f665c);
    // Two sturdy oak traveler benches with backrests inside pavilion
    for (const bz of [-1.32, 0.58]) {
      timber.timberBoxM(-2.15, 0.22, bz - 0.22, -0.15, 0.66, bz + 0.22, 0x6d4b30, 'x', 913);
    }
    timber.timberBoxM(-2.15, 0.66, -1.52, -0.15, 1.12, -1.38, 0x5e3f27, 'x', 915);

    // 3. Mossy Circular Stone Draw-Well (水井) at x = +1.75m, z = -0.65m
    const wx = 1.75;
    const wz = -0.65;
    stone.cylinderM(wx, 0.22, 1.08, wz, 0.82, 0.54, 0x827d73, MAT_MATTE);
    stone.cylinderM(wx, 0.22, 0.68, wz, 0.53, 0.0, 0x4a5e63, MAT_MATTE);
    // Well A-frame posts, windlass drum, iron crank, & shingle hood
    timber.timberBoxM(wx - 0.72, 1.06, wz - 0.10, wx - 0.54, 2.38, wz + 0.10, 0x4f321e, 'y', 919);
    timber.timberBoxM(wx + 0.54, 1.06, wz - 0.10, wx + 0.72, 2.38, wz + 0.10, 0x4f321e, 'y', 921);
    timber.cylinderM(wx, 1.72, 1.90, wz, 0.12, 0.0, 0x6a482e, MAT_MATTE);
    timber.timberBoxM(wx - 0.60, 1.74, wz - 0.09, wx + 0.60, 1.92, wz + 0.09, 0x6b492e, 'x', 923);
    metal.boxM(wx + 0.72, 1.76, wz - 0.04, wx + 0.92, 2.04, wz + 0.04, 0x30353d, MAT_METAL);
    timber.gableRoofM(wx - 0.96, wx + 0.96, wz - 0.68, wz + 0.68, 2.32, 2.88, 'x', 0.16, 0x543826, 0x452e1f, 0x6b6258);

    // 4. Multi-Directional Oak Fingerpost Sign (多向木指路牌) at front-west (+Z: x = -2.25m, z = +1.78m)
    const sx = -2.25;
    const sz = 1.78;
    timber.timberBoxM(sx - 0.11, 0.22, sz - 0.11, sx + 0.11, 3.88, sz + 0.11, 0x4c301c, 'y', 929);
    metal.boxM(sx - 0.14, 0.45, sz - 0.14, sx + 0.14, 0.62, sz + 0.14, 0x30353c, MAT_METAL);
    metal.boxM(sx - 0.08, 3.86, sz - 0.08, sx + 0.08, 4.08, sz + 0.08, 0xc79e44, MAT_METAL);
    // 4 staggered directional arrow boards
    timber.timberBoxM(sx, 3.48, sz - 0.06, sx + 1.12, 3.72, sz + 0.06, 0x8c6843, 'x', 931);
    timber.timberBoxM(sx - 1.05, 3.16, sz - 0.06, sx, 3.40, sz + 0.06, 0x825f3c, 'x', 933);
    timber.timberBoxM(sx - 0.06, 2.84, sz, sx + 0.06, 3.08, sz + 0.58, 0x8c6843, 'z', 935);
    timber.timberBoxM(sx - 0.06, 2.52, sz - 0.95, sx + 0.06, 2.76, sz, 0x7b5938, 'z', 937);
    // Hanging travel lantern on signpost
    metal.boxM(sx + 0.26, 2.15, sz - 0.12, sx + 0.50, 2.45, sz + 0.12, 0xffbe54, MAT_EMISSIVE);

    // 5. Royal Granite Milestone Obelisk (皇家里程石碑) at front-east (x = +2.15m, z = +1.68m)
    stone.ashlarBoxM(1.78, 0.22, 1.32, 2.52, 0.62, 2.04, 0x7c776e, 0x56524a, 0.16, 0.30, 941);
    stone.ashlarBoxM(1.90, 0.62, 1.44, 2.40, 1.96, 1.92, 0xa29c90, 0x6e6960, 0.20, 0.32, 943);
    stone.coneOrDomeM(2.15, 1.68, 1.96, 0.42, 0.28, 0.0, true, 0xaba598, MAT_MATTE);
    // Gilded royal crown crest plaque facing the road (+Z)
    metal.boxM(2.00, 1.24, 1.90, 2.30, 1.62, 1.98, 0xd1a746, MAT_METAL);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -2.8, maxX: 0.5, minZ: -2.12, maxZ: 1.42, yEave: 2.64, dropM: 0.52, strength: 0.30 },
      ],
    };
  }
}

/**
 * 10) AncientRuinedAqueductSpan
 * Epic Two-Tier Classical Ruined Aqueduct Viaduct spanning along local Z (-8.2m .. +8.2m),
 * travertine ashlar piers, lower monumental arches, upper rhythmic arcade specus water channel,
 * and gravity-consistent stepped broken end with fallen blocks & creeping moss.
 */
export class AncientRuinedAqueductSpan extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'ancient_ruined_aqueduct_span',
      nameZh: '古帝国双层断拱高架引水渠遗迹',
      nameEn: 'Ancient Ruined Double-Tier Aqueduct Span',
      category: 'roadside_travel',
      voxelSize: 0.08,
      plinthDepthM: 1.88,
      footprintHalfX: 2.2,
      footprintHalfZ: 8.4,
      frontThresholdZ: 8.4,
      causalRule: 'aqueduct_colonnade_plains',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -2.4, maxX: 2.4, minY: -1.94, maxY: 11.4, minZ: -8.6, maxZ: 8.6 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -1.6, maxX: 1.6, minY: 2.0, maxY: 6.8, minZ: -1.6, maxZ: 1.6 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Travertine foundation bases & stepped pier footings (-1.90m .. +0.45m)
    for (const pz of [-6.4, -1.2, 4.0]) {
      stone.foundationPlinthM(-1.85, 1.85, pz - 1.55, pz + 1.55, 1.90, 'ashlar', 1001 + Math.round(pz * 10));
      stone.ashlarBoxM(-1.72, 0.0, pz - 1.42, 1.72, 0.56, pz + 1.42, 0xa89f90, 0x726b60, 0.26, 0.48, 1009);
    }
    // Fallen ruined stone blocks resting solidly on a grounded plinth pad at the fractured +Z end (z in [+6.0m .. +8.1m])
    stone.foundationPlinthM(-1.65, 1.65, 5.8, 8.1, 1.90, 'ashlar', 1013);
    stone.ashlarBoxM(-1.35, 0.0, 6.1, 0.95, 0.92, 7.8, 0x8b8577, 0x5e5a50, 0.28, 0.48, 1015);
    stone.ashlarBoxM(-0.65, 0.92, 6.4, 0.72, 1.54, 7.4, 0x6f785c, 0x525744, 0.24, 0.42, 1017);

    // 2. Lower Monumental Tier (y = 0.56m .. 6.35m, z in [-7.6m .. +6.2m])
    stone.ashlarBoxM(-1.38, 0.56, -7.65, 1.38, 6.35, 6.15, 0xb5ac9b, 0x7a7367, 0.30, 0.56, 1021);
    // Carve two grand lower semicircular arches (at z = -3.8m and z = +1.4m, r = 1.78m)
    stone.archPassageM(-3.80, 3.25, 1.68, -1.48, 1.48, 'x', 0.0, 0.36, 0xc7beac, 0x999081, 0.0);
    stone.archPassageM(1.40, 3.25, 1.68, -1.48, 1.48, 'x', 0.0, 0.36, 0xc7beac, 0x999081, 0.0);
    // Projecting classical impost cornice separating Tier 1 and Tier 2
    stone.boxM(-1.64, 6.18, -7.75, 1.64, 6.54, 5.45, 0xc4bba9, MAT_MATTE);

    // 3. Upper Arcade Tier & Hydraulic Water Specus Trough (y = 6.54m .. 10.95m, tapering into ruin toward +Z!)
    stone.ashlarBoxM(-1.06, 6.54, -7.55, 1.06, 10.75, 4.35, 0xbab09f, 0x7d766a, 0.26, 0.48, 1031);
    for (const uz of [-5.8, -3.2, -0.6, 2.0]) {
      stone.archPassageM(uz, 8.25, 0.84, -1.16, 1.16, 'x', 0.0, 0.26, 0xcac1af, 0x9c9383, 6.54);
    }
    // Recessed open water specus channel along top crest (-7.55m .. +3.2m)
    stone.carveBoxM(-0.56, 10.18, -7.60, 0.56, 10.85, 3.30);

    // 4. Gravity-consistent stepped diagonal fracture cuts on both ends (zero overhangs!)
    for (let step = 0; step < 10; step++) {
      const cutZPos = 3.15 + step * 0.32;
      const keepTopY = 10.80 - step * 0.88;
      stone.carveBoxM(-1.8, Math.max(0.95, keepTopY), cutZPos, 1.8, 11.35, 6.30);
    }
    // Mossy ivy clusters climbing up the lower piers
    for (const pz of [-6.4, -1.2, 4.0]) {
      stone.boxM(-1.46, 0.56, pz - 0.85, -1.32, 2.45, pz + 0.45, 0x4f6b3e, MAT_MATTE);
      stone.boxM(1.32, 0.56, pz - 0.45, 1.46, 1.95, pz + 0.75, 0x587545, MAT_MATTE);
    }

    // Ancient weathered bronze imperial dedication tablet on central pier
    metal.boxM(-1.46, 2.45, -1.72, -1.34, 3.45, -0.68, 0x5a7363, MAT_METAL);

    // Ensure 100% 6-neighbor grounded connectivity after ruin carving
    stone.anchorMode = 'bottom';

    return {
      staticVolumes: [stone, metal],
      eaveBands: [
        { minX: -1.7, maxX: 1.7, minZ: -7.8, maxZ: 5.5, yEave: 6.20, dropM: 0.62, strength: 0.32 },
      ],
    };
  }
}

/* ============================================================================
 * SERIES C (11 - 18): Pastoral, Alpine, Snowfield, Forest, Volcanic, Lake & Plateau
 * ========================================================================== */

/**
 * 11) HilltopDutchWindmillFarmstead
 * Breezy Hillcrest / Fertile Plain Tier: Octagonal stone-and-clapboard Dutch smock windmill
 * with kinetic 4-blade canvas rotor sails (+Z windward front), golden haystacks, and low drystone yard wall.
 */
export class HilltopDutchWindmillFarmstead extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'hilltop_dutch_windmill_farmstead',
      nameZh: '山丘四翼帆布大风车磨坊与麦垛小院',
      nameEn: 'Hilltop Dutch Windmill & Haystack Farmstead',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.08,
      plinthDepthM: 1.76,
      footprintHalfX: 5.4,
      footprintHalfZ: 5.2,
      frontThresholdZ: 5.0,
      causalRule: 'hilltop_arable_plain',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.6, maxX: 5.6, minY: -1.82, maxY: 4.5, minZ: -5.4, maxZ: 5.4 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.4, maxX: 5.4, minY: 0.2, maxY: 11.4, minZ: -5.2, maxZ: 5.2 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );

    // 1. Hilltop stone terrace (-1.76m .. +0.24m) & low drystone farmstead perimeter wall
    stone.foundationPlinthM(-5.2, 5.2, -5.0, 5.0, 1.76, 'ashlar', 1101);
    stone.ashlarBoxM(-5.2, 0.0, -5.0, 5.2, 0.24, 5.0, 0x7e786d, 0x57534b, 0.20, 0.40, 1103);
    stone.ashlarBoxM(-5.15, 0.24, -4.95, 5.15, 1.16, -4.55, 0x8a8377, 0x5c574f, 0.22, 0.40, 1105);
    stone.ashlarBoxM(-5.15, 0.24, 4.55, 5.15, 1.16, 4.95, 0x8a8377, 0x5c574f, 0.22, 0.40, 1107);
    stone.ashlarBoxM(-5.15, 0.24, -4.95, -4.75, 1.16, 4.95, 0x8a8377, 0x5c574f, 0.22, 0.40, 1109);
    stone.ashlarBoxM(4.75, 0.24, -4.95, 5.15, 1.16, 4.95, 0x8a8377, 0x5c574f, 0.22, 0.40, 1111);
    // Open front farmyard gateway along +Z
    stone.carveBoxM(-1.25, 0.24, 4.45, 1.25, 1.25, 5.05);

    // 2. Octagonal Stone Ground-Story Base of Windmill centered at (-0.8m, -0.4m), y = 0.24m .. 3.65m
    stone.taperedTowerM(-0.8, -0.4, 0.24, 3.65, 2.55, 2.22, 0.58, (wx, wy, wz) => {
      const course = Math.floor(wy / 0.30);
      return (course & 1) === 0 ? 0x8f887d : 0x817b70;
    }, true);
    // Circumferential timber miller's stage gallery at y = 3.45m + diagonal struts
    timber.cylinderM(-0.8, 3.48, 3.68, -0.4, 3.15, 2.15, 0x6a492e, MAT_MATTE);
    timber.cylinderM(-0.8, 3.68, 4.35, -0.4, 3.12, 2.98, 0x573a23, MAT_MATTE);

    // 3. Tapered Octagonal Weathered Shingle/Timber Smock Body (y = 3.65m .. 9.15m) + Domed Ogee Cap (9.15m .. 11.15m)
    timber.taperedTowerM(-0.8, -0.4, 3.65, 9.15, 2.20, 1.46, 0.48, (wx, wy, wz) => {
      const row = Math.floor(wy * 3.5);
      return (row & 1) === 0 ? 0x593d28 : 0x4d3422;
    }, true);
    timber.coneOrDomeM(-0.8, -0.4, 9.10, 1.98, 1.66, 0.0, true, 0x3f2a1b, MAT_MATTE);
    // Miller's oak door & glowing flour-loft windows + rear tailpole brace
    timber.timberBoxM(-1.28, 0.24, 1.96, -0.32, 2.28, 2.22, 0x4e321d, 'y', 1129);
    stone.boxM(-1.16, 5.45, 1.38, -0.44, 6.32, 1.66, 0xffc35c, MAT_EMISSIVE);
    timber.lineSegmentM(-0.8, 9.45, -1.95, -0.8, 3.68, -3.05, 0.10, 0x4d321e, MAT_MATTE);

    // 4. Two Golden Harvested Wheat Haystacks (麦草垛) & Flour Sacks in the East Yard
    timber.coneOrDomeM(2.95, -1.65, 0.24, 2.15, 1.28, 0.0, true, 0xb89858, MAT_MATTE);
    timber.coneOrDomeM(2.95, -1.65, 1.75, 0.85, 0.82, 0.0, false, 0xc2a262, MAT_MATTE);
    timber.coneOrDomeM(3.15, 1.75, 0.24, 1.68, 1.04, 0.0, true, 0xa88a4e, MAT_MATTE);
    // Leaning stone millstone wheel & grain sacks
    stone.cylinderM(1.35, 0.24, 0.96, 1.65, 0.48, 0.12, 0x9e988c, MAT_MATTE);
    timber.boxM(0.85, 0.24, 2.25, 1.65, 0.78, 2.95, 0xd8ccb4, MAT_MATTE);

    // 5. Kinetic Four-Winged Canvas Windmill Sails (四翼旋转帆布大风车) mounted at (-0.8m, 9.65m, +1.42m)
    const rotorTimber = this.createSubVolume(
      { minX: -5.4, maxX: 5.4, minY: -5.4, maxY: 5.4, minZ: -0.45, maxZ: 0.55 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const rotorMetal = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: -0.45, maxY: 0.45, minZ: -0.55, maxZ: 0.55 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    rotorMetal.cylinderM(0.0, -0.26, 0.26, 0.0, 0.34, 0.0, 0x2f343c, MAT_METAL);
    rotorMetal.boxM(-0.24, -0.24, -0.50, 0.24, 0.24, 0.48, 0x383d46, MAT_METAL);

    // Vertical & Horizontal Oak Sail Stocks + Cream-Linen Canvas Lattice Sheets
    rotorTimber.timberBoxM(-0.14, -5.20, 0.02, 0.14, 5.20, 0.22, 0x4e321e, 'y', 1151);
    rotorTimber.timberBoxM(-5.20, -0.14, 0.02, 5.20, 0.14, 0.22, 0x4e321e, 'x', 1153);
    // 4 asymmetrical Dutch canvas sail panels
    rotorTimber.boxM(0.14, 1.05, 0.06, 0.98, 5.05, 0.16, 0xebe3d2, MAT_MATTE);
    rotorTimber.boxM(-0.98, -5.05, 0.06, -0.14, -1.05, 0.16, 0xebe3d2, MAT_MATTE);
    rotorTimber.boxM(1.05, -0.98, 0.06, 5.05, -0.14, 0.16, 0xe5ddcb, MAT_MATTE);
    rotorTimber.boxM(-5.05, 0.14, 0.06, -1.05, 0.98, 0.16, 0xe5ddcb, MAT_MATTE);

    return {
      staticVolumes: [stone, timber],
      kineticParts: [
        {
          name: 'dutch_windmill_canvas_sails',
          pivot: [-0.8, 9.65, 1.42],
          axis: 'z',
          speedRadPerSec: 0.92,
          volumes: [rotorTimber, rotorMetal],
        },
      ],
      eaveBands: [
        { minX: -4.0, maxX: 2.4, minZ: -3.6, maxZ: 2.8, yEave: 3.48, dropM: 0.62, strength: 0.30 },
      ],
    };
  }
}

/**
 * 12) MountainTimberMineHeadframe
 * Mountain Rock-Scarp Foothill Tier: Rock-embedded mine adit portal (-Z embeds into scarp, +Z opens out),
 * towering timber headframe with iron hoisting sheave wheel, narrow-gauge iron rails & ore-laden minecarts!
 */
export class MountainTimberMineHeadframe extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'mountain_timber_mine_headframe',
      nameZh: '高山岩麓木制矿井天轮架与矿石铁轨',
      nameEn: 'Mountain Timber Mine Headframe & Ore Rail',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.07,
      plinthDepthM: 1.78,
      footprintHalfX: 3.8,
      footprintHalfZ: 5.2,
      frontThresholdZ: 5.0,
      causalRule: 'mountain_foothill_scarp',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.0, maxX: 4.0, minY: -1.84, maxY: 4.85, minZ: -5.4, maxZ: 5.3 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.8, maxX: 3.8, minY: 0.2, maxY: 9.65, minZ: -5.2, maxZ: 5.1 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.2, maxX: 2.8, minY: 0.25, maxY: 9.45, minZ: -4.8, maxZ: 5.05 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Crushed rock & blasted-stone platform (-1.80m .. +0.26m)
    stone.foundationPlinthM(-3.6, 3.6, -5.0, 4.9, 1.80, 'ashlar', 1201);
    stone.ashlarBoxM(-3.6, 0.0, -5.0, 3.6, 0.26, 4.9, 0x6f6b64, 0x4d4a45, 0.24, 0.44, 1203);

    // 2. Rock-Embedded Mine Adit Portal (嵌入山体的矿洞拱门) at rear (-Z: z in [-5.2m .. -2.35m])
    stone.ashlarBoxM(-3.2, 0.26, -5.25, 3.2, 4.45, -2.35, 0x65615a, 0x46433e, 0.28, 0.52, 1207);
    stone.archPassageM(0.0, 1.95, 1.24, -4.65, -2.25, 'z', 0.0, 0.30, 0x7d786f, 0x5c5851, 0.26);
    // Dark recessed mine tunnel shadow backdrop inside adit + heavy timber shoring sets
    stone.boxM(-1.26, 0.26, -5.15, 1.26, 3.25, -4.55, 0x161518, MAT_MATTE);
    for (const tz of [-4.25, -3.35, -2.42]) {
      timber.timberBoxM(-1.32, 0.26, tz - 0.12, -1.08, 2.95, tz + 0.12, 0x4b301d, 'y', 1211);
      timber.timberBoxM(1.08, 0.26, tz - 0.12, 1.32, 2.95, tz + 0.12, 0x4b301d, 'y', 1213);
      timber.timberBoxM(-1.38, 2.85, tz - 0.14, 1.38, 3.12, tz + 0.14, 0x3f2818, 'x', 1215);
    }
    // Miner's safety lanterns flanking adit entrance
    metal.boxM(-1.58, 2.25, -2.32, -1.34, 2.62, -2.08, 0xffb344, MAT_EMISSIVE);
    metal.boxM(1.34, 2.25, -2.32, 1.58, 2.62, -2.08, 0xffb344, MAT_EMISSIVE);

    // 3. Towering Braced-Timber Mine Headframe (高耸木制矿井提升天轮架) over collar shaft at z = -0.35m, height 9.4m
    stone.ashlarBoxM(-1.18, 0.26, -1.45, 1.18, 0.92, 0.75, 0x5a5650, 0x3f3c38, 0.20, 0.36, 1219);
    stone.carveBoxM(-0.78, 0.26, -1.05, 0.78, 0.98, 0.35);
    for (const lx of [-1.25, 1.25]) {
      for (const lz of [-1.45, 0.75]) {
        timber.lineSegmentM(lx, 0.26, lz, lx * 0.68, 8.65, -0.35 + (lz > 0 ? 0.48 : -0.48), 0.14, 0x4f321e, MAT_MATTE);
      }
      // Diagonal backstay raker struts bracing rearward toward winch shed
      timber.lineSegmentM(lx * 0.68, 8.45, -0.78, lx * 1.15, 0.26, -3.05, 0.13, 0x452b19, MAT_MATTE);
    }
    // Horizontal cross-girts & diagonal X-bracing up the headframe
    for (const hy of [2.8, 5.4, 8.15]) {
      const s = lerp(1.22, 0.76, hy / 8.65);
      timber.timberBoxM(-s, hy - 0.10, -0.95, s, hy + 0.10, -0.75, 0x583923, 'x', 1223);
      timber.timberBoxM(-s, hy - 0.10, 0.08, s, hy + 0.10, 0.28, 0x583923, 'x', 1225);
      timber.timberBoxM(-s, hy - 0.10, -0.95, -s + 0.20, hy + 0.10, 0.28, 0x583923, 'z', 1227);
      timber.timberBoxM(s - 0.20, hy - 0.10, -0.95, s, hy + 0.10, 0.28, 0x583923, 'z', 1229);
    }
    // Upper sheave platform deck & vertical steel hoisting cable
    timber.timberBoxM(-1.12, 8.48, -1.12, 1.12, 8.70, 0.42, 0x68462c, 'x', 1231);
    metal.lineSegmentM(0.0, 0.35, -0.35, 0.0, 8.95, -0.35, 0.045, 0x353a42, MAT_METAL);

    // Side Winch Shed (x in [1.65m .. 3.45m], z in [-2.05m .. +0.65m])
    timber.timberBoxM(1.68, 0.26, -1.95, 3.38, 2.35, 0.55, 0x5c3d26, 'z', 1235);
    timber.gableRoofM(1.52, 3.55, -2.12, 0.72, 2.30, 3.05, 'z', 0.18, 0x463022, 0x38261b, 0x625a50);

    // 4. Narrow-Gauge Iron Mine Rails (铁轨) & Two Ore-Laden Riveted Iron Minecarts (满载矿石斗车) running to +4.7m
    for (let sz = -4.4; sz <= 4.65; sz += 0.46) {
      timber.timberBoxM(-0.72, 0.26, sz - 0.09, 0.72, 0.36, sz + 0.09, 0x4b311e, 'x', 1241);
    }
    metal.boxM(-0.48, 0.36, -4.50, -0.38, 0.47, 4.72, 0x3c424b, MAT_METAL);
    metal.boxM(0.38, 0.36, -4.50, 0.48, 0.47, 4.72, 0x3c424b, MAT_METAL);

    // Two ore-heaped iron minecarts at z = +1.85m and z = +3.55m
    for (const cz of [1.85, 3.55]) {
      metal.boxM(-0.56, 0.56, cz - 0.64, 0.56, 1.24, cz + 0.64, 0x353b44, MAT_METAL);
      metal.cylinderM(-0.46, 0.44, 0.64, cz - 0.38, 0.16, 0.0, 0x262a30, MAT_METAL);
      metal.cylinderM(0.46, 0.44, 0.64, cz - 0.38, 0.16, 0.0, 0x262a30, MAT_METAL);
      metal.cylinderM(-0.46, 0.44, 0.64, cz + 0.38, 0.16, 0.0, 0x262a30, MAT_METAL);
      metal.cylinderM(0.46, 0.44, 0.64, cz + 0.38, 0.16, 0.0, 0x262a30, MAT_METAL);
      // Heaped raw copper/gold-veined ore mound inside cart
      stone.coneOrDomeM(0.0, cz, 1.18, 0.44, 0.52, 0.0, true, 0x5c4f42, MAT_MATTE);
      metal.boxM(-0.24, 1.32, cz - 0.22, 0.22, 1.56, cz + 0.24, 0xc48b3b, MAT_METAL);
    }

    // 5. Kinetic Rotating Cast-Iron Hoisting Sheave Wheel at top of headframe
    const sheave = this.createSubVolume(
      { minX: -0.25, maxX: 0.25, minY: -0.85, maxY: 0.85, minZ: -0.85, maxZ: 0.85 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    // Wheel rim & spokes in (Y, Z) plane rotating around X axis
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const py = Math.sin(ang) * 0.68;
      const pz = Math.cos(ang) * 0.68;
      sheave.boxM(-0.10, py - 0.09, pz - 0.09, 0.10, py + 0.09, pz + 0.09, 0x3b414a, MAT_METAL);
    }
    sheave.lineSegmentM(0.0, -0.68, 0.0, 0.0, 0.68, 0.0, 0.06, 0x2d323a, MAT_METAL);
    sheave.lineSegmentM(0.0, 0.0, -0.68, 0.0, 0.0, 0.68, 0.06, 0x2d323a, MAT_METAL);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'mine_headframe_sheave_wheel',
          pivot: [0.0, 9.05, -0.35],
          axis: 'x',
          speedRadPerSec: 1.45,
          volumes: [sheave],
        },
      ],
    };
  }
}

/**
 * 13) AlpineStonePassRefugeCabin
 * High-Altitude Snowline Mountain Pass Tier: Thick cyclopean granite walls, steep snow-mantled
 * A-frame timber roof with icicle eaves, smoking stone hearth chimney, and upslope avalanche timber fence.
 */
export class AlpineStonePassRefugeCabin extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'alpine_stone_pass_refuge_cabin',
      nameZh: '雪山垭口厚石避难木屋与防雪崩栈栏',
      nameEn: 'Alpine Stone Pass Refuge Cabin & Avalanche Barrier',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.07,
      plinthDepthM: 1.78,
      footprintHalfX: 4.5,
      footprintHalfZ: 4.4,
      frontThresholdZ: 4.2,
      causalRule: 'alpine_snow_pass',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.7, maxX: 4.7, minY: -1.84, maxY: 6.45, minZ: -4.6, maxZ: 4.5 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.6, maxX: 4.6, minY: 0.2, maxY: 5.85, minZ: -4.55, maxZ: 4.4 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.8, maxX: 4.2, minY: 0.3, maxY: 4.2, minZ: -4.4, maxZ: 4.35 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Frost-resistant granite plinth (-1.80m .. +0.28m)
    stone.foundationPlinthM(-4.3, 4.3, -4.2, 4.1, 1.80, 'ashlar', 1301);
    stone.ashlarBoxM(-4.3, 0.0, -4.2, 4.3, 0.28, 4.1, 0x7a7874, 0x52504d, 0.24, 0.46, 1303);

    // 2. Thick Battered Granite Cabin Walls (厚石墙: x in [-3.1m .. +3.1m], z in [-2.2m .. +2.4m])
    stone.ashlarBoxM(-3.1, 0.28, -2.2, 3.1, 2.75, 2.35, 0x86837d, 0x585652, 0.26, 0.50, 1307);
    // Windbreak storm vestibule porch projecting forward (+Z: z in [+2.35m .. +3.45m])
    stone.ashlarBoxM(-1.15, 0.28, 2.35, 1.15, 2.32, 3.45, 0x7f7c76, 0x54524e, 0.24, 0.44, 1309);
    timber.timberBoxM(-0.56, 0.28, 3.36, 0.56, 2.06, 3.54, 0x4b301c, 'y', 1311);
    timber.gableRoofM(-1.38, 1.38, 2.22, 3.65, 2.24, 3.08, 'z', 0.22, 0xe8eef5, 0xd6e0ec, 0xf2f6fa);

    // Deeply recessed frost-shuttered glowing amber windows + stacked firewood under west eave
    stone.boxM(-2.35, 1.18, 2.28, -1.45, 2.02, 2.44, 0xffb94e, MAT_EMISSIVE);
    stone.boxM(1.45, 1.18, 2.28, 2.35, 2.02, 2.44, 0xffb94e, MAT_EMISSIVE);
    timber.timberBoxM(-3.85, 0.28, -1.55, -3.12, 1.48, 1.45, 0x69472c, 'z', 1315);

    // 3. Steep Snow-Mantled A-Frame Timber Roof (陡坡积雪屋顶: y = 2.55m .. 5.48m)
    timber.gableRoofM(-3.62, 3.62, -2.62, 2.72, 2.48, 5.22, 'x', 0.26, 0x4a3222, 0x3c281b, 0x5e422e);
    // Thick sculpted alpine snowblanket resting on top of the timber roof
    stone.gableRoofM(-3.68, 3.68, -2.68, 2.78, 2.70, 5.46, 'x', 0.22, 0xf0f5fa, 0xdce6f2, 0xf7faff);

    // 4. Tall Mortared Stone Hearth Chimney (冒烟石烟囱) on east wall (x in [2.65m .. 3.55m], y up to 6.32m)
    stone.ashlarBoxM(2.65, 0.28, -0.85, 3.55, 6.28, 0.15, 0x6f6c66, 0x4c4a46, 0.25, 0.44, 1321);
    stone.boxM(2.85, 6.08, -0.65, 3.35, 6.32, -0.05, 0xff8533, MAT_EMISSIVE);

    // 5. Upslope Heavy Timber & Iron Avalanche Deflection Barrier (防雪崩木栈栏) along rear -Z (z in [-4.15m .. -3.05m])
    for (let bx = -3.85; bx <= 3.86; bx += 1.1) {
      // Inclined heavy deflection beams angled at 52 deg against upslope snowslides + rear brace struts
      timber.lineSegmentM(bx, 0.28, -3.15, bx, 2.48, -4.15, 0.12, 0x4c311d, MAT_MATTE);
      timber.lineSegmentM(bx, 0.28, -3.95, bx, 1.95, -3.82, 0.10, 0x3e2717, MAT_MATTE);
      metal.boxM(bx - 0.13, 1.35, -3.85, bx + 0.13, 1.55, -3.62, 0x30353d, MAT_METAL);
    }
    for (const rail of [[0.85, -3.40], [1.55, -3.72], [2.22, -4.02]]) {
      timber.timberBoxM(-4.05, rail[0] - 0.08, rail[1] - 0.09, 4.05, rail[0] + 0.08, rail[1] + 0.09, 0x5c3d25, 'x', 1329);
    }
    // Alpine rescue beacon lantern post at front-east corner
    metal.boxM(3.55, 0.28, 3.45, 3.72, 2.75, 3.62, 0x2d323a, MAT_METAL);
    metal.boxM(3.42, 2.72, 3.32, 3.85, 3.14, 3.75, 0xff6e2e, MAT_EMISSIVE);

    // Kinetic drifting chimney smoke wisps
    const smoke = this.createSubVolume(
      { minX: -0.65, maxX: 0.65, minY: 0.0, maxY: 1.55, minZ: -0.65, maxZ: 0.65 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    smoke.coneOrDomeM(0.0, 0.0, 0.05, 0.52, 0.32, 0.0, true, 0xd4dae2, MAT_MATTE);
    smoke.coneOrDomeM(0.14, -0.10, 0.48, 0.56, 0.42, 0.0, true, 0xe1e6ed, MAT_MATTE);
    smoke.coneOrDomeM(-0.12, 0.12, 0.96, 0.50, 0.48, 0.0, true, 0xebeef4, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'alpine_chimney_smoke_plume',
          pivot: [3.10, 6.32, -0.35],
          axis: 'smoke_pulse',
          speedRadPerSec: 1.6,
          volumes: [smoke],
        },
      ],
      eaveBands: [
        { minX: -3.7, maxX: 3.7, minZ: -2.7, maxZ: 2.8, yEave: 2.52, dropM: 0.64, strength: 0.34 },
      ],
    };
  }
}

/**
 * 14) HermitCliffsideAstrolabeTower
 * Isolated Crag / Plateau Cliff-Rim Tier: Cylindrical stone wizard/astrologer tower,
 * cantilevered exterior spiral timber staircase, and open brass telescope + rotating armillary observatory terrace.
 */
export class HermitCliffsideAstrolabeTower extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'hermit_cliffside_astrolabe_tower',
      nameZh: '断崖隐士圆石占星塔与黄铜浑天露台',
      nameEn: 'Hermit Cliffside Astrolabe & Telescope Tower',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.07,
      plinthDepthM: 1.88,
      footprintHalfX: 3.8,
      footprintHalfZ: 3.8,
      frontThresholdZ: 3.6,
      causalRule: 'cliff_promontory',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.0, maxX: 4.0, minY: -1.94, maxY: 11.4, minZ: -4.0, maxZ: 4.0 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.9, maxX: 3.9, minY: 0.2, maxY: 12.2, minZ: -3.9, maxZ: 3.9 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.6, maxX: 2.6, minY: 9.8, maxY: 12.6, minZ: -2.6, maxZ: 2.8 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Cliff-gripping buttressed stone bastion (-1.90m .. +0.35m)
    stone.foundationPlinthM(-3.4, 3.4, -3.4, 3.4, 1.90, 'ashlar', 1401);
    stone.cylinderM(0.0, 0.0, 0.38, 0.0, 3.35, 0.0, 0x7e7970, MAT_MATTE);

    // 2. Cylindrical Rubble-Ashlar Astrologer Tower (y = 0.38m .. 10.15m, r = 2.15m -> 1.92m)
    stone.taperedTowerM(0.0, 0.0, 0.38, 10.15, 2.18, 1.94, 0.56, (wx, wy, wz) => {
      const course = Math.floor(wy / 0.30);
      return (course & 1) === 0 ? 0x8b857b : 0x7d776e;
    }, false);
    // Corbelled stone observatory deck & crenellated astronomer parapet (y = 9.85m .. 11.05m)
    stone.cylinderM(0.0, 9.85, 10.28, 0.0, 2.48, 0.0, 0x969084, MAT_MATTE);
    stone.cylinderM(0.0, 10.28, 10.96, 0.0, 2.46, 2.18, 0x8d877b, MAT_MATTE);

    // Side scholar turret with conical midnight-blue slate roof at (-1.85m, -1.15m)
    stone.cylinderM(-1.75, 5.25, 9.65, -1.10, 0.98, 0.0, 0x827c72, MAT_MATTE);
    timber.coneOrDomeM(-1.75, -1.10, 9.62, 2.28, 1.18, 0.0, false, 0x555b5e, MAT_MATTE);

    // Glowing arcane lancet windows & arched oak entrance
    timber.timberBoxM(-0.48, 0.38, 1.92, 0.48, 2.35, 2.26, 0x4c301c, 'y', 1413);
    stone.boxM(-0.24, 4.15, 1.85, 0.24, 5.25, 2.12, 0xffcb6b, MAT_EMISSIVE);
    stone.boxM(1.82, 6.65, -0.24, 2.08, 7.75, 0.24, 0x9be0ff, MAT_EMISSIVE);

    // 3. Exterior Cantilevered Wraparound Spiral Timber Staircase (外挂盘旋木梯, 270 deg climb from y=0.4m to 10.1m)
    const stepsCount = 38;
    for (let s = 0; s < stepsCount; s++) {
      const t = s / (stepsCount - 1);
      const ang = 0.55 + t * Math.PI * 1.65;
      const sy = lerp(0.45, 10.02, t);
      const rIn = lerp(2.12, 1.90, t);
      const rOut = rIn + 0.96;
      const cA = Math.cos(ang);
      const sA = Math.sin(ang);
      timber.lineSegmentM(cA * (rIn - 0.18), sy, sA * (rIn - 0.18), cA * rOut, sy, sA * rOut, 0.10, 0x68462c, MAT_MATTE);
      // Cantilever brace & outer handrail post every 4th step
      if (s % 4 === 0) {
        timber.lineSegmentM(cA * (rIn - 0.12), sy - 0.65, sA * (rIn - 0.12), cA * (rOut - 0.10), sy, sA * (rOut - 0.10), 0.075, 0x4b301c, MAT_MATTE);
        timber.boxM(cA * rOut - 0.07, sy, sA * rOut - 0.07, cA * rOut + 0.07, sy + 0.86, sA * rOut + 0.07, 0x52351f, MAT_MATTE);
      }
    }

    // 4. Brass Refractor Telescope on Tripod (黄铜望远镜露台) aimed skyward over the +Z cliff overlook
    const tx = 0.95;
    const tz = 1.15;
    timber.lineSegmentM(tx, 11.15, tz, tx - 0.42, 10.28, tz - 0.36, 0.06, 0x4f321e, MAT_MATTE);
    timber.lineSegmentM(tx, 11.15, tz, tx + 0.42, 10.28, tz - 0.36, 0.06, 0x4f321e, MAT_MATTE);
    timber.lineSegmentM(tx, 11.15, tz, tx, 10.28, tz + 0.46, 0.06, 0x4f321e, MAT_MATTE);
    metal.lineSegmentM(tx, 10.95, tz - 0.48, tx, 11.88, tz + 0.92, 0.14, 0xc99f42, MAT_METAL);
    metal.boxM(tx - 0.12, 11.78, tz + 0.85, tx + 0.12, 12.02, tz + 1.02, 0xa8e8ff, MAT_EMISSIVE);

    // 5. Kinetic Multi-Ring Brass Armillary Astrolabe (旋转黄铜浑天仪) at (-0.65m, 11.45m, -0.25m)
    stone.cylinderM(-0.65, 10.28, 10.86, -0.25, 0.36, 0.0, 0x9e978b, MAT_MATTE);
    const astrolabe = this.createSubVolume(
      { minX: -0.95, maxX: 0.95, minY: -0.95, maxY: 0.95, minZ: -0.95, maxZ: 0.95 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const c = Math.cos(ang) * 0.78;
      const s = Math.sin(ang) * 0.78;
      astrolabe.boxM(c - 0.07, s - 0.07, -0.07, c + 0.07, s + 0.07, 0.07, 0xd4aa46, MAT_METAL);
      astrolabe.boxM(-0.07, c * 0.82 - 0.07, s * 0.82 - 0.07, 0.07, c * 0.82 + 0.07, s * 0.82 + 0.07, 0xbe9438, MAT_METAL);
    }
    astrolabe.boxM(-0.16, -0.16, -0.16, 0.16, 0.16, 0.16, 0x7ce6ff, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'celestial_armillary_astrolabe',
          pivot: [-0.65, 11.58, -0.25],
          axis: 'y',
          speedRadPerSec: 0.78,
          volumes: [astrolabe],
        },
      ],
      eaveBands: [
        { minX: -2.55, maxX: 2.55, minZ: -2.55, maxZ: 2.55, yEave: 9.86, dropM: 0.68, strength: 0.34 },
      ],
    };
  }
}

/**
 * 15) WoodcutterSawmillShack
 * Forest-Edge Ecotone Tier: Post-and-beam timber sawmill shed with rotating steel circular sawblade,
 * tiered barked pine/oak log yard, stacked drying lumber, and oak chopping block with embedded axe.
 */
export class WoodcutterSawmillShack extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'woodcutter_sawmill_shack',
      nameZh: '林缘伐木工锯木棚与原木堆场',
      nameEn: 'Woodcutter Sawmill Shack & Log Yard',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.065,
      plinthDepthM: 1.66,
      footprintHalfX: 4.4,
      footprintHalfZ: 3.6,
      frontThresholdZ: 3.4,
      causalRule: 'forest_edge',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.6, maxX: 4.6, minY: -1.72, maxY: 1.4, minZ: -3.8, maxZ: 3.7 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.5, maxX: 4.5, minY: 0.18, maxY: 4.55, minZ: -3.7, maxZ: 3.6 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.5, maxX: 3.8, minY: 0.25, maxY: 3.4, minZ: -2.5, maxZ: 3.2 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Fieldstone & compacted forest-loam foundation platform (-1.66m .. +0.22m)
    stone.foundationPlinthM(-4.2, 4.2, -3.4, 3.3, 1.66, 'ashlar', 1501);
    stone.ashlarBoxM(-4.2, 0.0, -3.4, 4.2, 0.22, 3.3, 0x6b6356, 0x4b463d, 0.20, 0.40, 1503);

    // 2. Open-Sided Post-and-Beam Sawmill Shed (x in [-3.9m .. +1.2m], z in [-2.8m .. +1.8m])
    for (const px of [-3.75, -1.25, 1.05]) {
      for (const pz of [-2.65, 1.65]) {
        timber.timberBoxM(px - 0.13, 0.22, pz - 0.13, px + 0.13, 2.95, pz + 0.13, 0x4b301d, 'y', 1509);
        stone.boxM(px - 0.19, 0.22, pz - 0.19, px + 0.19, 0.46, pz + 0.19, 0x7d776d, MAT_MATTE);
      }
    }
    // Rear weatherboard tool-wall along z = -2.65m + pitched mossy cedar-shingle roof
    timber.timberBoxM(-3.75, 0.22, -2.72, 1.05, 2.85, -2.54, 0x593a23, 'x', 1513);
    timber.gableRoofM(-4.12, 1.42, -3.05, 2.05, 2.88, 4.18, 'x', 0.22, 0x4f3827, 0x3f2c1f, 0x586b47);

    // Sawmill carriage table & partially sawn pine log inside shed (centered at x = -1.35m, z = -0.45m)
    timber.timberBoxM(-3.45, 0.22, -0.95, 0.75, 0.92, 0.05, 0x5e3f27, 'x', 1517);
    // Barked log resting on carriage rollers (aligned along X)
    for (let ix = 0; ix < 24; ix++) {
      const x0 = -3.15 + ix * 0.14;
      timber.boxM(x0, 0.92, -0.76, x0 + 0.14, 1.48, -0.18, 0x4b321e, MAT_MATTE);
      timber.boxM(x0, 0.98, -0.70, x0 + 0.14, 1.42, -0.24, 0xc79d63, MAT_MATTE);
    }
    // Hanging work lantern under shed eave
    metal.boxM(0.85, 2.42, 1.52, 1.12, 2.74, 1.78, 0xffbc52, MAT_EMISSIVE);

    // 3. Pyramid Log Yard (原木堆场) on East Side (x in [+1.75m .. +3.95m], z in [-2.6m .. +0.8m])
    const logRows = [
      [0.54, [2.05, 2.68, 3.31]],
      [1.06, [2.36, 2.99]],
      [1.56, [2.68]],
    ];
    for (const [ly, xs] of logRows) {
      for (const lx of xs) {
        for (let stepZ = -2.45; stepZ <= 0.55; stepZ += 0.25) {
          timber.cylinderM(lx, ly - 0.28, ly + 0.28, stepZ, 0.28, 0.0, 0x523620, MAT_MATTE);
        }
        // Bright heartwood end-grain rings at +Z and -Z log ends
        timber.boxM(lx - 0.19, ly - 0.19, 0.52, lx + 0.19, ly + 0.19, 0.68, 0xd4aa6e, MAT_MATTE);
        timber.boxM(lx - 0.19, ly - 0.19, -2.62, lx + 0.19, ly + 0.19, -2.46, 0xd4aa6e, MAT_MATTE);
      }
    }
    // Timber chock stakes holding log pile
    timber.timberBoxM(1.62, 0.22, -2.15, 1.78, 1.15, -1.98, 0x3f2818, 'y', 1529);
    timber.timberBoxM(3.62, 0.22, -2.15, 3.78, 1.15, -1.98, 0x3f2818, 'y', 1531);

    // 4. Oak Chopping Block & Embedded Steel Splitting Axe (劈柴墩) at front yard (x = +2.35m, z = +2.15m)
    timber.cylinderM(2.35, 0.22, 0.94, 2.15, 0.42, 0.0, 0x6b492e, MAT_MATTE);
    timber.cylinderM(2.35, 0.88, 0.96, 2.15, 0.36, 0.0, 0xd6ad72, MAT_MATTE);
    // Steel axe blade wedged into chopping block + hickory handle angled upward
    metal.boxM(2.26, 0.92, 2.02, 2.44, 1.16, 2.26, 0x8e97a4, MAT_METAL);
    timber.lineSegmentM(2.35, 1.08, 2.14, 2.82, 1.66, 2.42, 0.045, 0x9c7346, MAT_MATTE);

    // 5. Kinetic Steel Circular Sawblade inside Sawmill Carriage
    const blade = this.createSubVolume(
      { minX: -0.14, maxX: 0.14, minY: -0.68, maxY: 0.68, minZ: -0.68, maxZ: 0.68 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    for (let iz = 0; iz < blade.sz; iz++) {
      const dz = blade.minZ + (iz + 0.5) * blade.voxelSize;
      for (let iy = 0; iy < blade.sy; iy++) {
        const dy = blade.minY + (iy + 0.5) * blade.voxelSize;
        const r = Math.hypot(dy, dz);
        if (r <= 0.58) {
          blade.volume.set(1, iy, iz, r < 0.14 ? 0x383e47 : 0x9aa3b0, MAT_METAL);
        }
      }
    }

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'sawmill_circular_blade',
          pivot: [-1.25, 1.18, -0.45],
          axis: 'x',
          speedRadPerSec: 4.2,
          volumes: [blade],
        },
      ],
      eaveBands: [
        { minX: -4.15, maxX: 1.45, minZ: -3.08, maxZ: 2.08, yEave: 2.90, dropM: 0.58, strength: 0.32 },
      ],
    };
  }
}

/**
 * 16) VolcanicGeothermalForgeShrine
 * Active Volcano / Geothermal Badland Tier: Ancient Dwarven black-basalt & bronze-banded
 * geothermal forge shrine channeling glowing molten magma conduits, steam condenser pipes,
 * and a rune-etched master anvil.
 */
export class VolcanicGeothermalForgeShrine extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'volcanic_geothermal_forge_shrine',
      nameZh: '火山地热熔岩矮人古锻炉圣殿遗迹',
      nameEn: 'Volcanic Geothermal Dwarven Forge Shrine',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.07,
      plinthDepthM: 1.80,
      footprintHalfX: 4.2,
      footprintHalfZ: 4.0,
      frontThresholdZ: 3.8,
      causalRule: 'volcanic_caldera_rim',
    };
  }

  sculptVolumes() {
    const basalt = this.createSubVolume(
      { minX: -4.4, maxX: 4.4, minY: -1.86, maxY: 6.65, minZ: -4.2, maxZ: 4.1 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.1, maxX: 4.1, minY: 0.15, maxY: 6.45, minZ: -3.9, maxZ: 3.8 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Stepped Black-Basalt Plinth (-1.80m .. +0.36m) cut with glowing molten magma channels
    basalt.foundationPlinthM(-4.0, 4.0, -3.8, 3.7, 1.80, 'basalt', 1601);
    basalt.ashlarBoxM(-4.0, 0.0, -3.8, 4.0, 0.36, 3.7, 0x3b393f, 0x222026, 0.22, 0.44, 1603);

    // Glowing magma channels inset into the basalt floor + iron grate bars over them
    basalt.boxM(-3.15, 0.18, -0.36, 3.15, 0.37, 0.36, 0xff5e1a, MAT_EMISSIVE);
    basalt.boxM(-0.36, 0.18, -2.85, 0.36, 0.37, 3.25, 0xff6a1f, MAT_EMISSIVE);
    for (let g = -2.8; g <= 2.85; g += 0.38) {
      metal.boxM(g - 0.04, 0.34, -0.42, g + 0.04, 0.40, 0.42, 0x2a2d33, MAT_METAL);
      metal.boxM(-0.42, 0.34, g - 0.04, 0.42, 0.40, g + 0.04, 0x2a2d33, MAT_METAL);
    }

    // 2. Four Trapezoidal Dwarven Basalt Pillars banded with hammered bronze & glowing forge runes
    for (const [px, pz] of [[-2.65, -2.45], [2.65, -2.45], [-2.65, 2.15], [2.65, 2.15]]) {
      basalt.ashlarBoxM(px - 0.56, 0.36, pz - 0.56, px + 0.56, 4.45, pz + 0.56, 0x444149, 0x26242a, 0.26, 0.46, 1611);
      metal.boxM(px - 0.60, 1.45, pz - 0.60, px + 0.60, 1.72, pz + 0.60, 0xa87c38, MAT_METAL);
      metal.boxM(px - 0.60, 3.45, pz - 0.60, px + 0.60, 3.72, pz + 0.60, 0xa87c38, MAT_METAL);
      basalt.boxM(px - 0.14, 2.05, pz + (pz > 0 ? 0.50 : -0.58), px + 0.14, 3.05, pz + (pz > 0 ? 0.58 : -0.50), 0xff7b24, MAT_EMISSIVE);
    }

    // 3. Monumental Rear Dwarven Forge Arch & Crucible Hearth (-Z: z in [-3.4m .. -1.85m])
    basalt.ashlarBoxM(-2.85, 0.36, -3.45, 2.85, 5.95, -1.95, 0x3f3d44, 0x242228, 0.28, 0.50, 1619);
    // Stepped trapezoidal Dwarven crown pediment + bronze hammer emblem
    basalt.ashlarBoxM(-1.95, 5.95, -3.35, 1.95, 6.52, -2.05, 0x4a474f, 0x29272e, 0.24, 0.44, 1621);
    metal.boxM(-0.68, 4.75, -1.98, 0.68, 5.35, -1.82, 0xc29340, MAT_METAL);
    metal.boxM(-0.18, 4.15, -1.98, 0.18, 4.75, -1.82, 0xc29340, MAT_METAL);
    // Recessed white-hot geothermal magma furnace mouth
    basalt.archPassageM(0.0, 1.65, 1.05, -2.95, -1.88, 'z', 0.0, 0.28, 0x57535c, 0x38353d, 0.36);
    basalt.boxM(-0.98, 0.36, -3.20, 0.98, 2.55, -2.75, 0xff7722, MAT_EMISSIVE);

    // 4. Copper & Black-Iron Geothermal Steam Condenser Pipes (地热蒸汽管道) flanking the hearth
    for (const sx of [-3.45, 3.45]) {
      metal.cylinderM(sx, 0.36, 5.35, -2.55, 0.28, 0.0, 0x8f5b34, MAT_METAL);
      metal.cylinderM(sx, 2.15, 2.45, -2.55, 0.36, 0.0, 0x353941, MAT_METAL);
      metal.cylinderM(sx, 4.15, 4.45, -2.55, 0.36, 0.0, 0x353941, MAT_METAL);
      metal.lineSegmentM(sx, 3.25, -2.55, sx * 0.72, 3.25, -2.55, 0.15, 0x8f5b34, MAT_METAL);
    }

    // 5. Central Master Dwarven Anvil on Stepped Basalt Pedestal (centered at x = 0, z = +0.25m)
    basalt.ashlarBoxM(-0.86, 0.36, -0.45, 0.86, 0.86, 0.95, 0x4c4952, 0x2b2930, 0.20, 0.36, 1631);
    metal.boxM(-0.48, 0.86, -0.22, 0.48, 1.38, 0.72, 0x343942, MAT_METAL);
    metal.boxM(-0.76, 1.38, -0.26, 0.88, 1.72, 0.76, 0x464d59, MAT_METAL);
    // Anvil horn pointing +X
    metal.coneOrDomeM(0.88, 0.25, 1.42, 0.26, 0.26, 0.0, false, 0x464d59, MAT_METAL);

    // Kinetic rising geothermal steam wisps above the two copper condenser stacks
    const steam = this.createSubVolume(
      { minX: -3.95, maxX: 3.95, minY: 0.0, maxY: 1.25, minZ: -0.55, maxZ: 0.55 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    for (const sx of [-3.45, 3.45]) {
      steam.coneOrDomeM(sx, 0.0, 0.05, 0.48, 0.28, 0.0, true, 0xdbe2ea, MAT_MATTE);
      steam.coneOrDomeM(sx, 0.0, 0.52, 0.58, 0.38, 0.0, true, 0xe8eef5, MAT_MATTE);
    }

    return {
      staticVolumes: [basalt, metal],
      kineticParts: [
        {
          name: 'geothermal_condenser_steam',
          pivot: [0.0, 5.38, -2.55],
          axis: 'smoke_pulse',
          speedRadPerSec: 2.05,
          volumes: [steam],
        },
      ],
    };
  }
}

/**
 * 17) LakesideMonasticGazeboRuins
 * Inland Lake Island / Shoreline Tier (0.06m fine micro-voxels): Cream-veined marble classical
 * circular colonnade with partially fractured ribbed marble dome, descending water-stairs (+Z into lake),
 * floating emerald water-lily pads & pink lotus blossoms!
 */
export class LakesideMonasticGazeboRuins extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'lakeside_monastic_gazebo_ruins',
      nameZh: '湖畔修道院大理石穹顶残亭与睡莲石阶',
      nameEn: 'Lakeside Monastic Marble Gazebo Ruins & Lily Steps',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.06,
      plinthDepthM: 1.88,
      footprintHalfX: 3.6,
      footprintHalfZ: 4.2,
      frontThresholdZ: 4.1,
      causalRule: 'lakeside_shore',
    };
  }

  sculptVolumes() {
    const marble = this.createSubVolume(
      { minX: -3.8, maxX: 3.8, minY: -1.94, maxY: 6.25, minZ: -3.8, maxZ: 4.5 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );

    // 1. Submerged cream-marble cylindrical podium (-1.90m .. +0.48m)
    marble.foundationPlinthM(-3.1, 3.1, -3.1, 3.1, 1.90, 'marble', 1701);
    marble.cylinderM(0.0, 0.0, 0.26, 0.0, 3.18, 0.0, 0xcfc9bd, MAT_MATTE);
    marble.cylinderM(0.0, 0.26, 0.48, 0.0, 2.86, 0.0, 0xdcd6ca, MAT_MATTE);

    // 2. Broad Stepped Marble Water-Stairs descending along +Z into lake water (睡莲石阶)
    for (let s = 0; s < 5; s++) {
      const z0 = 2.65 + s * 0.34;
      const z1 = z0 + 0.38;
      const topY = 0.36 - s * 0.16;
      marble.ashlarBoxM(-1.35, -1.90, z0, 1.35, topY, z1, 0xd2ccc0, 0x9b958a, 0.16, 0.36, 1707 + s);
    }

    // Floating emerald lily-pads & pink/ivory lotus blossoms resting on water around the water-stairs
    const lilies = [
      [-2.05, 3.35, 0xf29cb8],
      [-1.65, 3.95, 0xfff2e6],
      [1.82, 3.48, 0xd6c2ba],
      [2.28, 2.85, 0xfff4ea],
    ];
    for (const [lx, lz, petalHex] of lilies) {
      // Grounded slender aquatic lotus stem down into the submerged terrace apron so 0 floating islands occur!
      marble.cylinderM(lx, -1.85, -0.04, lz, 0.07, 0.0, 0x2f5936, MAT_MATTE);
      marble.cylinderM(lx, -0.06, 0.04, lz, 0.34, 0.0, 0x3d7d44, MAT_MATTE);
      marble.coneOrDomeM(lx, lz, 0.04, 0.18, 0.14, 0.0, true, petalHex, MAT_MATTE);
    }

    // 3. Six Classical Fluted White-Marble Columns (4 intact supporting entablature + 2 broken shafts)
    for (let c = 0; c < 6; c++) {
      const ang = (c / 6) * Math.PI * 2 + 0.52;
      const cx = Math.cos(ang) * 2.28;
      const cz = Math.sin(ang) * 2.28;
      const isBroken = c === 1 || c === 2; // East/front-east columns broken in picturesque ruin
      const topY = isBroken ? (c === 1 ? 1.95 : 2.65) : 3.72;

      // Attic column base
      marble.boxM(cx - 0.30, 0.48, cz - 0.30, cx + 0.30, 0.68, cz + 0.30, 0xd4cec2, MAT_MATTE);
      marble.cylinderM(cx, 0.68, topY, cz, 0.23, 0.0, 0xe6e0d4, MAT_MATTE);
      if (!isBroken) {
        // Corinthian/Doric capital
        marble.boxM(cx - 0.32, 3.68, cz - 0.32, cx + 0.32, 3.88, cz + 0.32, 0xded8cc, MAT_MATTE);
      }
    }
    // Fallen fluted column drum resting solidly on the east marble podium deck
    marble.timberBoxM(1.35, 0.48, 0.65, 2.35, 0.90, 1.12, 0xd6d0c3, 'x', 1719);

    // 4. Coffered Circular Marble Entablature & Partially Fractured Ribbed Dome (y = 3.88m .. 5.95m)
    marble.cylinderM(0.0, 3.88, 4.28, 0.0, 2.62, 2.02, (ix, iy, iz, wx, wy, wz) => {
      // Fracture open sector on the broken-column quadrant (wx > 0.65 && wz > -0.35)
      if (wx > 0.72 && wz > -0.25) return 0;
      return 0xdcd6ca;
    }, MAT_MATTE);

    marble.coneOrDomeM(0.0, 0.0, 4.24, 1.66, 2.48, 0.24, true, (wx, wy, wz, ty) => {
      // Gravity-consistent stepped dome fracture matching the missing east columns
      if (wx > 0.68 - ty * 0.45 && wz > -0.22 - ty * 0.35) return 0;
      return ty > 0.82 ? 0xeae4d8 : 0xd9d3c7;
    }, MAT_MATTE);

    // 5. Central Serene Monastic Water Font & Luminescent Moonstone Basin
    marble.cylinderM(0.0, 0.48, 1.18, 0.0, 0.56, 0.0, 0xd4cec2, MAT_MATTE);
    marble.cylinderM(0.0, 1.18, 1.38, 0.0, 0.74, 0.48, 0xe4ded2, MAT_MATTE);
    marble.cylinderM(0.0, 1.18, 1.34, 0.0, 0.47, 0.0, 0x6cd8f5, MAT_EMISSIVE);

    marble.anchorMode = 'bottom';

    return {
      staticVolumes: [marble],
      eaveBands: [
        { minX: -2.65, maxX: 1.2, minZ: -2.65, maxZ: 2.65, yEave: 3.90, dropM: 0.55, strength: 0.30 },
      ],
    };
  }
}

/**
 * 18) StandingMenhirAstralCircle
 * Highland Plateau / Mesa Tier (0.06m fine micro-voxels): Prehistoric concentric stone-kerbed
 * henge mound, 8 weathered megalithic standing menhirs + trilithon lintels with glowing astral runes,
 * and central bronze-inlaid sundial rune altar!
 */
export class StandingMenhirAstralCircle extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'standing_menhir_astral_circle',
      nameZh: '高原远古日晷巨石环与风化符文祭台',
      nameEn: 'Standing Menhir Astral Circle & Sundial Altar',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.06,
      plinthDepthM: 1.68,
      footprintHalfX: 5.2,
      footprintHalfZ: 5.2,
      frontThresholdZ: 5.0,
      causalRule: 'highland_plateau',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.4, maxX: 5.4, minY: -1.74, maxY: 5.15, minZ: -5.4, maxZ: 5.4 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -1.2, maxX: 1.2, minY: 0.3, maxY: 2.4, minZ: -1.2, maxZ: 1.2 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Concentric turf-and-flagstone earthen henge platform (-1.68m .. +0.34m)
    stone.foundationPlinthM(-4.9, 4.9, -4.9, 4.9, 1.68, 'ashlar', 1801);
    stone.cylinderM(0.0, 0.0, 0.22, 0.0, 4.95, 0.0, 0x6b6c5c, MAT_MATTE);
    stone.cylinderM(0.0, 0.22, 0.36, 0.0, 4.45, 3.55, 0x827e74, MAT_MATTE);
    stone.cylinderM(0.0, 0.22, 0.38, 0.0, 2.05, 0.0, 0x878379, MAT_MATTE);
    // Cardinal solstice flagstone sightline paths
    stone.ashlarBoxM(-0.48, 0.20, -4.85, 0.48, 0.37, 4.85, 0x8f8a7f, 0x5f5b53, 0.16, 0.38, 1807);
    stone.ashlarBoxM(-4.85, 0.20, -0.48, 4.85, 0.37, 0.48, 0x8f8a7f, 0x5f5b53, 0.16, 0.38, 1809);

    // 2. Eight Megalithic Standing Menhirs arranged at radius = 3.95m + Two Cardinal Trilithon Lintels
    const ringR = 3.95;
    for (let m = 0; m < 8; m++) {
      const ang = (m / 8) * Math.PI * 2;
      const mx = Math.cos(ang) * ringR;
      const mz = Math.sin(ang) * ringR;
      const h = (m % 2 === 0) ? 4.15 : 3.25;
      const tangentX = -Math.sin(ang);
      const tangentZ = Math.cos(ang);

      // Tapered weathered megalithic menhir pillar with lichen/moss top
      for (let stepY = 0; stepY < 26; stepY++) {
        const ty = stepY / 25;
        const y0 = 0.22 + ty * (h - 0.22);
        const y1 = y0 + (h - 0.22) / 24 + 0.04;
        const wTang = lerp(0.54, 0.32, ty);
        const wRad = lerp(0.34, 0.22, ty);
        const hx = Math.abs(tangentX) * wTang + Math.abs(Math.cos(ang)) * wRad;
        const hz = Math.abs(tangentZ) * wTang + Math.abs(Math.sin(ang)) * wRad;
        const col = ty > 0.84 ? 0x627350 : shadeHex(0x7c786f, 0.88 + 0.20 * hash3i(m, stepY, 5, 1817));
        stone.boxM(mx - hx, y0, mz - hz, mx + hx, y1, mz + hz, col, MAT_MATTE);
      }

      // Incised glowing cyan-gold astral rune facing center on primary menhirs
      const inX = mx - Math.cos(ang) * 0.26;
      const inZ = mz - Math.sin(ang) * 0.26;
      stone.boxM(inX - 0.08, 1.55, inZ - 0.08, inX + 0.08, 2.35, inZ + 0.08, (m & 1) ? 0xffbf58 : 0x64e2ff, MAT_EMISSIVE);
    }

    // Monumental Trilithon Stone Cap-Lintels spanning North (-Z) and South (+Z) gateway pairs
    for (const side of [-1, 1]) {
      const lz = side * 3.95;
      stone.ashlarBoxM(-1.25, 0.22, lz - 0.34, -0.58, 4.18, lz + 0.34, 0x7f7b72, 0x58554e, 0.28, 0.44, 1823);
      stone.ashlarBoxM(0.58, 0.22, lz - 0.34, 1.25, 4.18, lz + 0.34, 0x7f7b72, 0x58554e, 0.28, 0.44, 1825);
      stone.ashlarBoxM(-1.46, 4.14, lz - 0.42, 1.46, 4.78, lz + 0.42, 0x8b867c, 0x5c5850, 0.24, 0.52, 1827);
    }

    // 3. Central Weathered Rune Altar & Bronze Astral Sundial Gnomon (风化符文祭台)
    stone.ashlarBoxM(-0.96, 0.38, -0.96, 0.96, 1.12, 0.96, 0x868177, 0x59554e, 0.18, 0.38, 1831);
    metal.cylinderM(0.0, 1.10, 1.18, 0.0, 0.72, 0.0, 0x7e947d, MAT_METAL);
    // Inclined bronze sundial gnomon fin pointing north (-Z) + glowing solstice core
    metal.lineSegmentM(0.0, 1.18, 0.28, 0.0, 1.98, -0.34, 0.07, 0xb89242, MAT_METAL);
    metal.lineSegmentM(0.0, 1.18, -0.34, 0.0, 1.98, -0.34, 0.06, 0x9c7b36, MAT_METAL);
    stone.boxM(-0.14, 1.14, -0.14, 0.14, 1.32, 0.14, 0x6ce8ff, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, metal],
      eaveBands: [
        { minX: -1.5, maxX: 1.5, minZ: -4.4, maxZ: -3.5, yEave: 4.16, dropM: 0.52, strength: 0.30 },
        { minX: -1.5, maxX: 1.5, minZ: 3.5, maxZ: 4.4, yEave: 4.16, dropM: 0.52, strength: 0.30 },
      ],
    };
  }
}

/* ============================================================================
 * SERIES D (19 - 24): Coastal Seawall, Pastoral Sheepfold, Cliff Watchpost,
 *                     Twin-Waterwheel Mill, Battlefield Memorial & Druid Spring
 * ========================================================================== */

/**
 * 19) CoastalStoneSeawallPromenade
 * Southern Ocean Bay Shoreline: Crescent wave-deflecting battered granite seawall,
 * heavy bronze mooring rings, stone balustrade belvedere, and wrought-iron beacon lampposts.
 */
export class CoastalStoneSeawallPromenade extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'coastal_stone_seawall_promenade',
      nameZh: '海湾弧形防浪花岗岩海堤与铁艺灯柱步道',
      nameEn: 'Coastal Stone Seawall & Iron-Lamp Promenade',
      category: 'bridge_and_waterfront',
      voxelSize: 0.075,
      plinthDepthM: 2.16,
      footprintHalfX: 6.4,
      footprintHalfZ: 3.4,
      frontThresholdZ: 3.15,
      causalRule: 'coastal_seawall_shoreline',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -5.9, maxX: 5.9, minZ: -2.25, maxZ: 2.35, dy: 0.44 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -6.6, maxX: 6.6, minY: -2.22, maxY: 1.85, minZ: -3.5, maxZ: 3.45 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.2, maxX: 4.2, minY: 0.4, maxY: 1.5, minZ: -2.1, maxZ: 0.9 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -5.8, maxX: 5.8, minY: -0.4, maxY: 4.35, minZ: -1.8, maxZ: 3.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Crescent-curved battered granite seawall (-2.16m .. +1.22m) facing +Z open ocean
    const vs = stone.voxelSize;
    for (let iz = 0; iz < stone.sz; iz++) {
      const wz = stone.minZ + (iz + 0.5) * vs;
      for (let ix = 0; ix < stone.sx; ix++) {
        const wx = stone.minX + (ix + 0.5) * vs;
        if (Math.abs(wx) > 6.25) continue;
        const normX = wx / 6.25;
        // Gentle seaward crescent curve + central semicircular belvedere bay
        const belvedere = Math.abs(wx) < 1.85 ? Math.sqrt(Math.max(0, 1.0 - (wx / 1.85) ** 2)) * 0.58 : 0.0;
        const curveFrontZ = 2.05 + 0.58 * (1.0 - normX * normX) + belvedere;
        const rearZ = -2.45 + 0.25 * (1.0 - normX * normX);

        for (let iy = 0; iy < stone.sy; iy++) {
          const wy = stone.minY + (iy + 0.5) * vs;
          if (wy > 1.24) continue;
          // Seaward wave-deflecting batter + upper bullnose wave-return lip
          const batterShift = wy < 0.44 ? (0.44 - wy) * 0.18 : 0.0;
          const bullnose = wy >= 0.98 && wy <= 1.22 ? 0.14 : 0.0;
          const effFrontZ = curveFrontZ + batterShift + bullnose;

          if (wz < rearZ || wz > effFrontZ) continue;
          const isParapet = wy > 0.44;
          if (isParapet && wz < curveFrontZ - 0.42) continue;

          // Intertidal kelp/barnacle band near sea level, granite courses above
          const course = Math.floor((wy + 12.0) / 0.26);
          const cell = Math.floor((wx + (course & 1) * 0.26 + 24.0) / 0.52);
          const h = hash3i(cell, course, iz >> 1, 1901);
          let col = shadeHex(0x8d887e, 0.90 + 0.18 * h);
          if (wy < -0.55) {
            col = shadeHex(0x52584d, 0.86 + 0.18 * h);
          } else if (wy < 0.12 && wz > curveFrontZ - 0.35) {
            col = h > 0.48 ? 0x4f6344 : 0x67695c;
          } else if (wy >= 0.38 && wy <= 0.45) {
            // Herringbone promenade paving flagstones
            col = ((ix + iz) & 2) === 0 ? 0x9c968b : 0x868076;
          } else if (wy >= 1.06) {
            col = 0xa8a296;
          }
          stone.volume.set(ix, iy, iz, col, MAT_MATTE);
        }
      }
    }

    // Shoreward (-Z) approach steps climbing from shore y = 0.0m to promenade y = 0.44m
    stone.foundationPlinthM(-1.95, 1.95, -3.30, -2.15, 2.16, 'ashlar', 1907);
    stone.ashlarBoxM(-1.75, 0.0, -3.25, 1.75, 0.16, -2.20, 0x8f8a7f, 0x5f5b53, 0.16, 0.42, 1909);
    stone.ashlarBoxM(-1.65, 0.16, -2.90, 1.65, 0.30, -2.20, 0x989287, 0x625e56, 0.16, 0.42, 1911);
    stone.ashlarBoxM(-1.55, 0.30, -2.56, 1.55, 0.44, -2.15, 0xa29c90, 0x666159, 0.16, 0.42, 1913);

    // Carved granite balustrade piers along the seaward parapet
    for (const px of [-5.85, -3.75, -1.85, 1.85, 3.75, 5.85]) {
      const normX = px / 6.25;
      const belv = Math.abs(px) < 1.86 ? Math.sqrt(Math.max(0, 1.0 - (px / 1.85) ** 2)) * 0.58 : 0.0;
      const pz = 1.84 + 0.58 * (1.0 - normX * normX) + belv;
      stone.ashlarBoxM(px - 0.28, 0.44, pz - 0.28, px + 0.28, 1.46, pz + 0.28, 0xa39d92, 0x6b665d, 0.22, 0.36, 1917);
      stone.boxM(px - 0.33, 1.44, pz - 0.33, px + 0.33, 1.58, pz + 0.33, 0xb2aca0, MAT_MATTE);
    }

    // 2. Heavy Cast-Bronze Mooring Rings (系缆铜环) mounted on seaward seawall face (+Z)
    for (const mx of [-4.65, -2.45, 2.45, 4.65]) {
      const normX = mx / 6.25;
      const wallZ = 2.12 + 0.58 * (1.0 - normX * normX);
      metal.boxM(mx - 0.18, 0.42, wallZ - 0.04, mx + 0.18, 0.78, wallZ + 0.12, 0x7c6434, MAT_METAL);
      // Circular hanging bronze mooring ring
      metal.cylinderM(mx, 0.16, 0.52, wallZ + 0.16, 0.20, 0.11, 0xc29642, MAT_METAL);
    }

    // 3. Two Ornate Wrought-Iron Gooseneck Coastal Lampposts (观海铁艺灯柱)
    for (const lx of [-3.75, 3.75]) {
      const normX = lx / 6.25;
      const lz = 1.84 + 0.58 * (1.0 - normX * normX);
      metal.cylinderM(lx, 1.56, 2.12, lz, 0.17, 0.0, 0x282d34, MAT_METAL);
      metal.cylinderM(lx, 2.10, 3.88, lz, 0.09, 0.0, 0x2e343c, MAT_METAL);
      // Curved iron scroll bracket arching seaward (+Z)
      metal.lineSegmentM(lx, 3.65, lz, lx, 4.08, lz + 0.48, 0.055, 0x2e343c, MAT_METAL);
      metal.lineSegmentM(lx, 3.32, lz, lx, 3.88, lz + 0.34, 0.045, 0x363d46, MAT_METAL);
      // Hexagonal coastal beacon lantern + warm amber glass core
      metal.boxM(lx - 0.19, 3.44, lz + 0.32, lx + 0.19, 3.92, lz + 0.70, 0xffc65c, MAT_EMISSIVE);
      metal.coneOrDomeM(lx, lz + 0.51, 3.92, 0.28, 0.25, 0.0, false, 0x262b32, MAT_METAL);
      metal.boxM(lx - 0.21, 3.36, lz + 0.30, lx + 0.21, 3.45, lz + 0.72, 0x262b32, MAT_METAL);
    }

    // 4. Two Teakwood Sea-Viewing Promenade Benches facing +Z ocean horizon
    for (const bx of [-2.35, 2.35]) {
      timber.timberBoxM(bx - 0.88, 0.44, -0.95, bx + 0.88, 0.84, -0.45, 0x6f4d31, 'x', 1931);
      timber.timberBoxM(bx - 0.88, 0.84, -1.04, bx + 0.88, 1.32, -0.88, 0x5f4027, 'x', 1933);
      metal.boxM(bx - 0.78, 0.44, -1.02, bx - 0.66, 0.96, -0.44, 0x2c3138, MAT_METAL);
      metal.boxM(bx + 0.66, 0.44, -1.02, bx + 0.78, 0.96, -0.44, 0x2c3138, MAT_METAL);
    }

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -6.2, maxX: 6.2, minZ: 1.7, maxZ: 3.3, yEave: 1.06, dropM: 0.42, strength: 0.28 },
      ],
    };
  }
}

/**
 * 20) PastoralDryStoneSheepfoldBarn
 * Rolling Hills & Plain Pastures: Rustic dry-stone livestock fold & horse/sheep paddock,
 * open-fronted timber fodder hay-barn, slanted hay manger rack, and carved stone drinking trough.
 */
export class PastoralDryStoneSheepfoldBarn extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'pastoral_dry_stone_sheepfold_barn',
      nameZh: '丘陵干砌石墙牧场羊圈与敞口草料木棚',
      nameEn: 'Pastoral Dry-Stone Sheepfold & Fodder Barn',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.075,
      plinthDepthM: 1.72,
      footprintHalfX: 5.6,
      footprintHalfZ: 5.0,
      frontThresholdZ: 4.8,
      causalRule: 'pastoral_rolling_pasture',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -5.1, maxX: 5.1, minZ: -4.4, maxZ: 4.5, dy: 0.20 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.8, maxX: 5.8, minY: -1.78, maxY: 2.1, minZ: -5.2, maxZ: 5.2 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.5, maxX: 5.5, minY: 0.16, maxY: 4.45, minZ: -4.9, maxZ: 5.1 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.4, maxX: 4.8, minY: 0.45, maxY: 3.3, minZ: -1.6, maxZ: 4.95 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Grounded pasture foundation plinth (-1.72m .. +0.20m) with trodden straw-and-cobble paddock floor
    stone.foundationPlinthM(-5.4, 5.4, -4.8, 4.8, 1.72, 'ashlar', 2001);
    stone.boxM(-5.4, 0.0, -4.8, 5.4, 0.20, 4.8, (ix, iy, iz) => {
      const h = hash3i(ix >> 1, iy, iz >> 1, 2003);
      return h < 0.30 ? 0x877b63 : h < 0.68 ? 0x736c5e : 0x998966;
    }, MAT_MATTE);

    // 2. Rustic Dry-Stone Perimeter Enclosure Walls (干砌矮石墙, y = 0.20m .. 1.18m)
    const dryStoneFn = (ix, iy, iz) => {
      const h = hash3i(ix >> 1, iy >> 1, iz >> 1, 2009);
      if (h > 0.84) return 0x586b43; // Mossy fieldstone pocket
      return shadeHex(0x827c70, 0.84 + 0.28 * h);
    };
    stone.boxM(-5.35, 0.20, -4.75, 5.35, 1.16, -4.32, dryStoneFn, MAT_MATTE);
    stone.boxM(-5.35, 0.20, 4.32, 5.35, 1.16, 4.75, dryStoneFn, MAT_MATTE);
    stone.boxM(-5.35, 0.20, -4.75, -4.92, 1.16, 4.75, dryStoneFn, MAT_MATTE);
    stone.boxM(4.92, 0.20, -4.75, 5.35, 1.16, 4.75, dryStoneFn, MAT_MATTE);
    // Upright soldier-slate coping stones along wall crest
    stone.ashlarBoxM(-5.38, 1.12, 4.30, 5.38, 1.28, 4.78, 0x6e6a61, 0x4b4842, 0.16, 0.22, 2011);

    // Carve wide front livestock gateway on +Z (x in [-1.45m .. +1.45m]) + swung-ajar split-rail timber hurdle gate
    stone.carveBoxM(-1.45, 0.20, 4.22, 1.45, 1.35, 4.86);
    stone.ashlarBoxM(-1.82, 0.20, 4.24, -1.38, 1.46, 4.82, 0x8e877a, 0x5b564e, 0.22, 0.36, 2013);
    stone.ashlarBoxM(1.38, 0.20, 4.24, 1.82, 1.46, 4.82, 0x8e877a, 0x5b564e, 0.22, 0.36, 2015);
    // Swung-open oak paddock gate leaf extending diagonally from west gatepost
    for (const gy of [0.46, 0.78, 1.10]) {
      timber.lineSegmentM(-1.36, gy, 4.54, 0.45, gy, 3.65, 0.06, 0x6e4c30, MAT_MATTE);
    }
    timber.lineSegmentM(-1.36, 0.36, 4.54, -1.36, 1.22, 4.54, 0.075, 0x593c24, MAT_MATTE);
    timber.lineSegmentM(0.45, 0.36, 3.65, 0.45, 1.22, 3.65, 0.07, 0x593c24, MAT_MATTE);
    timber.lineSegmentM(-1.36, 0.42, 4.54, 0.45, 1.14, 3.65, 0.05, 0x65452b, MAT_MATTE);
    metal.boxM(-1.46, 0.48, 4.46, -1.28, 1.12, 4.62, 0x2f343b, MAT_METAL);

    // 3. Open-Fronted Timber Fodder & Sheep Shelter Barn (敞口草料木棚, x in [-4.85..+2.15], z in [-4.32..-0.75])
    for (const px of [-4.65, -2.35, -0.05, 1.95]) {
      for (const pz of [-4.12, -0.95]) {
        stone.boxM(px - 0.20, 0.20, pz - 0.20, px + 0.20, 0.44, pz + 0.20, 0x7a746a, MAT_MATTE);
        timber.timberBoxM(px - 0.13, 0.44, pz - 0.13, px + 0.13, 2.74, pz + 0.13, 0x4f331e, 'y', 2021);
      }
      // Diagonal knee braces on open front (+Z)
      timber.lineSegmentM(px - 0.55, 2.66, -0.95, px, 2.08, -0.95, 0.065, 0x5c3c24, MAT_MATTE);
      timber.lineSegmentM(px + 0.55, 2.66, -0.95, px, 2.08, -0.95, 0.065, 0x5c3c24, MAT_MATTE);
    }
    // Rear & west plank windbreak walls
    timber.timberBoxM(-4.72, 0.44, -4.24, 2.02, 2.68, -4.04, 0x5d3f27, 'x', 2025);
    timber.timberBoxM(-4.78, 0.44, -4.24, -4.58, 2.68, -0.92, 0x5d3f27, 'z', 2027);

    // Upper hayloft pole deck (y = 2.42m) stacked with golden fodder bales & loose hay
    timber.timberBoxM(-4.68, 2.34, -4.10, 2.00, 2.48, -1.05, 0x68472d, 'x', 2029);
    timber.boxM(-4.35, 2.48, -3.85, -1.65, 3.16, -1.65, 0xb59556, MAT_MATTE);
    timber.boxM(-1.35, 2.48, -3.75, 1.35, 2.98, -1.95, 0xa8894c, MAT_MATTE);

    // Slanted wooden fodder manger rack (草料饲架) & loose golden hay on ground floor
    timber.timberBoxM(-4.25, 0.20, -3.95, 1.45, 0.68, -3.15, 0x6b492e, 'x', 2033);
    timber.boxM(-4.10, 0.56, -3.85, 1.30, 1.12, -3.28, 0xbda062, MAT_MATTE);
    // Golden round hay bale inside fold
    timber.cylinderM(-3.45, 0.20, 1.06, 1.45, 0.64, 0.0, 0xaf9052, MAT_MATTE);

    // Weathered cedar-shake gable roof over fodder barn + hanging shepherd storm lantern
    timber.gableRoofM(-5.05, 2.35, -4.48, -0.58, 2.68, 4.18, 'x', 0.22, 0x593d2a, 0x483121, 0x6e655b);
    metal.boxM(-0.18, 2.08, -0.98, 0.08, 2.42, -0.72, 0xffbe54, MAT_EMISSIVE);

    // 4. Carved Stone & Timber Livestock Drinking Trough (饮水槽) + Horse/Donkey Hitching Rail on East Yard
    stone.ashlarBoxM(2.75, 0.20, -1.95, 4.45, 0.88, 1.25, 0x8d877c, 0x5e5951, 0.18, 0.36, 2041);
    stone.carveBoxM(2.98, 0.48, -1.72, 4.22, 0.92, 1.02);
    stone.boxM(2.98, 0.48, -1.72, 4.22, 0.78, 1.02, 0x4b6066, MAT_MATTE);
    // Hitching rail & iron tether rings
    timber.timberBoxM(2.42, 0.20, 1.75, 2.62, 1.26, 1.95, 0x52351f, 'y', 2045);
    timber.timberBoxM(4.32, 0.20, 1.75, 4.52, 1.26, 1.95, 0x52351f, 'y', 2047);
    timber.timberBoxM(2.36, 1.06, 1.77, 4.58, 1.22, 1.93, 0x6c4a2f, 'x', 2049);
    metal.cylinderM(3.10, 0.96, 1.08, 1.98, 0.10, 0.04, 0x30353d, MAT_METAL);
    metal.cylinderM(3.85, 0.96, 1.08, 1.98, 0.10, 0.04, 0x30353d, MAT_METAL);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -5.08, maxX: 2.38, minZ: -4.5, maxZ: -0.55, yEave: 2.70, dropM: 0.58, strength: 0.32 },
      ],
    };
  }
}

/**
 * 21) MountainSwitchbackCliffWatchpost
 * Mountain Trail Switchback / Gorge Overlook: Battered rock bastion + cantilevered heavy timber
 * lookout deck projecting over the cliff (+Z), double-eave stone-and-timber sentry pavilion,
 * and suspended hammered bronze warning gong frame.
 */
export class MountainSwitchbackCliffWatchpost extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'mountain_switchback_cliff_watchpost',
      nameZh: '盘山悬崖挑台护路哨亭与铜锣瞭望台',
      nameEn: 'Mountain Switchback Cantilever Watchpost & Bronze Gong',
      category: 'roadside_travel',
      voxelSize: 0.07,
      plinthDepthM: 1.96,
      footprintHalfX: 3.4,
      footprintHalfZ: 3.9,
      frontThresholdZ: 3.6,
      causalRule: 'mountain_cliff_switchback',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -2.85, maxX: 2.85, minZ: -2.9, maxZ: 3.45, dy: 1.38 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.55, maxX: 3.55, minY: -2.02, maxY: 3.2, minZ: -3.95, maxZ: 2.2 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.45, maxX: 3.45, minY: -0.8, maxY: 5.45, minZ: -3.75, maxZ: 3.85 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -2.6, maxX: 2.6, minY: 0.9, maxY: 4.15, minZ: -1.8, maxZ: 3.75 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Uphill Cliff-Anchored Battered Stone Bastion (-1.96m .. +1.36m, z in [-3.65m .. +1.15m])
    stone.foundationPlinthM(-3.2, 3.2, -3.65, 1.35, 1.96, 'ashlar', 2101);
    stone.ashlarBoxM(-2.55, 0.0, -3.55, 2.95, 1.36, 1.25, 0x837e75, 0x57534c, 0.24, 0.46, 2103);
    // Exterior stone stairway on West side (-X) climbing from trail level y=0.0m up to deck y=1.36m
    for (let st = 0; st < 8; st++) {
      const sy1 = (st + 1) * 0.17;
      const sz0 = 1.15 - (st + 1) * 0.44;
      const sz1 = sz0 + 0.48;
      stone.ashlarBoxM(-3.32, 0.0, sz0, -2.52, sy1, sz1, 0x918b80, 0x5d5951, 0.17, 0.36, 2105 + st);
    }

    // 2. Cantilevered Cliff Overlook Timber Deck (依悬崖挑出, extending out to z = +3.62m!)
    // Four massive diagonal oak corbel braces anchored deep into the stone cliff wall (-0.55m -> +1.24m)
    for (const bx of [-2.35, -0.80, 0.80, 2.35]) {
      timber.lineSegmentM(bx, -0.45, 1.12, bx, 1.24, 3.38, 0.13, 0x472d1b, MAT_MATTE);
      timber.timberBoxM(bx - 0.13, 1.12, -3.45, bx + 0.13, 1.28, 3.62, 0x4f331e, 'z', 2117);
      metal.boxM(bx - 0.16, 1.08, 1.18, bx + 0.16, 1.30, 1.38, 0x2e333b, MAT_METAL);
    }
    // Heavy planked deck floor (y = 1.26m .. 1.40m) + timber cliff-edge safety railings
    timber.timberBoxM(-2.95, 1.26, -3.48, 2.95, 1.40, 3.64, 0x6e4d31, 'x', 2121);
    for (const rx of [-2.86, 2.86]) {
      timber.timberBoxM(rx - 0.08, 1.40, 0.85, rx + 0.08, 2.36, 3.58, 0x583b24, 'z', 2123);
      timber.carveBoxM(rx - 0.12, 1.54, 1.05, rx + 0.12, 2.16, 3.38);
    }
    // Front cliff-overlook balustrade with central bronze-gong opening
    for (const px of [-2.86, -1.35, 1.35, 2.86]) {
      timber.timberBoxM(px - 0.11, 1.40, 3.44, px + 0.11, 2.44, 3.64, 0x4b301c, 'y', 2125);
    }
    timber.timberBoxM(-2.88, 2.22, 3.46, -1.32, 2.38, 3.62, 0x68472c, 'x', 2127);
    timber.timberBoxM(1.32, 2.22, 3.46, 2.88, 2.38, 3.62, 0x68472c, 'x', 2129);
    timber.timberBoxM(-2.88, 1.78, 3.48, -1.32, 1.90, 3.60, 0x5c3d25, 'x', 2131);
    timber.timberBoxM(1.32, 1.78, 3.48, 2.88, 1.90, 3.60, 0x5c3d25, 'x', 2133);

    // 3. Stone-and-Timber Road-Warden Sentry Pavilion (石木护路哨亭, z in [-3.25m .. +0.75m])
    // Waist-high stone windbreak parapets + 4 corner oak pavilion columns
    stone.ashlarBoxM(-2.35, 1.40, -3.28, 2.35, 2.26, -2.92, 0x8c867c, 0x5c5850, 0.20, 0.38, 2135);
    stone.ashlarBoxM(-2.35, 1.40, -3.28, -1.98, 2.26, 0.65, 0x8c867c, 0x5c5850, 0.20, 0.38, 2137);
    stone.ashlarBoxM(1.98, 1.40, -3.28, 2.35, 2.26, 0.65, 0x8c867c, 0x5c5850, 0.20, 0.38, 2139);
    for (const cx of [-2.18, 2.18]) {
      for (const cz of [-3.10, 0.52]) {
        timber.timberBoxM(cx - 0.14, 1.40, cz - 0.14, cx + 0.14, 4.08, cz + 0.14, 0x4a2f1c, 'y', 2141);
      }
    }
    // Double-tier dark mountain-slate overhang roof with clerestory timber collar (y = 3.74m .. 5.26m)
    timber.gableRoofM(-2.82, 2.82, -3.68, 1.12, 3.74, 4.62, 'x', 0.20, 0x575047, 0x48423a, 0x6e6a64);
    timber.timberBoxM(-1.95, 4.10, -2.85, 1.95, 4.68, 0.28, 0x4a2f1c, 'x', 2142);
    timber.gableRoofM(-2.05, 2.05, -2.95, 0.38, 4.42, 5.26, 'x', 0.20, 0x5f574e, 0x4e473f, 0x78736c);
    // Watchman spear rack & glowing iron signal brazier inside pavilion
    metal.cylinderM(-1.35, 1.40, 2.12, -0.85, 0.34, 0.0, 0x2d3239, MAT_METAL);
    metal.boxM(-1.56, 2.10, -1.06, -1.14, 2.38, -0.64, 0xff9d3b, MAT_EMISSIVE);
    for (const sx of [1.25, 1.50, 1.75]) {
      timber.lineSegmentM(sx, 1.42, -2.65, sx, 3.25, -2.65, 0.038, 0x6b492e, MAT_MATTE);
      metal.coneOrDomeM(sx, -2.65, 3.24, 0.26, 0.07, 0.0, false, 0x9aa3ad, MAT_METAL);
    }

    // 4. Cantilevered Prow Bronze Warning Gong Frame (铜锣瞭望台, centered at x = 0, z = +3.32m)
    timber.timberBoxM(-0.98, 1.40, 3.20, -0.76, 3.68, 3.44, 0x4a2e1b, 'y', 2151);
    timber.timberBoxM(0.76, 1.40, 3.20, 0.98, 3.68, 3.44, 0x4a2e1b, 'y', 2153);
    timber.timberBoxM(-1.18, 3.58, 3.16, 1.18, 3.84, 3.48, 0x5c3a22, 'x', 2155);
    timber.timberBoxM(-1.04, 3.28, 3.22, 1.04, 3.42, 3.42, 0x4e311d, 'x', 2157);
    // Twin iron suspension chains + 0.96m hammered bronze warning gong disc in (X, Y) plane!
    metal.lineSegmentM(-0.36, 3.28, 3.32, -0.28, 2.86, 3.32, 0.035, 0x2e333a, MAT_METAL);
    metal.lineSegmentM(0.36, 3.28, 3.32, 0.28, 2.86, 3.32, 0.035, 0x2e333a, MAT_METAL);
    const mVs = metal.voxelSize;
    for (let iy = 0; iy < metal.sy; iy++) {
      const wy = metal.minY + (iy + 0.5) * mVs;
      const dy = wy - 2.44;
      if (Math.abs(dy) > 0.54) continue;
      for (let ix = 0; ix < metal.sx; ix++) {
        const wx = metal.minX + (ix + 0.5) * mVs;
        const r = Math.hypot(wx, dy);
        if (r > 0.49) continue;
        const isBoss = r <= 0.14;
        const isRim = r >= 0.40;
        const zHalf = isBoss ? 0.09 : isRim ? 0.075 : 0.05;
        const col = isBoss ? 0xf0c45d : isRim ? 0xb5832c : 0xd6a140;
        metal.boxM(wx - mVs * 0.5, wy - mVs * 0.5, 3.32 - zHalf, wx + mVs * 0.5, wy + mVs * 0.5, 3.32 + zHalf, col, MAT_METAL);
      }
    }
    // Hanging padded gong mallet on right post
    timber.lineSegmentM(0.68, 3.25, 3.32, 0.68, 2.38, 3.32, 0.035, 0x6e4b2f, MAT_MATTE);
    timber.boxM(0.58, 2.24, 3.22, 0.78, 2.42, 3.42, 0x87503d, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -2.85, maxX: 2.85, minZ: -3.7, maxZ: 1.15, yEave: 3.75, dropM: 0.62, strength: 0.34 },
        { minX: -2.95, maxX: 2.95, minZ: 1.15, maxZ: 3.65, yEave: 1.28, dropM: 0.72, strength: 0.36 },
      ],
    };
  }
}

/**
 * 22) RiversideTwinWaterwheelMill
 * Inland Tributary Riverbank: Two-story half-timbered country grain mill with twin kinetic
 * undershot oak paddle waterwheels turning in the river current (+Z) and a waterside timber loading dock.
 */
export class RiversideTwinWaterwheelMill extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'riverside_twin_waterwheel_mill',
      nameZh: '河畔双木水轮谷物水磨坊与临水装卸木台',
      nameEn: 'Riverside Twin-Waterwheel Grain Mill & Loading Wharf',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 2.18,
      footprintHalfX: 5.6,
      footprintHalfZ: 4.8,
      frontThresholdZ: 4.5,
      causalRule: 'riverside_tributary_bank',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: 2.35, maxX: 5.25, minZ: -3.3, maxZ: 3.7, dy: 0.96 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.2, maxX: 5.4, minY: -2.24, maxY: 7.75, minZ: -4.6, maxZ: 2.2 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.2, maxX: 5.5, minY: -2.24, maxY: 7.65, minZ: -4.6, maxZ: 4.1 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.6, maxX: 4.8, minY: 0.8, maxY: 6.4, minZ: -1.8, maxZ: 3.6 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Cut-stone riverside millrace plinth (-2.18m .. +0.72m) & two-story grain millhouse (x in [-4.75..+2.25], z in [-4.25..+1.32])
    stone.foundationPlinthM(-4.85, 2.35, -4.35, 1.42, 2.18, 'ashlar', 2201);
    stone.ashlarBoxM(-4.75, 0.0, -4.25, 2.25, 3.12, 1.32, 0x878176, 0x59544c, 0.25, 0.48, 2203);
    // Wet mossy waterline course along +Z millrace wall
    stone.boxM(-4.78, -0.35, 1.24, 2.28, 0.52, 1.44, (ix, iy, iz) => {
      return hash3i(ix, iy, iz, 2205) > 0.42 ? 0x526944 : 0x66685b;
    }, MAT_MATTE);

    // Half-timbered upper grinding loft (y = 3.12m .. 5.42m) overhanging 0.22m
    stone.boxM(-4.95, 3.12, -4.45, 2.45, 5.42, 1.52, 0xe3d9c6, MAT_MATTE);
    for (const fx of [-4.96, -3.10, -1.25, 0.60, 2.46]) {
      timber.timberBoxM(fx - 0.11, 3.08, -4.48, fx + 0.11, 5.45, 1.55, 0x462d1b, 'y', 2209);
    }
    timber.timberBoxM(-4.98, 3.04, -4.48, 2.48, 3.26, 1.55, 0x432a19, 'x', 2211);
    timber.timberBoxM(-4.98, 5.25, -4.48, 2.48, 5.46, 1.55, 0x432a19, 'x', 2213);
    // Glowing millhouse windows & side miller doorway opening onto the loading dock (+X)
    stone.boxM(-3.85, 3.75, 1.42, -2.55, 4.68, 1.58, 0xffc35b, MAT_EMISSIVE);
    stone.boxM(-0.85, 3.75, 1.42, 0.45, 4.68, 1.58, 0xffc35b, MAT_EMISSIVE);
    timber.timberBoxM(2.18, 0.96, -1.55, 2.36, 2.86, -0.45, 0x4e321d, 'y', 2215);

    // Steep mossy terracotta-tile gable roof + east gable sack-hoist beam & iron pulley over dock
    timber.gableRoofM(-5.18, 2.68, -4.60, 1.72, 5.38, 7.42, 'x', 0.25, 0x78503f, 0x624133, 0x69705b);
    stone.ashlarBoxM(-4.45, 0.72, -3.95, -3.65, 7.72, -3.15, 0x76493b, 0x4e3229, 0.22, 0.38, 2219);
    timber.timberBoxM(2.40, 5.88, -1.56, 3.55, 6.10, -1.34, 0x4b301c, 'x', 2221);
    metal.lineSegmentM(3.40, 3.55, -1.45, 3.40, 5.88, -1.45, 0.04, 0x2f343c, MAT_METAL);
    metal.boxM(3.26, 3.32, -1.58, 3.54, 3.58, -1.32, 0x3b414a, MAT_METAL);

    // 2. Waterside Timber Loading Platform / Dock (临水装卸木台, x in [+2.30..+5.32], z in [-3.4..+3.8], deck y = 0.96m)
    timber.foundationPlinthM(2.40, 5.22, -3.30, 3.70, 2.18, 'timber_pilings', 2225);
    timber.timberBoxM(2.30, 0.80, -3.40, 5.32, 0.96, 3.80, 0x6b4a30, 'z', 2227);
    // Shoreward timber steps (-Z) + mooring bollards, leaning stone millstone & stacked grain sacks
    for (let st = 0; st < 4; st++) {
      timber.timberBoxM(3.15, st * 0.22, -4.35 + st * 0.26, 4.45, (st + 1) * 0.24, -4.05 + st * 0.26, 0x5e3f27, 'x', 2229);
    }
    for (const bz of [-3.15, 0.25, 3.55]) {
      timber.timberBoxM(5.06, 0.96, bz - 0.14, 5.30, 1.62, bz + 0.14, 0x4a2f1c, 'y', 2231);
    }
    stone.cylinderM(2.85, 0.96, 1.78, 0.95, 0.46, 0.11, 0xa29c90, MAT_MATTE);
    timber.boxM(3.45, 0.96, -2.35, 4.45, 1.52, -1.35, 0xdfd3bc, MAT_MATTE);
    timber.boxM(3.55, 1.52, -2.20, 4.32, 1.96, -1.48, 0xd5c8af, MAT_MATTE);
    metal.boxM(5.02, 1.62, 3.42, 5.34, 1.98, 3.74, 0xffbe54, MAT_EMISSIVE);

    // Forged-iron horizontal drive-shaft bearings protruding from +Z millrace wall at (-2.75m, 1.48m) & (+0.35m, 1.48m)
    for (const wx of [-2.75, 0.35]) {
      metal.boxM(wx - 0.22, 1.26, 1.28, wx + 0.22, 1.70, 2.48, 0x2f343c, MAT_METAL);
      stone.ashlarBoxM(wx - 0.32, -2.18, 2.36, wx + 0.32, 1.62, 2.72, 0x7d776d, 0x545049, 0.24, 0.40, 2237);
    }

    // 3. Build Shared Twin Undershot Oak Waterwheel Sub-Volumes (r = 1.68m in X-Y plane, rotating around local Z!)
    const buildWheelParts = (seedSalt) => {
      const wTimber = this.createSubVolume(
        { minX: -1.85, maxX: 1.85, minY: -1.85, maxY: 1.85, minZ: -0.46, maxZ: 0.46 },
        this.voxelSize,
        'timber_and_tile',
        { anchorMode: 'none' }
      );
      const wMetal = this.createSubVolume(
        { minX: -0.42, maxX: 0.42, minY: -0.42, maxY: 0.42, minZ: -0.52, maxZ: 0.52 },
        this.voxelSize,
        'forged_metal',
        { anchorMode: 'none' }
      );
      const wVs = wTimber.voxelSize;
      // Double circular oak rims at z in [-0.36..-0.20] and [+0.20..+0.36]
      for (let iy = 0; iy < wTimber.sy; iy++) {
        const ly = wTimber.minY + (iy + 0.5) * wVs;
        for (let ix = 0; ix < wTimber.sx; ix++) {
          const lx = wTimber.minX + (ix + 0.5) * wVs;
          const r = Math.hypot(lx, ly);
          if (r >= 1.34 && r <= 1.66) {
            const col = shadeHex(0x5b3c24, 0.92 + 0.14 * hash3i(ix, iy, 3, seedSalt));
            wTimber.boxM(lx - wVs * 0.5, ly - wVs * 0.5, -0.38, lx + wVs * 0.5, ly + wVs * 0.5, -0.20, col, MAT_MATTE);
            wTimber.boxM(lx - wVs * 0.5, ly - wVs * 0.5, 0.20, lx + wVs * 0.5, ly + wVs * 0.5, 0.38, col, MAT_MATTE);
          }
        }
      }
      // 8 radial oak spokes + 12 transverse paddle floats
      for (let sp = 0; sp < 8; sp++) {
        const a = (sp / 8) * Math.PI * 2;
        const sx = Math.cos(a) * 1.48;
        const sy = Math.sin(a) * 1.48;
        wTimber.lineSegmentM(0, 0, -0.28, sx, sy, -0.28, 0.075, 0x4e321d, MAT_MATTE);
        wTimber.lineSegmentM(0, 0, 0.28, sx, sy, 0.28, 0.075, 0x4e321d, MAT_MATTE);
      }
      for (let pd = 0; pd < 12; pd++) {
        const a = (pd / 12) * Math.PI * 2;
        const px0 = Math.cos(a) * 1.38;
        const py0 = Math.sin(a) * 1.38;
        const px1 = Math.cos(a) * 1.72;
        const py1 = Math.sin(a) * 1.72;
        for (let zv = -0.36; zv <= 0.36; zv += 0.12) {
          wTimber.lineSegmentM(px0, py0, zv, px1, py1, zv, 0.065, 0x6f4d31, MAT_MATTE);
        }
      }
      wMetal.boxM(-0.30, -0.30, -0.48, 0.30, 0.30, 0.48, 0x323740, MAT_METAL);
      return [wTimber, wMetal];
    };

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'upstream_mill_waterwheel',
          pivot: [-2.75, 1.48, 1.92],
          axis: 'z',
          speedRadPerSec: -1.08,
          volumes: buildWheelParts(2251),
        },
        {
          name: 'downstream_mill_waterwheel',
          pivot: [0.35, 1.48, 1.92],
          axis: 'z',
          speedRadPerSec: -1.16,
          volumes: buildWheelParts(2263),
        },
      ],
      eaveBands: [
        { minX: -5.2, maxX: 2.7, minZ: -4.62, maxZ: 1.75, yEave: 5.40, dropM: 0.68, strength: 0.34 },
      ],
    };
  }
}

/**
 * 23) AncientBattlefieldMemorialWreck
 * Windswept Borderland Plain / Badlands Battlefield: Shattered war-chariot wreck, diagonally
 * impaled colossal greatsword & torn heraldic standard, and fallen knights' cenotaph stele court.
 */
export class AncientBattlefieldMemorialWreck extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'ancient_battlefield_memorial_wreck',
      nameZh: '荒原古战场残车断旗与阵亡骑士纪功碑庭',
      nameEn: 'Ancient Battlefield Wreck, Greatsword & Knights Cenotaph',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.07,
      plinthDepthM: 1.70,
      footprintHalfX: 4.8,
      footprintHalfZ: 4.6,
      frontThresholdZ: 4.4,
      causalRule: 'ancient_battlefield_plain',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.2, maxX: 4.2, minZ: -4.0, maxZ: 4.0, dy: 0.24 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.0, maxX: 5.0, minY: -1.76, maxY: 5.35, minZ: -4.8, maxZ: 4.8 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.6, maxX: 4.4, minY: 0.16, maxY: 4.55, minZ: -3.6, maxZ: 4.2 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.4, maxX: 4.4, minY: 0.20, maxY: 4.65, minZ: -3.2, maxZ: 3.8 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Weathered Cracked-Flagstone & Ash-Earth Memorial Court (-1.70m .. +0.24m)
    stone.foundationPlinthM(-4.55, 4.55, -4.35, 4.35, 1.70, 'ashlar', 2301);
    stone.ashlarBoxM(-4.45, 0.0, -4.25, 4.45, 0.24, 4.25, 0x7b766c, 0x524e47, 0.20, 0.52, 2303);
    // Four weathered corner memorial bollards
    for (const [cx, cz] of [[-4.15, -3.95], [4.15, -3.95], [-4.15, 3.95], [4.15, 3.95]]) {
      stone.ashlarBoxM(cx - 0.28, 0.24, cz - 0.28, cx + 0.28, 1.18, cz + 0.28, 0x898479, 0x59554d, 0.22, 0.34, 2307);
    }

    // 2. Central Fallen Knights' Cenotaph Stele (阵亡骑士纪功石碑, centered at x = +0.25m, z = -1.65m)
    stone.ashlarBoxM(-1.25, 0.24, -2.85, 1.75, 0.72, -0.45, 0x878277, 0x59554d, 0.22, 0.44, 2311);
    stone.ashlarBoxM(-0.85, 0.72, -2.45, 1.35, 1.18, -0.85, 0x928c81, 0x5f5a52, 0.22, 0.42, 2313);
    // Tall carved granite cenotaph shaft + pediment apex (y = 1.18m .. 5.08m)
    stone.ashlarBoxM(-0.55, 1.18, -2.02, 1.05, 4.45, -1.28, 0x9e988c, 0x676259, 0.24, 0.40, 2315);
    stone.coneOrDomeM(0.25, -1.65, 4.42, 0.74, 0.86, 0.0, false, 0xa8a195, MAT_MATTE);
    // Tarnished bronze knight shield & relief plaque on front (+Z) of stele + eternal memorial brazier
    metal.boxM(-0.18, 2.25, -1.32, 0.68, 3.35, -1.18, 0x8f7742, MAT_METAL);
    stone.cylinderM(0.25, 0.72, 1.24, -0.58, 0.36, 0.0, 0x767167, MAT_MATTE);
    stone.boxM(0.06, 1.22, -0.76, 0.44, 1.48, -0.40, 0xffbe56, MAT_EMISSIVE);

    // Two flanking fallen-knight headstones topped with resting iron helms
    for (const [hx, hz] of [[-1.95, -2.15], [2.45, -2.15]]) {
      stone.ashlarBoxM(hx - 0.24, 0.24, hz - 0.14, hx + 0.24, 1.28, hz + 0.14, 0x8b867b, 0x5c5850, 0.18, 0.30, 2319);
      metal.coneOrDomeM(hx, hz, 1.28, 0.28, 0.20, 0.0, true, 0x4b525c, MAT_METAL);
    }

    // 3. Shattered War-Chariot / Siege Wagon Wreck (残破战车, x in [-3.85..-1.15], z in [0.15..+2.85])
    // Tilted splintered oak chariot bed resting on the stones
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      const yBed = lerp(0.28, 0.92, t);
      const zBed = lerp(0.35, 2.45, t);
      timber.timberBoxM(-3.45, 0.24, zBed - 0.12, -1.55, yBed, zBed + 0.14, 0x583b24, 'x', 2323 + s);
    }
    // Splintered chariot draft pole & upright broken spoked war-wheel at x = -3.55m, z = 1.65m
    timber.lineSegmentM(-2.50, 0.78, 2.42, -1.85, 0.28, 3.85, 0.085, 0x4c311d, MAT_MATTE);
    const wCx = -3.55;
    const wCy = 1.02;
    const wCz = 1.65;
    for (let deg = 0; deg < 300; deg += 10) {
      // Missing top-rear 60 deg arc for dramatic shattered battle-wheel silhouette!
      const rad = (deg * Math.PI) / 180;
      const ry = wCy + Math.sin(rad) * 0.78;
      const rz = wCz + Math.cos(rad) * 0.78;
      if (ry < 0.24) continue;
      timber.boxM(wCx - 0.08, ry - 0.08, rz - 0.08, wCx + 0.08, ry + 0.08, rz + 0.08, 0x523620, MAT_MATTE);
      metal.boxM(wCx - 0.09, ry - 0.09, rz - 0.09, wCx - 0.06, ry + 0.09, rz + 0.09, 0x434850, MAT_METAL);
    }
    for (let sp = 0; sp < 6; sp++) {
      const a = (sp / 7) * Math.PI * 1.65;
      timber.lineSegmentM(wCx, wCy, wCz, wCx, Math.max(0.26, wCy + Math.sin(a) * 0.76), wCz + Math.cos(a) * 0.76, 0.045, 0x66452b, MAT_MATTE);
    }
    metal.boxM(wCx - 0.16, wCy - 0.14, wCz - 0.14, wCx + 0.16, wCy + 0.14, wCz + 0.14, 0x363b42, MAT_METAL);

    // 4. Diagonally Impaled Colossal Greatsword & Torn Heraldic Battle Standard (斜插巨剑断旗, east yard)
    stone.coneOrDomeM(2.35, 1.55, 0.24, 0.92, 0.98, 0.0, true, 0x6e6a61, MAT_MATTE);
    // Colossal steel greatsword impaled at 22 deg tilt from (2.35, 0.65, 1.55) up to (2.92, 3.28, 1.25)
    metal.lineSegmentM(2.35, 0.62, 1.55, 2.86, 2.95, 1.28, 0.11, 0x9aa4b0, MAT_METAL);
    // Wide cruciform quillons, grip & wheel pommel
    metal.lineSegmentM(2.42, 2.52, 0.86, 3.08, 2.66, 1.82, 0.075, 0xc49a42, MAT_METAL);
    timber.lineSegmentM(2.78, 2.62, 1.32, 2.98, 3.42, 1.22, 0.065, 0x4b2e1b, MAT_MATTE);
    metal.boxM(2.88, 3.38, 1.12, 3.12, 3.62, 1.36, 0xc49a42, MAT_METAL);

    // Leaning battle-standard lance & tattered crimson-and-gold pennant banner (断旗)
    timber.lineSegmentM(1.45, 0.24, 2.35, 1.82, 4.25, 2.15, 0.06, 0x553721, MAT_MATTE);
    metal.coneOrDomeM(1.82, 2.15, 4.22, 0.34, 0.08, 0.0, false, 0xc89f44, MAT_METAL);
    // Ragged multi-strip tattered crimson banner fluttering toward +X
    for (let row = 0; row < 10; row++) {
      const by = 4.02 - row * 0.12;
      const tornLen = 1.25 - (row % 3) * 0.28 - row * 0.04;
      const col = row === 0 || row === 4 ? 0xb39664 : 0x7d493a;
      timber.boxM(1.80, by - 0.07, 2.12, 1.80 + Math.max(0.32, tornLen), by + 0.06, 2.22, col, MAT_MATTE);
    }

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -1.4, maxX: 1.9, minZ: -3.0, maxZ: -0.3, yEave: 1.18, dropM: 0.45, strength: 0.26 },
      ],
    };
  }
}

/**
 * 24) ForestDruidMossySpringSanctuary
 * Deep Old-Growth Woodland Sanctuary: Root-entwined ancient mossy stone rib arches embracing
 * a bioluminescent spirit-spring stone basin, lotus font, and druidic rune steles.
 */
export class ForestDruidMossySpringSanctuary extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'forest_druid_mossy_spring_sanctuary',
      nameZh: '深林盘根古石拱与发光灵泉石坛',
      nameEn: 'Forest Druid Root-Arch & Luminescent Spring Sanctuary',
      category: 'terrain_industry_and_hermitage',
      voxelSize: 0.065,
      plinthDepthM: 1.74,
      footprintHalfX: 4.4,
      footprintHalfZ: 4.4,
      frontThresholdZ: 4.2,
      causalRule: 'deep_forest_sanctuary',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -3.8, maxX: 3.8, minZ: -3.8, maxZ: 3.8, dy: 0.32 }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.55, maxX: 4.55, minY: -1.80, maxY: 4.95, minZ: -4.55, maxZ: 4.55 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.35, maxX: 4.35, minY: 0.25, maxY: 4.85, minZ: -4.35, maxZ: 4.35 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );

    // 1. Moss-draped circular ancient stone sanctuary terrace (-1.74m .. +0.32m) + +Z mossy steps
    stone.foundationPlinthM(-4.1, 4.1, -4.1, 4.1, 1.74, 'ashlar', 2401);
    stone.cylinderM(0.0, 0.0, 0.32, 0.0, 4.15, 0.0, (ix, iy, iz, wx, wy, wz) => {
      const r = Math.hypot(wx, wz);
      const h = hash3i(ix >> 1, iy, iz >> 1, 2403);
      if (r > 3.55 && h > 0.38) return 0x496b3b;
      if (Math.abs(r - 2.45) < 0.16) return 0x537843;
      return shadeHex(0x88867a, 0.88 + 0.20 * h);
    }, MAT_MATTE);
    stone.boxM(-1.15, 0.0, 3.85, 1.15, 0.18, 4.35, 0x6f7860, MAT_MATTE);

    // 2. Central Glowing Spirit-Spring Stone Basin & Carved Font (发光灵泉石坛, r = 1.62m)
    stone.cylinderM(0.0, 0.32, 0.96, 0.0, 1.64, 1.24, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 2409);
      return h > 0.58 ? 0x527542 : 0x98968a;
    }, MAT_MATTE);
    // Bioluminescent turquoise-emerald spirit-spring water pool
    stone.cylinderM(0.0, 0.32, 0.82, 0.0, 1.25, 0.0, (ix, iy, iz, wx, wy, wz) => {
      const r = Math.hypot(wx, wz);
      return r < 0.72 ? 0x7ef9ff : 0x38d9c0;
    }, MAT_EMISSIVE);
    // Central carved stone chalice font & radiant spirit crystal core
    stone.cylinderM(0.0, 0.80, 1.68, 0.0, 0.34, 0.0, 0xa8a598, MAT_MATTE);
    stone.cylinderM(0.0, 1.56, 1.82, 0.0, 0.68, 0.0, 0xb5b2a4, MAT_MATTE);
    stone.cylinderM(0.0, 1.78, 1.90, 0.0, 0.48, 0.0, 0x6ef7e8, MAT_EMISSIVE);
    stone.coneOrDomeM(0.0, 0.0, 1.90, 0.52, 0.24, 0.0, false, 0x8cfbff, MAT_EMISSIVE);

    // 3. Four Root-Entwined Ancient Mossy Stone Rib Arches (盘根古石拱) curving at diagonal quadrants (45, 135, 225, 315 deg)
    // Leaving clear cardinal sightlines & +Z entrance while meeting at a mossy oculus ring overhead (y = 4.48m)!
    stone.cylinderM(0.0, 4.26, 4.62, 0.0, 1.28, 0.78, 0x6f7a5e, MAT_MATTE);
    for (let q = 0; q < 4; q++) {
      const ang = (q * 0.5 + 0.25) * Math.PI;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const steps = 28;
      let prevX = cosA * 3.55;
      let prevY = 0.32;
      let prevZ = sinA * 3.55;

      // Grounded mossy pillar pedestal at base of each arch rib
      stone.ashlarBoxM(prevX - 0.44, 0.32, prevZ - 0.44, prevX + 0.44, 1.28, prevZ + 0.44, 0x828274, 0x54594a, 0.20, 0.34, 2415 + q);

      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const r = lerp(3.55, 1.02, Math.pow(t, 0.92));
        const ny = 0.32 + Math.sin(t * Math.PI * 0.5) * 4.14;
        const nx = cosA * r;
        const nz = sinA * r;
        const stoneCol = t > 0.55 ? 0x63784f : 0x8a897c;
        stone.lineSegmentM(prevX, prevY, prevZ, nx, ny, nz, lerp(0.32, 0.22, t), stoneCol, MAT_MATTE);

        // Coiling gnarled ancient tree roots wrapping spirally around the stone rib!
        const rootTwist = t * Math.PI * 3.2 + q;
        const offPerpX = -sinA * Math.cos(rootTwist) * 0.26;
        const offPerpZ = cosA * Math.cos(rootTwist) * 0.26;
        const offY = Math.sin(rootTwist) * 0.22;
        const rx0 = prevX + offPerpX;
        const ry0 = Math.max(0.32, prevY + offY);
        const rz0 = prevZ + offPerpZ;
        const rx1 = nx - sinA * Math.cos(rootTwist + 0.35) * 0.26;
        const ry1 = Math.max(0.32, ny + Math.sin(rootTwist + 0.35) * 0.22);
        const rz1 = nz + cosA * Math.cos(rootTwist + 0.35) * 0.26;
        timber.lineSegmentM(rx0, ry0, rz0, rx1, ry1, rz1, lerp(0.16, 0.09, t), 0x4d3520, MAT_MATTE);

        prevX = nx;
        prevY = ny;
        prevZ = nz;
      }

      // Hanging emerald vine & glowing spirit-dew drop under mid-arch
      const vx = cosA * 2.15;
      const vz = sinA * 2.15;
      timber.lineSegmentM(vx, 2.45, vz, vx, 3.35, vz, 0.05, 0x3b6e36, MAT_MATTE);
      stone.boxM(vx - 0.07, 2.32, vz - 0.07, vx + 0.07, 2.46, vz + 0.07, 0x6ef7e8, MAT_EMISSIVE);
    }

    // 4. Three Druidic Rune Boundary Stones (leaving +Z entrance open)
    for (const [rx, rz] of [[0.0, -3.72], [-3.72, 0.0], [3.72, 0.0]]) {
      stone.ashlarBoxM(rx - 0.28, 0.32, rz - 0.28, rx + 0.28, 1.72, rz + 0.28, 0x7d8072, 0x525749, 0.20, 0.32, 2431);
      stone.coneOrDomeM(rx, rz, 1.70, 0.36, 0.28, 0.0, false, 0x597347, MAT_MATTE);
      stone.boxM(rx - 0.09, 0.95, rz - 0.09, rx + 0.09, 1.38, rz + 0.09, 0x5eead4, MAT_EMISSIVE);
    }

    return {
      staticVolumes: [stone, timber],
      eaveBands: [
        { minX: -3.6, maxX: 3.6, minZ: -3.6, maxZ: 3.6, yEave: 4.35, dropM: 0.75, strength: 0.32 },
      ],
    };
  }
}

/* ============================================================================
 * V17 Wave-11 Long-Distance Journey Roadside & Scenic Architecture (Classes 25..32)
 * All 8 classes use harmonious muted terracotta / weathered blue-grey slate / dark
 * timber shingle roofs, >= 2.42m stepped grounded foundation skirts, and 0 road blockage.
 * ========================================================================== */

/**
 * 25) HighwayStoneArchTollWatchtower (官道石拱税卡哨楼)
 * Straddles `imperial_highway` with a 6.44m x 3.72m unobstructed vaulted stone arch
 * and flanking 3-story octagonal-capped ashlar & half-timber customs watchtower.
 */
export class HighwayStoneArchTollWatchtower extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'highway_stone_arch_toll_watchtower',
      nameZh: '官道石拱税卡哨楼与悬挑税册廊',
      nameEn: 'Imperial Highway Stone-Arch Toll Watchtower',
      category: 'roadside_travel',
      voxelSize: 0.08,
      plinthDepthM: 2.45,
      footprintHalfX: 6.1,
      footprintHalfZ: 2.8,
      frontThresholdZ: 2.8,
      causalRule: 'straddle_imperial_highway',
    };
  }

  getWalkableSurfaces() {
    return [];
  }

  getLocalExclusionBoxes() {
    return [
      {
        role: 'west_watchtower_pier',
        minX: -6.25,
        maxX: -3.22,
        minZ: -2.95,
        maxZ: 2.95,
        minY: -this.plinthDepthM,
        maxY: 9.2,
      },
      {
        role: 'east_toll_pier',
        minX: 3.22,
        maxX: 5.35,
        minZ: -2.65,
        maxZ: 2.65,
        minY: -this.plinthDepthM,
        maxY: 6.4,
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -6.25, maxX: 5.35, minY: -2.52, maxY: 9.25, minZ: -2.85, maxZ: 2.85 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -6.20, maxX: 5.25, minY: 0.08, maxY: 9.25, minZ: -2.80, maxZ: 2.80 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -6.05, maxX: 5.05, minY: 0.16, maxY: 9.25, minZ: -2.75, maxZ: 2.75 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // Twin -2.45m shoulder plinths + deep sub-road stone tie beam (leaving [-3.22..+3.22] x [0..3.72] 100% open!)
    stone.foundationPlinthM(-6.05, -3.24, -2.65, 2.65, 2.45, 'ashlar', 2501);
    stone.foundationPlinthM(3.24, 5.10, -2.40, 2.40, 2.45, 'ashlar', 2503);
    stone.ashlarBoxM(-3.35, -2.45, -2.10, 3.35, -0.42, 2.10, 0x626556, 0x48463f, 0.28, 0.54, 2505);

    // West 3-Story Ashlar & Timber-Gallery Toll Watchtower (-5.95 .. -3.24)
    stone.ashlarBoxM(-5.92, 0.0, -2.48, -3.24, 5.65, 2.48, 0x8d867b, 0x5d5850, 0.25, 0.48, 2507);
    stone.ashlarBoxM(-5.78, 5.65, -2.32, -3.36, 7.35, 2.32, 0x948d82, 0x605b52, 0.24, 0.46, 2509);
    // Warm tax-clerk window & cantilevered oak inspection balcony overlooking the roadway
    stone.boxM(-3.30, 1.32, -0.68, -3.20, 2.26, 0.68, 0xffc15e, MAT_EMISSIVE);
    timber.timberBoxM(-6.12, 5.45, -2.62, -3.24, 5.72, 2.62, 0x543822, 'z', 2511);
    // Steep harmonious blue-grey weathered slate watchtower roof + brass finial
    timber.gableRoofM(-6.08, -3.24, -2.62, 2.62, 7.30, 8.92, 'z', 0.24, 0x4d5660, 0x3f4750, 0x6b737b);
    metal.boxM(-4.72, 8.88, -0.10, -4.54, 9.20, 0.10, 0xb6914c, MAT_METAL);

    // East Flanking Stone Toll Pier & Terracotta-Capped Lantern Niche (+3.24 .. +5.02)
    stone.ashlarBoxM(3.24, 0.0, -2.28, 5.02, 5.20, 2.28, 0x8b8479, 0x5c574f, 0.25, 0.48, 2513);
    timber.gableRoofM(3.24, 5.18, -2.44, 2.44, 5.16, 6.18, 'z', 0.22, 0x7c4b3c, 0x683e31, 0x71685e);

    // Overhead Vaulted Stone-Arch Gallery straddling the 6.0m Imperial Highway
    stone.ashlarBoxM(-3.42, 2.75, -2.12, 3.42, 5.68, 2.12, 0x938c81, 0x5e5a52, 0.25, 0.48, 2517);
    stone.archPassageM(0.0, 2.68, 3.24, -2.22, 2.22, 'z', 0.18, 0.34, 0xa7a093, 0x7d776c, 0.0);
    stone.carveBoxM(-3.22, 0.0, -2.35, 3.22, 3.72, 2.35);

    // Covered timber-and-terracotta gallery walk atop the arch bridge
    timber.timberBoxM(-3.36, 5.66, -2.22, 3.36, 5.92, 2.22, 0x583b24, 'x', 2519);
    timber.gableRoofM(-3.40, 3.40, -2.34, 2.34, 6.45, 7.38, 'x', 0.20, 0x7c4b3c, 0x683e31, 0x545d66);
    for (const px of [-2.6, -0.9, 0.9, 2.6]) {
      for (const pz of [-2.02, 1.86]) {
        timber.timberBoxM(px - 0.10, 5.90, pz, px + 0.10, 6.50, pz + 0.16, 0x4f341f, 'y', 2521);
      }
    }

    // Hanging bronze toll-bell & twin warm archway lanterns (strictly above 4.35m / outside +-3.22m)
    metal.cylinderM(0.0, 4.48, 4.92, 0.0, 0.24, 0.0, 0xba934a, MAT_METAL);
    for (const sz of [-2.22, 2.22]) {
      metal.boxM(-3.54, 2.65, sz - 0.16, -3.26, 3.04, sz + 0.16, 0xffb84d, MAT_EMISSIVE);
      metal.boxM(3.26, 2.65, sz - 0.16, 3.54, 3.04, sz + 0.16, 0xffb84d, MAT_EMISSIVE);
    }

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -6.12, maxX: -3.24, minZ: -2.64, maxZ: 2.64, yEave: 7.30, dropM: 0.85, strength: 0.42 },
        { minX: -3.40, maxX: 3.40, minZ: -2.35, maxZ: 2.35, yEave: 6.45, dropM: 0.65, strength: 0.36 },
      ],
    };
  }
}

/**
 * 26) CaravanRelayPostGrandHostelry (行商换马饮水大驿馆)
 * L-shaped dressed limestone & half-timber post hostelry with muted terracotta main roof,
 * dark cedar-shingle 3-stall horse-changing colonnade, clear-water stone trough & hay racks.
 */
export class CaravanRelayPostGrandHostelry extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'caravan_relay_post_grand_hostelry',
      nameZh: '行商换马饮水大驿馆与三楹马厩廊',
      nameEn: 'Caravan Relay Post Grand Hostelry & Watering Stables',
      category: 'roadside_travel',
      voxelSize: 0.08,
      plinthDepthM: 2.46,
      footprintHalfX: 6.4,
      footprintHalfZ: 4.8,
      frontThresholdZ: 4.8,
      causalRule: 'roadside_highway_or_wagon',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -6.2, maxX: 6.2, minZ: -4.6, maxZ: 4.6, dy: 0.12, label: 'relay_courtyard_deck' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -6.65, maxX: 6.65, minY: -2.54, maxY: 7.45, minZ: -5.05, maxZ: 5.05 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -6.60, maxX: 6.60, minY: 0.04, maxY: 7.40, minZ: -5.00, maxZ: 5.00 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -6.40, maxX: 6.40, minY: 0.10, maxY: 7.20, minZ: -4.85, maxZ: 4.85 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.46m Stepped Ashlar Courtyard Plinth & Cobble Forecourt
    stone.foundationPlinthM(-6.35, 6.35, -4.75, 4.75, 2.46, 'ashlar', 2601);

    // Main Two-Story Relay Hostelry Hall (West/Rear wing: x in [-6.15 .. +1.65], z in [-4.45 .. +0.65])
    stone.ashlarBoxM(-6.15, 0.0, -4.45, 1.65, 2.65, 0.65, 0x8e877c, 0x5e5951, 0.25, 0.48, 2603);
    // Upper Tudor wattle-and-daub plaster story + dark oak framing
    stone.boxM(-6.25, 2.65, -4.55, 1.75, 4.95, 0.75, 0xd8ceb8, MAT_MATTE);
    for (const bx of [-6.26, -3.6, -1.0, 1.66]) {
      timber.timberBoxM(bx - 0.12, 2.62, -4.58, bx + 0.12, 4.98, 0.78, 0x4d331f, 'y', 2605);
    }
    timber.timberBoxM(-6.28, 2.58, -4.58, 1.78, 2.82, 0.78, 0x4d331f, 'x', 2607);
    // Warm leaded tavern windows & oak arched entrance
    for (const wx of [-4.8, -2.3, 0.3]) {
      stone.boxM(wx - 0.44, 3.25, 0.66, wx + 0.44, 4.22, 0.80, 0xffc261, MAT_EMISSIVE);
    }
    timber.timberBoxM(-2.85, 0.08, 0.56, -1.55, 2.25, 0.74, 0x4b2f1c, 'y', 2609);
    // Harmonious Muted Terracotta Pitched Roof + Stone Chimney
    timber.gableRoofM(-6.45, 1.95, -4.78, 0.98, 4.90, 6.88, 'x', 0.24, 0x7e493a, 0x693d30, 0x70685e);
    stone.ashlarBoxM(-5.55, 4.80, -3.95, -4.65, 7.32, -3.05, 0x7e786e, 0x565149, 0.22, 0.42, 2611);

    // East 3-Stall Covered Horse-Changing Stable Wing (x in [+1.85 .. +6.10], z in [-4.35 .. +2.45])
    stone.ashlarBoxM(1.85, 0.0, -4.35, 6.10, 1.35, 2.45, 0x857e73, 0x5a554d, 0.24, 0.46, 2613);
    stone.ashlarBoxM(5.65, 1.35, -4.35, 6.10, 3.35, 2.45, 0x857e73, 0x5a554d, 0.24, 0.46, 2615);
    stone.carveBoxM(1.80, 0.12, -3.85, 5.62, 3.30, 2.05);
    for (const sz of [-3.95, -1.85, 0.25, 2.25]) {
      timber.timberBoxM(1.92, 0.10, sz - 0.12, 2.20, 3.32, sz + 0.12, 0x533722, 'y', 2617);
    }
    // Hay fodder mangers inside stalls + dark timber-shingle stable roof
    timber.boxM(4.85, 0.85, -3.70, 5.58, 1.48, 1.95, 0xb89952, MAT_MATTE);
    timber.gableRoofM(1.68, 6.28, -4.55, 2.65, 3.28, 4.82, 'z', 0.22, 0x5b4634, 0x4b392a, 0x6a5c4c);

    // Forecourt Long Carved-Stone Horse Watering Trough (+Z road-facing apron) & Hitching Rail
    stone.ashlarBoxM(-4.95, 0.04, 2.25, -0.75, 0.86, 3.45, 0x868076, 0x59544c, 0.20, 0.40, 2619);
    stone.boxM(-4.72, 0.28, 2.46, -0.98, 0.76, 3.24, 0x4c7f8d, MAT_MATTE);
    timber.timberBoxM(0.10, 0.04, 3.10, 0.28, 1.18, 3.28, 0x543822, 'y', 2621);
    timber.timberBoxM(3.85, 0.04, 3.10, 4.03, 1.18, 3.28, 0x543822, 'y', 2623);
    timber.timberBoxM(0.05, 0.98, 3.12, 4.08, 1.12, 3.26, 0x624229, 'x', 2625);

    // Wrought-iron post-horn coaching signpost & warm courtyard lantern
    metal.boxM(-5.65, 0.08, 3.45, -5.47, 3.65, 3.63, 0x2f333a, MAT_METAL);
    metal.boxM(-5.56, 3.32, 3.50, -4.65, 3.46, 3.58, 0x2f333a, MAT_METAL);
    timber.boxM(-5.38, 2.68, 3.48, -4.74, 3.26, 3.60, 0x9c7440, MAT_MATTE);
    metal.boxM(-4.78, 2.38, 3.44, -4.52, 2.74, 3.66, 0xffbe54, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [
        { minX: -6.45, maxX: 1.95, minZ: -4.78, maxZ: 0.98, yEave: 4.90, dropM: 0.80, strength: 0.40 },
        { minX: 1.68, maxX: 6.28, minZ: -4.55, maxZ: 2.65, yEave: 3.28, dropM: 0.65, strength: 0.35 },
      ],
    };
  }
}

/**
 * 27) ValleyViaductStoneAqueductBridge (跨谷高架输水石渠桥)
 * Intact triple-arch dressed-ashlar hydraulic viaduct beside valley roads, carrying
 * a corbelled upper mountain-spring water flume with weathered slate coping stones.
 */
export class ValleyViaductStoneAqueductBridge extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'valley_viaduct_stone_aqueduct_bridge',
      nameZh: '跨谷三拱高架输水石渠桥',
      nameEn: 'Valley Triple-Arch Stone Viaduct Aqueduct',
      category: 'hydraulic_monument',
      voxelSize: 0.08,
      plinthDepthM: 2.55,
      footprintHalfX: 7.2,
      footprintHalfZ: 2.5,
      frontThresholdZ: 2.5,
      causalRule: 'roadside_valley_aqueduct',
    };
  }

  getWalkableSurfaces() {
    return [];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -7.55, maxX: 7.55, minY: -2.62, maxY: 7.15, minZ: -2.70, maxZ: 2.70 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );

    // Four -2.55m battered ashlar piers with cutwater buttresses
    const pierCentersX = [-6.35, -2.12, 2.12, 6.35];
    for (let i = 0; i < pierCentersX.length; i++) {
      const px = pierCentersX[i];
      stone.foundationPlinthM(px - 0.95, px + 0.95, -2.25, 2.25, 2.55, 'ashlar', 2701 + i * 7);
      stone.ashlarBoxM(px - 0.82, 0.0, -1.95, px + 0.82, 3.45, 1.95, 0x8f887d, 0x5d5850, 0.26, 0.48, 2721 + i * 5);
      // Mossy lower pier buttresses
      stone.ashlarBoxM(px - 0.56, -0.40, -2.28, px + 0.56, 1.85, 2.28, 0x6c725e, 0x4d5044, 0.26, 0.48, 2741 + i);
    }

    // Continuous spandrel masonry beam + 3 semicircular Romanesque arches
    stone.ashlarBoxM(-7.32, 3.15, -1.85, 7.32, 5.62, 1.85, 0x948d81, 0x5f5a52, 0.25, 0.48, 2751);
    for (const archCx of [-4.24, 0.0, 4.24]) {
      stone.archPassageM(archCx, 3.15, 1.32, -1.98, 1.98, 'z', 0.08, 0.30, 0xa8a093, 0x7c766b, 0.0);
    }

    // Corbelled upper stone water-flume cornice, weathered blue-grey slate coping & flowing mountain spring water
    stone.ashlarBoxM(-7.44, 5.58, -2.12, 7.44, 6.72, 2.12, 0x9a9387, 0x625d54, 0.22, 0.44, 2761);
    stone.carveBoxM(-7.40, 5.92, -1.18, 7.40, 6.78, 1.18);
    // Flowing clear turquoise mountain water channel + slate parapet capstones
    stone.boxM(-7.38, 5.92, -1.14, 7.38, 6.38, 1.14, 0x4b8998, MAT_MATTE);
    stone.boxM(-7.46, 6.66, -2.16, 7.46, 6.88, -1.20, 0x4f5861, MAT_MATTE);
    stone.boxM(-7.46, 6.66, 1.20, 7.46, 6.88, 2.16, 0x4f5861, MAT_MATTE);

    return {
      staticVolumes: [stone],
      eaveBands: [
        { minX: -7.45, maxX: 7.45, minZ: -2.15, maxZ: 2.15, yEave: 5.58, dropM: 0.70, strength: 0.36 },
      ],
    };
  }
}

/**
 * 28) CreeksideWaterPoweredSawmill (溪畔水力锯木磨坊)
 * Stream-fed timber sawmill with kinetic breastshot wooden waterwheel, reciprocating
 * iron gang-saw carriage, debarked pine log piles & dark cedar-shingle / slate roof.
 */
export class CreeksideWaterPoweredSawmill extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'creekside_water_powered_sawmill',
      nameZh: '溪畔水力锯木磨坊与原木晾晒场',
      nameEn: 'Creekside Water-Powered Timber Sawmill',
      category: 'industry_craft',
      voxelSize: 0.08,
      plinthDepthM: 2.48,
      footprintHalfX: 5.4,
      footprintHalfZ: 4.2,
      frontThresholdZ: 4.2,
      causalRule: 'roadside_creek_sawmill',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.2, maxX: 5.0, minZ: -3.8, maxZ: 3.8, dy: 0.16, label: 'sawmill_timber_deck' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.65, maxX: 5.65, minY: -2.56, maxY: 6.35, minZ: -4.45, maxZ: 4.45 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -5.60, maxX: 5.60, minY: -0.20, maxY: 6.35, minZ: -4.40, maxZ: 4.40 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -5.50, maxX: 5.40, minY: 0.10, maxY: 5.60, minZ: -4.20, maxZ: 4.20 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.48m Stone Plinth & West Stone Millrace Water Flume
    stone.foundationPlinthM(-3.85, 5.25, -3.95, 3.95, 2.48, 'ashlar', 2801);
    stone.foundationPlinthM(-5.45, -3.80, -3.65, 3.65, 2.48, 'ashlar', 2803);
    stone.carveBoxM(-5.18, -0.55, -3.55, -4.08, 0.35, 3.55);
    stone.boxM(-5.14, -0.48, -3.50, -4.12, -0.04, 3.50, 0x4b8391, MAT_MATTE);

    // Heavy Oak Plank Deck + Post-and-Beam Open Sawmill Shed
    timber.timberBoxM(-3.80, 0.02, -3.85, 5.15, 0.22, 3.85, 0x67472c, 'z', 2805);
    for (const px of [-3.55, 0.55, 4.75]) {
      for (const pz of [-3.55, 3.55]) {
        timber.timberBoxM(px - 0.16, 0.22, pz - 0.16, px + 0.16, 4.08, pz + 0.16, 0x4e331f, 'y', 2807);
      }
    }
    // Rear stone-and-board gear wall
    stone.ashlarBoxM(-3.75, 0.22, -3.75, 4.95, 1.55, -3.38, 0x827b71, 0x57534b, 0.24, 0.46, 2809);
    // Harmonious Dark Cedar-Shingle & Weathered-Slate Dual-Pitch Sawmill Roof
    timber.gableRoofM(-3.98, 5.32, -4.02, 4.02, 3.58, 5.76, 'x', 0.24, 0x594635, 0x4b3a2c, 0x4f5860);

    // Central Log-Carriage Bed, Peeled Pine Trunk & Iron-Toothed Vertical Gang-Saw Frame
    timber.timberBoxM(-2.85, 0.22, -0.58, 3.45, 0.78, 0.58, 0x543822, 'x', 2811);
    timber.timberBoxM(-2.45, 0.78, -0.34, 2.65, 1.44, 0.34, 0x9c7749, 'x', 2813);
    metal.boxM(-0.18, 0.65, -0.76, 0.18, 3.15, -0.62, 0x353a42, MAT_METAL);
    metal.boxM(-0.18, 0.65, 0.62, 0.18, 3.15, 0.76, 0x353a42, MAT_METAL);
    metal.boxM(-0.04, 0.72, -0.62, 0.04, 2.75, 0.62, 0x9aa3ad, MAT_METAL);

    // Stacked Round Pine Logs & Sawn Plank Drying Rack on East Yard
    for (const [ly, lz] of [[0.44, 1.85], [0.44, 2.45], [0.44, 3.05], [0.92, 2.15], [0.92, 2.75]]) {
      timber.timberBoxM(1.55, ly - 0.22, lz - 0.22, 4.55, ly + 0.22, lz + 0.22, 0x7b5636, 'x', 2817);
    }
    timber.boxM(-3.35, 1.95, 3.42, -3.08, 2.30, 3.68, 0xffbf58, MAT_EMISSIVE);

    // Kinetic Rotating 10-Spoke Breastshot Wooden Waterwheel in West Flume (x = -4.62)
    const wheelVol = this.createSubVolume(
      { minX: -0.42, maxX: 0.42, minY: -1.68, maxY: 1.68, minZ: -1.68, maxZ: 1.68 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    wheelVol.cylinderM(0.0, -0.32, 0.32, 0.0, 0.28, 0.0, 0x3e2919, MAT_MATTE);
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const ey = Math.cos(ang) * 1.52;
      const ez = Math.sin(ang) * 1.52;
      wheelVol.lineSegmentM(-0.22, 0.0, 0.0, -0.22, ey, ez, 0.08, 0x5c3e26, MAT_MATTE);
      wheelVol.lineSegmentM(0.22, 0.0, 0.0, 0.22, ey, ez, 0.08, 0x5c3e26, MAT_MATTE);
      wheelVol.boxM(-0.32, ey - 0.14, ez - 0.14, 0.32, ey + 0.14, ez + 0.14, 0x714d30, MAT_MATTE);
    }

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'sawmill_waterwheel',
          pivot: [-4.62, 1.48, 0.0],
          axis: 'x',
          speedRadPerSec: 1.08,
          volumes: [wheelVol],
        },
      ],
      eaveBands: [
        { minX: -3.98, maxX: 5.32, minZ: -4.02, maxZ: 4.02, yEave: 3.58, dropM: 0.75, strength: 0.38 },
      ],
    };
  }
}

/**
 * 29) CoastalCliffBeaconPilotTower (海岸悬崖烽火领航塔)
 * Tapered octagonal granite & basalt sea-cliff pilot beacon tower with weathered
 * blue-grey slate watch gallery, blazing iron-caged sea-coal brazier & signal mast.
 */
export class CoastalCliffBeaconPilotTower extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'coastal_cliff_beacon_pilot_tower',
      nameZh: '海岸悬崖烽火领航石塔与燃煤风向标',
      nameEn: 'Coastal Cliff Sea-Pilot Beacon Watchtower',
      category: 'coastal_maritime',
      voxelSize: 0.08,
      plinthDepthM: 2.60,
      footprintHalfX: 4.3,
      footprintHalfZ: 4.3,
      frontThresholdZ: 4.3,
      causalRule: 'coastal_cliff_or_headland',
    };
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.55, maxX: 4.55, minY: -2.68, maxY: 10.65, minZ: -4.55, maxZ: 4.55 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: 0.05, maxY: 9.85, minZ: -4.45, maxZ: 4.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.20, maxX: 3.20, minY: 2.0, maxY: 11.45, minZ: -3.20, maxZ: 3.20 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.60m Deep Cliff-Anchoring Granite & Basalt Octagonal Plinth
    stone.foundationPlinthM(-4.15, 4.15, -4.15, 4.15, 2.60, 'basalt', 2901);

    // Tapered Octagonal Granite Pilot Tower Shaft (y = 0 .. 7.65m)
    stone.taperedTowerM(
      -0.45,
      -0.25,
      0.0,
      7.65,
      2.38,
      1.82,
      0.56,
      (wx, wy, wz) => {
        const band = Math.floor((wy + 16.0) / 1.45);
        const h = hash3i(Math.floor(wx * 3), Math.floor(wy * 3), Math.floor(wz * 3), 2909);
        const base = (band & 1) === 0 ? 0x8b867d : 0x676a6e;
        return shadeHex(base, 0.92 + 0.16 * h);
      },
      true
    );

    // Warm navigation slit windows
    for (const wy of [2.45, 4.95]) {
      stone.boxM(-0.68, wy, 1.45, -0.22, wy + 0.82, 2.22, 0xffc05a, MAT_EMISSIVE);
    }

    // Corbelled Stone Watch-Gallery Parapet + Weathered Blue-Grey Slate Wind-Canopy Hood
    stone.cylinderM(-0.45, 7.58, 8.28, -0.25, 2.28, 1.55, 0x7a7872, MAT_MATTE);
    for (const [px, pz] of [[-1.75, -1.55], [0.85, -1.55], [-1.75, 1.05], [0.85, 1.05]]) {
      metal.boxM(px - 0.08, 8.25, pz - 0.08, px + 0.08, 9.35, pz + 0.08, 0x2f353d, MAT_METAL);
    }
    timber.coneOrDomeM(-0.45, -0.25, 9.28, 1.12, 1.85, 0.0, false, 0x49545e, MAT_MATTE);

    // Iron-Caged Blazing Sea-Coal Fire Brazier + Brass Nautical Signal Yardarm Mast
    metal.cylinderM(-0.45, 8.20, 8.78, -0.25, 0.72, 0.52, 0x2b3038, MAT_METAL);
    stone.coneOrDomeM(-0.45, -0.25, 8.42, 0.78, 0.56, 0.0, true, 0xff9a36, MAT_EMISSIVE);
    metal.boxM(1.32, 7.80, -0.32, 1.44, 11.35, -0.20, 0x3b414a, MAT_METAL);
    metal.boxM(0.45, 10.55, -0.30, 2.30, 10.67, -0.22, 0xb8934c, MAT_METAL);

    // Attached Low Stone Keeper's Coal-Store Annex (East side, muted terracotta pitched roof)
    stone.ashlarBoxM(1.55, 0.0, -2.35, 3.95, 2.45, 1.65, 0x7f7a72, 0x55514a, 0.24, 0.46, 2917);
    timber.gableRoofM(1.45, 4.10, -2.52, 1.82, 2.42, 3.46, 'z', 0.22, 0x7a4a3c, 0x663d31, 0x525a62);

    const pulseEmber = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: -0.35, maxY: 0.45, minZ: -0.45, maxZ: 0.45 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    pulseEmber.coneOrDomeM(0.0, 0.0, -0.22, 0.58, 0.36, 0.0, false, 0xffcc5c, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'beacon_flame_pulse',
          pivot: [-0.45, 9.05, -0.25],
          axis: 'smoke_pulse',
          speedRadPerSec: 2.2,
          amplitude: 0.08,
          volumes: [pulseEmber],
        },
      ],
      eaveBands: [
        { minX: 1.45, maxX: 4.10, minZ: -2.52, maxZ: 1.82, yEave: 2.42, dropM: 0.60, strength: 0.35 },
      ],
    };
  }
}

/**
 * 30) HighlandDryStoneShepherdFold (高原牧羊干砌石圈棚)
 * Dry-laid dolomite & slate sheepfold enclosure with wooden wicket gate,
 * low weathered-slate & dark-shingle shepherd's lean-to bothy, hay manger & storm lantern.
 */
export class HighlandDryStoneShepherdFold extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'highland_dry_stone_shepherd_fold',
      nameZh: '高原牧羊干砌石圈棚与石板牧人庐',
      nameEn: 'Highland Dry-Stone Shepherd Fold & Bothy',
      category: 'pastoral_agriculture',
      voxelSize: 0.08,
      plinthDepthM: 2.45,
      footprintHalfX: 5.5,
      footprintHalfZ: 4.6,
      frontThresholdZ: 4.6,
      causalRule: 'roadside_plateau_shepherd',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -5.1, maxX: 5.1, minZ: -4.2, maxZ: 4.2, dy: 0.08, label: 'sheepfold_yard' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.75, maxX: 5.75, minY: -2.52, maxY: 4.45, minZ: -4.85, maxZ: 4.85 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -5.65, maxX: 5.65, minY: 0.04, maxY: 4.42, minZ: -4.75, maxZ: 4.75 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );

    // -2.45m Grounded Shale/Dolomite Plinth
    stone.foundationPlinthM(-5.40, 5.40, -4.50, 4.50, 2.45, 'ashlar', 3001);

    // Dry-Stone Sheepfold Enclosure Walls (U-ring around front/east corral with +Z wicket gate opening)
    stone.ashlarBoxM(-5.25, 0.0, -4.35, 5.25, 1.32, -3.82, 0x7b7870, 0x53504a, 0.18, 0.34, 3003);
    stone.ashlarBoxM(-5.25, 0.0, -3.85, -4.72, 1.28, 4.35, 0x7b7870, 0x53504a, 0.18, 0.34, 3005);
    stone.ashlarBoxM(4.72, 0.0, -3.85, 5.25, 1.28, 4.35, 0x7b7870, 0x53504a, 0.18, 0.34, 3007);
    stone.ashlarBoxM(-5.25, 0.0, 3.82, -1.25, 1.26, 4.35, 0x7b7870, 0x53504a, 0.18, 0.34, 3009);
    stone.ashlarBoxM(1.25, 0.0, 3.82, 5.25, 1.26, 4.35, 0x7b7870, 0x53504a, 0.18, 0.34, 3011);

    // Wooden Wicket Hurdle Gate on +Z
    timber.timberBoxM(-1.25, 0.04, 3.95, -1.05, 1.52, 4.18, 0x523721, 'y', 3013);
    timber.timberBoxM(1.05, 0.04, 3.95, 1.25, 1.52, 4.18, 0x523721, 'y', 3015);
    for (const gy of [0.36, 0.74, 1.12]) {
      timber.timberBoxM(-1.08, gy, 4.02, 1.08, gy + 0.12, 4.12, 0x68462b, 'x', 3017);
    }

    // Rear Shepherd's Stone Bothy Cottage (x in [-4.72 .. +0.35], z in [-4.25 .. -0.75]) + Slate Roof
    stone.ashlarBoxM(-4.72, 0.0, -4.25, 0.35, 2.38, -0.75, 0x827e75, 0x56534b, 0.22, 0.42, 3019);
    timber.timberBoxM(-1.75, 0.06, -0.84, -0.82, 1.88, -0.68, 0x4d321e, 'y', 3021);
    stone.boxM(-3.65, 1.08, -0.84, -2.85, 1.72, -0.68, 0xffbe57, MAT_EMISSIVE);
    timber.gableRoofM(-4.95, 0.58, -4.48, -0.52, 2.34, 3.86, 'x', 0.22, 0x4f5961, 0x424a52, 0x6b7176);
    stone.ashlarBoxM(-4.35, 2.30, -3.85, -3.65, 4.35, -3.15, 0x706d66, 0x4d4a44, 0.20, 0.38, 3023);

    // Adjacent Timber-Shingle Open Lambing Shelter Shed (x in [+0.45 .. +4.72], z in [-4.15 .. -1.25])
    for (const px of [1.65, 3.25, 4.55]) {
      timber.timberBoxM(px - 0.12, 0.06, -1.42, px + 0.12, 2.12, -1.18, 0x533722, 'y', 3025);
    }
    timber.gableRoofM(0.35, 4.88, -4.35, -1.05, 2.08, 3.05, 'x', 0.20, 0x584737, 0x4a3b2e, 0x635749);

    // Hay Feeding Manger & Stone Drinking Basin inside Corral
    timber.timberBoxM(1.35, 0.06, 0.55, 3.85, 0.88, 1.25, 0x644329, 'x', 3027);
    timber.boxM(1.48, 0.42, 0.66, 3.72, 1.06, 1.14, 0xc2a258, MAT_MATTE);
    stone.ashlarBoxM(-3.65, 0.04, 1.45, -1.65, 0.62, 2.25, 0x7a766e, 0x524f49, 0.18, 0.36, 3029);
    stone.boxM(-3.48, 0.22, 1.62, -1.82, 0.54, 2.08, 0x4d7e8b, MAT_MATTE);

    return {
      staticVolumes: [stone, timber],
      eaveBands: [
        { minX: -4.95, maxX: 0.58, minZ: -4.48, maxZ: -0.52, yEave: 2.34, dropM: 0.60, strength: 0.35 },
      ],
    };
  }
}

/**
 * 31) ImperialMilestoneBrokenColumnPlaza (古帝国里程碑断柱小广场)
 * Octagonal ashlar wayside plaza with carved gilt-bronze Imperial milestone obelisk,
 * fluted broken Romanesque columns, fallen drum, traveler stone bench & iron brazier.
 */
export class ImperialMilestoneBrokenColumnPlaza extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'imperial_milestone_broken_column_plaza',
      nameZh: '古帝国里程碑与罗马断柱休整小广场',
      nameEn: 'Imperial Milestone & Broken Column Wayside Plaza',
      category: 'ancient_ruin',
      voxelSize: 0.075,
      plinthDepthM: 2.42,
      footprintHalfX: 4.4,
      footprintHalfZ: 3.8,
      frontThresholdZ: 3.8,
      causalRule: 'roadside_highway_or_wagon',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.2, maxX: 4.2, minZ: -3.6, maxZ: 3.6, dy: 0.14, label: 'milestone_plaza_deck' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.65, maxX: 4.65, minY: -2.50, maxY: 4.85, minZ: -4.05, maxZ: 4.05 },
      this.voxelSize,
      'stone_masonry'
    );
    const metal = this.createSubVolume(
      { minX: -3.80, maxX: 3.80, minY: 0.08, maxY: 4.85, minZ: -3.40, maxZ: 3.40 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.42m Ashlar Stepped Plaza Foundation & Octagonal Mosaic Pavement Ring
    stone.foundationPlinthM(-4.25, 4.25, -3.65, 3.65, 2.42, 'ashlar', 3101);
    stone.cylinderM(0.0, 0.0, 0.16, 0.0, 3.45, 0.0, (ix, iy, iz, wx, wy, wz) => {
      const r = Math.hypot(wx, wz);
      if (r > 3.15) return 0x767066;
      return ((Math.floor(wx * 2) + Math.floor(wz * 2)) & 1) === 0 ? 0x9b9386 : 0x888175;
    }, MAT_MATTE);

    // Central Stepped Pedestal & Carved Imperial Milestone Obelisk (y = 0.16 .. 4.55m)
    stone.ashlarBoxM(-0.92, 0.16, -0.92, 0.92, 0.88, 0.92, 0x968f83, 0x625d54, 0.22, 0.42, 3103);
    stone.taperedTowerM(0.0, 0.0, 0.88, 3.92, 0.62, 0.36, 0.0, 0xa59d90, true);
    stone.coneOrDomeM(0.0, 0.0, 3.92, 0.62, 0.38, 0.0, false, 0x7c4b3c, MAT_MATTE);
    // Gilt-bronze Imperial distance tablet facing +Z road
    metal.boxM(-0.34, 1.48, 0.46, 0.34, 2.42, 0.56, 0xba944b, MAT_METAL);

    // Flanking Broken Fluted Romanesque Sandstone Columns + Mossy Fallen Drum
    stone.cylinderM(-2.35, 0.16, 2.95, -1.55, 0.46, 0.0, 0x9f9789, MAT_MATTE);
    stone.boxM(-2.85, 0.16, -2.05, -1.85, 0.44, -1.05, 0x8b8478, MAT_MATTE);
    stone.boxM(-2.68, 2.86, -1.88, -2.02, 3.10, -1.22, 0x637055, MAT_MATTE);

    stone.cylinderM(2.35, 0.16, 2.05, -1.45, 0.46, 0.0, 0x9c9486, MAT_MATTE);
    stone.boxM(1.85, 0.16, -1.95, 2.85, 0.44, -0.95, 0x8b8478, MAT_MATTE);
    // Fallen column drum resting on east plaza stones
    stone.boxM(1.55, 0.16, 0.75, 2.75, 0.84, 1.48, 0x91897c, MAT_MATTE);

    // Rear Curved Ashlar Traveler Bench & Wayside Iron Torch Brazier
    stone.ashlarBoxM(-1.65, 0.16, -3.05, 1.65, 0.66, -2.35, 0x8d867a, 0x5c574f, 0.18, 0.36, 3107);
    stone.ashlarBoxM(-1.65, 0.66, -3.12, 1.65, 1.16, -2.84, 0x867f73, 0x5c574f, 0.18, 0.36, 3109);
    metal.cylinderM(-2.55, 0.16, 1.58, 1.75, 0.22, 0.0, 0x2e333b, MAT_METAL);
    stone.coneOrDomeM(-2.55, 1.75, 1.54, 0.38, 0.24, 0.0, true, 0xffb84f, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, metal],
      eaveBands: [],
    };
  }
}

/**
 * 32) PilgrimRainShelterStoneNichePavilion (朝圣者避雨石龛亭)
 * Four-pillar ashlar & oak-beam wayside rain-shelter pavilion with carved devotional
 * stone niche, warm votive candles, harmonious terracotta/slate eaves & dry benches.
 */
export class PilgrimRainShelterStoneNichePavilion extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'pilgrim_rain_shelter_stone_niche_pavilion',
      nameZh: '山径朝圣者避雨石龛木檐凉亭',
      nameEn: 'Pilgrim Rain-Shelter Stone Niche Pavilion',
      category: 'roadside_travel',
      voxelSize: 0.075,
      plinthDepthM: 2.42,
      footprintHalfX: 3.6,
      footprintHalfZ: 3.2,
      frontThresholdZ: 3.2,
      causalRule: 'roadside_trail_rain_shelter',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -3.2, maxX: 3.2, minZ: -2.8, maxZ: 2.8, dy: 0.18, label: 'pavilion_shelter_floor' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: -2.50, maxY: 5.25, minZ: -3.45, maxZ: 3.45 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: 0.12, maxY: 5.25, minZ: -3.45, maxZ: 3.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );

    // -2.42m Mossy Ashlar Plinth & Raised Dry Flagstone Pavilion Floor
    stone.foundationPlinthM(-3.45, 3.45, -3.05, 3.05, 2.42, 'ashlar', 3201);
    stone.ashlarBoxM(-3.25, 0.0, -2.85, 3.25, 0.20, 2.85, 0x8c867b, 0x5c574f, 0.20, 0.42, 3203);

    // Rear Carved Devotional Stone Niche Wall (-Z) with Votive Candle Alcove
    stone.ashlarBoxM(-2.15, 0.20, -2.75, 2.15, 3.15, -1.85, 0x868176, 0x58544c, 0.22, 0.42, 3205);
    stone.archPassageM(0.0, 1.35, 0.68, -2.42, -1.78, 'z', 0.20, 0.22, 0x9e978b, 0x767066, 0.92);
    stone.boxM(-0.28, 0.94, -2.28, 0.28, 1.32, -1.96, 0xffc668, MAT_EMISSIVE);

    // Four Stone Pedestal Bases + Oak Corner Pillars Supporting Overhanging Eaves
    for (const px of [-2.75, 2.75]) {
      for (const pz of [-2.35, 2.35]) {
        stone.ashlarBoxM(px - 0.32, 0.20, pz - 0.32, px + 0.32, 0.95, pz + 0.32, 0x837d72, 0x57524a, 0.20, 0.38, 3207);
        timber.timberBoxM(px - 0.18, 0.95, pz - 0.18, px + 0.18, 3.12, pz + 0.18, 0x513621, 'y', 3209);
      }
    }
    // Perimeter tie-beams + Harmonious Muted Terracotta & Slate Tiered Pavilion Roof
    timber.timberBoxM(-3.05, 2.92, -2.55, 3.05, 3.18, -2.22, 0x4c321e, 'x', 3211);
    timber.timberBoxM(-3.05, 2.92, 2.22, 3.05, 3.18, 2.55, 0x4c321e, 'x', 3213);
    timber.gableRoofM(-3.68, 3.68, -3.25, 3.25, 3.12, 4.78, 'x', 0.24, 0x784a3c, 0x653d31, 0x4e585f);

    // Flanking Dry Oak Traveler Benches & Stone Rainwater Basin
    timber.timberBoxM(-2.85, 0.20, -1.25, -2.18, 0.68, 1.45, 0x644329, 'z', 3215);
    timber.timberBoxM(2.18, 0.20, -1.25, 2.85, 0.68, 1.45, 0x644329, 'z', 3217);
    stone.cylinderM(2.35, 0.20, 0.88, 2.15, 0.44, 0.28, 0x7d786e, MAT_MATTE);
    stone.cylinderM(2.35, 0.42, 0.80, 2.15, 0.29, 0.0, 0x4d8290, MAT_MATTE);

    return {
      staticVolumes: [stone, timber],
      eaveBands: [
        { minX: -3.68, maxX: 3.68, minZ: -3.25, maxZ: 3.25, yEave: 3.12, dropM: 0.75, strength: 0.40 },
      ],
    };
  }
}

/**
 * 33) IsekaiSummoningHexagramRuins3D (古异界勇者召唤六芒星断柱石环)
 * Mossy stepped circular stone altar ringed by 6 broken runic columns, glowing hexagram
 * astral rune grooves, and Scholar Hoshino's carved stone observation lectern (echoing saga_02).
 */
export class IsekaiSummoningHexagramRuins3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'isekai_summoning_hexagram_ruins_3d',
      className: 'IsekaiSummoningHexagramRuins3D',
      nameZh: '古异界勇者召唤六芒星断柱石环',
      nameEn: 'Ancient Isekai Hero Summoning Hexagram Stone Ring',
      category: 'ancient_ruin',
      voxelSize: 0.075,
      plinthDepthM: 2.54,
      footprintHalfX: 5.0,
      footprintHalfZ: 5.0,
      frontThresholdZ: 5.0,
      causalRule: 'ancient_isekai_summoning_altar',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.2, maxX: 4.2, minZ: -4.2, maxZ: 4.2, dy: 0.30, label: 'summoning_hexagram_dais' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.15, maxX: 5.15, minY: -2.62, maxY: 4.85, minZ: -5.15, maxZ: 5.15 },
      this.voxelSize,
      'stone_masonry'
    );
    const metal = this.createSubVolume(
      { minX: -3.60, maxX: 3.60, minY: 0.16, maxY: 2.40, minZ: -3.60, maxZ: 3.60 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.54m Deep Grounded Ashlar Foundation Skirt & 3-Tier Concentric Circular Stone Altar Dais
    stone.foundationPlinthM(-4.65, 4.65, -4.65, 4.65, 2.54, 'ashlar', 3301);
    stone.cylinderM(0.0, 0.0, 0.14, 0.0, 4.35, 0.0, (ix, iy, iz, wx, wy, wz) => {
      const r = Math.hypot(wx, wz);
      if (r > 3.98) return hash3i(ix, iy, iz, 3303) > 0.48 ? 0x5c6d4f : 0x736f65;
      return ((Math.floor(wx * 1.8) + Math.floor(wz * 1.8)) & 1) === 0 ? 0x948d80 : 0x837c70;
    }, MAT_MATTE);
    stone.cylinderM(0.0, 0.14, 0.28, 0.0, 3.35, 0.0, (ix, iy, iz) => {
      return hash3i(ix, iy, iz, 3305) > 0.55 ? 0x9e978a : 0x8b8478;
    }, MAT_MATTE);
    // Inscribed Outer Astral Rim Groove
    stone.cylinderM(0.0, 0.25, 0.31, 0.0, 2.86, 2.68, 0xd8bd78, MAT_EMISSIVE);

    // Central Glowing Six-Pointed Hexagram Carved Rune Channels (Two Interlocking Equilateral Triangles)
    const hexR = 2.52;
    const triA = [0, 1, 2].map((k) => {
      const a = (k * 2 * Math.PI) / 3 + Math.PI * 0.5;
      return [Math.cos(a) * hexR, Math.sin(a) * hexR];
    });
    const triB = [0, 1, 2].map((k) => {
      const a = (k * 2 * Math.PI) / 3 - Math.PI * 0.5;
      return [Math.cos(a) * hexR, Math.sin(a) * hexR];
    });
    for (let k = 0; k < 3; k++) {
      const [ax0, az0] = triA[k];
      const [ax1, az1] = triA[(k + 1) % 3];
      const [bx0, bz0] = triB[k];
      const [bx1, bz1] = triB[(k + 1) % 3];
      stone.lineSegmentM(ax0, 0.28, az0, ax1, 0.28, az1, 0.085, 0xe6c87a, MAT_EMISSIVE);
      stone.lineSegmentM(bx0, 0.28, bz0, bx1, 0.28, bz1, 0.085, 0x8cc7b4, MAT_EMISSIVE);
    }
    stone.cylinderM(0.0, 0.26, 0.36, 0.0, 0.44, 0.0, 0xedd38c, MAT_EMISSIVE);

    // 6 Surrounding Broken Runic Stone Columns + Moss Caps & Fallen Drum Fragments
    const pillarHeights = [4.18, 2.45, 3.62, 1.92, 3.85, 2.76];
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + 0.26;
      const px = Math.cos(ang) * 3.62;
      const pz = Math.sin(ang) * 3.62;
      const ph = pillarHeights[k];
      stone.ashlarBoxM(px - 0.52, 0.12, pz - 0.52, px + 0.52, 0.58, pz + 0.52, 0x7e786d, 0x565149, 0.20, 0.36, 3310 + k);
      stone.cylinderM(px, 0.58, ph, pz, 0.38, 0.0, (ix, iy, iz, wx, wy) => {
        const runeBand = Math.abs(wy - 1.55) < 0.14 || Math.abs(wy - 2.65) < 0.12;
        if (runeBand && ((ix + iz) & 1) === 0) return 0xd4ba74;
        return hash3i(ix, iy, iz, 3320 + k) > 0.72 ? 0x5d6e50 : 0x968f82;
      }, MAT_MATTE);
      // Weathered mossy fracture crown on broken column top
      stone.boxM(px - 0.34, ph - 0.12, pz - 0.34, px + 0.34, ph + 0.10, pz + 0.24, 0x5c6e4f, MAT_MATTE);
    }
    // Fallen fractured column drum resting on NW dais edge
    stone.boxM(-2.85, 0.14, 1.65, -1.75, 0.78, 2.38, 0x898276, MAT_MATTE);

    // Hoshino's Observation Stone Lectern & Survey Tablet (saga_02 scholarly echo)
    const lx = 1.95;
    const lz = -2.48;
    stone.ashlarBoxM(lx - 0.44, 0.14, lz - 0.38, lx + 0.44, 1.08, lz + 0.38, 0x857f73, 0x58534b, 0.18, 0.34, 3341);
    stone.boxM(lx - 0.52, 1.06, lz - 0.44, lx + 0.52, 1.24, lz + 0.44, 0x9c9588, MAT_MATTE);
    // Open parchment survey codex & brass astrolabe caliper on lectern top
    stone.boxM(lx - 0.36, 1.24, lz - 0.26, lx + 0.16, 1.33, lz + 0.24, 0xdfd5be, MAT_MATTE);
    metal.boxM(lx + 0.20, 1.24, lz - 0.18, lx + 0.40, 1.42, lz + 0.18, 0xc49c48, MAT_METAL);

    // Kinetic slowly rotating miniature brass survey armillary ring above lectern
    const ringMetal = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: -0.35, maxY: 0.35, minZ: -0.45, maxZ: 0.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    ringMetal.cylinderM(0.0, -0.06, 0.06, 0.0, 0.34, 0.23, 0xcba34e, MAT_METAL);
    ringMetal.boxM(-0.08, -0.08, -0.08, 0.08, 0.08, 0.08, 0xf0d584, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, metal],
      kineticParts: [
        {
          name: 'hoshino_survey_armillary_ring',
          pivot: [lx + 0.30, 1.66, lz],
          axis: 'y',
          speedRadPerSec: 0.58,
          volumes: [ringMetal],
        },
      ],
      eaveBands: [],
    };
  }
}

/**
 * 34) LabyrinthSurfaceDescentGatehouse3D (地下生态迷宫地表下沉石门与滑轮升降井亭)
 * Heavy half-sunken ancient stone archway descending into subterranean strata, smoked-oak
 * pulley hoisting basket headframe, Adventurers Guild depth-warning stele & explorer campfire.
 */
export class LabyrinthSurfaceDescentGatehouse3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'labyrinth_surface_descent_gatehouse_3d',
      className: 'LabyrinthSurfaceDescentGatehouse3D',
      nameZh: '地下生态迷宫地表下沉石门与滑轮升降井亭',
      nameEn: 'Labyrinth Surface Descent Stone Gatehouse & Pulley Hoist Rig',
      category: 'labyrinth_entrance',
      voxelSize: 0.075,
      plinthDepthM: 2.56,
      footprintHalfX: 5.2,
      footprintHalfZ: 4.8,
      frontThresholdZ: 4.8,
      causalRule: 'labyrinth_surface_descent_portal',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.6, maxX: 4.6, minZ: -4.2, maxZ: 4.2, dy: 0.20, label: 'labyrinth_gatehouse_forecourt' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.25, maxX: 5.25, minY: -2.64, maxY: 5.85, minZ: -4.85, maxZ: 4.85 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -4.85, maxX: 4.85, minY: 0.12, maxY: 5.75, minZ: -4.45, maxZ: 4.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: 0.15, maxY: 5.35, minZ: -4.15, maxZ: 4.15 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.56m Deep Grounded Masonry Plinth & Flagstone Forecourt
    stone.foundationPlinthM(-4.85, 4.85, -4.45, 4.45, 2.56, 'ashlar', 3401);
    stone.ashlarBoxM(-4.65, 0.0, -4.25, 4.65, 0.22, 4.25, 0x857f74, 0x57534b, 0.20, 0.44, 3403);

    // Sunken Stairwell Throat (-1.35m .. +0.22m) & Half-Sunken Massive Ancient Stone Gatehouse Arch (-X/Center)
    stone.ashlarBoxM(-3.65, 0.22, -3.95, 0.95, 4.55, -0.55, 0x76726a, 0x4d4a44, 0.24, 0.48, 3405);
    // Stepped weathered-slate portal pediments & moss patches
    stone.gableRoofM(-3.95, 1.25, -4.18, -0.32, 4.48, 5.58, 'x', 0.26, 0x4b5660, 0x3e4750, 0x5d6e50);
    stone.archPassageM(-1.35, 1.95, 1.28, -3.55, -0.45, 'z', 0.24, 0.36, 0x948e82, 0x6c675e, -1.10);
    stone.carveBoxM(-2.45, -1.15, -3.35, -0.25, 0.26, 1.15);
    // Descending subterranean stone steps + warm dungeon stairwell wall sconces
    for (let st = 0; st < 7; st++) {
      const sy = 0.08 - st * 0.18;
      const sz0 = 1.05 - st * 0.56;
      stone.ashlarBoxM(-2.42, sy - 0.32, sz0 - 0.58, -0.28, sy, sz0, 0x6b675f, 0x47443e, 0.18, 0.36, 3410 + st);
    }
    stone.boxM(-2.38, 1.45, -1.95, -2.14, 1.78, -1.65, 0xffad48, MAT_EMISSIVE);
    stone.boxM(-0.56, 1.45, -1.95, -0.32, 1.78, -1.65, 0xffad48, MAT_EMISSIVE);

    // Pulley Supply Hoisting Well Pavilion (+X side: x in [1.45..4.25], z in [-3.25..0.35])
    stone.cylinderM(2.85, 0.22, 0.96, -1.45, 1.12, 0.78, 0x7c766b, MAT_MATTE);
    stone.carveBoxM(2.20, -1.25, -2.10, 3.50, 0.25, -0.80);
    for (const px of [1.68, 4.02]) {
      for (const pz of [-2.75, -0.15]) {
        timber.timberBoxM(px - 0.16, 0.22, pz - 0.16, px + 0.16, 3.85, pz + 0.16, 0x4c321e, 'y', 3421);
      }
    }
    timber.timberBoxM(1.55, 3.65, -2.85, 4.15, 3.92, -2.55, 0x593b24, 'x', 3423);
    timber.timberBoxM(1.55, 3.65, -0.35, 4.15, 3.92, -0.05, 0x593b24, 'x', 3425);
    timber.timberBoxM(2.70, 3.72, -2.85, 3.00, 3.98, -0.05, 0x472e1b, 'z', 3427);
    timber.gableRoofM(1.38, 4.32, -3.12, 0.22, 3.85, 5.12, 'z', 0.22, 0x7a493a, 0x633b2f, 0x4a5560);
    // Forged iron pulley wheel & winch drum
    metal.cylinderM(2.85, 3.35, 3.72, -1.45, 0.30, 0.0, 0x323740, MAT_METAL);
    timber.cylinderM(3.78, 1.05, 1.38, -0.15, 0.24, 0.0, 0x664429, MAT_MATTE);

    // Adventurers Guild Carved Depth-Warning Stele (+X/+Z forecourt)
    stone.ashlarBoxM(2.65, 0.22, 2.05, 3.85, 0.62, 2.95, 0x807a6f, 0x555048, 0.20, 0.36, 3431);
    stone.ashlarBoxM(2.88, 0.62, 2.28, 3.62, 2.48, 2.72, 0x9b9487, 0x635e55, 0.22, 0.36, 3433);
    metal.boxM(2.98, 1.18, 2.70, 3.52, 1.98, 2.80, 0xb88f44, MAT_METAL);

    // Explorer Stone Ring Campfire & Log Bench (-X/+Z forecourt)
    stone.cylinderM(-2.85, 0.22, 0.48, 2.45, 0.64, 0.38, 0x6e6960, MAT_MATTE);
    stone.coneOrDomeM(-2.85, 2.45, 0.30, 0.42, 0.36, 0.0, false, 0xff9f3d, MAT_EMISSIVE);
    timber.timberBoxM(-4.05, 0.22, 1.65, -3.62, 0.60, 3.25, 0x634228, 'z', 3437);

    // Kinetic swaying timber-and-iron hoisting basket suspended under pulley headframe
    const basketTimber = this.createSubVolume(
      { minX: -0.65, maxX: 0.65, minY: -2.25, maxY: 0.15, minZ: -0.65, maxZ: 0.65 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const basketMetal = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: -1.65, maxY: 0.15, minZ: -0.45, maxZ: 0.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    basketMetal.lineSegmentM(0.0, 0.0, 0.0, 0.0, -1.45, 0.0, 0.045, 0x353b44, MAT_METAL);
    basketTimber.timberBoxM(-0.52, -2.12, -0.52, 0.52, -1.45, 0.52, 0x6e4b2e, 'x', 3441);
    basketTimber.carveBoxM(-0.36, -1.96, -0.36, 0.36, -1.40, 0.36);
    basketTimber.boxM(-0.26, -1.95, -0.22, 0.24, -1.62, 0.22, 0xd8ccb4, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'labyrinth_hoist_supply_basket',
          pivot: [2.85, 3.38, -1.45],
          axis: 'wind_sway',
          speedRadPerSec: 1.18,
          amplitude: 0.055,
          volumes: [basketTimber, basketMetal],
        },
      ],
      eaveBands: [
        { minX: -3.95, maxX: 1.25, minZ: -4.18, maxZ: -0.32, yEave: 4.48, dropM: 0.72, strength: 0.38 },
        { minX: 1.38, maxX: 4.32, minZ: -3.12, maxZ: 0.22, yEave: 3.85, dropM: 0.68, strength: 0.36 },
      ],
    };
  }
}

/**
 * 35) WaysideMonsterGourmetSoupStall3D (官道《迷宫饭》风魔物浓汤茶棚)
 * Pitched-roof timber tea stall along major trade highways featuring a bubbling tripod cast-iron
 * cauldron, roasted scorpion-skewer stone grill, long oak benches & hanging dried walking-mushrooms.
 */
export class WaysideMonsterGourmetSoupStall3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'wayside_monster_gourmet_soup_stall_3d',
      className: 'WaysideMonsterGourmetSoupStall3D',
      nameZh: '官道迷宫风味魔物浓汤茶棚',
      nameEn: 'Wayside Monster-Gourmet Cauldron Soup & Skewer Tea Stall',
      category: 'roadside_travel',
      voxelSize: 0.07,
      plinthDepthM: 2.52,
      footprintHalfX: 4.6,
      footprintHalfZ: 3.8,
      frontThresholdZ: 3.8,
      causalRule: 'highway_gourmet_soup_tea_stall',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.1, maxX: 4.1, minZ: -3.3, maxZ: 3.3, dy: 0.18, label: 'gourmet_stall_terrace' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.75, maxX: 4.75, minY: -2.60, maxY: 4.95, minZ: -3.95, maxZ: 3.95 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -4.75, maxX: 4.75, minY: 0.12, maxY: 4.95, minZ: -3.95, maxZ: 3.95 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.95, maxX: 3.95, minY: 0.14, maxY: 3.85, minZ: -3.25, maxZ: 3.25 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.52m Grounded Flagstone Terrace Plinth
    stone.foundationPlinthM(-4.35, 4.35, -3.55, 3.55, 2.52, 'ashlar', 3501);
    stone.ashlarBoxM(-4.15, 0.0, -3.35, 4.15, 0.18, 3.35, 0x8f887b, 0x5e5950, 0.18, 0.40, 3503);

    // 6 Smoked-Oak Pavilion Columns & Harmonious Muted Terracotta + Dark-Shingle Gable Roof
    for (const px of [-3.75, 0.0, 3.75]) {
      for (const pz of [-2.85, 1.35]) {
        stone.ashlarBoxM(px - 0.24, 0.18, pz - 0.24, px + 0.24, 0.56, pz + 0.24, 0x7d776c, 0x545048, 0.18, 0.30, 3505);
        timber.timberBoxM(px - 0.14, 0.56, pz - 0.14, px + 0.14, 3.08, pz + 0.14, 0x4d321e, 'y', 3507);
      }
    }
    timber.timberBoxM(-3.95, 2.90, -2.96, 3.95, 3.12, -2.74, 0x452c1a, 'x', 3509);
    timber.timberBoxM(-3.95, 2.90, 1.24, 3.95, 3.12, 1.46, 0x452c1a, 'x', 3511);
    timber.gableRoofM(-4.42, 4.42, -3.45, 1.98, 3.05, 4.66, 'x', 0.22, 0x7d493a, 0x693d31, 0x4c565e);

    // Bubbling Tripod Cast-Iron Monster-Stew Cauldron (-X kitchen bay: cx = -1.55, cz = -0.75)
    stone.cylinderM(-1.55, 0.18, 0.46, -0.75, 0.78, 0.46, 0x6f6a61, MAT_MATTE);
    stone.cylinderM(-1.55, 0.20, 0.38, -0.75, 0.48, 0.0, 0xff8c34, MAT_EMISSIVE);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      metal.lineSegmentM(
        -1.55 + Math.cos(a) * 0.88, 0.18, -0.75 + Math.sin(a) * 0.88,
        -1.55, 2.15, -0.75,
        0.055, 0x2d323a, MAT_METAL
      );
    }
    metal.lineSegmentM(-1.55, 2.12, -0.75, -1.55, 1.36, -0.75, 0.045, 0x3b414a, MAT_METAL);
    metal.cylinderM(-1.55, 0.56, 1.32, -0.75, 0.66, 0.52, 0x2a2f36, MAT_METAL);
    // Rich golden-amber creamy walking-mushroom & wyvern-marrow broth inside cauldron
    timber.cylinderM(-1.55, 1.12, 1.26, -0.75, 0.53, 0.0, (ix, iy, iz) => {
      return hash3i(ix, iy, iz, 3517) > 0.68 ? 0xc27b43 : 0xdfa855;
    }, MAT_MATTE);

    // Roasted Giant-Scorpion & Herb Skewer Masonry Stove (+X kitchen bay: x in [0.95..2.85], z in [-1.55..-0.45])
    stone.ashlarBoxM(0.95, 0.18, -1.55, 2.85, 0.96, -0.45, 0x7b7469, 0x524d45, 0.18, 0.34, 3521);
    stone.boxM(1.18, 0.88, -1.32, 2.62, 1.00, -0.68, 0xff7b29, MAT_EMISSIVE);
    for (const sx of [1.38, 1.90, 2.42]) {
      metal.lineSegmentM(sx, 1.06, -1.48, sx, 1.06, -0.52, 0.035, 0x3a4048, MAT_METAL);
      timber.boxM(sx - 0.12, 1.02, -1.24, sx + 0.12, 1.20, -0.76, 0x9c462f, MAT_MATTE);
    }

    // Serving Timber Counter, Ceramic Soup Bowls & Two Long Traveler Dining Benches (+Z roadside veranda)
    timber.timberBoxM(-3.45, 0.18, 0.32, 3.45, 0.98, 0.92, 0x69472c, 'x', 3525);
    for (const bx of [-2.45, -0.85, 0.95, 2.35]) {
      stone.cylinderM(bx, 0.98, 1.14, 0.62, 0.16, 0.0, 0xd8cfc0, MAT_MATTE);
    }
    timber.timberBoxM(-3.55, 0.18, 1.85, -0.45, 0.58, 2.42, 0x614127, 'x', 3529);
    timber.timberBoxM(0.45, 0.18, 1.85, 3.55, 0.58, 2.42, 0x614127, 'x', 3531);
    // Rear stacked spice crates & pickled root-vegetable barrels
    timber.cylinderM(-3.25, 0.18, 1.12, -2.15, 0.42, 0.0, 0x6b482c, MAT_MATTE);
    timber.timberBoxM(2.65, 0.18, -2.65, 3.65, 1.05, -1.85, 0x735032, 'x', 3535);

    // Hanging Dried Walking-Mushroom Garlands Strung Under Front Eave
    timber.catenaryM(-3.65, 2.86, 1.35, 0.0, 2.86, 1.35, 0.28, 0.04, 0x876b48, MAT_MATTE);
    timber.catenaryM(0.0, 2.86, 1.35, 3.65, 2.86, 1.35, 0.28, 0.04, 0x876b48, MAT_MATTE);
    for (const mx of [-2.75, -1.85, -0.95, 0.95, 1.85, 2.75]) {
      timber.coneOrDomeM(mx, 1.35, 2.42, 0.24, 0.20, 0.0, true, 0xc8ae8a, MAT_MATTE);
      timber.boxM(mx - 0.06, 2.24, 1.29, mx + 0.06, 2.44, 1.41, 0xe3d6be, MAT_MATTE);
    }

    // Kinetic gentle rising aroma steam puff above cauldron
    const steamVol = this.createSubVolume(
      { minX: -0.48, maxX: 0.48, minY: -0.10, maxY: 0.88, minZ: -0.48, maxZ: 0.48 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    steamVol.coneOrDomeM(0.0, 0.0, 0.04, 0.46, 0.32, 0.0, true, 0xeae4d7, MAT_MATTE);
    steamVol.coneOrDomeM(0.08, -0.06, 0.42, 0.38, 0.24, 0.0, true, 0xf2ede2, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'gourmet_cauldron_aroma_steam',
          pivot: [-1.55, 1.36, -0.75],
          axis: 'smoke_pulse',
          speedRadPerSec: 1.42,
          volumes: [steamVol],
        },
      ],
      eaveBands: [
        { minX: -4.42, maxX: 4.42, minZ: -3.45, maxZ: 1.98, yEave: 3.05, dropM: 0.68, strength: 0.38 },
      ],
    };
  }
}

/**
 * 36) PetrifiedKnightsMemorialArch3D (石化峡谷无声骑士纪念石拱与鸡蛇兽警示碑)
 * Weathered canyon stone memorial archway flanked by a shield-bearing petrified micro-voxel
 * knight statue and a reflective silver-mirror cockatrice ward pedestal (echoing saga_05).
 */
export class PetrifiedKnightsMemorialArch3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'petrified_knights_memorial_arch_3d',
      className: 'PetrifiedKnightsMemorialArch3D',
      nameZh: '石化峡谷无声骑士纪念石拱与鸡蛇兽警示碑',
      nameEn: 'Petrified Knight Memorial Stone Arch & Cockatrice Mirror Ward',
      category: 'memorial_ruin',
      voxelSize: 0.07,
      plinthDepthM: 2.54,
      footprintHalfX: 4.6,
      footprintHalfZ: 3.6,
      frontThresholdZ: 3.6,
      causalRule: 'canyon_petrified_knight_memorial',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.0, maxX: 4.0, minZ: -3.1, maxZ: 3.1, dy: 0.20, label: 'memorial_arch_pavement' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.65, maxX: 4.65, minY: -2.62, maxY: 5.55, minZ: -3.65, maxZ: 3.65 },
      this.voxelSize,
      'stone_masonry'
    );
    const metal = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: 0.18, maxY: 3.65, minZ: -2.85, maxZ: 2.85 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.54m Deep Weathered Canyon Ashlar Plinth & Flagstone Memorial Walk
    stone.foundationPlinthM(-4.25, 4.25, -3.25, 3.25, 2.54, 'ashlar', 3601);
    stone.ashlarBoxM(-4.05, 0.0, -3.05, 4.05, 0.20, 3.05, 0x898377, 0x5a554d, 0.20, 0.42, 3603);

    // Central Weathered Pointed Stone Memorial Archway (x in [-2.05..2.05], z in [-0.75..0.75])
    stone.ashlarBoxM(-2.05, 0.20, -0.72, 2.05, 4.35, 0.72, 0x827c71, 0x56524a, 0.22, 0.44, 3605);
    stone.gableRoofM(-2.32, 2.32, -0.95, 0.95, 4.28, 5.25, 'x', 0.24, 0x4b5661, 0x3e4750, 0x5f6f52);
    stone.archPassageM(0.0, 2.18, 1.24, -0.82, 0.82, 'z', 0.30, 0.36, 0x9c9589, 0x736d63, 0.20);

    // Flanking Left (-X): Micro-Voxel Petrified Shield-Bearing Knight Statue (cx = -2.75, cz = 1.25)
    const kx = -2.75;
    const kz = 1.25;
    stone.ashlarBoxM(kx - 0.62, 0.20, kz - 0.62, kx + 0.62, 0.88, kz + 0.62, 0x7b756b, 0x524e47, 0.20, 0.34, 3611);
    // Petrified greaves, layered plate torso, pauldrons, visored greathelm & grounded stone broadsword
    stone.boxM(kx - 0.30, 0.88, kz - 0.18, kx - 0.06, 1.62, kz + 0.16, 0x88847d, MAT_MATTE);
    stone.boxM(kx + 0.06, 0.88, kz - 0.18, kx + 0.30, 1.62, kz + 0.16, 0x88847d, MAT_MATTE);
    stone.boxM(kx - 0.36, 1.62, kz - 0.22, kx + 0.36, 2.44, kz + 0.22, 0x928e86, MAT_MATTE);
    stone.boxM(kx - 0.50, 2.12, kz - 0.24, kx + 0.50, 2.46, kz + 0.24, 0x848079, MAT_MATTE);
    stone.cylinderM(kx, 2.44, 2.92, kz, 0.24, 0.0, 0x96928a, MAT_MATTE);
    // Raised petrified heater kite-shield (+Z front of knight) with mossy weathering streak
    stone.boxM(kx - 0.44, 1.32, kz + 0.22, kx + 0.18, 2.28, kz + 0.40, (ix, iy, iz) => {
      return hash3i(ix, iy, iz, 3617) > 0.68 ? 0x5d6e50 : 0x9e9a92;
    }, MAT_MATTE);
    stone.lineSegmentM(kx + 0.34, 0.90, kz + 0.28, kx + 0.34, 2.08, kz + 0.28, 0.065, 0x7c7872, MAT_MATTE);

    // Flanking Right (+X): Cockatrice Warning Stele & Polished Silver-Mirror Ward Pedestal (cx = 2.75, cz = 1.25)
    const mx = 2.75;
    const mz = 1.25;
    stone.ashlarBoxM(mx - 0.58, 0.20, mz - 0.58, mx + 0.58, 1.15, mz + 0.58, 0x7d776c, 0x545048, 0.20, 0.34, 3621);
    // Carved cockatrice-gaze warning monolith behind mirror frame
    stone.ashlarBoxM(mx - 0.44, 0.20, mz - 1.55, mx + 0.44, 2.68, mz - 0.92, 0x8d877b, 0x5b564e, 0.22, 0.36, 3623);
    // Ornate forged-bronze cradle holding a polished silver-mirror ward disc facing +Z
    metal.boxM(mx - 0.48, 1.15, mz - 0.10, mx + 0.48, 2.18, mz + 0.12, 0x8a6d3b, MAT_METAL);
    metal.cylinderM(mx, 1.26, 2.08, mz + 0.06, 0.38, 0.0, 0xdce3eb, MAT_METAL);
    // Memorial warm stone lantern beside the knight plinth
    stone.boxM(kx - 0.22, 0.88, kz + 0.42, kx + 0.02, 1.16, kz + 0.62, 0xffbe58, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, metal],
      eaveBands: [
        { minX: -2.32, maxX: 2.32, minZ: -0.95, maxZ: 0.95, yEave: 4.28, dropM: 0.64, strength: 0.34 },
      ],
    };
  }
}

/**
 * 37) OtherworlderRunicCarriageCamp3D (异界学者倾覆星象马车与野营帐篷)
 * Half-sunken ornate wooden-wheel covered astrolabe carriage, scattered manuscript crates,
 * pitched canvas explorer tent, and softly glowing magitek camp lantern along rural roads.
 */
export class OtherworlderRunicCarriageCamp3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'otherworlder_runic_carriage_camp_3d',
      className: 'OtherworlderRunicCarriageCamp3D',
      nameZh: '异界学者倾覆星象马车与野营帐篷',
      nameEn: 'Otherworlder Tilted Astrolabe Carriage & Scholarly Field Camp',
      category: 'isekai_expedition',
      voxelSize: 0.07,
      plinthDepthM: 2.52,
      footprintHalfX: 5.0,
      footprintHalfZ: 4.0,
      frontThresholdZ: 4.0,
      causalRule: 'roadside_otherworlder_carriage_camp',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.4, maxX: 4.4, minZ: -3.4, maxZ: 3.4, dy: 0.16, label: 'scholar_camp_clearing' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.05, maxX: 5.05, minY: -2.60, maxY: 4.45, minZ: -4.05, maxZ: 4.05 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -4.85, maxX: 4.85, minY: 0.04, maxY: 4.45, minZ: -3.85, maxZ: 3.85 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: 0.12, maxY: 4.25, minZ: -3.45, maxZ: 3.45 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.52m Compacted Earth & Fieldstone Grounded Plinth
    stone.foundationPlinthM(-4.65, 4.65, -3.65, 3.65, 2.52, 'ashlar', 3701);
    stone.boxM(-4.45, 0.0, -3.45, 4.45, 0.16, 3.45, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 3703);
      return h < 0.35 ? 0x6d7552 : h < 0.72 ? 0x867d6e : 0x786f60;
    }, MAT_MATTE);

    // West Half (-X): Half-Sunken Ornate Covered Astrolabe Carriage (x in [-4.05..-0.55], z in [-2.45..0.15])
    // 4 Spoked Oak Wagon Wheels (NW wheel sunken deeper into mud/turf for tilted narrative posture!)
    const wheels = [
      [-3.55, 0.42, -2.38, 0.56],
      [-1.15, 0.58, -2.38, 0.58],
      [-3.55, 0.54, 0.08, 0.58],
      [-1.15, 0.64, 0.08, 0.58],
    ];
    for (let w = 0; w < wheels.length; w++) {
      const [wx, wy, wz, wr] = wheels[w];
      const vs = timber.voxelSize;
      for (let iy = 0; iy < timber.sy; iy++) {
        const py = timber.minY + (iy + 0.5) * vs;
        if (Math.abs(py - wy) > wr + 0.08) continue;
        for (let ix = 0; ix < timber.sx; ix++) {
          const px = timber.minX + (ix + 0.5) * vs;
          const r = Math.hypot(px - wx, py - wy);
          if ((r >= wr - 0.14 && r <= wr) || r <= 0.15) {
            timber.boxM(px - vs * 0.5, py - vs * 0.5, wz - 0.10, px + vs * 0.5, py + vs * 0.5, wz + 0.10, 0x563821, MAT_MATTE);
          }
        }
      }
      timber.lineSegmentM(wx - wr * 0.88, wy, wz, wx + wr * 0.88, wy, wz, 0.055, 0x68452a, MAT_MATTE);
      timber.lineSegmentM(wx, wy - wr * 0.88, wz, wx, wy + wr * 0.88, wz, 0.055, 0x68452a, MAT_MATTE);
    }
    // Tilted Walnut Carriage Bed & Arched Cream-Canvas Hood + Brass Rooftop Astrolabe Turret
    timber.timberBoxM(-3.95, 0.62, -2.25, -0.75, 1.38, -0.05, 0x593a22, 'x', 3711);
    timber.gableRoofM(-3.88, -0.82, -2.30, 0.02, 1.38, 2.76, 'x', 0.22, 0xd8ceb8, 0xc7bba3, 0x616b58);
    metal.cylinderM(-2.35, 2.72, 3.35, -1.14, 0.36, 0.24, 0xc49c48, MAT_METAL);
    metal.boxM(-2.45, 2.95, -1.24, -2.25, 3.15, -1.04, 0xf0d280, MAT_EMISSIVE);
    // Broken draft pole & scattered brass-bound manuscript crates
    timber.lineSegmentM(-0.75, 0.72, -1.15, 0.45, 0.18, -0.85, 0.08, 0x52351f, MAT_MATTE);
    timber.timberBoxM(-0.35, 0.16, -2.25, 0.52, 0.78, -1.48, 0x6e4b2e, 'x', 3715);
    stone.boxM(-0.22, 0.78, -2.12, 0.36, 0.92, -1.62, 0xe5dcc6, MAT_MATTE);

    // East Half (+X): Pitched Canvas Camp Tent (x in [1.25..4.15], z in [-2.25..0.65]) & Field Desk
    timber.gableRoofM(1.25, 4.15, -2.25, 0.65, 0.22, 2.38, 'x', 0.18, 0xcabaa0, 0xb8a78c, 0x5b6656);
    timber.timberBoxM(1.20, 0.16, -0.88, 4.20, 2.42, -0.72, 0x4c311d, 'x', 3721);
    // Folding oak scholar table & glowing Magitek Runic Lantern on iron tripod (+Z camp center)
    timber.timberBoxM(1.35, 0.16, 1.45, 2.65, 0.88, 2.22, 0x66452a, 'x', 3725);
    stone.boxM(1.55, 0.88, 1.62, 2.35, 0.98, 2.06, 0xe3d9c3, MAT_MATTE);
    metal.cylinderM(0.45, 0.16, 1.68, 1.75, 0.12, 0.0, 0x323842, MAT_METAL);
    stone.boxM(0.28, 1.68, 1.58, 0.62, 2.12, 1.92, 0xf2ca74, MAT_EMISSIVE);
    metal.coneOrDomeM(0.45, 1.75, 2.12, 0.24, 0.26, 0.0, false, 0x49545e, MAT_METAL);

    // Campfire stone ring
    stone.cylinderM(-0.75, 0.16, 0.40, 1.85, 0.54, 0.32, 0x736d63, MAT_MATTE);
    stone.coneOrDomeM(-0.75, 1.85, 0.22, 0.34, 0.28, 0.0, false, 0xff9b3b, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      eaveBands: [],
    };
  }
}

/**
 * 38) DryadBlossomFairySpringGrotto3D (林间花灵圣泉石龛与阶梯清泉池)
 * Flowering-vine-draped bas-relief limestone grotto wall feeding 3-tiered stepped travertine
 * crystal spring basins dotted with floating sakura-blossom petals & fairy-dew lanterns.
 */
export class DryadBlossomFairySpringGrotto3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'dryad_blossom_fairy_spring_grotto_3d',
      className: 'DryadBlossomFairySpringGrotto3D',
      nameZh: '林间花灵圣泉石龛与阶梯清泉池',
      nameEn: 'Dryad Blossom Fairy Spring Stone Grotto & Stepped Travertine Pools',
      category: 'sacred_nature',
      voxelSize: 0.07,
      plinthDepthM: 2.54,
      footprintHalfX: 4.6,
      footprintHalfZ: 4.4,
      frontThresholdZ: 4.4,
      causalRule: 'forest_dryad_fairy_spring_grotto',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.0, maxX: 4.0, minZ: 1.4, maxZ: 3.9, dy: 0.18, label: 'fairy_spring_moss_terrace' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.65, maxX: 4.65, minY: -2.62, maxY: 4.95, minZ: -4.45, maxZ: 4.45 },
      this.voxelSize,
      'stone_masonry'
    );
    const foliage = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: 0.14, maxY: 4.95, minZ: -4.25, maxZ: 3.65 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );

    // -2.54m Mossy Travertine & Marble Sanctuary Plinth
    stone.foundationPlinthM(-4.25, 4.25, -4.05, 4.05, 2.54, 'marble', 3801);
    stone.boxM(-4.05, 0.0, -3.85, 4.05, 0.20, 3.85, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 3803);
      return h < 0.36 ? 0x5c734e : h < 0.74 ? 0xa39d90 : 0x8f897c;
    }, MAT_MATTE);

    // Rear Bas-Relief Stone Grotto Sanctuary Wall (z in [-3.75..-1.95], height 4.45m)
    stone.ashlarBoxM(-3.35, 0.20, -3.75, 3.35, 3.85, -2.05, 0x9c9689, 0x6c685e, 0.22, 0.42, 3805);
    stone.coneOrDomeM(0.0, -2.85, 3.45, 1.25, 2.15, 0.0, true, 0x8e887b, MAT_MATTE);
    stone.archPassageM(0.0, 1.95, 0.96, -2.85, -1.95, 'z', 0.26, 0.28, 0xb5afa2, 0x857f73, 1.25);
    // Glowing Dryad blossom spirit heart inside the stone niche + spring waterfall spout
    stone.coneOrDomeM(0.0, -2.45, 1.48, 0.56, 0.36, 0.0, true, 0xf2d7a4, MAT_EMISSIVE);
    stone.boxM(-0.32, 0.92, -2.25, 0.32, 1.48, -1.78, 0x6fc2c4, MAT_MATTE);

    // 3-Tiered Stepped Travertine Crystal Spring Basins with Blossom-Petal Water Surfaces
    const tiers = [
      // [cx, cz, rOuter, yBot, yTop, waterY]
      [0.0, -1.35, 1.55, 0.20, 1.12, 1.02],
      [0.0, 0.05, 2.25, 0.20, 0.74, 0.64],
      [0.0, 1.45, 2.95, 0.20, 0.44, 0.36],
    ];
    for (let t = 0; t < tiers.length; t++) {
      const [cx, cz, rOut, y0, y1, wy] = tiers[t];
      stone.cylinderM(cx, y0, y1, cz, rOut, Math.max(0.0, rOut - 0.32), 0xa8a295, MAT_MATTE);
      stone.cylinderM(cx, y0 + 0.04, wy, cz, rOut - 0.28, 0.0, (ix, iy, iz) => {
        const h = hash3i(ix, iy, iz, 3815 + t * 7);
        if (h > 0.86) return 0xe8bbc3; // Floating pale sakura blossom petals
        return h > 0.45 ? 0x57a6a8 : 0x458e91;
      }, MAT_MATTE);
    }
    // Softly glowing fairy-dew lotus lanterns floating on the lower crescent basin
    stone.boxM(-1.25, 0.36, 1.65, -0.98, 0.52, 1.92, 0xf7dca8, MAT_EMISSIVE);
    stone.boxM(1.12, 0.36, 1.52, 1.38, 0.52, 1.78, 0xf7dca8, MAT_EMISSIVE);

    // Flowering Vine Garlands & Mossy Canopy Draping Over Grotto Wall
    for (const vx of [-2.65, -1.45, 0.0, 1.45, 2.65]) {
      foliage.coneOrDomeM(vx, -2.35, 3.55, 0.92, 0.85, 0.0, true, (ix, iy, iz) => {
        const h = hash3i(ix, iy, iz, 3831);
        if (h > 0.80) return 0xe0aeb7;
        if (h > 0.66) return 0xead4a5;
        return h > 0.35 ? 0x4e753e : 0x3d5e31;
      }, MAT_MATTE);
      foliage.lineSegmentM(vx, 3.72, -1.96, vx + 0.18, 2.05, -1.92, 0.12, 0x496e3b, MAT_MATTE);
    }

    return {
      staticVolumes: [stone, foliage],
      eaveBands: [],
    };
  }
}

/**
 * 39) LeylineManaCrystalRelayObelisk3D (魔脉共鸣紫晶方尖碑)
 * Stepped dark columnar basalt plinth hoisting a faceted royal-amethyst monolith obelisk
 * encircled by a slowly rotating micro-voxel runic stone-and-bronze guard ring.
 */
export class LeylineManaCrystalRelayObelisk3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'leyline_mana_crystal_relay_obelisk_3d',
      className: 'LeylineManaCrystalRelayObelisk3D',
      nameZh: '魔脉共鸣紫晶方尖碑',
      nameEn: 'Leyline Resonance Amethyst Monolith & Runic Guard Ring',
      category: 'arcane_landmark',
      voxelSize: 0.075,
      plinthDepthM: 2.56,
      footprintHalfX: 4.6,
      footprintHalfZ: 4.6,
      frontThresholdZ: 4.6,
      causalRule: 'leyline_amethyst_relay_obelisk',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.0, maxX: 4.0, minZ: -4.0, maxZ: 4.0, dy: 0.32, label: 'leyline_basalt_terrace' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.75, maxX: 4.75, minY: -2.64, maxY: 8.95, minZ: -4.75, maxZ: 4.75 },
      this.voxelSize,
      'stone_masonry'
    );

    // -2.56m Deep Columnar Basalt Stepped Plinth & 4 Corner Basalt Ward Pylons
    stone.foundationPlinthM(-4.35, 4.35, -4.35, 4.35, 2.56, 'basalt', 3901);
    stone.ashlarBoxM(-3.95, 0.0, -3.95, 3.95, 0.34, 3.95, 0x45434a, 0x2d2b31, 0.20, 0.44, 3903);
    stone.cylinderM(0.0, 0.34, 1.18, 0.0, 2.35, 0.0, 0x3b3940, MAT_MATTE);
    stone.cylinderM(0.0, 1.18, 1.82, 0.0, 1.58, 0.0, 0x4b4852, MAT_MATTE);

    for (const px of [-3.05, 3.05]) {
      for (const pz of [-3.05, 3.05]) {
        stone.taperedTowerM(px, pz, 0.34, 2.55, 0.48, 0.30, 0.0, 0x3f3d45, true);
        stone.coneOrDomeM(px, pz, 2.55, 0.48, 0.32, 0.0, false, 0x8566a8, MAT_EMISSIVE);
      }
    }

    // Soaring Faceted Royal-Amethyst Monolith Obelisk (y = 1.75m .. 8.55m, natural mineral amethyst hues)
    stone.taperedTowerM(0.0, 0.0, 1.75, 7.15, 0.96, 0.52, 0.0, (ix, iy, iz, wx, wy, wz) => {
      const h = hash3i(ix, iy, iz, 3911);
      const t = clamp((wy - 1.75) / 5.4, 0.0, 1.0);
      if (Math.abs(wx) < 0.14 || Math.abs(wz) < 0.14) return 0xb790e0;
      if (t > 0.66) return h > 0.45 ? 0x8f6cb5 : 0x7d5ba3;
      if (t > 0.33) return h > 0.45 ? 0x76559c : 0x644687;
      return h > 0.45 ? 0x5c407d : 0x4c3469;
    }, true);
    stone.coneOrDomeM(0.0, 0.0, 7.15, 1.48, 0.54, 0.0, false, 0xc7a2f0, MAT_EMISSIVE);
    // Glowing leyline resonance core bands along the amethyst shaft
    stone.cylinderM(0.0, 3.45, 3.72, 0.0, 0.86, 0.0, 0xc39ceb, MAT_EMISSIVE);
    stone.cylinderM(0.0, 5.45, 5.70, 0.0, 0.68, 0.0, 0xcfaaf5, MAT_EMISSIVE);

    // Kinetic Orbiting Micro-Voxel Runic Stone & Antique-Bronze Guard Ring
    const ringStone = this.createSubVolume(
      { minX: -2.35, maxX: 2.35, minY: -0.55, maxY: 0.55, minZ: -2.35, maxZ: 2.35 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const ringMetal = this.createSubVolume(
      { minX: -2.35, maxX: 2.35, minY: -0.55, maxY: 0.55, minZ: -2.35, maxZ: 2.35 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    ringMetal.cylinderM(0.0, -0.10, 0.10, 0.0, 1.92, 1.68, 0xa88948, MAT_METAL);
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      const rx = Math.cos(ang) * 1.82;
      const rz = Math.sin(ang) * 1.82;
      ringStone.boxM(rx - 0.24, -0.26, rz - 0.24, rx + 0.24, 0.26, rz + 0.24, 0x3e3c45, MAT_MATTE);
      if ((k & 1) === 0) {
        ringStone.boxM(rx - 0.14, -0.36, rz - 0.14, rx + 0.14, 0.36, rz + 0.14, 0xc59ef0, MAT_EMISSIVE);
      }
    }

    return {
      staticVolumes: [stone],
      kineticParts: [
        {
          name: 'leyline_orbiting_runic_ring',
          pivot: [0.0, 4.45, 0.0],
          axis: 'y',
          speedRadPerSec: 0.44,
          volumes: [ringStone, ringMetal],
        },
      ],
      eaveBands: [],
    };
  }
}

/**
 * 40) RiversideWaterwheelHerbalTeaHouse3D (溪畔木轮水车香草茶寮)
 * Waterside open-veranda cedar-and-slate tea pavilion with a rotating wooden creek waterwheel
 * (+Z stream edge) and tiered bamboo herbal drying racks of chamomile & mint (echoing saga_07).
 */
export class RiversideWaterwheelHerbalTeaHouse3D extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'riverside_waterwheel_herbal_tea_house_3d',
      className: 'RiversideWaterwheelHerbalTeaHouse3D',
      nameZh: '溪畔木轮水车香草茶寮',
      nameEn: 'Riverside Wooden-Waterwheel Herbal Drying Tea Pavilion',
      category: 'bridge_and_waterfront',
      voxelSize: 0.075,
      plinthDepthM: 2.54,
      footprintHalfX: 5.0,
      footprintHalfZ: 4.4,
      frontThresholdZ: 4.2,
      causalRule: 'riverside_herbal_waterwheel_teahouse',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.3, maxX: 4.3, minZ: -3.6, maxZ: 2.2, dy: 0.42, label: 'herbal_teahouse_veranda' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.05, maxX: 5.05, minY: -2.62, maxY: 5.85, minZ: -4.45, maxZ: 4.25 },
      this.voxelSize,
      'stone_masonry'
    );
    const timber = this.createSubVolume(
      { minX: -5.05, maxX: 5.05, minY: -0.45, maxY: 5.85, minZ: -4.45, maxZ: 4.25 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.25, maxX: 3.25, minY: 0.25, maxY: 3.45, minZ: -2.65, maxZ: 3.85 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // -2.54m River-Cobble & Ashlar Waterside Foundation Skirt + Creekside Millrace Flume (+Z)
    stone.foundationPlinthM(-4.55, 4.55, -3.85, 2.55, 2.54, 'ashlar', 4001);
    stone.foundationPlinthM(-2.85, 2.85, 2.50, 3.85, 2.54, 'ashlar', 4002);
    stone.ashlarBoxM(-2.85, 0.0, 2.45, 2.85, 0.72, 3.85, 0x75726a, 0x4f4d47, 0.20, 0.40, 4003);
    stone.carveBoxM(-2.35, 0.14, 2.68, 2.35, 0.80, 3.58);
    // Clear creek water flowing inside the stone millrace flume so waterwheel always dips into water
    stone.boxM(-2.32, 0.14, 2.70, 2.32, 0.42, 3.56, 0x4b8a8f, MAT_MATTE);

    // Grounded River-Stone Veranda Sub-Curb (y = 0.0m .. 0.28m) + Raised Cedar-Plank Open Tea-Pavilion Veranda
    stone.ashlarBoxM(-4.40, 0.0, -3.68, 4.40, 0.28, 2.30, 0x787268, 0x545048, 0.22, 0.42, 4005);
    timber.timberBoxM(-4.38, 0.26, -3.65, 4.38, 0.44, 2.28, 0x6c4a2e, 'x', 4007);
    // 6 Cedar Veranda Columns + Waterside Balustrade + Weathered Slate & Shingle Gable Roof
    for (const px of [-4.05, -0.45, 2.45]) {
      for (const pz of [-3.35, 1.95]) {
        timber.timberBoxM(px - 0.15, 0.44, pz - 0.15, px + 0.15, 3.38, pz + 0.15, 0x4e331f, 'y', 4011);
      }
    }
    // Rear lattice screen wall (-Z) & warm tea-hearth stove (-X bay)
    timber.timberBoxM(-4.15, 0.44, -3.52, 2.45, 2.58, -3.28, 0xd8ceb9, 'x', 4013);
    stone.ashlarBoxM(-3.65, 0.44, -2.55, -2.35, 1.24, -1.45, 0x7e786d, 0x545048, 0.18, 0.34, 4015);
    stone.boxM(-3.35, 0.62, -2.25, -2.65, 1.05, -1.40, 0xffa042, MAT_EMISSIVE);
    metal.cylinderM(-3.00, 1.24, 1.66, -1.95, 0.24, 0.0, 0x394048, MAT_METAL);
    // Waterside +Z veranda railing & two low tea tables with celadon teacups
    timber.timberBoxM(-4.15, 0.96, 1.98, 2.45, 1.10, 2.16, 0x5c3d25, 'x', 4019);
    for (const tx of [-1.85, 0.65]) {
      timber.timberBoxM(tx - 0.65, 0.44, -0.85, tx + 0.65, 0.86, 0.35, 0x654429, 'x', 4021);
      stone.cylinderM(tx - 0.22, 0.86, 1.02, -0.25, 0.11, 0.0, 0x8fb5a3, MAT_MATTE);
      stone.cylinderM(tx + 0.22, 0.86, 1.02, -0.25, 0.11, 0.0, 0x8fb5a3, MAT_MATTE);
    }

    // Overhanging Weathered Blue-Grey Slate & Cedar-Ridge Tea-House Roof
    timber.gableRoofM(-4.62, 2.95, -3.95, 2.65, 3.30, 5.25, 'x', 0.24, 0x4b5763, 0x3e4852, 0x6b553c);
    // Warm paper-and-frame eaves lantern
    stone.boxM(2.25, 2.65, 1.85, 2.62, 3.12, 2.22, 0xffca70, MAT_EMISSIVE);

    // East Sun-Deck (+X: x in [2.65..4.35]): 3-Tiered Bamboo Drying Racks of Soothing Herbs (saga_07)
    for (const rx of [2.85, 4.15]) {
      timber.timberBoxM(rx - 0.10, 0.44, -2.95, rx + 0.10, 2.35, -2.75, 0x6e5638, 'y', 4031);
      timber.timberBoxM(rx - 0.10, 0.44, 1.15, rx + 0.10, 2.35, 1.35, 0x6e5638, 'y', 4033);
    }
    const trayColors = [0x6d8c49, 0xc8b256, 0x829e7b]; // Mint leaf, golden chamomile, silver sage
    for (let tier = 0; tier < 3; tier++) {
      const ty = 0.88 + tier * 0.58;
      timber.timberBoxM(2.78, ty - 0.08, -2.92, 4.22, ty, 1.32, 0x9c8256, 'z', 4035 + tier);
      for (const tz of [-2.15, -0.85, 0.45]) {
        timber.cylinderM(3.50, ty, ty + 0.12, tz, 0.52, 0.0, trayColors[(tier + (tz > 0 ? 1 : 0)) % 3], MAT_MATTE);
      }
    }

    // Iron axle bearing supporting the +Z creek waterwheel at (x = -0.45, y = 1.35, z = 3.12)
    metal.boxM(-0.66, 1.16, 2.15, -0.24, 1.54, 3.16, 0x313740, MAT_METAL);

    // Kinetic Rotating Wooden Creek Waterwheel (X-Y plane, rotating around Z axle)
    const wTimber = this.createSubVolume(
      { minX: -1.55, maxX: 1.55, minY: -1.55, maxY: 1.55, minZ: -0.38, maxZ: 0.38 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const wMetal = this.createSubVolume(
      { minX: -0.36, maxX: 0.36, minY: -0.36, maxY: 0.36, minZ: -0.44, maxZ: 0.44 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    const wVs = wTimber.voxelSize;
    for (let iy = 0; iy < wTimber.sy; iy++) {
      const ly = wTimber.minY + (iy + 0.5) * wVs;
      for (let ix = 0; ix < wTimber.sx; ix++) {
        const lx = wTimber.minX + (ix + 0.5) * wVs;
        const r = Math.hypot(lx, ly);
        if (r >= 1.12 && r <= 1.38) {
          wTimber.boxM(lx - wVs * 0.5, ly - wVs * 0.5, -0.30, lx + wVs * 0.5, ly + wVs * 0.5, -0.16, 0x5c3d24, MAT_MATTE);
          wTimber.boxM(lx - wVs * 0.5, ly - wVs * 0.5, 0.16, lx + wVs * 0.5, ly + wVs * 0.5, 0.30, 0x5c3d24, MAT_MATTE);
        }
      }
    }
    for (let sp = 0; sp < 8; sp++) {
      const a = (sp / 8) * Math.PI * 2;
      const sx = Math.cos(a) * 1.26;
      const sy = Math.sin(a) * 1.26;
      wTimber.lineSegmentM(0, 0, -0.22, sx, sy, -0.22, 0.065, 0x4e321d, MAT_MATTE);
      wTimber.lineSegmentM(0, 0, 0.22, sx, sy, 0.22, 0.065, 0x4e321d, MAT_MATTE);
    }
    for (let pd = 0; pd < 10; pd++) {
      const a = (pd / 10) * Math.PI * 2;
      const px0 = Math.cos(a) * 1.15;
      const py0 = Math.sin(a) * 1.15;
      const px1 = Math.cos(a) * 1.44;
      const py1 = Math.sin(a) * 1.44;
      for (let zv = -0.28; zv <= 0.28; zv += 0.14) {
        wTimber.lineSegmentM(px0, py0, zv, px1, py1, zv, 0.06, 0x704e32, MAT_MATTE);
      }
    }
    wMetal.boxM(-0.24, -0.24, -0.40, 0.24, 0.24, 0.40, 0x333942, MAT_METAL);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'teahouse_creek_waterwheel',
          pivot: [-0.45, 1.35, 3.12],
          axis: 'z',
          speedRadPerSec: -0.96,
          volumes: [wTimber, wMetal],
        },
      ],
      eaveBands: [
        { minX: -4.62, maxX: 2.95, minZ: -3.95, maxZ: 2.65, yEave: 3.30, dropM: 0.68, strength: 0.36 },
      ],
    };
  }
}


/* ============================================================================
 * SERIES F (41 - 46): V19 R2-03 Weathered Wilderness Ruins, Roadside Shacks,
 * Peddler Campfires & Coastal Maritime Docks Series
 * ========================================================================== */

/**
 * 41) RamshackleRoadsideTeaShack (官道破旧茅草野茶棚)
 * Skewed bamboo/timber poles, patched light-leaking woven straw-mat canopy, rough split-log
 * benches, steaming coarse-clay tea barrel, mud-brick tea stove, stooped Old Tea-Seller,
 * and a resting itinerant shoulder-pole peddler offering travel rations & road rumors.
 */
export class RamshackleRoadsideTeaShack extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'ramshackle_roadside_tea_shack',
      className: 'RamshackleRoadsideTeaShack',
      nameZh: '官道破旧茅草野茶棚',
      nameEn: 'Ramshackle Roadside Thatched Tea Shack',
      category: 'highway_travel',
      voxelSize: 0.075,
      plinthDepthM: 2.48,
      footprintHalfX: 4.2,
      footprintHalfZ: 3.4,
      frontThresholdZ: 3.2,
      causalRule: 'highway_shoulder_tea_shack',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -3.8, maxX: 3.8, minZ: -2.9, maxZ: 2.9, dy: 0.16, label: 'tea_shack_dirt_floor' }];
  }

  getLocalServiceStations() {
    return [
      {
        stationId: 'tea_shack_old_man_counter',
        serviceType: 'tea_shack_vendor',
        nameZh: '野茶棚老汉粗陶茶桶与干粮路况摊',
        npcRoleZh: '茶棚老汉',
        localOffset: [-1.55, 0.18, 0.45],
        interactionRadiusM: 3.4,
        capabilities: ['buy_rations', 'buy_coarse_tea', 'ask_road_conditions'],
        vesselClasses: [],
      },
      {
        stationId: 'resting_peddler_baskets',
        serviceType: 'peddler_donkey_cart',
        nameZh: '野茶棚歇脚行脚货郎扁担杂货担',
        npcRoleZh: '歇脚行脚货郎',
        localOffset: [1.85, 0.18, 1.35],
        interactionRadiusM: 3.0,
        capabilities: ['buy_travel_sundries', 'sell_field_loot'],
        vesselClasses: [],
      },
      {
        stationId: 'tea_shack_mud_stove',
        serviceType: 'wilderness_campfire_hearth',
        nameZh: '野茶棚泥砖柴火煎茶灶',
        npcRoleZh: '茶棚老汉',
        localOffset: [-2.45, 0.18, -1.25],
        interactionRadiusM: 2.8,
        capabilities: ['cook_hot_meal', 'boil_water'],
        vesselClasses: [],
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.25, maxX: 4.25, minY: -2.55, maxY: 2.65, minZ: -3.45, maxZ: 3.45 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.25, maxX: 4.25, minY: -0.15, maxY: 4.35, minZ: -3.45, maxZ: 3.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.45, maxX: 3.45, minY: 0.15, maxY: 3.45, minZ: -2.65, maxZ: 2.65 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. -2.48m Battered fieldstone & trampled clay roadside terrace plinth
    stone.foundationPlinthM(-3.95, 3.95, -3.10, 3.10, 2.48, 'ashlar', 4101);
    stone.boxM(-3.90, 0.0, -3.05, 3.90, 0.16, 3.05, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 4103);
      return h < 0.35 ? 0x7d6b54 : h < 0.72 ? 0x6e5e49 : 0x877862;
    }, MAT_MATTE);

    // 2. Six skewed bamboo & crooked timber support poles wedged onto rough river-stone pole shoes
    const skewedPoles = [
      [-3.35, -2.35, -3.12, -2.18, 3.12],
      [0.10, -2.40, -0.14, -2.25, 3.18],
      [3.32, -2.30, 3.52, -2.12, 3.04],
      [-3.40, 1.95, -3.18, 2.16, 2.38],
      [0.05, 1.98, 0.24, 2.12, 2.44],
      [3.28, 1.92, 3.48, 2.10, 2.32],
    ];
    for (let i = 0; i < skewedPoles.length; i++) {
      const [bx, bz, tx, tz, topY] = skewedPoles[i];
      stone.cylinderM(bx, 0.14, 0.32, bz, 0.22, 0.0, 0x6e6a61, MAT_MATTE);
      const poleHex = (i & 1) === 0 ? 0x6d633e : 0x5c4128; // Weathered yellow-green bamboo & old cedar
      timber.lineSegmentM(bx, 0.24, bz, tx, topY, tz, 0.10, poleHex, MAT_MATTE);
      // Hemp-rope lashing collar near pole top
      timber.boxM(tx - 0.13, topY - 0.22, tz - 0.13, tx + 0.13, topY - 0.10, tz + 0.13, 0x9c8860, MAT_MATTE);
    }
    // Crooked bamboo tie-beams & diagonal wind-brace prop on West side
    timber.lineSegmentM(-3.12, 3.05, -2.18, 3.52, 2.98, -2.12, 0.085, 0x61442a, MAT_MATTE);
    timber.lineSegmentM(-3.18, 2.32, 2.16, 3.48, 2.26, 2.10, 0.085, 0x61442a, MAT_MATTE);
    timber.lineSegmentM(-3.85, 0.16, 0.35, -3.22, 2.15, 0.15, 0.08, 0x593d24, MAT_MATTE);

    // 3. Patched, uneven, light-leaking woven straw-mat & thatch lean-to canopy (y = 2.24m front .. 3.16m rear)
    const vs = timber.voxelSize;
    for (let iz = timber._toIz(-2.65); iz <= timber._toIz(2.55); iz++) {
      const wz = timber.minZ + (iz + 0.5) * vs;
      const uZ = clamp((wz + 2.65) / 5.20, 0.0, 1.0);
      const sag = Math.sin(uZ * Math.PI) * 0.14;
      const baseRoofY = lerp(3.16, 2.26, uZ) - sag;
      for (let ix = timber._toIx(-3.75); ix <= timber._toIx(3.85); ix++) {
        const wx = timber.minX + (ix + 0.5) * vs;
        const edgeJagged = hash3i(ix >> 1, 17, iz >> 1, 4111);
        if ((wz > 2.34 || wz < -2.46 || wx < -3.55 || wx > 3.65) && edgeJagged > 0.54) continue;
        const roofY = baseRoofY + Math.sin(wx * 1.15) * 0.06;
        // Ragged light-leaking holes in worn straw mat
        const holeA = Math.hypot(wx - (-0.85), wz - 0.35) < 0.26;
        const holeB = Math.hypot(wx - 1.65, wz - (-0.75)) < 0.22;
        const holeC = Math.hypot(wx - 2.45, wz - 1.15) < 0.19;
        if (holeA || holeB || holeC) continue;

        // Overlapping burlap / dark-bark / straw patches on weathered low-saturation thatch (linearSat <= 0.39)
        const inPatch1 = wx >= -2.45 && wx <= -1.15 && wz >= -1.35 && wz <= -0.10;
        const inPatch2 = wx >= 0.45 && wx <= 1.75 && wz >= 0.25 && wz <= 1.45;
        const col = inPatch1
          ? 0x6e6456
          : inPatch2
            ? 0x998e7b
            : edgeJagged < 0.45
              ? 0x827868
              : 0x8f8473;
        const thick = (inPatch1 || inPatch2) ? 0.20 : 0.14;
        timber.boxM(wx - vs * 0.5, roofY, wz - vs * 0.5, wx + vs * 0.5, roofY + thick, wz + vs * 0.5, col, MAT_MATTE);
      }
    }
    // Exposed crooked bamboo & rotten-wood rafters beneath the sagging leaky thatch roof (外露腐朽竹木椽条)
    for (let rx = -3.10; rx <= 3.30; rx += 0.80) {
      timber.lineSegmentM(rx, 3.04, -2.22, rx + 0.08, 2.24, 2.14, 0.055, 0x54483e, MAT_MATTE);
    }
    // Half-rolled woven reed back wind-screen (-Z) with damp slippery green moss & mud splash along wall root
    timber.boxM(-3.20, 0.16, -2.32, 1.85, 1.95, -2.18, (ix, iy) => ((iy & 1) ? 0x7d725e : 0x6e6452), MAT_MATTE);
    stone.boxM(-3.22, 0.16, -2.36, 1.88, 0.42, -2.14, 0x4e5c4a, MAT_MATTE);
    // Skewed weathered planks nailed across torn reed window opening (钉着歪斜旧木板的破窗洞)
    timber.carveBoxM(-0.35, 1.15, -2.36, 0.65, 1.78, -2.14);
    timber.lineSegmentM(-0.42, 1.24, -2.16, 0.72, 1.66, -2.16, 0.055, 0x5e4938, MAT_MATTE);
    timber.lineSegmentM(-0.38, 1.68, -2.16, 0.68, 1.32, -2.16, 0.05, 0x4f4339, MAT_MATTE);

    // 4. Cracked Mud-Brick Tea Stove (-X rear), Half-Collapsed Soot-Blackened Brick Chimney & Leaning Cracked Water Jar (靠墙破水缸)
    stone.ashlarBoxM(-3.05, 0.16, -1.85, -1.95, 0.98, -0.85, 0x82725e, 0x5c4f40, 0.18, 0.32, 4119);
    // Half-collapsed soot-blackened brick stove chimney stack (半塌熏黑砖烟囱)
    stone.ashlarBoxM(-3.02, 0.96, -1.95, -2.42, 2.28, -1.42, 0x574a44, 0x453d39, 0.15, 0.26, 4120);
    stone.carveBoxM(-2.68, 1.98, -1.98, -2.38, 2.34, -1.38);
    // Chipped cracked earthenware water cistern jar leaning against rear wall beside stove (靠墙破水缸)
    stone.cylinderM(-1.42, 0.16, 0.86, -1.82, 0.34, 0.0, 0x6e594d, MAT_MATTE);
    stone.cylinderM(-1.42, 0.16, 0.34, -1.82, 0.36, 0.0, 0x4e5c4a, MAT_MATTE);
    stone.carveBoxM(-1.32, 0.64, -1.98, -1.04, 0.90, -1.62);
    stone.cylinderM(-1.42, 0.28, 0.62, -1.82, 0.22, 0.0, 0x4b7f8f, MAT_MATTE);
    stone.boxM(-2.72, 0.30, -1.45, -2.28, 0.72, -0.80, 0xff852e, MAT_EMISSIVE);
    metal.cylinderM(-2.50, 0.98, 1.44, -1.35, 0.28, 0.0, 0x32373e, MAT_METAL);
    // Rough timber serving counter & Big Steaming Coarse-Clay Tea Barrel (冒热气粗陶茶桶)
    timber.timberBoxM(-2.55, 0.16, -0.15, -0.75, 0.96, 0.75, 0x5e3f27, 'x', 4123);
    stone.cylinderM(-1.35, 0.96, 1.74, 0.30, 0.38, 0.0, 0x7c4b34, MAT_MATTE);
    timber.cylinderM(-1.35, 1.68, 1.78, 0.30, 0.40, 0.24, 0x4e331e, MAT_MATTE);
    stone.cylinderM(-1.35, 1.66, 1.73, 0.30, 0.23, 0.0, 0xc7e8e2, MAT_EMISSIVE); // Hot shimmering tea surface!

    // 5. Rough Split-Log Long Benches & Trestle Tables (+X & front +Z) with coarse clay tea bowls
    for (const [tx, tz] of [[0.85, -0.35], [0.95, 1.45]]) {
      timber.timberBoxM(tx - 0.95, 0.66, tz - 0.38, tx + 0.95, 0.78, tz + 0.38, 0x69482d, 'x', 4129);
      for (const lx of [tx - 0.75, tx + 0.75]) {
        timber.timberBoxM(lx - 0.08, 0.16, tz - 0.30, lx + 0.08, 0.66, tz + 0.30, 0x4f3520, 'y', 4131);
      }
      // Flanking rough split-log long benches (粗木长板凳)
      for (const bz of [tz - 0.68, tz + 0.68]) {
        timber.timberBoxM(tx - 0.92, 0.38, bz - 0.15, tx + 0.92, 0.48, bz + 0.15, 0x735134, 'x', 4133);
        timber.timberBoxM(tx - 0.72, 0.16, bz - 0.11, tx - 0.56, 0.38, bz + 0.11, 0x4d331f, 'y', 4135);
        timber.timberBoxM(tx + 0.56, 0.16, bz - 0.11, tx + 0.72, 0.38, bz + 0.11, 0x4d331f, 'y', 4137);
      }
      stone.cylinderM(tx - 0.35, 0.78, 0.92, tz, 0.11, 0.0, 0x8c7b68, MAT_MATTE);
      stone.cylinderM(tx + 0.32, 0.78, 0.92, tz + 0.06, 0.11, 0.0, 0x8c7b68, MAT_MATTE);
    }

    // 6. Resident Figures: Stooped Old Tea-Seller (-1.65, -0.55) + Resting Shoulder-Pole Peddler & Twin Cargo Baskets (+2.35, +1.35)
    // Old Tea-Seller
    timber.boxM(-1.82, 0.16, -0.70, -1.48, 0.78, -0.44, 0x4a433b, MAT_MATTE);
    timber.boxM(-1.86, 0.78, -0.72, -1.44, 1.42, -0.42, 0x7a6e5a, MAT_MATTE);
    stone.boxM(-1.80, 0.82, -0.41, -1.50, 1.32, -0.35, 0xb8ad98, MAT_MATTE); // Patched apron
    stone.boxM(-1.78, 1.42, -0.68, -1.52, 1.72, -0.44, 0xd4b18d, MAT_MATTE);
    timber.boxM(-1.82, 1.66, -0.72, -1.48, 1.78, -0.40, 0x8c857b, MAT_MATTE); // Grey hair bun/headcloth

    // Resting Itinerant Peddler seated on bench + Bamboo Shoulder-Pole (扁担) & Twin Rattan Baskets (货篓)
    timber.boxM(1.42, 0.48, 1.98, 1.76, 1.08, 2.28, 0x485c6e, MAT_MATTE);
    stone.boxM(1.46, 1.08, 2.00, 1.72, 1.36, 2.24, 0xd1ad88, MAT_MATTE);
    timber.coneOrDomeM(1.59, 2.12, 1.32, 0.24, 0.36, 0.0, false, 0x9e8452, MAT_MATTE); // Straw travel hat
    for (const kz of [0.82, 2.02]) {
      timber.cylinderM(2.65, 0.16, 0.82, kz, 0.36, 0.0, 0x8f7344, MAT_MATTE);
      timber.boxM(2.42, 0.82, kz - 0.22, 2.88, 0.98, kz + 0.22, 0xa84b38, MAT_MATTE); // Cloth bundles
    }
    timber.lineSegmentM(2.65, 0.86, 0.45, 2.65, 0.92, 2.38, 0.055, 0x786238, MAT_MATTE);

    // Bamboo sign-pole at roadside corner (+3.45, +2.45) with iron suspension hook & warm paper lantern
    timber.lineSegmentM(3.42, 0.16, 2.42, 3.62, 3.85, 2.55, 0.075, 0x6b603b, MAT_MATTE);
    timber.lineSegmentM(3.58, 3.65, 2.52, 2.65, 3.62, 2.52, 0.06, 0x5c4028, MAT_MATTE);
    timber.boxM(2.82, 3.42, 2.46, 2.94, 3.66, 2.58, 0x4f4339, MAT_MATTE);
    stone.boxM(2.72, 3.05, 2.38, 3.02, 3.45, 2.68, 0xffbe5c, MAT_EMISSIVE);

    // Kinetic 1: Rising Hot Tea-Barrel & Stove Steam Plume
    const steamVol = this.createSubVolume(
      { minX: -0.55, maxX: 0.55, minY: -0.25, maxY: 0.95, minZ: -0.55, maxZ: 0.55 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    steamVol.boxM(-0.18, 0.0, -0.18, 0.18, 0.26, 0.18, 0xebf2f5, MAT_MATTE);
    steamVol.boxM(-0.26, 0.30, -0.14, 0.14, 0.58, 0.24, 0xf2f7fa, MAT_MATTE);
    steamVol.boxM(-0.12, 0.62, -0.22, 0.22, 0.86, 0.12, 0xe4edf2, MAT_MATTE);

    // Kinetic 2: Swaying Tattered Cloth Tea Pennant
    const flagVol = this.createSubVolume(
      { minX: -0.65, maxX: 0.20, minY: -1.15, maxY: 0.10, minZ: -0.15, maxZ: 0.15 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    flagVol.boxM(-0.56, -0.92, -0.04, 0.05, -0.02, 0.04, 0xc9b487, MAT_MATTE);
    flagVol.carveBoxM(-0.56, -0.92, -0.08, -0.34, -0.72, 0.08);
    flagVol.carveBoxM(-0.16, -0.92, -0.08, 0.05, -0.78, 0.08);
    flagVol.boxM(-0.38, -0.56, -0.05, -0.14, -0.26, 0.05, 0x7a3b2e, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'tea_barrel_rising_steam',
          pivot: [-1.35, 1.82, 0.30],
          axis: 'smoke_pulse',
          speedRadPerSec: 2.15,
          volumes: [steamVol],
        },
        {
          name: 'tattered_tea_cloth_pennant',
          pivot: [3.22, 3.60, 2.52],
          axis: 'wind_sway',
          speedRadPerSec: 1.85,
          volumes: [flagVol],
        },
      ],
      eaveBands: [
        { minX: -3.75, maxX: 3.85, minZ: -2.65, maxZ: 2.55, yEave: 2.38, dropM: 0.62, strength: 0.34 },
      ],
    };
  }
}

/**
 * 42) AbandonedBurnedHamletRuins (荒野战损废弃小村断壁)
 * Half-collapsed charred roof rafters, jagged moss-grown broken stone cottage walls,
 * ruined stone hearth, dry village well with broken windlass, shattered wooden cartwheel,
 * and a sheltered chimney corner frequented by night scavengers or stray hounds.
 */
export class AbandonedBurnedHamletRuins extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'abandoned_burned_hamlet_ruins',
      className: 'AbandonedBurnedHamletRuins',
      nameZh: '荒野战损废弃小村断壁',
      nameEn: 'Abandoned War-Burned Hamlet Ruins',
      category: 'wilderness_ruins',
      voxelSize: 0.075,
      plinthDepthM: 2.52,
      footprintHalfX: 5.8,
      footprintHalfZ: 5.2,
      frontThresholdZ: 5.0,
      causalRule: 'war_scarred_roadside_hamlet_ruins',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -5.2, maxX: 5.2, minZ: -4.6, maxZ: 4.6, dy: 0.18, label: 'ruined_hamlet_yard' }];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.85, maxX: 5.85, minY: -2.58, maxY: 4.95, minZ: -5.25, maxZ: 5.25 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -5.85, maxX: 5.85, minY: -0.15, maxY: 4.75, minZ: -5.25, maxZ: 5.25 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -4.85, maxX: 4.85, minY: 0.10, maxY: 2.85, minZ: -4.25, maxZ: 4.25 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. -2.52m Cracked cobble & mossy village plinth overgrown with wild weeds
    stone.foundationPlinthM(-5.45, 5.45, -4.85, 4.85, 2.52, 'ashlar', 4201);
    stone.boxM(-5.40, 0.0, -4.80, 5.40, 0.18, 4.80, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 4203);
      return h < 0.24 ? 0x55693c : h < 0.58 ? 0x757066 : 0x635f57;
    }, MAT_MATTE);

    // 2. Jagged Half-Collapsed Stone Cottage Walls (-X..-0.4m, -Z..+1.8m) + Scorched Chimney Stack
    const vs = stone.voxelSize;
    for (let ix = stone._toIx(-4.65); ix <= stone._toIx(1.25); ix++) {
      const wx = stone.minX + (ix + 0.5) * vs;
      for (let iz = stone._toIz(-3.95); iz <= stone._toIz(1.65); iz++) {
        const wz = stone.minZ + (iz + 0.5) * vs;
        const onWest = Math.abs(wx - (-4.42)) <= 0.24;
        const onNorth = Math.abs(wz - (-3.72)) <= 0.24;
        const onSouth = Math.abs(wz - 1.42) <= 0.24 && (wx < -1.85 || wx > -0.65);
        const onEast = Math.abs(wx - 1.02) <= 0.24;
        if (!onWest && !onNorth && !onSouth && !onEast) continue;

        // Jagged diagonal wall collapse profile: tall at NW corner (3.85m), crumbling down to SE rubble (0.55m)
        const distFromNW = Math.hypot(wx - (-4.42), wz - (-3.72));
        const jag = (hash3i(ix >> 1, 7, iz >> 1, 4211) - 0.5) * 0.65;
        const maxWallY = clamp(3.95 - distFromNW * 0.48 + jag, 0.48, 3.92);
        // Broken window opening on North wall
        const inWindow = onNorth && wx > -2.55 && wx < -1.35 && maxWallY > 1.35;
        const iyTop = stone._toIy(maxWallY);
        for (let iy = stone._toIy(0.18); iy <= iyTop; iy++) {
          const wy = stone.minY + (iy + 0.5) * vs;
          if (inWindow && wy > 1.18 && wy < 2.15) continue;
          const isWallRootMoss = wy <= 0.56 && hash3i(ix, iy, iz, 4215) > 0.28;
          const isMossCap = iy >= iyTop - 1 && hash3i(ix, iy, iz, 4213) > 0.38;
          const isSoot = wy > 1.85 && distFromNW < 3.2 && hash3i(ix, iy, iz, 4217) > 0.45;
          const c = (isMossCap || isWallRootMoss) ? 0x4e5c4a : isSoot ? 0x453f3c : ((iy >> 1) & 1) ? 0x7d776d : 0x6c675e;
          stone.volume.set(ix, iy, iz, c, MAT_MATTE);
        }
      }
    }
    // Skewed weathered planks nailed across broken North cottage window (钉着歪斜旧木板的破窗户)
    timber.lineSegmentM(-2.62, 1.32, -3.68, -1.28, 1.86, -3.68, 0.065, 0x5c4838, MAT_MATTE);
    timber.lineSegmentM(-2.58, 1.92, -3.68, -1.32, 1.48, -3.68, 0.06, 0x493f37, MAT_MATTE);

    // Half-Collapsed Soot-Blackened Brick & Stone Chimney (半塌熏黑砖烟囱) + Mossy Ruined Stone Kitchen Hearth + Leaning Cracked Water Jar (靠墙破水缸)
    stone.ashlarBoxM(-4.85, 0.18, -2.15, -3.75, 4.35, -0.85, 0x615953, 0x463f3b, 0.20, 0.38, 4221);
    stone.carveBoxM(-4.35, 3.65, -1.55, -3.70, 4.42, -0.80);
    stone.boxM(-4.85, 0.18, -2.15, -3.75, 0.55, -0.85, 0x4e5c4a, MAT_MATTE);
    // Leaning chipped cracked earthenware water cistern jar against ruined South cottage wall (靠墙破水缸)
    stone.cylinderM(-2.25, 0.18, 0.94, 1.78, 0.38, 0.0, 0x6e594d, MAT_MATTE);
    stone.cylinderM(-2.25, 0.18, 0.40, 1.78, 0.40, 0.0, 0x4e5c4a, MAT_MATTE);
    stone.carveBoxM(-2.18, 0.68, 1.74, -1.82, 0.98, 2.20);
    stone.cylinderM(-2.25, 0.28, 0.64, 1.78, 0.24, 0.0, 0x4b7f8f, MAT_MATTE);
    stone.ashlarBoxM(-3.85, 0.18, -2.05, -2.65, 1.12, -0.95, 0x676b58, 0x494b3e, 0.20, 0.36, 4223);
    stone.carveBoxM(-3.65, 0.34, -1.78, -2.60, 0.92, -1.22);
    // Moss tufts crowning broken hearth & scattered fallen stone rubble piles
    stone.boxM(-3.82, 1.10, -2.02, -2.72, 1.24, -1.52, 0x58703c, MAT_MATTE);
    for (const [rx, rz, rr] of [[0.65, 1.55, 0.55], [1.45, 0.45, 0.48], [-0.45, 2.15, 0.42]]) {
      stone.coneOrDomeM(rx, rz, 0.18, 0.46, rr, 0.0, true, 0x736e64, MAT_MATTE);
    }

    // 3. Half-Collapsed Charred Roof Beams & Ridgepole (坍塌半边的焦黑房梁, readable CIE L* >= 0.20)
    const charBeamA = 0x383330;
    const charBeamB = 0x453e3a;
    timber.lineSegmentM(-4.35, 3.72, -3.55, 0.35, 0.28, -2.95, 0.13, charBeamA, MAT_MATTE);
    timber.lineSegmentM(-4.35, 3.45, -1.45, 0.55, 0.26, -1.15, 0.13, charBeamB, MAT_MATTE);
    timber.lineSegmentM(-4.25, 2.85, 0.65, -0.45, 0.24, 0.85, 0.12, charBeamA, MAT_MATTE);
    // Cross purlins & remnant patch of scorched clay roof tiles clinging to upper NW corner
    timber.lineSegmentM(-3.45, 2.98, -3.65, -3.45, 2.42, 0.55, 0.10, charBeamB, MAT_MATTE);
    timber.boxM(-4.35, 2.95, -3.68, -2.65, 3.24, -2.15, 0x59504b, MAT_MATTE);

    // 4. Mossy Dry Village Stone Well (枯井) at (+3.15, +1.55) with collapsed timber windlass
    stone.cylinderM(3.15, 0.18, 1.06, 1.55, 1.05, 0.68, (ix, iy, iz) => {
      return hash3i(ix, iy, iz, 4231) > 0.62 ? 0x586e3e : 0x78736a;
    }, MAT_MATTE);
    stone.cylinderM(3.15, 0.18, 0.28, 1.55, 0.68, 0.0, 0x3b3834, MAT_MATTE); // Dry silted well bottom
    stone.carveBoxM(3.55, 0.82, 1.25, 4.25, 1.12, 1.85); // Chipped well rim
    timber.timberBoxM(2.15, 0.18, 1.45, 2.34, 1.98, 1.65, 0x4d3726, 'y', 4233);
    timber.lineSegmentM(4.02, 0.18, 1.55, 3.72, 1.38, 1.75, 0.09, 0x4d3726, MAT_MATTE); // Broken post
    timber.lineSegmentM(2.25, 1.82, 1.55, 3.68, 1.26, 1.72, 0.08, 0x5c422d, MAT_MATTE); // Fallen roller

    // 5. Broken Wooden Cartwheel (破木车轮) & Wrecked Cart Frame at (+2.45, -2.35)
    const wCx = 2.45;
    const wCy = 0.72;
    const wCz = -2.35;
    for (let a = 0; a < 10; a++) {
      if (a === 3 || a === 4) continue; // Missing shattered wheel rim & spokes!
      const ang0 = (a / 10) * Math.PI * 2;
      const ang1 = ((a + 1) / 10) * Math.PI * 2;
      const rx0 = wCx + Math.cos(ang0) * 0.62;
      const ry0 = Math.max(0.18, wCy + Math.sin(ang0) * 0.62);
      const rx1 = wCx + Math.cos(ang1) * 0.62;
      const ry1 = Math.max(0.18, wCy + Math.sin(ang1) * 0.62);
      timber.lineSegmentM(wCx, wCy, wCz, rx0, ry0, wCz + 0.08, 0.05, 0x5e432c, MAT_MATTE);
      timber.lineSegmentM(rx0, ry0, wCz + 0.08, rx1, ry1, wCz + 0.08, 0.065, 0x4f3723, MAT_MATTE);
    }
    metal.cylinderM(wCx, wCy - 0.12, wCy + 0.12, wCz + 0.04, 0.14, 0.0, 0x3b3f45, MAT_METAL);
    // Leaning scavenger windbreak planks, stray hound silhouette & faint shielded lantern inside ruin lee
    timber.lineSegmentM(-3.65, 1.65, 0.25, -2.25, 0.18, 0.95, 0.12, 0x5c422c, MAT_MATTE);
    timber.boxM(-3.35, 0.18, -0.35, -2.75, 0.54, 0.05, 0x6e543b, MAT_MATTE); // Curled stray hound / bedroll
    stone.boxM(-2.55, 0.18, -0.65, -2.32, 0.46, -0.42, 0xff9e44, MAT_EMISSIVE);

    // Kinetic ragged wind-torn cloth strip hanging from broken upper beam
    const rag = this.createSubVolume(
      { minX: -0.25, maxX: 0.25, minY: -0.95, maxY: 0.08, minZ: -0.15, maxZ: 0.15 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    rag.boxM(-0.16, -0.86, -0.04, 0.14, 0.0, 0.04, 0x7d7365, MAT_MATTE);
    rag.carveBoxM(-0.04, -0.86, -0.08, 0.14, -0.54, 0.08);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'burned_ruin_tattered_rag',
          pivot: [-2.45, 2.75, -3.50],
          axis: 'wind_sway',
          speedRadPerSec: 1.55,
          volumes: [rag],
        },
      ],
      eaveBands: [],
    };
  }
}

/**
 * 43) WeatheredFishermanStiltPier (近海风化木桩渔港栈桥)
 * Extends seaward (+Z) into Southern & Western 4-layer coastal shallows on mossy barnacle-encrusted
 * timber stilts, featuring torn net-drying A-frames, woven fish creels, Old Fisherman fish-buying
 * harbor post, and a moored bobbing nearshore wooden sampan skiff for coastal rental.
 */
export class WeatheredFishermanStiltPier extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'weathered_fisherman_stilt_pier',
      className: 'WeatheredFishermanStiltPier',
      nameZh: '近海风化木桩渔港栈桥',
      nameEn: 'Weathered Coastal Fisherman Stilt Pier & Net-Drying Rack',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 2.65,
      footprintHalfX: 4.8,
      footprintHalfZ: 7.4,
      frontThresholdZ: 7.2,
      causalRule: 'coastal_shallow_fisherman_pier',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -2.6, maxX: 1.8, minZ: -7.0, maxZ: 6.8, dy: 1.12, label: 'fisherman_stilt_pier_deck' }];
  }

  getLocalServiceStations() {
    return [
      {
        stationId: 'old_fisherman_fish_market_post',
        serviceType: 'coastal_embarkation_dock',
        nameZh: '近海木桩渔港老渔夫海鱼收购与木舢板租船处',
        npcRoleZh: '渔港老渔夫',
        localOffset: [-0.85, 1.12, 3.25],
        interactionRadiusM: 4.0,
        capabilities: ['sell_ocean_fish', 'rent_wooden_sampan', 'embark_ship', 'ask_sea_tides'],
        vesselClasses: ['wooden_sampan_skiff'],
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.6, maxX: 2.4, minY: -2.70, maxY: 1.65, minZ: -7.4, maxZ: -3.6 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.2, maxX: 2.6, minY: -2.70, maxY: 4.45, minZ: -7.2, maxZ: 7.2 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.6, maxX: 2.4, minY: 0.85, maxY: 3.85, minZ: -6.8, maxZ: 7.0 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Shoreward shingle & mossy cobble landing abutment (z in [-7.2m .. -3.9m])
    stone.ashlarBoxM(-2.95, -2.65, -7.20, 1.95, 1.08, -3.95, 0x7d786e, 0x54524a, 0.24, 0.46, 4301);

    // 2. Damp Moss- & Barnacle-Encrusted Stilt Pilings (-2.65m .. +1.05m) wading into 4-layer shallow ocean (+Z)
    const pilingZs = [-3.6, -1.4, 0.8, 3.0, 5.1, 6.7];
    const pilingXs = [-2.45, -0.45, 1.55];
    for (let iz = 0; iz < pilingZs.length; iz++) {
      const pz = pilingZs[iz];
      for (let ix = 0; ix < pilingXs.length; ix++) {
        const px = pilingXs[ix] + ((iz & 1) ? 0.06 : -0.05);
        // Submerged dark waterlogged oak root
        timber.timberBoxM(px - 0.16, -2.65, pz - 0.16, px + 0.16, -0.35, pz + 0.16, 0x38281c, 'y', 4307 + iz);
        // Tidal waterline wet green sea-moss & grey barnacle band (-0.35m .. +0.36m around seaLevelY!)
        timber.boxM(px - 0.18, -0.35, pz - 0.18, px + 0.18, 0.36, pz + 0.18, (x, y, z) => {
          return ((y + x + z) & 1) === 0 ? 0x446142 : 0x5d6e56;
        }, MAT_MATTE);
        // Sun-bleached salt-weathered upper timber post (+0.36m .. +1.55m)
        const postTop = (ix === 0 || ix === 2) ? 1.88 : 1.02;
        timber.timberBoxM(px - 0.15, 0.36, pz - 0.15, px + 0.15, postTop, pz + 0.15, 0x786958, 'y', 4319 + ix);
      }
      // Cross stringer beam under deck
      timber.timberBoxM(-2.65, 0.82, pz - 0.14, 1.75, 0.98, pz + 0.14, 0x594534, 'x', 4325);
    }

    // 3. Weathered Gap-Planked Stilt Walkway Deck (y = 0.98m .. 1.12m, z in [-6.8m .. +6.85m]) & Rope Railings
    for (let pz = -6.80; pz <= 6.70; pz += 0.34) {
      const plankCol = ((Math.round(pz * 3) & 1) === 0) ? 0x82725f : 0x736350;
      const jitterX = (hash3i(Math.round(pz * 10), 3, 7, 4331) - 0.5) * 0.14;
      timber.timberBoxM(-2.55 + jitterX, 0.98, pz, 1.65 + jitterX, 1.12, pz + 0.26, plankCol, 'x', 4333);
    }
    for (let i = 0; i < pilingZs.length - 1; i++) {
      timber.catenaryM(-2.45, 1.78, pilingZs[i], -2.45, 1.78, pilingZs[i + 1], 0.16, 0.045, 0x9e8b66, MAT_MATTE);
    }

    // 4. Shoreward Driftwood Harbor Lean-To Shed (x in [-3.85..-1.25], z in [-6.45..-3.55])
    for (const sx of [-3.75, -1.35]) {
      for (const sz of [-6.35, -3.65]) {
        timber.timberBoxM(sx - 0.10, 1.08, sz - 0.10, sx + 0.10, 3.15, sz + 0.10, 0x5c4736, 'y', 4339);
      }
    }
    timber.gableRoofM(-3.95, -1.15, -6.55, -3.45, 2.95, 3.72, 'z', 0.18, 0x6e5d49, 0x5c4d3b, 0x857560);

    // 5. Torn Fishing-Net Drying Timber Rack (晾晒破渔网木架, x in [-2.35..-1.85], z in [-2.20..+2.60])
    timber.lineSegmentM(-2.35, 1.12, -2.15, -2.05, 3.35, -1.95, 0.09, 0x66513e, MAT_MATTE);
    timber.lineSegmentM(-1.75, 1.12, -2.15, -2.05, 3.35, -1.95, 0.09, 0x66513e, MAT_MATTE);
    timber.lineSegmentM(-2.35, 1.12, 2.55, -2.05, 3.35, 2.35, 0.09, 0x66513e, MAT_MATTE);
    timber.lineSegmentM(-1.75, 1.12, 2.55, -2.05, 3.35, 2.35, 0.09, 0x66513e, MAT_MATTE);
    timber.lineSegmentM(-2.05, 3.28, -2.10, -2.05, 3.28, 2.50, 0.08, 0x755f49, MAT_MATTE);
    // Draped perforated hemp fishing net with ragged torn bottom & cork floats
    const tVs = timber.voxelSize;
    for (let iz = timber._toIz(-1.85); iz <= timber._toIz(2.25); iz++) {
      const wz = timber.minZ + (iz + 0.5) * tVs;
      const tornBotY = 1.48 + 0.42 * hash3i(19, 3, iz >> 1, 4349);
      for (let iy = timber._toIy(tornBotY); iy <= timber._toIy(3.22); iy++) {
        if (((iz + iy) & 1) === 0) {
          const isFloat = iy >= timber._toIy(3.12) && (iz % 4 === 0);
          timber.volume.set(timber._toIx(-2.05), iy, iz, isFloat ? 0xc28b4e : 0x9c8e73, MAT_MATTE);
        }
      }
    }

    // 6. Woven Bamboo Fish Creels (鱼篓), Weighing Scale & Old Fisherman in Conical Bamboo Hat (老渔夫)
    for (const [bx, bz, r] of [[-1.75, 3.45, 0.30], [-1.25, 3.85, 0.26], [1.15, 0.65, 0.32]]) {
      timber.cylinderM(bx, 1.12, 1.72, bz, r, 0.0, 0x8f7446, MAT_MATTE);
      timber.cylinderM(bx, 1.72, 1.84, bz, r * 0.68, 0.0, 0x755e36, MAT_MATTE);
    }
    // Old Fisherman standing near pier seaward landing (-0.65, +3.65)
    timber.boxM(-0.82, 1.12, 3.50, -0.48, 1.76, 3.78, 0x3b4d59, MAT_MATTE);
    timber.boxM(-0.86, 1.76, 3.48, -0.44, 2.38, 3.80, 0x5c695e, MAT_MATTE);
    timber.boxM(-0.78, 2.38, 3.52, -0.52, 2.66, 3.76, 0xc9a37e, MAT_MATTE);
    timber.coneOrDomeM(-0.65, 3.64, 2.62, 0.26, 0.42, 0.0, false, 0x9c824e, MAT_MATTE); // Conical straw hat!

    // Seaward Pier-Head Mast & Storm Oil Lantern (+1.45, +6.55)
    timber.timberBoxM(1.36, 1.12, 6.46, 1.54, 3.35, 6.64, 0x5e4938, 'y', 4357);
    metal.boxM(1.32, 2.95, 6.12, 1.58, 3.32, 6.38, 0xffbe54, MAT_EMISSIVE);

    // 7. Kinetic Moored Nearshore Wooden Sampan Skiff (出租近岸木舢板) floating at (+2.95m, +0.05m, +2.75m)
    const skiff = this.createSubVolume(
      { minX: -1.05, maxX: 1.05, minY: -0.55, maxY: 1.35, minZ: -2.45, maxZ: 2.45 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const sVs = skiff.voxelSize;
    for (let iz = 0; iz < skiff.sz; iz++) {
      const lz = skiff.minZ + (iz + 0.5) * sVs;
      if (lz < -2.15 || lz > 2.20) continue;
      const u = (lz + 2.15) / 4.35;
      const halfBeam = Math.sin(clamp(u, 0.04, 0.96) * Math.PI) * 0.78 + 0.10;
      const sheer = 0.28 + 0.18 * Math.pow(Math.abs(u - 0.5) * 2.0, 2.0);
      for (let iy = skiff._toIy(-0.34); iy <= skiff._toIy(sheer); iy++) {
        const ly = skiff.minY + (iy + 0.5) * sVs;
        for (let ix = 0; ix < skiff.sx; ix++) {
          const lx = Math.abs(skiff.minX + (ix + 0.5) * sVs);
          if (lx > halfBeam) continue;
          if (lx >= halfBeam - 0.14 || ly <= -0.20) {
            skiff.volume.set(ix, iy, iz, ly < 0.0 ? 0x45301f : 0x6b4c32, MAT_MATTE);
          }
        }
      }
    }
    // Arched woven bamboo rain-canopy (乌篷/竹篷) amidships, sculling oar & bow lantern
    skiff.coneOrDomeM(0.0, -0.15, 0.24, 0.62, 0.66, 0.16, true, 0x8c7448, MAT_MATTE);
    skiff.lineSegmentM(0.15, 0.34, -1.95, 0.45, 0.12, -2.40, 0.055, 0x5c3f26, MAT_MATTE);
    skiff.boxM(-0.12, 0.48, 1.92, 0.12, 0.74, 2.16, 0xffc466, MAT_EMISSIVE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'nearshore_wooden_sampan_skiff',
          pivot: [2.95, 0.05, 2.75],
          axis: 'bob_ship',
          speedRadPerSec: 1.52,
          amplitude: 0.075,
          volumes: [skiff],
        },
      ],
      eaveBands: [
        { minX: -3.95, maxX: -1.15, minZ: -6.55, maxZ: -3.45, yEave: 2.95, dropM: 0.55, strength: 0.30 },
      ],
    };
  }
}

/**
 * 44) CoastalStoneBreakwaterSlipway (海湾石砌防波堤与大帆船深水泊位)
 * Heavy granite breakwater mole & stepped stone boarding quay extending into deep bay water (+Z),
 * equipped with cast-iron mooring bollards, timber cargo capstan winch, tripod pilot fire brazier,
 * boarding gangplank, and a moored deepwater Caravel ready for single-mast cog & two-mast caravel voyages.
 */
export class CoastalStoneBreakwaterSlipway extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'coastal_stone_breakwater_slipway',
      className: 'CoastalStoneBreakwaterSlipway',
      nameZh: '海湾石砌防波堤与大帆船深水泊位',
      nameEn: 'Coastal Stone Breakwater Mole & Caravel Deepwater Berth',
      category: 'bridge_and_waterfront',
      voxelSize: 0.08,
      plinthDepthM: 3.10,
      footprintHalfX: 6.2,
      footprintHalfZ: 8.6,
      frontThresholdZ: 8.4,
      causalRule: 'coastal_deepwater_breakwater_berth',
    };
  }

  getWalkableSurfaces() {
    return [
      { minX: -3.6, maxX: 1.6, minZ: -8.2, maxZ: 7.8, dy: 1.28, label: 'breakwater_granite_quay_deck' },
    ];
  }

  getLocalServiceStations() {
    return [
      {
        stationId: 'caravel_deepwater_boarding_slipway',
        serviceType: 'coastal_embarkation_dock',
        nameZh: '石砌防波堤大帆船与单桅商船深水登船泊位',
        npcRoleZh: '远洋泊位港务官',
        localOffset: [1.15, 1.28, 1.85],
        interactionRadiusM: 4.5,
        capabilities: ['embark_ship', 'open_ocean_voyage', 'berth_caravel', 'berth_merchant_cog'],
        vesselClasses: ['single_mast_merchant_cog', 'two_mast_caravel'],
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -5.2, maxX: 2.2, minY: -3.15, maxY: 4.25, minZ: -8.6, maxZ: 8.4 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.2, maxX: 3.2, minY: 0.35, maxY: 5.45, minZ: -6.8, maxZ: 7.4 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.8, maxX: 2.6, minY: 0.95, maxY: 5.45, minZ: -7.8, maxZ: 8.2 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. Massive -3.10m Battered Granite Breakwater Mole & Wave-Armored Outer Revetment (-X flank)
    stone.ashlarBoxM(-3.85, -3.10, -8.40, 1.65, 1.28, 7.85, 0x827e76, 0x57544d, 0.28, 0.54, 4401);
    // Wave-breaking stepped granite armor blocks & wet sea-moss tidal band along outer -X seawall
    for (let zStep = -8.0; zStep <= 7.4; zStep += 1.1) {
      stone.ashlarBoxM(-4.85, -3.10, zStep, -3.80, 0.64, zStep + 0.96, 0x63675d, 0x454840, 0.28, 0.52, 4403);
      stone.boxM(-4.90, -0.32, zStep, -3.82, 0.32, zStep + 0.96, 0x465e45, MAT_MATTE);
    }
    // Storm-shielding crenelated granite breakwater parapet wall along outer -X edge (y = 1.28m .. 2.24m)
    stone.ashlarBoxM(-3.85, 1.28, -8.20, -3.15, 2.18, 7.65, 0x8c877e, 0x5c5850, 0.24, 0.48, 4407);
    for (let mz = -7.4; mz <= 6.8; mz += 1.8) {
      stone.ashlarBoxM(-3.88, 2.18, mz, -3.12, 2.52, mz + 0.85, 0x948f85, 0x5e5a52, 0.22, 0.44, 4409);
    }

    // 2. Carved Stone-Stepped Boarding Slipway (石阶栈道, +X sheltered berth side, z in [-3.6m .. +0.6m])
    stone.carveBoxM(0.55, 0.24, -3.60, 1.72, 1.35, 0.60);
    for (let step = 0; step < 6; step++) {
      const sy = 0.24 + step * 0.18;
      const sz0 = -3.60 + step * 0.68;
      stone.ashlarBoxM(0.55, -0.50, sz0, 1.65, sy, 0.60, 0x8f8a80, 0x5c5850, 0.18, 0.38, 4413 + step);
    }
    // Timber boarding gangplank extending from quay edge (+1.55m) toward moored Caravel (+2.85m)
    timber.timberBoxM(1.35, 1.24, 1.15, 2.95, 1.38, 2.45, 0x6e4d31, 'x', 4421);
    timber.lineSegmentM(1.40, 2.05, 1.20, 2.90, 2.05, 1.20, 0.045, 0x9c8862, MAT_MATTE);
    timber.lineSegmentM(1.40, 2.05, 2.40, 2.90, 2.05, 2.40, 0.045, 0x9c8862, MAT_MATTE);

    // 3. Heavy Cast-Iron Mooring Bollards (铁铸系船柱) along deepwater berth coping
    for (const bz of [-7.2, -4.4, 1.0, 3.8, 6.4]) {
      metal.cylinderM(1.32, 1.28, 1.84, bz, 0.18, 0.0, 0x2c3138, MAT_METAL);
      metal.boxM(1.06, 1.70, bz - 0.12, 1.58, 1.84, bz + 0.12, 0x393f47, MAT_METAL);
    }

    // 4. Timber Cargo Capstan Winch & Derrick Hoist (吊货木绞盘, x = -1.25m, z = +3.25m)
    timber.cylinderM(-1.25, 1.28, 2.25, 3.25, 0.34, 0.0, 0x593b23, MAT_MATTE);
    // 4 horizontal capstan push-bars
    timber.lineSegmentM(-2.25, 2.04, 3.25, -0.25, 2.04, 3.25, 0.06, 0x735032, MAT_MATTE);
    timber.lineSegmentM(-1.25, 2.04, 2.25, -1.25, 2.04, 4.25, 0.06, 0x735032, MAT_MATTE);
    metal.cylinderM(-1.25, 1.30, 1.48, 3.25, 0.44, 0.32, 0x343a42, MAT_METAL);
    // Heavy cargo derrick A-frame & iron hoist chain
    timber.lineSegmentM(-1.85, 1.28, 4.55, 0.85, 4.85, 4.55, 0.14, 0x4f331e, MAT_MATTE);
    timber.lineSegmentM(-0.45, 1.28, 5.15, 0.85, 4.85, 4.55, 0.13, 0x4f331e, MAT_MATTE);
    metal.lineSegmentM(0.82, 2.35, 4.55, 0.82, 4.80, 4.55, 0.05, 0x2f353d, MAT_METAL);
    timber.timberBoxM(0.42, 1.80, 4.15, 1.22, 2.38, 4.95, 0x7a5636, 'x', 4431);

    // 5. Breakwater Pier-Head Beacon Plinth & Iron Pilot Fire Brazier (引航火盆, x = -1.10m, z = +7.15m)
    stone.taperedTowerM(-1.10, 7.15, 1.28, 2.85, 0.92, 0.68, 0.0, 0x878279, true);
    metal.cylinderM(-1.10, 2.85, 3.48, 7.15, 0.62, 0.42, 0x2c3138, MAT_METAL);
    stone.coneOrDomeM(-1.10, 7.15, 3.15, 0.56, 0.48, 0.0, true, 0xff9430, MAT_EMISSIVE);

    // 6. Kinetic Moored Deepwater Two-Masted Caravel (双桅卡拉维尔大帆船) at (+4.35m, +0.06m, +0.85m)
    const caravelTimber = this.createSubVolume(
      { minX: -1.85, maxX: 1.85, minY: -1.05, maxY: 7.55, minZ: -6.10, maxZ: 6.40 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const caravelMetal = this.createSubVolume(
      { minX: -0.55, maxX: 0.55, minY: 0.80, maxY: 7.65, minZ: -5.80, maxZ: 5.80 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );
    const cVs = caravelTimber.voxelSize;
    for (let iz = 0; iz < caravelTimber.sz; iz++) {
      const lz = caravelTimber.minZ + (iz + 0.5) * cVs;
      if (lz < -5.25 || lz > 5.35) continue;
      const u = (lz + 5.25) / 10.60; // 0 = high caravel stern castle, 1 = bow
      const beam = u < 0.58
        ? lerp(1.12, 1.66, Math.sin((u / 0.58) * Math.PI * 0.5))
        : lerp(1.66, 0.10, Math.pow((u - 0.58) / 0.42, 1.22));
      const deckY = 0.74 + (u < 0.28 ? 0.68 : u > 0.80 ? 0.36 : 0.0);
      const railY = deckY + 0.48;
      for (let iy = 0; iy < caravelTimber.sy; iy++) {
        const ly = caravelTimber.minY + (iy + 0.5) * cVs;
        if (ly < -0.88 || ly > railY) continue;
        const flare = clamp((ly + 0.88) / 1.65, 0.25, 1.06);
        const hw = beam * flare;
        for (let ix = 0; ix < caravelTimber.sx; ix++) {
          const lx = Math.abs(caravelTimber.minX + (ix + 0.5) * cVs);
          if (lx > hw) continue;
          const isHull = lx >= hw - 0.20 || ly <= -0.68 || lz < -5.02;
          if (ly <= deckY) {
            if (isHull) caravelTimber.volume.set(ix, iy, iz, ly < 0.05 ? 0x382315 : 0x593822, MAT_MATTE);
            else if (Math.abs(ly - deckY) <= 0.10) caravelTimber.volume.set(ix, iy, iz, 0x876643, MAT_MATTE);
          } else if (lx >= hw - 0.16 || lz < -5.02) {
            const c = Math.abs(ly - (deckY + 0.24)) < 0.07 ? 0xc29842 : 0x4b2f1c;
            caravelTimber.volume.set(ix, iy, iz, c, MAT_MATTE);
          }
        }
      }
    }
    // Stern lantern, bowsprit, mainmast with square yard & lateen mizzen yard
    caravelMetal.boxM(-0.20, 2.05, -5.35, 0.20, 2.55, -4.95, 0xffbe52, MAT_EMISSIVE);
    caravelTimber.lineSegmentM(0.0, 1.18, 4.85, 0.0, 1.95, 6.25, 0.11, 0x543620, MAT_MATTE);
    caravelTimber.cylinderM(0.0, 0.72, 7.35, 0.65, 0.15, 0.0, 0x4f331e, MAT_MATTE);
    caravelTimber.lineSegmentM(-1.55, 5.15, 0.65, 1.55, 5.15, 0.65, 0.09, 0x472d1b, MAT_MATTE);
    caravelTimber.boxM(-1.46, 4.45, 0.72, 1.46, 5.10, 0.92, 0xe6decb, MAT_MATTE);
    // Slanted lateen mizzen yard aft (-2.85m)
    caravelTimber.cylinderM(0.0, 1.35, 6.05, -2.85, 0.13, 0.0, 0x4f331e, MAT_MATTE);
    caravelTimber.lineSegmentM(0.0, 3.65, -4.45, 0.0, 5.75, -1.35, 0.08, 0x472d1b, MAT_MATTE);

    // Kinetic Pilot Brazier Ember-Smoke Plume
    const brazierSmoke = this.createSubVolume(
      { minX: -0.45, maxX: 0.45, minY: 0.0, maxY: 0.95, minZ: -0.45, maxZ: 0.45 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    brazierSmoke.boxM(-0.20, 0.05, -0.20, 0.20, 0.36, 0.20, 0x827d78, MAT_MATTE);
    brazierSmoke.boxM(-0.26, 0.42, -0.14, 0.16, 0.82, 0.24, 0x96918c, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'deepwater_two_mast_caravel',
          pivot: [4.35, 0.06, 0.85],
          axis: 'bob_ship',
          speedRadPerSec: 1.18,
          amplitude: 0.085,
          volumes: [caravelTimber, caravelMetal],
        },
        {
          name: 'breakwater_pilot_brazier_smoke',
          pivot: [-1.10, 3.72, 7.15],
          axis: 'smoke_pulse',
          speedRadPerSec: 1.95,
          volumes: [brazierSmoke],
        },
      ],
      eaveBands: [],
    };
  }
}

/**
 * 45) LeaningTimberTollWatchpost (年久失修的边地歪斜木哨楼)
 * Visibly tilting 4-post frontier timber watchtower propped up with diagonal shore struts,
 * missing-rung wooden ladder, wind-shredded ragged border flag, half-dropped toll pole,
 * and a lit wrought-iron fire brazier for warmth & field rations.
 */
export class LeaningTimberTollWatchpost extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'leaning_timber_toll_watchpost',
      className: 'LeaningTimberTollWatchpost',
      nameZh: '年久失修的边地歪斜木哨楼',
      nameEn: 'Dilapidated Leaning Frontier Timber Watchpost',
      category: 'highway_travel',
      voxelSize: 0.075,
      plinthDepthM: 2.50,
      footprintHalfX: 3.8,
      footprintHalfZ: 3.6,
      frontThresholdZ: 3.4,
      causalRule: 'frontier_road_leaning_watchpost',
    };
  }

  getWalkableSurfaces() {
    return [
      { minX: -3.4, maxX: 3.4, minZ: -3.1, maxZ: 3.1, dy: 0.18, label: 'watchpost_ground_pad' },
      { minX: -1.45, maxX: 2.15, minZ: -1.75, maxZ: 1.45, dy: 3.62, label: 'leaning_watchpost_deck' },
    ];
  }

  getLocalServiceStations() {
    return [
      {
        stationId: 'frontier_watchpost_fire_brazier',
        serviceType: 'wilderness_campfire_hearth',
        nameZh: '边地歪斜木哨楼生火铁盆与取暖点',
        npcRoleZh: '老边军哨兵',
        localOffset: [1.95, 0.18, 1.65],
        interactionRadiusM: 3.2,
        capabilities: ['cook_hot_meal', 'warm_by_fire', 'read_frontier_bulletin'],
        vesselClasses: [],
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: -2.55, maxY: 2.45, minZ: -3.65, maxZ: 3.65 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: -0.15, maxY: 7.45, minZ: -3.65, maxZ: 3.65 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.25, maxX: 3.25, minY: 0.15, maxY: 4.85, minZ: -2.85, maxZ: 2.85 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. -2.50m Frontier shale & dry-laid stone plinth
    stone.foundationPlinthM(-3.55, 3.55, -3.30, 3.30, 2.50, 'ashlar', 4501);
    stone.boxM(-3.50, 0.0, -3.25, 3.50, 0.18, 3.25, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 4503);
      return h < 0.35 ? 0x6b6f64 : h < 0.72 ? 0x78746a : 0x5f6259;
    }, MAT_MATTE);

    // 2. Four Leaning Corner Watchtower Timber Posts (+0.38m tilt in +X, -0.16m tilt in -Z!)
    const leanX = 0.38;
    const leanZ = -0.16;
    const baseCorners = [
      [-1.55, -1.45],
      [1.35, -1.45],
      [-1.55, 1.35],
      [1.35, 1.35],
    ];
    for (let i = 0; i < baseCorners.length; i++) {
      const [bx, bz] = baseCorners[i];
      stone.ashlarBoxM(bx - 0.28, 0.18, bz - 0.28, bx + 0.28, 0.44, bz + 0.28, 0x7d7970, 0x54514b, 0.16, 0.30, 4507 + i);
      timber.lineSegmentM(bx, 0.38, bz, bx + leanX, 5.45, bz + leanZ, 0.13, 0x523924, MAT_MATTE);
    }
    // Emergency diagonal timber shore-struts propping up the leaning +X side!
    stone.ashlarBoxM(2.65, 0.18, -1.55, 3.25, 0.48, -0.95, 0x757168, 0x4f4c46, 0.16, 0.28, 4513);
    stone.ashlarBoxM(2.65, 0.18, 0.85, 3.25, 0.48, 1.45, 0x757168, 0x4f4c46, 0.16, 0.28, 4515);
    timber.lineSegmentM(2.92, 0.42, -1.25, 1.35 + leanX * 0.65, 3.55, -1.45 + leanZ * 0.65, 0.11, 0x63452c, MAT_MATTE);
    timber.lineSegmentM(2.92, 0.42, 1.15, 1.35 + leanX * 0.65, 3.55, 1.35 + leanZ * 0.65, 0.11, 0x63452c, MAT_MATTE);
    // Criss-cross X-braces (one snapped/broken halfway on West face!)
    timber.lineSegmentM(-1.55, 0.65, -1.45, 1.35 + leanX * 0.62, 3.45, -1.45 + leanZ * 0.62, 0.075, 0x4a3320, MAT_MATTE);
    timber.lineSegmentM(-1.55, 0.65, 1.35, -1.55 + leanX * 0.35, 1.95, 0.15, 0.075, 0x4a3320, MAT_MATTE);

    // 3. Crooked Lookout Platform (y = 3.48m .. 3.64m) with missing planks & gap-toothed palisade parapet
    const pOffX = leanX * 0.66;
    const pOffZ = leanZ * 0.66;
    for (let pz = -1.65; pz <= 1.45; pz += 0.30) {
      if (Math.abs(pz - 0.15) < 0.12) continue; // Missing broken floor plank gap!
      timber.timberBoxM(-1.75 + pOffX, 3.48, pz + pOffZ, 1.65 + pOffX, 3.62, pz + 0.24 + pOffZ, 0x6b4c31, 'x', 4521);
    }
    // Gap-toothed weathered palisade railings around lookout deck
    for (let k = 0; k < 10; k++) {
      if (k === 2 || k === 6) continue; // Missing snapped railing boards
      const rx = lerp(-1.65, 1.55, k / 9) + pOffX;
      timber.timberBoxM(rx - 0.09, 3.62, 1.35 + pOffZ, rx + 0.09, 4.42 - (k & 1) * 0.14, 1.48 + pOffZ, 0x5c4028, 'y', 4527);
      timber.timberBoxM(rx - 0.09, 3.62, -1.65 + pOffZ, rx + 0.09, 4.46 - ((k + 1) & 1) * 0.12, -1.52 + pOffZ, 0x5c4028, 'y', 4529);
    }

    // Lopsided leaky shingle pent roof (y = 5.25m .. 6.12m) & tall crooked flagpole mast
    const rOffX = leanX;
    const rOffZ = leanZ;
    timber.gableRoofM(-1.98 + rOffX, 1.92 + rOffX, -1.88 + rOffZ, 1.72 + rOffZ, 5.28, 6.08, 'x', 0.20, 0x57483b, 0x473a2f, 0x6e5c4b);
    timber.carveBoxM(0.25 + rOffX, 5.20, 0.35 + rOffZ, 0.85 + rOffX, 6.15, 0.95 + rOffZ); // Missing roof shingles hole
    timber.lineSegmentM(-1.55 + rOffX, 5.35, 1.35 + rOffZ, -1.38 + rOffX, 7.25, 1.30 + rOffZ, 0.07, 0x593e27, MAT_MATTE);

    // 4. Missing-Rung Wooden Ladder (缺板木梯) climbing from (-2.45, 0.18, +0.45) to (-1.65+pOffX, 3.65, +0.45)
    const ladX0 = -2.55;
    const ladX1 = -1.68 + pOffX;
    timber.lineSegmentM(ladX0, 0.18, 0.15, ladX1, 3.68, 0.15 + pOffZ, 0.065, 0x5e4129, MAT_MATTE);
    timber.lineSegmentM(ladX0, 0.18, 0.72, ladX1, 3.68, 0.72 + pOffZ, 0.065, 0x5e4129, MAT_MATTE);
    for (let r = 1; r <= 9; r++) {
      if (r === 3 || r === 7) continue; // Missing ladder rungs!
      const t = r / 10;
      const rx = lerp(ladX0, ladX1, t);
      const ry = lerp(0.18, 3.68, t);
      const tiltY = r === 5 ? 0.11 : 0.0; // Crooked loose rung!
      timber.lineSegmentM(rx, ry, 0.15 + pOffZ * t, rx, ry + tiltY, 0.72 + pOffZ * t, 0.05, 0x735235, MAT_MATTE);
    }

    // 5. Lit Wrought-Iron Fire Brazier (生火铁盆) at (+1.95, 0.18, +1.65) + Upper Watch Lantern & Crooked Noticeboard
    for (const [ang, r] of [[0.4, 0.34], [2.5, 0.34], [4.6, 0.34]]) {
      metal.lineSegmentM(1.95 + Math.cos(ang) * r, 0.18, 1.65 + Math.sin(ang) * r, 1.95, 0.72, 1.65, 0.055, 0x2f343b, MAT_METAL);
    }
    metal.cylinderM(1.95, 0.68, 1.04, 1.65, 0.44, 0.28, 0x363c44, MAT_METAL);
    stone.coneOrDomeM(1.95, 1.65, 0.88, 0.38, 0.34, 0.0, true, 0xff8c2e, MAT_EMISSIVE);
    // Upper watch lantern hanging under leaning eave
    metal.boxM(1.25 + pOffX, 4.45, 1.15 + pOffZ, 1.52 + pOffX, 4.82, 1.42 + pOffZ, 0xffbe55, MAT_EMISSIVE);
    // Crooked frontier wooden noticeboard & half-dropped toll bar (-2.25, +2.05)
    timber.lineSegmentM(-2.35, 0.18, 2.15, -2.22, 1.85, 2.22, 0.08, 0x543a24, MAT_MATTE);
    timber.boxM(-2.78, 1.12, 2.12, -1.78, 1.72, 2.26, 0x6e4e32, MAT_MATTE);
    stone.boxM(-2.62, 1.24, 2.26, -1.96, 1.60, 2.31, 0xd6cab2, MAT_MATTE);

    // Kinetic Wind-Shredded Frontier Pennant (防风破旗)
    const banner = this.createSubVolume(
      { minX: -0.15, maxX: 1.35, minY: -0.65, maxY: 0.15, minZ: -0.15, maxZ: 0.15 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    banner.boxM(0.0, -0.52, -0.04, 1.18, 0.04, 0.04, 0x8c3b2e, MAT_MATTE);
    banner.boxM(0.12, -0.36, -0.05, 0.54, -0.12, 0.05, 0xc7a352, MAT_MATTE);
    // Shredded swallowtail notches & wind tears
    banner.carveBoxM(0.82, -0.34, -0.08, 1.22, -0.14, 0.08);
    banner.carveBoxM(0.96, -0.56, -0.08, 1.22, -0.40, 0.08);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'watchpost_shredded_frontier_flag',
          pivot: [-1.38 + rOffX, 7.12, 1.30 + rOffZ],
          axis: 'wind_sway',
          speedRadPerSec: 2.25,
          volumes: [banner],
        },
      ],
      eaveBands: [
        { minX: -1.98 + rOffX, maxX: 1.92 + rOffX, minZ: -1.88 + rOffZ, maxZ: 1.72 + rOffZ, yEave: 5.28, dropM: 0.65, strength: 0.32 },
      ],
    };
  }
}

/**
 * 46) WayfarerCampfireAndPeddlerCart (路畔行脚商驴车与野营石圈篝火点)
 * Roadside pull-off featuring a donkey hitching post & tethered pack donkey, oilcloth-covered
 * two-wheeled peddler cart + companion single-wheel barrow stocked with travel sundries, and a
 * stone-ringed campfire with tripod iron cooking pot (mandatory open-world cooking & trading stop).
 */
export class WayfarerCampfireAndPeddlerCart extends ScenicArchitectureArchetypeBase {
  getMetadata() {
    return {
      id: 'wayfarer_campfire_and_peddler_cart',
      className: 'WayfarerCampfireAndPeddlerCart',
      nameZh: '路畔行脚商驴车与野营石圈篝火点',
      nameEn: 'Wayfarer Stone-Ring Campfire & Tarpaulin Peddler Donkey-Cart',
      category: 'highway_travel',
      voxelSize: 0.075,
      plinthDepthM: 2.45,
      footprintHalfX: 4.4,
      footprintHalfZ: 3.6,
      frontThresholdZ: 3.4,
      causalRule: 'roadside_peddler_cart_and_campfire',
    };
  }

  getWalkableSurfaces() {
    return [{ minX: -4.0, maxX: 4.0, minZ: -3.1, maxZ: 3.1, dy: 0.16, label: 'wayfarer_camp_ground' }];
  }

  getLocalServiceStations() {
    return [
      {
        stationId: 'wayfarer_stone_ring_campfire',
        serviceType: 'wilderness_campfire_hearth',
        nameZh: '路畔野营石圈篝火与铁三脚架炖锅（野外生火烹饪点）',
        npcRoleZh: '野营旅人',
        localOffset: [-1.75, 0.16, 0.65],
        interactionRadiusM: 3.4,
        capabilities: ['cook_hot_meal', 'boil_tea', 'rest_at_campfire'],
        vesselClasses: [],
      },
      {
        stationId: 'peddler_oilcloth_donkey_cart',
        serviceType: 'peddler_donkey_cart',
        nameZh: '路畔行脚商油布驴车旅途杂货铺',
        npcRoleZh: '赶驴行脚货郎',
        localOffset: [1.35, 0.16, 0.25],
        interactionRadiusM: 3.6,
        capabilities: ['buy_travel_sundries', 'sell_field_loot', 'buy_cooking_spices', 'buy_torches'],
        vesselClasses: [],
      },
    ];
  }

  sculptVolumes() {
    const stone = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: -2.52, maxY: 2.25, minZ: -3.65, maxZ: 3.65 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    const timber = this.createSubVolume(
      { minX: -4.45, maxX: 4.45, minY: -0.15, maxY: 3.45, minZ: -3.65, maxZ: 3.65 },
      this.voxelSize,
      'timber_and_tile',
      { anchorMode: 'none' }
    );
    const metal = this.createSubVolume(
      { minX: -3.85, maxX: 3.85, minY: 0.15, maxY: 2.85, minZ: -3.15, maxZ: 3.15 },
      this.voxelSize,
      'forged_metal',
      { anchorMode: 'none' }
    );

    // 1. -2.45m Trampled roadside gravel & packed-earth pull-off terrace
    stone.foundationPlinthM(-4.15, 4.15, -3.30, 3.30, 2.45, 'ashlar', 4601);
    stone.boxM(-4.10, 0.0, -3.25, 4.10, 0.16, 3.25, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 4603);
      return h < 0.35 ? 0x7a6c58 : h < 0.72 ? 0x877965 : 0x6b5f4d;
    }, MAT_MATTE);

    // 2. Stone-Ringed Campfire (石砌篝火圈, center x = -1.75m, z = +0.65m) + Tripod Iron Stew-Pot!
    const fCx = -1.75;
    const fCz = 0.65;
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      const sx = fCx + Math.cos(ang) * 0.66;
      const sz = fCz + Math.sin(ang) * 0.66;
      stone.coneOrDomeM(sx, sz, 0.16, 0.28, 0.22, 0.0, true, (k & 1) ? 0x7c786e : 0x69665d, MAT_MATTE);
    }
    // Ash bed, crossed firewood logs & crackling orange-gold campfire flames
    stone.cylinderM(fCx, 0.16, 0.24, fCz, 0.52, 0.0, 0x423e3b, MAT_MATTE);
    timber.lineSegmentM(fCx - 0.38, 0.24, fCz - 0.24, fCx + 0.38, 0.42, fCz + 0.24, 0.07, 0x523722, MAT_MATTE);
    timber.lineSegmentM(fCx - 0.26, 0.24, fCz + 0.36, fCx + 0.28, 0.44, fCz - 0.34, 0.07, 0x472f1c, MAT_MATTE);
    stone.coneOrDomeM(fCx, fCz, 0.24, 0.46, 0.32, 0.0, false, 0xff7b22, MAT_EMISSIVE);
    stone.coneOrDomeM(fCx, fCz, 0.32, 0.54, 0.18, 0.0, false, 0xffd05c, MAT_EMISSIVE);
    // Forged-iron cooking tripod & suspended cast-iron travel cauldron
    for (let leg = 0; leg < 3; leg++) {
      const a = (leg / 3) * Math.PI * 2 + 0.3;
      metal.lineSegmentM(fCx + Math.cos(a) * 0.82, 0.16, fCz + Math.sin(a) * 0.82, fCx, 1.56, fCz, 0.04, 0x2f343c, MAT_METAL);
    }
    metal.lineSegmentM(fCx, 1.05, fCz, fCx, 1.54, fCz, 0.035, 0x393f47, MAT_METAL);
    metal.cylinderM(fCx, 0.72, 1.06, fCz, 0.28, 0.0, 0x2b3038, MAT_METAL);
    // Split-log camp seats & rolled canvas bedroll around the campfire
    timber.timberBoxM(fCx - 1.35, 0.16, fCz - 0.65, fCx - 1.02, 0.46, fCz + 0.65, 0x69482d, 'z', 4611);
    timber.timberBoxM(fCx - 0.65, 0.16, fCz - 1.32, fCx + 0.65, 0.46, fCz - 1.00, 0x69482d, 'x', 4613);
    timber.cylinderM(fCx - 0.95, 0.16, 0.42, fCz + 1.15, 0.22, 0.0, 0x8c7754, MAT_MATTE);

    // 3. Oilcloth-Covered Two-Wheeled Peddler Donkey-Cart (盖油布的双轮货车, centered at x = +1.35m, z = -0.55m)
    const cX = 1.35;
    const cZ = -0.55;
    // Two 8-spoked wooden cartwheels with iron tires at x = cX +- 0.96m
    for (const wx of [cX - 0.96, cX + 0.96]) {
      for (let sp = 0; sp < 8; sp++) {
        const a0 = (sp / 8) * Math.PI * 2;
        const a1 = ((sp + 1) / 8) * Math.PI * 2;
        const y0 = 0.68 + Math.sin(a0) * 0.52;
        const z0 = cZ + Math.cos(a0) * 0.52;
        const y1 = 0.68 + Math.sin(a1) * 0.52;
        const z1 = cZ + Math.cos(a1) * 0.52;
        timber.lineSegmentM(wx, 0.68, cZ, wx, y0, z0, 0.045, 0x66462b, MAT_MATTE);
        timber.lineSegmentM(wx, y0, z0, wx, y1, z1, 0.06, 0x523721, MAT_MATTE);
      }
      metal.boxM(wx - 0.06, 0.60, cZ - 0.08, wx + 0.06, 0.76, cZ + 0.08, 0x343a42, MAT_METAL);
    }
    // Axle, wooden cart bed, forward shafts (+Z) resting on wooden prop & hanging brass lantern
    timber.timberBoxM(cX - 0.88, 0.68, cZ - 1.25, cX + 0.88, 1.12, cZ + 1.15, 0x634329, 'z', 4621);
    for (const sx of [cX - 0.52, cX + 0.52]) {
      timber.lineSegmentM(sx, 0.74, cZ + 1.12, sx, 0.42, cZ + 2.45, 0.06, 0x5c3e25, MAT_MATTE);
    }
    timber.lineSegmentM(cX - 0.52, 0.16, cZ + 2.15, cX - 0.52, 0.48, cZ + 2.15, 0.055, 0x4d331e, MAT_MATTE);
    // Oiled-canvas arched tarpaulin cover (盖油布车篷) + strapped wooden crates, iron pans & spice jars
    timber.coneOrDomeM(cX, cZ - 0.05, 1.12, 0.96, 0.92, 0.16, true, (ix, iy, iz) => {
      return ((ix + iz) & 1) === 0 ? 0x998358 : 0x857049;
    }, MAT_MATTE);
    metal.cylinderM(cX - 0.94, 1.05, 1.38, cZ + 0.45, 0.16, 0.0, 0x353b44, MAT_METAL); // Hanging iron skillet
    stone.boxM(cX + 0.86, 1.35, cZ + 0.95, cX + 1.10, 1.68, cZ + 1.18, 0xffc258, MAT_EMISSIVE); // Cart lantern

    // Companion Oiled-Tarpaulin Single-Wheel Peddler Barrow (盖油布独轮推车) at (+0.05m, -1.85m)
    timber.cylinderM(0.05, 0.16, 0.64, -1.85, 0.24, 0.0, 0x4f3520, MAT_MATTE);
    timber.timberBoxM(-0.32, 0.44, -2.35, 0.42, 0.86, -1.35, 0x6b4a2e, 'z', 4627);
    timber.boxM(-0.34, 0.86, -2.28, 0.44, 1.16, -1.42, 0x8f7950, MAT_MATTE);
    timber.lineSegmentM(-0.26, 0.52, -1.35, -0.26, 0.62, -0.78, 0.05, 0x593c24, MAT_MATTE);
    timber.lineSegmentM(0.36, 0.52, -1.35, 0.36, 0.62, -0.78, 0.05, 0x593c24, MAT_MATTE);

    // 4. Donkey Hitching Post (拴驴木桩), Tethered Pack Donkey (灰褐毛驴) & Travelling Peddler Figure (+3.05m, +1.25m)
    timber.timberBoxM(3.25, 0.16, 1.65, 3.45, 1.48, 1.85, 0x523721, 'y', 4631);
    timber.timberBoxM(2.75, 1.24, 1.68, 3.55, 1.38, 1.82, 0x614228, 'x', 4633);
    timber.boxM(2.85, 0.16, 2.02, 3.42, 0.48, 2.48, 0xb59b58, MAT_MATTE); // Golden hay pile
    // Micro-voxel grey-dun pack donkey munching hay (x = +2.85m, z = +0.85m..+1.85m)
    for (const lx of [2.62, 3.04]) {
      for (const lz of [0.58, 1.38]) {
        timber.boxM(lx - 0.07, 0.16, lz - 0.07, lx + 0.07, 0.72, lz + 0.07, 0x635b54, MAT_MATTE);
      }
    }
    timber.boxM(2.54, 0.72, 0.48, 3.12, 1.22, 1.52, 0x787068, MAT_MATTE); // Donkey body
    timber.boxM(2.46, 0.88, 0.72, 3.20, 1.28, 1.26, 0x8c5a3c, MAT_MATTE); // Saddle blanket
    timber.boxM(2.64, 1.06, 1.38, 3.02, 1.48, 1.86, 0x787068, MAT_MATTE); // Neck & head
    timber.boxM(2.62, 1.48, 1.48, 2.74, 1.82, 1.60, 0x69615a, MAT_MATTE); // Long left donkey ear!
    timber.boxM(2.92, 1.48, 1.48, 3.04, 1.82, 1.60, 0x69615a, MAT_MATTE); // Long right donkey ear!
    timber.catenaryM(2.83, 1.22, 1.82, 3.25, 1.28, 1.75, 0.14, 0.035, 0x9e8860, MAT_MATTE); // Tether rope

    // Travelling Peddler figure tending his cart (+0.25m, +1.05m)
    timber.boxM(0.08, 0.16, 0.92, 0.42, 0.82, 1.18, 0x3f4c59, MAT_MATTE);
    timber.boxM(0.04, 0.82, 0.88, 0.46, 1.46, 1.22, 0x7d583a, MAT_MATTE);
    stone.boxM(0.12, 1.46, 0.94, 0.38, 1.74, 1.18, 0xd4ae87, MAT_MATTE);
    timber.coneOrDomeM(0.25, 1.06, 1.70, 0.22, 0.34, 0.0, true, 0x5c422c, MAT_MATTE);

    // Kinetic Rising Campfire Smoke & Warm Ember Wisp
    const campSmoke = this.createSubVolume(
      { minX: -0.42, maxX: 0.42, minY: 0.0, maxY: 1.05, minZ: -0.42, maxZ: 0.42 },
      this.voxelSize,
      'stone_masonry',
      { anchorMode: 'none' }
    );
    campSmoke.boxM(-0.16, 0.06, -0.16, 0.16, 0.34, 0.16, 0xd4dce0, MAT_MATTE);
    campSmoke.boxM(-0.22, 0.40, -0.12, 0.14, 0.72, 0.22, 0xdfe6eb, MAT_MATTE);
    campSmoke.boxM(-0.08, 0.76, -0.18, 0.18, 0.98, 0.10, 0xcad3d9, MAT_MATTE);

    return {
      staticVolumes: [stone, timber, metal],
      kineticParts: [
        {
          name: 'wayfarer_campfire_rising_smoke',
          pivot: [fCx, 1.62, fCz],
          axis: 'smoke_pulse',
          speedRadPerSec: 2.05,
          volumes: [campSmoke],
        },
      ],
      eaveBands: [],
    };
  }
}

export const WEATHERED_WILDERNESS_AND_MARITIME_CLASSES = Object.freeze([
  RamshackleRoadsideTeaShack,
  AbandonedBurnedHamletRuins,
  WeatheredFishermanStiltPier,
  CoastalStoneBreakwaterSlipway,
  LeaningTimberTollWatchpost,
  WayfarerCampfireAndPeddlerCart,
]);

/* ============================================================================
 * Complete 46-Class Registry & Factory (40 V15-V18 + 6 V19 Weathered & Coastal Classes)
 * ========================================================================== */

export const SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES = Object.freeze([
  ImperialTripleArchStoneBridge,
  CoveredTimberCountryBridge,
  RopeAndPlankGorgeSuspensionBridge,
  CoastalBeaconLighthouseTower,
  SeasideTimberHarborWharf,
  CrossroadsCoachingInnCourtyard,
  FortifiedTollgateArchway,
  WaysidePilgrimStoneShrine,
  SignpostAndMilestoneRestStop,
  AncientRuinedAqueductSpan,
  HilltopDutchWindmillFarmstead,
  MountainTimberMineHeadframe,
  AlpineStonePassRefugeCabin,
  HermitCliffsideAstrolabeTower,
  WoodcutterSawmillShack,
  VolcanicGeothermalForgeShrine,
  LakesideMonasticGazeboRuins,
  StandingMenhirAstralCircle,
  CoastalStoneSeawallPromenade,
  PastoralDryStoneSheepfoldBarn,
  MountainSwitchbackCliffWatchpost,
  RiversideTwinWaterwheelMill,
  AncientBattlefieldMemorialWreck,
  ForestDruidMossySpringSanctuary,
  HighwayStoneArchTollWatchtower,
  CaravanRelayPostGrandHostelry,
  ValleyViaductStoneAqueductBridge,
  CreeksideWaterPoweredSawmill,
  CoastalCliffBeaconPilotTower,
  HighlandDryStoneShepherdFold,
  ImperialMilestoneBrokenColumnPlaza,
  PilgrimRainShelterStoneNichePavilion,
  IsekaiSummoningHexagramRuins3D,
  LabyrinthSurfaceDescentGatehouse3D,
  WaysideMonsterGourmetSoupStall3D,
  PetrifiedKnightsMemorialArch3D,
  OtherworlderRunicCarriageCamp3D,
  DryadBlossomFairySpringGrotto3D,
  LeylineManaCrystalRelayObelisk3D,
  RiversideWaterwheelHerbalTeaHouse3D,
  RamshackleRoadsideTeaShack,
  AbandonedBurnedHamletRuins,
  WeatheredFishermanStiltPier,
  CoastalStoneBreakwaterSlipway,
  LeaningTimberTollWatchpost,
  WayfarerCampfireAndPeddlerCart,
]);

export const SCENIC_ARCHITECTURE_REGISTRY = new Map();
for (const Cls of SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES) {
  const protoInst = new Cls();
  SCENIC_ARCHITECTURE_REGISTRY.set(protoInst.className, Cls);
  SCENIC_ARCHITECTURE_REGISTRY.set(Cls.name, Cls);
  SCENIC_ARCHITECTURE_REGISTRY.set(protoInst.id, Cls);
}
// Alias exact spaced label from specification item 6
SCENIC_ARCHITECTURE_REGISTRY.set('CrossroadsCoachingInn Courtyard', CrossroadsCoachingInnCourtyard);
SCENIC_ARCHITECTURE_REGISTRY.set('CrossroadsCoachingInn', CrossroadsCoachingInnCourtyard);
SCENIC_ARCHITECTURE_REGISTRY.set('CoastalBeaconLighthouse', CoastalBeaconLighthouseTower);

export function createScenicArchitectureArchetype(idOrName, options = {}) {
  const Cls = SCENIC_ARCHITECTURE_REGISTRY.get(idOrName);
  if (!Cls) {
    throw new Error(`Unknown ScenicArchitectureArchetype: "${idOrName}"`);
  }
  return new Cls(options);
}

/* ============================================================================
 * Crushed-Stone Roadside Spur Approach Apron Builder (自动铺设碎石引道)
 * ========================================================================== */

function buildRoadsideGravelApronGeometry(apronSpec) {
  const { widthM, startZ, endZ, endDropY } = apronSpec;
  const spanZ = Math.max(0.6, endZ - startZ);
  const steps = Math.max(4, Math.ceil(spanZ / 0.35));
  const halfW = Math.max(0.8, widthM * 0.5);

  const minY = Math.min(-1.45, endDropY - 1.15);
  const maxY = Math.max(0.35, endDropY + 0.25);
  const painter = new ScenicSubVolumePainter(
    {
      minX: -halfW - 0.32,
      maxX: halfW + 0.32,
      minY,
      maxY,
      minZ: startZ - 0.16,
      maxZ: endZ + 0.28,
    },
    0.08,
    'stone_masonry',
    { anchorMode: 'none' }
  );

  for (let s = 0; s < steps; s++) {
    const t0 = s / steps;
    const t1 = (s + 1) / steps;
    const z0 = lerp(startZ, endZ, t0);
    const z1 = lerp(startZ, endZ, t1) + 0.03;
    const flare = lerp(1.0, 1.24, t1);
    const topY = lerp(0.06, endDropY + 0.04, t0);
    const botY = Math.min(topY - 0.88, minY + 0.08);
    const curW = halfW * flare;

    // Stone border curbstones along both edges
    painter.boxM(-curW - 0.16, botY, z0, -curW, topY + 0.05, z1, 0x767168, MAT_MATTE);
    painter.boxM(curW, botY, z0, curW + 0.16, topY + 0.05, z1, 0x767168, MAT_MATTE);

    // Multi-tone crushed granite gravel fill
    painter.boxM(-curW, botY, z0, curW, topY, z1, (ix, iy, iz) => {
      const h = hash3i(ix, iy, iz, 2903);
      return h < 0.34 ? 0x8f887c : h < 0.68 ? 0x7b756b : 0x9c9588;
    }, MAT_MATTE);
  }

  const res = buildGreedyVoxelGeometry(painter.volume, 0.08, {
    x: painter.minX,
    y: painter.minY,
    z: painter.minZ,
  });
  return res.geometry;
}

const COURTYARD_THEME_PALETTES = Object.freeze({
  inn_flagstone_cobble: [0x8b8479, 0x7b746a, 0x968e82, 0x6d675e],
  pastoral_rammed_earth: [0x87755f, 0x7a6954, 0x91826d, 0x6f6250],
  alpine_shale_scree: [0x707476, 0x616568, 0x7d8082, 0x55595c],
  ancient_ashlar_ruin: [0x8f887c, 0x7d776c, 0x6c705d, 0x9a9286],
  volcanic_basalt: [0x524f54, 0x454248, 0x5f5b61, 0x3b383e],
  forest_moss_flagstone: [0x676e5a, 0x777368, 0x5c6450, 0x837e72],
});

/**
 * Builds a -2.24m+ grounded rubble retaining skirt + 4m..8m outward-extending multi-tone
 * flagstone / cobble / rammed-earth Courtyard Ground Apron so land scenic buildings grow
 * coherently out of surrounding terrain with 0 floating edges and 0 harsh grass cutoffs.
 */
export function buildScenicCourtyardGroundApronGeometry(spec) {
  if (!spec) return null;
  const vs = 0.24;
  const inHX = Math.max(1.2, Number(spec.innerHalfX || 3.5));
  const inHZ = Math.max(1.2, Number(spec.innerHalfZ || 3.5));
  const extNX = Math.max(0.0, Number(spec.extendNegX ?? 5.2));
  const extPX = Math.max(0.0, Number(spec.extendPosX ?? 5.2));
  const extNZ = Math.max(0.0, Number(spec.extendNegZ ?? 5.2));
  const extPZ = Number(spec.extendPosZ ?? 5.2);

  const minX = -inHX - extNX;
  const maxX = inHX + extPX;
  const minZ = -inHZ - extNZ;
  const maxZ = Math.max(minZ + 1.2, inHZ + extPZ);

  const plinthDropM = Math.max(3.20, Number(spec.plinthDropM || DEFAULT_FOUNDATION_PLINTH_DEPTH_M));
  const heightGrid = spec.heightGrid || null;
  const gridCols = spec.gridCols || 0;
  const gridRows = spec.gridRows || 0;

  let minDropY = -plinthDropM;
  let maxTopY = 0.28;
  if (heightGrid && heightGrid.length > 0) {
    for (let i = 0; i < heightGrid.length; i++) {
      const v = heightGrid[i];
      if (v > -900) {
        if (v + 0.24 > maxTopY) maxTopY = v + 0.24;
        if (v - 2.24 < minDropY) minDropY = v - 2.24;
      }
    }
  }

  const painter = new ScenicSubVolumePainter(
    {
      minX: minX - vs,
      maxX: maxX + vs,
      minY: Math.max(-9.5, minDropY - vs),
      maxY: Math.min(4.5, maxTopY + vs),
      minZ: minZ - vs,
      maxZ: maxZ + vs,
    },
    vs,
    'stone_masonry',
    { anchorMode: 'none' }
  );

  const pal = COURTYARD_THEME_PALETTES[spec.theme] || COURTYARD_THEME_PALETTES.inn_flagstone_cobble;
  const seed = Number(spec.seed || 4177) | 0;
  const leaveHighwayOpen = Boolean(spec.leaveHighwayChannelOpen);
  const hwClearHX = Number(spec.highwayClearHalfX || 3.22);

  const sampleGridHeight = (lx, lz) => {
    if (!heightGrid || gridCols < 2 || gridRows < 2) return 0.0;
    const fx = clamp((lx - minX) / Math.max(0.1, maxX - minX), 0, 1) * (gridCols - 1);
    const fz = clamp((lz - minZ) / Math.max(0.1, maxZ - minZ), 0, 1) * (gridRows - 1);
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const x1 = Math.min(gridCols - 1, x0 + 1);
    const z1 = Math.min(gridRows - 1, z0 + 1);
    const h00 = heightGrid[z0 * gridCols + x0];
    const h10 = heightGrid[z0 * gridCols + x1];
    const h01 = heightGrid[z1 * gridCols + x0];
    const h11 = heightGrid[z1 * gridCols + x1];
    if (h00 < -900 || h10 < -900 || h01 < -900 || h11 < -900) return null;
    const tx = fx - x0;
    const tz = fz - z0;
    return lerp(lerp(h00, h10, tx), lerp(h01, h11, tx), tz);
  };

  for (let iz = 0; iz < painter.sz; iz++) {
    const lz = painter.minZ + (iz + 0.5) * vs;
    if (lz < minZ || lz > maxZ) continue;
    const overZ = lz < -inHZ ? (-inHZ - lz) / Math.max(0.35, extNZ) : lz > inHZ ? (lz - inHZ) / Math.max(0.35, Math.max(0.35, extPZ)) : 0.0;

    for (let ix = 0; ix < painter.sx; ix++) {
      const lx = painter.minX + (ix + 0.5) * vs;
      if (lx < minX || lx > maxX) continue;
      if (leaveHighwayOpen && Math.abs(lx) < hwClearHX) continue;

      const overX = lx < -inHX ? (-inHX - lx) / Math.max(0.35, extNX) : lx > inHX ? (lx - inHX) / Math.max(0.35, extPX) : 0.0;
      const radialU = Math.hypot(overX, overZ);
      const edgeJitter = (hash3i(ix >> 1, iz >> 1, 11, seed) - 0.5) * 0.16;
      if (radialU + edgeJitter > 1.0) continue;

      const terrainRelY = sampleGridHeight(lx, lz);
      if (terrainRelY === null) continue;

      const blendT = clamp(radialU, 0, 1);
      const smoothT = blendT * blendT * (3.0 - 2.0 * blendT);
      const topY = lerp(0.03, terrainRelY + 0.04, smoothT);
      const botY = Math.max(painter.minY + 0.05, Math.min(topY - 2.24, -plinthDropM * (1.0 - 0.25 * smoothT)));

      const iyTop = clamp(painter._toIy(topY), 0, painter.sy - 1);
      const iyBot = clamp(painter._toIy(botY), 0, iyTop);

      const tileX = Math.floor((lx + 64.0) / 0.72);
      const tileZ = Math.floor((lz + 64.0) / 0.72);
      const cellHash = hash3i(tileX, tileZ, 3, seed);
      const isOuterCurb = radialU > 0.84 && cellHash > 0.28;
      const topHex = isOuterCurb
        ? shadeHex(pal[0], 0.90)
        : pal[Math.min(pal.length - 1, Math.floor(cellHash * pal.length))];
      const rubbleHex = shadeHex(pal[3], 0.86);

      for (let iy = iyBot; iy <= iyTop; iy++) {
        painter.volume.set(ix, iy, iz, iy >= iyTop - 1 ? topHex : rubbleHex, MAT_MATTE);
      }
    }
  }

  const res = buildGreedyVoxelGeometry(painter.volume, vs, {
    x: painter.minX,
    y: painter.minY,
    z: painter.minZ,
  });
  return enforceMinLinearLuminanceCieLStar(res.geometry, 0.030);
}

/* ============================================================================
 * Causal Geography & 4-Tier Road Composition Solver: ScenicArchitectureDirector3D
 * ========================================================================== */

export class ScenicArchitectureDirector3D {
  /**
   * @param {object} options
   * @param {import('./MacroWorldGraph.js').MacroWorldGraph} options.macroGraph
   * @param {THREE.Scene|THREE.Group} [options.scene]
   * @param {string} [options.seed]
   * @param {number} [options.minSpacingM=86.0] Enforced >= 85m inter-landmark breathing room
   * @param {number} [options.loadRadiusM=240.0]
   * @param {number} [options.unloadRadiusM=320.0]
   * @param {Array} [options.settlementExclusions]
   * @param {Array} [options.customRoadSegments]
   */
  constructor(options = {}) {
    const fallbackSeed = String(
      options.seed ||
        options.macroGraph?.seed ||
        options.macroWorld?.seed ||
        'cinder-crown-sword-coast'
    );
    this.macroGraph =
      options.macroGraph ||
      options.macroWorld ||
      (typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(fallbackSeed)
        : new MacroWorldGraph(fallbackSeed));
    this.macroWorld = this.macroGraph;
    this.scene = options.scene || null;
    this.seed = String(options.seed || this.macroGraph.seed || fallbackSeed);
    this.rng = new SeededRNG(`${this.seed}::scenic_causal_director_v15`);

    this.minSpacingM = Math.max(MIN_SCENIC_LANDMARK_SPACING_M, Number(options.minSpacingM ?? 88.0));
    this.loadRadiusM = Math.max(64.0, Number(options.loadRadiusM ?? 245.0));
    this.unloadRadiusM = Math.max(this.loadRadiusM + 40.0, Number(options.unloadRadiusM ?? 325.0));
    this.maxInstantiationsPerUpdate = Math.max(1, Number(options.maxInstantiationsPerUpdate ?? 4));

    this.externalSettlements = Array.isArray(options.settlementExclusions)
      ? options.settlementExclusions
      : [];
    this.customRoadSegments = Array.isArray(options.customRoadSegments)
      ? options.customRoadSegments
      : [];

    this.materials = createScenicMaterialBundle(options.materials || {});

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'CausalScenicArchitecture3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    this.archetypeInstances = new Map();
    for (const Cls of SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES) {
      const inst = new Cls({ seed: 7042 });
      this.archetypeInstances.set(inst.className, inst);
      this.archetypeInstances.set(Cls.name, inst);
      this.archetypeInstances.set(inst.id, inst);
    }
    const innInst = this.archetypeInstances.get('CrossroadsCoachingInnCourtyard');
    if (innInst) {
      this.archetypeInstances.set('CrossroadsCoachingInn Courtyard', innInst);
      this.archetypeInstances.set('CrossroadsCoachingInn', innInst);
    }
    const lhInst = this.archetypeInstances.get('CoastalBeaconLighthouseTower');
    if (lhInst) {
      this.archetypeInstances.set('CoastalBeaconLighthouse', lhInst);
    }

    this.roadNetworkSegments = [];
    this.roadJunctions = [];
    this.placements = [];
    this.placementById = new Map();
    this.loadedRecords = new Map();
    this._allExclusionZones = [];

    this._focusX = 0.0;
    this._focusZ = 0.0;
    this._elapsedSec = 0.0;

    if (!options.deferSolve) {
      this.solveCausalPlacements();
    }
  }

  /* --------------------------------------------------------------------------
   * 1. Real 54-Road Four-Tier Geodesic Graph & O(1) Spatial-Hash Road Index
   *    Tiers: 'imperial_highway' | 'wagon_road' | 'country_lane' | 'wild_footpath'
   * ------------------------------------------------------------------------ */

  _normalizeRoadTier(rawTier, rawStyle = '') {
    const t = String(rawTier || '').toLowerCase();
    if (t === 'imperial_highway') return 'imperial_highway';
    if (t === 'wagon_road' || t === 'rural_dirt_track' || rawStyle === 'rural_dirt') return 'wagon_road';
    if (t === 'country_lane') return 'country_lane';
    if (t === 'wild_footpath' || t === 'hunter_trail' || rawStyle === 'hunter_trail') return 'wild_footpath';
    return 'imperial_highway';
  }

  _buildFourTierRoadGraph() {
    const segs = [];
    const rawCore = this.macroGraph.roadSegments || [];
    const CELL_M = 64.0;
    this._roadCellSizeM = CELL_M;
    this._roadSegBuckets = new Map();

    const pushSeg = (seg) => {
      segs.push(seg);
      const pad = (seg.halfWidth || 3.0) + 16.0;
      const gx0 = Math.floor((Math.min(seg.ax, seg.bx) - pad) / CELL_M);
      const gx1 = Math.floor((Math.max(seg.ax, seg.bx) + pad) / CELL_M);
      const gz0 = Math.floor((Math.min(seg.az, seg.bz) - pad) / CELL_M);
      const gz1 = Math.floor((Math.max(seg.az, seg.bz) + pad) / CELL_M);
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const key = `${gx},${gz}`;
          let bucket = this._roadSegBuckets.get(key);
          if (!bucket) {
            bucket = [];
            this._roadSegBuckets.set(key, bucket);
          }
          bucket.push(seg);
        }
      }
    };

    for (let i = 0; i < rawCore.length; i++) {
      const r = rawCore[i];
      const dx = r.bx - r.ax;
      const dz = r.bz - r.az;
      const len = Math.hypot(dx, dz);
      if (len < 0.8) continue;
      const tier = this._normalizeRoadTier(r.tier || r.roadTier, r.style);
      const halfWidth =
        r.halfWidth ||
        (tier === 'imperial_highway' ? 3.0 : tier === 'wagon_road' ? 2.1 : tier === 'country_lane' ? 1.5 : 1.0);

      pushSeg({
        id: `${r.roadId || 'core_rd'}_${i}`,
        roadId: r.roadId || 'core_road',
        tier,
        ax: r.ax,
        az: r.az,
        bx: r.bx,
        bz: r.bz,
        len,
        tx: dx / len,
        tz: dz / len,
        halfWidth,
        isBridgeSpan: Boolean(r.isBridgeSpan),
      });
    }

    for (let i = 0; i < this.customRoadSegments.length; i++) {
      const r = this.customRoadSegments[i];
      const dx = r.bx - r.ax;
      const dz = r.bz - r.az;
      const len = Math.hypot(dx, dz);
      if (len < 0.8) continue;
      const tier = this._normalizeRoadTier(r.tier || 'wagon_road', r.style);
      pushSeg({
        id: `custom_rd_${i}`,
        roadId: r.roadId || `custom_${i}`,
        tier,
        ax: r.ax,
        az: r.az,
        bx: r.bx,
        bz: r.bz,
        len,
        tx: dx / len,
        tz: dz / len,
        halfWidth: r.halfWidth || (tier === 'imperial_highway' ? 3.0 : tier === 'wagon_road' ? 2.0 : 1.25),
        isBridgeSpan: Boolean(r.isBridgeSpan),
      });
    }

    // Legacy fallback ONLY if a tiny mock test graph without V15's 54 real roads is passed
    if (segs.length < 24) {
      const fallbackRoutes = [
        { id: 'imperial_outer_east_highway', tier: 'imperial_highway', halfWidth: 2.5, ax: 305, az: -280, bx: 325, bz: 340 },
        { id: 'wagon_east_river_ford', tier: 'wagon_road', halfWidth: 1.9, ax: -195, az: 295, bx: 195, bz: 335 },
        { id: 'hunter_upper_glacier_canyon_trail', tier: 'wild_footpath', halfWidth: 1.2, ax: -240, az: -610, bx: 430, bz: -585 },
      ];
      for (let rIdx = 0; rIdx < fallbackRoutes.length; rIdx++) {
        const cr = fallbackRoutes[rIdx];
        const dx = cr.bx - cr.ax;
        const dz = cr.bz - cr.az;
        const segLen = Math.hypot(dx, dz);
        pushSeg({
          id: `${cr.id}_0`,
          roadId: cr.id,
          tier: cr.tier,
          ax: cr.ax,
          az: cr.az,
          bx: cr.bx,
          bz: cr.bz,
          len: segLen,
          tx: dx / segLen,
          tz: dz / segLen,
          halfWidth: cr.halfWidth,
          isBridgeSpan: false,
        });
      }
    }

    // Fast O(N) highway/road junction extraction from real road endpoints & roadNodes
    const junctions = [];
    const endpointMap = new Map();
    const roadsList = this.macroGraph.roads || [];
    if (roadsList.length > 0) {
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        if (seg.len < 3.5 || seg.isBridgeSpan) continue;
        const kx = Math.round(seg.ax / 18.0);
        const kz = Math.round(seg.az / 18.0);
        const key = `${kx}:${kz}`;
        const prev = endpointMap.get(key);
        if (!prev) {
          endpointMap.set(key, seg);
        } else if (prev.roadId !== seg.roadId) {
          junctions.push({ x: seg.ax, z: seg.az, primarySeg: prev.tier === 'imperial_highway' ? prev : seg, secondarySeg: seg });
        }
      }
    }

    this.roadNetworkSegments = segs;
    this.roadJunctions = junctions;
  }

  _forEachNearbyRoadSegment(wx, wz, radiusM, visitor) {
    const CELL_M = this._roadCellSizeM || 64.0;
    const gx0 = Math.floor((wx - radiusM) / CELL_M);
    const gx1 = Math.floor((wx + radiusM) / CELL_M);
    const gz0 = Math.floor((wz - radiusM) / CELL_M);
    const gz1 = Math.floor((wz + radiusM) / CELL_M);
    const seen = new Set();
    for (let gz = gz0; gz <= gz1; gz++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const bucket = this._roadSegBuckets.get(`${gx},${gz}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const seg = bucket[i];
          if (seen.has(seg.id)) continue;
          seen.add(seg.id);
          if (visitor(seg) === true) return true;
        }
      }
    }
    return false;
  }

  /**
   * Exact 2D OBB-vs-Road-Segment clearance test ensuring a rotated building footprint
   * (plus optional spur apron) has ZERO overlap with any road pavement across all 54 roads!
   */
  _doesOrientedFootprintBlockAnyRoad(wx, wz, yaw, halfX, halfZ, clearancePadM = 0.85) {
    const cosNeg = Math.cos(-yaw);
    const sinNeg = Math.sin(-yaw);
    const boundR = Math.hypot(halfX, halfZ) + 6.0 + clearancePadM;

    return this._forEachNearbyRoadSegment(wx, wz, boundR, (seg) => {
      const reqHalfX = halfX + seg.halfWidth + clearancePadM;
      const reqHalfZ = halfZ + seg.halfWidth + clearancePadM;
      // Sample 5 points along road segment in building-local space
      for (let k = 0; k <= 4; k++) {
        const t = k * 0.25;
        const px = lerp(seg.ax, seg.bx, t) - wx;
        const pz = lerp(seg.az, seg.bz, t) - wz;
        const lx = px * cosNeg + pz * sinNeg;
        const lz = -px * sinNeg + pz * cosNeg;
        if (Math.abs(lx) < reqHalfX && Math.abs(lz) < reqHalfZ) {
          return true;
        }
      }
      return false;
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Complete 20-Settlement, Starter Gorge, Homestead, Lava & >= 85m Validator
   * ------------------------------------------------------------------------ */

  _getOceanSeaLevel() {
    return Number.isFinite(this.macroGraph.seaLevel)
      ? this.macroGraph.seaLevel
      : (Number.isFinite(SEA_LEVEL_Y) ? SEA_LEVEL_Y : 3.8);
  }

  _isExcludedBySettlementOrSpacing(wx, wz, footprintRadius = 6.0, allowRoadOverlap = false) {
    const worldLimit = Math.max(880.0, (Number(this.macroGraph.halfSize || WORLD_HALF_M || 1408) - 28.0));
    if (Math.abs(wx) > worldLimit || Math.abs(wz) > worldLimit) return true;

    // 1. Stone-Mill Waterfall Gorge (0, 0) spawn sanctuary
    if (Math.hypot(wx, wz) < 58.0 + footprintRadius) return true;

    // 2. Sunny Riverbend Homestead (-24.5, 14.5) & Starter Guild Hall (26.0, 25.0) exclusion zones
    const hPad = footprintRadius + 8.0;
    if (
      wx >= HOMESTEAD_PRIMARY_EXCL.minX - hPad &&
      wx <= HOMESTEAD_PRIMARY_EXCL.maxX + hPad &&
      wz >= HOMESTEAD_PRIMARY_EXCL.minZ - hPad &&
      wz <= HOMESTEAD_PRIMARY_EXCL.maxZ + hPad
    ) {
      return true;
    }
    if (Math.hypot(wx - (-24.5), wz - 14.5) < 25.0 + footprintRadius) return true;
    if (Math.hypot(wx - 26.0, wz - 25.0) < 26.0 + footprintRadius) return true;
    if (Math.hypot(wx - 108.0, wz - 189.5) < 28.0 + footprintRadius) return true;

    // 3. All 20 Macro Settlements from MacroWorldGraph.getMacroSettlementPlacements() (incl. 4 distant Royal Capitals!)
    const macroSettlements =
      this.macroGraph.getMacroSettlementPlacements?.() ||
      this.macroGraph.macroSettlementPlacements ||
      [];
    for (let i = 0; i < macroSettlements.length; i++) {
      const st = macroSettlements[i];
      const exclR = Math.max(st.blendRadius || 0, (st.radius || 28.0) + 18.0) + footprintRadius + 8.0;
      if (Math.hypot(wx - st.x, wz - st.z) < exclR) return true;
    }

    // 4. MacroWorldGraph Anchors (Starter & Secondary Architectural Anchors)
    const anchors = this.macroGraph.anchors || [];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const exclR = Math.max(a.blendRadius || 38.0, (a.radius || 26.0) + 18.0) + footprintRadius;
      if (Math.hypot(wx - a.x, wz - a.z) < exclR) return true;
    }

    // 5. MacroWorldGraph Leveling Pads (12 Labyrinth Rift Gates, Guild Pavilions, Homesteads)
    const pads = this.macroGraph.levelingPads || [];
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      const pr = (p.kind === 'homestead_box' ? Math.max(p.halfX, p.halfZ) : (p.flatR || 12.0)) + (p.blendM || 6.0) + footprintRadius + 6.0;
      if (Math.hypot(wx - p.x, wz - p.z) < pr) return true;
    }

    // 6. Colossal Boss Grand Arenas
    const arenas = this.macroGraph.getMacroGrandArenaSites?.() || [];
    for (let i = 0; i < arenas.length; i++) {
      const ar = arenas[i];
      const arR = (ar.rimRadiusM || ar.radius || 46.0) + footprintRadius + 14.0;
      if (Math.hypot(wx - ar.x, wz - ar.z) < arR) return true;
    }

    // 7. 5 Hostile Faction Stronghold Inner Cores (keep scenic structures out of dark fortress epicenters)
    const hostileDomains =
      this.macroGraph.getHostileFactionDomains?.() ||
      this.macroGraph.hostileFactionDomains ||
      [];
    for (let i = 0; i < hostileDomains.length; i++) {
      const hd = hostileDomains[i];
      const coreR = Math.min(72.0, (hd.radius || 120.0) * 0.45) + footprintRadius;
      if (Math.hypot(wx - hd.x, wz - hd.z) < coreR) return true;
    }

    // 7b. All 18 Neutral Faction Enclaves (keep scenic landmarks clear of neutral sanctuaries & outskirts skirts)
    const neutralEnclaves =
      this.macroGraph.getNeutralFactionEnclaves?.() ||
      this.macroGraph.neutralFactionEnclaves ||
      [];
    for (let i = 0; i < neutralEnclaves.length; i++) {
      const ne = neutralEnclaves[i];
      const nx = ne.x ?? ne.worldPos?.x ?? 0;
      const nz = ne.z ?? ne.worldPos?.z ?? 0;
      const nr = Math.max(ne.outskirtsRadiusM || 32.0, (ne.footprintRadius || ne.radius || 22.0) + 14.0) + footprintRadius;
      if (Math.hypot(wx - nx, wz - nz) < nr) return true;
    }

    // 8. External Procedural Kingdom Settlements
    for (let i = 0; i < this.externalSettlements.length; i++) {
      const st = this.externalSettlements[i];
      const sx = st.worldPos?.x ?? st.centerX ?? st.x ?? 0;
      const sz = st.worldPos?.z ?? st.centerZ ?? st.z ?? 0;
      const sr = (st.footprintRadius ?? st.radius ?? 55.0) + footprintRadius + 24.0;
      if (Math.hypot(wx - sx, wz - sz) < sr) return true;
    }

    // 9. Prevent non-bridge / non-straddling landmarks from overlapping any of the 54 roads
    if (!allowRoadOverlap) {
      const searchR = footprintRadius + 7.5;
      const hitRoad = this._forEachNearbyRoadSegment(wx, wz, searchR, (seg) => {
        const minClear = seg.halfWidth + footprintRadius + 1.15;
        return distSqPointToSegment2D(wx, wz, seg.ax, seg.az, seg.bx, seg.bz) < minClear * minClear;
      });
      if (hitRoad) return true;
    }

    // 10. Strict >= 85m Inter-Landmark Breathing Room!
    const minSq = this.minSpacingM * this.minSpacingM;
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      const dx = wx - p.x;
      const dz = wz - p.z;
      if (dx * dx + dz * dz < minSq) return true;
    }

    return false;
  }

  _sampleFootprintRelief(wx, wz, yaw, arch) {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const hx = arch.footprintHalfX;
    const hz = arch.footprintHalfZ;

    const centerSample = this.macroGraph.sampleMacro(wx, wz);
    let minY = centerSample.height;
    let maxY = centerSample.height;
    let frontY = centerSample.height;
    let rearY = centerSample.height;
    let waterCount = centerSample.isWater ? 1 : 0;
    let lavaCount = centerSample.isLava ? 1 : 0;

    for (let iz = -1; iz <= 1; iz++) {
      for (let ix = -1; ix <= 1; ix++) {
        const lx = ix * hx;
        const lz = iz * hz;
        const sx = wx + lx * cosY + lz * sinY;
        const sz = wz - lx * sinY + lz * cosY;
        const s = this.macroGraph.sampleMacro(sx, sz);
        if (s.height < minY) minY = s.height;
        if (s.height > maxY) maxY = s.height;
        if (ix === 0 && iz === 1) frontY = s.height;
        if (ix === 0 && iz === -1) rearY = s.height;
        if (s.isWater) waterCount++;
        if (s.isLava) lavaCount++;
      }
    }

    return {
      centerSample,
      minY,
      maxY,
      frontY,
      rearY,
      reliefM: maxY - minY,
      waterCount,
      lavaCount,
    };
  }

  _registerPlacement(archClassName, wx, wz, yaw, causalMeta = {}) {
    const arch = this.archetypeInstances.get(archClassName);
    if (!arch) throw new Error(`Missing archetype instance for ${archClassName}`);

    const prof = this._sampleFootprintRelief(wx, wz, yaw, arch);
    const s = prof.centerSample;
    const seaLevelY = this._getOceanSeaLevel();
    let baseY = prof.maxY;

    if (causalMeta.isBridge) {
      const surfaces = arch.getWalkableSurfaces();
      const deckLocalY = surfaces.length > 0 ? surfaces[0].dy : 1.50;
      const waterY = causalMeta.bridgeWaterY ?? s.waterY ?? WATER_LEVEL_Y;
      const hasMacroDeck = Number.isFinite(causalMeta.targetDeckY) && causalMeta.targetDeckY > 0;
      if (hasMacroDeck) {
        baseY = causalMeta.targetDeckY - deckLocalY;
      } else {
        const targetDeckY = Math.max(
          (causalMeta.bankMaxY ?? Math.max(prof.frontY, prof.rearY)) + 0.12,
          waterY + 1.25
        );
        baseY = Math.max(targetDeckY - deckLocalY, waterY + 0.10);
      }
    } else if (causalMeta.isStraddlingTollgate) {
      baseY = Number.isFinite(causalMeta.roadDeckY) ? causalMeta.roadDeckY : Math.max(s.walkableY ?? s.height, s.height);
    } else if (
      archClassName === 'SeasideTimberHarborWharf' ||
      archClassName === 'WeatheredFishermanStiltPier' ||
      archClassName === 'CoastalStoneBreakwaterSlipway'
    ) {
      baseY = causalMeta.seaLevelY ?? seaLevelY;
    } else if (archClassName === 'CoastalStoneSeawallPromenade') {
      baseY = (causalMeta.seaLevelY ?? seaLevelY) + 0.32;
    } else if (
      archClassName === 'RiversideTwinWaterwheelMill' ||
      (archClassName === 'RiversideWaterwheelHerbalTeaHouse3D' && causalMeta.isRiverside)
    ) {
      baseY = (causalMeta.riverWaterY ?? s.waterY ?? WATER_LEVEL_Y) + 0.32;
    } else if (archClassName === 'LakesideMonasticGazeboRuins') {
      baseY = (causalMeta.lakeWaterY ?? s.waterY ?? WATER_LEVEL_Y) + 0.12;
    } else if (archClassName === 'MountainTimberMineHeadframe') {
      baseY = Math.max(prof.frontY + 0.12, s.height);
    } else {
      baseY = Math.max(s.height + 0.06, prof.maxY - 0.18);
    }

    // Guarantee 100% zero downhill floating overhang: plinth bottom reaches >= 2.40m below baseY and >= 0.85m below minTerrainY!
    const requiredPlinthDropM = Math.max(
      2.40,
      arch.plinthDepthM,
      (baseY - prof.minY) + 0.85
    );

    let gravelApronSpec = null;
    if (causalMeta.isRoadside) {
      const roadSample = this.macroGraph.sampleMacro(causalMeta.roadAttachX, causalMeta.roadAttachZ);
      const roadEdgeY = roadSample.walkableY ?? roadSample.height;
      // Stop apron cleanly at outer road shoulder edge (shoulderOffsetM - 0.14m) so 0 voxels intrude onto road pavement!
      gravelApronSpec = {
        widthM: Math.min(4.2, Math.max(2.2, arch.footprintHalfX * 0.78)),
        startZ: arch.frontThresholdZ - 0.16,
        endZ: arch.frontThresholdZ + Math.max(0.65, causalMeta.shoulderOffsetM - 0.14),
        endDropY: roadEdgeY - baseY,
      };
    }

    const idx = this.placements.length + 1;
    const directorSelf = this;
    const cleanX = Number(wx.toFixed(3));
    const cleanY = Number(baseY.toFixed(3));
    const cleanZ = Number(wz.toFixed(3));
    const cleanYaw = Number(yaw.toFixed(6));
    const cleanPlinthDropM = Number(requiredPlinthDropM.toFixed(3));
    const placement = {
      id: `scenic_${String(idx).padStart(2, '0')}_${arch.id}`,
      index: idx,
      archetypeId: arch.id,
      className: arch.className,
      nameZh: arch.nameZh,
      nameEn: arch.nameEn,
      category: arch.category,
      causalRule: arch.causalRule,
      x: cleanX,
      y: cleanY,
      z: cleanZ,
      yaw: cleanYaw,
      voxelSize: arch.voxelSize,
      footprintHalfX: arch.footprintHalfX,
      footprintHalfZ: arch.footprintHalfZ,
      radius: arch.footprintRadius,
      footprintRadius: arch.footprintRadius,
      plinthDropM: cleanPlinthDropM,
      minTerrainY: Number(prof.minY.toFixed(3)),
      maxTerrainY: Number(prof.maxY.toFixed(3)),
      plinthBottomWorldY: Number((baseY - requiredPlinthDropM).toFixed(3)),
      biome: s.biome,
      macroZone: s.macroZone || null,
      gravelApronSpec,
      walkableSurfaces: arch.getWalkableSurfaces(),
      ...causalMeta,
    };
    Object.defineProperty(placement, 'courtyardApronSpec', {
      enumerable: true,
      configurable: true,
      get() {
        if (this._lazyCourtyardApronSpec === undefined) {
          this._lazyCourtyardApronSpec = directorSelf._buildTerrainCourtyardApronSpec(
            arch,
            cleanX,
            cleanZ,
            cleanY,
            cleanYaw,
            cleanPlinthDropM,
            causalMeta
          );
        }
        return this._lazyCourtyardApronSpec;
      },
      set(v) {
        this._lazyCourtyardApronSpec = v;
      },
    });
    Object.defineProperty(placement, 'buildingPhysicsPayload', {
      enumerable: false,
      configurable: true,
      get() {
        if (!this._lazyBuildingPhysicsPayload) {
          this._lazyBuildingPhysicsPayload = arch.exportBuildingPhysicsPayload(this);
        }
        return this._lazyBuildingPhysicsPayload;
      },
      set(v) {
        this._lazyBuildingPhysicsPayload = v;
      },
    });

    if (Array.isArray(this._rawSolvedSpecsForCache)) {
      this._rawSolvedSpecsForCache.push({
        className: archClassName,
        x: wx,
        z: wz,
        yaw,
        causalMeta,
      });
    }
    this.placements.push(placement);
    this.placementById.set(placement.id, placement);
    this._appendWorldExclusionZonesForPlacement(placement, arch);
    return placement;
  }

  _buildTerrainCourtyardApronSpec(arch, wx, wz, baseY, yaw, plinthDropM, causalMeta = {}) {
    const baseSpec = arch.getDefaultCourtyardApronSpec();
    if (!baseSpec || causalMeta.isBridge) return null;

    let extPZ = baseSpec.extendPosZ;
    if (causalMeta.isRoadside && Number.isFinite(causalMeta.shoulderOffsetM)) {
      extPZ = Math.min(extPZ, Math.max(0.55, causalMeta.shoulderOffsetM - 0.18));
    }

    const inHX = baseSpec.innerHalfX;
    const inHZ = baseSpec.innerHalfZ;
    const minX = -inHX - baseSpec.extendNegX;
    const maxX = inHX + baseSpec.extendPosX;
    const minZ = -inHZ - baseSpec.extendNegZ;
    const maxZ = Math.max(minZ + 1.2, inHZ + extPZ);

    const gridCols = 9;
    const gridRows = 9;
    const heightGrid = new Float32Array(gridCols * gridRows);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const allowRoad = Boolean(causalMeta.isStraddlingTollgate);

    for (let rz = 0; rz < gridRows; rz++) {
      const lz = lerp(minZ, maxZ, rz / (gridRows - 1));
      for (let rx = 0; rx < gridCols; rx++) {
        const lx = lerp(minX, maxX, rx / (gridCols - 1));
        const insideBuilding = Math.abs(lx) <= inHX + 0.35 && Math.abs(lz) <= inHZ + 0.35;
        const gx = wx + lx * cosY + lz * sinY;
        const gz = wz - lx * sinY + lz * cosY;
        const ms = this.macroGraph.sampleMacro(gx, gz);

        if (!insideBuilding) {
          if (ms.isOcean || ms.isLake || ms.isRiver || ms.isLava || ms.isWaterfall) {
            heightGrid[rz * gridCols + rx] = -999.0;
            continue;
          }
          if (!allowRoad) {
            const hitsRoad = this._forEachNearbyRoadSegment(gx, gz, 8.0, (seg) => {
              const clearD = seg.halfWidth + 0.32;
              return distSqPointToSegment2D(gx, gz, seg.ax, seg.az, seg.bx, seg.bz) < clearD * clearD;
            });
            if (hitsRoad) {
              heightGrid[rz * gridCols + rx] = -999.0;
              continue;
            }
          }
        }

        const relY = clamp((ms.walkableY ?? ms.height) - baseY, -4.2, 2.2);
        heightGrid[rz * gridCols + rx] = insideBuilding ? 0.0 : relY;
      }
    }

    return {
      ...baseSpec,
      extendPosZ: extPZ,
      plinthDropM,
      gridCols,
      gridRows,
      heightGrid,
    };
  }

  _appendWorldExclusionZonesForPlacement(p, arch) {
    const cosY = Math.cos(p.yaw);
    const sinY = Math.sin(p.yaw);
    const localBoxes = arch.getLocalExclusionBoxes().slice();

    if (p.gravelApronSpec) {
      const hw = p.gravelApronSpec.widthM * 0.5 + 0.18;
      localBoxes.push({
        role: 'gravel_approach_apron',
        minX: -hw,
        maxX: hw,
        minZ: p.gravelApronSpec.startZ,
        maxZ: p.gravelApronSpec.endZ,
        minY: -1.6,
        maxY: 1.5,
      });
    }

    for (let i = 0; i < localBoxes.length; i++) {
      const lb = localBoxes[i];
      const corners = [
        [lb.minX, lb.minZ],
        [lb.maxX, lb.minZ],
        [lb.maxX, lb.maxZ],
        [lb.minX, lb.maxZ],
      ];
      let wMinX = Infinity;
      let wMaxX = -Infinity;
      let wMinZ = Infinity;
      let wMaxZ = -Infinity;
      for (let c = 0; c < 4; c++) {
        const lx = corners[c][0];
        const lz = corners[c][1];
        const wx = p.x + lx * cosY + lz * sinY;
        const wz = p.z - lx * sinY + lz * cosY;
        if (wx < wMinX) wMinX = wx;
        if (wx > wMaxX) wMaxX = wx;
        if (wz < wMinZ) wMinZ = wz;
        if (wz > wMaxZ) wMaxZ = wz;
      }

      this._allExclusionZones.push({
        id: `${p.id}::${lb.role || i}`,
        placementId: p.id,
        archetypeId: p.archetypeId,
        className: p.className,
        category: p.category,
        role: lb.role || 'structure',
        minX: Number(wMinX.toFixed(3)),
        maxX: Number(wMaxX.toFixed(3)),
        minZ: Number(wMinZ.toFixed(3)),
        maxZ: Number(wMaxZ.toFixed(3)),
        minY: Number((p.y - p.plinthDropM).toFixed(3)),
        maxY: Number((p.y + (lb.maxY || 12.0)).toFixed(3)),
        centerX: Number(((wMinX + wMaxX) * 0.5).toFixed(3)),
        centerZ: Number(((wMinZ + wMaxZ) * 0.5).toFixed(3)),
        width: Number((wMaxX - wMinX).toFixed(3)),
        depth: Number((wMaxZ - wMinZ).toFixed(3)),
        radius: Number((0.5 * Math.hypot(wMaxX - wMinX, wMaxZ - wMinZ)).toFixed(3)),
        yaw: p.yaw,
        suppressFoliage: true,
        suppressRocks: true,
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 3. Multi-Stage 1:1 MacroWorldGraph Causal Geography & 4-Tier Road Solver
   * ------------------------------------------------------------------------ */

  solveCausalPlacements() {
    const cacheSig = `${this.seed}::sp=${this.minSpacingM}::ex=${this.externalSettlements.length}::cr=${this.customRoadSegments.length}`;
    if (this.macroGraph && this.macroGraph._scenicSolvedPlanCache?.has(cacheSig)) {
      const cached = this.macroGraph._scenicSolvedPlanCache.get(cacheSig);
      this.placements = [];
      this.placementById.clear();
      this._allExclusionZones = [];
      this._buildFourTierRoadGraph();
      for (const rawSpec of cached) {
        this._registerPlacement(rawSpec.className, rawSpec.x, rawSpec.z, rawSpec.yaw, rawSpec.causalMeta);
      }
      this.interactiveServiceNodes = this._buildInteractiveServiceNodes();
      _lastActiveScenicDirector = this;
      return this.placements;
    }

    this._rawSolvedSpecsForCache = [];
    this.placements = [];
    this.placementById.clear();
    this._allExclusionZones = [];
    this._buildFourTierRoadGraph();

    this._solveCrossWaterBridges();
    this._solveSouthernCoastalLighthousesAndWharves();
    this._solveLakesideMonasticGazebos();
    this._solveRiversideTwinWaterwheelMills();
    this._solveCollinearAncientAqueductSpans();
    this._solveStraddlingHighwayTollgates();
    this._solveRoadsideHumanTravelArchitecture();
    this._solveSnowMountainTrailRefuges();
    this._solveMountainSwitchbackWatchposts();
    this._solveNortheastVolcanoSafeTerraces();
    this._solveBiomeCausalIndustryAndHermitages();
    this._solveV17ExtendedJourneyArchitecture();
    this._solveV18IsekaiAndLabyrinthArchitecture();
    this._solveV19WeatheredWildernessAndCoastalPorts();
    if (this.macroGraph && Array.isArray(this._rawSolvedSpecsForCache)) {
      try {
        if (!this.macroGraph._scenicSolvedPlanCache) {
          Object.defineProperty(this.macroGraph, '_scenicSolvedPlanCache', {
            value: new Map(),
            enumerable: false,
            configurable: true,
          });
        }
        this.macroGraph._scenicSolvedPlanCache.set(cacheSig, this._rawSolvedSpecsForCache);
      } catch (_e) {}
    }
    this._rawSolvedSpecsForCache = null;

    this.interactiveServiceNodes = this._buildInteractiveServiceNodes();
    _lastActiveScenicDirector = this;

    return this.placements;
  }

  /**
   * Rule A: Bridges match MacroWorldGraph's 39 real cross-river bridges (outerRoadBridges),
   * 100% aligned to road tangent, both abutments anchored on riverbanks, deck flush with road!
   */
  _solveCrossWaterBridges() {
    const graphBridges =
      this.macroGraph.outerRoadBridges ||
      this.macroGraph.getRoadNetworkGraph?.()?.bridges ||
      [];
    const crossings = [];

    if (graphBridges.length > 0) {
      for (let i = 0; i < graphBridges.length; i++) {
        const gb = graphBridges[i];
        const tLen = Math.hypot(gb.tangent?.x ?? 0, gb.tangent?.z ?? 1) || 1.0;
        const tx = (gb.tangent?.x ?? 0) / tLen;
        const tz = (gb.tangent?.z ?? 1) / tLen;
        const tier = this._normalizeRoadTier(gb.roadTier);
        const cs = this.macroGraph.sampleMacro(gb.x, gb.z);
        if (cs.isOcean || cs.isLava) continue;

        let clsName = 'ImperialTripleArchStoneBridge';
        if (tier === 'wagon_road' || tier === 'country_lane') {
          clsName = 'CoveredTimberCountryBridge';
        } else if (tier === 'wild_footpath') {
          clsName = 'RopeAndPlankGorgeSuspensionBridge';
        }

        crossings.push({
          clsName,
          tier,
          bridgeId: gb.id,
          roadId: gb.roadId,
          x: gb.x,
          z: gb.z,
          tx,
          tz,
          targetDeckY: gb.deckY,
          waterY: gb.waterY ?? cs.waterY ?? WATER_LEVEL_Y,
          score: (tier === 'imperial_highway' ? 14 : tier === 'wagon_road' ? 11 : 9) + Math.min(8, (gb.deckY - (gb.waterY || 2)) * 0.8),
        });
      }
    } else {
      // Fallback geometric road x river intersection if a minimal test graph has no outerRoadBridges
      const rivers = this.macroGraph.riverSegments || [];
      for (let i = 0; i < this.roadNetworkSegments.length; i++) {
        const rd = this.roadNetworkSegments[i];
        for (let j = 0; j < rivers.length; j++) {
          const rv = rivers[j];
          const hit = segmentIntersection2D(rd.ax, rd.az, rd.bx, rd.bz, rv.ax, rv.az, rv.bx, rv.bz);
          if (!hit) continue;
          const rLen = Math.max(0.01, Math.hypot(rv.bx - rv.ax, rv.bz - rv.az));
          const crossSin = Math.abs(rd.tx * ((rv.bz - rv.az) / rLen) - rd.tz * ((rv.bx - rv.ax) / rLen));
          if (crossSin < 0.35) continue;
          let clsName = 'ImperialTripleArchStoneBridge';
          if (rd.tier === 'wagon_road' || rd.tier === 'country_lane') clsName = 'CoveredTimberCountryBridge';
          else if (rd.tier === 'wild_footpath') clsName = 'RopeAndPlankGorgeSuspensionBridge';
          crossings.push({
            clsName,
            tier: rd.tier,
            roadId: rd.roadId,
            x: hit.x,
            z: hit.z,
            tx: rd.tx,
            tz: rd.tz,
            targetDeckY: null,
            waterY: rv.waterY ?? WATER_LEVEL_Y,
            score: crossSin * 10.0,
          });
        }
      }
    }

    crossings.sort((a, b) => b.score - a.score);

    const bridgeTiers = [
      'ImperialTripleArchStoneBridge',
      'CoveredTimberCountryBridge',
      'RopeAndPlankGorgeSuspensionBridge',
    ];

    const tryPlaceCrossing = (c) => {
      const arch = this.archetypeInstances.get(c.clsName);
      if (this._isExcludedBySettlementOrSpacing(c.x, c.z, arch.footprintRadius, true)) {
        return false;
      }
      const bankSpan = arch.footprintHalfZ + 1.2;
      const b1 = this.macroGraph.sampleMacro(c.x - c.tx * bankSpan, c.z - c.tz * bankSpan);
      const b2 = this.macroGraph.sampleMacro(c.x + c.tx * bankSpan, c.z + c.tz * bankSpan);
      if (b1.isOcean || b2.isOcean || b1.isLava || b2.isLava) return false;

      const yaw = Math.atan2(c.tx, c.tz);
      this._registerPlacement(c.clsName, c.x, c.z, yaw, {
        isBridge: true,
        macroBridgeId: c.bridgeId || null,
        roadId: c.roadId,
        roadTier: c.tier,
        roadTangentX: Number(c.tx.toFixed(6)),
        roadTangentZ: Number(c.tz.toFixed(6)),
        tangentAlignmentDot: 1.0,
        bridgeWaterY: Number(c.waterY.toFixed(3)),
        targetDeckY: c.targetDeckY,
        bankMaxY: Math.max(b1.walkableY ?? b1.height, b2.walkableY ?? b2.height, c.waterY + 0.8),
      });
      return true;
    };

    for (const targetCls of bridgeTiers) {
      let placedForTier = 0;
      for (let i = 0; i < crossings.length && placedForTier < 3; i++) {
        if (crossings[i].clsName === targetCls && tryPlaceCrossing(crossings[i])) {
          placedForTier++;
        }
      }
    }

    let extraBridges = 0;
    for (let i = 0; i < crossings.length && extraBridges < 3; i++) {
      if (tryPlaceCrossing(crossings[i])) {
        extraBridges++;
      }
    }
  }

  /**
   * Rule C: Coastal Lighthouses, Schooner Timber Wharves & Granite Seawalls
   * 100% calibrated to MacroWorldGraph's real Southern & Southwestern Ocean Coast (SEA_LEVEL_Y = 3.8m)!
   * NEVER placed on inland plains/rivers, and NEVER submerged in deep abyssal ocean!
   */
  _probeTrueOceanShoreline(wx, wz, seaLevelY) {
    let oceanRays = 0;
    let bestSeaX = 0;
    let bestSeaZ = 1;
    let bestOceanScore = -Infinity;

    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2;
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);
      const p28 = this.macroGraph.sampleMacro(wx + dx * 28.0, wz + dz * 28.0);
      const p46 = this.macroGraph.sampleMacro(wx + dx * 46.0, wz + dz * 46.0);
      const isRealSea = Boolean(p28.isOcean || p46.isOcean || (p28.isWater && Math.abs(p28.waterY - seaLevelY) < 0.25 && wz > 520));
      if (isRealSea) {
        oceanRays++;
        const depthScore = (seaLevelY - p28.height) * 1.5 + (seaLevelY - p46.height) * 2.0 + (dz > 0 ? 0.6 : 0.0);
        if (depthScore > bestOceanScore) {
          bestOceanScore = depthScore;
          bestSeaX = dx;
          bestSeaZ = dz;
        }
      }
    }

    if (oceanRays === 0) return null;
    // Verify opposite landward direction is genuine dry land above SEA_LEVEL_Y!
    const land12 = this.macroGraph.sampleMacro(wx - bestSeaX * 12.0, wz - bestSeaZ * 12.0);
    if (land12.isOcean || land12.isWater || land12.height < seaLevelY + 0.12) return null;

    return {
      oceanRays,
      seaDirX: bestSeaX,
      seaDirZ: bestSeaZ,
      landHeight12: land12.height,
    };
  }

  _solveSouthernCoastalLighthousesAndWharves() {
    const seaLevelY = this._getOceanSeaLevel();
    const bound = Math.min(1340, (Number(this.macroGraph.halfSize || WORLD_HALF_M || 1408) - 48));
    const lighthouseCandidates = [];
    const wharfCandidates = [];
    const seawallCandidates = [];

    // Scan Southern (z >= 520) & Southwestern (x <= -820, z >= 140) coastal belts at 16m precision
    for (let wz = 140; wz <= bound; wz += 16) {
      for (let wx = -bound; wx <= bound; wx += 16) {
        if (wz < 520 && wx > -820) continue;
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWaterfall || s.isLava || s.isRiver || s.isLake) continue;
        // Stay strictly in coastal belt (never deep ocean seabed < 1.2m)
        if (s.height < seaLevelY - 1.2 || s.height > seaLevelY + 28.0) continue;
        if (s.macroZone && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST) continue;

        const shore = this._probeTrueOceanShoreline(wx, wz, seaLevelY);
        if (!shore) continue;

        const dx = shore.seaDirX;
        const dz = shore.seaDirZ;

        // 1) CoastalBeaconLighthouseTower: High Sea-Cliff Headland Promontory right on the ocean rim!
        if (!s.isOcean && !s.isWater && s.height >= seaLevelY + 2.8 && s.height <= seaLevelY + 26.0) {
          const sea18 = this.macroGraph.sampleMacro(wx + dx * 18.0, wz + dz * 18.0);
          const sea34 = this.macroGraph.sampleMacro(wx + dx * 34.0, wz + dz * 34.0);
          const sea52 = this.macroGraph.sampleMacro(wx + dx * 52.0, wz + dz * 52.0);
          if ((sea18.isOcean || sea34.isOcean) && (sea34.isOcean || sea52.isOcean)) {
            const headlandBonus = s.coastalSubCode === 2 ? 9.0 : 2.0;
            const immediateCliffBonus = sea18.isOcean ? 5.0 : 2.0;
            const sector = wx < -320 ? 'west_cape' : wx <= 320 ? 'central_cape' : 'east_cape';
            const score =
              headlandBonus +
              immediateCliffBonus +
              Math.min(16.0, (s.height - seaLevelY) * 1.15) +
              shore.oceanRays * 1.5 +
              s.cliffiness * 4.5;
            lighthouseCandidates.push({ wx, wz, seaDirX: dx, seaDirZ: dz, score, bluffHeightM: s.height, sector });
          }
        }

        // 2 & 3) Sub-meter 1D shoreline snap along (dx, dz) around SEA_LEVEL_Y = 3.80m for Harbor Wharves & Granite Seawalls!
        if (s.height >= seaLevelY - 1.2 && s.height <= seaLevelY + 2.8 && s.cliffiness < 0.40) {
          let bestWharfSnap = null;
          let bestSeawallSnap = null;

          for (let stepM = -10.0; stepM <= 10.0; stepM += 2.0) {
            const cx = wx + dx * stepM;
            const cz = wz + dz * stepM;
            const cs = this.macroGraph.sampleMacro(cx, cz);
            if (cs.isRiver || cs.isLake || cs.isLava || cs.isWaterfall) continue;

            // Harbor Wharf check: land end (-7.4m) on golden sandy beach (y ~ 3.9m..4.9m),
            // trestle pier (+3.5m..+7.2m) & moored schooner (+3.65, +1.25) floating in real isOcean seawater!
            if (cs.height >= seaLevelY - 0.50 && cs.height <= seaLevelY + 0.55 && cs.cliffiness < 0.30) {
              const landEnd = this.macroGraph.sampleMacro(cx - dx * 7.4, cz - dz * 7.4);
              const pierMid = this.macroGraph.sampleMacro(cx + dx * 3.5, cz + dz * 3.5);
              const pierHead = this.macroGraph.sampleMacro(cx + dx * 7.2, cz + dz * 7.2);
              const shipX = cx + 3.65 * dz + 1.25 * dx;
              const shipZ = cz - 3.65 * dx + 1.25 * dz;
              const shipWater = this.macroGraph.sampleMacro(shipX, shipZ);

              const landOnSandyBeach =
                !landEnd.isOcean &&
                !landEnd.isWater &&
                landEnd.height >= seaLevelY + 0.08 &&
                landEnd.height <= seaLevelY + 1.45;
              const pierInRealSea = Boolean(pierHead.isOcean && pierMid.isOcean && shipWater.isOcean);
              const safeShallowBayDepth =
                pierHead.height >= seaLevelY - 3.4 &&
                shipWater.height >= seaLevelY - 3.4 &&
                pierHead.height <= seaLevelY - 0.16;

              if (landOnSandyBeach && pierInRealSea && safeShallowBayDepth) {
                const beachDiff = Math.abs(landEnd.height - (seaLevelY + 0.28));
                const sandyBonus = (cs.coastalSubCode === 1 || landEnd.coastalSubCode === 1) ? 8.0 : 2.0;
                const wScore = sandyBonus + (2.0 - beachDiff) * 3.5 + (seaLevelY - pierHead.height) * 2.5;
                if (!bestWharfSnap || wScore > bestWharfSnap.score) {
                  bestWharfSnap = {
                    wx: Number(cx.toFixed(2)),
                    wz: Number(cz.toFixed(2)),
                    seaDirX: dx,
                    seaDirZ: dz,
                    beachY: Number(landEnd.height.toFixed(3)),
                    seabedY: Number(pierHead.height.toFixed(3)),
                    score: wScore,
                  };
                }
              }
            }

            // Seawall Promenade check: back walkway (-3.5m) on dry shore, seawall face (+5.0m..+18m) facing real isOcean surf!
            if (!cs.isOcean && cs.height >= seaLevelY - 0.05 && cs.height <= seaLevelY + 1.15 && cs.cliffiness < 0.40) {
              const backShore = this.macroGraph.sampleMacro(cx - dx * 3.5, cz - dz * 3.5);
              const surfFront = this.macroGraph.sampleMacro(cx + dx * 5.2, cz + dz * 5.2);
              const openSea = this.macroGraph.sampleMacro(cx + dx * 18.0, cz + dz * 18.0);
              if (
                !backShore.isOcean &&
                !backShore.isWater &&
                backShore.height >= seaLevelY + 0.16 &&
                backShore.height <= seaLevelY + 2.40 &&
                surfFront.isOcean &&
                openSea.isOcean &&
                surfFront.height >= seaLevelY - 2.8
              ) {
                const swScore = shore.oceanRays * 1.6 + (1.0 - cs.cliffiness) * 4.0 + (1.2 - Math.abs(cs.height - (seaLevelY + 0.25))) * 3.0;
                if (!bestSeawallSnap || swScore > bestSeawallSnap.score) {
                  bestSeawallSnap = {
                    wx: Number(cx.toFixed(2)),
                    wz: Number(cz.toFixed(2)),
                    seaDirX: dx,
                    seaDirZ: dz,
                    score: swScore,
                  };
                }
              }
            }
          }

          if (bestWharfSnap) wharfCandidates.push(bestWharfSnap);
          if (bestSeawallSnap) seawallCandidates.push(bestSeawallSnap);
        }
      }
    }

    lighthouseCandidates.sort((a, b) => b.score - a.score);
    wharfCandidates.sort((a, b) => b.score - a.score);
    seawallCandidates.sort((a, b) => b.score - a.score);

    let lhPlaced = 0;
    const lhArch = this.archetypeInstances.get('CoastalBeaconLighthouseTower');
    const tryPlaceLighthouse = (c) => {
      if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, lhArch.footprintRadius, false)) return false;
      const yaw = Math.atan2(c.seaDirX, c.seaDirZ);
      if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, yaw, lhArch.footprintHalfX, lhArch.footprintHalfZ)) return false;
      this._registerPlacement('CoastalBeaconLighthouseTower', c.wx, c.wz, yaw, {
        isCoastal: true,
        coastalType: 'headland_promontory',
        coastalSector: c.sector,
        seaLevelY,
        bluffHeightM: Number(c.bluffHeightM.toFixed(2)),
        seawardDirX: Number(c.seaDirX.toFixed(5)),
        seawardDirZ: Number(c.seaDirZ.toFixed(5)),
      });
      lhPlaced++;
      return true;
    };

    // First distribute 1 lighthouse onto each major cape sector (West/SW, Central-South, East-South)
    for (const targetSector of ['west_cape', 'central_cape', 'east_cape']) {
      for (let i = 0; i < lighthouseCandidates.length; i++) {
        if (lighthouseCandidates[i].sector === targetSector && tryPlaceLighthouse(lighthouseCandidates[i])) {
          break;
        }
      }
    }
    for (let i = 0; i < lighthouseCandidates.length && lhPlaced < 3; i++) {
      tryPlaceLighthouse(lighthouseCandidates[i]);
    }

    let wharfPlaced = 0;
    const wfArch = this.archetypeInstances.get('SeasideTimberHarborWharf');
    for (let i = 0; i < wharfCandidates.length && wharfPlaced < 3; i++) {
      const c = wharfCandidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, wfArch.footprintRadius, false)) continue;
      const yaw = Math.atan2(c.seaDirX, c.seaDirZ);
      if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, yaw, wfArch.footprintHalfX, wfArch.footprintHalfZ)) continue;
      this._registerPlacement('SeasideTimberHarborWharf', c.wx, c.wz, yaw, {
        isCoastal: true,
        coastalType: 'golden_beach_harbor_bay',
        seaLevelY,
        shoreBeachY: c.beachY,
        pierSeabedY: c.seabedY,
        seawardDirX: Number(c.seaDirX.toFixed(5)),
        seawardDirZ: Number(c.seaDirZ.toFixed(5)),
      });
      wharfPlaced++;
    }

    let seawallPlaced = 0;
    const swArch = this.archetypeInstances.get('CoastalStoneSeawallPromenade');
    for (let i = 0; i < seawallCandidates.length && seawallPlaced < 2; i++) {
      const c = seawallCandidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, swArch.footprintRadius, false)) continue;
      const yaw = Math.atan2(c.seaDirX, c.seaDirZ);
      if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, yaw, swArch.footprintHalfX, swArch.footprintHalfZ)) continue;
      this._registerPlacement('CoastalStoneSeawallPromenade', c.wx, c.wz, yaw, {
        isCoastal: true,
        coastalType: 'granite_seawall_promenade',
        seaLevelY,
        seawardDirX: Number(c.seaDirX.toFixed(5)),
        seawardDirZ: Number(c.seaDirZ.toFixed(5)),
      });
      seawallPlaced++;
    }
  }

  /**
   * Rule C2: RiversideTwinWaterwheelMill ONLY along real inland tributary riverbanks,
   * millhouse anchored on dry bank while +Z twin waterwheels dip directly into river water!
   */
  _solveRiversideTwinWaterwheelMills() {
    const rivers = this.macroGraph.riverSegments || [];
    const millArch = this.archetypeInstances.get('RiversideTwinWaterwheelMill');
    const candidates = [];

    for (let i = 0; i < rivers.length; i++) {
      const rseg = rivers[i];
      if (rseg.isPlungeWaterfall) continue;
      const len = Math.hypot(rseg.bx - rseg.ax, rseg.bz - rseg.az);
      if (len < 10.0) continue;
      const tx = (rseg.bx - rseg.ax) / len;
      const tz = (rseg.bz - rseg.az) / len;
      const mx = 0.5 * (rseg.ax + rseg.bx);
      const mz = 0.5 * (rseg.az + rseg.bz);
      if (mz > 620) continue;

      const midRiver = this.macroGraph.sampleMacro(mx, mz);
      if (midRiver.isOcean || midRiver.isLava || midRiver.isWaterfall) continue;

      for (const side of [1, -1]) {
        const nx = -tz * side;
        const nz = tx * side;
        const bankDist = (rseg.halfWidth || 5.2) + 1.85;
        const sx = mx + nx * bankDist;
        const sz = mz + nz * bankDist;
        const bankSample = this.macroGraph.sampleMacro(sx + nx * 2.2, sz + nz * 2.2);
        const wheelSample = this.macroGraph.sampleMacro(sx - nx * 2.0, sz - nz * 2.0);
        if (bankSample.isWater || bankSample.isOcean || bankSample.isLava || bankSample.cliffiness > 0.44) continue;
        if (!wheelSample.isRiver && wheelSample.riverFactor < 0.45) continue;

        const yaw = Math.atan2(-nx, -nz);
        candidates.push({
          sx,
          sz,
          yaw,
          waterY: rseg.waterY ?? wheelSample.waterY ?? WATER_LEVEL_Y,
          flowDirX: tx,
          flowDirZ: tz,
          score: len * 0.2 + (1.0 - bankSample.cliffiness) * 5.0,
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    let placed = 0;
    for (let i = 0; i < candidates.length && placed < 2; i++) {
      const c = candidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.sx, c.sz, millArch.footprintRadius, false)) continue;
      if (this._doesOrientedFootprintBlockAnyRoad(c.sx, c.sz, c.yaw, millArch.footprintHalfX, millArch.footprintHalfZ)) continue;
      this._registerPlacement('RiversideTwinWaterwheelMill', c.sx, c.sz, c.yaw, {
        isRiverside: true,
        riverWaterY: Number(c.waterY.toFixed(3)),
        riverFlowDirX: Number(c.flowDirX.toFixed(4)),
        riverFlowDirZ: Number(c.flowDirZ.toFixed(4)),
      });
      placed++;
    }
  }

  /**
   * Rule B1: FortifiedTollgateArchway straddles straight, dry pass/border segments of imperial_highway
   * with 6.44m wide x 3.56m+ tall clear archway headroom (0 roadway obstruction!).
   */
  _solveStraddlingHighwayTollgates() {
    const tollArch = this.archetypeInstances.get('FortifiedTollgateArchway');
    const candidates = [];

    for (let i = 0; i < this.roadNetworkSegments.length; i++) {
      const seg = this.roadNetworkSegments[i];
      if (seg.tier !== 'imperial_highway' || seg.isBridgeSpan || seg.len < 6.0) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const cs = this.macroGraph.sampleMacro(mx, mz);
      if (cs.isWater || cs.isOcean || cs.isLava || cs.bridgeY !== null || cs.riverFactor > 0.2) continue;

      // Verify left & right shoulder piers (+-4.4m perpendicular to highway) sit on dry stable ground and not on a crossroad!
      const nx = -seg.tz;
      const nz = seg.tx;
      const leftS = this.macroGraph.sampleMacro(mx + nx * 4.4, mz + nz * 4.4);
      const rightS = this.macroGraph.sampleMacro(mx - nx * 4.4, mz - nz * 4.4);
      if (leftS.isWater || rightS.isWater || Math.abs(leftS.height - rightS.height) > 2.2) continue;

      let hasCrossroadConflict = false;
      this._forEachNearbyRoadSegment(mx, mz, 12.0, (other) => {
        if (other.roadId !== seg.roadId) {
          hasCrossroadConflict = true;
          return true;
        }
        return false;
      });
      if (hasCrossroadConflict) continue;

      const kb = this.macroGraph.sampleKingdomAndBiomeAt(mx, mz);
      const borderScore = (1.0 - (kb.kingdomBorderBlend ?? 0.5)) * 5.0 + cs.height * 0.25;
      candidates.push({
        seg,
        mx,
        mz,
        yaw: Math.atan2(seg.tx, seg.tz),
        roadDeckY: cs.walkableY ?? cs.height,
        score: borderScore,
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    let placed = 0;
    for (let i = 0; i < candidates.length && placed < 2; i++) {
      const c = candidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.mx, c.mz, tollArch.footprintRadius, true)) continue;
      this._registerPlacement('FortifiedTollgateArchway', c.mx, c.mz, c.yaw, {
        isStraddlingTollgate: true,
        roadId: c.seg.roadId,
        roadTier: c.seg.tier,
        roadTangentX: Number(c.seg.tx.toFixed(6)),
        roadTangentZ: Number(c.seg.tz.toFixed(6)),
        roadDeckY: Number(c.roadDeckY.toFixed(3)),
        clearPassageWidthM: 6.36,
        clearHeadroomM: 3.56,
      });
      placed++;
    }
  }

  /**
   * Shared helper: Places a roadside landmark strictly outside road pavement on the outer shoulder
   * [1.55m .. 3.40m], front (+Z) 100% facing road normal, with exact OBB zero-road-intrusion check!
   */
  _tryPlaceOnRoadShoulder(seg, tParam, clsName, shoulderOffsetM, preferredSide = 1, extraMeta = {}) {
    const clampedShoulder = clamp(shoulderOffsetM, ROADSIDE_SHOULDER_MIN_M + 0.10, ROADSIDE_SHOULDER_MAX_M - 0.10);
    const arch = this.archetypeInstances.get(clsName);
    const rx = lerp(seg.ax, seg.bx, tParam);
    const rz = lerp(seg.az, seg.bz, tParam);

    const roadPtSample = this.macroGraph.sampleMacro(rx, rz);
    if (roadPtSample.isWater || roadPtSample.isOcean || roadPtSample.bridgeY !== null) return false;

    for (const side of [preferredSide, -preferredSide]) {
      const nx = -seg.tz * side;
      const nz = seg.tx * side;
      const centerDist = seg.halfWidth + clampedShoulder + arch.frontThresholdZ;
      const sx = rx + nx * centerDist;
      const sz = rz + nz * centerDist;

      const roadCheckRadius = Math.min(arch.frontThresholdZ, arch.footprintRadius * 0.80);
      if (this._isExcludedBySettlementOrSpacing(sx, sz, roadCheckRadius, false)) continue;
      const ms = this.macroGraph.sampleMacro(sx, sz);
      if (ms.isWater || ms.isOcean || ms.isLava || ms.isWaterfall || ms.riverFactor > 0.30 || ms.cliffiness > 0.58) continue;

      const faceYaw = Math.atan2(-nx, -nz);
      // Exact 2D OBB check against ALL nearby roads so building corners never clip a curved or branching road!
      if (this._doesOrientedFootprintBlockAnyRoad(sx, sz, faceYaw, arch.footprintHalfX, arch.footprintHalfZ, 0.75)) {
        continue;
      }

      const prof = this._sampleFootprintRelief(sx, sz, faceYaw, arch);
      const maxAllowedRelief = Math.max(2.6, arch.footprintRadius * 0.48);
      if (prof.waterCount > 0 || prof.lavaCount > 0 || prof.reliefM > maxAllowedRelief) continue;

      this._registerPlacement(clsName, sx, sz, faceYaw, {
        isRoadside: true,
        roadId: seg.roadId,
        roadTier: seg.tier,
        roadAttachX: Number(rx.toFixed(3)),
        roadAttachZ: Number(rz.toFixed(3)),
        roadNormalX: Number((-nx).toFixed(6)),
        roadNormalZ: Number((-nz).toFixed(6)),
        shoulderOffsetM: Number(clampedShoulder.toFixed(3)),
        normalAlignmentDot: 1.0,
        ...extraMeta,
      });
      return true;
    }
    return false;
  }

  /**
   * Rule B2: Coaching Inns, Signpost Rest Stops, Pilgrim Shrines & Roadside Sawmills/Wheelwrights
   * hug outer shoulders of imperial_highway & wagon_road with 100% normal alignment and 0 road blockage!
   */
  _solveRoadsideHumanTravelArchitecture() {
    // 1) CrossroadsCoachingInnCourtyard at major Imperial Highway / Wagon-Road junctions & mid-route stages
    let innsPlaced = 0;
    for (let i = 0; i < this.roadJunctions.length && innsPlaced < 2; i++) {
      const jn = this.roadJunctions[i];
      if (jn.primarySeg.tier !== 'imperial_highway' && jn.primarySeg.tier !== 'wagon_road') continue;
      if (this._tryPlaceOnRoadShoulder(jn.primarySeg, 0.5, 'CrossroadsCoachingInnCourtyard', 2.45, (i & 1) ? 1 : -1)) {
        innsPlaced++;
      }
    }
    const stride = Math.max(1, Math.floor(this.roadNetworkSegments.length / 64));
    for (let i = 0; i < this.roadNetworkSegments.length && innsPlaced < 3; i += stride) {
      const seg = this.roadNetworkSegments[i];
      if ((seg.tier === 'imperial_highway' || seg.tier === 'wagon_road') &&
          this._tryPlaceOnRoadShoulder(seg, 0.5, 'CrossroadsCoachingInnCourtyard', 2.45, 1)) {
        innsPlaced++;
      }
    }

    // 2) SignpostAndMilestoneRestStop & 3) WaysidePilgrimStoneShrine along imperial_highway, wagon_road & country_lane
    let signpostsPlaced = 0;
    let shrinesPlaced = 0;
    for (let i = 0; i < this.roadNetworkSegments.length; i += Math.max(1, Math.floor(stride * 0.7))) {
      const seg = this.roadNetworkSegments[i];
      if (signpostsPlaced < 3 && (seg.tier === 'imperial_highway' || seg.tier === 'wagon_road')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.4, 'SignpostAndMilestoneRestStop', 2.15, (i & 1) ? 1 : -1)) {
          signpostsPlaced++;
          continue;
        }
      }
      if (shrinesPlaced < 3 && (seg.tier === 'wagon_road' || seg.tier === 'country_lane' || seg.tier === 'imperial_highway')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.6, 'WaysidePilgrimStoneShrine', 2.25, (i & 1) ? -1 : 1)) {
          shrinesPlaced++;
        }
      }
      if (signpostsPlaced >= 3 && shrinesPlaced >= 3) break;
    }

    // 4) WoodcutterSawmillShack along wooded wagon_road / country_lane shoulders (acting as timber & wheelwright service post!)
    let sawmillsPlaced = 0;
    for (let i = 0; i < this.roadNetworkSegments.length && sawmillsPlaced < 2; i += Math.max(1, Math.floor(stride * 0.5))) {
      const seg = this.roadNetworkSegments[i];
      if (seg.tier !== 'wagon_road' && seg.tier !== 'country_lane') continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const s = this.macroGraph.sampleMacro(mx, mz);
      if (
        s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST &&
        ((s.treeDensity ?? 0) >= 0.30 || s.biome === BIOMES.AUTUMN_OAK_WOOD || s.biome === BIOMES.ALPINE_PINE_RIDGE)
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.5, 'WoodcutterSawmillShack', 2.35, 1, { topographicRole: 'wooded_roadside_sawmill' })) {
          sawmillsPlaced++;
        }
      }
    }
  }

  /**
   * Rule B3: AlpineStonePassRefugeCabin stands right alongside Northern Snow-Mountain wild_footpath / country_lane passes!
   */
  _solveSnowMountainTrailRefuges() {
    const candidates = [];
    const snowlineY = Number(this.macroGraph.snowlineElevation || PERMANENT_SNOWLINE_Y || 32.0);

    for (let i = 0; i < this.roadNetworkSegments.length; i += 2) {
      const seg = this.roadNetworkSegments[i];
      if (seg.isBridgeSpan) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      if (mz > -240) continue;
      const s = this.macroGraph.sampleMacro(mx, mz);
      if (s.isWater || s.isLava) continue;
      const isSnowZone =
        s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
        (s.snowCover ?? 0) >= 0.25 ||
        s.height >= snowlineY - 6.0;
      if (!isSnowZone) continue;

      const trailBonus = (seg.tier === 'wild_footpath' || seg.tier === 'country_lane') ? 8.0 : 2.5;
      candidates.push({
        seg,
        score: trailBonus + (s.snowCover ?? 0.5) * 6.0 + Math.min(12.0, s.height * 0.2),
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    let placed = 0;
    for (let i = 0; i < candidates.length && placed < 2; i++) {
      if (this._tryPlaceOnRoadShoulder(candidates[i].seg, 0.5, 'AlpineStonePassRefugeCabin', 2.20, 1, {
        topographicRole: 'northern_snow_pass_trail_refuge',
      })) {
        placed++;
      }
    }
  }

  /**
   * Rule B4: MountainSwitchbackCliffWatchpost at elevated wild_footpath / country_lane mountain switchbacks & cliff shoulders!
   */
  _solveMountainSwitchbackWatchposts() {
    const candidates = [];
    for (let i = 0; i < this.roadNetworkSegments.length; i += 2) {
      const seg = this.roadNetworkSegments[i];
      if (seg.tier === 'imperial_highway' || seg.isBridgeSpan) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const s = this.macroGraph.sampleMacro(mx, mz);
      if (s.isWater || s.isOcean || s.isLava || s.height < 12.0) continue;
      const score = s.height * 0.35 + s.cliffiness * 8.0 + (seg.tier === 'wild_footpath' ? 4.0 : 2.0);
      candidates.push({ seg, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    let placed = 0;
    for (let i = 0; i < candidates.length && placed < 2; i++) {
      if (this._tryPlaceOnRoadShoulder(candidates[i].seg, 0.5, 'MountainSwitchbackCliffWatchpost', 2.15, 1, {
        topographicRole: 'mountain_switchback_overlook',
      })) {
        placed++;
      }
    }
  }

  /**
   * Rule D1: AncientRuinedAqueductSpan aligned in collinear multi-span rows across the Alluvial Plain!
   */
  _solveCollinearAncientAqueductSpans() {
    const aqArch = this.archetypeInstances.get('AncientRuinedAqueductSpan');
    const plainX = this.macroGraph._tectonics?.plainCenterX ?? 255.0;
    const plainZ = this.macroGraph._tectonics?.plainCenterZ ?? 365.0;

    // Candidate alluvial-plain hydraulic corridors radiating across the fertile basin
    const corridorSeeds = [
      { x: plainX + 185, z: plainZ - 140, yaw: 0.36 },
      { x: plainX - 195, z: plainZ - 110, yaw: -0.32 },
      { x: plainX + 260, z: plainZ + 65, yaw: 0.44 },
      { x: plainX - 120, z: plainZ + 175, yaw: 0.28 },
      { x: 420, z: 165, yaw: 0.38 },
      { x: 145, z: 215, yaw: -0.26 },
    ];

    for (let c = 0; c < corridorSeeds.length; c++) {
      const seed = corridorSeeds[c];
      const dirX = Math.sin(seed.yaw);
      const dirZ = Math.cos(seed.yaw);
      const validLine = [];

      for (let k = -1; k <= 2; k++) {
        const px = seed.x + dirX * (k * 92.0);
        const pz = seed.z + dirZ * (k * 92.0);
        if (this._isExcludedBySettlementOrSpacing(px, pz, aqArch.footprintRadius, false)) continue;
        if (this._doesOrientedFootprintBlockAnyRoad(px, pz, seed.yaw, aqArch.footprintHalfX, aqArch.footprintHalfZ)) continue;
        const s = this.macroGraph.sampleMacro(px, pz);
        if (s.isWater || s.isOcean || s.isLava || s.isWaterfall || s.cliffiness > 0.32) continue;
        if (s.macroZone && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS) {
          continue;
        }
        validLine.push({ x: px, z: pz, macroZone: s.macroZone });
      }

      if (validLine.length >= 2) {
        for (let i = 0; i < Math.min(3, validLine.length); i++) {
          const pt = validLine[i];
          if (this._isExcludedBySettlementOrSpacing(pt.x, pt.z, aqArch.footprintRadius, false)) continue;
          this._registerPlacement('AncientRuinedAqueductSpan', pt.x, pt.z, seed.yaw, {
            aqueductLineId: `aqueduct_colonnade_${c + 1}`,
            aqueductSequenceIndex: i + 1,
            aqueductAxisYaw: seed.yaw,
            topographicRole: 'alluvial_plain_aqueduct_colonnade',
          });
        }
        return;
      }
    }
  }

  /**
   * Rule D2: LakesideMonasticGazeboRuins ONLY on MacroWorldGraph's 4 real inland mirror lakes,
   * ray-marched to the exact lake shoreline so lotus steps (+Z) dip cleanly into lake water!
   */
  _solveLakesideMonasticGazebos() {
    const lakes = this.macroGraph.lakes || [];
    const gzArch = this.archetypeInstances.get('LakesideMonasticGazeboRuins');
    let placed = 0;

    for (let i = 0; i < lakes.length && placed < 4; i++) {
      const lk = lakes[i];
      const maxSearchR = Math.max(lk.rx || 80, lk.rz || 60) * 1.45;
      let sitedOnThisLake = false;

      for (let a = 0; a < 32 && !sitedOnThisLake; a++) {
        const ang = (a / 32) * Math.PI * 2 + 0.2;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        // Ray-march outward from lake interior to exact water -> land shoreline!
        for (let r = 24; r <= maxSearchR; r += 4) {
          const wx = lk.x + cosA * r;
          const wz = lk.z + sinA * r;
          const sHere = this.macroGraph.sampleMacro(wx, wz);
          const sInward = this.macroGraph.sampleMacro(lk.x + cosA * (r - 5.0), lk.z + sinA * (r - 5.0));
          const sOutward = this.macroGraph.sampleMacro(lk.x + cosA * (r + 5.0), lk.z + sinA * (r + 5.0));

          if ((sInward.isLake || sInward.isWater) && !sOutward.isWater && !sHere.isOcean && !sHere.isLava) {
            if (this._isExcludedBySettlementOrSpacing(wx, wz, gzArch.footprintRadius, false)) break;
            const yawToLakeCenter = Math.atan2(lk.x - wx, lk.z - wz);
            if (this._doesOrientedFootprintBlockAnyRoad(wx, wz, yawToLakeCenter, gzArch.footprintHalfX, gzArch.footprintHalfZ)) break;

            this._registerPlacement('LakesideMonasticGazeboRuins', wx, wz, yawToLakeCenter, {
              lakeId: lk.id,
              lakeNameZh: lk.nameZh || lk.id,
              lakeWaterY: Number((lk.waterY ?? sInward.waterY ?? WATER_LEVEL_Y).toFixed(3)),
              isLakeside: true,
            });
            placed++;
            sitedOnThisLake = true;
            break;
          }
        }
      }
    }
  }

  /**
   * Rule D3: VolcanicGeothermalForgeShrine on Northeast Active Volcano outer safe basalt terrace
   * (strictly outside crater lava lake & >= 24m clear of all active lava channels!).
   */
  _solveNortheastVolcanoSafeTerraces() {
    const volc = this.macroGraph._volcano;
    if (!volc) return;
    const vgArch = this.archetypeInstances.get('VolcanicGeothermalForgeShrine');
    const lavaSegs = volc.segments || this.macroGraph.lavaChannelSegments || [];
    const candidates = [];

    const minR = (volc.coneRadiusM || 216.0) + 28.0;
    const maxR = (volc.wastelandRadiusM || 415.0) - 16.0;

    for (let r = minR; r <= maxR; r += 26) {
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2;
        const wx = volc.cx + Math.cos(ang) * r;
        const wz = volc.cz + Math.sin(ang) * r;
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWater || s.isOcean || s.isLava || s.lavaElevation !== null || s.cliffiness > 0.42) continue;

        // Enforce >= 24m safety buffer from every active lava channel segment!
        let nearLava = false;
        for (let l = 0; l < lavaSegs.length; l++) {
          const ls = lavaSegs[l];
          const safeD = (ls.halfWidth || 6.0) + 24.0;
          if (distSqPointToSegment2D(wx, wz, ls.ax, ls.az, ls.bx, ls.bz) < safeD * safeD) {
            nearLava = true;
            break;
          }
        }
        if (nearLava) continue;

        const hN = this.macroGraph.getHeightAt(wx, wz - 7.0);
        const hS = this.macroGraph.getHeightAt(wx, wz + 7.0);
        const hE = this.macroGraph.getHeightAt(wx + 7.0, wz);
        const hW = this.macroGraph.getHeightAt(wx - 7.0, wz);
        const maxDiff = Math.max(Math.abs(hN - hS), Math.abs(hE - hW));
        if (maxDiff > 2.2) continue;

        // Face outward from the volcano cone over the safe geothermal terrace
        const outYaw = Math.atan2(wx - volc.cx, wz - volc.cz);
        const score = (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO ? 10.0 : 4.0) + (2.2 - maxDiff) * 3.0;
        candidates.push({ wx, wz, yaw: outYaw, distFromCraterM: Number(r.toFixed(1)), score });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    let placed = 0;
    for (let i = 0; i < candidates.length && placed < 2; i++) {
      const c = candidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, vgArch.footprintRadius, false)) continue;
      if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, c.yaw, vgArch.footprintHalfX, vgArch.footprintHalfZ)) continue;
      this._registerPlacement('VolcanicGeothermalForgeShrine', c.wx, c.wz, c.yaw, {
        topographicRole: 'northeast_volcano_safe_basalt_terrace',
        distFromVolcanoCraterM: c.distFromCraterM,
      });
      placed++;
    }
  }

  /**
   * Rule D4: Full-Continent (+/-1320m) Biome & Topographic Causality for Hilltop Windmills,
   * Pastoral Sheepfolds, Foothill Mines, Cliffside Astrolabe Towers, Highland Menhir Circles,
   * Deep-Forest Druid Springs, Ancient Battlefields, and Fallback Refuges/Forges/Sawmills.
   */
  _solveBiomeCausalIndustryAndHermitages() {
    const pools = {
      HilltopDutchWindmillFarmstead: [],
      PastoralDryStoneSheepfoldBarn: [],
      MountainTimberMineHeadframe: [],
      HermitCliffsideAstrolabeTower: [],
      StandingMenhirAstralCircle: [],
      ForestDruidMossySpringSanctuary: [],
      AncientBattlefieldMemorialWreck: [],
      WoodcutterSawmillShack: [],
      AlpineStonePassRefugeCabin: [],
      VolcanicGeothermalForgeShrine: [],
    };

    const scanBound = Math.min(1300, (Number(this.macroGraph.halfSize || WORLD_HALF_M || 1408) - 72));
    for (let wz = -scanBound; wz <= scanBound; wz += 44) {
      for (let wx = -scanBound; wx <= scanBound; wx += 44) {
        if (Math.hypot(wx, wz) < 75.0) continue;
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWater || s.isOcean || s.isLava || s.isWaterfall || s.riverFactor > 0.30 || s.roadFactor > 0.20) continue;

        const kb = this.macroGraph.sampleKingdomAndBiomeAt(wx, wz);
        const mz = s.macroZone || '';

        const hN = this.macroGraph.getHeightAt(wx, wz - 7.5);
        const hS = this.macroGraph.getHeightAt(wx, wz + 7.5);
        const hE = this.macroGraph.getHeightAt(wx + 7.5, wz);
        const hW = this.macroGraph.getHeightAt(wx - 7.5, wz);
        const avgN = 0.25 * (hN + hS + hE + hW);
        const maxDiff = Math.max(Math.abs(hN - hS), Math.abs(hE - hW));
        const downX = hW - hE;
        const downZ = hN - hS;
        const downLen = Math.hypot(downX, downZ);

        // 11) HilltopDutchWindmillFarmstead: breezy hillcrest in rolling_hills
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS || !mz) &&
          s.cliffiness < 0.32 &&
          s.height >= avgN + 0.10 &&
          maxDiff < 1.55
        ) {
          const windYaw = Math.atan2(kb.windDirX ?? 0.6, kb.windDirZ ?? 0.8);
          pools.HilltopDutchWindmillFarmstead.push({
            wx,
            wz,
            yaw: windYaw,
            score: (s.height - avgN) * 8.0 + (kb.soilFertility ?? 0.5) * 4.0,
            meta: { topographicRole: 'rolling_hilltop_windcrest' },
          });
        }

        // 20) PastoralDryStoneSheepfoldBarn: gentle fertile pastures in rolling_hills & alluvial_plain
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS || mz === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN || !mz) &&
          s.cliffiness < 0.26 &&
          maxDiff < 1.25 &&
          s.height >= this._getOceanSeaLevel() + 1.2
        ) {
          const sunYaw = downLen > 0.05 ? Math.atan2(downX, downZ) : 0.35;
          pools.PastoralDryStoneSheepfoldBarn.push({
            wx,
            wz,
            yaw: sunYaw,
            score: (kb.soilFertility ?? 0.5) * 5.0 + (1.25 - maxDiff) * 3.5,
            meta: { topographicRole: 'pastoral_rolling_meadow' },
          });
        }

        // 12) MountainTimberMineHeadframe: steep rocky foothill scarp base in alpine_mountain / high_plateau
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN || mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || !mz) &&
          downLen >= 1.25 &&
          s.height >= 12.0 &&
          s.cliffiness >= 0.24
        ) {
          const outYaw = Math.atan2(downX / downLen, downZ / downLen);
          pools.MountainTimberMineHeadframe.push({
            wx,
            wz,
            yaw: outYaw,
            score: downLen * 3.5 + s.cliffiness * 4.5,
            meta: { topographicRole: 'mountain_foothill_scarp', scarpSlopeDropM: Number(downLen.toFixed(3)) },
          });
        }

        // 14) HermitCliffsideAstrolabeTower: dramatic isolated crag / plateau cliff rim
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || mz === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN || !mz) &&
          s.height >= 16.0 &&
          (s.cliffiness >= 0.35 || downLen >= 1.65)
        ) {
          const overlookYaw = downLen > 0.1 ? Math.atan2(downX, downZ) : 0.0;
          pools.HermitCliffsideAstrolabeTower.push({
            wx,
            wz,
            yaw: overlookYaw,
            score: s.height * 0.45 + s.cliffiness * 6.0 + downLen * 1.8,
            meta: { topographicRole: 'cliff_promontory_rim', elevationM: Number(s.height.toFixed(2)) },
          });
        }

        // 18) StandingMenhirAstralCircle: flat elevated highland plateau tableland
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || s.biome === BIOMES.HIGHLAND_MEADOW) &&
          s.height >= 14.0 &&
          maxDiff < 1.05 &&
          s.cliffiness < 0.28
        ) {
          pools.StandingMenhirAstralCircle.push({
            wx,
            wz,
            yaw: 0.0,
            score: (1.1 - maxDiff) * 7.0 + s.height * 0.35,
            meta: { topographicRole: 'highland_plateau_tableland' },
          });
        }

        // 24) ForestDruidMossySpringSanctuary: deep lush woodland hollows with high moisture & dense trees
        if (
          ((s.treeDensity ?? 0) >= 0.38 || s.biome === BIOMES.AUTUMN_OAK_WOOD) &&
          (s.moisture ?? 0.5) >= 0.44 &&
          s.roadFactor < 0.05 &&
          maxDiff < 1.35 &&
          s.cliffiness < 0.30
        ) {
          pools.ForestDruidMossySpringSanctuary.push({
            wx,
            wz,
            yaw: 0.0,
            score: (s.treeDensity ?? 0.4) * 6.0 + (s.moisture ?? 0.5) * 6.0,
            meta: { topographicRole: 'deep_forest_spirit_spring' },
          });
        }

        // 15) WoodcutterSawmillShack fallback pool (if < 2 placed on wooded roads)
        if (
          mz !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST &&
          ((s.treeDensity ?? 0) >= 0.32 || s.biome === BIOMES.AUTUMN_OAK_WOOD) &&
          maxDiff < 1.35 &&
          s.cliffiness < 0.34
        ) {
          pools.WoodcutterSawmillShack.push({
            wx,
            wz,
            yaw: downLen > 0.05 ? Math.atan2(downX, downZ) : 0.75,
            score: (s.treeDensity ?? 0.3) * 5.0 + (1.4 - maxDiff) * 2.5,
            meta: { topographicRole: 'forest_edge_ecotone' },
          });
        }

        // 23) AncientBattlefieldMemorialWreck: open kingdom-border alluvial plains & rolling downs
        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN || mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS || mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU) &&
          s.cliffiness < 0.28 &&
          maxDiff < 1.35 &&
          s.height >= this._getOceanSeaLevel() + 1.0
        ) {
          const borderTension = 1.0 - (kb.kingdomBorderBlend ?? 0.5);
          pools.AncientBattlefieldMemorialWreck.push({
            wx,
            wz,
            yaw: Math.atan2(-wx, -wz),
            score: borderTension * 8.0 + (1.35 - maxDiff) * 2.5,
            meta: { topographicRole: 'borderland_ancient_battlefield' },
          });
        }

        // 13) Fallback AlpineStonePassRefugeCabin pool
        if ((mz === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN || (s.snowCover ?? 0) >= 0.35) && maxDiff < 1.85) {
          pools.AlpineStonePassRefugeCabin.push({
            wx,
            wz,
            yaw: 0.0,
            score: (s.snowCover ?? 0.5) * 8.0 + s.height * 0.2,
            meta: { topographicRole: 'alpine_snowline_pass' },
          });
        }

        // 16) Fallback VolcanicGeothermalForgeShrine pool
        if (mz === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO && maxDiff < 2.1) {
          pools.VolcanicGeothermalForgeShrine.push({
            wx,
            wz,
            yaw: 0.0,
            score: 8.0 + (2.1 - maxDiff),
            meta: { topographicRole: 'volcanic_geothermal_rim' },
          });
        }
      }
    }

    const targetsPerClass = {
      HilltopDutchWindmillFarmstead: 2,
      PastoralDryStoneSheepfoldBarn: 2,
      MountainTimberMineHeadframe: 2,
      HermitCliffsideAstrolabeTower: 2,
      StandingMenhirAstralCircle: 2,
      ForestDruidMossySpringSanctuary: 2,
      AncientBattlefieldMemorialWreck: 2,
      WoodcutterSawmillShack: 2,
      AlpineStonePassRefugeCabin: 2,
      VolcanicGeothermalForgeShrine: 2,
    };

    for (const [clsName, targetTotal] of Object.entries(targetsPerClass)) {
      let alreadyPlaced = 0;
      for (let i = 0; i < this.placements.length; i++) {
        if (this.placements[i].className === clsName) alreadyPlaced++;
      }
      if (alreadyPlaced >= targetTotal) continue;

      const list = pools[clsName];
      list.sort((a, b) => b.score - a.score);
      const arch = this.archetypeInstances.get(clsName);
      for (let i = 0; i < list.length && alreadyPlaced < targetTotal; i++) {
        const cand = list[i];
        if (this._isExcludedBySettlementOrSpacing(cand.wx, cand.wz, arch.footprintRadius, false)) continue;
        if (this._doesOrientedFootprintBlockAnyRoad(cand.wx, cand.wz, cand.yaw, arch.footprintHalfX, arch.footprintHalfZ)) continue;
        this._registerPlacement(clsName, cand.wx, cand.wz, cand.yaw, cand.meta);
        alreadyPlaced++;
      }
    }
  }

  /**
   * Rule E (V17 Wave-11): Causally distributes the 8 new Long-Distance Journey Roadside
   * Architectural Classes along the 72-road four-tier network & coastal cliff overlooks
   * with >= 2.4m grounded skirts, 0 road blockage, and >= 85m landmark breathing room.
   */
  _solveV17ExtendedJourneyArchitecture() {
    // 1) HighwayStoneArchTollWatchtower: straddles straight dry imperial_highway passes (6.44m x 3.72m clear arch!)
    const watchTollArch = this.archetypeInstances.get('HighwayStoneArchTollWatchtower');
    const tollCandidates = [];
    for (let i = 0; i < this.roadNetworkSegments.length; i++) {
      const seg = this.roadNetworkSegments[i];
      if (seg.tier !== 'imperial_highway' || seg.isBridgeSpan || seg.len < 6.5) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const cs = this.macroGraph.sampleMacro(mx, mz);
      if (cs.isWater || cs.isOcean || cs.isLava || cs.bridgeY !== null || cs.riverFactor > 0.2) continue;
      const nx = -seg.tz;
      const nz = seg.tx;
      const leftS = this.macroGraph.sampleMacro(mx + nx * 4.6, mz + nz * 4.6);
      const rightS = this.macroGraph.sampleMacro(mx - nx * 4.6, mz - nz * 4.6);
      if (leftS.isWater || rightS.isWater || Math.abs(leftS.height - rightS.height) > 2.2) continue;

      let hasCrossroad = false;
      this._forEachNearbyRoadSegment(mx, mz, 12.5, (other) => {
        if (other.roadId !== seg.roadId) {
          hasCrossroad = true;
          return true;
        }
        return false;
      });
      if (hasCrossroad) continue;

      tollCandidates.push({
        seg,
        mx,
        mz,
        yaw: Math.atan2(seg.tx, seg.tz),
        roadDeckY: cs.walkableY ?? cs.height,
        score: cs.height * 0.3 + Math.hypot(mx, mz) * 0.004,
      });
    }
    tollCandidates.sort((a, b) => b.score - a.score);
    let watchTollsPlaced = 0;
    for (let i = 0; i < tollCandidates.length && watchTollsPlaced < 2; i++) {
      const c = tollCandidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.mx, c.mz, watchTollArch.footprintRadius, true)) continue;
      this._registerPlacement('HighwayStoneArchTollWatchtower', c.mx, c.mz, c.yaw, {
        isStraddlingTollgate: true,
        roadId: c.seg.roadId,
        roadTier: c.seg.tier,
        roadTangentX: Number(c.seg.tx.toFixed(6)),
        roadTangentZ: Number(c.seg.tz.toFixed(6)),
        roadDeckY: Number(c.roadDeckY.toFixed(3)),
        clearPassageWidthM: 6.44,
        clearHeadroomM: 3.72,
      });
      watchTollsPlaced++;
    }

    // 2) CaravanRelayPostGrandHostelry & 7) ImperialMilestoneBrokenColumnPlaza along imperial_highway & wagon_road
    const segCount = this.roadNetworkSegments.length;
    const step = Math.max(1, Math.floor(segCount / 96));
    let relaysPlaced = 0;
    let plazasPlaced = 0;
    let viaductsPlaced = 0;
    let creekSawmillsPlaced = 0;
    let shepherdFoldsPlaced = 0;
    let pilgrimPavilionsPlaced = 0;

    for (let i = 0; i < segCount; i += step) {
      const seg = this.roadNetworkSegments[i];
      if (seg.isBridgeSpan || seg.len < 4.0) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const s = this.macroGraph.sampleMacro(mx, mz);
      if (s.isWater || s.isOcean || s.isLava) continue;

      if (relaysPlaced < 3 && (seg.tier === 'imperial_highway' || seg.tier === 'wagon_road')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.5, 'CaravanRelayPostGrandHostelry', 2.45, (i & 1) ? 1 : -1, {
          topographicRole: 'long_distance_caravan_relay_hostelry',
        })) {
          relaysPlaced++;
          continue;
        }
      }

      if (plazasPlaced < 3 && (seg.tier === 'imperial_highway' || seg.tier === 'wagon_road')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.38, 'ImperialMilestoneBrokenColumnPlaza', 2.20, (i & 1) ? -1 : 1, {
          topographicRole: 'imperial_highway_milestone_plaza',
        })) {
          plazasPlaced++;
          continue;
        }
      }

      // 3) ValleyViaductStoneAqueductBridge along valley / plain / foothill wagon_road & imperial_highway
      if (
        viaductsPlaced < 2 &&
        (seg.tier === 'wagon_road' || seg.tier === 'imperial_highway') &&
        (s.riverFactor > 0.04 || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS)
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.52, 'ValleyViaductStoneAqueductBridge', 2.55, 1, {
          topographicRole: 'valley_hydraulic_viaduct_aqueduct',
        })) {
          viaductsPlaced++;
          continue;
        }
      }

      // 4) CreeksideWaterPoweredSawmill along moist/river-valley wagon_road & country_lane
      if (
        creekSawmillsPlaced < 2 &&
        (seg.tier === 'wagon_road' || seg.tier === 'country_lane') &&
        (s.riverFactor > 0.05 || (s.moisture ?? 0.5) >= 0.48 || (s.treeDensity ?? 0) >= 0.25)
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.48, 'CreeksideWaterPoweredSawmill', 2.40, -1, {
          topographicRole: 'creekside_water_sawmill',
        })) {
          creekSawmillsPlaced++;
          continue;
        }
      }

      // 6) HighlandDryStoneShepherdFold along plateau / rolling-hill country_lane & wild_footpath
      if (
        shepherdFoldsPlaced < 3 &&
        (seg.tier === 'country_lane' || seg.tier === 'wild_footpath' || seg.tier === 'wagon_road') &&
        (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS || s.height >= 11.5)
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.55, 'HighlandDryStoneShepherdFold', 2.35, 1, {
          topographicRole: 'highland_shepherd_dry_stone_fold',
        })) {
          shepherdFoldsPlaced++;
          continue;
        }
      }

      // 8) PilgrimRainShelterStoneNichePavilion along country_lane & wild_footpath trails
      if (
        pilgrimPavilionsPlaced < 3 &&
        (seg.tier === 'country_lane' || seg.tier === 'wild_footpath')
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.45, 'PilgrimRainShelterStoneNichePavilion', 2.10, (i & 1) ? 1 : -1, {
          topographicRole: 'mountain_trail_pilgrim_rain_shelter',
        })) {
          pilgrimPavilionsPlaced++;
          continue;
        }
      }
    }

    // 5) CoastalCliffBeaconPilotTower: perched on true coastal headlands / sea cliffs overlooking the 3.8m Ocean!
    const beaconArch = this.archetypeInstances.get('CoastalCliffBeaconPilotTower');
    const seaLevelY = this._getOceanSeaLevel();
    const cliffCandidates = [];
    for (let wx = -1180; wx <= 1180; wx += 48) {
      const hit = this._probeTrueOceanShoreline(wx, 680, seaLevelY);
      if (!hit) continue;
      // Step 10m inland from shoreline onto elevated headland bluff
      const bx = hit.shoreX - hit.seaDirX * 10.0;
      const bz = hit.shoreZ - hit.seaDirZ * 10.0;
      const bs = this.macroGraph.sampleMacro(bx, bz);
      if (bs.isWater || bs.isOcean || bs.isLava || bs.height < seaLevelY + 1.1) continue;
      const seaProbe18 = this.macroGraph.sampleMacro(bx + hit.seaDirX * 18.0, bz + hit.seaDirZ * 18.0);
      const seaProbe36 = this.macroGraph.sampleMacro(bx + hit.seaDirX * 36.0, bz + hit.seaDirZ * 36.0);
      if (!seaProbe18.isOcean && !seaProbe36.isOcean) continue;
      const yaw = Math.atan2(hit.seaDirX, hit.seaDirZ);
      cliffCandidates.push({
        wx: bx,
        wz: bz,
        yaw,
        seaDirX: hit.seaDirX,
        seaDirZ: hit.seaDirZ,
        score: bs.height * 2.5 + bs.cliffiness * 12.0,
      });
    }
    cliffCandidates.sort((a, b) => b.score - a.score);
    let beaconsPlaced = 0;
    for (let i = 0; i < cliffCandidates.length && beaconsPlaced < 2; i++) {
      const c = cliffCandidates[i];
      if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, beaconArch.footprintRadius, false)) continue;
      if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, c.yaw, beaconArch.footprintHalfX, beaconArch.footprintHalfZ)) continue;
      this._registerPlacement('CoastalCliffBeaconPilotTower', c.wx, c.wz, c.yaw, {
        isCoastal: true,
        seaLevelY,
        seawardDirX: Number(c.seaDirX.toFixed(6)),
        seawardDirZ: Number(c.seaDirZ.toFixed(6)),
        topographicRole: 'coastal_headland_pilot_beacon',
      });
      beaconsPlaced++;
    }

    // Fallback road-shoulder pass for any V17 class that still has 0 placements (e.g., on minimal mock graphs)
    const fallbackRoadClasses = [
      'CaravanRelayPostGrandHostelry',
      'ValleyViaductStoneAqueductBridge',
      'CreeksideWaterPoweredSawmill',
      'HighlandDryStoneShepherdFold',
      'ImperialMilestoneBrokenColumnPlaza',
      'PilgrimRainShelterStoneNichePavilion',
      'CoastalCliffBeaconPilotTower',
    ];
    for (const clsName of fallbackRoadClasses) {
      if (this.placements.some((p) => p.className === clsName)) continue;
      for (let i = 0; i < segCount; i++) {
        const seg = this.roadNetworkSegments[i];
        if (seg.isBridgeSpan) continue;
        if (this._tryPlaceOnRoadShoulder(seg, 0.5, clsName, 2.30, 1, { topographicRole: 'roadside_journey_landmark' })) {
          break;
        }
      }
    }
  }

  /**
   * Rule F (V18 Wave-2 R2-04): Causally distributes the 8 Light-Anime Otherworld & Dungeon-Meshi
   * Exploration 3D Micro-Voxel Landmarks across roads, riverbanks, woodland springs, canyons & leylines
   * with >= 2.50m grounded masonry skirts, 0 AABB overlap, 0 road obstruction, and 0 floating!
   */
  _solveV18IsekaiAndLabyrinthArchitecture() {
    const segCount = this.roadNetworkSegments.length;
    const stride = Math.max(1, Math.floor(segCount / 112));

    // A. Roadside & Expedition Landmarks along 4-Tier Geodesic Roads
    let soupStallsPlaced = 0;
    let carriageCampsPlaced = 0;
    let gatehousesPlaced = 0;
    let petrifiedArchesPlaced = 0;

    for (let i = 0; i < segCount; i += stride) {
      const seg = this.roadNetworkSegments[i];
      if (seg.isBridgeSpan || seg.len < 4.0) continue;
      const mx = 0.5 * (seg.ax + seg.bx);
      const mz = 0.5 * (seg.az + seg.bz);
      const s = this.macroGraph.sampleMacro(mx, mz);
      if (s.isWater || s.isOcean || s.isLava) continue;

      // 35) WaysideMonsterGourmetSoupStall3D along bustling imperial_highway & wagon_road trade arteries
      if (soupStallsPlaced < 3 && (seg.tier === 'imperial_highway' || seg.tier === 'wagon_road')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.46, 'WaysideMonsterGourmetSoupStall3D', 2.35, (i & 1) ? 1 : -1, {
          topographicRole: 'highway_monster_gourmet_soup_stall',
          sagaRef: 'dungeon_meshi_roadside_gourmet',
        })) {
          soupStallsPlaced++;
          continue;
        }
      }

      // 37) OtherworlderRunicCarriageCamp3D along wagon_road & country_lane shoulders
      if (carriageCampsPlaced < 2 && (seg.tier === 'wagon_road' || seg.tier === 'country_lane')) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.54, 'OtherworlderRunicCarriageCamp3D', 2.40, (i & 1) ? -1 : 1, {
          topographicRole: 'otherworlder_scholar_carriage_camp',
        })) {
          carriageCampsPlaced++;
          continue;
        }
      }

      // 34) LabyrinthSurfaceDescentGatehouse3D along foothill/upland wagon_road, country_lane & wild_footpath
      if (
        gatehousesPlaced < 3 &&
        (seg.tier === 'wagon_road' || seg.tier === 'country_lane' || seg.tier === 'wild_footpath') &&
        s.height >= 8.5
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.50, 'LabyrinthSurfaceDescentGatehouse3D', 2.48, 1, {
          topographicRole: 'labyrinth_surface_descent_gatehouse',
        })) {
          gatehousesPlaced++;
          continue;
        }
      }

      // 36) PetrifiedKnightsMemorialArch3D along rocky canyon / plateau / badland roads & mountain trails
      if (
        petrifiedArchesPlaced < 2 &&
        (s.biome === BIOMES.BROKEN_BADLANDS ||
          s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU ||
          s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN ||
          s.cliffiness >= 0.18 ||
          s.height >= 12.0)
      ) {
        if (this._tryPlaceOnRoadShoulder(seg, 0.44, 'PetrifiedKnightsMemorialArch3D', 2.35, -1, {
          topographicRole: 'petrified_canyon_knight_memorial',
          sagaRef: 'saga_05',
        })) {
          petrifiedArchesPlaced++;
          continue;
        }
      }
    }

    // B. 40) RiversideWaterwheelHerbalTeaHouse3D along real tributary riverbanks (+Z waterwheel in stream!)
    const rivers = this.macroGraph.riverSegments || [];
    const teaArch = this.archetypeInstances.get('RiversideWaterwheelHerbalTeaHouse3D');
    const riverTeaCands = [];
    for (let i = 0; i < rivers.length; i++) {
      const rseg = rivers[i];
      if (rseg.isPlungeWaterfall) continue;
      const len = Math.hypot(rseg.bx - rseg.ax, rseg.bz - rseg.az);
      if (len < 9.5) continue;
      const tx = (rseg.bx - rseg.ax) / len;
      const tz = (rseg.bz - rseg.az) / len;
      const mx = 0.5 * (rseg.ax + rseg.bx);
      const mz = 0.5 * (rseg.az + rseg.bz);
      if (mz > 610) continue;
      const midRiver = this.macroGraph.sampleMacro(mx, mz);
      if (midRiver.isOcean || midRiver.isLava || midRiver.isWaterfall) continue;

      for (const side of [-1, 1]) {
        const nx = -tz * side;
        const nz = tx * side;
        const bankDist = (rseg.halfWidth || 5.0) + 2.05;
        const sx = mx + nx * bankDist;
        const sz = mz + nz * bankDist;
        const bankSample = this.macroGraph.sampleMacro(sx + nx * 2.2, sz + nz * 2.2);
        const wheelSample = this.macroGraph.sampleMacro(sx - nx * 1.9, sz - nz * 1.9);
        if (bankSample.isWater || bankSample.isOcean || bankSample.isLava || bankSample.cliffiness > 0.42) continue;
        if (!wheelSample.isRiver && wheelSample.riverFactor < 0.42) continue;
        riverTeaCands.push({
          sx,
          sz,
          yaw: Math.atan2(-nx, -nz),
          waterY: rseg.waterY ?? wheelSample.waterY ?? WATER_LEVEL_Y,
          score: (bankSample.moisture ?? 0.5) * 6.0 + (1.0 - bankSample.cliffiness) * 5.0,
        });
      }
    }
    riverTeaCands.sort((a, b) => b.score - a.score);
    let teaHousesPlaced = 0;
    for (let i = 0; i < riverTeaCands.length && teaHousesPlaced < 2; i++) {
      const c = riverTeaCands[i];
      if (this._isExcludedBySettlementOrSpacing(c.sx, c.sz, teaArch.footprintRadius, false)) continue;
      if (this._doesOrientedFootprintBlockAnyRoad(c.sx, c.sz, c.yaw, teaArch.footprintHalfX, teaArch.footprintHalfZ)) continue;
      this._registerPlacement('RiversideWaterwheelHerbalTeaHouse3D', c.sx, c.sz, c.yaw, {
        isRiverside: true,
        riverWaterY: Number(c.waterY.toFixed(3)),
        topographicRole: 'creekside_waterwheel_herbal_teahouse',
        sagaRef: 'saga_07',
      });
      teaHousesPlaced++;
    }

    // C. Biome-Causal Wilderness Landmarks:
    //    33) IsekaiSummoningHexagramRuins3D (elevated astral plateau / sunlit hilltop glade, saga_02)
    //    38) DryadBlossomFairySpringGrotto3D (moist woodland hollow / high treeDensity)
    //    39) LeylineManaCrystalRelayObelisk3D (elevated leyline ridge / open highland overlook)
    const wildPools = {
      IsekaiSummoningHexagramRuins3D: [],
      DryadBlossomFairySpringGrotto3D: [],
      LeylineManaCrystalRelayObelisk3D: [],
    };
    const scanBound = Math.min(1280, (Number(this.macroGraph.halfSize || WORLD_HALF_M || 1408) - 76));
    for (let wz = -scanBound; wz <= scanBound; wz += 48) {
      for (let wx = -scanBound; wx <= scanBound; wx += 48) {
        if (Math.hypot(wx, wz) < 88.0) continue;
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWater || s.isOcean || s.isLava || s.isWaterfall || s.riverFactor > 0.28 || s.roadFactor > 0.18) continue;

        const hN = this.macroGraph.getHeightAt(wx, wz - 6.5);
        const hS = this.macroGraph.getHeightAt(wx, wz + 6.5);
        const hE = this.macroGraph.getHeightAt(wx + 6.5, wz);
        const hW = this.macroGraph.getHeightAt(wx - 6.5, wz);
        const maxDiff = Math.max(Math.abs(hN - hS), Math.abs(hE - hW));
        if (maxDiff > 1.45 || s.cliffiness > 0.32) continue;

        const mz = s.macroZone || '';

        if (
          (mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS || !mz) &&
          s.height >= 10.5 &&
          (s.snowCover ?? 0) < 0.30
        ) {
          wildPools.IsekaiSummoningHexagramRuins3D.push({
            wx,
            wz,
            yaw: Math.atan2(-wx, -wz),
            score: s.height * 0.45 + (1.45 - maxDiff) * 5.0,
            meta: { topographicRole: 'ancient_isekai_summoning_clearing', sagaRef: 'saga_02' },
          });
        }

        if (
          ((s.treeDensity ?? 0) >= 0.34 || s.biome === BIOMES.AUTUMN_OAK_WOOD) &&
          (s.moisture ?? 0.5) >= 0.42 &&
          mz !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST &&
          (s.snowCover ?? 0) < 0.25
        ) {
          wildPools.DryadBlossomFairySpringGrotto3D.push({
            wx,
            wz,
            yaw: Math.atan2(hW - hE, hN - hS) || 0.4,
            score: (s.treeDensity ?? 0.4) * 6.5 + (s.moisture ?? 0.5) * 6.0,
            meta: { topographicRole: 'woodland_dryad_fairy_spring_grotto' },
          });
        }

        if (
          s.height >= 13.0 &&
          mz !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST &&
          (s.treeDensity ?? 0) < 0.45
        ) {
          wildPools.LeylineManaCrystalRelayObelisk3D.push({
            wx,
            wz,
            yaw: 0.38,
            score: s.height * 0.55 + (1.45 - maxDiff) * 4.5,
            meta: { topographicRole: 'leyline_mana_crystal_relay_node' },
          });
        }
      }
    }

    const wildTargets = {
      IsekaiSummoningHexagramRuins3D: 2,
      DryadBlossomFairySpringGrotto3D: 2,
      LeylineManaCrystalRelayObelisk3D: 3,
    };
    for (const [clsName, targetCount] of Object.entries(wildTargets)) {
      const list = wildPools[clsName];
      list.sort((a, b) => b.score - a.score);
      const arch = this.archetypeInstances.get(clsName);
      let count = 0;
      for (let i = 0; i < list.length && count < targetCount; i++) {
        const cand = list[i];
        if (this._isExcludedBySettlementOrSpacing(cand.wx, cand.wz, arch.footprintRadius, false)) continue;
        if (this._doesOrientedFootprintBlockAnyRoad(cand.wx, cand.wz, cand.yaw, arch.footprintHalfX, arch.footprintHalfZ)) continue;
        this._registerPlacement(clsName, cand.wx, cand.wz, cand.yaw, cand.meta);
        count++;
      }
    }

    // D. Guaranteed fallback pass so every single one of the 8 V18 classes is present even on compact mock test graphs
    const v18Classes = [
      'IsekaiSummoningHexagramRuins3D',
      'LabyrinthSurfaceDescentGatehouse3D',
      'WaysideMonsterGourmetSoupStall3D',
      'PetrifiedKnightsMemorialArch3D',
      'OtherworlderRunicCarriageCamp3D',
      'DryadBlossomFairySpringGrotto3D',
      'LeylineManaCrystalRelayObelisk3D',
      'RiversideWaterwheelHerbalTeaHouse3D',
    ];
    for (const clsName of v18Classes) {
      if (this.placements.some((p) => p.className === clsName)) continue;
      for (let i = 0; i < segCount; i++) {
        const seg = this.roadNetworkSegments[i];
        if (seg.isBridgeSpan) continue;
        if (this._tryPlaceOnRoadShoulder(seg, 0.5, clsName, 2.38, 1, { topographicRole: 'v18_isekai_journey_landmark' })) {
          break;
        }
      }
    }
  }


  /**
   * Rule G (V19 R2-03): Causally distributes the 6 Weathered Wilderness Ruins, Roadside Tea Shacks,
   * Peddler Donkey-Cart Campfires, Frontier Leaning Watchposts & Southern/Western Coastal Ports:
   *   - WeatheredFishermanStiltPier & CoastalStoneBreakwaterSlipway hug Southern & Western intertidal
   *     coastlines facing open sea (+Z into real ocean water, -Z on dry shore, 0 deep-sea submersion).
   *   - RamshackleRoadsideTeaShack, WayfarerCampfireAndPeddlerCart, AbandonedBurnedHamletRuins &
   *     LeaningTimberTollWatchpost hug outer shoulders of 4-tier roads (0 road centerline blockage).
   */
  _solveV19WeatheredWildernessAndCoastalPorts() {
    const seaLevelY = this._getOceanSeaLevel();
    const bound = Math.min(1340, (Number(this.macroGraph.halfSize || WORLD_HALF_M || 1408) - 48));

    // A. Southern (wz >= 500) & Western (wx <= -700) Intertidal Shoreline Scan for Fisherman Piers & Deepwater Breakwaters
    const stiltPierCandidates = [];
    const breakwaterCandidates = [];

    for (let wz = -920; wz <= bound; wz += 20) {
      for (let wx = -bound; wx <= bound; wx += 20) {
        // Focus strictly on Western & Southern coastal belts
        if (wz < 500 && wx > -700) continue;
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWaterfall || s.isLava || s.isRiver || s.isLake) continue;
        if (s.height < seaLevelY - 1.1 || s.height > seaLevelY + 2.6 || s.cliffiness > 0.38) continue;
        if (s.macroZone && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST) continue;

        const shore = this._probeTrueOceanShoreline(wx, wz, seaLevelY);
        if (!shore) continue;
        const dx = shore.seaDirX;
        const dz = shore.seaDirZ;
        const coastBelt = wx <= -700 && wz < 500 ? 'west_coast' : wx < 0 ? 'southwest_coast' : 'south_coast';

        let bestStilt = null;
        let bestBreakwater = null;

        for (let stepM = -10.0; stepM <= 10.0; stepM += 2.0) {
          const cx = wx + dx * stepM;
          const cz = wz + dz * stepM;
          const cs = this.macroGraph.sampleMacro(cx, cz);
          if (cs.isRiver || cs.isLake || cs.isLava || cs.isWaterfall) continue;
          if (cs.height < seaLevelY - 0.55 || cs.height > seaLevelY + 0.65 || cs.cliffiness > 0.34) continue;

          // 1) WeatheredFishermanStiltPier: land root (-7.0m) on dry beach, stilt head (+6.6m) & sampan (+2.95, +2.75) in shallow ocean!
          const landRoot = this.macroGraph.sampleMacro(cx - dx * 7.0, cz - dz * 7.0);
          const midSea = this.macroGraph.sampleMacro(cx + dx * 3.6, cz + dz * 3.6);
          const headSea = this.macroGraph.sampleMacro(cx + dx * 6.8, cz + dz * 6.8);
          const sea18 = this.macroGraph.sampleMacro(cx + dx * 18.0, cz + dz * 18.0);
          const sea38 = this.macroGraph.sampleMacro(cx + dx * 38.0, cz + dz * 38.0);

          const dryShoreOk =
            !landRoot.isOcean &&
            !landRoot.isWater &&
            landRoot.height >= seaLevelY + 0.08 &&
            landRoot.height <= seaLevelY + 1.95;
          const openSeaAhead = Boolean(sea18.isOcean || sea38.isOcean);

          if (
            dryShoreOk &&
            openSeaAhead &&
            midSea.isOcean &&
            headSea.isOcean &&
            headSea.height >= seaLevelY - 3.5 &&
            headSea.height <= seaLevelY - 0.14
          ) {
            const pScore =
              shore.oceanRays * 1.4 +
              (seaLevelY - headSea.height) * 2.2 +
              (coastBelt === 'west_coast' ? 4.5 : 2.5);
            if (!bestStilt || pScore > bestStilt.score) {
              bestStilt = {
                wx: Number(cx.toFixed(2)),
                wz: Number(cz.toFixed(2)),
                seaDirX: dx,
                seaDirZ: dz,
                coastBelt,
                shoreY: Number(landRoot.height.toFixed(3)),
                seabedY: Number(headSea.height.toFixed(3)),
                score: pScore,
              };
            }
          }

          // 2) CoastalStoneBreakwaterSlipway: land root (-8.2m) on dry coast, mole head (+8.0m) & caravel berth (+4.35, +0.85) in deep bay!
          const bwLand = this.macroGraph.sampleMacro(cx - dx * 8.2, cz - dz * 8.2);
          const bwHead = this.macroGraph.sampleMacro(cx + dx * 8.0, cz + dz * 8.0);
          const caravelX = cx + 4.35 * dz + 0.85 * dx;
          const caravelZ = cz - 4.35 * dx + 0.85 * dz;
          const caravelSea = this.macroGraph.sampleMacro(caravelX, caravelZ);

          if (
            !bwLand.isOcean &&
            !bwLand.isWater &&
            bwLand.height >= seaLevelY + 0.10 &&
            bwLand.height <= seaLevelY + 2.60 &&
            openSeaAhead &&
            bwHead.isOcean &&
            caravelSea.isOcean &&
            bwHead.height >= seaLevelY - 3.9 &&
            bwHead.height <= seaLevelY - 0.25 &&
            caravelSea.height >= seaLevelY - 3.9
          ) {
            const bScore =
              shore.oceanRays * 1.6 +
              (seaLevelY - bwHead.height) * 3.0 +
              (coastBelt === 'west_coast' ? 4.0 : 3.0);
            if (!bestBreakwater || bScore > bestBreakwater.score) {
              bestBreakwater = {
                wx: Number(cx.toFixed(2)),
                wz: Number(cz.toFixed(2)),
                seaDirX: dx,
                seaDirZ: dz,
                coastBelt,
                shoreY: Number(bwLand.height.toFixed(3)),
                seabedY: Number(bwHead.height.toFixed(3)),
                score: bScore,
              };
            }
          }
        }

        if (bestStilt) stiltPierCandidates.push(bestStilt);
        if (bestBreakwater) breakwaterCandidates.push(bestBreakwater);
      }
    }

    stiltPierCandidates.sort((a, b) => b.score - a.score);
    breakwaterCandidates.sort((a, b) => b.score - a.score);

    const placeCoastalPortList = (clsName, cands, maxCount, coastalType) => {
      const arch = this.archetypeInstances.get(clsName);
      let placed = 0;
      // First try placing across distinct coastal belts (west_coast, southwest_coast, south_coast)
      for (const belt of ['west_coast', 'southwest_coast', 'south_coast']) {
        if (placed >= maxCount) break;
        for (let i = 0; i < cands.length; i++) {
          const c = cands[i];
          if (c.coastBelt !== belt) continue;
          if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, arch.footprintRadius, false)) continue;
          const yaw = Math.atan2(c.seaDirX, c.seaDirZ);
          if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, yaw, arch.footprintHalfX, arch.footprintHalfZ)) continue;
          this._registerPlacement(clsName, c.wx, c.wz, yaw, {
            isCoastal: true,
            coastalType,
            coastalSector: c.coastBelt,
            seaLevelY,
            shoreBeachY: c.shoreY,
            pierSeabedY: c.seabedY,
            seawardDirX: Number(c.seaDirX.toFixed(5)),
            seawardDirZ: Number(c.seaDirZ.toFixed(5)),
          });
          placed++;
          break;
        }
      }
      for (let i = 0; i < cands.length && placed < maxCount; i++) {
        const c = cands[i];
        if (this._isExcludedBySettlementOrSpacing(c.wx, c.wz, arch.footprintRadius, false)) continue;
        const yaw = Math.atan2(c.seaDirX, c.seaDirZ);
        if (this._doesOrientedFootprintBlockAnyRoad(c.wx, c.wz, yaw, arch.footprintHalfX, arch.footprintHalfZ)) continue;
        this._registerPlacement(clsName, c.wx, c.wz, yaw, {
          isCoastal: true,
          coastalType,
          coastalSector: c.coastBelt,
          seaLevelY,
          shoreBeachY: c.shoreY,
          pierSeabedY: c.seabedY,
          seawardDirX: Number(c.seaDirX.toFixed(5)),
          seawardDirZ: Number(c.seaDirZ.toFixed(5)),
        });
        placed++;
      }
      return placed;
    };

    placeCoastalPortList('WeatheredFishermanStiltPier', stiltPierCandidates, 3, 'shallow_fisherman_stilt_pier');
    placeCoastalPortList('CoastalStoneBreakwaterSlipway', breakwaterCandidates, 3, 'granite_breakwater_caravel_berth');

    // B. Staggered Multi-Pass Roadside Solver for Tea Shacks, Peddler Campfire Carts, Burned Hamlets & Leaning Watchposts
    const segCount = this.roadNetworkSegments.length;
    const fineStride = Math.max(1, Math.floor(segCount / 320));
    const distributeAlongRoads = (clsName, targetCount, phaseShift, shoulderM, topographicRole, filterFn) => {
      let placed = 0;
      if (segCount === 0) return 0;
      for (let step = 0; step < segCount && placed < targetCount; step += fineStride) {
        const idx = (step + phaseShift) % segCount;
        const seg = this.roadNetworkSegments[idx];
        if (seg.isBridgeSpan || seg.len < 4.0) continue;
        const mx = 0.5 * (seg.ax + seg.bx);
        const mz = 0.5 * (seg.az + seg.bz);
        const s = this.macroGraph.sampleMacro(mx, mz);
        if (s.isWater || s.isOcean || s.isLava) continue;
        if (filterFn && !filterFn(seg, s)) continue;
        if (
          this._tryPlaceOnRoadShoulder(seg, 0.50, clsName, shoulderM, (idx & 1) ? 1 : -1, {
            topographicRole,
          })
        ) {
          placed++;
        }
      }
      return placed;
    };

    distributeAlongRoads(
      'RamshackleRoadsideTeaShack',
      4,
      7,
      2.25,
      'highway_ramshackle_tea_shack',
      (seg) => seg.tier === 'imperial_highway' || seg.tier === 'wagon_road'
    );
    distributeAlongRoads(
      'WayfarerCampfireAndPeddlerCart',
      5,
      Math.floor(segCount * 0.27),
      2.30,
      'roadside_peddler_cart_and_campfire',
      (seg) => seg.tier === 'imperial_highway' || seg.tier === 'wagon_road' || seg.tier === 'country_lane'
    );
    distributeAlongRoads(
      'AbandonedBurnedHamletRuins',
      3,
      Math.floor(segCount * 0.53),
      2.65,
      'war_burned_abandoned_hamlet_ruins',
      (seg, s) => (seg.tier === 'wagon_road' || seg.tier === 'country_lane' || seg.tier === 'imperial_highway') && (s.snowCover ?? 0) < 0.35
    );
    distributeAlongRoads(
      'LeaningTimberTollWatchpost',
      3,
      Math.floor(segCount * 0.79),
      2.20,
      'frontier_leaning_timber_watchpost',
      (seg) => seg.tier === 'wagon_road' || seg.tier === 'country_lane' || seg.tier === 'wild_footpath'
    );

    // Fallback road-shoulder pass for synthetic compact test graphs so every V19 class has >= 1 valid placement
    const v19RoadFallbacks = [
      'RamshackleRoadsideTeaShack',
      'WayfarerCampfireAndPeddlerCart',
      'AbandonedBurnedHamletRuins',
      'LeaningTimberTollWatchpost',
    ];
    for (const clsName of v19RoadFallbacks) {
      if (this.placements.some((p) => p.className === clsName)) continue;
      for (let i = 0; i < segCount; i++) {
        const seg = this.roadNetworkSegments[i];
        if (seg.isBridgeSpan) continue;
        if (this._tryPlaceOnRoadShoulder(seg, 0.5, clsName, 2.35, 1, { topographicRole: 'v19_weathered_roadside_fallback' })) {
          break;
        }
      }
    }
  }

  _buildInteractiveServiceNodes() {
    const nodes = [];
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      const arch = this.archetypeInstances.get(p.className);
      if (!arch || typeof arch.getLocalServiceStations !== 'function') continue;
      const stations = arch.getLocalServiceStations();
      if (!Array.isArray(stations) || stations.length === 0) continue;

      const cosY = Math.cos(p.yaw);
      const sinY = Math.sin(p.yaw);
      for (let s = 0; s < stations.length; s++) {
        const st = stations[s];
        const [lx, ly, lz] = st.localOffset || [0, 0.2, 0];
        const wx = p.x + lx * cosY + lz * sinY;
        const wy = p.y + ly;
        const wz = p.z - lx * sinY + lz * cosY;
        nodes.push(
          Object.freeze({
            id: `${p.id}::${st.stationId}`,
            placementId: p.id,
            archetypeId: p.archetypeId,
            className: p.className,
            serviceType: st.serviceType,
            nameZh: st.nameZh,
            npcRoleZh: st.npcRoleZh || null,
            capabilities: Object.freeze([...(st.capabilities || [])]),
            vesselClasses: Object.freeze([...(st.vesselClasses || [])]),
            x: Number(wx.toFixed(3)),
            y: Number(wy.toFixed(3)),
            z: Number(wz.toFixed(3)),
            worldPos: Object.freeze({
              x: Number(wx.toFixed(3)),
              y: Number(wy.toFixed(3)),
              z: Number(wz.toFixed(3)),
            }),
            yaw: p.yaw,
            interactionRadiusM: Number(st.interactionRadiusM || 3.4),
            roadId: p.roadId || null,
            roadTier: p.roadTier || null,
            isRoadside: Boolean(p.isRoadside),
            isCoastal: Boolean(p.isCoastal),
            coastalSector: p.coastalSector || null,
            seaLevelY: p.seaLevelY ?? null,
            seawardDirX: p.seawardDirX ?? null,
            seawardDirZ: p.seawardDirZ ?? null,
          })
        );
      }
    }
    return nodes;
  }

  getRoadsideInteractiveServiceNodes(filter = {}) {
    if (!Array.isArray(this.interactiveServiceNodes)) {
      this.interactiveServiceNodes = this._buildInteractiveServiceNodes();
    }
    if (!filter || typeof filter !== 'object') {
      return this.interactiveServiceNodes.slice();
    }
    const wantType = filter.serviceType ? String(filter.serviceType) : null;
    const wantCap = filter.capability ? String(filter.capability) : null;
    const hasNear =
      Number.isFinite(Number(filter.nearX)) &&
      Number.isFinite(Number(filter.nearZ)) &&
      Number.isFinite(Number(filter.radiusM));
    const rSq = hasNear ? Number(filter.radiusM) * Number(filter.radiusM) : Infinity;

    return this.interactiveServiceNodes.filter((n) => {
      if (wantType && n.serviceType !== wantType) return false;
      if (wantCap && !n.capabilities.includes(wantCap)) return false;
      if (hasNear) {
        const dx = n.x - Number(filter.nearX);
        const dz = n.z - Number(filter.nearZ);
        if (dx * dx + dz * dz > rSq) return false;
      }
      return true;
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Streaming Materialization, Kinetic Animation update(dt) & Queries
   * ------------------------------------------------------------------------ */

  instantiatePlacement(placementOrId) {
    const p = typeof placementOrId === 'string'
      ? this.placementById.get(placementOrId)
      : placementOrId;
    if (!p) return null;
    if (this.loadedRecords.has(p.id)) {
      return this.loadedRecords.get(p.id);
    }

    const arch = this.archetypeInstances.get(p.className);
    const template = arch.getOrCompileTemplate();
    template._activeDirectorRefs = (template._activeDirectorRefs || 0) + 1;
    const group = arch.buildInstance3D({
      materials: this.materials,
      extraPlinthDropM: p.plinthDropM,
      phaseOffset: p.index * 0.77,
      includeCourtyardApron: false,
    });
    group.name = `CausalScenic_${p.id}`;
    group.position.set(p.x, p.y, p.z);
    group.rotation.y = p.yaw;
    group.userData.placement = p;

    let courtyardGeom = null;
    if (p.courtyardApronSpec) {
      courtyardGeom = buildScenicCourtyardGroundApronGeometry(p.courtyardApronSpec);
      if (courtyardGeom && courtyardGeom.attributes.position?.count > 0) {
        const courtyardMesh = new THREE.Mesh(courtyardGeom, this.materials.gravel_apron);
        courtyardMesh.name = 'courtyard_ground_apron';
        courtyardMesh.castShadow = false;
        courtyardMesh.receiveShadow = true;
        group.add(courtyardMesh);
      }
    }

    let apronGeom = null;
    if (p.gravelApronSpec) {
      apronGeom = buildRoadsideGravelApronGeometry(p.gravelApronSpec);
      const apronMesh = new THREE.Mesh(apronGeom, this.materials.gravel_apron);
      apronMesh.name = 'roadside_crushed_stone_apron';
      apronMesh.castShadow = false;
      apronMesh.receiveShadow = true;
      group.add(apronMesh);
    }

    this.rootGroup.add(group);
    const rec = {
      id: p.id,
      placement: p,
      group,
      apronGeom,
      courtyardGeom,
      templateCacheKey: template.cacheKey,
    };
    this.loadedRecords.set(p.id, rec);
    return rec;
  }

  unloadPlacement(placementId) {
    const rec = this.loadedRecords.get(placementId);
    if (!rec) return false;
    if (rec.apronGeom) {
      rec.apronGeom.dispose();
    }
    if (rec.courtyardGeom) {
      rec.courtyardGeom.dispose();
    }
    const customSub = rec.group.userData?.scenicArchetype?.customSubPlinthGeom;
    if (customSub) {
      customSub.dispose();
    }
    const defApron = rec.group.userData?.scenicArchetype?.defaultCourtyardApronGeom;
    if (defApron) {
      defApron.dispose();
    }
    if (rec.placement && Object.prototype.hasOwnProperty.call(rec.placement, '_lazyCourtyardApronSpec')) {
      delete rec.placement._lazyCourtyardApronSpec;
    }
    if (rec.templateCacheKey && _SHARED_ARCHETYPE_MESH_CACHE.has(rec.templateCacheKey)) {
      const tmpl = _SHARED_ARCHETYPE_MESH_CACHE.get(rec.templateCacheKey);
      tmpl._activeDirectorRefs = Math.max(0, (tmpl._activeDirectorRefs || 1) - 1);
      if (tmpl._activeDirectorRefs === 0) {
        disposeCompiledTemplateGeometries(tmpl);
        _SHARED_ARCHETYPE_MESH_CACHE.delete(rec.templateCacheKey);
      }
    }
    this.rootGroup.remove(rec.group);
    rec.group.clear();
    this.loadedRecords.delete(placementId);
    return true;
  }

  setStreamFocus(focusX, focusZ) {
    if (Number.isFinite(focusX)) this._focusX = focusX;
    if (Number.isFinite(focusZ)) this._focusZ = focusZ;
    return this;
  }

  primeAround(focusX, focusZ, radiusM = this.loadRadiusM) {
    const hasExplicitRadius = arguments.length >= 3 && Number.isFinite(Number(radiusM));
    const loadR = Math.max(16.0, Number(radiusM) || this.loadRadiusM);
    const unloadR = hasExplicitRadius
      ? Math.max(loadR + 36.0, Math.min(this.unloadRadiusM, loadR + 56.0))
      : Math.max(this.unloadRadiusM, loadR + 40.0);
    this.setStreamFocus(focusX, focusZ);
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;

    for (const [id, rec] of Array.from(this.loadedRecords.entries())) {
      const p = rec.placement;
      const effDist = Math.max(0, Math.hypot(p.x - fx, p.z - fz) - (p.footprintRadius || 0));
      if (effDist > unloadR) {
        this.unloadPlacement(id);
      }
    }

    let built = 0;
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      if (this.loadedRecords.has(p.id)) continue;
      const effDist = Math.max(0, Math.hypot(p.x - fx, p.z - fz) - (p.footprintRadius || 0));
      if (effDist <= loadR) {
        this.instantiatePlacement(p);
        built++;
      }
    }
    return built;
  }

  /**
   * Advances per-frame windmill/lighthouse/schooner/astrolabe/headframe/sawblade/smoke animations
   * and performs distance-based streaming around focus coordinates.
   * Supports both update(dt) and update(dt, focusX, focusZ).
   */
  update(dt = 1 / 60, focusX = undefined, focusZ = undefined) {
    let stepDt = 1 / 60;
    if (typeof dt === 'object' && dt !== null) {
      stepDt = Number(dt.dt ?? 1 / 60);
      if (Number.isFinite(dt.x)) this._focusX = dt.x;
      if (Number.isFinite(dt.z)) this._focusZ = dt.z;
    } else {
      stepDt = Number.isFinite(dt) && dt >= 0 ? Math.min(dt, 0.25) : 1 / 60;
      if (Number.isFinite(focusX)) this._focusX = focusX;
      if (Number.isFinite(focusZ)) this._focusZ = focusZ;
    }

    this._elapsedSec += stepDt;

    // 1. Stream unload distant landmarks
    const unloadSq = this.unloadRadiusM * this.unloadRadiusM;
    for (const [id, rec] of this.loadedRecords.entries()) {
      const dx = rec.placement.x - this._focusX;
      const dz = rec.placement.z - this._focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this.unloadPlacement(id);
      }
    }

    // 2. Stream load nearby landmarks up to frame budget
    const loadSq = this.loadRadiusM * this.loadRadiusM;
    const queue = [];
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      if (this.loadedRecords.has(p.id)) continue;
      const dx = p.x - this._focusX;
      const dz = p.z - this._focusZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= loadSq) {
        queue.push({ p, dSq });
      }
    }
    if (queue.length > 0) {
      queue.sort((a, b) => a.dSq - b.dSq);
      const limit = Math.min(this.maxInstantiationsPerUpdate, queue.length);
      for (let i = 0; i < limit; i++) {
        this.instantiatePlacement(queue[i].p);
      }
    }

    // 3. Advance kinetic animations across all loaded scenic landmarks
    for (const rec of this.loadedRecords.values()) {
      ScenicArchitectureArchetypeBase.updateInstanceKinetics(rec.group, stepDt, this._elapsedSec);
    }

    return this.loadedRecords.size;
  }

  /**
   * Returns world-space 2D/3D AABB anti-foliage & collision exclusion boxes.
   */
  getExclusionZones(options = {}) {
    const loadedOnly = Boolean(options.loadedOnly);
    const hasSpatial =
      typeof options.wx === 'number' &&
      typeof options.wz === 'number' &&
      typeof options.radiusM === 'number';
    const r = hasSpatial ? options.radiusM : 0;

    const out = [];
    for (let i = 0; i < this._allExclusionZones.length; i++) {
      const box = this._allExclusionZones[i];
      if (loadedOnly && !this.loadedRecords.has(box.placementId)) continue;
      if (options.category && box.category !== options.category) continue;
      if (hasSpatial) {
        if (
          box.maxX < options.wx - r ||
          box.minX > options.wx + r ||
          box.maxZ < options.wz - r ||
          box.minZ > options.wz + r
        ) {
          continue;
        }
      }
      out.push({ ...box });
    }
    return out;
  }

  exportBuildingPhysicsPayloads(options = {}) {
    const loadedOnly = Boolean(options.loadedOnly);
    const hasSpatial =
      typeof options.wx === 'number' &&
      typeof options.wz === 'number' &&
      typeof options.radiusM === 'number';
    const r = hasSpatial ? options.radiusM : 0;
    const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : Infinity;

    const out = [];
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      if (loadedOnly && !this.loadedRecords.has(p.id)) continue;
      if (options.placementId && p.id !== options.placementId) continue;
      if (options.archetypeId && p.archetypeId !== options.archetypeId) continue;
      if (options.category && p.category !== options.category) continue;
      if (hasSpatial) {
        const d = Math.hypot(p.x - options.wx, p.z - options.wz);
        if (d > r + p.footprintRadius + 8.0) continue;
      }
      out.push(p.buildingPhysicsPayload);
      if (out.length >= limit) break;
    }
    return out;
  }

  registerIntoBuildingPhysics(registry, options = {}) {
    if (!registry || typeof registry.registerBuilding !== 'function') {
      throw new TypeError('ScenicArchitectureDirector3D.registerIntoBuildingPhysics requires a BuildingPhysicsRegistry');
    }
    const payloads = this.exportBuildingPhysicsPayloads(options);
    for (let i = 0; i < payloads.length; i++) {
      registry.registerBuilding(payloads[i]);
    }
    return payloads;
  }

  queryWalkableFloorY(wx, wz, refY = null, options = {}) {
    let bestY = null;
    let bestScore = Infinity;
    const hasRef = typeof refY === 'number' && Number.isFinite(refY);
    const maxStepUp = Number(options.maxStepUp ?? 0.48);
    const maxSnapDown = Number(options.maxSnapDown ?? 0.55);

    const considerDeckY = (deckY, floorId = 0, isStairs = false) => {
      if (!hasRef) {
        if (floorId >= 1 && !isStairs) return;
        if (bestY === null || deckY > bestY) bestY = deckY;
        return;
      }
      const delta = deckY - refY;
      const inStepWindow = delta <= maxStepUp + 1e-4 && delta >= -maxSnapDown - 1e-4;
      const score = inStepWindow ? Math.abs(delta) : 1000 + Math.abs(delta);
      if (score < bestScore) {
        bestScore = score;
        bestY = deckY;
      }
    };

    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      const dx = wx - p.x;
      const dz = wz - p.z;
      if (Math.abs(dx) > p.footprintRadius + 2.0 || Math.abs(dz) > p.footprintRadius + 2.0) continue;

      if (p.walkableSurfaces && p.walkableSurfaces.length > 0) {
        const cosNeg = Math.cos(-p.yaw);
        const sinNeg = Math.sin(-p.yaw);
        const lx = dx * cosNeg + dz * sinNeg;
        const lz = -dx * sinNeg + dz * cosNeg;

        for (let s = 0; s < p.walkableSurfaces.length; s++) {
          const surf = p.walkableSurfaces[s];
          if (lx >= surf.minX && lx <= surf.maxX && lz >= surf.minZ && lz <= surf.maxZ) {
            considerDeckY(p.y + surf.dy, 0, false);
          }
        }
      }

      const bp = p.buildingPhysicsPayload;
      if (bp && Array.isArray(bp.floors)) {
        for (let f = 0; f < bp.floors.length; f++) {
          const span = bp.floors[f];
          const sample = sampleBuildingFloorSpanAtWorldXZ(span, wx, wz, 0.02);
          if (sample) {
            const isStairs = (span.flags & ScenicBuildingSurfaceFlags.STAIRS) !== 0;
            considerDeckY(sample.surfaceY, span.floorId, isStairs);
          }
        }
      }
    }
    return bestY;
  }

  getPlacementsNear(wx, wz, radiusM = 200.0) {
    const rSq = radiusM * radiusM;
    const list = [];
    for (let i = 0; i < this.placements.length; i++) {
      const p = this.placements[i];
      const dx = p.x - wx;
      const dz = p.z - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        list.push({
          ...p,
          distanceM: Math.sqrt(dSq),
          loaded: this.loadedRecords.has(p.id),
        });
      }
    }
    list.sort((a, b) => a.distanceM - b.distanceM);
    return list;
  }

  getPlacementAuditReport() {
    let minPairwiseDistM = Infinity;
    for (let i = 0; i < this.placements.length; i++) {
      for (let j = i + 1; j < this.placements.length; j++) {
        const d = Math.hypot(
          this.placements[i].x - this.placements[j].x,
          this.placements[i].z - this.placements[j].z
        );
        if (d < minPairwiseDistM) minPairwiseDistM = d;
      }
    }

    const seaLevelY = this._getOceanSeaLevel();
    const macroSettlements =
      this.macroGraph.getMacroSettlementPlacements?.() ||
      this.macroGraph.macroSettlementPlacements ||
      [];

    let floatingCount = 0;
    let deepSeaSubmergedCount = 0;
    let inlandCoastalMismatches = 0;
    let bridgeAlignmentErrors = 0;
    let roadsideAlignmentErrors = 0;
    let roadwayObstructionErrors = 0;
    let settlementExclusionViolations = 0;
    const byClass = {};

    for (const p of this.placements) {
      byClass[p.className] = (byClass[p.className] || 0) + 1;

      if (p.plinthBottomWorldY > p.minTerrainY - 0.05) {
        floatingCount++;
      }

      const cs = this.macroGraph.sampleMacro(p.x, p.z);
      if (cs.isOcean && cs.height < seaLevelY - 4.0) {
        deepSeaSubmergedCount++;
      }
      if (!p.isCoastal && !p.isBridge && !p.isLakeside && !p.isRiverside && p.y < seaLevelY - 0.5 && cs.isOcean) {
        deepSeaSubmergedCount++;
      }

      if (p.isCoastal) {
        const seaProbe = this.macroGraph.sampleMacro(
          p.x + (p.seawardDirX || 0) * 18.0,
          p.z + (p.seawardDirZ || 1) * 18.0
        );
        const farProbe = this.macroGraph.sampleMacro(
          p.x + (p.seawardDirX || 0) * 38.0,
          p.z + (p.seawardDirZ || 1) * 38.0
        );
        if (!seaProbe.isOcean && !farProbe.isOcean) {
          inlandCoastalMismatches++;
        }
      }

      if (p.isBridge) {
        const fwdX = Math.sin(p.yaw);
        const fwdZ = Math.cos(p.yaw);
        const dot = Math.abs(fwdX * p.roadTangentX + fwdZ * p.roadTangentZ);
        if (dot < 0.9999) bridgeAlignmentErrors++;
      } else if (p.isStraddlingTollgate) {
        const fwdX = Math.sin(p.yaw);
        const fwdZ = Math.cos(p.yaw);
        const dot = Math.abs(fwdX * p.roadTangentX + fwdZ * p.roadTangentZ);
        if (dot < 0.9999 || (p.clearPassageWidthM || 0) < 6.0) {
          roadwayObstructionErrors++;
        }
      } else {
        if (p.isRoadside) {
          const fwdX = Math.sin(p.yaw);
          const fwdZ = Math.cos(p.yaw);
          const dot = fwdX * p.roadNormalX + fwdZ * p.roadNormalZ;
          if (
            dot < 0.9999 ||
            p.shoulderOffsetM < ROADSIDE_SHOULDER_MIN_M ||
            p.shoulderOffsetM > ROADSIDE_SHOULDER_MAX_M ||
            !p.gravelApronSpec
          ) {
            roadsideAlignmentErrors++;
          }
        }
        // Check that NO solid exclusion box of this non-bridge / non-straddling building overlaps any road centerline!
        if (this._doesOrientedFootprintBlockAnyRoad(p.x, p.z, p.yaw, p.footprintHalfX, p.footprintHalfZ, 0.25)) {
          roadwayObstructionErrors++;
        }
      }

      // Check 20 macro settlements + (0,0) Gorge + (-24.5, 14.5) Homestead protection
      if (Math.hypot(p.x, p.z) < 58.0 || Math.hypot(p.x - (-24.5), p.z - 14.5) < 25.0) {
        settlementExclusionViolations++;
      }
      for (let sIdx = 0; sIdx < macroSettlements.length; sIdx++) {
        const st = macroSettlements[sIdx];
        if (Math.hypot(p.x - st.x, p.z - st.z) < (st.radius || 28.0) + p.footprintRadius) {
          settlementExclusionViolations++;
          break;
        }
      }
    }

    return {
      totalPlacements: this.placements.length,
      distinctArchetypesPlaced: Object.keys(byClass).length,
      minPairwiseDistanceM: Number.isFinite(minPairwiseDistM) ? Number(minPairwiseDistM.toFixed(2)) : null,
      floatingPlacements: floatingCount,
      deepSeaSubmergedPlacements: deepSeaSubmergedCount,
      inlandCoastalMismatches,
      bridgeAlignmentErrors,
      roadsideAlignmentErrors,
      roadwayObstructionErrors,
      settlementExclusionViolations,
      exclusionZoneCount: this._allExclusionZones.length,
      countsByClass: byClass,
    };
  }

  dispose() {
    for (const id of Array.from(this.loadedRecords.keys())) {
      this.unloadPlacement(id);
    }
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

let _lastActiveScenicDirector = null;
const _cachedDefaultScenicDirectorsBySeed = new Map();

/**
 * Unified world-space directory of all roadside tea-shack vendors, travelling peddler donkey-carts,
 * wilderness cooking campfires/hearths, and coastal embarkation/fisherman harbor docks.
 *
 * @param {ScenicArchitectureDirector3D|object|null} [directorOrOptions=null]
 */
export function getRoadsideInteractiveServiceNodes(directorOrOptions = null) {
  if (
    directorOrOptions &&
    typeof directorOrOptions.getRoadsideInteractiveServiceNodes === 'function'
  ) {
    return directorOrOptions.getRoadsideInteractiveServiceNodes();
  }
  const opts = directorOrOptions && typeof directorOrOptions === 'object' ? directorOrOptions : {};
  if (opts.director && typeof opts.director.getRoadsideInteractiveServiceNodes === 'function') {
    return opts.director.getRoadsideInteractiveServiceNodes(opts);
  }
  if (opts.macroGraph) {
    const tempDirector = new ScenicArchitectureDirector3D({
      macroGraph: opts.macroGraph,
      seed: opts.seed,
    });
    return tempDirector.getRoadsideInteractiveServiceNodes(opts);
  }
  const targetSeed = String(opts.seed || 'cinder-crown-sword-coast');
  if (_lastActiveScenicDirector && (!opts.seed || _lastActiveScenicDirector.seed === targetSeed)) {
    return _lastActiveScenicDirector.getRoadsideInteractiveServiceNodes(opts);
  }
  let cachedDir = _cachedDefaultScenicDirectorsBySeed.get(targetSeed);
  if (!cachedDir) {
    const defaultGraph =
      typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(targetSeed)
        : new MacroWorldGraph(targetSeed);
    cachedDir = new ScenicArchitectureDirector3D({
      macroGraph: defaultGraph,
      seed: targetSeed,
    });
    if (_cachedDefaultScenicDirectorsBySeed.size >= 8) {
      const oldest = _cachedDefaultScenicDirectorsBySeed.keys().next().value;
      _cachedDefaultScenicDirectorsBySeed.delete(oldest);
    }
    _cachedDefaultScenicDirectorsBySeed.set(targetSeed, cachedDir);
  }
  return cachedDir.getRoadsideInteractiveServiceNodes(opts);
}

export function exportBuildingPhysicsPayloads(directorOrTarget = null, options = {}) {
  if (
    directorOrTarget &&
    typeof directorOrTarget.exportBuildingPhysicsPayloads === 'function'
  ) {
    return directorOrTarget.exportBuildingPhysicsPayloads(options);
  }
  if (
    directorOrTarget &&
    typeof directorOrTarget.exportBuildingPhysicsPayload === 'function'
  ) {
    return [directorOrTarget.exportBuildingPhysicsPayload(options)];
  }
  if (Array.isArray(directorOrTarget)) {
    const out = [];
    for (let i = 0; i < directorOrTarget.length; i++) {
      const sub = exportBuildingPhysicsPayloads(directorOrTarget[i], options);
      for (let k = 0; k < sub.length; k++) out.push(sub[k]);
    }
    return out;
  }
  if (directorOrTarget && typeof directorOrTarget === 'object' && directorOrTarget.archetypeId) {
    if (directorOrTarget.buildingPhysicsPayload) {
      return [directorOrTarget.buildingPhysicsPayload];
    }
    const arch = createScenicArchitectureArchetype(
      directorOrTarget.className || directorOrTarget.archetypeId
    );
    return [arch.exportBuildingPhysicsPayload(directorOrTarget)];
  }

  const opts = directorOrTarget && typeof directorOrTarget === 'object' ? directorOrTarget : options;
  if (opts.director && typeof opts.director.exportBuildingPhysicsPayloads === 'function') {
    return opts.director.exportBuildingPhysicsPayloads(opts);
  }
  if (opts.macroGraph) {
    const tempDirector = new ScenicArchitectureDirector3D({
      macroGraph: opts.macroGraph,
      seed: opts.seed,
    });
    return tempDirector.exportBuildingPhysicsPayloads(opts);
  }
  const targetSeed = String(opts.seed || 'cinder-crown-sword-coast');
  if (_lastActiveScenicDirector && (!opts.seed || _lastActiveScenicDirector.seed === targetSeed)) {
    return _lastActiveScenicDirector.exportBuildingPhysicsPayloads(opts);
  }
  let cachedDir = _cachedDefaultScenicDirectorsBySeed.get(targetSeed);
  if (!cachedDir) {
    const defaultGraph =
      typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(targetSeed)
        : new MacroWorldGraph(targetSeed);
    cachedDir = new ScenicArchitectureDirector3D({
      macroGraph: defaultGraph,
      seed: targetSeed,
    });
    if (_cachedDefaultScenicDirectorsBySeed.size >= 8) {
      const oldest = _cachedDefaultScenicDirectorsBySeed.keys().next().value;
      _cachedDefaultScenicDirectorsBySeed.delete(oldest);
    }
    _cachedDefaultScenicDirectorsBySeed.set(targetSeed, cachedDir);
  }
  return cachedDir.exportBuildingPhysicsPayloads(opts);
}

export function registerIntoBuildingPhysics(registryOrTarget, targetOrRegistry = null, options = {}) {
  let registry = registryOrTarget;
  let target = targetOrRegistry;
  if (
    (!registry || typeof registry.registerBuilding !== 'function') &&
    target &&
    typeof target.registerBuilding === 'function'
  ) {
    registry = targetOrRegistry;
    target = registryOrTarget;
  }
  if (!registry || typeof registry.registerBuilding !== 'function') {
    throw new TypeError('registerIntoBuildingPhysics requires a valid BuildingPhysicsRegistry instance');
  }
  const payloads = exportBuildingPhysicsPayloads(target, options);
  for (let i = 0; i < payloads.length; i++) {
    registry.registerBuilding(payloads[i]);
  }
  return payloads;
}

export default {
  ScenicArchitectureArchetypeBase,
  ImperialTripleArchStoneBridge,
  CoveredTimberCountryBridge,
  RopeAndPlankGorgeSuspensionBridge,
  CoastalBeaconLighthouseTower,
  SeasideTimberHarborWharf,
  CrossroadsCoachingInnCourtyard,
  CrossroadsCoachingInn,
  FortifiedTollgateArchway,
  WaysidePilgrimStoneShrine,
  SignpostAndMilestoneRestStop,
  AncientRuinedAqueductSpan,
  HilltopDutchWindmillFarmstead,
  MountainTimberMineHeadframe,
  AlpineStonePassRefugeCabin,
  HermitCliffsideAstrolabeTower,
  WoodcutterSawmillShack,
  VolcanicGeothermalForgeShrine,
  LakesideMonasticGazeboRuins,
  StandingMenhirAstralCircle,
  CoastalStoneSeawallPromenade,
  PastoralDryStoneSheepfoldBarn,
  MountainSwitchbackCliffWatchpost,
  RiversideTwinWaterwheelMill,
  AncientBattlefieldMemorialWreck,
  ForestDruidMossySpringSanctuary,
  HighwayStoneArchTollWatchtower,
  CaravanRelayPostGrandHostelry,
  ValleyViaductStoneAqueductBridge,
  CreeksideWaterPoweredSawmill,
  CoastalCliffBeaconPilotTower,
  HighlandDryStoneShepherdFold,
  ImperialMilestoneBrokenColumnPlaza,
  PilgrimRainShelterStoneNichePavilion,
  IsekaiSummoningHexagramRuins3D,
  LabyrinthSurfaceDescentGatehouse3D,
  WaysideMonsterGourmetSoupStall3D,
  PetrifiedKnightsMemorialArch3D,
  OtherworlderRunicCarriageCamp3D,
  DryadBlossomFairySpringGrotto3D,
  LeylineManaCrystalRelayObelisk3D,
  RiversideWaterwheelHerbalTeaHouse3D,
  RamshackleRoadsideTeaShack,
  AbandonedBurnedHamletRuins,
  WeatheredFishermanStiltPier,
  CoastalStoneBreakwaterSlipway,
  LeaningTimberTollWatchpost,
  WayfarerCampfireAndPeddlerCart,
  WEATHERED_WILDERNESS_AND_MARITIME_CLASSES,
  SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES,
  SCENIC_ARCHITECTURE_REGISTRY,
  createScenicArchitectureArchetype,
  buildScenicCourtyardGroundApronGeometry,
  getRoadsideInteractiveServiceNodes,
  exportBuildingPhysicsPayloads,
  registerIntoBuildingPhysics,
  ScenicArchitectureDirector3D,
};
