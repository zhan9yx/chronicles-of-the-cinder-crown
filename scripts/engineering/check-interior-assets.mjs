#!/usr/bin/env node
/**
 * @file scripts/engineering/check-interior-assets.mjs
 * Deterministic Interior Architecture, 24-Layer PBR Material & Cloud Asset Admission Gate.
 *
 * Verifies:
 *   1. `data/asset_standards/interior_binding.v1.json` <-> `godot/assets/interior_kits/`
 *      (24 isolated layers, 320x320 PNGs, exact SHA-256, anti-flat-plastic luminance
 *      std-dev >= 0.035 & height range >= 0.12, zero outdoor/facade layer collision)
 *   2. `data/worldgen/interior_topologies.v1.json` <-> `interior_topology.v1.schema.json`
 *      (>= 6 non-cube topologies, >= 5 roof profiles, >= 14 archetypes, 0.0625m voxel
 *      alignment, all referenced material kitIds exist in `interior_binding.v1.json`)
 *   3. Cloud Web Session `INT-M` swatch modules (`WAVE_ID`, `INTERIOR_SURFACE_SWATCHES[]`):
 *      - >= 4 distinct `paletteHex`, `voxelPitchM === 0.05`, `tileSizeM === 4.0`, `gridSize === 80`
 *      - Samples `renderTile(u, v, xVox, yVox, seed)` on 80x80 grid and enforces:
 *        * luminance std-dev >= 0.035
 *        * height range >= 0.12
 *        * seamless wrap continuity across X & Z borders
 *        * zero forbidden fluid placeholders
 *   4. Cloud Web Session `INT-D` 3D decor descriptors (`interiorPlacement` contract):
 *      - `mountType`, `wallClearanceM`, `roomTypes`, `cultures`, `wealthTiers`,
 *        `roomCustomizerKind`, `surfaceSlots`
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { decodePngBufferToRgba } from '../art/atlas/software-ortho-baker.mjs';
import {
  INTERIOR_SLOT_KINDS,
  MIN_LUMINANCE_STDDEV,
  MIN_NORM_HEIGHT_RANGE,
  validateInteriorBindingV1,
} from '../export/surface-kit/compile-interior-kits.mjs';
import { FORBIDDEN_FLUID_PLACEHOLDERS, resolveSurfaceMaterial } from '../export/surface-kit/schema.mjs';
import { loadSemanticMaterialTable } from '../export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '../..');

export const ALLOWED_SLOT_KINDS = new Set(INTERIOR_SLOT_KINDS);
export const ALLOWED_MOUNT_TYPES = new Set([
  'floor_flat',
  'floor_rug',
  'wall_mounted',
  'ceiling_hanging',
  'tabletop_clutter',
]);
export const ALLOWED_CULTURES = new Set([
  'morningstar',
  'ironvein',
  'verdant',
  'frosthold',
  'sunspire',
  'freeport',
  'universal',
]);
export const ALLOWED_WEAR_STATES = new Set([
  'pristine',
  'lived_in',
  'weathered',
  'soot_stained',
  'ancient',
]);
export const ALLOWED_CUSTOMIZER_KINDS = new Set([
  'window',
  'shutter',
  'railing',
  'wallpaper',
  'flooring',
  'wainscot',
  'ceiling',
  'pillar',
  'door',
  'banner',
  'signboard',
]);
export const REQUIRED_CORE_TOPOLOGIES = Object.freeze([
  'CompactSingle',
  'LShapeMultiRoom',
  'TShapeAlcoveHall',
  'SunkenHearthPit',
  'LoftMezzanine',
  'OctagonalVaultedHall',
]);
export const REQUIRED_CORE_ROOF_PROFILES = Object.freeze([
  'ExposedBeamDeck',
  'PitchedAFrameTruss',
  'RibbedStoneBarrelVault',
  'CofferedNobleCeiling',
  'OculusSkylightDome',
]);
export const REQUIRED_CORE_ARCHETYPES = Object.freeze([
  'peasant_home',
  'shop_market_interior',
  'alchemist_apothecary',
  'tavern_inn',
  'blacksmith_forge',
  'kitchen_bakery',
  'library_study',
  'guild_hall',
  'noble_hall',
  'temple_shrine',
  'guardhouse_barracks',
  'warehouse_cellar',
  'bathhouse_courtyard',
  'harbor_customs_dock',
]);

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const SWATCH_ID_RE = /^[a-z][a-z0-9_]{3,95}$/;
const WAVE_ID_RE = /^INT-M(0[1-9]|1[0-2])(?:_[a-z0-9_]+)?$/;
const FORBIDDEN_FLUID_SET = new Set(FORBIDDEN_FLUID_PLACEHOLDERS);

function sha256Buf(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function parseColorRgb(sample) {
  if (typeof sample?.colorHex === 'number') {
    const h = sample.colorHex >>> 0;
    return [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  }
  if (typeof sample?.colorHex === 'string' && HEX_COLOR_RE.test(sample.colorHex)) {
    const h = parseInt(sample.colorHex.slice(1), 16);
    return [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  }
  if (Array.isArray(sample?.rgb) && sample.rgb.length >= 3) {
    const scale = sample.rgb[0] <= 1 && sample.rgb[1] <= 1 && sample.rgb[2] <= 1 ? 255 : 1;
    return [
      Math.max(0, Math.min(255, Math.round(sample.rgb[0] * scale))),
      Math.max(0, Math.min(255, Math.round(sample.rgb[1] * scale))),
      Math.max(0, Math.min(255, Math.round(sample.rgb[2] * scale))),
    ];
  }
  return null;
}

function rgbDist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function isAlignedModulus(val, modM = 0.0625) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return false;
  const q = val / modM;
  return Math.abs(q - Math.round(q)) < 1e-4;
}

/**
 * Validates a Cloud Web Session `INT-M` interior PBR swatch module (metadata + 80x80 procedural sampling).
 */
export function validateInteriorSwatchModule(modObj, { table = loadSemanticMaterialTable() } = {}) {
  const errors = [];
  if (!modObj || typeof modObj !== 'object') {
    return { valid: false, errors: ['Swatch module must export an object'], swatchCount: 0, metrics: [] };
  }
  if (typeof modObj.WAVE_ID !== 'string' || !WAVE_ID_RE.test(modObj.WAVE_ID)) {
    errors.push(`Invalid WAVE_ID "${modObj.WAVE_ID}" (expected ^INT-M(0[1-9]|1[0-2])(?:_[a-z0-9_]+)?$)`);
  }
  if (!Array.isArray(modObj.INTERIOR_SURFACE_SWATCHES) || modObj.INTERIOR_SURFACE_SWATCHES.length === 0) {
    errors.push('INTERIOR_SURFACE_SWATCHES must be a non-empty array');
    return { valid: false, errors, swatchCount: 0, metrics: [] };
  }

  const seenIds = new Set();
  const metrics = [];

  for (let i = 0; i < modObj.INTERIOR_SURFACE_SWATCHES.length; i += 1) {
    const sw = modObj.INTERIOR_SURFACE_SWATCHES[i];
    const pfx = `swatch[${i}] (${sw?.id ?? 'unknown'})`;
    if (!sw || typeof sw !== 'object') {
      errors.push(`${pfx}: must be an object`);
      continue;
    }
    if (typeof sw.id !== 'string' || !SWATCH_ID_RE.test(sw.id)) {
      errors.push(`${pfx}: invalid id`);
    } else if (seenIds.has(sw.id)) {
      errors.push(`${pfx}: duplicate id "${sw.id}"`);
    } else {
      seenIds.add(sw.id);
    }

    if (typeof sw.displayNameZh !== 'string' || sw.displayNameZh.trim().length < 2) {
      errors.push(`${pfx}: missing displayNameZh`);
    }
    if (typeof sw.displayNameEn !== 'string' || sw.displayNameEn.trim().length < 2) {
      errors.push(`${pfx}: missing displayNameEn`);
    }
    if (!ALLOWED_SLOT_KINDS.has(sw.slotKind)) {
      errors.push(`${pfx}: invalid slotKind "${sw.slotKind}"`);
    }
    if (typeof sw.subKind !== 'string' || sw.subKind.trim().length < 2) {
      errors.push(`${pfx}: missing subKind`);
    }
    if (!ALLOWED_CULTURES.has(sw.culture)) {
      errors.push(`${pfx}: invalid culture "${sw.culture}"`);
    }
    if (!Number.isInteger(sw.wealthTier) || sw.wealthTier < 1 || sw.wealthTier > 3) {
      errors.push(`${pfx}: wealthTier must be integer 1..3`);
    }
    if (!ALLOWED_WEAR_STATES.has(sw.wearState)) {
      errors.push(`${pfx}: invalid wearState "${sw.wearState}"`);
    }
    if (!Array.isArray(sw.roomTypes) || sw.roomTypes.length === 0) {
      errors.push(`${pfx}: roomTypes must be a non-empty array`);
    }
    if (typeof sw.voxelPitchM !== 'number' || Math.abs(sw.voxelPitchM - 0.05) > 1e-9) {
      errors.push(`${pfx}: voxelPitchM must be 0.05`);
    }
    if (typeof sw.tileSizeM !== 'number' || Math.abs(sw.tileSizeM - 4.0) > 1e-9) {
      errors.push(`${pfx}: tileSizeM must be 4.0`);
    }
    if (sw.gridSize !== 80) {
      errors.push(`${pfx}: gridSize must be 80`);
    }

    if (typeof sw.semanticMaterialId === 'string') {
      const matRes = resolveSurfaceMaterial(sw.semanticMaterialId, table);
      if (!matRes.ok) errors.push(`${pfx}: semanticMaterialId error: ${matRes.error}`);
    } else if (!Number.isInteger(sw.semanticMaterialId) || sw.semanticMaterialId < 1 || sw.semanticMaterialId > 63) {
      errors.push(`${pfx}: invalid semanticMaterialId`);
    }

    if (!Array.isArray(sw.paletteHex) || sw.paletteHex.length < 4) {
      errors.push(`${pfx}: paletteHex must have >= 4 entries`);
    } else {
      const uniq = new Set();
      for (const hx of sw.paletteHex) {
        if (typeof hx !== 'string' || !HEX_COLOR_RE.test(hx)) {
          errors.push(`${pfx}: invalid paletteHex color "${hx}"`);
        } else {
          uniq.add(hx.toLowerCase());
        }
      }
      if (uniq.size < 4) {
        errors.push(`${pfx}: paletteHex must have >= 4 distinct hex colors, got ${uniq.size}`);
      }
    }

    if (
      !Array.isArray(sw.roughnessRange) || sw.roughnessRange.length !== 2 ||
      sw.roughnessRange[0] < 0.08 || sw.roughnessRange[1] > 0.98 ||
      sw.roughnessRange[0] > sw.roughnessRange[1]
    ) {
      errors.push(`${pfx}: roughnessRange must be [min, max] within [0.08, 0.98]`);
    }
    if (
      !Array.isArray(sw.metallicRange) || sw.metallicRange.length !== 2 ||
      sw.metallicRange[0] < 0 || sw.metallicRange[1] > 1 ||
      sw.metallicRange[0] > sw.metallicRange[1]
    ) {
      errors.push(`${pfx}: metallicRange must be [min, max] within [0, 1]`);
    }
    if (typeof sw.normalStrength !== 'number' || sw.normalStrength < 0.25 || sw.normalStrength > 2.0) {
      errors.push(`${pfx}: normalStrength must be in [0.25, 2.0]`);
    }
    if (typeof sw.aoStrength !== 'number' || sw.aoStrength < 0.15 || sw.aoStrength > 1.0) {
      errors.push(`${pfx}: aoStrength must be in [0.15, 1.0]`);
    }
    if (typeof sw.patternType !== 'string' || sw.patternType.trim().length < 2) {
      errors.push(`${pfx}: patternType must be a non-empty string`);
    }
    if (!sw.patternParams || typeof sw.patternParams !== 'object' || Array.isArray(sw.patternParams)) {
      errors.push(`${pfx}: patternParams must be an object`);
    }
    if (sw.seamlessVerified !== true) {
      errors.push(`${pfx}: seamlessVerified must be strictly true`);
    }
    if (typeof sw.renderTile !== 'function') {
      errors.push(`${pfx}: missing renderTile(u, v, xVox, yVox, seed) function`);
      continue;
    }

    // Execute deterministic 80x80 procedural tile audit
    const N = 80;
    const rgbs = new Array(N * N);
    const heights = new Float32Array(N * N);
    const distinctColors = new Set();
    let sumLum = 0;
    let sumLum2 = 0;
    let minH = Infinity;
    let maxH = -Infinity;
    let renderFailed = false;

    for (let y = 0; y < N && !renderFailed; y += 1) {
      const v = y / N;
      for (let x = 0; x < N; x += 1) {
        const u = x / N;
        const sample = sw.renderTile(u, v, x, y, 20261228);
        const rgb = parseColorRgb(sample);
        if (!rgb || typeof sample?.height !== 'number' || !Number.isFinite(sample.height)) {
          errors.push(`${pfx}: renderTile(${x},${y}) returned invalid color/height`);
          renderFailed = true;
          break;
        }
        if (sample.materialKey && FORBIDDEN_FLUID_SET.has(String(sample.materialKey).toLowerCase())) {
          errors.push(`${pfx}: forbidden fluid placeholder materialKey "${sample.materialKey}"`);
          renderFailed = true;
          break;
        }
        const idx = y * N + x;
        rgbs[idx] = rgb;
        heights[idx] = sample.height;
        distinctColors.add((rgb[0] << 16) | (rgb[1] << 8) | rgb[2]);
        const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
        sumLum += lum;
        sumLum2 += lum * lum;
        if (sample.height < minH) minH = sample.height;
        if (sample.height > maxH) maxH = sample.height;
      }
    }
    if (renderFailed) continue;

    const total = N * N;
    const meanLum = sumLum / total;
    const lumStdDev = Math.sqrt(Math.max(0, sumLum2 / total - meanLum * meanLum));
    const heightRange = maxH - minH;

    // Seamless wrap check across X (x=0 vs x=79) and Z/Y (y=0 vs y=79)
    let xColorSum = 0;
    let xHeightSum = 0;
    let yColorSum = 0;
    let yHeightSum = 0;
    for (let k = 0; k < N; k += 1) {
      const ax = k * N + 0;
      const bx = k * N + (N - 1);
      xColorSum += rgbDist(rgbs[ax], rgbs[bx]);
      xHeightSum += Math.abs(heights[ax] - heights[bx]);

      const ay = 0 * N + k;
      const by = (N - 1) * N + k;
      yColorSum += rgbDist(rgbs[ay], rgbs[by]);
      yHeightSum += Math.abs(heights[ay] - heights[by]);
    }
    const meanXColor = xColorSum / N;
    const meanYColor = yColorSum / N;
    const meanXHeight = xHeightSum / N;
    const meanYHeight = yHeightSum / N;

    if (lumStdDev < MIN_LUMINANCE_STDDEV) {
      errors.push(`${pfx}: luminance std-dev ${lumStdDev.toFixed(4)} < ${MIN_LUMINANCE_STDDEV} (flat surface rejected)`);
    }
    if (heightRange < MIN_NORM_HEIGHT_RANGE) {
      errors.push(`${pfx}: height range ${heightRange.toFixed(4)} < ${MIN_NORM_HEIGHT_RANGE} (insufficient relief)`);
    }
    if (meanXColor > 48 || meanXHeight > 0.25) {
      errors.push(`${pfx}: broken X seamless wrap (meanColorDelta=${meanXColor.toFixed(2)}, meanHeightDelta=${meanXHeight.toFixed(3)})`);
    }
    if (meanYColor > 48 || meanYHeight > 0.25) {
      errors.push(`${pfx}: broken Y seamless wrap (meanColorDelta=${meanYColor.toFixed(2)}, meanHeightDelta=${meanYHeight.toFixed(3)})`);
    }

    metrics.push({
      id: sw.id,
      slotKind: sw.slotKind,
      distinctColors: distinctColors.size,
      luminanceStdDev: Number(lumStdDev.toFixed(4)),
      heightRange: Number(heightRange.toFixed(4)),
      seamXColorDelta: Number(meanXColor.toFixed(2)),
      seamYColorDelta: Number(meanYColor.toFixed(2)),
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    swatchCount: modObj.INTERIOR_SURFACE_SWATCHES.length,
    metrics,
  };
}

/**
 * Validates Cloud Web Session `INT-D` 3D interior decor placement metadata.
 */
export function validateInteriorDecorPlacement(descriptor) {
  const errors = [];
  const pfx = `decor(${descriptor?.id ?? 'unknown'})`;
  if (!descriptor || typeof descriptor !== 'object') {
    return { valid: false, errors: ['Decor descriptor must be an object'] };
  }
  const ip = descriptor.interiorPlacement;
  if (!ip || typeof ip !== 'object' || Array.isArray(ip)) {
    return { valid: false, errors: [`${pfx}: missing interiorPlacement object`] };
  }
  if (!ALLOWED_MOUNT_TYPES.has(ip.mountType)) {
    errors.push(`${pfx}: invalid mountType "${ip.mountType}"`);
  }
  if (typeof ip.wallClearanceM !== 'number' || !Number.isFinite(ip.wallClearanceM) || ip.wallClearanceM < 0 || ip.wallClearanceM > 2.0) {
    errors.push(`${pfx}: wallClearanceM must be a number in [0.0, 2.0]`);
  }
  if (!Array.isArray(ip.roomTypes) || ip.roomTypes.length === 0) {
    errors.push(`${pfx}: roomTypes must be a non-empty array`);
  }
  if (!Array.isArray(ip.cultures) || ip.cultures.length === 0 || !ip.cultures.every((c) => ALLOWED_CULTURES.has(c))) {
    errors.push(`${pfx}: cultures must be a non-empty array of canonical culture tags`);
  }
  if (
    !Array.isArray(ip.wealthTiers) || ip.wealthTiers.length === 0 ||
    !ip.wealthTiers.every((w) => Number.isInteger(w) && w >= 1 && w <= 3)
  ) {
    errors.push(`${pfx}: wealthTiers must be a non-empty array of integers in 1..3`);
  }
  if (ip.roomCustomizerKind !== null && !ALLOWED_CUSTOMIZER_KINDS.has(ip.roomCustomizerKind)) {
    errors.push(`${pfx}: roomCustomizerKind must be null or a valid RoomCustomizer part kind, got "${ip.roomCustomizerKind}"`);
  }
  if (!Array.isArray(ip.surfaceSlots) || ip.surfaceSlots.length === 0 || !ip.surfaceSlots.every((s) => typeof s === 'string' && s.length >= 2)) {
    errors.push(`${pfx}: surfaceSlots must be a non-empty array of strings`);
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Validates `data/worldgen/interior_topologies.v1.json` structure, voxel modulus alignment,
 * and cross-references against `interior_binding.v1.json`.
 */
export function validateInteriorTopologiesDoc(doc, knownKitIds) {
  const errors = [];
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['interior_topologies.v1.json must be a JSON object'] };
  }
  if (doc.schemaVersion !== 1) errors.push('schemaVersion must be 1');
  if (doc.contractId !== 'seed_interior_topology_v1') errors.push('contractId must be "seed_interior_topology_v1"');
  if (Math.abs((doc.voxelModulusM ?? 0) - 0.0625) > 1e-9) errors.push('voxelModulusM must be 0.0625');
  if ((doc.wallThicknessM ?? 0) < 0.375) errors.push('wallThicknessM must be >= 0.375');
  if (Math.abs((doc.stairRiserM ?? 0) - 0.1875) > 1e-9) errors.push('stairRiserM must be 0.1875');
  if (Math.abs((doc.stairTreadM ?? 0) - 0.3125) > 1e-9) errors.push('stairTreadM must be 0.3125');

  const topoIds = new Set();
  for (const t of doc.topologies ?? []) {
    if (!t?.id) {
      errors.push('Topology missing id');
      continue;
    }
    if (topoIds.has(t.id)) errors.push(`Duplicate topology id "${t.id}"`);
    topoIds.add(t.id);
    for (const k of ['width', 'depth', 'eaveHeight', 'ridgeHeight']) {
      if (!isAlignedModulus(t.defaultDimensionsM?.[k])) {
        errors.push(`Topology "${t.id}" defaultDimensionsM.${k} (${t.defaultDimensionsM?.[k]}) is not 0.0625m-aligned`);
      }
    }
    if (t.sunkenPit && !isAlignedModulus(t.sunkenPit.depthM)) {
      errors.push(`Topology "${t.id}" sunkenPit.depthM is not 0.0625m-aligned`);
    }
    if (t.mezzanine && !isAlignedModulus(t.mezzanine.floorElevationM)) {
      errors.push(`Topology "${t.id}" mezzanine.floorElevationM is not 0.0625m-aligned`);
    }
  }
  for (const reqTopo of REQUIRED_CORE_TOPOLOGIES) {
    if (!topoIds.has(reqTopo)) errors.push(`Missing required core topology "${reqTopo}"`);
  }

  const roofIds = new Set();
  for (const r of doc.roofProfiles ?? []) {
    if (!r?.id) {
      errors.push('Roof profile missing id');
      continue;
    }
    if (roofIds.has(r.id)) errors.push(`Duplicate roof profile id "${r.id}"`);
    roofIds.add(r.id);
    if (knownKitIds && !knownKitIds.has(r.defaultCeilingKit)) {
      errors.push(`Roof profile "${r.id}" references unknown defaultCeilingKit "${r.defaultCeilingKit}"`);
    }
    if (knownKitIds && !knownKitIds.has(r.defaultBeamKit)) {
      errors.push(`Roof profile "${r.id}" references unknown defaultBeamKit "${r.defaultBeamKit}"`);
    }
  }
  for (const reqRoof of REQUIRED_CORE_ROOF_PROFILES) {
    if (!roofIds.has(reqRoof)) errors.push(`Missing required core roof profile "${reqRoof}"`);
  }

  const archObj = doc.archetypes ?? {};
  for (const reqArch of REQUIRED_CORE_ARCHETYPES) {
    if (!archObj[reqArch]) errors.push(`Missing required core archetype "${reqArch}"`);
  }
  for (const [archId, arch] of Object.entries(archObj)) {
    if (!topoIds.has(arch.topologyId)) {
      errors.push(`Archetype "${archId}" references unknown topologyId "${arch.topologyId}"`);
    }
    if (arch.secondaryTopologyId && !topoIds.has(arch.secondaryTopologyId)) {
      errors.push(`Archetype "${archId}" references unknown secondaryTopologyId "${arch.secondaryTopologyId}"`);
    }
    if (!roofIds.has(arch.roofProfileId)) {
      errors.push(`Archetype "${archId}" references unknown roofProfileId "${arch.roofProfileId}"`);
    }
    if (knownKitIds && arch.materials) {
      for (const [slot, kitVal] of Object.entries(arch.materials)) {
        if (slot === 'wallTint') continue;
        if (typeof kitVal === 'string' && !knownKitIds.has(kitVal)) {
          errors.push(`Archetype "${archId}" material.${slot} references unknown kitId "${kitVal}"`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    topologyCount: topoIds.size,
    roofProfileCount: roofIds.size,
    archetypeCount: Object.keys(archObj).length,
  };
}

/**
 * Audits baked 24-layer interior PNGs on disk for SHA-256, resolution, luminance std-dev,
 * and height range directly from decoded pixel buffers.
 */
export function verifyBakedInteriorKitDiskAssets(repoRoot, binding, manifest) {
  const errors = [];
  const baseDir = path.resolve(repoRoot, 'godot/assets/interior_kits');
  const layerStats = [];

  for (let i = 0; i < binding.layers.length; i += 1) {
    const bl = binding.layers[i];
    const ml = manifest.layers?.[i];
    if (!ml || ml.kitId !== bl.kitId) {
      errors.push(`Manifest layer ${i} mismatch against interior_binding.v1.json`);
      continue;
    }
    for (const ch of ['albedo', 'normal', 'ormh']) {
      const rel = ml.textures?.[ch]?.file;
      const absP = path.join(baseDir, rel ?? '');
      if (!rel || !fs.existsSync(absP)) {
        errors.push(`Missing baked PNG for layer ${i} (${bl.kitId}) ${ch}: ${rel}`);
        continue;
      }
      const bytes = fs.readFileSync(absP);
      const actualSha = sha256Buf(bytes);
      const expectedSha = bl.textureHashes?.[ch];
      if (actualSha !== expectedSha) {
        errors.push(`SHA-256 mismatch for layer ${i} (${bl.kitId}) ${ch}`);
      }
      const decoded = decodePngBufferToRgba(bytes);
      if (decoded.width !== binding.resolution || decoded.height !== binding.resolution) {
        errors.push(`Resolution mismatch for ${rel}: ${decoded.width}x${decoded.height} != ${binding.resolution}`);
      }
      if (ch === 'albedo') {
        const pxCount = decoded.width * decoded.height;
        let sumL = 0;
        let sumL2 = 0;
        for (let p = 0; p < pxCount; p += 1) {
          const o = p * 4;
          const lum = (0.2126 * decoded.rgba[o] + 0.7152 * decoded.rgba[o + 1] + 0.0722 * decoded.rgba[o + 2]) / 255;
          sumL += lum;
          sumL2 += lum * lum;
        }
        const mean = sumL / pxCount;
        const stdDev = Math.sqrt(Math.max(0, sumL2 / pxCount - mean * mean));
        if (stdDev < MIN_LUMINANCE_STDDEV) {
          errors.push(`Layer ${i} (${bl.kitId}) baked albedo luminance std-dev ${stdDev.toFixed(4)} < ${MIN_LUMINANCE_STDDEV}`);
        }
        layerStats[i] = { ...(layerStats[i] ?? {}), kitId: bl.kitId, luminanceStdDev: Number(stdDev.toFixed(4)) };
      } else if (ch === 'ormh') {
        const pxCount = decoded.width * decoded.height;
        let minH = 1;
        let maxH = 0;
        for (let p = 0; p < pxCount; p += 1) {
          const h = decoded.rgba[p * 4 + 3] / 255;
          if (h < minH) minH = h;
          if (h > maxH) maxH = h;
        }
        const hRange = maxH - minH;
        if (hRange < MIN_NORM_HEIGHT_RANGE) {
          errors.push(`Layer ${i} (${bl.kitId}) baked ORMH height range ${hRange.toFixed(4)} < ${MIN_NORM_HEIGHT_RANGE}`);
        }
        layerStats[i] = { ...(layerStats[i] ?? {}), kitId: bl.kitId, heightRange: Number(hRange.toFixed(4)) };
      }
    }
  }
  return { valid: errors.length === 0, errors, layerStats };
}

export async function runInteriorAssetsGate({
  repoRoot = DEFAULT_ROOT,
  swatchPaths = [],
  decorPaths = [],
} = {}) {
  const table = loadSemanticMaterialTable();
  const errors = [];

  const requiredFiles = [
    'specs/assets/INTERIOR_ASSET_AND_MATERIAL_SPEC.md',
    'data/asset_standards/interior_binding.v1.json',
    'data/asset_standards/interior_topology.v1.schema.json',
    'data/asset_standards/interior_surface_library.v1.schema.json',
    'data/worldgen/interior_topologies.v1.json',
    'godot/assets/interior_kits/interior_kit_array_manifest.json',
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(repoRoot, rel))) {
      errors.push(`Missing required interior asset contract file: ${rel}`);
    }
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // Validate JSON schemas parse cleanly
  for (const schemaRel of [
    'data/asset_standards/interior_topology.v1.schema.json',
    'data/asset_standards/interior_surface_library.v1.schema.json',
  ]) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(repoRoot, schemaRel), 'utf8'));
      if (!parsed.$schema || !parsed.$id) errors.push(`${schemaRel} missing $schema or $id`);
    } catch (e) {
      errors.push(`${schemaRel} invalid JSON: ${e.message}`);
    }
  }

  const binding = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/asset_standards/interior_binding.v1.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'godot/assets/interior_kits/interior_kit_array_manifest.json'), 'utf8'));
  const topologies = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/worldgen/interior_topologies.v1.json'), 'utf8'));

  const bindRes = validateInteriorBindingV1(binding, { requireHashes: true, table });
  if (!bindRes.valid) errors.push(...bindRes.errors);

  const diskRes = verifyBakedInteriorKitDiskAssets(repoRoot, binding, manifest);
  if (!diskRes.valid) errors.push(...diskRes.errors);

  const knownKitIds = new Set((binding.layers ?? []).map((l) => l.kitId));
  const topoRes = validateInteriorTopologiesDoc(topologies, knownKitIds);
  if (!topoRes.valid) errors.push(...topoRes.errors);

  // Validate optional Cloud INT-M swatch modules
  const swatchResults = [];
  for (const sp of swatchPaths) {
    const abs = path.resolve(repoRoot, sp);
    const mod = await import(pathToFileURL(abs).href);
    const res = validateInteriorSwatchModule(mod, { table });
    swatchResults.push({ path: sp, ...res });
    if (!res.valid) errors.push(...res.errors.map((e) => `${sp}: ${e}`));
  }

  // Validate optional Cloud INT-D decor descriptors
  const decorResults = [];
  for (const dp of decorPaths) {
    const abs = path.resolve(repoRoot, dp);
    const parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const list = Array.isArray(parsed) ? parsed : [parsed];
    for (const item of list) {
      const res = validateInteriorDecorPlacement(item);
      decorResults.push({ path: dp, id: item?.id, ...res });
      if (!res.valid) errors.push(...res.errors.map((e) => `${dp}: ${e}`));
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    summary: {
      bindingLayers: binding.layerCount,
      resolution: binding.resolution,
      topologies: topoRes.topologyCount,
      roofProfiles: topoRes.roofProfileCount,
      archetypes: topoRes.archetypeCount,
      swatchModulesChecked: swatchResults.length,
      decorDescriptorsChecked: decorResults.length,
    },
    layerStats: diskRes.layerStats,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      strict: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      swatches: { type: 'string', multiple: true, default: [] },
      decor: { type: 'string', multiple: true, default: [] },
    },
  });
  const res = await runInteriorAssetsGate({
    repoRoot: DEFAULT_ROOT,
    swatchPaths: values.swatches,
    decorPaths: values.decor,
  });
  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else if (res.ok) {
    const s = res.summary;
    console.log(
      `[check-interior-assets] PASS — ${s.bindingLayers} PBR layers @ ${s.resolution}x${s.resolution}, ` +
      `${s.topologies} topologies x ${s.roofProfiles} roof profiles, ${s.archetypes} archetypes`
    );
  } else {
    console.error(`[check-interior-assets] FAIL (${res.errors.length} errors):`);
    for (const e of res.errors) console.error(`  - ${e}`);
  }
  if (!res.ok) process.exit(1);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
