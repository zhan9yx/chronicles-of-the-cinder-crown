/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3w_inst_brass_reed_portative_organ.js
 * Phase 3 Wave P3A27 Part B portable instrument module:
 * `c3_cw_inst_brass_reed_portative_organ` (发条黄铜簧片便携风琴 / Brass-Reed Clockwork Portative Organ).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m musician (~0.50m wide x ~0.58m tall):
 * - Riveted brass and polished mahogany windchest case grounded cleanly at y = 0 (no stand).
 * - Graduated double rank of red-copper reed pipes and brass resonators (`metallic_forged`)
 *   with recessed labium mouths, brass tuning collars, and genuinely hollow open top bores.
 * - Miniature circular brass air-pressure gauge dial with cream enamel face, tick marks,
 *   and crimson needle plumbed to the windchest via a copper manifold tube.
 * - Front mahogany keybed with 14 ivory-white natural keys and 10 raised ebony accidentals.
 * - Rear wedge-shaped pleated leather folding bellows and right-side meshing brass clockwork
 *   gears driving a curved brass & mahogany hand-crank blower handle.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_cw_inst_brass_reed_portative_organ';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // 6mm high-detail clockwork instrument standard (<= 0.008m)
const DIM_X = 88; // 0.528m
const DIM_Y = 98; // 0.588m
const DIM_Z = 54; // 0.324m

const SIZE_M = Object.freeze([0.432, 0.57, 0.27]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'portative_organ',
      'clockwork',
      'keyboard',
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

function addHollowPipe(g, cx, cz, yBase, yTop, isCopper, P) {
  const bodyMain = isCopper ? P.copperMid : P.brassMid;
  const bodyBright = isCopper ? P.copperBright : P.brassBright;
  const bodyDark = isCopper ? P.copperDark : P.brassDark;

  // Tapered brass foot rising from the windchest toe-board (`yBase..yBase+4`)
  clampBox(g, cx, yBase, cz, cx + 1, yBase + 1, cz + 1, P.brassDark, 'brass');
  clampBox(g, cx - 1, yBase + 2, cz - 1, cx + 2, yBase + 4, cz + 2, P.brassMid, 'brass');

  // Main cylindrical-octagonal pipe body (`4x4` footprint with chamfered corners)
  for (let y = yBase + 5; y <= yTop; y += 1) {
    const isRing = y === yBase + 5 || y === yTop - 1 || y === yTop;
    const isMouth = y >= yBase + 6 && y <= yBase + 8;
    for (let dx = -1; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        const isCorner = (dx === -1 || dx === 2) && (dz === -1 || dz === 2);
        if (isCorner) continue;
        const isCore = (dx === 0 || dx === 1) && (dz === 0 || dz === 1);
        const px = cx + dx;
        const pz = cz + dz;

        // Truly hollow open pipe bore at the top 5 voxels (`y >= yTop - 4`)
        if (isCore && y >= yTop - 4) {
          if (y === yTop - 4) {
            g.set(px, y, pz, P.cavityBlack, 'timber');
          } else {
            g.clear(px, y, pz);
          }
          continue;
        }

        // Recessed dark labium mouth on the front face (`dz === 2`)
        if (isMouth && dz === 2 && (dx === 0 || dx === 1)) {
          g.set(px, y, pz, P.cavityBlack, 'timber');
          continue;
        }

        const col = isRing
          ? P.brassBright
          : dx === 2 || dz === 2
            ? bodyBright
            : dx === -1
              ? bodyDark
              : bodyMain;
        g.set(px, y, pz, col, 'brass');
      }
    }
  }
}

function addBrassGear(g, x0, x1, cy, cz, rOuter, rInner, teeth, colRim, colHub) {
  const maxR = Math.ceil(rOuter + 1.5);
  for (let dy = -maxR; dy <= maxR; dy += 1) {
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const toothWave = Math.cos(ang * teeth) > 0.15 ? 1.25 : 0;
      const inOuterRim = dist <= rOuter + toothWave && dist >= rInner;
      const inHub = dist <= 2.1;
      const inSpoke = dist < rInner && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
      if (inOuterRim || inHub || inSpoke) {
        const py = cy + dy;
        const pz = cz + dz;
        if (py >= 1 && py < g.dimY && pz >= 0 && pz < g.dimZ) {
          const col = inHub || dist > rOuter ? colHub : colRim;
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
    // Polished mahogany case ('timber')
    mahoganyDeep: coarsePaint('timber', 0x3a1610, 3),
    mahoganyMid: coarsePaint('timber', 0x5e2418, 3),
    mahoganyWarm: coarsePaint('timber', 0x823624, 3),
    // Pleated oiled leather bellows ('fur')
    leatherDeep: 0x261712,
    leatherMid: coarsePaint('plaster', 0x452b21, 3),
    leatherFold: 0x633f30,
    // Ivory & ebony keyboard + gauge dial ('glaze')
    ivoryLight: 0xf5f0e1,
    ivoryWarm: 0xe0d6be,
    ebonyDark: 0x191716,
    cavityBlack: 0x0e0c0b,
    dialCream: 0xf7f2e4,
    needleRed: 0xc92424,
    // Burnished brass, red copper & steel ('brass' / 'iron')
    brassDark: 0x78561e,
    brassMid: coarsePaint('metal', 0xc29236, 3),
    brassBright: 0xedd177,
    copperDark: 0x753820,
    copperMid: coarsePaint('metal', 0xb85e37, 3),
    copperBright: 0xe38a59,
    steelAxle: 0x66727d,
  };

  // =========================================================================
  // 1. RIVETED BRASS & MAHOGANY WINDCHEST CASE (x = 12..66, y = 0..24, z = 16..34)
  // =========================================================================
  // Main mahogany windchest grounded flat at y = 0 (no external pedestal)
  clampBox(g, 12, 0, 16, 66, 24, 34, P.mahoganyMid, 'timber');
  clampBox(g, 13, 2, 16, 65, 22, 16, P.mahoganyDeep, 'timber');
  clampBox(g, 13, 2, 34, 65, 22, 34, P.mahoganyDeep, 'timber');
  // Recessed decorative front mahogany chest panel
  clampBox(g, 18, 4, 34, 60, 11, 34, P.mahoganyWarm, 'timber');

  // Riveted brass corner brackets & horizontal banding ('brass')
  clampBox(g, 12, 0, 16, 66, 2, 34, P.brassDark, 'brass');
  clampBox(g, 12, 22, 16, 66, 24, 34, P.brassMid, 'brass');
  for (const bx of [12, 65]) {
    clampBox(g, bx, 0, 16, bx + 1, 24, 18, P.brassMid, 'brass');
    clampBox(g, bx, 0, 32, bx + 1, 24, 34, P.brassMid, 'brass');
  }
  // Hammered copper rivets along front brass fascia
  for (let rx = 15; rx <= 63; rx += 6) {
    clampBox(g, rx, 1, 34, rx, 1, 35, P.copperBright, 'brass');
    clampBox(g, rx, 23, 34, rx, 23, 35, P.copperBright, 'brass');
  }

  // Diagonal mahogany & brass pipe-rack frame cradling the graduated pipes
  clampBox(g, 12, 24, 21, 14, 72, 28, P.mahoganyMid, 'timber');
  clampBox(g, 12, 70, 21, 14, 73, 28, P.brassBright, 'brass');
  clampBox(g, 64, 24, 21, 66, 44, 28, P.mahoganyMid, 'timber');
  clampBox(g, 64, 42, 21, 66, 45, 28, P.brassBright, 'brass');
  // Diagonal brass pipe-support crossbar tying left & right posts
  for (let x = 14; x <= 64; x += 1) {
    const t = (x - 14) / 50;
    const barY = Math.round(66 - t * 24);
    clampBox(g, x, barY, 24, x, barY + 1, 25, P.brassMid, 'brass');
    clampBox(g, x, barY - 16, 24, x, barY - 15, 25, P.brassDark, 'brass');
  }

  // =========================================================================
  // 2. BLACK-AND-WHITE IVORY KEYBOARD RANK (x = 13..65, y = 13..21, z = 34..48)
  // =========================================================================
  // Projecting mahogany keybed tray & curved cheek-blocks
  clampBox(g, 13, 13, 34, 65, 16, 48, P.mahoganyDeep, 'timber');
  clampBox(g, 13, 13, 47, 65, 15, 48, P.brassMid, 'brass');
  clampBox(g, 13, 16, 34, 15, 21, 47, P.mahoganyWarm, 'timber');
  clampBox(g, 63, 16, 34, 65, 21, 47, P.mahoganyWarm, 'timber');

  // 15 crisp ivory-white natural keys separated by dark seams
  for (let k = 0; k < 15; k += 1) {
    const kx = 17 + k * 3;
    clampBox(g, kx, 17, 35, kx + 1, 18, 46, P.ivoryLight, 'glaze');
    clampBox(g, kx, 17, 45, kx + 1, 17, 46, P.ivoryWarm, 'glaze');
    if (k < 14) {
      clampBox(g, kx + 2, 17, 35, kx + 2, 17, 46, P.ebonyDark, 'timber');
    }
  }
  // 10 raised ebony-black accidental keys in authentic 2-3-2-3 pattern
  for (const accIdx of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) {
    const ax = 18 + accIdx * 3;
    clampBox(g, ax, 19, 35, ax + 1, 20, 41, P.ebonyDark, 'glaze');
  }

  // =========================================================================
  // 3. GRADUATED HOLLOW RED-COPPER REED PIPES & BRASS RESONATORS (y = 24..95)
  // =========================================================================
  // Front primary rank: 9 graduated red-copper reed pipes (tallest on left -> shortest on right)
  for (let i = 0; i < 9; i += 1) {
    const px = 17 + i * 5;
    const yTop = Math.round(94 - i * 5.2);
    addHollowPipe(g, px, 28, 24, yTop, true, P);
  }
  // Rear secondary rank: 8 staggered burnished-brass resonator pipes behind the copper rank
  for (let i = 0; i < 8; i += 1) {
    const px = 19 + i * 5;
    const yTop = Math.round(80 - i * 4.5);
    addHollowPipe(g, px, 20, 24, yTop, false, P);
  }

  // =========================================================================
  // 4. MINIATURE BRASS AIR-PRESSURE GAUGE DIAL (x = 55..63, y = 26..34, z = 32..36)
  // =========================================================================
  const gX = 59;
  const gY = 30;
  const gZ = 34;
  // Curved copper pressure tube feeding the gauge from the windchest
  clampBox(g, gX, 23, gZ - 1, gX + 1, 27, gZ, P.copperMid, 'brass');
  // Circular brass bezel & cream enamel dial face with ticks & crimson needle
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.2) {
        if (d > 2.9) {
          clampBox(g, gX + dx, gY + dy, gZ - 1, gX + dx, gY + dy, gZ + 1, P.brassBright, 'brass');
        } else {
          g.set(gX + dx, gY + dy, gZ, P.dialCream, 'glaze');
          g.set(gX + dx, gY + dy, gZ - 1, P.brassDark, 'brass');
        }
      }
    }
  }
  // Dial tick marks & diagonal crimson pressure needle pointing to ~2 o'clock
  g.set(gX, gY + 2, gZ, P.ebonyDark, 'glaze');
  g.set(gX - 2, gY, gZ, P.ebonyDark, 'glaze');
  g.set(gX + 2, gY, gZ, P.ebonyDark, 'glaze');
  g.set(gX, gY, gZ + 1, P.brassDark, 'brass');
  g.set(gX + 1, gY + 1, gZ + 1, P.needleRed, 'glaze');
  g.set(gX + 2, gY + 2, gZ + 1, P.needleRed, 'glaze');

  // =========================================================================
  // 5. REAR PLEATED LEATHER FOLDING BELLOWS (x = 18..60, y = 2..22, z = 3..16)
  // =========================================================================
  // Hinged bottom mahogany board (`y = 2..3`) and angled upper mahogany pressure board
  clampBox(g, 18, 2, 4, 60, 3, 16, P.mahoganyDeep, 'timber');
  clampBox(g, 18, 2, 4, 60, 3, 5, P.brassMid, 'brass');
  for (let z = 4; z <= 16; z += 1) {
    const t = (z - 4) / 12; // 0 at rear outer lip -> 1 at windchest hinge
    const topY = Math.round(13 + t * 9.0);
    // Angled top bellows board
    clampBox(g, 18, topY, z, 60, topY + 1, z, z === 4 ? P.brassMid : P.mahoganyWarm, z === 4 ? 'brass' : 'timber');
    // 5 crisp accordion leather pleats filling the wedge between bottom & top boards
    for (let y = 4; y < topY; y += 1) {
      const pleatIn = (y % 4 === 0 || y % 4 === 3) ? 0 : 2;
      if (z >= 4 + pleatIn) {
        const lCol = y % 4 === 0 ? P.leatherFold : y % 2 === 0 ? P.leatherMid : P.leatherDeep;
        clampBox(g, 19 + pleatIn, y, z, 59 - pleatIn, y, z, lCol, 'fur');
      }
    }
  }
  // Brass bellows weight plate & hinge straps on top board
  clampBox(g, 33, 19, 10, 45, 20, 14, P.brassMid, 'brass');
  clampBox(g, 24, 21, 14, 27, 23, 17, P.brassBright, 'brass');
  clampBox(g, 51, 21, 14, 54, 23, 17, P.brassBright, 'brass');

  // =========================================================================
  // 6. RIGHT-SIDE CLOCKWORK GEARS & HAND-CRANK BLOWER HANDLE (x = 67..84)
  // =========================================================================
  // Large main brass blower drive gear (`y = 12, z = 25, r = 6.8`)
  addBrassGear(g, 67, 68, 12, 25, 6.8, 4.8, 12, P.brassMid, P.brassBright);
  // Secondary meshing copper/brass governor pinion (`y = 20, z = 18, r = 4.2`)
  addBrassGear(g, 67, 68, 20, 18, 4.2, 2.6, 8, P.copperMid, P.brassBright);
  // Steel drive axle protruding from the main gear
  clampBox(g, 67, 11, 24, 72, 13, 26, P.steelAxle, 'iron');

  // Curved brass S-crank arm (`x = 72..76`)
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const cy = Math.round(12 + t * 8.0);
    const cz = Math.round(25 + Math.sin(t * Math.PI) * 3.0 + t * 4.5);
    const cx = Math.round(72 + Math.sin(t * Math.PI * 0.5) * 3.0);
    clampBox(g, cx, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, t > 0.5 ? P.brassBright : P.brassMid, 'brass');
  }
  // Turned mahogany hand-crank blower grip (`x = 76..83, y = 19..22, z = 28..31`)
  clampBox(g, 76, 19, 28, 81, 21, 31, P.mahoganyWarm, 'timber');
  clampBox(g, 78, 19, 28, 79, 21, 31, P.mahoganyDeep, 'timber');
  clampBox(g, 82, 20, 29, 83, 20, 30, P.brassBright, 'brass');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '发条黄铜簧片便携风琴',
      nameZh: '发条黄铜簧片便携风琴',
      nameEn: 'Brass-Reed Clockwork Portative Organ',
      category: 'instrument',
      polityId: 'neutral_clockwork_relic_expedition',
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
