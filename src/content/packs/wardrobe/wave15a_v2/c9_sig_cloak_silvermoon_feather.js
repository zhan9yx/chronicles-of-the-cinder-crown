/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_silvermoon_feather.js
 * Wave-27A V3 Iconic Hero Garment (L4, cloak_backpiece / cape): Silvermoon Feather Cloak.
 * Ceremonial pearl-white and starlight-silver swan-feather mantle with sweeping wing-crests,
 * sapphire crescent medallion clasp, fluted moon-petal train, and clothPanel.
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

const MOON_ID = 'c9_sig_cloak_silvermoon_feather';
const VOX_M = 0.01;
const OFFSET_M = 0.032;
const MOON_MAT_KEYS = Object.freeze(['feather', 'silk', 'metal', 'metal', 'emissive_rune']);
const UNCOVERED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const MOON_CLOTH_PANEL = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MOON_ID,
  entryId: MOON_ID,
  label: 'Silvermoon Feather Cloak',
  labelZh: 'Silvermoon Feather Cloak',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'V3-HERO',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX_M,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: UNCOVERED,
  declaredOpenings: Object.freeze(['neck_arc', 'front_open', 'petal_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: MOON_CLOTH_PANEL,
  sourceRefPath: 'src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_silvermoon_feather.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function createMoonShades(opts) {
  const input = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pearl = normalizeHexNumber(input.primary, 0xe2e6ee);
  const twilight = normalizeHexNumber(input.secondary, 0x4b5c82);
  const sapphire = normalizeHexNumber(input.accent, 0x2c5698);
  const silver = normalizeHexNumber(input.metal, 0xb6c4d8);
  return {
    primary: hexNumberToString(pearl),
    secondary: hexNumberToString(twilight),
    accent: hexNumberToString(sapphire),
    metal: hexNumberToString(silver),
    c: {
      pearlBright: scaleLinearHex(pearl, 1.09),
      pearlPure: pearl,
      pearlMist: scaleLinearHex(pearl, 0.87),
      pearlShade: scaleLinearHex(pearl, 0.74),
      twilLight: scaleLinearHex(twilight, 1.24),
      twilMid: twilight,
      twilDeep: scaleLinearHex(twilight, 0.68),
      sapphGlow: 0x6ea8ff,
      sapphMid: sapphire,
      sapphDeep: scaleLinearHex(sapphire, 0.65),
      silvBright: scaleLinearHex(silver, 1.18),
      silvMid: silver,
      silvDark: scaleLinearHex(silver, 0.70),
    },
  };
}

function makePlumeWriter() {
  const dict = new Map();
  return {
    write(x, y, z, color, material, bone, region, cloth) {
      const kx = Math.round(x);
      const ky = Math.round(y);
      const kz = Math.round(z);
      const rec = { x: kx, y: ky, z: kz, color: color & 0xffffff, material, bone, region };
      if (cloth) rec.cloth = true;
      dict.set(`${kx},${ky},${kz}`, rec);
    },
    toBoneParts(bones) {
      const out = [];
      for (const bone of bones) {
        const voxels = [];
        for (const v of dict.values()) {
          if (v.bone === bone) voxels.push(v);
        }
        if (voxels.length > 0) out.push({ bone, voxels });
      }
      return out;
    },
  };
}

function engraveCrescentSeal(dx, y) {
  const rOuter = Math.hypot(dx, y - 98);
  const rInner = Math.hypot(dx - 2.6, y - 99);
  return rOuter <= 6.2 && rInner >= 4.4;
}

function layerPlumeTrain(writer, c) {
  // Tapered moon-petal ceremonial feather train from y=44..144
  for (let y = 44; y <= 144; y += 1) {
    const t = (144 - y) / 100;
    // Graceful petal swell around mid-back, tapering cleanly to a point near y=44
    const envelope = t < 0.45
      ? 18 + Math.sin((t / 0.45) * (Math.PI * 0.5)) * 7
      : Math.max(3, 25 * Math.cos(((t - 0.45) / 0.55) * (Math.PI * 0.47)));
    const halfSpan = Math.round(envelope);
    const zBase = -15 - Math.floor(Math.sin(t * Math.PI * 0.9) * 4.5);

    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const u = Math.abs(x) / Math.max(1, halfSpan);
      const flute = Math.round(Math.cos(u * Math.PI * 4) * 0.65);
      const backZ = Math.min(-15, zBase + Math.floor(u * u * 2.5) + flute);

      const isTierEdge = (y === 128 || y === 116 || y === 104) && Math.abs(Math.sin(x * 0.55)) < 0.65;
      const isCrescent = engraveCrescentSeal(x, y);
      const isSilverTrim = u >= 0.88 || y <= 49;
      const isInnerLining = u > 0.62 && u < 0.88 && y < 120;
      const featherTone = ((Math.abs(x) + Math.floor(y / 3)) % 4);

      if (isCrescent) {
        const core = Math.hypot(x, y - 98) <= 5.4 && Math.hypot(x - 2.6, y - 99) >= 5.1;
        writer.write(x, y, backZ - 1, core ? c.sapphGlow : c.sapphMid, core ? 'emissive_rune' : 'metal', 'chest', 'BACK', true);
        writer.write(x, y, backZ, c.silvBright, 'metal', 'chest', 'BACK', true);
      } else if (isSilverTrim) {
        writer.write(x, y, backZ, (y % 3 === 0) ? c.silvBright : c.silvMid, 'metal', 'chest', 'BACK', true);
      } else if (isInnerLining) {
        const shade = featherTone === 0 ? c.twilLight : (featherTone === 3 ? c.twilDeep : c.twilMid);
        writer.write(x, y, backZ, shade, 'silk', 'chest', 'BACK', true);
      } else {
        let col = c.pearlPure;
        if (featherTone === 0) col = c.pearlBright;
        else if (featherTone === 2) col = c.pearlMist;
        else if (featherTone === 3) col = c.pearlShade;
        writer.write(x, y, backZ, col, 'feather', 'chest', 'BACK', true);
      }

      if (isTierEdge) {
        writer.write(x, y, backZ - 1, featherTone === 0 ? c.silvBright : c.pearlBright, featherTone === 0 ? 'metal' : 'feather', 'chest', 'BACK', true);
      }

      if (y >= 52 && y <= 142 && u < 0.82 && ((x + y) % 2 === 0)) {
        writer.write(x, y, backZ + 1, c.twilDeep, 'silk', 'chest', 'BACK', true);
      }
    }
  }
}

function fanWingTips(writer, c) {
  // Back mantle neck-arc yoke (strictly z <= -12 below y=146)
  for (let x = -17; x <= 16; x += 1) {
    const capY = 145 + (Math.abs(x) <= 7 ? 2 : 0);
    for (let y = 142; y <= capY; y += 1) {
      const zFront = y >= 146 ? -10 : -12;
      for (let z = -16; z <= zFront; z += 1) {
        const trim = y === capY;
        writer.write(x, y, z, trim ? c.silvBright : c.pearlPure, trim ? 'metal' : 'feather', 'chest', 'BACK', false);
      }
    }
  }

  // Sweeping swan-wing shoulder crests & delicate straps to front sapphire clasp
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    for (let z = -16; z <= 11; z += 1) {
      const sy = z <= -11 ? 145 : (z <= 5 ? 146 : Math.round(146 - ((z - 5) / 6) * 6));
      const xEdge = sgn < 0 ? -13 : 12;
      for (let w = 0; w < 4; w += 1) {
        const px = xEdge + sgn * w;
        const targetBone = (Math.abs(px) >= 16 && z >= -7 && z <= 3 && sy >= 145) ? bone : 'chest';
        const targetReg = targetBone === 'chest' ? (z < 0 ? 'BACK' : 'CHEST') : region;
        const col = w === 0 ? c.silvBright : (w === 3 ? c.pearlMist : c.pearlPure);
        writer.write(px, sy, z, col, w === 0 ? 'metal' : 'feather', targetBone, targetReg, false);
        if (z <= -12 || z >= 9) {
          writer.write(px, sy - 1, z, c.twilMid, 'silk', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        }
      }
    }

    // Feathered curved wing tips sweeping upward & outward from shoulders (anchored at y=146)
    for (let step = 0; step <= 11; step += 1) {
      const u = step / 11;
      const wx = sgn * (16 + u * 6.5);
      const wy = 146 + u * 8.5;
      const wz = -4 - u * 6.0;
      const span = 3 - Math.floor(u * 2);
      for (let dz = -span; dz <= span; dz += 1) {
        const isTip = step >= 9 || dz === -span;
        writer.write(
          wx,
          wy,
          wz + dz,
          isTip ? c.silvBright : (dz > 0 ? c.pearlBright : c.pearlMist),
          isTip ? 'metal' : 'feather',
          bone,
          region,
          false,
        );
        if (step <= 6 && dz <= 0) {
          writer.write(wx + sgn, wy - 1, wz + dz, c.twilLight, 'silk', bone, region, false);
        }
      }
    }

    // Vertical silver chain connector down to front clasp bar
    const connX = sgn < 0 ? -13 : 12;
    for (let y = 139; y <= 141; y += 1) {
      writer.write(connX, y, 10, c.silvDark, 'metal', 'chest', 'CHEST', false);
      writer.write(connX, y, 11, c.silvBright, 'metal', 'chest', 'CHEST', false);
    }
  }

  // Front silver-bezel sapphire crescent medallion clasp (y=135..141, z=10..12)
  for (let x = -13; x <= 12; x += 1) {
    writer.write(x, 139, 10, c.silvDark, 'metal', 'chest', 'CHEST', false);
    if (Math.abs(x) <= 4) {
      for (let y = 136; y <= 142; y += 1) {
        const d = Math.hypot(x + 0.5, y - 139);
        if (d > 3.4) continue;
        const inner = d <= 1.7;
        writer.write(x, y, 11, inner ? c.sapphMid : c.silvBright, inner ? 'metal' : 'metal', 'chest', 'CHEST', false);
        if (inner && d <= 1.1) {
          writer.write(x, y, 12, c.sapphGlow, 'emissive_rune', 'chest', 'CHEST', false);
        }
      }
    }
  }
}

function buildMoonWearable(options) {
  const pal = createMoonShades(options);
  const writer = makePlumeWriter();
  layerPlumeTrain(writer, pal.c);
  fanWingTips(writer, pal.c);

  return {
    wearable: {
      id: MOON_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOX_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts: writer.toBoneParts(['chest', 'shoulder.L', 'shoulder.R']),
      clothPanel: { ...MOON_CLOTH_PANEL },
    },
    pal,
  };
}

function projectToGrid(wearable, lodLevel) {
  const matLookup = new Map(MOON_MAT_KEYS.map((k, idx) => [k, idx + 1]));
  const grid = new VoxelCraftGrid(62, 120, 44, {
    voxelSizeMeters: VOX_M,
    materialKeys: MOON_MAT_KEYS,
  });
  const surfMap = { feather: 'feather', silk: 'silk', metal: 'metal', glaze: 'metal', emissive_rune: 'metal' };
  const cache = new Map();
  const sample = (mat, hex, x, y, z) => {
    const surf = surfMap[mat] || 'silk';
    const key = `${surf}|${hex}`;
    let paint = cache.get(key);
    if (!paint) {
      paint = makeScaledPaint(surf, hex, VOX_M, { blendBase: 0.12 });
      cache.set(key, paint);
    }
    return paint(x, y, z);
  };

  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (((v.x + v.y) & 1) !== 0 || (v.y & 1) !== 0)) continue;
      const gx = v.x + 31;
      const gy = v.y - 40;
      const gz = v.z + 24;
      if (grid.inBounds(gx, gy, gz)) {
        grid.set(gx, gy, gz, sample(v.material, v.color, gx, gy, gz), matLookup.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildMoonWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel)
    ? opts.lodLevel
    : (opts.lod === 1 ? 1 : 0);
  const grid = projectToGrid(wearable, lodLevel);

  const handle = buildCraftAssetHandle(MOON_ID, grid, {
    lodLevel,
    id: MOON_ID,
    entryId: MOON_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'V3-HERO',
    hasDynamicCloth: true,
    clothPanel: { ...MOON_CLOTH_PANEL },
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MOON_MAT_KEYS,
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
