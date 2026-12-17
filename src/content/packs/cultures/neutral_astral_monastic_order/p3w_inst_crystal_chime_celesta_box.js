/**
 * c3_as_inst_crystal_chime_celesta_box — 星界修道院晶铃钢片琴匣 (Astral Order Crystal-Chime Celesta Box)
 * Phase 3 Wave P3A26 (neon04) Part B portable keyboard instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m portable tabletop scale (VS = 0.006m, ~0.34m x 0.25m x 0.22m) with zero welded stand
 * - Starlight-indigo lacquered ebony flip-lid case grounded flush at Y = 0, with genuinely hollowed
 *   acoustic chamber (g.clear), silver corner clasps, hinges, and diagonal lid stay-arm
 * - 11 graduated translucent moon-quartz chime bars (translucent_crystal) suspended over the cavity
 * - Two-row miniature ivory and ebony celesta keyboard (2-3-2 sharp groupings)
 * - Opened inner lid engraved with a sterling-silver astrolabe star-chart (metallic_forged) and
 *   luminous sapphire-blue astral rune stars & sound-holes (emissive_rune, even-aligned for LOD0 & LOD1)
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.006;
const W = 60;
const H = 44;
const D = 40;

const CX = 30;

export const id = 'c3_as_inst_crystal_chime_celesta_box';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.336, 0.246, 0.228]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'celesta',
      'astral_order',
      'keyboard',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  lacquerDeep: 0x101524,
  lacquerDark: 0x19223b,
  lacquerMid: 0x243357,
  lacquerHighlight: 0x334878,
  ebonyKey: 0x181a24,
  ebonyKeyHi: 0x2c3040,
  ivoryWarm: 0xe2d7be,
  ivoryBright: 0xf6efdc,
  silverDark: 0x7a8796,
  silverMid: 0xb2c0ce,
  silverBright: 0xe4eef7,
  silverGlint: 0xf7fbff,
  quartzDeep: 0x56a8dc,
  quartzMid: 0x8ed4f7,
  quartzLight: 0xc9eeff,
  quartzEdge: 0xedfaff,
  runeDeep: 0x1c88e8,
  runeMid: 0x52c8ff,
  runeBright: 0xc2f2ff,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildCelestaBoxVoxels(lod) {
  const coarse = lod >= 1;
  const g = grid(W, H, D, VS);

  // 1. Starlight-Indigo Lacquered Ebony Lower Resonance Case (X: 2..57, Y: 0..17, Z: 4..37)
  // Grounded flush on sleek low corner pads at Y = 0 (ZERO welded stand!)
  setBox(g, 2, 1, 4, 57, 16, 37, PALETTE.lacquerDark, 'wood');
  // Subtle lacquered side-panel bevels and top lip molding
  setBox(g, 2, 16, 4, 57, 17, 37, PALETTE.lacquerMid, 'wood');
  setBox(g, 3, 2, 4, 56, 15, 4, PALETTE.lacquerDeep, 'wood');
  setBox(g, 3, 2, 37, 56, 15, 37, PALETTE.lacquerMid, 'wood');
  // Sleek integrated box bottom feet pads flush at Y = 0
  for (const fx of [2, 54]) {
    for (const fz of [4, 34]) {
      setBox(g, fx, 0, fz, fx + 3, 1, fz + 3, PALETTE.silverDark, 'metallic_forged');
    }
  }

  // Real Hollowed Acoustic Resonance Cavity inside the box (g.clear)
  // Rear chamber beneath crystal chime bars (Y: 4..17, Z: 7..22) + recessed keyboard bay (Y: 11..17, Z: 23..35)
  clearBox(g, 6, 4, 7, 53, 17, 22);
  clearBox(g, 5, 11, 23, 54, 17, 35);
  // Cut away front lip above keyboard so player's hands access the two-row keys cleanly
  clearBox(g, 6, 12, 35, 53, 17, 37);
  // Deep midnight-indigo soundboard floor inside the hollowed cavity
  setBox(g, 6, 3, 7, 53, 3, 22, PALETTE.lacquerDeep, 'wood');

  // Sterling-silver corner reinforcement brackets, rear barrel hinges & front clasp lock
  for (const cx of [2, 56]) {
    for (const cz of [4, 36]) {
      setBox(g, cx, 1, cz, cx + 1, 16, cz + 1, PALETTE.silverMid, 'metallic_forged');
      setBox(g, cx, 15, cz, cx + 1, 17, cz + 1, PALETTE.silverBright, 'metallic_forged');
    }
  }
  // Silver trim fillet around upper box rim
  setBox(g, 2, 17, 4, 57, 17, 5, PALETTE.silverMid, 'metallic_forged');
  setBox(g, 2, 17, 4, 3, 17, 37, PALETTE.silverMid, 'metallic_forged');
  setBox(g, 56, 17, 4, 57, 17, 37, PALETTE.silverMid, 'metallic_forged');
  // Twin rear barrel hinges (Z: 3..4, Y: 16..18)
  setBox(g, 11, 16, 3, 17, 18, 4, PALETTE.silverBright, 'metallic_forged');
  setBox(g, 42, 16, 3, 48, 18, 4, PALETTE.silverBright, 'metallic_forged');
  // Front sterling-silver clasp escutcheon (X: 27..32, Y: 6..10, Z: 37)
  setBox(g, CX - 3, 6, 37, CX + 2, 10, 38, PALETTE.silverBright, 'metallic_forged');
  setBox(g, CX - 1, 7, 38, CX, 9, 38, PALETTE.runeBright, 'emissive_rune');

  // Blue-Glow Astral Star-Rune Acoustic Sound-Holes on Front & Side Walls (even-aligned 2x2 for LOD0 & LOD1)
  for (const rx of [12, 20, 38, 46]) {
    clearBox(g, rx, 6, 36, rx + 1, 8, 37);
    setBox(g, rx, 6, 35, rx + 1, 7, 36, PALETTE.runeMid, 'emissive_rune');
    setSafe(g, rx, 7, 36, PALETTE.runeBright, 'emissive_rune');
  }
  // Side glowing star-rune vents on left & right case walls (Z = 14..15)
  for (const sx of [2, 56]) {
    setBox(g, sx, 8, 14, sx + 1, 9, 15, PALETTE.runeMid, 'emissive_rune');
  }

  // 2. 11 Graduated Translucent Moon-Quartz Chime Bars Suspended over Hollow Cavity (Y: 14..16, Z: 8..21)
  // Twin slender silver acoustic suspension rails spanning the hollow chamber
  setBox(g, 6, 13, 11, 53, 13, 11, PALETTE.silverDark, 'metallic_forged');
  setBox(g, 6, 13, 18, 53, 13, 18, PALETTE.silverDark, 'metallic_forged');
  // 11 individual moon-quartz bars with clean air gaps between them
  const barCount = 11;
  for (let i = 0; i < barCount; i++) {
    const bx = 7 + i * 4; // X = 7, 11, 15, ..., 47 (each bar 3 vx wide + 1 vx air gap!)
    const t = i / (barCount - 1); // 0 = longest bass bar, 1 = shortest treble bar
    const zStart = Math.round(8 + t * 2.5);
    const zEnd = Math.round(21 - t * 2.0);
    for (let z = zStart; z <= zEnd; z++) {
      for (let dx = 0; dx <= 2; dx++) {
        const isEdge = dx === 0 || dx === 2 || z === zStart || z === zEnd;
        const col = z === zStart || z === zEnd
          ? PALETTE.quartzEdge
          : isEdge
            ? PALETTE.quartzLight
            : (i & 1) ? PALETTE.quartzMid : PALETTE.quartzDeep;
        setSafe(g, bx + dx, 14, z, col, 'translucent_crystal');
        setSafe(g, bx + dx, 15, z, isEdge ? PALETTE.quartzEdge : PALETTE.quartzLight, 'translucent_crystal');
      }
    }
    // Silver mounting pin stud at both acoustic nodal points of each crystal bar
    setSafe(g, bx + 1, 16, 11, PALETTE.silverGlint, 'metallic_forged');
    setSafe(g, bx + 1, 16, 18, PALETTE.silverGlint, 'metallic_forged');
  }
  // Subtle blue rune glow along cavity floor beneath the quartz chime bars
  setBox(g, 14, 4, 14, 45, 4, 15, PALETTE.runeDeep, 'emissive_rune');

  // 3. Two-Row Miniature Ivory & Ebony Celesta Keyboard (X: 6..53, Y: 10..14, Z: 23..35)
  // 12 Natural Ivory Keys (each 4 vx wide: 3 vx ivory + 1 vx dark key-gap groove)
  for (let k = 0; k < 12; k++) {
    const kx = 6 + k * 4;
    setBox(g, kx, 10, 23, kx + 2, 11, 35, PALETTE.ivoryWarm, 'wood');
    setBox(g, kx, 12, 23, kx + 2, 12, 35, PALETTE.ivoryBright, 'wood');
    // Dark key-separation seam at kx + 3
    if (k < 11) {
      setBox(g, kx + 3, 10, 23, kx + 3, 11, 34, PALETTE.lacquerDeep, 'wood');
    }
  }
  // 8 Raised Ebony Black Sharp/Flat Keys in authentic 2-3-2 celesta groupings
  const sharpSlots = [0, 1, 3, 4, 5, 7, 8, 10];
  for (const s of sharpSlots) {
    const sx = 8 + s * 4;
    setBox(g, sx, 13, 23, sx + 1, 14, 29, PALETTE.ebonyKey, 'wood');
    setBox(g, sx, 14, 24, sx + 1, 14, 28, PALETTE.ebonyKeyHi, 'wood');
  }

  // 4. Opened Hinged Flip-Lid with Engraved Silver Star-Chart & Luminous Astral Stars (Y: 17..40)
  // Lid opens cleanly upward & slightly backward (Z shifts gently from 5 at Y=17 to 2 at Y=40)
  for (let y = 17; y <= 40; y++) {
    const t = (y - 17) / 23;
    const lidZ = Math.round(5.0 - t * 2.6);
    for (let x = 2; x <= 57; x++) {
      const isBorder = x <= 4 || x >= 55 || y <= 18 || y >= 39;
      const isSilverTrim = x === 4 || x === 55 || y === 19 || y === 38;
      // Outer back shell of lid (lidZ - 1..lidZ)
      setSafe(g, x, y, lidZ - 1, isBorder ? PALETTE.lacquerMid : PALETTE.lacquerDark, 'wood');
      setSafe(g, x, y, lidZ, isBorder ? PALETTE.lacquerHighlight : PALETTE.lacquerDeep, 'wood');
      // Raised inner perimeter lip & silver framing molding on inner lid wall (lidZ + 1)
      if (isBorder) {
        setSafe(g, x, y, lidZ + 1, PALETTE.lacquerMid, 'wood');
      } else if (isSilverTrim) {
        setSafe(g, x, y, lidZ + 1, PALETTE.silverBright, 'metallic_forged');
      }
    }
  }

  // Engraved Sterling-Silver Astrolabe Star-Chart on Inner Lid Wall (centered at CX = 30, Y = 29)
  const chartCy = 29;
  for (let y = 20; y <= 37; y++) {
    const dy = y - chartCy;
    const t = (y - 17) / 23;
    const faceZ = Math.round(5.0 - t * 2.6) + 1;
    for (let x = 6; x <= 53; x++) {
      const dx = x - CX;
      const r = Math.hypot(dx * 0.65, dy);
      // Concentric engraved silver astrolabe rings & radial celestial meridian lines
      const onOuterRing = Math.abs(r - 8.2) <= 0.65;
      const onInnerRing = Math.abs(r - 4.2) <= 0.55;
      const onMeridian = (Math.abs(dy) <= 0.5 && Math.abs(dx) <= 18)
        || (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 8)
        || (!coarse && Math.abs(Math.abs(dx) - Math.abs(dy) * 1.6) <= 0.7 && Math.abs(dy) <= 7);
      if (onOuterRing || onInnerRing || onMeridian) {
        setSafe(g, x, y, faceZ, onInnerRing ? PALETTE.silverGlint : PALETTE.silverBright, 'metallic_forged');
      }
    }
  }

  // 7 Luminous Sapphire-Blue Constellation Star Nodes on Inner Lid Star-Chart (2x2 even-aligned for LOD0 & LOD1)
  const stars = [
    [CX - 1, chartCy - 1],     // Central polar star
    [CX - 13, chartCy + 4],    // Upper-left star
    [CX + 12, chartCy + 4],    // Upper-right star
    [CX - 16, chartCy - 3],    // Mid-left star
    [CX + 15, chartCy - 3],    // Mid-right star
    [CX - 7, chartCy - 6],     // Lower-left star
    [CX + 6, chartCy - 6],     // Lower-right star
  ];
  for (const [sx, sy] of stars) {
    const t = (sy - 17) / 23;
    const fz = Math.round(5.0 - t * 2.6) + 1;
    setBox(g, sx, sy, fz, sx + 1, sy + 1, fz, PALETTE.runeBright, 'emissive_rune');
  }

  // Slender Diagonal Sterling-Silver Lid Stay-Arm on right interior edge (X: 54..55)
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const ay = Math.round(16 + u * 13);
    const az = Math.round(15 - u * 10);
    setSafe(g, 54, ay, az, PALETTE.silverBright, 'metallic_forged');
    setSafe(g, 55, ay, az, PALETTE.silverMid, 'metallic_forged');
  }

  return g;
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

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildCelestaBoxVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c3_as_inst_crystal_chime_celesta_box',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
