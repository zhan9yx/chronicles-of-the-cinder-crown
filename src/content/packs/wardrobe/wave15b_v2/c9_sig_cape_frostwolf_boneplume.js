/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_cape_frostwolf_boneplume.js
 * Wave-27A V3 Wearable Cloak (G-OPT13, L4): Frostwolf Boneplume Cape.
 * Savage slate-grey winter wolf pelt cape crowned with shaggy frosted fur ruff,
 * curved ivory tusk trophies, fanned frost-plume feathers, and tattered dorsal ridge drape.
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

const WOLF_KEY = 'c9_sig_cape_frostwolf_boneplume';
const CELL_M = 0.01;
const WOLF_MATS = Object.freeze(['fur', 'ashlar', 'feather', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WOLF_KEY,
  entryId: WOLF_KEY,
  label: 'Frostwolf Boneplume Cape',
  labelZh: '霜狼骨羽披风',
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
  voxelSizeMeters: CELL_M,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([{ id: 'frostwolf_pelt_tail', pinnedEdge: 'top', minClearanceM: 0.025 }]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tundraPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pelt = normalizeHexNumber(dp.primary, 0x515b69);
  const ivory = normalizeHexNumber(dp.secondary, 0xd9d2c3);
  const frost = normalizeHexNumber(dp.accent, 0xb0c4d6);
  const strap = normalizeHexNumber(dp.leather, 0x3b2c23);
  return {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(0x8894a2),
    t: {
      peltDeep: scaleLinearHex(pelt, 0.56),
      peltDark: scaleLinearHex(pelt, 0.76),
      peltMid: pelt,
      peltLight: scaleLinearHex(pelt, 1.24),
      frostHi: 0xcbe0ef,
      frostMid: frost,
      frostShade: scaleLinearHex(frost, 0.84),
      ivoryHi: 0xebe4d6,
      ivoryMid: ivory,
      ivoryShade: scaleLinearHex(ivory, 0.80),
      strapMid: strap,
      strapDark: scaleLinearHex(strap, 0.72),
    },
  };
}

function sculptFrostwolf(opts) {
  const pal = tundraPalette(opts);
  const t = pal.t;
  const cells = new Map();

  const stamp = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const entry = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (cloth) entry.cloth = true;
    cells.set(`${ix},${iy},${iz}`, entry);
  };

  const midX = -0.5;

  // 1) Thick shaggy tundra wolf-pelt shoulder ruff & throat strap (y=145..151)
  for (let y = 145; y <= 151; y += 1) {
    const u = (y - 145) / 6;
    const radX = 24.0 - u * 5.2;
    const radZ = 14.5 - u * 2.5;
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x - midX;
        const dz = z + 1.5;
        const ro = (dx / radX) ** 2 + (dz / radZ) ** 2;
        const ri = (dx / (radX - 3.6)) ** 2 + (dz / (radZ - 3.2)) ** 2;
        if (ro > 1.0 || ri < 1.0) continue;
        if (dz > 5 && y < 146 && Math.abs(dx) < 5.5) continue;

        const isStrap = dz > 8 && y >= 145 && y <= 148;
        const isToggle = isStrap && Math.abs(dx) <= 2.4;
        const region = dz >= -0.5 ? 'CHEST' : 'BACK';

        if (isToggle) {
          stamp(x, y, z, y === 146 || y === 147 ? t.ivoryHi : t.ivoryMid, 'ashlar', 'chest', region);
        } else if (isStrap) {
          stamp(x, y, z, y % 2 === 0 ? t.strapMid : t.strapDark, 'fabric', 'chest', region);
        } else {
          const tuft = ((x * 13 + y * 7 + z * 5) & 7);
          const col = tuft < 2 ? t.frostHi : (tuft < 4 ? t.frostMid : (tuft < 6 ? t.frostShade : t.peltLight));
          stamp(x, y, z, col, 'fur', 'chest', region);
        }
      }
    }
  }
  // Connect back of rigid ruff down to rear drape top (y=140..145, z=-15..-14)
  for (let y = 140; y <= 145; y += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      stamp(midX + dx, y, -14, t.frostMid, 'fur', 'chest', 'BACK');
      stamp(midX + dx, y, -15, t.frostHi, 'fur', 'chest', 'BACK');
    }
  }

  // 2) Twin curved ivory wolf-tusk trophies + fanned frost plumes on shoulders
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    // Trophy mounting pad strictly above shoulder envelope
    for (let y = 145; y <= 148; y += 1) {
      for (let dx = 15; dx <= 23; dx += 1) {
        for (let z = -12; z <= -3; z += 1) {
          if ((dx - 19) ** 2 + (z + 7.5) ** 2 > 18) continue;
          stamp(midX + dir * dx, y, z, y === 148 ? t.strapMid : t.frostMid, y === 148 ? 'fabric' : 'fur', bone, reg);
        }
      }
    }

    // Swept curved ivory tusk horn
    for (let s = 0; s <= 18; s += 1) {
      const f = s / 18;
      const bx = midX + dir * (19.0 + f * 9.0);
      const by = 147.5 + Math.sin(f * Math.PI * 0.78) * 12.5;
      const bz = -6.0 - f * 6.5;
      const r = 2.0 - f * 1.05;
      const ir = Math.ceil(r);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (ox * ox + oy * oy <= r * r + 0.25) {
            const c = f > 0.65 ? t.ivoryHi : (oy > 0 ? t.ivoryMid : t.ivoryShade);
            stamp(bx + ox, by + oy, bz, c, 'ashlar', bone, reg);
          }
        }
      }
    }

    // Fan of 3 frost-plume feathers rooted into trophy pad
    for (let p = 0; p < 3; p += 1) {
      for (let k = 0; k <= 14; k += 1) {
        const f = k / 14;
        const fx = midX + dir * (14.5 + p * 2.2 + f * (5.0 + p * 1.3));
        const fy = 145.5 + f * (12.0 - p * 1.4);
        const fz = -9.5 - p * 0.6 - f * 3.5;
        stamp(fx, fy, fz, f > 0.55 ? t.ivoryHi : t.frostMid, 'feather', bone, reg);
        stamp(fx, fy, fz - 1, f > 0.7 ? t.frostHi : t.peltMid, 'feather', bone, reg);
      }
    }
  }

  // 3) Rear jagged wolf-pelt cloak with raised dark dorsal ridge (y=72..141, strictly z <= -14)
  for (let y = 72; y <= 141; y += 1) {
    const f = (141 - y) / 69;
    const halfW = 18.0 + f * 7.8;
    const isCloth = y <= 139;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const ragFloor = 72 + Math.abs(Math.sin(nx * Math.PI * 5.0)) * 9.5;
      if (y < ragFloor) continue;

      const zArch = Math.min(-14, Math.round(-15.5 - f * 4.5 + nx * nx * 2.0));
      const dorsalBump = Math.abs(dx) <= 2.6 ? -1 : 0;
      const isMane = Math.abs(dx) <= 4.0;
      const isRimFrost = Math.abs(nx) > 0.76 || y < ragFloor + 3.5;

      for (let layer = 0; layer < 2; layer += 1) {
        const pz = Math.min(-14, zArch + dorsalBump - layer);
        if (isRimFrost) {
          const fc = layer === 0 ? t.frostHi : t.frostMid;
          stamp(midX + dx, y, pz, fc, 'fur', 'chest', 'BACK', isCloth);
        } else if (isMane) {
          const mc = ((y + dx) % 3 === 0) ? t.peltDark : t.peltDeep;
          stamp(midX + dx, y, pz, mc, 'fur', 'chest', 'BACK', isCloth);
        } else {
          const noise = ((Math.abs(dx) * 3 + y * 5) % 4);
          const pc = noise === 0 ? t.peltLight : (noise === 3 ? t.peltDark : t.peltMid);
          stamp(midX + dx, y, pz, pc, 'fur', 'chest', 'BACK', isCloth);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of cells.values()) {
    let list = byBone.get(v.bone);
    if (!list) {
      list = [];
      byBone.set(v.bone, list);
    }
    list.push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    pal,
    wearable: {
      id: WOLF_KEY,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    allVoxels: [...cells.values()],
  };
}

function buildWolfGrid(voxels, lodLevel) {
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
  let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < mnX) mnX = v.x;
    if (v.y < mnY) mnY = v.y;
    if (v.z < mnZ) mnZ = v.z;
    if (v.x > mxX) mxX = v.x;
    if (v.y > mxY) mxY = v.y;
    if (v.z > mxZ) mxZ = v.z;
  }
  const idx = new Map(WOLF_MATS.map((m, i) => [m, i + 1]));
  const ox = 2 - mnX;
  const oy = 2 - mnY;
  const oz = 2 - mnZ;

  if (lodLevel >= 1) {
    const sx = Math.max(8, Math.ceil((mxX - mnX + 5) / 2) + 2);
    const sy = Math.max(8, Math.ceil((mxY - mnY + 5) / 2) + 2);
    const sz = Math.max(8, Math.ceil((mxZ - mnZ + 5) / 2) + 2);
    const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: CELL_M * 2, materialKeys: WOLF_MATS });
    for (const v of voxels) {
      if ((v.x & 1) || (v.y & 1)) continue;
      const gx = (v.x + ox) >> 1;
      const gy = (v.y + oy) >> 1;
      const gz = (v.z + oz) >> 1;
      if (gx >= 0 && gx < sx && gy >= 0 && gy < sy && gz >= 0 && gz < sz) {
        g.set(gx, gy, gz, v.color, idx.get(v.material) || 1);
      }
    }
    return g;
  }

  const g = new VoxelCraftGrid(mxX - mnX + 5, mxY - mnY + 5, mxZ - mnZ + 5, { voxelSizeMeters: CELL_M, materialKeys: WOLF_MATS });
  for (const v of voxels) {
    g.set(v.x + ox, v.y + oy, v.z + oz, v.color, idx.get(v.material) || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = sculptFrostwolf(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildWolfGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(WOLF_KEY, grid, {
    lodLevel,
    id: WOLF_KEY,
    entryId: WOLF_KEY,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.064,
    clearanceM: 0.064,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: WOLF_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
