/**
 * @file src/content/packs/loot/traveler_gear_and_backpacks/packsA.js
 * Shared pure-JS micro-voxel sculpting helpers + 3 adventurer & profession
 * travel backpacks for `pack_traveler_gear_and_backpacks`:
 *   1. gear_adventurer_canvas_pack
 *   2. gear_alchemist_vial_satchel
 *   3. gear_dwarven_delver_ore_pack
 *
 * Hero outer face points toward +Z; padded shoulder harness sits on -Z so
 * standalone prop inspection showcases the rich silhouette immediately while
 * character back-mounting applies rotationRad.y = Math.PI.
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly
 * 6-connected and grounded at y === 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_PACK_MATERIALS = Object.freeze(new Set([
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

export function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * mul), 0, 240);
  const g = clamp(Math.round(((hex >>> 8) & 255) * mul), 0, 240);
  const b = clamp(Math.round((hex & 255) * mul), 0, 240);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makePackGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_PACK_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_traveler_gear_and_backpacks`);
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

/**
 * Superellipse vertical slab with rounded corners and soft edge bevel.
 */
export function drawSuperBodyLayer(g, cx, y, cz, rx, rz, power, colorFn, matKey, opts = {}) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  const zBias = opts.zBias ?? 0;
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(0.5, rx);
      const nz = Math.abs(dz - zBias) / Math.max(0.5, rz);
      const d = Math.pow(Math.pow(nx, power) + Math.pow(nz, power), 1 / power);
      if (d <= 1.02) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = Math.hypot(
          dx / Math.max(0.5, rx),
          dy / Math.max(0.5, ry),
          dz / Math.max(0.5, rz)
        );
        if (d <= 1.02) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, colorFn, matKey, opts = {}) {
  const ir = Math.ceil(r + 0.6);
  const bulge = opts.bulge ?? 0;
  const span = Math.max(1, x1 - x0);
  for (let x = x0; x <= x1; x += 1) {
    const t = (x - x0) / span;
    const rad = typeof opts.radiusFn === 'function'
      ? opts.radiusFn(x, t)
      : r + Math.sin(t * Math.PI) * bulge;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        if (Math.hypot(dy, dz) <= rad + 0.14) {
          setSafe(g, x, cy + dy, cz + dz, (px, py, pz) => evalColor(colorFn, px, py, pz, t), matKey);
        }
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r0, r1, colorFn, matKey) {
  const span = Math.max(1, y1 - y0);
  const ir = Math.ceil(Math.max(r0, r1) + 0.6);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / span;
    const rad = lerp(r0, r1, t);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rad + 0.14) {
          setSafe(g, cx + dx, y, cz + dz, (px, py, pz) => evalColor(colorFn, px, py, pz, t), matKey);
        }
      }
    }
  }
}

export function drawCap(g, x, y, z, r, colorFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.14) {
        setSafe(g, x + dx, y, z + dz, colorFn, matKey);
      }
    }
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
 * 6-connected arbitrary-axis circular ring or arc via `strand()` supercover.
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
 * Crisp brass rectangular strap buckle with recessed inner frame and center pin tongue.
 */
export function drawStrapBuckle(g, cx, cy, zFace, halfW, halfH, metalCol, pinCol, matKey = 'brass', normalSign = 1) {
  const zOut = zFace;
  for (let dy = -halfH; dy <= halfH; dy += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isEdge = Math.abs(dx) === halfW || Math.abs(dy) === halfH;
      const isPin = dx === 0 && dy >= -1 && dy <= halfH - 1;
      if (isEdge) {
        setSafe(g, cx + dx, cy + dy, zOut, metalCol, matKey);
        setSafe(g, cx + dx, cy + dy, zOut + normalSign, metalCol, matKey);
      } else if (isPin) {
        setSafe(g, cx + dx, cy + dy, zOut + normalSign, pinCol ?? metalCol, matKey);
      }
    }
  }
}

/**
 * Woven canvas / wool / leather procedural painters (clean directional grain, zero noise confetti).
 */
export function makeWeavePainter(baseHex, stripeHex = null, opts = {}) {
  const stepX = opts.stepX ?? 6;
  const stepY = opts.stepY ?? 4;
  const darkHex = shadeHex(baseHex, 0.93);
  const lightHex = shadeHex(baseHex, 1.05);
  const seamHex = shadeHex(baseHex, 0.84);
  return (x, y, z) => {
    const band = Math.floor(y / stepY);
    const warp = Math.floor((x + (band & 1) * Math.floor(stepX * 0.5)) / stepX);
    const h = hash3(warp, band, Math.floor(z / 5), opts.seed ?? 19);
    if (stripeHex !== null && opts.stripeTest && opts.stripeTest(x, y, z)) {
      return h < 0.25 ? shadeHex(stripeHex, 0.92) : stripeHex;
    }
    const stitchLine = opts.seamY && (y % opts.seamY === 0);
    if (stitchLine) return seamHex;
    if (h < 0.14) return seamHex;
    return h > 0.72 ? lightHex : (h < 0.42 ? darkHex : baseHex);
  };
}

export function makeLeatherPainter(baseHex, opts = {}) {
  const edgeDark = shadeHex(baseHex, 0.76);
  const midLight = shadeHex(baseHex, 1.11);
  const burnish = shadeHex(baseHex, 0.88);
  const stitch = opts.stitchHex ?? null;
  return (x, y, z) => {
    const grain = Math.sin(x * 0.31 + y * 0.14 - z * 0.27) * 0.5 + 0.5;
    const h = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), opts.seed ?? 37);
    if (stitch !== null && opts.stitchTest && opts.stitchTest(x, y, z)) return stitch;
    if (grain < 0.18) return edgeDark;
    if (h > 0.78 && grain > 0.58) return midLight;
    return grain > 0.52 ? baseHex : burnish;
  };
}

export function makePackPalettes() {
  return {
    // Weathered waxed olive-tan canvas (directional fabric grain, zero checkerboard)
    canvasMain: makeWeavePainter(0x9a8c67, null, { seed: 11, stepX: 6, stepY: 4 }),
    canvasPocket: makeWeavePainter(0x887a57, null, { seed: 13, stepX: 6, stepY: 4 }),
    canvasFold: makeWeavePainter(0x76694a, null, { seed: 17, stepX: 6, stepY: 4 }),
    // Crimson wool bedroll & nomad kilim felt
    crimsonWool: makeWeavePainter(0x922727, 0xcabca0, {
      seed: 23,
      stepX: 6,
      stepY: 4,
      stripeTest: (x) => Math.abs((x % 14) - 7) <= 0.5,
    }),
    crimsonFelt: makeWeavePainter(0x92222a, null, { seed: 29, stepX: 6, stepY: 4 }),
    creamWool: makeWeavePainter(0xcbbda2, null, { seed: 31, stepX: 5, stepY: 4 }),
    mossWool: makeWeavePainter(0x3f5b3a, null, { seed: 33, stepX: 6, stepY: 4 }),
    mossWoolDark: makeWeavePainter(0x2e442b, null, { seed: 35, stepX: 6, stepY: 4 }),
    parchment: makeWeavePainter(0xdfd3b4, null, { seed: 41, stepX: 5, stepY: 3 }),
    parchmentEdge: (x, y, z) => (y % 2 === 0 ? 0xe0d4b8 : 0xbca988),
    linenCloth: makeWeavePainter(0xd4cab2, null, { seed: 43, stepX: 5, stepY: 3 }),
    // Rich leathers (canonical semantic key: 'fur')
    saddleLeather: makeLeatherPainter(0x6b3e22, { seed: 51 }),
    saddleDark: makeLeatherPainter(0x462714, { seed: 53 }),
    espressoLeather: makeLeatherPainter(0x3e261b, { seed: 55 }),
    ochreLeather: makeLeatherPainter(0xc48636, { seed: 59 }),
    ochreDark: makeLeatherPainter(0x8f5b1e, { seed: 61 }),
    burgundyLeather: makeLeatherPainter(0x5f2027, { seed: 67 }),
    burgundyDark: makeLeatherPainter(0x3e1217, { seed: 71 }),
    forestLeather: makeLeatherPainter(0x523925, { seed: 73 }),
    // Animal pelts & horsehair (canonical semantic key: 'fur')
    wolfPelt: paint('fur', 0xb6bbc2, { variance: 0.08 }),
    wolfPeltDark: paint('fur', 0x525760, { variance: 0.08 }),
    wolfPeltCream: paint('fur', 0xd6cdb8, { variance: 0.06 }),
    foxFur: paint('fur', 0xa6542c, { variance: 0.08 }),
    horsehair: paint('fur', 0x38231a, { variance: 0.08 }),
    // Astral silk
    astralSilk: paint('silk', 0x1e3f7e, { variance: 0.06 }),
    astralSilkBright: paint('silk', 0x2d5ca8, { variance: 0.06 }),
    goldSilk: paint('silk', 0xd4ad4b, { variance: 0.05 }),
    // Timbers & endgrain
    walnutXY: paint('timber', 0x4d311f, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    walnutZY: paint('timber', 0x442b1b, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    walnutXZ: paint('timber', 0x583824, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 }),
    ashWood: paint('timber', 0x8d6c44, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 }),
    oakDelverXY: paint('timber', 0x5a3b22, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.09 }),
    oakDelverZY: paint('timber', 0x4f331d, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb88b58, { variance: 0.08 }),
    birchShaft: paint('endgrain', 0xcbb082, { variance: 0.06 }),
    cork: paint('endgrain', 0xb48452, { variance: 0.09 }),
    // Metals: brass, copper-bronze (canonical 'brass'), iron, forged steel
    brass: paint('metal', 0xc89a3d, { variance: 0.06 }),
    brassBright: paint('metal', 0xe2ba58, { variance: 0.05 }),
    brassDeep: paint('metal', 0x8e6620, { variance: 0.07 }),
    copper: paint('metal', 0xb86436, { variance: 0.07 }),
    copperBright: paint('metal', 0xd6844c, { variance: 0.05 }),
    copperDark: paint('metal', 0x7a3d1e, { variance: 0.07 }),
    iron: paint('metal', 0x454a54, { variance: 0.07 }),
    ironDark: paint('metal', 0x2a2e36, { variance: 0.06 }),
    steel: paint('metal', 0x8d97a6, { variance: 0.06 }),
    steelBright: paint('metal', 0xb8c2d0, { variance: 0.05 }),
    // Hemp rope & rawhide lashings (canonical 'thatch')
    ropeHemp: (x, y, z) => {
      const twist = Math.sin((x + y * 0.9 + z * 0.8) * 1.45);
      return twist > 0.25 ? 0xc0a064 : (twist < -0.35 ? 0x886a3a : 0xa5844d);
    },
    // Stone host rock (crisp cool slate so dark shadows never crush black)
    slateRock: paint('ashlar', 0x4d5460, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    // Glazes, ceramic, bone & turquoise beads (canonical 'glaze')
    enamelCream: paint('glaze', 0xd8d2c0, { variance: 0.04 }),
    enamelBlue: paint('glaze', 0x285484, { variance: 0.06 }),
    jadeCeramic: paint('glaze', 0x2c786c, { variance: 0.06 }),
    mortarCeramic: paint('glaze', 0xd4cbb4, { variance: 0.05 }),
    turquoiseBead: paint('glaze', 0x2ab0b8, { variance: 0.06 }),
    boneIvory: (x, y, z, t = 0) => {
      const band = Math.sin(t * 24 + x * 0.2) > 0.72 ? -0.05 : 0;
      const base = mixHex(0xb89660, 0xe0d6bc, clamp(1 - t * 0.85, 0, 1));
      return shadeHex(base, 1 + band);
    },
    // Glass neck sheen (canonical 'glass')
    clearGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc2d8de : 0xd4e6ea,
    // Foliage: sage & forest sprigs (canonical 'foliage')
    sageLeaf: (x, y, z) => hash3(x, y, z, 83) > 0.55 ? 0x6f8b68 : (hash3(x, y, z, 89) > 0.4 ? 0x567050 : 0x849e7c),
    forestSprig: (x, y, z) => hash3(x, y, z, 97) > 0.5 ? 0x3c7634 : (hash3(x, y, z, 101) > 0.35 ? 0x519242 : 0x2a5426),
    // Emissive runes: emerald, cyan, quartz, sapphire, amber lamp
    emeraldGlow: (x, y, z) => {
      const s = Math.sin(x * 0.5 + y * 0.45 + z * 0.4);
      return s > 0.35 ? 0x86fcbc : (s < -0.35 ? 0x1aa86e : 0x34de94);
    },
    cyanGlow: (x, y, z) => {
      const s = Math.sin(x * 0.45 + y * 0.5 - z * 0.4);
      return s > 0.3 ? 0x88f4ff : (s < -0.35 ? 0x18a6d4 : 0x38d8f5);
    },
    jadeGlow: (x, y, z) => {
      const s = Math.sin(x * 0.48 + y * 0.4 + z * 0.48);
      return s > 0.32 ? 0x9effc8 : (s < -0.35 ? 0x20b580 : 0x4be0a4);
    },
    quartzGlow: (x, y, z, t = 0) => mixHex(0x169bd1, 0xd0ffff, clamp(t * 0.85 + 0.2 + (hash3(x, y, z, 19) > 0.8 ? 0.14 : 0), 0, 1)),
    amberFlame: (x, y, z) => {
      const s = Math.sin(x * 0.55 + y * 0.6 + z * 0.5);
      return s > 0.35 ? 0xffeb8c : (s < -0.35 ? 0xe07b1e : 0xffb838);
    },
    sapphireGlow: (x, y, z) => {
      const s = Math.sin(x * 0.45 + y * 0.5 + z * 0.45);
      return s > 0.3 ? 0x8ad8ff : (s < -0.35 ? 0x206be0 : 0x42a4ff);
    },
  };
}

/**
 * Shared back-side (-Z) anatomical travel harness:
 *   - Contoured lumbar & twin scapular cushions with spine air-channel
 *   - Twin S-curved 2-vox thick arched leather shoulder straps (6-connected top & bottom)
 *   - Horizontal sternum strap with brass clasp
 *   - Padded hip/waist belt wrapping slightly forward onto both sides
 *   - Top leather carry loop
 */
export function drawBackpackHarness(g, cx, zBack, opts = {}) {
  const strapMat = opts.strapMat ?? 'fur';
  const strapCol = opts.strapCol;
  const padCol = opts.padCol ?? strapCol;
  const trimCol = opts.trimCol ?? null;
  const buckleCol = opts.buckleCol;
  const buckleMat = opts.buckleMat ?? 'brass';
  const halfSpan = opts.halfSpan ?? 10;
  const topY = opts.topY ?? 48;
  const botY = opts.botY ?? 10;
  const strapBow = opts.strapBow ?? 7;

  // Contoured lumbar bolster cushion (y = botY..botY+11)
  for (let y = botY; y <= botY + 11; y += 1) {
    const t = (y - botY) / 11;
    const w = Math.round(lerp(halfSpan + 4, halfSpan + 2, t));
    const thick = Math.sin(t * Math.PI) > 0.35 ? 3 : 2;
    for (let x = cx - w; x <= cx + w; x += 1) {
      for (let dz = 1; dz <= thick; dz += 1) {
        setSafe(g, x, y, zBack - dz, padCol, strapMat);
      }
    }
  }
  // Twin vertical scapular air-channel pads (leaving cool central spine channel!)
  for (let y = botY + 15; y <= topY - 4; y += 1) {
    const t = (y - (botY + 15)) / Math.max(1, topY - 4 - (botY + 15));
    const thick = Math.sin(t * Math.PI) > 0.2 ? 2 : 1;
    for (const sx of [-1, 1]) {
      for (let ox = 4; ox <= halfSpan + 2; ox += 1) {
        for (let dz = 1; dz <= thick; dz += 1) {
          setSafe(g, cx + sx * ox, y, zBack - dz, padCol, strapMat);
        }
      }
    }
  }

  // Twin arched S-curved shoulder straps (2-vox deep, 3-vox wide -> crisp at LOD0 & LOD1)
  for (const sx of [-1, 1]) {
    const xTop = cx + sx * (halfSpan - 1);
    const xMid = cx + sx * (halfSpan + 1);
    const xBot = cx + sx * (halfSpan + 4);
    const segs = 28;
    let prev = null;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const y = Math.round(lerp(topY, botY + 2, t));
      const arch = Math.sin(t * Math.PI);
      const x = Math.round(lerp(xTop, xBot, t * t) + sx * arch * 1.2);
      const z = Math.round(zBack - 1 - Math.pow(arch, 0.72) * strapBow);
      const cur = [x, y, z];

      const stampStrap = (px, py, pz) => {
        for (let ox = -1; ox <= 1; ox += 1) {
          setSafe(g, px + ox, py, pz, strapCol, strapMat);
          setSafe(g, px + ox, py, pz + 1, strapCol, strapMat);
          if (trimCol && Math.abs(ox) === 1 && py > botY + 6 && py < topY - 3) {
            setSafe(g, px + ox, py, pz - 0, trimCol, opts.trimMat ?? strapMat);
          }
        }
        // Extra keeper bridge near top/bottom anchors so zero 1-vox pinch gap
        if (t < 0.14 || t > 0.86) {
          for (let bz = pz + 1; bz <= zBack + 1; bz += 1) {
            for (let ox = -1; ox <= 1; ox += 1) {
              setSafe(g, px + ox, py, bz, strapCol, strapMat);
            }
          }
        }
      };

      if (prev) {
        let [px, py, pz] = prev;
        while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
          if (px !== cur[0]) px += Math.sign(cur[0] - px);
          else if (py !== cur[1]) py += Math.sign(cur[1] - py);
          else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
          stampStrap(px, py, pz);
        }
      }
      stampStrap(cur[0], cur[1], cur[2]);
      prev = cur;
    }

    // Small brass strap tension buckle near lower strap tail
    const bx = Math.round(xMid + sx * 1.5);
    const by = botY + 13;
    const bz = Math.round(zBack - 2 - strapBow * 0.7);
    drawStrapBuckle(g, bx, by, bz - 1, 2, 1, buckleCol, buckleCol, buckleMat, -1);
  }

  // Horizontal sternum chest strap + centered brass clasp bridging both shoulder straps
  const sternY = Math.round(lerp(botY + 10, topY - 8, 0.62));
  const sternZ = Math.round(zBack - 1 - Math.pow(0.86, 0.72) * strapBow);
  for (let x = cx - halfSpan - 1; x <= cx + halfSpan + 1; x += 1) {
    setSafe(g, x, sternY, sternZ, strapCol, strapMat);
    setSafe(g, x, sternY + 1, sternZ, strapCol, strapMat);
    setSafe(g, x, sternY, sternZ + 1, strapCol, strapMat);
    setSafe(g, x, sternY + 1, sternZ + 1, strapCol, strapMat);
  }
  drawStrapBuckle(g, cx, sternY, sternZ - 1, 2, 1, buckleCol, buckleCol, buckleMat, -1);

  // Hip/waist belt wings hugging lower lumbar bolster
  for (const sx of [-1, 1]) {
    const startX = cx + sx * (halfSpan + 1);
    const endX = cx + sx * (halfSpan + 7);
    const lo = Math.min(startX, endX);
    const hi = Math.max(startX, endX);
    for (let x = lo; x <= hi; x += 1) {
      const k = Math.abs(x - startX) / Math.max(1, Math.abs(endX - startX));
      const zCurve = Math.round(zBack - 2 + k * 5);
      for (let y = botY; y <= botY + 5; y += 1) {
        setSafe(g, x, y, zCurve, strapCol, strapMat);
        setSafe(g, x, y, zCurve + 1, strapCol, strapMat);
      }
      // Tie inward cleanly into side body
      for (let bz = zCurve + 1; bz <= zBack + 2; bz += 1) {
        setSafe(g, x, botY + 2, bz, strapCol, strapMat);
        setSafe(g, x, botY + 3, bz, strapCol, strapMat);
      }
    }
  }

  // Sturdy arched top carry grab-handle
  if (opts.drawHandle !== false) {
    const hY = opts.handleY ?? (topY + 2);
    drawBeam(g, [cx - 5, hY - 2, zBack + 1], [cx - 3, hY + 3, zBack - 1], 1.1, 1.0, strapCol, strapMat);
    drawBeam(g, [cx - 3, hY + 3, zBack - 1], [cx + 3, hY + 3, zBack - 1], 1.0, 1.0, strapCol, strapMat);
    drawBeam(g, [cx + 3, hY + 3, zBack - 1], [cx + 5, hY - 2, zBack + 1], 1.0, 1.1, strapCol, strapMat);
  }
}

/**
 * Shared finalizer: prunes floating voxels (`policy: 'ground'`), stamps exact
 * `rawPruned`, `droppedVoxels`, and `pruneStats`, and calls `finish()` so
 * `ctx.inspectGrid` captures the pristine grounded grid.
 */
export function finishBackpackProp(id, g, ctx = {}, extra = {}) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats?.pruned ?? 0;
  const handle = finish(id, g, ctx, {
    forbidStaticWater: true,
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
 * 1. `gear_adventurer_canvas_pack` (~0.56m W x 0.42m D x 0.67m H at VS=0.01m)
 * Weathered waxed-canvas & leather traveler rucksack topped with a strapped
 * crimson wool bedroll, hanging cast-iron kettle, coiled rope & brass buckles.
 */
export function buildAdventurerCanvasPack(ctx = {}) {
  const id = 'gear_adventurer_canvas_pack';
  const VS = 0.01;
  const g = makePackGrid(68, 76, 52, VS, [
    'fabric', 'fur', 'thatch', 'iron', 'brass', 'timber', 'glaze',
  ]);
  const P = makePackPalettes();
  const cx = 34;
  const cz = 25;

  // Grounded saddle-leather boot-cup feet (2+ vox thick at y = 0..2 for LOD1 grounding)
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 12 - 5, 0, cz - 8, cx + sx * 12 + 5, 2, cz + 8, P.saddleDark, 'fur');
  }
  // Oak base support slat bridging feet cleanly (y = 2..4)
  g.box(cx - 17, 2, cz - 8, cx + 17, 4, cz + 8, P.walnutXZ, 'timber');
  // Brass corner base studs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      setSafe(g, cx + sx * 16, 3, cz + sz * 8, P.brass, 'brass');
    }
  }

  // Leather reinforced bottom skirt (y = 4..12)
  for (let y = 4; y <= 12; y += 1) {
    const t = (y - 4) / 8;
    const rx = lerp(17.5, 18.6, t);
    const rz = lerp(9.2, 10.6, t);
    drawSuperBodyLayer(g, cx, y, cz, rx, rz, 2.7, y <= 6 ? P.saddleDark : P.saddleLeather, 'fur');
  }

  // Main weathered waxed-canvas rucksack body (y = 12..49)
  for (let y = 12; y <= 49; y += 1) {
    const t = (y - 12) / 37;
    const belly = Math.sin(t * Math.PI) * 1.4;
    const taperTop = t > 0.72 ? Math.pow((t - 0.72) / 0.28, 1.5) * 3.0 : 0;
    const ripple = Math.sin(y * 0.55) * 0.35;
    const rx = 18.5 + belly - taperTop + ripple;
    const rz = 10.4 + belly * 0.8 - taperTop * 0.5 + ripple * 0.5;
    drawSuperBodyLayer(g, cx, y, cz, rx, rz, 2.5, P.canvasMain, 'fabric');
    // Leather vertical side piping ribs for tailored luggage seam
    if (y >= 13 && y <= 45) {
      setSafe(g, cx - Math.round(rx) + 1, y, cz + 2, P.saddleDark, 'fur');
      setSafe(g, cx + Math.round(rx) - 1, y, cz + 2, P.saddleDark, 'fur');
    }
  }

  // Drawstring collar lip at top under overhanging flap (y = 47..51)
  drawSuperBodyLayer(g, cx, 49, cz, 16.0, 9.2, 2.4, P.canvasFold, 'fabric');
  drawSuperBodyLayer(g, cx, 50, cz, 15.6, 8.8, 2.4, P.canvasFold, 'fabric');

  // Front (+Z) pleated bellows utility pocket (y = 12..29)
  for (let y = 12; y <= 28; y += 1) {
    const t = (y - 12) / 16;
    const bulge = Math.sin(t * Math.PI) * 1.1;
    const zFront = Math.round(cz + 14.5 + bulge);
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      for (let z = cz + 9; z <= zFront; z += 1) {
        const isCorner = Math.abs(x - cx) === 12 && z === zFront;
        if (!isCorner) {
          setSafe(g, x, y, z, P.canvasPocket, 'fabric');
        }
      }
    }
  }
  // Pocket overhanging leather-piped curved flap (y = 26..31)
  for (let y = 26; y <= 31; y += 1) {
    const zFront = cz + (y >= 29 ? 15 : 16);
    for (let x = cx - 13; x <= cx + 13; x += 1) {
      if (y === 26 && Math.abs(x - cx) > 10) continue;
      for (let z = cz + 10; z <= zFront; z += 1) {
        const isTrim = y === 26 || Math.abs(x - cx) === 13;
        setSafe(g, x, y, z, isTrim ? P.saddleDark : P.canvasFold, isTrim ? 'fur' : 'fabric');
      }
    }
  }
  // Brass pocket clasp stud
  drawStrapBuckle(g, cx, 26, cz + 17, 1, 1, P.brassBright, P.brassDeep, 'brass', 1);

  // Overhanging upper rucksack hood flap draping cleanly down +Z (y = 33..51)
  for (let y = 33; y <= 51; y += 1) {
    const t = (y - 33) / 18;
    const w = Math.round(lerp(13.5, 16.5, Math.min(1, t * 1.4)));
    const zEdge = cz + Math.round(lerp(14.5, 11.2, t * t) + Math.sin(t * Math.PI) * 2.2);
    for (let x = cx - w; x <= cx + w; x += 1) {
      const droop = (y === 33 && Math.abs(x - cx) > w - 3) ? 1 : 0;
      if (droop) continue;
      const isBorder = y <= 34 || Math.abs(x - cx) >= w - 1;
      for (let z = cz + 9; z <= zEdge; z += 1) {
        if (z < zEdge - 2 && y < 48) continue;
        setSafe(g, x, y, z, isBorder ? P.saddleLeather : P.canvasFold, isBorder ? 'fur' : 'fabric');
      }
    }
  }

  // Twin vertical saddle-leather buckled closure straps (x = cx - 8, cx + 8)
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 8;
    // Strap from upper rear over hood down front face to y = 10
    drawBeam(g, [stX, 49, cz - 8], [stX, 52, cz + 1], 1.2, 1.2, P.saddleLeather, 'fur');
    drawBeam(g, [stX, 52, cz + 1], [stX, 47, cz + 12], 1.2, 1.2, P.saddleLeather, 'fur');
    for (let y = 10; y <= 47; y += 1) {
      const zSurf = y >= 33 ? cz + 14 + (y > 40 ? -1 : 1) : (y >= 26 ? cz + 16 : cz + 15);
      for (let ox = -1; ox <= 1; ox += 1) {
        setSafe(g, stX + ox, y, zSurf, P.saddleLeather, 'fur');
        setSafe(g, stX + ox, y, zSurf - 1, P.saddleDark, 'fur');
        if (y >= 11 && y <= 13) {
          setSafe(g, stX + ox, y, zSurf - 2, P.saddleDark, 'fur');
        }
      }
      // Subtle brass punch-holes every 4 vox below buckle
      if (y < 23 && y >= 13 && y % 4 === 0) {
        setSafe(g, stX, y, zSurf, P.saddleDark, 'fur');
      }
    }
    // Gleaming brass pin buckle at y = 34
    drawStrapBuckle(g, stX, 34, cz + 16, 2, 2, P.brassBright, P.brassDeep, 'brass', 1);
    // Brass strap-tip chape at y = 10
    for (let ox = -1; ox <= 1; ox += 1) {
      setSafe(g, stX + ox, 10, cz + 15, P.brass, 'brass');
    }
  }

  // Strapped rolled crimson wool bedroll crowning the pack (y = 51..66, horizontal along X)
  const brY = 58;
  const brZ = cz + 2;
  drawCylinderX(g, cx - 22, cx + 22, brY, brZ, 6.8, (x, y, z, t) => {
    const absDx = Math.abs(x - cx);
    // Subtle rolled wool blanket whorls on exposed bedroll ends (warm, woven look)
    if (absDx >= 21) {
      const dy = y - brY;
      const dz = z - brZ;
      const r = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const spiral = Math.sin(r * 1.65 + ang) > 0.56;
      return spiral ? 0xc0af90 : (r < 2.2 ? 0x561414 : P.crimsonFelt(x, y, z));
    }
    return P.crimsonWool(x, y, z);
  }, 'fabric', {
    radiusFn: (x) => {
      const cinch = Math.abs(Math.abs(x - cx) - 11) <= 2.2 ? -0.9 : 0;
      const endFlare = Math.abs(x - cx) > 19 ? 0.35 : 0;
      return 6.8 + cinch + endFlare;
    },
  });
  // Solid saddle-leather cradle straps cinching bedroll to top canvas body
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 11;
    for (let a = 0; a <= 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const py = Math.round(brY + Math.sin(ang) * 6.5);
      const pz = Math.round(brZ + Math.cos(ang) * 6.5);
      for (let ox = -1; ox <= 1; ox += 1) {
        setSafe(g, stX + ox, py, pz, P.saddleDark, 'fur');
        setSafe(g, stX + ox, py, pz + (Math.cos(ang) >= 0 ? 1 : -1), P.saddleLeather, 'fur');
      }
    }
    // Anchor base firmly into canvas top (y = 48..52)
    g.box(stX - 1, 48, brZ - 5, stX + 1, 52, brZ + 6, P.saddleDark, 'fur');
    // Brass bedroll buckle on +Z front face
    drawStrapBuckle(g, stX, brY + 2, brZ + 8, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  }

  // Right Flank (+X): Hanging cast-iron kettle + cream enamel camp mug
  // Leather side D-ring tab & brass ring
  g.box(cx + 16, 36, cz - 1, cx + 21, 40, cz + 4, P.saddleDark, 'fur');
  setSafe(g, cx + 21, 37, cz + 1, P.brassBright, 'brass');
  setSafe(g, cx + 21, 38, cz + 1, P.brassBright, 'brass');
  // 6-connected cast-iron bail handle hanging from brass ring down to kettle rim
  drawBeam(g, [cx + 21, 37, cz + 1], [cx + 24, 29, cz - 4], 0.8, 0.8, P.iron, 'iron');
  drawBeam(g, [cx + 21, 37, cz + 1], [cx + 24, 29, cz + 6], 0.8, 0.8, P.iron, 'iron');
  // Solid bumper leather strap hugging kettle flank to pack body (zero float!)
  g.box(cx + 17, 20, cz - 1, cx + 21, 23, cz + 3, P.saddleDark, 'fur');
  // Cast-iron domed camp kettle body (center cx+24, y=16..27, cz+1)
  const kX = cx + 24;
  const kZ = cz + 1;
  drawEllipsoid(g, kX, 21, kZ, 5.2, 5.2, 5.2, (x, y, z) => y < 18 ? P.ironDark(x, y, z) : P.iron(x, y, z), 'iron');
  // Kettle base flat ring & raised lid lip + knob
  drawCap(g, kX, 16, kZ, 3.8, P.ironDark, 'iron');
  drawCap(g, kX, 26, kZ, 3.6, P.ironDark, 'iron');
  drawCap(g, kX, 27, kZ, 2.2, P.iron, 'iron');
  setSafe(g, kX, 28, kZ, P.brass, 'brass');
  // Curved kettle pouring spout toward +Z
  drawBeam(g, [kX, 19, kZ + 4], [kX + 1, 25, kZ + 8], 1.2, 0.8, P.iron, 'iron');
  // Cream-and-cobalt enamel camp mug hung just beneath kettle (y = 7..14)
  g.box(cx + 16, 11, cz, cx + 20, 13, cz + 3, P.saddleDark, 'fur');
  drawCylinderY(g, cx + 23, 7, 13, cz + 2, 3.4, 3.6, (x, y, z) => y === 13 || y === 7 ? P.enamelBlue(x, y, z) : P.enamelCream(x, y, z), 'glaze');
  // Hollow top interior of enamel mug for crisp top-down realism
  drawCap(g, cx + 23, 13, cz + 2, 2.4, P.enamelBlue, 'glaze');
  clearSafe(g, cx + 23, 13, cz + 2);
  clearSafe(g, cx + 22, 13, cz + 2);
  clearSafe(g, cx + 24, 13, cz + 2);
  clearSafe(g, cx + 23, 13, cz + 1);
  clearSafe(g, cx + 23, 13, cz + 3);
  // Small enamel mug handle on +X side
  drawBeam(g, [cx + 26, 12, cz + 2], [cx + 28, 10, cz + 2], 0.6, 0.6, P.enamelBlue, 'glaze');
  drawBeam(g, [cx + 28, 10, cz + 2], [cx + 26, 8, cz + 2], 0.6, 0.6, P.enamelBlue, 'glaze');

  // Left Flank (-X): Coiled hemp climbing rope lashed via leather loop + brass toggle
  const rX = cx - 22;
  const rY = 26;
  const rZ = cz + 1;
  // Leather hanger strap + brass toggle pinning coil firmly into left flank
  g.box(cx - 23, 35, cz - 1, cx - 16, 39, cz + 3, P.saddleDark, 'fur');
  setSafe(g, cx - 23, 37, cz + 1, P.brassBright, 'brass');
  g.box(cx - 21, 20, cz - 1, cx - 17, 23, cz + 3, P.saddleDark, 'fur');
  // 4 lush stacked helical rope coils in ZY plane
  for (let coil = 0; coil < 4; coil += 1) {
    const ox = cx - 19 - coil * 2;
    const rad = coil === 0 || coil === 3 ? 6.8 : 7.6;
    drawConnectedRing3D(g, ox, rY, rZ, rad, [0, 0, 1], [0, 1, 0], P.ropeHemp, 'thatch', 1.05, { segs: 36 });
  }
  // Leather tie wrapping across top of coil bundle
  g.box(cx - 26, 32, cz - 1, cx - 18, 36, cz + 3, P.saddleLeather, 'fur');
  setSafe(g, cx - 26, 34, cz + 1, P.brassBright, 'brass');
  // Small lower left leather utility pouch (y = 7..16)
  g.box(cx - 22, 7, cz - 4, cx - 17, 16, cz + 5, P.saddleLeather, 'fur');
  g.box(cx - 23, 13, cz - 4, cx - 17, 16, cz + 5, P.saddleDark, 'fur');
  setSafe(g, cx - 23, 13, cz + 1, P.brass, 'brass');

  // Back (-Z) anatomical travel harness
  drawBackpackHarness(g, cx, cz - 10, {
    strapCol: P.saddleLeather,
    padCol: P.saddleDark,
    buckleCol: P.brassBright,
    halfSpan: 9,
    topY: 47,
    botY: 9,
    strapBow: 7,
  });

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

/**
 * 2. `gear_alchemist_vial_satchel` (~0.54m W x 0.40m D x 0.65m H at VS=0.01m)
 * Wooden-framed Mistfen apothecary field pack holding glowing emerald/cyan
 * glass reagent vials (`emissive_rune` + `glaze` + `glass`), bundled dried sage
 * & brass mortar clip.
 */
export function buildAlchemistVialSatchel(ctx = {}) {
  const id = 'gear_alchemist_vial_satchel';
  const VS = 0.01;
  const g = makePackGrid(66, 74, 50, VS, [
    'timber', 'fur', 'glass', 'emissive_rune', 'glaze', 'brass', 'foliage', 'fabric', 'endgrain',
  ]);
  const P = makePackPalettes();
  const cx = 33;
  const cz = 24;

  // Grounded carved-walnut skid feet (y = 0..2) with brass toe shoes
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 14 - 4, 0, cz - 9, cx + sx * 14 + 4, 2, cz + 12, P.walnutZY, 'timber');
    g.box(cx + sx * 14 - 3, 0, cz + 10, cx + sx * 14 + 3, 2, cz + 12, P.brassDeep, 'brass');
  }

  // Carved dark-walnut external apothecary frame (base shelf + side stiles + arched crown!)
  g.box(cx - 18, 2, cz - 8, cx + 18, 5, cz + 12, P.walnutXZ, 'timber');
  for (const sx of [-1, 1]) {
    const px = cx + sx * 17;
    g.box(px - 1, 2, cz - 8, px + 1, 56, cz - 5, P.walnutXY, 'timber');
    // Forward shelf stanchion struts joining base to middle vial shelf
    g.box(px - 1, 2, cz + 7, px + 1, 35, cz + 9, P.walnutXY, 'timber');
    // Brass corner bracket caps
    g.box(px - 2, 2, cz - 9, px + 2, 6, cz - 4, P.brassDeep, 'brass');
    g.box(px - 2, 31, cz - 9, px + 2, 35, cz + 11, P.brassDeep, 'brass');
  }
  // Curved arched walnut crown hoop (y = 54..63) framing upper reagent tubes
  drawBeam(g, [cx - 17, 55, cz - 6], [cx - 10, 62, cz - 6], 1.5, 1.5, P.walnutXY, 'timber');
  drawBeam(g, [cx - 10, 62, cz - 6], [cx + 10, 62, cz - 6], 1.5, 1.5, P.walnutXY, 'timber');
  drawBeam(g, [cx + 10, 62, cz - 6], [cx + 17, 55, cz - 6], 1.5, 1.5, P.walnutXY, 'timber');
  // Brass crown keystone finial
  g.box(cx - 2, 60, cz - 8, cx + 2, 64, cz - 4, P.brassBright, 'brass');
  // Rear wooden backing slat panel supporting vial shelves
  g.box(cx - 16, 5, cz - 8, cx + 16, 55, cz - 5, P.walnutXY, 'timber');

  // Lower oiled espresso-leather apothecary satchel body (y = 5..31)
  for (let y = 5; y <= 31; y += 1) {
    const t = (y - 5) / 26;
    const rx = lerp(16.2, 16.5, t);
    const rz = lerp(8.5, 8.8, t);
    drawSuperBodyLayer(g, cx, y, cz + 1, rx, rz, 3.0, P.espressoLeather, 'fur');
  }
  // Folded cream linen dust-cloth peeking just below vial shelf (y = 28..32)
  g.box(cx - 11, 29, cz + 9, cx + 11, 31, cz + 12, P.linenCloth, 'fabric');
  // Front rounded flap + brass Mistfen alchemy seal medallion (crescent + flask)
  for (let y = 14; y <= 30; y += 1) {
    const w = y < 18 ? 11 + (y - 14) : 15;
    for (let x = cx - w; x <= cx + w; x += 1) {
      setSafe(g, x, y, cz + 10, y === 14 || Math.abs(x - cx) === w ? P.saddleDark : P.saddleLeather, 'fur');
      setSafe(g, x, y, cz + 11, y === 14 || Math.abs(x - cx) === w ? P.saddleDark : P.saddleLeather, 'fur');
    }
  }
  // Brass diamond seal plaque on front flap
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) {
        setSafe(g, cx + dx, 22 + dy, cz + 12, Math.abs(dx) + Math.abs(dy) === 3 ? P.brassDeep : P.brassBright, 'brass');
      }
    }
  }
  setSafe(g, cx, 22, cz + 12, P.emeraldGlow, 'emissive_rune');
  // Twin vertical brass-buckled leather front straps
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 9;
    g.box(stX - 1, 6, cz + 10, stX + 1, 30, cz + 12, P.saddleDark, 'fur');
    drawStrapBuckle(g, stX, 14, cz + 13, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  }
  // Hanging parchment formula tag tucked at right front strap
  g.box(cx + 11, 10, cz + 11, cx + 14, 17, cz + 12, P.parchment, 'fabric');
  setSafe(g, cx + 12, 15, cz + 12, P.brass, 'brass');

  // Middle open slatted walnut vial shelf (y = 31..33, +Z showcase!)
  g.box(cx - 17, 31, cz - 6, cx + 17, 33, cz + 12, P.walnutXZ, 'timber');
  // Gleaming brass guardrail protecting the glowing reagent vials
  g.box(cx - 17, 37, cz + 11, cx + 17, 38, cz + 12, P.brassBright, 'brass');
  g.box(cx - 17, 33, cz + 11, cx - 16, 38, cz + 12, P.brass, 'brass');
  g.box(cx + 16, 33, cz + 11, cx + 17, 38, cz + 12, P.brass, 'brass');
  g.box(cx - 1, 33, cz + 11, cx + 1, 38, cz + 12, P.brass, 'brass');

  // Helper to sculpt crisp multi-zone reagent vial (glowing bulb + translucent glass neck + cork!)
  const drawVial = (vx, vyBase, vz, rBulb, hLiquid, hTotal, glowFn, opts = {}) => {
    const rNeck = Math.max(1.2, rBulb * 0.44);
    for (let dy = 0; dy <= hTotal; dy += 1) {
      const y = vyBase + dy;
      if (dy <= hLiquid) {
        const lt = dy / Math.max(1, hLiquid);
        const r = dy === 0 ? Math.max(1.4, rBulb - 0.8) : (rBulb * (0.86 + Math.sin(lt * Math.PI) * 0.22));
        drawCap(g, vx, y, vz, r, glowFn, 'emissive_rune');
      } else if (dy < hTotal - 1) {
        const nt = (dy - hLiquid) / Math.max(1, hTotal - 1 - hLiquid);
        const r = lerp(rBulb * 0.65, rNeck, Math.min(1, nt * 1.4));
        drawCap(g, vx, y, vz, r, P.clearGlass, 'glass');
      } else {
        // Flared glass lip collar + cork stopper protruding cleanly
        drawCap(g, vx, y, vz, rNeck + 0.55, P.clearGlass, 'glass');
        drawCap(g, vx, y + 1, vz, Math.max(1.0, rNeck - 0.1), P.cork, 'endgrain');
        drawCap(g, vx, y + 2, vz, Math.max(1.0, rNeck), P.cork, 'endgrain');
      }
    }
    if (opts.brassBand) {
      drawCap(g, vx, vyBase + hLiquid + 1, vz, rBulb * 0.72, P.brassBright, 'brass');
    }
  };

  // 3 distinct glowing Mistfen reagent flasks + 2 slender outer vials with clean LOD1 gaps
  drawVial(cx - 12, 34, cz + 4, 2.2, 7, 13, P.emeraldGlow);
  drawVial(cx - 6, 34, cz + 5, 2.1, 10, 15, P.cyanGlow);
  // Central hero Florence elixir flask with brass collar clamp
  drawVial(cx, 34, cz + 4, 3.2, 9, 17, P.jadeGlow, { brassBand: true });
  drawVial(cx + 6, 34, cz + 5, 2.1, 9, 14, P.emeraldGlow);
  drawVial(cx + 12, 34, cz + 4, 2.2, 7, 13, P.cyanGlow);

  // Upper tiered apothecary ampoule rack (3 widely spaced glowing ampoules for crisp LOD1)
  g.box(cx - 15, 48, cz - 6, cx + 15, 50, cz, P.walnutXZ, 'timber');
  g.box(cx - 15, 53, cz - 1, cx + 15, 54, cz, P.brass, 'brass');
  drawVial(cx - 9, 51, cz - 3, 2.0, 6, 10, P.cyanGlow);
  drawVial(cx, 51, cz - 3, 2.2, 7, 11, P.emeraldGlow);
  drawVial(cx + 9, 51, cz - 3, 2.0, 6, 10, P.cyanGlow);

  // Right Flank (+X): Porcelain mortar cradled in heavy brass clamp clip + angled wooden pestle
  g.box(cx + 16, 17, cz - 4, cx + 21, 21, cz + 4, P.brassDeep, 'brass');
  const mX = cx + 23;
  const mZ = cz + 1;
  // Flared mortar bowl (glaze)
  drawCylinderY(g, mX, 14, 24, mZ, 3.0, 4.8, (x, y, z) => (y === 20 || y === 21) ? P.jadeCeramic(x, y, z) : P.mortarCeramic(x, y, z), 'glaze');
  // Dark recessed mortar bowl interior so pestle reads clearly from top-down
  drawCap(g, mX, 24, mZ, 3.3, P.espressoLeather, 'fur');
  drawCap(g, mX, 23, mZ, 2.8, P.espressoLeather, 'fur');
  drawConnectedRing3D(g, mX, 24, mZ, 4.2, [1, 0, 0], [0, 0, 1], P.brassDeep, 'brass', 0.45, { segs: 24 });
  clearSafe(g, mX, 24, mZ);
  clearSafe(g, mX + 1, 24, mZ);
  clearSafe(g, mX - 1, 24, mZ);
  clearSafe(g, mX, 24, mZ + 1);
  clearSafe(g, mX, 24, mZ - 1);
  // Heavy brass mortar clamp ring hugging mid-waist
  drawConnectedRing3D(g, mX, 19, mZ, 4.3, [1, 0, 0], [0, 0, 1], P.brassBright, 'brass', 0.55, { segs: 28 });
  // Angled walnut/endgrain pestle emerging cleanly from mortar interior!
  drawBeam(g, [mX, 21, mZ], [mX + 3, 33, mZ + 3], 1.1, 1.4, P.endgrain, 'endgrain');

  // Left Flank (-X): Bundled dried Mistfen sage sprigs + jade ceramic salve jar
  // Brass hanger peg on left frame stile
  g.box(cx - 21, 44, cz - 2, cx - 16, 46, cz + 2, P.brass, 'brass');
  // Tied upside-down dried sage herb bundle (solid contact to leather pack flank)
  g.box(cx - 21, 35, cz - 1, cx - 16, 39, cz + 3, P.walnutZY, 'timber');
  const sageOffsets = [
    [0, 0, 1.0],
    [-1, 2, -0.8],
    [1, -2, 0.9],
    [-2, -1, 0.5],
    [2, 1, -0.6],
  ];
  for (const [ox, oz, bend] of sageOffsets) {
    drawBeam(g, [cx - 21, 45, cz + 1], [cx - 22 + ox, 26 + Math.abs(ox), cz + 1 + oz], 1.05, 0.85, P.sageLeaf, 'foliage', { bendX: -1.6 + bend * 0.6 });
  }
  // Twine / linen lashing wrap cinching the dried sage stems tight
  g.box(cx - 23, 38, cz - 2, cx - 19, 41, cz + 4, P.linenCloth, 'fabric');
  // Small jade ceramic salve jar seated cleanly in lower left leather loop (y = 7..19)
  g.box(cx - 21, 10, cz - 2, cx - 16, 13, cz + 4, P.saddleDark, 'fur');
  drawCylinderY(g, cx - 22, 7, 17, cz + 1, 3.0, 3.3, P.jadeCeramic, 'glaze');
  drawCap(g, cx - 22, 18, cz + 1, 2.2, P.cork, 'endgrain');

  // Back (-Z) anatomical harness
  drawBackpackHarness(g, cx, cz - 9, {
    strapCol: P.saddleLeather,
    padCol: P.espressoLeather,
    buckleCol: P.brassBright,
    halfSpan: 9,
    topY: 49,
    botY: 8,
    strapBow: 7,
  });

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

/**
 * 3. `gear_dwarven_delver_ore_pack` (~0.60m W x 0.43m D x 0.74m H at VS=0.01m)
 * Heavy riveted copper-and-oak Deepwell delver's pack overflowing with luminous
 * cyan quartz ore chunks, slung mining pickaxe loop & brass storm-lamp.
 */
export function buildDwarvenDelverOrePack(ctx = {}) {
  const id = 'gear_dwarven_delver_ore_pack';
  const VS = 0.01;
  const g = makePackGrid(72, 82, 54, VS, [
    'timber', 'brass', 'iron', 'forged_metal', 'emissive_rune', 'stone', 'fur', 'thatch',
  ]);
  const P = makePackPalettes();
  const cx = 36;
  const cz = 25;

  // Heavy forged-steel & iron sled skids grounded strictly at y = 0..3
  for (const sx of [-1, 1]) {
    const fx = cx + sx * 13;
    g.box(fx - 4, 0, cz - 10, fx + 4, 2, cz + 12, P.ironDark, 'iron');
    g.box(fx - 4, 0, cz + 10, fx + 4, 2, cz + 13, P.steel, 'forged_metal');
    g.box(fx - 3, 2, cz - 9, fx + 3, 5, cz + 11, P.iron, 'iron');
  }
  // Base iron & riveted copper chassis plate
  g.box(cx - 17, 4, cz - 9, cx + 17, 7, cz + 11, P.ironDark, 'iron');

  // Heavy battered dark-oak ore hopper crate (y = 7..49, flaring slightly outward!)
  for (let y = 7; y <= 49; y += 1) {
    const t = (y - 7) / 42;
    const hw = Math.round(lerp(16.0, 19.2, t));
    const hdFront = Math.round(lerp(10.5, 13.8, t));
    const hdBack = 9;
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      for (let z = cz - hdBack; z <= cz + hdFront; z += 1) {
        const isEdge = Math.abs(x - cx) >= hw - 1 || z >= cz + hdFront - 1 || z <= cz - hdBack + 1;
        // Solid hopper bottom, open top lip recess above y = 44 to cradle ore mound!
        if (y >= 44 && !isEdge) continue;
        const isBandY = y === 7 || y === 8 || y === 24 || y === 25 || y === 46 || y === 47 || y === 48;
        const isCornerX = Math.abs(x - cx) >= hw - 2;
        if (isBandY && (z >= cz + hdFront - 2 || isCornerX || z <= cz - hdBack + 1)) {
          setSafe(g, x, y, z, y === 48 ? P.copperBright : P.copper, 'brass');
        } else if (isCornerX && (z >= cz + hdFront - 2 || z <= cz - hdBack + 2)) {
          setSafe(g, x, y, z, P.copper, 'brass');
        } else {
          setSafe(g, x, y, z, (x === cx - hw || x === cx + hw) ? P.oakDelverZY : P.oakDelverXY, 'timber');
        }
      }
    }
    // Protruding forged-steel corner rivets along copper armor bands
    if (y === 8 || y === 16 || y === 25 || y === 36 || y === 47) {
      for (const sx of [-1, 1]) {
        setSafe(g, cx + sx * (hw - 1), y, cz + hdFront + 1, P.steelBright, 'forged_metal');
        setSafe(g, cx + sx * (hw + 1), y, cz + hdFront - 2, P.steelBright, 'forged_metal');
        setSafe(g, cx + sx * (hw + 1), y, cz - hdBack + 2, P.steelBright, 'forged_metal');
      }
    }
  }
  // Flared riveted copper hopper rim collar (y = 47..50)
  for (let y = 47; y <= 50; y += 1) {
    const hw = y >= 49 ? 20 : 19;
    const zF = y >= 49 ? cz + 15 : cz + 14;
    const zB = cz - 10;
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      setSafe(g, x, y, zF, y === 50 ? P.copperBright : P.copper, 'brass');
      setSafe(g, x, y, zF - 1, P.copperDark, 'brass');
      setSafe(g, x, y, zB, P.copper, 'brass');
    }
    for (let z = zB; z <= zF; z += 1) {
      setSafe(g, cx - hw, y, z, P.copper, 'brass');
      setSafe(g, cx - hw + 1, y, z, P.copperDark, 'brass');
      setSafe(g, cx + hw, y, z, P.copper, 'brass');
      setSafe(g, cx + hw - 1, y, z, P.copperDark, 'brass');
    }
  }

  // Front (+Z) dwarven stepped chevron armor plate & lower ore-dump latch hatch
  for (let y = 10; y <= 43; y += 1) {
    const t = (y - 7) / 42;
    const zF = Math.round(lerp(10.5, 13.8, t)) + cz + 1;
    // Stepped geometric chevron relief centered on hopper face
    for (let dx = -12; dx <= 12; dx += 1) {
      const adx = Math.abs(dx);
      const isDiag = Math.abs((y - 26) - (12 - adx)) <= 1 || Math.abs((y - 26) + (12 - adx)) <= 1;
      if (y >= 16 && y <= 40 && isDiag && adx <= 11) {
        setSafe(g, cx + dx, y, zF, adx % 2 === 0 ? P.copperBright : P.copper, 'brass');
      }
    }
    // Iron lower cleanout hatch bar & forged ring latch (y = 11..15)
    if (y >= 11 && y <= 14) {
      g.box(cx - 8, y, zF - 1, cx + 8, y, zF, P.iron, 'iron');
    }
  }
  drawStrapBuckle(g, cx, 13, cz + 13, 3, 2, P.steelBright, P.steel, 'forged_metal', 1);
  // Central glowing rune rivet emblem on front dwarven diamond boss
  drawEllipsoid(g, cx, 32, cz + 14, 3.2, 3.2, 1.4, P.copperBright, 'brass');
  drawEllipsoid(g, cx, 32, cz + 15, 1.4, 1.4, 0.8, P.quartzGlow, 'emissive_rune');

  // Slate host-rock matrix mound filling open hopper crown (y = 43..57)
  drawEllipsoid(g, cx, 48, cz + 2, 17.5, 8.2, 11.2, P.slateRock, 'stone');
  drawEllipsoid(g, cx - 8, 52, cz + 4, 8.5, 6.2, 7.2, P.slateRock, 'stone');
  drawEllipsoid(g, cx + 7, 51, cz + 1, 9.2, 6.0, 7.5, P.slateRock, 'stone');

  // Overflowing luminous cyan quartz ore crystal spires (7 faceted prisms!)
  const crystals = [
    [[cx, 48, cz + 2], [cx + 1, 72, cz + 4], 4.2, 0.7],
    [[cx - 8, 49, cz + 4], [cx - 14, 67, cz + 7], 3.4, 0.65],
    [[cx + 8, 49, cz + 3], [cx + 13, 66, cz + 6], 3.5, 0.65],
    [[cx - 4, 50, cz - 3], [cx - 7, 68, cz - 5], 3.2, 0.6],
    [[cx + 4, 49, cz - 2], [cx + 9, 64, cz - 5], 2.9, 0.6],
    [[cx - 11, 48, cz - 1], [cx - 17, 60, cz + 1], 2.6, 0.55],
    [[cx + 11, 49, cz + 8], [cx + 15, 60, cz + 12], 2.5, 0.55],
  ];
  for (const [p0, p1, r0, r1] of crystals) {
    drawBeam(g, p0, p1, r0, r1, P.quartzGlow, 'emissive_rune');
    // Host-rock collar clinging to base of each crystal spire
    drawEllipsoid(g, p0[0], p0[1] + 2, p0[2], r0 + 1.2, 2.2, r0 + 1.2, P.slateRock, 'stone');
  }

  // Left Flank (-X): Slung dwarven mining pickaxe in forged-iron loop holsters
  // Bolted forged-iron holster loops projecting solidly from left hopper flank
  g.box(cx - 24, 24, cz - 2, cx - 17, 27, cz + 5, P.iron, 'iron');
  clearSafe(g, cx - 22, 25, cz + 1);
  g.box(cx - 25, 44, cz - 2, cx - 18, 47, cz + 5, P.iron, 'iron');
  // Long stout oak pickaxe haft angled slightly upright (y = 10..67)
  drawBeam(g, [cx - 22, 10, cz + 1], [cx - 24, 66, cz + 1], 1.4, 1.35, P.oakDelverXY, 'timber');
  // Hemp grip wrapping lower haft (y = 14..22)
  drawCylinderY(g, cx - 22, 14, 22, cz + 1, 1.85, 1.85, P.ropeHemp, 'thatch');
  // Forged iron socket eye crowning haft (y = 58..64)
  g.box(cx - 26, 58, cz - 2, cx - 21, 64, cz + 4, P.ironDark, 'iron');
  // Sweeping curved double-ended pickaxe spikes rotated ~28 deg outward so silhouette reads from front + 3/4!
  drawBeam(g, [cx - 24, 61, cz + 1], [cx - 30, 56, cz + 13], 2.0, 0.75, (x, y, z, t) => t > 0.65 ? P.steelBright(x, y, z) : P.iron(x, y, z), 'forged_metal', { bendY: 2.2 });
  drawBeam(g, [cx - 24, 61, cz + 1], [cx - 19, 58, cz - 10], 2.0, 1.0, (x, y, z, t) => t > 0.60 ? P.steel(x, y, z) : P.iron(x, y, z), 'forged_metal', { bendY: 1.8 });

  // Right Flank (+X): Heavy brass storm-lamp hung from cantilevered bracket
  // Cantilevered iron hanger arm bolted solidly into right upper copper band
  g.box(cx + 17, 42, cz - 1, cx + 27, 45, cz + 3, P.iron, 'iron');
  g.box(cx + 18, 37, cz, cx + 21, 42, cz + 2, P.ironDark, 'iron');
  // Bumper strap stabilizing lower lamp base cleanly against hopper wall (y = 19..22)
  g.box(cx + 17, 19, cz - 1, cx + 22, 22, cz + 3, P.copperDark, 'brass');
  const lX = cx + 26;
  const lZ = cz + 1;
  // Lamp brass oil reservoir base (y = 17..22)
  drawCylinderY(g, lX, 17, 22, lZ, 4.4, 4.8, P.copper, 'brass');
  // Unobstructed glowing warm amber flame core (y = 23..32 -> vivid from all angles!)
  drawCylinderY(g, lX, 23, 32, lZ, 2.7, 2.3, P.amberFlame, 'emissive_rune');
  // 4 slim protective forged-iron cage rods bridging base to hood
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = Math.round(lX + Math.cos(a) * 4.1);
    const rz = Math.round(lZ + Math.sin(a) * 4.1);
    drawBeam(g, [rx, 22, rz], [rx, 34, rz], 0.6, 0.6, P.ironDark, 'iron');
  }
  // Stepped brass storm-lamp ventilator hood & chimney (y = 33..39)
  drawCylinderY(g, lX, 33, 35, lZ, 5.0, 3.8, P.copperBright, 'brass');
  drawCylinderY(g, lX, 36, 39, lZ, 3.0, 2.6, P.copper, 'brass');
  // Top wire bail looping directly into the iron hanger arm at y = 42..43
  drawBeam(g, [lX, 39, lZ - 2], [lX, 43, lZ], 0.7, 0.7, P.iron, 'iron');
  drawBeam(g, [lX, 39, lZ + 2], [lX, 43, lZ], 0.7, 0.7, P.iron, 'iron');

  // Back (-Z) heavy boar-hide harness + steel belt clasp
  drawBackpackHarness(g, cx, cz - 10, {
    strapCol: P.saddleDark,
    padCol: P.espressoLeather,
    buckleCol: P.steelBright,
    buckleMat: 'forged_metal',
    halfSpan: 10,
    topY: 46,
    botY: 9,
    strapBow: 7,
  });

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

export const PACKS_A_BUILDERS = Object.freeze({
  gear_adventurer_canvas_pack: buildAdventurerCanvasPack,
  gear_alchemist_vial_satchel: buildAlchemistVialSatchel,
  gear_dwarven_delver_ore_pack: buildDwarvenDelverOrePack,
});
