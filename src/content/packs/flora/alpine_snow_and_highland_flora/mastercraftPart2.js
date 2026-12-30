/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-03):
 * Part 2 / 2 V3 rework for `pack_c10_alpine_snow_and_highland_flora` (16 entries -> 32/32 full pack):
 *   - 12 Alpine Snowline Shrubs, Rhododendron, Edelweiss, Heather, Red/Green Mosses, Globeflower,
 *     Snow Lotus, Lingonberry, Creeping Juniper & Coldwind Tussock Grass (`rule.index === 4`, `Y >= 52..64`)
 *   - 4 Glacial Icicle Pillar, Blue-Ice Crevasse, Hot-Spring Steam Pool & Sulfur Mud Spring Landforms
 *     (`rule.index === 4`, `Y >= 68..90`, 100% 6-connected single component)
 *
 * Strict hygiene: zero forbidden IP tokens, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { finish, grid, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './fw_01_crevice_snow_lotus.js';
import * as _atFwMod1 from './fw_01_hotspring_steam_pool.js';

const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * Quantized Directional Alpine Rock, Snow, Ice, Botanical & Geothermal Painters
 * ========================================================================== */

const M = Object.freeze({
  // Snow, hoarfrost, glacier blue-ice & geothermal steam
  snowFresh: paint('plaster', 0xf6faff),
  snowPacked: paint('plaster', 0xd9e6f2),
  frostRime: paint('glaze', 0xc2dcf0),
  steamMist: paint('plaster', 0xe8f3f7),
  icePale: paint('glaze', 0x99daf5),
  iceCyan: paint('glaze', 0x45bce6),
  iceSapphire: paint('glaze', 0x1e6eb0),
  iceAbyss: paint('glaze', 0x134273),

  // Highland granite, basalt, obsidian, shale, humus & volcanic mud
  graniteLight: paint('ashlar', 0x7d8796),
  graniteMid: paint('ashlar', 0x596373),
  basaltDark: paint('ashlar', 0x323842),
  obsidianCrag: paint('ashlar', 0x1e222b),
  weatheredCrag: paint('ashlar', 0x6b5647),
  alpineHumus: paint('thatch', 0x453226),
  travertineCream: paint('plaster', 0xe6dec8),
  warmMudDark: paint('tile', 0x595550),
  warmMudLight: paint('plaster', 0x8c857b),
  sulfurCrust: paint('glaze', 0xf2c922),
  sulfurOchre: paint('thatch', 0xc96e1e),
  hotspringAqua: paint('glaze', 0x38c9d4),
  hotspringDeep: paint('glaze', 0x1c7c94),

  // Woody shrub stems, thorns, tussock grass & mosses
  barkDark: paint('timber', 0x3d2a20),
  barkRusset: paint('timber', 0x633b29),
  thornBronze: paint('timber', 0x594330),
  tussockGold: paint('thatch', 0xd9a838),
  tussockStraw: paint('thatch', 0xbfa05c),
  mossRustRed: paint('thatch', 0xb03a27),
  mossScarlet: paint('thatch', 0xd64531),
  mossAmber: paint('thatch', 0xd98a29),
  mossEmerald: paint('thatch', 0x3d8236),
  mossTenderLime: paint('thatch', 0x7ec43b),
  sageWool: paint('fur', 0x8b9e93),
  sageSilver: paint('fur', 0xc2d1c8),

  // Alpine evergreen leaves, berries & snowline blossoms
  leafDeep: paint('scale', 0x1b4a33),
  leafRhododendron: paint('scale', 0x286940),
  leafLingonRusset: paint('scale', 0x782938),
  juniperBlueGreen: paint('thatch', 0x266359),
  juniperBerryBlue: paint('glaze', 0x475cc9),
  berryCrimson: paint('glaze', 0xd91e2e),
  berryRuby: paint('glaze', 0x9e1422),
  rhodoMagenta: paint('silk', 0xd9468f),
  rhodoViolet: paint('silk', 0x9b4de0),
  rhodoBlush: paint('silk', 0xf7a8cc),
  heatherPurple: paint('thatch', 0x8c38b8),
  heatherPlum: paint('thatch', 0xc2498c),
  edelweissWhite: paint('fur', 0xf5f3eb),
  globeGold: paint('silk', 0xfac819),
  globeOrange: paint('silk', 0xe68a12),
  lotusJadeBract: paint('silk', 0xdaf2dc),
  lotusIvoryBract: paint('silk', 0xf4f7ee),
  lotusVioletCore: paint('thatch', 0x572669),
});

function setV(g, x, y, z, mat, chan = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof mat === 'function' ? mat(ix, iy, iz) : mat, chan);
}

function stampProfileStack(g, cx, cz, profile, color, chan = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.65, r, color, chan);
    }
  }
}

function stampHexSpire(g, x0, y0, z0, dx, dy, dz, steps, rBase, matA, matB, matTip, chan = 1, glowFrom = 1.1) {
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const taper = t < 0.76 ? 1 - t * 0.08 : Math.max(0.14, (1 - t) / 0.24);
    const r = rBase * taper;
    const rc = Math.ceil(r) + 1;
    const mat = t < 0.34 ? matA : t < 0.76 ? matB : matTip;
    const c = t >= glowFrom ? MAT_GLOW : chan;
    for (let oz = -rc; oz <= rc; oz += 1) {
      for (let ox = -rc; ox <= rc; ox += 1) {
        if (Math.max(Math.abs(ox), Math.abs(ox) * 0.5 + Math.abs(oz) * 0.866) <= r + 0.25) {
          setV(g, cx + ox, cy, cz + oz, mat, c);
        }
      }
    }
  }
}

const q4 = (fn) => (x, y, z) => fn((x >> 2) << 2, (y >> 1) << 1, (z >> 2) << 2);

const SNOW_LOTUS_ORIGIN_Y = -0.308; // 14 cells * 0.022m = -0.308m <= -0.25m
const ICICLE_PILLAR_ORIGIN_Y = -0.374; // 11 cells * 0.034m = -0.374m <= -0.30m

function finalizeAlpineV3(id, g, ctx, originY = 0) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 205 && gr > 210 && b > 215) return 'snow';
    if (b > 185 && b > r + 22) return 'ice';
    if (gr > r + 4 && gr > b + 4) return 'foliage';
    if (y > 6 && r > gr + 12 && b < 90 && r < 150) return 'timber';
    if (y <= 14 && r < 100 && gr < 78 && b < 68) return 'soil';
    if (Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    return 'foliage';
  });
  const h = finish(id, g, ctx);
  if (originY !== 0) {
    for (const buf of h.object3D.buffers || []) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
    const shiftedBounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + originY).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + originY).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shiftedBounds;
    h.object3D.bounds = shiftedBounds;
  }
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/**
 * Sculpts a stepped frost-split alpine granite & snowbank crag pedestal rising from `y = 0` to `crestY`,
 * giving highland dwarf shrubs, cushions, and mosses authentic mountain relief (`Y >= 52..62` cells).
 */
function stampSteppedAlpineCragBase(g, cx, cz, rx, rz, crestY = 34, rockMat = M.graniteMid) {
  // Grounded snow-rimmed lower boulder apron (y = 0..14)
  g.ellipsoid(cx, 5, cz, rx, 6.5, rz, (x, y, z) =>
    y > 7 && (x + z) % 5 === 0 ? M.snowPacked(x, y, z) : rockMat(x, y, z)
  );
  // Mid stepped granite terrace (y = 8..24)
  g.ellipsoid(cx - 5, 16, cz - 3, rx * 0.72, 9.5, rz * 0.68, rockMat);
  g.ellipsoid(cx + 8, 13, cz + 5, rx * 0.58, 7.5, rz * 0.56, M.basaltDark);
  // High rear-left wind-scoured granite crag shoulder & snow crest (`y = 18..crestY`)
  g.ellipsoid(cx - 10, Math.round(crestY * 0.72), cz - 8, rx * 0.44, crestY * 0.34, rz * 0.42, M.graniteLight);
  g.ellipsoid(cx - 10, crestY - 1, cz - 8, rx * 0.32, 3.2, rz * 0.3, M.snowFresh);
  // Humus soil pocket in the sheltered foreground saddle
  g.ellipsoid(cx + 3, 16, cz + 3, rx * 0.54, 4.0, rz * 0.52, M.alpineHumus);
}

/* ============================================================================
 * 1. Snow-Dusted Crimson Berry Shrub (`c10_alp_snow_redberry_shrub`)
 * ========================================================================== */
function buildSnowRedberryShrub(id, ctx) {
  const VS = 0.022;
  const g = grid(76, 64, 72, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const cx = 38;
  const cz = 36;
  let _s = 20261222 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const setVLocal = (x, y, z, colorFn, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, colorFn(ix, iy, iz), mat);
  };

  // Valid paint() kinds only; semantic material passed in 5th arg
  const rockDark = paint('ashlar', 0x383f4a);
  const rockMid = paint('ashlar', 0x566070);
  const rockLight = paint('ashlar', 0x76808f);
  const soilDark = paint('timber', 0x3d2d22);
  const soilMid = paint('thatch', 0x543e2d);
  const barkDark = paint('timber', 0x3b291f);
  const barkMid = paint('timber', 0x573b2c);
  const leafDeep = paint('scale', 0x163826);
  const leafMid = paint('scale', 0x225236);
  const leafBright = paint('scale', 0x326b44);
  const leafTip = paint('scale', 0x478252);
  const snowFresh = paint('plaster', 0xf2f7fc);
  const snowShade = paint('plaster', 0xd6e4f2);
  const berryBright = paint('glaze', 0xe62934);
  const berryMid = paint('glaze', 0xc41a26);
  const berryDark = paint('glaze', 0x8c111b);

  // 1. Irregular frost-split rocky alpine mound + soil pockets grounded flush at y=0
  //    (zero concentric dotted circular disc plinth!)
  const rockLobes = [
    [0, 3.2, 0, 14.5, 4.4, 13.0, rockDark],
    [-8.5, 3.8, -5.5, 9.5, 5.2, 8.8, rockMid],
    [9.2, 2.8, 3.5, 8.8, 3.8, 7.6, rockDark],
    [2.5, 2.5, 9.5, 8.2, 3.4, 7.2, rockMid],
    [-6.0, 2.4, 8.0, 7.2, 3.2, 6.8, rockDark],
    [6.5, 3.0, -7.8, 8.4, 4.1, 7.4, rockMid],
    [-11.0, 5.4, -7.2, 6.2, 5.8, 5.8, rockLight],
    [11.8, 2.0, -2.0, 5.5, 2.6, 5.2, rockLight],
    [-1.8, 5.2, -1.5, 9.0, 3.6, 8.4, soilDark],
    [3.8, 4.8, 2.8, 7.5, 3.0, 7.0, soilMid],
  ];
  for (const [ox, oy, oz, rx, ry, rz, col] of rockLobes) {
    g.ellipsoid(cx + ox, oy, cz + oz, rx, ry, rz, col, col === soilDark || col === soilMid ? 'soil' : 'stone');
  }
  // Irregular wind-drifted snow patches resting on the leeward rocky ledges
  g.ellipsoid(cx + 9.0, 6.2, cz - 7.5, 6.8, 1.5, 5.5, snowFresh, 'snow');
  g.ellipsoid(cx - 10.8, 9.5, cz - 7.4, 4.8, 1.3, 4.4, snowFresh, 'snow');
  g.ellipsoid(cx + 12.2, 3.6, cz + 4.5, 4.2, 1.1, 3.8, snowShade, 'snow');
  g.ellipsoid(cx - 7.2, 4.6, cz + 8.8, 4.0, 1.1, 3.5, snowShade, 'snow');

  // 2. Gnarled multi-stem woody framework radiating from the soil pocket
  const branches = [
    [cx + 0, 5, cz + 0, cx - 2, 46, cz - 1, 1.15],
    [cx + 2, 5, cz + 1, cx + 14, 38, cz + 5, 1.0],
    [cx - 2, 5, cz + 2, cx - 15, 36, cz + 7, 1.0],
    [cx + 2, 5, cz - 2, cx + 10, 39, cz - 12, 0.95],
    [cx - 2, 6, cz - 2, cx - 12, 41, cz - 10, 0.95],
    [cx + 1, 5, cz + 3, cx - 3, 28, cz + 16, 0.88],
    [cx + 4, 4, cz + 3, cx + 18, 26, cz + 12, 0.85],
    [cx - 3, 5, cz + 1, cx - 18, 27, cz - 2, 0.85],
    [cx + 3, 5, cz - 1, cx + 17, 29, cz - 5, 0.85],
  ];

  const tuftCenters = [];
  for (let i = 0; i < branches.length; i += 1) {
    const [x0, y0, z0, x1, y1, z1, sc] = branches[i];
    const mx = Math.round((x0 + x1) * 0.5 + (rnd() - 0.5) * 4);
    const my = Math.round((y0 + y1) * 0.52 + (rnd() - 0.5) * 3);
    const mz = Math.round((z0 + z1) * 0.5 + (rnd() - 0.5) * 4);
    strand(g, [[x0, y0, z0], [mx, my, mz], [x1, y1, z1]], i % 2 === 0 ? barkDark : barkMid, 1.3, 'bark');

    // Add 2 sub-twigs per main branch for natural irregular shrub volume
    const subCount = lod1 ? 1 : 2;
    for (let s = 0; s < subCount; s += 1) {
      const sa = rnd() * Math.PI * 2;
      const sx = x1 + Math.cos(sa) * (5 + rnd() * 5);
      const sy = y1 + (rnd() - 0.35) * 9;
      const sz = z1 + Math.sin(sa) * (5 + rnd() * 5);
      strand(g, [[mx, my, mz], [sx, sy, sz]], barkDark, 0.85, 'bark');
      tuftCenters.push([sx, sy, sz, sc * (0.72 + rnd() * 0.25)]);
    }
    tuftCenters.push([mx, my, mz, sc * 0.85]);
    tuftCenters.push([x1, y1, z1, sc]);
  }

  // 3. Irregular layered evergreen twig tufts (NO flat pancake discs!)
  //    Each tuft is built from a cluster of small asymmetric, jagged needle sprays
  const innerCore = [
    [cx, 20, cz, 8.5, 6.2, 8.0],
    [cx - 5, 25, cz - 3, 7.2, 5.5, 6.8],
    [cx + 6, 22, cz + 2, 7.0, 5.0, 6.6],
    [cx + 1, 31, cz - 2, 6.6, 5.0, 6.4],
  ];
  for (const [ix, iy, iz, rx, ry, rz] of innerCore) {
    g.ellipsoid(ix, iy, iz, rx, ry, rz, leafDeep, 'foliage');
  }

  for (let t = 0; t < tuftCenters.length; t += 1) {
    const [tx, ty, tz, sc] = tuftCenters[t];
    const subTufts = lod1 ? 4 : 6;
    for (let k = 0; k < subTufts; k += 1) {
      const ka = (k / subTufts) * Math.PI * 2 + rnd() * 0.9;
      const kd = 1.6 + rnd() * 3.8 * sc;
      const fx = tx + Math.cos(ka) * kd;
      const fy = ty + (rnd() - 0.42) * 5.2 * sc;
      const fz = tz + Math.sin(ka) * kd;
      const rx = (2.6 + rnd() * 2.5) * sc;
      const ry = (1.8 + rnd() * 2.0) * sc;
      const rz = (2.5 + rnd() * 2.4) * sc;
      const col = fy > 34 ? (k % 2 === 0 ? leafTip : leafBright) : fy > 22 ? (k % 2 === 0 ? leafBright : leafMid) : leafDeep;
      g.ellipsoid(fx, fy, fz, rx, ry, rz, col, 'foliage');
    }

    // Small protruding leafy sprig tips breaking up the silhouette organically
    const sprigs = lod1 ? 2 : 4;
    for (let sp = 0; sp < sprigs; sp += 1) {
      const a = rnd() * Math.PI * 2;
      const elev = (rnd() - 0.25) * 0.9;
      const len = 3.2 + rnd() * 3.0;
      for (let st = 0; st <= 6; st += 1) {
        const f = st / 6;
        const px = tx + Math.cos(a) * len * f;
        const py = ty + elev * len * f + (st > 3 ? -0.4 : 0.3);
        const pz = tz + Math.sin(a) * len * f;
        setVLocal(px, py, pz, st > 3 ? leafTip : leafMid, 'foliage');
        if (st < 4) {
          setVLocal(px - Math.sin(a), py, pz + Math.cos(a), leafDeep, 'foliage');
          setVLocal(px + Math.sin(a), py, pz - Math.cos(a), leafMid, 'foliage');
        }
      }
    }
  }

  // 4. Patchy organic snow drifts clinging naturally to upper-exposed evergreen tufts
  const snowPatches = lod1 ? 10 : 18;
  for (let p = 0; p < snowPatches; p += 1) {
    const [tx, ty, tz, sc] = tuftCenters[(p * 2) % tuftCenters.length];
    if (ty < 20) continue;
    const sa = rnd() * Math.PI * 2;
    const sx = tx + Math.cos(sa) * (1.2 + rnd() * 2.8);
    const sz = tz + Math.sin(sa) * (1.2 + rnd() * 2.8);
    const sy = ty + 2.4 * sc + rnd() * 2.4;
    g.ellipsoid(sx, sy, sz, 2.2 + rnd() * 2.1, 0.95 + rnd() * 0.5, 2.0 + rnd() * 1.9, p % 3 === 0 ? snowShade : snowFresh, 'snow');
  }

  // 5. Natural hanging red berry clusters (tight bunches of 3-5 glossy berries, NOT rim rings!)
  const clusterCount = lod1 ? 14 : 24;
  for (let c = 0; c < clusterCount; c += 1) {
    const [tx, ty, tz, sc] = tuftCenters[c % tuftCenters.length];
    const ca = (c * 2.39996) + (rnd() - 0.5) * 0.4;
    const outDist = (4.8 + rnd() * 2.2) * sc;
    const bx0 = tx + Math.cos(ca) * outDist;
    const by0 = ty + (rnd() - 0.42) * 3.6;
    const bz0 = tz + Math.sin(ca) * outDist;
    // Tiny woody twig anchoring cluster to tuft
    strand(g, [[tx, ty, tz], [bx0, by0, bz0]], barkDark, 0.7, 'bark');
    const berries = 3 + (c % 3);
    for (let b = 0; b < berries; b += 1) {
      const ba = (b / berries) * Math.PI * 2 + rnd() * 0.5;
      const ox = Math.cos(ba) * (1.2 + rnd() * 0.9);
      const oy = (rnd() - 0.5) * 1.6;
      const oz = Math.sin(ba) * (1.2 + rnd() * 0.9);
      const col = b === 0 ? berryBright : b % 2 === 0 ? berryMid : berryDark;
      g.ellipsoid(bx0 + ox, by0 + oy, bz0 + oz, 1.32, 1.25, 1.32, col, 'glaze');
    }
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 2. Highland Snow-Edge Rhododendron (`c10_alp_highland_rhododendron`)
 * ========================================================================== */
function buildHighlandRhododendron(id, ctx) {
  const g = grid(82, 64, 78, 0.024);
  const cx = 41;
  const cz = 39;

  stampSteppedAlpineCragBase(g, cx, cz, 35, 32, 30, M.graniteMid);
  g.ellipsoid(cx - 14, 15, cz + 12, 13, 4.0, 11, M.snowPacked);

  // Twisted woody rhododendron stems crowned with thick dark-green leaf whorls & bell-shaped pink/violet flower trusses!
  const trusses = [
    [cx + 1, 52, cz + 1, 10.5, M.rhodoMagenta],
    [cx + 16, 45, cz + 5, 9.5, M.rhodoViolet],
    [cx - 14, 47, cz + 8, 9.5, M.rhodoBlush],
    [cx + 8, 43, cz - 12, 9.0, M.rhodoMagenta],
    [cx - 8, 55, cz - 7, 9.5, M.rhodoViolet],
    [cx + 2, 38, cz + 17, 9.0, M.rhodoMagenta],
    [cx + 20, 35, cz - 6, 8.5, M.rhodoBlush],
    [cx - 19, 36, cz - 4, 8.5, M.rhodoMagenta],
  ];

  for (const [tx, ty, tz, rB, bloomMat] of trusses) {
    strand(
      g,
      [
        [cx + 2, 15, cz + 2],
        [Math.round((cx + tx) * 0.52), Math.round((15 + ty) * 0.52), Math.round((cz + tz) * 0.52)],
        [tx, ty - 3, tz],
      ],
      M.barkRusset,
      2.2
    );
    // Broad leathery oblong evergreen leaf collar beneath each flower dome
    g.ellipsoid(tx, ty - 3, tz, rB * 1.25, 4.2, rB * 1.2, (x, y, z) =>
      y < ty - 3 ? M.leafDeep(x, y, z) : M.leafRhododendron(x, y, z)
    );
    // Multi-bell rhododendron blossom cluster + golden stamen accents!
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2;
      const fx = tx + Math.cos(a) * (rB * 0.45);
      const fz = tz + Math.sin(a) * (rB * 0.45);
      g.ellipsoid(fx, ty + 1.5, fz, 4.2, 3.6, 4.2, k % 3 === 0 ? M.rhodoBlush : bloomMat);
    }
    g.ellipsoid(tx, ty + 3.5, tz, 4.5, 3.2, 4.5, bloomMat);
    g.ellipsoid(tx, ty + 5.5, tz, 2.2, 1.8, 2.2, M.globeGold);
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 175 && gr > 185 && b > 195 && b >= r) return 'snow_frost';
    if (y > 26 && ((r > gr + 20 && r > 130 && (b > 90 || r > 175)) || (r > 190 && gr > 155 && b < 80))) return 'petal_blossom';
    if (gr > r + 6 && gr > b + 4) return y <= 5 ? 'moss_tuft' : 'foliage_leaf';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (y <= 18 && r < 82 && gr < 64 && r > gr + 6) return 'soil';
    return 'bark_rough';
  });
  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 3. Crag-Crest Woolly Edelweiss Tuft (`c10_alp_edelweiss_tuft`) — Y >= 56!
 * ========================================================================== */
function buildEdelweissTuft(id, ctx) {
  const g = grid(76, 62, 72, 0.022);
  const cx = 38;
  const cz = 36;

  // High stepped frost-cracked grey granite crag ledges (`y = 0..36`)
  stampSteppedAlpineCragBase(g, cx, cz, 32, 30, 36, M.graniteMid);

  // Silvery-woolly basal leaf rosettes gripping both upper & mid rock shelves
  for (const [rx, ry, rz] of [
    [cx - 8, 33, cz - 6],
    [cx + 5, 19, cz + 4],
  ]) {
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      strand(
        g,
        [
          [rx, ry, rz],
          [rx + Math.cos(a) * 11, ry + 4, rz + Math.sin(a) * 10],
          [rx + Math.cos(a) * 17, ry + 1, rz + Math.sin(a) * 16],
        ],
        i % 2 === 0 ? M.sageSilver : M.sageWool,
        1.5
      );
    }
  }

  // 8 woolly silver stems crowned with star-shaped white-felt edelweiss bract heads & yellow florets (y up to 58!)
  const stars = [
    [cx - 8, 33, cz - 6, 56, 10.0],
    [cx - 15, 31, cz + 1, 51, 8.5],
    [cx - 1, 30, cz - 12, 50, 8.5],
    [cx + 5, 19, cz + 4, 46, 9.5],
    [cx + 15, 18, cz + 7, 41, 8.2],
    [cx - 4, 18, cz + 12, 40, 8.2],
    [cx + 12, 17, cz - 6, 38, 7.8],
    [cx + 5, 17, cz + 16, 36, 7.5],
  ];
  for (const [bx, by, bz, topY, rayLen] of stars) {
    strand(g, [[bx, by - 2, bz], [bx + 1, Math.round((by + topY) * 0.52), bz], [bx, topY, bz]], M.sageSilver, 1.5);
    for (let k = 0; k < 9; k += 1) {
      const a = (k / 9) * Math.PI * 2 + bx * 0.15;
      const rL = k % 2 === 0 ? rayLen : rayLen * 0.76;
      strand(g, [[bx, topY, bz], [bx + Math.cos(a) * rL, topY - 1, bz + Math.sin(a) * rL]], M.edelweissWhite, 1.5);
    }
    g.ellipsoid(bx, topY + 1.5, bz, 3.0, 2.0, 3.0, M.globeGold);
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 4. Permafrost Violet Heather Cushion (`c10_alp_tundra_purple_heather`) — Y >= 54!
 * ========================================================================== */
function buildTundraPurpleHeather(id, ctx) {
  const g = grid(84, 60, 78, 0.024);
  const cx = 42;
  const cz = 39;

  // Frost-heaved tundra boulder & gravel slope rising to y = 38
  stampSteppedAlpineCragBase(g, cx, cz, 36, 33, 38, M.weatheredCrag);

  // Interlocking cushions of evergreen tundra heather & feathery violet-crimson flower spikes reaching y = 56!
  const cushions = [
    [cx - 9, 34, cz - 7, 13, 18],
    [cx + 6, 20, cz + 3, 17, 19],
    [cx - 12, 18, cz + 11, 14, 17],
    [cx + 17, 16, cz - 8, 13, 16],
    [cx + 12, 15, cz + 15, 13, 15],
  ];

  for (const [mx, my, mz, rad, spikeH] of cushions) {
    g.ellipsoid(mx, my, mz, rad, 5.2, rad * 0.92, (x, y, z) =>
      y < my ? M.leafDeep(x, y, z) : (x + z) % 5 === 0 ? M.frostRime(x, y, z) : M.heatherPurple(x, y, z)
    );
    // Dense upright racemes of violet-plum heather bells dusted with frost tips
    for (let sx = -rad + 4; sx <= rad - 4; sx += 5) {
      for (let sz = -rad + 4; sz <= rad - 4; sz += 5) {
        if (Math.hypot(sx, sz) > rad * 0.78) continue;
        const h = spikeH - Math.round((Math.hypot(sx, sz) / rad) * 6);
        const hMat = (sx + sz) % 2 === 0 ? M.heatherPurple : M.heatherPlum;
        strand(g, [[mx + sx, my + 2, mz + sz], [mx + sx + 1, my + h, mz + sz]], hMat, 1.3);
        setV(g, mx + sx + 1, my + h + 1, mz + sz, M.snowFresh);
      }
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 5. Highland Rust-Moss Permafrost Mat (`c10_alp_highland_red_moss_meadow`) — Y >= 54!
 * ========================================================================== */
function buildHighlandRedMossMeadow(id, ctx) {
  const g = grid(86, 58, 80, 0.025);
  const cx = 43;
  const cz = 40;

  // Three-stepped snowmelt granite brook-stone terrace (`y = 0..42`) + trickling icy meltwater rill!
  stampSteppedAlpineCragBase(g, cx, cz, 37, 34, 42, M.graniteMid);
  strand(g, [[cx - 9, 39, cz - 6], [cx + 2, 23, cz + 3], [cx + 16, 11, cz + 16]], M.icePale, 2.6, MAT_GLOW);

  // Pillowy hummocks of crimson-scarlet, rust-amber & emerald sphagnum peat-moss across all 3 rock steps!
  const hummocks = [
    [cx - 10, 41, cz - 8, 12, M.mossScarlet],
    [cx + 3, 27, cz - 7, 14, M.mossRustRed],
    [cx - 14, 24, cz + 7, 14, M.mossAmber],
    [cx + 6, 19, cz + 6, 17, M.mossScarlet],
    [cx + 20, 14, cz - 7, 13, M.mossEmerald],
    [cx - 8, 14, cz + 18, 14, M.mossRustRed],
    [cx + 16, 13, cz + 18, 13, M.mossTenderLime],
  ];

  for (const [hx, hy, hz, hr, topMat] of hummocks) {
    g.ellipsoid(hx, hy, hz, hr, 4.8, hr * 0.9, (x, y, z) =>
      y < hy - 1 ? M.mossEmerald(x, y, z) : topMat(x, y, z)
    );
    // Delicate golden-ochre sporophyte stalks & crimson spore heads rising up to y = 55!
    for (const [ox, oz] of [
      [-3, -2],
      [3, 2],
      [0, -4],
    ]) {
      strand(g, [[hx + ox, hy + 3, hz + oz], [hx + ox, hy + 12, hz + oz]], M.mossAmber, 0.9);
      g.ellipsoid(hx + ox, hy + 13, hz + oz, 1.6, 2.0, 1.6, M.berryCrimson);
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 6. Wind-Packed Hardy Thorn Scrub (`c10_alp_hardy_thorn_scrub`)
 * ========================================================================== */
function buildHardyThornScrub(id, ctx) {
  const g = grid(84, 62, 76, 0.024);
  const cx = 38;
  const cz = 38;

  let _s = 2194810375 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // 1. Irregular natural rocky alpine crag & humus scree base (ZERO concentric dotted circular plinth!)
  const rocks = [
    [cx - 10, 4, cz + 6, 13, 6.2, 11, M.basaltDark],
    [cx + 6, 3.5, cz - 8, 12, 5.5, 10, M.graniteMid],
    [cx - 3, 5.2, cz - 4, 14, 7.5, 12, M.weatheredCrag],
    [cx + 12, 3.0, cz + 8, 9.5, 4.4, 8.5, M.graniteLight],
    [cx - 16, 2.8, cz - 6, 8.5, 4.0, 8.0, M.graniteMid],
    [cx + 2, 2.6, cz + 14, 9.0, 3.8, 7.8, M.basaltDark],
  ];
  for (const [rx, ry, rz, sx, sy, sz, mat] of rocks) {
    g.ellipsoid(rx, ry, rz, sx, sy, sz, mat, 'stone');
  }
  // Dark alpine humus soil pockets between the boulders (seated flush at y = 0)
  g.ellipsoid(cx - 1, 3.5, cz + 1, 13, 4.8, 12, M.alpineHumus, 'soil');
  g.ellipsoid(cx + 8, 2.0, cz + 1, 9, 2.8, 8, M.alpineHumus, 'soil');
  // Subtle wind-drifted snow pockets tucked against the leeward rock ledges
  g.ellipsoid(cx - 12, 9.5, cz + 5, 7.5, 1.8, 6.2, M.snowPacked, 'snow');
  g.ellipsoid(cx + 6, 8.2, cz - 8, 6.8, 1.6, 5.5, M.snowFresh, 'snow');

  // 2. Gnarled wind-sheared thorny trunks & irregular volumetric branch clusters (ZERO flat pancake discs!)
  const branchSpecs = [
    { ang: 0.12, reach: 20, h: 42 },
    { ang: 0.68, reach: 23, h: 38 },
    { ang: 1.28, reach: 17, h: 48 },
    { ang: 1.92, reach: 18, h: 35 },
    { ang: 2.55, reach: 15, h: 41 },
    { ang: 3.18, reach: 13, h: 32 },
    { ang: 3.82, reach: 16, h: 43 },
    { ang: 4.48, reach: 19, h: 47 },
    { ang: 5.12, reach: 22, h: 39 },
    { ang: 5.72, reach: 21, h: 45 },
  ];

  const twigNodes = [];
  for (let i = 0; i < branchSpecs.length; i++) {
    const b = branchSpecs[i];
    const ca = Math.cos(b.ang);
    const sa = Math.sin(b.ang);
    const x0 = cx + ca * 5;
    const z0 = cz + sa * 5;
    const x1 = cx + 5 + ca * (b.reach * 0.5);
    const y1 = 19 + (i % 3) * 3;
    const z1 = cz + sa * (b.reach * 0.5);
    const x2 = cx + 11 + ca * b.reach;
    const y2 = b.h;
    const z2 = cz + sa * b.reach;

    // Crooked woody main stem leaning downwind (+X)
    strand(g, [[x0, 7, z0], [x1, y1, z1], [x2, y2, z2]], M.thornBronze, 1.95, 'bark');

    // Forked secondary thorny sub-branches radiating unevenly
    for (let f = 0; f < 2; f++) {
      const fa = b.ang + (f === 0 ? -0.58 : 0.62) + (rnd() - 0.5) * 0.25;
      const flen = 6 + rnd() * 5;
      const fx = x1 + Math.cos(fa) * flen + 3;
      const fy = y1 + 8 + rnd() * 8;
      const fz = z1 + Math.sin(fa) * flen;
      strand(g, [[x1, y1, z1], [fx, fy, fz]], M.barkDark, 1.25, 'bark');
      // Sharp thorn spur
      strand(g, [[fx, fy, fz], [fx + Math.cos(fa) * 3.2, fy + 2.8, fz + Math.sin(fa) * 3.2]], M.frostRime, 0.72, 'bark');
      twigNodes.push([fx, fy, fz, 2.8 + rnd() * 1.4]);
    }

    // Irregular volumetric thorny bramble cluster around branch tip (NOT a flat disc!)
    const lobes = 3;
    for (let l = 0; l < lobes; l++) {
      const la = b.ang + l * 2.1 + rnd() * 0.5;
      const lx = x2 + Math.cos(la) * (2.2 + rnd() * 2.0);
      const ly = y2 + (l === 0 ? 1.5 : -1.8 + rnd() * 2.5);
      const lz = z2 + Math.sin(la) * (2.2 + rnd() * 2.0);
      const rx = 2.8 + rnd() * 1.8;
      const ry = 2.2 + rnd() * 1.8;
      const rz = 2.6 + rnd() * 1.8;
      g.ellipsoid(lx, ly, lz, rx, ry, rz, (x, y, z) =>
        ((x + y + z) % 5 === 0) ? M.barkDark(x, y, z) : M.thornBronze(x, y, z),
        'bark'
      );
      twigNodes.push([lx, ly, lz, ry]);
    }

    // Sharp frost-tipped thorns poking upward/outward
    strand(g, [[x2 - 1, y2, z2], [x2 + 2.5, y2 + 5.2, z2 + (i % 2 === 0 ? 2 : -2)]], M.thornBronze, 0.85, 'bark');

    // Sparse clinging golden autumn leaves & occasional tiny ruby rosehips tucked inside the twigs
    if (i % 2 === 0) {
      g.ellipsoid(x2 - 1.5, y2 - 1.5, z2 + 1.5, 1.8, 1.3, 1.6, M.tussockGold, 'foliage');
    }
    if (i % 3 === 0) {
      g.ellipsoid(x2 + 1.2, y2 - 2.0, z2 - 1.2, 1.2, 1.3, 1.2, M.berryRuby, 'foliage');
    }
  }

  // Central windswept upper bramble heart connecting the taller branches organically
  for (const [ox, oy, oz, rx, ry, rz] of [
    [cx + 8, 43, cz, 5.2, 4.2, 4.8],
    [cx + 13, 47, cz - 3, 4.4, 3.6, 4.2],
    [cx + 5, 39, cz + 5, 4.2, 3.8, 4.0],
  ]) {
    g.ellipsoid(ox, oy, oz, rx, ry, rz, M.thornBronze, 'bark');
  }

  // 3. Organic upward-facing wind-dusted snow patches across branch clusters & exposed twigs
  for (const [nx, ny, nz, nr] of twigNodes) {
    const patchR = nr * (0.65 + rnd() * 0.35);
    const sx = Math.round(nx);
    const sy = Math.round(ny + nr * 0.72);
    const sz = Math.round(nz);
    for (let dz = -Math.ceil(patchR); dz <= Math.ceil(patchR); dz++) {
      for (let dx = -Math.ceil(patchR); dx <= Math.ceil(patchR); dx++) {
        const d = Math.hypot(dx, dz);
        if (d > patchR) continue;
        // Organic wind-broken snow patch edge (never a solid circular saucer!)
        const h = Math.sin((sx + dx) * 0.9 + (sz + dz) * 1.1) * 0.5 + 0.5;
        if (d > patchR * 0.55 && h < 0.38) continue;
        const py = sy + (h > 0.75 ? 1 : 0);
        setV(g, sx + dx, py, sz + dz, h > 0.5 ? M.snowFresh : M.snowPacked, 'snow');
      }
    }
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 170 && gr > 185 && b > 195 && b >= r) return 'snow_frost';
    if (y > 24 && r > 110 && r > gr + 65 && gr < 85) return 'crop_fruit';
    if (y > 20 && r > 165 && gr > 130 && b < 95) return 'foliage_leaf';
    if (gr > r + 6 && gr > b + 4) return y <= 5 ? 'moss_tuft' : 'foliage_leaf';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (y <= 14 && r < 82 && gr < 64 && r > gr + 6) return 'soil';
    if (y <= 16 && r >= 80 && r <= 145 && r > b + 12 && r < gr + 32) return 'stone';
    return 'bark_rough';
  });
  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 7. Glacier-Edge Golden Globeflower (`c10_alp_iceedge_globeflower`) — Y >= 56!
 * ========================================================================== */
function buildIceedgeGlobeflower(id, ctx) {
  const g = grid(78, 62, 74, 0.022);
  const cx = 39;
  const cz = 37;

  // Melting sapphire-blue glacier ice shelf (`x = 10..36`, `y = 0..34`) & wet dark-slate meltwater pool!
  g.ellipsoid(cx, 5, cz, 33, 6, 30, M.basaltDark);
  stampHexSpire(g, 22, 6, 26, 4, 28, 3, 28, 13, M.iceSapphire, M.iceCyan, M.snowFresh, MAT_GLOW, 0.15);
  stampHexSpire(g, 33, 6, 20, -2, 22, 4, 22, 10, M.iceSapphire, M.icePale, M.snowFresh, MAT_GLOW, 0.15);
  g.ellipsoid(46, 10, 42, 19, 3.0, 17, M.iceCyan, MAT_GLOW);

  // Palmate emerald basal leaf mounds beside the meltwater edge
  for (const [lx, lz, lr] of [
    [43, 37, 15],
    [54, 46, 12],
    [34, 48, 12],
  ]) {
    g.ellipsoid(lx, 13, lz, lr, 4.5, lr * 0.9, (x, y, z) =>
      y > 14 ? M.mossTenderLime(x, y, z) : M.mossEmerald(x, y, z)
    );
  }

  // 8 slender green stems bearing plump incurved double-petalled golden-amber globeflower balls (y up to 58!)
  const blooms = [
    [42, 36, 56, 6.2],
    [50, 33, 51, 5.6],
    [35, 43, 49, 5.6],
    [54, 45, 45, 5.4],
    [45, 49, 43, 5.2],
    [29, 49, 39, 4.8],
    [59, 37, 38, 4.8],
    [38, 29, 46, 5.0],
  ];
  for (const [fx, fz, topY, br] of blooms) {
    strand(
      g,
      [
        [fx - 1, 13, fz],
        [fx + 1, Math.round((13 + topY) * 0.54), fz - 1],
        [fx, topY - 2, fz],
      ],
      M.mossEmerald,
      1.4
    );
    g.ellipsoid(fx, topY, fz, br, br * 0.92, br, (x, y, z) =>
      y > topY + 2 ? M.globeGold(x, y, z) : (x + z) % 2 === 0 ? M.globeGold(x, y, z) : M.globeOrange(x, y, z)
    );
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 8. Basalt-Cleft Highland Snow Lotus (`c10_alp_crevice_snow_lotus`) — Y >= 58!
 * ========================================================================== */
function buildCreviceSnowLotus(id, ctx) {
  const g = grid(78, 80, 74, 0.022);
  const cx = 39;
  const cz = 37;
  const gy = 14; // 14 * 0.022m = -0.308m <= -0.25m!

  // Jagged asymmetric subterranean obsidian/basalt bedrock fissure roots & alpine taproot descending to y = 0 (-0.308m)
  strand(g, [[21, gy + 8, 32], [17, 6, 29], [14, 0, 27]], q4(M.obsidianCrag), 6.2);
  strand(g, [[57, gy + 8, 40], [61, 6, 43], [64, 0, 45]], q4(M.obsidianCrag), 6.0);
  strand(g, [[cx - 4, gy + 7, cz + 12], [cx - 8, 5, cz + 17], [cx - 10, 1, cz + 20]], q4(M.basaltDark), 5.0);
  strand(g, [[cx + 5, gy + 7, cz - 11], [cx + 8, 5, cz - 16], [cx + 10, 0, cz - 19]], q4(M.basaltDark), 4.8);
  strand(g, [[cx, gy + 14, cz], [cx, 5, cz], [cx + 1, 0, cz - 1]], M.barkDark, 3.2);

  // Twin jagged snow-rimmed black-obsidian & basalt crag jaws forming an alpine crevice above ground!
  stampHexSpire(g, 19, gy + 2, 32, -3, 46, -2, 46, 11.5, q4(M.obsidianCrag), q4(M.basaltDark), M.snowFresh, 1, 1.1);
  stampHexSpire(g, 59, gy + 2, 40, 4, 43, 2, 43, 11.0, q4(M.obsidianCrag), q4(M.basaltDark), M.snowFresh, 1, 1.1);
  g.ellipsoid(cx, gy + 12, cz, 19, 8.5, 16, q4(M.basaltDark));
  g.ellipsoid(26, gy + 16, 48, 9.5, 3.8, 8.5, M.icePale, MAT_GLOW);

  function stampSnowLotus(lx, ly, lz, rad, hgt) {
    strand(g, [[lx, ly - 8, lz], [lx, ly + 2, lz]], M.mossEmerald, 2.6);
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      strand(
        g,
        [
          [lx, ly, lz],
          [lx + Math.cos(a) * (rad * 1.15), ly + 2, lz + Math.sin(a) * (rad * 1.15)],
        ],
        M.mossTenderLime,
        1.8
      );
    }
    for (const [tierR, tierH, count, bMat] of [
      [rad * 0.88, hgt * 0.82, 10, M.lotusJadeBract],
      [rad * 0.58, hgt, 8, M.lotusIvoryBract],
    ]) {
      for (let k = 0; k < count; k += 1) {
        const a = (k / count) * Math.PI * 2 + tierR * 0.2;
        strand(
          g,
          [
            [lx + Math.cos(a) * (tierR * 0.45), ly + 1, lz + Math.sin(a) * (tierR * 0.45)],
            [lx + Math.cos(a) * tierR, ly + Math.round(tierH * 0.55), lz + Math.sin(a) * tierR],
            [lx + Math.cos(a) * (tierR * 0.35), ly + Math.round(tierH), lz + Math.sin(a) * (tierR * 0.35)],
          ],
          bMat,
          1.7
        );
      }
    }
    g.ellipsoid(lx, ly + Math.round(hgt * 0.45), lz, rad * 0.36, hgt * 0.38, rad * 0.36, M.lotusVioletCore);
  }

  stampSnowLotus(cx, gy + 32, cz, 13, 21);
  stampSnowLotus(cx - 8, gy + 19, cz + 11, 9.5, 15);
  stampSnowLotus(cx + 10, gy + 18, cz - 10, 9.0, 14);

  return finalizeAlpineV3(id, g, ctx, SNOW_LOTUS_ORIGIN_Y);
}

/* ============================================================================
 * 9. Frost-Tinted Alpine Lingonberry Mat (`c10_alp_frostleaf_lingonberry`) — Y >= 53!
 * ========================================================================== */
function buildFrostleafLingonberry(id, ctx) {
  const g = grid(82, 58, 76, 0.023);
  const cx = 41;
  const cz = 38;

  // High stepped granite & dark humus slope (`y = 0..42`) with trailing frost-tinted lingonberry mats!
  stampSteppedAlpineCragBase(g, cx, cz, 35, 32, 42, M.graniteMid);

  const mats = [
    [cx - 9, 41, cz - 7, 11],
    [cx + 4, 28, cz - 5, 14],
    [cx - 12, 24, cz + 8, 13],
    [cx + 7, 19, cz + 8, 16],
    [cx + 19, 15, cz - 6, 12],
    [cx - 6, 14, cz + 18, 13],
  ];

  for (const [mx, my, mz, mr] of mats) {
    g.ellipsoid(mx, my, mz, mr, 4.5, mr * 0.9, (x, y, z) => {
      if (y > my + 2 && (x + z) % 6 === 0) return M.snowFresh(x, y, z);
      return (x * 3 + z * 5) % 3 === 0 ? M.leafLingonRusset(x, y, z) : M.leafDeep(x, y, z);
    });
    // Upright frost-touched shoots & drooping clusters of tart agate-red lingonberries (y up to 54!)
    strand(g, [[mx, my + 2, mz], [mx + 2, my + 11, mz + 1]], M.leafLingonRusset, 1.5);
    g.ellipsoid(mx + 2, my + 11, mz + 1, 4.2, 2.5, 4.0, M.leafLingonRusset);
    for (let b = 0; b < 4; b += 1) {
      const a = (b / 4) * Math.PI * 2 + mx * 0.1;
      g.ellipsoid(
        mx + Math.cos(a) * (mr * 0.65),
        my + 1.5,
        mz + Math.sin(a) * (mr * 0.65),
        2.4,
        2.2,
        2.4,
        M.berryCrimson
      );
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 10. Prostrate Snow-Band Alpine Juniper (`c10_alp_creeping_alpine_juniper`) — Y >= 54!
 * ========================================================================== */
function buildCreepingAlpineJuniper(id, ctx) {
  const g = grid(88, 60, 78, 0.025);
  const cx = 44;
  const cz = 39;

  // Wind-eroded high granite ridge crest (`x = 12..40`, `y = 0..48`) sloping down toward `+X`!
  stampSteppedAlpineCragBase(g, cx - 6, cz, 35, 33, 46, M.graniteLight);

  // Sinuous prostrate reddish-brown juniper trunks hugging the crag slope from y = 44 down to y = 14!
  const limbs = [
    [[24, 42, 31], [44, 30, 34], [68, 19, 38]],
    [[26, 38, 45], [48, 26, 48], [72, 16, 46]],
    [[28, 44, 24], [50, 34, 23], [66, 22, 25]],
  ];
  for (const pts of limbs) {
    strand(g, pts, M.barkRusset, 2.8);
    for (const [px, py, pz] of pts) {
      // Flat windswept blue-green scale-needle fan pad + crisp white snow band on upper crest
      g.ellipsoid(px + 4, py + 5, pz, 12.5, 4.8, 10.5, (x, y, z) =>
        y > py + 7 ? M.snowFresh(x, y, z) : M.juniperBlueGreen(x, y, z)
      );
      // Powdery blue-violet juniper berry strobili tucked under the bough edge
      g.ellipsoid(px + 9, py + 3, pz + 5, 2.2, 2.2, 2.2, M.juniperBerryBlue);
      g.ellipsoid(px + 7, py + 3, pz - 5, 2.2, 2.2, 2.2, M.juniperBerryBlue);
    }
  }
  // Wind-flagged upright krummholz juniper leader on the top rock crest reaching y = 55!
  strand(g, [[24, 42, 31], [31, 54, 32]], M.juniperBlueGreen, 3.0);
  g.ellipsoid(31, 55, 32, 6.5, 2.5, 5.5, M.snowFresh);

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 11. Wind-Combed Highland Tussock Grass (`c10_alp_coldwind_tussock_grass`) — Y >= 56!
 * ========================================================================== */
function buildColdwindTussockGrass(id, ctx) {
  const g = grid(84, 62, 76, 0.024);
  const cx = 38;
  const cz = 38;

  stampSteppedAlpineCragBase(g, cx, cz, 35, 32, 30, M.weatheredCrag);

  // 5 frost-heaved peat sod pedestals streaming wind-combed golden-straw & frost-white grass plumes!
  const tussocks = [
    [cx - 8, 27, cz - 6, 30],
    [cx + 4, 17, cz + 2, 36],
    [cx - 12, 16, cz + 11, 31],
    [cx + 15, 15, cz - 9, 29],
    [cx + 14, 15, cz + 14, 28],
  ];

  for (const [tx, ty, tz, bladeH] of tussocks) {
    g.ellipsoid(tx, ty, tz, 7.5, 4.5, 7.0, M.alpineHumus);
    for (let b = 0; b < 12; b += 1) {
      const a = (b / 12) * Math.PI * 2;
      const sx = tx + Math.cos(a) * 3.5;
      const sz = tz + Math.sin(a) * 3.5;
      const h = bladeH - (b % 3) * 4;
      const driftX = 11 + (b % 3) * 3;
      const driftZ = Math.round(Math.sin(a) * 6);
      const bMat = b % 3 === 0 ? M.frostRime : b % 2 === 0 ? M.tussockGold : M.tussockStraw;
      strand(
        g,
        [
          [sx, ty + 2, sz],
          [sx + driftX * 0.45, ty + Math.round(h * 0.68), sz + driftZ * 0.5],
          [sx + driftX, ty + h, sz + driftZ],
        ],
        bMat,
        1.2
      );
    }
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 165 && gr > 185 && b > 195 && b >= r) return 'snow_frost';
    if (y > 14 && r > 130 && gr > 115 && b < 120) return 'foliage_leaf';
    if (gr > r + 4 && gr > b + 4) return 'foliage_leaf';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (y <= 32 && r >= 80 && r <= 145 && r > b + 12 && r < gr + 32) return 'stone';
    return 'soil';
  });
  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 12. Snowmelt Tender Cushion Moss Pad (`c10_alp_snowmelt_green_moss_pad`) — Y >= 53!
 * ========================================================================== */
function buildSnowmeltGreenMossPad(id, ctx) {
  const g = grid(84, 58, 78, 0.024);
  const cx = 42;
  const cz = 39;

  // Sunny stepped slate snowmelt cascade (`y = 0..42`) with melting white snow-crust eaves & dripping ice water!
  stampSteppedAlpineCragBase(g, cx, cz, 36, 33, 42, M.graniteMid);
  g.ellipsoid(cx - 10, 43, cz - 8, 12, 3.5, 10, M.snowFresh);
  strand(g, [[cx - 6, 41, cz - 5], [cx + 2, 24, cz + 2], [cx + 12, 12, cz + 13]], M.hotspringAqua, 2.5, MAT_GLOW);

  // Velvety lime-green & golden-emerald cushion-moss bolsters nourished by the meltwater stream!
  const cushions = [
    [cx - 4, 38, cz - 4, 11, M.mossTenderLime],
    [cx + 5, 26, cz - 5, 14, M.mossEmerald],
    [cx - 12, 23, cz + 7, 14, M.mossTenderLime],
    [cx + 6, 18, cz + 7, 17, M.mossTenderLime],
    [cx + 19, 14, cz - 6, 12, M.mossEmerald],
    [cx - 6, 13, cz + 18, 13, M.mossTenderLime],
  ];

  for (const [mx, my, mz, mr, topMat] of cushions) {
    g.ellipsoid(mx, my, mz, mr, 5.0, mr * 0.92, (x, y, z) =>
      y < my ? M.mossEmerald(x, y, z) : topMat(x, y, z)
    );
    // Golden-green moss sporophyte tufts rising to y = 53!
    for (const [ox, oz] of [
      [-2, 1],
      [3, -2],
    ]) {
      strand(g, [[mx + ox, my + 3, mz + oz], [mx + ox, my + 13, mz + oz]], M.tussockGold, 1.0);
      g.ellipsoid(mx + ox, my + 14, mz + oz, 1.6, 1.8, 1.6, M.mossAmber);
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 13. Icicle-Curtained Basalt Pillar (`c10_alp_icicle_draped_pillar`)
 *     100% single-component: every icicle grows downward from overhanging rock/snow eaves!
 * ========================================================================== */
function buildIcicleDrapedPillar(id, ctx) {
  const g = grid(84, 105, 82, 0.034);
  const cx = 42;
  const cz = 41;
  const gy = 11; // 11 * 0.034m = -0.374m <= -0.30m!
  const basQ = q4(M.basaltDark);
  const granQ = q4(M.graniteMid);

  // Central subterranean basalt fault core + 5 asymmetric ice-fractured bedrock spurs plunging to y = 0 (-0.374m, zero disk!)
  strand(g, [[cx, gy + 14, cz], [cx - 2, 5, cz + 1], [cx - 3, 0, cz + 2]], basQ, 9.0);
  const faultSpurs = [
    [0.22, 31, 0, basQ],
    [1.38, 25, 1, granQ],
    [2.51, 33, 0, basQ],
    [3.88, 27, 1, granQ],
    [5.06, 29, 0, basQ],
  ];
  for (let i = 0; i < faultSpurs.length; i += 1) {
    const [a, reach, tipY, rMat] = faultSpurs[i];
    const midX = cx + Math.round(reach * 0.54 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.54 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(6 * Math.cos(a)), gy + 18, cz + Math.round(6 * Math.sin(a))],
        [midX, gy + 4, midZ],
        [tipX, tipY, tipZ],
      ],
      rMat,
      4.4
    );
    if (i % 2 === 0) {
      stampHexSpire(g, midX, gy + 1, midZ, Math.cos(a) * 3, 13, Math.sin(a) * 3, 13, 3.4, M.iceSapphire, M.iceCyan, M.snowFresh, MAT_GLOW, 0.15);
    }
  }

  // Towering 3-tiered cantilevered basalt crag pillar + thick snow cornice!
  stampProfileStack(
    g,
    cx,
    cz,
    [
      [gy + 2, 17],
      [gy + 26, 15],
      [gy + 31, 24],
      [gy + 35, 14.5],
      [gy + 50, 13.5],
      [gy + 54, 23.5],
      [gy + 58, 12.5],
      [gy + 70, 12.5],
      [gy + 75, 22.5],
      [gy + 79, 18.5],
    ],
    basQ
  );
  g.ellipsoid(cx, gy + 81, cz, 22.5, 5.5, 21.5, (x, y, z) =>
    y > gy + 82 ? q4(M.snowFresh)(x, y, z) : q4(M.snowPacked)(x, y, z)
  );

  // 3 concentric tiers of translucent pale-cyan & frost-white icicle curtains hanging from the 3 rock eaves!
  const tiers = [
    { eaveY: gy + 75, rad: 21.0, count: 12, minLen: 14, maxLen: 24 },
    { eaveY: gy + 54, rad: 22.0, count: 12, minLen: 12, maxLen: 21 },
    { eaveY: gy + 31, rad: 23.0, count: 10, minLen: 10, maxLen: 18 },
  ];
  for (const tr of tiers) {
    for (let i = 0; i < tr.count; i += 1) {
      const a = (i / tr.count) * Math.PI * 2 + tr.eaveY * 0.05;
      const ix = Math.round(cx + Math.cos(a) * tr.rad);
      const iz = Math.round(cz + Math.sin(a) * tr.rad);
      const len = tr.minLen + ((i * 7 + tr.eaveY) % (tr.maxLen - tr.minLen + 1));
      stampHexSpire(
        g,
        ix,
        tr.eaveY + 1,
        iz,
        0,
        -len,
        0,
        len,
        2.3,
        M.snowPacked,
        M.icePale,
        M.iceCyan,
        MAT_GLOW,
        0.15
      );
    }
  }

  return finalizeAlpineV3(id, g, ctx, ICICLE_PILLAR_ORIGIN_Y);
}

/* ============================================================================
 * 14. Glacial Blue-Ice Fault Snowdrift (`c10_alp_blue_ice_crevasse_drift`)
 * ========================================================================== */
function buildBlueIceCrevasseDrift(id, ctx) {
  const g = grid(92, 78, 86, 0.034);

  // Frost-shattered granite bedrock & deep sapphire crevasse floor uniting both glacial fault banks (`y = 0..14`)
  g.ellipsoid(46, 5, 43, 40, 6, 37, M.graniteMid);
  g.ellipsoid(46, 9, 43, 30, 4, 28, M.iceAbyss, MAT_GLOW);

  // Twin wind-sculpted snowdrift banks flanking the diagonal blue-ice fault chasm (`x < 36` and `x > 56`)!
  for (const [bx, bz, rx, ry, rz] of [
    [23, 36, 17, 18, 28],
    [69, 49, 17, 16, 28],
  ]) {
    g.ellipsoid(bx, 18, bz, rx, ry, rz, (x, y, z) =>
      y > 24 ? M.snowFresh(x, y, z) : y > 17 ? M.snowPacked(x, y, z) : M.iceSapphire(x, y, z)
    );
  }

  // 8 canted hexagonal glacier blue-ice & emerald-cyan serac crystal walls thrusting out of the crevasse to y = 74!
  const seracs = [
    [40, 9, 38, -7, 65, 3, 65, 9.5],
    [52, 9, 46, 9, 59, -3, 60, 9.0],
    [34, 9, 50, -11, 50, 7, 51, 7.8],
    [58, 9, 34, 11, 48, -6, 49, 7.6],
    [45, 9, 26, 2, 44, -9, 45, 7.2],
    [47, 9, 59, -3, 42, 9, 43, 7.2],
    [27, 12, 24, -9, 34, -6, 35, 6.5],
    [65, 12, 62, 9, 32, 6, 33, 6.5],
  ];
  for (const [x0, y0, z0, dx, dy, dz, st, r] of seracs) {
    stampHexSpire(g, x0, y0, z0, dx, dy, dz, st, r, M.iceAbyss, M.iceSapphire, M.icePale, MAT_GLOW, 0.0);
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 15. Snow-Rimmed Travertine Hot-Spring Pool (`c10_alp_hotspring_steam_pool`)
 *     100% single-component: rising white steam columns grow directly out of the thermal pool!
 * ========================================================================== */
function buildHotspringSteamPool(id, ctx) {
  const g = grid(92, 74, 88, 0.034);
  const cx = 46;
  const cz = 44;

  // Snow-mantled highland granite basin & creamy travertine/moss rimstone collar (`y = 0..24`)
  g.ellipsoid(cx, 6, cz, 40, 7, 38, M.graniteMid);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const bx = cx + Math.round(Math.cos(a) * 30);
    const bz = cz + Math.round(Math.sin(a) * 28);
    const bh = i < 4 ? 14 : 9;
    g.ellipsoid(bx, 11, bz, 9.5, bh, 9.0, (x, y, z) =>
      y > 10 + bh * 0.45 ? M.snowFresh(x, y, z) : i % 3 === 0 ? M.mossEmerald(x, y, z) : M.graniteLight(x, y, z)
    );
  }
  // Milky-white travertine sinter terrace & glowing turquoise geothermal water mirror (`y = 9..15`)
  stampProfileStack(g, cx, cz, [[8, 25], [14, 24]], M.travertineCream);
  g.ellipsoid(cx, 14, cz, 21, 2.2, 19, M.hotspringDeep, MAT_GLOW);
  g.ellipsoid(cx + 2, 15, cz - 1, 15, 1.5, 14, M.hotspringAqua, MAT_GLOW);

  // 3 continuous billowing geothermal white-vapor steam plumes rising from the water surface to y = 70!
  const plumes = [
    [cx - 3, cz - 2, 70],
    [cx + 9, cz + 6, 60],
    [cx - 10, cz + 7, 54],
  ];
  for (const [px, pz, topY] of plumes) {
    const pts = [];
    for (let y = 13; y <= topY; y += 6) {
      const f = (y - 13) / (topY - 13);
      pts.push([px + Math.sin(f * 4.8) * 4, y, pz + Math.cos(f * 4.0) * 3]);
    }
    strand(g, pts, M.steamMist, 3.0);
    for (const f of [0.32, 0.65, 0.96]) {
      const wy = Math.round(13 + (topY - 13) * f);
      const wx = Math.round(px + Math.sin(f * 4.8) * 4);
      const wz = Math.round(pz + Math.cos(f * 4.0) * 3);
      g.ellipsoid(wx, wy, wz, 4.2 + f * 3.8, 3.8, 4.2 + f * 3.8, M.steamMist);
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * 16. Sulfur-Rimmed Geothermal Mud Vent (`c10_alp_sulfur_warm_mud_spring`)
 *     100% single-component: sulfur fumarole crystals, bubbling mud domes & connected vapor wisps!
 * ========================================================================== */
function buildSulfurWarmMudSpring(id, ctx) {
  const g = grid(90, 72, 86, 0.034);
  const cx = 45;
  const cz = 43;

  // Outer melted-snow volcanic rock collar & bright canary-yellow crystalline sulfur crater rim (`y = 0..24`)
  g.ellipsoid(cx, 6, cz, 39, 7, 36, M.weatheredCrag);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const rx = cx + Math.round(Math.cos(a) * 31);
    const rz = cz + Math.round(Math.sin(a) * 29);
    g.ellipsoid(rx, 10, rz, 8.0, 5.5, 7.5, (x, y, z) =>
      y > 12 ? M.snowPacked(x, y, z) : M.weatheredCrag(x, y, z)
    );
  }

  // Raised sulfur-encrusted fumarole vent collar & Jagged yellow sulfur crystal needles around the vent!
  stampProfileStack(g, cx, cz, [[8, 25], [16, 22], [19, 19]], M.sulfurOchre);
  for (let s = 0; s < 14; s += 1) {
    const a = (s / 14) * Math.PI * 2;
    const sx = cx + Math.round(Math.cos(a) * 19);
    const sz = cz + Math.round(Math.sin(a) * 18);
    stampHexSpire(g, sx, 15, sz, Math.cos(a) * 2, 11 + (s % 3) * 3, Math.sin(a) * 2, 12, 3.2, M.sulfurOchre, M.sulfurCrust, M.sulfurCrust, MAT_GLOW, 0.2);
  }

  // Simmering warm ash-grey geothermal mud cauldron (`y = 13..18`) + 3 bursting mud-bubble blisters!
  g.ellipsoid(cx, 16, cz, 17, 2.5, 16, M.warmMudDark);
  for (const [bx, bz, br] of [
    [cx - 3, cz + 1, 6.5],
    [cx + 7, cz - 4, 5.2],
    [cx - 5, cz - 7, 4.5],
  ]) {
    g.ellipsoid(bx, 18, bz, br, 3.8, br, M.warmMudLight);
    g.ellipsoid(bx, 20, bz, br * 0.45, 2.0, br * 0.45, M.sulfurCrust, MAT_GLOW);
  }

  // 2 connected curling warm geothermal vapor plumes rising cleanly from the mud bubbles to y = 68!
  for (const [vx, vz, topY] of [
    [cx - 3, cz + 1, 68],
    [cx + 7, cz - 4, 56],
  ]) {
    const pts = [];
    for (let y = 18; y <= topY; y += 6) {
      const f = (y - 18) / (topY - 18);
      pts.push([vx + Math.cos(f * 5.0) * 4, y, vz + Math.sin(f * 4.4) * 3]);
    }
    strand(g, pts, M.steamMist, 2.8);
    for (const f of [0.36, 0.7, 0.98]) {
      const wy = Math.round(18 + (topY - 18) * f);
      const wx = Math.round(vx + Math.cos(f * 5.0) * 4);
      const wz = Math.round(vz + Math.sin(f * 4.4) * 3);
      g.ellipsoid(wx, wy, wz, 4.0 + f * 3.5, 3.6, 4.0 + f * 3.5, M.steamMist);
    }
  }

  return finalizeAlpineV3(id, g, ctx);
}

/* ============================================================================
 * PART 2 REGISTRY & UPGRADE ADAPTER (16 Entries -> 32/32 Full-Pack V3!)
 * ========================================================================== */

export const PART2_ALPINE_FLORA_V3_CONFIGS = Object.freeze({
  c10_alp_snow_redberry_shrub: { build: buildSnowRedberryShrub, vs: 0.024, span: [69, 61, 63] },
  c10_alp_highland_rhododendron: { build: buildHighlandRhododendron, vs: 0.024, span: [71, 63, 65] },
  c10_alp_edelweiss_tuft: { build: buildEdelweissTuft, vs: 0.022, span: [65, 60, 61] },
  c10_alp_tundra_purple_heather: { build: buildTundraPurpleHeather, vs: 0.024, span: [73, 53, 67] },
  c10_alp_highland_red_moss_meadow: { build: buildHighlandRedMossMeadow, vs: 0.025, span: [75, 57, 69] },
  c10_alp_hardy_thorn_scrub: { build: buildHardyThornScrub, vs: 0.024, span: [62, 54, 49] },
  c10_alp_iceedge_globeflower: { build: buildIceedgeGlobeflower, vs: 0.022, span: [67, 62, 61] },
  c10_alp_crevice_snow_lotus: { build: buildCreviceSnowLotus, vs: 0.022, span: [67, 69, 49], originY: SNOW_LOTUS_ORIGIN_Y },
  c10_alp_frostleaf_lingonberry: { build: buildFrostleafLingonberry, vs: 0.023, span: [71, 55, 65] },
  c10_alp_creeping_alpine_juniper: { build: buildCreepingAlpineJuniper, vs: 0.025, span: [85, 58, 67] },
  c10_alp_coldwind_tussock_grass: { build: buildColdwindTussockGrass, vs: 0.024, span: [72, 59, 65] },
  c10_alp_snowmelt_green_moss_pad: { build: buildSnowmeltGreenMossPad, vs: 0.024, span: [73, 54, 67] },
  c10_alp_icicle_draped_pillar: { build: buildIcicleDrapedPillar, vs: 0.034, span: [66, 98, 61], originY: ICICLE_PILLAR_ORIGIN_Y },
  c10_alp_blue_ice_crevasse_drift: { build: buildBlueIceCrevasseDrift, vs: 0.034, span: [81, 75, 75] },
  c10_alp_hotspring_steam_pool: { build: buildHotspringSteamPool, vs: 0.034, span: [81, 72, 77] },
  c10_alp_sulfur_warm_mud_spring: { build: buildSulfurWarmMudSpring, vs: 0.034, span: [79, 71, 73] },
});

export const PART2_ALPINE_FLORA_IDS = Object.freeze(Object.keys(PART2_ALPINE_FLORA_V3_CONFIGS));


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
    mergedFm = Object.freeze(nextFm);
  }
  const modFluidContainers = Array.isArray(cfg.mod.fluidContainers) ? cfg.mod.fluidContainers : null;
  const modFluidSources = Array.isArray(cfg.mod.fluidSources) ? cfg.mod.fluidSources : null;
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets
      ? { interactionSockets: mergedFm.interactionSockets }
      : cfg.mod.interactionSockets
        ? { interactionSockets: cfg.mod.interactionSockets }
        : {}),
    ...(cfg.mod.atmosphereProfile ? { atmosphereProfile: cfg.mod.atmosphereProfile } : {}),
    ...(modFluidContainers ? { fluidContainers: modFluidContainers } : {}),
    ...(modFluidSources ? { fluidSources: modFluidSources } : {}),
    ...(!modFluidContainers && cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (modFluidContainers) {
    delete out.waterFeatures;
    delete out.waterLayout;
  } else if (cfg.waterLayout) {
    delete out.waterFeatures;
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c10_alp_crevice_snow_lotus: Object.freeze({ mod: _atFwMod0, vs: 0.04, span: Object.freeze([83, 69, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -1.66, y: 0, z: -1.62 }), max: Object.freeze({ x: 1.66, y: 2.76, z: 1.62 }) }), oneArg: true }),
  c10_alp_hotspring_steam_pool: Object.freeze({ mod: _atFwMod1, vs: 0.05, span: Object.freeze([132, 69, 126]), bounds: Object.freeze({ min: Object.freeze({ x: -3.3, y: 0, z: -3.15 }), max: Object.freeze({ x: 3.3, y: 3.45, z: 3.15 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upper_thermal_pool", outlineXZ: Object.freeze([Object.freeze([-0.7981, -1.13]), Object.freeze([-0.2019, -1.13]), Object.freeze([0.22, -0.7315]), Object.freeze([0.22, -0.1685]), Object.freeze([-0.2019, 0.23]), Object.freeze([-0.7981, 0.23]), Object.freeze([-1.22, -0.1685]), Object.freeze([-1.22, -0.7315])]), bottomY: 0.65, levelY: 1.325, rimY: 1.5, waveM: 0.01 }), Object.freeze({ id: "lower_overflow_pool", outlineXZ: Object.freeze([Object.freeze([0.6599, 0.67]), Object.freeze([1.1401, 0.67]), Object.freeze([1.48, 0.9513]), Object.freeze([1.48, 1.3487]), Object.freeze([1.1401, 1.63]), Object.freeze([0.6599, 1.63]), Object.freeze([0.32, 1.3487]), Object.freeze([0.32, 0.9513])]), bottomY: 0.4, levelY: 0.75, rimY: 0.9, waveM: 0.008 })]), flows: Object.freeze([Object.freeze({ id: "terrace_overflow_cascade", kind: "cascade", source: Object.freeze([0.18, 1.36, 0.28]), receiver: "lower_overflow_pool", landingXZ: Object.freeze([0.68, 0.96]), widthM: 0.28, spanXZ: Object.freeze([-Math.SQRT1_2, Math.SQRT1_2]) })]) }) }),
});

export function upgradeC10AlpineFloraPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART2_ALPINE_FLORA_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.originY) {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    overrides.allowSubmergedBelowZero = true;
    overrides.bounds = bounds;
    overrides.colliders = colliders;
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
