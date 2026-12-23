/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_twin_waist_ribbons.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3) - Wave 25C1 Track A Rework:
 * Twin Waist Ribbons Sash.
 * Pleated teal-silk waist sash with braided gold edging, sculpted side bow tie clasps,
 * smooth S-curve tapered ribbons with cream piping, and beveled brass aglets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TWR_ID = 'c7_cloth_sash_twin_waist_ribbons';
const U = 0.00625;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'twin_ribbon_pair',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0.16, 0.0, 0.0]),
  widthM: 0.14,
  heightM: 0.36,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.008,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
  stiffness: 0.38,
  damping: 0.15,
  windDrag: 0.72,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TWR_ID,
  entryId: TWR_ID,
  label: 'Twin Waist Ribbons Sash',
  labelZh: '双翼结彩绸腰带',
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
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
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
  const teal = normalizeHexNumber(s.primary, 0x267980);
  const tealDeep = normalizeHexNumber(s.primary, 0x1a565c);
  const cream = normalizeHexNumber(s.secondary, 0xede3cc);
  const gold = normalizeHexNumber(s.metal, 0xd9b259);
  const goldBright = 0xefd07a;
  const pal = {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a2e24),
  };

  const W = 88;
  const H = 56;
  const D = 66;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: U, materialKeys: MATS });
  const cTeal = makeScaledPaint('silk', teal, U, { blendBase: 0.34 });
  const cTealDeep = makeScaledPaint('silk', tealDeep, U, { blendBase: 0.34 });
  const cCream = makeScaledPaint('silk', cream, U, { blendBase: 0.32 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cGoldBright = makeScaledPaint('metal', goldBright, U, { blendBase: 0.18 });

  const cx = 44;
  const cz = 33;
  const rxIn = 25.0;  // 0.156m inner waist cavity
  const rzIn = 20.5;  // 0.128m inner waist cavity
  const yLo = 37;
  const yHi = 51;

  // 1. Pleated teal silk waist band with double-row gold edging & subtle brocade studs
  for (let y = yLo; y <= yHi; y += 1) {
    const vNorm = (y - yLo) / (yHi - yLo);
    const pleatWave = Math.sin(vNorm * Math.PI * 3.0) * 0.65;
    const isBorder = y === yLo || y === yLo + 1 || y === yHi - 1 || y === yHi;
    const isGroove = Math.abs(vNorm - 0.33) < 0.07 || Math.abs(vNorm - 0.67) < 0.07;

    for (let x = 8; x <= W - 9; x += 1) {
      for (let z = 6; z <= D - 7; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const inner = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (inner < 1.0) continue;

        const ang = Math.atan2(dz, dx);
        const swell = (isBorder ? 0.5 : pleatWave) + Math.cos(ang * 2) * 0.25;
        const rxOut = 28.8 + swell;
        const rzOut = 24.2 + swell;
        const outer = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (outer > 1.0) continue;

        if (isBorder) {
          const isOuterRim = y === yLo || y === yHi;
          const stud = ((Math.round(ang * 14) + y) & 1) === 0;
          g.set(x, y, z, isOuterRim && stud ? cGoldBright(x, y, z) : cGold(x, y, z), 2);
        } else if (isGroove) {
          g.set(x, y, z, cTealDeep(x, y, z), 1);
        } else {
          // Subtle cream brocade diamond motif at front & back centers
          const isMotif = Math.abs(dx) <= 6 && Math.abs(y - 44) <= 3 && ((Math.abs(dx) + Math.abs(y - 44)) === 4);
          g.set(x, y, z, isMotif ? cCream(x, y, z) : cTeal(x, y, z), 1);
        }
      }
    }
  }

  // 2. Sculpted front-center decorative silk wrap & brass filigree bar clasp
  const frontZ = Math.round(cz + rzIn + 4.0);
  for (let y = yLo + 1; y <= yHi - 1; y += 1) {
    for (let ox = -4; ox <= 4; ox += 1) {
      const dist = Math.hypot(ox * 0.85, (y - 44) * 0.72);
      if (dist > 4.6) continue;
      const isBrass = dist > 3.1 || (Math.abs(ox) <= 1 && Math.abs(y - 44) <= 2);
      const zOff = dist <= 2.4 ? 2 : 1;
      for (let oz = 0; oz <= zOff; oz += 1) {
        const px = cx + ox;
        const pz = frontZ + oz;
        setSafe(g, px, y, pz, isBrass ? cGoldBright(px, y, pz) : cTealDeep(px, y, pz), isBrass ? 2 : 1);
      }
    }
  }

  // 3. Bilateral sculpted side-hip bow tie clasps + smooth tapered S-curve ribbons
  for (const side of [-1, 1]) {
    const hipX = cx + side * 29.0;
    const knotY = 43.0;

    // 3a. Cinched brass clasp ring + gathered silk bow knot at hip
    for (let y = 39; y <= 47; y += 1) {
      for (let oz = -4; oz <= 4; oz += 1) {
        const r = Math.hypot((y - knotY) * 0.9, oz * 0.9);
        if (r > 4.2) continue;
        const depth = r < 2.4 ? 3 : 2;
        const isRing = Math.abs(oz) <= 1 || r > 3.3;
        for (let od = 0; od <= depth; od += 1) {
          const px = Math.round(hipX + side * od);
          const pz = cz + oz;
          setSafe(g, px, y, pz, isRing ? cGold(px, y, pz) : cTealDeep(px, y, pz), isRing ? 2 : 1);
        }
      }
    }

    // 3b. Sculpted bilateral bow wings (fore and aft arched silk loops emerging from knot)
    for (const zDir of [-1, 1]) {
      const steps = 28;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const theta = t * Math.PI;
        const loopZ = cz + zDir * (2.5 + Math.sin(theta) * 8.2);
        const loopY = knotY + Math.cos(theta) * 3.8 + Math.sin(theta) * 1.4;
        const loopX = hipX + side * (1.8 + Math.sin(theta) * 4.4);
        const halfW = 1.6 + Math.sin(theta) * 1.2;
        for (let wy = -Math.ceil(halfW); wy <= Math.ceil(halfW); wy += 1) {
          const isEdge = Math.abs(wy) >= Math.floor(halfW);
          const py = Math.round(loopY + wy);
          const px = Math.round(loopX);
          const pz = Math.round(loopZ);
          setSafe(g, px, py, pz, isEdge ? cCream(px, py, pz) : cTeal(px, py, pz), 1);
          setSafe(g, px - side, py, pz, cTealDeep(px - side, py, pz), 1);
        }
      }
    }

    // 3c. Twin graceful S-curve draped ribbons per hip (front & back tails with cream piping + beveled gold aglets)
    const tails = [
      { zShift: 2.8, len: 39, flare: 8.5, phase: 0.0, widthBase: 4.0 },
      { zShift: -3.2, len: 34, flare: 6.2, phase: 1.3, widthBase: 3.4 },
    ];
    for (const tail of tails) {
      const steps = tail.len * 2;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const py = knotY - 2.0 - t * tail.len;
        if (py < 0) continue;
        // Smooth outward drape with gentle organic S-wave
        const flareOut = tail.flare * Math.pow(t, 0.85) + Math.sin(t * Math.PI * 1.8 + tail.phase) * 1.8;
        const pxBase = hipX + side * (1.2 + flareOut);
        const pzCenter = cz + tail.zShift + Math.cos(t * Math.PI * 1.4 + tail.phase) * 2.2;

        // Taper smoothly toward bottom, then bevel sharply at gold aglet tip
        let halfW;
        if (t < 0.84) {
          halfW = tail.widthBase * (1.0 - 0.35 * t);
        } else {
          const u = (t - 0.84) / 0.16;
          halfW = tail.widthBase * 0.65 * Math.max(0.25, 1.0 - 0.78 * u);
        }
        const isAglet = t >= 0.83;
        const isAgletBand = t >= 0.80 && t < 0.83;
        const wInt = Math.max(1, Math.round(halfW));

        for (let oz = -wInt; oz <= wInt; oz += 1) {
          const foldX = Math.sin((oz / Math.max(1, wInt)) * Math.PI) * 0.7;
          const px = pxBase + side * foldX;
          const pz = pzCenter + oz;
          const isEdge = Math.abs(oz) === wInt;
          let col;
          let mat;
          if (isAglet || isAgletBand) {
            col = isAgletBand || isEdge ? cGoldBright(px, py, pz) : cGold(px, py, pz);
            mat = 2;
          } else if (isEdge) {
            col = cCream(px, py, pz);
            mat = 1;
          } else {
            col = Math.abs(oz) <= 1 ? cTealDeep(px, py, pz) : cTeal(px, py, pz);
            mat = 1;
          }
          setSafe(g, px, py, pz, col, mat);
          // 2-voxel cloth thickness for crisp drape solidity
          setSafe(g, px - side * 0.9, py, pz, isAglet ? cGold(px - side, py, pz) : cTealDeep(px - side, py, pz), isAglet ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(TWR_ID, g, {
    lodLevel: lod, id: TWR_ID, entryId: TWR_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
