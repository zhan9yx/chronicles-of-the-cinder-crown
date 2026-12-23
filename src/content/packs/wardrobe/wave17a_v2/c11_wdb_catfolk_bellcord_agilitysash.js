/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wdb_catfolk_bellcord_agilitysash.js
 * Wave-17A V2 Handcrafted Waist Ornament (G-OPT1, L3): Catfolk Braided Bellcord Agility Sash.
 * Braided crimson-and-gold messenger cord sash with high rear tail-arch curvature, dangling
 * mute-toggle brass square bell, and soft leather coin pouch on the side hip.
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

const SASH_ID = 'c11_wdb_catfolk_bellcord_agilitysash';
const CELL = 0.01;
const GAP = 0.032;
const CAT_MATS = Object.freeze(['silk', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SASH_ID,
  entryId: SASH_ID,
  label: 'Catfolk Braided Bellcord Agility Sash',
  labelZh: '编绳铜铃腰',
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
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function catColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0xb0303a);
  const gold = normalizeHexNumber(s.accent, 0xd4ad42);
  const indigo = normalizeHexNumber(s.secondary, 0x2f3b5c);
  const pouch = normalizeHexNumber(s.leather, 0x6e472c);
  const brass = normalizeHexNumber(s.metal, 0xd9a838);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(pouch),
    c: { crimson, crimsonD: scaleLinearHex(crimson, 0.65), gold, indigo, pouch, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = catColors(cfg);
  const g = new VoxelCraftGrid(52, 32, 42, { voxelSizeMeters: CELL, materialKeys: CAT_MATS });

  const cCrim = makeScaledPaint('silk', pal.c.crimson, CELL, { blendBase: 0.32 });
  const cCrimD = makeScaledPaint('silk', pal.c.crimsonD, CELL, { blendBase: 0.38 });
  const cGold = makeScaledPaint('silk', pal.c.gold, CELL, { blendBase: 0.24 });
  const cInd = makeScaledPaint('silk', pal.c.indigo, CELL, { blendBase: 0.36 });
  const cPouch = makeScaledPaint('timber', pal.c.pouch, CELL, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, CELL, { blendBase: 0.18 });

  const cx = 26;
  const cz = 21;
  const plot = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 30 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Multi-strand braided agile cord sash curving gracefully upward at rear for tail clearance
  for (let y = 18; y <= 24; y += 1) {
    const rx = 17.8;
    const rz = 13.0;
    const nA = Math.ceil((2 * Math.PI * (rx + 1)) / 0.35);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // High tail-arch lift over center back (sa < 0)
      const tailLift = sa < -0.5 ? Math.round((-sa - 0.5) * 6.0) : 0;
      const py = y + tailLift;
      // Clean banded weave: indigo border stripes, rich crimson body, subtle diagonal gold braid
      const bandY = y - 18;
      let colFn;
      if (bandY === 0 || bandY === 6) {
        colFn = ((Math.floor(i * 0.25) + bandY) % 8 === 0) ? cGold : cInd;
      } else if (bandY === 1 || bandY === 5) {
        colFn = ((Math.floor(i * 0.5) % 4) === 0) ? cGold : cCrimD;
      } else {
        const diagGold = ((Math.floor(i * 0.35) + bandY) % 10) === 0;
        colFn = diagGold ? cGold : (bandY === 3 ? cCrim : cCrimD);
      }

      for (let t = 0; t <= 2.0; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        plot(px, py, pz, colFn(px, py, pz), 1);
      }
    }
  }

  // Front dangling braided cord knot & sculpted rounded hollow/flared brass bell
  const bellX = cx - 2.5;
  const bellZ = cz + 14.5;
  for (let y = 11; y <= 20; y += 1) {
    const px = bellX + Math.sin(y * 0.4) * 0.35;
    const pz = cz + 13.8 + (20 - y) * 0.08;
    plot(px, y, pz, y % 3 === 0 ? cGold(px, y, pz) : cCrim(px, y, pz), 1);
  }
  // Suspension loop cap directly meeting the cord
  plot(bellX, 10, bellZ, cBrass(bellX, 10, bellZ), 3);
  // Rounded bell dome & flared hollow lip (y = 5..9)
  const bellProfile = [
    { y: 9, rOut: 1.5, rIn: -1 },
    { y: 8, rOut: 2.1, rIn: -1 },
    { y: 7, rOut: 2.4, rIn: 1.1 },
    { y: 6, rOut: 2.9, rIn: 1.6 },
    { y: 5, rOut: 3.2, rIn: 2.1 },
  ];
  for (const row of bellProfile) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > row.rOut || r < row.rIn) continue;
        const bx = bellX + dx;
        const bz = bellZ + dz;
        plot(bx, row.y, bz, row.y === 5 ? cGold(bx, row.y, bz) : cBrass(bx, row.y, bz), 3);
      }
    }
  }
  // Central brass clapper bead suspended inside the hollow flared mouth
  plot(bellX, 7, bellZ, cBrass(bellX, 7, bellZ), 3);
  plot(bellX, 6, bellZ, cBrass(bellX, 6, bellZ), 3);
  plot(bellX, 5, bellZ, cGold(bellX, 5, bellZ), 3);

  // Secondary tassel hanging beside bell
  for (let y = 7; y <= 19; y += 1) {
    const px = cx + 3.2 + (19 - y) * 0.14;
    const pz = cz + 14.0;
    plot(px, y, pz, y <= 10 ? cGold(px, y, pz) : cCrimD(px, y, pz), 1);
  }

  // Soft leather messenger coin pouch strapped to right hip
  for (let y = 11; y <= 19; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const puff = Math.sin(((y - 11) / 8) * Math.PI) * 1.4;
      const px = cx + 18.6 + puff;
      const pz = cz + dz;
      const flap = y >= 16;
      const stud = y === 16 && dz === 0;
      plot(px, y, pz, stud ? cBrass(px, y, pz) : (flap ? cCrimD(px, y, pz) : cPouch(px, y, pz)), stud ? 3 : 2);
      plot(px - 1.2, y, pz, cPouch(px - 1.2, y, pz), 2);
    }
  }

  const handle = buildCraftAssetHandle(SASH_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: SASH_ID,
    entryId: SASH_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: CAT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
