/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_child_crayon_treasure_map.js
 * Session 5 Overnight Track C (Wave P6F09):
 * `c11_sty_child_crayon_treasure_map` - Child's Crayon Treasure Map Drawing Board & Crayon Box (孩童蜡笔藏宝图木画板与彩蜡盒).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_child_crayon_treasure_map';

const VS = 0.009;
const NX = 56;
const NY = 24;
const NZ = 42;

// Immediate-evaluated surface paints (no static blue water voxels)
const PINE_LIGHT = paint('timber', 0xc89a64);
const PINE_MID = paint('timber', 0xa67846);
const BEECH_BOX = paint('timber', 0x7a502c);
const BEECH_DARK = paint('timber', 0x54341b);
const PAPER_CREAM = paint('plaster', 0xf6eed8);
const PAPER_EDGE = paint('plaster', 0xdccfa9);
const CRAYON_RED = paint('glaze', 0xd6362c);
const CRAYON_SUN = paint('glaze', 0xf0be32);
const CRAYON_GREEN = paint('glaze', 0x4b9944);
const CRAYON_OCHRE = paint('glaze', 0x99612e);
const CRAYON_PURPLE = paint('glaze', 0x7e4896);
const CRAYON_ORANGE = paint('glaze', 0xe67c2c);
const CRAYON_CHARCOAL = paint('ashlar', 0x383634);
const BRASS_CLIP = paint('metal', 0xdcb04a);
const BRASS_DARK = paint('metal', 0x936e27);

const MAT_WOOD = 'wood';
const MAT_FABRIC = 'fabric';
const MAT_CERAMIC = 'ceramic';
const MAT_METAL = 'forged_metal';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

function bufferToMeasureNode(buf, yOffset = 0) {
  const posArr = buf.positions || [];
  const colArr = buf.colors || [];
  const count = buf.vertexCount ?? Math.floor(posArr.length / 3);
  let minY = Infinity;
  for (let i = 1; i < posArr.length; i += 3) {
    const y = posArr[i] + yOffset;
    if (y < minY) minY = y;
  }
  return {
    name: buf.materialKey || buf.name || 'default',
    geometry: {
      attributes: {
        position: { count },
        color: {
          count,
          getX: (i) => colArr[i * 3] ?? 0,
          getY: (i) => colArr[i * 3 + 1] ?? 0,
          getZ: (i) => colArr[i * 3 + 2] ?? 0,
        },
      },
      boundingBox: { min: { y: Number.isFinite(minY) ? minY : 0 } },
      computeBoundingBox() {},
    },
    children: [],
  };
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '孩童蜡笔藏宝图木画板与彩蜡盒',
  nameEn: 'Child Crayon Treasure Map Board & Crayon Box',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '孩童蜡笔藏宝图木画板与彩蜡盒',
  nameEn: 'Child Crayon Treasure Map Board & Crayon Box',
  lore: '斜支松木画板上用黄铜夹固定着一幅稚拙的蜡笔藏宝图，绘有红顶小屋、翠绿林丘、赭色虚线小径与醒目红色大叉，旁置翻盖榉木彩蜡盒与散落短蜡笔。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['story_clue', 'treasure_map', 'crayon', 'drawing_board', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_child_crayon_treasure_map_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_treasure_map","kind":"control","socket":"sock_c11_sty_child_crayon_treasure_map_front","at":[-0.05,0.08,0.02]}),
  ]),
});

function buildChildCrayonMapGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Slanted pinewood drawing board grounded at front (z = 36, y = 0..2) rising to rear (z = 5, y = 9..11)
  // Rear wooden wedge support props (grounded at y = 0)
  pBox(g, 6, 0, 6, 10, 9, 10, PINE_MID, MAT_WOOD);
  pBox(g, 34, 0, 6, 38, 9, 10, PINE_MID, MAT_WOOD);
  pBox(g, 8, 0, 7, 36, 2, 9, BEECH_DARK, MAT_WOOD);

  // Sloped wooden board slab & paper sheet
  const boardYAt = (z) => Math.round(1 + ((36 - z) / 31) * 9);

  for (let z = 5; z <= 36; z += 1) {
    const by = boardYAt(z);
    for (let x = 3; x <= 41; x += 1) {
      const isRim = x <= 4 || x >= 40 || z <= 6 || z >= 35;
      pSet(g, x, Math.max(0, by - 1), z, PINE_MID, MAT_WOOD);
      pSet(g, x, by, z, isRim ? PINE_MID : PINE_LIGHT, MAT_WOOD);
    }
  }
  // Front lip stop-bar along bottom edge (z = 36) to hold crayons & paper
  pBox(g, 3, 0, 36, 41, 3, 37, BEECH_BOX, MAT_WOOD);

  // 2. Cream drawing paper sheet pinned to board (x: 6..38, z: 8..33)
  for (let z = 8; z <= 33; z += 1) {
    const py = boardYAt(z) + 1;
    for (let x = 6; x <= 38; x += 1) {
      const isEdge = x === 6 || x === 38 || z === 8 || z === 33;
      pSet(g, x, py, z, isEdge ? PAPER_EDGE : PAPER_CREAM, MAT_FABRIC);
    }
  }

  // Brass spring bulldog clip at top center of board (x: 19..25, z: 5..9)
  const topY = boardYAt(7) + 1;
  pBox(g, 19, topY, 6, 25, topY + 2, 9, BRASS_CLIP, MAT_METAL);
  pBox(g, 20, topY + 3, 6, 24, topY + 4, 7, BRASS_DARK, MAT_METAL);

  // 3. Child's crayon treasure map drawing directly on paper top surface
  const drawOnMap = (x, z, col) => {
    const py = boardYAt(z) + 1;
    pSet(g, x, py, z, col, MAT_CERAMIC);
  };

  // Yellow crayon sun in upper-left corner (cx=10, cz=12)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) <= 2.1) drawOnMap(10 + dx, 12 + dz, CRAYON_SUN);
    }
  }
  drawOnMap(14, 12, CRAYON_ORANGE);
  drawOnMap(10, 16, CRAYON_ORANGE);
  drawOnMap(13, 15, CRAYON_ORANGE);

  // Tiny red-roofed house at start of trail (x: 9..13, z: 25..29)
  for (let x = 9; x <= 13; x += 1) {
    drawOnMap(x, 26, CRAYON_RED);
    drawOnMap(x, 27, CRAYON_OCHRE);
    drawOnMap(x, 28, CRAYON_OCHRE);
    drawOnMap(x, 29, CRAYON_OCHRE);
  }
  drawOnMap(10, 25, CRAYON_RED);
  drawOnMap(11, 25, CRAYON_RED);
  drawOnMap(12, 25, CRAYON_RED);
  drawOnMap(11, 28, CRAYON_CHARCOAL); // door

  // Green crayon hills & pine trees in upper-middle (x: 19..27, z: 12..17)
  for (let x = 18; x <= 26; x += 1) {
    drawOnMap(x, 15, CRAYON_GREEN);
    drawOnMap(x, 16, CRAYON_GREEN);
  }
  for (let x = 20; x <= 24; x += 1) drawOnMap(x, 14, CRAYON_GREEN);
  drawOnMap(22, 13, CRAYON_GREEN);
  drawOnMap(21, 17, CRAYON_OCHRE);
  drawOnMap(24, 17, CRAYON_OCHRE);

  // Winding ochre-brown dotted trail from house to treasure X
  const trailPts = [
    [14, 27], [16, 26], [18, 25], [20, 24], [22, 23],
    [24, 23], [26, 22], [28, 21], [30, 19], [31, 17],
  ];
  for (let i = 0; i < trailPts.length; i += 1) {
    const [tx, tz] = trailPts[i];
    drawOnMap(tx, tz, i % 2 === 0 ? CRAYON_OCHRE : CRAYON_CHARCOAL);
  }

  // Bold red crayon "X" marks the treasure spot (cx=33, cz=14)
  for (let d = -3; d <= 3; d += 1) {
    drawOnMap(33 + d, 14 + d, CRAYON_RED);
    drawOnMap(33 + d, 14 - d, CRAYON_RED);
    drawOnMap(33 + d, 15 + d, CRAYON_RED);
  }

  // Compass rose doodle in lower-right (cx=33, cz=28)
  for (let d = -2; d <= 2; d += 1) {
    drawOnMap(33 + d, 28, CRAYON_PURPLE);
    drawOnMap(33, 28 + d, CRAYON_PURPLE);
  }
  drawOnMap(33, 28, CRAYON_SUN);

  // 4. Open hinged beechwood crayon box on right side (x: 43..53, y: 0..6, z: 12..34)
  pBox(g, 43, 0, 12, 53, 1, 34, BEECH_DARK, MAT_WOOD);
  pBox(g, 43, 2, 12, 53, 5, 13, BEECH_BOX, MAT_WOOD);
  pBox(g, 43, 2, 33, 53, 5, 34, BEECH_BOX, MAT_WOOD);
  pBox(g, 43, 2, 12, 44, 5, 34, BEECH_BOX, MAT_WOOD);
  pBox(g, 52, 2, 12, 53, 5, 34, BEECH_BOX, MAT_WOOD);
  // Open propped wooden lid behind box (z: 10..12, y: 5..14)
  pBox(g, 43, 5, 11, 53, 14, 12, BEECH_BOX, MAT_WOOD);
  pBox(g, 44, 6, 12, 52, 13, 12, PINE_LIGHT, MAT_WOOD);
  pSet(g, 45, 5, 12, BRASS_CLIP, MAT_METAL);
  pSet(g, 51, 5, 12, BRASS_CLIP, MAT_METAL);

  // Colorful wax crayons tucked neatly in slots inside the box
  const boxCrayons = [
    [15, CRAYON_RED],
    [18, CRAYON_ORANGE],
    [21, CRAYON_SUN],
    [24, CRAYON_GREEN],
    [27, CRAYON_PURPLE],
    [30, CRAYON_OCHRE],
  ];
  for (const [cz, cPaint] of boxCrayons) {
    pBox(g, 45, 2, cz, 51, 4, cz + 1, cPaint, MAT_CERAMIC);
    // Paper wrapper band around middle of crayon
    pBox(g, 47, 2, cz, 49, 4, cz + 1, PAPER_CREAM, MAT_FABRIC);
  }

  // Two loose stubby crayons resting on the front lip rail of the drawing board
  pBox(g, 10, 2, 35, 17, 3, 35, CRAYON_RED, MAT_CERAMIC);
  pBox(g, 12, 2, 35, 14, 3, 35, PAPER_CREAM, MAT_FABRIC);
  pBox(g, 24, 2, 35, 31, 3, 35, CRAYON_GREEN, MAT_CERAMIC);
  pBox(g, 26, 2, 35, 28, 3, 35, PAPER_CREAM, MAT_FABRIC);

  return g;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildChildCrayonMapGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children: [],
  };

  const root = {
    name: `${id}_measure_root`,
    children: rootBuffers.map((b) => bufferToMeasureNode(b, 0)),
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    root,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};
