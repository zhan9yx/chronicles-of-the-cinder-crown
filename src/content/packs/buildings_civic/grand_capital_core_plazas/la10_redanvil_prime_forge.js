/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_redanvil_prime_forge.js
 * Unified Single Gold Version (Batch L2-Arch #18) — Copperanvil Ironvein Capital Hero Landmark:
 * `c9_cap_iv_redanvil_prime_forge` (Red-Anvil Twin-Stack Prime Forge / 赤砧主锻殿).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `iron`, `forged_metal`, `brass`, `timber`, `silk`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Ironvein basalt & granite ashlar masonry, alternating
 *   quoins, cast-iron tension hoops, red-copper standing-seam pitched roof, and twin towering
 *   blast-furnace chimneys with true continuous vertical through-flues.
 * - Zero occluded glass panes (`0/40`): exterior forged-iron mullions at `d = -1`, recessed
 *   `glassPanes` at `d = -3.2` strictly clear of chamfered arch spandrels, warm interior forge
 *   hearth and chandelier ember glow, and solid-pier-backed banners (`rod -> brass collars`,
 *   `4/4` sanitizer kept, `0` floating).
 * - 100% dry closed-shell basalt-and-iron forge quenching trough (`fluidContainers` +
 *   `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`redanvil_bellows_wheel`,
 *   `redanvil_monitor_vane`, `redanvil_guild_signboard`), reconciled socket union &
 *   `storageProfile`, and pure-data 10-field `frontageSpec` exported across all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_iv_redanvil_prime_forge';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded basalt plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_TIMBER = 'timber';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const BELLOWS_NODE = 'redanvil_bellows_wheel';
const VANE_NODE = 'redanvil_monitor_vane';
const SIGN_NODE = 'redanvil_guild_signboard';

const PLAN_A = 28;
const PLAN_B = 180;
const PLAN_C = 24;
const PLAN_D = 136;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 104
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 80
const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 18;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 67
const PLATE = 116;
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0625m
const DOOR_HALF = 16; // 32 voxels = 2.0m clear width
const DOOR_H = 48; // 48 voxels = 3.0m clear height

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'redanvil_quenching_trough',
    kind: 'forge_quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: 0.4375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'redanvil_quenching_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -1.125, y: 0.4375, z: -0.5313 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'redanvil_quench_tap_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -1.125, y: 0.875, z: -0.7813 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'redanvil_quench_tap_pour',
    kind: 'water',
    containerId: 'redanvil_quenching_trough',
    localPos: Object.freeze({ x: -1.125, y: 0.875, z: -0.7813 }),
    direction: Object.freeze({ x: 0, y: -0.92, z: 0.39 }),
    flowRateLs: 0.9,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.8125,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'dwarven_arch_forge_portal',
      planeCoordM: 4.4063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'iron_ribbed_granite_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'six_bay_forge_arcade',
      planeCoordM: -4.4063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'iron_ribbed_granite_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_blast_furnace_chimney_flank',
      planeCoordM: -5.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'blast_furnace_stack_projection',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_blast_furnace_chimney_flank',
      planeCoordM: 5.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'blast_furnace_stack_projection',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'prime_forge_grand_arch',
      at: Object.freeze([0, 0, 4.2563]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4((DOOR_HALF * 2) * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_redanvil_prime_forge',
      minX: -5.9063,
      maxX: 5.9063,
      minZ: -4.4063,
      maxZ: 4.4063,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ironvein_basalt_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_granite_forge_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_redanvil_bellows_wheel',
      kind: 'flywheel_housing',
      at: Object.freeze([-5.8438, 2.5, -0.5]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_redanvil_monitor_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 9.8125, -0.5]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.8125,
    }),
    Object.freeze({
      id: 'fix_redanvil_guild_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([3.0, 3.125, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.4375,
    }),
    Object.freeze({
      id: 'fix_redanvil_portal_brazier_w',
      kind: 'lantern',
      at: Object.freeze([-1.25, 2.0, 3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_redanvil_portal_brazier_e',
      kind: 'lantern',
      at: Object.freeze([1.25, 2.0, 3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '赤砧主锻殿',
  nameEn: 'Red-Anvil Twin-Stack Prime Forge',
  shortName: 'redanvil_prime_forge',
  category: 'building',
  capitalKey: 'ironvein',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([196, 188, 148]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  frontageSpec,
  fluidContainers,
  fluidSources,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'redanvil_prime_forge_cathedral_hall_1f',
    'west_blast_furnace_hearth_bay_1f',
    'east_blast_furnace_hearth_bay_1f',
    'ironvein_smith_inspection_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -22);
  const soot = shiftHex(hex, -26);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    if (y <= GRADE + 3 && ((u * 7 + y * 11) & 7) === 0) return soot;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeCopperStandingSeam(baseHex, seamHex) {
  const lo = shiftHex(baseHex, -12);
  const hi = shiftHex(baseHex, 10);
  return (x, y, z) => {
    if (((x % 12) + 12) % 12 === 0) return seamHex;
    const band = (Math.floor(z / 6) + Math.floor(x / 12)) & 3;
    return band === 0 ? lo : band === 2 ? hi : baseHex;
  };
}

function makeMaterials() {
  return {
    basalt: makeOrthoAshlar(0x30333c, 'xy', 8, 18),
    basaltFlat: paint('ashlar', 0x30333c),
    socleXY: makeOrthoAshlar(0x434650, 'xy', 7, 16),
    socleZY: makeOrthoAshlar(0x434650, 'zy', 7, 16),
    graniteXY: makeOrthoAshlar(0x5e626c, 'xy', 7, 16),
    graniteZY: makeOrthoAshlar(0x5e626c, 'zy', 7, 16),
    granite: paint('ashlar', 0x5e616b),
    trim: paint('ashlar', 0x8d919a),
    floor1: makeOrthoAshlar(0x464850, 'xz', 8, 14),
    floor2: makeOrthoAshlar(0x565963, 'xz', 8, 14),
    cobble: makeOrthoAshlar(0x51555f, 'xz', 8, 12),
    soot: paint('ashlar', 0x1e1d22),
    iron: paint('metal', 0x2a2f38),
    ironLight: paint('metal', 0x414854),
    redCopper: makeCopperStandingSeam(0xa5472f, 0x7c311e),
    copperPlate: paint('metal', 0xa64930),
    copperDark: paint('metal', 0x762f1d),
    brass: paint('metal', 0xcfa042),
    veinsilver: () => 0x74d6e8,
    ember: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff7518 : 0xff922a),
    molten: (x, y, z) => (((x + z) & 1) === 0 ? 0xffd652 : 0xffb32c),
    windowGlow: (x, y, z) => (((x >> 1) + (y >> 2) + (z >> 1)) & 1 ? 0xffa838 : 0xffc45c),
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = MAT_ASHLAR) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, Math.round(x0));
  const hi = Math.min(g.dimX - 1, Math.round(x1));
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = computeOccupiedBoundsGrid(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildForgeKineticSubmeshes(m, bellowsPos, vanePos, signPos, finishOpts) {
  // 1. Blast-furnace iron-and-brass bellows flywheel (pivots around central X axle [2.5, 11.5, 11.5])
  const wg = grid(5, 23, 23, VS);
  const cy = 11;
  const cz = 11;
  const rOut = 10;
  const rIn = 7;
  for (let dy = -rOut; dy <= rOut; dy += 1) {
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const onRim = dist >= rIn && dist <= rOut;
      const onSpoke = dist < rIn && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
      if (onRim) {
        const isRiv = (Math.abs(dy) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
        wg.box(1, cy + dy, cz + dz, 3, cy + dy, cz + dz, isRiv ? m.brass : m.iron, isRiv ? MAT_BRASS : MAT_IRON);
      } else if (onSpoke) {
        wg.box(2, cy + dy, cz + dz, 2, cy + dy, cz + dz, m.copperPlate, MAT_FORGED);
      }
    }
  }
  wg.box(0, cy - 2, cz - 2, 4, cy + 2, cz + 2, m.brass, MAT_BRASS);
  const bellowsChild = buildCompactKineticChild(BELLOWS_NODE, wg, [2.5, 11.5, 11.5], bellowsPos, finishOpts);

  // 2. Forged-iron & gilded copper hammer-and-anvil ridge weathervane (pivots around base shaft [6.5, 0, 6.5])
  const vg = grid(13, 14, 13, VS);
  vg.box(6, 0, 6, 6, 11, 6, m.iron, MAT_IRON);
  vg.box(1, 7, 6, 11, 8, 6, m.brass, MAT_BRASS);
  vg.box(9, 6, 6, 12, 9, 6, m.copperPlate, MAT_FORGED);
  vg.box(0, 5, 6, 3, 10, 6, m.brass, MAT_BRASS);
  vg.box(6, 7, 3, 6, 7, 9, m.ironLight, MAT_IRON);
  vg.box(5, 11, 5, 7, 13, 7, m.brass, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 3. Hanging Ironvein Red-Anvil Guild signboard (pivots around top mounting rings [6.5, 12, 1.5])
  const sg = grid(13, 13, 3, VS);
  sg.box(2, 11, 1, 3, 12, 1, m.iron, MAT_IRON);
  sg.box(9, 11, 1, 10, 12, 1, m.iron, MAT_IRON);
  sg.box(0, 0, 0, 12, 1, 2, m.brass, MAT_BRASS);
  sg.box(0, 10, 0, 12, 11, 2, m.brass, MAT_BRASS);
  sg.box(0, 1, 0, 1, 10, 2, m.iron, MAT_IRON);
  sg.box(11, 1, 0, 12, 10, 2, m.iron, MAT_IRON);
  sg.box(2, 2, 1, 10, 9, 1, m.ironLight, MAT_IRON);
  // Sculpted red-copper anvil crest & glowing veinsilver rune on both sign faces
  sg.box(4, 3, 0, 8, 4, 2, m.copperPlate, MAT_FORGED);
  sg.box(5, 5, 0, 7, 6, 2, m.copperDark, MAT_FORGED);
  sg.box(3, 7, 0, 9, 8, 2, m.brass, MAT_BRASS);
  sg.box(6, 5, 0, 6, 7, 2, m.veinsilver, MAT_RUNE);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6.5, 12, 1.5], signPos, finishOpts);

  return [bellowsChild, vaneChild, signChild];
}

function stampVentGrateZ(g, cx, zWall, dirZ, m, isFar) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const zDeep = zWall - dirZ;
  fillRegion(g, cx - 6, 15, Math.min(z1, z2), cx + 6, 24, Math.max(z1, z2), m.trim, MAT_ASHLAR);
  clearRegion(g, cx - 4, 16, Math.min(zDeep, z2), cx + 4, 22, Math.max(zDeep, z2));
  if (!isFar) {
    for (const bx of [cx - 2, cx, cx + 2]) {
      fillRegion(g, bx, 16, zWall, bx, 22, zWall, m.iron, MAT_IRON);
    }
  }
}

// Recessed iron-mullioned forge window along Z-normal walls (0 occlusion: mullions at outer reveal, pane recessed at d=-3.2)
function carveForgeWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, m, panes, isFar, tint = 0xf4c88c, warmGlow = false }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMull = dirZ > 0 ? zWall : zWall;
  const zGlass = dirZ > 0 ? zWall - 3.2 : zWall + 3.2;
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;

  // Carve full deep opening (including extra inner clearance for zero-occlusion pane)
  clearRegion(g, wx - halfW, wy, zIn - 2, wx + halfW, wy + height - 1, zOut + 2);

  // Heavy cast-iron & dressed granite surround (+2..+3 proud)
  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * halfW,
      wy - 1,
      Math.min(zIn, z2),
      wx + s * (halfW + 2),
      wy + height + 1,
      Math.max(zOut, z2),
      m.iron,
      MAT_IRON
    );
  }
  // Stepped granite sill (+3 proud) & arched copper drip hood (+4 proud)
  fillRegion(g, wx - halfW - 3, wy - 3, Math.min(z1, z3), wx + halfW + 3, wy - 1, Math.max(z1, z3), m.trim, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 3, wy + height, Math.min(z1, z3), wx + halfW + 3, wy + height + 2, Math.max(z1, z3), m.trim, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 4, wy + height + 2, Math.min(z1, z4), wx + halfW + 4, wy + height + 3, Math.max(z1, z4), m.copperPlate, MAT_FORGED);

  // Corner arch spandrel blocks ONLY on exterior face (d = 0..+2), never obstructing the recessed glass plane!
  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * (halfW - 1),
      wy + height - 2,
      Math.min(zWall, z2),
      wx + s * halfW,
      wy + height - 1,
      Math.max(zWall, z2),
      m.iron,
      MAT_IRON
    );
  }

  // Exterior forged-iron cross mullions cleanly separated in front of recessed glass pane
  if (!isFar) {
    fillRegion(g, wx, wy, zMull, wx, wy + height - 1, zMull, m.iron, MAT_IRON);
    fillRegion(g, wx - halfW + 1, wy + Math.floor(height * 0.5), zMull, wx + halfW - 1, wy + Math.floor(height * 0.5), zMull, m.iron, MAT_IRON);
  }

  // Subtle warm interior forge-glow sill sconce deeper inside (d = -5, zero glass contact)
  if (warmGlow && !isFar) {
    const zGlow = dirZ > 0 ? zWall - 5 : zWall + 5;
    fillRegion(g, wx - 2, wy + 1, zGlow, wx + 2, wy + 4, zGlow, m.windowGlow, MAT_LAMP);
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + (height - 2) * 0.5 + 0.5,
    gz: zGlass + 0.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
    tint,
  });
}

// Recessed iron-mullioned forge window along X-normal walls
function carveForgeWindowX(g, { xWall, wy, wz, dirX, halfW, height, m, panes, isFar, tint = 0xf4c88c, warmGlow = false }) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.2 : xWall + 3.2;
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;

  clearRegion(g, xIn - 2, wy, wz - halfW, xOut + 2, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      Math.min(xIn, x2),
      wy - 1,
      wz + s * halfW,
      Math.max(xOut, x2),
      wy + height + 1,
      wz + s * (halfW + 2),
      m.iron,
      MAT_IRON
    );
  }
  fillRegion(g, Math.min(x1, x3), wy - 3, wz - halfW - 3, Math.max(x1, x3), wy - 1, wz + halfW + 3, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x3), wy + height, wz - halfW - 3, Math.max(x1, x3), wy + height + 2, wz + halfW + 3, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x4), wy + height + 2, wz - halfW - 4, Math.max(x1, x4), wy + height + 3, wz + halfW + 4, m.copperPlate, MAT_FORGED);

  if (!isFar) {
    fillRegion(g, xMull, wy, wz, xMull, wy + height - 1, wz, m.iron, MAT_IRON);
    fillRegion(g, xMull, wy + Math.floor(height * 0.5), wz - halfW + 1, xMull, wy + Math.floor(height * 0.5), wz + halfW - 1, m.iron, MAT_IRON);
  }

  if (warmGlow && !isFar) {
    const xGlow = dirX > 0 ? xWall - 5 : xWall + 5;
    fillRegion(g, xGlow, wy + 1, wz - 2, xGlow, wy + 4, wz + 2, m.windowGlow, MAT_LAMP);
  }

  panes.push({
    gx: xGlass + 0.5,
    gy: wy + (height - 2) * 0.5 + 0.5,
    gz: wz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
    tint,
  });
}

// Build one towering Ironvein blast-furnace chimney stack with true continuous vertical through-flue
function buildBlastFurnaceStack(g, { xWall, dirX, z0, z1, m, isFar }) {
  const zMid = Math.floor((z0 + z1) * 0.5);
  const xOuter = dirX < 0 ? xWall - 16 : xWall + 16;
  const xInner = dirX < 0 ? xWall + 4 : xWall - 4;
  const xLo = Math.min(xOuter, xInner);
  const xHi = Math.max(xOuter, xInner);

  fillRegion(g, xLo - 2, 0, z0 - 2, xHi + 2, GRADE - 1, z1 + 2, m.basaltFlat, MAT_STONE);

  // Lower furnace breast (y = 14..68)
  fillRegion(g, xLo, GRADE, z0, xHi, FLOOR2_Y + 1, z1, m.graniteZY, MAT_ASHLAR);
  fillRegion(g, xLo - 1, FLOOR2_Y + 1, z0 - 1, xHi + 1, FLOOR2_Y + 3, z1 + 1, m.trim, MAT_ASHLAR);

  // Mid chimney shaft (y = 72..120)
  const xMidLo = dirX < 0 ? xOuter + 2 : xInner + 2;
  const xMidHi = dirX < 0 ? xInner - 1 : xOuter - 2;
  fillRegion(g, Math.min(xMidLo, xMidHi), FLOOR2_Y + 4, z0 + 2, Math.max(xMidLo, xMidHi), PLATE + 6, z1 - 2, m.socleZY, MAT_ASHLAR);
  fillRegion(g, Math.min(xMidLo, xMidHi) - 1, PLATE + 5, z0 + 1, Math.max(xMidLo, xMidHi) + 1, PLATE + 7, z1 - 1, m.trim, MAT_ASHLAR);

  // Upper towering blast-furnace stack (y = 124..176)
  const xTopLo = dirX < 0 ? xOuter + 4 : xInner + 3;
  const xTopHi = dirX < 0 ? xInner - 1 : xOuter - 4;
  const tLo = Math.min(xTopLo, xTopHi);
  const tHi = Math.max(xTopLo, xTopHi);
  fillRegion(g, tLo, PLATE + 8, z0 + 4, tHi, 176, z1 - 4, m.graniteZY, MAT_ASHLAR);

  // Riveted cast-iron tension hoops & brass bolts along exterior stack height
  for (const hy of [36, 54, 84, 102, 134, 152, 168]) {
    const hLo = hy < 70 ? xLo - 1 : hy < 122 ? Math.min(xMidLo, xMidHi) - 1 : tLo - 1;
    const hHi = hy < 70 ? xHi + 1 : hy < 122 ? Math.max(xMidLo, xMidHi) + 1 : tHi + 1;
    const hz0 = hy < 70 ? z0 - 1 : hy < 122 ? z0 + 1 : z0 + 3;
    const hz1 = hy < 70 ? z1 + 1 : hy < 122 ? z1 - 1 : z1 - 3;
    fillRegion(g, hLo, hy, hz0, hHi, hy + 2, hz1, m.iron, MAT_IRON);
  }

  // Vertical exterior cast-iron corner ribs on outer face of chimney
  const xRib = dirX < 0 ? xLo - 1 : xHi + 1;
  for (const rz of [z0 + 3, zMid, z1 - 3]) {
    fillRegion(g, xRib, GRADE + 2, rz - 1, xRib, FLOOR2_Y, rz + 1, m.iron, MAT_IRON);
  }

  // Crowned cast-iron & red-copper blast-furnace top with 4-pier vent opening (y = 177..186) + subtle glowing vent core
  fillRegion(g, tLo - 2, 176, z0 + 2, tHi + 2, 178, z1 - 2, m.iron, MAT_IRON);
  for (const [px, pz] of [
    [tLo, z0 + 4],
    [tLo, z1 - 6],
    [tHi - 2, z0 + 4],
    [tHi - 2, z1 - 6],
  ]) {
    fillRegion(g, px, 179, pz, px + 2, 184, pz + 2, m.iron, MAT_IRON);
  }
  fillRegion(g, tLo - 2, 185, z0 + 2, tHi + 2, 187, z1 - 2, m.copperPlate, MAT_FORGED);

  // Interior 1F Blast-Furnace Firebox opening into the Prime Forge Hall
  const fLo = dirX < 0 ? xWall - 10 : xWall - 6;
  const fHi = dirX < 0 ? xWall + 6 : xWall + 10;
  clearRegion(g, fLo, GRADE + 1, zMid - 7, fHi, GRADE + 26, zMid + 7);
  const xBack = dirX < 0 ? xWall - 11 : xWall + 11;
  fillRegion(g, xBack - 1, GRADE + 1, zMid - 8, xBack + 1, GRADE + 28, zMid + 8, m.soot, MAT_STONE);

  // Glowing molten furnace hearth bed inside firebox
  const eLo = dirX < 0 ? xWall - 8 : xWall + 1;
  const eHi = dirX < 0 ? xWall - 1 : xWall + 8;
  fillRegion(g, eLo, GRADE + 1, zMid - 5, eHi, GRADE + 3, zMid + 5, m.ember, MAT_LAMP);
  fillRegion(g, eLo + 1, GRADE + 3, zMid - 3, eHi - 1, GRADE + 5, zMid + 3, m.molten, MAT_LAMP);

  // Interior red-copper bellows hood & iron furnace grate
  const xApronLo = dirX < 0 ? xWall + 4 : xWall - 10;
  const xApronHi = dirX < 0 ? xWall + 10 : xWall - 4;
  fillRegion(g, xApronLo, GRADE, zMid - 10, xApronHi, GRADE + 1, zMid + 10, m.trim, MAT_ASHLAR);
  if (!isFar) {
    fillRegion(g, xApronLo, GRADE + 26, zMid - 10, xApronHi, GRADE + 30, zMid + 10, m.copperPlate, MAT_FORGED);
    const xGrate = dirX < 0 ? xWall + 2 : xWall - 2;
    for (const gz of [zMid - 5, zMid - 2, zMid + 1, zMid + 4]) {
      fillRegion(g, xGrate, GRADE + 1, gz, xGrate, GRADE + 8, gz, m.iron, MAT_IRON);
    }
  }

  // True continuous vertical through-flue from firebox throat up through vent crown
  const flueCx = Math.round((tLo + tHi) * 0.5);
  clearRegion(g, flueCx - 3, GRADE + 22, zMid - 4, flueCx + 3, 184, zMid + 4);
}

// Sculpted Red-Copper & Brass Prime Anvil Pediment above Front Portal
function stampRedAnvilPediment(g, cx, yBase, zFace, m) {
  fillRegion(g, cx - 14, yBase, zFace + 1, cx + 14, yBase + 14, zFace + 2, m.iron, MAT_IRON);
  fillRegion(g, cx - 12, yBase + 2, zFace + 2, cx + 12, yBase + 12, zFace + 3, m.granite, MAT_ASHLAR);
  fillRegion(g, cx - 8, yBase + 2, zFace + 3, cx + 8, yBase + 4, zFace + 5, m.copperPlate, MAT_FORGED);
  fillRegion(g, cx - 5, yBase + 5, zFace + 3, cx + 5, yBase + 8, zFace + 5, m.copperDark, MAT_FORGED);
  fillRegion(g, cx - 11, yBase + 9, zFace + 3, cx + 11, yBase + 11, zFace + 5, m.brass, MAT_BRASS);
  // Glowing Veinsilver central forge rune inlay
  fillRegion(g, cx - 1, yBase + 6, zFace + 5, cx + 1, yBase + 10, zFace + 5, m.veinsilver, MAT_RUNE);
}

// Stamp solid-pier banner bracket rod FIRST, then contrasting brass suspension collars LAST at t = -0.4, 0, +0.4
function stampBannerBracketZ(g, bx, topY, zWall, dirZ, m) {
  const zBar = zWall + dirZ * 5;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  // Wall anchor brackets + iron horizontal crossbar FIRST
  fillRegion(g, bx - 1, topY, zLo, bx + 1, topY + 2, zHi, m.iron, MAT_IRON);
  fillRegion(g, bx - 4, topY, zBar, bx + 4, topY + 1, zBar, m.iron, MAT_IRON);
  // Contrasting gilded brass suspension collars LAST at pin sample points (t = -0.4, 0, +0.4)
  for (const cx of [bx - 3, bx, bx + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.brass, MAT_BRASS);
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(208, 192, 168, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 28
  const b = PLAN_B; // 180
  const c = PLAN_C; // 24
  const d = PLAN_D; // 136
  const mid = PLAN_MID; // 104
  const zMid = Z_MID; // 80
  const plate = PLATE; // 116
  const floor2 = FLOOR2_Y; // 67
  const doorTopY = GRADE + DOOR_H; // 62

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED DEEP BASALT PLINTH & ORTHOGONAL GRANITE SANCTUM SHELL
   * ======================================================================== */
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.basaltFlat, MAT_STONE);
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_ASHLAR);

  const buildSanctumWallZ = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socleXY, MAT_ASHLAR);
    fillRegion(g, x0, GRADE + 15, z0, x1, plate, z1, m.graniteXY, MAT_ASHLAR);
  };
  const buildSanctumWallX = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socleZY, MAT_ASHLAR);
    fillRegion(g, x0, GRADE + 15, z0, x1, plate, z1, m.graniteZY, MAT_ASHLAR);
  };
  buildSanctumWallZ(a, c, b, c + 4);
  buildSanctumWallZ(a, d - 4, b, d);
  buildSanctumWallX(a, c, a + 4, d);
  buildSanctumWallX(b - 4, c, b, d);

  const wallF = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const wallR = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const wallL = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const wallE = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  // Continuous projecting granite water-table ledge at y = 26..28 (+3 proud)
  wallR(a, 26, 1, b, 28, 3, m.trim, MAT_ASHLAR);
  wallF(a, 26, 1, mid - DOOR_HALF - 8, 28, 3, m.trim, MAT_ASHLAR);
  wallF(mid + DOOR_HALF + 8, 26, 1, b, 28, 3, m.trim, MAT_ASHLAR);
  wallL(c, 26, 1, 60, 28, 3, m.trim, MAT_ASHLAR);
  wallL(100, 26, 1, d, 28, 3, m.trim, MAT_ASHLAR);
  wallE(c, 26, 1, 60, 28, 3, m.trim, MAT_ASHLAR);
  wallE(100, 26, 1, d, 28, 3, m.trim, MAT_ASHLAR);

  // Socle forge-draft ventilation grates
  for (const vx of [48, 160]) {
    stampVentGrateZ(g, vx, d, 1, m, isFar);
    stampVentGrateZ(g, vx, c, -1, m, isFar);
  }
  stampVentGrateZ(g, mid, c, -1, m, isFar);

  /* ==========================================================================
   * 2. STEPPED GRANITE BUTTRESSES, CAST-IRON RIBS & ARCADES ON ALL 4 FACADES
   * ======================================================================== */
  const zButtresses = [a + 3, 56, 80, 128, 152, b - 3];
  const rearButtresses = [a + 3, 56, 80, mid, 128, 152, b - 3];
  const sideButtresses = [c + 3, 52, 108, d - 3];

  for (const u of zButtresses) {
    steppedPier(wallF, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.graniteXY, trim: m.trim });
    steppedPier(wallF, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socleXY, trim: m.iron });
    wallF(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_IRON);
  }
  for (const u of rearButtresses) {
    steppedPier(wallR, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.graniteXY, trim: m.trim });
    steppedPier(wallR, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socleXY, trim: m.iron });
    wallR(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_IRON);
  }
  for (const frame of [wallL, wallE]) {
    for (const u of sideButtresses) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.graniteZY, trim: m.trim });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socleZY, trim: m.iron });
      frame(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_IRON);
    }
  }

  // Continuous riveted cast-iron mid-story girdle band & corbelled eave cornice
  for (const frame of [wallF, wallR]) {
    frame(a - 2, floor2 - 2, 1, b + 2, floor2 + 2, 3, m.iron, MAT_IRON);
    frame(a - 2, floor2, 3, b + 2, floor2, 4, m.brass, MAT_BRASS);
    frame(a - 2, plate - 6, 1, b + 2, plate, 3, m.trim, MAT_ASHLAR);
    frame(a - 3, plate - 2, 2, b + 3, plate, 4, m.iron, MAT_IRON);
    for (let u = a + 8; u <= b - 8; u += 12) {
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.iron, MAT_IRON);
    }
  }
  for (const frame of [wallL, wallE]) {
    frame(c - 2, floor2 - 2, 1, d + 2, floor2 + 2, 3, m.iron, MAT_IRON);
    frame(c - 2, floor2, 3, d + 2, floor2, 4, m.brass, MAT_BRASS);
    frame(c - 2, plate - 6, 1, d + 2, plate, 3, m.trim, MAT_ASHLAR);
    frame(c - 3, plate - 2, 2, d + 3, plate, 4, m.iron, MAT_IRON);
    for (let u = c + 8; u <= d - 8; u += 12) {
      if (u >= 60 && u <= 100) continue;
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.iron, MAT_IRON);
    }
  }

  // Recessed cast-iron spandrel panels & horizontal forge ribs between buttresses
  for (const [zWall, dirZ, bays] of [
    [d, 1, [[34, 52], [60, 76], [132, 148], [156, 174]]],
    [c, -1, [[34, 52], [60, 76], [84, 100], [108, 124], [132, 148], [156, 174]]],
  ]) {
    const z1 = zWall + dirZ;
    const z2 = zWall + dirZ * 2;
    for (const [x0, x1] of bays) {
      fillRegion(g, x0, 56, Math.min(z1, z2), x1, 58, Math.max(z1, z2), m.iron, MAT_IRON);
      fillRegion(g, x0, 99, Math.min(z1, z2), x1, 101, Math.max(z1, z2), m.iron, MAT_IRON);
    }
  }

  /* ==========================================================================
   * 3. MONUMENTAL SEMICIRCULAR FORGE PORTAL, MOLTEN HEAT CHANNELS & ANVIL CREST
   * ======================================================================== */
  fillRegion(g, mid - 38, 0, d + 1, mid + 38, GRADE - 1, d + 14, m.cobble, MAT_ASHLAR);
  fillRegion(g, mid - 40, 0, d + 15, mid + 40, GRADE - 5, d + 18, m.basaltFlat, MAT_STONE);
  fillRegion(g, mid - 40, 0, d + 19, mid + 40, GRADE - 9, d + 22, m.basaltFlat, MAT_STONE);
  // Flush warm molten-bronze forge heat channels flanking entry apron
  fillRegion(g, mid - 34, GRADE - 1, d + 6, mid - 20, GRADE - 1, d + 8, m.ember, MAT_LAMP);
  fillRegion(g, mid + 20, GRADE - 1, d + 6, mid + 34, GRADE - 1, d + 8, m.ember, MAT_LAMP);

  // Monumental semicircular arch portal with Veinsilver-inlaid flanking piers
  steppedPier(wallF, { center: mid - DOOR_HALF - 4, base: GRADE, spring: doorTopY - 12, half: 3, stone: m.graniteXY, trim: m.trim });
  steppedPier(wallF, { center: mid + DOOR_HALF + 4, base: GRADE, spring: doorTopY - 12, half: 3, stone: m.graniteXY, trim: m.trim });
  for (const s of [-1, 1]) {
    const px = mid + s * (DOOR_HALF + 4);
    fillRegion(g, px, GRADE + 10, d + 4, px, doorTopY - 16, d + 4, m.veinsilver, MAT_RUNE);
    // Hanging forge-brazier eave lanterns flanking portal
    fillRegion(g, px - 1, doorTopY - 14, d + 4, px + 1, doorTopY - 13, d + 9, m.iron, MAT_IRON);
    fillRegion(g, px - 1, doorTopY - 19, d + 7, px + 1, doorTopY - 15, d + 9, m.molten, MAT_LAMP);
  }
  archRing(wallF, {
    center: mid,
    spring: doorTopY - 14,
    radius: DOOR_HALF - 1,
    thickness: 5,
    depth: 5,
    stone: m.iron,
    joint: m.granite,
    key: m.brass,
  });
  stampRedAnvilPediment(g, mid, doorTopY + 8, d, m);
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);

  // Hanging forged-iron signboard bracket projecting from front-east pier (x = 152, y = 66)
  fillRegion(g, 151, 66, d + 2, 153, 68, d + 11, m.iron, MAT_IRON);
  fillRegion(g, 151, 64, d + 4, 153, 65, d + 7, m.brass, MAT_BRASS);

  /* ==========================================================================
   * 4. TWIN TOWERING BLAST-FURNACE CHIMNEYS WITH TRUE THROUGH-FLUES
   * ======================================================================== */
  buildBlastFurnaceStack(g, { xWall: a, dirX: -1, z0: 62, z1: 98, m, isFar });
  buildBlastFurnaceStack(g, { xWall: b, dirX: 1, z0: 62, z1: 98, m, isFar });

  // Cast-iron axle mount on West blast-furnace breast for kinetic `redanvil_bellows_wheel`
  fillRegion(g, a - 18, 52, zMid - 2, a - 15, 56, zMid + 2, m.iron, MAT_IRON);

  /* ==========================================================================
   * 5. FOUR-FACADE RECESSED IRON-MULLIONED GLAZED WINDOWS (0 OCCLUSION)
   * ======================================================================== */
  for (const wx of [44, 68, 140, 164]) {
    carveForgeWindowZ(g, { wx, wy: 34, zWall: d, dirZ: 1, halfW: 5, height: 18, m, panes, isFar, warmGlow: true });
    carveForgeWindowZ(g, { wx, wy: 76, zWall: d, dirZ: 1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf6d39a, warmGlow: true });
  }
  for (const wx of [44, 68, 92, 116, 140, 164]) {
    carveForgeWindowZ(g, { wx, wy: 34, zWall: c, dirZ: -1, halfW: 5, height: 18, m, panes, isFar, warmGlow: true });
    carveForgeWindowZ(g, { wx, wy: 76, zWall: c, dirZ: -1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf6d39a });
  }
  for (const wz of [39, 121]) {
    carveForgeWindowX(g, { xWall: a, wy: 34, wz, dirX: -1, halfW: 5, height: 18, m, panes, isFar, warmGlow: true });
    carveForgeWindowX(g, { xWall: a, wy: 76, wz, dirX: -1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf6d39a });
    carveForgeWindowX(g, { xWall: b, wy: 34, wz, dirX: 1, halfW: 5, height: 18, m, panes, isFar, warmGlow: true });
    carveForgeWindowX(g, { xWall: b, wy: 76, wz, dirX: 1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf6d39a });
  }

  /* ==========================================================================
   * 6. RIVETED RED-COPPER PITCHED ROOF & FULL-LENGTH CLERESTORY VENT MONITOR
   * ======================================================================== */
  const roofOver = 6;
  const halfSpanZ = Math.floor((d - c) / 2); // 56
  const pitch = 0.56;

  for (let dz = -halfSpanZ; dz <= halfSpanZ; dz += 1) {
    const gz = zMid + dz;
    const hRoof = Math.round((halfSpanZ - Math.abs(dz)) * pitch);
    if (hRoof <= 0) continue;
    fillRegion(g, a, plate + 1, gz, a + 4, plate + hRoof, gz, m.graniteZY, MAT_ASHLAR);
    fillRegion(g, b - 4, plate + 1, gz, b, plate + hRoof, gz, m.graniteZY, MAT_ASHLAR);
  }

  for (let dz = -(halfSpanZ + roofOver); dz <= halfSpanZ + roofOver; dz += 1) {
    const gz = zMid + dz;
    const hRoof = Math.round((halfSpanZ - Math.abs(dz)) * pitch);
    const ry = plate + hRoof;
    if (ry < plate - 6) continue;
    fillRegion(g, a - roofOver, ry, gz, b + roofOver, ry + 2, gz, m.redCopper, MAT_TILE);
    for (let rx = a + 4; rx <= b - 4; rx += 24) {
      fillRegion(g, rx - 1, ry + 2, gz, rx + 1, ry + 3, gz, m.iron, MAT_IRON);
    }
    fillRegion(g, a - roofOver - 1, ry - 1, gz, a - roofOver + 1, ry + 2, gz, m.iron, MAT_IRON);
    fillRegion(g, b + roofOver - 1, ry - 1, gz, b + roofOver + 1, ry + 2, gz, m.iron, MAT_IRON);
  }

  // Full-length Red-Copper Ridge Clerestory Ventilation Monitor
  const monX0 = 50;
  const monX1 = 158;
  const monZ0 = zMid - 10;
  const monZ1 = zMid + 10;
  const monBaseY = plate + Math.round((halfSpanZ - 10) * pitch); // 142
  const monTopY = monBaseY + 16; // 158

  clearRegion(g, monX0 + 3, monBaseY - 4, monZ0 + 3, monX1 - 3, monTopY + 1, monZ1 - 3);
  for (let mx = monX0; mx <= monX1; mx += 18) {
    fillRegion(g, mx - 1, monBaseY, monZ0, mx + 1, monTopY + 3, monZ0 + 2, m.iron, MAT_IRON);
    fillRegion(g, mx - 1, monBaseY, monZ1 - 2, mx + 1, monTopY + 3, monZ1, m.iron, MAT_IRON);
  }
  fillRegion(g, monX0, monBaseY, monZ0, monX0 + 2, monTopY + 3, monZ1, m.iron, MAT_IRON);
  fillRegion(g, monX1 - 2, monBaseY, monZ0, monX1, monTopY + 3, monZ1, m.iron, MAT_IRON);

  // Recessed monitor glass panes cleanly clear of monitor piers & cap roof
  for (let mx = monX0 + 9; mx <= monX1 - 9; mx += 18) {
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 8,
      gz: monZ1 - 2.6,
      rot: [0, 0, 0],
      size: [+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)],
      tint: 0xf7c980,
    });
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 8,
      gz: monZ0 + 3.6,
      rot: [0, 0, 0],
      size: [+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)],
      tint: 0xf7c980,
    });
  }
  for (let dz = -13; dz <= 13; dz += 1) {
    const my = monTopY + Math.round((13 - Math.abs(dz)) * 0.65);
    fillRegion(g, monX0 - 3, my, zMid + dz, monX1 + 3, my + 2, zMid + dz, m.redCopper, MAT_TILE);
  }
  fillRegion(g, monX0 - 4, monTopY + 9, zMid - 1, monX1 + 4, monTopY + 11, zMid + 1, m.brass, MAT_BRASS);

  // Re-enforce twin blast-furnace chimney through-flues after roof pass
  clearRegion(g, 19, GRADE + 22, zMid - 4, 25, 184, zMid + 4);
  clearRegion(g, 183, GRADE + 22, zMid - 4, 189, 184, zMid + 4);

  /* ==========================================================================
   * 7. IRONVEIN FORGEMASTER GUILD BANNERS (SOLID PIERS, rod -> brass collars)
   * ======================================================================== */
  const addBanner = (gx, gy, gz, rotY, tint) => {
    clothRaw.push({
      gx,
      gy,
      gz,
      rot: [0, rotY, 0],
      size: [0.5, 1.75],
      tint,
      pin: 'top',
      amplitude: 0.062,
    });
  };
  // Twin crimson forgemaster banners mounted cleanly onto solid piers at x=80 & x=128 (>= 3 vox clear of windows!)
  for (const bx of [80, 128]) {
    stampBannerBracketZ(g, bx, 100, d, 1, m);
    addBanner(bx + 0.5, 86.5, d + 5.6, 0, 0x9c2018);
  }
  // Twin gilded-ochre Rear guild banners mounted cleanly onto solid rear piers x=80 & x=128
  for (const bx of [80, 128]) {
    stampBannerBracketZ(g, bx, 100, c, -1, m);
    addBanner(bx + 0.5, 86.5, c - 5.6, Math.PI, 0xc98a24);
  }
  // Hanging eave lanterns on Front & Rear corners
  for (const lx of [56, 152]) {
    fillRegion(g, lx - 1, plate - 10, d + 3, lx + 1, plate - 7, d + 5, m.molten, MAT_LAMP);
    fillRegion(g, lx - 1, plate - 10, c - 5, lx + 1, plate - 7, c - 3, m.molten, MAT_LAMP);
  }

  /* ==========================================================================
   * 8. WALKABLE TWO-STORY INTERIOR, DRY QUENCH TROUGH & STAIRCASE
   * ======================================================================== */
  fillRegion(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, 52, m.floor2, MAT_ASHLAR);
  fillRegion(g, a + 5, floor2 - 1, 52, 56, floor2, d - 5, m.floor2, MAT_ASHLAR);
  fillRegion(g, 148, floor2 - 1, 52, b - 5, floor2, d - 5, m.floor2, MAT_ASHLAR);

  if (!isFar) {
    // Forged-iron safety railings around 2F inspection catwalk
    fillRegion(g, 56, floor2 + 1, 52, 148, floor2 + 12, 53, m.iron, MAT_IRON);
    clearRegion(g, 60, floor2 + 2, 52, 144, floor2 + 9, 53);
    for (let rx = 62; rx <= 142; rx += 8) {
      fillRegion(g, rx, floor2 + 1, 52, rx + 1, floor2 + 11, 53, m.iron, MAT_IRON);
    }
    fillRegion(g, 56, floor2 + 1, 52, 57, floor2 + 12, d - 12, m.iron, MAT_IRON);
    clearRegion(g, 56, floor2 + 2, 56, 57, floor2 + 9, d - 16);
    for (let rz = 58; rz <= d - 18; rz += 8) {
      fillRegion(g, 56, floor2 + 1, rz, 57, floor2 + 11, rz + 1, m.iron, MAT_IRON);
    }

    // Central Monumental Red-Anvil Dais
    fillRegion(g, mid - 8, GRADE, zMid - 6, mid + 8, GRADE + 3, zMid + 6, m.trim, MAT_ASHLAR);
    fillRegion(g, mid - 5, GRADE + 4, zMid - 4, mid + 5, GRADE + 9, zMid + 4, m.iron, MAT_IRON);
    fillRegion(g, mid - 9, GRADE + 10, zMid - 4, mid + 9, GRADE + 13, zMid + 4, m.copperPlate, MAT_FORGED);
    fillRegion(g, mid - 1, GRADE + 11, zMid + 4, mid + 1, GRADE + 12, zMid + 4, m.veinsilver, MAT_RUNE);

    // 100% DRY Closed-Shell Basalt & Iron Forge Quenching Trough (x=82..90, z=75..85, y=GRADE..GRADE+7, 0 water voxels!)
    fillRegion(g, 82, GRADE, 75, 90, GRADE + 7, 85, m.basaltFlat, MAT_STONE);
    clearRegion(g, 84, GRADE + 2, 77, 88, GRADE + 7, 83);
    fillRegion(g, 82, GRADE + 6, 75, 90, GRADE + 7, 76, m.iron, MAT_IRON);
    fillRegion(g, 82, GRADE + 6, 84, 90, GRADE + 7, 85, m.iron, MAT_IRON);
    // Copper quench-water standpipe & valve spout above dry trough
    fillRegion(g, 85, GRADE, 74, 87, GRADE + 14, 75, m.copperDark, MAT_FORGED);
    fillRegion(g, 85, GRADE + 13, 75, 87, GRADE + 14, 77, m.brass, MAT_BRASS);
  }

  // Real Walkable 18-Tread Stone-and-Iron Staircase on East gallery flank
  const stairX = 152;
  const stairStartZ = 120;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 48
  const stairs = {
    x: stairX,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    rise: STAIR_RISE,
    run: STAIR_RUN,
  };
  clearRegion(g, stairX, floor2 - 2, stairEndZ, stairX + STAIR_WIDTH, floor2 + 2, stairStartZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    fillRegion(g, stairX, GRADE, tz - STAIR_RUN + 1, stairX + STAIR_WIDTH - 1, ty, tz, m.granite, MAT_ASHLAR);
    if (!isFar) {
      fillRegion(g, stairX, ty + 1, tz - STAIR_RUN + 1, stairX + 1, ty + 10, tz, m.iron, MAT_IRON);
    }
  }

  /* ==========================================================================
   * 9. WATERTIGHT EAVES, PORTAL CLEARANCE & STAIR HEADROOM
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.graniteXY(x, y, zEdge), MAT_ASHLAR);
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.graniteZY(xEdge, y, z), MAT_ASHLAR);
      }
    }
  }

  fillRegion(g, mid - DOOR_HALF, 0, d - 6, mid + DOOR_HALF, GRADE - 1, d + 4, m.cobble, MAT_ASHLAR);
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);
  if (!isFar) {
    for (let i = 0; i < TREADS; i += 1) {
      const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
      const tz = stairStartZ - i * STAIR_RUN;
      clearRegion(g, stairX + 2, ty + 1, tz - STAIR_RUN, stairX + STAIR_WIDTH - 2, ty + 33, tz);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // Post-carve exact occupied bounds measurement
  const occ = computeOccupiedBoundsGrid(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((stairX + STAIR_WIDTH * 0.5 - occ.cx) * VS),
    z: r4(((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS),
    hx: r4(STAIR_WIDTH * 0.5 * VS),
    hz: r4((TREADS * 2) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(DOOR_HALF * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'redanvil_prime_forge_cathedral_hall_1f',
        kind: 'ironvein_prime_forge_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'ironvein_smith_inspection_gallery_2f',
        kind: 'ironvein_prime_forge_upper_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4c88c,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.062,
        phase: cp.phase ?? +(idx * 0.81).toFixed(2),
      })
    )
  );

  const bellowsWorldPos = Object.freeze([lx(a - 18.5), ly(54.5), lz(zMid + 0.5)]);
  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(monTopY + 11), lz(zMid + 0.5)]);
  const signWorldPos = Object.freeze([lx(152.5), ly(66), lz(d + 9.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: BELLOWS_NODE,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellowsWorldPos,
      speed: 0.65,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.5,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.15,
      speed: 0.95,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    fluidContainers,
    fluidSources,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'prime_redanvil_forging_dais', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 14, z: zMid, tag: 'west_blast_furnace_hearth', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 14, z: zMid, tag: 'east_blast_furnace_hearth', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: c + 16, tag: 'upper_smith_inspection_bench', reservedOnly: true }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  // Attach 3 separable kinetic submeshes (canonical materials only, zero double offset)
  const kineticChildren = buildForgeKineticSubmeshes(m, bellowsWorldPos, vaneWorldPos, signWorldPos, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  return h;
}

const PRIMARY_FORGE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_forge_quench_trough',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0, z: 0.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.4375, z: -0.5313 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0, z: 0.35 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bellows_wheel_clutch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 0, z: -0.5 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.8438, y: 1.25, z: -0.5 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 0, z: -0.5 }), yaw: -1.5708 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1563 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2563 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1563 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2403, y: 0, z: 0.0891 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2403, y: 0, z: -0.6609 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2403, y: 0, z: 0.0891 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2403, y: 0, z: -0.0931 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2403, y: 0, z: -0.7931 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2403, y: 0, z: -0.0931 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_FORGE_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'prime_forge_hall',
  storageProfile: Object.freeze({ kind: 'forge_ingot_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'water_forge_quench_trough', kind: 'water', socket: 'sock_forge_quench_trough', at: Object.freeze([-1.125, 0.4375, -0.5313]) }),
    Object.freeze({ id: 'control_bellows_wheel', kind: 'control', socket: 'sock_bellows_wheel_clutch', node: BELLOWS_NODE, at: Object.freeze([-5.8438, 1.25, -0.5]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.2563]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2403, 0, -0.6609]), domain: 'smithing' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2403, 0, -0.7931]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: BELLOWS_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-5.9063, 2.5313, -0.4688]), speed: 0.65 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.75, -0.4688]), speed: 0.5 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([3.0, 3.25, 3.5938]), amplitude: 0.15, speed: 0.95 }),
]);

const _S2W6_FLOORS = Object.freeze([0, UPPER_METERS]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.6126,12.55,9.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5138,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.1546,"z":0,"hx":2.3342,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.3742,"z":0,"hx":2.1146,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9875,0,0],[1.3169,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.1546,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.3742,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.5138,"z":0,"hx":1.9751,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.0151,"z":0,"hx":2.4738,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.5262,0,0],[0.7782,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.5138,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.0151,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
