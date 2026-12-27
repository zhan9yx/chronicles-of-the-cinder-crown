/**
 * @file src/content/packs/culinary_tableware/culinary_feasts_and_elixirs/feastsA.js
 * Shared pure-JS micro-voxel culinary craft helpers + Hero Props 1-3 of
 * `pack_culinary_feasts_and_elixirs` (0.01m hero tabletop scale, zero Three.js imports):
 *   1. cul_hunter_roast_boar_feast_platter (~1.04m x 0.34m x 0.68m)
 *   2. cul_greyharbor_seafood_paella_pan (~0.98m x 0.24m x 0.80m)
 *   3. cul_steppe_nomad_tea_and_dumpling_tray (~0.88m x 0.44m x 0.84m)
 *
 * Strictly canonical semantic materials (zero matte_voxel, zero static fluids),
 * drawCalls <= 12, 6-connected and grounded at y === 0 (rawPruned === 0) at LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.01;

export const CANONICAL_CULINARY_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) | 0;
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

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeCulinaryGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  if (clean.length > 12) {
    throw new Error(`Material count ${clean.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of clean) {
    if (!CANONICAL_CULINARY_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_culinary_feasts_and_elixirs`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeCulinaryPalettes() {
  return {
    // Rich woods, endgrain & bamboo
    oakBoardXZ: paint('timber', 0x7c4f2b, { plane: 'xz', plankW: 5, plankLen: 26, variance: 0.08 }),
    oakBoardXY: paint('timber', 0x6c4323, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakBoardDark: paint('timber', 0x4f2f17, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXZ: paint('timber', 0x3b2214, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.07 }),
    walnutXY: paint('timber', 0x321c10, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.07 }),
    walnutLight: paint('timber', 0x52311d, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 }),
    oakStave: paint('timber', 0x8d5a2e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    endgrainOak: paint('endgrain', 0xb6844d, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x7a502c, { variance: 0.08 }),
    cork: paint('endgrain', 0xa87c50, { variance: 0.08 }),

    // Bamboo woven steamer basket & flaky crust tones
    bambooWall: paint('thatch', 0xc99c58, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    bambooRim: paint('endgrain', 0xa67838, { variance: 0.07 }),
    bambooDark: paint('endgrain', 0x825824, { variance: 0.07 }),
    bambooLid: paint('thatch', 0xd6ae68, { plane: 'xz', courseH: 3, blockW: 6, variance: 0.08 }),

    // Metals (hammered copper maps canonically to 'brass')
    copper: (x, y, z) => {
      const ripple = Math.sin(x * 0.72 + z * 0.54) * Math.cos(y * 0.85 - z * 0.42);
      const t = 0.5 + 0.5 * ripple;
      return mixHex(0xa85226, 0xde8248, t * 0.85);
    },
    copperBright: (x, y, z) => {
      const t = 0.5 + 0.5 * Math.sin(x * 0.65 - z * 0.6 + y * 0.5);
      return mixHex(0xd4763c, 0xeda064, t * 0.8);
    },
    copperDark: (x, y, z) => {
      const t = 0.5 + 0.5 * Math.cos(x * 0.55 + y * 0.6);
      return mixHex(0x7c381a, 0xa64e26, t * 0.85);
    },
    brass: paint('metal', 0xc99632, { variance: 0.06 }),
    brassBright: paint('metal', 0xe5c058, { variance: 0.05 }),
    brassDark: paint('metal', 0x8e621c, { variance: 0.07 }),
    iron: paint('metal', 0x2c3038, { variance: 0.07 }),
    ironRim: paint('metal', 0x424752, { variance: 0.06 }),
    steel: paint('metal', 0xc4ccd6, { variance: 0.05 }),

    // Stone, slate & pearlescent bone/shell
    slateXZ: paint('ashlar', 0x3b3f46, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    stoneDark: paint('ashlar', 0x4b4844, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.09 }),
    boneIvory: paint('plaster', 0xe6dcc6, { plane: 'xy', variance: 0.05 }),
    boneShadow: paint('ashlar', 0xcbbda0, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    pearlShell: (x, y, z) => {
      const shimmer = 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.6);
      return mixHex(0xd2d4dc, 0xe8dfd8, shimmer);
    },
    pearlLip: (x, y, z) => mixHex(0xb8b2c4, 0xd8ccd4, hash3(x, y, z, 19)),

    // Fabrics & silk
    linenCream: paint('plaster', 0xe4dac4, { plane: 'xz', variance: 0.05 }),
    linenFold: paint('plaster', 0xcabca0, { plane: 'xy', variance: 0.06 }),
    crimsonCloth: paint('silk', 0x9c242c, { variance: 0.07 }),
    crimsonTrim: paint('silk', 0xc6383e, { variance: 0.06 }),
    goldSilk: paint('silk', 0xdca83c, { variance: 0.05 }),
    ochreCloth: paint('silk', 0xc98b2c, { variance: 0.07 }),
    indigoCloth: paint('silk', 0x264878, { variance: 0.07 }),
    plumSilk: paint('silk', 0x622670, { variance: 0.07 }),

    // Roast meats, bread, pastry & savory glazes (mouthwatering Monster-Hunter warmth!)
    roastHoney: (x, y, z) => {
      const v = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 91);
      return mixHex(0x8a3210, 0xc8641c, v);
    },
    roastCrackling: (x, y, z) => {
      const v = hash3(x, y, z, 97);
      return mixHex(0xb44c14, 0xe29232, v);
    },
    roastChar: (x, y, z) => mixHex(0x521d0c, 0x762b12, hash3(x, y, z, 103)),
    roastMeatPink: (x, y, z) => mixHex(0xb24038, 0xcf6454, hash3(x, y, z, 107)),
    roastFat: (x, y, z) => mixHex(0xdfc49c, 0xebd9b8, hash2(x, z, 113)),

    breadCrust: paint('endgrain', 0xb66e2c, { variance: 0.09 }),
    breadDark: paint('endgrain', 0x7c441c, { variance: 0.08 }),
    breadCrumb: paint('plaster', 0xe2c896, { plane: 'xz', variance: 0.05 }),
    butter: (x, y, z) => mixHex(0xebd274, 0xf0de8c, hash2(x, z, 127)),

    carrotGlaze: (x, y, z) => mixHex(0xd65e18, 0xea8224, hash3(x, y, z, 131)),
    parsnipGlaze: (x, y, z) => mixHex(0xd4a448, 0xe4bf6c, hash3(x, y, z, 137)),
    potatoGold: (x, y, z) => mixHex(0xb67228, 0xd99b44, hash3(x, y, z, 139)),
    wineRuby: (x, y, z) => mixHex(0x7c1020, 0xa81c30, hash2(x, z, 149)),

    // Seafood paella palette
    saffronRice: (x, y, z) => {
      const grain = hash3(x, y, z, 151);
      if (grain > 0.94) return 0xc42818; // Crimson saffron thread
      if (grain > 0.87) return 0x4b9232; // Sweet green pea
      return mixHex(0xd88d16, 0xefb82e, grain);
    },
    socarrat: (x, y, z) => mixHex(0x7e340e, 0xa84c14, hash3(x, y, z, 157)),
    lobsterShell: (x, y, z) => mixHex(0xba261c, 0xe64e2c, 0.5 + 0.5 * Math.sin(x * 0.6 + z * 0.4)),
    lobsterHighlight: (x, y, z) => mixHex(0xe85a2e, 0xf08c3a, hash2(x, z, 163)),
    lobsterDark: (x, y, z) => mixHex(0x8a1814, 0xb2281c, hash2(x, z, 167)),
    prawnCoral: (x, y, z) => mixHex(0xe2683a, 0xeea05e, hash3(x, y, z, 173)),
    clamMeat: (x, y, z) => mixHex(0xdf9e74, 0xecbe98, hash2(x, z, 179)),
    musselBlue: (x, y, z) => mixHex(0x1e283c, 0x364664, hash3(x, y, z, 181)),
    lemonPeel: (x, y, z) => mixHex(0xe0b61a, 0xefd234, hash2(x, z, 191)),
    lemonPulp: (x, y, z) => mixHex(0xead048, 0xf0e06e, hash3(x, y, z, 193)),
    lemonPith: (x, y, z) => mixHex(0xebe4cc, 0xdfd8bc, hash2(x, z, 197)),
    pepperRed: (x, y, z) => mixHex(0xc8221e, 0xe43c2a, hash3(x, y, z, 199)),

    // Steppe tea & dumpling palette
    turquoiseGlaze: (x, y, z) => mixHex(0x188c8c, 0x2cb4b0, 0.5 + 0.5 * Math.sin(x * 0.45 + z * 0.45)),
    turquoiseDark: (x, y, z) => mixHex(0x12646c, 0x1d8286, hash2(x, z, 211)),
    lapisInlay: (x, y, z) => mixHex(0x1c3d72, 0x2b5a9c, hash2(x, z, 223)),
    dumplingCream: (x, y, z) => mixHex(0xe2d8be, 0xeee6d0, hash3(x, y, z, 227)),
    dumplingPleat: (x, y, z) => mixHex(0xcabca0, 0xd9cbb0, hash3(x, y, z, 229)),
    chiliDot: (x, y, z) => mixHex(0xc62e18, 0xe0481e, hash2(x, z, 233)),
    teaJade: (x, y, z) => mixHex(0x6e8c28, 0x9ab03c, hash2(x, z, 239)),

    // Hotpot stew & mushrooms
    stewBroth: (x, y, z) => {
      const swirl = 0.5 + 0.5 * Math.sin(x * 0.35 + z * 0.42);
      return mixHex(0x7c3412, 0xb85a1c, swirl * 0.8 + hash2(x, z, 241) * 0.2);
    },
    stewOil: (x, y, z) => mixHex(0xc87a1c, 0xe4a22c, hash2(x, z, 251)),
    chanterelle: (x, y, z) => mixHex(0xc86c16, 0xebaa2c, 0.4 + 0.6 * hash3(x, y, z, 257)),
    chanterelleGill: (x, y, z) => mixHex(0xa84e12, 0xc96e1c, hash2(x, z, 263)),
    shiitakeCap: (x, y, z) => mixHex(0x52301e, 0x76482c, hash3(x, y, z, 269)),
    lotusCream: (x, y, z) => mixHex(0xe0d4bc, 0xebe2ce, hash2(x, z, 271)),
    tofuCream: (x, y, z) => mixHex(0xe8dec6, 0xefe8d4, hash2(x, z, 277)),
    eggYolk: (x, y, z) => mixHex(0xdc7e12, 0xf0a61e, hash2(x, z, 281)),

    // Pie, cider & cheese
    pastryGold: paint('endgrain', 0xd69642, { variance: 0.08 }),
    pastryToast: paint('endgrain', 0xa86424, { variance: 0.08 }),
    appleFilling: (x, y, z) => mixHex(0x9a3014, 0xd46224, hash3(x, y, z, 283)),
    stonewareCream: paint('glaze', 0xe2d6be, { variance: 0.05 }),
    stonewareOchre: paint('tile', 0xb66c36, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.08 }),
    cheeseWax: (x, y, z) => mixHex(0x9e1c24, 0xc62c32, hash3(x, y, z, 293)),
    cheeseBody: (x, y, z) => mixHex(0xe2be56, 0xedd274, hash3(x, y, z, 307)),
    cheeseHole: (x, y, z) => mixHex(0xb89034, 0xc8a03c, hash2(x, z, 311)),
    appleRed: (x, y, z) => mixHex(0xb0221e, 0xdc442a, 0.5 + 0.5 * Math.sin(x * 0.5 + y * 0.6)),
    ciderAmber: (x, y, z) => mixHex(0xc46e18, 0xe49828, hash2(x, z, 313)),
    foam: paint('plaster', 0xebe3ce, { plane: 'xz', variance: 0.04 }),

    // Fresh culinary herbs
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x265c28 : 0x347432,
    herbBright: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x468a38 : 0x5ea646,
    berryRed: (x, y, z) => mixHex(0xa81c28, 0xd42c38, hash2(x, z, 317)),

    // Emissive coals & 6-elixir jewel liquids (all channels carefully balanced <= 0xf0..0xff)
    coalCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe06e : 0xffaa2c,
    coalHot: (x, y, z) => ((x + z) & 1) === 0 ? 0xff6e18 : 0xe84210,
    coalDeep: (x, y, z) => ((x + y) & 1) === 0 ? 0xb8240c : 0x8c180c,
    elixirRuby: (x, y, z) => mixHex(0xc41432, 0xff3656, 0.5 + 0.5 * Math.sin(y * 0.7 + x * 0.5)),
    elixirSapphire: (x, y, z) => mixHex(0x164ad8, 0x3ca0ff, 0.5 + 0.5 * Math.sin(y * 0.7 + z * 0.5)),
    elixirEmerald: (x, y, z) => mixHex(0x129a48, 0x3ef082, 0.5 + 0.5 * Math.sin(y * 0.7 - x * 0.5)),
    elixirAmber: (x, y, z) => mixHex(0xd45a0c, 0xffba2c, 0.5 + 0.5 * Math.sin(y * 0.7 + x * 0.4)),
    elixirFrost: (x, y, z) => mixHex(0x16a4cc, 0x5eeeff, 0.5 + 0.5 * Math.sin(y * 0.8 + z * 0.6)),
    elixirViolet: (x, y, z) => mixHex(0x6e18c8, 0xd058ff, 0.5 + 0.5 * Math.sin(y * 0.7 - z * 0.5)),
    glassClear: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd2eaf0 : 0xb8d8e4,
    glassFrost: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xb8ecff : 0x8ed4f0,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearSafeBox(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.round(Math.min(x0, x1)),
    Math.round(Math.min(y0, y1)),
    Math.round(Math.min(z0, z1)),
    Math.round(Math.max(x0, x1)),
    Math.round(Math.max(y0, y1)),
    Math.round(Math.max(z0, z1))
  );
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCapEllipse(g, cx, y, cz, rx, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.03) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawRing(g, cx, y, cz, rOuter, rInner, colorOrFn, matKey) {
  const ir = Math.ceil(rOuter + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter + 0.16 && d >= rInner - 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const iry = Math.ceil(ry + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dy = -iry; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d2 <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with orthogonal stepping so curved handles,
 * bones, ladles, antennae, and rack arches never break at LOD0 or LOD1.
 */
export function drawBeam(g, p0, p1, r0, r1, colorOrFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.2));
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
        setSafe(g, px, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        if (r >= 0.72) {
          setSafe(g, px + 1, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
          setSafe(g, px, py + 1, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
          setSafe(g, px, py, pz + 1, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawHerbSprig(g, cx, yBase, cz, dirX, dirZ, P, len = 6) {
  const tx = cx + dirX * len;
  const tz = cz + dirZ * len;
  drawBeam(g, [cx, yBase, cz], [tx, yBase + 1, tz], 0.9, 0.75, P.herbDark, 'foliage');
  for (let i = 1; i < len; i += 2) {
    const px = Math.round(lerp(cx, tx, i / len));
    const pz = Math.round(lerp(cz, tz, i / len));
    const py = yBase + (i > len * 0.5 ? 1 : 0);
    setSafe(g, px, py, pz, P.herbDark, 'foliage');
    setSafe(g, px - dirZ, py, pz + dirX, P.herbBright, 'foliage');
    setSafe(g, px + dirZ, py, pz - dirX, P.herbBright, 'foliage');
    setSafe(g, px, py + 1, pz, P.herbBright, 'foliage');
  }
}

export function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

export function finishCulinary(id, g, ctx = {}, extra = {}) {
  const beforeCount = countGridOccupied(g);
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  const rawPruned = Math.max(0, pruneStats?.pruned ?? (beforeCount - afterCount));
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats: { kept: pruneStats?.kept ?? afterCount, pruned: rawPruned },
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

function drawGoblet(g, cx, yBase, cz, P) {
  // Grounded circular foot + turned stem + flared brass bowl + ruby wine sheen (glaze, zero static fluid)
  drawCap(g, cx, yBase, cz, 4.3, P.brassDark, 'brass');
  drawCap(g, cx, yBase + 1, cz, 4.0, P.brass, 'brass');
  drawCap(g, cx, yBase + 2, cz, 2.4, P.brassBright, 'brass');
  for (let y = yBase + 3; y <= yBase + 7; y += 1) {
    drawCap(g, cx, y, cz, y === yBase + 5 ? 2.1 : 1.5, y === yBase + 5 ? P.brassBright : P.brass, 'brass');
  }
  // Cup bowl outer flaring from r=2.6 to r=5.0
  for (let dy = 0; dy <= 7; dy += 1) {
    const r = 2.6 + dy * 0.34;
    if (dy <= 1) {
      drawCap(g, cx, yBase + 8 + dy, cz, r, P.brass, 'brass');
    } else {
      drawRing(g, cx, yBase + 8 + dy, cz, r, r - 1.2, dy === 7 ? P.brassBright : P.brass, 'brass');
    }
  }
  // Decorative embossed brass ring around mid-cup
  drawRing(g, cx, yBase + 11, cz, 4.1, 3.3, P.brassBright, 'brass');
  // Rich ruby vintage glaze interior at dy = 5..6
  drawCap(g, cx, yBase + 13, cz, 3.4, P.wineRuby, 'glaze');
  drawCap(g, cx, yBase + 14, cz, 3.6, P.wineRuby, 'glaze');
}

/**
 * 1. `cul_hunter_roast_boar_feast_platter` (~1.04m x 0.34m x 0.68m)
 * Heavy carved oak banquet board heaped with golden herb-crusted roast boar haunch
 * with curved ivory bone tip & paper frill, caramelized root wedges, crusty scored
 * rye bread loaf with sliced heel, twin ornate brass goblets, folded linen & carving knife.
 */
export function buildHunterRoastBoarFeastPlatter(ctx = {}) {
  const id = 'cul_hunter_roast_boar_feast_platter';
  const g = makeCulinaryGrid(112, 40, 76, [
    'timber', 'endgrain', 'glaze', 'plaster', 'foliage',
    'brass', 'forged_metal', 'iron', 'fabric', 'ashlar',
  ]);
  const P = makeCulinaryPalettes();

  // 1. Heavy carved oak banquet board with recessed riser feet (y = 0..5, x = 8..103, z = 4..71)
  fillBox(g, 16, 0, 10, 25, 1, 65, P.oakBoardDark, 'timber');
  fillBox(g, 86, 0, 10, 95, 1, 65, P.oakBoardDark, 'timber');
  fillBox(g, 26, 0, 12, 85, 1, 16, P.oakBoardDark, 'timber');
  fillBox(g, 26, 0, 59, 85, 1, 63, P.oakBoardDark, 'timber');
  for (let z = 4; z <= 71; z += 1) {
    for (let x = 8; x <= 103; x += 1) {
      const dxC = Math.max(0, 15 - x, x - 96);
      const dzC = Math.max(0, 11 - z, z - 64);
      if (Math.hypot(dxC, dzC) > 7.4) continue;
      const isEdge = x <= 10 || x >= 101 || z <= 6 || z >= 69 || Math.hypot(dxC, dzC) > 5.4;
      for (let y = 2; y <= 5; y += 1) {
        // Carved juice-drip moat groove along perimeter at y === 5
        const isGroove = y === 5 && !isEdge && (
          ((x === 13 || x === 98) && z >= 10 && z <= 65) ||
          ((z === 10 || z === 65) && x >= 13 && x <= 98)
        );
        if (isGroove) continue;
        const col = isEdge ? P.oakBoardDark : (y === 5 ? P.oakBoardXZ : P.oakBoardXY);
        setSafe(g, x, y, z, col, isEdge ? 'endgrain' : 'timber');
      }
    }
  }
  // Iron corner strap bands & proud brass rivets + forged side carry handles
  for (const [cx, cz] of [[13, 10], [98, 10], [13, 65], [98, 65]]) {
    fillBox(g, cx - 2, 2, cz - 2, cx + 2, 5, cz + 2, P.iron, 'iron');
    setSafe(g, cx, 6, cz, P.brassBright, 'brass');
    setSafe(g, cx + (cx < 50 ? -1 : 1), 6, cz, P.brass, 'brass');
  }
  // Side loop carry handles (total width = x=4..107 = 1.04m!)
  for (const sx of [-1, 1]) {
    const hx = sx < 0 ? 7 : 104;
    const ox = sx < 0 ? 5 : 106;
    fillBox(g, hx, 3, 25, hx, 4, 49, P.iron, 'iron');
    drawBeam(g, [hx, 4, 27], [ox, 5, 29], 1.1, 1.0, P.brass, 'brass');
    drawBeam(g, [ox, 5, 29], [ox, 5, 45], 1.1, 1.0, P.brassBright, 'brass');
    drawBeam(g, [ox, 5, 45], [hx, 4, 47], 1.1, 1.0, P.brass, 'brass');
  }

  // 2. Crimson-trimmed cream linen napkin tucked under the goblets & loaf corner
  fillBox(g, 66, 6, 48, 99, 6, 64, P.linenCream, 'fabric');
  fillBox(g, 66, 6, 62, 99, 6, 64, P.crimsonCloth, 'fabric');
  fillBox(g, 97, 6, 48, 99, 6, 64, P.crimsonCloth, 'fabric');

  // 3. Bed of aromatic rosemary & sage foliage beneath the roast haunch
  for (let a = 0; a < 20; a += 1) {
    const th = (a / 20) * Math.PI * 2;
    const hx = 43 + Math.cos(th) * 24;
    const hz = 34 + Math.sin(th) * 16;
    drawCap(g, hx, 6, hz, 3.0 + (a % 2) * 0.8, a % 2 === 0 ? P.herbDark : P.herbBright, 'foliage');
    setSafe(g, hx + Math.cos(th) * 2.2, 7, hz + Math.sin(th) * 2.2, P.herbBright, 'foliage');
  }

  // 4. HERO golden herb-crusted roast boar haunch (plump sculpted bone-in feast!)
  const rcx = 41;
  const rcz = 33;
  for (let y = 6; y <= 27; y += 1) {
    for (let z = 14; z <= 52; z += 1) {
      for (let x = 14; x <= 68; x += 1) {
        // Taper wider on left rump, narrower toward right shank bone end
        const tx = (x - rcx) / 23.0;
        const bulge = 1.0 - tx * 0.24;
        const ny = (y - 16.0) / (10.8 * bulge);
        const nz = (z - rcz) / (15.0 * bulge);
        const dist = tx * tx + ny * ny + nz * nz;
        if (dist > 1.02) continue;
        // Flat carved slice face on the lower-left front so rosy meat shows!
        if (x < 21 && y > 9) continue;
        const isCarvedFace = x === 21 && y > 9;
        if (isCarvedFace) {
          const rRing = Math.hypot((z - rcz) * 0.85, y - 16.0);
          const col = rRing > 9.6 ? P.roastFat : (rRing > 8.2 ? P.roastHoney : P.roastMeatPink);
          setSafe(g, x, y, z, col, rRing > 9.6 ? 'plaster' : 'glaze');
        } else {
          // Diamond crackle score grid across the upper golden-glazed crust
          const isScore = y >= 19 && (((x + z) % 6 === 0) || ((x - z + 60) % 6 === 0));
          const isHerb = y >= 22 && hash2(x, z, 77) > 0.88;
          if (isHerb) {
            setSafe(g, x, y, z, P.herbBright, 'foliage');
          } else if (isScore) {
            setSafe(g, x, y, z, P.roastChar, 'glaze');
          } else {
            const topLight = y >= 22 ? P.roastCrackling : P.roastHoney;
            setSafe(g, x, y, z, topLight, 'glaze');
          }
        }
      }
    }
  }
  // Golden caramelized fat-cap glaze drip highlight & rosemary sprigs perched on top
  drawHerbSprig(g, 36, 26, 30, 1, 0, P, 8);
  drawHerbSprig(g, 42, 26, 36, -1, 1, P, 6);
  // Crisp exposed white meat bone projecting from the right haunch end
  drawBeam(g, [57, 15, 33], [77, 21, 33], 3.3, 2.5, P.boneIvory, 'plaster');
  // Scalloped paper chef frill cuff hugging symmetrically around the shank bone base
  for (let a = 0; a < 16; a += 1) {
    const th = (a / 16) * Math.PI * 2;
    const scallop = (a & 1) === 0 ? 3.9 : 3.2;
    const fy = 16.8 + Math.sin(th) * scallop;
    const fz = 33 + Math.cos(th) * scallop;
    drawEllipsoid(g, 62.5, fy, fz, 1.4, 1.1, 1.1, P.linenCream, 'fabric');
    drawEllipsoid(g, 64.5, fy, fz, 1.1, 0.9, 0.9, P.linenFold, 'fabric');
  }
  drawRing(g, 62, 16, 33, 3.6, 2.2, P.linenCream, 'fabric');
  // Classic twin-condyle cartoon roast bone tip!
  drawEllipsoid(g, 78, 22, 30.5, 3.2, 3.0, 2.9, P.boneIvory, 'ashlar');
  drawEllipsoid(g, 78, 22, 35.5, 3.2, 3.0, 2.9, P.boneShadow, 'ashlar');
  // Carving fork plunged neatly beside meat? Add a decorative carved slice on the front board!
  fillBox(g, 13, 6, 35, 18, 12, 49, P.roastMeatPink, 'glaze');
  fillBox(g, 13, 12, 35, 18, 13, 49, P.roastCrackling, 'glaze');
  fillBox(g, 14, 10, 35, 17, 11, 49, P.roastFat, 'plaster');

  // 5. Caramelized root wedges (honey carrots, golden parsnips & roasted potatoes)
  // Glazed carrots angled along front-left edge
  const carrots = [
    [[22, 7, 56], [35, 8, 59], 2.2, 1.2],
    [[28, 7, 51], [41, 8, 55], 2.0, 1.1],
    [[14, 7, 18], [26, 8, 13], 2.1, 1.1],
  ];
  for (const [p0, p1, r0, r1] of carrots) {
    drawBeam(g, p0, p1, r0, r1, P.carrotGlaze, 'glaze');
    drawCap(g, p0[0] - 2, p0[1], p0[2], 1.7, P.herbBright, 'foliage');
  }
  // Golden parsnip wedges
  drawBeam(g, [39, 7, 59], [50, 8, 54], 2.0, 1.2, P.parsnipGlaze, 'glaze');
  drawBeam(g, [47, 7, 61], [58, 8, 58], 1.8, 1.1, P.parsnipGlaze, 'glaze');
  // Roasted golden baby potatoes & garlic bulbs
  const potatoes = [
    [22, 8, 49, 3.2, 2.5, 3.0],
    [28, 8, 61, 3.4, 2.4, 2.8],
    [54, 8, 50, 3.0, 2.3, 2.7],
    [60, 8, 19, 3.2, 2.6, 2.9],
    [32, 8, 14, 3.3, 2.4, 3.0],
    [44, 8, 14, 3.1, 2.5, 2.8],
  ];
  for (const [px, py, pz, rx, ry, rz] of potatoes) {
    drawEllipsoid(g, px, py, pz, rx, ry, rz, P.potatoGold, 'glaze');
    setSafe(g, px, py + 2, pz, P.herbBright, 'foliage');
  }
  // Roasted garlic head with pale cloves
  drawEllipsoid(g, 52, 8, 15, 3.0, 2.5, 3.0, P.boneIvory, 'plaster');
  drawCap(g, 52, 11, 15, 1.1, P.boneShadow, 'ashlar');
  // Glossy berry cluster garnish
  for (const [bx, bz] of [[18, 52], [20, 50], [16, 49], [19, 54]]) {
    drawEllipsoid(g, bx, 7.5, bz, 1.3, 1.2, 1.3, P.berryRed, 'glaze');
  }

  // 6. Crusty scored artisan rye bread loaf + two carved buttered slices (rear-right)
  const bcx = 84;
  const bcz = 25;
  for (let y = 6; y <= 18; y += 1) {
    for (let z = 14; z <= 36; z += 1) {
      for (let x = 70; x <= 98; x += 1) {
        const nx = (x - bcx) / 13.5;
        const ny = (y - 6.0) / 12.0;
        const nz = (z - bcz) / 9.8;
        if (nx * nx + ny * ny + nz * nz > 1.0) continue;
        // Diagonal artisan scoring slashes revealing lighter flour crumb
        const isSlash = y >= 13 && (((x - 70) + (z - 14)) % 8 === 0 || ((x - 70) + (z - 14)) % 8 === 1);
        setSafe(g, x, y, z, isSlash ? P.breadCrumb : (y >= 14 ? P.breadCrust : P.breadDark), isSlash ? 'plaster' : 'endgrain');
      }
    }
  }
  // Two thick rye slices resting beside the loaf with golden butter pats
  for (let s = 0; s < 2; s += 1) {
    const sz = 38 + s * 6;
    fillBox(g, 74 + s * 2, 6, sz, 90 + s * 2, 12, sz + 2, P.breadCrumb, 'plaster');
    fillBox(g, 74 + s * 2, 12, sz, 90 + s * 2, 13, sz + 2, P.breadCrust, 'endgrain');
    fillBox(g, 73 + s * 2, 6, sz, 74 + s * 2, 12, sz + 2, P.breadDark, 'endgrain');
    fillBox(g, 90 + s * 2, 6, sz, 91 + s * 2, 12, sz + 2, P.breadDark, 'endgrain');
  }
  fillBox(g, 80, 14, 38, 84, 15, 41, P.butter, 'plaster');

  // 7. Twin ornate brass goblets standing proud on the front-right linen runner
  drawGoblet(g, 75, 7, 56, P);
  drawGoblet(g, 91, 7, 55, P);

  // 8. Forged steel carving knife lying along the front-right edge
  drawBeam(g, [60, 7, 63], [70, 7, 63], 1.2, 1.0, P.oakBoardDark, 'timber');
  fillBox(g, 70, 6, 61, 71, 8, 65, P.brassBright, 'brass');
  drawBeam(g, [71, 7, 63], [88, 7, 63], 1.0, 0.55, P.steel, 'forged_metal');

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `cul_greyharbor_seafood_paella_pan` (~0.98m x 0.24m x 0.80m)
 * Wide hammered-copper coastal skillet with twin brass loop handles filled with saffron
 * rice & caramelized socarrat, two sculpted crimson rock-lobsters, king prawns, golden
 * citrus wedges, pearlescent open clam shells, blue-black mussels & parsley sprigs.
 */
export function buildGreyharborSeafoodPaellaPan(ctx = {}) {
  const id = 'cul_greyharbor_seafood_paella_pan';
  const g = makeCulinaryGrid(108, 30, 86, [
    'brass', 'iron', 'forged_metal', 'glaze', 'plaster',
    'foliage', 'ashlar', 'tile', 'endgrain', 'fabric',
  ]);
  const P = makeCulinaryPalettes();

  const cx = 54;
  const cz = 43;

  // 1. Wide hammered-copper skillet (canonically 'brass') with flat grounded foot y=0..1
  drawCapEllipse(g, cx, 0, cz, 33, 30, P.copperDark, 'brass');
  drawCapEllipse(g, cx, 1, cz, 34, 31, P.copperDark, 'brass');
  // Splayed hammered bowl rising from y=2 to y=11
  for (let y = 2; y <= 11; y += 1) {
    const t = (y - 2) / 9;
    const rx = 34 + t * 5.2;
    const rz = 31 + t * 5.0;
    const isBottom = y <= 5;
    for (let z = 4; z <= 82; z += 1) {
      for (let x = 8; x <= 100; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        if (d > 1.02) continue;
        if (!isBottom && d < 0.88) continue;
        const col = y >= 10 ? P.brassBright : (y <= 3 ? P.copperDark : P.copper);
        setSafe(g, x, y, z, col, 'brass');
      }
    }
  }
  // Rolled raised copper-brass outer rim lip at y = 11..12
  for (let a = 0; a < 180; a += 1) {
    const th = (a / 180) * Math.PI * 2;
    const px = cx + Math.cos(th) * 39.2;
    const pz = cz + Math.sin(th) * 36.2;
    drawEllipsoid(g, px, 11.4, pz, 1.4, 1.1, 1.4, a % 4 === 0 ? P.copperBright : P.brassBright, 'brass');
  }

  // 2. Twin curved brass loop handles with iron flange plates & brass rivets
  for (const s of [-1, 1]) {
    const X = (dx) => cx + s * dx;
    drawBeam(g, [X(38), 9, cz - 10], [X(45), 12, cz - 11], 1.7, 1.5, P.brassBright, 'brass');
    drawBeam(g, [X(45), 12, cz - 11], [X(48), 13, cz], 1.6, 1.6, P.brass, 'brass', { bendX: s * 1.5 });
    drawBeam(g, [X(48), 13, cz], [X(45), 12, cz + 11], 1.6, 1.5, P.brass, 'brass');
    drawBeam(g, [X(45), 12, cz + 11], [X(38), 9, cz + 10], 1.5, 1.7, P.brassBright, 'brass');
    // Iron mounting flanges & proud hammered brass rivets
    for (const dz of [-10, 10]) {
      fillBox(g, X(37), 7, cz + dz - 2, X(39), 11, cz + dz + 2, P.iron, 'iron');
      setSafe(g, X(40), 9, cz + dz, P.brassBright, 'brass');
      setSafe(g, X(40), 10, cz + dz, P.brassBright, 'brass');
    }
  }

  // 3. Vibrant saffron rice mound & crispy toasted socarrat rim
  for (let z = 10; z <= 76; z += 1) {
    for (let x = 16; x <= 92; x += 1) {
      const dx = (x - cx) / 35.0;
      const dz = (z - cz) / 32.0;
      const d = Math.hypot(dx, dz);
      if (d > 0.99) continue;
      const riceTop = 10 + Math.round((1 - d * d) * 2.3 + Math.sin(x * 0.45) * 0.4 + Math.cos(z * 0.5) * 0.4);
      const isEdge = d > 0.87;
      for (let y = 6; y <= riceTop; y += 1) {
        setSafe(g, x, y, z, isEdge ? P.socarrat : P.saffronRice, 'glaze');
      }
    }
  }

  // 4. Two heroic sculpted crimson rock-lobsters resting proud on the saffron bed
  function drawRockLobster(lx, lz, yawDeg, flip = 1) {
    const yaw = (yawDeg * Math.PI) / 180;
    const fx = Math.cos(yaw);
    const fz = Math.sin(yaw);
    const rx = -fz * flip;
    const rz = fx * flip;
    const pt = (along, side, h) => [
      lx + fx * along + rx * side,
      h,
      lz + fz * along + rz * side,
    ];
    // Segmented arched crimson carapace & banded abdomen
    const segs = [
      [-11, 13.0, 2.8, 2.3, 4.0],
      [-7, 14.0, 3.2, 2.6, 4.8],
      [-3, 14.8, 3.6, 3.0, 5.2],
      [2, 15.6, 4.4, 3.6, 5.8], // Thorax front
      [7, 15.0, 4.2, 3.2, 5.0],
      [11, 14.2, 3.4, 2.6, 3.6], // Head/rostrum
    ];
    segs.forEach(([along, h, ra, rh, rs], idx) => {
      const [px, py, pz] = pt(along, 0, h);
      const col = idx % 2 === 0 ? P.lobsterShell : P.lobsterHighlight;
      drawEllipsoid(g, px, py, pz, ra, rh, rs, col, 'glaze');
      // Dorsal cream-orange carapace stripe
      const [hx, hy, hz] = pt(along, 0, h + rh - 0.5);
      drawEllipsoid(g, hx, hy, hz, 1.4, 0.9, 1.4, P.lobsterHighlight, 'glaze');
    });
    // Fanned scalloped tail fluke
    for (const sOff of [-3.5, -1.7, 0, 1.7, 3.5]) {
      const [tx, ty, tz] = pt(-15.5, sOff, 12.6);
      drawEllipsoid(g, tx, ty, tz, 2.6, 1.0, 1.8, P.lobsterDark, 'glaze');
    }
    // Jointed front claws & chelae
    for (const sideSign of [-1, 1]) {
      const p0 = pt(9, sideSign * 3.8, 14.0);
      const p1 = pt(15, sideSign * 6.8, 13.6);
      const p2 = pt(20, sideSign * 5.2, 13.0);
      drawBeam(g, p0, p1, 1.3, 1.2, P.lobsterDark, 'glaze');
      drawBeam(g, p1, p2, 1.2, 1.5, P.lobsterShell, 'glaze');
      drawEllipsoid(g, p2[0], p2[1], p2[2], 2.5, 1.7, 2.1, P.lobsterHighlight, 'glaze');
    }
    // Beady dark iron eyes & sturdy curved swept-back coral antennae (survive LOD1!)
    for (const sideSign of [-1, 1]) {
      const [ex, ey, ez] = pt(13.2, sideSign * 2.1, 15.8);
      setSafe(g, ex, ey, ez, P.iron, 'iron');
      setSafe(g, ex, ey + 1, ez, P.iron, 'iron');
      const a0 = pt(13.0, sideSign * 2.0, 15.2);
      const a1 = pt(17.5, sideSign * 4.8, 17.5);
      const a2 = pt(11.5, sideSign * 7.8, 19.0);
      drawBeam(g, a0, a1, 1.15, 1.05, P.lobsterHighlight, 'glaze');
      drawBeam(g, a1, a2, 1.05, 0.95, P.prawnCoral, 'glaze');
    }
  }
  drawRockLobster(42, 34, -22, 1);
  drawRockLobster(64, 52, 154, -1);

  // 5. Golden-pink curled king prawns tucked between lobsters
  const prawns = [
    [66, 26, 0.4],
    [35, 52, 2.2],
    [52, 20, -1.0],
    [48, 62, 1.7],
  ];
  for (const [px, pz, rot] of prawns) {
    for (let i = 0; i <= 8; i += 1) {
      const a = rot + (i / 8) * Math.PI * 1.25;
      const sx = px + Math.cos(a) * 4.5;
      const sz = pz + Math.sin(a) * 4.5;
      const r = 2.0 - i * 0.1;
      drawEllipsoid(g, sx, 13.0, sz, r, 1.4, r, i % 2 === 0 ? P.prawnCoral : P.lobsterHighlight, 'glaze');
    }
  }

  // 6. Pearlescent open clam shells with plump coral meat
  const clams = [
    [29, 32, 0.2],
    [76, 36, 2.4],
    [31, 61, 1.1],
    [74, 60, -0.7],
    [61, 21, -2.0],
    [40, 22, 0.9],
  ];
  for (const [clx, clz, yaw] of clams) {
    const fx = Math.cos(yaw);
    const fz = Math.sin(yaw);
    // Lower shell cradling coral meat
    drawEllipsoid(g, clx, 12.2, clz, 4.4, 1.6, 3.9, P.pearlShell, 'ashlar');
    drawEllipsoid(g, clx, 13.2, clz, 2.5, 1.3, 2.2, P.clamMeat, 'glaze');
    // Hinged upper scalloped pearl shell tilted open
    const ux = clx - fx * 2.5;
    const uz = clz - fz * 2.5;
    drawEllipsoid(g, ux, 15.6, uz, 4.0, 2.8, 1.8, P.pearlLip, 'plaster');
    drawEllipsoid(g, ux, 15.8, uz, 3.2, 2.2, 1.4, P.pearlShell, 'ashlar');
  }

  // 7. Glossy blue-black coastal mussel shells arranged radially along perimeter
  const mussels = [
    [26, 46, 0.1], [81, 46, 3.0], [56, 67, 1.5], [24, 24, -0.6], [79, 25, 2.2],
  ];
  for (const [mx, mz, yaw] of mussels) {
    const fx = Math.cos(yaw);
    const fz = Math.sin(yaw);
    drawEllipsoid(g, mx, 12.8, mz, 3.6, 1.8, 2.4, P.musselBlue, 'glaze');
    drawEllipsoid(g, mx - fx * 1.4, 14.5, mz - fz * 1.4, 2.8, 1.6, 2.0, P.musselBlue, 'tile');
    drawEllipsoid(g, mx + fx * 0.6, 13.4, mz + fz * 0.6, 1.5, 1.0, 1.2, P.clamMeat, 'glaze');
  }

  // 8. Four bright golden citrus/lemon wedges with crisp pith & juicy segments
  const lemons = [
    [22, 40],
    [83, 39],
    [52, 16],
    [54, 68],
  ];
  for (const [lx, lz] of lemons) {
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const d = Math.hypot(dx, dy - 1.5, dz * 1.5);
          if (d > 4.2 || dy < 0) continue;
          const mat = d > 3.2 ? 'glaze' : (d > 2.5 ? 'plaster' : 'glaze');
          const col = d > 3.2 ? P.lemonPeel : (d > 2.5 ? P.lemonPith : P.lemonPulp);
          setSafe(g, lx + dx, 12 + dy, lz + dz, col, mat);
        }
      }
    }
  }

  // 9. Charred crimson bell pepper strips & fresh chopped parsley sprigs
  drawBeam(g, [34, 12.5, 42], [46, 13.0, 48], 1.1, 0.9, P.pepperRed, 'glaze');
  drawBeam(g, [60, 12.5, 36], [70, 13.0, 29], 1.1, 0.9, P.pepperRed, 'glaze');
  drawBeam(g, [50, 12.5, 52], [60, 13.0, 62], 1.1, 0.9, P.pepperRed, 'glaze');

  drawHerbSprig(g, 52, 14, 38, 1, 0, P, 7);
  drawHerbSprig(g, 38, 13, 47, -1, 1, P, 6);
  drawHerbSprig(g, 69, 13, 44, 0, -1, P, 6);
  drawHerbSprig(g, 46, 13, 25, 1, 1, P, 6);

  // Clean rounded woven coastal runner tucked neatly beneath the copper pan base (no protruding L-tab!)
  drawCapEllipse(g, cx, 0, cz, 35.5, 32.5, P.indigoCloth, 'fabric');
  drawRing(g, cx, 0, cz, 36.2, 33.8, P.linenCream, 'fabric');
  // Keep outer copper skillet silhouette pure and unmistakable!

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `cul_steppe_nomad_tea_and_dumpling_tray` (~0.88m x 0.44m x 0.84m)
 * Embossed circular brass Steppe tray with inlaid turquoise & lapis sunburst medallion,
 * tall ornate copper samovar teapot with spigot & dome finial, bamboo steamer basket
 * heaped with plump cream pleated dumplings, four painted turquoise tea-bowls,
 * chopsticks on rest & embroidered crimson-gold silk cloth corner.
 */
export function buildSteppeNomadTeaAndDumplingTray(ctx = {}) {
  const id = 'cul_steppe_nomad_tea_and_dumpling_tray';
  const g = makeCulinaryGrid(96, 48, 92, [
    'brass', 'endgrain', 'timber', 'glaze', 'plaster',
    'foliage', 'silk', 'fabric', 'iron', 'thatch',
  ]);
  const P = makeCulinaryPalettes();

  const cx = 48;
  const cz = 46;

  // 1. Embossed circular brass Steppe tray (grounded foot ring y=0..1, plate y=2..3, rim y=3..6)
  drawRing(g, cx, 0, cz, 37, 31, P.brassDark, 'brass');
  drawCap(g, cx, 1, cz, 38, P.brassDark, 'brass');
  for (let z = 4; z <= 88; z += 1) {
    for (let x = 6; x <= 90; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d > 40.5) continue;
      // Engraved geometric sunburst medallion in turquoise & lapis glaze on the tray floor
      const ang = Math.atan2(dz, dx);
      const star = Math.abs(Math.sin(ang * 8));
      const isTurqRing = (d > 27 && d < 30.5) || (d > 11 && d < 14 && star > 0.45);
      const isLapis = d > 31 && d < 33.8;
      if (isTurqRing) {
        setSafe(g, x, 2, z, P.brass, 'brass');
        setSafe(g, x, 3, z, P.turquoiseGlaze, 'glaze');
      } else if (isLapis) {
        setSafe(g, x, 2, z, P.brass, 'brass');
        setSafe(g, x, 3, z, P.lapisInlay, 'glaze');
      } else if (d <= 36.5) {
        setSafe(g, x, 2, z, P.brass, 'brass');
        setSafe(g, x, 3, z, d < 8 ? P.brassBright : P.brass, 'brass');
      }
      // Scalloped upturned embossed brass wall rim
      if (d >= 36.5 && d <= 40.5) {
        const scallop = Math.round(0.6 * Math.sin(ang * 16));
        for (let y = 2; y <= 6 + Math.max(0, scallop); y += 1) {
          setSafe(g, x, y, z, y >= 6 ? P.brassBright : (d < 38 ? P.brassDark : P.brass), 'brass');
        }
      }
    }
  }
  // Twin ornate braided brass side handles
  for (const s of [-1, 1]) {
    const X = (dx) => cx + s * dx;
    drawBeam(g, [X(39), 5, cz - 10], [X(44), 7, cz - 9], 1.4, 1.3, P.brassBright, 'brass');
    drawBeam(g, [X(44), 7, cz - 9], [X(44), 7, cz + 9], 1.3, 1.3, P.brass, 'brass');
    drawBeam(g, [X(44), 7, cz + 9], [X(39), 5, cz + 10], 1.3, 1.4, P.brassBright, 'brass');
  }

  // 2. Crimson & gold silk tea mat tucked beneath the steamer & tea bowls
  for (let z = 14; z <= 72; z += 1) {
    for (let x = 22; x <= 74; x += 1) {
      if (Math.hypot(x - cx, z - cz) > 34) continue;
      const isTrim = Math.abs(x - 48) === 24 || z === 18 || z === 68;
      if (z >= 48 || x >= 50) {
        setSafe(g, x, 4, z, isTrim ? P.goldSilk : P.crimsonCloth, 'silk');
      }
    }
  }

  // 3. Tall ornate copper samovar teapot (hero silhouette rising to y=43 -> ~0.43m!)
  const scx = 32;
  const scz = 33;
  // Stepped octagonal brass pedestal base (y = 4..10)
  fillBox(g, scx - 8, 4, scz - 8, scx + 8, 5, scz + 8, P.brassDark, 'brass');
  drawCap(g, scx, 6, scz, 7.2, P.brass, 'brass');
  drawCap(g, scx, 7, scz, 5.2, P.brassBright, 'brass');
  drawCap(g, scx, 8, scz, 3.8, P.brass, 'brass');
  drawCap(g, scx, 9, scz, 4.6, P.brassBright, 'brass');
  drawCap(g, scx, 10, scz, 6.2, P.copperDark, 'brass');
  // Bulbous fluted hammered-copper urn belly (y = 11..29)
  const urnProfile = [
    [11, 7.6], [12, 8.8], [13, 9.6], [14, 10.2], [15, 10.7],
    [16, 11.0], [17, 11.2], [18, 11.2], [19, 11.1], [20, 10.8],
    [21, 10.3], [22, 9.7], [23, 8.9], [24, 8.1], [25, 7.5],
    [26, 7.2], [27, 7.6], [28, 8.4], [29, 7.6],
  ];
  for (const [y, r] of urnProfile) {
    const isBand = y === 17 || y === 18 || y === 26;
    const isRim = y === 28 || y === 27;
    drawCap(
      g, scx, y, scz, r,
      isBand ? P.turquoiseGlaze : (isRim ? P.brassBright : (y < 14 ? P.copperDark : P.copper)),
      isBand ? 'glaze' : 'brass'
    );
  }
  // Ornate brass side scroll handles with dark walnut grip sleeves
  for (const s of [-1, 1]) {
    drawBeam(g, [scx + s * 10, 23, scz], [scx + s * 15, 22, scz], 1.1, 1.0, P.brassBright, 'brass');
    drawBeam(g, [scx + s * 15, 22, scz], [scx + s * 16, 16, scz], 1.2, 1.2, P.walnutXY, 'timber');
    drawBeam(g, [scx + s * 16, 16, scz], [scx + s * 10, 14, scz], 1.1, 1.1, P.brassBright, 'brass');
  }
  // Front brass spigot tap pointing forward (+Z)
  drawBeam(g, [scx, 15, scz + 10], [scx, 15, scz + 16], 1.4, 1.1, P.brassBright, 'brass');
  drawBeam(g, [scx, 15, scz + 16], [scx, 12, scz + 16], 1.0, 0.85, P.brass, 'brass');
  fillBox(g, scx - 2, 16, scz + 13, scx + 2, 17, scz + 14, P.turquoiseGlaze, 'glaze');
  // Crown chimney collar, domed copper lid & lotus finial (y = 30..43)
  drawCap(g, scx, 30, scz, 5.8, P.brass, 'brass');
  drawCap(g, scx, 31, scz, 4.6, P.brassBright, 'brass');
  drawCap(g, scx, 32, scz, 5.6, P.copperBright, 'brass');
  drawCap(g, scx, 33, scz, 6.2, P.copper, 'brass');
  drawCap(g, scx, 34, scz, 5.4, P.copperBright, 'brass');
  drawCap(g, scx, 35, scz, 4.4, P.copper, 'brass');
  drawCap(g, scx, 36, scz, 3.0, P.brassBright, 'brass');
  drawCap(g, scx, 37, scz, 2.2, P.turquoiseGlaze, 'glaze');
  drawCap(g, scx, 38, scz, 2.5, P.brassBright, 'brass');
  drawCap(g, scx, 39, scz, 1.8, P.brass, 'brass');
  drawCap(g, scx, 40, scz, 1.3, P.brassBright, 'brass');
  fillBox(g, scx - 1, 41, scz - 1, scx + 1, 42, scz + 1, P.turquoiseGlaze, 'glaze');
  fillBox(g, scx, 43, scz, scx, 43, scz, P.brassBright, 'brass');

  // 4. Woven bamboo steamer basket heaped with 7 plump cream pleated dumplings (right-rear)
  const bcx = 64;
  const bcz = 36;
  drawCap(g, bcx, 5, bcz, 14.5, P.bambooDark, 'endgrain');
  drawCap(g, bcx, 6, bcz, 14.5, P.bambooRim, 'endgrain');
  // Slatted steamer basket walls (y = 7..17)
  for (let y = 7; y <= 16; y += 1) {
    const isHoop = y === 8 || y === 15 || y === 16;
    drawRing(g, bcx, y, bcz, 14.8, 12.6, isHoop ? P.bambooDark : P.bambooWall, isHoop ? 'endgrain' : 'thatch');
  }
  // Parchment cloth liner disc supporting dumplings inside basket
  drawCap(g, bcx, 12, bcz, 12.5, P.linenCream, 'fabric');
  // 7 plump cream pleated dumplings with folded crown knots & chili/scallion dots!
  const dumplings = [
    [bcx, bcz],
    [bcx + 7.2, bcz],
    [bcx - 7.2, bcz],
    [bcx + 3.6, bcz + 6.4],
    [bcx - 3.6, bcz + 6.4],
    [bcx + 3.6, bcz - 6.4],
    [bcx - 3.6, bcz - 6.4],
  ];
  for (const [dx, dz] of dumplings) {
    drawEllipsoid(g, dx, 14.6, dz, 3.8, 3.2, 3.8, P.dumplingCream, 'plaster');
    // Subtle pleated spiral crown ridges
    drawCap(g, dx, 17.5, dz, 2.0, P.dumplingPleat, 'plaster');
    drawCap(g, dx, 18.2, dz, 1.1, P.dumplingCream, 'plaster');
    setSafe(g, dx + 1, 18, dz, P.herbBright, 'foliage');
    setSafe(g, dx - 1, 17.5, dz + 1, P.chiliDot, 'glaze');
  }
  // Full round woven bamboo lid leaning smoothly against the rear-right of the steamer basket!
  const lidCx = bcx + 12.0;
  const lidCy = 17.0;
  const lidCz = bcz - 10.5;
  // Tilted ~62 degrees facing front-left toward viewer so full circle & cross-weave read crisply
  for (let u = -11; u <= 11; u += 1) {
    for (let v = -11; v <= 11; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 11.4) continue;
      // Local lid plane tilted around (-0.65, 0, -0.75) axis
      const lx = Math.round(lidCx + u * 0.72 + v * 0.25);
      const ly = Math.round(lidCy + v * 0.86);
      const lz = Math.round(lidCz + u * 0.56 - v * 0.34);
      const isRim = r > 9.3;
      const col = isRim ? P.bambooDark : P.bambooLid;
      const mat = isRim ? 'endgrain' : 'thatch';
      for (let dz = 0; dz <= 1; dz += 1) {
        setSafe(g, lx, ly, lz + dz, col, mat);
        setSafe(g, lx, ly - 1, lz + dz, col, mat);
        setSafe(g, lx + 1, ly, lz + dz, col, mat);
      }
    }
  }
  // Curved woven bridge handle across center of lid face + solid rest strut into tray rim
  drawBeam(g, [lidCx - 3, lidCy + 1, lidCz + 2], [lidCx + 3, lidCy + 1, lidCz - 1], 1.4, 1.4, P.bambooDark, 'endgrain', { bendZ: 1.5, bendY: 1.0 });
  drawBeam(g, [bcx + 10, 6, bcz - 9], [lidCx, 10, lidCz + 1], 2.0, 1.8, P.bambooRim, 'endgrain');
  drawBeam(g, [bcx + 8, 12, bcz - 8], [lidCx - 2, 13, lidCz + 1], 1.6, 1.4, P.bambooDark, 'endgrain');

  // 5. Four painted turquoise Steppe tea-bowls filled with amber-jade tea (front arc)
  function drawTeaBowl(tx, tz) {
    drawCap(g, tx, 4, tz, 4.2, P.linenCream, 'glaze');
    drawCap(g, tx, 5, tz, 4.8, P.turquoiseDark, 'glaze');
    for (let dy = 0; dy <= 5; dy += 1) {
      const r = 4.8 + dy * 0.52;
      drawRing(g, tx, 5 + dy, tz, r, r - 1.25, dy === 5 ? P.brassBright : (dy === 3 ? P.lapisInlay : P.turquoiseGlaze), dy === 5 ? 'brass' : 'glaze');
    }
    // Warm amber-jade steeped tea surface (glaze, zero static water!)
    drawCap(g, tx, 8, tz, 5.1, P.teaJade, 'glaze');
    drawCap(g, tx, 9, tz, 5.3, P.teaJade, 'glaze');
    setSafe(g, tx, 9, tz, P.herbBright, 'foliage');
  }
  drawTeaBowl(27, 60);
  drawTeaBowl(42, 69);
  drawTeaBowl(58, 67);
  drawTeaBowl(71, 56);

  // 6. Small chili-soy dipping saucer & bamboo chopsticks resting beside dumplings
  drawCap(g, 52, 4, 52, 4.0, P.linenCream, 'glaze');
  drawRing(g, 52, 5, 52, 4.4, 3.0, P.turquoiseGlaze, 'glaze');
  drawCap(g, 52, 5, 52, 2.9, P.chiliDot, 'glaze');
  // Bamboo chopsticks resting across ceramic pillow
  fillBox(g, 42, 4, 55, 45, 5, 57, P.turquoiseDark, 'glaze');
  drawBeam(g, [38, 5.5, 55], [56, 5.0, 58], 0.65, 0.55, P.bambooRim, 'endgrain');
  drawBeam(g, [38, 5.5, 57], [56, 5.0, 60], 0.65, 0.55, P.bambooDark, 'endgrain');

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const FEASTS_A_BUILDERS = Object.freeze({
  cul_hunter_roast_boar_feast_platter: buildHunterRoastBoarFeastPlatter,
  cul_greyharbor_seafood_paella_pan: buildGreyharborSeafoodPaellaPan,
  cul_steppe_nomad_tea_and_dumpling_tray: buildSteppeNomadTeaAndDumplingTray,
});
