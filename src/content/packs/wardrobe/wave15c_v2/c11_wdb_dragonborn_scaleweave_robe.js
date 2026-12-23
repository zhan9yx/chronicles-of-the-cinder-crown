/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_dragonborn_scaleweave_robe.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Dragonborn Scaleweave Robe.
 * Ceremonial crimson and obsidian-scale quilted robe with standing mandarin collar,
 * diagonal brass-trimmed lapel, braided timber-dyed obi sash with brass clasp, and flared sleeves.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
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

const ROBE_ID = 'c11_wdb_dragonborn_scaleweave_robe';
const V_M = 0.01;
const ROBE_MATS = Object.freeze(['silk', 'scale', 'brass', 'timber']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Dragonborn Scaleweave Robe',
  labelZh: '龙裔鳞纹织袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'neck',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dragonShade(hex, x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 3);
  const bz = Math.floor(z / 2);
  const k = (((bx * 31337) ^ (by * 65521) ^ (bz * 179424673)) >>> 0) % 7;
  return scaleLinearHex(hex, 0.88 + k * 0.04) & 0xffffff;
}

function dragonbornDyeSet(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(src.primary, 0x7a1f24);
  const obsidianScale = normalizeHexNumber(src.secondary, 0x2b262c);
  const goldTrim = normalizeHexNumber(src.metal, 0xd8a74a);
  const sashTrim = normalizeHexNumber(src.timber, 0x452b1f);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(obsidianScale),
    accent: hexNumberToString(goldTrim),
    metal: hexNumberToString(goldTrim),
    raw: {
      crimson,
      crimsonDark: scaleLinearHex(crimson, 0.62),
      obsidianScale,
      goldTrim,
      sashTrim,
    },
  };
}

function robeEnvelope(y) {
  if (y < 96) {
    const t = (96 - y) / 14;
    return { rx: 19.8 + t * 3.0, rz: 12.6 + t * 4.8, cz: -1.0, bone: 'pelvis', p: 2.6 };
  }
  if (y <= 102) {
    return { rx: 19.6, rz: 12.4, cz: -1.0, bone: y <= 98 ? 'pelvis' : 'spine', p: 2.6 };
  }
  if (y <= 115) {
    const t = (y - 103) / 12;
    return { rx: 18.8 + t * 1.4, rz: 12.0 + t * 0.8, cz: -1.0, bone: 'spine', p: 2.6 };
  }
  if (y <= 141) {
    const t = (y - 116) / 25;
    return { rx: 20.6 + Math.sin(t * Math.PI * 0.85) * 0.8, rz: 13.0 + Math.sin(t * Math.PI * 0.85) * 0.6, cz: -0.6, bone: 'chest', p: 2.7 };
  }
  if (y <= 144) {
    const t = (y - 142) / 2;
    return { rx: 18.8 - t * 1.2, rz: 11.4 - t * 1.0, cz: -1.4, bone: 'chest', p: 2.6 };
  }
  if (y <= 147) {
    const t = (y - 145) / 2;
    return { rx: 16.0 - t * 2.5, rz: 9.8 - t * 1.2, cz: -2.0, bone: 'chest', p: 2.5 };
  }
  return { rx: 10.2, rz: 8.4, cz: -2.0, bone: 'neck', p: 2.5 };
}

function generateRobe(options = {}) {
  const pal = dragonbornDyeSet(options);
  const vox = new Map();

  const write = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    vox.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;

  // Hollow ceremonial dragonborn torso + flared lower robe + standing collar (y=82..154)
  for (let y = 82; y <= 154; y += 1) {
    const { rx, rz, cz, bone, p } = robeEnvelope(y);
    const isCollar = y >= 148;
    const isObi = y >= 97 && y <= 102;
    const isScaleYoke = y >= 132 && y <= 146;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
        const inner = Math.abs(dx / Math.max(2, rx - 1.5)) ** p + Math.abs(dz / Math.max(2, rz - 1.5)) ** p;
        if (outer > 1.0 || inner < 1.0) continue;

        if (isCollar && dz > 2 && Math.abs(dx) < 2.6) continue;
        // Side vents at lower robe hem so thigh swing stays crisp in step pose
        if (y <= 92 && Math.abs(dz) < 3.5 && Math.abs(dx) > rx - 6.0) continue;
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 17.5 && z >= -9 && z <= 6) continue;
        if (y >= 143 && y <= 144 && Math.abs(dx) >= 15.0 && z >= -7 && z <= 3) continue;

        const region = bone === 'neck' ? 'NECK' : bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        const lapelLine = z > 7 && y >= 103 && y <= 146 && Math.abs(dx - (142 - y) * 0.25) <= 1.4;
        const scaleDiamond = isScaleYoke && (((Math.abs(Math.round(dx)) + y) % 4 === 0) || (Math.abs(Math.round(dx) - y) % 4 === 0));
        const hemTrim = y <= 84 || y === 154;

        if (isObi) {
          const clasp = z > 7 && Math.abs(dx) <= 2.4 && y >= 98 && y <= 101;
          write(x, y, z, dragonShade(clasp ? pal.raw.goldTrim : pal.raw.sashTrim, x, y, z), clasp ? 'brass' : 'timber', bone, region);
        } else if (lapelLine || hemTrim) {
          write(x, y, z, dragonShade(pal.raw.goldTrim, x, y, z), 'brass', bone, region);
        } else if (scaleDiamond) {
          write(x, y, z, dragonShade(pal.raw.obsidianScale, x, y, z), 'scale', bone, region);
        } else {
          write(x, y, z, dragonShade(dz < -1 ? pal.raw.crimsonDark : pal.raw.crimson, x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  // Wide flared ceremonial bell sleeves with scaleweave shoulders and brass cuff bands
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const shBone = isL ? 'shoulder.L' : 'shoulder.R';
    const upBone = isL ? 'upperArm.L' : 'upperArm.R';
    const foBone = isL ? 'forearm.L' : 'forearm.R';
    const upReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const foReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    for (let y = 144; y <= 146; y += 1) {
      for (let z = -6; z <= 3; z += 1) {
        const xStart = isL ? -22 : 16;
        const xEnd = isL ? -17 : 21;
        for (let x = xStart; x <= xEnd; x += 1) {
          if (y === 144 && Math.abs(x) < 20.5) continue;
          write(x, y, z, dragonShade(pal.raw.obsidianScale, x, y, z), 'scale', shBone, upReg);
        }
      }
    }

    for (let y = 100; y <= 144; y += 1) {
      const f = (144 - y) / 44;
      let sx = isL ? -22.8 - f * 7.0 : 21.8 + f * 7.0;
      let sz = -2.0 + (y < 116 ? ((116 - y) / 16) * 3.0 : 0);
      let rx = 7.4 + f * 2.2;
      let rz = 8.4 + f * 1.8;
      if (y <= 111) {
        const u = (111 - y) / 11;
        sx = isL ? -28.0 - u * 2.5 : 27.0 + u * 2.5;
        sz = -1.2 + u * 3.0;
        rx = 6.8 + u * 2.4;
        rz = 6.8 + u * 2.2;
      } else if (y >= 140) {
        rx = 6.2;
        rz = 7.4;
        sx = isL ? -22.8 : 21.8;
      }
      const bone = y >= 112 ? upBone : foBone;
      const region = y >= 112 ? upReg : foReg;
      const isCuff = y <= 103;
      const isScaleBand = y >= 126 && y <= 136;

      for (let a = 0; a < 60; a += 1) {
        const theta = (a / 60) * Math.PI * 2;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const px = Math.round(sx + Math.sign(c) * Math.pow(Math.abs(c), 0.78) * rx);
        const pz = Math.round(sz + Math.sign(s) * Math.pow(Math.abs(s), 0.78) * rz);
        if (y >= 116 && Math.abs(px) < 20) continue;
        if (y >= 136 && Math.abs(px) < 21 && pz >= -8 && pz <= 5) continue;
        const useScale = isScaleBand && (a % 6 < 3);
        const base = isCuff ? pal.raw.goldTrim : (useScale ? pal.raw.obsidianScale : pal.raw.crimson);
        const mat = isCuff ? 'brass' : (useScale ? 'scale' : 'silk');
        write(px, y, pz, dragonShade(base, px, y, pz), mat, bone, region);
      }
    }
  }

  const byBone = new Map();
  for (const v of vox.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    wearable: {
      id: ROBE_ID,
      name: ROBE_ID,
      voxelSizeMeters: V_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...vox.values()],
    pal,
  };
}

function buildGrid(allVoxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const cells = new Map();
  for (const v of allVoxels) {
    const x = step > 1 ? Math.floor(v.x / step) : v.x;
    const y = step > 1 ? Math.floor(v.y / step) : v.y;
    const z = step > 1 ? Math.floor(v.z / step) : v.z;
    const key = `${x},${y},${z}`;
    if (cells.has(key)) continue;
    cells.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: V_M * step, materialKeys: ROBE_MATS },
  );
  for (const v of cells.values()) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, Math.max(1, ROBE_MATS.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = generateRobe(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? ROBE_MATS.length },
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
