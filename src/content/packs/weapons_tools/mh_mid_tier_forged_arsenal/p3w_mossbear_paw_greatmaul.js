/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_mossbear_paw_greatmaul.js
 * Phase 3 Wave P3A21 Part B monster-forged weapon module:
 * `c11_mhg_mossbear_paw_greatmaul` (苔熊巨掌重锤 / Mossbear Paw Greatmaul).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m hunter (~1.40m tall):
 * - Massive moss-encrusted basalt stone-armor maul head gripped by forged-steel bear-claw
 *   straps and curved paw talons (`metallic_forged`), with glowing emerald spirit runes
 *   (`emissive_rune`) recessed into both broad striking faces and flank channels.
 * - Stout gnarled ancient oak haft with twin leather grip wraps, spiraling forest vines,
 *   copper-riveted bronze collars, and a forged-steel vine-wrapped guard socket.
 * - Grounded cleanly on the octagonal steel pommel cap at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_mossbear_paw_greatmaul';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable weapon standard (<= 0.010m)
const DIM_X = 64; // 0.512m
const DIM_Y = 178; // 1.424m
const DIM_Z = 44; // 0.352m

const CX = 32;
const CZ = 22;

const SIZE_M = Object.freeze([0.432, 1.4, 0.248]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'greatmaul',
      'hammer',
      'mh_forged',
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

function addCylinderY(g, cx, cz, y0, y1, r, color, mat = 1) {
  const rr = r * r;
  const ir = Math.ceil(r);
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (dx * dx + dz * dz <= rr) {
          const px = cx + dx;
          const pz = cz + dz;
          if (px >= 0 && px < g.dimX && pz >= 0 && pz < g.dimZ) {
            const c = typeof color === 'function' ? color(px, y, pz) : color;
            g.set(px, y, pz, c, mat);
          }
        }
      }
    }
  }
}

function addBearClaw(g, sideSign, baseY, zCenter, P) {
  // Heavy curved forged-steel bear claw hugging the stone-armor face and curving outward
  const xBase = CX + sideSign * 19;
  for (let i = 0; i <= 11; i += 1) {
    const t = i / 11;
    const cx = Math.round(xBase + sideSign * (t * 6.5));
    const cy = Math.round(baseY - Math.pow(t, 1.45) * 9.0 + Math.sin(t * Math.PI) * 2.2);
    const halfW = t < 0.55 ? 2 : t < 0.85 ? 1 : 0;
    const col = t > 0.72 ? P.steelEdge : t > 0.35 ? P.steelMid : P.steelDark;
    clampBox(g, cx - 1, cy - 1, zCenter - halfW, cx + 1, cy + 1, zCenter + halfW, col, 'forged_metal');
  }
  // Copper rivet anchoring the claw root to the steel strap
  clampBox(
    g,
    xBase - sideSign * 2,
    baseY,
    zCenter - 1,
    xBase - sideSign * 1,
    baseY + 1,
    zCenter + 1,
    P.copperBright,
    'brass',
  );
}

function addRuneStrikeFace(g, faceX, P) {
  // Emerald mossbear paw-rune emblem recessed into the broad stone strike face
  // Central vertical rune spine
  clampBox(g, faceX, 134, CZ - 1, faceX, 154, CZ + 1, P.runeCore, 'emissive_rune');
  // Upper paw-pad arc (3 glowing claw-mark chevrons)
  clampBox(g, faceX, 152, CZ - 6, faceX, 156, CZ - 4, P.runeBright, 'emissive_rune');
  clampBox(g, faceX, 155, CZ - 1, faceX, 159, CZ + 1, P.runeBright, 'emissive_rune');
  clampBox(g, faceX, 152, CZ + 4, faceX, 156, CZ + 6, P.runeBright, 'emissive_rune');
  // Transverse rune bars
  clampBox(g, faceX, 145, CZ - 7, faceX, 147, CZ + 7, P.runeCore, 'emissive_rune');
  clampBox(g, faceX, 137, CZ - 5, faceX, 139, CZ + 5, P.runeDeep, 'emissive_rune');
  // Diagonal fang notches
  clampBox(g, faceX, 141, CZ - 6, faceX, 144, CZ - 5, P.runeDeep, 'emissive_rune');
  clampBox(g, faceX, 141, CZ + 5, faceX, 144, CZ + 6, P.runeDeep, 'emissive_rune');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const P = {
    // Ancient oak haft
    oakDark: coarsePaint('timber', 0x3b2616, 4),
    oakMid: coarsePaint('timber', 0x593a22, 4),
    oakLight: 0x765031,
    // Leather grip & bindings
    leatherDark: 0x2c1b12,
    leatherMid: 0x4c2e1e,
    leatherStitch: 0x8a643d,
    // Basalt stone-armor maul head
    stoneDeep: coarsePaint('ashlar', 0x2e3336, 4),
    stoneMid: coarsePaint('ashlar', 0x484f52, 4),
    stoneLight: 0x677073,
    // Living forest moss & vines
    mossDeep: 0x1e4220,
    mossMid: coarsePaint('thatch', 0x33692c, 4),
    mossBright: 0x559638,
    mossChartreuse: 0x7cb844,
    vineDark: 0x2a401c,
    vineMid: 0x46632a,
    // Forged steel (`forged_metal`) & hammered copper (`brass`)
    steelDark: coarsePaint('metal', 0x282e34, 4),
    steelMid: coarsePaint('metal', 0x4d5660, 4),
    steelEdge: 0x8996a3,
    copperDark: 0x754422,
    copperMid: coarsePaint('metal', 0xb36a36, 4),
    copperBright: 0xde9354,
    // Emerald forest spirit runes (`emissive_rune`)
    runeDeep: 0x159c4e,
    runeCore: 0x2ee87a,
    runeBright: 0x80ffba,
  };

  // =========================================================================
  // 1. FORGED STEEL & COPPER-RIVETED POMMEL (y = 0..14, grounded at y = 0)
  // =========================================================================
  // Flat-bottomed octagonal steel pommel base (minY === 0, no display stand)
  addCylinderY(g, CX, CZ, 0, 2, 4.4, P.steelDark, 'forged_metal');
  addCylinderY(g, CX, CZ, 3, 7, 5.2, P.steelMid, 'forged_metal');
  addCylinderY(g, CX, CZ, 8, 11, 4.3, P.steelDark, 'forged_metal');
  // Hammered copper pommel collar & 4 protruding copper rivets
  addCylinderY(g, CX, CZ, 11, 13, 4.6, P.copperMid, 'brass');
  for (const [rx, rz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
    clampBox(g, CX + rx, 4, CZ + rz, CX + rx, 6, CZ + rz, P.copperBright, 'brass');
  }

  // =========================================================================
  // 2. STOUT ANCIENT OAK HAFT WITH GRIP WRAPS & SPIRAL VINES (y = 13..126)
  // =========================================================================
  for (let y = 13; y <= 126; y += 1) {
    // Subtle natural oak taper & swell toward the guard collar
    const r = y > 108 ? 3.8 + (y - 108) * 0.08 : y < 22 ? 3.4 : 3.2;
    const isLowerGrip = y >= 20 && y <= 50;
    const isUpperGrip = y >= 74 && y <= 104;
    const baseCol = isLowerGrip || isUpperGrip
      ? (y % 4 === 0 ? P.leatherDark : P.leatherMid)
      : (y % 7 === 0 ? P.oakDark : P.oakMid);
    addCylinderY(g, CX, CZ, y, y, r, baseCol, (isLowerGrip || isUpperGrip) ? 'fur' : 'timber');

    // Criss-cross leather stitching ridge along the grip zones
    if ((isLowerGrip || isUpperGrip) && y % 5 === 0) {
      clampBox(g, CX - 3, y, CZ - 1, CX + 3, y, CZ + 1, P.leatherStitch, 'fur');
    }

    // Spiraling living forest vines coiling up the oak haft (y = 48..122)
    if (y >= 48 && y <= 122) {
      const ang = (y - 48) * 0.24;
      const vx = Math.round(CX + Math.cos(ang) * (r + 0.7));
      const vz = Math.round(CZ + Math.sin(ang) * (r + 0.7));
      const vCol = y % 3 === 0 ? P.vineMid : P.vineDark;
      clampBox(g, vx, y, vz, vx + 1, y + 1, vz + 1, vCol, 'foliage');
      // Small bright moss leaves sprouting off the vine periodically
      if (y % 11 === 0) {
        const lx = Math.round(CX + Math.cos(ang) * (r + 1.8));
        const lz = Math.round(CZ + Math.sin(ang) * (r + 1.8));
        clampBox(g, lx, y, lz, lx + 1, y + 1, lz + 1, P.mossBright, 'foliage');
      }
    }
  }

  // Bronze & copper reinforcement bands framing both grips
  for (const bandY of [18, 51, 72, 105]) {
    addCylinderY(g, CX, CZ, bandY, bandY + 2, 3.9, P.copperMid, 'brass');
    clampBox(g, CX - 4, bandY + 1, CZ, CX + 4, bandY + 1, CZ, P.copperBright, 'brass');
    clampBox(g, CX, bandY + 1, CZ - 4, CX, bandY + 1, CZ + 4, P.copperBright, 'brass');
  }

  // =========================================================================
  // 3. VINE-WRAPPED FORGED GUARD & THROAT SOCKET (y = 112..127)
  // =========================================================================
  // Flared steel throat collar cradling the stone maul head
  for (let y = 112; y <= 125; y += 1) {
    const t = (y - 112) / 13;
    const rx = Math.round(4.5 + t * 7.5);
    const rz = Math.round(4.5 + t * 5.0);
    const col = y % 4 === 0 ? P.steelDark : P.steelMid;
    clampBox(g, CX - rx, y, CZ - rz, CX + rx, y, CZ + rz, col, 'forged_metal');
  }
  // Flared guard wings with copper rivets & wrapped moss vines
  clampBox(g, CX - 13, 119, CZ - 8, CX + 13, 123, CZ + 8, P.steelDark, 'forged_metal');
  for (const sx of [-11, -6, 6, 11]) {
    clampBox(g, CX + sx, 120, CZ - 9, CX + sx + 1, 122, CZ - 8, P.copperBright, 'brass');
    clampBox(g, CX + sx, 120, CZ + 8, CX + sx + 1, 122, CZ + 9, P.copperBright, 'brass');
  }
  // Thick intertwined vine wrap & moss cushion under the maul head
  clampBox(g, CX - 11, 116, CZ - 8, CX + 11, 118, CZ + 8, P.vineDark, 'foliage');
  clampBox(g, CX - 10, 117, CZ - 9, CX - 4, 120, CZ - 7, P.mossMid, 'foliage');
  clampBox(g, CX + 4, 117, CZ + 7, CX + 10, 120, CZ + 9, P.mossBright, 'foliage');

  // =========================================================================
  // 4. MOSS-ENCRUSTED BASALT STONE-ARMOR MAUL HEAD (y = 123..169)
  // =========================================================================
  for (let y = 123; y <= 169; y += 1) {
    const dy = (y - 146) / 23; // -1..1
    const yTaper = Math.max(0, 1 - Math.pow(Math.abs(dy), 2.4) * 0.28);
    const halfX = Math.round(22 * yTaper);
    const halfZ = Math.round(13.5 * yTaper);

    for (let x = CX - halfX; x <= CX + halfX; x += 1) {
      const dx = Math.abs(x - CX) / Math.max(1, halfX);
      // Chamfer the 4 stone-armor corners for a chiseled polygonal silhouette
      const zLimit = Math.round(halfZ * (1 - Math.pow(dx, 3.0) * 0.22));
      for (let z = CZ - zLimit; z <= CZ + zLimit; z += 1) {
        const isEdge =
          Math.abs(x - CX) >= halfX - 1 ||
          Math.abs(z - CZ) >= zLimit - 1 ||
          y <= 125 ||
          y >= 167;
        // Organic basalt stratification + upper moss canopy
        const ridgeWave = Math.sin(x * 0.32 + z * 0.25) * 3.0;
        const mossThreshold = 156 + ridgeWave;
        let col;
        let matKey = 'stone';
        if (y >= mossThreshold && (isEdge || y >= 163)) {
          col = (x + z) % 4 === 0 ? P.mossChartreuse : (x + y) % 3 === 0 ? P.mossBright : P.mossMid;
          matKey = 'foliage';
        } else if (y >= mossThreshold - 4 && isEdge && ((x * 7 + z * 13) & 3) === 0) {
          col = P.mossDeep;
          matKey = 'foliage';
        } else {
          col = isEdge ? P.stoneLight : (y % 5 === 0 ? P.stoneDeep : P.stoneMid);
        }
        g.set(x, y, z, col, matKey);
      }
    }
  }

  // Broad reinforced stone-and-steel strike face frames on -X and +X ends
  for (const side of [-1, 1]) {
    const fx = CX + side * 22;
    const fxIn = CX + side * 20;
    clampBox(g, fxIn, 130, CZ - 11, fx, 162, CZ + 11, P.stoneDeep, 'stone');
    // Steel rim frame around each strike face
    clampBox(g, fxIn, 129, CZ - 12, fx, 131, CZ + 12, P.steelDark, 'forged_metal');
    clampBox(g, fxIn, 161, CZ - 12, fx, 163, CZ + 12, P.steelDark, 'forged_metal');
    clampBox(g, fxIn, 130, CZ - 12, fx, 162, CZ - 10, P.steelMid, 'forged_metal');
    clampBox(g, fxIn, 130, CZ + 10, fx, 162, CZ + 12, P.steelMid, 'forged_metal');
    // Emerald glowing runes carved into the striking face
    addRuneStrikeFace(g, CX + side * 23, P);
  }

  // =========================================================================
  // 5. FORGED-STEEL BEAR-CLAW STRAPS, TALONS & COPPER RIVETS (`forged_metal` & `brass`)
  // =========================================================================
  // Twin heavy steel harness straps clamping over the stone-armor head
  for (const sx of [CX - 11, CX + 11]) {
    clampBox(g, sx - 2, 122, CZ - 14, sx + 2, 170, CZ - 12, P.steelDark, 'forged_metal');
    clampBox(g, sx - 2, 122, CZ + 12, sx + 2, 170, CZ + 14, P.steelDark, 'forged_metal');
    clampBox(g, sx - 2, 168, CZ - 14, sx + 2, 171, CZ + 14, P.steelMid, 'forged_metal');
    clampBox(g, sx - 2, 122, CZ - 14, sx + 2, 124, CZ + 14, P.steelMid, 'forged_metal');
    // Copper rivets hammered along front & back steel straps
    for (const ry of [128, 138, 148, 158, 166]) {
      clampBox(g, sx, ry, CZ - 15, sx + 1, ry + 1, CZ - 14, P.copperBright, 'brass');
      clampBox(g, sx, ry, CZ + 14, sx + 1, ry + 1, CZ + 15, P.copperBright, 'brass');
    }
  }

  // Central horizontal steel knuckle-band + glowing side emerald rune channels
  clampBox(g, CX - 20, 144, CZ - 14, CX + 20, 148, CZ - 13, P.steelMid, 'forged_metal');
  clampBox(g, CX - 20, 144, CZ + 13, CX + 20, 148, CZ + 14, P.steelMid, 'forged_metal');
  // Recessed emerald rune lines flanking the central band on front & back faces
  for (const zRune of [CZ - 14, CZ + 14]) {
    clampBox(g, CX - 7, 145, zRune, CX + 7, 147, zRune, P.runeCore, 'emissive_rune');
    clampBox(g, CX - 2, 138, zRune, CX + 2, 154, zRune, P.runeBright, 'emissive_rune');
  }

  // Four colossal curved forged-steel bear claws (2 per side, gripping like a mossbear paw)
  addBearClaw(g, -1, 165, CZ - 7, P);
  addBearClaw(g, -1, 165, CZ + 7, P);
  addBearClaw(g, 1, 165, CZ - 7, P);
  addBearClaw(g, 1, 165, CZ + 7, P);

  // Dorsal stone-and-moss crown finial & twin short claw spurs on top of the maul (y = 169..174)
  clampBox(g, CX - 6, 169, CZ - 5, CX + 6, 172, CZ + 5, P.mossMid, 'foliage');
  clampBox(g, CX - 4, 172, CZ - 3, CX + 4, 173, CZ + 3, P.mossBright, 'foliage');
  clampBox(g, CX - 1, 170, CZ - 2, CX + 1, 174, CZ + 2, P.steelEdge, 'forged_metal');

  // Trailing forest vines draping off the lower shoulders of the stone head
  for (const [vx, vz, len] of [[CX - 14, CZ - 13, 12], [CX + 13, CZ + 13, 10], [CX - 4, CZ + 14, 8]]) {
    for (let i = 0; i < len; i += 1) {
      const y = 126 - i;
      const sway = Math.round(Math.sin(i * 0.55));
      clampBox(g, vx + sway, y, vz, vx + sway + 1, y, vz + 1, i % 3 === 0 ? P.mossBright : P.vineMid, 'foliage');
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '苔熊巨掌重锤',
      nameZh: '苔熊巨掌重锤',
      nameEn: 'Mossbear Paw Greatmaul',
      category: 'weapon',
      polityId: 'neutral_monster_forge',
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
