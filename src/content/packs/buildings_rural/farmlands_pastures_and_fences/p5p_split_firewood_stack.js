/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_split_firewood_stack.js
 * Phase 5 Wave P5A32 Craft - c10_frm_split_firewood_stack (劈裂木柴垛 / Split Firewood Stack).
 * High-precision hard-surface micro-voxel rural homestead prop sculpted at 0.025m grain:
 * twin bark-clad sleeper logs supporting five staggered courses of half-round and wedge-split
 * firewood billets (revealing dark rough bark and pale-yellow concentric growth-ring end-grain),
 * flanked by twin timber stake retaining frames with forged-iron brackets, topped by sloped
 * overlapping rain-shedding timber planks weighted with river stones, and accompanied by a flared
 * oak chopping block stump with a forged-iron splitting hatchet (`metallic_forged`) bitten at an
 * angle into its scarred heartwood crown, grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_split_firewood_stack';
export const id = entryId;

const VS = 0.025; // 2.5cm per voxel
const DIM_X = 96;
const DIM_Y = 56;
const DIM_Z = 48;

const CZ = 24;

const SIZE_M = Object.freeze([2.25, 1.175, 0.925]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'firewood_gather',
      kind: 'resource',
      socket: 'gather_stack_front',
      at: Object.freeze([-0.3, 0.55, 0.36]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chopping_block_station',
      kind: 'station',
      domain: 'woodcutting',
      socket: 'use_chopping_block',
      at: Object.freeze([0.72, 0.6, 0.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_prop',
  style: 'homestead_firewood',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'gather_stack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0, z: 1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0, z: 0.72 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0, z: 1.15 }) }),
    }),
    Object.freeze({
      id: 'use_chopping_block',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.95 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.05 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Dark rough oak & cedar bark tones (bark_rough)
  barkVoid: 0x241710,
  barkDeep: 0x3b261a,
  barkBrown: 0x573a27,
  barkGrey: 0x6b5849,

  // Freshly split pale-yellow heartwood & concentric growth rings (wood_split)
  heartDeep: 0x8f6237,
  heartRing: 0xb5834c,
  heartOchre: 0xd4a463,
  heartCream: 0xebd09e,
  sapwoodPale: 0xf5e5c4,

  // Weathered rain-cover planks & hickory axe handle (timber_oak)
  plankDark: 0x544032,
  plankMid: 0x755c47,
  plankLight: 0x997c60,
  hickoryHandle: 0xc2935b,

  // River-stone plank ballast weights (river_cobble)
  stoneDark: 0x595e66,
  stoneMid: 0x838a94,

  // Forged-iron splitting hatchet head, polished bit, brackets & nails (metallic_forged)
  ironVoid: 0x22262b,
  ironForged: 0x3f4650,
  ironSteel: 0x788494,
  ironEdgeGleam: 0xcbd5e1,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'wood_split') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

/**
 * Two ground-resting horizontal sleeper logs (y = 0..4) & twin side timber stake frames (y = 0..44).
 */
function buildSleeperLogsAndStakeFrames(g) {
  // Twin horizontal sleeper logs running along X (x = 6..62) at z = CZ - 8 and z = CZ + 8
  for (const sz of [CZ - 8, CZ + 8]) {
    for (let x = 6; x <= 62; x++) {
      for (let dy = 0; dy <= 4; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dy - 2, dz);
          if (d > 2.45) continue;
          const isEnd = x === 6 || x === 62;
          let col;
          if (isEnd) {
            col = d < 1.1 ? PAL.heartRing : PAL.heartOchre;
          } else {
            const n = hash3(x, dy, sz + dz);
            col = dy === 0 ? PAL.barkVoid : n > 0.65 ? PAL.barkBrown : PAL.barkDeep;
          }
          setMat(g, x, dy, sz + dz, col, 'timber_oak');
        }
      }
    }
  }

  // Twin side timber retaining stake racks at x = 8..10 and x = 58..60
  for (const rx of [9, 59]) {
    // Front & rear upright cedar posts (z = CZ - 11 and z = CZ + 11, y = 0..43)
    for (const pz of [CZ - 11, CZ + 11]) {
      const topH = pz > CZ ? 44 : 40; // front slightly taller to tilt roof boards backward
      for (let y = 0; y <= topH; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && y > 2) continue;
            const isTop = y === topH;
            const n = hash3(rx + dx, y, pz + dz);
            const col = isTop
              ? PAL.heartOchre
              : y <= 2
                ? PAL.barkVoid
                : n > 0.65
                  ? PAL.barkGrey
                  : n > 0.3
                    ? PAL.barkBrown
                    : PAL.barkDeep;
            setMat(g, rx + dx, y, pz + dz, col, 'bark_rough');
          }
        }
      }
    }

    // Two horizontal cross-battens tying front and rear posts on each side rack (y = 14..16, y = 30..32)
    for (const by of [15, 31]) {
      for (let z = CZ - 11; z <= CZ + 11; z++) {
        for (let dy = -1; dy <= 1; dy++) {
          const isBracket = (z <= CZ - 10 || z >= CZ + 10) && dy === 0;
          if (isBracket) {
            setMat(g, rx, by + dy, z, PAL.ironSteel, 'metallic_forged');
            setMat(g, rx + (rx < 30 ? -1 : 1), by + dy, z, PAL.ironForged, 'metallic_forged');
          } else {
            setMat(g, rx, by + dy, z, dy === 1 ? PAL.plankLight : PAL.plankMid, 'timber_oak');
          }
        }
      }
    }
  }
}

/**
 * Draws a single split firewood billet oriented along Z (from z0 to z1):
 * - kind 'half': half-round split log (bark on curved bottom, golden split face on top)
 * - kind 'wedge': triangular quarter-split billet (bark on one outer arc, pale cleaved sides)
 * Both end faces (z0 and z1) display concentric growth-ring heartwood end-grain!
 */
function buildSplitBillet(g, cx, cy, z0, z1, rX, rY, kind, flip) {
  const xMin = Math.floor(cx - rX);
  const xMax = Math.ceil(cx + rX);
  const yMin = Math.floor(cy - rY);
  const yMax = Math.ceil(cy + rY);

  for (let x = xMin; x <= xMax; x++) {
    for (let y = yMin; y <= yMax; y++) {
      const dx = (x - cx) / Math.max(0.5, rX);
      const dy = (y - cy) / Math.max(0.5, rY);

      let inside = false;
      let isBarkEdge = false;

      if (kind === 'half') {
        const d2 = dx * dx + dy * dy;
        const halfCut = flip ? dy >= -0.15 : dy <= 0.15;
        inside = d2 <= 1.0 && halfCut;
        isBarkEdge = d2 >= 0.72 && (flip ? dy > 0.25 : dy < -0.25);
      } else {
        // Triangular quarter-wedge split billet
        const ny = flip ? -dy : dy;
        inside = ny >= -0.9 && ny <= 0.95 && Math.abs(dx) <= (0.95 - ny) * 0.62;
        isBarkEdge = ny <= -0.62;
      }

      if (!inside) continue;

      for (let z = z0; z <= z1; z++) {
        const isEndFace = z === z0 || z === z1;
        let col;
        if (isEndFace) {
          // Concentric growth-ring pattern on the cut log end-grain
          const ringDist = Math.hypot((x - cx) * 1.1, (y - (flip ? cy - rY * 0.4 : cy + rY * 0.4)) * 1.1);
          const ringBand = Math.floor(ringDist * 1.35) % 3;
          col = ringDist < 1.1
            ? PAL.heartDeep
            : ringBand === 0
              ? PAL.heartRing
              : ringBand === 1
                ? PAL.heartCream
                : PAL.sapwoodPale;
        } else if (isBarkEdge) {
          const n = hash3(x, y, z);
          col = n > 0.7 ? PAL.barkGrey : n > 0.3 ? PAL.barkBrown : PAL.barkDeep;
        } else {
          // Freshly cleaved longitudinal split wood grain
          const grain = (x + z) % 4 === 0;
          col = grain ? PAL.heartOchre : PAL.heartCream;
        }
        setMat(g, x, y, z, col, 'wood_split');
      }
    }
  }
}

/**
 * Five staggered courses of split half-round and wedge firewood billets (x = 12..56, y = 5..39).
 */
function buildStackedFirewoodBillets(g) {
  // Wave-25B Mode 3 Fix: tighter vertical bearing + solid horizontal middle shelf rail (zero floating billets)
  for (let x = 9; x <= 59; x++) {
    for (let z = CZ - 10; z <= CZ + 10; z++) {
      if (z >= CZ - 10 && z <= CZ - 7 || z >= CZ + 7 && z <= CZ + 10 || x % 12 === 0) {
        setMat(g, x, 19, z, PAL.plankDark, 'timber_oak');
        setMat(g, x, 20, z, PAL.plankMid, 'timber_oak');
      }
    }
  }
  const courses = [
    { y: 6.5, count: 7, rX: 3.2, rY: 3.1 },
    { y: 12.0, count: 6, rX: 3.4, rY: 3.1 },
    { y: 17.2, count: 7, rX: 3.2, rY: 3.0 },
    { y: 23.2, count: 6, rX: 3.3, rY: 3.1 },
    { y: 28.8, count: 7, rX: 3.1, rY: 3.0 },
    { y: 34.5, count: 6, rX: 3.2, rY: 3.0 },
    { y: 38.8, count: 5, rX: 3.2, rY: 2.8 },
  ];

  for (let row = 0; row < courses.length; row++) {
    const c = courses[row];
    const xStart = row % 2 === 0 ? 14.5 : 17.5;
    const xEnd = row % 2 === 0 ? 54.5 : 51.5;
    const step = c.count > 1 ? (xEnd - xStart) / (c.count - 1) : 0;

    for (let i = 0; i < c.count; i++) {
      const cx = xStart + i * step + (hash3(i, row, 1) - 0.5) * 0.8;
      const cy = c.y + (hash3(i, row, 2) - 0.5) * 0.5;
      const zShift = Math.round((hash3(i, row, 3) - 0.5) * 4);
      const z0 = CZ - 12 + zShift;
      const z1 = CZ + 12 + zShift;
      const kind = (i + row) % 3 === 0 ? 'wedge' : 'half';
      const flip = (i + row) % 2 === 0;
      buildSplitBillet(g, cx, cy, z0, z1, c.rX, c.rY, kind, flip);
    }
  }
}

/**
 * Sloped overlapping weathered rain-shedding timber roof planks (y = 39..46)
 * weighted down by two river stones.
 */
function buildSlopedRainCoverPlanks(g) {
  // Three overlapping planks spanning x = 4..64, sloping gently from front (+Z, higher) to rear (-Z, lower)
  const plankZSpans = [
    { z0: CZ + 4, z1: CZ + 14, lift: 1 },
    { z0: CZ - 5, z1: CZ + 5, lift: 0.5 },
    { z0: CZ - 15, z1: CZ - 4, lift: 0 },
  ];

  for (let pi = 0; pi < plankZSpans.length; pi++) {
    const pz = plankZSpans[pi];
    for (let z = pz.z0; z <= pz.z1; z++) {
      // Gentle rain-shedding slope toward rear (-Z)
      const baseY = Math.round(41.5 + (z - CZ) * 0.16 + pz.lift);
      for (let x = 4; x <= 64; x++) {
        // Subtle weathered plank edge notch at ends
        if ((x === 4 || x === 64) && hash3(x, pi, z) < 0.3) continue;
        const isNail = (x === 9 || x === 59) && (z === pz.z0 + 2 || z === pz.z1 - 2);
        const grain = (x + pi * 3) % 7 === 0;
        setMat(g, x, baseY - 1, z, PAL.plankDark, 'timber_oak');
        if (isNail) {
          setMat(g, x, baseY, z, PAL.ironSteel, 'metallic_forged');
        } else {
          setMat(g, x, baseY, z, grain ? PAL.plankLight : PAL.plankMid, 'timber_oak');
        }
      }
    }
  }

  // Two heavy river-stone ballast weights resting on top of the rain planks
  const stones = [
    { sx: 16, sz: CZ + 2 },
    { sx: 51, sz: CZ - 2 },
  ];
  for (const st of stones) {
    const syBase = Math.round(42.5 + (st.sz - CZ) * 0.16);
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = 0; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          const d = Math.hypot(dx / 3.2, (dy - 1.2) / 2.2, dz / 2.8);
          if (d > 1.0) continue;
          const col = dy >= 2 ? PAL.stoneMid : PAL.stoneDark;
          setMat(g, st.sx + dx, syBase + dy, st.sz + dz, col, 'river_cobble');
        }
      }
    }
  }
}

/**
 * Upright oak chopping block stump (x = 71..87, z = CZ - 4 .. CZ + 12, y = 0..24),
 * two loose freshly split billets at its foot, and a forged-iron splitting hatchet
 * bitten cleanly at an angle into the stump crown.
 */
function buildChoppingBlockAndHatchet(g) {
  const bx = 79;
  const bz = CZ + 4;
  const topY = 24;

  // Flared oak chopping block stump grounded at y = 0
  for (let y = 0; y <= topY; y++) {
    const flare = y < 6 ? (6 - y) * 0.45 : 0;
    const baseR = 7.4 + flare;
    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        const ang = Math.atan2(dz, dx);
        // Natural root buttress flutes near base & bark fissures up the trunk
        const flute = 1.0 + (y < 7 ? 0.11 * Math.cos(ang * 5) : 0.04 * Math.sin(ang * 9));
        const r = Math.hypot(dx, dz) / (baseR * flute);
        if (r > 1.0) continue;

        if (y === topY) {
          // Top chopping face: concentric oak heartwood rings + dark axe-hack kerf marks
          const isHackMark = (dx === -2 && dz >= -3 && dz <= 2) || (dz === 3 && dx >= -1 && dx <= 3);
          const ring = Math.floor(r * 7.5) % 2;
          let col;
          if (isHackMark) col = PAL.barkVoid;
          else if (r > 0.88) col = PAL.barkBrown;
          else if (r > 0.72) col = PAL.sapwoodPale;
          else col = ring === 0 ? PAL.heartCream : PAL.heartRing;
          setMat(g, bx + dx, y, bz + dz, col, 'bark_rough');
        } else {
          // Deeply fissured outer oak bark
          const n = hash3(bx + dx, y, bz + dz);
          const isFissure = Math.sin(ang * 14 + y * 0.08) < -0.55;
          const col = y === 0
            ? PAL.barkVoid
            : isFissure
              ? PAL.barkVoid
              : n > 0.68
                ? PAL.barkGrey
                : n > 0.25
                  ? PAL.barkBrown
                  : PAL.barkDeep;
          setMat(g, bx + dx, y, bz + dz, col, 'bark_rough');
        }
      }
    }
  }

  // Two loose freshly split firewood billets resting at the base of the chopping block (grounded at y = 0)
  buildSplitBillet(g, 69, 2.6, bz - 8, bz + 4, 2.8, 2.5, 'wedge', false);
  buildSplitBillet(g, 76, 2.4, bz + 9, bz + 17, 2.9, 2.3, 'half', true);

  // Forged-iron splitting hatchet bitten at ~22 deg into the stump top (x = 76..84, y = 23..31, z = bz)
  // Blade bites into stump at (bx - 2, topY - 1, bz) and rises toward (+X, +Y)
  for (let s = 0; s <= 14; s++) {
    const t = s / 14; // 0 = biting steel edge bit embedded in stump, 1 = heavy poll & eye
    const hx = bx - 3 + t * 8.5;
    const hy = topY - 0.5 + t * 5.2;
    // Fan-shaped bearded axe blade flares widest near the cutting bit
    const bladeHalfH = t < 0.35 ? 3.2 - t * 2.5 : 2.3 - (t - 0.35) * 0.8;
    const bladeHalfZ = t < 0.2 ? 0.6 : t < 0.6 ? 1.1 : 1.6;

    for (let dy = -Math.ceil(bladeHalfH); dy <= Math.ceil(bladeHalfH); dy++) {
      for (let dz = -Math.ceil(bladeHalfZ); dz <= Math.ceil(bladeHalfZ); dz++) {
        if (Math.abs(dz) > bladeHalfZ) continue;
        const isEdgeBit = t <= 0.22;
        const isPoll = t >= 0.82;
        const col = isEdgeBit
          ? PAL.ironEdgeGleam
          : isPoll
            ? PAL.ironVoid
            : Math.abs(dy) >= bladeHalfH - 0.8
              ? PAL.ironSteel
              : PAL.ironForged;
        setMat(g, hx, hy + dy, bz + dz, col, 'metallic_forged');
      }
    }
  }

  // Curved hickory splitting-hatchet handle sweeping upward & outward from the iron eye (y = 28..45)
  const eyeX = bx + 3.5;
  const eyeY = topY + 4.0;
  for (let s = 0; s <= 28; s++) {
    const t = s / 28;
    const cx = eyeX + t * 9.5 + Math.sin(t * Math.PI) * 1.2;
    const cy = eyeY + t * 15.5;
    const rx = t > 0.85 ? 1.4 : 1.05;
    const rz = t > 0.85 ? 1.1 : 0.85;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const col = dx > 0 ? PAL.heartCream : t > 0.85 ? PAL.heartDeep : PAL.hickoryHandle;
        setMat(g, cx + dx, cy, bz + dz, col, 'timber_oak');
      }
    }
  }
  // Forged-iron wedge pin protruding slightly on top of the axe eye
  setMat(g, eyeX - 0.5, eyeY + 2, bz, PAL.ironSteel, 'metallic_forged');
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildSleeperLogsAndStakeFrames(g);
  buildStackedFirewoodBillets(g);
  buildSlopedRainCoverPlanks(g);
  buildChoppingBlockAndHatchet(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '劈裂木柴垛',
  nameEn: 'Split Firewood Stack',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
