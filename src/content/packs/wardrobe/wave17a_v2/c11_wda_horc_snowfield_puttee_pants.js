/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_snowfield_puttee_pants.js
 * Wave-17A V2 Handcrafted Lower Outfit (G-OPT1, L2): Snowfield Quilted Puttee Winter Trousers.
 * Baggy quilted winter wool trousers (bifurcated legs + crotch gusset) bound tightly around
 * the lower legs in criss-crossed snow-guard wool puttees with iron crampon buckles.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const PANTS_ID = 'c11_wda_horc_snowfield_puttee_pants';
const U = 0.01;
const GAP = 0.028;
const SNOW_MATS = Object.freeze(['fabric', 'fur', 'leather', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PANTS_ID,
  entryId: PANTS_ID,
  label: 'Snowfield Quilted Puttee Winter Trousers',
  labelZh: '雪原厚绑腿裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem.L', 'hem.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function snowColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x454e58);
  const puttee = normalizeHexNumber(s.secondary, 0xc8c2b2);
  const trim = normalizeHexNumber(s.accent, 0xe0e4e8);
  const belt = normalizeHexNumber(s.leather, 0x4a3525);
  const iron = normalizeHexNumber(s.metal, 0x32373d);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(puttee),
    accent: hexNumberToString(trim),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(belt),
    c: { wool, woolD: scaleLinearHex(wool, 0.68), puttee, trim, belt, iron },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = snowColors(cfg);
  const vg = new VoxelCraftGrid(54, 54, 44, { voxelSizeMeters: U, materialKeys: SNOW_MATS });

  const cWool = makeScaledPaint('silk', pal.c.wool, U, { blendBase: 0.40 });
  const cWoolD = makeScaledPaint('silk', pal.c.woolD, U, { blendBase: 0.46 });
  const cPut = makeScaledPaint('silk', pal.c.puttee, U, { blendBase: 0.30 });
  const cTrim = makeScaledPaint('silk', pal.c.trim, U, { blendBase: 0.24 });
  const cBelt = makeScaledPaint('timber', pal.c.belt, U, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.c.iron, U, { blendBase: 0.28 });

  const cx = 27;
  const cz = 22;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 52 && iy >= 2 && iy < 52 && iz >= 2 && iz < 42) vg.set(ix, iy, iz, col, m);
  };
  const clr = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 52 && iy >= 2 && iy < 52 && iz >= 2 && iz < 42) vg.clear(ix, iy, iz);
  };

  // Bifurcated quilted winter legs (y=4..36) tapering sharply into wrapped shin puttees
  for (const side of [-1, 1]) {
    const legX = cx + side * 8.6;
    for (let y = 4; y <= 36; y += 1) {
      const isPuttee = y <= 19;
      const quiltPuff = isPuttee ? 0 : Math.sin(((y - 19) / 17) * Math.PI) * 1.4;
      const rx = isPuttee ? 6.2 : 8.2 + quiltPuff;
      const rz = isPuttee ? 6.8 : 8.8 + quiltPuff;
      const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        for (let t = 0; t <= 2.0; t += 0.65) {
          const px = legX + ca * (rx - t);
          const pz = cz + sa * (rz - t);
          if (isPuttee) {
            // Criss-crossed spiral wool puttee bindings & crampon iron strap at ankle
            const cross = Math.abs(Math.sin(y * 0.85 + a * 3.0)) < 0.28;
            const crampon = y >= 6 && y <= 8 && sa > 0.5;
            if (crampon) {
              set(px, y, pz, cIron(px, y, pz), 4);
            } else {
              set(px, y, pz, cross ? cBelt(px, y, pz) : cPut(px, y, pz), cross ? 3 : 1);
            }
          } else {
            const seam = y % 5 === 0;
            set(px, y, pz, seam ? cWoolD(px, y, pz) : cWool(px, y, pz), 1);
          }
        }
      }
    }
  }

  // Pelvis & fur-trimmed high winter waistband (y=25..48) enclosing hips front-and-back smoothly
  for (let y = 25; y <= 48; y += 1) {
    const rx = 17.2;
    const rz = y < 35 ? 11.4 + ((y - 25) / 10) * 1.4 : 12.8;
    const isWaistFur = y >= 45;
    const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Leave open inner leg sides below y=30 only where thighs already form outer walls
      if (y < 30 && Math.abs(ca) > 0.72) continue;
      for (let t = 0; t <= 2.1; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        if (isWaistFur) {
          set(px, y, pz, cTrim(px, y, pz), 2);
        } else if (y === 43 || y === 44) {
          set(px, y, pz, sa > 0.85 && Math.abs(ca) < 0.22 ? cIron(px, y, pz) : cBelt(px, y, pz), sa > 0.85 && Math.abs(ca) < 0.22 ? 4 : 3);
        } else if (y % 5 === 0) {
          set(px, y, pz, cWoolD(px, y, pz), 1);
        } else {
          set(px, y, pz, sa < -0.25 ? cWoolD(px, y, pz) : cWool(px, y, pz), 1);
        }
      }
    }
  }

  // Hollow anatomical waist-to-leg Y-bifurcation (strictly inside outer pelvis shell)
  for (let y = 24; y <= 44; y += 1) {
    if (y === 24) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -5; dz <= 5; dz += 1) {
          clr(cx + dx, y, cz + dz);
        }
      }
      continue;
    }
    const maxW = y <= 28 ? 5.2 : (y <= 32 ? 8.2 : 11.2);
    const rzInner = (y < 35 ? 11.4 + ((y - 25) / 10) * 1.4 : 12.8) - 2.6;
    for (let dx = -Math.ceil(maxW); dx <= Math.ceil(maxW); dx += 1) {
      for (let dz = -Math.floor(rzInner); dz <= Math.floor(rzInner); dz += 1) {
        if ((dx / 14.5) ** 2 + (dz / rzInner) ** 2 < 0.92) {
          clr(cx + dx, y, cz + dz);
        }
      }
    }
  }
  // Clean curved crotch seam arch linking both hollow leg tubes front-to-back
  for (let dz = -9; dz <= 9; dz += 1) {
    const sag = Math.round((1 - (dz / 9) ** 2) * 1.4);
    const sy = 25 - sag;
    set(cx, sy, cz + dz, cWoolD(cx, sy, cz + dz), 1);
    set(cx - 1, sy, cz + dz, cWoolD(cx - 1, sy, cz + dz), 1);
    set(cx + 1, sy, cz + dz, cWoolD(cx + 1, sy, cz + dz), 1);
  }

  const handle = buildCraftAssetHandle(PANTS_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: PANTS_ID,
    entryId: PANTS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: SNOW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
