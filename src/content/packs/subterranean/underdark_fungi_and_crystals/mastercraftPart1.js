/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 10 (Carbon-09):
 * Part 1 / 2 V3 rework for `pack_c10_underdark_fungi_and_crystals` (first 16 entries:
 * 12 bioluminescent subterranean fungi/algae wonders + 2 karst speleothems + 2 giant crystal clusters).
 *
 * Strict hygiene: pure ASCII comments, zero smooth-primitive tokens, zero third-party IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { buildUnderdarkDescriptorMetricsIndex } from './underdarkVoxelMesher.js';

const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * Quantized Directional Cavern Bedrock, Fungal, Karst & Crystal Painters
 * ========================================================================== */

const P = Object.freeze({
  // Wet cavern basalt, shale, limestone & magnetite bedrock
  basaltAbyss: paint('ashlar', 0x1c2029),
  basaltWet: paint('ashlar', 0x2c3342),
  slateDamp: paint('ashlar', 0x424d5e),
  shaleSilver: paint('ashlar', 0x5c687a),
  limestoneDark: paint('ashlar', 0x6b665c),
  limestoneWarm: paint('ashlar', 0x8f8676),
  magnetiteDark: paint('metal', 0x1b1f29),
  galenaLead: paint('metal', 0x727d8f),

  // Karst calcite, travertine & flowstone
  calciteCream: paint('plaster', 0xc9bfa8),
  calciteIvory: paint('plaster', 0xe8e0ca),
  calcitePearl: paint('glaze', 0xf4f0e4),
  travertineAmber: paint('plaster', 0xc79f5e),
  travertineHoney: paint('glaze', 0xdea954),

  // Fungal stalks, woody trunks, puffball rinds & bracket shelves
  stalkTaupe: paint('timber', 0x9e9280),
  stalkIvory: paint('timber', 0xd9d2c3),
  stalkCream: paint('plaster', 0xebe5d8),
  fungalWoodDark: paint('timber', 0x4a3527),
  fungalWoodMid: paint('timber', 0x6e4f3a),
  puffballEarth: paint('thatch', 0x696055),
  puffballAsh: paint('thatch', 0x8c8376),
  puffballCrack: paint('plaster', 0xbab0a0),
  woodearMahogany: paint('thatch', 0x4f2322),
  woodearRusset: paint('thatch', 0x7d3930),
  woodearPlum: paint('silk', 0x662c47),

  // Umbrella caps & velvety mosses
  capMidnight: paint('thatch', 0x1f2547),
  capIndigo: paint('thatch', 0x2c3b6e),
  capTealDeep: paint('glaze', 0x1b5e6e),
  capVioletDeep: paint('thatch', 0x3f2057),
  capVioletRoyal: paint('thatch', 0x663387),
  capOrchid: paint('silk', 0x9654b8),
  mossDeepTeal: paint('thatch', 0x174954),
  mossSapphire: paint('fur', 0x21589e),
  mossAzure: paint('fur', 0x2f7be0),
  vineEmerald: paint('timber', 0x246e49),
  algaeForest: paint('thatch', 0x1b5c46),

  // Bioluminescent gills, spore sacs, translucent jellies, mineral waters & crystals
  glowCyanDeep: paint('glaze', 0x1e8ca3),
  glowCyanBright: paint('glaze', 0x42dce8),
  glowAquaMint: paint('glaze', 0x7ff5d8),
  glowIceWhite: paint('glaze', 0xe8faff),
  glowViolet: paint('glaze', 0xb35eff),
  glowMagenta: paint('glaze', 0xe667b0),
  glowRoseJelly: paint('glaze', 0xf099c8),
  glowIceJelly: paint('glaze', 0x7ad9f5),
  glowAmberDeep: paint('glaze', 0xc96b18),
  glowLanternOrange: paint('glaze', 0xf0972b),
  glowGoldVein: paint('glaze', 0xffd54f),
  glowEmerald: paint('glaze', 0x46e07c),
  amethystRoot: paint('glaze', 0x471d70),
  amethystMid: paint('glaze', 0x7838b5),
  amethystCrown: paint('glaze', 0xb982f0),
  amethystTip: paint('glaze', 0xe6d4ff),
  fluoriteEmerald: paint('glaze', 0x28b573),
  fluoriteSeafoam: paint('glaze', 0x5ce6b8),
  fluoriteTeal: paint('glaze', 0x2b9eb8),
  fluoriteCobalt: paint('glaze', 0x3b6ee8),
  darkRiverAbyss: paint('tile', 0x142736),
  darkRiverEddy: paint('glaze', 0x255370),
});

function setV(g, x, y, z, mat, chan = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof mat === 'function' ? mat(ix, iy, iz) : mat, chan);
}

/**
 * Stamps a vertical profile stack `[[y0, r0], [y1, r1], ...]` centered at `(cx, cz)`.
 */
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

/**
 * Guarantees a single 6-connected voxel component rooted at `(seedX, seedY, seedZ)`.
 */
function ensureSingleComponent(g, seedX, seedY, seedZ) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let seed =
    Math.max(0, Math.min(Y - 1, Math.round(seedY))) * S +
    Math.max(0, Math.min(Z - 1, Math.round(seedZ))) * X +
    Math.max(0, Math.min(X - 1, Math.round(seedX)));

  if (!cells[seed]) {
    seed = -1;
    let best = Infinity;
    const cx = X * 0.5;
    const cz = Z * 0.5;
    for (let y = 0; y < Math.min(Y, 40); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        const row = y * S + z * X;
        for (let x = 0; x < X; x += 1) {
          if (cells[row + x]) {
            const sc = y * 40 + Math.abs(x - cx) + Math.abs(z - cz);
            if (sc < best) {
              best = sc;
              seed = row + x;
            }
          }
        }
      }
      if (seed >= 0) break;
    }
  }
  if (seed < 0) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[seed] = 1;
  q[tail++] = seed;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      q[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      q[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      q[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      q[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      q[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      q[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/**
 * Sculpts a richly detailed bioluminescent mushroom umbrella canopy with scalloped overhanging brim,
 * radial glowing underside gill lamellae, tiered curved dome, and optional glowing star-spots.
 */
function stampGilledMushroomCanopy(g, opts) {
  const {
    cx,
    cz,
    gillY,
    rx,
    rz,
    domeH,
    gillCount = 22,
    gillA,
    gillB,
    capEdge,
    capMid,
    capTop,
    spotMat = null,
    dewMat = null,
  } = opts;

  const maxRx = Math.ceil(rx) + 3;
  const maxRz = Math.ceil(rz) + 3;

  // Underside radial gill blades + scalloped outer brim
  for (let dz = -maxRz; dz <= maxRz; dz += 1) {
    for (let dx = -maxRx; dx <= maxRx; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const scallop = 1 + 0.06 * Math.sin(ang * 12);
      const norm = Math.hypot(dx / (rx * scallop), dz / (rz * scallop));
      if (norm > 1.0) continue;

      const drop = norm > 0.78 ? Math.round((norm - 0.78) * 10) : 0;
      const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * gillCount * 2);
      const isBlade = sector % 2 === 0;
      if (norm > 0.9) {
        setV(g, cx + dx, gillY - drop, cz + dz, capEdge, 1);
      } else {
        setV(g, cx + dx, gillY - (isBlade ? 1 : 0), cz + dz, isBlade ? gillA : gillB, MAT_GLOW);
        setV(g, cx + dx, gillY + 1, cz + dz, gillB, MAT_GLOW);
      }
    }
  }

  // Multi-tiered curved umbrella dome above the gill plate
  for (let dy = 1; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const profile = Math.cos(t * Math.PI * 0.48) + (t > 0.7 ? 0.14 * (1 - t) : 0);
    const curRx = rx * profile;
    const curRz = rz * profile;
    const bx = Math.ceil(curRx) + 2;
    const bz = Math.ceil(curRz) + 2;
    for (let dz = -bz; dz <= bz; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const scallop = t < 0.35 ? 1 + 0.05 * Math.sin(ang * 12) : 1;
        const norm = Math.hypot(dx / Math.max(1, curRx * scallop), dz / Math.max(1, curRz * scallop));
        if (norm > 1.0) continue;
        // Hollow interior shell optimization to keep vertex/fill clean while preserving solid outer skin
        if (dy > 2 && dy < domeH - 2 && norm < 0.72) continue;

        const spot =
          spotMat &&
          dy >= 3 &&
          (Math.floor((dx + 60) / 5) * 13 + Math.floor((dz + 60) / 5) * 17 + Math.floor(dy / 3) * 7) % 16 === 0;
        const mat = spot ? spotMat : t < 0.34 ? capEdge : t < 0.74 ? capMid : capTop;
        setV(g, cx + dx, gillY + dy, cz + dz, mat, spot ? MAT_GLOW : 1);
      }
    }
  }

  // Optional hanging luminescent rim droplets around the canopy margin
  if (dewMat) {
    for (let k = 0; k < 10; k += 1) {
      const a = (k / 10) * Math.PI * 2 + 0.2;
      const px = Math.round(cx + Math.cos(a) * (rx * 0.94));
      const pz = Math.round(cz + Math.sin(a) * (rz * 0.94));
      strand(g, [[px, gillY, pz], [px, gillY - 4 - (k % 2), pz]], dewMat, 0.9, MAT_GLOW);
    }
  }
}

/**
 * Stamps a tilted 6-sided hexagonal prism crystal with stepped growth bands and a 6-facet pyramidal apex.
 */
function stampHexCrystal(g, opts) {
  const {
    x0,
    y0,
    z0,
    dx,
    dy,
    dz,
    steps,
    rBase,
    rootMat,
    midMat,
    crownMat,
    tipMat,
    bevelStep = false,
    glowFrom = 0.25,
  } = opts;

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    let taper = 1 - t * 0.08;
    if (bevelStep && t > 0.55 && t <= 0.78) {
      taper = 0.82;
    } else if (t > 0.78) {
      taper = Math.max(0.1, ((1 - t) / 0.22) * 0.88);
    }
    const r = rBase * taper;
    const rc = Math.ceil(r) + 1;
    const mat = t < 0.26 ? rootMat : t < 0.62 ? midMat : t < 0.86 ? crownMat : tipMat;
    const chan = t >= glowFrom ? MAT_GLOW : 1;

    for (let oz = -rc; oz <= rc; oz += 1) {
      for (let ox = -rc; ox <= rc; ox += 1) {
        const hexNorm = Math.max(Math.abs(ox), Math.abs(ox) * 0.5 + Math.abs(oz) * 0.866);
        if (hexNorm <= r + 0.25) {
          setV(g, cx + ox, cy, cz + oz, mat, chan);
        }
      }
    }
  }
}

/**
 * Sculpts a stratified wet basalt & limestone cavern floor plinth with glowing moss & mineral seepage.
 */
function stampCavernPlinth(g, cx, cz, rx, rz, h = 9, mossMat = P.mossAzure, seepMat = P.darkRiverEddy) {
  g.ellipsoid(cx, Math.max(2, Math.round(h * 0.42)), cz, rx, Math.max(3, h * 0.52), rz, (u, v, w) =>
    v < 3 ? P.basaltAbyss(u, v, w) : (u + w) % 7 === 0 ? P.slateDamp(u, v, w) : P.basaltWet(u, v, w)
  );
  g.ellipsoid(cx - 3, Math.round(h * 0.78), cz + 2, rx * 0.74, Math.max(2.5, h * 0.36), rz * 0.74, P.limestoneDark);
  g.ellipsoid(cx + 5, Math.round(h * 0.85), cz - 4, rx * 0.45, 2.5, rz * 0.42, mossMat, MAT_GLOW);
  g.ellipsoid(cx - 6, Math.round(h * 0.65), cz - 5, rx * 0.36, 2.0, rz * 0.34, seepMat, MAT_GLOW);
}

/* ============================================================================
 * 1. Giant Cyan-Gill Canopy Mushroom (`c10_udk_fungi_cyan_canopy_shroom`)
 *    Target: y >= 3.2m, min(w, d) >= 0.65 * y (vs = 0.032m -> ~3.33 x 3.46 x 3.26m)
 * ========================================================================== */
export function buildCyanCanopyShroom(id, ctx = {}) {
  const g = grid(116, 114, 114, 0.032);
  const cx = 58;
  const cz = 57;

  // Wide basalt & glowing azure-mycelium root terrace (r = 38)
  stampCavernPlinth(g, cx, cz, 38, 37, 10, P.mossAzure, P.glowCyanDeep);
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.15;
    const p = (r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    strand(g, [p(36, 3), p(23, 8), p(12, 16), p(5, 28)], i % 2 === 0 ? P.stalkTaupe : P.glowCyanBright, 2.8, i % 3 === 0 ? MAT_GLOW : 1);
  }

  // Sinuous S-curved giant ivory-taupe central stalk with flared veil skirt collar at y = 56
  strand(
    g,
    [
      [cx, 6, cz],
      [cx - 6, 28, cz + 4],
      [cx + 5, 54, cz - 3],
      [cx + 1, 82, cz + 1],
    ],
    P.stalkIvory,
    6.8
  );
  strand(g, [[cx + 2, 8, cz - 2], [cx - 4, 30, cz + 2], [cx + 6, 56, cz - 1]], P.stalkTaupe, 4.5);
  stampProfileStack(g, cx + 5, cz - 3, [[51, 13.5], [55, 9.5], [58, 7.5]], P.glowAquaMint, MAT_GLOW);

  // Broad multi-tiered bioluminescent cyan-indigo umbrella canopy (rx=50, rz=49 -> width 3.26m+!)
  stampGilledMushroomCanopy(g, {
    cx: cx + 1,
    cz: cz + 1,
    gillY: 79,
    rx: 49,
    rz: 48,
    domeH: 27,
    gillCount: 28,
    gillA: P.glowCyanBright,
    gillB: P.glowAquaMint,
    capEdge: P.capMidnight,
    capMid: P.capTealDeep,
    capTop: P.capIndigo,
    spotMat: P.glowIceWhite,
    dewMat: P.glowAquaMint,
  });

  // 3 companion juvenile sprout mushrooms around the mossy root buttresses
  const sprouts = [
    [cx - 28, cz + 16, 26, 12, 8],
    [cx + 27, cz - 18, 23, 11, 7],
    [cx + 14, cz + 29, 20, 10, 6],
  ];
  for (const [sx, sz, topY, cr, ch] of sprouts) {
    strand(g, [[sx + (cx - sx) * 0.25, 6, sz + (cz - sz) * 0.25], [sx, topY + 2, sz]], P.stalkCream, 2.4);
    stampGilledMushroomCanopy(g, {
      cx: sx,
      cz: sz,
      gillY: topY,
      rx: cr,
      rz: cr,
      domeH: ch,
      gillCount: 12,
      gillA: P.glowEmerald,
      gillB: P.glowCyanBright,
      capEdge: P.capMidnight,
      capMid: P.glowCyanDeep,
      capTop: P.capIndigo,
      spotMat: P.glowAquaMint,
    });
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * W08 Natural Subterranean Bedrock Root & Submerged Bounds Helpers
 * ========================================================================== */

function shiftSubmergedHandle(h, yShift) {
  if (!h || !yShift) return h;
  if (h.object3D && Array.isArray(h.object3D.buffers)) {
    for (const buf of h.object3D.buffers) {
      const pos = buf && buf.positions;
      if (pos && typeof pos.length === 'number') {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += yShift;
        }
      }
    }
  }
  if (h.bounds && h.bounds.min && h.bounds.max) {
    h.bounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + yShift).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + yShift).toFixed(5),
        z: h.bounds.max.z,
      },
    };
  }
  return h;
}

function qPaint4(mat) {
  return (x, y, z) => mat(x & ~3, y & ~1, z & ~3);
}

/**
 * Sculpts asymmetric 4-to-5-claw jagged cavern bedrock & mycelial taproot spurs reaching y = 0
 * with deep concave bays between claws so zero flat coaster disk can ever form.
 */
function sculptNaturalRootClaws1(g, {
  cx,
  cz,
  sink,
  coreR = 11,
  coreTop = 8,
  rockDark = P.basaltAbyss,
  rockMid = P.slateDamp,
  veinMat = null,
  claws = [],
}) {
  // Central tapered taproot anchor descending cleanly to y = 0
  for (let y = 0; y <= sink + coreTop; y += 1) {
    const t = y / Math.max(1, sink + coreTop);
    const r = coreR * (0.42 + 0.58 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5));
    g.ellipsoid(cx, y, cz, r, 1.15, r * 0.92, y < sink - 2 ? rockDark : rockMid, 1);
  }

  for (let i = 0; i < claws.length; i += 1) {
    const [ang, reach, r0, riseTop, tipY = 0] = claws[i];
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const xMid = cx + ca * reach * 0.54 + Math.sin(i * 2.1) * 2.2;
    const zMid = cz + sa * reach * 0.54 - Math.cos(i * 1.7) * 2.2;
    const xTip = cx + ca * reach;
    const zTip = cz + sa * reach;

    strand(
      g,
      [
        [cx + ca * (coreR * 0.45), sink + riseTop, cz + sa * (coreR * 0.45)],
        [xMid, Math.round((sink + tipY) * 0.52) + 2, zMid],
        [xTip, tipY + 1, zTip],
      ],
      i % 2 === 0 ? rockMid : rockDark,
      r0,
      1
    );
    // Anchor fang reaching y = tipY (at least two claws have tipY === 0)
    g.ellipsoid(xTip, tipY + 1, zTip, Math.max(2.2, r0 * 0.72), 1.8, Math.max(2.2, r0 * 0.72), rockDark, 1);
    if (tipY === 0) {
      g.box(
        Math.round(xTip) - 1,
        0,
        Math.round(zTip) - 1,
        Math.round(xTip) + 1,
        2,
        Math.round(zTip) + 1,
        rockDark,
        1
      );
    }
    if (veinMat) {
      strand(
        g,
        [
          [cx + ca * (coreR * 0.55), sink + riseTop + 1, cz + sa * (coreR * 0.55)],
          [xMid, Math.round((sink + tipY) * 0.58) + 3, zMid],
          [cx + ca * (reach * 0.84), tipY + 3, cz + sa * (reach * 0.84)],
        ],
        veinMat,
        Math.max(1.0, r0 * 0.36),
        MAT_GLOW
      );
    }
  }
}

/**
 * Solid-core block-quantized bioluminescent mushroom canopy optimized for large giant-tree caps:
 * eliminates unseen internal hollow cavity surfaces while preserving scalloped rim, radial glowing
 * gill lamellae, multi-zone dome shading, star-spots, and luminescent rim droplets.
 */
function stampSolidVioletTreeCanopy(g, opts) {
  const {
    cx,
    cz,
    gillY,
    rx,
    rz,
    domeH,
    gillCount = 14,
    gillA,
    gillB,
    capEdge,
    capMid,
    capTop,
    spotMat = null,
    dewMat = null,
  } = opts;

  const maxRx = Math.ceil(rx) + 2;
  const maxRz = Math.ceil(rz) + 2;

  for (let dz = -maxRz; dz <= maxRz; dz += 1) {
    for (let dx = -maxRx; dx <= maxRx; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const scallop = 1 + 0.045 * Math.sin(ang * 10);
      const norm = Math.hypot(dx / (rx * scallop), dz / (rz * scallop));
      if (norm > 1.0) continue;

      if (norm > 0.90) {
        const drop = norm > 0.95 ? 1 : 0;
        setV(g, cx + dx, gillY - drop, cz + dz, capEdge, 1);
      } else {
        const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * gillCount * 2);
        const isBlade = sector % 2 === 0 && norm > 0.22 && norm < 0.86;
        setV(g, cx + dx, gillY, cz + dz, isBlade ? gillA : gillB, MAT_GLOW);
        if (isBlade) {
          setV(g, cx + dx, gillY - 1, cz + dz, gillA, MAT_GLOW);
        }
      }
    }
  }

  // Solid-core curved dome (zero hidden internal wall/ceiling triangles -> crisp greedy-meshed quads!)
  for (let dy = 1; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const profile = Math.cos(t * Math.PI * 0.48) + (t > 0.7 ? 0.13 * (1 - t) : 0);
    const curRx = rx * profile;
    const curRz = rz * profile;
    const bx = Math.ceil(curRx) + 2;
    const bz = Math.ceil(curRz) + 2;
    for (let dz = -bz; dz <= bz; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const scallop = t < 0.30 ? 1 + 0.04 * Math.sin(ang * 10) : 1;
        const norm = Math.hypot(dx / Math.max(1, curRx * scallop), dz / Math.max(1, curRz * scallop));
        if (norm > 1.0) continue;

        const spot =
          spotMat &&
          dy >= 3 &&
          norm > 0.42 &&
          (Math.floor((dx + 64) / 6) * 13 + Math.floor((dz + 64) / 6) * 17 + Math.floor(dy / 4) * 7) % 17 === 0;
        const mat = spot ? spotMat : t < 0.34 ? capEdge : t < 0.74 ? capMid : capTop;
        setV(g, cx + dx, gillY + dy, cz + dz, mat, spot ? MAT_GLOW : 1);
      }
    }
  }

  if (dewMat) {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + 0.22;
      const px = Math.round(cx + Math.cos(a) * (rx * 0.93));
      const pz = Math.round(cz + Math.sin(a) * (rz * 0.93));
      strand(g, [[px, gillY, pz], [px, gillY - 3 - (k % 2), pz]], dewMat, 0.85, MAT_GLOW);
    }
  }
}

/* ============================================================================
 * 2. Twin-Tiered Violet Cap Mushroom Tree (c10_udk_fungi_twin_violet_cap_tree)
 *    ID contains tree -> POLE_TREE gate active!
 *    Deep natural 4-claw woody-mycelial bedrock roots (minY <= -0.35m, zero coaster disk)
 *    + solid-core quantized canopies keeping LOD0 <= 150,000v and LOD1 <= 45,000v.
 * ========================================================================== */
export function buildTwinVioletCapTree(id, ctx = {}) {
  const vs = 0.032;
  const sink = 12; // -12 * 0.032 = -0.384m <= -0.35m
  const g = grid(122, 126, 120, vs);
  const cx = 61;
  const cz = 60;

  const qWoodDark = qPaint4(P.fungalWoodDark);
  const qWoodMid = qPaint4(P.fungalWoodMid);
  const qStalkTaupe = qPaint4(P.stalkTaupe);
  const qStalkIvory = qPaint4(P.stalkIvory);
  const qCapDeep = qPaint4(P.capVioletDeep);
  const qCapRoyal = qPaint4(P.capVioletRoyal);
  const qCapOrchid = qPaint4(P.capOrchid);
  const qAmethystMid = qPaint4(P.amethystMid);
  const qAmethystCrown = qPaint4(P.amethystCrown);
  const qBasalt = qPaint4(P.basaltWet);
  const qSlate = qPaint4(P.slateDamp);

  // Asymmetric 4-claw woody-mycelial & fractured-basalt bedrock taproots reaching y = 0 (no coaster disk!)
  sculptNaturalRootClaws1(g, {
    cx,
    cz,
    sink,
    coreR: 10.5,
    coreTop: 9,
    rockDark: qBasalt,
    rockMid: qSlate,
    veinMat: P.glowViolet,
    claws: [
      [0.24, 28, 4.2, 8, 0],
      [1.72, 24, 3.8, 7, 1],
      [3.18, 30, 4.4, 9, 0],
      [4.78, 25, 3.9, 7, 0],
    ],
  });

  // Arching woody buttress roots clasping the bedrock spurs into the twin trunk collar
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.35;
    const reach = 21 + (i % 2) * 5;
    strand(
      g,
      [
        [cx + Math.cos(a) * reach, 3 + (i % 2) * 2, cz + Math.sin(a) * reach],
        [cx + Math.cos(a) * (reach * 0.55), sink + 5, cz + Math.sin(a) * (reach * 0.55)],
        [cx + Math.cos(a) * 5, sink + 17, cz + Math.sin(a) * 5],
      ],
      i % 2 === 0 ? qWoodMid : qWoodDark,
      2.6,
      1
    );
  }

  // Primary tall woody fungal trunk leaning (-10, -4) to support high royal-violet canopy
  strand(
    g,
    [
      [cx, sink + 4, cz],
      [cx - 5, sink + 28, cz - 2],
      [cx - 12, sink + 58, cz - 5],
      [cx - 10, sink + 87, cz - 4],
    ],
    qWoodMid,
    5.8
  );
  strand(g, [[cx - 11, sink + 56, cz - 5], [cx - 10, sink + 89, cz - 4]], qStalkIvory, 4.5);
  stampProfileStack(g, cx - 11, cz - 5, [[sink + 60, 10], [sink + 63, 7.0]], P.glowMagenta, MAT_GLOW);

  // Secondary interdependent trunk curving (+17, +13) to support lower overlapping violet canopy
  strand(
    g,
    [
      [cx + 3, sink + 8, cz + 2],
      [cx + 12, sink + 26, cz + 8],
      [cx + 18, sink + 44, cz + 14],
      [cx + 17, sink + 55, cz + 13],
    ],
    qStalkTaupe,
    4.5
  );

  // Upper primary star-spotted amethyst-violet canopy
  stampSolidVioletTreeCanopy(g, {
    cx: cx - 10,
    cz: cz - 4,
    gillY: sink + 85,
    rx: 40,
    rz: 39,
    domeH: 21,
    gillCount: 15,
    gillA: P.glowViolet,
    gillB: P.glowGoldVein,
    capEdge: qCapDeep,
    capMid: qCapRoyal,
    capTop: qCapOrchid,
    spotMat: P.glowGoldVein,
    dewMat: P.glowViolet,
  });

  // Lower overlapping secondary magenta-violet canopy
  stampSolidVioletTreeCanopy(g, {
    cx: cx + 17,
    cz: cz + 13,
    gillY: sink + 53,
    rx: 33,
    rz: 32,
    domeH: 18,
    gillCount: 13,
    gillA: P.glowMagenta,
    gillB: P.glowViolet,
    capEdge: qCapDeep,
    capMid: qAmethystMid,
    capTop: qCapRoyal,
    spotMat: P.glowIceWhite,
    dewMat: P.glowMagenta,
  });

  // Third low flank sprout canopy on (-X, -Z) rooted directly into a root spur
  strand(g, [[cx - 11, sink + 5, cz - 12], [cx - 23, sink + 26, cz - 21]], qStalkIvory, 2.6);
  stampSolidVioletTreeCanopy(g, {
    cx: cx - 23,
    cz: cz - 21,
    gillY: sink + 25,
    rx: 17,
    rz: 17,
    domeH: 10,
    gillCount: 10,
    gillA: P.glowAquaMint,
    gillB: P.glowViolet,
    capEdge: qCapDeep,
    capMid: qCapRoyal,
    capTop: qAmethystCrown,
    spotMat: P.glowMagenta,
  });

  ensureSingleComponent(g, cx, sink + 2, cz);
  return shiftSubmergedHandle(finish(id, g, ctx), -sink * vs);
}

/* ============================================================================
 * 3. Arch-Draped Luminous Spore Vine (`c10_udk_fungi_hanging_spore_vine`)
 *    Target: Grounded karst stone arch suspending beaded glowing spore vines, Y >= 38
 * ========================================================================== */
export function buildHangingSporeVine(id, ctx = {}) {
  const g = grid(84, 78, 58, 0.026);

  // Grounded karst cavern floor shelf & turquoise seepage pool uniting both arch piers (y = 0..10, z = 7..51)
  g.ellipsoid(42, 4, 29, 36, 5, 22, P.basaltWet);
  g.ellipsoid(42, 6, 29, 24, 3, 15, P.darkRiverEddy, MAT_GLOW);
  g.ellipsoid(16, 8, 25, 13, 6, 13, P.limestoneDark);
  g.ellipsoid(68, 8, 33, 13, 6, 13, P.limestoneDark);

  // Sweeping diagonal karst stone cave-arch & secondary transverse rib (y = 6..70)
  strand(
    g,
    [
      [14, 7, 23],
      [17, 34, 24],
      [28, 58, 27],
      [43, 67, 29],
      [58, 59, 31],
      [67, 35, 33],
      [69, 7, 34],
    ],
    P.limestoneWarm,
    6.4
  );
  strand(
    g,
    [
      [25, 54, 16],
      [42, 68, 29],
      [57, 56, 43],
    ],
    P.calciteCream,
    4.6
  );
  // Mossy fungal-root cushion saddle atop the keystone arch
  g.ellipsoid(43, 70, 29, 16, 4.5, 11, P.mossDeepTeal);

  // 9 hanging luminescent beaded spore-vine curtains anchored cleanly into the arch underside
  const vines = [
    [24, 54, 25, 22, P.glowEmerald],
    [30, 60, 26, 16, P.glowAquaMint],
    [36, 64, 28, 13, P.glowCyanBright],
    [42, 66, 29, 15, P.glowViolet],
    [48, 65, 30, 12, P.glowAquaMint],
    [54, 61, 31, 18, P.glowEmerald],
    [60, 55, 32, 24, P.glowGoldVein],
    [34, 58, 21, 23, P.glowCyanBright],
    [50, 59, 37, 21, P.glowViolet],
  ];
  for (const [vx, topY, vz, botY, podMat] of vines) {
    const swayX = vx + ((vz % 3) - 1) * 2;
    strand(
      g,
      [
        [vx, topY + 2, vz],
        [swayX, Math.round((topY + botY) * 0.5), vz + 1],
        [vx, botY, vz],
      ],
      P.vineEmerald,
      1.1
    );
    for (let py = topY - 6; py >= botY + 2; py -= 7) {
      const t = (topY - py) / Math.max(1, topY - botY);
      const bx = Math.round(vx + (swayX - vx) * Math.sin(t * Math.PI));
      g.ellipsoid(bx, py, vz, 2.3, 3.0, 2.3, podMat, MAT_GLOW);
    }
    g.ellipsoid(vx, botY, vz, 2.8, 3.8, 2.8, P.glowIceWhite, MAT_GLOW);
  }

  // Catenary glowing vine bridge draped between mid-piers + floor sprout pods
  strand(g, [[19, 36, 24], [42, 26, 29], [65, 36, 33]], P.glowEmerald, 1.2, MAT_GLOW);
  for (const [fx, fz] of [
    [26, 36],
    [55, 20],
  ]) {
    strand(g, [[fx, 6, fz], [fx, 15, fz]], P.stalkIvory, 1.5);
    g.ellipsoid(fx, 17, fz, 3.2, 3.5, 3.2, P.glowAquaMint, MAT_GLOW);
  }

  ensureSingleComponent(g, 42, 3, 29);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 4. Lattice-Cage Lantern Fungus Cluster (`c10_udk_fungi_lantern_glow_cluster`)
 * ========================================================================== */
export function buildLanternGlowCluster(id, ctx = {}) {
  const g = grid(72, 68, 68, 0.022);
  const cx = 36;
  const cz = 34;

  // Stepped wet shale & mossy cavern ledge (y = 0..14)
  stampCavernPlinth(g, cx, cz, 28, 26, 11, P.mossDeepTeal, P.darkRiverAbyss);
  g.ellipsoid(cx, 12, cz, 19, 4.5, 18, P.slateDamp);

  // 10 curved-stalk hanging bell-lantern mushrooms with openwork russet ribs & warm golden glowing cores!
  const lanterns = [
    [cx - 2, cz - 1, 58, 12, 3, 6.5, 9],
    [cx - 14, cz + 6, 48, -22, 12, 5.6, 8],
    [cx + 14, cz + 5, 50, 23, 11, 5.8, 8],
    [cx - 10, cz - 12, 44, -18, -19, 5.4, 7.5],
    [cx + 11, cz - 11, 46, 19, -18, 5.4, 7.5],
    [cx, cz + 14, 41, 1, 22, 5.2, 7],
    [cx - 19, cz - 2, 34, -26, -3, 4.6, 6.5],
    [cx + 19, cz - 1, 35, 26, -2, 4.6, 6.5],
    [cx - 7, cz + 17, 30, -11, 24, 4.4, 6],
    [cx + 8, cz - 18, 31, 12, -24, 4.4, 6],
  ];

  for (const [ idx, [bx, bz, archY, lxOff, lzOff, bellR, bellH] ] of lanterns.entries()) {
    const lx = cx + lxOff;
    const lz = cz + lzOff;
    // Shepherd's-crook curved stalk arching up to archY then dipping to bell crown (archY - 4)
    strand(
      g,
      [
        [bx, 11, bz],
        [Math.round((bx + lx) * 0.5), archY - 8, Math.round((bz + lz) * 0.5)],
        [Math.round(bx * 0.25 + lx * 0.75), archY, Math.round(bz * 0.25 + lz * 0.75)],
        [lx, archY - 4, lz],
      ],
      P.stalkIvory,
      1.6
    );
    const topY = archY - 4;
    // Glowing warm orange-gold inner lantern flame-core
    g.ellipsoid(
      lx,
      topY - Math.round(bellH * 0.52),
      lz,
      bellR * 0.62,
      bellH * 0.48,
      bellR * 0.62,
      idx % 2 === 0 ? P.glowGoldVein : P.glowLanternOrange,
      MAT_GLOW
    );
    // Bell cap crown & 5 openwork meridian cage ribs curving down to lower flared rim
    g.ellipsoid(lx, topY, lz, bellR * 0.65, 2.2, bellR * 0.65, P.woodearRusset);
    for (let r = 0; r < 5; r += 1) {
      const ra = (r / 5) * Math.PI * 2 + idx * 0.3;
      strand(
        g,
        [
          [lx + Math.cos(ra) * (bellR * 0.5), topY, lz + Math.sin(ra) * (bellR * 0.5)],
          [lx + Math.cos(ra) * bellR, topY - Math.round(bellH * 0.55), lz + Math.sin(ra) * bellR],
          [lx + Math.cos(ra) * (bellR * 0.86), topY - bellH, lz + Math.sin(ra) * (bellR * 0.86)],
        ],
        idx % 3 === 0 ? P.travertineAmber : P.woodearRusset,
        1.0
      );
    }
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 5. Branching White-Jade Coral Fungus (`c10_udk_fungi_coral_jade_tuft`)
 * ========================================================================== */
export function buildCoralJadeTuft(id, ctx = {}) {
  const g = grid(70, 68, 68, 0.022);
  const cx = 35;
  const cz = 34;

  // Wet travertine & mudstone reef base with turquoise seepage pockets (y = 0..13)
  stampCavernPlinth(g, cx, cz, 27, 26, 10, P.glowAquaMint, P.fluoriteTeal);
  g.ellipsoid(cx, 11, cz, 14, 4.5, 13, P.calciteCream);

  // 6 primary cream-ivory coral trunks bifurcating into 18 secondary & 36 glowing jade-aqua antler tips!
  for (let i = 0; i < 6; i += 1) {
    const a0 = (i / 6) * Math.PI * 2 + 0.2;
    const x1 = cx + Math.cos(a0) * 8;
    const z1 = cz + Math.sin(a0) * 8;
    const y1 = 23 + (i % 2) * 3;
    strand(g, [[cx + Math.cos(a0) * 3, 10, cz + Math.sin(a0) * 3], [x1, y1, z1]], P.calciteIvory, 3.0);

    for (const s1 of [-0.52, 0, 0.52]) {
      const a1 = a0 + s1;
      const reach2 = s1 === 0 ? 14 : 18;
      const x2 = cx + Math.cos(a1) * reach2;
      const z2 = cz + Math.sin(a1) * reach2;
      const y2 = y1 + 15 + (s1 === 0 ? 4 : 0);
      strand(g, [[x1, y1, z1], [x2, y2, z2]], P.calcitePearl, 2.1);

      for (const s2 of [-0.36, 0.36]) {
        const a2 = a1 + s2;
        const reach3 = reach2 + 7;
        const x3 = cx + Math.cos(a2) * reach3;
        const z3 = cz + Math.sin(a2) * reach3;
        const y3 = Math.min(64, y2 + 16 + ((i + (s2 > 0 ? 2 : 0)) % 5));
        const tipMat = (i + (s1 === 0 ? 1 : 0)) % 2 === 0 ? P.glowAquaMint : P.fluoriteSeafoam;
        strand(g, [[x2, y2, z2], [x3, y3, z3]], tipMat, 1.4, MAT_GLOW);
        g.ellipsoid(x3, y3 + 1, z3, 1.8, 2.4, 1.8, P.glowIceWhite, MAT_GLOW);
      }
    }
  }
  // Central tall jade-ivory coral spire cluster
  strand(g, [[cx, 11, cz], [cx - 2, 36, cz + 1], [cx - 4, 58, cz + 3]], P.calcitePearl, 2.2);
  strand(g, [[cx - 2, 36, cz + 1], [cx + 4, 62, cz - 2]], P.glowAquaMint, 1.6, MAT_GLOW);

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 6. Spore-Plume Gray Puffball Mound (`c10_udk_fungi_mist_puffball_mound`)
 * ========================================================================== */
export function buildMistPuffballMound(id, ctx = {}) {
  const g = grid(72, 66, 68, 0.024);
  const cx = 36;
  const cz = 34;

  // Cracked basalt & mycelial soil bed (y = 0..10)
  stampCavernPlinth(g, cx, cz, 29, 27, 9, P.glowEmerald, P.darkRiverAbyss);

  // 6 clustered crackled ash-grey & amber-warted puffball bodies with apical crater vents
  const puffballs = [
    { x: cx - 3, z: cz + 1, baseY: 8, rx: 15, ry: 12, rz: 14, plumeH: 30 },
    { x: cx + 14, z: cz - 6, baseY: 8, rx: 10.5, ry: 9, rz: 10, plumeH: 20 },
    { x: cx - 15, z: cz - 10, baseY: 7, rx: 9.5, ry: 8, rz: 9, plumeH: 14 },
    { x: cx + 8, z: cz + 13, baseY: 7, rx: 8.5, ry: 7.5, rz: 8.5, plumeH: 0 },
    { x: cx - 17, z: cz + 11, baseY: 7, rx: 7, ry: 6, rz: 7, plumeH: 0 },
    { x: cx + 2, z: cz - 16, baseY: 7, rx: 6.5, ry: 5.5, rz: 6.5, plumeH: 0 },
  ];

  for (const pb of puffballs) {
    const cy = pb.baseY + Math.round(pb.ry * 0.72);
    g.ellipsoid(pb.x, cy, pb.z, pb.rx, pb.ry, pb.rz, (u, v, w) => {
      const cell = (Math.floor(u / 3) * 7 + Math.floor(v / 3) * 11 + Math.floor(w / 3) * 13) % 7;
      return cell === 0 ? P.puffballCrack(u, v, w) : cell <= 3 ? P.puffballAsh(u, v, w) : P.puffballEarth(u, v, w);
    });

    const ventY = cy + Math.round(pb.ry) - 1;
    // Raised crater lip + recessed glowing amber-gold inner spore cavity
    stampProfileStack(g, pb.x, pb.z, [[ventY - 2, pb.rx * 0.44], [ventY + 2, pb.rx * 0.34]], P.puffballCrack);
    g.ellipsoid(pb.x, ventY, pb.z, pb.rx * 0.25, 2.5, pb.rz * 0.25, P.glowLanternOrange, MAT_GLOW);

    // Connected billowing bioluminescent spore-mist cloud rising from active puffball craters!
    if (pb.plumeH > 0) {
      const pTop = ventY + pb.plumeH;
      strand(
        g,
        [
          [pb.x, ventY, pb.z],
          [pb.x + 3, ventY + Math.round(pb.plumeH * 0.45), pb.z - 2],
          [pb.x - 2, pTop, pb.z + 2],
        ],
        P.glowGoldVein,
        2.2,
        MAT_GLOW
      );
      for (const f of [0.35, 0.68, 1.0]) {
        const wy = Math.round(ventY + pb.plumeH * f);
        const wx = Math.round(pb.x + Math.sin(f * 4.2) * 3);
        const wz = Math.round(pb.z + Math.cos(f * 3.6) * 2);
        const pr = 3.2 + f * 3.4;
        g.ellipsoid(wx, wy, wz, pr, 2.8, pr, f > 0.7 ? P.glowAquaMint : P.glowGoldVein, MAT_GLOW);
      }
    }
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 7. Velvet Azure-Glow Moss Boulder (c10_udk_fungi_azure_moss_carpet)
 *    Undulating irregular mossy karst boulder clusters rooting down to minY <= -0.25m (non-disk!)
 * ========================================================================== */
export function buildAzureMossCarpet(id, ctx = {}) {
  const vs = 0.022;
  const sink = 13; // -13 * 0.022 = -0.286m <= -0.25m
  const g = grid(78, 74, 74, vs);

  // Irregular asymmetric karst & wet-basalt boulder root cluster reaching y = 0 (zero flat platter!)
  sculptNaturalRootClaws1(g, {
    cx: 37,
    cz: 35,
    sink,
    coreR: 10.5,
    coreTop: 8,
    rockDark: P.basaltAbyss,
    rockMid: P.basaltWet,
    veinMat: P.darkRiverEddy,
    claws: [
      [0.32, 27, 4.8, 7, 0],
      [1.96, 25, 4.4, 6, 0],
      [3.48, 26, 4.6, 8, 1],
      [5.02, 23, 4.2, 6, 0],
    ],
  });

  // 4 staggered irregular karst limestone & damp-slate boulder outcrops (non-concentric, non-disk!)
  g.ellipsoid(46, sink + 9, 41, 18, 8, 14, P.limestoneDark);
  g.ellipsoid(23, sink + 7, 43, 14, 7, 12, P.basaltWet);
  g.ellipsoid(51, sink + 6, 24, 14, 6.5, 11, P.slateDamp);
  g.ellipsoid(34, sink + 18, 34, 19, 9, 16, P.slateDamp);
  g.ellipsoid(26, sink + 27, 28, 15, 10, 13, P.limestoneWarm);

  // Trickling dark-river mineral water rill winding down the stepped karst boulders into a root crevice
  strand(
    g,
    [
      [26, sink + 35, 30],
      [36, sink + 23, 37],
      [46, sink + 13, 44],
      [55, sink + 3, 50],
    ],
    P.darkRiverEddy,
    2.3,
    MAT_GLOW
  );

  // Pillowy velvet cushions of glowing deep-teal, sapphire & cyan-azure moss blanketing every boulder
  const mossPads = [
    [25, sink + 36, 27, 13, 4.5, 11, P.mossAzure],
    [33, sink + 26, 33, 16, 4.5, 14, P.mossSapphire],
    [45, sink + 16, 41, 16, 4.0, 13, P.mossAzure],
    [24, sink + 13, 44, 12, 3.8, 11, P.glowCyanDeep],
    [50, sink + 9, 25, 12, 3.5, 10, P.mossSapphire],
    [21, sink + 10, 23, 11, 3.5, 10, P.mossDeepTeal],
  ];
  for (const [mx, my, mz, rx, ry, rz, mat] of mossPads) {
    g.ellipsoid(
      mx,
      my,
      mz,
      rx,
      ry,
      rz,
      (u, v, w) => (v > my + 1 ? P.glowCyanBright(u, v, w) : mat(u, v, w)),
      MAT_GLOW
    );
  }

  // 7 slender bioluminescent pin-mushrooms & spore-seta capsules rising from the velvet moss pads
  const pins = [
    [24, sink + 37, 26, sink + 52, 5.5],
    [29, sink + 36, 31, sink + 47, 4.5],
    [35, sink + 27, 31, sink + 42, 5.0],
    [43, sink + 17, 39, sink + 32, 4.8],
    [23, sink + 14, 43, sink + 27, 4.2],
    [51, sink + 10, 25, sink + 24, 4.2],
    [21, sink + 11, 23, sink + 23, 4.0],
  ];
  for (const [px, py, pz, topY, capR] of pins) {
    strand(g, [[px, py - 2, pz], [px - 1, Math.round((py + topY) * 0.5), pz + 1], [px, topY, pz]], P.stalkCream, 1.3);
    stampGilledMushroomCanopy(g, {
      cx: px,
      cz: pz,
      gillY: topY - 2,
      rx: capR,
      rz: capR,
      domeH: 4,
      gillCount: 8,
      gillA: P.glowAquaMint,
      gillB: P.glowViolet,
      capEdge: P.capVioletDeep,
      capMid: P.glowViolet,
      capTop: P.glowIceWhite,
    });
  }

  ensureSingleComponent(g, 37, sink + 3, 35);
  return shiftSubmergedHandle(finish(id, g, ctx), -sink * vs);
}

/* ============================================================================
 * 8. Gold-Veined Spiral Pagoda Nightcap (c10_udk_fungi_spiral_goldvein_shroom)
 *    Zero coaster disk + deep irregular mycelial slate root-spurs reaching minY <= -0.28m
 * ========================================================================== */
export function buildSpiralGoldveinShroom(id, ctx = {}) {
  const vs = 0.026;
  const sink = 12; // -12 * 0.026 = -0.312m <= -0.28m
  const g = grid(78, 92, 76, vs);
  const cx = 39;
  const cz = 38;

  // Deep asymmetric 4-claw slate & golden-mycelium root-spurs diving to y = 0 (zero coaster platter!)
  sculptNaturalRootClaws1(g, {
    cx,
    cz,
    sink,
    coreR: 9.5,
    coreTop: 8,
    rockDark: P.basaltAbyss,
    rockMid: P.slateDamp,
    veinMat: P.glowGoldVein,
    claws: [
      [0.42, 23, 3.8, 7, 0],
      [1.88, 21, 3.4, 6, 1],
      [3.36, 24, 3.9, 8, 0],
      [4.95, 20, 3.5, 6, 0],
    ],
  });
  // Irregular mossy slate & travertine root-crown knots under the 3 fungal stems
  g.ellipsoid(cx + 10, sink + 4, cz + 8, 7.5, 5.0, 6.5, P.slateDamp);
  g.ellipsoid(cx - 11, sink + 4, cz - 8, 7.0, 4.8, 6.5, P.mossDeepTeal);

  function stampSpiralFunnelShroom(bx, bz, tx, tz, baseY, topY, maxR, twistSign = 1) {
    strand(
      g,
      [
        [bx, baseY, bz],
        [Math.round((bx + tx) * 0.5 + twistSign * 2), Math.round((baseY + topY) * 0.45), Math.round((bz + tz) * 0.5)],
        [tx, baseY + Math.round((topY - baseY) * 0.62), tz],
      ],
      P.stalkIvory,
      maxR * 0.2
    );

    const funnelStart = baseY + Math.round((topY - baseY) * 0.42);
    const hSpan = topY - funnelStart;
    for (let dy = 0; dy <= hSpan; dy += 1) {
      const t = dy / Math.max(1, hSpan);
      const outerR = maxR * (0.22 + 0.78 * Math.pow(t, 1.25));
      const innerR = t > 0.45 ? outerR * 0.68 * ((t - 0.45) / 0.55) : 0;
      const rc = Math.ceil(outerR) + 3;

      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const spiralWave = Math.sin(ang * 3 - t * 5.2 * twistSign) * (1.8 * t);
          const dist = Math.hypot(dx, dz);
          if (dist > outerR + spiralWave || dist < innerR) continue;

          const veinPhase = ((ang * twistSign - t * 3.6) % ((Math.PI * 2) / 6) + (Math.PI * 2) / 6) % ((Math.PI * 2) / 6);
          const isGoldVein = veinPhase < 0.19 || dist > outerR + spiralWave - 1.15;
          const mat = isGoldVein
            ? t > 0.75
              ? P.glowGoldVein
              : P.glowLanternOrange
            : t > 0.65
              ? P.capVioletRoyal
              : P.capMidnight;
          setV(g, tx + dx, funnelStart + dy, tz + dz, mat, isGoldVein ? MAT_GLOW : 1);
        }
      }
    }
  }

  stampSpiralFunnelShroom(cx, cz, cx - 2, cz + 1, sink + 5, sink + 72, 24, 1);
  stampSpiralFunnelShroom(cx + 10, cz + 8, cx + 16, cz + 12, sink + 4, sink + 47, 14, -1);
  stampSpiralFunnelShroom(cx - 11, cz - 8, cx - 16, cz - 12, sink + 4, sink + 38, 12, 1);

  ensureSingleComponent(g, cx, sink + 2, cz);
  return shiftSubmergedHandle(finish(id, g, ctx), -sink * vs);
}

/* ============================================================================
 * 9. Mycelium-Wrapped Weathering Rock (c10_udk_fungi_mycelium_root_rock)
 *    Zero coaster disk + deep riven basalt & braided mycelium root-spurs reaching minY <= -0.30m
 * ========================================================================== */
export function buildMyceliumRootRock(id, ctx = {}) {
  const vs = 0.025;
  const sink = 13; // -13 * 0.025 = -0.325m <= -0.30m
  const g = grid(74, 84, 70, vs);
  const cx = 37;
  const cz = 35;

  // Deep riven dark-basalt bedrock root claws & glowing cyan mycelial taproots reaching y = 0
  sculptNaturalRootClaws1(g, {
    cx,
    cz,
    sink,
    coreR: 9.5,
    coreTop: 9,
    rockDark: P.basaltAbyss,
    rockMid: P.basaltWet,
    veinMat: P.glowAquaMint,
    claws: [
      [0.20, 24, 4.0, 8, 0],
      [1.75, 22, 3.6, 7, 0],
      [3.28, 25, 4.2, 9, 0],
      [4.88, 21, 3.7, 7, 1],
    ],
  });

  // Irregular fractured basalt crags flanking the glowing fissure gap (non-disk!)
  g.ellipsoid(cx - 11, sink + 6, cz + 6, 9, 6, 8, P.basaltWet);
  g.ellipsoid(cx + 11, sink + 5, cz - 7, 8.5, 5.5, 7.5, P.slateDamp);

  // Riven upper cavern stone monolith suspended above glowing fissure gap
  g.ellipsoid(cx - 2, sink + 36, cz + 1, 17, 17, 15, (u, v, w) =>
    (u + v) % 6 === 0 ? P.limestoneWarm(u, v, w) : P.limestoneDark(u, v, w)
  );
  g.ellipsoid(cx + 7, sink + 42, cz - 4, 12, 13, 11, P.slateDamp);
  g.ellipsoid(cx, sink + 24, cz, 8, 4, 8, P.glowAquaMint, MAT_GLOW);

  // 12 thick braided silver-white & glowing pale-cyan mycelial root cables binding monolith deep into bedrock spurs
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const twist = a + 0.55 * (i % 2 === 0 ? 1 : -1);
    const glow = i % 3 === 0;
    const rootY = i % 3 === 0 ? 2 : sink + 4;
    const rootR = i % 3 === 0 ? 21 : 18;
    strand(
      g,
      [
        [cx + Math.cos(a) * rootR, rootY, cz + Math.sin(a) * (rootR * 0.92)],
        [cx + Math.cos(a + 0.2) * 14, sink + 17, cz + Math.sin(a + 0.2) * 13],
        [cx + Math.cos(twist) * 18, sink + 35, cz + Math.sin(twist) * 16],
        [cx + Math.cos(twist + 0.3) * 10, sink + 51, cz + Math.sin(twist + 0.3) * 9],
      ],
      glow ? P.glowAquaMint : P.stalkCream,
      i % 2 === 0 ? 2.1 : 1.6,
      glow ? MAT_GLOW : 1
    );
  }

  // Crimson-amber small umbrella mushrooms sprouting from the upper mycelial knots
  for (const [mx, my, mz, mr] of [
    [cx - 4, sink + 52, cz + 2, 7.5],
    [cx + 8, sink + 54, cz - 3, 6.0],
    [cx - 14, sink + 40, cz + 9, 5.5],
    [cx + 15, sink + 35, cz + 7, 5.5],
  ]) {
    strand(g, [[mx, my - 3, mz], [mx, my + 7, mz]], P.stalkIvory, 1.5);
    stampGilledMushroomCanopy(g, {
      cx: mx,
      cz: mz,
      gillY: my + 6,
      rx: mr,
      rz: mr,
      domeH: 4,
      gillCount: 10,
      gillA: P.glowGoldVein,
      gillB: P.glowLanternOrange,
      capEdge: P.woodearMahogany,
      capMid: P.woodearRusset,
      capTop: P.glowLanternOrange,
    });
  }

  ensureSingleComponent(g, cx, sink + 3, cz);
  return shiftSubmergedHandle(finish(id, g, ctx), -sink * vs);
}

/* ============================================================================
 * 10. Tiered Fan-Shelf Woodear Reef (`c10_udk_fungi_fan_woodear_reef`)
 * ========================================================================== */
export function buildFanWoodearReef(id, ctx = {}) {
  const g = grid(76, 70, 66, 0.025);
  const cx = 36;
  const cz = 30;

  // Mineralized deadwood trunk & wet seepage rock pillar (y = 0..64)
  stampCavernPlinth(g, cx, cz, 28, 24, 10, P.mossDeepTeal, P.darkRiverEddy);
  strand(
    g,
    [
      [cx - 2, 7, cz - 3],
      [cx - 4, 28, cz - 4],
      [cx - 1, 48, cz - 3],
      [cx + 2, 64, cz - 2],
    ],
    P.fungalWoodDark,
    8.5
  );
  strand(g, [[cx + 6, 8, cz - 2], [cx + 9, 38, cz - 1]], P.limestoneDark, 5.5);

  // 11 cantilevered crescent/fan-shaped bracket shelves spiraling around the reef trunk!
  const shelves = [
    [14, -0.9, 24, 16],
    [18, 0.3, 25, 17],
    [23, 1.4, 23, 15],
    [28, -1.8, 21, 14],
    [33, -0.3, 23, 15],
    [38, 0.85, 22, 15],
    [43, 2.1, 19, 13],
    [48, -1.1, 19, 13],
    [53, 0.15, 18, 12],
    [57, 1.25, 15, 11],
    [61, -0.4, 13, 9],
  ];

  for (const [sy, dirA, fanR, fanW] of shelves) {
    const ax = cx + Math.cos(dirA) * 5;
    const az = cz - 3 + Math.sin(dirA) * 5;
    const bx = Math.ceil(fanR) + 3;
    for (let dz = -bx; dz <= bx; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > fanR || dist < 2) continue;
        const ang = Math.atan2(dz, dx);
        let dAng = Math.abs(ang - dirA);
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const halfSpread = 0.88 + (fanW / 40);
        if (dAng > halfSpread) continue;

        const norm = dist / fanR;
        const waveY = Math.round(Math.sin(ang * 7) * 1.1 * norm);
        const band = Math.floor(norm * 5);
        const isMargin = norm > 0.87;
        const mat = isMargin
          ? P.glowGoldVein
          : band % 2 === 0
            ? P.woodearMahogany
            : band === 3
              ? P.woodearPlum
              : P.woodearRusset;
        for (let ty = 0; ty <= (norm < 0.45 ? 2 : 1); ty += 1) {
          setV(g, ax + dx, sy + waveY + ty, az + dz, mat, isMargin ? MAT_GLOW : 1);
        }
      }
    }
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 11. Crystal-Speckled Translucent Jelly Fungus (`c10_udk_fungi_speckled_jelly_cap`)
 * ========================================================================== */
export function buildSpeckledJellyCap(id, ctx = {}) {
  const g = grid(72, 66, 70, 0.022);
  const cx = 36;
  const cz = 35;

  // Crystal-flecked damp shale & moss rock base (y = 0..11)
  stampCavernPlinth(g, cx, cz, 28, 27, 10, P.glowAquaMint, P.darkRiverEddy);

  // 5 plump translucent lobed gelatinous jelly-mushroom domes dotted with raised pearl/gold star speckles!
  const jellies = [
    [cx, cz, 38, 20, 21],
    [cx - 15, cz + 10, 25, 13, 14],
    [cx + 15, cz + 8, 27, 13.5, 14],
    [cx - 11, cz - 13, 22, 12, 12],
    [cx + 12, cz - 12, 24, 12.5, 13],
  ];

  for (const [jx, jz, gillY, capR, domeH] of jellies) {
    // Fluted translucent ice-cyan gelatinous stem
    strand(g, [[jx + (cx - jx) * 0.25, 8, jz + (cz - jz) * 0.25], [jx, gillY + 4, jz]], P.glowIceJelly, capR * 0.26, MAT_GLOW);

    // Lobed translucent rose-violet & glacier-cyan jelly cushion dome
    const rc = Math.ceil(capR) + 3;
    for (let dy = -3; dy <= domeH; dy += 1) {
      const t = Math.max(0, dy) / domeH;
      const skirt = dy < 0 ? 1 - Math.abs(dy) * 0.05 : Math.cos(t * Math.PI * 0.47);
      const curR = capR * skirt;
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const lobe = 1 + 0.08 * Math.cos(ang * 8);
          const norm = Math.hypot(dx, dz) / Math.max(1, curR * lobe);
          if (norm > 1.0) continue;
          if (dy > 1 && dy < domeH - 2 && norm < 0.68) continue;

          const speckle =
            dy >= 2 &&
            (Math.floor((dx + 40) / 4) * 11 + Math.floor((dz + 40) / 4) * 17 + Math.floor(dy / 3) * 5) % 13 === 0;
          const mat = speckle
            ? (dx + dz) % 2 === 0
              ? P.glowGoldVein
              : P.glowIceWhite
            : t < 0.42
              ? P.glowIceJelly
              : t < 0.78
                ? P.glowRoseJelly
                : P.amethystCrown;
          setV(g, jx + dx, gillY + dy, jz + dz, mat, MAT_GLOW);
          if (speckle && norm > 0.78) {
            setV(g, jx + dx, gillY + dy + 1, jz + dz, P.glowIceWhite, MAT_GLOW);
          }
        }
      }
    }
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 12. Subterranean River Phosphor Algae Shoal (`c10_udk_fungi_darkriver_glow_algae`)
 *     Target: Dark-river reef shoal, swaying glowing blue-green algae & bubble steps, Y >= 38
 * ========================================================================== */
export function buildDarkriverGlowAlgae(id, ctx = {}) {
  const g = grid(80, 58, 76, 0.024);

  // Magnetite-cobble dark-river basin (y = 0..8) + stepped karst riverside rock stack (y = 0..44)
  g.ellipsoid(40, 4, 38, 35, 4.5, 33, P.magnetiteDark);
  g.ellipsoid(45, 6, 41, 28, 3.0, 26, P.darkRiverAbyss);
  g.ellipsoid(48, 7, 43, 22, 2.2, 20, P.darkRiverEddy, MAT_GLOW);

  // Stepped karst cascade boulders along the (-X, -Z) riverbank rising to y = 44
  g.ellipsoid(23, 11, 28, 17, 9, 18, P.basaltWet);
  g.ellipsoid(20, 22, 24, 13, 10, 14, P.slateDamp);
  g.ellipsoid(18, 35, 22, 9, 10, 10, P.limestoneDark);
  strand(g, [[19, 41, 23], [27, 26, 30], [36, 12, 37]], P.glowCyanDeep, 2.5, MAT_GLOW);

  // Floating phosphor algae mats & 12 swaying vertical/arching bioluminescent kelp-algae fronds (y = 7..53!)
  for (const [ax, az, rx, rz, mat] of [
    [44, 34, 11, 8, P.glowEmerald],
    [55, 47, 10, 9, P.glowAquaMint],
    [35, 51, 10, 8, P.fluoriteEmerald],
  ]) {
    g.ellipsoid(ax, 8, az, rx, 2.0, rz, mat, MAT_GLOW);
  }

  const fronds = [
    [34, 33, 52, P.glowEmerald],
    [40, 30, 49, P.glowAquaMint],
    [47, 36, 46, P.glowCyanBright],
    [53, 44, 44, P.glowEmerald],
    [43, 48, 47, P.glowAquaMint],
    [34, 49, 42, P.fluoriteSeafoam],
    [58, 50, 38, P.glowCyanBright],
    [28, 41, 45, P.glowEmerald],
    [50, 29, 41, P.glowAquaMint],
    [38, 39, 53, P.glowIceWhite],
  ];
  for (const [ idx, [fx, fz, topY, fMat] ] of fronds.entries()) {
    const midY = Math.round((7 + topY) * 0.52);
    const sway = (idx % 2 === 0 ? 1 : -1) * 4;
    strand(
      g,
      [
        [fx, 7, fz],
        [fx + sway, midY, fz + 3],
        [fx - sway * 0.5, topY, fz + 5],
      ],
      fMat,
      1.5,
      MAT_GLOW
    );
    // Glowing gas-vesicle pearl floats along the upper algae frond!
    g.ellipsoid(fx + sway, midY + 3, fz + 3, 2.2, 2.2, 2.2, P.glowGoldVein, MAT_GLOW);
    g.ellipsoid(Math.round(fx - sway * 0.5), topY, fz + 5, 2.5, 2.8, 2.5, P.glowIceWhite, MAT_GLOW);
  }

  ensureSingleComponent(g, 40, 3, 38);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 13. Folded Calcite Flowstone Drapery (`c10_udk_karst_calcite_drapery`)
 * ========================================================================== */
export function buildCalciteDrapery(id, ctx = {}) {
  const g = grid(84, 82, 62, 0.028);

  // Scalloped travertine rimstone floor basin & dark cavern cliff backing (z = 8..54 -> 46+ Z span!)
  g.ellipsoid(42, 4, 31, 36, 5, 23, P.basaltWet);
  g.ellipsoid(42, 7, 36, 26, 3.5, 15, P.travertineAmber);
  g.ellipsoid(42, 9, 37, 21, 2.0, 11, P.fluoriteTeal, MAT_GLOW);

  // Steep tiered dark-limestone cliff spine & overhanging flowstone brow (y = 4..78, z = 10..34)
  g.box(12, 4, 11, 72, 72, 21, P.limestoneDark);
  g.ellipsoid(42, 71, 25, 31, 7, 15, P.limestoneWarm);
  g.ellipsoid(42, 74, 28, 26, 5, 13, P.calciteCream);

  // 8 wave-folded sinusoidal calcite & honey-amber flowstone curtains ("cave bacon" draperies!)
  const folds = [
    [18, 69, 20, 14, P.calciteIvory],
    [25, 72, 16, 16, P.travertineHoney],
    [32, 74, 13, 18, P.calcitePearl],
    [39, 75, 11, 19, P.travertineAmber],
    [46, 75, 14, 18, P.calciteIvory],
    [53, 74, 12, 17, P.travertineHoney],
    [60, 72, 17, 15, P.calcitePearl],
    [66, 69, 22, 13, P.calciteCream],
  ];

  for (const [ idx, [fx, topY, botY, depthSpan, foldMat] ] of folds.entries()) {
    for (let y = botY; y <= topY; y += 1) {
      const t = (topY - y) / Math.max(1, topY - botY);
      const reachZ = Math.round(depthSpan * (1 - Math.pow(t, 1.45)));
      const waveX = Math.round(Math.sin(y * 0.22 + idx) * 2.4);
      for (let dz = 0; dz <= reachZ; dz += 1) {
        const isEdge = dz >= reachZ - 1;
        const stripe = Math.floor((y + dz) / 4) % 3 === 0;
        const mat = isEdge ? P.calcitePearl : stripe ? P.travertineHoney : foldMat;
        setV(g, fx + waveX, y, 20 + dz, mat, isEdge && t > 0.7 ? MAT_GLOW : 1);
        setV(g, fx + waveX + 1, y, 20 + dz, mat, 1);
      }
    }
    // Glowing mineral water droplet at each drapery icicle tip + matching floor drip-spire stalagmite
    strand(g, [[fx, botY + 2, 21], [fx, botY - 2, 21]], P.glowAquaMint, 1.0, MAT_GLOW);
    stampProfileStack(g, fx, 36 + (idx % 3) * 3, [[7, 4.2], [15 + (idx % 3) * 3, 1.4]], P.calciteIvory);
  }

  ensureSingleComponent(g, 42, 4, 20);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. Terraced Karst Stalagmite Pillar (`c10_udk_karst_stalagmite_pillar`)
 * ========================================================================== */
export function buildStalagmitePillar(id, ctx = {}) {
  const g = grid(78, 88, 76, 0.03);
  const cx = 39;
  const cz = 38;

  // Wide scalloped lotus-petal rimstone pedestal & glowing turquoise spring basin (y = 0..15)
  stampCavernPlinth(g, cx, cz, 33, 32, 9, P.mossDeepTeal, P.darkRiverEddy);
  for (let p = 0; p < 10; p += 1) {
    const a = (p / 10) * Math.PI * 2;
    const lx = cx + Math.cos(a) * 24;
    const lz = cz + Math.sin(a) * 23;
    g.ellipsoid(lx, 10, lz, 8.5, 4.0, 8.5, P.calciteCream);
    g.ellipsoid(lx, 11.5, lz, 6.0, 2.0, 6.0, P.fluoriteTeal, MAT_GLOW);
  }

  // Towering terraced primary stalagmite column (y = 9..84) with 6 fluted flowstone drip-collars
  stampProfileStack(
    g,
    cx,
    cz,
    [
      [8, 17],
      [22, 13.5],
      [38, 10.5],
      [54, 7.8],
      [70, 5.0],
      [83, 2.2],
    ],
    (u, v, w) => (Math.floor(v / 6) % 2 === 0 ? P.travertineAmber(u, v, w) : P.calciteIvory(u, v, w))
  );
  for (const [cy, cr, offX, offZ] of [
    [20, 14.5, -3, 2],
    [32, 11.8, 3, -2],
    [45, 9.5, -2, -2],
    [58, 7.2, 2, 2],
    [70, 5.2, 0, -1],
  ]) {
    g.ellipsoid(cx + offX, cy, cz + offZ, cr, 2.6, cr, P.calcitePearl);
    g.ellipsoid(cx + offX * 1.4, cy + 1.5, cz + offZ * 1.4, cr * 0.55, 1.2, cr * 0.55, P.glowAquaMint, MAT_GLOW);
  }
  g.ellipsoid(cx, 84, cz, 2.4, 2.8, 2.4, P.glowIceWhite, MAT_GLOW);

  // 4 asymmetric companion stalagmite spires rising around the lotus terrace
  const companions = [
    [cx - 19, cz + 10, 54, 7.5],
    [cx + 18, cz - 11, 47, 7.0],
    [cx + 13, cz + 17, 36, 6.0],
    [cx - 14, cz - 17, 31, 5.5],
  ];
  for (const [sx, sz, topY, baseR] of companions) {
    stampProfileStack(
      g,
      sx,
      sz,
      [
        [8, baseR],
        [Math.round(topY * 0.55), baseR * 0.62],
        [topY, 1.6],
      ],
      P.calciteCream
    );
    g.ellipsoid(sx, topY + 1, sz, 1.8, 2.0, 1.8, P.calcitePearl, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 15. Slanted Amethyst Geode Spire Cluster (c10_udk_cryst_amethyst_slant_cluster)
 *     Zero coaster disk + asymmetric slanted amethyst host-rock root spurs reaching minY <= -0.30m
 * ========================================================================== */
export function buildAmethystSlantCluster(id, ctx = {}) {
  const vs = 0.026;
  const sink = 13; // -13 * 0.026 = -0.338m <= -0.30m
  const g = grid(80, 98, 76, vs);
  const cx = 40;
  const cz = 38;

  // Asymmetric diagonally-canted magnetite & dark-basalt geode root spurs reaching y = 0 (zero coaster disk!)
  sculptNaturalRootClaws1(g, {
    cx,
    cz,
    sink,
    coreR: 11,
    coreTop: 10,
    rockDark: P.basaltAbyss,
    rockMid: P.magnetiteDark,
    veinMat: P.glowViolet,
    claws: [
      [0.36, 26, 4.5, 9, 0],
      [1.82, 23, 4.0, 8, 1],
      [3.42, 28, 4.8, 10, 0],
      [4.96, 22, 4.1, 8, 0],
    ],
  });

  // Craggy canted obsidian-magnetite geode matrix cradle (irregular, non-elliptical silhouette!)
  g.ellipsoid(cx - 5, sink + 10, cz + 2, 16, 6.5, 13, P.magnetiteDark);
  g.ellipsoid(cx + 8, sink + 8, cz - 5, 13, 6.0, 11, P.basaltWet);
  strand(g, [[20, sink + 11, 28], [cx, sink + 14, cz], [59, sink + 10, 46]], P.glowViolet, 2.0, MAT_GLOW);

  // 9 diagonally canted 6-sided hexagonal amethyst crystal spires bursting from the geode matrix
  const spires = [
    [cx - 3, sink + 11, cz, 11, 66, 4, 68, 9.6],
    [cx - 10, sink + 10, cz + 5, -15, 52, 11, 56, 7.4],
    [cx + 9, sink + 10, cz - 4, 17, 49, -10, 54, 7.2],
    [cx + 4, sink + 10, cz + 9, 11, 44, 17, 49, 6.5],
    [cx - 7, sink + 10, cz - 9, -13, 41, -16, 47, 6.4],
    [cx - 16, sink + 7, cz - 2, -16, 28, 4, 34, 5.4],
    [cx + 15, sink + 7, cz + 5, 16, 30, 9, 36, 5.5],
    [cx + 2, sink + 8, cz - 14, 4, 29, -15, 34, 5.2],
    [cx - 2, sink + 8, cz + 14, -5, 27, 14, 32, 5.0],
  ];
  for (const [x0, y0, z0, dx, dy, dz, steps, rBase] of spires) {
    stampHexCrystal(g, {
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      steps,
      rBase,
      rootMat: P.amethystRoot,
      midMat: P.amethystMid,
      crownMat: P.amethystCrown,
      tipMat: P.amethystTip,
      bevelStep: false,
      glowFrom: 0.22,
    });
  }

  ensureSingleComponent(g, cx, sink + 3, cz);
  return shiftSubmergedHandle(finish(id, g, ctx), -sink * vs);
}

/* ============================================================================
 * 16. Emerald Fluorite Hexagonal Prisms (`c10_udk_cryst_fluorite_hex_prism`)
 * ========================================================================== */
export function buildFluoriteHexPrism(id, ctx = {}) {
  const g = grid(76, 80, 74, 0.025);
  const cx = 38;
  const cz = 37;

  // Craggy dark-limestone & silver-galena host matrix (y = 0..17)
  stampCavernPlinth(g, cx, cz, 30, 29, 11, P.fluoriteEmerald, P.fluoriteCobalt);
  g.ellipsoid(cx + 2, 12, cz - 1, 21, 5.5, 20, P.galenaLead);

  // 9 stepped hexagonal bicolor emerald-to-cobalt-violet fluorite columns + interlocking twin cubes!
  const prisms = [
    [cx, 12, cz, 2, 63, -1, 64, 9.8, true],
    [cx - 11, 11, cz - 3, -5, 49, -3, 50, 7.6, false],
    [cx + 11, 11, cz + 2, 6, 46, 3, 47, 7.4, true],
    [cx - 4, 11, cz + 11, -3, 41, 7, 42, 6.8, false],
    [cx + 5, 11, cz - 11, 4, 38, -6, 39, 6.6, true],
    [cx - 16, 10, cz + 8, -8, 28, 5, 30, 5.8, true],
    [cx + 16, 10, cz - 8, 8, 29, -5, 31, 5.8, false],
    [cx + 12, 10, cz + 13, 6, 24, 7, 26, 5.4, false],
    [cx - 13, 10, cz - 12, -6, 25, -6, 27, 5.4, true],
  ];
  for (const [x0, y0, z0, dx, dy, dz, steps, rBase, altZone] of prisms) {
    stampHexCrystal(g, {
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      steps,
      rBase,
      rootMat: altZone ? P.fluoriteEmerald : P.fluoriteTeal,
      midMat: altZone ? P.fluoriteTeal : P.fluoriteEmerald,
      crownMat: altZone ? P.fluoriteCobalt : P.fluoriteSeafoam,
      tipMat: altZone ? P.amethystCrown : P.glowIceWhite,
      bevelStep: true,
      glowFrom: 0.18,
    });
  }

  // Interlocking sharp cubic fluorite twin-crystals emerging around the matrix skirt
  for (const [bx, by, bz, hs, cMat] of [
    [cx - 19, 12, cz - 2, 5, P.fluoriteEmerald],
    [cx + 18, 12, cz + 4, 5, P.fluoriteCobalt],
    [cx + 1, 13, cz + 18, 4, P.fluoriteSeafoam],
    [cx - 2, 12, cz - 18, 4, P.amethystCrown],
  ]) {
    g.box(bx - hs, by - 4, bz - hs, bx + hs, by + hs, bz + hs, cMat, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 SUBTERRANEAN V3 REGISTRY & UPGRADER (16 Upgraded; Part 2 Untouched!)
 * ========================================================================== */

const PART1_SUBTERRANEAN_V3_SPECS = Object.freeze({
  c10_udk_fungi_cyan_canopy_shroom: {
    vs: 0.032,
    build: buildCyanCanopyShroom,
    span: [103, 107, 101],
  },
  c10_udk_fungi_twin_violet_cap_tree: {
    vs: 0.032,
    build: buildTwinVioletCapTree,
    span: [108, 112, 96],
  },
  c10_udk_fungi_hanging_spore_vine: {
    vs: 0.026,
    build: buildHangingSporeVine,
    span: [79, 75, 45],
  },
  c10_udk_fungi_lantern_glow_cluster: {
    vs: 0.022,
    build: buildLanternGlowCluster,
    span: [64, 60, 59],
  },
  c10_udk_fungi_coral_jade_tuft: {
    vs: 0.022,
    build: buildCoralJadeTuft,
    span: [55, 68, 53],
  },
  c10_udk_fungi_mist_puffball_mound: {
    vs: 0.024,
    build: buildMistPuffballMound,
    span: [59, 61, 55],
  },
  c10_udk_fungi_azure_moss_carpet: {
    vs: 0.022,
    build: buildAzureMossCarpet,
    span: [67, 56, 61],
  },
  c10_udk_fungi_spiral_goldvein_shroom: {
    vs: 0.026,
    build: buildSpiralGoldveinShroom,
    span: [58, 74, 55],
  },
  c10_udk_fungi_mycelium_root_rock: {
    vs: 0.025,
    build: buildMyceliumRootRock,
    span: [57, 66, 53],
  },
  c10_udk_fungi_fan_woodear_reef: {
    vs: 0.025,
    build: buildFanWoodearReef,
    span: [59, 70, 56],
  },
  c10_udk_fungi_speckled_jelly_cap: {
    vs: 0.022,
    build: buildSpeckledJellyCap,
    span: [59, 60, 55],
  },
  c10_udk_fungi_darkriver_glow_algae: {
    vs: 0.024,
    build: buildDarkriverGlowAlgae,
    span: [71, 56, 67],
  },
  c10_udk_karst_calcite_drapery: {
    vs: 0.028,
    build: buildCalciteDrapery,
    span: [73, 80, 47],
  },
  c10_udk_karst_stalagmite_pillar: {
    vs: 0.03,
    build: buildStalagmitePillar,
    span: [67, 87, 65],
  },
  c10_udk_cryst_amethyst_slant_cluster: {
    vs: 0.026,
    build: buildAmethystSlantCluster,
    span: [68, 80, 64],
  },
  c10_udk_cryst_fluorite_hex_prism: {
    vs: 0.025,
    build: buildFluoriteHexPrism,
    span: [61, 76, 59],
  },
});

const W08_PART1_SUBMERGED_IDS = new Set([
  'c10_udk_fungi_twin_violet_cap_tree',
  'c10_udk_fungi_azure_moss_carpet',
  'c10_udk_fungi_spiral_goldvein_shroom',
  'c10_udk_fungi_mycelium_root_rock',
  'c10_udk_cryst_amethyst_slant_cluster',
]);

const PART1_DESCRIPTOR_METRICS_BY_ID = buildUnderdarkDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getSubmergedMetaPart1(id, cfg) {
  const row = PART1_DESCRIPTOR_METRICS_BY_ID.get(id);
  if (!row) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in pack_c10_underdark_fungi_and_crystals`);
  }
  if (!row.submergedMeta) {
    throw new Error(`Missing descriptorMetrics.json submergedMeta for "${id}" in pack_c10_underdark_fungi_and_crystals`);
  }
  const { bounds, span } = row.submergedMeta;
  const expectedSpan = [
    Math.max(1, Math.round((bounds.max.x - bounds.min.x) / cfg.vs)),
    Math.max(1, Math.round((bounds.max.y - bounds.min.y) / cfg.vs)),
    Math.max(1, Math.round((bounds.max.z - bounds.min.z) / cfg.vs)),
  ];
  if (span[0] !== expectedSpan[0] || span[1] !== expectedSpan[1] || span[2] !== expectedSpan[2]) {
    throw new Error(
      `descriptorMetrics.json submergedMeta span mismatch for "${id}": stored=[${span.join(',')}], expected=[${expectedSpan.join(',')}]`
    );
  }
  return row.submergedMeta;
}

for (const id of W08_PART1_SUBMERGED_IDS) {
  getSubmergedMetaPart1(id, PART1_SUBTERRANEAN_V3_SPECS[id]);
}

export function upgradeSubterraneanPart1Entry(entry) {
  if (!entry) return entry;
  const cfg = PART1_SUBTERRANEAN_V3_SPECS[entry.id];
  if (!cfg) return entry;
  if (!W08_PART1_SUBMERGED_IDS.has(entry.id)) {
    return upgrade(entry, cfg.build, cfg.vs, cfg.span);
  }
  const { bounds, span } = getSubmergedMetaPart1(entry.id, cfg);
  const scalePoint = (p) =>
    Object.fromEntries(
      ['x', 'y', 'z'].map((k) => [
        k,
        +(
          bounds.min[k] +
          ((p[k] - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) /
            Math.max(1e-6, entry.bounds.max[k] - entry.bounds.min[k])
        ).toFixed(5),
      ])
    );
  const colliders = entry.colliders?.map((c) =>
    c.bounds ? { ...c, bounds: { min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) } } : c
  );
  return upgrade(entry, cfg.build, cfg.vs, span, {
    allowSubmergedBelowZero: true,
    bounds,
    ...(colliders ? { colliders } : {}),
  });
}
