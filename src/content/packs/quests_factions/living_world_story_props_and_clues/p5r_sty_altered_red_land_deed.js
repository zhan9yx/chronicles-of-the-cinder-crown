/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_altered_red_land_deed.js
 * Session 5 Phase 5 (Wave P5F19 / Seat neon03) standalone Relic V3.2 module:
 * `c11_sty_altered_red_land_deed` (pack_c11_living_world_story_props_and_clues).
 *
 * Sculpted Scraped-Ink Vermilion Estate Deed
 * (`涂改红地契` / `Scraped-Ink Vermilion Estate Deed`):
 * - Layered antique hemp-paper official land deed grounded flush at y = 0
 *   across both LOD0 and LOD1, featuring a rolled rosewood left scroll rod,
 *   aged deckle edges, curled front-right corner, vermilion double-line border
 *   with corner frets, official ink calligraphy columns, an alley-end well
 *   cadastral parcel diagram, and a visibly recessed knife-scraped ink
 *   alteration zone with fresh dark overwritten survey numerals (`parchment_aged`).
 * - Square-framed forged-brass magnifying glass resting on corner props over
 *   the scraped boundary digits with a turned rosewood-and-brass handle and a
 *   hollowed (`g.clear()`) frame seating a convex optical crystal lens
 *   (`metallic_forged` + `translucent_crystal`).
 * - Companion forensic accents: a chamfered forged-brass bar paperweight with
 *   center finial along the upper-left margin, a slim steel-bladed ink-scraping
 *   penknife angled beside the alteration, a glossy raised cinnabar wax seal
 *   medallion, and a small celadon cinnabar seal-paste dish (`metallic_forged`
 *   + `glazed_ceramic` + `parchment_aged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_altered_red_land_deed';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.010;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 18;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '涂改红地契',
  nameEn: 'Scraped-Ink Vermilion Estate Deed',
  category: 'relic',
  subCategory: 'story_clue_document',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'aged_parchment_and_vermilion_ink',
    accent: 'forged_brass_crystal_lens_and_cinnabar_wax',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'clue', 'deed', 'document', 'forensic', 'story_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.50, 0.14, 0.38]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.50, 0.14, 0.38]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_loupe_frame',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.03, 0.06, 0.01]),
    description: 'Forged-brass square magnifying glass resting over the scraped boundary numerals',
  }),
]);

/**
 * Sculpts the layered antique parchment land deed, left rosewood scroll roll,
 * vermilion official double border, calligraphy columns, alley-end well
 * cadastral sketch, square vermilion official stamp, and knife-scraped ink
 * alteration zone.
 */
function buildDeedParchmentAndMarkings(g, pal) {
  const xMin = 6;
  const xMax = 47;
  const zMin = 6;
  const zMax = 35;

  // 1. Rolled rosewood scroll rod & curled parchment spine along the left edge (x = 3..6)
  for (let z = zMin - 1; z <= zMax + 1; z += 1) {
    const isEndCap = z === zMin - 1 || z === zMax + 1;
    for (let y = 0; y <= 5; y += 1) {
      for (let x = 2; x <= 6; x += 1) {
        const dx = x - 4;
        const dy = y - 2.5;
        const dist = Math.hypot(dx, dy);
        if (isEndCap) {
          if (dist <= 1.7) {
            const col = y >= 4 ? pal.brassBright(x, y, z) : (y <= 1 ? pal.brassDark(x, y, z) : pal.brassMain(x, y, z));
            g.set(x, y, z, col, 'metallic_forged');
          }
        } else if (dist <= 2.45) {
          if (dist <= 1.15) {
            g.set(x, y, z, pal.woodDark(x, y, z), 'timber_oak');
          } else {
            const isOuterRoll = dist >= 1.85;
            const col = isOuterRoll
              ? ((z === zMin + 1 || z === zMax - 1) ? pal.vermilionBorder(x, y, z) : pal.paperEdgeDark(x, y, z))
              : pal.paperBase(x, y, z);
            g.set(x, y, z, col, 'parchment_aged');
          }
        }
      }
    }
  }

  // 2. Main double-layered folio sheet grounded flush at y = 0..2
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      // Subtle lifted curled corner at front-right (x >= 43, z >= 31)
      const cornerLift = (x >= 44 && z >= 32 && (x - 43) + (z - 31) >= 4) ? 1 : 0;

      // Grounded backing layer at y = 0
      g.set(x, 0, z, pal.paperBack(x, 0, z), 'parchment_aged');

      // Mid sheet at y = 1
      g.set(x, 1, z, pal.paperBase(x, 1, z), 'parchment_aged');

      // Top face at y = 2 (or y = 3 at curled corner)
      const topY = 2 + cornerLift;
      if (cornerLift > 0) {
        g.set(x, 2, z, pal.paperEdgeDark(x, 2, z), 'parchment_aged');
      }

      const isOuterMargin = x === xMin || x === xMax || z === zMin || z === zMax;
      const isOuterRedFrame =
        ((x === xMin + 2 || x === xMax - 2) && z >= zMin + 2 && z <= zMax - 2) ||
        ((z === zMin + 2 || z === zMax - 2) && x >= xMin + 2 && x <= xMax - 2);
      const isInnerRedFrame =
        ((x === xMin + 4 || x === xMax - 4) && z >= zMin + 4 && z <= zMax - 4) ||
        ((z === zMin + 4 || z === zMax - 4) && x >= xMin + 4 && x <= xMax - 4);
      const isCornerFret =
        ((x === xMin + 3 || x === xMax - 3) && (z === zMin + 3 || z === zMax - 3));

      let col = pal.paperLight(x, topY, z);
      if (isOuterMargin) {
        col = pal.paperEdgeDark(x, topY, z);
      } else if (isOuterRedFrame || isInnerRedFrame || isCornerFret) {
        col = pal.vermilionBorder(x, topY, z);
      }
      g.set(x, topY, z, col, 'parchment_aged');
    }
  }

  // 3. Official vertical calligraphy columns on right half (x = 30..41, z = 11..30)
  const colXs = [31, 34, 37, 40];
  for (let i = 0; i < colXs.length; i += 1) {
    const cx = colXs[i];
    // Thin vermilion column rule between calligraphy lines
    if (i > 0) {
      for (let z = 11; z <= 30; z += 1) {
        g.set(cx - 2, 2, z, pal.vermilionBorder(cx - 2, 2, z), 'wax_seal');
      }
    }
    for (let z = 12; z <= 29; z += 1) {
      // Rhythmic character strokes with natural spacing
      if ((z + i * 2) % 3 !== 0) {
        g.set(cx, 2, z, pal.inkFaded(cx, 2, z), 'parchment_aged');
        if ((z + i) % 4 === 0 && cx + 1 <= 41) {
          g.set(cx + 1, 2, z, pal.inkFaded(cx + 1, 2, z), 'parchment_aged');
        }
      }
    }
  }

  // 4. Cadastral parcel map of the alley-end well (left-center, x = 12..27, z = 11..23)
  // Parcel boundary lines in vermilion
  for (let x = 12; x <= 27; x += 1) {
    g.set(x, 2, 12, pal.vermilionBorder(x, 2, 12), 'wax_seal');
    g.set(x, 2, 22, pal.vermilionBorder(x, 2, 22), 'wax_seal');
  }
  for (let z = 12; z <= 22; z += 1) {
    g.set(12, 2, z, pal.vermilionBorder(12, 2, z), 'wax_seal');
    g.set(27, 2, z, pal.vermilionBorder(27, 2, z), 'wax_seal');
  }
  // Narrow alley corridor leading to the circular alley-end well centered at (17, 17)
  for (let x = 12; x <= 16; x += 1) {
    g.set(x, 2, 16, pal.inkFaded(x, 2, 16), 'parchment_aged');
    g.set(x, 2, 18, pal.inkFaded(x, 2, 18), 'parchment_aged');
  }
  const wellCx = 17;
  const wellCz = 17;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      const wx = wellCx + dx;
      const wz = wellCz + dz;
      if (r <= 1.2) {
        g.set(wx, 2, wz, pal.inkWellBlue(wx, 2, wz), 'parchment_aged');
      } else if (r <= 2.35) {
        g.set(wx, 2, wz, pal.inkFaded(wx, 2, wz), 'parchment_aged');
      }
    }
  }

  // 5. Knife-scraped ink alteration zone on the boundary survey numerals (x = 21..26, z = 15..20)
  // Pale scraped paper fibers + smudge halo + crisp 1-voxel recessed scrape groove + dark fresh re-inked digits
  for (let z = 14; z <= 21; z += 1) {
    for (let x = 20; x <= 26; x += 1) {
      const isCorePatch = x >= 21 && x <= 25 && z >= 15 && z <= 20;
      const isHalo = !isCorePatch && ((x + z) % 2 === 0);
      if (isCorePatch) {
        g.set(x, 2, z, pal.paperScraped(x, 2, z), 'parchment_aged');
      } else if (isHalo) {
        g.set(x, 2, z, pal.paperSmudge(x, 2, z), 'parchment_aged');
      }
    }
  }
  // Shallow knife-scrape groove carved into top paper layer (exposing pale fiber layer at y = 1)
  g.clear(22, 2, 16);
  g.clear(24, 2, 19);
  g.set(22, 1, 16, pal.paperScraped(22, 1, 16), 'parchment_aged');
  g.set(24, 1, 19, pal.paperScraped(24, 1, 19), 'parchment_aged');

  // Fresh, darker re-inked boundary stake numerals overwritten inside the scraped patch
  const forgedStrokes = [
    [21, 16], [21, 17], [21, 18],
    [22, 17], [23, 16], [23, 17], [23, 18], [23, 19],
    [24, 16], [25, 16], [25, 17], [25, 18], [24, 18],
  ];
  for (const [fx, fz] of forgedStrokes) {
    g.set(fx, 2, fz, pal.inkFresh(fx, 2, fz), 'parchment_aged');
  }

  // 6. Square Vermilion Official Magistrate Stamp (lower-left, x = 12..18, z = 25..31)
  for (let z = 25; z <= 31; z += 1) {
    for (let x = 12; x <= 18; x += 1) {
      const isBorder = x === 12 || x === 18 || z === 25 || z === 31;
      const isSealGlyph = ((x - 12) % 2 === 0 && z >= 26 && z <= 30) || (z === 28 && x >= 13 && x <= 17);
      if (isBorder || isSealGlyph) {
        g.set(x, 2, z, pal.vermilionBright(x, 2, z), 'wax_seal');
      } else {
        g.set(x, 2, z, pal.vermilionDark(x, 2, z), 'wax_seal');
      }
    }
  }

  // 7. Glossy Cinnabar Wax Seal Medallion & Red Silk Ribbon Tail (x = 21..25, z = 27..31)
  const waxCx = 23;
  const waxCz = 29;
  for (let z = 27; z <= 33; z += 1) {
    for (let x = 21; x <= 25; x += 1) {
      const r = Math.hypot(x - waxCx, z - waxCz);
      if (r <= 2.3) {
        g.set(x, 3, z, pal.waxSeal(x, 3, z), 'glazed_ceramic');
        if (r >= 1.25 && r <= 2.05) {
          g.set(x, 4, z, pal.waxHighlight(x, 4, z), 'glazed_ceramic');
        } else if (r <= 0.85) {
          g.set(x, 4, z, pal.waxSeal(x, 4, z), 'glazed_ceramic');
        }
      } else if (z >= 31 && x >= 22 && x <= 24) {
        // Short crimson silk ribbon tail emerging under wax seal
        g.set(x, 2, z, pal.vermilionBright(x, 2, z), 'wax_seal');
      }
    }
  }
}

/**
 * Sculpts the square-framed forged-brass magnifying glass resting on four
 * brass corner feet directly above the scraped boundary-numeral zone, with a
 * hollowed (`g.clear()`) lens aperture, convex `translucent_crystal` lens, and
 * turned brass-and-rosewood handle extending toward the front-right.
 */
function buildBrassSquareMagnifier(g, pal) {
  // Square frame centered at (23, 18), outer span x = 17..29, z = 12..24
  const x0 = 17;
  const x1 = 29;
  const z0 = 12;
  const z1 = 24;

  // 1. Four short brass corner standoffs lifting the square frame cleanly above the deed (y = 3..4)
  const feet = [
    [x0, z0], [x0 + 1, z0], [x0, z0 + 1],
    [x1, z0], [x1 - 1, z0], [x1, z0 + 1],
    [x0, z1], [x0 + 1, z1], [x0, z1 - 1],
    [x1, z1], [x1 - 1, z1], [x1, z1 - 1],
  ];
  for (const [fx, fz] of feet) {
    g.set(fx, 3, fz, pal.brassDark(fx, 3, fz), 'metallic_forged');
    g.set(fx, 4, fz, pal.brassMain(fx, 4, fz), 'metallic_forged');
  }

  // 2. Solid beveled brass square frame block at y = 5..7, then hollow center via g.clear()
  for (let y = 5; y <= 7; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isOuterEdge = x === x0 || x === x1 || z === z0 || z === z1;
        const isCornerCap =
          (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1);
        const col = y === 7
          ? (isOuterEdge || isCornerCap ? pal.brassBright(x, y, z) : pal.brassMain(x, y, z))
          : (y === 5 ? pal.brassDark(x, y, z) : pal.brassMain(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Hollow interior viewing aperture cleanly with g.clear() (x = 19..27, z = 14..22)
  for (let y = 5; y <= 7; y += 1) {
    for (let z = z0 + 2; z <= z1 - 2; z += 1) {
      for (let x = x0 + 2; x <= x1 - 2; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Corner decorative brass rivets rising slightly to y = 8
  const rivets = [
    [x0, z0], [x1, z0], [x0, z1], [x1, z1],
  ];
  for (const [rx, rz] of rivets) {
    g.set(rx, 8, rz, pal.brassBright(rx, 8, rz), 'metallic_forged');
  }

  // 3. Convex optical magnifying lens seated inside the hollowed frame (`translucent_crystal`)
  const lensCx = 23;
  const lensCz = 18;
  for (let z = z0 + 2; z <= z1 - 2; z += 1) {
    for (let x = x0 + 2; x <= x1 - 2; x += 1) {
      const dist = Math.hypot(x - lensCx, z - lensCz);
      const isEdge = x === x0 + 2 || x === x1 - 2 || z === z0 + 2 || z === z1 - 2;
      g.set(x, 6, z, isEdge ? pal.lensRim(x, 6, z) : pal.lensClear(x, 6, z), 'translucent_crystal');
      if (dist <= 2.6) {
        // Gentle central optical dome peak
        g.set(x, 7, z, pal.lensClear(x, 7, z), 'translucent_crystal');
      }
    }
  }

  // 4. Forged-brass neck ferrule & turned rosewood handle extending from front-right frame corner
  // Diagonal vector from (29, 24) toward (40, 35)
  for (let t = 0; t <= 11; t += 1) {
    const hx = 29 + t;
    const hz = 24 + t;
    const hy = t <= 3 ? 6 : (t <= 7 ? 5 : 4);
    const isBrassFerrule = t <= 2;
    const isBrassPommel = t >= 10;
    const radius = isBrassFerrule ? 1.0 : (isBrassPommel ? 1.25 : 1.15);

    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dy, dz) > radius + 0.25) continue;
          const vx = hx + dx;
          const vy = Math.max(3, hy + dy);
          const vz = hz + dz;
          if (vx >= GRID_W || vz >= GRID_D) continue;
          if (isBrassFerrule || isBrassPommel) {
            const col = dy > 0 ? pal.brassBright(vx, vy, vz) : pal.brassMain(vx, vy, vz);
            g.set(vx, vy, vz, col, 'metallic_forged');
          } else {
            const col = dy > 0 ? pal.woodMid(vx, vy, vz) : pal.woodDark(vx, vy, vz);
            g.set(vx, vy, vz, col, 'parchment_aged');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the companion desktop forensic props:
 * - Forged-brass chamfered bar paperweight with knob finial (top-left margin)
 * - Slim ink-scraping penknife with forged steel blade and bone handle (right margin)
 * - Small celadon porcelain cinnabar seal-paste dish (back-right corner)
 */
function buildPaperweightPenknifeAndSealDish(g, pal) {
  // 1. Chamfered forged-brass bar paperweight along the top-left edge (x = 9..24, z = 7..9, y = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    for (let z = 7; z <= 9; z += 1) {
      for (let x = 9; x <= 24; x += 1) {
        if (y === 5 && (x === 9 || x === 24 || z === 7 || z === 9)) continue;
        const col = y === 5
          ? pal.brassBright(x, y, z)
          : (y === 3 ? pal.brassDark(x, y, z) : pal.brassMain(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Small sculpted brass finial knob centered on the paperweight (x = 16..17, z = 8, y = 6..7)
  for (let x = 16; x <= 17; x += 1) {
    g.set(x, 6, 8, pal.brassMain(x, 6, 8), 'metallic_forged');
    g.set(x, 7, 8, pal.brassBright(x, 7, 8), 'metallic_forged');
  }

  // 2. Slim ink-scraping penknife resting on the right margin pointing toward the scraped patch
  // Blade from (32, 17) to (38, 14), brass bolster at (39, 14), bone handle from (40, 13) to (46, 10)
  for (let t = 0; t <= 14; t += 1) {
    const kx = 32 + t;
    const kz = Math.round(17 - t * 0.45);
    if (t <= 6) {
      // Pointed forged steel scraping blade
      const col = t <= 2 ? pal.steelEdge(kx, 3, kz) : pal.steelBlade(kx, 3, kz);
      g.set(kx, 3, kz, col, 'metallic_forged');
      if (t >= 2) {
        g.set(kx, 3, kz + 1, pal.steelBlade(kx, 3, kz + 1), 'metallic_forged');
      }
    } else if (t <= 8) {
      // Forged brass bolster collar
      for (let dz = 0; dz <= 1; dz += 1) {
        g.set(kx, 3, kz + dz, pal.brassMain(kx, 3, kz + dz), 'metallic_forged');
        g.set(kx, 4, kz + dz, pal.brassBright(kx, 4, kz + dz), 'metallic_forged');
      }
    } else {
      // Aged bone & rosewood grip
      for (let dz = 0; dz <= 1; dz += 1) {
        const isPin = t === 11 || t === 13;
        g.set(kx, 3, kz + dz, pal.woodDark(kx, 3, kz + dz), 'timber_oak');
        if (isPin && dz === 0) {
          g.set(kx, 4, kz + dz, pal.brassBright(kx, 4, kz + dz), 'metallic_forged');
        } else {
          g.set(kx, 4, kz + dz, pal.boneGrip(kx, 4, kz + dz), 'bone_antler');
        }
      }
    }
  }

  // 3. Small round celadon porcelain cinnabar seal-paste dish at back-right (cx = 44, cz = 24, y = 3..6)
  const dishCx = 44;
  const dishCz = 24;
  for (let y = 3; y <= 6; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dz);
        const gx = dishCx + dx;
        const gz = dishCz + dz;
        if (y === 3 && r <= 2.6) {
          g.set(gx, y, gz, pal.porcelainRim(gx, y, gz), 'glazed_ceramic');
        } else if ((y === 4 || y === 5) && r <= 3.15) {
          g.set(gx, y, gz, r >= 2.15 ? pal.porcelainBase(gx, y, gz) : pal.porcelainRim(gx, y, gz), 'glazed_ceramic');
        } else if (y === 6 && r >= 2.05 && r <= 3.05) {
          g.set(gx, y, gz, pal.porcelainBase(gx, y, gz), 'glazed_ceramic');
        }
      }
    }
  }
  // Hollow the dish cavity cleanly via g.clear() and fill with rich cinnabar seal-paste
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = dishCx + dx;
      const gz = dishCz + dz;
      if (r <= 1.95) {
        g.clear(gx, 6, gz);
        g.set(gx, 5, gz, pal.vermilionBright(gx, 5, gz), 'wax_seal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    paperBack: paint('plaster', 0xb59f7e),
    paperBase: paint('plaster', 0xdccaa8),
    paperLight: paint('plaster', 0xebdcca),
    paperScraped: paint('plaster', 0xf7efe0),
    paperSmudge: paint('plaster', 0x998c76),
    paperEdgeDark: paint('plaster', 0x9c8665),

    vermilionBorder: paint('silk', 0xb62d22),
    vermilionBright: paint('silk', 0xd93e30),
    vermilionDark: paint('silk', 0x821d17),

    waxSeal: paint('glaze', 0xc7291f),
    waxHighlight: paint('glaze', 0xe84d3c),

    inkFaded: paint('plaster', 0x4b433b),
    inkFresh: paint('ashlar', 0x1a1b20),
    inkWellBlue: paint('plaster', 0x3b5869),

    woodDark: paint('timber', 0x462c1c),
    woodMid: paint('timber', 0x70492e),
    boneGrip: paint('plaster', 0xd9cfb9),

    brassDark: paint('metal', 0x705324),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xe6c16a),

    steelBlade: paint('metal', 0xb8c2cc),
    steelEdge: paint('metal', 0xdde6ee),

    lensClear: paint('glaze', 0xd9f0f7),
    lensRim: paint('glaze', 0xb2d8e6),

    porcelainBase: paint('glaze', 0xc8d8d0),
    porcelainRim: paint('glaze', 0x94b0a5),
  };

  // 1. Layered antique hemp-paper deed, scroll rod, vermilion frame, well map & scraped ink
  buildDeedParchmentAndMarkings(g, pal);

  // 2. Square-framed forged-brass magnifying glass & optical crystal lens over scraped digits
  buildBrassSquareMagnifier(g, pal);

  // 3. Brass bar paperweight, ink-scraping penknife & celadon cinnabar seal-paste dish
  buildPaperweightPenknifeAndSealDish(g, pal);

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
  min: Object.freeze({ x: -0.23, y: 0, z: -0.16 }),
  max: Object.freeze({ x: 0.23, y: 0.09, z: 0.16 }),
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
    tag: 'prop_relic_clue',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '涂改红地契',
  nameEn: 'Scraped-Ink Vermilion Estate Deed',
  lore: '朱红双框官印地契上压着黄铜方框放大镜与铜镇纸，巷尾水井界桩丈量数字处留有刀尖轻刮重描的痕迹，旁置刮墨小刀与朱泥印盒。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'clue', 'deed', 'document', 'forensic', 'story_prop']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['parchment_aged', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
