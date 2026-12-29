/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_magstorm_ray_voltbone.js
 * Phase 5 Wave P5A24 - c9_dws_rel_magstorm_ray_voltbone (磁暴鳐雷电脊骨 / Magstorm Ray Voltbone).
 * Hard-surface micro-voxel Deepwell secret-floor boss relic sculpted at VS = 0.008m:
 * sweeping wing-like curved calcified magnetic ray bones radiating from a five-segment thorned
 * vertebral spine (hollowed spinal canal and obsidian cradle arch carved via g.clear()), cinched
 * with red-copper and forged-iron induction coil hoops (metallic_forged), mounted on a grounded
 * insulated obsidian pedestal at y = 0, and energized by a faceted blue-violet electric arc
 * crystal core (translucent_crystal + emissive_rune). Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_dws_rel_magstorm_ray_voltbone';
export const id = entryId;

const VS = 0.008;
const DIM_X = 76;
const DIM_Y = 52;
const DIM_Z = 56;

const CX = 38;
const CZ = 28;

const SIZE_M = Object.freeze([0.56, 0.38, 0.4]);

export const spec = Object.freeze({
  id: entryId,
  name: '磁暴鳐雷电脊骨',
  nameEn: 'Magstorm Ray Voltbone',
  category: 'small_prop',
  subCategory: 'deepwell_boss_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['boss_relic', 'deepwell_secret', 'magstorm_ray_voltbone', 'relic', 'small_prop']),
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
  category: 'deepwell_boss_relic',
  subcategory: 'magstorm_ray_voltbone',
  functionalSlotType: 'boss_relic_trophy',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_magstorm_voltbone_inspect',
      kind: 'inspect',
      role: 'inspect_boss_relic',
      actionId: 'collect_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.2, z: 0.22 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_COPPER = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Insulated obsidian pedestal & dark slate base
  obsidianDeep: 0x11131c,
  obsidianMid: 0x1d202e,
  obsidianSlate: 0x33384d,

  // Calcified magnetic bone (ivory-grey with magnetite crevices)
  boneCrevice: 0x5c5b63,
  boneWarm: 0xbab4a4,
  boneIvory: 0xd9d3c3,
  boneBright: 0xede8dc,

  // Red-copper induction coils & forged-iron cradle clamps (metallic_forged)
  ironDeep: 0x252a36,
  ironMid: 0x454d61,
  ironSpec: 0x808ca6,
  copperDark: 0x6e3116,
  copperMid: 0xb3552a,
  copperBright: 0xde7a45,
  copperSpec: 0xffb380,

  // Faceted blue-violet electric capacitor crystal (translucent_crystal)
  crystCobalt: 0x2563eb,
  crystIndigo: 0x4f46e5,
  crystViolet: 0x7c3aed,
  crystAzure: 0x38bdf8,

  // Electric blue-violet arc conduits & core glow (emissive_rune)
  arcViolet: 0x8b5cf6,
  arcCyan: 0x22d3ee,
  arcBright: 0x7dd3fc,
  arcWhite: 0xe0f7ff,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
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
 * 1. Grounded insulated obsidian pedestal cradle at y = 0..13 with hollowed relief arch (g.clear()).
 */
function buildObsidianPedestal(g, isLod1, obsidianPaint, ironPaint, copperPaint) {
  // Chamfered stepped obsidian plinth grounded solidly on y = 0
  for (let y = 0; y <= 7; y += 1) {
    const hwX = y <= 2 ? 20 : y <= 5 ? 18 : 15;
    const hwZ = y <= 2 ? 15 : y <= 5 ? 13 : 11;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hwX + hwZ - 5) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isEdge = Math.abs(dx) >= hwX - 1 || Math.abs(dz) >= hwZ - 1;
        if (y === 5 && isEdge) {
          setV(g, px, y, pz, copperPaint(px, y, pz), MAT_FORGED);
        } else if (y === 7 && Math.abs(dx) <= 12 && Math.abs(dz) <= 1) {
          setV(g, px, y, pz, (Math.abs(dx) % 3 === 0) ? PAL.arcCyan : PAL.arcViolet, MAT_EMISSIVE);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.obsidianDeep : obsidianPaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Hollow central underside archway along Z via g.clear() so the plinth rests on twin heavy obsidian feet
  for (let y = 0; y <= 3; y += 1) {
    const hw = 6 - y;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        clearV(g, CX + dx, y, CZ + dz);
      }
    }
  }

  // Twin forged-iron & copper insulating saddle struts rising from the obsidian base to cradle the spine
  for (const zPos of [CZ - 8, CZ + 8]) {
    for (let y = 7; y <= 14; y += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const isCradleNotch = y >= 12 && Math.abs(dx) <= 2;
        if (isCradleNotch) continue;
        const px = CX + dx;
        const isCopperCap = y === 10 || y === 11;
        setV(g, px, y, zPos, isCopperCap ? copperPaint(px, y, zPos) : ironPaint(px, y, zPos), MAT_FORGED);
        setV(g, px, y, zPos + (zPos < CZ ? 1 : -1), ironPaint(px, y, zPos), MAT_FORGED);
      }
    }
  }

  // Front & rear forged-iron grounding claws locking the pedestal corners to y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [CX + sx * 15, 6, CZ + sz * 11],
          [CX + sx * 19, 3, CZ + sz * 14],
          [CX + sx * 20, 0, CZ + sz * 15],
        ],
        ironPaint,
        1.2,
        MAT_FORGED,
      );
      if (!isLod1) {
        setV(g, CX + sx * 18, 4, CZ + sz * 13, PAL.copperBright, MAT_FORGED);
      }
    }
  }
}

/**
 * 2. Five-segment calcified magnetic vertebral spine along Z with hollowed spinal canal,
 * dorsal thorn crests, and red-copper induction coil rings.
 */
function buildMagneticSpine(g, isLod1, bonePaint, copperPaint, ironPaint) {
  const segs = [
    { z0: CZ - 20, z1: CZ - 13, yBase: 14.5, r: 3.6, thornH: 6 },
    { z0: CZ - 12, z1: CZ - 5, yBase: 16.0, r: 4.8, thornH: 8 },
    { z0: CZ - 4, z1: CZ + 5, yBase: 17.5, r: 5.8, thornH: 5 },
    { z0: CZ + 6, z1: CZ + 13, yBase: 16.5, r: 5.0, thornH: 9 },
    { z0: CZ + 14, z1: CZ + 20, yBase: 15.0, r: 3.8, thornH: 7 },
  ];

  for (let si = 0; si < segs.length; si += 1) {
    const s = segs[si];
    const zm = (s.z0 + s.z1) * 0.5;
    const len = Math.max(1, s.z1 - s.z0);

    for (let z = s.z0; z <= s.z1; z += 1) {
      const u = (z - s.z0) / len;
      const flare = 0.8 + 0.32 * Math.pow(Math.abs(u - 0.5) * 2, 1.5);
      const rLocal = s.r * flare;
      const span = Math.ceil(rLocal + 1);

      for (let dy = -span; dy <= span; dy += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d > rLocal) continue;
          const px = CX + dx;
          const py = s.yBase + dy;

          const isJointCoil = Math.abs(z - s.z0) <= 1 && si > 0 && d > rLocal - 1.35;
          const isArcGroove = dy > 0 && Math.abs(dx) <= 1 && d > rLocal - 1.0 && (z % 2 === 0);

          if (isJointCoil) {
            const isIronClamp = Math.abs(dx) <= 1;
            setV(g, px, py, z, isIronClamp ? ironPaint(px, py, z) : copperPaint(px, py, z), MAT_FORGED);
          } else if (isArcGroove) {
            setV(g, px, py, z, z % 4 === 0 ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
          } else {
            setV(g, px, py, z, bonePaint(px, py, z), MAT_SOLID);
          }
        }
      }

      // Hollow out the longitudinal spinal neural canal along Z via g.clear()
      if (s.r >= 4.0) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (Math.hypot(dx, dy) <= 1.35) {
              clearV(g, CX + dx, s.yBase + dy, z);
            }
          }
        }
      }
    }

    // Swept dorsal calcified spine thorn rising cleanly above each vertebral segment (except center core seat)
    if (si !== 2) {
      strand(
        g,
        [
          [CX, s.yBase + s.r - 0.5, zm],
          [CX, s.yBase + s.r + s.thornH * 0.55, zm - 1.5],
          [CX, s.yBase + s.r + s.thornH, zm - 3.5],
        ],
        PAL.boneBright,
        1.1,
        MAT_SOLID,
      );
      setV(g, CX, s.yBase + s.r + s.thornH + 1, zm - 4, PAL.arcBright, MAT_EMISSIVE);
    }
  }

  // Tapered conductive caudal tail spike protruding cleanly at the rear (-Z)
  strand(
    g,
    [
      [CX, 14.5, CZ - 20],
      [CX, 16.5, CZ - 25],
      [CX, 20.0, CZ - 27],
    ],
    PAL.copperBright,
    0.85,
    MAT_FORGED,
  );
  setV(g, CX, 21, CZ - 27, PAL.arcWhite, MAT_EMISSIVE);
}

/**
 * 3. Sweeping wing-like curved calcified magnetic ray fin-bones (+/-X) with red-copper induction
 * coil hoops and electric blue-violet arc conduits.
 */
function buildSweptMagneticWings(g, isLod1, bonePaint, copperPaint, ironPaint) {
  for (const side of [-1, 1]) {
    // Primary leading-edge swept curved wing-bone arch (x = CX + side*5..34, curving up to y=36 at wingtip)
    const leadSteps = 44;
    const leadTrack = [];
    for (let i = 0; i <= leadSteps; i += 1) {
      const u = i / leadSteps;
      const wx = CX + side * (5 + u * 29.5);
      const wy = 17.5 + Math.sin(u * Math.PI * 0.72) * 14.5 + u * u * 8.5;
      const wz = CZ + 7 - u * 13.5 + Math.sin(u * Math.PI) * 5.2;
      const r = Math.max(1.0, 3.1 * (1 - u * 0.68));
      leadTrack.push([wx, wy, wz, r, u]);

      const isCoilHoop = (i >= 10 && i <= 13) || (i >= 24 && i <= 27);
      const effR = isCoilHoop ? r + 0.85 : r;
      const span = Math.ceil(effR);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dy = -span; dy <= span; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const d = Math.hypot(dy, dz);
            if (d > effR) continue;
            const px = wx + dx;
            const py = wy + dy;
            const pz = wz + dz;

            if (isCoilHoop && d > r - 0.5) {
              const isBandLine = i === 11 || i === 12 || i === 25 || i === 26;
              setV(g, px, py, pz, isBandLine ? PAL.copperSpec : copperPaint(px, py, pz), MAT_FORGED);
            } else if (dy > 0 && d > r - 0.85 && Math.abs(dz) <= 1 && (i % (isLod1 ? 4 : 2) === 0)) {
              setV(g, px, py, pz, u > 0.6 ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
            } else {
              setV(g, px, py, pz, bonePaint(px, py, pz), MAT_SOLID);
            }
          }
        }
      }
    }

    // Glowing electric-violet arc spike blooming at the sweeping wingtip
    const tip = leadTrack[leadTrack.length - 1];
    strand(
      g,
      [
        [tip[0], tip[1], tip[2]],
        [tip[0] + side * 2.5, tip[1] + 4.5, tip[2] - 2.5],
      ],
      PAL.arcCyan,
      0.7,
      MAT_EMISSIVE,
    );
    setV(g, tip[0] + side * 3, tip[1] + 5, tip[2] - 3, PAL.arcWhite, MAT_EMISSIVE);

    // Secondary mid-radial curved wing-rib branching from the thoracic spine to the outer wing arch
    strand(
      g,
      [
        [CX + side * 5, 16.5, CZ - 1],
        [CX + side * 16, 22.0, CZ - 4],
        [CX + side * 26, 29.0, CZ - 6],
        [CX + side * 31, 34.0, CZ - 5],
      ],
      bonePaint,
      1.65,
      MAT_SOLID,
    );

    // Tertiary trailing wing-rib sweeping rearward with copper induction bridge
    strand(
      g,
      [
        [CX + side * 4, 15.5, CZ - 8],
        [CX + side * 13, 19.0, CZ - 11],
        [CX + side * 21, 24.5, CZ - 12],
      ],
      bonePaint,
      1.35,
      MAT_SOLID,
    );

    // Forged-iron & copper cross-rib induction tie-bar bridging the 3 wing-ribs (leaving open fenestrations between them!)
    strand(
      g,
      [
        [CX + side * 17, 25.0, CZ + 4],
        [CX + side * 17, 22.0, CZ - 4],
        [CX + side * 16, 20.5, CZ - 11],
      ],
      copperPaint,
      1.05,
      MAT_FORGED,
    );
    // Grounded forged-iron brace strut supporting the inner wing-coil down to the obsidian plinth
    strand(
      g,
      [
        [CX + side * 14, 24.0, CZ + 5],
        [CX + side * 15, 14.0, CZ + 5],
        [CX + side * 14, 7.0, CZ + 4],
      ],
      ironPaint,
      1.1,
      MAT_FORGED,
    );

    if (!isLod1) {
      // Micro electric-violet arc sparks jumping along the copper induction tie-bar
      setV(g, CX + side * 17, 24, CZ, PAL.arcViolet, MAT_EMISSIVE);
      setV(g, CX + side * 17, 23, CZ - 7, PAL.arcBright, MAT_EMISSIVE);
    }
  }
}

/**
 * 4. Central faceted blue-violet electric arc crystal core (translucent_crystal + emissive_rune)
 * mounted in a forged-copper & iron induction cage atop the central vertebra (y = 20..42).
 */
function buildArcCrystalCore(g, isLod1, copperPaint, ironPaint) {
  const coreY = 30;
  const halfH = 10;

  // Forged-copper induction collar pedestal anchoring the crystal core to the central spine
  for (let y = 19; y <= 23; y += 1) {
    const r = 5.2 - (y - 19) * 0.45;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, CX + dx, y, CZ + dz, y === 22 ? PAL.copperSpec : copperPaint(CX + dx, y, CZ + dz), MAT_FORGED);
        }
      }
    }
  }

  // Faceted octahedral blue-violet crystal core (y = 21..41)
  for (let y = coreY - halfH; y <= coreY + halfH; y += 1) {
    const dyNorm = Math.abs(y - coreY) / halfH;
    const r = Math.max(0.7, 6.8 * (1 - dyNorm));
    const span = Math.ceil(r + 1);

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (octD > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;

        const isCoreHeart = octD < r * 0.46 && dyNorm < 0.72;
        const isEquatorialArc = Math.abs(y - coreY) <= 1 && octD > r - 1.1;

        if (isCoreHeart) {
          setV(g, px, y, pz, dyNorm < 0.3 ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
        } else if (isEquatorialArc) {
          setV(g, px, y, pz, ((dx + dz) & 1) === 0 ? PAL.arcWhite : PAL.arcViolet, MAT_EMISSIVE);
        } else {
          const quadrant = (dx >= 0 ? 1 : 0) + (dz >= 0 ? 2 : 0);
          let cCol = PAL.crystIndigo;
          if (dyNorm > 0.7) cCol = PAL.crystAzure;
          else if (quadrant === 0 || quadrant === 3) cCol = PAL.crystViolet;
          else cCol = PAL.crystCobalt;
          setV(g, px, y, pz, cCol, MAT_CRYSTAL);
        }
      }
    }
  }

  // Four curved forged-iron & copper induction collector prongs embracing the crystal core
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    strand(
      g,
      [
        [CX + sx * 4.5, 22, CZ + sz * 4.5],
        [CX + sx * 6.5, 28, CZ + sz * 6.5],
        [CX + sx * 4.5, 35, CZ + sz * 4.5],
      ],
      ironPaint,
      0.85,
      MAT_FORGED,
    );
    if (!isLod1) {
      setV(g, CX + sx * 4.5, 36, CZ + sz * 4.5, PAL.arcCyan, MAT_EMISSIVE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const obsidianPaint = paint('ashlar', PAL.obsidianMid);
  const bonePaint = paint('plaster', PAL.boneIvory);
  const ironPaint = paint('metal', PAL.ironMid);
  const copperPaint = paint('metal', PAL.copperMid);

  buildObsidianPedestal(g, isLod1, obsidianPaint, ironPaint, copperPaint);
  buildMagneticSpine(g, isLod1, bonePaint, copperPaint, ironPaint);
  buildSweptMagneticWings(g, isLod1, bonePaint, copperPaint, ironPaint);
  buildArcCrystalCore(g, isLod1, copperPaint, ironPaint);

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
