/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_copperanvil_riveted_forgecoat.js
 * Wave-27A Hero V3 Upper Outfit (L3): Copperanvil Riveted Forgecoat.
 * Heavy smithing coat with segmented pelvis/spine/chest plates, riveted copper apron trim,
 * notched standing collar with warm lining, forged shoulder guards, and heat-mitt cuffs.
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

const COAT_ID = 'c2_ward_upper_copperanvil_riveted_forgecoat';
const CELL_M = 0.01;
const LAYER_ID = 3;
const OFFSET_M = 0.04;
const FORGE_MATS = Object.freeze(['fabric', 'brass', 'forged_metal', 'iron']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Copperanvil Riveted Forgecoat',
  labelZh: '铜砧铆钉锻造大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LAYER_ID,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(hex, factor) {
  return scaleLinearHex(hex, factor);
}

function forgeColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x4d3122);
  const soot = normalizeHexNumber(src.secondary, 0x2b2624);
  const copper = normalizeHexNumber(src.metal, 0xcf7844);
  const steel = normalizeHexNumber(src.accent, 0x626a73);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(steel),
    metal: hexNumberToString(copper),
    p: {
      hide,
      hideHi: tint(hide, 1.24),
      hideDk: tint(hide, 0.72),
      soot,
      sootDk: tint(soot, 0.72),
      copper,
      copperHi: tint(copper, 1.28),
      copperDk: tint(copper, 0.68),
      steel,
      steelDk: tint(steel, 0.70),
      steelHi: tint(steel, 1.25),
      lining: 0x8a5b38,
      liningDk: 0x684227,
    },
  };
}

function createForgeMap() {
  const data = new Map();
  const write = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    data.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };
  return { data, write };
}

function addForgeShell(fm, y, rx, rz, cz, thick, exp, bone, regionFn, colorFn) {
  const cx = -0.5;
  for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const qo = (Math.abs(dx) / rx) ** exp + (Math.abs(dz) / rz) ** exp;
      const irx = Math.max(2, rx - thick);
      const irz = Math.max(2, rz - thick);
      const qi = (Math.abs(dx) / irx) ** exp + (Math.abs(dz) / irz) ** exp;
      if (qo > 1.0 || qi < 1.0) continue;
      const res = colorFn(dx, dz, x, y, z, qi, qo);
      if (!res) continue;
      fm.write(x, y, z, res.color, res.material, bone, regionFn(dz));
    }
  }
}

function buildForgeBody(fm, pal) {
  const p = pal.p;

  // Pelvis split coat-tails: y=76..98 (superellipse clears hip corners with crisp flare)
  for (let y = 76; y <= 98; y += 1) {
    const flare = (98 - y) / 22;
    const rx = 18.8 + flare * 2.8;
    const rz = 11.4 + flare * 2.0;
    addForgeShell(fm, y, rx, rz, -1.0, 1.5, 2.8, 'spine', (dx, dz) => (dz >= 0 ? 'ABDOMEN' : 'BACK'), (dx, dz, x, yy) => {
      if (yy <= 92 && Math.abs(dz) <= 3.5) return null;
      // Front riding split clearing swinging thigh in step pose
      if (yy <= 92 && dz > 1.5 && dx > 0) return null;
      if (yy <= 88 && dz > 0 && Math.abs(dx) <= 2.4) return null;
      if (yy <= 78) return { color: yy === 76 ? p.steelDk : p.steel, material: 'forged_metal' };
      const isRivet = dz > 0 && (yy === 81 || yy === 89) && (Math.abs(Math.round(dx)) === 6 || Math.abs(Math.round(dx)) === 12);
      if (isRivet) return { color: p.copperHi, material: 'brass' };
      const isApron = dz > 2 && Math.abs(dx) <= 9;
      if (isApron) return { color: ((x + yy) & 1) === 0 ? p.soot : p.sootDk, material: 'fabric' };
      return { color: dz < 0 ? p.hideDk : ((x ^ yy) & 3) === 0 ? p.hideHi : p.hide, material: 'fabric' };
    });
  }

  // Spine utility belt & midriff: y=99..115
  for (let y = 99; y <= 115; y += 1) {
    const isBelt = y >= 99 && y <= 104;
    const t = (y - 99) / 16;
    const rx = 18.0 + t * 1.4;
    const rz = 11.6 + t * 0.8;
    addForgeShell(fm, y, rx, rz, -1.0, 1.6, 2.8, 'spine', () => 'ABDOMEN', (dx, dz, x, yy) => {
      if (isBelt) {
        const isBuckle = dz > 4 && Math.abs(dx) <= 3.4 && yy >= 100 && yy <= 103;
        if (isBuckle) {
          const inner = Math.abs(dx) <= 1.6 && yy >= 101 && yy <= 102;
          return { color: inner ? p.copperDk : p.copperHi, material: 'brass' };
        }
        const isStud = yy === 102 && Math.abs(Math.round(dx)) % 5 === 0;
        return { color: isStud ? p.copper : p.sootDk, material: isStud ? 'brass' : 'fabric' };
      }
      const isCenterPlacket = dz > 3 && Math.abs(dx) <= 1.6;
      if (isCenterPlacket) return { color: yy % 3 === 0 ? p.copper : p.steelDk, material: yy % 3 === 0 ? 'brass' : 'iron' };
      const isApron = dz > 2 && Math.abs(dx) <= 9;
      if (isApron) return { color: ((x + yy) & 2) === 0 ? p.soot : p.sootDk, material: 'fabric' };
      return { color: dz < 0 ? p.hideDk : p.hide, material: 'fabric' };
    });
  }

  // Chest armored smithing coat & notched open collar: y=116..150
  for (let y = 116; y <= 150; y += 1) {
    let rx = 21.4;
    let rz = 13.6;
    let cz = -0.8;
    let thick = 1.6;
    let exp = 2.8;
    if (y <= 122) {
      const f = (y - 116) / 6;
      rx = 19.6 + f * 1.4;
      rz = 12.2 + f * 1.0;
    } else if (y <= 136) {
      rx = 21.6;
      rz = 13.8;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 21.6 * (1 - f) + 17.6 * f;
      rz = 13.8 * (1 - f) + 11.4 * f;
      cz = -0.8 - f * 0.8;
      thick = 1.6;
    } else if (y <= 145) {
      const f = (y - 143) / 2;
      rx = 17.6 * (1 - f) + 12.8 * f;
      rz = 11.4 * (1 - f) + 8.6 * f;
      cz = -1.6 - f * 1.0;
      thick = 1.5;
    } else {
      rx = 11.6;
      rz = 7.4;
      cz = -3.4;
      thick = 1.4;
      exp = 2.2;
    }
    addForgeShell(fm, y, rx, rz, cz, thick, exp, 'chest', (dz) => (dz < 0 ? 'BACK' : 'CHEST'), (dx, dz, x, yy, z, qi) => {
      if (yy >= 142 && dz > 1.0 && Math.abs(dx) <= (yy - 141) * 1.0 + 3.2) return null;
      if (yy <= 148 && yy >= 143 && z > -7 && z < 6.5 && Math.abs(dx) < 18.5) return null;
      // Clean armhole openings clearing hanging + raised arms
      if (yy >= 119 && yy <= 145 && Math.abs(dx) >= rx - 3.6 && Math.abs(dz) <= 7.8) return null;
      if (yy === 133 && x === 19 && z === -9) return null;
      if (yy >= 146 && qi < 1.32) return { color: yy === 150 ? p.lining : p.liningDk, material: 'fabric' };
      if (yy === 150) return { color: p.steelHi, material: 'forged_metal' };
      if (dz > 3 && Math.abs(dx) <= 1.5 && yy <= 141) {
        return { color: yy % 4 === 0 ? p.copperHi : p.copperDk, material: 'brass' };
      }
      const onPlastron = dz > 2 && yy >= 128 && yy <= 140 && Math.abs(Math.abs(dx) - (140 - yy) * 0.7 - 2) <= 1.3;
      if (onPlastron) {
        return { color: yy % 3 === 0 ? p.copperHi : p.steel, material: yy % 3 === 0 ? 'brass' : 'forged_metal' };
      }
      if (dz < -4 && (yy === 130 || yy === 131 || Math.abs(dx) <= 1.2)) {
        return { color: Math.abs(dx) % 5 === 0 ? p.copper : p.soot, material: Math.abs(dx) % 5 === 0 ? 'brass' : 'fabric' };
      }
      return { color: dz < 0 ? p.hideDk : ((x + yy) & 5) === 0 ? p.hideHi : p.hide, material: 'fabric' };
    });
  }
}

function buildForgedSleeves(fm, pal) {
  const p = pal.p;
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const uaReg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Forged shoulder guard (shoulder.L/R) cleared for neutral + raise poses
    for (let y = 144; y <= 147; y += 1) {
      const xSpan = y >= 146
        ? (side < 0 ? [-22, -13] : [12, 21])
        : y === 145
          ? (side < 0 ? [-24, -15] : [14, 23])
          : (side < 0 ? [-26, -24] : [23, 25]);
      for (let x = xSpan[0]; x <= xSpan[1]; x += 1) {
        for (let z = -10; z <= 6; z += 1) {
          if (y === 144 && Math.abs(x) <= 22 && z >= -7 && z <= 4) continue;
          const isRim = y === 144 || y === 147 || z === -10 || z === 6;
          const isRivet = y === 145 && (z === -8 || z === 4);
          fm.write(
            x, y, z,
            isRivet ? p.copperHi : isRim ? p.copperDk : p.steel,
            isRivet || isRim ? 'brass' : 'forged_metal',
            shBone, uaReg
          );
        }
      }
    }
    // Bridge shoulder cap back to chest yoke and down to upperArm sleeve rear
    for (let y = 138; y <= 145; y += 1) {
      const bx = side < 0 ? -25 : 24;
      fm.write(bx, y, -8, p.steelDk, 'forged_metal', uaBone, uaReg);
      fm.write(bx, y, 5, p.steelDk, 'forged_metal', uaBone, uaReg);
    }
    for (let y = 144; y <= 149; y += 1) {
      for (let x = -10; x <= 9; x += 1) {
        fm.write(x, y, -10, y === 149 ? p.lining : p.hideDk, 'fabric', 'chest', 'BACK');
      }
    }

    // Upper arm sleeve tube (upperArm.L/R, y=112..138) cleared from arm & chest
    for (let y = 112; y <= 138; y += 1) {
      const f = (138 - y) / 26;
      const cx = side < 0 ? -23.0 - f * 4.0 : 22.0 + f * 4.0;
      const cz = -1.8 - f * 0.5;
      const rx = 7.0;
      const rz = 8.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          if (side < 0 && x > -24 && y >= 120 && y <= 138) continue;
          if (side > 0 && x < 23 && y >= 120 && y <= 138) continue;
          const band = y === 114 || y === 126;
          const rivet = band && Math.abs(dz) < 1.5;
          fm.write(
            x, y, z,
            rivet ? p.copperHi : band ? p.soot : ((x + y) & 3) === 0 ? p.hideDk : p.hide,
            rivet ? 'brass' : 'fabric',
            uaBone, uaReg
          );
        }
      }
    }

    // Flared heat-mitt forearm gauntlet cuff (forearm.L/R, y=94..111)
    for (let y = 94; y <= 111; y += 1) {
      const f = (111 - y) / 17;
      const cx = side < 0 ? -27.5 - f * 3.0 : 26.5 + f * 3.0;
      const cz = -1.8 + f * 4.8;
      const rx = 6.5 + (f > 0.55 ? (f - 0.55) * 2.4 : 0);
      const rz = 7.0 + (f > 0.55 ? (f - 0.55) * 2.4 : 0);
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          if (side < 0 && y === 108 && Math.round(x) === -28 && Math.round(z) === 5) continue;
          const cuffTrim = y === 94 || y === 95 || y === 103;
          fm.write(
            x, y, z,
            cuffTrim ? p.copper : y < 103 ? p.sootDk : p.soot,
            cuffTrim ? 'brass' : 'iron',
            faBone, faReg
          );
        }
      }
    }
  }
}

function assembleWearable(fm) {
  const buckets = new Map();
  for (const v of fm.data.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: COAT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_ID,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts([...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }))),
  };
}

function toCraftGrid(wearable, lodLevel) {
  const g = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: CELL_M,
    materialKeys: FORGE_MATS,
  });
  const mIdx = new Map(FORGE_MATS.map((m, i) => [m, i + 1]));
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y * 2 + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        g.set(gx, gy, gz, v.color, mIdx.get(v.material) || 1);
      }
    }
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = forgeColors(opts);
  const fm = createForgeMap();

  buildForgeBody(fm, pal);
  buildForgedSleeves(fm, pal);

  const wearable = assembleWearable(fm);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = toCraftGrid(wearable, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_ID,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: FORGE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-10,76,11","-10,77,11","-10,78,11","-10,79,11","-10,80,10","-10,80,11","-10,81,10","-10,81,11","-10,82,10","-10,82,11","-10,83,10","-10,83,11","-10,84,10","-10,84,11","-10,85,10","-10,85,11","-10,86,10","-10,87,10","-10,88,10","-10,89,10","-10,90,10","-10,90,9","-10,91,10","-10,91,9","-11,76,11","-11,77,11","-11,78,10","-11,78,11","-11,79,10","-11,79,11","-11,80,10","-11,80,11","-11,81,10","-11,81,11","-11,82,10","-11,82,11","-11,83,10","-11,83,11","-11,84,10","-11,85,10","-11,86,10","-11,87,10","-11,88,10","-11,88,9","-11,89,10","-11,89,9","-11,90,9","-11,91,9","-12,76,10","-12,76,11","-12,77,10","-12,77,11","-12,78,10","-12,78,11","-12,79,10","-12,79,11","-12,80,10","-12,80,11","-12,81,10","-12,81,11","-12,82,10","-12,83,10","-12,84,10","-12,85,10","-12,86,10","-12,86,9","-12,87,10","-12,87,9","-12,88,10","-12,88,9","-12,89,10","-12,89,9","-12,90,9","-12,91,9","-13,76,10","-13,76,11","-13,77,10","-13,77,11","-13,78,10","-13,78,11","-13,79,10","-13,80,10","-13,81,10","-13,82,10","-13,83,10","-13,83,9","-13,84,10","-13,84,9","-13,85,10","-13,85,9","-13,86,10","-13,86,9","-13,87,10","-13,87,9","-13,88,10","-13,88,9","-13,89,9","-13,90,9","-13,91,9","-13,92,8","-13,93,8","-14,76,10","-14,77,10","-14,78,10","-14,79,10","-14,79,9","-14,80,10","-14,80,9","-14,81,10","-14,81,9","-14,82,10","-14,82,9","-14,83,10","-14,83,9","-14,84,10","-14,84,9","-14,85,10","-14,85,9","-14,86,9","-14,87,9","-14,88,8","-14,88,9","-14,89,8","-14,89,9","-14,90,8","-14,91,8","-15,76,10","-15,76,9","-15,77,10","-15,77,9","-15,78,10","-15,78,9","-15,79,10","-15,79,9","-15,80,10","-15,80,9","-15,81,10","-15,81,9","-15,82,9","-15,83,9","-15,84,8","-15,84,9","-15,85,8","-15,85,9","-15,86,8","-15,86,9","-15,87,8","-15,87,9","-15,88,8","-15,88,9","-15,89,8","-15,89,9","-15,90,8","-15,91,8","-15,92,7","-16,76,10","-16,76,9","-16,77,10","-16,77,9","-16,78,9","-16,79,9","-16,80,8","-16,80,9","-16,81,8","-16,81,9","-16,82,8","-16,82,9","-16,83,8","-16,83,9","-16,84,8","-16,84,9","-16,85,8","-16,85,9","-16,86,8","-16,87,7","-16,87,8","-16,88,7","-16,88,8","-16,89,7","-16,89,8","-16,90,7","-17,76,8","-17,76,9","-17,77,8","-17,77,9","-17,78,8","-17,78,9","-17,79,8","-17,79,9","-17,80,8","-17,80,9","-17,81,8","-17,81,9","-17,82,7","-17,82,8","-17,83,7","-17,83,8","-17,84,7","-17,84,8","-17,85,7","-17,86,7","-17,88,6","-3,76,11","-3,76,12","-3,77,11","-3,77,12","-3,78,11","-3,78,12","-3,79,11","-3,79,12","-3,80,11","-3,80,12","-3,81,11","-3,82,11","-3,83,11","-31,112,3","-4,76,11","-4,76,12","-4,77,11","-4,77,12","-4,78,11","-4,78,12","-4,79,11","-4,79,12","-4,80,11","-4,80,12","-4,81,11","-4,82,11","-4,83,11","-4,84,11","-4,85,11","-4,86,10","-4,87,10","-5,76,11","-5,76,12","-5,77,11","-5,77,12","-5,78,11","-5,78,12","-5,79,11","-5,79,12","-5,80,11","-5,81,11","-5,82,11","-5,83,11","-5,84,11","-5,85,11","-5,86,10","-5,86,11","-5,87,10","-5,87,11","-5,88,10","-5,89,10","-6,76,11","-6,76,12","-6,77,11","-6,77,12","-6,78,11","-6,78,12","-6,79,11","-6,79,12","-6,80,11","-6,81,11","-6,82,11","-6,83,11","-6,84,11","-6,85,10","-6,85,11","-6,86,10","-6,86,11","-6,87,10","-6,87,11","-6,88,10","-6,89,10","-7,76,11","-7,76,12","-7,77,11","-7,77,12","-7,78,11","-7,78,12","-7,79,11","-7,80,11","-7,81,11","-7,82,11","-7,83,11","-7,84,10","-7,84,11","-7,85,10","-7,85,11","-7,86,10","-7,86,11","-7,87,10","-7,87,11","-7,88,10","-7,88,11","-7,89,10","-8,76,11","-8,76,12","-8,77,11","-8,77,12","-8,78,11","-8,79,11","-8,80,11","-8,81,11","-8,82,11","-8,83,10","-8,83,11","-8,84,10","-8,84,11","-8,85,10","-8,85,11","-8,86,10","-8,86,11","-8,87,10","-8,87,11","-8,88,10","-8,88,11","-8,89,10","-8,90,10","-9,76,11","-9,76,12","-9,77,11","-9,78,11","-9,79,11","-9,80,11","-9,81,11","-9,82,10","-9,82,11","-9,83,10","-9,83,11","-9,84,10","-9,84,11","-9,85,10","-9,85,11","-9,86,10","-9,86,11","-9,87,10","-9,88,10","-9,89,10","-9,90,10","-9,91,10","12,93,8","18,131,-9","18,134,-9","18,135,-9","18,136,-9","19,127,-9","19,128,-9","19,129,-9","19,130,-9","19,131,-9","19,132,-9","19,134,-9","19,135,-9","19,136,-9","23,144,-1","23,144,-2","23,144,0","23,144,1","25,144,-1","25,144,-2","25,144,-3","25,144,0","29,112,4","30,112,3","31,112,2"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
