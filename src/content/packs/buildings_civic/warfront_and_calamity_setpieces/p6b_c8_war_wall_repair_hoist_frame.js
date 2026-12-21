/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_wall_repair_hoist_frame.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel prop:
 * `c8_war_wall_repair_hoist_frame` (修城滑车架 / Wall Repair Hoist Frame).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded granite leveling pads, suspended dressed limestone wall block, waiting stone stack
 *  - timber: heavy elm sleeper skids, oak tie-beams, twin gantry columns, A-frame braces, pine winch deck, lifting pallet
 *  - forged_metal: column collar straps, pulley housings, sling chains, ratchet winch gear & crank handles
 *  - brass: overhead dual pulley sheaves, guide sheave, worksite storm lantern cap
 *  - thatch: taut multi-fall hemp hoisting ropes, steadying guide-rope, coiled winch cable
 *  - plaster: lime mortar inside the mason's timber bucket
 *  - emissive_glow: warm worksite storm lantern hanging from the left gantry column
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_wall_repair_hoist_frame';

const VS = 0.032; // 3.2cm micro-voxel -> ~2.43m x 3.55m x 2.43m wall-repair gantry hoist
const GRID_W = 88;
const GRID_H = 112;
const GRID_D = 84;
const CX = 44;

export const spec = Object.freeze({
  id: entryId,
  name: '修城滑车架',
  nameEn: 'Wall Repair Hoist Frame',
  category: 'prop',
  subCategory: 'warfront_engineering_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'timber',
    'forged_metal',
    'brass',
    'thatch',
    'plaster',
    'emissive_glow',
  ]),
  tags: Object.freeze(['warfront', 'postwar_repair', 'hoist_gantry', 'masonry_crane']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hoist_winch_drum',
    node: 'hoist_winch_drum',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.6,
    pivot: Object.freeze([0, 0.86, 0.67]),
  }),
]);

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'warfront_engineering_prop',
  functionalSlotType: 'warfront_hoist_frame',
  socketRole: 'crank_repair_winch',
  actionId: 'operate_wall_hoist',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_repair_winch_crank',
      role: 'crank_repair_winch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.82 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.62 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'operate_wall_hoist',
      kind: 'control',
      socket: 'sock_repair_winch_crank',
      node: 'hoist_winch_drum',
      at: Object.freeze([0, 0.92, 0.82]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'worksite_lantern_light',
      kind: 'light',
      socket: 'sock_repair_winch_crank',
      at: Object.freeze([-0.70, 1.88, -0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});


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
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const graniteAshlar = paint('ashlar', 0x6b6f78);
  const warmLimestone = paint('ashlar', 0xc9bfa8);
  const chalkWhite = paint('plaster', 0xe8e2d5);
  const darkOak = paint('timber', 0x472f1e);
  const weatheredElm = paint('timber', 0x6b4b32);
  const warmFir = paint('timber', 0x875b39);
  const pinePlank = paint('timber', 0xb0804e);
  const hempCoil = paint('thatch', 0xa88c5c);
  const forgedIron = paint('metal', 0x2a2f38);
  const chasedBrass = paint('metal', 0xd6a444);

  // =========================================================================
  // 1. GROUNDED STONE LEVELING PADS, ELM SLEEPER SKIDS & WINCH DECK (y = 0..12)
  // =========================================================================
  for (const sx of [16, 72]) {
    for (const sz of [8, 40, 74]) {
      g.box(sx - 6, 0, sz - 5, sx + 6, 4, sz + 5, graniteAshlar, 'ashlar');
    }
    g.box(sx - 4, 4, 4, sx + 4, 10, 79, weatheredElm, 'timber');
  }
  for (const tz of [8, 26, 54, 74]) {
    g.box(12, 5, tz - 3, 76, 10, tz + 3, darkOak, 'timber');
  }
  for (let z = 54; z <= 76; z += 5) {
    g.box(18, 10, z, 70, 12, Math.min(77, z + 3), pinePlank, 'timber');
  }

  // =========================================================================
  // 2. TWIN-COLUMN ELM GANTRY FRAME, A-FRAME BRACES & HEADER CAP (y = 10..110)
  // =========================================================================
  for (const gx of [16, 72]) {
    g.box(gx - 4, 10, 36, gx + 4, 100, 44, weatheredElm, 'timber');
    g.box(gx - 5, 10, 35, gx + 5, 16, 45, forgedIron, 'forged_metal');
    g.box(gx - 5, 92, 35, gx + 5, 98, 45, forgedIron, 'forged_metal');
    // Front & rear diagonal A-frame timber struts
    strand(g, [[gx, 10, 10], [gx, 82, 38]], darkOak, 3, 'timber');
    strand(g, [[gx, 10, 72], [gx, 82, 42]], darkOak, 3, 'timber');
    g.box(gx - 2, 44, 22, gx + 2, 49, 58, warmFir, 'timber');
  }

  g.box(6, 98, 34, 82, 106, 46, darkOak, 'timber');
  g.box(10, 106, 32, 78, 110, 48, weatheredElm, 'timber');
  for (const s of [-1, 1]) {
    const px = CX + s * 28;
    strand(g, [[px, 76, 40], [px - s * 14, 98, 40]], warmFir, 3, 'timber');
    g.box(px - 4, 97, 33, px + 4, 107, 47, forgedIron, 'forged_metal');
  }

  // =========================================================================
  // 3. OVERHEAD DUAL PULLEY BLOCK & SUSPENDED STONE-LIFTING CRADLE
  // =========================================================================
  g.box(CX - 6, 86, 36, CX + 6, 98, 44, forgedIron, 'forged_metal');
  g.ellipsoid(CX - 2, 90, 40, 2, 5, 5, chasedBrass, 'brass');
  g.ellipsoid(CX + 2, 90, 40, 2, 5, 5, chasedBrass, 'brass');
  g.box(CX - 4, 88, 52, CX + 4, 98, 58, forgedIron, 'forged_metal');
  g.ellipsoid(CX, 91, 55, 2, 4, 4, chasedBrass, 'brass');

  // Suspended hook block, hoisting ropes, sling chains & dressed limestone block
  g.box(CX - 4, 56, 37, CX + 4, 63, 43, forgedIron, 'forged_metal');
  strand(g, [[CX - 3, 88, 39], [CX - 3, 62, 39]], hempCoil, 1, 'thatch');
  strand(g, [[CX + 3, 88, 41], [CX + 3, 62, 41]], hempCoil, 1, 'thatch');
  for (const sx of [-12, 12]) {
    for (const sz of [31, 49]) {
      strand(g, [[CX, 57, 40], [CX + sx, 33, sz]], forgedIron, 1, 'forged_metal');
    }
  }
  g.box(CX - 14, 29, 29, CX + 14, 33, 51, darkOak, 'timber');
  g.box(CX - 11, 33, 32, CX + 11, 48, 48, warmLimestone, 'ashlar');
  g.box(CX - 12, 39, 31, CX + 12, 41, 49, hempCoil, 'thatch');

  // Front mooring post & taut steadying guide-rope
  g.box(24, 5, 10, 29, 24, 15, darkOak, 'timber');
  g.box(23, 20, 9, 30, 23, 16, forgedIron, 'forged_metal');
  strand(g, [[CX - 12, 31, 31], [27, 21, 13]], hempCoil, 1, 'thatch');

  // =========================================================================
  // 4. REAR GEARED RATCHET WINCH, WAITING STONE STACK & WORKSITE LANTERN
  // =========================================================================
  for (const wx of [30, 58]) {
    g.box(wx - 3, 12, 58, wx + 3, 32, 68, darkOak, 'timber');
    g.box(wx - 4, 24, 60, wx + 4, 30, 66, forgedIron, 'forged_metal');
  }
  const drumG = grid(GRID_W, GRID_H, GRID_D, VS);
  drumG.box(27, 24, 61, 61, 29, 65, pinePlank, 'timber');
  drumG.box(35, 22, 59, 53, 31, 67, hempCoil, 'thatch');
  drumG.ellipsoid(28, 27, 63, 2, 7, 7, forgedIron, 'forged_metal');
  strand(drumG, [[23, 27, 63], [23, 36, 63], [19, 36, 63]], forgedIron, 1, 'forged_metal');
  strand(drumG, [[65, 27, 63], [65, 18, 63], [69, 18, 63]], forgedIron, 1, 'forged_metal');
  strand(g, [[CX, 91, 43], [CX, 91, 55], [CX, 30, 63]], hempCoil, 1, 'thatch');

  // Waiting stack of freshly dressed wall blocks & mason's lime-mortar bucket
  g.box(46, 5, 10, 68, 15, 23, warmLimestone, 'ashlar');
  g.box(48, 15, 12, 66, 24, 22, graniteAshlar, 'ashlar');
  lathe(g, 36, 18, [[5, 4], [12, 5], [14, 5]], warmFir, 'timber');
  lathe(g, 36, 18, [[13, 4], [14, 4]], chalkWhite, 'plaster');

  // Worksite brass storm lantern hung from left gantry column (emissive_glow)
  g.box(20, 62, 38, 25, 65, 42, chasedBrass, 'brass');
  g.box(21, 55, 39, 24, 62, 41, 0xffc64f, 'emissive_glow');
  g.box(20, 53, 38, 25, 55, 42, forgedIron, 'forged_metal');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  const lodLevel = effectiveCtx?.lodLevel ?? effectiveCtx?.lod ?? 0;
  attachKineticChild(handle, g, drumG, kineticParts[0], lodLevel >= 1 ? 2 : 1, VS);
  return handle;
}

export const buildVisual = build;
export default build;
