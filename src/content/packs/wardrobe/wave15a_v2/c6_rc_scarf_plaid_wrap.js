/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_scarf_plaid_wrap.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT13, L3): Plaid Wrap Scarf & Knit Pullover.
 * Cozy highland tartan plaid scarf coiled richly around the collar with draped fringed chest tails
 * fused over a warm knit pullover vest, clearing all 0.88/1.00/1.14 body cages with open vertical interior.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SCARF_ID = 'c6_rc_scarf_plaid_wrap';
const VS = 0.01;
const GAP = 0.036;
const PLAID_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SCARF_CLOTH = Object.freeze([Object.freeze({
  id: 'plaid_scarf_front_tail',
  socketId: 'neck',
  anchorBones: Object.freeze(['chest', 'spine']),
  anchorOffset: Object.freeze([0.05, 0.02, 0.12]),
  widthM: 0.16,
  heightM: 0.36,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 9]),
  thicknessM: 0.012,
  minClearanceM: 0.032,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.65,
  damping: 0.24,
  windDrag: 0.42,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Plaid Wrap Scarf',
  labelZh: '格纹围巾披挂上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SCARF_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tartanSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8f2424);
  const pine = normalizeHexNumber(s.secondary, 0x264b36);
  const cream = normalizeHexNumber(s.accent, 0xd9cdb4);
  const ochre = normalizeHexNumber(s.metal, 0xc89a3c);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(ochre),
    leather: hexNumberToString(0x4a3324),
    v: { crimson, pine, cream, creamSh: scaleLinearHex(cream, 0.78), ochre },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = tartanSwatches(cfg);
  const grid = new VoxelCraftGrid(52, 56, 44, { voxelSizeMeters: VS, materialKeys: PLAID_MATS });

  const cCrim = makeScaledPaint('silk', pal.v.crimson, VS, { blendBase: 0.42 });
  const cPine = makeScaledPaint('silk', pal.v.pine, VS, { blendBase: 0.44 });
  const cCream = makeScaledPaint('silk', pal.v.cream, VS, { blendBase: 0.40 });
  const cCreamSh = makeScaledPaint('silk', pal.v.creamSh, VS, { blendBase: 0.44 });
  const cOchre = makeScaledPaint('metal', pal.v.ochre, VS, { blendBase: 0.24 });

  const cx = 26;
  const cz = 22;

  function tartanPaint(x, y, z) {
    const gx = ((x % 7) + 7) % 7;
    const gy = ((y % 7) + 7) % 7;
    if (gx === 0 || gy === 0) return { col: cOchre(x, y, z), mat: 3 };
    if (gx < 3 && gy < 3) return { col: cPine(x, y, z), mat: 1 };
    if (gx === 3 || gy === 3) return { col: cCream(x, y, z), mat: 2 };
    return { col: cCrim(x, y, z), mat: 1 };
  }

  // Cable-knit cream wool pullover vest base (y=10..48) clearing all stature tiers cleanly
  for (let y = 10; y <= 48; y += 1) {
    const yn = (y - 10) / 38;
    const rx = y > 42 ? 19.6 - ((y - 42) / 6) * 7.2 : 18.2 + Math.sin(yn * Math.PI * 0.9) * 1.6;
    const rz = y > 42 ? 14.2 - ((y - 42) / 6) * 4.0 : 13.6 + Math.sin(yn * Math.PI * 0.9) * 1.1;
    for (let z = 4; z <= 40; z += 1) {
      for (let x = 4; x <= 48; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Scalloped armholes on left/right sides below coiled scarf
        if (y >= 29 && y <= 40 && Math.abs(dx) > rx * 0.78 && Math.abs(dz) < 6.0) continue;
        const rib = (y <= 14 || Math.abs(dx) % 4 === 0);
        grid.set(x, y, z, rib ? cCreamSh(x, y, z) : cCream(x, y, z), 2);
      }
    }
  }

  // Thick coiled highland tartan scarf loop wrapping collar & shoulders (y=41..52)
  for (let y = 41; y <= 52; y += 1) {
    const f = (y - 41) / 11;
    const bulge = Math.sin(f * Math.PI) * 2.4;
    const rx = 14.5 + bulge;
    const rz = 13.2 + bulge;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const twist = Math.sin(a * 3 + f * 4) * 0.6;
      for (let t = 0; t < 3; t += 1) {
        const px = Math.round(cx + Math.cos(a) * (rx + twist - t * 0.9));
        const pz = Math.round(cz + Math.sin(a) * (rz + twist - t * 0.9));
        if (px < 2 || px >= 50 || pz < 2 || pz >= 42) continue;
        const p = tartanPaint(px, y, pz);
        grid.set(px, y, pz, p.col, p.mat);
      }
    }
  }

  // Two draped plaid scarf tails hanging over front-left chest and back-right shoulder (y=12..44)
  for (let y = 12; y <= 44; y += 1) {
    const sway = Math.sin((44 - y) * 0.14) * 1.5;
    // Front-left chest tail (+Z)
    for (let dx = -3; dx <= 4; dx += 1) {
      if (y <= 15 && Math.abs(dx) % 2 === 1) continue; // Fringe tassels
      const px = Math.round(cx + 5 + dx + sway * 0.5);
      const pzBase = cz + 15;
      for (let d = 0; d < 2; d += 1) {
        const p = tartanPaint(px, y, pzBase + d);
        grid.set(px, y, pzBase + d, y <= 15 ? cOchre(px, y, pzBase + d) : p.col, y <= 15 ? 3 : p.mat);
      }
    }
    // Back-right draped tail (-Z)
    if (y >= 18) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (y <= 20 && Math.abs(dx) % 2 === 0) continue;
        const px = Math.round(cx - 5 + dx - sway * 0.4);
        const pzBase = cz - 15;
        for (let d = 0; d < 2; d += 1) {
          const p = tartanPaint(px, y, pzBase - d);
          grid.set(px, y, pzBase - d, y <= 20 ? cOchre(px, y, pzBase - d) : p.col, y <= 20 ? 3 : p.mat);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SCARF_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: SCARF_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid,
    clothParts: SCARF_CLOTH,
    materialKeys: PLAID_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
