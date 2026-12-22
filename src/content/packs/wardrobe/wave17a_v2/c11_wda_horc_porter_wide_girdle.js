/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_porter_wide_girdle.js
 * Wave-17A V2 Handcrafted Waist Ornament (G-OPT1, L3): Caravan Porter Wide Oxhide Lumbar Girdle.
 * Broad double-buckled thick oxhide weight-bearing waist belt with four hanging canvas
 * chafing flaps and forged cast-iron cargo tie-down hooks.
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

const GIRDLE_ID = 'c11_wda_horc_porter_wide_girdle';
const VS = 0.01;
const GAP = 0.036;
const PORT_MATS = Object.freeze(['leather', 'fabric', 'iron', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GIRDLE_ID,
  entryId: GIRDLE_ID,
  label: 'Caravan Porter Wide Oxhide Lumbar Girdle',
  labelZh: '驮队力夫腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function porterColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const oxhide = normalizeHexNumber(s.leather, 0x5c3a24);
  const canvas = normalizeHexNumber(s.primary, 0x8f7e60);
  const iron = normalizeHexNumber(s.metal, 0x35383e);
  const brass = normalizeHexNumber(s.accent, 0xc29842);
  const stitch = normalizeHexNumber(s.secondary, 0x855a3b);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(stitch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(oxhide),
    c: { oxhide, oxhideD: scaleLinearHex(oxhide, 0.60), canvas, iron, brass, stitch },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = porterColors(cfg);
  const g = new VoxelCraftGrid(54, 34, 44, { voxelSizeMeters: VS, materialKeys: PORT_MATS });

  const cOx = makeScaledPaint('timber', pal.c.oxhide, VS, { blendBase: 0.44 });
  const cOxD = makeScaledPaint('timber', pal.c.oxhideD, VS, { blendBase: 0.48 });
  const cCan = makeScaledPaint('silk', pal.c.canvas, VS, { blendBase: 0.36 });
  const cIron = makeScaledPaint('metal', pal.c.iron, VS, { blendBase: 0.28 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.22 });
  const cSti = makeScaledPaint('timber', pal.c.stitch, VS, { blendBase: 0.40 });

  const cx = 27;
  const cz = 22;
  const emit = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 52 && iy >= 2 && iy < 32 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Extra-wide reinforced oxhide lumbar girdle (y=16..30)
  for (let y = 16; y <= 30; y += 1) {
    const lumbarBoost = Math.sin(((y - 16) / 14) * Math.PI) * 1.1;
    const rx = 18.8 + lumbarBoost * 0.5;
    const rz = 14.2 + lumbarBoost * 0.6;
    const isRowBuckle = (y >= 18 && y <= 21) || (y >= 25 && y <= 28);
    const nSeg = Math.ceil((2 * Math.PI * (rx + 1)) / 0.35);

    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const buckleFront = isRowBuckle && sa > 0.85 && Math.abs(ca) < 0.24;
      for (let t = 0; t <= 2.4; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        if (buckleFront) {
          emit(px, y, pz, cBrass(px, y, pz), 4);
        } else if (y === 16 || y === 30) {
          emit(px, y, pz, cSti(px, y, pz), 1);
        } else if (y === 23 && Math.abs(ca) > 0.3) {
          emit(px, y, pz, i % 8 === 0 ? cIron(px, y, pz) : cOxD(px, y, pz), i % 8 === 0 ? 3 : 1);
        } else {
          emit(px, y, pz, sa < -0.25 ? cOxD(px, y, pz) : cOx(px, y, pz), 1);
        }
      }
    }
  }

  // Four hanging thick canvas chafing hip flaps (front-left, front-right, back-left, back-right)
  const flapAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const fa of flapAngles) {
    for (let y = 5; y <= 17; y += 1) {
      const f = (17 - y) / 12;
      for (let dA = -0.28; dA <= 0.28; dA += 0.045) {
        const a = fa + dA;
        const px = cx + Math.cos(a) * (19.0 + f * 1.2);
        const pz = cz + Math.sin(a) * (14.4 + f * 0.8);
        emit(px, y, pz, y <= 7 ? cOxD(px, y, pz) : cCan(px, y, pz), y <= 7 ? 1 : 2);
        emit(px, y, pz + (Math.sin(a) > 0 ? -0.8 : 0.8), cCan(px, y, pz), 2);
      }
    }
  }

  // Twin forged cast-iron cargo tie-down D-hooks on outer hips
  for (const side of [-1, 1]) {
    for (let a = 0; a < 14; a += 1) {
      const th = (a / 14) * Math.PI * 2;
      emit(cx + side * (20.4 + Math.cos(th) * 1.4), 19 + Math.sin(th) * 1.8, cz, cIron(cx + side * 20, 19, cz), 3);
    }
  }

  const handle = buildCraftAssetHandle(GIRDLE_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: GIRDLE_ID,
    entryId: GIRDLE_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: PORT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
