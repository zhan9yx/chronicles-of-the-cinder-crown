/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p5r_sunken_armada_pearl_crown.js
 * Session 5 Phase 5 - Wave P5F34 Seat 4 (Sunken Armada Black-Pearl Sea-King Crown).
 *
 * Implements the V3.2 Mastercraft relic prop
 * `c3_gh_relic_sunken_armada_pearl_crown`
 * (`pack_c3_culture_greyharbor_south`):
 * - Stepped octagonal deep-navy velvet display plinth grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`cloth_velvet`), edged with dark-ebony trim,
 *   a domed velvet crown-rest cushion, and a front mithril S-rank guild seal plaque.
 * - Hollow rustless sea-gold octagonal wave-crest crown (`metallic_forged`) with
 *   braided circlet bands, eight surging wave arches, a central brow trident crest,
 *   and clawed bezel mounts, hollowed cleanly via `g.clear()`.
 * - Sculpted white-jade coral branches intertwining with the sea-gold wave arches
 *   and five iridescent abyssal black pearls (one prominent brow pearl plus four
 *   quadrant pearls around the octagonal crown) in `glazed_ceramic`.
 * - Subtle thalassic teal-gold tide-rune sheen inlaid along the recessed circlet
 *   groove, brow trident core, and guild nameplate (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_gh_relic_sunken_armada_pearl_crown';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_greyharbor_south';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 54;
const GRID_D = 58;
const CX = 29;
const CZ = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄金舰队黑珍珠海神冠',
  nameEn: 'Sunken Armada Black-Pearl Sea-King Crown',
  category: 'relic',
  subCategory: 'sunken_armada_sea_king_crown',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'sunken_armada_admiral_black_pearl_crown' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['crown', 'black_pearl', 'sea_gold', 'white_jade_coral', 'armada', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.25, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.25, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_sunken_armada_pearl_crown',
      kind: 'inspect',
      offset: Object.freeze([0, 0.14, 0.20]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'sea_gold_tide_crown_crest',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.16, 0]),
    description: 'Subtle thalassic resonance along the octagonal sea-gold wave-crest crown',
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * Octagonal Chebyshev + Manhattan norm helper for regular 8-sided profiles.
 */
function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

/**
 * 1. Builds the stepped octagonal deep-navy velvet display plinth grounded
 * strictly flush at gy = 0..11 (`cloth_velvet`), with dark-ebony lower skirt
 * molding, sea-gold corner fillet trim, domed velvet crown-rest cushion, and
 * front S-rank mithril guild crest plaque (`metallic_forged` + `emissive_glow`).
 */
function buildVelvetSteppedPlinth(g, pal) {
  // Lower dark-ebony octagonal base foot (gy = 0..2)
  for (let y = 0; y <= 2; y++) {
    const rOuter = y === 0 ? 23.0 : y === 1 ? 22.5 : 21.8;
    for (let dx = -24; dx <= 24; dx++) {
      for (let dz = -24; dz <= 24; dz++) {
        const od = octDist(dx, dz);
        if (od <= rOuter) {
          const isRim = od >= rOuter - 1.2;
          setV(
            g,
            CX + dx,
            y,
            CZ + dz,
            isRim && y === 2 ? pal.seaGoldDeep : pal.ebonyBase,
            isRim && y === 2 ? 'metallic_forged' : 'wood_ebony'
          );
        }
      }
    }
  }

  // Stepped deep-navy velvet plinth tiers (gy = 3..10)
  for (let y = 3; y <= 10; y++) {
    let rOuter = 20.5;
    if (y >= 6 && y <= 8) rOuter = 18.6;
    if (y >= 9) rOuter = 17.0;

    for (let dx = -22; dx <= 22; dx++) {
      for (let dz = -22; dz <= 22; dz++) {
        const od = octDist(dx, dz);
        if (od <= rOuter) {
          const isGoldTrim = (y === 5 || y === 8) && od >= rOuter - 1.1;
          if (isGoldTrim) {
            setV(g, CX + dx, y, CZ + dz, pal.seaGoldMid, 'metallic_forged');
          } else {
            const isTopBevel = y === 10 && od >= rOuter - 1.5;
            setV(g, CX + dx, y, CZ + dz, isTopBevel ? pal.navyVelvetHi : pal.navyVelvet, 'cloth_velvet');
          }
        }
      }
    }
  }

  // Domed deep-navy velvet cushion cradling the crown base (gy = 11..15)
  for (let y = 11; y <= 15; y++) {
    const dy = y - 10;
    const rMax = Math.sqrt(Math.max(0, 14.5 * 14.5 - dy * dy * 5.2));
    for (let dx = -15; dx <= 15; dx++) {
      for (let dz = -15; dz <= 15; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= rMax) {
          const isCrest = y >= 14 && r <= 7.0;
          setV(g, CX + dx, y, CZ + dz, isCrest ? pal.navyVelvetHi : pal.navyVelvetDark, 'cloth_velvet');
        }
      }
    }
  }

  // Front S-rank mithril guild approval nameplate mounted on +Z plinth face (gy = 3..7)
  const plateZ = CZ + 21;
  for (let y = 3; y <= 7; y++) {
    for (let dx = -6; dx <= 6; dx++) {
      const isBorder = y === 3 || y === 7 || Math.abs(dx) === 6;
      const isRuneDot = y === 5 && (dx === -3 || dx === 0 || dx === 3);
      if (isBorder) {
        setV(g, CX + dx, y, plateZ, pal.mithrilEdge, 'metallic_forged');
      } else if (isRuneDot) {
        setV(g, CX + dx, y, plateZ, pal.tideGlowBright, 'emissive_glow');
      } else {
        setV(g, CX + dx, y, plateZ, pal.mithrilCore, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Builds the rustless sea-gold octagonal wave-crest crown (`metallic_forged`),
 * hollowing the interior via `g.clear()`, inlaying a recessed thalassic tide-rune
 * band (`emissive_glow`), raising 8 octagonal wave arches, and sculpting the
 * central front brow sea-king trident crest.
 */
function buildSeaGoldWaveCrown(g, pal) {
  const baseY = 11;

  // Octagonal lower circlet band (gy = 11..19)
  for (let y = baseY; y <= 19; y++) {
    const flare = (y - baseY) * 0.14;
    const rOuter = 16.0 + flare;
    const rInner = 12.6 + flare * 0.7;

    for (let dx = -20; dx <= 20; dx++) {
      for (let dz = -20; dz <= 20; dz++) {
        const od = octDist(dx, dz);
        if (od <= rOuter && od >= rInner) {
          const isBraidedRim = y === baseY || y === 12 || y === 18 || y === 19;
          const isRuneChannel = y === 15 && od >= rOuter - 1.1;
          const angle = Math.atan2(dx, dz);
          const seg = Math.round(((angle + Math.PI) / (Math.PI * 2)) * 32);

          if (isRuneChannel && seg % 2 === 0) {
            setV(g, CX + dx, y, CZ + dz, pal.tideGlowCore, 'emissive_glow');
          } else if (isBraidedRim) {
            const ropeHi = (dx + dz + y) % 2 === 0;
            setV(g, CX + dx, y, CZ + dz, ropeHi ? pal.seaGoldHi : pal.seaGoldMid, 'metallic_forged');
          } else {
            const innerDark = od <= rInner + 1.1;
            setV(g, CX + dx, y, CZ + dz, innerDark ? pal.seaGoldDeep : pal.seaGoldMid, 'metallic_forged');
          }
        }
      }
    }
  }

  // Hollow the interior of the crown cleanly above the velvet cushion via g.clear()
  for (let y = 16; y <= 38; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        if (Math.hypot(dx, dz) < 11.4) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Eight surging sea-gold wave-crest pillars & curling arches around the octagon (gy = 19..42)
  for (let k = 0; k < 8; k++) {
    const theta = (k * Math.PI) / 4; // 0 = front (+Z), PI/4 = NE, etc.
    const isCardinal = k % 2 === 0;
    const isFront = k === 0;
    const maxRise = isFront ? 24 : isCardinal ? 19 : 16;

    for (let step = 0; step <= maxRise; step++) {
      const t = step / maxRise;
      const y = 19 + step;
      // S-curve surging wave profile: flares out slightly, then curls gracefully inward at crest
      const rMid = 16.8 + Math.sin(t * Math.PI * 0.85) * 1.6 - Math.pow(t, 2.2) * 3.8;
      const curlAngle = theta + Math.sin(t * Math.PI) * 0.08 * (k % 2 === 0 ? 1 : -1);
      const cx = CX + Math.round(Math.sin(curlAngle) * rMid);
      const cz = CZ + Math.round(Math.cos(curlAngle) * rMid);
      const thick = t < 0.35 ? 2 : t < 0.78 ? 1 : 1;

      for (let ox = -thick; ox <= thick; ox++) {
        for (let oz = -thick; oz <= thick; oz++) {
          if (Math.abs(ox) + Math.abs(oz) <= thick + (t < 0.3 ? 1 : 0)) {
            const col = t > 0.72 ? pal.seaGoldHi : t > 0.3 ? pal.seaGoldMid : pal.seaGoldDeep;
            setV(g, cx + ox, y, cz + oz, col, 'metallic_forged');
          }
        }
      }

      // Connect adjacent octagonal wave arches with scalloped sea-gold bridge arcs (gy = 25..31)
      if (step >= 5 && step <= 11) {
        const nextTheta = ((k + 1) * Math.PI) / 4;
        const frac = (step - 5) / 6;
        const arcAngle = theta + (nextTheta - theta) * frac;
        const arcY = 23 + Math.round(Math.sin(frac * Math.PI) * 5.5);
        const arcR = 16.6 + Math.sin(frac * Math.PI) * 0.9;
        const ax = CX + Math.round(Math.sin(arcAngle) * arcR);
        const az = CZ + Math.round(Math.cos(arcAngle) * arcR);
        for (let oy = 0; oy <= 1; oy++) {
          setV(g, ax, arcY + oy, az, oy === 1 ? pal.seaGoldHi : pal.seaGoldMid, 'metallic_forged');
          setV(g, ax + (ax > CX ? -1 : 1), arcY + oy, az, pal.seaGoldDeep, 'metallic_forged');
        }
      }
    }
  }

  // Front Sea-King trident crest finial above the brow (+Z, gy = 35..48)
  const browZ = CZ + 15;
  // Central vertical trident spear
  for (let y = 35; y <= 48; y++) {
    const hw = y >= 45 ? 0 : y >= 41 ? 1 : 1;
    for (let dx = -hw; dx <= hw; dx++) {
      const isCoreGlow = dx === 0 && (y === 40 || y === 42 || y === 44);
      setV(
        g,
        CX + dx,
        y,
        browZ - Math.round((y - 35) * 0.14),
        isCoreGlow ? pal.tideGlowBright : y >= 44 ? pal.seaGoldHi : pal.seaGoldMid,
        isCoreGlow ? 'emissive_glow' : 'metallic_forged'
      );
      if (y <= 43) {
        setV(g, CX + dx, y, browZ - Math.round((y - 35) * 0.14) - 1, pal.seaGoldDeep, 'metallic_forged');
      }
    }
  }
  // Twin curved outer trident prongs flanking the brow spear
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 10; s++) {
      const y = 36 + s;
      const dx = side * (s < 3 ? 2 + s : s < 7 ? 5 : 4);
      const dz = browZ - Math.round(s * 0.16);
      setV(g, CX + dx, y, dz, s >= 7 ? pal.seaGoldHi : pal.seaGoldMid, 'metallic_forged');
      setV(g, CX + dx, y, dz - 1, pal.seaGoldDeep, 'metallic_forged');
      if (s === 2 || s === 3) {
        setV(g, CX + side * (Math.abs(dx) - 1), y, dz, pal.seaGoldMid, 'metallic_forged');
      }
    }
  }

  // Four soaring crown vault ribs arching from cardinal crests toward a top sea-gold orb finial (gy = 37..47)
  for (let k = 0; k < 4; k++) {
    const theta = (k * Math.PI) / 2;
    for (let s = 0; s <= 14; s++) {
      const t = s / 14;
      const r = 14.2 * (1 - t);
      const y = 37 + Math.round(Math.sin(t * Math.PI * 0.5) * 9.5);
      const rx = CX + Math.round(Math.sin(theta) * r);
      const rz = CZ + Math.round(Math.cos(theta) * r);
      setV(g, rx, y, rz, t > 0.6 ? pal.seaGoldHi : pal.seaGoldMid, 'metallic_forged');
      setV(g, rx, y - 1, rz, pal.seaGoldDeep, 'metallic_forged');
    }
  }
  // Top sea-gold finial jewel-crown knot (gy = 46..50)
  for (let y = 46; y <= 50; y++) {
    const r = y === 48 ? 2.2 : y === 47 || y === 49 ? 1.5 : 0.8;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) <= r) {
          const isGlow = y === 48 && dx === 0 && dz === 0;
          setV(
            g,
            CX + dx,
            y,
            CZ + dz,
            isGlow ? pal.tideGlowBright : y >= 49 ? pal.seaGoldHi : pal.seaGoldMid,
            isGlow ? 'emissive_glow' : 'metallic_forged'
          );
        }
      }
    }
  }
}

/**
 * 3. Sculpts white-jade coral branches (`glazed_ceramic`) intertwining with the
 * eight sea-gold wave arches, branching gracefully upward and outward with ivory-jade
 * highlights and pale celadon-white tips.
 */
function buildWhiteJadeCoralBranches(g, pal) {
  for (let k = 0; k < 8; k++) {
    const baseAngle = (k * Math.PI) / 4 + Math.PI / 8; // Interleaved between the 8 gold wave pillars
    const branchHeight = k === 0 || k === 7 ? 19 : 16;

    // Main intertwined coral stem
    for (let s = 0; s <= branchHeight; s++) {
      const t = s / branchHeight;
      const y = 18 + s;
      const sway = Math.sin(t * Math.PI * 1.4) * 0.11 * (k % 2 === 0 ? 1 : -1);
      const ang = baseAngle + sway;
      const r = 17.2 + Math.sin(t * Math.PI * 0.7) * 1.8 - t * 1.4;
      const bx = CX + Math.round(Math.sin(ang) * r);
      const bz = CZ + Math.round(Math.cos(ang) * r);
      const col = t > 0.72 ? pal.whiteJadeTip : t > 0.3 ? pal.whiteJadeMid : pal.whiteJadeDeep;

      setV(g, bx, y, bz, col, 'glazed_ceramic');
      if (t < 0.65) {
        const ix = CX + Math.round(Math.sin(ang) * (r - 1));
        const iz = CZ + Math.round(Math.cos(ang) * (r - 1));
        setV(g, ix, y, iz, pal.whiteJadeDeep, 'glazed_ceramic');
      }

      // Twin antler-like coral forks branching off left and right
      if (s === 6 || s === 11) {
        const forkDir = s === 6 ? 1 : -1;
        for (let f = 1; f <= 5; f++) {
          const ft = f / 5;
          const fang = ang + forkDir * ft * 0.17;
          const fr = r + ft * 1.8;
          const fx = CX + Math.round(Math.sin(fang) * fr);
          const fz = CZ + Math.round(Math.cos(fang) * fr);
          const fy = y + Math.round(ft * 4.2);
          setV(g, fx, fy, fz, f >= 4 ? pal.whiteJadeTip : pal.whiteJadeMid, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Helper to sculpt a single iridescent abyssal black pearl (`glazed_ceramic`)
 * cradled inside a clawed sea-gold bezel (`metallic_forged`).
 */
function placeAbyssalBlackPearl(g, px, py, pz, radius, nx, nz, pal) {
  const rCeil = Math.ceil(radius) + 1;

  // Sea-gold clawed bezel collar behind & around the pearl equator
  for (let dy = -rCeil; dy <= rCeil; dy++) {
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx, dy, dz);
        const dotOut = dx * nx + dz * nz;
        if (d <= radius + 1.15 && d >= radius - 0.1 && dotOut <= 0.6) {
          setV(g, px + dx, py + dy, pz + dz, pal.seaGoldHi, 'metallic_forged');
        }
      }
    }
  }

  // Iridescent abyssal black pearl sphere with peacock-teal, violet-indigo & silver-nacre sheen
  for (let dy = -rCeil; dy <= rCeil; dy++) {
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= radius) {
          const dotOut = (dx * nx + dz * nz) / Math.max(1, radius);
          const ny = dy / Math.max(1, radius);
          let col = pal.pearlObsidian;
          if (ny > 0.42 && dotOut > 0.35) {
            col = pal.pearlNacreSpec;
          } else if (ny > 0.1 && dotOut > 0.15) {
            col = pal.pearlPeacockTeal;
          } else if (ny < -0.18 && dotOut > 0.05) {
            col = pal.pearlAbyssViolet;
          }
          setV(g, px + dx, py + dy, pz + dz, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * 4. Sets the five iridescent abyssal black pearls:
 * - 1 hero brow pearl at the front (+Z) wave-crest bezel;
 * - 4 cardinal/quadrant pearls symmetrically mounted around the four sides
 *   (NE, NW, SE, SW) of the octagonal crown.
 */
function buildFiveAbyssalBlackPearls(g, pal) {
  // 1. Hero Brow Pearl (+Z front)
  placeAbyssalBlackPearl(g, CX, 28, CZ + 18, 3.8, 0, 1, pal);

  // 2-5. Four Quadrant Pearls around the four sides of the octagonal crown
  const quadAngles = [
    Math.PI * 0.25,
    Math.PI * 0.75,
    Math.PI * 1.25,
    Math.PI * 1.75,
  ];
  for (const ang of quadAngles) {
    const nx = Math.sin(ang);
    const nz = Math.cos(ang);
    const px = CX + Math.round(nx * 18.0);
    const pz = CZ + Math.round(nz * 18.0);
    placeAbyssalBlackPearl(g, px, 25, pz, 2.8, nx, nz, pal);
  }
}

function populateCrownGrid(g) {
  const pal = {
    // Deep-navy velvet stepped display plinth (`cloth_velvet`) & ebony skirt (`wood_ebony`)
    ebonyBase: paint('timber', 0x221b18),
    navyVelvetDark: paint('silk', 0x151e34),
    navyVelvet: paint('silk', 0x1c2b4a),
    navyVelvetHi: paint('silk', 0x293d66),

    // Rustless sea-gold octagonal wave-crest crown & mithril nameplate (`metallic_forged`)
    seaGoldDeep: paint('metal', 0x9b6e1d),
    seaGoldMid: paint('metal', 0xcfa038),
    seaGoldHi: paint('metal', 0xf0ca67),
    mithrilCore: paint('metal', 0x94a8bd),
    mithrilEdge: paint('metal', 0xc7d7e6),

    // White-jade coral branches & iridescent abyssal black pearls (`glazed_ceramic`)
    whiteJadeDeep: paint('glaze', 0xc5d0c8),
    whiteJadeMid: paint('glaze', 0xe2eae3),
    whiteJadeTip: paint('glaze', 0xf6faf5),
    pearlObsidian: paint('glaze', 0x141720),
    pearlPeacockTeal: paint('glaze', 0x1e5c63),
    pearlAbyssViolet: paint('glaze', 0x3b2859),
    pearlNacreSpec: paint('glaze', 0x7ea5ad),

    // Subtle thalassic teal-gold tide-rune sheen (`emissive_glow`)
    tideGlowCore: paint('glaze', 0x38b8a8),
    tideGlowBright: paint('glaze', 0x7ef0d6),
  };

  buildVelvetSteppedPlinth(g, pal);
  buildSeaGoldWaveCrown(g, pal);
  buildWhiteJadeCoralBranches(g, pal);
  buildFiveAbyssalBlackPearls(g, pal);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  populateCrownGrid(g);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.12, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.12, y: 0.255, z: 0.12 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '黄金舰队黑珍珠海神冠',
  nameEn: 'Sunken Armada Black-Pearl Sea-King Crown',
  lore: '自南洋沉船海沟打捞重现的昔日黄金舰队统帅海神冠冕，以不锈海金与白玉珊瑚枝交织成八角浪冠，额前与四方共镶嵌五颗深渊巨砗磲孕育的虹彩黑珍珠，唯有持星陨秘银S级铭牌者方获公会准许佩带。',
  category: 'relic',
  domain: 'cultures_greyharbor_south',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'crown', 'black_pearl', 'sea_gold', 'white_jade_coral', 'armada']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 60000,
    declaredVertices: 36000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['wood_ebony', 'cloth_velvet', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
