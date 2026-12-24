/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js
 * Wave-27A Hero V3 Upper Outfit (L3, armor_chest): Pauldron-Belted Adventurer Doublet.
 * Quilted russet cuirass, asymmetric 3-lame forged steel shoulder pauldron on left arm,
 * riveted diagonal chest baldric, iron-studded cinch belt, and reinforced forearm bracers.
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

const DOUBLET_ID = 'c5_wrd_upper_pauldron_belted_adventurer_doublet';
const STEP_M = 0.01;
const MATS = Object.freeze(['fabric', 'forged_metal', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DOUBLET_ID,
  entryId: DOUBLET_ID,
  label: 'Pauldron-Belted Adventurer Doublet',
  labelZh: '肩甲束带冒险家皮甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'armor_chest',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function computeDoubletColors(dyePalette) {
  const d = dyePalette && typeof dyePalette === 'object' ? dyePalette : {};
  const cuirass = normalizeHexNumber(d.primary, 0x5f3c26);
  const quilt = normalizeHexNumber(d.secondary, 0x3b2c22);
  const steel = normalizeHexNumber(d.metal, 0x8d97a4);
  const brass = normalizeHexNumber(d.accent, 0xd4a448);
  return {
    primary: hexNumberToString(cuirass),
    secondary: hexNumberToString(quilt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    c: {
      cuirass,
      cuirassLt: scaleLinearHex(cuirass, 1.18),
      cuirassDk: scaleLinearHex(cuirass, 0.72),
      quilt,
      quiltDk: scaleLinearHex(quilt, 0.68),
      steel,
      steelHi: scaleLinearHex(steel, 1.2),
      steelDk: scaleLinearHex(steel, 0.68),
      iron: 0x4f5660,
      brass,
      brassDk: scaleLinearHex(brass, 0.7),
      lining: 0x9b8e78,
      strap: 0x452b1b,
    },
  };
}

// Per-Y envelope bounds strictly outside HeroBody torso with >= 1cm armor clearance
function armorBounds(y) {
  if (y >= 146) return [-12, 11, -9, 6];
  if (y >= 143) return [-17, 16, -11, 8];
  if (y >= 139) return [-18, 17, -12, 10];
  if (y >= 134) return [-19, 18, -12, 11];
  if (y >= 123) return [-20, 19, -12, 11];
  if (y >= 116) return [-19, 18, -12, 10];
  if (y >= 113) return [-17, 16, -11, 9];
  if (y >= 108) return [-16, 15, -11, 9];
  if (y >= 99) return [-16, 15, -10, 8];
  if (y <= 89) return [-18, 17, -11, 12];
  if (y <= 90) return [-18, 17, -11, 11];
  if (y <= 92) return [-18, 17, -11, 10];
  return [-18, 17, -11, 9];
}

function buildDoubletVoxels(c) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const torsoBoxRing = (y, bone, regionFn, shaderFn) => {
    const [x0, x1, z0, z1] = armorBounds(y);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onPerimeter = x === x0 || x === x1 || z === z0 || z === z1;
        if (!onPerimeter) continue;
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        shaderFn(x, y, z, x - cx, z - cz, bone, regionFn(z - cz));
      }
    }
  };

  // CHEST cuirass (y=116..145) with diamond quilt, gorget collar, and diagonal baldric
  for (let y = 116; y <= 145; y += 1) {
    torsoBoxRing(y, 'chest', (dz) => (dz < -1 ? 'BACK' : 'CHEST'), (x, yy, z, dx, dz, bone, reg) => {
      if (yy >= 143 && Math.abs(dx) < 7.0 && dz > -7.5 && dz < 4.0) return;
      if (yy >= 123 && yy <= 144 && Math.abs(dx) >= 16.5 && z >= -9 && z <= 6) return;
      if (x === 19 && (yy === 131 || yy === 132) && z === -10) return;

      const baldricDist = Math.abs((yy - 130) - dx * 0.92);
      const isGorget = yy >= 143 && z > -10;
      const isCollarLining = yy === 145 && Math.abs(dx) < 9.0;
      const onDiamondSeam = ((Math.abs(x + yy) % 6 === 0) || (Math.abs(x - yy) % 6 === 0));

      if (isCollarLining) {
        plot(x, yy, z, c.lining, 'fabric', bone, reg);
      } else if (isGorget) {
        plot(x, yy, z, (x % 4 === 0) ? c.brass : c.steel, (x % 4 === 0) ? 'brass' : 'forged_metal', bone, reg);
      } else if (baldricDist <= 2.1 && Math.abs(dx) < 16.5) {
        const isBuckle = dz > 0 && Math.abs(dx) <= 2.2 && Math.abs(yy - 130) <= 2.3;
        const isRivet = Math.abs(baldricDist) < 0.7 && (Math.abs(x) % 5 === 0);
        if (isBuckle) {
          plot(x, yy, z, (Math.abs(dx) < 0.8 && yy === 130) ? c.brassDk : c.brass, 'brass', bone, reg);
        } else if (isRivet) {
          plot(x, yy, z, c.brass, 'brass', bone, reg);
        } else {
          plot(x, yy, z, c.strap, 'fabric', bone, reg);
        }
      } else if (dz < 0) {
        plot(x, yy, z, onDiamondSeam ? c.quiltDk : c.quilt, 'fabric', bone, reg);
      } else {
        plot(x, yy, z, onDiamondSeam ? c.quilt : ((yy % 3 === 0) ? c.cuirassLt : c.cuirass), 'fabric', bone, reg);
      }
    });
  }

  // SPINE waist (y=99..115) with studded adventurer belt and buckle
  for (let y = 99; y <= 115; y += 1) {
    torsoBoxRing(y, 'spine', () => 'ABDOMEN', (x, yy, z, dx, dz, bone, reg) => {
      const isBelt = yy >= 101 && yy <= 106;
      const isBuckle = dz > 0 && isBelt && Math.abs(dx) <= 2.4;
      const isStud = isBelt && !isBuckle && (Math.abs(x) % 4 === 0) && (yy === 103 || yy === 104);
      if (isBuckle) {
        plot(x, yy, z, Math.abs(dx) < 0.8 ? c.brassDk : c.brass, 'brass', bone, reg);
      } else if (isStud) {
        plot(x, yy, z, c.steelHi, 'iron', bone, reg);
      } else if (isBelt) {
        plot(x, yy, z, (yy === 101 || yy === 106) ? c.quiltDk : c.strap, 'fabric', bone, reg);
      } else {
        const seam = Math.abs(dx) % 5 < 1;
        plot(x, yy, z, dz < 0 ? c.quilt : (seam ? c.cuirassDk : c.cuirass), 'fabric', bone, reg);
      }
    });
  }

  // Lower fauld skirt (y=93..98, bound to spine/ABDOMEN for armor_chest mountSlot)
  for (let y = 93; y <= 98; y += 1) {
    torsoBoxRing(y, 'spine', () => 'ABDOMEN', (x, yy, z, dx, dz, bone, reg) => {
      const isTrim = yy === 93;
      const isSidePlate = Math.abs(dx) > 12.5 && yy >= 94 && yy <= 97;
      if (isTrim) {
        plot(x, yy, z, (x % 3 === 0) ? c.brass : c.iron, (x % 3 === 0) ? 'brass' : 'iron', bone, reg);
      } else if (isSidePlate) {
        plot(x, yy, z, yy === 97 ? c.steelHi : c.steelDk, 'forged_metal', bone, reg);
      } else {
        plot(x, yy, z, dz < 0 ? c.quiltDk : c.cuirassDk, 'fabric', bone, reg);
      }
    });
  }

  // Arms: LEFT gets articulated 3-lame forged steel pauldron; RIGHT gets quilted fabric cap
  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const shBone = `shoulder.${side}`;
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Watertight shoulder dome (y=140..145); lower ring moves with upperArm to prevent raise clipping
    for (let y = 140; y <= 145; y += 1) {
      const xMin = isLeft ? -27 : 17;
      const xMax = isLeft ? -18 : 26;
      const zMin = -9;
      const zMax = 6;
      const domeBone = y >= 144 ? shBone : uaBone;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          const onShell = x === xMin || x === xMax || z === zMin || z === zMax || y === 145;
          if (!onShell) continue;
          if (isLeft && x === xMax && y < 145) continue;
          if (!isLeft && x === xMin && y < 145) continue;
          if (!isLeft && x <= 20 && y <= 143 && z === 6) continue;
          if (!isLeft && x >= 26 && y === 144 && z >= -4 && z <= 2) continue;
          if (isLeft) {
            const isRim = y === 145 || y === 140;
            const isRivet = y === 142 && ((z + 8) % 4 === 0);
            plot(x, y, z, isRivet ? c.brass : (isRim ? c.steelHi : c.steel), isRivet ? 'brass' : 'forged_metal', domeBone, uaReg);
          } else {
            plot(x, y, z, y === 145 ? c.strap : c.cuirass, 'fabric', domeBone, uaReg);
          }
        }
      }
    }

    // Watertight upper arm sleeve (y=112..139) with steel pauldron lames on LEFT
    for (let y = 112; y <= 139; y += 1) {
      const f = Math.max(0, Math.min(1, (139 - y) / 27));
      const isLame = isLeft && y >= 129 && y <= 139;
      const isStrap = !isLeft && y >= 123 && y <= 125;
      const xPad = isLame || isStrap ? 1 : 0;
      const zMin = -9 - (isLame ? 1 : 0);
      const zMax = (y >= 123 ? 5 : 4) + (isLame ? 1 : 0);
      const xMin = isLeft ? (-28 - Math.round(f * 5) - xPad) : (18 + Math.round(f * 5));
      const xMax = isLeft ? (-19 - Math.round(f * 5)) : (27 + Math.round(f * 5) + xPad);

      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          if (x !== xMin && x !== xMax && z !== zMin && z !== zMax) continue;
          if (y >= 112 && isLeft && x === xMax && z > zMin && z < zMax) continue;
          if (y >= 112 && !isLeft && x === xMin && z > zMin && z < zMax) continue;
          if (!isLeft && y >= 138 && x <= 21 && z >= 5) continue;
          if (!isLeft && y === 112 && z >= 4) continue;

          if (isLame && (x === xMin || z === zMin || z === zMax)) {
            const lameSeam = y === 134 || y === 129;
            const rivet = lameSeam && (Math.abs(z + 1) === 3);
            plot(x, y, z, rivet ? c.brass : (lameSeam ? c.steelDk : c.steel), rivet ? 'brass' : 'forged_metal', uaBone, uaReg);
          } else if (isStrap) {
            plot(x, y, z, (z === -2 || z === 2) ? c.brass : c.strap, (z === -2 || z === 2) ? 'brass' : 'fabric', uaBone, uaReg);
          } else {
            plot(x, y, z, (y % 4 === 0) ? c.quiltDk : c.quilt, 'fabric', uaBone, uaReg);
          }
        }
      }
    }

    // Watertight reinforced forearm bracers (y=96..111)
    for (let y = 96; y <= 111; y += 1) {
      const xMin = isLeft ? -35 : 21;
      const xMax = isLeft ? -22 : 34;
      const zMin = -8;
      const zMax = 7;
      const isBand = y === 97 || y === 103 || y === 110;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          if (x !== xMin && x !== xMax && z !== zMin && z !== zMax) continue;
          const isRivet = isBand && ((z + x) % 4 === 0);
          plot(x, y, z, isRivet ? c.brass : (isBand ? c.steel : c.strap), isRivet ? 'brass' : (isBand ? 'iron' : 'fabric'), faBone, faReg);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function makeDoubletWearable(opts) {
  const pal = computeDoubletColors(opts?.dyePalette);
  const all = buildDoubletVoxels(pal.c);
  const partMap = {};
  for (const v of all) {
    if (!partMap[v.bone]) partMap[v.bone] = [];
    partMap[v.bone].push(v);
  }
  const wearableParts = Object.keys(partMap).map((bone) => ({ bone, voxels: partMap[bone] }));
  return {
    wearable: {
      id: DOUBLET_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: STEP_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'armor_chest',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    all,
    pal,
  };
}

function packGrid(voxels, lodLevel) {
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
  const grid = new VoxelCraftGrid(
    maxX - minX + 1 + pad * 2,
    maxY - minY + 1 + pad * 2,
    maxZ - minZ + 1 + pad * 2,
    { voxelSizeMeters: STEP_M, materialKeys: MATS },
  );
  const matTable = { fabric: 1, forged_metal: 2, iron: 3, brass: 4 };
  const brushMap = new Map();
  const halfRes = lodLevel >= 1;

  for (const v of voxels) {
    if (halfRes && (((v.x - minX) % 2) || ((v.y - minY) % 2))) continue;
    const gx = v.x - minX + pad;
    const gy = v.y - minY + pad;
    const gz = v.z - minZ + pad;
    const bk = `${v.material}_${v.color}`;
    let brush = brushMap.get(bk);
    if (!brush) {
      const mKind = (v.material === 'fabric') ? 'silk' : 'metal';
      brush = makeScaledPaint(mKind, v.color, STEP_M, { blendBase: 0.28 });
      brushMap.set(bk, brush);
    }
    grid.set(gx, gy, gz, brush(gx, gy, gz), matTable[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, all, pal } = makeDoubletWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packGrid(all, lodLevel);
  const handle = buildCraftAssetHandle(DOUBLET_ID, grid, {
    lodLevel,
    id: DOUBLET_ID,
    entryId: DOUBLET_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
