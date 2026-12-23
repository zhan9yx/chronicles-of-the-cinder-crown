/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_upper_innkeeper_embroidered_apron_vest.js
 * Wave-17B V2 Handcrafted Upper Outfit (G-OPT1, L2): Embroidered-Hem Tavern Innkeeper Apron and Waistcoat.
 * Wave-25B Mode 3 Fix: Seated front cream-linen apron flush against the burgundy waistcoat with woven
 * waist tie-straps joining the apron bib seamlessly to the side seam (zero floating apron panel, 1 CC).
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

const INN_ID = 'c5_wrd_upper_innkeeper_embroidered_apron_vest';
const V = 0.01;
const GAP = 0.023;
const INN_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: INN_ID,
  entryId: INN_ID,
  label: 'Embroidered-Hem Tavern Innkeeper Apron and Waistcoat',
  labelZh: '刺绣边酒馆掌柜围裙马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tavernPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const burg = normalizeHexNumber(s.primary, 0x6e242c);
  const apron = normalizeHexNumber(s.secondary, 0xeee5d2);
  const gold = normalizeHexNumber(s.metal, 0xd8a846);
  const sage = normalizeHexNumber(s.accent, 0x4f7854);
  return {
    primary: hexNumberToString(burg),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(sage),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(burg, 0.56)),
    t: { burg, burgDk: scaleLinearHex(burg, 0.65), apron, gold, sage },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tavernPalette(o);

  const g = new VoxelCraftGrid(46, 62, 40, { voxelSizeMeters: V, materialKeys: INN_MATS });
  const cBurg = makeScaledPaint('silk', pal.t.burg, V, { blendBase: 0.44 });
  const cDk = makeScaledPaint('silk', pal.t.burgDk, V, { blendBase: 0.48 });
  const cApr = makeScaledPaint('silk', pal.t.apron, V, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.t.gold, V, { blendBase: 0.24 });
  const cSage = makeScaledPaint('silk', pal.t.sage, V, { blendBase: 0.40 });

  const cx = 23;
  const cz = 20;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 44 && iy >= 2 && iy < 60 && iz >= 2 && iz < 38) g.set(ix, iy, iz, col, m);
  };

  // Hollow burgundy waistcoat (open neck, armholes, open hem) y=14..56
  const frontShellZ = new Map();
  for (let y = 14; y <= 56; y += 1) {
    const f = (y - 14) / 42;
    const rx = 16.0 + Math.sin(f * Math.PI * 0.85) * 1.6;
    const rz = 11.4 + Math.sin(f * Math.PI * 0.8) * 1.6 - (f > 0.85 ? (f - 0.85) * 8 : 0);
    frontShellZ.set(y, cz + rz);
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(1.2, rx - 2.2)) ** 2 + (dz / Math.max(1.2, rz - 2.2)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        if (y >= 38 && y <= 54 && Math.abs(dx) > rx - 3.6 && Math.abs(dz) < 6.4) continue;
        if (y >= 52 && Math.abs(dx) < 8.6 && Math.abs(dz) < 7.4) continue;
        const isBelt = y >= 21 && y <= 24;
        const isBtn = dz > 0 && Math.abs(dx) <= 0.8 && (y === 34 || y === 40 || y === 46);
        set(x, y, z, isBtn ? cGold(x, y, z) : (isBelt ? cDk(x, y, z) : (dz < 0 ? cDk(x, y, z) : cBurg(x, y, z))), isBtn ? 3 : 1);
      }
    }
  }

  // Front cream-linen tavern apron fused flush onto the waistcoat curvature (zero air gap!)
  for (let y = 4; y <= 42; y += 1) {
    const hw = y >= 24 ? 8.0 : 10.6;
    const f = Math.max(0, (y - 14) / 42);
    const rx = 16.0 + Math.sin(f * Math.PI * 0.85) * 1.6;
    const rz = 11.4 + Math.sin(f * Math.PI * 0.8) * 1.6 - (f > 0.85 ? (f - 0.85) * 8 : 0);
    for (let dx = -Math.floor(hw); dx <= Math.ceil(hw); dx += 1) {
      const emb = y >= 6 && y <= 8 && (Math.abs(dx) % 2 === 0);
      const trim = y === 4 || y === 5 || y === 42 || Math.abs(dx) === Math.floor(hw);
      const u = Math.min(0.92, Math.abs(dx) / Math.max(1, rx));
      const curvedZ = y >= 14
        ? cz + rz * Math.sqrt(Math.max(0.05, 1.0 - u * u))
        : (frontShellZ.get(14) ?? (cz + 11.4)) * Math.sqrt(Math.max(0.05, 1.0 - u * u)) + (14 - y) * 0.06;
      const zOut = Math.round(curvedZ + 0.8);
      const col = trim ? cGold(cx + dx, y, zOut) : (emb ? cSage(cx + dx, y, zOut) : cApr(cx + dx, y, zOut));
      set(cx + dx, y, zOut, col, trim ? 3 : 2);
      set(cx + dx, y, zOut - 1, cApr(cx + dx, y, zOut - 1), 2);
      // Anchor apron cleanly into vest shell over y=14..42
      if (y >= 14) {
        set(cx + dx, y, zOut - 2, cApr(cx + dx, y, zOut - 2), 2);
      }
    }
  }

  // Woven waist tie-strap wrapping seamlessly around the waistcoat at y=22..24
  for (let y = 22; y <= 24; y += 1) {
    const f = (y - 14) / 42;
    const rx = 16.0 + Math.sin(f * Math.PI * 0.85) * 1.6 + 0.4;
    const rz = 11.4 + Math.sin(f * Math.PI * 0.8) * 1.6 + 0.4;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const q = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (q < 0.86 || q > 1.06) continue;
        set(x, y, z, y === 23 ? cApr(x, y, z) : cGold(x, y, z), y === 23 ? 2 : 3);
      }
    }
  }

  const h = buildCraftAssetHandle(INN_ID, g, {
    lodLevel: lod,
    id: INN_ID,
    entryId: INN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...h, grid: g, materialKeys: INN_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
