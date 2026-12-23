/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_lumberjack_flannel.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L2): Half-Orc Lumberjack Flannel.
 * Heavy crimson-and-charcoal checkered woodcutter flannel shirt with rolled elbow sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LJF_ID = 'c11_wda_horc_lumberjack_flannel';
const VS = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LJF_ID,
  entryId: LJF_ID,
  label: 'Lumberjack Check Flannel Shirt',
  labelZh: '伐木工红黑格纹衬衣',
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
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const red = normalizeHexNumber(s.primary, 0x9c2824);
  const dark = normalizeHexNumber(s.secondary, 0x262426);
  const iron = normalizeHexNumber(s.metal, 0x626873);
  const pal = {
    primary: hexNumberToString(red),
    secondary: hexNumberToString(dark),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(0x4a3324),
  };
  const g = new VoxelCraftGrid(76, 60, 44, { voxelSizeMeters: VS, materialKeys: MATS });
  const cRed = makeScaledPaint('silk', red, VS, { blendBase: 0.42 });
  const cDark = makeScaledPaint('silk', dark, VS, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', iron, VS, { blendBase: 0.24 });
  const cx = 38;
  const cz = 22;

  for (let y = 2; y <= 55; y += 1) {
    // Subtle shoulder rounding near top so torso doesn't end as a razor-flat barrel
    const topTaper = y >= 48 ? (y - 48) * 0.32 : 0;
    const rx = 16.4 - topTaper;
    const rz = 12.6 - topTaper * 0.45;
    for (let x = 14; x <= 62; x += 1) {
      for (let z = 5; z <= 39; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.4)) ** 2 + (dz / Math.max(2, rz - 2.4)) ** 2 < 1.0) continue;
        // Real open 3D armholes matching the fuller sleeve inner bore
        if (Math.abs(dx) >= 10) {
          const kApprox = (Math.abs(dx) - 14.2) / 1.15;
          const syAtX = 43 - kApprox * 0.55;
          if (Math.hypot(y - syAtX, dz) < 4.5) continue;
        }
        // Open front V-neck throat notch below folded collar
        if (y >= 46 && dz > 3 && Math.abs(dx) < 3.6 + Math.max(0, y - 48) * 0.55) continue;
        // Drop outer neck opening slightly so the raised folded collar reads cleanly
        if (y > 52 && Math.abs(dx) > 9.5) continue;
        // Curved shirttail hem dip at front/back
        if (y <= 5 && Math.abs(dx) > 10.5) continue;
        // Dual chest button-flap pockets & center buttons
        const isCollarStand = y >= 50 && Math.abs(dx) <= 9.8;
        const isPocket = y >= 33 && y <= 40 && dz > 9.5 && Math.abs(Math.abs(dx) - 7.5) <= 2.8;
        const isBtn = dz > 9.5 && Math.abs(dx) <= 0.8 && (y % 6 === 0) && y < 46;
        const check = ((Math.abs(dx) % 6 < 3) !== (y % 6 < 3));
        g.set(
          x, y, z,
          (isBtn || (isPocket && y === 40)) ? cIron(x, y, z) : (isCollarStand ? cDark(x, y, z) : (check ? cDark(x, y, z) : cRed(x, y, z))),
          isBtn ? 2 : 1
        );
      }
    }
  }

  // Sculpted folded turn-down shirt collar lapel wrapping sides/back and flaring outward at front V-neck
  for (let i = 0; i <= 96; i += 1) {
    const ang = (i / 96) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    // Leave open front gap between the two lapel points
    if (sinA > 0.72 && Math.abs(cosA) < 0.42) continue;
    const isFrontLapel = sinA > 0.15;
    const baseY = isFrontLapel ? Math.round(50 - (sinA - 0.15) * 3.8) : 51;
    const collarR = isFrontLapel ? 10.6 : 10.0;
    const flareR = collarR + (isFrontLapel ? 2.4 : 1.7);
    for (let dy = 0; dy <= 4; dy += 1) {
      const rr = dy === 0 ? flareR : collarR + (4 - dy) * 0.45;
      const px = Math.round(cx + cosA * rr * 1.16);
      const pz = Math.round(cz + sinA * rr * 0.98);
      const py = baseY + dy;
      if (px >= 1 && px < 75 && pz >= 1 && pz < 43 && py < 59) {
        g.set(px, py, pz, (dy <= 1 && isFrontLapel) ? cRed(px, py, pz) : cDark(px, py, pz), 1);
        // Thicken folded lip outward by 1 voxel so collar reads boldly and bridges solidly to torso
        const ox = Math.round(cx + cosA * (rr + 1.0) * 1.16);
        const oz = Math.round(cz + sinA * (rr + 1.0) * 0.98);
        if (dy <= 2 && ox >= 1 && ox < 75 && oz >= 1 && oz < 43) {
          g.set(ox, py, oz, cDark(ox, py, oz), 1);
        }
      }
    }
    // Bridge collar stand base solidly into torso wall
    const bx = Math.round(cx + cosA * 12.6);
    const bz = Math.round(cz + sinA * 10.2);
    if (bx >= 1 && bx < 75 && bz >= 1 && bz < 43 && baseY >= 1) {
      g.set(bx, baseY, bz, cDark(bx, baseY, bz), 1);
      g.set(bx, baseY + 1, bz, cDark(bx, baseY + 1, bz), 1);
    }
  }

  // Fuller cylindrical lumberjack sleeves angled naturally outward with rolled cuffs
  for (const s of [-1, 1]) {
    for (let k = -1.5; k <= 14; k += 0.5) {
      const sx = cx + s * (14.2 + k * 1.05);
      const sy = 43 - k * 0.55;
      const r = k >= 11 ? 7.4 : (6.8 - Math.max(0, k) * 0.04);
      for (let dy = -8; dy <= 8; dy += 1) {
        for (let dz = -8; dz <= 8; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.2) continue;
          const check = (Math.floor(Math.max(0, k) / 3) % 2) === (Math.floor((dy + 8) / 3) % 2);
          const gx = Math.round(sx);
          const gy = Math.round(sy + dy);
          const gz = cz + dz;
          if (gx < 1 || gx >= 75 || gy < 1 || gy >= 59 || gz < 1 || gz >= 43) continue;
          g.set(gx, gy, gz, k >= 11 ? cDark(gx, gy, gz) : (check ? cDark(gx, gy, gz) : cRed(gx, gy, gz)), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(LJF_ID, g, {
    lodLevel: lod, id: LJF_ID, entryId: LJF_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
