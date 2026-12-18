/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p6b_c8_dwb_mech_cog_lift_platform.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_deepwell_boss_arenas_and_relics`:
 * `c8_dwb_mech_cog_lift_platform` (齿轮升降板 / Geared Lift Deck Platform, Deepwell Floor 28).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : dressed abyssal basalt counterweight pit foundation
 * - `iron`         : riveted cast-iron box-girder rack columns, gantry truss, deck sub-frame
 * - `forged_metal` : precision-cut bright steel rack teeth, telescoping screw-jack stanchions
 * - `brass`        : meshing 12-tooth spur gears, top sheaves, clutch pedal bezel, brake quadrant
 * - `timber`       : iron-bound warm oak elevator deck planks, walnut caulking & handrail caps
 * - `crystal`      : recessed cyan clockwork power-conduit strips & deck status bezel (`emissive_rune`)
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_cog_lift_platform';

const VS = 0.032; // 0.032m per voxel (~2.82m x 3.14m x 2.69m)
const GRID_W = 88;
const GRID_H = 98;
const GRID_D = 84;
const CX = 44;
const CZ = 42;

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
  name: '齿轮升降板',
  nameEn: 'Geared Lift Deck Platform',
  category: 'prop',
  subCategory: 'boss_arena_mechanism',
  polityId: 'neutral_clockwork_relic_expedition',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'iron',
    'forged_metal',
    'brass',
    'timber',
    'crystal',
  ]),
  bossArenaMechanismMeta: Object.freeze({
    deepwellFloor: 28,
    arenaTheme: 'clockwork_gear_foundry',
    triggerAction: 'step_pedal_or_lever_clutch',
    tacticalEffectTag: 'high_ground_sweep_evasion',
    staggerBreakable: false,
    counterSkillTag: 'INT_tinker_jam_gear',
    cooldownRounds: 2,
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_cog_lift_pedal',
    role: 'control',
    label: '踩踏中央铜钮离合踏板抬升平台',
    approachLocal: Object.freeze({ position: toLocal(44, 47, 56) }),
    contactLocal: Object.freeze({ position: toLocal(44, 49, 42) }),
    exitLocal: Object.freeze({ position: toLocal(44, 47, 68) }),
  }),
  Object.freeze({
    id: 'sock_cog_lift_lever',
    role: 'control',
    label: '扳动棘轮制动拉杆锁定齿轮升降台',
    approachLocal: Object.freeze({ position: toLocal(54, 47, 60) }),
    contactLocal: Object.freeze({ position: toLocal(63, 64, 58) }),
    exitLocal: Object.freeze({ position: toLocal(50, 47, 68) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'deepwell_boss_arena_mechanisms',
  variantId: 'p6b_cog_lift_platform',
  deepwellFloor: 28,
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'arena_lift_mechanism',
  familyId: 'deepwell_boss_arena_mechanisms',
  variantId: 'p6b_cog_lift_platform',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_cog_lift_pedal_control',
      kind: 'control',
      socket: 'sock_cog_lift_pedal',
      at: toVec3(44, 49, 42),
    }),
    Object.freeze({
      id: 'port_cog_lift_brake_lever',
      kind: 'control',
      socket: 'sock_cog_lift_lever',
      at: toVec3(63, 64, 58),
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

function sculptBevelPlinth(g, { x0, x1, z0, z1, y0, y1, chamfer, bodyFn, rimFn, mat = 1 }) {
  for (let y = y0; y <= y1; y += 1) {
    const isRim = y === y0 || y === y1;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz < chamfer) continue;
        const onEdge = dx === 0 || dz === 0 || dx + dz === chamfer;
        const fn = (isRim || onEdge) ? rimFn : bodyFn;
        setV(g, x, y, z, fn, mat);
      }
    }
  }
}

function sculptCylinderY(g, cx, cz, y0, y1, r0, r1, colorFn, mat = 'metallic_forged', threadStep = 0) {
  for (let y = y0; y <= y1; y += 1) {
    const t = y1 > y0 ? (y - y0) / (y1 - y0) : 0;
    const baseR = r0 + (r1 - r0) * t;
    const r = threadStep > 0 && (y % threadStep === 0) ? baseR + 0.55 : baseR;
    const rr = r * r;
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (dx * dx + dz * dz <= rr) {
          setV(g, cx + dx, y, cz + dz, colorFn, mat);
        }
      }
    }
  }
}

function sculptToothedGear(g, cx, cy, cz, radius, thickness, teeth, bodyFn, hubFn, mat = 'metallic_forged') {
  const halfT = Math.floor(thickness / 2);
  const outerR = radius + 2.0;
  const span = Math.ceil(outerR);
  for (let dz = -halfT; dz <= halfT; dz += 1) {
    for (let dy = -span; dy <= span; dy += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        const ang = Math.atan2(dy, dx);
        const toothWave = Math.cos(ang * teeth);
        const effR = radius + (toothWave > 0.15 ? 1.8 : -0.35);
        if (d > effR) continue;
        // Cut 4 weight-saving spokes in mid-ring
        const isSpokeCut = d > radius * 0.36 && d < radius * 0.72 && Math.abs(Math.sin(ang * 2)) > 0.48;
        if (isSpokeCut) continue;
        const fn = d <= radius * 0.32 ? hubFn : bodyFn;
        setV(g, cx + dx, cy + dy, cz + dz, fn, mat);
      }
    }
  }
}

function sculptSegment(g, p0, p1, radius, colorFn, mat = 'metallic_forged') {
  const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2));
  const span = Math.ceil(radius);
  const rr = radius * radius;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = p0[0] + (p1[0] - p0[0]) * t;
    const py = p0[1] + (p1[1] - p0[1]) * t;
    const pz = p0[2] + (p1[2] - p0[2]) * t;
    for (let dy = -span; dy <= span; dy += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= rr) {
            setV(g, px + dx, py + dy, pz + dz, colorFn, mat);
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters (semantic materials: ashlar, iron, forged_metal, brass, timber, crystal)
  const pal = {
    basaltDeep: paint('ashlar', 0x2c3038),
    basaltMid: paint('ashlar', 0x3e444f),
    basaltLight: paint('ashlar', 0x565e6b),
    blackIron: paint('metal', 0x272b33),
    castIron: paint('metal', 0x454c57),
    steelBright: paint('metal', 0x7e8a99),
    leadWeight: paint('metal', 0x373c45),
    agedBronze: paint('metal', 0x7a5c30),
    brassGold: paint('metal', 0xb88c42),
    brassBright: paint('metal', 0xd6ab54),
    redCopper: paint('metal', 0xb35d36),
    warmOak: paint('timber', 0x855f3d),
    darkWalnut: paint('timber', 0x4f3522),
    cyanGlow: paint('plaster', 0x62d9eb),
    cyanBright: paint('plaster', 0xbaf6ff),
  };

  // 1. Grounded chamfered basalt & riveted cast-iron counterweight pit foundation (y = 0..13)
  sculptBevelPlinth(g, {
    x0: 1, x1: 86, z0: 2, z1: 81, y0: 0, y1: 10,
    chamfer: 6, bodyFn: pal.basaltDeep, rimFn: pal.castIron, mat: 1,
  });
  fillBox(g, 8, 11, 8, 79, 13, 75, pal.basaltMid, 1);
  // Recessed pit iron floor grates & perimeter bolt collar
  for (let gx = 14; gx <= 74; gx += 6) {
    fillBox(g, gx, 13, 14, gx + 1, 13, 69, pal.blackIron, 'metallic_forged');
  }
  for (let gz = 16; gz <= 68; gz += 8) {
    fillBox(g, 14, 13, gz, 74, 13, gz + 1, pal.blackIron, 'metallic_forged');
  }
  // Glowing cyan clockwork power-conduit channels embedded in pit deck
  fillBox(g, 16, 13, 39, 71, 14, 44, pal.cyanGlow, 'emissive_rune');
  fillBox(g, 20, 14, 41, 67, 14, 42, pal.cyanBright, 'emissive_rune');
  // Four corner floor anchor plates at y = 0..5
  for (const ax of [5, 79]) {
    for (const az of [6, 74]) {
      fillBox(g, ax, 0, az, ax + 3, 5, az + 3, pal.blackIron, 'metallic_forged');
      fillBox(g, ax + 1, 5, az + 1, ax + 2, 6, az + 2, pal.brassGold, 'metallic_forged');
    }
  }

  // 2. Twin towering cast-iron Box-Girder Rack Columns on -X (x = 6..16) & +X (x = 71..81), y = 11..93
  for (const [cx0, cx1, toothX, weightX, dirIn] of [
    [6, 16, 17, 3, 1],
    [71, 81, 70, 84, -1],
  ]) {
    fillBox(g, cx0, 11, 28, cx1, 93, 55, pal.castIron, 'metallic_forged');
    // Heavy bolted column base plinth
    fillBox(g, cx0 - 1, 11, 26, cx1 + 1, 18, 57, pal.blackIron, 'metallic_forged');
    fillBox(g, cx0, 18, 27, cx1, 19, 56, pal.agedBronze, 'metallic_forged');
    // Recessed web panels on front/back of box-girders for crisp architectural depth
    if (!isLod1) {
      for (const wy of [24, 40, 56, 72]) {
        fillBox(g, cx0 + 2, wy, 28, cx1 - 2, wy + 10, 29, pal.blackIron, 'metallic_forged');
        fillBox(g, cx0 + 2, wy, 54, cx1 - 2, wy + 10, 55, pal.blackIron, 'metallic_forged');
        // Brass structural bolts framing each bay
        for (const bx of [cx0 + 1, cx1 - 1]) {
          setV(g, bx, wy, 27, pal.brassGold, 'metallic_forged');
          setV(g, bx, wy + 10, 27, pal.brassGold, 'metallic_forged');
          setV(g, bx, wy, 56, pal.brassGold, 'metallic_forged');
          setV(g, bx, wy + 10, 56, pal.brassGold, 'metallic_forged');
        }
      }
    }
    // Precision square-cut bright steel rack teeth along inner column faces (y = 18..86)
    const toothStep = isLod1 ? 6 : 4;
    for (let ty = 18; ty <= 86; ty += toothStep) {
      fillBox(g, toothX, ty, 31, toothX + dirIn, ty + 2, 36, pal.steelBright, 'metallic_forged');
      fillBox(g, toothX, ty, 47, toothX + dirIn, ty + 2, 52, pal.steelBright, 'metallic_forged');
    }
    // Outer suspended cast-iron counterweight block, vertical chain & guide rail
    fillBox(g, weightX - 2, 24, 36, weightX + 2, 46, 47, pal.leadWeight, 'metallic_forged');
    fillBox(g, weightX - 2, 29, 35, weightX + 2, 31, 48, pal.agedBronze, 'metallic_forged');
    fillBox(g, weightX - 2, 39, 35, weightX + 2, 41, 48, pal.agedBronze, 'metallic_forged');
    fillBox(g, weightX - 1, 46, 40, weightX + 1, 91, 43, pal.steelBright, 'metallic_forged');
    // Connect counterweight guide bracket solidly to column
    const brX0 = Math.min(weightX, cx0);
    const brX1 = Math.max(weightX, cx1);
    fillBox(g, brX0, 24, 40, brX1, 26, 43, pal.blackIron, 'metallic_forged');
    fillBox(g, brX0, 88, 39, brX1, 91, 44, pal.blackIron, 'metallic_forged');
    // Top brass chain sheave gear
    sculptToothedGear(g, Math.floor((cx0 + cx1) / 2), 91, 41, 6, 4, 8, pal.brassGold, pal.steelBright);
  }

  // Overhead riveted steel tie-gantry truss bridging the two columns (y = 88..96)
  fillBox(g, 5, 88, 35, 82, 93, 48, pal.blackIron, 'metallic_forged');
  fillBox(g, 8, 89, 34, 79, 92, 35, pal.castIron, 'metallic_forged');
  fillBox(g, 8, 89, 48, 79, 92, 49, pal.castIron, 'metallic_forged');
  fillBox(g, 36, 93, 37, 51, 96, 46, pal.brassGold, 'metallic_forged');
  // Twin glowing cyan status lanterns on overhead gantry
  for (const lx of [32, 55]) {
    fillBox(g, lx - 1, 86, 36, lx + 1, 88, 38, pal.cyanGlow, 'emissive_rune');
    fillBox(g, lx - 1, 86, 45, lx + 1, 88, 47, pal.cyanGlow, 'emissive_rune');
  }

  // 3. Twin telescoping central screw-jack stanchions supporting elevator deck (y = 13..41)
  sculptCylinderY(g, 32, 41, 13, 41, 4.6, 3.8, pal.steelBright, 'metallic_forged', isLod1 ? 0 : 3);
  sculptCylinderY(g, 55, 41, 13, 41, 4.6, 3.8, pal.steelBright, 'metallic_forged', isLod1 ? 0 : 3);
  // Heavy bronze screw collars at base & underside of deck
  sculptCylinderY(g, 32, 41, 13, 17, 6.0, 5.4, pal.agedBronze, 'metallic_forged', 0);
  sculptCylinderY(g, 55, 41, 13, 17, 6.0, 5.4, pal.agedBronze, 'metallic_forged', 0);
  sculptCylinderY(g, 32, 41, 37, 40, 5.4, 5.8, pal.brassGold, 'metallic_forged', 0);
  sculptCylinderY(g, 55, 41, 37, 40, 5.4, 5.8, pal.brassGold, 'metallic_forged', 0);

  // 4. Heavy iron-bound oak personnel elevator deck at mid-elevation (x = 18..69, y = 40..46, z = 10..73)
  fillBox(g, 18, 40, 10, 69, 43, 73, pal.castIron, 'metallic_forged');
  // Under-deck stiffening cross-ribs
  for (const rz of [14, 28, 42, 56, 69]) {
    fillBox(g, 19, 38, rz, 68, 39, rz + 1, pal.blackIron, 'metallic_forged');
  }
  fillBox(g, 20, 44, 12, 67, 46, 71, pal.warmOak, 1);
  // Plank seam grooves & brass deck corner brackets
  for (let pz = 16; pz <= 68; pz += 6) {
    fillBox(g, 20, 46, pz, 67, 46, pz, pal.darkWalnut, 1);
  }
  for (const cx of [19, 66]) {
    for (const cz of [11, 70]) {
      fillBox(g, cx, 44, cz, cx + 2, 47, cz + 2, pal.brassGold, 'metallic_forged');
    }
  }
  // Center brass foot-pedal clutch trigger & glowing cyan status bezel on deck
  sculptBevelPlinth(g, {
    x0: 38, x1: 49, z0: 36, z1: 47, y0: 47, y1: 49,
    chamfer: 2, bodyFn: pal.brassBright, rimFn: pal.agedBronze, mat: 'metallic_forged',
  });
  fillBox(g, 41, 49, 39, 46, 50, 44, pal.cyanBright, 'emissive_rune');

  // 5. Four large meshing brass spur-gear drive assemblies engaging twin vertical racks
  for (const gx of [21, 66]) {
    for (const gz of [33, 50]) {
      sculptToothedGear(g, gx, 48, gz, 9, 4, isLod1 ? 8 : 12, pal.brassGold, pal.brassBright);
      fillBox(g, gx - 3, 44, gz - 2, gx + 3, 50, gz + 2, pal.castIron, 'metallic_forged');
    }
    // Drive axle linking front & rear spur gears
    fillBox(g, gx - 1, 47, 30, gx + 1, 49, 53, pal.steelBright, 'metallic_forged');
  }

  // Ratchet brake quadrant & operator hand-lever on +X side of deck (x = 60..66, z = 58..68, y = 47..69)
  fillBox(g, 61, 47, 60, 66, 54, 68, pal.agedBronze, 'metallic_forged');
  fillBox(g, 62, 55, 61, 65, 56, 67, pal.brassGold, 'metallic_forged');
  sculptSegment(g, [63, 51, 64], [63, 68, 56], 1.6, pal.redCopper, 'metallic_forged');
  sculptSegment(g, [63, 68, 55], [63, 70, 55], 2.5, pal.brassBright, 'metallic_forged');

  // 6. Wrought-iron safety handrails on left & right deck flanks (front +Z / rear -Z open for boarding)
  for (const rx of [19, 68]) {
    for (const rz of [12, 26, 57, 71]) {
      fillBox(g, rx - 1, 47, rz - 1, rx + 1, 63, rz + 1, pal.castIron, 'metallic_forged');
      fillBox(g, rx - 1, 47, rz - 1, rx + 1, 49, rz + 1, pal.agedBronze, 'metallic_forged');
    }
    fillBox(g, rx - 1, 62, 11, rx + 1, 64, 72, pal.darkWalnut, 1);
    fillBox(g, rx - 1, 54, 11, rx + 1, 55, 72, pal.castIron, 'metallic_forged');
  }

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.72,
      metalness: 0.42,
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
