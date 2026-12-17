/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_obsidian_blade_cluster.js
 * Phase 5 Wave P5A30 - c10_dsv_obsidian_blade_cluster (黑曜石刃簇 / Obsidian Blade Cluster).
 * Hard-surface micro-voxel volcanic landform prop sculpted at VS = 0.024m:
 * jagged charred volcanic basalt boulder mound and angular scoria scree grounded flat at
 * y = 0 with fractured deep rock fissures carved via g.clear() revealing faint dark-crimson
 * residual volcanic heat (emissive_glow), pierced by seven obliquely erupting hexagonal
 * obsidian glass blade spires (translucent_crystal + metallic_forged) featuring curved
 * conchoidal fracture facets and cold violet-cyan specular cutting edges.
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_dsv_obsidian_blade_cluster';
export const id = entryId;

const VS = 0.024;
const DIM_X = 64;
const DIM_Y = 68;
const DIM_Z = 64;

const CX = 32;
const CZ = 32;

const SIZE_M = Object.freeze([1.44, 1.56, 1.44]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑曜石刃簇',
  nameEn: 'Obsidian Blade Cluster',
  category: 'prop',
  subCategory: 'volcanic_landform_prop',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'volcanic_landform',
      'obsidian_blade_cluster',
      'mineral_node',
      'biome_prop',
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
  category: 'volcanic_landform_prop',
  subcategory: 'obsidian_blade_cluster',
  functionalSlotType: 'mineral_harvest_node',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_obsidian_cluster_harvest',
      kind: 'harvest',
      role: 'chisel_obsidian_blades',
      actionId: 'harvest_obsidian_shard',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.56, z: 0.42 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.04 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLOW = 'emissive_glow';

const PAL = Object.freeze({
  // Charred volcanic basalt & scoria rubble mound (matte solid)
  basaltAbyss: 0x151418,
  basaltDeep: 0x222026,
  basaltMid: 0x333038,
  basaltAsh: 0x48444f,
  basaltWarm: 0x3d2a29,

  // Deep volcanic rock fissure ember heat (emissive_glow)
  emberDim: 0x7f1d1d,
  emberCrimson: 0xb91c1c,
  emberRed: 0xdc2626,
  emberOrange: 0xea580c,

  // Jet-black obsidian volcanic glass core & mirror faces (metallic_forged + translucent_crystal)
  obsidianAbyss: 0x0e0f17,
  obsidianCore: 0x171926,
  obsidianMid: 0x24273b,
  obsidianSlate: 0x353a54,

  // Conchoidal fracture ripples & cold violet-cyan razor edge highlights
  edgeVioletDeep: 0x4c3d7a,
  edgeViolet: 0x7559b8,
  edgeLilac: 0xa78bfa,
  edgeCyanDeep: 0x356487,
  edgeCyan: 0x5ba3cf,
  edgeIce: 0xa5e3fc,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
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
 * Builds the jagged charred volcanic basalt boulder base and scattered angular
 * scoria rubble grounded flat at y = 0, then carves three deep fault fissures
 * via g.clear() lined with subtle dark-crimson residual volcanic heat.
 */
function buildVolcanicBasaltBaseAndFissures(g, basaltPaint, isLod1) {
  // 1. Primary fractured basalt mound grounded flat at y = 0..13
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Angular basaltic outcrop footprint with stepped polygonal shelves
      const edgeR = 23.5 + 3.2 * Math.cos(ang * 3 + 0.4) + 2.0 * Math.sin(ang * 5 - 0.8);
      if (r > edgeR) continue;

      const norm = r / edgeR;
      const crag = 1.6 * Math.sin(dx * 0.35 + dz * 0.25) + 1.1 * Math.cos(dx * 0.2 - dz * 0.4);
      const height = Math.max(
        1,
        Math.round((12.5 * Math.pow(Math.max(0, 1 - norm * norm), 0.72) + crag) * (norm > 0.86 ? 0.55 : 1))
      );
      const px = CX + dx;
      const pz = CZ + dz;
      for (let py = 0; py <= height; py += 1) {
        let col = basaltPaint(px, py, pz);
        if (py === 0) {
          col = PAL.basaltAbyss;
        } else if (py === height && norm < 0.75 && ((dx + dz) & 3) === 0) {
          col = PAL.basaltAsh;
        } else if (py <= 3 && norm < 0.55) {
          col = PAL.basaltWarm;
        }
        setV(g, px, py, pz, col, MAT_SOLID);
      }
    }
  }

  // 2. Fractured hexagonal basalt column stubs & angular scoria boulders around perimeter
  const boulders = [
    { x: CX - 18, z: CZ + 11, r: 5.5, h: 9 },
    { x: CX + 17, z: CZ + 13, r: 5.0, h: 8 },
    { x: CX - 16, z: CZ - 15, r: 5.8, h: 10 },
    { x: CX + 19, z: CZ - 10, r: 5.2, h: 8 },
    { x: CX + 3, z: CZ + 20, r: 4.4, h: 6 },
    { x: CX - 6, z: CZ - 20, r: 4.8, h: 7 },
  ];
  for (const b of boulders) {
    const span = Math.ceil(b.r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        // Hexagonal basalt column cross-section
        const hex = Math.max(
          Math.abs(dx) / b.r,
          (Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866) / b.r
        );
        if (hex > 1) continue;
        const topY = Math.max(2, Math.round(b.h - hex * 2.2 + (dx > 0 ? 1 : 0)));
        for (let py = 0; py <= topY; py += 1) {
          const col = py === topY ? PAL.basaltAsh : basaltPaint(b.x + dx, py, b.z + dz);
          setV(g, b.x + dx, py, b.z + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. Carve three jagged radial volcanic fault fissures via g.clear() and line deep roots with dim ember glow
  const fissurePaths = [
    { ang: 0.38, len: 21, width: 1.4 },
    { ang: 2.48, len: 20, width: 1.3 },
    { ang: 4.52, len: 19, width: 1.3 },
  ];
  for (let fIdx = 0; fIdx < fissurePaths.length; fIdx += 1) {
    const fp = fissurePaths[fIdx];
    const ca = Math.cos(fp.ang);
    const sa = Math.sin(fp.ang);
    const steps = 26;
    for (let s = 2; s <= steps; s += 1) {
      const dist = (s / steps) * fp.len;
      const zig = 1.8 * Math.sin(s * 0.72 + fIdx * 1.9);
      const fx = CX + ca * dist - sa * zig;
      const fz = CZ + sa * dist + ca * zig;
      const w = Math.max(0.8, fp.width * (1 - (s / steps) * 0.45));
      const span = Math.ceil(w);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (Math.hypot(dx, dz) > w) continue;
          // Carve open upper rock crack down to y = 2 so the glow sits genuinely recessed
          for (let py = 3; py <= 14; py += 1) {
            clearV(g, fx + dx, py, fz + dz);
          }
          // Recessed dark-crimson residual volcanic heat at the fissure floor (y = 1..2)
          const heatFade = 1 - s / steps;
          let eCol = PAL.emberDim;
          if (heatFade > 0.62 && ((s + dx) & 1) === 0) {
            eCol = PAL.emberOrange;
          } else if (heatFade > 0.35) {
            eCol = PAL.emberCrimson;
          } else if (heatFade > 0.18) {
            eCol = PAL.emberRed;
          }
          setV(g, fx + dx, 1, fz + dz, PAL.emberDim, MAT_GLOW);
          setV(g, fx + dx, 2, fz + dz, eCol, MAT_GLOW);
        }
      }
    }
  }

  // Fine scattered volcanic scree pebbles around the outer margin (LOD0 only)
  if (!isLod1) {
    const scree = [
      [CX - 25, CZ + 2], [CX + 26, CZ + 5], [CX - 23, CZ - 11],
      [CX + 23, CZ - 17], [CX - 9, CZ + 25], [CX + 12, CZ + 23],
      [CX + 8, CZ - 25], [CX - 14, CZ + 21],
    ];
    for (let i = 0; i < scree.length; i += 1) {
      const [sx, sz] = scree[i];
      setV(g, sx, 0, sz, PAL.basaltDeep, MAT_SOLID);
      setV(g, sx + 1, 0, sz, PAL.basaltAbyss, MAT_SOLID);
      setV(g, sx, 1, sz, PAL.basaltAsh, MAT_SOLID);
    }
  }
}

/**
 * Stamps a single obliquely erupting razor-sharp hexagonal obsidian volcanic-glass
 * blade spire with flattened knife cross-section, curved conchoidal fracture ripples,
 * and cold violet-cyan specular cutting edges.
 */
function buildObsidianBlade(g, cfg, isLod1) {
  const {
    bx,
    by,
    bz,
    leanX,
    leanZ,
    height,
    widthR,
    thickR,
    yaw,
    edgeTint,
  } = cfg;

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const steps = Math.ceil(height * (isLod1 ? 1.15 : 1.55));

  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    // Slight natural volcanic shear curve along the erupting blade spine
    const bend = Math.pow(u, 1.12);
    const sx = bx + leanX * bend;
    const sy = by + height * u;
    const sz = bz + leanZ * bend;

    // Blade profile: thick anchored root, broad flat cutting belly, razor chisel tip
    let taperW;
    if (u < 0.18) {
      taperW = 0.85 + (u / 0.18) * 0.20;
    } else if (u < 0.72) {
      taperW = 1.05 - ((u - 0.18) / 0.54) * 0.25;
    } else {
      taperW = Math.max(0.14, 0.80 * (1 - (u - 0.72) / 0.28));
    }
    const rw = Math.max(0.75, widthR * taperW);
    const rt = Math.max(0.65, thickR * (1 - u * 0.78));

    // Asymmetric diagonal razor-blade tip slant at the upper 22%
    const tipSlant = u > 0.74 ? (u - 0.74) * 2.4 : 0;

    const span = Math.ceil(Math.max(rw, rt)) + 1;
    for (let lv = -span; lv <= span; lv += 1) {
      for (let lu = -span; lu <= span; lu += 1) {
        // Sharp elongated hexagonal / double-bevel knife cross-section
        const nu = Math.abs(lu - tipSlant) / rw;
        const nv = Math.abs(lv) / rt;
        const hexKnife = Math.max(nv, nu * 0.85 + nv * 0.58);
        if (hexKnife > 1) continue;

        // Rotate local blade coordinates (lu, lv) by yaw into world XZ
        const wx = sx + lu * cosY - lv * sinY;
        const wz = sz + lu * sinY + lv * cosY;

        // Curved conchoidal fracture ripple-bands across the broad obsidian faces
        const conchoidal = Math.sin(u * Math.PI * 5.2 + Math.abs(lu) * 0.55);
        const isRazorEdge = hexKnife > 0.82 && nu > 0.65;
        const isSpineCrest = nv > 0.78 && nu < 0.28;
        const isConchoidalArc = !isLod1 && hexKnife > 0.76 && conchoidal > 0.86 && u > 0.18 && u < 0.86;

        let col = PAL.obsidianCore;
        let mat = MAT_FORGED;

        if (isRazorEdge) {
          if (u > 0.62) {
            col = edgeTint === 'cyan' ? PAL.edgeIce : PAL.edgeLilac;
          } else {
            col = edgeTint === 'cyan' ? PAL.edgeCyan : PAL.edgeViolet;
          }
          mat = MAT_CRYSTAL;
        } else if (isConchoidalArc) {
          col = edgeTint === 'cyan' ? PAL.edgeCyanDeep : PAL.edgeVioletDeep;
          mat = MAT_CRYSTAL;
        } else if (isSpineCrest) {
          col = PAL.obsidianSlate;
          mat = MAT_FORGED;
        } else if (conchoidal > 0.35) {
          col = PAL.obsidianMid;
          mat = MAT_FORGED;
        } else {
          col = PAL.obsidianAbyss;
          mat = MAT_FORGED;
        }

        setV(g, wx, sy, wz, col, mat);
      }
    }
  }
}

/**
 * Places seven asymmetrically splayed hexagonal obsidian blades and minor
 * splintered volcanic glass shards erupting from the fractured basalt base.
 */
function buildObsidianBladeArray(g, isLod1) {
  const blades = [
    // Primary towering obsidian main blade leaning dramatically toward +X/-Z
    {
      bx: CX - 2, by: 4, bz: CZ + 1,
      leanX: 11, leanZ: -7, height: 59,
      widthR: 7.4, thickR: 3.4, yaw: 0.42, edgeTint: 'violet',
    },
    // Tall counter-leaning blade sweeping toward -X/+Z
    {
      bx: CX + 3, by: 4, bz: CZ - 2,
      leanX: -14, leanZ: 9, height: 49,
      widthR: 6.2, thickR: 2.9, yaw: -0.78, edgeTint: 'cyan',
    },
    // Sweeping front-right blade leaning toward +X/+Z
    {
      bx: CX + 6, by: 3, bz: CZ + 5,
      leanX: 13, leanZ: 10, height: 42,
      widthR: 5.4, thickR: 2.6, yaw: 1.15, edgeTint: 'cyan',
    },
    // Rear-left blade leaning toward -X/-Z
    {
      bx: CX - 7, by: 3, bz: CZ - 6,
      leanX: -11, leanZ: -11, height: 39,
      widthR: 5.2, thickR: 2.5, yaw: 2.25, edgeTint: 'violet',
    },
    // Mid-height flanking blade jutting toward +Z
    {
      bx: CX - 1, by: 3, bz: CZ + 8,
      leanX: -4, leanZ: 12, height: 31,
      widthR: 4.4, thickR: 2.2, yaw: 0.15, edgeTint: 'violet',
    },
    // Low razor shard jutting toward +X
    {
      bx: CX + 11, by: 3, bz: CZ - 3,
      leanX: 11, leanZ: -5, height: 25,
      widthR: 3.8, thickR: 1.9, yaw: -0.35, edgeTint: 'cyan',
    },
    // Low razor shard jutting toward -X
    {
      bx: CX - 12, by: 3, bz: CZ + 4,
      leanX: -10, leanZ: 4, height: 23,
      widthR: 3.6, thickR: 1.8, yaw: 1.65, edgeTint: 'cyan',
    },
  ];

  for (const cfg of blades) {
    buildObsidianBlade(g, cfg, isLod1);
  }

  // Fine splintered obsidian micro-shards jutting from the outer scree (LOD0 only)
  if (!isLod1) {
    const microShards = [
      { bx: CX + 14, by: 2, bz: CZ + 10, leanX: 5, leanZ: 4, height: 12, widthR: 2.0, thickR: 1.1, yaw: 0.8, edgeTint: 'violet' },
      { bx: CX - 15, by: 2, bz: CZ - 9, leanX: -5, leanZ: -4, height: 13, widthR: 2.1, thickR: 1.1, yaw: 2.1, edgeTint: 'cyan' },
      { bx: CX + 4, by: 2, bz: CZ - 14, leanX: 2, leanZ: -6, height: 14, widthR: 2.2, thickR: 1.2, yaw: -1.1, edgeTint: 'violet' },
    ];
    for (const ms of microShards) {
      buildObsidianBlade(g, ms, false);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const basaltPaint = paint('ashlar', PAL.basaltMid);

  buildVolcanicBasaltBaseAndFissures(g, basaltPaint, isLod1);
  buildObsidianBladeArray(g, isLod1);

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
