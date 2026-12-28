/**
 * @file src/content/packs/props_wilds/wilderness_traps_and_hazards/trapsB.js
 * Tactical encounter traps 3-5 of `pack_wilderness_traps_and_hazards`:
 *   3. trp_mistfen_poison_spore_bulb_cluster (~1.8m x 1.7m x 1.35m, mistfen_willow_mire)
 *   4. trp_kobold_tripwire_rockfall_frame (~2.2m x 1.8m x 2.6m, kobold_candle_warren)
 *   5. trp_cinder_magma_vent_geyser_crack (~2.2m x 2.0m x 1.1m, cinder_charred_thicket)
 *
 * Sculpted purely on VoxelCraftGrid + VoxelV3SurfaceCraft using canonical semantic materials.
 * Zero Three.js imports, zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBeam,
  drawBoneCurve,
  drawRockMound,
  hash2,
  hash3,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';
import { finishTrap } from './trapsA.js';

export const TRAPS_B_SPECS = Object.freeze({
  trp_mistfen_poison_spore_bulb_cluster: Object.freeze({
    voxelSizeMeters: 0.025,
    materialKeys: Object.freeze([
      'emissive_rune',
      'foliage',
      'glaze',
      'scale',
      'soil',
      'stone',
      'thatch',
      'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'spore_rupture_crown',
        label: 'Toxic Spore Puffball Vent',
        role: 'rupture_hazard',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.12, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'spore_harvest_base',
        label: 'Fen Root Spore Cluster',
        role: 'harvest_toxin',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0, z: 0.4 }), yawRad: Math.PI * 0.45 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0.5, z: 0.1 }), yawRad: Math.PI * 0.45 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3, y: 0, z: 0.5 }), yawRad: Math.PI * 0.45 }),
      }),
    ]),
  }),
  trp_kobold_tripwire_rockfall_frame: Object.freeze({
    voxelSizeMeters: 0.03125,
    materialKeys: Object.freeze([
      'brass',
      'emissive_rune',
      'endgrain',
      'fabric',
      'iron',
      'soil',
      'stone',
      'thatch',
      'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'rockfall_tripwire_line',
        label: 'Taut Ground Tripwire',
        role: 'trigger_deadfall',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.65 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'rockfall_rope_release',
        label: 'Lashed Boulder Release Rope',
        role: 'cut_rope',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0.25 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 1.05, z: 0.18 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0, z: 0.45 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  trp_cinder_magma_vent_geyser_crack: Object.freeze({
    voxelSizeMeters: 0.03125,
    materialKeys: Object.freeze([
      'ashlar',
      'emissive_rune',
      'plaster',
      'soil',
      'stone',
      'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'geyser_vent_rim',
        label: 'Sulfur Scoria Vent Rim',
        role: 'eruption_hazard',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.65, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0, z: 1.75 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'geyser_fissure_trigger',
        label: 'Molten Amber Fissure Vein',
        role: 'ignitable_vent',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0, z: 0.65 }), yawRad: Math.PI * 0.38 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0.18, z: 0.35 }), yawRad: Math.PI * 0.38 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0, z: 0.85 }), yawRad: Math.PI * 0.38 }),
      }),
    ]),
  }),
});

/**
 * Draw a solid 6-connected tapered segment guaranteeing LOD1 voxel survival.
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
 * Sculpt one swollen toxic Mistfen puffball bulb perched on a leathery ribbed calyx stalk
 * with a violet-to-chartreuse mottled skin, blister warts, and glowing rupture pore mouth.
 */
function drawSporeBulb(g, cx, yBase, cz, stalkH, rX, rY, rZ, tiltX, tiltZ, P, seed = 17) {
  const topX = Math.round(cx + tiltX);
  const topZ = Math.round(cz + tiltZ);
  const bulbCy = yBase + stalkH + Math.round(rY * 0.65);

  // Thick fluted fungal stalk welded into bog hummock
  drawThickSeg(g, [cx, yBase - 1, cz], [topX, bulbCy - Math.round(rY * 0.45), topZ], Math.max(2.6, rX * 0.42), Math.max(2.1, rX * 0.30), P.stalk, 'scale');

  // Ribbed dark-violet leathery calyx cradle cupping underside of bulb
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.25;
    const sx = topX + Math.cos(a) * rX * 0.35;
    const sz = topZ + Math.sin(a) * rZ * 0.35;
    const ex = topX + Math.cos(a) * rX * 0.92;
    const ez = topZ + Math.sin(a) * rZ * 0.92;
    drawThickSeg(g, [sx, bulbCy - rY * 0.65, sz], [ex, bulbCy - rY * 0.08, ez], 1.35, 0.85, P.calyx, 'scale');
  }

  // Main swollen mottled puffball body with upper crown pore indentation
  const ix = Math.ceil(rX + 1.5);
  const iy = Math.ceil(rY + 1.5);
  const iz = Math.ceil(rZ + 1.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / rX;
        const ny = dy / rY;
        const nz = dz / rZ;
        // Organic squat pear-shaped puffball silhouette (wider shoulders vs eggy ovals)
        const lobe = Math.sin(Math.atan2(dz, dx) * 5 + seed) * 0.08 + Math.cos(ny * 3.5 + seed * 0.7) * 0.05;
        const bulgeY = ny > -0.15 ? 1.0 + Math.cos(Math.min(1.5, Math.abs(ny - 0.12)) * 1.4) * 0.10 : 0.88 + (ny + 1) * 0.15;
        const shapeR = bulgeY + lobe;
        const d = Math.hypot(nx, ny * 1.06, nz);
        if (d > shapeR) continue;
        // Deeper recessed rupture crater at top crown for punchy pore silhouette
        const rimD = Math.hypot(nx, nz);
        if (ny > 0.56 && rimD < 0.44) continue;

        const px = topX + dx;
        const py = bulbCy + dy;
        const pz = topZ + dz;
        if (!g.inBounds(px, py, pz)) continue;

        const ang = Math.atan2(dz, dx);
        const branchWarp = Math.sin(ang * 2.3 + seed * 1.1) * 0.35 + Math.cos(ny * 4.8 + seed) * 0.25;
        const noise = Math.sin(dx * 0.52 + seed) * Math.cos(dz * 0.49 - dy * 0.38);
        const isVein = ny > -0.30 && ny < 0.58 && d > 0.80 && Math.abs(Math.sin(ang * 3.0 + ny * 1.4 + branchWarp * 2.2)) > 0.93;
        const isPoreLip = ny > 0.46 && rimD >= 0.38 && rimD <= 0.56;

        if (isPoreLip) {
          g.set(px, py, pz, P.glowAcid(px, py, pz), 'emissive_rune');
        } else if (isVein) {
          g.set(px, py, pz, noise > 0.15 ? P.glowViolet(px, py, pz) : P.glowAcid(px, py, pz), 'emissive_rune');
        } else if (ny > 0.14 + noise * 0.24) {
          const col = mixHex(P.chartreuse(px, py, pz), P.violet(px, py, pz), Math.max(0, 0.30 - ny * 0.45));
          g.set(px, py, pz, col, 'glaze');
        } else {
          g.set(px, py, pz, noise > 0.35 ? P.violetLight(px, py, pz) : P.violet(px, py, pz), 'glaze');
        }
      }
    }
  }

  // Luminous bursting spore core glowing fiercely inside the recessed top pore crater (>= 2 vox wide!)
  const poreR = Math.max(2.1, rX * 0.38);
  g.ellipsoid(topX, bulbCy + Math.round(rY * 0.52), topZ, poreR, Math.max(1.8, rY * 0.22), poreR, P.glowAcidCore, 'emissive_rune');
  g.ellipsoid(topX, bulbCy + Math.round(rY * 0.66), topZ, Math.max(1.4, poreR * 0.62), 1.4, Math.max(1.4, poreR * 0.62), P.glowAcid, 'emissive_rune');

  // Raised glowing blister pustules around upper shoulder
  const wartCount = Math.max(3, Math.round(rX * 0.55));
  for (let w = 0; w < wartCount; w += 1) {
    const a = (w / wartCount) * Math.PI * 2 + seed * 0.4;
    const elev = 0.28 + hash2(w, seed, 7) * 0.36;
    const cr = Math.sqrt(Math.max(0, 1 - elev * elev));
    const wx = Math.round(topX + Math.cos(a) * rX * cr * 0.96);
    const wy = Math.round(bulbCy + rY * elev);
    const wz = Math.round(topZ + Math.sin(a) * rZ * cr * 0.96);
    const useViolet = w % 2 === 0;
    g.ellipsoid(wx, wy, wz, 1.5, 1.4, 1.5, useViolet ? P.glowViolet : P.glowAcid, 'emissive_rune');
  }
}

/**
 * 3. `trp_mistfen_poison_spore_bulb_cluster` (~1.8m x 1.7m x 1.35m)
 * Swollen mottled bog-moss & luminous toxic chartreuse-violet spore puffballs
 * nestled in gnarled marsh roots ready to rupture (`mistfen_willow_mire`).
 */
export function buildMistfenPoisonSporeBulbCluster(ctx = {}) {
  const id = 'trp_mistfen_poison_spore_bulb_cluster';
  const spec = TRAPS_B_SPECS[id];
  const VS = spec.voxelSizeMeters;
  // ~72 x 54 x 68 -> 1.80m x 1.35m x 1.70m
  const g = new VoxelCraftGrid(76, 64, 72, {
    voxelSizeMeters: VS,
    materialKeys: [...spec.materialKeys],
  });

  const P = {
    peat: paint('plaster', 0x332b24, { plane: 'xz', variance: 0.13 }),
    peatDark: paint('plaster', 0x241f1b, { plane: 'xz', variance: 0.11 }),
    stone: paint('ashlar', 0x4c524d, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.12 }),
    moss: paint('fur', 0x3b5928, { variance: 0.14 }),
    mossLight: paint('fur', 0x5c7a32, { variance: 0.13 }),
    mossDark: paint('fur', 0x293e1e, { variance: 0.11 }),
    reed: paint('thatch', 0x7b7540, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.12 }),
    root: paint('timber', 0x473425, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    rootDark: paint('timber', 0x2d2118, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.11 }),
    stalk: paint('scale', 0x625e42, { variance: 0.12 }),
    calyx: paint('scale', 0x422a4e, { variance: 0.11 }),
    chartreuse: paint('glaze', 0x86c428, { variance: 0.13 }),
    violet: paint('glaze', 0x5a286e, { variance: 0.12 }),
    violetLight: paint('glaze', 0x7b3a94, { variance: 0.12 }),
    glowAcid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xaaf032 : 0xd4f258,
    glowAcidCore: () => 0xe6f28a,
    glowViolet: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa64ce8 : 0xd488f2,
  };

  const cx = 38;
  const cz = 36;

  // 1. Irregular organic peat-bog root hummock (dry solid soil, zero fluid keys!)
  for (let z = 3; z <= 68; z += 1) {
    for (let x = 3; x <= 72; x += 1) {
      const nx = (x - cx) / 34.5;
      const nz = (z - cz) / 32.0;
      const warp = Math.sin(x * 0.18 + z * 0.14) * 0.09 + Math.cos(x * 0.25 - z * 0.17) * 0.07;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 0.96) continue;
      const moundH = Math.max(1, Math.round((1 - d * 0.9) * 8.5 + hash2(x, z, 23) * 1.5));
      for (let y = 0; y <= moundH; y += 1) {
        if (y === 0) {
          g.set(x, y, z, P.peatDark(x, y, z), 'soil');
        } else if (y === moundH && (d > 0.35 || hash2(x, z, 53) > 0.38)) {
          // Mottled lush bog-moss blanket crowning the hummock
          const mf = hash2(x, z, 67) > 0.58 ? P.mossLight : d > 0.72 ? P.mossDark : P.moss;
          g.set(x, y, z, mf(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, P.peat(x, y, z), 'soil');
        }
      }
    }
  }

  // Sunken mossy fen boulders wedging the outer banks
  drawRockMound(g, cx - 26, 2, cz - 14, 5.2, 4.2, 4.6, P.stone, { matKey: 'stone', topFn: P.moss, topMat: 'foliage', seed: 13 });
  drawRockMound(g, cx + 25, 2, cz + 15, 5.0, 3.8, 4.5, P.stone, { matKey: 'stone', topFn: P.mossLight, topMat: 'foliage', seed: 29 });
  drawRockMound(g, cx - 18, 2, cz + 23, 4.5, 3.4, 4.0, P.stone, { matKey: 'stone', topFn: P.mossDark, topMat: 'foliage', seed: 41 });

  // 2. Five gnarled twisting willow-mire roots arching across the hummock & clasping bulbs
  const rootArcs = [
    [[cx - 31, 0, cz - 6], [cx - 22, 10, cz - 8], [cx - 10, 14, cz - 4], [cx - 2, 7, cz]],
    [[cx + 30, 0, cz - 12], [cx + 21, 11, cz - 10], [cx + 11, 13, cz - 3], [cx + 4, 8, cz - 1]],
    [[cx - 22, 0, cz + 22], [cx - 15, 11, cz + 14], [cx - 7, 13, cz + 6], [cx - 1, 8, cz + 2]],
    [[cx + 20, 0, cz + 24], [cx + 14, 9, cz + 14], [cx + 8, 12, cz + 6], [cx + 3, 7, cz + 1]],
    [[cx + 2, 0, cz - 27], [cx - 2, 11, cz - 18], [cx + 1, 14, cz - 8], [cx, 8, cz - 2]],
  ];
  for (let i = 0; i < rootArcs.length; i += 1) {
    const [p0, p1, p2, p3] = rootArcs[i];
    drawBoneCurve(g, [
      [p0[0], p0[1], p0[2], 2.5],
      [p1[0], p1[1], p1[2], 3.0],
      [p2[0], p2[1], p2[2], 2.6],
      [p3[0], p3[1], p3[2], 2.0],
    ], i % 2 === 0 ? P.root : P.rootDark, P.root, 'timber');
    // Root anchor buttress down to y = 0
    drawThickSeg(g, [p0[0], 0, p0[2]], [p1[0], p1[1] - 2, p1[2]], 2.4, 1.8, P.rootDark, 'timber');
  }

  // 3. Five swollen toxic puffball bulbs (wider pear proportions reaching ~1.30m peak!)
  drawSporeBulb(g, cx, 7, cz, 19, 13.8, 13.5, 13.0, 0.8, -0.5, P, 19);          // hero central (~1.30m peak!)
  drawSporeBulb(g, cx - 16, 5, cz + 5, 13, 9.8, 9.6, 9.4, -3.2, 1.8, P, 31);     // left leaning
  drawSporeBulb(g, cx + 15, 5, cz - 4, 11, 9.0, 8.8, 8.8, 3.4, -1.6, P, 47);     // right leaning
  drawSporeBulb(g, cx + 9, 4, cz + 14, 8, 6.8, 6.5, 6.6, 2.2, 2.4, P, 59);       // front-right juvenile
  drawSporeBulb(g, cx - 7, 4, cz - 14, 7, 6.5, 6.3, 6.4, -1.8, -2.2, P, 73);     // rear-left juvenile

  // 4. Drooping fen moss skirts, splayed marsh ferns & dried cattail sedge clumps (2-vox thick for LOD1!)
  const reedClumps = [
    [cx - 24, cz + 8, 17, -4, 3],
    [cx - 21, cz + 11, 14, -2, 4],
    [cx + 24, cz + 2, 18, 4, 2],
    [cx + 22, cz - 15, 16, 3, -3],
    [cx - 12, cz - 23, 15, -2, -4],
    [cx + 15, cz + 20, 14, 3, 3],
  ];
  for (const [rx, rz, rh, lx, lz] of reedClumps) {
    drawThickSeg(g, [rx, 1, rz], [rx + lx, rh, rz + lz], 1.15, 0.85, P.mossDark, 'foliage');
    // Dried marsh reed seedhead tip
    g.ellipsoid(rx + lx, rh + 1, rz + lz, 1.3, 2.3, 1.3, P.reed, 'thatch');
  }
  // Cushion moss pads draping across root arches
  const mossPads = [
    [cx - 19, 10, cz - 7, 4.2, 2.4, 3.6],
    [cx + 18, 10, cz - 9, 3.8, 2.2, 3.4],
    [cx - 12, 9, cz + 13, 3.6, 2.1, 3.2],
    [cx + 13, 8, cz + 10, 3.4, 2.0, 3.1],
  ];
  for (const [mx, my, mz, mrx, mry, mrz] of mossPads) {
    g.ellipsoid(mx, my, mz, mrx, mry, mrz, P.mossLight, 'foliage');
  }

  void drawBeam;
  void hash3;

  const handle = finishTrap(id, g, ctx, {
    targetCamp: 'mistfen_willow_mire',
    elementalFamily: 'poison_spore',
    interactionSockets: spec.interactionSockets,
  });
  return handle;
}

/**
 * 4. `trp_kobold_tripwire_rockfall_frame` (~2.2m x 1.8m x 2.6m)
 * Rickety shored-timber trap gantry suspending a heavy lashed-rope boulder net
 * above a taut ground tripwire & brass warning bell (`kobold_candle_warren`).
 */
export function buildKoboldTripwireRockfallFrame(ctx = {}) {
  const id = 'trp_kobold_tripwire_rockfall_frame';
  const spec = TRAPS_B_SPECS[id];
  const VS = spec.voxelSizeMeters;
  // ~70 x 83 x 58 -> 2.19m x 2.59m x 1.81m
  const g = new VoxelCraftGrid(74, 86, 62, {
    voxelSizeMeters: VS,
    materialKeys: [...spec.materialKeys],
  });

  const P = {
    soil: paint('plaster', 0x45382e, { plane: 'xz', variance: 0.12 }),
    soilEdge: paint('plaster', 0x332a23, { plane: 'xz', variance: 0.11 }),
    stone: paint('ashlar', 0x6f6c66, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.13 }),
    stoneDark: paint('ashlar', 0x4c4a46, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.12 }),
    stoneQuartz: paint('ashlar', 0x9b9486, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.10 }),
    timber: paint('timber', 0x6f4a2b, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.12 }),
    timberZY: paint('timber', 0x5c3c22, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.11 }),
    timberDark: paint('timber', 0x3f2918, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
    endgrain: paint('endgrain', 0xbc915a, { variance: 0.10 }),
    rope: paint('thatch', 0xbca064, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeDark: paint('thatch', 0x876c3e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    iron: paint('metal', 0x363b44, { variance: 0.09 }),
    brass: paint('metal', 0xd6a43e, { variance: 0.09 }),
    brassDark: paint('metal', 0x9b7224, { variance: 0.09 }),
    ragRed: paint('silk', 0xa62e22, { variance: 0.10 }),
    ragOchre: paint('silk', 0xc28a2e, { variance: 0.10 }),
    candleFlame: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf29622 : 0xf2d85a,
    candleCore: () => 0xf2ea96,
  };

  const cx = 37;
  const cz = 31;

  // 1. Compact cavern dirt & gravel anchor apron (y = 0..2) uniting all A-frame feet & tripwire stakes
  for (let z = 3; z <= 58; z += 1) {
    for (let x = 2; x <= 71; x += 1) {
      const nx = (x - cx) / 34.5;
      const nz = (z - cz) / 27.0;
      const warp = Math.sin(x * 0.16 + z * 0.12) * 0.06 + Math.cos(x * 0.22 - z * 0.15) * 0.05;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 0.96) continue;
      // Leave open killing corridor slightly flattened across center Z
      const h = d < 0.72 ? 2 : 1;
      for (let y = 0; y <= h; y += 1) {
        g.set(x, y, z, d > 0.8 ? P.soilEdge(x, y, z) : P.soil(x, y, z), 'soil');
      }
    }
  }

  // Heavy anchor sill logs running front-to-back beneath left & right A-frames
  const leftX = 12;
  const rightX = 62;
  g.box(leftX - 3, 2, 11, leftX + 3, 5, 51, P.timberZY, 'timber');
  g.box(rightX - 3, 2, 11, rightX + 3, 5, 51, P.timberZY, 'timber');
  // Sawn endgrain sill faces
  g.box(leftX - 2, 2, 11, leftX + 2, 5, 11, P.endgrain, 'endgrain');
  g.box(leftX - 2, 2, 51, leftX + 2, 5, 51, P.endgrain, 'endgrain');
  g.box(rightX - 2, 2, 11, rightX + 2, 5, 11, P.endgrain, 'endgrain');
  g.box(rightX - 2, 2, 51, rightX + 2, 5, 51, P.endgrain, 'endgrain');

  // Anchor rubble boulder piles pinning down all 4 gantry corners
  drawRockMound(g, leftX - 4, 2, 14, 4.6, 3.8, 4.2, P.stoneDark, { matKey: 'stone', seed: 11 });
  drawRockMound(g, leftX - 4, 2, 47, 4.4, 3.5, 4.0, P.stone, { matKey: 'stone', seed: 17 });
  drawRockMound(g, rightX + 4, 2, 14, 4.8, 3.9, 4.3, P.stone, { matKey: 'stone', seed: 23 });
  drawRockMound(g, rightX + 4, 2, 47, 4.5, 3.6, 4.1, P.stoneDark, { matKey: 'stone', seed: 31 });

  // 2. Rickety shored-timber A-frame gantry towers (leaning subtly inward like mine shoring)
  const beamY = 74;
  // Left A-frame front/rear legs converging near top ridge
  drawThickSeg(g, [leftX, 3, 14], [leftX + 5, beamY + 6, 29], 2.5, 2.0, P.timber, 'timber');
  drawThickSeg(g, [leftX, 3, 47], [leftX + 5, beamY + 6, 33], 2.5, 2.0, P.timberZY, 'timber');
  // Left horizontal mid-tie brace + bolted iron strap
  drawThickSeg(g, [leftX + 2, 34, 20], [leftX + 2, 34, 41], 1.7, 1.7, P.timberDark, 'timber');
  // Right A-frame front/rear legs
  drawThickSeg(g, [rightX, 3, 14], [rightX - 5, beamY + 6, 29], 2.5, 2.0, P.timber, 'timber');
  drawThickSeg(g, [rightX, 3, 47], [rightX - 5, beamY + 6, 33], 2.5, 2.0, P.timberZY, 'timber');
  // Right horizontal mid-tie brace
  drawThickSeg(g, [rightX - 2, 34, 20], [rightX - 2, 34, 41], 1.7, 1.7, P.timberDark, 'timber');

  // Heavy slightly crooked overhead main cross-ridge beam spanning towers + protruding endgrain tips
  drawThickSeg(g, [5, beamY, cz], [69, beamY + 2, cz], 2.6, 2.5, P.timber, 'timber');
  g.ellipsoid(5, beamY, cz, 1.1, 2.4, 2.4, P.endgrain, 'endgrain');
  g.ellipsoid(69, beamY + 2, cz, 1.1, 2.4, 2.4, P.endgrain, 'endgrain');
  // Secondary parallel stabilizer cross-beam slightly above/behind main ridge
  drawThickSeg(g, [13, beamY + 6, cz - 4], [61, beamY + 6, cz - 4], 1.8, 1.8, P.timberDark, 'timber');

  // Diagonal shoring knee-braces tying both A-frames to the overhead ridge beam
  drawThickSeg(g, [leftX + 4, 54, cz], [leftX + 14, beamY + 1, cz], 1.6, 1.5, P.timberDark, 'timber');
  drawThickSeg(g, [rightX - 4, 54, cz], [rightX - 14, beamY + 1, cz], 1.6, 1.5, P.timberDark, 'timber');

  // Iron bolted joint gusset straps on gantry apexes
  g.box(leftX + 2, beamY - 3, cz - 4, leftX + 8, beamY + 5, cz + 4, P.iron, 'iron');
  g.box(rightX - 8, beamY - 2, cz - 4, rightX - 2, beamY + 6, cz + 4, P.iron, 'iron');

  // Timber & iron overhead pulley block mounted directly under ridge beam center
  g.box(cx - 3, beamY - 7, cz - 3, cx + 3, beamY - 1, cz + 3, P.iron, 'iron');
  g.ellipsoid(cx, beamY - 5, cz, 1.4, 3.2, 3.2, P.brass, 'brass');

  // 3. Heavy suspended jagged boulder cluster (~1.2m W x 0.78m H) hanging in lethal drop throat (y = 44..64)
  const bY = 53;
  drawRockMound(g, cx, bY, cz, 13.5, 9.8, 10.5, P.stone, { matKey: 'stone', seed: 61 });
  drawRockMound(g, cx - 7, bY - 2, cz + 2, 7.2, 6.2, 6.8, P.stoneDark, { matKey: 'stone', seed: 67 });
  drawRockMound(g, cx + 7, bY - 1, cz - 2, 7.5, 6.4, 6.5, P.stoneQuartz, { matKey: 'stone', seed: 71 });
  drawRockMound(g, cx + 1, bY + 5, cz + 1, 8.0, 5.5, 6.5, P.stone, { matKey: 'stone', seed: 79 });

  // Darker contrasting hemp cargo net (3 main U-straps + 2 belly rings) letting pale grey boulder faces shine!
  const gatherTop = [cx, 66, cz];
  const strapOffsets = [-8, 0, 8];
  for (const ox of strapOffsets) {
    const uPts = [
      gatherTop,
      [cx + ox, 63, cz + 6],
      [cx + ox, 54, cz + 10],
      [cx + ox * 0.85, 45, cz + 6],
      [cx + ox * 0.75, 43, cz],
      [cx + ox * 0.85, 45, cz - 6],
      [cx + ox, 54, cz - 10],
      [cx + ox, 63, cz - 6],
      gatherTop,
    ];
    for (let i = 0; i < uPts.length - 1; i += 1) {
      drawThickSeg(g, uPts[i], uPts[i + 1], 1.05, 1.05, P.ropeDark, 'thatch');
    }
  }
  // Horizontal belly net rings wrapping boulder waist (welded solid into stone face at LOD1!)
  for (const wy of [47, 56]) {
    const rNetX = wy === 47 ? 11.4 : 13.0;
    const rNetZ = wy === 47 ? 8.8 : 10.0;
    const ringPts = [];
    for (let s = 0; s <= 24; s += 1) {
      const a = (s / 24) * Math.PI * 2;
      ringPts.push([Math.round(cx + Math.cos(a) * rNetX), wy, Math.round(cz + Math.sin(a) * rNetZ)]);
    }
    strand(g, ringPts, P.ropeDark, 1.05, 'thatch');
  }
  // Thick main suspension hawser from boulder gathering knot up into center iron pulley block!
  drawThickSeg(g, gatherTop, [cx, beamY - 2, cz], 1.5, 1.5, P.rope, 'thatch');

  // 4. Release hawser running over right pulley peg straight down to the ground tripwire trigger!
  drawThickSeg(g, [cx, beamY - 1, cz], [rightX - 5, beamY + 1, cz + 2], 1.2, 1.2, P.rope, 'thatch');
  // Guide pulley bracket on right post
  g.box(rightX - 9, beamY - 2, cz, rightX - 4, beamY + 2, cz + 4, P.iron, 'iron');
  drawThickSeg(g, [rightX - 5, beamY, cz + 3], [rightX - 3, 38, cz + 12], 1.15, 1.15, P.rope, 'thatch');
  drawThickSeg(g, [rightX - 3, 38, cz + 12], [rightX - 3, 12, cz + 16], 1.15, 1.15, P.rope, 'thatch');

  // 5. Front wooden tripwire anchor stakes + taut ground tripwire spanning the lethal corridor!
  const wireZ = 47;
  const stakeLX = leftX + 2;
  const stakeRX = rightX - 2;
  // Tripwire stakes driven cleanly through sills to y = 0
  drawThickSeg(g, [stakeLX, 0, wireZ], [stakeLX, 15, wireZ], 1.7, 1.4, P.timberDark, 'timber');
  drawThickSeg(g, [stakeRX, 0, wireZ], [stakeRX, 15, wireZ], 1.7, 1.4, P.timberDark, 'timber');
  g.box(stakeLX - 1, 9, wireZ - 1, stakeLX + 1, 11, wireZ + 1, P.iron, 'iron');
  g.box(stakeRX - 1, 9, wireZ - 1, stakeRX + 1, 11, wireZ + 1, P.iron, 'iron');
  // Iron trigger latch pin + rope tie linking right release hawser straight to tripwire stake
  drawThickSeg(g, [rightX - 3, 12, cz + 16], [stakeRX, 10, wireZ], 1.1, 1.1, P.rope, 'thatch');
  // Taut low ground tripwire across the entire killing throat (2 vox thick at y = 9..10 for LOD1!)
  g.box(stakeLX, 9, wireZ, stakeRX, 10, wireZ + 1, P.rope, 'thatch');
  // Small bright crimson warning knots dangling from center of tripwire (clear gameplay tell!)
  g.box(cx - 1, 7, wireZ, cx + 1, 10, wireZ + 1, P.ragRed, 'fabric');

  // 6. Gleaming cast-brass warning bell mounted solidly on the right A-frame post beside release line!
  const bellX = rightX - 7;
  const bellY = 39;
  const bellZ = cz + 11;
  drawThickSeg(g, [rightX - 2, 41, cz + 11], [bellX, 42, bellZ], 1.3, 1.3, P.iron, 'iron');
  g.box(bellX - 2, 40, bellZ - 2, bellX + 2, 43, bellZ + 2, P.iron, 'iron');
  // Flared brass bell skirt (thickened shell for crisp LOD1 gleaming silhouette!)
  for (let dy = 0; dy <= 7; dy += 1) {
    const t = dy / 7;
    const br = 2.0 + t * t * 2.8;
    const ir = Math.ceil(br);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= br + 0.15 && (dy <= 1 || d >= br - 1.4)) {
          g.set(bellX + dx, bellY - dy, bellZ + dz, dy === 7 ? P.brassDark(bellX + dx, bellY - dy, bellZ + dz) : P.brass(bellX + dx, bellY - dy, bellZ + dz), 'brass');
        }
      }
    }
  }
  // Internal brass clapper rod welded down from bell crown (6-connected!)
  g.box(bellX, bellY - 8, bellZ, bellX + 1, bellY - 1, bellZ + 1, P.iron, 'iron');
  g.ellipsoid(bellX, bellY - 8, bellZ, 1.4, 1.4, 1.4, P.brassDark, 'brass');

  // 7. Kobold tallow candle stub in iron sconce on left front post + ragged danger banner!
  const sconceX = leftX + 7;
  const sconceZ = 42;
  drawThickSeg(g, [leftX + 1, 29, 43], [sconceX, 29, sconceZ], 1.2, 1.2, P.iron, 'iron');
  g.box(sconceX - 2, 28, sconceZ - 2, sconceX + 2, 30, sconceZ + 2, P.iron, 'iron');
  // Pale tallow candle shaft + glowing amber-gold flame (>= 2 vox wide for LOD1!)
  g.box(sconceX - 1, 31, sconceZ - 1, sconceX + 1, 36, sconceZ + 1, P.stoneQuartz, 'stone');
  g.ellipsoid(sconceX, 39, sconceZ, 1.9, 2.5, 1.9, P.candleFlame, 'emissive_rune');
  g.set(sconceX, 39, sconceZ, P.candleCore(), 'emissive_rune');

  // Tattered red-and-ochre kobold warning streamer hanging off left upper bracket
  g.box(leftX - 1, 56, 36, leftX + 4, 60, 41, P.ragRed, 'fabric');
  strand(g, [[leftX + 1, 57, 40], [leftX + 1, 50, 44], [leftX, 44, 46]], P.ragRed, 1.0, 'fabric');
  strand(g, [[leftX + 2, 57, 40], [leftX + 2, 51, 43], [leftX + 1, 46, 45]], P.ragOchre, 0.85, 'fabric');

  void hash3;

  const handle = finishTrap(id, g, ctx, {
    targetCamp: 'kobold_candle_warren',
    elementalFamily: 'physical_crush',
    interactionSockets: spec.interactionSockets,
  });
  return handle;
}

/**
 * 5. `trp_cinder_magma_vent_geyser_crack` (~2.2m x 2.0m x 1.1m)
 * Fractured jagged volcanic scoria crater-vent radiating glowing molten-amber fissure
 * veins (`emissive_rune`, zero fluid keys) ringed by sulfur-crusted basalt teeth
 * (`cinder_charred_thicket`).
 */
export function buildCinderMagmaVentGeyserCrack(ctx = {}) {
  const id = 'trp_cinder_magma_vent_geyser_crack';
  const spec = TRAPS_B_SPECS[id];
  const VS = spec.voxelSizeMeters;
  // ~70 x 35 x 64 -> 2.19m x 1.09m x 2.00m
  const g = new VoxelCraftGrid(74, 40, 68, {
    voxelSizeMeters: VS,
    materialKeys: [...spec.materialKeys],
  });

  const P = {
    ash: paint('plaster', 0x342f31, { plane: 'xz', variance: 0.12 }),
    ashDark: paint('plaster', 0x221f22, { plane: 'xz', variance: 0.10 }),
    scoria: paint('ashlar', 0x454046, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.14 }),
    scoriaRust: paint('ashlar', 0x62372e, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.13 }),
    basalt: paint('ashlar', 0x36363e, { plane: 'zy', courseH: 5, blockW: 6, variance: 0.11 }),
    basaltEdge: paint('ashlar', 0x5c5b66, { plane: 'xy', courseH: 4, blockW: 5, variance: 0.11 }),
    sulfur: paint('plaster', 0xdcc536, { plane: 'xy', variance: 0.12 }),
    sulfurPale: paint('plaster', 0xeadf92, { plane: 'xz', variance: 0.11 }),
    sulfurDark: paint('plaster', 0xa68e22, { plane: 'xy', variance: 0.11 }),
    charWood: paint('timber', 0x302622, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.12 }),
    glowCore: () => 0xf2ee9e,
    glowAmber: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf2a422 : 0xf2c842,
    glowDeep: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd94c14 : 0xf0781a,
  };

  const cx = 37;
  const cz = 34;

  // 5 jagged radial fissure angles cracking outward from the central vent mouth
  const crackAngles = [0.22, 1.48, 2.74, 4.05, 5.28];

  function fissureDistance(x, z) {
    const dx = x - cx;
    const dz = z - cz;
    const dist = Math.hypot(dx, dz);
    if (dist < 1) return { minF: 0, reach: 1 };
    const ang = Math.atan2(dz, dx);
    let minF = 999;
    let bestReach = 1;
    for (let i = 0; i < crackAngles.length; i += 1) {
      const len = 24 + (i % 2) * 5 + Math.sin(i * 2.1) * 2;
      if (dist > len) continue;
      // Jagged zigzag bend along each fissure ray
      const zig = Math.sin(dist * 0.34 + i * 2.7) * 0.08 + Math.cos(dist * 0.19 - i) * 0.05;
      let da = ang - (crackAngles[i] + zig);
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      const perp = Math.abs(Math.sin(da)) * dist;
      const halfW = (1 - dist / len) * 2.6 + 0.85;
      const score = perp - halfW;
      if (score < minF) {
        minF = score;
        bestReach = Math.max(0, 1 - dist / len);
      }
    }
    return { minF, reach: bestReach };
  }

  // 1. Fractured volcanic scoria crater dome & radiating molten-amber fissure veins (y = 0..22)
  for (let z = 2; z <= 65; z += 1) {
    for (let x = 2; x <= 71; x += 1) {
      const nx = (x - cx) / 34.0;
      const nz = (z - cz) / 30.5;
      const ang = Math.atan2(nz, nx);
      const warp = Math.sin(ang * 5 + 0.5) * 0.08 + Math.cos(ang * 3 - 0.8) * 0.06;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 0.96) continue;

      const radVox = Math.hypot(x - cx, z - cz);
      const { minF, reach } = fissureDistance(x, z);
      const isFissure = minF < 0.0;
      const isFissureRim = minF >= 0.0 && minF < 1.65 && reach > 0.1;

      // Crater profile: deep sunken throat inside r < 9, rising sharp rim around d = 0.34..0.52, sloping apron outside
      let h;
      if (radVox < 9.5) {
        h = 5 + Math.round((radVox / 9.5) * 4);
      } else if (d < 0.45) {
        const t = (radVox - 9.5) / 6.5;
        h = Math.round(10 + Math.min(1, t) * 10 + hash2(x, z, 19) * 3.2);
      } else {
        const t = Math.max(0, 1 - (d - 0.45) / 0.51);
        h = Math.max(1, Math.round(1 + t * t * 14 + hash2(x, z, 31) * 2.5));
      }

      // Carve deep glowing cracks along the 5 radial fissures
      if (isFissure && radVox >= 8.5) {
        h = Math.max(2, h - 4);
      }

      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, P.ashDark(x, y, z), 'soil');
        } else if (radVox < 9.0 && y >= h - 1) {
          // Central incandescent throat floor (molten-amber emissive_rune, zero static fluid!)
          const col = radVox < 4.5 ? P.glowCore() : radVox < 7.2 ? P.glowAmber(x, y, z) : P.glowDeep(x, y, z);
          g.set(x, y, z, col, 'emissive_rune');
        } else if (isFissure && y >= h - 1) {
          // Radiating glowing crack floor (brighter near throat, ember-orange toward outer tip!)
          const col = reach > 0.65 && minF < -0.9 ? P.glowCore() : reach > 0.35 ? P.glowAmber(x, y, z) : P.glowDeep(x, y, z);
          g.set(x, y, z, col, 'emissive_rune');
        } else if (d > 0.72 && y <= 2) {
          g.set(x, y, z, P.ash(x, y, z), 'soil');
        } else if (isFissureRim && y >= h - 1) {
          // Sulfur-yellow & heat-oxidized rust lip bordering the glowing fissures
          const col = hash2(x, z, 77) > 0.42 ? P.sulfur(x, y, z) : P.scoriaRust(x, y, z);
          g.set(x, y, z, col, hash2(x, z, 77) > 0.42 ? 'plaster' : 'stone');
        } else if (y === h && d > 0.3 && d < 0.62 && hash2(x, z, 83) > 0.68) {
          // Condensation rings of yellow sulfur dust across crater shoulders
          g.set(x, y, z, hash2(x, z, 91) > 0.5 ? P.sulfurPale(x, y, z) : P.sulfur(x, y, z), 'plaster');
        } else {
          g.set(x, y, z, hash2(x, z, y * 7 + 13) > 0.62 ? P.scoriaRust(x, y, z) : P.scoria(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Ring of 9 sharp jagged outward-flaring tapered basalt rim teeth (peak ~1.12m / y = 35!)
  const teeth = [
    { a: 0.78, r: 12.8, h: 31, rad: 4.9, tilt: 2.3 },
    { a: 1.05, r: 15.0, h: 22, rad: 3.8, tilt: 1.9 },
    { a: 1.98, r: 13.0, h: 35, rad: 5.2, tilt: 2.6 }, // tallest razor fang (~1.12m!)
    { a: 2.38, r: 14.8, h: 21, rad: 3.7, tilt: 2.1 },
    { a: 3.22, r: 13.2, h: 29, rad: 4.7, tilt: 2.4 },
    { a: 3.66, r: 14.6, h: 20, rad: 3.6, tilt: 1.9 },
    { a: 4.55, r: 13.0, h: 33, rad: 5.0, tilt: 2.5 },
    { a: 4.92, r: 15.0, h: 22, rad: 3.7, tilt: 2.0 },
    { a: 5.82, r: 13.4, h: 28, rad: 4.5, tilt: 2.3 },
  ];
  for (let i = 0; i < teeth.length; i += 1) {
    const t = teeth[i];
    const bx = Math.round(cx + Math.cos(t.a) * t.r);
    const bz = Math.round(cz + Math.sin(t.a) * t.r);
    const slX = Math.cos(t.a) * t.tilt * 2.8;
    const slZ = Math.sin(t.a) * t.tilt * 2.8;
    // Strong hexagonal taper from broad scoria root up to sharp chiseled basalt fang tip!
    for (let y = 2; y <= t.h; y += 1) {
      const k = (y - 2) / Math.max(1, t.h - 2);
      const curR = Math.max(1.15, t.rad * (1 - k * 0.78));
      const ox = slX * Math.pow(k, 1.15);
      const oz = slZ * Math.pow(k, 1.15);
      const ir = Math.ceil(curR + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const hexD = Math.max(ax * 0.866 + az * 0.5, az);
          if (hexD <= curR) {
            const px = Math.round(bx + ox + dx);
            const pz = Math.round(bz + oz + dz);
            if (!g.inBounds(px, y, pz)) continue;
            const isRidge = k > 0.65 || (hexD > curR - 1.1 && Math.cos(t.a) * dx + Math.sin(t.a) * dz < 0);
            g.set(px, y, pz, (isRidge ? P.basaltEdge : P.basalt)(px, y, pz), 'ashlar');
          }
        }
      }
    }
    // Crisp sulfur-yellow fumarole crust deposits clinging smoothly around outer base & mid-ridge
    const sx = Math.round(bx + Math.cos(t.a) * (t.rad * 0.65));
    const sz = Math.round(bz + Math.sin(t.a) * (t.rad * 0.65));
    g.ellipsoid(sx, Math.round(t.h * 0.44), sz, 2.8, 3.2, 2.8, i % 2 === 0 ? P.sulfur : P.sulfurPale, 'plaster');
    // Glowing reflected heat rim along lower inner face of basalt tooth facing throat
    const inX = Math.round(bx - Math.cos(t.a) * (t.rad * 0.58));
    const inZ = Math.round(bz - Math.sin(t.a) * (t.rad * 0.58));
    g.ellipsoid(inX, 11, inZ, 2.0, 3.0, 2.0, P.glowDeep, 'emissive_rune');
  }

  // 3. Solid central pressurized glowing geyser-core blister rising slightly from throat floor (6-connected!)
  g.ellipsoid(cx, 7, cz, 6.2, 4.2, 5.8, P.glowDeep, 'emissive_rune');
  g.ellipsoid(cx, 9, cz, 4.0, 3.6, 3.8, P.glowAmber, 'emissive_rune');
  g.ellipsoid(cx, 12, cz, 2.2, 2.5, 2.1, P.glowCore, 'emissive_rune');
  // Jagged volcanic slag bridges/island crusts floating solidly atop outer throat lip
  drawRockMound(g, cx + 6, 9, cz - 5, 3.2, 2.4, 2.9, P.scoria, { matKey: 'stone', seed: 101 });
  drawRockMound(g, cx - 6, 9, cz + 4, 3.0, 2.2, 2.8, P.scoria, { matKey: 'stone', seed: 109 });

  // 4. Two half-charred deadwood thicket snags leaning away on opposite apron edges (`cinder_charred_thicket`)
  drawThickSeg(g, [cx - 25, 1, cz + 14], [cx - 30, 18, cz + 18], 2.2, 1.35, P.charWood, 'timber');
  drawThickSeg(g, [cx - 27, 10, cz + 15], [cx - 24, 15, cz + 21], 1.45, 1.15, P.charWood, 'timber');
  // Ember scorch streak facing inward toward crater heat
  g.box(cx - 24, 4, cz + 13, cx - 23, 8, cz + 14, P.glowDeep, 'emissive_rune');

  drawThickSeg(g, [cx + 24, 1, cz - 14], [cx + 29, 16, cz - 17], 2.1, 1.35, P.charWood, 'timber');
  drawThickSeg(g, [cx + 26, 9, cz - 15], [cx + 23, 14, cz - 20], 1.45, 1.15, P.charWood, 'timber');
  g.box(cx + 23, 4, cz - 14, cx + 24, 7, cz - 13, P.glowDeep, 'emissive_rune');

  void hash3;

  const handle = finishTrap(id, g, ctx, {
    targetCamp: 'cinder_charred_thicket',
    elementalFamily: 'thermal_geyser',
    interactionSockets: spec.interactionSockets,
  });
  return handle;
}

export const TRAPS_B_BUILDERS = Object.freeze({
  trp_mistfen_poison_spore_bulb_cluster: buildMistfenPoisonSporeBulbCluster,
  trp_kobold_tripwire_rockfall_frame: buildKoboldTripwireRockfallFrame,
  trp_cinder_magma_vent_geyser_crack: buildCinderMagmaVentGeyserCrack,
});
