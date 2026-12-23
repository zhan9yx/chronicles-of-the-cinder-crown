/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_cape_goldthread_star.js
 * Wave-27A V3 Wearable Cloak (G-OPT13, L4): Goldthread Star Sovereign Cape.
 * Imperial crimson brocade cape with wide scalloped royal ivory-and-gold shoulder yoke,
 * twin sun-medallion clasps, radiant 8-pointed goldthread star emblem, and ivory silk lining.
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

const STAR_ID = 'c9_sig_cape_goldthread_star';
const PIXEL_M = 0.01;
const STAR_MATS = Object.freeze(['silk', 'brass', 'fabric', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: STAR_ID,
  entryId: STAR_ID,
  label: 'Goldthread Star Sovereign Cape',
  labelZh: '金线星辰华贵披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.064,
  clearanceM: 0.064,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: PIXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([{ id: 'goldthread_star_brocade_drape', pinnedEdge: 'top', minClearanceM: 0.025 }]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function royalPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8a1a26);
  const ivory = normalizeHexNumber(s.secondary, 0xede5d2);
  const gold = normalizeHexNumber(s.metal, 0xedb942);
  const starGlow = normalizeHexNumber(s.accent, 0xffe488);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(starGlow),
    metal: hexNumberToString(gold),
    shades: {
      crimHi: scaleLinearHex(crimson, 1.24),
      crimMid: crimson,
      crimFold: scaleLinearHex(crimson, 0.72),
      crimDeep: scaleLinearHex(crimson, 0.54),
      ivoryHi: 0xf7f1e3,
      ivoryMid: ivory,
      ivoryWarm: scaleLinearHex(ivory, 0.88),
      goldHi: 0xffd56e,
      goldMid: gold,
      goldDark: scaleLinearHex(gold, 0.72),
      glowCore: 0xfff3b8,
      glowMid: starGlow,
    },
  };
}

function insideStarRay(dx, dy, outerR) {
  const dist = Math.hypot(dx, dy);
  if (dist > outerR) return false;
  if (dist <= 3.0) return true;
  const angle = Math.atan2(dy, dx);
  const lobe = Math.abs(Math.cos(angle * 4));
  const threshold = 4.0 + Math.pow(lobe, 2.8) * (outerR - 4.0);
  return dist <= threshold;
}

function weaveSovereignCape(options) {
  const pal = royalPalette(options);
  const sh = pal.shades;
  const voxMap = new Map();

  const plot = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const item = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (cloth) item.cloth = true;
    voxMap.set(`${ix},${iy},${iz}`, item);
  };

  const center = -0.5;

  // 1) Wide scalloped royal ivory-and-gold shoulder mantle/yoke (y=145..151)
  for (let y = 145; y <= 151; y += 1) {
    const t = (151 - y) / 6;
    const rx = 16.0 + t * 10.0;
    const rz = 12.0 + t * 4.5;
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -27; x <= 26; x += 1) {
        const dx = x - center;
        const dz = z + 1.5;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(10.5, rx - 3.2)) ** 2 + (dz / Math.max(8.2, rz - 3.2)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        if (dz > 5 && y < 146 && Math.abs(dx) < 5.5) continue;

        const ang = Math.atan2(dz, dx);
        const scallopEdge = y === 145 && (Math.sin(ang * 8) > 0.3);
        const rim = y === 151 || y === 145;
        const bone = Math.abs(dx) >= 20 && y >= 146 ? (dx < 0 ? 'shoulder.L' : 'shoulder.R') : 'chest';
        const region = bone === 'chest' ? (dz >= -0.5 ? 'CHEST' : 'BACK') : (dx < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R');

        if (rim || scallopEdge) {
          plot(x, y, z, y === 151 ? sh.goldHi : sh.goldMid, 'brass', bone, region);
        } else {
          const brocade = ((Math.abs(x) + y) % 4 === 0);
          plot(x, y, z, brocade ? sh.ivoryWarm : sh.ivoryHi, 'silk', bone, region);
        }
      }
    }
  }
  // Connect back of rigid yoke down to rear drape top (y=140..145, z=-15..-14)
  for (let y = 140; y <= 145; y += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      plot(center + dx, y, -14, sh.ivoryHi, 'fabric', 'chest', 'BACK');
      plot(center + dx, y, -15, sh.goldMid, 'brass', 'chest', 'BACK');
    }
  }

  // 2) Twin sun-medallion front clasps linked by golden gorget bar (y=144..148)
  for (let dx = -8; dx <= 8; dx += 1) {
    const isMedallion = Math.abs(Math.abs(dx) - 6) <= 2;
    for (let dy = -2; dy <= 2; dy += 1) {
      if (!isMedallion && Math.abs(dy) > 0) continue;
      const py = 146 + dy;
      const pz = 12;
      const core = isMedallion && dy === 0 && Math.abs(Math.abs(dx) - 6) <= 1;
      plot(center + dx, py, pz, core ? sh.glowCore : (dy === 0 ? sh.goldHi : sh.goldMid), core ? 'emissive_rune' : 'brass', 'chest', 'CHEST');
      plot(center + dx, py, pz - 1, sh.goldDark, 'brass', 'chest', 'CHEST');
    }
  }

  // 3) Grand sweeping crimson brocade cape with 8-pointed goldthread star (y=66..142, z <= -14)
  for (let y = 66; y <= 142; y += 1) {
    const f = (142 - y) / 76;
    const halfW = 18.0 + f * 12.0;
    const isCloth = y <= 139;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const zCurve = Math.min(-14, Math.round(-15.5 - f * 5.2 + nx * nx * 2.5));
      const inBigStar = insideStarRay(dx, y - 102, 13.5);
      const inSmallStarL = Math.hypot(dx + 14, y - 82) <= 3.0 && (Math.abs(dx + 14) <= 1 || Math.abs(y - 82) <= 1 || Math.abs(dx + 14) === Math.abs(y - 82));
      const inSmallStarR = Math.hypot(dx - 14, y - 82) <= 3.0 && (Math.abs(dx - 14) <= 1 || Math.abs(y - 82) <= 1 || Math.abs(dx - 14) === Math.abs(y - 82));
      const isBorder = y <= 69 || Math.abs(Math.abs(dx) - halfW) <= 2.1;
      const isSubBorder = !isBorder && (y === 70 || Math.abs(Math.abs(dx) - (halfW - 2.6)) <= 0.8);

      // Outer crimson brocade layer
      const zOut = zCurve - 1;
      if (inBigStar) {
        const starDist = Math.hypot(dx, y - 102);
        if (starDist <= 2.2) {
          plot(center + dx, y, zOut, sh.glowCore, 'emissive_rune', 'chest', 'BACK', isCloth);
        } else if (starDist <= 4.0) {
          plot(center + dx, y, zOut, sh.glowMid, 'emissive_rune', 'chest', 'BACK', isCloth);
        } else {
          plot(center + dx, y, zOut, starDist > 9.5 ? sh.goldHi : sh.goldMid, 'brass', 'chest', 'BACK', isCloth);
        }
      } else if (inSmallStarL || inSmallStarR) {
        plot(center + dx, y, zOut, sh.glowMid, 'emissive_rune', 'chest', 'BACK', isCloth);
      } else if (isBorder) {
        plot(center + dx, y, zOut, y <= 67 ? sh.goldDark : sh.goldHi, 'brass', 'chest', 'BACK', isCloth);
      } else if (isSubBorder) {
        plot(center + dx, y, zOut, sh.goldDark, 'brass', 'chest', 'BACK', isCloth);
      } else {
        const foldBand = Math.abs(dx) % 6;
        const silkCol = foldBand === 0 ? sh.crimDeep : (foldBand === 3 ? sh.crimHi : (foldBand === 1 ? sh.crimFold : sh.crimMid));
        plot(center + dx, y, zOut, silkCol, 'silk', 'chest', 'BACK', isCloth);
      }

      // Inner ivory silk lining layer
      const zIn = Math.min(-14, zCurve);
      if (isBorder) {
        plot(center + dx, y, zIn, sh.goldMid, 'brass', 'chest', 'BACK', isCloth);
      } else {
        plot(center + dx, y, zIn, ((Math.floor(dx / 3) + Math.floor(y / 6)) % 2 === 0) ? sh.ivoryMid : sh.ivoryHi, 'fabric', 'chest', 'BACK', isCloth);
      }
    }
  }

  const grouped = new Map();
  for (const v of voxMap.values()) {
    let arr = grouped.get(v.bone);
    if (!arr) {
      arr = [];
      grouped.set(v.bone, arr);
    }
    arr.push(v);
  }
  const wearableParts = [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    pal,
    wearable: {
      id: STAR_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: PIXEL_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    allVoxels: [...voxMap.values()],
  };
}

function buildStarGrid(voxels, lodLevel) {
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
  const table = new Map(STAR_MATS.map((k, i) => [k, i + 1]));
  const sxOff = 2 - ax;
  const syOff = 2 - ay;
  const szOff = 2 - az;

  if (lodLevel >= 1) {
    const gxMax = Math.max(8, Math.ceil((bx - ax + 5) / 2) + 2);
    const gyMax = Math.max(8, Math.ceil((by - ay + 5) / 2) + 2);
    const gzMax = Math.max(8, Math.ceil((bz - az + 5) / 2) + 2);
    const g = new VoxelCraftGrid(gxMax, gyMax, gzMax, { voxelSizeMeters: PIXEL_M * 2, materialKeys: STAR_MATS });
    for (const v of voxels) {
      if ((v.x & 1) || (v.y & 1)) continue;
      const gx = (v.x + sxOff) >> 1;
      const gy = (v.y + syOff) >> 1;
      const gz = (v.z + szOff) >> 1;
      if (gx >= 0 && gx < gxMax && gy >= 0 && gy < gyMax && gz >= 0 && gz < gzMax) {
        g.set(gx, gy, gz, v.color, table.get(v.material) || 1);
      }
    }
    return g;
  }

  const g = new VoxelCraftGrid(bx - ax + 5, by - ay + 5, bz - az + 5, { voxelSizeMeters: PIXEL_M, materialKeys: STAR_MATS });
  for (const v of voxels) {
    g.set(v.x + sxOff, v.y + syOff, v.z + szOff, v.color, table.get(v.material) || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = weaveSovereignCape(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildStarGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(STAR_ID, grid, {
    lodLevel,
    id: STAR_ID,
    entryId: STAR_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.064,
    clearanceM: 0.064,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PIXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: STAR_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PIXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PIXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
