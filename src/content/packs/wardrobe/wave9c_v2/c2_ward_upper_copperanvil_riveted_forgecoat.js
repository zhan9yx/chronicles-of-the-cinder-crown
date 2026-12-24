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

  // Pelvis split coat-tails: y=76..98 (symmetric superellipse clearing hip corners & swinging thighs)
  for (let y = 76; y <= 98; y += 1) {
    const flare = (98 - y) / 22;
    const rx = 19.6 + flare * 3.8;
    const rz = 12.2 + flare * 2.8;
    addForgeShell(fm, y, rx, rz, -1.0, 1.6, 2.6, 'spine', (dx, dz) => (dz >= 0 ? 'ABDOMEN' : 'BACK'), (dx, dz, x, yy) => {
      // Symmetric side stride slits below hip
      if (yy <= 92 && Math.abs(dz) <= 3.6) return null;
      // Clean symmetric front riding split clearing both thighs in step/stride poses
      if (yy <= 92 && dz > 2.0 && Math.abs(dx) <= 4.2 + (92 - yy) * 0.35) return null;
      // Centered narrow back vent
      if (yy <= 86 && dz < -3.0 && Math.abs(dx) <= 1.8) return null;
      if (yy <= 78) return { color: yy === 76 ? p.steelDk : p.steel, material: 'forged_metal' };
      const isRivet = dz > 0 && (yy === 81 || yy === 89) && (Math.abs(Math.round(dx)) === 10 || Math.abs(Math.round(dx)) === 15);
      if (isRivet) return { color: p.copperHi, material: 'brass' };
      const isSplitTrim = yy <= 92 && dz > 2.0 && Math.abs(Math.abs(dx) - (4.2 + (92 - yy) * 0.35)) <= 1.2;
      if (isSplitTrim) return { color: p.copperDk, material: 'brass' };
      const isApron = dz > 2 && Math.abs(dx) <= 11;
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

    // Domed riveted forged pauldron anchored flush onto chest yoke & upper arm (y=137..147)
    const pCx = side < 0 ? -21.5 : 20.5;
    const pCz = -1.6;
    for (let y = 137; y <= 147; y += 1) {
      const f = (y - 137) / 10;
      const rx = 8.4 - f * 1.6;
      const rz = 9.0 - f * 1.6;
      for (let z = -11; z <= 8; z += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const px = Math.round(pCx + dx);
          if (y < 142 && side < 0 && px > -20) continue;
          if (y < 142 && side > 0 && px < 19) continue;
          const dist = Math.hypot(dx / rx, (z - pCz) / rz);
          if (dist > 1.0 || dist < 0.66) continue;
          if (y <= 140 && side * dx < -1.5) continue;
          const isRim = y === 137 || y === 147 || dist >= 0.90;
          const isRivet = (y === 140 || y === 144) && Math.abs(Math.round(z - pCz)) % 4 === 0 && side * dx > 1;
          fm.write(
            px, y, z,
            isRivet ? p.copperHi : isRim ? p.copperDk : p.steel,
            isRivet || isRim ? 'brass' : 'forged_metal',
            shBone, uaReg
          );
        }
      }
    }
    // Curved shoulder yoke cap welding pauldron solidly into chest collar
    for (let s = 0; s <= 10; s += 1) {
      const f = s / 10;
      const px = (side < 0 ? -13 : 12) + side * s;
      const py = Math.round(145.5 + Math.sin(f * Math.PI) * 1.6);
      for (let z = -8; z <= 4; z += 1) {
        if (Math.abs(z + 2.0) > 6.0 - Math.abs(f - 0.5) * 1.8) continue;
        const isRim = z === -8 || z === 4 || s === 10;
        fm.write(px, py, z, isRim ? p.copperDk : p.steel, isRim ? 'brass' : 'forged_metal', shBone, uaReg);
        fm.write(px, py - 1, z, p.steelDk, 'forged_metal', shBone, uaReg);
      }
    }
    // Rear shoulder yoke fill
    for (let y = 144; y <= 149; y += 1) {
      for (let x = -10; x <= 9; x += 1) {
        fm.write(x, y, -10, y === 149 ? p.lining : p.hideDk, 'fabric', 'chest', 'BACK');
      }
    }

    // Continuous upper arm sleeve tube (upperArm.L/R, y=111..139) bridging into pauldron & gauntlet
    for (let y = 111; y <= 139; y += 1) {
      const f = (139 - y) / 28;
      const cx = side < 0 ? -23.0 - f * 4.5 : 22.0 + f * 4.5;
      const cz = -1.8 - f * 0.2;
      const rx = 7.4;
      const rz = 8.2;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.70) continue;
          if (side < 0 && x > -23 && y >= 122 && y <= 139) continue;
          if (side > 0 && x < 22 && y >= 122 && y <= 139) continue;
          const band = y === 114 || y === 126 || y === 137;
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

    // Flared heat-mitt forearm gauntlet cuff (forearm.L/R, y=94..112) overlapping elbow cleanly
    for (let y = 94; y <= 112; y += 1) {
      const f = (112 - y) / 18;
      const cx = side < 0 ? -27.5 - f * 3.0 : 26.5 + f * 3.0;
      const cz = -1.8 + f * 4.6;
      const rx = 6.7 + (f > 0.55 ? (f - 0.55) * 2.2 : 0);
      const rz = 7.2 + (f > 0.55 ? (f - 0.55) * 2.2 : 0);
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.70) continue;
          const cuffTrim = y === 94 || y === 95 || y === 103 || y === 112;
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
const _D2_SEAM_CLEAR = new Set([]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
