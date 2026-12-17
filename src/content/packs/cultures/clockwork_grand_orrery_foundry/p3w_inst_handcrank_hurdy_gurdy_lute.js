/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3w_inst_handcrank_hurdy_gurdy_lute.js
 * Phase 3 Wave P3A32 Part B portable instrument module:
 * `c4_cw_inst_handcrank_hurdy_gurdy_lute` (浑天仪工坊手摇轮擦鲁特琴 / Grand Orrery Hurdy-Gurdy Lute).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m musician (~0.70m long):
 * - Rounded ribbed deep-walnut & riveted-brass lute bowl with a flattened resting keel at
 *   y = 0 (no display stand or pedestal) and a spruce soundboard with hollowed rosette cutouts.
 * - Exposed rosined maple friction wheel coupled to a toothed brass drive gear, crowned by
 *   an open-frame graduated brass celestial armillary ring (`metallic_forged`) with miniature
 *   orrery planet beads and subtle star-compass pips (`emissive_rune`).
 * - Carved 4-string lute neck with angled pegbox, 4 brass-collared tuning pegs, side-mounted
 *   ivory tangent key rank, and a right-side curved brass hand crank with a turned rosewood grip.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_cw_inst_handcrank_hurdy_gurdy_lute';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // 6mm high-detail clockwork luthiery standard (<= 0.007m)
const DIM_X = 124; // 0.744m
const DIM_Y = 40; // 0.240m
const DIM_Z = 50; // 0.300m

const CZ = 25;

const SIZE_M = Object.freeze([0.702, 0.210, 0.246]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'hurdy_gurdy',
      'lute',
      'clockwork',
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

function addBrassGear(g, x0, x1, cy, cz, rOuter, rInner, teeth, colRim, colHub) {
  const maxR = Math.ceil(rOuter + 1.5);
  for (let dy = -maxR; dy <= maxR; dy += 1) {
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const toothWave = Math.cos(ang * teeth) > 0.15 ? 1.2 : 0;
      const inOuterRim = dist <= rOuter + toothWave && dist >= rInner;
      const inHub = dist <= 2.1;
      const inSpoke = dist < rInner && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
      if (inOuterRim || inHub || inSpoke) {
        const py = cy + dy;
        const pz = cz + dz;
        if (py >= 1 && py < g.dimY && pz >= 0 && pz < g.dimZ) {
          const col = inHub || dist > rOuter ? colHub : colRim;
          clampBox(g, x0, py, pz, x1, py, pz, col, 'metallic_forged');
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

  const P = {
    // Deep walnut ribbed lute bowl & carved neck (`matte_voxel`)
    walnutDeep: coarsePaint('timber', 0x2e1a10, 3),
    walnutMid: coarsePaint('timber', 0x4d2c1b, 3),
    walnutWarm: coarsePaint('timber', 0x6e4128, 3),
    rosewood: coarsePaint('timber', 0x632218, 3),
    // Spruce soundboard, rosin wheel & celestial indigo enamel (`matte_voxel`)
    spruceWarm: coarsePaint('timber', 0xc79552, 3),
    sprucePale: coarsePaint('timber', 0xdeb172, 3),
    rosinCream: 0xf0e0bc,
    enamelIndigo: 0x1b335c,
    ebonyDark: 0x1a1615,
    cavityBlack: 0x0f0c0a,
    // Ivory tangent keys & nut (`matte_voxel`)
    ivoryLight: 0xf6f1e4,
    ivoryWarm: 0xe0d6be,
    // Burnished brass, copper rivets & steel strings (`metallic_forged`)
    brassDark: 0x78551d,
    brassMid: coarsePaint('metal', 0xc79638, 3),
    brassBright: 0xf2d67c,
    copperRivet: 0xc96f3a,
    steelString: 0xd0dce6,
    // Subtle Grand Orrery star-compass pip (`emissive_rune`)
    starCyan: 0x4dc8ff,
    starBright: 0xa8e6ff,
  };

  // =========================================================================
  // 1. ROUNDED DEEP-WALNUT & RIVETED-BRASS LUTE BOWL (x = 50..102, y = 0..17)
  // =========================================================================
  const bowlCX = 76;
  const rxBowl = 26.0;
  const rzBowl = 20.0;

  for (let x = 50; x <= 102; x += 1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      const z = CZ + dz;
      const nx = (x - bowlCX) / rxBowl;
      const nz = dz / rzBowl;
      const ell2 = nx * nx + nz * nz;
      if (ell2 > 1.0) continue;

      const ell = Math.sqrt(ell2);
      // Rounded lute bowl curving smoothly down to a flattened keel at y = 0 (`minY === 0`)
      const yBottom = Math.max(0, Math.round(Math.pow(ell, 2.2) * 10.5));
      for (let y = yBottom; y <= 17; y += 1) {
        const isRim = ell > 0.90;
        const isBrassMeridian =
          (Math.abs(x - 63) <= 1 || Math.abs(x - 76) <= 1 || Math.abs(x - 89) <= 1) &&
          (y <= yBottom + 1 || isRim);

        if (y === 17) {
          // Spruce soundboard bordered by brass meridian rim & indigo celestial ring
          if (isRim) {
            g.set(x, y, z, P.brassMid, 'metallic_forged');
          } else if (ell > 0.80) {
            g.set(x, y, z, (x + z) % 3 === 0 ? P.brassBright : P.enamelIndigo, (x + z) % 3 === 0 ? 'metallic_forged' : 1);
          } else {
            g.set(x, y, z, (x + z) % 5 === 0 ? P.sprucePale : P.spruceWarm);
          }
        } else if (isBrassMeridian) {
          const isRivet = (y + z) % 5 === 0;
          g.set(x, y, z, isRivet ? P.copperRivet : P.brassMid, 'metallic_forged');
        } else {
          // Ribbed deep-walnut lute staves alternating dark & warm walnut strips
          const stave = Math.abs(Math.round(Math.atan2(dz, x - bowlCX) * 6)) % 2;
          const col = y === yBottom ? P.walnutDeep : stave === 0 ? P.walnutMid : P.walnutWarm;
          g.set(x, y, z, col);
        }
      }
    }
  }

  // Twin recessed soundholes with brass compass rosettes flanking the friction wheel (`x = 68`)
  for (const sSide of [-1, 1]) {
    const shZ = CZ + sSide * 11;
    const shX = 68;
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d = Math.hypot(dx / 4.0, dz / 3.0);
        if (d <= 0.78) {
          g.clear(shX + dx, 17, shZ + dz);
          g.clear(shX + dx, 16, shZ + dz);
          g.set(shX + dx, 15, shZ + dz, P.cavityBlack);
        } else if (d <= 1.05) {
          g.set(shX + dx, 17, shZ + dz, P.brassBright, 'metallic_forged');
        }
      }
    }
    clampBox(g, shX - 2, 16, shZ, shX + 2, 16, shZ, P.brassMid, 'metallic_forged');
    clampBox(g, shX, 16, shZ - 2, shX, 16, shZ + 2, P.brassMid, 'metallic_forged');
  }

  // =========================================================================
  // 2. EXPOSED ROSIN FRICTION GEAR-WHEEL & BRASS CELESTIAL DEGREE RING (x = 70..90)
  // =========================================================================
  const wheelX = 80;
  // Rosined maple friction wheel rising through the soundboard (`y = 17..28, z = CZ-2..CZ+2`)
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dy = 0; dy <= 10; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.8) {
        const wCol = d > 5.4 ? P.rosinCream : d > 3.2 ? P.spruceWarm : P.brassMid;
        const wMat = d <= 3.2 ? 'metallic_forged' : 1;
        clampBox(g, wheelX + dx, 17 + dy, CZ - 2, wheelX + dx, 17 + dy, CZ + 2, wCol, wMat);
      }
    }
  }
  // Exposed toothed brass drive gear sandwiched right alongside the rosin wheel (`z = CZ-4`)
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dy = 0; dy <= 11; dy += 1) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.cos(ang * 14) > 0.2 ? 1.1 : 0;
      if (d <= 6.8 + tooth && d >= 4.2) {
        g.set(wheelX + dx, 17 + dy, CZ - 3, d > 6.5 ? P.brassBright : P.brassMid, 'metallic_forged');
      }
    }
  }

  // Open-frame graduated brass celestial armillary ring (`黄铜天体刻度环`) arching over the wheel!
  // Primary longitudinal degree arch (`y = 17..33, z = CZ-5..CZ+5`)
  for (let i = 0; i <= 32; i += 1) {
    const ang = (i / 32) * Math.PI; // 0..PI over the top
    const ax = Math.round(wheelX + Math.cos(ang) * 11.5);
    const ay = Math.round(17 + Math.sin(ang) * 15.5);
    const isTick = i % 4 === 0;
    const col = isTick ? P.brassBright : P.brassMid;
    clampBox(g, ax, ay, CZ - 5, ax, ay + 1, CZ - 4, col, 'metallic_forged');
    clampBox(g, ax, ay, CZ + 4, ax, ay + 1, CZ + 5, col, 'metallic_forged');
    if (isTick) {
      // Transverse celestial degree tie-bars & graduation ticks
      clampBox(g, ax, ay + 1, CZ - 4, ax, ay + 1, CZ + 4, P.brassDark, 'metallic_forged');
    }
  }
  // Secondary inclined brass ecliptic ring crossing at the zenith (`y = 32..34`)
  for (let i = 0; i <= 24; i += 1) {
    const ang = (i / 24) * Math.PI;
    const az = Math.round(CZ + Math.cos(ang) * 10.5);
    const ay = Math.round(17 + Math.sin(ang) * 15.0);
    const ax = Math.round(wheelX + Math.cos(ang) * 3.5);
    clampBox(g, ax - 1, ay, az, ax, ay, az, i % 3 === 0 ? P.brassBright : P.brassMid, 'metallic_forged');
  }
  // Zenith star-compass pip & miniature orbiting brass planet bead (`emissive_rune` + `metallic_forged`)
  clampBox(g, wheelX - 1, 33, CZ - 1, wheelX + 1, 34, CZ + 1, P.brassBright, 'metallic_forged');
  g.set(wheelX, 34, CZ, P.starBright, 'emissive_rune');
  clampBox(g, wheelX - 9, 27, CZ + 4, wheelX - 8, 28, CZ + 5, P.copperRivet, 'metallic_forged');

  // =========================================================================
  // 3. CARVED 4-STRING LUTE NECK, IVORY KEY RANK & ANGLED PEGBOX (x = 4..62)
  // =========================================================================
  // Sculpted walnut neck & brass filigree edge trim (`x = 20..58, y = 12..19`)
  clampBox(g, 20, 12, CZ - 5, 58, 18, CZ + 5, P.walnutMid);
  clampBox(g, 20, 12, CZ - 5, 58, 13, CZ + 5, P.walnutDeep);
  clampBox(g, 22, 18, CZ - 5, 56, 19, CZ - 4, P.brassMid, 'metallic_forged');
  clampBox(g, 22, 18, CZ + 4, 56, 19, CZ + 5, P.brassMid, 'metallic_forged');
  // Star-compass rune inlay at the neck-to-body join (`x = 55`)
  g.set(55, 19, CZ, P.starCyan, 'emissive_rune');

  // Integrated walnut & brass tangent keybox rail (`x = 24..60, y = 18..24, z = CZ-5..CZ+5`)
  clampBox(g, 24, 19, CZ - 5, 60, 23, CZ + 5, P.walnutWarm);
  clampBox(g, 26, 23, CZ - 4, 58, 24, CZ + 4, P.enamelIndigo);
  clampBox(g, 25, 24, CZ - 5, 59, 24, CZ - 4, P.brassBright, 'metallic_forged');
  clampBox(g, 25, 24, CZ + 4, 59, 24, CZ + 5, P.brassBright, 'metallic_forged');

  // Crisp ivory tangent key rank protruding cleanly along the +Z playing edge (`x = 26..58`)
  for (let k = 0; k < 10; k += 1) {
    const kx = 26 + k * 3;
    clampBox(g, kx, 19, CZ + 5, kx + 1, 21, CZ + 9, P.ivoryLight);
    clampBox(g, kx, 19, CZ + 8, kx + 1, 20, CZ + 9, P.ivoryWarm);
    if (k % 3 !== 2 && k < 9) {
      clampBox(g, kx + 1, 22, CZ + 5, kx + 2, 23, CZ + 8, P.ebonyDark);
    }
  }

  // Angled lute pegbox (`x = 4..20`, sweeping down gracefully like a classical renaissance lute!)
  for (let x = 4; x <= 20; x += 1) {
    const t = (20 - x) / 16; // 0 at nut -> 1 at scroll tip
    const py = Math.round(15 - t * 6.0);
    clampBox(g, x, py, CZ - 4, x, py + 4, CZ + 4, x % 4 === 0 ? P.walnutWarm : P.walnutDeep);
    clampBox(g, x, py + 4, CZ - 4, x, py + 4, CZ - 3, P.brassMid, 'metallic_forged');
    clampBox(g, x, py + 4, CZ + 3, x, py + 4, CZ + 4, P.brassMid, 'metallic_forged');
  }
  // 4 carved ebony & brass-collared lute tuning pegs (`x = 8, 12, 16`)
  for (let p = 0; p < 2; p += 1) {
    const px = 9 + p * 5;
    const py = Math.round(15 - ((20 - px) / 16) * 6.0) + 2;
    // -Z pegs
    clampBox(g, px, py, CZ - 9, px + 1, py + 1, CZ - 4, P.ebonyDark);
    clampBox(g, px, py, CZ - 5, px + 1, py + 1, CZ - 4, P.brassBright, 'metallic_forged');
    // +Z pegs
    clampBox(g, px, py, CZ + 4, px + 1, py + 1, CZ + 9, P.ebonyDark);
    clampBox(g, px, py, CZ + 4, px + 1, py + 1, CZ + 5, P.brassBright, 'metallic_forged');
  }

  // Carved bridge, walnut tailpiece & 4 taut metallic strings (`x = 18..96`)
  clampBox(g, 92, 18, CZ - 7, 94, 21, CZ + 7, P.ebonyDark);
  clampBox(g, 92, 21, CZ - 6, 94, 22, CZ + 6, P.ivoryLight);
  clampBox(g, 95, 18, CZ - 6, 100, 20, CZ + 6, P.walnutDeep);
  clampBox(g, 96, 20, CZ - 5, 99, 20, CZ + 5, P.brassBright, 'metallic_forged');
  // 4 taut metallic strings (2 outer brass drones + 2 inner steel melody strings)
  clampBox(g, 18, 21, CZ - 6, 96, 21, CZ - 6, P.brassBright, 'metallic_forged');
  clampBox(g, 18, 21, CZ + 6, 96, 21, CZ + 6, P.brassBright, 'metallic_forged');
  clampBox(g, 18, 21, CZ - 2, 25, 21, CZ - 2, P.steelString, 'metallic_forged');
  clampBox(g, 18, 21, CZ + 2, 25, 21, CZ + 2, P.steelString, 'metallic_forged');
  clampBox(g, 88, 21, CZ - 2, 96, 21, CZ - 2, P.steelString, 'metallic_forged');
  clampBox(g, 88, 21, CZ + 2, 96, 21, CZ + 2, P.steelString, 'metallic_forged');

  // =========================================================================
  // 4. RIGHT-SIDE CLOCKWORK DRIVE GEAR & CURVED BRASS HAND CRANK (x = 101..120)
  // =========================================================================
  addBrassGear(g, 102, 104, 13, CZ, 6.2, 4.3, 12, P.brassMid, P.brassBright);
  clampBox(g, 102, 12, CZ - 1, 108, 14, CZ + 1, P.steelString, 'metallic_forged');
  // Curved brass S-crank arm (`x = 107..113`)
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const cy = Math.round(13 + t * 9.0 + Math.sin(t * Math.PI * 2) * 1.2);
    const cz = Math.round(CZ + Math.sin(t * Math.PI) * 4.5 + t * 5.0);
    const cx = Math.round(107 + Math.sin(t * Math.PI * 0.5) * 4.0);
    clampBox(g, cx, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, t > 0.55 ? P.brassBright : P.brassMid, 'metallic_forged');
  }
  // Turned rosewood spinning crank knob with brass end cap (`x = 112..120`)
  clampBox(g, 112, 20, CZ + 4, 118, 24, CZ + 8, P.rosewood);
  clampBox(g, 114, 20, CZ + 4, 116, 24, CZ + 8, P.walnutWarm);
  clampBox(g, 119, 21, CZ + 5, 120, 23, CZ + 7, P.brassBright, 'metallic_forged');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '浑天仪工坊手摇轮擦鲁特琴',
      nameZh: '浑天仪工坊手摇轮擦鲁特琴',
      nameEn: 'Grand Orrery Hand-Crank Hurdy-Gurdy Lute',
      category: 'instrument',
      polityId: 'clockwork_grand_orrery_foundry',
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
