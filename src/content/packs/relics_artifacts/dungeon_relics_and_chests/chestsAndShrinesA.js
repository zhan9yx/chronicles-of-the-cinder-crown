/**
 * @file src/content/packs/relics_artifacts/dungeon_relics_and_chests/chestsAndShrinesA.js
 * Shared pure-JS micro-voxel sculpting helpers + 3 T2-T3 dungeon reward chests
 * for `pack_dungeon_relics_and_chests`:
 *   1. rel_chest_ironbound_raider_hoard
 *   2. rel_chest_gilded_royal_reliquary
 *   3. rel_chest_drow_obsidian_strongbox
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly
 * 6-connected and grounded at y === 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_RELIC_MATERIALS = Object.freeze(new Set([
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
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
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

export function makeRelicGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_RELIC_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_dungeon_relics_and_chests`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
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

export function drawHexLayer(g, cx, y, cz, r, colorFn, matKey, rotRad = 0) {
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const ir = Math.ceil(r + 1.0);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const rx = dx * cosR - dz * sinR;
      const rz = dx * sinR + dz * cosR;
      const ax = Math.abs(rx);
      const az = Math.abs(rz);
      const hexD = Math.max(ax * 0.8660254 + az * 0.5, az);
      if (hexD <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

export function drawHexColumn(g, cx, cz, y0, y1, r0, r1, colorFn, matKey, rotRad = 0) {
  const span = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / span;
    const r = lerp(r0, r1, t);
    drawHexLayer(g, cx, y, cz, r, colorFn, matKey, rotRad);
  }
}

/**
 * 6-connected tapered beam with optional smooth sinusoidal bow.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.6));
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
 * 6-connected arbitrary-axis circular ring via `strand()` supercover.
 */
export function drawConnectedRing3D(g, cx, cy, cz, radius, uAxis, vAxis, colorFn, matKey, rBrush = 0, opts = {}) {
  const segs = opts.segs ?? Math.max(28, Math.round(radius * 12));
  const a0 = opts.a0 ?? 0;
  const a1 = opts.a1 ?? Math.PI * 2;
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const a = lerp(a0, a1, i / segs);
    const ca = Math.cos(a) * radius;
    const sa = Math.sin(a) * radius;
    pts.push([
      Math.round(cx + uAxis[0] * ca + vAxis[0] * sa),
      Math.round(cy + uAxis[1] * ca + vAxis[1] * sa),
      Math.round(cz + uAxis[2] * ca + vAxis[2] * sa),
    ]);
  }
  strand(g, pts, colorFn, rBrush, matKey);
  return pts;
}

/**
 * Faceted octahedron/diamond gem or crystal with base-to-crown luminous shading.
 */
export function drawFacetedGem(g, cx, cy, cz, rx, ry, rz, lowHex, highHex, matKey = 'emissive_rune', bezelHex = null, bezelMat = 'glaze') {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = Math.abs(dx) / Math.max(0.5, rx);
        const ny = Math.abs(dy) / Math.max(0.5, ry);
        const nz = Math.abs(dz) / Math.max(0.5, rz);
        const oct = nx * 0.68 + ny * 0.62 + nz * 0.68;
        const sph = Math.hypot(nx, ny, nz);
        const d = oct * 0.55 + sph * 0.45;
        if (d <= 1.02) {
          const isRim = bezelHex !== null && d > 0.86 && dy <= 0;
          const k = clamp((dy / Math.max(1, ry)) * 0.55 + 0.48 + (nx < 0.35 && nz > 0.3 ? 0.16 : 0), 0, 1);
          const col = isRim ? bezelHex : mixHex(lowHex, highHex, k);
          setSafe(g, cx + dx, cy + dy, cz + dz, col, isRim ? bezelMat : matKey);
        }
      }
    }
  }
}

export function makeRelicPalettes() {
  return {
    // Rich weathered oak & dark banded timber
    oakXY: paint('timber', 0x6f4826, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.09 }),
    oakZY: paint('timber', 0x654020, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.09 }),
    oakXZ: paint('timber', 0x7a512d, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x452b16, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDarkZY: paint('timber', 0x3e2613, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDarkXZ: paint('timber', 0x4b2f19, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 }),
    endgrain: paint('endgrain', 0xad7e4d, { variance: 0.08 }),
    // Royal Morningstar cream limestone & ashlar
    limeXY: paint('ashlar', 0xcfc4ad, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.05 }),
    limeZY: paint('ashlar', 0xc6bba3, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xd6ccb6, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limeTrim: paint('ashlar', 0xdfd6c2, { plane: 'xy', courseH: 4, blockW: 10, mortar: false, variance: 0.04 }),
    limeDark: paint('ashlar', 0x9b907b, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.06 }),
    // Aged roadside mossy stone
    mossLimeXY: paint('ashlar', 0xbab19b, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.07 }),
    mossLimeZY: paint('ashlar', 0xb0a792, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.07 }),
    mossLimeXZ: paint('ashlar', 0xc4bba6, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    graniteXY: paint('ashlar', 0x676a6e, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x707275, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 }),
    // Dark obsidian & Underdark / cinder basalt
    basaltXY: paint('ashlar', 0x2d3038, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x282b33, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x343741, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 }),
    basaltDark: paint('ashlar', 0x1e2027, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    obsidianFacet: (x, y, z) => {
      const band = Math.sin(x * 0.23 + y * 0.19 - z * 0.21);
      return band > 0.35 ? 0x242834 : (band < -0.4 ? 0x14161e : 0x1b1e28);
    },
    obsidianEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x3a4052 : 0x2c3140,
    slag: (x, y, z) => hash3(x, y, z, 41) > 0.65 ? 0x3a2a26 : 0x231e20,
    // Metals: dark iron, hammered steel, wrought silver, gilded brass, antique bronze
    iron: paint('metal', 0x383c43, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    ironRust: paint('metal', 0x4b3b34, { variance: 0.08 }),
    steel: paint('metal', 0x9fa7b2, { variance: 0.06 }),
    steelBright: paint('metal', 0xc2cad4, { variance: 0.05 }),
    silver: paint('metal', 0xbcc4d2, { variance: 0.06 }),
    silverBright: paint('metal', 0xd8dfe8, { variance: 0.04 }),
    silverDark: paint('metal', 0x6f7787, { variance: 0.06 }),
    brass: paint('metal', 0xc6963a, { variance: 0.06 }),
    brassBright: paint('metal', 0xe2b955, { variance: 0.04 }),
    brassDeep: paint('metal', 0x916722, { variance: 0.07 }),
    bronze: paint('metal', 0x8f6732, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x5c401d, { variance: 0.06 }),
    bronzeBright: paint('metal', 0xb38443, { variance: 0.06 }),
    // Glazes, ceramic mosaic & gemstones (all ordinary channels <= 0xf0)
    royalBlueGlaze: paint('glaze', 0x1f4578, { variance: 0.07 }),
    mosaicTeal: paint('glaze', 0x2d7f87, { variance: 0.07 }),
    mosaicAqua: paint('glaze', 0x4aa2a2, { variance: 0.06 }),
    mosaicCream: paint('glaze', 0xd5ccb2, { variance: 0.04 }),
    amethystGlaze: paint('glaze', 0x49226f, { variance: 0.08 }),
    sapphireGlaze: paint('glaze', 0x1b4c96, { variance: 0.08 }),
    slateCeramic: paint('glaze', 0x3b4954, { variance: 0.07 }),
    crimsonSilk: paint('silk', 0x8c222a, { variance: 0.06 }),
    crimsonDark: paint('silk', 0x5c151b, { variance: 0.05 }),
    firebrick: paint('tile', 0x8c442c, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    terracotta: paint('tile', 0xa65a3a, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    // Soil, moss, foliage
    soil: paint('plaster', 0x473628, { plane: 'xz', variance: 0.09 }),
    mossDark: (x, y, z) => hash3(x, y, z, 11) > 0.5 ? 0x365c2c : 0x3f6b33,
    mossMid: (x, y, z) => hash3(x, y, z, 13) > 0.5 ? 0x4e8238 : 0x5c9442,
    mossBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x6ea64d : 0x7cb558,
    petalCream: (x, y, z) => ((x + z) & 1) === 0 ? 0xdcd5bf : 0xe4dcc8,
    // Luminous runes & gems
    sapphireGlow: (x, y, z) => {
      const s = Math.sin(x * 0.4 + y * 0.35 + z * 0.3);
      return s > 0.3 ? 0x76d4ff : (s < -0.35 ? 0x267be8 : 0x47abff);
    },
    violetGlow: (x, y, z) => {
      const s = Math.sin(x * 0.45 + y * 0.35 - z * 0.4);
      return s > 0.3 ? 0xe0a2ff : (s < -0.35 ? 0x7e2cd4 : 0xb25cff);
    },
    emeraldGlow: (x, y, z) => {
      const s = Math.sin(x * 0.4 + y * 0.3 + z * 0.4);
      return s > 0.3 ? 0x7bf7b8 : (s < -0.35 ? 0x1ea86e : 0x3fd992);
    },
    emberGlow: (x, y, z) => {
      const s = Math.sin(x * 0.5 + y * 0.45 + z * 0.45);
      return s > 0.35 ? 0xffd066 : (s < -0.35 ? 0xd94414 : 0xff7b22);
    },
    amberRune: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff942b : 0xffbe55,
  };
}

/**
 * Shared finalizer: prunes floating voxels (`policy: 'ground'`), stamps exact
 * `rawPruned`, `droppedVoxels`, and `pruneStats` on handle + userData, and
 * calls `finish()` so `ctx.inspectGrid` captures the pristine grounded grid.
 */
export function finishRelicProp(id, g, ctx = {}, extra = {}) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats?.pruned ?? 0;
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = pruneStats?.kept ?? 0;
  }
  return handle;
}

/**
 * 1. `rel_chest_ironbound_raider_hoard` (~1.2m x 0.85m x 0.90m)
 * Sturdy oak-and-iron T2 warband treasure chest with arched banded lid, heavy
 * forged-iron padlock hasp, side carry rings, and corner iron studs.
 */
export function buildIronboundRaiderHoardChest(ctx = {}) {
  const id = 'rel_chest_ironbound_raider_hoard';
  const VS = 0.015625; // 1/64m micro-voxel pitch -> crisp studs, padlock & rings
  const g = makeRelicGrid(84, 64, 62, VS, [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'fabric',
  ]);
  const P = makeRelicPalettes();
  const cx = 42;
  const cz = 31;

  // Lower coffer footprint: halfW=33 (67 vox = 1.047m), halfD=21 (43 vox = 0.672m)
  // With carry rings + front padlock + corner studs -> ~1.20m W x 0.83m D x 0.91m H
  const hw = 32;
  const hd = 20;
  const bodyBot = 4;
  const rimY = 30;
  const lidTopY = 56;

  // 4 stout iron-shod oak sledge skid feet grounded strictly at y = 0..4 (LOD1-safe 2+ vox thick)
  for (const sx of [-1, 1]) {
    const fx0 = cx + sx * 22 - 4;
    const fx1 = cx + sx * 22 + 4;
    g.box(fx0, 0, cz - hd - 1, fx1, 2, cz + hd + 1, P.ironDark, 'iron');
    g.box(fx0 + 1, 2, cz - hd, fx1 - 1, 5, cz + hd, P.oakDarkZY, 'timber');
    // Rounded skid toe & heel iron shoe caps
    g.box(fx0 - 1, 0, cz - hd - 2, fx1 + 1, 1, cz - hd, P.iron, 'forged_metal');
    g.box(fx0 - 1, 0, cz + hd, fx1 + 1, 1, cz + hd + 2, P.iron, 'forged_metal');
  }
  // Cross-bracing iron anchor runner under belly so floor shadow feels rugged & weighty
  g.box(cx - hw, 2, cz - hd + 2, cx + hw, 4, cz + hd - 2, P.oakDarkXZ, 'timber');

  // Slight battered oak chest body (flares 2 vox wider toward rim for classic warband heft)
  for (let y = bodyBot; y <= rimY; y += 1) {
    const t = (y - bodyBot) / (rimY - bodyBot);
    const w = Math.round(hw - 1 + t * 1.5);
    const d = Math.round(hd - 1 + t * 1.5);
    const x0 = cx - w;
    const x1 = cx + w;
    const z0 = cz - d;
    const z1 = cz + d;
    const isSeam = (y === 11 || y === 17 || y === 23);

    // Solid interior core backing recessed side panels
    g.box(x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2, P.oakDarkXZ, 'timber');
    // Front & back horizontal oak plank staves
    for (let x = x0; x <= x1; x += 1) {
      const col = isSeam ? P.oakDarkXY : P.oakXY;
      setSafe(g, x, y, z0, col, 'timber');
      setSafe(g, x, y, z0 + 1, col, 'timber');
      setSafe(g, x, y, z1, col, 'timber');
      setSafe(g, x, y, z1 - 1, col, 'timber');
    }
    // Left & right oak planks with visible endgrain corners
    for (let z = z0; z <= z1; z += 1) {
      const isCornerEnd = z <= z0 + 1 || z >= z1 - 1;
      const col = isCornerEnd ? P.endgrain : (isSeam ? P.oakDarkZY : P.oakZY);
      const mat = isCornerEnd ? 'endgrain' : 'timber';
      setSafe(g, x0, y, z, col, mat);
      setSafe(g, x0 + 1, y, z, col, mat);
      setSafe(g, x1, y, z, col, mat);
      setSafe(g, x1 - 1, y, z, col, mat);
    }
  }

  // Deep crimson waxed-canvas weather gasket right at the lid parting line (y = 30)
  g.box(cx - hw - 1, rimY, cz - hd - 1, cx + hw + 1, rimY, cz + hd + 1, P.crimsonDark, 'fabric');

  // Arched barrel-vaulted oak lid (y = 31..56) with stepped plank curvature
  const lidBaseW = hw + 2;
  const lidHalfD = hd + 2;
  const lidArchH = lidTopY - rimY;
  for (let zOff = -lidHalfD; zOff <= lidHalfD; zOff += 1) {
    const u = zOff / lidHalfD;
    const arch = Math.sqrt(Math.max(0, 1 - u * u));
    const topY = rimY + 3 + Math.round(arch * (lidArchH - 3));
    const z = cz + zOff;
    const isStaveSeam = Math.abs(zOff) % 6 === 3;
    for (let y = rimY + 1; y <= topY; y += 1) {
      for (let x = cx - lidBaseW; x <= cx + lidBaseW; x += 1) {
        const isEndFace = x <= cx - lidBaseW + 1 || x >= cx + lidBaseW - 1;
        const isOuter = y >= topY - 1 || Math.abs(zOff) >= lidHalfD - 1 || isEndFace;
        if (isOuter) {
          const mat = isEndFace && y < topY - 2 ? 'endgrain' : 'timber';
          const col = isEndFace && y < topY - 2
            ? P.endgrain
            : (isStaveSeam ? P.oakDarkXZ : (y >= topY - 1 ? P.oakXZ : P.oakXY));
          setSafe(g, x, y, z, col, mat);
        }
      }
    }
  }

  // Forged-iron lower rim skirt, waist collar & upper lip band wrapping all 4 walls
  for (const [by, bh, mat] of [[bodyBot, 3, 'iron'], [rimY - 3, 2, 'forged_metal'], [rimY + 1, 2, 'forged_metal']]) {
    for (let y = by; y <= by + bh - 1; y += 1) {
      for (let x = cx - hw - 2; x <= cx + hw + 2; x += 1) {
        setSafe(g, x, y, cz - hd - 2, P.iron, mat);
        setSafe(g, x, y, cz + hd + 2, P.iron, mat);
      }
      for (let z = cz - hd - 2; z <= cz + hd + 2; z += 1) {
        setSafe(g, cx - hw - 2, y, z, P.iron, mat);
        setSafe(g, cx + hw + 2, y, z, P.iron, mat);
      }
    }
  }

  // 4 heavy forged-iron corner angle brackets with proud iron + brass corner rivet studs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ex = cx + sx * (hw + 2);
      const ez = cz + sz * (hd + 2);
      for (let y = bodyBot; y <= rimY - 1; y += 1) {
        for (let k = 0; k <= 4; k += 1) {
          setSafe(g, ex - sx * k, y, ez, P.ironDark, 'iron');
          setSafe(g, ex, y, ez - sz * k, P.ironDark, 'iron');
        }
        // Corner boss bevel
        setSafe(g, ex + sx, y, ez, P.iron, 'forged_metal');
        setSafe(g, ex, y, ez + sz, P.iron, 'forged_metal');
      }
      // Corner iron pyramid studs along vertical angle seams
      for (const sy of [7, 13, 19, 25]) {
        setSafe(g, ex + sx, sy, ez - sz * 2, P.steel, 'forged_metal');
        setSafe(g, ex - sx * 2, sy, ez + sz, P.steel, 'forged_metal');
        // Brass boss stud alternating mid-body
        if (sy === 13 || sy === 25) {
          setSafe(g, ex + sx, sy, ez + sz, P.brassBright, 'brass');
        } else {
          setSafe(g, ex + sx, sy, ez + sz, P.steel, 'forged_metal');
        }
      }
    }
  }

  // 2 main heavy iron armor straps + center crown strap wrapping body & arched lid
  const bandXs = [cx - 21, cx, cx + 21];
  for (let bi = 0; bi < bandXs.length; bi += 1) {
    const bx = bandXs[bi];
    const bandHalfW = bi === 1 ? 2 : 3;
    // Vertical body front & back straps
    for (let y = bodyBot; y <= rimY + 1; y += 1) {
      for (let ox = -bandHalfW; ox <= bandHalfW; ox += 1) {
        const isEdge = Math.abs(ox) === bandHalfW;
        const cf = isEdge ? P.ironDark : P.iron;
        if (bi !== 1) {
          setSafe(g, bx + ox, y, cz + hd + 3, cf, 'forged_metal');
          setSafe(g, bx + ox, y, cz - hd - 3, cf, 'forged_metal');
        } else if (y > 23) {
          setSafe(g, bx + ox, y, cz + hd + 3, cf, 'forged_metal');
        } else {
          setSafe(g, bx + ox, y, cz - hd - 3, cf, 'forged_metal');
        }
      }
      // Rivet studs every 6 vox along main straps
      if (y % 6 === 2 && bi !== 1) {
        setSafe(g, bx, y, cz + hd + 4, P.brass, 'brass');
        setSafe(g, bx, y, cz - hd - 4, P.steel, 'forged_metal');
      }
    }
    // Arched lid iron barrel strap wrapping cleanly from -Z lip over crest to +Z lip
    for (let zOff = -lidHalfD - 1; zOff <= lidHalfD + 1; zOff += 1) {
      const u = clamp(zOff / lidHalfD, -1, 1);
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const topY = rimY + 3 + Math.round(arch * (lidArchH - 3));
      const z = cz + zOff;
      for (let ox = -bandHalfW; ox <= bandHalfW; ox += 1) {
        const isEdge = Math.abs(ox) === bandHalfW;
        const cf = isEdge ? P.ironDark : P.iron;
        setSafe(g, bx + ox, topY, z, cf, 'forged_metal');
        setSafe(g, bx + ox, topY + 1, z, cf, 'forged_metal');
        if (Math.abs(zOff) === lidHalfD + 1) {
          setSafe(g, bx + ox, rimY + 2, z, cf, 'forged_metal');
        }
      }
      if (Math.abs(zOff) % 7 === 0) {
        setSafe(g, bx, topY + 2, z, bi === 1 ? P.brassBright : P.steel, bi === 1 ? 'brass' : 'forged_metal');
      }
    }
  }

  // Heavy forged-iron barrel-end arch straps framing -X and +X curved lid cheeks
  for (const sx of [-1, 1]) {
    const ex = cx + sx * (lidBaseW + 1);
    for (let zOff = -lidHalfD; zOff <= lidHalfD; zOff += 1) {
      const u = zOff / lidHalfD;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const topY = rimY + 3 + Math.round(arch * (lidArchH - 3));
      for (let dy = -2; dy <= 1; dy += 1) {
        setSafe(g, ex, topY + dy, cz + zOff, dy === 1 ? P.iron : P.ironDark, 'forged_metal');
      }
      if (Math.abs(zOff) % 6 === 2) {
        setSafe(g, ex + sx, topY - 1, cz + zOff, P.steel, 'forged_metal');
      }
    }
  }

  // Rear (-Z) forged-iron barrel hinges linking lid straps solidly to body straps
  for (const bx of [cx - 21, cx, cx + 21]) {
    g.box(bx - 3, rimY - 1, cz - hd - 4, bx + 3, rimY + 2, cz - hd - 2, P.iron, 'forged_metal');
    g.box(bx - 4, rimY, cz - hd - 5, bx + 4, rimY + 1, cz - hd - 4, P.brass, 'brass');
  }

  // Hero front (+Z) escutcheon lockplate, hinged hasp strap & chunky dangling padlock
  const fz = cz + hd + 3;
  // Escutcheon iron shield plate mounted across upper body face
  g.box(cx - 7, 17, fz - 1, cx + 7, 30, fz + 1, P.ironDark, 'iron');
  g.box(cx - 6, 18, fz + 1, cx + 6, 29, fz + 1, P.iron, 'forged_metal');
  // Chamfered shield corners
  for (const sx of [-1, 1]) {
    clearSafe(g, cx + sx * 7, 17, fz + 1);
    setSafe(g, cx + sx * 6, 18, fz + 2, P.brassBright, 'brass');
    setSafe(g, cx + sx * 6, 28, fz + 2, P.brassBright, 'brass');
  }
  // Overhanging hinged iron hasp descending cleanly from arched lid lip
  g.box(cx - 3, 25, fz + 1, cx + 3, 35, fz + 3, P.iron, 'forged_metal');
  g.box(cx - 2, 26, fz + 3, cx + 2, 34, fz + 3, P.steel, 'forged_metal');
  // Brass staple loop anchored into plate & hasp slot
  g.box(cx - 2, 24, fz + 3, cx + 2, 27, fz + 5, P.brass, 'brass');

  // Heavy hanging iron padlock (100% 6-connected via thick arched shackle into staple)
  const pyMid = 17;
  const pzLock = fz + 4;
  // Shackle legs rising directly into brass staple (y = 20..26, balanced forged steel tone)
  g.box(cx - 3, 20, pzLock, cx - 2, 25, pzLock + 1, P.steel, 'forged_metal');
  g.box(cx + 2, 20, pzLock, cx + 3, 25, pzLock + 1, P.steel, 'forged_metal');
  g.box(cx - 2, 25, pzLock, cx + 2, 26, pzLock + 1, P.steel, 'forged_metal');
  setSafe(g, cx - 2, 26, pzLock + 1, P.iron, 'forged_metal');
  setSafe(g, cx + 2, 26, pzLock + 1, P.iron, 'forged_metal');
  // Padlock stout riveted body (y = 11..21)
  g.box(cx - 5, 11, pzLock - 1, cx + 5, 20, pzLock + 2, P.iron, 'iron');
  g.box(cx - 4, 12, pzLock + 2, cx + 4, 19, pzLock + 3, P.ironDark, 'iron');
  // Brass trim band & vertical keyhole slot on padlock face
  g.box(cx - 4, 12, pzLock + 3, cx + 4, 12, pzLock + 3, P.brass, 'brass');
  g.box(cx - 4, 19, pzLock + 3, cx + 4, 19, pzLock + 3, P.brass, 'brass');
  setSafe(g, cx, 16, pzLock + 3, 0x0b0c0e, 'iron');
  setSafe(g, cx, 15, pzLock + 3, 0x0b0c0e, 'iron');
  setSafe(g, cx, 14, pzLock + 3, 0x0b0c0e, 'iron');
  // Corner brass rivets on padlock
  setSafe(g, cx - 3, 18, pzLock + 3, P.brassBright, 'brass');
  setSafe(g, cx + 3, 18, pzLock + 3, P.brassBright, 'brass');
  setSafe(g, cx - 3, 13, pzLock + 3, P.brassBright, 'brass');
  setSafe(g, cx + 3, 13, pzLock + 3, P.brassBright, 'brass');
  // Proud sculpted brass-and-iron warband chevron crest seated cleanly on curved front lid
  for (let y = 37; y <= 46; y += 1) {
    const zSurf = cz + lidHalfD - Math.round((y - 35) * 0.32);
    g.box(cx - 5, y, zSurf - 1, cx + 5, y, zSurf, P.ironDark, 'forged_metal');
    if (y === 41 || y === 42) {
      g.box(cx - 6, y, zSurf, cx + 6, y, zSurf + 1, P.brass, 'brass');
    }
  }
  g.box(cx - 3, 39, cz + lidHalfD - 2, cx + 3, 44, cz + lidHalfD - 1, P.brassBright, 'brass');
  g.box(cx - 1, 40, cz + lidHalfD - 1, cx + 1, 43, cz + lidHalfD, P.iron, 'forged_metal');

  // Heavy side carry ring handles mounted on diamond iron backplates (-X and +X)
  for (const sx of [-1, 1]) {
    const wx = cx + sx * (hw + 2);
    // Diamond backing plate anchored squarely on side oak planks
    for (let dy = -6; dy <= 6; dy += 1) {
      const span = Math.max(0, 6 - Math.abs(dy));
      for (let dz = -span; dz <= span; dz += 1) {
        setSafe(g, wx, 20 + dy, cz + dz, P.ironDark, 'iron');
      }
    }
    // Pivot boss bracket extending outward 2 vox
    g.box(wx, 20, cz - 3, wx + sx * 3, 23, cz + 3, P.iron, 'forged_metal');
    g.box(wx + sx * 2, 21, cz - 2, wx + sx * 3, 22, cz + 2, P.brass, 'brass');
    // Thick dangling iron carry ring (6-connected rectangular-oval hoop, LOD1-safe)
    const ringX = wx + sx * 4;
    drawConnectedRing3D(g, ringX, 15, cz, 6.2, [0, 0, 1], [0, 1, 0], P.steel, 'forged_metal', 0.85, { segs: 28 });
    // Solid bridge anchoring top of ring firmly into pivot boss
    g.box(wx + sx * 1, 20, cz - 2, ringX, 22, cz + 2, P.iron, 'forged_metal');
  }

  // Row of raised iron square studs framing front & back upper/lower plank borders
  for (const sz of [-1, 1]) {
    const zStud = cz + sz * (hd + 3);
    for (const sx of [-14, -10, 10, 14, -27, 27]) {
      setSafe(g, cx + sx, rimY - 2, zStud, P.steel, 'forged_metal');
      setSafe(g, cx + sx, bodyBot + 1, zStud, P.steel, 'forged_metal');
    }
  }

  return finishRelicProp(id, g, ctx);
}

/**
 * 2. `rel_chest_gilded_royal_reliquary` (~1.3m x 0.90m x 1.05m)
 * Ornate Morningstar carved limestone & gilded-brass T3 boss vault coffer inlaid
 * with glowing sapphire gems, stepped plinth feet & winged sun-clasp.
 */
export function buildGildedRoyalReliquaryChest(ctx = {}) {
  const id = 'rel_chest_gilded_royal_reliquary';
  const VS = 0.015625;
  const g = makeRelicGrid(92, 74, 66, VS, [
    'ashlar', 'stone', 'brass', 'emissive_rune', 'glaze', 'silk', 'forged_metal',
  ]);
  const P = makeRelicPalettes();
  const cx = 46;
  const cz = 33;

  const hw = 35; // 71 vox body + brass handles/scrolls -> ~1.30m W
  const hd = 22; // 45 vox body + sun-clasp/hinges -> ~0.89m D
  const plinthTop = 7;
  const rimY = 34;
  const domeTop = 62;

  // Stepped carved-limestone royal corner plinth feet (grounded y = 0..7)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = cx + sx * (hw - 4);
      const fz = cz + sz * (hd - 3);
      g.box(fx - 7, 0, fz - 6, fx + 7, 2, fz + 6, P.limeDark, 'stone');
      g.box(fx - 6, 2, fz - 5, fx + 6, 4, fz + 5, P.limeTrim, 'ashlar');
      g.box(fx - 5, 4, fz - 4, fx + 5, 7, fz + 4, P.brass, 'brass');
      // Sculpted brass lion-paw toe ridges facing outward
      g.box(fx - 4, 0, fz + sz * 5, fx + 4, 2, fz + sz * 7, P.brassDeep, 'brass');
      g.box(fx - 2, 0, fz + sz * 7, fx + 2, 1, fz + sz * 8, P.brass, 'brass');
    }
  }
  // Stepped carved baseboard skirt tying all 4 royal feet together (y = 3..9)
  g.box(cx - hw - 1, 3, cz - hd - 1, cx + hw + 1, 5, cz + hd + 1, P.limeDark, 'stone');
  g.box(cx - hw - 2, 5, cz - hd - 2, cx + hw + 2, 7, cz + hd + 2, P.limeTrim, 'ashlar');
  g.box(cx - hw - 2, 7, cz - hd - 2, cx + hw + 2, 8, cz + hd + 2, P.brass, 'brass');
  g.box(cx - hw, 8, cz - hd, cx + hw, 9, cz + hd, P.limeXY, 'ashlar');

  // Main carved Morningstar limestone coffer body (y = 9..34)
  g.box(cx - hw, 9, cz - hd, cx + hw, rimY - 1, cz + hd, P.limeXY, 'ashlar');
  // Subtle cool side masonry grain on -X / +X walls
  for (let y = 10; y <= rimY - 2; y += 1) {
    for (let z = cz - hd + 1; z <= cz + hd - 1; z += 1) {
      setSafe(g, cx - hw, y, z, P.limeZY, 'ashlar');
      setSafe(g, cx + hw, y, z, P.limeZY, 'ashlar');
    }
  }

  // Deep recessed royal-blue glazed heraldic coffers framed in gilded brass on all 4 faces
  const panelXs = [-19, 19];
  for (const sz of [-1, 1]) {
    const faceZ = cz + sz * hd;
    const inZ = faceZ - sz * 2;
    // Recessed twin panels flanking central clasp/spine zone
    for (const pxOff of panelXs) {
      const px = cx + pxOff;
      g.clearBox(px - 10, 13, faceZ, px + 10, 28, faceZ);
      g.box(px - 10, 13, faceZ - sz, px + 10, 28, inZ, P.royalBlueGlaze, 'glaze');
      // Gilded brass beveled frame around each coffer recess
      g.box(px - 11, 12, faceZ, px + 11, 13, faceZ + sz, P.brass, 'brass');
      g.box(px - 11, 28, faceZ, px + 11, 29, faceZ + sz, P.brass, 'brass');
      g.box(px - 11, 12, faceZ, px - 10, 29, faceZ + sz, P.brass, 'brass');
      g.box(px + 10, 12, faceZ, px + 11, 29, faceZ + sz, P.brass, 'brass');
      // Raised brass diamond tracery framing glowing sapphire cabochon gem
      strand(g, [
        [px, 14, faceZ],
        [px + 8, 20, faceZ],
        [px, 27, faceZ],
        [px - 8, 20, faceZ],
        [px, 14, faceZ],
      ], P.brassBright, 0.55, 'brass');
      drawFacetedGem(g, px, 20, faceZ, 2.7, 3.2, 2.2, 0x1552d4, 0x8be4ff, 'emissive_rune', 0x12327a, 'glaze');
    }
    // Central sapphire strip border behind clasp (front) or heraldic medallion (rear)
    g.box(cx - 5, 11, faceZ - sz, cx + 5, 30, faceZ, P.royalBlueGlaze, 'glaze');
    g.box(cx - 6, 11, faceZ, cx + 6, 30, faceZ, P.brass, 'brass');
    if (sz === -1) {
      drawFacetedGem(g, cx, 20, faceZ - 1, 3.2, 3.8, 2.2, 0x1d62e8, 0x9cecff, 'emissive_rune', 0x12327a, 'glaze');
    }
  }
  // Side face recessed royal blue panels & gilded corner pilasters (-X / +X)
  for (const sx of [-1, 1]) {
    const faceX = cx + sx * hw;
    g.clearBox(faceX, 13, cz - 12, faceX, 28, cz + 12);
    g.box(faceX - sx, 13, cz - 12, faceX - sx * 2, 28, cz + 12, P.royalBlueGlaze, 'glaze');
    g.box(faceX, 12, cz - 13, faceX + sx, 13, cz + 13, P.brass, 'brass');
    g.box(faceX, 28, cz - 13, faceX + sx, 29, cz + 13, P.brass, 'brass');
    g.box(faceX, 12, cz - 13, faceX + sx, 29, cz - 12, P.brass, 'brass');
    g.box(faceX, 12, cz + 12, faceX + sx, 29, cz + 13, P.brass, 'brass');
  }

  // 4 fluted gilded corner pilasters with stepped Corinthian-style brass capitals
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * (hw + 1);
      const pz = cz + sz * (hd + 1);
      g.box(px - 2, 8, pz - 2, px + 2, rimY - 1, pz + 2, P.limeTrim, 'ashlar');
      g.box(px - 1, 9, pz - 1, px + 1, rimY - 2, pz + 1, P.brass, 'brass');
      g.box(px - 2, rimY - 4, pz - 2, px + 2, rimY - 1, pz + 2, P.brassBright, 'brass');
      g.box(px - 2, 8, pz - 2, px + 2, 10, pz + 2, P.brassDeep, 'brass');
    }
  }

  // Royal cornice rim & thin crimson-silk interior gasket trim (y = 33..36)
  g.box(cx - hw - 3, rimY - 1, cz - hd - 3, cx + hw + 3, rimY, cz + hd + 3, P.brassBright, 'brass');
  g.box(cx - hw - 1, rimY + 1, cz - hd - 1, cx + hw + 1, rimY + 1, cz + hd + 1, P.crimsonSilk, 'silk');
  g.box(cx - hw - 3, rimY + 2, cz - hd - 3, cx + hw + 3, rimY + 3, cz + hd + 3, P.brass, 'brass');

  // Sculpted ogee-domed limestone royal vault lid (y = 37..62)
  const lidW = hw + 1;
  const lidD = hd + 1;
  const vaultH = domeTop - (rimY + 3);
  for (let zOff = -lidD; zOff <= lidD; zOff += 1) {
    const u = Math.abs(zOff) / lidD;
    // Graceful royal ogee-arch profile (fuller shoulders, crisp central crown ridge)
    const ogee = Math.pow(Math.max(0, 1 - u * u), 0.72) * (1 - 0.14 * u * u) + 0.14 * Math.pow(1 - u, 3);
    const yTop = rimY + 3 + Math.round(clamp(ogee, 0, 1.05) * vaultH);
    const z = cz + zOff;
    for (let y = rimY + 3; y <= yTop; y += 1) {
      for (let x = cx - lidW; x <= cx + lidW; x += 1) {
        const isEdge = y >= yTop - 1 || Math.abs(x - cx) >= lidW - 1 || Math.abs(zOff) >= lidD - 1;
        if (isEdge) {
          const isGlazeBand = Math.abs(zOff) >= 8 && Math.abs(zOff) <= 13 && y >= yTop - 1 && Math.abs(x - cx) < lidW - 4;
          setSafe(g, x, y, z, isGlazeBand ? P.royalBlueGlaze : P.limeXZ, isGlazeBand ? 'glaze' : 'ashlar');
        }
      }
    }
  }

  // Gilded brass lid ribs wrapping cleanly across dome & side shoulders
  for (const bx of [cx - 21, cx, cx + 21]) {
    for (let zOff = -lidD - 1; zOff <= lidD + 1; zOff += 1) {
      const u = clamp(Math.abs(zOff) / lidD, 0, 1);
      const ogee = Math.pow(Math.max(0, 1 - u * u), 0.72) * (1 - 0.14 * u * u) + 0.14 * Math.pow(1 - u, 3);
      const yTop = rimY + 3 + Math.round(clamp(ogee, 0, 1.05) * vaultH);
      const hwRib = bx === cx ? 2 : 2;
      for (let ox = -hwRib; ox <= hwRib; ox += 1) {
        setSafe(g, bx + ox, yTop, cz + zOff, Math.abs(ox) === hwRib ? P.brassDeep : P.brassBright, 'brass');
        setSafe(g, bx + ox, yTop + 1, cz + zOff, P.brass, 'brass');
      }
    }
  }

  // Ornate gilded crown ridge cresting & sapphire finial beads running along lid peak (y = 62..68)
  g.box(cx - lidW - 1, domeTop, cz - 2, cx + lidW + 1, domeTop + 2, cz + 2, P.brass, 'brass');
  for (let xOff = -lidW + 2; xOff <= lidW - 2; xOff += 6) {
    const isMajor = xOff === 0 || Math.abs(xOff) === 18;
    const hCrest = isMajor ? 5 : 3;
    g.box(cx + xOff - 1, domeTop + 2, cz - 1, cx + xOff + 1, domeTop + hCrest, cz + 1, P.brassBright, 'brass');
    if (isMajor) {
      drawFacetedGem(g, cx + xOff, domeTop + hCrest + 1, cz, 2.0, 2.2, 2.0, 0x1a6eff, 0x9ef0ff, 'emissive_rune');
    }
  }
  // 4 corner gilded urn finials crowning upper lid corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = cx + sx * (lidW + 1);
      const fz = cz + sz * (lidD + 1);
      g.box(fx - 2, rimY + 3, fz - 2, fx + 2, rimY + 7, fz + 2, P.brass, 'brass');
      g.box(fx - 1, rimY + 7, fz - 1, fx + 1, rimY + 10, fz + 1, P.brassBright, 'brass');
      setSafe(g, fx, rimY + 11, fz, 0x72dbff, 'emissive_rune');
    }
  }

  // Rear (-Z) heavy gilded royal hinges
  for (const bx of [cx - 21, cx, cx + 21]) {
    g.box(bx - 3, rimY - 2, cz - hd - 4, bx + 3, rimY + 5, cz - hd - 2, P.brass, 'brass');
    g.box(bx - 4, rimY + 1, cz - hd - 5, bx + 4, rimY + 2, cz - hd - 4, P.brassBright, 'brass');
  }

  // Hero front (+Z) Winged Sun-Clasp with central radiant sapphire jewel!
  const cfz = cz + hd + 3;
  const sunY = rimY + 1;
  // Gilded sun clasp anchor base plate & descending trefoil tongue
  g.box(cx - 5, 22, cfz - 1, cx + 5, 42, cfz + 1, P.brassDeep, 'brass');
  g.box(cx - 3, 18, cfz, cx + 3, 25, cfz + 2, P.brass, 'brass');
  g.box(cx - 1, 16, cfz + 1, cx + 1, 19, cfz + 2, P.brassBright, 'brass');
  // Radiating solar disk halo
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const ray = r <= 6.2 + Math.cos(ang * 12) * 1.15;
      if (ray) {
        setSafe(g, cx + dx, sunY + dy, cfz + 1, r > 5.0 ? P.brassBright : P.brass, 'brass');
        if (r < 4.5) setSafe(g, cx + dx, sunY + dy, cfz + 2, P.brassBright, 'brass');
      }
    }
  }
  // Brilliant central sapphire sun-heart gem
  drawFacetedGem(g, cx, sunY, cfz + 3, 3.2, 3.5, 2.2, 0x105ee6, 0xa8f0ff, 'emissive_rune', 0x183c8a, 'glaze');

  // Swept-back layered gilded brass wings flaring symmetrically across the front lid seam
  for (const sx of [-1, 1]) {
    const featherLayers = [
      // [xStart, xEnd, yStart, yEnd, zOut, thickness]
      [6, 17, 2, 7, 1, 1.3],
      [6, 15, 0, 2, 1, 1.15],
      [5, 13, -3, -2, 0, 1.05],
      [5, 10, -5, -6, 0, 0.9],
    ];
    for (let fi = 0; fi < featherLayers.length; fi += 1) {
      const [xs, xe, ys, ye, zo, rad] = featherLayers[fi];
      drawBeam(
        g,
        [cx + sx * xs, sunY + ys, cfz + zo],
        [cx + sx * xe, sunY + ye, cfz - 1],
        rad,
        0.55,
        fi % 2 === 0 ? P.brassBright : P.brass,
        'brass',
        { bendY: 1.4 }
      );
    }
    // Small inner sapphire wing-accent stones welded cleanly into wing feathers
    setSafe(g, cx + sx * 9, sunY + 3, cfz + 1, 0x54c6ff, 'emissive_rune');
    setSafe(g, cx + sx * 9, sunY + 3, cfz, P.brassBright, 'brass');
    setSafe(g, cx + sx * 10, sunY + 1, cfz + 1, 0x2688ff, 'emissive_rune');
    setSafe(g, cx + sx * 10, sunY + 1, cfz, P.brassBright, 'brass');
  }

  // Side gilded rosette carry rings (-X and +X)
  for (const sx of [-1, 1]) {
    const wx = cx + sx * (hw + 1);
    drawCap(g, wx, 21, cz, 4.0, P.brassDeep, 'brass');
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= 4.3) {
          setSafe(g, wx + sx, 21 + dy, cz + dz, P.brassBright, 'brass');
        }
      }
    }
    g.box(wx + sx, 19, cz - 2, wx + sx * 3, 22, cz + 2, P.brass, 'brass');
    drawConnectedRing3D(g, wx + sx * 4, 15, cz, 5.6, [0, 0, 1], [0, 1, 0], P.brassBright, 'brass', 0.85, { segs: 28 });
    g.box(wx + sx * 1, 20, cz - 2, wx + sx * 4, 21, cz + 2, P.brassBright, 'brass');
  }

  // Subtle side royal sapphire inlay bosses & sculpted gilded sunburst medallions on lid gables
  for (const sx of [-1, 1]) {
    const gx = cx + sx * lidW;
    // Recessed royal-blue glazed arch inset + brass sunburst rosette centered on each side gable
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const r = Math.hypot(dy, dz);
        const ang = Math.atan2(dy, dz);
        if (r <= 6.2 + Math.cos(ang * 8) * 1.1) {
          setSafe(g, gx, 46 + dy, cz + dz, r > 4.6 ? P.brassBright : (r > 2.6 ? P.royalBlueGlaze : P.brass), r > 4.6 || r <= 2.6 ? 'brass' : 'glaze');
        }
      }
    }
    drawFacetedGem(g, gx + sx, 46, cz, 1.5, 2.3, 2.3, 0x1554d9, 0x9ceeff, 'emissive_rune');
    // Curved brass gable edge molding tracing the side ogee arch profile
    for (let zOff = -lidD; zOff <= lidD; zOff += 1) {
      const u = clamp(Math.abs(zOff) / lidD, 0, 1);
      const ogee = Math.pow(Math.max(0, 1 - u * u), 0.72) * (1 - 0.14 * u * u) + 0.14 * Math.pow(1 - u, 3);
      const yArch = rimY + 3 + Math.round(clamp(ogee, 0, 1.05) * vaultH);
      setSafe(g, gx, yArch, cz + zOff, P.brassBright, 'brass');
      setSafe(g, gx, yArch - 1, cz + zOff, P.brass, 'brass');
    }
    drawFacetedGem(g, cx + sx * (hw + 1), 21, cz, 1.5, 2.1, 2.1, 0x1554d9, 0x8be4ff, 'emissive_rune');
  }

  return finishRelicProp(id, g, ctx);
}

/**
 * 3. `rel_chest_drow_obsidian_strongbox` (~1.25m x 0.85m x 0.95m)
 * Sharp-faceted Underdark dark-basalt & wrought-silver chest sealed by a
 * glowing violet spider-sigil clasp & spiked obsidian corner brackets.
 */
export function buildDrowObsidianStrongboxChest(ctx = {}) {
  const id = 'rel_chest_drow_obsidian_strongbox';
  const VS = 0.015625;
  const g = makeRelicGrid(88, 68, 64, VS, [
    'stone', 'ashlar', 'metal', 'forged_metal', 'iron', 'emissive_rune', 'glaze',
  ]);
  const P = makeRelicPalettes();
  const cx = 44;
  const cz = 32;

  const rimY = 31;
  const peakY = 55;

  // Angular flared arachnid-claw obsidian base feet (grounded y = 0..7)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 28;
      const bz = cz + sz * 18;
      // Grounded outward-splayed talon foot (2+ vox thick at y=0..1)
      drawBeam(g, [cx + sx * 35, 1, cz + sz * 23], [bx, 8, bz], 2.4, 3.0, P.obsidianFacet, 'stone');
      g.box(cx + sx * 33 - 2, 0, cz + sz * 21 - 2, cx + sx * 33 + 2, 2, cz + sz * 21 + 2, P.obsidianEdge, 'stone');
      // Silver talon tip sheath
      g.box(cx + sx * 36 - 1, 0, cz + sz * 23 - 1, cx + sx * 36 + 1, 2, cz + sz * 23 + 1, P.silver, 'metal');
    }
  }
  // Recessed stepped obsidian under-plinth connecting feet cleanly
  g.box(cx - 28, 3, cz - 17, cx + 28, 6, cz + 17, P.basaltDark, 'stone');
  g.box(cx - 31, 6, cz - 19, cx + 31, 8, cz + 19, P.obsidianEdge, 'ashlar');

  // Sarcophagus-profile sharply flared obsidian body (tapers wider toward shoulder rim!)
  for (let y = 7; y <= rimY; y += 1) {
    const t = (y - 7) / (rimY - 7);
    const hw = Math.round(28 + t * 5.5);
    const hd = Math.round(16 + t * 4.5);
    const isSilverTrim = y === 8 || y === rimY - 1;
    // Chamfered octagonal/faceted cross section
    const ch = 4;
    for (let z = cz - hd; z <= cz + hd; z += 1) {
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > hw + hd - ch) continue;
        const isShell = ax >= hw - 1 || az >= hd - 1 || ax + az >= hw + hd - ch - 1;
        if (!isShell && y > 9 && y < rimY - 2) continue;
        if (isSilverTrim) {
          setSafe(g, x, y, z, P.silverDark, 'metal');
        } else {
          setSafe(g, x, y, z, (ax === hw || az === hd) ? P.obsidianFacet : P.basaltXY, (ax + az) % 2 === 0 ? 'stone' : 'ashlar');
        }
      }
    }
  }
  // Glowing thin violet energy crack gleaming along upper parting seal
  for (let x = cx - 32; x <= cx + 32; x += 1) {
    const crackCol = (Math.abs(x - cx) % 4 === 0) ? 0xd99cff : 0x7b25cc;
    setSafe(g, x, rimY, cz + 20, crackCol, 'emissive_rune');
    setSafe(g, x, rimY, cz - 20, crackCol, 'emissive_rune');
  }
  for (let z = cz - 19; z <= cz + 19; z += 1) {
    const crackCol = (Math.abs(z - cz) % 4 === 0) ? 0xd99cff : 0x7b25cc;
    setSafe(g, cx - 33, rimY, z, crackCol, 'emissive_rune');
    setSafe(g, cx + 33, rimY, z, crackCol, 'emissive_rune');
  }

  // Dark amethyst glazed recessed side panels with delicate wrought-silver spiderweb tracery
  for (const sz of [-1, 1]) {
    for (const pxOff of [-19, 19]) {
      const px = cx + pxOff;
      const pz = cz + sz * 19;
      g.box(px - 8, 13, pz - sz, px + 8, 26, pz, P.amethystGlaze, 'glaze');
      // Silver diagonal spiderweb frame & radial ribs
      strand(g, [[px - 9, 12, pz + sz], [px + 9, 12, pz + sz], [px + 9, 27, pz + sz], [px - 9, 27, pz + sz], [px - 9, 12, pz + sz]], P.silver, 0, 'metal');
      strand(g, [[px - 8, 13, pz], [px + 8, 26, pz]], P.silverDark, 0, 'metal');
      strand(g, [[px + 8, 13, pz], [px - 8, 26, pz]], P.silverDark, 0, 'metal');
      // Tiny glowing violet rune diamond centered inside side panel
      drawFacetedGem(g, px, 19, pz + sz, 1.8, 2.5, 1.4, 0x6d1fc2, 0xe8baff, 'emissive_rune');
    }
  }
  for (const sx of [-1, 1]) {
    const px = cx + sx * 31;
    g.box(px - sx, 13, cz - 10, px, 26, cz + 10, P.amethystGlaze, 'glaze');
    strand(g, [[px + sx, 12, cz - 11], [px + sx, 12, cz + 11], [px + sx, 27, cz + 11], [px + sx, 27, cz - 11], [px + sx, 12, cz - 11]], P.silver, 0, 'metal');
  }

  // Razor-faceted trapezoidal pitched obsidian lid (y = 32..55)
  const lidHw = 34;
  const lidHd = 21;
  for (let y = rimY + 1; y <= peakY; y += 1) {
    const t = (y - (rimY + 1)) / (peakY - (rimY + 1));
    // Crisp 3-facet beveled gothic profile
    const w = Math.round(lidHw - t * 6.5);
    const d = Math.round(lidHd * (t < 0.45 ? 1 - t * 0.55 : 0.7525 - (t - 0.45) * 1.18));
    const ch = Math.max(2, Math.round(5 - t * 3));
    if (d < 2) break;
    for (let z = cz - d; z <= cz + d; z += 1) {
      for (let x = cx - w; x <= cx + w; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > w + d - ch) continue;
        const isShell = ax >= w - 1 || az >= d - 1 || y === peakY || y === rimY + 1;
        if (!isShell) continue;
        const isRidge = az <= 1 && y >= peakY - 2;
        setSafe(g, x, y, z, isRidge ? P.silverBright : P.obsidianFacet, isRidge ? 'forged_metal' : 'stone');
      }
    }
  }
  // Sharp wrought-silver dorsal crest spine + twin dorsal thorns rising to y = 60 (~0.94m!)
  g.box(cx - 29, peakY, cz - 1, cx + 29, peakY + 1, cz + 1, P.silverBright, 'forged_metal');
  for (const xOff of [-22, -11, 0, 11, 22]) {
    const sh = xOff === 0 ? 5 : (Math.abs(xOff) === 11 ? 3 : 4);
    drawBeam(g, [cx + xOff, peakY, cz], [cx + xOff + Math.sign(xOff), peakY + sh, cz], 1.1, 0.45, P.silverBright, 'forged_metal');
  }

  // Wrought-silver gothic armor straps draping over faceted lid
  for (const bx of [cx - 19, cx, cx + 19]) {
    const isCenter = bx === cx;
    const ptsFront = [
      [bx, 9, cz + 17],
      [bx, 20, cz + 19],
      [bx, rimY + 1, cz + lidHd],
      [bx, rimY + 12, cz + 16],
      [bx, peakY, cz + 2],
      [bx, peakY, cz - 2],
      [bx, rimY + 12, cz - 16],
      [bx, rimY + 1, cz - lidHd],
      [bx, 20, cz - 19],
      [bx, 9, cz - 17],
    ];
    strand(g, ptsFront, P.silver, isCenter ? 0.65 : 0.75, 'metal');
    if (!isCenter) {
      // Decorative silver side-flank barbs protruding slightly along straps
      for (const sz of [-1, 1]) {
        g.box(bx - 1, rimY + 10, cz + sz * 15, bx + 1, rimY + 14, cz + sz * 17, P.silverBright, 'forged_metal');
      }
    }
  }

  // Iconic spiked obsidian corner brackets sweeping upward like gothic arachnid fangs!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = cx + sx * 32;
      const lz = cz + sz * 19;
      // Vertical spiked obsidian rib climbing body corner
      drawBeam(g, [cx + sx * 29, 7, cz + sz * 16], [lx, rimY, lz], 2.2, 2.0, P.obsidianEdge, 'stone');
      drawBeam(g, [lx, rimY, lz], [cx + sx * 36, rimY + 9, cz + sz * 23], 1.8, 0.75, P.obsidianFacet, 'stone');
      // Silver-bladed outer spine edge gripping corner bracket
      strand(g, [
        [cx + sx * 31, 8, cz + sz * 18],
        [cx + sx * 34, rimY, cz + sz * 21],
        [cx + sx * 37, rimY + 11, cz + sz * 24],
      ], P.silverBright, 0.55, 'forged_metal');
      // Subtle glowing violet fang-pin tucked beneath each corner spike
      setSafe(g, cx + sx * 33, rimY - 2, cz + sz * 20, 0xc378ff, 'emissive_rune');
    }
  }

  // Rear (-Z) jagged wrought-silver hinge spikes
  for (const bx of [cx - 19, cx, cx + 19]) {
    g.box(bx - 3, rimY - 3, cz - 22, bx + 3, rimY + 3, cz - 20, P.silverDark, 'metal');
    drawBeam(g, [bx, rimY, cz - 22], [bx, rimY + 2, cz - 24], 0.9, 0.5, P.silverBright, 'forged_metal');
  }

  // Hero front (+Z) glowing violet Spider-Sigil Clasp!
  const sfz = cz + 21;
  const scy = rimY - 1;
  // Dark octagonal obsidian-and-silver sigil housing plate
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 7 && Math.abs(dx) + Math.abs(dy) <= 11) {
        const isRim = Math.max(Math.abs(dx), Math.abs(dy)) >= 6 || Math.abs(dx) + Math.abs(dy) >= 10;
        setSafe(g, cx + dx, scy + dy, sfz, isRim ? P.silver : P.basaltDark, isRim ? 'metal' : 'stone');
      }
    }
  }
  // 8 sculpted wrought-silver spider legs splayed radially across the lock plate
  const spiderLegSpecs = [
    // [dxMid, dyMid, dxTip, dyTip]
    [4, 4, 9, 8],
    [6, 1, 10, 2],
    [5, -2, 9, -4],
    [4, -5, 7, -9],
  ];
  for (const sx of [-1, 1]) {
    for (const [mx, my, tx, ty] of spiderLegSpecs) {
      strand(g, [
        [cx + sx * 2, scy, sfz + 1],
        [cx + sx * mx, scy + my, sfz + 2],
        [cx + sx * tx, scy + ty, sfz + 1],
      ], P.silverBright, 0.35, 'forged_metal');
    }
  }
  // Glowing violet faceted spider abdomen + head hourglass core (unmistakable sigil!)
  drawFacetedGem(g, cx, scy - 2, sfz + 2, 2.8, 3.6, 1.9, 0x6c18c4, 0xf2caff, 'emissive_rune', 0x3b1363, 'glaze');
  drawFacetedGem(g, cx, scy + 3, sfz + 2, 1.9, 2.0, 1.6, 0x892be0, 0xf5d9ff, 'emissive_rune');
  // Twin crimson/white spider fangs beneath head
  setSafe(g, cx - 1, scy + 5, sfz + 2, P.silverBright, 'forged_metal');
  setSafe(g, cx + 1, scy + 5, sfz + 2, P.silverBright, 'forged_metal');

  // Side wrought-silver spiked carry handles (-X and +X) & lid gable silver chevron filigree
  for (const sx of [-1, 1]) {
    const hx = cx + sx * 32;
    g.box(hx, 18, cz - 4, hx + sx * 2, 23, cz + 4, P.silverDark, 'metal');
    drawConnectedRing3D(g, hx + sx * 4, 15, cz, 5.4, [0, 0, 1], [0, 1, 0], P.silverBright, 'forged_metal', 0.78, { segs: 24 });
    g.box(hx + sx * 1, 19, cz - 2, hx + sx * 4, 21, cz + 2, P.silverBright, 'forged_metal');
    // Ornate wrought-silver chevron filigree & glowing violet diamond rune centered on side lid gables
    const gx = cx + sx * 30;
    strand(g, [[gx, rimY + 4, cz - 12], [gx - sx * 1, peakY - 5, cz], [gx, rimY + 4, cz + 12]], P.silver, 0, 'metal');
    strand(g, [[gx, rimY + 4, cz - 7], [gx - sx * 1, rimY + 13, cz], [gx, rimY + 4, cz + 7]], P.silverBright, 0, 'forged_metal');
    drawFacetedGem(g, cx + sx * 31, rimY + 11, cz, 1.2, 2.6, 2.0, 0x6c18c4, 0xf2caff, 'emissive_rune');
  }

  return finishRelicProp(id, g, ctx);
}

export const CHESTS_AND_SHRINES_A_BUILDERS = Object.freeze({
  rel_chest_ironbound_raider_hoard: buildIronboundRaiderHoardChest,
  rel_chest_gilded_royal_reliquary: buildGildedRoyalReliquaryChest,
  rel_chest_drow_obsidian_strongbox: buildDrowObsidianStrongboxChest,
});
