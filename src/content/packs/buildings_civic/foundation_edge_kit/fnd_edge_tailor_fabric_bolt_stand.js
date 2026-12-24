import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_tailor_fabric_bolt_stand';
export const entryId = id;
export const nameZh = '裁缝铺门前布匹展示架';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

const W = 48;
const H = 34;
const D = 16;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  voxelSizeMeters,
  footprintM: Object.freeze([W * voxelSizeMeters, H * voxelSizeMeters, D * voxelSizeMeters]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'storefront_prop',
  zones: Object.freeze(['market', 'inner_city', 'plaza']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 211) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_BASE = [0x6e675d, 0x615b52, 0x7b7367];
const TIMBER_DARK = [0x46301f, 0x523925, 0x3b2819];
const TIMBER_MID = [0x6a4b32, 0x775538, 0x5e422b];
const ENDGRAIN = [0x8c6b4a, 0x7c5d3f, 0x9c7b59];
const IRON = [0x2b2f35, 0x353a42, 0x22252a];
const BRASS = [0xc9a14a, 0xd9b35c, 0xa88438];

const INDIGO = [0x233863, 0x2c477a, 0x365694, 0x1c2c4f];
const CRIMSON = [0x7c1f26, 0x962730, 0xae323d, 0x62161c];
const OCHRE = [0xb98229, 0xce9636, 0xdeaa48, 0x9e6c1f];
const LINEN = [0xc9bea3, 0xd6ccb2, 0xe1d8c2, 0xb7ab90];
const TEAL_THREAD = [0x2d6d6e, 0x398587];

const plankXY = paint('timber', 0x6a4b32, { plane: 'xy', plankW: 3, plankLen: 20, mortar: true, variance: 0.08 });
const plankXZ = paint('timber', 0x735236, { plane: 'xz', plankW: 3, plankLen: 18, mortar: true, variance: 0.08 });
const silkXY = paint('silk', 0x8e242c, { plane: 'xy', variance: 0.07 });

function fillBolt(g, x0, x1, cy, cz, r, palette, mat = 'fabric', seed = 1) {
  for (let x = x0; x <= x1; x++) {
    const isEnd = x === x0 || x === x1;
    const isBrassBand = (x === x0 + 2 || x === x1 - 2);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.15) continue;
        const y = cy + dy;
        const z = cz + dz;
        if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
        if (isEnd) {
          if (d < 1.05) {
            g.set(x, y, z, ENDGRAIN[0], 'endgrain');
          } else {
            const ringIdx = Math.floor(d * 1.4) % palette.length;
            g.set(x, y, z, palette[ringIdx], mat);
          }
        } else if (isBrassBand && d >= r - 0.8) {
          g.set(x, y, z, BRASS[Math.floor(hash3(x, y, z, seed + 5) * BRASS.length)], 'brass');
        } else {
          const weave = ((x + y + z) % 2 === 0 ? 0 : 1);
          const h = hash3(x, y, z, seed);
          const idx = (weave + Math.floor(h * (palette.length - 1))) % palette.length;
          g.set(x, y, z, palette[idx], mat);
        }
      }
    }
  }
}

export function build(assetId = id, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Grounded stone anchor shoes & timber base sill flush at z = 0
  for (let z = 0; z < D; z++) {
    for (let x = 2; x <= 43; x++) {
      const isLeftFoot = x >= 2 && x <= 7;
      const isRightFoot = x >= 38 && x <= 43;
      const isBackSill = z >= 0 && z <= 3;
      const isLowerDeck = z >= 0 && z <= 13 && x >= 4 && x <= 41;
      if (isLeftFoot || isRightFoot || isBackSill) {
        for (let y = 0; y <= 1; y++) {
          const h = hash3(x, y, z, 13);
          g.set(x, y, z, STONE_BASE[Math.floor(h * STONE_BASE.length)], 'stone');
        }
      } else if (isLowerDeck && z % 3 !== 2) {
        // Slatted bottom shelf resting directly on crossbeams at y=0..1
        g.set(x, 0, z, TIMBER_DARK[0], 'timber');
        g.set(x, 1, z, plankXZ(x, 1, z), 'timber');
      }
    }
  }

  // Front stretcher rail at y=0..2, z=12..13
  for (let x = 2; x <= 43; x++) {
    g.set(x, 0, 13, TIMBER_DARK[0], 'timber');
    g.set(x, 1, 13, TIMBER_MID[0], 'timber');
    g.set(x, 1, 12, TIMBER_MID[1], 'timber');
  }

  // 2. Main mortised rear uprights flush at z = 0..2 (x=3..5 and x=40..42, y=2..30)
  for (const [ux0, ux1] of [[3, 5], [40, 42]]) {
    for (let y = 2; y <= 30; y++) {
      for (let z = 0; z <= 2; z++) {
        for (let x = ux0; x <= ux1; x++) {
          const isIronBracket = (y === 2 || y === 3 || y === 29) && z === 2;
          g.set(
            x, y, z,
            isIronBracket ? IRON[0] : TIMBER_DARK[Math.floor(hash3(x, y, z, 29) * TIMBER_DARK.length)],
            isIronBracket ? 'forged_metal' : 'timber'
          );
        }
      }
    }

    // Slanted A-frame front legs anchored at z=12..14 (y=2) sloping up to z=2..4 (y=29)
    for (let y = 2; y <= 29; y++) {
      const t = (y - 2) / 27;
      const zFront = Math.round(13 - t * 10);
      for (let dz = -1; dz <= 0; dz++) {
        const z = Math.max(0, zFront + dz);
        for (let x = ux0; x <= ux1; x++) {
          const peg = (y === 8 || y === 16 || y === 24) && x === ux0 + 1 && dz === 0;
          g.set(x, y, z, peg ? ENDGRAIN[0] : TIMBER_MID[Math.floor(hash3(x, y, z, 37) * TIMBER_MID.length)], peg ? 'endgrain' : 'timber');
        }
      }
      // Horizontal side tie-bars at y=8, 16, 24
      if (y === 8 || y === 16 || y === 24) {
        for (let z = 0; z <= zFront; z++) {
          g.set(ux0, y, z, TIMBER_DARK[1], 'timber');
          g.set(ux1, y, z, TIMBER_DARK[1], 'timber');
          g.set(ux0 + 1, y, z, TIMBER_MID[0], 'timber');
        }
      }
    }
  }

  // Rear diagonal cross-brace panels flush at z = 0..1
  for (let y = 3; y <= 28; y++) {
    const t = (y - 3) / 25;
    const xA = Math.round(6 + t * 33);
    const xB = Math.round(39 - t * 33);
    for (const bx of [xA, xB]) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = bx + dx;
        if (x >= 6 && x <= 39) g.set(x, y, 0, TIMBER_DARK[2], 'timber');
      }
    }
  }

  // 3. Three horizontal timber display dowels (x = 3..42)
  const tiers = [
    { y: 24, z: 6 },  // Top tier: Indigo bolts
    { y: 16, z: 9 },  // Middle tier: Crimson & Ochre bolts
    { y: 8, z: 11 },  // Lower tier: Linen bolts
  ];
  for (const tier of tiers) {
    for (let x = 2; x <= 43; x++) {
      g.set(x, tier.y, tier.z, ENDGRAIN[x % ENDGRAIN.length], 'endgrain');
      g.set(x, tier.y - 1, tier.z, TIMBER_DARK[0], 'timber');
      // Brass end caps protruding at x=2, x=43
      if (x === 2 || x === 43) {
        g.set(x, tier.y, tier.z, BRASS[1], 'brass');
      }
    }
    // Back timber ledger rail against z=0..1 for strength
    for (let x = 5; x <= 40; x++) {
      g.set(x, tier.y, 1, TIMBER_DARK[1], 'timber');
      g.set(x, tier.y - 1, 1, TIMBER_DARK[0], 'timber');
    }
  }

  // 4. Rolled Fabric Bolts seated securely on each display dowel
  // Top tier: Two rich Indigo & Deep Blue silk/wool bolts
  fillBolt(g, 7, 22, 26, 6, 2.2, INDIGO, 'silk', 101);
  fillBolt(g, 24, 38, 26, 6, 2.0, [0x2a4d69, 0x376385, 0x4579a1, 0x203b52], 'fabric', 109);

  // Pleated indigo drape cascading cleanly down from left bolt over the rail (z=8..9, y=19..26)
  for (let x = 11; x <= 17; x++) {
    const foldZ = 8 + (x % 2);
    g.set(x, 26, 8, INDIGO[2], 'silk');
    g.set(x, 25, 8, INDIGO[1], 'silk');
    g.set(x, 25, foldZ, INDIGO[1], 'silk');
    const len = 5 + (x % 3);
    for (let dy = 0; dy < len; dy++) {
      const y = 24 - dy;
      g.set(x, y, foldZ, INDIGO[(x + dy) % INDIGO.length], 'silk');
    }
  }

  // Middle tier: Crimson velvet bolt (left) + Ochre wool bolt (right)
  fillBolt(g, 7, 21, 18, 9, 2.2, CRIMSON, 'silk', 127);
  fillBolt(g, 23, 38, 18, 9, 2.1, OCHRE, 'fabric', 137);

  // Crimson hanging corner swatch draping down to y = 11
  for (let x = 13; x <= 18; x++) {
    const fz = 11 + ((x % 2 === 0) ? 1 : 0);
    g.set(x, 18, 11, CRIMSON[2], 'silk');
    g.set(x, 17, 11, silkXY(x, 17, 11), 'silk');
    for (let y = 12; y <= 17; y++) {
      g.set(x, y, fz, silkXY(x, y, fz), 'silk');
    }
  }

  // Lower tier: Unbleached natural Linen bolts resting firmly on rail
  fillBolt(g, 7, 22, 10, 11, 2.0, LINEN, 'fabric', 149);
  fillBolt(g, 24, 38, 10, 11, 1.9, [0xb8ab90, 0xc9bc9f, 0xd8cbb0, 0xa5987e], 'fabric', 157);

  // Spare folded linen & indigo bolt stack resting directly on the bottom slatted shelf (y=2..5, z=4..9)
  fillBolt(g, 8, 20, 3, 6, 1.6, LINEN, 'fabric', 167);
  fillBolt(g, 24, 36, 3, 6, 1.6, INDIGO, 'fabric', 173);

  // 5. Scalloped timber cornice canopy header flush at z = 0..7, y = 30..33
  for (let z = 0; z <= 7; z++) {
    for (let x = 1; x <= 44; x++) {
      const corniceH = z <= 2 ? 32 : 31;
      for (let y = 30; y <= corniceH; y++) {
        g.set(x, y, z, plankXY(x, y, z), 'timber');
      }
      if (z === 7 && x % 2 === 0) {
        g.set(x, 29, 7, TIMBER_DARK[0], 'timber');
      }
    }
  }
  // Roof peak trim + brass crest plate at center front
  for (let x = 18; x <= 27; x++) {
    g.set(x, 32, 3, TIMBER_DARK[0], 'timber');
    g.set(x, 33, 2, IRON[0], 'forged_metal');
  }
  for (let x = 19; x <= 26; x++) {
    const isBorder = x === 19 || x === 26;
    g.set(x, 31, 8, isBorder ? BRASS[1] : IRON[1], isBorder ? 'brass' : 'forged_metal');
    g.set(x, 30, 8, isBorder ? BRASS[1] : BRASS[0], 'brass');
  }

  // 6. Side brass spool rack on right upright (x = 43..46, z = 4..8, y = 12..21)
  for (const [sy, col] of [[14, CRIMSON], [18, OCHRE], [21, TEAL_THREAD]]) {
    g.set(43, sy, 4, IRON[0], 'forged_metal');
    g.set(44, sy, 4, BRASS[0], 'brass');
    for (let dx = 45; dx <= 46; dx++) {
      g.set(dx, sy, 4, col[0], 'fabric');
      g.set(dx, sy + 1, 4, col[1], 'fabric');
      g.set(dx, sy, 5, col[0], 'fabric');
    }
    g.set(45, sy + 2, 4, ENDGRAIN[0], 'endgrain');
    g.set(45, sy - 1, 4, ENDGRAIN[1], 'endgrain');
  }

  return finish(assetId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(id, ctx);
}

export default build;
