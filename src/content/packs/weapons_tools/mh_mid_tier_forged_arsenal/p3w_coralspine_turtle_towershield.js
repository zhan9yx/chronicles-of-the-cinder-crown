/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_coralspine_turtle_towershield.js
 * Wave P3A19 - Monster-Forged Tower Shield (AtomicSpec v1 `item`):
 * `c11_mhg_coralspine_turtle_towershield` - 珊瑚棘龟壳大塔盾
 * (Coralspine Sea-Turtle Carapace Tower Shield).
 *
 * Sculpted at 8mm voxel resolution (<= 0.010m, ~1.10m tall heavy tower shield resting directly
 * on its bronze-shod bottom edge at Y = 0 without any welded base):
 *  - Gently domed sea-blue-grey hexagonal-scute turtle carapace with raised keel ridge and dark
 *    slate plate grooves.
 *  - Clustered crimson and coral-orange reef spines erupting asymmetrically along the shield
 *    shoulders, flanks, and crown.
 *  - Riveted aged-bronze & verdigris perimeter binding (`brass`), bronze boss frame
 *    cradling faceted aquamarine sea-crystals (`glass`) with bioluminescent cyan
 *    cores (`emissive_rune`).
 *  - Concave rear equipped with quilted leather forearm cushion, two open buckled leather arm
 *    straps, and a riveted forged-iron vertical grip handle.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhg_coralspine_turtle_towershield';

const VS = 0.008; // 8mm heavy monster-forged armor craft (<= 0.010m)
const DIM_X = 88; // 0.704m grid span
const DIM_Y = 144; // 1.152m grid span
const DIM_Z = 42; // 0.336m grid span
const CX = 44;
const CZ = 16;

const MAT_METAL = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.664, 1.152, 0.168]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'shield',
      'tower_shield',
      'monster_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function shieldHalfWidth(y) {
  if (y < 0 || y > 134) return 0;
  const yn = (y - 72) / 64;
  // Slightly broader armored shoulders (y = 65..105), solid tapered base resting flat on y = 0
  const shoulderBoost = y > 55 && y < 115 ? 2.2 * Math.sin(((y - 55) / 60) * Math.PI) : 0;
  return Math.max(14, Math.round(28.5 * Math.sqrt(Math.max(0.26, 1 - yn * yn * 0.72)) + shoulderBoost));
}

function domeOffsetZ(dx, halfW, y) {
  const u = dx / Math.max(1, halfW);
  const yn = (y - 67) / 67;
  return Math.round((1 - u * u) * 7.5 + (1 - yn * yn) * 2.5);
}

/**
 * Hexagonal scute relief distance metric for sea-turtle carapace plates.
 */
function hexScuteEdgeDist(dx, y) {
  const sx = dx / 13.0;
  const sy = (y - 68) / 15.0;
  // Staggered hexagonal grid centers
  const row = Math.round(sy);
  const col = Math.round(sx - (row & 1) * 0.5);
  let best1 = 99;
  let best2 = 99;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const rr = row + dr;
      const cc = col + dc + (rr & 1) * 0.5;
      const d = Math.hypot(sx - cc, sy - rr);
      if (d < best1) {
        best2 = best1;
        best1 = d;
      } else if (d < best2) {
        best2 = d;
      }
    }
  }
  return best2 - best1; // near 0 along hexagonal seam grooves
}

function addCoralSpine(g, p0, p1, p2, r0, colRoot, colMid, colTip) {
  // Multi-segment organic tapered reef-coral spike
  strand(g, [p0, p1], colRoot, r0);
  strand(g, [p1, p2], colMid, Math.max(1.0, r0 * 0.65));
  g.box(
    Math.round(p2[0]), Math.round(p2[1]), Math.round(p2[2]),
    Math.round(p2[0]), Math.round(p2[1]) + 1, Math.round(p2[2]),
    colTip
  );
}

function buildCoralspineTowershield(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Oceanic carapace, coral reef & verdigris bronze palette (>= 12 distinct colors)
  const shellGroove = 0x22333d;
  const shellDeep = coarse(paint('ashlar', 0x35505e), 2);
  const shellMid = coarse(paint('ashlar', 0x4b6f80), 2);
  const shellCrest = 0x7398a8;
  const shellBarnacle = 0xc9c2b2;

  const coralRoot = 0x8c1e24;
  const coralCrimson = 0xd63630;
  const coralOrange = 0xf06e3a;
  const coralTip = 0xf7ae84;

  const bronzeDark = 0x6b4b22;
  const bronzeMid = 0xa37436;
  const bronzeBright = 0xd9a84c;
  const verdigris = 0x4b8774;
  const ironDark = 0x2c323b;
  const ironMid = 0x525b66;

  const leatherDark = 0x382319;
  const leatherMid = 0x593a29;

  const crystalDeep = 0x2aa8b0;
  const crystalBright = 0x7cf2ed;
  const glowSea = 0x59ffff;

  // ---------------------------------------------------------------------------
  // 1. Gently domed hexagonal-scute turtle carapace & riveted bronze rim (y=0..134)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 134; y++) {
    const hw = shieldHalfWidth(y);
    for (let dx = -hw; dx <= hw; dx++) {
      const dome = domeOffsetZ(dx, hw, y);
      const zBack = CZ + dome - 4;
      const zFrontBase = CZ + dome;

      const isBottomShoe = y <= 3;
      const isRim = Math.abs(dx) >= hw - 2 || y >= 131 || isBottomShoe;

      if (isRim) {
        // Riveted aged-bronze & verdigris perimeter binding
        const isRivet =
          lodLevel === 0 &&
          ((Math.abs(dx) === hw - 1 && y % 11 === 0) ||
            (y === 132 && Math.abs(dx) % 8 === 0) ||
            (y === 2 && Math.abs(dx) % 8 === 0));
        const rimCol = isRivet
          ? bronzeBright
          : isBottomShoe
            ? bronzeDark
            : ((dx + y) % 9 === 0)
              ? verdigris
              : bronzeMid;
        g.box(CX + dx, y, zBack, CX + dx, y, zFrontBase + 1, rimCol, MAT_METAL);
        if (isRivet) {
          g.set(CX + dx, y, zFrontBase + 2, bronzeBright, MAT_METAL);
        }
      } else {
        // Sea-blue-grey hexagonal scute carapace
        const edgeD = hexScuteEdgeDist(dx, y);
        const isGroove = edgeD < 0.11;
        const isKeel = Math.abs(dx) <= 2 && y >= 16 && y <= 118;
        const scuteLift = isGroove ? 0 : isKeel ? 2 : 1;
        const zFront = zFrontBase + scuteLift;

        // Inner concave dark-slate shell backing
        g.box(CX + dx, y, zBack, CX + dx, y, zFrontBase - 1, shellGroove);

        // Outer sculptural turtle scute face
        let faceCol = shellMid;
        if (isGroove) {
          faceCol = shellGroove;
        } else if (isKeel) {
          faceCol = (Math.abs(dx) === 0) ? shellCrest : shellDeep;
        } else if (edgeD > 0.36) {
          faceCol = shellCrest;
        } else if (edgeD < 0.20) {
          faceCol = shellDeep;
        }
        // Subtle calcified barnacle clusters near lower flanks
        if (lodLevel === 0 && !isGroove && y < 35 && Math.abs(dx) > 12 && ((dx * 7 + y * 13) % 29 === 0)) {
          faceCol = shellBarnacle;
        }
        g.box(CX + dx, y, zFrontBase, CX + dx, y, zFront, faceCol);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Central forged-bronze boss & luminous aquamarine sea-crystal inlays
  // ---------------------------------------------------------------------------
  const bossY = 70;
  const bossZ = CZ + domeOffsetZ(0, 28, bossY) + 2;
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const ell = (dx * dx) / 81 + (dy * dy) / 121;
      if (ell > 1.0) continue;
      if (ell >= 0.52) {
        // Ornate bronze bezel claw frame
        const col = ell >= 0.82 ? bronzeDark : (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) ? bronzeBright : bronzeMid;
        g.box(CX + dx, bossY + dy, bossZ - 1, CX + dx, bossY + dy, bossZ + 1, col, MAT_METAL);
      } else if (ell >= 0.16) {
        // Faceted translucent aquamarine sea-crystal outer ring
        const lift = ell < 0.34 ? 2 : 1;
        g.box(CX + dx, bossY + dy, bossZ, CX + dx, bossY + dy, bossZ + lift, ell < 0.34 ? crystalBright : crystalDeep, MAT_CRYSTAL);
      } else {
        // Bioluminescent sea-cyan crystal heart
        g.box(CX + dx, bossY + dy, bossZ, CX + dx, bossY + dy, bossZ + 3, glowSea, MAT_GLOW);
      }
    }
  }

  // Four satellite sea-crystal studs set into upper & lower scute intersections
  for (const [sx, sy] of [[CX - 14, 98], [CX + 14, 98], [CX - 13, 38], [CX + 13, 38]]) {
    const hw = shieldHalfWidth(sy);
    const sz = CZ + domeOffsetZ(sx - CX, hw, sy) + 1;
    g.box(sx - 2, sy - 2, sz, sx + 2, sy + 2, sz + 1, bronzeMid, MAT_METAL);
    g.box(sx - 1, sy - 1, sz + 1, sx + 1, sy + 1, sz + 2, crystalBright, MAT_CRYSTAL);
    g.set(sx, sy, sz + 2, glowSea, MAT_GLOW);
  }

  // ---------------------------------------------------------------------------
  // 3. Clustered crimson & coral-orange reef spines erupting along shield rim
  // ---------------------------------------------------------------------------
  const spineSpecs = [
    // Upper crown coral crest (3 bold spines)
    { x: 0, y: 132, dx: 0, dy: 7, dz: 3, r: 2.0 },
    { x: -11, y: 129, dx: -5, dy: 7, dz: 3, r: 1.8 },
    { x: 11, y: 129, dx: 5, dy: 7, dz: 3, r: 1.8 },
    // Left & right upper shoulder heavy coral clusters
    { x: -28, y: 112, dx: -9, dy: 6, dz: 4, r: 2.3 },
    { x: -30, y: 95, dx: -10, dy: 3, dz: 4, r: 2.2 },
    { x: 28, y: 112, dx: 9, dy: 6, dz: 4, r: 2.3 },
    { x: 30, y: 95, dx: 10, dy: 3, dz: 4, r: 2.2 },
    // Mid-flank & lower rim coral spurs
    { x: -29, y: 68, dx: -9, dy: 1, dz: 4, r: 2.1 },
    { x: 29, y: 68, dx: 9, dy: 1, dz: 4, r: 2.1 },
    { x: -26, y: 36, dx: -8, dy: -2, dz: 3, r: 1.9 },
    { x: 26, y: 36, dx: 8, dy: -2, dz: 3, r: 1.9 },
  ];
  for (const sp of spineSpecs) {
    const hw = shieldHalfWidth(Math.min(134, sp.y));
    const baseZ = CZ + domeOffsetZ(sp.x, hw, Math.min(134, sp.y));
    const p0 = [CX + sp.x, sp.y, baseZ];
    const p1 = [CX + sp.x + sp.dx * 0.55, sp.y + sp.dy * 0.55, baseZ + sp.dz * 0.6];
    const p2 = [CX + sp.x + sp.dx, sp.y + sp.dy, baseZ + sp.dz];
    addCoralSpine(g, p0, p1, p2, sp.r, coralRoot, coralCrimson, coralTip);
    // Secondary branching coral offshoot on LOD0/LOD1 for lush reef-cluster silhouette
    if (lodLevel < 2 && sp.r >= 2.0) {
      const subP2 = [
        CX + sp.x + sp.dx * 0.85,
        sp.y + sp.dy * 0.85 + 4,
        baseZ + sp.dz + 2,
      ];
      addCoralSpine(g, p1, [
        (p1[0] + subP2[0]) * 0.5,
        (p1[1] + subP2[1]) * 0.5,
        (p1[2] + subP2[2]) * 0.5,
      ], subP2, 1.3, coralCrimson, coralOrange, coralTip);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Concave rear leather arm-straps, quilted pad & forged-iron grip handle
  // ---------------------------------------------------------------------------
  // Quilted leather forearm cushion pad mounted inside concave back (y = 44..90)
  for (let y = 44; y <= 90; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      const dome = domeOffsetZ(dx, shieldHalfWidth(y), y);
      const zPad = CZ + dome - 5;
      const quilt = ((dx + y) % 6 === 0) ? leatherDark : leatherMid;
      g.box(CX + dx, y, zPad - 1, CX + dx, y, zPad, quilt, 'fur');
    }
  }

  // Two open arched leather forearm straps with forged brass buckles (y = 52..57 & y = 76..81)
  for (const sy of [54, 78]) {
    // Strap arch spanning x = CX - 13 .. CX + 3, standing off at z = CZ - 1 .. CZ + 4
    g.box(CX - 14, sy - 2, CZ - 1, CX - 12, sy + 2, CZ + 5, leatherDark, 'fur');
    g.box(CX + 2, sy - 2, CZ - 1, CX + 4, sy + 2, CZ + 5, leatherDark, 'fur');
    g.box(CX - 14, sy - 2, CZ - 2, CX + 4, sy + 2, CZ - 1, leatherMid, 'fur');
    // Forged brass buckle at left side of each strap
    g.box(CX - 10, sy - 2, CZ - 3, CX - 6, sy + 2, CZ - 2, bronzeBright, MAT_METAL);
    g.clearBox(CX - 11, sy - 1, CZ, CX + 1, sy + 1, CZ + 3);
  }

  // Heavy forged-iron vertical handgrip bar on right side of rear face (x = CX + 13, y = 55..81)
  const gx = CX + 13;
  const gzMount = CZ + domeOffsetZ(13, 28, 68) - 4;
  // Upper & lower riveted iron mounting brackets
  g.box(gx - 2, 78, gzMount - 7, gx + 2, 81, gzMount, ironDark, 'forged_metal');
  g.box(gx - 2, 55, gzMount - 7, gx + 2, 58, gzMount, ironDark, 'forged_metal');
  g.set(gx, 79, gzMount - 7, bronzeBright, MAT_METAL);
  g.set(gx, 56, gzMount - 7, bronzeBright, MAT_METAL);
  // Vertical forged-iron grip shaft with dark leather center wrap
  g.box(gx - 1, 58, gzMount - 8, gx + 1, 78, gzMount - 6, ironMid, 'forged_metal');
  g.box(gx - 1, 62, gzMount - 9, gx + 1, 74, gzMount - 6, leatherDark, 'fur');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  buildCoralspineTowershield(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
