/**
 * @file src/content/packs/premises/artisan_field_stations/stationsA.js
 * Shared pure-JS micro-voxel craft helpers + stations 1-3 of `pack_artisan_field_stations`:
 *   1. art_sta_alchemist_field_distillery
 *   2. art_sta_fletcher_bowyer_workbench
 *   3. art_sta_runesmith_enchanting_lectern
 *
 * Zero Three.js imports, zero matte_voxel, zero static water, strictly 6-connected
 * and grounded at y === 0 (rawPruned === 0) at LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_STATION_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeStationGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_STATION_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_artisan_field_stations`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function makeStationPalettes() {
  return {
    // Oak, Mistfen aged timber, Emerald Bough heartwood, dark walnut
    oakXY: paint('timber', 0x7a5433, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x704c2d, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x89603b, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x4c321d, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x452d1a, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x523620, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 }),
    mistOakXY: paint('timber', 0x5f4e39, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.09 }),
    mistOakXZ: paint('timber', 0x6c5942, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.09 }),
    heartXY: paint('timber', 0x884829, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 }),
    heartXZ: paint('timber', 0x985332, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.07 }),
    heartDark: paint('timber', 0x5b2f1a, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    yewStave: paint('timber', 0xa66b38, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.06 }),
    yewLight: paint('endgrain', 0xd6b078, { variance: 0.05 }),
    endgrain: paint('endgrain', 0xb68a59, { variance: 0.08 }),
    endgrainBlock: paint('endgrain', 0xc29563, { variance: 0.07 }),
    shaving: paint('endgrain', 0xe2c794, { variance: 0.05 }),
    logBark: paint('timber', 0x4f3825, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.11 }),
    peeledLog: paint('timber', 0x8f6b46, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    // Stone & ashlar
    mistStoneXZ: paint('ashlar', 0x666d66, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.09 }),
    mistStoneXY: paint('ashlar', 0x5a615b, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    mossStone: paint('ashlar', 0x50614c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    astralXZ: paint('ashlar', 0xb8bec8, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    astralXY: paint('ashlar', 0xadb4c0, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.05 }),
    astralTrim: paint('ashlar', 0xcfd5df, { plane: 'xy', courseH: 3, blockW: 8, mortar: false, variance: 0.04 }),
    astralDark: paint('ashlar', 0x626b7d, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    cobbleXZ: paint('ashlar', 0x7c7568, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    hearthStone: paint('ashlar', 0x5c5853, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    sootStone: paint('ashlar', 0x353230, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    soil: paint('plaster', 0x4c3a2b, { plane: 'xz', variance: 0.10 }),
    sawdust: paint('plaster', 0x8d6e47, { plane: 'xz', variance: 0.09 }),
    salt: paint('plaster', 0xdbd7cc, { plane: 'xz', variance: 0.05 }),
    // Plaster / parchment / bread / garlic (all channels <= 0xf0)
    parchment: paint('plaster', 0xdfd3b4, { plane: 'xy', variance: 0.04 }),
    parchmentEdge: paint('plaster', 0xc9b994, { plane: 'xy', variance: 0.05 }),
    breadCrust: paint('plaster', 0xb67236, { plane: 'xz', variance: 0.09 }),
    cheese: paint('plaster', 0xd8ab44, { plane: 'xz', variance: 0.05 }),
    garlic: paint('plaster', 0xdcd4c2, { plane: 'xy', variance: 0.05 }),
    bone: paint('plaster', 0xd8cfb8, { plane: 'xy', variance: 0.04 }),
    // Metals (canonical: iron, forged_metal, brass, metal)
    copper: paint('metal', 0xb8663b, { variance: 0.08 }),
    copperBright: paint('metal', 0xd07e4c, { variance: 0.06 }),
    copperDark: paint('metal', 0x7e4022, { variance: 0.08 }),
    verdigris: paint('metal', 0x4b7f6f, { variance: 0.08 }),
    brass: paint('metal', 0xc89a3e, { variance: 0.07 }),
    brassBright: paint('metal', 0xdfba5f, { variance: 0.05 }),
    bronze: paint('metal', 0x8f6b34, { variance: 0.07 }),
    iron: paint('metal', 0x3b4048, { variance: 0.07 }),
    ironDark: paint('metal', 0x24272c, { variance: 0.06 }),
    steel: paint('metal', 0xb4bcc6, { variance: 0.06 }),
    steelEdge: paint('metal', 0xd2dae4, { variance: 0.03 }),
    // Glazed ceramics & jade
    jade: paint('glaze', 0x3e8c6d, { variance: 0.07 }),
    jadeLight: paint('glaze', 0x5aa886, { variance: 0.06 }),
    jadeDark: paint('glaze', 0x275e48, { variance: 0.07 }),
    ceramicCobalt: paint('glaze', 0x355c82, { variance: 0.07 }),
    ceramicOchre: paint('glaze', 0xb87a38, { variance: 0.07 }),
    ceramicSage: paint('glaze', 0x5d825f, { variance: 0.07 }),
    ceramicAmber: paint('glaze', 0x8f562c, { variance: 0.08 }),
    stewBroth: paint('glaze', 0x915422, { variance: 0.11 }),
    stewRich: paint('glaze', 0x6f3918, { variance: 0.09 }),
    // Textiles & rope
    rope: paint('thatch', 0xb0925c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeDark: paint('thatch', 0x765c36, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    linen: paint('plaster', 0xd4cbb6, { plane: 'xy', variance: 0.05 }),
    crimsonCloth: paint('silk', 0x8a242c, { variance: 0.07 }),
    indigoSilk: paint('silk', 0x243460, { variance: 0.07 }),
    goldTrim: paint('silk', 0xd4a644, { variance: 0.05 }),
    // Leather, fur & hide
    hideWarm: paint('fur', 0xa66e42, { variance: 0.09 }),
    hideRusset: paint('fur', 0x844b28, { variance: 0.09 }),
    hideCream: paint('fur', 0xcfa474, { variance: 0.07 }),
    hideDark: paint('fur', 0x4f301b, { variance: 0.08 }),
    hideOchre: paint('fur', 0xb48440, { variance: 0.08 }),
    leatherNavy: paint('fur', 0x28324c, { variance: 0.07 }),
    roastMeat: paint('fur', 0x8c3c1e, { variance: 0.11 }),
    roastChar: paint('fur', 0x421f13, { variance: 0.09 }),
    // Glass (translucent shell)
    glassClear: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc8e4ec : 0xb2d4e0,
    glassPrism: (x, y, z) => ((x + y * 2 + z) & 1) === 0 ? 0xb8dcf5 : 0x9ac6ee,
    // Foliage, herbs, peppers
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x35612e : 0x437039,
    herbMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4c823b : 0x5d9447,
    herbTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x70a850 : 0x80b660,
    pepperRed: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc82a20 : 0xa61f18,
    pepperOrange: (x, y, z) => ((x + z) & 1) === 0 ? 0xd85c1e : 0xc04618,
    spiceTurmeric: (x, y, z) => ((x + z) & 1) === 0 ? 0xd8a21e : 0xc68e16,
    spicePaprika: (x, y, z) => ((x + z) & 1) === 0 ? 0xb82e1e : 0x9e2418,
    carrot: () => 0xd86d24,
    // Emissive runes & embers
    emberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffd268 : 0xffaa30,
    emberOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff6b1a : 0xe84812,
    cyanGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x3be6dc : 0x1fc4c9,
    emeraldGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x46e084 : 0x24b862,
    sapphireGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x4aa8ff : 0x2b76e8,
    sapphireBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x92d4ff : 0x60b4ff,
    goldGlow: () => 0xf2c852,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function drawCap(g, x, y, z, r, colorFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, x + dx, y, z + dz, colorFn, matKey);
      }
    }
  }
}

export function drawHollowRing(g, cx, y, cz, rOuter, rInner, colorFn, matKey) {
  const ir = Math.ceil(rOuter + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter + 0.15 && d >= rInner - 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

/**
 * 6-connected tapered beam using explicit orthogonal axis steps to prevent diagonal breaks.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.8));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * 6-connected rounded rectangular stone or timber work pad strictly grounded at y = 0..topY.
 */
export function drawRectPad(g, x0, z0, x1, z1, topY, floorFn, floorMat, curbFn, curbMat, opts = {}) {
  const cornerR = opts.cornerR ?? 4;
  const curbW = opts.curbW ?? 3;
  for (let z = Math.floor(z0); z <= Math.ceil(z1); z += 1) {
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x += 1) {
      const ix = Math.max(x0 + cornerR, Math.min(x1 - cornerR, x));
      const iz = Math.max(z0 + cornerR, Math.min(z1 - cornerR, z));
      const cd = Math.hypot(x - ix, z - iz);
      if (cd > cornerR + 0.25) continue;
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const isCurb = edgeDist < curbW || cd > cornerR - curbW + 0.35;
      for (let y = 0; y <= topY; y += 1) {
        setSafe(g, x, y, z, isCurb ? curbFn : floorFn, isCurb ? curbMat : floorMat);
      }
    }
  }
}

/**
 * 6-connected closed rope lashing wrap using `strand()`.
 */
export function drawRopeLashing(g, cx, cy, cz, radius, wraps, colorFn, matKey = 'thatch', tiltAmp = 0.5, axis = 'y') {
  const segs = Math.max(16, Math.round(radius * 10));
  for (let w = 0; w < wraps; w += 1) {
    const off = (w - (wraps - 1) * 0.5) * 1.1;
    const pts = [];
    for (let s = 0; s <= segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const tilt = Math.sin(a + w * 1.2) * tiltAmp;
      if (axis === 'y') {
        pts.push([Math.round(cx + Math.cos(a) * radius), Math.round(cy + off + tilt), Math.round(cz + Math.sin(a) * radius)]);
      } else if (axis === 'x') {
        pts.push([Math.round(cx + off + tilt), Math.round(cy + Math.cos(a) * radius), Math.round(cz + Math.sin(a) * radius)]);
      } else {
        pts.push([Math.round(cx + Math.cos(a) * radius), Math.round(cy + Math.sin(a) * radius), Math.round(cz + off + tilt)]);
      }
    }
    strand(g, pts, colorFn, 0, matKey);
  }
}

/**
 * 6-connected polyline tube using explicit orthogonal intermediate steps + spherical brush.
 */
export function drawSupercoverTube(g, pts, r, colorFn, matKey) {
  if (!pts || pts.length < 2) return;
  for (let i = 1; i < pts.length; i += 1) {
    drawBeam(g, pts[i - 1], pts[i], r, r, colorFn, matKey);
  }
}

/**
 * Sculpted reagent flask (glass shell enclosing optional glowing reagent core, cork stopper).
 */
export function drawReagentFlask(g, cx, yBase, cz, bellyR, bellyH, neckH, coreFn, P, opts = {}) {
  const ir = Math.ceil(bellyR + 1);
  const cy = yBase + Math.max(1.5, bellyH * 0.48);
  const ry = Math.max(1.6, bellyH * 0.52);

  // Solid base ring for guaranteed 6-connected seating
  drawCap(g, cx, yBase, cz, Math.max(1.2, bellyR * 0.55), P.glassClear, 'glass');

  // Round-bottom glass bulb + glowing internal liquid core
  for (let dy = 0; dy <= Math.ceil(bellyH); dy += 1) {
    const y = yBase + dy;
    const ny = (y - cy) / ry;
    if (Math.abs(ny) > 1.05) continue;
    const r = Math.max(1.0, bellyR * Math.sqrt(Math.max(0.0, 1.0 - ny * ny)));
    const isFlaskCore = coreFn && dy >= 1 && dy <= Math.round(bellyH * (opts.fillRatio ?? 0.68));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          if (isFlaskCore && d <= Math.max(0.6, r - 0.85)) {
            setSafe(g, cx + dx, y, cz + dz, coreFn, 'emissive_rune');
          } else if (d >= r - 1.05 || dy === 0 || !coreFn) {
            setSafe(g, cx + dx, y, cz + dz, P.glassClear, 'glass');
          } else {
            setSafe(g, cx + dx, y, cz + dz, P.glassClear, 'glass');
          }
        }
      }
    }
  }

  // Flask neck + flared pouring lip
  const neckStart = yBase + Math.round(bellyH) - 1;
  const neckR = Math.max(1.0, bellyR * 0.36);
  for (let y = neckStart; y <= neckStart + neckH; y += 1) {
    const r = y === neckStart + neckH ? neckR + 0.6 : neckR;
    drawCap(g, cx, y, cz, r, P.glassClear, 'glass');
  }

  // Optional wooden/cork stopper
  if (opts.cork !== false) {
    const topY = neckStart + neckH + 1;
    drawCap(g, cx, topY, cz, Math.max(0.9, neckR * 0.88), P.peeledLog, 'timber');
    drawCap(g, cx, topY + 1, cz, Math.max(0.85, neckR * 0.72), P.peeledLog, 'timber');
  }
}

/**
 * Shared finalizer for artisan stations: verifies exact prune statistics, tags
 * `rawPruned` & `droppedVoxels` on handle and `userData`, and calls `finish()`.
 */
export function finishStation(id, g, ctx = {}, extra = {}) {
  const beforeCount = countGridOccupied(g);
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  const rawPruned = Math.max(
    0,
    pruneStats?.pruned ?? (beforeCount - afterCount)
  );
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats: { kept: pruneStats?.kept ?? afterCount, pruned: rawPruned },
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
  }
  return handle;
}

function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

/**
 * 1. `art_sta_alchemist_field_distillery` (~2.4m x 1.6m x 2.1m)
 * Tiered Mistfen oak-and-copper alembic bench featuring a glowing ember heating stand,
 * hammered copper retort, 6-connected coiled glass condenser tube, jade pestle bowl,
 * and glowing cyan/emerald reagent flasks.
 */
export function buildAlchemistFieldDistillery(ctx = {}) {
  const id = 'art_sta_alchemist_field_distillery';
  const VS = 0.025;
  const g = makeStationGrid(104, 92, 72, VS, [
    'timber', 'endgrain', 'ashlar', 'stone', 'brass', 'iron',
    'glass', 'emissive_rune', 'glaze', 'foliage', 'plaster', 'fabric',
  ]);
  const P = makeStationPalettes();

  // Mistfen moss-stone floor apron (y = 0..1, 96 x 64 vox = 2.40m x 1.60m)
  drawRectPad(g, 4, 4, 99, 67, 1, P.mistStoneXZ, 'ashlar', P.mossStone, 'stone', {
    cornerR: 5,
    curbW: 3,
  });

  // Heavy Mistfen oak bench legs (y = 2..31, 4x4 corner posts + center rear post)
  const legCoords = [
    [10, 12], [90, 12], [10, 56], [90, 56], [50, 12],
  ];
  for (const [lx, lz] of legCoords) {
    g.box(lx, 2, lz, lx + 3, 31, lz + 3, P.oakDarkXY, 'timber');
    // Iron base shoe ferrules
    g.box(lx - 1, 2, lz - 1, lx + 4, 4, lz + 4, P.ironDark, 'iron');
    // Brass corner bracket collars beneath tabletop
    g.box(lx - 1, 28, lz - 1, lx + 4, 30, lz + 4, P.brass, 'brass');
  }

  // Lower stretchers & full-width reagent storage plank shelf (y = 10..11)
  g.box(10, 10, 12, 93, 11, 59, P.mistOakXZ, 'timber');
  g.box(10, 9, 12, 93, 9, 14, P.oakDarkXY, 'timber');
  g.box(10, 9, 57, 93, 9, 59, P.oakDarkXY, 'timber');
  // Cross slats along front/back apron under main benchtop
  g.box(10, 27, 12, 93, 30, 15, P.oakDarkXY, 'timber');
  g.box(10, 27, 56, 93, 30, 59, P.oakDarkXY, 'timber');
  g.box(10, 27, 12, 13, 30, 59, P.oakDarkZY, 'timber');
  g.box(90, 27, 12, 93, 30, 59, P.oakDarkZY, 'timber');
  // Decorative front drawers with brass ring pulls
  for (const dx of [34, 60]) {
    g.box(dx, 26, 58, dx + 18, 30, 60, P.mistOakXY, 'timber');
    g.box(dx + 7, 27, 61, dx + 11, 29, 61, P.brassBright, 'brass');
  }

  // Main oak bench deck (y = 32..34, 90 x 54 vox)
  g.box(7, 32, 9, 96, 33, 62, P.mistOakXZ, 'timber');
  g.box(8, 34, 10, 95, 34, 61, P.oakXZ, 'timber');
  // Brass edge rivets and endgrain trim along front lip
  g.box(7, 32, 62, 96, 34, 62, P.endgrain, 'endgrain');
  for (let x = 14; x <= 90; x += 12) {
    setSafe(g, x, 33, 63, P.brass, 'brass');
  }

  // Rear tiered reagent rack frame (y = 35..68, z = 10..24)
  g.box(9, 35, 10, 12, 67, 14, P.oakDarkXY, 'timber');
  g.box(91, 35, 10, 94, 67, 14, P.oakDarkXY, 'timber');
  g.box(50, 35, 10, 53, 63, 14, P.oakDarkXY, 'timber');
  // Back planked pegboard lip (low backsplash y = 35..44)
  g.box(13, 35, 10, 90, 44, 11, P.mistOakXY, 'timber');
  // Upper oak shelf (y = 54..55) + crown shelf (y = 67..68)
  g.box(9, 54, 10, 94, 55, 25, P.mistOakXZ, 'timber');
  g.box(9, 67, 10, 94, 68, 22, P.mistOakXZ, 'timber');
  g.box(8, 69, 9, 95, 70, 23, P.oakDarkXZ, 'timber');
  // Angled side brackets supporting shelves
  drawBeam(g, [11, 46, 13], [11, 54, 24], 0.9, 0.9, P.oakDarkZY, 'timber');
  drawBeam(g, [92, 46, 13], [92, 54, 24], 0.9, 0.9, P.oakDarkZY, 'timber');
  drawBeam(g, [51, 47, 13], [51, 54, 23], 0.85, 0.85, P.oakDarkZY, 'timber');
  // Thin brass retaining guard rails along upper shelf fronts so flasks read secured
  drawBeam(g, [10, 58, 24], [93, 58, 24], 0.65, 0.65, P.brass, 'brass');
  for (const bx of [12, 32, 52, 72, 91]) {
    g.box(bx, 55, 23, bx, 58, 24, P.brassBright, 'brass');
  }

  // --- Lower Shelf Storage Crates & Reagent Jars (y = 12..24) ---
  g.box(16, 12, 22, 34, 21, 38, P.oakXY, 'timber');
  g.clearBox(18, 14, 24, 32, 21, 36);
  // Dried Mistfen ferns & moss stacked inside crate
  g.ellipsoid(23, 18, 30, 4.5, 4.0, 4.2, P.herbMid, 'foliage');
  g.ellipsoid(28, 19, 28, 3.8, 3.8, 3.5, P.herbDark, 'foliage');
  g.ellipsoid(25, 21, 32, 3.2, 2.5, 3.0, P.herbTip, 'foliage');
  // Ceramic apothecary storage crocks on lower shelf
  drawCap(g, 46, 12, 32, 4.2, P.ceramicCobalt, 'glaze');
  for (let y = 13; y <= 21; y += 1) {
    drawCap(g, 46, y, 32, y > 19 ? 2.6 : 4.2 - (y === 19 ? 0.6 : 0), P.ceramicCobalt, 'glaze');
  }
  drawCap(g, 46, 22, 32, 2.3, P.peeledLog, 'timber');
  drawReagentFlask(g, 66, 12, 32, 5.0, 9.5, 4, P.emeraldGlow, P, { fillRatio: 0.72 });
  drawReagentFlask(g, 80, 12, 34, 4.2, 8.0, 3, P.cyanGlow, P, { fillRatio: 0.65 });

  // --- Hero Left Assembly: Glowing Ember Heating Stand & Hammered Copper Retort ---
  const retX = 28;
  const retZ = 40;
  // Insulated dark hearthstone base pad (y = 35..36)
  drawCap(g, retX, 35, retZ, 12.5, P.hearthStone, 'stone');
  drawHollowRing(g, retX, 36, retZ, 11.8, 8.2, P.sootStone, 'stone');
  // Glowing ember coal bed inside fire ring (y = 36..38)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 7.8) {
        const isAsh = d > 6.3 && hash2(dx, dz, 7) > 0.45;
        setSafe(g, retX + dx, 36, retZ + dz, isAsh ? P.sootStone : P.emberOuter, isAsh ? 'stone' : 'emissive_rune');
        if (d <= 5.8) {
          setSafe(g, retX + dx, 37, retZ + dz, d < 3.4 ? P.emberCore : P.emberOuter, 'emissive_rune');
        }
        if (d <= 3.6 && hash2(dx, dz, 13) > 0.35) {
          setSafe(g, retX + dx, 38, retZ + dz, P.emberCore, 'emissive_rune');
        }
      }
    }
  }
  // Forged iron tripod heating stand rising from stone ring to cradle boiler (y = 36..49)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const lx = retX + Math.cos(a) * 10.6;
    const lz = retZ + Math.sin(a) * 10.6;
    const ux = retX + Math.cos(a) * 8.8;
    const uz = retZ + Math.sin(a) * 8.8;
    drawBeam(g, [lx, 36, lz], [ux, 46, uz], 1.1, 1.0, P.ironDark, 'iron');
    drawCap(g, Math.round(lx), 36, Math.round(lz), 1.6, P.iron, 'iron');
  }
  drawHollowRing(g, retX, 45, retZ, 9.6, 7.6, P.iron, 'iron');
  // Crossed iron grate bars beneath copper boiler
  drawBeam(g, [retX - 8, 44, retZ], [retX + 8, 44, retZ], 0.85, 0.85, P.ironDark, 'iron');
  drawBeam(g, [retX, 44, retZ - 8], [retX, 44, retZ + 8], 0.85, 0.85, P.ironDark, 'iron');
  // Small glowing tongues licking up under copper boiler
  drawBeam(g, [retX - 3, 38, retZ + 1], [retX - 2, 44, retZ], 0.9, 0.6, P.emberOuter, 'emissive_rune');
  drawBeam(g, [retX + 2, 38, retZ - 1], [retX + 1, 44, retZ], 0.9, 0.6, P.emberCore, 'emissive_rune');

  // Hammered copper alembic retort belly (y = 45..64, riveted mid-band)
  for (let y = 45; y <= 63; y += 1) {
    const ny = (y - 54) / 9.2;
    const r = Math.max(2.0, 10.0 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.96)));
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          const isBand = y === 53 || y === 54;
          const isVerdigris = y <= 47 && hash2(dx, dz, 29) > 0.72;
          const col = isBand ? P.brass : (isVerdigris ? P.verdigris : (y > 57 ? P.copperBright : P.copper));
          setSafe(g, retX + dx, y, retZ + dz, col, 'brass');
        }
      }
    }
  }
  // Rivets around belly flange + pressure gauge dial on front
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    setSafe(g, retX + Math.cos(a) * 10.6, 53.5, retZ + Math.sin(a) * 10.6, P.brassBright, 'brass');
  }
  g.ellipsoid(retX, 55, retZ + 10, 2.4, 2.4, 1.0, P.brass, 'brass');
  drawCap(g, retX, 55, retZ + 11, 1.2, P.parchment, 'plaster');
  setSafe(g, retX, 56, retZ + 11, P.ironDark, 'iron');

  // Bulbous copper alembic helm rising cleanly above boiler (y = 63..77)
  for (let y = 63; y <= 76; y += 1) {
    const t = (y - 63) / 13;
    const r = t < 0.35
      ? lerp(4.2, 6.2, t / 0.35)
      : lerp(6.2, 2.2, (t - 0.35) / 0.65);
    drawCap(g, retX, y, retZ, r, t > 0.65 ? P.copperBright : P.copper, 'brass');
  }
  drawHollowRing(g, retX, 63, retZ, 5.8, 3.8, P.brassBright, 'brass');
  // Thickened brass crown flange where copper swan-neck exits helm
  drawCap(g, retX + 1, 76, retZ, 2.4, P.brassBright, 'brass');
  // Sight-glass glowing cyan viewport inlaid in boiler neck
  g.box(retX - 1, 66, retZ + 5, retX + 1, 69, retZ + 6, P.cyanGlow, 'emissive_rune');

  // --- Center Bridge: Swan-Neck Copper Vapor Pipe -> 6-Connected Coiled Glass Condenser ---
  const swanPts = [
    [retX + 1, 76, retZ],
    [retX + 7, 81, retZ],
    [retX + 15, 81, retZ],
    [retX + 22, 77, retZ],
    [retX + 26, 72, retZ],
  ];
  drawSupercoverTube(g, swanPts, 1.35, P.copperBright, 'brass');
  // Brass union flange at condenser entrance
  drawCap(g, 54, 71, retZ, 2.6, P.brassBright, 'brass');
  drawCap(g, 54, 72, retZ, 2.4, P.brass, 'brass');

  // Iron & brass vertical clamp-stand pillar grounded firmly on bench deck (x = 64, z = 34)
  const stX = 64;
  const stZ = 33;
  g.box(stX - 6, 35, stZ - 5, stX + 6, 36, stZ + 6, P.ironDark, 'iron');
  drawBeam(g, [stX, 36, stZ], [stX, 78, stZ], 1.15, 1.0, P.iron, 'iron');
  drawCap(g, stX, 79, stZ, 1.8, P.brassBright, 'brass');
  // Upper & lower brass clamp arms gripping condenser column & helix
  drawBeam(g, [stX, 70, stZ], [54, 70, retZ], 0.9, 0.85, P.brass, 'brass');
  drawBeam(g, [stX, 55, stZ], [54, 55, retZ], 0.85, 0.8, P.brass, 'brass');
  drawHollowRing(g, 54, 55, retZ, 6.2, 4.7, P.brass, 'brass');

  // Central cyan vapor spine + 3-turn 6-connected helical coiled glass condenser tube
  const coilCx = 54;
  const coilCz = retZ;
  const coilY0 = 49;
  const coilY1 = 70;
  const coilTurns = 3.2;
  const coilPts = [];
  const coilSamples = 78;
  for (let i = 0; i <= coilSamples; i += 1) {
    const t = i / coilSamples;
    const ang = t * coilTurns * Math.PI * 2;
    const rx = lerp(5.0, 4.2, t * 0.2);
    const px = coilCx + Math.cos(ang) * rx;
    const py = lerp(coilY1, coilY0, t);
    const pz = coilCz + Math.sin(ang) * rx;
    coilPts.push([Math.round(px), Math.round(py), Math.round(pz)]);
  }
  // Connect top flange directly into coil start and coil end directly into receiving flask neck
  drawBeam(g, [54, 71, coilCz], coilPts[0], 1.1, 1.1, P.glassClear, 'glass');
  // Outer thick translucent glass coil (radius 1.15 guarantees solid survival even at LOD1)
  drawSupercoverTube(g, coilPts, 1.15, P.glassClear, 'glass');
  // Luminous cyan distillate filament tracing inside center of coil (6-connected)
  const vaporPts = coilPts.map(([px, py, pz]) => [px, py, pz]);
  for (let i = 0; i < vaporPts.length; i += 2) {
    const [vx, vy, vz] = vaporPts[i];
    setSafe(g, vx, vy, vz, i % 4 === 0 ? P.cyanGlow : P.emeraldGlow, 'emissive_rune');
  }
  // Supporting vertical brass stabilizer rod linking clamp flange to receiving collar
  drawBeam(g, [coilCx - 5, 70, coilCz], [coilCx - 5, 48, coilCz], 0.75, 0.75, P.brass, 'brass');
  drawBeam(g, [coilCx - 5, 48, coilCz], [coilCx, 48, coilCz], 0.75, 0.75, P.brass, 'brass');

  // Receiving Emerald Bulbous Flask directly below coil exit (x = 54, y = 35..48)
  const recEnd = coilPts[coilPts.length - 1];
  drawBeam(g, recEnd, [coilCx, 47, coilCz], 0.95, 0.95, P.glassClear, 'glass');
  // Woven hemp ring cushion under flask
  drawHollowRing(g, coilCx, 35, coilCz, 6.2, 3.8, P.oakDarkXZ, 'timber');
  drawReagentFlask(g, coilCx, 35, coilCz, 5.4, 8.8, 4, P.emeraldGlow, P, { fillRatio: 0.78, cork: false });
  drawHollowRing(g, coilCx, 47, coilCz, 2.3, 1.2, P.brassBright, 'brass');

  // --- Right Front Bench: Jade Pestle & Mortar Bowl + Herb Sprig + Recipe Scroll ---
  const mX = 78;
  const mZ = 48;
  for (let dy = 0; dy <= 7; dy += 1) {
    const t = dy / 7;
    const r = dy === 0 ? 4.4 : lerp(4.8, 6.4, Math.pow(t, 0.75));
    const colFn = dy >= 6 ? P.jadeLight : (dy <= 1 ? P.jadeDark : P.jade);
    if (dy <= 2) {
      drawCap(g, mX, 35 + dy, mZ, r, colFn, 'glaze');
    } else {
      drawHollowRing(g, mX, 35 + dy, mZ, r, r - 1.9, colFn, 'glaze');
    }
  }
  // Crushed glowing emerald reagent paste in mortar floor
  drawCap(g, mX, 38, mZ, 3.4, P.herbMid, 'foliage');
  drawCap(g, mX + 1, 38, mZ - 1, 1.6, P.emeraldGlow, 'emissive_rune');
  // Tilted jade pestle firmly seated inside bowl & leaning on rim
  drawBeam(g, [mX - 1, 38, mZ], [mX + 6, 48, mZ - 3], 1.15, 0.9, P.jadeLight, 'glaze');
  drawCap(g, mX + 6, 49, mZ - 3, 1.2, P.jadeDark, 'glaze');

  // Rolled open parchment alchemy formula scroll on right-front edge
  g.box(64, 35, 53, 74, 35, 60, P.parchment, 'plaster');
  drawBeam(g, [64, 36, 53], [64, 36, 60], 0.9, 0.9, P.parchmentEdge, 'plaster');
  setSafe(g, 68, 35, 56, P.cyanGlow, 'emissive_rune');
  setSafe(g, 70, 35, 57, P.emeraldGlow, 'emissive_rune');
  // Small folded red cloth wipe beside mortar
  g.box(85, 35, 36, 92, 36, 43, P.crimsonCloth, 'fabric');

  // Fresh emerald reagent flask on front-left corner
  drawReagentFlask(g, 14, 35, 54, 3.6, 7.2, 3, P.cyanGlow, P, { fillRatio: 0.80 });
  // Small drying herb bunch next to front flask
  drawBeam(g, [89, 35, 56], [85, 37, 50], 0.85, 0.65, P.herbDark, 'foliage');
  drawBeam(g, [88, 35, 57], [83, 37, 53], 0.85, 0.6, P.herbTip, 'foliage');

  // --- Tiered Upper Rack: Glowing Cyan & Emerald Reagent Flasks ---
  drawReagentFlask(g, 20, 56, 17, 3.8, 7.5, 3, P.cyanGlow, P, { fillRatio: 0.78 });
  drawReagentFlask(g, 32, 56, 18, 3.0, 6.2, 3, P.emeraldGlow, P, { fillRatio: 0.68 });
  drawReagentFlask(g, 43, 56, 17, 3.4, 7.0, 3, P.cyanGlow, P, { fillRatio: 0.74 });
  drawReagentFlask(g, 62, 56, 17, 3.8, 7.6, 3, P.emeraldGlow, P, { fillRatio: 0.82 });
  drawReagentFlask(g, 74, 56, 18, 3.0, 6.0, 3, P.cyanGlow, P, { fillRatio: 0.62 });
  drawReagentFlask(g, 85, 56, 17, 3.3, 6.8, 3, P.emeraldGlow, P, { fillRatio: 0.75 });

  // Crown shelf decorative apothecary bottles & potted glowing swamp moss
  drawReagentFlask(g, 24, 71, 16, 3.0, 6.2, 3, P.emeraldGlow, P, { fillRatio: 0.70 });
  drawReagentFlask(g, 38, 71, 16, 2.8, 5.5, 2, P.cyanGlow, P, { fillRatio: 0.65 });
  drawCap(g, 76, 71, 16, 3.8, P.ceramicAmber, 'glaze');
  for (let y = 72; y <= 76; y += 1) drawCap(g, 76, y, 16, 3.8, P.ceramicAmber, 'glaze');
  g.ellipsoid(76, 79, 16, 4.2, 3.2, 3.8, P.herbMid, 'foliage');
  g.ellipsoid(75, 81, 17, 2.6, 2.2, 2.6, P.herbTip, 'foliage');

  // Hanging dried Mistfen herb bundles anchored straight to upper shelf underside
  for (const hx of [22, 41, 68, 86]) {
    drawBeam(g, [hx, 53, 21], [hx, 45, 21], 0.8, 1.3, P.herbDark, 'foliage');
    drawBeam(g, [hx, 49, 21], [hx - 1, 44, 22], 0.75, 0.9, P.herbMid, 'foliage');
    drawBeam(g, [hx, 48, 21], [hx + 1, 45, 20], 0.75, 0.85, P.herbTip, 'foliage');
  }

  return finishStation(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [],
  });
}

/**
 * 2. `art_sta_fletcher_bowyer_workbench` (~2.5m x 1.4m x 1.7m)
 * Emerald Bough heartwood tiller bench with pegged bow-bending jig cradling a
 * recurve bow stave, feather-fletching trays, wood-shaving curls, and leaning
 * leather quiver of arrows.
 */
export function buildFletcherBowyerWorkbench(ctx = {}) {
  const id = 'art_sta_fletcher_bowyer_workbench';
  const VS = 0.025;
  const g = makeStationGrid(108, 76, 64, VS, [
    'timber', 'endgrain', 'stone', 'iron', 'forged_metal',
    'brass', 'fur', 'feather', 'fabric', 'foliage', 'plaster',
  ]);
  const P = makeStationPalettes();

  // Grounded forest-moss & stone work pad (100 x 56 vox = 2.50m x 1.40m)
  drawRectPad(g, 4, 4, 103, 59, 1, P.sawdust, 'stone', P.mossStone, 'stone', {
    cornerR: 5,
    curbW: 3,
  });

  // Heavy Emerald Bough heartwood trestle legs & base skids (y = 2..30)
  for (const lx of [14, 86]) {
    g.box(lx - 2, 2, 12, lx + 4, 4, 50, P.heartDark, 'timber');
    g.box(lx - 1, 5, 16, lx + 3, 30, 20, P.heartXY, 'timber');
    g.box(lx - 1, 5, 42, lx + 3, 30, 46, P.heartXY, 'timber');
    // Diagonal heartwood braces locking trestle solidly
    drawBeam(g, [lx + 1, 5, 20], [lx + 1, 20, 31], 1.3, 1.3, P.heartDark, 'timber');
    drawBeam(g, [lx + 1, 5, 42], [lx + 1, 20, 31], 1.3, 1.3, P.heartDark, 'timber');
    // Forged iron brackets
    g.box(lx - 2, 26, 15, lx + 4, 28, 21, P.iron, 'iron');
    g.box(lx - 2, 26, 41, lx + 4, 28, 47, P.iron, 'iron');
  }
  // Full-length stretcher rail & lower stave-storage plank shelf (y = 10..11)
  g.box(14, 10, 20, 89, 11, 42, P.heartXZ, 'timber');
  g.box(14, 9, 29, 89, 11, 33, P.heartDark, 'timber');

  // Thick butcher-heartwood workbench slab (y = 31..34, 92 x 44 vox)
  g.box(8, 31, 10, 99, 33, 53, P.heartXZ, 'timber');
  g.box(9, 34, 11, 98, 34, 52, P.oakXZ, 'timber');
  // Sapwood endgrain front edge & brass inlay corners
  g.box(8, 31, 53, 99, 34, 53, P.endgrain, 'endgrain');
  g.box(8, 31, 10, 10, 34, 53, P.endgrain, 'endgrain');
  g.box(97, 31, 10, 99, 34, 53, P.endgrain, 'endgrain');
  // Heavy front bowyer's wooden vise clamp + iron screw handle
  g.box(22, 25, 54, 42, 33, 57, P.heartXY, 'timber');
  g.box(25, 28, 58, 39, 30, 58, P.iron, 'iron');
  drawBeam(g, [32, 29, 57], [32, 29, 61], 0.9, 0.9, P.iron, 'iron');
  drawBeam(g, [26, 29, 61], [38, 29, 61], 0.75, 0.75, P.brassBright, 'brass');

  // --- Lower Shelf: Bundled Yew Staves & Tool Box ---
  g.box(20, 12, 23, 44, 19, 36, P.oakXY, 'timber');
  g.box(20, 19, 23, 44, 20, 36, P.heartDark, 'timber');
  g.box(30, 17, 37, 34, 19, 37, P.brass, 'brass');
  // Bundle of rough yew staves stacked lengthwise
  for (let i = 0; i < 4; i += 1) {
    drawBeam(g, [48, 13 + (i % 2) * 2.2, 26 + i * 3.8], [86, 13 + (i % 2) * 2.2, 28 + i * 3.8], 1.45, 1.35, P.yewStave, 'timber');
  }
  // Spare bow stave leaning diagonally against left trestle leg
  drawBeam(g, [7, 2, 34], [12, 49, 25], 1.15, 0.9, P.yewStave, 'timber', { bendX: -2.0 });

  // --- Hero Rear Assembly: Pegged Bow-Bending Jig & Recurve Bow Stave ---
  // Carved Emerald Bough dark-walnut tiller board so pale recurve bow silhouette pops crisply!
  g.box(12, 35, 11, 88, 61, 15, P.oakDarkXY, 'timber');
  // Rear carpentry battens, cross-brace & brass bolts so BACK 3/4 view reads finished
  for (const bx of [16, 49, 82]) {
    g.box(bx, 35, 9, bx + 3, 61, 11, P.heartXY, 'timber');
    for (const by of [40, 50, 58]) {
      setSafe(g, bx + 1, by, 8, P.brass, 'brass');
    }
  }
  g.box(14, 46, 10, 86, 49, 10, P.heartDark, 'timber');
  g.box(14, 57, 10, 86, 59, 10, P.heartDark, 'timber');
  // Gently arched Emerald Bough top crest rail
  for (let x = 10; x <= 90; x += 1) {
    const t = (x - 50) / 40;
    const topY = Math.round(61 + Math.max(0, 1 - t * t) * 6);
    g.box(x, 60, 11, x, topY, 15, P.heartDark, 'timber');
    setSafe(g, x, topY, 15, P.brass, 'brass');
    setSafe(g, x, topY, 11, P.brass, 'brass');
  }
  // Carved green vine inlay trim flanking jig board ends
  for (const vx of [15, 85]) {
    drawBeam(g, [vx, 37, 16], [vx, 58, 16], 0.9, 0.75, P.herbMid, 'foliage');
    drawBeam(g, [vx, 45, 16], [vx + (vx < 50 ? 4 : -4), 48, 16], 0.65, 0.5, P.herbTip, 'foliage');
  }
  // Brass tiller graduation marks vertically down center
  for (let y = 39; y <= 59; y += 4) {
    g.box(48, y, 16, 52, y, 16, P.brassBright, 'brass');
  }
  // Heavy bending jig pegs jutting forward along curve (endgrain pegs)
  const bowPegCoords = [
    [20, 50], [28, 54], [38, 57], [50, 58], [62, 57], [72, 54], [80, 50],
    [26, 46], [50, 51], [74, 46],
    [16, 44], [84, 44],
  ];
  for (const [px, py] of bowPegCoords) {
    drawBeam(g, [px, py, 14], [px, py, 22], 1.05, 0.95, P.oakXY, 'timber');
    setSafe(g, px, py, 22, P.brass, 'brass');
  }

  // Sculpted High-Contrast Recurve Bow Stave cradled proud across upper pegs (z = 20..21!)
  const bowPts = [];
  const bowSamples = 40;
  for (let i = 0; i <= bowSamples; i += 1) {
    const t = (i / bowSamples) * 2 - 1; // -1 .. +1
    const absT = Math.abs(t);
    const bx = 50 + t * 35;
    // Classic double-recurve arc: high center grip/limbs, dipped knee, swept upward horn tips!
    let by;
    if (absT < 0.72) {
      by = 60.0 - Math.pow(absT / 0.72, 1.75) * 12.0;
    } else {
      const k = (absT - 0.72) / 0.28;
      by = 48.0 + k * k * 7.2;
    }
    bowPts.push([bx, by, 20.5]);
  }
  for (let i = 1; i < bowPts.length; i += 1) {
    const t = Math.abs(((i / bowPts.length) * 2) - 1);
    const r = lerp(1.75, 1.1, t);
    const isGrip = t < 0.14;
    const isTip = t > 0.89;
    const mat = isGrip ? 'fur' : (isTip ? 'brass' : 'endgrain');
    const col = isGrip ? P.hideDark : (isTip ? P.brassBright : (t < 0.55 ? P.shaving : P.yewLight));
    drawBeam(g, bowPts[i - 1], bowPts[i], r, r, col, mat);
  }
  // Taut bowstring stretched between exact recurve horn tips (6-connected strand, backed at center)
  const tipL = bowPts[0].map(Math.round);
  const tipR = bowPts[bowPts.length - 1].map(Math.round);
  strand(g, [tipL, [50, Math.round(tipL[1]), 20], tipR], P.linen, 0, 'fabric');
  // Small resting pin peg holding nocked string center cleanly to tiller board
  drawBeam(g, [50, Math.round(tipL[1]), 15], [50, Math.round(tipL[1]), 20], 0.75, 0.75, P.brassBright, 'brass');

  // --- Front-Left Bench Surface: Spokeshave, Drawknife, Wax Pot & Blueprint ---
  // Drawknife resting flat across workbench
  drawBeam(g, [18, 35, 39], [36, 35, 42], 0.7, 0.7, P.steelEdge, 'iron');
  drawBeam(g, [15, 35, 37], [18, 35, 39], 1.1, 1.0, P.yewLight, 'endgrain');
  drawBeam(g, [36, 35, 42], [39, 35, 44], 1.1, 1.0, P.yewLight, 'endgrain');
  // Brass beeswax string-conditioning pot
  drawCap(g, 16, 35, 29, 3.2, P.brass, 'brass');
  drawCap(g, 16, 36, 29, 3.2, P.brass, 'brass');
  drawCap(g, 16, 37, 29, 3.0, P.brassBright, 'brass');
  drawCap(g, 16, 38, 29, 2.2, P.cheese, 'plaster');
  // Unrolled bow pattern parchment with bow outline
  g.box(24, 35, 24, 42, 35, 34, P.parchment, 'plaster');
  drawBeam(g, [26, 35, 27], [33, 35, 30], 0.45, 0.45, P.heartDark, 'timber');
  drawBeam(g, [33, 35, 30], [40, 35, 27], 0.45, 0.45, P.heartDark, 'timber');

  // --- Wood-Shaving Curls (Sculpted Pale Golden Ribbon Spirals) ---
  const curlClusters = [
    [28, 35, 48], [34, 35, 49], [42, 35, 46], [46, 35, 38],
  ];
  for (let c = 0; c < curlClusters.length; c += 1) {
    const [cx, cy, cz] = curlClusters[c];
    const pts = [];
    for (let s = 0; s <= 12; s += 1) {
      const a = s * 0.65 + c * 1.1;
      const rad = 2.4 - s * 0.14;
      pts.push([Math.round(cx + Math.cos(a) * rad), cy + (s > 6 ? 1 : 0), Math.round(cz + Math.sin(a) * rad)]);
    }
    strand(g, pts, P.shaving, 0, 'endgrain');
  }
  // Spilled shaving curls grounded on floor beneath front vise (y = 2)
  for (const [fx, fz] of [[24, 53], [31, 55], [38, 52]]) {
    strand(g, [[fx - 2, 2, fz], [fx, 2, fz + 1], [fx + 2, 2, fz - 1], [fx + 1, 3, fz - 1]], P.shaving, 0, 'endgrain');
  }

  // --- Right Bench Surface: Twin Compartmentalized Feather-Fletching Trays & Jig ---
  const drawTray = (x0, z0, x1, z1, fColA, fColB) => {
    g.box(x0, 35, z0, x1, 35, z1, P.oakDarkXZ, 'timber');
    g.box(x0, 36, z0, x1, 37, z0, P.heartXY, 'timber');
    g.box(x0, 36, z1, x1, 37, z1, P.heartXY, 'timber');
    g.box(x0, 36, z0, x0, 37, z1, P.heartXY, 'timber');
    g.box(x1, 36, z0, x1, 37, z1, P.heartXY, 'timber');
    // Center divider
    const midX = Math.round((x0 + x1) * 0.5);
    g.box(midX, 36, z0, midX, 37, z1, P.heartXY, 'timber');
    // Neat feather piles in each compartment
    for (let i = 0; i < 3; i += 1) {
      drawBeam(g, [x0 + 2, 36, z0 + 3 + i * 3], [midX - 2, 37, z0 + 2 + i * 3], 0.9, 0.55, fColA, 'feather');
      drawBeam(g, [midX + 2, 36, z0 + 3 + i * 3], [x1 - 2, 37, z0 + 2 + i * 3], 0.9, 0.55, fColB, 'feather');
    }
  };
  const ivoryFeather = () => 0xe0d8c4;
  const emeraldFeather = () => 0x3b8a52;
  const crimsonFeather = () => 0xa8322c;
  const hawkFeather = () => 0x9c8260;

  drawTray(52, 26, 72, 39, ivoryFeather, emeraldFeather);
  drawTray(74, 26, 94, 39, crimsonFeather, hawkFeather);

  // Brass arrow-fletching clamp jig + arrow-in-progress on right front deck
  g.box(54, 35, 44, 86, 36, 48, P.oakDarkXZ, 'timber');
  g.box(60, 37, 45, 62, 41, 47, P.brass, 'brass');
  g.box(79, 37, 45, 81, 41, 47, P.brass, 'brass');
  drawBeam(g, [55, 38, 46], [85, 38, 46], 0.6, 0.6, P.yewLight, 'endgrain');
  // Steel bodkin tip + 3-vane crimson/ivory fletching held in clamp
  drawBeam(g, [85, 38, 46], [89, 38, 46], 0.8, 0.4, P.steelEdge, 'iron');
  drawBeam(g, [58, 39, 46], [64, 41, 46], 0.7, 0.5, emeraldFeather, 'feather');
  drawBeam(g, [58, 38, 47], [64, 38, 49], 0.65, 0.45, ivoryFeather, 'feather');

  // --- Iconic Leaning Leather Quiver of Arrows (Front-Right Corner, clear of bench slab!) ---
  // Extend footpad corner modestly under quiver foot for crisp grounding
  drawCap(g, 102, 1, 46, 5.5, P.mossStone, 'stone');
  drawCap(g, 102, 0, 46, 5.5, P.mossStone, 'stone');
  const qBase = [102, 2, 46];
  const qTop = [96, 33, 41];
  // Grounded circular foot resting firmly on floor pad
  drawCap(g, 102, 2, 46, 5.2, P.hideDark, 'fur');
  drawBeam(g, qBase, qTop, 4.7, 5.2, P.hideRusset, 'fur');
  // Welded collar strap holding quiver against bench leg/top edge
  drawBeam(g, [97, 22, 43], [90, 22, 43], 1.15, 1.0, P.hideDark, 'fur');
  drawBeam(g, [96, 32, 41], [95, 32, 48], 1.1, 0.9, P.hideWarm, 'fur');
  // Brass rim buckle rings on quiver mouth & base
  drawHollowRing(g, 96, 33, 41, 5.6, 4.2, P.brassBright, 'brass');
  drawHollowRing(g, 100, 11, 44, 5.2, 3.8, P.brass, 'brass');

  // 7 distinct arrow shafts fanning crisply out of the quiver mouth (y = 32..53)
  const arrowSpecs = [
    [-2.4, -1.6, 51, emeraldFeather],
    [1.8, -2.0, 49, ivoryFeather],
    [0.0, 0.0, 54, crimsonFeather],
    [-1.4, 2.2, 48, hawkFeather],
    [2.6, 1.4, 50, emeraldFeather],
    [0.8, 2.6, 47, crimsonFeather],
    [-2.8, 0.8, 49, ivoryFeather],
  ];
  for (const [ox, oz, topY, fCol] of arrowSpecs) {
    const sx = 96 + ox * 0.6;
    const sz = 41 + oz * 0.6;
    const tx = 96 + ox * 1.25;
    const tz = 41 + oz * 1.25;
    drawBeam(g, [sx, 32, sz], [tx, topY, tz], 0.55, 0.5, P.yewLight, 'endgrain');
    // Colorful winged fletching vanes near top
    drawBeam(g, [tx, topY - 7, tz], [tx + Math.sign(ox || 1) * 1.8, topY - 2, tz], 0.85, 0.6, fCol, 'feather');
    drawBeam(g, [tx, topY - 6, tz], [tx, topY - 1, tz + Math.sign(oz || 1) * 1.6], 0.75, 0.55, fCol, 'feather');
  }

  return finishStation(id, g, ctx, {
    forbidStaticWater: false,
  });
}

/**
 * 3. `art_sta_runesmith_enchanting_lectern` (~1.9m x 1.8m x 2.3m)
 * Astral Monastery stepped ashlar-and-brass arcane lectern holding an open
 * illuminated spell-grimoire flanked by twin brass prism sconces emitting
 * luminous sapphire rune light.
 */
export function buildRunesmithEnchantingLectern(ctx = {}) {
  const id = 'art_sta_runesmith_enchanting_lectern';
  const VS = 0.025;
  const g = makeStationGrid(84, 100, 80, VS, [
    'ashlar', 'stone', 'tile', 'brass', 'iron', 'timber',
    'plaster', 'fabric', 'glass', 'emissive_rune', 'silk', 'fur',
  ]);
  const P = makeStationPalettes();

  const cx = 42;
  const cz = 40;

  // --- Two-Tier Octagonal Astral Monastery Ashlar Dais (y = 0..5) ---
  const inOct = (x, z, r) => Math.max(Math.abs(x - cx), Math.abs(z - cz), (Math.abs(x - cx) + Math.abs(z - cz)) * 0.7071) <= r;
  for (let z = 4; z <= 75; z += 1) {
    for (let x = 6; x <= 77; x += 1) {
      if (inOct(x, z, 36.2)) {
        const isEdge = !inOct(x, z, 33.8);
        for (let y = 0; y <= 2; y += 1) {
          setSafe(g, x, y, z, isEdge ? P.astralDark : P.astralXZ, isEdge ? 'stone' : 'ashlar');
        }
      }
      if (inOct(x, z, 28.5)) {
        const isTrim = !inOct(x, z, 26.2);
        for (let y = 3; y <= 5; y += 1) {
          setSafe(g, x, y, z, isTrim ? P.brass : P.astralXZ, isTrim && y === 5 ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Luminous sapphire arcane compass ring inlaid on upper dais floor (y = 5)
  for (let aDeg = 0; aDeg < 360; aDeg += 3) {
    const a = (aDeg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(a) * 21.5);
    const rz = Math.round(cz + Math.sin(a) * 21.5);
    setSafe(g, rx, 5, rz, aDeg % 45 === 0 ? P.sapphireBright : P.sapphireGlow, 'emissive_rune');
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) * 0.5;
    drawBeam(g, [cx + Math.cos(a) * 14, 5, cz + Math.sin(a) * 14], [cx + Math.cos(a) * 25, 5, cz + Math.sin(a) * 25], 0.55, 0.55, P.sapphireGlow, 'emissive_rune');
  }

  // --- Flared Octagonal Ashlar & Brass Lectern Pedestal (y = 6..44) ---
  for (let y = 6; y <= 43; y += 1) {
    const t = (y - 6) / 37;
    const r = y < 12 ? lerp(15.5, 11.2, (y - 6) / 6) : (y > 35 ? lerp(10.5, 14.5, (y - 35) / 8) : 10.6);
    for (let z = cz - 17; z <= cz + 17; z += 1) {
      for (let x = cx - 17; x <= cx + 17; x += 1) {
        if (!inOct(x, z, r)) continue;
        const isBand = y === 12 || y === 13 || y === 35 || y === 42 || y === 43;
        const isCornerRib = Math.abs(Math.abs(x - cx) - Math.abs(z - cz)) <= 1.2 && Math.hypot(x - cx, z - cz) > r - 1.5;
        const col = isBand || isCornerRib ? P.brass : (y < 10 ? P.astralDark : P.astralXY);
        const mat = isBand || isCornerRib ? 'brass' : (y < 10 ? 'stone' : 'ashlar');
        setSafe(g, x, y, z, col, mat);
      }
    }
  }
  // Recessed glowing sapphire lancet runes on pedestal front/rear/sides
  for (const [ox, oz] of [[0, 10], [0, -10], [10, 0], [-10, 0]]) {
    const isZ = oz !== 0;
    for (let y = 18; y <= 31; y += 1) {
      if (isZ) {
        setSafe(g, cx + ox, y, cz + oz, y === 24 ? P.sapphireBright : P.sapphireGlow, 'emissive_rune');
      } else {
        setSafe(g, cx + ox, y, cz + oz, y === 24 ? P.sapphireBright : P.sapphireGlow, 'emissive_rune');
      }
    }
    setSafe(g, cx + ox + (isZ ? -1 : 0), 24, cz + oz + (isZ ? 0 : -1), P.sapphireBright, 'emissive_rune');
    setSafe(g, cx + ox + (isZ ? 1 : 0), 24, cz + oz + (isZ ? 0 : 1), P.sapphireBright, 'emissive_rune');
  }

  // --- Angled Timber & Brass Arcane Lectern Desk (y = 44..55, sloped toward +Z) ---
  for (let z = cz - 14; z <= cz + 14; z += 1) {
    const tz = (z - (cz - 14)) / 28; // 0 rear .. 1 front
    const deskY = Math.round(lerp(53, 45, tz));
    for (let x = cx - 19; x <= cx + 19; x += 1) {
      const isEdge = x <= cx - 18 || x >= cx + 18 || z === cz - 14 || z === cz + 14;
      for (let y = deskY - 2; y <= deskY; y += 1) {
        setSafe(g, x, y, z, isEdge ? P.brass : P.oakDarkXZ, isEdge ? 'brass' : 'timber');
      }
      // Solid fill down into pedestal top at center
      if (Math.abs(x - cx) <= 13 && Math.abs(z - cz) <= 11) {
        for (let y = 43; y < deskY - 2; y += 1) {
          setSafe(g, x, y, z, P.astralTrim, 'ashlar');
        }
      }
    }
  }
  // Book-stop brass lip rail along front edge
  g.box(cx - 17, 46, cz + 13, cx + 17, 47, cz + 14, P.brassBright, 'brass');

  // Draped Astral Indigo-and-Gold Velvet Runner Cloth cascading down front & rear
  for (let x = cx - 7; x <= cx + 7; x += 1) {
    const isTrim = Math.abs(x - cx) >= 6;
    const col = isTrim ? P.goldTrim : P.indigoSilk;
    for (let y = 26; y <= 45; y += 1) {
      const matCol = y === 26 || isTrim ? P.goldTrim : col;
      // Hang flush down desk lip (y=42..45 at cz +/- 13..14) and pedestal shaft (y=26..41 at cz +/- 11..12)
      const zOff = y >= 41 ? 13 : (y >= 35 ? 12 : 11);
      setSafe(g, x, y, cz + zOff, matCol, 'silk');
      setSafe(g, x, y, cz - zOff, matCol, 'silk');
      if (y === 41 || y === 35) {
        setSafe(g, x, y, cz + zOff + 1, matCol, 'silk');
        setSafe(g, x, y, cz - zOff - 1, matCol, 'silk');
      }
    }
    // Weld runner top back under book
    for (let z = cz - 13; z <= cz + 13; z += 1) {
      const tz = (z - (cz - 14)) / 28;
      const deskY = Math.round(lerp(53, 45, tz));
      setSafe(g, x, deskY + 1, z, isTrim ? P.goldTrim : P.indigoSilk, 'silk');
    }
  }
  // Tailored brass diamond escutcheon clasps at center bottom of front & rear velvet drapes
  for (const sgn of [-1, 1]) {
    setSafe(g, cx, 29, cz + sgn * 12, P.brassBright, 'brass');
    setSafe(g, cx - 1, 28, cz + sgn * 12, P.brass, 'brass');
    setSafe(g, cx + 1, 28, cz + sgn * 12, P.brass, 'brass');
    setSafe(g, cx, 27, cz + sgn * 12, P.brassBright, 'brass');
  }

  // --- Open Illuminated Spell-Grimoire seated cleanly on angled lectern ---
  for (let dx = -13; dx <= 13; dx += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const gx = cx + dx;
      const gz = cz + dz;
      const tz = (gz - (cz - 14)) / 28;
      const baseY = Math.round(lerp(53, 45, tz)) + 1;
      const isCover = Math.abs(dx) === 13 || Math.abs(dz) === 9;
      if (isCover) {
        setSafe(g, gx, baseY, gz, P.leatherNavy, 'fur');
        if (Math.abs(dx) >= 12 && Math.abs(dz) >= 8) {
          setSafe(g, gx, baseY + 1, gz, P.brassBright, 'brass');
        }
        continue;
      }
      // Subtle gull-wing open page camber left/right from central spine
      const adx = Math.abs(dx);
      const pageLift = adx === 0 ? 0 : (adx < 4 ? 1 : (adx < 10 ? 2 : 1));
      for (let py = baseY; py <= baseY + pageLift; py += 1) {
        setSafe(g, gx, py, gz, py === baseY + pageLift ? P.parchment : P.parchmentEdge, 'plaster');
      }
      // Illuminated sapphire & gold rune glyphs on both open pages!
      const topY = baseY + pageLift;
      if (adx === 0) {
        setSafe(g, gx, topY, gz, P.leatherNavy, 'fur');
      } else if (dx < 0) {
        // Left page: circular astral rune diagram
        const dRing = Math.hypot(dx + 6.5, dz);
        if (Math.abs(dRing - 4.2) < 0.72 || dRing < 1.2) {
          setSafe(g, gx, topY, gz, P.sapphireBright, 'emissive_rune');
        } else if (Math.abs(dx + 6.5) < 0.7 && Math.abs(dz) < 4) {
          setSafe(g, gx, topY, gz, P.sapphireGlow, 'emissive_rune');
        }
      } else {
        // Right page: crisp illuminated calligraphy lines + glowing drop-cap
        if (dx >= 2 && dx <= 4 && dz >= -6 && dz <= -3) {
          setSafe(g, gx, topY, gz, P.goldGlow, 'emissive_rune');
        } else if (Math.abs(dz) % 3 === 0 && dx >= 2 && dx <= 10 && Math.abs(dz) <= 7) {
          setSafe(g, gx, topY, gz, dx % 4 === 0 ? P.sapphireGlow : P.astralDark, dx % 4 === 0 ? 'emissive_rune' : 'tile');
        }
      }
    }
  }
  // Crimson silk bookmark ribbon trailing down front of grimoire onto desk lip
  strand(g, [[cx, 50, cz + 4], [cx, 48, cz + 9], [cx + 1, 46, cz + 14], [cx + 1, 40, cz + 15]], P.crimsonCloth, 0, 'silk');

  // --- Twin Side Plinth Pillars & Arched Brass Prism Sconces ---
  for (const side of [-1, 1]) {
    const px = cx + side * 23;
    const pz = cz - 2;
    // Stepped stone side pillar grounded firmly into octagonal dais (y = 5..35)
    g.box(px - 4, 5, pz - 4, px + 4, 9, pz + 4, P.astralDark, 'stone');
    g.box(px - 3, 10, pz - 3, px + 3, 30, pz + 3, P.astralXY, 'ashlar');
    g.box(px - 4, 30, pz - 4, px + 4, 33, pz + 4, P.brass, 'brass');
    // Slender bridge arch tying plinth pillar into lectern pedestal for crisp structural unity
    drawBeam(g, [px - side * 3, 28, pz], [cx + side * 10, 34, pz], 1.1, 1.1, P.brass, 'brass');

    // Tall curved brass sconce arm sweeping up beside grimoire (y = 33..68)
    const armPts = [
      [px, 33, pz],
      [px + side * 4, 44, pz],
      [px + side * 6, 56, pz + 1],
      [px + side * 2, 65, pz + 2],
      [px, 68, pz + 2],
    ];
    drawSupercoverTube(g, armPts, 1.2, P.brass, 'brass');
    // Small brass drip tray cup supporting the crystal prism
    drawCap(g, px, 68, pz + 2, 4.2, P.brassBright, 'brass');
    drawCap(g, px, 69, pz + 2, 3.0, P.brass, 'brass');

    // Glowing faceted sapphire crystal prism encased in translucent glass octahedron (y = 70..83)
    const pCy = 76;
    for (let dy = -6; dy <= 6; dy += 1) {
      const t = Math.abs(dy) / 6;
      const rOuter = Math.max(1.0, (1.0 - t) * 4.6 + 0.5);
      const rInner = Math.max(0.0, (1.0 - t) * 3.1);
      for (let oz = -5; oz <= 5; oz += 1) {
        for (let ox = -5; ox <= 5; ox += 1) {
          const md = Math.abs(ox) + Math.abs(oz);
          if (md <= rOuter) {
            if (md <= rInner && Math.abs(dy) <= 4) {
              setSafe(g, px + ox, pCy + dy, pz + 2 + oz, Math.abs(dy) <= 1 ? P.sapphireBright : P.sapphireGlow, 'emissive_rune');
            } else {
              setSafe(g, px + ox, pCy + dy, pz + 2 + oz, P.glassPrism, 'glass');
            }
          }
        }
      }
    }
    // Concentric tilted brass astrolabe gimbal halo ring around prism (anchored top & bottom)
    const ringPts = [];
    for (let s = 0; s <= 28; s += 1) {
      const a = (s / 28) * Math.PI * 2;
      ringPts.push([
        Math.round(px + Math.cos(a) * 6.0),
        Math.round(pCy + Math.sin(a) * 7.2),
        Math.round(pz + 2 + Math.cos(a) * 3.0),
      ]);
    }
    strand(g, ringPts, P.brassBright, 0, 'brass');
    // Connect prism apex cleanly to brass crown finial
    drawBeam(g, [px, 82, pz + 2], [px, 86, pz + 2], 0.8, 0.55, P.brassBright, 'brass');
  }

  // --- Rear Astral Armillary Crest Arch framing the lectern silhouette (y = 48..91) ---
  const archPts = [];
  for (let s = 0; s <= 26; s += 1) {
    const a = (s / 26) * Math.PI;
    archPts.push([
      Math.round(cx + Math.cos(a) * 20),
      Math.round(58 + Math.sin(a) * 26),
      cz - 13,
    ]);
  }
  drawSupercoverTube(g, archPts, 1.05, P.brass, 'brass');
  // Grounded rear support struts anchoring crest arch cleanly to dais
  drawBeam(g, [cx - 20, 58, cz - 13], [cx - 22, 33, cz - 2], 1.0, 1.0, P.brass, 'brass');
  drawBeam(g, [cx + 20, 58, cz - 13], [cx + 22, 33, cz - 2], 1.0, 1.0, P.brass, 'brass');
  // Apex sapphire star jewel atop arch (~2.28m)
  drawBeam(g, [cx, 84, cz - 13], [cx, 91, cz - 13], 1.0, 0.6, P.brassBright, 'brass');
  g.ellipsoid(cx, 88, cz - 13, 2.2, 2.6, 2.0, P.sapphireBright, 'emissive_rune');

  return finishStation(id, g, ctx, {
    forbidStaticWater: false,
  });
}

export const ARTISAN_STATIONS_A_BUILDERS = Object.freeze({
  art_sta_alchemist_field_distillery: buildAlchemistFieldDistillery,
  art_sta_fletcher_bowyer_workbench: buildFletcherBowyerWorkbench,
  art_sta_runesmith_enchanting_lectern: buildRunesmithEnchantingLectern,
});
