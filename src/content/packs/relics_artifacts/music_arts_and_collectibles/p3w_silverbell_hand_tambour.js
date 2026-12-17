/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_silverbell_hand_tambour.js
 * Phase 3 Wave P3A26 Part B collectible instrument module:
 * `c11_col_silverbell_hand_tambour` (银铃手鼓 / Silverbell Hand Tambour).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.27m drum diameter):
 * - Steam-bent walnut circular hoop frame with brass upholstery tacks and genuinely hollow
 *   underside cavity (resting flat on the hoop rim at y = 0, no display stand or base).
 * - Eight truly hollowed side cutout windows around the hoop, each fitted with a vertical
 *   silver pin axle and double-layer bright silver jingle discs (`metallic_forged`).
 * - Taut parchment goatskin drumhead painted with an ornate celestial star-and-moon emblem
 *   encircled by a festive floral vine garland.
 * - Carved thumb-grip eyelet at the rim tied with twin flowing crimson gold-trimmed silk
 *   hand ribbons draping naturally to y = 0.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_silverbell_hand_tambour';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail percussion craft standard (<= 0.006m)
const DIM_X = 76; // 0.380m
const DIM_Y = 18; // 0.090m
const DIM_Z = 60; // 0.300m

const CX = 28;
const CZ = 30;

const SIZE_M = Object.freeze([0.375, 0.065, 0.275]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'tambour',
      'percussion',
      'collectible',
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

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    // Steam-bent walnut drum hoop (`matte_voxel`)
    walnutDeep: coarsePaint('timber', 0x3b2214, 3),
    walnutMid: coarsePaint('timber', 0x5c3720, 3),
    walnutWarm: coarsePaint('timber', 0x7d4e2d, 3),
    // Stretched goatskin parchment drumhead (`matte_voxel`)
    parchmentLight: coarsePaint('plaster', 0xf0e2c4, 3),
    parchmentWarm: 0xe3cfa6,
    parchmentRim: 0xc9b081,
    // Painted celestial star-and-moon floral garland pigments (`matte_voxel`)
    paintIndigo: 0x22386e,
    paintCobalt: 0x35599c,
    paintCrimson: 0xa8252c,
    paintRose: 0xd14952,
    paintSage: 0x3d7344,
    paintLeaf: 0x5f9c54,
    paintGold: 0xd9a22e,
    paintAmber: 0xf0c756,
    // Bright silver jingles, pins, eyelets & brass tacks (`metallic_forged`)
    silverDark: 0x808c99,
    silverMid: coarsePaint('metal', 0xc2cfd9, 3),
    silverBright: 0xedf5fa,
    brassTack: 0xd4a43f,
    goldTrim: 0xebc254,
    // Crimson gold-trimmed silk hand ribbons (`matte_voxel`)
    ribbonDeep: 0x7a121b,
    ribbonCrimson: coarsePaint('silk', 0xb31d28, 3),
    ribbonBright: 0xd9303c,
  };

  // =========================================================================
  // 1. STEAM-BENT WALNUT CIRCULAR HOOP FRAME (y = 0..12, r = 23.2..26.8)
  // =========================================================================
  const R_IN = 23.2;
  const R_OUT = 26.8;

  for (let y = 0; y <= 12; y += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      for (let dz = -28; dz <= 28; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r < R_IN || r > R_OUT) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isRimBand = y === 1 || y === 11;
        const col = isRimBand
          ? P.walnutDeep
          : y % 3 === 0
            ? P.walnutWarm
            : P.walnutMid;
        g.set(px, y, pz, col);
      }
    }
  }

  // Brass upholstery tacks ringing the upper outer rim (`y = 11`, every 15 degrees)
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const tx = Math.round(CX + Math.cos(a) * (R_OUT + 0.3));
    const tz = Math.round(CZ + Math.sin(a) * (R_OUT + 0.3));
    if (tx >= 0 && tx < g.dimX && tz >= 0 && tz < g.dimZ) {
      g.set(tx, 11, tz, P.brassTack, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. EIGHT HOLLOWED SIDE SLOTS WITH DOUBLE-LAYER SILVER JINGLES (y = 3..9)
  // =========================================================================
  // 8 slots placed at 22.5 deg + k*45 deg so 0 deg remains open for the thumb-grip & ribbons
  const slotAngles = [];
  for (let k = 0; k < 8; k += 1) {
    slotAngles.push(((22.5 + k * 45) * Math.PI) / 180);
  }

  // A) Truly hollow out all 8 side cutout windows through the walnut hoop (`y = 3..9`)
  for (let y = 3; y <= 9; y += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      for (let dz = -28; dz <= 28; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r < R_IN - 0.5 || r > R_OUT + 0.5) continue;
        const ang = Math.atan2(dz, dx);
        for (const sa of slotAngles) {
          if (angleDiff(ang, sa) < 0.135) {
            g.clear(CX + dx, y, CZ + dz);
            break;
          }
        }
      }
    }
  }

  // B) Mount vertical silver pin axle + double-layer bright silver jingle discs inside each slot
  const R_MID = (R_IN + R_OUT) * 0.5;
  for (const sa of slotAngles) {
    const jx = Math.round(CX + Math.cos(sa) * R_MID);
    const jz = Math.round(CZ + Math.sin(sa) * R_MID);

    // Vertical silver pin spanning top & bottom of the hollowed slot (`y = 2..10`)
    for (let y = 2; y <= 10; y += 1) {
      g.set(jx, y, jz, P.silverDark, 'metallic_forged');
    }

    // Two distinct bright silver jingle discs (`y = 4..5` and `y = 7..8`) with a clear gap at `y = 6`
    for (const discY of [4, 7]) {
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          const d = Math.hypot(ox, oz);
          if (d <= 2.35) {
            const px = jx + ox;
            const pz = jz + oz;
            if (px >= 0 && px < g.dimX && pz >= 0 && pz < g.dimZ) {
              const sCol = d > 1.6 ? P.silverBright : P.silverMid;
              g.set(px, discY, pz, sCol, 'metallic_forged');
              if (d <= 1.6) {
                g.set(px, discY + 1, pz, P.silverBright, 'metallic_forged');
              }
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. TAUT GOATSKIN DRUMHEAD WITH PAINTED STAR-MOON & FLORAL GARLAND (y = 11..12)
  // =========================================================================
  for (let dx = -25; dx <= 25; dx += 1) {
    for (let dz = -25; dz <= 25; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 24.8) continue;
      const px = CX + dx;
      const pz = CZ + dz;
      const ang = Math.atan2(dz, dx);

      // Underside parchment layer at y = 11 (keeps drum interior hollow below y = 11)
      g.set(px, 11, pz, P.parchmentRim);

      // Top painted goatskin drumhead at y = 12
      let col = r > 22.0 ? P.parchmentRim : r > 20.5 ? P.parchmentWarm : P.parchmentLight;

      // Outer indigo & gold hairline border ring (`r = 20..21.5`)
      if (r >= 20.2 && r <= 21.3) {
        col = Math.sin(ang * 16) > 0 ? P.paintIndigo : P.paintGold;
      }

      // Painted floral vine garland wreath (`r = 15.0..19.4`)
      if (r >= 15.0 && r <= 19.4) {
        const vineWave = 17.2 + Math.sin(ang * 8) * 1.3;
        if (Math.abs(r - vineWave) < 0.85) {
          col = (dx + dz) % 2 === 0 ? P.paintSage : P.paintLeaf;
        }
        // 8 painted crimson & gold garland blossoms spaced around the wreath
        const petalPhase = ((ang + Math.PI) / (Math.PI * 2)) * 8;
        const nearestFlower = Math.round(petalPhase);
        const fAng = (nearestFlower / 8) * Math.PI * 2 - Math.PI;
        const fx = Math.cos(fAng) * 17.2;
        const fz = Math.sin(fAng) * 17.2;
        const fd = Math.hypot(dx - fx, dz - fz);
        if (fd < 1.1) {
          col = P.paintAmber;
        } else if (fd < 2.2) {
          col = nearestFlower % 2 === 0 ? P.paintCrimson : P.paintRose;
        }
      }

      // Inner celestial ring (`r = 11.8..12.6`)
      if (r >= 11.8 && r <= 12.6) {
        col = P.paintGold;
      }

      // Central painted golden crescent moon (offset slightly to -X)
      const dOuterMoon = Math.hypot(dx + 2.0, dz);
      const dInnerCut = Math.hypot(dx - 1.2, dz - 0.8);
      if (dOuterMoon <= 8.2 && dInnerCut > 6.6) {
        col = dOuterMoon > 6.6 ? P.paintGold : P.paintAmber;
      }

      // Painted 8-pointed midnight-indigo & gold star nestled inside the crescent (+X)
      const sx = dx - 4.2;
      const sz = dz - 0.5;
      const sr = Math.hypot(sx, sz);
      if (sr <= 4.4) {
        const starCross = Math.abs(sx) <= 0.9 || Math.abs(sz) <= 0.9;
        const starDiag = Math.abs(Math.abs(sx) - Math.abs(sz)) <= 0.85 && sr <= 3.1;
        if (sr <= 1.3) {
          col = P.paintAmber;
        } else if (starCross || starDiag) {
          col = sr > 2.6 ? P.paintGold : P.paintIndigo;
        }
      }

      // 4 miniature painted stars around the inner sky field
      for (const [mx, mz] of [[0, -8], [0, 8], [-9, -6], [-9, 6]]) {
        if (Math.hypot(dx - mx, dz - mz) <= 1.1) {
          col = P.paintCobalt;
        }
      }

      g.set(px, 12, pz, col);
    }
  }

  // =========================================================================
  // 4. THUMB-GRIP CUTOUT & CRIMSON GOLD-TRIMMED HAND RIBBONS (+X side, 0 deg)
  // =========================================================================
  // Carved ergonomic thumb-hole eyelet at angle = 0 (`x = CX + 23..27, y = 4..7, z = CZ - 2..CZ + 2`)
  for (let y = 4; y <= 7; y += 1) {
    for (let x = CX + 22; x <= CX + 28; x += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(y - 5.5, dz) <= 1.8) {
          g.clear(x, y, CZ + dz);
        }
      }
    }
  }
  // Silver eyelet ring & bow clasp on the outer rim (`metallic_forged`)
  clampBox(g, CX + 26, 4, CZ - 2, CX + 28, 7, CZ - 2, P.silverBright, 'metallic_forged');
  clampBox(g, CX + 26, 4, CZ + 2, CX + 28, 7, CZ + 2, P.silverBright, 'metallic_forged');
  clampBox(g, CX + 26, 8, CZ - 2, CX + 28, 8, CZ + 2, P.silverBright, 'metallic_forged');
  clampBox(g, CX + 26, 3, CZ - 2, CX + 28, 3, CZ + 2, P.silverBright, 'metallic_forged');

  // Festive crimson silk bow knot tied at the eyelet (`x = 56..59`)
  clampBox(g, CX + 28, 4, CZ - 3, CX + 30, 7, CZ + 3, P.ribbonCrimson);
  clampBox(g, CX + 29, 5, CZ - 1, CX + 31, 6, CZ + 1, P.goldTrim, 'metallic_forged');

  // Twin flowing crimson silk hand ribbons with gold-thread borders draping to y = 0
  for (const rSide of [-1, 1]) {
    const rLen = rSide < 0 ? 17 : 14;
    for (let i = 0; i <= rLen; i += 1) {
      const t = i / rLen;
      const rx = CX + 30 + i;
      const ry = Math.max(0, Math.round(5.0 * Math.pow(1 - t, 1.35)));
      const rz = Math.round(CZ + rSide * (2.5 + t * 5.5) + Math.sin(t * Math.PI * 1.6) * 2.0 * rSide);
      // Crimson silk ribbon body (3 voxels wide in Z)
      const bodyCol = i % 3 === 0 ? P.ribbonBright : i % 4 === 0 ? P.ribbonDeep : P.ribbonCrimson;
      clampBox(g, rx, ry, rz - 1, rx, ry + 1, rz + 1, bodyCol);
      // Gleaming gold-thread edge trim along both outer borders of the silk ribbon
      clampBox(g, rx, ry, rz - 2, rx, ry, rz - 2, P.goldTrim, 'metallic_forged');
      clampBox(g, rx, ry, rz + 2, rx, ry, rz + 2, P.goldTrim, 'metallic_forged');
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '银铃手鼓',
      nameZh: '银铃手鼓',
      nameEn: 'Silverbell Hand Tambour',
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
