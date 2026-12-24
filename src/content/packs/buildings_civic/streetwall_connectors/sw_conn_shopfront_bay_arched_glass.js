import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_shopfront_bay_arched_glass';
export const entryId = id;
export const name = 'Arched Painted-Frame Glass Shopfront Bay';
export const nameZh = '拱顶彩框商铺展示橱窗段';
export const subGroup = 'shopfront';
export const voxelSizeMeters = 0.0625;

const DIM_X = 64; // 4.00 m
const DIM_Y = 66; // 4.125 m
const DIM_Z = 28; // 1.75 m

function hash3(x, y, z, seed = 59) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const flagstone = paint('ashlar', 0x77756f, { plane: 'xz', blockW: 8, blockD: 6, variance: 0.08 });
const plinthGranite = paint('ashlar', 0x4f545a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
const limestone = paint('ashlar', 0xc2b8a5, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
const limestoneLight = paint('ashlar', 0xd5cbb8, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
const paintedTeal = paint('timber', 0x2a5c58, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.07 });
const paintedTealDark = paint('timber', 0x1f4542, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 });
const interiorOak = paint('timber', 0x6d4b31, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
const interiorPlaster = paint('plaster', 0xd6cab3, { plane: 'xy', variance: 0.05 });
const brassPaint = paint('metal', 0xc89e46, { variance: 0.06 });
const ironPaint = paint('metal', 0x2b2f35, { variance: 0.06 });

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  // Arch geometry
  const cx = 31.5;
  const cy = 30.0;
  const rGlassOut = 20.5;
  const rFrameOut = 24.5;

  // 1. Solid grounded sidewalk flagstone apron at y = 0 (min.y === 0)
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const seam = (x % 8 === 0) || (z % 6 === 0);
      if (seam) {
        g.set(x, 0, z, 0x45433f, 'soil');
      } else {
        g.set(x, 0, z, flagstone(x, 0, z), 'stone');
      }
    }
  }

  // 2. Interior shop shell: solid back wall (z = 0..2), side return walls (x = 0..2, x = 61..63)
  for (let y = 1; y <= 63; y++) {
    for (let x = 0; x < DIM_X; x++) {
      for (let z = 0; z <= 2; z++) {
        const col = y <= 14 ? interiorOak(x, y, z) : (y <= 54 ? interiorPlaster(x, y, z) : limestone(x, y, z));
        const mat = y <= 14 ? 'timber' : (y <= 54 ? 'plaster' : 'ashlar');
        g.set(x, y, z, col, mat);
      }
    }
    for (let z = 3; z <= 13; z++) {
      for (let x = 0; x <= 2; x++) {
        g.set(x, y, z, y <= 8 ? plinthGranite(x, y, z) : limestone(x, y, z), 'ashlar');
      }
      for (let x = 61; x < DIM_X; x++) {
        g.set(x, y, z, y <= 8 ? plinthGranite(x, y, z) : limestone(x, y, z), 'ashlar');
      }
    }
  }

  // Interior hardwood floor (y = 1, z = 3..12)
  for (let z = 3; z <= 12; z++) {
    for (let x = 3; x <= 60; x++) {
      g.set(x, 1, z, interiorOak(x, 1, z), 'timber');
    }
  }

  // 3. Outer carved limestone piers (x = 0..6 and x = 57..63, y = 1..60, z = 12..18)
  for (let y = 1; y <= 60; y++) {
    for (let z = 12; z <= 18; z++) {
      for (let x = 0; x <= 6; x++) {
        const inFlute = (x === 2 || x === 4) && y >= 12 && y <= 41 && z === 18;
        if (inFlute) continue;
        const isCap = y >= 43 && y <= 46;
        const col = y <= 8 ? plinthGranite(x, y, z) : (isCap ? limestoneLight(x, y, z) : limestone(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
      for (let x = 57; x < DIM_X; x++) {
        const inFlute = (x === 59 || x === 61) && y >= 12 && y <= 41 && z === 18;
        if (inFlute) continue;
        const isCap = y >= 43 && y <= 46;
        const col = y <= 8 ? plinthGranite(x, y, z) : (isCap ? limestoneLight(x, y, z) : limestone(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Slightly projecting pier base & capital moldings
  for (let x = 0; x <= 6; x++) {
    g.set(x, 8, 19, limestoneLight(x, 8, 19), 'ashlar');
    g.set(x, 45, 19, limestoneLight(x, 45, 19), 'ashlar');
    g.set(x, 46, 19, limestoneLight(x, 46, 19), 'ashlar');
  }
  for (let x = 57; x < DIM_X; x++) {
    g.set(x, 8, 19, limestoneLight(x, 8, 19), 'ashlar');
    g.set(x, 45, 19, limestoneLight(x, 45, 19), 'ashlar');
    g.set(x, 46, 19, limestoneLight(x, 46, 19), 'ashlar');
  }

  // 4. Painted teal-green stall-riser wainscot & projecting display sill (x = 7..56, y = 1..12)
  for (let y = 1; y <= 11; y++) {
    for (let x = 7; x <= 56; x++) {
      for (let z = 11; z <= 17; z++) {
        // Three recessed decorative wainscot panels on front face (z = 17)
        const inP1 = x >= 10 && x <= 21 && y >= 4 && y <= 8;
        const inP2 = x >= 26 && x <= 37 && y >= 4 && y <= 8;
        const inP3 = x >= 42 && x <= 53 && y >= 4 && y <= 8;
        if (z === 17 && (inP1 || inP2 || inP3)) continue;
        const col = y <= 2 ? plinthGranite(x, y, z) : (y === 11 ? paintedTealDark(x, y, z) : paintedTeal(x, y, z));
        g.set(x, y, z, col, y <= 2 ? 'ashlar' : 'timber');
      }
    }
  }
  // Gilded brass stud rosettes at corners of wainscot panels
  for (const bx of [10, 21, 26, 37, 42, 53]) {
    g.set(bx, 6, 17, brassPaint(bx, 6, 17), 'brass');
  }
  // Projecting molded display sill ledge (y = 11..12, z = 12..19)
  for (let x = 7; x <= 56; x++) {
    for (let z = 12; z <= 19; z++) {
      g.set(x, 12, z, z === 19 ? brassPaint(x, 12, z) : paintedTealDark(x, 12, z), z === 19 ? 'brass' : 'timber');
    }
    g.set(x, 11, 18, paintedTeal(x, 11, 18), 'timber');
  }

  // 5. Straight side jambs for arched storefront frame (x = 7..10 and x = 53..56, y = 13..30)
  for (let y = 13; y <= 30; y++) {
    for (let z = 12; z <= 17; z++) {
      for (let x = 7; x <= 10; x++) {
        const isTrim = x === 10 && z === 17;
        g.set(x, y, z, isTrim ? brassPaint(x, y, z) : paintedTeal(x, y, z), isTrim ? 'brass' : 'timber');
      }
      for (let x = 53; x <= 56; x++) {
        const isTrim = x === 53 && z === 17;
        g.set(x, y, z, isTrim ? brassPaint(x, y, z) : paintedTeal(x, y, z), isTrim ? 'brass' : 'timber');
      }
    }
  }

  // 6. Grand semi-circular arched painted-timber frame & upper limestone spandrels
  for (let y = 30; y <= 59; y++) {
    for (let x = 7; x <= 56; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < rGlassOut) {
        // Fanlight glass plane recessed cleanly at z = 12
        const tint = (dist > rGlassOut - 2.2) && ((Math.floor(Math.atan2(dy, dx) * 6) & 1) === 0);
        g.set(x, y, 12, tint ? 0xcab06d : 0x9ec6d2, 'glass');
      } else if (dist <= rFrameOut) {
        // Painted teal-green stepped archivolt molding with brass inner fillet ring
        const isBrassRing = dist >= rGlassOut && dist < rGlassOut + 1.1;
        for (let z = 12; z <= 17; z++) {
          const col = (isBrassRing && z >= 15) ? brassPaint(x, y, z) : (z === 17 ? paintedTealDark(x, y, z) : paintedTeal(x, y, z));
          const mat = (isBrassRing && z >= 15) ? 'brass' : 'timber';
          g.set(x, y, z, col, mat);
        }
        // Proud outer molding rim at z = 18
        if (dist >= rGlassOut + 1.5 && dist <= rFrameOut - 0.5) {
          g.set(x, y, 18, paintedTeal(x, y, 18), 'timber');
        }
      } else {
        // Limestone ashlar spandrel masonry outside the arch
        for (let z = 12; z <= 17; z++) {
          g.set(x, y, z, limestone(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Proud carved keystone crest at apex of arch (x = 29..34, y = 51..56, z = 15..19)
  for (let y = 51; y <= 56; y++) {
    const halfW = y >= 54 ? 3 : 2;
    for (let x = Math.round(cx - halfW + 0.5); x <= Math.round(cx + halfW - 0.5); x++) {
      for (let z = 15; z <= 19; z++) {
        const isGold = x >= 31 && x <= 32 && y >= 52 && y <= 55 && z === 19;
        g.set(x, y, z, isGold ? brassPaint(x, y, z) : limestoneLight(x, y, z), isGold ? 'brass' : 'ashlar');
      }
    }
  }

  // 7. Horizontal carved transom bar (y = 29..30, x = 10..53, z = 12..15)
  for (let x = 10; x <= 53; x++) {
    for (let z = 12; z <= 15; z++) {
      g.set(x, 29, z, z === 15 ? brassPaint(x, 29, z) : paintedTealDark(x, 29, z), z === 15 ? 'brass' : 'timber');
      g.set(x, 30, z, paintedTeal(x, 30, z), 'timber');
    }
  }

  // 8. Ornate radial carved fanlight transom mullions (z = 13..14)
  // Inner semi-circular ring at R = 9.5
  for (let deg = 0; deg <= 180; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 9.5);
    const ry = Math.round(cy + Math.sin(rad) * 9.5);
    g.set(rx, ry, 13, paintedTealDark(rx, ry, 13), 'timber');
    g.set(rx, ry, 14, brassPaint(rx, ry, 14), 'brass');
  }
  // 5 radiating spoke mullions connecting center hub to outer arch ring
  for (const deg of [30, 60, 90, 120, 150]) {
    const rad = (deg * Math.PI) / 180;
    const tx = Math.round(cx + Math.cos(rad) * (rGlassOut + 0.5));
    const ty = Math.round(cy + Math.sin(rad) * (rGlassOut + 0.5));
    strand(g, [[Math.round(cx), Math.round(cy), 13], [tx, ty, 13]], paintedTealDark(tx, ty, 13), 0, 'timber');
    strand(g, [[Math.round(cx), Math.round(cy), 14], [tx, ty, 14]], paintedTeal(tx, ty, 14), 0, 'timber');
  }
  // Center gilded brass rosette hub anchored onto transom bar
  g.box(29, 30, 13, 34, 33, 15, brassPaint(31, 31, 15), 'brass');
  g.set(31, 32, 15, 0xe0bd64, 'brass');
  g.set(32, 32, 15, 0xe0bd64, 'brass');

  // 9. Lower display window mullions & transparent glass (x = 11..52, y = 13..28)
  for (let y = 13; y <= 28; y++) {
    g.box(24, y, 12, 25, y, 14, paintedTeal(24, y, 13), 'timber');
    g.box(38, y, 12, 39, y, 14, paintedTeal(38, y, 13), 'timber');
  }
  for (let y = 13; y <= 28; y++) {
    for (let x = 11; x <= 52; x++) {
      if (x === 24 || x === 25 || x === 38 || x === 39) continue;
      g.set(x, y, 12, 0x9ec6d2, 'glass');
    }
  }

  // 10. Visible deep interior showcase alcove & tiered display shelves (z = 3..11, x = 8..55)
  // Interior lower velvet-draped showcase deck (y = 12)
  for (let z = 3; z <= 11; z++) {
    for (let x = 7; x <= 56; x++) {
      const isRunner = x >= 20 && x <= 43 && z >= 5 && z <= 10;
      g.set(x, 12, z, isRunner ? 0x7c252b : interiorOak(x, 12, z), isRunner ? 'fabric' : 'timber');
    }
  }
  // Center stepped display plinth (y = 13..16, z = 4..8, x = 25..38)
  g.box(25, 13, 4, 38, 15, 8, interiorOak(31, 14, 6), 'timber');
  g.box(26, 16, 4, 37, 16, 8, 0x862b30, 'fabric');

  // Side tiered oak display shelves (left x = 10..21, right x = 42..53)
  g.box(10, 20, 3, 21, 20, 8, interiorOak(15, 20, 5), 'timber');
  g.box(10, 13, 3, 10, 19, 6, interiorOak(10, 16, 4), 'timber');
  g.box(21, 13, 3, 21, 19, 6, interiorOak(21, 16, 4), 'timber');

  g.box(42, 20, 3, 53, 20, 8, interiorOak(47, 20, 5), 'timber');
  g.box(42, 13, 3, 42, 19, 6, interiorOak(42, 16, 4), 'timber');
  g.box(53, 13, 3, 53, 19, 6, interiorOak(53, 16, 4), 'timber');

  // Curated merchant display props inside window alcove
  // Center pedestal: brass astrolabe/candelabra + cobalt glass decanter
  g.box(30, 17, 5, 33, 18, 7, brassPaint(31, 17, 6), 'brass');
  g.box(31, 19, 6, 32, 24, 6, brassPaint(31, 22, 6), 'brass');
  g.set(29, 22, 6, brassPaint(29, 22, 6), 'brass');
  g.set(34, 22, 6, brassPaint(34, 22, 6), 'brass');
  g.set(30, 22, 6, brassPaint(30, 22, 6), 'brass');
  g.set(33, 22, 6, brassPaint(33, 22, 6), 'brass');
  g.box(27, 17, 6, 28, 19, 7, 0x265f86, 'glaze'); // cobalt bottle
  g.box(35, 17, 6, 36, 19, 7, 0x8f2836, 'glaze'); // ruby decanter

  // Left lower & upper showcase props
  g.box(13, 13, 6, 18, 15, 9, 0x4f3524, 'timber'); // carved jewelry chest
  g.box(14, 15, 9, 17, 15, 9, brassPaint(15, 15, 9), 'brass'); // chest clasp
  g.box(12, 21, 5, 15, 24, 7, 0x2f755d, 'glaze'); // emerald vessel
  g.box(17, 21, 5, 19, 23, 7, 0xe0d2b4, 'silk'); // folded silk bolt

  // Right lower & upper showcase props
  g.box(44, 13, 6, 49, 15, 9, 0x9b3634, 'silk'); // crimson silk roll
  g.box(45, 16, 6, 48, 17, 8, 0xd8c89e, 'silk');
  g.box(44, 21, 5, 47, 24, 7, 0xd49a3c, 'glaze'); // amber decanter
  g.box(49, 21, 5, 51, 23, 7, 0x2e6485, 'glaze');

  // 11. Compact forged-iron & brass gooseneck wall lantern anchored to left stone pier
  const lx = 3;
  const ly = 37;
  // Wall mounting plate
  g.box(lx, ly - 2, 18, lx, ly + 2, 19, ironPaint(lx, ly, 19), 'forged_metal');
  // Bracket arm projecting forward to z = 23
  strand(g, [[lx, ly + 1, 19], [lx, ly + 1, 23]], ironPaint(lx, ly + 1, 21), 0, 'forged_metal');
  strand(g, [[lx, ly - 1, 19], [lx, ly + 1, 22]], ironPaint(lx, ly, 20), 0, 'forged_metal');
  // Lantern hood & glowing amber core
  g.box(lx - 1, ly, 22, lx + 1, ly, 24, ironPaint(lx, ly, 23), 'forged_metal');
  g.set(lx, ly - 1, 23, 0xf2b44f, 'emissive_rune');
  g.set(lx, ly - 2, 23, 0xf2b44f, 'emissive_rune');
  g.box(lx - 1, ly - 3, 22, lx + 1, ly - 3, 24, ironPaint(lx, ly - 3, 23), 'forged_metal');
  // Vertical corner cage bars connecting hood to base
  g.set(lx - 1, ly - 1, 22, ironPaint(lx - 1, ly - 1, 22), 'iron');
  g.set(lx - 1, ly - 2, 22, ironPaint(lx - 1, ly - 2, 22), 'iron');
  g.set(lx + 1, ly - 1, 24, ironPaint(lx + 1, ly - 1, 24), 'iron');
  g.set(lx + 1, ly - 2, 24, ironPaint(lx + 1, ly - 2, 24), 'iron');

  // 12. Painted fascia frieze band (y = 57..60) & projecting stepped civic stone cornice (y = 61..65)
  for (let x = 0; x < DIM_X; x++) {
    for (let z = 12; z <= 18; z++) {
      g.set(x, 57, z, paintedTealDark(x, 57, z), 'timber');
      g.set(x, 58, z, paintedTeal(x, 58, z), 'timber');
      g.set(x, 59, z, paintedTeal(x, 59, z), 'timber');
      g.set(x, 60, z, z === 18 ? brassPaint(x, 60, z) : paintedTealDark(x, 60, z), z === 18 ? 'brass' : 'timber');
    }
    // Projecting cornice layers
    g.box(x, 61, 0, x, 61, 19, limestone(x, 61, 18), 'ashlar');
    g.box(x, 62, 0, x, 62, 20, limestoneLight(x, 62, 19), 'ashlar');
    g.box(x, 63, 0, x, 63, 21, limestoneLight(x, 63, 20), 'ashlar');
    g.box(x, 64, 0, x, 64, 21, limestone(x, 64, 20), 'ashlar');
    if (x % 8 !== 0) {
      g.box(x, 65, 0, x, 65, 19, limestoneLight(x, 65, 15), 'ashlar');
    }
  }
  // Carved modillion dentil brackets under cornice every 8 voxels
  for (let x = 3; x < DIM_X - 2; x += 8) {
    g.box(x, 59, 18, x + 1, 61, 19, limestoneLight(x, 60, 19), 'ashlar');
  }

  // Subtle grime weathering at granite pier bases
  for (let x = 0; x < DIM_X; x++) {
    for (let y = 1; y <= 3; y++) {
      const h = hash3(x, y, 18, 211);
      if (h > 0.72 && g.isSolid(x, y, 18)) {
        g.set(x, y, 18, 0x3b3e42, 'stone');
      }
    }
  }

  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(id, g, ctx, {
    entryId,
    name,
    nameZh,
    subGroup,
    category: 'building',
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category: 'building',
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  build,
});

export default entry;
