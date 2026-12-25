/**
 * @file src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_bedroll_lantern_ranger_pack_cape.js
 * Wave-27A Hero V3 Cloak (L4, cape): Bedroll Lantern Ranger Pack Cape.
 * Moss-green ranger cloak with rigid collar/yoke, strapped diagonal canvas bedroll,
 * right-shoulder iron crane bracket, glowing amber brass storm lantern, and rear cloth drape.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const RANGER_ID = 'c5_wrd_cloak_bedroll_lantern_ranger_pack_cape';
const VOXEL_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'fur', 'brass', 'emissive_rune']);
const DEFAULT_COLORS = Object.freeze({
  primary: 0x2f4f38,
  secondary: 0xbca67e,
  accent: 0xffc046,
  metal: 0xc99642,
  strap: 0x5c3c24,
  iron: 0x505862,
});

const CLOTH_META = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: RANGER_ID,
  entryId: RANGER_ID,
  label: 'Bedroll Lantern Ranger Pack Cape',
  labelZh: '捆扎睡袋风灯游侠行囊披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT13',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'strap']),
  expectedConnectedComponents: 1,
  clothPanel: CLOTH_META,
  clothParts: Object.freeze([
    Object.freeze({
      id: 'cape_drape',
      bone: 'chest',
      region: 'BACK',
      pinnedEdge: 'top',
      minClearanceM: 0.025,
    }),
  ]),
  sourceRefPath: 'src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_bedroll_lantern_ranger_pack_cape.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveRangerPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(d.primary, DEFAULT_COLORS.primary);
  const canvas = normalizeHexNumber(d.secondary, DEFAULT_COLORS.secondary);
  const amber = normalizeHexNumber(d.accent, DEFAULT_COLORS.accent);
  const brass = normalizeHexNumber(d.metal, DEFAULT_COLORS.metal);
  const strap = normalizeHexNumber(d.strap ?? d.leather, DEFAULT_COLORS.strap);
  const iron = DEFAULT_COLORS.iron;
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
    strap: hexNumberToString(strap),
    raw: {
      moss,
      mossDark: scaleLinearHex(moss, 0.72),
      mossDeep: scaleLinearHex(moss, 0.56),
      mossTrim: scaleLinearHex(moss, 0.86),
      canvas,
      canvasDark: scaleLinearHex(canvas, 0.76),
      canvasRim: scaleLinearHex(canvas, 0.62),
      amber,
      amberHot: 0xffe08a,
      brass,
      brassDark: scaleLinearHex(brass, 0.74),
      strap,
      strapDark: scaleLinearHex(strap, 0.68),
      iron,
      ironDark: scaleLinearHex(iron, 0.72),
      glass: 0xe6cfa0,
      lining: 0x3b4938,
    },
  };
}

function packRangerVoxels(raw) {
  const bucket = new Map();

  const put = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    const rec = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) rec.cloth = true;
    bucket.set(key, rec);
  };

  // 1. Rear cloth drape (bound to chest, BACK, cloth: true, strictly z <= -14)
  for (let y = 70; y <= 144; y += 1) {
    const drop = (144 - y) / 74;
    const halfW = 16 + drop * 8.5;
    const notchDepth = y < 78 ? Math.max(0, 78 - y) : 0;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      if (notchDepth > 0 && Math.abs(x + 0.5) < notchDepth * 1.15) continue;
      const nx = x / halfW;
      const pleat = Math.sin(x * 0.48) * (0.4 + drop * 0.9);
      const backCurve = -14 - drop * 4.5 + nx * nx * 2.2 - Math.max(0, pleat);
      const izOuter = Math.min(-14, Math.round(backCurve));
      const izInner = Math.min(-14, izOuter + 1);

      const isEdge = Math.abs(x) >= Math.floor(halfW) - 1;
      const isHem = y <= 73;
      const isTopYoke = y >= 136;

      if (isTopYoke) {
        const yokeCol = (y === 144 || y === 136) ? raw.strap : ((x + y) % 5 === 0 ? raw.mossDark : raw.moss);
        put(x, y, izOuter, yokeCol, 'fabric', 'chest', 'BACK', false);
        put(x, y, izInner, raw.lining, 'fabric', 'chest', 'BACK', false);
      } else {
        const outerCol = isHem
          ? raw.strap
          : (isEdge ? raw.mossDeep : ((Math.sin(x * 0.48) > 0.25) ? raw.mossTrim : raw.moss));
        const innerCol = isHem ? raw.strapDark : ((y % 4 === 0) ? raw.mossDeep : raw.mossDark);
        put(x, y, izOuter, outerCol, 'fabric', 'chest', 'BACK', true);
        if (izInner !== izOuter) {
          put(x, y, izInner, innerCol, 'fabric', 'chest', 'BACK', true);
        }
      }
    }
  }

  // 2. Rigid sculpted shoulder yoke drape connecting back over sloped shoulders to high collar (y >= 136)
  for (let y = 136; y <= 145; y += 1) {
    const f = (y - 136) / 9;
    for (let x = -21; x <= 20; x += 1) {
      const ax = Math.abs(x + 0.5);
      // Rear bridge from cloak yoke up over shoulder line
      if (ax <= 18 - f * 2) {
        put(x, y, -14, y === 145 ? raw.mossTrim : raw.mossDark, 'fabric', 'chest', 'BACK');
      }
      if (y === 145 && ax >= 9 && ax < 14) {
        for (let z = -14; z <= -9; z += 1) {
          put(x, y, z, raw.moss, 'fabric', 'chest', 'BACK');
        }
      }
    }
  }
  // Sloped draped shoulder mantle (peaks near z=-3, slopes gently down front/back and over outer deltoid)
  for (let x = -20; x <= 19; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 9) continue;
    const xDrop = ax > 14 ? ((ax - 14) / 6) * 2.2 : 0;
    const zMin = -14;
    const zMax = ax >= 14 ? 5 : (ax >= 11 ? 9 : 10);
    for (let z = zMin; z <= zMax; z += 1) {
      // Leave open neck cutout in middle (ax < 12.5, z in [-8, 5])
      if (ax < 12.5 && z > -9 && z < 6) continue;
      const zDist = Math.abs(z + 3);
      const zDrop = z > -3 ? Math.min(2.2, (z + 3) * 0.16) : Math.min(1.6, (-3 - z) * 0.12);
      const yTop = Math.round(146.4 - zDrop - xDrop);
      const isTrim = z === zMin || z === zMax || ax >= 18.5;
      const col = isTrim ? raw.strapDark : (zDist < 3 ? raw.mossTrim : raw.moss);
      put(x, yTop, z, col, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST');
      put(x, yTop - 1, z, z < -2 ? raw.mossDark : raw.moss, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST');
    }
  }
  // Back bridge connecting rear yoke (z=-14) to collar rear (z=-9) cleanly sloped
  for (let x = -12; x <= 11; x += 1) {
    for (let z = -14; z <= -9; z += 1) {
      const yTop = z <= -12 ? 145 : 146;
      put(x, yTop, z, z === -14 ? raw.strapDark : raw.mossDark, 'fabric', 'chest', 'BACK');
      put(x, yTop - 1, z, raw.mossDark, 'fabric', 'chest', 'BACK');
    }
  }

  // 3. Standing ranger collar around neck (y=146..152, 240-step 2-voxel-thick shell eliminating center-back seam)
  for (let y = 146; y <= 152; y += 1) {
    for (let a = 0; a < 240; a += 1) {
      const ang = (a / 240) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // Open front throat gap (sinA > 0 is front)
      if (sinA * 8.4 > 3.5 && Math.abs(cosA * 10.6) < 4.5) continue;
      const col = y === 152 ? raw.mossTrim : (y === 151 ? raw.strap : raw.mossDark);
      const mat = y === 152 ? 'fur' : 'fabric';
      for (const dr of [0, 0.9]) {
        const dx = cosA * (10.6 + dr);
        const dz = sinA * (8.4 + dr);
        const px = Math.round(dx - 0.5);
        const pz = Math.round(dz - 2.5);
        put(px, y, pz, col, mat, 'chest', pz < -3 ? 'BACK' : 'CHEST');
      }
    }
  }
  // Connect collar sides smoothly into sloped mantle
  for (const sgn of [-1, 1]) {
    const c1 = sgn < 0 ? -12 : 11;
    const c2 = sgn < 0 ? -13 : 12;
    for (let z = -9; z <= 5; z += 1) {
      put(c1, 146, z, raw.mossDark, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST');
      put(c2, 146, z, raw.moss, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST');
    }
  }

  // 4. Front chest strap and brass buckle connecting collar flaps (y=142..144, z=10..11)
  for (let x = -10; x <= 9; x += 1) {
    const isBuckle = x >= -2 && x <= 1;
    const isPin = x === 0;
    for (let y = 142; y <= 144; y += 1) {
      put(
        x,
        y,
        10,
        isPin ? raw.brassDark : (isBuckle ? raw.brass : raw.strap),
        isBuckle ? 'brass' : 'fabric',
        'chest',
        'CHEST',
      );
    }
  }
  // Connect front chest strap corners continuously back into over-shoulder yoke
  for (const sgn of [-1, 1]) {
    const sx = sgn < 0 ? -10 : 9;
    const sxIn = sgn < 0 ? -9 : 8;
    for (let z = 6; z <= 10; z += 1) {
      put(sx, 145, z, raw.strap, 'fabric', 'chest', 'CHEST');
      put(sxIn, 145, z, raw.moss, 'fabric', 'chest', 'CHEST');
    }
    put(sx, 144, 10, raw.strap, 'fabric', 'chest', 'CHEST');
    put(sxIn, 144, 10, raw.strapDark, 'fabric', 'chest', 'CHEST');
    for (let xx = 11; xx <= 14; xx += 1) {
      put(sgn < 0 ? -xx - 1 : xx, 145, 5, raw.strap, 'fabric', 'chest', 'CHEST');
    }
  }

  // 5. Diagonally lashed canvas bedroll strictly at y >= 130, z <= -14
  const rollLen = 30;
  for (let i = 0; i <= rollLen; i += 1) {
    const t = i / rollLen;
    const cx = -15 + t * 29;
    const cy = 142 - t * 6.5;
    const cz = -19.5;
    const isStrapBand = Math.abs(i - 8) <= 1 || Math.abs(i - 22) <= 1;
    const isEndCap = i === 0 || i === rollLen;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > 3.7) continue;
        const px = Math.round(cx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        if (py < 130 || pz > -14) continue;
        let col = raw.canvas;
        let mat = 'fabric';
        if (isStrapBand && d > 2.6) {
          col = (dy === 0 && dz < -2) ? raw.brass : raw.strap;
          mat = (dy === 0 && dz < -2) ? 'brass' : 'fabric';
        } else if (isEndCap) {
          col = d < 1.8 ? raw.canvasRim : raw.canvasDark;
        } else if ((Math.round(dy + dz) % 3) === 0) {
          col = raw.canvasDark;
        }
        put(px, py, pz, col, mat, 'chest', 'BACK');
      }
    }
    // Bridge straps straight into the cloak yoke at z = -14..-16
    if (isStrapBand) {
      for (let bz = -16; bz <= -14; bz += 1) {
        put(Math.round(cx), Math.round(cy), bz, raw.strapDark, 'fabric', 'chest', 'BACK');
      }
    }
  }

  // 6. Right-shoulder iron crane bracket & glowing amber brass storm lantern (z <= -14, y >= 132)
  for (let s = 0; s <= 18; s += 1) {
    const f = s / 18;
    const bx = Math.round(13 + f * 10);
    const by = Math.round(144 + Math.sin(f * Math.PI) * 7.5);
    const bz = Math.round(-15 - f * 5);
    put(bx, by, bz, s % 4 === 0 ? raw.ironDark : raw.iron, 'brass', 'chest', 'BACK');
    put(bx, by - 1, bz, raw.ironDark, 'brass', 'chest', 'BACK');
    put(bx, by, bz + 1, raw.ironDark, 'brass', 'chest', 'BACK');
    put(bx, by - 1, bz + 1, raw.iron, 'brass', 'chest', 'BACK');
  }
  const lx = 23;
  const lz = -20;
  // Lantern hanging chain link bridged solidly to crane tip
  put(lx, 145, lz, raw.iron, 'brass', 'chest', 'BACK');
  put(lx, 144, lz, raw.iron, 'brass', 'chest', 'BACK');
  put(lx, 143, lz, raw.ironDark, 'brass', 'chest', 'BACK');
  // Lantern brass cap
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.hypot(dx, dz) <= 2.3) {
        put(lx + dx, 142, lz + dz, raw.brassDark, 'brass', 'chest', 'BACK');
      }
    }
  }
  // Lantern glowing core & brass corner bars
  for (let y = 136; y <= 141; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dx, dz) > 2.5) continue;
        const corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
        if (corner) {
          put(lx + dx, y, lz + dz, raw.brass, 'brass', 'chest', 'BACK');
        } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
          const coreCol = (y === 138 || y === 139) ? raw.amberHot : raw.amber;
          put(lx + dx, y, lz + dz, coreCol, 'emissive_rune', 'chest', 'BACK');
        } else {
          put(lx + dx, y, lz + dz, raw.glass, 'emissive_rune', 'chest', 'BACK');
        }
      }
    }
  }
  // Lantern base
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.hypot(dx, dz) <= 2.5) {
        put(lx + dx, 135, lz + dz, (dx === 0 && dz === 0) ? raw.brass : raw.brassDark, 'brass', 'chest', 'BACK');
      }
    }
  }

  return Array.from(bucket.values());
}

function createWearable(opts) {
  const pal = resolveRangerPalette(opts);
  const all = packRangerVoxels(pal.raw);
  const byBone = new Map();
  for (const v of all) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }
  return {
    wearable: {
      id: RANGER_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    all,
    pal,
  };
}

function gridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 2;
  const sx = Math.max(8, maxX - minX + 1 + pad * 2);
  const sy = Math.max(8, maxY - minY + 1 + pad * 2);
  const sz = Math.max(8, maxZ - minZ + 1 + pad * 2);
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_LIST });
  const painters = new Map();
  const matIdx = new Map();
  MAT_LIST.forEach((k, i) => matIdx.set(k, i + 1));

  const stride = lodLevel >= 1 ? 2 : 1;
  for (const v of voxels) {
    if (stride > 1 && (((v.x - minX) & 1) || ((v.y - minY) & 1))) continue;
    const gx = v.x - minX + pad;
    const gy = v.y - minY + pad;
    const gz = v.z - minZ + pad;
    let p = painters.get(v.color);
    if (!p) {
      p = makeScaledPaint(v.material === 'brass' ? 'metal' : 'silk', v.color, VOXEL_M, { blendBase: 0.25 });
      painters.set(v.color, p);
    }
    grid.set(gx, gy, gz, p(gx, gy, gz), matIdx.get(v.material) || 1);
  }
  grid.pruneFloatingVoxels();
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, all, pal } = createWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = gridFromVoxels(all, lodLevel);
  const handle = buildCraftAssetHandle(RANGER_ID, grid, {
    lodLevel,
    id: RANGER_ID,
    entryId: RANGER_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
