/**
 * c4_gh_inst_hexagonal_sea_shanty_concertina — 六角航海号子手风琴 (Hexagonal Sea-Shanty Concertina)
 * Phase 3 Wave P3A33 (neon04) Part B portable Greyharbor Admiralty reed instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.005m) resting flush on its lower hexagonal mahogany edge at Y = 0
 *   with zero welded display stand/base
 * - Greyharbor Admiralty twin hexagonal red-mahogany endplates bound with naval brass trim and
 *   genuinely pierced six-petal compass-rose brass fretwork sound grilles (g.clear) over dark velvet
 * - Five crisp zig-zag accordion pleats in deep-crimson oiled sailcloth/vellum with brass hexagonal
 *   corner gusset guards
 * - Multi-row staggered ivory round button keys seated in brass bushings on both endplates, brass
 *   air-release lever, and stitched saddle-leather thumb straps with brass buckles
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.005;
const W = 60;
const H = 42;
const D = 46;

const CY = 17;
const CZ = 23;
const HEX_SQRT3_2 = 0.8660254;

export const id = 'c4_gh_inst_hexagonal_sea_shanty_concertina';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.275, 0.175, 0.195]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'concertina',
      'accordion',
      'greyharbor',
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
  mahogDeep: 0x361410,
  mahogDark: 0x521f17,
  mahogMid: 0x732c1f,
  mahogWarm: 0x913b29,
  mahogGrain: 0x451812,
  brassDeep: 0x6b4d16,
  brassDark: 0x8f6920,
  brassMid: 0xb88b2e,
  brassBright: 0xdcb04c,
  brassHighlight: 0xf2cf7a,
  crimsonDeep: 0x3b0b12,
  crimsonDark: 0x5e121d,
  crimsonMid: 0x851b2a,
  crimsonBright: 0xa82839,
  vellumCream: 0xc9b493,
  velvetDark: 0x1a0d12,
  ivoryMid: 0xd9cfb8,
  ivoryLight: 0xf2ebd9,
  leatherDark: 0x2e1a11,
  leatherMid: 0x4f2e1d,
  leatherStitch: 0x8a5b38,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

/**
 * Regular flat-topped/flat-bottomed hexagon distance metric in (dy, dz).
 * Returns <= apothem inside the hexagon; bottom flat edge sits at dy = -apothem.
 */
function hexDist(dy, dz) {
  const ay = Math.abs(dy);
  const az = Math.abs(dz);
  return Math.max(ay, ay * 0.5 + az * HEX_SQRT3_2);
}

/**
 * Detects whether (dy, dz) is near one of the 6 outer hexagonal vertices.
 */
function isNearHexVertex(dy, dz, apothem) {
  const r = Math.hypot(dy, dz);
  const maxR = apothem / HEX_SQRT3_2; // circumradius
  return r >= maxR - 2.3;
}

function pickMahogany(x, y, z) {
  const g = Math.abs(z * 2 + Math.floor(y / 3) + x * 3) % 5;
  if (g === 0) return PALETTE.mahogGrain;
  if (y >= CY + 8) return g === 2 ? PALETTE.mahogWarm : PALETTE.mahogMid;
  if (y <= CY - 8) return g <= 1 ? PALETTE.mahogDeep : PALETTE.mahogDark;
  return g <= 2 ? PALETTE.mahogMid : PALETTE.mahogDark;
}

function pickBrass(x, y, z, bright = false) {
  const n = Math.abs(x * 5 + y * 7 + z * 3) % 5;
  if (bright && n <= 1) return PALETTE.brassHighlight;
  if (y >= CY + 6) return n <= 2 ? PALETTE.brassBright : PALETTE.brassHighlight;
  if (y <= CY - 6) return n <= 2 ? PALETTE.brassDeep : PALETTE.brassDark;
  return n === 0 ? PALETTE.brassBright : n <= 3 ? PALETTE.brassMid : PALETTE.brassDark;
}

function buildPleatedBellows(g) {
  // Five sharp zig-zag pleats spanning x = 15..45 (period = 6 voxels: 3 voxels down, 3 voxels up)
  const xMin = 15;
  const xMax = 45;
  const peakApothem = 15.8;
  const valleyApothem = 12.6;

  for (let x = xMin; x <= xMax; x++) {
    const phase = (x - xMin) % 6; // 0 = peak, 3 = valley
    const foldFrac = phase <= 3 ? phase / 3 : (6 - phase) / 3; // 0 at peak, 1 at valley
    const apothem = peakApothem - foldFrac * (peakApothem - valleyApothem);
    const isPeak = phase === 0;
    const isValley = phase === 3;

    for (let y = 0; y < H; y++) {
      const dy = y - CY;
      for (let z = 0; z < D; z++) {
        const dz = z - CZ;
        const hd = hexDist(dy, dz);
        if (hd <= apothem && hd >= apothem - 2.2) {
          // Brass corner gusset protectors on all 6 hexagonal ridge peaks
          if (isPeak && isNearHexVertex(dy, dz, apothem)) {
            setMetal(g, x, y, z, pickBrass(x, y, z, true));
          } else if (isPeak && hd >= apothem - 1.1) {
            // Vellum/oiled canvas highlighted outer fold crease
            setMatte(g, x, y, z, (y + z) % 3 === 0 ? PALETTE.vellumCream : PALETTE.crimsonBright);
          } else if (isValley) {
            setMatte(g, x, y, z, PALETTE.crimsonDeep);
          } else {
            const col = foldFrac > 0.5 ? PALETTE.crimsonDark : PALETTE.crimsonMid;
            setMatte(g, x, y, z, col);
          }
        }
      }
    }
  }
}

function buildHexagonalEndplates(g) {
  // Left endplate x = 8..14 (outer face x = 8), Right endplate x = 46..52 (outer face x = 52)
  const sides = [
    { xInner: 14, xOuter: 8, dir: -1 },
    { xInner: 46, xOuter: 52, dir: 1 },
  ];

  for (const s of sides) {
    const x0 = Math.min(s.xInner, s.xOuter);
    const x1 = Math.max(s.xInner, s.xOuter);

    for (let x = x0; x <= x1; x++) {
      const distOut = Math.abs(x - s.xInner); // 0 at bellows seam -> 6 at outer face
      // Subtle stepped chamfer on the outermost rim
      const apothem = distOut === 6 ? 16.2 : 17.0;

      for (let y = 0; y < H; y++) {
        const dy = y - CY;
        for (let z = 0; z < D; z++) {
          const dz = z - CZ;
          const hd = hexDist(dy, dz);
          if (hd > apothem) continue;

          const isOuterRim = hd >= apothem - 1.3;
          const isBrassBand = (distOut === 0 || distOut === 1) && isOuterRim;
          const isCornerCap = isNearHexVertex(dy, dz, apothem) && hd >= apothem - 2.0 && distOut >= 3;

          if (isBrassBand || isCornerCap) {
            setMetal(g, x, y, z, pickBrass(x, y, z, distOut >= 4));
          } else if (distOut === 5 && hd <= 13.0) {
            // Dark acoustic velvet backing behind the pierced brass grille
            setMatte(g, x, y, z, PALETTE.velvetDark);
          } else if (distOut === 6 && hd <= 13.0) {
            // Outer brass fretwork sound-grille plate (will be pierced below via g.clear)
            const r = Math.hypot(dy, dz);
            const isRing = (r >= 11.4 && r <= 13.0) || (r >= 5.2 && r <= 6.4) || r <= 2.2;
            const angle = Math.atan2(dy, dz);
            // Six radial compass-rose spokes
            const spoke = Math.abs(Math.sin(angle * 3));
            const isSpoke = r > 2.0 && r < 11.8 && spoke < 0.24;

            if (isRing || isSpoke) {
              setMetal(g, x, y, z, r <= 2.2 ? PALETTE.brassHighlight : pickBrass(x, y, z, true));
            } else {
              // Genuine fretwork cutout exposing the dark velvet recess beneath
              g.clear(x, y, z);
            }
          } else {
            // Solid red mahogany endplate body
            setMatte(g, x, y, z, pickMahogany(x, y, z));
          }
        }
      }
    }

    // Multi-row staggered ivory round button keys on outer face (seated in brass bushings)
    // Arranged in 3 clean musical rows across the middle/lower-front arc of each hexagonal face
    const keyOffsets = [
      // Outer row (6 keys)
      [-9, -6], [-9, -2], [-9, 2], [-9, 6],
      [-5, -9], [-5, 9],
      // Middle row (6 keys)
      [-4, -5], [-4, -1], [-4, 3], [-4, 7],
      [1, -8], [1, 8],
      // Upper/inner row (6 keys)
      [2, -4], [2, 0], [2, 4],
      [7, -6], [7, -2], [7, 2], [7, 6],
    ];

    for (let k = 0; k < keyOffsets.length; k++) {
      const [dy, dz] = keyOffsets[k];
      const ky = CY + dy;
      const kz = CZ + dz;
      const kxBase = s.xOuter + s.dir;
      const kxTip = s.xOuter + s.dir * 2;
      if (!inBounds(kxTip, ky, kz)) continue;

      // Brass key bushing collar on the endplate surface
      for (let oy = -1; oy <= 1; oy++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(oy) + Math.abs(oz) <= 1) {
            setMetal(g, s.xOuter, ky + oy, kz + oz, PALETTE.brassMid);
          }
        }
      }
      // Raised round ivory button keycap (every 5th key has warm brass/ivory highlight)
      setMatte(g, kxBase, ky, kz, PALETTE.ivoryMid);
      setMatte(g, kxTip, ky, kz, PALETTE.ivoryLight);
      setMatte(g, kxBase, ky + 1, kz, PALETTE.ivoryMid);
      setMatte(g, kxBase, ky, kz + 1, PALETTE.ivoryMid);
    }

    // Stitched saddle-leather thumb strap arching over the rear-side edge (+Z side of each endplate)
    const strapZ = CZ + 11;
    for (let dy = -11; dy <= 11; dy++) {
      const u = dy / 11; // -1..1
      // Smooth arch protruding outward in X so a player's thumb slides cleanly underneath
      const archOut = Math.round(Math.cos(u * Math.PI * 0.5) * 3.8);
      const sx = s.xOuter + s.dir * (1 + archOut);
      const sy = CY + dy;

      // Forged brass strap-anchor buckles at top & bottom ends of the leather thumb strap
      const isBuckle = Math.abs(dy) >= 9;
      for (let dz = -1; dz <= 1; dz++) {
        const sz = strapZ + dz;
        if (!inBounds(sx, sy, sz)) continue;
        if (isBuckle) {
          setMetal(g, sx, sy, sz, PALETTE.brassHighlight);
          // Anchor post back to mahogany endplate
          for (let step = 1; step <= archOut; step++) {
            setMetal(g, s.xOuter + s.dir * step, sy, sz, PALETTE.brassDark);
          }
        } else {
          const isStitch = Math.abs(dz) === 1 && Math.abs(dy) % 2 === 0;
          setMatte(g, sx, sy, sz, isStitch ? PALETTE.leatherStitch : dz === 0 ? PALETTE.leatherMid : PALETTE.leatherDark);
        }
      }
    }
  }

  // Naval brass air-release valve button on upper-front edge of right endplate
  for (let dz = -1; dz <= 1; dz++) {
    setMetal(g, 52, CY + 13, CZ - 5 + dz, PALETTE.brassBright);
    setMetal(g, 53, CY + 13, CZ - 5 + dz, PALETTE.brassHighlight);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildPleatedBellows(g);
  buildHexagonalEndplates(g);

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
  name: '六角航海号子手风琴',
  nameEn: 'Hexagonal Sea-Shanty Concertina',
  category: 'instrument',
  culture: 'greyharbor_shipyard_admiralty',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
