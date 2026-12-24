/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_it_garment_frostwolf_collar_greatcoat.js
 * Wave-27A V3 Wearable Upper Outfit (outer_top, L3):
 * Ironthorn Frostwolf Collar Greatcoat.
 * Thick charcoal-slate winter wool greatcoat with sculpted directional wolf-fur
 * mantle collar, forged iron horizontal toggle clasps, frost-blue inner lining,
 * buckled heavy waist belt, split storm-skirt tail, and thick fur cuffs.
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

const GREATCOAT_ID = 'c3_it_garment_frostwolf_collar_greatcoat';
const STEP_M = 0.01;
const MAT_TABLE = Object.freeze(['fabric', 'fur', 'iron', 'forged_metal']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GREATCOAT_ID,
  entryId: GREATCOAT_ID,
  label: 'Frostwolf Collar Greatcoat',
  labelZh: '霜狼毛领大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/marches_ironthorn/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveIronthornSwatches(rawPalette) {
  const s = rawPalette && typeof rawPalette === 'object' ? rawPalette : {};
  const slate = normalizeHexNumber(s.primary, 0x323b46);
  const pelt = normalizeHexNumber(s.secondary, 0xbec7cf);
  const strap = normalizeHexNumber(s.accent, 0x3b2c22);
  const iron = normalizeHexNumber(s.metal, 0x5c656e);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(strap),
    metal: hexNumberToString(iron),
    k: {
      slate,
      slateDeep: scaleLinearHex(slate, 0.68),
      slateFrost: scaleLinearHex(slate, 1.24),
      lining: 0x4c6275,
      pelt,
      peltLight: 0xdce2e6,
      peltMid: 0x9aa4ad,
      peltDark: 0x737d87,
      strap,
      strapLit: scaleLinearHex(strap, 1.22),
      iron,
      ironBright: 0x8a939c,
      ironDark: 0x383f46,
    },
  };
}

function generateFrostwolfCoat(opts) {
  const pal = resolveIronthornSwatches(opts?.dyePalette);
  const k = pal.k;
  const store = new Map();

  const putVoxel = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if ((bone === 'shoulder.L' || bone === 'shoulder.R') && iy === 144 && Math.abs(ix) >= 25 && iz >= -5 && iz <= 2) return;
    if ((bone === 'upperArm.L' || bone === 'upperArm.R') && iy === 140 && Math.abs(ix) <= 22 && iz >= 4) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const woolColor = (x, y, z, darkSide) => {
    const weave = Math.abs((x >> 2) * 11 + (y >> 2) * 5 + (z >> 2) * 17) % 6;
    if (darkSide) return weave === 0 ? k.slate : k.slateDeep;
    if (weave === 1) return k.slateFrost;
    if (weave === 4) return k.slateDeep;
    return k.slate;
  };

  const furColor = (x, y, z) => {
    const tuft = Math.abs((x >> 2) * 13 + (y >> 2) * 7 + (z >> 2) * 9) % 4;
    if (tuft === 0) return k.peltLight;
    if (tuft === 1) return k.pelt;
    if (tuft === 2) return k.peltMid;
    return k.peltDark;
  };

  // --- Phase 1: Heavy wool greatcoat body (y = 76..147) ---
  for (let y = 76; y <= 147; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const cx = -0.5;
    const cz = y >= 138 ? -1.5 : -0.8;
    let rx = 21.0;
    let rzF = 12.8;
    let rzB = 13.8;

    if (y < 94) {
      const drop = (94 - y) / 18;
      rx = 20.6 + drop * 4.4;
      rzF = 12.2 + drop * 1.4;
      rzB = 13.6 + drop * 4.8;
    } else if (y < 104) {
      rx = 19.6;
      rzF = 12.2;
      rzB = 13.2;
    } else if (y < 136) {
      const rise = (y - 104) / 32;
      rx = 20.0 + Math.sin(rise * Math.PI * 0.85) * 1.4;
      rzF = 13.4 + Math.sin(rise * Math.PI * 0.8) * 1.0;
      rzB = 13.8 + Math.sin(rise * Math.PI * 0.8) * 0.8;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 20.6 - f * 1.4;
      rzF = 13.6 - f * 1.2;
      rzB = 13.6 - f * 1.0;
    } else {
      const taper = (y - 143) / 4;
      rx = 19.2 - taper * 6.2;
      rzF = 12.4 - taper * 3.0;
      rzB = 12.6 - taper * 1.8;
    }

    const wall = 1.6;
    const xLo = Math.floor(cx - rx - 1);
    const xHi = Math.ceil(cx + rx + 1);
    for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzF : rzB;
        const dOut = Math.abs(dx / rx) ** 3 + Math.abs(dz / rz) ** 3;
        const dIn = Math.abs(dx / Math.max(4, rx - wall)) ** 3 + Math.abs(dz / Math.max(4, rz - wall)) ** 3;
        if (dOut > 1.0 || dIn < 1.0) continue;

        // Open front greatcoat tails below belt to clear stepping legs
        if (y < 93) {
          const openW = 14.5 + (93 - y) * 0.65;
          if (z > -9.2 && Math.abs(dx) < openW) continue;
          if (z > -9.4 && y < 86) continue;
        }
        // Center back vent
        if (y < 82 && z < -8 && Math.abs(dx) <= 1.2) continue;
        // Open neck & V-throat
        if (y >= 145 && Math.abs(dx) < 9.2 && z > -9.2 && z < 5.6) continue;
        if (y >= 134 && dz > 3 && Math.abs(dx) < (y - 132) * 0.72) continue;
        // Armholes clearing upperArm & spine flank
        if (y >= 111 && y <= 144 && Math.abs(dx) > 16.0 && z >= -9.8 && z <= 6.2) continue;

        const isBack = dz < -4;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : 'ABDOMEN';

        const isBelt = y >= 97 && y <= 102;
        const isClasp = isBelt && dz > rzF - 2.6 && Math.abs(dx) <= 3.2;
        const isHem = y <= 79 || (y < 92 && z > -10.2 && z <= -8.0 && Math.abs(dx) < 10.5 + (92 - y) * 0.7);
        const isToggle = dz > 8 && (y === 108 || y === 116 || y === 124 || y === 132) && Math.abs(dx) <= 4.5;
        const isPlacket = dz > 8 && y >= 103 && y <= 134 && Math.abs(dx) <= 1.2;
        const isBackSeam = isBack && y >= 76 && y <= 136 && Math.abs(dx) < 0.8;
        const isFrostLining = y >= 133 && y <= 144 && dz > 3 && Math.abs(dx) >= (y - 132) * 0.72 && Math.abs(dx) <= (y - 132) * 0.72 + 1.6;

        let col = woolColor(x, y, z, isBack);
        let mat = 'fabric';

        if (isClasp) {
          col = (Math.abs(dx) < 0.8 && y >= 99 && y <= 100) ? k.ironDark : k.ironBright;
          mat = 'forged_metal';
        } else if (isBelt) {
          col = (y === 97 || y === 102) ? k.strapLit : k.strap;
          mat = 'fabric';
        } else if (isToggle) {
          col = Math.abs(dx) >= 3 ? k.ironBright : k.iron;
          mat = 'iron';
        } else if (isPlacket || isBackSeam) {
          col = k.strap;
          mat = 'fabric';
        } else if (isHem) {
          col = furColor(x, y, z);
          mat = 'fur';
        } else if (isFrostLining) {
          col = k.lining;
          mat = 'fabric';
        }

        putVoxel(x, y, z, col, mat, bone, region);
      }
    }
  }

  // --- Phase 2: Sculpted multi-layered frostwolf fur mantle collar (chest, y = 146..155) ---
  for (let y = 146; y <= 155; y += 1) {
    const f = (y - 146) / 9;
    const rx = 21.0 * (1 - f * 0.36);
    const rzF = 12.6 * (1 - f * 0.24);
    const rzB = 13.8 * (1 - f * 0.22);
    for (let deg = 0; deg < 360; deg += 4) {
      const a = (deg * Math.PI) / 180;
      const sx = Math.sin(a);
      const sz = Math.cos(a);
      const lockRidge = Math.sin(a * 11 + y * 0.65);
      // Leave open V-front for face/throat visibility
      if (sz > 0.30 && Math.abs(sx) < 0.48) continue;
      // Organic scalloped lower fur tips hanging over wool shoulders
      if (y <= 147 && lockRidge < -0.25) continue;

      const rScale = 1.0 + Math.max(0, lockRidge) * 0.12;
      const rz = (sz >= 0 ? rzF : rzB) * rScale;
      const px = Math.round(-0.5 + sx * rx * rScale);
      const pz = Math.round(-1.5 + sz * rz);
      // Thick ruff depth
      for (let d = 0; d <= 1; d += 1) {
        const fx = Math.round(px + sx * d);
        const fz = Math.round(pz + sz * d);
        putVoxel(fx, y, fz, furColor(fx, y, fz), 'fur', 'chest', sz < 0 ? 'BACK' : 'CHEST');
      }
    }
  }

  // --- Phase 3: Reinforced shoulder pauldrons & fur trim (shoulder.L / shoulder.R) ---
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let bx = 12; bx <= 26; bx += 1) {
      const gx = dir < 0 ? -bx - 1 : bx;
      for (let bz = -6; bz <= 2; bz += 1) {
        if (bx >= 14) {
          putVoxel(gx, 145, bz, furColor(gx, 145, bz), 'fur', bone, reg);
        }
        if (bx <= 22 && bz >= -5 && bz <= 1) {
          putVoxel(gx, 146, bz, bx % 3 === 0 ? k.ironBright : furColor(gx, 146, bz), bx % 3 === 0 ? 'forged_metal' : 'fur', bone, reg);
        }
      }
    }
    for (let z = -6; z <= 3; z += 1) {
      const bx = dir < 0 ? -29 : 28;
      putVoxel(bx, 144, z, furColor(bx, 144, z), 'fur', bone, reg);
    }
    for (let bx = 26; bx <= 28; bx += 1) {
      const gx = dir < 0 ? -bx - 1 : bx;
      for (let z = -5; z <= 2; z += 1) {
        putVoxel(gx, 144, z, furColor(gx, 144, z), 'fur', bone, reg);
      }
    }
  }

  // --- Phase 4: Heavy wool upper sleeves (upperArm.L / upperArm.R) ---
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'upperArm.L' : 'upperArm.R';
    const reg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let z = -6; z <= 3; z += 1) {
      const bx = dir < 0 ? -29 : 28;
      putVoxel(bx, 142, z, k.slateDeep, 'fabric', bone, reg);
      putVoxel(bx, 143, z, furColor(bx, 143, z), 'fur', bone, reg);
    }
    for (let y = 112; y <= 141; y += 1) {
      const f = (141 - y) / 29;
      const cx = (dir < 0 ? -23.8 : 22.8) + dir * f * 4.0;
      const cz = -1.8 - f * 0.4;
      const rx = 6.2 + f * 1.0;
      const rz = 7.4 + f * 1.0;
      for (let s = 0; s < 56; s += 1) {
        const ang = (s / 56) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        if (y >= 116 && y <= 141 && Math.abs(px + 0.5) < 22.5 && pz >= -10 && pz <= 6) continue;
        const isStrap = y === 120 || y === 121;
        putVoxel(
          px, y, pz,
          isStrap ? k.strap : woolColor(px, y, pz, pz < -2),
          'fabric',
          bone, reg
        );
      }
    }
  }

  // --- Phase 5: Thick frostwolf fur gauntlet cuffs (forearm.L / forearm.R) ---
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'forearm.L' : 'forearm.R';
    const reg = dir < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 93; y <= 111; y += 1) {
      const f = (111 - y) / 18;
      const cx = (dir < 0 ? -27.5 : 26.5) + dir * f * 3.0;
      const cz = -2.0 + f * 5.2;
      const isFurCuff = y <= 102;
      const wobble = isFurCuff ? (Math.sin(y * 1.4) * 0.3) : 0;
      const rx = (isFurCuff ? 6.5 : 5.8) + f * 0.5 + wobble;
      const rz = (isFurCuff ? 7.2 : 6.6) + f * 0.5 + wobble;
      for (let s = 0; s < 52; s += 1) {
        const ang = (s / 52) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        const isIronRing = y === 103;
        putVoxel(
          px, y, pz,
          isIronRing ? k.ironBright : (isFurCuff ? furColor(px, y, pz) : woolColor(px, y, pz, false)),
          isIronRing ? 'forged_metal' : (isFurCuff ? 'fur' : 'fabric'),
          bone, reg
        );
      }
    }
  }

  const allVoxels = [...store.values()];
  const wearableParts = RIG_BONES
    .map((bone) => ({ bone, voxels: allVoxels.filter((v) => v.bone === bone) }))
    .filter((p) => p.voxels.length > 0);

  return {
    wearable: {
      id: GREATCOAT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: STEP_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    palette: pal,
    allVoxels,
  };
}

function packIntoCraftGrid(voxels, lod) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const stride = lod >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 3) / stride)),
    Math.max(4, Math.ceil((hiY - loY + 3) / stride)),
    Math.max(4, Math.ceil((hiZ - loZ + 3) / stride)),
    { voxelSizeMeters: STEP_M * stride, materialKeys: MAT_TABLE }
  );
  for (const v of voxels) {
    const slot = Math.max(1, MAT_TABLE.indexOf(v.material) + 1);
    grid.set(
      Math.floor((v.x - loX + 1) / stride),
      Math.floor((v.y - loY + 1) / stride),
      Math.floor((v.z - loZ + 1) / stride),
      v.color,
      slot
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const result = generateFrostwolfCoat(opts);
  if (opts.mode === 'wearable') {
    return result.wearable;
  }
  const lod = (opts.lodLevel >= 1 || opts.lod >= 1) ? 1 : 0;
  const grid = packIntoCraftGrid(result.allVoxels, lod);
  const handle = buildCraftAssetHandle(GREATCOAT_ID, grid, {
    lodLevel: lod,
    id: GREATCOAT_ID,
    entryId: GREATCOAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    wearable: result.wearable,
    grid,
    materialKeys: MAT_TABLE,
    dyePalette: result.palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
