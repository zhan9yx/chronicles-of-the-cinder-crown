/**
 * @file src/content/packs/wardrobe/wave15b_v2/c3_eb_garment_antler_blossom_diadem.js
 * Wave-15B V2 Handcrafted Headwear (G-OPT1, L2): Antler Blossom Diadem.
 * Mithril-silver circlet with forked woodland antlers, lilac blossom clusters, and woven emerald leaves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DIADEM_ID = 'c3_eb_garment_antler_blossom_diadem';
const CELL = 0.01;
const CLEAR_M = 0.028;
const MATS = Object.freeze(['forged_metal', 'bone', 'silk', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DIADEM_ID,
  entryId: DIADEM_ID,
  label: 'Antler Blossom Diadem',
  labelZh: '灵鹿花枝秘银额饰冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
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
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity', 'crown_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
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
  const antler = normalizeHexNumber(src.leather, 0xb89f7d);
  return {
    primary: hexNumberToString(petal),
    secondary: hexNumberToString(leaf),
    accent: hexNumberToString(petal),
    metal: hexNumberToString(mithril),
    leather: hexNumberToString(antler),
    raw: {
      petal,
      petalCore: scaleLinearHex(petal, 1.22),
      leaf,
      leafDeep: scaleLinearHex(leaf, 0.68),
      mithril,
      mithrilShade: scaleLinearHex(mithril, 0.72),
      antler,
      antlerTip: scaleLinearHex(antler, 1.18),
    },
  };
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lod = opt.lod === 1 ? 1 : 0;
  const pal = buildDiademColors(opt);

  const g = new VoxelCraftGrid(38, 30, 32, { voxelSizeMeters: CELL, materialKeys: MATS });
  const cSilver = makeScaledPaint('metal', pal.raw.mithril, CELL, { blendBase: 0.22 });
  const cSilverD = makeScaledPaint('metal', pal.raw.mithrilShade, CELL, { blendBase: 0.28 });
  const cAntler = makeScaledPaint('timber', pal.raw.antler, CELL, { blendBase: 0.36 });
  const cTip = makeScaledPaint('timber', pal.raw.antlerTip, CELL, { blendBase: 0.3 });
  const cLeaf = makeScaledPaint('silk', pal.raw.leaf, CELL, { blendBase: 0.4 });
  const cLeafD = makeScaledPaint('silk', pal.raw.leafDeep, CELL, { blendBase: 0.44 });
  const cPetal = makeScaledPaint('silk', pal.raw.petal, CELL, { blendBase: 0.34 });
  const cGem = makeScaledPaint('glaze', pal.raw.petalCore, CELL, { blendBase: 0.22 });

  const mx = 19;
  const mz = 16;
  const baseY = 6;
  const setV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 37 && iy >= 1 && iy < 29 && iz >= 1 && iz < 31) {
      g.set(ix, iy, iz, col, m);
    }
  };

  // Hollow mithril brow circlet clearing 1.14 head (headRx=0.1034m, headRz=0.1132m -> rx>=11.4, rz>=12.4)
  const rx = 11.8;
  const rz = 12.6;
  const ringSteps = Math.ceil((Math.PI * 2) / (0.35 / rz));
  for (let i = 0; i < ringSteps; i += 1) {
    const a = (i / ringSteps) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const frontFactor = Math.max(0, sa);
    const bandH = Math.round(2 + frontFactor * 3.5);
    const waveY = Math.sin(a * 6) * 0.65;
    for (let dy = 0; dy <= bandH; dy += 1) {
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = mx + ca * (rx + dr * 0.9);
        const pz = mz + sa * (rz + dr * 0.9);
        const py = baseY + dy + waveY;
        const isVine = dy === 1 && dr === 1 && (i % 5 < 2);
        const col = isVine ? cLeaf(px, py, pz) : (dy === bandH ? cSilver(px, py, pz) : cSilverD(px, py, pz));
        setV(px, py, pz, col, isVine ? 3 : 1);
      }
    }
  }

  // Center forehead blossom jewel crest (z = mz + rz + 0.8)
  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, dy - 0.5);
      if (dist <= 3.1) {
        const isCore = dist <= 1.3;
        const px = mx + dx;
        const py = baseY + 4 + dy;
        const pz = mz + rz + 0.7 - Math.abs(dx) * 0.2;
        setV(px, py, pz, isCore ? cGem(px, py, pz) : cPetal(px, py, pz), isCore ? 4 : 3);
      }
    }
  }

  // Twin branching woodland antlers sweeping up and outward from temples
  const drawBranch = (x0, y0, z0, x1, y1, z1, r0, r1, isTip) => {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(8, Math.ceil(dist * 3));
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
            if (dx * dx + dy * dy + dz * dz <= rad * rad + 0.15) {
              const col = (isTip && t > 0.65) ? cTip(cx + dx, cy + dy, cz + dz) : cAntler(cx + dx, cy + dy, cz + dz);
              setV(cx + dx, cy + dy, cz + dz, col, 2);
            }
          }
        }
      }
    }
  };

  for (const side of [-1, 1]) {
    const bx = mx + side * 8.6;
    const by = baseY + 3.2;
    const bz = mz + 8.6;
    // Main antler beam
    drawBranch(bx, by, bz, mx + side * 14.5, baseY + 13.5, mz + 4.5, 1.45, 0.9, false);
    drawBranch(mx + side * 14.5, baseY + 13.5, mz + 4.5, mx + side * 16.0, baseY + 20.5, mz + 1.5, 0.95, 0.55, true);
    // Inner tine
    drawBranch(mx + side * 12.2, baseY + 9.8, mz + 6.0, mx + side * 9.5, baseY + 16.5, mz + 7.5, 0.9, 0.5, true);
    // Outer upper tine
    drawBranch(mx + side * 14.8, baseY + 15.0, mz + 3.8, mx + side * 17.0, baseY + 18.8, mz + 5.8, 0.8, 0.45, true);

    // Blossom cluster & emerald leaves nestled at each antler base
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -1; dz <= 2; dz += 1) {
          if (dx * dx + dy * dy + dz * dz <= 4.5) {
            const px = bx + dx + side * 0.5;
            const py = by + 1.5 + dy;
            const pz = bz + dz;
            const isLeaf = dy <= 0;
            setV(px, py, pz, isLeaf ? cLeafD(px, py, pz) : cPetal(px, py, pz), 3);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(DIADEM_ID, g, {
    lodLevel: lod,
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
