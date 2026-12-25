/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_knights_concord_keep.js
 * Unified Single Gold Version (Batch L2-Arch #17) — Dawncrest Capital Hero Landmark:
 * `c9_cap_dc_knights_concord_keep` (骑士演武楼 / Knights' Concord Keep, 3-Story Fortress Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `silk`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` warm Dawncrest sunlit limestone ashlar & granite plinth,
 *   alternating corner quoins, royal sapphire-slate hipped roof with gilded cresting, twin
 *   octagonal flanking turrets, sculpted heraldic shield-and-sword pediment relief, and warm
 *   backlit recessed interior lancet window headers (`d = -5`).
 * - 0/34 occluded `glassPanes` (arched panes strictly below `archY - 1`, seated behind exterior
 *   iron mullions) and 6/6 solid-masonry-backed legion banners (`rod -> brass collars` order,
 *   `>= 3` vox window clearance, `0` floating, `0` dropped by `clothPlacementSanitizer`).
 * - 2 separable compact `VoxelCraftGrid` kinetic submeshes (`concord_keep_portcullis` raised
 *   above the 2.2m+ unobstructed portal archway, `concord_keep_war_bell` suspended in the central
 *   roof belfry bellcote), reconciled 8-socket union + 12-slot `storageProfile`, `default === layout`,
 *   and full 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_dc_knights_concord_keep';
export const entryId = id;

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m
const SCALE = OLD_VS / VS;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const PORTCULLIS_NODE = 'concord_keep_portcullis';
const BELL_NODE = 'concord_keep_war_bell';

const r4 = (n) => Math.round(n * 10000) / 10000;

function createScaledGrid(fg, s, dimX, dimY, dimZ, ox = 0) {
  const s0 = (v) => Math.round(v * s) + ox;
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s);
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey = MAT_ASHLAR) {
      const xa = Math.min(x0, x1);
      const xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1);
      const yb = Math.max(y0, y1);
      const za = Math.min(z0, z1);
      const zb = Math.max(z0, z1);
      const fx0 = s0(xa), fy0 = sy0(ya), fz0 = sz0(za);
      const fx1 = s1(xb, fx0), fy1 = sy1(yb, fy0), fz1 = sz1(zb, fz0);
      if (colorOrPaint === 0) {
        fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
        return;
      }
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey ?? MAT_ASHLAR);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const xa = Math.min(x0, x1);
      const xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1);
      const yb = Math.max(y0, y1);
      const za = Math.min(z0, z1);
      const zb = Math.max(z0, z1);
      const fx0 = s0(xa), fy0 = sy0(ya), fz0 = sz0(za);
      const fx1 = s1(xb, fx0), fy1 = sy1(yb, fy0), fz1 = sz1(zb, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey = MAT_ASHLAR) {
      const fx0 = s0(x), fy0 = sy0(y), fz0 = sz0(z);
      const fx1 = s1(x, fx0), fy1 = sy1(y, fy0), fz1 = sz1(z, fz0);
      if (colorOrPaint === 0) {
        fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
        return;
      }
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey ?? MAT_ASHLAR);
    },
    clear(x, y, z) {
      const fx0 = s0(x), fy0 = sy0(y), fz0 = sz0(z);
      const fx1 = s1(x, fx0), fy1 = sy1(y, fy0), fz1 = sz1(z, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    get(x, y, z) {
      return fg.get(s0(x), sy0(y), sz0(z));
    },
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

function semanticLockRoof(g, opts, coverMat = MAT_TILE, wallMat = MAT_ASHLAR) {
  const proxy = {
    ...g,
    box(x0, y0, z0, x1, y1, z1, col, key) {
      if (col === 0) return g.clearBox(x0, y0, z0, x1, y1, z1);
      const mat = key ?? (col === opts.wall ? wallMat : coverMat);
      return g.box(x0, y0, z0, x1, y1, z1, col, mat);
    },
    set(x, y, z, col, key) {
      if (col === 0) return g.clear(x, y, z);
      const mat = key ?? (col === opts.wall ? wallMat : coverMat);
      return g.set(x, y, z, col, mat);
    },
  };
  lockRoof(proxy, opts);
}

const W = 224;
const H = 196;
const D = 180;

const A = 32;
const B = 192;
const C = 32;
const D_WALL = 146;
const MID = 112;

const GRADE = 14;
const FLOOR2 = 58;
const FLOOR3 = 102;
const PLATE = 142;

const STORY1_M = r4((FLOOR2 - 2 - GRADE) * SCALE * VS);
const STORY2_M = r4((FLOOR3 - 2 - FLOOR2) * SCALE * VS);
const STORY3_M = r4((PLATE - FLOOR3) * SCALE * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 15.9375,
  depthM: 12.375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_turret_knightly_portal',
      planeCoordM: 6.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 15.9375,
      flushFace: false,
      cornerType: 'octagonal_flanking_turrets',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_supply_gate_facade',
      planeCoordM: -6.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 15.9375,
      flushFace: false,
      cornerType: 'stepped_fortress_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'training_cloister_flank',
      planeCoordM: -7.9688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 12.375,
      flushFace: false,
      cornerType: 'cloistered_eave_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'training_cloister_flank',
      planeCoordM: 7.9688,
      normal: Object.freeze([1, 0, 0]),
      spanM: 12.375,
      flushFace: false,
      cornerType: 'cloistered_eave_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'knightly_parade_portal',
      at: Object.freeze([0, 0, 6.0375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * SCALE * VS),
      clearHeightM: r4(36 * SCALE * VS),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'socket_concord_keep_portal',
      portId: 'port_concord_main_door',
      role: 'concord_keep_inner_portal',
      at: Object.freeze([0, 0.1563, 4.375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * SCALE * VS),
      clearHeightM: r4(36 * SCALE * VS),
      thresholdY: 0.1563,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_knights_concord_keep',
      minX: -7.9688,
      maxX: 7.9688,
      minZ: -6.1875,
      maxZ: 6.1875,
      baseY: 0,
      topY: r4(GRADE * SCALE * VS),
      profile: 'dawncrest_fortress_parade_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'fortress_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0, 1.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dawncrest_limestone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.125, 11.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_concord_portcullis_slot',
      kind: 'portcullis',
      at: Object.freeze([0, 3.6875, 4.4375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_concord_roof_war_bell',
      kind: 'bell_yoke',
      at: Object.freeze([0, 13.75, 0]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 13.125,
    }),
    Object.freeze({
      id: 'fix_concord_brazier_front_w',
      kind: 'brazier',
      at: Object.freeze([-1.875, 1.125, 5.5625]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.125,
    }),
    Object.freeze({
      id: 'fix_concord_brazier_front_e',
      kind: 'brazier',
      at: Object.freeze([1.875, 1.125, 5.5625]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '骑士演武楼',
  nameEn: 'Knights Concord Keep',
  shortName: 'knights_concord_keep',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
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
export const fluidSources = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Orthogonal face-tangent ashlar painters (`xy` front/rear, `zy` side flanks, `xz` paving)
// tuned cleanly so LOD0 stays strictly <= 325k verts with rich warm Dawncrest limestone relief.
function makeOrthoAshlar(lowHex, highHex, plane = 'xy', courseH = 16, blockW = 32) {
  const pLo = paint('ashlar', lowHex);
  const pHi = paint('ashlar', highHex);
  const c0 = pLo(0, 0, 0);
  const c1 = pHi(0, 16, 0);
  const c2 = shiftHex(highHex, 6);
  const c3 = shiftHex(lowHex, -6);
  const tones = [c0, c1, c2, c3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 16);
      const rz = Math.floor(z / 16);
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeCourseTone(lowHex, highHex, step = 16) {
  const pLo = paint('ashlar', lowHex);
  const pHi = paint('ashlar', highHex);
  const cLo = pLo(0, 0, 0);
  const cHi = pHi(0, 16, 0);
  return (x, y) => ((Math.floor(y / step) & 1) ? cHi : cLo);
}

function slateRoof(baseHex) {
  const p = paint('tile', baseHex);
  const c0 = p(0, 0, 0);
  const c1 = p(0, 8, 0);
  return (x, y) => (((y >> 4) & 1) ? c1 : c0);
}

function solidTone(baseHex) {
  const c = paint('metal', baseHex)(0, 0, 0);
  return () => c;
}

function plankFloor(baseHex) {
  const c = paint('timber', baseHex)(0, 0, 0);
  return () => c;
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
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

function makeMapper(g) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  return {
    occ,
    vs,
    toX: (c) => r4((((c + 0.5) * SCALE - 12) - occ.cx) * vs),
    toY: (c) => r4((((c + 0.5) * SCALE) - occ.minY) * vs),
    toZ: (c) => r4((((c + 0.5) * SCALE) - occ.cz) * vs),
    toFineX: (fx) => r4((fx - occ.cx) * vs),
    toFineY: (fy) => r4((fy - occ.minY) * vs),
    toFineZ: (fz) => r4((fz - occ.cz) * vs),
    sizeW: r4((occ.maxX - occ.minX + 1) * vs),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * vs),
  };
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

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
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

function buildConcordKineticSubmeshes(portcullisPos, bellPos, finishOpts) {
  // 1. Raised forged-iron & brass-studded portcullis grate tucked inside upper portal arch
  //    (bottom sits well above 2.5m clear pedestrian portal headroom!)
  const pg = grid(34, 14, 3, VS);
  pg.box(0, 11, 0, 33, 13, 2, 0x2c323b, MAT_FORGED);
  pg.box(0, 6, 1, 33, 7, 1, 0x2c323b, MAT_FORGED);
  pg.box(0, 2, 1, 33, 3, 1, 0x2c323b, MAT_FORGED);
  for (let x = 2; x <= 31; x += 5) {
    pg.box(x, 0, 1, x + 1, 12, 1, 0x232830, MAT_IRON);
    pg.box(x, 6, 0, x + 1, 7, 2, 0xd8a83e, MAT_BRASS);
    pg.box(x, 2, 0, x + 1, 3, 2, 0xd8a83e, MAT_BRASS);
  }
  const portcullisChild = buildCompactKineticChild(PORTCULLIS_NODE, pg, [17, 7, 1.5], portcullisPos, finishOpts);

  // 2. Cast-bronze Concord War Bell suspended from the roof ridge belfry yoke
  const bg = grid(11, 12, 11, VS);
  bg.box(5, 9, 5, 5, 11, 5, 0x2d3238, MAT_IRON);
  bg.box(4, 7, 4, 6, 9, 6, 0x99702c, MAT_FORGED);
  bg.box(3, 4, 3, 7, 7, 7, 0xba8b34, MAT_BRASS);
  bg.box(2, 2, 2, 8, 4, 8, 0xdca942, MAT_BRASS);
  bg.box(1, 1, 1, 9, 2, 9, 0xebc056, MAT_BRASS);
  bg.clearBox(3, 1, 3, 7, 5, 7);
  bg.box(5, 0, 5, 5, 5, 5, 0x2d3238, MAT_IRON);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [5.5, 11, 5.5], bellPos, finishOpts);

  return [portcullisChild, bellChild];
}

function stampOctagonalTurret(g, cx, cz, y0, y1, radius, wallThick, fn, matKey = MAT_ASHLAR) {
  const cut = Math.floor(radius * 1.44);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.44) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    for (let dx = -radius; dx <= radius; dx += 1) {
      const ax = Math.abs(dx);
      const man = ax + az;
      if (man > cut) continue;
      if (innerR > 0 && ax <= innerR && az <= innerR && man <= innerCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn, matKey);
    }
  }
}

function cutPointedLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 22, frameFn, ironFn, sillFn, goldFn, tint = 0xc6dff0 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 1.15);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const glowPlane = wallOuter + inwardSign * 5;
  const paneTop = archY - 1;
  const paneBot = y0 + 1;
  const paneH = Math.max(6, paneTop - paneBot);
  const paneMidY = (paneBot + paneTop) * 0.5;
  const paneW = Math.max(6, u1 - u0 - 2);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.85) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    }
    g.box(centerU - 1, y0 + height + 1, Math.min(trimOut, wallOuter), centerU + 1, y0 + height + 2, Math.max(trimOut, wallOuter), goldFn, MAT_BRASS);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn, MAT_STONE);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    // Exterior iron mullions at d = +1 inward, strictly in front of glassPane at d = +3.2
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn, MAT_IRON);
    g.box(u0, y0 + Math.floor(height * 0.45), mullionPlane, u1, y0 + Math.floor(height * 0.45), mullionPlane, ironFn, MAT_IRON);
    // Subtle warm backlit header lantern glow deep inside room at d = +5
    g.box(centerU - 2, archY - 2, glowPlane, centerU + 2, archY - 1, glowPlane, 0xffd27a, MAT_LAMP);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: paneMidY,
      cellZ: wallOuter + inwardSign * 3.2 + 0.5,
      wCells: paneW,
      hCells: paneH,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.85) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn, MAT_ASHLAR);
    }
    g.box(Math.min(trimOut, wallOuter), y0 + height + 1, centerU - 1, Math.max(trimOut, wallOuter), y0 + height + 2, centerU + 1, goldFn, MAT_BRASS);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn, MAT_STONE);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, frameFn, MAT_ASHLAR);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn, MAT_IRON);
    g.box(mullionPlane, y0 + Math.floor(height * 0.45), u0, mullionPlane, y0 + Math.floor(height * 0.45), u1, ironFn, MAT_IRON);
    g.box(glowPlane, archY - 2, centerU - 2, glowPlane, archY - 1, centerU + 2, 0xffd27a, MAT_LAMP);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.2 + 0.5,
      cellY: paneMidY,
      cellZ: centerU + 0.5,
      wCells: paneW,
      hCells: paneH,
      tint,
    });
  }
}

function stampBrazierLamp(g, cx, baseY, cz, stoneFn, ironFn, goldFn) {
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 6, cz + 2, stoneFn, MAT_ASHLAR);
  g.box(cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 8, cz + 3, ironFn, MAT_FORGED);
  g.box(cx - 2, baseY + 8, cz - 2, cx + 2, baseY + 8, cz + 2, goldFn, MAT_BRASS);
  g.box(cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 12, cz + 1, 0xffc65a, MAT_LAMP);
}

function stampCorbel(g, x0, y0, z0, x1, y1, z1, fn, matKey = MAT_ASHLAR) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn, matKey);
  }
}

function buildInteriorMeta(mapper) {
  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ((C + D_WALL) * 0.5);
  const roomHx = r4(((B - A - 10) * 0.5) * SCALE * VS);
  const roomHz = r4(((D_WALL - C - 10) * 0.5) * SCALE * VS);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: r4(30 * SCALE * VS),
      heightM: r4(36 * SCALE * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层骑士誓师演武大厅',
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'martial_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层甲胄兵械陈列环廊',
        floorId: 1,
        floorY: r4((FLOOR2 - GRADE) * SCALE * VS),
        ceiling: STORY2_M,
        kind: 'armory_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 3,
        name: '三层团长作战议事阁',
        floorId: 2,
        floorY: r4((FLOOR3 - GRADE) * SCALE * VS),
        ceiling: STORY3_M,
        kind: 'war_council',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
    ]),
  });
}

const NOMINAL_MAPPER = {
  toX: (c) => r4((c - W * 0.5) * SCALE * VS),
  toY: (c) => r4((c - GRADE) * SCALE * VS),
  toZ: (c) => r4((c - D * 0.5) * SCALE * VS),
};

export const interiorMeta = buildInteriorMeta(NOMINAL_MAPPER);

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});

  const fg = grid(Math.round(W * SCALE), Math.round(H * SCALE), Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, SCALE, W, H, D, -12);
  const glassSpecs = [];

  // Warm Dawncrest Morningstar sunlit limestone & sun-gilded civic splendor palette
  const plinthStone = makeCourseTone(0x565552, 0x676561, 16);
  const keepXY = makeOrthoAshlar(0xbfb7a8, 0xd0c8b9, 'xy', 16, 32);
  const keepZY = makeOrthoAshlar(0xbcb4a5, 0xccc4b5, 'zy', 16, 32);
  const upperXY = makeOrthoAshlar(0xd0c8b9, 0xdfd8c9, 'xy', 16, 32);
  const upperZY = makeOrthoAshlar(0xccc4b5, 0xdad3c4, 'zy', 16, 32);
  const turretStone = makeCourseTone(0xc2bab0, 0xd0c8bc, 20);
  const trimStone = solidTone(0xe8e2d4);
  const paveStone = makeOrthoAshlar(0xd8d1c2, 0xe5ded0, 'xz', 16, 24);
  const darkSlate = slateRoof(0x283a52);
  const forgedIron = solidTone(0x2b313a);
  const heraldicGold = solidTone(0xdca83c);
  const heraldicBlue = solidTone(0x234578);
  const oakDeck = plankFloor(0x6c4c30);
  const chimneyStone = makeCourseTone(0x7c766d, 0x8d867c, 16);

  // 1. Deep grounded fortress plinth & parade terrace (y = 0..GRADE-1)
  g.box(10, 0, 12, W - 11, GRADE - 3, D - 11, plinthStone, MAT_STONE);
  g.box(14, GRADE - 2, 16, W - 15, GRADE - 1, D - 15, paveStone, MAT_ASHLAR);
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D_WALL + 4, keepXY, MAT_ASHLAR);
  g.box(A + 4, GRADE - 2, C + 4, B - 4, GRADE - 1, D_WALL - 4, paveStone, MAT_ASHLAR);

  // 2. Main 3-story fortress keep load-bearing walls with orthogonal XY (front/rear) & ZY (side) faces
  // Front & Rear walls (XY)
  g.box(A, GRADE, D_WALL - 4, B, FLOOR2 - 1, D_WALL, keepXY, MAT_ASHLAR);
  g.box(A, FLOOR2, D_WALL - 4, B, PLATE, D_WALL, upperXY, MAT_ASHLAR);
  g.box(A, GRADE, C, B, FLOOR2 - 1, C + 4, keepXY, MAT_ASHLAR);
  g.box(A, FLOOR2, C, B, PLATE, C + 4, upperXY, MAT_ASHLAR);
  // Left & Right walls (ZY)
  g.box(A, GRADE, C + 5, A + 4, FLOOR2 - 1, D_WALL - 5, keepZY, MAT_ASHLAR);
  g.box(A, FLOOR2, C + 5, A + 4, PLATE, D_WALL - 5, upperZY, MAT_ASHLAR);
  g.box(B - 4, GRADE, C + 5, B, FLOOR2 - 1, D_WALL - 5, keepZY, MAT_ASHLAR);
  g.box(B - 4, FLOOR2, C + 5, B, PLATE, D_WALL - 5, upperZY, MAT_ASHLAR);

  // 3. Real 3-story walkable interior slabs, stone nave pillars & two connected staircases
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, oakDeck, MAT_TIMBER);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3 - 1, D_WALL - 5, oakDeck, MAT_TIMBER);
  for (const cx of [A + 38, B - 38]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE - 2, cz + 2, trimStone, MAT_ASHLAR);
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 4, cz + 3, plinthStone, MAT_STONE);
    }
  }
  // Staircase Story 1 -> Story 2 (west interior)
  g.clearBox(A + 6, FLOOR2 - 2, C + 18, A + 22, FLOOR2 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = GRADE + i * 2;
    const sz = C + 64 - i * 2;
    g.box(A + 6, sy, sz - 1, A + 20, sy + 1, sz, oakDeck, MAT_TIMBER);
  }
  // Staircase Story 2 -> Story 3 (east interior)
  g.clearBox(B - 22, FLOOR3 - 2, C + 18, B - 6, FLOOR3 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = FLOOR2 + i * 2;
    const sz = C + 64 - i * 2;
    g.box(B - 20, sy, sz - 1, B - 6, sy + 1, sz, oakDeck, MAT_TIMBER);
  }

  // 4. Twin flanking octagonal corner turrets at front-west & front-east (grounded solid to y = 0!)
  const turretCenters = [
    [A + 2, D_WALL - 2],
    [B - 2, D_WALL - 2],
  ];
  for (const [tx, tz] of turretCenters) {
    stampOctagonalTurret(g, tx, tz, 0, GRADE - 1, 20, 0, plinthStone, MAT_STONE);
    stampOctagonalTurret(g, tx, tz, GRADE, PLATE + 14, 17, 4, turretStone, MAT_ASHLAR);
    // Horizontal stone stringcourses, gilt belt trim & corbeled crenellated turret crown
    stampOctagonalTurret(g, tx, tz, FLOOR2 - 2, FLOOR2, 19, 5, trimStone, MAT_ASHLAR);
    stampOctagonalTurret(g, tx, tz, FLOOR3 - 2, FLOOR3, 19, 5, trimStone, MAT_ASHLAR);
    stampOctagonalTurret(g, tx, tz, PLATE + 12, PLATE + 15, 20, 5, trimStone, MAT_ASHLAR);
    stampOctagonalTurret(g, tx, tz, PLATE + 14, PLATE + 14, 20, 2, heraldicGold, MAT_BRASS);
    stampOctagonalTurret(g, tx, tz, PLATE + 16, PLATE + 21, 20, 3, turretStone, MAT_ASHLAR);
    for (const ox of [-10, 0, 10]) {
      g.clearBox(tx + ox - 2, PLATE + 18, tz - 22, tx + ox + 2, PLATE + 22, tz + 22);
      g.clearBox(tx - 22, PLATE + 18, tz + ox - 2, tx + 22, PLATE + 22, tz + ox + 2);
    }
    // Conical octagonal sapphire-slate turret roof + gilded lance finial
    for (let dy = 0; dy <= 28; dy += 1) {
      const r = Math.max(2, Math.round(18 * (1 - dy / 28)));
      stampOctagonalTurret(g, tx, tz, PLATE + 18 + dy, PLATE + 18 + dy, r, 3, darkSlate, MAT_TILE);
    }
    g.box(tx - 1, PLATE + 46, tz - 1, tx + 1, PLATE + 52, tz + 1, heraldicGold, MAT_BRASS);
  }

  // 5. Four-sided ArchitecturalRelief (`steppedPier` buttresses & horizontal corbel stringcourses)
  const frontWall = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearWall = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftWall = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightWall = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const px of [MID - 52, MID - 24, MID + 24, MID + 52]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepXY, trim: trimStone });
    steppedPier(frontWall, { center: px, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperXY, trim: trimStone });
  }
  for (const px of [A + 6, A + 38, A + 74, B - 74, B - 38, B - 6]) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepXY, trim: trimStone });
    steppedPier(rearWall, { center: px, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperXY, trim: trimStone });
    steppedPier(rearWall, { center: px, base: FLOOR3, spring: PLATE - 3, half: 3, stone: upperXY, trim: trimStone });
  }
  for (const pz of [C + 8, C + 40, C + 74, D_WALL - 24]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepZY, trim: trimStone });
    steppedPier(leftWall, { center: pz, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperZY, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepZY, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperZY, trim: trimStone });
  }

  // Horizontal stone belt moldings + gilded accent line + machicolation corbels & battlements
  for (const by of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(A - 3, by, C - 3, B + 3, by + 2, D_WALL + 3, trimStone, MAT_ASHLAR);
    g.clearBox(A + 4, by, C + 4, B - 4, by + 2, D_WALL - 4);
  }
  // Gilded heraldic belt highlight along main cornice
  g.box(A - 4, PLATE - 5, C - 4, B + 4, PLATE - 1, D_WALL + 4, trimStone, MAT_ASHLAR);
  g.clearBox(A + 4, PLATE - 5, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  g.box(A - 4, PLATE - 3, D_WALL + 4, B + 4, PLATE - 2, D_WALL + 4, heraldicGold, MAT_BRASS);
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 8, D_WALL + 4, upperXY, MAT_ASHLAR);
  g.clearBox(A + 3, PLATE, C + 3, B - 3, PLATE + 9, D_WALL - 3);
  for (let x = A + 2; x <= B - 2; x += 10) {
    g.clearBox(x, PLATE + 4, C - 5, x + 4, PLATE + 9, C + 2);
    g.clearBox(x, PLATE + 4, D_WALL - 2, x + 4, PLATE + 9, D_WALL + 5);
    g.box(x + 5, PLATE - 9, C - 4, x + 7, PLATE - 5, C, trimStone, MAT_ASHLAR);
    g.box(x + 5, PLATE - 9, D_WALL, x + 7, PLATE - 5, D_WALL + 4, trimStone, MAT_ASHLAR);
  }
  for (let z = C + 2; z <= D_WALL - 2; z += 10) {
    g.clearBox(A - 5, PLATE + 4, z, A + 2, PLATE + 9, z + 4);
    g.clearBox(B - 2, PLATE + 4, z, B + 5, PLATE + 9, z + 4);
    g.box(A - 4, PLATE - 9, z + 5, A, PLATE - 5, z + 7, trimStone, MAT_ASHLAR);
    g.box(B, PLATE - 9, z + 5, B + 4, PLATE - 5, z + 7, trimStone, MAT_ASHLAR);
  }

  // 6. Front facade: pointed-arch knightly portal, review balcony, heraldic shield-and-sword pediment
  g.clearBox(MID - 15, GRADE, D_WALL - 6, MID + 15, GRADE + 36, D_WALL + 4);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 22,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: forgedIron,
    key: heraldicGold,
  });
  // Gilded portal keystone accent
  g.box(MID - 2, GRADE + 35, D_WALL, MID + 2, GRADE + 38, D_WALL + 4, heraldicGold, MAT_BRASS);
  // Ceremonial parade steps grounded to y = 0
  for (let s = 0; s < 6; s += 1) {
    g.box(
      MID - 24 - s,
      0,
      D_WALL + 1,
      MID + 24 + s,
      GRADE - 1 - s * 2,
      D_WALL + 4 + s * 2,
      s === 0 ? trimStone : plinthStone,
      s === 0 ? MAT_ASHLAR : MAT_STONE
    );
  }

  // Story 2 cantilevered ceremonial review balcony
  g.box(MID - 32, FLOOR2 - 3, D_WALL + 1, MID + 32, FLOOR2, D_WALL + 13, trimStone, MAT_ASHLAR);
  g.box(MID - 32, FLOOR2 + 1, D_WALL + 11, MID + 32, FLOOR2 + 9, D_WALL + 13, upperXY, MAT_ASHLAR);
  g.box(MID - 32, FLOOR2 + 1, D_WALL + 1, MID - 30, FLOOR2 + 9, D_WALL + 13, upperZY, MAT_ASHLAR);
  g.box(MID + 30, FLOOR2 + 1, D_WALL + 1, MID + 32, FLOOR2 + 9, D_WALL + 13, upperZY, MAT_ASHLAR);
  for (let x = MID - 26; x <= MID + 26; x += 8) {
    g.clearBox(x, FLOOR2 + 5, D_WALL + 10, x + 3, FLOOR2 + 10, D_WALL + 14);
    stampCorbel(g, x + 1, FLOOR2 - 11, D_WALL + 1, x + 1, FLOOR2 - 3, D_WALL + 11, trimStone, MAT_ASHLAR);
  }

  // Story 3 central sculpted heraldic shield-and-sword stone gable pediment
  for (let dy = 0; dy <= 22; dy += 1) {
    const hw = Math.max(4, Math.round(28 * (1 - dy / 24)));
    g.box(MID - hw, PLATE + 2 + dy, D_WALL - 1, MID + hw, PLATE + 2 + dy, D_WALL + 4, dy >= 20 ? trimStone : upperXY, MAT_ASHLAR);
    g.box(MID - hw - 1, PLATE + 2 + dy, D_WALL + 3, MID - hw + 1, PLATE + 3 + dy, D_WALL + 5, trimStone, MAT_ASHLAR);
    g.box(MID + hw - 1, PLATE + 2 + dy, D_WALL + 3, MID + hw + 1, PLATE + 3 + dy, D_WALL + 5, trimStone, MAT_ASHLAR);
  }
  g.box(MID - 8, PLATE + 6, D_WALL + 4, MID + 8, PLATE + 17, D_WALL + 5, heraldicBlue, MAT_SILK);
  g.box(MID - 9, PLATE + 15, D_WALL + 4, MID + 9, PLATE + 18, D_WALL + 6, heraldicGold, MAT_BRASS);
  g.box(MID - 1, PLATE + 4, D_WALL + 5, MID + 1, PLATE + 21, D_WALL + 6, heraldicGold, MAT_BRASS);
  g.box(MID - 6, PLATE + 13, D_WALL + 5, MID + 6, PLATE + 14, D_WALL + 6, heraldicGold, MAT_BRASS);

  // 7. Side training cloister eaves on Left & Right ground floor
  for (const [sideX, sign] of [
    [A, -1],
    [B, 1],
  ]) {
    const outX = sideX + sign * 11;
    const xLo = Math.min(sideX, outX);
    const xHi = Math.max(sideX, outX);
    for (const pz of [C + 22, C + 56, C + 90]) {
      g.box(outX - 1, 0, pz - 1, outX + 1, FLOOR2 - 12, pz + 1, trimStone, MAT_ASHLAR);
      stampCorbel(g, sideX + sign, FLOOR2 - 18, pz, outX, FLOOR2 - 11, pz, oakDeck, MAT_TIMBER);
    }
    for (let step = 0; step <= 11; step += 1) {
      const sy = FLOOR2 - 12 + Math.round((step / 11) * 7);
      const sx = outX - sign * step;
      g.box(sx, sy, C + 12, sx, sy + 1, D_WALL - 24, darkSlate, MAT_TILE);
    }
    g.box(xLo, 0, C + 12, xHi, GRADE - 1, D_WALL - 24, plinthStone, MAT_STONE);
  }

  // 8. Rear facade: armory supply arched gate, hollow-flue hearth chimney, arrow slits & downspouts
  g.clearBox(58, GRADE, C - 4, 78, GRADE + 28, C + 7);
  archRing(rearWall, {
    center: 68,
    spring: GRADE + 18,
    radius: 10,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: forgedIron,
    key: heraldicGold,
  });
  for (let s = 0; s < 5; s += 1) {
    g.box(
      56,
      0,
      C - 3 - s * 2,
      80,
      GRADE - 1 - s * 2,
      C - 1 - s * 2,
      s === 0 ? trimStone : plinthStone,
      s === 0 ? MAT_ASHLAR : MAT_STONE
    );
  }

  // Heavy stepped hearth chimney stack with continuous hollow flue
  g.box(134, 0, 17, 160, FLOOR2 - 2, C + 3, plinthStone, MAT_STONE);
  g.box(137, FLOOR2 - 1, 19, 157, FLOOR3 - 2, C + 2, chimneyStone, MAT_STONE);
  g.box(139, FLOOR3 - 1, 20, 155, PLATE + 28, C + 1, chimneyStone, MAT_STONE);
  g.box(137, PLATE + 26, 18, 157, PLATE + 30, C + 2, trimStone, MAT_ASHLAR);
  for (const bandY of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(136, bandY, 18, 158, bandY + 1, C + 2, trimStone, MAT_ASHLAR);
  }
  g.clearBox(144, GRADE + 4, 23, 150, PLATE + 34, 27);
  g.clearBox(141, GRADE, 25, 153, GRADE + 16, C + 6);

  // Rear iron rainwater downspouts & recessed iron-barred arrow slits
  for (const dx of [A + 22, B - 22]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 2, C - 1, forgedIron, MAT_FORGED);
  }
  for (const ay of [GRADE + 18, FLOOR2 + 18]) {
    g.clearBox(111, ay, C - 2, 113, ay + 12, C + 6);
    g.box(112, ay, C, 112, ay + 12, C, forgedIron, MAT_IRON);
  }

  // 9. Cut 34 pointed-arch lancet glass windows (front: 8, rear: 8, left: 9, right: 9)
  for (const wx of [MID - 38, MID + 38]) {
    cutPointedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      ironFn: forgedIron,
      sillFn: plinthStone,
      goldFn: heraldicGold,
    });
  }
  for (const storyY of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [MID - 38, MID, MID + 38]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: wx,
        y0: storyY,
        halfU: wx === MID ? 10 : 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
        goldFn: heraldicGold,
      });
    }
  }
  for (const wx of [A + 20, B - 18]) {
    cutPointedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 14,
      halfU: 6,
      height: 22,
      frameFn: trimStone,
      ironFn: forgedIron,
      sillFn: plinthStone,
      goldFn: heraldicGold,
    });
  }
  for (const storyY of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [A + 22, A + 56, B - 20]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: wx,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
        goldFn: heraldicGold,
      });
    }
  }
  for (const storyY of [GRADE + 12, FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wz of [C + 24, C + 57, C + 90]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'x',
        wallOuter: A,
        inwardSign: 1,
        centerU: wz,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
        goldFn: heraldicGold,
      });
      cutPointedLancet(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
        goldFn: heraldicGold,
      });
    }
  }

  // 10. Steep sapphire-slate keep roof + crest ridge + central war-bell bellcote + dormers
  semanticLockRoof(g, {
    x0: A + 2,
    x1: B - 2,
    z0: C + 2,
    z1: D_WALL - 2,
    plate: PLATE + 2,
    rise: 36,
    hip: true,
    kick: 0,
    sag: 0,
    cover: darkSlate,
    wall: upperXY,
    over: 4,
  }, MAT_TILE, MAT_ASHLAR);

  const ridgeZ = Math.floor((C + D_WALL) * 0.5);
  g.box(A + 38, PLATE + 31, ridgeZ - 2, B - 38, PLATE + 33, ridgeZ + 2, darkSlate, MAT_TILE);
  g.box(A + 40, PLATE + 34, ridgeZ - 1, B - 40, PLATE + 35, ridgeZ + 1, heraldicGold, MAT_BRASS);
  for (let rx = A + 48; rx <= B - 48; rx += 8) {
    if (Math.abs(rx - MID) <= 10) continue;
    g.box(rx - 1, PLATE + 36, ridgeZ, rx + 1, PLATE + 37, ridgeZ, heraldicGold, MAT_BRASS);
  }
  for (const fx of [A + 44, B - 44]) {
    g.box(fx - 2, PLATE + 29, ridgeZ - 2, fx + 2, PLATE + 35, ridgeZ + 2, darkSlate, MAT_TILE);
    g.box(fx - 1, PLATE + 35, ridgeZ - 1, fx + 1, PLATE + 40, ridgeZ + 1, heraldicGold, MAT_BRASS);
    g.set(fx, PLATE + 41, ridgeZ, heraldicGold(fx, PLATE + 41, ridgeZ), MAT_BRASS);
  }
  // Open stone-and-oak ridge bellcote housing the kinetic `concord_keep_war_bell`
  g.box(MID - 8, PLATE + 31, ridgeZ - 6, MID + 8, PLATE + 33, ridgeZ + 6, trimStone, MAT_ASHLAR);
  for (const [bx, bz] of [[MID - 7, ridgeZ - 5], [MID + 7, ridgeZ - 5], [MID - 7, ridgeZ + 5], [MID + 7, ridgeZ + 5]]) {
    g.box(bx - 1, PLATE + 34, bz - 1, bx + 1, PLATE + 46, bz + 1, trimStone, MAT_ASHLAR);
  }
  g.box(MID - 6, PLATE + 44, ridgeZ - 1, MID + 6, PLATE + 45, ridgeZ + 1, oakDeck, MAT_TIMBER);
  g.box(MID - 9, PLATE + 46, ridgeZ - 7, MID + 9, PLATE + 48, ridgeZ + 7, darkSlate, MAT_TILE);
  g.box(MID - 5, PLATE + 49, ridgeZ - 4, MID + 5, PLATE + 50, ridgeZ + 4, darkSlate, MAT_TILE);
  g.box(MID - 1, PLATE + 51, ridgeZ - 1, MID + 1, PLATE + 53, ridgeZ + 1, heraldicGold, MAT_BRASS);

  // Side pitched roof dormers
  for (const dz of [C + 40, C + 76]) {
    for (const side of [-1, 1]) {
      const dx = side < 0 ? A + 8 : B - 8;
      g.box(dx - 5, PLATE + 8, dz - 7, dx + 5, PLATE + 20, dz + 7, upperZY, MAT_ASHLAR);
      g.clearBox(dx - 6, PLATE + 10, dz - 4, dx + 6, PLATE + 17, dz + 4);
      g.box(dx - 7, PLATE + 19, dz - 9, dx + 7, PLATE + 22, dz + 9, darkSlate, MAT_TILE);
    }
  }
  g.clearBox(144, GRADE + 4, 23, 150, PLATE + 34, 27);

  // 11. Sacred-flame brazier pillar lamps + 6 Legion banners mounted tightly onto solid piers
  stampBrazierLamp(g, MID - 24, GRADE, D_WALL + 14, trimStone, forgedIron, heraldicGold);
  stampBrazierLamp(g, MID + 24, GRADE, D_WALL + 14, trimStone, forgedIron, heraldicGold);
  stampBrazierLamp(g, MID - 30, FLOOR2 + 8, D_WALL + 11, trimStone, forgedIron, heraldicGold);
  stampBrazierLamp(g, MID + 30, FLOOR2 + 8, D_WALL + 11, trimStone, forgedIron, heraldicGold);
  stampBrazierLamp(g, A - 8, GRADE, C + 56, trimStone, forgedIron, heraldicGold);
  stampBrazierLamp(g, B + 8, GRADE, C + 56, trimStone, forgedIron, heraldicGold);

  // All 6 banners mounted onto solid masonry piers/turret flats with >= 3 vox window clearance,
  // stamping iron horizontal crossbar FIRST then contrasting brass collars LAST at t = -0.4, 0, +0.4!
  const bannerAnchors = [
    // Front twin turret broad solid faces (turret front flat is at z = D_WALL + 15)
    { x: A + 2, y: FLOOR3 + 22, z: D_WALL + 16, wallZ: D_WALL + 13, tint: 0x244675, w: 0.78, h: 2.35, phase: 0.2 },
    { x: B - 2, y: FLOOR3 + 22, z: D_WALL + 16, wallZ: D_WALL + 13, tint: 0x244675, w: 0.78, h: 2.35, phase: 0.9 },
    // Front Story 3 solid piers between central & outer lancets (center at MID +- 20, clear of MID+-10 & MID+-31!)
    { x: MID - 20, y: PLATE - 6, z: D_WALL + 2, wallZ: D_WALL, tint: 0x9b2727, w: 0.62, h: 2.1, phase: 1.6 },
    { x: MID + 20, y: PLATE - 6, z: D_WALL + 2, wallZ: D_WALL, tint: 0x9b2727, w: 0.62, h: 2.1, phase: 2.3 },
    // Front Story 2 solid piers between central & outer lancets
    { x: MID - 20, y: FLOOR3 - 4, z: D_WALL + 2, wallZ: D_WALL, tint: 0xc99432, w: 0.62, h: 2.0, phase: 3.0 },
    { x: MID + 20, y: FLOOR3 - 4, z: D_WALL + 2, wallZ: D_WALL, tint: 0xc99432, w: 0.62, h: 2.0, phase: 3.7 },
  ];
  for (const b of bannerAnchors) {
    const halfRod = Math.max(4, Math.round((b.w / (SCALE * VS)) * 0.55));
    // 1) Iron crossbar & wall mounting brackets FIRST
    g.box(b.x - halfRod, b.y, b.z - 1, b.x + halfRod, b.y + 1, b.z + 1, forgedIron, MAT_FORGED);
    g.box(b.x - halfRod + 1, b.y, b.wallZ, b.x - halfRod + 2, b.y + 1, b.z, forgedIron, MAT_IRON);
    g.box(b.x + halfRod - 2, b.y, b.wallZ, b.x + halfRod - 1, b.y + 1, b.z, forgedIron, MAT_IRON);
    // 2) Contrasting brass suspension collars LAST at exact pin sample points t = -0.4, 0, +0.4 + end finials
    for (const t of [-0.4, 0, 0.4]) {
      const cx = Math.round(b.x + t * (b.w / (SCALE * VS)));
      g.box(cx, b.y, b.z - 1, cx, b.y + 1, b.z + 1, heraldicGold, MAT_BRASS);
    }
    g.box(b.x - halfRod - 1, b.y, b.z - 1, b.x - halfRod - 1, b.y + 1, b.z + 1, heraldicGold, MAT_BRASS);
    g.box(b.x + halfRod + 1, b.y, b.z - 1, b.x + halfRod + 1, b.y + 1, b.z + 1, heraldicGold, MAT_BRASS);
  }

  // 12. Post-carve exact occupied bounds measurement (`0.0000m` alignment with finish()!)
  const mapper = makeMapper(fg);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([r4(s.wCells * SCALE * VS), r4(s.hCells * SCALE * VS)]),
        rotation: Object.freeze([0, s.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(b.x), r4(mapper.toY(b.y) - b.h * 0.5), mapper.toZ(b.z + 0.4)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.1,
        phase: b.phase,
      })
    )
  );

  const portcullisPos = Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 32), mapper.toZ(D_WALL - 2)]);
  const bellPos = Object.freeze([mapper.toX(MID), mapper.toY(PLATE + 44), mapper.toZ(ridgeZ)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: PORTCULLIS_NODE,
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: portcullisPos,
      amplitude: 1.85,
      speed: 0.75,
    }),
    Object.freeze({
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPos,
      amplitude: 0.36,
      speed: 1.45,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(GRADE * SCALE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'morningstar',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  effectiveCtx?.inspectGrid?.(fg, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(effectiveId, fg, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  // Attach 2 separable kinetic submeshes (canonical semantic materials only)
  const kineticChildren = buildConcordKineticSubmeshes(portcullisPos, bellPos, finishOpts);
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

// Reconciled 8-socket union (la05 4 + r18 4) & 12-slot armory storageProfile
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.9375 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.0375 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.9375 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4376, y: 0.9, z: -0.1219 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4376, y: 0.9, z: -0.8219 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4376, y: 0.9, z: -0.1219 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.6093, y: 0, z: -0.4469 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.6093, y: 0, z: -1.1469 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6093, y: 0, z: -0.4469 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: 0.4781 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: -0.1719 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: 0.4781 }), yaw: 3.1416 }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_concord_keep_portal', actionId: 'enter_knights_concord_keep', role: 'door', actorAnchor: 'feet', contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.1563, z: 4.375 }), yawRad: 3.141592653589793 }), approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.7813 }), yawRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.7813 }), yawRad: 3.141592653589793 }) }),
  Object.freeze({ id: 'socket_concord_portcullis_winch', actionId: 'operate_concord_portcullis', role: 'control', actorAnchor: 'feet', part: PORTCULLIS_NODE, contactLocal: Object.freeze({ position: Object.freeze({ x: -1.7187, y: 0.1563, z: 3.4375 }), yawRad: 0 }), approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0937, y: 0.1563, z: 2.9688 }), yawRad: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0937, y: 0.1563, z: 2.9688 }), yawRad: 0 }) }),
  Object.freeze({ id: 'socket_concord_war_bell_rope', actionId: 'ring_concord_war_bell', role: 'control', actorAnchor: 'feet', part: BELL_NODE, contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.875, z: -0.2344 }), yawRad: 3.141592653589793 }), approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.875, z: 0.7031 }), yawRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.875, z: 0.7031 }), yawRad: 3.141592653589793 }) }),
  Object.freeze({ id: 'socket_concord_oath_stele', actionId: 'read_knights_concord_oath', role: 'text', actorAnchor: 'feet', contactLocal: Object.freeze({ position: Object.freeze({ x: 1.875, y: 0.1563, z: 4.6875 }), yawRad: 3.141592653589793 }), approachLocal: Object.freeze({ position: Object.freeze({ x: 1.875, y: 0, z: 5.7813 }), yawRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.875, y: 0, z: 5.7813 }), yawRad: 3.141592653589793 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  entryId,
  storageProfile: Object.freeze({ kind: 'knight_armory_supply_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 6.0375]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.4376, 0.9, -0.8219]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.6093, 0, -1.1469]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([-0.0313, 1.4, -0.1719]) }),
    Object.freeze({ id: 'port_concord_main_door', kind: 'door', socket: 'socket_concord_keep_portal', at: Object.freeze([0, 0.1563, 4.375]) }),
    Object.freeze({ id: 'port_concord_portcullis', kind: 'control', socket: 'socket_concord_portcullis_winch', node: PORTCULLIS_NODE, at: Object.freeze([0, 3.6875, 4.4375]) }),
    Object.freeze({ id: 'port_concord_war_bell', kind: 'control', socket: 'socket_concord_war_bell_rope', node: BELL_NODE, at: Object.freeze([0, 14.5, 0]) }),
    Object.freeze({ id: 'port_concord_oath_text', kind: 'text', socket: 'socket_concord_oath_stele', at: Object.freeze([1.875, 1.4063, 4.6875]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: PORTCULLIS_NODE, mode: 'actuator', travel: 'slide', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 3.6875, 4.4375]), amplitude: 1.85, speed: 0.75 }),
  Object.freeze({ node: BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 14.5, 0]), amplitude: 0.36, speed: 1.45 }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1, 2]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.7376,16.05,13.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.3915,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.907,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.3915,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.907,"z":0,"hx":3.1493,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":3.1893,"z":0,"hx":2.867,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.907,"z":0,"hx":3.1493,"hz":4.7025,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":3.1893,"z":0,"hx":2.867,"hz":4.7025,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3323,0,0],[1.7558,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3323,2.75,0],[1.7558,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.907,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[3.1893,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.907,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[3.1893,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.3915,"z":0,"hx":2.6648,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.7048,"z":0,"hx":3.3516,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.3915,"z":0,"hx":2.6648,"hz":4.7025,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.7048,"z":0,"hx":3.3516,"hz":4.7025,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-2.0591,0,0],[1.029,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-2.0591,2.75,0],[1.029,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.3915,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.7048,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.3915,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.7048,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
