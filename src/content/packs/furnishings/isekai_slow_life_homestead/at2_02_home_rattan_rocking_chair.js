/**
 * c6_home_rattan_rocking_chair — 藤编弧形摇椅 (Bent-Walnut and Woven Honey-Rattan Rocking Chair)
 * AT2-02 Seat 8 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host furniture: zero baked blankets, cushions, books, yarn baskets, rugs, or side tables
 * - Twin steam-bent parabolic walnut rocker runners resting tangent at Y = 0.0m flush, linked by
 *   mortised cross-stretchers and brass joint collars
 * - Flowing scrolled bentwood-and-rattan loop armrests with open inner cane scrolls
 * - Rounded walnut seat frame with woven honey-rattan cane deck (surfaceTopY = 0.448m) and high
 *   arched reclining cane-lattice backrest finished cleanly on both front and rear faces
 * - Full v1 atomicSpec validated by readAtomicSpec: seat, rest, seat cushion/throw placement surface,
 *   and armrest small-item placement surface; rocking motion metadata in kineticMetadata with
 *   kineticParts strictly empty
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.014;
const W = 72;
const H = 88;
const D = 90;

const CX = 36;
const CZ = 45;

const LEFT_X = 16;
const RIGHT_X = 56;
const SEAT_Y = 31;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c6_home_rattan_rocking_chair';

export const spec = Object.freeze({
  id: entryId,
  name: '藤编弧形摇椅',
  nameEn: 'Bent-Walnut and Woven Honey-Rattan Rocking Chair',
  category: 'furnishing',
  functionalSlotType: 'seating',
  homesteadGroup: 'homestead_relaxation_living',
  lore: '深色蒸汽弯弧胡桃木双摇脚接地平顺，流线卷曲扶手与底撑横杆卯榫紧固，蜜色细藤交错编织出透气座面与高拱斜靠背，供坐姿小憩与随手置放抱枕书卷。',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 2,
  heightM: toWorldY(84),
  palette: Object.freeze({
    walnutDeep: 0x452c1b,
    walnutWarm: 0x5f3d26,
    rattanHoney: 0xc99f62,
    rattanLight: 0xdab678,
    rattanDark: 0xa67c44,
    brassPin: 0xd4a446,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(SEAT_Y + 1),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rocker_cradle_pivot',
      kind: 'rocker_oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0.0, 0.18, 0.0]),
      minRad: -0.16,
      maxRad: 0.16,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rocker_seat',
      actionId: 'relax_in_rattan_rocking_chair',
      part: 'rocker_cradle_pivot',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.45, z: 0.0 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.0 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rocker_front',
      actionId: 'place_item_on_rocking_chair',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.84 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'chair_seat',
      kind: 'seat',
      socket: 'sock_rocker_seat',
      node: 'rocker_cradle_pivot',
      at: [toWorldX(CX), toWorldY(SEAT_Y + 1), toWorldZ(44)],
    },
    {
      id: 'chair_rest',
      kind: 'rest',
      socket: 'sock_rocker_seat',
      node: 'rocker_cradle_pivot',
      at: [toWorldX(CX), toWorldY(SEAT_Y + 1), toWorldZ(42)],
    },
    {
      id: 'seat_cushion_surface',
      kind: 'surface',
      socket: 'sock_rocker_front',
      at: [toWorldX(CX), toWorldY(SEAT_Y + 1), toWorldZ(44)],
      clearanceM: [0.48, 0.26, 0.42],
      accepts: ['cushion', 'pillow', 'blanket', 'throw_shawl', 'book', 'knitting_basket', 'diary', 'logbook', 'wicker_basket'],
    },
    {
      id: 'armrest_rest_surface',
      kind: 'surface',
      socket: 'sock_rocker_front',
      at: [toWorldX(RIGHT_X), toWorldY(50), toWorldZ(45)],
      clearanceM: [0.18, 0.22, 0.28],
      accepts: ['book', 'mug', 'cup', 'spectacles', 'sewing_pouch'],
    },
  ],
};

function setBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function drawTube(g, x0, y0, z0, x1, y1, z1, rx, ry, rz, col, mat) {
  const steps = Math.max(
    Math.ceil(Math.abs(x1 - x0)),
    Math.ceil(Math.abs(y1 - y0)),
    Math.ceil(Math.abs(z1 - z0)),
    1
  );
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    setBox(g, cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz, col, mat);
  }
}

function pickRattanWeave(u, v, coarse) {
  if (coarse) return 0xc99f62;
  const band = (Math.floor(u / 2) + Math.floor(v / 2)) & 1;
  if ((u + v) % 4 === 0) return 0xa67c44;
  return band === 0 ? 0xc99f62 : 0xdab678;
}

function buildRockingChairVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Twin Steam-Bent Parabolic Walnut Rocker Runners (Y = 0 tangent at Z = 45, curving up at ends)
  for (const rx of [LEFT_X, RIGHT_X]) {
    let prevY = null;
    let prevZ = null;
    for (let z = 10; z <= 80; z++) {
      const nz = (z - 45) / 35; // -1..+1
      const y = Math.round(1.0 + nz * nz * 11.5);
      // Lowest bottom voxel at z = 45 sits cleanly at y = 0!
      setBox(g, rx - 2, Math.max(0, y - 1), z, rx + 2, y + 1, z, 0x452c1b, 'wood');
      if (prevY !== null && Math.abs(y - prevY) > 1) {
        setBox(g, rx - 2, Math.min(y, prevY), prevZ, rx + 2, Math.max(y, prevY), z, 0x452c1b, 'wood');
      }
      prevY = y;
      prevZ = z;
    }
    // Up-curled scroll tips on front (+Z = 80) and rear (-Z = 10) rocker ends
    setBox(g, rx - 2, 12, 8, rx + 2, 16, 11, 0x5f3d26, 'wood');
    setBox(g, rx - 2, 12, 79, rx + 2, 16, 82, 0x5f3d26, 'wood');

    // Front & rear turned walnut legs rising from runners to seat frame (Y: 3..31)
    drawTube(g, rx, 3, 57, rx, SEAT_Y, 55, 2, 1, 2, 0x452c1b, 'wood');
    drawTube(g, rx, 3, 30, rx, SEAT_Y, 31, 2, 1, 2, 0x452c1b, 'wood');
    // Diagonal side leg brace between front & rear legs
    drawTube(g, rx, 10, 31, rx, 22, 55, 1, 1, 1, 0x5f3d26, 'wood');

    // Flowing Scrolled Bentwood-and-Rattan Loop Armrests (Y: 31..49, Z: 27..60)
    const armPts = [
      [rx, SEAT_Y, 56],
      [rx, 43, 59],
      [rx, 48, 55],
      [rx, 49, 43],
      [rx, 47, 29],
      [rx, 44, 24],
    ];
    for (let i = 0; i < armPts.length - 1; i++) {
      const a = armPts[i];
      const b = armPts[i + 1];
      drawTube(g, a[0], a[1], a[2], b[0], b[1], b[2], 2, 1, 2, 0x5f3d26, 'wood');
    }
    // Decorative inner cane-scroll loop beneath each armrest
    if (!coarse) {
      drawTube(g, rx, 32, 52, rx, 42, 47, 1, 1, 1, 0xc99f62, 'wood');
      drawTube(g, rx, 42, 47, rx, 40, 36, 1, 1, 1, 0xc99f62, 'wood');
      drawTube(g, rx, 40, 36, rx, 32, 33, 1, 1, 1, 0xc99f62, 'wood');
      // Brass reinforcement collars at armrest joints
      setBox(g, rx - 2, SEAT_Y - 1, 54, rx + 2, SEAT_Y + 1, 57, 0xd4a446, 'metal');
    }
  }

  // Mortised Walnut Cross-Stretchers uniting left & right rocker frames
  setBox(g, LEFT_X, 9, 29, RIGHT_X, 12, 32, 0x452c1b, 'wood');
  setBox(g, LEFT_X, 9, 55, RIGHT_X, 12, 58, 0x452c1b, 'wood');
  setBox(g, LEFT_X + 2, 16, 42, RIGHT_X - 2, 18, 44, 0x5f3d26, 'wood');

  // 2. Rounded Walnut Seat Frame & Woven Honey-Rattan Cane Seat Deck (Y: 28..31, Z: 28..59)
  setBox(g, LEFT_X - 1, 28, 28, RIGHT_X + 1, SEAT_Y, 31, 0x452c1b, 'wood');
  setBox(g, LEFT_X - 1, 28, 56, RIGHT_X + 1, SEAT_Y, 59, 0x452c1b, 'wood');
  setBox(g, LEFT_X - 1, 28, 28, LEFT_X + 2, SEAT_Y, 59, 0x452c1b, 'wood');
  setBox(g, RIGHT_X - 2, 28, 28, RIGHT_X + 1, SEAT_Y, 59, 0x452c1b, 'wood');
  // Woven honey-rattan cane deck infill (empty, flat, zero baked cushions/blankets)
  for (let z = 31; z <= 56; z++) {
    for (let x = LEFT_X + 2; x <= RIGHT_X - 2; x++) {
      const col = pickRattanWeave(x, z, coarse);
      g.set(x, 29, z, col, 'wood');
      g.set(x, 30, z, col, 'wood');
      g.set(x, SEAT_Y, z, col, 'wood');
    }
  }
  // Rattan corner lashing wraps around seat joints
  if (!coarse) {
    for (const lx of [LEFT_X, RIGHT_X]) {
      for (const lz of [30, 57]) {
        setBox(g, lx - 2, 28, lz - 2, lx + 2, SEAT_Y, lz + 2, 0xa67c44, 'wood');
      }
    }
  }

  // 3. High Arched Reclining Woven-Rattan Backrest (Y: 31..84, reclining Z = 29 -> 16)
  for (let v = 0; v <= 53; v++) {
    const y = SEAT_Y + v;
    const zCenter = Math.round(29 - (v / 53) * 13);
    // Arch profile: full width up to v = 35, then smooth elliptical crown arch
    const halfW =
      v <= 35
        ? 20
        : Math.round(Math.sqrt(Math.max(0, 20 * 20 - Math.pow((v - 35) * 1.11, 2))));
    if (halfW < 3) continue;

    for (let dx = -halfW; dx <= halfW; dx++) {
      const x = CX + dx;
      const absDx = Math.abs(dx);
      const isOuterFrame = absDx >= halfW - 2 || v >= 50 || v <= 2;
      const isInnerStile = !coarse && (absDx === halfW - 5 && v <= 42);
      const isLumbarRail = v >= 16 && v <= 18;
      // Open-work crown arch slots near the top for authentic breathable cane craftsmanship
      const isCrownCutout = !coarse && v >= 39 && v <= 46 && absDx >= 4 && absDx <= halfW - 6 && (dx + v) % 3 === 0;
      if (isCrownCutout) continue;

      let col = pickRattanWeave(dx + 24, v, coarse);
      if (isOuterFrame) {
        col = 0x452c1b;
      } else if (isLumbarRail || isInnerStile) {
        col = 0x5f3d26;
      }
      g.set(x, y, zCenter, col, 'wood');
      g.set(x, y, zCenter + 1, col, 'wood');
      if (isOuterFrame) {
        g.set(x, y, zCenter - 1, col, 'wood');
      }
    }
  }

  return { g };
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const { g } = buildRockingChairVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'rocking_chair_gentle_rock',
      targetNode: 'rocker_cradle_pivot',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0.0, 0.18, 0.0]),
      amplitudeRad: 0.14,
      periodSeconds: 3.4,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'thatch') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
