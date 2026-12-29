/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3w_inst_rawskin_march_wardrum.js
 * Phase 3 Wave P3A34 Part B portable instrument module:
 * `c4_it_inst_rawskin_march_wardrum` (生皮行军战鼓 / Rawskin March Wardrum).
 *
 * High-detail 7mm voxel sculpt proportional to a 1.75m soldier (~0.40m drum diameter x ~0.36m tall):
 * - Dark charred-oak coopered barrel shell reinforced with twin riveted forged-iron hoops
 *   (`metallic_forged`) and a hollow resonance interior.
 * - Double-headed rough stretched rawhide membranes bound by iron-rimmed counterhoops
 *   (grounded flat on the lower counterhoop rim at y = 0, no display stand or pedestal),
 *   with the top drumhead painted in weathered dark-crimson Ironthorn garrison sigil.
 * - Zigzag crisscross hemp tension ropes wrapping all around the shell, cinched at mid-waist
 *   by forged-iron tension buckles (`metallic_forged`).
 * - Heavy stitched leather marching sling anchored to forged-iron D-rings and curled cleanly
 *   at the side, plus a pair of turned ebony drumsticks with padded rawhide beaters resting
 *   crossed on the top drumhead.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_it_inst_rawskin_march_wardrum';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // 7mm high-detail garrison percussion standard (<= 0.008m)
const DIM_X = 72; // 0.504m
const DIM_Y = 58; // 0.406m
const DIM_Z = 64; // 0.448m

const CX = 31;
const CZ = 32;

const SIZE_M = Object.freeze([0.483, 0.371, 0.413]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'wardrum',
      'percussion',
      'ironthorn',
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

function addDrumstick(g, x0, z0, x1, z1, baseY, P) {
  // Turned ebony wood drumstick with iron butt-cap & stitched rawhide beater head
  const steps = 40;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const pz = Math.round(z0 + (z1 - z0) * t);
    if (t < 0.08) {
      clampBox(g, px, baseY, pz, px + 1, baseY + 1, pz + 1, P.ironBright, 'iron');
    } else if (t > 0.85) {
      // Rounded padded rawhide beater ball
      clampBox(g, px - 1, baseY, pz - 1, px + 1, baseY + 2, pz + 1, t > 0.92 ? P.rawhideLight : P.rawhideWarm, 'fur');
    } else {
      const col = i % 5 === 0 ? P.ebonySheen : P.ebonyDark;
      clampBox(g, px, baseY, pz, px, baseY + 1, pz + 1, col, 'timber');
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
    // Charred-oak coopered barrel staves (`timber`)
    oakCharDeep: 0x241914,
    oakCharMid: coarsePaint('timber', 0x3b2920, 3),
    oakCharWarm: coarsePaint('timber', 0x543c2e, 3),
    // Rough mottled rawhide drumheads (`fur`)
    rawhideLight: coarsePaint('plaster', 0xe3d1b0, 3),
    rawhideWarm: 0xcfb891,
    rawhideMottle: 0xb59b72,
    rawhideRim: 0x8f7653,
    // Dark-red Ironthorn garrison painted crest (`fabric`)
    crestCrimson: 0x8c1c1c,
    crestDarkRed: 0x5c1111,
    crestCharcoal: 0x221f20,
    // Hemp tension ropes (`fabric`) & leather marching sling (`fur`)
    ropePale: 0xcbb68a,
    ropeMid: 0xa68f63,
    leatherDeep: 0x2e1c14,
    leatherMid: coarsePaint('plaster', 0x4d3022, 3),
    leatherEdge: 0x734934,
    // Ebony drumsticks (`timber`)
    ebonyDark: 0x1b191a,
    ebonySheen: 0x343033,
    // Forged iron hoops, tension buckles & D-rings (`iron`)
    ironDark: 0x2c3238,
    ironMid: coarsePaint('metal', 0x4e5861, 3),
    ironBright: 0x84919c,
    ironRivet: 0xa6b3bd,
  };

  // =========================================================================
  // 1. CHARRED-OAK COOPERED BARREL SHELL & RIVETED IRON HOOPS (y = 0..48)
  // =========================================================================
  const R_IN = 23.4;
  const R_SHELL = 25.8;
  const R_HOOP = 27.3;

  for (let y = 0; y <= 48; y += 1) {
    const isLowerCounter = y <= 5;
    const isUpperCounter = y >= 43;
    const isIronBand = (y >= 13 && y <= 15) || (y >= 33 && y <= 35);
    const rOuter = isLowerCounter || isUpperCounter ? R_HOOP : isIronBand ? R_SHELL + 0.7 : R_SHELL;

    for (let dx = -28; dx <= 28; dx += 1) {
      for (let dz = -28; dz <= 28; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r < R_IN || r > rOuter) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const ang = Math.atan2(dz, dx);

        if (isLowerCounter || isUpperCounter) {
          // Heavy iron-bound rawhide counterhoops (bottom grounded cleanly at y = 0)
          const isIronRim = y === 0 || y === 1 || y === 47 || y === 48;
          const isTuck = y === 3 || y === 45;
          if (isIronRim) {
            g.set(px, y, pz, r > R_HOOP - 1.0 ? P.ironMid : P.ironDark, 'iron');
          } else if (isTuck) {
            g.set(px, y, pz, P.rawhideRim, 'fur');
          } else {
            g.set(px, y, pz, P.oakCharDeep, 'timber');
          }
        } else if (isIronBand) {
          // Riveted forged-iron mid-barrel hoops (`iron`)
          const rivetSlot = Math.abs(Math.sin(ang * 10)) < 0.08 && (y === 14 || y === 34) && r > R_SHELL;
          g.set(px, y, pz, rivetSlot ? P.ironRivet : P.ironMid, 'iron');
        } else {
          // Vertical coopered charred-oak staves with seam grooves every 20 degrees
          const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18);
          const seamDist = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 18) % 1 - 0.5);
          const col = seamDist > 0.43
            ? P.oakCharDeep
            : staveIdx % 3 === 0
              ? P.oakCharWarm
              : P.oakCharMid;
          g.set(px, y, pz, col, 'timber');
        }
      }
    }
  }

  // =========================================================================
  // 2. DOUBLE-HEADED RAWHIDE DRUMHEADS + IRONTHORN GARRISON CREST (y = 2 & y = 46..47)
  // =========================================================================
  for (let dx = -25; dx <= 25; dx += 1) {
    for (let dz = -25; dz <= 25; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 24.8) continue;
      const px = CX + dx;
      const pz = CZ + dz;
      const ang = Math.atan2(dz, dx);

      // Bottom taut rawhide snare/resonance head (`y = 2`, interior hollow from y = 3..45)
      g.set(px, 2, pz, r > 21.5 ? P.rawhideRim : P.rawhideMottle, 'fur');

      // Top taut rawhide batter head (`y = 46..47`)
      g.set(px, 46, pz, P.rawhideWarm, 'fur');
      let topCol = r > 22.0
        ? P.rawhideRim
        : ((dx * 7 + dz * 11) & 7) === 0
          ? P.rawhideMottle
          : ((dx + dz) % 4 === 0 ? P.rawhideWarm : P.rawhideLight);
      let topMat = 'fur';

      // Painted dark-crimson & charcoal Ironthorn Garrison border ring (`r = 18.8..20.5`)
      if (r >= 18.8 && r <= 20.5) {
        topCol = Math.sin(ang * 12) > 0.35 ? P.crestCharcoal : P.crestCrimson;
        topMat = 'fabric';
      }

      // Central painted Ironthorn Frostpass Garrison Crest: thorny diamond + crossed iron thorns!
      const manhattan = Math.abs(dx) + Math.abs(dz);
      const isDiamondFrame = manhattan >= 11 && manhattan <= 13;
      const isInnerShield = manhattan <= 9 && Math.abs(dx) <= 6 && Math.abs(dz) <= 7;
      const isCrossAxis = (Math.abs(dx) <= 1 && Math.abs(dz) <= 15) || (Math.abs(dz) <= 1 && Math.abs(dx) <= 15);
      const isDiagThorn =
        (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && r >= 5 && r <= 14);

      if (isDiamondFrame) {
        topCol = P.crestCrimson;
        topMat = 'fabric';
      } else if (isCrossAxis && r > 9) {
        // Pointed thorn spikes radiating from the diamond crest
        topCol = P.crestDarkRed;
        topMat = 'fabric';
      } else if (isInnerShield) {
        if (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) {
          topCol = P.crestCharcoal;
        } else if (isDiagThorn) {
          topCol = P.crestDarkRed;
        } else {
          topCol = P.crestCrimson;
        }
        topMat = 'fabric';
      } else if (isDiagThorn) {
        topCol = P.crestCharcoal;
        topMat = 'fabric';
      }

      g.set(px, 47, pz, topCol, topMat);
    }
  }

  // =========================================================================
  // 3. CRISSCROSS HEMP TENSION ROPES & FORGED-IRON TENSION BUCKLES (10 V-laces)
  // =========================================================================
  const NUM_LACES = 10;
  const R_ROPE = 27.6;
  for (let k = 0; k < NUM_LACES; k += 1) {
    const aStart = (k / NUM_LACES) * Math.PI * 2;
    const aMid = ((k + 0.5) / NUM_LACES) * Math.PI * 2;
    const aEnd = ((k + 1.0) / NUM_LACES) * Math.PI * 2;

    // Two diagonal hemp rope legs forming a V from top hoop (y=44) -> bottom hoop (y=4) -> top hoop (y=44)
    for (let s = 0; s <= 40; s += 1) {
      const t = s / 40;
      const y = Math.round(4 + t * 40);
      // Downward leg (aStart -> aMid)
      const a1 = aStart + (aMid - aStart) * t;
      const x1 = Math.round(CX + Math.cos(a1) * R_ROPE);
      const z1 = Math.round(CZ + Math.sin(a1) * R_ROPE);
      clampBox(g, x1, y, z1, x1, y, z1, s % 3 === 0 ? P.ropeMid : P.ropePale, 'fabric');
      // Upward leg (aMid -> aEnd)
      const a2 = aMid + (aEnd - aMid) * t;
      const x2 = Math.round(CX + Math.cos(a2) * R_ROPE);
      const z2 = Math.round(CZ + Math.sin(a2) * R_ROPE);
      clampBox(g, x2, y, z2, x2, y, z2, s % 3 === 0 ? P.ropeMid : P.ropePale, 'fabric');
    }

    // Forged-iron tension buckle / slider (`锻铁张紧扣`) cinching the rope crossing at mid-height
    const bx = Math.round(CX + Math.cos(aMid) * (R_ROPE + 0.3));
    const bz = Math.round(CZ + Math.sin(aMid) * (R_ROPE + 0.3));
    clampBox(g, bx - 1, 22, bz - 1, bx + 1, 26, bz + 1, P.ironDark, 'iron');
    clampBox(g, bx, 23, bz, bx, 25, bz, P.ironBright, 'iron');
  }

  // =========================================================================
  // 4. FORGED-IRON D-RINGS & SLUNG LEATHER MARCHING STRAP (+X side, grounded at y = 0)
  // =========================================================================
  // Twin iron D-ring brackets bolted onto the +X side of the upper & lower counterhoops
  for (const [ry, rz] of [[42, CZ - 6], [42, CZ + 6]]) {
    clampBox(g, CX + 27, ry - 1, rz - 1, CX + 29, ry + 1, rz + 1, P.ironBright, 'iron');
  }
  // Heavy stitched dark-leather marching strap draping gracefully from the upper D-rings down to y = 0
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48; // 0 -> 1 along loop from front D-ring down to ground and back to rear D-ring
    const sx = Math.round(CX + 29 + Math.sin(t * Math.PI) * 9.5);
    const sy = Math.max(0, Math.round(42 - Math.sin(t * Math.PI) * 42.0));
    const sz = Math.round(CZ - 6 + t * 12.0 + Math.sin(t * Math.PI * 2) * 2.5);
    const isBuckle = Math.abs(t - 0.32) < 0.04;
    if (isBuckle) {
      clampBox(g, sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 2, P.ironBright, 'iron');
    } else {
      clampBox(g, sx, sy, sz - 1, sx + 1, sy + 1, sz + 1, i % 4 === 0 ? P.leatherEdge : P.leatherMid, 'fur');
    }
  }

  // =========================================================================
  // 5. PAIR OF CROSSED EBONY DRUMSTICKS RESTING ON TOP DRUMHEAD (y = 48..51)
  // =========================================================================
  addDrumstick(g, CX - 16, CZ - 10, CX + 17, CZ + 11, 48, P);
  addDrumstick(g, CX - 14, CZ + 13, CX + 15, CZ - 11, 50, P);

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '生皮行军战鼓',
      nameZh: '生皮行军战鼓',
      nameEn: 'Rawskin March Wardrum',
      category: 'instrument',
      polityId: 'ironthorn_frostpass_garrison',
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
