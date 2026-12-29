/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p5p_polarity_flip_stele.js
 * Phase 5 Wave P5A17 - c8_dwb_mech_polarity_flip_stele (极性翻转石碑 / Polarity Flip Stele)
 *
 * Pure hard-surface micro-voxel mastercraft (VS = 0.025m, ~1.40m x 2.30m x 1.40m, groundOffsetY === 0):
 * - Stepped octagonal basalt turntable pedestal with 24-tooth forged-bronze gear ring, diagonal anchor clamps,
 *   and split red/blue polarity busbar inlays.
 * - Twin split half-column magnetite monoliths separated by a carved central cleft (g.clear()):
 *   left anode column inlaid with incandescent crimson-orange positive runes (emissive_rune),
 *   right cathode column inlaid with electric-azure negative runes (emissive_rune), clamped by forged-bronze straps.
 * - Central rotatable bicolor faceted prism core (glass + emissive_rune) suspended inside a
 *   forged-bronze locking gimbal frame and crowned by a bronze capstan flip-yoke (kineticParts Y-axis rotate).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const id = 'c8_dwb_mech_polarity_flip_stele';
export const entryId = id;

const VS = 0.025; // 25mm per voxel
const SIZE_M = Object.freeze([1.375, 2.325, 1.375]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'polarity_prism_core',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.55,
    pivot: Object.freeze([0, 1.175, 0]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'boss_arena_mechanism',
  functionalSlotType: 'polarity_flip_stele',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'flip_front',
      role: 'invert_polarity',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }) }),
    }),
    Object.freeze({
      id: 'flip_back',
      role: 'invert_polarity',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: -0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.32 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'polarity_control_front',
      kind: 'control',
      socket: 'flip_front',
      at: Object.freeze([0, 1.15, 0.56]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'polarity_control_back',
      kind: 'control',
      socket: 'flip_back',
      at: Object.freeze([0, 1.15, -0.56]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

// Valid engine material channels
const MAT_STONE = 'stone';
const MAT_METAL = 'brass';
const MAT_RUNE = 'emissive_rune';
const MAT_CRYSTAL = 'glass';

// 24-shade flat integer hex palette (zero 0x000000)
const PAL = Object.freeze({
  // Basalt & magnetite monolith stone (6)
  basaltVoid: 0x171a22,
  basaltDark: 0x242934,
  basaltMid: 0x333a49,
  magnetiteCool: 0x3a465c,
  hematiteWarm: 0x473539,
  basaltRim: 0x566073,

  // Forged bronze, brass & gunmetal bearings (6)
  ironDark: 0x343840,
  bronzeShadow: 0x543c1d,
  bronzeDark: 0x735228,
  bronzeMid: 0x9c7238,
  bronzeBright: 0xc79a52,
  giltEdge: 0xe6be73,

  // Positive anode crimson-orange runes & crystal (6)
  redRecess: 0x6e1818,
  redCrystal: 0xa82020,
  redRune: 0xe03224,
  redFlare: 0xff5a2c,
  redAmber: 0xff9248,
  redHot: 0xffe0b8,

  // Negative cathode electric-blue runes & crystal (6)
  blueRecess: 0x142c66,
  blueCrystal: 0x1d4fa8,
  blueRune: 0x267be6,
  blueFlare: 0x3cb4ff,
  blueCyan: 0x7ce0ff,
  blueHot: 0xdcf7ff,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function resolveBuildArgs(idOrCtx, maybeCtx) {
  if (typeof idOrCtx === 'string') {
    return { targetId: idOrCtx, ctx: maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {} };
  }
  if (idOrCtx && typeof idOrCtx === 'object') {
    return { targetId: id, ctx: idOrCtx };
  }
  return { targetId: id, ctx: {} };
}


function occupiedBounds(vg) {
  const sx = vg.dimX ?? vg.sx;
  const sy = vg.dimY ?? vg.sy;
  const sz = vg.dimZ ?? vg.sz;
  const strideY = vg._strideY ?? (sx * sz);
  let minX = sx, maxX = -1, minY = sy, maxY = -1, minZ = sz, maxZ = -1;
  const cells = vg.cells;
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) continue;
    const y = Math.floor(i / strideY);
    const rem = i - y * strideY;
    const z = Math.floor(rem / sx);
    const x = rem - z * sx;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function attachPrismCoreChild(handle, nodeName, rootGrid, rootCenterX, rootCenterY, rootCenterZ, childGrid, childCenterX, childCenterY, childCenterZ, lodLevel, ctx) {
  ctx?.inspectGrid?.(childGrid, nodeName);
  const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
    lodLevel,
    roughness: 0.35,
    metalness: 0.25,
    groundOffsetY: 0,
  });
  const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
  const rb = occupiedBounds(rootGrid);
  const cb = occupiedBounds(childGrid);

  const rootMidX = (rb.minX + rb.maxX + 1) * 0.5 * VS;
  const rootMinY = rb.minY * VS;
  const rootMidZ = (rb.minZ + rb.maxZ + 1) * 0.5 * VS;

  const childMidX = (cb.minX + cb.maxX + 1) * 0.5 * VS;
  const childMinY = cb.minY * VS;
  const childMidZ = (cb.minZ + cb.maxZ + 1) * 0.5 * VS;

  // Target pivot in root's centered-and-grounded local coordinates (aligns to [0, 1.175, 0])
  const pivX = (rootCenterX + 0.5) * VS - rootMidX;
  const pivY = (rootCenterY + 0.5) * VS - rootMinY;
  const pivZ = (rootCenterZ + 0.5) * VS - rootMidZ;

  // Shift child buffers so the prism center lies exactly at local (0, 0, 0) around the kinetic pivot
  const shiftX = childMidX - (childCenterX + 0.5) * VS;
  const shiftY = childMinY - (childCenterY + 0.5) * VS;
  const shiftZ = childMidZ - (childCenterZ + 0.5) * VS;

  const buffers = rawBufs.map((b) => {
    const oldPos = b.positions;
    const shiftedPos = new Float32Array(oldPos.length);
    for (let i = 0; i < oldPos.length; i += 3) {
      shiftedPos[i] = oldPos[i] + shiftX;
      shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
      shiftedPos[i + 2] = oldPos[i + 2] + shiftZ;
    }
    return {
      ...b,
      positions: shiftedPos,
      name: b.materialKey || b.name || 'glass',
    };
  });

  const node = {
    name: nodeName,
    isBone: true,
    position: { x: pivX, y: pivY, z: pivZ },
    pivot: [pivX, pivY, pivZ],
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (!handle.object3D) handle.object3D = { children: [] };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(node);
  return handle;
}

export function build(idOrCtx = {}, maybeCtx) {
  const { targetId, ctx } = resolveBuildArgs(idOrCtx, maybeCtx);
  const lod = Number.isInteger(ctx.lodLevel)
    ? ctx.lodLevel
    : (Number.isInteger(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 60;
  const H = 96;
  const D = 60;
  const cx = 30;
  const cz = 30;

  const g = grid(W, H, D, VS);
  g.materialKeys = [MAT_STONE];
  g._matIndexByKey = new Map([[MAT_STONE, 1]]);

  const setV = (x, y, z, color, mat = MAT_STONE) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.set(xi, yi, zi, color, mat);
  };

  const clearV = (x, y, z) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.clear(xi, yi, zi);
  };

  const stampSegment = (p0, p1, radiusFn, colorFn, matFn) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(2, Math.ceil(len * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn;
      const ri = Math.ceil(r + 0.25);
      for (let ox = -ri; ox <= ri; ox++) {
        for (let oy = -ri; oy <= ri; oy++) {
          for (let oz = -ri; oz <= ri; oz++) {
            const x = Math.round(px + ox);
            const y = Math.round(py + oy);
            const z = Math.round(pz + oz);
            const d = Math.hypot(x - px, y - py, z - pz);
            if (d <= r) {
              const col = typeof colorFn === 'function' ? colorFn(x, y, z, t, d) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(x, y, z, t, d) : matFn;
              setV(x, y, z, col, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. STEPPED OCTAGONAL BASALT TURNTABLE PEDESTAL (y = 0..18)
  // =========================================================================
  for (let y = 0; y <= 18; y++) {
    for (let x = 1; x < W - 1; x++) {
      for (let z = 1; z < D - 1; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const od = octDist(dx, dz);
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        // Lower grounded octagonal basalt plinth (y = 0..6)
        if (y <= 6) {
          let maxOd = 27.2;
          if (y === 0) maxOd = 27.6;
          if (y === 3 || y === 4) maxOd = 25.4; // Recessed shadow groove
          if (y === 6) maxOd = 26.2;
          if (od <= maxOd) {
            let col = h < 0.3 ? PAL.basaltDark : (h < 0.8 ? PAL.basaltMid : PAL.basaltVoid);
            if (y === 3 || y === 4) col = PAL.basaltVoid;
            if (y === 6 && od > maxOd - 1.5) col = PAL.basaltRim;
            if (y === 0 && od > maxOd - 1.5) col = PAL.basaltDark;
            // Subtle hemisphere stone tinting near top bevel
            if (y === 5 || y === 6) {
              if (dx < -4 && od > 20) col = h > 0.5 ? PAL.hematiteWarm : col;
              if (dx > 4 && od > 20) col = h > 0.5 ? PAL.magnetiteCool : col;
            }
            setV(x, y, z, col, MAT_STONE);
          }
        }

        // Forged-bronze toothed turntable gear ring (y = 7..11)
        if (y >= 7 && y <= 11) {
          const ang = Math.atan2(dz, dx);
          const toothWave = Math.cos(ang * 24);
          const gearOuter = (y >= 8 && y <= 10 && toothWave > 0.35) ? 24.4 : 22.4;
          if (r <= gearOuter) {
            if (r >= 19.2) {
              let col = PAL.bronzeMid;
              if (y === 7 || y === 11) col = PAL.bronzeDark;
              else if (toothWave > 0.35 && r > 22.3) col = PAL.bronzeBright;
              else if (h < 0.25) col = PAL.bronzeShadow;
              setV(x, y, z, col, MAT_METAL);
            } else {
              // Inner iron turntable core drum
              const col = (r > 16.5) ? PAL.ironDark : PAL.basaltVoid;
              setV(x, y, z, col, r > 16.5 ? MAT_METAL : MAT_STONE);
            }
          }
        }

        // Upper octagonal basalt turntable deck (y = 12..18)
        if (y >= 12 && y <= 18) {
          let maxOd = 21.4;
          if (y === 12) maxOd = 20.6;
          if (y === 18) maxOd = 20.2;
          if (od <= maxOd) {
            let col = h < 0.3 ? PAL.basaltDark : PAL.basaltMid;
            let mat = MAT_STONE;

            // Rim bevel
            if (od > maxOd - 1.3) {
              col = (y === 18) ? PAL.basaltRim : PAL.basaltDark;
            } else if (y === 18) {
              // Top surface polarity busbar inlays
              const onBusLine =
                (Math.abs(dz) <= 1 && Math.abs(dx) >= 4 && Math.abs(dx) <= 17) ||
                (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && Math.abs(dx) >= 5 && Math.abs(dx) <= 13);
              if (Math.abs(dx) <= 1 && Math.abs(dz) <= 18) {
                // Central forged-bronze neutral insulator bar
                col = (Math.abs(dx) === 0) ? PAL.bronzeBright : PAL.bronzeDark;
                mat = MAT_METAL;
              } else if (onBusLine && dx < -2) {
                col = (Math.abs(dz) === 0) ? PAL.redAmber : PAL.redRune;
                mat = MAT_RUNE;
              } else if (onBusLine && dx > 2) {
                col = (Math.abs(dz) === 0) ? PAL.blueCyan : PAL.blueRune;
                mat = MAT_RUNE;
              } else if (dx < -2) {
                col = h > 0.65 ? PAL.hematiteWarm : PAL.basaltDark;
              } else if (dx > 2) {
                col = h > 0.65 ? PAL.magnetiteCool : PAL.basaltDark;
              }
            }
            setV(x, y, z, col, mat);
          }
        }
      }
    }
  }

  // 8 octagonal corner anchor feet (y = 0..6) and 4 diagonal bronze turntable clamps (y = 5..20)
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Grounded corner bronze bumper cap on plinth corners
    const bx = cx + ca * 26.2;
    const bz = cz + sa * 26.2;
    stampSegment(
      [bx, 0, bz],
      [cx + ca * 24.4, 6.2, cz + sa * 24.4],
      (t) => 1.75 - t * 0.35,
      (_x, y, _z, t) => (y <= 1 ? PAL.bronzeShadow : (t > 0.7 ? PAL.bronzeBright : PAL.bronzeMid)),
      MAT_METAL
    );
  }

  // 4 diagonal forged-bronze locking clamps bridging plinth to upper turntable deck
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    stampSegment(
      [cx + ca * 24.6, 5.5, cz + sa * 24.6],
      [cx + ca * 23.0, 14.0, cz + sa * 23.0],
      1.55,
      (_x, _y, _z, t) => (t > 0.7 ? PAL.bronzeBright : PAL.bronzeDark),
      MAT_METAL
    );
    stampSegment(
      [cx + ca * 23.0, 14.0, cz + sa * 23.0],
      [cx + ca * 18.8, 19.2, cz + sa * 18.8],
      (t) => 1.45 - t * 0.35,
      (_x, _y, _z, t) => (t > 0.65 ? PAL.giltEdge : PAL.bronzeMid),
      MAT_METAL
    );
  }

  // =========================================================================
  // 2. TWIN SPLIT HALF-COLUMN MAGNETITE MONOLITHS (y = 19..76)
  //    Left = Positive Anode (Red/Orange), Right = Negative Cathode (Blue/Cyan)
  // =========================================================================
  for (let y = 19; y <= 76; y++) {
    const progress = (y - 19) / 57; // 0..1
    // Base flare (y=19..24) + gentle upward taper + crown shoulder bevel (y=69..76)
    const flare = y <= 24 ? (24 - y) * 0.42 : 0;
    const crownTaper = y >= 69 ? (y - 68) * 0.52 : 0;
    const outerX = 16.4 + flare - progress * 2.2 - crownTaper;
    const innerX = 5.0; // Central cleft width: x in [cx-4 .. cx+4] stays open
    const halfZ = 10.6 + flare * 0.6 - progress * 1.4 - crownTaper * 0.45;

    // Stepped horizontal cooling ribs every 10 voxels
    const isRibGroove = (y === 31 || y === 41 || y === 51 || y === 61);
    const ribIndent = isRibGroove ? 1.15 : 0;

    for (const side of [-1, 1]) {
      const isPos = side === -1; // Left = Positive (Red), Right = Negative (Blue)
      const xStart = isPos ? Math.floor(cx - outerX) : Math.ceil(cx + innerX);
      const xEnd = isPos ? Math.floor(cx - innerX) : Math.ceil(cx + outerX);

      for (let x = xStart; x <= xEnd; x++) {
        const ax = Math.abs(x - cx);
        for (let z = Math.floor(cz - halfZ); z <= Math.ceil(cz + halfZ); z++) {
          const az = Math.abs(z - cz);
          // Chamfer outer corners into crisp faceted semi-octagonal profile
          const maxAxHere = outerX - ribIndent;
          const maxAzHere = halfZ - ribIndent * 0.6;
          const cornerCut = (ax - (maxAxHere - 3.6)) + (az - (maxAzHere - 3.2));
          if (ax < innerX || ax > maxAxHere || az > maxAzHere) continue;
          if (ax > maxAxHere - 3.6 && az > maxAzHere - 3.2 && cornerCut > 3.2) continue;
          // Inner cleft edge chamfer
          if (ax < innerX + 1.4 && az > maxAzHere - 1.5) continue;

          const h = hash3(x, y, z);
          let col = isPos
            ? (h < 0.35 ? PAL.basaltDark : (h < 0.72 ? PAL.hematiteWarm : PAL.basaltMid))
            : (h < 0.35 ? PAL.basaltDark : (h < 0.72 ? PAL.magnetiteCool : PAL.basaltMid));
          let mat = MAT_STONE;

          if (isRibGroove) {
            col = PAL.basaltVoid;
          } else if (ax >= maxAxHere - 1.1 || az >= maxAzHere - 1.1 || ax <= innerX + 0.6) {
            col = PAL.basaltRim;
          }

          // Inner cleft-facing emitter strips (facing the central prism core at ax === innerX)
          if (ax <= innerX + 0.5 && az <= 2 && y >= 27 && y <= 65 && y % 2 === 1) {
            col = isPos
              ? (az === 0 ? PAL.redAmber : PAL.redRune)
              : (az === 0 ? PAL.blueCyan : PAL.blueRune);
            mat = MAT_RUNE;
          }

          setV(x, y, z, col, mat);
        }
      }
    }
  }

  // Explicitly carve central cleft & recessed rune channels with g.clear(), then inlay runes
  for (let y = 21; y <= 69; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      for (let z = cz - 11; z <= cz + 11; z++) {
        clearV(x, y, z);
      }
    }
  }

  // Carved + inlaid polarity glyphs on Front (+Z), Back (-Z), and Outer (-X / +X) faces
  const carveAndInlayFrontBack = (side) => {
    const isPos = side === -1;
    const runeMidX = cx + side * 10;
    const runeCore = isPos ? PAL.redHot : PAL.blueHot;
    const runeMid = isPos ? PAL.redFlare : PAL.blueFlare;
    const runeEdge = isPos ? PAL.redRune : PAL.blueRune;
    const recessCol = isPos ? PAL.redRecess : PAL.blueRecess;

    for (let y = 25; y <= 65; y++) {
      const progress = (y - 19) / 57;
      const halfZ = Math.round(10.6 - progress * 1.4);

      // Vertical spine conduit + stepped polarity emblem at y = 43..51 (+ for left, - for right)
      // plus upper/lower chevron bars at y = 34..37 and y = 55..58
      for (const zSign of [-1, 1]) {
        const zFace = cz + zSign * halfZ;
        const zIn = cz + zSign * (halfZ - 1);

        // 1) Central vertical rune channel
        const onSpine = y >= 28 && y <= 63 && y !== 41 && y !== 51;
        // 2) Distinct polarity symbol around y = 45..49
        const onPlusHoriz = isPos && y === 47;
        const onPlusVert = isPos && y >= 44 && y <= 50;
        const onMinusBar = !isPos && (y === 47 || y === 46);
        // 3) Upper & lower chevron accents
        const onChevron = (y === 34 || y === 35 || y === 57 || y === 58);

        for (let ox = -3; ox <= 3; ox++) {
          const x = runeMidX + ox;
          const isLit =
            (onSpine && Math.abs(ox) === 0) ||
            (onPlusVert && Math.abs(ox) === 0) ||
            (onPlusHoriz && Math.abs(ox) <= 2) ||
            (onMinusBar && Math.abs(ox) <= 3) ||
            (onChevron && Math.abs(ox) === 2);

          if (isLit) {
            clearV(x, y, zFace);
            const isCenter = (ox === 0 && (onPlusVert || onSpine)) || (onMinusBar && Math.abs(ox) <= 1);
            setV(x, y, zIn, isCenter ? runeCore : runeMid, MAT_RUNE);
            // Beveled dark-glow recess lip on outer face around non-core edges
            if (!isCenter && Math.abs(ox) >= 2) {
              setV(x, y, zFace, runeEdge, MAT_RUNE);
            }
          } else if (
            (y === 47 && Math.abs(ox) === 3 && isPos) ||
            ((y === 45 || y === 48) && Math.abs(ox) <= 3 && !isPos)
          ) {
            setV(x, y, zIn, recessCol, MAT_STONE);
          }
        }
      }
    }
  };
  carveAndInlayFrontBack(-1);
  carveAndInlayFrontBack(1);

  // Outer side face (-X and +X) vertical polarity coil channels
  for (const side of [-1, 1]) {
    const isPos = side === -1;
    const runeBright = isPos ? PAL.redAmber : PAL.blueCyan;
    const runeMid = isPos ? PAL.redRune : PAL.blueRune;
    for (let y = 27; y <= 63; y++) {
      if (y === 31 || y === 41 || y === 51 || y === 61) continue;
      const progress = (y - 19) / 57;
      const outerX = Math.round(16.4 - progress * 2.2);
      const xFace = cx + side * outerX;
      const xIn = cx + side * (outerX - 1);
      for (let oz = -1; oz <= 1; oz++) {
        clearV(xFace, y, cz + oz);
        setV(xIn, y, cz + oz, oz === 0 ? runeBright : runeMid, MAT_RUNE);
      }
    }
  }

  // Forged-bronze clamping collars & tension straps around each half-column (y = 20..22, 31, 41, 51, 61)
  const strapHeights = [20, 21, 31, 41, 51, 61, 68];
  for (const sy of strapHeights) {
    const progress = (sy - 19) / 57;
    const flare = sy <= 24 ? (24 - sy) * 0.42 : 0;
    const outerX = Math.round(16.4 + flare - progress * 2.2) + 1;
    const halfZ = Math.round(10.6 + flare * 0.6 - progress * 1.4) + 1;
    for (const side of [-1, 1]) {
      const xMin = side === -1 ? cx - outerX : cx + 5;
      const xMax = side === -1 ? cx - 5 : cx + outerX;
      for (let x = xMin; x <= xMax; x++) {
        for (let z = cz - halfZ; z <= cz + halfZ; z++) {
          const onPerim =
            x === xMin || x === xMax || z === cz - halfZ || z === cz + halfZ;
          if (!onPerim) continue;
          const isCorner = (x === xMin || x === xMax) && (z === cz - halfZ || z === cz + halfZ);
          const col = isCorner ? PAL.giltEdge : ((sy === 20 || sy === 68) ? PAL.bronzeBright : PAL.bronzeMid);
          setV(x, sy, z, col, MAT_METAL);
        }
      }
    }
  }

  // Outer shoulder flux-collector bronze horns atop each half-column (y = 70..83)
  for (const side of [-1, 1]) {
    const isPos = side === -1;
    const tipCol = isPos ? PAL.redFlare : PAL.blueFlare;
    stampSegment(
      [cx + side * 12.2, 70, cz],
      [cx + side * 15.2, 81.5, cz],
      (t) => 1.65 - t * 0.85,
      (_x, _y, _z, t) => (t > 0.78 ? tipCol : (t > 0.4 ? PAL.bronzeBright : PAL.bronzeDark)),
      (_x, _y, _z, t) => (t > 0.78 ? MAT_RUNE : MAT_METAL)
    );
  }

  // =========================================================================
  // 3. CENTRAL BRONZE LOCKING GIMBAL FRAME & TOP CAPSTAN FLIP-YOKE
  // =========================================================================
  // Lower central thrust bearing & spindle rising from turntable center (y = 18..31)
  for (let y = 18; y <= 31; y++) {
    const rMax = y <= 21 ? 4.4 : (y <= 24 ? 3.2 : 1.7);
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= rMax) {
          const col = y <= 21
            ? (r > 3.2 ? PAL.bronzeBright : PAL.bronzeDark)
            : (y <= 24 ? PAL.ironDark : PAL.bronzeMid);
          setV(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }

  // Twin vertical bronze locking cage rails framing the central cleft (z = cz ± 6.5, y = 21..71)
  for (const zSign of [-1, 1]) {
    stampSegment(
      [cx, 21, cz + zSign * 6.5],
      [cx, 71, cz + zSign * 6.5],
      1.1,
      (_x, y) => (y % 8 === 0 ? PAL.giltEdge : PAL.bronzeMid),
      MAT_METAL
    );
    // Horizontal cross-ties anchoring rails to both monolith inner faces at y = 26, 47, 67
    for (const ty of [26, 47, 67]) {
      stampSegment(
        [cx - 5.2, ty, cz + zSign * 6.5],
        [cx + 5.2, ty, cz + zSign * 6.5],
        0.95,
        (_x, _y, _z, t) => (Math.abs(t - 0.5) < 0.18 ? PAL.giltEdge : PAL.bronzeDark),
        MAT_METAL
      );
    }
  }

  // Upper arched bronze locking bridge spanning the twin half-columns (y = 68..78)
  for (let x = cx - 12; x <= cx + 12; x++) {
    const dx = Math.abs(x - cx);
    const archY = 76.5 - (dx * dx) * 0.042;
    for (let z = cz - 5; z <= cz + 5; z++) {
      const az = Math.abs(z - cz);
      if (az > 4.2 && dx > 4) continue;
      const yMin = Math.round(archY - 2.6);
      const yMax = Math.round(archY + 1.4);
      for (let y = yMin; y <= yMax; y++) {
        if (dx <= 4 && y < 69) continue; // Keep cleft ceiling crisp above prism
        const onTop = y === yMax || az >= 3;
        const col = onTop ? PAL.bronzeBright : (y === yMin ? PAL.bronzeShadow : PAL.bronzeMid);
        setV(x, y, z, col, MAT_METAL);
      }
    }
  }

  // Upper central spindle connecting prism apex to capstan yoke (y = 63..86)
  for (let y = 63; y <= 86; y++) {
    const rMax = (y >= 74 && y <= 78) ? 3.8 : (y >= 82 ? 2.8 : 1.7);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= rMax) {
          const col = (y >= 74 && y <= 78)
            ? (r > 2.6 ? PAL.giltEdge : PAL.bronzeMid)
            : (y >= 82 ? PAL.bronzeBright : PAL.ironDark);
          setV(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }

  // Top polarity-flip bronze capstan crossbar + red/blue indicator crystal finials (y = 83..91)
  stampSegment(
    [cx - 10, 84, cz],
    [cx + 10, 84, cz],
    1.25,
    (_x, _y, _z, t) => (Math.abs(t - 0.5) < 0.2 ? PAL.giltEdge : PAL.bronzeMid),
    MAT_METAL
  );
  // Left red / Right blue indicator finials on crossbar tips + central crown spire
  for (const side of [-1, 1]) {
    const isPos = side === -1;
    stampSegment(
      [cx + side * 10, 84, cz],
      [cx + side * 10, 89, cz],
      (t) => 1.5 - t * 0.8,
      (_x, _y, _z, t) => (isPos
        ? (t > 0.5 ? PAL.redAmber : PAL.redRune)
        : (t > 0.5 ? PAL.blueCyan : PAL.blueRune)),
      MAT_RUNE
    );
  }
  stampSegment(
    [cx, 85, cz],
    [cx, 91.5, cz],
    (t) => 2.1 - t * 1.45,
    (_x, _y, _z, t) => (t > 0.65 ? PAL.giltEdge : PAL.bronzeBright),
    MAT_METAL
  );

  // =========================================================================
  // 4. CENTRAL ROTATABLE BICOLOR FACETED PRISM CORE (split into kinetic child)
  // =========================================================================
  const prismCenterY = 47;
  const prismHalfH = 17;
  const CW = 17;
  const CH = 39;
  const CD = 17;
  const ccx = 8;
  const ccy = 19;
  const ccz = 8;
  const childGrid = grid(CW, CH, CD, VS);
  childGrid.materialKeys = [MAT_CRYSTAL];
  childGrid._matIndexByKey = new Map([[MAT_CRYSTAL, 1]]);
  const setC = (x, y, z, color, mat = MAT_CRYSTAL) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= CW || yi < 0 || yi >= CH || zi < 0 || zi >= CD) return;
    childGrid.set(xi, yi, zi, color, mat);
  };
  const stampChildSeg = (p0, p1, radiusFn, colorFn, matFn) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(2, Math.ceil(len * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn;
      const ri = Math.ceil(r + 0.25);
      for (let ox = -ri; ox <= ri; ox++) {
        for (let oy = -ri; oy <= ri; oy++) {
          for (let oz = -ri; oz <= ri; oz++) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const col = typeof colorFn === 'function' ? colorFn(px + ox, py + oy, pz + oz, t) : colorFn;
            const mat = typeof matFn === 'function' ? matFn(px + ox, py + oy, pz + oz, t) : matFn;
            setC(px + ox, py + oy, pz + oz, col, mat);
          }
        }
      }
    }
  };

  for (let dyAbs = -prismHalfH; dyAbs <= prismHalfH; dyAbs++) {
    const dy = Math.abs(dyAbs);
    const t = dy / prismHalfH; // 0 at equator -> 1 at tips
    const maxR = 4.4 * (1 - t * 0.72);
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Sharp diamond-octagonal faceted prism cross-section
        const facetD = (Math.abs(dx) + Math.abs(dz)) * 0.78;
        const chebD = Math.max(Math.abs(dx), Math.abs(dz));
        const d = Math.max(facetD, chebD * 0.92);
        if (d > maxR) continue;

        // Equatorial forged-bronze polarity-switch band (y = 45..49)
        if (dy <= 2 && d >= maxR - 1.15) {
          const col = dy === 0 ? PAL.giltEdge : PAL.bronzeDark;
          setC(ccx + dx, ccy + dyAbs, ccz + dz, col, MAT_METAL);
          continue;
        }

        // Split bicolor crystal: left = crimson-amber anode, right = cobalt-cyan cathode
        const isPos = dx < 0;
        const isNeutralSeam = dx === 0;
        const isInnerCore = d <= maxR * 0.52;

        if (isNeutralSeam && dy > 2) {
          // Neutral bronze spine dividing red and blue halves
          setC(ccx + dx, ccy + dyAbs, ccz + dz, dy % 3 === 0 ? PAL.giltEdge : PAL.bronzeShadow, MAT_METAL);
        } else if (isPos) {
          const col = isInnerCore
            ? (dy < 6 ? PAL.redHot : PAL.redAmber)
            : (d > maxR - 1.0 ? PAL.redCrystal : PAL.redFlare);
          setC(ccx + dx, ccy + dyAbs, ccz + dz, col, isInnerCore ? MAT_RUNE : MAT_CRYSTAL);
        } else {
          const col = isInnerCore
            ? (dy < 6 ? PAL.blueHot : PAL.blueCyan)
            : (d > maxR - 1.0 ? PAL.blueCrystal : PAL.blueFlare);
          setC(ccx + dx, ccy + dyAbs, ccz + dz, col, isInnerCore ? MAT_RUNE : MAT_CRYSTAL);
        }
      }
    }
  }

  // 4 equatorial bronze magnetic induction vanes on the prism switch band
  for (const [vx, vz] of [[0, 4.5], [0, -4.5], [3.6, 2.5], [-3.6, -2.5]]) {
    stampChildSeg(
      [ccx + vx * 0.65, ccy, ccz + vz * 0.65],
      [ccx + vx * 1.12, ccy, ccz + vz * 1.12],
      0.85,
      PAL.giltEdge,
      MAT_METAL
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  const handle = finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });

  return attachPrismCoreChild(
    handle,
    'polarity_prism_core',
    g,
    cx,
    prismCenterY,
    cz,
    childGrid,
    ccx,
    ccy,
    ccz,
    lod,
    ctx
  );
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
