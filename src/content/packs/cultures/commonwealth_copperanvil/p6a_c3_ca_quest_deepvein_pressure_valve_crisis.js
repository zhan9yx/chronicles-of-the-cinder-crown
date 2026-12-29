/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p6a_c3_ca_quest_deepvein_pressure_valve_crisis.js
 * Phase 6 Wave P6A11 standalone deterministic voxel prop module:
 * `c3_ca_quest_deepvein_pressure_valve_crisis` (`pack_c3_culture_commonwealth_copperanvil`).
 *
 * Deepvein Copper-Iron Steam Pressure Valve Manifold (深脉铜铁蒸汽压力阀组):
 * - Grounded bolted basalt-and-cast-iron subterranean skid supporting a heavy riveted
 *   copper main steam conduit, twin flanged vertical risers, a central crimson cast-iron
 *   spoked pressure handwheel, dual brass pressure gauges with warning indicators, and a
 *   brass safety relief whistle dome.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ca_quest_deepvein_pressure_valve_crisis';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_commonwealth_copperanvil';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 64;
const GRID_D = 52;
const CX = 34;
const CZ = 26;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '深脉铜铁蒸汽压力阀组',
  nameEn: 'Deepvein Steam Pressure Valve Manifold',
  category: 'prop',
  subCategory: 'dwarven_steam_valve_manifold',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'bolted_basalt_skid',
    'forged_cast_iron_flange',
    'riveted_copper_conduit',
    'cast_brass_gauge_housing',
    'crimson_valve_handwheel',
    'warning_dial_glow',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"deepvein_valve_wheel","kind":"control","socket":"valve_front_turn","at":[0,0.96,0.36],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.66, y: 1.56, z: 1.24 }),
  placement: 'ground',
  semanticMaterialCategory: 'riveted_copper_conduit',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'valve_front_turn',
      kind: 'turn_valve',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.02 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function fillCylX(g, x0, x1, cy, cz, r, mat, key) {
  const r2 = r * r + 0.5;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      if (dy * dy + dz * dz > r2) continue;
      g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, mat, key);
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, mat, key) {
  const r2 = r * r + 0.5;
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (dx * dx + dz * dz > r2) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, key);
    }
  }
}

export function buildDeepveinPressureValveCrisis(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.58,
  });

  // semantic: bolted_basalt_skid (1-voxel fine paint)
  const basaltBase = paint('ashlar', 0x454a52);
  const basaltLight = paint('ashlar', 0x626973);
  // semantic: forged_cast_iron_flange (1-voxel fine paint)
  const ironDark = paint('metal', 0x2a2f36);
  const ironMid = paint('metal', 0x49515c);
  // semantic: riveted_copper_conduit (1-voxel fine paint)
  const copperMain = paint('metal', 0xb8663a);
  const copperDark = paint('metal', 0x7d4223);
  const verdigris = paint('metal', 0x4b7f6e);
  // semantic: cast_brass_gauge_housing (1-voxel fine paint)
  const brassBright = paint('metal', 0xd6aa46);
  // semantic: crimson_valve_handwheel (1-voxel fine paint)
  const valveRed = paint('metal', 0xb82e28);
  // semantic: warning_dial_glow (emissive dial face)
  const dialFace = 0xf4ead2;
  const dialWarn = 0xff5a2a;

  // 1. Heavy bolted basalt & cast-iron machinery skid grounded flush on y = 0..10
  g.box(CX - 30, 0, CZ - 20, CX + 30, 5, CZ + 20, basaltBase, 'ashlar');
  g.box(CX - 28, 6, CZ - 18, CX + 28, 9, CZ + 18, ironDark, 'forged_metal');
  // Twin iron saddle cradles supporting the main horizontal copper conduit
  for (const sx of [CX - 20, CX + 20]) {
    g.box(sx - 4, 10, CZ - 11, sx + 4, 21, CZ + 11, ironMid, 'forged_metal');
  }
  // Anchor bolt heads at base corners
  if (isHighDetail) {
    for (const [bx, bz] of [[-26, -16], [26, -16], [-26, 16], [26, 16]]) {
      g.box(CX + bx - 1, 10, CZ + bz - 1, CX + bx + 1, 11, CZ + bz + 1, brassBright, 'forged_metal');
    }
  }

  // 2. Heavy riveted horizontal copper main steam conduit (x = CX-29..CX+29, cy = 24, cz = CZ, r = 7)
  fillCylX(g, CX - 27, CX + 27, 24, CZ, 7, copperMain, 'forged_metal');
  // Heavy cast-iron bolted end flanges & mid-coupling rings
  for (const fx of [CX - 28, CX - 12, CX + 12, CX + 28]) {
    fillCylX(g, fx - 1, fx + 1, 24, CZ, 9, ironDark, 'forged_metal');
  }
  // Subterranean downward intake elbows at both ends grounded into skid
  fillCylY(g, CX - 24, CZ, 9, 24, 6, copperDark, 'forged_metal');
  fillCylY(g, CX + 24, CZ, 9, 24, 6, copperDark, 'forged_metal');

  // 3. Central cast-iron & copper valve chamber + towering brass relief whistle dome (y = 24..60)
  fillCylY(g, CX, CZ, 16, 42, 9, ironMid, 'forged_metal');
  fillCylY(g, CX, CZ, 43, 45, 11, ironDark, 'forged_metal');
  fillCylY(g, CX, CZ, 46, 54, 7, copperMain, 'forged_metal');
  fillCylY(g, CX, CZ, 55, 58, 5, brassBright, 'forged_metal');
  g.box(CX - 2, 59, CZ - 2, CX + 2, 62, CZ + 2, verdigris, 'forged_metal');

  // 4. Oversized crimson spoked cast-iron pressure handwheel on front (+Z, y = 34, z = CZ+12..14)
  // Brass valve stem projecting forward from central chamber
  g.box(CX - 2, 32, CZ + 8, CX + 2, 36, CZ + 13, brassBright, 'forged_metal');
  // Circular spoked crimson handwheel rim (r = 9 in X-Y plane at z = CZ+13..14)
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 7.0 && d <= 9.4) {
        g.box(CX + dx, 34 + dy, CZ + 13, CX + dx, 34 + dy, CZ + 14, valveRed, 'forged_metal');
      }
    }
  }
  // Cross spokes & central brass hub nut
  g.box(CX - 8, 33, CZ + 13, CX + 8, 35, CZ + 14, valveRed, 'forged_metal');
  g.box(CX - 1, 26, CZ + 13, CX + 1, 42, CZ + 14, valveRed, 'forged_metal');
  g.box(CX - 2, 32, CZ + 14, CX + 2, 36, CZ + 15, brassBright, 'forged_metal');

  // 5. Twin flanking vertical riser pipes with circular brass pressure-gauge dials (x = CX-17 & CX+17)
  for (const gx of [CX - 17, CX + 17]) {
    fillCylY(g, gx, CZ, 28, 44, 3, copperDark, 'forged_metal');
    // Circular brass pressure gauge casing facing +Z
    g.box(gx - 5, 43, CZ - 2, gx + 5, 53, CZ + 3, brassBright, 'forged_metal');
    g.box(gx - 4, 44, CZ + 3, gx + 4, 52, CZ + 4, dialFace, 'plaster');
    // Glowing red over-pressure warning zone & needle
    g.box(gx + 1, 48, CZ + 4, gx + 3, 51, CZ + 4, dialWarn, 'emissive_rune');
    g.box(gx, 47, CZ + 4, gx + 2, 49, CZ + 4, ironDark, 'forged_metal');
  }

  // Rear auxiliary bypass copper pipe connecting left & right risers
  fillCylX(g, CX - 17, CX + 17, 38, CZ - 6, 2, verdigris, 'forged_metal');
  g.box(CX - 18, 36, CZ - 6, CX - 16, 40, CZ, verdigris, 'forged_metal');
  g.box(CX + 16, 36, CZ - 6, CX + 18, 40, CZ, verdigris, 'forged_metal');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.56,
    metalness: 0.52,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildDeepveinPressureValveCrisis;
export default buildDeepveinPressureValveCrisis;
