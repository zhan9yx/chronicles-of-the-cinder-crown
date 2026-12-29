/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_birch_carved_zigzag_bridge.js
 * Phase 5 Wave P5A33 - c10_rdw_birch_carved_zigzag_bridge (白桦雕花九曲木桥 / Birch Carved Zigzag Bridge).
 * Hard-surface micro-voxel footbridge prop sculpted at VS = 0.04m:
 * three-segment zigzag planed birch plank deck supported by stepped dressed-ashlar stone
 * piers grounded flat at y = 0 and silvery-bark birch timber piles with knee braces,
 * lined on both flanks with openwork geometric carved-birch lattice railings and
 * sculpted-orb newel posts, reinforced at every elbow mortise-and-tenon corner with
 * copper-studded forged bronze strap brackets (metallic_forged).
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_rdw_birch_carved_zigzag_bridge';
export const id = entryId;

const VS = 0.04;
const DIM_X = 124;
const DIM_Y = 44;
const DIM_Z = 72;

const SIZE_M = Object.freeze([4.80, 1.72, 2.76]);

export const spec = Object.freeze({
  id: entryId,
  name: '白桦雕花九曲木桥',
  nameEn: 'Birch Carved Zigzag Bridge',
  category: 'prop',
  subCategory: 'roads_bridges_prop',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'zigzag_bridge',
      'birch_footbridge',
      'road_bridge_prop',
      'settlement_prop',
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
  category: 'roads_bridges_prop',
  subcategory: 'birch_carved_zigzag_bridge',
  functionalSlotType: 'footbridge_crossing',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_zigzag_bridge_west',
      kind: 'traverse',
      role: 'cross_zigzag_bridge',
      actionId: 'traverse_birch_bridge',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -2.20, y: 0, z: -0.48 }),
        yawRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -1.80, y: 0.64, z: -0.40 }),
        yawRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 2.20, y: 0, z: 0.48 }),
        yawRad: 0,
      }),
    }),
  ]),
});

const MAT_STONE = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_FORGED = 'metallic_forged';

const PAL = Object.freeze({
  // Dressed ashlar stone piers & approach steps (matte solid)
  stoneMortar: 0x424750,
  stoneDeep: 0x5c636e,
  stoneMid: 0x7b8390,
  stoneLight: 0x9ea6b3,
  stoneCap: 0xbac0c9,

  // Silvery-white birch bark piles & dark lenticel streaks (matte solid)
  barkLenticel: 0x453e38,
  barkShadow: 0xb5ab9a,
  barkPale: 0xd9d1c3,
  barkBright: 0xebe5d8,

  // Planed golden-birch deck planks & carved railings (matte solid)
  plankSeam: 0x85643c,
  plankDeep: 0xa67e4e,
  plankMid: 0xc49c68,
  plankLight: 0xdcb886,
  carveCream: 0xebd4ae,
  carveBright: 0xf5e6cb,

  // Copper-studded forged bronze mortise brackets & orb collars (metallic_forged)
  copperAbyss: 0x4a2c14,
  copperDeep: 0x7a4921,
  copperMid: 0xb06e32,
  copperBright: 0xdca052,
  copperStud: 0xf2c272,
});

// Three-segment zigzag centerline waypoints [x, z]
const WAYPOINTS = Object.freeze([
  [14, 24],
  [46, 52],
  [78, 20],
  [110, 48],
]);

const DECK_Y = 16;
const HALF_W = 9.5;

function setV(g, x, y, z, colorHex, mat = MAT_TIMBER) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function stampSphere(g, cx, cy, cz, r, colorEval, mat = MAT_TIMBER) {
  const span = Math.ceil(r) + 1;
  for (let dy = -span; dy <= span; dy += 1) {
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dy, dz) > r) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        const hex = typeof colorEval === 'function' ? colorEval(px, py, pz) : colorEval;
        setV(g, px, py, pz, hex, mat);
      }
    }
  }
}

/**
 * Builds a stepped dressed-ashlar stone pier grounded flat at y = 0..7 with
 * twin silvery-bark birch timber piles rising to the deck cross-beam (y = 8..15).
 */
function buildStonePierAndBirchPiles(g, cx, cz, nx, nz, stonePaint, isLod1) {
  // 1. Stepped dressed-ashlar stone foundation pier (y = 0..7)
  for (let py = 0; py <= 7; py += 1) {
    const shrink = py >= 6 ? 1.0 : py >= 3 ? 0.5 : 0;
    const hw = 10.5 - shrink;
    const hd = 3.6 - shrink * 0.4;
    for (let v = -Math.ceil(hw); v <= Math.ceil(hw); v += 1) {
      for (let u = -Math.ceil(hd); u <= Math.ceil(hd); u += 1) {
        // Pointed cutwater bevel at outer pier ends
        if (Math.abs(v) > hw - 1.5 && Math.abs(u) > hd - 1.2) continue;
        const px = Math.round(cx + nx * v - nz * u);
        const pz = Math.round(cz + nz * v + nx * u);
        const isCap = py === 7;
        const col = isCap ? PAL.stoneCap : stonePaint(px, py, pz);
        setV(g, px, py, pz, col, MAT_STONE);
      }
    }
  }

  // 2. Twin silvery-bark birch timber piles rising from the stone pier cap (y = 8..15)
  for (const side of [-1, 1]) {
    const px0 = cx + nx * side * 7.2;
    const pz0 = cz + nz * side * 7.2;
    for (let py = 8; py <= 15; py += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > 2.2) continue;
          const wx = Math.round(px0 + dx);
          const wz = Math.round(pz0 + dz);
          // Authentic dark horizontal birch-bark lenticel markings
          const isLenticel = (py === 10 || py === 13) && ((wx + wz) & 3) === 0;
          const col = isLenticel ? PAL.barkLenticel : d > 1.5 ? PAL.barkBright : PAL.barkPale;
          setV(g, wx, py, wz, col, MAT_TIMBER);
        }
      }
    }
    // Forged-bronze base shoe collar clamping each birch pile to the stone pier
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * Math.PI * 2;
      setV(g, px0 + Math.cos(ang) * 2.4, 8, pz0 + Math.sin(ang) * 2.4, PAL.copperMid, MAT_FORGED);
    }
  }

  // 3. Heavy birch cross-cap beam & diagonal X knee-braces linking the two piles
  const beamSteps = 18;
  for (let s = 0; s <= beamSteps; s += 1) {
    const v = -9.0 + (18.0 * s) / beamSteps;
    const bx = cx + nx * v;
    const bz = cz + nz * v;
    for (let dy = 14; dy <= 15; dy += 1) {
      for (let du = -1; du <= 1; du += 1) {
        setV(g, bx - nz * du, dy, bz + nx * du, dy === 15 ? PAL.plankMid : PAL.plankDeep, MAT_TIMBER);
      }
    }
  }
  // Diagonal knee-braces from piles up to center of cross-beam
  if (!isLod1) {
    for (const side of [-1, 1]) {
      strand(
        g,
        [
          [cx + nx * side * 6.8, 10, cz + nz * side * 6.8],
          [cx + nx * side * 2.5, 14, cz + nz * side * 2.5],
        ],
        PAL.plankDeep,
        0.75,
        MAT_TIMBER
      );
    }
  }
}

/**
 * Builds stepped stone approach stairs grounded flat at y = 0 at both bridge ends.
 */
function buildApproachSteps(g, endPt, dirX, dirZ, nx, nz, stonePaint) {
  // 4 broad dressed stone steps rising from y = 0 to y = 15 right into the deck
  for (let step = 0; step < 4; step += 1) {
    const yTop = (step + 1) * 4 - 1;
    const distStart = -10.5 + step * 2.6;
    const distEnd = distStart + 3.0;
    for (let u = distStart; u <= distEnd; u += 0.65) {
      for (let v = -HALF_W; v <= HALF_W; v += 0.65) {
        const px = Math.round(endPt[0] + dirX * u + nx * v);
        const pz = Math.round(endPt[1] + dirZ * u + nz * v);
        for (let py = 0; py <= yTop; py += 1) {
          const isTread = py === yTop;
          const col = isTread ? PAL.stoneCap : stonePaint(px, py, pz);
          setV(g, px, py, pz, col, MAT_STONE);
        }
      }
    }
  }
}

/**
 * Sculpts a carved-orb birch newel post with copper-studded mortise collar and
 * sculpted lotus-orb finial (y = 16..41).
 */
function buildCarvedOrbNewelPost(g, px, pz, isLod1) {
  // Square chamfered birch post shaft (y = 16..35)
  for (let py = DECK_Y; py <= 35; py += 1) {
    const isBand = py === 20 || py === 32;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && !isBand) continue;
        const col = isBand ? PAL.carveBright : ((dx === 0 && dz === 0) ? PAL.carveCream : PAL.barkPale);
        setV(g, px + dx, py, pz + dz, col, MAT_TIMBER);
      }
    }
  }

  // Forged-copper mortise base collar & corner nail studs at deck junction (y = 17..19)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      if (Math.abs(dx) < 2 && Math.abs(dz) < 2) continue;
      setV(g, px + dx, 17, pz + dz, PAL.copperDeep, MAT_FORGED);
      setV(g, px + dx, 18, pz + dz, PAL.copperMid, MAT_FORGED);
    }
  }
  if (!isLod1) {
    for (const [ox, oz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
      setV(g, px + ox, 18, pz + oz, PAL.copperStud, MAT_FORGED);
    }
  }

  // Stepped bronze neck collar (y = 36) & sculpted carved-birch lotus orb finial (y = 37..41)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      setV(g, px + dx, 36, pz + dz, PAL.copperBright, MAT_FORGED);
    }
  }
  stampSphere(
    g,
    px,
    38.8,
    pz,
    2.25,
    (x, y, z) => (y >= 40 ? PAL.carveBright : ((x + z) & 1) === 0 ? PAL.carveCream : PAL.plankLight),
    MAT_TIMBER
  );
  // Tiny copper finial tip stud atop the carved orb
  setV(g, px, 41, pz, PAL.copperStud, MAT_FORGED);
}

/**
 * Builds one zigzag bridge deck segment between waypoints A and B, including
 * planed birch deck planks, side fascia stringers, openwork geometric carved
 * birch railings, and copper corner reinforcement plates.
 */
function buildBridgeSegment(g, pA, pB, segIdx, timberPaint, stonePaint, isLod1) {
  const dx = pB[0] - pA[0];
  const dz = pB[1] - pA[1];
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len;
  const uz = dz / len;
  // Perpendicular unit vector across deck width
  const nx = -uz;
  const nz = ux;

  // 1. Mid-span stone pier & birch timber piles
  const midX = (pA[0] + pB[0]) * 0.5;
  const midZ = (pA[1] + pB[1]) * 0.5;
  buildStonePierAndBirchPiles(g, midX, midZ, nx, nz, stonePaint, isLod1);

  // 2. Planed birch plank deck & side stringer fascia beams (y = 15..17)
  const uSteps = Math.ceil(len * 1.45);
  const vSteps = Math.ceil(HALF_W * 2 * 1.35);

  for (let ui = -4; ui <= uSteps + 4; ui += 1) {
    const uDist = (ui / uSteps) * len;
    const isPlankSeam = Math.floor(uDist) % 3 === 0;
    for (let vi = 0; vi <= vSteps; vi += 1) {
      const vDist = -HALF_W + (vi / vSteps) * (HALF_W * 2);
      const px = Math.round(pA[0] + ux * uDist + nx * vDist);
      const pz = Math.round(pA[1] + uz * uDist + nz * vDist);
      const isSideFascia = Math.abs(vDist) >= HALF_W - 1.3;

      if (isSideFascia) {
        setV(g, px, DECK_Y - 1, pz, PAL.plankDeep, MAT_TIMBER);
        setV(g, px, DECK_Y, pz, PAL.barkPale, MAT_TIMBER);
        setV(g, px, DECK_Y + 1, pz, PAL.carveCream, MAT_TIMBER);
      } else {
        setV(g, px, DECK_Y - 1, pz, PAL.plankDeep, MAT_TIMBER);
        const pCol = isPlankSeam ? PAL.plankSeam : timberPaint(px, DECK_Y, pz);
        setV(g, px, DECK_Y, pz, pCol, MAT_TIMBER);
      }
    }
  }

  // 3. Openwork geometric carved-birch railings along both sides of the span (y = 17..33)
  for (const side of [-1, 1]) {
    const rOff = side * (HALF_W - 0.8);
    const railSteps = Math.ceil(len * 2.5);
    const panelLen = 10.5;

    for (let i = 0; i <= railSteps; i += 1) {
      const uDist = (i / railSteps) * len;
      const rx = Math.round(pA[0] + ux * uDist + nx * rOff);
      const rz = Math.round(pA[1] + uz * uDist + nz * rOff);

      // Grounded curb & lower sill rail (y = 17..20) + sculpted double-bevel top handrail (y = 32..33)
      // Connect y = 17..18 solidly down into the deck fascia so railings never float or prune away
      setV(g, rx, 17, rz, PAL.barkPale, MAT_TIMBER);
      setV(g, rx, 18, rz, PAL.plankDeep, MAT_TIMBER);
      setV(g, rx, 19, rz, PAL.plankMid, MAT_TIMBER);
      setV(g, rx, 20, rz, PAL.carveCream, MAT_TIMBER);
      setV(g, rx, 32, rz, PAL.carveCream, MAT_TIMBER);
      setV(g, rx, 33, rz, PAL.carveBright, MAT_TIMBER);

      // Openwork geometric diamond-fret carved lattice between y = 21..31
      const localU = (uDist % panelLen) / panelLen; // 0..1 within each bay panel
      const bayEdge = localU < 0.08 || localU > 0.92;

      if (bayEdge) {
        // Vertical carved birch mullion stiles dividing lattice bays
        for (let py = 21; py <= 31; py += 1) {
          setV(g, rx, py, rz, py === 26 ? PAL.carveBright : PAL.barkPale, MAT_TIMBER);
        }
      } else {
        // Geometric X-diagonal fretwork & central diamond ring (leaves real open air gaps!)
        const diagA = Math.round(21 + localU * 10);
        const diagB = Math.round(31 - localU * 10);
        setV(g, rx, diagA, rz, PAL.carveCream, MAT_TIMBER);
        setV(g, rx, diagB, rz, PAL.carveCream, MAT_TIMBER);

        if (!isLod1) {
          // Fine central geometric diamond fret medallion inside each bay (LOD0 only)
          const dCenter = Math.abs(localU - 0.5);
          if (dCenter <= 0.24) {
            const dyRing = Math.round((0.24 - dCenter) * 14);
            setV(g, rx, 26 + dyRing, rz, PAL.carveBright, MAT_TIMBER);
            setV(g, rx, 26 - dyRing, rz, PAL.carveBright, MAT_TIMBER);
          }
          // Copper nail studs fastening the lower curb rail every half panel
          if (Math.abs(localU - 0.5) < 0.04) {
            setV(g, rx, 17, rz, PAL.copperStud, MAT_FORGED);
          }
        }
      }
    }

    // Carved-orb newel posts at segment endpoints
    const ax = Math.round(pA[0] + nx * rOff);
    const az = Math.round(pA[1] + nz * rOff);
    const bx = Math.round(pB[0] + nx * rOff);
    const bz = Math.round(pB[1] + nz * rOff);
    buildCarvedOrbNewelPost(g, ax, az, isLod1);
    if (segIdx === WAYPOINTS.length - 2) {
      buildCarvedOrbNewelPost(g, bx, bz, isLod1);
    }
  }
}

/**
 * Builds the elbow corner stone piers, mitered deck landing platforms, and
 * copper-studded forged-bronze corner mortise-and-tenon reinforcement brackets.
 */
function buildElbowLandingsAndCopperJoints(g, timberPaint, stonePaint, isLod1) {
  for (let wIdx = 1; wIdx < WAYPOINTS.length - 1; wIdx += 1) {
    const [ex, ez] = WAYPOINTS[wIdx];
    // Heavy elbow corner ashlar stone pier & birch piles grounded flat at y = 0
    buildStonePierAndBirchPiles(g, ex, ez, 0, 1, stonePaint, isLod1);

    // Square-chamfered mitered birch landing platform filling the zigzag turn cleanly
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.hypot(dx, dz) > 10.8) continue;
        const px = ex + dx;
        const pz = ez + dz;
        const isEdge = Math.hypot(dx, dz) > 9.3;
        setV(g, px, DECK_Y - 1, pz, PAL.plankDeep, MAT_TIMBER);
        setV(g, px, DECK_Y, pz, isEdge ? PAL.carveCream : timberPaint(px, DECK_Y, pz), MAT_TIMBER);
        // Copper-studded mortise reinforcement straps at the outer elbow corner rim
        if (isEdge && ((dx + dz) & 3) === 0) {
          setV(g, px, DECK_Y + 1, pz, PAL.copperMid, MAT_FORGED);
          if (!isLod1 && ((dx * dz) & 1) === 0) {
            setV(g, px, DECK_Y + 2, pz, PAL.copperStud, MAT_FORGED);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const stonePaint = paint('ashlar', PAL.stoneMid);
  const timberPaint = paint('timber', PAL.plankMid);

  // Build both stone approach stairs grounded at y = 0
  const d0x = WAYPOINTS[1][0] - WAYPOINTS[0][0];
  const d0z = WAYPOINTS[1][1] - WAYPOINTS[0][1];
  const l0 = Math.hypot(d0x, d0z) || 1;
  buildApproachSteps(g, WAYPOINTS[0], d0x / l0, d0z / l0, -d0z / l0, d0x / l0, stonePaint);

  const d2x = WAYPOINTS[3][0] - WAYPOINTS[2][0];
  const d2z = WAYPOINTS[3][1] - WAYPOINTS[2][1];
  const l2 = Math.hypot(d2x, d2z) || 1;
  buildApproachSteps(g, WAYPOINTS[3], -d2x / l2, -d2z / l2, d2z / l2, -d2x / l2, stonePaint);

  // Build elbow corner piers, landings, and copper-studded mortise brackets
  buildElbowLandingsAndCopperJoints(g, timberPaint, stonePaint, isLod1);

  // Build all three zigzag spans with carved birch openwork railings & orb newels
  for (let i = 0; i < WAYPOINTS.length - 1; i += 1) {
    buildBridgeSegment(g, WAYPOINTS[i], WAYPOINTS[i + 1], i, timberPaint, stonePaint, isLod1);
  }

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
