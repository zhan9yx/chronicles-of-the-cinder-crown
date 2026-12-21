/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p6b_c9_exh_rare_companion_paddock.js
 * Pack: pack_c9_hub_social_exhibits_and_life
 * Standalone hard-surface micro-voxel furnishing: `c9_exh_rare_companion_paddock` (伙伴栖息栏 / Rare Companion Rest Paddock).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: dressed cobble perimeter kerb, stepping flagstones, dry carved-stone feeding basin
 * - timber / tile: white-birch carved picket fence with ajar wicket gate, cedar-shingle sun canopy pavilion, companion climbing perch
 * - fabric / silk / thatch: packed meadow turf pad, plush coral-and-fleece bolster nest bed, yarn-ball toys
 * - brass / forged_metal: brass post ball-finials, dry hammered-brass feeding bowl & spout fixture
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c9_exh_rare_companion_paddock';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '伙伴栖息栏',
  nameEn: 'Rare Companion Rest Paddock',
  lore: '圆角白石矮栏与杉木雕花栅门围出温暖草垫软窝，栏内配有黄铜食饮盆、栖木横杆与遮阴木棚，供珍奇伙伴安稳歇息。',
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  polityId: 'commonwealth_freeport',
  tags: Object.freeze(['furnishings', 'hub_exhibit', 'companion', 'paddock', 'pet_bed']),
});

const VS = 0.02;
const GRID_W = 138;
const GRID_H = 72;
const GRID_D = 114;

export const spec = Object.freeze({
  id: entryId,
  name: '伙伴栖息栏',
  nameEn: 'Rare Companion Rest Paddock',
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'timber', 'tile', 'fabric', 'thatch', 'brass']),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  functionalSlotType: 'pet_bed',
  footprintW: 2,
  footprintD: 2,
  socketRole: 'assign_rare_companion',
  actionId: 'interact_companion_paddock',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_paddock_gate',
      role: 'assign_rare_companion',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.42 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.44, z: 1.02 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.56 }) }),
    }),
  ]),
});

export const propMeta = furnishingMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'birch_wicket_gate',
    node: 'birch_wicket_gate',
    mode: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.25,
    speed: 1.0,
    pivot: Object.freeze([-0.26, 0.34, 0.94]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_paddock_gate","kind":"control","socket":"sock_paddock_gate","node":"birch_wicket_gate","at":[0,0.44,1.02],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    kerbStone: paint('ashlar', 0x767870),
    cobble: paint('ashlar', 0x595c55),
    turfGrass: paint('plaster', 0x4d8c46),
    birchFence: paint('timber', 0xd6c3a5),
    cedarRoof: paint('tile', 0x8c4a2e),
    timberPost: paint('timber', 0x6e472b),
    fleeceWarm: paint('silk', 0xebd9bd),
    cushionCoral: paint('silk', 0xc95b48),
    brass: paint('metal', 0xdba948),
    agedBronze: paint('metal', 0x997032),
    toyBlue: paint('silk', 0x2563eb),
    toyGold: paint('silk', 0xeab308),
  };
}

function stampGableCanopy(g, x0, x1, z0, z1, yBase, peakH, roofFn, beamFn, trimFn) {
  const cz = Math.round((z0 + z1) * 0.5);
  const halfD = Math.max(1, Math.floor((z1 - z0) * 0.5));
  g.box(x0 + 2, yBase - 2, z0 + 2, x1 - 2, yBase, z1 - 2, beamFn, 'timber');
  for (let dy = 0; dy <= peakH; dy += 1) {
    const inset = Math.round((dy / peakH) * halfD);
    const rz0 = z0 + inset;
    const rz1 = z1 - inset;
    if (rz0 <= rz1) {
      g.box(x0, yBase + dy, rz0, x1, yBase + dy, Math.min(rz0 + 2, rz1), roofFn, 'tile');
      g.box(x0, yBase + dy, Math.max(rz1 - 2, rz0), x1, yBase + dy, rz1, roofFn, 'tile');
      if (dy < peakH - 1 && rz0 + 2 < rz1 - 2) {
        g.box(x0 + 2, yBase + dy, rz0 + 2, x0 + 3, yBase + dy, rz1 - 2, trimFn, 'timber');
        g.box(x1 - 3, yBase + dy, rz0 + 2, x1 - 2, yBase + dy, rz1 - 2, trimFn, 'timber');
      }
    }
  }
  g.box(x0 - 1, yBase + peakH, cz - 1, x1 + 1, yBase + peakH + 1, cz + 1, trimFn, 'timber');
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Stone-kerbed lawn & cobble paddock base with stepping flagstones (y = 0..9)
  g.box(4, 0, 4, 133, 5, 109, P.cobble, 'ashlar');
  g.box(6, 5, 6, 131, 8, 107, P.kerbStone, 'ashlar');
  g.box(11, 6, 11, 126, 9, 102, P.turfGrass, 'thatch');
  for (const [sx, sz] of [[68, 92], [64, 78], [56, 65], [46, 54]]) {
    g.ellipsoid(sx, 9, sz, 7.0, 1.5, 5.0, P.kerbStone, 'stone');
  }

  // 2. White-birch carved ball-finial low picket fence & ajar front wicket gate (y = 8..30)
  const fencePosts = [
    [9, 9], [40, 9], [70, 9], [100, 9], [128, 9],
    [9, 40], [9, 72], [9, 104],
    [128, 40], [128, 72], [128, 104],
    [42, 104], [56, 104], [82, 104], [98, 104],
  ];
  for (const [px, pz] of fencePosts) {
    g.box(px - 2, 8, pz - 2, px + 2, 26, pz + 2, P.birchFence, 'timber');
    g.ellipsoid(px, 28, pz, 3.0, 2.8, 3.0, P.brass, 'brass');
  }
  for (const ry of [13, 22]) {
    g.box(9, ry, 8, 128, ry + 2, 10, P.birchFence, 'timber');
    g.box(8, ry, 9, 10, ry + 2, 104, P.birchFence, 'timber');
    g.box(127, ry, 9, 129, ry + 2, 104, P.birchFence, 'timber');
    g.box(9, ry, 103, 56, ry + 2, 105, P.birchFence, 'timber');
    g.box(82, ry, 103, 128, ry + 2, 105, P.birchFence, 'timber');
  }
  for (let x = 15; x <= 122; x += 7) {
    g.box(x, 9, 8, x + 1, 24, 10, P.birchFence, 'timber');
    if (x < 52 || x > 86) {
      g.box(x, 9, 103, x + 1, 24, 105, P.birchFence, 'timber');
    }
  }
  for (let z = 16; z <= 98; z += 7) {
    g.box(8, 9, z, 10, 24, z + 1, P.birchFence, 'timber');
    g.box(127, 9, z, 129, 24, z + 1, P.birchFence, 'timber');
  }
  // Carved birch wicket gate leaf is built as a separate hinged child node around its left hinge post

  // 3. Rear-left pitched timber sun-canopy pavilion & plush coral-fleece nest bed (y = 9..67)
  for (const [cx, cz] of [[16, 16], [64, 16], [16, 56], [64, 56]]) {
    g.box(cx - 2, 9, cz - 2, cx + 2, 52, cz + 2, P.timberPost, 'timber');
  }
  stampGableCanopy(g, 12, 68, 12, 60, 52, 14, P.cedarRoof, P.timberPost, P.birchFence);
  g.ellipsoid(40, 13, 36, 19, 4.5, 15, P.cushionCoral, 'fabric');
  g.ellipsoid(40, 15, 36, 14, 3.5, 11, P.fleeceWarm, 'fabric');

  // 4. Front-right dry carved-stone & hammered-brass companion feeding trough (no fake water voxels)
  g.box(88, 9, 62, 118, 19, 86, P.kerbStone, 'stone');
  g.clearBox(92, 14, 66, 114, 20, 82);
  g.box(92, 13, 66, 114, 15, 82, P.agedBronze, 'brass');
  g.box(113, 17, 72, 118, 26, 76, P.kerbStone, 'stone');
  g.box(109, 22, 73, 114, 24, 75, P.brass, 'brass');

  // 5. Companion climbing perch stand & colorful yarn-ball toys
  g.box(92, 9, 24, 114, 12, 42, P.timberPost, 'timber');
  g.box(95, 12, 31, 98, 38, 34, P.timberPost, 'timber');
  g.box(108, 12, 31, 111, 30, 34, P.timberPost, 'timber');
  g.box(91, 37, 27, 104, 40, 38, P.birchFence, 'timber');
  g.box(103, 29, 28, 116, 32, 37, P.birchFence, 'timber');
  g.ellipsoid(90, 13, 46, 4.2, 4.0, 4.2, P.toyBlue, 'fabric');
  g.ellipsoid(99, 12, 48, 3.6, 3.5, 3.6, P.toyGold, 'fabric');

  rawCtx?.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, { ...rawCtx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    entryId: resolvedId,
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });

  handle.entryId = resolvedId;
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  const gateGrid = grid(24, 20, 12, VS);
  strand(gateGrid, [[1, 5, 2], [19, 5, 7]], P.birchFence, 1.5, 'timber');
  strand(gateGrid, [[1, 14, 2], [19, 14, 7]], P.birchFence, 1.5, 'timber');
  gateGrid.box(1, 1, 1, 3, 17, 3, P.birchFence, 'timber');
  gateGrid.box(9, 2, 3, 11, 16, 5, P.birchFence, 'timber');
  gateGrid.box(18, 1, 6, 20, 17, 8, P.birchFence, 'timber');
  const gateHandle = buildCraftAssetHandle(`${resolvedId}__birch_wicket_gate`, gateGrid, {
    voxelSizeMeters: VS,
    lodLevel: lod,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.54,
    metalness: 0.08,
  });
  const gateBuffers = gateHandle.object3D?.buffers ?? [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const buf of gateBuffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? minX : 0;
  const oy = Number.isFinite(minY) ? (minY + maxY) * 0.5 : 0;
  const oz = Number.isFinite(minZ) ? minZ : 0;
  for (const buf of gateBuffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = Math.round((pos[i] - ox) * 10000) / 10000;
      pos[i + 1] = Math.round((pos[i + 1] - oy) * 10000) / 10000;
      pos[i + 2] = Math.round((pos[i + 2] - oz) * 10000) / 10000;
    }
    if (!buf.materialKey) buf.materialKey = 'timber';
    buf.name = buf.materialKey;
  }
  const gatePivot = kineticParts[0].pivot;
  const gateNode = {
    name: 'birch_wicket_gate',
    isBone: true,
    position: { x: gatePivot[0], y: gatePivot[1], z: gatePivot[2] },
    pivot: [gatePivot[0], gatePivot[1], gatePivot[2]],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: gateBuffers,
    children: [],
  };
  handle.object3D.children = [...(handle.object3D.children ?? []), gateNode];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === 'birch_wicket_gate') return gateNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export const buildVisual = build;
export default build;
