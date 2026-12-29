/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_demon_twinhorn_stele.js
 * Pack: pack_c6_homeland_spawns_villages
 * Standalone hard-surface micro-voxel prop: `c6_homeland_demon_twinhorn_stele` (双角界碑 / Twin-Horned Slate Valley Boundary Stele).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped dark schist valley base, tapered slate stele body, symmetrical curved twin slate horns, shade-moss tufts
 * - forged_metal / iron: inlaid purple-copper valley direction plaque, wrought-iron relief frame and crystal cradle
 * - emissive_rune / emissive_lamp: glowing amethyst ward-rune sigil and hovering faceted violet crystal core
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_demon_twinhorn_stele';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '双角界碑',
  nameEn: 'Twin-Horned Slate Valley Boundary Stele',
  lore: '顶端雕成对称双弯角轮廓的深灰片岩谷口界碑，碑面嵌有辨识方向与避瘴小径的紫铜铭牌，石座边长满耐阴青苔。',
  category: 'prop',
  subCategory: 'homeland_stele',
  polityId: 'neutral_mistfen_apothecary_coven',
  tags: Object.freeze(['homeland', 'demonfolk', 'twinhorn', 'stele', 'mistfen']),
});

const VS = 0.0075;
const GRID_W = 90;
const GRID_H = 154;
const GRID_D = 74;
const CX = 45;
const CZ = 37;

export const spec = Object.freeze({
  id: entryId,
  name: '双角界碑',
  nameEn: 'Twin-Horned Slate Valley Boundary Stele',
  category: 'prop',
  subCategory: 'homeland_stele',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'forged_metal', 'iron', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'homeland_stele',
  functionalSlotType: 'homeland_territory_marker',
  isLandmarkStele: true,
  socketRole: 'read_territory_stele',
  actionId: 'inspect_demon_twinhorn_stele',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stele_front',
      role: 'read_territory_stele',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: 0.16 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'amethyst_ward_crystal',
    node: 'amethyst_ward_crystal',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.2,
    pivot: Object.freeze([0, 0.91, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_stele_front","kind":"control","socket":"sock_stele_front","at":[0,0.48,0.16],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    darkSchist: paint('ashlar', 0x262832),
    ravineSchist: paint('ashlar', 0x393d4a),
    purpleSlate: paint('ashlar', 0x453b52),
    wormwoodMoss: paint('plaster', 0x455e43),
    purpleCopper: paint('metal', 0x7b4a5e),
    darkIron: paint('metal', 0x1f222a),
    amethystGlaze: paint('metal', 0x9958d6),
    amethystGlow: paint('metal', 0xc782ff),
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

  // 1. Stepped dark schist valley base with shade-loving moss cushions (y = 0..18)
  g.box(CX - 32, 0, CZ - 24, CX + 32, 9, CZ + 24, P.darkSchist, 'ashlar');
  g.box(CX - 25, 9, CZ - 19, CX + 25, 18, CZ + 19, P.ravineSchist, 'ashlar');
  g.ellipsoid(CX - 24, 11, CZ + 16, 8.2, 4.2, 6.2, P.wormwoodMoss, 'stone');
  g.ellipsoid(CX + 23, 11, CZ - 15, 7.2, 4.2, 6.2, P.wormwoodMoss, 'stone');
  g.ellipsoid(CX - 18, 10, CZ - 17, 6.5, 3.6, 5.2, P.wormwoodMoss, 'stone');

  // 2. Tapered slate boundary stele body with purple-copper plaque & glowing ward sigil (y = 18..99)
  for (let y = 18; y <= 99; y += 1) {
    const w = 18 - Math.floor((y - 18) / 26);
    g.box(CX - w, y, CZ - 9, CX + w, y, CZ + 9, P.darkSchist, 'ashlar');
  }
  // Front & rear inlaid purple-copper direction plaques framed in wrought iron
  g.box(CX - 11, 34, CZ + 9, CX + 11, 74, CZ + 10, P.purpleCopper, 'forged_metal');
  for (let i = 0; i < 2; i += 1) {
    strand(g, [
      [CX - 12 + i, 33 + i, CZ + 10 + i],
      [CX + 12 - i, 33 + i, CZ + 10 + i],
      [CX + 12 - i, 75 - i, CZ + 10 + i],
      [CX - 12 + i, 75 - i, CZ + 10 + i],
      [CX - 12 + i, 33 + i, CZ + 10 + i],
    ], P.darkIron, 1, 'iron');
  }
  strand(g, [[CX, 42, CZ + 11], [CX, 66, CZ + 11]], P.amethystGlow, 1.1, 'emissive_rune');
  strand(g, [[CX - 7, 54, CZ + 11], [CX + 7, 54, CZ + 11]], P.amethystGlow, 1.1, 'emissive_rune');
  g.box(CX - 10, 36, CZ - 10, CX + 10, 72, CZ - 9, P.purpleCopper, 'forged_metal');

  // 3. Symmetrical curved twin slate horns & wrought-iron brace struts (y = 88..150)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [CX + s * 13, 88, CZ],
        [CX + s * 27, 104, CZ],
        [CX + s * 31, 124, CZ],
        [CX + s * 21, 142, CZ],
        [CX + s * 9, 149, CZ],
      ],
      P.purpleSlate,
      4.3,
      'stone',
    );
    strand(g, [[CX + s * 26, 118, CZ], [CX + s * 9, 118, CZ]], P.darkIron, 1.6, 'iron');
  }

  // 4. Iron pedestal cradle & faceted glowing amethyst ward crystal between twin horns (y = 97..136)
  lathe(g, CX, CZ, [[97, 8.2], [104, 3.6], [109, 5.2]], P.darkIron, 'iron');
  const crystalG = grid(GRID_W, GRID_H, GRID_D, VS);
  for (let y = 107; y <= 135; y += 1) {
    const dy = Math.abs(y - 121) / 14.5;
    const r = Math.max(1.5, 10.2 * (1 - dy * 0.82));
    crystalG.ellipsoid(
      CX,
      y,
      CZ,
      r,
      1,
      r * 0.85,
      y % 4 === 0 ? P.amethystGlaze : P.amethystGlow,
      'emissive_rune',
    );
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
  attachKineticChild(handle, g, crystalG, kineticParts[0], lod >= 1 ? 2 : 1, VS);

  return handle;
}

export const buildVisual = build;
export default build;
