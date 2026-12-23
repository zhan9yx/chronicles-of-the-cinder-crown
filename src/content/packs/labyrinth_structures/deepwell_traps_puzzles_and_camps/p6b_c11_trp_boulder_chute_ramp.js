/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_boulder_chute_ramp.js
 * Phase 6B standalone hard-voxel prop module for `pack_c11_deepwell_traps_puzzles_and_camps`:
 * `c11_trp_boulder_chute_ramp` (滚石斜坡滑口 / Boulder Ramp Chute Gate, Deepwell Floors 12-60).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : dressed bluestone retaining headwall, chute side parapets & buttress piers
 * - `stone`        : multi-faceted granite boulder poised at chute summit & bluestone ramp bed
 * - `iron`         : cast-iron portcullis gate stanchions, overhead crossbeam & chute guide rails
 * - `forged_metal` : quadruple forged-steel fork tines & taut copper trip-wire linkage rod
 * - `brass`        : turned front trip-wire anchor bollards, parapet tie-caps & pawl ratchet box
 * - `crystal`      : subtle amber-red tension indicator bead on trip-wire trigger (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_boulder_chute_ramp';

const VS = 0.014; // 0.014m per voxel (~1.512m x 1.596m x 1.736m)
const GRID_W = 108;
const GRID_H = 114;
const GRID_D = 124;
const CX = 54;
const CZ = 62;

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
  name: '滚石斜坡滑口',
  nameEn: 'Boulder Ramp Chute Gate',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  polityId: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'iron',
    'forged_metal',
    'brass',
    'crystal',
  ]),
  trapMeta: Object.freeze({
    mechanismGroup: 'physical_trap',
    deepwellFloorBand: Object.freeze([12, 60]),
    triggerAction: 'trip_copper_wire_at_chute_exit',
    disarmAction: 'clip_copper_wire_or_wedge_gate_pawl',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_boulder_tripwire',
    role: 'control',
    label: '剪断或跨过斜坡底口警戒铜丝',
    approachLocal: Object.freeze({ position: toLocal(54, 6, 118) }),
    contactLocal: Object.freeze({ position: toLocal(54, 18, 108) }),
    exitLocal: Object.freeze({ position: toLocal(54, 6, 122) }),
  }),
  Object.freeze({
    id: 'sock_boulder_gate_latch',
    role: 'control',
    label: '楔死铁叉闸门棘爪或手动释放滚石',
    approachLocal: Object.freeze({ position: toLocal(102, 10, 54) }),
    contactLocal: Object.freeze({ position: toLocal(91, 88, 52) }),
    exitLocal: Object.freeze({ position: toLocal(105, 10, 62) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_boulder_chute_ramp',
  mechanismGroup: 'physical_trap',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'deepwell_boulder_trap',
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_boulder_chute_ramp',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_boulder_tripwire_trigger',
      kind: 'control',
      socket: 'sock_boulder_tripwire',
      at: toVec3(54, 18, 108),
    }),
    Object.freeze({
      id: 'port_boulder_gate_release',
      kind: 'control',
      socket: 'sock_boulder_gate_latch',
      at: toVec3(91, 88, 52),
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

function sculptBollard(g, cx, cz, yBase, yTop, rBase, rMid, rCap, bodyFn, capFn) {
  for (let y = yBase; y <= yTop; y += 1) {
    const t = (y - yBase) / Math.max(1, yTop - yBase);
    let r = rMid;
    if (y <= yBase + 3) r = rBase;
    else if (y >= yTop - 3) r = rCap;
    else r = rMid + Math.sin(t * Math.PI) * 0.4;
    const span = Math.ceil(r);
    const rr = r * r;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (dx * dx + dz * dz <= rr) {
          setV(g, cx + dx, y, cz + dz, y >= yTop - 3 ? capFn : bodyFn, 'metallic_forged');
        }
      }
    }
  }
}

function __w23cOrigBuild(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    bluestoneDark: paint('ashlar', 0x3b444f),
    bluestoneMid: paint('ashlar', 0x525e6e),
    bluestoneTile: paint('tile', 0x677587),
    graniteDark: paint('ashlar', 0x5a5752),
    graniteMid: paint('ashlar', 0x78736b),
    graniteLight: paint('ashlar', 0x948e84),
    darkIron: paint('metal', 0x2a2f38),
    forgedSteel: paint('metal', 0x828f9e),
    agedBrass: paint('metal', 0x8c6d36),
    brightBrass: paint('metal', 0xcfa44e),
    forgedCopper: paint('metal', 0xc46439),
    triggerGlow: paint('plaster', 0xff7b42),
  };

  // 1. Grounded bluestone foundation slab (y = 0..6) & rear retaining headwall
  fillBox(g, 8, 0, 8, 99, 6, 116, pal.bluestoneDark, 1);
  fillBox(g, 10, 6, 10, 97, 6, 114, pal.bluestoneTile, 1);
  fillBox(g, 12, 7, 10, 95, 76, 42, pal.bluestoneMid, 1);
  // Stepped rear retaining cornice & flanking stone buttress piers
  fillBox(g, 10, 74, 8, 97, 77, 44, pal.bluestoneTile, 1);
  fillBox(g, 12, 7, 43, 24, 48, 82, pal.bluestoneDark, 1);
  fillBox(g, 83, 7, 43, 95, 48, 82, pal.bluestoneDark, 1);
  if (!isLod1) {
    for (const bz of [18, 34, 58, 76]) {
      fillBox(g, 9, 7, bz, 12, Math.min(72, 82 - Math.floor(bz * 0.5)), bz + 5, pal.bluestoneDark, 1);
      fillBox(g, 95, 7, bz, 98, Math.min(72, 82 - Math.floor(bz * 0.5)), bz + 5, pal.bluestoneDark, 1);
    }
  }

  // 2. Inclined stone chute bed & side parapets descending from z = 14..108
  for (let z = 14; z <= 108; z += 1) {
    const t = (z - 14) / 94;
    const rampY = Math.round(68 - t * 58);
    fillBox(g, 22, Math.max(6, rampY - 7), z, 85, rampY, z, pal.bluestoneTile, 1);
    // Flanking ashlar chute parapet walls
    fillBox(g, 14, Math.max(6, rampY - 7), z, 23, rampY + 18, z, pal.bluestoneMid, 1);
    fillBox(g, 84, Math.max(6, rampY - 7), z, 93, rampY + 18, z, pal.bluestoneMid, 1);
    // Wrought-iron inner chute guide rails
    fillBox(g, 24, rampY + 1, z, 25, rampY + 3, z, pal.darkIron, 'metallic_forged');
    fillBox(g, 82, rampY + 1, z, 83, rampY + 3, z, pal.darkIron, 'metallic_forged');
    // Brass parapet tie-cap brackets every 12 voxels
    if (z % 12 === 0) {
      fillBox(g, 13, rampY + 17, z, 24, rampY + 19, Math.min(108, z + 2), pal.agedBrass, 'metallic_forged');
      fillBox(g, 83, rampY + 17, z, 94, rampY + 19, Math.min(108, z + 2), pal.agedBrass, 'metallic_forged');
    }
  }

  // 3. Heavy cast-iron portcullis fork gate holding back the boulder (z = 47..55, y = 46..96)
  for (const gx of [18, 89]) {
    fillBox(g, gx - 3, 46, 48, gx + 3, 94, 54, pal.darkIron, 'metallic_forged');
    fillBox(g, gx - 4, 46, 47, gx + 4, 51, 55, pal.agedBrass, 'metallic_forged');
  }
  // Riveted overhead gate crossbeam + ratchet pawl box on +X end
  fillBox(g, 15, 90, 47, 92, 95, 55, pal.darkIron, 'metallic_forged');
  fillBox(g, 17, 95, 48, 90, 96, 54, pal.agedBrass, 'metallic_forged');
  fillBox(g, 86, 86, 46, 95, 96, 56, pal.agedBrass, 'metallic_forged');
  fillBox(g, 89, 89, 55, 92, 92, 57, pal.triggerGlow, 'emissive_rune');
  // Four forged-steel fork tines descending to restrain the boulder
  for (const fx of [36, 48, 60, 72]) {
    fillBox(g, fx - 2, 54, 50, fx + 2, 91, 53, pal.forgedSteel, 'metallic_forged');
    fillBox(g, fx - 1, 51, 51, fx + 1, 54, 52, pal.forgedSteel, 'metallic_forged');
  }

  // 4. Multi-faceted granite boulder poised at top of chute (center 54, 79, 31)
  for (let dy = -21; dy <= 21; dy += 1) {
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const r2 = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const oct = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.64;
        const maxAxis = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.12;
        if (Math.max(r2, oct, maxAxis) <= 20.5) {
          const vx = 54 + dx;
          const vy = 79 + dy;
          const vz = 31 + dz;
          const facetHash = ((dx * 7 + dy * 11 + dz * 13) & 15);
          const fn = facetHash < 4 ? pal.graniteDark : (facetHash > 11 ? pal.graniteLight : pal.graniteMid);
          setV(g, vx, vy, vz, fn, 1);
        }
      }
    }
  }

  // 5. Twin turned brass trip-wire anchor bollards at chute exit (z = 108) & taut copper trip-wire
  for (const px of [18, 89]) {
    sculptBollard(g, px, 108, 6, 26, 3.6, 2.6, 3.3, pal.agedBrass, pal.brightBrass);
  }
  // Taut horizontal copper trip-wire across chute exit with center tension warning bead
  strand(g, [[18, 18, 108], [54, 18, 108], [89, 18, 108]], pal.forgedCopper, 1.1, 'metallic_forged');
  fillBox(g, 53, 17, 107, 55, 19, 109, pal.triggerGlow, 'emissive_rune');
  // Angled copper trigger linkage rod ascending from right bollard to overhead ratchet pawl box
  strand(g, [[89, 20, 108], [95, 52, 80], [91, 90, 52]], pal.forgedCopper, 1.3, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.80,
      metalness: 0.30,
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


function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== 'object' || !semanticKey) return res;
  const rk = (k) => (k === 'matte_voxel' || k === '' ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) res.materialKeys = res.materialKeys.map(rk);
  if (res.meta && Array.isArray(res.meta.materialKeys)) res.meta.materialKeys = res.meta.materialKeys.map(rk);
  for (const buf of (res.object3D?.buffers || res.buffers || [])) {
    if (buf && (buf.materialKey === 'matte_voxel' || buf.materialKey === '')) buf.materialKey = semanticKey;
    if (buf && (buf.material === 'matte_voxel' || buf.material === '')) buf.material = semanticKey;
  }
  const visit = (n) => {
    if (!n) return;
    if (n.isMesh && n.material) {
      const pm = (m) => {
        if (!m) return;
        if (m.userData && (m.userData.materialKey === 'matte_voxel' || !m.userData.materialKey)) m.userData.materialKey = semanticKey;
        if (m.name === 'matte_voxel' || m.name === '') m.name = semanticKey;
      };
      if (Array.isArray(n.material)) n.material.forEach(pm); else pm(n.material);
    }
    if (Array.isArray(n.children)) n.children.forEach(visit);
  };
  visit(res.object3D || res.mesh || res.group);
  return res;
}

export function build(...args) { return __w23cRemapMatte(__w23cOrigBuild(...args), 'stone_ashlar'); }
