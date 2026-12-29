/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3w_inst_gourd_bamboo_hulusi_flute.js
 * Phase 3 Wave P3A30 Part B portable instrument module:
 * `c3_mf_inst_gourd_bamboo_hulusi_flute` (雾沼葫芦竹丝 / Mistfen Gourd Bamboo Hulusi Flute).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.45m long with tassel):
 * - Natural golden-brown bottle gourd windchest sculpted with a pinched waist and adorned
 *   with dark-sepia pyrography mist-cloud scrolls and apothecary herb leaves (grounded
 *   cleanly on the gourd belly at y = 0, no display stand or pedestal).
 * - Translucent emerald-jade tapered mouthpiece (`translucent_crystal`) fitted into a
 *   burnished copper neck collar (`metallic_forged`) with a hollowed blow opening.
 * - Three dark-green mottled purple-bamboo pipes (1 central melody pipe + 2 asymmetric
 *   flanking drone pipes), all with genuinely hollow open tail bores, raised bamboo nodes,
 *   copper ferrules, and 7 precision recessed tone holes (6 top + 1 underside thumb hole).
 * - Sculpted emerald-green silk Chinese knot with a central jade bead and flowing tassel
 *   draping naturally onto y = 0.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_mf_inst_gourd_bamboo_hulusi_flute';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail traditional woodwind standard (<= 0.005m)
const DIM_X = 96; // 0.480m
const DIM_Y = 22; // 0.110m
const DIM_Z = 24; // 0.120m

const CY = 9;
const CZ = 11;

const SIZE_M = Object.freeze([0.46, 0.095, 0.095]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'hulusi',
      'woodwind',
      'mistfen',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 3) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function gourdRadius(x) {
  // Natural bottle-gourd silhouette from neck (x=10) through pinched waist (x=15) to plump belly (x=25..33)
  if (x < 10 || x > 33) return 0;
  if (x <= 15) {
    const u = (x - 10) / 5;
    return 3.2 + Math.sin(u * Math.PI) * 1.1;
  }
  const u = (x - 15) / 18; // 0..1
  return 3.4 + Math.pow(Math.sin(u * Math.PI * 0.86), 0.78) * 5.8;
}

function addHollowBambooPipe(g, x0, x1, cy, cz, rOut, nodeXs, hasToneHoles, P) {
  const rIn = rOut > 2.3 ? 1.15 : 0.95;
  for (let x = x0; x <= x1; x += 1) {
    const isNode = nodeXs.includes(x);
    const isFerrule = x >= x1 - 2 || x <= x0 + 1;
    const rEff = isNode || isFerrule ? rOut + 0.35 : rOut;

    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const py = cy + dy;
        const pz = cz + dz;
        if (py < 0 || py >= g.dimY || pz < 0 || pz >= g.dimZ) continue;
        const d = Math.hypot(dy, dz);
        if (d > rEff) continue;

        // Truly hollow open acoustic bore inside every bamboo pipe
        if (d <= rIn) {
          if (x === x0 + 2) g.set(x, py, pz, P.boreDark, 'timber');
          continue;
        }

        if (isFerrule) {
          const isJadeBand = x === x1 - 2 && rOut > 2.3;
          if (isJadeBand) {
            g.set(x, py, pz, P.jadeCore, 'glass');
          } else {
            g.set(x, py, pz, dy > 0 ? P.copperBright : P.copperMid, 'brass');
          }
        } else {
          // Mottled dark-green & smoky purple-bamboo culm with raised pale-olive nodes
          const isInnerWall = d < rIn + 0.6;
          const bCol = isInnerWall
            ? P.boreDark
            : isNode
              ? P.bambooNode
              : (x + dy * 3 + dz * 5) % 5 === 0
                ? P.bambooPurple
                : dy > 0
                  ? P.bambooGreen
                  : P.bambooDark;
          g.set(x, py, pz, bCol, 'timber');
        }
      }
    }
  }

  // 7 precision recessed tone holes on the central melody pipe (6 top + 1 underside thumb hole)
  if (hasToneHoles) {
    const topHoles = [40, 45, 50, 55, 60, 65];
    for (const hx of topHoles) {
      g.clear(hx, cy + 3, cz);
      g.clear(hx, cy + 2, cz);
      g.set(hx, cy - 1, cz, P.boreDark, 'timber');
      // Subtle pyro-scorched dark rim around each carved tone hole
      g.set(hx - 1, cy + 2, cz, P.pyroDark, 'timber');
      g.set(hx + 1, cy + 2, cz, P.pyroDark, 'timber');
    }
    // 7th tone hole: underside thumb hole at x = 38
    g.clear(38, cy - 3, cz);
    g.clear(38, cy - 2, cz);
    g.set(38, cy + 1, cz, P.boreDark, 'timber');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    // Natural golden-brown bottle gourd & sepia pyrography ('plaster')
    gourdDeep: coarsePaint('plaster', 0x7a4e1e, 3),
    gourdMid: coarsePaint('plaster', 0xb3782e, 3),
    gourdWarm: 0xd49a44,
    gourdHighlight: 0xe6b863,
    pyroDark: 0x2e1a0c,
    pyroMid: 0x523117,
    // Dark-green & smoky purple-bamboo pipes ('timber')
    bambooDark: 0x1a3022,
    bambooGreen: coarsePaint('timber', 0x2a4f34, 3),
    bambooPurple: 0x3b2c38,
    bambooNode: 0x5a7350,
    boreDark: 0x101210,
    // Burnished copper & brass ferrules ('brass')
    copperDark: 0x733c1e,
    copperMid: coarsePaint('metal', 0xb86632, 3),
    copperBright: 0xe39554,
    brassAccent: 0xdcb352,
    // Translucent emerald jade mouthpiece & beads ('glass')
    jadeDeep: 0x177d4c,
    jadeCore: 0x36c77d,
    jadeBright: 0x8effbf,
    // Chinese-knot emerald silk tassel ('silk')
    silkDeep: 0x145732,
    silkEmerald: coarsePaint('silk', 0x269956, 3),
    silkBright: 0x66db92,
  };

  // =========================================================================
  // 1. TRANSLUCENT EMERALD-JADE MOUTHPIECE & COPPER NECK COLLAR (x = 2..11)
  // =========================================================================
  for (let x = 2; x <= 9; x += 1) {
    const r = 1.8 + ((x - 2) / 7) * 1.3;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r) continue;
        // Hollow blow-slot channel entering the mouthpiece tip (`x = 2..5`)
        if (d <= 0.85 && x <= 5) continue;
        const jCol = dy > 1 ? P.jadeBright : dy < -1 ? P.jadeDeep : P.jadeCore;
        g.set(x, CY + dy, CZ + dz, jCol, 'glass');
      }
    }
  }
  // Engraved burnished-copper neck collar joining mouthpiece to gourd (`x = 9..11`)
  for (let x = 9; x <= 11; x += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= 3.6 && d >= 1.5) {
          g.set(x, CY + dy, CZ + dz, x === 10 ? P.brassAccent : P.copperMid, 'brass');
        }
      }
    }
  }

  // =========================================================================
  // 2. GOLDEN-BROWN BOTTLE GOURD WITH CLOUD & HERB PYROGRAPHY (x = 11..33)
  // =========================================================================
  for (let x = 11; x <= 33; x += 1) {
    const r = gourdRadius(x);
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const py = CY + dy;
        const pz = CZ + dz;
        if (py < 0 || py >= g.dimY || pz < 0 || pz >= g.dimZ) continue;
        const d = Math.hypot(dy, dz);
        if (d > r) continue;

        const isSkin = d >= r - 1.3;
        const ang = Math.atan2(dz, dy);
        // Swirling mist-cloud & apothecary herb pyrography etched on gourd outer skin (`x = 17..30`)
        const cloudWave = Math.sin(x * 0.65 + ang * 3.0) + Math.cos(x * 0.35 - ang * 2.0);
        const isPyroCloud = isSkin && x >= 17 && x <= 30 && Math.abs(cloudWave) < 0.24;
        const isPyroHerb = isSkin && x >= 19 && x <= 29 && Math.abs(Math.sin(ang * 4.0) * 3.0 + (x - 24) * 0.6) < 0.38;

        let col;
        if (isPyroCloud) {
          col = P.pyroDark;
        } else if (isPyroHerb) {
          col = P.pyroMid;
        } else if (dy >= r * 0.45) {
          col = P.gourdHighlight;
        } else if (dy <= -r * 0.45) {
          col = P.gourdDeep;
        } else {
          col = (x + Math.round(ang * 2)) % 4 === 0 ? P.gourdWarm : P.gourdMid;
        }
        g.set(x, py, pz, col, 'plaster');
      }
    }
  }

  // Burnished copper waist band & rear 3-pipe socket collar ('brass')
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 4.3 && d >= 3.1) {
        g.set(15, CY + dy, CZ + dz, P.copperBright, 'brass');
      }
    }
  }
  clampBox(g, 32, CY - 3, CZ - 7, 33, CY + 3, CZ + 7, P.copperMid, 'brass');
  clampBox(g, 33, CY - 2, CZ - 6, 33, CY + 2, CZ + 6, P.brassAccent, 'brass');

  // =========================================================================
  // 3. THREE HOLLOW DARK-GREEN PURPLE-BAMBOO PIPES (x = 33..80)
  // =========================================================================
  // Central melody pipe (`主管`, x = 33..80, 7 precision recessed tone holes)
  addHollowBambooPipe(g, 33, 80, CY, CZ, 2.55, [42, 58, 73], true, P);
  // Short drone pipe (`-Z 副管`, x = 33..63)
  addHollowBambooPipe(g, 33, 63, CY, CZ - 5, 2.05, [44, 57], false, P);
  // Medium drone pipe (`+Z 副管`, x = 33..69)
  addHollowBambooPipe(g, 33, 69, CY, CZ + 5, 2.05, [46, 61], false, P);

  // Burnished copper triple-pipe binding clamp (`x = 52..54`)
  clampBox(g, 52, CY - 2, CZ - 7, 54, CY + 2, CZ + 7, P.copperMid, 'brass');
  clampBox(g, 53, CY - 2, CZ - 7, 53, CY + 2, CZ + 7, P.brassAccent, 'brass');

  // =========================================================================
  // 4. CHINESE KNOT & EMERALD SILK TASSEL (x = 76..93, draping onto y = 0)
  // =========================================================================
  // Silk suspension cord tied around the copper tail ferrule & draping gracefully downward
  clampBox(g, 77, CY - 3, CZ + 2, 79, CY - 1, CZ + 4, P.silkEmerald, 'silk');
  clampBox(g, 78, 5, CZ + 4, 80, CY - 2, CZ + 5, P.silkDeep, 'silk');

  // Sculpted diamond Chinese Pan-Chang knot (`x = 79..85, y = 2..6, z = CZ+3..CZ+8`)
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        const kx = 82 + dx;
        const kz = CZ + 5 + dz;
        const kCol = (dx + dz) % 2 === 0 ? P.silkEmerald : P.silkDeep;
        clampBox(g, kx, 3, kz, kx, 5, kz, kCol, 'silk');
      }
    }
  }
  // Central translucent emerald-jade bead set into the Chinese knot
  clampBox(g, 82, 4, CZ + 5, 82, 5, CZ + 5, P.jadeBright, 'glass');

  // Flowing multi-strand emerald silk tassel resting naturally on y = 0 (`x = 85..93`)
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const tx = 85 + i;
    const spreadZ = Math.round(1 + t * 2.0);
    const ty = Math.max(0, Math.round((1 - t) * 2.5));
    for (let dz = -spreadZ; dz <= spreadZ; dz += 1) {
      if (i > 6 && (dz + i) % 2 === 0) continue;
      const pz = CZ + 5 + dz;
      const sCol = dz === 0 ? P.silkBright : (i + dz) % 2 === 0 ? P.silkEmerald : P.silkDeep;
      clampBox(g, tx, 0, pz, tx, ty, pz, sCol, 'silk');
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '雾沼葫芦竹丝',
      nameZh: '雾沼葫芦竹丝',
      nameEn: 'Mistfen Gourd Bamboo Hulusi Flute',
      category: 'instrument',
      polityId: 'neutral_mistfen_apothecary_coven',
      voxelSize: VOXEL_SIZE,
      voxelSizeMeters: VOXEL_SIZE,
      gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
    },
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
