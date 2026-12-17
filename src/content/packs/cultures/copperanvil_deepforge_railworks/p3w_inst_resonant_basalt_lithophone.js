/**
 * c4_ca_inst_resonant_basalt_lithophone — 共鸣玄武岩磬琴 (Resonant Basalt Lithophone)
 * Phase 3 Wave P3A32 (neon04) Part B portable Copperanvil percussion instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m portable handheld scale (VS = 0.007m) with zero heavy display stand/plinth
 * - Copperanvil dwarven trapezoidal black-iron and riveted red-copper portable resonator frame
 *   (metallic_forged) with genuinely hollowed interior resonance trough, pierced octagonal front
 *   sound-ports (g.clear), and forged copper end carry-handles
 * - Twin speckled natural cork damper rail strips supporting 9 graduated honed dark-basalt
 *   resonance slabs with beveled upper rims and inlaid molten-gold dwarven runes (emissive_rune)
 * - Accompanying pair of forged red-copper handle mallets with stitched leather wraps and padded
 *   leather striker heads resting cleanly at Y = 0
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007;
const W = 76;
const H = 22;
const D = 48;

const CZ = 21;

export const id = 'c4_ca_inst_resonant_basalt_lithophone';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.476, 0.119, 0.294]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'lithophone',
      'percussion',
      'copperanvil',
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
  ironDeep: 0x202329,
  ironMid: 0x383e47,
  ironBright: 0x5c6470,
  copperDark: 0x7d3b20,
  copperMid: 0xb0582f,
  copperBright: 0xd97843,
  copperHighlight: 0xf2a36b,
  basaltDeep: 0x1d1f24,
  basaltDark: 0x2b2e36,
  basaltMid: 0x3e424d,
  basaltSpecular: 0x565c6b,
  corkDark: 0x7d5d38,
  corkMid: 0xa68051,
  corkLight: 0xc7a371,
  lavaAmber: 0xd96b14,
  lavaGold: 0xffa629,
  lavaBright: 0xffe07d,
  leatherDark: 0x3d2214,
  leatherMid: 0x663a22,
  leatherTan: 0x8f5634,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setRune(g, x, y, z, col) {
  g.set(x, y, z, col, 'emissive_rune');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickBasalt(x, y, z, barIdx) {
  const n = Math.abs(x * 7 + y * 13 + z * 11 + barIdx * 5) % 9;
  if (y >= 15 && n <= 1) return PALETTE.basaltSpecular;
  if (n <= 2) return PALETTE.basaltDeep;
  if (n <= 5) return PALETTE.basaltDark;
  return PALETTE.basaltMid;
}

function pickCork(x, y, z) {
  const n = Math.abs(x * 5 + y * 3 + z * 7) % 5;
  return n === 0 ? PALETTE.corkDark : n <= 2 ? PALETTE.corkMid : PALETTE.corkLight;
}

function pickIron(x, y, z) {
  const n = Math.abs(x * 3 + y * 5 + z * 7) % 6;
  return n === 0 ? PALETTE.ironBright : n <= 3 ? PALETTE.ironMid : PALETTE.ironDeep;
}

function pickCopper(x, y, z, highlight = false) {
  const n = Math.abs(x * 5 + y * 7 + z * 3) % 5;
  if (highlight && n <= 1) return PALETTE.copperHighlight;
  if (n === 0) return PALETTE.copperBright;
  return n <= 3 ? PALETTE.copperMid : PALETTE.copperDark;
}

function paintSphere(g, cx, cy, cz, r, painter) {
  const rc = Math.ceil(r + 0.5);
  const r2 = r * r;
  for (let dx = -rc; dx <= rc; dx++) {
    for (let dy = -rc; dy <= rc; dy++) {
      for (let dz = -rc; dz <= rc; dz++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (inBounds(x, y, z)) {
            painter(g, x, y, z, dx, dy, dz);
          }
        }
      }
    }
  }
}

/**
 * Half-depth of the trapezoidal resonator box at x in [6, 69].
 * Wide bass end on left (x = 6 -> halfD = 14.5), narrow treble end on right (x = 69 -> halfD = 8.0).
 */
function frameHalfDepth(x) {
  const t = Math.max(0, Math.min(1, (x - 6) / 63));
  return 14.5 - t * 6.5;
}

function buildTrapezoidalResonatorFrame(g) {
  const xMin = 6;
  const xMax = 69;

  // 1. Solid trapezoidal black-iron & riveted red-copper resonator box (y = 0..10)
  for (let x = xMin; x <= xMax; x++) {
    const hd = frameHalfDepth(x);
    const zMin = Math.round(CZ - hd);
    const zMax = Math.round(CZ + hd);

    for (let y = 0; y <= 10; y++) {
      for (let z = zMin; z <= zMax; z++) {
        const isWallX = x <= xMin + 1 || x >= xMax - 1;
        const isWallZ = z <= zMin + 1 || z >= zMax - 1;
        const isFloor = y <= 1;
        const isRim = y === 0 || y === 1 || y === 9 || y === 10;
        const isCorner = (x <= xMin + 3 || x >= xMax - 3) && (z <= zMin + 2 || z >= zMax - 2);

        if (isWallX || isWallZ || isFloor) {
          if (isCorner || (isRim && (isWallX || isWallZ))) {
            setMetal(g, x, y, z, pickCopper(x, y, z, y === 10));
          } else {
            setMetal(g, x, y, z, pickIron(x, y, z));
          }
        }
      }
    }

    // Raised red-copper rivets along front & back walls every 7 voxels
    if ((x - xMin) % 7 === 3 && x > xMin + 2 && x < xMax - 2) {
      setMetal(g, x, 2, zMax + 1, PALETTE.copperHighlight);
      setMetal(g, x, 8, zMax + 1, PALETTE.copperHighlight);
      setMetal(g, x, 2, zMin - 1, PALETTE.copperBright);
      setMetal(g, x, 8, zMin - 1, PALETTE.copperBright);
    }
  }

  // 2. Genuinely hollow interior acoustic resonator trough via g.clear
  for (let x = xMin + 2; x <= xMax - 2; x++) {
    const hd = frameHalfDepth(x) - 2.1;
    const zMin = Math.ceil(CZ - hd);
    const zMax = Math.floor(CZ + hd);
    for (let y = 2; y <= 10; y++) {
      for (let z = zMin; z <= zMax; z++) {
        g.clear(x, y, z);
      }
    }
  }

  // 3. Three pierced dwarven octagonal sound-ports on the front trapezoidal wall (g.clear)
  const portXs = [19, 37, 54];
  for (const px of portXs) {
    const zFront = Math.round(CZ + frameHalfDepth(px));
    // Copper rim framing each octagonal sound port
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
        if (oct <= 3.1 && oct > 1.8) {
          const x = px + dx;
          const y = 5 + dy;
          const zf = Math.round(CZ + frameHalfDepth(x));
          if (inBounds(x, y, zf)) {
            setMetal(g, x, y, zf, PALETTE.copperBright);
          }
        }
      }
    }
    // Hollow port straight through front wall into resonance cavity
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          const x = px + dx;
          const y = 5 + dy;
          const zf = Math.round(CZ + frameHalfDepth(x));
          for (let dz = -2; dz <= 1; dz++) {
            if (inBounds(x, y, zf + dz)) g.clear(x, y, zf + dz);
          }
        }
      }
    }
  }

  // 4. Forged copper side carry handles at left (x = 4..5) and right (x = 70..71) ends
  for (const [hx, zSpan] of [[4, 5], [71, 3]]) {
    const anchorX = hx < 10 ? xMin - 1 : xMax + 1;
    for (let dz = -zSpan; dz <= zSpan; dz++) {
      const z = CZ + dz;
      const isBracket = Math.abs(dz) === zSpan;
      if (isBracket) {
        setMetal(g, anchorX, 5, z, PALETTE.copperMid);
        setMetal(g, anchorX, 6, z, PALETTE.copperBright);
      }
      setMetal(g, hx, 5, z, PALETTE.copperBright);
      setMetal(g, hx, 6, z, PALETTE.copperHighlight);
    }
  }

  // 5. Twin natural cork damper rail strips along the top front & back rims (y = 11)
  for (let x = xMin + 1; x <= xMax - 1; x++) {
    const hd = frameHalfDepth(x) - 0.8;
    for (const sign of [-1, 1]) {
      const zc = Math.round(CZ + sign * hd);
      for (let dz = -1; dz <= 0; dz++) {
        if (inBounds(x, 11, zc + dz)) {
          setMatte(g, x, 11, zc + dz, pickCork(x, 11, zc + dz));
        }
      }
    }
  }
}

function buildBasaltBarsWithRunes(g) {
  // 9 graduated honed dark-basalt resonance stone bars across x = 9..66
  const barCount = 9;
  const startX = 9;
  const barWidth = 5;
  const pitch = 7;

  for (let i = 0; i < barCount; i++) {
    const x0 = startX + i * pitch;
    const x1 = x0 + barWidth - 1;
    const cx = x0 + 2;
    const t = i / (barCount - 1);

    // Bar length overhangs slightly past the trapezoidal cork rails
    const halfLen = Math.round(16.0 - t * 6.8);
    const z0 = CZ - halfLen;
    const z1 = CZ + halfLen;

    // Sculpt beveled honed basalt slab (y = 12..15)
    for (let x = x0; x <= x1; x++) {
      for (let y = 12; y <= 15; y++) {
        for (let z = z0; z <= z1; z++) {
          const isTopBevel = y === 15 && (x === x0 || x === x1 || z === z0 || z === z1);
          if (isTopBevel) continue;
          setMatte(g, x, y, z, pickBasalt(x, y, z, i));
        }
      }
    }

    // Twin red-copper nodal mounting pin caps anchoring the stone bar over the cork damper strips
    const railHd = Math.round(frameHalfDepth(cx) - 0.8);
    for (const sign of [-1, 1]) {
      const pz = CZ + sign * railHd;
      if (inBounds(cx, 15, pz)) {
        setMetal(g, cx, 15, pz, PALETTE.copperHighlight);
        setMetal(g, cx, 16, pz, PALETTE.copperBright);
      }
    }

    // Inlaid glowing molten-gold dwarven geometric rune on the center top face of each basalt bar
    const runeStyle = i % 3;
    setRune(g, cx, 15, CZ, PALETTE.lavaBright);
    setRune(g, cx, 15, CZ - 1, PALETTE.lavaGold);
    setRune(g, cx, 15, CZ + 1, PALETTE.lavaGold);
    if (runeStyle === 0) {
      // Angular chevron rune
      setRune(g, cx - 1, 15, CZ - 2, PALETTE.lavaAmber);
      setRune(g, cx + 1, 15, CZ - 2, PALETTE.lavaAmber);
      setRune(g, cx - 1, 15, CZ + 2, PALETTE.lavaAmber);
      setRune(g, cx + 1, 15, CZ + 2, PALETTE.lavaAmber);
    } else if (runeStyle === 1) {
      // Diamond anvil rune
      setRune(g, cx - 1, 15, CZ, PALETTE.lavaGold);
      setRune(g, cx + 1, 15, CZ, PALETTE.lavaGold);
      setRune(g, cx, 15, CZ - 2, PALETTE.lavaAmber);
      setRune(g, cx, 15, CZ + 2, PALETTE.lavaAmber);
    } else {
      // Stepped forge glyph
      setRune(g, cx - 1, 15, CZ - 1, PALETTE.lavaAmber);
      setRune(g, cx + 1, 15, CZ + 1, PALETTE.lavaAmber);
      setRune(g, cx, 15, CZ - 2, PALETTE.lavaGold);
      setRune(g, cx, 15, CZ + 2, PALETTE.lavaGold);
    }
  }
}

function buildCopperLeatherMallets(g) {
  // Pair of forged red-copper handle mallets with stitched leather wraps & heads resting on Y = 0 in front
  const mallets = [
    { x0: 14, z0: 41, x1: 44, z1: 42 },
    { x0: 62, z0: 39, x1: 32, z1: 44 },
  ];

  for (const m of mallets) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = m.x0 + (m.x1 - m.x0) * t;
      const sz = m.z0 + (m.z1 - m.z0) * t;
      const sy = 1.4;

      if (t < 0.08) {
        // Forged dark-iron end pommel
        paintSphere(g, sx, sy, sz, 1.15, (gr, x, y, z) => setMetal(gr, x, y, z, PALETTE.ironMid));
      } else if (t < 0.36) {
        // Stitched leather hand-grip wrap
        paintSphere(g, sx, sy, sz, 1.1, (gr, x, y, z) => {
          setMatte(gr, x, y, z, Math.floor(i / 2) % 2 === 0 ? PALETTE.leatherMid : PALETTE.leatherDark);
        });
      } else if (t < 0.88) {
        // Forged red-copper shaft
        paintSphere(g, sx, sy, sz, 0.85, (gr, x, y, z) => {
          setMetal(gr, x, y, z, pickCopper(x, y, z, t > 0.78));
        });
      } else {
        // Padded stitched leather striker head resting cleanly at Y = 0
        paintSphere(g, sx, 2.2, sz, 2.35, (gr, x, y, z) => {
          const seam = y === 2;
          const col = seam ? PALETTE.leatherDark : y >= 3 ? PALETTE.leatherTan : PALETTE.leatherMid;
          setMatte(gr, x, y, z, col);
        });
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildTrapezoidalResonatorFrame(g);
  buildBasaltBarsWithRunes(g);
  buildCopperLeatherMallets(g);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      atomicSpec,
      groundOffsetY: 0,
    },
  );
  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id,
  name: '共鸣玄武岩磬琴',
  nameEn: 'Resonant Basalt Lithophone',
  category: 'instrument',
  culture: 'copperanvil_deepforge_railworks',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
