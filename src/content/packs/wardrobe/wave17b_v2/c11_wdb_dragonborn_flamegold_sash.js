/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_dragonborn_flamegold_sash.js
 * Wave-17B V2 Handcrafted Waist Ornament (G-OPT1, L3): Dragonborn Flame-Edged Gilded Obi Sash.
 * Broad knotted crimson-silk obi sash with stepped flame-gold border piping and twin hanging front tails.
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

const SASH_ID = 'c11_wdb_dragonborn_flamegold_sash';
const UNIT = 0.01;
const L3_CLR = 0.04;
const S_MATS = Object.freeze(['silk', 'brass']);
const GUARD = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SASH_ID,
  entryId: SASH_ID,
  label: 'Dragonborn Flame-Edged Gilded Obi Sash',
  labelZh: '龙裔焰边鎏金宽腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_CLR,
  clearanceM: L3_CLR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: GUARD,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function obiPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8f1d24);
  const gold = normalizeHexNumber(s.metal, 0xe8b548);
  const ember = normalizeHexNumber(s.accent, 0xd85a20);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ember),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(crimson, 0.56)),
    o: { crimson, crDk: scaleLinearHex(crimson, 0.62), gold, ember },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = obiPalette(o);

  const g = new VoxelCraftGrid(58, 36, 48, { voxelSizeMeters: UNIT, materialKeys: S_MATS });
  const cCrim = makeScaledPaint('silk', pal.o.crimson, UNIT, { blendBase: 0.42 });
  const cDk = makeScaledPaint('silk', pal.o.crDk, UNIT, { blendBase: 0.48 });
  const cGold = makeScaledPaint('metal', pal.o.gold, UNIT, { blendBase: 0.22 });
  const cEmb = makeScaledPaint('silk', pal.o.ember, UNIT, { blendBase: 0.36 });

  const cx = 29;
  const cz = 22;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 1 && iy < 35 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Broad folded crimson-silk obi band clearing HumanoidBodyCage waist (y=17..30)
  const rx = 22.0;
  const rz = 16.6;
  for (let y = 17; y <= 30; y += 1) {
    const foldWave = Math.sin((y - 17) * 0.55) * 0.45;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const oRx = rx + foldWave;
        const oRz = rz + foldWave;
        if ((dx / oRx) ** 2 + (dz / oRz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const ang = Math.atan2(dz, dx);
        const flameEdge = y <= 18 + Math.round(Math.max(0, Math.sin(ang * 12)) * 2.0) || y >= 29;
        const pleat = y === 21 || y === 26;
        set(x, y, z, flameEdge ? (y === 17 || y === 30 ? cGold(x, y, z) : cEmb(x, y, z)) : (pleat ? cDk(x, y, z) : cCrim(x, y, z)), y === 17 || y === 30 ? 2 : 1);
      }
    }
  }

  // Sculpted front obi diamond knot with twin flame-edged hanging tails (y=3..28)
  for (let y = 20; y <= 27; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const w = 5 - Math.abs(y - 23.5);
      if (Math.abs(dx) <= w + 1.5) {
        const edge = Math.abs(dx) >= w || y === 20 || y === 27;
        set(cx + dx, y, cz + 17.6, edge ? cGold(cx + dx, y, cz) : cCrim(cx + dx, y, cz), edge ? 2 : 1);
        set(cx + dx, y, cz + 18.6, edge ? cGold(cx + dx, y, cz) : cEmb(cx + dx, y, cz), edge ? 2 : 1);
      }
    }
  }
  for (const sgn of [-1, 1]) {
    for (let y = 4; y <= 20; y += 1) {
      const f = (20 - y) / 16;
      const tx = cx + sgn * (2.6 + f * 3.8);
      const tz = cz + 17.4 + f * 1.4;
      for (let w = -2; w <= 2; w += 1) {
        const isEdge = Math.abs(w) === 2 || y <= 5;
        set(tx + w, y, tz, isEdge ? cGold(tx + w, y, tz) : (y <= 8 ? cEmb(tx + w, y, tz) : cCrim(tx + w, y, tz)), isEdge ? 2 : 1);
      }
    }
  }

  const h = buildCraftAssetHandle(SASH_ID, g, {
    lodLevel: lod,
    id: SASH_ID,
    entryId: SASH_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_CLR,
    clearanceM: L3_CLR,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return { ...h, grid: g, materialKeys: S_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT }, meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
