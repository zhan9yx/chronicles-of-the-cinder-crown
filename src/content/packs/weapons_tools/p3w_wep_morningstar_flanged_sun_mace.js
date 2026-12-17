/**
 * @file src/content/packs/weapons_tools/p3w_wep_morningstar_flanged_sun_mace.js
 * Phase 3 Wave P3A18 Part B portable weapon module:
 * `c5_wt_wep_morningstar_flanged_sun_mace` (晨星耀日六翼权杖锤 / Morningstar Six-Flanged Sun Mace).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m paladin (~0.738m tall):
 * - Six radiating sunburst-profiled gilt-steel armor-piercing flanges (`metallic_forged`)
 *   rising around a heavy blued-steel core with inlaid solar core runes.
 * - Rising-sun crimson-gold luminous crystal (`emissive_rune`) cradled in a six-prong gilt
 *   chalice crown and capped by a faceted steel helm-breaker tip, vivid at LOD0 and LOD1.
 * - Octagonal forged-steel haft with gilt collar nodes, circular gilt-rimmed rondel guard,
 *   crimson cross-wrapped leather grip, and grounded brass-ringed counterweight pommel orb
 *   at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_wep_morningstar_flanged_sun_mace';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.006; // 6mm high-detail portable weapon standard (<= 0.008m)
const DIM_X = 36; // 0.216m
const DIM_Y = 128; // 0.768m
const DIM_Z = 36; // 0.216m

const CX = 18;
const CZ = 18;

const SIZE_M = Object.freeze([0.186, 0.738, 0.162]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'mace',
      'one_handed_mace',
      'morningstar_weapon',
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function fillDiscY(g, y0, y1, radius, col, mat = 1) {
  const r = Math.ceil(radius);
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (dx * dx + dz * dz <= radius * radius) {
        clampBox(g, CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, col, mat);
      }
    }
  }
}

function fillOctaY(g, y0, y1, radius, cut, col, mat = 1) {
  const r = Math.round(radius);
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 2 * r - cut) {
        clampBox(g, CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    steelDark: coarsePaint('metal', 0x2f3540, 4),
    steelMid: coarsePaint('metal', 0x525c6b, 4),
    steelLight: 0x8d99ab,
    steelEdge: 0xd0dae6,
    goldDark: 0x996d22,
    goldMid: coarsePaint('metal', 0xd4a038, 4),
    goldBright: 0xf5d469,
    crimsonDark: 0x4d1318,
    crimsonMid: 0x851e25,
    crimsonLight: 0xb32d34,
    sunCrimson: 0xff3810,
    sunOrange: 0xff7318,
    sunGold: 0xffcc38,
  };

  // =========================================================================
  // 1. GROUNDED BRASS-RINGED POMMEL SPHERE (y = 0..12, minY === 0)
  // =========================================================================
  // Flat forged-brass pommel base foot resting cleanly at y = 0..1
  fillDiscY(g, 0, 1, 2.8, P.goldDark, 'metallic_forged');
  // Faceted counterweight pommel orb (y = 2..10)
  fillDiscY(g, 2, 3, 3.8, P.steelMid, 'metallic_forged');
  fillDiscY(g, 4, 4, 4.6, P.steelDark, 'metallic_forged');
  // Gleaming raised equatorial brass ring around pommel
  fillDiscY(g, 5, 7, 5.2, P.goldBright, 'metallic_forged');
  fillDiscY(g, 8, 9, 4.4, P.steelDark, 'metallic_forged');
  fillDiscY(g, 10, 10, 3.6, P.steelMid, 'metallic_forged');
  // Stepped brass collar entering grip
  fillDiscY(g, 11, 12, 3.2, P.goldMid, 'metallic_forged');

  // =========================================================================
  // 2. CRIMSON LEATHER GRIP, RONDEL GUARD & OCTAGONAL STEEL HAFT (y=13..82)
  // =========================================================================
  // Crimson cross-wrapped leather grip (y = 13..40) with gold wire rib rings
  for (let y = 13; y <= 40; y += 1) {
    const isWire = y === 19 || y === 26 || y === 33;
    if (isWire) {
      fillOctaY(g, y, y, 3, 2, P.goldBright, 'metallic_forged');
    } else {
      const band = Math.floor((y - 13) / 2) % 3;
      const col = band === 0 ? P.crimsonMid : band === 1 ? P.crimsonDark : P.crimsonLight;
      fillOctaY(g, y, y, 3, 2, col);
    }
  }

  // Circular gilt-rimmed rondel hand guard (y = 41..44)
  fillDiscY(g, 41, 41, 4.6, P.goldDark, 'metallic_forged');
  fillDiscY(g, 42, 43, 6.2, P.goldBright, 'metallic_forged');
  fillDiscY(g, 42, 43, 4.8, P.steelDark, 'metallic_forged');
  fillDiscY(g, 44, 44, 4.2, P.goldMid, 'metallic_forged');

  // Sleek octagonal forged-steel mace shaft (y = 45..78) with twin gilt collar nodes
  fillOctaY(g, 45, 78, 3, 2, P.steelMid, 'metallic_forged');
  // Twin decorative gilt node rings along shaft
  fillOctaY(g, 56, 58, 3, 1, P.goldMid, 'metallic_forged');
  fillOctaY(g, 57, 57, 4, 3, P.goldBright, 'metallic_forged');
  fillOctaY(g, 69, 71, 3, 1, P.goldMid, 'metallic_forged');
  fillOctaY(g, 70, 70, 4, 3, P.goldBright, 'metallic_forged');
  // Flared gilt-and-steel neck collar entering mace head (y = 78..82)
  fillDiscY(g, 78, 79, 4.2, P.goldMid, 'metallic_forged');
  fillDiscY(g, 80, 82, 5.0, P.steelDark, 'metallic_forged');

  // =========================================================================
  // 3. SIX RADIATING SUNBURST GILT-STEEL FLANGES & CORE RUNES (y = 82..112)
  // =========================================================================
  // Central heavy steel mace core
  fillDiscY(g, 82, 111, 4.5, P.steelDark, 'metallic_forged');
  fillDiscY(g, 92, 102, 5.2, P.steelMid, 'metallic_forged');

  // Six symmetric sunburst flanges at 60-degree intervals (0, 60, 120, 180, 240, 300 deg)
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const perpX = -sinA;
    const perpZ = cosA;

    for (let y = 83; y <= 111; y += 1) {
      const t = (y - 83) / 28; // 0 at base -> 1 at crown
      // Sweeping gothic sunburst flange silhouette peaking around t = 0.62 (y = 100)
      let reach;
      if (t < 0.62) {
        reach = 5.5 + Math.pow(t / 0.62, 0.85) * 9.5; // flares out to r = 15
      } else {
        const u = (t - 0.62) / 0.38;
        reach = 15.0 - Math.pow(u, 1.35) * 9.5; // sweeps gracefully back to crown
      }
      // Subtle sunburst serration notch along upper edge
      if (y === 93 || y === 105) reach -= 1.2;

      const maxR = Math.round(reach);
      for (let r = 4; r <= maxR; r += 1) {
        const fx = Math.round(CX + cosA * r);
        const fz = Math.round(CZ + sinA * r);
        const isOuterEdge = r >= maxR - 1;
        const isGiltTrim = r >= maxR - 2 || y === 84 || y === 110;
        const col = isOuterEdge
          ? P.goldBright
          : isGiltTrim
          ? P.goldMid
          : r <= 7
          ? P.steelDark
          : P.steelLight;

        clampBox(g, fx, y, fz, fx, y, fz, col, 'metallic_forged');
        // Thicken inner structural flange base so it feels solid at both LOD0 & LOD1
        if (r <= maxR - 2) {
          const tx = Math.round(CX + cosA * r + perpX * 0.8);
          const tz = Math.round(CZ + sinA * r + perpZ * 0.8);
          clampBox(g, tx, y, tz, tx, y, tz, isGiltTrim ? P.goldMid : P.steelMid, 'metallic_forged');
        }
      }
    }

    // Glowing solar-ember core rune nestled between each pair of flanges (30-deg offset)
    const midAng = ang + Math.PI / 6;
    const rx = Math.round(CX + Math.cos(midAng) * 5.2);
    const rz = Math.round(CZ + Math.sin(midAng) * 5.2);
    clampBox(g, rx, 95, rz, rx, 99, rz, P.sunOrange, 'emissive_rune');
    clampBox(g, rx, 96, rz, rx, 98, rz, P.sunGold, 'emissive_rune');
  }

  // =========================================================================
  // 4. RISING-SUN CRIMSON-GOLD CRYSTAL CROWN & FINIAL SPIKE (y = 111..122)
  // =========================================================================
  // Stepped gilt sunburst chalice pedestal
  fillDiscY(g, 111, 113, 5.6, P.goldMid, 'metallic_forged');
  fillDiscY(g, 112, 113, 4.6, P.goldBright, 'metallic_forged');
  // Six raised gilt crown prongs gripping the sun crystal
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const px = Math.round(CX + Math.cos(ang) * 4.4);
    const pz = Math.round(CZ + Math.sin(ang) * 4.4);
    clampBox(g, px, 113, pz, px, 116, pz, P.goldBright, 'metallic_forged');
  }
  // Thick luminous rising-sun crimson-gold crystal core (vivid at LOD0 & LOD1)
  fillDiscY(g, 113, 115, 3.2, P.sunCrimson, 'emissive_rune');
  fillDiscY(g, 116, 117, 2.8, P.sunOrange, 'emissive_rune');
  fillDiscY(g, 118, 119, 2.0, P.sunGold, 'emissive_rune');
  // Sharp gilt-steel helm-piercing top finial spike (y = 120..122)
  clampBox(g, CX - 1, 120, CZ - 1, CX + 1, 120, CZ + 1, P.goldBright, 'metallic_forged');
  clampBox(g, CX, 121, CZ, CX, 122, CZ, P.steelEdge, 'metallic_forged');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '晨星耀日六翼权杖锤',
      nameZh: '晨星六翼破甲鎏金页锤',
      nameEn: 'Morningstar Six-Flanged Gilt Armor-Piercing Sun Mace',
      category: 'weapon',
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
