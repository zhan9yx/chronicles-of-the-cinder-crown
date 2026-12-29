/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_stone_roller_thresh_yard.js
 * Phase 5 Wave P5A32 - c10_frm_stone_roller_thresh_yard (石磙打谷场 / Stone Roller Thresh Yard).
 * Hard-surface micro-voxel rural agricultural threshing yard sculpted at VS = 0.03m (1/33.3m):
 * circular compacted-earth threshing deck ringed by dressed fieldstone curbing grounded at y = 0,
 * sculpted hard-surface golden straw track and swept threshed-grain mounds, a central oak pivot
 * post with a forged-iron swivel collar, a hardwood draw-frame yoke pulling a heavy fluted
 * cylindrical bluestone roller with forged-iron axle pins and corner straps (metallic_forged),
 * and a wooden winnowing shovel leaning beside the grain pile. Zero fluid, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_frm_stone_roller_thresh_yard';
export const id = entryId;

const VS = 0.03; // 3cm per voxel
const DIM_X = 96;
const DIM_Y = 44;
const DIM_Z = 96;

const CX = 48;
const CZ = 48;

const SIZE_M = Object.freeze([2.76, 1.11, 2.76]);

export const spec = Object.freeze({
  id: entryId,
  name: '石磙打谷场',
  nameEn: 'Stone Roller Thresh Yard',
  category: 'furnishing',
  subCategory: 'rural_threshing_yard',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'rural_farm',
      'threshing_yard',
      'stone_roller',
      'farmland_prop',
      'workstation',
      'furnishing',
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
  category: 'rural_farm',
  subcategory: 'stone_roller_thresh_yard',
  functionalSlotType: 'farmland_threshing_station',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_thresh_yard_work',
      kind: 'work',
      role: 'thresh_and_winnow_grain',
      actionId: 'thresh_grain_at_yard',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.15, y: 0, z: 1.15 }),
        yawRad: -Math.PI * 0.25,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.68, y: 0.72, z: 0.68 }),
        yawRad: -Math.PI * 0.25,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.25, y: 0, z: 1.25 }),
        yawRad: -Math.PI * 0.25,
      }),
    }),
  ]),
});

const MAT_SOIL = 'soil';
const MAT_STONE = 'ashlar';
const MAT_THATCH = 'thatch';
const MAT_TIMBER = 'timber';
const MAT_FORGED = 'forged_metal';

const PAL = Object.freeze({
  // Compacted sun-baked earth threshing floor
  earthDark: 0x6e543b,
  earthMid: 0x8a6c4e,
  earthLight: 0xa38562,
  earthRut: 0x7a5e42,

  // Perimeter fieldstone curb blocks
  curbWarm: 0x948978,
  curbGrey: 0x737880,
  curbDark: 0x52555c,
  curbHighlight: 0xada495,

  // Fluted cylindrical bluestone roller
  blueStoneDark: 0x454f5c,
  blueStoneMid: 0x5e6b7a,
  blueStoneLight: 0x7c8a99,
  blueStoneGroove: 0x343c47,

  // Sculpted hard-surface golden wheat straw & threshed grain mounds
  strawDark: 0xb08435,
  strawMid: 0xd4a64a,
  strawBright: 0xebc365,
  grainGold: 0xe3b144,
  grainAmber: 0xc9932e,
  grainPale: 0xf5d682,

  // Hardwood pivot post, roller draw-frame & ash-wood winnowing shovel
  oakDark: 0x543a26,
  oakMid: 0x755236,
  oakLight: 0x946b47,
  ashPale: 0xc29e6d,
  ashCream: 0xd9ba89,

  // Forged-iron pivot collar, axle pins, corner straps & shovel ferrule (metallic_forged)
  ironDark: 0x262a30,
  ironMid: 0x474f5c,
  ironSpec: 0x7a8599,
});

function setV(g, x, y, z, colorHex, mat = MAT_STONE) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 1. Circular compacted-earth threshing deck (y = 0..2) ringed by dressed fieldstone curbing (y = 0..4).
 */
function buildThreshingFloorAndCurb(g, isLod1, earthPaint, curbWarmPaint, curbGreyPaint) {
  const rDeck = 39.5;
  const rCurbOut = 44.5;

  for (let z = 3; z <= 93; z += 1) {
    const dz = z - CZ;
    for (let x = 3; x <= 93; x += 1) {
      const dx = x - CX;
      const dist = Math.hypot(dx, dz);
      if (dist > rCurbOut) continue;

      if (dist <= rDeck) {
        const inTrack = dist >= 10 && dist <= 33;
        for (let y = 0; y <= 2; y += 1) {
          let col;
          if (y === 0) {
            col = PAL.earthDark;
          } else if (y === 2) {
            col = inTrack && ((Math.round(dist) & 1) === 0)
              ? PAL.earthRut
              : earthPaint(x, y, z);
          } else {
            col = earthPaint(x, y, z);
          }
          setV(g, x, y, z, col, MAT_SOIL);
        }
      } else {
        const ang = Math.atan2(dz, dx);
        const blockIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 36);
        const seamFrac = (((ang + Math.PI) / (Math.PI * 2)) * 36) % 1;
        const isSeam = !isLod1 && seamFrac < 0.08;
        const blockTop = isSeam ? 2 : (blockIdx % 3 === 0 ? 4 : 3);
        const cPaint = blockIdx % 2 === 0 ? curbWarmPaint : curbGreyPaint;

        for (let y = 0; y <= blockTop; y += 1) {
          const col = y === 0
            ? PAL.curbDark
            : y === blockTop && dist < rCurbOut - 1.2
              ? (blockIdx % 4 === 0 ? PAL.curbHighlight : cPaint(x, y, z))
              : cPaint(x, y, z);
          setV(g, x, y, z, col, MAT_STONE);
        }
      }
    }
  }
}

/**
 * 2. Pure hard-surface golden wheat straw ring & two swept conical mounds of threshed grain.
 */
function buildStrawAndGrainMounds(g, isLod1, strawPaint, grainPaint) {
  for (let z = 12; z <= 84; z += 1) {
    const dz = z - CZ;
    for (let x = 12; x <= 84; x += 1) {
      const dx = x - CX;
      const dist = Math.hypot(dx, dz);
      if (dist < 10.5 || dist > 33.5) continue;

      const ang = Math.atan2(dz, dx);
      const edgeJitter = Math.sin(ang * 7) * 1.4 + Math.cos(ang * 13) * 0.8;
      if (dist < 11.2 + edgeJitter * 0.5 || dist > 32.8 + edgeJitter) continue;

      const isUnderRoller = x >= 56 && x <= 82 && Math.abs(dz) <= 9;
      const isSheafRidge = !isUnderRoller && !isLod1 && (Math.sin(ang * 18 + dist * 0.65) > 0.35);
      const topY = isSheafRidge ? 4 : 3;

      for (let y = 3; y <= topY; y += 1) {
        const col = y === 4
          ? PAL.strawBright
          : ((x + z) % 5 === 0 ? PAL.strawDark : strawPaint(x, y, z));
        setV(g, x, y, z, col, MAT_THATCH);
      }
    }
  }

  const mounds = [
    { cx: 27, cz: 31, r: 10.5, h: 9.5 },
    { cx: 34, cz: 71, r: 9.0, h: 7.5 },
  ];

  for (const m of mounds) {
    const x0 = Math.floor(m.cx - m.r);
    const x1 = Math.ceil(m.cx + m.r);
    const z0 = Math.floor(m.cz - m.r);
    const z1 = Math.ceil(m.cz + m.r);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - m.cx, z - m.cz);
        if (d > m.r) continue;
        const frac = 1 - d / m.r;
        const ripple = Math.sin(x * 0.55 + z * 0.4) * 0.35;
        const peakY = Math.max(3, Math.round(3 + Math.pow(frac, 0.85) * m.h + ripple));

        for (let y = 3; y <= peakY; y += 1) {
          let col;
          if (y === peakY && frac > 0.65) {
            col = PAL.grainPale;
          } else if (y <= 4) {
            col = PAL.grainAmber;
          } else {
            col = grainPaint(x, y, z);
          }
          setV(g, x, y, z, col, MAT_THATCH);
        }
      }
    }
  }
}

/**
 * 3. Central octagonal oak pivot post (y = 0..29) with stone footing collar & forged-iron swivel band.
 */
function buildCentralPivotPost(g, oakPaint, curbGreyPaint, ironPaint) {
  for (let y = 2; y <= 6; y += 1) {
    const rStone = y <= 4 ? 6.4 : 5.4;
    const span = Math.ceil(rStone);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rStone) continue;
        setV(g, CX + dx, y, CZ + dz, y === 6 ? PAL.curbHighlight : curbGreyPaint(CX + dx, y, CZ + dz), MAT_STONE);
      }
    }
  }

  for (let y = 0; y <= 29; y += 1) {
    const rad = y >= 27 ? 3.2 - (y - 26) * 0.65 : 3.3;
    const span = Math.ceil(rad);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const col = y >= 27 ? PAL.oakLight : oakPaint(CX + dx, y, CZ + dz);
        setV(g, CX + dx, y, CZ + dz, col, MAT_TIMBER);
      }
    }
  }

  for (let y = 11; y <= 15; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 3.0 && d <= 4.15) {
          const isRim = y === 11 || y === 15;
          setV(g, CX + dx, y, CZ + dz, isRim ? PAL.ironSpec : ironPaint(CX + dx, y, CZ + dz), MAT_FORGED);
        }
      }
    }
  }

  for (let y = 24; y <= 25; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 2.9 && d <= 3.75) {
          setV(g, CX + dx, y, CZ + dz, PAL.ironDark, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 4. Heavy fluted cylindrical bluestone roller (x = 58..80, y = 3..17, z = CZ +/- 7)
 * pulled by a hardwood draw-frame yoke linked to the central pivot with forged-iron hardware.
 */
function buildStoneRollerAndYoke(g, isLod1, blueStonePaint, oakPaint, ironPaint) {
  const rolX0 = 58;
  const rolX1 = 80;
  const rolY = 10;
  const rolZ = CZ;
  const rolR = 7.0;

  for (let x = rolX0; x <= rolX1; x += 1) {
    const isEndFace = x === rolX0 || x === rolX1;
    const isChamfer = x === rolX0 + 1 || x === rolX1 - 1;

    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rolR + 0.2) continue;

        const ang = Math.atan2(dy, dz);
        const fluteWave = Math.cos(ang * 12);
        const effR = isEndFace ? rolR - 0.8 : isChamfer ? rolR - 0.35 : rolR - (fluteWave < -0.35 ? 0.85 : 0);
        if (d > effR) continue;

        let col;
        if (isEndFace) {
          col = d < 2.2 ? PAL.blueStoneGroove : PAL.blueStoneLight;
        } else if (!isLod1 && fluteWave < -0.2 && d > effR - 1.1) {
          col = PAL.blueStoneGroove;
        } else if (dy > 4) {
          col = PAL.blueStoneLight;
        } else {
          col = blueStonePaint(x, rolY + dy, rolZ + dz);
        }
        setV(g, x, rolY + dy, rolZ + dz, col, MAT_STONE);
      }
    }
  }

  // Hollow axle bearing recesses on both roller end-faces via g.clear() before inserting iron pins
  for (const ex of [rolX0, rolX1]) {
    clearV(g, ex, rolY, rolZ);
  }

  for (let x = 54; x <= 58; x += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(dy, dz) > 1.35) continue;
        setV(g, x, rolY + dy, rolZ + dz, dy === 1 ? PAL.ironSpec : ironPaint(x, rolY + dy, rolZ + dz), MAT_FORGED);
      }
    }
  }
  for (let x = 80; x <= 84; x += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(dy, dz) > 1.35) continue;
        setV(g, x, rolY + dy, rolZ + dz, dy === 1 ? PAL.ironSpec : ironPaint(x, rolY + dy, rolZ + dz), MAT_FORGED);
      }
    }
  }

  for (const fx of [55, 83]) {
    for (let z = CZ - 10; z <= CZ + 10; z += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          setV(g, fx + dx, rolY + dy, z, dy === 1 ? PAL.oakLight : oakPaint(fx + dx, rolY + dy, z), MAT_TIMBER);
        }
      }
    }
  }

  for (const fz of [CZ - 10, CZ + 10]) {
    for (let x = 54; x <= 84; x += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          setV(g, x, rolY + dy, fz + dz, dy === 1 ? PAL.oakLight : oakPaint(x, rolY + dy, fz + dz), MAT_TIMBER);
        }
      }
    }
  }

  for (const zSign of [-1, 1]) {
    strand(
      g,
      [
        [CX + 3, 13, CZ + zSign * 2],
        [52, 11.5, CZ + zSign * 4.5],
        [55, rolY, CZ + zSign * 6.5],
      ],
      oakPaint,
      1.35,
      MAT_TIMBER,
    );
  }

  strand(
    g,
    [
      [69, rolY, CZ + 10],
      [69, rolY + 2, CZ + 18],
    ],
    oakPaint,
    1.25,
    MAT_TIMBER,
  );
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 1.2 && d <= 2.2) {
        setV(g, 69 + dx, rolY + 2, CZ + 20 + dz, ironPaint(69 + dx, rolY + 2, CZ + 20 + dz), MAT_FORGED);
      }
    }
  }

  for (const fx of [55, 83]) {
    for (const fz of [CZ - 10, CZ + 10]) {
      for (let dy = -1; dy <= 2; dy += 1) {
        setV(g, fx, rolY + dy, fz, dy === 2 ? PAL.ironSpec : ironPaint(fx, rolY + dy, fz), MAT_FORGED);
      }
      setV(g, fx - 1, rolY + 1, fz, PAL.ironDark, MAT_FORGED);
      setV(g, fx + 1, rolY + 1, fz, PAL.ironDark, MAT_FORGED);
    }
  }
}

/**
 * 5. Wooden winnowing shovel (木质扬谷锹) anchored firmly into the rear-left grain mound & deck.
 */
function buildWinnowingShovel(g, ashPaint, oakPaint, ironPaint) {
  // Scooped ash-wood shovel blade firmly grounded at y = 2..12 against the rear-left grain mound
  for (let s = 0; s <= 10; s += 1) {
    const py = 2 + s;
    const pz = 22 + Math.round(s * 0.45);
    const halfW = s < 2 ? 2 : 3;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isCheek = Math.abs(dx) === halfW && s >= 1 && s <= 9;
      setV(g, 26 + dx, py, pz, ashPaint(26 + dx, py, pz), MAT_TIMBER);
      if (isCheek) {
        setV(g, 26 + dx, py, pz - 1, PAL.ashCream, MAT_TIMBER);
      }
    }
  }
  // Hollow out inner shovel face recess via g.clear() so the scoop rim reads sharply
  for (let s = 3; s <= 8; s += 1) {
    const py = 2 + s;
    const pz = 22 + Math.round(s * 0.45);
    clearV(g, 26, py, pz - 1);
  }

  // Forged-iron neck ferrule binding blade to handle
  for (let y = 12; y <= 14; y += 1) {
    setV(g, 26, y, 26, ironPaint(26, y, 26), MAT_FORGED);
    setV(g, 25, y, 26, PAL.ironDark, MAT_FORGED);
    setV(g, 27, y, 26, PAL.ironSpec, MAT_FORGED);
  }

  // Turned wooden handle rising diagonally to y = 36 with T-grip top
  strand(
    g,
    [
      [26, 14, 26],
      [26, 25, 30],
      [26, 36, 34],
    ],
    oakPaint,
    0.95,
    MAT_TIMBER,
  );
  for (let dx = -2; dx <= 2; dx += 1) {
    setV(g, 26 + dx, 36, 34, PAL.ashCream, MAT_TIMBER);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const earthPaint = paint('ashlar', PAL.earthMid);
  const curbWarmPaint = paint('ashlar', PAL.curbWarm);
  const curbGreyPaint = paint('ashlar', PAL.curbGrey);
  const blueStonePaint = paint('ashlar', PAL.blueStoneMid);
  const strawPaint = paint('thatch', PAL.strawMid);
  const grainPaint = paint('thatch', PAL.grainGold);
  const oakPaint = paint('timber', PAL.oakMid);
  const ashPaint = paint('timber', PAL.ashPale);
  const ironPaint = paint('metal', PAL.ironMid);

  buildThreshingFloorAndCurb(g, isLod1, earthPaint, curbWarmPaint, curbGreyPaint);
  buildStrawAndGrainMounds(g, isLod1, strawPaint, grainPaint);
  buildCentralPivotPost(g, oakPaint, curbGreyPaint, ironPaint);
  buildStoneRollerAndYoke(g, isLod1, blueStonePaint, oakPaint, ironPaint);
  buildWinnowingShovel(g, ashPaint, oakPaint, ironPaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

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
