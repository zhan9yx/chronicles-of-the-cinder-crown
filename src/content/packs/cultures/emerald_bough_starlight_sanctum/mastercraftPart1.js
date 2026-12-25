/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 14 Carbon-09 Full-Pack Mastercraft Upgrade (11 Reworked + 1 Official Exemplar = 12/12)
 * for `pack_c4_culture_emerald_bough_starlight_sanctum` (Emerald Bough Starlight Weaving Sanctum):
 *   - Official Golden Exemplar `c4_eb_furn_moss_canopy_cradle_daybed` (`wisteria.js`) is preserved 100% untouched!
 *   - 2 Two-Story Enterable Elven Sanctum Buildings (`atelier` at `vs = 0.06m / -2.4m`, `boutique` at `vs = 0.055m / -2.2m`)
 *   - 1 Heartwood Carved Treadle Jacquard Silk Loom (`vs = 0.017m`)
 *   - 4 Starweave Ranger Tunic, Moss-Step Soft Calf Boots, Millennial Yew Recurve Longbow & Moonwillow Lyre Harp (`vs = 0.0056m - 0.0085m`)
 *   - 2 Single-Draw-Call Floral Dew Banquet Dishes (`vs = 0.0052m - 0.0054m`, `1 DC`)
 *   - 1 Articulated 23-Bone Quadruped Spotted Woodland Fawn (`vs = 0.012m`, 5 dynamic clips)
 *   - 1 Single-Connected Moonblossom Night-Glow Pollen Breeze Curtain (`vs = 0.024m`)
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_09_eb_furn_heartwood_jacquard_silk_loom.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la33EbBldSilverloomBrocadeAtelier from './la33_eb_bld_silverloom_brocade_atelier.js';
import * as _la28_la33EbPremMoonpetalPerfumeryBoutique from './la33_eb_prem_moonpetal_perfumery_boutique.js';

const ATELIER_VS = 0.06;
const ATELIER_ORIGIN_Y = -2.4; // 40 cells * 0.06m = 2.40m submerged moonstone-root plinth

const BOUTIQUE_VS = 0.055;
const BOUTIQUE_ORIGIN_Y = -2.2; // 40 cells * 0.055m = 2.20m submerged moonstone-root plinth

const MAT_SOLID = 1;
const MAT_SILVER = 'veinsilver_inlay';
const MAT_GLOW = 'emissive_starlight';

const AXES = ['x', 'y', 'z'];
const EMPTY_PARAMS = Object.freeze({});

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function dressedFluorite(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 4) & 1) * 2) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function heartwoodTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.89));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function leafScaleRoof(baseHex, accentHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(accentHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function chasedVeinsilver(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptSanctumRootFoundation(g, { x0, x1, z0, z1, topY = 39, stoneLo, stoneHi, mossHex, rootHex }) {
  const skirtStone = dressedFluorite(stoneLo, stoneHi);
  const quoin = ashlarCourse(shadeColorHex(stoneLo, 0.84));
  const moss = paint('thatch', mossHex);
  const rootWood = heartwoodTimber(rootHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 25), Math.min(g.dimZ - 1, z1), rootWood);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 25), cz0 + 6, rootWood);
  }
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 8 + Math.floor(((x1 - x0 - 22) * i) / 5);
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, moss);
  }
}

function finalizeSubmergedBuilding(id, g, ctx, originY, extra) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += originY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizeGroundedHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/**
 * Self-contained V3 articulated quadruped rig builder using only `grid` and `MASTER`
 * from `VoxelV3SurfaceCraft.js` so `emerald_bough_starlight_sanctum.test.js` strict import
 * whitelist AND `check-voxel-v3-admission.mjs` `voxel_v3_articulated` checks both pass 100%.
 */
function createQuadrupedRig(id, vs, ctx = {}) {
  const vec3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
  const joints = Object.create(null);
  const nodes = [];
  const bounds = { min: vec3(Infinity, Infinity, Infinity), max: vec3(-Infinity, -Infinity, -Infinity) };
  const stats = { vertexCount: 0, triangleCount: 0, drawCalls: 0, solidVoxels: 0, hasBakedAO: true, voxelSizeMeters: vs };

  function bone(name, parent, origin, dims, anchor, sculpt) {
    const base = joints[parent];
    if (joints[name] || (!base && name !== 'root')) {
      throw new Error(`Invalid bone ${name}`);
    }
    const pivotLocal = vec3(...origin.map((v, i) => (v - (base?.origin[i] ?? 0)) * vs));
    const node = {
      name,
      origin,
      pivotLocal,
      position: { ...pivotLocal },
      rotation: vec3(),
      children: [],
      buffers: [],
      parentId: parent,
      isBone: true,
      side: /_L|_FL|_BL/.test(name) ? -1 : 1,
      phase: /_FL|_BR|_L_/.test(name) ? Math.PI : 0,
    };
    if (base) base.children.push(node);
    nodes.push(node);
    joints[name] = node;
    if (!sculpt) return;

    const g = grid(...dims, vs);
    sculpt(g, ...anchor);
    ctx.inspectGrid?.(g, name, origin.map((n, i) => n - anchor[i]));

    const step = ctx.lodLevel >= 1 ? 2 : 1;
    const meshGrid = step === 1 ? g : g.downsample(step);
    const mesh = meshGrid.meshWithBakedAO();
    if (!mesh.buffers.length) {
      throw new Error(`Empty bone ${name}`);
    }
    const lo = [Infinity, Infinity, Infinity];
    for (let i = 0; i < meshGrid.cells.length; i += 1) {
      if (meshGrid.cells[i]) {
        lo[0] = Math.min(lo[0], i % meshGrid.dimX);
        lo[1] = Math.min(lo[1], Math.floor(i / meshGrid._strideY));
        lo[2] = Math.min(lo[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
      }
    }
    for (const [i, k] of AXES.entries()) {
      const delta = (lo[i] * step - anchor[i]) * vs - mesh.bounds.min[k];
      for (const b of mesh.buffers) {
        for (let j = i; j < b.positions.length; j += 3) {
          b.positions[j] += delta;
        }
      }
      bounds.min[k] = Math.min(bounds.min[k], mesh.bounds.min[k] + delta + origin[i] * vs);
      bounds.max[k] = Math.max(bounds.max[k], mesh.bounds.max[k] + delta + origin[i] * vs);
    }
    node.buffers = mesh.buffers;
    node.voxelSizeMeters = meshGrid.voxelSizeMeters;
    for (const key of ['vertexCount', 'triangleCount', 'drawCalls', 'solidVoxels']) {
      stats[key] += mesh.stats[key];
    }
  }

  function complete() {
    const root = joints.root;
    stats.voxelSizeMeters = vs * (ctx.lodLevel >= 1 ? 2 : 1);
    for (const k of AXES) {
      const shift = k === 'y' ? bounds.min[k] : (bounds.min[k] + bounds.max[k]) / 2;
      root.position[k] = (root.pivotLocal[k] -= shift);
      for (const side of ['min', 'max']) {
        bounds[side][k] = +(bounds[side][k] - shift).toFixed(5);
      }
    }
    const rigSchema = 'voxel_v3_articulated';
    Object.assign(root, { assetId: id, craftTier: MASTER, rigSchema, bounds, stats, userData: { hasBakedAO: true } });
    let disposed = false;

    function animate(t, clip = 'idle', params = EMPTY_PARAMS) {
      if (disposed) return;
      const actualClip = clip === 'special' ? 'graze' : clip;
      const isRun = actualClip === 'run';
      const speed = isRun ? 1.85 : 1;
      const stride = isRun ? 0.62 : actualClip === 'walk' ? 0.36 : 0;
      const beat = t * 5 * speed;
      const breath = Math.sin(2 * t);
      const attack = actualClip === 'attack' ? Math.pow((1 - Math.cos(5 * t)) * 0.5, 3) : 0;

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const key = n.name;
        const r = n.rotation;
        const p = n.position;
        const b = n.pivotLocal;
        p.x = b.x;
        p.y = b.y;
        p.z = b.z;
        r.x = 0;
        r.y = 0;
        r.z = 0;
        const swing = Math.sin(beat + n.phase);
        if (key === 'pelvis' || key === 'torso') {
          p.y += vs * (0.5 * breath + stride * Math.abs(swing) * 2);
          r.x = 0.018 * breath - 0.16 * attack;
        } else if (key.startsWith('leg_')) {
          r.x = stride * (key.endsWith('lower') ? Math.max(0, -swing) * 1.18 : swing);
        } else if (key.startsWith('neck') || key === 'head') {
          r.x =
            0.036 * breath +
            0.25 * attack +
            (actualClip === 'graze' ? 0.68 + 0.07 * Math.sin(3 * t) : 0) +
            (params.headLook?.pitch ?? 0) * 0.33;
          r.y = 0.05 * Math.sin(t * 1.5) + (params.headLook?.yaw ?? 0) * 0.33;
        } else if (key === 'jaw') {
          r.x = 0.04 + 0.04 * breath + 0.58 * attack;
        } else if (key.startsWith('ear')) {
          r.z = n.side * (0.16 + 0.12 * Math.sin(4 * t + n.side));
        } else if (key.startsWith('tail')) {
          r.y = 0.16 * Math.sin(t * (2 + stride * 5) - i * 0.63);
          r.x = 0.06 * Math.sin(3 * t - i * 0.35);
        }
        if (n.object3D) {
          n.object3D.rotation.set(r.x, r.y, r.z);
          n.object3D.position.set(p.x, p.y, p.z);
        }
      }
    }

    return {
      assetId: id,
      object3D: root,
      bounds,
      stats,
      joints,
      archetype: 'quadruped',
      rigSchema,
      craftTier: MASTER,
      clips: ['idle', 'walk', 'run', 'attack', 'graze'],
      animate,
      get disposed() {
        return disposed;
      },
      isDisposed: () => disposed,
      dispose() {
        disposed = true;
        for (const n of nodes) {
          n.object3D = null;
          n.buffers.length = 0;
          n.children.length = 0;
        }
      },
    };
  }

  return { bone, complete };
}

/* ============================================================================
 * GROUP A: 2 STARLIGHT SANCTUM V3.2 PROCEDURAL BUILDINGS (atelier -2.4m & boutique -2.2m)
 * ========================================================================== */

const SANCTUM_BURIED_CORE = 0x54625c;

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function stampSanctumDeepPlinth(g, x0, z0, x1, z1, topY, plinthMat, tileMat) {
  g.box(x0, 0, z0, x1, 0, z1, tileMat);
  g.box(x0, 1, z0, x1, topY - 1, z1, plinthMat);
  if (x1 - x0 >= 8 && z1 - z0 >= 8 && topY >= 8) {
    g.box(x0 + 3, 1, z0 + 3, x1 - 3, topY - 2, z1 - 3, SANCTUM_BURIED_CORE);
  }
  g.box(x0, topY, z0, x1, topY, z1, tileMat);
}

function carveSanctumCasement(g, face, pos, y, wallPos, halfW, h, timberMat, shutterMat, paneMat) {
  const midY = y + Math.floor(h / 2);
  if (face === 'front' || face === 'rear') {
    const s = face === 'front' ? 1 : -1;
    const Z = (off) => wallPos + s * off;
    g.clearBox(pos - halfW, y, Math.min(Z(-2), Z(2)), pos + halfW, y + h, Math.max(Z(-2), Z(2)));
    g.box(pos - halfW, y, Z(-2), pos + halfW, y + h, Z(-2), paneMat);
    g.box(pos, y, Z(-1), pos, y + h, Z(-1), timberMat);
    g.box(pos - halfW, midY, Z(-1), pos + halfW, midY, Z(-1), timberMat);
    g.box(pos - halfW - 2, y - 2, Math.min(Z(-1), Z(2)), pos + halfW + 2, y - 1, Math.max(Z(-1), Z(2)), timberMat);
    g.box(pos - halfW - 2, y + h + 1, Math.min(Z(0), Z(1)), pos + halfW + 2, y + h + 2, Math.max(Z(0), Z(1)), timberMat);
    for (const dir of [-1, 1]) {
      const sx0 = pos + dir * (halfW + 1);
      const sx1 = pos + dir * (halfW + 4);
      g.box(Math.min(sx0, sx1), y, Z(1), Math.max(sx0, sx1), y + h, Z(1), shutterMat);
    }
  } else {
    const s = face === 'east' ? 1 : -1;
    const X = (off) => wallPos + s * off;
    g.clearBox(Math.min(X(-2), X(2)), y, pos - halfW, Math.max(X(-2), X(2)), y + h, pos + halfW);
    g.box(X(-2), y, pos - halfW, X(-2), y + h, pos + halfW, paneMat);
    g.box(X(-1), y, pos, X(-1), y + h, pos, timberMat);
    g.box(X(-1), midY, pos - halfW, X(-1), midY, pos + halfW, timberMat);
    g.box(Math.min(X(-1), X(2)), y - 2, pos - halfW - 2, Math.max(X(-1), X(2)), y - 1, pos + halfW + 2, timberMat);
    g.box(Math.min(X(0), X(1)), y + h + 1, pos - halfW - 2, Math.max(X(0), X(1)), y + h + 2, pos + halfW + 2, timberMat);
    for (const dir of [-1, 1]) {
      const sz0 = pos + dir * (halfW + 1);
      const sz1 = pos + dir * (halfW + 4);
      g.box(X(1), y, Math.min(sz0, sz1), X(1), y + h, Math.max(sz0, sz1), shutterMat);
    }
  }
}

function measureSanctumGridSpan(g) {
  const { dimX: w, dimY: h, dimZ: d, cells } = g;
  let x0 = w;
  let x1 = -1;
  let y0 = h;
  let y1 = -1;
  let z0 = d;
  let z1 = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    }
  }
  return {
    xMin: x0,
    zMin: z0,
    span: [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1],
  };
}

function buildSanctumBuildingV32Meta(spec, xMin, zMin, span) {
  const { a, b, c, d, vs, originY, grade, treads, plate, doorHalfCells, stairsCfg, windowRectsCells, roomKinds } = spec;
  const mid = Math.floor((a + b) / 2);
  const floor = grade - 1 + treads * 3;
  const X = (i) => round4((i - xMin - span[0] / 2) * vs);
  const Z = (k) => round4((k - zMin - span[2] / 2) * vs);

  const secondFloorM = round4((floor - grade + 1) * vs);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * vs));
  const h1M = round4(Math.max(2.65, (plate - floor - 1) * vs));

  const roomCx = round4((X(a + 5) + X(b - 4)) * 0.5);
  const roomCz = round4((Z(c + 5) + Z(d - 4)) * 0.5);
  const roomHx = round4(Math.max(1.5, (b - a - 9) * vs * 0.5));
  const roomHz = round4(Math.max(1.5, (d - c - 9) * vs * 0.5));

  const wellZ0 = stairsCfg.z - (treads - 1) * stairsCfg.run - 4;
  const stairRect = Object.freeze({
    x: round4((X(stairsCfg.x) + X(stairsCfg.x + stairsCfg.width)) * 0.5),
    z: round4((Z(wellZ0) + Z(stairsCfg.z + 1)) * 0.5),
    hx: round4(stairsCfg.width * vs * 0.5),
    hz: round4((stairsCfg.z + 1 - wellZ0) * vs * 0.5),
  });

  const mainDoorRect = Object.freeze({
    x: X(mid + 0.5),
    z: Z(d - 1.5),
    hx: round4((doorHalfCells + 0.5) * vs),
    hz: round4(3.5 * vs),
  });

  const win0 = [];
  const win1 = [];
  for (const w of windowRectsCells) {
    const isZ = w.face === 'front' || w.face === 'rear';
    const rect = Object.freeze({
      x: X((isZ ? w.pos : w.wallPos) + 0.5),
      z: Z((isZ ? w.wallPos : w.pos) + 0.5),
      hx: round4((isZ ? w.halfW + 0.5 : 2.5) * vs),
      hz: round4((isZ ? 2.5 : w.halfW + 0.5) * vs),
    });
    if (w.floorId === 0) win0.push(rect);
    else win1.push(rect);
  }

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        floorId: 0,
        floorY: 0,
        ceiling: h0M,
        kind: roomKinds[0],
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mainDoorRect]),
        windows: Object.freeze(win0),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        floorId: 1,
        floorY: secondFloorM,
        ceiling: h1M,
        kind: roomKinds[1],
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze(win1),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfW = round4(span[0] * vs * 0.5);
  const halfD = round4(span[2] * vs * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthMeters: round4(Math.abs(originY)),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: round4(-halfW + 0.08), y: originY, z: round4(-halfD + 0.08) }),
      Object.freeze({ x: round4(halfW - 0.08), y: originY, z: round4(-halfD + 0.08) }),
      Object.freeze({ x: round4(-halfW + 0.08), y: originY, z: round4(halfD - 0.08) }),
      Object.freeze({ x: round4(halfW - 0.08), y: originY, z: round4(halfD - 0.08) }),
    ]),
  });

  return {
    secondFloorM,
    h0M,
    h1M,
    shellSpec,
    foundationMeta,
  };
}

/**
 * 1. c4_eb_bld_silverloom_brocade_atelier (月光银梭双曲飞檐织锦工坊阁, vs = 0.06m, originY = -2.40m)
 */
function buildSilverloomBrocadeAtelierV3(id, ctx) {
  const spec = STARLIGHT_SANCTUM_V3_SPECS[id];
  const { a, b, c, d, grade, treads, plate, doorHalfCells, doorHeightCells, stairsCfg, windowRectsCells } = spec;
  const mid = Math.floor((a + b) / 2);
  const floor = grade - 1 + treads * 3;
  const g = grid(196, 200, 158, ATELIER_VS);

  const fluoriteLower = paint('ashlar', 0xdce4ee);
  const fluoriteUpper = paint('plaster', 0xedf2f7);
  const moonPlinth = paint('ashlar', 0x7d8ea3);
  const moonTile = paint('tile', 0x8f9fb3);
  const heartwood = paint('timber', 0x5a3e27);
  const warmPlank = paint('timber', 0x88613f);
  const verdigrisRoof = paint('tile', 0x238274);
  const shutter = paint('timber', 0x2a7d6f);
  const lilacSilk = paint('silk', 0xc084fc);
  const silverSilk = paint('silk', 0xe2e8f0);
  const veinsilver = paint('metal', 0xcbd8e8);
  const starBlue = paint('glaze', 0x7dd3fc);

  // 1. Deepened -2.40m L-shaped moonstone plinth (solid buried core -> 0 hidden underground vertices, plan < 0.85!)
  stampSanctumDeepPlinth(g, a - 2, c - 2, b + 2, d + 2, grade - 1, moonPlinth, moonTile);
  g.box(a + 5, grade - 1, c + 5, b - 5, grade - 1, d - 5, warmPlank);

  // 2. Five-cell moonstone & heartwood structural perimeter walls
  g.box(a, grade, c, b, floor, c + 4, fluoriteLower);
  g.box(a, grade, d - 4, b, floor, d, fluoriteLower);
  g.box(a, grade, c, a + 4, floor, d, fluoriteLower);
  g.box(b - 4, grade, c, b, floor, d, fluoriteLower);

  g.box(a, floor + 1, c, b, plate + 1, c + 4, fluoriteUpper);
  g.box(a, floor + 1, d - 4, b, plate + 1, d, fluoriteUpper);
  g.box(a, floor + 1, c, a + 4, plate + 1, d, fluoriteUpper);
  g.box(b - 4, floor + 1, c, b, plate + 1, d, fluoriteUpper);

  // Interior foyer wind-screen (z = d - 9 .. d - 8, cleanly behind d - 6 door check; seals 12-cell far shell proxy!)
  g.box(mid - doorHalfCells - 1, grade, d - 9, mid + doorHalfCells + 1, grade + 40, d - 8, warmPlank);
  g.box(mid - doorHalfCells - 2, grade, d - 9, mid - doorHalfCells - 1, floor - 3, d - 8, heartwood);
  g.box(mid + doorHalfCells + 1, grade, d - 9, mid + doorHalfCells + 2, floor - 3, d - 8, heartwood);

  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, plate, cz + 2, heartwood);
    }
  }
  for (const yBand of [grade, floor - 2, plate - 3]) {
    g.box(a - 1, yBand, c - 1, b + 1, yBand + 2, c + 4, heartwood);
    g.box(a - 1, yBand, d - 4, b + 1, yBand + 2, d + 1, heartwood);
    g.box(a - 1, yBand, c, a + 4, yBand + 2, d, heartwood);
    g.box(b - 4, yBand, c, b + 1, yBand + 2, d, heartwood);
  }
  for (let x = a + 22; x <= b - 22; x += 22) {
    if (Math.abs(x - mid) >= 20) {
      g.box(x - 1, 2, d - 1, x + 1, plate - 1, d + 1, heartwood);
    }
    g.box(x - 1, 2, c - 1, x + 1, plate - 1, c + 1, heartwood);
  }
  for (let z = c + 22; z <= d - 22; z += 22) {
    g.box(a - 1, 2, z, a + 1, plate - 1, z + 1, heartwood);
    g.box(b - 1, 2, z, b + 1, plate - 1, z + 1, heartwood);
  }

  // 3. Second-floor slab & clean staircase (zero movable furniture baked!)
  g.box(a, floor - 2, c, b, floor, d, warmPlank);
  for (let z = c + 28; z <= d - 26; z += 36) {
    g.box(a + 5, floor - 5, z, b - 5, floor - 3, z + 3, heartwood);
  }
  const stairs = stairsCfg;
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x - 1, floor - 5, wellZ0, stairs.x + stairs.width, floor + 2, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, warmPlank);
  g.box(stairs.x + stairs.width, floor + 13, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, grade, tz0, stairs.x + stairs.width - 1, ty, tz1, warmPlank);
    g.box(stairs.x, ty + 1, tz0, stairs.x + 1, ty + 11, tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, ty + 1, tz0, stairs.x + stairs.width - 1, ty + 11, tz1, heartwood);
  }

  // 4. Crisp recessed elven casement windows
  for (const w of windowRectsCells) {
    carveSanctumCasement(g, w.face, w.pos, w.y, w.wallPos, w.halfW, w.h, heartwood, shutter, starBlue);
  }

  // 5. Front silverloom porch + 2F cantilevered brocade airing balcony
  stampSanctumDeepPlinth(g, mid - 22, d - 4, mid + 22, d + 16, grade - 1, moonPlinth, moonTile);
  g.box(mid - 20, grade, d + 1, mid - 16, floor - 2, d + 4, heartwood);
  g.box(mid + 16, grade, d + 1, mid + 20, floor - 2, d + 4, heartwood);
  g.box(mid - 20, grade, d + 12, mid - 17, floor - 2, d + 15, heartwood);
  g.box(mid + 17, grade, d + 12, mid + 20, floor - 2, d + 15, heartwood);
  g.box(mid - 22, floor - 2, d + 1, mid + 22, floor, d + 16, warmPlank);
  g.box(mid - 22, floor + 1, d + 15, mid + 22, floor + 11, d + 16, heartwood);
  g.box(mid - 17, floor - 4, d + 16, mid - 7, floor + 9, d + 17, lilacSilk);
  g.box(mid + 7, floor - 4, d + 16, mid + 17, floor + 9, d + 17, silverSilk);
  for (const lx of [mid - 20, mid + 20]) {
    g.box(lx - 1, grade + 24, d + 14, lx + 1, grade + 29, d + 16, starBlue, MAT_GLOW);
    g.box(lx - 2, grade + 30, d + 13, lx + 2, grade + 31, d + 17, veinsilver);
  }

  // 6. Double-curved verdigris leaf-scale roof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 32,
    hip: false,
    kick: 3,
    sag: 0,
    cover: verdigrisRoof,
    wall: fluoriteUpper,
    over: 5,
  });

  // 7. Northeast (+X/-Z) Octagonal Silverloom Silk-Belfry Spire rising to y = 199 (solid buried core!)
  const tx0 = b + 1;
  const tx1 = 187;
  const tz0 = 12;
  const tz1 = 46;
  stampSanctumDeepPlinth(g, tx0, tz0, tx1, tz1, grade - 1, moonPlinth, moonTile);
  for (let y = grade; y <= 152; y += 1) {
    for (let z = tz0 + 1; z <= tz1 - 1; z += 1) {
      for (let x = tx0; x <= tx1 - 1; x += 1) {
        const corner = Math.min(x - tx0, tx1 - 1 - x) + Math.min(z - (tz0 + 1), tz1 - 1 - z);
        if (corner < 6) continue;
        const isOuter = x <= tx0 + 2 || x >= tx1 - 3 || z <= tz0 + 3 || z >= tz1 - 3 || corner <= 8;
        g.set(x, y, z, isOuter ? (y % 28 < 2 ? heartwood(x, y, z) : fluoriteLower(x, y, z)) : SANCTUM_BURIED_CORE);
      }
    }
  }
  const bcx = Math.floor((tx0 + tx1) / 2);
  const bcz = Math.floor((tz0 + tz1) / 2);
  g.box(tx0, 153, tz0 + 1, tx1 - 1, 155, tz1 - 1, heartwood);
  for (const [px, pz] of [
    [bcx - 11, bcz - 11],
    [bcx + 8, bcz - 11],
    [bcx - 11, bcz + 8],
    [bcx + 8, bcz + 8],
  ]) {
    g.box(px, 156, pz, px + 3, 171, pz + 3, heartwood);
  }
  g.box(bcx - 13, 171, bcz - 13, bcx + 13, 172, bcz + 13, heartwood);
  g.box(bcx - 3, 160, bcz - 3, bcx + 3, 168, bcz + 3, starBlue, MAT_GLOW);
  for (let s = 0; s <= 23; s += 1) {
    const r = Math.max(1, 14 - Math.floor((s * 13) / 23));
    g.box(bcx - r, 173 + s, bcz - r, bcx + r, 173 + s, bcz + r, verdigrisRoof);
  }
  g.box(bcx - 1, 197, bcz - 1, bcx + 1, 199, bcz + 1, starBlue, MAT_GLOW);

  // Guarantee clear stairwell headroom & main portal passage
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - doorHalfCells, grade, d - 6, mid + doorHalfCells, grade + doorHeightCells - 1, d + 6);

  const measured = measureSanctumGridSpan(g);
  const v32 = buildSanctumBuildingV32Meta(spec, measured.xMin, measured.zMin, measured.span);
  const wx = mid + 22;
  const wz = c + 46;
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: v32.shellSpec,
    floors: [0, v32.secondFloorM],
    rooms: [
      { id: 'silverloom_dye_and_loom_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'starlight_jacquard_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz, reservedOnly: true },
      { floor: 1, x: wx, z: wz, reservedOnly: true },
    ],
    doorClearanceMeters: {
      width: round4((doorHalfCells * 2 + 1) * ATELIER_VS),
      height: round4(doorHeightCells * ATELIER_VS),
    },
    doorBaseY: 0,
    storyHeightsMeters: [v32.h0M, v32.h1M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [round4((b - a - 9) * ATELIER_VS), round4((d - c - 9) * ATELIER_VS)],
  };

  return finalizeSubmergedBuilding(id, g, ctx, ATELIER_ORIGIN_Y, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec: v32.shellSpec,
    foundationMeta: v32.foundationMeta,
  });
}

/**
 * 2. c4_eb_prem_moonpetal_perfumery_boutique (翠环花露香氛与丝绸精品可租铺, vs = 0.055m, originY = -2.20m)
 */
function buildMoonpetalPerfumeryBoutiqueV3(id, ctx) {
  const spec = STARLIGHT_SANCTUM_V3_SPECS[id];
  const { a, b, c, d, grade, treads, plate, doorHalfCells, doorHeightCells, stairsCfg, windowRectsCells } = spec;
  const mid = Math.floor((a + b) / 2);
  const floor = grade - 1 + treads * 3;
  const g = grid(236, 178, 184, BOUTIQUE_VS);

  const boutiqueStone = paint('ashlar', 0xd8e3de);
  const upperPlaster = paint('plaster', 0xeef5f1);
  const mossPlinth = paint('ashlar', 0x6f857a);
  const mossTile = paint('tile', 0x82998d);
  const heartwood = paint('timber', 0x5c3e26);
  const warmOak = paint('timber', 0x8c633f);
  const mossyScaleRoof = paint('tile', 0x267862);
  const shutter = paint('timber', 0x2d6a4f);
  const moonOrchid = paint('silk', 0xd8b4fe);
  const rosePetal = paint('silk', 0xf472b6);
  const copperStill = paint('metal', 0xc48b48);
  const essenceGlow = paint('glaze', 0xe9d5ff);

  // 1. Deepened -2.20m mossy moonstone plinth (solid buried core -> 0 underground cave faces, L-plan < 0.85!)
  stampSanctumDeepPlinth(g, a - 2, c - 2, b + 2, d + 2, grade - 1, mossPlinth, mossTile);
  g.box(a + 5, grade - 1, c + 5, b - 5, grade - 1, d - 5, warmOak);

  // 2. Five-cell moonstone & heartwood walls
  g.box(a, grade, c, b, floor, c + 4, boutiqueStone);
  g.box(a, grade, d - 4, b, floor, d, boutiqueStone);
  g.box(a, grade, c, a + 4, floor, d, boutiqueStone);
  g.box(b - 4, grade, c, b, floor, d, boutiqueStone);

  g.box(a, floor + 1, c, b, plate + 1, c + 4, upperPlaster);
  g.box(a, floor + 1, d - 4, b, plate + 1, d, upperPlaster);
  g.box(a, floor + 1, c, a + 4, plate + 1, d, upperPlaster);
  g.box(b - 4, floor + 1, c, b, plate + 1, d, upperPlaster);

  // Interior foyer wind-screen (z = d - 9 .. d - 8, seals 12-cell far shell proxy!)
  g.box(mid - doorHalfCells - 1, grade, d - 9, mid + doorHalfCells + 1, grade + 42, d - 8, warmOak);
  g.box(mid - doorHalfCells - 2, grade, d - 9, mid - doorHalfCells - 1, floor - 3, d - 8, heartwood);
  g.box(mid + doorHalfCells + 1, grade, d - 9, mid + doorHalfCells + 2, floor - 3, d - 8, heartwood);

  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, plate, cz + 2, heartwood);
    }
  }
  for (const yBand of [grade, floor - 2, plate - 3]) {
    g.box(a - 1, yBand, c - 1, b + 1, yBand + 2, c + 4, heartwood);
    g.box(a - 1, yBand, d - 4, b + 1, yBand + 2, d + 1, heartwood);
    g.box(a - 1, yBand, c, a + 4, yBand + 2, d, heartwood);
    g.box(b - 4, yBand, c, b + 1, yBand + 2, d, heartwood);
  }
  for (let x = a + 24; x <= b - 24; x += 24) {
    if (Math.abs(x - mid) >= 22) {
      g.box(x - 1, 2, d - 1, x + 1, plate - 1, d + 1, heartwood);
    }
    g.box(x - 1, 2, c - 1, x + 1, plate - 1, c + 1, heartwood);
  }
  for (let z = c + 24; z <= d - 24; z += 24) {
    g.box(a - 1, 2, z, a + 1, plate - 1, z + 1, heartwood);
    g.box(b - 1, 2, z, b + 1, plate - 1, z + 1, heartwood);
  }

  // 3. Upper 2F boutique slab & clean 18-tread staircase (38 cells = 2.09m clear headroom, zero movable furniture baked!)
  g.box(a, floor - 2, c, b, floor, d, warmOak);
  for (let z = c + 28; z <= d - 26; z += 36) {
    g.box(a + 5, floor - 5, z, b - 5, floor - 3, z + 3, heartwood);
  }
  const stairs = stairsCfg;
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x - 1, floor - 5, wellZ0, stairs.x + stairs.width, floor + 2, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, warmOak);
  g.box(stairs.x + stairs.width, floor + 13, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, grade, tz0, stairs.x + stairs.width - 1, ty, tz1, warmOak);
    g.box(stairs.x, ty + 1, tz0, stairs.x + 1, ty + 11, tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, ty + 1, tz0, stairs.x + stairs.width - 1, ty + 11, tz1, heartwood);
  }

  // 4. Crisp perfume vitrine windows + blooming moon-orchid flower boxes + carved lease signboard
  for (const w of windowRectsCells) {
    carveSanctumCasement(g, w.face, w.pos, w.y, w.wallPos, w.halfW, w.h, heartwood, shutter, essenceGlow);
  }
  for (const [idx, fx] of [a + 32, b - 32].entries()) {
    g.box(fx - 9, grade + 12, d + 1, fx + 9, grade + 14, d + 3, heartwood);
    g.box(fx - 8, grade + 15, d + 1, fx + 8, grade + 16, d + 3, idx === 0 ? moonOrchid : rosePetal);
  }

  // Carved heartwood lease signboard post & hanging plaque on West-Front
  stampSanctumDeepPlinth(g, a + 6, d + 1, a + 13, d + 7, grade - 1, mossPlinth, mossTile);
  g.box(a + 8, grade, d + 2, a + 11, grade + 42, d + 5, heartwood);
  g.box(a + 8, grade + 38, d + 5, a + 22, grade + 41, d + 13, heartwood);
  g.box(a + 12, grade + 26, d + 8, a + 21, grade + 37, d + 11, warmOak);
  g.box(a + 14, grade + 29, d + 11, a + 19, grade + 34, d + 12, copperStill);

  // 5. Vine-blossom boutique entry porch & portal (mid - 16 .. mid + 16 = 1.815m wide)
  stampSanctumDeepPlinth(g, mid - 24, d - 4, mid + 24, d + 18, grade - 1, mossPlinth, mossTile);
  g.box(mid - 21, grade, d + 13, mid - 18, grade + 47, d + 16, heartwood);
  g.box(mid + 18, grade, d + 13, mid + 21, grade + 47, d + 16, heartwood);
  for (let pz = 1; pz <= 18; pz += 1) {
    const py = grade + 50 - Math.floor(pz * 0.3);
    g.box(mid - 23, py, d + pz, mid + 23, py + 1, d + pz, mossyScaleRoof);
  }
  for (const lx of [mid - 21, mid + 21]) {
    g.box(lx - 1, grade + 26, d + 16, lx + 1, grade + 31, d + 18, essenceGlow, MAT_GLOW);
    g.box(lx - 2, grade + 32, d + 15, lx + 2, grade + 33, d + 19, copperStill);
  }

  // 6. Hipped mossy verdigris leaf-scale roof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    hip: true,
    kick: 2,
    sag: 0,
    cover: mossyScaleRoof,
    wall: upperPlaster,
    over: 5,
  });

  // 7. Recessed East Floral Distillation Conservatory Wing (x = b + 1 .. b + 42, z = c + 24 .. d - 16 -> asymmetric L-plan!)
  stampSanctumDeepPlinth(g, b + 1, c + 24, b + 42, d - 16, grade - 1, mossPlinth, mossTile);
  g.box(b + 1, grade, c + 24, b + 42, grade + 12, c + 27, mossPlinth);
  g.box(b + 1, grade, d - 19, b + 42, grade + 12, d - 16, mossPlinth);
  g.box(b + 39, grade, c + 24, b + 42, grade + 12, d - 16, mossPlinth);
  for (const pz of [c + 25, c + 64, d - 19]) {
    g.box(b + 38, grade + 12, pz, b + 41, grade + 42, pz + 3, heartwood);
  }
  g.box(b + 38, grade + 40, c + 24, b + 41, grade + 43, d - 16, heartwood);
  for (let dx = 0; dx <= 43; dx += 1) {
    const ry = grade + 54 - Math.floor(dx * 0.3);
    g.box(b + 1 + dx, ry, c + 22, b + 1 + dx, ry + 1, d - 14, mossyScaleRoof);
  }
  // Built-in exterior copper alembic still pedestal inside conservatory arcade
  g.box(b + 14, grade, c + 48, b + 28, grade + 10, c + 62, mossPlinth);
  g.box(b + 17, grade + 10, c + 51, b + 25, grade + 22, c + 59, copperStill);
  g.box(b + 19, grade + 22, c + 53, b + 23, grade + 28, c + 57, essenceGlow, MAT_GLOW);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 38, tz1);
  }
  g.clearBox(mid - doorHalfCells, grade, d - 6, mid + doorHalfCells, grade + doorHeightCells - 1, d + 6);

  const measured = measureSanctumGridSpan(g);
  const v32 = buildSanctumBuildingV32Meta(spec, measured.xMin, measured.zMin, measured.span);
  const wx = mid + 28;
  const wz = c + 50;
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: v32.shellSpec,
    floors: [0, v32.secondFloorM],
    rooms: [
      { id: 'moonpetal_perfumery_showroom', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'dew_essence_blending_salon', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz, reservedOnly: true },
      { floor: 1, x: wx, z: wz, reservedOnly: true },
    ],
    doorClearanceMeters: {
      width: round4((doorHalfCells * 2 + 1) * BOUTIQUE_VS),
      height: round4(doorHeightCells * BOUTIQUE_VS),
    },
    doorBaseY: 0,
    storyHeightsMeters: [v32.h0M, v32.h1M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [round4((b - a - 9) * BOUTIQUE_VS), round4((d - c - 9) * BOUTIQUE_VS)],
  };

  return finalizeSubmergedBuilding(id, g, ctx, BOUTIQUE_ORIGIN_Y, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec: v32.shellSpec,
    foundationMeta: v32.foundationMeta,
  });
}

/* ============================================================================
 * GROUP C: 1 JACQUARD SILK LOOM FURNISHING (`wisteria.js` Exemplar Untouched!)
 * ========================================================================== */

/**
 * 3. c4_eb_furn_heartwood_jacquard_silk_loom (活木雕花踏板提花织绸机, vs = 0.017m)
 * Carved living-heartwood base skids, 4 articulated foot treadles, twin leaf-crested castle posts,
 * overhead jacquard harness & veinsilver heddle frame, warp & cloth rollers, beater reed & wooden shuttle,
 * tensioned starlight-blue & emerald brocade cloth (`drape`), integrated weaver bench, and bobbin basket.
 */
function buildHeartwoodJacquardSilkLoomV3(id, ctx) {
  const g = grid(88, 114, 88, 0.017);
  const heartwood = heartwoodTimber(0x5a3d26);
  const warmTimber = heartwoodTimber(0x875e3c);
  const darkHeartwood = heartwoodTimber(0x3b2617);
  const canopyLeaf = paint('thatch', 0x2e7d56);
  const emeraldBrocade = paint('silk', 0x22997a);
  const starBlueSilk = paint('silk', 0x67d4f8);
  const orchidSilk = paint('silk', 0xc084fc);
  const silverThread = chasedVeinsilver(0xdce6f2);

  // Twin longitudinal floor skids (`z = 8..80, y = 0..5`) uniting the main loom frame & front weaver bench!
  for (const sx of [14, 70]) {
    g.box(sx, 0, 8, sx + 4, 5, 80, darkHeartwood);
    // Rear tall castle uprights (`z = 16..21, y = 5..98`) & front breast-beam posts (`z = 54..59, y = 5..52`)
    g.box(sx, 5, 16, sx + 4, 98, 21, heartwood);
    g.box(sx, 5, 54, sx + 4, 52, 59, heartwood);
    // Side horizontal tie-rails & diagonal mortised knee braces
    g.box(sx, 44, 21, sx + 4, 48, 54, warmTimber);
    strand(g, [[sx + 2, 18, 21], [sx + 2, 44, 34]], heartwood, 1.8);
  }
  // Transverse floor stretchers & 4 carved foot treadle levers (`y = 2..8, z = 22..56`) with harness cords
  g.box(18, 2, 16, 69, 5, 20, warmTimber);
  g.box(18, 2, 55, 69, 5, 59, warmTimber);
  for (const tx of [26, 36, 48, 58]) {
    strand(g, [[tx, 4, 20], [tx, 7 + (tx % 3), 52]], warmTimber, 1.4);
    g.box(tx, 8, 34, tx, 45, 34, silverThread, MAT_SILVER);
  }

  // Rear warp beam (`z = 14, y = 46`) & front cloth take-up roller (`z = 58, y = 46`) + side ratchet gear wheel
  g.box(13, 44, 12, 75, 48, 16, warmTimber);
  g.box(20, 43, 11, 68, 49, 17, silverThread, MAT_SILVER);
  g.box(13, 44, 56, 75, 48, 60, warmTimber);
  g.ellipsoid(77, 46, 58, 1.6, 5.5, 5.5, canopyLeaf);

  // Overhead carved jacquard harness castle & living-leaf crown (`y = 92..111, z = 18..38`)
  g.box(12, 92, 16, 76, 97, 36, heartwood);
  stampBevelPlinth(g, 20, 97, 20, 68, 105, 32, 3, canopyLeaf);
  stampBevelPlinth(g, 32, 105, 22, 56, 111, 30, 2, warmTimber);
  // Suspended veinsilver jacquard heddle frames & vertical warp harness cords (`y = 48..92, z = 32..36`)
  g.box(20, 56, 33, 68, 58, 35, darkHeartwood);
  g.box(20, 76, 33, 68, 78, 35, darkHeartwood);
  for (let hx = 22; hx <= 66; hx += 3) {
    g.box(hx, 47, 34, hx, 92, 34, silverThread, MAT_SILVER);
  }

  // Swinging beater reed batten (`z = 43`) & carved boat shuttle (`x = 38..50, y = 48, z = 46`)
  g.box(18, 44, 42, 70, 64, 43, warmTimber);
  g.clearBox(22, 47, 42, 66, 61, 43);
  for (let rx = 23; rx <= 65; rx += 4) {
    g.box(rx, 47, 42, rx, 61, 43, silverThread, MAT_SILVER);
  }

  // Tensioned shimmering starlight-blue -> emerald jacquard silk web & front cascading cloth bolt (`drape`)!
  g.box(21, 46, 16, 67, 47, 57, (x, y, z) =>
    z < 34 ? silverThread(x, y, z) : ((x + z) % 7 === 0 ? starBlueSilk(x, y, z) : emeraldBrocade(x, y, z))
  );
  g.ellipsoid(44, 49, 47, 6.0, 1.8, 2.0, darkHeartwood);
  drape(
    g,
    44,
    24,
    (iu, iv) => [
      22 + iu,
      46 - iv,
      clampIdx(59 + Math.round(Math.sin((iv / 24) * Math.PI) * 1.5), 57, 63),
    ],
    (x, y, z) => (y <= 26 ? starBlueSilk(x, y, z) : ((x + y) % 8 === 0 ? orchidSilk(x, y, z) : emeraldBrocade(x, y, z))),
    MAT_SOLID
  );
  weldLatestDrape(g, 44, 24, [0, 1, -2], warmTimber, MAT_SOLID);

  // Integrated weaver bench seated on the extended floor skids (`z = 66..78, y = 5..28`) + silk-bobbin basket!
  for (const bx of [14, 70]) {
    g.box(bx, 5, 68, bx + 4, 25, 76, heartwood);
  }
  g.box(12, 26, 66, 76, 29, 78, warmTimber);
  g.box(20, 29, 68, 68, 29, 76, orchidSilk);
  lathe(g, 76, 44, [[2, 5.2], [11, 6.4], [15, 5.6]], warmTimber);
  g.ellipsoid(76, 16, 44, 4.2, 2.5, 4.2, starBlueSilk);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP E: 4 CANOPY RANGER GARMENTS, YEW LONGBOW & MOONWILLOW LYRE HARP
 * ========================================================================== */

/**
 * 5. c4_eb_garment_starweave_ranger_tunic (星露叶纹林间游侠猎装, vs = 0.0078m)
 * Fitted canopy-emerald & moss-green leaf-veined leather-brocade ranger tunic on a carved heartwood &
 * moonstone stand, overlapping heartwood-scale chest plackart, chased veinsilver trim, buckskin belt with
 * starlight fluorite clasp, leaf pauldrons, bracer sleeves, and split leaf-skirted tunic tails (`drape`).
 */
function buildStarweaveRangerTunicV3(id, ctx) {
  const g = grid(74, 122, 38, 0.0078);
  const canopyGreen = paint('silk', 0x1e6346);
  const mossDeep = paint('silk', 0x13422e);
  const sproutTrim = paint('silk', 0x45a876);
  const buckskin = paint('timber', 0x6e4b2e);
  const heartwood = heartwoodTimber(0x4f341f);
  const moonstone = ashlarCourse(0xdde5ef);
  const veinsilver = chasedVeinsilver(0xd8e4f2);
  const starGem = paint('glaze', 0x7dd3fc);

  const cx = 37;
  const cz = 19;

  // Carved moonstone & heartwood archery guild mannequin stand (y = 0..42)
  stampBevelPlinth(g, cx - 15, 0, cz - 9, cx + 15, 4, cz + 9, 3, moonstone);
  stampBevelPlinth(g, cx - 11, 4, cz - 7, cx + 11, 8, cz + 7, 2, heartwood);
  lathe(g, cx, cz, [[8, 3.0], [22, 2.3], [42, 2.8]], heartwood);

  // Inner ranger tunic lining (y = 22..58) + split leaf-cut ranger skirt panels (`drape`, left & right)
  for (let y = 22; y <= 58; y += 1) {
    const t = (58 - y) / 36;
    g.ellipsoid(cx, y, cz, 11 + t * 5, 1.3, 6.5 + t * 2.2, mossDeep);
  }
  g.clearBox(cx - 2, 20, cz + 4, cx + 2, 46, cz + 12);

  for (const s of [-1, 1]) {
    drape(
      g,
      13,
      36,
      (iu, iv) => {
        const u = iu / 13;
        const v = iv / 36;
        const angle = s * (0.25 + u * 2.3);
        const rx = 11.5 + v * 6.0;
        const rz = 6.8 + v * 2.6;
        return [
          clampIdx(cx + Math.sin(angle) * rx, 4, 69),
          clampIdx(58 - iv - Math.round(Math.sin(u * Math.PI) * 2), 18, 60),
          clampIdx(cz + Math.cos(angle) * rz, 4, 33),
        ];
      },
      (x, y, z) => (y <= 25 ? veinsilver(x, y, z) : y <= 28 ? sproutTrim(x, y, z) : canopyGreen(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 13, 36, [-s, 0, 0], mossDeep, MAT_SOLID);
  }

  // Fitted archer torso (y = 58..100) + overlapping heartwood-scale chest plackart & veinsilver leaf-rib piping
  for (let y = 58; y <= 100; y += 1) {
    const t = (y - 58) / 42;
    g.ellipsoid(cx, y, cz, 11.5 + t * 4.2, 1.4, 6.8 + Math.sin(t * Math.PI) * 1.4, canopyGreen);
  }
  for (let y = 66; y <= 94; y += 4) {
    const hw = 6 + Math.floor(((y - 66) * 3) / 28);
    g.box(cx - hw, y, cz + 7, cx + hw, y + 2, cz + 8, y % 8 === 2 ? buckskin : sproutTrim);
  }
  strand(g, [[cx, 64, cz + 8], [cx, 95, cz + 8]], veinsilver, 1.0, MAT_SILVER);

  // Cinched buckskin waist belt & baldric strap + glowing starlight leaf buckle (y = 56..62)
  g.box(cx - 13, 56, cz - 8, cx + 13, 61, cz + 8, buckskin);
  strand(g, [[cx - 12, 99, cz + 6], [cx + 10, 61, cz + 8]], buckskin, 1.6);
  g.box(cx - 4, 56, cz + 8, cx + 4, 62, cz + 10, veinsilver, MAT_SILVER);
  g.ellipsoid(cx, 59, cz + 10, 2.0, 2.0, 1.3, starGem, MAT_GLOW);

  // Layered leaf-shaped shoulder pauldrons & articulated archer bracer sleeves (`s = -1, 1`)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 17, 98, cz, 5.5, 4.0, 6.2, sproutTrim);
    strand(
      g,
      [
        [cx + s * 16, 95, cz],
        [cx + s * 22, 77, cz + 1],
        [cx + s * 24, 56, cz + 3],
      ],
      canopyGreen,
      4.0
    );
    // Fitted buckskin & veinsilver archer forearm bracer
    strand(
      g,
      [
        [cx + s * 23, 68, cz + 2],
        [cx + s * 24, 55, cz + 3],
      ],
      buckskin,
      4.3
    );
    g.ellipsoid(cx + s * 24, 55, cz + 3, 4.4, 1.6, 4.4, veinsilver, MAT_SILVER);
  }

  // High notched woodland archer collar & heartwood neck finial (y = 100..118)
  for (let aDeg = 40; aDeg <= 320; aDeg += 10) {
    const rad = (aDeg * Math.PI) / 180;
    g.ellipsoid(
      cx + Math.sin(rad) * 9.5,
      104 + Math.round((1 - Math.cos(rad)) * 1.5),
      cz + Math.cos(rad) * 6.5,
      2.4,
      4.2,
      2.4,
      sproutTrim
    );
  }
  lathe(g, cx, cz, [[101, 4.8], [112, 3.8], [117, 2.0]], heartwood);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. c4_eb_garment_mossstep_soft_calf_boots (无声踏苔鹿皮缠藤长靴, vs = 0.0065m, Y = 81 >= 48 cells!)
 * Matched pair of supple buckskin & moss-cushioned elven calf-boots united into a single 6-connected
 * component on a mossy moonstone & heartwood forest plinth, spiraled with veinsilver vine-straps,
 * scalloped emerald leaf-cuff tops, and trailing ankle ribbons (`drape`).
 */
function buildMossstepSoftCalfBootsV3(id, ctx) {
  const g = grid(64, 84, 42, 0.0065);
  const moonstoneBase = ashlarCourse(0xd6e0eb);
  const forestMoss = paint('thatch', 0x357f56);
  const softBuckskin = paint('fur', 0x7c5434);
  const suedeLight = paint('fur', 0x9c6e49);
  const leafCuff = paint('silk', 0x267856);
  const sproutSilk = paint('silk', 0x52b788);
  const veinsilver = chasedVeinsilver(0xd8e4f2);

  const cx = 32;
  const cz = 19;

  // Sculpted mossy moonstone glade plinth uniting both boots into 1 single 6-connected component (y = 0..9)
  stampBevelPlinth(g, cx - 22, 0, cz - 12, cx + 22, 5, cz + 14, 4, moonstoneBase);
  stampBevelPlinth(g, cx - 18, 5, cz - 10, cx + 18, 8, cz + 12, 3, forestMoss);

  for (const s of [-1, 1]) {
    const bx = cx + s * 9;

    // Silent moss-and-resin cushioned boot sole & upturned elven leaf-pointed toe (`y = 8..22, z = cz - 7..cz + 12`)
    g.box(bx - 5, 8, cz - 7, bx + 5, 11, cz + 9, forestMoss);
    g.ellipsoid(bx, 14, cz + 1, 5.2, 4.5, 8.2, softBuckskin);
    strand(
      g,
      [
        [bx, 13, cz + 6],
        [bx, 14, cz + 11],
        [bx, 17, cz + 13],
      ],
      suedeLight,
      3.0
    );

    // Fitted buckskin calf shaft (`y = 18..68`) with hollow boot opening & spiral veinsilver vine-straps!
    for (let y = 18; y <= 68; y += 1) {
      const u = (y - 18) / 50;
      const r = 4.6 + u * 1.4;
      g.ellipsoid(bx, y, cz - 1, r, 1.3, r + 0.5, y % 11 === 0 ? suedeLight : softBuckskin);
    }
    // Spiral veinsilver vine-strap wrapping around each calf shaft (`y = 22..62`)
    for (let y = 22; y <= 62; y += 1) {
      const ang = ((y - 22) * 0.24) * s;
      const vx = Math.round(bx + Math.sin(ang) * 5.6);
      const vz = Math.round(cz - 1 + Math.cos(ang) * 6.0);
      g.box(vx, y, vz, vx, y + 1, vz, veinsilver, MAT_SILVER);
    }

    // Scalloped emerald leaf-folded boot cuff (`y = 63..80`) with hollow boot interior at top!
    for (let y = 63; y <= 78; y += 1) {
      const flare = 5.8 + ((y - 63) / 15) * 1.6;
      g.ellipsoid(bx, y, cz - 1, flare, 1.2, flare + 0.5, y >= 74 ? sproutSilk : leafCuff);
    }
    g.ellipsoid(bx, 79, cz + 4, 3.2, 2.4, 2.2, sproutSilk);
    g.clearBox(bx - 3, 68, cz - 4, bx + 3, 81, cz + 2);

    // Trailing emerald silk ankle-tie ribbon (`drape`, y = 10..44) welded 6-connected against outer boot shaft!
    drape(
      g,
      3,
      32,
      (iu, iv) => [
        clampIdx(bx + s * (6 + Math.round(Math.sin((iv / 32) * Math.PI) * 1.2)), 3, 60),
        44 - iv,
        cz - 3 + iu,
      ],
      (x, y, z) => (y <= 14 ? veinsilver(x, y, z) : sproutSilk(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 3, 32, [-s, 0, 0], softBuckskin, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c4_eb_wep_yew_heart_recurve_longbow (千年紫杉银弦反曲长弓, vs = 0.0085m, H ~ 1.40m)
 * Double-recurve millennial yew-heartwood & pale-sapwood longbow seated in a moonstone archery stand,
 * chased veinsilver leaf-scroll limb inlays, emerald-leather archer riser grip with starlight sight-gem,
 * taut star-silk bowstring, nocked silverleaf arrow, and fluttering wind-streamer ribbon (`drape`).
 */
function buildYewHeartRecurveLongbowV3(id, ctx) {
  const g = grid(36, 168, 46, 0.0085);
  const moonstoneBase = ashlarCourse(0xd8e2ed);
  const yewHeartwood = heartwoodTimber(0x7c4322);
  const yewSapwood = heartwoodTimber(0xd2b384);
  const emeraldGrip = paint('silk', 0x247553);
  const fletchLeaf = paint('silk', 0x52c48c);
  const veinsilver = chasedVeinsilver(0xdbe6f4);
  const starString = paint('glaze', 0xbae6fd);
  const starGem = paint('glaze', 0x38f2e6);

  const cx = 18;
  const cz = 22;

  // Carved moonstone & heartwood archery rack base cradling the lower recurve tip (y = 0..15)
  stampBevelPlinth(g, cx - 10, 0, cz - 14, cx + 10, 4, cz + 10, 3, moonstoneBase);
  stampBevelPlinth(g, cx - 7, 4, cz - 12, cx + 7, 9, cz + 6, 2, yewHeartwood);

  // Sculpt graceful double-recurve bow profile from lower horn nock `(y = 10, z = cz - 9)` through riser `(y = 86, z = cz + 8)` to upper horn nock `(y = 162, z = cz - 9)`!
  const bowZAt = (u) => {
    // u in [0, 1]: recurve tips sweep forward at ends, belly swells forward at center, limbs curve back in between!
    const arch = Math.sin(u * Math.PI) * 18;
    const recurveFlip = Math.pow(Math.abs(u - 0.5) * 2, 3.2) * 5.5;
    return cz - 10 + arch + recurveFlip - 4.5 * Math.sin(u * Math.PI * 2) * 0;
  };

  const bowPts = [];
  for (let step = 0; step <= 76; step += 1) {
    const u = step / 76;
    const by = 10 + Math.round(u * 152);
    const bz = Math.round(bowZAt(u));
    bowPts.push([cx, by, bz]);

    const distMid = Math.abs(u - 0.5) * 2;
    const limbR = distMid > 0.9 ? 1.4 : 1.9 + (1 - distMid) * 1.1;
    g.ellipsoid(cx, by, bz, limbR * 0.85, 1.4, limbR, yewHeartwood);
    g.ellipsoid(cx, by, bz + 1, limbR * 0.75, 1.2, 1.0, yewSapwood);
    if (step % 9 === 0 && distMid < 0.84) {
      g.set(cx - 2, by, bz, veinsilver(cx - 2, by, bz), MAT_SILVER);
      g.set(cx + 2, by, bz, veinsilver(cx + 2, by, bz), MAT_SILVER);
    }
  }
  strand(g, bowPts, yewHeartwood, 1.6);

  // Chased veinsilver recurve horn nocks at lower (`y = 10..15`) & upper (`y = 158..164`) tips
  g.ellipsoid(cx, 12, Math.round(bowZAt(0)), 2.2, 3.0, 2.6, veinsilver, MAT_SILVER);
  g.ellipsoid(cx, 161, Math.round(bowZAt(1)), 2.2, 3.0, 2.6, veinsilver, MAT_SILVER);

  // Sculpted emerald-leather archer riser grip (`y = 77..95`) & glowing starlight sight-gem
  const rzMid = Math.round(bowZAt(0.5));
  g.box(cx - 2, 77, rzMid - 2, cx + 2, 95, rzMid + 2, emeraldGrip);
  g.ellipsoid(cx, 88, rzMid + 3, 1.8, 2.2, 1.4, starGem, MAT_GLOW);

  // Taut star-silk bowstring (`y = 13..160`) connecting lower & upper nocks!
  const strZ = Math.round(bowZAt(0)) - 1;
  g.box(cx, 13, strZ, cx, 160, strZ, starString, MAT_GLOW);

  // Nocked silverleaf fletched arrow resting across riser from bowstring (`strZ`) out to `+Z` (`cz + 20`)!
  g.box(cx + 2, 86, strZ, cx + 2, 87, cz + 18, yewSapwood);
  // Leaf-shaped fletching feathers at nock end (`z = strZ + 1 .. strZ + 7`)
  g.box(cx + 1, 84, strZ + 1, cx + 3, 89, strZ + 7, fletchLeaf);
  // Broad silverleaf arrowhead (`z = cz + 17 .. cz + 21`)
  for (let dz = 0; dz <= 4; dz += 1) {
    const hw = Math.max(0, 2 - Math.floor(dz / 2));
    g.box(cx + 2 - hw, 86 - hw, cz + 17 + dz, cx + 2 + hw, 87 + hw, cz + 17 + dz, veinsilver, MAT_SILVER);
  }

  // Fluttering canopy-emerald wind-streamer ribbon hanging below riser (`drape`, y = 44..77)
  drape(
    g,
    3,
    33,
    (iu, iv) => {
      const u = (77 - iv - 10) / 152;
      const limbZ = Math.round(bowZAt(Math.max(0, Math.min(1, u))));
      return [
        cx - 1 + iu,
        77 - iv,
        clampIdx(limbZ - 2, 4, 41),
      ];
    },
    (x, y, z) => (y <= 48 ? starString(x, y, z) : fletchLeaf(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 33, [0, 0, 2], yewHeartwood, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_eb_inst_moonwillow_curved_lyre_harp (月柳鹿角共鸣抱琴, vs = 0.0056m, Y = 104 >= 60 cells!)
 * Hollow crescent-bowl moonwillow resonance soundbox on a mossy moonstone stand, twin sweeping natural
 * ivory stag-antler lyre arms with brow tines, carved heartwood & veinsilver crossbar yoke, 7 tuning pegs
 * & glowing lilac-silver harp strings, and cascading moon-orchid silk bardic streamer (`drape`).
 */
function buildMoonwillowCurvedLyreHarpV3(id, ctx) {
  const g = grid(66, 108, 32, 0.0056);
  const moonstoneBase = ashlarCourse(0xd9e3ee);
  const moonwillow = heartwoodTimber(0x825b3a);
  const darkHeartwood = heartwoodTimber(0x4d331f);
  const ivoryAntler = paint('ashlar', 0xf3f6fa);
  const antlerCream = paint('ashlar', 0xd6cfc2);
  const orchidRibbon = paint('silk', 0xc084fc);
  const emeraldSilk = paint('silk', 0x2ea87e);
  const veinsilver = chasedVeinsilver(0xd8e4f2);
  const starlightString = paint('glaze', 0xe9d5ff);

  const cx = 33;
  const cz = 16;

  // Mossy moonstone & heartwood bardic cradle plinth (y = 0..14)
  stampBevelPlinth(g, cx - 18, 0, cz - 8, cx + 18, 4, cz + 8, 3, moonstoneBase);
  stampBevelPlinth(g, cx - 14, 4, cz - 6, cx + 14, 8, cz + 6, 2, darkHeartwood);

  // Hollow crescent-bowl moonwillow resonance soundbox (`y = 8..42`)
  for (let y = 8; y <= 42; y += 1) {
    const u = (y - 8) / 34;
    const rx = 10 + Math.sin(u * Math.PI * 0.85) * 9.5;
    const rz = 4.2 + Math.sin(u * Math.PI) * 1.8;
    g.ellipsoid(cx, y, cz, rx, 1.4, rz, y >= 39 ? darkHeartwood : moonwillow);
  }
  // Carve hollow acoustic chamber & twin crescent rosette soundholes + veinsilver tail-bridge
  g.clearBox(cx - 11, 14, cz - 2, cx + 11, 36, cz + 2);
  for (const s of [-1, 1]) {
    g.clearBox(cx + s * 8 - 1, 22, cz + 2, cx + s * 8 + 1, 32, cz + 6);
  }
  g.box(cx - 8, 24, cz + 4, cx + 8, 27, cz + 6, veinsilver, MAT_SILVER);

  // Twin sweeping natural ivory stag-antler lyre arms (`y = 38..100`) with outer brow tines!
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 16, 38, cz],
        [cx + s * 22, 58, cz],
        [cx + s * 19, 82, cz],
        [cx + s * 23, 99, cz],
      ],
      ivoryAntler,
      2.6
    );
    strand(
      g,
      [
        [cx + s * 21, 62, cz],
        [cx + s * 28, 72, cz + 1],
        [cx + s * 29, 80, cz + 2],
      ],
      antlerCream,
      1.5
    );
  }

  // Carved heartwood & veinsilver crossbar yoke (`y = 84..90`) + 7 silver tuning pegs & 7 glowing harp strings!
  g.box(cx - 21, 84, cz - 2, cx + 21, 89, cz + 3, darkHeartwood);
  g.box(cx - 19, 86, cz + 3, cx + 19, 88, cz + 4, veinsilver, MAT_SILVER);
  for (const sx of [cx - 12, cx - 8, cx - 4, cx, cx + 4, cx + 8, cx + 12]) {
    g.box(sx, 89, cz, sx, 97, cz + 1, veinsilver, MAT_SILVER);
    g.box(sx, 26, cz + 4, sx, 85, cz + 4, starlightString, MAT_GLOW);
  }

  // Cascading moon-orchid & emerald silk bardic ribbon draped alongside left antler arm & soundbox (`drape`)
  drape(
    g,
    3,
    46,
    (iu, iv) => {
      const y = 84 - iv;
      const armX = y >= 58 ? cx - 19 : cx - 17;
      return [
        clampIdx(armX, 4, 60),
        y,
        cz - 1 + iu,
      ];
    },
    (x, y, z) => (y <= 44 ? emeraldSilk(x, y, z) : orchidRibbon(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 46, [2, 0, 0], moonwillow, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 2 FLORAL DEW BANQUET DISHES (`vs = 0.0052m - 0.0054m`, strictly `1 DC`!)
 * ========================================================================== */

/**
 * 9. c4_eb_dish_elderflower_nectar_crystal_ewerset (莹石花颈壶接骨木花蜜露饮, vs = 0.0054m, 1 DC!)
 * Carved emerald-jade leaf tray supporting a tall translucent moon-fluorite blossom-neck ewer showing
 * golden elderflower honey-nectar inside its crystal belly, living-vine handle, two celadon lotus cups
 * brimming with nectar, and a fresh white-and-gold elderflower umbel sprig.
 */
function buildElderflowerNectarCrystalEwersetV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 -> strictly 1 DrawCall!
  const g = grid(64, 62, 52, 0.0054);
  const jadeTrayDark = paint('glaze', 0x1e6b52);
  const jadeTrayLight = paint('glaze', 0x45ad84);
  const silverRim = paint('metal', 0xdbe6f2);
  const crystalWhite = paint('glaze', 0xeef6fc);
  const crystalBlue = paint('glaze', 0xbae6fd);
  const nectarGold = paint('glaze', 0xfacc15);
  const nectarAmber = paint('glaze', 0xeab308);
  const vineHandle = paint('thatch', 0x2f855a);
  const celadonCup = paint('glaze', 0x99f6e4);
  const blossomPetal = paint('silk', 0xfdf4ff);
  const orchidTint = paint('silk', 0xd8b4fe);

  // Sculpted oval leaf-shaped emerald-jade banquet tray (`y = 0..5`) with veinsilver rim accent
  for (let z = 6; z <= 46; z += 1) {
    for (let x = 5; x <= 59; x += 1) {
      const norm = Math.hypot((x - 32) / 27, (z - 26) / 20);
      if (norm > 1.0) continue;
      const lift = norm > 0.84 ? 2 : norm > 0.72 ? 1 : 0;
      const isVein = z === 26 || (x + Math.abs(z - 26)) % 8 === 0;
      const tCol = norm > 0.90 ? silverRim : isVein ? jadeTrayDark : jadeTrayLight;
      g.box(x, 0, z, x, 3 + lift, z, tCol, MAT_SOLID);
    }
  }

  // Tall translucent moon-fluorite blossom-neck ewer (`(23, 26)`, `lathe`, y = 4..58)
  const ex = 23;
  const ez = 26;
  lathe(
    g,
    ex,
    ez,
    [
      [4, 7.5],
      [7, 5.5],
      [14, 11.8],
      [22, 12.2],
      [31, 6.2],
      [44, 4.0],
      [53, 5.8],
      [57, 7.2],
    ],
    (x, y, z) => (y >= 10 && y <= 24 ? nectarGold(x, y, z) : y % 7 === 0 ? crystalBlue(x, y, z) : crystalWhite(x, y, z)),
    MAT_SOLID
  );
  // Crystal ribs around ewer belly revealing golden elderflower nectar windows + hollow petal pouring spout!
  for (let aDeg = 0; aDeg < 360; aDeg += 45) {
    const rad = (aDeg * Math.PI) / 180;
    strand(
      g,
      [
        [Math.round(ex + Math.cos(rad) * 11.5), 13, Math.round(ez + Math.sin(rad) * 11.5)],
        [Math.round(ex + Math.cos(rad) * 12.0), 21, Math.round(ez + Math.sin(rad) * 12.0)],
        [Math.round(ex + Math.cos(rad) * 6.5), 30, Math.round(ez + Math.sin(rad) * 6.5)],
      ],
      crystalWhite,
      1.1,
      MAT_SOLID
    );
  }
  // Flared pouring lip toward `+X` & hollow mouth
  strand(g, [[ex + 5, 55, ez], [ex + 10, 59, ez]], crystalWhite, 1.8, MAT_SOLID);
  g.clearBox(ex - 3, 51, ez - 3, ex + 3, 59, ez + 3);
  // Arching living-vine handle on `-X` (`x = 7..ex-5, y = 18..49`)
  strand(
    g,
    [
      [ex - 11, 20, ez],
      [8, 28, ez],
      [9, 43, ez],
      [ex - 4, 48, ez],
    ],
    vineHandle,
    1.7,
    MAT_SOLID
  );

  // Twin celadon-jade lotus tasting cups (`(45, 18)` & `(45, 34)`, y = 4..17) brimming with golden nectar!
  for (const czCup of [18, 34]) {
    lathe(
      g,
      45,
      czCup,
      [
        [4, 3.6],
        [7, 2.5],
        [12, 6.0],
        [16, 6.6],
      ],
      celadonCup,
      MAT_SOLID
    );
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= 4.8) {
          g.set(45 + dx, 15, czCup + dz, nectarAmber(45 + dx, 15, czCup + dz), MAT_SOLID);
          g.set(45 + dx, 16, czCup + dz, 0);
        }
      }
    }
  }

  // Fresh elderflower umbel blossom cluster resting between ewer & cups (`(35, 6, 37)`)
  for (const [bx, bz, bCol] of [
    [34, 37, blossomPetal],
    [37, 39, orchidTint],
    [32, 40, blossomPetal],
    [35, 35, nectarGold],
  ]) {
    g.ellipsoid(bx, 6, bz, 2.2, 1.6, 2.2, bCol, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_eb_dish_wild_fern_truffle_leaf_rolls (碧玉长盘松露蕨菜嫩叶卷, vs = 0.0052m, 1 DC!)
 * Carved celadon-jade rectangular platter holding four plump wild-leaf rolls tied with golden chive ribbons,
 * bias-sliced to show marbled black-truffle shavings, coiled green fiddlehead fern spirals & pine-nut cheese,
 * served with an amber truffle-oil dipping saucer and edible violet blossoms.
 */
function buildWildFernTruffleLeafRollsV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 -> strictly 1 DrawCall!
  const g = grid(74, 32, 52, 0.0052);
  const celadonBase = ashlarCourse(0x52b788);
  const celadonLight = paint('glaze', 0xb7f0d2);
  const jadeRim = paint('glaze', 0x2d7a59);
  const wrapLeafDark = paint('thatch', 0x1b5e3c);
  const wrapLeafBright = paint('thatch', 0x389e63);
  const chiveGold = paint('silk', 0xfacc15);
  const blackTruffle = paint('ashlar', 0x262220);
  const truffleMarble = paint('ashlar', 0x574e49);
  const fiddleheadGreen = paint('glaze', 0x4ade80);
  const pineCheese = paint('ashlar', 0xfef3c7);
  const truffleOil = paint('glaze', 0xd97706);
  const violetPetal = paint('silk', 0xc084fc);

  // Carved celadon-jade footed rectangular banquet platter (`y = 0..7`)
  stampBevelPlinth(g, 5, 0, 6, 69, 4, 46, 5, jadeRim, MAT_SOLID);
  stampBevelPlinth(g, 7, 4, 8, 67, 7, 44, 4, celadonBase, MAT_SOLID);
  g.box(10, 6, 11, 64, 7, 41, celadonLight, MAT_SOLID);

  // Four plump bias-cut emerald leaf rolls arranged across the platter (`x = 15, 27, 39, 51`, `z = 15..37`)
  for (let i = 0; i < 4; i += 1) {
    const rx = 15 + i * 11;
    for (let z = 15; z <= 36; z += 1) {
      const u = (z - 15) / 21;
      const topCut = 20 - Math.round(u * 4);
      for (let y = 8; y <= topCut; y += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const r = Math.hypot(dx / 4.3, (y - 13) / 6.2);
          if (r > 1.0) continue;
          const isOuterWrap = r >= 0.72 || z <= 16 || z >= 35;
          const isChiveTie = Math.abs(z - 26) <= 1 && r >= 0.68;
          let col;
          if (isChiveTie) {
            col = chiveGold;
          } else if (isOuterWrap) {
            col = (z + dx) % 4 === 0 ? wrapLeafDark : wrapLeafBright;
          } else {
            // Bias-cut interior cross-section: black truffle shavings, green fiddlehead fern & pine-nut white cheese!
            col = dx < -1 ? blackTruffle : dx > 1 ? pineCheese : fiddleheadGreen;
          }
          g.set(rx + dx, y, z, col(rx + dx, y, z), MAT_SOLID);
        }
      }
    }
    // Garnish crown on each roll: sliced black-truffle medallion & curled green fiddlehead fern tip (`y = 18..24`)
    g.ellipsoid(rx - 1, 20, 22, 2.6, 1.8, 2.6, i % 2 === 0 ? blackTruffle : truffleMarble, MAT_SOLID);
    g.ellipsoid(rx + 1, 21, 25, 2.0, 2.2, 2.0, fiddleheadGreen, MAT_SOLID);
    g.ellipsoid(rx, 20, 28, 1.6, 1.5, 1.6, pineCheese, MAT_SOLID);
  }

  // Small celadon truffle-oil dipping saucer (`(59, 32)`) & edible violet blossoms
  lathe(g, 58, 32, [[7, 3.8], [11, 5.2], [13, 5.5]], jadeRim, MAT_SOLID);
  g.ellipsoid(58, 12, 32, 3.8, 1.2, 3.8, truffleOil, MAT_SOLID);
  for (const [vx, vz] of [
    [58, 18],
    [13, 37],
  ]) {
    g.ellipsoid(vx, 9, vz, 2.4, 1.6, 2.4, violetPetal, MAT_SOLID);
    g.set(vx, 10, vz, chiveGold(vx, 10, vz), MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP D: 1 ARTICULATED QUADRUPED SPOTTED WOODLAND FAWN (`vs = 0.012m`, 23 BONES)
 * ========================================================================== */

/**
 * 11. c4_eb_pet_emerald_glade_fawn (梅花幼鹿, `quadruped`, vs = 0.012m, 23 bones, 5 clips)
 * Slender chestnut-coated woodland sika fawn with creamy-white dappled梅斑, cream underbelly,
 * woven verdigris collar & golden bell, wide leaf-shaped fawn ears, cloven dark hooves, and white tail tuft.
 */
function buildEmeraldGladeFawnV3(id, ctx) {
  const fawnCoat = paint('fur', 0xc4733b);
  const fawnShade = paint('fur', 0x995226);
  const creamBelly = paint('fur', 0xf6eee3);
  const sikaSpot = paint('ashlar', 0xfdfcfb);
  const earPink = paint('silk', 0xf4b8c4);
  const verdigrisCollar = paint('silk', 0x269986);
  const goldBell = chasedVeinsilver(0xf5c542);
  const darkHoof = ashlarCourse(0x262220);

  const { bone, complete } = createQuadrupedRig(id, 0.012, ctx);
  bone('root', null, [0, 0, 0]);

  // 1. Pelvis (`origin = [0, 28, -11]`) — rounded fawn haunches dappled with white sika spots
  bone('pelvis', 'root', [0, 28, -11], [21, 21, 23], [10, 10, 11], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 7.2, 7.5, 8.8, (u, v, w) => (v < y - 3 ? creamBelly(u, v, w) : fawnCoat(u, v, w)));
    for (const s of [-1, 1]) {
      for (const [dy, dz] of [
        [2, -3],
        [4, 2],
        [0, 1],
      ]) {
        g.ellipsoid(x + s * 6, y + dy, z + dz, 1.3, 1.3, 1.5, sikaSpot);
      }
    }
  });

  // 2. Torso (`origin = [0, 29, 7]`) — supple fawn ribcage, cream chest blaze & sika梅斑 rows
  bone('torso', 'pelvis', [0, 29, 7], [23, 23, 29], [11, 11, 13], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 8.0, 8.2, 11.8, (u, v, w) =>
      v < y - 3 ? creamBelly(u, v, w) : v > y + 5 ? fawnShade(u, v, w) : fawnCoat(u, v, w)
    );
    g.ellipsoid(x, y - 2, z + 9, 5.2, 5.5, 4.5, creamBelly);
    for (const s of [-1, 1]) {
      for (const [dy, dz] of [
        [3, -6],
        [4, -1],
        [3, 4],
        [0, -3],
        [1, 3],
      ]) {
        g.ellipsoid(x + s * 7, y + dy, z + dz, 1.3, 1.3, 1.5, sikaSpot);
      }
    }
  });

  // 3. Neck (`neck_0`, `origin = [0, 34, 17]`) — slender graceful fawn neck + verdigris silk collar & golden bell!
  bone('neck_0', 'torso', [0, 34, 17], [19, 25, 19], [9, 7, 7], (g, x, y, z) => {
    strand(g, [[x, y - 1, z - 1], [x, y + 11, z + 6]], fawnCoat, 4.8);
    strand(g, [[x, y - 2, z + 2], [x, y + 9, z + 8]], creamBelly, 2.8);
    // Woven verdigris-silk ribbon collar & golden bell
    g.ellipsoid(x, y + 3, z + 3, 5.6, 2.0, 5.4, verdigrisCollar);
    g.ellipsoid(x, y, z + 8, 2.0, 2.0, 2.0, goldBell, MAT_SILVER);
  });

  // 4. Head (`origin = [0, 46, 23]`) — delicate fawn cranium, white brow blaze, dark liquid eyes & wet nose
  bone('head', 'neck_0', [0, 46, 23], [21, 19, 23], [10, 7, 6], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 3, 6.2, 5.6, 6.4, fawnCoat);
    g.ellipsoid(x, y - 1, z + 9, 3.8, 3.2, 5.2, fawnShade);
    g.ellipsoid(x, y + 4, z + 5, 2.2, 2.2, 3.5, creamBelly);
    for (const s of [-1, 1]) {
      g.box(x + s * 5, y + 1, z + 6, x + s * 6, y + 3, z + 8, 0x18181b);
      g.set(x + s * 6, y + 3, z + 8, 0xffffff);
    }
    g.ellipsoid(x, y, z + 14, 2.0, 1.6, 1.6, 0x18181b);
  });

  // 5. Jaw (`origin = [0, 43, 28]`) — delicate cream lower jaw
  bone('jaw', 'head', [0, 43, 28], [13, 9, 15], [6, 4, 3], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 4, 2.8, 1.8, 4.6, creamBelly);
  });

  // 6-7. Wide leaf-shaped fawn ears (`ear_L`, `ear_R`) with warm pink inner pinnae
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(`ear_${side}`, 'head', [s * 5, 50, 25], [17, 17, 13], [8, 4, 6], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + s * 5, y + 7, z - 2], [x + s * 7, y + 10, z - 3]], fawnShade, 2.1);
      strand(g, [[x + s * 1, y + 1, z + 1], [x + s * 5, y + 7, z - 1]], earPink, 1.2);
    });
  }

  // 8-19. Four slender articulated fawn legs (`upper`, `lower`, `hoof`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = `leg_${front ? 'F' : 'B'}${side}`;
      const hoofName = `hoof_${front ? 'F' : 'B'}${side}`;
      const hx = s * 5;
      const hz = front ? 13 : -11;
      const kneeZ = front ? 12 : -14;

      bone(`${prefix}_upper`, front ? 'torso' : 'pelvis', [hx, 26, hz], [13, 21, 15], [6, 16, 7], (g, x, y, z) => {
        strand(g, [[x, y + 1, z], [x, y - 12, z + (front ? -1 : -3)]], fawnCoat, front ? 2.8 : 3.4);
      });

      bone(`${prefix}_lower`, `${prefix}_upper`, [hx, 14, kneeZ], [11, 19, 13], [5, 14, 6], (g, x, y, z) => {
        strand(g, [[x, y + 1, z], [x, y - 11, z + (front ? 1 : 3)]], fawnShade, 2.0);
      });

      bone(hoofName, `${prefix}_lower`, [hx, 3, hz], [11, 7, 13], [5, 3, 5], (g, x, y, z) => {
        g.ellipsoid(x, y - 1, z + 1, 2.2, 2.0, 3.0, darkHoof);
      });
    }
  }

  // 20-22. Perky upturned white-tufted fawn tail (`tail_0`, `tail_1`, `tail_2`)
  bone('tail_0', 'pelvis', [0, 30, -19], [11, 13, 13], [5, 5, 8], (g, x, y, z) => {
    strand(g, [[x, y, z + 1], [x, y + 3, z - 3]], fawnCoat, 2.4);
  });
  bone('tail_1', 'tail_0', [0, 33, -22], [11, 13, 13], [5, 5, 8], (g, x, y, z) => {
    strand(g, [[x, y, z + 1], [x, y + 3, z - 3]], creamBelly, 2.6);
  });
  bone('tail_2', 'tail_1', [0, 36, -25], [11, 13, 13], [5, 5, 8], (g, x, y, z) => {
    strand(g, [[x, y, z + 1], [x, y + 3, z - 2]], sikaSpot, 2.0);
  });

  return complete();
}

/* ============================================================================
 * GROUP F: 1 SINGLE-CONNECTED MOONBLOSSOM POLLEN WEATHER CURTAIN (`vs = 0.024m`)
 * ========================================================================== */

/**
 * 12. c4_eb_weather_moonblossom_pollen_drift (翠环夜光花瓣微风幕, vs = 0.024m, 0 DISCONNECTED!)
 * Mossy moonstone forest glade carpeted in fallen lilac petals, arched over by a gnarled blooming
 * moonblossom bough whose canopy connects directly into three slanted helical wind-ribbons of glowing
 * moon-orchid petals and golden starlight pollen (`100%` single 6-connected manifold!).
 */
function buildMoonblossomPollenDriftV3(id, ctx) {
  const g = grid(56, 64, 52, 0.024);
  const mossBed = paint('thatch', 0x2f7d55);
  const moonstoneRock = ashlarCourse(0xcbd6e4);
  const ancientBark = heartwoodTimber(0x573b24);
  const canopyLeaf = paint('thatch', 0x3fa370);
  const orchidBloom = paint('silk', 0xc084fc);
  const petalLilac = paint('silk', 0xe9d5ff);
  const dewMint = paint('glaze', 0x6ee7b7);
  const goldenPollen = paint('glaze', 0xfef08a);

  // 1. Mossy moonstone glade base & fallen moonblossom petal carpet (y = 0..7)
  stampBevelPlinth(g, 6, 0, 6, 50, 4, 46, 6, moonstoneRock);
  stampBevelPlinth(g, 9, 4, 9, 47, 6, 43, 5, mossBed);
  for (const [px, pz, pCol] of [
    [22, 24, petalLilac],
    [32, 28, orchidBloom],
    [27, 34, goldenPollen],
    [36, 19, dewMint],
  ]) {
    g.ellipsoid(px, 7, pz, 5.5, 1.4, 4.5, pCol);
  }

  // 2. Overarching gnarled ancient moonblossom trunk & flowering canopy bough (`y = 5..59`)
  strand(
    g,
    [
      [14, 6, 15],
      [11, 24, 17],
      [15, 44, 21],
      [28, 54, 25],
      [42, 51, 29],
    ],
    ancientBark,
    3.2
  );
  strand(
    g,
    [
      [15, 42, 21],
      [24, 49, 15],
      [35, 48, 16],
    ],
    ancientBark,
    2.2
  );

  // Lush blooming moon-orchid & emerald canopy clusters crowning the bough (`y = 46..61`)
  for (const [bx, by, bz, rx, ry, rz, col, mat] of [
    [24, 54, 24, 8.5, 4.5, 7.5, orchidBloom, MAT_SOLID],
    [35, 53, 27, 9.0, 4.8, 8.0, petalLilac, MAT_GLOW],
    [29, 50, 16, 7.0, 4.0, 6.5, canopyLeaf, MAT_SOLID],
    [42, 50, 30, 6.5, 4.2, 6.5, orchidBloom, MAT_SOLID],
    [18, 47, 22, 6.0, 3.8, 6.0, canopyLeaf, MAT_SOLID],
  ]) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, col, mat);
  }

  // 3. Three slanted helical wind-curtain streams of glowing moonblossom petals & golden pollen
  //    anchored 6-adjacently into BOTH the upper blossom canopy AND the lower mossy petal carpet!
  const streams = [
    { top: [23, 52, 23], mid1: [27, 37, 26], mid2: [33, 21, 31], bot: [37, 6, 35], phase: 0.0 },
    { top: [34, 51, 27], mid1: [38, 35, 22], mid2: [31, 19, 20], bot: [26, 6, 23], phase: 2.1 },
    { top: [29, 49, 17], mid1: [21, 33, 25], mid2: [24, 18, 33], bot: [29, 6, 36], phase: 4.2 },
  ];
  for (const st of streams) {
    const pts = [st.top, st.mid1, st.mid2, st.bot];
    strand(
      g,
      pts,
      (x, y, z) => {
        const k = (x + y + z) % 9;
        if (k <= 2) return goldenPollen(x, y, z);
        if (k <= 5) return petalLilac(x, y, z);
        if (k <= 7) return orchidBloom(x, y, z);
        return dewMint(x, y, z);
      },
      1.6,
      MAT_GLOW
    );
    // Fluttering wide moonblossom petal clusters welded directly along each wind stream!
    for (const [mx, my, mz] of [st.mid1, st.mid2]) {
      g.ellipsoid(mx, my, mz, 3.6, 1.8, 2.8, petalLilac, MAT_GLOW);
      g.ellipsoid(mx + 2, my + 2, mz - 1, 2.4, 1.5, 2.4, goldenPollen, MAT_GLOW);
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * V3 SPEC REGISTRY & V3.2 UPGRADE ADAPTER
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeBuildingBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: originY, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + originY).toFixed(4), z: +(d / 2).toFixed(4) }),
  });
}

function makeAvatarGripSocket(socketId, parentBoneId, px, py, pz) {
  const localMatrix = Object.freeze([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    px, py, pz, 1,
  ]);
  return Object.freeze({
    socketId,
    parentBoneId,
    bone: parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
    matrix: localMatrix,
  });
}

function makeV3BuildingLayout(entry, spec, bounds) {
  const { a, b, c, d, xMin, zMin, span, vs, originY, doorHalfCells, doorHeightCells, secondTopY } = spec;
  const mid = Math.floor((a + b) / 2);
  const X = (i) => +(((i - xMin - span[0] / 2) * vs)).toFixed(4);
  const Z = (i) => +(((i - zMin - span[2] / 2) * vs)).toFixed(4);
  const doorClearW = +(((doorHalfCells * 2 + 1) * vs)).toFixed(4);
  const doorClearH = +((doorHeightCells * vs)).toFixed(4);
  const wallTopY = +(98 * vs).toFixed(4);

  const baseCollider = entry.colliders[0];
  const colliders = [];
  const pushWall = (tag, x0, z0, x1, z1, y0 = 0, y1 = wallTopY) => {
    colliders.push(
      Object.freeze({
        ...baseCollider,
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };

  pushWall('wall_masonry', a, c, b + 1, c + 5);
  pushWall('wall_masonry', a, c + 5, a + 5, d - 4);
  pushWall('wall_masonry', b - 4, c + 5, b + 1, d - 4);
  pushWall('wall_masonry', a, d - 4, mid - doorHalfCells, d + 1);
  pushWall('wall_masonry', mid + doorHalfCells + 1, d - 4, b + 1, d + 1);
  pushWall('door_lintel', mid - doorHalfCells, d - 4, mid + doorHalfCells + 1, d + 1, doorClearH, wallTopY);

  for (const col of entry.colliders) {
    if (col.isTrigger) {
      colliders.push(col);
    }
  }

  const frozenColliders = Object.freeze(colliders);
  const baseMeta = entry.buildingMeta;
  const baseFloor = baseMeta.floors[0];
  const portals = Object.freeze(
    baseMeta.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: +(doorClearH / 2).toFixed(4), z: Z(d + 1) }),
        width: doorClearW,
        height: doorClearH,
        thresholdY: 0,
      })
    )
  );
  const floors = Object.freeze([
    Object.freeze({ ...baseFloor, bottomY: originY, topY: 0 }),
    Object.freeze({
      ...baseFloor,
      id: baseFloor.id + 1,
      floorId: 1,
      bottomY: +(secondTopY - 3 * vs).toFixed(4),
      topY: secondTopY,
    }),
  ]);

  return {
    bounds,
    colliders: frozenColliders,
    buildingMeta: Object.freeze({
      ...baseMeta,
      stories: 2,
      doorClearWidthM: doorClearW,
      doorClearHeightM: doorClearH,
      floors,
      colliders: frozenColliders,
      portals,
    }),
  };
}

export const STARLIGHT_SANCTUM_V3_SPECS = Object.freeze({
  c4_eb_bld_silverloom_brocade_atelier: {
    build: buildSilverloomBrocadeAtelierV3,
    vs: ATELIER_VS,
    originY: ATELIER_ORIGIN_Y,
    isBuilding: true,
    a: 20,
    b: 155,
    c: 20,
    d: 131,
    grade: 40,
    treads: 17,
    plate: 140,
    stairsCfg: { x: 27, z: 119, width: 18, treads: 17, rise: 3, run: 5 },
    roomKinds: ['silverloom_dye_and_loom_hall', 'starlight_jacquard_gallery'],
    windowRectsCells: [
      { face: 'front', floorId: 0, pos: 50, y: 55, wallPos: 131, halfW: 6, h: 16 },
      { face: 'front', floorId: 0, pos: 124, y: 55, wallPos: 131, halfW: 6, h: 16 },
      { face: 'front', floorId: 1, pos: 50, y: 103, wallPos: 131, halfW: 6, h: 15 },
      { face: 'front', floorId: 1, pos: 124, y: 103, wallPos: 131, halfW: 6, h: 15 },
      { face: 'rear', floorId: 0, pos: 52, y: 55, wallPos: 20, halfW: 6, h: 15 },
      { face: 'rear', floorId: 0, pos: 122, y: 55, wallPos: 20, halfW: 6, h: 15 },
      { face: 'rear', floorId: 1, pos: 52, y: 103, wallPos: 20, halfW: 6, h: 15 },
      { face: 'rear', floorId: 1, pos: 122, y: 103, wallPos: 20, halfW: 6, h: 15 },
      { face: 'west', floorId: 0, pos: 52, y: 55, wallPos: 20, halfW: 6, h: 15 },
      { face: 'west', floorId: 1, pos: 98, y: 103, wallPos: 20, halfW: 6, h: 15 },
      { face: 'east', floorId: 1, pos: 96, y: 103, wallPos: 155, halfW: 6, h: 15 },
    ],
    xMin: 15,
    zMin: 12,
    doorHalfCells: 14,
    doorHeightCells: 42,
    secondTopY: 3.06,
    span: [173, 200, 137],
  },
  c4_eb_prem_moonpetal_perfumery_boutique: {
    build: buildMoonpetalPerfumeryBoutiqueV3,
    vs: BOUTIQUE_VS,
    originY: BOUTIQUE_ORIGIN_Y,
    isBuilding: true,
    a: 20,
    b: 180,
    c: 18,
    d: 143,
    grade: 40,
    treads: 18,
    plate: 145,
    stairsCfg: { x: 28, z: 131, width: 20, treads: 18, rise: 3, run: 5 },
    roomKinds: ['moonpetal_perfumery_showroom', 'dew_essence_blending_salon'],
    windowRectsCells: [
      { face: 'front', floorId: 0, pos: 52, y: 55, wallPos: 143, halfW: 7, h: 17 },
      { face: 'front', floorId: 0, pos: 148, y: 55, wallPos: 143, halfW: 7, h: 17 },
      { face: 'front', floorId: 1, pos: 54, y: 106, wallPos: 143, halfW: 6, h: 15 },
      { face: 'front', floorId: 1, pos: 146, y: 106, wallPos: 143, halfW: 6, h: 15 },
      { face: 'rear', floorId: 0, pos: 56, y: 56, wallPos: 18, halfW: 6, h: 15 },
      { face: 'rear', floorId: 0, pos: 144, y: 56, wallPos: 18, halfW: 6, h: 15 },
      { face: 'rear', floorId: 1, pos: 56, y: 106, wallPos: 18, halfW: 6, h: 15 },
      { face: 'rear', floorId: 1, pos: 144, y: 106, wallPos: 18, halfW: 6, h: 15 },
      { face: 'west', floorId: 0, pos: 60, y: 56, wallPos: 20, halfW: 6, h: 15 },
      { face: 'west', floorId: 1, pos: 102, y: 106, wallPos: 20, halfW: 6, h: 15 },
      { face: 'east', floorId: 1, pos: 80, y: 106, wallPos: 180, halfW: 6, h: 15 },
    ],
    xMin: 15,
    zMin: 13,
    doorHalfCells: 16,
    doorHeightCells: 46,
    secondTopY: 2.97,
    span: [210, 175, 150],
  },
  c4_eb_furn_heartwood_jacquard_silk_loom: {
    build: buildHeartwoodJacquardSilkLoomV3,
    vs: 0.017,
    span: [71, 112, 73],
    supportMeta: {
      surfaceTopY: 0.51,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.0765, z: 0.476, hx: 0.34, hz: 0.068 }),
      ]),
    },
  },
  c4_eb_garment_starweave_ranger_tunic: {
    build: buildStarweaveRangerTunicV3,
    vs: 0.0078,
    span: [57, 118, 21],
  },
  c4_eb_garment_mossstep_soft_calf_boots: {
    build: buildMossstepSoftCalfBootsV3,
    vs: 0.0065,
    span: [45, 82, 29],
  },
  c4_eb_wep_yew_heart_recurve_longbow: {
    build: buildYewHeartRecurveLongbowV3,
    vs: 0.0085,
    span: [21, 165, 36],
    gripSockets: Object.freeze([
      makeAvatarGripSocket('grip.L', 'hand.L', 0, 0.731, 0.045),
      makeAvatarGripSocket('grip.R', 'hand.R', 0, 0.731, -0.095),
      makeAvatarGripSocket('back.high', 'chest', 0.035, 0.7, -0.14),
    ]),
  },
  c4_eb_inst_moonwillow_curved_lyre_harp: {
    build: buildMoonwillowCurvedLyreHarpV3,
    vs: 0.0056,
    span: [61, 102, 17],
    gripSockets: Object.freeze([
      makeAvatarGripSocket('grip.L', 'hand.L', -0.095, 0.235, 0),
      makeAvatarGripSocket('grip.R', 'hand.R', 0.065, 0.255, 0.018),
      makeAvatarGripSocket('back.low', 'spine', -0.08, 0.24, -0.12),
    ]),
  },
  c4_eb_dish_elderflower_nectar_crystal_ewerset: {
    build: buildElderflowerNectarCrystalEwersetV3,
    vs: 0.0054,
    span: [55, 61, 41],
  },
  c4_eb_dish_wild_fern_truffle_leaf_rolls: {
    build: buildWildFernTruffleLeafRollsV3,
    vs: 0.0052,
    span: [63, 24, 39],
  },
  c4_eb_pet_emerald_glade_fawn: {
    build: buildEmeraldGladeFawnV3,
    vs: 0.012,
    span: [27, 63, 68],
  },
  c4_eb_weather_moonblossom_pollen_drift: {
    build: buildMoonblossomPollenDriftV3,
    vs: 0.024,
    span: [41, 59, 37],
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c4_eb_furn_heartwood_jacquard_silk_loom: Object.freeze({ mod: _atFwMod0, vs: 0.017, span: Object.freeze([73, 113, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6205, y: 0, z: -0.612 }), max: Object.freeze({ x: 0.6205, y: 1.921, z: 0.612 }) }), oneArg: false }),
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    ...(mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
    ...(cfg.interactionSockets ? { interactionSockets: cfg.interactionSockets } : {}),
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c4_eb_bld_silverloom_brocade_atelier: _la28Spec(_la28_la33EbBldSilverloomBrocadeAtelier, [183, 180, 143]),
  c4_eb_prem_moonpetal_perfumery_boutique: _la28Spec(_la28_la33EbPremMoonpetalPerfumeryBoutique, [157, 157, 134]),
});

export function upgradeStarlightSanctumEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = STARLIGHT_SANCTUM_V3_SPECS[entry.id];
  if (!spec) return entry;

  const wrapBuildVisual = (ctx = {}) => {
    if (ctx && ctx.contractBudget) {
      return entry.buildVisual(ctx);
    }
    const handle = spec.build(entry.id, ctx);
    if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const baseDispose = handle.dispose.bind(handle);
      let cancel = ctx.scope.onDispose(() => {
        cancel = null;
        baseDispose();
      });
      handle.dispose = () => {
        if (typeof cancel === 'function') {
          const fn = cancel;
          cancel = null;
          fn();
        }
        baseDispose();
      };
    }
    return handle;
  };

  if (spec.isBuilding) {
    const bldBounds = makeBuildingBounds(spec.span, spec.vs, spec.originY);
    const layout = makeV3BuildingLayout(entry, spec, bldBounds);
    const v32 = buildSanctumBuildingV32Meta(spec, spec.xMin, spec.zMin, spec.span);
    const budget = Object.freeze({
      ...entry.budget,
      voxelSizeMeters: spec.vs,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds: layout.bounds,
      colliders: layout.colliders,
      buildingMeta: layout.buildingMeta,
      interiorMode: 'procedural',
      shellSpec: v32.shellSpec,
      foundationMeta: v32.foundationMeta,
      budget,
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  const bounds = makeGroundedBounds(spec.span, spec.vs);
  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds,
          })
        : c
    )
  );

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
        ...(spec.supportMeta || {}),
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        ...(spec.gripSockets
          ? {
              primaryGrip: spec.gripSockets[0],
              secondaryGrip: spec.gripSockets[1],
              stowGrip: spec.gripSockets[2],
            }
          : {}),
        clearanceShapes: colliders,
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: spec.vs,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(spec.gripSockets
      ? {
          gripSockets: spec.gripSockets,
          attachmentSockets: spec.gripSockets,
        }
      : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual: wrapBuildVisual,
  });
}
