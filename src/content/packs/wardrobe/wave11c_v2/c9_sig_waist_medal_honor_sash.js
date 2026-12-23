/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_medal_honor_sash.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3) - Wave 25C1 Track A Rework:
 * Medal Honor Sash.
 * Pleated royal crimson-and-gold ceremonial sash with central brass crest clasp,
 * braided gold cord swags, and 5 separate sculpted hanging silk ribbons carrying
 * distinct beveled star & circular ruby-inlaid honor medallions at varied relief depths.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MHS_ID = 'c9_sig_waist_medal_honor_sash';
const U = 0.00625;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'medal_honor_drape',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0, 0.0, 0.10]),
  widthM: 0.24,
  heightM: 0.22,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  stiffness: 0.56,
  damping: 0.22,
  windDrag: 0.42,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MHS_ID,
  entryId: MHS_ID,
  label: 'Medal Honor Sash',
  labelZh: '勋章荣誉礼仪腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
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
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.w || iy < 0 || iy >= g.h || iz < 0 || iz >= g.d) return;
  g.set(ix, iy, iz, col, mat);
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const royal = normalizeHexNumber(s.primary, 0x821d2b);
  const royalDeep = 0x56101b;
  const gold = normalizeHexNumber(s.metal, 0xdba942);
  const goldBright = 0xf5cf6e;
  const ruby = normalizeHexNumber(s.accent, 0xe8384d);
  const pal = {
    primary: hexNumberToString(royal),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(ruby),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a241e),
  };

  const W = 78;
  const H = 44;
  const D = 74;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: U, materialKeys: MATS });
  const cRoyal = makeScaledPaint('silk', royal, U, { blendBase: 0.34 });
  const cRoyalDeep = makeScaledPaint('silk', royalDeep, U, { blendBase: 0.34 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cGoldBright = makeScaledPaint('metal', goldBright, U, { blendBase: 0.18 });
  const cRuby = makeScaledPaint('glaze', ruby, U, { blendBase: 0.18 });

  const cx = 39;
  const cz = 35;
  const rxIn = 25.6; // 0.160m inner waist cavity
  const rzIn = 21.1; // 0.132m inner waist cavity
  const yLo = 22;
  const yHi = 40;

  // 1. Pleated royal crimson silk sash with double gold brocade edging
  for (let y = yLo; y <= yHi; y += 1) {
    const vNorm = (y - yLo) / (yHi - yLo);
    const isBorder = y <= yLo + 1 || y >= yHi - 1;
    const pleat = Math.sin(vNorm * Math.PI * 4.0) * 0.65;
    const isFold = Math.abs(vNorm - 0.25) < 0.05 || Math.abs(vNorm - 0.5) < 0.05 || Math.abs(vNorm - 0.75) < 0.05;

    for (let x = 6; x <= W - 7; x += 1) {
      for (let z = 6; z <= D - 7; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const inner = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (inner < 1.0) continue;

        const ang = Math.atan2(dz, dx);
        const swell = isBorder ? 0.55 : pleat;
        const rxOut = 29.6 + swell;
        const rzOut = 25.0 + swell;
        const outer = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (outer > 1.0) continue;

        if (isBorder) {
          const isRim = y === yLo || y === yHi;
          const bead = ((Math.round(ang * 20) + y) & 1) === 0;
          g.set(x, y, z, isRim && bead ? cGoldBright(x, y, z) : cGold(x, y, z), 2);
        } else if (isFold) {
          g.set(x, y, z, cRoyalDeep(x, y, z), 1);
        } else {
          g.set(x, y, z, cRoyal(x, y, z), 1);
        }
      }
    }
  }

  // 2. Central front brass honor crest clasp with faceted ruby cabochon
  const frontZ = cz + 25;
  const claspY = 31;
  for (let y = claspY - 5; y <= claspY + 5; y += 1) {
    for (let ox = -5; ox <= 5; ox += 1) {
      const r = Math.hypot(ox * 0.9, (y - claspY) * 0.95);
      if (r > 5.2) continue;
      const px = cx + ox;
      const isGem = r <= 2.3;
      const isRim = r >= 3.6;
      setSafe(g, px, y, frontZ + 1, isGem ? cRuby(px, y, frontZ + 1) : cGold(px, y, frontZ + 1), isGem ? 3 : 2);
      if (r <= 4.4) {
        setSafe(g, px, y, frontZ + 2, isGem ? cRuby(px, y, frontZ + 2) : (isRim ? cGoldBright(px, y, frontZ + 2) : cGold(px, y, frontZ + 2)), isGem ? 3 : 2);
      }
      if (r <= 1.6) {
        setSafe(g, px, y, frontZ + 3, cRuby(px, y, frontZ + 3), 3);
      }
    }
  }

  // Braided gold cord swags looping across front sash from clasp toward hips
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const ang = Math.PI * 0.5 - side * (0.16 + t * 0.68);
      const gx = cx + Math.cos(ang) * 30.2;
      const gz = cz + Math.sin(ang) * 25.6;
      const gy = 31.0 - Math.sin(t * Math.PI) * 5.2;
      const col = i % 2 === 0 ? cGoldBright(gx, gy, gz) : cGold(gx, gy, gz);
      setSafe(g, gx, gy, gz, col, 2);
      setSafe(g, gx, gy - 1, gz, cGold(gx, gy - 1, gz), 2);
    }
  }

  // 3. Five SEPARATE sculpted hanging silk ribbons + distinct beveled honor medallions along front waist arc
  const medalSpecs = [
    { angOffset: -0.62, drop: 14, isStar: false, radius: 3.4, relief: 0 },
    { angOffset: -0.31, drop: 16, isStar: true,  radius: 3.9, relief: 1 },
    { angOffset:  0.00, drop: 19, isStar: true,  radius: 4.6, relief: 2 }, // Center hero grand-cross star medal
    { angOffset:  0.31, drop: 16, isStar: true,  radius: 3.9, relief: 1 },
    { angOffset:  0.62, drop: 14, isStar: false, radius: 3.4, relief: 0 },
  ];

  for (const ms of medalSpecs) {
    const ang = Math.PI * 0.5 + ms.angOffset;
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = -nz;
    const tz = nx;
    const baseR_x = 29.8;
    const baseR_z = 25.4;
    const bx = cx + nx * baseR_x;
    const bz = cz + nz * baseR_z;

    // 3a. Horizontal brass suspension clasp bar attached to lower belt rim
    for (let u = -2; u <= 2; u += 1) {
      const sx = bx + tx * u;
      const sz = bz + tz * u;
      setSafe(g, sx, yLo + 1, sz, cGoldBright(sx, yLo + 1, sz), 2);
      setSafe(g, sx, yLo, sz, cGold(sx, yLo, sz), 2);
      setSafe(g, sx + nx * 0.8, yLo, sz + nz * 0.8, cGoldBright(sx, yLo, sz), 2);
    }

    // 3b. Separate hanging crimson silk ribbon strip (clear air gap between neighbors!)
    const ribbonTop = yLo - 1;
    const medalCy = yLo - ms.drop + ms.radius + 1;
    const ribbonBot = Math.round(medalCy + ms.radius - 0.5);
    for (let y = ribbonBot; y <= ribbonTop; y += 1) {
      const t = (ribbonTop - y) / Math.max(1, ribbonTop - ribbonBot);
      const hw = t > 0.72 ? 1 : 2; // Gently narrows into V-point at medallion ring
      for (let u = -hw; u <= hw; u += 1) {
        const isStripe = Math.abs(u) === hw;
        const rx = bx + tx * u + nx * 0.4;
        const rz = bz + tz * u + nz * 0.4;
        setSafe(g, rx, y, rz, isStripe ? cGold(rx, y, rz) : cRoyal(rx, y, rz), isStripe ? 2 : 1);
        setSafe(g, rx - nx * 0.8, y, rz - nz * 0.8, cRoyalDeep(rx, y, rz), 1);
      }
    }

    // Small brass suspension ring connecting ribbon tip to medallion
    setSafe(g, bx + nx * 0.8, ribbonBot - 1, bz + nz * 0.8, cGoldBright(bx, ribbonBot - 1, bz), 2);

    // 3c. Distinct beveled brass & ruby-enamel honor medallion at varied relief depth
    const rad = ms.radius;
    const rCeil = Math.ceil(rad);
    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let u = -rCeil; u <= rCeil; u += 1) {
        const r = Math.hypot(u, dy);
        let inside;
        if (ms.isStar) {
          // 8-point sculpted ceremonial star medallion
          const a = Math.atan2(dy, u);
          const starR = rad * (0.76 + 0.24 * Math.cos(a * 4));
          inside = r <= starR;
        } else {
          // Beveled circular laurel medallion
          inside = r <= rad;
        }
        if (!inside) continue;

        const mx = bx + tx * u + nx * (0.8 + ms.relief * 0.45);
        const mz = bz + tz * u + nz * (0.8 + ms.relief * 0.45);
        const my = Math.round(medalCy + dy);
        const isGem = r <= rad * 0.42;
        const isInnerBevel = r <= rad * 0.72;

        // Back brass plate
        setSafe(g, mx - nx * 0.7, my, mz - nz * 0.7, cGold(mx, my, mz), 2);
        // Main face
        setSafe(g, mx, my, mz, isGem ? cRuby(mx, my, mz) : (isInnerBevel ? cGoldBright(mx, my, mz) : cGold(mx, my, mz)), isGem ? 3 : 2);
        // Raised central cabochon / star boss relief
        if (isGem || (ms.isStar && r <= rad * 0.56)) {
          setSafe(g, mx + nx * 0.9, my, mz + nz * 0.9, isGem ? cRuby(mx, my, mz) : cGoldBright(mx, my, mz), isGem ? 3 : 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MHS_ID, g, {
    lodLevel: lod, id: MHS_ID, entryId: MHS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
