/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_shawl_moondew_velvet.js
 * Wave-27A V3 Iconic Hero Garment (L3, upper_outfit / outer_top): Moondew Velvet Shawl.
 * Deep twilight-plum velvet draped shoulder shawl with scalloped silver-lace border,
 * opal brooch, corseted lilac bodice, peplum hem, and delicate opal-trimmed lace cuffs.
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

const SHAWL_ID = 'c9_sig_shawl_moondew_velvet';
const CELL = 0.01;
const OFFSET = 0.025;
const SHAWL_MATS = Object.freeze(['silk', 'fabric', 'metal', 'silk', 'emissive_rune']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHAWL_ID,
  entryId: SHAWL_ID,
  label: 'Moondew Velvet Shawl',
  labelZh: 'Moondew Velvet Shawl',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'V3-HERO',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave15a_v2/c9_sig_shawl_moondew_velvet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixMoondewPalette(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const velvet = normalizeHexNumber(dp.primary, 0x3b2254);
  const lilac = normalizeHexNumber(dp.secondary, 0x7c629c);
  const opal = normalizeHexNumber(dp.accent, 0x7be0dc);
  const silver = normalizeHexNumber(dp.metal, 0xcad2e0);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(lilac),
    accent: hexNumberToString(opal),
    metal: hexNumberToString(silver),
    v: {
      velvetLit: scaleLinearHex(velvet, 1.32),
      velvetMid: velvet,
      velvetDeep: scaleLinearHex(velvet, 0.65),
      lilacHi: scaleLinearHex(lilac, 1.24),
      lilacMid: lilac,
      lilacShade: scaleLinearHex(lilac, 0.72),
      opalGlow: 0xbafaf6,
      opalMid: opal,
      opalDeep: scaleLinearHex(opal, 0.68),
      silvBright: scaleLinearHex(silver, 1.14),
      silvMid: silver,
      silvDark: scaleLinearHex(silver, 0.68),
    },
  };
}

class VelvetLoom {
  constructor() {
    this.grid = new Map();
  }

  plot(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.grid.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }

  collect(bones) {
    const out = [];
    for (const b of bones) {
      const voxels = [];
      for (const node of this.grid.values()) {
        if (node.bone === b) voxels.push(node);
      }
      if (voxels.length > 0) out.push({ bone: b, voxels });
    }
    return out;
  }
}

function softBox(val, p = 0.56) {
  return Math.sign(val) * Math.pow(Math.abs(val), p);
}

function bodiceProfile(y) {
  if (y <= 98) {
    const flare = (98 - y) * 0.28;
    return { rx: 19.8 + flare, rzF: 11.4 + flare * 0.5, rzB: 13.0 + flare * 0.6, bone: 'pelvis', reg: 'PELVIS' };
  }
  if (y <= 115) {
    const f = (y - 99) / 16;
    return { rx: 18.8 + f * 1.4, rzF: 10.8 + f * 1.0, rzB: 12.2 + f * 1.2, bone: 'spine', reg: 'ABDOMEN' };
  }
  if (y <= 135) {
    const swell = Math.sin(((y - 116) / 19) * Math.PI) * 0.8;
    return { rx: 21.8 + swell, rzF: 13.0 + swell * 0.4, rzB: 14.0 + swell * 0.4, bone: 'chest', reg: 'CHEST' };
  }
  if (y <= 142) {
    const f = (y - 135) / 7;
    return { rx: 21.2 - f * 1.2, rzF: 12.2 - f * 1.2, rzB: 13.4 - f * 0.6, bone: 'chest', reg: 'CHEST' };
  }
  return { rx: 19.0, rzF: 10.4, rzB: 12.4, bone: 'chest', reg: 'CHEST' };
}

function sewEveningBodice(loom, v) {
  for (let y = 92; y <= 143; y += 1) {
    const p = bodiceProfile(y);
    const total = 360;
    for (let i = 0; i < total; i += 1) {
      const ang = (i / total) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rz = sa >= 0 ? p.rzF : p.rzB;
      const px = Math.round(-0.5 + softBox(ca, 0.72) * p.rx);
      const pz = Math.round(-0.5 + softBox(sa, 0.72) * rz);

      if (y >= 116 && y <= 143 && Math.abs(px + 0.5) >= 18 && pz >= -10 && pz <= 7) continue;
      if (y >= 138 && sa > 0.50 && Math.abs(px + 0.5) < (y - 137) * 1.6) continue;

      const isPeplumEdge = y <= 94;
      const isWaistBand = y >= 103 && y <= 106;
      const isCorsetLace = sa > 0.72 && y >= 107 && y <= 136 && Math.abs(px + 0.5) <= 2 && (((y + px) % 3) === 0);
      const isDewDot = !isPeplumEdge && !isWaistBand && ((Math.abs(px * 5 + y * 11) % 37) === 0);
      const isBack = sa < 0;
      const reg = p.bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : p.reg;

      let col = isBack ? v.velvetDeep : v.lilacMid;
      let mat = isBack ? 'silk' : 'fabric';
      if (isPeplumEdge) {
        col = y === 92 ? v.silvBright : (y === 93 ? v.silvMid : v.velvetLit);
        mat = y <= 93 ? 'metal' : 'silk';
      } else if (isWaistBand) {
        col = (y === 103 || y === 106) ? v.silvDark : v.velvetMid;
        mat = (y === 103 || y === 106) ? 'metal' : 'silk';
      } else if (isCorsetLace) {
        col = v.silvBright;
        mat = 'metal';
      } else if (isDewDot) {
        col = v.opalMid;
        mat = 'silk';
      } else if (!isBack && ((px + y) % 6 === 0)) {
        col = v.lilacHi;
      } else if (!isBack && ((px * 2 + y) % 7 === 0)) {
        col = v.lilacShade;
      } else if (isBack && ((px * 2 + y) % 5 === 0)) {
        col = v.velvetMid;
      }

      loom.plot(px, y, pz, col, mat, p.bone, reg);
    }
  }
}

function drapeScallopedShawl(loom, v) {
  // Opulent plum velvet shoulder shawl with scalloped silver-lace V-drape border
  for (let y = 108; y <= 145; y += 1) {
    const drop = (145 - y) / 37;
    const rx = 22.4 - (y > 141 ? (y - 141) * 1.1 : 0) + (y < 128 ? drop * 2.0 : 0);
    const rzF = 13.6 - (y > 141 ? (y - 141) * 0.8 : 0);
    const rzB = 14.8 + drop * 2.2;
    const steps = 320;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);

      // Keep armhole sides clear below y=144 for raise pose freedom
      if (y <= 144 && Math.abs(ca) > 0.72 && sa > -0.55 && sa < 0.55) continue;

      const scallop = Math.abs(Math.sin(a * 7)) * 2.2;
      const floorY = sa < 0
        ? 110 + (1 - Math.abs(sa)) * 18 + scallop
        : 129 + Math.abs(ca) * 7 + scallop * 0.7;
      if (y < floorY) continue;
      if (sa > 0.55 && y > 139 && Math.abs(ca) < 0.25) continue;

      const px = Math.round(-0.5 + softBox(ca, 0.72) * rx);
      const pz = Math.round(-0.5 + softBox(sa, 0.72) * (sa >= 0 ? rzF : rzB));
      if (y <= 143 && Math.abs(px + 0.5) >= 18 && pz >= -10 && pz <= 7) continue;
      const isLace = y <= floorY + 2.2;
      const isDewBead = isLace && (i % 20 === 0);
      const isRidge = y === 145;
      const bone = y >= 116 ? 'chest' : 'spine';
      const reg = bone === 'chest' ? (sa < 0 ? 'BACK' : 'CHEST') : 'ABDOMEN';

      let col = v.velvetMid;
      let mat = 'silk';
      if (isDewBead) {
        col = (i % 40 === 0) ? v.opalGlow : v.opalDeep;
        mat = (i % 40 === 0) ? 'emissive_rune' : 'silk';
      } else if (isLace || isRidge) {
        col = (y <= floorY + 0.9 || isRidge) ? v.silvBright : v.silvMid;
        mat = 'metal';
      } else if (((px * 3 + y * 5) % 11) === 0) {
        col = v.velvetLit;
      } else if (((px + y * 2) % 6) === 0) {
        col = v.velvetDeep;
      }

      loom.plot(px, y, pz, col, mat, bone, reg);
    }
  }
}

function inlayOpalBrooch(loom, v) {
  // Oval teal-opal & silver moon-leaf brooch at center front neckline
  for (let y = 132; y <= 139; y += 1) {
    for (let x = -3; x <= 2; x += 1) {
      const dx = (x + 0.5) / 2.6;
      const dy = (y - 135.5) / 3.4;
      const d = Math.hypot(dx, dy);
      if (d > 1.1) continue;
      if (d > 0.72) {
        loom.plot(x, y, 13, v.silvBright, 'metal', 'chest', 'CHEST');
      } else {
        loom.plot(x, y, 13, v.opalMid, 'silk', 'chest', 'CHEST');
        loom.plot(x, y, 14, d < 0.42 ? v.opalGlow : v.opalMid, d < 0.42 ? 'emissive_rune' : 'silk', 'chest', 'CHEST');
      }
    }
  }
}

function craftVelvetSleeves(loom, v) {
  for (const side of [-1, 1]) {
    const sh = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const ua = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const fa = side < 0 ? 'forearm.L' : 'forearm.R';
    const uaReg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Plum velvet shoulder puff cap cleanly above shoulder.L/R
    for (let y = 144; y <= 147; y += 1) {
      const cx = side < 0 ? -19.5 : 18.5;
      const cz = -1.5;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + softBox(Math.cos(a), 0.85) * 5.4);
        const pz = Math.round(cz + softBox(Math.sin(a), 0.85) * 7.2);
        if (side * px < 17) continue;
        loom.plot(px, y, pz, y === 147 ? v.silvBright : v.velvetMid, y === 147 ? 'metal' : 'silk', sh, uaReg);
      }
    }

    // Slender lilac silk upper sleeve (y=112..142)
    for (let y = 112; y <= 142; y += 1) {
      const f = (142 - y) / 30;
      const cx = side < 0 ? (-23.0 - f * 4.5) : (22.0 + f * 4.5);
      const cz = -2.0;
      const rx = 6.2 + f * 0.4;
      const rz = 7.4;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + softBox(Math.cos(a), 0.85) * rx);
        const pz = Math.round(cz + softBox(Math.sin(a), 0.85) * rz);
        if (y >= 118 && Math.abs(px + 0.5) < 21.5) continue;
        if (y >= 137 && pz > -8 && pz < 5 && Math.abs(px + 0.5) < 26) continue;
        const isBand = (y === 124 || y === 125);
        loom.plot(
          px,
          y,
          pz,
          isBand ? v.silvMid : (y % 4 === 0 ? v.lilacHi : (y % 3 === 0 ? v.lilacShade : v.lilacMid)),
          isBand ? 'metal' : 'silk',
          ua,
          uaReg,
        );
      }
    }

    // Scalloped silver-lace flared forearm cuff with opal dewdrops
    for (let y = 98; y <= 111; y += 1) {
      const f = (111 - y) / 13;
      const cx = side < 0 ? (-28.5 - f * 1.5) : (27.5 + f * 1.5);
      const cz = -1.2 + f * 2.5;
      const rx = 6.0 + f * 1.4;
      const rz = 6.8 + f * 1.2;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + softBox(Math.cos(a), 0.85) * rx);
        const pz = Math.round(cz + softBox(Math.sin(a), 0.85) * rz);
        if (y >= 108 && Math.abs(px + 0.5) < 23.5) continue;
        const isLaceEdge = y <= 100 || y === 111;
        const isDew = y === 99 && (i % 20 === 0);
        loom.plot(
          px,
          y,
          pz,
          isDew ? v.opalGlow : (isLaceEdge ? v.silvBright : v.velvetMid),
          isDew ? 'emissive_rune' : (isLaceEdge ? 'metal' : 'silk'),
          fa,
          faReg,
        );
      }
    }
  }
}

function assembleMoondew(options) {
  const pal = mixMoondewPalette(options);
  const loom = new VelvetLoom();
  sewEveningBodice(loom, pal.v);
  drapeScallopedShawl(loom, pal.v);
  inlayOpalBrooch(loom, pal.v);
  craftVelvetSleeves(loom, pal.v);

  return {
    wearable: {
      id: SHAWL_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: loom.collect([
        'pelvis', 'spine', 'chest',
        'shoulder.L', 'shoulder.R',
        'upperArm.L', 'upperArm.R',
        'forearm.L', 'forearm.R',
      ]),
    },
    pal,
  };
}

function rasterizeShawl(wearable, lodLevel) {
  const matIndex = Object.fromEntries(SHAWL_MATS.map((m, idx) => [m, idx + 1]));
  const grid = new VoxelCraftGrid(76, 66, 40, {
    voxelSizeMeters: CELL,
    materialKeys: SHAWL_MATS,
  });
  const surfMap = { silk: 'silk', fabric: 'silk', metal: 'metal', glaze: 'silk', emissive_rune: 'silk' };
  const painters = new Map();
  const tone = (mat, hex, x, y, z) => {
    const surf = surfMap[mat] || 'silk';
    const key = `${surf}-${hex}`;
    let fn = painters.get(key);
    if (!fn) {
      fn = makeScaledPaint(surf, hex, CELL, { blendBase: 0.14 });
      painters.set(key, fn);
    }
    return fn(x, y, z);
  };

  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (((v.x + v.y + v.z) & 1) !== 0 || (v.z & 1) !== 0)) continue;
      const gx = v.x + 38;
      const gy = v.y - 86;
      const gz = v.z + 21;
      if (grid.inBounds(gx, gy, gz)) {
        grid.set(gx, gy, gz, tone(v.material, v.color, gx, gy, gz), matIndex[v.material] || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = assembleMoondew(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel)
    ? opts.lodLevel
    : (opts.lod === 1 ? 1 : 0);
  const grid = rasterizeShawl(wearable, lodLevel);

  const handle = buildCraftAssetHandle(SHAWL_ID, grid, {
    lodLevel,
    id: SHAWL_ID,
    entryId: SHAWL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'V3-HERO',
    hasDynamicCloth: false,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SHAWL_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
