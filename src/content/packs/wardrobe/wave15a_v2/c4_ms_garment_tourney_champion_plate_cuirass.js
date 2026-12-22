/**
 * @file src/content/packs/wardrobe/wave15a_v2/c4_ms_garment_tourney_champion_plate_cuirass.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Tourney Champion Plate Cuirass.
 * Fluted burnished steel breastplate with gilded morningstar sunburst chest crest,
 * articulated waist fauld lames, gorget collar, winged pauldrons, and rerebrace upper sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUIRASS_ID = 'c4_ms_garment_tourney_champion_plate_cuirass';
const VS = 0.01;
const OFFSET_M = 0.036;
const PLATE_MATS = Object.freeze(['forged_metal', 'brass', 'leather', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CUIRASS_ID,
  entryId: CUIRASS_ID,
  label: 'Tourney Champion Plate Cuirass',
  labelZh: '竞技冠军礼仪板甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tourneyPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(s.primary, 0x9aa4b2);
  const gold = normalizeHexNumber(s.metal, 0xd8a83e);
  const crimson = normalizeHexNumber(s.accent, 0x8c2328);
  const leather = normalizeHexNumber(s.leather, 0x4a2e1f);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(leather),
    raw: { steel, steelDk: scaleLinearHex(steel, 0.66), gold, crimson, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tourneyPalette(o);

  const vg = new VoxelCraftGrid(74, 58, 46, { voxelSizeMeters: VS, materialKeys: PLATE_MATS });
  const mSteel = makeScaledPaint('metal', pal.raw.steel, VS, { blendBase: 0.28 });
  const mSteelDk = makeScaledPaint('metal', pal.raw.steelDk, VS, { blendBase: 0.34 });
  const mGold = makeScaledPaint('metal', pal.raw.gold, VS, { blendBase: 0.22 });
  const mCrim = makeScaledPaint('silk', pal.raw.crimson, VS, { blendBase: 0.42 });
  const mHide = makeScaledPaint('timber', pal.raw.leather, VS, { blendBase: 0.44 });

  const cx = 37;
  const cz = 23;
  const write = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 72 && iy >= 2 && iy < 56 && iz >= 2 && iz < 44) vg.set(ix, iy, iz, col, m);
  };

  // Sculpted Gothic fluted cuirass with pronounced central chest ridge and articulated fauld lames (y=8..52)
  for (let y = 8; y <= 52; y += 1) {
    let rx = 18.0;
    let rz = 13.5;
    if (y < 20) {
      // Flared articulated fauld skirt lames over hips
      const f = (20 - y) / 12;
      const lameStep = (y % 4 === 0) ? 0.8 : 0;
      rx = 16.8 + f * 3.8 + lameStep;
      rz = 12.8 + f * 2.8 + lameStep * 0.7;
    } else if (y <= 25) {
      // Narrowed wasp-waist cuirass cinch
      rx = 16.5;
      rz = 12.5;
    } else if (y >= 46) {
      // Gorget shoulder dome tapering cleanly to open neck
      const f = (y - 46) / 6;
      rx = 20.2 - f * 8.4;
      rz = 15.2 - f * 4.8;
    } else {
      // Globose heroic chest swell
      const f = (y - 25) / 21;
      const chestCurve = Math.sin(f * Math.PI * 0.72);
      rx = 16.8 + chestCurve * 3.6;
      rz = 12.6 + chestCurve * 3.2;
    }
    const wall = y >= 45 ? 3.0 : 2.3;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Front keel ridge protrusion
        const keel = dz > 4 && y >= 25 && y <= 45 ? Math.max(0, 1.8 - Math.abs(dx) * 0.22) : 0;
        const qOut = (dx / rx) ** 2 + (dz / (rz + keel)) ** 2;
        const qIn = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;

        const isGorget = y >= 48;
        const isWaistBelt = y >= 21 && y <= 23;
        const isSunburst = dz > 8 && y >= 31 && y <= 41 && (
          Math.hypot(dx, y - 36) <= 3.6 ||
          (Math.abs(dx) <= 1.1 && Math.abs(y - 36) <= 6.5) ||
          (Math.abs(y - 36) <= 1.1 && Math.abs(dx) <= 6.5)
        );
        const isFlute = y >= 26 && y <= 44 && Math.abs(dx) > 4 && Math.abs(dx) % 4 === 0;
        const isLameTrim = y < 20 && y % 4 === 1;
        const isCrimTab = y === 8 || y === 9;

        if (isSunburst || isGorget || isLameTrim) {
          write(x, y, z, mGold(x, y, z), 2);
        } else if (isWaistBelt) {
          write(x, y, z, mHide(x, y, z), 3);
        } else if (isCrimTab) {
          write(x, y, z, mCrim(x, y, z), 4);
        } else {
          write(x, y, z, isFlute || dz < -4 ? mSteelDk(x, y, z) : mSteel(x, y, z), 1);
        }
      }
    }
  }

  // Winged tourney pauldrons + short laminated rerebrace upper-arm guards (no torus loops)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 16; s += 1) {
      const t = s / 16;
      const sx = cx + sgn * (17.5 + t * 11.2);
      const sy = 45.5 - t * 11.5;
      const sz = cz + t * 0.8;
      const r = 6.2 - t * 1.4 + (s < 5 ? 1.0 : 0);
      const steps = Math.ceil((2 * Math.PI * r) / 0.35);
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        for (let th = 0; th < 2; th += 1) {
          const rr = r - th * 0.9;
          const px = sx + sgn * Math.cos(a) * rr * 0.6;
          const py = sy + Math.cos(a) * rr * 0.78;
          const pz = sz + Math.sin(a) * rr;
          const isTrim = s === 0 || s === 6 || s === 16;
          write(px, py, pz, isTrim ? mGold(px, py, pz) : (s % 4 === 0 ? mSteelDk(px, py, pz) : mSteel(px, py, pz)), isTrim ? 2 : 1);
        }
      }
    }
    // Raised fluted pauldron crest fin
    for (let k = 0; k <= 6; k += 1) {
      const fx = cx + sgn * (19.5 + k * 1.1);
      const fy = 47.0 - k * 0.6 + Math.sin((k / 6) * Math.PI) * 1.4;
      for (let dz = -3; dz <= 3; dz += 1) {
        write(fx, fy - 1, cz + dz, mSteel(fx, fy - 1, cz + dz), 1); write(fx, fy, cz + dz, Math.abs(dz) === 3 ? mGold(fx, fy, cz + dz) : mCrim(fx, fy, cz + dz), Math.abs(dz) === 3 ? 2 : 4);
      }
    }
  }

  // Carve hollow armhole bores connecting torso interior directly into both rerebrace arm tubes (preserving gold gorget)
  for (const sgn of [-1, 1]) {
    for (let s = -6; s <= 4; s += 0.5) {
      const t = s / 16;
      const sx = cx + sgn * (17.5 + t * 11.2);
      const sy = 42.5 - t * 11.5;
      const sz = cz + t * 0.8;
      const bore = 2.8;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(sz + dz);
              if (ix >= 2 && ix < 72 && iy >= 2 && iy <= 44 && iz >= 2 && iz < 44) vg.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CUIRASS_ID, vg, {
    lodLevel: lod,
    id: CUIRASS_ID,
    entryId: CUIRASS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: PLATE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
