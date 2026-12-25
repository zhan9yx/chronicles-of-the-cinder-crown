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
  // Tapered moon-petal ceremonial feather train from y=44..143 (pulled rearward to clear pelvis/thigh)
  for (let y = 44; y <= 143; y += 1) {
    const t = (143 - y) / 99;
    const envelope = t < 0.45
      ? 15 + Math.sin((t / 0.45) * (Math.PI * 0.5)) * 7
      : Math.max(3, 22 * Math.cos(((t - 0.45) / 0.55) * (Math.PI * 0.47)));
    const halfSpan = Math.round(envelope);
    const zBase = -17 - Math.floor(Math.sin(t * Math.PI * 0.9) * 5.5);

    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const u = Math.abs(x) / Math.max(1, halfSpan);
      const flute = Math.round(Math.cos(u * Math.PI * 4) * 0.65);
      const backZ = Math.min(-17, zBase + Math.floor(u * u * 2.5) + flute);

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

      if (y >= 52 && y <= 141 && u < 0.82 && ((x + y) % 2 === 0)) {
        writer.write(x, y, backZ + 1, c.twilDeep, 'silk', 'chest', 'BACK', true);
      }
    }
  }
}

function fanWingTips(writer, c) {
  // Back mantle neck-arc yoke pulled rearward (x=-13..12, y=141..144, z=-17..-13)
  for (let x = -13; x <= 12; x += 1) {
    const capY = 143 + (Math.abs(x) <= 6 ? 1 : 0);
    for (let y = 141; y <= capY; y += 1) {
      for (let z = -17; z <= -13; z += 1) {
        const trim = y === capY;
        writer.write(x, y, z, trim ? c.silvBright : c.pearlPure, trim ? 'metal' : 'feather', 'chest', 'BACK', false);
      }
    }
  }

  // Slender over-shoulder straps (|x|=8..9) & rear-swept swan-wing feather crests (clear of upperArm.R/L)
  for (const sgn of [-1, 1]) {
    for (let z = -16; z <= 9; z += 1) {
      const sy = z <= -12 ? 143 : (z <= 5 ? 144 : Math.round(144 - ((z - 5) / 4) * 4));
      const xEdge = sgn < 0 ? -9 : 8;
      for (let w = 0; w < 2; w += 1) {
        const px = xEdge + sgn * w;
        const col = w === 0 ? c.silvBright : c.pearlPure;
        writer.write(px, sy, z, col, w === 0 ? 'metal' : 'feather', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      }
    }

    // Feathered curved wing tips rooted behind upper back shoulder blades, sweeping upward & rearward
    for (let step = 0; step <= 10; step += 1) {
      const u = step / 10;
      const wx = sgn * (10 + u * 5.5);
      const wy = 142 + u * 9.0;
      const wz = -16 - u * 7.5;
      const span = 2 - Math.floor(u * 1.5);
      for (let dz = -span; dz <= span; dz += 1) {
        const isTip = step >= 8 || dz === -span;
        writer.write(
          wx,
          wy,
          wz + dz,
          isTip ? c.silvBright : (dz > 0 ? c.pearlBright : c.pearlMist),
          isTip ? 'metal' : 'feather',
          'chest',
          'BACK',
          false,
        );
        if (step <= 5 && dz <= 0) {
          writer.write(wx + sgn, wy - 1, wz + dz, c.twilLight, 'silk', 'chest', 'BACK', false);
        }
      }
    }

    // Vertical silver chain connector down to front clasp bar
    const connX = sgn < 0 ? -9 : 8;
    for (let y = 138; y <= 140; y += 1) {
      writer.write(connX, y, 9, c.silvBright, 'metal', 'chest', 'CHEST', false);
    }
  }

  // Slim front silver-bezel sapphire crescent medallion clasp flush at z=9..10 (clear of braided_beard)
  for (let x = -9; x <= 8; x += 1) {
    writer.write(x, 138, 9, c.silvDark, 'metal', 'chest', 'CHEST', false);
    if (Math.abs(x) <= 3) {
      for (let y = 136; y <= 140; y += 1) {
        const d = Math.hypot(x + 0.5, y - 138);
        if (d > 2.6) continue;
        const inner = d <= 1.3;
        writer.write(x, y, 9, inner ? c.sapphMid : c.silvBright, 'metal', 'chest', 'CHEST', false);
        if (inner && d <= 0.9) {
          writer.write(x, y, 10, c.sapphGlow, 'emissive_rune', 'chest', 'CHEST', false);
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
