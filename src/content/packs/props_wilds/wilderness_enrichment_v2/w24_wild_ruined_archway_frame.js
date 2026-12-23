/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_wild_ruined_archway_frame.js
 * Wave-25C2 rebuild of mc_wild_ruined_archway_frame at VS = 0.03125 m.
 * Authentic ruined stone archway with curved/broken voussoir blocks, jagged fractured
 * ashlar courses, scattered fallen stone rubble around the base, mossy crevices & climbing
 * ivy foliage, and clean non-overlapping base geometry (ZERO z-fighting).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_ruined_archway_frame';
const VS = 0.03125;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'foliage',
  'soil',
  'timber',
  'iron',
]);

function hash3(x, y, z, seed = 47) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildGrid() {
  const dimX = 160;
  const dimY = 140;
  const dimZ = 92;
  const cx = 80;
  const cz = 46;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const warmAshlar = paint('ashlar', 0x9f9583, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.034 });
  const sideAshlar = paint('ashlar', 0x938978, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.034 });
  const flagstone = paint('ashlar', 0x8a8274, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.028 });
  const mossPaint = paint('tile', 0x4b7034, { plane: 'xz', courseH: 3, blockW: 3, mortar: false });

  // 1. Clean non-overlapping irregular mossy turf/soil base pad (y = 0)
  // Connects both piers & all fallen rubble seamlessly with zero z-fighting!
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 8; x < dimX - 8; x += 1) {
      const nx = (x - cx) / 68;
      const nz = (z - cz) / 36;
      const ang = Math.atan2(nz, nx);
      const edgeNoise = 0.08 * Math.sin(ang * 5 + 0.6) + 0.05 * Math.cos(ang * 8 - 0.3);
      if (nx * nx + nz * nz > 1.0 + edgeNoise) continue;

      const isThreshold = Math.abs(x - cx) <= 44 && Math.abs(z - cz) <= 10;
      if (isThreshold) {
        g.set(x, 0, z, flagstone(x, 0, z), 'stone');
      } else {
        const waveMoss = Math.sin(x * 0.11 + 0.5) * Math.cos(z * 0.12 - 0.3) + 0.4 * Math.sin((x + z) * 0.08);
        if (waveMoss > 0.25) {
          g.set(x, 0, z, waveMoss > 0.68 ? 0x486e33 : 0x3b5c2b, 'foliage');
        } else {
          g.set(x, 0, z, waveMoss < -0.3 ? 0x554535 : 0x62503e, 'soil');
        }
      }
    }
  }

  // Single non-overlapping threshold curb stones at y = 1 between inner pier faces
  for (let x = cx - 32; x <= cx + 32; x += 1) {
    // Deliberate broken gap near right center for authentic ruin
    if (x >= cx + 8 && x <= cx + 17) continue;
    const isMortar = (x % 11 === 0);
    for (let z = cz - 7; z <= cz + 7; z += 1) {
      g.set(x, 1, z, isMortar ? 0x4a453d : 0x948c7d, 'stone');
    }
  }

  // 2. Asymmetric Ruined Ashlar Piers (Left taller, Right more eroded)
  const pierDefs = [
    { side: -1, xInner: cx - 34, xOuter: cx - 60, topHeight: 112, seed: 101 },
    { side: 1, xInner: cx + 34, xOuter: cx + 58, topHeight: 90, seed: 207 },
  ];

  for (const pd of pierDefs) {
    const x0 = Math.min(pd.xInner, pd.xOuter);
    const x1 = Math.max(pd.xInner, pd.xOuter);
    const z0 = cz - 12;
    const z1 = cz + 12;

    // Stepped moulded plinth base (y = 1..14)
    for (let y = 1; y <= 14; y += 1) {
      const pad = y <= 5 ? 4 : y <= 10 ? 2 : 0;
      for (let z = z0 - pad; z <= z1 + pad; z += 1) {
        for (let x = x0 - pad; x <= x1 + pad; x += 1) {
          const isCap = y === 5 || y === 10;
          const col = isCap ? 0xb0a695 : warmAshlar(x, y, z);
          g.set(x, y, z, col, 'ashlar');
        }
      }
      // Moss tucked on plinth step ledges
      if (y === 5 || y === 10) {
        for (let x = x0 - pad; x <= x1 + pad; x += 1) {
          if (hash3(x >> 1, y, z1 + pad, pd.seed) > 0.45) {
            g.set(x, y + 1, z1 + pad, mossPaint(x, y + 1, z1 + pad), 'foliage');
          }
          if (hash3(x >> 1, y, z0 - pad, pd.seed + 3) > 0.55) {
            g.set(x, y + 1, z0 - pad, mossPaint(x, y + 1, z0 - pad), 'foliage');
          }
        }
      }
    }

    // Pier shaft with jagged fractured ashlar courses rising asymmetrically
    for (let y = 15; y <= pd.topHeight; y += 1) {
      const course = Math.floor(y / 6);
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          // Carve jagged stepped ruin profile near top of each pier
          if (y > 68) {
            const relH = y - 68;
            const distFromInner = Math.abs(x - pd.xInner);
            const blockX = Math.floor(x / 7);
            const blockZ = Math.floor(z / 8);
            const maxAllowed = pd.side < 0
              ? 44 - Math.max(0, distFromInner - 10) * 1.15 - (hash3(blockX, 0, blockZ, pd.seed) * 18)
              : 20 - Math.max(0, distFromInner - 6) * 0.9 - (hash3(blockX, 0, blockZ, pd.seed) * 14);
            if (relH > maxAllowed) continue;
          }
          // Subtle missing corner chip erosion
          const isOuterCorner = (x === x0 || x === x1) && (z === z0 || z === z1);
          if (isOuterCorner && course > 3 && hash3(x, course, z, pd.seed + 19) > 0.65) continue;

          const isFront = z === z1 || z === z0;
          const col = isFront ? warmAshlar(x, y, z) : sideAshlar(x, y, z);
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }

    // Projecting impost capital band at arch springing line (y = 63..68)
    for (let y = 63; y <= 68; y += 1) {
      const flare = y === 68 ? 3 : y === 67 ? 2 : y === 64 ? 1 : 2;
      for (let z = z0 - flare; z <= z1 + flare; z += 1) {
        for (let x = x0 - flare; x <= x1 + flare; x += 1) {
          g.set(x, y, z, y === 68 ? 0xb4aa99 : 0x99907f, 'stone');
        }
      }
    }
  }

  // Storytelling detail: rusted wrought-iron hinge pintle stub on right inner jamb
  for (const hy of [26, 48]) {
    g.box(cx + 30, hy - 1, cz + 6, cx + 34, hy + 1, cz + 8, 0x3b3532, 'iron');
    g.box(cx + 29, hy, cz + 7, cx + 30, hy + 4, cz + 8, 0x4b4039, 'iron');
  }

  // 3. Curved & Broken Voussoir Arch Blocks (intact left arc -> slipped keystone -> broken right gap!)
  const archCy = 68;
  const rInner = 34;
  const rOuter = 49;
  const archZ0 = cz - 11;
  const archZ1 = cz + 11;

  // Sweep angle from PI (left spring) down to 0 (right spring)
  // Intact from PI -> 0.34*PI (past apex!), broken gap from 0.34*PI -> 0.14*PI, stub from 0.14*PI -> 0
  const voussoirCount = 17;
  for (let vi = 0; vi < voussoirCount; vi += 1) {
    // Skip broken missing blocks on the upper-right arc!
    if (vi === 11 || vi === 12 || vi === 13) continue;

    const a0 = Math.PI - (vi / voussoirCount) * Math.PI;
    const a1 = Math.PI - ((vi + 1) / voussoirCount) * Math.PI;
    const isKeystone = vi === 8;
    const isBrokenTip = vi === 10 || vi === 14;
    const slipY = isKeystone ? -2.2 : isBrokenTip ? -0.8 : 0;
    const vOuter = isKeystone ? rOuter + 5 : (isBrokenTip ? rOuter - 2 : rOuter + ((vi % 2 === 0) ? 1.5 : 0));
    const vInner = isKeystone ? rInner - 2 : rInner;
    const blockCol = isKeystone ? 0xb7ac99 : (vi % 2 === 0) ? 0xa39886 : 0x8f8574;

    const stepsA = 16;
    for (let si = 0; si <= stepsA; si += 1) {
      const a = a0 + (a1 - a0) * (si / stepsA);
      // Carve clean 1-voxel radial mortar seam between voussoir wedges
      const isMortarGap = si === 0 || si === stepsA;
      if (isMortarGap) continue;
      for (let rr = vInner; rr <= vOuter; rr += 0.65) {
        const px = Math.round(cx + Math.cos(a) * rr);
        const py = Math.round(archCy + Math.sin(a) * rr + slipY);
        for (let z = archZ0; z <= archZ1; z += 1) {
          const isEdge = z === archZ0 || z === archZ1;
          // Chunky fractured bevel at broken tips
          if (isBrokenTip && rr > vOuter - 5 && hash3(px >> 1, py >> 1, z >> 1, 303 + vi) > 0.42) continue;
          const col = isEdge ? (isKeystone ? 0xc0b5a2 : 0xada392) : blockCol;
          g.set(px, py, z, col, 'ashlar');
        }
      }
    }
  }

  // Surviving horizontal spandrel courses over the intact left shoulder of the arch
  for (let y = 70; y <= 116; y += 1) {
    for (let x = 22; x <= 68; x += 1) {
      const dx = x - cx;
      const dy = y - archCy;
      const rr = Math.hypot(dx, dy);
      if (rr < rOuter - 1) continue;
      // Taper down toward the right/top so silhouette is dramatically ruined
      const maxH = 114 - Math.max(0, (x - 42)) * 0.72;
      if (y > maxH) continue;
      const blockH = Math.floor(x / 8);
      if (y > maxH - 6 && hash3(blockH, 1, 0, 411) > 0.55) continue;
      for (let z = cz - 10; z <= cz + 10; z += 1) {
        g.set(x, y, z, warmAshlar(x, y, z), 'ashlar');
      }
    }
  }

  // 4. Scattered fallen stone rubble & broken voussoir wedges around the base
  const rubblePieces = [
    // Tumbled stone blocks clustered especially beneath the broken right arch gap
    { x: 102, z: 32, rx: 6.2, ry: 3.4, rz: 4.5, ang: 0.35, col: 0x9b917f },
    { x: 112, z: 54, rx: 7.0, ry: 4.0, rz: 5.2, ang: -0.45, col: 0x8f8574 },
    { x: 96, z: 60, rx: 5.0, ry: 3.0, rz: 4.0, ang: 0.80, col: 0xa59b89 },
    { x: 126, z: 64, rx: 5.5, ry: 3.2, rz: 4.2, ang: 0.20, col: 0x887f70 },
    { x: 138, z: 42, rx: 6.0, ry: 3.6, rz: 4.4, ang: -0.60, col: 0x948b7a },
    { x: 108, z: 22, rx: 4.8, ry: 2.8, rz: 3.6, ang: 1.10, col: 0x9d9381 },
    // Left base fallen chips & half-buried slab
    { x: 64, z: 62, rx: 5.5, ry: 2.8, rz: 4.0, ang: -0.25, col: 0x968c7a },
    { x: 38, z: 68, rx: 5.0, ry: 3.0, rz: 4.2, ang: 0.55, col: 0x8d8475 },
    { x: 24, z: 30, rx: 5.4, ry: 3.4, rz: 4.5, ang: -0.75, col: 0xa09684 },
    { x: 74, z: 28, rx: 4.4, ry: 2.5, rz: 3.4, ang: 0.15, col: 0x8a8171 },
  ];
  for (let ri = 0; ri < rubblePieces.length; ri += 1) {
    const rb = rubblePieces[ri];
    const ca = Math.cos(rb.ang);
    const sa = Math.sin(rb.ang);
    const x0 = Math.floor(rb.x - rb.rx - 2);
    const x1 = Math.ceil(rb.x + rb.rx + 2);
    const z0 = Math.floor(rb.z - rb.rz - 2);
    const z1 = Math.ceil(rb.z + rb.rz + 2);
    const topY = Math.ceil(rb.ry * 2);
    for (let y = 1; y <= topY; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const lx = x - rb.x;
          const lz = z - rb.z;
          const rx = lx * ca - lz * sa;
          const rz = lx * sa + lz * ca;
          // Chiseled fallen ashlar block shape with broken upper chamfer
          const taper = y > rb.ry * 1.4 ? 0.78 : 1.0;
          if (Math.abs(rx) <= rb.rx * taper && Math.abs(rz) <= rb.rz * taper) {
            const isMossTop = y >= topY - 1 && hash3(x >> 1, y, z >> 1, 501 + ri) > 0.65;
            if (isMossTop) {
              g.set(x, y, z, mossPaint(x, y, z), 'foliage');
            } else {
              g.set(x, y, z, rb.col, 'ashlar');
            }
          }
        }
      }
    }
  }

  // 5. Climbing woody vine stem & cascading ivy foliage draping the left pier and arch curve
  const vinePath = [
    { x: 24, y: 1, z: cz + 12 },
    { x: 26, y: 18, z: cz + 13 },
    { x: 30, y: 36, z: cz + 13 },
    { x: 28, y: 54, z: cz + 13 },
    { x: 34, y: 74, z: cz + 12 },
    { x: 46, y: 92, z: cz + 12 },
    { x: 60, y: 105, z: cz + 12 },
    { x: 76, y: 112, z: cz + 11 },
  ];
  for (let i = 0; i < vinePath.length - 1; i += 1) {
    const p0 = vinePath[i];
    const p1 = vinePath[i + 1];
    g.sculptCapsule(p0, p1, 1.0, 0.75, { matKey: 'timber', color: 0x4c3a27 });
    // Airy ivy leaf puffs hugging the climbing stem
    for (let s = 0; s < 3; s += 1) {
      const t = (s + 0.5) / 3;
      const lx = Math.round(p0.x + (p1.x - p0.x) * t);
      const ly = Math.round(p0.y + (p1.y - p0.y) * t);
      const lz = Math.round(p0.z + (p1.z - p0.z) * t);
      const leafR = 2.6 + (i % 2);
      g.ellipsoid(
        lx + (s % 2 === 0 ? 1 : -1),
        ly,
        lz + 1,
        leafR,
        2.0,
        1.6,
        (x, y) => (y > ly ? 0x5d873e : 0x3b612b),
        'foliage'
      );
    }
  }

  // Hanging ivy tendrils dangling gently from the broken arch underside near keystone
  const tendrilDrops = [
    { x: 64, y: 100, z: cz + 11, len: 14 },
    { x: 74, y: 102, z: cz + 11, len: 18 },
    { x: 96, y: 98, z: cz + 10, len: 12 },
    { x: 120, y: 80, z: cz + 12, len: 16 },
  ];
  for (let ti = 0; ti < tendrilDrops.length; ti += 1) {
    const td = tendrilDrops[ti];
    for (let dy = 0; dy < td.len; dy += 1) {
      const sx = Math.round(Math.sin(dy * 0.45 + ti) * 1.2);
      g.ellipsoid(
        td.x + sx,
        td.y - dy,
        td.z,
        1.4 + (dy % 3 === 0 ? 0.6 : 0),
        1.1,
        1.1,
        dy % 2 === 0 ? 0x456d31 : 0x59833b,
        'foliage'
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export const entry = {
  id: entryId,
  name: 'Ruined Stone Archway Frame',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    paletteStyle: 'weathered_limestone_ruin',
    archState: 'fractured_voussoirs',
    zFightingSafeBase: true,
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
