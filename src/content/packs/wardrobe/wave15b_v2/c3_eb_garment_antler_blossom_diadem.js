/**
 * @file src/content/packs/wardrobe/wave15b_v2/c3_eb_garment_antler_blossom_diadem.js
 * Wave-27C Hero Wearable v3 (Headwear, L2): Antler Blossom Diadem.
 * Forged mithril-silver brow circlet with forked woodland timber antlers, lilac silk blossom clusters,
 * and glowing emissive_rune jewel core. Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DIADEM_ID = 'c3_eb_garment_antler_blossom_diadem';
const CELL = 0.01;
const CLEAR_M = 0.028;
const MATS = Object.freeze(['forged_metal', 'timber', 'silk', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DIADEM_ID,
  entryId: DIADEM_ID,
  label: 'Antler Blossom Diadem',
  labelZh: '灵鹿花枝秘银额饰冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'forged_metal',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity', 'crown_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'antler']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildDiademColors(o) {
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const petal = normalizeHexNumber(src.primary, 0xc084fc);
  const leaf = normalizeHexNumber(src.secondary, 0x3b8a5a);
  const mithril = normalizeHexNumber(src.metal, 0xd4dde6);
  const antler = normalizeHexNumber(src.antler, 0xb89f7d);
  return {
    primary: hexNumberToString(petal),
    secondary: hexNumberToString(leaf),
    accent: hexNumberToString(petal),
    metal: hexNumberToString(mithril),
    antler: hexNumberToString(antler),
    raw: {
      petal,
      petalCore: scaleLinearHex(petal, 1.24),
      leaf,
      leafDeep: scaleLinearHex(leaf, 0.66),
      mithril,
      mithrilShade: scaleLinearHex(mithril, 0.72),
      antler,
      antlerTip: scaleLinearHex(antler, 1.20),
    },
  };
}

function generateAntlerVoxels(pal) {
  const entries = new Map();
  const cSilver = makeScaledPaint('metal', pal.raw.mithril, CELL, { blendBase: 0.22 });
  const cSilverD = makeScaledPaint('metal', pal.raw.mithrilShade, CELL, { blendBase: 0.28 });
  const cAntler = makeScaledPaint('timber', pal.raw.antler, CELL, { blendBase: 0.36 });
  const cTip = makeScaledPaint('timber', pal.raw.antlerTip, CELL, { blendBase: 0.28 });
  const cLeaf = makeScaledPaint('silk', pal.raw.leaf, CELL, { blendBase: 0.40 });
  const cLeafD = makeScaledPaint('silk', pal.raw.leafDeep, CELL, { blendBase: 0.44 });
  const cPetal = makeScaledPaint('silk', pal.raw.petal, CELL, { blendBase: 0.34 });
  const cGem = makeScaledPaint('glaze', pal.raw.petalCore, CELL, { blendBase: 0.20 });

  const mx = -0.5;
  const mz = -1.0;
  const baseY = 172;

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    entries.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow mithril brow circlet clearing HeroBody head envelope
  const rx = 12.6;
  const rz = 14.6;
  const ringSteps = 140;
  for (let i = 0; i < ringSteps; i += 1) {
    const a = (i / ringSteps) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const frontFactor = Math.max(0, sa);
    const bandH = Math.round(2 + frontFactor * 3.0);
    const waveY = Math.sin(a * 6) * 0.55;
    for (let dy = 0; dy <= bandH; dy += 1) {
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = mx + ca * (rx + dr * 0.9);
        const pz = mz + sa * (rz + dr * 0.9);
        const py = baseY + dy + waveY;
        const isVine = dy === 1 && dr === 1 && (i % 6 < 2);
        const col = isVine ? cLeaf(px, py, pz) : (dy === bandH ? cSilver(px, py, pz) : cSilverD(px, py, pz));
        plot(px, py, pz, col, isVine ? 'silk' : 'forged_metal');
      }
    }
  }

  // Center forehead blossom jewel crest
  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, dy - 0.5);
      if (dist <= 3.1) {
        const isCore = dist <= 1.3;
        const px = mx + dx;
        const py = baseY + 4 + dy;
        const pz = mz + rz + 0.9 - Math.abs(dx) * 0.2;
        plot(px, py, pz, isCore ? cGem(px, py, pz) : cPetal(px, py, pz), isCore ? 'emissive_rune' : 'silk');
      }
    }
  }

  // Twin branching woodland antlers sweeping up and outward from temples
  const drawBranch = (x0, y0, z0, x1, y1, z1, r0, r1, isTip) => {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(10, Math.ceil(dist * 3));
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 1.1;
      const cz = z0 + (z1 - z0) * t;
      const rad = r0 + (r1 - r0) * t;
      const ir = Math.ceil(rad);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= rad * rad + 0.2) {
              const col = (isTip && t > 0.6) ? cTip(cx + dx, cy + dy, cz + dz) : cAntler(cx + dx, cy + dy, cz + dz);
              plot(cx + dx, cy + dy, cz + dz, col, 'timber');
            }
          }
        }
      }
    }
  };

  for (const side of [-1, 1]) {
    const bx = mx + side * 10.0;
    const by = baseY + 3.0;
    const bz = mz + 10.0;
    // Main antler beam
    drawBranch(bx, by, bz, mx + side * 15.5, baseY + 13.5, mz + 5.0, 1.45, 0.95, false);
    drawBranch(mx + side * 15.5, baseY + 13.5, mz + 5.0, mx + side * 17.5, baseY + 21.5, mz + 1.5, 1.0, 0.6, true);
    // Inner tine
    drawBranch(mx + side * 13.0, baseY + 10.0, mz + 6.5, mx + side * 10.5, baseY + 17.0, mz + 8.0, 0.9, 0.55, true);
    // Outer upper tine
    drawBranch(mx + side * 15.8, baseY + 15.0, mz + 4.2, mx + side * 19.0, baseY + 19.5, mz + 6.0, 0.85, 0.5, true);

    // Blossom cluster & emerald leaves nestled at each antler base
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -1; dz <= 2; dz += 1) {
          if (dx * dx + dy * dy + dz * dz <= 4.5) {
            const px = bx + dx + side * 0.8;
            const py = by + 1.4 + dy;
            const pz = bz + dz;
            const isLeaf = dy <= 0;
            plot(px, py, pz, isLeaf ? cLeafD(px, py, pz) : cPetal(px, py, pz), 'silk');
          }
        }
      }
    }
  }

  return [...entries.values()];
}

function assembleDiademGrid(voxels, lodLevel) {
  let ax = Infinity, ay = Infinity, az = Infinity;
  let bx = -Infinity, by = -Infinity, bz = -Infinity;
  for (const v of voxels) {
    if (v.x < ax) ax = v.x;
    if (v.y < ay) ay = v.y;
    if (v.z < az) az = v.z;
    if (v.x > bx) bx = v.x;
    if (v.y > by) by = v.y;
    if (v.z > bz) bz = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((bx - ax + 1) / stride) + 4),
    Math.max(4, Math.ceil((by - ay + 1) / stride) + 4),
    Math.max(4, Math.ceil((bz - az + 1) / stride) + 4),
    { voxelSizeMeters: CELL * stride, materialKeys: MATS },
  );
  for (const v of voxels) {
    const m = Math.max(1, MATS.indexOf(v.material) + 1);
    g.set(
      Math.floor((v.x - ax) / stride) + 2,
      Math.floor((v.y - ay) / stride) + 2,
      Math.floor((v.z - az) / stride) + 2,
      v.color,
      m,
    );
  }
  return g;
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lodLevel = opt.lodLevel ?? opt.lod ?? 0;
  const pal = buildDiademColors(opt);
  const voxels = generateAntlerVoxels(pal);
  const wearable = {
    id: DIADEM_ID,
    name: DIADEM_ID,
    voxelSizeMeters: CELL,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opt.mode === 'wearable') {
    return wearable;
  }

  const g = assembleDiademGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(DIADEM_ID, g, {
    lodLevel,
    id: DIADEM_ID,
    entryId: DIADEM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
