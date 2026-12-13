// src/world/expansions/InteriorPropsAndMicroDetails.js
// High-Density Style-2 3D Micro-Voxel Set-Piece, Wrought-Iron Streetlamp & Courtyard Prop Library (0.042m - 0.050m)
// Chronicles of the Cinder Crown (《烬冠之门》)
// Coordinate Contract: Right-handed Three.js space (+Y UP, +Z South/Forward, Y = 0 local ground/waterline plane).
// Grounding Contract: All 23 land set-pieces carry a 3-voxel (-0.13m..-0.15m) flat foundation plinth skirt below Y = 0
// to eliminate half-floating edges on sloped terrain; watercraft carry a 3-voxel hydrodynamic draft below Y = 0 waterline.
// Material & Lighting Contract (Wave-5 Physical Refinement):
// - 6 physical PBR material tiers separating forged iron, polished steel blades, gilded brass/copper
//   (metalness: 0.75..0.86, roughness: 0.25..0.36), weathered oak timber (roughness: 0.65),
//   woven canvas/burlap sacks (roughness: 0.88), and terracotta/rough masonry wells (roughness: 0.92).
// - Per-vertex Contact & Crevice Ambient Occlusion grounding barrels, anvils, crates, and wheels into contact shadows.
// - Short-radius high-decay warm candlelight/hearth PointLights (distance: 7.5..10.5, decay: 2.0) illuminating only
//   nearby flagstones and wood grain without washing out distant architectural shadows.

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';
import { PolymorphicEntityBase, GLOBAL_CONTENT_REGISTRY } from '../../registry/PolymorphicBaseClasses.js';

/* ============================================================================
 * 1. Physical PBR Material Tier Definitions, Contact AO & Geometry Cache
 * ========================================================================== */

export const SET_PIECE_GEOMETRY_CACHE = new Map();

const LAND_SKIRT_VOXELS = 3;
const BOAT_DRAFT_VOXELS = 3;

// High-bit material tier tags encoded in bits 2..4 of MicroVoxelVolume matFlag.
// Bits 0..1 remain strictly MAT_MATTE (0), MAT_METAL (1), or MAT_EMISSIVE (2)
// for 100% bit-level compatibility with buildGreedyVoxelGeometry.
const TIER_IDX_POLISHED_STEEL = 0;
const TIER_IDX_GILDED_BRASS = 1;
const TIER_IDX_FORGED_IRON = 2;
const TIER_IDX_OAK_TIMBER = 3;
const TIER_IDX_WOVEN_FABRIC = 4;
const TIER_IDX_CERAMIC_STONE = 5;

const TIER_POLISHED_STEEL = ((TIER_IDX_POLISHED_STEEL + 1) << 2) | MAT_METAL;
const TIER_GILDED_BRASS = ((TIER_IDX_GILDED_BRASS + 1) << 2) | MAT_METAL;
const TIER_FORGED_IRON = ((TIER_IDX_FORGED_IRON + 1) << 2) | MAT_METAL;
const TIER_OAK_TIMBER = ((TIER_IDX_OAK_TIMBER + 1) << 2) | MAT_MATTE;
const TIER_WOVEN_FABRIC = ((TIER_IDX_WOVEN_FABRIC + 1) << 2) | MAT_MATTE;
const TIER_CERAMIC_STONE = ((TIER_IDX_CERAMIC_STONE + 1) << 2) | MAT_MATTE;

export const PROP_PBR_MATERIAL_SPECS = Object.freeze([
  Object.freeze({
    key: 'polished_steel_blade',
    index: TIER_IDX_POLISHED_STEEL,
    metalness: 0.86,
    roughness: 0.25,
    isMetallic: true,
    description: 'Polished anvil face, weapon rack blades, buckler shield & steel rails',
  }),
  Object.freeze({
    key: 'gilded_brass_copper',
    index: TIER_IDX_GILDED_BRASS,
    metalness: 0.82,
    roughness: 0.29,
    isMetallic: true,
    description: 'Brass merchant balance scale, candelabra, copper alembic coil & storm-lantern hood',
  }),
  Object.freeze({
    key: 'forged_wrought_iron',
    index: TIER_IDX_FORGED_IRON,
    metalness: 0.76,
    roughness: 0.35,
    isMetallic: true,
    description: 'Forged iron anvil base, wrought-iron streetlamp, barrel hoops & cast-iron tripod',
  }),
  Object.freeze({
    key: 'weathered_oak_timber',
    index: TIER_IDX_OAK_TIMBER,
    metalness: 0.04,
    roughness: 0.65,
    isMetallic: false,
    description: 'Weathered oak tables, benches, coopered barrel staves, wagon wheels & cedar shingles',
  }),
  Object.freeze({
    key: 'woven_fabric_burlap',
    index: TIER_IDX_WOVEN_FABRIC,
    metalness: 0.02,
    roughness: 0.88,
    isMetallic: false,
    description: 'Striped canvas awnings, scout tent cloth, burlap grain sacks, banners & hemp rope',
  }),
  Object.freeze({
    key: 'coarse_ceramic_stone',
    index: TIER_IDX_CERAMIC_STONE,
    metalness: 0.03,
    roughness: 0.92,
    isMetallic: false,
    description: 'Terracotta jars, cobblestone well masonry, stone forge hearth & Gothic ashlar plinths',
  }),
]);

export const PROP_PBR_MATERIAL_TIERS = Object.freeze(
  Object.fromEntries(PROP_PBR_MATERIAL_SPECS.map((s) => [s.key, s]))
);

let SHARED_PROP_MATERIALS = null;

function createTieredPropPBRMaterial(spec) {
  const mat = createVoxelPBRMaterial({
    roughness: spec.roughness,
    metalness: spec.metalness,
  });
  const baseOnBeforeCompile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => `cinder-crown-prop-pbr-v14-${spec.key}`;
  mat.onBeforeCompile = (shader, renderer) => {
    if (typeof baseOnBeforeCompile === 'function') {
      baseOnBeforeCompile(shader, renderer);
    }
    // Preserve exact physical tier roughness & metalness uniforms in GPU fragment shader
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'float mvxBaseRough = mix( roughnessFactor, 0.24, mvxMetal );',
        'float mvxBaseRough = roughnessFactor;'
      )
      .replace('mix( metalnessFactor, 0.86, mvxMetal )', 'metalnessFactor');
  };
  mat.name = `PropPBR_${spec.key}`;
  mat.userData.pbrTier = spec.key;
  mat.userData.pbrTierIndex = spec.index;
  mat.userData.physicalRoughness = spec.roughness;
  mat.userData.physicalMetalness = spec.metalness;
  return mat;
}

export function getSharedPropMaterials() {
  if (SHARED_PROP_MATERIALS) return SHARED_PROP_MATERIALS;
  const tierMaterials = PROP_PBR_MATERIAL_SPECS.map((spec) => createTieredPropPBRMaterial(spec));
  const tierByKey = Object.create(null);
  for (let i = 0; i < PROP_PBR_MATERIAL_SPECS.length; i++) {
    tierByKey[PROP_PBR_MATERIAL_SPECS[i].key] = tierMaterials[i];
  }
  const emissiveMaterial = createVoxelEmissiveMaterial({ peakHdr: 1.12 });
  emissiveMaterial.name = 'PropWarmCandleEmissive';

  SHARED_PROP_MATERIALS = {
    pbrMaterial: tierByKey.weathered_oak_timber,
    emissiveMaterial,
    tierMaterials,
    tierByKey,
  };
  return SHARED_PROP_MATERIALS;
}

function resolvePropMaterials(materials) {
  const defaults = getSharedPropMaterials();
  if (!materials || materials === defaults) return defaults;
  if (materials.isMaterial) {
    return {
      pbrMaterial: materials,
      emissiveMaterial: defaults.emissiveMaterial,
      tierMaterials: PROP_PBR_MATERIAL_SPECS.map(() => materials),
      tierByKey: defaults.tierByKey,
      disablePointLights: Boolean(materials.disablePointLights),
    };
  }
  const resolvedTierMaterials =
    Array.isArray(materials.tierMaterials) && materials.tierMaterials.length === PROP_PBR_MATERIAL_SPECS.length
      ? materials.tierMaterials
      : materials.forceSingleMaterial && (materials.pbrMaterial || materials.solid)
        ? PROP_PBR_MATERIAL_SPECS.map(() => materials.pbrMaterial || materials.solid)
        : defaults.tierMaterials;

  return {
    pbrMaterial: materials.pbrMaterial || materials.solid || defaults.pbrMaterial,
    emissiveMaterial: materials.emissiveMaterial || materials.emissive || defaults.emissiveMaterial,
    tierMaterials: resolvedTierMaterials,
    tierByKey: defaults.tierByKey,
    disablePointLights: Boolean(materials.disablePointLights),
  };
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clampFloat(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Classifies a greedy-meshed quad into one of the 6 physical PBR material tiers.
 * Uses explicit high-bit tier tag when stamped, with deterministic RGB/material-flag fallback.
 */
function classifyPropVoxelTierIndex(rawPacked, vy, isWatercraft) {
  const explicitTag = (rawPacked >>> 26) & 0x0f;
  if (explicitTag >= 1 && explicitTag <= 6) {
    return explicitTag - 1;
  }

  const baseFlag = (rawPacked >>> 24) & 0x03;
  const rgb = rawPacked & 0xffffff;
  const r = (rgb >>> 16) & 0xff;
  const g = (rgb >>> 8) & 0xff;
  const b = rgb & 0xff;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

  if (baseFlag === MAT_METAL) {
    // Warm gilded brass, bronze, copper coils & lantern hoods
    if (r > b * 1.32 && g > b * 1.05) {
      return TIER_IDX_GILDED_BRASS;
    }
    // Bright polished steel blades, anvil face, silver standards & steel rails
    if (maxC >= 0x8c) {
      return TIER_IDX_POLISHED_STEEL;
    }
    // Forged cast-iron, wrought-iron streetlamps, barrel hoops, tripods & obsidian claws
    return TIER_IDX_FORGED_IRON;
  }

  // Below-ground foundation skirt on land props defaults to rough masonry/earth
  if (!isWatercraft && vy < LAND_SKIRT_VOXELS) {
    return TIER_IDX_CERAMIC_STONE;
  }

  // Terracotta amphorae / red clay pots
  if (
    rgb === 0xb85d3b ||
    rgb === 0x9f4a2c ||
    rgb === 0xc96a44 ||
    rgb === 0x853a20
  ) {
    return TIER_IDX_CERAMIC_STONE;
  }

  // Woven canvas awnings, dyed cloth bolts, banners, burlap sacks, tent cloth, hemp ropes & parchment
  if (
    rgb === 0xc8b28e ||
    rgb === 0xb89f78 ||
    rgb === 0xd6c3a5 ||
    rgb === 0xd6c5a9 ||
    rgb === 0xb89f7d ||
    rgb === 0xbca37f ||
    rgb === 0xf5f0e6 ||
    rgb === 0xe7dcc8 ||
    rgb === 0xfef3c7 ||
    rgb === 0xebe0cc ||
    rgb === 0xdccdb4 ||
    rgb === 0xe0d1b8 ||
    rgb === 0xcfbe9f ||
    rgb === 0xbca88e ||
    rgb === 0x9a7b56 ||
    rgb === 0x846542 ||
    rgb === 0x881b1b ||
    rgb === 0x991b1b ||
    rgb === 0xb91c1c ||
    rgb === 0x7f1d1d ||
    rgb === 0x1e40af ||
    rgb === 0x1d4ed8 ||
    rgb === 0x0f766e ||
    rgb === 0x2d6a5e
  ) {
    return TIER_IDX_WOVEN_FABRIC;
  }

  // Low-saturation stone, cobblestone well masonry, slate, bone & mortar
  if (sat < 0.24) {
    return TIER_IDX_CERAMIC_STONE;
  }

  // Warm brown/amber oak timber planks, walnut legs, barrel staves, wheel spokes & shingles
  if (r > g && g >= b * 0.85 && maxC <= 0xd8) {
    return TIER_IDX_OAK_TIMBER;
  }

  return TIER_IDX_CERAMIC_STONE;
}

/**
 * Injects per-vertex Contact & Crevice Ambient Occlusion (Contact Vertex AO) into both `aCavity`
 * and linear vertex `color`, then splits the greedy-meshed solid BufferGeometry into dedicated
 * physical PBR material tier geometries so every surface renders with accurate roughness/metalness.
 */
function buildTieredAndContactShadedPropSlices(baseGeometry, vol, vs, originOffset, isWatercraft) {
  const posAttr = baseGeometry.getAttribute('position');
  const normAttr = baseGeometry.getAttribute('normal');
  const colAttr = baseGeometry.getAttribute('color');
  const uvAttr = baseGeometry.getAttribute('uv');
  const cavityAttr = baseGeometry.getAttribute('aCavity');
  const idxAttr = baseGeometry.getIndex();

  if (!posAttr || !idxAttr || posAttr.count === 0) {
    return [];
  }

  const vCount = posAttr.count;
  const quadCount = (vCount / 4) | 0;
  const posArr = posAttr.array;
  const normArr = normAttr.array;
  const colArr = colAttr.array;
  const uvArr = uvAttr.array;
  const cavArr = cavityAttr ? cavityAttr.array : new Float32Array(vCount);
  const idxArr = idxAttr.array;

  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const strideZ = vol.strideZ;
  const strideY = vol.strideY;
  const vData = vol.data;

  // 1. Per-Vertex Contact & Crevice Ambient Occlusion (anchors barrels, anvils, crates & wheels to Y = 0)
  const contactSpanM = isWatercraft ? 0.24 : 0.30;
  const soffitSpanM = 0.72;

  for (let v = 0; v < vCount; v++) {
    const p3 = v * 3;
    const px = posArr[p3];
    const py = posArr[p3 + 1];
    const pz = posArr[p3 + 2];
    const ny = normArr[p3 + 1];

    // Ground/waterline contact gradient peaking at Y = 0
    let groundOcc = 0.0;
    if (py >= -vs * 0.65) {
      if (py <= contactSpanM) {
        const t = 1.0 - clampFloat(Math.max(0.0, py) / contactSpanM, 0.0, 1.0);
        groundOcc = t * t;
      }
    } else {
      // Exposed downhill foundation plinth skirt stays naturally grounded
      groundOcc = 0.72;
    }

    // Downward-facing soffit/underside shadow under tables, wagon chassis, barrel chimes & anvil overhangs
    let undersideOcc = 0.0;
    if (ny < -0.45 && py > -0.02 && py < soffitSpanM) {
      undersideOcc = (1.0 - clampFloat(py / soffitSpanM, 0.0, 1.0)) * 0.34;
    }

    // 3D multi-voxel concave pocket & overhang occlusion sampling around vertex corner
    const gx = clampInt(Math.round((px - originOffset.x) / vs), 0, sx - 1);
    const gy = clampInt(Math.round((py - originOffset.y) / vs), 0, sy - 1);
    const gz = clampInt(Math.round((pz - originOffset.z) / vs), 0, sz - 1);

    let occHits = 0;
    const yAbove1 = gy + 1;
    const yAbove2 = gy + 2;
    if (yAbove1 < sy) {
      const y1Off = yAbove1 * strideY;
      if (gx > 0 && vData[y1Off + gz * strideZ + (gx - 1)] !== 0) occHits++;
      if (gx + 1 < sx && vData[y1Off + gz * strideZ + (gx + 1)] !== 0) occHits++;
      if (gz > 0 && vData[y1Off + (gz - 1) * strideZ + gx] !== 0) occHits++;
      if (gz + 1 < sz && vData[y1Off + (gz + 1) * strideZ + gx] !== 0) occHits++;
    }
    if (yAbove2 < sy && vData[yAbove2 * strideY + gz * strideZ + gx] !== 0) {
      occHits += 2;
    }
    const creviceOcc = Math.min(1.0, occHits / 6.0);

    // Elevate cavity occlusion attribute (drives shader diffuse & specular pocket suppression)
    const oldCav = cavArr[v];
    const cavBoost = groundOcc * 0.50 + undersideOcc + creviceOcc * 0.34;
    cavArr[v] = Math.min(0.95, oldCav + cavBoost * (1.0 - oldCav * 0.52));

    // Cool-umber physical contact shadow darkening on linear vertex albedo (never crushes to dead black)
    const darken = Math.min(0.48, groundOcc * 0.38 + undersideOcc * 0.25 + creviceOcc * 0.18);
    colArr[p3] *= 1.0 - darken * 1.04;
    colArr[p3 + 1] *= 1.0 - darken * 1.00;
    colArr[p3 + 2] *= 1.0 - darken * 0.87;
  }

  // 2. Classify each quad into its exact physical PBR tier
  const numTiers = PROP_PBR_MATERIAL_SPECS.length;
  const quadTiers = new Uint8Array(quadCount);
  const tierCounts = new Int32Array(numTiers);

  for (let q = 0; q < quadCount; q++) {
    const pBase = q * 12;
    const cx = 0.25 * (posArr[pBase] + posArr[pBase + 3] + posArr[pBase + 6] + posArr[pBase + 9]);
    const cy = 0.25 * (posArr[pBase + 1] + posArr[pBase + 4] + posArr[pBase + 7] + posArr[pBase + 10]);
    const cz = 0.25 * (posArr[pBase + 2] + posArr[pBase + 5] + posArr[pBase + 8] + posArr[pBase + 11]);
    const nx = normArr[pBase];
    const ny = normArr[pBase + 1];
    const nz = normArr[pBase + 2];

    const vx = clampInt(Math.floor((cx - originOffset.x - nx * vs * 0.5) / vs), 0, sx - 1);
    const vy = clampInt(Math.floor((cy - originOffset.y - ny * vs * 0.5) / vs), 0, sy - 1);
    const vz = clampInt(Math.floor((cz - originOffset.z - nz * vs * 0.5) / vs), 0, sz - 1);

    let rawPacked = vData[vy * strideY + vz * strideZ + vx];
    if (rawPacked === 0) {
      // Fallback 1-cell neighborhood probe if quad midpoint landed on boundary
      outerProbe: for (let dy = -1; dy <= 1; dy++) {
        const py2 = vy + dy;
        if (py2 < 0 || py2 >= sy) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const pz2 = vz + dz;
          if (pz2 < 0 || pz2 >= sz) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const px2 = vx + dx;
            if (px2 < 0 || px2 >= sx) continue;
            const cand = vData[py2 * strideY + pz2 * strideZ + px2];
            if (cand !== 0 && ((cand >>> 24) & 0x03) !== MAT_EMISSIVE) {
              rawPacked = cand;
              break outerProbe;
            }
          }
        }
      }
    }

    const tIdx = classifyPropVoxelTierIndex(rawPacked, vy, isWatercraft);
    quadTiers[q] = tIdx;
    tierCounts[tIdx]++;
  }

  // 3. Emit exact-sized standalone BufferGeometry per active PBR tier
  const slices = [];
  for (let tIdx = 0; tIdx < numTiers; tIdx++) {
    const qTotal = tierCounts[tIdx];
    if (qTotal <= 0) continue;

    const spec = PROP_PBR_MATERIAL_SPECS[tIdx];
    const tVCount = qTotal * 4;
    const tICount = qTotal * 6;

    const tPos = new Float32Array(qTotal * 12);
    const tNorm = new Float32Array(qTotal * 12);
    const tCol = new Float32Array(qTotal * 12);
    const tUv = new Float32Array(qTotal * 8);
    const tMetal = new Float32Array(tVCount);
    const tCav = new Float32Array(tVCount);
    const tIndices = tVCount <= 65535 ? new Uint16Array(tICount) : new Uint32Array(tICount);

    if (spec.isMetallic) {
      tMetal.fill(1.0);
    }

    let writeQ = 0;
    for (let q = 0; q < quadCount; q++) {
      if (quadTiers[q] !== tIdx) continue;

      const srcP = q * 12;
      const dstP = writeQ * 12;
      for (let k = 0; k < 12; k++) {
        tPos[dstP + k] = posArr[srcP + k];
        tNorm[dstP + k] = normArr[srcP + k];
        tCol[dstP + k] = colArr[srcP + k];
      }

      const srcUv = q * 8;
      const dstUv = writeQ * 8;
      for (let k = 0; k < 8; k++) {
        tUv[dstUv + k] = uvArr[srcUv + k];
      }

      const srcV = q * 4;
      const dstV = writeQ * 4;
      for (let k = 0; k < 4; k++) {
        tCav[dstV + k] = cavArr[srcV + k];
      }

      const srcI = q * 6;
      const dstI = writeQ * 6;
      for (let k = 0; k < 6; k++) {
        tIndices[dstI + k] = dstV + (idxArr[srcI + k] - srcV);
      }

      writeQ++;
    }

    const tierGeom = new THREE.BufferGeometry();
    tierGeom.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    tierGeom.setAttribute('normal', new THREE.BufferAttribute(tNorm, 3));
    tierGeom.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
    tierGeom.setAttribute('uv', new THREE.BufferAttribute(tUv, 2));
    tierGeom.setAttribute('aMetal', new THREE.BufferAttribute(tMetal, 1));
    tierGeom.setAttribute('aCavity', new THREE.BufferAttribute(tCav, 1));
    tierGeom.setIndex(new THREE.BufferAttribute(tIndices, 1));
    tierGeom.computeBoundingBox();
    tierGeom.computeBoundingSphere();

    slices.push({
      tierIndex: tIdx,
      tierKey: spec.key,
      quadCount: qTotal,
      geometry: tierGeom,
    });
  }

  return slices;
}

/**
 * Wraps a sculpted land set-piece volume with a flat-bottomed 3-voxel foundation plinth skirt
 * underneath its contact footprint (y = 0..2 below ground, y >= 3 at/above local Y = 0).
 * On flat courtyards the skirt sits invisibly below Y = 0; on sloped roads/hillsides it prevents
 * downhill corners, wheels, or table legs from hanging in mid-air.
 */
function attachGroundedFoundationSkirt(rawVol, skirtTheme = 'courtyard_flagstone') {
  const sx = rawVol.sx;
  const sy = rawVol.sy;
  const sz = rawVol.sz;
  const src = rawVol.data;

  // Measure lower-body contact bounding box across the bottom 10 voxel layers
  const scanTopY = Math.min(sy - 1, 10);
  let minX = sx;
  let maxX = -1;
  let minZ = sz;
  let maxZ = -1;

  for (let y = 0; y <= scanTopY; y++) {
    const yOff = y * rawVol.strideY;
    for (let z = 0; z < sz; z++) {
      const zOff = yOff + z * sx;
      for (let x = 0; x < sx; x++) {
        if (src[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }

  if (maxX < minX) {
    minX = 2;
    maxX = sx - 3;
    minZ = 2;
    maxZ = sz - 3;
  }

  const out = new MicroVoxelVolume(sx, sy + LAND_SKIRT_VOXELS, sz);
  out.data.set(src, LAND_SKIRT_VOXELS * rawVol.strideY);

  const x0Outer = Math.max(0, minX - 1);
  const x1Outer = Math.min(sx - 1, maxX + 1);
  const z0Outer = Math.max(0, minZ - 1);
  const z1Outer = Math.min(sz - 1, maxZ + 1);

  const x0Top = Math.max(0, minX);
  const x1Top = Math.min(sx - 1, maxX);
  const z0Top = Math.max(0, minZ);
  const z1Top = Math.min(sz - 1, maxZ);

  let baseShader = MOSSY_STONE_FN;
  let rimShader = WEATHERED_STONE_FN;
  let mat = TIER_CERAMIC_STONE;

  if (skirtTheme === 'forge_cobble') {
    baseShader = SOOT_COBBLE_SKIRT_FN;
    rimShader = WEATHERED_STONE_FN;
  } else if (skirtTheme === 'compacted_roadbed') {
    baseShader = COMPACTED_ROADBED_FN;
    rimShader = MOSSY_STONE_FN;
  } else if (skirtTheme === 'sanctum_ashlar') {
    baseShader = SANCTUM_ASHLAR_FN;
    rimShader = MOSSY_STONE_FN;
  } else if (skirtTheme === 'obsidian_plinth') {
    baseShader = OBSIDIAN_PLINTH_FN;
    rimShader = OBSIDIAN_PLINTH_FN;
    mat = TIER_FORGED_IRON;
  } else if (skirtTheme === 'forest_humus') {
    baseShader = FOREST_HUMUS_SKIRT_FN;
    rimShader = MOSSY_STONE_FN;
  } else {
    baseShader = COURTYARD_FLAGSTONE_FN;
    rimShader = WEATHERED_STONE_FN;
  }

  // Stepped bevelled foundation apron: wide flat base at y=0..1, flush sill at y=2
  out.box(x0Outer, 0, z0Outer, x1Outer, 1, z1Outer, rimShader, mat);
  out.box(x0Top, 1, z0Top, x1Top, 2, z1Top, baseShader, mat);

  return out;
}

function getOrBuildSetPieceTemplate(entry) {
  let cached = SET_PIECE_GEOMETRY_CACHE.get(entry.id);
  if (cached) return cached;

  const defaults = getSharedPropMaterials();
  const vs = entry.voxelSize;
  const rawVol = entry.sculptFn();

  const isWatercraft = Boolean(entry.isWatercraft);
  const effectiveBaseOffsetVox =
    typeof entry.baseYOffsetVox === 'number'
      ? entry.baseYOffsetVox
      : isWatercraft
        ? -BOAT_DRAFT_VOXELS
        : -LAND_SKIRT_VOXELS;

  const vol = isWatercraft
    ? rawVol
    : attachGroundedFoundationSkirt(rawVol, entry.skirtTheme || 'courtyard_flagstone');

  const originOffset = {
    x: -0.5 * vol.sx * vs,
    y: effectiveBaseOffsetVox * vs,
    z: -0.5 * vol.sz * vs,
  };

  const builtGroup = buildVoxelMeshGroup(vol, vs, originOffset, defaults);
  const stats = builtGroup.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

  let rawSolidGeometry = null;
  let emissiveGeometry = null;
  for (const child of builtGroup.children) {
    if (child.name === 'voxel_solid') {
      if (stats.solidQuads > 0) {
        rawSolidGeometry = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    } else if (child.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) {
        emissiveGeometry = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    }
  }

  let tierSlices = [];
  if (rawSolidGeometry && stats.solidQuads > 0) {
    tierSlices = buildTieredAndContactShadedPropSlices(
      rawSolidGeometry,
      vol,
      vs,
      originOffset,
      isWatercraft
    );
    rawSolidGeometry.dispose();
  }

  // Pick dominant slice as primary solidGeometry reference for backward compatibility
  let primarySlice = tierSlices[0] || null;
  for (let i = 1; i < tierSlices.length; i++) {
    if (tierSlices[i].quadCount > primarySlice.quadCount) {
      primarySlice = tierSlices[i];
    }
  }

  const aboveGroundVox = Math.max(1, vol.sy + Math.min(0, effectiveBaseOffsetVox));

  cached = {
    id: entry.id,
    solidName: `${entry.id}_solid`,
    emissiveName: `${entry.id}_emissive`,
    groupName: `SetPiece_${entry.id}`,
    solidGeometry: primarySlice ? primarySlice.geometry : null,
    tierSlices,
    emissiveGeometry,
    hasSolid: tierSlices.length > 0,
    hasEmissive: Boolean(emissiveGeometry && stats.emissiveQuads > 0),
    stats,
    baseYOffsetM: Number((effectiveBaseOffsetVox * vs).toFixed(4)),
    dimensions: {
      width: Number((vol.sx * vs).toFixed(3)),
      height: Number((aboveGroundVox * vs).toFixed(3)),
      depth: Number((vol.sz * vs).toFixed(3)),
    },
  };

  SET_PIECE_GEOMETRY_CACHE.set(entry.id, cached);
  return cached;
}

/* ============================================================================
 * 2. 0.045m Micro-Voxel Architectural & Set-Piece Sculpting Helpers
 * ========================================================================== */

function hash3(x, y, z) {
  return (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) & 0xff;
}

// Grain-aligned & course-aligned shaders keep wood planks and stone courses crisp
// at 0.045m resolution while allowing greedy-mesh merging along plank runs.
const OAK_TIMBER_FN = (x, y, z) => {
  const h = hash3(x >> 2, y >> 1, z >> 2);
  if (h < 86) return 0x6e472b;
  if (h < 178) return 0x5c3a21;
  return 0x7c5333;
};

const OAK_PLANK_X_FN = (x, y, z) => {
  if ((z & 3) === 0) return 0x4a2e19;
  const h = hash3(x >> 3, y, z >> 1);
  return h < 105 ? 0x6e472b : h < 195 ? 0x825836 : 0x5c3a21;
};

const OAK_PLANK_Z_FN = (x, y, z) => {
  if ((x & 3) === 0) return 0x4a2e19;
  const h = hash3(x >> 1, y, z >> 3);
  return h < 105 ? 0x6e472b : h < 195 ? 0x825836 : 0x5c3a21;
};

const DARK_TIMBER_FN = (x, y, z) => {
  const h = hash3(x >> 2, y >> 2, z >> 2);
  return h < 138 ? 0x3e2723 : 0x4e342e;
};

const CEDAR_SHINGLE_FN = (x, y, z) => {
  const course = (y + (x >> 1)) & 3;
  if (course === 0) return 0x3b1d0e;
  const h = hash3(x >> 1, y, z >> 1);
  return h < 118 ? 0x5c341d : h < 210 ? 0x6e4226 : 0x4a2713;
};

const WEATHERED_STONE_FN = (x, y, z) => {
  const stagger = (y & 1) * 2;
  const h = hash3((x + stagger) >> 2, y >> 1, (z + stagger) >> 2);
  if (h < 88) return 0x78716c;
  if (h < 182) return 0x6e6a63;
  return 0x57534e;
};

const MOSSY_STONE_FN = (x, y, z) => {
  const stagger = ((y >> 1) & 1) * 2;
  if ((y & 1) === 0 && (((x + stagger) & 3) === 0 || ((z + stagger) & 3) === 0)) {
    return 0x44403c;
  }
  const h = hash3((x + stagger) >> 1, y >> 1, (z + stagger) >> 1);
  if (h < 40) return 0x4d7c0f;
  if (h < 126) return 0x78716c;
  if (h < 205) return 0x68635c;
  return 0x878078;
};

const COURTYARD_FLAGSTONE_FN = (x, y, z) => {
  if ((x & 7) === 0 || (z & 7) === 0) return 0x44403c;
  const h = hash3(x >> 2, y, z >> 2);
  return h < 95 ? 0x78716c : h < 190 ? 0x6b655e : 0x857f78;
};

const SOOT_COBBLE_SKIRT_FN = (x, y, z) => {
  if ((x & 3) === 0 && (z & 3) === 0) return 0x292524;
  const h = hash3(x >> 1, y, z >> 1);
  return h < 110 ? 0x44403c : h < 200 ? 0x57534e : 0x3a3633;
};

const COMPACTED_ROADBED_FN = (x, y, z) => {
  const h = hash3(x >> 2, y, z >> 2);
  return h < 105 ? 0x6b5b47 : h < 195 ? 0x5c4d3c : 0x7a6953;
};

const SANCTUM_ASHLAR_FN = (x, y, z) => {
  if ((x & 7) === 0 || (z & 7) === 0) return 0x57534e;
  const h = hash3(x >> 2, y, z >> 2);
  return h < 120 ? 0x969088 : h < 210 ? 0x827c75 : 0xa8a29e;
};

const OBSIDIAN_PLINTH_FN = (x, y, z) => {
  const h = hash3(x >> 2, y, z >> 2);
  return h < 145 ? 0x14151c : 0x1f222d;
};

const FOREST_HUMUS_SKIRT_FN = (x, y, z) => {
  const h = hash3(x >> 2, y, z >> 2);
  return h < 80 ? 0x365314 : h < 175 ? 0x3f2e21 : 0x273b12;
};

const CAST_IRON_FN = (x, y, z) => {
  const h = hash3(x >> 1, y >> 2, z >> 1);
  return h < 150 ? 0x282c34 : h < 225 ? 0x363c46 : 0x434a56;
};

const POLISHED_STEEL_FN = (x, y, z) => {
  const h = hash3(x >> 1, y >> 1, z >> 1);
  return h < 110 ? 0xcbd5e1 : h < 205 ? 0xe2e8f0 : 0x94a3b8;
};

const COPPER_TRIM_FN = (x, y, z) => {
  const h = hash3(x >> 1, y >> 1, z >> 1);
  return h < 138 ? 0xb45309 : h < 225 ? 0xd97706 : 0x92400e;
};

const GILDED_BRASS_FN = (x, y, z) => {
  const h = hash3(x >> 1, y >> 1, z >> 1);
  return h < 125 ? 0xd97706 : h < 215 ? 0xf59e0b : 0xb45309;
};

const TERRACOTTA_CLAY_FN = (x, y, z) => {
  const h = hash3(x >> 1, y, z >> 1);
  return h < 120 ? 0xb85d3b : h < 205 ? 0x9f4a2c : 0xc96a44;
};

const BURLAP_SACK_FN = (x, y, z) => {
  const h = hash3(x >> 1, y >> 1, z >> 1);
  return h < 135 ? 0xc8b28e : h < 215 ? 0xb89f78 : 0xd6c3a5;
};

/**
 * Sculpts a coarse terracotta pottery amphora / storage jar (`roughness: 0.92`) with cork or cord lip.
 */
function sculptTerracottaPot(vol, cx, baseY, cz, height = 8, bellyR = 2.6) {
  for (let dy = 0; dy < height; dy++) {
    const t = dy / Math.max(1, height - 1);
    const profile =
      t < 0.65
        ? 0.68 + Math.sin((t / 0.65) * Math.PI * 0.78) * 0.36
        : t < 0.85
          ? 0.56
          : 0.72;
    const r = Math.max(1.1, bellyR * profile);
    vol.cylinder(cx, cz, baseY + dy, baseY + dy, r, r, TERRACOTTA_CLAY_FN, TIER_CERAMIC_STONE);
  }
  vol.cylinder(cx, cz, baseY + height - 1, baseY + height - 1, bellyR * 0.42, bellyR * 0.42, 0x5c3a21, TIER_OAK_TIMBER);
}

/**
 * Sculpts a tied burlap grain sack (`roughness: 0.88`) with hemp cord cinch & gathered top ears.
 */
function sculptBurlapGrainSack(vol, cx, baseY, cz, rx = 3.6, ry = 3.4, rz = 3.2) {
  vol.ellipsoid(cx, baseY + ry * 0.88, cz, rx, ry, rz, BURLAP_SACK_FN, TIER_WOVEN_FABRIC);
  const neckY = Math.round(baseY + ry * 1.65);
  vol.cylinder(cx, cz, neckY, neckY, rx * 0.45, rx * 0.45, 0x92400e, TIER_WOVEN_FABRIC);
  vol.cylinder(cx, cz, neckY + 1, neckY + 2, rx * 0.52, rx * 0.62, BURLAP_SACK_FN, TIER_WOVEN_FABRIC);
}

/**
 * Sculpts a fine multi-spoked (configurable 8..12 spokes) iron-rimmed wooden wagon or cart wheel
 * perpendicular to the X axis spanning [wheelX .. wheelX + thickness - 1],
 * centered at (cy, cz) with outer radius `radius`, iron hub bands, and brass axle linchpin.
 */
function sculptWheelYZ(
  vol,
  wheelX,
  cy,
  cz,
  radius,
  woodHex = 0x6e472b,
  tireHex = 0x282c34,
  thickness = 2,
  spokeCount = 10
) {
  const rOuterSq = radius * radius;
  const rTireInnerSq = (radius - 1.15) * (radius - 1.15);
  const rFelloeInnerSq = (radius - 2.38) * (radius - 2.38);
  const minY = Math.max(0, Math.floor(cy - radius));
  const maxY = Math.min(vol.sy - 1, Math.ceil(cy + radius));
  const minZ = Math.max(0, Math.floor(cz - radius));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + radius));
  const xEnd = Math.min(vol.sx - 1, wheelX + thickness - 1);

  // Radial turned oak spokes
  const spokeReach = Math.max(2, radius - 1.75);
  for (let s = 0; s < spokeCount; s++) {
    const ang = (s * Math.PI * 2) / spokeCount;
    const ey = cy + Math.sin(ang) * spokeReach;
    const ez = cz + Math.cos(ang) * spokeReach;
    const spokeCol = (s & 1) === 0 ? woodHex : 0x825836;
    for (let wx = wheelX; wx <= xEnd; wx++) {
      vol.line(wx, cy, cz, wx, ey, ez, 0.52, spokeCol, TIER_OAK_TIMBER);
    }
  }

  // Segmented oak felloe rim, iron rim rivets & forged iron outer tire band
  for (let y = minY; y <= maxY; y++) {
    const dy = y - cy;
    for (let z = minZ; z <= maxZ; z++) {
      const dz = z - cz;
      const d2 = dy * dy + dz * dz;
      if (d2 <= rOuterSq && d2 >= rTireInnerSq) {
        const isRivet = ((y + z) & 3) === 0;
        for (let wx = wheelX; wx <= xEnd; wx++) {
          vol.set(wx, y, z, isRivet ? 0x4b5563 : tireHex, TIER_FORGED_IRON);
        }
      } else if (d2 < rTireInnerSq && d2 >= rFelloeInnerSq) {
        const segCol = ((y >> 1) ^ (z >> 1)) & 1 ? woodHex : 0x5c3a21;
        for (let wx = wheelX; wx <= xEnd; wx++) {
          vol.set(wx, y, z, segCol, TIER_OAK_TIMBER);
        }
      }
    }
  }

  // Projecting iron-hooped nave hub & brass axle linchpin cap
  vol.box(
    Math.max(0, wheelX - 1),
    Math.round(cy - 1.6),
    Math.round(cz - 1.6),
    Math.min(vol.sx - 1, xEnd + 1),
    Math.round(cy + 1.6),
    Math.round(cz + 1.6),
    tireHex,
    TIER_FORGED_IRON
  );
  const outerCapX = wheelX < vol.sx * 0.5 ? Math.max(0, wheelX - 1) : Math.min(vol.sx - 1, xEnd + 1);
  vol.set(outerCapX, Math.round(cy), Math.round(cz), 0xd97706, TIER_GILDED_BRASS);
}

/**
 * Sculpts a hollow iron-framed hexagonal glowing storm lantern with a pointed hammered-copper cap
 * and subtle verdigris patina eave trim.
 */
function sculptHexStormLantern(
  vol,
  cx,
  baseY,
  cz,
  {
    large = false,
    frameHex = 0x282c34,
    capHex = 0xb45309,
    glowHex = 0xffb340,
    coreHex = 0xfff7cc,
  } = {}
) {
  if (!large) {
    // Bottom brass finial drop & hexagonal iron cup
    vol.set(cx, baseY, cz, 0xd97706, TIER_GILDED_BRASS);
    vol.cylinder(cx, cz, baseY + 1, baseY + 1, 2.1, 2.1, frameHex, TIER_FORGED_IRON);
    // Dual-tone warm amber glass chamber + bright incandescent wick heart
    vol.cylinder(cx, cz, baseY + 2, baseY + 5, 1.8, 2.0, glowHex, MAT_EMISSIVE);
    vol.box(cx, baseY + 3, cz, cx, baseY + 4, cz, coreHex, MAT_EMISSIVE);
    // 4 slender outer wrought-iron corner ribs leaving glowing glass panes exposed
    for (const [dx, dz] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ]) {
      vol.box(cx + dx, baseY + 2, cz + dz, cx + dx, baseY + 5, cz + dz, frameHex, TIER_FORGED_IRON);
    }
    // Pointed hammered-copper storm hood with verdigris eave accent & top brass suspension ring
    vol.cylinder(cx, cz, baseY + 6, baseY + 6, 2.65, 2.65, frameHex, TIER_FORGED_IRON);
    vol.cylinder(cx, cz, baseY + 7, baseY + 8, 2.15, 0.85, capHex, TIER_GILDED_BRASS);
    vol.set(cx + 1, baseY + 7, cz, 0x2d7a6e, TIER_GILDED_BRASS);
    vol.set(cx, baseY + 9, cz, 0xd97706, TIER_GILDED_BRASS);
    return;
  }

  // Hero 6-sided hollow wrought-iron storm lantern (16 voxels tall @ 0.044m = ~0.70m)
  vol.set(cx, baseY, cz, 0xd97706, TIER_GILDED_BRASS);
  vol.set(cx, baseY + 1, cz, frameHex, TIER_FORGED_IRON);
  vol.cylinder(cx, cz, baseY + 2, baseY + 2, 2.4, 3.0, frameHex, TIER_FORGED_IRON);

  // Layered hexagonal warm-amber to honey-gold glass core tapering outward toward eave
  for (let dy = 0; dy <= 6; dy++) {
    const y = baseY + 3 + dy;
    const rGlass = 2.15 + dy * 0.11;
    const bandGlow = dy <= 1 || dy >= 5 ? 0xff9e2c : glowHex;
    vol.cylinder(cx, cz, y, y, rGlass, rGlass, bandGlow, MAT_EMISSIVE);
  }
  // Inner incandescent beeswax candle stand & white-gold flame core
  vol.set(cx, baseY + 3, cz, 0xfef3c7, TIER_WOVEN_FABRIC);
  vol.box(cx, baseY + 4, cz, cx, baseY + 7, cz, coreHex, MAT_EMISSIVE);

  // 6 true hexagonal wrought-iron corner mullions around the glass panes
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3 + Math.PI / 6;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    for (let dy = 0; dy <= 6; dy++) {
      const y = baseY + 3 + dy;
      const rBar = 2.58 + dy * 0.12;
      const bx = Math.round(cx + c * rBar);
      const bz = Math.round(cz + s * rBar);
      vol.set(bx, y, bz, frameHex, TIER_FORGED_IRON);
    }
  }

  // Upper wrought-iron cornice + hammered copper pagoda hood with verdigris rim + brass ring
  vol.cylinder(cx, cz, baseY + 10, baseY + 10, 3.85, 3.85, frameHex, TIER_FORGED_IRON);
  vol.cylinder(cx, cz, baseY + 11, baseY + 11, 3.35, 3.05, 0x2d6a5e, TIER_GILDED_BRASS);
  vol.cylinder(cx, cz, baseY + 12, baseY + 13, 2.7, 1.0, capHex, TIER_GILDED_BRASS);
  vol.set(cx, baseY + 14, cz, 0xf59e0b, TIER_GILDED_BRASS);
  vol.set(cx, baseY + 15, cz, frameHex, TIER_FORGED_IRON);
}

/**
 * Sculpts an upright coopered oak barrel with bulged bilge staves (`roughness: 0.65`)
 * and two forged-iron hoops (`metalness: 0.76, roughness: 0.35`).
 */
function sculptUprightBarrel(vol, cx, baseY, cz, height, maxRadius, hoopHex = 0x363b45) {
  const halfH = (height - 1) * 0.5;
  const hoopLow = baseY + Math.max(2, Math.round(height * 0.22));
  const hoopHigh = baseY + Math.min(height - 3, Math.round(height * 0.78));

  for (let y = baseY; y < baseY + height; y++) {
    const ny = (y - (baseY + halfH)) / Math.max(1, halfH);
    const r = maxRadius * (1.0 - 0.17 * ny * ny);
    const isHoop = y === hoopLow || y === hoopHigh;
    const rOuter = isHoop ? r + 0.35 : r;
    const rOuterSq = rOuter * rOuter;
    const rInnerHoopSq = (r - 0.85) * (r - 0.85);
    const isLid = y === baseY || y === baseY + height - 1;

    const minX = Math.max(0, Math.floor(cx - rOuter - 1));
    const maxX = Math.min(vol.sx - 1, Math.ceil(cx + rOuter + 1));
    const minZ = Math.max(0, Math.floor(cz - rOuter - 1));
    const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + rOuter + 1));

    for (let z = minZ; z <= maxZ; z++) {
      const dz = z - cz;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dz * dz;
        if (d2 > rOuterSq) continue;
        if (isHoop && d2 >= rInnerHoopSq) {
          vol.set(x, y, z, hoopHex, TIER_FORGED_IRON);
        } else if (isLid && d2 < (r - 0.9) * (r - 0.9)) {
          vol.set(x, y, z, 0x4a2e19, TIER_OAK_TIMBER);
        } else {
          const angIdx = Math.round(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 12);
          const col = (angIdx & 1) === 0 ? 0x6e472b : 0x5c3a21;
          vol.set(x, y, z, col, TIER_OAK_TIMBER);
        }
      }
    }
  }
}

/**
 * Sculpts a stack of split oak/birch firewood logs oriented along the X or Z axis.
 */
function sculptSplitFirewoodStack(vol, x0, y0, z0, x1, y1, z1, alongZ = true) {
  const barkCols = [0x4a2e19, 0x5c3a21, 0x3e2723];
  const heartCols = [0xd6c5a9, 0xc8b28e, 0xe2d3b8];
  let idx = 0;
  for (let y = y0; y <= y1 - 1; y += 3) {
    const rowShift = ((y - y0) / 3) & 1;
    if (alongZ) {
      for (let x = x0 + rowShift; x <= x1 - 2; x += 3) {
        const bark = barkCols[idx % 3];
        const heart = heartCols[idx % 3];
        idx++;
        vol.box(x, y, z0, x + 2, y + 2, z1, bark, TIER_OAK_TIMBER);
        vol.box(x + 1, y + 1, z0, x + 1, y + 1, z0, heart, TIER_OAK_TIMBER);
        vol.box(x + 1, y + 1, z1, x + 1, y + 1, z1, heart, TIER_OAK_TIMBER);
        vol.box(x, y + 2, z0 + 1, x + 1, y + 2, z1 - 1, heart, TIER_OAK_TIMBER);
      }
    } else {
      for (let z = z0 + rowShift; z <= z1 - 2; z += 3) {
        const bark = barkCols[idx % 3];
        const heart = heartCols[idx % 3];
        idx++;
        vol.box(x0, y, z, x1, y + 2, z + 2, bark, TIER_OAK_TIMBER);
        vol.box(x0, y + 1, z + 1, x0, y + 1, z + 1, heart, TIER_OAK_TIMBER);
        vol.box(x1, y + 1, z + 1, x1, y + 1, z + 1, heart, TIER_OAK_TIMBER);
        vol.box(x0 + 1, y + 2, z, x1 - 1, y + 2, z + 1, heart, TIER_OAK_TIMBER);
      }
    }
  }
}

/* ============================================================================
 * 3. The 24 High-Precision Micro-Voxel Set-Piece Sculptors (0.042m - 0.050m)
 * ========================================================================== */

// 1. prop_covered_caravan_wagon (灰铁行商多辐轮拱篷运铁马车, vs = 0.048m)
function sculptCoveredCaravanWagon() {
  const vol = new MicroVoxelVolume(50, 56, 76);

  // Four multi-spoked iron-shod oak wheels (rear 12-spoke r=9.5, front 10-spoke r=8.0)
  sculptWheelYZ(vol, 4, 9.5, 17, 9.5, 0x6e472b, 0x282c34, 3, 12);
  sculptWheelYZ(vol, 43, 9.5, 17, 9.5, 0x6e472b, 0x282c34, 3, 12);
  sculptWheelYZ(vol, 4, 8.0, 51, 8.0, 0x6e472b, 0x282c34, 3, 10);
  sculptWheelYZ(vol, 43, 8.0, 51, 8.0, 0x6e472b, 0x282c34, 3, 10);

  // Forged iron axles, leaf-spring hounds, central reach pole & oak bolster beams
  vol.box(5, 9, 16, 44, 10, 18, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(5, 7, 50, 44, 8, 52, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(23, 9, 17, 26, 11, 52, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(12, 10, 15, 15, 12, 53, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(34, 10, 15, 37, 12, 53, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // Underslung side tool-box & tar-bucket hanging beneath chassis
  vol.box(10, 9, 31, 14, 13, 39, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.set(10, 11, 35, 0xd97706, TIER_GILDED_BRASS);
  sculptUprightBarrel(vol, 25, 4, 34, 6, 2.2, 0x282c34);

  // Heavy planked wagon bed, crimson guild heraldic wale stripe & iron rib strapping
  vol.box(9, 13, 8, 40, 15, 58, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(9, 16, 8, 11, 24, 56, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(38, 16, 8, 40, 24, 56, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(9, 19, 9, 9, 20, 55, 0x881b1b, TIER_WOVEN_FABRIC);
  vol.box(40, 19, 9, 40, 20, 55, 0x881b1b, TIER_WOVEN_FABRIC);
  // Rear tailgate with diagonal forged chains (-Z)
  vol.box(11, 16, 8, 38, 23, 10, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(12, 22, 7, 15, 15, 7, 0.6, 0x71717a, TIER_FORGED_IRON);
  vol.line(37, 22, 7, 34, 15, 7, 0.6, 0x71717a, TIER_FORGED_IRON);
  for (const rz of [12, 23, 34, 45, 54]) {
    vol.box(8, 13, rz, 9, 25, rz + 1, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.box(40, 13, rz, 41, 25, rz + 1, CAST_IRON_FN, TIER_FORGED_IRON);
  }

  // Front driver bench (+Z) with quilted russet leather seat pad, footboard, brake lever & twin draft shafts
  vol.box(11, 16, 52, 38, 22, 58, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(13, 22, 53, 36, 23, 57, 0x7c2d12, TIER_WOVEN_FABRIC);
  vol.box(11, 14, 58, 38, 15, 61, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.line(40, 15, 53, 43, 27, 57, 0.7, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(16, 10, 57, 18, 12, 73, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(31, 10, 57, 33, 12, 73, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(14, 11, 60, 35, 12, 62, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(16, 10, 72, 18, 12, 74, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(31, 10, 72, 33, 12, 74, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.set(17, 13, 73, 0xd97706, TIER_GILDED_BRASS);
  vol.set(32, 13, 73, 0xd97706, TIER_GILDED_BRASS);

  // Rich interior freight: brass-hasped strongbox, stacked cold-iron ingots, oak barrel, dyed wool bale & burlap grain sack
  vol.box(13, 16, 13, 24, 25, 25, 0x6b3410, TIER_OAK_TIMBER);
  vol.box(13, 24, 13, 24, 25, 25, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(18, 20, 12, 19, 23, 13, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  for (let row = 0; row < 4; row++) {
    vol.box(
      26 + (row >> 1),
      16 + row * 2,
      14,
      36 - (row >> 1),
      17 + row * 2,
      23,
      POLISHED_STEEL_FN,
      TIER_POLISHED_STEEL
    );
  }
  sculptUprightBarrel(vol, 18, 16, 34, 12, 4.8, 0x363b45);
  vol.box(26, 16, 28, 36, 23, 37, 0x1e40af, TIER_WOVEN_FABRIC);
  vol.box(26, 19, 32, 36, 20, 33, 0xd6c3a5, TIER_WOVEN_FABRIC);
  sculptBurlapGrainSack(vol, 31, 16, 44, 4.6, 4.0, 5.6);
  sculptTerracottaPot(vol, 18, 16, 45, 8, 2.6);

  // Ribbed arched two-tone canvas tilt canopy (y = 24..51) with stitched seam bands, rolled side-curtains & rope ties
  const canvasFn = (x, y, z) => {
    const panel = Math.floor((z - 10) / 10);
    if ((z - 10) % 10 === 1) return 0xbca88e;
    const h = hash3(x >> 1, y >> 1, z >> 2);
    if ((panel & 1) === 0) return h < 140 ? 0xebe0cc : 0xdccdb4;
    return h < 140 ? 0xe0d1b8 : 0xcfbe9f;
  };
  for (let z = 10; z <= 52; z++) {
    const isRib = (z - 10) % 10 === 0 || z === 52;
    for (let deg = 0; deg <= 180; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const cx = Math.round(24.5 + Math.cos(rad) * 15.6);
      const cy = Math.round(24 + Math.sin(rad) * 24.5);
      vol.set(
        cx,
        cy,
        z,
        isRib ? 0x4e342e : canvasFn(cx, cy, z),
        isRib ? TIER_OAK_TIMBER : TIER_WOVEN_FABRIC
      );
      if (cy > 26) {
        const ix = Math.round(24.5 + Math.cos(rad) * 14.6);
        const iy = Math.round(24 + Math.sin(rad) * 23.3);
        vol.set(
          ix,
          iy,
          z,
          isRib ? 0x3e2723 : canvasFn(ix, iy, z),
          isRib ? TIER_OAK_TIMBER : TIER_WOVEN_FABRIC
        );
      }
    }
  }
  // Rolled canvas side-flaps & rope lashings along both gunwales
  vol.box(8, 24, 12, 9, 26, 50, 0xd6c5a9, TIER_WOVEN_FABRIC);
  vol.box(40, 24, 12, 41, 26, 50, 0xd6c5a9, TIER_WOVEN_FABRIC);
  for (const lz of [17, 27, 37, 47]) {
    vol.box(8, 22, lz, 8, 26, lz, 0x92400e, TIER_WOVEN_FABRIC);
    vol.box(41, 22, lz, 41, 26, lz, 0x92400e, TIER_WOVEN_FABRIC);
  }

  // Wrought-iron gooseneck bracket & glowing hexagonal brass-hooded storm lantern on front-right post
  vol.line(39, 34, 52, 45, 38, 56, 0.78, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptHexStormLantern(vol, 45, 28, 56, { large: false, capHex: 0xb45309, glowHex: 0xffb84d });
  return vol;
}

// 2. prop_campfire_cooking_spit (篝火铁三角吊锅与行军帐, vs = 0.045m)
function sculptCampfireCookingSpit() {
  const vol = new MicroVoxelVolume(56, 40, 48);

  // Staggered river-cobblestone ring around firepit center (x=20, z=26)
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = Math.round(20 + Math.cos(ang) * 8.5);
    const rz = Math.round(26 + Math.sin(ang) * 8.5);
    vol.ellipsoid(rx, 1.6, rz, 2.1, 1.6, 2.1, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  }
  vol.cylinder(20, 26, 0, 1, 7.2, 7.2, 0x292524, TIER_CERAMIC_STONE);

  // Crisscrossed charred oak firewood logs + multi-layered glowing ember bed & flames
  vol.line(14, 1, 22, 26, 4, 30, 1.4, 0x3e2723, TIER_OAK_TIMBER);
  vol.line(14, 1, 30, 26, 4, 22, 1.4, 0x3e2723, TIER_OAK_TIMBER);
  vol.line(17, 1, 20, 23, 5, 32, 1.2, 0x4a2e19, TIER_OAK_TIMBER);
  vol.ellipsoid(20, 2.5, 26, 4.6, 2.0, 4.6, 0xdc2626, MAT_EMISSIVE);
  vol.ellipsoid(20, 4.8, 26, 3.3, 3.0, 3.3, 0xf97316, MAT_EMISSIVE);
  vol.box(19, 7, 25, 21, 10, 27, 0xfef08a, MAT_EMISSIVE);
  vol.set(18, 11, 26, 0xffb84d, MAT_EMISSIVE);
  vol.set(21, 12, 25, 0xfef08a, MAT_EMISSIVE);

  // Forged cast-iron tripod legs, top shackle ring, suspension chain & bubbling cast-iron cauldron
  vol.line(10, 0, 18, 20, 33, 26, 0.85, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(30, 0, 18, 20, 33, 26, 0.85, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(20, 0, 36, 20, 33, 26, 0.85, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(19, 32, 25, 21, 34, 27, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(20, 21, 26, 20, 32, 26, 0x71717a, TIER_FORGED_IRON);
  vol.ellipsoid(20, 16.5, 26, 4.6, 4.2, 4.6, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(20, 26, 19, 20, 4.3, 4.7, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(20, 26, 19, 19, 3.6, 3.6, 0xf59e0b, MAT_EMISSIVE);
  vol.line(21, 19, 27, 24, 23, 30, 0.55, OAK_TIMBER_FN, TIER_OAK_TIMBER);

  // Hewn sitting log bench (-X), terracotta stew jar & neat split-firewood reserve stack
  vol.line(5, 2.5, 17, 5, 2.5, 35, 2.4, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(3, 0, 19, 7, 2, 21, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(3, 0, 31, 7, 2, 33, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  sculptTerracottaPot(vol, 29, 0, 40, 8, 2.5);
  sculptSplitFirewoodStack(vol, 11, 0, 38, 25, 6, 44, true);

  // Pitched A-frame canvas scout tent (+X, -Z) with timber ridgepole & crimson bedroll
  const tentCloth = (x, y, z) => (hash3(x >> 1, y >> 1, z >> 2) < 140 ? 0x9a7b56 : 0x846542);
  for (let z = 4; z <= 26; z++) {
    for (let h = 0; h <= 20; h++) {
      const span = Math.max(0, Math.round(10.5 - h * 0.51));
      vol.box(42 - span, h, z, 42 - Math.max(0, span - 1), h, z, tentCloth, TIER_WOVEN_FABRIC);
      vol.box(42 + Math.max(0, span - 1), h, z, 42 + span, h, z, tentCloth, TIER_WOVEN_FABRIC);
    }
  }
  vol.box(41, 20, 2, 43, 22, 28, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(42, 0, 2, 42, 20, 3, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(42, 0, 27, 42, 20, 28, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(36, 0, 6, 48, 2, 24, 0x7f1d1d, TIER_WOVEN_FABRIC);
  vol.box(37, 2, 7, 47, 3, 11, 0xe7dcc8, TIER_WOVEN_FABRIC);
  return vol;
}

// 3. prop_market_awning_stall (红白赭纹斜撑集市货摊, vs = 0.046m)
function sculptMarketAwningStall() {
  const vol = new MicroVoxelVolume(52, 48, 40);

  // 4 chamfered oak corner posts, forged-iron base shoes & diagonal eave braces
  for (const px of [4, 46]) {
    for (const pz of [6, 30]) {
      vol.box(px, 0, pz, px + 2, 2, pz + 2, CAST_IRON_FN, TIER_FORGED_IRON);
      vol.box(px, 2, pz, px + 2, 38, pz + 2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    }
    vol.line(px + 1, 28, 8, px + 1, 36, 15, 0.85, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.line(px + 1, 28, 30, px + 1, 36, 23, 0.85, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }

  // Planked merchant counter, front display crate, lower storage crates, burlap grain sack, terracotta amphora & barrel
  vol.box(4, 0, 8, 48, 17, 10, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(4, 0, 29, 48, 17, 31, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(4, 0, 10, 6, 17, 29, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(46, 0, 10, 48, 17, 29, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(6, 2, 11, 46, 3, 28, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(9, 4, 14, 21, 14, 26, 0x78350f, TIER_OAK_TIMBER);
  sculptBurlapGrainSack(vol, 26, 4, 20, 3.4, 3.5, 3.6);
  sculptUprightBarrel(vol, 38, 4, 20, 12, 4.8, 0x363b45);
  vol.box(2, 17, 6, 49, 19, 33, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  // Front woven apple/produce crate, burlap grain sack & coarse terracotta jar at base (+Z)
  vol.box(14, 0, 32, 25, 7, 37, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.ellipsoid(17, 7.5, 34.5, 1.8, 1.5, 1.8, 0xdc2626, TIER_WOVEN_FABRIC);
  vol.ellipsoid(21, 7.5, 34.5, 1.8, 1.5, 1.8, 0x65a30d, TIER_WOVEN_FABRIC);
  sculptBurlapGrainSack(vol, 31, 0, 35, 3.3, 3.2, 2.9);
  sculptTerracottaPot(vol, 9, 0, 34, 9, 2.7);

  // Tabletop goods:
  // (a) Glowing ruby, emerald, sapphire & amber glass potion flasks with cork stoppers
  const potions = [
    [8, 11, 0xef4444],
    [13, 13, 0x10b981],
    [9, 18, 0x38bdf8],
    [14, 21, 0xf59e0b],
  ];
  for (const [px, pz, pcol] of potions) {
    vol.sphere(px, 21.5, pz, 1.9, pcol, MAT_EMISSIVE);
    vol.box(px, 23, pz, px, 24, pz, 0xe2e8f0, TIER_POLISHED_STEEL);
    vol.set(px, 25, pz, 0x92400e, TIER_OAK_TIMBER);
  }
  // (b) Gilded brass merchant balance scale with twin weighing pans + crusty bread loaves & cheese wheel
  vol.cylinder(18, 26, 20, 20, 1.8, 1.4, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(18, 20, 26, 18, 27, 26, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(15, 26, 26, 21, 26, 26, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(14, 23, 25, 16, 23, 27, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(20, 23, 25, 22, 23, 27, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(20, 20, 10, 33, 20, 23, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.ellipsoid(24, 22, 14, 3.2, 2.0, 2.2, 0xd97706, TIER_WOVEN_FABRIC);
  vol.ellipsoid(24, 22, 19, 3.0, 1.9, 2.1, 0xb45309, TIER_WOVEN_FABRIC);
  vol.cylinder(29.5, 16.5, 21, 23, 3.2, 3.2, 0xfbbf24, TIER_WOVEN_FABRIC);
  vol.box(29, 21, 16, 33, 23, 19, 0xfef08a, TIER_WOVEN_FABRIC);
  // (c) Rolled dyed cloth bolts (royal cobalt, saffron-ochre, crimson, emerald)
  vol.box(35, 20, 11, 38, 23, 26, 0x1d4ed8, TIER_WOVEN_FABRIC);
  vol.box(39, 20, 11, 42, 23, 26, 0xd97706, TIER_WOVEN_FABRIC);
  vol.box(43, 20, 11, 45, 23, 26, 0x0f766e, TIER_WOVEN_FABRIC);
  vol.box(37, 23, 12, 41, 26, 25, 0x991b1b, TIER_WOVEN_FABRIC);

  // Hanging herb bundles & cured sausages suspended from front crossbar
  vol.box(6, 33, 30, 46, 33, 30, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (const hx of [12, 20, 28, 36]) {
    const isHerb = (hx & 8) === 0;
    vol.box(hx, 29, 30, hx + 1, 32, 30, isHerb ? 0x4d7c0f : 0x991b1b, TIER_WOVEN_FABRIC);
  }

  // Sloped crimson / warm-cream / ochre-gold striped woven canvas awning (`roughness: 0.88`)
  for (let x = 1; x <= 50; x++) {
    const band = Math.floor((x - 1) / 5) % 3;
    const stripeCol = band === 0 ? 0xb91c1c : band === 1 ? 0xf5f0e6 : 0xd97706;
    for (let z = 2; z <= 36; z++) {
      const yTop = Math.round(46 - (z - 2) * 0.34);
      vol.box(x, yTop - 1, z, x, yTop, z, stripeCol, TIER_WOVEN_FABRIC);
    }
    const scallop = x % 5 >= 1 && x % 5 <= 3 ? 2 : 1;
    vol.box(x, 32 - scallop, 36, x, 33, 36, stripeCol, TIER_WOVEN_FABRIC);
    if (scallop === 2 && x % 5 === 2) {
      vol.set(x, 29, 36, 0xfbbf24, TIER_WOVEN_FABRIC);
    }
  }
  vol.box(2, 45, 2, 49, 46, 4, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // Hanging hexagonal storm lantern at front right post
  vol.box(47, 32, 32, 47, 33, 35, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptHexStormLantern(vol, 47, 22, 35, { large: false, glowHex: 0xffb84d });
  return vol;
}

// 4. prop_alchemist_alembic_bench (炼金铜盘管蒸馏台与发光药瓶, vs = 0.044m)
function sculptAlchemistAlembicBench() {
  const vol = new MicroVoxelVolume(52, 46, 30);

  for (const lx of [4, 45]) {
    for (const lz of [4, 23]) {
      vol.box(lx, 0, lz, lx + 2, 20, lz + 2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    }
  }
  vol.box(6, 4, 5, 45, 5, 24, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  sculptTerracottaPot(vol, 14, 6, 14, 7, 2.4);
  sculptTerracottaPot(vol, 21, 6, 15, 6, 2.1);
  vol.box(6, 13, 5, 45, 19, 24, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(8, 14, 25, 23, 18, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(28, 14, 25, 43, 18, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(15, 16, 26, 16, 16, 26, 0xd97706, TIER_GILDED_BRASS);
  vol.box(35, 16, 26, 36, 16, 26, 0xd97706, TIER_GILDED_BRASS);
  vol.box(2, 20, 2, 49, 22, 27, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // Cast-iron spirit burner stand + blue arcane flame + hammered copper alembic boiler
  vol.box(7, 23, 10, 16, 26, 19, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.ellipsoid(11.5, 25, 14.5, 2.4, 1.8, 2.4, 0x38bdf8, MAT_EMISSIVE);
  vol.sphere(11.5, 31, 14.5, 4.8, COPPER_TRIM_FN, TIER_GILDED_BRASS);
  vol.cylinder(11.5, 14.5, 35, 38, 2.4, 1.4, COPPER_TRIM_FN, TIER_GILDED_BRASS);

  // Swan-neck copper vapor tube & helical condenser coil spiraling into glowing cyan receiver flask
  vol.line(11.5, 38, 14.5, 24, 41, 14.5, 1.1, 0xd97706, TIER_GILDED_BRASS);
  for (let t = 0; t <= 28; t++) {
    const ang = (t / 28) * Math.PI * 6;
    const cx = Math.round(24 + Math.cos(ang) * 2.4);
    const cz = Math.round(14.5 + Math.sin(ang) * 2.4);
    const cy = Math.round(40 - (t / 28) * 11);
    vol.box(cx, cy, cz, cx + 1, cy, cz + 1, 0xd97706, TIER_GILDED_BRASS);
  }
  vol.sphere(24.5, 25.5, 14.5, 3.1, 0x22d3ee, MAT_EMISSIVE);
  vol.cylinder(24.5, 14.5, 28, 30, 1.1, 1.3, 0xe0f2fe, TIER_POLISHED_STEEL);

  // Tiered wooden phial rack with 4 glowing reagent vials, stone mortar/pestle, brass precision scale & scroll
  vol.box(32, 23, 5, 47, 32, 10, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  const vials = [
    [34, 0x10b981],
    [38, 0xe879f9],
    [42, 0xf59e0b],
    [45, 0x38bdf8],
  ];
  for (const [vx, vcol] of vials) {
    vol.box(vx, 25, 10, vx + 1, 30, 12, vcol, MAT_EMISSIVE);
    vol.box(vx, 31, 10, vx + 1, 31, 11, 0x92400e, TIER_OAK_TIMBER);
  }
  vol.cylinder(35, 19, 23, 26, 2.4, 3.0, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.line(35, 25, 19, 38, 29, 21, 0.7, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.box(41, 23, 15, 48, 23, 23, 0xf5f0e6, TIER_WOVEN_FABRIC);
  return vol;
}

// 5. prop_blacksmith_bellows_rack (冷铁锻坊重型鼓风赤炭锻铁炉、精钢尖角铁砧、淬火桶与兵刃陈列架, vs = 0.045m)
function sculptBlacksmithBellowsRack() {
  const vol = new MicroVoxelVolume(60, 46, 44);

  // A. Left-Rear (-X, -Z): Heavy Stone-and-Iron Forge Hearth with Glowing Crimson Coal Bed
  vol.box(3, 0, 4, 23, 14, 21, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(2, 13, 3, 24, 15, 22, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  // Cast-iron backplate firehood & chimney flue (-Z)
  vol.box(5, 15, 4, 21, 29, 7, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(4, 28, 4, 22, 33, 12, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(9, 33, 5, 17, 41, 10, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(8, 41, 4, 18, 42, 11, COPPER_TRIM_FN, TIER_GILDED_BRASS);
  // Recessed forge firepan rimmed with black smithing coal
  vol.box(6, 15, 8, 20, 16, 19, 0x1c1917, TIER_CERAMIC_STONE);
  // Multi-tiered glowing crimson-amber coal bed + incandescent heart & heating steel bar
  vol.ellipsoid(13, 16.8, 13.5, 6.2, 2.2, 4.8, 0xb91c1c, MAT_EMISSIVE);
  vol.ellipsoid(13, 17.6, 13.5, 4.8, 2.1, 3.6, 0xff3d00, MAT_EMISSIVE);
  vol.ellipsoid(13, 18.5, 13.2, 2.8, 1.6, 2.2, 0xfbbf24, MAT_EMISSIVE);
  vol.box(12, 19, 13, 14, 19, 14, 0xfef08a, MAT_EMISSIVE);
  // Iron poker & half-buried glowing steel billet extending out of the coals
  vol.line(13, 18, 14, 18, 19, 23, 0.65, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(12, 18, 13, 15, 18, 17, 0xff6d00, MAT_EMISSIVE);

  // B. Left-Front (-X, +Z): Dwarven Pleated-Leather & Oak Bellows feeding Forge Tuyere Nozzle
  vol.box(3, 0, 24, 16, 9, 38, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  const leatherFn = (x, y, z) => ((z & 1) === 0 ? 0x78350f : 0x451a03);
  for (let z = 38; z >= 23; z--) {
    const halfX = Math.max(1, Math.round(6.2 - (38 - z) * 0.33));
    vol.box(10 - halfX, 11, z, 10 + halfX, 17, z, leatherFn, TIER_WOVEN_FABRIC);
    vol.box(10 - halfX, 10, z, 10 + halfX, 10, z, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(10 - halfX, 18, z, 10 + halfX, 18, z, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  // Copper-collared cast-iron blast nozzle entering hearth
  vol.box(9, 13, 20, 11, 15, 23, COPPER_TRIM_FN, TIER_GILDED_BRASS);
  vol.line(10, 18, 36, 10, 24, 40, 0.75, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // C. Center: Massive Iron-Hooped Oak Stump + London-Pattern Horned Steel Anvil
  vol.cylinder(30, 24, 0, 13, 6.8, 5.8, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    vol.line(30, 3, 24, 30 + Math.cos(ang) * 7.6, 0, 24 + Math.sin(ang) * 7.6, 1.25, 0x4a2e19, TIER_OAK_TIMBER);
  }
  vol.cylinder(30, 24, 9, 10, 6.15, 6.15, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.box(25, 14, 20, 35, 16, 28, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(27, 17, 21, 33, 19, 27, 0x3f3f46, TIER_FORGED_IRON);
  vol.box(24, 20, 20, 36, 23, 28, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.set(34, 23, 24, 0x18181b, TIER_FORGED_IRON);
  vol.set(35, 23, 22, 0x18181b, TIER_FORGED_IRON);
  // Tapered conical steel bick horn pointing -X (x = 18..23)
  for (let hx = 18; hx <= 23; hx++) {
    const r = 0.8 + ((hx - 18) / 5) * 2.4;
    vol.ellipsoid(hx, 21.5, 24, 0.9, r * 0.75, r, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  }
  // White-hot / orange-hot forged broadsword blank on anvil face + cross-peen hammer
  vol.box(25, 24, 23, 33, 24, 24, 0xff5500, MAT_EMISSIVE);
  vol.box(29, 24, 23, 33, 24, 24, 0xfef08a, MAT_EMISSIVE);
  vol.box(26, 24, 26, 28, 25, 27, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(27, 24, 27, 27, 24, 31, 0.55, OAK_TIMBER_FN, TIER_OAK_TIMBER);

  // Forged tongs & heavy sledgehammer leaning against anvil stump (+Z)
  vol.line(26, 0, 32, 28, 17, 28, 0.65, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(27, 0, 32, 29, 17, 28, 0.65, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(33, 2, 32, 32, 18, 29, 0.75, 0x78350f, TIER_OAK_TIMBER);
  vol.box(31, 0, 31, 35, 3, 33, 0x71717a, TIER_FORGED_IRON);

  // D. Center-North (-Z): Steaming Iron-Hooped Oak Quench Barrel
  sculptUprightBarrel(vol, 32, 0, 9, 15, 5.2, 0x282c34);
  vol.cylinder(32, 9, 13, 14, 4.1, 4.1, 0x0284c7, TIER_OAK_TIMBER);
  vol.cylinder(32, 9, 14, 14, 2.6, 2.6, 0x38bdf8, TIER_OAK_TIMBER);
  for (const [sx, sy, sz] of [
    [31, 16, 9],
    [32, 18, 8],
    [33, 20, 10],
    [31, 22, 9],
  ]) {
    vol.set(sx, sy, sz, 0xe2e8f0, TIER_WOVEN_FABRIC);
  }

  // E. Right (+X): Mortised Oak & Iron-Strapped Weapon Display Rack (polished blades + gilded crossguards)
  vol.box(43, 0, 5, 56, 3, 38, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(44, 3, 7, 46, 30, 9, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(44, 3, 34, 46, 30, 36, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(44, 24, 7, 52, 26, 36, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(44, 11, 7, 51, 13, 36, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(43, 24, 7, 44, 26, 9, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(43, 24, 34, 44, 26, 36, CAST_IRON_FN, TIER_FORGED_IRON);

  // Blade 1 (z=12): Knightly Fullered Steel Broadsword with gilded crossguard & ruby pommel
  vol.box(48, 5, 12, 49, 32, 13, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(48, 9, 12, 48, 25, 12, 0x64748b, TIER_POLISHED_STEEL);
  vol.box(48, 26, 10, 49, 27, 15, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(48, 27, 12, 49, 31, 13, 0x78350f, TIER_OAK_TIMBER);
  vol.box(48, 32, 12, 49, 33, 13, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.set(49, 33, 12, 0xef4444, MAT_EMISSIVE);

  // Blade 2 (z=19): Royal Crescent Steel Halberd with brass ferrule & crimson silk tassel
  vol.box(49, 4, 19, 50, 37, 20, 0x6e472b, TIER_OAK_TIMBER);
  vol.box(49, 30, 19, 50, 31, 20, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(49, 28, 21, 50, 30, 21, 0xdc2626, TIER_WOVEN_FABRIC);
  vol.box(49, 37, 19, 50, 44, 19, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(49, 32, 15, 50, 38, 19, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(49, 34, 20, 50, 36, 22, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);

  // Blade 3 (z=26): Tempered Blue-Steel Arming Sword
  vol.box(48, 5, 26, 49, 30, 27, 0x93c5fd, TIER_POLISHED_STEEL);
  vol.box(49, 5, 26, 49, 30, 27, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(48, 25, 24, 49, 26, 29, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(48, 26, 26, 49, 29, 27, 0x451a03, TIER_OAK_TIMBER);
  vol.box(48, 30, 26, 49, 31, 27, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);

  // Blade 4 (z=32): Dwarven Bearded War-Axe + Embossed Steel Buckler Shield leaning on rack front
  vol.box(49, 4, 32, 50, 29, 33, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(49, 23, 29, 50, 28, 32, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(49, 25, 33, 50, 27, 35, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.ellipsoid(54, 10, 22, 1.3, 6.2, 6.2, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.sphere(55.2, 10, 22, 1.6, GILDED_BRASS_FN, TIER_GILDED_BRASS);

  return vol;
}

// 6. prop_roadside_waystone (纤细八角铸铁底座、卷草弯钩挑臂与镂空六角暖琥珀玻璃风灯柱, vs = 0.044m)
function sculptRoadsideWaystone() {
  const vol = new MicroVoxelVolume(32, 72, 26);
  const cx = 11;
  const cz = 13;

  // 1. Chamfered mossy granite curb footing (y = 0..3)
  vol.cylinder(cx, cz, 0, 2, 6.2, 5.6, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(cx, cz, 3, 3, 5.1, 4.9, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);

  // 2. Stepped octagonal cast-iron pedestal base with brass relief medallions (y = 4..16)
  for (let y = 4; y <= 16; y++) {
    const r = y <= 7 ? 4.5 : y <= 11 ? 3.4 : y <= 14 ? 2.6 : 2.1;
    const isBrassRing = y === 15;
    const isMolding = y === 7 || y === 11;
    for (let z = cz - 5; z <= cz + 5; z++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (Math.max(ax, az) <= r && ax + az <= r * 1.42) {
          const col = isBrassRing
            ? 0xb45309
            : isMolding
              ? 0x434a56
              : (x + z) & 1
                ? 0x282c34
                : 0x313640;
          vol.set(x, y, z, col, isBrassRing ? TIER_GILDED_BRASS : TIER_FORGED_IRON);
        }
      }
    }
  }
  // Four cardinal embossed brass compass medallions on lower octagonal plinth
  vol.box(cx, 8, cz + 3, cx, 10, cz + 3, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(cx, 8, cz - 3, cx, 10, cz - 3, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(cx + 3, 8, cz, cx + 3, 10, cz, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(cx - 3, 8, cz, cx - 3, 10, cz, GILDED_BRASS_FN, TIER_GILDED_BRASS);

  // 3. Slender tapered wrought-iron shaft with turned iron-and-brass collars & spear finial
  vol.box(cx, 17, cz, cx + 1, 62, cz + 1, 0x282c34, TIER_FORGED_IRON);
  for (const [cy, isBrass] of [
    [26, false],
    [38, true],
    [50, false],
    [59, true],
  ]) {
    vol.cylinder(
      cx + 0.5,
      cz + 0.5,
      cy,
      cy + 1,
      1.9,
      1.9,
      isBrass ? 0xb45309 : 0x3f4654,
      isBrass ? TIER_GILDED_BRASS : TIER_FORGED_IRON
    );
  }
  // Gothic spear-and-gilded-orb finial crowning the post (y = 63..69)
  vol.sphere(cx + 0.5, 64, cz + 0.5, 1.5, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(cx, 66, cz, cx + 1, 67, cz + 1, 0x3f4654, TIER_FORGED_IRON);
  vol.set(cx, 68, cz, 0xf59e0b, TIER_GILDED_BRASS);
  vol.set(cx, 69, cz, 0xf59e0b, TIER_GILDED_BRASS);

  // Carved oak directional wayfarer plaque on -X side with brass chevron tip (y = 45..48)
  vol.box(3, 45, cz, cx - 1, 48, cz + 1, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(4, 46, cz, cx - 2, 47, cz + 1, 0xe7dcc8, TIER_WOVEN_FABRIC);
  vol.box(2, 46, cz, 2, 47, cz + 1, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(cx - 1, 45, cz, cx - 1, 48, cz + 1, CAST_IRON_FN, TIER_FORGED_IRON);

  // 4. Double-volute S-scroll wrought-iron gooseneck bracket & copper acanthus rosettes (+X)
  const archPts = [
    [12, 53],
    [14, 58],
    [17, 62],
    [21, 63],
    [24, 61],
    [24, 57],
  ];
  for (let i = 0; i < archPts.length - 1; i++) {
    vol.line(
      archPts[i][0],
      archPts[i][1],
      cz,
      archPts[i + 1][0],
      archPts[i + 1][1],
      cz,
      0.74,
      0x282c34,
      TIER_FORGED_IRON
    );
  }
  vol.line(12, 44, cz, 16, 50, cz, 0.65, 0x363c46, TIER_FORGED_IRON);
  vol.line(16, 50, cz, 20, 59, cz, 0.65, 0x363c46, TIER_FORGED_IRON);
  vol.set(15, 53, cz, 0xb45309, TIER_GILDED_BRASS);
  vol.set(14, 52, cz, 0x434a56, TIER_FORGED_IRON);
  vol.set(19, 64, cz, 0x434a56, TIER_FORGED_IRON);
  vol.set(20, 65, cz, 0xd97706, TIER_GILDED_BRASS);

  // 5. Suspended 6-mullion hollow wrought-iron warm-amber storm lantern with copper pagoda hood
  sculptHexStormLantern(vol, 24, 42, cz, {
    large: true,
    frameHex: 0x282c34,
    capHex: 0xb45309,
    glowHex: 0xffb84d,
    coreHex: 0xfff7cc,
  });

  return vol;
}

// 7. prop_gothic_stained_rose (哥特彩绘十二瓣玫瑰残拱与藤蔓石墩, vs = 0.048m)
function sculptGothicStainedRose() {
  const vol = new MicroVoxelVolume(58, 68, 24);

  // Twin stepped Gothic ashlar buttress piers with chamfered limestone moldings & fallen ruin blocks
  vol.box(2, 0, 3, 16, 6, 20, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(41, 0, 3, 55, 6, 20, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(3, 6, 4, 15, 8, 19, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(42, 6, 4, 54, 8, 19, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(5, 8, 6, 14, 45, 17, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(43, 8, 6, 52, 39, 17, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  // Carved limestone capitals & left Gothic pinnacle spirelet
  vol.box(4, 27, 5, 15, 29, 18, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(42, 27, 5, 53, 29, 18, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(7, 45, 8, 11, 55, 15, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(8, 55, 10, 10, 59, 13, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  // Fallen carved voussoir stone block & creeping emerald ivy on piers
  vol.box(46, 0, 18, 53, 4, 22, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  for (let iy = 4; iy <= 36; iy += 2) {
    const iz = 17 + ((iy >> 1) & 1);
    vol.set(6 + ((iy * 3) % 6), iy, iz, iy % 4 === 0 ? 0x65a30d : 0x3f6212, TIER_WOVEN_FABRIC);
    if (iy <= 26) {
      vol.set(45 + ((iy * 5) % 5), iy, 6, 0x4d7c0f, TIER_WOVEN_FABRIC);
    }
  }

  // Pointed Gothic archivolt moldings, outer crocket spurs & 12-sector stained-glass rose window
  const cx = 28.5;
  const cy = 43.0;
  for (let y = 25; y <= 65; y++) {
    for (let x = 5; x <= 52; x++) {
      if (x > 41 && y > 49 && (x - 41) + (y - 49) > 5) continue;
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);

      if (r >= 13.4 && r <= 19.2) {
        const isInnerOrder = r < 15.2;
        vol.box(
          x,
          y,
          isInnerOrder ? 8 : 7,
          x,
          y,
          isInnerOrder ? 15 : 16,
          isInnerOrder ? SANCTUM_ASHLAR_FN : MOSSY_STONE_FN,
          TIER_CERAMIC_STONE
        );
        if (Math.abs(r - 19.0) < 0.45 && (y % 5 === 0) && y > 34) {
          vol.box(x, y, 10, x, y + 1, 13, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
        }
      } else if (r < 13.4 && y >= 30) {
        const ang = Math.atan2(dy, dx);
        const normAng = (ang + Math.PI) / (Math.PI * 2);
        const sector12 = Math.floor(normAng * 12) % 12;
        const spokeDist = Math.abs(((normAng * 12) % 1) - 0.5);

        const isLeadRing = Math.abs(r - 3.0) < 0.65 || Math.abs(r - 7.8) < 0.7;
        const isLeadSpoke = r >= 2.8 && spokeDist < (r < 7.8 ? 0.11 : 0.075);

        if (isLeadRing || isLeadSpoke) {
          vol.box(x, y, 10, x, y, 13, CAST_IRON_FN, TIER_FORGED_IRON);
        } else {
          let glassCol = 0xfef08a;
          if (r < 3.0) {
            glassCol = r < 1.4 ? 0xfffbeb : 0xf59e0b;
          } else if (r < 7.8) {
            const innerPalette = [0xef4444, 0xf59e0b, 0xf43f5e, 0xfbbf24];
            glassCol = innerPalette[sector12 % 4];
          } else {
            const outerPalette = [0x2563eb, 0xa855f7, 0x14b8a6, 0xdc2626, 0x6366f1, 0xd946ef];
            glassCol = outerPalette[sector12 % 6];
          }
          vol.box(x, y, 11, x, y, 12, glassCol, MAT_EMISSIVE);
        }
      }
    }
  }
  return vol;
}

// 8. prop_hanging_iron_gibbet (悬吊铁囚笼, vs = 0.048m)
function sculptHangingIronGibbet() {
  const vol = new MicroVoxelVolume(42, 68, 30);
  vol.box(4, 0, 7, 19, 5, 22, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(8, 5, 12, 13, 63, 17, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(8, 57, 12, 34, 61, 17, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(13, 42, 14.5, 25, 57, 14.5, 1.7, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(7, 56, 11, 14, 62, 18, CAST_IRON_FN, TIER_FORGED_IRON);

  for (let cy = 42; cy <= 57; cy++) {
    vol.box(29, cy, 14, 29 + (cy & 1), cy, 15, 0x52525b, TIER_FORGED_IRON);
  }
  vol.cylinder(29, 14.5, 16, 18, 6.4, 6.4, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(29, 14.5, 27, 28, 6.4, 6.4, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(29, 14.5, 38, 42, 6.4, 2.0, CAST_IRON_FN, TIER_FORGED_IRON);
  for (let a = 0; a < 10; a++) {
    const ang = (a / 10) * Math.PI * 2;
    const bx = Math.round(29 + Math.cos(ang) * 5.8);
    const bz = Math.round(14.5 + Math.sin(ang) * 5.8);
    vol.box(bx, 18, bz, bx, 38, bz, 0x3f3f46, TIER_FORGED_IRON);
  }
  vol.ellipsoid(29, 20.5, 14.5, 2.2, 2.2, 2.4, 0xe7e5e4, TIER_CERAMIC_STONE);
  vol.box(27, 18, 13, 31, 19, 16, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.box(29, 24, 14, 29, 25, 15, 0x38bdf8, MAT_EMISSIVE);
  return vol;
}

// 9. prop_minecart_loaded_ore (满载秘银矿车与铁轨, vs = 0.045m)
function sculptMinecartLoadedOre() {
  const vol = new MicroVoxelVolume(40, 36, 56);

  vol.box(6, 0, 0, 33, 1, 55, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  for (let z = 3; z <= 52; z += 8) {
    vol.box(4, 2, z, 35, 3, z + 3, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  vol.box(11, 4, 0, 12, 5, 55, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(27, 4, 0, 28, 5, 55, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);

  for (const wz of [16, 39]) {
    sculptWheelYZ(vol, 9, 8.5, wz, 4.2, 0x52525b, 0x94a3b8, 2, 8);
    sculptWheelYZ(vol, 29, 8.5, wz, 4.2, 0x52525b, 0x94a3b8, 2, 8);
    vol.box(10, 8, wz, 29, 9, wz + 1, CAST_IRON_FN, TIER_FORGED_IRON);
  }
  for (let y = 10; y <= 23; y++) {
    const flare = Math.floor((y - 10) * 0.22);
    vol.box(9 - flare, y, 11 - flare, 30 + flare, y, 44 + flare, CAST_IRON_FN, TIER_FORGED_IRON);
  }
  vol.box(6, 22, 8, 33, 24, 47, 0x52525b, TIER_FORGED_IRON);
  vol.box(10, 20, 4, 29, 21, 5, 0x71717a, TIER_FORGED_IRON);
  vol.box(10, 20, 5, 11, 21, 9, 0x71717a, TIER_FORGED_IRON);
  vol.box(28, 20, 5, 29, 21, 9, 0x71717a, TIER_FORGED_IRON);

  vol.ellipsoid(19.5, 24.5, 27.5, 10.2, 6.2, 15.0, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  const crystals = [
    [15, 28, 21, 13, 34, 20, 0x67e8f9, MAT_EMISSIVE],
    [22, 28, 27, 24, 35, 28, 0x38bdf8, MAT_EMISSIVE],
    [18, 28, 33, 17, 34, 35, 0x67e8f9, MAT_EMISSIVE],
    [24, 26, 19, 26, 31, 18, 0xfbbf24, TIER_GILDED_BRASS],
    [14, 26, 36, 12, 31, 37, 0x22d3ee, MAT_EMISSIVE],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col, mat] of crystals) {
    vol.line(x0, y0, z0, x1, y1, z1, 1.35, col, mat);
  }
  return vol;
}

// 10. prop_druid_moonwell (翠环发光月光石泉, vs = 0.048m)
function sculptDruidMoonwell() {
  const vol = new MicroVoxelVolume(54, 40, 54);
  const marbleStone = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1);
    if (h < 42) return 0x4d7c0f;
    return h < 168 ? 0xd6d3d1 : 0xa8a29e;
  };

  vol.cylinder(27, 27, 0, 3, 24.5, 23.8, marbleStone, TIER_CERAMIC_STONE);
  vol.cylinder(27, 27, 3, 11, 22.2, 21.5, marbleStone, TIER_CERAMIC_STONE);
  vol.cylinder(27, 27, 10, 12, 23.0, 22.8, marbleStone, TIER_CERAMIC_STONE);
  vol.cylinder(27, 27, 3, 13, 17.5, 17.5, 0);
  vol.cylinder(27, 27, 3, 9, 17.2, 17.2, 0x38bdf8, MAT_EMISSIVE);
  vol.cylinder(27, 27, 9, 9, 11.0, 11.0, 0x67e8f9, MAT_EMISSIVE);
  vol.cylinder(27, 27, 9, 9, 4.5, 4.5, 0xe0f2fe, MAT_EMISSIVE);

  vol.line(8, 11, 27, 12, 31, 27, 2.6, marbleStone, TIER_CERAMIC_STONE);
  vol.line(12, 31, 27, 20, 37, 27, 1.9, marbleStone, TIER_CERAMIC_STONE);
  vol.line(46, 11, 27, 42, 31, 27, 2.6, marbleStone, TIER_CERAMIC_STONE);
  vol.line(42, 31, 27, 34, 37, 27, 1.9, marbleStone, TIER_CERAMIC_STONE);
  vol.sphere(27, 28, 27, 3.2, 0xe0f2fe, MAT_EMISSIVE);
  return vol;
}

// 11. prop_myconid_lantern_cluster (三联荧光巨蕈灯簇, vs = 0.045m)
function sculptMyconidLanternCluster() {
  const vol = new MicroVoxelVolume(48, 56, 48);
  vol.ellipsoid(
    24,
    3,
    24,
    17.5,
    4.2,
    17.5,
    (x, y, z) => (hash3(x >> 1, y, z >> 1) < 130 ? 0x3b0764 : 0x134e4a),
    TIER_WOVEN_FABRIC
  );

  const buildMushroom = (bx, bz, mx, my, mz, tx, ty, tz, rCap, capA, capB, glowCol) => {
    vol.line(bx, 2, bz, mx, my, mz, 2.6, 0xe2e8f0, TIER_WOVEN_FABRIC);
    vol.line(mx, my, mz, tx, ty, tz, 2.1, 0xc4b5fd, TIER_WOVEN_FABRIC);
    vol.cylinder(tx, tz, ty - 2, ty, rCap * 0.88, rCap * 0.94, glowCol, MAT_EMISSIVE);
    vol.ellipsoid(
      tx,
      ty + 2.8,
      tz,
      rCap,
      5.2,
      rCap,
      (x, y, z) => (hash3(x >> 1, y >> 1, z >> 1) < 140 ? capA : capB),
      TIER_WOVEN_FABRIC
    );
    for (const [sx, sz] of [
      [-0.45, 0.35],
      [0.45, -0.35],
      [0.2, 0.5],
      [-0.3, -0.45],
    ]) {
      vol.sphere(tx + rCap * sx, ty + 4.8, tz + rCap * sz, 1.2, glowCol, MAT_EMISSIVE);
    }
  };

  buildMushroom(22, 22, 23, 24, 23, 24, 45, 24, 11.5, 0x0f766e, 0x5b21b6, 0x5eead4);
  buildMushroom(17, 26, 14, 17, 29, 13, 30, 31, 8.5, 0x6d28d9, 0x0d9488, 0xe879f9);
  buildMushroom(28, 20, 32, 13, 17, 34, 23, 15, 7.6, 0x0d9488, 0x4c1d95, 0x38bdf8);
  return vol;
}

// 12. prop_harbor_cargo_crane (河港木石旋臂吊机, vs = 0.050m)
function sculptHarborCargoCrane() {
  const vol = new MicroVoxelVolume(46, 70, 60);

  vol.box(12, 0, 10, 33, 12, 30, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(11, 11, 9, 34, 12, 31, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(15, 14, 13, 16, 1.5, 1.9, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.box(20, 13, 17, 25, 54, 22, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(18, 14, 15, 27, 16, 24, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(18, 44, 15, 27, 46, 24, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.box(15, 28, 4, 30, 38, 15, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(15, 32, 4, 30, 33, 15, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptWheelYZ(vol, 17, 26, 24, 6.0, 0x5c3a21, 0x363b45, 2, 8);
  vol.cylinder(22.5, 24, 24, 28, 3.6, 3.6, 0xd6c3a5, TIER_WOVEN_FABRIC);

  vol.line(22.5, 36, 22, 22.5, 65, 54, 2.3, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(22.5, 51, 22, 22.5, 61, 47, 1.5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(22.5, 54, 63, 66, 2.2, 2.2, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.box(22, 31, 53, 23, 63, 54, 0xd6c3a5, TIER_WOVEN_FABRIC);
  vol.box(22, 27, 53, 23, 31, 55, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(16, 15, 47, 29, 27, 58, 0x78350f, TIER_OAK_TIMBER);
  vol.box(16, 15, 47, 29, 16, 58, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(16, 26, 47, 29, 27, 58, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptBurlapGrainSack(vol, 29, 13, 15, 3.2, 3.0, 2.8);
  sculptHexStormLantern(vol, 25, 54, 55, { large: false, glowHex: 0xffb84d });
  return vol;
}

// 13. prop_wooden_rowboat (河湾叠板橡木划艇, vs = 0.045m)
function sculptWoodenRowboat() {
  const vol = new MicroVoxelVolume(38, 25, 70);
  const cx = 18.5;

  // Clinker-built curved lapstrake hull: y=0..2 sits submerged below Y=0 waterline (baseYOffsetVox = -3)
  for (let z = 3; z <= 66; z++) {
    const nz = (z - 34.5) / 31.5;
    const absNz = Math.abs(nz);
    const halfW = Math.max(0.85, 14.2 * (1.0 - Math.pow(absNz, 2.05) * 0.94));
    const keelY = Math.round(Math.pow(absNz, 2.6) * 4.2);
    const sheerY = Math.round(12 + Math.pow(absNz, 2.1) * 6.8);
    const isRib = z % 6 === 0 && absNz < 0.84;

    const minX = Math.max(1, Math.floor(cx - halfW - 1));
    const maxX = Math.min(36, Math.ceil(cx + halfW + 1));

    for (let x = minX; x <= maxX; x++) {
      const dx = Math.abs(x - cx);
      if (dx > halfW + 0.65) continue;
      const u = dx / Math.max(1.0, halfW);
      const hullY = keelY + Math.round(Math.pow(u, 1.72) * (sheerY - keelY));

      if (u >= 0.80) {
        for (let y = Math.max(keelY, hullY - 2); y <= sheerY; y++) {
          let strakeCol = 0x6e472b;
          let mat = TIER_OAK_TIMBER;
          if (y === sheerY) {
            strakeCol = (z & 3) === 0 ? 0xb45309 : 0x3e2723;
            if ((z & 3) === 0) mat = TIER_GILDED_BRASS;
          } else if (y <= 3) {
            strakeCol = 0x261710;
          } else {
            const course = (y - 3) % 3;
            strakeCol = course === 0 ? 0x8a5c38 : course === 1 ? 0x6e472b : 0x54341d;
          }
          vol.set(x, y, z, strakeCol, mat);
        }
      } else {
        const baseBilgeCol = hullY <= 2 ? 0x261710 : 0x4a2e19;
        vol.set(x, hullY, z, baseBilgeCol, TIER_OAK_TIMBER);
        if (isRib) {
          vol.set(x, hullY + 1, z, 0x3e2723, TIER_OAK_TIMBER);
        } else if (dx < halfW * 0.55 && (Math.round(x) & 1) === 0 && absNz < 0.72) {
          vol.set(x, hullY + 1, z, 0x825836, TIER_OAK_TIMBER);
        }
      }
    }

    vol.box(18, Math.max(0, keelY - 1), z, 19, keelY + 1, z, 0x261710, TIER_OAK_TIMBER);
  }

  // Sweeping carved bow (+Z) & stern (-Z) stemposts with brass mooring ring
  vol.box(18, 13, 64, 19, 21, 67, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.set(18, 17, 68, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(18, 12, 2, 19, 19, 4, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // Two pegged transverse oak thwart benches, stern steersman bench & bow triangular foredeck
  for (const bz of [24, 42]) {
    vol.box(7, 9, bz, 30, 10, bz + 3, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
    vol.box(7, 8, bz + 1, 9, 9, bz + 2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(28, 8, bz + 1, 30, 9, bz + 2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  vol.box(12, 10, 7, 25, 11, 12, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(13, 12, 54, 24, 13, 62, OAK_PLANK_X_FN, TIER_OAK_TIMBER);

  // Forged iron U-shaped oarlocks mounted on port & starboard gunwales
  for (const ox of [4, 33]) {
    vol.box(ox, 13, 32, ox, 15, 32, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.box(ox, 13, 34, ox, 15, 34, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.set(ox, 13, 33, CAST_IRON_FN, TIER_FORGED_IRON);
  }

  // Two diagonally stowed ash-wood oars with leather oarlock collars & copper blade tips
  vol.line(8, 11, 14, 16, 13, 51, 0.7, 0xd4be98, TIER_OAK_TIMBER);
  vol.box(12, 12, 31, 13, 12, 34, 0x5c341d, TIER_WOVEN_FABRIC);
  vol.box(7, 11, 11, 9, 11, 18, 0xc4ab82, TIER_OAK_TIMBER);
  vol.box(7, 11, 10, 9, 11, 11, COPPER_TRIM_FN, TIER_GILDED_BRASS);

  vol.line(29, 11, 15, 21, 13, 52, 0.7, 0xd4be98, TIER_OAK_TIMBER);
  vol.box(24, 12, 32, 25, 12, 35, 0x5c341d, TIER_WOVEN_FABRIC);
  vol.box(28, 11, 12, 30, 11, 19, 0xc4ab82, TIER_OAK_TIMBER);
  vol.box(28, 11, 11, 30, 11, 12, COPPER_TRIM_FN, TIER_GILDED_BRASS);

  // Wicker angler fish-creel basket & folded emerald fishing net in midships
  vol.box(
    16,
    5,
    31,
    22,
    9,
    36,
    (x, y, z) => (((x + y + z) & 1) === 0 ? 0xb48a5a : 0x8c673e),
    TIER_OAK_TIMBER
  );
  vol.box(13, 5, 29, 15, 7, 35, 0x2d6a5e, TIER_WOVEN_FABRIC);

  // Coiled hemp mooring rope on bow foredeck
  vol.cylinder(
    18.5,
    58,
    13,
    15,
    3.3,
    2.6,
    (x, y, z) => (((x + z) & 1) === 0 ? 0xd6c3a5 : 0xb89f7d),
    TIER_WOVEN_FABRIC
  );
  vol.line(19, 14, 60, 19, 18, 67, 0.55, 0xd6c3a5, TIER_WOVEN_FABRIC);

  // Brass bow storm lantern suspended from wrought-iron stem hook
  vol.box(18, 21, 65, 19, 22, 68, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptHexStormLantern(vol, 18, 13, 68, { large: false, capHex: 0xb45309, glowHex: 0xffb84d });
  return vol;
}

// 14. prop_tavern_hearth_table (酒馆橡木烛台长桌、织锦桌旗、锡箍小酒桶、粗陶酒瓮与三枝铜烛台, vs = 0.044m)
function sculptTavernHearthTable() {
  const vol = new MicroVoxelVolume(58, 36, 44);

  // Heavy mortised oak trestle legs, stretchers & thick pegged-plank tabletop (`roughness: 0.65`)
  for (const tx of [9, 47]) {
    vol.box(tx, 0, 14, tx + 2, 2, 29, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(tx, 2, 19, tx + 2, 16, 24, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.line(tx + 1, 10, 21.5, tx + (tx < 28 ? 6 : -4), 16, 21.5, 1.0, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  vol.box(9, 4, 21, 49, 6, 22, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(4, 16, 13, 53, 18, 30, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(4, 16, 13, 6, 18, 30, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(51, 16, 13, 53, 18, 30, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (const [cx, cz] of [
    [4, 13],
    [4, 29],
    [52, 13],
    [52, 29],
  ]) {
    vol.box(cx, 16, cz, cx + 1, 18, cz + 1, CAST_IRON_FN, TIER_FORGED_IRON);
  }
  // Woven crimson-and-gold heraldic table runner along center spine (`roughness: 0.88`)
  vol.box(7, 18, 20, 50, 18, 23, 0x881b1b, TIER_WOVEN_FABRIC);
  for (let rx = 8; rx <= 49; rx += 3) {
    vol.set(rx, 18, 20, 0xd97706, TIER_WOVEN_FABRIC);
    vol.set(rx, 18, 23, 0xd97706, TIER_WOVEN_FABRIC);
  }

  // Twin pegged oak plank benches (-Z and +Z) with splayed trestle feet & terracotta wine jug under table
  for (const bz of [4, 34]) {
    vol.box(6, 8, bz, 51, 9, bz + 5, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
    for (const bx of [11, 45]) {
      vol.box(bx, 0, bz, bx + 2, 8, bz + 1, DARK_TIMBER_FN, TIER_OAK_TIMBER);
      vol.box(bx, 0, bz + 4, bx + 2, 8, bz + 5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    }
    vol.box(11, 3, bz + 2, 47, 4, bz + 3, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  sculptTerracottaPot(vol, 21, 0, 22, 10, 3.0);

  // 1) Tin-hooped oak ale keg on notched cradle at left end (x = 8..18) + pewter drip cup
  vol.box(9, 19, 18, 17, 20, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let x = 8; x <= 18; x++) {
    const nx = (x - 13.0) / 5.0;
    const rad = 3.9 * (1.0 - 0.16 * nx * nx);
    const isTinHoop = x === 10 || x === 16;
    for (let y = 20; y <= 28; y++) {
      for (let z = 17; z <= 26; z++) {
        const d = Math.hypot(y - 24, z - 21.5);
        if (d <= rad) {
          if (isTinHoop && d >= rad - 0.95) {
            vol.set(x, y, z, 0xe2e8f0, TIER_POLISHED_STEEL);
          } else {
            vol.set(x, y, z, OAK_TIMBER_FN(x, y, z), TIER_OAK_TIMBER);
          }
        }
      }
    }
  }
  vol.box(13, 22, 26, 14, 23, 28, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(13, 19, 27, 14, 20, 28, 0x94a3b8, TIER_POLISHED_STEEL);

  // 2) Ornate three-branch gilded brass candelabra with scrolled S-arms & dripping beeswax tapers
  vol.cylinder(28, 21.5, 19, 20, 2.8, 1.5, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(28, 20, 21, 28, 27, 22, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.line(23, 26, 21.5, 33, 26, 21.5, 0.72, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.line(24, 23, 21.5, 28, 25, 21.5, 0.55, 0xb45309, TIER_GILDED_BRASS);
  vol.line(32, 23, 21.5, 28, 25, 21.5, 0.55, 0xb45309, TIER_GILDED_BRASS);
  for (const [cx, topY] of [
    [23, 30],
    [28, 32],
    [33, 30],
  ]) {
    vol.box(cx - 1, 26, 20, cx + 1, 26, 23, 0xb45309, TIER_GILDED_BRASS);
    vol.box(cx, 27, 21, cx, topY, 22, 0xfef3c7, TIER_WOVEN_FABRIC);
    vol.set(cx, 27, 23, 0xfde68a, TIER_WOVEN_FABRIC);
    vol.set(cx + 1, 28, 21, 0xfef3c7, TIER_WOVEN_FABRIC);
    vol.set(cx, topY + 1, 21, 0xff9e2c, MAT_EMISSIVE);
    vol.set(cx, topY + 2, 21, 0xfff7cc, MAT_EMISSIVE);
  }

  // 3) Three foaming pewter-hooped ale tankards + glazed roast haunch & artisan cheese trencher
  const buildFoamingMug = (mx, mz, handleDx) => {
    vol.cylinder(mx, mz, 19, 23, 1.8, 1.6, 0x78350f, TIER_OAK_TIMBER);
    vol.cylinder(mx, mz, 20, 20, 1.85, 1.85, 0xcbd5e1, TIER_POLISHED_STEEL);
    vol.cylinder(mx, mz, 22, 22, 1.75, 1.75, 0xcbd5e1, TIER_POLISHED_STEEL);
    vol.box(mx + handleDx * 2, 20, mz, mx + handleDx * 2, 22, mz, 0x94a3b8, TIER_POLISHED_STEEL);
    vol.cylinder(mx, mz, 24, 24, 1.7, 1.3, 0xfef9c3, TIER_WOVEN_FABRIC);
    vol.set(mx, 25, mz, 0xffffff, TIER_WOVEN_FABRIC);
    vol.set(mx - handleDx, 23, mz + 1, 0xfef9c3, TIER_WOVEN_FABRIC);
  };
  buildFoamingMug(21, 16, -1);
  buildFoamingMug(38, 16, 1);
  buildFoamingMug(47, 25, -1);

  vol.box(37, 19, 21, 44, 19, 27, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.ellipsoid(40, 21, 23.5, 2.4, 1.6, 1.8, 0x9a3412, TIER_OAK_TIMBER);
  vol.box(37, 21, 23, 38, 21, 24, 0xf5f0e6, TIER_CERAMIC_STONE);
  vol.box(42, 20, 24, 44, 21, 26, 0xfbbf24, TIER_WOVEN_FABRIC);

  return vol;
}

// 15. prop_bounty_notice_board (双柱木檐羊皮蜡封悬赏告示牌, vs = 0.044m)
function sculptBountyNoticeBoard() {
  const vol = new MicroVoxelVolume(52, 58, 24);

  vol.box(5, 0, 8, 12, 5, 15, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(39, 0, 8, 46, 5, 15, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(7, 5, 10, 10, 46, 13, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(41, 5, 10, 44, 46, 13, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  vol.box(10, 17, 11, 41, 41, 12, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(10, 17, 10, 41, 18, 13, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(10, 40, 10, 41, 41, 13, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  const notices = [
    [13, 24, 20, 37, 0xf5f0e6, 15, 25],
    [22, 20, 30, 34, 0xfef3c7, 28, 21],
    [32, 25, 39, 38, 0xe7dcc8, 34, 26],
  ];
  for (const [x0, y0, x1, y1, paperCol, sealX, sealY] of notices) {
    vol.box(x0, y0, 13, x1, y1, 13, paperCol, TIER_WOVEN_FABRIC);
    vol.box(x0, y0, 10, x1, y1, 10, paperCol, TIER_WOVEN_FABRIC);
    for (let ly = y0 + 3; ly <= y1 - 2; ly += 2) {
      vol.box(x0 + 1, ly, 13, x1 - 2, ly, 13, 0x78716c, TIER_WOVEN_FABRIC);
    }
    vol.box(sealX, sealY, 13, sealX + 1, sealY + 1, 14, 0xdc2626, TIER_WOVEN_FABRIC);
    vol.set(sealX, sealY - 1, 13, 0x991b1b, TIER_WOVEN_FABRIC);
    vol.set(sealX + 1, sealY, 10, 0xdc2626, TIER_WOVEN_FABRIC);
  }
  vol.box(26, 33, 14, 26, 34, 16, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.set(26, 34, 17, 0x78350f, TIER_OAK_TIMBER);

  for (let h = 0; h <= 10; h++) {
    const span = 10 - h;
    vol.box(2, 44 + h, 11 - span, 49, 45 + h, 12 - span, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
    vol.box(2, 44 + h, 11 + span, 49, 45 + h, 12 + span, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
  }
  vol.box(2, 55, 10, 49, 56, 13, COPPER_TRIM_FN, TIER_GILDED_BRASS);

  vol.box(43, 38, 13, 44, 39, 18, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptHexStormLantern(vol, 43, 28, 18, { large: false, glowHex: 0xffb84d });
  return vol;
}

// 16. prop_arcane_lectern_tome (星陨奥术讲坛与展开秘典, vs = 0.042m)
function sculptArcaneLecternTome() {
  const vol = new MicroVoxelVolume(36, 46, 36);

  vol.cylinder(18, 18, 0, 4, 10.5, 8.0, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(18, 18, 4, 7, 7.2, 4.5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(18, 18, 7, 25, 3.8, 3.4, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(18, 18, 14, 16, 5.4, 5.4, 0xf59e0b, TIER_GILDED_BRASS);
  vol.cylinder(18, 18, 22, 23, 4.6, 4.6, 0xd97706, TIER_GILDED_BRASS);

  for (let z = 9; z <= 26; z++) {
    const deskY = 30 - Math.floor((z - 9) * 0.36);
    vol.box(6, deskY, z, 29, deskY + 1, z, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  vol.box(6, 23, 26, 29, 25, 27, 0xd97706, TIER_GILDED_BRASS);

  for (let z = 11; z <= 24; z++) {
    const baseY = 31 - Math.floor((z - 9) * 0.36);
    vol.box(8, baseY + 1, z, 27, baseY + 1, z, 0x7f1d1d, TIER_WOVEN_FABRIC);
    vol.box(9, baseY + 2, z, 17, baseY + 3, z, 0xfef3c7, TIER_WOVEN_FABRIC);
    vol.box(19, baseY + 2, z, 26, baseY + 3, z, 0xfef3c7, TIER_WOVEN_FABRIC);
    vol.set(18, baseY + 2, z, 0xb45309, TIER_GILDED_BRASS);
  }
  vol.box(12, 30, 15, 14, 31, 17, 0x38bdf8, MAT_EMISSIVE);
  vol.box(21, 29, 17, 23, 30, 19, 0xc084fc, MAT_EMISSIVE);
  vol.box(17, 21, 27, 18, 26, 27, 0xdc2626, TIER_WOVEN_FABRIC);
  for (const [mx, my, mz, mcol] of [
    [14, 37, 16, 0x38bdf8],
    [21, 40, 18, 0xe879f9],
    [17, 43, 15, 0xfef08a],
  ]) {
    vol.box(mx, my, mz, mx + 1, my + 1, mz + 1, mcol, MAT_EMISSIVE);
  }
  return vol;
}

// 17. prop_ancient_sarcophagus (骑士卧像哥特壁龛浮雕石棺, vs = 0.046m)
function sculptAncientSarcophagus() {
  const vol = new MicroVoxelVolume(40, 35, 64);

  vol.box(2, 0, 2, 37, 4, 61, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(5, 4, 5, 34, 7, 58, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(7, 7, 7, 32, 19, 56, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  for (let z = 10; z <= 50; z += 8) {
    vol.box(6, 7, z, 7, 19, z + 2, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
    vol.box(32, 7, z, 33, 19, z + 2, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
    vol.box(7, 9, z + 3, 7, 17, z + 6, 0x44403c, TIER_CERAMIC_STONE);
    vol.box(32, 9, z + 3, 32, 17, z + 6, 0x44403c, TIER_CERAMIC_STONE);
    vol.set(7, 19, z + 4, 0x67e8f9, MAT_EMISSIVE);
    vol.set(32, 19, z + 4, 0x67e8f9, MAT_EMISSIVE);
  }

  vol.box(5, 20, 5, 34, 22, 58, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(7, 23, 7, 32, 23, 56, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(13, 24, 9, 26, 25, 19, 0xa8a29e, TIER_CERAMIC_STONE);
  vol.ellipsoid(19.5, 27, 14.5, 4.2, 3.6, 4.4, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.cylinder(19.5, 14.5, 29, 30, 3.2, 3.2, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(11, 24, 20, 28, 27, 35, 0xb5b0a8, TIER_CERAMIC_STONE);
  vol.box(12, 24, 35, 27, 25, 41, 0x8c2d19, TIER_WOVEN_FABRIC);
  vol.box(14, 24, 36, 18, 26, 52, 0xa8a29e, TIER_CERAMIC_STONE);
  vol.box(21, 24, 36, 25, 26, 52, 0xa8a29e, TIER_CERAMIC_STONE);
  vol.box(14, 26, 51, 18, 28, 53, 0xb5b0a8, TIER_CERAMIC_STONE);
  vol.box(21, 26, 51, 25, 28, 53, 0xb5b0a8, TIER_CERAMIC_STONE);
  vol.box(19, 28, 19, 20, 28, 50, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(14, 28, 24, 25, 28, 25, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(19, 28, 18, 20, 29, 19, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  return vol;
}

// 18. prop_goblin_totem_barricade (地精鹿砦拒马与骨图腾, vs = 0.046m)
function sculptGoblinTotemBarricade() {
  const vol = new MicroVoxelVolume(60, 52, 38);

  vol.line(4, 12, 19, 55, 13, 19, 2.6, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (const sx of [8, 18, 28, 40, 50]) {
    vol.line(sx, 0, 6, sx, 28, 32, 1.5, OAK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.line(sx + 2, 0, 32, sx + 2, 28, 6, 1.5, OAK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(sx, 28, 32, sx, 29, 33, 0xe7e5e4, TIER_CERAMIC_STONE);
    vol.box(sx + 2, 28, 5, sx + 2, 29, 6, 0xe7e5e4, TIER_CERAMIC_STONE);
  }

  vol.ellipsoid(15, 12, 25, 5.0, 5.8, 1.4, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.ellipsoid(45, 11, 25, 4.8, 5.2, 1.4, 0x78350f, TIER_OAK_TIMBER);

  vol.box(28, 0, 17, 32, 43, 21, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(20, 33, 19, 40, 35, 20, 0x78350f, TIER_OAK_TIMBER);
  vol.box(21, 23, 20, 25, 33, 20, 0x991b1b, TIER_WOVEN_FABRIC);
  vol.box(35, 25, 20, 39, 33, 20, 0xb91c1c, TIER_WOVEN_FABRIC);
  vol.ellipsoid(30, 44, 21, 4.8, 4.2, 5.4, 0xe7e5e4, TIER_CERAMIC_STONE);
  vol.line(26, 45, 21, 18, 50, 17, 1.4, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.line(34, 45, 21, 42, 50, 17, 1.4, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.box(28, 43, 25, 29, 44, 26, 0xa3e635, MAT_EMISSIVE);
  vol.box(31, 43, 25, 32, 44, 26, 0xa3e635, MAT_EMISSIVE);
  return vol;
}

// 19. prop_inquisitor_banner_standard (白银黎明双旗立柱, vs = 0.046m)
function sculptInquisitorBannerStandard() {
  const vol = new MicroVoxelVolume(40, 72, 26);

  vol.box(11, 0, 7, 28, 5, 18, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.box(13, 5, 9, 26, 9, 16, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);

  vol.box(19, 9, 12, 20, 63, 13, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(4, 57, 12, 35, 59, 13, 0xf59e0b, TIER_GILDED_BRASS);
  vol.cylinder(19.5, 12.5, 64, 70, 4.2, 1.5, 0xf59e0b, TIER_GILDED_BRASS);
  vol.sphere(19.5, 66.5, 12.5, 2.2, 0xfef08a, MAT_EMISSIVE);

  for (const [x0, x1] of [
    [6, 15],
    [24, 33],
  ]) {
    vol.box(x0, 20, 14, x1, 56, 14, 0x991b1b, TIER_WOVEN_FABRIC);
    vol.box(x0, 15, 14, x0 + 3, 20, 14, 0xb91c1c, TIER_WOVEN_FABRIC);
    vol.box(x1 - 3, 15, 14, x1, 20, 14, 0xb91c1c, TIER_WOVEN_FABRIC);
    vol.box(x0, 55, 14, x1, 56, 14, 0xf59e0b, TIER_GILDED_BRASS);
    const mx = Math.round((x0 + x1) * 0.5);
    vol.box(mx - 1, 34, 14, mx + 1, 44, 14, 0xfbbf24, TIER_GILDED_BRASS);
    vol.box(x0 + 2, 38, 14, x1 - 2, 40, 14, 0xfbbf24, TIER_GILDED_BRASS);
  }
  return vol;
}

// 20. prop_dwarven_beer_vat (铁箍与赤铜箍错落橡木酒桶簇与粗陶酒坛, vs = 0.046m)
function sculptDwarvenBeerVat() {
  const vol = new MicroVoxelVolume(52, 48, 52);

  vol.box(9, 0, 11, 35, 9, 16, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(9, 0, 32, 35, 9, 37, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  for (let z = 7; z <= 41; z++) {
    const nz = (z - 24) / 17.5;
    const rad = 14.5 * (1.0 - 0.16 * nz * nz);
    const isHoop = z === 10 || z === 11 || z === 24 || z === 37 || z === 38;
    const isCopperHoop = z === 24;
    const hoopCol = isCopperHoop ? 0xd97706 : 0x363b45;
    const hoopMat = isCopperHoop ? TIER_GILDED_BRASS : TIER_FORGED_IRON;
    const rSq = rad * rad;
    const rInnerSq = (rad - 1.35) * (rad - 1.35);

    for (let y = 8; y <= 40; y++) {
      const dy = y - 24;
      for (let x = 6; x <= 38; x++) {
        const dx = x - 22;
        const d2 = dx * dx + dy * dy;
        if (d2 <= rSq) {
          if (isHoop && d2 >= rInnerSq) {
            vol.set(x, y, z, hoopCol, hoopMat);
          } else {
            vol.set(x, y, z, OAK_PLANK_Z_FN(x, y, z), TIER_OAK_TIMBER);
          }
        }
      }
    }
  }

  vol.box(21, 16, 42, 23, 19, 46, 0xf59e0b, TIER_GILDED_BRASS);
  vol.cylinder(22, 45, 0, 6, 4.2, 4.8, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(22, 45, 5, 5, 3.5, 3.5, 0xd97706, TIER_OAK_TIMBER);
  vol.box(3, 0, 19, 5, 36, 21, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(3, 0, 27, 5, 36, 29, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let ly = 7; ly <= 32; ly += 6) {
    vol.box(3, ly, 21, 5, ly + 1, 27, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  vol.box(21, 38, 41, 23, 39, 45, CAST_IRON_FN, TIER_FORGED_IRON);
  sculptHexStormLantern(vol, 22, 28, 45, { large: false, glowHex: 0xffb84d });

  sculptUprightBarrel(vol, 42, 0, 16, 18, 6.4, 0x282c34);
  sculptUprightBarrel(vol, 43, 0, 32, 17, 6.2, 0x363b45);
  sculptUprightBarrel(vol, 42, 18, 24, 15, 5.4, 0x282c34);
  sculptTerracottaPot(vol, 35, 0, 44, 9, 2.8);

  return vol;
}

// 21. prop_abandoned_siege_ballista (重型扭力弩炮, vs = 0.048m)
function sculptAbandonedSiegeBallista() {
  const vol = new MicroVoxelVolume(58, 36, 62);

  vol.line(29, 15, 24, 10, 0, 45, 2.3, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(29, 15, 24, 48, 0, 45, 2.3, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(29, 15, 24, 29, 0, 6, 2.5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(24, 11, 20, 34, 18, 28, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.line(29, 14, 8, 29, 25, 53, 2.4, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(19, 18, 39, 23, 29, 45, COPPER_TRIM_FN, TIER_GILDED_BRASS);
  vol.box(35, 18, 39, 39, 29, 45, COPPER_TRIM_FN, TIER_GILDED_BRASS);

  vol.line(21, 24, 42, 3, 24, 26, 1.9, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(37, 24, 42, 55, 24, 26, 1.9, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(3, 24, 26, 29, 20, 18, 0.65, 0xd6c3a5, TIER_WOVEN_FABRIC);
  vol.line(55, 24, 26, 29, 20, 18, 0.65, 0xd6c3a5, TIER_WOVEN_FABRIC);
  vol.line(29, 20, 18, 29, 27, 58, 1.0, 0x78350f, TIER_OAK_TIMBER);
  vol.box(27, 26, 57, 31, 28, 60, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(28, 26, 54, 30, 28, 56, 0xff6d00, MAT_EMISSIVE);
  return vol;
}

// 22. prop_well_with_winch (庭院错缝鹅卵石水井与雪松木瓦顶棚, vs = 0.045m)
function sculptWellWithWinch() {
  const vol = new MicroVoxelVolume(48, 62, 48);
  const cx = 24;
  const cz = 24;

  vol.cylinder(cx, cz, 0, 16, 16.8, 16.2, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(cx, cz, 16, 18, 17.8, 17.6, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(cx, cz, 2, 19, 11.8, 11.8, 0);

  vol.cylinder(cx, cz, 2, 9, 11.6, 11.6, 0x0f766e, TIER_OAK_TIMBER);
  vol.cylinder(cx, cz, 9, 10, 11.6, 11.6, 0x0d9488, TIER_OAK_TIMBER);
  vol.cylinder(cx, cz, 10, 10, 6.5, 6.5, 0x14b8a6, TIER_OAK_TIMBER);

  // Coarse terracotta water pitcher resting beside well base
  sculptTerracottaPot(vol, 39, 0, 36, 9, 2.7);

  vol.box(7, 18, 22, 10, 46, 26, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(38, 18, 22, 41, 46, 26, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(10, 38, 24, 16, 45, 24, 1.2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(38, 38, 24, 32, 45, 24, 1.2, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  vol.box(10, 33, 23, 38, 35, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let rx = 19; rx <= 29; rx++) {
    vol.cylinder(
      rx,
      24,
      32,
      36,
      2.2,
      2.2,
      (rx & 1) === 0 ? 0xd6c3a5 : 0xbca37f,
      TIER_WOVEN_FABRIC
    );
  }
  vol.box(41, 34, 24, 44, 35, 24, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(43, 28, 24, 44, 35, 24, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(43, 28, 24, 46, 29, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  vol.box(24, 25, 24, 24, 33, 24, 0xd6c3a5, TIER_WOVEN_FABRIC);
  sculptUprightBarrel(vol, 24, 18, 24, 7, 3.1, 0x282c34);
  vol.cylinder(24, 24, 23, 24, 2.1, 2.1, 0x14b8a6, TIER_OAK_TIMBER);
  vol.line(21, 24, 24, 24, 26, 24, 0.55, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(27, 24, 24, 24, 26, 24, 0.55, CAST_IRON_FN, TIER_FORGED_IRON);

  vol.box(4, 45, 22, 44, 46, 26, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let h = 0; h <= 14; h++) {
    const spanZ = 18 - Math.round(h * 1.18);
    if (spanZ < 1) break;
    vol.box(3, 44 + h, 24 - spanZ, 45, 45 + h, 26 - spanZ, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
    vol.box(3, 44 + h, 22 + spanZ, 45, 45 + h, 24 + spanZ, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
  }
  vol.box(2, 58, 23, 45, 60, 25, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  sculptHexStormLantern(vol, 40, 35, 32, { large: false, glowHex: 0xffb84d });
  vol.line(40, 44, 26, 40, 44, 32, 0.7, CAST_IRON_FN, TIER_FORGED_IRON);
  return vol;
}

// 23. prop_obsidian_ritual_brazier (黑曜石猩红祭火盆, vs = 0.045m)
function sculptObsidianRitualBrazier() {
  const vol = new MicroVoxelVolume(44, 52, 44);
  const obsidianFn = (x, y, z) => (hash3(x >> 1, y >> 1, z >> 1) < 150 ? 0x121318 : 0x1f222b);

  vol.box(6, 0, 6, 37, 4, 37, obsidianFn, TIER_FORGED_IRON);
  vol.box(10, 4, 10, 33, 8, 33, obsidianFn, TIER_FORGED_IRON);
  vol.box(21, 4, 8, 22, 6, 35, 0xdc2626, MAT_EMISSIVE);
  vol.box(8, 4, 21, 35, 6, 22, 0xdc2626, MAT_EMISSIVE);

  for (const [lx, lz] of [
    [11, 11],
    [32, 11],
    [11, 32],
    [32, 32],
  ]) {
    vol.line(
      lx,
      8,
      lz,
      22 + (lx - 22) * 0.35,
      23,
      22 + (lz - 22) * 0.35,
      1.8,
      obsidianFn,
      TIER_FORGED_IRON
    );
  }
  vol.cylinder(22, 22, 21, 30, 7.5, 14.5, obsidianFn, TIER_FORGED_IRON);
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const sx = Math.round(22 + Math.cos(ang) * 14.5);
    const sz = Math.round(22 + Math.sin(ang) * 14.5);
    vol.box(sx, 29, sz, sx, 35, sz, CAST_IRON_FN, TIER_FORGED_IRON);
  }

  vol.ellipsoid(22, 32, 22, 10.2, 4.5, 10.2, 0xdc2626, MAT_EMISSIVE);
  vol.ellipsoid(22, 38, 22, 6.5, 6.8, 6.5, 0xff3d00, MAT_EMISSIVE);
  vol.ellipsoid(22, 44, 22, 3.0, 5.2, 3.0, 0xfbbf24, MAT_EMISSIVE);
  return vol;
}

// 24. prop_autumn_pumpkin_cart (木棚顶劈柴堆与金秋丰收手推车, vs = 0.045m)
function sculptAutumnPumpkinCart() {
  const vol = new MicroVoxelVolume(46, 44, 58);

  sculptWheelYZ(vol, 4, 8.5, 31, 8.5, 0x6e472b, 0x282c34, 2, 10);
  sculptWheelYZ(vol, 40, 8.5, 31, 8.5, 0x6e472b, 0x282c34, 2, 10);
  vol.box(5, 8, 30, 40, 9, 32, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(12, 0, 47, 14, 11, 49, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(31, 0, 47, 33, 11, 49, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  vol.box(9, 11, 14, 36, 13, 51, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(9, 14, 14, 11, 21, 51, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(34, 14, 14, 36, 21, 51, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(11, 14, 49, 34, 21, 51, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.line(10, 14, 14, 10, 19, 3, 1.2, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(35, 14, 14, 35, 19, 3, 1.2, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  for (const px of [10, 34]) {
    vol.box(px, 21, 16, px + 1, 38, 17, DARK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(px, 21, 48, px + 1, 33, 49, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  for (let z = 13; z <= 53; z++) {
    const ry = Math.round(41 - (z - 13) * 0.22);
    vol.box(6, ry, z, 39, ry + 1, z, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
  }

  sculptSplitFirewoodStack(vol, 12, 14, 16, 33, 27, 32, true);
  sculptBurlapGrainSack(vol, 18, 0, 8, 3.2, 2.9, 2.8);

  vol.box(11, 14, 33, 34, 15, 48, 0xca8a04, TIER_WOVEN_FABRIC);
  const pumpkins = [
    [16.5, 18.5, 37.5, 4.4, 0xea580c],
    [26.5, 18.5, 38.5, 4.2, 0xf97316],
    [18.0, 18.5, 44.5, 4.3, 0xd97706],
    [28.5, 18.5, 45.0, 4.0, 0xea580c],
    [22.5, 24.0, 41.5, 4.2, 0xea580c],
  ];
  for (const [px, py, pz, pr, pcol] of pumpkins) {
    vol.ellipsoid(px, py, pz, pr, pr * 0.82, pr, pcol, TIER_WOVEN_FABRIC);
    vol.box(
      Math.round(px),
      Math.round(py + pr * 0.82),
      Math.round(pz),
      Math.round(px),
      Math.round(py + pr * 0.82) + 1,
      Math.round(pz),
      0x3f6212,
      TIER_OAK_TIMBER
    );
  }
  vol.set(21, 25, 45, 0xfef08a, MAT_EMISSIVE);
  vol.set(24, 25, 45, 0xfef08a, MAT_EMISSIVE);
  vol.box(21, 23, 45, 24, 23, 45, 0xffb84d, MAT_EMISSIVE);
  return vol;
}

/* ============================================================================
 * 3B. Wave-7 Four-Tier Roadside Travel, Horse/Donkey Waystation, Urban/Village
 *     Development-Tier Streetscape & Hostile Border Warning Micro-Prop Sculpts
 * ========================================================================== */

function sculptHorseHitchingPostWithTrough() {
  const vol = new MicroVoxelVolume(46, 32, 34);
  // Twin debarked oak hitching posts & horizontal tie-beam
  vol.cylinder(9, 10, 0, 24, 2.1, 1.9, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(35, 10, 0, 24, 2.1, 1.9, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(9, 10, 25, 26, 1.5, 1.0, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(35, 10, 25, 26, 1.5, 1.0, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(7, 20, 9, 37, 22, 11, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  // Forged iron hitching collars, mooring rings & coiled hemp lead ropes
  vol.box(8, 19, 8, 10, 23, 12, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(34, 19, 8, 36, 23, 12, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(15, 17, 11, 17, 19, 13, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(28, 17, 11, 30, 19, 13, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(16, 17, 12, 16, 10, 15, 0.7, 0xb89f78, TIER_WOVEN_FABRIC);
  vol.line(29, 17, 12, 29, 11, 14, 0.7, 0xb89f78, TIER_WOVEN_FABRIC);

  // Carved stone horse & pack-donkey watering trough brimming with clear water
  vol.box(8, 0, 17, 30, 10, 28, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(10, 3, 19, 28, 10, 26, 0x000000, MAT_MATTE);
  for (let x = 10; x <= 28; x++) {
    for (let z = 19; z <= 26; z++) {
      vol.data[10 * vol.strideY + z * vol.strideZ + x] = 0;
      vol.data[9 * vol.strideY + z * vol.strideZ + x] = 0;
    }
  }
  vol.box(10, 3, 19, 28, 8, 26, 0x2b7a8c, TIER_CERAMIC_STONE);
  vol.box(11, 8, 20, 27, 8, 25, 0x45b1c4, TIER_CERAMIC_STONE);

  // Golden tied fodder hay bales stacked beside trough
  vol.box(32, 0, 17, 42, 7, 25, 0xc89d3c, TIER_WOVEN_FABRIC);
  vol.box(34, 0, 17, 35, 7, 25, 0x7c4a1e, TIER_WOVEN_FABRIC);
  vol.box(39, 0, 17, 40, 7, 25, 0x7c4a1e, TIER_WOVEN_FABRIC);
  vol.box(33, 7, 18, 41, 13, 24, 0xd9ae48, TIER_WOVEN_FABRIC);
  vol.box(36, 7, 18, 37, 13, 24, 0x7c4a1e, TIER_WOVEN_FABRIC);
  return vol;
}

function sculptMultiArmWoodenRoadSignpost() {
  const vol = new MicroVoxelVolume(38, 62, 38);
  // Mossy stone base cairn & chamfered oak signpost column
  vol.cylinder(19, 19, 0, 5, 6.2, 5.0, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(19, 19, 5, 57, 2.0, 1.7, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(19, 19, 57, 60, 2.3, 0.6, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(17, 38, 17, 21, 55, 21, DARK_TIMBER_FN, TIER_OAK_TIMBER);

  // Arm 1 (+X Eastbound arrow plank)
  vol.box(20, 50, 18, 32, 54, 20, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(33, 51, 18, 34, 53, 20, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.set(35, 52, 19, 0x6e472b, TIER_OAK_TIMBER);
  vol.box(22, 52, 20, 30, 52, 20, 0xe7dcc8, TIER_WOVEN_FABRIC);

  // Arm 2 (-X Westbound arrow plank)
  vol.box(6, 44, 18, 18, 48, 20, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.box(4, 45, 18, 5, 47, 20, OAK_PLANK_X_FN, TIER_OAK_TIMBER);
  vol.set(3, 46, 19, 0x6e472b, TIER_OAK_TIMBER);
  vol.box(8, 46, 20, 16, 46, 20, 0xe7dcc8, TIER_WOVEN_FABRIC);

  // Arm 3 (+Z Southbound arrow plank)
  vol.box(18, 38, 20, 20, 42, 32, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.box(18, 39, 33, 20, 41, 34, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
  vol.set(19, 40, 35, 0x6e472b, TIER_OAK_TIMBER);

  // Small brass wayfarer lantern under East arm
  vol.line(25, 50, 19, 25, 46, 19, 0.5, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(24, 42, 18, 26, 45, 20, 0xffc45c, MAT_EMISSIVE);
  vol.box(23, 45, 17, 27, 46, 21, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  return vol;
}

function sculptImperialCarvedStoneMilestone() {
  const vol = new MicroVoxelVolume(26, 42, 26);
  // Stepped ashlar granite base
  vol.box(4, 0, 4, 21, 3, 21, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(6, 3, 6, 19, 6, 19, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  // Obelisk-arched milestone shaft
  vol.box(8, 6, 8, 17, 32, 17, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(9, 32, 9, 16, 36, 16, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.box(10, 36, 10, 15, 39, 15, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  // Recessed dark slate distance plaque & carved gilded Royal Crown emblem on front/back faces
  vol.box(9, 14, 17, 16, 28, 17, 0x3f3f46, TIER_CERAMIC_STONE);
  vol.box(9, 14, 8, 16, 28, 8, 0x3f3f46, TIER_CERAMIC_STONE);
  vol.box(10, 24, 18, 15, 25, 18, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.set(10, 26, 18, 0xf59e0b, TIER_GILDED_BRASS);
  vol.set(12, 27, 18, 0xf59e0b, TIER_GILDED_BRASS);
  vol.set(15, 26, 18, 0xf59e0b, TIER_GILDED_BRASS);
  vol.box(11, 18, 17, 14, 18, 17, 0xd6d3d1, TIER_CERAMIC_STONE);
  vol.box(11, 20, 17, 14, 20, 17, 0xd6d3d1, TIER_CERAMIC_STONE);
  return vol;
}

function sculptBrokenWagonWheelWaysideCart() {
  const vol = new MicroVoxelVolume(46, 30, 44);
  // Left intact 8-spoke wheel upright at x=5..6
  sculptWheelYZ(vol, 5, 11, 20, 10.0, 0x6e472b, 0x282c34, 2, 8);
  // Tilted cart bed & side rails listing down toward broken right axle (x=8 -> y=11, x=34 -> y=4)
  for (let ix = 8; ix <= 34; ix++) {
    const t = (ix - 8) / 26.0;
    const floorY = Math.round(11 - t * 7);
    vol.box(ix, floorY, 10, ix, floorY + 1, 31, OAK_PLANK_Z_FN, TIER_OAK_TIMBER);
    vol.box(ix, floorY + 2, 10, ix, floorY + 7, 11, OAK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.box(ix, floorY + 2, 30, ix, floorY + 7, 31, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  // Twin pulling shafts extending forward (+Z) resting on ground
  vol.line(11, 10, 31, 11, 2, 42, 1.0, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(31, 4, 31, 31, 1, 42, 1.0, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  // Cargo inside tilted bed: woven wicker crate & burlap grain sack
  vol.box(12, 11, 14, 21, 19, 23, 0x9a6b3b, TIER_OAK_TIMBER);
  sculptBurlapGrainSack(vol, 25, 8, 22, 4.0, 3.6, 3.5);
  // Broken shattered wooden wheel lying flat on the right shoulder (x=32..43, z=14..26)
  vol.cylinder(38, 20, 0, 2, 6.2, 6.2, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(38, 20, 0, 2, 5.0, 5.0, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(36, 0, 13, 43, 3, 18, 0x000000, MAT_MATTE);
  for (let x = 36; x <= 43; x++) {
    for (let z = 13; z <= 18; z++) {
      for (let y = 0; y <= 3; y++) vol.data[y * vol.strideY + z * vol.strideZ + x] = 0;
    }
  }
  vol.cylinder(38, 20, 1, 3, 2.0, 1.8, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  return vol;
}

function sculptCaravanStoneMountingBlock() {
  const vol = new MicroVoxelVolume(32, 22, 24);
  // Three-tier chiselled ashlar rider & pack-cargo mounting steps
  vol.box(3, 0, 4, 28, 6, 19, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(10, 6, 4, 28, 12, 19, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(18, 12, 4, 28, 18, 19, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  // Forged iron side tether ring & brass corner wear strip
  vol.box(28, 10, 10, 30, 13, 13, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(18, 18, 4, 28, 18, 5, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  return vol;
}

function sculptWaysideTravelerShrineNiche() {
  const vol = new MicroVoxelVolume(28, 44, 26);
  vol.box(5, 0, 5, 22, 14, 20, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(7, 14, 7, 20, 31, 18, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  // Hollow arched prayer alcove on +Z front face
  for (let y = 16; y <= 27; y++) {
    for (let x = 10; x <= 17; x++) {
      for (let z = 12; z <= 18; z++) {
        vol.data[y * vol.strideY + z * vol.strideZ + x] = 0;
      }
    }
  }
  // Gilded blessing statuette & warm votive candle inside alcove
  vol.cylinder(13.5, 13.5, 16, 23, 1.4, 0.9, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.box(16, 16, 15, 16, 18, 15, 0xfef3c7, TIER_WOVEN_FABRIC);
  vol.set(16, 19, 15, 0xffc857, MAT_EMISSIVE);
  // Pitched cedar-shingle shrine roof
  for (let r = 0; r < 8; r++) {
    vol.box(5 + r, 31 + r, 5, 22 - r, 32 + r, 20, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
  }
  return vol;
}

function sculptWroughtIronOrnateStreetlamp() {
  const vol = new MicroVoxelVolume(40, 72, 24);
  // Octagonal dressed granite curb plinth & fluted cast-iron base
  vol.cylinder(20, 12, 0, 5, 5.4, 4.4, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.cylinder(20, 12, 5, 14, 3.4, 2.2, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(20, 12, 14, 62, 1.5, 1.2, CAST_IRON_FN, TIER_FORGED_IRON);
  // Gilded brass ornamental collars & central finial spire
  vol.cylinder(20, 12, 14, 15, 2.3, 2.3, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.cylinder(20, 12, 46, 47, 2.1, 2.1, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  vol.cylinder(20, 12, 62, 69, 1.8, 0.5, GILDED_BRASS_FN, TIER_GILDED_BRASS);

  // Symmetrical twin S-scroll wrought-iron arms & double warm hexagonal glass lanterns
  for (const dir of [-1, 1]) {
    const armTipX = 20 + dir * 13;
    vol.line(20, 50, 12, 20 + dir * 7, 58, 12, 0.9, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.line(20 + dir * 7, 58, 12, armTipX, 60, 12, 0.9, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.line(20, 55, 12, 20 + dir * 6, 53, 12, 0.7, CAST_IRON_FN, TIER_FORGED_IRON);
    // Suspended lantern cage, warm glowing mantle & gilded copper hood
    vol.cylinder(armTipX, 12, 48, 49, 2.2, 2.8, CAST_IRON_FN, TIER_FORGED_IRON);
    vol.cylinder(armTipX, 12, 50, 55, 2.4, 2.6, 0xffcf6e, MAT_EMISSIVE);
    vol.cylinder(armTipX, 12, 56, 58, 3.4, 1.2, COPPER_TRIM_FN, TIER_GILDED_BRASS);
  }
  return vol;
}

function sculptDressedStoneFountainBasin() {
  const vol = new MicroVoxelVolume(50, 42, 50);
  // Octagonal/cylindrical moulded dressed-limestone fountain pool
  vol.cylinder(25, 25, 0, 10, 21.5, 22.2, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.cylinder(25, 25, 10, 11, 22.8, 22.8, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  for (let y = 3; y <= 11; y++) {
    for (let z = 5; z <= 45; z++) {
      for (let x = 5; x <= 45; x++) {
        if ((x - 25) * (x - 25) + (z - 25) * (z - 25) <= 17.8 * 17.8) {
          vol.data[y * vol.strideY + z * vol.strideZ + x] = 0;
        }
      }
    }
  }
  // Sparkling azure fountain pool water
  vol.cylinder(25, 25, 3, 9, 17.6, 17.6, 0x2d87a8, TIER_CERAMIC_STONE);
  vol.cylinder(25, 25, 9, 9, 17.2, 17.2, 0x5cc4de, TIER_CERAMIC_STONE);
  // Central carved lotus column, upper catch bowl & 4 gilded bronze lion-head spouts
  vol.cylinder(25, 25, 3, 27, 4.6, 3.4, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.cylinder(25, 25, 24, 28, 9.2, 9.8, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.cylinder(25, 25, 27, 28, 7.6, 7.6, 0x4db8d4, TIER_CERAMIC_STONE);
  vol.cylinder(25, 25, 28, 39, 2.8, 1.2, SANCTUM_ASHLAR_FN, TIER_CERAMIC_STONE);
  vol.ellipsoid(25, 39.5, 25, 2.2, 2.2, 2.2, GILDED_BRASS_FN, TIER_GILDED_BRASS);
  const spouts = [[4, 0], [-4, 0], [0, 4], [0, -4]];
  for (const [dx, dz] of spouts) {
    vol.box(25 + dx - 1, 20, 25 + dz - 1, 25 + dx + 1, 22, 25 + dz + 1, GILDED_BRASS_FN, TIER_GILDED_BRASS);
    vol.line(25 + dx * 1.4, 20, 25 + dz * 1.4, 25 + dx * 2.8, 10, 25 + dz * 2.8, 0.6, 0x9be4f5, TIER_CERAMIC_STONE);
  }
  return vol;
}

function sculptCrookedTimberFenceSection() {
  const vol = new MicroVoxelVolume(52, 26, 18);
  // 4 Uneven leaning rough-barked frontier fence posts
  const posts = [
    [6, 9, 8, 9, 22],
    [19, 8, 17, 10, 24],
    [33, 10, 35, 8, 21],
    [46, 9, 44, 10, 23],
  ];
  for (const [x0, z0, x1, z1, topY] of posts) {
    vol.line(x0, 0, z0, x1, topY, z1, 1.65, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  }
  // Two slightly crooked split-rail crossbars & hemp-rope lashing knots
  vol.line(4, 8, 9, 48, 10, 9, 1.15, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(4, 17, 9, 48, 15, 9, 1.15, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  for (const kx of [7, 18, 34, 45]) {
    vol.box(kx - 1, 7, 7, kx + 1, 10, 11, 0xb89f78, TIER_WOVEN_FABRIC);
    vol.box(kx - 1, 15, 7, kx + 1, 18, 11, 0xb89f78, TIER_WOVEN_FABRIC);
  }
  return vol;
}

function sculptMuddyWellBucketWinch() {
  const vol = new MicroVoxelVolume(38, 42, 38);
  // Low irregular fieldstone & mud-mortar well ring
  vol.cylinder(19, 19, 0, 11, 12.2, 11.4, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  for (let y = 2; y <= 12; y++) {
    for (let z = 9; z <= 29; z++) {
      for (let x = 9; x <= 29; x++) {
        if ((x - 19) * (x - 19) + (z - 19) * (z - 19) <= 8.2 * 8.2) {
          vol.data[y * vol.strideY + z * vol.strideZ + x] = 0;
        }
      }
    }
  }
  vol.cylinder(19, 19, 2, 7, 8.0, 8.0, 0x2c4a42, TIER_CERAMIC_STONE);
  // Crooked forked tree-limb uprights (open sky, no roof) & hand-crank wooden winch
  vol.line(8, 10, 19, 9, 34, 19, 1.5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(30, 10, 19, 29, 33, 19, 1.5, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(9, 31, 19, 29, 31, 19, 1.2, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(19, 19, 30, 32, 2.2, 2.2, 0xb89f78, TIER_WOVEN_FABRIC);
  // Iron crank handle & suspended rough oak water bucket
  vol.line(29, 31, 19, 33, 31, 19, 0.7, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(33, 31, 19, 33, 26, 22, 0.7, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.line(19, 30, 19, 19, 20, 19, 0.55, 0xb89f78, TIER_WOVEN_FABRIC);
  vol.cylinder(19, 19, 14, 20, 2.6, 3.0, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(19, 19, 17, 17, 3.1, 3.1, CAST_IRON_FN, TIER_FORGED_IRON);
  return vol;
}

function sculptDryingFirewoodLeanTo() {
  const vol = new MicroVoxelVolume(46, 38, 32);
  // 4 Rough log posts supporting single-pitch bark lean-to roof
  vol.cylinder(6, 7, 0, 23, 1.5, 1.4, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(32, 7, 0, 23, 1.5, 1.4, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(6, 25, 0, 31, 1.5, 1.4, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(32, 25, 0, 31, 1.5, 1.4, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  for (let iz = 5; iz <= 27; iz++) {
    const roofY = Math.round(22 + ((iz - 5) / 22.0) * 10);
    vol.box(4, roofY, iz, 34, roofY + 1, iz, CEDAR_SHINGLE_FN, TIER_OAK_TIMBER);
  }
  // Stacked rows of split drying firewood logs
  for (let row = 0; row < 4; row++) {
    const ly = 2 + row * 4;
    for (let lx = 8; lx <= 30; lx += 4) {
      vol.box(lx, ly, 9, lx + 2, ly + 2, 23, OAK_TIMBER_FN, TIER_OAK_TIMBER);
      vol.box(lx, ly, 23, lx + 2, ly + 2, 23, 0xd6c3a5, TIER_OAK_TIMBER);
    }
  }
  // Chopping block stump & embedded polished-steel woodaxe on right side
  vol.cylinder(40, 16, 0, 10, 3.8, 3.6, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.cylinder(40, 16, 10, 10, 3.4, 3.4, 0xd6c3a5, TIER_OAK_TIMBER);
  vol.box(39, 10, 14, 41, 14, 17, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.line(40, 13, 16, 43, 21, 22, 0.85, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  return vol;
}

function sculptRusticWattlePackDonkeyTether() {
  const vol = new MicroVoxelVolume(36, 28, 28);
  // Woven willow-wattle fodder basket brimming with golden hay
  vol.cylinder(13, 14, 0, 13, 6.2, 7.4, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.ellipsoid(13, 14, 14, 6.4, 3.2, 6.4, 0xd4a442, TIER_WOVEN_FABRIC);
  // Stout donkey hitching post & terracotta water bowl
  vol.cylinder(27, 10, 0, 22, 2.0, 1.8, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(25, 16, 8, 29, 18, 12, 0xb89f78, TIER_WOVEN_FABRIC);
  vol.cylinder(26, 20, 0, 5, 4.6, 5.2, TERRACOTTA_CLAY_FN, TIER_CERAMIC_STONE);
  vol.cylinder(26, 20, 4, 4, 4.0, 4.0, 0x3b8ea5, TIER_CERAMIC_STONE);
  return vol;
}

function sculptHostileFactionWarningBannerPike() {
  const vol = new MicroVoxelVolume(36, 66, 32);
  // Charred stone & bone border cairn
  vol.cylinder(18, 16, 0, 8, 8.2, 5.6, SOOT_COBBLE_SKIRT_FN, TIER_CERAMIC_STONE);
  // Tall central black-iron warning pike + two angled crossed side pikes
  vol.cylinder(18, 16, 6, 59, 1.3, 1.0, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(18, 16, 59, 64, 1.6, 0.4, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.line(9, 4, 14, 27, 46, 18, 0.95, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(27, 4, 14, 9, 46, 18, 0.95, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.box(26, 45, 17, 28, 49, 19, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  vol.box(8, 45, 17, 10, 49, 19, POLISHED_STEEL_FN, TIER_POLISHED_STEEL);
  // Tattered blood-crimson warning war-banner & horned beast skull trophy
  vol.box(11, 51, 16, 25, 52, 17, CAST_IRON_FN, TIER_FORGED_IRON);
  for (let bx = 12; bx <= 24; bx++) {
    const tearBottom = 24 + ((bx * 7) % 9);
    const col = ((bx >> 1) & 1) === 0 ? 0x881b1b : 0x5c1111;
    vol.box(bx, tearBottom, 17, bx, 50, 17, col, TIER_WOVEN_FABRIC);
  }
  vol.ellipsoid(18, 54, 19, 3.0, 2.8, 2.6, 0xe5dec9, TIER_CERAMIC_STONE);
  vol.line(16, 55, 19, 11, 59, 21, 0.85, 0xd6ccb8, TIER_CERAMIC_STONE);
  vol.line(20, 55, 19, 25, 59, 21, 0.85, 0xd6ccb8, TIER_CERAMIC_STONE);
  return vol;
}

function sculptCinderIronBrazierCresset() {
  const vol = new MicroVoxelVolume(30, 56, 30);
  // Forged black-iron spiked tripod plinth & riveted cresset column
  vol.cylinder(15, 15, 0, 7, 6.5, 4.2, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.cylinder(15, 15, 7, 38, 2.0, 1.7, CAST_IRON_FN, TIER_FORGED_IRON);
  // Slatted black-iron fire cage basket with spikes
  vol.cylinder(15, 15, 38, 41, 3.2, 6.4, CAST_IRON_FN, TIER_FORGED_IRON);
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    const rx = Math.round(15 + Math.cos(ang) * 6.2);
    const rz = Math.round(15 + Math.sin(ang) * 6.2);
    vol.line(rx, 40, rz, rx, 52, rz, 0.85, CAST_IRON_FN, TIER_FORGED_IRON);
  }
  vol.cylinder(15, 15, 47, 48, 6.5, 6.5, CAST_IRON_FN, TIER_FORGED_IRON);
  // Charred coals & glowing dark-crimson smoldering embers inside cage
  vol.ellipsoid(15, 43, 15, 5.0, 2.8, 5.0, 0x1c1917, TIER_CERAMIC_STONE);
  vol.ellipsoid(15, 45.5, 15, 4.4, 3.0, 4.4, 0xd93814, MAT_EMISSIVE);
  vol.ellipsoid(15, 48.0, 15, 2.6, 2.4, 2.6, 0xff621f, MAT_EMISSIVE);
  return vol;
}

function sculptNecroCrookedGravestoneCluster() {
  const vol = new MicroVoxelVolume(44, 36, 38);
  // Boggy moss mound base
  vol.ellipsoid(22, 2.5, 19, 17.5, 3.2, 14.5, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  // Central tall crooked Gothic pointed gravestone tilting left
  for (let dy = 0; dy < 28; dy++) {
    const sx = Math.round(21 - dy * 0.14);
    const halfW = dy < 21 ? 4 : Math.max(1, 4 - Math.floor((dy - 20) * 0.6));
    vol.box(sx - halfW, 2 + dy, 16, sx + halfW, 2 + dy, 19, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  }
  // Right crooked Celtic-cross gravestone tilting backward/right
  for (let dy = 0; dy < 21; dy++) {
    const sx = Math.round(33 + dy * 0.16);
    const sz = Math.round(20 - dy * 0.10);
    const hw = (dy >= 13 && dy <= 16) ? 5 : 2;
    vol.box(sx - hw, 2 + dy, sz - 1, sx + hw, 2 + dy, sz + 1, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  }
  // Left sunken broken slab & eerie cyan soul-lantern stone
  vol.box(7, 2, 18, 13, 13, 21, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(15, 3, 24, 19, 9, 28, MOSSY_STONE_FN, TIER_CERAMIC_STONE);
  vol.box(16, 5, 25, 18, 7, 27, 0x45e3cc, MAT_EMISSIVE);
  return vol;
}

function sculptOrcishSpikedBarricadeCheval() {
  const vol = new MicroVoxelVolume(52, 34, 34);
  // Heavy rough-barked horizontal spine log & end X-frames
  vol.box(5, 11, 15, 46, 15, 19, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(8, 0, 7, 8, 24, 27, 1.6, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(8, 0, 27, 8, 24, 7, 1.6, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(43, 0, 7, 43, 24, 27, 1.6, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.line(43, 0, 27, 43, 24, 7, 1.6, OAK_TIMBER_FN, TIER_OAK_TIMBER);
  // 6 Thick outward-angled sharpened hardwood war-stakes + iron chains
  for (let i = 0; i < 6; i++) {
    const sx = 12 + i * 6;
    const zDir = (i & 1) === 0 ? 1 : -1;
    vol.line(sx, 3, 17 - zDir * 10, sx, 27, 17 + zDir * 12, 1.45, OAK_TIMBER_FN, TIER_OAK_TIMBER);
    vol.line(sx, 25, 17 + zDir * 10, sx, 30, 17 + zDir * 14, 0.85, 0xd6c3a5, TIER_OAK_TIMBER);
    vol.box(sx - 1, 10, 14, sx + 1, 16, 20, CAST_IRON_FN, TIER_FORGED_IRON);
  }
  // Battered iron war-shield painted with Redfang crimson jagged emblem
  vol.ellipsoid(26, 15, 22, 5.5, 6.2, 1.6, CAST_IRON_FN, TIER_FORGED_IRON);
  vol.box(24, 12, 23, 28, 18, 23, 0x991b1b, TIER_WOVEN_FABRIC);
  return vol;
}

function sculptFrostboneTotemSkullCairn() {
  const vol = new MicroVoxelVolume(36, 50, 36);
  // Frost-rimed slate cairn mound
  vol.cylinder(18, 18, 0, 12, 11.5, 7.2, WEATHERED_STONE_FN, TIER_CERAMIC_STONE);
  vol.cylinder(18, 18, 11, 13, 7.4, 6.2, 0xdbeafe, TIER_CERAMIC_STONE);
  // Giant curved beast rib-bone fangs jutting from cairn
  vol.line(10, 6, 16, 6, 26, 12, 1.3, 0xe5dec9, TIER_CERAMIC_STONE);
  vol.line(26, 6, 16, 30, 26, 12, 1.3, 0xe5dec9, TIER_CERAMIC_STONE);
  vol.line(12, 6, 22, 8, 23, 27, 1.2, 0xe5dec9, TIER_CERAMIC_STONE);
  vol.line(24, 6, 22, 28, 23, 27, 1.2, 0xe5dec9, TIER_CERAMIC_STONE);
  // Central dark timber totem shaft, giant frost-skull & glowing glacial rune crystal
  vol.cylinder(18, 18, 10, 41, 2.2, 1.8, DARK_TIMBER_FN, TIER_OAK_TIMBER);
  vol.ellipsoid(18, 34, 21, 3.8, 3.6, 3.2, 0xe5dec9, TIER_CERAMIC_STONE);
  vol.ellipsoid(18, 44.5, 18, 2.6, 4.0, 2.6, 0x7dd3fc, MAT_EMISSIVE);
  return vol;
}

/* ============================================================================
 * 4. SET_PIECE_LIBRARY (24 Models Registered in GLOBAL_CONTENT_REGISTRY)
 *    All local PointLights calibrated to short-radius high-decay warm flame
 *    (distance: 7.5 ~ 10.5, decay: 2.0) so only nearby flagstones & timber
 *    catch warm candlelight while distant building shadows remain crisp & deep.
 * ========================================================================== */

const RAW_SET_PIECE_DEFINITIONS = [
  {
    id: 'prop_covered_caravan_wagon',
    name: '灰铁行商拱篷运铁马车',
    nameEn: 'Ironbound Covered Caravan Wagon',
    category: 'commerce',
    voxelSize: 0.048,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.85,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.16,
      distance: 8.4,
      decay: 2.0,
      localOffset: { x: 0.91, y: 1.5, z: 0.86 },
    },
    lore: '往返鸦冠边城与碎石水车峡谷的多辐木轮拱篷运铁马车，车厢满载冷铁锭、麻布粮袋、粗陶瓮与商货，车檐悬吊六角黄铜防风灯。',
    sculptFn: sculptCoveredCaravanWagon,
  },
  {
    id: 'prop_campfire_cooking_spit',
    name: '篝火铁三角吊锅与行军帐',
    nameEn: 'Campfire Tripod Spit and Tent',
    category: 'camp',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.45,
    hasLight: true,
    lightConfig: {
      colorHex: 0xff7426,
      intensity: 1.48,
      distance: 9.4,
      decay: 2.0,
      localOffset: { x: -0.36, y: 0.45, z: 0.09 },
    },
    lore: '旅人与斥候在荒野扎下的宿营篝火，黑铁吊锅炖煮热汤，旁设帆布斜顶行军帐、粗陶罐与劈柴堆。',
    sculptFn: sculptCampfireCookingSpit,
  },
  {
    id: 'prop_market_awning_stall',
    name: '红白赭纹斜撑集市货摊',
    nameEn: 'Striped Awning Market Stall',
    category: 'commerce',
    voxelSize: 0.046,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 1.35,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.08,
      distance: 7.8,
      decay: 2.0,
      localOffset: { x: 0.96, y: 1.24, z: 0.69 },
    },
    lore: '边塞集市经典的绯红、米白与赭黄条纹斜撑木摊，摆满发光药水瓶、黄铜天平、麻布粮袋、粗陶瓮、面包干酪与染布匹。',
    sculptFn: sculptMarketAwningStall,
  },
  {
    id: 'prop_alchemist_alembic_bench',
    name: '炼金铜盘管蒸馏台与发光药瓶',
    nameEn: 'Alchemist Copper Alembic Workbench',
    category: 'craft',
    voxelSize: 0.044,
    skirtTheme: 'forest_humus',
    blockingRadius: 1.15,
    hasLight: true,
    lightConfig: {
      colorHex: 0x38bdf8,
      intensity: 0.98,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.15, y: 1.18, z: 0.0 },
    },
    lore: '装有紫铜螺旋冷凝管、酒精幽蓝火炉、粗陶药罐与多色荧光试剂瓶的精雕胡桃木炼金长台。',
    sculptFn: sculptAlchemistAlembicBench,
  },
  {
    id: 'prop_blacksmith_bellows_rack',
    name: '冷铁重型鼓风赤炭砧炉与兵刃架',
    nameEn: 'Cold-Iron Forge Hearth, Anvil and Weapon Rack',
    category: 'craft',
    voxelSize: 0.045,
    skirtTheme: 'forge_cobble',
    blockingRadius: 1.35,
    hasLight: true,
    lightConfig: {
      colorHex: 0xff621f,
      intensity: 1.46,
      distance: 8.8,
      decay: 2.0,
      localOffset: { x: -0.55, y: 0.95, z: -0.35 },
    },
    lore: '矮人风箱直连赤红炉炭翻涌的石砌锻铁炉，橡木桩托起尖角精钢铁砧，旁立淬火桶与陈列阔剑、长戟、战斧与圆盾的武器架。',
    sculptFn: sculptBlacksmithBellowsRack,
  },
  {
    id: 'prop_roadside_waystone',
    name: '锻铁卷草弯钩六角玻璃风灯柱',
    nameEn: 'Wrought-Iron Gooseneck Hexagonal Storm-Lantern Post',
    category: 'wayfinding',
    voxelSize: 0.044,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 0.55,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffad42,
      intensity: 1.38,
      distance: 9.2,
      decay: 2.0,
      localOffset: { x: 0.35, y: 2.15, z: 0.0 },
    },
    lore: '镶黄铜罗盘徽章的八角铸铁底座与修长锻铁灯杆，顶端双卷草弧形挑臂悬吊镂空六角暖琥珀风灯与铜绿檐帽。',
    sculptFn: sculptRoadsideWaystone,
  },
  {
    id: 'prop_gothic_stained_rose',
    name: '残破彩绘玫瑰窗拱门',
    nameEn: 'Ruined Gothic Stained-Glass Rose Arch',
    category: 'ruin',
    voxelSize: 0.048,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 1.55,
    hasLight: true,
    lightConfig: {
      colorHex: 0xa855f7,
      intensity: 1.05,
      distance: 8.0,
      decay: 2.0,
      localOffset: { x: 0.0, y: 2.05, z: 0.0 },
    },
    lore: '覆满常春藤的哥特尖拱残垣，十二瓣铅条石棂间闪耀着金日中心与绯红、群青、紫晶彩绘玻璃余晖。',
    sculptFn: sculptGothicStainedRose,
  },
  {
    id: 'prop_hanging_iron_gibbet',
    name: '悬吊铁囚笼',
    nameEn: 'Hanging Iron Gibbet Cage',
    category: 'dungeon',
    voxelSize: 0.048,
    skirtTheme: 'forge_cobble',
    blockingRadius: 0.95,
    hasLight: false,
    lore: '关卡与黑狱外立起的绞架木桩，粗铁链悬吊着禁锢白骨与残魂的十棱黑铁囚笼。',
    sculptFn: sculptHangingIronGibbet,
  },
  {
    id: 'prop_minecart_loaded_ore',
    name: '满载秘银矿车与铁轨',
    nameEn: 'Mithral Ore Minecart on Rails',
    category: 'mining',
    voxelSize: 0.045,
    skirtTheme: 'forge_cobble',
    blockingRadius: 1.15,
    hasLight: true,
    lightConfig: {
      colorHex: 0x38bdf8,
      intensity: 0.96,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.35, z: 0.0 },
    },
    lore: '停驻在枕木钢轨上的铆接黑铁矿车，车斗堆满闪烁青银秘银晶簇的原石。',
    sculptFn: sculptMinecartLoadedOre,
  },
  {
    id: 'prop_druid_moonwell',
    name: '翠环发光月光石泉',
    nameEn: 'Emerald Circle Glowing Moonwell',
    category: 'sacred',
    voxelSize: 0.048,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 1.35,
    hasLight: true,
    lightConfig: {
      colorHex: 0x67e8f9,
      intensity: 1.32,
      distance: 9.6,
      decay: 2.0,
      localOffset: { x: 0.0, y: 0.95, z: 0.0 },
    },
    lore: '新月双柱环抱的林间白石圣泉，池水盈满清冽银青月华，能抚平旅人创伤。',
    sculptFn: sculptDruidMoonwell,
  },
  {
    id: 'prop_myconid_lantern_cluster',
    name: '三联荧光巨蕈灯簇',
    nameEn: 'Triple Bioluminescent Myconid Cluster',
    category: 'sacred',
    voxelSize: 0.045,
    skirtTheme: 'forest_humus',
    blockingRadius: 1.05,
    hasLight: true,
    lightConfig: {
      colorHex: 0x5eead4,
      intensity: 1.24,
      distance: 8.6,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.75, z: 0.0 },
    },
    lore: '高低错落的三株幽暗地域荧光巨蕈，青紫菌褶在洞窟与密林间洒下柔和冷光。',
    sculptFn: sculptMyconidLanternCluster,
  },
  {
    id: 'prop_harbor_cargo_crane',
    name: '河港木石旋臂吊机',
    nameEn: 'Harbor Stone-and-Timber Cargo Crane',
    category: 'harbor',
    voxelSize: 0.050,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 1.65,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.15,
      distance: 8.5,
      decay: 2.0,
      localOffset: { x: 0.1, y: 2.9, z: 1.25 },
    },
    lore: '灰港与河湾码头装卸重货的石基旋臂起重机，配重箱与辐轮绞盘吊起铁箍货箱。',
    sculptFn: sculptHarborCargoCrane,
  },
  {
    id: 'prop_wooden_rowboat',
    name: '河湾叠板橡木划艇',
    nameEn: 'Moored Clinker Wooden Rowboat',
    category: 'harbor',
    voxelSize: 0.045,
    isWatercraft: true,
    baseYOffsetVox: -BOAT_DRAFT_VOXELS,
    blockingRadius: 1.35,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 0.96,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.0, y: 0.68, z: 1.42 },
    },
    lore: '沥青吃水龙骨与深浅橡木叠板小划艇，舱内铺格栅底板、双横坐板、鱼篓渔网、铜尖双木桨与船头风灯。',
    sculptFn: sculptWoodenRowboat,
  },
  {
    id: 'prop_tavern_hearth_table',
    name: '酒馆露天橡木长桌与三枝烛台酒具',
    nameEn: 'Tavern Oak Banquet Table and Candelabra',
    category: 'tavern',
    voxelSize: 0.044,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 1.3,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.18,
      distance: 8.0,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.36, z: 0.0 },
    },
    lore: '铺有绯红金边桌旗的拼接橡木长桌与双长凳，陈列锡箍小酒桶、粗陶酒瓮、烤肉干酪拼盘、三只泛泡麦酒杯与滴蜡三枝铜烛台。',
    sculptFn: sculptTavernHearthTable,
  },
  {
    id: 'prop_bounty_notice_board',
    name: '双柱木檐羊皮蜡封悬赏告示牌',
    nameEn: 'Timber-Eaved Parchment Bounty Notice Board',
    category: 'wayfinding',
    voxelSize: 0.044,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 0.95,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.06,
      distance: 7.6,
      decay: 2.0,
      localOffset: { x: 0.75, y: 1.42, z: 0.26 },
    },
    lore: '雪松木瓦与赤铜脊顶遮护的双柱橡木告示栏，钢匕与红漆蜡封印章钉满羊皮悬赏令。',
    sculptFn: sculptBountyNoticeBoard,
  },
  {
    id: 'prop_arcane_lectern_tome',
    name: '星陨奥术讲坛与展开秘典',
    nameEn: 'Starfall Arcane Lectern and Open Grimoire',
    category: 'sacred',
    voxelSize: 0.042,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 0.75,
    hasLight: true,
    lightConfig: {
      colorHex: 0x38bdf8,
      intensity: 1.02,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.48, z: 0.0 },
    },
    lore: '镶嵌星盘黄铜环的精雕胡桃木讲坛，展开的绯皮秘典书页上方悬浮着奥术星芒。',
    sculptFn: sculptArcaneLecternTome,
  },
  {
    id: 'prop_ancient_sarcophagus',
    name: '骑士卧像浮雕石棺',
    nameEn: 'Effigy Knight Stone Sarcophagus',
    category: 'ruin',
    voxelSize: 0.046,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 1.45,
    hasLight: false,
    lore: '古冢与地宫中的哥特盲拱浮雕石棺，棺盖雕有头戴铜冠、双手按剑的圣骑士卧像，接缝微渗镇魂青芒。',
    sculptFn: sculptAncientSarcophagus,
  },
  {
    id: 'prop_goblin_totem_barricade',
    name: '地精鹿砦拒马与骨图腾',
    nameEn: 'Goblin Cheval-de-Frise and Bone Totem',
    category: 'military',
    voxelSize: 0.046,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.4,
    hasLight: false,
    lore: '削尖交叉原木绑扎破盾而成的地精拒马，中央竖立角兽白骨图腾与撕裂红旗。',
    sculptFn: sculptGoblinTotemBarricade,
  },
  {
    id: 'prop_inquisitor_banner_standard',
    name: '白银黎明双旗立柱',
    nameEn: 'Silver Dawn Twin-Banner Standard',
    category: 'military',
    voxelSize: 0.046,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 0.85,
    hasLight: true,
    lightConfig: {
      colorHex: 0xfef08a,
      intensity: 0.95,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.0, y: 3.05, z: 0.0 },
    },
    lore: '白银守望与审判庭矗立的镀银双旗立柱，顶端翼日圣徽熠熠生辉，绯红燕尾旗垂落金纹。',
    sculptFn: sculptInquisitorBannerStandard,
  },
  {
    id: 'prop_dwarven_beer_vat',
    name: '铁箍与赤铜箍错落橡木桶簇',
    nameEn: 'Iron-and-Copper-Hooped Oak Barrel Cluster',
    category: 'tavern',
    voxelSize: 0.046,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 1.35,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.04,
      distance: 7.6,
      decay: 2.0,
      localOffset: { x: -0.18, y: 1.48, z: 0.87 },
    },
    lore: '卧式赤铜箍陈酿大酒桶与三只错落叠放的铁箍橡木桶簇，配粗陶酒坛、黄铜酒龙头、接酒盆与防风灯。',
    sculptFn: sculptDwarvenBeerVat,
  },
  {
    id: 'prop_abandoned_siege_ballista',
    name: '重型扭力弩炮',
    nameEn: 'Heavy Torsion Siege Ballista',
    category: 'military',
    voxelSize: 0.048,
    skirtTheme: 'forge_cobble',
    blockingRadius: 1.6,
    hasLight: false,
    lore: '青铜扭力簧匣驱动的重型攻城床弩，滑槽内仍扣着一发缠有余烬火绒的破甲铁矢。',
    sculptFn: sculptAbandonedSiegeBallista,
  },
  {
    id: 'prop_well_with_winch',
    name: '雪松木瓦顶错缝鹅卵石水井',
    nameEn: 'Cedar-Roofed Cobblestone Wishing Well',
    category: 'wayfinding',
    voxelSize: 0.045,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 1.1,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb347,
      intensity: 1.06,
      distance: 7.8,
      decay: 2.0,
      localOffset: { x: 0.72, y: 1.75, z: 0.36 },
    },
    lore: '圆形错缝鹅卵石井圈蓄满清澈碧水，井畔置粗陶汲水罐，两侧橡木立柱架设横轴绞盘麻绳、悬吊小木桶与双坡雪松木瓦顶棚。',
    sculptFn: sculptWellWithWinch,
  },
  {
    id: 'prop_obsidian_ritual_brazier',
    name: '黑曜石猩红祭火盆',
    nameEn: 'Obsidian Crimson Ritual Brazier',
    category: 'ritual',
    voxelSize: 0.045,
    skirtTheme: 'obsidian_plinth',
    blockingRadius: 1.05,
    hasLight: true,
    lightConfig: {
      colorHex: 0xff471a,
      intensity: 1.56,
      distance: 10.2,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.75, z: 0.0 },
    },
    lore: '镌刻血色逆铭的黑曜石四爪祭火盆，盆中翻涌着永不熄灭的深渊猩红烈焰。',
    sculptFn: sculptObsidianRitualBrazier,
  },
  {
    id: 'prop_autumn_pumpkin_cart',
    name: '木棚顶劈柴堆与金秋南瓜推车',
    nameEn: 'Roofed Firewood and Harvest Pumpkin Cart',
    category: 'commerce',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.15,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffad42,
      intensity: 0.96,
      distance: 7.5,
      decay: 2.0,
      localOffset: { x: 0.0, y: 1.12, z: 0.72 },
    },
    lore: '搭有雪松斜坡木棚顶的十辐木轮推车，后舱码放整齐桦橡劈柴堆，车旁倚放麻布粮袋，前舱满载金秋南瓜与暖光南瓜灯。',
    sculptFn: sculptAutumnPumpkinCart,
  },
  // --- Wave-7 Four-Tier Roadside Travel, Horse/Donkey Waystation, Urban/Village & Hostile Border Props ---
  {
    id: 'prop_horse_hitching_post_trough',
    name: '路旁原木拴马桩与饮马石槽干草捆',
    nameEn: 'Roadside Timber Horse Hitching Post with Water Trough and Hay Bales',
    category: 'wayside_transport',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.25,
    hasLight: false,
    lore: '官道驿站与村镇酒馆门前专供骏马与灰耳驮驴停靠歇脚的原木横梁拴马桩，旁置盛满清泉的凿石饮马槽与金黄干草捆。',
    sculptFn: sculptHorseHitchingPostWithTrough,
  },
  {
    id: 'prop_multi_arm_road_signpost',
    name: '十字岔路多向木指路牌与防风铜灯',
    nameEn: 'Multi-Arm Wooden Crossroads Directional Signpost',
    category: 'wayfinding',
    voxelSize: 0.044,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 0.72,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffb84d,
      intensity: 1.05,
      distance: 7.8,
      decay: 2.0,
      localOffset: { x: 0.26, y: 1.92, z: 0.0 },
    },
    lore: '四级路网岔道口矗立的多向箭头橡木指路桩，石砌压脚稳固，横臂悬吊暖黄铜风灯为夜行旅人指引城镇方位。',
    sculptFn: sculptMultiArmWoodenRoadSignpost,
  },
  {
    id: 'prop_imperial_stone_milestone',
    name: '镌刻王冠纹官道花岗岩里程碑',
    nameEn: 'Imperial Crown-Carved Granite Highway Milestone',
    category: 'wayfinding',
    voxelSize: 0.044,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 0.65,
    hasLight: false,
    lore: '皇家官道每隔百丈设立的精琢花岗岩里程石碑，碑额镶嵌鎏金晨星王冠浮雕，石刻计里清晰庄重。',
    sculptFn: sculptImperialCarvedStoneMilestone,
  },
  {
    id: 'prop_broken_wheel_wayside_cart',
    name: '路边弃置断轮木手推车与货篓',
    nameEn: 'Abandoned Broken-Wheel Wayside Handcart and Cargo Basket',
    category: 'wayside_transport',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.25,
    hasLight: false,
    lore: '乡野车路路肩斜倾弃置的断轴双轮木推车，右侧破损铁箍木轮散落尘土，车斗内尚存柳条货篓与麻布粮袋。',
    sculptFn: sculptBrokenWagonWheelWaysideCart,
  },
  {
    id: 'prop_caravan_stone_mounting_block',
    name: '驿道三级青石上马踏步墩',
    nameEn: 'Three-Step Bluestone Rider Mounting Block',
    category: 'wayside_transport',
    voxelSize: 0.045,
    skirtTheme: 'courtyard_flagstone',
    blockingRadius: 0.80,
    hasLight: false,
    lore: '商队驿站与城门外供骑士翻身上马及灰耳驮驴装卸重篓的三级错缝青石踏步墩，侧嵌锻铁系环。',
    sculptFn: sculptCaravanStoneMountingBlock,
  },
  {
    id: 'prop_wayside_traveler_shrine',
    name: '乡道石龛行旅祈福小神祠',
    nameEn: 'Wayside Stone-Niche Traveler Prayer Shrine',
    category: 'wayfinding',
    voxelSize: 0.044,
    skirtTheme: 'forest_humus',
    blockingRadius: 0.72,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffc864,
      intensity: 0.86,
      distance: 6.8,
      decay: 2.0,
      localOffset: { x: 0.08, y: 0.84, z: 0.14 },
    },
    lore: '古道林缘覆满青苔的双坡木瓦石龛小祠，龛内供奉鎏金行旅护佑像与一豆微暖长明烛火。',
    sculptFn: sculptWaysideTravelerShrineNiche,
  },
  {
    id: 'prop_wrought_iron_ornate_streetlamp',
    name: '王城精铸卷草双头铁艺街灯',
    nameEn: 'Ornate Twin-Arm Wrought-Iron Metropolis Streetlamp',
    category: 'urban_developed',
    voxelSize: 0.044,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 0.75,
    hasLight: true,
    lightConfig: {
      colorHex: 0xffc662,
      intensity: 1.44,
      distance: 9.8,
      decay: 2.0,
      localOffset: { x: 0.0, y: 2.32, z: 0.0 },
    },
    lore: '高发展度王都与繁华商埠主干道列植的精铸凹槽双头铁艺街灯，鎏金卷草挑臂对称悬吊两盏六角暖光琉璃灯。',
    sculptFn: sculptWroughtIronOrnateStreetlamp,
  },
  {
    id: 'prop_dressed_stone_fountain_basin',
    name: '精琢白石八角狮首喷泉池',
    nameEn: 'Dressed-Limestone Octagonal Lion-Spout Fountain Basin',
    category: 'urban_developed',
    voxelSize: 0.046,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 1.48,
    hasLight: false,
    lore: '发达大城街心广场精切白灰岩砌筑的双层八角喷泉水池，四尊鎏金青铜狮首向碧蓝池面吐出清冽水线。',
    sculptFn: sculptDressedStoneFountainBasin,
  },
  {
    id: 'prop_crooked_timber_fence_section',
    name: '边村歪斜绑绳带皮木篱笆',
    nameEn: 'Crooked Rope-Lashed Frontier Timber Fence Section',
    category: 'rural_frontier',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.15,
    hasLight: false,
    lore: '欠发达边远村落就地取材围扎的歪斜带皮原木篱笆，粗麻绳捆绑着高低参差的双横木杆。',
    sculptFn: sculptCrookedTimberFenceSection,
  },
  {
    id: 'prop_muddy_well_bucket_winch',
    name: '边村简陋树杈木辘轳泥井',
    nameEn: 'Rustic Forked-Branch Muddy Village Well and Winch',
    category: 'rural_frontier',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.05,
    hasLight: false,
    lore: '荒僻农庄与林间猎户聚落的无棚矮石泥井，两根歪斜树杈架起手摇粗木辘轳与铁箍旧木水桶。',
    sculptFn: sculptMuddyWellBucketWinch,
  },
  {
    id: 'prop_drying_firewood_lean_to',
    name: '边村树皮单坡柴火披棚与劈柴墩',
    nameEn: 'Frontier Bark-Roofed Drying Firewood Lean-To and Chopping Stump',
    category: 'rural_frontier',
    voxelSize: 0.045,
    skirtTheme: 'forest_humus',
    blockingRadius: 1.22,
    hasLight: false,
    lore: '农舍墙外原木斜撑的单坡雪松树皮柴火披棚，棚下码满风干桦橡劈柴，旁立嵌着精钢劈柴斧的老树墩。',
    sculptFn: sculptDryingFirewoodLeanTo,
  },
  {
    id: 'prop_rustic_pack_donkey_tether',
    name: '边村荆编饲草篓与系驴木桩',
    nameEn: 'Rustic Wattle Fodder Basket and Pack-Donkey Tether Post',
    category: 'rural_frontier',
    voxelSize: 0.045,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 0.92,
    hasLight: false,
    lore: '乡道货栈外供灰耳驮驴进食歇脚的柳条编织干草饲篓、粗木系驴短桩与粗陶饮水浅盆。',
    sculptFn: sculptRusticWattlePackDonkeyTether,
  },
  {
    id: 'prop_hostile_warning_banner_pike',
    name: '敌对领地残旗兽骨警示长矛架',
    nameEn: 'Hostile Territory Tattered-Banner and Beast-Skull Warning Pike Rack',
    category: 'hostile_border',
    voxelSize: 0.045,
    skirtTheme: 'forge_cobble',
    blockingRadius: 0.95,
    hasLight: false,
    lore: '敌对势力领地边界焦石堆上交叉竖立的黑铁倒刺长矛架，挑挂撕裂暗赤血旗与长角兽颅骨，威慑越界旅人。',
    sculptFn: sculptHostileFactionWarningBannerPike,
  },
  {
    id: 'prop_cinder_iron_brazier_cresset',
    name: '烬冠黑铁尖刺余烬火盆柱',
    nameEn: 'Cinder Cult Spiked Dark-Iron Ember Brazier Cresset',
    category: 'hostile_border',
    voxelSize: 0.045,
    skirtTheme: 'obsidian_plinth',
    blockingRadius: 0.85,
    hasLight: true,
    lightConfig: {
      colorHex: 0xe64818,
      intensity: 1.38,
      distance: 9.2,
      decay: 2.0,
      localOffset: { x: 0.0, y: 2.08, z: 0.0 },
    },
    lore: '烬冠教团与火山焦土哨站矗立的铆接尖刺黑铁火笼立柱，铁栅内焦炭翻涌暗红不灭余烬。',
    sculptFn: sculptCinderIronBrazierCresset,
  },
  {
    id: 'prop_necro_crooked_gravestone_cluster',
    name: '沉钟黑沼歪斜苔痕古墓碑群',
    nameEn: 'Necrotic Bog Crooked Mossy Gravestone Cluster',
    category: 'hostile_border',
    voxelSize: 0.045,
    skirtTheme: 'forest_humus',
    blockingRadius: 1.12,
    hasLight: true,
    lightConfig: {
      colorHex: 0x45e3cc,
      intensity: 0.92,
      distance: 7.4,
      decay: 2.0,
      localOffset: { x: -0.22, y: 0.34, z: 0.32 },
    },
    lore: '亡灵天灾腐沼边缘沉陷歪斜的三座残缺哥特古墓碑与断十字石，苔藓碑脚闪烁一缕幽青镇魂鬼火。',
    sculptFn: sculptNecroCrookedGravestoneCluster,
  },
  {
    id: 'prop_orcish_spiked_barricade_cheval',
    name: '赤牙兽人削尖原木锁链拒马鹿砦',
    nameEn: 'Redfang Orcish Spiked-Timber and Iron-Chain Cheval Barricade',
    category: 'hostile_border',
    voxelSize: 0.046,
    skirtTheme: 'compacted_roadbed',
    blockingRadius: 1.38,
    hasLight: false,
    lore: '赤牙兽人掠夺军团封锁山口险道的粗大原木拒马，黑铁锁链捆扎六根削尖硬木巨刺并钉挂赤纹破铁盾。',
    sculptFn: sculptOrcishSpikedBarricadeCheval,
  },
  {
    id: 'prop_frostbone_totem_skull_cairn',
    name: '霜骸巨魔冰岩兽肋寒晶骨堆碑',
    nameEn: 'Frostbone Troll Rime-Stone Ribcage and Glacial Crystal Cairn',
    category: 'hostile_border',
    voxelSize: 0.045,
    skirtTheme: 'sanctum_ashlar',
    blockingRadius: 0.98,
    hasLight: true,
    lightConfig: {
      colorHex: 0x7dd3fc,
      intensity: 0.96,
      distance: 7.6,
      decay: 2.0,
      localOffset: { x: 0.0, y: 2.0, z: 0.0 },
    },
    lore: '霜骸巨魔极北雪山领地边界覆霜寒石与巨兽肋骨围筑的图腾界碑，顶端镶嵌散发凛冽幽蓝寒芒的冰魂晶核。',
    sculptFn: sculptFrostboneTotemSkullCairn,
  },
];

export const SET_PIECE_BY_ID = Object.create(null);

export const SET_PIECE_LIBRARY = RAW_SET_PIECE_DEFINITIONS.map((def) => {
  const tpl = getOrBuildSetPieceTemplate(def);
  const record = {
    ...def,
    footprint: { ...tpl.dimensions },
    materialTiers: tpl.tierSlices.map((s) => s.tierKey),
    buildMeshGroup: (materials = null) =>
      SetPieceInstancer3D.spawnSetPiece(def.id, { x: 0, y: 0, z: 0 }, 0, materials),
    spawn: (worldPos, yaw = 0, materials = null) =>
      SetPieceInstancer3D.spawnSetPiece(def.id, worldPos, yaw, materials),
  };
  SET_PIECE_BY_ID[record.id] = record;
  GLOBAL_CONTENT_REGISTRY.registerSetPiece(record);
  return record;
});

// Convenient semantic aliases mapped onto canonical 0.045m records without altering SET_PIECE_LIBRARY.length (24)
const SET_PIECE_ALIASES = {
  prop_wishing_well: 'prop_well_with_winch',
  prop_blacksmith_anvil: 'prop_blacksmith_bellows_rack',
  prop_tavern_table: 'prop_tavern_hearth_table',
  prop_wrought_iron_lantern: 'prop_roadside_waystone',
  prop_street_lantern: 'prop_roadside_waystone',
  prop_barrel_cluster: 'prop_dwarven_beer_vat',
  prop_firewood_rack: 'prop_autumn_pumpkin_cart',
};

for (const entry of SET_PIECE_LIBRARY) {
  Object.defineProperty(SET_PIECE_LIBRARY, entry.id, {
    value: entry,
    enumerable: false,
    configurable: false,
    writable: false,
  });
}
for (const [aliasId, targetId] of Object.entries(SET_PIECE_ALIASES)) {
  const target = SET_PIECE_BY_ID[targetId];
  if (target) {
    Object.defineProperty(SET_PIECE_BY_ID, aliasId, {
      value: target,
      enumerable: false,
      configurable: false,
      writable: false,
    });
    Object.defineProperty(SET_PIECE_LIBRARY, aliasId, {
      value: target,
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
}
Object.defineProperty(SET_PIECE_LIBRARY, 'get', {
  value: (id) => SET_PIECE_BY_ID[id] || null,
  enumerable: false,
  configurable: false,
  writable: false,
});

/* ============================================================================
 * 5. Curated World Placements (99 Placements Across Gorge, Roads & 18 Anchors)
 *    Strict Homestead Exclusion: ZERO props inside Sunny Riverbend Homestead
 *    x in [-34.5, -13.0], z in [5.5, 23.5] (including footprint & blockingRadius).
 *    sp_mill_03 preserved verbatim at (-18.2, 5.2, 31.5).
 *    All 3 prop_wooden_rowboat placements aligned to exact local water surface Y.
 * ========================================================================== */

function makePlacement(id, typeId, regionId, x, y, z, yaw, label) {
  return {
    id,
    typeId,
    propId: typeId,
    regionId,
    worldPos: { x, y, z },
    x,
    y,
    z,
    yaw,
    label,
  };
}

const CURATED_WORLD_PLACEMENTS = [
  // --- A. Anchor 01: anchor_mill_gorge (碎石水车峡谷驿, origin 0, 6.0, 0) [15 precision-staged props] ---
  makePlacement('sp_mill_01', 'prop_blacksmith_bellows_rack', 'anchor_mill_gorge', -15.6, 6.0, -0.35, 0.08, '杜尔甘冷铁锻坊门前重型鼓风铁砧炉与兵刃架'),
  makePlacement('sp_mill_02', 'prop_dwarven_beer_vat', 'anchor_mill_gorge', -11.5, 6.0, -0.55, 0.52, '西岸铁匠铺檐角铁箍橡木桶簇'),
  makePlacement('sp_mill_03', 'prop_covered_caravan_wagon', 'anchor_mill_gorge', -18.2, 5.2, 31.5, 0.32, '峡谷西南商道多辐轮拱篷运铁马车'),

  // East Bank - Tudor Tavern Open Courtyard Perimeter
  makePlacement('sp_mill_04', 'prop_tavern_hearth_table', 'anchor_mill_gorge', 14.8, 6.5, 1.15, 1.57, '都铎酒馆廊下露天橡木长桌与三枝烛台'),
  makePlacement('sp_mill_05', 'prop_tavern_hearth_table', 'anchor_mill_gorge', 19.2, 6.5, 7.6, 0.04, '都铎酒馆南庭院露天橡木酒桌'),
  makePlacement('sp_mill_06', 'prop_well_with_winch', 'anchor_mill_gorge', 12.6, 6.5, -6.8, 0.35, '酒馆北庭院雪松木瓦顶鹅卵石水井'),
  makePlacement('sp_mill_07', 'prop_bounty_notice_board', 'anchor_mill_gorge', 13.8, 6.5, -3.9, -0.42, '酒馆门廊旁双柱木檐羊皮悬赏告示牌'),
  makePlacement('sp_mill_08', 'prop_dwarven_beer_vat', 'anchor_mill_gorge', 16.9, 6.5, 6.45, 0.25, '酒馆南檐角铁箍橡木酒桶簇'),
  makePlacement('sp_mill_09', 'prop_autumn_pumpkin_cart', 'anchor_mill_gorge', 22.8, 6.5, 7.8, -0.45, '酒馆东南庭院边缘木棚顶劈柴堆与秋收车'),

  // Stone Arch Bridgeheads & Tavern Steps - Slender Wrought-Iron Hexagonal Storm-Lantern Posts
  makePlacement('sp_mill_10', 'prop_roadside_waystone', 'anchor_mill_gorge', -12.05, 6.0, 1.65, 0.32, '石拱桥西桥头北侧锻铁弯钩六角风灯'),
  makePlacement('sp_mill_11', 'prop_roadside_waystone', 'anchor_mill_gorge', -12.05, 6.0, 7.35, -0.32, '石拱桥西桥头南侧锻铁弯钩六角风灯'),
  makePlacement('sp_mill_12', 'prop_roadside_waystone', 'anchor_mill_gorge', 13.35, 6.5, 1.65, 2.82, '酒馆石阶北侧锻铁弯钩六角风灯'),
  makePlacement('sp_mill_13', 'prop_roadside_waystone', 'anchor_mill_gorge', 13.35, 6.5, 7.35, -2.82, '酒馆石阶南侧锻铁弯钩六角风灯'),

  // Calm Emerald Downstream Riverbend (WATER_LEVEL_Y = 2.0) & Northwest Cliff Overlook
  makePlacement('sp_mill_14', 'prop_wooden_rowboat', 'anchor_mill_gorge', -2.4, 2.0, 11.5, 0.16, '石拱桥下游碧绿河湾停泊叠板木划艇'),
  makePlacement('sp_mill_15', 'prop_campfire_cooking_spit', 'anchor_mill_gorge', -19.5, 9.5, -21.5, 0.9, '断垣瞭望台地精斥候篝火'),

  // --- B. Six Inter-Regional Road Splines [18 props] ---
  makePlacement('sp_road_south_01', 'prop_roadside_waystone', 'road_south_caravan_trail', -22.5, 5.5, 42.0, 0.25, '南商道近峡锻铁风灯路标'),
  makePlacement('sp_road_south_02', 'prop_covered_caravan_wagon', 'road_south_caravan_trail', -35.5, 6.7, 108.0, 0.22, '南商道休整行商马车'),
  makePlacement('sp_road_south_03', 'prop_campfire_cooking_spit', 'road_south_caravan_trail', -31.0, 6.15, 112.5, -0.9, '南商道护卫露营篝火'),

  makePlacement('sp_road_crown_01', 'prop_roadside_waystone', 'road_mill_to_crowncrag', 63.5, 5.15, -17.5, -0.55, '鸦冠官道中段锻铁风灯路标'),
  makePlacement('sp_road_crown_02', 'prop_covered_caravan_wagon', 'road_mill_to_crowncrag', 115.0, 6.8, -46.5, -0.52, '鸦冠官道补给篷车'),
  makePlacement('sp_road_crown_03', 'prop_autumn_pumpkin_cart', 'road_mill_to_crowncrag', 142.0, 6.75, -54.0, -0.35, '城郊农夫木棚劈柴南瓜推车'),

  makePlacement('sp_road_goblin_01', 'prop_roadside_waystone', 'road_mill_to_goblin_pass', -57.5, 5.3, -25.5, 0.78, '西峡险道锻铁风灯路标'),
  makePlacement('sp_road_goblin_02', 'prop_goblin_totem_barricade', 'road_mill_to_goblin_pass', -87.5, 6.0, -57.0, 0.72, '断桥前哨拦路拒马'),
  makePlacement('sp_road_goblin_03', 'prop_hanging_iron_gibbet', 'road_mill_to_goblin_pass', -96.0, 6.2, -66.5, 0.5, '地精隘口悬吊铁囚笼'),

  makePlacement('sp_road_abbey_01', 'prop_roadside_waystone', 'road_mill_to_sunken_abbey', -63.0, 4.8, 53.5, -0.75, '沉钟古道锻铁风灯路标'),
  makePlacement('sp_road_abbey_02', 'prop_gothic_stained_rose', 'road_mill_to_sunken_abbey', -107.5, 6.55, 91.5, 0.68, '修道院外围残破玫瑰拱门'),
  makePlacement('sp_road_abbey_03', 'prop_ancient_sarcophagus', 'road_mill_to_sunken_abbey', -126.0, 5.5, 108.0, 0.65, '古道旁荒芜封臣石棺'),

  makePlacement('sp_road_keep_01', 'prop_inquisitor_banner_standard', 'road_crowncrag_to_silverwatch', 175.5, 6.2, 24.0, 0.05, '白银军道巡逻双旗柱'),
  makePlacement('sp_road_keep_02', 'prop_roadside_waystone', 'road_crowncrag_to_silverwatch', 164.5, 8.2, 88.0, -0.2, '军塞北道锻铁风灯路标'),
  makePlacement('sp_road_keep_03', 'prop_abandoned_siege_ballista', 'road_crowncrag_to_silverwatch', 152.0, 8.4, 112.0, -2.8, '军道高坡警戒重弩炮'),

  makePlacement('sp_road_cinder_01', 'prop_hanging_iron_gibbet', 'road_forgotten_cinder_pilgrimage', -84.5, 5.75, -172.0, 0.4, '余烬朝圣古道铁囚笼'),
  makePlacement('sp_road_cinder_02', 'prop_abandoned_siege_ballista', 'road_forgotten_cinder_pilgrimage', -54.0, 6.45, -236.0, 3.0, '古战场遗弃攻城弩炮'),
  makePlacement('sp_road_cinder_03', 'prop_obsidian_ritual_brazier', 'road_forgotten_cinder_pilgrimage', -24.0, 11.0, -282.0, 0.0, '深渊圣堂前导祭火盆'),

  // --- C. Anchor 02: anchor_high_town (鸦冠设防边城, 163, 7.0, -95) [5 props] ---
  makePlacement('sp_town_01', 'prop_market_awning_stall', 'anchor_high_town', 155.5, 7.0, -88.5, 0.0, '鸦冠集市药水面包条纹货摊'),
  makePlacement('sp_town_02', 'prop_market_awning_stall', 'anchor_high_town', 162.5, 7.0, -88.5, 0.12, '鸦冠集市织锦干酪杂货摊'),
  makePlacement('sp_town_03', 'prop_bounty_notice_board', 'anchor_high_town', 159.0, 7.0, -91.0, 0.0, '边城市集中心羊皮蜡封悬赏牌'),
  makePlacement('sp_town_04', 'prop_alchemist_alembic_bench', 'anchor_high_town', 146.5, 7.0, -102.5, 1.57, '鸦羽药剂铺蒸馏实验台'),
  makePlacement('sp_town_05', 'prop_well_with_winch', 'anchor_high_town', 166.0, 7.0, -94.0, -0.6, '晨曦礼拜堂前广场石井'),

  // --- D. Anchor 03: anchor_sunken_abbey (沉钟修道院遗迹, -155, 3.5, 131) [4 props] ---
  makePlacement('sp_abbey_01', 'prop_gothic_stained_rose', 'anchor_sunken_abbey', -158.0, 5.0, 118.5, 0.0, '沉钟中殿彩绘玫瑰残拱'),
  makePlacement('sp_abbey_02', 'prop_ancient_sarcophagus', 'anchor_sunken_abbey', -161.5, 5.0, 118.0, 1.57, '沉钟地宫西侧圣骑士石棺'),
  makePlacement('sp_abbey_03', 'prop_campfire_cooking_spit', 'anchor_sunken_abbey', -136.5, 5.5, 144.5, -0.7, '塞巴斯蒂安学者考察营火'),
  makePlacement('sp_abbey_04', 'prop_arcane_lectern_tome', 'anchor_sunken_abbey', -137.0, 5.5, 142.0, -2.1, '考察营地古语译解讲坛'),

  // --- E. Anchor 04: anchor_goblin_watch (断桥地精哨卡, -119, 6.0, -89) [4 props] ---
  makePlacement('sp_goblin_01', 'prop_goblin_totem_barricade', 'anchor_goblin_watch', -113.5, 6.0, -91.5, 0.65, '哨卡东侧骨图腾拒马'),
  makePlacement('sp_goblin_02', 'prop_goblin_totem_barricade', 'anchor_goblin_watch', -123.5, 6.0, -91.5, -0.55, '哨卡西侧鹿砦防线'),
  makePlacement('sp_goblin_03', 'prop_campfire_cooking_spit', 'anchor_goblin_watch', -118.5, 6.0, -94.0, 0.2, '断桥地精劫掠营火'),
  makePlacement('sp_goblin_04', 'prop_covered_caravan_wagon', 'anchor_goblin_watch', -126.0, 9.5, -95.5, 1.15, '被劫掠的灰铁商队马车'),

  // --- F. Anchor 05: anchor_faction_keep (白银守望军塞, 145, 8.5, 147) [4 props] ---
  makePlacement('sp_keep_01', 'prop_inquisitor_banner_standard', 'anchor_faction_keep', 140.5, 8.5, 134.5, 0.0, '白银主堡门前左翼双旗柱'),
  makePlacement('sp_keep_02', 'prop_inquisitor_banner_standard', 'anchor_faction_keep', 149.5, 8.5, 134.5, 0.0, '白银主堡门前右翼双旗柱'),
  makePlacement('sp_keep_03', 'prop_abandoned_siege_ballista', 'anchor_faction_keep', 162.5, 8.0, 164.5, 2.35, '军塞望楼高台城防弩炮'),
  makePlacement('sp_keep_04', 'prop_blacksmith_bellows_rack', 'anchor_faction_keep', 134.5, 8.5, 149.0, 1.57, '军塞军械库重型铁砧炉与兵刃架'),

  // --- G. Anchor 06: anchor_abyss_cathedral (裂冠深渊圣堂, -19, 11.5, -319) [5 props] ---
  makePlacement('sp_abyss_01', 'prop_obsidian_ritual_brazier', 'anchor_abyss_cathedral', -24.0, 11.5, -313.0, 0.0, '深渊圣殿西列猩红祭火盆'),
  makePlacement('sp_abyss_02', 'prop_obsidian_ritual_brazier', 'anchor_abyss_cathedral', -14.0, 11.5, -313.0, 0.0, '深渊圣殿东列猩红祭火盆'),
  makePlacement('sp_abyss_03', 'prop_obsidian_ritual_brazier', 'anchor_abyss_cathedral', -19.0, 11.5, -336.0, 0.0, '裂冠主祭坛黑曜圣火盆'),
  makePlacement('sp_abyss_04', 'prop_gothic_stained_rose', 'anchor_abyss_cathedral', -19.0, 12.0, -339.5, 0.0, '深渊祭坛背幕裂冠玫瑰拱窗'),
  makePlacement('sp_abyss_05', 'prop_arcane_lectern_tome', 'anchor_abyss_cathedral', -22.5, 11.5, -332.0, 0.45, '逆铭王冠仪轨黑曜讲坛'),

  // --- H. Settlement 07: settlement_greyhaven_port (灰港河湾渡镇, -245, 3.5, 45) [4 props] ---
  makePlacement('sp_grey_01', 'prop_harbor_cargo_crane', 'settlement_greyhaven_port', -237.8, 3.5, 48.2, 0.3, '灰港东栈桥旋臂起重机'),
  makePlacement('sp_grey_02', 'prop_wooden_rowboat', 'settlement_greyhaven_port', -273.0, 2.0, 27.0, -0.4, '灰港河湾渡口系泊接驳木划艇'),
  makePlacement('sp_grey_03', 'prop_market_awning_stall', 'settlement_greyhaven_port', -251.5, 3.5, 44.8, 0.15, '灰港鱼市条纹货摊'),
  makePlacement('sp_grey_04', 'prop_tavern_hearth_table', 'settlement_greyhaven_port', -244.5, 3.5, 44.8, 1.57, '海雾水手酒馆户外长桌'),

  // --- I. Settlement 08: settlement_copperanvil_hold (铜砧矮人矿业山城, -220, 9.0, -195) [4 props] ---
  makePlacement('sp_copper_01', 'prop_minecart_loaded_ore', 'settlement_copperanvil_hold', -213.5, 9.0, -189.5, 0.25, '铜砧东坑道满载秘银矿车'),
  makePlacement('sp_copper_02', 'prop_minecart_loaded_ore', 'settlement_copperanvil_hold', -221.0, 9.0, -189.5, -0.15, '铜砧西选矿场重型矿车'),
  makePlacement('sp_copper_03', 'prop_blacksmith_bellows_rack', 'settlement_copperanvil_hold', -215.5, 9.0, -195.0, -0.8, '索瑞克大熔炉重型鼓风铁砧炉与武器架'),
  makePlacement('sp_copper_04', 'prop_dwarven_beer_vat', 'settlement_copperanvil_hold', -225.0, 9.0, -195.0, 0.7, '铜砧山城庆功铁箍橡木酒桶簇'),

  // --- J. Settlement 09: settlement_goldensheaf_hamlet (风车麦浪农庄聚落, 95, 6.0, 185) [4 props] ---
  makePlacement('sp_sheaf_01', 'prop_autumn_pumpkin_cart', 'settlement_goldensheaf_hamlet', 88.5, 6.75, 191.5, 0.5, '麦浪农庄木棚劈柴与南瓜推车'),
  makePlacement('sp_sheaf_02', 'prop_autumn_pumpkin_cart', 'settlement_goldensheaf_hamlet', 102.0, 6.0, 189.0, -0.65, '风车谷仓金秋瓜果劈柴车'),
  makePlacement('sp_sheaf_03', 'prop_well_with_winch', 'settlement_goldensheaf_hamlet', 95.0, 6.0, 186.5, 0.0, '麦浪村口雪松木顶绞盘水井'),
  makePlacement('sp_sheaf_04', 'prop_market_awning_stall', 'settlement_goldensheaf_hamlet', 101.5, 6.0, 179.5, -0.4, '农庄新麦烘焙货摊'),

  // --- K. Settlement 10: settlement_starfall_observatory (星陨观星高塔, 265, 11.5, -210) [4 props] ---
  makePlacement('sp_star_01', 'prop_arcane_lectern_tome', 'settlement_starfall_observatory', 261.5, 11.5, -203.5, 0.35, '观星台天体星图奥术讲坛'),
  makePlacement('sp_star_02', 'prop_arcane_lectern_tome', 'settlement_starfall_observatory', 268.5, 11.5, -215.5, -2.4, '北露台星轨推演秘典台'),
  makePlacement('sp_star_03', 'prop_alchemist_alembic_bench', 'settlement_starfall_observatory', 260.0, 11.5, -211.0, 1.57, '星陨以太萃取蒸馏台'),
  makePlacement('sp_star_04', 'prop_roadside_waystone', 'settlement_starfall_observatory', 253.0, 9.55, -198.0, 0.6, '观星山径锻铁六角风灯柱'),

  // --- L. Settlement 11: settlement_emerald_grove (翠环德鲁伊林间圣所, 235, 6.5, 35) [4 props] ---
  makePlacement('sp_grove_01', 'prop_druid_moonwell', 'settlement_emerald_grove', 235.0, 6.5, 35.0, 0.0, '翠环核心银辉月光圣泉'),
  makePlacement('sp_grove_02', 'prop_druid_moonwell', 'settlement_emerald_grove', 243.0, 6.5, 27.5, 0.9, '东林小环净水石泉'),
  makePlacement('sp_grove_03', 'prop_myconid_lantern_cluster', 'settlement_emerald_grove', 226.8, 6.5, 41.5, 0.4, '古橡树根共生荧光蕈簇'),
  makePlacement('sp_grove_04', 'prop_roadside_waystone', 'settlement_emerald_grove', 226.0, 6.5, 28.0, 1.35, '林间圣所锻铁风灯柱'),

  // --- M. Settlement 12: settlement_myconid_grotto (幽暗天坑蕈人聚落, -75, 3.0, 235) [4 props] ---
  makePlacement('sp_grotto_01', 'prop_myconid_lantern_cluster', 'settlement_myconid_grotto', -69.0, 3.0, 237.5, 0.2, '天坑东壁三联荧光巨蕈'),
  makePlacement('sp_grotto_02', 'prop_myconid_lantern_cluster', 'settlement_myconid_grotto', -79.5, 3.0, 239.5, 1.9, '共鸣长老座前荧光巨蕈簇'),
  makePlacement('sp_grotto_03', 'prop_myconid_lantern_cluster', 'settlement_myconid_grotto', -73.5, 3.0, 241.0, -1.1, '孢子苗圃照明巨蕈簇'),
  makePlacement('sp_grotto_04', 'prop_alchemist_alembic_bench', 'settlement_myconid_grotto', -80.5, 3.0, 229.0, 0.8, '幽暗草药师孢子萃取台'),

  // --- N. Dungeon 13: dungeon_ironthorn_tollgate (铁荆棘税关吊桥堡, 75, 7.0, -135) [4 props] ---
  makePlacement('sp_toll_01', 'prop_covered_caravan_wagon', 'dungeon_ironthorn_tollgate', 75.0, 7.0, -122.5, 0.1, '税关闸前滞留行商马车'),
  makePlacement('sp_toll_02', 'prop_bounty_notice_board', 'dungeon_ironthorn_tollgate', 81.5, 6.23, -124.5, -0.35, '铁荆棘重税与通缉告示牌'),
  makePlacement('sp_toll_03', 'prop_hanging_iron_gibbet', 'dungeon_ironthorn_tollgate', 67.5, 7.0, -136.5, 0.4, '税关威慑悬吊铁囚笼'),
  makePlacement('sp_toll_04', 'prop_abandoned_siege_ballista', 'dungeon_ironthorn_tollgate', 82.5, 10.5, -137.0, 0.0, '吊桥堡垛口封锁重弩炮'),

  // --- O. Dungeon 14: dungeon_blackwake_cove (黑帆走私者水洞, -295, 3.0, 165) [4 props] ---
  makePlacement('sp_cove_01', 'prop_wooden_rowboat', 'dungeon_blackwake_cove', -292.5, 2.25, 173.5, 0.55, '黑帆暗湾走私接驳木划艇'),
  makePlacement('sp_cove_02', 'prop_harbor_cargo_crane', 'dungeon_blackwake_cove', -303.5, 3.0, 171.0, 0.9, '水洞西石埠私货起吊机'),
  makePlacement('sp_cove_03', 'prop_dwarven_beer_vat', 'dungeon_blackwake_cove', -303.5, 3.0, 163.5, 1.2, '走私烈性铁箍橡木酒桶簇'),
  makePlacement('sp_cove_04', 'prop_tavern_hearth_table', 'dungeon_blackwake_cove', -285.5, 3.0, 166.5, -0.3, '东礁滩海盗分赃赌酒橡木长桌'),

  // --- P. Dungeon 15: dungeon_shattered_barrow (古战场断剑冢, 35, 5.5, -205) [3 props] ---
  makePlacement('sp_barrow_01', 'prop_ancient_sarcophagus', 'dungeon_shattered_barrow', 31.0, 3.5, -208.5, 0.4, '断剑冢西墓室封臣石棺'),
  makePlacement('sp_barrow_02', 'prop_ancient_sarcophagus', 'dungeon_shattered_barrow', 39.5, 3.5, -202.0, -1.1, '断剑冢东墓室骑士石棺'),
  makePlacement('sp_barrow_03', 'prop_abandoned_siege_ballista', 'dungeon_shattered_barrow', 24.5, 5.5, -194.5, 0.75, '古战场残骸重型弩炮'),

  // --- Q. Dungeon 16: dungeon_duergar_foundry (灰矮人地下熔炉哨站, -165, 7.5, -255) [3 props] ---
  makePlacement('sp_duergar_01', 'prop_minecart_loaded_ore', 'dungeon_duergar_foundry', -158.5, 7.5, -244.5, 0.3, '灰矮人黑铁矿石运输车'),
  makePlacement('sp_duergar_02', 'prop_blacksmith_bellows_rack', 'dungeon_duergar_foundry', -174.5, 7.5, -264.5, 1.57, '地下熔炉重型鼓风铁砧锻造台'),
  makePlacement('sp_duergar_03', 'prop_obsidian_ritual_brazier', 'dungeon_duergar_foundry', -164.5, 7.5, -266.0, 0.0, '深渊炉火黑曜祭盆'),

  // --- R. Dungeon 17: dungeon_frostridge_crag (霜脊巨魔冰窟, 185, 10.5, -285) [3 props] ---
  makePlacement('sp_frost_01', 'prop_goblin_totem_barricade', 'dungeon_frostridge_crag', 178.5, 8.5, -275.5, 0.45, '冰窟下坡骸骨警示拒马'),
  makePlacement('sp_frost_02', 'prop_covered_caravan_wagon', 'dungeon_frostridge_crag', 192.0, 8.5, -275.5, -0.95, '冰封遇难探险队篷车'),
  makePlacement('sp_frost_03', 'prop_campfire_cooking_spit', 'dungeon_frostridge_crag', 184.5, 10.5, -288.0, 0.1, '冰窟中台猎魔人余烬营火'),

  // --- S. Dungeon 18: dungeon_inquisitor_gaol (废弃审判庭黑狱, 255, 8.5, 195) [3 props] ---
  makePlacement('sp_gaol_01', 'prop_hanging_iron_gibbet', 'dungeon_inquisitor_gaol', 247.5, 8.5, 186.5, 0.25, '审判黑狱门前左悬铁囚笼'),
  makePlacement('sp_gaol_02', 'prop_hanging_iron_gibbet', 'dungeon_inquisitor_gaol', 262.0, 8.5, 187.0, -0.35, '审判黑狱门前右悬铁囚笼'),
  makePlacement('sp_gaol_03', 'prop_inquisitor_banner_standard', 'dungeon_inquisitor_gaol', 255.0, 8.5, 207.5, 3.14, '废弃黑狱南引桥残存黎明双旗柱'),

  // --- T. Wave-7 Four-Tier Roadside Travel, Horse/Donkey Hitching, Tiered Streetscape & Hostile Border Props ---
  makePlacement('sp_w7_way_01', 'prop_horse_hitching_post_trough', 'anchor_mill_gorge', 24.5, 6.5, -2.5, 1.57, '橡木桶酒馆东侧骏马与驮驴拴马饮水石槽'),
  makePlacement('sp_w7_way_02', 'prop_multi_arm_road_signpost', 'road_mill_to_crowncrag', 29.5, 6.2, -10.5, -0.35, '峡谷东出城官道岔口多向指路木牌'),
  makePlacement('sp_w7_way_03', 'prop_imperial_stone_milestone', 'road_mill_to_crowncrag', 88.0, 5.9, -29.5, -0.52, '鸦冠皇家官道百丈王冠花岗岩里程碑'),
  makePlacement('sp_w7_way_04', 'prop_broken_wheel_wayside_cart', 'road_south_caravan_trail', -28.5, 5.8, 68.0, 0.42, '南商道乡野路肩弃置断轮手推车'),
  makePlacement('sp_w7_way_05', 'prop_caravan_stone_mounting_block', 'anchor_high_town', 151.5, 7.0, -79.5, 0.0, '鸦冠城南驿门三级青石上马踏步墩'),
  makePlacement('sp_w7_way_06', 'prop_wayside_traveler_shrine', 'road_mill_to_sunken_abbey', -44.0, 5.2, 36.5, -0.68, '沉钟林道石龛行旅祈福小祠'),
  makePlacement('sp_w7_urb_01', 'prop_wrought_iron_ornate_streetlamp', 'anchor_high_town', 158.8, 7.0, -83.5, 0.0, '鸦冠设防边城主街精铸双头铁艺街灯'),
  makePlacement('sp_w7_urb_02', 'prop_dressed_stone_fountain_basin', 'anchor_high_town', 168.5, 7.0, -87.5, 0.0, '鸦冠东广场八角白石青铜狮首喷泉'),
  makePlacement('sp_w7_rur_01', 'prop_crooked_timber_fence_section', 'settlement_goldensheaf_hamlet', 86.5, 6.0, 184.0, 0.22, '麦浪边村村口歪斜绑绳木篱笆'),
  makePlacement('sp_w7_rur_02', 'prop_muddy_well_bucket_winch', 'settlement_goldensheaf_hamlet', 91.0, 6.0, 177.5, -0.35, '麦浪农庄外坪树杈木辘轳泥井'),
  makePlacement('sp_w7_rur_03', 'prop_drying_firewood_lean_to', 'settlement_goldensheaf_hamlet', 98.5, 6.0, 194.5, 3.14, '麦浪农舍北墙单坡树皮柴火披棚'),
  makePlacement('sp_w7_rur_04', 'prop_rustic_pack_donkey_tether', 'settlement_goldensheaf_hamlet', 93.0, 6.0, 192.0, 0.65, '麦浪谷仓外荆编饲草篓与驮驴桩'),
  makePlacement('sp_w7_hos_01', 'prop_hostile_warning_banner_pike', 'road_mill_to_goblin_pass', -76.5, 5.8, -46.0, 0.68, '赤牙地精险道边界残旗兽骨警示长矛架'),
  makePlacement('sp_w7_hos_02', 'prop_cinder_iron_brazier_cresset', 'road_forgotten_cinder_pilgrimage', -34.0, 9.6, -264.0, 0.15, '烬冠火山焦土边界黑铁余烬火盆柱'),
  makePlacement('sp_w7_hos_03', 'prop_necro_crooked_gravestone_cluster', 'road_mill_to_sunken_abbey', -138.0, 4.6, 114.5, 0.45, '沉钟亡灵黑沼外缘歪斜苔痕古墓碑群'),
  makePlacement('sp_w7_hos_04', 'prop_orcish_spiked_barricade_cheval', 'anchor_goblin_watch', -105.5, 6.0, -78.0, 0.58, '赤牙前哨山口削尖原木锁链拒马鹿砦'),
  makePlacement('sp_w7_hos_05', 'prop_frostbone_totem_skull_cairn', 'dungeon_frostridge_crag', 173.5, 8.2, -268.5, -0.40, '霜骸冰窟雪道寒石兽肋晶核图腾界碑'),
];

/* ============================================================================
 * 6. SetPieceInstancer3D (Fast Cached Spawning & Curated Open-World Placements)
 * ========================================================================== */

export class SetPieceInstancer3D {
  constructor(options = {}) {
    this.materials = options.materials || null;
  }

  static prewarmCache() {
    const mats = getSharedPropMaterials();
    for (let i = 0; i < SET_PIECE_LIBRARY.length; i++) {
      getOrBuildSetPieceTemplate(SET_PIECE_LIBRARY[i]);
    }
    // Warm V8 JIT hot path across all 24 set-pieces
    const jitMats = { ...mats, disablePointLights: true };
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < SET_PIECE_LIBRARY.length; i++) {
        SetPieceInstancer3D.spawnSetPiece(SET_PIECE_LIBRARY[i].id, null, 0, jitMats);
      }
    }
    return SetPieceInstancer3D.getCacheStats();
  }

  static spawnSetPiece(typeId, worldPos = null, yaw = 0, materials = null) {
    const entry = SET_PIECE_BY_ID[typeId] || GLOBAL_CONTENT_REGISTRY.setPieces.get(typeId);
    if (!entry) {
      throw new Error(`[SetPieceInstancer3D] Unknown set-piece typeId: ${typeId}`);
    }

    const tpl =
      SET_PIECE_GEOMETRY_CACHE.get(entry.id) ||
      (typeof entry.getTemplate === 'function' ? entry.getTemplate() : getOrBuildSetPieceTemplate(entry));
    const mats = resolvePropMaterials(materials);

    const group = new THREE.Group();
    group.name = tpl.groupName;

    if (worldPos) {
      if (Array.isArray(worldPos)) {
        group.position.set(worldPos[0] || 0, worldPos[1] || 0, worldPos[2] || 0);
      } else {
        group.position.set(worldPos.x || 0, worldPos.y || 0, worldPos.z || 0);
      }
    }
    if (yaw) {
      group.rotation.y = yaw;
    }

    if (tpl.hasSolid) {
      const slices = tpl.tierSlices;
      for (let i = 0; i < slices.length; i++) {
        const sl = slices[i];
        const tierMat = mats.tierMaterials[sl.tierIndex] || mats.pbrMaterial;
        const solidMesh = new THREE.Mesh(sl.geometry, tierMat);
        solidMesh.name = i === 0 ? tpl.solidName : `${entry.id}_${sl.tierKey}_solid`;
        solidMesh.castShadow = true;
        solidMesh.receiveShadow = true;
        solidMesh.userData.sharedCachedGeometry = true;
        solidMesh.userData.materialTier = sl.tierKey;
        group.add(solidMesh);
      }
    }

    if (tpl.hasEmissive) {
      const emissiveMesh = new THREE.Mesh(tpl.emissiveGeometry, mats.emissiveMaterial);
      emissiveMesh.name = tpl.emissiveName;
      emissiveMesh.userData.sharedCachedGeometry = true;
      group.add(emissiveMesh);
    }

    const ud = group.userData;
    ud.setPieceId = entry.id;
    ud.category = entry.category;
    ud.isWatercraft = Boolean(entry.isWatercraft);
    ud.baseYOffsetM = tpl.baseYOffsetM;
    ud.blockingRadius = entry.blockingRadius;
    ud.footprint = tpl.dimensions;
    ud.materialTiers = tpl.tierSlices.map((s) => s.tierKey);

    if (entry.hasLight && entry.lightConfig) {
      const lc = entry.lightConfig;
      ud.lightConfig = lc;
      if (!mats.disablePointLights) {
        const ptLight = new THREE.PointLight(
          lc.colorHex,
          lc.intensity,
          lc.distance,
          lc.decay ?? 2.0
        );
        ptLight.name = `${entry.id}_candle_light`;
        ptLight.castShadow = false;
        const off = lc.localOffset || { x: 0, y: 1.2, z: 0 };
        ptLight.position.set(off.x || 0, off.y || 0, off.z || 0);
        // Local-space child light visibility is distance/frustum-culled via parent SetPiece Group
        Object.defineProperty(ptLight.userData, '_govBaseIntensity', {
          get() {
            return null;
          },
          set() {},
          configurable: true,
          enumerable: false,
        });
        group.add(ptLight);
        ud.pointLight = ptLight;
      }
    }

    return group;
  }

  static getCuratedWorldPlacements() {
    return CURATED_WORLD_PLACEMENTS.map((p) => ({
      ...p,
      worldPos: { ...p.worldPos },
    }));
  }

  static spawnAllCuratedPlacements(targetParent = null, materials = null, groundSamplerFn = null) {
    const parent = targetParent || new THREE.Group();
    const spawned = [];
    for (let i = 0; i < CURATED_WORLD_PLACEMENTS.length; i++) {
      const p = CURATED_WORLD_PLACEMENTS[i];
      const entry = SET_PIECE_BY_ID[p.typeId];
      let py = p.y;
      if (typeof groundSamplerFn === 'function') {
        if (entry && entry.isWatercraft) {
          py = p.y;
        } else {
          py = groundSamplerFn(p.x, p.z, p.y);
        }
      }
      const node = SetPieceInstancer3D.spawnSetPiece(p.typeId, { x: p.x, y: py, z: p.z }, p.yaw, materials);
      node.userData.placementId = p.id;
      node.userData.regionId = p.regionId;
      node.userData.label = p.label;
      parent.add(node);
      spawned.push(node);
    }
    return { group: parent, instances: spawned };
  }

  static getCacheStats() {
    return {
      cachedSetPieces: SET_PIECE_GEOMETRY_CACHE.size,
      curatedPlacements: CURATED_WORLD_PLACEMENTS.length,
    };
  }

  spawnSetPiece(typeId, worldPos = null, yaw = 0, materials = null) {
    return SetPieceInstancer3D.spawnSetPiece(typeId, worldPos, yaw, materials || this.materials);
  }

  getCuratedWorldPlacements() {
    return SetPieceInstancer3D.getCuratedWorldPlacements();
  }

  spawnAllCuratedPlacements(targetParent = null, materials = null, groundSamplerFn = null) {
    return SetPieceInstancer3D.spawnAllCuratedPlacements(
      targetParent,
      materials || this.materials,
      groundSamplerFn
    );
  }

  static buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options = {}) {
    return buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options);
  }

  static spawnCausalRoadAndBorderPropsForMacroWorld(
    macroWorld,
    targetParent = null,
    materials = null,
    options = {}
  ) {
    const causal = buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options);
    const parent = targetParent || new THREE.Group();
    const spawned = [];
    for (let i = 0; i < causal.length; i++) {
      const p = causal[i];
      const node = SetPieceInstancer3D.spawnSetPiece(
        p.typeId,
        { x: p.x, y: p.y, z: p.z },
        p.yaw,
        materials
      );
      node.userData.placementId = p.id;
      node.userData.regionId = p.regionId;
      node.userData.roadId = p.roadId;
      node.userData.roadTier = p.roadTier;
      node.userData.propClass = p.propClass;
      node.userData.causalCategory = p.category;
      node.userData.hostileDomainId = p.hostileDomainId || null;
      node.userData.hostileFactionId = p.hostileFactionId || null;
      node.userData.label = p.label;
      parent.add(node);
      spawned.push(node);
    }
    return { group: parent, instances: spawned, placements: causal, stats: causal.stats };
  }

  buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options = {}) {
    return buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options);
  }

  spawnCausalRoadAndBorderPropsForMacroWorld(
    macroWorld,
    targetParent = null,
    materials = null,
    options = {}
  ) {
    return SetPieceInstancer3D.spawnCausalRoadAndBorderPropsForMacroWorld(
      macroWorld,
      targetParent,
      materials || this.materials,
      options
    );
  }
}

/* ============================================================================
 * 7. Polymorphic Wayside Travel, Horse/Donkey Waystation, Development-Tier
 *    Streetscape & Hostile Territory Warning Micro-Prop Base Classes (17 Classes)
 * ========================================================================== */

export class WaysideAndTerritoryMicroPropBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    const propId = String(config.propId || config.id || 'prop_multi_arm_road_signpost');
    const libEntry = SET_PIECE_BY_ID[propId] || null;
    super({
      id: config.id || propId,
      name: config.name || libEntry?.name || propId,
      nameEn: config.nameEn || libEntry?.nameEn || 'Wayside Micro-Voxel Prop',
      tags: config.tags || ['micro_prop', libEntry?.category || 'wayfinding'],
      icon: config.icon || 'icon_compass',
      lore: config.lore || libEntry?.lore || '',
    });
    this.propId = propId;
    this.category = config.category || libEntry?.category || 'wayfinding';
    this.roadTiers = Array.isArray(config.roadTiers)
      ? [...config.roadTiers]
      : ['imperial_highway', 'caravan_road', 'rural_track', 'footpath'];
    this.settlementTier = String(config.settlementTier || 'wayside');
    this.factionAffinity = String(config.factionAffinity || 'peaceful');
    this.voxelSize = Number(config.voxelSize ?? libEntry?.voxelSize ?? 0.045);
    this.skirtTheme = String(config.skirtTheme || libEntry?.skirtTheme || 'compacted_roadbed');
    this.blockingRadius = Number(config.blockingRadius ?? libEntry?.blockingRadius ?? 0.95);
    this.hasLight = Boolean(config.hasLight ?? libEntry?.hasLight ?? false);
    this.lightConfig = config.lightConfig || libEntry?.lightConfig || null;
    this.contactAoGrounded = true;

    const tpl = this.getTemplate();
    this.footprint = tpl ? { ...tpl.dimensions } : { width: 1.2, height: 1.4, depth: 1.2 };
    this.materialTiers = tpl ? tpl.tierSlices.map((s) => s.tierKey) : [];
    this.physicalPbrSpecs = this.materialTiers.map((k) => PROP_PBR_MATERIAL_TIERS[k]).filter(Boolean);
  }

  getTemplate() {
    const entry = SET_PIECE_BY_ID[this.propId];
    if (!entry) return null;
    return SET_PIECE_GEOMETRY_CACHE.get(entry.id) || getOrBuildSetPieceTemplate(entry);
  }

  supportsRoadTier(roadTier) {
    return this.roadTiers.includes(String(roadTier || '').toLowerCase());
  }

  matchesDevelopmentTier(devTier) {
    return this.settlementTier === String(devTier || '').toLowerCase();
  }

  buildMeshGroup(materials = null) {
    return SetPieceInstancer3D.spawnSetPiece(this.propId, { x: 0, y: 0, z: 0 }, 0, materials);
  }

  spawn(worldPos = { x: 0, y: 0, z: 0 }, yaw = 0, materials = null) {
    return SetPieceInstancer3D.spawnSetPiece(this.propId, worldPos, yaw, materials);
  }
}

/** 1. 路旁原木拴马桩 + 饮马石槽 + 干草捆（骏马与灰耳驮驴停靠饮水） */
export class RoadsideHorseHitchingPostWithTrough extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_horse_hitching_post_trough',
      roadTiers: ['imperial_highway', 'caravan_road', 'rural_track'],
      settlementTier: 'wayside',
      tags: ['micro_prop', 'wayside_transport', 'horse', 'pack_donkey', 'trough'],
      ...config,
    });
  }
}

/** 2. 十字路口多向带箭头木指路牌 */
export class MultiArmWoodenRoadSignpost extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_multi_arm_road_signpost',
      roadTiers: ['imperial_highway', 'caravan_road', 'rural_track', 'footpath'],
      settlementTier: 'wayside',
      tags: ['micro_prop', 'wayfinding', 'signpost', 'crossroads'],
      ...config,
    });
  }
}

/** 3. 镌刻王冠纹的官道花岗岩石砌里程碑 */
export class ImperialCarvedStoneMilestone extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_imperial_stone_milestone',
      roadTiers: ['imperial_highway', 'caravan_road'],
      settlementTier: 'imperial_highway',
      tags: ['micro_prop', 'wayfinding', 'milestone', 'imperial_highway'],
      ...config,
    });
  }
}

/** 4. 路边弃置断轮木手推车与货篓 */
export class BrokenWagonWheelWaysideCart extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_broken_wheel_wayside_cart',
      roadTiers: ['caravan_road', 'rural_track', 'footpath'],
      settlementTier: 'wayside',
      tags: ['micro_prop', 'wayside_transport', 'cart', 'broken_wheel'],
      ...config,
    });
  }
}

/** 5. 驿道三级青石上马踏步墩 */
export class CaravanStoneMountingBlock extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_caravan_stone_mounting_block',
      roadTiers: ['imperial_highway', 'caravan_road'],
      settlementTier: 'town',
      tags: ['micro_prop', 'wayside_transport', 'mounting_block', 'equestrian'],
      ...config,
    });
  }
}

/** 6. 乡道石龛行旅祈福小神祠 */
export class WaysideTravelerShrineNiche extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_wayside_traveler_shrine',
      roadTiers: ['caravan_road', 'rural_track', 'footpath'],
      settlementTier: 'wayside',
      tags: ['micro_prop', 'wayfinding', 'shrine', 'candle'],
      ...config,
    });
  }
}

/** 7. 发达王都/大城精铸双头铁艺街灯 */
export class WroughtIronOrnateStreetlamp extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_wrought_iron_ornate_streetlamp',
      roadTiers: ['imperial_highway'],
      settlementTier: 'metropolis',
      tags: ['micro_prop', 'urban_developed', 'streetlamp', 'wrought_iron'],
      ...config,
    });
  }
}

/** 8. 发达大城精琢白灰岩八角狮首喷泉水池 */
export class DressedStoneFountainBasin extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_dressed_stone_fountain_basin',
      roadTiers: ['imperial_highway'],
      settlementTier: 'metropolis',
      tags: ['micro_prop', 'urban_developed', 'fountain', 'plaza'],
      ...config,
    });
  }
}

/** 9. 欠发达边村歪斜绑绳带皮木篱笆 */
export class CrookedTimberFenceSection extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_crooked_timber_fence_section',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'frontier_hamlet',
      tags: ['micro_prop', 'rural_frontier', 'fence', 'rustic'],
      ...config,
    });
  }
}

/** 10. 欠发达边村简陋树杈木辘轳泥井 */
export class MuddyWellBucketWinch extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_muddy_well_bucket_winch',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'frontier_hamlet',
      tags: ['micro_prop', 'rural_frontier', 'well', 'rustic'],
      ...config,
    });
  }
}

/** 11. 欠发达边村单坡树皮柴火披棚与劈柴斧墩 */
export class DryingFirewoodLeanTo extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_drying_firewood_lean_to',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'frontier_hamlet',
      tags: ['micro_prop', 'rural_frontier', 'firewood', 'lean_to'],
      ...config,
    });
  }
}

/** 12. 边村荆编饲草篓与灰耳驮驴系桩 */
export class RusticWattlePackDonkeyTether extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_rustic_pack_donkey_tether',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'frontier_hamlet',
      tags: ['micro_prop', 'rural_frontier', 'pack_donkey', 'fodder'],
      ...config,
    });
  }
}

/** 13. 敌对领地边界残破战旗与兽骨警示长矛架 */
export class HostileFactionWarningBannerPike extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_hostile_warning_banner_pike',
      roadTiers: ['caravan_road', 'rural_track', 'footpath'],
      settlementTier: 'hostile_border',
      factionAffinity: 'redfang_orc',
      tags: ['micro_prop', 'hostile_border', 'warning_pike', 'banner'],
      ...config,
    });
  }
}

/** 14. 烬冠教团冒暗红余烬的黑铁尖刺火盆柱 */
export class CinderIronBrazierCresset extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_cinder_iron_brazier_cresset',
      roadTiers: ['imperial_highway', 'caravan_road', 'rural_track'],
      settlementTier: 'hostile_border',
      factionAffinity: 'cinder_cult',
      tags: ['micro_prop', 'hostile_border', 'brazier', 'cinder_cult'],
      ...config,
    });
  }
}

/** 15. 沉钟亡灵黑沼歪斜苔痕古墓碑群 */
export class NecroCrookedGravestoneCluster extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_necro_crooked_gravestone_cluster',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'hostile_border',
      factionAffinity: 'sunken_bell_undead',
      tags: ['micro_prop', 'hostile_border', 'gravestone', 'undead'],
      ...config,
    });
  }
}

/** 16. 赤牙兽人削尖原木锁链拒马鹿砦 */
export class OrcishSpikedBarricadeCheval extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_orcish_spiked_barricade_cheval',
      roadTiers: ['caravan_road', 'rural_track', 'footpath'],
      settlementTier: 'hostile_border',
      factionAffinity: 'redfang_orc',
      tags: ['micro_prop', 'hostile_border', 'barricade', 'orc'],
      ...config,
    });
  }
}

/** 17. 霜骸巨魔极北寒石兽肋冰魂晶核图腾界碑 */
export class FrostboneTotemSkullCairn extends WaysideAndTerritoryMicroPropBase {
  constructor(config = {}) {
    super({
      propId: 'prop_frostbone_totem_skull_cairn',
      roadTiers: ['rural_track', 'footpath'],
      settlementTier: 'hostile_border',
      factionAffinity: 'frostbone_troll',
      tags: ['micro_prop', 'hostile_border', 'cairn', 'frostbone'],
      ...config,
    });
  }
}

export const WAYSIDE_AND_TERRITORY_PROP_CLASSES = Object.freeze([
  RoadsideHorseHitchingPostWithTrough,
  MultiArmWoodenRoadSignpost,
  ImperialCarvedStoneMilestone,
  BrokenWagonWheelWaysideCart,
  CaravanStoneMountingBlock,
  WaysideTravelerShrineNiche,
  WroughtIronOrnateStreetlamp,
  DressedStoneFountainBasin,
  CrookedTimberFenceSection,
  MuddyWellBucketWinch,
  DryingFirewoodLeanTo,
  RusticWattlePackDonkeyTether,
  HostileFactionWarningBannerPike,
  CinderIronBrazierCresset,
  NecroCrookedGravestoneCluster,
  OrcishSpikedBarricadeCheval,
  FrostboneTotemSkullCairn,
]);

export const WAYSIDE_AND_TERRITORY_PROP_LIST = Object.freeze(
  WAYSIDE_AND_TERRITORY_PROP_CLASSES.map((Cls) => new Cls())
);

export const WAYSIDE_AND_TERRITORY_PROP_CATALOG = Object.freeze(
  Object.fromEntries(WAYSIDE_AND_TERRITORY_PROP_LIST.map((inst) => [inst.propId, inst]))
);


/* ============================================================================
 * 8. 1:1 Causal 4-Tier Road Junction Signpost, Imperial Highway ~110m Milestone
 *    & Horse/Donkey Hitching Trough, and 5 Hostile Dark Domain Border Director
 * ========================================================================== */

const HOSTILE_FACTION_BORDER_PROP_PROFILES = Object.freeze({
  faction_cinder_abyss_cult: {
    primaryTypeId: 'prop_cinder_iron_brazier_cresset',
    primaryClass: 'CinderIronBrazierCresset',
    secondaryTypeId: 'prop_hostile_warning_banner_pike',
    secondaryClass: 'HostileFactionWarningBannerPike',
    titleZh: '烬冠深渊焦土边界黑铁余烬火盆与警示战旗',
  },
  cinder_cult: {
    primaryTypeId: 'prop_cinder_iron_brazier_cresset',
    primaryClass: 'CinderIronBrazierCresset',
    secondaryTypeId: 'prop_hostile_warning_banner_pike',
    secondaryClass: 'HostileFactionWarningBannerPike',
    titleZh: '烬冠深渊焦土边界黑铁余烬火盆与警示战旗',
  },
  faction_sunken_bell_scourge: {
    primaryTypeId: 'prop_necro_crooked_gravestone_cluster',
    primaryClass: 'NecroCrookedGravestoneCluster',
    secondaryTypeId: 'prop_hostile_warning_banner_pike',
    secondaryClass: 'HostileFactionWarningBannerPike',
    titleZh: '沉钟亡灵幽沼边界歪斜古墓碑群与警示战旗',
  },
  sunken_bell_undead: {
    primaryTypeId: 'prop_necro_crooked_gravestone_cluster',
    primaryClass: 'NecroCrookedGravestoneCluster',
    secondaryTypeId: 'prop_hostile_warning_banner_pike',
    secondaryClass: 'HostileFactionWarningBannerPike',
    titleZh: '沉钟亡灵幽沼边界歪斜古墓碑群与警示战旗',
  },
  faction_redfang_orc_legion: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_orcish_spiked_barricade_cheval',
    secondaryClass: 'OrcishSpikedBarricadeCheval',
    titleZh: '赤牙兽人裂谷边界兽骨警示战旗与尖桩鹿砦',
  },
  redfang_orc: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_orcish_spiked_barricade_cheval',
    secondaryClass: 'OrcishSpikedBarricadeCheval',
    titleZh: '赤牙兽人裂谷边界兽骨警示战旗与尖桩鹿砦',
  },
  faction_frostbone_troll_clan: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_frostbone_totem_skull_cairn',
    secondaryClass: 'FrostboneTotemSkullCairn',
    titleZh: '霜骸巨魔雪线边界警示战旗与寒骨图腾界碑',
  },
  frostbone_troll: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_frostbone_totem_skull_cairn',
    secondaryClass: 'FrostboneTotemSkullCairn',
    titleZh: '霜骸巨魔雪线边界警示战旗与寒骨图腾界碑',
  },
  faction_blacksail_pirate_fleet: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_cinder_iron_brazier_cresset',
    secondaryClass: 'CinderIronBrazierCresset',
    titleZh: '黑帆海盗暗湾边界劫掠警示战旗与烽火铁盆',
  },
  blackwake_pirate: {
    primaryTypeId: 'prop_hostile_warning_banner_pike',
    primaryClass: 'HostileFactionWarningBannerPike',
    secondaryTypeId: 'prop_cinder_iron_brazier_cresset',
    secondaryClass: 'CinderIronBrazierCresset',
    titleZh: '黑帆海盗暗湾边界劫掠警示战旗与烽火铁盆',
  },
});

function sampleExactGroundedPropY(macroWorld, wx, wz) {
  if (macroWorld && typeof macroWorld.getSurfaceElevation === 'function') {
    return macroWorld.getSurfaceElevation(wx, wz);
  }
  if (macroWorld && typeof macroWorld.getMacroLandformDetailAt === 'function') {
    return macroWorld.getMacroLandformDetailAt(wx, wz).elevation;
  }
  if (macroWorld && typeof macroWorld.sampleMacro === 'function') {
    return macroWorld.sampleMacro(wx, wz).height;
  }
  return 6.0;
}

function densifyRoadEdgePolyline(edge, stepM = 2.0) {
  const pts = Array.isArray(edge?.points) ? edge.points : [];
  if (pts.length < 2) return [];
  const samples = [];
  let cumS = 0.0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1e-4) continue;
    const tx = dx / segLen;
    const tz = dz / segLen;
    const nSub = Math.max(1, Math.ceil(segLen / stepM));
    for (let s = 0; s < nSub; s++) {
      const t = s / nSub;
      samples.push({
        x: a.x + dx * t,
        z: a.z + dz * t,
        tx,
        tz,
        s: cumS + segLen * t,
      });
    }
    cumS += segLen;
    if (i === pts.length - 2) {
      samples.push({ x: b.x, z: b.z, tx, tz, s: cumS });
    }
  }
  return samples;
}

function samplePolylineAtArcLength(samples, targetS) {
  if (!samples || samples.length === 0) return null;
  if (targetS <= samples[0].s) return samples[0];
  const last = samples[samples.length - 1];
  if (targetS >= last.s) return last;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s <= targetS) lo = mid;
    else hi = mid;
  }
  const p0 = samples[lo];
  const p1 = samples[hi];
  const span = Math.max(1e-5, p1.s - p0.s);
  const t = (targetS - p0.s) / span;
  const txRaw = p0.tx + (p1.tx - p0.tx) * t;
  const tzRaw = p0.tz + (p1.tz - p0.tz) * t;
  const tLen = Math.hypot(txRaw, tzRaw) || 1.0;
  return {
    x: p0.x + (p1.x - p0.x) * t,
    z: p0.z + (p1.z - p0.z) * t,
    tx: txRaw / tLen,
    tz: tzRaw / tLen,
    s: targetS,
  };
}

function validateCausalRoadsideSite(
  macroWorld,
  candX,
  candZ,
  typeId,
  placedList,
  minPropSpacingM = 4.2,
  extraEdgeMarginM = 0.42
) {
  const libEntry = SET_PIECE_BY_ID[typeId];
  const blockR = Number(libEntry?.blockingRadius ?? 0.95);
  const seaLvl = Number(macroWorld?.seaLevel ?? 3.8);

  // 1. Strict 0-road-blocking & 0-bridge check across all 54 roads in MacroWorldGraph
  let clearanceFromRoadEdgeM = 99.0;
  if (macroWorld && typeof macroWorld.queryRoadAt === 'function') {
    const rq = macroWorld.queryRoadAt(candX, candZ);
    if (rq) {
      if (rq.onRoad || rq.isBridge) return null;
      const fullW = Number(rq.fullWidth || rq.width || 0);
      if (fullW > 0 && typeof rq.distanceToCenterM === 'number') {
        const halfW = fullW * 0.5;
        clearanceFromRoadEdgeM = rq.distanceToCenterM - halfW;
        if (clearanceFromRoadEdgeM < blockR * 0.55 + extraEdgeMarginM) {
          return null;
        }
      }
      // Also probe 4 cardinal footprint rim points around prop blocking radius so wide troughs never clip carriageways!
      const rimR = Math.max(0.45, blockR * 0.62);
      for (const [ox, oz] of [[rimR, 0], [-rimR, 0], [0, rimR], [0, -rimR]]) {
        const rimQ = macroWorld.queryRoadAt(candX + ox, candZ + oz);
        if (rimQ && (rimQ.onRoad || rimQ.isBridge)) return null;
      }
    }
  }

  // 2. Strict 0-water (ocean / 4 inland lakes / rivers) & 0-volcano-lava check
  let det = null;
  if (macroWorld && typeof macroWorld.getMacroLandformDetailAt === 'function') {
    det = macroWorld.getMacroLandformDetailAt(candX, candZ);
    if (
      det.isWater ||
      det.isOcean ||
      det.isLake ||
      det.isRiver ||
      det.isWaterfall ||
      det.isLava ||
      det.waterType === 'lava'
    ) {
      return null;
    }
    if (
      (det.macroZone === 'ocean_coast' || (det.coastalSubType && det.coastalSubType !== 'inland')) &&
      det.elevation <= (det.seaLevel ?? seaLvl) + 0.20
    ) {
      return null;
    }
    if (det.waterLevel !== null && det.waterLevel !== undefined && det.elevation <= det.waterLevel + 0.18) {
      return null;
    }
    if (det.lavaElevation !== null && det.lavaElevation !== undefined && det.elevation <= det.lavaElevation + 0.22) {
      return null;
    }
    if (det.slope > 0.65 || det.cliffiness > 0.65) {
      return null;
    }
  }

  // 3. Strict 0-floating / 0-cliff-overhang ground contact check across footprint corners
  const centerY = sampleExactGroundedPropY(macroWorld, candX, candZ);
  const footR = 0.48;
  let minCornerY = centerY;
  let maxCornerY = centerY;
  for (const [ox, oz] of [[footR, 0], [-footR, 0], [0, footR], [0, -footR]]) {
    const cy = sampleExactGroundedPropY(macroWorld, candX + ox, candZ + oz);
    if (cy < minCornerY) minCornerY = cy;
    if (cy > maxCornerY) maxCornerY = cy;
  }
  if (maxCornerY - minCornerY > 0.92) {
    return null;
  }

  // 4. Minimum prop-to-prop spacing guard
  const minDistSq = minPropSpacingM * minPropSpacingM;
  for (let i = 0; i < placedList.length; i++) {
    const prev = placedList[i];
    const dx = candX - prev.x;
    const dz = candZ - prev.z;
    if (dx * dx + dz * dz < minDistSq) return null;
  }

  return {
    x: +candX.toFixed(3),
    y: +centerY.toFixed(3),
    z: +candZ.toFixed(3),
    groundElevationM: +centerY.toFixed(3),
    slopeSpanM: +(maxCornerY - minCornerY).toFixed(3),
    clearanceFromRoadEdgeM: +Math.min(99, clearanceFromRoadEdgeM).toFixed(3),
    blockingRadius: blockR,
  };
}

/**
 * Automatically computes 1:1 causally grounded wayside & hostile-border micro-facility placements
 * directly from a real `MacroWorldGraph` instance:
 *   1) `MultiArmWoodenRoadSignpost` at 3-way / 4-way+ road network junctions (facing the intersection).
 *   2) `ImperialCarvedStoneMilestone` + `RoadsideHorseHitchingPostWithTrough` every ~110m along Royal Imperial Highways
 *      (aligned perpendicular to road tangent along the road normal, 0 road blockage, 0 floating).
 *   3) `HostileFactionWarningBannerPike` / `CinderIronBrazierCresset` / `NecroCrookedGravestoneCluster`
 *      (& faction companion totems/barricades) where roads cross the borders of the 5 Hostile Dark Domains.
 *
 * Returns an Array of placement objects enriched with `{ placements, signposts, milestones, hitchingTroughs, hostileBorderProps, stats }`.
 */
export function buildCausalRoadAndBorderPropsForMacroWorld(macroWorld, options = {}) {
  if (!macroWorld || typeof macroWorld.getRoadNetworkGraph !== 'function') {
    const empty = [];
    return Object.assign(empty, {
      placements: empty,
      signposts: [],
      milestones: [],
      hitchingTroughs: [],
      hostileBorderProps: [],
      stats: { total: 0, signposts: 0, milestones: 0, hitchingTroughs: 0, hostileBorderProps: 0 },
    });
  }

  const highwayIntervalM = Math.max(60.0, Number(options.highwayIntervalM ?? 110.0));
  const roadGraph = macroWorld.getRoadNetworkGraph();
  const edges = Array.isArray(roadGraph?.edges) ? roadGraph.edges : [];
  const nodes = Array.isArray(roadGraph?.nodes) ? roadGraph.nodes : [];
  const hostileDomains =
    typeof macroWorld.getHostileFactionDomains === 'function'
      ? macroWorld.getHostileFactionDomains()
      : [];

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edgePolylines = new Map();
  const incidentDirectionsByNode = new Map();

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const dense = densifyRoadEdgePolyline(e, 2.0);
    edgePolylines.set(e.id, dense);
    if (dense.length >= 2) {
      // Outgoing bearing from fromNodeId
      const pStart = dense[Math.min(2, dense.length - 1)];
      const p0 = dense[0];
      const angFrom = Math.atan2(pStart.x - p0.x, pStart.z - p0.z);
      if (!incidentDirectionsByNode.has(e.fromNodeId)) incidentDirectionsByNode.set(e.fromNodeId, []);
      incidentDirectionsByNode.get(e.fromNodeId).push({ angle: angFrom, halfWidth: e.halfWidth || 2.5, edgeId: e.id, tier: e.tier });

      // Outgoing bearing from toNodeId
      const pEnd = dense[dense.length - 1];
      const pPrev = dense[Math.max(0, dense.length - 3)];
      const angTo = Math.atan2(pPrev.x - pEnd.x, pPrev.z - pEnd.z);
      if (!incidentDirectionsByNode.has(e.toNodeId)) incidentDirectionsByNode.set(e.toNodeId, []);
      incidentDirectionsByNode.get(e.toNodeId).push({ angle: angTo, halfWidth: e.halfWidth || 2.5, edgeId: e.id, tier: e.tier });
    }
  }

  const placements = [];
  const signposts = [];
  const milestones = [];
  const hitchingTroughs = [];
  const hostileBorderProps = [];

  const commitPlacement = (rec) => {
    placements.push(rec);
    if (rec.category === 'junction_signpost') signposts.push(rec);
    else if (rec.category === 'highway_milestone') milestones.push(rec);
    else if (rec.category === 'highway_hitching_trough') hitchingTroughs.push(rec);
    else if (rec.category === 'hostile_border_warning') hostileBorderProps.push(rec);
  };

  // -------------------------------------------------------------------------
  // A. 3-Way / 4-Way+ Road Junctions -> MultiArmWoodenRoadSignpost facing the intersection!
  // -------------------------------------------------------------------------
  const junctionCandidates = nodes.filter(
    (nd) => (nd.degree >= 3) || ((incidentDirectionsByNode.get(nd.id)?.length || 0) >= 3)
  );

  for (let j = 0; j < junctionCandidates.length; j++) {
    const nd = junctionCandidates[j];
    const branches = (incidentDirectionsByNode.get(nd.id) || []).slice().sort((a, b) => a.angle - b.angle);
    if (branches.length === 0) continue;

    // Build candidate wedge bisector angles between adjacent outgoing road branches
    const bisectors = [];
    for (let b = 0; b < branches.length; b++) {
      const a0 = branches[b].angle;
      const a1 = b + 1 < branches.length ? branches[b + 1].angle : branches[0].angle + Math.PI * 2;
      const gap = a1 - a0;
      bisectors.push({ angle: a0 + gap * 0.5, gap, refBranch: branches[b] });
    }
    bisectors.sort((a, b) => b.gap - a.gap);

    let placedSign = false;
    const radialSteps = [4.6, 6.2, 8.0, 10.5, 13.5, 16.5];
    for (let bi = 0; bi < bisectors.length && !placedSign; bi++) {
      const bis = bisectors[bi];
      const sinA = Math.sin(bis.angle);
      const cosA = Math.cos(bis.angle);
      for (let ri = 0; ri < radialSteps.length && !placedSign; ri++) {
        const rad = radialSteps[ri];
        const cx = nd.x + sinA * rad;
        const cz = nd.z + cosA * rad;
        const valid = validateCausalRoadsideSite(
          macroWorld,
          cx,
          cz,
          'prop_multi_arm_road_signpost',
          placements,
          6.0,
          0.45
        );
        if (valid) {
          // Orient signpost front (+Z) directly toward the road junction center!
          const toJuncDx = nd.x - valid.x;
          const toJuncDz = nd.z - valid.z;
          const distJ = Math.hypot(toJuncDx, toJuncDz) || 1.0;
          const inNx = +(toJuncDx / distJ).toFixed(5);
          const inNz = +(toJuncDz / distJ).toFixed(5);
          const yaw = +Math.atan2(inNx, inNz).toFixed(4);
          const refEdge = bis.refBranch;
          commitPlacement({
            id: `causal_signpost_${nd.id}`,
            typeId: 'prop_multi_arm_road_signpost',
            propId: 'prop_multi_arm_road_signpost',
            propClass: 'MultiArmWoodenRoadSignpost',
            category: 'junction_signpost',
            regionId: nd.id,
            junctionNodeId: nd.id,
            junctionDegree: nd.degree || branches.length,
            roadId: refEdge.edgeId,
            roadTier: refEdge.tier,
            x: valid.x,
            y: valid.y,
            z: valid.z,
            worldPos: { x: valid.x, y: valid.y, z: valid.z },
            yaw,
            roadTangent: { x: +(-inNz).toFixed(5), z: +inNx.toFixed(5) },
            roadNormal: { x: +(-inNx).toFixed(5), z: +(-inNz).toFixed(5) },
            inwardRoadNormal: { x: inNx, z: inNz },
            clearanceFromRoadEdgeM: valid.clearanceFromRoadEdgeM,
            groundElevationM: valid.groundElevationM,
            blockingRadius: valid.blockingRadius,
            label: `${nd.nameZh || nd.id}路口多向木指路牌`,
          });
          placedSign = true;
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // B. 5 Hostile Faction Dark Domain Road Borders -> Warning Banner Pike / Cinder Brazier / Necro Gravestones!
  //    (Placed first at exact domain border crossings so milestones respect their spacing)
  // -------------------------------------------------------------------------
  for (let d = 0; d < hostileDomains.length; d++) {
    const dom = hostileDomains[d];
    const profile =
      HOSTILE_FACTION_BORDER_PROP_PROFILES[dom.factionId] ||
      HOSTILE_FACTION_BORDER_PROP_PROFILES.faction_redfang_orc_legion;
    const borderRadii = [
      { r: dom.radius, tag: 'core_border', isInner: true },
      { r: Math.round((dom.radius + dom.falloffRadius) * 0.5), tag: 'outer_warning', isInner: false },
    ];

    let domainPlacedCount = 0;
    for (let eIdx = 0; eIdx < edges.length; eIdx++) {
      const edge = edges[eIdx];
      const dense = edgePolylines.get(edge.id);
      if (!dense || dense.length < 2) continue;

      for (let br = 0; br < borderRadii.length; br++) {
        const targetR = borderRadii[br].r;
        for (let k = 0; k < dense.length - 1; k++) {
          const p0 = dense[k];
          const p1 = dense[k + 1];
          const d0 = Math.hypot(p0.x - dom.x, p0.z - dom.z) - targetR;
          const d1 = Math.hypot(p1.x - dom.x, p1.z - dom.z) - targetR;
          if ((d0 <= 0 && d1 > 0) || (d0 > 0 && d1 <= 0)) {
            const frac = Math.abs(d0) / (Math.abs(d0 - d1) || 1.0);
            const crossX = p0.x + (p1.x - p0.x) * frac;
            const crossZ = p0.z + (p1.z - p0.z) * frac;
            const tx = p0.tx;
            const tz = p0.tz;
            // Right-hand unit road normal perpendicular to tangent (tx, tz)
            const baseNx = -tz;
            const baseNz = tx;
            const hw = Number(edge.halfWidth || (edge.width ? edge.width * 0.5 : 2.2));

            // Place primary hostile warning prop on left/right shoulder & companion warning prop on opposite shoulder!
            const pairSpecs = [
              { typeId: profile.primaryTypeId, propClass: profile.primaryClass, sideSign: 1 },
              { typeId: profile.secondaryTypeId, propClass: profile.secondaryClass, sideSign: -1 },
            ];

            for (let ps = 0; ps < pairSpecs.length; ps++) {
              const spec = pairSpecs[ps];
              const lib = SET_PIECE_BY_ID[spec.typeId];
              const blockR = Number(lib?.blockingRadius ?? 1.0);
              const latDist = hw + blockR * 0.72 + 0.85;
              let committed = false;

              for (const sShift of [0.0, 4.0, -4.0, 8.0, -8.0]) {
                if (committed) break;
                for (const trySide of [spec.sideSign, -spec.sideSign]) {
                  const nx = baseNx * trySide;
                  const nz = baseNz * trySide;
                  const candX = crossX + tx * sShift + nx * latDist;
                  const candZ = crossZ + tz * sShift + nz * latDist;
                  const valid = validateCausalRoadsideSite(
                    macroWorld,
                    candX,
                    candZ,
                    spec.typeId,
                    placements,
                    4.0,
                    0.42
                  );
                  if (valid) {
                    const inNx = +(-nx).toFixed(5);
                    const inNz = +(-nz).toFixed(5);
                    const yaw = +Math.atan2(inNx, inNz).toFixed(4);
                    domainPlacedCount++;
                    commitPlacement({
                      id: `causal_hostile_${dom.id}_${edge.id}_${borderRadii[br].tag}_${domainPlacedCount}`,
                      typeId: spec.typeId,
                      propId: spec.typeId,
                      propClass: spec.propClass,
                      category: 'hostile_border_warning',
                      regionId: dom.id,
                      hostileDomainId: dom.id,
                      hostileFactionId: dom.factionId,
                      hostileDomainNameZh: dom.nameZh,
                      borderRing: borderRadii[br].tag,
                      roadId: edge.id,
                      roadTier: edge.tier,
                      x: valid.x,
                      y: valid.y,
                      z: valid.z,
                      worldPos: { x: valid.x, y: valid.y, z: valid.z },
                      yaw,
                      roadTangent: { x: +tx.toFixed(5), z: +tz.toFixed(5) },
                      roadNormal: { x: +nx.toFixed(5), z: +nz.toFixed(5) },
                      inwardRoadNormal: { x: inNx, z: inNz },
                      clearanceFromRoadEdgeM: valid.clearanceFromRoadEdgeM,
                      groundElevationM: valid.groundElevationM,
                      blockingRadius: valid.blockingRadius,
                      label: `${dom.nameZh}路界${profile.titleZh}`,
                    });
                    committed = true;
                    break;
                  }
                }
              }
            }
            break; // One crossing pair per border ring per road edge
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // C. Royal Imperial Highways (~110m intervals) -> ImperialCarvedStoneMilestone + RoadsideHorseHitchingPostWithTrough!
  // -------------------------------------------------------------------------
  const imperialHighways = edges.filter((e) => e.tier === 'imperial_highway' || e.roadTier === 'imperial_highway');
  for (let h = 0; h < imperialHighways.length; h++) {
    const hwEdge = imperialHighways[h];
    const dense = edgePolylines.get(hwEdge.id);
    if (!dense || dense.length < 2) continue;
    const totalLen = dense[dense.length - 1].s;
    if (totalLen < 52.0) continue;

    const hwHalfW = Number(hwEdge.halfWidth || (hwEdge.width ? hwEdge.width * 0.5 : 3.0));
    const fromName = nodeMap.get(hwEdge.fromNodeId)?.nameZh || hwEdge.fromNodeId;
    const toName = nodeMap.get(hwEdge.toNodeId)?.nameZh || hwEdge.toNodeId;

    // Sample stations every ~110m starting at ~55m from origin (or midpoint for medium 55..130m highways)
    const stationArcLengths = [];
    if (totalLen < highwayIntervalM * 1.15) {
      stationArcLengths.push(totalLen * 0.5);
    } else {
      for (let s = highwayIntervalM * 0.5; s <= totalLen - 28.0; s += highwayIntervalM) {
        stationArcLengths.push(s);
      }
    }

    for (let stIdx = 0; stIdx < stationArcLengths.length; stIdx++) {
      const baseS = stationArcLengths[stIdx];
      const pt = samplePolylineAtArcLength(dense, baseS);
      if (!pt) continue;

      const baseNx = -pt.tz;
      const baseNz = pt.tx;

      // 1) ImperialCarvedStoneMilestone on primary highway shoulder, facing inward road normal (-nx, -nz)
      const msLib = SET_PIECE_BY_ID.prop_imperial_stone_milestone;
      const msLat = hwHalfW + Number(msLib?.blockingRadius ?? 0.68) * 0.75 + 0.72;
      let msPlacedSide = 1;
      for (const sNudge of [0.0, 6.0, -6.0, 12.0, -12.0]) {
        const subPt = sNudge === 0.0 ? pt : samplePolylineAtArcLength(dense, Math.max(12, Math.min(totalLen - 12, baseS + sNudge)));
        if (!subPt) continue;
        const sNx = -subPt.tz;
        const sNz = subPt.tx;
        let doneMs = false;
        for (const side of [1, -1]) {
          const nx = sNx * side;
          const nz = sNz * side;
          const cx = subPt.x + nx * msLat;
          const cz = subPt.z + nz * msLat;
          const valid = validateCausalRoadsideSite(
            macroWorld,
            cx,
            cz,
            'prop_imperial_stone_milestone',
            placements,
            5.0,
            0.42
          );
          if (valid) {
            const inNx = +(-nx).toFixed(5);
            const inNz = +(-nz).toFixed(5);
            const yaw = +Math.atan2(inNx, inNz).toFixed(4);
            msPlacedSide = side;
            commitPlacement({
              id: `causal_milestone_${hwEdge.id}_${stIdx + 1}`,
              typeId: 'prop_imperial_stone_milestone',
              propId: 'prop_imperial_stone_milestone',
              propClass: 'ImperialCarvedStoneMilestone',
              category: 'highway_milestone',
              regionId: hwEdge.id,
              roadId: hwEdge.id,
              roadTier: 'imperial_highway',
              arcDistanceM: +baseS.toFixed(1),
              x: valid.x,
              y: valid.y,
              z: valid.z,
              worldPos: { x: valid.x, y: valid.y, z: valid.z },
              yaw,
              roadTangent: { x: +subPt.tx.toFixed(5), z: +subPt.tz.toFixed(5) },
              roadNormal: { x: +nx.toFixed(5), z: +nz.toFixed(5) },
              inwardRoadNormal: { x: inNx, z: inNz },
              clearanceFromRoadEdgeM: valid.clearanceFromRoadEdgeM,
              groundElevationM: valid.groundElevationM,
              blockingRadius: valid.blockingRadius,
              label: `${fromName}至${toName}皇家官道里程石碑`,
            });
            doneMs = true;
            break;
          }
        }
        if (doneMs) break;
      }

      // 2) RoadsideHorseHitchingPostWithTrough paired on opposite shoulder (or +9m along shoulder) for mounts & pack donkeys!
      const trLib = SET_PIECE_BY_ID.prop_horse_hitching_post_trough;
      const trLat = hwHalfW + Number(trLib?.blockingRadius ?? 1.15) * 0.75 + 0.85;
      for (const sNudge of [4.5, -4.5, 10.0, -10.0, 0.0]) {
        const subPt = samplePolylineAtArcLength(dense, Math.max(12, Math.min(totalLen - 12, baseS + sNudge)));
        if (!subPt) continue;
        const sNx = -subPt.tz;
        const sNz = subPt.tx;
        let doneTr = false;
        for (const side of [-msPlacedSide, msPlacedSide]) {
          const nx = sNx * side;
          const nz = sNz * side;
          const cx = subPt.x + nx * trLat;
          const cz = subPt.z + nz * trLat;
          const valid = validateCausalRoadsideSite(
            macroWorld,
            cx,
            cz,
            'prop_horse_hitching_post_trough',
            placements,
            5.2,
            0.45
          );
          if (valid) {
            const inNx = +(-nx).toFixed(5);
            const inNz = +(-nz).toFixed(5);
            const yaw = +Math.atan2(inNx, inNz).toFixed(4);
            commitPlacement({
              id: `causal_hitching_trough_${hwEdge.id}_${stIdx + 1}`,
              typeId: 'prop_horse_hitching_post_trough',
              propId: 'prop_horse_hitching_post_trough',
              propClass: 'RoadsideHorseHitchingPostWithTrough',
              category: 'highway_hitching_trough',
              regionId: hwEdge.id,
              roadId: hwEdge.id,
              roadTier: 'imperial_highway',
              arcDistanceM: +baseS.toFixed(1),
              x: valid.x,
              y: valid.y,
              z: valid.z,
              worldPos: { x: valid.x, y: valid.y, z: valid.z },
              yaw,
              roadTangent: { x: +subPt.tx.toFixed(5), z: +subPt.tz.toFixed(5) },
              roadNormal: { x: +nx.toFixed(5), z: +nz.toFixed(5) },
              inwardRoadNormal: { x: inNx, z: inNz },
              clearanceFromRoadEdgeM: valid.clearanceFromRoadEdgeM,
              groundElevationM: valid.groundElevationM,
              blockingRadius: valid.blockingRadius,
              label: `${fromName}至${toName}官道骏马驮驴拴马饮水石槽`,
            });
            doneTr = true;
            break;
          }
        }
        if (doneTr) break;
      }
    }
  }

  const stats = {
    total: placements.length,
    signposts: signposts.length,
    milestones: milestones.length,
    hitchingTroughs: hitchingTroughs.length,
    hostileBorderProps: hostileBorderProps.length,
    coveredHostileDomains: new Set(hostileBorderProps.map((p) => p.hostileDomainId)).size,
  };

  return Object.assign(placements, {
    placements,
    signposts,
    milestones,
    hitchingTroughs,
    hostileBorderProps,
    stats,
  });
}

// Pre-warm all 41 set-piece BufferGeometries so spawning open-world props runs in < 6ms.
SetPieceInstancer3D.prewarmCache();


/* ============================================================================
 * 9. V17 24-Class Semi-Open Workshop, Frontier Siege & Hydro-Ecology Prop Catalog
 * ========================================================================== */

export const V17_WORKSHOP_SIEGE_ECOLOGY_PROP_CATALOG = Object.freeze([
  // A. Town Semi-Open Workshops & Street Performance (8)
  Object.freeze({ id: 'twin_bellows_forge_and_quench_trough', className: 'TwinBellowsForgeAndQuenchTrough', nameZh: '双风箱锻铁炉与淬火石槽', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'bakery_peel_and_golden_loaf_display', className: 'BakeryPeelAndGoldenLoafDisplay', nameZh: '面包房长柄木铲与金黄麦包陈列篮', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'tavern_bard_stage_and_lute_stand', className: 'TavernBardStageAndLuteStand', nameZh: '酒馆吟游诗人木台与鲁特琴谱架', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'herbalist_copper_still_and_herb_cabinet', className: 'HerbalistCopperStillAndHerbCabinet', nameZh: '草药铺紫铜蒸馏器与药材抽屉柜', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'library_slanted_vellum_codex_lectern', className: 'LibrarySlantedVellumCodexLectern', nameZh: '藏书阁斜置羊皮圣典诵经台', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'clocktower_brass_pendulum_gearbox', className: 'ClocktowerBrassPendulumGearbox', nameZh: '市政钟楼黄铜摆锤齿轮箱', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'street_corner_bronze_lion_wall_fountain', className: 'StreetCornerBronzeLionWallFountain', nameZh: '街角铜狮首饮水壁泉', domain: 'town_workshop_performance' }),
  Object.freeze({ id: 'guild_heraldic_cast_iron_banner_bracket', className: 'GuildHeraldicCastIronBannerBracket', nameZh: '行会纹章铸铁挑旗架', domain: 'town_workshop_performance' }),
  // B. Frontier Garrison Siege & Road Patrol (8)
  Object.freeze({ id: 'trebuchet_counterweight_stone_shot_pile', className: 'TrebuchetCounterweightStoneShotPile', nameZh: '投石机配重圆石弹药堆', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'siege_ballista_giant_bolt_crate', className: 'SiegeBallistaGiantBoltCrate', nameZh: '攻城床弩巨箭匣', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'lifting_checkpoint_toll_barrier_gate', className: 'LiftingCheckpointTollBarrierGate', nameZh: '可升降拒马税卡横杆', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'patrol_guard_halberd_and_torch_rack', className: 'PatrolGuardHalberdAndTorchRack', nameZh: '巡逻卫兵长戟火把武器架', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'garrison_sand_table_tactical_desk', className: 'GarrisonSandTableTacticalDesk', nameZh: '军营沙盘推演木桌', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'battle_trophy_battered_shield_banner_stake', className: 'BattleTrophyBatteredShieldBannerStake', nameZh: '战利品破损盾旗桩', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'frontier_beacon_copper_oil_brazier', className: 'FrontierBeaconCopperOilBrazier', nameZh: '边防烽火铜油盆', domain: 'frontier_siege_patrol' }),
  Object.freeze({ id: 'field_medical_bandage_and_salve_chest', className: 'FieldMedicalBandageAndSalveChest', nameZh: '行军医疗绷带药箱', domain: 'frontier_siege_patrol' }),
  // C. Hydrological Riverbank & Wildlife Habitat Ecology (8)
  Object.freeze({ id: 'stream_willow_woven_fish_weir_trap', className: 'StreamWillowWovenFishWeirTrap', nameZh: '溪流柳编捕鱼簖笼', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'harbor_bamboo_lobster_pot_and_net_winch', className: 'HarborBambooLobsterPotAndNetWinch', nameZh: '海港竹编龙虾笼与渔网绞车', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'riverbank_gold_panning_timber_sluice', className: 'RiverbankGoldPanningTimberSluice', nameZh: '河滩淘金木溜槽', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'water_sawmill_log_chute_skid_rack', className: 'WaterSawmillLogChuteSkidRack', nameZh: '水力锯木坊原木滑道架', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'alpine_pilgrim_mani_stone_lantern_niche', className: 'AlpinePilgrimManiStoneLanternNiche', nameZh: '高山朝圣玛尼石风灯龛', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'forest_hunter_smoked_meat_wooden_rack', className: 'ForestHunterSmokedMeatWoodenRack', nameZh: '林间猎人熏肉木架', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'nomad_kumis_fermenting_leather_sack_frame', className: 'NomadKumisFermentingLeatherSackFrame', nameZh: '游牧马奶酒发酵皮囊架', domain: 'hydro_ecology_heritage' }),
  Object.freeze({ id: 'ancient_ruin_stone_stele_rubbing_table', className: 'AncientRuinStoneSteleRubbingTable', nameZh: '古遗迹拓印石碑案', domain: 'hydro_ecology_heritage' }),
]);

/* ============================================================================
 * 10. V19 28-Class Shabby Street Clutter, Storefront Facade, Harbor Wharf &
 *     Cozy Leased Pet Home Micro-Voxel Prop Catalog (133 -> 161 Total Props)
 * ========================================================================== */

export const V19_SHABBY_STOREFRONT_HARBOR_RENTAL_PROP_CATALOG = Object.freeze([
  // A. Shabby Street & Weathered Wilderness Clutter (8)
  Object.freeze({ id: 'chipped_leaky_hooped_barrel', className: 'ChippedLeakyHoopedBarrel', nameZh: '缺口漏水箍铁破木桶', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'leaning_broken_rung_ladder', className: 'LeaningBrokenRungLadder', nameZh: '斜靠墙角的断档旧木梯', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'patched_burlap_grain_sack_pile', className: 'PatchedBurlapGrainSackPile', nameZh: '打着麻布补丁的粮袋堆', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'mossy_shattered_amphora_shards', className: 'MossyShatteredAmphoraShards', nameZh: '覆苔碎陶罐残片', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'broken_tilted_wooden_wheelbarrow', className: 'BrokenTiltedWoodenWheelbarrow', nameZh: '破损独轮木推车', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'salted_dried_fish_bamboo_aframe', className: 'SaltedDriedFishBambooAframe', nameZh: '晾晒咸鱼干的竹木三角架', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'cobwebbed_rotted_timber_crate', className: 'CobwebbedRottedTimberCrate', nameZh: '结满蛛网的朽木箱', domain: 'shabby_street_clutter' }),
  Object.freeze({ id: 'mud_rut_plank_duckboards', className: 'MudRutPlankDuckboards', nameZh: '泥泞车辙垫路旧木板', domain: 'shabby_street_clutter' }),
  // B. Physical Storefront & Workshop Facade Displays (7)
  Object.freeze({ id: 'brass_twin_pan_scale_and_abacus', className: 'BrassTwinPanScaleAndAbacus', nameZh: '黄铜双盘台秤与算盘组合', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'peddler_shoulder_pole_pots_sandals', className: 'PeddlerShoulderPolePotsSandals', nameZh: '挂满铁锅草鞋的货郎挑担', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'steaming_blacksmith_quench_tub', className: 'SteamingBlacksmithQuenchTub', nameZh: '铁匠淬火冒汽黑水桶', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'treadle_sandstone_grindstone_frame', className: 'TreadleSandstoneGrindstoneFrame', nameZh: '磨刀砂轮架', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'apothecary_stone_mortar_pestle_stand', className: 'ApothecaryStoneMortarPestleStand', nameZh: '药铺捣药石臼', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'herbal_bamboo_winnowing_drying_trays', className: 'HerbalBambooWinnowingDryingTrays', nameZh: '晾药竹匾架', domain: 'physical_storefront_workshop' }),
  Object.freeze({ id: 'tavern_daily_hot_soup_chalkboard_sign', className: 'TavernDailyHotSoupChalkboardSign', nameZh: '酒馆门前今日热汤黑板木立牌', domain: 'physical_storefront_workshop' }),
  // C. Harbor Wharf & Shipboard Life Props (6)
  Object.freeze({ id: 'spiral_coiled_hemp_hawser_bollard', className: 'SpiralCoiledHempHawserBollard', nameZh: '盘成螺旋的粗麻缆绳桩', domain: 'harbor_wharf_voyage' }),
  Object.freeze({ id: 'rusted_barnacle_heavy_iron_anchor', className: 'RustedBarnacleHeavyIronAnchor', nameZh: '生锈藤壶大铁锚', domain: 'harbor_wharf_voyage' }),
  Object.freeze({ id: 'stacked_bamboo_crab_trap_pots', className: 'StackedBambooCrabTrapPots', nameZh: '捕蟹竹笼堆', domain: 'harbor_wharf_voyage' }),
  Object.freeze({ id: 'iced_silver_fish_wooden_crate', className: 'IcedSilverFishWoodenCrate', nameZh: '装满冰块银鱼的木鱼箱', domain: 'harbor_wharf_voyage' }),
  Object.freeze({ id: 'captain_brass_divider_sea_chart_table', className: 'CaptainBrassDividerSeaChartTable', nameZh: '船长黄铜海图圆规桌', domain: 'harbor_wharf_voyage' }),
  Object.freeze({ id: 'stormproof_mast_bronze_ship_bell', className: 'StormproofMastBronzeShipBell', nameZh: '防风桅杆铜钟', domain: 'harbor_wharf_voyage' }),
  // D. Cozy Leased Home & Companion Pet Interior Props (7)
  Object.freeze({ id: 'cushioned_wicker_pet_dog_bed', className: 'CushionedWickerPetDogBed', nameZh: '铺着软垫的柳条宠物狗窝', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'two_tier_cat_tree_and_ceramic_twin_bowls', className: 'TwoTierCatTreeAndCeramicTwinBowls', nameZh: '双层猫爬架与盛满清水肉干的陶瓷宠物双碗', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'fireplace_brass_split_firewood_holder', className: 'FireplaceBrassSplitFirewoodHolder', nameZh: '壁炉劈柴铜架', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'dried_herb_bouquet_kitchen_ceiling_beam', className: 'DriedHerbBouquetKitchenCeilingBeam', nameZh: '挂着干花草束的厨房木横梁', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'handwoven_geometric_wool_warm_rug', className: 'HandwovenGeometricWoolWarmRug', nameZh: '手织几何纹羊毛暖地毯', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'heirloom_oak_curved_rocking_chair', className: 'HeirloomOakCurvedRockingChair', nameZh: '老橡木摇椅', domain: 'cozy_rental_pet_home' }),
  Object.freeze({ id: 'bedside_warm_glow_brass_candlestick', className: 'BedsideWarmGlowBrassCandlestick', nameZh: '床头微光铜烛台', domain: 'cozy_rental_pet_home' }),
]);

/* ============================================================================
 * 11. V19 R8-10: 24-Class Specialized Kingdom/Town Shop Interior Landmarks (16)
 *     & Remote Rustic Hamlet / Shabby Rental Cottage Weathered Props (8)
 *     Expanding Total Micro-Voxel Prop Library from 161 -> 185 Archetypes
 * ========================================================================== */

export const V19_SPECIALIZED_AND_SHABBY_PROPS_24_CATALOG = Object.freeze([
  // A. Royal Capital & Market-Town Specialized Building Interior Landmarks (16)
  Object.freeze({ id: 'royal_auction_velvet_gavel_rostrum', className: 'RoyalAuctionVelvetGavelRostrum', nameZh: '皇家拍卖行红绒鎏金竞拍讲台与木槌座', domain: 'specialized_shop_interior', buildingType: 'royal_auction_house' }),
  Object.freeze({ id: 'citadel_jail_wall_shackle_rack', className: 'CitadelJailWallShackleRack', nameZh: '王城牢狱墙挂铁镣架', domain: 'specialized_shop_interior', buildingType: 'citadel_prison_dungeon' }),
  Object.freeze({ id: 'jailer_warden_ledger_wooden_desk', className: 'JailerWardenLedgerWoodenDesk', nameZh: '狱卒登记木案', domain: 'specialized_shop_interior', buildingType: 'citadel_prison_dungeon' }),
  Object.freeze({ id: 'tailor_draped_wooden_dress_mannequin', className: 'TailorDrapedWoodenDressMannequin', nameZh: '锦绣成衣庄全身立裁木人模特', domain: 'specialized_shop_interior', buildingType: 'tailor_fashion_atelier' }),
  Object.freeze({ id: 'multicolor_silk_satin_drying_rack', className: 'MulticolorSilkSatinDryingRack', nameZh: '晾晒五彩绸缎挂架', domain: 'specialized_shop_interior', buildingType: 'tailor_fashion_atelier' }),
  Object.freeze({ id: 'luthier_multi_instrument_wall_rack', className: 'LuthierMultiInstrumentWallRack', nameZh: '天籁乐器坊墙挂多琴陈列架', domain: 'specialized_shop_interior', buildingType: 'bardic_luthier_conservatory' }),
  Object.freeze({ id: 'carved_walnut_sheet_music_stand', className: 'CarvedWalnutSheetMusicStand', nameZh: '雕花乐谱台', domain: 'specialized_shop_interior', buildingType: 'bardic_luthier_conservatory' }),
  Object.freeze({ id: 'florist_three_tier_cedar_flower_bucket_rack', className: 'FloristThreeTierCedarFlowerBucketRack', nameZh: '芬芳鲜花铺三层杉木鲜花水桶架', domain: 'specialized_shop_interior', buildingType: 'florist_botanical_conservatory' }),
  Object.freeze({ id: 'florist_copper_watering_can_potting_table', className: 'FloristCopperWateringCanPottingTable', nameZh: '铜浇花壶台', domain: 'specialized_shop_interior', buildingType: 'florist_botanical_conservatory' }),
  Object.freeze({ id: 'pet_shop_two_tier_log_cat_climb_tower', className: 'PetShopTwoTierLogCatClimbTower', nameZh: '百兽萌宠铺双层原木猫爬架', domain: 'specialized_shop_interior', buildingType: 'companion_pet_menagerie' }),
  Object.freeze({ id: 'pet_shop_brass_hoop_bird_perch_stand', className: 'PetShopBrassHoopBirdPerchStand', nameZh: '鸟栖铜环架', domain: 'specialized_shop_interior', buildingType: 'companion_pet_menagerie' }),
  Object.freeze({ id: 'coaching_inn_timetable_wooden_board', className: 'CoachingInnTimetableWoodenBoard', nameZh: '四方车马大驿站班车时刻木牌', domain: 'specialized_shop_interior', buildingType: 'grand_coaching_post_station' }),
  Object.freeze({ id: 'post_station_saddle_and_fodder_rack', className: 'PostStationSaddleAndFodderRack', nameZh: '马鞍草料架', domain: 'specialized_shop_interior', buildingType: 'grand_coaching_post_station' }),
  Object.freeze({ id: 'building_supply_chamfered_ashlar_sample_bench', className: 'BuildingSupplyChamferedAshlarSampleBench', nameZh: '木石建材行切角石砖样板台', domain: 'specialized_shop_interior', buildingType: 'timber_stone_masonry_yard' }),
  Object.freeze({ id: 'cabinetmaker_long_planing_bench_with_curls', className: 'CabinetmakerLongPlaningBenchWithCurls', nameZh: '巧匠家具行带刨花木工长刨台', domain: 'specialized_shop_interior', buildingType: 'master_cabinetmaker_joinery' }),
  Object.freeze({ id: 'grand_restaurant_bamboo_steamer_and_wine_cabinet', className: 'GrandRestaurantBambooSteamerAndWineCabinet', nameZh: '珍馐大酒楼多层竹蒸笼与红绸酒坛备餐柜', domain: 'specialized_shop_interior', buildingType: 'grand_banquet_restaurant' }),
  // B. Remote Rustic Hamlet & Shabby Rental Cottage Weathered Props (8)
  Object.freeze({ id: 'chipped_patched_rough_wood_low_table', className: 'ChippedPatchedRoughWoodLowTable', nameZh: '缺角补丁粗木矮桌', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'straw_burlap_floor_sleeping_mat', className: 'StrawBurlapFloorSleepingMat', nameZh: '稻草麻布地铺草垫', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'cracked_clay_tile_mud_hearth_stove', className: 'CrackedClayTileMudHearthStove', nameZh: '裂纹陶瓦泥炉灶', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'roof_leak_catching_old_wooden_tub', className: 'RoofLeakCatchingOldWoodenTub', nameZh: '接屋顶漏雨的旧木盆', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'hemp_lashed_broken_leg_wooden_stool', className: 'HempLashedBrokenLegWoodenStool', nameZh: '捆麻绳断腿木凳', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'crooked_drying_corn_and_chili_wooden_rack', className: 'CrookedDryingCornAndChiliWoodenRack', nameZh: '挂玉米辣椒串的歪斜木架', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'coarse_stoneware_pickled_vegetable_jar', className: 'CoarseStonewarePickledVegetableJar', nameZh: '粗陶咸菜坛', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
  Object.freeze({ id: 'patched_burlap_doorway_curtain', className: 'PatchedBurlapDoorwayCurtain', nameZh: '补丁麻布门帘', domain: 'rustic_shabby_interior', buildingType: 'rustic_hamlet_cottage' }),
]);

export default SetPieceInstancer3D;
