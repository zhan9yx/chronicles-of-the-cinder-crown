/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_clockwork_hurdy_gurdy.js
 * Phase 3 Wave P3A24 Part B collectible instrument module:
 * `c11_col_clockwork_hurdy_gurdy` (发条手摇风琴 / Clockwork Hurdy-Gurdy).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m musician (~0.69m long):
 * - Pear-shaped walnut & honey-spruce lute soundbox with ivory/ebony purfling and two
 *   genuinely recessed carved soundholes ringed with brass filigree rosettes.
 * - Walnut keybox with hinged lid and dual rows of crisp ivory-white & ebony tangent keys.
 * - Rosined maple friction wheel beneath an arched brass-trimmed wooden wheel cover,
 *   walnut tailpiece, notched bone bridge, 4 taut melody/drone strings, and 6-peg pegbox.
 * - Exposed meshing brass clockwork gear train (`brass`) on the tailblock driving
 *   a right-side S-shaped brass hand crank with a turned rosewood spinning knob.
 * - Grounded flat on the walnut soundbox base at y = 0 (no display stand or pedestal).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_clockwork_hurdy_gurdy';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // 6mm high-detail portable instrument standard (<= 0.008m)
const DIM_X = 122; // 0.732m
const DIM_Y = 38; // 0.228m
const DIM_Z = 52; // 0.312m

const CZ = 26;

const SIZE_M = Object.freeze([0.696, 0.186, 0.234]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'hurdy_gurdy',
      'string',
      'collectible',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function pearHalfWidth(x) {
  // Classic pear-shaped baroque hurdy-gurdy body profile from x=24 (neck shoulder) to x=94 (tailblock)
  if (x < 24 || x > 94) return 0;
  const u = (x - 24) / 70; // 0..1
  if (u < 0.72) {
    const t = u / 0.72;
    // Graceful pear expansion from half-width 6.5 up to 19.5
    return 6.5 + Math.pow(Math.sin(t * Math.PI * 0.5), 1.35) * 13.0;
  }
  const t = (u - 0.72) / 0.28;
  // Rounded lower bout closing smoothly to the tailblock (half-width ~7)
  return 7.0 + Math.cos(t * Math.PI * 0.5) * 12.5;
}

function addBrassGear(g, x0, x1, cy, cz, rOuter, rInner, teeth, colRim, colHub) {
  // Toothed brass clockwork gear in the Y-Z plane with spoke cutouts (`brass`)
  const maxR = Math.ceil(rOuter + 1.5);
  for (let dy = -maxR; dy <= maxR; dy += 1) {
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const toothWave = Math.cos(ang * teeth) > 0.15 ? 1.3 : 0;
      const inOuterRim = dist <= rOuter + toothWave && dist >= rInner;
      const inHub = dist <= 2.2;
      const inSpoke = dist < rInner && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
      if (inOuterRim || inHub || inSpoke) {
        const py = cy + dy;
        const pz = cz + dz;
        if (py >= 1 && py < g.dimY && pz >= 0 && pz < g.dimZ) {
          const col = inHub ? colHub : dist > rOuter ? colHub : colRim;
          clampBox(g, x0, py, pz, x1, py, pz, col, 'brass');
        }
      }
    }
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
    // Walnut soundbox & keybox (`timber`)
    walnutDeep: coarsePaint('timber', 0x3b2214, 4),
    walnutMid: coarsePaint('timber', 0x5c3720, 4),
    walnutWarm: coarsePaint('timber', 0x7a4c2d, 4),
    rosewood: coarsePaint('timber', 0x6b281c, 4),
    // Honey spruce soundboard & rosin wheel (`timber`)
    spruceWarm: coarsePaint('timber', 0xc99653, 4),
    sprucePale: coarsePaint('timber', 0xdeb06f, 4),
    rosinCream: 0xeddcb8,
    ebonyDark: 0x1d1816,
    cavityBlack: 0x110d0b,
    // Ivory tangent keys & bone bridge (`plaster`)
    ivoryLight: 0xf4efe2,
    ivoryWarm: 0xdfd5be,
    // Brass clockwork gears, rosettes, crank & fittings (`brass` / `forged_metal`)
    brassDark: 0x7a5720,
    brassMid: coarsePaint('metal', 0xc29238, 4),
    brassBright: 0xebd078,
    copperAccent: 0xb86635,
    steelAxle: 0x67737d,
  };

  // =========================================================================
  // 1. PEAR-SHAPED WALNUT SOUNDBOX & SPRUCE SOUNDBOARD (x = 24..94, y = 0..16)
  // =========================================================================
  for (let x = 24; x <= 94; x += 1) {
    const hw = pearHalfWidth(x);
    const ihw = Math.round(hw);
    for (let y = 0; y <= 16; y += 1) {
      // Gentle lute-rib bevel on bottom 2 rows while keeping a broad flat resting base at y = 0
      const bevel = y === 0 ? 2 : y === 1 ? 1 : 0;
      const zSpan = Math.max(2, ihw - bevel);
      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        const z = CZ + dz;
        const isOuterEdge = Math.abs(dz) >= zSpan - 1 || x <= 25 || x >= 93;
        if (y === 16) {
          // Honey-spruce soundboard with ivory/ebony border purfling
          const col = isOuterEdge
            ? (x + z) % 2 === 0 ? P.ivoryWarm : P.ebonyDark
            : ((x + z) % 6 === 0 ? P.sprucePale : P.spruceWarm);
          g.set(x, y, z, col);
        } else if (y === 15) {
          g.set(x, y, z, isOuterEdge ? P.walnutDeep : P.spruceWarm);
        } else {
          // Ribbed walnut body sides with vertical lute-stave shading
          const staveCol = y % 4 === 0 ? P.walnutDeep : (Math.abs(dz) % 3 === 0 ? P.walnutWarm : P.walnutMid);
          g.set(x, y, z, staveCol);
        }
      }
    }
  }

  // Brass protective corner binding at tailblock & neck shoulder
  clampBox(g, 92, 2, CZ - 8, 94, 16, CZ + 8, P.brassDark, 'brass');
  clampBox(g, 93, 4, CZ - 6, 94, 15, CZ + 6, P.brassMid, 'brass');

  // =========================================================================
  // 2. CARVED RECESSED SOUNDHOLES WITH BRASS FILIGREE ROSETTES (x = 58..70)
  // =========================================================================
  for (const sSide of [-1, 1]) {
    const shZ = CZ + sSide * 12;
    const shX = 64;
    // Carve dark acoustic cavity 4 voxels deep into the soundboard
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d = Math.hypot(dx / 5.0, dz / 3.2);
        if (d <= 0.82) {
          for (let y = 13; y <= 16; y += 1) {
            g.set(shX + dx, y, shZ + dz, y === 13 ? P.cavityBlack : 0, 'timber');
          }
        } else if (d <= 1.08) {
          // Brass filigree rosette trim framing each soundhole
          g.set(shX + dx, 16, shZ + dz, (dx + dz) % 2 === 0 ? P.brassBright : P.brassMid, 'brass');
        }
      }
    }
    // Delicate central brass fretwork cross inside the rosette
    clampBox(g, shX - 3, 15, shZ, shX + 3, 15, shZ, P.brassMid, 'brass');
    clampBox(g, shX, 15, shZ - 2, shX, 15, shZ + 2, P.brassMid, 'brass');
  }

  // =========================================================================
  // 3. WALNUT KEYBOX & DUAL-ROW IVORY TANGENT KEYS (x = 18..62, y = 16..27)
  // =========================================================================
  // Main walnut keybox housing
  clampBox(g, 18, 16, CZ - 6, 62, 25, CZ + 6, P.walnutMid, 'timber');
  clampBox(g, 18, 16, CZ - 6, 62, 17, CZ + 6, P.walnutDeep, 'timber');
  // Inlaid hinged spruce-and-ebony keybox lid with brass hinges
  clampBox(g, 19, 26, CZ - 6, 61, 27, CZ + 6, P.walnutWarm, 'timber');
  clampBox(g, 21, 27, CZ - 4, 59, 27, CZ + 4, P.sprucePale, 'timber');
  for (const hx of [24, 40, 56]) {
    clampBox(g, hx - 1, 25, CZ - 6, hx + 1, 27, CZ - 5, P.brassBright, 'brass');
  }

  // Lower diatonic row: 11 crisp ivory-white tangent keys protruding on +Z side (z = 32..36)
  for (let k = 0; k < 11; k += 1) {
    const kx = 21 + k * 4;
    clampBox(g, kx, 18, CZ + 6, kx + 2, 20, CZ + 10, P.ivoryLight, 'plaster');
    clampBox(g, kx, 18, CZ + 9, kx + 2, 19, CZ + 10, P.ivoryWarm, 'plaster');
  }
  // Upper chromatic row: 7 ebony-capped ivory keys slightly recessed above
  for (const kIdx of [0, 1, 3, 4, 5, 7, 8]) {
    const kx = 23 + kIdx * 4;
    clampBox(g, kx, 22, CZ + 6, kx + 1, 24, CZ + 9, P.ivoryLight, 'plaster');
    clampBox(g, kx, 23, CZ + 8, kx + 1, 24, CZ + 9, P.ebonyDark, 'timber');
  }

  // =========================================================================
  // 4. ROSIN FRICTION WHEEL & ARCHED WHEEL COVER (x = 64..82, y = 16..31)
  // =========================================================================
  // Rosined maple wheel rising through the soundboard slot
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dy = 0; dy <= 11; dy += 1) {
      if (Math.hypot(dx, dy) <= 7.2) {
        const col = Math.hypot(dx, dy) > 5.8 ? P.rosinCream : P.spruceWarm;
        clampBox(g, 73 + dx, 16 + dy, CZ - 2, 73 + dx, 16 + dy, CZ + 2, col, 'timber');
      }
    }
  }
  // Arched walnut & brass-bound wheel cover (`松香木轮盖`)
  for (let dx = -9; dx <= 9; dx += 1) {
    const archY = 17 + Math.round(Math.cos((dx / 9.5) * Math.PI * 0.5) * 13.0);
    const isTrim = Math.abs(dx) === 9 || Math.abs(dx) === 4 || dx === 0;
    clampBox(
      g,
      73 + dx,
      archY - 1,
      CZ - 5,
      73 + dx,
      archY,
      CZ + 5,
      isTrim ? P.brassMid : P.walnutWarm,
      isTrim ? 'brass' : 'timber',
    );
    // Side cheek flanges enclosing the wheel cover
    clampBox(g, 73 + dx, 17, CZ - 5, 73 + dx, archY - 1, CZ - 5, P.walnutDeep, 'timber');
    clampBox(g, 73 + dx, 17, CZ + 5, 73 + dx, archY - 1, CZ + 5, P.walnutDeep, 'timber');
  }
  // Brass wheel-cover clasp latches on both sides
  clampBox(g, 72, 17, CZ - 6, 74, 20, CZ - 5, P.brassBright, 'brass');
  clampBox(g, 72, 17, CZ + 5, 74, 20, CZ + 6, P.brassBright, 'brass');

  // =========================================================================
  // 5. PEGBOX, 6 TUNING PEGS, BRIDGE, TAILPIECE & STRINGS (x = 4..92)
  // =========================================================================
  // Carved walnut neck & slotted pegbox (`x = 5..24, y = 13..24`)
  clampBox(g, 14, 13, CZ - 5, 24, 23, CZ + 5, P.walnutMid, 'timber');
  clampBox(g, 6, 15, CZ - 4, 15, 22, CZ + 4, P.walnutDeep, 'timber');
  // Carved scroll finial at the head (`x = 3..7`)
  clampBox(g, 3, 17, CZ - 3, 6, 23, CZ + 3, P.walnutWarm, 'timber');
  clampBox(g, 3, 21, CZ - 2, 5, 24, CZ + 2, P.brassMid, 'brass');

  // 6 Tuning Pegs (`调音轴`, 3 on -Z side, 3 on +Z side) with ebony paddles & brass collars
  for (let i = 0; i < 3; i += 1) {
    const px = 8 + i * 4;
    // -Z pegs
    clampBox(g, px, 18, CZ - 9, px + 1, 19, CZ - 5, P.ebonyDark, 'timber');
    clampBox(g, px - 1, 17, CZ - 11, px + 1, 20, CZ - 9, P.ebonyDark, 'timber');
    clampBox(g, px, 18, CZ - 5, px + 1, 19, CZ - 4, P.brassBright, 'brass');
    // +Z pegs
    clampBox(g, px, 18, CZ + 5, px + 1, 19, CZ + 9, P.ebonyDark, 'timber');
    clampBox(g, px - 1, 17, CZ + 9, px + 1, 20, CZ + 11, P.ebonyDark, 'timber');
    clampBox(g, px, 18, CZ + 4, px + 1, 19, CZ + 5, P.brassBright, 'brass');
  }

  // Notched bone-and-ebony bridge (`x = 83`) & walnut tailpiece (`x = 85..92`)
  clampBox(g, 83, 17, CZ - 7, 84, 21, CZ + 7, P.ebonyDark, 'timber');
  clampBox(g, 83, 21, CZ - 6, 84, 22, CZ + 6, P.ivoryLight, 'plaster');
  clampBox(g, 85, 17, CZ - 6, 92, 20, CZ + 6, P.walnutDeep, 'timber');
  clampBox(g, 87, 20, CZ - 5, 91, 20, CZ + 5, P.brassMid, 'brass');

  // 4 Taut Strings (2 drone brass strings flanking keybox + 2 upper melody strings)
  clampBox(g, 10, 21, CZ - 7, 88, 21, CZ - 7, P.brassBright, 'brass');
  clampBox(g, 10, 21, CZ + 7, 88, 21, CZ + 7, P.brassBright, 'brass');
  clampBox(g, 10, 22, CZ - 2, 18, 22, CZ - 2, P.ivoryLight, 'silk');
  clampBox(g, 10, 22, CZ + 2, 18, 22, CZ + 2, P.ivoryLight, 'silk');
  clampBox(g, 81, 22, CZ - 2, 88, 22, CZ - 2, P.ivoryLight, 'silk');
  clampBox(g, 81, 22, CZ + 2, 88, 22, CZ + 2, P.ivoryLight, 'silk');

  // =========================================================================
  // 6. EXPOSED BRASS CLOCKWORK GEAR TRAIN & S-SHAPED CRANK (x = 94..119)
  // =========================================================================
  // Main brass drive gear on tailblock (centered at y = 11, z = CZ)
  addBrassGear(g, 95, 97, 11, CZ, 7.2, 5.2, 12, P.brassMid, P.brassBright);
  // Secondary meshing clockwork escapement gear (offset at y = 17, z = CZ - 9)
  addBrassGear(g, 95, 96, 17, CZ - 9, 4.6, 3.0, 9, P.copperAccent, P.brassBright);
  // Copper mainspring barrel drum on the opposite side (y = 14, z = CZ + 9)
  clampBox(g, 94, 10, CZ + 6, 98, 17, CZ + 12, P.copperAccent, 'brass');
  clampBox(g, 95, 12, CZ + 8, 99, 15, CZ + 10, P.brassBright, 'brass');

  // Steel main drive axle protruding from the main brass gear
  clampBox(g, 96, 10, CZ - 1, 104, 12, CZ + 1, P.steelAxle, 'forged_metal');

  // Right-side S-shaped curved brass hand crank arm (`x = 103..110`)
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const cy = Math.round(11 + t * 10.0 + Math.sin(t * Math.PI * 2) * 1.4);
    const cz = Math.round(CZ + Math.sin(t * Math.PI) * 5.5 + t * 6.0);
    const cx = Math.round(103 + Math.sin(t * Math.PI * 0.5) * 4.5);
    const col = t > 0.6 ? P.brassBright : P.brassMid;
    clampBox(g, cx, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, col, 'brass');
  }

  // Turned rosewood spinning crank handle knob (`x = 108..118, y = 19..23, z = 30..34`)
  clampBox(g, 108, 20, CZ + 5, 110, 22, CZ + 7, P.brassDark, 'brass');
  clampBox(g, 110, 19, CZ + 4, 116, 23, CZ + 8, P.rosewood, 'timber');
  clampBox(g, 112, 19, CZ + 4, 114, 23, CZ + 8, P.walnutWarm, 'timber');
  // Brass end-cap nut securing the spinning wooden handle
  clampBox(g, 117, 20, CZ + 5, 118, 22, CZ + 7, P.brassBright, 'brass');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '发条手摇风琴',
      nameZh: '发条手摇风琴',
      nameEn: 'Clockwork Hurdy-Gurdy',
      category: 'instrument',
      polityId: 'neutral_collector',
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
