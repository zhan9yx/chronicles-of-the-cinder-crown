/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_high_ponytail.js
 * Wave-9C V2 Handcrafted Hair: Swept-Back High Ponytail (c6_rc_hair_high_ponytail).
 * Single 26-connected mass anchored through a sculpted brass hair ring.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c6_rc_hair_high_ponytail';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Swept-Back High Ponytail',
  labelZh: '高束利落马尾',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePonytailDye(opts) {
  const dye = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hairBase = normalizeHexNumber(dye.primary, 0x262124);
  const sheen = normalizeHexNumber(dye.secondary, 0x4b3f45);
  const cord = normalizeHexNumber(dye.accent, 0x355c7d);
  const ringBrass = normalizeHexNumber(dye.metal, 0xdcb25a);
  return {
    primary: hexNumberToString(hairBase),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(ringBrass),
    leather: hexNumberToString(scaleLinearHex(hairBase, 0.7)),
    hex: { hairBase, sheen, cord, ringBrass, deep: scaleLinearHex(hairBase, 0.68) },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const hairVariant = HAIR_VARIANTS.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const tucked = hairVariant !== 'hair.default';
  const pal = resolvePonytailDye(cfg);

  const vStep = VS;
  const w = 44;
  const h = 54;
  const d = 56;
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: vStep, materialKeys: MATERIAL_KEYS });
  const sc = 1.0;

  const pDeep = makeScaledPaint('silk', pal.hex.deep, vStep, { blendBase: 0.52 });
  const pBase = makeScaledPaint('silk', pal.hex.hairBase, vStep, { blendBase: 0.52 });
  const pSheen = makeScaledPaint('silk', pal.hex.sheen, vStep, { blendBase: 0.48 });
  const pRing = makeScaledPaint('metal', pal.hex.ringBrass, vStep, { blendBase: 0.32 });
  const pCord = makeScaledPaint('silk', pal.hex.cord, vStep, { blendBase: 0.44 });

  const midX = w / 2;
  const skullY = 30 * sc;
  const skullZ = 30 * sc;

  const writeSafe = (x, y, z, col, m) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi >= 2 && xi < w - 2 && yi >= 2 && yi < h - 2 && zi >= 2 && zi < d - 2) {
      grid.set(xi, yi, zi, col, m);
    }
  };

  // Sculpt swept-back tensioned scalp shell with vertical comb grooves
  const innerR = { x: 12.1 * sc, y: 12.5 * sc, z: 12.8 * sc };
  for (let py = Math.floor(skullY - 8 * sc); py <= Math.ceil(skullY + 15.5 * sc); py += 1) {
    for (let pz = Math.floor(skullZ - 16.5 * sc); pz <= Math.ceil(skullZ + 14.5 * sc); pz += 1) {
      for (let px = Math.floor(midX - 15 * sc); px <= Math.ceil(midX + 15 * sc); px += 1) {
        const rx = px - midX;
        const ry = py - skullY;
        const rz = pz - skullZ;
        const qInner = (rx / innerR.x) ** 2 + (ry / innerR.y) ** 2 + (rz / innerR.z) ** 2;
        const groove = 0.28 * sc * Math.cos(rx * 1.15);
        const outerR = {
          x: innerR.x + 2.2 * sc + groove,
          y: innerR.y + (tucked ? 1.8 : 2.6) * sc,
          z: innerR.z + 2.5 * sc,
        };
        const qOuter = (rx / outerR.x) ** 2 + (ry / outerR.y) ** 2 + (rz / outerR.z) ** 2;
        if (qInner < 1.0 || qOuter > 1.0) continue;
        // High swept forehead opening leaving face and brow cleanly revealed
        if (rz > 4.2 * sc && ry < 6.5 * sc - 0.04 * rx * rx / Math.max(0.5, sc)) continue;
        const grad = clamp((ry + 7 * sc - rz * 0.15) / (19 * sc), 0, 1);
        const c = grad > 0.68 ? pSheen(px, py, pz) : grad > 0.28 ? pBase(px, py, pz) : pDeep(px, py, pz);
        writeSafe(px, py, pz, c, 1);
      }
    }
  }

  // Sculpted brass hair ring + fabric wrap tie anchored into upper occiput
  const tieY = skullY + (tucked ? 3.0 : 9.8) * sc;
  const tieZ = skullZ - 14.0 * sc;
  for (let a = 0; a < 36; a += 1) {
    const phi = (a / 36) * Math.PI * 2;
    for (let ringW = -1.6 * sc; ringW <= 1.6 * sc; ringW += 1) {
      const tx = midX + Math.cos(phi) * 3.8 * sc;
      const ty = tieY + Math.sin(phi) * 3.4 * sc;
      const tz = tieZ + ringW;
      const isBrass = Math.abs(ringW) < 0.9 * sc;
      writeSafe(tx, ty, tz, isBrass ? pRing(tx, ty, tz) : pCord(tx, ty, tz), isBrass ? 2 : 3);
      // Core plug ensuring zero gap between tie ring and scalp/tail
      if (Math.abs(ringW) < 1.1 * sc) {
        writeSafe(midX + Math.cos(phi) * 2.4 * sc, tieY + Math.sin(phi) * 2.2 * sc, tz + 1.2 * sc, pDeep(tx, ty, tz), 1);
      }
    }
  }

  // Long arched sweeping ponytail clearing the neck and tapering down to a feathered tip
  const steps = tucked ? 32 : 76;
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const archZ = tieZ - Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5) * (tucked ? 6.5 : 10.2) * sc - u * 1.2 * sc;
    const dropY = tieY + (1 - u * 1.15) * (tucked ? 1.8 : 3.4) * sc - (u ** 1.35) * (tucked ? 14 : 33) * sc;
    const swayX = midX + Math.sin(u * Math.PI * 1.8) * 1.1 * sc;
    const widthX = (3.4 + Math.sin(u * Math.PI * 0.75) * 1.9 - (u ** 1.8) * 3.5) * sc;
    const depthZ = (2.8 + Math.sin(u * Math.PI * 0.7) * 1.3 - (u ** 1.8) * 2.6) * sc;
    const rX = Math.max(0.9 * sc, widthX);
    const rZ = Math.max(0.8 * sc, depthZ);
    for (let dx = -Math.ceil(rX); dx <= Math.ceil(rX); dx += 1) {
      for (let dz = -Math.ceil(rZ); dz <= Math.ceil(rZ); dz += 1) {
        if ((dx / rX) ** 2 + (dz / rZ) ** 2 <= 1.0) {
          const ridge = (dx * 0.3 + u * 5.0);
          const col = Math.sin(ridge) > 0.45 ? pSheen(swayX + dx, dropY, archZ + dz) : u > 0.72 ? pDeep(swayX + dx, dropY, archZ + dz) : pBase(swayX + dx, dropY, archZ + dz);
          writeSafe(swayX + dx, dropY, archZ + dz, col, 1);
        }
      }
    }
  }

  // Two thickened (2-voxel+) temple face-framing wisps anchored cleanly into sideburn roots
  for (const dir of [-1, 1]) {
    for (let t = 0; t <= 16; t += 1) {
      const f = t / 16;
      const wx = midX + dir * (12.8 - f * 1.4) * sc;
      const wy = skullY + (3.4 - f * 12.0) * sc;
      const wz = skullZ + (5.8 + f * 3.4) * sc;
      const colMain = f > 0.6 ? pSheen(wx, wy, wz) : pBase(wx, wy, wz);
      const colDeep = pDeep(wx, wy, wz);
      writeSafe(wx, wy, wz, colMain, 1);
      writeSafe(wx - dir * 1.0 * sc, wy, wz, colDeep, 1);
      if (t <= 14) {
        writeSafe(wx, wy, wz - 1.0 * sc, colMain, 1);
        writeSafe(wx - dir * 1.0 * sc, wy, wz - 1.0 * sc, colDeep, 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: vStep },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: vStep },
    meta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: vStep },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
