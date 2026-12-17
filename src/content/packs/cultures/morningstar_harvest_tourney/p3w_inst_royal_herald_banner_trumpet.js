/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3w_inst_royal_herald_banner_trumpet.js
 * Phase 3 Wave P3A35 Part B portable instrument module:
 * `c4_ms_inst_royal_herald_banner_trumpet` (王室传令旗帜长号 / Royal Herald Banner Trumpet).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m royal herald (~0.88m long x ~0.38m tall):
 * - Slender polished gold-brass straight ceremonial fanfare trumpet (`metallic_forged`) with
 *   a hollowed cup mouthpiece, three turned baroque boss knops, crimson velvet grip wrap,
 *   and a sweeping exponential flared bell with a genuinely hollowed deep interior cavity
 *   and engraved gold-garland rim collar.
 * - Draped double-sided royal crimson velvet Morningstar heraldic tabard banner suspended
 *   from four brass banner loops beneath the tube, embroidered with gold brocade borders,
 *   an 8-pointed golden Morningstar sunburst crest on a royal-blue shield, and golden bullion
 *   fringe tassels grounded cleanly at y = 0 (no display stand or pedestal).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ms_inst_royal_herald_banner_trumpet';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // 6mm high-detail ceremonial brassware standard (<= 0.007m)
const DIM_X = 152; // 0.912m
const DIM_Y = 66; // 0.396m
const DIM_Z = 38; // 0.228m

const CY = 46;
const CZ = 19;

const SIZE_M = Object.freeze([0.876, 0.372, 0.186]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'trumpet',
      'brass',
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

function bellRadius(x) {
  // Exponential ceremonial trumpet flare from x=110 (r=3.0) out to wide bell rim x=148 (r=15.4)
  const u = Math.max(0, Math.min(1, (x - 110) / 38));
  return 3.0 + Math.pow(u, 2.35) * 12.4;
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    // Polished gold-brass fanfare horn & embossed garland (`metallic_forged`)
    goldDeep: 0x8c6318,
    goldDark: coarsePaint('metal', 0xb38324, 3),
    goldMid: coarsePaint('metal', 0xdca93a, 3),
    goldBright: 0xf7da7c,
    goldGleam: 0xfff0b3,
    // Royal crimson velvet banner & handgrip (`matte_voxel`)
    velvetDeep: 0x6b0f18,
    velvetCrimson: coarsePaint('silk', 0xa81926, 3),
    velvetBright: 0xd12a38,
    royalBlue: 0x1c356b,
    ivoryStar: 0xf7f2e3,
    enamelRuby: 0x9e1522,
  };

  // =========================================================================
  // 1. HOLLOW CUP MOUTHPIECE & SLENDER GOLD-BRASS STRAIGHT TUBE (x = 3..110)
  // =========================================================================
  // Turned brass cup mouthpiece (`x = 3..11`, hollow cup at x = 3..5)
  for (let x = 3; x <= 11; x += 1) {
    const rOut = x <= 5 ? 3.5 : x <= 7 ? 2.7 : 2.1;
    const rIn = x <= 5 ? 1.8 : 0;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOut || d < rIn) continue;
        const col = dy > 1 ? P.goldGleam : dy < -1 ? P.goldDark : P.goldBright;
        g.set(x, CY + dy, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // Long straight polished gold-brass fanfare bore (`x = 12..110`)
  const knopXs = [26, 62, 98];
  for (let x = 12; x <= 110; x += 1) {
    const u = (x - 12) / 98;
    const isGrip = x >= 29 && x <= 43;
    let rOut = 2.15 + u * 0.85;
    let isKnop = false;
    for (const kx of knopXs) {
      const kd = Math.abs(x - kx);
      if (kd <= 3) {
        rOut = Math.max(rOut, 4.1 - kd * 0.45);
        isKnop = true;
      }
    }
    if (isGrip) rOut += 0.45;
    const ir = Math.ceil(rOut);

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOut) continue;
        if (isGrip) {
          const isCord = x % 3 === 0;
          const gCol = isCord ? P.goldBright : (dy < 0 ? P.velvetDeep : P.velvetCrimson);
          g.set(x, CY + dy, CZ + dz, gCol, isCord ? 'metallic_forged' : 1);
        } else if (isKnop) {
          const kCol = (x % 2 === 0 && d > 3.2) ? P.goldGleam : dy > 1 ? P.goldBright : P.goldDark;
          g.set(x, CY + dy, CZ + dz, kCol, 'metallic_forged');
        } else {
          const bCol = dy >= 2 ? P.goldGleam : dy >= 0 ? P.goldBright : dy === -1 ? P.goldMid : P.goldDark;
          g.set(x, CY + dy, CZ + dz, bCol, 'metallic_forged');
        }
      }
    }
  }

  // Four brazed brass banner-suspension loops along the underside of the tube (`x = 48, 66, 84, 102`)
  for (const lx of [48, 66, 84, 102]) {
    clampBox(g, lx - 1, CY - 5, CZ - 1, lx + 1, CY - 2, CZ + 1, P.goldBright, 'metallic_forged');
    g.clear(lx, CY - 4, CZ);
  }

  // =========================================================================
  // 2. EXPONENTIAL HOLLOW FLARED BELL & ENGRAVED GOLD GARLAND (x = 110..148)
  // =========================================================================
  for (let x = 110; x <= 148; x += 1) {
    const rOut = bellRadius(x);
    const isGarland = x >= 144;
    const rEff = isGarland ? rOut + (x === 146 ? 0.9 : 0.45) : rOut;
    // Deep genuinely hollowed bell cavity starting at x = 116 out to the open bell rim!
    const rIn = x >= 116 ? Math.max(1.2, rOut - 1.85) : 0;
    const ir = Math.ceil(rEff);

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const py = CY + dy;
        const pz = CZ + dz;
        if (py < 0 || py >= g.dimY || pz < 0 || pz >= g.dimZ) continue;
        const d = Math.hypot(dy, dz);
        if (d > rEff || d < rIn) continue;

        const ang = Math.atan2(dz, dy);
        if (isGarland && d > rOut - 0.5) {
          // Engraved baroque gold-garland rim collar with ruby enamel studs
          const isRuby = x === 146 && Math.abs(Math.sin(ang * 6)) < 0.14;
          if (isRuby) {
            g.set(x, py, pz, P.enamelRuby);
          } else {
            const gCol = (Math.round(ang * 12) + x) % 2 === 0 ? P.goldGleam : P.goldBright;
            g.set(x, py, pz, gCol, 'metallic_forged');
          }
        } else {
          // Burnished outer bell vs deeper shaded inner throat cavity
          const isInnerSurface = d < rIn + 0.9 && x >= 118;
          const col = isInnerSurface
            ? (x > 136 ? P.goldDark : P.goldDeep)
            : dy > rOut * 0.4
              ? P.goldGleam
              : dy > 0
                ? P.goldBright
                : dy > -rOut * 0.4
                  ? P.goldMid
                  : P.goldDark;
          g.set(x, py, pz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 3. HANGING CRIMSON & GOLD MORNINGSTAR HERALDIC BANNER (x = 46..104, y = 0..41)
  // =========================================================================
  const bxMin = 46;
  const bxMax = 104;
  const bCenterX = 75;
  const bCenterY = 23;

  // Gold hanging cords tying the banner top hem to the 4 brass suspension loops (`y = 40..42`)
  for (const lx of [48, 66, 84, 102]) {
    clampBox(g, lx, 40, CZ, lx, 42, CZ + 1, P.goldBright, 'metallic_forged');
  }

  // Double-sided draped crimson velvet tabard with gold brocade border, Morningstar crest & gold fringe
  for (let x = bxMin; x <= bxMax; x += 1) {
    // Gentle heraldic swallowtail / arched bottom hem (`y = 4` at edges, `y = 3` at center)
    const nx = (x - bCenterX) / 29;
    const hemY = 3 + Math.round(Math.abs(nx) * 2.0);
    // Subtle natural vertical fabric wave ripple in Z (2 voxels thick for crisp LOD0 & LOD1)
    const waveZ = CZ + Math.round(Math.sin((x - bxMin) * 0.17) * 1.1);

    // Golden bullion fringe tassels hanging cleanly from the bottom hem down to y = 0 (`minY === 0`)
    for (let y = 0; y < hemY; y += 1) {
      if (y === 0 && x % 2 === 1) continue; // Crisp separated fringe tips at ground contact
      const fCol = (x + y) % 3 === 0 ? P.goldGleam : P.goldBright;
      clampBox(g, x, y, waveZ, x, y, waveZ + 1, fCol, 'metallic_forged');
    }

    // Main banner cloth (`y = hemY..40`)
    for (let y = hemY; y <= 40; y += 1) {
      const distX = Math.min(x - bxMin, bxMax - x);
      const distY = Math.min(y - hemY, 40 - y);
      const isOuterGold = distX <= 1 || distY <= 1;
      const isInnerGoldLine = (distX === 4 && distY >= 4) || (distY === 4 && distX >= 4);

      let col = (x + Math.round(Math.sin(y * 0.25))) % 5 === 0
        ? P.velvetBright
        : Math.sin((x - bxMin) * 0.17) < -0.45
          ? P.velvetDeep
          : P.velvetCrimson;
      let mat = 1;

      if (isOuterGold || isInnerGoldLine) {
        col = (x + y) % 3 === 0 ? P.goldGleam : P.goldBright;
        mat = 'metallic_forged';
      } else {
        // Woven Kingdom of Morningstar 8-pointed golden sunburst emblem centered at (bCenterX, bCenterY)
        const dx = x - bCenterX;
        const dy = y - bCenterY;
        const r = Math.hypot(dx, dy);

        // Royal-blue heraldic shield/medallion backdrop (`r <= 11.5`)
        if (r <= 11.5 && r > 10.2) {
          col = P.goldMid;
          mat = 'metallic_forged';
        } else if (r <= 10.2) {
          col = P.royalBlue;
          mat = 1;

          // Radiant 8-pointed golden Morningstar sunburst rays
          const isAxisRay = (Math.abs(dx) <= 1.2 && Math.abs(dy) <= 9.5) || (Math.abs(dy) <= 1.2 && Math.abs(dx) <= 9.5);
          const isDiagRay = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1.15 && r <= 7.8;
          if (r <= 2.3) {
            col = P.ivoryStar;
            mat = 1;
          } else if (r <= 4.0) {
            col = P.goldGleam;
            mat = 'metallic_forged';
          } else if (isAxisRay || isDiagRay) {
            col = r > 6.5 ? P.goldBright : P.goldGleam;
            mat = 'metallic_forged';
          }
        }
      }

      clampBox(g, x, y, waveZ, x, y, waveZ + 1, col, mat);
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '王室传令旗帜长号',
      nameZh: '王室传令旗帜长号',
      nameEn: 'Royal Herald Banner Trumpet',
      category: 'instrument',
      polityId: 'morningstar_harvest_tourney',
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
