/**
 * @file src/content/packs/wardrobe/wave17b_v2/c4_ca_garment_welder_amber_goggle_mask.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Brass-Riveted Amber-Quartz Foundry Welder Goggle Mask.
 * Thick leather strap, riveted brass twin goggle housings with glowing amber-quartz lenses, lower steel breather plate.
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

const WM_ID = 'c4_ca_garment_welder_amber_goggle_mask';
const V = 0.01;
const GAP = 0.024;
const WM_MATS = Object.freeze(['brass', 'glass', 'leather', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WM_ID,
  entryId: WM_ID,
  label: 'Brass-Riveted Amber-Quartz Foundry Welder Goggle Mask',
  labelZh: '铜铆琥珀石英焊工护目面罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function welderPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xc9923a);
  const amber = normalizeHexNumber(s.accent, 0xf2a932);
  const hide = normalizeHexNumber(s.leather, 0x3b281c);
  const iron = normalizeHexNumber(s.secondary, 0x454a52);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    w: { brass, amber, hide, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = welderPalette(o);

  const g = new VoxelCraftGrid(34, 22, 36, { voxelSizeMeters: V, materialKeys: WM_MATS });
  const cBr = makeScaledPaint('metal', pal.w.brass, V, { blendBase: 0.24 });
  const cAmb = makeScaledPaint('glaze', pal.w.amber, V, { blendBase: 0.16 });
  const cHide = makeScaledPaint('timber', pal.w.hide, V, { blendBase: 0.44 });
  const cFe = makeScaledPaint('metal', pal.w.iron, V, { blendBase: 0.28 });

  const cx = 17;
  const cz = 17;
  // Wide leather head strap (y=11..15)
  for (let y = 11; y <= 15; y += 1) {
    for (let z = 3; z <= 31; z += 1) {
      for (let x = 3; x <= 31; x += 1) {
        const d = Math.hypot((x - cx) / 12.6, (z - cz) / 13.0);
        if (d > 1.0 || d < 0.85) continue;
        g.set(x, y, z, (y === 13 && z < 6) ? cBr(x, y, z) : cHide(x, y, z), (y === 13 && z < 6) ? 1 : 3);
      }
    }
  }
  // Twin protruding brass welder goggle barrels with glowing amber-quartz lenses
  for (const sgn of [-1, 1]) {
    const gx = cx + sgn * 5.0;
    const gy = 13.0;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > 3.9) continue;
        for (let z = 28; z <= 33; z += 1) {
          if (r <= 2.3) {
            if (z === 32) g.set(Math.round(gx + dx), Math.round(gy + dy), z, cAmb(gx + dx, gy + dy, z), 2);
          } else {
            const rivet = z === 33 && (Math.abs(dx) === 3 || Math.abs(dy) === 3);
            g.set(Math.round(gx + dx), Math.round(gy + dy), z, rivet ? cFe(gx, gy, z) : cBr(gx + dx, gy + dy, z), rivet ? 4 : 1);
          }
        }
      }
    }
  }
  // Central brass nose bridge & lower iron breather plate (y=5..10)
  for (let y = 5; y <= 12; y += 1) {
    const hw = y >= 10 ? 2 : 5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const vent = y <= 8 && y % 2 === 0 && Math.abs(dx) <= 3;
      g.set(cx + dx, y, 30, vent ? cBr(cx + dx, y, 30) : cFe(cx + dx, y, 30), vent ? 1 : 4);
      g.set(cx + dx, y, 29, cHide(cx + dx, y, 29), 3);
    }
  }

  const out = buildCraftAssetHandle(WM_ID, g, {
    lodLevel: lod,
    id: WM_ID,
    entryId: WM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...out, grid: g, materialKeys: WM_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
