/**
 * @file src/content/packs/relics_artifacts/p5r_a_otherworld_pocket_chronometer.js
 * Session 5 Phase 5 (Wave P5F29 / Seat neon02) standalone Part R relic module:
 * `c2_relic_a_otherworld_pocket_chronometer` (`pack_c2_relics_artifacts_curios`).
 *
 * Otherworld Hero Stopped Pocket Chronometer (异界勇者停摆怀表遗物):
 * - Stepped molded dark-walnut display stand grounded strictly flush at y = 0
 *   (`wood_walnut`), carved with horizontal molding grooves (`g.clear()`) and an
 *   inclined backrest cradle hollowed into a deep crimson velvet recess (`g.clear()`).
 * - Octagonal forged-brass pocket chronometer (`metallic_forged`) reclining inside
 *   the velvet cradle, featuring carved chronometric inscription grooves around its
 *   beveled flank, a 12-o'clock fluted winding crown and bow ring, and a draped
 *   gold fob chain cascading down to a T-bar clasp and octagonal compass charm.
 * - Lustrous ivory-enamel dial (`glazed_ceramic`) with dark cardinal chapter ticks
 *   and a recessed sub-seconds ring, beneath blued-steel and gilt hands frozen
 *   strictly at 11:59 (`metallic_forged`) and a domed watch crystal (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_a_otherworld_pocket_chronometer';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 38;
const GRID_D = 42;

const CX = 25;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '异界勇者停摆怀表遗物',
  nameEn: 'Otherworld Hero Stopped Pocket Chronometer',
  category: 'relic',
  subCategory: 'otherworld_chronometer_relic',
  voxelSizeMeters: VOXEL_SIZE,
  stoppedTime: '11:59',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'chronometer_relic_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.28 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'otherworld_chronometer_clue',
      kind: 'clue',
      socket: 'chronometer_relic_inspect',
      at: Object.freeze([-0.01, 0.11, 0.03]),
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

function octDist(dx, dy) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  return Math.max(ax, ay, (ax + ay) * 0.70710678);
}

/**
 * Builds the stepped molded dark-walnut chronometer stand strictly flush at y = 0,
 * with horizontal molding grooves (`g.clear()`), an inclined walnut cradle hollowed
 * into a deep crimson velvet recess, and a front riveted brass relic nameplate.
 */
function buildWalnutStandAndVelvetCradle(g, pal) {
  // 1. Stepped chamfered dark-walnut pedestal base (y = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const shrink = y <= 1 ? 0 : (y <= 3 ? 2 : 3);
    const xMin = 4 + shrink;
    const xMax = 49 - shrink;
    const zMin = 6 + shrink;
    const zMax = 36 - shrink;

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 3) continue;
        const isTrim = x === xMin || x === xMax || z === zMin || z === zMax || corner === 3;
        const p = y === 0
          ? pal.walnutDark
          : isTrim
            ? pal.walnutHighlight
            : pal.walnutMid;
        setSafe(g, x, y, z, p(x, y, z), 'wood_walnut');
      }
    }
  }

  // Horizontal decorative molding groove around step y = 2 via g.clear()
  for (let x = 7; x <= 46; x += 1) {
    clearSafe(g, x, 2, 8);
    clearSafe(g, x, 2, 34);
  }
  for (let z = 9; z <= 33; z += 1) {
    clearSafe(g, 6, 2, z);
    clearSafe(g, 47, 2, z);
  }

  // Front beveled forged-brass museum relic nameplate (x = 18..34, y = 1..3, z = 35..36)
  for (let x = 18; x <= 34; x += 1) {
    for (let y = 1; y <= 3; y += 1) {
      const isBorder = x === 18 || x === 34 || y === 1 || y === 3;
      const isRivet = (x === 19 || x === 33) && y === 2;
      const isScript = y === 2 && x >= 21 && x <= 31 && x % 2 === 1;
      const p = isRivet
        ? pal.goldBright
        : isBorder
          ? pal.brassAged
          : isScript
            ? pal.walnutDark
            : pal.brassBright;
      setSafe(g, x, y, 35, p(x, y, 35), 'metallic_forged');
      if (y === 2 && x >= 19 && x <= 33) {
        setSafe(g, x, y, 36, (isRivet ? pal.goldBright : pal.brassMid)(x, y, 36), 'metallic_forged');
      }
    }
  }

  // 2. Inclined molded walnut cradle block supporting the watch at ~54 deg (y = 6..26)
  // Front sloped face plane: zFront(y) = 28 - (y - 6) * 0.72
  for (let y = 6; y <= 26; y += 1) {
    const zFront = Math.round(28 - (y - 6) * 0.72);
    const zBack = Math.max(9, zFront - 8);
    const halfW = y >= 24 ? 12 - (y - 24) : 13;

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = CX + dx;
      const isSide = Math.abs(dx) >= halfW - 1 || y === 26;
      for (let z = zBack; z <= zFront; z += 1) {
        const isBack = z === zBack;
        const p = isSide || isBack ? pal.walnutHighlight : pal.walnutMid;
        setSafe(g, x, y, z, p(x, y, z), 'wood_walnut');
      }
    }
  }

  // 3. Carve deep crimson velvet cushion recess into the inclined walnut face via g.clear()
  //    then line its recessed floor and raised rim cushion with lush crimson velvet.
  for (let y = 7; y <= 25; y += 1) {
    const zFront = Math.round(28 - (y - 6) * 0.72);
    const ly = y - 16;
    for (let dx = -11; dx <= 11; dx += 1) {
      const od = octDist(dx, ly * 1.15);
      if (od > 11.4) continue;
      const x = CX + dx;

      if (od <= 10.2) {
        // Hollow out the front 2 voxels of the walnut block for the recessed velvet cradle
        clearSafe(g, x, y, zFront);
        clearSafe(g, x, y, zFront - 1);
        // Line the recessed floor (zFront - 2) with plush deep crimson velvet
        const h = hash3(x, y, zFront - 2);
        const pVel = h > 0.65 ? pal.velvetHighlight : (h < 0.25 ? pal.velvetDeep : pal.velvetCrimson);
        setSafe(g, x, y, zFront - 2, pVel(x, y, zFront - 2), 'cloth_velvet');
      } else {
        // Beveled velvet-trimmed inner bezel lip around the recess
        setSafe(g, x, y, zFront, pal.velvetDeep(x, y, zFront), 'cloth_velvet');
        setSafe(g, x, y, zFront - 1, pal.velvetCrimson(x, y, zFront - 1), 'cloth_velvet');
      }
    }
  }
}

/**
 * Sculpts the reclining octagonal forged-brass pocket chronometer nestled in the
 * velvet cradle: beveled engraved brass case (`g.clear()` inscription grooves),
 * ivory-enamel dial (`glazed_ceramic`), blued-steel hands frozen strictly at 11:59,
 * domed crystal lens (`translucent_crystal`), 12-o'clock fluted crown & bow ring,
 * and draped forged-gold fob chain cascading down to a T-bar clasp and charm.
 */
function buildOctagonalChronometerAndChain(g, pal) {
  // Watch local tilted plane:
  // Center of watch back sits at (CX, cy0 = 16, cz0 = 20.5)
  // Tilted ~54 deg back from horizontal so face normal is (0, ny = 0.588, nz = 0.809),
  // and "12 o'clock" (up along the dial face) is (0, uy = 0.809, uz = -0.588).
  const cy0 = 16.2;
  const cz0 = 20.2;
  const ny = 0.588;
  const nz = 0.809;
  const uy = 0.809;
  const uz = -0.588;

  // Helper to convert watch-local (u = right, v = up toward 12 o'clock, w = out from back) to grid (x,y,z)
  function toGrid(u, v, w) {
    return [
      Math.round(CX + u),
      Math.round(cy0 + v * uy + w * ny),
      Math.round(cz0 + v * uz + w * nz),
    ];
  }

  // 1. Solid octagonal forged-brass chronometer case (w = 0..4, rOct <= 10.2)
  for (let w = 0; w <= 4; w += 1) {
    const rCase = w === 0 ? 9.2 : (w === 4 ? 9.8 : 10.3);
    for (let u = -11; u <= 11; u += 1) {
      for (let v = -11; v <= 11; v += 1) {
        const od = octDist(u, v);
        if (od > rCase) continue;
        const [gx, gy, gz] = toGrid(u, v, w);

        // Carve recessed chronometric inscription grooves along the outer brass flank (w = 2)
        const isFlankEdge = w === 2 && od > rCase - 1.15;
        const isInscriptionTick = isFlankEdge && ((Math.round(u + v) % 3) === 0);
        if (isInscriptionTick) {
          clearSafe(g, gx, gy, gz);
          continue;
        }

        const isBezel = w === 4 && od >= 8.2;
        const p = isBezel
          ? pal.goldBright
          : w === 3
            ? pal.brassBright
            : od > rCase - 1.2
              ? pal.brassAged
              : pal.brassMid;
        setSafe(g, gx, gy, gz, p(gx, gy, gz), 'metallic_forged');
      }
    }
  }

  // 2. Hollow interior dial chamber at w = 3..4 via g.clear()
  for (let w = 3; w <= 4; w += 1) {
    for (let u = -9; u <= 9; u += 1) {
      for (let v = -9; v <= 9; v += 1) {
        if (octDist(u, v) <= 8.1) {
          const [gx, gy, gz] = toGrid(u, v, w);
          clearSafe(g, gx, gy, gz);
        }
      }
    }
  }

  // 3. Lustrous ivory-porcelain enamel dial (`glazed_ceramic`) at w = 2.6..3.0
  for (let u = -8; u <= 8; u += 1) {
    for (let v = -8; v <= 8; v += 1) {
      const od = octDist(u, v);
      if (od > 8.1) continue;
      const [gx, gy, gz] = toGrid(u, v, 3);

      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      const onChapter = r >= 6.4 && r <= 7.6;
      const tickErr = Math.abs(Math.sin(ang * 6));
      const isXII = Math.abs(u) <= 1 && v >= 6 && v <= 7;
      const isSubDial = Math.abs(Math.hypot(u, v + 3.8) - 1.9) <= 0.45;

      let p = pal.enamelIvory;
      if (isXII || (onChapter && tickErr < 0.18)) {
        p = pal.enamelInk;
      } else if (isSubDial) {
        p = pal.enamelSubdial;
      } else if (od >= 7.6) {
        p = pal.enamelCream;
      }
      setSafe(g, gx, gy, gz, p(gx, gy, gz), 'glazed_ceramic');
    }
  }

  // 4. Blued-steel & gilt chronometer hands frozen strictly at 11:59 (w = 3.8)
  // Center gilded pinion boss
  {
    const [px, py, pz] = toGrid(0, 0, 4);
    setSafe(g, px, py, pz, pal.goldBright(px, py, pz), 'metallic_forged');
  }
  // Hour hand: shorter, thicker, angled slightly left of 12 o'clock (~11:58)
  for (let s = 1; s <= 5; s += 1) {
    const hu = -s * 0.12;
    const hv = s * 0.99;
    const [hx, hy, hz] = toGrid(hu, hv, 4);
    setSafe(g, hx, hy, hz, pal.bluedSteel(hx, hy, hz), 'metallic_forged');
  }
  // Minute hand: longer, slender, pointing sharply to 59 minutes (-6 deg from XII -> u = -0.105*s, v = 0.994*s, shifted slightly left at tip)
  for (let s = 1; s <= 7; s += 1) {
    const mu = -s * 0.22;
    const mv = s * 0.97;
    const [mx, my, mz] = toGrid(mu, mv, 4);
    setSafe(g, mx, my, mz, pal.bluedSteel(mx, my, mz), 'metallic_forged');
  }
  // Tiny sub-seconds needle frozen at 59s inside lower sub-dial
  {
    const [sx, sy, sz] = toGrid(-0.5, -2.8, 4);
    setSafe(g, sx, sy, sz, pal.goldBright(sx, sy, sz), 'metallic_forged');
  }

  // 5. Clear domed watch crystal (`translucent_crystal`) capping the dial (w = 4.9..5.6)
  for (let u = -8; u <= 8; u += 1) {
    for (let v = -8; v <= 8; v += 1) {
      const od = octDist(u, v);
      if (od > 8.2) continue;
      const domeW = od <= 4.6 ? 5.6 : 4.9;
      const [gx, gy, gz] = toGrid(u, v, domeW);
      const p = domeW > 5.2 ? pal.crystalBright : pal.crystalTint;
      setSafe(g, gx, gy, gz, p(gx, gy, gz), 'translucent_crystal');
    }
  }

  // 6. 12-o'clock pendant neck, fluted winding crown & arched brass bow ring (v = 10..16)
  for (let v = 10; v <= 12; v += 1) {
    for (let u = -1; u <= 1; u += 1) {
      for (let w = 1; w <= 3; w += 1) {
        const [gx, gy, gz] = toGrid(u, v, w);
        setSafe(g, gx, gy, gz, pal.brassMid(gx, gy, gz), 'metallic_forged');
      }
    }
  }
  // Fluted round winding crown knob (v = 12..14)
  for (let u = -2; u <= 2; u += 1) {
    for (let w = 1; w <= 3; w += 1) {
      if (Math.abs(u) === 2 && (w === 1 || w === 3)) continue;
      const [gx, gy, gz] = toGrid(u, 13, w);
      const p = (u + w) % 2 === 0 ? pal.goldBright : pal.brassAged;
      setSafe(g, gx, gy, gz, p(gx, gy, gz), 'metallic_forged');
    }
  }
  // Arched brass bow ring rising above the crown (v = 13..17)
  const bowArc = [
    [-2, 13], [-3, 14], [-3, 15], [-2, 16], [-1, 17],
    [0, 17], [1, 17], [2, 16], [3, 15], [3, 14], [2, 13],
  ];
  for (const [bu, bv] of bowArc) {
    const [gx, gy, gz] = toGrid(bu, bv, 2);
    setSafe(g, gx, gy, gz, pal.goldBright(gx, gy, gz), 'metallic_forged');
  }

  // 7. Draped forged-gold fob chain cascading from the top bow down the right flank
  //    onto the stepped walnut base, ending in a T-bar clasp & octagonal compass charm
  const [bowStartX, bowStartY, bowStartZ] = toGrid(3, 15, 2);
  const chainWaypoints = [
    [bowStartX, bowStartY, bowStartZ],
    [CX + 9, 27, 13],
    [CX + 13, 23, 14],
    [CX + 15, 17, 16],
    [CX + 16, 11, 19],
    [CX + 16, 6, 22],
    [CX + 17, 6, 26],
    [CX + 14, 6, 30],
    [CX + 10, 6, 31],
  ];

  for (let i = 0; i < chainWaypoints.length - 1; i += 1) {
    const [x0, y0, z0] = chainWaypoints[i];
    const [x1, y1, z1] = chainWaypoints[i + 1];
    const steps = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const lx = Math.round(x0 + (x1 - x0) * t);
      const ly = Math.round(y0 + (y1 - y0) * t);
      const lz = Math.round(z0 + (z1 - z0) * t);
      const isAlt = (i + s) % 2 === 0;
      const p = isAlt ? pal.goldBright : pal.brassMid;
      setSafe(g, lx, ly, lz, p(lx, ly, lz), 'metallic_forged');
      if (ly <= 6) {
        // Resting link width on the walnut pedestal deck
        setSafe(g, lx + 1, ly, lz, pal.brassBright(lx + 1, ly, lz), 'metallic_forged');
      } else {
        setSafe(g, lx, ly, lz + 1, pal.brassBright(lx, ly, lz + 1), 'metallic_forged');
      }
    }
  }

  // Forged-gold T-bar clasp resting on the walnut pedestal front-right (CX + 8..10, y = 6, z = 29..33)
  for (let dz = -2; dz <= 2; dz += 1) {
    const p = Math.abs(dz) === 2 ? pal.goldBright : pal.brassBright;
    setSafe(g, CX + 8, 6, 31 + dz, p(CX + 8, 6, 31 + dz), 'metallic_forged');
  }
  setSafe(g, CX + 9, 6, 31, pal.goldBright(CX + 9, 6, 31), 'metallic_forged');

  // Small octagonal gold compass fob charm resting beside the coiled chain (CX + 18, y = 6, z = 27)
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const isCenter = dx === 0 && dz === 0;
      const p = isCenter ? pal.enamelInk : pal.goldBright;
      const mat = isCenter ? 'glazed_ceramic' : 'metallic_forged';
      setSafe(g, CX + 18 + dx, 6, 27 + dz, p(CX + 18 + dx, 6, 27 + dz), mat);
    }
  }
  setSafe(g, CX + 18, 7, 27, pal.crystalBright(CX + 18, 7, 27), 'translucent_crystal');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDark: paint('timber', 0x26160f),
    walnutMid: paint('timber', 0x3e2418),
    walnutHighlight: paint('timber', 0x573422),

    velvetDeep: paint('silk', 0x380b14),
    velvetCrimson: paint('silk', 0x5c1220),
    velvetHighlight: paint('silk', 0x7c1d2e),

    brassAged: paint('metal', 0x735424),
    brassMid: paint('metal', 0xa67e36),
    brassBright: paint('metal', 0xd1a448),
    goldBright: paint('metal', 0xf0c960),
    bluedSteel: paint('metal', 0x223654),

    enamelIvory: paint('glaze', 0xf2e9d4),
    enamelCream: paint('glaze', 0xdfd2b4),
    enamelSubdial: paint('glaze', 0xc9ba9a),
    enamelInk: paint('glaze', 0x1d2330),

    crystalTint: paint('glaze', 0xb6dce8),
    crystalBright: paint('glaze', 0xe4f6fc),
  };

  buildWalnutStandAndVelvetCradle(g, pal);
  buildOctagonalChronometerAndChain(g, pal);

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
  min: Object.freeze({ x: -0.138, y: 0, z: -0.093 }),
  max: Object.freeze({ x: 0.138, y: 0.198, z: 0.093 }),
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
  name: '异界勇者停摆怀表遗物',
  nameEn: 'Otherworld Hero Stopped Pocket Chronometer',
  lore: '斜倚于胡桃木阶梯线脚表座与深绯天鹅绒凹槽内的异界先遣勇者八角黄铜怀表，表壳外缘刻有测时铭文凹槽，表弓垂挂金链并落于座旁罗盘挂坠，蓝钢指针永远定格在午夜十一时五十九分。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'chronometer', 'pocket_watch', 'otherworld_hero', 'brass', 'walnut_stand']),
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
    sharedMaterialKeys: Object.freeze(['wood_walnut', 'cloth_velvet', 'metallic_forged', 'glazed_ceramic', 'translucent_crystal']),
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
