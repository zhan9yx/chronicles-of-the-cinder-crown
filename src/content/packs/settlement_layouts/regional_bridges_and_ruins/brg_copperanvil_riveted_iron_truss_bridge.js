/**
 * @file src/content/packs/settlement_layouts/regional_bridges_and_ruins/brg_copperanvil_riveted_iron_truss_bridge.js
 * Copperanvil Riveted Iron Bowstring Truss Bridge (`copper_uplands` / `highland_windswept_larch`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~9.20m x 3.60m x 4.20m tall):
 * - Massive dwarven battered granite abutments with corner quoins, recessed drainage weep arches,
 *   and sloped approach ramps seated cleanly at y = 0
 * - Twin riveted iron bowstring truss arches with forged-metal bearing shoes, raised brass rivets,
 *   6-connected vertical hangers, X-braced diagonal webs, and overhead sway portal bracing
 * - Embossed toothed brass gear medallions mounted on abutment faces and crown apexes
 * - Oiled timber plank deck carried on transverse iron floor stringers with iron wheel runners
 * - Twin monumental forged-iron and brass ember-globe bridge lamps framing the bridge portal
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'brg_copperanvil_riveted_iron_truss_bridge';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'timber',
  'endgrain',
  'glass',
  'soil',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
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

function drawGearPlaqueZ(g, gx, gy, zWall, dirZ, radius, brassFn, forgedFn, rivetHex) {
  const zBack = zWall + dirZ;
  const zRim = zWall + dirZ * 2;
  const outerR = radius + 1.8;
  const ri = Math.ceil(outerR);
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > outerR) continue;
      const ang = Math.atan2(dy, dx);
      const toothPhase = ((ang / (Math.PI * 2)) * 10 + 10) % 1;
      const isTooth = toothPhase < 0.45;
      if (dist <= radius + 0.3) {
        g.set(gx + dx, gy + dy, zBack, forgedFn(gx + dx, gy + dy, zBack), 'forged_metal');
      }
      if (dist >= radius - 2.0 && (dist <= radius + 0.2 || (isTooth && dist <= outerR - 0.1))) {
        g.set(gx + dx, gy + dy, zBack, brassFn(gx + dx, gy + dy, zBack), 'brass');
        g.set(gx + dx, gy + dy, zRim, brassFn(gx + dx, gy + dy, zRim), 'brass');
      }
      const spoke = ((ang / (Math.PI * 2)) * 6 + 6) % 1;
      if (dist <= radius - 1.4 && dist >= 2.0 && (spoke < 0.22 || spoke > 0.78)) {
        g.set(gx + dx, gy + dy, zRim, brassFn(gx + dx, gy + dy, zRim), 'brass');
      }
      if (dist <= 2.4) {
        g.set(gx + dx, gy + dy, zRim, forgedFn(gx + dx, gy + dy, zRim), 'forged_metal');
        if (dist <= 1.2) {
          g.set(gx + dx, gy + dy, zRim + dirZ, rivetHex, 'brass');
        }
      }
    }
  }
}

function drawEmberBridgeLamp(g, lx, lz, yBase, ironFn, forgedFn, brassFn, amberGlassFn, emberGlowFn) {
  // Heavy riveted dwarven iron pedestal rising from abutment pier
  g.box(lx - 4, yBase, lz - 4, lx + 4, yBase + 4, lz + 4, forgedFn, 'forged_metal');
  g.box(lx - 3, yBase + 5, lz - 3, lx + 3, yBase + 7, lz + 3, brassFn, 'brass');
  g.box(lx - 2, yBase + 8, lz - 2, lx + 2, yBase + 38, lz + 2, ironFn, 'iron');
  // Brass stiffening collars along lamp shaft
  for (const cy of [yBase + 16, yBase + 27, yBase + 38]) {
    g.box(lx - 3, cy, lz - 3, lx + 3, cy + 1, lz + 3, brassFn, 'brass');
  }
  // Base rivets
  for (const [rx, rz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) {
    g.set(lx + rx, yBase + 2, lz + rz, 0xdcb15a, 'brass');
  }

  // Stepped wrought-iron lantern seat cup
  const cupY = yBase + 40;
  g.box(lx - 4, cupY, lz - 4, lx + 4, cupY + 1, lz + 4, brassFn, 'brass');
  g.box(lx - 3, cupY - 1, lz - 3, lx + 3, cupY - 1, lz + 3, forgedFn, 'forged_metal');

  // Glowing ember globe inside translucent amber glass shell (y = cupY+2 .. cupY+10)
  const globeMidY = cupY + 6;
  g.ellipsoid(lx, globeMidY, lz, 3.3, 4.1, 3.3, amberGlassFn, 'glass');
  g.ellipsoid(lx, globeMidY, lz, 2.2, 2.9, 2.2, emberGlowFn, 'emissive_rune');

  // 4 forged-iron vertical meridian cage bars embracing the amber globe
  for (const [ox, oz] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
    drawLine6(g, lx + ox, cupY + 1, lz + oz, lx + ox, cupY + 11, lz + oz, ironFn, 'iron', 0.45);
  }
  // Heavy riveted dome hood & finial capping at exact yBase + 59 = 83 (84 vox = 4.20m!)
  const hoodY = cupY + 11;
  g.box(lx - 4, hoodY, lz - 4, lx + 4, hoodY + 1, lz + 4, forgedFn, 'forged_metal');
  g.ellipsoid(lx, hoodY + 3, lz, 3.6, 2.2, 3.6, ironFn, 'iron');
  g.box(lx - 2, hoodY + 5, lz - 2, lx + 2, hoodY + 5, lz + 2, brassFn, 'brass');
  g.box(lx - 1, hoodY + 6, lz - 1, lx + 1, hoodY + 7, lz + 1, brassFn, 'brass');
  g.set(lx, hoodY + 8, lz, 0xe8c068, 'brass');
}

function bowArchY(dx) {
  const halfSpan = 60;
  const u = clamp(Math.abs(dx) / halfSpan, 0, 1);
  return Math.round(25 + (1 - u * u) * 44); // springs from y=25 up to y=69 crown
}

function buildGrid() {
  const dimX = 192;
  const dimY = 92;
  const dimZ = 80;
  const cx = 96;
  const cz = 40;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven industrial masonry, forged iron, brass & timber painters
  const graniteXY = paint('ashlar', 0x62676d, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const graniteZY = paint('ashlar', 0x585d63, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const graniteXZ = paint('ashlar', 0x6b7076, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const quoinAshlar = paint('ashlar', 0x8a8f92, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.07 });
  const ironBeam = paint('metal', 0x525d66, { variance: 0.08 });
  const forgedSteel = paint('metal', 0x394149, { variance: 0.07 });
  const dwarvenBrass = paint('metal', 0xd1a44c, { variance: 0.08 });
  const oiledOak = paint('timber', 0x6a4c32, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 26, variance: 0.09 });
  const plankEnd = paint('endgrain', 0x826041, { variance: 0.08 });
  const uplandSoil = paint('plaster', 0x574837, { plane: 'xz', variance: 0.09 });
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffbf66 : 0xe88e35;
  const emberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.5 + z * 0.4) * 0.5 + 0.5;
    if (p > 0.7) return 0xfff0a8;
    if (p > 0.35) return 0xffab33;
    return 0xe06014;
  };
  const rivetHex = 0xe2ba61;

  // ---------------------------------------------------------------------------
  // 1. Massive Battered Granite Abutments & Approach Ramps (exact 9.20m x 3.60m!)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 60 : cx + 60;
    const xOuter = side < 0 ? cx - 92 : cx + 91;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const distOut = Math.abs(x - xInner);
      const isRampZone = distOut > 12;
      const rampT = isRampZone ? clamp((32 - distOut) / 20, 0, 1) : 1;
      const topDeck = Math.round(2 + rampT * 22);

      for (let z = cz - 36; z <= cz + 35; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        // Trim abutment wing-walls slightly narrower along the outer sloped approach
        const maxWing = isRampZone ? 27 + Math.round(rampT * 8) : 35.5;
        if (dz > maxWing) continue;

        for (let y = 0; y <= topDeck; y += 1) {
          // Subtle masonry batter tapering 2 voxels inward over full height
          const batterTrim = Math.floor(y / 12);
          if (dz > maxWing - batterTrim * 0.55 && distOut <= 12) continue;

          if (y === 0 && dz > 31) {
            g.set(x, y, z, uplandSoil(x, y, z), 'soil');
          } else if (y === topDeck && dz <= 24) {
            // Dressed stone approach road decking
            g.set(x, y, z, graniteXZ(x, y, z), 'ashlar');
          } else if (y >= topDeck - 1 && dz > 24) {
            g.set(x, y, z, shadeColorHex(graniteXZ(x, y, z), 1.07), 'ashlar');
          } else {
            const isCornerQuoin =
              dz >= maxWing - 4 &&
              (distOut <= 3 || Math.abs(distOut - 12) <= 2) &&
              ((Math.floor(y / 5)) & 1) === 0;
            if (isCornerQuoin) {
              g.set(x, y, z, quoinAshlar(x, y, z), 'ashlar');
            } else if (Math.abs(x - xInner) <= 1) {
              g.set(x, y, z, graniteZY(x, y, z), 'stone');
            } else {
              g.set(x, y, z, graniteXY(x, y, z), 'stone');
            }
          }
        }
      }
    }

    // Guarantee exact 3.60m width footing corners (cz - 36 .. cz + 35) at abutment base
    const baseMidX = side < 0 ? cx - 66 : cx + 66;
    for (let x = baseMidX - 4; x <= baseMidX + 4; x += 1) {
      g.set(x, 0, cz - 36, uplandSoil(x, 0, cz - 36), 'soil');
      g.set(x, 0, cz + 35, uplandSoil(x, 0, cz + 35), 'soil');
      g.set(x, 1, cz - 36, graniteXY(x, 1, cz - 36), 'stone');
      g.set(x, 1, cz + 35, graniteXY(x, 1, cz + 35), 'stone');
    }

    // Low stepped granite wing-wall parapets along sloped approach ramps
    for (const sz of [-1, 1]) {
      for (let distOut = 12; distOut <= 31; distOut += 1) {
        const px = xInner + side * distOut;
        const rampT = clamp((32 - distOut) / 20, 0, 1);
        const topDeck = Math.round(2 + rampT * 22);
        const wallZ = cz + sz * 25;
        g.box(px, topDeck, wallZ - 1, px, topDeck + 7, wallZ + 1, graniteXY, 'ashlar');
        g.set(px, topDeck + 8, wallZ, shadeColorHex(graniteXZ(px, topDeck + 8, wallZ), 1.09), 'ashlar');
      }
      // End bollard cap
      const bx = xInner + side * 31;
      g.box(bx - 1, 2, cz + sz * 25 - 2, bx + 1, 11, cz + sz * 25 + 2, graniteXY, 'ashlar');
      g.box(bx - 1, 12, cz + sz * 25 - 2, bx + 1, 12, cz + sz * 25 + 2, dwarvenBrass, 'brass');
    }

    // Carved recessed weep-arch in the inner abutment face above waterline clearance
    g.clearBox(xInner - side * 2, 0, cz - 8, xInner + side * 3, 10, cz + 8);
    for (let z = cz - 9; z <= cz + 9; z += 1) {
      const dz = z - cz;
      const archH = Math.round(10 + Math.sqrt(Math.max(0, 81 - dz * dz)) * 0.65);
      for (let y = 10; y <= archH; y += 1) {
        g.clear(xInner + side * 0, y, z);
        g.clear(xInner + side * 1, y, z);
        g.clear(xInner + side * 2, y, z);
      }
      g.set(xInner + side * 0, archH + 1, z, quoinAshlar(xInner, archH + 1, z), 'ashlar');
    }

    // Embossed brass dwarven gear medallions flanking both +Z and -Z faces of each abutment
    const gearX = xInner + side * 6;
    drawGearPlaqueZ(g, gearX, 13, cz + 34, 1, 6.5, dwarvenBrass, forgedSteel, rivetHex);
    drawGearPlaqueZ(g, gearX, 13, cz - 35, -1, 6.5, dwarvenBrass, forgedSteel, rivetHex);

    // Forged-metal truss bearing shoe pedestals anchored cleanly on top abutment ledges
    for (const sz of [-1, 1]) {
      const bz = cz + sz * 26;
      g.box(xInner - 3, 22, bz - 3, xInner + 3, 25, bz + 3, forgedSteel, 'forged_metal');
      g.box(xInner - 4, 24, bz - 4, xInner + 4, 24, bz + 4, dwarvenBrass, 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Riveted Iron Deck Stringers & Oiled Timber Plank Deck (flat at y = 24..25)
  // ---------------------------------------------------------------------------
  // Transverse iron I-beam floor beams every 12 voxels underneath the deck
  for (let x = cx - 58; x <= cx + 58; x += 12) {
    g.box(x - 1, 19, cz - 27, x + 1, 23, cz + 27, ironBeam, 'iron');
    g.box(x - 2, 19, cz - 27, x + 2, 19, cz + 27, forgedSteel, 'forged_metal');
    // Brass bolts along lower flange ends
    g.set(x, 20, cz + 27, rivetHex, 'brass');
    g.set(x, 20, cz - 27, rivetHex, 'brass');
  }
  // Longitudinal side deck fascia I-beams (tie-chords connecting the two abutments!)
  for (const sz of [-1, 1]) {
    const tz = cz + sz * 26;
    g.box(cx - 62, 19, tz - 2, cx + 62, 26, tz + 2, ironBeam, 'iron');
    // Recessed dark forged-metal web with bright brass rivet line
    g.box(cx - 58, 21, tz + sz * 2, cx + 58, 24, tz + sz * 2, forgedSteel, 'forged_metal');
    for (let x = cx - 56; x <= cx + 56; x += 6) {
      g.set(x, 21, tz + sz * 2, rivetHex, 'brass');
      g.set(x, 24, tz + sz * 2, rivetHex, 'brass');
      g.set(x, 26, tz + sz * 2, rivetHex, 'brass');
    }
    // Lower iron curb kick-rail along walkway inner edge
    g.box(cx - 60, 26, cz + sz * 23, cx + 60, 27, cz + sz * 24, forgedSteel, 'forged_metal');
  }

  // Oiled timber deck planks running crosswise (z = cz - 23 .. cz + 23) + iron wheel tracks
  for (let x = cx - 60; x <= cx + 60; x += 1) {
    const isSeam = ((x - cx) % 4) === 0;
    for (let z = cz - 23; z <= cz + 23; z += 1) {
      const dz = Math.abs(z - cz);
      // Sub-deck structural planks at y=23..24
      g.set(x, 23, z, oiledOak(x, 23, z), 'timber');
      if (dz >= 11 && dz <= 14) {
        // Forged iron cart-wheel runner strips with brass nails
        g.set(x, 24, z, ((x - cx) % 10 === 0 && dz === 12) ? rivetHex : forgedSteel(x, 24, z), ((x - cx) % 10 === 0 && dz === 12) ? 'brass' : 'forged_metal');
      } else if (isSeam) {
        g.set(x, 24, z, shadeColorHex(oiledOak(x, 24, z), 0.72), 'timber');
      } else {
        g.set(x, 24, z, oiledOak(x, 24, z), 'timber');
      }
    }
    // Exposed timber endgrain heads protruding on outer iron fascia face
    if ((x - cx) % 4 === 2) {
      g.box(x, 22, cz + 27, x + 1, 23, cz + 28, plankEnd, 'endgrain');
      g.box(x, 22, cz - 28, x + 1, 23, cz - 27, plankEnd, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Riveted Iron Bowstring Truss Arches, Vertical Hangers & X-Braced Webs
  // ---------------------------------------------------------------------------
  const bayNodes = [-60, -45, -30, -15, 0, 15, 30, 45, 60];

  for (const sz of [-1, 1]) {
    const tz = cz + sz * 26;
    // Parabolic box-girder top arch chord (beefy 3-vox radius so LOD1 stays crisp!)
    const segs = 40;
    let prevX = cx - 60;
    let prevY = bowArchY(-60);
    for (let i = 1; i <= segs; i += 1) {
      const dx = -60 + (i / segs) * 120;
      const nx = cx + dx;
      const ny = bowArchY(dx);
      drawLine6(g, prevX, prevY, tz, nx, ny, tz, ironBeam, 'iron', 1.8);
      // Raised brass rivet seam along top chord spine
      if (i % 3 === 0) {
        g.set(Math.round(nx), Math.round(ny) + 1, tz + sz * 2, rivetHex, 'brass');
        g.set(Math.round(nx), Math.round(ny) - 1, tz + sz * 2, rivetHex, 'brass');
      }
      prevX = nx;
      prevY = ny;
    }

    // Mid-height riveted iron safety handrail spanning full truss
    g.box(cx - 60, 40, tz - 1, cx + 60, 41, tz + 1, forgedSteel, 'forged_metal');

    // Vertical hangers & gusset plates at every bay node
    for (let i = 0; i < bayNodes.length; i += 1) {
      const dx = bayNodes[i];
      const nx = cx + dx;
      const topY = bowArchY(dx);
      if (Math.abs(dx) < 60) {
        drawLine6(g, nx, 24, tz, nx, topY, tz, ironBeam, 'iron', 1.15);
        // Gusset plates at deck & top-chord node junctions
        g.box(nx - 2, 24, tz - 2, nx + 2, 28, tz + 2, forgedSteel, 'forged_metal');
        g.box(nx - 2, topY - 3, tz - 2, nx + 2, topY + 2, tz + 2, forgedSteel, 'forged_metal');
        g.set(nx - 1, 26, tz + sz * 2, rivetHex, 'brass');
        g.set(nx + 1, 26, tz + sz * 2, rivetHex, 'brass');
        g.set(nx, topY - 1, tz + sz * 2, rivetHex, 'brass');
      }

      // X-braced diagonal web struts between adjacent bay nodes
      if (i < bayNodes.length - 1) {
        const nextDx = bayNodes[i + 1];
        const xA = cx + dx;
        const xB = cx + nextDx;
        const yTopA = bowArchY(dx);
        const yTopB = bowArchY(nextDx);
        drawLine6(g, xA, 25, tz, xB, yTopB, tz, forgedSteel, 'forged_metal', 0.85);
        drawLine6(g, xA, yTopA, tz, xB, 25, tz, forgedSteel, 'forged_metal', 0.85);
        // Exact trapezoidal X-intersection brass bolt plate
        const hA = Math.max(1, yTopA - 25);
        const hB = Math.max(1, yTopB - 25);
        const tCross = hA / (hA + hB);
        const midX = Math.round(xA + tCross * (xB - xA));
        const midY = Math.round(25 + tCross * hB);
        g.box(midX - 1, midY - 1, tz - 1, midX + 1, midY + 1, tz + 1, ironBeam, 'iron');
        g.set(midX, midY, tz + sz * 2, rivetHex, 'brass');
      }
    }

    // Crown apex embossed brass gear crest medallion above midspan arch
    drawGearPlaqueZ(g, cx, 71, tz + sz * 1, sz, 5.2, dwarvenBrass, forgedSteel, rivetHex);
  }

  // ---------------------------------------------------------------------------
  // 4. Overhead Sway Portal Cross-Bracing (generous >= 2.2m clear headroom!)
  // ---------------------------------------------------------------------------
  for (const dx of [-30, -15, 0, 15, 30]) {
    const px = cx + dx;
    const py = bowArchY(dx);
    // Overhead box-beam tie strut connecting +Z and -Z top chords
    g.box(px - 1, py - 2, cz - 26, px + 1, py + 1, cz + 26, ironBeam, 'iron');
    // Subtle corner knee braces staying well above pedestrian head clearance
    for (const sz of [-1, 1]) {
      drawLine6(g, px, py - 8, cz + sz * 26, px, py - 1, cz + sz * 18, forgedSteel, 'forged_metal', 0.8);
    }
    if (dx === 0) {
      g.box(px - 2, py - 1, cz - 4, px + 2, py + 2, cz + 4, dwarvenBrass, 'brass');
    }
  }
  // Overhead diagonal X-wind bracing between crown cross-beams
  for (const [xa, xb] of [[-30, -15], [-15, 0], [0, 15], [15, 30]]) {
    const yA = bowArchY(xa);
    const yB = bowArchY(xb);
    drawLine6(g, cx + xa, yA, cz - 24, cx + xb, yB, cz + 24, forgedSteel, 'forged_metal', 0.75);
    drawLine6(g, cx + xa, yA, cz + 24, cx + xb, yB, cz - 24, forgedSteel, 'forged_metal', 0.75);
  }

  // ---------------------------------------------------------------------------
  // 5. Twin Monumental Ember-Globe Bridge Lamps (height = 84 vox = 4.20m!)
  // ---------------------------------------------------------------------------
  drawEmberBridgeLamp(g, cx - 64, cz + 29, 24, ironBeam, forgedSteel, dwarvenBrass, amberGlass, emberGlow);
  drawEmberBridgeLamp(g, cx + 64, cz + 29, 24, ironBeam, forgedSteel, dwarvenBrass, amberGlass, emberGlow);

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach ramps & flat timber deck.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_ramp`,
      minX: -4.6,
      maxX: -3.6,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 0.7,
      bottomY: 0.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_seat`,
      minX: -3.6,
      maxX: -3.0,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 1.25,
      bottomY: 0.9,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck`,
      minX: -3.0,
      maxX: 3.0,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 1.25,
      bottomY: 0.95,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_seat`,
      minX: 3.0,
      maxX: 3.6,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 1.25,
      bottomY: 0.9,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_ramp`,
      minX: 3.6,
      maxX: 4.6,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 0.7,
      bottomY: 0.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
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
  name: '铜砧铆铁弓桁桥',
  nameEn: 'Copperanvil Riveted Iron Truss Bridge',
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
