/**
 * @file src/content/packs/buildings_civic/urban_section_kit/u_sec_harbor_iron_cleat_ring_block.js
 * Wave BLD-URBAN-SECTION-32 / Slice U05: Harbor Iron Cleat Ring Block
 *
 * Footprint: 1.2m (W) x 0.65m (H) x 1.2m (D), Voxel size: 0.05m.
 * Chamfered heavy basalt quay block with recessed iron staple plate, thick
 * forged iron mooring ring resting naturally against the front stone face,
 * and a heavy double-horned iron cleat on the top deck.
 * Strictly dry-shell, zero three imports, zero top-level build().
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_iron_cleat_ring_block';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '码头玄武岩嵌铁环系船墩',
  subGroup: 'harbor',
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor', 'canal']),
  footprintM: Object.freeze([1.2, 0.65, 1.2]),
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
});

function hash3(x, y, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const BASALT_PALETTE = Object.freeze([0x3b4047, 0x454b53, 0x4f565f, 0x2d3238, 0x5c646e, 0x67707b, 0x353b42]);
const SALT_CRUST = 0x8d969d;
const ALGAE_STAIN = 0x3f523a;
const MOSS_CREVICE = 0x4d663f;
const IRON_DARK = 0x1e2228;
const IRON_MID = 0x2f353d;
const IRON_HIGHLIGHT = 0x525b66;
const IRON_RUST = 0x764831;
const BRASS_RIVET = 0x9b7e48;

export function build(id = entryId, ctx = {}) {
  const S = 24; // 1.2m x 1.2m
  const H = 14; // 0.70m headroom, occupied max y = 12 (0.65m)
  const g = grid(S, H, S, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const cx = 11.5;
  const stonePaint = paint('ashlar', 0x4a525b, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.14,
  });

  // 1. Heavy basalt quay mooring block (y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = 0; z < S; z += 1) {
      for (let x = 0; x < S; x += 1) {
        if (y <= 1) {
          // Grounded wider base plinth (minY === 0)
          if (y === 1 && (x === 0 || x === S - 1) && (z === 0 || z === S - 1)) continue;
          const h = hash3(x, y, z, 11);
          const onRim = x === 0 || x === S - 1 || z === 0 || z === S - 1;
          const isAlgae = onRim && ((y === 0 && h > 0.62) || (y === 1 && h > 0.84));
          let col;
          if (isAlgae) {
            col = h > 0.82 ? MOSS_CREVICE : ALGAE_STAIN;
          } else if (y === 0) {
            col = h > 0.7 ? BASALT_PALETTE[0] : BASALT_PALETTE[3];
          } else {
            // Subtle stepped block joints along plinth rim
            const rimJoint = onRim && (((x + z) % 6 === 0) || h < 0.16);
            col = rimJoint
              ? BASALT_PALETTE[3]
              : BASALT_PALETTE[h > 0.72 ? 4 : h > 0.42 ? 2 : 1];
          }
          g.set(x, y, z, col, isAlgae ? 'foliage' : 'stone');
          continue;
        }

        // Main block body [1..22, 2..9, 1..22] with chamfered vertical corners
        if (x < 1 || x > S - 2 || z < 1 || z > S - 2) continue;
        const corner = (x <= 1 || x >= S - 2) && (z <= 1 || z >= S - 2);
        if (corner && y >= 2 && y <= 9) continue;

        // Top chamfered cap slab [2..21, 10, 2..21]
        if (y === 10 && (x < 2 || x > S - 3 || z < 2 || z > S - 3)) continue;

        const onSide = x === 1 || x === S - 2 || z === 1 || z === S - 2;
        const onTopEdge = y === 9 && (x === 2 || x === S - 3 || z === 2 || z === S - 3);
        const h = hash3(x, y, z, 29);
        const fine = hash3(x, y, z, 97);

        let col = stonePaint(x, y, z);
        let mat = 'stone';

        if (y === 10) {
          // Chiseled paving stones on top deck with clear joint lines and subtle wear
          const bx = Math.floor((x - 2) / 5);
          const bz = Math.floor((z - 2) / 5);
          const bh = hash3(bx, y, bz, 37);
          const isDeckJoint = ((x - 2) % 5 === 0 || (z - 2) % 5 === 0) && x > 2 && x < S - 3 && z > 2 && z < S - 3;
          const isOuterBevel = x === 2 || x === S - 3 || z === 2 || z === S - 3;
          if (isDeckJoint) {
            col = BASALT_PALETTE[3];
          } else if (isOuterBevel) {
            col = h > 0.5 ? BASALT_PALETTE[4] : BASALT_PALETTE[2];
          } else {
            col = BASALT_PALETTE[bh > 0.7 ? 4 : bh > 0.4 ? 2 : bh > 0.18 ? 1 : 0];
            if (fine > 0.94) col = BASALT_PALETTE[5];
            else if (fine < 0.16) col = BASALT_PALETTE[6];
          }
        } else if (onSide) {
          // Staggered ashlar masonry courses (lower y=2..5, upper y=6..9)
          const courseIdx = y >= 6 ? 1 : 0;
          const stagger = courseIdx * 3;
          const horizCoord = (x === 1 || x === S - 2) ? z : x;
          const blockIdx = Math.floor((horizCoord + stagger) / 6);
          const blockHash = hash3(blockIdx, courseIdx, (x === 1 || x === S - 2) ? x : z, 61);
          const isMortarH = y === 5;
          const isMortarV = (horizCoord + stagger) % 6 === 0 && horizCoord > 2 && horizCoord < S - 3;
          const nearCorner = (x <= 2 || x >= S - 3) || (z <= 2 || z >= S - 3);

          if (isMortarH || isMortarV) {
            col = (y <= 3 || (isMortarH && h > 0.8)) ? ALGAE_STAIN : BASALT_PALETTE[3];
            if (col === ALGAE_STAIN) mat = 'foliage';
          } else if (y === 2 && h > 0.72) {
            col = h > 0.88 ? MOSS_CREVICE : ALGAE_STAIN;
            mat = 'foliage';
          } else if (y === 2 && h < 0.18) {
            col = SALT_CRUST;
          } else if (y === 9 && h > 0.4) {
            // Subtle worn top lip highlight catching sky light
            col = h > 0.78 ? BASALT_PALETTE[5] : BASALT_PALETTE[4];
          } else if (nearCorner && fine > 0.55) {
            col = BASALT_PALETTE[4];
          } else {
            // Per-block tone plus restrained micro-variation
            const baseIdx = blockHash > 0.72 ? 4 : blockHash > 0.42 ? 2 : blockHash > 0.18 ? 1 : 6;
            col = BASALT_PALETTE[baseIdx];
            if (fine > 0.88) col = BASALT_PALETTE[4];
            else if (fine < 0.12) col = BASALT_PALETTE[6];
            else if (y === 3 && fine > 0.84) col = SALT_CRUST;
          }
        } else if (onTopEdge && fine > 0.5) {
          col = BASALT_PALETTE[4];
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Recessed iron staple plate on the front face (+Z at z = 22)
  g.clearBox(9, 4, 22, 14, 7, 22);
  g.box(8, 4, 21, 15, 7, 21, (x, y, z) => (hash3(x, y, z, 43) > 0.75 ? IRON_RUST : IRON_DARK), 'iron');
  // Raised iron border rim
  for (let x = 8; x <= 15; x += 1) {
    g.set(x, 4, 22, IRON_MID, 'iron');
    g.set(x, 7, 22, IRON_MID, 'iron');
  }
  for (let y = 4; y <= 7; y += 1) {
    g.set(8, y, 22, IRON_MID, 'iron');
    g.set(15, y, 22, IRON_MID, 'iron');
  }
  // 4 corner brass/iron rivets
  for (const [rx, ry] of [[8, 4], [15, 4], [8, 7], [15, 7]]) {
    g.set(rx, ry, 22, BRASS_RIVET, 'brass');
  }

  // Projecting forged iron U-shaped staple eye
  strand(g, [
    [10, 6, 21],
    [10, 6, 23],
    [13, 6, 23],
    [13, 6, 21],
  ], IRON_HIGHLIGHT, 0, 'forged_metal');
  g.set(11, 5, 22, IRON_DARK, 'iron');
  g.set(12, 5, 22, IRON_DARK, 'iron');

  // 3. Thick forged iron mooring ring resting naturally down against front stone face
  const ringPts = [];
  const ringSteps = 20;
  const rCx = cx;
  const rCy = 4.0;
  const rRadius = 2.4;
  for (let i = 0; i <= ringSteps; i += 1) {
    const a = (i / ringSteps) * Math.PI * 2;
    const rx = rCx + Math.cos(a) * rRadius;
    const ry = rCy + Math.sin(a) * rRadius;
    ringPts.push([rx, ry, 23]);
  }
  strand(g, ringPts, (x, y, z) => {
    const h = hash3(x, y, z, 71);
    if (y > 5.0) return IRON_HIGHLIGHT;
    if (h > 0.78) return IRON_RUST;
    return IRON_MID;
  }, 0.55, 'forged_metal');

  // 4. Heavy forged iron cleat horn mounted on the top deck (y = 10..12)
  // Bolted base plate
  g.box(7, 10, 9, 16, 10, 14, (x, y, z) => (hash3(x, y, z, 83) > 0.8 ? IRON_RUST : IRON_DARK), 'iron');
  for (const [bx, bz] of [[8, 10], [15, 10], [8, 13], [15, 13]]) {
    g.set(bx, 11, bz, BRASS_RIVET, 'brass');
  }
  // Twin vertical riser necks
  g.box(9, 11, 11, 10, 11, 12, IRON_MID, 'forged_metal');
  g.box(13, 11, 11, 14, 11, 12, IRON_MID, 'forged_metal');
  // Classic double-horned cleat crossbar slightly flared upward
  strand(g, [
    [5, 12, 11.5],
    [7, 12, 11.5],
    [10, 12, 11.5],
    [13, 12, 11.5],
    [16, 12, 11.5],
    [18, 12, 11.5],
  ], (x, y, z) => (Math.abs(x - cx) > 4 ? IRON_HIGHLIGHT : IRON_MID), 0.7, 'forged_metal');

  // Subtle carved iron edge line across the cleat spine
  for (let x = 6; x <= 17; x += 1) {
    g.set(x, 12, 11, x % 3 === 0 ? IRON_HIGHLIGHT : IRON_MID, 'forged_metal');
    g.set(x, 12, 12, x % 3 === 1 ? IRON_HIGHLIGHT : IRON_DARK, 'forged_metal');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
