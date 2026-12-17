/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_obsidian_winged_lion.js
 * Session 5 Phase 5 (Wave P5F27 / Seat neon02) standalone Part R relic module:
 * `c11_col_obsidian_winged_lion` (`pack_c11_music_arts_and_collectibles`).
 *
 * Polished Obsidian Winged Lion Figurine (黑曜飞狮像):
 * - Heavy stepped chamfered dark-basalt paperweight plinth grounded strictly
 *   flush at y = 0 (`matte_voxel`) with a recessed waist groove (`g.clear()`)
 *   and forged-gold inlaid trim bands and front crest plaque (`metallic_forged`).
 * - Regally posed, high-polish volcanic obsidian winged lion sculpture
 *   (`glazed_ceramic`) with taut planted forelegs, open ribcage under-arch
 *   (`g.clear()`), sinuous tufted tail, radiating layered mane, chiseled raised
 *   head with parted roaring jaws (`g.clear()`), and sweeping feathered wings
 *   with notched pinion tips.
 * - Twin crimson-gold garnet eyes (`emissive_glow`) nested inside forged-gold
 *   eye bezels (`metallic_forged`) beneath the sculpted obsidian brow ridge.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_obsidian_winged_lion';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 36;
const GRID_H = 44;
const GRID_D = 48;

const CX = 18;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黑曜飞狮像',
  nameEn: 'Polished Obsidian Winged Lion Figurine',
  category: 'relic',
  subCategory: 'sculpted_curio',
  voxelSizeMeters: VOXEL_SIZE,
  sculptureMaterial: 'polished_volcanic_obsidian',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'obsidian_lion_inspect',
      kind: 'inspect_curio',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.36 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'obsidian_lion_curio',
      kind: 'clue',
      socket: 'obsidian_lion_inspect',
      at: Object.freeze([0, 0.20, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Stamps an obsidian ellipsoid centered at (cx, cy, cz) with radii (rx, ry, rz).
 */
function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, pal, mat = 'glazed_ceramic') {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);

  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 > 1.0) continue;

        const isSpecular = ny > 0.45 && d2 > 0.62;
        const isVioletSheen = d2 > 0.72 && hash3(x, y, z) > 0.52;
        const p = isSpecular
          ? pal.obsHighlight
          : isVioletSheen
            ? pal.obsSheen
            : ny < -0.35
              ? pal.obsDeep
              : pal.obsCore;
        setSafe(g, x, y, z, p(x, y, z), mat);
      }
    }
  }
}

/**
 * Builds the stepped dark-basalt paperweight plinth strictly flush at y = 0,
 * accented with a recessed perimeter groove (`g.clear()`), forged-gold inlay
 * trim bands, and a front heraldic gold crest plaque.
 */
function buildPaperweightPlinth(g, pal) {
  for (let y = 0; y <= 6; y += 1) {
    const shrink = y <= 1 ? 0 : (y <= 4 ? 1 : 2);
    const xMin = 6 + shrink;
    const xMax = 30 - shrink;
    const zMin = 6 + shrink;
    const zMax = 42 - shrink;

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 3) continue;

        const isOuter = x === xMin || x === xMax || z === zMin || z === zMax || corner === 3;
        const p = y === 0
          ? pal.basaltDark
          : isOuter
            ? pal.basaltLight
            : pal.basaltMid;
        setSafe(g, x, y, z, p(x, y, z), 'matte_voxel');
      }
    }
  }

  // Carve recessed perimeter molding groove around y = 3 via g.clear()
  for (let x = 7; x <= 29; x += 1) {
    clearSafe(g, x, 3, 7);
    clearSafe(g, x, 3, 41);
  }
  for (let z = 7; z <= 41; z += 1) {
    clearSafe(g, 7, 3, z);
    clearSafe(g, 29, 3, z);
  }

  // Forged-gold inlaid trim bands at y = 2 & y = 5 around the plinth edges
  for (let x = 8; x <= 28; x += 1) {
    for (const [ty, tz] of [[2, 7], [2, 41], [5, 8], [5, 40]]) {
      const p = x % 4 === 0 ? pal.goldBright : pal.goldMid;
      setSafe(g, x, ty, tz, p(x, ty, tz), 'metallic_forged');
    }
  }
  for (let z = 9; z <= 39; z += 1) {
    for (const [ty, tx] of [[2, 7], [2, 29], [5, 8], [5, 28]]) {
      const p = z % 4 === 0 ? pal.goldBright : pal.goldMid;
      setSafe(g, tx, ty, z, p(tx, ty, z), 'metallic_forged');
    }
  }

  // Front gold-bronze heraldic nameplate on the front plinth bevel (z = 41..42, y = 2..4)
  for (let x = 14; x <= 22; x += 1) {
    for (let y = 2; y <= 4; y += 1) {
      const isBorder = x === 14 || x === 22 || y === 2 || y === 4;
      const p = isBorder ? pal.goldAged : (x === 18 && y === 3 ? pal.goldBright : pal.goldMid);
      setSafe(g, x, y, 41, p(x, y, 41), 'metallic_forged');
      if (y === 3 && x >= 15 && x <= 21) {
        setSafe(g, x, y, 42, pal.goldBright(x, y, 42), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the polished volcanic obsidian winged lion:
 * - Seated muscular hindquarters, arched ribcage, planted clawed forelegs,
 *   and sinuous tufted tail (`glazed_ceramic`).
 * - Layered radiating mane, proud raised head with parted roaring jaws
 *   (`g.clear()`), gold eye bezels (`metallic_forged`), and crimson-gold
 *   garnet eyes (`emissive_glow`).
 * - Twin sweeping feathered wings arching high behind the shoulders.
 */
function buildObsidianWingedLion(g, pal) {
  // 1. Seated muscular hindquarters & rear haunches (z = 12..21, y = 7..18)
  stampEllipsoid(g, CX, 12.5, 16.5, 5.8, 5.5, 5.8, pal);
  // Tucked left & right rear thighs and paws planted firmly at y = 7..10
  for (const side of [-1, 1]) {
    stampEllipsoid(g, CX + side * 4.8, 11.2, 16.5, 2.8, 4.2, 4.5, pal);
    stampEllipsoid(g, CX + side * 5.0, 8.2, 21.2, 2.2, 1.8, 3.0, pal);
  }

  // 2. Sculpted slender waist & broad proud chest rising forward (z = 19..29, y = 13..24)
  stampEllipsoid(g, CX, 15.8, 21.8, 4.4, 4.0, 4.2, pal);
  stampEllipsoid(g, CX, 19.5, 26.5, 5.6, 5.8, 5.2, pal);

  // Subtle gold heraldic chest medallion collar on front of chest
  for (let dx = -2; dx <= 2; dx += 1) {
    setSafe(g, CX + dx, 18, 31, pal.goldMid(CX + dx, 18, 31), 'metallic_forged');
  }
  setSafe(g, CX, 17, 32, pal.goldBright(CX, 17, 32), 'metallic_forged');

  // 3. Taut straight forelegs & clawed paws planted firmly at front plinth (y = 7..19, z = 28..36)
  for (const side of [-1, 1]) {
    const lx = CX + side * 3.8;
    // Upper forearm & leg column
    for (let y = 7; y <= 18; y += 1) {
      const zOff = y <= 10 ? 31.5 : 30.0 - (y - 10) * 0.25;
      const rLeg = y >= 15 ? 2.1 : 1.7;
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dx, dz) > rLeg) continue;
          const x = lx + dx;
          const z = Math.round(zOff + dz);
          const p = dz > 0 ? pal.obsHighlight : pal.obsCore;
          setSafe(g, x, y, z, p(x, y, z), 'glazed_ceramic');
        }
      }
    }
    // Broad sculpted clawed forepaw resting flush on y = 7..9
    stampEllipsoid(g, lx, 8.2, 34.0, 2.3, 1.7, 3.1, pal);
    // Tiny gilded claw tips at front of paw
    for (let cx = -1; cx <= 1; cx += 1) {
      setSafe(g, lx + cx, 7, 37, pal.goldAged(lx + cx, 7, 37), 'metallic_forged');
    }
  }

  // Open under-belly arch between forelegs and haunches cleanly via g.clear()
  for (let x = CX - 2; x <= CX + 2; x += 1) {
    for (let y = 7; y <= 11; y += 1) {
      for (let z = 23; z <= 32; z += 1) {
        clearSafe(g, x, y, z);
      }
    }
  }

  // 4. Sinuous obsidian tail sweeping from rear haunch around the right flank and curling up
  const tailPts = [
    [CX, 12, 11],
    [CX + 3, 10, 10],
    [CX + 6, 9, 11],
    [CX + 8, 9, 14],
    [CX + 9, 10, 18],
    [CX + 9, 12, 21],
    [CX + 8, 15, 22],
    [CX + 7, 17, 21],
  ];
  for (let i = 0; i < tailPts.length - 1; i += 1) {
    const [x0, y0, z0] = tailPts[i];
    const [x1, y1, z1] = tailPts[i + 1];
    const steps = 4;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const tx = Math.round(x0 + (x1 - x0) * t);
      const ty = Math.round(y0 + (y1 - y0) * t);
      const tz = Math.round(z0 + (z1 - z0) * t);
      setSafe(g, tx, ty, tz, pal.obsSheen(tx, ty, tz), 'glazed_ceramic');
      setSafe(g, tx, ty + 1, tz, pal.obsCore(tx, ty + 1, tz), 'glazed_ceramic');
    }
  }
  // Sculpted obsidian tail tuft
  stampEllipsoid(g, CX + 7, 18, 21, 1.5, 1.8, 1.5, pal);

  // 5. Layered radiating obsidian mane framing the proud raised neck & head
  stampEllipsoid(g, CX, 25.5, 28.5, 6.2, 6.2, 5.4, pal);
  // Sculpted radial mane ridge spikes around the perimeter
  for (let a = 0; a < 10; a += 1) {
    const ang = (a / 10) * Math.PI * 2;
    const mx = Math.round(CX + Math.cos(ang) * 6.0);
    const my = Math.round(25.5 + Math.sin(ang) * 5.8);
    const mz = 28;
    setSafe(g, mx, my, mz, pal.obsHighlight(mx, my, mz), 'glazed_ceramic');
    setSafe(g, mx, my, mz - 1, pal.obsSheen(mx, my, mz - 1), 'glazed_ceramic');
  }

  // 6. Proud raised lion head, chiseled snout, brow ridge, ears & parted roaring jaws
  stampEllipsoid(g, CX, 28.8, 31.8, 4.0, 4.0, 4.4, pal);
  // Snout muzzle extending toward +Z
  stampEllipsoid(g, CX, 27.6, 35.4, 2.7, 2.4, 2.5, pal);
  // Pointed obsidian ears
  for (const side of [-1, 1]) {
    setSafe(g, CX + side * 3, 33, 30, pal.obsHighlight(CX + side * 3, 33, 30), 'glazed_ceramic');
    setSafe(g, CX + side * 3, 34, 30, pal.obsSheen(CX + side * 3, 34, 30), 'glazed_ceramic');
  }
  // Carve roaring mouth cleft via g.clear()
  for (let dx = -1; dx <= 1; dx += 1) {
    clearSafe(g, CX + dx, 26, 36);
    clearSafe(g, CX + dx, 26, 37);
  }
  // Gold fangs glinting subtly at corners of the open jaw
  setSafe(g, CX - 1, 27, 36, pal.goldBright(CX - 1, 27, 36), 'metallic_forged');
  setSafe(g, CX + 1, 27, 36, pal.goldBright(CX + 1, 27, 36), 'metallic_forged');

  // 7. Forged-gold eye bezels & twin crimson-gold garnet eyes (`emissive_glow`)
  for (const side of [-1, 1]) {
    const ex = CX + side * 2;
    const ey = 30;
    const ez = 35;
    // Gold setting ring around each eye
    setSafe(g, ex + side, ey, ez, pal.goldMid(ex + side, ey, ez), 'metallic_forged');
    setSafe(g, ex, ey + 1, ez, pal.goldAged(ex, ey + 1, ez), 'metallic_forged');
    setSafe(g, ex, ey - 1, ez, pal.goldMid(ex, ey - 1, ez), 'metallic_forged');
    // Glowing crimson-gold garnet gem eye
    setSafe(g, ex, ey, ez, pal.garnetCore(ex, ey, ez), 'emissive_glow');
    setSafe(g, ex, ey, ez + 1, pal.garnetGold(ex, ey, ez + 1), 'emissive_glow');
  }

  // 8. Twin sweeping feathered obsidian wings arching high and back from the shoulders
  for (const side of [-1, 1]) {
    // Wing span parameter u in [0..16] (outward & upward), chord v in [0..14] (sweeping back)
    for (let u = 0; u <= 15; u += 1) {
      const tU = u / 15;
      // Wing arch rises high above the head up to y = 42 and flares outward to x = CX +- 15
      const baseX = CX + side * (4.2 + tU * 10.6);
      const archY = 21.5 + tU * 18.5 + Math.sin(tU * Math.PI) * 3.0;
      const baseZ = 25.0 - tU * 10.5;

      const chordLen = Math.round(7 + Math.sin(tU * Math.PI * 0.85) * 6.5);
      for (let v = 0; v <= chordLen; v += 1) {
        const tV = v / Math.max(1, chordLen);
        const wx = Math.round(baseX - side * tV * 1.4);
        const wy = Math.round(archY - tV * 7.8);
        const wz = Math.round(baseZ - tV * 6.2);

        // Stepped primary feather notches along trailing edge
        const isTrailingTip = v >= chordLen - 1;
        if (isTrailingTip && (u % 3 === 1)) continue;

        const isLeadingEdge = v <= 1;
        const isFeatherRidge = (u % 3 === 0) && v > 1;
        const pWing = isLeadingEdge
          ? pal.obsHighlight
          : isFeatherRidge
            ? pal.obsSheen
            : pal.obsCore;

        setSafe(g, wx, wy, wz, pWing(wx, wy, wz), 'glazed_ceramic');
        // Give the wing sculpted thickness (2 voxels thick near leading edge & mid-chord)
        if (v <= chordLen - 3) {
          setSafe(g, wx, wy, wz + 1, pal.obsDeep(wx, wy, wz + 1), 'glazed_ceramic');
        }
      }
    }

    // Subtle forged-gold wing-shoulder clasp accent
    setSafe(g, CX + side * 5, 22, 25, pal.goldMid(CX + side * 5, 22, 25), 'metallic_forged');
    setSafe(g, CX + side * 6, 23, 24, pal.goldBright(CX + side * 6, 23, 24), 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    basaltDark: paint('plaster', 0x1e2026),
    basaltMid: paint('plaster', 0x2e323b),
    basaltLight: paint('plaster', 0x454a57),

    goldAged: paint('metal', 0x8a6420),
    goldMid: paint('metal', 0xc29234),
    goldBright: paint('metal', 0xf0c654),

    obsDeep: paint('glaze', 0x101118),
    obsCore: paint('glaze', 0x1a1c26),
    obsSheen: paint('glaze', 0x2b2d40),
    obsHighlight: paint('glaze', 0x464b66),

    garnetCore: paint('glaze', 0xe81c2e),
    garnetGold: paint('glaze', 0xff7b29),
  };

  buildPaperweightPlinth(g, pal);
  buildObsidianWingedLion(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.128, y: 0, z: -0.152 }),
  max: Object.freeze({ x: 0.128, y: 0.344, z: 0.152 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '黑曜飞狮像',
  nameEn: 'Polished Obsidian Winged Lion Figurine',
  lore: '整块火山黑曜石精雕抛光而成的昂首翼狮镇纸雕像，稳坐于嵌金玄武岩阶梯底座之上，双翼层翎向后昂扬展开，赤金眼框内嵌着灼灼流光的石榴石双目。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'obsidian', 'winged_lion', 'paperweight', 'garnet']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 20000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
