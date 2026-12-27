/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/dng_dlv_ancient_seal_obelisk_gate.js
 * Monumental weathered subterranean vault archway (~5.6m x 2.8m x 5.4m) flanked by twin
 * bevel-carved rune obelisks, 8-spoke antique bronze lock-wheel relief, double-sided voussoir
 * archways, and softly glowing cyan-amber seal inscription across the entablature lintel.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'dng_dlv_ancient_seal_obelisk_gate';
export const VOXEL_SIZE = 0.05;

const DIM_X = 124;
const DIM_Y = 120;
const DIM_Z = 68;
const CX = 62;
const CZ = 34;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
  'foliage',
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
    id: 'sock_seal_gate_arch',
    kind: 'portal',
    label: 'Pass Through Ancient Vault Seal Archway',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 8, CZ), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ - 28), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_seal_lock_wheel',
    kind: 'control',
    label: 'Turn Antique Bronze Seal Lock-Wheel',
    approachLocal: Object.freeze({ position: toLocal(CX + 24, 0, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX + 24, 28, CZ + 15), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX + 24, 0, CZ + 28), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_seal_obelisk_rune',
    kind: 'clue',
    label: 'Decipher Cyan-Amber Obelisk Seal',
    approachLocal: Object.freeze({ position: toLocal(CX - 43, 0, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX - 43, 30, CZ + 9), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX - 43, 0, CZ + 28), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vault_arch_portal',
      kind: 'door',
      socket: 'sock_seal_gate_arch',
      at: Object.freeze([0, 0.4, 0]),
    }),
    Object.freeze({
      id: 'seal_lock_wheel',
      kind: 'control',
      socket: 'sock_seal_lock_wheel',
      at: Object.freeze([1.2, 1.4, 0.75]),
    }),
    Object.freeze({
      id: 'obelisk_inscription',
      kind: 'clue',
      socket: 'sock_seal_obelisk_rune',
      at: Object.freeze([-2.15, 1.5, 0.45]),
    }),
  ]),
});

function hash2(x, z, seed = 617) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const GLYPH_BITMAPS = [
  ['111', '010', '111', '010', '101'],
  ['010', '101', '111', '101', '010'],
  ['110', '010', '111', '010', '011'],
  ['101', '111', '010', '101', '111'],
  ['111', '100', '111', '001', '111'],
  ['010', '111', '101', '111', '010'],
];

function stampGlyph(g, gx, gy, gz, glyphIdx, colHex, dir = 1) {
  const rows = GLYPH_BITMAPS[glyphIdx % GLYPH_BITMAPS.length];
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] === '1') {
        g.set(gx + c - 1, gy + (rows.length - 1 - r), gz, colHex, 'emissive_rune');
        g.set(gx + c - 1, gy + (rows.length - 1 - r), gz + dir, colHex, 'emissive_rune');
      }
    }
  }
}

function buildObelisk(g, ox, cz, paints, seedSign) {
  // Grounded stepped pedestal base (y = 3..18)
  g.box(ox - 10, 3, cz - 10, ox + 10, 9, cz + 10, paints.basaltDark, 'stone');
  g.box(ox - 9, 10, cz - 9, ox + 9, 14, cz + 9, paints.basaltXY, 'ashlar');
  g.box(ox - 8, 15, cz - 8, ox + 8, 17, cz + 8, paints.bronze, 'brass');

  // Tapered bevel-carved rune obelisk shaft (y = 18..96)
  for (let y = 18; y <= 96; y += 1) {
    const t = (y - 18) / 78;
    const half = 7.4 - t * 2.1;
    const ih = Math.round(half);
    const bevel = Math.max(1, Math.round(half * 0.34));
    for (let dz = -ih; dz <= ih; dz += 1) {
      for (let dx = -ih; dx <= ih; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > ih * 2 - bevel) continue;
        // Subtle recessed vertical rune groove centered on all 4 cardinal faces
        const isCarvedChannel =
          ((Math.abs(dx) <= 1 && Math.abs(dz) === ih) || (Math.abs(dz) <= 1 && Math.abs(dx) === ih)) &&
          y >= 24 && y <= 90;
        if (isCarvedChannel) {
          const isPulse = (y % 6) === 0 || (y % 6) === 1 || (y % 6) === 3;
          if (isPulse && (dx === 0 || dz === 0)) {
            const runeCol = lerpColorHex(UDK_PALETTE.glowCyanBright, UDK_PALETTE.glowLanternAmber, t);
            g.set(ox + dx, y, cz + dz, runeCol, 'emissive_rune');
          } else {
            g.set(ox + dx, y, cz + dz, paints.basaltDark, 'stone');
          }
        } else {
          // Aged pale limestone edging along outer chamfer ridges
          const isEdge = Math.abs(dx) + Math.abs(dz) === ih * 2 - bevel;
          const col = isEdge ? paints.limestoneTrim : (y % 12 === 0 ? paints.basaltDark : paints.basaltXY);
          g.set(ox + dx, y, cz + dz, col, 'ashlar');
        }
      }
    }
  }

  // Bolted antique verdigris-bronze girdle collars clasping the obelisk shaft
  for (const cy of [38, 66, 91]) {
    const t = (cy - 18) / 78;
    const h = Math.round(7.4 - t * 2.1) + 1;
    g.box(ox - h, cy, cz - h, ox + h, cy + 2, cz + h, paints.bronze, 'brass');
    for (const [sx, sz] of [[-h, -h], [h, -h], [-h, h], [h, h]]) {
      g.box(ox + sx, cy, cz + sz, ox + sx, cy + 2, cz + sz, paints.verdigris, 'brass');
    }
  }

  // Pyramidion bronze-capped tip rising to y = 107 (5.4m!)
  for (let dy = 0; dy <= 10; dy += 1) {
    const h = Math.max(0, Math.round(5.4 * (1 - dy / 10)));
    for (let dz = -h; dz <= h; dz += 1) {
      for (let dx = -h; dx <= h; dx += 1) {
        const isRuneBand = dy === 3 && (Math.abs(dx) === h || Math.abs(dz) === h);
        const col = isRuneBand
          ? (seedSign > 0 ? UDK_PALETTE.glowLanternAmber : UDK_PALETTE.glowCyanBright)
          : dy >= 6 ? paints.bronzeBright : paints.bronze;
        g.set(ox + dx, 97 + dy, cz + dz, col, isRuneBand ? 'emissive_rune' : 'brass');
      }
    }
  }
}

function drawBronzeLockWheel(g, wx, wy, wz, paints, facingDir = 1) {
  // Heavy bolted bronze housing bezel seated squarely against archway jamb facing +Z or -Z
  const zBack = facingDir > 0 ? wz - 2 : wz;
  const zFront = facingDir > 0 ? wz : wz + 2;
  const wheelZ = wz + facingDir * 2;
  g.box(wx - 8, wy - 8, zBack, wx + 8, wy + 8, zFront, paints.iron, 'iron');
  const rimR = 6.8;
  const pts = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    pts.push([wx + Math.cos(a) * rimR, wy + Math.sin(a) * rimR, wheelZ]);
  }
  strand(g, pts, paints.bronzeBright, 1.0, 'brass');
  // 8 radial heavy spokes joining hub to rim
  for (let s = 0; s < 8; s += 1) {
    const a = (s / 8) * Math.PI * 2;
    strand(g, [
      [wx, wy, wheelZ],
      [wx + Math.cos(a) * rimR, wy + Math.sin(a) * rimR, wheelZ],
    ], paints.bronze, 0.85, 'brass');
  }
  // Support hub axle seated deep into the jamb iron housing + glowing cyan keyhole rune core
  const zHub0 = facingDir > 0 ? wz - 1 : wz - 3;
  const zHub1 = facingDir > 0 ? wz + 3 : wz + 1;
  g.box(wx - 2, wy - 2, zHub0, wx + 2, wy + 2, zHub1, paints.bronzeBright, 'brass');
  g.box(wx - 1, wy - 1, wz + facingDir * 3, wx + 1, wy + 1, wz + facingDir * 3, UDK_PALETTE.glowCyanBright, 'emissive_rune');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltXY: paint('ashlar', 0x2f3644, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.10 }),
    basaltZY: paint('ashlar', 0x2d3340, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.10 }),
    basaltXZ: paint('ashlar', 0x3b4454, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.10 }),
    basaltDark: paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    limestoneTrim: paint('ashlar', 0x878379, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    plasterWeath: paint('plaster', 0x6f6e68, { plane: 'xy', variance: 0.10 }),
    bronze: paint('metal', 0x9c6f33, { variance: 0.09 }),
    bronzeBright: paint('metal', 0xcf9b45, { variance: 0.07 }),
    verdigris: paint('metal', 0x41786b, { variance: 0.11 }),
    iron: paint('metal', 0x2c323d, { variance: 0.08 }),
    forged: paint('metal', 0x5c6678, { variance: 0.08 }),
    moss: paint('fur', 0x2d5e50, { variance: 0.12 }),
    soil: paint('plaster', 0x3b3530, { plane: 'xz', variance: 0.12 }),
  };

  // 1. Monumental 2-tier stepped flagstone threshold dais (~5.6m x 2.8m, y = 0..6)
  for (let y = 0; y <= 3; y += 1) {
    for (let z = CZ - 27; z <= CZ + 27; z += 1) {
      for (let x = CX - 55; x <= CX + 55; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (dx > 49 && dz > 21) continue;
        const isSoil = y === 3 && (dx > 48 || dz > 23) && hash2(x, z, 601) > 0.58;
        const isMoss = y === 3 && dx > 42 && dz > 19 && hash2(x, z, 607) > 0.65;
        if (isMoss) {
          g.set(x, y, z, paints.moss, 'foliage');
        } else if (isSoil) {
          g.set(x, y, z, paints.soil, 'soil');
        } else {
          g.set(x, y, z, y === 3 ? paints.basaltXZ : paints.basaltDark, y === 3 ? 'ashlar' : 'stone');
        }
      }
    }
  }
  // Upper inner dais terrace (y = 4..6)
  g.box(CX - 52, 4, CZ - 20, CX + 52, 6, CZ + 20, paints.basaltXZ, 'ashlar');
  // Recessed central glowing cyan-bronze threshold seal line across walkthrough floor!
  g.box(CX - 17, 6, CZ - 2, CX + 17, 6, CZ + 2, paints.bronze, 'brass');
  g.box(CX - 15, 6, CZ, CX + 15, 6, CZ, UDK_PALETTE.glowCyanDeep, 'emissive_rune');
  g.box(CX - 2, 6, CZ - 20, CX + 2, 6, CZ + 20, paints.bronze, 'brass');
  g.box(CX, 6, CZ - 19, CX, 6, CZ + 19, UDK_PALETTE.glowCyanBright, 'emissive_rune');

  // 2. Massive double-sided subterranean vault archway piers & backing walls (y = 7..68)
  const archHalfClear = 15; // 30 vox = 1.5m wide inner archway clear span (stepped outer 1.9m)
  const archSpringY = 44;
  // Build thick vaulted masonry mass from x = CX - 34 .. CX + 34, z = CZ - 14 .. CZ + 14
  for (let y = 7; y <= 68; y += 1) {
    for (let z = CZ - 14; z <= CZ + 14; z += 1) {
      const az = Math.abs(z - CZ);
      for (let x = CX - 34; x <= CX + 34; x += 1) {
        const ax = Math.abs(x - CX);
        // Carve recessed triple-stepped concentric voussoir vault tunnel!
        const stepDepth = az >= 12 ? 3 : az >= 8 ? 1.5 : 0;
        const clearW = archHalfClear + stepDepth;
        let inOpening = false;
        if (y <= archSpringY) {
          inOpening = ax <= clearW;
        } else {
          const dy = y - archSpringY;
          inOpening = Math.hypot(ax, dy * 1.04) <= clearW;
        }
        if (inOpening) continue;

        // Flanking outer wall pilasters & chamfered relief recesses
        const isPilaster = ax >= 27 || (ax >= 19 && ax <= 22 && az >= 13);
        if (az > 12 && !isPilaster && y < 60 && ax > clearW + 3) continue;

        const isArchVoussoir = y >= archSpringY - 2 && Math.abs(Math.hypot(ax, Math.max(0, y - archSpringY) * 1.04) - (clearW + 2)) < 2.2;
        if (isArchVoussoir) {
          const ang = Math.atan2(Math.max(0, y - archSpringY), ax);
          const vIdx = Math.floor(ang * 7.5);
          const col = (vIdx & 1) === 0 ? paints.limestoneTrim : paints.basaltDark;
          g.set(x, y, z, col, 'ashlar');
        } else if (az >= 12 && (x === CX - 34 || x === CX + 34)) {
          g.set(x, y, z, paints.basaltZY, 'ashlar');
        } else if (y === 68 || (y % 18 === 0 && az >= 12)) {
          g.set(x, y, z, paints.plasterWeath, 'plaster');
        } else {
          g.set(x, y, z, paints.basaltXY, 'ashlar');
        }
      }
    }
  }

  // Carved bronze & limestone springing capitals at arch springline (both faces)
  for (const side of [-1, 1]) {
    g.box(CX + side * 16 - 3, archSpringY - 2, CZ - 15, CX + side * 16 + 3, archSpringY + 1, CZ + 15, paints.limestoneTrim, 'ashlar');
    g.box(CX + side * 17 - 3, archSpringY - 3, CZ - 16, CX + side * 17 + 3, archSpringY - 2, CZ + 16, paints.bronze, 'brass');
  }

  // Projecting keystone crest with glowing cyan-amber seal diamond on front & rear faces!
  for (const fz of [CZ + 15, CZ - 15]) {
    const dir = fz > CZ ? 1 : -1;
    g.box(CX - 4, 58, fz - (dir < 0 ? 2 : 0), CX + 4, 67, fz + (dir > 0 ? 2 : 0), paints.limestoneTrim, 'ashlar');
    g.box(CX - 3, 60, fz + dir * 2, CX + 3, 65, fz + dir * 2, paints.bronzeBright, 'brass');
    g.set(CX, 61, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
    g.set(CX, 62, fz + dir * 3, UDK_PALETTE.glowCyanBright, 'emissive_rune');
    g.set(CX, 63, fz + dir * 3, UDK_PALETTE.glowCyanBright, 'emissive_rune');
    g.set(CX, 64, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
    g.set(CX - 1, 62, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
    g.set(CX + 1, 62, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
    g.set(CX - 1, 63, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
    g.set(CX + 1, 63, fz + dir * 3, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  }

  // 3. Heavy Carved Lintel Entablature & Glowing Cyan-Amber Seal Inscription (y = 67..86)
  g.box(CX - 37, 67, CZ - 16, CX + 37, 70, CZ + 16, paints.basaltDark, 'stone');
  g.box(CX - 38, 70, CZ - 17, CX + 38, 71, CZ + 17, paints.bronze, 'brass');
  g.box(CX - 35, 72, CZ - 14, CX + 35, 80, CZ + 14, paints.basaltXY, 'ashlar');
  // Recessed dark rune frieze trough bordered in antique bronze on BOTH front (+Z) & rear (-Z)
  for (const side of [-1, 1]) {
    const fz = CZ + side * 14;
    g.box(CX - 30, 73, fz, CX + 30, 79, fz, paints.iron, 'iron');
    // Repeating geometric glowing seal inscriptions alternating cyan-aqua and warm amber!
    const glyphPositions = [-24, -18, -12, -6, 0, 6, 12, 18, 24];
    for (let i = 0; i < glyphPositions.length; i += 1) {
      const col = (i & 1) === 0 ? UDK_PALETTE.glowCyanBright : UDK_PALETTE.glowLanternAmber;
      stampGlyph(g, CX + glyphPositions[i], 74, fz, i, col, side);
    }
    // Protective bronze rivets separating inscription glyphs
    for (let bx = -28; bx <= 28; bx += 6) {
      g.box(CX + bx, 72, fz + side, CX + bx, 72, fz + side, paints.bronzeBright, 'brass');
      g.box(CX + bx, 80, fz + side, CX + bx, 80, fz + side, paints.bronzeBright, 'brass');
    }
  }
  // Overhanging stepped cornice crown molding & weathered pediment crest (y = 81..93)
  g.box(CX - 38, 81, CZ - 17, CX + 38, 83, CZ + 17, paints.limestoneTrim, 'ashlar');
  g.box(CX - 40, 84, CZ - 18, CX + 40, 86, CZ + 18, paints.basaltDark, 'stone');
  g.box(CX - 36, 87, CZ - 12, CX + 36, 89, CZ + 12, paints.bronze, 'brass');
  g.box(CX - 22, 90, CZ - 8, CX + 22, 92, CZ + 8, paints.basaltXY, 'ashlar');
  // Central sun-crown relic crest atop pediment
  g.box(CX - 6, 93, CZ - 4, CX + 6, 96, CZ + 4, paints.bronzeBright, 'brass');
  g.box(CX - 2, 97, CZ - 2, CX + 2, 100, CZ + 2, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  g.box(CX - 3, 99, CZ - 3, CX + 3, 101, CZ + 3, paints.verdigris, 'brass');

  // 4. Antique 8-spoke bronze lock-wheel relief on front-east jamb (+Z) & rear-west jamb (-Z)!
  drawBronzeLockWheel(g, CX + 25, 28, CZ + 14, paints, 1);
  drawBronzeLockWheel(g, CX - 25, 28, CZ - 14, paints, -1);
  // Recessed bronze seal ward medallions on opposite front-west & rear-east jambs
  for (const [mx, fDir] of [[-25, 1], [25, -1]]) {
    const mz = CZ + fDir * 14;
    g.box(CX + mx - 5, 22, mz - 1, CX + mx + 5, 34, mz + 1, paints.iron, 'iron');
    g.ellipsoid(CX + mx, 28, mz + fDir, 4.2, 4.2, 1.4, paints.bronze, 'brass');
    g.ellipsoid(CX + mx, 28, mz + fDir * 2, 1.6, 1.6, 1.0, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  }

  // Small iron & verdigris chains anchoring lower jamb tie rings cleanly to dais (front & rear)
  for (const fDir of [1, -1]) {
    for (const sx of [-31, 31]) {
      g.box(CX + sx - 2, 7, CZ + fDir * 14 - 1, CX + sx + 2, 11, CZ + fDir * 14 + 1, paints.iron, 'iron');
      strand(g, [[CX + sx, 11, CZ + fDir * 15], [CX + sx, 22, CZ + fDir * 14]], paints.forged, 0.9, 'forged_metal');
    }
  }

  // 5. Twin massive bevel-carved rune obelisks flanking gate on West & East (peak y = 107 = 5.4m!)
  buildObelisk(g, CX - 45, CZ, paints, -1);
  buildObelisk(g, CX + 45, CZ, paints, 1);

  // Connecting stepped buttress cheek-walls uniting both obelisks seamlessly to main vault piers
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? CX - 39 : CX + 33;
    const x1 = side < 0 ? CX - 33 : CX + 39;
    g.box(x0, 7, CZ - 9, x1, 44, CZ + 9, paints.basaltXY, 'ashlar');
    g.box(x0, 45, CZ - 8, x1, 47, CZ + 8, paints.limestoneTrim, 'ashlar');
    g.box(x0, 48, CZ - 7, x1, 49, CZ + 7, paints.bronze, 'brass');
  }

  // Subtle carved lantern wall sconces illuminating both front (+Z) and rear (-Z) archway approaches
  for (const fDir of [1, -1]) {
    for (const side of [-1, 1]) {
      const sx = CX + side * 25;
      const sz = CZ + fDir * 17;
      g.box(sx - 2, 48, CZ + fDir * 14, sx + 2, 50, sz, paints.iron, 'iron');
      g.box(sx - 2, 42, sz - 2, sx + 2, 48, sz + 2, (x, y) =>
        lerpColorHex(UDK_PALETTE.glowCyanDeep, UDK_PALETTE.glowAquaMint, (y - 42) / 6), 'emissive_rune');
      g.box(sx - 3, 40, sz - 3, sx + 3, 42, sz + 3, paints.bronze, 'brass');
      g.box(sx - 3, 48, sz - 3, sx + 3, 50, sz + 3, paints.bronze, 'brass');
    }
  }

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
