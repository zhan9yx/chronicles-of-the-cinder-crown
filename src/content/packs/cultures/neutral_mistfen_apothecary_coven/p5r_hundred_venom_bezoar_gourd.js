/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p5r_hundred_venom_bezoar_gourd.js
 * Session 5 Phase 5 (Wave P5F35 / Seat neon03) standalone Relic V3.2 module:
 * `c3_mf_relic_hundred_venom_bezoar_gourd` (pack_c3_culture_mistfen_apothecary_coven).
 *
 * Sculpted Hundred-Herb Miasma-Warding Celadon-Jade Medicine Gourd
 * (`百草辟瘴青玉药葫芦` / `Hundred-Herb Miasma-Warding Celadon-Jade Medicine Gourd`):
 * - Carved dark-bogwood octagonal display cradle grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, featuring four flared scroll feet with
 *   hollowed inter-foot arches (`g.clear()`), a riveted rose-gold apothecary
 *   seal plaque, and four upturned lotus prongs cradling the lower bulb
 *   (`matte_voxel` + `metallic_forged`).
 * - Stepped octagonal-faceted celadon-jade double-bulb medicine gourd
 *   (`translucent_crystal`) with crisp terrace ribs, hollowed interior chambers
 *   (`g.clear()`), and a pinched waist bound by braided cinnabar cord with a
 *   knotted front bow and draped weighted tassel (`matte_voxel`) framed by a
 *   forged rose-gold filigree waist ring and belt-hook loop (`metallic_forged`).
 * - Sculpted rose-gold lotus-bud stopper (`metallic_forged`) with hollowed
 *   top bail eye (`g.clear()`) sealing the flared jade neck, while a cool
 *   emerald-mint glowing bezoar elixir mother core (`emissive_glow`,
 *   `kineticParts`: `bezoar_elixir_core`, `mode: 'oscillate'`) radiates
 *   purifying vitality from within the lower chamber.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_mf_relic_hundred_venom_bezoar_gourd';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_mistfen_apothecary_coven';
export const VOXEL_SIZE = 0.014;

const VS = VOXEL_SIZE;
const GRID_W = 34;
const GRID_H = 48;
const GRID_D = 34;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '百草辟瘴青玉药葫芦',
  nameEn: 'Hundred-Herb Miasma-Warding Celadon-Jade Medicine Gourd',
  category: 'relic',
  subCategory: 'mistfen_apothecary_gourd',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'stepped_celadon_jade_and_dark_bogwood',
    accent: 'cinnabar_cord_rose_gold_stopper_and_bezoar_core',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic',
      'mistfen',
      'apothecary',
      'gourd',
      'celadon_jade',
      'bezoar',
      'rose_gold',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.67, 0.36]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.67, 0.36]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bezoar_elixir_core',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.217, 0]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.35,
    description: 'Gently oscillating emerald-mint bezoar elixir mother core inside the celadon-jade gourd',
  }),
]);

/**
 * Octagonal distance metric centered at (0, 0) for stepped faceted jade and cradle profiles.
 */
function octRadius(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

/**
 * Sculpts the carved dark-bogwood display cradle grounded strictly flush at
 * y = 0..12 with four flared scroll feet, hollowed inter-foot arches (`g.clear()`),
 * front rose-gold apothecary plaque, and four upturned cradling lotus prongs.
 */
function buildBogwoodDisplayCradle(g, pal) {
  const cx = 17;
  const cz = 17;

  // 1. Stepped octagonal bogwood plinth and flared lower apron (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const rLim = y <= 1 ? 10.6 : (y <= 3 ? 9.4 : (y <= 5 ? 8.2 : 9.0));
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const or = octRadius(dx, dz);
        if (or > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRim = or >= rLim - 1.1;

        if (y === 6 && isRim) {
          g.set(gx, y, gz, pal.bogTrim(gx, y, gz), 'matte_voxel');
        } else if (y === 7 && or <= 6.2) {
          g.set(gx, y, gz, pal.bogSeat(gx, y, gz), 'matte_voxel');
        } else {
          g.set(gx, y, gz, isRim ? pal.bogEdge(gx, y, gz) : pal.bogDark(gx, y, gz), 'matte_voxel');
        }
      }
    }
  }

  // 2. Hollow four inter-foot arches at y = 0..2 along cardinal sides
  for (let y = 0; y <= 2; y += 1) {
    const halfSpan = y === 0 ? 4 : (y === 1 ? 3 : 2);
    for (let s = -halfSpan; s <= halfSpan; s += 1) {
      for (let depth = 6; depth <= 11; depth += 1) {
        g.clear(cx + s, y, cz + depth);
        g.clear(cx + s, y, cz - depth);
        g.clear(cx + depth, y, cz + s);
        g.clear(cx - depth, y, cz + s);
      }
    }
  }

  // 3. Four diagonal carved scroll feet reinforced firmly on y = 0..5
  const diagDirs = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (const [sx, sz] of diagDirs) {
    for (let y = 0; y <= 5; y += 1) {
      const dist = y <= 1 ? 8.8 : (y <= 3 ? 8.0 : 7.2);
      const fx = Math.round(cx + sx * dist * 0.72);
      const fz = Math.round(cz + sz * dist * 0.72);
      for (let oz = -1; oz <= 1; oz += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          if (Math.abs(ox) + Math.abs(oz) > 2) continue;
          const gx = fx + ox;
          const gz = fz + oz;
          const isFootCap = y === 0 && (ox === sx || oz === sz);
          g.set(
            gx,
            y,
            gz,
            isFootCap ? pal.roseGoldDark(gx, y, gz) : pal.bogEdge(gx, y, gz),
            isFootCap ? 'metallic_forged' : 'matte_voxel',
          );
        }
      }
    }
  }

  // 4. Four upturned bogwood cradling prongs hugging the lower gourd bulb (y = 7..12)
  const cardDirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dx, dz] of cardDirs) {
    for (let y = 7; y <= 12; y += 1) {
      const t = (y - 7) / 5;
      const rad = 7.4 + t * 2.8;
      const px = Math.round(cx + dx * rad);
      const pz = Math.round(cz + dz * rad);
      const tx = -dz;
      const tz = dx;
      const halfW = y <= 9 ? 2 : (y <= 11 ? 1 : 0);
      for (let w = -halfW; w <= halfW; w += 1) {
        const gx = px + tx * w;
        const gz = pz + tz * w;
        const isTip = y === 12;
        g.set(
          gx,
          y,
          gz,
          isTip ? pal.roseGoldBright(gx, y, gz) : pal.bogTrim(gx, y, gz),
          isTip ? 'metallic_forged' : 'matte_voxel',
        );
      }
    }
  }

  // 5. Riveted rose-gold apothecary coven crest plaque on the front apron (+Z face, y = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const gx = cx + dx;
      const gz = cz + 9;
      const isCenterLeaf = y === 4 && dx === 0;
      g.set(
        gx,
        y,
        gz,
        isCenterLeaf ? pal.bezoarGlow(gx, y, gz) : pal.roseGoldMid(gx, y, gz),
        isCenterLeaf ? 'emissive_glow' : 'metallic_forged',
      );
    }
  }
}

/**
 * Returns the stepped octagonal outer radius for the double-bulb celadon-jade gourd
 * across y = 8..40.
 */
function gourdOuterRadius(y) {
  if (y < 8 || y > 40) return 0;
  // Lower bulb (y = 8..22): lush stepped faceted belly
  if (y <= 22) {
    const t = (y - 8) / 14;
    const bell = Math.sin(t * Math.PI);
    const raw = 5.2 + 5.6 * Math.pow(bell, 0.72);
    const step = (y % 2 === 0) ? 0.35 : -0.15;
    return raw + step;
  }
  // Pinched waist (y = 23..24)
  if (y === 23) return 4.6;
  if (y === 24) return 4.8;
  // Upper bulb (y = 25..36): poised smaller faceted bulb
  if (y <= 36) {
    const t = (y - 25) / 11;
    const bell = Math.sin(t * Math.PI);
    const raw = 3.8 + 3.6 * Math.pow(bell, 0.75);
    const step = (y % 2 === 0) ? 0.25 : -0.10;
    return raw + step;
  }
  // Flared celadon-jade neck and lip (y = 37..40)
  if (y === 37) return 3.3;
  if (y === 38) return 3.1;
  if (y === 39) return 3.5;
  return 3.9;
}

/**
 * Sculpts the stepped octagonal-faceted celadon-jade double-bulb medicine gourd
 * (`translucent_crystal`), hollowed inside via `g.clear()` so the glowing
 * inner bezoar elixir mother core shines visibly through the faceted jade walls.
 */
function buildCeladonJadeGourd(g, pal) {
  const cx = 17;
  const cz = 17;

  for (let y = 8; y <= 40; y += 1) {
    const rOut = gourdOuterRadius(y);
    const rLim = Math.ceil(rOut) + 1;
    for (let dz = -rLim; dz <= rLim; dz += 1) {
      for (let dx = -rLim; dx <= rLim; dx += 1) {
        const or = octRadius(dx, dz);
        if (or > rOut) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onRidge = Math.abs(ax - az) <= 0.8 || ax <= 0.5 || az <= 0.5;
        const isTerrace = y % 2 === 0 && or >= rOut - 1.1;

        let colorFn = pal.jadeMid;
        if (isTerrace && onRidge) {
          colorFn = pal.jadeBright;
        } else if (onRidge) {
          colorFn = pal.jadeLight;
        } else if (y === 23 || y === 24 || y <= 10) {
          colorFn = pal.jadeDeep;
        } else if (((gx * 7 + y * 5 + gz * 3) & 7) === 0) {
          colorFn = pal.jadeVein;
        }
        g.set(gx, y, gz, colorFn(gx, y, gz), 'translucent_crystal');
      }
    }
  }

  // Hollow interior lower chamber, waist channel, upper chamber, and neck throat via `g.clear()`
  for (let y = 10; y <= 40; y += 1) {
    const rOut = gourdOuterRadius(y);
    const wallThickness = y >= 36 ? 1.45 : (y >= 22 && y <= 25 ? 1.65 : 2.05);
    const rIn = Math.max(0, rOut - wallThickness);
    if (rIn <= 0.4) continue;
    const rLim = Math.ceil(rIn);
    for (let dz = -rLim; dz <= rLim; dz += 1) {
      for (let dx = -rLim; dx <= rLim; dx += 1) {
        if (octRadius(dx, dz) <= rIn) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Carve delicate diamond viewing apertures on the front (+Z) and back (-Z) lower bulb
  for (let y = 14; y <= 17; y += 1) {
    const halfW = (y === 15 || y === 16) ? 1 : 0;
    for (let w = -halfW; w <= halfW; w += 1) {
      for (let depth = 7; depth <= 11; depth += 1) {
        g.clear(cx + w, y, cz + depth);
        g.clear(cx + w, y, cz - depth);
      }
    }
  }
}

/**
 * Sculpts the suspended emerald-mint vitality bezoar elixir mother core
 * (`百毒牛黄丹母`, `emissive_glow`) inside the hollowed lower chamber, plus
 * rising purifying mist-spark motes through the gourd waist.
 */
function buildBezoarElixirCore(g, pal) {
  const cx = 17;
  const cy = 15.5;
  const cz = 17;

  // 1. Faceted octahedral-spherical bezoar elixir mother core (y = 12..19)
  for (let y = 12; y <= 19; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const dy = y - cy;
        const rSph = Math.sqrt(dx * dx + dy * dy * 1.15 + dz * dz);
        const rOct = (Math.abs(dx) + Math.abs(dy) * 1.1 + Math.abs(dz)) * 0.68;
        const rMix = rSph * 0.55 + rOct * 0.45;
        if (rMix > 3.35) continue;

        const gx = cx + dx;
        const gz = cz + dz;
        let colorFn = pal.bezoarMid;
        if (rMix < 1.55) {
          colorFn = pal.bezoarHeart;
        } else if (rMix < 2.45) {
          colorFn = pal.bezoarGlow;
        } else if (((gx + y + gz) & 3) === 0) {
          colorFn = pal.bezoarGoldSpeck;
        }
        g.set(gx, y, gz, colorFn(gx, y, gz), 'emissive_glow');
      }
    }
  }

  // 2. Subtle purifying emerald-mint elixir wisp pearls rising into the upper chamber
  const wispCoords = [
    [cx, 21, cz],
    [cx + 1, 23, cz],
    [cx - 1, 25, cz],
    [cx, 28, cz + 1],
    [cx, 30, cz - 1],
    [cx, 32, cz],
  ];
  for (const [wx, wy, wz] of wispCoords) {
    g.set(wx, wy, wz, pal.bezoarGlow(wx, wy, wz), 'emissive_glow');
  }
}

/**
 * Sculpts the forged rose-gold waist filigree ring, belt-hook loop, and braided
 * cinnabar cord with a knotted front bow and draped weighted side tassel.
 */
function buildCinnabarCordAndWaistRing(g, pal) {
  const cx = 17;
  const cz = 17;

  // 1. Forged rose-gold filigree waist collar framing the pinched waist (y = 22 & y = 25)
  for (const y of [22, 25]) {
    const rInner = 4.6;
    const rOuter = 5.9;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const or = octRadius(dx, dz);
        if (or < rInner || or > rOuter) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isCorner = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(
          gx,
          y,
          gz,
          isCorner ? pal.roseGoldBright(gx, y, gz) : pal.roseGoldMid(gx, y, gz),
          'metallic_forged',
        );
      }
    }
  }

  // 2. Braided cinnabar waist cord wrapped around the pinched waist (y = 23..24)
  for (let y = 23; y <= 24; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const or = octRadius(dx, dz);
        if (or < 4.5 || or > 6.3) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const braidPhase = Math.atan2(dz, dx) * 8 + y * 1.6;
        const isHighlight = Math.sin(braidPhase) > 0.25;
        g.set(
          gx,
          y,
          gz,
          isHighlight ? pal.cinnabarBright(gx, y, gz) : pal.cinnabarDeep(gx, y, gz),
          'matte_voxel',
        );
      }
    }
  }

  // 3. Knotted cinnabar front bow (+Z side, y = 22..25) with rose-gold central cinch bead
  for (let y = 22; y <= 25; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.abs(dx);
      if (dist === 0 && (y === 23 || y === 24)) {
        g.set(cx, y, cz + 7, pal.roseGoldBright(cx, y, cz + 7), 'metallic_forged');
        continue;
      }
      if (
        dist >= 1 &&
        dist <= 3 &&
        (y === 23 || y === 24 || (dist === 2 && y === 25) || (dist === 1 && y === 22))
      ) {
        const gz = cz + 6 + (dist <= 2 ? 1 : 0);
        g.set(
          cx + dx,
          y,
          gz,
          ((dx + y) & 1) === 0 ? pal.cinnabarBright(cx + dx, y, gz) : pal.cinnabarMid(cx + dx, y, gz),
          'matte_voxel',
        );
      }
    }
  }

  // 4. Draped braided cinnabar tassel trailing down the +X side of the lower bulb (y = 11..23)
  for (let y = 11; y <= 23; y += 1) {
    const t = (23 - y) / 12;
    const gx = cx + Math.round(6.2 + Math.sin(t * Math.PI * 0.85) * 4.8);
    const gz = cz + Math.round(Math.sin(t * Math.PI) * 1.4);
    if (y === 15) {
      for (let oz = -1; oz <= 1; oz += 1) {
        g.set(gx, y, gz + oz, pal.roseGoldBright(gx, y, gz + oz), 'metallic_forged');
      }
    } else if (y <= 14) {
      for (let oz = -1; oz <= 1; oz += 1) {
        const isOuter = Math.abs(oz) === 1;
        g.set(
          gx + (y <= 12 && isOuter ? 1 : 0),
          y,
          gz + oz,
          isOuter ? pal.cinnabarDeep(gx, y, gz + oz) : pal.cinnabarBright(gx, y, gz + oz),
          'matte_voxel',
        );
      }
    } else {
      g.set(gx, y, gz, pal.cinnabarMid(gx, y, gz), 'matte_voxel');
      g.set(gx, y, gz + 1, pal.cinnabarDeep(gx, y, gz + 1), 'matte_voxel');
    }
  }

  // 5. Forged rose-gold waist belt-hook loop on the -X side (y = 22..25)
  for (let y = 22; y <= 25; y += 1) {
    for (let dx = -9; dx <= -6; dx += 1) {
      const isEdge = y === 22 || y === 25 || dx === -9 || dx === -6;
      if (isEdge) {
        g.set(cx + dx, y, cz, pal.roseGoldMid(cx + dx, y, cz), 'metallic_forged');
      } else {
        g.clear(cx + dx, y, cz);
      }
    }
  }
}

/**
 * Sculpts the rose-gold stepped neck collar, lotus-bud stopper, and hollowed
 * bail finial (`metallic_forged` + `emissive_glow` dew-bead) at y = 38..47.
 */
function buildRoseGoldStopper(g, pal) {
  const cx = 17;
  const cz = 17;

  // 1. Rose-gold octagonal neck ferrule & rim collar (y = 38..41)
  for (let y = 38; y <= 41; y += 1) {
    const rLim = y === 38 ? 3.5 : (y === 39 ? 3.8 : (y === 40 ? 4.4 : 3.9));
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const or = octRadius(dx, dz);
        if (or > rLim) continue;
        if ((y === 38 || y === 39) && or < 2.8) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRim = or >= rLim - 0.9;
        g.set(
          gx,
          y,
          gz,
          isRim ? pal.roseGoldBright(gx, y, gz) : pal.roseGoldMid(gx, y, gz),
          'metallic_forged',
        );
      }
    }
  }

  // 2. Stepped lotus-bud stopper crown (y = 42..44)
  for (let y = 42; y <= 44; y += 1) {
    const rLim = y === 42 ? 3.1 : (y === 43 ? 2.4 : 1.5);
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const or = octRadius(dx, dz);
        if (or > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isCinnabarInlay = y === 42 && or >= 2.2 && (Math.abs(dx) === 0 || Math.abs(dz) === 0);
        g.set(
          gx,
          y,
          gz,
          isCinnabarInlay ? pal.cinnabarBright(gx, y, gz) : pal.roseGoldBright(gx, y, gz),
          isCinnabarInlay ? 'matte_voxel' : 'metallic_forged',
        );
      }
    }
  }

  // 3. Delicate rose-gold finial bail ring (y = 45..47) with hollowed eye (`g.clear()`)
  for (let y = 45; y <= 47; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const gx = cx + dx;
      const isCenterEye = y === 46 && dx === 0;
      if (isCenterEye) {
        g.clear(gx, y, cz);
      } else if (
        (y === 45 && Math.abs(dx) <= 1) ||
        (y === 46 && Math.abs(dx) === 1) ||
        (y === 47 && Math.abs(dx) <= 1)
      ) {
        g.set(gx, y, cz, pal.roseGoldBright(gx, y, cz), 'metallic_forged');
      }
    }
  }

  // Tiny emerald-mint vitality dew-spark crowning the stopper tip
  g.set(cx, 44, cz, pal.bezoarHeart(cx, 44, cz), 'emissive_glow');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Carved dark-bogwood display cradle (matte_voxel)
    bogDark: paint('timber', 0x2a1e18),
    bogEdge: paint('timber', 0x3d2c22),
    bogTrim: paint('endgrain', 0x513b2d),
    bogSeat: paint('silk', 0x1c2824),

    // Braided cinnabar waist cord & tassel (matte_voxel)
    cinnabarDeep: paint('silk', 0x8b211b),
    cinnabarMid: paint('silk', 0xb53226),
    cinnabarBright: paint('silk', 0xd64836),

    // Stepped faceted celadon-jade double-bulb gourd (translucent_crystal)
    jadeDeep: paint('glaze', 0x3b7667),
    jadeMid: paint('glaze', 0x5ea391),
    jadeLight: paint('glaze', 0x84c4b2),
    jadeBright: paint('glaze', 0xb0e2d3),
    jadeVein: paint('glaze', 0xc9e8d5),

    // Forged rose-gold stopper, filigree waist ring & rivets (metallic_forged)
    roseGoldDark: paint('metal', 0x9e5c45),
    roseGoldMid: paint('metal', 0xc87f62),
    roseGoldBright: paint('metal', 0xe5a486),

    // Cool emerald-mint vitality glow of the inner bezoar elixir mother core (emissive_glow)
    bezoarMid: paint('glaze', 0x42d6a4),
    bezoarGlow: paint('glaze', 0x7bf0c7),
    bezoarHeart: paint('glaze', 0xc7ffea),
    bezoarGoldSpeck: paint('glaze', 0xdbe88a),
  };

  buildBogwoodDisplayCradle(g, pal);
  buildCeladonJadeGourd(g, pal);
  buildBezoarElixirCore(g, pal);
  buildCinnabarCordAndWaistRing(g, pal);
  buildRoseGoldStopper(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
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
  min: Object.freeze({ x: -0.175, y: 0, z: -0.175 }),
  max: Object.freeze({ x: 0.175, y: 0.672, z: 0.175 }),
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
    tag: 'prop_relic_bezoar_gourd',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: spec.name,
  nameEn: spec.nameEn,
  lore: '雾沼百草药师结社历代大司药秘传的阶梯多面青玉药葫芦，座落于雕花黑沉木四足托座，腰束朱砂编绳与赤金花丝环，赤金莲苞塞封口，内养百毒牛黄丹母泛出清冽碧光。',
  category: 'relic',
  domain: 'neutral_mistfen_apothecary_coven',
  craftTier: MASTER,
  tags: atomicSpec.item.tags,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze([
      'matte_voxel',
      'metallic_forged',
      'translucent_crystal',
      'emissive_glow',
    ]),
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
