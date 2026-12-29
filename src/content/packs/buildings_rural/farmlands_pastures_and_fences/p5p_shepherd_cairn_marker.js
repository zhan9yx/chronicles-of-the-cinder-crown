/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_shepherd_cairn_marker.js
 * Phase 5 Wave P5A32 - c10_frm_shepherd_cairn_marker (牧羊人叠石路标堆 / Shepherd Cairn Marker).
 * Hard-surface micro-voxel rural trail landmark sculpted at VS = 0.022m:
 * carefully balanced bottom-to-top dry-stone cairn tower of weathered granite boulders and
 * flat split-slate flagstones grounded flat at y = 0, inlaid mid-tier with a dressed pale
 * limestone wayfinding plaque bearing a deeply incised ochre-rubbed pasture direction arrow
 * pinned with forged-iron cramps (metallic_forged), and wedged beside the capstone with an
 * angled hemp-rope-wrapped timber pointer staff and forged-iron trail ring.
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_frm_shepherd_cairn_marker';
export const id = entryId;

const VS = 0.022;
const DIM_X = 56;
const DIM_Y = 70;
const DIM_Z = 56;

const CX = 26;
const CZ = 28;

const SIZE_M = Object.freeze([1.16, 1.50, 1.16]);

export const spec = Object.freeze({
  id: entryId,
  name: '牧羊人叠石路标堆',
  nameEn: 'Shepherd Cairn Marker',
  category: 'prop',
  subCategory: 'rural_landmark_prop',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'rural_landmark',
      'shepherd_cairn',
      'trail_marker',
      'farmland_prop',
      'prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_landmark_prop',
  subcategory: 'shepherd_cairn_marker',
  functionalSlotType: 'pasture_wayfinder_cairn',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shepherd_cairn_read',
      kind: 'inspect',
      role: 'read_pasture_cairn_sign',
      actionId: 'inspect_cairn_marker',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.84 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.56, z: 0.28 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_FABRIC = 'fabric';
const MAT_FORGED = 'forged_metal';

const PAL = Object.freeze({
  // Weathered granite boulders (matte solid)
  graniteMica: 0x383c45,
  graniteDeep: 0x545963,
  graniteMid: 0x767c87,
  granitePale: 0x9ea4b0,
  graniteOchre: 0x948370,

  // Split flat slate flagstones (matte solid)
  slateAbyss: 0x323a47,
  slateDeep: 0x465161,
  slateMid: 0x5e6c80,
  slateLight: 0x7d8ca1,

  // Dressed pale limestone plaque & incised ochre arrow pigment (matte solid)
  limeEdge: 0xb0a695,
  limeMid: 0xd4cbb8,
  limeBright: 0xeae3d3,
  arrowOchre: 0x8f3f22,
  arrowDeep: 0x592614,

  // Weathered timber pointer staff & endgrain (matte solid)
  woodDeep: 0x5c3e24,
  woodMid: 0x855c36,
  woodWarm: 0xa87849,
  woodRing: 0xd4b281,

  // Braided hemp-rope lashing (matte solid)
  ropeShadow: 0x6b5632,
  ropeMid: 0x9c8150,
  ropeBright: 0xc9ae79,
  ropeHighlight: 0xe0c898,

  // Forged-iron cramp pins, nails & trail ring (metallic_forged)
  ironAbyss: 0x20232a,
  ironMid: 0x3e4452,
  ironBright: 0x6b7487,
  ironRust: 0x784326,
});

function setV(g, x, y, z, colorHex, mat = MAT_STONE) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * Stamps a sculpted flat-bedded granite or split-slate cairn stone tier with
 * natural angular faceting and horizontal bedding planes.
 */
function stampCairnStone(g, cfg, granitePaint, slatePaint) {
  const { cx, y0, y1, cz, rx, rz, yaw, kind, flatTop } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const yMid = (y0 + y1) * 0.5;
  const halfH = Math.max(1, (y1 - y0) * 0.5);
  const span = Math.ceil(Math.max(rx, rz)) + 2;

  for (let py = y0; py <= y1; py += 1) {
    const dyNorm = Math.abs(py - yMid) / (halfH + 0.5);
    // Flat-bedded slate keeps steep beveled walls; granite rounds more softly
    const yScale = flatTop
      ? 1 - 0.16 * Math.pow(dyNorm, 2.2)
      : Math.sqrt(Math.max(0.15, 1 - 0.52 * dyNorm * dyNorm));

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const lx = dx * cosY - dz * sinY;
        const lz = dx * sinY + dz * cosY;
        const ang = Math.atan2(lz / rz, lx / rx);
        // Subtle angular rock fracture lobes
        const facet = 1 + 0.08 * Math.cos(ang * 3 + y0 * 0.7) + 0.05 * Math.sin(ang * 5 - yaw);
        const erx = rx * yScale * facet;
        const erz = rz * yScale * facet;
        const r2 = (lx * lx) / (erx * erx) + (lz * lz) / (erz * erz);
        if (r2 > 1) continue;

        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        let col;
        if (kind === 'slate') {
          col = slatePaint(px, py, pz);
          if (py === y1 && r2 > 0.68) col = PAL.slateLight;
          else if (py === y0) col = PAL.slateAbyss;
        } else {
          col = granitePaint(px, py, pz);
          const speckle = ((px * 13 + py * 29 + pz * 17) & 15);
          if (speckle === 0) col = PAL.graniteMica;
          else if (speckle === 5 && py >= yMid) col = PAL.graniteOchre;
          else if (py === y1 && r2 < 0.55) col = PAL.granitePale;
        }
        setV(g, px, py, pz, col, MAT_STONE);
      }
    }
  }
}

/**
 * Builds the bottom-to-top dry-stone cairn tower of weathered granite foundation
 * boulders and tapering flat split-slate flagstones grounded flat at y = 0.
 */
function buildCairnStoneTower(g, granitePaint, slatePaint, isLod1) {
  // 1. Wide grounded granite foundation base boulders (y = 0..10)
  stampCairnStone(
    g,
    { cx: CX, y0: 0, y1: 8, cz: CZ, rx: 17.5, rz: 16.5, yaw: 0.15, kind: 'granite', flatTop: false },
    granitePaint,
    slatePaint
  );

  // Five heavy perimeter footing boulders wedged solidly around the base at y = 0
  const baseRocks = [
    { cx: CX - 13, y0: 0, y1: 6, cz: CZ + 9, rx: 6.5, rz: 5.8, yaw: 0.4, kind: 'granite', flatTop: false },
    { cx: CX + 13, y0: 0, y1: 7, cz: CZ + 8, rx: 6.8, rz: 6.0, yaw: -0.5, kind: 'slate', flatTop: true },
    { cx: CX - 12, y0: 0, y1: 7, cz: CZ - 10, rx: 7.0, rz: 6.2, yaw: 1.1, kind: 'slate', flatTop: true },
    { cx: CX + 12, y0: 0, y1: 6, cz: CZ - 10, rx: 6.4, rz: 5.8, yaw: 2.0, kind: 'granite', flatTop: false },
    { cx: CX + 1, y0: 0, y1: 5, cz: CZ + 15, rx: 6.2, rz: 4.8, yaw: 0.1, kind: 'granite', flatTop: false },
  ];
  for (const r of baseRocks) {
    stampCairnStone(g, r, granitePaint, slatePaint);
  }

  // 2. Seven tapering alternating flat-slate & weathered-granite stacked tiers (y = 8..50)
  const tiers = [
    { cx: CX - 0.5, y0: 8, y1: 14, cz: CZ + 0.5, rx: 14.8, rz: 13.8, yaw: -0.25, kind: 'slate', flatTop: true },
    { cx: CX + 0.6, y0: 14, y1: 21, cz: CZ - 0.4, rx: 13.2, rz: 12.2, yaw: 0.35, kind: 'granite', flatTop: false },
    { cx: CX - 0.4, y0: 21, y1: 27, cz: CZ + 0.2, rx: 11.8, rz: 10.8, yaw: -0.42, kind: 'slate', flatTop: true },
    { cx: CX + 0.3, y0: 27, y1: 33, cz: CZ - 0.3, rx: 10.2, rz: 9.4, yaw: 0.22, kind: 'granite', flatTop: false },
    { cx: CX - 0.2, y0: 33, y1: 38, cz: CZ + 0.3, rx: 8.8, rz: 8.2, yaw: -0.18, kind: 'slate', flatTop: true },
    { cx: CX + 0.2, y0: 38, y1: 44, cz: CZ - 0.1, rx: 7.0, rz: 6.5, yaw: 0.48, kind: 'granite', flatTop: false },
    { cx: CX, y0: 44, y1: 49, cz: CZ, rx: 5.0, rz: 4.6, yaw: -0.10, kind: 'slate', flatTop: true },
  ];
  for (const t of tiers) {
    stampCairnStone(g, t, granitePaint, slatePaint);
  }

  // Poised small river-granite crowning capstone (y = 49..52)
  stampCairnStone(
    g,
    { cx: CX, y0: 49, y1: 52, cz: CZ, rx: 3.1, rz: 2.8, yaw: 0.3, kind: 'granite', flatTop: false },
    granitePaint,
    slatePaint
  );

  // Fine flat slate leveling shims tucked into dry-stone crevices (LOD0 only)
  if (!isLod1) {
    const shims = [
      [CX - 12, 14, CZ + 4], [CX + 12, 14, CZ - 3],
      [CX - 10, 21, CZ - 5], [CX + 10, 27, CZ + 4],
      [CX - 8, 33, CZ + 5], [CX + 7, 38, CZ - 4],
    ];
    for (const [sx, sy, sz] of shims) {
      for (let dx = -1; dx <= 1; dx += 1) {
        setV(g, sx + dx, sy, sz, PAL.slateLight, MAT_STONE);
      }
    }
  }
}

/**
 * Embeds the dressed pale-limestone wayfinding plaque on the front (+Z) mid-tier
 * of the cairn with a deeply incised ochre-rubbed pasture direction arrow and
 * forged-iron cramp pins.
 */
function buildLimestoneArrowPlaque(g, limePaint, isLod1) {
  const zFace = CZ + 12;

  // 1. Dressed pale limestone slab recessed snugly into the front cairn tiers (y = 16..31)
  for (let py = 16; py <= 31; py += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      // Gently weathered chipped-corner rectangular slab
      if (Math.abs(dx) === 8 && (py === 16 || py === 31)) continue;
      const isBorder = Math.abs(dx) >= 7 || py === 16 || py === 31;
      for (let pz = zFace - 3; pz <= zFace; pz += 1) {
        const col = isBorder ? PAL.limeEdge : pz === zFace ? PAL.limeBright : limePaint(CX + dx, py, pz);
        setV(g, CX + dx, py, pz, col, MAT_ASHLAR);
      }
    }
  }

  // 2. Incised pasture direction arrow pointing right (+X) on the limestone face
  // Genuine 1-voxel recessed chisel groove via g.clear() on zFace, with ochre pigment backing at zFace - 1
  const arrowCoords = [];
  // Horizontal shaft (dx = -5..3, py = 23..24)
  for (let dx = -5; dx <= 3; dx += 1) {
    arrowCoords.push([dx, 23]);
    arrowCoords.push([dx, 24]);
  }
  // Sharp triangular arrowhead pointing +X (dx = 1..6)
  const headRows = [
    [1, 27], [1, 26], [1, 21], [1, 20],
    [2, 26], [2, 25], [2, 22], [2, 21],
    [3, 25], [3, 22],
    [4, 25], [4, 24], [4, 23], [4, 22],
    [5, 24], [5, 23],
    [6, 23],
  ];
  for (const [dx, py] of headRows) {
    arrowCoords.push([dx, py]);
  }
  // Pasture tally notches below the arrow (dx = -4, -2, 0, py = 19)
  if (!isLod1) {
    arrowCoords.push([-4, 19], [-2, 19], [0, 19]);
  }

  for (const [dx, py] of arrowCoords) {
    clearV(g, CX + dx, py, zFace);
    setV(g, CX + dx, py, zFace - 1, dx >= 4 ? PAL.arrowDeep : PAL.arrowOchre, MAT_ASHLAR);
  }

  // 3. Forged-iron cramp pins wedging the limestone plaque into the slate courses
  for (const sx of [-1, 1]) {
    for (const py of [19, 28]) {
      setV(g, CX + sx * 8, py, zFace, PAL.ironMid, MAT_FORGED);
      setV(g, CX + sx * 9, py, zFace - 1, PAL.ironAbyss, MAT_FORGED);
      if (!isLod1) {
        setV(g, CX + sx * 8, py, zFace + 1, PAL.ironBright, MAT_FORGED);
      }
    }
  }
}

/**
 * Wedges an angled short wooden wayfinding staff beside the cairn capstone,
 * wrapped in braided hemp-rope lashings, with a nailed wooden trail arrow
 * blade and a forged-iron shepherd trail ring.
 */
function buildSlantedWoodenPointerStaff(g, timberPaint, isLod1) {
  // 1. Slanted peeled-timber shaft anchored deep inside upper cairn (y = 30) rising to y = 66
  const p0 = [CX + 4.5, 30, CZ - 1.5];
  const p1 = [CX + 16.5, 66, CZ + 1.5];
  const steps = 46;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const sx = p0[0] + (p1[0] - p0[0]) * t;
    const sy = p0[1] + (p1[1] - p0[1]) * t;
    const sz = p0[2] + (p1[2] - p0[2]) * t;
    const r = 1.65 - t * 0.35;
    const isTopEnd = i >= steps - 1;

    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = isTopEnd
          ? PAL.woodRing
          : timberPaint(Math.round(sx + dx), Math.round(sy), Math.round(sz + dz));
        setV(g, sx + dx, sy, sz + dz, col, isTopEnd ? MAT_ENDGRAIN : MAT_TIMBER);
      }
    }
  }

  // 2. Coiled braided hemp-rope lashings around shaft at cairn exit (y = 43..47) & pointer (y = 54..58)
  const ropeBands = [
    { t0: 0.36, t1: 0.49 },
    { t0: 0.67, t1: 0.77 },
  ];
  for (let b = 0; b < ropeBands.length; b += 1) {
    const band = ropeBands[b];
    const bSteps = isLod1 ? 8 : 14;
    for (let s = 0; s <= bSteps; s += 1) {
      const t = band.t0 + (band.t1 - band.t0) * (s / bSteps);
      const cx = p0[0] + (p1[0] - p0[0]) * t;
      const cy = p0[1] + (p1[1] - p0[1]) * t;
      const cz = p0[2] + (p1[2] - p0[2]) * t;
      const rad = 2.15;
      for (let a = 0; a < 14; a += 1) {
        const ang = (a / 14) * Math.PI * 2;
        const rx = cx + Math.cos(ang) * rad;
        const rz = cz + Math.sin(ang) * rad;
        const ridge = ((s + a) & 1) === 0;
        setV(g, rx, cy, rz, ridge ? PAL.ropeBright : PAL.ropeShadow, MAT_FABRIC);
      }
    }
  }
  // Short rigid knotted hemp-rope tail stubs hanging from the upper lashing (LOD0 only)
  if (!isLod1) {
    const tx = p0[0] + (p1[0] - p0[0]) * 0.70;
    const ty = p0[1] + (p1[1] - p0[1]) * 0.70;
    const tz = p0[2] + (p1[2] - p0[2]) * 0.70;
    for (let dy = 0; dy < 4; dy += 1) {
      setV(g, tx - 2, ty - dy, tz + 2, dy === 3 ? PAL.ropeShadow : PAL.ropeHighlight, MAT_FABRIC);
      setV(g, tx - 3, ty - dy - 1, tz + 1, PAL.ropeMid, MAT_FABRIC);
    }
  }

  // 3. Pointed rustic wooden trail-arrow sign blade nailed near the staff top (y = 55..61)
  const bxBase = Math.round(p0[0] + (p1[0] - p0[0]) * 0.74);
  const byMid = 58;
  const bzFront = Math.round(p0[2] + (p1[2] - p0[2]) * 0.74) + 2;

  for (let dx = -5; dx <= 11; dx += 1) {
    // Tapers to a crisp wooden arrowhead point at dx = 11
    const halfH = dx <= 5 ? 2.6 : Math.max(0.5, 2.6 * (1 - (dx - 5) / 6.2));
    for (let dy = -3; dy <= 3; dy += 1) {
      if (Math.abs(dy) > halfH) continue;
      const col = dx > 7 ? PAL.woodWarm : timberPaint(bxBase + dx, byMid + dy, bzFront);
      setV(g, bxBase + dx, byMid + dy, bzFront, col, MAT_TIMBER);
      setV(g, bxBase + dx, byMid + dy, bzFront - 1, PAL.woodDeep, MAT_TIMBER);
    }
  }

  // Forged-iron nails pinning the wooden arrow blade to the staff
  setV(g, bxBase - 1, byMid + 1, bzFront + 1, PAL.ironBright, MAT_FORGED);
  setV(g, bxBase + 1, byMid - 1, bzFront + 1, PAL.ironMid, MAT_FORGED);

  // Small forged-iron shepherd trail ring hanging beneath the arrow blade
  const ringX = bxBase + 4;
  const ringY = byMid - 4;
  setV(g, ringX, byMid - 2, bzFront, PAL.ironMid, MAT_FORGED);
  for (let a = 0; a < 10; a += 1) {
    const ang = (a / 10) * Math.PI * 2;
    setV(g, ringX + Math.cos(ang) * 1.5, ringY + Math.sin(ang) * 1.5, bzFront, a % 2 === 0 ? PAL.ironBright : PAL.ironRust, MAT_FORGED);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const granitePaint = paint('ashlar', PAL.graniteMid);
  const slatePaint = paint('ashlar', PAL.slateMid);
  const limePaint = paint('plaster', PAL.limeMid);
  const timberPaint = paint('timber', PAL.woodMid);

  buildCairnStoneTower(g, granitePaint, slatePaint, isLod1);
  buildLimestoneArrowPlaque(g, limePaint, isLod1);
  buildSlantedWoodenPointerStaff(g, timberPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
