/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_flip_abyss_trapbridge.js
 * Phase 6B standalone hard-voxel prop module for `pack_c11_deepwell_traps_puzzles_and_camps`:
 * `c11_trp_flip_abyss_trapbridge` (翻转虚空活桥 / Flipping Void Trapdoor Bridge, Deepwell Floors 20-75).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : chamfered basalt chasm foundation & dressed bluestone bridge abutment piers
 * - `stone`        : stepped bluestone coping cornices & approach deck slabs
 * - `iron`         : cast-iron pillow-block axle bearings, side stringers & underside counterweight
 * - `forged_metal` : eccentric forged-steel pivot axle & wrought-iron abutment bumper plates
 * - `brass`        : riveted deck cross-straps, front-left bronze locking slide-bolt & release lever
 * - `timber`       : iron-bound oak bridge deck planks with dark walnut caulked seam grooves
 * - `crystal`      : subtle amber lock-state indicator jewel & approach bollard lanterns (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_flip_abyss_trapbridge';

const VS = 0.012; // 0.012m per voxel (~1.656m x 0.912m x 1.056m)
const GRID_W = 138;
const GRID_H = 76;
const GRID_D = 88;
const CX = 69;
const CZ = 44;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '翻转虚空活桥',
  nameEn: 'Flipping Void Trapdoor Bridge',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  polityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'iron',
    'forged_metal',
    'brass',
    'timber',
    'crystal',
  ]),
  trapMeta: Object.freeze({
    mechanismGroup: 'physical_trap',
    deepwellFloorBand: Object.freeze([20, 75]),
    triggerAction: 'step_midspan_unlocked',
    disarmAction: 'engage_bronze_slide_bolt',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_trapbridge_lock',
    role: 'control',
    label: '推入青铜插销锁定偏心铁轴',
    approachLocal: Object.freeze({ position: toLocal(14, 52, 80) }),
    contactLocal: Object.freeze({ position: toLocal(18, 62, 71) }),
    exitLocal: Object.freeze({ position: toLocal(10, 52, 84) }),
  }),
  Object.freeze({
    id: 'sock_trapbridge_axle_inspect',
    role: 'clue',
    label: '检查桥底偏心配重与铁轴销槽',
    approachLocal: Object.freeze({ position: toLocal(69, 6, 82) }),
    contactLocal: Object.freeze({ position: toLocal(69, 48, 76) }),
    exitLocal: Object.freeze({ position: toLocal(69, 6, 86) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_flip_abyss_trapbridge',
  mechanismGroup: 'physical_trap',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'deepwell_trap_bridge',
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_flip_abyss_trapbridge',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_trapbridge_lock_bolt',
      kind: 'control',
      socket: 'sock_trapbridge_lock',
      at: toVec3(18, 62, 71),
    }),
    Object.freeze({
      id: 'port_trapbridge_axle_clue',
      kind: 'clue',
      socket: 'sock_trapbridge_axle_inspect',
      at: toVec3(69, 48, 76),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function setV(g, x, y, z, colorOrFn, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!inBounds(g, ix, iy, iz)) return;
  const col = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz) : colorOrFn;
  g.set(ix, iy, iz, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    basaltDeep: paint('ashlar', 0x2a2f38),
    basaltMid: paint('ashlar', 0x3b424d),
    bluestoneDark: paint('ashlar', 0x434f5e),
    bluestoneMid: paint('ashlar', 0x586678),
    bluestoneTile: paint('tile', 0x6f7f91),
    darkIron: paint('metal', 0x2c313a),
    forgedSteel: paint('metal', 0x768394),
    agedBrass: paint('metal', 0x8f6f36),
    brightBrass: paint('metal', 0xd1a84f),
    copperGrip: paint('metal', 0xb85f39),
    oakPlank: paint('timber', 0x8a643f),
    walnutSeam: paint('timber', 0x523924),
    amberGlow: paint('plaster', 0xffbe55),
  };

  // 1. Grounded basalt chasm floor slab (y = 0..5) with perimeter iron anchor lugs
  fillBox(g, 6, 0, 12, 131, 5, 75, pal.basaltDeep, 'ashlar');
  fillBox(g, 8, 5, 14, 129, 5, 73, pal.basaltMid, 'ashlar');
  // Subtle chasm hazard iron rail inlaid along pit floor
  for (let rx = 38; rx <= 98; rx += 10) {
    fillBox(g, rx, 5, 22, rx + 3, 6, 65, pal.darkIron, 'metallic_forged');
  }
  for (const ax of [6, 127]) {
    for (const az of [12, 71]) {
      fillBox(g, ax, 0, az, ax + 4, 6, az + 4, pal.darkIron, 'metallic_forged');
    }
  }

  // 2. Twin dressed-bluestone bridge abutment piers (-X: 6..31, +X: 106..131, y = 6..52)
  for (const [x0, x1, innerFace] of [
    [6, 31, 31],
    [106, 131, 106],
  ]) {
    fillBox(g, x0, 6, 14, x1, 47, 73, pal.bluestoneMid, 'ashlar');
    // Lower plinth base skirt & upper stepped coping cornice
    fillBox(g, x0 - 1, 6, 13, x1 + 1, 12, 74, pal.bluestoneDark, 'ashlar');
    fillBox(g, x0 - 2, 48, 12, x1 + 2, 52, 75, pal.bluestoneTile, 'tile');
    // Rusticated corner stone quoins on outer faces
    if (!isLod1) {
      for (let qy = 14; qy <= 44; qy += 6) {
        fillBox(g, x0 - 1, qy, 13, x0 + 3, qy + 3, 17, pal.bluestoneTile, 'tile');
        fillBox(g, x0 - 1, qy, 70, x0 + 3, qy + 3, 74, pal.bluestoneTile, 'tile');
        fillBox(g, x1 - 3, qy, 13, x1 + 1, qy + 3, 17, pal.bluestoneTile, 'tile');
        fillBox(g, x1 - 3, qy, 70, x1 + 1, qy + 3, 74, pal.bluestoneTile, 'tile');
      }
    }
    // Riveted wrought-iron bumper guard plate on chasm-facing pier lip
    const bx0 = innerFace === 31 ? 30 : 105;
    const bx1 = innerFace === 31 ? 33 : 108;
    fillBox(g, bx0, 44, 18, bx1, 51, 69, pal.darkIron, 'metallic_forged');
    fillBox(g, bx0, 47, 20, bx1, 48, 67, pal.agedBrass, 'metallic_forged');
    // Low wrought-iron approach bollard with warm amber lantern on front/rear pier corners
    const bollardX = innerFace === 31 ? 10 : 124;
    for (const bz of [16, 68]) {
      fillBox(g, bollardX, 53, bz, bollardX + 3, 60, bz + 3, pal.darkIron, 'metallic_forged');
      fillBox(g, bollardX + 1, 61, bz + 1, bollardX + 2, 63, bz + 2, pal.amberGlow, 'emissive_rune');
      fillBox(g, bollardX, 64, bz, bollardX + 3, 65, bz + 3, pal.agedBrass, 'metallic_forged');
    }
  }

  // 3. Central pivot pedestals & heavy bolted cast-iron pillow-block axle bearings (x = 62..75)
  for (const sz of [14, 70]) {
    fillBox(g, 62, 6, sz, 75, 49, sz + 5, pal.bluestoneDark, 'ashlar');
    fillBox(g, 61, 6, sz - 1, 76, 12, sz + 6, pal.basaltMid, 'ashlar');
    fillBox(g, 64, 44, sz - 2, 73, 53, sz + 7, pal.darkIron, 'metallic_forged');
    // Brass bearing cap & top oil-cup finial
    fillBox(g, 66, 54, sz, 71, 55, sz + 5, pal.agedBrass, 'metallic_forged');
    fillBox(g, 68, 56, sz + 2, 69, 57, sz + 3, pal.brightBrass, 'metallic_forged');
  }
  // Eccentric forged-steel main pivot axle spanning both pillow blocks
  fillBox(g, 66, 45, 11, 71, 51, 78, pal.forgedSteel, 'metallic_forged');
  fillBox(g, 65, 46, 10, 72, 50, 12, pal.agedBrass, 'metallic_forged');
  fillBox(g, 65, 46, 77, 72, 50, 79, pal.agedBrass, 'metallic_forged');

  // 4. Tilting iron-bound oak trapdoor bridge deck (u = -42..42)
  for (let u = -42; u <= 42; u += 1) {
    const px = Math.round(68 + u * 0.94);
    const py = Math.round(50 + u * 0.34);
    const isSeam = (u + 48) % 9 === 0;
    if (!isSeam) {
      fillBox(g, px, py, 21, px + 1, py + 3, 66, pal.oakPlank, 'timber');
    } else {
      fillBox(g, px, py, 21, px + 1, py + 2, 66, pal.walnutSeam, 'timber');
    }
    // Heavy wrought-iron side stringer channels
    fillBox(g, px, py - 2, 19, px + 1, py + 4, 22, pal.darkIron, 'metallic_forged');
    fillBox(g, px, py - 2, 65, px + 1, py + 4, 68, pal.darkIron, 'metallic_forged');
    // Riveted aged-brass cross-binding straps
    if (u % 14 === 0) {
      fillBox(g, px, py - 1, 19, px + 1, py + 4, 68, pal.agedBrass, 'metallic_forged');
      if (!isLod1) {
        for (const rz of [20, 32, 44, 56, 67]) {
          setV(g, px, py + 5, rz, pal.brightBrass, 'metallic_forged');
        }
      }
    }
  }

  // Underside cast-iron off-center counterweight block bolted solidly into iron stringers & oak deck
  fillBox(g, 78, 36, 34, 92, 57, 53, pal.darkIron, 'metallic_forged');
  fillBox(g, 80, 39, 33, 90, 41, 54, pal.agedBrass, 'metallic_forged');
  fillBox(g, 82, 49, 21, 88, 56, 66, pal.darkIron, 'metallic_forged');

  // 5. Side bronze locking slide-bolt & release lever mounted on front-left pier (x = 10..30, y = 53..70)
  fillBox(g, 16, 53, 66, 30, 58, 73, pal.agedBrass, 'metallic_forged');
  fillBox(g, 10, 55, 68, 28, 57, 71, pal.brightBrass, 'metallic_forged');
  fillBox(g, 22, 59, 68, 24, 60, 70, pal.amberGlow, 'emissive_rune');
  strand(g, [[18, 57, 70], [14, 69, 73]], pal.copperGrip, 1.5, 'metallic_forged');
  fillBox(g, 12, 69, 72, 15, 72, 75, pal.brightBrass, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.78,
      metalness: 0.34,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;
