/**
 * @file src/content/packs/cultures/kingdom_morningstar/p3w_inst_abbey_chime_psaltery.js
 * Phase 3 Wave P3A29 Part B portable instrument module:
 * `c3_ms_inst_abbey_chime_psaltery` (修道院鸣钟萨泰里琴 / Abbey Chime Psaltery).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.45m wide x ~0.23m deep):
 * - Symmetrical Kingdom of Morningstar trapezoid gilded-walnut & honey-spruce resonance box
 *   with a genuinely hollow interior chamber and crimson-abbey inlaid trim (grounded flat at
 *   y = 0 with no display stand or pedestal).
 * - Twin genuinely hollowed Gothic rose-window soundholes framed by gilded 8-spoke radial
 *   tracery (`metallic_forged`) opening into the dark acoustic cavity.
 * - Eleven alternating gold and silver horizontal string courses anchored across diagonal
 *   bridges to 11 crisp ivory tuning pins and gilded hitch-pins.
 * - Delicate Gothic gilded belfry arch along the upper edge suspending three miniature
 *   liturgical gold chime bells with silver clappers, plus a pair of ivory-and-gold plucking
 *   quill plectra resting neatly beside the front edge.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ms_inst_abbey_chime_psaltery';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail liturgical luthiery standard (<= 0.006m)
const DIM_X = 96; // 0.480m
const DIM_Y = 26; // 0.130m
const DIM_Z = 56; // 0.280m

const CX = 48;

const SIZE_M = Object.freeze([0.445, 0.125, 0.24]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'psaltery',
      'string',
      'morningstar',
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

function trapHalfWidth(z) {
  // Classic medieval trapezoid psaltery: narrow upper edge (z=8, hw=22) -> wide front edge (z=46, hw=44)
  const u = Math.max(0, Math.min(1, (z - 8) / 38));
  return Math.round(22 + u * 22);
}

function addChimeBell(g, bx, bz, topY, P) {
  // Miniature flared liturgical gold bell (`brass`) with hollow rim & silver clapper (`forged_metal`)
  // Crown suspension loop
  g.set(bx, topY, bz, P.goldBright, 'brass');
  // Bell waist (`topY-1..topY-3`)
  clampBox(g, bx - 1, topY - 3, bz - 1, bx + 1, topY - 1, bz + 1, P.goldMid, 'brass');
  // Flared bell mouth rim (`topY-5..topY-4`)
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 2.35 && d >= 1.0) {
        g.set(bx + dx, topY - 4, bz + dz, P.goldBright, 'brass');
        g.set(bx + dx, topY - 5, bz + dz, d > 1.7 ? P.goldBright : P.goldDark, 'brass');
      }
    }
  }
  // Tiny hanging silver clapper bead peeking below the bell mouth
  g.set(bx, topY - 5, bz, P.silverBright, 'forged_metal');
  g.set(bx, topY - 6, bz, P.silverMid, 'forged_metal');
}

function addQuillPlectrum(g, x0, z0, dirX, P) {
  // Delicate medieval goose-quill plucking plectrum resting flat at y = 0..1 beside the front rim
  // Gilded finger-grip ferrule & tapered ivory shaft
  for (let i = 0; i <= 14; i += 1) {
    const px = x0 + dirX * i;
    const pz = z0 + Math.round(Math.sin(i * 0.22) * 0.8);
    if (i <= 2) {
      g.set(px, 0, pz, P.ivoryWarm, 'plaster');
    } else if (i <= 5) {
      clampBox(g, px, 0, pz, px, 1, pz, P.goldBright, 'brass');
    } else {
      // Feathered plume vane in cream ivory & crimson abbey trim
      const vaneW = i < 12 ? 1 : 0;
      g.set(px, 1, pz, P.ivoryLight, 'feather');
      clampBox(g, px, 0, pz - vaneW, px, 0, pz + vaneW, i % 3 === 0 ? P.crimsonAbbey : P.ivoryWarm, 'feather');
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
    // Polished walnut resonance box (`timber`)
    walnutDeep: coarsePaint('timber', 0x382012, 3),
    walnutMid: coarsePaint('timber', 0x59341d, 3),
    walnutWarm: coarsePaint('timber', 0x7a4b2b, 3),
    // Honey-spruce soundboard (`timber`) & crimson abbey border (`fabric`)
    spruceWarm: coarsePaint('timber', 0xc99654, 3),
    sprucePale: coarsePaint('timber', 0xe0b270, 3),
    crimsonAbbey: 0x8f1d24,
    cavityBlack: 0x100c0a,
    // Ivory tuning pins (`plaster`) & plucking quills (`feather`)
    ivoryLight: 0xf7f2e6,
    ivoryWarm: 0xe3d8bf,
    ebonyDark: 0x1e1917,
    // Gilded Morningstar gold (`brass`) & silver strings/clappers (`forged_metal`)
    goldDark: 0x8c661c,
    goldMid: coarsePaint('metal', 0xd1a238, 3),
    goldBright: 0xf5d676,
    silverMid: 0xbac7d1,
    silverBright: 0xebf4fa,
  };

  // =========================================================================
  // 1. GILDED WALNUT TRAPEZOID RESONANCE BOX (y = 0..10, z = 8..46, hollow inside)
  // =========================================================================
  for (let z = 8; z <= 46; z += 1) {
    const hw = trapHalfWidth(z);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = CX + dx;
      const isOuterWall = Math.abs(dx) >= hw - 2 || z <= 10 || z >= 44;
      const isRimEdge = Math.abs(dx) === hw || z === 8 || z === 46;

      // Solid walnut backplate at y = 0..1 (grounded flat at y = 0, no stand)
      g.set(px, 0, z, isRimEdge ? P.walnutDeep : P.walnutMid, 'timber');
      g.set(px, 1, z, isOuterWall ? P.walnutMid : P.cavityBlack, 'timber');

      // Outer walnut walls & gilded Morningstar cornice moldings (`y = 2..8`)
      if (isOuterWall) {
        for (let y = 2; y <= 8; y += 1) {
          if (isRimEdge && (y === 2 || y === 8)) {
            g.set(px, y, z, P.goldMid, 'brass');
          } else if (isRimEdge && y === 5) {
            g.set(px, y, z, P.crimsonAbbey, 'fabric');
          } else {
            g.set(px, y, z, y % 3 === 0 ? P.walnutWarm : P.walnutMid, 'timber');
          }
        }
      }

      // Honey-spruce soundboard (`y = 9..10`) with gilded & crimson abbey border purfling
      const isPurfling = Math.abs(dx) >= hw - 3 && Math.abs(dx) <= hw - 1 || z === 9 || z === 45;
      g.set(px, 9, z, isOuterWall ? P.walnutDeep : P.spruceWarm, 'timber');
      if (isRimEdge) {
        g.set(px, 10, z, P.goldBright, 'brass');
      } else if (isPurfling) {
        const isCrim = (px + z) % 2 === 0;
        g.set(px, 10, z, isCrim ? P.crimsonAbbey : P.walnutDeep, isCrim ? 'fabric' : 'timber');
      } else {
        g.set(px, 10, z, (px + z) % 5 === 0 ? P.sprucePale : P.spruceWarm, 'timber');
      }
    }
  }

  // =========================================================================
  // 2. TWIN HOLLOWED GOTHIC ROSE-WINDOW SOUNDHOLES (y = 9..10, z = 29)
  // =========================================================================
  for (const rSide of [-1, 1]) {
    const rx = CX + rSide * 14;
    const rz = 29;
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const d = Math.hypot(dx, dz);
        const px = rx + dx;
        const pz = rz + dz;
        if (d <= 5.4) {
          // Truly hollow opening straight into the dark acoustic chamber (`y = 9..10` cleared!)
          g.clear(px, 9, pz);
          g.clear(px, 10, pz);
          // Delicate gilded 8-spoke Gothic rose-window tracery suspended across the opening at y = 10
          const ang = Math.atan2(dz, dx);
          const spoke = Math.abs(Math.sin(ang * 4)) < 0.16 && d > 1.3;
          const innerRing = d >= 2.5 && d <= 3.2;
          if (d <= 1.2 || spoke || innerRing) {
            g.set(px, 10, pz, d <= 1.2 ? P.goldBright : P.goldMid, 'brass');
          }
        } else if (d <= 6.8) {
          // Ornate outer gilded rose-window rosette rim
          g.set(px, 10, pz, (dx + dz) % 2 === 0 ? P.goldBright : P.goldDark, 'brass');
        }
      }
    }
  }

  // =========================================================================
  // 3. DIAGONAL BRIDGES, 11 GOLD/SILVER STRINGS & IVORY TUNING PINS (y = 11..13)
  // =========================================================================
  // Sloped ebony & gilded-brass bridge rails running along both left & right sides
  for (let z = 11; z <= 43; z += 1) {
    const hw = trapHalfWidth(z);
    const lx = CX - hw + 5;
    const rx = CX + hw - 5;
    g.set(lx, 11, z, P.ebonyDark, 'timber');
    g.set(lx + 1, 11, z, P.goldMid, 'brass');
    g.set(rx, 11, z, P.ebonyDark, 'timber');
    g.set(rx - 1, 11, z, P.goldMid, 'brass');
  }

  // 11 finely spaced alternating gold & silver string courses (`z = 12, 15, ..., 42`)
  for (let s = 0; s < 11; s += 1) {
    const sz = 12 + s * 3;
    const hw = trapHalfWidth(sz);
    const xLeft = CX - hw + 3;
    const xRight = CX + hw - 3;
    const isGold = s % 2 === 0;
    const strCol = isGold ? P.goldBright : P.silverBright;

    // Horizontal taut string spanning between left hitch-pin and right tuning pin
    clampBox(g, xLeft + 2, 12, sz, xRight - 2, 12, sz, strCol, isGold ? 'brass' : 'forged_metal');

    // Left gilded hitch-pin (`x = xLeft`)
    clampBox(g, xLeft, 11, sz, xLeft, 12, sz, P.goldMid, 'brass');

    // Right turned ivory tuning pin (`x = xRight`, `y = 11..13`)
    g.set(xRight, 11, sz, P.goldDark, 'brass');
    g.set(xRight, 12, sz, P.ivoryWarm, 'plaster');
    g.set(xRight, 13, sz, P.ivoryLight, 'plaster');
  }

  // =========================================================================
  // 4. TOP GOTHIC BELFRY ARCH & THREE MINIATURE LITURGICAL GOLD BELLS (y = 11..23)
  // =========================================================================
  const archZ = 9;
  // Four slender gilded Gothic belfry pillars framing 3 bell bays (`x = CX-16, CX-5, CX+5, CX+16`)
  for (const px of [CX - 16, CX - 5, CX + 5, CX + 16]) {
    clampBox(g, px, 11, archZ, px + (px < CX ? 1 : 0), 20, archZ + 1, P.goldMid, 'brass');
    g.set(px, 21, archZ, P.goldBright, 'brass');
  }
  // Ornate triple-arched gilded top rail with central Morningstar sunburst finial (`y = 20..23`)
  clampBox(g, CX - 16, 20, archZ, CX + 16, 21, archZ + 1, P.goldBright, 'brass');
  clampBox(g, CX - 3, 21, archZ, CX + 3, 22, archZ + 1, P.goldMid, 'brass');
  clampBox(g, CX - 1, 22, archZ, CX + 1, 23, archZ + 1, P.goldBright, 'brass');
  g.set(CX, 24, archZ, P.goldBright, 'brass');

  // Suspend 3 miniature liturgical gold chime bells inside the 3 Gothic arch bays
  addChimeBell(g, CX - 10, archZ, 19, P);
  addChimeBell(g, CX, archZ, 20, P);
  addChimeBell(g, CX + 10, archZ, 19, P);

  // =========================================================================
  // 5. PAIR OF PLUCKING GOOSE-QUILL PLECTRA (resting flat at y = 0..1 beside front rim)
  // =========================================================================
  addQuillPlectrum(g, CX + 16, 49, 1, P);
  addQuillPlectrum(g, CX + 14, 52, 1, P);

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '修道院鸣钟萨泰里琴',
      nameZh: '修道院鸣钟萨泰里琴',
      nameEn: 'Abbey Chime Psaltery',
      category: 'instrument',
      polityId: 'kingdom_morningstar',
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
