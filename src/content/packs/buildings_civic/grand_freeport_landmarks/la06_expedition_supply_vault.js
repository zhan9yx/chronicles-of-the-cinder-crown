/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_expedition_supply_vault.js
 * Unified Single Gold Version (Batch L2-Arch #14) — Greyharbor Freeport Waterfront Landmark:
 * `c9_fpt_expedition_supply_vault` (远征补给金库 / Freeport Expedition Supply Vault).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `silk`, `foliage`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy' | 'zy' | 'xz'` coursed harbor limestone ashlar, stepped corner
 *   quoins, undulating harbor moss/damp plinth course, wrought-iron tie rods, copper downspouts,
 *   and warm backlit vaulted expedition windows (`0/24` occluded glass panes).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`supply_vault_lock_wheel`,
 *   `supply_vault_hoist_boom`, `supply_vault_front_door`) centered cleanly on local pivots
 *   with `mode: 'rotate'` (no `amplitude`) on the continuous vault lock wheel.
 * - Full union of `r18` + `la06` `interactionSockets` (8) and `atomicSpec.ports` (9),
 *   reconciled `storageProfile` (`slots: 12`), and 10-field pure-data `frontageSpec` across
 *   all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_expedition_supply_vault';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 108;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const LOCK_WHEEL_NODE = 'supply_vault_lock_wheel';
const HOIST_BOOM_NODE = 'supply_vault_hoist_boom';
const FRONT_DOOR_NODE = 'supply_vault_front_door';

const r4 = (v) => Math.round(v * 10000) / 10000;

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

function makeOrthogonalAshlar(baseHex, plane = 'xy', courseH = 7, blockW = 18) {
  const mortar = shadeColorHex(baseHex, 0.78);
  const t0 = shadeColorHex(baseHex, 0.91);
  const t1 = shadeColorHex(baseHex, 0.97);
  const t2 = baseHex;
  const t3 = shadeColorHex(baseHex, 1.07);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rz = Math.floor(z / 10);
      const rx = Math.floor((x + (rz & 1) * 6) / 14);
      if (z % 10 === 0 || ((x + (rz & 1) * 6) % 14 === 0)) return mortar;
      return tones[((rx * 5 + rz * 3) % 4 + 4) % 4];
    }
    const cy = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : z;
    const shift = (cy & 1) * Math.floor(blockW * 0.5);
    const uShifted = u + shift;
    if (y % courseH === 0 || ((uShifted % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShifted / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((FLOOR_2 - FLOOR_1) * VS);
const STORY2_M = r4((PLATE - FLOOR_2) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0, STORY1_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 24 * VS,
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'expedition_issue_ration_hall',
      name: '一层远征装备领用与干粮储备大厅',
      floorId: 0,
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      x: 0,
      z: 0,
      hx: r4(((PLAN_B - PLAN_A - 8) * 0.5) * VS),
      hz: r4(((PLAN_D - PLAN_C - 8) * 0.5) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'chart_drafting_rope_loft',
      name: '二层航海图测绘与深井绳索器械阁',
      floorId: 1,
      story: 2,
      floorY: STORY1_M,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      x: 0,
      z: 0,
      hx: r4(((PLAN_B - PLAN_A - 8) * 0.5) * VS),
      hz: r4(((PLAN_D - PLAN_C - 8) * 0.5) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.9375,
  depthM: 9.25,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((55 - GRADE) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'armored_loading_portico', planeCoordM: 4.625, normal: Object.freeze([0, 0, 1]), spanM: 9.9375, flushFace: false, cornerType: 'quoined_vault_bastion' }),
    Object.freeze({ side: 'rear', kind: 'cargo_hoist_wagon_apron', planeCoordM: -4.625, normal: Object.freeze([0, 0, -1]), spanM: 9.9375, flushFace: false, cornerType: 'buttressed_cargo_flank' }),
    Object.freeze({ side: 'left', kind: 'buttressed_vault_flank', planeCoordM: -4.9688, normal: Object.freeze([-1, 0, 0]), spanM: 9.25, flushFace: false, cornerType: 'stepped_moisture_buttress' }),
    Object.freeze({ side: 'right', kind: 'chimney_vault_flank', planeCoordM: 4.9688, normal: Object.freeze([1, 0, 0]), spanM: 9.25, flushFace: false, cornerType: 'hearth_chimney_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'front_vault_portal', at: Object.freeze([0, 0, 4.475]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(24 * VS), clearHeightM: r4(36 * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'vault_main_portal_socket', portId: 'vault_armored_portal', role: 'armored_gate_leaf', at: Object.freeze([-0.875, 0.875, 3.25]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(24 * VS), clearHeightM: r4(36 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_expedition_supply_vault', minX: -4.9688, maxX: 4.9688, minZ: -4.625, maxZ: 4.625, baseY: 0, topY: r4(GRADE * VS), profile: 'cut_stone_loading_dock_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'vault_granite_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: MAT_STONE, yRangeM: Object.freeze([0, 1.625]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'vault_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: MAT_ASHLAR, yRangeM: Object.freeze([1.625, 7.25]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_vault_lock_wheel', kind: 'lock_wheel', at: Object.freeze([-0.9375, 1.875, 3.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.875 }),
    Object.freeze({ id: 'fix_vault_front_lantern_w', kind: 'lantern', at: Object.freeze([-1.125, 2.375, 3.4]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_vault_front_lantern_e', kind: 'lantern', at: Object.freeze([1.125, 2.375, 3.4]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_vault_rear_hoist', kind: 'hoist_boom', at: Object.freeze([0, 6.75, -3.5]), normal: Object.freeze([0, 0, -1]), clearanceM: 6.75 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '远征补给金库',
  nameEn: 'Freeport Expedition Supply Vault',
  shortName: 'expedition_supply_vault',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  dryShell: true,
  frontageSpec,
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

export const fluidContainers = Object.freeze([]);

function measureOccupied(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftBuffersToPivot(buffers, dx, dy, dz) {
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

function _buildKineticMeshChildren(childName, buffers) {
  return (buffers || []).map((b) => {
    const pos = b?.positions;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    if (pos && pos.length >= 3) {
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const hasBounds = Number.isFinite(minX) && minX < maxX && minY < maxY && minZ < maxZ;
    return {
      name: b.name || b.materialKey || childName,
      type: 'Mesh',
      isObject3D: true,
      isMesh: true,
      materialKey: b.materialKey,
      geometry: {
        attributes: {
          position: { array: pos, count: pos ? pos.length / 3 : 0, itemSize: 3 },
        },
        ...(hasBounds ? {
          boundingBox: {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            isEmpty: () => false,
          },
          computeBoundingBox() {},
        } : {}),
      },
    };
  });
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffersToPivot(bufs, (occ.cx - pivotVox[0]) * VS, (occ.minY - pivotVox[1]) * VS, (occ.cz - pivotVox[2]) * VS);
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: _buildKineticMeshChildren(childName, bufs),
  };
}

function buildSupplyVaultKineticSubmeshes(mat, wheelPos, hoistPos, doorPos, finishOpts) {
  // 1. Spoked brass-and-iron combination vault lock wheel (`supply_vault_lock_wheel`)
  const wg = grid(12, 12, 4, VS);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 5.2 && r >= 3.5) {
        wg.box(6 + dx, 6 + dy, 1, 6 + dx, 6 + dy, 2, mat.brass, MAT_BRASS);
      } else if (r <= 1.8) {
        wg.box(6 + dx, 6 + dy, 0, 6 + dx, 6 + dy, 3, mat.iron, MAT_FORGED);
      } else if (r < 3.5 && (Math.abs(dx) <= 0 || Math.abs(dy) <= 0)) {
        wg.box(6 + dx, 6 + dy, 1, 6 + dx, 6 + dy, 2, mat.iron, MAT_FORGED);
      }
    }
  }
  const wheelChild = buildCompactKineticChild(LOCK_WHEEL_NODE, wg, [6, 6, 1], wheelPos, finishOpts);

  // 2. Rear cantilevered swivel hoist boom & pulley (`supply_vault_hoist_boom`)
  const bg = grid(8, 18, 22, VS);
  bg.box(2, 12, 2, 5, 16, 20, mat.timberDark, MAT_TIMBER);
  for (let i = 0; i < 10; i += 1) {
    bg.box(3, 4 + i, 18 - i, 4, 5 + i, 19 - i, mat.timber, MAT_TIMBER);
  }
  bg.box(2, 8, 2, 5, 12, 5, mat.iron, MAT_FORGED);
  bg.box(3, 2, 3, 4, 8, 4, mat.rope, MAT_SILK);
  bg.box(2, 0, 2, 5, 3, 5, mat.brass, MAT_BRASS);
  const boomChild = buildCompactKineticChild(HOIST_BOOM_NODE, bg, [4, 14, 20], hoistPos, finishOpts);

  // 3. Armored iron-strapped oak vault door leaf swung open against left reveal (`supply_vault_front_door`)
  const dg = grid(4, 26, 12, VS);
  dg.box(0, 0, 0, 2, 25, 10, mat.timberDark, MAT_TIMBER);
  for (const hy of [3, 12, 21]) {
    dg.box(0, hy, 0, 3, hy + 1, 10, mat.iron, MAT_FORGED);
    dg.box(2, hy, 8, 3, hy + 1, 9, mat.brass, MAT_BRASS);
  }
  dg.box(2, 10, 7, 3, 15, 9, mat.brass, MAT_BRASS);
  const doorChild = buildCompactKineticChild(FRONT_DOOR_NODE, dg, [1, 0, 10], doorPos, finishOpts);

  return [wheelChild, boomChild, doorChild];
}

function addLanternBracket(g, x, y, z, outAxis, outSign, mat) {
  if (outAxis === 'z') {
    g.box(x - 1, y - 2, z, x + 1, y + 4, z + outSign, mat.iron, MAT_FORGED);
    g.box(x - 1, y + 2, z + outSign, x + 1, y + 3, z + outSign * 4, mat.iron, MAT_FORGED);
    g.box(x - 2, y - 3, z + outSign * 3, x + 2, y + 2, z + outSign * 5, mat.iron, MAT_FORGED);
    g.box(x - 1, y - 2, z + outSign * 3, x + 1, y + 1, z + outSign * 5, mat.lamp, MAT_LAMP);
    g.box(x - 2, y + 2, z + outSign * 2, x + 2, y + 3, z + outSign * 6, mat.brass, MAT_BRASS);
  } else {
    g.box(x, y - 2, z - 1, x + outSign, y + 4, z + 1, mat.iron, MAT_FORGED);
    g.box(x + outSign, y + 2, z - 1, x + outSign * 4, y + 3, z + 1, mat.iron, MAT_FORGED);
    g.box(x + outSign * 3, y - 3, z - 2, x + outSign * 5, y + 2, z + 2, mat.iron, MAT_FORGED);
    g.box(x + outSign * 3, y - 2, z - 1, x + outSign * 5, y + 1, z + 1, mat.lamp, MAT_LAMP);
    g.box(x + outSign * 2, y + 2, z - 2, x + outSign * 6, y + 3, z + 2, mat.brass, MAT_BRASS);
  }
}

function carveVaultGratedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, rawPanes) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 2;
  const openH = height - 2;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim, MAT_ASHLAR);
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark, MAT_STONE);
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark, MAT_STONE);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.trim, MAT_ASHLAR);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.trim, MAT_ASHLAR);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.trimDark, MAT_ASHLAR);
    g.box(centerAlong - 2, y1 + 1, wallCoord, centerAlong + 2, y1 + 4, wallCoord + out * 3, mat.brass, MAT_BRASS);

    // Exterior iron vault security bars strictly at `wallCoord` (d = 0), keeping glazing plane `wallCoord - out * 3.0` 100% clear!
    const barZ = wallCoord;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron, MAT_FORGED);
    g.box(centerAlong - Math.floor(halfW * 0.5), y0 + 1, barZ, centerAlong - Math.floor(halfW * 0.5), y1 - 1, barZ, mat.iron, MAT_FORGED);
    g.box(centerAlong + Math.floor(halfW * 0.5), y0 + 1, barZ, centerAlong + Math.floor(halfW * 0.5), y1 - 1, barZ, mat.iron, MAT_FORGED);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron, MAT_FORGED);

    // Warm recessed interior lantern sconce accent behind window (`wallCoord - out * 5`)
    const glowZ = wallCoord - out * 5;
    g.box(centerAlong - 2, y0 + 3, glowZ, centerAlong + 2, y0 + 6, glowZ, mat.lamp, MAT_LAMP);

    rawPanes.push({
      gx: centerAlong,
      gy: y0 + height * 0.5,
      gz: wallCoord - out * 3.0,
      size: [r4(openW * VS), r4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0x9ec0cc,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim, MAT_ASHLAR);
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.trimDark, MAT_STONE);
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.trimDark, MAT_STONE);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.trim, MAT_ASHLAR);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.trim, MAT_ASHLAR);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.trimDark, MAT_ASHLAR);
    g.box(wallCoord, y1 + 1, centerAlong - 2, wallCoord + out * 3, y1 + 4, centerAlong + 2, mat.brass, MAT_BRASS);

    const barX = wallCoord;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron, MAT_FORGED);
    g.box(barX, y0 + 1, centerAlong - Math.floor(halfW * 0.5), barX, y1 - 1, centerAlong - Math.floor(halfW * 0.5), mat.iron, MAT_FORGED);
    g.box(barX, y0 + 1, centerAlong + Math.floor(halfW * 0.5), barX, y1 - 1, centerAlong + Math.floor(halfW * 0.5), mat.iron, MAT_FORGED);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron, MAT_FORGED);

    const glowX = wallCoord - out * 5;
    g.box(glowX, y0 + 3, centerAlong - 2, glowX, y0 + 6, centerAlong + 2, mat.lamp, MAT_LAMP);

    rawPanes.push({
      gx: wallCoord - out * 3.0,
      gy: y0 + height * 0.5,
      gz: centerAlong,
      size: [r4(openW * VS), r4(openH * VS)],
      rotation: [0, face === 'right' ? r4(Math.PI * 0.5) : r4(-Math.PI * 0.5), 0],
      tint: 0x9ec0cc,
      opacity: 0.42,
    });
  }
}

function addRoofDormer(g, cx, zFace, baseY, outSign, mat, rawPanes) {
  const halfW = 7;
  const h = 15;
  const depth = 12;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.timber, MAT_TIMBER);
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(cx - halfW + 2, baseY + 2, Math.min(zFace - outSign * 4, zFace + outSign * 2), cx + halfW - 2, baseY + h - 2, Math.max(zFace - outSign * 4, zFace + outSign * 2));

  g.box(cx - halfW - 1, baseY, Math.min(zFace, zFace + outSign * 2), cx + halfW + 1, baseY + 1, Math.max(zFace, zFace + outSign * 2), mat.trim, MAT_ASHLAR);
  // Exterior timber center muntin strictly at `zFace + outSign` so interior pane at `zFace - outSign * 2.5` is 100% clear!
  g.box(cx, baseY + 2, zFace + outSign, cx, baseY + h - 2, zFace + outSign, mat.timberDark, MAT_TIMBER);
  // Warm interior dormer attic glow
  g.box(cx - 2, baseY + 3, zFace - outSign * 5, cx + 2, baseY + 6, zFace - outSign * 5, mat.lamp, MAT_LAMP);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofSlate, MAT_TILE);
    g.box(cx - span, ry, Math.min(zFace + outSign, zFace + outSign * 2), cx + span, ry, Math.max(zFace + outSign, zFace + outSign * 2), mat.timberDark, MAT_TIMBER);
  }

  rawPanes.push({
    gx: cx,
    gy: baseY + h * 0.5,
    gz: zFace - outSign * 2.5,
    size: [r4((halfW * 2 - 5) * VS), r4((h - 5) * VS)],
    rotation: [0, outSign > 0 ? 0 : Math.PI, 0],
    tint: 0x9ec0cc,
    opacity: 0.42,
  });
}

function addDownspout(g, x, z, y0, y1, outAxis, outSign, mat) {
  if (outAxis === 'z') {
    const pz = z + outSign * 2;
    g.box(x - 1, y0, Math.min(pz, pz + outSign), x, y1, Math.max(pz, pz + outSign), mat.copper, MAT_TILE);
    g.box(x - 2, y1 - 2, Math.min(z + outSign, pz + outSign * 2), x + 1, y1 + 1, Math.max(z + outSign, pz + outSign * 2), mat.copper, MAT_TILE);
    for (let by = y0 + 12; by < y1 - 6; by += 20) {
      g.box(x - 2, by, Math.min(z + outSign, pz + outSign), x + 1, by + 1, Math.max(z + outSign, pz + outSign), mat.iron, MAT_FORGED);
    }
    g.box(x - 1, y0, Math.min(pz, pz + outSign * 3), x, y0 + 3, Math.max(pz, pz + outSign * 3), mat.copper, MAT_TILE);
  } else {
    const px = x + outSign * 2;
    g.box(Math.min(px, px + outSign), y0, z - 1, Math.max(px, px + outSign), y1, z, mat.copper, MAT_TILE);
    g.box(Math.min(x + outSign, px + outSign * 2), y1 - 2, z - 2, Math.max(x + outSign, px + outSign * 2), y1 + 1, z + 1, mat.copper, MAT_TILE);
    for (let by = y0 + 12; by < y1 - 6; by += 20) {
      g.box(Math.min(x + outSign, px + outSign), by, z - 2, Math.max(x + outSign, px + outSign), by + 1, z + 1, mat.iron, MAT_FORGED);
    }
    g.box(Math.min(px, px + outSign * 3), y0, z - 1, Math.max(px, px + outSign * 3), y0 + 3, z, mat.copper, MAT_TILE);
  }
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const g = grid(216, 190, 180, VS);

  const mat = {
    plinthXY: makeOrthogonalAshlar(0x50565c, 'xy', 6, 16),
    plinthZY: makeOrthogonalAshlar(0x50565c, 'zy', 6, 16),
    plinthCap: paint('ashlar', 0x6a6e74),
    stoneXY: makeOrthogonalAshlar(0x9b9282, 'xy', 7, 18),
    stoneZY: makeOrthogonalAshlar(0x9b9282, 'zy', 7, 18),
    stoneDarkXY: makeOrthogonalAshlar(0x7e7669, 'xy', 7, 16),
    stoneDarkZY: makeOrthogonalAshlar(0x7e7669, 'zy', 7, 16),
    floorStone: makeOrthogonalAshlar(0x78736a, 'xz', 8, 14),
    trim: 0xbcb29f,
    trimDark: 0x8f8675,
    mossA: 0x45634a,
    mossB: 0x547657,
    timber: paint('timber', 0x5f4229),
    timberDark: 0x422d1b,
    timberLight: 0x7c5939,
    iron: 0x2e343a,
    copper: 0x48706c,
    brass: 0xd0a03c,
    rope: 0xb3915a,
    roofSlate: paint('tile', 0x334e58),
    roofRidge: 0x243a42,
    floorWood: paint('timber', 0x6c4c30),
    crateWood: 0x85603c,
    barrelWood: 0x634125,
    chartParchment: 0xd9c8a3,
    lamp: shadeColorHex(0xffc966, 1.0),
  };

  const stampFront = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const stampRear = typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const stampLeft = typedWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const stampRight = typedWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  // =========================================================================
  // 1. HEAVY CUT-STONE FOUNDATION PLINTH & LOADING RAMPS (100% SOLID TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthXY, MAT_STONE);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinthZY, MAT_STONE);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap, MAT_ASHLAR);

  // Undulating coastal harbor tide-damp moss band along outer plinth footing
  for (let gx = PLAN_A - 4; gx <= PLAN_B + 4; gx += 2) {
    const h = Math.max(2, 4 + Math.round(2 * Math.sin(gx * 0.14) + Math.cos(gx * 0.09)));
    g.box(gx, 1, PLAN_D + 5, gx + 1, h, PLAN_D + 5, (gx & 2) ? mat.mossA : mat.mossB, MAT_FOLIAGE);
    g.box(gx, 1, PLAN_C - 5, gx + 1, h, PLAN_C - 5, (gx & 2) ? mat.mossA : mat.mossB, MAT_FOLIAGE);
  }
  for (let gz = PLAN_C - 4; gz <= PLAN_D + 4; gz += 2) {
    const h = Math.max(2, 4 + Math.round(2 * Math.cos(gz * 0.13) + Math.sin(gz * 0.08)));
    g.box(PLAN_A - 5, 1, gz, PLAN_A - 5, h, gz + 1, (gz & 2) ? mat.mossA : mat.mossB, MAT_FOLIAGE);
    g.box(PLAN_B + 5, 1, gz, PLAN_B + 5, h, gz + 1, (gz & 2) ? mat.mossA : mat.mossB, MAT_FOLIAGE);
  }

  // Front loading platform & gentle sloped ramp grounded to gy=0.
  g.box(PLAN_MID - 24, 0, PLAN_D + 1, PLAN_MID + 24, GRADE, PLAN_D + 12, mat.plinthXY, MAT_STONE);
  g.box(PLAN_MID - 25, GRADE - 1, PLAN_D + 1, PLAN_MID + 25, GRADE, PLAN_D + 12, mat.trimDark, MAT_ASHLAR);
  for (let step = 0; step < 12; step += 1) {
    const h = Math.max(2, GRADE - step);
    g.box(PLAN_MID - 20, 0, PLAN_D + 13 + step, PLAN_MID + 20, h, PLAN_D + 13 + step, mat.plinthXY, MAT_STONE);
    g.box(PLAN_MID - 20, h, PLAN_D + 13 + step, PLAN_MID + 20, h, PLAN_D + 13 + step, mat.plinthCap, MAT_ASHLAR);
  }
  for (const sx of [PLAN_MID - 23, PLAN_MID + 21]) {
    g.box(sx, 0, PLAN_D + 12, sx + 2, GRADE + 4, PLAN_D + 24, mat.plinthCap, MAT_ASHLAR);
    g.box(sx, GRADE + 5, PLAN_D + 21, sx + 2, GRADE + 10, PLAN_D + 23, mat.timberDark, MAT_TIMBER);
    g.box(sx, GRADE + 9, PLAN_D + 21, sx + 2, GRADE + 10, PLAN_D + 23, mat.iron, MAT_FORGED);
  }

  // Rear wagon-loading stone dock apron grounded to gy=0.
  g.box(PLAN_MID - 22, 0, PLAN_C - 16, PLAN_MID + 22, GRADE, PLAN_C - 1, mat.plinthXY, MAT_STONE);
  g.box(PLAN_MID - 23, GRADE - 1, PLAN_C - 16, PLAN_MID + 23, GRADE, PLAN_C - 1, mat.trimDark, MAT_ASHLAR);
  for (const sx of [PLAN_MID - 21, PLAN_MID + 19]) {
    g.box(sx, 0, PLAN_C - 17, sx + 2, GRADE + 6, PLAN_C - 14, mat.plinthCap, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. MAIN 2-STORY MASONRY SHELL (ORTHOGONAL XY / ZY), FLOOR SLABS & QUOINS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, mat.stoneXY, MAT_ASHLAR);
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, mat.stoneXY, MAT_ASHLAR);
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, mat.stoneZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneZY, MAT_ASHLAR);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, MAT_STONE);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, MAT_TIMBER);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark, MAT_TIMBER);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark, MAT_TIMBER);
  }

  // Rusticated base dado band (gy = 15..26).
  g.box(PLAN_A - 1, GRADE + 1, PLAN_D - 1, PLAN_B + 1, GRADE + 12, PLAN_D + 1, mat.stoneDarkXY, MAT_STONE);
  g.box(PLAN_A - 1, GRADE + 1, PLAN_C - 1, PLAN_B + 1, GRADE + 12, PLAN_C + 1, mat.stoneDarkXY, MAT_STONE);
  g.box(PLAN_A - 1, GRADE + 1, PLAN_C - 1, PLAN_A + 1, GRADE + 12, PLAN_D + 1, mat.stoneDarkZY, MAT_STONE);
  g.box(PLAN_B - 1, GRADE + 1, PLAN_C - 1, PLAN_B + 1, GRADE + 12, PLAN_D + 1, mat.stoneDarkZY, MAT_STONE);
  g.box(PLAN_A - 2, GRADE + 12, PLAN_C - 2, PLAN_B + 2, GRADE + 14, PLAN_D + 2, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_A + 4, GRADE + 12, PLAN_C + 4, PLAN_B - 4, GRADE + 14, PLAN_D - 4);

  // Corner quoins framing all 4 corners.
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      const sx = cx === PLAN_A ? -1 : 1;
      const sz = cz === PLAN_C ? -1 : 1;
      for (let qy = GRADE + 15; qy < PLATE - 4; qy += 8) {
        const longX = ((qy - GRADE) % 16) < 8;
        const dx = longX ? 6 : 4;
        const dz = longX ? 4 : 6;
        g.box(
          Math.min(cx + sx * 2, cx - sx * dx),
          qy,
          Math.min(cz + sz * 2, cz - sz * dz),
          Math.max(cx + sx * 2, cx - sx * dx),
          qy + 5,
          Math.max(cz + sz * 2, cz - sz * dz),
          mat.trim,
          MAT_ASHLAR
        );
      }
    }
  }

  // Timber-corbelled 2F belt course around all 4 facades.
  g.box(PLAN_A - 2, FLOOR_2 - 2, PLAN_C - 2, PLAN_B + 2, FLOOR_2 + 1, PLAN_D + 2, mat.timberDark, MAT_TIMBER);
  g.box(PLAN_A - 3, FLOOR_2 + 1, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 2, PLAN_D + 3, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2 + 2, PLAN_D - 4);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, MAT_TIMBER);

  // Projecting timber joist corbels under belt course & eaves cornice.
  for (let jx = PLAN_A + 8; jx <= PLAN_B - 8; jx += 10) {
    g.box(jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber, MAT_TIMBER);
    g.box(jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber, MAT_TIMBER);
    g.box(jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 1, PLAN_D + 5, mat.timberDark, MAT_TIMBER);
    g.box(jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 1, PLAN_C - 1, mat.timberDark, MAT_TIMBER);
  }
  for (let jz = PLAN_C + 8; jz <= PLAN_D - 8; jz += 10) {
    g.box(PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber, MAT_TIMBER);
    g.box(PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber, MAT_TIMBER);
    g.box(PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 1, jz + 1, mat.timberDark, MAT_TIMBER);
    g.box(PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 1, jz + 1, mat.timberDark, MAT_TIMBER);
  }

  g.box(PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.trimDark, MAT_ASHLAR);
  g.clearBox(PLAN_A + 4, PLATE - 2, PLAN_C + 4, PLAN_B - 4, PLATE, PLAN_D - 4);

  // =========================================================================
  // 3. STEPPED MOISTURE-PROOF BUTTRESSES (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 44, PLAN_B - 44, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDarkXY, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDarkXY, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDarkZY, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDarkZY, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 34, PLAN_D - 34, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDarkZY, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDarkZY, trim: mat.trim });
  }
  for (const bx of [PLAN_A + 12, PLAN_MID - 24, PLAN_MID + 24, PLAN_B - 12]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDarkXY, trim: mat.trim });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDarkXY, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT IRON-STRAPPED ARCHED MAIN GATE, CANTILEVERED CANOPY & COMPASS PEDIMENT
  // =========================================================================
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 28, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 26,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -12; dx <= 12; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 26, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 26 + dyMax, PLAN_D + 2);
  }
  // Right oak gate leaf static against right reveal; left leaf is kinetic `supply_vault_front_door`!
  g.box(PLAN_MID + 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 12, FLOOR_1 + 26, PLAN_D - 1, mat.timberDark, MAT_TIMBER);
  for (const hy of [FLOOR_1 + 6, FLOOR_1 + 14, FLOOR_1 + 22]) {
    g.box(PLAN_MID + 9, hy, PLAN_D - 6, PLAN_MID + 12, hy + 1, PLAN_D, mat.iron, MAT_FORGED);
  }
  // Quartermaster brass manifest plaque mounted right of portal
  g.box(PLAN_MID + 16, FLOOR_1 + 12, PLAN_D + 1, PLAN_MID + 22, FLOOR_1 + 20, PLAN_D + 2, mat.timberDark, MAT_TIMBER);
  g.box(PLAN_MID + 17, FLOOR_1 + 13, PLAN_D + 2, PLAN_MID + 21, FLOOR_1 + 19, PLAN_D + 3, mat.brass, MAT_BRASS);

  for (let gx = PLAN_MID - 10; gx <= PLAN_MID + 10; gx += 4) {
    g.box(gx, FLOOR_1 + 27, PLAN_D - 1, gx, FLOOR_1 + 35, PLAN_D - 1, mat.iron, MAT_FORGED);
  }
  g.box(PLAN_MID - 12, FLOOR_1 + 27, PLAN_D - 1, PLAN_MID + 12, FLOOR_1 + 28, PLAN_D - 1, mat.iron, MAT_FORGED);

  // Cantilevered rain-proof timber loading canopy over the front dock.
  const canX0 = PLAN_MID - 24;
  const canX1 = PLAN_MID + 24;
  for (let dz = 1; dz <= 18; dz += 1) {
    const cy = 64 - Math.floor(dz * 0.45);
    g.box(canX0, cy, PLAN_D + dz, canX1, cy + 1, PLAN_D + dz, mat.roofSlate, MAT_TILE);
    if (dz === 18) {
      g.box(canX0 - 1, cy - 1, PLAN_D + dz, canX1 + 1, cy + 1, PLAN_D + dz + 1, mat.timberDark, MAT_TIMBER);
    }
  }
  for (const bx of [PLAN_MID - 22, PLAN_MID - 11, PLAN_MID + 11, PLAN_MID + 22]) {
    g.box(bx - 1, 56, PLAN_D + 1, bx + 1, 57, PLAN_D + 17, mat.timber, MAT_TIMBER);
    for (let step = 0; step < 12; step += 1) {
      g.box(bx - 1, 45 + step, PLAN_D + 1 + step, bx + 1, 46 + step, PLAN_D + 2 + step, mat.timberDark, MAT_TIMBER);
    }
    for (let step = 0; step < 14; step += 1) {
      g.box(bx, 74 - Math.floor(step * 0.95), PLAN_D + 2 + step, bx, 74 - Math.floor(step * 0.95), PLAN_D + 2 + step, mat.iron, MAT_FORGED);
    }
  }
  addLanternBracket(g, PLAN_MID - 22, FLOOR_1 + 24, PLAN_D + 1, 'z', 1, mat);
  addLanternBracket(g, PLAN_MID + 22, FLOOR_1 + 24, PLAN_D + 1, 'z', 1, mat);

  // Front central Compass & Coiled Rope Relief Pediment.
  const pedBaseY = PLATE - 2;
  for (let row = 0; row <= 30; row += 1) {
    const span = 30 - row;
    g.box(PLAN_MID - span, pedBaseY + row, PLAN_D - 3, PLAN_MID + span, pedBaseY + row, PLAN_D + 2, mat.stoneXY, MAT_ASHLAR);
    const borderMat = (row % 3 === 0) ? mat.rope : mat.trim;
    const borderKey = (row % 3 === 0) ? MAT_SILK : MAT_ASHLAR;
    g.box(PLAN_MID - span - 2, pedBaseY + row, PLAN_D - 1, PLAN_MID - span, pedBaseY + row + 1, PLAN_D + 4, borderMat, borderKey);
    g.box(PLAN_MID + span, pedBaseY + row, PLAN_D - 1, PLAN_MID + span + 2, pedBaseY + row + 1, PLAN_D + 4, borderMat, borderKey);
  }
  g.box(PLAN_MID - 2, pedBaseY + 31, PLAN_D, PLAN_MID + 2, pedBaseY + 38, PLAN_D + 3, mat.brass, MAT_BRASS);
  const compY = pedBaseY + 13;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 81 && r2 >= 56) {
        const isRopeTwist = ((dx + dy) & 1) === 0;
        g.box(PLAN_MID + dx, compY + dy, PLAN_D + 3, PLAN_MID + dx, compY + dy, PLAN_D + 4, isRopeTwist ? mat.rope : mat.trimDark, isRopeTwist ? MAT_SILK : MAT_ASHLAR);
      } else if (r2 < 56) {
        g.box(PLAN_MID + dx, compY + dy, PLAN_D + 2, PLAN_MID + dx, compY + dy, PLAN_D + 2, mat.stoneDarkXY, MAT_STONE);
      }
    }
  }
  g.box(PLAN_MID - 1, compY - 8, PLAN_D + 3, PLAN_MID + 1, compY + 8, PLAN_D + 4, mat.brass, MAT_BRASS);
  g.box(PLAN_MID - 8, compY - 1, PLAN_D + 3, PLAN_MID + 8, compY + 1, PLAN_D + 4, mat.brass, MAT_BRASS);
  for (let d = -5; d <= 5; d += 1) {
    g.box(PLAN_MID + d, compY + d, PLAN_D + 3, PLAN_MID + d, compY + d, PLAN_D + 4, mat.brass, MAT_BRASS);
    g.box(PLAN_MID + d, compY - d, PLAN_D + 3, PLAN_MID + d, compY - d, PLAN_D + 4, mat.brass, MAT_BRASS);
  }
  g.box(PLAN_MID - 2, compY - 2, PLAN_D + 4, PLAN_MID + 2, compY + 2, PLAN_D + 5, mat.iron, MAT_FORGED);

  // =========================================================================
  // 5. REAR HIGH CARGO ARCH, 2F HOIST CANOPY & COPPER DOWNSPOUTS
  // =========================================================================
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 11, FLOOR_1 + 26, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -11; dx <= 11; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 24, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_C + 4);
  }
  addLanternBracket(g, PLAN_MID - 16, FLOOR_1 + 24, PLAN_C - 1, 'z', -1, mat);
  addLanternBracket(g, PLAN_MID + 16, FLOOR_1 + 24, PLAN_C - 1, 'z', -1, mat);

  // Rear 2F cargo hoist double hatch & gable hood (moving boom is separable kinetic `supply_vault_hoist_boom`)
  g.box(PLAN_MID - 11, FLOOR_2 + 2, PLAN_C - 2, PLAN_MID + 11, FLOOR_2 + 32, PLAN_C + 2, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_MID - 8, FLOOR_2 + 4, PLAN_C - 3, PLAN_MID + 8, FLOOR_2 + 29, PLAN_C + 6);
  g.box(PLAN_MID - 9, FLOOR_2 + 4, PLAN_C - 5, PLAN_MID - 7, FLOOR_2 + 24, PLAN_C - 1, mat.timber, MAT_TIMBER);
  g.box(PLAN_MID + 7, FLOOR_2 + 4, PLAN_C - 5, PLAN_MID + 9, FLOOR_2 + 24, PLAN_C - 1, mat.timber, MAT_TIMBER);
  g.box(PLAN_MID - 9, FLOOR_2 + 2, PLAN_C - 4, PLAN_MID + 9, FLOOR_2 + 4, PLAN_C, mat.timberDark, MAT_TIMBER);

  for (let step = 0; step <= 8; step += 1) {
    const span = 8 - step;
    g.box(PLAN_MID - span, PLATE - 4 + step, PLAN_C - 19, PLAN_MID + span, PLATE - 4 + step, PLAN_C + 1, mat.roofSlate, MAT_TILE);
  }

  addDownspout(g, PLAN_A + 22, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);
  addDownspout(g, PLAN_B - 22, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);

  // =========================================================================
  // 6. RIGHT-FLANK THROUGH-FLUE HEATING CHIMNEY
  // =========================================================================
  const chimZ0 = 78;
  const chimZ1 = 94;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDarkZY, MAT_STONE);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 56, chimZ1 - 1, mat.plinthZY, MAT_STONE);
  g.box(PLAN_B + 5, 56, chimZ0 + 1, PLAN_B + 8, 58, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  g.box(PLAN_B + 4, 59, chimZ0 + 2, PLAN_B + 6, 114, chimZ1 - 2, mat.stoneZY, MAT_ASHLAR);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 165, chimZ1 - 4);
  g.clearBox(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  g.box(PLAN_B - 4, FLOOR_1 + 2, chimZ0 + 6, PLAN_B - 2, FLOOR_1 + 4, chimZ1 - 6, mat.lamp, MAT_LAMP);
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 163, pz, px, 167, pz, mat.iron, MAT_FORGED);
    }
  }
  g.box(PLAN_B - 5, 167, chimZ0 + 2, PLAN_B + 3, 168, chimZ1 - 2, mat.iron, MAT_FORGED);

  // =========================================================================
  // 7. REAL 2-STORY WALKABLE INTERIOR (COLUMNS, STAIRS, RACKS, DRAFTING TABLE)
  // =========================================================================
  for (const px of [76, 140]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark, MAT_TIMBER);
      g.box(px - 3, FLOOR_1 + 1, pz - 3, px + 3, FLOOR_1 + 4, pz + 3, mat.plinthCap, MAT_ASHLAR);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber, MAT_TIMBER);
    }
  }
  // Warm hanging interior chandeliers
  for (const lx of [84, 132]) {
    g.box(lx - 2, FLOOR_2 - 9, 86 - 2, lx + 2, FLOOR_2 - 6, 86 + 2, mat.lamp, MAT_LAMP);
    g.box(lx - 2, PLATE - 9, 86 - 2, lx + 2, PLATE - 6, 86 + 2, mat.lamp, MAT_LAMP);
  }

  g.box(88, FLOOR_1 + 1, 96, 128, FLOOR_1 + 14, 102, mat.timber, MAT_TIMBER);
  g.box(87, FLOOR_1 + 14, 95, 129, FLOOR_1 + 15, 103, mat.timberLight, MAT_TIMBER);
  for (const [cx, cz, ch] of [
    [PLAN_A + 8, 92, 12],
    [PLAN_A + 8, 108, 16],
    [PLAN_A + 20, 114, 10],
    [PLAN_B - 18, 52, 14],
    [PLAN_B - 18, 110, 12],
  ]) {
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.crateWood, MAT_TIMBER);
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + 2, cz + 10, mat.timberDark, MAT_TIMBER);
    g.box(cx, FLOOR_1 + ch - 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.timberDark, MAT_TIMBER);
  }
  for (const bx of [136, 148, 160]) {
    g.box(bx, FLOOR_1 + 1, PLAN_C + 10, bx + 7, FLOOR_1 + 13, PLAN_C + 17, mat.barrelWood, MAT_TIMBER);
    g.box(bx, FLOOR_1 + 4, PLAN_C + 10, bx + 7, FLOOR_1 + 5, PLAN_C + 17, mat.iron, MAT_FORGED);
    g.box(bx, FLOOR_1 + 10, PLAN_C + 10, bx + 7, FLOOR_1 + 11, PLAN_C + 17, mat.iron, MAT_FORGED);
  }

  // Interior timber staircase (1F -> 2F) with stairwell cutout.
  g.clearBox(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 86);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 84 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark, MAT_TIMBER);
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight, MAT_TIMBER);
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 86, mat.timber, MAT_TIMBER);
  g.clearBox(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 84);
  for (let rz = 50; rz <= 82; rz += 8) {
    g.box(61, FLOOR_2 + 1, rz, 62, FLOOR_2 + 12, rz + 1, mat.timberDark, MAT_TIMBER);
  }

  // 2F Nautical Chart Drafting Table & Deep-Shaft Rope Winch Drums.
  g.box(88, FLOOR_2 + 1, 76, 128, FLOOR_2 + 13, 98, mat.timberDark, MAT_TIMBER);
  g.clearBox(92, FLOOR_2 + 1, 78, 124, FLOOR_2 + 11, 96);
  g.box(87, FLOOR_2 + 13, 75, 129, FLOOR_2 + 14, 99, mat.timberLight, MAT_TIMBER);
  g.box(92, FLOOR_2 + 15, 79, 124, FLOOR_2 + 15, 95, mat.chartParchment, MAT_SILK);
  for (const wx of [86, 124]) {
    g.box(wx, FLOOR_2 + 1, PLAN_C + 16, wx + 8, FLOOR_2 + 12, PLAN_C + 24, mat.iron, MAT_FORGED);
    g.box(wx + 1, FLOOR_2 + 3, PLAN_C + 17, wx + 7, FLOOR_2 + 10, PLAN_C + 23, mat.rope, MAT_SILK);
  }

  // =========================================================================
  // 8. TRUE RECTANGULAR HIP SLATE ROOF WITH SEATED RIDGE BEAM & FINIALS
  // =========================================================================
  {
    const rx0 = PLAN_A;
    const rx1 = PLAN_B;
    const rz0 = PLAN_C;
    const rz1 = PLAN_D;
    const over = 5;
    const rise = 38;
    const cx = (rx0 + rx1) * 0.5;
    const cz = (rz0 + rz1) * 0.5;
    const halfW = (rx1 - rx0) * 0.5;
    const halfD = (rz1 - rz0) * 0.5;
    const ridgeHalf = Math.max(0, halfW - halfD);
    const roofAt = (x, z) => {
      const dx = Math.max(0, Math.abs(x - cx) - ridgeHalf);
      const dz = Math.abs(z - cz);
      const t = Math.max(dx, dz) / halfD;
      return PLATE + 2 + Math.round(rise * Math.max(0, 1 - t));
    };
    for (let z = rz0 - over; z <= rz1 + over; z += 1) {
      for (let x = rx0 - over; x <= rx1 + over; x += 1) {
        const h = roofAt(x, z);
        const low = Math.min(h - 2, roofAt(x - 1, z), roofAt(x, z - 1));
        const edge = x >= rx0 && x <= rx1 && z >= rz0 && z <= rz1 && Math.min(x - rx0, rx1 - x, z - rz0, rz1 - z) < 5;
        if (edge) {
          g.box(x, Math.min(PLATE, low), z, x, Math.max(PLATE, low), z, mat.stoneXY, MAT_ASHLAR);
        }
        g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, mat.roofSlate, MAT_TILE);
      }
    }
    const ridgeY = PLATE + 2 + rise;
    const ridgeX0 = Math.round(cx - ridgeHalf);
    const ridgeX1 = Math.round(cx + ridgeHalf);
    g.box(ridgeX0 - 1, ridgeY - 1, Math.round(cz) - 1, ridgeX1 + 1, ridgeY + 2, Math.round(cz) + 1, mat.roofRidge, MAT_TILE);
    for (const fx of [ridgeX0, ridgeX1]) {
      g.box(fx - 1, ridgeY + 2, Math.round(cz) - 1, fx + 1, ridgeY + 5, Math.round(cz) + 1, mat.brass, MAT_BRASS);
      g.box(fx, ridgeY + 5, Math.round(cz), fx, ridgeY + 7, Math.round(cz), mat.brass, MAT_BRASS);
    }
  }
  // Re-assert chimney breast and clear flue shaft through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDarkZY, MAT_STONE);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 165, chimZ1 - 4);

  // =========================================================================
  // 9. CARVE ALL TRUE GLASS WINDOWS, DORMERS & BANNER BRACKETS FIRST
  // =========================================================================
  const rawPanes = [];
  const rawCloth = [];

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveVaultGratedWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 7, 22, mat, rawPanes);
    carveVaultGratedWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, rawPanes);
  }
  carveVaultGratedWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, rawPanes);

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveVaultGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 7, 22, mat, rawPanes);
    carveVaultGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, rawPanes);
  }
  // Rear 2F cargo hoist transom pane cleanly in open air inside the carved rear 2F hoist opening
  rawPanes.push({
    gx: PLAN_MID,
    gy: FLOOR_2 + 26,
    gz: PLAN_C + 2.5,
    size: [r4(13 * VS), r4(4 * VS)],
    rotation: [0, Math.PI, 0],
    tint: 0x9ec0cc,
    opacity: 0.44,
  });

  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveVaultGratedWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 7, 22, mat, rawPanes);
    carveVaultGratedWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, rawPanes);
  }

  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveVaultGratedWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 7, 22, mat, rawPanes);
    carveVaultGratedWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, rawPanes);
  }

  addRoofDormer(g, PLAN_A + 30, PLAN_D - 10, PLATE + 8, 1, mat, rawPanes);
  addRoofDormer(g, PLAN_B - 30, PLAN_D - 10, PLATE + 8, 1, mat, rawPanes);
  addRoofDormer(g, PLAN_A + 30, PLAN_C + 10, PLATE + 8, -1, mat, rawPanes);
  addRoofDormer(g, PLAN_B - 30, PLAN_C + 10, PLATE + 8, -1, mat, rawPanes);

  // 6 Banners anchored onto solid buttress piers with 3 ornamental brass/iron suspension collars (`t = -0.4, 0, +0.4`)
  for (const [bx, tint] of [
    [PLAN_A + 12, 0x9e3424],
    [PLAN_MID - 24, 0x2d5a6b],
    [PLAN_MID + 24, 0x2d5a6b],
    [PLAN_B - 12, 0x9e3424],
  ]) {
    const cy = FLOOR_2 + 24;
    const h = 1.45;
    const w = 0.48;
    const bz = PLAN_D + 3;
    const topY = Math.round(cy + (h * 0.5) / VS);
    const halfW = Math.ceil((w * 0.5) / VS);
    const dOff = Math.round((w * 0.4) / VS);
    g.box(bx - halfW, topY - 1, PLAN_D, bx + halfW, topY, bz, mat.iron, MAT_FORGED);
    for (const du of [-dOff, 0, dOff]) {
      g.box(bx + du, topY - 1, bz - 1, bx + du, topY + 1, bz + 1, mat.brass, MAT_BRASS);
    }
    rawCloth.push({
      gx: bx,
      gy: cy,
      gz: bz,
      size: [w, h],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  for (const bx of [PLAN_MID - 20, PLAN_MID + 20]) {
    const cy = FLOOR_2 + 22;
    const h = 1.38;
    const w = 0.46;
    const bz = PLAN_C - 2;
    const topY = Math.round(cy + (h * 0.5) / VS);
    const halfW = Math.ceil((w * 0.5) / VS);
    const dOff = Math.round((w * 0.4) / VS);
    g.box(bx - halfW, topY - 1, bz - 1, bx + halfW, topY, PLAN_C + 1, mat.iron, MAT_FORGED);
    for (const du of [-dOff, 0, dOff]) {
      g.box(bx + du, topY - 1, bz - 1, bx + du, topY + 1, bz + 1, mat.brass, MAT_BRASS);
    }
    rawCloth.push({
      gx: bx,
      gy: cy,
      gz: bz,
      size: [w, h],
      rotation: [0, Math.PI, 0],
      tint: 0xc9962c,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 10. PRUNE FLOATING VOXELS, MEASURE POST-CARVE CENTER, & FINALIZE
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });

  const occ = measureOccupied(g);
  const mX = (gx) => r4((gx + 0.5 - occ.cx) * VS);
  const mY = (gy) => r4((gy - occ.minY) * VS);
  const mZ = (gz) => r4((gz + 0.5 - occ.cz) * VS);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.gx), mY(p.gy), mZ(p.gz)]),
        size: Object.freeze([...p.size]),
        rotation: Object.freeze([...p.rotation]),
        tint: p.tint,
        opacity: p.opacity,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloth.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.gx), mY(c.gy), mZ(c.gz)]),
        size: Object.freeze([...c.size]),
        rotation: Object.freeze([...c.rotation]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
      })
    )
  );

  const wheelWorldPos = Object.freeze([mX(PLAN_MID - 15), mY(FLOOR_1 + 18), mZ(PLAN_D + 2)]);
  const hoistWorldPos = Object.freeze([mX(PLAN_MID), mY(PLATE - 5), mZ(PLAN_C - 1)]);
  const doorWorldPos = Object.freeze([mX(PLAN_MID - 12), mY(FLOOR_1 + 1), mZ(PLAN_D - 1)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: LOCK_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: wheelWorldPos, speed: 0.7 }),
    Object.freeze({ node: HOIST_BOOM_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: hoistWorldPos, amplitude: 0.28, speed: 0.85 }),
    Object.freeze({ node: FRONT_DOOR_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: doorWorldPos, amplitude: 0.45, speed: 0.75 }),
  ]);

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: 0,
    minY: 0,
    slopeSkirt: true,
    solidFootings: true,
    loadingRampFootings: true,
  });

  const shellSpec = Object.freeze({
    id: buildId,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    dryShell: true,
  });

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, inspectGrid: undefined };

  const handle = finish(buildId, g, finishOpts, {
    craftTier: MASTER,
    dryShell: true,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const kineticChildren = buildSupplyVaultKineticSubmeshes(mat, wheelWorldPos, hoistWorldPos, doorWorldPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.kineticParts = runtimeKineticParts;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

// Union of primary r18 + legacy la06 interaction sockets (8 total) & atomicSpec ports (9 total)
const PRIMARY_VAULT_SOCKETS = Object.freeze([
  Object.freeze({ id: 'vault_lock_wheel_socket', action: 'turn_vault_lock_wheel', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.48, z: 3.8 }), yawRad: -1.5707963267948966 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.48, z: 3.8 }), yawRad: -1.5707963267948966 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.48, z: 3.4 }), yawRad: -1.5707963267948966 }) }),
  Object.freeze({ id: 'vault_hoist_winch_socket', action: 'operate_roof_hoist', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: -4.2 }), yawRad: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: -3.5 }), yawRad: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: -4.5 }), yawRad: 0 }) }),
  Object.freeze({ id: 'vault_main_portal_socket', action: 'open_vault_door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }), yawRad: 3.141592653589793 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: 4.1 }), yawRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }), yawRad: 3.141592653589793 }) }),
  Object.freeze({ id: 'vault_plaque_socket', action: 'read_text', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: 4.6 }), yawRad: 3.141592653589793 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.48, z: 3.8 }), yawRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: 4.9 }), yawRad: 3.141592653589793 }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.475 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: 0.145 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: -0.555 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8944, y: 0.9, z: 0.145 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.1325 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.8325 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0434, y: 0, z: -0.1325 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_VAULT_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  groundOffsetY: 0,
  storageProfile: Object.freeze({ kind: 'expedition_supply_vault', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'vault_lock_wheel_dial', kind: 'control', node: LOCK_WHEEL_NODE, socket: 'vault_lock_wheel_socket', at: Object.freeze([-0.9375, 2.0, 3.25]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'vault_roof_hoist_winch', kind: 'control', node: HOIST_BOOM_NODE, socket: 'vault_hoist_winch_socket', at: Object.freeze([0, 6.9375, -3.5]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'vault_armored_portal', kind: 'door', node: FRONT_DOOR_NODE, socket: 'vault_main_portal_socket', at: Object.freeze([-0.75, 0.9375, 3.125]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'vault_armored_portal_control', kind: 'control', node: FRONT_DOOR_NODE, socket: 'vault_main_portal_socket', at: Object.freeze([-0.75, 0.9375, 3.125]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'vault_quartermaster_plaque', kind: 'text', socket: 'vault_plaque_socket', at: Object.freeze([1.1875, 1.875, 3.3125]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.475]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.8944, 0.9, -0.555]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0434, 0, -0.8325]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: LOCK_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([-0.9375, 2.0, 3.25]), speed: 0.7 }),
  Object.freeze({ node: HOIST_BOOM_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 6.9375, -3.5]), amplitude: 0.28, speed: 0.85 }),
  Object.freeze({ node: FRONT_DOOR_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-0.75, 0.9375, 3.125]), amplitude: 0.45, speed: 0.75 }),
]);

const _S2W6_FLOORS = Object.freeze([0, STORY1_M]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_expedition_supply_vault_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_expedition_supply_vault",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9688, y: 9.5625, z: -4.625 }),
      max: Object.freeze({ x: 4.9688, y: 10.5625, z: 4.625 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.9375 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, 0.9375, -3.84375]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([0.25, 0.9375, -3.46875]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([3.8125, 4.1875, 2.46875]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([0.9375, 5.125, 0.40625]) }),
    Object.freeze({ id: "decor_lod1_3", kind: "decorative", at: Object.freeze([3.8125, 1.875, -1.625]) }),
    Object.freeze({ id: "decor_lod1_4", kind: "decorative", at: Object.freeze([-3.5625, 1.75, 0.875]) }),
    Object.freeze({ id: "decor_lod1_5", kind: "decorative", at: Object.freeze([1.1875, 1.875, 0.875]) }),
    Object.freeze({ id: "decor_lod1_6", kind: "decorative", at: Object.freeze([-3.5625, 2, 1.875]) }),
    Object.freeze({ id: "decor_lod1_7", kind: "decorative", at: Object.freeze([3.8125, 1.75, 1.875]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.6875, 0.25, 3.34375]),
            Object.freeze([4.5625, 0.25, 3.34375]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.6875, 0.25, -3.65625]),
            Object.freeze([4.5625, 0.25, -3.65625]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        9.9376,
        10.5625,
        9.25
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        0,
        0.9375,
        -0.1631
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "expedition_vault_floor_north",
          "floorId": 0,
          "kind": "vault",
          "x": 0,
          "z": -0.1631,
          "hx": 1.25,
          "hz": 0.7681,
          "floorY": 0.9375,
          "ceiling": 3
        },
        {
          "roomId": "expedition_vault_floor_south",
          "floorId": 0,
          "kind": "hall",
          "x": 0,
          "z": 1.4131,
          "hx": 1.25,
          "hz": 0.7681,
          "floorY": 0.9375,
          "ceiling": 3
        }
      ],
      "connectors": [
        {
          "id": "expedition_supply_vault_hall_passage",
          "kind": "doorway",
          "from": "expedition_vault_floor_north",
          "to": "expedition_vault_floor_south",
          "points": [
            [
              0,
              0.9375,
              -0.03125
            ],
            [
              0,
              0.9375,
              1.28125
            ]
          ]
        }
      ],
      "targets": [
        {
          "id": "target_expedition_supply_vault_0",
          "kind": "room",
          "at": [
            0,
            0.9375,
            1.28125
          ]
        },
        {
          "id": "target_expedition_supply_vault_1",
          "kind": "room",
          "at": [
            0,
            0.9375,
            -0.03125
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "expedition_vault_floor_north"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
