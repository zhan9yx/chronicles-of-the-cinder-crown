/**
 * @file src/content/packs/settlement_layouts/regional_bridges_and_ruins/brg_desert_canyon_rope_suspension_span.js
 * Desert Canyon Rope Suspension Footbridge (`red_mesa` / `amber_canyon_badlands`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.80m x 2.80m x 3.60m tall):
 * - Twin stratified red-sandstone mesa stone pylons with stepped approach ramps,
 *   weathered acacia lintel cross-beams, and coiled hemp rope lashings
 * - Back-stay hawser anchors locked into forged-iron deadman rings embedded in outer rock toes
 * - 6-connected catenary braided-hawser suspension cables, mid-height guide ropes,
 *   lower deck-bearer cables, and knotted vertical suspender drops
 * - Slightly staggered weathered acacia deck planks with protruding endgrain tips
 * - Fluttering saffron wind-pennants streaming in the canyon crosswind from pylon horns
 *   and beneath midspan suspension cables
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'brg_desert_canyon_rope_suspension_span';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'sand',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'iron',
  'brass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 89) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Main upper suspension catenary curve (sags smoothly from y=58 at pylons down to y=33 at midspan).
 */
function mainCableY(dx) {
  const halfSpan = 58;
  const u = clamp(Math.abs(dx) / halfSpan, 0, 1);
  // True-feel catenary approximation blending cosh shape with slight tautness
  return Math.round(33 + u * u * 25);
}

/**
 * Lower walkway bearer cable & deck catenary curve (y=24 at pylons down to y=16 at midspan).
 */
function deckCableY(dx) {
  const halfSpan = 58;
  const u = clamp(Math.abs(dx) / halfSpan, 0, 1);
  return Math.round(16 + u * u * 8);
}

/**
 * Draw a braided 6-connected catenary hawser between two X endpoints.
 */
function drawRopeCurve(g, x0, x1, zFixed, yFn, radius, ropeFn, matKey = 'thatch') {
  const steps = Math.max(12, Math.round(Math.abs(x1 - x0) / 2.5));
  let px = x0;
  let py = yFn(x0);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = x0 + (x1 - x0) * t;
    const ny = yFn(nx);
    drawLine6(g, px, py, zFixed, nx, ny, zFixed, ropeFn, matKey, radius);
    px = nx;
    py = ny;
  }
}

/**
 * Draw a fluttering woven saffron pennant streaming along +Z / slight +X crosswind.
 * Every voxel is 6-connected to its attachment point (zero floating tips).
 */
function drawWindPennant(g, ax, ay, az, length, height, dirX, dirZ, saffronFn, trimHex) {
  for (let s = 0; s <= length; s += 1) {
    const t = s / Math.max(1, length);
    const waveX = Math.round(Math.sin(t * Math.PI * 2.1) * 1.1 * t) * (dirZ !== 0 ? 1 : 0);
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.2) * 1.4 * t) * (dirX !== 0 ? 1 : 0);
    const waveY = Math.round(Math.sin(t * Math.PI * 1.6) * 1.2 * t - t * 2.2);
    // Swallowtail taper down to twin short pennant tails near the tip
    const halfH = Math.max(1, Math.round(height * 0.5 * (1 - t * 0.72)));
    const px = ax + dirX * s + waveX;
    const pz = az + dirZ * s + waveZ;
    const pyMid = ay + waveY;

    for (let dy = -halfH; dy <= halfH; dy += 1) {
      // Subtle notched swallowtail cutout at the very end
      if (t > 0.84 && Math.abs(dy) === 0 && height >= 4) continue;
      const isBorder = Math.abs(dy) === halfH || s === 0;
      const col = isBorder && s > 0 ? trimHex : saffronFn(px, pyMid + dy, pz);
      g.set(px, pyMid + dy, pz, col, 'fabric');
      // 2-vox thickness near root so LOD1 preserves vivid golden banners
      if (t < 0.65) {
        g.set(px + (dirZ !== 0 ? 1 : 0), pyMid + dy, pz + (dirX !== 0 ? 1 : 0), col, 'fabric');
      }
    }
    // Bridge vertical/lateral steps for strict 6-connectivity
    if (s > 0) {
      const prevT = (s - 1) / Math.max(1, length);
      const prevWX = Math.round(Math.sin(prevT * Math.PI * 2.1) * 1.1 * prevT) * (dirZ !== 0 ? 1 : 0);
      const prevWZ = Math.round(Math.sin(prevT * Math.PI * 2.2) * 1.4 * prevT) * (dirX !== 0 ? 1 : 0);
      const prevWY = Math.round(Math.sin(prevT * Math.PI * 1.6) * 1.2 * prevT - prevT * 2.2);
      drawLine6(
        g,
        ax + dirX * (s - 1) + prevWX,
        ay + prevWY,
        az + dirZ * (s - 1) + prevWZ,
        px,
        pyMid,
        pz,
        saffronFn,
        'fabric',
        0
      );
    }
  }
}

function buildGrid() {
  const dimX = 184;
  const dimY = 80;
  const dimZ = 64;
  const cx = 92;
  const cz = 32;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stratified badlands red-sandstone sedimentary layers (horizontal geologic bands, zero noise)
  const strataPalette = [
    0x6e3422, // deep canyon ironstone
    0x8f4429, // burnt terracotta
    0xa95632, // warm rust
    0xbf6f3e, // desert sienna
    0xcf894e, // sunlit ochre
    0xdca468, // pale sandstone cap
  ];
  const mesaStrata = (x, y, z) => {
    const dip = Math.sin(Math.floor(x / 8) * 0.45 + Math.floor(z / 8) * 0.35) * 1.3;
    const idx = Math.floor((y + dip) / 4.0);
    return strataPalette[((idx % strataPalette.length) + strataPalette.length) % strataPalette.length];
  };
  const canyonSand = (x, y, z) => {
    const ripple = Math.sin(Math.floor(x / 3) * 0.55 + Math.floor(z / 3) * 0.3);
    if (ripple > 0.45) return 0xd8aa70;
    if (ripple > -0.15) return 0xc89258;
    return 0xb27a46;
  };
  const carvedSandstoneXY = paint('ashlar', 0xb67247, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const carvedSandstoneZY = paint('ashlar', 0xa8643c, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const acaciaPlank = paint('timber', 0x7c6047, { plane: 'xz', grainAxis: 'z', plankW: 2, plankLen: 22, variance: 0.11 });
  const acaciaBeam = paint('timber', 0x624833, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.10 });
  const acaciaEnd = paint('endgrain', 0x8f7153, { variance: 0.08 });
  // Braided hemp hawser alternating two warm tan tones along length
  const braidedRope = (x, y, z) => {
    const twist = Math.floor((x + y + z) / 2) & 1;
    return twist === 0 ? 0xc29e65 : 0x8f6f42;
  };
  // Saffron pennant palette (strictly <= 0xf0 per RGB channel!)
  const saffronBanner = (x, y, z) => {
    const weave = ((x + y) & 1) === 0 ? 0xe69c28 : 0xd6841c;
    return z % 6 === 0 ? shadeColorHex(weave, 0.93) : weave;
  };
  const bannerTrim = 0xa83c24;
  const darkIron = paint('metal', 0x38363a, { variance: 0.08 });
  const weatheredBrass = paint('metal', 0xc89b44, { variance: 0.07 });
  const beaconGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffcf6a : 0xff9a2e;

  // ---------------------------------------------------------------------------
  // 1. Twin Stratified Red-Sandstone Mesa Pylons & Anchors (exact 8.80m x 2.80m!)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 58 : cx + 58;
    const xOuter = side < 0 ? cx - 88 : cx + 87;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    // Wide eroded mesa foundation ledge & stepped stone approach ramp
    for (let x = x0; x <= x1; x += 1) {
      const distOut = Math.abs(x - xInner);
      const isOuterToe = distOut > 16;
      const topDeck = isOuterToe
        ? Math.round(2 + clamp((30 - distOut) / 14, 0, 1) * 21)
        : 23;

      for (let z = cz - 28; z <= cz + 27; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        const maxWidth = isOuterToe
          ? 20 + Math.round(clamp((30 - distOut) / 14, 0, 1) * 7.5)
          : 27.5;
        if (dz > maxWidth) continue;

        for (let y = 0; y <= topDeck; y += 1) {
          // Slight natural undercut/erosion near inner gorge lip
          if (distOut <= 3 && y < 6 && dz < 14) continue;
          // Crisp carved approach staircase treads on outer center strip
          if (y === 0 && dz > 22) {
            g.set(x, y, z, canyonSand(x, y, z), 'sand');
          } else if (y === topDeck && dz <= 14) {
            g.set(x, y, z, distOut <= 8 ? acaciaPlank(x, y, z) : canyonSand(x, y, z), distOut <= 8 ? 'timber' : 'sand');
          } else if (dz >= 21 && y > 12 && distOut > 8) {
            // Leave outer slopes stepped like natural sandstone shelves
            if (y > 16 + Math.round(clamp(16 - distOut, 0, 6) * 0.8)) continue;
            g.set(x, y, z, mesaStrata(x, y, z), 'stone');
          } else {
            g.set(x, y, z, mesaStrata(x, y, z), 'stone');
          }
        }
      }
    }

    // Ensure exact 2.80m outer Z edges & 8.80m outer X edges grounded at y = 0
    const midPylonX = side < 0 ? cx - 64 : cx + 64;
    for (let x = midPylonX - 5; x <= midPylonX + 5; x += 1) {
      g.set(x, 0, cz - 28, mesaStrata(x, 0, cz - 28), 'stone');
      g.set(x, 0, cz + 27, mesaStrata(x, 0, cz + 27), 'stone');
      g.set(x, 1, cz - 28, mesaStrata(x, 1, cz - 28), 'stone');
      g.set(x, 1, cz + 27, mesaStrata(x, 1, cz + 27), 'stone');
    }
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      const ex = side < 0 ? cx - 88 : cx + 87;
      g.set(ex, 0, z, canyonSand(ex, 0, z), 'sand');
      g.set(ex, 1, z, mesaStrata(ex, 1, z), 'stone');
    }

    // Twin towering carved sandstone portal pillars at x = xInner + side * 3
    const pillarX = xInner + side * 3;
    for (const sz of [-1, 1]) {
      const pz = cz + sz * 19;
      for (let y = 18; y <= 63; y += 1) {
        const taper = y > 48 ? 3 : y > 34 ? 4 : 5;
        for (let dx = -taper; dx <= taper; dx += 1) {
          for (let dz = -taper; dz <= taper; dz += 1) {
            if (Math.abs(dx) === taper && Math.abs(dz) === taper && y > 32) continue;
            const useAshlar = y >= 55 || (y >= 24 && y <= 29);
            const col = useAshlar
              ? (Math.abs(dz) >= taper - 1 ? carvedSandstoneXY(pillarX + dx, y, pz + dz) : carvedSandstoneZY(pillarX + dx, y, pz + dz))
              : mesaStrata(pillarX + dx, y, pz + dz);
            g.set(pillarX + dx, y, pz + dz, col, useAshlar ? 'ashlar' : 'stone');
          }
        }
      }
      // Carved sandstone anchor saddle cap & iron rope guide groove
      g.box(pillarX - 4, 57, pz - 4, pillarX + 4, 59, pz + 4, carvedSandstoneXY, 'ashlar');
      g.box(pillarX - 2, 59, pz - 2, pillarX + 2, 61, pz + 2, darkIron, 'iron');
      g.box(pillarX - 1, 61, pz - 1, pillarX + 1, 64, pz + 1, acaciaBeam, 'timber');
      // Brass rope-collar straps locking main suspension cable
      g.box(pillarX - 3, 57, pz - 3, pillarX + 3, 57, pz + 3, weatheredBrass, 'brass');

      // Coiled hemp rope lashing wrapped tightly around timber mast cap
      for (let ry = 60; ry <= 63; ry += 1) {
        for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
          g.set(pillarX + ox, ry, pz + oz, braidedRope(pillarX + ox, ry, pz + oz), 'thatch');
        }
      }

      // Tall weathered acacia wind-pennant mast rising to exact y = 71 (72 vox = 3.60m!)
      drawLine6(g, pillarX, 62, pz, pillarX, 71, pz, acaciaBeam, 'timber', 0.65);
      g.set(pillarX, 71, pz, 0xdca951, 'brass');

      // Fluttering saffron wind-pennant streaming in the canyon crosswind (+Z!)
      if (sz > 0) {
        drawWindPennant(g, pillarX, 68, pz + 1, 8, 5, 0, 1, saffronBanner, bannerTrim);
      } else {
        drawWindPennant(g, pillarX, 68, pz + 1, 14, 5, 0, 1, saffronBanner, bannerTrim);
      }

      // Rear forged-iron deadman anchor boulder + brass collar ring locking back-stay hawser
      const deadX = side < 0 ? cx - 80 : cx + 79;
      g.ellipsoid(deadX, 9, pz, 4.5, 5.5, 4.2, mesaStrata, 'stone');
      g.box(deadX - 2, 10, pz - 2, deadX + 2, 14, pz + 2, darkIron, 'iron');
      g.box(deadX - 2, 14, pz - 2, deadX + 2, 15, pz + 2, weatheredBrass, 'brass');

      // Tensioned back-stay braided hawser connecting pylon saddle straight down to deadman ring!
      drawLine6(g, pillarX, 58, pz, deadX, 13, pz, braidedRope, 'thatch', 1.15);

      // Subtle glowing amber canyon beacon lantern hanging from inner pylon horn shoulder (+Z flank only)
      if (sz > 0) {
        const bx = pillarX - side * 4;
        const by = 48;
        drawLine6(g, pillarX, 52, pz, bx, by + 2, pz - 2, darkIron, 'iron', 0.55);
        g.box(bx - 1, by + 1, pz - 3, bx + 1, by + 2, pz - 1, darkIron, 'iron');
        g.box(bx - 1, by - 2, pz - 3, bx + 1, by, pz - 1, beaconGlow, 'emissive_rune');
        g.box(bx - 1, by - 3, pz - 3, bx + 1, by - 3, pz - 1, weatheredBrass, 'brass');
      }
    }

    // Overhead weathered acacia portal cross-lintel tying twin mesa pillars together
    g.box(pillarX - 2, 62, cz - 20, pillarX + 2, 64, cz + 20, acaciaBeam, 'timber');
    // Exposed timber endgrain horns & hemp lashings
    g.box(pillarX - 1, 62, cz - 22, pillarX + 1, 64, cz - 21, acaciaEnd, 'endgrain');
    g.box(pillarX - 1, 62, cz + 21, pillarX + 1, 64, cz + 22, acaciaEnd, 'endgrain');
    for (const lz of [cz - 16, cz + 16]) {
      g.box(pillarX - 2, 61, lz - 1, pillarX + 2, 65, lz + 1, braidedRope, 'thatch');
    }
    // Small decorative central saffron crosswind ribbon draped beneath lintel
    drawWindPennant(g, pillarX, 60, cz, 5, 3, 0, 1, (x, y, z) => (
      lerpColorHex(0xc96f1d, 0xa83c24, (y % 3) * 0.3)
    ), 0xe2b14a);
    drawLine6(g, pillarX, 62, cz, pillarX, 60, cz, braidedRope, 'thatch', 0.5);
  }

  // ---------------------------------------------------------------------------
  // 2. 6-Connected Catenary Braided-Hawser Suspension & Deck-Bearer Cables
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const mainZ = cz + sz * 19;
    const deckZ = cz + sz * 15;

    // Thick primary upper suspension hawser (r=1.15 -> ~2.5 vox thick for crisp LOD1!)
    drawRopeCurve(g, cx - 60, cx + 60, mainZ, (x) => mainCableY(x - cx), 1.15, braidedRope, 'thatch');

    // Lower deck-bearer catenary cables supporting plank edges (r=1.05)
    drawRopeCurve(g, cx - 60, cx + 60, deckZ, (x) => deckCableY(x - cx) - 1, 1.05, braidedRope, 'thatch');

    // Mid-height braided safety guide rope slung halfway between main cable & deck
    drawRopeCurve(
      g,
      cx - 58,
      cx + 58,
      cz + sz * 17,
      (x) => Math.round((mainCableY(x - cx) + deckCableY(x - cx)) * 0.5),
      0.85,
      braidedRope,
      'thatch'
    );

    // Knotted vertical suspender drop ropes every 10 voxels connecting main hawser -> deck bearer
    for (let dx = -50; dx <= 50; dx += 10) {
      const rx = cx + dx;
      const topY = mainCableY(dx);
      const botY = deckCableY(dx) - 1;
      const midY = Math.round((topY + botY) * 0.5);
      // Slight inward slant along Z from mainZ (19) through mid guide (17) down to deckZ (15)
      drawLine6(g, rx, topY, mainZ, rx, midY, cz + sz * 17, braidedRope, 'thatch', 0.65);
      drawLine6(g, rx, midY, cz + sz * 17, rx, botY, deckZ, braidedRope, 'thatch', 0.65);
      // Chunky hemp knot collars at upper, mid, and deck tie junctions
      g.box(rx - 1, topY - 1, mainZ - 1, rx + 1, topY + 1, mainZ + 1, braidedRope, 'thatch');
      g.box(rx - 1, botY - 1, deckZ - 1, rx + 1, botY + 1, deckZ + 1, braidedRope, 'thatch');
      // Brass crimp sleeve on central suspenders for sunlit canyon gleam
      if (Math.abs(dx) === 20 || dx === 0) {
        g.set(rx, midY, cz + sz * 17 + sz, 0xd4a448, 'brass');
      }
    }

    // Saffron prayer/wind pennants tied directly underneath outer midspan cables
    if (sz > 0) {
      for (const pdx of [-25, 0, 25]) {
        const px = cx + pdx;
        const py = mainCableY(pdx) - 2;
        drawLine6(g, px, mainCableY(pdx), mainZ, px, py, mainZ, braidedRope, 'thatch', 0.45);
        // Fluttering downward/outward saffron cloth pennant (6-connected right to cable)
        for (let dy = 0; dy <= 7; dy += 1) {
          const flutter = dy >= 4 ? 2 : dy >= 2 ? 1 : 0;
          const col = dy >= 6 ? bannerTrim : dy === 0 ? 0xf0a62a : saffronBanner(px, py - dy, mainZ + flutter);
          g.set(px, py - dy, mainZ + flutter, col, 'fabric');
          g.set(px + 1, py - dy, mainZ + flutter, col, 'fabric');
          if (dy <= 4) {
            g.set(px + 2, py - dy, mainZ + flutter, col, 'fabric');
          }
          if (dy === 1 || dy === 3) {
            g.set(px, py - dy, mainZ + flutter + 1, col, 'fabric');
            g.set(px + 1, py - dy, mainZ + flutter + 1, col, 'fabric');
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Weathered Acacia Deck Planks (catenary sag, authentic rustic gaps!)
  // ---------------------------------------------------------------------------
  // Twin continuous longitudinal timber deck stringers directly atop bearer cables (guarantees LOD1 continuity)
  for (let dx = -58; dx <= 58; dx += 1) {
    const x = cx + dx;
    const dy = deckCableY(dx);
    for (const sz of [-1, 1]) {
      g.set(x, dy - 1, cz + sz * 11, acaciaBeam(x, dy - 1, cz + sz * 11), 'timber');
      g.set(x, dy - 1, cz + sz * 12, acaciaBeam(x, dy - 1, cz + sz * 12), 'timber');
      g.set(x, dy, cz + sz * 11, acaciaBeam(x, dy, cz + sz * 11), 'timber');
    }
  }

  // Crosswise weathered acacia deck boards with narrow 1-vox wind gaps every 4 vox
  for (let dx = -56; dx <= 56; dx += 4) {
    const x = cx + dx;
    const dy = deckCableY(dx);
    const lenJit = Math.round((hash2(dx, 1, 191) - 0.5) * 2);
    const zMin = cz - 16 - Math.max(0, lenJit);
    const zMax = cz + 16 + Math.max(0, -lenJit);
    const boardTone = 0.88 + hash2(dx, 2, 197) * 0.22;

    // Each plank is 3 voxels wide (x..x+2) and 2 voxels thick (dy-1..dy) with 1-vox wind gap at x+3
    for (let px = x; px <= x + 2; px += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const col = shadeColorHex(acaciaPlank(px, dy, z), boardTone);
        g.set(px, dy, z, col, 'timber');
        g.set(px, dy - 1, z, shadeColorHex(col, 0.82), 'timber');
      }
      // Cut weathered endgrain board tips extending just past the deck bearer ropes
      g.set(px, dy, zMin, acaciaEnd(px, dy, zMin), 'endgrain');
      g.set(px, dy, zMax, acaciaEnd(px, dy, zMax), 'endgrain');
    }
    // Hemp lash wraps binding alternate deck planks straight onto lower bearer ropes
    if ((dx + 60) % 8 === 0) {
      for (const sz of [-1, 1]) {
        g.set(x + 1, dy + 1, cz + sz * 15, braidedRope(x + 1, dy + 1, cz + sz * 15), 'thatch');
        g.set(x + 1, dy, cz + sz * 15, braidedRope(x + 1, dy, cz + sz * 15), 'thatch');
      }
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata following the sagging catenary acacia walkway.
 */
export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.4, -3.1, -2.0, -0.8, 0.8, 2.0, 3.1, 4.4];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midDxVox = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const isAbutment = Math.abs(midDxVox) >= 58;
    const topYVox = isAbutment ? 23 : deckCableY(midDxVox);
    const topY = +(topYVox * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -0.75,
      maxZ: 0.75,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: isAbutment ? 'sand' : 'timber',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '赤岩峡谷索桥',
  nameEn: 'Desert Canyon Rope Suspension Span',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
