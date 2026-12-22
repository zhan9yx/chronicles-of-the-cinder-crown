/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_deepcrystal_explorer.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Deepcrystal Explorer Cloak.
 * Spelunker's slate-canvas expedition cloak studded with luminescent amethyst crystal clusters
 * along the shoulder mantle, brass lantern-compass clasp, leather tool-band, and hoisted clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CRYS_ID = 'c9_sig_cloak_deepcrystal_explorer';
const VS = 0.01;
const OFF = 0.064;
const CRYS_MATS = Object.freeze(['fabric', 'glaze', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CRYS_CLOTH = Object.freeze([Object.freeze({
  id: 'deepcrystal_explorer_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.095]),
  widthM: 0.48,
  heightM: 0.56,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.015,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.70,
  damping: 0.26,
  windDrag: 0.36,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CRYS_ID,
  entryId: CRYS_ID,
  label: 'Deepcrystal Explorer Cloak',
  labelZh: '深晶探险家披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CRYS_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function crystalColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slate = normalizeHexNumber(s.primary, 0x353c4a);
  const amethyst = normalizeHexNumber(s.accent, 0x9c56d8);
  const lilac = normalizeHexNumber(s.secondary, 0xc898f2);
  const brass = normalizeHexNumber(s.metal, 0xc89b42);
  const hide = normalizeHexNumber(s.leather, 0x4b3526);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(lilac),
    accent: hexNumberToString(amethyst),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    p: { slate, slateDk: scaleLinearHex(slate, 0.70), amethyst, lilac, brass, hide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = crystalColors(o);
  const grid = new VoxelCraftGrid(60, 62, 46, { voxelSizeMeters: VS, materialKeys: CRYS_MATS });

  const cSlate = makeScaledPaint('silk', pal.p.slate, VS, { blendBase: 0.44 });
  const cSlateDk = makeScaledPaint('silk', pal.p.slateDk, VS, { blendBase: 0.46 });
  const cAme = makeScaledPaint('glaze', pal.p.amethyst, VS, { blendBase: 0.22 });
  const cLil = makeScaledPaint('glaze', pal.p.lilac, VS, { blendBase: 0.20 });
  const cBrass = makeScaledPaint('metal', pal.p.brass, VS, { blendBase: 0.22 });
  const cHide = makeScaledPaint('timber', pal.p.hide, VS, { blendBase: 0.44 });

  const cx = 30;
  const cz = 24;

  // Heavy spelunker canvas cloak with leather hem bumper & geometric crystal rune border (y=5..54)
  let row = 5;
  while (row <= 54) {
    const drop = (54 - row) / 49;
    const isMantle = row >= 42;
    const rx = isMantle ? 20.4 - (row - 42) * 0.28 : 18.2 + drop * 8.4;
    const rz = isMantle ? 14.8 : 13.0 + drop * 5.2;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (!isMantle && sa > 0.25) continue;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz - w));
        if (px < 2 || px >= 58 || pz < 2 || pz >= 44) continue;

        const isCompass = isMantle && sa > 0.72 && row >= 46 && row <= 51 && Math.abs(px - cx) <= 3;
        const isHemLeather = row <= 8 || (row >= 42 && row <= 44);
        const isRuneBand = row >= 11 && row <= 15 && ((px + row) % 5 === 0);
        const isVerticalSeam = Math.abs(ca) < 0.08 && sa < 0;

        if (isCompass) {
          const core = Math.abs(px - cx) <= 1 && row >= 48 && row <= 49;
          grid.set(px, row, pz, core ? cLil(px, row, pz) : cBrass(px, row, pz), core ? 2 : 3);
        } else if (isRuneBand) {
          grid.set(px, row, pz, cAme(px, row, pz), 2);
        } else if (isHemLeather) {
          grid.set(px, row, pz, cHide(px, row, pz), 4);
        } else {
          grid.set(px, row, pz, isVerticalSeam || w === 1 ? cSlateDk(px, row, pz) : cSlate(px, row, pz), 1);
        }
      }
    }
    row += 1;
  }

  // Faceted amethyst crystal clusters growing out of both shoulder leather plates (y=46..59)
  for (const sgn of [-1, 1]) {
    const spikes = [
      { ox: 17, oz: -2, h: 10, r: 2.4 },
      { ox: 20, oz: 1, h: 7, r: 2.0 },
      { ox: 15, oz: -6, h: 8, r: 2.0 },
    ];
    for (const sp of spikes) {
      for (let dy = 0; dy <= sp.h; dy += 1) {
        const t = dy / sp.h;
        const rad = sp.r * (1 - t * 0.75);
        const sx = cx + sgn * (sp.ox + t * 2.2);
        const sy = 48 + dy;
        const sz = cz + sp.oz;
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dx, dz) > rad) continue;
            const px = Math.round(sx + dx);
            const pz = Math.round(sz + dz);
            if (px >= 2 && px < 58 && sy >= 2 && sy < 60 && pz >= 2 && pz < 44) {
              grid.set(px, sy, pz, t > 0.6 ? cLil(px, sy, pz) : cAme(px, sy, pz), 2);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CRYS_ID, grid, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: CRYS_ID,
    entryId: CRYS_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: CRYS_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid,
    clothParts: CRYS_CLOTH,
    materialKeys: CRYS_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
