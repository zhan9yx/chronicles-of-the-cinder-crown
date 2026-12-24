/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_heatguard_shirt.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L3): Forge Heatguard Shirt.
 * Heavy quilted smithing shirt with riveted front heat-shield apron, reinforced
 * shoulder yokes, rolled half-sleeves, thick collar ring, and waist cinch belt.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_wzone_forge_heatguard_shirt';
const VS_M = 0.01;
const OFFSET_M = 0.032;
const MAT_KEYS = Object.freeze(['fabric', 'forged_metal', 'iron']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Forge Heatguard Shirt',
  labelZh: '锻炉隔热护胸衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP_REGIONS,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveForgePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ember = normalizeHexNumber(src.primary, 0x623426);
  const apron = normalizeHexNumber(src.secondary, 0x3a261e);
  const plate = normalizeHexNumber(src.metal, 0x6c727a);
  const stitch = normalizeHexNumber(src.accent, 0x9c6238);
  return {
    primary: hexNumberToString(ember),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(stitch),
    metal: hexNumberToString(plate),
    ramps: {
      shirt: [
        scaleLinearHex(ember, 0.72),
        ember,
        scaleLinearHex(ember, 1.18),
        scaleLinearHex(ember, 0.86),
      ],
      apron: [
        scaleLinearHex(apron, 0.76),
        apron,
        scaleLinearHex(apron, 1.24),
        scaleLinearHex(apron, 0.90),
      ],
      plate: [
        scaleLinearHex(plate, 0.68),
        plate,
        scaleLinearHex(plate, 1.26),
        scaleLinearHex(plate, 0.84),
      ],
      stitch: [
        scaleLinearHex(stitch, 0.78),
        stitch,
        scaleLinearHex(stitch, 1.22),
      ],
    },
  };
}

function blockIdx(x, y, z, step, len) {
  const bx = Math.floor((x + 128) / step);
  const by = Math.floor((y + 128) / step);
  const bz = Math.floor((z + 128) / step);
  return Math.abs(bx * 7 + by * 13 + bz * 19) % len;
}

function forgeRegionForBone(bone, z) {
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'neck') return 'NECK';
  if (bone === 'upperArm.L' || bone === 'shoulder.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R' || bone === 'shoulder.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function superNorm(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / Math.max(1, rx)) ** p + (Math.abs(dz) / Math.max(1, rz)) ** p;
}

function forgeTorsoRadii(y) {
  if (y <= 98) return [19.4, 11.8, -1.0];
  if (y <= 115) {
    const t = (y - 99) / 16;
    return [18.4 + t * 1.4, 11.2 + t * 1.0, -1.0 + t * 0.4];
  }
  if (y <= 126) {
    const t = (y - 116) / 10;
    return [19.4 + t * 2.0, 11.8 + t * 1.6, -0.8 + t * 0.3];
  }
  if (y <= 136) {
    const t = (y - 126) / 10;
    return [21.4 - t * 1.4, 13.4 - t * 0.2, -0.5 - t * 0.5];
  }
  if (y <= 142) {
    const t = (y - 136) / 6;
    return [20.0 - t * 0.4, 13.2 - t * 0.8, -1.0 - t * 0.2];
  }
  if (y <= 146) {
    const t = (y - 142) / 4;
    return [19.6 - t * 5.0, 12.4 - t * 2.2, -1.2 - t * 0.5];
  }
  const t = (y - 146) / 4;
  return [14.6 - t * 4.4, 10.2 - t * 1.8, -1.7 - t * 0.8];
}

function assembleForgeShirt(opts) {
  const pal = resolveForgePalette(opts);
  const voxMap = new Map();

  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const region = forgeRegionForBone(bone, iz);
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Torso shell spanning waist/pelvis edge up to neck base collar (y=94..150)
  for (let y = 94; y <= 150; y += 1) {
    const [rx, rz, cz] = forgeTorsoRadii(y);
    const isCollar = y >= 147;
    const isWaistBelt = y >= 99 && y <= 103;
    const isYokeBand = y >= 138 && y <= 144;
    const bone = y <= 115 ? 'spine' : 'chest';
    const wall = isCollar ? 1.8 : 1.6;

    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(-rx - 2); x <= Math.ceil(rx + 2); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const outer = superNorm(dx, dz, rx, rz, 2.8);
        const inner = superNorm(dx, dz, rx - wall, rz - wall, 2.8);
        if (outer > 1.0 || inner < 1.0) continue;

        // Open neck ring at top
        if (y >= 148 && superNorm(dx, z + 2.5, 7.6, 6.2, 2.4) < 1.0) continue;
        // Clean armholes clearing upperArm (y=120..138) and shoulder (y=139..144)
        if (y >= 120 && y <= 144 && Math.abs(dx) >= (y >= 139 ? 15.0 : 16.5) && z >= -8 && z <= 5) continue;

        const frontMask = dz > 2.5;
        const chestGuard = frontMask && y >= 114 && y <= 138 && Math.abs(dx) <= 10.5;
        const rivet = chestGuard && (y === 116 || y === 136 || y === 126) && (Math.abs(x) === 8 || x === 0);
        const beltBuckle = isWaistBelt && dz > 6 && Math.abs(dx) <= 2.6;
        const yokeRivet = isYokeBand && (y === 140 || y === 143) && (Math.abs(x) === 11 || Math.abs(x) === 15);
        const quiltLine = !chestGuard && !isWaistBelt && !isCollar && (((x + y) % 6 === 0) || ((x - y + 200) % 6 === 0));

        let color;
        let material = 'fabric';
        if (rivet || beltBuckle || yokeRivet) {
          color = pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)];
          material = beltBuckle ? 'forged_metal' : 'iron';
        } else if (chestGuard || isWaistBelt || isYokeBand) {
          color = pal.ramps.apron[blockIdx(x, y, z, 3, pal.ramps.apron.length)];
          material = 'fabric';
        } else if (isCollar) {
          color = pal.ramps.apron[blockIdx(x, y, z, 2, pal.ramps.apron.length)];
          material = 'fabric';
        } else if (quiltLine) {
          color = pal.ramps.stitch[blockIdx(x, y, z, 3, pal.ramps.stitch.length)];
          material = 'fabric';
        } else {
          color = pal.ramps.shirt[blockIdx(x, y, z, 3, pal.ramps.shirt.length)];
          material = 'fabric';
        }
        put(x, y, z, color, material, bone);
      }
    }
  }

  // Raised front heat-shield bib plate relief & central rivet ridge
  for (let y = 115; y <= 137; y += 1) {
    const hw = y >= 133 ? 9 : 10;
    for (let x = -hw; x <= hw; x += 1) {
      const zFace = y >= 122 && y <= 134 ? 13 : 12;
      const border = Math.abs(x) === hw || y === 115 || y === 137;
      const seam = Math.abs(x) === 4 && (y % 4 === 0);
      const col = border
        ? pal.ramps.plate[blockIdx(x, y, zFace, 2, pal.ramps.plate.length)]
        : (seam
          ? pal.ramps.stitch[blockIdx(x, y, zFace, 2, pal.ramps.stitch.length)]
          : pal.ramps.apron[blockIdx(x, y, zFace, 3, pal.ramps.apron.length)]);
      const mat = border ? 'forged_metal' : 'fabric';
      put(x, y, zFace, col, mat, y <= 115 ? 'spine' : 'chest');
    }
  }

  // Rolled half-sleeves on shoulder + upperArm (y=123..146)
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const armBone = side < 0 ? 'upperArm.L' : 'upperArm.R';

    // Rounded sculpted shoulder cap dome bridging chest yoke (y=146) continuously into upper sleeve (y=139)
    for (let y = 139; y <= 146; y += 1) {
      const f = (146 - y) / 7;
      const sx = side < 0 ? (-18.6 - f * 4.4) : (17.6 + f * 4.4);
      const sz = -1.6;
      const rx = 7.0 + Math.sin(f * Math.PI * 0.5) * 1.4;
      const rz = 8.4 + Math.sin(f * Math.PI * 0.5) * 1.2;
      const isTopCap = y >= 144;
      for (let z = Math.floor(sz - rz - 1); z <= Math.ceil(sz + rz + 1); z += 1) {
        for (let x = Math.floor(sx - rx - 1); x <= Math.ceil(sx + rx + 1); x += 1) {
          if (side < 0 ? x > -14 : x < 13) continue;
          const dx = x - sx;
          const dz = z - sz;
          const outer = superNorm(dx, dz, rx, rz, 2.5);
          if (outer > 1.0) continue;
          const inner = superNorm(dx, dz, Math.max(1.5, rx - 1.8), Math.max(1.5, rz - 1.8), 2.5);
          if (!isTopCap && inner < 1.0) continue;
          const isTrim = y >= 145 && (Math.abs(x) === 20 || Math.abs(x) === 21);
          const col = isTrim
            ? pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)]
            : pal.ramps.apron[blockIdx(x, y, z, 3, pal.ramps.apron.length)];
          put(x, y, z, col, isTrim ? 'forged_metal' : 'fabric', y >= 143 ? shBone : armBone);
        }
      }
    }

    // Hollow superellipse short sleeve with rolled cuff ring around upperArm
    for (let y = 123; y <= 140; y += 1) {
      const t = (140 - y) / 17;
      const cxL = -23.0 - t * 2.6;
      const cx = side < 0 ? cxL : (-1 - cxL);
      const cz = -1.6 - t * 0.8;
      const isRolledCuff = y <= 126;
      const rx = isRolledCuff ? 7.8 : 7.3;
      const rz = isRolledCuff ? 9.2 : 9.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if (side < 0 && x > -19) continue;
          if (side > 0 && x < 18) continue;
          const outer = superNorm(dx, dz, rx, rz, 2.8);
          const inner = superNorm(dx, dz, rx - 1.5, rz - 1.5, 2.8);
          if (outer > 1.0 || inner < 1.0) continue;
          const isStripe = y === 127;
          const col = isRolledCuff
            ? pal.ramps.apron[blockIdx(x, y, z, 2, pal.ramps.apron.length)]
            : (isStripe
              ? pal.ramps.stitch[blockIdx(x, y, z, 2, pal.ramps.stitch.length)]
              : pal.ramps.shirt[blockIdx(x, y, z, 3, pal.ramps.shirt.length)]);
          put(x, y, z, col, 'fabric', armBone);
        }
      }
    }

    // Continuous tapered forearm sleeve connecting upper sleeve (y=123) to wrist cuffs (y=104..111)
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    for (let y = 112; y <= 123; y += 1) {
      const f = (123 - y) / 11;
      const cx0 = side < 0 ? -25.6 : 24.6;
      const cx1 = side < 0 ? -27.8 : 26.8;
      const fxC = cx0 + (cx1 - cx0) * f;
      const fzC = -2.4 + (-1.2 - (-2.4)) * f;
      const rx = 7.4 + (6.9 - 7.4) * f;
      const rz = 8.4 + (7.3 - 8.4) * f;
      const segBone = y >= 118 ? armBone : faBone;
      for (let z = Math.floor(fzC - rz - 1); z <= Math.ceil(fzC + rz + 1); z += 1) {
        for (let x = Math.floor(fxC - rx - 1); x <= Math.ceil(fxC + rx + 1); x += 1) {
          const dx = x - fxC;
          const dz = z - fzC;
          const outer = superNorm(dx, dz, rx, rz, 2.6);
          const inner = superNorm(dx, dz, Math.max(1.5, rx - 1.6), Math.max(1.5, rz - 1.6), 2.6);
          if (outer > 1.0 || inner < 1.0) continue;
          const isSeam = y === 117 || y === 122;
          const col = isSeam
            ? pal.ramps.stitch[blockIdx(x, y, z, 2, pal.ramps.stitch.length)]
            : pal.ramps.shirt[blockIdx(x, y, z, 3, pal.ramps.shirt.length)];
          put(x, y, z, col, 'fabric', segBone);
        }
      }
    }

    // Rolled forge wrist cuffs on forearm.L/R joined seamlessly to forearm sleeve
    for (let y = 104; y <= 111; y += 1) {
      const f = (111 - y) / 7;
      const fxC = side < 0 ? (-27.8 - f * 2.2) : (26.8 + f * 2.2);
      const fzC = -1.2 + f * 2.4;
      const rx = 7.1;
      const rz = 7.5;
      for (let z = Math.floor(fzC - rz - 1); z <= Math.ceil(fzC + rz + 1); z += 1) {
        for (let x = Math.floor(fxC - rx - 1); x <= Math.ceil(fxC + rx + 1); x += 1) {
          const dx = x - fxC;
          const dz = z - fzC;
          const outer = superNorm(dx, dz, rx, rz, 2.6);
          const inner = superNorm(dx, dz, Math.max(1.5, rx - 1.6), Math.max(1.5, rz - 1.6), 2.6);
          if (outer > 1.0 || inner < 1.0) continue;
          const isTrim = y === 104 || y === 111;
          put(
            x, y, z,
            isTrim ? pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)] : pal.ramps.apron[blockIdx(x, y, z, 3, pal.ramps.apron.length)],
            isTrim ? 'forged_metal' : 'fabric',
            faBone,
          );
        }
      }
    }
  }

  // Group into wearableParts by bone
  const byBone = new Map();
  for (const v of voxMap.values()) {
    let list = byBone.get(v.bone);
    if (!list) {
      list = [];
      byBone.set(v.bone, list);
    }
    list.push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }

  const wearable = {
    id: ITEM_ID,
    name: 'Forge Heatguard Shirt',
    voxelSizeMeters: VS_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
  return { wearable, pal, allVoxels: [...voxMap.values()] };
}

function buildGridFromVoxels(allVoxels, lodLevel) {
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
  const matIndex = new Map();
  MAT_KEYS.forEach((m, i) => matIndex.set(m, i + 1));

  if (lodLevel >= 1) {
    const sx = Math.max(1, Math.ceil((maxX - minX + 1) / 2) + 2);
    const sy = Math.max(1, Math.ceil((maxY - minY + 1) / 2) + 2);
    const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / 2) + 2);
    const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS_M * 2, materialKeys: MAT_KEYS });
    for (const v of allVoxels) {
      const gx = Math.floor((v.x - minX) / 2) + 1;
      const gy = Math.floor((v.y - minY) / 2) + 1;
      const gz = Math.floor((v.z - minZ) / 2) + 1;
      g.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
    }
    return g;
  }

  const sx = Math.max(1, maxX - minX + 3);
  const sy = Math.max(1, maxY - minY + 3);
  const sz = Math.max(1, maxZ - minZ + 3);
  const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS_M, materialKeys: MAT_KEYS });
  for (const v of allVoxels) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIndex.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, allVoxels } = assembleForgeShirt(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGridFromVoxels(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, g, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
