/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_starfall_prismdrake.js
 * Phase 5 Wave P5A21 - c8_end_part_starfall_prismdrake (星陨棱镜龙星晶冠鳞素材 / Starfall Prismdrake Part).
 * Hard-surface micro-voxel endgame monster material trophy sculpted at VS = 0.008m:
 * curved night-sky deep-indigo dragon-scale crown base grounded firmly at y = 0 with a hollowed
 * occipital underside arch (carved via g.clear()), star-silver forged specimen clasp bands
 * (metallic_forged), a clustered fan of five multi-faceted prismatic starlight crystal dragon horns
 * (translucent_crystal), and shimmering violet-gold starburst veins tracing the horn ridges and
 * scale margins (emissive_rune). Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_end_part_starfall_prismdrake';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 60;
const DIM_Z = 62;

const CX = 34;
const CZ = 31;

const SIZE_M = Object.freeze([0.5, 0.45, 0.44]);

export const spec = Object.freeze({
  id: entryId,
  name: '星陨棱镜龙星晶冠鳞素材',
  nameEn: 'Starfall Prismdrake Part',
  category: 'small_prop',
  subCategory: 'endgame_monster_part',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_material', 'trophy', 'starfall_prismdrake', 'small_prop']),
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
  category: 'endgame_monster_part',
  subcategory: 'starfall_prismdrake_part',
  functionalSlotType: 'trophy_material',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_prismdrake_part_inspect',
      kind: 'inspect',
      role: 'inspect_monster_material',
      actionId: 'collect_or_inspect_part',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.22, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.68 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Night-sky deep-indigo dragon scales
  indigoAbyss: 0x0d1229,
  indigoDeep: 0x161f42,
  indigoMid: 0x243366,
  indigoBright: 0x384d8f,
  indigoSlate: 0x4c609e,

  // Star-silver forged clasp bands & horn root collars (metallic_forged)
  silverDark: 0x475569,
  silverMid: 0x94a3b8,
  silverBright: 0xcbd5e1,
  silverSpec: 0xf1f5f9,

  // Prismatic multi-faceted starlight crystal horns (translucent_crystal)
  prismSapphire: 0x3b82f6,
  prismIndigo: 0x6366f1,
  prismViolet: 0x8b5cf6,
  prismCyan: 0x38bdf8,
  prismLavender: 0xc084fc,
  prismIce: 0xe0e7ff,

  // Violet-gold starburst veins (emissive_rune)
  starViolet: 0x7c3aed,
  starLilac: 0xd8b4fe,
  starGold: 0xf59e0b,
  starAmber: 0xfde047,
  starWhite: 0xfefce8,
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
 * Grounded curved night-sky indigo dragon-scale crown plinth (y = 0..19)
 * with overlapping swept scales, hollowed rear occipital arch (g.clear()), and star-silver clasps.
 */
function buildIndigoCrownBaseAndClasps(g, isLod1, indigoPaint, silverPaint) {
  // 1. Curved diadem-shaped drake crown base resting solidly at y = 0
  for (let y = 0; y <= 17; y += 1) {
    const yNorm = y / 17;
    const rx = 24.0 - yNorm * 4.2;
    const rz = 19.5 - yNorm * 3.8;
    const zShift = -yNorm * 2.5;

    const x0 = Math.floor(CX - rx);
    const x1 = Math.ceil(CX + rx);
    const z0 = Math.floor(CZ + zShift - rz);
    const z1 = Math.ceil(CZ + zShift + rz);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - CX) / Math.max(1, rx);
        const dz = (z - (CZ + zShift)) / Math.max(1, rz);
        // Sculpted chevron brow silhouette tapering gracefully toward +Z front apex
        const chevron = dz > 0 ? Math.abs(dx) * 0.22 : 0;
        const d2 = dx * dx + dz * dz + chevron;
        if (d2 > 1.0) continue;

        const isOuterSurf = d2 > 0.78 || y >= 16;
        const scaleSeam = (Math.floor(x * 0.45 + y * 0.35) + Math.floor(z * 0.45)) % 6;
        const isStarVein = isOuterSurf && y >= 5 && scaleSeam === 0 && ((x + z) % 3 === 0);

        if (y === 0) {
          setV(g, x, y, z, d2 > 0.8 ? PAL.silverDark : PAL.indigoAbyss, d2 > 0.8 ? MAT_FORGED : MAT_SOLID);
        } else if (isStarVein) {
          const vCol = (x + y) % 4 === 0 ? PAL.starGold : PAL.starLilac;
          setV(g, x, y, z, vCol, MAT_EMISSIVE);
        } else if (y === 17 && d2 > 0.55) {
          setV(g, x, y, z, PAL.indigoBright, MAT_SOLID);
        } else {
          setV(g, x, y, z, indigoPaint(x, y, z), MAT_SOLID);
        }
      }
    }
  }

  // Hollow out the recessed rear underside occipital arch using g.clear() (y = 0..9)
  for (let y = 0; y <= 9; y += 1) {
    const hrX = 11.0 - y * 0.75;
    const hrZ = 8.5 - y * 0.55;
    if (hrX <= 1.5 || hrZ <= 1.5) continue;
    for (let dz = -Math.ceil(hrZ); dz <= Math.ceil(hrZ); dz += 1) {
      for (let dx = -Math.ceil(hrX); dx <= Math.ceil(hrX); dx += 1) {
        if ((dx / hrX) ** 2 + (dz / hrZ) ** 2 <= 1.0) {
          clearV(g, CX + dx, y, CZ - 10 + dz);
        }
      }
    }
  }

  // 2. Overlapping sculpted night-sky dragon crown scales fanning around the front & flanks
  const scaleAngles = [-1.15, -0.78, -0.40, 0, 0.40, 0.78, 1.15];
  for (let i = 0; i < scaleAngles.length; i += 1) {
    const a = scaleAngles[i];
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const len = i === 3 ? 11 : 9;
    for (let s = 0; s <= len; s += 1) {
      const u = s / len;
      const sx = CX + sinA * (15 + s * 0.85);
      const sz = CZ + cosA * (13 + s * 0.85);
      const sy = 4 + (1 - u) * 7.5;
      const hw = Math.max(0.9, 3.6 * (1 - u * 0.78));
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w += 1) {
        const px = sx + cosA * w;
        const pz = sz - sinA * w;
        const isEdge = Math.abs(w) >= hw - 0.8 || u > 0.82;
        if (isEdge) {
          setV(g, px, sy, pz, u > 0.82 ? PAL.starAmber : PAL.starViolet, MAT_EMISSIVE);
        } else {
          setV(g, px, sy, pz, indigoPaint(px, sy, pz), MAT_SOLID);
        }
      }
    }
  }

  // 3. Forged star-silver specimen clasp bands & grounded claw feet flanking the crown base
  for (const side of [-1, 1]) {
    // Sweeping star-silver clasp strap from grounded foot at y=0 over the flank up to y=17
    strand(
      g,
      [
        [CX + side * 24, 0, CZ + 2],
        [CX + side * 23, 6, CZ + 2],
        [CX + side * 20, 13, CZ + 1],
        [CX + side * 14, 18, CZ],
      ],
      silverPaint,
      1.75,
      MAT_FORGED,
    );
    // Grounded star-silver foot pad at y = 0..2
    for (let y = 0; y <= 2; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          setV(g, CX + side * 24 + dx, y, CZ + 2 + dz, y === 0 ? PAL.silverDark : silverPaint(CX + dx, y, CZ + dz), MAT_FORGED);
        }
      }
    }
    if (!isLod1) {
      setV(g, CX + side * 23, 9, CZ + 4, PAL.starGold, MAT_EMISSIVE);
      setV(g, CX + side * 21, 14, CZ + 3, PAL.silverSpec, MAT_FORGED);
    }
  }

  // Central front star-silver diadem clasp frame with a hollowed diamond window (g.clear) & starlight core
  const fx = CX;
  const fy = 11;
  const fz = CZ + 19;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m > 5) continue;
      if (m >= 3) {
        setV(g, fx + dx, fy + dy, fz, m === 5 ? PAL.silverSpec : silverPaint(fx + dx, fy + dy, fz), MAT_FORGED);
      } else if (m === 2) {
        clearV(g, fx + dx, fy + dy, fz);
      } else {
        setV(g, fx + dx, fy + dy, fz, m === 0 ? PAL.starWhite : PAL.starGold, MAT_EMISSIVE);
      }
    }
  }
}

/**
 * Sculpt a curved, multi-faceted prismatic starlight crystal dragon horn (translucent_crystal)
 * with a forged star-silver root collar and spiraling violet-gold starburst ridges (emissive_rune).
 */
function buildPrismaticHorn(g, cfg, isLod1, silverPaint) {
  const {
    baseX,
    baseY,
    baseZ,
    flareX,
    riseY,
    sweepZ,
    baseR,
    steps,
    twistDir,
  } = cfg;

  // Forged star-silver collar socket gripping the horn root
  for (let dy = -1; dy <= 2; dy += 1) {
    const rCol = baseR + 1.2 - Math.abs(dy) * 0.25;
    for (let dz = -Math.ceil(rCol); dz <= Math.ceil(rCol); dz += 1) {
      for (let dx = -Math.ceil(rCol); dx <= Math.ceil(rCol); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rCol && d >= baseR - 0.8) {
          setV(g, baseX + dx, baseY + dy, baseZ + dz, dy === 2 ? PAL.silverSpec : silverPaint(baseX + dx, baseY + dy, baseZ + dz), MAT_FORGED);
        }
      }
    }
  }

  // Swept hexagonal-faceted crystal horn body
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const hx = baseX + flareX * Math.pow(u, 0.92) + Math.sin(u * Math.PI) * (flareX * 0.16);
    const hy = baseY + riseY * Math.pow(u, 0.85);
    const hz = baseZ + sweepZ * Math.pow(u, 1.15);
    const r = Math.max(0.75, baseR * (1 - u * 0.82));
    const twist = u * Math.PI * 1.4 * twistDir;

    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const ang = Math.atan2(dz, dx) + twist;
          // Hexagonal prism facet distance (sharp 6-sided crystal cut)
          const sector = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
          const hexDist = Math.hypot(dx, dz) * Math.cos(sector) / 0.866;
          if (hexDist > r) continue;

          const px = hx + dx;
          const py = hy + dy;
          const pz = hz + dz;

          const isEdgeRidge = hexDist > r - 0.85 && Math.abs(sector) > 0.34;
          const isCoreAxis = hexDist < r * 0.34 && u < 0.85;
          const facetIdx = Math.floor(((ang + Math.PI * 4) / (Math.PI / 3))) % 6;

          if (isCoreAxis) {
            setV(g, px, py, pz, u > 0.55 ? PAL.starAmber : PAL.starViolet, MAT_EMISSIVE);
          } else if (isEdgeRidge && (i % (isLod1 ? 4 : 2) === 0)) {
            const ridgeCol = (facetIdx % 2 === 0) ? PAL.starGold : PAL.starLilac;
            setV(g, px, py, pz, ridgeCol, MAT_EMISSIVE);
          } else {
            // Iridescent prismatic facet color gradient along height and facet angle
            let cCol;
            if (u > 0.82) cCol = PAL.prismIce;
            else if (facetIdx === 0 || facetIdx === 3) cCol = u > 0.45 ? PAL.prismCyan : PAL.prismSapphire;
            else if (facetIdx === 1 || facetIdx === 4) cCol = u > 0.45 ? PAL.prismLavender : PAL.prismViolet;
            else cCol = PAL.prismIndigo;
            setV(g, px, py, pz, cCol, MAT_CRYSTAL);
          }
        }
      }
    }

    // Crisp faceted crystal side-spurs jutting from the main horns (LOD0 micro-detail)
    if (!isLod1 && i === Math.floor(steps * 0.42) && baseR >= 3.2) {
      const spurDir = flareX >= 0 ? 1 : -1;
      strand(
        g,
        [
          [hx, hy, hz],
          [hx + spurDir * 4.5, hy + 4.5, hz - 2],
        ],
        PAL.prismCyan,
        1.0,
        MAT_CRYSTAL,
      );
      setV(g, hx + spurDir * 5, hy + 5, hz - 2, PAL.starWhite, MAT_EMISSIVE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  const indigoPaint = paint('scale', PAL.indigoMid);
  const silverPaint = paint('metal', PAL.silverMid);

  buildIndigoCrownBaseAndClasps(g, isLod1, indigoPaint, silverPaint);

  // Cluster of 5 multi-faceted prismatic starlight crystal dragon horns
  const hornConfigs = [
    // Monumental outer swept prism horns (left & right)
    { baseX: CX - 10, baseY: 16, baseZ: CZ - 1, flareX: -16, riseY: 36, sweepZ: -11, baseR: 4.1, steps: 42, twistDir: -1 },
    { baseX: CX + 10, baseY: 16, baseZ: CZ - 1, flareX: 16, riseY: 36, sweepZ: -11, baseR: 4.1, steps: 42, twistDir: 1 },
    // Regal central crown spire prism horn
    { baseX: CX, baseY: 17, baseZ: CZ - 4, flareX: 0, riseY: 31, sweepZ: -8, baseR: 3.6, steps: 36, twistDir: 1 },
    // Forward-angled secondary brow crystal spikes (left & right)
    { baseX: CX - 14, baseY: 14, baseZ: CZ + 7, flareX: -9, riseY: 19, sweepZ: 8, baseR: 2.8, steps: 26, twistDir: 1 },
    { baseX: CX + 14, baseY: 14, baseZ: CZ + 7, flareX: 9, riseY: 19, sweepZ: 8, baseR: 2.8, steps: 26, twistDir: -1 },
  ];

  for (const hc of hornConfigs) {
    buildPrismaticHorn(g, hc, isLod1, silverPaint);
  }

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
