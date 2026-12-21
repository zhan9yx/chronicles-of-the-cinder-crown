/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_nightwatch_brass_gong.js
 * Phase 5 Standalone Pure Hard-Voxel Civic Prop Module:
 * `c10_urb_nightwatch_brass_gong` - Nightwatch Brass Gong Frame (守夜铜锣架).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid masonry, hardwood, forged iron,
 * hammered brass, and sculpted cordage; zero fluid, cloth, or foliage channels):
 *  - Carved civic bluestone stepped plinth with twin front/back drum-bolster counterweights grounded
 *    at Y = 0.0m (`groundOffsetY = 0`, `bufMinY = 0`).
 *  - Red-lacquered hardwood gate-frame reinforced with black wrought-iron hoops, knee braces,
 *    overhanging cloud-scroll lintel beam, and protective slate rain-eave.
 *  - Central articulated concentric-relief hammered brass gong (`nightwatch_brass_gong`) suspended
 *    by sculpted hard-voxel braided cords (`mode: 'oscillate'`, `axis: [1, 0, 0]`, zero double-offset).
 *  - Side-mounted leather-wrapped hardwood striker mallet on forged iron hook + ridge-mounted
 *    nightwatch warm glazed lantern (`6x8x6` `emissive_glow` core with 4 amber `glassPanes`,
 *    clearly visible from front, back, and side night angles).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_nightwatch_brass_gong';

const VS = 0.02;
const NX = 76;
const NY = 112;
const NZ = 46;
const CX = NX / 2; // 38.0 (plinth occupies x: 0..75)
const CZ = NZ / 2; // 23.0 (plinth occupies z: 0..45)

const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Immediate-evaluated surface paints
const BLUESTONE = paint('ashlar', 0x54606e);
const BLUESTONE_DARK = paint('ashlar', 0x38404c);
const LACQUER_RED = paint('timber', 0x8f2721);
const LACQUER_DARK = paint('timber', 0x5c1815);
const DARK_OAK = paint('timber', 0x4b3626);
const WROUGHT_IRON = paint('metal', 0x262a31);
const BRASS_BRIGHT = paint('metal', 0xd6aa44);
const BRASS_AGED = paint('metal', 0x99732b);
const ROPE_HEMP = paint('silk', 0xb89c6e);
const LEATHER_WRAP = paint('fur', 0x6b4228);
const SLATE_CAP = paint('tile', 0x2e3b46);

const EMISSIVE_GLOW_HEX = 0xffcf70;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(x, y, z) : fn;
  if (!col) return;
  g.set(x, y, z, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampStoneDrum = (g, cx, cy, cz, halfW, r, fn) => {
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        if (Math.hypot(dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, MAT_STONE);
        }
      }
    }
  }
};

export const spec = Object.freeze({
  id: entryId,
  name: '守夜铜锣架',
  nameEn: 'Nightwatch Brass Gong Frame',
  lore: '城坊更夫报时与火警鸣锣的街口仪架。青石鼓墩底座压稳黑铁箍红漆硬木门字双柱，横梁覆青瓦防雨檐并立暖光守夜琉璃灯，正中悬同心浮雕黄铜大锣，侧柱挂裹革木槌，夜间百步外可见灯影闻锣声。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze([
    'urban_street',
    'nightwatch',
    'brass_gong',
    'lantern_post',
    'civic_prop',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'nightwatch_brass_gong',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.18,
    cycleSeconds: 2.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  footprintMeters: Object.freeze({ width: 1.52, depth: 0.92, height: 2.24 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_gong_front',
      role: 'control',
      part: 'nightwatch_brass_gong',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.85 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.02, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }) }),
    }),
    Object.freeze({
      id: 'sock_lantern_switch',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.65 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.45, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.75 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_strike_gong',
      kind: 'control',
      socket: 'sock_gong_front',
      node: 'nightwatch_brass_gong',
      at: Object.freeze([0, 1.02, 0]),
    }),
    Object.freeze({
      id: 'light_watch_lantern',
      kind: 'light',
      socket: 'sock_lantern_switch',
      at: Object.freeze([0, 1.96, 0]),
    }),
  ]),
});

// Four amber glass panes enclosing the top nightwatch lantern cage
const GLASS_PANES = Object.freeze([
  Object.freeze({ position: Object.freeze([wx(38), wy(98), wz(26)]), size: Object.freeze([0.14, 0.18]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe2a2, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([wx(38), wy(98), wz(19)]), size: Object.freeze([0.14, 0.18]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffe2a2, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([wx(41), wy(98), wz(23)]), size: Object.freeze([0.14, 0.18]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffe2a2, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([wx(34), wy(98), wz(23)]), size: Object.freeze([0.14, 0.18]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffe2a2, opacity: 0.36 }),
]);

function buildFrameGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped Civic Bluestone Plinth (full footprint 0..75 x 0..45, grounded at y = 0)
  pBox(g, 0, 0, 0, NX - 1, 2, NZ - 1, BLUESTONE_DARK, MAT_STONE);
  pBox(g, 3, 3, 3, NX - 4, 5, NZ - 4, BLUESTONE, MAT_STONE);
  pBox(g, 8, 6, 8, NX - 9, 6, NZ - 9, (x, y, z) => ((x + z) % 6 === 0 ? BLUESTONE_DARK(x, y, z) : BLUESTONE(x, y, z)), MAT_STONE);

  // Twin heavy bluestone footings & carved front/back drum bolsters around each upright post
  for (const px of [17, 58]) {
    pBox(g, px - 6, 5, 6, px + 6, 10, 39, BLUESTONE_DARK, MAT_STONE);
    pBox(g, px - 5, 11, 14, px + 5, 14, 31, BLUESTONE, MAT_STONE);
    // Front & back carved stone drum bolsters
    stampStoneDrum(g, px, 12, 11, 3, 5.2, BLUESTONE);
    stampStoneDrum(g, px, 12, 34, 3, 5.2, BLUESTONE);
    // Iron anchor straps clamping column foot to bluestone
    pBox(g, px - 4, 13, 19, px + 4, 16, 26, WROUGHT_IRON, MAT_METAL);
  }

  // 2. Red-Lacquered Hardwood Gate-Frame Upright Posts (x=14..20 & x=55..61, z=20..25, y=14..82)
  for (const px of [17, 58]) {
    pBox(g, px - 3, 14, 20, px + 3, 82, 25, LACQUER_RED, MAT_WOOD);
    // Recessed dark lacquer vertical flutes on front & back faces
    pBox(g, px - 1, 18, 20, px + 1, 76, 20, LACQUER_DARK, MAT_WOOD);
    pBox(g, px - 1, 18, 25, px + 1, 76, 25, LACQUER_DARK, MAT_WOOD);
    // Four protruding wrought-iron reinforcement hoops with corner rivets
    for (const hy of [24, 42, 60, 74]) {
      pBox(g, px - 4, hy, 19, px + 4, hy + 2, 26, WROUGHT_IRON, MAT_METAL);
      pSet(g, px - 4, hy + 1, 22, BRASS_AGED, MAT_METAL);
      pSet(g, px + 4, hy + 1, 22, BRASS_AGED, MAT_METAL);
    }
    // Lower front & back timber diagonal knee-braces anchored into bluestone drum bolsters
    for (let step = 0; step < 9; step += 1) {
      const by = 15 + step;
      const dz = 10 - step;
      pBox(g, px - 2, by, 20 - dz, px + 2, by + 1, 20 - dz + 2, LACQUER_DARK, MAT_WOOD);
      pBox(g, px - 2, by, 25 + dz - 2, px + 2, by + 1, 25 + dz, LACQUER_DARK, MAT_WOOD);
    }
  }

  // Upper inward diagonal knee-braces supporting the top lintel beam
  for (let step = 0; step < 8; step += 1) {
    const by = 68 + step;
    pBox(g, 21 + step, by, 21, 22 + step, by + 2, 24, LACQUER_DARK, MAT_WOOD);
    pBox(g, 53 - step, by, 21, 54 - step, by + 2, 24, LACQUER_DARK, MAT_WOOD);
  }

  // 3. Overhanging Top Crossbeam / Lintel (x: 6..69, y: 78..83, z: 19..26) with upturned scroll ends
  pBox(g, 8, 78, 19, 67, 83, 26, LACQUER_RED, MAT_WOOD);
  pBox(g, 8, 78, 19, 67, 78, 26, LACQUER_DARK, MAT_WOOD);
  // Upturned beam ends & wrought-iron end caps
  pBox(g, 5, 79, 20, 7, 84, 25, WROUGHT_IRON, MAT_METAL);
  pBox(g, 68, 79, 20, 70, 84, 25, WROUGHT_IRON, MAT_METAL);
  // Central brass nightwatch plaque on front & back of lintel
  pBox(g, 32, 79, 18, 43, 82, 19, BRASS_AGED, MAT_METAL);
  pBox(g, 32, 79, 26, 43, 82, 27, BRASS_AGED, MAT_METAL);
  pBox(g, 34, 80, 18, 41, 81, 18, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 34, 80, 27, 41, 81, 27, BRASS_BRIGHT, MAT_METAL);

  // Twin wrought-iron hanging shackles beneath crossbeam (aligned directly above gong cords at x=29 & x=46)
  for (const sx of [29, 46]) {
    pBox(g, sx - 1, 75, 22, sx + 1, 77, 23, WROUGHT_IRON, MAT_METAL);
    pSet(g, sx, 74, 22, BRASS_AGED, MAT_METAL);
    pSet(g, sx, 74, 23, BRASS_AGED, MAT_METAL);
  }

  // 4. Protective Hipped Slate Rain-Eave Roof (y: 84..91) with Dark-Oak Eave Rafters
  pBox(g, 5, 84, 15, 70, 84, 30, DARK_OAK, MAT_WOOD);
  for (let dy = 0; dy <= 6; dy += 1) {
    const x0 = 4 + dy * 2;
    const x1 = 71 - dy * 2;
    const z0 = 13 + dy;
    const z1 = 32 - dy;
    pBox(g, x0, 85 + dy, z0, x1, 85 + dy, z1, SLATE_CAP, MAT_STONE);
  }
  // Ridge coping beam + decorative brass ridge finials at left/right roof hips
  pBox(g, 16, 91, 21, 59, 92, 24, BLUESTONE_DARK, MAT_STONE);
  pBox(g, 15, 92, 22, 17, 94, 23, BRASS_AGED, MAT_METAL);
  pBox(g, 58, 92, 22, 60, 94, 23, BRASS_AGED, MAT_METAL);

  // 5. Ridge-Mounted Nightwatch Glazed Warm Lantern (x: 33..42, y: 92..111, z: 18..27)
  // Base plinth on ridge
  pBox(g, 33, 92, 18, 42, 93, 27, WROUGHT_IRON, MAT_METAL);
  // Four wrought-iron corner cage posts
  for (const lx of [33, 42]) {
    for (const lz of [18, 27]) {
      pBox(g, lx, 94, lz, lx, 102, lz, WROUGHT_IRON, MAT_METAL);
    }
  }
  // Bright 6x8x6 warm emissive_glow core (unobstructed from front, back, and both sides)
  pBox(g, 35, 94, 20, 40, 101, 25, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Stepped pagoda lantern cap + brass finial
  pBox(g, 32, 103, 17, 43, 104, 28, WROUGHT_IRON, MAT_METAL);
  pBox(g, 34, 105, 19, 41, 106, 26, SLATE_CAP, MAT_STONE);
  pBox(g, 36, 107, 21, 39, 108, 24, SLATE_CAP, MAT_STONE);
  pBox(g, 37, 109, 22, 38, 111, 23, BRASS_BRIGHT, MAT_METAL);

  // 6. Side-Mounted Leather-Wrapped Wooden Striker Mallet on Right Post (x: 61..67, y: 37..67, z: 21..24)
  // Forged iron hook arm protruding from right post
  pBox(g, 61, 56, 22, 66, 57, 23, WROUGHT_IRON, MAT_METAL);
  pBox(g, 65, 58, 22, 66, 59, 23, WROUGHT_IRON, MAT_METAL);
  // Hardwood mallet shaft
  pBox(g, 64, 42, 22, 65, 60, 23, DARK_OAK, MAT_WOOD);
  // Padded stitched leather mallet striker head (y: 61..66)
  for (let y = 61; y <= 66; y += 1) {
    for (let x = 62; x <= 67; x += 1) {
      for (let z = 20; z <= 25; z += 1) {
        if (Math.hypot((x - 64.5) * 0.9, (y - 63.5) * 0.9, (z - 22.5) * 0.9) <= 2.6) {
          pSet(g, x, y, z, LEATHER_WRAP, MAT_WOOD);
        }
      }
    }
  }
  // Sculpted hard-voxel braided hemp wrist tassel at bottom of mallet handle (connected solidly)
  pBox(g, 64, 38, 22, 65, 41, 23, ROPE_HEMP, MAT_WOOD);
  pBox(g, 63, 36, 22, 66, 37, 23, LACQUER_RED, MAT_WOOD);

  return g;
}

function buildGongChild(lodStep) {
  // Local grid 40 x 49 x 9 (VS = 0.02m -> 0.80m x 0.98m x 0.18m)
  // Placed at world pos { x: 0, y: wy(27), z: 0 } -> world Y spans 0.54m .. 1.52m,
  // meeting the crossbeam shackles at world y = 1.50m (grid y = 75) with zero gap!
  const g = new VoxelCraftGrid(40, 49, 9, { voxelSizeMeters: VS });
  const cx = 19.5;
  const cy = 19.5;
  const cz = 4;

  // Concentric-relief hammered brass gong disc (radius = 18.5 voxels)
  for (let y = 0; y <= 39; y += 1) {
    for (let x = 0; x <= 39; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r <= 18.5) {
        // Outer folded bronze rim
        if (r >= 16.4) {
          pBox(g, x, y, cz - 2, x, y, cz + 2, BRASS_AGED, MAT_METAL);
        } else if (r >= 14.5) {
          // Recessed dark-bronze ring groove
          pBox(g, x, y, cz - 1, x, y, cz + 1, BRASS_AGED, MAT_METAL);
        } else if (r >= 11.2 && r <= 12.6) {
          // Raised mid concentric relief ring
          pBox(g, x, y, cz - 2, x, y, cz + 2, BRASS_BRIGHT, MAT_METAL);
        } else if (r <= 5.5) {
          // Raised central golden boss (umbo)
          const bulge = r <= 3.2 ? 3 : 2;
          pBox(g, x, y, cz - bulge, x, y, cz + bulge, BRASS_BRIGHT, MAT_METAL);
        } else {
          // Hammered golden brass face
          pBox(g, x, y, cz - 1, x, y, cz + 1, BRASS_BRIGHT, MAT_METAL);
        }
      }
    }
  }

  // Twin brass suspension eyelets + sculpted hard-voxel braided hemp cords rising to crossbeam shackles
  // Local x = 11 & x = 28 align directly with frame shackles at x = 29 & x = 46!
  for (const lx of [11, 28]) {
    pBox(g, lx - 1, 35, cz - 1, lx + 1, 38, cz + 1, BRASS_AGED, MAT_METAL);
    pBox(g, lx, 39, cz, lx, 48, cz, ROPE_HEMP, MAT_WOOD);
    pSet(g, lx, 47, cz - 1, WROUGHT_IRON, MAT_METAL);
    pSet(g, lx, 47, cz + 1, WROUGHT_IRON, MAT_METAL);
  }

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'nightwatch_brass_gong',
    position: { x: 0, y: wy(27), z: 0 },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildFrameGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildGongChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    glassPanes: GLASS_PANES,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
