/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_duergar_forge_ironboots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L2): Duergar Smelter Thick-Sole Ironcap Boots.
 * Heavy lugged smelter boots with broad flanged anvil toe-caps, solid rear heel bumper,
 * riveted iron front shin greave plates, projecting outer ankle wings, and notched forge cuffs.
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

const FORGE_BOOT_ID = 'c11_wdb_duergar_forge_ironboots';
const VOX_M = 0.01;
const CLEAR_M = 0.025;
const FORGE_MATS = Object.freeze(['iron', 'forged_metal', 'brass', 'fabric']);
const KEEP_SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

// Per-y body slices for left foot (0..11) and left shin (12..36)
const FL_BOUNDS = {
  0: [-18, -7, -8, 16], 1: [-18, -7, -8, 17], 2: [-18, -7, -8, 17], 3: [-18, -7, -8, 16],
  4: [-18, -8, -8, 15], 5: [-17, -8, -8, 12], 6: [-17, -8, -8, 9], 7: [-16, -8, -7, 7],
  8: [-16, -9, -7, 4], 9: [-16, -9, -7, 3], 10: [-16, -9, -6, 2], 11: [-16, -9, -6, 1],
};

const SL_BOUNDS = {
  12: [-15, -9, -6, 2], 13: [-15, -9, -6, 1], 14: [-16, -9, -6, 0], 15: [-16, -9, -6, 0],
  16: [-16, -9, -7, 0], 17: [-16, -9, -7, 0], 18: [-16, -9, -7, 0], 19: [-16, -9, -7, 0],
  20: [-16, -9, -7, 0], 21: [-16, -8, -8, 0], 22: [-16, -8, -8, 0], 23: [-16, -8, -8, 0],
  24: [-16, -8, -8, 0], 25: [-16, -8, -8, 0], 26: [-17, -8, -9, 0], 27: [-17, -8, -9, 1],
  28: [-17, -8, -9, 1], 29: [-17, -8, -9, 1], 30: [-17, -7, -8, 1], 31: [-17, -7, -8, 1],
  32: [-17, -7, -8, 1], 33: [-17, -7, -8, 2], 34: [-17, -7, -8, 2], 35: [-17, -7, -8, 2],
};

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FORGE_BOOT_ID,
  entryId: FORGE_BOOT_ID,
  label: 'Duergar Smelter Thick-Sole Ironcap Boots',
  labelZh: '灰矮人熔炉厚底铁头靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: KEEP_SAFE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ironColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const iron = normalizeHexNumber(src.metal, 0x3f444c);
  const steel = normalizeHexNumber(src.primary, 0x676f7a);
  const brass = normalizeHexNumber(src.accent, 0xc99238);
  const liner = normalizeHexNumber(src.secondary, 0x3a261e);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(liner),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    fabric: hexNumberToString(liner),
    raw: { iron, steel, brass, liner, darkIron: scaleLinearHex(iron, 0.72) },
  };
}

function quantTone(hex, x, y, z) {
  const v = ((x >> 1) * 37 + (y >> 1) * 17 + (z >> 1) * 53) & 3;
  return scaleLinearHex(hex, [0.88, 0.96, 1.04, 1.12][v]);
}

function flipX(box, right) {
  if (!right) return box;
  return [-1 - box[1], -1 - box[0], box[2], box[3]];
}

function generateIronboot(right, raw) {
  const sgn = right ? 1 : -1;
  const fBone = right ? 'foot.R' : 'foot.L';
  const sBone = right ? 'shin.R' : 'shin.L';
  const fReg = right ? 'FOOT_R' : 'FOOT_L';
  const sReg = right ? 'SHIN_R' : 'SHIN_L';
  const out = new Map();
  const put = (x, y, z, hex, mat, bone, reg) => {
    if (y < 0) return;
    if (bone.startsWith('foot.') && y === 11 && z <= -6 && z >= -8) return;
    if (bone.startsWith('shin.') && y === 12 && z === -2 && Math.abs(x) >= 15) return;
    out.set(`${x},${y},${z}`, { x, y, z, color: quantTone(hex, x, y, z), material: mat, bone, region: reg });
  };

  // Lower armored boot box (y=0..11) with wide smelter welt and lugged tread
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = flipX(FL_BOUNDS[y], right);
    const padX = y <= 3 ? 3 : 2;
    const padZ = y <= 3 ? 3 : 2;
    const ox0 = bx0 - padX;
    const ox1 = bx1 + padX;
    const oz0 = bz0 - padZ;
    const oz1 = bz1 + padZ;
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Lugged tread notches at y=0
        if (y === 0 && (Math.abs(z) % 4 === 1) && x !== ox0 && x !== ox1) continue;
        const toeZone = z >= 8;
        const heelZone = z <= bz0 - 1;
        let mat = 'fabric';
        let col = raw.liner;
        if (y <= 1) {
          mat = 'iron';
          col = raw.darkIron;
        } else if (y === 2) {
          const rivet = (Math.abs(z) % 5 === 0) && (x === ox0 || x === ox1);
          mat = rivet ? 'brass' : 'forged_metal';
          col = rivet ? raw.brass : raw.steel;
        } else if (toeZone) {
          const ridge = Math.abs(x - 0.5 * (bx0 + bx1)) <= 1.2;
          mat = ridge ? 'forged_metal' : 'iron';
          col = ridge ? raw.steel : raw.iron;
        } else if (heelZone && y <= 8) {
          const bolt = y === 6 && Math.abs(x - 0.5 * (bx0 + bx1)) <= 1;
          mat = bolt ? 'brass' : 'iron';
          col = bolt ? raw.brass : raw.iron;
        }
        put(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Solid broad flanged iron anvil toe-cap & upward prow (z=18..23)
  const f1 = flipX(FL_BOUNDS[1], right);
  const fMid = Math.round(0.5 * (f1[0] + f1[1]));
  for (let z = 18; z <= 23; z += 1) {
    const hw = z <= 21 ? 5 : (z === 22 ? 4 : 3);
    const maxH = z <= 20 ? 8 : (z === 21 ? 7 : (z === 22 ? 6 : 5));
    const minH = z === 23 ? 2 : 0;
    for (let y = minH; y <= maxH; y += 1) {
      for (let x = fMid - hw; x <= fMid + hw; x += 1) {
        const isEdge = y === maxH || Math.abs(x - fMid) === hw;
        const isRivet = z === 20 && y === 5 && (Math.abs(x - fMid) === 3 || x === fMid);
        const isTopBrass = z === 23 && y === maxH;
        const mat = (isRivet || isTopBrass) ? 'brass' : (isEdge ? 'forged_metal' : 'iron');
        const col = (isRivet || isTopBrass) ? raw.brass : (isEdge ? raw.steel : raw.iron);
        put(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Rear iron heel bumper block (z=-11..-12, y=1..8)
  for (let y = 1; y <= 8; y += 1) {
    for (let x = fMid - 4; x <= fMid + 4; x += 1) {
      const bolt = y === 5 && Math.abs(x - fMid) === 3;
      put(x, y, -11, bolt ? raw.brass : raw.iron, bolt ? 'brass' : 'iron', fBone, fReg);
      if (y <= 6 && Math.abs(x - fMid) <= 3) put(x, y, -12, raw.darkIron, 'iron', fBone, fReg);
    }
  }

  // Armored forge calf cuff (y=12..34) with notched back/sides and flared rim
  for (let y = 12; y <= 34; y += 1) {
    const [bx0, bx1, bz0, bz1] = flipX(SL_BOUNDS[y], right);
    const flare = y >= 28 ? 2 : 1;
    const ox0 = bx0 - flare;
    const ox1 = bx1 + flare;
    const oz0 = bz0 - flare;
    const oz1 = bz1 + flare;
    const cz = 0.5 * (bz0 + bz1);
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Notched upper rim: back dips at y=30, sides step at y=32, front rises to y=34
        if (y > 30 && z < cz - 1.5) continue;
        if (y > 32 && Math.abs(x - fMid) > 4 && z < cz + 1.5) continue;
        const isBand = y === 17 || y === 18 || y === 26 || y === 27;
        const isRim = (y >= 33 && z >= cz) || (y === 30 && z < cz - 1.5) || (y === 32 && Math.abs(x - fMid) > 4);
        const isBuckle = isBand && (right ? x >= ox1 - 1 : x <= ox0 + 1) && Math.abs(z - cz) <= 1.8;
        let mat = 'fabric';
        let col = raw.liner;
        if (isBuckle) {
          mat = 'brass';
          col = raw.brass;
        } else if (isRim || isBand) {
          mat = 'forged_metal';
          col = raw.steel;
        } else if (z >= bz1 + 1) {
          mat = 'iron';
          col = raw.iron;
        }
        put(x, y, z, col, mat, sBone, sReg);
      }
    }
  }

  // Tall riveted front iron shin greave plate rising to y=37
  for (let y = 13; y <= 37; y += 1) {
    const bRow = SL_BOUNDS[Math.min(35, y)];
    const [bx0, bx1, , bz1] = flipX(bRow, right);
    const cx = Math.round(0.5 * (bx0 + bx1));
    const hw = y >= 34 ? Math.max(2, 5 - (y - 33)) : 4;
    const pz = bz1 + 2;
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const dx = Math.abs(x - cx);
      const outZ = pz + (dx <= 1 ? 1 : 0);
      const edge = dx === hw || y === 13 || y === 37 || y === 25;
      const rivet = (y === 16 || y === 21 || y === 30) && dx === hw - 1;
      const mat = rivet ? 'brass' : (edge ? 'forged_metal' : 'iron');
      const col = rivet ? raw.brass : (edge ? raw.steel : raw.iron);
      put(x, y, outZ, col, mat, sBone, sReg);
      if (dx <= 2 && outZ !== pz) put(x, y, pz, raw.iron, 'iron', sBone, sReg);
    }
  }

  // Projecting outer flanged ankle/shin wings (y=10..28)
  for (let y = 10; y <= 28; y += 1) {
    const refBox = y <= 11 ? FL_BOUNDS[y] : SL_BOUNDS[y];
    const [bx0, bx1, bz0, bz1] = flipX(refBox, right);
    const cz = Math.round(0.5 * (bz0 + bz1));
    const isBand = y === 11 || y === 18 || y === 27;
    const wx = right ? bx1 + (isBand ? 3 : 2) : bx0 - (isBand ? 3 : 2);
    const bone = y <= 11 ? fBone : sBone;
    const reg = y <= 11 ? fReg : sReg;
    for (let dz = -2; dz <= 2; dz += 1) {
      const rivet = (y === 14 || y === 23) && dz === 0;
      put(wx, y, cz + dz, rivet ? raw.brass : (isBand ? raw.steel : raw.iron), rivet ? 'brass' : (isBand ? 'forged_metal' : 'iron'), bone, reg);
      put(wx - sgn, y, cz + dz, raw.darkIron, 'iron', bone, reg);
    }
  }

  return [...out.values()];
}

function assembleWearable(options = {}) {
  const pal = ironColors(options);
  const left = generateIronboot(false, pal.raw);
  const right = generateIronboot(true, pal.raw);
  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');
  return {
    wearable: {
      id: FORGE_BOOT_ID,
      name: 'Duergar Smelter Thick-Sole Ironcap Boots',
      voxelSizeMeters: VOX_M,
      hostSlot: 'footwear_shoes',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'footwear',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts: [
        { bone: 'foot.L', voxels: footL },
        { bone: 'shin.L', voxels: shinL },
        { bone: 'foot.R', voxels: footR },
        { bone: 'shin.R', voxels: shinR },
      ],
    },
    pal,
    all: [...footL, ...shinL, ...footR, ...shinR],
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal, all } = assembleWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  let x0 = Infinity; let y0 = Infinity; let z0 = Infinity;
  let x1 = -Infinity; let y1 = -Infinity; let z1 = -Infinity;
  for (const v of all) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const mMap = new Map(FORGE_MATS.map((m, i) => [m, i + 1]));
  const vg = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, { voxelSizeMeters: VOX_M, materialKeys: [...FORGE_MATS] });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    vg.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mMap.get(v.material) || 1);
  }
  vg.pruneFloatingVoxels({ policy: 'ground' });
  const h = buildCraftAssetHandle(FORGE_BOOT_ID, vg, {
    lodLevel,
    id: FORGE_BOOT_ID,
    entryId: FORGE_BOOT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...h,
    wearable,
    grid: vg,
    materialKeys: FORGE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
