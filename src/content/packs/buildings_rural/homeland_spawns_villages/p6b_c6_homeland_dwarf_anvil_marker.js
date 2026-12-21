/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_dwarf_anvil_marker.js
 * Pack: pack_c6_homeland_spawns_villages
 * Standalone hard-surface micro-voxel prop: `c6_homeland_dwarf_anvil_marker` (铁砧界碑 / Iron-Anvil Clan Territory Marker).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped dark schist plinth and grey granite square pillar
 * - forged_metal / brass / iron: riveted copper collar bands, crossed guild-hammer emblem, cast-iron anvil crown, windproof brass lantern bracket
 * - emissive_lamp: warm amber kerosene road-lamp core
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dwarf_anvil_marker';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '铁砧界碑',
  nameEn: 'Iron-Anvil Clan Territory Marker',
  lore: '灰花岗岩方柱顶端嵌铸黑铁小砧头的矿区界标，四面凿有工匠行会锤纹，侧臂悬着一盏耐风雪的黄铜煤油指路灯。',
  category: 'prop',
  subCategory: 'homeland_stele',
  polityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['homeland', 'dwarf', 'anvil', 'marker', 'copperanvil']),
});

const VS = 0.0075;
const GRID_W = 86;
const GRID_H = 134;
const GRID_D = 72;
const CX = 41;
const CZ = 36;

export const spec = Object.freeze({
  id: entryId,
  name: '铁砧界碑',
  nameEn: 'Iron-Anvil Clan Territory Marker',
  category: 'prop',
  subCategory: 'homeland_stele',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'forged_metal', 'brass', 'iron', 'emissive_lamp']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'homeland_stele',
  functionalSlotType: 'homeland_territory_marker',
  isLandmarkStele: true,
  socketRole: 'read_territory_stele',
  actionId: 'inspect_dwarf_anvil_marker',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stele_front',
      role: 'read_territory_stele',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.44, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kerosene_way_lantern',
    node: 'kerosene_way_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.05,
    speed: 1.4,
    pivot: Object.freeze([-0.22, 0.58, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_stele_front","kind":"control","socket":"sock_stele_front","at":[0,0.44,0.22],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    darkSchist: paint('ashlar', 0x2c313b),
    dwarfGranite: paint('ashlar', 0x626a78),
    lightGranite: paint('ashlar', 0x7c8492),
    forgedCopper: paint('metal', 0xa65836),
    agedBrass: paint('metal', 0x9b7734),
    brightBrass: paint('metal', 0xd6ad4b),
    darkIron: paint('metal', 0x232832),
    forgedSteel: paint('metal', 0x4b5362),
    lampGlow: paint('metal', 0xffb84d),
  };
}


function measureGridBounds(voxelGrid) {
  const { cells, dimX, dimY, dimZ } = voxelGrid;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function attachKineticChild(handle, rootGrid, partGrid, partSpec, lodStep, vs) {
  const rB = measureGridBounds(rootGrid);
  const pB = measureGridBounds(partGrid);
  if (rB.maxX < 0 || pB.maxX < 0) return;
  const partMeshed = partGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = partSpec.pivot;
  const rootOffX = -((rB.minX + rB.maxX + 1) * 0.5) * vs;
  const rootOffY = -(rB.minY * vs);
  const rootOffZ = -((rB.minZ + rB.maxZ + 1) * 0.5) * vs;
  const pCenterX = ((pB.minX + pB.maxX + 1) * 0.5) * vs;
  const pCenterY = ((pB.minY + pB.maxY + 1) * 0.5) * vs;
  const pCenterZ = ((pB.minZ + pB.maxZ + 1) * 0.5) * vs;
  const dx = pCenterX + rootOffX - px;
  const dy = pCenterY + rootOffY - py;
  const dz = pCenterZ + rootOffZ - pz;
  for (const buf of partMeshed.buffers) {
    const pos = buf.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += dx;
        pos[i + 1] += dy;
        pos[i + 2] += dz;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.x += dx; buf.bounds.max.x += dx;
      buf.bounds.min.y += dy; buf.bounds.max.y += dy;
      buf.bounds.min.z += dz; buf.bounds.max.z += dz;
    }
  }
  const childNode = {
    isObject3D: true,
    type: 'Group',
    name: partSpec.node,
    position: { x: px, y: py, z: pz },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: partMeshed.bounds ? {
      min: { x: partMeshed.bounds.min.x + dx, y: partMeshed.bounds.min.y + dy, z: partMeshed.bounds.min.z + dz },
      max: { x: partMeshed.bounds.max.x + dx, y: partMeshed.bounds.max.y + dy, z: partMeshed.bounds.max.z + dz },
    } : null,
    buffers: partMeshed.buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childNode);
  if (handle.stats && partMeshed.stats) {
    handle.stats = {
      ...handle.stats,
      vertexCount: (handle.stats.vertexCount || 0) + (partMeshed.stats.vertexCount || 0),
      drawCalls: (handle.stats.drawCalls || 0) + (partMeshed.stats.drawCalls || 0),
    };
    handle.object3D.stats = handle.stats;
    if (handle.object3D.userData) handle.object3D.userData.stats = handle.stats;
  }
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Stepped dark schist & granite plinth with corner copper anchor bollards (y = 0..22)
  g.box(CX - 30, 0, CZ - 26, CX + 30, 10, CZ + 26, P.darkSchist, 'ashlar');
  g.box(CX - 24, 10, CZ - 20, CX + 24, 20, CZ + 20, P.dwarfGranite, 'ashlar');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(CX + sx * 23 - 2, 8, CZ + sz * 19 - 2, CX + sx * 23 + 2, 22, CZ + sz * 19 + 2, P.forgedCopper, 'forged_metal');
      g.box(CX + sx * 23 - 1, 22, CZ + sz * 19 - 1, CX + sx * 23 + 1, 24, CZ + sz * 19 + 1, P.brightBrass, 'brass');
    }
  }

  // 2. Square grey granite boundary column with three riveted copper collar bands (y = 20..97)
  g.box(CX - 16, 20, CZ - 14, CX + 16, 97, CZ + 14, P.dwarfGranite, 'ashlar');
  for (const hy of [24, 56, 91]) {
    g.box(CX - 18, hy, CZ - 16, CX + 18, hy + 4, CZ + 16, P.forgedCopper, 'forged_metal');
  }
  // Chamfered vertical corner flutes on shaft
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(CX + sx * 15, 28, CZ + sz * 13, CX + sx * 16, 90, CZ + sz * 14, P.lightGranite, 'stone');
    }
  }

  // Front & rear guild crossed-hammer relief medallion
  for (const sz of [-1, 1]) {
    const faceZ = CZ + sz * 15;
    g.ellipsoid(CX, 58, faceZ, 11, 14, 2.4, P.forgedCopper, 'forged_metal');
    g.ellipsoid(CX, 58, faceZ + sz, 8.5, 11, 1.8, P.darkIron, 'iron');
    strand(g, [[CX - 5, 51, faceZ + sz * 2], [CX + 5, 65, faceZ + sz * 2]], P.brightBrass, 1.2, 'brass');
    strand(g, [[CX + 5, 51, faceZ + sz * 2], [CX - 5, 65, faceZ + sz * 2]], P.brightBrass, 1.2, 'brass');
  }

  // 3. Cast-iron dwarven anvil crown mounted atop the granite pillar (y = 97..129)
  g.box(CX - 15, 97, CZ - 11, CX + 15, 104, CZ + 11, P.darkIron, 'iron');
  g.box(CX - 9, 104, CZ - 8, CX + 9, 114, CZ + 8, P.forgedSteel, 'forged_metal');
  g.box(CX - 19, 114, CZ - 10, CX + 15, 126, CZ + 10, P.darkIron, 'iron');
  g.box(CX - 19, 125, CZ - 10, CX + 15, 128, CZ + 10, P.forgedCopper, 'forged_metal');
  // Tapered anvil horn pointing +X
  for (let hx = 15; hx <= 30; hx += 1) {
    const r = Math.max(1.2, 7.6 - (hx - 15) * 0.42);
    g.ellipsoid(CX + hx, 121, CZ, 1.2, r * 0.75, r, P.darkIron, 'iron');
  }

  // 4. Side cantilever bracket (-X) with windproof brass kerosene road lantern
  g.box(CX - 33, 79, CZ - 2, CX - 17, 83, CZ + 2, P.forgedCopper, 'forged_metal');
  strand(g, [[CX - 17, 68, CZ], [CX - 30, 80, CZ]], P.forgedCopper, 1.4, 'forged_metal');
  const lanternG = grid(GRID_W, GRID_H, GRID_D, VS);
  lanternG.box(CX - 31, 74, CZ - 1, CX - 29, 79, CZ + 1, P.darkIron, 'iron');
  lathe(lanternG, CX - 30, CZ, [[56, 3.6], [61, 6.2], [71, 6.2], [76, 3.2]], P.lampGlow, 'emissive_lamp');
  lanternG.box(CX - 36, 72, CZ - 6, CX - 24, 74, CZ + 6, P.agedBrass, 'brass');
  lanternG.box(CX - 35, 55, CZ - 5, CX - 25, 57, CZ + 5, P.agedBrass, 'brass');
  for (const dx of [-5, 5]) {
    for (const dz of [-5, 5]) {
      lanternG.box(CX - 30 + dx, 57, CZ + dz, CX - 30 + dx, 72, CZ + dz, P.darkIron, 'iron');
    }
  }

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
  attachKineticChild(handle, g, lanternG, kineticParts[0], lod >= 1 ? 2 : 1, VS);

  return handle;
}

export const buildVisual = build;
export default build;
