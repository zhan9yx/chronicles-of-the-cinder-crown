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

// Per-Y interpolated rounded envelope bounds strictly outside HeroBody torso with >= 1cm armor clearance
function armorBounds(y) {
  if (y >= 145) return [-12.0, 11.0, -9.0, 6.0];
  if (y >= 142) {
    const f = (145 - y) / 3;
    return [-12.0 - f * 5.2, 11.0 + f * 5.2, -9.0 - f * 2.2, 6.0 + f * 2.8];
  }
  if (y >= 134) {
    const f = (142 - y) / 8;
    return [-17.2 - f * 2.6, 16.2 + f * 2.6, -11.2 - f * 1.2, 8.8 + f * 2.2];
  }
  if (y >= 122) return [-19.8, 18.8, -12.4, 11.2];
  if (y >= 108) {
    const f = (122 - y) / 14;
    return [-19.8 + f * 3.4, 18.8 - f * 3.4, -12.4 + f * 1.4, 11.2 - f * 2.0];
  }
  if (y >= 100) return [-16.4, 15.4, -11.0, 9.2];
  const f = (100 - y) / 8;
  return [-16.4 - f * 2.2, 15.4 + f * 2.2, -11.0 - f * 0.8, 9.2 + f * 2.0];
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
    const rx = (x1 - x0) * 0.5;
    const rz = (z1 - z0) * 0.5;
    const p = 2.3;
    const wall = 1.65;
    for (let z = Math.floor(z0 - 1); z <= Math.ceil(z1 + 1); z += 1) {
      for (let x = Math.floor(x0 - 1); x <= Math.ceil(x1 + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
        const qi = (Math.abs(dx) / Math.max(1.5, rx - wall)) ** p + (Math.abs(dz) / Math.max(1.5, rz - wall)) ** p;
        if (qo > 1.0 || qi < 1.0) continue;
        shaderFn(x, y, z, dx, dz, bone, regionFn(dz));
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

  // Arms: LEFT gets articulated rounded 3-lame forged steel pauldron; RIGHT gets quilted fabric dome
  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const sgn = isLeft ? -1 : 1;
    const shBone = `shoulder.${side}`;
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Closed rounded shoulder dome (y=138..145) bridging cleanly into gorget collar seam
    for (let y = 138; y <= 145; y += 1) {
      const f = (145 - y) / 7;
      const sx = -0.5 + sgn * (14.5 + f * 7.2);
      const sz = -1.6;
      const rx = 5.4 + f * (isLeft ? 2.8 : 2.3);
      const rz = 7.2 + f * (isLeft ? 1.8 : 1.3);
      const domeBone = y >= 142 ? shBone : uaBone;
      for (let z = Math.floor(sz - rz - 1); z <= Math.ceil(sz + rz + 1); z += 1) {
        for (let x = Math.floor(sx - rx - 1); x <= Math.ceil(sx + rx + 1); x += 1) {
          const d = ((x - sx) / rx) ** 2 + ((z - sz) / rz) ** 2;
          if (d > 1.0) continue;
          if (y < 144 && d < 0.56) continue;
          if (Math.abs(x + 0.5) < 12.2 && z >= -7 && z <= 5 && y < 144) continue;
          if (isLeft) {
            const isRim = y === 145 || y === 138;
            const isRivet = y === 141 && ((z + 8) % 4 === 0);
            plot(x, y, z, isRivet ? c.brass : (isRim ? c.steelHi : c.steel), isRivet ? 'brass' : 'forged_metal', domeBone, uaReg);
          } else {
            plot(x, y, z, y === 145 ? c.strap : c.cuirass, 'fabric', domeBone, uaReg);
          }
        }
      }
    }

    // Continuous tapered upper arm sleeve (y=112..140) with rounded steel pauldron lames on LEFT
    for (let y = 112; y <= 140; y += 1) {
      const f = (140 - y) / 28;
      const isLame = isLeft && y >= 129 && y <= 139;
      const isStrap = !isLeft && y >= 123 && y <= 125;
      const pad = isLame ? 0.9 : (isStrap ? 0.5 : 0);
      const sx = -0.5 + sgn * (21.5 + f * 5.2);
      const sz = -1.6 - Math.sin(f * Math.PI) * 0.8;
      const rx = 7.1 - f * 0.7 + pad;
      const rz = 8.0 - f * 1.0 + pad;
      for (let z = Math.floor(sz - rz - 1); z <= Math.ceil(sz + rz + 1); z += 1) {
        for (let x = Math.floor(sx - rx - 1); x <= Math.ceil(sx + rx + 1); x += 1) {
          const d = ((x - sx) / rx) ** 2 + ((z - sz) / rz) ** 2;
          if (d > 1.0 || d < 0.62) continue;
          if (Math.abs(x + 0.5) < 16.5 && z >= -8 && z <= 6) continue;
          if (isLame && (x - sx) * sgn > -1.5) {
            const lameSeam = y === 134 || y === 129;
            const rivet = lameSeam && (Math.abs(z + 1) === 3);
            plot(x, y, z, rivet ? c.brass : (lameSeam ? c.steelDk : c.steel), rivet ? 'brass' : 'forged_metal', uaBone, uaReg);
          } else if (isStrap) {
            plot(x, y, z, (Math.abs(z + 1) === 3) ? c.brass : c.strap, (Math.abs(z + 1) === 3) ? 'brass' : 'fabric', uaBone, uaReg);
          } else {
            plot(x, y, z, (y % 4 === 0) ? c.quiltDk : c.quilt, 'fabric', uaBone, uaReg);
          }
        }
      }
    }

    // Snug rounded reinforced forearm bracers (y=96..112) replacing oversized block cuffs
    for (let y = 96; y <= 112; y += 1) {
      const f = (112 - y) / 16;
      const fx = -0.5 + sgn * (26.7 + f * 2.2);
      const fz = -1.6 + f * 4.0;
      const rx = 5.9 - f * 0.5;
      const rz = 6.5 - f * 0.5;
      const isBand = y === 97 || y === 103 || y === 110;
      for (let z = Math.floor(fz - rz - 1); z <= Math.ceil(fz + rz + 1); z += 1) {
        for (let x = Math.floor(fx - rx - 1); x <= Math.ceil(fx + rx + 1); x += 1) {
          const d = ((x - fx) / rx) ** 2 + ((z - fz) / rz) ** 2;
          if (d > 1.0 || d < 0.58) continue;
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
