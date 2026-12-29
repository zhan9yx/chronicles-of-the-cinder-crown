/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p6a_c11_mch_mint_screw_coining_press.js
 * Phase 6 (Wave P6A05) Pure-Deterministic Hard-Voxel Prop Module:
 * `c11_mch_mint_screw_coining_press` (螺旋铸币压机 / Royal Mint Screw Coining Press).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_mint_screw_coining_press';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c11_artisan_workshops_and_machines',
  name: '螺旋铸币压机',
  nameEn: 'Royal Mint Screw Coining Press',
  lore: '铸币工坊核心的重型双柱铸铁螺旋压币机，厚重条石底座固定钢模砧座与双侧金银坯饼托盘，顶冠青铜大螺杆贯通双球配重惯性飞臂。',
  category: 'prop',
  functionalSlotType: 'workstation',
  interactionPurpose: 'stamp_coins_with_flywheel_press',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['premises', 'artisan', 'machine', 'mint', 'coining_press', 'prop', 'c11', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 68;  // 2.125m
const GRID_H = 72;  // 2.25m
const GRID_D = 48;  // 1.50m
const CX = 34;
const CZ = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"operate_coining_press","kind":"station","socket":"sock_coining_press_front","at":[0,0.95,0.45],"domain":"craft"}),
    Object.freeze({"id":"collect_minted_coins","kind":"clue","socket":"sock_coining_press_front","at":[0.48,0.72,0.25]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_workshop_floor',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.95, depth: 1.25, height: 2.1 }),
  semanticMaterialCategory: 'forged_metal_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_coining_press_front',
      role: 'workstation',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
    }),
  ]),
});

function stampSphere(g, cx, cy, cz, r, col, mat) {
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r + 0.25) {
          g.box(cx + dx, cy + dy, cz + dz, cx + dx, cy + dy, cz + dz, col, mat);
        }
      }
    }
  }
}

export function buildMintScrewCoiningPress(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const plinthDark = paint('ashlar', 0x3f444c); // semantic: stone
  const plinthLight = paint('ashlar', 0x626870); // semantic: ashlar
  const ironDark = paint('metal', 0x252a32); // semantic: forged_metal
  const ironMid = paint('metal', 0x3f4752); // semantic: forged_metal
  const steelBright = paint('metal', 0x7c8691); // semantic: forged_metal
  const bronzeScrew = paint('metal', 0x997333); // semantic: brass
  const brassBright = paint('metal', 0xd6ab49); // semantic: brass
  const silverBlank = paint('metal', 0xc8cfd6); // semantic: forged_metal
  const oakHandle = paint('timber', 0x5c3c24); // semantic: timber
  const oakTray = paint('timber', 0x7a5436); // semantic: timber

  // 1. Heavy stepped granite masonry foundation plinth (Y = 0..10)
  g.box(CX - 20, 0, CZ - 14, CX + 20, 4, CZ + 14, plinthDark, 'stone');
  g.box(CX - 18, 5, CZ - 12, CX + 18, 9, CZ + 12, plinthLight, 'ashlar');
  // Cast-iron soleplate & anchor bolts seated flush atop plinth (Y = 10..12)
  g.box(CX - 16, 10, CZ - 10, CX + 16, 12, CZ + 10, ironDark, 'forged_metal');
  for (const bx of [-14, 14]) {
    for (const bz of [-8, 8]) {
      g.box(CX + bx - 1, 13, CZ + bz - 1, CX + bx + 1, 14, CZ + bz + 1, brassBright, 'forged_metal');
    }
  }

  // 2. Massive arched cast-iron twin-column press frame (Y = 13..50)
  // Twin vertical cast-iron uprights with ribbed flanges
  for (const s of [-1, 1]) {
    const ux = CX + s * 11;
    g.box(ux - 3, 13, CZ - 5, ux + 3, 44, CZ + 5, ironDark, 'forged_metal');
    g.box(ux - 2, 15, CZ - 6, ux + 2, 42, CZ + 6, ironMid, 'forged_metal');
    // Bronze bearing collar bands on columns
    g.box(ux - 4, 24, CZ - 6, ux + 4, 26, CZ + 6, bronzeScrew, 'forged_metal');
    g.box(ux - 4, 38, CZ - 6, ux + 4, 40, CZ + 6, bronzeScrew, 'forged_metal');
  }
  // Heavy arched cast-iron crown bridge spanning the twin columns (Y = 42..50)
  g.box(CX - 15, 43, CZ - 6, CX + 15, 48, CZ + 6, ironDark, 'forged_metal');
  g.box(CX - 11, 49, CZ - 5, CX + 11, 51, CZ + 5, ironMid, 'forged_metal');
  // Central cylindrical bronze threaded nut housing in crown (Y = 42..53)
  for (let dy = 42; dy <= 53; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= 5.2) {
          g.box(CX + dx, dy, CZ + dz, CX + dx, dy, CZ + dz, dy % 3 === 0 ? brassBright : bronzeScrew, 'forged_metal');
        }
      }
    }
  }

  // 3. Central steel coining anvil bolster, die slide & ram plunger (Y = 13..34)
  g.box(CX - 6, 13, CZ - 6, CX + 6, 19, CZ + 6, ironMid, 'forged_metal');
  g.box(CX - 4, 20, CZ - 4, CX + 4, 23, CZ + 4, steelBright, 'forged_metal');
  // Brass coin-collar ring & freshly struck gold coin on die face
  g.box(CX - 3, 24, CZ - 3, CX + 3, 24, CZ + 3, brassBright, 'forged_metal');
  // Upper guided die ram plunger hanging below screw (Y = 27..35)
  g.box(CX - 7, 30, CZ - 3, CX + 7, 33, CZ + 3, ironMid, 'forged_metal');
  g.box(CX - 3, 27, CZ - 3, CX + 3, 30, CZ + 3, steelBright, 'forged_metal');

  // 4. Helical threaded central bronze power screw (Y = 33..63)
  for (let y = 33; y <= 63; y += 1) {
    const r = y % 2 === 0 ? 3 : 2;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.25) {
          const isThread = y % 2 === 0 && Math.hypot(dx, dz) > 2.0;
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, isThread ? brassBright : bronzeScrew, 'forged_metal');
        }
      }
    }
  }
  // Top screw cap finial
  g.box(CX - 4, 62, CZ - 4, CX + 4, 65, CZ + 4, ironDark, 'forged_metal');
  g.box(CX - 2, 66, CZ - 2, CX + 2, 68, CZ + 2, brassBright, 'forged_metal');

  // 5. Wide horizontal forged-iron fly-arm beam & twin heavy momentum counterweight spheres
  // Fly-arm bar (X = CX - 26 .. CX + 26, Y = 58..61)
  g.box(CX - 26, 59, CZ - 1, CX + 26, 61, CZ + 1, ironDark, 'forged_metal');
  g.box(CX - 22, 58, CZ - 2, CX + 22, 61, CZ + 2, ironMid, 'forged_metal');
  // Twin heavy cast-iron counterweight momentum balls at both beam ends
  stampSphere(g, CX - 27, 60, CZ, 5, ironDark, 'forged_metal');
  stampSphere(g, CX + 27, 60, CZ, 5, ironDark, 'forged_metal');
  // Brass equatorial bands on momentum balls
  g.box(CX - 32, 60, CZ - 1, CX - 22, 60, CZ + 1, brassBright, 'forged_metal');
  g.box(CX + 22, 60, CZ - 1, CX + 32, 60, CZ + 1, brassBright, 'forged_metal');
  // Turned oak operator pull-handles descending from both ends of fly-arm
  for (const s of [-1, 1]) {
    g.box(CX + s * 20, 52, CZ - 1, CX + s * 21, 58, CZ + 1, oakHandle, 'timber');
    g.box(CX + s * 20, 51, CZ - 1, CX + s * 21, 51, CZ + 1, brassBright, 'forged_metal');
  }

  // 6. Side oak coin-blank trays with stacked silver blanks (-X) & stamped gold coins (+X)
  // Left tray (silver blanks)
  g.box(CX - 24, 10, CZ - 6, CX - 16, 17, CZ + 6, oakHandle, 'timber');
  g.box(CX - 25, 18, CZ - 7, CX - 16, 20, CZ + 7, oakTray, 'timber');
  g.clearBox(CX - 24, 19, CZ - 6, CX - 17, 20, CZ + 6);
  for (const [ox, oz, h] of [[-22, -3, 4], [-19, -2, 5], [-21, 2, 3], [-18, 3, 4]]) {
    g.box(CX + ox - 1, 19, CZ + oz - 1, CX + ox + 1, 19 + h, CZ + oz + 1, silverBlank, 'forged_metal');
  }
  // Right tray (minted gold coins)
  g.box(CX + 16, 10, CZ - 6, CX + 24, 17, CZ + 6, oakHandle, 'timber');
  g.box(CX + 16, 18, CZ - 7, CX + 25, 20, CZ + 7, oakTray, 'timber');
  g.clearBox(CX + 17, 19, CZ - 6, CX + 24, 20, CZ + 6);
  for (const [ox, oz, h] of [[18, -3, 5], [22, -2, 4], [19, 2, 6], [22, 3, 3]]) {
    g.box(CX + ox - 1, 19, CZ + oz - 1, CX + ox + 1, 19 + h, CZ + oz + 1, brassBright, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.56,
    metalness: 0.42,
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

export const build = buildMintScrewCoiningPress;
export default buildMintScrewCoiningPress;
