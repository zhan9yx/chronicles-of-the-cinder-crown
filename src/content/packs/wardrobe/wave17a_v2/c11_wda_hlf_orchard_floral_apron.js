/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_orchard_floral_apron.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Orchard Pouch-Hem Gathering Apron.
 * Rounded floral-printed cotton half-waist apron tied with a crimson silk waist ribbon and
 * sculpted rear bow; lower edge folds upward into a bulging fruit-gathering pouch secured
 * by carved wooden toggle buttons.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const APRON_ID = 'c11_wda_hlf_orchard_floral_apron';
const CELL_M = 0.01;
const ORCH_MATS = Object.freeze(['fabric', 'silk', 'timber']);
const GUARD_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: APRON_ID,
  entryId: APRON_ID,
  label: 'Orchard Pouch-Hem Gathering Apron',
  labelZh: '果园采摘围裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS']),
  preserveMask: GUARD_REGIONS,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickOrchardSwatches(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const linen = normalizeHexNumber(src.primary, 0xeadfc6);
  const sage = normalizeHexNumber(src.secondary, 0x5f7d4f);
  const blossom = normalizeHexNumber(src.accent, 0xd46256);
  const ribbon = normalizeHexNumber(src.metal, 0xa8423e);
  const wood = 0x7a5130;
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(blossom),
    metal: hexNumberToString(ribbon),
    sw: {
      linenHi: 0xf4ecda,
      linen,
      linenShade: scaleLinearHex(linen, 0.86),
      linenFold: scaleLinearHex(linen, 0.74),
      sageHi: scaleLinearHex(sage, 1.18),
      sage,
      sageDark: scaleLinearHex(sage, 0.75),
      blosHi: scaleLinearHex(blossom, 1.18),
      blos: blossom,
      blosCore: 0xf2c86b,
      ribbon,
      ribbonDark: scaleLinearHex(ribbon, 0.72),
      wood,
      woodDark: scaleLinearHex(wood, 0.72),
    },
  };
}

function assembleApronParts(pal) {
  const c = pal.sw;
  const voxMap = new Map();
  const stamp = (x, y, z, color, material, _bone, _region) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    voxMap.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color, material, bone: 'pelvis', region: 'PELVIS' });
  };

  const cx = -0.5;
  const cz = -1.0;

  // High snug sage waistband + central crimson silk tie ribbon (pelvis, y=94..98)
  for (let y = 94; y <= 98; y += 1) {
    const rx = 18.9;
    const rz = 12.6;
    const ringN = 156;
    for (let i = 0; i < ringN; i += 1) {
      const ang = (i / ringN) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      const isRibbon = y === 95 || y === 96;
      const isPiping = y === 98;
      for (let rad = 0; rad <= 1.2; rad += 0.55) {
        const px = cx + dx * (rx + rad);
        const pz = cz + dz * (rz + rad);
        if (isRibbon) {
          stamp(px, y, pz, y === 96 ? c.ribbon : c.ribbonDark, 'silk', 'pelvis', 'WAIST');
        } else if (isPiping) {
          stamp(px, y, pz, c.linenHi, 'fabric', 'pelvis', 'WAIST');
        } else {
          stamp(px, y, pz, rad > 0.5 ? c.sageHi : c.sage, 'fabric', 'pelvis', 'WAIST');
        }
      }
    }
  }

  // Sculpted rear bow knot + double looped ears (pelvis, y=93..98, -Z)
  for (let y = 94; y <= 98; y += 1) {
    for (let x = -3; x <= 2; x += 1) {
      stamp(x, y, -14, c.ribbonDark, 'silk', 'pelvis', 'WAIST');
      stamp(x, y, -15, c.ribbon, 'silk', 'pelvis', 'WAIST');
    }
  }
  for (const sgn of [-1, 1]) {
    for (let s = 2; s <= 9; s += 1) {
      const spread = Math.round(Math.sin((s / 9) * Math.PI) * 2.5);
      const lx = cx + sgn * s;
      for (let dy = -spread; dy <= spread; dy += 1) {
        const by = 95 + dy;
        const bz = -14 - (s > 5 ? 1 : 0);
        const col = Math.abs(dy) === spread ? c.ribbonDark : c.ribbon;
        stamp(lx, by, bz, col, 'silk', 'pelvis', 'WAIST');
      }
    }
    // Twin hanging ribbon tails trailing from rear bow onto pelvis (y=90..94, clear of thigh swing)
    for (let y = 90; y <= 94; y += 1) {
      const drop = (94 - y) / 4;
      const tx = Math.round(cx + sgn * (2.0 + drop * 2.5));
      const tz = Math.round(-15.0 - drop * 1.2);
      const bone = 'pelvis';
      const reg = 'PELVIS';
      for (let w = 0; w <= 1; w += 1) {
        stamp(tx + sgn * w, y, tz, w === 0 ? c.ribbon : c.ribbonDark, 'silk', bone, reg);
      }
    }
  }

  // Front rounded floral half-apron draping vertically over hips/thighs with subtle gathering pouch (y=71..94)
  let prevOuterZ = new Map();
  for (let y = 94; y >= 71; y -= 1) {
    const f = (94 - y) / 23;
    const roundCurve = Math.sin(Math.min(1, (1 - f) * 1.6) * Math.PI * 0.5);
    const halfArc = 0.94 * Math.max(0.55, roundCurve);
    const pouchFactor = f >= 0.25 && f <= 0.65 ? Math.sin(((f - 0.25) / 0.40) * Math.PI) : 0;
    const pouchBulge = pouchFactor * 1.8;
    const lipFold = (y === 85 || y === 84) ? 0.6 : 0;

    const currOuterZ = new Map();
    for (let dA = -halfArc; dA <= halfArc; dA += 0.025) {
      const ang = Math.PI * 0.5 + dA;
      const rx = 19.6 + f * 1.8;
      const rz = 13.6 + f * 2.4 + pouchBulge + lipFold;
      const outerX = Math.round(cx + Math.cos(ang) * rx);
      const outerZ = Math.round(cz + Math.sin(ang) * rz);
      const bone = y >= 90 ? 'pelvis' : (outerX <= -1 ? 'thigh.L' : 'thigh.R');
      const reg = y >= 90 ? 'WAIST' : (outerX <= -1 ? 'THIGH_L' : 'THIGH_R');

      const isHem = y <= 73 || Math.abs(Math.abs(dA) - halfArc) < 0.065;
      const isPouchRim = y === 85 && Math.abs(dA) < halfArc * 0.85;
      const isToggle = (y === 84 || y === 85) && (Math.abs(Math.abs(dA) - 0.56) < 0.06);

      // Floral embroidery grid: clustered 3x2 blossoms with golden centers
      const fx = Math.round(dA * 9);
      const fy = Math.floor(y / 3);
      const flowerCell = ((fx + fy * 3) % 5 === 0) && (y % 3 !== 0) && !isHem && !isPouchRim && y >= 75 && y <= 90;
      const isFlowerCenter = flowerCell && (y % 3 === 2) && (Math.abs((dA * 9) - fx) < 0.18);

      // Linen pleating shade in vertical 3cm blocks
      const pleat = Math.floor(Math.abs(dA) * 5) % 2;
      const baseLin = pouchBulge > 0.8
        ? (pleat === 0 ? c.linenHi : c.linen)
        : (pleat === 0 ? c.linenShade : c.linenFold);

      if (isToggle) {
        stamp(outerX, y, outerZ + 1, c.wood, 'timber', bone, reg);
        stamp(outerX, y, outerZ + 2, c.woodDark, 'timber', bone, reg);
        stamp(outerX, y, outerZ, c.sageDark, 'fabric', bone, reg);
      } else if (isPouchRim) {
        stamp(outerX, y, outerZ, c.sageHi, 'fabric', bone, reg);
        stamp(outerX, y, outerZ - 1, c.sageDark, 'fabric', bone, reg);
      } else if (isHem) {
        stamp(outerX, y, outerZ, (y <= 72 ? c.sageDark : c.sage), 'fabric', bone, reg);
        stamp(outerX, y, outerZ - 1, c.sageDark, 'fabric', bone, reg);
      } else if (isFlowerCenter) {
        stamp(outerX, y, outerZ, c.blosCore, 'silk', bone, reg);
        stamp(outerX, y, outerZ - 1, c.linenShade, 'fabric', bone, reg);
      } else if (flowerCell) {
        stamp(outerX, y, outerZ, ((fx + fy) % 2 === 0 ? c.blosHi : c.blos), 'silk', bone, reg);
        stamp(outerX, y, outerZ - 1, c.linenShade, 'fabric', bone, reg);
      } else {
        stamp(outerX, y, outerZ, baseLin, 'fabric', bone, reg);
        stamp(outerX, y, outerZ - 1, c.linenFold, 'fabric', bone, reg);
      }

      // Bridge any vertical step gap in Z between adjacent rows so there are zero slat gaps
      if (prevOuterZ.has(outerX)) {
        const pz = prevOuterZ.get(outerX);
        const zLo = Math.min(pz, outerZ);
        const zHi = Math.max(pz, outerZ);
        for (let bz = zLo; bz <= zHi; bz += 1) {
          stamp(outerX, y, bz, c.linenFold, 'fabric', bone, reg);
        }
      }
      currOuterZ.set(outerX, outerZ);
    }
    prevOuterZ = currOuterZ;
  }

  const grouped = new Map();
  for (const item of voxMap.values()) {
    if (!grouped.has(item.bone)) grouped.set(item.bone, []);
    grouped.get(item.bone).push(item);
  }
  return Array.from(grouped.entries()).map(([bone, voxels]) => ({ bone, voxels }));
}

function makeWearableOutput(opts) {
  const pal = pickOrchardSwatches(opts);
  const wearableParts = assembleApronParts(pal);
  return {
    pal,
    wearable: {
      id: APRON_ID,
      name: APRON_ID,
      voxelSizeMeters: CELL_M,
      hostSlot: 'waist_ornament',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'belt',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function packIntoGrid(parts, lod) {
  const table = new Map();
  ORCH_MATS.forEach((k, idx) => table.set(k, idx + 1));
  const flat = [];
  for (const part of parts) flat.push(...part.voxels);

  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  for (const p of flat) {
    if (p.x < loX) loX = p.x;
    if (p.y < loY) loY = p.y;
    if (p.z < loZ) loZ = p.z;
    if (p.x > hiX) hiX = p.x;
    if (p.y > hiY) hiY = p.y;
    if (p.z > hiZ) hiZ = p.z;
  }

  const stride = lod >= 1 ? 2 : 1;
  const gx = Math.floor((hiX - loX) / stride) + 3;
  const gy = Math.floor((hiY - loY) / stride) + 3;
  const gz = Math.floor((hiZ - loZ) / stride) + 3;
  const grid = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: CELL_M * stride,
    materialKeys: ORCH_MATS,
  });
  for (const p of flat) {
    grid.set(
      Math.floor((p.x - loX) / stride) + 1,
      Math.floor((p.y - loY) / stride) + 1,
      Math.floor((p.z - loZ) / stride) + 1,
      p.color,
      table.get(p.material) || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = makeWearableOutput(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel >= 1 || cfg.lod === 1) ? 1 : 0;
  const grid = packIntoGrid(wearable.wearableParts, lodLevel);
  const handle = buildCraftAssetHandle(APRON_ID, grid, {
    lodLevel,
    id: APRON_ID,
    entryId: APRON_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlot: 'belt',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? ORCH_MATS.length,
    },
    wearable,
    grid,
    materialKeys: ORCH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
