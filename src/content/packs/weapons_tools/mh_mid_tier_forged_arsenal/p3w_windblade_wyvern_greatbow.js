/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_windblade_wyvern_greatbow.js
 * Phase 3 Wave P3A23 Part B monster-forged weapon module:
 * `c11_mhg_windblade_wyvern_greatbow` (风刃飞龙巨弓 / Windblade Wyvern Greatbow).
 *
 * High-detail 9mm voxel sculpt proportional to a 1.75m hunter (~1.65m tall greatbow):
 * - Sweeping recurve limbs crafted from teal-silver wyvern wing scales (`scale`)
 *   with stepped dorsal pinion ridges and forged silver-steel structural brackets.
 * - Multi-fin feathered wind-blade wingtips (`feather` & `forged_metal`) crowning both upper and lower
 *   limbs (lower wingtip heel grounded cleanly at y = 0, no stand or base).
 * - Contoured riser grip inlaid with glowing cyan-jade wind runes (`emissive_rune`), paired
 *   with an ornate carved silver-steel arrow rest/shelf and a taut twin-strand braided sinew
 *   bowstring continuous across both LOD0 and LOD1.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_windblade_wyvern_greatbow';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.009; // 9mm high-detail portable greatbow standard (<= 0.010m)
const DIM_X = 64; // 0.576m
const DIM_Y = 188; // 1.692m
const DIM_Z = 22; // 0.198m

const CY = 92;
const CZ = 11;

const SIZE_M = Object.freeze([0.369, 1.665, 0.081]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'greatbow',
      'bow',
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

function limbX(y) {
  // Dramatic wyvern-wing recurve profile: riser at x=16, sweeping back to x=46, recurving forward to x=40 at nocks
  const u = Math.min(1, Math.abs(y - CY) / 78);
  const wingSweep = 16 + Math.pow(u, 1.48) * 30;
  const recurve = u > 0.70 ? Math.pow((u - 0.70) / 0.30, 1.65) * 6.5 : 0;
  return Math.round(wingSweep - recurve);
}

function addWindbladeWingtip(g, tipDir, P) {
  // Multi-fin feathered wind-blade wingtip (`metallic_forged`) at lower (tipDir=-1) or upper (tipDir=+1) end
  const nockY = tipDir < 0 ? 14 : 170;
  const nockX = limbX(nockY);

  // Forged silver-steel wingtip ferrule collar locking the wyvern scale limb
  clampBox(g, nockX - 3, nockY - 2, CZ - 3, nockX + 4, nockY + 2, CZ + 3, P.steelDark, 'forged_metal');
  clampBox(g, nockX - 2, nockY - 1, CZ - 3, nockX + 3, nockY + 1, CZ + 3, P.steelMid, 'forged_metal');

  // 3 staggered swept razor feather-blade fins flaring outward like wyvern primary pinions
  for (let fin = 0; fin < 3; fin += 1) {
    const finLen = 14 - fin * 3;
    const startY = nockY - tipDir * (fin * 4);
    const startX = nockX - fin * 2;
    for (let i = 0; i <= finLen; i += 1) {
      const t = i / finLen;
      const fy = startY + tipDir * i;
      const fx = Math.round(startX - Math.sin(t * Math.PI * 0.75) * (5 + fin * 2) + t * 2);
      const halfW = t < 0.55 ? 2 : 1;
      const halfZ = t < 0.45 ? 2 : 1;
      const col = t > 0.65 ? P.steelEdge : t > 0.25 ? P.steelMid : P.steelDark;
      clampBox(g, fx - halfW, fy, CZ - halfZ, fx + 1, fy, CZ + halfZ, col, fin === 0 ? 'forged_metal' : 'feather');
      // Glowing cyan wind-vein spine along the primary (fin 0) windblade
      if (fin === 0 && i >= 2 && i <= finLen - 3 && i % 2 === 0) {
        clampBox(g, fx + 1, fy, CZ, fx + 1, fy, CZ, P.runeCore, 'emissive_rune');
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  const P = {
    // Teal-silver wyvern wing scales (`scale`)
    wyvernDeep: 0x163840,
    wyvernTeal: coarsePaint('scale', 0x26616c, 4),
    wyvernSilver: coarsePaint('scale', 0x6ea3ad, 4),
    wyvernCrest: 0xa6d2db,
    // Forged silver-steel blades & carved arrow shelf (`forged_metal`)
    steelDark: coarsePaint('metal', 0x2d3a42, 4),
    steelMid: coarsePaint('metal', 0x6c808c, 4),
    steelEdge: 0xc2d6e0,
    silverTrim: 0xe3f1f7,
    // Glowing cyan-jade wind runes (`emissive_rune`)
    runeDeep: 0x0ea68a,
    runeCore: 0x2ef2c8,
    runeBright: 0x99ffe9,
    // Grip leather (`fur`), sinew lashing & twin-strand bowstring (`fabric`)
    leatherDark: 0x1e2c33,
    leatherMid: coarsePaint('silk', 0x334b57, 4),
    lashingTeal: 0x285c5e,
    stringIvory: 0xe8f0ec,
    stringCyan: 0x9ec9c4,
  };

  // =========================================================================
  // 1. TEAL-SILVER WYVERN WING-SCALE RECURVE LIMBS (y = 14..170)
  // =========================================================================
  for (let y = 14; y <= 170; y += 1) {
    const dist = Math.abs(y - CY);
    const u = Math.min(1, dist / 78);
    const bx = limbX(y);

    // Taper thickness smoothly from robust wyvern-wing shoulders down to agile recurve tips
    const halfW = dist < 16 ? 4 : u < 0.55 ? 4 : u < 0.82 ? 3 : 2;
    const halfZ = dist < 14 ? 3 : u < 0.65 ? 2 : 1;

    // Overlapping scaly wyvern wing plates along the outer back of the limbs
    const scalePhase = Math.abs(y - CY) % 9;
    const scaleCol = scalePhase >= 7
      ? P.wyvernCrest
      : scalePhase >= 4
        ? P.wyvernSilver
        : scalePhase <= 1
          ? P.wyvernDeep
          : P.wyvernTeal;
    clampBox(g, bx - halfW, y, CZ - halfZ, bx + halfW, y, CZ + halfZ, scaleCol, 'scale');

    // Outer aerodynamic wing-pinion fins projecting forward (-X) along mid-limbs
    if (dist >= 22 && dist <= 64 && scalePhase >= 6) {
      const finReach = scalePhase === 8 ? 3 : 2;
      clampBox(g, bx - halfW - finReach, y, CZ - 1, bx - halfW - 1, y, CZ + 1, P.wyvernCrest, 'feather');
    }

    // Inner glowing cyan-jade wind-channel rune vein embedded along both limbs
    if (dist >= 18 && dist <= 62 && scalePhase % 3 === 0) {
      clampBox(g, bx, y, CZ - halfZ - 1, bx + 1, y, CZ - halfZ - 1, P.runeCore, 'emissive_rune');
      clampBox(g, bx, y, CZ + halfZ + 1, bx + 1, y, CZ + halfZ + 1, P.runeCore, 'emissive_rune');
    }
  }

  // Twin forged silver-steel wing-joint brackets binding mid-limbs
  for (const jointY of [CY - 44, CY + 44]) {
    const jx = limbX(jointY);
    clampBox(g, jx - 5, jointY - 3, CZ - 3, jx + 5, jointY + 3, CZ + 3, P.steelMid, 'forged_metal');
    clampBox(g, jx - 6, jointY - 1, CZ - 2, jx - 4, jointY + 1, CZ + 2, P.silverTrim, 'forged_metal');
    clampBox(g, jx + 4, jointY - 1, CZ - 2, jx + 6, jointY + 1, CZ + 2, P.steelDark, 'forged_metal');
  }

  // =========================================================================
  // 2. GLOWING WIND-RUNE RISER GRIP & CARVED ARROW SHELF (y = 74..110)
  // =========================================================================
  const gripX = limbX(CY);
  // Contoured dark teal-slate leather grip wrap (`fur`)
  for (let y = CY - 14; y <= CY + 12; y += 1) {
    const col = y % 3 === 0 ? P.leatherDark : P.leatherMid;
    clampBox(g, gripX - 3, y, CZ - 3, gripX + 3, y, CZ + 3, col, 'fur');
  }
  // Upper & lower forged silver-steel riser collars framing the grip
  clampBox(g, gripX - 5, CY - 17, CZ - 4, gripX + 4, CY - 14, CZ + 4, P.steelMid, 'forged_metal');
  clampBox(g, gripX - 5, CY + 12, CZ - 4, gripX + 4, CY + 16, CZ + 4, P.steelMid, 'forged_metal');

  // Glowing cyan-jade wind-rune bands & central spiral glyph inlaid on riser grip (`emissive_rune`)
  clampBox(g, gripX - 4, CY - 10, CZ - 3, gripX - 4, CY + 8, CZ - 3, P.runeCore, 'emissive_rune');
  clampBox(g, gripX - 4, CY - 10, CZ + 3, gripX - 4, CY + 8, CZ + 3, P.runeCore, 'emissive_rune');
  clampBox(g, gripX - 4, CY - 2, CZ - 4, gripX - 2, CY + 1, CZ + 4, P.runeBright, 'emissive_rune');
  clampBox(g, gripX + 3, CY - 8, CZ - 2, gripX + 4, CY + 6, CZ + 2, P.runeDeep, 'emissive_rune');

  // Ornate carved silver-steel arrow shelf & swept wind-crest sight guard (`forged_metal`)
  // Protrudes cleanly at y = CY + 4..10 on the forward/side arrow window
  clampBox(g, gripX - 9, CY + 3, CZ - 4, gripX + 2, CY + 5, CZ + 4, P.steelMid, 'forged_metal');
  clampBox(g, gripX - 10, CY + 5, CZ - 4, gripX - 8, CY + 11, CZ - 2, P.silverTrim, 'forged_metal');
  clampBox(g, gripX - 10, CY + 5, CZ + 2, gripX - 8, CY + 11, CZ + 4, P.silverTrim, 'forged_metal');
  // Carved filigree crest & glowing emerald-cyan wind sight crystal above the shelf
  clampBox(g, gripX - 11, CY + 9, CZ - 1, gripX - 9, CY + 14, CZ + 1, P.steelEdge, 'forged_metal');
  clampBox(g, gripX - 10, CY + 7, CZ - 1, gripX - 9, CY + 9, CZ + 1, P.runeBright, 'emissive_rune');

  // =========================================================================
  // 3. FEATHERED WIND-BLADE WINGTIPS (y = 0..18 & y = 166..184, minY === 0)
  // =========================================================================
  addWindbladeWingtip(g, -1, P);
  addWindbladeWingtip(g, 1, P);

  // =========================================================================
  // 4. TAUT TWIN-STRAND SINEW BOWSTRING (y = 14..170, SOLID AT LOD0 & LOD1)
  // =========================================================================
  const strX = limbX(14) + 3;
  // Sinew lashing loops anchoring both strands securely to upper & lower nock collars
  clampBox(g, limbX(14), 13, CZ - 2, strX + 2, 15, CZ + 2, P.lashingTeal, 'fabric');
  clampBox(g, limbX(170), 169, CZ - 2, strX + 2, 171, CZ + 2, P.lashingTeal, 'fabric');

  // Twin-strand braided wyvern-sinew bowstring (2x2 voxels thick per strand band, alternating ivory & pale cyan)
  for (let y = 14; y <= 170; y += 1) {
    const isServing = y >= CY - 8 && y <= CY + 8;
    const colA = isServing ? P.lashingTeal : (y % 4 < 2 ? P.stringIvory : P.stringCyan);
    const colB = isServing ? P.leatherDark : (y % 4 < 2 ? P.stringCyan : P.stringIvory);
    clampBox(g, strX, y, CZ - 1, strX + 1, y, CZ, colA, 'fabric');
    clampBox(g, strX + 1, y, CZ, strX + 2, y, CZ + 1, colB, 'fabric');
  }
  // Nocking-point wind-rune bead on center serving
  clampBox(g, strX, CY - 1, CZ - 1, strX + 2, CY + 1, CZ + 1, P.runeCore, 'emissive_rune');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '风刃飞龙巨弓',
      nameZh: '风刃飞龙巨弓',
      nameEn: 'Windblade Wyvern Greatbow',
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
