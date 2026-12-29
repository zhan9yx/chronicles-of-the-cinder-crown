/**
 * @file src/content/packs/weapons_tools/p3w_tool_mithril_tip_mining_pickaxe.js
 * Phase 3 Wave P3A15 Part B portable mining tool module:
 * `c2_wep_tool_mithril_tip_mining_pickaxe` (秘银尖采矿镐 / Mithril-Tipped Mining Pickaxe).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m miner (~0.928m tall):
 * - Gracefully arched forged-steel pickaxe head (`metallic_forged`) featuring a cold
 *   blue-silver mithril diamond piercing point on one side and a flared mithril-edged
 *   flat rock-breaking chisel on the other.
 * - Riveted iron socket collar with subtle glowing ice-blue/white prospecting runes
 *   (`emissive_rune`) on both cheeks and along the mithril weld seams, visible at LOD0 & LOD1.
 * - Tough octagonal ashwood long haft with dual anti-slip leather grips, copper depth rings,
 *   and a grounded forged-iron butt ferrule resting cleanly at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_tool_mithril_tip_mining_pickaxe';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable tool standard (<= 0.010m)
const DIM_X = 76; // 0.608m
const DIM_Y = 120; // 0.960m
const DIM_Z = 20; // 0.160m

const CX = 38;
const CZ = 10;

const SIZE_M = Object.freeze([0.608, 0.928, 0.104]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'mining_pickaxe',
      'pickaxe',
      'crafting_tool',
      'weapon',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    steelDark: coarsePaint('metal', 0x2c333d, 4),
    steelMid: coarsePaint('metal', 0x485261, 4),
    steelLight: 0x798699,
    mithrilDark: 0x6f9ec2,
    mithrilMid: coarsePaint('metal', 0x9cc8e6, 4),
    mithrilBright: 0xd6f0ff,
    mithrilEdge: 0xf2fbff,
    copperMid: 0xb86636,
    copperBright: 0xde8952,
    brassMid: 0xc99a42,
    ashDark: 0x4a311e,
    ashMid: coarsePaint('timber', 0x734e30, 4),
    ashLight: 0x946842,
    leatherSlate: 0x35434f,
    leatherDark: 0x1e2730,
    leatherTan: 0x6b472d,
    runeIce: 0x6ce0ff,
    runeWhite: 0xdbf8ff,
  };

  // =========================================================================
  // 1. ASHWOOD LONG HAFT, DUAL LEATHER GRIPS & RIVETED IRON COLLAR (y=0..115)
  // =========================================================================
  // Grounded forged-iron butt ferrule resting cleanly at y = 0..2 (minY === 0)
  clampBox(g, CX - 3, 0, CZ - 2, CX + 3, 2, CZ + 2, P.steelDark, 'forged_metal');
  clampBox(g, CX - 2, 3, CZ - 2, CX + 2, 4, CZ + 2, P.copperMid, 'brass');

  // Tough octagonal ashwood haft (y = 5..102)
  clampBox(g, CX - 2, 5, CZ - 2, CX + 2, 102, CZ + 2, P.ashMid, 'timber');
  clampBox(g, CX, 35, CZ - 2, CX, 50, CZ - 2, P.ashLight, 'timber');
  clampBox(g, CX, 35, CZ + 2, CX, 50, CZ + 2, P.ashDark, 'timber');

  // Lower & upper anti-slip ribbed leather grip wraps with copper depth rings
  for (const [y0, y1] of [
    [10, 32],
    [52, 72],
  ]) {
    clampBox(g, CX - 2, y0 - 1, CZ - 2, CX + 2, y0 - 1, CZ + 2, P.copperBright, 'brass');
    clampBox(g, CX - 2, y1 + 1, CZ - 2, CX + 2, y1 + 1, CZ + 2, P.copperBright, 'brass');
    for (let y = y0; y <= y1; y += 2) {
      const band = Math.floor((y - y0) / 2) % 3;
      const col = band === 0 ? P.leatherSlate : band === 1 ? P.leatherDark : P.leatherTan;
      clampBox(g, CX - 2, y, CZ - 2, CX + 2, Math.min(y1, y + 1), CZ + 2, col, 'fur');
    }
  }

  // Heavy riveted forged-iron eye reinforcement collar & langet straps (y = 85..101)
  clampBox(g, CX - 3, 94, CZ - 3, CX + 3, 101, CZ + 3, P.steelDark, 'forged_metal');
  clampBox(g, CX - 1, 85, CZ - 3, CX + 1, 94, CZ - 3, P.steelMid, 'forged_metal');
  clampBox(g, CX - 1, 85, CZ + 3, CX + 1, 94, CZ + 3, P.steelMid, 'forged_metal');
  for (const ry of [87, 92, 97]) {
    clampBox(g, CX, ry, CZ - 3, CX, ry, CZ - 3, P.brassMid, 'brass');
    clampBox(g, CX, ry, CZ + 3, CX, ry, CZ + 3, P.brassMid, 'brass');
  }

  // =========================================================================
  // 2. CENTRAL RIVETED SOCKET BOSS & ICE-BLUE PROSPECTING RUNES (y=101..115)
  // =========================================================================
  clampBox(g, CX - 6, 102, CZ - 4, CX + 6, 113, CZ + 4, P.steelDark, 'forged_metal');
  clampBox(g, CX - 5, 101, CZ - 3, CX + 5, 114, CZ + 3, P.steelMid, 'forged_metal');
  // Top forged-steel eye wedge cap (y = 114..115)
  clampBox(g, CX - 3, 114, CZ - 2, CX + 3, 115, CZ + 2, P.steelLight, 'forged_metal');
  // Four corner rivets on socket cheeks
  for (const rx of [CX - 5, CX + 5]) {
    for (const ry of [103, 112]) {
      clampBox(g, rx, ry, CZ - 4, rx, ry, CZ - 4, P.brassMid, 'brass');
      clampBox(g, rx, ry, CZ + 4, rx, ry, CZ + 4, P.brassMid, 'brass');
    }
  }
  // Glowing ice-blue/white dwarven prospecting runes inlaid on BOTH socket cheeks (2v thick)
  for (const zSide of [-1, 1]) {
    const z0 = zSide > 0 ? CZ + 3 : CZ - 4;
    const z1 = zSide > 0 ? CZ + 4 : CZ - 3;
    clampBox(g, CX - 3, 107, z0, CX + 3, 108, z1, P.runeIce, 'emissive_rune');
    clampBox(g, CX - 1, 105, z0, CX + 1, 110, z1, P.runeWhite, 'emissive_rune');
  }

  // =========================================================================
  // 3. LEFT ARM (-X): CURVED FORGED-STEEL PICK & GLEAMING MITHRIL POINT
  // =========================================================================
  for (let i = 1; i <= 34; i += 1) {
    const t = i / 34;
    const x = CX - 5 - i; // 32 down to 4
    const cy = Math.round(108 - t * t * 14); // graceful downward mining curve (108 -> 94)
    const ry = Math.max(1, Math.round(4.6 * (1 - t * 0.84)));
    const rz = Math.max(1, Math.round(3.4 * (1 - t * 0.80)));
    const isMithril = i >= 20;
    const isWeldSeam = i === 18 || i === 19;
    let col = P.steelDark;
    if (isMithril) {
      col = i >= 30 ? P.mithrilEdge : i >= 25 ? P.mithrilBright : P.mithrilMid;
    } else if (i % 4 === 0) {
      col = P.steelLight;
    } else if (i >= 10) {
      col = P.steelMid;
    }
    clampBox(g, x, cy - ry, CZ - rz, x, cy + ry, CZ + rz, col, 'forged_metal');
    // Raised bevel spine along top edge of pick arm
    if (i <= 28) {
      clampBox(g, x, cy + ry, CZ - 1, x, cy + ry, CZ + 1, isMithril ? P.mithrilEdge : P.steelLight, 'forged_metal');
    }
    // Glowing mithril forge-weld rune seam (2 voxels wide for LOD0 & LOD1 visibility)
    if (isWeldSeam) {
      clampBox(g, x, cy - 1, CZ - rz, x, cy + 1, CZ + rz, P.runeIce, 'emissive_rune');
    }
  }

  // =========================================================================
  // 4. RIGHT ARM (+X): CURVED FORGED-STEEL ARM & BROAD MITHRIL FLAT CHISEL
  // =========================================================================
  for (let i = 1; i <= 34; i += 1) {
    const t = i / 34;
    const x = CX + 5 + i; // 44 up to 72
    const cy = Math.round(108 - t * t * 13); // graceful downward chisel curve (108 -> 95)
    // Vertical thickness tapers to a sharp flat chisel edge, while Z width flares broad!
    const ry = Math.max(1, Math.round(4.4 * (1 - t * 0.84)));
    const rz = Math.min(6, Math.round(3.0 + t * 3.2)); // flares from 3 to 6 (13 voxels wide = 0.104m!)
    const isMithril = i >= 21;
    const isWeldSeam = i === 19 || i === 20;
    let col = P.steelDark;
    if (isMithril) {
      col = i >= 31 ? P.mithrilEdge : i >= 26 ? P.mithrilBright : P.mithrilMid;
    } else if (i % 4 === 0) {
      col = P.steelLight;
    } else if (i >= 10) {
      col = P.steelMid;
    }
    clampBox(g, x, cy - ry, CZ - rz, x, cy + ry, CZ + rz, col, 'forged_metal');
    // Glowing mithril forge-weld rune seam across broad chisel shoulder
    if (isWeldSeam) {
      clampBox(g, x, cy - 1, CZ - rz, x, cy + 1, CZ + rz, P.runeIce, 'emissive_rune');
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '秘银尖采矿镐',
      nameZh: '秘银尖刃双头采矿镐',
      nameEn: 'Veinsilver-Tipped Double-Headed Prospecting Pickaxe',
      category: 'tool',
      polityId: 'commonwealth_copperanvil',
      voxelSize: VOXEL_SIZE,
      voxelSizeMeters: VOXEL_SIZE,
      gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
    },
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
