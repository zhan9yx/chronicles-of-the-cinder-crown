/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_duergar_deepmine_dustwrap.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Duergar Deepmine Sootfilter Nosewrap.
 * Lower-face charcoal cloth respirator wrap with front brass soot-filter canister & iron grille slats.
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

const DW_ID = 'c11_wdb_duergar_deepmine_dustwrap';
const V = 0.01;
const OFF = 0.023;
const DW_MATS = Object.freeze(['fabric', 'brass', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DW_ID,
  entryId: DW_ID,
  label: 'Duergar Deepmine Sootfilter Nosewrap',
  labelZh: '灰矮人深矿滤烟护鼻巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sootPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cloth = normalizeHexNumber(s.primary, 0x383230);
  const brass = normalizeHexNumber(s.metal, 0xc78f3c);
  const iron = normalizeHexNumber(s.secondary, 0x454a52);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(cloth, 0.62)),
    d: { cloth, clothDk: scaleLinearHex(cloth, 0.62), brass, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sootPalette(o);

  const g = new VoxelCraftGrid(34, 20, 34, { voxelSizeMeters: V, materialKeys: DW_MATS });
  const cCl = makeScaledPaint('silk', pal.d.cloth, V, { blendBase: 0.45 });
  const cDk = makeScaledPaint('silk', pal.d.clothDk, V, { blendBase: 0.50 });
  const cBr = makeScaledPaint('metal', pal.d.brass, V, { blendBase: 0.24 });
  const cFe = makeScaledPaint('metal', pal.d.iron, V, { blendBase: 0.28 });

  const cClHi = makeScaledPaint('silk', scaleLinearHex(pal.d.cloth, 1.32), V, { blendBase: 0.35 });
  const cBrHi = makeScaledPaint('metal', scaleLinearHex(pal.d.brass, 1.24), V, { blendBase: 0.18 });
  const cBrDk = makeScaledPaint('metal', scaleLinearHex(pal.d.brass, 0.72), V, { blendBase: 0.25 });
  const cFeDk = makeScaledPaint('metal', scaleLinearHex(pal.d.iron, 0.70), V, { blendBase: 0.28 });

  const cx = 17;
  const cz = 16;
  // Sculpted lower-face respirator wrap band with organic diagonal cloth folds & hem stitching
  for (let y = 5; y <= 13; y += 1) {
    for (let z = 3; z <= 29; z += 1) {
      for (let x = 4; x <= 30; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx / 12.2, dz / 12.6);
        if (d > 1.0 || d < 0.84) continue;
        // Smoothly taper height from front face mask (y=5..13) toward rear strap (y=7..11)
        const frontRatio = Math.max(0, Math.min(1, (dz + 12.6) / 25.2));
        const yMin = Math.round(7.4 - frontRatio * 2.1);
        const yMax = Math.round(10.6 + frontRatio * 2.2);
        if (y < yMin || y > yMax) continue;

        const ang = Math.atan2(dz, dx);
        const foldWave = Math.sin(ang * 7 + y * 1.15) * 0.55 + Math.cos(ang * 13 - y * 0.65) * 0.30;
        const isHem = y === yMin || y === yMax;
        // Upper front brass nose-bridge bar along top rim
        const isNoseBar = y === yMax && dz >= 9 && Math.abs(dx) <= 4;
        if (isNoseBar) {
          g.set(x, y, z, Math.abs(dx) === 4 ? cBrDk(x, y, z) : cBrHi(x, y, z), 2);
        } else if (isHem) {
          const stitch = (Math.round(ang * 18) & 1) === 0;
          g.set(x, y, z, stitch ? cClHi(x, y, z) : cDk(x, y, z), 1);
        } else if (foldWave > 0.25) {
          g.set(x, y, z, cClHi(x, y, z), 1);
        } else if (foldWave < -0.25) {
          g.set(x, y, z, cDk(x, y, z), 1);
        } else {
          g.set(x, y, z, cCl(x, y, z), 1);
        }
      }
    }
  }

  // Chamfered octagonal brass soot-filter canister with recessed iron intake grille, side vents & corner rivets
  const fcy = 8.5;
  for (let y = 4; y <= 13; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const adx = Math.abs(dx);
      const ady = Math.abs(y - fcy);
      const oct = Math.max(adx, ady, (adx + ady) * 0.72);
      if (oct > 4.4) continue;
      for (let dz = 0; dz <= 4; dz += 1) {
        const z = 28 + dz;
        // Chamfer front outer edge (dz === 4) inward so housing reads octagonal & beveled, not boxy
        const maxOct = dz === 4 ? 3.55 : (dz === 3 ? 4.25 : 4.4);
        if (oct > maxOct) continue;

        const isBackCollar = dz === 0;
        const isSideVent = (dz === 1 || dz === 2) && adx >= 3.5 && (y % 2 === 0) && ady <= 2;
        const isRivet = dz === 3 && adx === 3 && ady >= 2.2 && ady <= 3.2;
        const isFrontRim = dz >= 3 && oct >= 2.6;
        const isInnerWell = dz === 4 && oct < 2.6;
        const isGrilleBar = dz === 3 && oct < 2.6;

        if (isSideVent) {
          g.set(cx + dx, y, z, cFeDk(cx + dx, y, z), 3);
        } else if (isRivet) {
          g.set(cx + dx, y, z, cBrHi(cx + dx, y, z), 2);
        } else if (isBackCollar) {
          g.set(cx + dx, y, z, cBrDk(cx + dx, y, z), 2);
        } else if (isInnerWell) {
          // Recessed slotted iron breather grille slats
          if ((y === 7 || y === 9 || y === 11) && adx <= 2) continue;
          g.set(cx + dx, y, z, adx <= 1 && (y === 8 || y === 10) ? cFe(cx + dx, y, z) : cFeDk(cx + dx, y, z), 3);
        } else if (isGrilleBar) {
          g.set(cx + dx, y, z, cFeDk(cx + dx, y, z), 3);
        } else if (isFrontRim) {
          g.set(cx + dx, y, z, y >= 10 || dz === 4 ? cBrHi(cx + dx, y, z) : cBr(cx + dx, y, z), 2);
        } else {
          // Outer chamfered brass canister wall
          g.set(cx + dx, y, z, oct >= 3.6 ? cBrDk(cx + dx, y, z) : cBr(cx + dx, y, z), 2);
        }
      }
    }
  }

  // Rear forged iron-and-brass tension buckle & strap keeper clasp closing the hollow loop
  for (let y = 7; y <= 11; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const isFrame = Math.abs(dx) === 3 || y === 7 || y === 11;
      const isPin = dx === 0 && y >= 8 && y <= 10;
      const z = 3;
      if (isFrame) {
        g.set(cx + dx, y, z, y === 11 ? cBrHi(cx + dx, y, z) : cBr(cx + dx, y, z), 2);
      } else if (isPin) {
        g.set(cx + dx, y, z - 1, cFe(cx + dx, y, z - 1), 3);
      } else {
        g.set(cx + dx, y, z, cFeDk(cx + dx, y, z), 3);
      }
    }
  }
  // Keeper loops flanking rear buckle
  for (const kx of [-5, 5]) {
    for (let y = 7; y <= 11; y += 1) {
      g.set(cx + kx, y, 4, cBrDk(cx + kx, y, 4), 2);
    }
  }

  const out = buildCraftAssetHandle(DW_ID, g, {
    lodLevel: lod,
    id: DW_ID,
    entryId: DW_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...out, grid: g, materialKeys: DW_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
