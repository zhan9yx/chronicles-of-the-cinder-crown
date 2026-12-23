/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_pauldron_hide_mantle.js
 * Wave-27D Hero Wearable v3 (outer_top, L3): Pauldron Hide Mantle.
 * Frontier hunter's layered rawhide mantle jerkin armored with an asymmetric
 * beast-pelt left shoulder pauldron, diagonal fur sash, studded waist belt,
 * and clean bone-segmented geometry clearing HeroBody across all poses.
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

const ITEM_ID = 'c6_rc_pauldron_hide_mantle';
const VS = 0.01;
const L3_GAP = 0.036;
const CANONICAL_MATS = Object.freeze(['timber', 'fur', 'iron', 'fabric']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Pauldron Hide Mantle',
  labelZh: '护肩兽皮披挂战衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: L3_GAP,
  clearanceM: L3_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'shoulder.L', 'shoulder.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMantlePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hideBase = normalizeHexNumber(s.secondary ?? s.leather, 0x6f4b2f);
  const peltBase = normalizeHexNumber(s.primary, 0x917557);
  const trimCloth = normalizeHexNumber(s.accent, 0x4d3c2d);
  const ironBase = normalizeHexNumber(s.metal, 0x6d757c);

  const hideShades = [
    scaleLinearHex(hideBase, 1.12),
    hideBase,
    scaleLinearHex(hideBase, 0.80),
    scaleLinearHex(hideBase, 0.62),
  ];
  const peltShades = [
    scaleLinearHex(peltBase, 1.24),
    scaleLinearHex(peltBase, 1.06),
    peltBase,
    scaleLinearHex(peltBase, 0.78),
    scaleLinearHex(peltBase, 0.58),
  ];
  const clothShades = [
    scaleLinearHex(trimCloth, 1.18),
    trimCloth,
    scaleLinearHex(trimCloth, 0.72),
  ];
  const ironShades = [
    scaleLinearHex(ironBase, 1.26),
    ironBase,
    scaleLinearHex(ironBase, 0.68),
  ];

  return {
    primary: hexNumberToString(peltBase),
    secondary: hexNumberToString(hideBase),
    accent: hexNumberToString(trimCloth),
    metal: hexNumberToString(ironBase),
    hideShades,
    peltShades,
    clothShades,
    ironShades,
  };
}

function quantBlockHash(x, y, z, step) {
  const bx = Math.floor(x / step);
  const by = Math.floor(y / step);
  const bz = Math.floor(z / step);
  let h = (bx * 374761393 + by * 668265263 + bz * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0);
}

function regionForBone(bone, z) {
  if (bone === 'shoulder.L') return 'UPPER_ARM_L';
  if (bone === 'shoulder.R') return 'UPPER_ARM_R';
  if (bone === 'spine') return 'ABDOMEN';
  return z < -1 ? 'BACK' : 'CHEST';
}

function generateMantleVoxels(pal) {
  const voxMap = new Map();
  const isHeroClear = (x, y, z) => {
    if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return false;
    if (y >= 99 && y <= 115 && x >= -16 && x <= 15 && z >= -10 && z <= 8) return false;
    if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return false;
    if (y >= 139 && y <= 144 && ((x >= -20 && x <= -16) || (x >= 15 && x <= 19)) && z >= -7 && z <= 4) return false;
    if (y >= 112 && y <= 143 && ((x >= -31 && x <= -18) || (x >= 17 && x <= 30)) && z >= -8 && z <= 4) return false;
    return true;
  };

  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || !isHeroClear(ix, iy, iz)) return;
    const key = `${ix},${iy},${iz}`;
    voxMap.set(key, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region: regionForBone(bone, iz),
    });
  };

  const cx = -0.5;
  const cz = -0.5;

  // 1a. Solid continuous chamfered waist belt & hem band around spine (y=104..111)
  // Guaranteed 26-connected around all 4 corners strictly outside spine x=[-16,15], z=[-10,8]
  for (let y = 104; y <= 111; y += 1) {
    const isBelt = y >= 107 && y <= 111;
    for (let z = -13; z <= 11; z += 1) {
      for (let x = -19; x <= 18; x += 1) {
        const outsideSpine = x <= -17 || x >= 16 || z <= -11 || z >= 9;
        if (!outsideSpine) continue;
        // Soft chamfer on outermost corners
        if ((x <= -18 || x >= 17) && (z <= -12 || z >= 10)) continue;
        const bh3 = quantBlockHash(x, y, z, 3);
        const bh2 = quantBlockHash(x, y, z, 2);
        const isBuckle = isBelt && z >= 10 && Math.abs(x + 0.5) <= 2.6;
        if (isBuckle) {
          const innerRing = Math.abs(x + 0.5) <= 1.1 && y === 109;
          put(x, y, z, innerRing ? pal.ironShades[0] : pal.ironShades[1 + (bh2 % 2)], 'iron', 'spine');
        } else if (isBelt) {
          put(x, y, z, pal.hideShades[2 + (bh3 % 2)], 'timber', 'spine');
        } else {
          put(x, y, z, pal.clothShades[bh3 % pal.clothShades.length], 'fabric', 'spine');
        }
      }
    }
  }

  // 1b. Sleeveless rawhide jerkin front/back panels (y=112..149) anchored to waist belt and collar
  for (let y = 112; y <= 149; y += 1) {
    const rxOut = y <= 140 ? 20.5 : 20.5 - ((y - 140) / 9) * 3.0;
    const rzOut = y <= 140 ? 13.5 : 13.5 - ((y - 140) / 9) * 1.2;
    const wall = 2.6;
    const rxIn = rxOut - wall;
    const rzIn = rzOut - wall;
    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Front & back chest panels strictly inside armhole width so arms never clip
        if (y >= 112 && y <= 144 && Math.abs(dx) >= 16.5 && z >= -9 && z <= 6) continue;
        // Stay outside torso core while keeping front & back flat-oval and solid
        const isFront = z >= 11;
        const isBack = z <= -12;
        if (!isFront && !isBack) continue;
        if (Math.abs(dx) > rxOut - (isFront ? 0.5 : 0.5)) continue;
        if (Math.abs(dz) > rzOut) continue;
        if (y >= 145 && isFront && Math.abs(dx) <= 6.0) continue;

        const bh3 = quantBlockHash(x, y, z, 3);
        const bh2 = quantBlockHash(x, y, z, 2);
        const diagSash = Math.abs((y - 127) + dx * 0.85) <= 4.3;
        const frontLace = isFront && Math.abs(dx) <= 1.2 && y >= 118 && y <= 140 && (y % 4 === 0);
        const bone = y <= 115 ? 'spine' : 'chest';

        if (diagSash) {
          const isClasp = isFront && Math.abs(dx + 7) <= 1.5 && Math.abs(y - 134) <= 1.6;
          put(x, y, z, isClasp ? pal.ironShades[0] : pal.peltShades[bh2 % pal.peltShades.length], isClasp ? 'iron' : 'fur', bone);
        } else if (frontLace) {
          put(x, y, z, pal.ironShades[0], 'iron', bone);
        } else {
          const shadeIdx = isBack ? 2 + (bh3 % 2) : bh3 % 3;
          const mat = (Math.floor(x / 4) + Math.floor(y / 4)) % 5 === 0 ? 'fabric' : 'timber';
          const col = mat === 'fabric'
            ? pal.clothShades[bh3 % pal.clothShades.length]
            : pal.hideShades[Math.min(shadeIdx, pal.hideShades.length - 1)];
          put(x, y, z, col, mat, bone);
        }
      }
    }
  }

  // 2. Draped beast-pelt collar mantle wrapping upper chest/back (y=143..151)
  for (let y = 143; y <= 151; y += 1) {
    const f = (y - 143) / 8;
    const rxOut = 18.8 - f * 5.6;
    const rzOut = 13.8 - f * 2.4;
    const wall = 2.6;
    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const dIn = (dx / Math.max(4, rxOut - wall)) ** 2 + (dz / Math.max(4, rzOut - wall)) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;
        // Clear neck & chest & shoulders completely
        if (x >= -6 && x <= 5 && y >= 144 && y <= 158 && z >= -7 && z <= 2) continue;
        if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) continue;
        if (y >= 139 && y <= 144 && ((x >= -20 && x <= -16) || (x >= 15 && x <= 19)) && z >= -7 && z <= 4) continue;
        // Open front V-notch so neck stays framed cleanly
        if (y >= 148 && dz > 5 && Math.abs(dx) <= 4.5) continue;

        const bh2 = quantBlockHash(x, y, z, 2);
        const isEdge = y === 143 || y === 151;
        const col = isEdge ? pal.peltShades[4] : pal.peltShades[bh2 % 4];
        put(x, y, z, col, 'fur', 'chest');
      }
    }
  }

  // 3. Asymmetric rear pelt mantle tail draped across upper back (y=118..146, z=-15..-12)
  for (let y = 118; y <= 146; y += 1) {
    const f = (146 - y) / 28;
    const halfW = 14 - Math.round(f * 3);
    for (let x = -halfW; x <= halfW - 2; x += 1) {
      // Jagged hunter pelt hem at bottom
      if (y < 123) {
        const tooth = ((Math.abs(x * 3 + 5)) % 5);
        if (y < 118 + tooth) continue;
      }
      const depth = f > 0.5 ? -14 : -13;
      for (let z = depth - 1; z <= depth; z += 1) {
        const bh2 = quantBlockHash(x, y, z, 2);
        const border = Math.abs(x) >= halfW - 2 || y <= 122;
        put(x, y, z, border ? pal.peltShades[4] : pal.peltShades[bh2 % 4], 'fur', 'chest');
      }
    }
  }

  // 4. Layered shoulder pauldrons anchored to shoulder.L (larger hero side) and shoulder.R
  const sides = [
    { sgn: -1, bone: 'shoulder.L', reach: 10, zSpan: 7.5, yBase: 147 },
    { sgn: 1, bone: 'shoulder.R', reach: 8, zSpan: 6.5, yBase: 146.5 },
  ];
  for (const side of sides) {
    const { sgn, bone, reach, zSpan, yBase } = side;
    for (let i = 0; i <= reach; i += 1) {
      const f = i / reach;
      const x = sgn === -1 ? Math.round(-16 - f * 9) : Math.round(15 + f * 7.5);
      const archY = yBase - Math.sin(f * Math.PI * 0.52) * 3.0;
      const curZSpan = zSpan - f * 1.4;
      for (let dz = -Math.ceil(curZSpan); dz <= Math.ceil(curZSpan); dz += 1) {
        const z = Math.round(cz + dz);
        const curve = Math.round((dz / Math.max(1, curZSpan)) ** 2 * 1.6);
        const py = Math.round(archY - curve);
        if (py < 143) continue;
        // Clear upperArm bounds slightly so arms never clip in neutral/raise/step
        if (py <= 143 && ((sgn === -1 && x <= -18) || (sgn === 1 && x >= 17)) && z >= -8 && z <= 4) continue;

        const isFurTrim = i <= 2 || i >= reach - 1 || Math.abs(dz) >= Math.floor(curZSpan);
        const isStud = i === Math.floor(reach * 0.6) && Math.abs(dz) % 3 === 0;
        const bh2 = quantBlockHash(x, py, z, 2);
        for (let dy = 0; dy <= 1; dy += 1) {
          const gy = py + dy;
          if (isStud && dy === 1) {
            put(x, gy, z, pal.ironShades[0], 'iron', bone);
          } else if (isFurTrim) {
            put(x, gy, z, pal.peltShades[bh2 % pal.peltShades.length], 'fur', bone);
          } else {
            put(x, gy, z, pal.hideShades[bh2 % pal.hideShades.length], 'timber', bone);
          }
        }
      }
    }
    // Bridge strap cleanly over chest top (y=150..151) into upper collar mantle
    for (let z = -6; z <= 4; z += 1) {
      for (let k = 0; k <= 8; k += 1) {
        const bx = sgn === -1 ? -12 - k : 11 + k;
        put(bx, 150, z, pal.hideShades[1], 'timber', bone);
        put(bx, 151, z, pal.peltShades[1], 'fur', bone);
      }
    }
    // Outer seam dropping down outside chest/shoulder bounds to fuse directly into pauldron domes
    for (let z = -6; z <= 4; z += 1) {
      const bx = sgn === -1 ? -20 : 19;
      for (let y = 145; y <= 150; y += 1) {
        put(bx, y, z, y >= 149 ? pal.peltShades[1] : pal.hideShades[2], y >= 149 ? 'fur' : 'timber', bone);
      }
    }
  }

  return [...voxMap.values()];
}

function buildWearableData(pal) {
  const allVoxels = generateMantleVoxels(pal);
  const byBone = new Map();
  for (const v of allVoxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  return {
    id: ITEM_ID,
    name: 'Pauldron Hide Mantle',
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function gridFromVoxels(voxels, decimateStep) {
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
  const dimX = Math.max(4, Math.ceil((maxX - minX + 1) / decimateStep) + pad * 2);
  const dimY = Math.max(4, Math.ceil((maxY - minY + 1) / decimateStep) + pad * 2);
  const dimZ = Math.max(4, Math.ceil((maxZ - minZ + 1) / decimateStep) + pad * 2);
  const matIdx = new Map(CANONICAL_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS * decimateStep,
    materialKeys: CANONICAL_MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / decimateStep) + pad;
    const gy = Math.floor((v.y - minY) / decimateStep) + pad;
    const gz = Math.floor((v.z - minZ) / decimateStep) + pad;
    grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveMantlePalette(o);
  const wearable = buildWearableData(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const flatVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = gridFromVoxels(flatVoxels, lodLevel >= 1 ? 2 : 1);

  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_GAP,
    clearanceM: L3_GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: false,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? CANONICAL_MATS.length },
    wearable,
    grid,
    materialKeys: CANONICAL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
