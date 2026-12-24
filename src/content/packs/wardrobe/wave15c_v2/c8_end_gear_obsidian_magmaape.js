/**
 * @file src/content/packs/wardrobe/wave15c_v2/c8_end_gear_obsidian_magmaape.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Obsidian Magma-Ape Heavy Cuirass.
 * Heavy volcanic obsidian plate cuirass with glowing magma chest ribs, terraced
 * basalt shoulder pauldrons, open lined gorget, segmented faulds, and banded sleeves.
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

const ITEM_ID = 'c8_end_gear_obsidian_magmaape';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['forged_metal', 'stone', 'emissive_rune', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Obsidian Magma-Ape Heavy Cuirass',
  labelZh: '黑曜重战衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMagmaPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(s.primary, 0x201d24);
  const basalt = normalizeHexNumber(s.secondary, 0x3e3740);
  const magma = normalizeHexNumber(s.accent, 0xff5a1f);
  const bronze = normalizeHexNumber(s.metal, 0xc2803a);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(basalt),
    accent: hexNumberToString(magma),
    metal: hexNumberToString(bronze),
    swatches: {
      obsDark: scaleLinearHex(obsidian, 0.78),
      obsMid: obsidian,
      obsLit: scaleLinearHex(obsidian, 1.32),
      basDark: scaleLinearHex(basalt, 0.80),
      basMid: basalt,
      basLit: scaleLinearHex(basalt, 1.24),
      magmaCore: 0xffd268,
      magmaHot: 0xff8228,
      magmaMid: magma,
      magmaDeep: scaleLinearHex(magma, 0.65),
      brzDark: scaleLinearHex(bronze, 0.75),
      brzMid: bronze,
      brzBright: scaleLinearHex(bronze, 1.25),
      lining: 0x4b2a1e,
      liningShade: 0x361d14,
    },
  };
}

function jitterTone(baseHex, x, y, z, step) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 5;
  const mul = 1 + (h - 2) * step;
  return scaleLinearHex(baseHex, mul);
}

function carveWearableCuirass(options) {
  const pal = resolveMagmaPalette(options);
  const sw = pal.swatches;
  const placed = new Map();

  const setVox = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (bone === 'spine' && iy <= 94 && iz >= 6 && Math.abs(ix) >= 5 && Math.abs(ix) <= 17) return;
    if (bone === 'chest' && iy >= 126 && iy <= 133 && iz >= 6 && Math.abs(ix) >= 21) return;
    placed.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const cx = -0.5;
  const cz = -0.5;

  // 1) Pelvis fauld plates (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const tierOffset = (y % 4 === 0) ? 0.5 : 0;
    const outerX = 20.3 + tierOffset;
    const outerZ = 13.0 + tierOffset * 0.6;
    const innerX = 18.2;
    const innerZ = 11.2;
    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / outerX) ** 2 + (dz / outerZ) ** 2;
        const qi = (dx / innerX) ** 2 + (dz / innerZ) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isBelt = y >= 96;
        const isBeltBuckle = isBelt && dz > 8 && Math.abs(dx) <= 3.5;
        const isHem = y === 88 || (y === 93 && dz > 3);
        const isSplit = dz > 3 && y <= 92;
        if (isSplit) continue;

        if (isBeltBuckle) {
          setVox(x, y, z, Math.abs(dx) <= 1.2 && y === 97 ? sw.magmaCore : sw.brzBright, Math.abs(dx) <= 1.2 && y === 97 ? 'emissive_rune' : 'brass', 'spine', 'ABDOMEN');
        } else if (isBelt || isHem) {
          setVox(x, y, z, y === 98 ? sw.brzDark : sw.brzMid, 'brass', 'spine', 'ABDOMEN');
        } else if (y === 92 && (Math.abs(dx) % 5 < 2)) {
          setVox(x, y, z, sw.magmaDeep, 'emissive_rune', 'spine', 'ABDOMEN');
        } else {
          const panel = ((Math.floor((dx + 25) / 5) + Math.floor(y / 4)) % 2) === 0;
          const col = panel ? jitterTone(sw.obsMid, x, y, z, 0.04) : jitterTone(sw.basMid, x, y, z, 0.04);
          setVox(x, y, z, col, panel ? 'forged_metal' : 'stone', 'spine', 'ABDOMEN');
        }
      }
    }
  }

  // 2) Spine segmented abdominal armor (y=99..115)
  for (let y = 99; y <= 115; y += 1) {
    const t = (y - 99) / 16;
    const outerX = 19.2 + t * 1.4;
    const outerZ = 12.2 + t * 1.2;
    const innerX = 17.0 + t * 0.9;
    const innerZ = 10.6 + t * 0.6;
    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / outerX) ** 2 + (dz / outerZ) ** 2;
        const qi = (dx / innerX) ** 2 + (dz / innerZ) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const vRib = dz > 5 && Math.abs(Math.abs(dx) - (y - 96) * 0.65) <= 1.1;
        const dorsalSpine = dz < -8 && Math.abs(dx) <= 1.4 && (y % 3 !== 0);
        const seam = (y === 104 || y === 110);
        if (vRib || dorsalSpine) {
          setVox(x, y, z, Math.abs(dx) < 2.2 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', 'spine', 'ABDOMEN');
        } else if (seam) {
          setVox(x, y, z, sw.brzDark, 'brass', 'spine', 'ABDOMEN');
        } else if (qi < 1.14) {
          setVox(x, y, z, sw.liningShade, 'forged_metal', 'spine', 'ABDOMEN');
        } else {
          const isObs = (Math.floor(y / 3) + Math.floor(Math.abs(dx) / 4)) % 2 === 0;
          setVox(x, y, z, isObs ? sw.obsDark : sw.basDark, isObs ? 'forged_metal' : 'stone', 'spine', 'ABDOMEN');
        }
      }
    }
  }

  // 3) Chest heavy obsidian cuirass with open lined collar & magma ribs (y=116..146)
  for (let y = 116; y <= 146; y += 1) {
    const f = (y - 116) / 30;
    const bulge = Math.sin(Math.min(1, f * 1.15) * Math.PI) * 2.4;
    let outerX = 22.8 + bulge;
    let outerZ = 14.8 + bulge * 0.7;
    let innerX = 20.6 + (y >= 122 && y <= 136 ? 1.8 : 0.6);
    let innerZ = 12.6 + (y >= 123 && y <= 136 ? 1.3 : 0.5);

    if (y >= 140) {
      const cf = (y - 140) / 6;
      outerX = 23.2 - cf * 6.0;
      outerZ = 15.2 - cf * 3.4;
      innerX = Math.max(13.0, 20.6 - cf * 6.0);
      innerZ = Math.max(9.6, 12.8 - cf * 3.2);
    }

    for (let z = -18; z <= 17; z += 1) {
      for (let x = -26; x <= 25; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / outerX) ** 2 + (dz / outerZ) ** 2;
        const qi = (dx / innerX) ** 2 + (dz / innerZ) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front V-notch at collar
        if (y >= 141 && dz > 2 && Math.abs(dx) < (y - 139) * 1.15) continue;
        // Wide armhole clearance window for upper arms
        if (y >= 116 && y <= 144 && Math.abs(dx) > 15.5 && dz > -10 && dz < 7) continue;

        const region = dz >= -1 ? 'CHEST' : 'BACK';
        const isCollarRim = y >= 145;
        const isLining = y >= 140 && qi < 1.18;
        const chestHeart = dz > 8 && Math.hypot(dx, y - 130) <= 3.1;
        const chestFissure = dz > 7 && y >= 119 && y <= 140 && (
          Math.abs(Math.abs(dx) - (y - 122) * 0.58) <= 1.05 ||
          (y === 127 && Math.abs(dx) <= 11) ||
          (y === 134 && Math.abs(dx) <= 13)
        );
        const backFissure = dz < -10 && y >= 118 && y <= 140 && (
          Math.abs(dx - Math.sin(y * 0.32) * 3.2) <= 1.15 ||
          (Math.abs(dx) >= 4 && Math.abs(dx) <= 11 && Math.abs(Math.abs(dx) - (142 - y) * 0.45) <= 0.9)
        );

        if (isCollarRim) {
          setVox(x, y, z, dz > 0 ? sw.brzBright : sw.brzMid, 'brass', 'chest', region);
        } else if (isLining) {
          setVox(x, y, z, sw.lining, 'forged_metal', 'chest', region);
        } else if (chestHeart) {
          const core = Math.hypot(dx, y - 130) <= 1.6;
          setVox(x, y, z, core ? sw.magmaCore : sw.magmaHot, 'emissive_rune', 'chest', region);
        } else if (chestFissure || backFissure) {
          setVox(x, y, z, y % 2 === 0 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', 'chest', region);
        } else if (y === 116) {
          setVox(x, y, z, sw.brzMid, 'brass', 'chest', region);
        } else {
          const facet = ((Math.floor((dx + 30) / 3) + Math.floor(y / 3)) % 2) === 0;
          const base = facet ? sw.obsLit : sw.basMid;
          setVox(x, y, z, jitterTone(base, x, y, z, 0.05), facet ? 'forged_metal' : 'stone', 'chest', region);
        }
      }
    }
  }

  // 4) Terraced volcanic pauldrons on shoulder.L / shoulder.R (clear of shoulder & upperArm bounds)
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const bone = side === 'L' ? 'shoulder.L' : 'shoulder.R';
    const region = side === 'L' ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let tier = 0; tier < 3; tier += 1) {
      const yMin = 146 + tier * 2;
      const yMax = 149 + tier * 2;
      const centerX = cx + sgn * (22.5 + tier * 1.6);
      const radX = 5.4 - tier * 0.5;
      const radZ = 7.4 - tier * 0.8;
      for (let y = yMin; y <= yMax; y += 1) {
        for (let dz = -Math.ceil(radZ); dz <= Math.ceil(radZ); dz += 1) {
          for (let dx = -Math.ceil(radX); dx <= Math.ceil(radX); dx += 1) {
            const gx = Math.round(centerX + dx);
            const gz = Math.round(cz + dz);
            const d2 = (dx / radX) ** 2 + (dz / radZ) ** 2;
            if (d2 > 1.0 || d2 < 0.25) continue;

            const isEdge = d2 > 0.72;
            if (isEdge && y === yMin) {
              setVox(gx, y, gz, sw.magmaMid, 'emissive_rune', bone, region);
            } else if (tier === 2 && Math.abs(dz) <= 1 && dx * sgn >= 0) {
              setVox(gx, y, gz, sw.brzBright, 'brass', bone, region);
            } else {
              const col = tier === 1 ? sw.basLit : sw.obsMid;
              setVox(gx, y, gz, col, tier === 1 ? 'stone' : 'forged_metal', bone, region);
            }
          }
        }
      }
    }
    // Bridge shoulder dome inward to chest collar ridge above shoulder/chest bones for 26-connectivity
    for (let bxOff = 14; bxOff <= 20; bxOff += 1) {
      const bx = Math.round(cx + sgn * bxOff);
      setVox(bx, 146, -2, sw.brzDark, 'brass', bone, region);
      setVox(bx, 146, -1, sw.obsDark, 'forged_metal', bone, region);
      setVox(bx, 147, -2, sw.obsMid, 'forged_metal', bone, region);
    }
    // Connect pauldron down to upperArm cuff outer rim (lower half moves with upperArm)
    const armBone = side === 'L' ? 'upperArm.L' : 'upperArm.R';
    for (let y = 142; y <= 146; y += 1) {
      const dx = Math.round(cx + sgn * 28);
      const bUse = y <= 143 ? armBone : bone;
      setVox(dx, y, -2, sw.brzDark, 'brass', bUse, region);
      setVox(dx, y, -1, sw.obsDark, 'forged_metal', bUse, region);
    }
  }

  // 5) Upper arm armored sleeves (y=112..142) - centered per bone height envelope
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const bone = side === 'L' ? 'upperArm.L' : 'upperArm.R';
    const region = side === 'L' ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 112; y <= 142; y += 1) {
      const f = (142 - y) / 30;
      const ax = side === 'L' ? (-23.2 - f * 4.0) : (22.2 + f * 4.0);
      const az = -2.0;
      const outerR = 8.4 - f * 0.2;
      const innerR = 7.0;
      for (let gz = Math.floor(az - outerR - 1); gz <= Math.ceil(az + outerR + 1); gz += 1) {
        for (let gx = Math.floor(ax - outerR - 1); gx <= Math.ceil(ax + outerR + 1); gx += 1) {
          const rx = gx - ax;
          const rz = gz - az;
          const d = Math.hypot(rx, rz);
          if (d > outerR || d < innerR) continue;
          // Ensure clearance from torso side and shoulder cap
          if (y >= 118 && y <= 142 && sgn * gx < 22.5 && gz > -9 && gz < 6) continue;
          const isBand = y === 112 || y === 127 || y === 142;
          const isMagmaStripe = !isBand && Math.abs(rx - sgn * 6.5) <= 1.4 && y >= 117 && y <= 137;
          if (isBand) {
            setVox(gx, y, gz, sw.brzMid, 'brass', bone, region);
          } else if (isMagmaStripe) {
            setVox(gx, y, gz, y % 3 === 0 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', bone, region);
          } else {
            const panel = (Math.floor(y / 4) % 2) === 0;
            setVox(gx, y, gz, panel ? sw.obsMid : sw.basMid, panel ? 'forged_metal' : 'stone', bone, region);
          }
        }
      }
    }
  }

  // 6) Forearm battle bracers (y=96..111)
  for (const side of ['L', 'R']) {
    const bone = side === 'L' ? 'forearm.L' : 'forearm.R';
    const region = side === 'L' ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 96; y <= 111; y += 1) {
      const f = (111 - y) / 15;
      const fx = side === 'L' ? (-27.8 - f * 3.0) : (26.8 + f * 3.0);
      const fz = -1.5 + f * 4.5;
      const outerR = 6.9 - f * 0.2;
      const innerR = 5.7;
      for (let gz = Math.floor(fz - outerR - 1); gz <= Math.ceil(fz + outerR + 1); gz += 1) {
        for (let gx = Math.floor(fx - outerR - 1); gx <= Math.ceil(fx + outerR + 1); gx += 1) {
          const d = Math.hypot(gx - fx, gz - fz);
          if (d > outerR || d < innerR) continue;
          const isTrim = y === 96 || y === 111;
          const isVein = y >= 100 && y <= 107 && Math.abs(gz - fz) <= 0.8 && (side === 'L' ? gx < fx : gx > fx);
          if (isTrim) {
            setVox(gx, y, gz, sw.brzBright, 'brass', bone, region);
          } else if (isVein) {
            setVox(gx, y, gz, sw.magmaHot, 'emissive_rune', bone, region);
          } else {
            setVox(gx, y, gz, y % 2 === 0 ? sw.obsDark : sw.basDark, y % 2 === 0 ? 'forged_metal' : 'stone', bone, region);
          }
        }
      }
    }
  }

  // Group into wearableParts by bone
  const byBone = new Map();
  for (const v of placed.values()) {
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
    pal,
    wearable: {
      id: ITEM_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...placed.values()],
  };
}

function buildDisplayGrid(allVoxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const ox = 2 - minX;
  const oy = 2 - minY;
  const oz = 2 - minZ;
  const matIdx = new Map();
  for (let i = 0; i < MAT_KEYS.length; i += 1) matIdx.set(MAT_KEYS[i], i + 1);

  if (lodLevel >= 1) {
    const sx = Math.max(8, Math.ceil((maxX - minX + 5) / 2) + 2);
    const sy = Math.max(8, Math.ceil((maxY - minY + 5) / 2) + 2);
    const sz = Math.max(8, Math.ceil((maxZ - minZ + 5) / 2) + 2);
    const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M * 2, materialKeys: MAT_KEYS });
    for (const v of allVoxels) {
      if (((v.x & 1) !== 0) || ((v.y & 1) !== 0)) continue;
      const gx = Math.floor((v.x + ox) / 2);
      const gy = Math.floor((v.y + oy) / 2);
      const gz = Math.floor((v.z + oz) / 2);
      if (gx >= 0 && gx < sx && gy >= 0 && gy < sy && gz >= 0 && gz < sz) {
        grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
      }
    }
    return grid;
  }

  const sx = maxX - minX + 5;
  const sy = maxY - minY + 5;
  const sz = maxZ - minZ + 5;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of allVoxels) {
    grid.set(v.x + ox, v.y + oy, v.z + oz, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = carveWearableCuirass(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildDisplayGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
