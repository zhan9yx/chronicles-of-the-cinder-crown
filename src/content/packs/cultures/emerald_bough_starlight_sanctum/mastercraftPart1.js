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
 * GROUP A: 2 STARLIGHT SANCTUM BUILDINGS (`atelier` -2.4m & `boutique` -2.2m)
 * ========================================================================== */

/**
 * 1. c4_eb_bld_silverloom_brocade_atelier (月光银梭双曲飞檐织锦工坊阁, 200 x 200 x 160, vs = 0.06m)
 * ID contains `atelier` -> Mandatory two-story enterable `house()` with `-2.40m` submerged moonstone-root
 * plinth, curved verdigris scale-tile roof, front starlight silk-dyeing cloister porch, Northeast octagonal
 * Silverloom Silk-Belfry Spire, 1F dye font & loom hall, and 2F jacquard master atelier.
 */
function buildSilverloomBrocadeAtelierV3(id, ctx) {
  const W = 194;
  const H = 200;
  const D = 158;
  const a = 20;
  const b = 155; // inner 126 * 0.06 = 7.56m >= 7.5m
  const c = 20;
  const d = 130; // inner 101 * 0.06 = 6.06m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 89
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 140; // (140 - 90 - 1) * 0.06 = 2.94m >= 2.6m

  const g = grid(W, H, D, ATELIER_VS);
  const fluoriteLower = dressedFluorite(0xdce4ee, 0xf1f5f9);
  const fluoriteUpper = dressedFluorite(0xe7eef6, 0xf8fafc);
  const moonQuoin = ashlarCourse(0xa2b1c4);
  const heartwood = heartwoodTimber(0x5a3e27);
  const warmPlank = heartwoodTimber(0x825d3d);
  const verdigrisRoof = leafScaleRoof(0x1e7a6e, 0x35a898);
  const canopyVine = paint('thatch', 0x2f7a55);
  const lilacSilk = paint('silk', 0xc084fc);
  const silverSilk = paint('silk', 0xe2e8f0);
  const veinsilver = chasedVeinsilver(0xcbd8e8);
  const starBlue = paint('glaze', 0x7dd3fc);

  // 1. Submerged -2.40m moonstone & twisting heartwood root plinth + ground slab at y = 39
  sculptSanctumRootFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 4,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x76879c,
    stoneHi: 0x9aa9bd,
    mossHex: 0x3b825d,
    rootHex: 0x4c3320,
  });
  g.box(a, 36, c, b, 39, d + 16, warmPlank);

  // 2. 5-cell thick moonstone walls with living-heartwood pilasters & climbing silver-leaf vines
  g.box(a, 40, c, b, floor, d, fluoriteLower);
  g.box(a, floor + 1, c, b, plate + 1, d, fluoriteUpper);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 2, qz + 5, heartwood);
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, heartwood);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, heartwood);
  }
  for (const bz of [c + 26, c + 56, c + 86]) {
    strand(g, [[a - 5, 40, bz], [a - 2, 74, bz + 1], [a - 1, 112, bz]], heartwood, 2.1);
    strand(g, [[a - 3, 60, bz + 2], [a - 2, 96, bz + 2]], canopyVine, 1.4);
    g.box(a - 3, 95, bz + 1, a - 2, 98, bz + 3, lilacSilk);
  }

  // 3. Upper 2F floor slab (y = 88..90) + heartwood ceiling joists + 17-tread atelier staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, warmPlank);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, heartwood);
  }
  const stairs = { x: a + 7, z: d - 12, width: 18, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, warmPlank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
  }

  // 4. Recessed arched elven windows with verdigris shutters & hanging silk-drying racks
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 38, 56, d, heartwood, 0x2a9d8f, 1);
    g.box(mid + s * 38 - 8, 52, d + 1, mid + s * 38 + 8, 53, d + 3, heartwood);
    g.box(mid + s * 38 - 7, 54, d + 1, mid + s * 38 + 7, 55, d + 3, s > 0 ? lilacSilk : canopyVine);
    windowBay(g, mid + s * 36, floor + 14, d, heartwood, 0x2a9d8f, 1);
    windowBay(g, mid + s * 36, 56, c, heartwood, 0x2a9d8f, -1);
    windowBay(g, mid + s * 36, floor + 14, c, heartwood, 0x2a9d8f, -1);
  }

  // 5. Front silverloom porch arch + cantilevered 2F brocade airing balcony + unobstructed 1.74m x 2.52m doorway
  g.box(mid - 25, 36, d - 8, mid + 25, 39, d + 20, moonQuoin);
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 81, d + 10);
  g.box(mid - 20, 40, d + 1, mid - 15, 88, d + 15, heartwood);
  g.box(mid + 15, 40, d + 1, mid + 20, 88, d + 15, heartwood);
  g.box(mid - 22, 88, d + 1, mid + 22, 90, d + 17, warmPlank);
  g.box(mid - 22, 91, d + 16, mid + 22, 99, d + 17, heartwood);
  // Draped lavender & starlight-silver dyed silk bolts airing from 2F balcony rail (above y = 83!)
  g.box(mid - 18, 84, d + 17, mid - 8, 97, d + 18, lilacSilk);
  g.box(mid + 8, 84, d + 17, mid + 18, 97, d + 18, silverSilk);
  for (const lx of [mid - 20, mid + 20]) {
    g.box(lx - 1, 64, d + 15, lx + 1, 70, d + 18, starBlue, MAT_GLOW);
    g.box(lx - 2, 71, d + 14, lx + 2, 72, d + 19, veinsilver);
  }

  // 6. Double-curved verdigris scale-tile roof (`lockRoof`, kick: 5, sag: 2) + veinsilver ridge finials
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 5,
    sag: 2,
    cover: verdigrisRoof,
    wall: fluoriteUpper,
    over: 6,
  });
  for (let rx = a; rx <= b; rx += 7) {
    g.box(rx, 179, 74, rx + 2, 183, 76, veinsilver);
  }

  // 7. Northeast (+X/-Z) Octagonal-Chamfered Silverloom Silk-Belfry Spire rising to y = 199
  const tx0 = b + 1;
  const tx1 = 191;
  const tz0 = 10;
  const tz1 = 46;
  g.box(tx0, 0, tz0, tx1, 39, tz1, moonQuoin);
  for (let y = 40; y <= 152; y += 1) {
    for (let z = tz0 + 1; z <= tz1 - 1; z += 1) {
      for (let x = tx0; x <= tx1 - 1; x += 1) {
        const corner =
          Math.min(x - tx0, tx1 - 1 - x) +
          Math.min(z - (tz0 + 1), tz1 - 1 - z);
        if (corner < 6) continue;
        g.set(x, y, z, y % 24 < 3 ? heartwood(x, y, z) : fluoriteLower(x, y, z));
      }
    }
  }
  const bcx = Math.floor((tx0 + tx1) / 2);
  const bcz = Math.floor((tz0 + tz1) / 2);
  g.box(tx0 - 1, 153, tz0, tx1, 156, tz1, heartwood);
  for (const [px, pz] of [
    [bcx - 13, bcz - 13],
    [bcx + 10, bcz - 13],
    [bcx - 13, bcz + 10],
    [bcx + 10, bcz + 10],
  ]) {
    g.box(px, 157, pz, px + 3, 172, pz + 3, heartwood);
  }
  g.box(bcx - 15, 171, bcz - 15, bcx + 15, 172, bcz + 15, heartwood);
  lathe(g, bcx, bcz, [[157, 4], [164, 5], [170, 2]], starBlue, MAT_GLOW);
  for (let s = 0; s <= 23; s += 1) {
    const r = Math.max(1, 16 - Math.floor((s * 15) / 23));
    g.box(bcx - r, 173 + s, bcz - r, bcx + r, 173 + s, bcz + r, s % 6 === 0 ? veinsilver : verdigrisRoof);
  }
  g.box(bcx - 1, 197, bcz - 1, bcx + 1, 199, bcz + 1, starBlue, MAT_GLOW);

  // 8. Interior 1F Starlight Silk-Dyeing Vat & Loom Frame + 2F Jacquard Pattern Gallery
  const wx = mid + 22;
  const wz = c + 46;
  lathe(g, wx, wz, [[40, 13], [45, 14], [47, 12]], moonQuoin);
  lathe(g, wx, wz, [[41, 10], [45, 10]], starBlue, MAT_GLOW);
  g.box(mid - 16, 40, c + 8, mid - 14, 72, c + 12, heartwood);
  g.box(mid + 2, 40, c + 8, mid + 4, 72, c + 12, heartwood);
  g.box(mid - 16, 68, c + 8, mid + 4, 71, c + 12, heartwood);
  g.box(mid - 13, 46, c + 9, mid + 1, 67, c + 10, lilacSilk);

  // 2F Master brocade inspection table & glowing starlight lamp
  g.box(wx - 12, floor + 1, wz - 7, wx + 12, floor + 13, wz + 7, heartwood);
  g.box(wx - 14, floor + 13, wz - 9, wx + 14, floor + 15, wz + 9, warmPlank);
  g.box(wx - 6, floor + 16, wz - 4, wx + 6, floor + 16, wz + 4, lilacSilk);
  g.box(wx + 8, floor + 16, wz, wx + 10, floor + 21, wz + 2, starBlue, MAT_GLOW);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 81, d + 10);

  const secondFloorM = +((floor - grade + 1) * ATELIER_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * ATELIER_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'silverloom_dye_and_loom_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'starlight_jacquard_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz },
      { floor: 1, x: wx, z: wz },
    ],
    doorClearanceMeters: { width: +(29 * ATELIER_VS).toFixed(4), height: +(42 * ATELIER_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * ATELIER_VS).toFixed(4), +((d - c - 9) * ATELIER_VS).toFixed(4)],
  };

  return finalizeSubmergedBuilding(id, g, ctx, ATELIER_ORIGIN_Y, { interiorMeta });
}

/**
 * 2. c4_eb_prem_moonpetal_perfumery_boutique (翠环花露香氛与丝绸精品可租铺, 262 x 176 x 212, vs = 0.055m)
 * Two-story enterable `LeasablePremisesArchetypeBase` floral perfumery boutique (`-2.20m` exact submerged
 * moonstone plinth at `40 * 0.055m = 2.20m`), crystal essence display vitrines, carved lease-signboard bracket,
 * vine-blossom awning, East Floral Distillation Conservatory Wing, and 2F perfume-aging dew terrace
 * (`>19%` 3-axis & vertex separation from Atelier #1).
 */
function buildMoonpetalPerfumeryBoutiqueV3(id, ctx) {
  const W = 248;
  const H = 176;
  const D = 204;
  const a = 20;
  const b = 180; // inner 151 * 0.055 = 8.305m >= 7.5m
  const c = 18;
  const d = 142; // inner 115 * 0.055 = 6.325m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 103
  const grade = 40;
  const treads = 18;
  const floor = grade - 1 + treads * 3; // 93 (2.97m >= 2.6m)
  const plate = 145; // (145 - 93 - 1) * 0.055 = 2.805m >= 2.6m

  const g = grid(W, H, D, BOUTIQUE_VS);
  const boutiqueStone = dressedFluorite(0xd8e3de, 0xeef5f1);
  const mossQuoin = ashlarCourse(0x8aa196);
  const heartwood = heartwoodTimber(0x5c3e26);
  const warmOak = heartwoodTimber(0x8c633f);
  const mossyScaleRoof = leafScaleRoof(0x21705c, 0x3ba184);
  const vineCanopy = paint('thatch', 0x3b8a60);
  const moonOrchid = paint('silk', 0xd8b4fe);
  const rosePetal = paint('silk', 0xf472b6);
  const copperStill = chasedVeinsilver(0xc48b48);
  const essenceGlow = paint('glaze', 0xe9d5ff);

  // 1. Submerged -2.20m mossy moonstone & root plinth + ground boutique deck at y = 39
  sculptSanctumRootFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 6,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x6f857a,
    stoneHi: 0x90a89c,
    mossHex: 0x40916c,
    rootHex: 0x523722,
  });
  g.box(a, 36, c, b + 58, 39, d + 38, warmOak);

  // 2. 5-cell thick moonstone & curved heartwood half-timber boutique walls
  g.box(a, 40, c, b, plate + 1, d, boutiqueStone);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 2, qz + 5, heartwood);
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, heartwood);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, heartwood);
  }
  for (let tx = a + 22; tx <= b - 22; tx += 24) {
    g.box(tx, floor + 3, d, tx + 2, plate - 5, d + 1, heartwood);
    g.box(tx, floor + 3, c - 1, tx + 2, plate - 5, c, heartwood);
  }

  // 3. Upper 2F boutique slab (y = 91..93) + ceiling joists + 18-tread perfumery staircase (`38` cells headroom = 2.09m!)
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, warmOak);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, heartwood);
  }
  const stairs = { x: a + 8, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, warmOak);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
  }

  // 4. Perfume vitrine display windows & blooming moon-orchid flower boxes + carved wooden lease signboard!
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 48, 56, d, heartwood, 0x2d6a4f, 1);
    g.box(mid + s * 48 - 9, 51, d + 1, mid + s * 48 + 9, 53, d + 4, heartwood);
    g.box(mid + s * 48 - 8, 54, d + 1, mid + s * 48 + 8, 56, d + 4, s < 0 ? moonOrchid : rosePetal);
    windowBay(g, mid + s * 44, floor + 15, d, heartwood, 0x2a9d8f, 1);
    windowBay(g, mid + s * 44, 56, c, heartwood, 0x2d6a4f, -1);
    windowBay(g, mid + s * 44, floor + 15, c, heartwood, 0x2a9d8f, -1);
  }
  // Carved heartwood lease signboard post & hanging plaque on West-Front (`x = a + 8..22, z = d + 2..14`)
  g.box(a + 8, 40, d + 2, a + 11, 82, d + 5, heartwood);
  g.box(a + 8, 78, d + 5, a + 24, 81, d + 14, heartwood);
  g.box(a + 12, 66, d + 8, a + 22, 77, d + 12, warmOak);
  g.box(a + 14, 69, d + 12, a + 20, 74, d + 13, copperStill);

  // 5. Vine-blossom boutique awning + unobstructed 1.815m x 2.53m portal (mid-16..mid+16, y=40..85)
  g.box(mid - 26, 36, d - 6, mid + 26, 39, d + 24, mossQuoin);
  g.clearBox(mid - 16, 40, d - 6, mid + 16, 85, d + 10);
  g.box(mid - 22, 40, d + 16, mid - 18, 88, d + 20, heartwood);
  g.box(mid + 18, 40, d + 16, mid + 22, 88, d + 20, heartwood);
  for (let pz = 0; pz <= 22; pz += 1) {
    const py = 91 - Math.floor(pz / 4);
    g.box(mid - 25, py, d + pz, mid + 25, py + 2, d + pz, pz % 5 === 0 ? moonOrchid : vineCanopy);
  }
  for (const lx of [mid - 22, mid + 22]) {
    g.box(lx - 1, 66, d + 20, lx + 1, 71, d + 22, essenceGlow, MAT_GLOW);
    g.box(lx - 2, 72, d + 19, lx + 2, 73, d + 23, copperStill);
  }

  // 6. Hipped-kick mossy verdigris leaf-scale roof (`lockRoof`, hip: true, kick: 4)
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    hip: true,
    kick: 4,
    sag: 1,
    cover: mossyScaleRoof,
    wall: boutiqueStone,
    over: 6,
  });

  // 7. Wide East & Front L-Wing Floral Distillation Conservatory Pavilion (`x = b + 1 .. 240, z = c + 14 .. d + 34`)
  g.box(b + 1, 52, d + 32, 240, 54, d + 34, heartwood);
  g.box(238, 52, c + 14, 240, 54, d + 34, heartwood);
  for (let vz = c + 18; vz <= d + 30; vz += 10) {
    g.box(238, 40, vz, 240, 52, vz + 2, warmOak);
  }
  for (const pz of [c + 16, c + 64, c + 108, d + 28]) {
    g.box(235, 40, pz, 239, 80, pz + 4, heartwood);
  }
  for (let dx = 0; dx <= 58; dx += 1) {
    const ry = 95 - Math.floor((dx * 16) / 58);
    g.box(b + 1 + dx, ry, c + 14, b + 1 + dx, ry + 2, d + 32, dx % 9 === 0 ? vineCanopy : mossyScaleRoof);
  }
  // Twin copper & crystal alembic floral essence stills (`lathe`) + terraced orchid beds inside conservatory!
  for (const sz of [c + 38, c + 82]) {
    g.box(b + 14, 40, sz - 8, b + 34, 48, sz + 8, mossQuoin);
    lathe(g, b + 24, sz, [[48, 7], [55, 8], [62, 4], [69, 2]], copperStill);
    g.ellipsoid(b + 24, 57, sz, 4.5, 4.5, 4.5, essenceGlow, MAT_GLOW);
  }
  for (let rx = b + 12; rx <= b + 42; rx += 10) {
    g.box(rx, 40, d + 6, rx + 4, 47, d + 24, heartwood);
    g.box(rx, 48, d + 7, rx + 4, 52, d + 23, rx % 20 === 0 ? rosePetal : moonOrchid);
  }

  // 8. Interior 1F Perfumery Blending Counter & Flacon Rack + 2F Essence Aging Salon
  const wx = mid + 28;
  const wz = c + 50;
  g.box(wx - 16, 40, wz - 6, wx + 16, 53, wz + 6, heartwood);
  g.box(wx - 18, 53, wz - 8, wx + 18, 55, wz + 8, warmOak);
  for (const fx of [wx - 10, wx - 2, wx + 6]) {
    lathe(g, fx, wz, [[56, 2.2], [60, 1.4], [63, 2.0]], essenceGlow, MAT_GLOW);
  }
  g.box(wx - 12, floor + 1, wz - 7, wx + 12, floor + 13, wz + 7, heartwood);
  g.box(wx - 14, floor + 13, wz - 9, wx + 14, floor + 15, wz + 9, warmOak);
  g.box(wx - 6, floor + 16, wz - 4, wx + 6, floor + 17, wz + 4, moonOrchid);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 38, tz1);
  }
  g.clearBox(mid - 16, 40, d - 6, mid + 16, 85, d + 10);

  const secondFloorM = +((floor - grade + 1) * BOUTIQUE_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BOUTIQUE_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'moonpetal_perfumery_showroom', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'dew_essence_blending_salon', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz },
      { floor: 1, x: wx, z: wz },
    ],
    doorClearanceMeters: { width: +(33 * BOUTIQUE_VS).toFixed(4), height: +(46 * BOUTIQUE_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BOUTIQUE_VS).toFixed(4), +((d - c - 9) * BOUTIQUE_VS).toFixed(4)],
  };

  return finalizeSubmergedBuilding(id, g, ctx, BOUTIQUE_ORIGIN_Y, { interiorMeta });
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
  g.box(20, 29, 68, 68, 30, 76, orchidSilk);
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
 * V3 SPEC REGISTRY & UPGRADE ADAPTER (11 ITEMS; `wisteria.js` EXEMPLAR UNTOUCHED!)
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

  // Preserve trigger colliders (such as boutique lease_signboard_trigger)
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
    d: 130,
    xMin: 0,
    zMin: 0,
    doorHalfCells: 14,
    doorHeightCells: 42,
    secondTopY: 3.06,
    span: [194, 200, 158],
  },
  c4_eb_prem_moonpetal_perfumery_boutique: {
    build: buildMoonpetalPerfumeryBoutiqueV3,
    vs: BOUTIQUE_VS,
    originY: BOUTIQUE_ORIGIN_Y,
    isBuilding: true,
    a: 20,
    b: 180,
    c: 18,
    d: 142,
    xMin: 0,
    zMin: 0,
    doorHalfCells: 16,
    doorHeightCells: 46,
    secondTopY: 2.97,
    span: [248, 174, 204],
  },
  c4_eb_furn_heartwood_jacquard_silk_loom: {
    build: buildHeartwoodJacquardSilkLoomV3,
    vs: 0.017,
    span: [71, 112, 73],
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
  },
  c4_eb_inst_moonwillow_curved_lyre_harp: {
    build: buildMoonwillowCurvedLyreHarpV3,
    vs: 0.0056,
    span: [61, 102, 17],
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

export function upgradeStarlightSanctumEntry(entry) {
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
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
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
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual: wrapBuildVisual,
  });
}
