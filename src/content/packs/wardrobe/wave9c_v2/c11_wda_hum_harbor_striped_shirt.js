/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_harbor_striped_shirt.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Freeport Striped Sailor Shirt.
 * Maritime indigo-and-ivory striped torso, wide boatneck, rope-laced placket with brass grommets,
 * contoured 3/4 rolled-cuff sleeves segmented cleanly onto arm bones.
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

const SHIRT_ID = 'c11_wda_hum_harbor_striped_shirt';
const VOX_M = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHIRT_ID,
  entryId: SHIRT_ID,
  label: 'Freeport Striped Sailor Shirt',
  labelZh: '自由港条纹水手衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeBlock(baseHex, x, y, z, amp = 0.08) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const h = (((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) >>> 0) % 7;
  const f = 1 + (h - 3) * (amp / 3);
  return scaleLinearHex(baseHex, f) & 0xffffff;
}

function makeSailorPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(d.primary, 0xe8e0cf);
  const indigo = normalizeHexNumber(d.secondary, 0x223b5e);
  const rope = normalizeHexNumber(d.accent, 0xc7a774);
  const brass = normalizeHexNumber(d.metal, 0xd8aa4c);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(rope),
    metal: hexNumberToString(brass),
    raw: {
      ivory,
      ivoryShade: scaleLinearHex(ivory, 0.88),
      indigo,
      indigoDeep: scaleLinearHex(indigo, 0.68),
      rope,
      brass,
    },
  };
}

function torsoBoundsAtY(y) {
  // Exact outer superellipse half-axes around HeroBody torso cross-section with ~2cm clearance
  if (y <= 98) return { rx: 19.6, rz: 12.2, cx: -0.5, cz: -1.0, bone: 'spine', p: 2.6 };
  if (y <= 115) {
    const t = (y - 99) / 16;
    return { rx: 18.6 + t * 1.4, rz: 12.0 + t * 0.7, cx: -0.5, cz: -1.0, bone: 'spine', p: 2.6 };
  }
  if (y <= 132) {
    const t = (y - 116) / 16;
    return { rx: 20.6 + Math.sin(t * Math.PI * 0.7) * 0.8, rz: 13.0 + Math.sin(t * Math.PI * 0.7) * 0.6, cx: -0.5, cz: -0.5, bone: 'chest', p: 2.7 };
  }
  if (y <= 141) {
    const t = (y - 133) / 8;
    return { rx: 20.4 - t * 0.8, rz: 13.0 - t * 1.0, cx: -0.5, cz: -0.8, bone: 'chest', p: 2.7 };
  }
  if (y <= 144) {
    const t = (y - 142) / 2;
    return { rx: 18.8 - t * 1.2, rz: 11.4 - t * 1.0, cx: -0.5, cz: -1.4, bone: 'chest', p: 2.6 };
  }
  const t = (y - 145) / 2;
  return { rx: 16.0 - t * 2.5, rz: 9.8 - t * 1.2, cx: -0.5, cz: -2.0, bone: 'chest', p: 2.4 };
}

function generateWearable(options = {}) {
  const pal = makeSailorPalette(options);
  const voxMap = new Map();

  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (bone.startsWith('upperArm.') && iy >= 139 && Math.abs(ix) <= 22 && iz >= 4) return;
    if (bone === 'chest' && iy >= 138 && iy <= 141 && ix >= 15 && iz <= -7) return;
    if (bone.startsWith('shoulder.') && iy <= 144 && Math.abs(ix) >= 20 && iz <= -1) return;
    const key = `${ix},${iy},${iz}`;
    voxMap.set(key, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  // Torso horizontal-striped sailor shell (y=94..147)
  for (let y = 94; y <= 147; y += 1) {
    const { rx, rz, cx, cz, bone, p } = torsoBoundsAtY(y);
    const stripeIdx = Math.floor((y - 94) / 4);
    const isIndigo = stripeIdx % 2 === 0;
    const isHem = y <= 96;
    const isBoatneckRim = y >= 145;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
        const qIn = Math.abs(dx / Math.max(2, rx - 1.5)) ** p + Math.abs(dz / Math.max(2, rz - 1.5)) ** p;
        if (qOut > 1.0 || qIn < 1.0) continue;

        // Wide boatneck opening at shoulder line
        if (y >= 145 && Math.abs(dx) < 8.5 && Math.abs(dz) < 7.2) continue;
        // Front notch for rope-laced placket
        if (y >= 142 && dz > 2 && Math.abs(dx) < 2.2) continue;

        // Carve clean armhole clearance on chest flanks for upper arms and shoulders
        if (y >= 114 && y <= 144 && Math.abs(dx) >= 17.5 && z >= -9 && z <= 6) continue;
        if (y >= 143 && y <= 144 && Math.abs(dx) >= 15.0 && z >= -7 && z <= 3) continue;

        const region = bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        if (dz > 6 && y >= 127 && y <= 143 && Math.abs(dx) <= 2.4) {
          const isLace = (y % 4 === 0) && Math.abs(dx) <= 1.2;
          const isEyelet = (y % 4 === 0) && Math.abs(dx) > 1.2 && Math.abs(dx) <= 2.4;
          if (isEyelet) {
            put(x, y, z, shadeBlock(pal.raw.brass, x, y, z, 0.09), 'brass', bone, region);
          } else if (isLace) {
            put(x, y, z, shadeBlock(pal.raw.rope, x, y, z, 0.08), 'silk', bone, region);
          } else {
            put(x, y, z, shadeBlock(pal.raw.indigoDeep, x, y, z, 0.08), 'fabric', bone, region);
          }
          continue;
        }

        if (isHem || isBoatneckRim) {
          put(x, y, z, shadeBlock(pal.raw.indigoDeep, x, y, z, 0.07), 'fabric', bone, region);
        } else {
          const base = isIndigo ? pal.raw.indigo : (dz < -2 ? pal.raw.ivoryShade : pal.raw.ivory);
          put(x, y, z, shadeBlock(base, x, y, z, 0.07), 'fabric', bone, region);
        }
      }
    }
  }

  // Contoured 3/4 rolled-cuff sleeves segmented onto shoulder / upperArm / forearm
  for (const sgn of [-1, 1]) {
    const isLeft = sgn < 0;
    const armBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const foreBone = isLeft ? 'forearm.L' : 'forearm.R';
    const shBone = isLeft ? 'shoulder.L' : 'shoulder.R';
    const armRegion = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const foreRegion = isLeft ? 'FOREARM_L' : 'FOREARM_R';

    // Top shoulder strap bridge strictly above shoulder bone (y=145..146) connecting torso to sleeve top
    for (let y = 144; y <= 146; y += 1) {
      for (let z = -6; z <= 3; z += 1) {
        const xStart = isLeft ? -22 : 16;
        const xEnd = isLeft ? -17 : 21;
        for (let x = xStart; x <= xEnd; x += 1) {
          if (y === 144 && Math.abs(x) < 20.5) continue;
          put(x, y, z, shadeBlock(pal.raw.indigo, x, y, z, 0.08), 'fabric', shBone, armRegion);
        }
      }
    }

    // Swept hollow superellipse 3/4 sleeve (y=144 down to y=104)
    for (let y = 104; y <= 140; y += 1) {
      const f = (144 - y) / 40;
      let sx = isLeft ? -22.8 - f * 7.0 : 21.8 + f * 7.0;
      let sz = -2.0 + (y < 116 ? ((116 - y) / 12) * 3.0 : 0);
      let rx = 7.4;
      let rz = 8.4;
      if (y <= 111) {
        const u = (111 - y) / 7;
        sx = isLeft ? -28.0 - u * 2.5 : 27.0 + u * 2.5;
        sz = -1.2 + u * 2.8;
        rx = 6.2;
        rz = 6.4;
      } else if (y >= 140) {
        rx = 6.2;
        rz = 7.4;
        sx = isLeft ? -22.8 : 21.8;
      }
      const isRolled = y <= 107;
      if (isRolled) {
        rx += 0.6;
        rz += 0.6;
      }
      const stripe = Math.floor((144 - y) / 4) % 2 === 0;
      const bone = y >= 112 ? armBone : foreBone;
      const region = y >= 112 ? armRegion : foreRegion;

      for (let a = 0; a < 56; a += 1) {
        const theta = (a / 56) * Math.PI * 2;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const sc = Math.sign(c) * Math.pow(Math.abs(c), 0.78);
        const ss = Math.sign(s) * Math.pow(Math.abs(s), 0.78);
        const px = Math.round(sx + sc * rx);
        const pz = Math.round(sz + ss * rz);
        // Keep inner armpit seam open toward torso wall
        if (y >= 116 && Math.abs(px) < 20) continue;
        if (y >= 136 && Math.abs(px) < 21 && pz >= -8 && pz <= 5) continue;
        const col = isRolled
          ? shadeBlock(pal.raw.indigoDeep, px, y, pz, 0.09)
          : shadeBlock(stripe ? pal.raw.indigo : pal.raw.ivory, px, y, pz, 0.08);
        put(px, y, pz, col, isRolled ? 'silk' : 'fabric', bone, region);
      }
    }
  }

  // Group voxels by bone
  const byBone = new Map();
  for (const v of voxMap.values()) {
    let arr = byBone.get(v.bone);
    if (!arr) {
      arr = [];
      byBone.set(v.bone, arr);
    }
    arr.push(v);
  }

  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }

  return {
    wearable: {
      id: SHIRT_ID,
      name: SHIRT_ID,
      voxelSizeMeters: VOX_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...voxMap.values()],
    pal,
  };
}

function voxelsToGrid(allVoxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const sampled = [];
  const seen = new Set();
  for (const v of allVoxels) {
    const sx = step > 1 ? Math.floor(v.x / step) : v.x;
    const sy = step > 1 ? Math.floor(v.y / step) : v.y;
    const sz = step > 1 ? Math.floor(v.z / step) : v.z;
    const k = `${sx},${sy},${sz}`;
    if (seen.has(k)) continue;
    seen.add(k);
    sampled.push({ x: sx, y: sy, z: sz, color: v.color, material: v.material });
    if (sx < minX) minX = sx;
    if (sy < minY) minY = sy;
    if (sz < minZ) minZ = sz;
    if (sx > maxX) maxX = sx;
    if (sy > maxY) maxY = sy;
    if (sz > maxZ) maxZ = sz;
  }

  const nx = Math.max(4, maxX - minX + 3);
  const ny = Math.max(4, maxY - minY + 3);
  const nz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: VOX_M * step,
    materialKeys: MATS,
  });
  for (const v of sampled) {
    const mIdx = Math.max(1, MATS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mIdx);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = generateWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = voxelsToGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(SHIRT_ID, grid, {
    lodLevel,
    id: SHIRT_ID,
    entryId: SHIRT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
