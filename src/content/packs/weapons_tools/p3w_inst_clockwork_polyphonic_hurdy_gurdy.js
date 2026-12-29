/**
 * @file src/content/packs/weapons_tools/p3w_inst_clockwork_polyphonic_hurdy_gurdy.js
 * Wave P3A12 - Portable Musical Instrument (AtomicSpec v1 `item`):
 * `c2_wep_inst_clockwork_polyphonic_hurdy_gurdy` - 发条复调手摇琴
 * (Clockwork-Expedition Geared Polyphonic Hurdy-Gurdy).
 *
 * Sculpted at 6mm voxel resolution (human 1.75m scale, ~0.68m x 0.19m x 0.25m):
 *  - Waisted figure-8 walnut soundbox with spruce top, maple purfling, hollowed acoustic
 *    chamber, and twin pierced brass rosette soundholes resting flush on Y = 0 (no base/stand).
 *  - Exposed brass clockwork gear train, planetary idler, coiled blued-steel mainspring barrel,
 *    and forged S-shaped crank arm with leather-wrapped knob (`metallic_forged`).
 *  - Amber rosin-coated wooden friction wheel beneath an arched brass-ribbed wheel cover.
 *  - Ebony-inlaid tangent keybox with dual-row ivory & ebony chromatic keys.
 *  - Carved baroque scroll pegbox with 6 turned tuning pegs, maple bridge, trompette buzzing
 *    bridge, and 6 polyphonic melody/drone/sympathetic strings.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_wep_inst_clockwork_polyphonic_hurdy_gurdy';

const VS = 0.006; // 6mm fine instrument-grade craft (<= 0.010m)
const DIM_X = 128; // 0.768m grid span
const DIM_Y = 44;  // 0.264m grid span
const DIM_Z = 52;  // 0.312m grid span
const CZ = 26;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_TIMBER = 'timber';
const MAT_IVORY = 'plaster';
const MAT_LEATHER = 'fur';

// Exact measured outer bounds (meters): x = 6..117 -> 0.672m, y = 0..30 -> 0.186m, z = 6..46 -> 0.246m
const SIZE_M = Object.freeze([0.678, 0.18, 0.246]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'hurdy_gurdy',
      'clockwork_instrument',
      'small_prop',
    ]),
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

function soundboxHalfWidth(x) {
  if (x < 24 || x > 90) return 0;
  // Smooth figure-8 / lute-waisted hurdy-gurdy silhouette
  if (x <= 32) {
    const t = (x - 24) / 8;
    return Math.round(7 + 13 * Math.sin(t * Math.PI * 0.5));
  }
  if (x <= 55) {
    const t = (x - 32) / 23;
    return Math.round(20 - 7 * Math.sin(t * Math.PI * 0.5));
  }
  if (x <= 72) {
    const t = (x - 55) / 17;
    return Math.round(13 + 3.5 * Math.sin(t * Math.PI));
  }
  if (x <= 90) {
    const t = (x - 72) / 18;
    return Math.round(13 - 8 * t);
  }
  return 0;
}

function drawGear(g, cx, cy, cz, radius, axis, matRim, matHub, channel, lodLevel) {
  const r2 = radius * radius;
  const innerR2 = Math.max(1, (radius - 2) * (radius - 2));
  const toothCount = Math.max(6, Math.round(radius * 1.8));
  for (let da = -radius - 1; da <= radius + 1; da++) {
    for (let db = -radius - 1; db <= radius + 1; db++) {
      const d2 = da * da + db * db;
      const ang = Math.atan2(db, da);
      const tooth = Math.cos(ang * toothCount) > 0.35;
      const onRim = d2 <= r2 && d2 >= innerR2;
      const onTooth = lodLevel === 0 && tooth && d2 > r2 && d2 <= (radius + 1.15) * (radius + 1.15);
      const onSpoke = d2 < innerR2 && (Math.abs(da) <= 0.6 || Math.abs(db) <= 0.6);
      const onHub = d2 <= 2.25;
      if (!onRim && !onTooth && !onSpoke && !onHub) continue;
      const col = onHub ? matHub : matRim;
      if (axis === 'x') {
        g.set(cx, cy + da, cz + db, col, channel);
      } else if (axis === 'y') {
        g.set(cx + da, cy, cz + db, col, channel);
      } else {
        g.set(cx + da, cy + db, cz, col, channel);
      }
    }
  }
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function buildHurdyGurdy(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Rich traditional luthier & clockwork palette (>= 12 distinct tones)
  const walnutDark = coarse(paint('timber', 0x3b2216), 2);
  const walnutMid = coarse(paint('timber', 0x5c3724), 2);
  const walnutWarm = coarse(paint('timber', 0x7a4a2e), 2);
  const spruceTop = coarse(paint('timber', 0xcfa46e), 2);
  const spruceWarm = coarse(paint('timber', 0xbd8d56), 2);
  const mapleBind = 0xe8d9b8;
  const ebony = 0x201d1c;
  const ivory = 0xf4ecd8;
  const ivoryShade = 0xe0d5bc;
  const rosinGold = 0xd9a84e;
  const wheelBeech = 0xc79554;
  const leatherWrap = 0x4a2c1d;
  const leatherStitch = 0x73462c;
  const interiorShadow = 0x1a120d;

  const brassBright = 0xe2b84f;
  const brassAged = 0xb58835;
  const bronzeDark = 0x7d5a24;
  const steelBright = 0xd4dde3;
  const steelBlued = 0x384b61;
  const ironDark = 0x2a2f36;

  // ---------------------------------------------------------------------------
  // 1. Waisted figure-8 walnut soundbox resting flush on Y = 0 (y = 0..15)
  // ---------------------------------------------------------------------------
  for (let x = 24; x <= 90; x++) {
    const hw = soundboxHalfWidth(x);
    if (hw <= 0) continue;
    const z0 = CZ - hw;
    const z1 = CZ + hw;

    // Flat walnut back plate resting flush on Y = 0 (y = 0..1)
    g.box(x, 0, z0 + 1, x, 1, z1 - 1, walnutDark);
    // Curved side ribs (y = 1..14)
    g.box(x, 1, z0, x, 14, z0 + 1, walnutMid);
    g.box(x, 1, z1 - 1, x, 14, z1, walnutMid);
    // Decorative waist/bout horizontal rib beading
    if (lodLevel === 0) {
      g.set(x, 7, z0, walnutWarm);
      g.set(x, 7, z1, walnutWarm);
    }
    // Endblocks at tail (x = 24..26) and neck heel (x = 87..90)
    if (x <= 26 || x >= 87) {
      g.box(x, 1, z0 + 1, x, 14, z1 - 1, walnutDark);
    } else {
      // Dark acoustic interior floor liner so soundholes reveal true shadow depth
      g.box(x, 2, z0 + 2, x, 2, z1 - 2, interiorShadow);
    }

    // Spruce soundboard deck (y = 14..15) with cream maple binding & walnut purfling
    g.box(x, 14, z0 + 2, x, 15, z1 - 2, (x % 4 === 0) ? spruceWarm : spruceTop);
    g.set(x, 15, z0 + 1, mapleBind);
    g.set(x, 15, z1 - 1, mapleBind);
    g.set(x, 15, z0, walnutDark);
    g.set(x, 15, z1, walnutDark);
    // Subtle corner brass rib-protector pins on tailblock
    if (x === 24 && lodLevel === 0) {
      g.box(24, 2, z0 + 1, 24, 13, z0 + 1, brassAged, MAT_BRASS);
      g.box(24, 2, z1 - 1, 24, 13, z1 - 1, brassAged, MAT_BRASS);
    }
  }

  // Twin carved acoustic soundholes with pierced brass rosette rings (x = 34..42 & 66..74)
  const holes = [
    { cx: 38, cz: CZ - 12, r: 4 },
    { cx: 38, cz: CZ + 12, r: 4 },
    { cx: 69, cz: CZ - 9, r: 3 },
    { cx: 69, cz: CZ + 9, r: 3 },
  ];
  for (const h of holes) {
    for (let dx = -h.r - 1; dx <= h.r + 1; dx++) {
      for (let dz = -h.r - 1; dz <= h.r + 1; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= (h.r - 0.5) * (h.r - 0.5)) {
          // Carve genuine opening into soundboard
          g.clear(h.cx + dx, 14, h.cz + dz);
          g.clear(h.cx + dx, 15, h.cz + dz);
          // Delicate central brass rosette cross filigree at LOD0
          if (lodLevel === 0 && (dx === 0 || dz === 0) && d2 <= (h.r - 1) * (h.r - 1)) {
            g.set(h.cx + dx, 14, h.cz + dz, brassAged, MAT_BRASS);
          }
        } else if (d2 <= (h.r + 0.9) * (h.r + 0.9)) {
          g.set(h.cx + dx, 15, h.cz + dz, brassBright, MAT_BRASS);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Rosin-coated wooden friction wheel & arched brass-ribbed wheel cover
  // ---------------------------------------------------------------------------
  // Carve wheel slot in spruce top
  g.clearBox(41, 14, CZ - 5, 45, 15, CZ + 5);

  // Rosin-dusted vertical wooden friction wheel (x = 42..44, center y = 17, z = CZ, r = 6)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dz = -6; dz <= 6; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 > 36 || 17 + dy < 11) continue;
      const isRim = d2 >= 24;
      const isHub = d2 <= 4;
      const col = isHub ? brassAged : isRim ? rosinGold : wheelBeech;
      g.box(42, 17 + dy, CZ + dz, 44, 17 + dy, CZ + dz, col, isHub ? MAT_BRASS : MAT_TIMBER);
    }
  }

  // Arched walnut & brass-strapped removable wheel cover (x = 36..50, z = CZ-7..CZ+7)
  for (let x = 36; x <= 50; x++) {
    const isBrassStrap = x === 37 || x === 43 || x === 49;
    for (let dz = -7; dz <= 7; dz++) {
      const archH = Math.round(Math.sqrt(Math.max(0, 49 - dz * dz)) * 1.45);
      const yTop = 16 + archH;
      if (Math.abs(dz) >= 6) {
        // Side skirts anchored to soundboard
        g.box(x, 16, CZ + dz, x, yTop, CZ + dz, isBrassStrap ? brassBright : walnutWarm, isBrassStrap ? MAT_BRASS : MAT_TIMBER);
      } else {
        // Thin arched shell (2 voxels thick) leaving open view of rosin wheel
        g.box(x, yTop - 1, CZ + dz, x, yTop, CZ + dz, isBrassStrap ? brassBright : walnutMid, isBrassStrap ? MAT_BRASS : MAT_TIMBER);
      }
    }
  }
  // Open string-clearance arches on front/rear of wheel cover
  g.clearBox(36, 16, CZ - 4, 37, 21, CZ + 4);
  g.clearBox(49, 16, CZ - 4, 50, 21, CZ + 4);

  // Carved maple main bridge (x = 49..50) & tailpiece anchor (x = 28..33)
  g.box(28, 16, CZ - 5, 33, 18, CZ + 5, ebony, MAT_TIMBER);
  g.box(29, 18, CZ - 4, 32, 19, CZ + 4, brassAged, MAT_BRASS);
  g.box(49, 16, CZ - 6, 50, 21, CZ + 6, mapleBind, MAT_TIMBER);
  // Trompette buzzing bridge on right-hand drone side (z = CZ + 8..10)
  g.box(46, 16, CZ + 7, 48, 20, CZ + 10, mapleBind, MAT_TIMBER);
  g.set(47, 21, CZ + 9, brassBright, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 3. Exposed brass clockwork gear train & S-shaped forged crank handle
  // ---------------------------------------------------------------------------
  // Horizontal drive shaft running from tailblock into rosin wheel axle
  g.box(20, 16, CZ, 43, 17, CZ, steelBright, MAT_METAL);
  g.box(21, 15, CZ - 1, 24, 18, CZ + 1, brassAged, MAT_BRASS);

  // Primary rear brass drive cogwheel on tailblock (x = 22..23)
  drawGear(g, 22, 16, CZ, 6, 'x', brassBright, ironDark, MAT_BRASS, lodLevel);
  // Secondary meshing upper-flank planetary gear (x = 27..35, z = CZ - 11, y = 16..24)
  g.box(26, 16, CZ - 13, 35, 17, CZ - 7, bronzeDark, MAT_BRASS); // clockwork mounting plate
  drawGear(g, 31, 18, CZ - 10, 5, 'y', brassBright, steelBlued, MAT_BRASS, lodLevel);
  drawGear(g, 36, 19, CZ - 14, 3, 'y', brassAged, ironDark, MAT_BRASS, lodLevel);
  // Coiled blued-steel mainspring drum + brass winding ratchet on lower bout flank
  for (let dy = 0; dy <= 5; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= 10) {
          const col = dy === 5 ? brassBright : d2 >= 6 ? steelBlued : ironDark;
          const ch = dy === 5 ? MAT_BRASS : d2 >= 6 ? MAT_METAL : MAT_IRON;
          g.set(30 + dx, 18 + dy, CZ - 10 + dz, col, ch);
        }
      }
    }
  }
  // Small auxiliary brass governor wheel on opposite flank (z = CZ + 13)
  drawGear(g, 30, 17, CZ + 13, 4, 'y', brassAged, steelBlued, MAT_BRASS, lodLevel);

  // S-shaped forged steel & brass crank arm extending from tail shaft (x = 21 -> 11)
  strand(
    g,
    [
      [21, 16, CZ],
      [18, 17, CZ + 3],
      [15, 20, CZ + 5],
      [12, 22, CZ + 3],
    ],
    steelBright,
    1.15,
    MAT_METAL
  );
  // Brass elbow collar on crank
  g.box(17, 16, CZ + 2, 19, 18, CZ + 4, brassBright, MAT_BRASS);
  // Turned leather-wrapped crank knob with brass end caps (x = 6..12, y = 21..24, z = CZ+2..CZ+5)
  g.box(11, 21, CZ + 2, 12, 23, CZ + 4, brassBright, MAT_BRASS);
  g.box(7, 21, CZ + 2, 10, 23, CZ + 4, leatherWrap, MAT_LEATHER);
  if (lodLevel === 0) {
    g.box(8, 22, CZ + 2, 9, 22, CZ + 4, leatherStitch, MAT_LEATHER);
  }
  g.box(6, 21, CZ + 2, 6, 23, CZ + 4, brassAged, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 4. Ebony-inlaid tangent keybox with dual-row ivory & ebony chromatic keys
  // ---------------------------------------------------------------------------
  // Keybox body (x = 52..90, y = 16..24, z = CZ-5..CZ+5)
  g.box(52, 16, CZ - 5, 90, 24, CZ + 5, walnutDark, MAT_TIMBER);
  g.box(53, 24, CZ - 4, 89, 25, CZ + 4, ebony, MAT_TIMBER);
  // Brass corner clasps & decorative hinge straps along keybox lid
  for (const hx of [53, 65, 77, 89]) {
    g.box(hx, 16, CZ - 5, hx, 25, CZ - 5, brassBright, MAT_BRASS);
    g.box(hx, 16, CZ + 5, hx, 25, CZ + 5, brassBright, MAT_BRASS);
    g.box(hx, 25, CZ - 5, hx, 25, CZ + 5, brassAged, MAT_BRASS);
  }
  // Carve hollow keybox string channel along top center so melody strings pass visibly
  g.clearBox(53, 22, CZ - 2, 89, 24, CZ + 2);

  // Dual-row ivory natural keys (lower row, 10 keys) & ebony accidentals (upper row, 6 keys)
  const keyStep = lodLevel >= 2 ? 6 : 3;
  for (let kx = 55; kx <= 85; kx += keyStep) {
    // Ivory natural key protruding along front (+Z) side
    g.box(kx, 17, CZ + 5, kx + 1, 19, CZ + 9, ivory, MAT_IVORY);
    if (lodLevel === 0) {
      g.set(kx + 1, 17, CZ + 9, ivoryShade, MAT_IVORY);
      // Tiny wooden tangent blade visible inside keybox channel
      g.set(kx, 22, CZ - 1, mapleBind, MAT_TIMBER);
    }
  }
  const sharpXs = lodLevel >= 2 ? [58, 70, 82] : [57, 60, 66, 69, 75, 81];
  for (const sx of sharpXs) {
    g.box(sx, 20, CZ + 5, sx + 1, 22, CZ + 8, ebony, MAT_TIMBER);
    if (lodLevel === 0) {
      g.set(sx, 21, CZ + 8, brassBright, MAT_BRASS);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Carved baroque scroll pegbox, 6 tuning pegs & 6 polyphonic strings
  // ---------------------------------------------------------------------------
  // Tapered walnut neck & pegbox cheek walls (x = 90..112)
  g.box(90, 12, CZ - 4, 108, 22, CZ + 4, walnutMid, MAT_TIMBER);
  g.box(90, 11, CZ - 3, 106, 12, CZ + 3, walnutDark, MAT_TIMBER);
  // Hollow pegbox channel (x = 93..106)
  g.clearBox(93, 15, CZ - 2, 106, 22, CZ + 2);
  // Brass nut & pegbox reinforcement band
  g.box(91, 15, CZ - 4, 92, 23, CZ + 4, brassBright, MAT_BRASS);

  // Carved baroque scroll finial curling gracefully at the headstock (x = 108..117)
  strand(
    g,
    [
      [108, 17, CZ],
      [113, 19, CZ],
      [116, 23, CZ],
      [114, 27, CZ],
      [110, 26, CZ],
      [111, 22, CZ],
    ],
    walnutWarm,
    2.2,
    MAT_TIMBER
  );
  if (lodLevel === 0) {
    // Brass scroll eye boss on both sides of the volute
    g.box(112, 22, CZ - 3, 113, 24, CZ + 3, brassBright, MAT_BRASS);
  }

  // 6 turned ebony & brass-tipped tuning pegs protruding left/right
  const pegXs = [95, 100, 105];
  for (const px of pegXs) {
    // Left-side pegs (-Z)
    g.box(px, 18, CZ - 8, px + 1, 19, CZ - 3, ebony, MAT_TIMBER);
    g.box(px, 17, CZ - 9, px + 1, 20, CZ - 8, brassBright, MAT_BRASS);
    // Right-side pegs (+Z)
    g.box(px, 18, CZ + 3, px + 1, 19, CZ + 8, ebony, MAT_TIMBER);
    g.box(px, 17, CZ + 8, px + 1, 20, CZ + 9, brassBright, MAT_BRASS);
  }

  // 6 polyphonic strings (2 melody chanterelles, 2 bourdon drones, 2 sympathetic resonance strings)
  // Central melody strings passing over wheel, bridge, and through keybox to pegbox
  g.box(31, 23, CZ - 1, 104, 23, CZ - 1, steelBright, MAT_METAL);
  g.box(31, 23, CZ + 1, 104, 23, CZ + 1, steelBright, MAT_METAL);
  // Flanking bourdon drone strings (warm wound brass)
  g.box(30, 20, CZ - 7, 96, 20, CZ - 7, brassBright, MAT_BRASS);
  g.box(30, 20, CZ + 7, 96, 20, CZ + 7, brassBright, MAT_BRASS);
  // Outer sympathetic shimmer strings (LOD0 & LOD1)
  if (lodLevel < 2) {
    g.box(32, 18, CZ - 10, 86, 18, CZ - 10, brassAged, MAT_BRASS);
    g.box(32, 18, CZ + 10, 86, 18, CZ + 10, brassAged, MAT_BRASS);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  buildHurdyGurdy(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
