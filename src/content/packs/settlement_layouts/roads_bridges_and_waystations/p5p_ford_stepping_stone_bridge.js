/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_ford_stepping_stone_bridge.js
 * Phase 5 Wave P5A33 Craft - c10_rdw_ford_stepping_stone_bridge (浅滩汀步石桥 / Ford Stepping Stone Bridge).
 * High-precision hard-surface micro-voxel road & ford crossing sculpted at 0.04m grain:
 * multi-toned riverbed cobblestone and shingle-gravel ford base (strictly pure solid voxels,
 * pure solid hard-surface micro-voxels), supporting five staggered heavy blue-grey granite
 * stepping slabs with foot-worn smooth tops, anti-slip chisel tread grooves, recessed side wedge
 * notches (`g.clear()`), and dark-to-silt waterline stain bands, flanked at both banks by paired
 * chamfered granite guard bollards fitted with hollowed forged-iron guide rings (`metallic_forged`
 * + `g.clear()`), grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_ford_stepping_stone_bridge';
export const id = entryId;

const VS = 0.04; // 4cm per voxel
const DIM_X = 96;
const DIM_Y = 30;
const DIM_Z = 44;

const CX = 48;
const CZ = 22;

const SIZE_M = Object.freeze([3.6, 1.04, 1.4]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ford_gauge_inspect',
      kind: 'clue',
      socket: 'inspect_west_bollard',
      at: Object.freeze([-1.56, 0.72, 0.44]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'road_bridge',
  style: 'ford_stepping_stones',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_west_bollard',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.56, y: 0, z: 1.15 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -1.56, y: 0, z: 0.82 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.56, y: 0, z: 1.25 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Riverbed shingle gravel & smooth river cobbles (river_cobble)
  gravelDeep: 0x3b3834,
  gravelWet: 0x4f4c47,
  gravelWarm: 0x6e6559,
  pebbleSlate: 0x5d646b,
  pebbleTan: 0x8f8270,
  cobblePale: 0xb0a798,

  // Waterline mineral stain & dried silt gradient on lower granite flanks (stone_wet)
  stainAbyss: 0x262d33,
  stainWet: 0x39444d,
  siltBand: 0x6e6c63,

  // Blue-grey granite stepping slabs & end guard bollards (stone_cobble)
  graniteDeep: 0x47525e,
  graniteDark: 0x5c6978,
  graniteMid: 0x768494,
  graniteLight: 0x94a3b3,
  graniteTop: 0xb0bec9,
  granitePolished: 0xcbd6de,

  // Forged-iron bollard guide rings & anchor plates (metallic_forged)
  ironDark: 0x292d33,
  ironSteel: 0x5a6370,
  ironHighlight: 0x94a1b2,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'stone_cobble') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Shallow-ford riverbed cobblestone & shingle gravel base (y = 0..4),
 * with raised bank shoulders at both ends and smooth river cobbles scattered across the bed.
 */
function buildCobblestoneFordBed(g) {
  for (let x = 3; x <= 92; x++) {
    const endDist = Math.min(x - 3, 92 - x);
    const isBankEnd = endDist < 12;
    const bankLift = isBankEnd ? (12 - endDist) * 0.22 : 0;

    for (let z = 4; z <= 39; z++) {
      const dz = Math.abs(z - CZ);
      const edgeWave = Math.sin(x * 0.21) * 1.8 + Math.cos(x * 0.43) * 0.9;
      if (dz > 15.5 + edgeWave) continue;

      const edgeTaper = dz > 12 ? (15.5 + edgeWave - dz) / 3.5 : 1.0;
      const n = hash3(x, 1, z);
      // Slight cobble bumps across the riverbed
      const cobbleBump = n > 0.78 ? 1 : 0;
      const topY = Math.max(1, Math.round((2.0 + bankLift) * Math.min(1, edgeTaper) + cobbleBump));

      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === 0) {
          col = PAL.gravelDeep;
        } else if (y === topY) {
          const r = hash3(x * 2, y + 7, z * 2);
          if (cobbleBump > 0) {
            col = r > 0.6 ? PAL.cobblePale : r > 0.28 ? PAL.pebbleTan : PAL.pebbleSlate;
          } else {
            col = r > 0.68 ? PAL.pebbleTan : r > 0.36 ? PAL.gravelWarm : PAL.gravelWet;
          }
        } else {
          col = (x + z) % 3 === 0 ? PAL.gravelDeep : PAL.gravelWet;
        }
        setMat(g, x, y, z, col, 'stone_cobble');
      }
    }
  }

  // Sculpted smooth rounded river boulders wedged around the base of the ford channels
  const cobbles = [
    [12, 13], [26, 29], [40, 14], [55, 30], [70, 14], [83, 28],
    [25, 13], [48, 32], [63, 12], [79, 13],
  ];
  for (let i = 0; i < cobbles.length; i++) {
    const [cx, cz] = cobbles[i];
    const rx = 2.4 + (i % 2) * 0.6;
    const rz = 2.0 + ((i + 1) % 2) * 0.5;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        for (let y = 2; y <= 5; y++) {
          const d = Math.hypot(dx / rx, (y - 2.2) / 2.6, dz / rz);
          if (d > 1.0) continue;
          const col = y >= 4
            ? (i % 2 === 0 ? PAL.cobblePale : PAL.pebbleTan)
            : y === 3
              ? PAL.pebbleSlate
              : PAL.gravelWet;
          setMat(g, cx + dx, y, cz + dz, col, 'river_cobble');
        }
      }
    }
  }
}

/**
 * Five staggered heavy blue-grey granite stepping stones (y = 2..12) with:
 * - Foot-worn smooth top treads and chiseled anti-slip grooves
 * - Recessed side anti-slip wedge notches (g.clear())
 * - Distinct dark wet-slate -> mineral silt -> dry blue-grey granite waterline gradient
 */
function buildFiveSteppingStones(g) {
  const stones = [
    { cx: 19, cz: CZ - 2, hx: 5.5, hz: 7.4, topY: 12 },
    { cx: 33, cz: CZ + 2, hx: 5.4, hz: 7.6, topY: 12 },
    { cx: 48, cz: CZ - 1, hx: 5.8, hz: 7.8, topY: 13 },
    { cx: 63, cz: CZ + 2, hx: 5.4, hz: 7.5, topY: 12 },
    { cx: 77, cz: CZ - 2, hx: 5.5, hz: 7.4, topY: 12 },
  ];

  for (let si = 0; si < stones.length; si++) {
    const st = stones[si];
    for (let y = 2; y <= st.topY; y++) {
      // Subtle wider base footing tapering slightly up to a crisp chamfered walking top
      const baseFlare = y <= 5 ? 0.6 : 0;
      const topBevel = y === st.topY ? 0.7 : 0;
      const hx = st.hx + baseFlare - topBevel;
      const hz = st.hz + baseFlare - topBevel;
      const cham = 2.4;

      for (let dx = -7; dx <= 7; dx++) {
        for (let dz = -9; dz <= 9; dz++) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          if (ax > hx || az > hz) continue;
          if (ax + az > hx + hz - cham) continue;

          const x = st.cx + dx;
          const z = st.cz + dz;
          const n = hash3(x, y, z);

          // Foot-worn smooth top tread with chiseled anti-slip cross grooves
          if (y === st.topY) {
            const isTreadGroove = (dx === -2 || dx === 2) && az <= hz - 1.5;
            const isWearCenter = ax <= 2.6 && az <= 4.2;
            const col = isTreadGroove
              ? PAL.graniteDark
              : isWearCenter
                ? PAL.granitePolished
                : n > 0.55
                  ? PAL.graniteTop
                  : PAL.graniteLight;
            setMat(g, x, y, z, col, 'stone_cobble');
            continue;
          }

          // Vertical waterline stain & silt gradient along the granite flanks
          let col;
          if (y <= 5) {
            col = n > 0.55 ? PAL.stainWet : PAL.stainAbyss;
          } else if (y === 6 || y === 7) {
            col = n > 0.45 ? PAL.siltBand : PAL.stainWet;
          } else if (y <= 9) {
            col = n > 0.6 ? PAL.graniteMid : PAL.graniteDark;
          } else {
            col = n > 0.62 ? PAL.graniteLight : n > 0.2 ? PAL.graniteMid : PAL.graniteDeep;
          }
          setMat(g, x, y, z, col, 'stone_cobble');
        }
      }
    }

    // Carve vertical anti-slip & flood-wedge chisel slots along the front (+Z) & rear (-Z) stone flanks via g.clear()
    for (const notchX of [st.cx - 2, st.cx + 2]) {
      for (let y = 7; y <= st.topY - 1; y++) {
        clearAt(g, notchX, y, Math.round(st.cz + st.hz));
        clearAt(g, notchX, y, Math.round(st.cz - st.hz));
      }
    }
  }
}

/**
 * Four low chiseled granite guard bollards flanking both ends of the ford crossing (y = 2..24),
 * with flood-level gauge notches and hollowed forged-iron guide rings (metallic_forged + g.clear()).
 */
function buildEndGuardBollards(g) {
  const bollards = [
    { x: 8, z: CZ - 11, hasRing: false },
    { x: 8, z: CZ + 11, hasRing: true },
    { x: 87, z: CZ - 11, hasRing: false },
    { x: 87, z: CZ + 11, hasRing: true },
  ];

  for (const b of bollards) {
    // Chamfered octagonal granite bollard shaft (y = 2..22) + domed cap (y = 23..25)
    for (let y = 2; y <= 25; y++) {
      const r = y <= 5 ? 3.8 : y <= 21 ? 3.2 : y === 22 ? 2.9 : y === 23 ? 2.4 : y === 24 ? 1.8 : 1.1;
      const cham = r * 1.48;
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          if (ax > r || az > r || ax + az > cham) continue;

          // Carved horizontal flood-level gauge groove on mid-shaft (y = 14)
          if (y === 14 && (ax >= r - 0.5 || az >= r - 0.5)) {
            setMat(g, b.x + dx, y, b.z + dz, PAL.stainAbyss, 'stone_wet');
            continue;
          }

          const n = hash3(b.x + dx, y, b.z + dz);
          let col;
          if (y <= 5) col = n > 0.5 ? PAL.stainWet : PAL.stainAbyss;
          else if (y === 6 || y === 7) col = PAL.siltBand;
          else if (y >= 22) col = n > 0.5 ? PAL.granitePolished : PAL.graniteTop;
          else col = n > 0.65 ? PAL.graniteLight : n > 0.25 ? PAL.graniteMid : PAL.graniteDark;

          setMat(g, b.x + dx, y, b.z + dz, col, 'stone_moss');
        }
      }
    }

    // Forged-iron guide-rope ring mounted on the inner face of the two front bollards (hollowed via g.clear())
    if (b.hasRing) {
      const dirX = b.x < CX ? 1 : -1;
      const rx = b.x + dirX * 4;
      const ry = 17;
      // Iron mounting boss
      setMat(g, b.x + dirX * 3, ry + 2, b.z, PAL.ironHighlight, 'metallic_forged');
      setMat(g, rx, ry + 2, b.z, PAL.ironSteel, 'metallic_forged');
      // Circular hanging iron ring (hollow center cleared via g.clear())
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dy, dz);
          if (d > 2.3) continue;
          if (d < 1.05) {
            clearAt(g, rx, ry + dy, b.z + dz);
          } else {
            const col = dy > 0 ? PAL.ironHighlight : dy < 0 ? PAL.ironDark : PAL.ironSteel;
            setMat(g, rx, ry + dy, b.z + dz, col, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildCobblestoneFordBed(g);
  buildFiveSteppingStones(g);
  buildEndGuardBollards(g);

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
  name: '浅滩汀步石桥',
  nameEn: 'Ford Stepping Stone Bridge',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
