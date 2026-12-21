/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_pendulum_greataxe_rig.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_pendulum_greataxe_rig` (钟摆往复斧架 / Pendulum Swinging Greataxe Frame).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded bluestone plinth, cut-stone deck, recessed scratched blade channel
 *  - forged_metal / iron: twin gantry columns, diagonal steel truss bracing, overhead crossbeam, pendulum arm, double-edged cold-iron greataxe blade
 *  - brass: column pedestals, overhead clockwork escapement gearbox, twin 12-tooth brass gears, axe mounting hub
 *  - emissive_glow: glowing amber hazard warning core at the escapement axle
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_pendulum_greataxe_rig';

const VS = 0.014; // 1.4cm micro-voxel -> ~1.40m x 1.82m x 0.84m swinging greataxe gantry rig
const GRID_W = 112;
const GRID_H = 132;
const GRID_D = 80;
const CX = 56;
const CZ = 40;

export const spec = Object.freeze({
  id: entryId,
  name: '钟摆往复斧架',
  nameEn: 'Pendulum Swinging Greataxe Frame',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  polityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'forged_metal',
    'brass',
    'iron',
    'emissive_glow',
  ]),
  tags: Object.freeze(['deepwell_trap', 'pendulum_blade', 'escapement_gear', 'timing_hazard']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'pendulum_greataxe_arm',
    node: 'pendulum_greataxe_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.52,
    speed: 1.35,
    pivot: Object.freeze([0, 1.58, 0]),
  }),
]);

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_pendulum_greataxe',
  socketRole: 'jam_escapement_gear',
  actionId: 'lock_pendulum_greataxe',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_escapement_clutch',
      role: 'jam_escapement_gear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.64, y: 0.95, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lock_pendulum_greataxe',
      kind: 'control',
      socket: 'sock_escapement_clutch',
      at: Object.freeze([0.64, 0.95, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'blade_scrape_clue',
      kind: 'clue',
      socket: 'sock_escapement_clutch',
      at: Object.freeze([0, 0.18, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const basaltCurb = paint('ashlar', 0x262a33);
  const bluestoneTile = paint('ashlar', 0x3b4250);
  const bluestoneAshlar = paint('ashlar', 0x555e70);
  const darkIron = paint('metal', 0x232730);
  const forgedSteel = paint('metal', 0x626d80);
  const brightBlade = paint('metal', 0xd8e2f0);
  const agedBrass = paint('metal', 0x997030);
  const brightBrass = paint('metal', 0xd9a84a);

  // =========================================================================
  // 1. GROUNDED BLUESTONE PLINTH & RECESSED SCRATCHED BLADE CHANNEL (y = 0..14)
  // =========================================================================
  g.box(6, 0, 10, 105, 3, 69, basaltCurb, 'ashlar');
  g.box(6, 4, 10, 105, 8, 69, bluestoneTile, 'ashlar');
  g.box(10, 9, 14, 101, 14, 65, bluestoneAshlar, 'ashlar');
  // Carve recessed central swing channel across the stone base
  g.clearBox(22, 10, CZ - 4, 89, 15, CZ + 4);
  // Steel channel liner & bright scrape marks from repeated greataxe swings
  g.box(22, 9, CZ - 4, 89, 9, CZ + 4, darkIron, 'forged_metal');
  for (let x = 24; x <= 87; x += 4) {
    g.box(x, 9, CZ - 3, x + 1, 9, CZ + 3, forgedSteel, 'forged_metal');
  }
  g.box(22, 14, CZ - 5, 89, 14, CZ - 5, brightBlade, 'forged_metal');
  g.box(22, 14, CZ + 5, 89, 14, CZ + 5, brightBlade, 'forged_metal');

  // =========================================================================
  // 2. TWIN FORGED-IRON GANTRY COLUMNS & DIAGONAL TRUSS BRACING (y = 15..112)
  // =========================================================================
  for (const colX of [16, 95]) {
    // Aged-brass column base pedestal
    g.box(colX - 4, 15, 22, colX + 4, 20, 57, agedBrass, 'brass');
    // Twin vertical dark-iron gantry uprights per side
    for (const pz of [26, 52]) {
      g.box(colX - 3, 21, pz - 2, colX + 3, 112, pz + 2, darkIron, 'forged_metal');
      // Mid-height riveted brass reinforcement collars
      for (const cy of [46, 78]) {
        g.box(colX - 4, cy, pz - 3, colX + 4, cy + 3, pz + 3, agedBrass, 'brass');
      }
    }
    // Forged-steel diagonal X-truss bracing between front & rear uprights
    strand(g, [[colX, 32, 26], [colX, 70, 52], [colX, 106, 26]], forgedSteel, 1.3, 'forged_metal');
    strand(g, [[colX, 32, 52], [colX, 70, 26], [colX, 106, 52]], darkIron, 1.1, 'forged_metal');
    // Inner foot buttress strut into stone deck
    const inward = colX < CX ? 12 : -12;
    strand(g, [[colX, 24, 26], [colX + inward, 15, 26]], darkIron, 1.8, 'forged_metal');
    strand(g, [[colX, 24, 52], [colX + inward, 15, 52]], darkIron, 1.8, 'forged_metal');
  }

  // Right-side disarm clutch box & lever handle on +X gantry column
  g.box(99, 60, CZ - 4, 102, 72, CZ + 4, darkIron, 'forged_metal');
  g.box(103, 64, CZ - 2, 103, 68, CZ + 2, 0xf59e0b, 'emissive_glow');
  strand(g, [[102, 66, CZ + 2], [106, 72, CZ + 3]], brightBrass, 1.1, 'brass');

  // =========================================================================
  // 3. OVERHEAD IRON GANTRY BEAM & BRASS ESCAPEMENT GEARBOX (y = 112..129)
  // =========================================================================
  g.box(10, 112, 21, 101, 119, 58, darkIron, 'forged_metal');
  g.box(36, 116, 25, 75, 129, 54, agedBrass, 'brass');
  g.box(38, 129, 27, 73, 130, 52, darkIron, 'forged_metal');

  // Front & rear exposed 12-tooth bright-brass escapement gears + glowing axle core
  for (const gz of [22, 57]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dy = -11; dy <= 11; dy += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 121 && d2 >= 16) {
          g.set(CX + dx, 119 + dy, gz, brightBrass(CX + dx, 119 + dy, gz), 'brass');
        }
      }
    }
    for (let k = 0; k < 12; k += 1) {
      const ang = (k / 12) * Math.PI * 2;
      const tx = Math.round(CX + Math.cos(ang) * 12);
      const ty = Math.round(119 + Math.sin(ang) * 12);
      g.box(tx, ty, gz - 1, tx + 1, ty + 1, gz + 1, brightBrass, 'brass');
    }
    // Glowing amber warning axle core (emissive_glow)
    g.box(CX - 2, 117, gz, CX + 2, 121, gz, 0xf59e0b, 'emissive_glow');
    g.box(CX - 1, 118, gz, CX + 1, 120, gz, 0xfef08a, 'emissive_glow');
  }

  // =========================================================================
  // 4. SUSPENDED DOUBLE-EDGED COLD-IRON GREATAXE PENDULUM (y = 22..114)
  // =========================================================================
  const axTop = [CX, 113, CZ];
  const axHub = [39, 41, CZ];
  strand(g, [axTop, [47, 77, CZ], axHub], darkIron, 2.2, 'forged_metal');
  // Aged-brass heavy axe mounting hub
  g.ellipsoid(axHub[0], axHub[1], CZ, 6, 6, 4, agedBrass, 'brass');
  g.ellipsoid(axHub[0], axHub[1], CZ, 3, 3, 5, brightBrass, 'brass');

  // Half-cell oversampled double-bitted cold-iron greataxe head (6-connected cutting bevels)
  for (let u = -23; u <= 23; u += 0.5) {
    for (let v = -15; v <= 15; v += 0.5) {
      const sideDist = Math.abs(u);
      if (sideDist < 3.5) continue;
      const flare = 5 + (sideDist / 23) * 12;
      if (Math.abs(v) > flare) continue;
      const outerArc = 20 + Math.sqrt(Math.max(0, 225 - v * v)) * 0.22;
      if (sideDist > outerArc) continue;
      const bx = Math.round(axHub[0] + u * 0.92 - v * 0.36);
      const by = Math.round(axHub[1] + u * 0.36 + v * 0.92);
      const isEdge = sideDist > outerArc - 3.0;
      const thick = isEdge ? 0 : 1;
      g.box(
        bx,
        by,
        CZ - thick,
        bx,
        by,
        CZ + thick,
        isEdge ? brightBlade : forgedSteel,
        'forged_metal',
      );
    }
  }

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
  const armG = grid(6, 6, 4, VS);
  armG.box(2, 0, 1, 3, 5, 2, brightBrass, 'brass');
  attachKineticNode(handle, 'pendulum_greataxe_arm', armG, [0, 1.58, 0], effectiveCtx?.lod >= 1 ? 2 : 1, 'brass');
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
