/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_coralback_seaturtle.js
 * Phase 5 Wave P5A08 Craft - c7_apex_part_coralback_seaturtle (珊瑚背海龟钙化红珊瑚龟甲素材 / Coralback Seaturtle Part).
 * High-precision hard-surface micro-voxel apex sea-turtle reef carapace specimen sculpted at 1/80m
 * (0.0125m) grain: heavy domed blue-grey reef-stone carapace with vaulted bone underside and
 * iridescent mother-of-pearl scute growth patterns, luminous deep-azure sea-crystal veins recessed
 * along hexagonal scute sutures (`emissive_rune` + `translucent_crystal`), branching crimson and
 * peach-orange calcified hard-coral clusters rooted across the upper dome, and forged verdigris-
 * bronze clamping straps with hollow anchor rings (`metallic_forged`, carved via `g.clear()`),
 * resting stably on y = 0 (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_part_coralback_seaturtle';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 56;
const DIM_Y = 44;
const DIM_Z = 64;

const CX = 28;
const CZ = 32;

const SIZE_M = Object.freeze([0.6375, 0.5, 0.7126]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'apex_trophy', 'coralback_seaturtle', 'coral_carapace', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  style: 'mh_apex_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Domed blue-grey reef-stone turtle carapace
  reefDeep: 0x222c33,
  reefMid: 0x3b4d57,
  reefLight: 0x5e7480,
  slateTeal: 0x44636b,

  // Iridescent mother-of-pearl scute inlays & inner bone vault
  nacreWhite: 0xf7f2eb,
  nacreCream: 0xe6d9cc,
  nacreBlush: 0xd9b8ad,
  boneInner: 0xb5a48b,
  boneDeep: 0x5c4e3e,

  // Branching hard calcified crimson & peach-orange reef coral clusters
  coralDeep: 0x8c1d24,
  coralCrimson: 0xc92a35,
  coralMid: 0xe85346,
  coralPeach: 0xf58462,
  coralTip: 0xffb499,

  // Luminous azure sea-crystal suture veins (emissive_rune + translucent_crystal)
  seaDeep: 0x0369a1,
  seaCyan: 0x0ea5e9,
  seaGlow: 0x7dd3fc,

  // Forged bronze clamping straps, rivets & mooring anchor rings (metallic_forged)
  bronzeDark: 0x593d1a,
  bronzeMid: 0x9e6f30,
  brassBright: 0xdcb054,
  verdigrisMid: 0x489688,
});

function paintBrush(g, fx, fy, fz, rad, colorFn, mat = 1) {
  const r = Math.ceil(rad);
  const r2 = rad * rad;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        const x = Math.round(fx) + dx;
        const y = Math.round(fy) + dy;
        const z = Math.round(fz) + dz;
        if (y >= 0 && g.inBounds(x, y, z)) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function sweepCoralBranch(g, pts, rStart, rEnd, steps = 26) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = rStart * (1 - u) + rEnd * u;
    paintBrush(
      g,
      x,
      y,
      z,
      rad,
      (px, py, pz) => {
        if (u > 0.86) return PAL.coralTip;
        if (u > 0.65) return ((px + py + pz) & 1) === 0 ? PAL.coralPeach : PAL.coralMid;
        if (u > 0.35) return ((px + py) & 1) === 0 ? PAL.coralMid : PAL.coralCrimson;
        return ((py + pz) & 1) === 0 ? PAL.coralCrimson : PAL.coralDeep;
      },
      'plaster'
    );
  }
}

// Compute distance to nearest hexagonal scute boundary for natural turtle-shell tessellation
function scuteEdgeMetric(dx, dz) {
  const s = 11.5;
  const q = (dx * 0.866) / s;
  const r = (dz - dx * 0.5) / s;
  const qf = q - Math.round(q);
  const rf = r - Math.round(r);
  const sf = -q - r - Math.round(-q - r);
  const d1 = Math.abs(qf - rf);
  const d2 = Math.abs(rf - sf);
  const d3 = Math.abs(sf - qf);
  const maxD = Math.max(d1, d2, d3);
  return maxD; // ~0 near scute center, ~1.0 along hexagonal suture seam
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const rawG = grid(DIM_X, DIM_Y, DIM_Z, VS);
  rawG.materialKeys = ['scale'];
  rawG._matIndexByKey = new Map([['scale', 1]]);
  const g = _w7CraftPaint(rawG, 'scale');

  // =========================================================================
  // 1. DOMED BLUE-GREY REEF-STONE TURTLE CARAPACE & MOTHER-OF-PEARL SCUTES
  // =========================================================================
  const RX = 23.5;
  const RZ = 28.0;
  for (let dz = -29; dz <= 29; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const ang = Math.atan2(dz, dx);
      // Natural scalloped marginal scute lobes around the perimeter
      const scallop = 1.0 + Math.sin(ang * 12) * 0.032;
      const ell = Math.hypot(dx / (RX * scallop), dz / (RZ * scallop));
      if (ell > 1.0) continue;

      // Vaulted hollow bone underside (y = 0 along perimeter skirt, arching up to y = 7 inside)
      const domeEnv = Math.max(0, 1 - ell * ell);
      const underY = ell > 0.82 ? 0 : Math.round(Math.pow(domeEnv, 0.85) * 7.5);
      // Heavy domed carapace profile rising to y = 21 at crown
      const scuteM = scuteEdgeMetric(dx, dz);
      const scuteRidge = scuteM > 0.86 ? -0.6 : (1 - scuteM) * 1.4;
      const topY = Math.max(underY + 3, Math.round(4.0 + Math.pow(domeEnv, 0.65) * 16.5 + scuteRidge));

      const px = CX + dx;
      const pz = CZ + dz;
      const isSuture = ell < 0.88 && scuteM >= 0.88;
      const isNacreRing = ell < 0.86 && scuteM >= 0.64 && scuteM <= 0.78;
      const isMarginalRim = ell >= 0.86;

      for (let y = underY; y <= topY; y += 1) {
        if (y < 0 || y >= DIM_Y) continue;
        const depth = topY - y;

        if (y <= underY + 1 && ell < 0.82) {
          // Inner vaulted bone ribs & dark shell cavity
          const isRib = (Math.abs(dz) % 7 === 0 || Math.abs(dx) <= 1) && y === underY;
          g.set(px, y, pz, isRib ? PAL.boneInner : PAL.boneDeep, 'plaster');
        } else if (depth === 0) {
          if (isSuture) {
            // Glowing deep-azure sea-crystal seam embedded in scute sutures
            const isCore = ((dx + dz) % 3 === 0);
            g.set(px, y, pz, isCore ? PAL.seaGlow : PAL.seaCyan, isCore ? 'emissive_rune' : 'glass');
          } else if (isNacreRing) {
            // Iridescent mother-of-pearl concentric scute growth ring
            const nCol = ((dx + dz) & 1) === 0 ? PAL.nacreWhite : (scuteM > 0.72 ? PAL.nacreBlush : PAL.nacreCream);
            g.set(px, y, pz, nCol, 'glaze');
          } else if (isMarginalRim) {
            // Beveled reef-stone marginal scute skirt with subtle verdigris weathering
            const mCol = ((Math.round(ang * 6) + y) & 1) === 0 ? PAL.reefLight : (y <= 2 ? PAL.reefDeep : PAL.slateTeal);
            g.set(px, y, pz, mCol, 'scale');
          } else {
            const cCol = scuteM < 0.35
              ? PAL.reefLight
              : (((dx + dz) & 2) === 0 ? PAL.slateTeal : PAL.reefMid);
            g.set(px, y, pz, cCol, 'scale');
          }
        } else if (depth === 1 && isSuture) {
          g.set(px, y, pz, PAL.seaDeep, 'glass');
        } else {
          g.set(px, y, pz, ((y + dx + dz) & 2) === 0 ? PAL.reefMid : PAL.reefDeep, 'scale');
        }
      }
    }
  }

  // =========================================================================
  // 2. BRANCHING CALCIFIED CRIMSON & PEACH-ORANGE HARD-CORAL CLUSTERS (y = 14..38)
  // =========================================================================
  // Cluster 1: Towering central-rear crown coral antler
  sweepCoralBranch(g, [[CX - 1, 18, CZ - 3], [CX - 3, 25, CZ - 5], [CX - 5, 33, CZ - 7], [CX - 4, 38, CZ - 8]], 2.6, 1.0, 28);
  sweepCoralBranch(g, [[CX - 3, 25, CZ - 5], [CX + 3, 30, CZ - 2], [CX + 6, 36, CZ - 1]], 1.9, 0.9, 22);
  sweepCoralBranch(g, [[CX - 4, 30, CZ - 6], [CX - 10, 34, CZ - 4]], 1.5, 0.85, 16);

  // Cluster 2: Forward-right sweeping coral fan
  sweepCoralBranch(g, [[CX + 7, 16, CZ + 6], [CX + 12, 23, CZ + 9], [CX + 15, 31, CZ + 11]], 2.3, 0.95, 24);
  sweepCoralBranch(g, [[CX + 11, 22, CZ + 8], [CX + 8, 28, CZ + 14]], 1.6, 0.85, 16);

  // Cluster 3: Left-flank coral thicket
  sweepCoralBranch(g, [[CX - 11, 15, CZ + 3], [CX - 16, 22, CZ + 5], [CX - 19, 29, CZ + 4]], 2.2, 0.9, 24);
  sweepCoralBranch(g, [[CX - 15, 21, CZ + 4], [CX - 14, 27, CZ + 10]], 1.5, 0.85, 16);

  // Cluster 4: Front-center low coral crown
  sweepCoralBranch(g, [[CX + 1, 16, CZ + 13], [CX + 2, 22, CZ + 17], [CX + 1, 27, CZ + 19]], 2.0, 0.9, 20);
  sweepCoralBranch(g, [[CX + 1, 21, CZ + 16], [CX - 4, 25, CZ + 18]], 1.4, 0.85, 14);

  // Cluster 5: Rear-right coral sprig
  sweepCoralBranch(g, [[CX + 9, 15, CZ - 11], [CX + 13, 21, CZ - 15], [CX + 15, 26, CZ - 17]], 1.9, 0.85, 20);

  // Calcified coral polyp nodules dotted around coral roots
  const nodules = [
    [CX + 4, 19, CZ + 1, 2.2],
    [CX - 6, 17, CZ - 11, 2.0],
    [CX + 12, 14, CZ - 2, 2.1],
    [CX - 9, 14, CZ + 13, 1.9],
  ];
  for (const [nx, ny, nz, nr] of nodules) {
    paintBrush(g, nx, ny, nz, nr, (x, y) => (y > ny + 0.5 ? PAL.coralPeach : PAL.coralCrimson), 'plaster');
  }

  // =========================================================================
  // 3. FORGED VERDIGRIS-BRONZE CLAMPING STRAPS & MOORING ANCHOR RINGS
  // =========================================================================
  // Heavy hammered bronze clamping strap spanning across the mid-waist of the carapace (z = CZ - 1..CZ + 1)
  for (let dx = -24; dx <= 24; dx += 1) {
    const ell = Math.abs(dx) / RX;
    if (ell > 1.03) continue;
    const domeEnv = Math.max(0, 1 - Math.min(1, ell) * Math.min(1, ell));
    const topY = Math.round(4.0 + Math.pow(domeEnv, 0.65) * 16.5) + 1;

    for (let dz = -1; dz <= 1; dz += 1) {
      const isEdge = Math.abs(dz) === 1;
      const isRivet = dz === 0 && (Math.abs(dx) === 6 || Math.abs(dx) === 14 || Math.abs(dx) === 21);
      const col = isRivet
        ? PAL.brassBright
        : (isEdge ? PAL.bronzeDark : ((Math.abs(dx) % 4 === 0) ? PAL.verdigrisMid : PAL.bronzeMid));
      if (topY < DIM_Y) {
        g.set(CX + dx, topY, CZ + dz, col, 'brass');
      }
      // Side bronze anchor flange wrapping down to the grounded shell rim at |dx| >= 22
      if (Math.abs(dx) >= 22) {
        for (let y = 1; y <= topY; y += 1) {
          g.set(CX + dx, y, CZ + dz, dz === 0 ? PAL.brassBright : PAL.bronzeMid, 'brass');
        }
      }
    }
  }

  // Twin forged-bronze mooring anchor rings bolted to left & right flank flanges (hollow centers via g.clear())
  for (const side of [-1, 1]) {
    const rxCenter = CX + side * 25;
    const ryCenter = 5;
    // Solid bronze mounting lug bridging flange to ring
    g.box(CX + side * 23, 5, CZ - 1, rxCenter, 7, CZ + 1, PAL.bronzeMid, 'brass');
    // Circular bronze anchor ring (YZ plane)
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dy, dz);
        const py = ryCenter + dy;
        if (py < 0) continue;
        if (r >= 1.8 && r <= 3.4) {
          const col = r > 2.8 ? PAL.brassBright : ((dy + dz) & 1) === 0 ? PAL.bronzeMid : PAL.bronzeDark;
          g.set(rxCenter, py, CZ + dz, col, 'brass');
        } else if (r < 1.8) {
          g.clear(rxCenter, py, CZ + dz);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '珊瑚背海龟钙化红珊瑚龟甲素材',
  nameEn: 'Coralback Seaturtle Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
