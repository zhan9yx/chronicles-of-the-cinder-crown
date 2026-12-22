/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_draped_blessing_stole.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Draped Blessing Stole.
 * Sacred ivory-and-gold priest waist belt hanging a long embroidered central front blessing stole.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DBS_ID = 'c7_cloth_sash_draped_blessing_stole';
const VS = 0.01;
const GAP = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'blessing_front_stole',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0, 0.0, 0.11]),
  widthM: 0.16,
  heightM: 0.44,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  stiffness: 0.48,
  damping: 0.20,
  windDrag: 0.56,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DBS_ID,
  entryId: DBS_ID,
  label: 'Draped Blessing Waist Stole',
  labelZh: '圣仪金边垂巾腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xeee8d8);
  const gold = normalizeHexNumber(s.metal, 0xd8a842);
  const rune = normalizeHexNumber(s.accent, 0xffd773);
  const pal = {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x5d452c),
  };
  const g = new VoxelCraftGrid(48, 46, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cIvory = makeScaledPaint('silk', ivory, VS, { blendBase: 0.34 });
  const cIvoryFold = makeScaledPaint('silk', 0xdfd6c0, VS, { blendBase: 0.32 });
  const cGold = makeScaledPaint('metal', gold, VS, { blendBase: 0.22 });
  const cRune = makeScaledPaint('glaze', rune, VS, { blendBase: 0.22 });
  const cx = 24;
  const cz = 18;

  // Helper for safe voxel write inside grid bounds
  const put = (x, y, z, color, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= 48 || iy < 0 || iy >= 46 || iz < 0 || iz >= 38) return;
    g.set(ix, iy, iz, color, mat);
  };

  // Asymmetric draped waist sash ring: slightly slanted lower on left hip where knot gathers
  for (let x = 4; x <= 44; x += 1) {
    for (let z = 3; z <= 34; z += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const outer = (dx / 16.8) ** 2 + (dz / 12.8) ** 2;
      const inner = (dx / 14.0) ** 2 + (dz / 10.2) ** 2;
      if (outer > 1.0 || inner < 1.0) continue;

      const angle = Math.atan2(dz, dx);
      // Draped dip toward front-left hip (angle ~ 2.05 rad)
      const hipPull = Math.max(0, Math.cos(angle - 2.05));
      const yShift = Math.round(-2.6 * hipPull + 0.9 * Math.sin(angle * 2.0));
      const bandLo = 35 + yShift;
      const bandHi = 43 + Math.round(yShift * 0.45);
      // Subtle folded pleat bulge outward near left hip knot
      const isDoubleWrap = hipPull > 0.35 && outer > 0.86;
      for (let y = bandLo; y <= bandHi; y += 1) {
        const isBorder = y === bandLo || y === bandHi;
        const midY = Math.round((bandLo + bandHi) * 0.5);
        const isPrayerThread =
          !isBorder && y === midY && Math.abs(Math.round(dx * 0.6)) % 3 === 0;
        const isInnerPipe = !isBorder && (y === bandLo + 1 || y === bandHi - 1);
        const col = isBorder
          ? cGold(x, y, z)
          : isPrayerThread
            ? cRune(x, y, z)
            : (isInnerPipe || (isDoubleWrap && y % 2 === 0) ? cIvoryFold(x, y, z) : cIvory(x, y, z));
        const mat = isBorder ? 2 : isPrayerThread ? 3 : 1;
        put(x, y, z, col, mat);
      }
    }
  }

  // Soft diagonal draped fold gathering into the front-left hip knot
  for (let t = 0; t <= 16; t += 1) {
    const u = t / 16;
    const fx = 28 - u * 13.5; // sweeps from front-center-right into left hip knot
    const fz = 30.8 + Math.sin(u * Math.PI) * 1.1;
    const fy = 39.5 - u * 5.0;
    for (let dy = -2; dy <= 2; dy += 1) {
      const isEdge = Math.abs(dy) === 2;
      put(fx, fy + dy, fz, isEdge ? cGold(fx, fy + dy, fz) : cIvory(fx, fy + dy, fz), isEdge ? 2 : 1);
      put(fx, fy + dy, fz - 1, isEdge ? cGold(fx, fy + dy, fz - 1) : cIvoryFold(fx, fy + dy, fz - 1), isEdge ? 2 : 1);
    }
  }

  // Sculpted tied hip knot on front-left hip (connected cleanly to waist sash)
  const kx = 14.5;
  const ky = 34.5;
  const kz = 29.8;
  for (let y = 30; y <= 39; y += 1) {
    for (let x = 9; x <= 20; x += 1) {
      for (let z = 25; z <= 34; z += 1) {
        const ndx = (x - kx) / 4.8;
        const ndy = (y - ky) / 4.2;
        const ndz = (z - kz) / 3.8;
        const d2 = ndx * ndx + ndy * ndy + ndz * ndz;
        if (d2 > 1.0) continue;
        // Cinched golden tie band diagonally across knot center
        const cinch = Math.abs((x - kx) * 0.65 + (y - ky) * 0.75) < 0.95;
        const wrapGroove = Math.abs((x - kx) * 0.65 - (y - ky) * 0.75) < 0.7 && z > kz;
        const col = cinch
          ? cGold(x, y, z)
          : wrapGroove
            ? cIvoryFold(x, y, z)
            : cIvory(x, y, z);
        put(x, y, z, col, cinch ? 2 : 1);
      }
    }
  }

  // Primary LONG diagonal fringed sash tail sweeping right & down (y=2..33)
  for (let sIdx = 0; sIdx <= 31; sIdx += 1) {
    const t = sIdx / 31;
    const y = 33 - sIdx;
    const centerX = 16.0 + t * 14.5 + Math.sin(t * Math.PI * 1.1) * 1.4;
    const centerZ = 29.6 + (1.0 - t) * 1.2 + Math.sin(t * Math.PI) * 0.8;
    const halfW = 3.2 + t * 2.2;
    for (let off = -Math.ceil(halfW); off <= Math.ceil(halfW); off += 1) {
      if (Math.abs(off) > halfW) continue;
      // Diagonal scalloped/slanted bottom with staggered gold fringe tassels
      const tipCut = 3 + Math.round((off + halfW) * 0.25);
      if (y < tipCut) continue;
      const isFringeRow = y <= tipCut + 1;
      if (isFringeRow && Math.abs(Math.round(off)) % 2 === 1 && y === tipCut) continue;
      const x = Math.round(centerX + off);
      const isBorder = Math.abs(off) >= halfW - 1.0 || y === tipCut + 2 || isFringeRow;
      const isPrayerBar =
        !isBorder &&
        ((sIdx >= 9 && sIdx <= 19 && Math.abs(off) < 0.8) ||
          (sIdx === 13 && Math.abs(off) <= 2.3) ||
          (sIdx === 23 && Math.abs(off) <= 2.8));
      const isEdgeThread = !isBorder && !isPrayerBar && sIdx % 4 === 0 && Math.abs(off) >= halfW - 2.0;
      const col = isBorder
        ? cGold(x, y, centerZ)
        : isPrayerBar || isEdgeThread
          ? cRune(x, y, centerZ)
          : cIvory(x, y, centerZ);
      const mat = isBorder ? 2 : (isPrayerBar || isEdgeThread ? 3 : 1);
      // 2-voxel thick panel so outer & inner faces both display woven gold prayer trim
      put(x, y, centerZ, col, mat);
      put(x, y, centerZ + 1, col, mat);
    }
  }

  // Secondary SHORT outer diagonal fringed sash tail sweeping slightly left/outward (y=12..32)
  for (let sIdx = 0; sIdx <= 20; sIdx += 1) {
    const t = sIdx / 20;
    const y = 32 - sIdx;
    const centerX = 13.0 - t * 6.5 - Math.sin(t * Math.PI * 0.9) * 0.8;
    const centerZ = 31.2 + Math.sin(t * Math.PI * 0.7) * 1.4 - t * 0.6;
    const halfW = 2.6 + t * 1.8;
    for (let off = -Math.ceil(halfW); off <= Math.ceil(halfW); off += 1) {
      if (Math.abs(off) > halfW) continue;
      // Shorter diagonal cut with staggered gold fringe tips
      const tipCut = 12 + Math.round((halfW - off) * 0.35);
      if (y < tipCut) continue;
      const isFringe = y <= tipCut + 1;
      if (isFringe && Math.abs(Math.round(off)) % 2 === 1 && y === tipCut) continue;
      const x = Math.round(centerX + off);
      const isBorder = Math.abs(off) >= halfW - 0.9 || isFringe || y === tipCut + 2;
      const isChevron =
        !isBorder &&
        ((sIdx === 7 && Math.abs(off) <= 1.8) ||
          (sIdx === 8 && Math.abs(off) <= 0.8) ||
          (sIdx === 12 && Math.abs(off) <= 2.1));
      const col = isBorder
        ? cGold(x, y, centerZ)
        : isChevron
          ? cRune(x, y, centerZ)
          : cIvoryFold(x, y, centerZ);
      const mat = isBorder ? 2 : isChevron ? 3 : 1;
      put(x, y, centerZ, col, mat);
      put(x, y, centerZ + 1, col, mat);
    }
  }

  const handle = buildCraftAssetHandle(DBS_ID, g, {
    lodLevel: lod, id: DBS_ID, entryId: DBS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
