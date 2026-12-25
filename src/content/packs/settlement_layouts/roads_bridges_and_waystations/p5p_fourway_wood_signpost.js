/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_fourway_wood_signpost.js
 * Phase 5 Wave P5A34 - c10_rdw_fourway_wood_signpost (四向木质指路牌 / Fourway Wood Signpost).
 * Hard-surface micro-voxel crossroads wayfinder sculpted at VS = 0.025m:
 * stepped octagonal dressed-stone plinth grounded flat at y = 0, stout weathered oak post
 * cinched with riveted forged-iron collars (metallic_forged), four staggered cardinal
 * pointed and swallowtail-notched wooden direction signboards carved via g.clear(),
 * twin-slope shingled rain-shield timber gable cap, and a cantilevered wrought-iron scroll
 * arm suspending a copper-framed lantern (translucent_crystal) with a warm glowing core
 * (emissive_glow).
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

export const entryId = 'c10_rdw_fourway_wood_signpost';
export const id = entryId;

const VS = 0.025;
const DIM_X = 64;
const DIM_Y = 104;
const DIM_Z = 64;

const CX = 32;
const CZ = 32;

const SIZE_M = Object.freeze([1.56, 2.56, 1.56]);

export const spec = Object.freeze({
  id: entryId,
  name: '四向木质指路牌',
  nameEn: 'Fourway Wood Signpost',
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
      'road_signpost',
      'fourway_signpost',
      'crossroads_lantern',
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
  subcategory: 'fourway_wood_signpost',
  functionalSlotType: 'crossroads_wayfinder',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_fourway_signpost_read',
      kind: 'inspect',
      role: 'read_crossroads_directions',
      actionId: 'read_fourway_signpost',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 1.45, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.00 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_GLOW = 'emissive_lamp';

const PAL = Object.freeze({
  // Octagonal dressed-stone plinth (matte solid)
  stoneMortar: 0x434852,
  stoneDeep: 0x5d6470,
  stoneMid: 0x7c8491,
  stonePale: 0xa2aab8,
  stoneWarm: 0x8f816d,

  // Weathered oak post, signboards & shingled roof cap (matte solid)
  oakAbyss: 0x3b2617,
  oakDeep: 0x573923,
  oakMid: 0x785032,
  oakWarm: 0x9c6b43,
  pineLight: 0xba8d5c,
  pinePale: 0xd4ad7d,
  shingleDark: 0x3d2a20,
  shingleMid: 0x593d2d,
  scriptInk: 0x261a12,
  scriptChalk: 0xeae0c8,

  // Forged-iron hoops, brackets & copper lantern frame (metallic_forged)
  ironAbyss: 0x1f232b,
  ironMid: 0x3c4352,
  ironBright: 0x677185,
  ironRust: 0x7d4624,
  copperDeep: 0x854e21,
  copperMid: 0xb87335,
  copperBright: 0xe3a356,

  // Lantern amber-tinted panes & warm glowing candle core
  paneGlass: 0xd9c291,
  glowAmber: 0xf59e0b,
  glowGold: 0xfbbf24,
  glowWarm: 0xfef08a,
  glowCore: 0xfffbeb,
});

function setV(g, x, y, z, colorHex, mat = MAT_TIMBER) {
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
 * Builds the stepped octagonal dressed-stone plinth grounded flat at y = 0..14
 * and four forged-iron stirrup straps anchoring the oak post heel.
 */
function buildOctagonalStonePlinth(g, stonePaint, isLod1) {
  const tiers = [
    { y0: 0, y1: 4, r: 14.5 },
    { y0: 5, y1: 10, r: 12.0 },
    { y0: 11, y1: 13, r: 9.8 },
    { y0: 14, y1: 14, r: 8.4 },
  ];

  for (const t of tiers) {
    const span = Math.ceil(t.r) + 1;
    for (let py = t.y0; py <= t.y1; py += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const oct = Math.max(ax, az, (ax + az) * 0.707);
          if (oct > t.r) continue;
          const px = CX + dx;
          const pz = CZ + dz;
          const isCap = py === t.y1 && oct > t.r - 1.6;
          let col = stonePaint(px, py, pz);
          if (isCap) {
            col = PAL.stonePale;
          } else if (py === 0) {
            col = PAL.stoneMortar;
          } else if (((px * 7 + py * 3 + pz * 11) & 15) === 0) {
            col = PAL.stoneWarm;
          }
          setV(g, px, py, pz, col, MAT_STONE);
        }
      }
    }
  }

  // Four forged-iron anchor stirrup straps bolting the post into the stone coping (y = 11..20)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let py = 11; py <= 20; py += 1) {
      const dist = py <= 14 ? 5.2 + (14 - py) * 0.65 : 4.2;
      const px = CX + dx * dist;
      const pz = CZ + dz * dist;
      setV(g, px, py, pz, py % 3 === 0 ? PAL.ironBright : PAL.ironMid, MAT_FORGED);
      if (!isLod1 && (py === 12 || py === 18)) {
        setV(g, px + dx, py, pz + dz, PAL.ironRust, MAT_FORGED);
      }
    }
  }
}

/**
 * Builds the stout chamfered weathered-oak center post (y = 12..91) and four
 * riveted forged-iron collar hoops.
 */
function buildOakPostAndHoops(g, oakPaint, isLod1) {
  for (let py = 12; py <= 91; py += 1) {
    const isHoop = py === 19 || py === 20 || py === 45 || py === 63 || py === 81 || py === 82;
    const rad = isHoop ? 4.3 : 3.8;
    const span = Math.ceil(rad);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (isHoop && oct > 3.2) {
          const isStud = !isLod1 && (Math.abs(dx) === 4 || Math.abs(dz) === 4) && (dx === 0 || dz === 0);
          const col = isStud ? PAL.ironBright : py % 2 === 0 ? PAL.ironMid : PAL.ironAbyss;
          setV(g, px, py, pz, col, MAT_FORGED);
        } else {
          setV(g, px, py, pz, oakPaint(px, py, pz), MAT_TIMBER);
        }
      }
    }
  }
}

/**
 * Stamps one pointed + swallowtail-notched wooden direction signboard projecting
 * along cardinal direction (dirX, dirZ) at height yBase, with forged-iron bracket
 * and carved direction script lines.
 */
function buildDirectionalSignboard(g, cfg, boardPaint, isLod1) {
  const { dirX, dirZ, yBase, length, tailLen, toneLight } = cfg;
  // Perpendicular horizontal axis across board thickness
  const perpX = -dirZ;
  const perpZ = dirX;
  const height = 7;

  // 1. Sculpt wooden signboard plank from -tailLen to +length
  for (let u = -tailLen; u <= length; u += 1) {
    // Taper to a crisp triangular arrow point on the last 6 voxels (+u)
    const tipStart = length - 6;
    const halfH = u <= tipStart
      ? 3.1
      : Math.max(0.5, 3.1 * (1 - (u - tipStart) / 6.4));

    for (let dy = -3; dy <= 3; dy += 1) {
      if (Math.abs(dy) > halfH) continue;
      const py = yBase + 3 + dy;
      const isEdge = Math.abs(dy) >= Math.floor(halfH) || u === -tailLen;

      for (let w = -1; w <= 1; w += 1) {
        const px = CX + dirX * u + perpX * w;
        const pz = CZ + dirZ * u + perpZ * w;
        let col = toneLight ? PAL.pineLight : boardPaint(px, py, pz);
        if (isEdge) {
          col = PAL.oakDeep;
        } else if (u > tipStart + 1 && Math.abs(w) === 1) {
          col = PAL.pinePale;
        }
        setV(g, px, py, pz, col, MAT_TIMBER);
      }
    }
  }

  // 2. Genuinely carve a crisp swallowtail V-notch at the rear tail end (-tailLen) via g.clear()
  for (let depth = 0; depth <= 3; depth += 1) {
    const u = -tailLen + depth;
    const notchHalf = 2 - depth;
    for (let dy = -notchHalf; dy <= notchHalf; dy += 1) {
      const py = yBase + 3 + dy;
      for (let w = -1; w <= 1; w += 1) {
        clearV(g, CX + dirX * u + perpX * w, py, CZ + dirZ * u + perpZ * w);
      }
    }
  }

  // 3. Carved/painted direction lettering bars & mini chevron on both broad faces
  for (const faceSide of [-1, 1]) {
    for (let u = 6; u <= length - 7; u += 1) {
      // Stylized two-line carved waypoint inscription
      if ((u % 4) !== 0) {
        setV(
          g,
          CX + dirX * u + perpX * faceSide,
          yBase + 4,
          CZ + dirZ * u + perpZ * faceSide,
          PAL.scriptInk,
          MAT_TIMBER
        );
      }
      if ((u % 3) !== 0 && u < length - 9) {
        setV(
          g,
          CX + dirX * u + perpX * faceSide,
          yBase + 2,
          CZ + dirZ * u + perpZ * faceSide,
          PAL.scriptInk,
          MAT_TIMBER
        );
      }
    }
    // Chalk-white directional chevron near the arrow point
    const chU = length - 5;
    setV(g, CX + dirX * chU + perpX * faceSide, yBase + 3, CZ + dirZ * chU + perpZ * faceSide, PAL.scriptChalk, MAT_TIMBER);
    setV(g, CX + dirX * (chU - 1) + perpX * faceSide, yBase + 4, CZ + dirZ * (chU - 1) + perpZ * faceSide, PAL.scriptChalk, MAT_TIMBER);
    setV(g, CX + dirX * (chU - 1) + perpX * faceSide, yBase + 2, CZ + dirZ * (chU - 1) + perpZ * faceSide, PAL.scriptChalk, MAT_TIMBER);
  }

  // 4. Forged-iron mounting strap collar & underside diagonal L-bracket
  for (let dy = 0; dy < height; dy += 1) {
    for (const faceSide of [-2, 2]) {
      setV(
        g,
        CX + dirX * 4 + perpX * faceSide,
        yBase + dy,
        CZ + dirZ * 4 + perpZ * faceSide,
        dy % 2 === 0 ? PAL.ironMid : PAL.ironAbyss,
        MAT_FORGED
      );
    }
  }
  strand(
    g,
    [
      [CX + dirX * 4, yBase - 4, CZ + dirZ * 4],
      [CX + dirX * 10, yBase - 1, CZ + dirZ * 10],
    ],
    PAL.ironMid,
    0.65,
    MAT_FORGED
  );
  if (!isLod1) {
    setV(g, CX + dirX * 4 + perpX * 2, yBase + 1, CZ + dirZ * 4 + perpZ * 2, PAL.ironBright, MAT_FORGED);
    setV(g, CX + dirX * 4 + perpX * 2, yBase + 5, CZ + dirZ * 4 + perpZ * 2, PAL.ironBright, MAT_FORGED);
  }
}

/**
 * Builds the pitched twin-slope shingled wooden rain-shield gable cap crowning
 * the post (y = 85..102) with knee braces and forged-iron ridge finial.
 */
function buildTwinSlopeRoofCap(g, shinglePaint, isLod1) {
  // Four angled wooden knee braces supporting the miniature roof eaves (y = 83..89)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(
      g,
      [
        [CX + dx * 3.5, 83, CZ + dz * 3.5],
        [CX + dx * 7.5, 88, CZ + dz * 7.5],
      ],
      PAL.oakDeep,
      0.85,
      MAT_TIMBER
    );
  }

  // Pitched twin-slope shingled roof along X (ridge running along Z, slopes falling along ±X)
  for (let dx = -12; dx <= 12; dx += 1) {
    const absX = Math.abs(dx);
    const roofY = Math.round(99 - absX * 0.92);
    for (let dz = -10; dz <= 10; dz += 1) {
      const isBarge = Math.abs(dz) === 10;
      const px = CX + dx;
      const pz = CZ + dz;
      const col = isBarge
        ? PAL.oakWarm
        : shinglePaint(px, roofY, pz);
      setV(g, px, roofY, pz, col, isBarge ? MAT_TIMBER : MAT_TILE);
      setV(g, px, roofY - 1, pz, PAL.oakAbyss, MAT_TIMBER);
      // Staggered shingle course lip detail (LOD0 only)
      if (!isLod1 && !isBarge && absX % 3 === 1 && ((dz + absX) & 1) === 0) {
        setV(g, px, roofY + 1, pz, PAL.shingleMid, MAT_TILE);
      }
    }
  }

  // Recessed triangular wooden gable infill panels at front/back (+Z/-Z)
  for (const zSide of [-1, 1]) {
    const gz = CZ + zSide * 8;
    for (let dx = -8; dx <= 8; dx += 1) {
      const maxY = Math.round(97 - Math.abs(dx) * 0.92);
      for (let py = 89; py <= maxY; py += 1) {
        setV(g, CX + dx, py, gz, PAL.oakMid, MAT_TIMBER);
      }
    }
  }

  // Forged-iron ridge cap & pointed crossroads finial spire (y = 99..103)
  for (let dz = -10; dz <= 10; dz += 1) {
    setV(g, CX, 100, CZ + dz, dz % 2 === 0 ? PAL.ironBright : PAL.ironMid, MAT_FORGED);
  }
  for (let py = 100; py <= 103; py += 1) {
    setV(g, CX, py, CZ, py === 103 ? PAL.copperBright : PAL.ironBright, py === 103 ? MAT_BRASS : MAT_FORGED);
  }
}

/**
 * Builds the cantilevered wrought-iron scroll bracket arm on the +X/+Z flank
 * suspending a hexagonal copper-framed road lantern with hollowed crystal panes
 * and a warm glowing candle core.
 */
function buildCantileveredCopperLantern(g, isLod1) {
  const lx = CX + 13;
  const lz = CZ + 9;

  // 1. Cantilevered wrought-iron scroll arm projecting from the upper oak post (y = 78..85)
  strand(
    g,
    [
      [CX + 3, 82, CZ + 2],
      [CX + 8, 84, CZ + 6],
      [lx, 84, lz],
      [lx, 81, lz],
    ],
    PAL.ironMid,
    0.75,
    MAT_FORGED
  );
  // Curved diagonal iron scroll brace beneath the arm
  strand(
    g,
    [
      [CX + 3, 76, CZ + 2],
      [CX + 7, 79, CZ + 5],
      [CX + 10, 83, CZ + 7],
    ],
    PAL.ironAbyss,
    0.55,
    MAT_FORGED
  );
  if (!isLod1) {
    // Decorative curled scroll tip past the lantern hook
    strand(
      g,
      [
        [lx, 84, lz],
        [lx + 2, 85, lz + 1],
        [lx + 2, 83, lz + 2],
      ],
      PAL.ironBright,
      0,
      MAT_FORGED
    );
  }

  // 2. Hanging copper lantern hood (y = 76..80), cage (y = 67..75), and base cup (y = 65..66)
  // Conical copper lantern hood & suspension ring
  for (let py = 76; py <= 80; py += 1) {
    const r = Math.max(1.0, 4.6 - (py - 76) * 0.9);
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        setV(g, lx + dx, py, lz + dz, py === 76 ? PAL.copperBright : PAL.copperMid, MAT_BRASS);
      }
    }
  }

  // Lantern glass chamber walls (translucent_crystal) & four vertical copper corner mullions
  for (let py = 67; py <= 75; py += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === 3 && az === 3) {
          // Four vertical forged-copper frame corner posts
          setV(g, lx + dx, py, lz + dz, py % 2 === 0 ? PAL.copperBright : PAL.copperDeep, MAT_BRASS);
        } else if (ax === 3 || az === 3) {
          setV(g, lx + dx, py, lz + dz, PAL.paneGlass, MAT_CRYSTAL);
        } else {
          // Genuinely hollow interior around the glowing candle core via g.clear()
          clearV(g, lx + dx, py, lz + dz);
        }
      }
    }
  }

  // Brass candle socket anchoring the glowing flame core solidly to the lantern base cup (y = 67)
  setV(g, lx, 67, lz, PAL.copperBright, MAT_BRASS);
  // Warm glowing oil-candle flame core seated inside the hollowed copper lantern (y = 68..73)
  for (let py = 68; py <= 73; py += 1) {
    const rGlow = py <= 71 ? 1.5 : 1.0;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) > rGlow) continue;
        let gCol = PAL.glowAmber;
        if (dx === 0 && dz === 0 && py >= 69 && py <= 72) {
          gCol = PAL.glowCore;
        } else if (py === 70 || py === 71) {
          gCol = PAL.glowWarm;
        } else if (py === 72) {
          gCol = PAL.glowGold;
        }
        setV(g, lx + dx, py, lz + dz, gCol, MAT_GLOW);
      }
    }
  }

  // Copper lantern base cup & drop finial (y = 64..66)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dz) <= 3.6) {
        setV(g, lx + dx, 66, lz + dz, PAL.copperMid, MAT_BRASS);
      }
      if (Math.hypot(dx, dz) <= 2.2) {
        setV(g, lx + dx, 65, lz + dz, PAL.copperDeep, MAT_BRASS);
      }
    }
  }
  setV(g, lx, 64, lz, PAL.copperBright, MAT_BRASS);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const stonePaint = paint('ashlar', PAL.stoneMid);
  const oakPaint = paint('timber', PAL.oakMid);
  const boardPaint = paint('timber', PAL.oakWarm);
  const shinglePaint = paint('tile', PAL.shingleMid);

  buildOctagonalStonePlinth(g, stonePaint, isLod1);
  buildOakPostAndHoops(g, oakPaint, isLod1);

  // Four staggered cardinal pointed + swallowtail wooden signboards
  const signs = [
    { dirX: 1, dirZ: 0, yBase: 69, length: 24, tailLen: 8, toneLight: false },
    { dirX: -1, dirZ: 0, yBase: 61, length: 23, tailLen: 8, toneLight: true },
    { dirX: 0, dirZ: 1, yBase: 53, length: 24, tailLen: 8, toneLight: false },
    { dirX: 0, dirZ: -1, yBase: 45, length: 22, tailLen: 8, toneLight: true },
  ];
  for (const sCfg of signs) {
    buildDirectionalSignboard(g, sCfg, boardPaint, isLod1);
  }

  buildTwinSlopeRoofCap(g, shinglePaint, isLod1);
  buildCantileveredCopperLantern(g, isLod1);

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
