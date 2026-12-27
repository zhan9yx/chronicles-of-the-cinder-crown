/**
 * @file src/content/packs/props_civic/arcane_and_artisan_workbenches/craftCommon.js
 * Shared pure-JS micro-voxel craft helpers and palettes for
 * `pack_arcane_and_artisan_workbenches` (vs = 0.025m, zero Three.js imports).
 *
 * All surface painters strictly use valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk',
 * 'fur', 'feather', 'glaze') and canonical semantic_material_table.json keys.
 * Every RGB channel is capped <= 0xf0 (240) to prevent downstream color overflow.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_WORKBENCH_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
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
  'glass',
  'emissive_rune',
  'foliage',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeWorkbenchGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_arcane_and_artisan_workbenches`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_WORKBENCH_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_arcane_and_artisan_workbenches`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Artisan workbench palettes using strictly valid paint() presets and
 * deterministic hash shaders (every channel strictly <= 0xf0 / 240).
 */
export function makeWorkbenchPalettes() {
  return {
    // Dark volcanic basalt & carved slate (Enchanting Altar & Apothecary splash slab)
    basaltXY: paint('ashlar', 0x353944, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x2f333e, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x3c414d, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    basaltDark: paint('ashlar', 0x242830, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    basaltEdge: paint('ashlar', 0x4b5262, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.06 }),
    slateSlab: paint('ashlar', 0x43494f, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),

    // Timber species: dark oak, weathered cedar, heavy dwarven oak, mahogany, sculpted elm, yew
    darkOakXY: paint('timber', 0x3a261b, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakZY: paint('timber', 0x322017, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x442d20, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),

    cedarXY: paint('timber', 0x7b4c30, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.09 }),
    cedarZY: paint('timber', 0x6d4329, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.09 }),
    cedarXZ: paint('timber', 0x895636, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.08 }),
    cedarDark: paint('timber', 0x52311f, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),

    dwarfOakXY: paint('timber', 0x583a24, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    dwarfOakZY: paint('timber', 0x4d321f, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    dwarfOakXZ: paint('timber', 0x65432a, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),

    mahoganyXY: paint('timber', 0x61261d, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahoganyZY: paint('timber', 0x542018, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahoganyXZ: paint('timber', 0x6e2d22, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    mahoganyDark: paint('timber', 0x3e1712, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),

    elmXY: paint('timber', 0x9c7244, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    elmZY: paint('timber', 0x8c643b, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    elmXZ: paint('timber', 0xaa7f4e, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.08 }),
    elmDark: paint('timber', 0x6c4c2d, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    yewBow: paint('timber', 0xb67a3d, { plane: 'xy', plankW: 2, plankLen: 12, mortar: false, variance: 0.06 }),
    yewDark: paint('timber', 0x7a4a24, { plane: 'xy', plankW: 2, plankLen: 12, mortar: false, variance: 0.06 }),
    arrowCedar: paint('timber', 0xc29866, { plane: 'xz', plankW: 2, plankLen: 14, mortar: false, variance: 0.05 }),
    walnutTool: paint('timber', 0x4b2a19, { plane: 'xy', plankW: 3, plankLen: 12, mortar: false, variance: 0.06 }),

    endgrainLight: paint('endgrain', 0xc8a46e, { variance: 0.07 }),
    endgrainMid: paint('endgrain', 0x9c6e42, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x684226, { variance: 0.07 }),
    shavingCurl: (x, y, z) => (hash3(x, y, z, 211) > 0.45 ? 0xd9be8c : 0xc29f68),

    // Metals (burnished brass, antique bronze, hammered copper alembic, steel, wrought iron)
    brass: paint('metal', 0xd0a23c, { variance: 0.06 }),
    brassBright: paint('metal', 0xe4c25c, { variance: 0.05 }),
    brassDark: paint('metal', 0x926b24, { variance: 0.07 }),
    bronze: paint('metal', 0x8e5f34, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x5c3c20, { variance: 0.07 }),
    copper: paint('metal', 0xc86e3c, { variance: 0.07 }),
    copperBright: paint('metal', 0xde8b54, { variance: 0.06 }),
    copperDark: paint('metal', 0x884424, { variance: 0.07 }),
    copperVerdigris: paint('metal', 0x5c8b78, { variance: 0.06 }),
    steel: paint('metal', 0xb6bec8, { variance: 0.05 }),
    steelBright: paint('metal', 0xd4dce4, { variance: 0.04 }),
    steelShade: paint('metal', 0x7e8792, { variance: 0.06 }),
    iron: paint('metal', 0x353942, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252c, { variance: 0.06 }),

    // Plaster: parchment, vellum, wax candles, sea-chart land masses, glue pot
    parchment: paint('plaster', 0xe2d5b2, { plane: 'xz', variance: 0.04 }),
    parchmentXY: paint('plaster', 0xded0aa, { plane: 'xy', variance: 0.04 }),
    parchmentShade: paint('plaster', 0xc6b488, { plane: 'xz', variance: 0.05 }),
    parchmentInk: paint('plaster', 0x3a2b20, { plane: 'xz', variance: 0.05 }),
    parchmentInkXY: paint('plaster', 0x3a2b20, { plane: 'xy', variance: 0.05 }),
    chartCoast: paint('plaster', 0xc8a464, { plane: 'xz', variance: 0.05 }),
    chartLand: paint('plaster', 0x9fa870, { plane: 'xz', variance: 0.06 }),
    chartRed: paint('plaster', 0xa6382c, { plane: 'xz', variance: 0.04 }),
    waxCream: paint('plaster', 0xe4d9b8, { plane: 'xy', variance: 0.04 }),
    waxShade: paint('plaster', 0xd0be92, { plane: 'xy', variance: 0.04 }),
    waxSealRed: paint('plaster', 0x9e1f26, { plane: 'xz', variance: 0.05 }),
    hornNock: paint('plaster', 0xd4cca8, { plane: 'xy', variance: 0.04 }),

    // Textiles & leather (strictly paint('silk', ...) or paint('fur', ...))
    crimsonSilk: paint('silk', 0x921e2a, { variance: 0.07 }),
    crimsonRibbon: paint('silk', 0xb62834, { variance: 0.06 }),
    indigoVelvet: paint('silk', 0x1f3062, { variance: 0.07 }),
    indigoDeep: paint('silk', 0x142044, { variance: 0.06 }),
    emeraldCloth: paint('silk', 0x226842, { variance: 0.07 }),
    emeraldTrim: paint('silk', 0xd4ae44, { variance: 0.05 }),
    linenTwine: paint('silk', 0xcab68c, { variance: 0.06 }),
    leatherBrown: paint('fur', 0x623b24, { variance: 0.07 }),
    leatherDark: paint('fur', 0x422616, { variance: 0.07 }),
    leatherTan: paint('fur', 0x8f623c, { variance: 0.07 }),

    // Wicker basket weave for quiver stand
    wickerLight: paint('thatch', 0xb88f4c, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),
    wickerDark: paint('thatch', 0x886430, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),

    // Fletching feathers & quills (paint('feather', ...))
    featherCrimson: paint('feather', 0xb42a2e, { variance: 0.06 }),
    featherIvory: paint('feather', 0xe2dcd0, { variance: 0.04 }),
    featherEmerald: paint('feather', 0x2c7d48, { variance: 0.06 }),

    // Glazed ceramics, gemstones & nautical enamel
    glazeCeladon: paint('glaze', 0x8ab89c, { variance: 0.05 }),
    glazeCobalt: paint('glaze', 0x245292, { variance: 0.05 }),
    glazeTerracotta: paint('glaze', 0xa65436, { variance: 0.06 }),
    glazeOcean: paint('glaze', 0x2b6e8c, { variance: 0.05 }),
    glazeOceanShallow: paint('glaze', 0x529cb0, { variance: 0.05 }),
    glazeEmeraldShade: paint('glaze', 0x1b6a48, { variance: 0.05 }),
    glazeEmeraldBright: paint('glaze', 0x2d8e62, { variance: 0.05 }),
    glazeRuby: paint('glaze', 0xba1f36, { variance: 0.05 }),
    glazeSapphire: paint('glaze', 0x224ec2, { variance: 0.05 }),
    glazeEmeraldGem: paint('glaze', 0x1ea85c, { variance: 0.05 }),
    glazeAmberGem: paint('glaze', 0xd8881e, { variance: 0.05 }),
    glazeBonePot: paint('glaze', 0xd8d0be, { variance: 0.05 }),

    // Translucent glass (dry flasks, retorts, loupe lens, lantern panes)
    glassClear: (x, y, z) => ((x + y + z) % 5 === 0 ? 0xd4e6ee : 0xb4d2e0),
    glassGreenTint: (x, y, z) => ((x + y) % 4 === 0 ? 0xb8dfd0 : 0x92c4b2),
    glassAmberTint: (x, y, z) => ((x + z) % 4 === 0 ? 0xe0c892 : 0xc6a868),

    // Dried botanical herbs (deterministic hash shading, never passed to paint())
    herbSage: (x, y, z) => (hash3(x, y, z, 11) > 0.48 ? 0x4b7444 : 0x355832),
    herbMoss: (x, y, z) => (hash3(x, y, z, 17) > 0.5 ? 0x5c803e : 0x3f602a),
    herbLavender: (x, y, z) => (hash3(x, y, z, 23) > 0.46 ? 0x80609a : 0x62467c),
    herbMarigold: (x, y, z) => (hash3(x, y, z, 29) > 0.48 ? 0xd2962e : 0xb27222),
    herbCrimson: (x, y, z) => (hash3(x, y, z, 37) > 0.5 ? 0x9c3e32 : 0x762b22),

    // Emissive runes, potions crystals, jewels & warm lanterns (all channels <= 0xf0)
    runeCerulean: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5cd8f0 : 0x36a6e6,
    runeCeruleanCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc2f0f0 : 0x78e2f0,
    runeCeruleanDeep: (x, y, z) => ((x + y) & 1) === 0 ? 0x2674cc : 0x1d5ca8,
    crystalEmeraldGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5cf09a : 0x28c474,
    crystalAmberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0bc46 : 0xde8e24,
    crystalRubyGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0485e : 0xc8243a,
    crystalSapphireGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5ca4f0 : 0x2c68dc,
    flameTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e6a4 : 0xf0d270,
    flameMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b43e : 0xe49226,
    flameBase: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe06d1c : 0xc44818,
    emberCoal: (x, y, z) => (hash3(x, y, z, 71) > 0.46 ? 0xec8628 : (hash3(x, y, z, 73) > 0.3 ? 0xc83a16 : 0x861e12)),
    lampWarm: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0dfa0 : 0xecc66c,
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

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

export function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawOctagonLayer(g, cx, y, cz, r, bevel, colorOrFn, matKey) {
  const ir = Math.ceil(r);
  const limit = r + bevel;
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax <= r && az <= r && (ax + az) <= limit) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinder(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
  const iy0 = Math.round(y0);
  const iy1 = Math.round(y1);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    drawDisc(g, cx, y, cz, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.01, rx * rx) +
          (dy * dy) / Math.max(0.01, ry * ry) +
          (dz * dz) / Math.max(0.01, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover tapered beam with optional smooth bow.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (px, py, pz, r, t) => {
    if (r <= 0.55) {
      setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.max(1, Math.ceil(r + 0.2));
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16) {
            setSafe(g, px + ox, py + oy, pz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, Math.max(0.75, r), t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Even-aligned 2x2x2 block stamper so slender pipes, arms, bow arcs, and glowing cores
 * survive step=2 LOD1 downsampling with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

export function drawEvenTube(g, points, colorOrFn, matKey) {
  let prev = null;
  for (let i = 0; i < points.length; i += 1) {
    const cur = [
      Math.floor(Math.round(points[i][0]) / 2) * 2,
      Math.floor(Math.round(points[i][1]) / 2) * 2,
      Math.floor(Math.round(points[i][2]) / 2) * 2,
    ];
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const ax = Math.abs(cur[0] - px);
        const ay = Math.abs(cur[1] - py);
        const az = Math.abs(cur[2] - pz);
        if (ax >= ay && ax >= az) px += Math.sign(cur[0] - px) * 2;
        else if (ay >= ax && ay >= az) py += Math.sign(cur[1] - py) * 2;
        else pz += Math.sign(cur[2] - pz) * 2;
        stampEven2(g, px, py, pz, colorOrFn, matKey);
      }
    }
    stampEven2(g, cur[0], cur[1], cur[2], colorOrFn, matKey);
    prev = cur;
  }
}

/**
 * Even-aligned beeswax candle + brass bobeche saucer + multi-tier teardrop flame.
 */
export function drawEvenCandle(g, bx, yPan, bz, waxH, P) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  boxSafe(g, sx - 1, yPan, sz - 1, sx + 2, yPan + 1, sz + 2, P.brassBright, 'brass');
  const yWaxTop = yPan + waxH + 1;
  boxSafe(g, sx, yPan + 2, sz, sx + 1, yWaxTop, sz + 1, P.waxCream, 'plaster');
  setSafe(g, sx + 1, yWaxTop - 1, sz + 1, P.waxShade, 'plaster');
  const fy0 = Math.ceil((yWaxTop + 1) / 2) * 2;
  boxSafe(g, sx, yWaxTop + 1, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameTip, 'emissive_rune');
}

/**
 * Dry faceted glass retort flask resting squarely on yBase, holding glowing
 * crystalline reagent salts (emissive_rune) — strictly ZERO static fluids!
 */
export function drawCrystalFlask(g, cx, yBase, cz, bodyR, neckH, glassFn, crystalFn, corkFn) {
  const icx = Math.floor(Math.round(cx) / 2) * 2;
  const icz = Math.floor(Math.round(cz) / 2) * 2;
  // Flat circular glass base seated firmly on table surface
  drawDisc(g, icx + 0.5, yBase, icz + 0.5, Math.max(2, bodyR * 0.65), glassFn, 'glass');
  const cy = yBase + Math.max(2, Math.round(bodyR * 0.85));
  drawEllipsoid(g, icx + 0.5, cy, icz + 0.5, bodyR, bodyR * 0.9, bodyR, glassFn, 'glass');
  // Hollow upper crystal chamber with dry glowing reagent crystal shards inside!
  if (crystalFn) {
    boxSafe(g, icx, yBase + 1, icz, icx + 1, cy + 1, icz + 1, crystalFn, 'emissive_rune');
  }
  // Slender cylindrical neck + rolled glass lip + cork stopper
  const ny0 = cy + Math.round(bodyR * 0.6);
  const ny1 = ny0 + neckH;
  boxSafe(g, icx, ny0, icz, icx + 1, ny1, icz + 1, glassFn, 'glass');
  if (corkFn) {
    boxSafe(g, icx, ny1 + 1, icz, icx + 1, ny1 + 2, icz + 1, corkFn, 'endgrain');
  }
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
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishWorkbenchProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  let rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );

  if (lodLevel >= 1) {
    const lodGrid = g.downsample(lodLevel === 1 ? 2 : 4);
    const lodPrune = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const lodDropped = typeof lodPrune === 'number' ? lodPrune : (lodPrune?.pruned ?? lodPrune?.removed ?? 0);
    if (lodDropped > 0) rawPruned += lodDropped;
  }

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    forbidStaticWater: true,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}
