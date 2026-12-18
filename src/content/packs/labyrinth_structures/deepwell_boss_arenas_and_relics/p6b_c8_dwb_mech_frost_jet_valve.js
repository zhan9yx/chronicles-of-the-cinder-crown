/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p6b_c8_dwb_mech_frost_jet_valve.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_deepwell_boss_arenas_and_relics`:
 * `c8_dwb_mech_frost_jet_valve` (寒霜喷气阀 / Frost-Vapor Vent Valve, Deepwell Floor 36).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : rime-crusted stepped octagonal blue-slate basalt plinth
 * - `iron`         : high-pressure cast-iron S-elbow riser manifold & flange bolts
 * - `brass`        : bolted bronze flange collars, valve bonnet, pressure-gauge housing & venturi body
 * - `forged_metal` : 6-spoked red-copper relief handwheel & cooling fins
 * - `plaster`      : white ceramic pressure-gauge dial face
 * - `crystal`      : crystalline frost-vapor plume crown & plinth rime shards (`translucent_crystal` / `emissive_rune`)
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_frost_jet_valve';

const VS = 0.014; // 0.014m per voxel (~1.18m x 1.51m x 1.18m)
const GRID_W = 84;
const GRID_H = 108;
const GRID_D = 84;
const CX = 42;
const CZ = 40;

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
  name: '寒霜喷气阀',
  nameEn: 'Frost-Vapor Vent Valve',
  category: 'prop',
  subCategory: 'boss_arena_mechanism',
  polityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'iron',
    'brass',
    'forged_metal',
    'plaster',
    'crystal',
  ]),
  bossArenaMechanismMeta: Object.freeze({
    deepwellFloor: 36,
    arenaTheme: 'permafrost_brine_vault',
    triggerAction: 'spin_bronze_relief_wheel',
    tacticalEffectTag: 'cryo_plume_root_and_chill',
    staggerBreakable: false,
    counterSkillTag: 'STR_Turn_frozen_valve',
    cooldownRounds: 3,
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_frost_valve_wheel',
    role: 'control',
    label: '旋开青铜寒脉减压手轮释放霜浪',
    approachLocal: Object.freeze({ position: toLocal(44, 0, 74) }),
    contactLocal: Object.freeze({ position: toLocal(44, 48, 60) }),
    exitLocal: Object.freeze({ position: toLocal(44, 0, 78) }),
  }),
  Object.freeze({
    id: 'sock_frost_valve_gauge',
    role: 'clue',
    label: '查看寒脉黄铜气压表读数',
    approachLocal: Object.freeze({ position: toLocal(70, 0, 54) }),
    contactLocal: Object.freeze({ position: toLocal(60, 72, 42) }),
    exitLocal: Object.freeze({ position: toLocal(74, 0, 58) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'deepwell_boss_arena_mechanisms',
  variantId: 'p6b_frost_jet_valve',
  deepwellFloor: 36,
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'arena_cryo_valve_mechanism',
  familyId: 'deepwell_boss_arena_mechanisms',
  variantId: 'p6b_frost_jet_valve',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_frost_valve_wheel_control',
      kind: 'control',
      socket: 'sock_frost_valve_wheel',
      at: toVec3(44, 48, 60),
    }),
    Object.freeze({
      id: 'port_frost_valve_pressure_clue',
      kind: 'clue',
      socket: 'sock_frost_valve_gauge',
      at: toVec3(60, 72, 42),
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

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!inBounds(g, ix, iy, iz)) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

function sculptTube(g, pts, colorFn, mat = 'metallic_forged') {
  for (let s = 0; s < pts.length - 1; s += 1) {
    const a = pts[s];
    const b = pts[s + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      const sx = Math.ceil(rx);
      const sy = Math.ceil(ry);
      const sz = Math.ceil(rz);
      for (let dy = -sy; dy <= sy; dy += 1) {
        for (let dz = -sz; dz <= sz; dz += 1) {
          for (let dx = -sx; dx <= sx; dx += 1) {
            const nx = dx / rx;
            const ny = dy / ry;
            const nz = dz / rz;
            if (nx * nx + ny * ny + nz * nz <= 1.0) {
              setV(g, px + dx, py + dy, pz + dz, colorFn, mat);
            }
          }
        }
      }
    }
  }
}

function sculptFlangeRing(g, cx, cy, cz, radius, halfH, boltCount, bodyFn, boltFn, isLod1) {
  const span = Math.ceil(radius + 1);
  for (let dy = -halfH; dy <= halfH; dy += 1) {
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > radius) continue;
        setV(g, cx + dx, cy + dy, cz + dz, bodyFn, 'metallic_forged');
      }
    }
  }
  if (!isLod1) {
    for (let k = 0; k < boltCount; k += 1) {
      const ang = (k / boltCount) * Math.PI * 2;
      const bx = cx + Math.cos(ang) * (radius - 1.3);
      const bz = cz + Math.sin(ang) * (radius - 1.3);
      setV(g, bx, cy + halfH + 1, bz, boltFn, 'metallic_forged');
      setV(g, bx, cy - halfH - 1, bz, boltFn, 'metallic_forged');
    }
  }
}

function sculptSpokedHandwheel(g, cx, cy, cz, radius, rimFn, spokeFn, hubFn) {
  const outer = radius + 2.0;
  const inner = radius - 1.8;
  const span = Math.ceil(outer);
  // Outer torus rim on XY plane centered at cz
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dy = -span; dy <= span; dy += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dy);
        const dr = d - radius;
        if (dr * dr + dz * dz <= 3.6) {
          setV(g, cx + dx, cy + dy, cz + dz, rimFn, 'metallic_forged');
        }
      }
    }
  }
  // 6 radial spokes from hub to rim
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2;
    sculptTube(
      g,
      [
        [cx, cy, cz, 1.5, 1.5, 1.5],
        [cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner, cz, 1.3, 1.3, 1.3],
      ],
      spokeFn,
      'metallic_forged'
    );
  }
  // Central brass hub boss
  sculptTube(
    g,
    [
      [cx, cy, cz - 2, 3.6, 3.6, 2.2],
      [cx, cy, cz + 2.5, 2.6, 2.6, 2.0],
    ],
    hubFn,
    'metallic_forged'
  );
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters (semantic materials: ashlar, iron, brass, forged_metal, plaster, crystal)
  const pal = {
    slateDeep: paint('ashlar', 0x2b3642),
    slateMid: paint('ashlar', 0x415261),
    slateLight: paint('ashlar', 0x5d7487),
    rimeFrost: paint('plaster', 0xc9ecfa),
    wroughtIron: paint('metal', 0x303a45),
    ironDark: paint('metal', 0x222930),
    steelBolt: paint('metal', 0x8aa2b5),
    agedBronze: paint('metal', 0x8a6d3c),
    brassGold: paint('metal', 0xb8914b),
    brassBright: paint('metal', 0xd9b364),
    redCopper: paint('metal', 0xb85937),
    copperBright: paint('metal', 0xd6774d),
    dialCeramic: paint('plaster', 0xeaf2f5),
    needleRed: paint('metal', 0xc73632),
    frostIce: paint('plaster', 0x7bc6eb),
    frostBright: paint('plaster', 0xd6f6ff),
  };

  // 1. Grounded rime-crusted stepped octagonal basalt plinth (y = 0..16)
  for (let y = 0; y <= 16; y += 1) {
    let r = 29;
    if (y <= 3) r = 30.5;
    else if (y <= 7) r = 28.0;
    else if (y <= 11) r = 24.5;
    else if (y <= 14) r = 21.0;
    else r = 19.0;
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const isRim = od > r - 1.5;
        const isBronzeRing = (y === 7 || y === 14 || y === 16) && isRim;
        const isRimePatch = y >= 11 && isRim && ((dx * 3 + dz * 5 + y) % 7 === 0);
        if (isBronzeRing) {
          setV(g, CX + dx, y, CZ + dz, pal.agedBronze, 'metallic_forged');
        } else if (isRimePatch) {
          setV(g, CX + dx, y, CZ + dz, pal.rimeFrost, 1);
        } else {
          const fn = y <= 2 ? pal.slateDeep : (isRim ? pal.slateLight : pal.slateMid);
          setV(g, CX + dx, y, CZ + dz, fn, 1);
        }
      }
    }
  }
  // 8 grounded bronze anchor lugs around base perimeter (y = 0..7)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const lx = CX + Math.cos(ang) * 28.5;
    const lz = CZ + Math.sin(ang) * 28.5;
    sculptTube(
      g,
      [
        [lx, 0, lz, 3.0, 2.2, 3.0],
        [lx - Math.cos(ang) * 3.0, 7, lz - Math.sin(ang) * 3.0, 2.2, 2.0, 2.2],
      ],
      pal.agedBronze,
      'metallic_forged'
    );
  }
  // Crystalline blue-white frost shards creeping around plinth corners
  const shardCount = isLod1 ? 5 : 8;
  for (let k = 0; k < shardCount; k += 1) {
    const ang = k * ((Math.PI * 2) / shardCount) + 0.35;
    const fx = CX + Math.cos(ang) * 21.5;
    const fz = CZ + Math.sin(ang) * 20.5;
    sculptTube(
      g,
      [
        [fx, 11, fz, 3.2, 2.6, 3.2],
        [fx + Math.cos(ang) * 4.0, 22 + (k % 3) * 4, fz + Math.sin(ang) * 4.0, 1.3, 1.8, 1.3],
      ],
      k % 2 === 0 ? pal.frostBright : pal.frostIce,
      k % 2 === 0 ? 'emissive_rune' : 'translucent_crystal'
    );
  }

  // 2. Heavy cast-iron high-pressure S-elbow riser manifold & bolted bronze collars (y = 14..78)
  sculptTube(
    g,
    [
      [CX - 5, 14, CZ - 3, 9.2, 5.0, 9.2],
      [CX - 5, 36, CZ - 3, 7.6, 5.0, 7.6],
      [CX + 3, 52, CZ, 8.2, 5.0, 8.2],
      [CX, 76, CZ, 7.2, 5.0, 7.2],
    ],
    pal.wroughtIron,
    'metallic_forged'
  );
  // Three heavy bolted bronze flange collars along the riser
  sculptFlangeRing(g, CX - 5, 19, CZ - 3, 11.2, 2, 8, pal.agedBronze, pal.steelBolt, isLod1);
  sculptFlangeRing(g, CX - 2, 41, CZ - 2, 10.4, 2, 8, pal.brassGold, pal.steelBolt, isLod1);
  sculptFlangeRing(g, CX + 1, 64, CZ, 10.2, 2, 8, pal.agedBronze, pal.steelBolt, isLod1);

  // Rear condensate bleed pipe & iron support strut anchoring upper manifold to plinth
  sculptTube(
    g,
    [
      [CX - 4, 15, CZ - 15, 2.6, 2.6, 2.6],
      [CX - 4, 38, CZ - 14, 2.4, 2.4, 2.4],
      [CX - 3, 44, CZ - 5, 2.4, 2.4, 2.4],
    ],
    pal.ironDark,
    'metallic_forged'
  );

  // 3. Front valve bonnet extending +Z & 6-spoked red-copper cross handwheel (y = 48, z = CZ+6..CZ+22)
  sculptTube(
    g,
    [
      [CX + 2, 48, CZ + 5, 5.4, 5.4, 4.0],
      [CX + 2, 48, CZ + 14, 4.0, 4.0, 3.5],
      [CX + 2, 48, CZ + 21, 2.8, 2.8, 2.8],
    ],
    pal.agedBronze,
    'metallic_forged'
  );
  // Hexagonal packing gland nut on valve stem
  sculptTube(
    g,
    [
      [CX + 2, 48, CZ + 13, 5.2, 5.2, 2.2],
      [CX + 2, 48, CZ + 15, 5.2, 5.2, 2.2],
    ],
    pal.brassGold,
    'metallic_forged'
  );
  sculptSpokedHandwheel(g, CX + 2, 48, CZ + 21, 14, pal.redCopper, pal.copperBright, pal.brassBright);

  // 4. Side brass pressure-gauge dial on +X branch (x = CX+7..CX+22, y = 56..78)
  sculptTube(
    g,
    [
      [CX + 7, 56, CZ, 2.2, 2.2, 2.2],
      [CX + 18, 61, CZ, 2.0, 2.0, 2.0],
      [CX + 18, 71, CZ, 2.0, 2.0, 2.0],
    ],
    pal.brassGold,
    'metallic_forged'
  );
  // Round brass gauge housing + white ceramic face + crimson needle
  const gx = CX + 18;
  const gy = 74;
  const gz = CZ;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dz === 2 && d <= 4.4) {
          setV(g, gx + dx, gy + dy, gz + dz, pal.dialCeramic, 1);
        } else {
          setV(g, gx + dx, gy + dy, gz + dz, d > 5.0 ? pal.brassBright : pal.agedBronze, 'metallic_forged');
        }
      }
    }
  }
  // Gauge needle & center brass pin
  for (let i = 0; i <= 3; i += 1) {
    setV(g, gx + i, gy + i, gz + 3, pal.needleRed, 'metallic_forged');
  }
  setV(g, gx, gy, gz + 3, pal.brassBright, 'metallic_forged');

  // 5. Ribbed top Venturi cryo-nozzle & hollow nozzle bore (y = 75..92)
  for (let y = 75; y <= 92; y += 1) {
    const t = (y - 75) / 17;
    // Hourglass Venturi profile: wide base -> narrow throat -> flared crown
    const rOut = t < 0.45
      ? 9.2 - (t / 0.45) * 2.4
      : 6.8 + ((t - 0.45) / 0.55) * 3.8;
    const rIn = Math.max(0, rOut - 2.6);
    const span = Math.ceil(rOut + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        if (y >= 80 && d < rIn) {
          clearV(g, CX + dx, y, CZ + dz);
          continue;
        }
        const isRim = y >= 90 && d > rOut - 1.8;
        const fn = isRim ? pal.rimeFrost : (y % 4 === 0 ? pal.brassGold : pal.agedBronze);
        setV(g, CX + dx, y, CZ + dz, fn, isRim ? 1 : 'metallic_forged');
      }
    }
  }
  // 8 vertical cooling fins riveted around Venturi waist
  if (!isLod1) {
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2;
      for (let y = 77; y <= 89; y += 1) {
        const fx = CX + Math.cos(ang) * 9.5;
        const fz = CZ + Math.sin(ang) * 9.5;
        setV(g, fx, y, fz, pal.ironDark, 'metallic_forged');
        setV(g, CX + Math.cos(ang) * 8.4, y, CZ + Math.sin(ang) * 8.4, pal.wroughtIron, 'metallic_forged');
      }
    }
  }

  // 6. Frozen crystalline frost-vapor plume crown erupting from nozzle throat (y = 84..105)
  const plumes = [
    [0, 0, 105, 3.4, 1.4, true],
    [-4.5, 2.5, 99, 2.8, 1.2, false],
    [4.5, -2.5, 101, 2.8, 1.2, true],
    [2.5, 4.5, 97, 2.6, 1.2, false],
    [-3.5, -3.5, 98, 2.6, 1.2, false],
  ];
  for (const [dx, dz, hTop, rBase, rTip, isGlow] of plumes) {
    sculptTube(
      g,
      [
        [CX + dx * 0.45, 84, CZ + dz * 0.45, rBase, rBase, rBase],
        [CX + dx, hTop, CZ + dz, rTip, rTip * 1.4, rTip],
      ],
      isGlow ? pal.frostBright : pal.frostIce,
      isGlow ? 'emissive_rune' : 'translucent_crystal'
    );
  }

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.68,
      metalness: 0.44,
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
