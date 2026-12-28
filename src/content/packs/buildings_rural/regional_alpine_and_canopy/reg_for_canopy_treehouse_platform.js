/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/reg_for_canopy_treehouse_platform.js
 * Multi-tier woodland treehouse station (~6.8m x 6.4m x 8.8m tall) at VS = 0.045m.
 * Built around a massive gnarled living-oak trunk & sweeping buttress roots, featuring
 * wrap-around timber spiral stairs, cantilevered mid-level lookout deck with woven vine railing,
 * shingled leaf-camouflaged upper timber cabin with glowing warm lantern, and rope-bridge anchor bollard.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_for_canopy_treehouse_platform';
const SOURCE_VS = 0.045;
const VS = 0.0625;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'foliage',
  'timber',
  'tile',
  'stone',
  'iron',
  'forged_metal',
  'fabric',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 421) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function buildGrid() {
  const dimX = 160;
  const dimY = 204;
  const dimZ = 152;
  const cx = 80;
  const cz = 76;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: SOURCE_VS,
    materialKeys: MATERIAL_KEYS,
  });

  const deckPlank = paint('timber', 0x845c39, { plane: 'xz', plankW: 3, plankLen: 18, grainAxis: 'x', variance: 0.042 });
  const cabinWallXY = paint('timber', 0x6f4a2d, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.04 });
  const cabinWallZY = paint('timber', 0x603f25, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.04 });
  const darkTimber = paint('timber', 0x452f1d, { plane: 'xy', plankW: 3, plankLen: 24, mortar: false, variance: 0.032 });
  const shingleRoof = paint('tile', 0x465239, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.05 });
  const mossyStone = paint('ashlar', 0x6e7368, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.045 });
  const forgedIron = paint('metal', 0x2f3339, { variance: 0.035 });
  const ironMetal = paint('metal', 0x4b525c, { variance: 0.04 });
  const ropeColor = paint('silk', 0xc2a673, { variance: 0.04 });

  // Discrete quantized organic palettes (crisp greedy meshing, rich woodland hue depth)
  const barkPal = [0x402d1e, 0x523925, 0x67492f];
  const mossPal = [0x3d6328, 0x548134, 0x6f9d41];
  const soilPal = [0x493826, 0x5a4630];

  const barkCol = (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const furrow = Math.sin(ang * 6);
    const idx = Math.min(barkPal.length - 1, Math.max(0, Math.floor((0.5 + furrow * 0.45) * barkPal.length)));
    return barkPal[idx];
  };
  const soilCol = (x, y, z) => soilPal[0];
  const mossCol = (x, y, z) => ((x >> 3) + (z >> 3)) & 1 ? mossPal[1] : mossPal[0];

  // Quantized airy multi-tier oak canopy helper (organic 2-vox billowing clusters, rich emerald-to-gold crown)
  const leafPal = [0x2e5222, 0x48742f, 0x719f3d, 0xa8be4b];
  const addQuantCanopy = (ccx, ccy, ccz, rx, ry, rz, seed) => {
    const clusters = 4;
    for (let c = 0; c < clusters; c += 1) {
      const ang = (c / clusters) * Math.PI * 2 + hash3(c, 1, 2, seed) * 0.65;
      const dist = c === 0 ? 0 : (0.34 + hash3(c, 3, 4, seed) * 0.16);
      const sx = ccx + Math.cos(ang) * rx * dist;
      const sy = ccy + (c === 0 ? ry * 0.24 : (hash3(c, 5, 6, seed) - 0.52) * ry * 0.45);
      const sz = ccz + Math.sin(ang) * rz * dist;
      const srx = rx * (c === 0 ? 0.68 : 0.50);
      const sry = ry * (c === 0 ? 0.58 : 0.44);
      const srz = rz * (c === 0 ? 0.68 : 0.50);
      const x0 = Math.max(2, Math.floor(sx - srx));
      const x1 = Math.min(dimX - 3, Math.ceil(sx + srx));
      const y0 = Math.max(2, Math.floor(sy - sry));
      const y1 = Math.min(dimY - 3, Math.ceil(sy + sry));
      const z0 = Math.max(2, Math.floor(sz - srz));
      const z1 = Math.min(dimZ - 3, Math.ceil(sz + srz));
      for (let y = y0; y <= y1; y += 2) {
        const dy = (y - sy) / Math.max(0.5, sry);
        for (let z = z0; z <= z1; z += 2) {
          const dz = (z - sz) / Math.max(0.5, srz);
          for (let x = x0; x <= x1; x += 2) {
            const dx = (x - sx) / Math.max(0.5, srx);
            const lobe = 0.08 * Math.sin(x * 0.22 + seed) + 0.07 * Math.cos(z * 0.24 - seed);
            const r2 = dx * dx + dy * dy + dz * dz;
            if (r2 > 0.96 + lobe) continue;
            const hr = clamp01((y - (ccy - ry)) / Math.max(1, ry * 2));
            const patch = 0.14 * Math.sin((x >> 3) * 0.9 - (z >> 3) * 0.8 + c);
            const idx = Math.min(leafPal.length - 1, Math.max(0, Math.floor((hr + patch) * leafPal.length)));
            g.box(x, y, z, Math.min(dimX - 3, x + 1), Math.min(dimY - 3, y + 1), Math.min(dimZ - 3, z + 1), leafPal[idx], 'foliage');
          }
        }
      }
    }
  };

  // 1. Forest duff mound & mossy footing base (target footprint: X 4..155 -> 6.84m, Z 5..147 -> 6.44m)
  for (let z = 6; z <= 146; z += 1) {
    for (let x = 6; x <= 154; x += 1) {
      const nx = (x - cx) / 70;
      const nz = (z - cz) / 66;
      const ang = Math.atan2(nz, nx);
      const r2 = nx * nx + nz * nz;
      const edge = 0.92 + 0.11 * Math.sin(ang * 5 + 0.4) + 0.06 * Math.cos(ang * 7 - 0.8);
      if (r2 > edge) continue;

      const moundH = Math.round(clamp01(1 - r2) * 9 + 1.5 * Math.sin(x * 0.11 - z * 0.12));
      for (let y = 0; y <= moundH; y += 1) {
        const isTop = y === moundH;
        const mossWave = Math.sin(x * 0.14) * Math.cos(z * 0.13) + 0.35 * Math.sin(ang * 6);
        if (isTop && mossWave > -0.1) {
          g.set(x, y, z, mossCol(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, soilCol(x, y, z), 'soil');
        }
      }
    }
  }

  // Flagstone entry landing pad at foot of spiral stairs (+Z/+X side)
  for (let z = 114; z <= 134; z += 1) {
    for (let x = 64; x <= 90; x += 1) {
      if (Math.hypot((x - 77) / 13, (z - 124) / 10) <= 1.0) {
        g.box(x, 0, z, x, 4, z, mossyStone, 'stone');
      }
    }
  }

  // 2. Massive gnarled living-oak trunk rising organically from y = 0 to fork at y = 148
  const trunkSpine = [
    { x: cx, y: 0, z: cz, rx: 19, ry: 8, rz: 18 },
    { x: cx - 2, y: 26, z: cz + 1, rx: 16, ry: 12, rz: 15.5 },
    { x: cx - 4, y: 58, z: cz - 1, rx: 15, ry: 12, rz: 14.5 },
    { x: cx - 1, y: 94, z: cz - 2, rx: 14, ry: 12, rz: 13.5 },
    { x: cx - 3, y: 128, z: cz - 4, rx: 12, ry: 10, rz: 12 },
    { x: cx - 1, y: 146, z: cz - 2, rx: 9.5, ry: 8, rz: 9.5 },
  ];
  g.sculptTaperedSpine(trunkSpine, {
    matKey: 'timber',
    stepsPerSeg: 14,
    colorFn: (x, y, z) => barkCol(x, y, z),
  });

  // 6 sweeping gnarled buttress roots flaring out strongly across the mound to ground level y = 0
  const rootDefs = [
    { ang: 0.25, len: 68, h: 32, r0: 9.5 },
    { ang: 1.25, len: 60, h: 28, r0: 8.5 },
    { ang: 2.25, len: 66, h: 34, r0: 9.2 },
    { ang: 3.15, len: 70, h: 36, r0: 10.0 },
    { ang: 4.25, len: 64, h: 30, r0: 8.8 },
    { ang: 5.30, len: 62, h: 29, r0: 8.5 },
  ];
  for (const rt of rootDefs) {
    const dx = Math.cos(rt.ang);
    const dz = Math.sin(rt.ang);
    const sideX = -dz;
    const sideZ = dx;
    g.sculptTaperedSpine([
      { x: cx + dx * 10, y: rt.h, z: cz + dz * 10, rx: rt.r0, ry: rt.r0 * 1.15, rz: rt.r0 },
      { x: cx + dx * (rt.len * 0.44) + sideX * 6, y: 14, z: cz + dz * (rt.len * 0.44) + sideZ * 6, rx: 6.4, ry: 7.0, rz: 6.4 },
      { x: cx + dx * (rt.len * 0.78) - sideX * 3, y: 5, z: cz + dz * (rt.len * 0.78) - sideZ * 3, rx: 4.5, ry: 4.5, rz: 4.5 },
      { x: cx + dx * rt.len, y: 1, z: cz + dz * rt.len, rx: 3.2, ry: 2.4, rz: 3.2 },
    ], { matKey: 'timber', stepsPerSeg: 14, colorFn: barkCol });
    // Soft moss saddle atop upper buttress knees
    const mx = Math.round(cx + dx * 26);
    const my = 18;
    const mz = Math.round(cz + dz * 26);
    g.ellipsoid(mx, my, mz, 5.5, 2.2, 5.5, mossCol, 'foliage');
  }

  // 3. Mighty spreading structural boughs supporting the upper cabin and soaring crowns
  const boughs = [
    { pts: [[cx - 2, 118, cz - 2, 8.5], [cx + 22, 128, cz + 14, 6.2], [cx + 46, 146, cz + 26, 4.4], [cx + 62, 162, cz + 30, 2.5]] },
    { pts: [[cx - 4, 124, cz - 4, 8.2], [cx - 28, 138, cz - 14, 6.0], [cx - 50, 154, cz - 20, 4.2], [cx - 60, 168, cz - 26, 2.4]] },
    { pts: [[cx - 2, 126, cz - 2, 8.0], [cx - 12, 146, cz + 24, 5.8], [cx - 20, 164, cz + 42, 4.0], [cx - 26, 174, cz + 50, 2.2]] },
    { pts: [[cx - 1, 134, cz - 2, 8.5], [cx + 10, 156, cz - 22, 6.2], [cx + 24, 172, cz - 34, 4.2], [cx + 34, 180, cz - 40, 2.2]] },
    { pts: [[cx - 1, 142, cz - 2, 8.0], [cx + 2, 164, cz + 2, 5.8], [cx - 4, 178, cz - 6, 3.6]] },
  ];
  for (const b of boughs) {
    g.sculptTaperedSpine(
      b.pts.map(([x, y, z, r]) => ({ x, y, z, rx: r, ry: r, rz: r })),
      { matKey: 'timber', stepsPerSeg: 12, colorFn: barkCol }
    );
  }

  // 4. Cantilevered mid-level lookout deck (y = 66..70) wrapping wide around the oak trunk
  const deckY = 66;
  const deckRx = 52;
  const deckRz = 46;
  const deckCx = cx + 12; // cantilevers boldly east toward rope-bridge bollard!
  const deckCz = cz + 6;
  for (let z = deckCz - deckRz; z <= deckCz + deckRz; z += 1) {
    for (let x = deckCx - deckRx; x <= deckCx + deckRx; x += 1) {
      const nx = (x - deckCx) / deckRx;
      const nz = (z - deckCz) / deckRz;
      if (nx * nx + nz * nz > 1.0) continue;
      // Leave notch clear for the massive trunk passing cleanly through
      if (Math.hypot(x - (cx - 3), z - (cz - 1)) < 13) continue;
      // Leave stair arrival landing clear on front-west corner
      g.box(x, deckY, z, x, deckY + 1, z, 0x563b25, 'timber');
      g.set(x, deckY + 2, z, deckPlank(x, deckY + 2, z), 'timber');
    }
  }
  // Sturdy timber knee-brace struts radiating underneath the cantilevered deck straight into the trunk
  for (let i = 0; i < 10; i += 1) {
    const ang = (i / 10) * Math.PI * 2;
    const tx = Math.round(cx - 3 + Math.cos(ang) * 14);
    const tz = Math.round(cz - 1 + Math.sin(ang) * 14);
    const ox = Math.round(deckCx + Math.cos(ang) * (deckRx - 6));
    const oz = Math.round(deckCz + Math.sin(ang) * (deckRz - 6));
    if (Math.hypot(ox - cx, oz - cz) > 22) {
      strand(g, [[tx, deckY - 26, tz], [ox, deckY, oz]], darkTimber, 1.5, 'timber');
    }
  }

  // Woven living-vine railing encircling the mid-level lookout deck (open at stair entry & bridge prow)
  const railPosts = [];
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const px = Math.round(deckCx + Math.cos(ang) * (deckRx - 2));
    const pz = Math.round(deckCz + Math.sin(ang) * (deckRz - 2));
    // Leave openings for spiral stair arrival (ang ~ 2.3..2.7) and east rope-bridge prow (ang ~ -0.18..0.18)
    const isStairGap = ang > 2.05 && ang < 2.55;
    const isBridgeGap = ang < 0.22 || ang > Math.PI * 2 - 0.22;
    if (isStairGap || isBridgeGap) {
      railPosts.push(null);
      continue;
    }
    g.box(px - 1, deckY + 3, pz - 1, px + 1, deckY + 21, pz + 1, darkTimber, 'timber');
    g.box(px - 1, deckY + 22, pz - 1, px + 1, deckY + 23, pz + 1, 0x8b6238, 'timber');
    railPosts.push([px, pz]);
  }
  for (let i = 0; i < railPosts.length; i += 1) {
    const a = railPosts[i];
    const b = railPosts[(i + 1) % railPosts.length];
    if (!a || !b) continue;
    strand(g, [[a[0], deckY + 20, a[1]], [b[0], deckY + 20, b[1]]], darkTimber, 0.9, 'timber');
    // Double woven living vine cross-strands curving organically between posts
    const mx = Math.round((a[0] + b[0]) * 0.5);
    const mz = Math.round((a[1] + b[1]) * 0.5);
    strand(g, [[a[0], deckY + 14, a[1]], [mx, deckY + 9, mz], [b[0], deckY + 15, b[1]]], mossCol, 1.0, 'foliage');
    strand(g, [[a[0], deckY + 7, a[1]], [mx, deckY + 14, mz], [b[0], deckY + 8, b[1]]], (x, y) => (y > deckY + 10 ? 0x628c3a : 0x3f6528), 0.9, 'foliage');
  }

  // Twin rope-bridge anchor bollards & coiled hemp hawser at the east (+X) deck prow
  for (const bz of [deckCz - 12, deckCz + 12]) {
    const bx = deckCx + deckRx - 3;
    g.box(bx - 3, deckY + 3, bz - 3, bx + 3, deckY + 24, bz + 3, darkTimber, 'timber');
    g.box(bx - 4, deckY + 18, bz - 4, bx + 4, deckY + 21, bz + 4, ropeColor, 'fabric');
    g.box(bx - 4, deckY + 13, bz - 4, bx + 4, deckY + 16, bz + 4, ropeColor, 'fabric');
    g.box(bx - 3, deckY + 25, bz - 3, bx + 3, deckY + 26, bz + 3, ironMetal, 'iron');
    // Eye-bolt & sagging coiled catenary bridge rope stub pointing east (+X)
    g.box(bx + 3, deckY + 17, bz - 1, bx + 5, deckY + 19, bz + 1, forgedIron, 'forged_metal');
    strand(g, [[bx + 4, deckY + 18, bz], [bx + 8, deckY + 15, bz], [bx + 11, deckY + 12, bz]], ropeColor, 0.75, 'fabric');
  }
  // Wooden supply crate & compact forged-iron deck lantern on lookout deck
  g.box(deckCx + 16, deckY + 3, deckCz + 18, deckCx + 27, deckY + 13, deckCz + 28, cabinWallXY, 'timber');
  g.box(deckCx + 15, deckY + 13, deckCz + 17, deckCx + 28, deckY + 14, deckCz + 29, darkTimber, 'timber');
  // Deck hanging post lantern with compact angled bracket
  g.box(deckCx + 22, deckY + 3, deckCz - 24, deckCx + 24, deckY + 26, deckCz - 22, darkTimber, 'timber');
  g.box(deckCx + 22, deckY + 25, deckCz - 24, deckCx + 30, deckY + 26, deckCz - 22, forgedIron, 'forged_metal');
  g.box(deckCx + 28, deckY + 19, deckCz - 25, deckCx + 31, deckY + 25, deckCz - 21, forgedIron, 'forged_metal');
  g.box(deckCx + 28, deckY + 20, deckCz - 24, deckCx + 31, deckY + 24, deckCz - 22, 0xffca60, 'emissive_rune');

  // 5. Wrap-around timber spiral stairs climbing 270 deg from mossy landing up to mid-level deck!
  const stairSteps = 22;
  let prevRail = null;
  for (let i = 0; i < stairSteps; i += 1) {
    const t = i / (stairSteps - 1);
    const y = 5 + Math.round(t * (deckY - 4));
    const ang = 1.48 - t * 4.55; // wraps gracefully around +Z -> -X -> -Z -> stair gap on deck
    const rIn = 17;
    const rOut = 32;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);

    // Individual solid oak tread anchored tightly into trunk
    for (let rr = rIn - 3; rr <= rOut; rr += 0.9) {
      const tx = Math.round(cx + dx * rr);
      const tz = Math.round(cz + dz * rr);
      g.box(tx - 1, y - 1, tz - 1, tx + 1, y, tz + 1, 0x7a5433, 'timber');
    }
    // Outer vertical baluster post & diagonal brace to trunk
    const ox = Math.round(cx + dx * rOut);
    const oz = Math.round(cz + dz * rOut);
    if (i % 2 === 0) {
      g.box(ox, y, oz, ox, y + 14, oz, darkTimber, 'timber');
      strand(g, [[cx + dx * 12, Math.max(2, y - 12), cz + dz * 12], [ox, y - 1, oz]], darkTimber, 0.85, 'timber');
      const curRail = [ox, y + 14, oz];
      if (prevRail) strand(g, [prevRail, curRail], darkTimber, 0.85, 'timber');
      prevRail = curRail;
    }
  }

  // Short angled climb stair connecting mid-level deck up to upper treehouse cabin door (y = 68..106)
  for (let s = 0; s < 14; s += 1) {
    const t = s / 13;
    const sy = deckY + 2 + Math.round(t * 36);
    const sx = Math.round(cx + 22 - t * 18);
    const sz = Math.round(cz + 24 - t * 2);
    g.box(sx - 5, sy - 1, sz - 4, sx + 5, sy, sz + 4, deckPlank, 'timber');
    if (s % 2 === 0) {
      g.box(sx, sy, sz + 4, sx, sy + 12, sz + 4, darkTimber, 'timber');
    }
  }
  strand(g, [[cx + 22, deckY + 14, cz + 28], [cx + 4, 114, cz + 26]], darkTimber, 0.85, 'timber');

  // 6. Shingled leaf-camouflaged upper timber treehouse cabin (y = 102..152)
  const cabX0 = cx - 34;
  const cabX1 = cx + 22;
  const cabZ0 = cz - 26;
  const cabZ1 = cz + 22;
  const cabY0 = 102;
  const cabEaveY = 136;

  // Solid cabin deck floor + supporting bough braces
  g.box(cabX0 - 4, cabY0 - 2, cabZ0 - 4, cabX1 + 4, cabY0 + 1, cabZ1 + 6, deckPlank, 'timber');
  for (const [bx, bz] of [[cabX0 + 4, cabZ0 + 6], [cabX1 - 4, cabZ0 + 6], [cabX0 + 4, cabZ1 - 4], [cabX1 - 4, cabZ1 - 4]]) {
    strand(g, [[cx, cabY0 - 22, cz], [bx, cabY0 - 2, bz]], darkTimber, 1.8, 'timber');
  }

  // Timber frame posts & cabin walls
  for (let y = cabY0 + 2; y <= cabEaveY; y += 1) {
    for (let x = cabX0; x <= cabX1; x += 1) {
      g.set(x, y, cabZ0, cabinWallXY(x, y, cabZ0), 'timber');
      g.set(x, y, cabZ0 + 1, cabinWallXY(x, y, cabZ0 + 1), 'timber');
      g.set(x, y, cabZ1, cabinWallXY(x, y, cabZ1), 'timber');
      g.set(x, y, cabZ1 - 1, cabinWallXY(x, y, cabZ1 - 1), 'timber');
    }
    for (let z = cabZ0; z <= cabZ1; z += 1) {
      g.set(cabX0, y, z, cabinWallZY(cabX0, y, z), 'timber');
      g.set(cabX0 + 1, y, z, cabinWallZY(cabX0 + 1, y, z), 'timber');
      g.set(cabX1, y, z, cabinWallZY(cabX1, y, z), 'timber');
      g.set(cabX1 - 1, y, z, cabinWallZY(cabX1 - 1, y, z), 'timber');
    }
  }
  for (const px of [cabX0, cx - 6, cabX1]) {
    for (const pz of [cabZ0, cabZ1]) {
      g.box(px - 2, cabY0 + 1, pz - 2, px + 2, cabEaveY, pz + 2, darkTimber, 'timber');
    }
  }

  // Cabin glowing amber recessed windows (+Z, -Z, -X) with 6-connected sill backing
  const addWinZ = (wx, wy, wz, sign) => {
    const backZ = wz - sign * 2;
    g.box(wx - 7, wy - 2, backZ, wx + 7, wy + 14, wz + sign * 2, darkTimber, 'timber');
    g.clearBox(wx - 5, wy, wz - sign * 1, wx + 5, wy + 12, wz + sign * 2);
    g.box(wx - 5, wy, backZ, wx + 5, wy + 12, backZ, 0xffc65a, 'emissive_rune');
    g.box(wx - 5, wy, backZ - sign, wx + 5, wy + 12, backZ - sign, 0x452f1d, 'timber');
    g.box(wx, wy, wz, wx, wy + 12, wz + sign, darkTimber, 'timber');
    g.box(wx - 5, wy + 6, wz, wx + 5, wy + 6, wz + sign, darkTimber, 'timber');
    g.box(wx - 6, wy - 1, backZ, wx + 6, wy, wz + sign * 2, darkTimber, 'timber');
    g.box(wx - 6, wy + 13, backZ, wx + 6, wy + 14, wz + sign * 2, darkTimber, 'timber');
  };
  addWinZ(cabX0 + 14, cabY0 + 12, cabZ1, 1);
  addWinZ(cabX0 + 18, cabY0 + 12, cabZ0, -1);
  addWinZ(cabX1 - 14, cabY0 + 12, cabZ0, -1);
  // West side bay window (6-connected backing!)
  g.box(cabX0 - 2, cabY0 + 10, cz - 9, cabX0 + 3, cabY0 + 26, cz + 9, darkTimber, 'timber');
  g.clearBox(cabX0 - 2, cabY0 + 12, cz - 7, cabX0 + 1, cabY0 + 24, cz + 7);
  g.box(cabX0 + 2, cabY0 + 12, cz - 7, cabX0 + 2, cabY0 + 24, cz + 7, 0xffc65a, 'emissive_rune');
  g.box(cabX0 + 3, cabY0 + 12, cz - 7, cabX0 + 3, cabY0 + 24, cz + 7, 0x452f1d, 'timber');
  g.box(cabX0, cabY0 + 12, cz, cabX0, cabY0 + 24, cz, darkTimber, 'timber');
  g.box(cabX0, cabY0 + 18, cz - 7, cabX0, cabY0 + 18, cz + 7, darkTimber, 'timber');
  g.box(cabX0 - 2, cabY0 + 11, cz - 8, cabX0 + 2, cabY0 + 12, cz + 8, darkTimber, 'timber');

  // Cabin upper front doorway + hanging warm lantern right on the cabin porch eaves!
  g.box(cabX1 - 16, cabY0 + 2, cabZ1 - 1, cabX1 - 4, cabY0 + 24, cabZ1 + 1, darkTimber, 'timber');
  g.box(cabX1 - 13, cabY0 + 2, cabZ1 - 2, cabX1 - 7, cabY0 + 21, cabZ1 - 2, cabinWallXY, 'timber');
  g.box(cabX1 - 13, cabY0 + 15, cabZ1 - 1, cabX1 - 7, cabY0 + 19, cabZ1 - 1, 0xffc960, 'emissive_rune');

  // Steep pitched moss-shingled woodland roof with overhanging eaves
  const roofRise = 30;
  for (let step = 0; step <= roofRise; step += 1) {
    const t = step / roofRise;
    const inset = Math.round(t * 28);
    const y = cabEaveY + step;
    const zL = cabZ0 - 6 + inset;
    const zR = cabZ1 + 8 - inset;
    if (zL > zR) break;

    // Gable ends fill
    if (zL + 2 <= zR - 2 && inset >= 6) {
      g.box(cabX0, y, Math.max(cabZ0, zL + 1), cabX0 + 1, y, Math.min(cabZ1, zR - 1), cabinWallZY, 'timber');
      g.box(cabX1 - 1, y, Math.max(cabZ0, zL + 1), cabX1, y, Math.min(cabZ1, zR - 1), cabinWallZY, 'timber');
    }
    for (let x = cabX0 - 6; x <= cabX1 + 6; x += 1) {
      const isBarge = x <= cabX0 - 4 || x >= cabX1 + 4;
      const mat = isBarge ? 'timber' : 'tile';
      const col = isBarge ? darkTimber(x, y, zL) : shingleRoof(x, y, zL);
      g.box(x, y, zL, x, y, Math.min(zR, zL + 2), col, mat);
      g.box(x, y, Math.max(zL, zR - 2), x, y, zR, isBarge ? darkTimber(x, y, zR) : shingleRoof(x, y, zR), mat);

      // Living leaf-camouflage moss blankets organically creeping over the roof shingles
      if (!isBarge && Math.sin(x * 0.16 + step * 0.22) + Math.cos(x * 0.09 - step * 0.18) > 0.1) {
        g.set(x, y + 1, zL, mossCol(x, y + 1, zL), 'foliage');
        g.set(x, y + 1, zR, mossCol(x, y + 1, zR), 'foliage');
      }
    }
    if (zR - zL <= 3) {
      g.box(cabX0 - 7, y, zL, cabX1 + 7, y + 2, zR, darkTimber, 'timber');
      break;
    }
  }

  // Hanging warm iron lantern suspended on chain from front-right cabin eave
  g.box(cabX1 + 2, cabEaveY - 1, cabZ1 + 5, cabX1 + 4, cabEaveY + 1, cabZ1 + 7, forgedIron, 'forged_metal');
  for (let cy = cabEaveY - 16; cy <= cabEaveY - 1; cy += 1) {
    g.set(cabX1 + 3, cy, cabZ1 + 6, forgedIron, 'forged_metal');
  }
  g.box(cabX1, cabEaveY - 19, cabZ1 + 3, cabX1 + 6, cabEaveY - 16, cabZ1 + 9, forgedIron, 'forged_metal');
  g.box(cabX1 + 1, cabEaveY - 27, cabZ1 + 4, cabX1 + 5, cabEaveY - 20, cabZ1 + 8, 0xffcc62, 'emissive_rune');
  g.box(cabX1, cabEaveY - 29, cabZ1 + 3, cabX1 + 6, cabEaveY - 27, cabZ1 + 9, forgedIron, 'forged_metal');

  // 7. Airy multi-tier golden-emerald oak canopy crowns broadening Z (~6.4m) and reaching y ~ 196 (8.82m!)
  const canopySpecs = [
    { x: cx + 2, y: 175, z: cz - 6, rx: 38, ry: 21, rz: 36, seed: 101 },
    { x: cx + 44, y: 158, z: cz + 26, rx: 28, ry: 18, rz: 28, seed: 202 },
    { x: cx - 42, y: 162, z: cz - 24, rx: 28, ry: 19, rz: 28, seed: 303 },
    { x: cx - 22, y: 170, z: cz + 46, rx: 26, ry: 17, rz: 26, seed: 404 },
    { x: cx + 26, y: 176, z: cz - 42, rx: 27, ry: 17, rz: 26, seed: 505 },
  ];
  for (const cn of canopySpecs) {
    addQuantCanopy(cn.x, cn.y, cn.z, cn.rx, cn.ry, cn.rz, cn.seed);
  }
  // Connect rear/front canopy clusters straight down into structural boughs (6-connected support)
  strand(g, [[cx - 2, 134, cz - 2], [cx + 26, 170, cz - 40]], barkCol, 2.2, 'timber');
  strand(g, [[cx - 2, 130, cz + 6], [cx - 22, 166, cz + 44]], barkCol, 2.2, 'timber');

  // Hanging leafy vine tendrils draping down gracefully from the mid-level deck edge
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const vx = Math.round(deckCx + Math.cos(ang) * (deckRx - 1));
    const vz = Math.round(deckCz + Math.sin(ang) * (deckRz - 1));
    const vLen = 10 + Math.floor(hash3(vx, deckY, vz, 91) * 18);
    for (let dy = 0; dy < vLen; dy += 1) {
      g.set(vx, deckY - dy, vz, dy % 2 === 0 ? 0x49732e : 0x628b3b, 'foliage');
      if (dy % 4 === 2) {
        g.set(vx + 1, deckY - dy, vz, 0x3b6126, 'foliage');
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return resampleToCanonicalGrid(g, VS);
}

/**
 * Forward-maps voxels onto the canonical 0.0625m architectural grid while keeping
 * exact world-meter bounds, 6-connected thin vines/ropes/rails, and high-priority accents.
 */
function resampleToCanonicalGrid(src, targetVs) {
  const ratio = src.voxelSizeMeters / targetVs;
  const outX = Math.max(1, Math.ceil(src.dimX * ratio));
  const outY = Math.max(1, Math.ceil(src.dimY * ratio));
  const outZ = Math.max(1, Math.ceil(src.dimZ * ratio));
  const dst = new VoxelCraftGrid(outX, outY, outZ, {
    voxelSizeMeters: targetVs,
    materialKeys: src.materialKeys,
  });
  const prioByKey = {
    emissive_rune: 9,
    forged_metal: 8,
    iron: 7,
    fabric: 6,
    tile: 5,
    timber: 4,
    stone: 3,
    foliage: 2,
    soil: 1,
  };
  const matPrio = [0];
  for (let i = 0; i < src.materialKeys.length; i += 1) {
    matPrio.push(prioByKey[src.materialKeys[i]] ?? 1);
  }
  const dstLen = outX * outY * outZ;
  const bestPrio = new Uint8Array(dstLen);
  const srcStrideY = src.dimX * src.dimZ;
  const dstStrideY = outX * outZ;
  const cells = src.cells;
  const dCells = dst.cells;
  for (let y = 0; y < src.dimY; y += 1) {
    const ty = Math.min(outY - 1, Math.floor(y * ratio));
    const syBase = y * srcStrideY;
    const dyBase = ty * dstStrideY;
    for (let z = 0; z < src.dimZ; z += 1) {
      const tz = Math.min(outZ - 1, Math.floor(z * ratio));
      const szBase = syBase + z * src.dimX;
      const dzBase = dyBase + tz * outX;
      for (let x = 0; x < src.dimX; x += 1) {
        const v = cells[szBase + x];
        if (!v) continue;
        const tx = Math.min(outX - 1, Math.floor(x * ratio));
        const di = dzBase + tx;
        const mId = (v >>> 24) & 0xff;
        const p = matPrio[mId] || 1;
        // Prefer exterior accents and higher-priority materials; avoid interior overwrites
        if (dCells[di] === 0 || p > bestPrio[di]) {
          dCells[di] = v;
          bestPrio[di] = p;
        }
      }
    }
  }
  dst.pruneFloatingVoxels({ policy: 'ground' });
  return dst;
}

export const entry = {
  id: entryId,
  name: 'Canopy Treehouse Lookout Platform',
  category: 'building',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    style: 'woodland_canopy_treehouse',
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
