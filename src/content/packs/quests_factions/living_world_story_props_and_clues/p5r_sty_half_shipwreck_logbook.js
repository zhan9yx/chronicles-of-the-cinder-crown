/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_half_shipwreck_logbook.js
 * Session 5 Phase 5 (Wave P5F20 / Seat neon03) standalone Relic V3.2 module:
 * `c11_sty_half_shipwreck_logbook` (pack_c11_living_world_story_props_and_clues).
 *
 * Sculpted Salt-Stained Half Shipwreck Logbook
 * (`半本遇险志` / `Salt-Stained Half Shipwreck Logbook`):
 * - Open seawater-swollen cowhide hardcover nautical logbook grounded flush at
 *   y = 0 across both LOD0 and LOD1, with brine-crusted leather boards, raised
 *   spine ribs, tarnished forged-brass corner guards, and a snapped brass clasp
 *   (`parchment_aged` + `metallic_forged`).
 * - Swollen, undulating left-half vellum page block with salt-tide staining,
 *   a hollowed central spine gutter (`g.clear()`), and a hand-drawn storm-night
 *   deviated course chart leading into jagged reef coordinates (`parchment_aged`).
 * - Violently torn-out back half on the right board leaving jagged sawtooth
 *   page stubs carved cleanly with `g.clear()`, a single diagonally torn
 *   surviving leaf bearing the captain's hurried last will and glossy crimson
 *   wax seal (`wax_seal` + `glazed_ceramic`), and a heavy forged-brass
 *   pocket compass paperweight with a hollowed dial and domed crystal lens
 *   (`metallic_forged` + `translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_half_shipwreck_logbook';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.010;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 20;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '半本遇险志',
  nameEn: 'Salt-Stained Half Shipwreck Logbook',
  category: 'relic',
  subCategory: 'story_clue_logbook',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'salt_stained_cowhide_and_swollen_vellum',
    accent: 'tarnished_brass_compass_and_wax_seal',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'clue', 'logbook', 'shipwreck', 'nautical', 'story_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.14, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.14, 0.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_compass_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.14, 0.10, -0.07]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
    description: 'Trembling magnetic needle inside the tarnished brass pocket compass paperweight',
  }),
]);

/**
 * Sculpts the open salt-stained cowhide leather cover, stitched spine,
 * tarnished forged-brass corner guards, and snapped brass clasp grounded
 * strictly flush at y = 0..1.
 */
function buildLeatherCoversAndBrassFittings(g, pal) {
  const xMin = 4;
  const xMax = 48;
  const zMin = 6;
  const zMax = 35;

  // 1. Continuous open cowhide boards and spine grounded flush at y = 0..1
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const isSpine = x >= 25 && x <= 27;
      const isEdge = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1;
      const saltRing =
        Math.abs(Math.hypot(x - 10, z - 30) - 8.5) <= 1.2 ||
        Math.abs(Math.hypot(x - 42, z - 28) - 7.5) <= 1.1;

      for (let y = 0; y <= 1; y += 1) {
        let col = pal.leatherMain(x, y, z);
        if (isSpine) {
          col = (z % 6 === 0) ? pal.leatherSalt(x, y, z) : pal.leatherDark(x, y, z);
        } else if (saltRing && y === 1) {
          col = pal.saltCrust(x, y, z);
        } else if (isEdge) {
          col = pal.leatherDark(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // 2. Forged-brass corner guards on all four outer corners (y = 0..2)
  const corners = [
    [xMin, zMin, 1, 1],
    [xMin, zMax, 1, -1],
    [xMax, zMin, -1, 1],
    [xMax, zMax, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let dx = 0; dx <= 3; dx += 1) {
      for (let dz = 0; dz <= 3; dz += 1) {
        if (dx + dz > 4) continue;
        const gx = cx + dx * sx;
        const gz = cz + dz * sz;
        g.set(gx, 0, gz, pal.brassDark(gx, 0, gz), 'metallic_forged');
        g.set(gx, 1, gz, pal.brassMain(gx, 1, gz), 'metallic_forged');
        if (dx <= 2 && dz <= 2) {
          const isRivet = dx === 1 && dz === 1;
          g.set(gx, 2, gz, isRivet ? pal.brassBright(gx, 2, gz) : pal.brassMain(gx, 2, gz), 'metallic_forged');
        }
      }
    }
  }

  // 3. Snapped forged-brass clasp strap on the right outer cover edge (x = 46..51, z = 19..22)
  for (let z = 19; z <= 22; z += 1) {
    for (let x = 46; x <= 51; x += 1) {
      if (x === 51 && (z === 19 || z === 22)) continue;
      g.set(x, 0, z, pal.brassDark(x, 0, z), 'metallic_forged');
      g.set(x, 1, z, pal.brassMain(x, 1, z), 'metallic_forged');
      if (x <= 49 && (z === 20 || z === 21)) {
        g.set(x, 2, z, pal.brassBright(x, 2, z), 'metallic_forged');
      }
    }
  }
  // Corresponding brass clasp catch plate on left outer cover edge (x = 3..5, z = 19..22)
  for (let z = 19; z <= 22; z += 1) {
    for (let x = 3; x <= 5; x += 1) {
      g.set(x, 0, z, pal.brassDark(x, 0, z), 'metallic_forged');
      g.set(x, 1, z, pal.brassMain(x, 1, z), 'metallic_forged');
      g.set(x, 2, z, pal.brassBright(x, 2, z), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the seawater-swollen, wavy left-half vellum page block with
 * salt-tide staining and a storm-night deviated course & reef chart, plus the
 * recessed spine gutter carved via `g.clear()`.
 */
function buildSwollenLeftPagesAndReefChart(g, pal) {
  const xMin = 6;
  const xMax = 25;
  const zMin = 8;
  const zMax = 33;

  // 1. Thick waterlogged page stack with gentle organic wave swell (y = 2..7)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const distFromSpine = xMax - x;
      const swell = Math.round(
        Math.sin((z - zMin) * 0.42) * 0.85 +
        Math.cos(distFromSpine * 0.35) * 0.65
      );
      const spineDip = distFromSpine <= 2 ? (2 - distFromSpine) : 0;
      const topY = Math.max(3, Math.min(7, 6 + swell - spineDip));

      for (let y = 2; y <= topY; y += 1) {
        const isForeEdge = x === xMin || z === zMin || z === zMax;
        const isWaterTide =
          (x <= xMin + 3 && z >= zMax - 7) ||
          (z <= zMin + 2 && x <= xMin + 6);
        const isSaltRim = isForeEdge && ((z + y) % 3 === 0);

        let col = pal.pageMid(x, y, z);
        if (y === topY) {
          col = isWaterTide ? pal.pageStain(x, y, z) : pal.pageTop(x, y, z);
        } else if (isSaltRim) {
          col = pal.saltCrust(x, y, z);
        } else if (isForeEdge) {
          col = (y % 2 === 0) ? pal.pageEdge(x, y, z) : pal.pageStain(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }

      // 2. Nautical reef chart & deviated storm course drawn onto the top wavy sheet
      // Latitude / longitude hairlines
      if (z === 17 || x === 16) {
        if (x >= 8 && x <= 23 && z >= 10 && z <= 30) {
          g.set(x, topY, z, pal.inkFaded(x, topY, z), 'parchment_aged');
        }
      }

      // Storm-night deviated course in dark crimson-brown ink curving toward the reef cluster
      const courseZ = Math.round(28 - (x - 9) * 0.85 + Math.sin((x - 9) * 0.5) * 1.4);
      if (x >= 9 && x <= 22 && Math.abs(z - courseZ) === 0 && (x % 2 === 0 || x >= 18)) {
        g.set(x, topY, z, pal.inkCourseRed(x, topY, z), 'parchment_aged');
      }

      // Coastal reef shoal contours & jagged reef cross-marks around (20, 19) & (21, 23)
      const dReef1 = Math.hypot(x - 20, z - 19);
      const dReef2 = Math.hypot(x - 21, z - 24);
      if ((dReef1 <= 2.2 && (x === 20 || z === 19)) || (dReef2 <= 1.8 && Math.abs(x - 21) === Math.abs(z - 24))) {
        g.set(x, topY, z, pal.inkDark(x, topY, z), 'parchment_aged');
      } else if ((dReef1 > 2.2 && dReef1 <= 3.1) || (dReef2 > 1.8 && dReef2 <= 2.7)) {
        g.set(x, topY, z, pal.inkSeaBlue(x, topY, z), 'parchment_aged');
      }

      // Margin log entries at lower-left (z = 26..31, x = 9..17)
      if (z >= 26 && z <= 31 && x >= 9 && x <= 17 && z % 2 === 0 && (x + z) % 3 !== 0) {
        g.set(x, topY, z, pal.inkFaded(x, topY, z), 'parchment_aged');
      }
    }
  }

  // 3. Carve clean recessed central spine gutter via g.clear() (x = 25..26, y = 4..7)
  for (let y = 4; y <= 7; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      g.clear(25, y, z);
      g.clear(26, y, z);
    }
  }
  // Stitched spine linen binding cords visible at the bottom of the gutter (y = 2..3)
  for (let z = zMin + 1; z <= zMax - 1; z += 1) {
    const isCord = z % 5 === 0;
    g.set(26, 2, z, isCord ? pal.saltCrust(26, 2, z) : pal.leatherDark(26, 2, z), 'cord_hemp');
    if (isCord) {
      g.set(26, 3, z, pal.pageEdge(26, 3, z), 'parchment_aged');
    }
  }
}

/**
 * Sculpts the violently torn-out right half of the logbook: jagged sawtooth
 * page stubs along the spine (`g.clear()`), one surviving diagonally torn
 * page carrying the captain's hurried last will & crimson wax seal, plus
 * exposed brine-stained inner leather endpaper.
 */
function buildTornRightHalfAndCaptainsWill(g, pal) {
  const xMin = 27;
  const xMax = 45;
  const zMin = 8;
  const zMax = 33;

  // 1. Lay down a thin waterlogged right-side block (y = 2..4), then carve torn-out half via g.clear()
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      for (let y = 2; y <= 4; y += 1) {
        const col = y === 4 ? pal.pageTop(x, y, z) : (y === 3 ? pal.pageMid(x, y, z) : pal.pageEdge(x, y, z));
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // 2. Carve away the ripped-out back half with organic jagged sawtooth edges using g.clear()
  for (let z = zMin; z <= zMax; z += 1) {
    const sawtooth = ((z * 7) % 3) - 1; // -1, 0, +1 jagged tear profile
    const stubLimit = 30 + sawtooth;
    const survivingLeafLimit = 44 - Math.max(0, Math.round((z - 12) * 0.95)) + sawtooth;

    for (let x = xMin; x <= xMax; x += 1) {
      // Bottom layer (y = 2): only spine stubs or surviving upper-right leaf stay
      const inUpperLeaf = z <= 25 && x <= survivingLeafLimit;
      const inStub = x <= stubLimit;

      if (!inUpperLeaf && !inStub) {
        g.clear(x, 2, z);
        g.clear(x, 3, z);
        g.clear(x, 4, z);
      } else if (!inUpperLeaf && inStub) {
        // Ragged torn stub near the spine (stair-stepped thickness y = 2..4)
        if (x >= stubLimit) g.clear(x, 4, z);
        if (x >= stubLimit + 1) g.clear(x, 3, z);
      } else if (inUpperLeaf) {
        // Surviving diagonally torn captain's will leaf (thinner, y = 2..3)
        g.clear(x, 4, z);
        if (x >= survivingLeafLimit - 1) {
          // Pale frayed tear edge
          g.set(x, 3, z, pal.saltCrust(x, 3, z), 'salt_crust');
        }
      }
    }
  }

  // 3. Captain's hurried last will handwriting & ink blot on the surviving torn right leaf (y = 3)
  for (let z = 10; z <= 20; z += 2) {
    const rowEnd = Math.min(41, 43 - Math.max(0, Math.round((z - 12) * 0.95)) - 2);
    for (let x = 29; x <= rowEnd; x += 1) {
      if ((x + z) % 4 !== 0) {
        const isBold = z === 10 || z === 18;
        g.set(x, 3, z, isBold ? pal.inkDark(x, 3, z) : pal.inkFaded(x, 3, z), 'parchment_aged');
      }
    }
  }
  // Hurried ink blot near the tear edge (x = 34..36, z = 19..20)
  for (let z = 19; z <= 20; z += 1) {
    for (let x = 34; x <= 36; x += 1) {
      g.set(x, 3, z, pal.inkDark(x, 3, z), 'parchment_aged');
    }
  }

  // 4. Glossy crimson captain's wax seal pressed onto the will (cx = 31, cz = 22, y = 4..5)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = 31 + dx;
      const gz = 22 + dz;
      if (r <= 2.15) {
        g.set(gx, 4, gz, pal.waxSeal(gx, 4, gz), 'glazed_ceramic');
        if (r >= 1.15 && r <= 1.95) {
          g.set(gx, 5, gz, pal.waxHighlight(gx, 5, gz), 'glazed_ceramic');
        }
      }
    }
  }

  // 5. Scattered torn parchment scrap & glossy sea-glass pebble on exposed right inner board (y = 2)
  for (let z = 27; z <= 31; z += 1) {
    for (let x = 36; x <= 42; x += 1) {
      if ((x - 36) + (z - 27) >= 2 && (x - 36) + (z - 27) <= 7) {
        g.set(x, 2, z, pal.pageStain(x, 2, z), 'parchment_aged');
      }
    }
  }
  // Small sea-glass bead wedged on the exposed right leather endpaper (x = 41..42, z = 24..25, y = 2..3)
  for (let z = 24; z <= 25; z += 1) {
    for (let x = 41; x <= 42; x += 1) {
      g.set(x, 2, z, pal.seaGlass(x, 2, z), 'glazed_ceramic');
      g.set(x, 3, z, pal.seaGlass(x, 3, z), 'glazed_ceramic');
    }
  }
}

/**
 * Sculpts the heavy tarnished forged-brass pocket compass paperweight resting
 * on the upper-left corner of the swollen logbook pages (`cx = 13, cz = 14`),
 * with a hollowed (`g.clear()`) dial chamber, ivory compass rose, magnetic
 * needle, hanging bow ring, and domed `translucent_crystal` cover glass.
 */
function buildBrassCompassPaperweight(g, pal) {
  const cx = 13;
  const cz = 14;
  const baseY = 7;

  // 1. Solid cylindrical tarnished brass housing (y = 7..10, r <= 4.35)
  for (let y = baseY; y <= baseY + 3; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 4.35) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const col = y === baseY + 3
          ? pal.brassBright(gx, y, gz)
          : (y === baseY ? pal.brassDark(gx, y, gz) : pal.brassMain(gx, y, gz));
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Hollow the inner dial chamber cleanly via g.clear() (r <= 3.1, y = 9..10)
  for (let y = baseY + 2; y <= baseY + 3; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.15) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 3. Ivory compass rose dial at y = 8 & magnetic needle at y = 9
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 3.15) continue;
      const gx = cx + dx;
      const gz = cz + dz;
      const isCardinal = (dx === 0 && Math.abs(dz) === 3) || (dz === 0 && Math.abs(dx) === 3);
      g.set(gx, baseY + 1, gz, isCardinal ? pal.inkDark(gx, baseY + 1, gz) : pal.dialIvory(gx, baseY + 1, gz), 'bone_antler');
    }
  }
  // Diagonal magnetic needle pointing NNE (crimson north tip + dark steel south tail)
  g.set(cx, baseY + 2, cz, pal.brassBright(cx, baseY + 2, cz), 'metallic_forged');
  g.set(cx + 1, baseY + 2, cz - 1, pal.inkCourseRed(cx + 1, baseY + 2, cz - 1), 'parchment_aged');
  g.set(cx + 2, baseY + 2, cz - 2, pal.inkCourseRed(cx + 2, baseY + 2, cz - 2), 'parchment_aged');
  g.set(cx - 1, baseY + 2, cz + 1, pal.brassDark(cx - 1, baseY + 2, cz + 1), 'metallic_forged');
  g.set(cx - 2, baseY + 2, cz + 2, pal.brassDark(cx - 2, baseY + 2, cz + 2), 'metallic_forged');

  // 4. Domed watch-glass crystal cover (`translucent_crystal`) at y = 10..11
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 3.15) {
        g.set(cx + dx, baseY + 3, cz + dz, r >= 2.2 ? pal.glassRim(cx + dx, baseY + 3, cz + dz) : pal.glassClear(cx + dx, baseY + 3, cz + dz), 'translucent_crystal');
      }
      if (r <= 1.85) {
        g.set(cx + dx, baseY + 4, cz + dz, pal.glassClear(cx + dx, baseY + 4, cz + dz), 'translucent_crystal');
      }
    }
  }

  // 5. Forged-brass crown stem & lanyard bow ring at north side of compass (z = 8..9)
  g.set(cx, baseY + 1, cz - 5, pal.brassMain(cx, baseY + 1, cz - 5), 'metallic_forged');
  g.set(cx, baseY + 2, cz - 5, pal.brassBright(cx, baseY + 2, cz - 5), 'metallic_forged');
  for (let dx = -1; dx <= 1; dx += 1) {
    g.set(cx + dx, baseY + 1, cz - 6, pal.brassMain(cx + dx, baseY + 1, cz - 6), 'metallic_forged');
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
    leatherDark: paint('timber', 0x342318),
    leatherMain: paint('timber', 0x523927),
    leatherSalt: paint('plaster', 0x7a6a58),
    saltCrust: paint('plaster', 0xd6cfc2),

    pageTop: paint('plaster', 0xdccbb0),
    pageMid: paint('plaster', 0xc9b594),
    pageEdge: paint('plaster', 0xb39d7b),
    pageStain: paint('plaster', 0x998161),

    inkFaded: paint('plaster', 0x4b4239),
    inkDark: paint('ashlar', 0x1e2024),
    inkSeaBlue: paint('plaster', 0x3b5c70),
    inkCourseRed: paint('silk', 0xa62f26),

    dialIvory: paint('plaster', 0xeee4cf),

    brassDark: paint('metal', 0x695026),
    brassMain: paint('metal', 0xab863c),
    brassBright: paint('metal', 0xdcb864),

    waxSeal: paint('glaze', 0x9e1f1c),
    waxHighlight: paint('glaze', 0xd13830),
    seaGlass: paint('glaze', 0x59968c),

    glassClear: paint('glaze', 0xdbf0f5),
    glassRim: paint('glaze', 0xb4d7e3),
  };

  // 1. Open salt-stained cowhide covers, brass corner guards & snapped brass clasp
  buildLeatherCoversAndBrassFittings(g, pal);

  // 2. Seawater-swollen wavy left pages, reef chart & hollowed spine gutter
  buildSwollenLeftPagesAndReefChart(g, pal);

  // 3. Torn-out right half stubs, diagonally torn captain's will & crimson wax seal
  buildTornRightHalfAndCaptainsWill(g, pal);

  // 4. Heavy tarnished brass pocket compass paperweight with crystal dome
  buildBrassCompassPaperweight(g, pal);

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
  min: Object.freeze({ x: -0.245, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.245, y: 0.12, z: 0.15 }),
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
    tag: 'prop_relic_logbook',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '半本遇险志',
  nameEn: 'Salt-Stained Half Shipwreck Logbook',
  lore: '海水泡胀结出盐渍的牛皮航海志后半册被暴力撕去，残存波浪页上绘有暴风雨夜偏航暗礁坐标，右页斜撕残纸留着船长匆忙写就的遗嘱与朱漆印，左上压着一枚铜怀表罗盘。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'clue', 'logbook', 'shipwreck', 'nautical', 'story_prop']),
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
