/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_fluffy_curled_bun.js
 * Wave-9C V2 Handcrafted Hair: Fluffy Curled High Bun (c6_rc_hair_fluffy_curled_bun).
 * Migrated from legacy headwear_hat to canonical hair slot (L1, 0.012m clearance).
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c6_rc_hair_fluffy_curled_bun';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass', 'timber']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Fluffy Curled High Bun',
  labelZh: '蓬松卷发高盘发髻',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const dye = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(dye.primary, 0x3b261c);
  const secondary = normalizeHexNumber(dye.secondary, 0x5c3c2a);
  const accent = normalizeHexNumber(dye.accent, 0xa83e38);
  const metal = normalizeHexNumber(dye.metal, 0xd4a44a);
  const leather = normalizeHexNumber(dye.leather, 0x2c1b12);
  return {
    primary: hexNumberToString(primary),
    secondary: hexNumberToString(secondary),
    accent: hexNumberToString(accent),
    metal: hexNumberToString(metal),
    leather: hexNumberToString(leather),
    hex: {
      root: scaleLinearHex(primary, 0.72),
      mid: primary,
      tip: scaleLinearHex(secondary, 1.24),
      band: accent,
      bead: metal,
      shadow: leather,
    },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const underCover = variant !== 'hair.default';
  const pal = resolvePalette(opts);

  const vStep = VS;
  const dimX = 44;
  const dimY = 48;
  const dimZ = 48;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vStep, materialKeys: MATERIAL_KEYS });
  const scale = 1.0;

  const paintRoot = makeScaledPaint('silk', pal.hex.root, vStep, { blendBase: 0.55 });
  const paintMid = makeScaledPaint('silk', pal.hex.mid, vStep, { blendBase: 0.55 });
  const paintTip = makeScaledPaint('silk', pal.hex.tip, vStep, { blendBase: 0.52 });
  const paintBand = makeScaledPaint('silk', pal.hex.band, vStep, { blendBase: 0.45 });
  const paintBead = makeScaledPaint('metal', pal.hex.bead, vStep, { blendBase: 0.35 });

  const cx = dimX / 2;
  const cz = dimZ / 2;
  const skullCy = 15 * scale;
  const rxIn = 12.2 * scale;
  const ryIn = 12.8 * scale;
  const rzIn = 13.0 * scale;

  function put(x, y, z, col, matIdx) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 2 || ix >= dimX - 2 || iy < 2 || iy >= dimY - 2 || iz < 2 || iz >= dimZ - 2) return;
    g.set(ix, iy, iz, col, matIdx);
  }

  // Smooth inner scalp dome with clean forehead parting arc (no waffle holes)
  for (let y = Math.floor(skullCy - 7 * scale); y <= Math.ceil(skullCy + 15.5 * scale); y += 1) {
    for (let z = Math.floor(cz - 16 * scale); z <= Math.ceil(cz + 15.5 * scale); z += 1) {
      for (let x = Math.floor(cx - 15.5 * scale); x <= Math.ceil(cx + 15.5 * scale); x += 1) {
        const dx = x - cx;
        const dy = y - skullCy;
        const dz = z - cz;
        const qIn = (dx / rxIn) ** 2 + (dy / ryIn) ** 2 + (dz / rzIn) ** 2;
        const crownLift = underCover ? 1.8 * scale : 3.2 * scale;
        const waveRidge = underCover ? 0 : 0.45 * scale * Math.sin(Math.atan2(dx, -dz) * 5.0);
        const rxOut = rxIn + 2.4 * scale + waveRidge * 0.4;
        const ryOut = ryIn + crownLift;
        const rzOut = rzIn + 2.5 * scale + waveRidge * 0.3;
        const qOut = (dx / rxOut) ** 2 + (dy / ryOut) ** 2 + (dz / rzOut) ** 2;
        if (qIn < 1.0 || qOut > 1.0) continue;

        // Open face front cleanly below brow with a soft curved hairline arch
        if (dz > 5.0 * scale) {
          const browY = skullCy + 5.8 * scale - 0.045 * (dx * dx) / Math.max(0.5, scale);
          if (dy < browY - skullCy - 0.8 * scale) continue;
        }
        // Taper nape collar cleanly
        if (dy < -4.2 * scale && dz < 0 && Math.abs(dx) > 10.5 * scale) continue;
        const tShade = clamp((dy + 6 * scale) / (20 * scale), 0, 1);
        const col = tShade < 0.35 ? paintRoot(x, y, z) : tShade < 0.72 ? paintMid(x, y, z) : paintTip(x, y, z);
        put(x, y, z, col, 1);
      }
    }
  }

  // Soft parted curtain bangs curving outward along temples (solid contoured wisps)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 28; s += 1) {
      const t = s / 28;
      const bx = cx + side * (1.8 + t * 10.8) * scale;
      const by = skullCy + (8.6 - t * 9.8 + Math.sin(t * Math.PI) * 1.4) * scale;
      const bz = cz + (12.2 - t * 4.4 + Math.sin(t * Math.PI) * 0.8) * scale;
      const rad = (2.1 - t * 0.7) * scale;
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let ox = -2; ox <= 2; ox += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oy * oy + oz * oz <= rad * rad + 0.6) {
              const col = t > 0.55 ? paintTip(bx + ox, by + oy, bz + oz) : paintMid(bx + ox, by + oy, bz + oz);
              put(bx + ox, by + oy, bz + oz, col, 1);
            }
          }
        }
      }
    }
  }

  // Fluffy volumetric spiral curled high bun welded firmly onto crown (reduced when under hat)
  const bunCy = skullCy + (underCover ? 10.5 : 17.5) * scale;
  const bunCz = cz - (underCover ? 10.0 : 5.8) * scale;
  const bunR = (underCover ? 4.4 : 7.8) * scale;

  // Anchored crimson fabric bun band + brass stud beads wrapping the bun base
  for (let a = 0; a < 40; a += 1) {
    const ang = (a / 40) * Math.PI * 2;
    const rx = Math.cos(ang) * (bunR * 0.78);
    const rz = Math.sin(ang) * (bunR * 0.78);
    for (let dy = -1.2 * scale; dy <= 1.2 * scale; dy += 1) {
      const col = a % 10 === 0 ? paintBead(cx + rx, bunCy - bunR * 0.58 + dy, bunCz + rz) : paintBand(cx + rx, bunCy - bunR * 0.58 + dy, bunCz + rz);
      put(cx + rx, bunCy - bunR * 0.58 + dy, bunCz + rz, col, a % 10 === 0 ? 3 : 2);
    }
  }

  // Spiral curl coils forming the fluffy layered bun silhouette
  const coils = 160;
  for (let i = 0; i <= coils; i += 1) {
    const u = i / coils;
    const theta = u * Math.PI * 5.2;
    const phi = (1 - u) * Math.PI * 0.85;
    const radLocal = bunR * (0.35 + 0.65 * Math.sin(phi));
    const puff = 1.0 + 0.14 * Math.sin(theta * 3.0);
    const px = cx + Math.cos(theta) * radLocal * puff;
    const py = bunCy + Math.cos(phi) * bunR * 0.78 - 1.5 * scale;
    const pz = bunCz + Math.sin(theta) * radLocal * puff;
    const tubeR = (2.2 + 0.6 * Math.sin(u * Math.PI)) * scale;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oy = -3; oy <= 3; oy += 1) {
        for (let oz = -3; oz <= 3; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= tubeR * tubeR) {
            const col = u > 0.45 ? paintTip(px + ox, py + oy, pz + oz) : paintMid(px + ox, py + oy, pz + oz);
            put(px + ox, py + oy, pz + oz, col, 1);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: {
      ...ASSET_ENTRY,
      hairVariant: variant,
      voxelSizeMeters: vStep,
    },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: vStep },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: vStep },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
