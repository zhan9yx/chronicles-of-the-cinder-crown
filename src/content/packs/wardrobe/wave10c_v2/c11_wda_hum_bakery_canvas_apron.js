/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_bakery_canvas_apron.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L3): Bakery Canvas Bib Apron.
 * Flour-dusted heavy linen bib apron with unbroken neck loop, waist ties, wide front kangaroo pocket.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BKA_ID = 'c11_wda_hum_bakery_canvas_apron';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fabric', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BKA_ID,
  entryId: BKA_ID,
  label: 'Bakery Canvas Bib Apron',
  labelZh: '烘焙坊帆布胸挡围裙',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'back_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function bakeryPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canvas = normalizeHexNumber(s.primary, 0xd8cbb2);
  const trim = normalizeHexNumber(s.secondary, 0x8f5f3b);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(scaleLinearHex(canvas, 0.85)),
    metal: hexNumberToString(0xc4a45a),
    leather: hexNumberToString(trim),
    b: { canvas, flour: 0xeee8db, trim },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = bakeryPalette(o);
  const g = new VoxelCraftGrid(42, 74, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cCanvas = makeScaledPaint('silk', pal.b.canvas, VS, { blendBase: 0.40 });
  const cFlour = makeScaledPaint('silk', pal.b.flour, VS, { blendBase: 0.34 });
  const cTrim = makeScaledPaint('timber', pal.b.trim, VS, { blendBase: 0.44 });

  const cx = 21;
  const cz = 18;
  // Unbroken neck loop + shoulder straps (y=58..71) welded to front bib
  for (let y = 58; y <= 71; y += 1) {
    const f = (y - 58) / 13;
    const rx = 10.6 - f * 1.4;
    const rz = 10.2 - f * 1.0;
    for (let z = 6; z <= 30; z += 1) {
      for (let x = 8; x <= 34; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        if (Math.abs(dx) < 6.0 && dz > -5 && y < 68) continue;
        if (dz < -4 && y < 67) continue;
        g.set(x, y, z, cTrim(x, y, z), 2);
      }
    }
  }
  // Waist tie ring (y=36..39)
  for (let y = 36; y <= 39; y += 1) {
    for (let z = 4; z <= 32; z += 1) {
      for (let x = 4; x <= 38; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 16.5) ** 2 + (dz / 12.8) ** 2 > 1.0) continue;
        if ((dx / 14.2) ** 2 + (dz / 10.5) ** 2 < 1.0) continue;
        g.set(x, y, z, cTrim(x, y, z), 2);
      }
    }
  }
  // Front bib + lower bakery skirt panel (y=4..60)
  for (let y = 4; y <= 60; y += 1) {
    const isBib = y >= 39;
    const hw = isBib ? 10.2 + ((60 - y) / 21) * 3.8 : 14.6 + ((39 - y) / 35) * 1.4;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const zFace = Math.round(cz + 12.6 - (dx * dx) / 32);
      for (let k = 0; k < 2; k += 1) {
        const isPocket = y >= 22 && y <= 31 && Math.abs(dx) <= 7 && k === 1;
        const isFlour = (x * 7 + y * 11) % 29 === 0;
        const isTrim = y === 60 || y <= 6 || Math.abs(Math.abs(dx) - hw) < 1.1;
        g.set(x, y, zFace + k, isTrim ? cTrim(x, y, zFace + k) : (isPocket || isFlour ? cFlour(x, y, zFace + k) : cCanvas(x, y, zFace + k)), isTrim ? 2 : 1);
      }
    }
  }

  // Continuous front strap anchors welding neck loop (y=58..61) directly to bib corners
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 12; t += 1) {
      const f = t / 12;
      const sx = Math.round(cx + side * (7.2 + f * 1.4));
      const sy = Math.round(58 + f * 3);
      const sz = Math.round(cz + 6.5 + f * 5.2);
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            g.set(sx + ox, sy + oy, sz + oz, cTrim(sx + ox, sy + oy, sz + oz), 2);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BKA_ID, g, {
    lodLevel: lod,
    id: BKA_ID,
    entryId: BKA_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
