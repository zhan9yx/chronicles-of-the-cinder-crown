/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_gilt_parchment_oracle.js
 * Session 5 Phase 5 - Wave P5F26 Seat 4 (Gilt Parchment Astral Oracle Deck).
 *
 * Implements the V3.2 Mastercraft collectible relic prop
 * `c11_col_gilt_parchment_oracle`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Chamfered dark-walnut divination tray grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`timber_oak`), lined inside a cleanly carved
 *   recess (`g.clear()`) with royal-purple velvet cushion and reinforced with
 *   forged-gold corner brackets (`metallic_forged`).
 * - Three fanned gold-foil-rimmed parchment astral oracle cards laid across
 *   the velvet bed: left crescent-moon and center sun-wheel parchment faces
 *   (`parchment_aged` + `metallic_forged` gilt borders), alongside a right
 *   face-down card showcasing deep ultramarine star-orbit tracks with subtle
 *   luminous constellation nodes (`emissive_glow`).
 * - Fitted walnut-and-ultramarine oracle deck box resting on the rear-right
 *   quadrant with forged-gold corner clasps (`metallic_forged`), recessed card
 *   well (`g.clear()`), and a neatly stacked gilt-edge deck inside.
 * - Faceted hexagonal amethyst crystal paperweight (`translucent_crystal` +
 *   inner `emissive_glow` violet heart) mounted in a scalloped forged-gold
 *   bezel collar (`metallic_forged`) at the rear-left corner of the tray.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_gilt_parchment_oracle';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 26;
const GRID_D = 54;
const CX = 34;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '烫金占卜牌',
  nameEn: 'Gilt Parchment Astral Oracle Deck',
  category: 'relic',
  subCategory: 'collectible_astral_oracle_deck',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'gilt_parchment_astral_divination_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['oracle_deck', 'tarot', 'parchment', 'amethyst', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.25, 0.085, 0.19]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.25, 0.085, 0.19]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'read_astral_oracle_spread',
      kind: 'inspect',
      offset: Object.freeze([0, 0.06, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x, y, z) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the chamfered dark-walnut reading tray grounded strictly flush at
 * gy = 0..6, with forged-gold corner brackets and a recessed royal-purple
 * velvet lining bed (`g.clear()` recess before laying velvet).
 */
function buildVelvetLinedWoodenTray(g, pal) {
  const hw = 30;
  const hd = 22;

  for (let y = 0; y <= 6; y++) {
    const swell = y <= 1 ? 1 : 0;
    const xLim = hw + swell;
    const zLim = hd + swell;

    for (let dx = -xLim; dx <= xLim; dx++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        // Octagonal chamfered tray corners
        if (Math.abs(dx) + Math.abs(dz) > xLim + zLim - 5) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isRimWall = Math.abs(dx) >= xLim - 2 || Math.abs(dz) >= zLim - 2 ||
          (Math.abs(dx) + Math.abs(dz) >= xLim + zLim - 7);
        const isBaseFloor = y <= 2;

        if (isBaseFloor || isRimWall) {
          const isCornerMount =
            Math.abs(dx) + Math.abs(dz) >= xLim + zLim - 9 &&
            (y === 2 || y === 5 || y === 6);
          const isSideGoldTrim =
            y === 6 &&
            ((Math.abs(dx) <= 4 && Math.abs(dz) >= zLim - 1) ||
              (Math.abs(dz) <= 4 && Math.abs(dx) >= xLim - 1));

          if (isCornerMount || isSideGoldTrim) {
            setV(g, x, y, z, y === 6 ? pal.goldBright : pal.goldMid, 'metallic_forged');
          } else {
            let col = pal.walnutMid;
            if (y === 0) col = pal.walnutDark;
            else if (y === 6) col = pal.walnutRim;
            else if (((x * 5 + y * 3 + z * 7) >>> 0) % 11 === 0) col = pal.walnutDark;
            setV(g, x, y, z, col, 'parchment_aged');
          }
        } else {
          // Clear interior tray recess cleanly via g.clear() before laying velvet bed
          g.clear(x, y, z);
        }
      }
    }
  }

  // Plush royal-purple velvet cushion bed inside the tray recess (gy = 3..4)
  for (let dx = -hw + 3; dx <= hw - 3; dx++) {
    for (let dz = -hd + 3; dz <= hd - 3; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > hw + hd - 9) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isInnerBorder =
        Math.abs(dx) === hw - 4 ||
        Math.abs(dz) === hd - 4 ||
        Math.abs(dx) + Math.abs(dz) === hw + hd - 10;

      for (let y = 3; y <= 4; y++) {
        if (y === 4 && isInnerBorder && ((dx + dz) % 2 === 0)) {
          setV(g, x, y, z, pal.goldMid, 'metallic_forged');
        } else {
          const hash = ((x * 17 + y * 11 + z * 23) >>> 0) % 13;
          let col = pal.velvetMid;
          if (y === 4 && hash <= 3) col = pal.velvetLight;
          else if (hash <= 2) col = pal.velvetDark;
          else if (Math.abs(dx) >= hw - 5 || Math.abs(dz) >= hd - 5) col = pal.velvetShadow;
          setV(g, x, y, z, col, 'parchment_aged');
        }
      }
    }
  }
}

/**
 * Helper: stamps one rotated gold-foil-bordered parchment oracle card onto the
 * velvet tray at `(cardCx, baseY, cardCz)` with rotation `angleRad`.
 * `motif` is `'moon'` (parchment face), `'sun'` (parchment face), or
 * `'astral_back'` (ultramarine star-track card back).
 */
function buildOracleCard(g, pal, cardCx, baseY, cardCz, angleRad, motif) {
  const halfW = 6.2;
  const halfL = 9.4;
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const scan = 12;

  for (let dx = -scan; dx <= scan; dx++) {
    for (let dz = -scan; dz <= scan; dz++) {
      // Transform world offset into card local (u, v) coordinates
      const u = dx * cosA + dz * sinA;
      const v = -dx * sinA + dz * cosA;
      if (Math.abs(u) > halfW || Math.abs(v) > halfL) continue;
      // Slightly rounded card corners
      if (Math.abs(u) > halfW - 0.8 && Math.abs(v) > halfL - 0.8) continue;

      const x = Math.round(cardCx + dx);
      const z = Math.round(cardCz + dz);
      const isFoilBorder = Math.abs(u) >= halfW - 1.15 || Math.abs(v) >= halfL - 1.15;

      // Base thickness layer (baseY)
      setV(g, x, baseY, z, isFoilBorder ? pal.goldMid : pal.parchmentEdge, 'parchment_aged');

      // Top decorated card face (baseY + 1)
      const topY = baseY + 1;
      if (isFoilBorder) {
        const isCornerPip = Math.abs(u) >= halfW - 1.6 && Math.abs(v) >= halfL - 1.6;
        setV(g, x, topY, z, isCornerPip ? pal.goldBright : pal.goldMid, 'metallic_forged');
        continue;
      }

      if (motif === 'astral_back') {
        // Deep ultramarine card back with golden orbital tracks & luminous constellation stars
        const rOrbit = Math.hypot(u, v * 0.72);
        const onOuterOrbit = Math.abs(rOrbit - 4.2) < 0.55;
        const onInnerOrbit = Math.abs(rOrbit - 2.1) < 0.45;
        const onDiagonalTrack = Math.abs(u * 1.15 - v * 0.65) < 0.48 && rOrbit <= 5.2;
        const isStarNode =
          (Math.abs(u) <= 0.7 && Math.abs(v) <= 0.7) ||
          (Math.hypot(u - 2.6, v - 3.6) < 0.85) ||
          (Math.hypot(u + 2.6, v + 3.6) < 0.85) ||
          (Math.hypot(u + 2.4, v - 3.2) < 0.75) ||
          (Math.hypot(u - 2.4, v + 3.2) < 0.75);

        if (isStarNode) {
          setV(g, x, topY, z, pal.astralStarGlow, 'emissive_glow');
        } else if (onOuterOrbit || onInnerOrbit) {
          setV(g, x, topY, z, pal.goldBright, 'metallic_forged');
        } else if (onDiagonalTrack) {
          setV(g, x, topY, z, pal.astralTrackCyan, 'emissive_glow');
        } else {
          const col = ((x * 7 + z * 11) >>> 0) % 7 === 0 ? pal.ultramarineDeep : pal.ultramarineMid;
          setV(g, x, topY, z, col, 'parchment_aged');
        }
      } else if (motif === 'sun') {
        // Aged parchment face with gilt sun-wheel & radiant rays
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        const rayWave = Math.cos(ang * 8.0);
        const isSunCore = r <= 2.1;
        const isSunRay = r > 2.1 && r <= 4.6 && rayWave > 0.55;
        const isCornerStar = Math.abs(u) >= 3.2 && Math.abs(v) >= 6.0 && Math.abs(u) <= 4.3 && Math.abs(v) <= 7.2;

        if (isSunCore && r <= 0.9) {
          setV(g, x, topY, z, pal.astralGoldGlow, 'emissive_glow');
        } else if (isSunCore || isSunRay) {
          setV(g, x, topY, z, pal.goldBright, 'metallic_forged');
        } else if (isCornerStar) {
          setV(g, x, topY, z, pal.ultramarineMid, 'parchment_aged');
        } else {
          const isAged = Math.abs(u) >= halfW - 2.0 || Math.abs(v) >= halfL - 2.0;
          setV(g, x, topY, z, isAged ? pal.parchmentEdge : pal.parchmentCream, 'parchment_aged');
        }
      } else {
        // 'moon': Aged parchment face with ultramarine crescent moon & astral stars
        const dOuter = Math.hypot(u + 0.5, v);
        const dCut = Math.hypot(u - 1.3, v + 0.4);
        const isCrescent = dOuter <= 3.6 && dCut >= 2.7;
        const isStarPip =
          Math.hypot(u - 2.2, v - 2.6) < 0.85 ||
          Math.hypot(u - 2.0, v + 3.8) < 0.8 ||
          Math.hypot(u + 2.4, v - 5.2) < 0.8;

        if (isStarPip) {
          setV(g, x, topY, z, pal.astralStarGlow, 'emissive_glow');
        } else if (isCrescent) {
          setV(g, x, topY, z, dOuter >= 2.8 ? pal.goldBright : pal.ultramarineMid, dOuter >= 2.8 ? 'metallic_forged' : 'parchment_aged');
        } else {
          const isAged = Math.abs(u) >= halfW - 2.0 || Math.abs(v) >= halfL - 2.0;
          setV(g, x, topY, z, isAged ? pal.parchmentEdge : pal.parchmentCream, 'parchment_aged');
        }
      }
    }
  }
}

/**
 * 2. Lays out the fanned three-card astral divination spread across the center
 * and front of the purple velvet tray.
 */
function buildFannedOracleCards(g, pal) {
  // Left parchment card (Crescent Moon, angled -24 deg)
  buildOracleCard(g, pal, CX - 13, 5, CZ + 5, -0.42, 'moon');
  // Right card (Ultramarine Star-Track Card Back, angled +24 deg)
  buildOracleCard(g, pal, CX + 9, 5, CZ + 6, 0.42, 'astral_back');
  // Center featured card resting slightly atop the left & right edges (Sun Wheel, upright)
  buildOracleCard(g, pal, CX - 2, 6, CZ + 4, 0.03, 'sun');
}

/**
 * 3. Builds the fitted oracle card box & full stacked gilt-edge deck on the
 * rear-right quadrant of the tray (`gy = 5..14`), featuring forged-gold corner
 * clasps and a recessed deck chamber (`g.clear()`).
 */
function buildOracleDeckBox(g, pal) {
  const bx = CX + 17;
  const bz = CZ - 8;
  const hw = 7;
  const hd = 9;

  // Walnut & ultramarine-lacquered card box walls (gy = 5..12)
  for (let y = 5; y <= 12; y++) {
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        const x = bx + dx;
        const z = bz + dz;
        const isWall = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        const isCornerClasp =
          Math.abs(dx) >= hw - 2 && Math.abs(dz) >= hd - 2 && (y <= 6 || y >= 11);
        const isFrontLatch = dz === hd && Math.abs(dx) <= 2 && y >= 8 && y <= 11;

        if (y === 5 || isWall) {
          if (isCornerClasp || isFrontLatch) {
            setV(g, x, y, z, y === 12 || isFrontLatch ? pal.goldBright : pal.goldMid, 'metallic_forged');
          } else {
            const col = y === 12 ? pal.walnutRim : (y % 3 === 0 ? pal.walnutDark : pal.walnutMid);
            setV(g, x, y, z, col, 'parchment_aged');
          }
        } else {
          // Clear interior card chamber via g.clear() before inserting stacked deck
          g.clear(x, y, z);
        }
      }
    }
  }

  // Stacked full deck of gilt-edged oracle cards protruding neatly above the open box (gy = 6..14)
  for (let y = 6; y <= 14; y++) {
    for (let dx = -hw + 2; dx <= hw - 2; dx++) {
      for (let dz = -hd + 2; dz <= hd - 2; dz++) {
        const x = bx + dx;
        const z = bz + dz;
        const isEdge = Math.abs(dx) === hw - 2 || Math.abs(dz) === hd - 2;

        if (y < 14) {
          // Layered gold-gilded card edges visible along the stack
          if (isEdge) {
            setV(g, x, y, z, y % 2 === 0 ? pal.goldBright : pal.parchmentEdge, y % 2 === 0 ? 'metallic_forged' : 'parchment_aged');
          } else {
            setV(g, x, y, z, pal.parchmentCream, 'parchment_aged');
          }
        } else {
          // Top card of the stack shows the ultramarine star-orbit back with gold frame
          if (isEdge) {
            setV(g, x, y, z, pal.goldBright, 'metallic_forged');
          } else {
            const r = Math.hypot(dx, dz * 0.72);
            if (r <= 1.0) {
              setV(g, x, y, z, pal.astralStarGlow, 'emissive_glow');
            } else if (Math.abs(r - 3.2) < 0.55) {
              setV(g, x, y, z, pal.goldMid, 'metallic_forged');
            } else {
              setV(g, x, y, z, (dx + dz) % 2 === 0 ? pal.ultramarineMid : pal.ultramarineDeep, 'parchment_aged');
            }
          }
        }
      }
    }
  }
}

/**
 * 4. Sculpts the faceted hexagonal amethyst crystal paperweight (`gy = 5..20`)
 * resting in a scalloped forged-gold bezel collar at the rear-left corner of
 * the velvet tray (`translucent_crystal` facets + `emissive_glow` inner heart).
 */
function buildAmethystPaperweight(g, pal) {
  const ax = CX - 17;
  const az = CZ - 9;

  // Scalloped forged-gold bezel collar seated on the velvet bed (gy = 5..8)
  for (let y = 5; y <= 8; y++) {
    const rOuter = y === 5 ? 6.4 : (y === 6 ? 6.0 : 5.6);
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        const ang = Math.atan2(dz, dx);
        // Six gilded prongs rising at y = 7..8
        if (y >= 7 && d > 4.2 && Math.cos(ang * 6.0) < 0.35) continue;
        const col = y === 8 || Math.cos(ang * 6.0) > 0.7 ? pal.goldBright : pal.goldMid;
        setV(g, ax + dx, y, az + dz, col, 'metallic_forged');
      }
    }
  }

  // Main faceted hexagonal amethyst crystal prism & pointed pyramid termination (gy = 7..20)
  for (let y = 7; y <= 20; y++) {
    const t = (y - 7) / 13;
    const rad = y <= 14 ? 4.8 - t * 0.45 : Math.max(0.8, 4.5 * (1.0 - (y - 14) / 6.6));
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        // Hexagonal crystal cross-section
        const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
        if (hexD > rad) continue;
        const x = ax + dx;
        const z = az + dz;

        const isInnerHeart = hexD <= rad * 0.46 && y >= 10 && y <= 16;
        if (isInnerHeart) {
          setV(g, x, y, z, y >= 13 ? pal.amethystGlowBright : pal.amethystGlowMid, 'emissive_glow');
        } else {
          let col = pal.amethystMid;
          if (y >= 17 || hexD >= rad - 0.65 && dx + dz > 0) col = pal.amethystFacetLight;
          else if (y <= 9 || dx + dz < -2) col = pal.amethystDeep;
          setV(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Two smaller flanking amethyst crystal points sprouting beside the main prism (gy = 6..13)
  for (const [ox, oz, topY] of [[4, 2, 13], [-3, 4, 12]]) {
    for (let y = 6; y <= topY; y++) {
      const f = (y - 6) / (topY - 6);
      const r = Math.max(0.7, 2.2 * (1 - f * 0.72));
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.hypot(dx, dz) > r) continue;
          const col = y >= topY - 1 ? pal.amethystFacetLight : pal.amethystMid;
          setV(g, ax + ox + dx, y, az + oz + dz, col, 'translucent_crystal');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });

  const pal = {
    // Dark walnut reading tray & deck box (`timber_walnut`)
    walnutDark: paint('timber', 0x2c1a12),
    walnutMid: paint('timber', 0x4b2d1d),
    walnutRim: paint('timber', 0x69412b),
    // Royal-purple velvet tray cushion (`cloth_velvet`)
    velvetShadow: paint('silk', 0x2a103a),
    velvetDark: paint('silk', 0x3f1858),
    velvetMid: paint('silk', 0x5c247e),
    velvetLight: paint('silk', 0x7c3ba0),
    // Aged cream parchment oracle cards & ultramarine card backs (`parchment_aged`)
    parchmentCream: paint('plaster', 0xf0e4c8),
    parchmentEdge: paint('plaster', 0xd2be96),
    ultramarineDeep: paint('silk', 0x16265c),
    ultramarineMid: paint('silk', 0x234296),
    // Gold-foil rims, tray brackets, box clasps & bezel collar (`metallic_forged`)
    goldMid: paint('metal', 0xc99832),
    goldBright: paint('metal', 0xf4cf64),
    // Faceted amethyst crystal paperweight (`translucent_crystal`)
    amethystDeep: paint('glaze', 0x4b1d78),
    amethystMid: paint('glaze', 0x843ec4),
    amethystFacetLight: paint('glaze', 0xc688f6),
    // Astral constellation tracks, star nodes & crystal heart (`emissive_glow`)
    astralTrackCyan: paint('glaze', 0x5cc4ff),
    astralStarGlow: paint('glaze', 0xdcf4ff),
    astralGoldGlow: paint('glaze', 0xffe484),
    amethystGlowMid: paint('glaze', 0xa855f7),
    amethystGlowBright: paint('glaze', 0xe2b0ff),
  };

  // 1. Purple-velvet-lined carved walnut reading tray with forged-gold mounts
  buildVelvetLinedWoodenTray(g, pal);

  // 2. Three fanned gold-foil-edged parchment astral oracle cards
  buildFannedOracleCards(g, pal);

  // 3. Stacked oracle deck box with gold clasps & ultramarine card back
  buildOracleDeckBox(g, pal);

  // 4. Faceted hexagonal amethyst crystal paperweight in scalloped gold bezel
  buildAmethystPaperweight(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.128, y: 0, z: -0.095 }),
  max: Object.freeze({ x: 0.128, y: 0.088, z: 0.095 }),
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
  name: '烫金占卜牌',
  nameEn: 'Gilt Parchment Astral Oracle Deck',
  lore: '紫丝绒衬垫木盘上呈扇形铺开三张金箔压边羊皮星象牌，牌背绘群青星轨，旁置整叠牌盒与一枚紫晶镇牌石。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'oracle_deck', 'tarot', 'parchment', 'amethyst', 'collectible']),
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
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['parchment_aged', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
