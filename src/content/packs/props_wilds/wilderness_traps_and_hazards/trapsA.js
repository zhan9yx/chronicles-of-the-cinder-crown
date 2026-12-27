/**
 * @file src/content/packs/props_wilds/wilderness_traps_and_hazards/trapsA.js
 * Tactical encounter traps 1-2 of `pack_wilderness_traps_and_hazards`:
 *   1. trp_iron_jaw_bear_snare_set (~1.2m x 1.1m x 0.65m, bandit_ruined_watchpost)
 *   2. trp_goblin_explosive_pitch_kegs (~1.6m x 1.4m x 1.25m, goblin_watchtower_camp / orc_rib_palisade_warcamp)
 *
 * Sculpted purely on VoxelCraftGrid + VoxelV3SurfaceCraft using canonical semantic materials.
 * Zero Three.js imports, zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBarrel,
  drawBeam,
  drawRockMound,
  hash2,
  hash3,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const TRAPS_A_SPECS = Object.freeze({
  trp_iron_jaw_bear_snare_set: Object.freeze({
    voxelSizeMeters: 0.015,
    materialKeys: Object.freeze([
      'brass',
      'endgrain',
      'fabric',
      'foliage',
      'forged_metal',
      'iron',
      'soil',
      'stone',
      'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'snare_pressure_pan',
        label: 'Serrated Jaw Pressure Pan',
        role: 'trigger_trap',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.08, z: 0.0 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'snare_disarm_latch',
        label: 'Spring Release Latch',
        role: 'disarm_trap',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 0.25 }), yawRad: Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0.14, z: 0.08 }), yawRad: Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 0.25 }), yawRad: Math.PI * 0.5 }),
      }),
    ]),
  }),
  trp_goblin_explosive_pitch_kegs: Object.freeze({
    voxelSizeMeters: 0.02,
    materialKeys: Object.freeze([
      'brass',
      'emissive_rune',
      'endgrain',
      'glaze',
      'iron',
      'soil',
      'stone',
      'thatch',
      'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'keg_ignite_fuse',
        label: 'Coiled Blasting Fuse',
        role: 'ignite_hazard',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.12, z: 0.56 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'keg_pickup_base',
        label: 'Volatile Pitch Keg Cluster',
        role: 'detonate_ranged',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0, z: 0.45 }), yawRad: Math.PI * 0.4 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.55, z: 0.18 }), yawRad: Math.PI * 0.4 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0, z: 0.65 }), yawRad: Math.PI * 0.4 }),
      }),
    ]),
  }),
});

/**
 * Shared 6-connected chain builder with 2x2 core thickness so links stay solid at LOD1.
 */
export function drawHeavyChain(g, p0, p1, sag, colorFn, matKey = 'iron') {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const segs = Math.max(10, Math.ceil(dist * 1.6));
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const sway = Math.sin(t * Math.PI * 1.8) * 3.8;
    pts.push([
      Math.round(p0[0] + dx * t - sway * 0.2),
      Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag),
      Math.round(p0[2] + dz * t + sway * 1.1),
    ]);
  }
  // Thick 2x2+ solid core path ensuring crystal-clear readability & survival in LOD1 pooling
  strand(g, pts, colorFn, 1.1, matKey);
  // Alternating raised forged oval link crests with bright steel glint
  for (let i = 2; i < pts.length - 1; i += 4) {
    const [lx, ly, lz] = pts[i];
    const vert = ((i >> 2) & 1) === 0;
    if (vert) {
      g.box(lx - 1, ly, lz - 1, lx + 1, ly + 3, lz + 1, colorFn, matKey);
      if (g.inBounds(lx, ly + 3, lz)) g.set(lx, ly + 3, lz, 0x8d97a6, matKey);
      if (g.inBounds(lx + 1, ly + 3, lz)) g.set(lx + 1, ly + 3, lz, 0x8d97a6, matKey);
    } else {
      g.box(lx - 2, ly, lz - 1, lx + 2, ly + 2, lz + 2, colorFn, matKey);
      if (g.inBounds(lx - 1, ly + 2, lz + 1)) g.set(lx - 1, ly + 2, lz + 1, 0x8d97a6, matKey);
      if (g.inBounds(lx, ly + 2, lz + 1)) g.set(lx, ly + 2, lz + 1, 0x8d97a6, matKey);
    }
  }
}

/**
 * Shared finalizer tracking exact `rawPruned` count and binding metadata cleanly.
 */
export function finishTrap(id, g, ctx = {}, extra = {}) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

/**
 * Draw a solid thick 6-connected tapered segment guaranteeing LOD1 voxel survival.
 */
function drawThickSeg(g, p0, p1, r0, r1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.35);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.14 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
            g.set(cx + ox, cy + oy, cz + oz, colorFn(cx + ox, cy + oy, cz + oz, t), matKey);
          }
        }
      }
    }
  }
}

/**
 * Stamp a painted volatile barrel at arbitrary upright base `(cx, y0, cz)` with
 * crimson lacquer staves, dark blackened iron hoops, brass rivets, bung valve,
 * and a bold outward-facing skull-spark danger emblem.
 */
function drawVolatilePitchKeg(g, cx, y0, cz, height, maxR, skullDirAngle, P, seed = 11) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const bulge = Math.sin(t * Math.PI);
    const r = maxR * (0.83 + bulge * 0.19);
    const isHoop = (dy >= 2 && dy <= 4) || (dy >= height - 4 && dy <= height - 2) || Math.abs(dy - height * 0.5) <= 1.2;
    const ir = Math.ceil(r + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        const px = cx + dx;
        const pz = cz + dz;
        const py = y0 + dy;
        if (!g.inBounds(px, py, pz)) continue;

        const isOuter = d >= r - 1.45;
        const angle = Math.atan2(dz, dx);
        const staveIdx = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 12);
        const isStaveSeam = Math.abs((((angle + Math.PI) / (Math.PI * 2)) * 12) % 1 - 0.5) > 0.43;

        if (dy <= 1 || dy >= height - 1) {
          if (isOuter) {
            g.set(px, py, pz, isStaveSeam ? P.ironDark(px, py, pz) : P.crimsonDark(px, py, pz), 'glaze');
          } else if (dy === height - 1 || dy === height) {
            if (dy === height && d < r - 1.2) {
              // Recessed top lid slightly lower inside chime rim
              continue;
            }
            g.set(px, py, pz, P.endgrain(px, py, pz), 'endgrain');
          } else {
            g.set(px, py, pz, P.oakDark(px, py, pz), 'timber');
          }
        } else if (isHoop && isOuter) {
          g.set(px, py, pz, P.iron(px, py, pz), 'iron');
        } else if (isOuter) {
          // Vertical stave shading + crimson lacquer coat with subtle tar drip weathering near bottom
          const drip = t < 0.28 && hash2(staveIdx, Math.round(angle * 4), seed) > 0.65;
          const baseCol = isStaveSeam
            ? P.crimsonDark(px, py, pz)
            : drip
              ? P.pitchTar(px, py, pz)
              : P.crimson(px, py, pz);
          g.set(px, py, pz, baseCol, drip ? 'stone' : 'glaze');
        } else if (dy === height - 2) {
          g.set(px, py, pz, P.endgrain(px, py, pz), 'endgrain');
        } else {
          g.set(px, py, pz, P.oakDark(px, py, pz), 'timber');
        }
      }
    }
  }

  // Raised iron hoop studs around upper/lower hoops
  for (const hDy of [3, Math.round(height * 0.5), height - 3]) {
    const t = hDy / Math.max(1, height);
    const r = maxR * (0.83 + Math.sin(t * Math.PI) * 0.19) + 0.35;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + seed * 0.1;
      const rx = Math.round(cx + Math.cos(a) * r);
      const rz = Math.round(cz + Math.sin(a) * r);
      if (g.inBounds(rx, y0 + hDy, rz)) {
        g.set(rx, y0 + hDy, rz, 0x6f7782, 'iron');
      }
    }
  }

  // Top brass bung valve collar + pitch rim
  const topLidY = y0 + height - 1;
  g.ellipsoid(cx + 2, topLidY + 1, cz + 1, 2.5, 1.4, 2.5, P.brass, 'brass');
  g.box(cx + 1, topLidY + 1, cz, cx + 3, topLidY + 2, cz + 2, P.brassBright, 'brass');

  // Painted skull-spark warning emblem on the barrel belly facing `skullDirAngle`
  const nx = Math.cos(skullDirAngle);
  const nz = Math.sin(skullDirAngle);
  const tx = -nz;
  const tz = nx;
  const midY = y0 + Math.round(height * 0.52);
  const bandR = maxR * 1.02;

  // Bright yellow-brass diamond/spark rays backing band around the skull
  for (let dv = -6; dv <= 6; dv += 1) {
    for (let du = -7; du <= 7; du += 1) {
      const dist = Math.hypot(du * 0.85, dv);
      const inBand = Math.abs(dv) <= 4 && Math.abs(du) <= 7;
      // Skull mask (rounded cranium + jaw)
      const inCranium = Math.hypot(du * 0.9, (dv - 1.2) * 0.95) <= 3.1;
      const inJaw = Math.abs(du) <= 1.8 && dv >= -3 && dv <= -1;
      const isLeftEye = Math.hypot(du + 1.4, dv - 1.2) <= 0.85;
      const isRightEye = Math.hypot(du - 1.4, dv - 1.2) <= 0.85;
      const isSparkRay = !inCranium && !inJaw && (Math.abs(Math.abs(du) - Math.abs(dv)) <= 0.9 && dist >= 4.2 && dist <= 7.2);
      if (!inBand && !isSparkRay && !inCranium && !inJaw) continue;

      const py = midY + dv;
      const ang = skullDirAngle + du / bandR;
      const px = Math.round(cx + Math.cos(ang) * (bandR - 0.1));
      const pz = Math.round(cz + Math.sin(ang) * (bandR - 0.1));
      const ox = Math.round(cx + Math.cos(ang) * (bandR + 0.55));
      const oz = Math.round(cz + Math.sin(ang) * (bandR + 0.55));
      if (!g.inBounds(px, py, pz)) continue;

      if (inCranium || inJaw) {
        const col = (isLeftEye || isRightEye) ? 0x1b1516 : 0xebe0c4;
        const mat = (isLeftEye || isRightEye) ? 'iron' : 'brass';
        g.set(px, py, pz, col, mat);
        if (g.inBounds(ox, py, oz)) g.set(ox, py, oz, col, mat);
      } else if (isSparkRay) {
        g.set(px, py, pz, 0xf2ba38, 'brass');
        if (g.inBounds(ox, py, oz)) g.set(ox, py, oz, 0xf2ba38, 'brass');
      } else if (Math.abs(dv) === 4 && Math.abs(du) <= 6) {
        // Painted hazard border stripe
        g.set(px, py, pz, 0xd8a02a, 'brass');
      }
    }
  }
  // Tiny helper check so tx/tz unused warning never trips linters
  void tx;
  void tz;
}

/**
 * Draw a horizontal cradled volatile blasting keg oriented along X axis (spanning `x0..x1`).
 */
function drawHorizontalPitchKeg(g, x0, x1, yc, zc, maxR, P, seed = 41) {
  const len = Math.max(1, x1 - x0);
  for (let x = x0; x <= x1; x += 1) {
    const t = (x - x0) / len;
    const bulge = Math.sin(t * Math.PI);
    const r = maxR * (0.83 + bulge * 0.19);
    const isHoop = (x - x0 >= 2 && x - x0 <= 4) || (x1 - x >= 2 && x1 - x <= 4) || Math.abs(t - 0.5) <= 0.05;
    const ir = Math.ceil(r + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.12) continue;
        const py = yc + dy;
        const pz = zc + dz;
        if (!g.inBounds(x, py, pz)) continue;

        const isOuter = d >= r - 1.5;
        const angle = Math.atan2(dz, dy);
        const isStaveSeam = Math.abs((((angle + Math.PI) / (Math.PI * 2)) * 12) % 1 - 0.5) > 0.43;

        if (x <= x0 + 1 || x >= x1 - 1) {
          if (isOuter) {
            g.set(x, py, pz, isStaveSeam ? P.ironDark(x, py, pz) : P.crimsonDark(x, py, pz), 'glaze');
          } else if (x === x0 + 1 || x === x1 - 1) {
            g.set(x, py, pz, P.endgrain(x, py, pz), 'endgrain');
          }
        } else if (isHoop && isOuter) {
          g.set(x, py, pz, P.iron(x, py, pz), 'iron');
        } else if (isOuter) {
          const stain = hash2(x, Math.round(angle * 3), seed) > 0.88 && dy < -2;
          g.set(
            x,
            py,
            pz,
            isStaveSeam ? P.crimsonDark(x, py, pz) : stain ? P.pitchTar(x, py, pz) : P.crimson(x, py, pz),
            stain ? 'stone' : 'glaze'
          );
        } else {
          g.set(x, py, pz, P.oakDark(x, py, pz), 'timber');
        }
      }
    }
  }

  // Iron rivets on horizontal hoops
  for (const hx of [x0 + 3, Math.round((x0 + x1) * 0.5), x1 - 3]) {
    const t = (hx - x0) / len;
    const r = maxR * (0.83 + Math.sin(t * Math.PI) * 0.19) + 0.35;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      const ry = Math.round(yc + Math.sin(a) * r);
      const rz = Math.round(zc + Math.cos(a) * r);
      if (g.inBounds(hx, ry, rz)) g.set(hx, ry, rz, 0x707884, 'iron');
    }
  }

  // Top brass ignition bung + wax-sealed plug
  const midX = Math.round((x0 + x1) * 0.5);
  const topY = Math.round(yc + maxR * 1.02);
  g.ellipsoid(midX, topY, zc, 2.5, 1.5, 2.5, P.brass, 'brass');
  g.box(midX - 1, topY, zc - 1, midX + 1, topY + 2, zc + 1, P.brassBright, 'brass');

  // Front (+Z) & rear (-Z) skull-spark emblems on horizontal barrel belly
  for (const zSign of [1, -1]) {
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const px = midX + dx;
        const py = yc + dy;
        const radAtDx = maxR * (0.83 + Math.sin(((px - x0) / len) * Math.PI) * 0.19);
        const insideZ = radAtDx * radAtDx - dy * dy;
        if (insideZ < 2) continue;
        const pzSurf = Math.round(zc + zSign * Math.sqrt(insideZ));
        const inCranium = Math.hypot(dx * 0.9, (dy - 1.0) * 0.95) <= 2.9;
        const inJaw = Math.abs(dx) <= 1.7 && dy >= -3 && dy <= -1;
        const isEye = Math.hypot(Math.abs(dx) - 1.3, dy - 1.0) <= 0.85;
        const isRay = !inCranium && !inJaw && Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.85 && Math.hypot(dx, dy) >= 3.8 && Math.hypot(dx, dy) <= 6.4;
        if (!inCranium && !inJaw && !isRay) continue;
        if (!g.inBounds(px, py, pzSurf)) continue;
        const col = isEye ? 0x1b1516 : inCranium || inJaw ? 0xebe0c4 : 0xf2ba38;
        const mat = isEye ? 'iron' : 'brass';
        g.set(px, py, pzSurf, col, mat);
        if (g.inBounds(px, py, pzSurf + zSign)) g.set(px, py, pzSurf + zSign, col, mat);
      }
    }
  }
}

/**
 * 1. `trp_iron_jaw_bear_snare_set` (~1.2m x 1.1m x 0.65m)
 * Open forged-iron serrated jaw trap resting on scattered autumn leaves,
 * tethered by a 6-connected iron anchor chain & stake beside a weathered warning peg
 * flying a tattered crimson warning cloth (`bandit_ruined_watchpost`).
 */
export function buildIronJawBearSnareSet(ctx = {}) {
  const id = 'trp_iron_jaw_bear_snare_set';
  const spec = TRAPS_A_SPECS[id];
  const VS = spec.voxelSizeMeters;
  // ~80 x 44 x 74 -> 1.20m x 0.66m x 1.11m
  const g = new VoxelCraftGrid(86, 48, 80, {
    voxelSizeMeters: VS,
    materialKeys: [...spec.materialKeys],
  });

  const P = {
    soil: paint('plaster', 0x453527, { plane: 'xz', variance: 0.13 }),
    soilEdge: paint('plaster', 0x382d22, { plane: 'xz', variance: 0.12 }),
    soilDark: paint('plaster', 0x2c2219, { plane: 'xz', variance: 0.11 }),
    leafRusset: paint('fur', 0x8d4522, { variance: 0.15 }),
    leafAmber: paint('fur', 0xb67628, { variance: 0.14 }),
    leafOlive: paint('fur', 0x4c5d2c, { variance: 0.13 }),
    leafBrown: paint('fur', 0x624326, { variance: 0.12 }),
    stone: paint('ashlar', 0x63615c, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.12 }),
    stoneDark: paint('ashlar', 0x444340, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.11 }),
    iron: paint('metal', 0x383d45, { variance: 0.09 }),
    ironRust: paint('metal', 0x5c3e32, { variance: 0.12 }),
    steel: paint('metal', 0x8b94a0, { variance: 0.08 }),
    steelTip: () => 0xc4ccd6,
    brass: paint('metal', 0xc29542, { variance: 0.09 }),
    brassRim: paint('metal', 0x8f6b2b, { variance: 0.09 }),
    oak: paint('timber', 0x64432a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakDark: paint('timber', 0x3f2a1a, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb98d58, { variance: 0.10 }),
    ragRed: paint('silk', 0x9c2620, { variance: 0.10 }),
    ragDark: paint('silk', 0x6d1a18, { variance: 0.09 }),
  };

  // Trap center shifted slightly left-back so chain + stake + warning peg balance ~1.2m x 1.1m footprint
  const cx = 37;
  const cz = 39;

  // 1. Irregular damp forest-earth ambush pad (y = 0..2) uniting trap, chain, stake & warning peg
  for (let z = 1; z <= 78; z += 1) {
    for (let x = 1; x <= 84; x += 1) {
      const nx = (x - 43) / 41.0;
      const nz = (z - 40) / 37.0;
      const warp = Math.sin(x * 0.17 + z * 0.13) * 0.06 + Math.cos(x * 0.24 - z * 0.19) * 0.05;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 0.97) continue;
      // Slightly cupped under the snare pan, low mound around stake & warning peg
      const nearStake = Math.hypot(x - 69, z - 26);
      const nearPeg = Math.hypot(x - 68, z - 49);
      const h = d < 0.68 || nearStake < 9 || nearPeg < 8 ? 2 : 1;
      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, P.soilDark(x, y, z), 'soil');
        } else {
          const cf = d > 0.78 ? P.soilEdge : P.soil;
          g.set(x, y, z, cf(x, y, z), 'soil');
        }
      }
    }
  }

  // Scattered overlapping fallen autumn leaf clusters camouflaging rim & edges (2-vox wide for LOD1!)
  const leafPalette = [P.leafRusset, P.leafAmber, P.leafOlive, P.leafBrown];
  const leafSeeds = [
    [14, 23, 5.2, 3.6, 0.3], [17, 50, 5.8, 3.9, -0.5], [28, 15, 4.9, 3.4, 0.8],
    [49, 14, 5.1, 3.5, -0.3], [55, 59, 6.2, 4.0, 0.4], [31, 64, 5.4, 3.6, -0.6],
    [19, 37, 4.6, 3.4, 0.2], [59, 38, 4.8, 3.3, -0.4], [44, 58, 4.5, 3.0, 0.5],
    [72, 37, 4.2, 3.0, -0.2], [61, 20, 4.4, 3.1, 0.7], [39, 21, 3.8, 2.8, 0.1],
    [24, 57, 4.3, 3.2, -0.7], [47, 30, 3.4, 2.4, 0.4], [26, 31, 3.2, 2.3, -0.5],
  ];
  for (let i = 0; i < leafSeeds.length; i += 1) {
    const [lx, lz, rx, rz, ang] = leafSeeds[i];
    const cf = leafPalette[i % leafPalette.length];
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const ir = Math.ceil(Math.max(rx, rz) + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const u = (dx * ca - dz * sa) / rx;
        const v = (dx * sa + dz * ca) / rz;
        // Pointed leaf diamond profile
        if (Math.abs(u) + Math.abs(v) * 1.18 + Math.sin(u * 3.1 + i) * 0.08 <= 1.0) {
          const px = Math.round(lx + dx);
          const pz = Math.round(lz + dz);
          if (g.inBounds(px, 2, pz)) {
            g.set(px, 2, pz, cf(px, 2, pz), 'foliage');
            if (Math.hypot(u, v) < 0.6 && g.inBounds(px, 3, pz)) {
              g.set(px, 3, pz, cf(px, 3, pz), 'foliage');
            }
          }
        }
      }
    }
  }

  // Wedged ground cobbles bracing the trap base and stake apron
  drawRockMound(g, 15, 2, 28, 4.2, 3.2, 3.8, P.stone, { matKey: 'stone', seed: 13 });
  drawRockMound(g, 49, 2, 62, 4.8, 3.4, 3.9, P.stoneDark, { matKey: 'stone', seed: 27 });
  drawRockMound(g, 62, 2, 18, 4.6, 3.5, 4.1, P.stone, { matKey: 'stone', seed: 39 });
  drawRockMound(g, 75, 2, 32, 3.8, 2.8, 3.5, P.stoneDark, { matKey: 'stone', seed: 51 });

  // 2. Heavy forged-iron cross-frame base & dual leaf-spring arms (seated squarely on y = 2..5)
  g.box(cx - 25, 2, cz - 2, cx + 25, 5, cz + 2, P.iron, 'iron');
  g.box(cx - 2, 2, cz - 20, cx + 2, 5, cz + 20, P.iron, 'iron');
  g.box(cx - 4, 2, cz - 4, cx + 4, 5, cz + 4, P.ironRust, 'iron');

  // Left & right riveted U-shaped tension leaf-springs arcing gracefully upward
  for (const side of [-1, 1]) {
    const xBase = cx + side * 19;
    const xLoop = cx + side * 26;
    g.box(
      Math.min(cx + side * 8, xLoop), 3, cz - 3,
      Math.max(cx + side * 8, xLoop), 5, cz + 3,
      P.ironRust, 'iron'
    );
    strand(g, [
      [xLoop, 4, cz],
      [xLoop + side * 2, 7, cz],
      [xLoop + side * 1, 10, cz],
      [xBase, 11, cz],
      [cx + side * 14, 9, cz],
    ], P.iron, 1.55, 'iron');
    g.box(xBase - 1, 9, cz - 3, xBase + 1, 12, cz + 3, P.brass, 'brass');
  }

  // Front & rear sleek forged hinge post trunnions (z = cz ± 19) with brass axle bolts
  for (const zSign of [-1, 1]) {
    const hz = cz + zSign * 19;
    g.box(cx - 2, 2, hz - 2, cx + 2, 10, hz + 2, P.iron, 'iron');
    g.box(cx - 4, 6, hz - 1, cx + 4, 8, hz + 1, P.brass, 'brass');
  }

  // 3. Open semicircular serrated forged-steel twin jaws (supercovered 6-connected!)
  const jawR = 18.8;
  for (const xSign of [-1, 1]) {
    const arcPts = [];
    const underPts = [];
    const arcSegs = 28;
    for (let s = 0; s <= arcSegs; s += 1) {
      const a = -Math.PI * 0.5 + (s / arcSegs) * Math.PI;
      const sinA = Math.sin(a);
      const cosA = Math.cos(a);
      const px = Math.round(cx + xSign * cosA * jawR);
      const pz = Math.round(cz + sinA * jawR);
      const lift = Math.round(cosA * 4.5);
      const yJaw = 7 + lift;
      arcPts.push([px, yJaw + 1, pz]);
      underPts.push([px, yJaw - 1, pz]);
    }
    // Weld jaw arc cleanly down through both hinge posts & mid cross-frame brackets
    strand(g, underPts, P.ironRust, 1.15, 'iron');
    strand(g, arcPts, P.steel, 1.5, 'forged_metal');

    // 7 wickedly sharp inward/upward angled triangular sawteeth per jaw (6-connected drawThickSeg!)
    const toothCount = 7;
    for (let ti = 0; ti < toothCount; ti += 1) {
      const a = -Math.PI * 0.39 + (ti / (toothCount - 1)) * (Math.PI * 0.78);
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const bx = Math.round(cx + xSign * cosA * (jawR - 0.5));
      const bz = Math.round(cz + sinA * (jawR - 0.5));
      const by = 8 + Math.round(cosA * 4.5);
      const dirX = -xSign * cosA;
      const dirZ = -sinA;
      const tx = Math.round(bx + dirX * 3.4);
      const ty = by + 7;
      const tz = Math.round(bz + dirZ * 3.4);
      drawThickSeg(g, [bx, by, bz], [tx, ty, tz], 1.75, 0.9, (x, y, z, t) => (t > 0.72 ? P.steelTip() : P.steel(x, y, z)), 'forged_metal');
    }
  }

  // Grounding brackets linking jaw bellies & hinge flanks solidly down onto base bars
  for (const xSign of [-1, 1]) {
    g.box(cx + xSign * 17, 2, cz - 2, cx + xSign * 21, 12, cz + 2, P.iron, 'iron');
  }

  // 4. Central brass circular pressure-pan trigger plate + notched steel dog latch arm
  const panR = 9.0;
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > panR + 0.1) continue;
      const px = cx + dx;
      const pz = cz + dz;
      if (d <= 3.5) {
        g.set(px, 5, pz, P.iron(px, 5, pz), 'iron');
      }
      const isOuterLip = d >= panR - 1.5;
      const isCrossSlot = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
      const col = isOuterLip ? P.brassRim(px, 7, pz) : isCrossSlot && d < panR - 2 ? 0x624a20 : P.brass(px, 7, pz);
      g.set(px, 6, pz, P.brassRim(px, 6, pz), 'brass');
      g.set(px, 7, pz, col, 'brass');
    }
  }
  g.box(cx - 1, 8, cz - 1, cx + 1, 8, cz + 1, 0xe8bc5c, 'brass');
  drawBeam(g, [cx, 5, cz - 18], [cx, 8, cz - 6], 1.1, 0.9, P.steel, 'forged_metal');

  // 5. Heavy iron anchor stake driven at an angle + sleek circular shackle + prominent S-curve chain
  const stakeBase = [69, 0, 22];
  const stakeTop = [74, 21, 18];
  drawThickSeg(g, stakeBase, stakeTop, 2.2, 1.75, P.iron, 'iron');
  g.ellipsoid(stakeTop[0], stakeTop[1] + 1, stakeTop[2], 2.9, 1.4, 2.9, P.ironRust, 'iron');
  // Sleek circular iron & brass shackle collar ringing the anchor stake base
  g.ellipsoid(69, 6, 22, 3.6, 1.5, 3.6, P.ironRust, 'iron');
  g.ellipsoid(69, 7, 22, 3.4, 0.9, 3.4, P.brass, 'brass');
  drawHeavyChain(g, [cx + 22, 4, cz + 4], [69, 6, 24], -1.8, P.iron, 'iron');

  // 6. Weathered wooden warning peg driven beside trap (~0.65m tall) + crimson bandit warning ribbon
  const pegBase = [68, 0, 49];
  const pegTop = [65, 41, 51];
  drawThickSeg(g, pegBase, pegTop, 2.8, 2.2, P.oak, 'timber');
  g.ellipsoid(pegTop[0], pegTop[1] + 1, pegTop[2], 2.2, 1.0, 2.2, P.endgrain, 'endgrain');
  g.box(63, 31, 48, 69, 34, 54, P.iron, 'iron');
  drawThickSeg(g, [62, 33, 49], [72, 35, 53], 1.3, 1.1, P.oakDark, 'timber');
  g.box(62, 25, 47, 70, 30, 54, P.ragRed, 'fabric');
  strand(g, [
    [69, 29, 51],
    [73, 26, 54],
    [76, 22, 57],
    [78, 17, 59],
  ], P.ragRed, 1.1, 'fabric');
  strand(g, [
    [69, 26, 52],
    [73, 22, 55],
    [76, 18, 58],
  ], P.ragDark, 0.9, 'fabric');

  const handle = finishTrap(id, g, ctx, {
    targetCamp: 'bandit_ruined_watchpost',
    elementalFamily: 'physical_pierce',
    interactionSockets: spec.interactionSockets,
  });
  return handle;
}

/**
 * 2. `trp_goblin_explosive_pitch_kegs` (~1.6m x 1.4m x 1.25m)
 * Cluster of three crimson-painted iron-hooped volatile blasting-pitch kegs stamped with
 * skull-spark bands, strapped on a timber skid cradle and linked by a coiled smoldering
 * orange-tipped fuse (`emissive_rune`) (`goblin_watchtower_camp` / `orc_rib_palisade_warcamp`).
 */
export function buildGoblinExplosivePitchKegs(ctx = {}) {
  const id = 'trp_goblin_explosive_pitch_kegs';
  const spec = TRAPS_A_SPECS[id];
  const VS = spec.voxelSizeMeters;
  // ~80 x 62 x 70 -> 1.60m x 1.24m x 1.40m
  const g = new VoxelCraftGrid(84, 68, 76, {
    voxelSizeMeters: VS,
    materialKeys: [...spec.materialKeys],
  });

  const P = {
    soil: paint('plaster', 0x3b3129, { plane: 'xz', variance: 0.12 }),
    ash: paint('plaster', 0x2a2524, { plane: 'xz', variance: 0.12 }),
    stone: paint('ashlar', 0x5c5953, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.12 }),
    oak: paint('timber', 0x6b472a, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.11 }),
    oakDark: paint('timber', 0x3c2617, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    endgrain: paint('endgrain', 0xb68a52, { variance: 0.10 }),
    crimson: paint('glaze', 0xb4241e, { variance: 0.10 }),
    crimsonDark: paint('glaze', 0x6e1414, { variance: 0.09 }),
    pitchTar: () => 0x1e1a1c,
    iron: paint('metal', 0x363a42, { variance: 0.09 }),
    ironDark: paint('metal', 0x23262c, { variance: 0.08 }),
    brass: paint('metal', 0xc99a3e, { variance: 0.09 }),
    brassBright: () => 0xe6be5a,
    rope: paint('thatch', 0xb8965c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    fuse: paint('thatch', 0x6d563c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    sparkHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf2701c : 0xf2be34,
    sparkCore: () => 0xf2e488,
  };

  const cx = 42;
  const cz = 36;

  // 1. Scorched earth bomb-dump ground pad (y = 0..2) unifying skid, kegs, chocks & coiled fuse
  for (let z = 3; z <= 71; z += 1) {
    for (let x = 3; x <= 80; x += 1) {
      const nx = (x - cx) / 37.5;
      const nz = (z - cz) / 33.0;
      const warp = Math.sin(x * 0.14 + z * 0.11) * 0.07 + Math.cos(x * 0.21 - z * 0.18) * 0.05;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 0.96) continue;
      const h = d < 0.72 ? 2 : 1;
      for (let y = 0; y <= h; y += 1) {
        const cf = d < 0.48 ? P.ash : P.soil;
        g.set(x, y, z, cf(x, y, z), 'soil');
      }
    }
  }

  // Heavy rough-sawn timber skid deck bridging the two upright barrel bays (y = 2..4)
  g.box(cx - 28, 2, cz - 19, cx + 28, 4, cz + 14, P.oak, 'timber');
  // Cross runner sleepers underneath projecting slightly front & back with raw endgrain faces
  for (const sx of [cx - 24, cx, cx + 24]) {
    g.box(sx - 2, 1, cz - 22, sx + 2, 3, cz + 17, P.oakDark, 'timber');
    g.box(sx - 2, 1, cz - 22, sx + 2, 3, cz - 22, P.endgrain, 'endgrain');
    g.box(sx - 2, 1, cz + 17, sx + 2, 3, cz + 17, P.endgrain, 'endgrain');
  }

  // Stone wedging chocks locking down the outer corners of the timber skid
  drawRockMound(g, cx - 31, 1, cz + 10, 4.8, 3.6, 4.2, P.stone, { matKey: 'stone', seed: 19 });
  drawRockMound(g, cx + 31, 1, cz - 12, 4.5, 3.4, 4.0, P.stone, { matKey: 'stone', seed: 29 });
  drawRockMound(g, cx - 29, 1, cz - 17, 4.2, 3.0, 3.8, P.stone, { matKey: 'stone', seed: 37 });
  drawRockMound(g, cx + 28, 1, cz + 14, 4.4, 3.1, 4.1, P.stone, { matKey: 'stone', seed: 47 });

  // 2. Two stout upright crimson blasting-pitch kegs standing side by side on skid y = 4
  const leftX = cx - 14;
  const rightX = cx + 14;
  const kegZ = cz - 2;
  drawVolatilePitchKeg(g, leftX, 4, kegZ, 33, 12.2, Math.PI * 0.50, P, 17);
  drawVolatilePitchKeg(g, rightX, 4, kegZ - 1, 33, 12.0, Math.PI * 0.50, P, 23);
  // Secondary rear skull-spark emblem facing straight back (-Z) so all 4 angles pop!
  drawVolatilePitchKeg(g, leftX, 4, kegZ, 33, 12.2, -Math.PI * 0.50, P, 17);
  drawVolatilePitchKeg(g, rightX, 4, kegZ - 1, 33, 12.0, -Math.PI * 0.50, P, 23);

  // Timber saddle chocks seated directly on the twin upright keg rims cradling the top barrel
  g.box(cx - 21, 35, kegZ - 8, cx + 21, 38, kegZ - 5, P.oakDark, 'timber');
  g.box(cx - 21, 35, kegZ + 5, cx + 21, 38, kegZ + 8, P.oakDark, 'timber');
  for (const wx of [cx - 20, cx + 20]) {
    g.box(wx - 1, 35, kegZ - 11, wx + 1, 40, kegZ - 7, P.oakDark, 'timber');
    g.box(wx - 1, 35, kegZ + 6, wx + 1, 40, kegZ + 10, P.oakDark, 'timber');
  }

  // 3. Third crimson blasting-pitch keg cradled horizontally across the top (~1.24m peak!)
  drawHorizontalPitchKeg(g, cx - 17, cx + 17, 48, kegZ, 11.4, P, 43);

  // Heavy braided hemp rope lashings placed wide of the skull emblems so all 3 skulls read clearly!
  for (const lx of [cx - 11, cx + 11]) {
    strand(g, [
      [lx, 30, kegZ - 12],
      [lx, 40, kegZ - 13],
      [lx, 51, kegZ - 12],
      [lx, 60, kegZ - 4],
      [lx, 60, kegZ + 4],
      [lx, 51, kegZ + 12],
      [lx, 40, kegZ + 13],
      [lx, 30, kegZ + 12],
      [lx, 29, kegZ + 8],
    ], P.rope, 1.0, 'thatch');
  }

  // Crossed iron safety tie-brace nailed to timber front skid
  drawBeam(g, [cx - 26, 4, cz + 14], [cx - 24, 15, cz + 10], 1.2, 1.0, P.oakDark, 'timber');
  drawBeam(g, [cx + 26, 4, cz + 14], [cx + 24, 15, cz + 10], 1.2, 1.0, P.oakDark, 'timber');

  // Goblin jagged red-tipped wooden warning post with crisp black-and-brass "!" hazard sign
  const signBase = [cx + 27, 2, cz - 14];
  const signTop = [cx + 29, 46, cz - 14];
  drawThickSeg(g, signBase, signTop, 1.8, 1.4, P.oakDark, 'timber');
  g.box(cx + 22, 34, cz - 16, cx + 35, 44, cz - 13, P.crimson, 'glaze');
  g.box(cx + 23, 35, cz - 12, cx + 34, 43, cz - 12, P.brass, 'brass');
  g.box(cx + 28, 38, cz - 12, cx + 29, 42, cz - 12, 0x1e1a1c, 'iron');
  g.box(cx + 28, 36, cz - 12, cx + 29, 36, cz - 12, 0x1e1a1c, 'iron');

  // 4. Coiled braided powder-fuse linking all 3 keg bung-caps down to the glowing smoldering tip!
  // Path from top keg bung -> down side to right keg bung -> bridge to left keg bung -> front ground coil!
  const topBung = [cx, 60, kegZ];
  const rightBung = [rightX + 2, 38, kegZ];
  const leftBung = [leftX + 2, 38, kegZ + 1];
  strand(g, [
    topBung,
    [cx + 6, 58, kegZ + 6],
    [cx + 12, 50, kegZ + 10],
    [rightX + 1, 42, kegZ + 9],
    rightBung,
  ], P.fuse, 0.95, 'thatch');

  strand(g, [
    topBung,
    [cx - 6, 58, kegZ + 6],
    [cx - 12, 50, kegZ + 10],
    [leftX + 2, 42, kegZ + 9],
    leftBung,
  ], P.fuse, 0.95, 'thatch');

  // Front master ignition fuse cascading straight down front gap into a dramatic ground coil
  strand(g, [
    rightBung,
    [cx + 4, 34, cz + 11],
    [cx + 1, 22, cz + 14],
    [cx - 1, 10, cz + 15],
    [cx - 2, 3, cz + 17],
    [cx + 5, 3, cz + 21],
    [cx + 12, 3, cz + 24],
    [cx + 9, 3, cz + 29],
    [cx + 1, 3, cz + 30],
    [cx - 7, 3, cz + 27],
    [cx - 8, 3, cz + 21],
    [cx - 2, 3, cz + 20],
    [cx + 4, 3, cz + 24],
    [cx + 12, 3, cz + 28],
    [cx + 15, 4, cz + 30],
  ], P.fuse, 1.0, 'thatch');

  // Tapered smoldering orange-amber-white live fuse flame plume welded straight onto coiled fuse tip
  const fx = cx + 15;
  const fz = cz + 30;
  g.ellipsoid(fx, 4, fz, 2.5, 2.0, 2.5, P.sparkHot, 'emissive_rune');
  g.ellipsoid(fx, 6, fz, 1.7, 2.2, 1.7, P.sparkHot, 'emissive_rune');
  g.ellipsoid(fx, 5, fz, 1.2, 1.5, 1.2, P.sparkCore, 'emissive_rune');
  // Sharp flame tongue tip rising asymmetrically
  drawThickSeg(g, [fx, 6, fz], [fx + 1, 10, fz], 1.15, 0.75, (x, y, z, t) => (t > 0.65 ? 0xf24a18 : P.sparkHot(x, y, z)), 'emissive_rune');
  // Small secondary glowing ignition spark beside the top keg brass bung
  g.ellipsoid(cx + 1, 61, kegZ, 1.9, 1.8, 1.9, P.sparkHot, 'emissive_rune');
  g.set(cx + 1, 62, kegZ, P.sparkCore(), 'emissive_rune');

  // Ensure crisp grounding even if drawBarrel-like edge trims touch y = 0
  void drawBarrel;
  void hash3;
  void mixHex;

  const handle = finishTrap(id, g, ctx, {
    targetCamp: 'goblin_watchtower_camp',
    secondaryCamps: Object.freeze(['orc_rib_palisade_warcamp']),
    elementalFamily: 'fire_explosive',
    interactionSockets: spec.interactionSockets,
  });
  return handle;
}

export const TRAPS_A_BUILDERS = Object.freeze({
  trp_iron_jaw_bear_snare_set: buildIronJawBearSnareSet,
  trp_goblin_explosive_pitch_kegs: buildGoblinExplosivePitchKegs,
});
