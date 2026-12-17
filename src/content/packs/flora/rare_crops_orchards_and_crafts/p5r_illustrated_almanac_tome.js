/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_illustrated_almanac_tome.js
 * Phase 5 Wave P5A26 Craft - c9_har_illustrated_almanac_tome (彩绘农事年鉴典籍 / Illustrated Almanac Tome).
 * High-precision hard-surface micro-voxel harvest artisan tome sculpted at 1/120m (0.00833m) grain:
 * slanted oak desktop lectern with hollowed trefoil side trestle cutouts (`g.clear()`), rear
 * notched support strut, and brass page-holder clips (`metallic_forged`), cradling a thick open
 * burgundy leather-bound almanac with forged-brass corner guards and unlatched fore-edge clasp,
 * arched layered yellowed parchment page blocks illuminated with a celestial solstice wheel
 * (`emissive_rune` star nodes + gold leaf) on the left spread and a four-season harvest diagram
 * on the right spread, finished with a sculpted hard-surface crimson bookmark ribbon and brass
 * pendant weight draping over the front ledge, grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_illustrated_almanac_tome';
export const id = entryId;

const VS = 1 / 120; // ~0.00833m per voxel
const DIM_X = 62;
const DIM_Y = 44;
const DIM_Z = 48;

const CX = 31;

const SIZE_M = Object.freeze([0.4416, 0.225, 0.2584]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'almanac_tome', 'illustrated_book', 'harvest_relic', 'portable']),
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
  category: 'artisan_craft',
  style: 'harvest_almanac_tome',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Slanted oak reading stand tones (matte_voxel)
  oakDeep: 0x2b1a0f,
  oakDark: 0x452b18,
  oakMid: 0x694326,
  oakLight: 0x8f5f3a,

  // Embossed burgundy leather book cover (matte_voxel)
  leatherDeep: 0x3b1019,
  leatherMid: 0x631c2b,
  leatherEdge: 0x852a3d,

  // Forged brass corner guards, clasp, clips & illuminated gold leaf (metallic_forged)
  brassDeep: 0x6e501f,
  brassMid: 0xa67c30,
  brassBright: 0xd4a94c,
  brassGleam: 0xf5da84,

  // Layered yellowed parchment page blocks (matte_voxel)
  parchmentShadow: 0xb8a37d,
  parchmentAged: 0xd6c39c,
  parchmentCream: 0xebdcb8,
  parchmentBright: 0xf7edd2,

  // Illuminated almanac pigments & sepia calligraphy (matte_voxel)
  inkSepia: 0x473626,
  pigmentCrimson: 0xb52432,
  pigmentCobalt: 0x244c8a,
  pigmentSage: 0x387849,

  // Celestial solstice starlight highlights (emissive_rune)
  starGold: 0xfbbf24,
  starCore: 0xfef3c7,
});

function setMat(g, x, y, z, color, mat = 'matte_voxel') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Computes the top surface Y of the slanted oak reading deck at a given z in [9..37].
 * Slopes downward toward the viewer (+Z) at ~26 degrees.
 */
function deckY(z) {
  return 20.5 - (z - 9) * 0.52;
}

/**
 * Slanted oak desktop lectern (x = 7..55, z = 9..39, y = 0..22)
 * with hollowed side trestle arches via g.clear(), rear crossbars, bottom book ledge,
 * and twin brass page-holder clips.
 */
function buildOakLectern(g) {
  // Twin side trestle cheeks grounded at y = 0 (x = 13..15 and x = 47..49)
  for (const sideX of [13, 47]) {
    for (let z = 10; z <= 36; z++) {
      const yTop = Math.floor(deckY(z));
      for (let y = 0; y <= yTop; y++) {
        for (let dx = 0; dx <= 2; dx++) {
          const isFoot = y <= 1;
          const isEdge = z === 10 || z === 36 || y === 0;
          const col = isFoot
            ? PAL.oakDeep
            : isEdge
              ? PAL.oakDark
              : dx === 1
                ? PAL.oakMid
                : PAL.oakLight;
          setMat(g, sideX + dx, y, z, col, 'matte_voxel');
        }
      }
    }

    // Carve arched lightening cutout in each side trestle via g.clear()
    for (let z = 15; z <= 29; z++) {
      const yCeiling = Math.floor(deckY(z)) - 3;
      const archCurve = Math.round(Math.sin(((z - 15) / 14) * Math.PI) * 3.5);
      const yMaxCut = Math.min(yCeiling, 4 + archCurve);
      for (let y = 2; y <= yMaxCut; y++) {
        for (let dx = 0; dx <= 2; dx++) {
          clearAt(g, sideX + dx, y, z);
        }
      }
    }
  }

  // Lower horizontal oak stretcher bar & rear brass-pinned support rod tying both cheeks together
  for (let x = 13; x <= 49; x++) {
    for (let y = 2; y <= 4; y++) {
      setMat(g, x, y, 12, y === 4 ? PAL.oakLight : PAL.oakDark, 'matte_voxel');
      setMat(g, x, y, 13, PAL.oakMid, 'matte_voxel');
    }
    // Brass dowel caps on outer sides
    if (x === 12 || x === 50) {
      setMat(g, x, 3, 12, PAL.brassBright, 'metallic_forged');
      setMat(g, x, 3, 13, PAL.brassMid, 'metallic_forged');
    }
    // Front lower tie bar under ledge
    for (let y = 1; y <= 3; y++) {
      setMat(g, x, y, 34, y === 3 ? PAL.oakLight : PAL.oakDeep, 'matte_voxel');
    }
  }

  // Slanted oak book deck panel (x = 8..54, z = 9..37, thickness 2 voxels)
  for (let z = 9; z <= 37; z++) {
    const yt = Math.round(deckY(z));
    for (let x = 8; x <= 54; x++) {
      const isBorder = x <= 9 || x >= 53 || z === 9 || z === 37;
      setMat(g, x, yt - 1, z, PAL.oakDeep, 'matte_voxel');
      setMat(g, x, yt, z, isBorder ? PAL.oakLight : (x + z) % 4 === 0 ? PAL.oakDark : PAL.oakMid, 'matte_voxel');
    }
  }

  // Raised front wooden book-stop lip with brass inlay strip (z = 36..38)
  const yLip = Math.round(deckY(37));
  for (let x = 8; x <= 54; x++) {
    for (let y = yLip; y <= yLip + 4; y++) {
      const isBrassTrim = y === yLip + 3 && x >= 11 && x <= 51;
      setMat(g, x, y, 37, isBrassTrim ? PAL.brassBright : PAL.oakMid, isBrassTrim ? 'metallic_forged' : 'matte_voxel');
      if (y <= yLip + 2) {
        setMat(g, x, y, 38, y === yLip ? PAL.oakDeep : PAL.oakDark, 'matte_voxel');
      }
    }
  }

  // Twin forged-brass page-holder clips mounted on the front lip (x = 18, x = 44)
  for (const cx of [18, 44]) {
    for (let y = yLip + 4; y <= yLip + 9; y++) {
      setMat(g, cx, y, 37, y === yLip + 9 ? PAL.brassGleam : PAL.brassBright, 'metallic_forged');
      setMat(g, cx, y, 36, PAL.brassMid, 'metallic_forged');
    }
    // Tip curving inward over the lower page edge
    setMat(g, cx, yLip + 9, 35, PAL.brassGleam, 'metallic_forged');
    setMat(g, cx, yLip + 9, 34, PAL.brassBright, 'metallic_forged');
  }
}

/**
 * Thick open burgundy leather-bound almanac tome resting on the slanted oak deck:
 * - Embossed leather covers + forged-brass corner guards + unlatched right brass clasp
 * - Arched layered yellowed parchment page blocks dipping into the spine gutter
 * - Left page: celestial solstice wheel (gold leaf + emissive_rune stars + calligraphy)
 * - Right page: four-season harvest diagram (crimson/sage/gold/cobalt quadrants + rubric)
 */
function buildOpenAlmanacTome(g) {
  const xMin = 6;
  const xMax = 56;
  const zMin = 10;
  const zMax = 35;

  // 1. Leather cover boards & raised spine (1-2 voxels thick right above deckY)
  for (let z = zMin; z <= zMax; z++) {
    const yBase = Math.round(deckY(z)) + 1;
    for (let x = xMin; x <= xMax; x++) {
      const dx = Math.abs(x - CX);
      const isSpine = dx <= 2;
      const isCorner = (x <= xMin + 3 || x >= xMax - 3) && (z <= zMin + 3 || z >= zMax - 3);
      const isBorder = x === xMin || x === xMax || z === zMin || z === zMax;

      let col = PAL.leatherMid;
      let mat = 'matte_voxel';

      if (isCorner) {
        col = isBorder ? PAL.brassGleam : PAL.brassMid;
        mat = 'metallic_forged';
      } else if (isSpine) {
        const isRib = z === 14 || z === 19 || z === 25 || z === 30;
        col = isRib ? PAL.brassBright : PAL.leatherDeep;
        mat = isRib ? 'metallic_forged' : 'matte_voxel';
      } else if (isBorder) {
        col = PAL.leatherEdge;
      }

      setMat(g, x, yBase, z, col, mat);
      if (isBorder || isCorner) {
        setMat(g, x, yBase + 1, z, col, mat);
      }
    }
  }

  // Unlatched forged-brass clasp hasp extending off the right cover fore-edge (x = 57..58, z = 21..24)
  for (let z = 21; z <= 24; z++) {
    const yc = Math.round(deckY(z)) + 2;
    setMat(g, 57, yc, z, z === 22 || z === 23 ? PAL.brassGleam : PAL.brassMid, 'metallic_forged');
    setMat(g, 58, yc, z, PAL.brassBright, 'metallic_forged');
  }

  // 2. Layered arched yellowed parchment page blocks (x = 8..54, z = 12..33)
  for (let z = 12; z <= 33; z++) {
    const yBase = Math.round(deckY(z)) + 1;
    for (let x = 8; x <= 54; x++) {
      const dx = x - CX;
      const absDx = Math.abs(dx);
      const u = absDx / 23; // 0 at spine gutter, 1 at outer page edge

      // Realistic open-book arch: dips at spine gutter, rises gently to mid-page, tapers slightly at fore-edge
      const archH = absDx === 0
        ? 1.5
        : 2.0 + Math.sin(Math.pow(u, 0.72) * Math.PI * 0.92) * 4.2 + (1 - u) * 0.4;
      const pageThick = Math.max(2, Math.round(archH));

      // Fill layered parchment strata
      for (let h = 1; h <= pageThick; h++) {
        const py = yBase + h;
        const isTopPage = h === pageThick;
        const isForeEdge = absDx >= 22 || z === 12 || z === 33;

        if (!isTopPage) {
          // Layered fore-edge striations & gilded trim
          const col = isForeEdge
            ? (h % 2 === 0 ? PAL.brassBright : PAL.parchmentShadow)
            : (h % 2 === 0 ? PAL.parchmentAged : PAL.parchmentShadow);
          const mat = isForeEdge && h % 2 === 0 ? 'metallic_forged' : 'matte_voxel';
          setMat(g, x, py, z, col, mat);
          continue;
        }

        // Top open spread surface: parchment base + illuminated almanac illustrations
        let col = (x + z) % 7 === 0 ? PAL.parchmentAged : PAL.parchmentCream;
        let mat = 'matte_voxel';

        if (absDx <= 1) {
          // Shaded spine crease gutter
          col = PAL.parchmentShadow;
        } else if (dx < 0) {
          // LEFT PAGE (x = 8..29, z = 12..33): Celestial Solstice & Solar-Terms Wheel
          const lx = x - 19; // center around x = 19
          const lz = z - 22; // center around z = 22
          const r = Math.hypot(lx, lz);

          if (x === 10 || x === 28 || z === 13 || z === 32) {
            // Double-lined crimson & gold illuminated page border
            col = (x + z) % 2 === 0 ? PAL.pigmentCrimson : PAL.brassMid;
            mat = (x + z) % 2 === 0 ? 'matte_voxel' : 'metallic_forged';
          } else if (z === 15 && x >= 13 && x <= 25) {
            // Crimson rubric chapter title
            col = x % 3 === 0 ? PAL.parchmentBright : PAL.pigmentCrimson;
          } else if (r >= 6.2 && r <= 7.4) {
            // Outer cobalt zodiacal celestial ring
            const isStar = Math.abs(lx) <= 1 || Math.abs(lz) <= 1;
            if (isStar) {
              col = PAL.starGold;
              mat = 'emissive_rune';
            } else {
              col = PAL.pigmentCobalt;
            }
          } else if (r >= 3.2 && r <= 4.1) {
            // Inner gold-leaf solstice ring
            col = PAL.brassGleam;
            mat = 'metallic_forged';
          } else if (r < 2.2) {
            // Central radiant harvest sun emblem
            col = r < 1.1 ? PAL.starCore : PAL.pigmentCrimson;
            mat = r < 1.1 ? 'emissive_rune' : 'matte_voxel';
          } else if (z >= 30 && x >= 12 && x <= 26 && x % 2 === 0) {
            // Lower sepia-ink celestial annotation lines
            col = PAL.inkSepia;
          } else if (r > 7.5) {
            col = PAL.parchmentBright;
          }
        } else {
          // RIGHT PAGE (x = 33..54, z = 12..33): Four-Season Orchard & Harvest Diagram
          const rx = x - 43; // center around x = 43
          const rz = z - 22; // center around z = 22

          if (x === 34 || x === 52 || z === 13 || z === 32) {
            // Illuminated border frame
            col = (x + z) % 2 === 0 ? PAL.pigmentSage : PAL.brassMid;
            mat = (x + z) % 2 === 0 ? 'matte_voxel' : 'metallic_forged';
          } else if (z === 15 && x >= 36 && x <= 49) {
            // Illuminated drop-cap + rubric header
            col = x <= 38 ? PAL.brassGleam : x % 3 === 0 ? PAL.parchmentBright : PAL.pigmentCrimson;
            mat = x <= 38 ? 'metallic_forged' : 'matte_voxel';
          } else if (z >= 17 && z <= 27 && x >= 37 && x <= 49) {
            // Four-season framed agricultural grid
            if (rx === 0 || rz === 0) {
              col = PAL.brassBright;
              mat = 'metallic_forged';
            } else if (rx < 0 && rz < 0) {
              // Spring quadrant: sage botanical sprout
              col = (Math.abs(rx + 3) + Math.abs(rz + 3) <= 2) ? PAL.pigmentSage : PAL.parchmentBright;
            } else if (rx > 0 && rz < 0) {
              // Summer quadrant: golden wheat sheaf
              const isWheat = Math.abs(rx - 3) <= 1 && Math.abs(rz + 3) <= 2;
              col = isWheat ? PAL.starGold : PAL.parchmentBright;
              mat = isWheat ? 'emissive_rune' : 'matte_voxel';
            } else if (rx < 0 && rz > 0) {
              // Autumn quadrant: crimson orchard fruit
              col = (Math.hypot(rx + 3, rz - 3) <= 2.1) ? PAL.pigmentCrimson : PAL.parchmentBright;
            } else {
              // Winter quadrant: cobalt frost star
              col = (Math.abs(rx - 3) === 0 || Math.abs(rz - 3) === 0) && Math.abs(rx - 3) + Math.abs(rz - 3) <= 2
                ? PAL.pigmentCobalt
                : PAL.parchmentBright;
            }
          } else if ((z === 29 || z === 30) && x >= 36 && x <= 50) {
            // Sepia-ink harvest calendar text lines
            col = (x + z) % 3 === 0 ? PAL.parchmentCream : PAL.inkSepia;
          } else {
            col = PAL.parchmentBright;
          }
        }

        setMat(g, x, py, z, col, mat);
      }
    }
  }
}

/**
 * Sculpted solid hard-surface crimson bookmark ribbon emerging from the spine gutter,
 * draping smoothly over the front book-stop lip with a forged-brass tassel pendant weight.
 */
function buildBookmarkRibbon(g) {
  // Ribbon path along the central gutter (z = 11..35)
  for (let z = 11; z <= 35; z++) {
    const y = Math.round(deckY(z)) + 3;
    const xOff = z > 24 ? Math.round((z - 24) * 0.25) : 0;
    const bx = CX + xOff;
    setMat(g, bx, y, z, PAL.pigmentCrimson, 'matte_voxel');
    setMat(g, bx + 1, y, z, PAL.leatherEdge, 'matte_voxel');
  }

  // Draping cleanly over the front wooden lip (z = 36..39)
  const yLipTop = Math.round(deckY(37)) + 5;
  const bx = CX + 3;
  setMat(g, bx, yLipTop, 36, PAL.pigmentCrimson, 'matte_voxel');
  setMat(g, bx + 1, yLipTop, 36, PAL.leatherEdge, 'matte_voxel');
  setMat(g, bx, yLipTop, 37, PAL.pigmentCrimson, 'matte_voxel');
  setMat(g, bx + 1, yLipTop, 37, PAL.leatherEdge, 'matte_voxel');
  setMat(g, bx, yLipTop, 38, PAL.pigmentCrimson, 'matte_voxel');
  setMat(g, bx + 1, yLipTop, 38, PAL.leatherEdge, 'matte_voxel');

  // Hanging down the front face of the lip (y = yLipTop - 1 down to 4)
  for (let y = yLipTop - 1; y >= 5; y--) {
    setMat(g, bx, y, 39, PAL.pigmentCrimson, 'matte_voxel');
    setMat(g, bx + 1, y, 39, PAL.leatherEdge, 'matte_voxel');
  }

  // Engraved forged-brass bookmark pendant weight at the ribbon tip (y = 2..4)
  for (let y = 2; y <= 4; y++) {
    for (let dx = -1; dx <= 2; dx++) {
      if (y === 2 && (dx === -1 || dx === 2)) continue;
      const col = y === 3 && (dx === 0 || dx === 1) ? PAL.brassGleam : PAL.brassMid;
      setMat(g, bx + dx, y, 39, col, 'metallic_forged');
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildOakLectern(g);
  buildOpenAlmanacTome(g);
  buildBookmarkRibbon(g);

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
  name: '彩绘农事年鉴典籍',
  nameEn: 'Illustrated Almanac Tome',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
