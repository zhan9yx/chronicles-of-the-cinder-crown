/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/dng_dlv_cinder_forge_relic_pedestal.js
 * Stepped blackened-granite ancient relic dais (~3.4m x 3.4m x 3.8m) with four massive curved
 * bronze claw-buttresses cradling an ornate brass-caged glowing ember-crown reliquary lantern.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'dng_dlv_cinder_forge_relic_pedestal';
export const VOXEL_SIZE = 0.05;

const DIM_X = 80;
const DIM_Y = 88;
const DIM_Z = 80;
const CX = 40;
const CZ = 40;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
  'soil',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_relic_crown_altar',
    kind: 'altar',
    label: 'Commune With Ember-Crown Reliquary',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 46, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 36), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_relic_rune_dais',
    kind: 'clue',
    label: 'Read Inlaid Ember-Rune Dais Ring',
    approachLocal: Object.freeze({ position: toLocal(CX + 32, 0, CZ), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 22, 14, CZ), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 34, 0, CZ), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'reliquary_altar_port',
      kind: 'clue',
      socket: 'sock_relic_crown_altar',
      at: Object.freeze([0, 2.3, 0.5]),
    }),
    Object.freeze({
      id: 'dais_rune_clue',
      kind: 'clue',
      socket: 'sock_relic_rune_dais',
      at: Object.freeze([1.1, 0.7, 0]),
    }),
  ]),
});

function hash2(x, z, seed = 821) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    graniteXY: paint('ashlar', 0x242833, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 }),
    graniteXZ: paint('ashlar', 0x313745, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 }),
    obsidian: paint('ashlar', 0x171a22, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    soil: paint('plaster', 0x332b27, { plane: 'xz', variance: 0.12 }),
    iron: paint('metal', 0x303642, { variance: 0.09 }),
    forged: paint('metal', 0x5c6678, { variance: 0.08 }),
    bronze: paint('metal', 0x9b6e32, { variance: 0.09 }),
    bronzeBright: paint('metal', 0xd6a047, { variance: 0.07 }),
    goldFiligree: paint('metal', 0xebc265, { variance: 0.06 }),
  };

  // 1. Three-tier stepped octagonal blackened-granite relic dais (~3.4m x 3.4m, y = 0..22)
  const tiers = [
    { y0: 0, y1: 6, r: 33.5 },
    { y0: 7, y1: 13, r: 25.5 },
    { y0: 14, y1: 21, r: 17.5 },
  ];

  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y += 1) {
      const r = y === tier.y1 ? tier.r - 0.5 : tier.r;
      for (let z = CZ - 34; z <= CZ + 34; z += 1) {
        for (let x = CX - 34; x <= CX + 34; x += 1) {
          const dx = Math.abs(x - CX);
          const dz = Math.abs(z - CZ);
          if (dx > r || dz > r || dx + dz > r * 1.42) continue;

          // Subtle ash seam along base edge
          const isAsh = y === 6 && Math.hypot(dx, dz) > 29 && hash2(x, z, 829) > 0.62;
          // Recessed glowing ember-rune circuit inlaid around Tier 2 top edge!
          const dist = Math.hypot(dx, dz);
          const isEmberRing = (y === 13 && dist >= 20.5 && dist <= 22.0) || (y === 21 && dist >= 13.0 && dist <= 14.5);
          const isCardinalSpoke = (y === 13 || y === 6) && (dx <= 1 || dz <= 1) && dist <= tier.r - 1.5;

          if (isEmberRing || isCardinalSpoke) {
            const ang = Math.atan2(z - CZ, x - CX);
            const pulse = 0.35 + 0.65 * Math.abs(Math.sin(ang * 4));
            g.set(x, y, z, lerpColorHex(0xb83a14, 0xf5a623, pulse), 'emissive_rune');
          } else if (isAsh) {
            g.set(x, y, z, paints.soil, 'soil');
          } else if (y === tier.y1 && Math.hypot(dx, dz) > r - 1.6) {
            g.set(x, y, z, paints.iron, 'iron');
          } else {
            g.set(x, y, z, y === tier.y1 ? paints.graniteXZ : (y <= 2 ? paints.obsidian : paints.graniteXY), y === tier.y1 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Stepped cardinal bronze-edged access steps on N, S, E, W flanks of Tier 1
  for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    for (let s = 0; s < 3; s += 1) {
      const sy = 2 + s * 2;
      const dist = 33 - s * 4;
      if (sz !== 0) {
        g.box(CX - 6, 0, CZ + sz * dist - 2, CX + 6, sy, CZ + sz * dist + 2, paints.graniteXZ, 'ashlar');
        g.box(CX - 6, sy, CZ + sz * (dist + sz * 2), CX + 6, sy, CZ + sz * (dist + sz * 2), paints.bronze, 'brass');
      } else {
        g.box(CX + sx * dist - 2, 0, CZ - 6, CX + sx * dist + 2, sy, CZ + 6, paints.graniteXZ, 'ashlar');
        g.box(CX + sx * (dist + sx * 2), sy, CZ - 6, CX + sx * (dist + sx * 2), sy, CZ + 6, paints.bronze, 'brass');
      }
    }
  }

  // Four forged-iron corner ember-braziers anchored on Tier 1 diagonal pads!
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const bx = CX + sx * 21;
    const bz = CZ + sz * 21;
    g.box(bx - 3, 6, bz - 3, bx + 3, 12, bz + 3, paints.obsidian, 'stone');
    g.box(bx - 4, 13, bz - 4, bx + 4, 15, bz + 4, paints.iron, 'iron');
    g.box(bx - 3, 15, bz - 3, bx + 3, 16, bz + 3, paints.bronze, 'brass');
    // Glowing layered ember coals inside brazier cup
    g.ellipsoid(bx, 17, bz, 2.5, 1.5, 2.5, (x, y) =>
      lerpColorHex(0xc43c14, 0xffc84a, (y - 15.5) / 3), 'emissive_rune');
  }

  // 2. Central fluted obsidian-granite spire & ornate bronze chalice cradle (y = 22..41)
  for (let y = 22; y <= 41; y += 1) {
    const t = (y - 22) / 19;
    // Graceful concave pedestal waist flaring outward at chalice lip!
    const r = y < 34 ? 10.5 - Math.sin(t * Math.PI) * 3.0 : 8.2 + (y - 34) * 0.55;
    const isBronzeCup = y >= 37;
    for (let z = CZ - 13; z <= CZ + 13; z += 1) {
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Glowing cardinal magma-rune vertical veins etched down obsidian shaft
        const isVein = !isBronzeCup && (dx === 0 || dz === 0) && d >= r - 1.2 && y >= 24 && y <= 35;
        if (isVein) {
          g.set(x, y, z, lerpColorHex(0xc93b14, 0xf59e1d, (y - 24) / 11), 'emissive_rune');
        } else if (isBronzeCup) {
          g.set(x, y, z, y === 41 ? paints.goldFiligree : paints.bronzeBright, 'brass');
        } else {
          g.set(x, y, z, y === 22 ? paints.iron : paints.obsidian, y === 22 ? 'iron' : 'ashlar');
        }
      }
    }
  }
  // Ornate octagonal brass containment collar ring gripping Tier 3 top
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    g.ellipsoid(CX + Math.cos(a) * 11.5, 22, CZ + Math.sin(a) * 11.5, 1.4, 1.4, 1.4, paints.bronze, 'brass');
  }

  // 3. Four Massive Curved Bronze Claw-Buttresses cradling the reliquary cage!
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    // Anchored solid stone footing pier on Tier 2 corner
    const fx = CX + sx * 15;
    const fz = CZ + sz * 15;
    g.box(fx - 3, 13, fz - 3, fx + 3, 19, fz + 3, paints.iron, 'iron');

    // Sweep thick curved bronze talon rib outward, upward, then sharply inward onto reliquary cupola!
    const segs = 14;
    let prevPt = null;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const rad = 19.5 + Math.sin(t * Math.PI) * 5.2 - Math.pow(t, 2.0) * 12.2;
      const y = 16 + t * 48; // reaches y = 64 cleanly gripping dome collar!
      const px = CX + sx * rad * 0.7071;
      const pz = CZ + sz * rad * 0.7071;
      const radius = 2.4 - t * 1.15;
      g.ellipsoid(px, y, pz, radius, radius * 1.05, radius, s % 4 === 0 ? paints.goldFiligree : paints.bronzeBright, 'brass');
      // Forged-iron structural outer spine ridge following claw curve
      const spX = CX + sx * (rad + radius * 0.65) * 0.7071;
      const spZ = CZ + sz * (rad + radius * 0.65) * 0.7071;
      g.ellipsoid(spX, y, spZ, Math.max(0.8, radius * 0.52), Math.max(0.8, radius * 0.52), Math.max(0.8, radius * 0.52), paints.forged, 'forged_metal');
      if (prevPt) {
        strand(g, [prevPt, [px, y, pz]], paints.bronze, Math.max(0.85, radius * 0.75), 'brass');
      }
      prevPt = [px, y, pz];
    }
    // Curved talon clasp tip arching down over reliquary upper rim at y = 64..66
    const tipX = CX + sx * 6.5;
    const tipZ = CZ + sz * 6.5;
    strand(g, [prevPt, [tipX, 65, tipZ], [CX + sx * 4.5, 63, CZ + sz * 4.5]], paints.goldFiligree, 1.0, 'brass');
  }

  // 4. Ornate Brass-Caged Glowing Ember-Crown Reliquary Lantern (y = 41..75 -> 3.80m peak!)
  // Sculpted glowing Ember-Crown heart inside open arched cage bars!
  for (let dy = 0; dy <= 16; dy += 1) {
    const wy = 42 + dy;
    const t = dy / 16;
    // Wide blazing crown base tapering to central licking golden flame tongue
    const coreR = dy <= 5 ? 4.4 : dy <= 11 ? 3.8 - (dy - 5) * 0.35 : Math.max(0.9, 1.9 - (dy - 11) * 0.25);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > coreR) continue;
        // Jagged 8-point crown spires rising between y = 46..52!
        if (dy >= 6 && dy <= 11 && d > 2.4) {
          const ang = Math.atan2(dz, dx);
          if (Math.cos(ang * 8) < 0.25) continue;
        }
        // Bright molten gold core transitioning outward to ember crimson
        const heat = Math.max(0, Math.min(1, (1 - d / (coreR + 0.8)) * 0.65 + t * 0.45));
        const col = heat > 0.68
          ? lerpColorHex(0xf5a623, 0xffe484, (heat - 0.68) / 0.32)
          : lerpColorHex(0xb82e12, 0xf5a623, heat / 0.68);
        g.set(CX + dx, wy, CZ + dz, col, 'emissive_rune');
      }
    }
  }

  // Ornate brass vertical arched reliquary cage ribs (8 slim bars framing open fire cavity!)
  for (let b = 0; b < 8; b += 1) {
    const a = (b / 8) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 10; s += 1) {
      const t = s / 10;
      const r = 7.4 + Math.sin(t * Math.PI) * 1.4;
      pts.push([CX + Math.cos(a) * r, 41 + t * 21, CZ + Math.sin(a) * r]);
    }
    strand(g, pts, (b & 1) === 0 ? paints.goldFiligree : paints.bronzeBright, 0.72, 'brass');
  }
  // Supercovered ornate equatorial filigree ring banding the mid-cage (6-connected!)
  const ringPtsLo = [];
  const ringPtsHi = [];
  for (let i = 0; i <= 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    ringPtsLo.push([CX + Math.cos(a) * 8.6, 51, CZ + Math.sin(a) * 8.6]);
    ringPtsHi.push([CX + Math.cos(a) * 8.6, 52, CZ + Math.sin(a) * 8.6]);
  }
  strand(g, ringPtsLo, paints.forged, 0.55, 'forged_metal');
  strand(g, ringPtsHi, paints.goldFiligree, 0.55, 'brass');

  // Tiered fluted bronze cupola cap & ember jewel crown spire (y = 62..75 -> 3.80m!)
  for (let dy = 0; dy <= 7; dy += 1) {
    const r = Math.max(2.0, 8.2 - dy * 0.92);
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.set(CX + dx, 62 + dy, CZ + dz, dy === 0 || isRib ? paints.goldFiligree : paints.bronze, 'brass');
        }
      }
    }
  }
  // Pinnacle spire & glowing ember finial bead reaching y = 75 (3.80m!)
  g.box(CX - 1, 70, CZ - 1, CX + 1, 72, CZ + 1, paints.forged, 'forged_metal');
  g.box(CX - 2, 71, CZ - 2, CX + 2, 71, CZ + 2, paints.goldFiligree, 'brass');
  g.ellipsoid(CX, 74, CZ, 1.4, 1.5, 1.4, 0xffd15c, 'emissive_rune');

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, pruneStats };
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const { grid: g, pruneStats } = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    rawPruned: pruneStats.pruned,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
