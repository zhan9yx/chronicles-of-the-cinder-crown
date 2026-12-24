import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_tavern_entry_bootscraper_lantern';
export const entryId = id;
export const nameZh = '酒馆门阶刮泥铁与地灯墩';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

const W = 44;
const H = 28;
const D = 20;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  voxelSizeMeters,
  footprintM: Object.freeze([W * voxelSizeMeters, H * voxelSizeMeters, D * voxelSizeMeters]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'storefront_prop',
  zones: Object.freeze(['tavern', 'inner_city', 'plaza', 'harbor']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 409) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_DARK = [0x59544c, 0x4e4942, 0x645e55];
const STONE_MID = [0x7e7669, 0x8a8173, 0x726a5e];
const STONE_WORN = [0x968e7f, 0x8d8576, 0xa1998a];
const MORTAR = 0x423d36;
const SOIL_DUST = [0x423325, 0x52402f, 0x382b1f];
const MOSS = [0x3b542a, 0x4b6836];
const IRON = [0x262a30, 0x31363d, 0x1e2126];
const FORGED_EDGE = [0x464c54, 0x525962];
const BRASS = [0xc9a048, 0xd8b15a, 0xa68136];
const TIMBER_BRUSH = [0x5c3e26, 0x6d4b2f];
const BRISTLE = [0x3b2f24, 0x4d3d2f];
const SLATE_HOOD = [0x323740, 0x3c434d, 0x292d35];
const GLASS_AMBER = [0xd69a40, 0xe8b254, 0xc48632];
const CORE_GLOW = [0xffcf6e, 0xffdfa0, 0xf2b544];

const ashlarXY = paint('ashlar', 0x7e7669, { plane: 'xy', courseH: 3, blockW: 8, mortar: true, variance: 0.08 });
const ashlarZY = paint('ashlar', 0x7a7265, { plane: 'zy', courseH: 3, blockD: 7, mortar: true, variance: 0.08 });
const ashlarXZ = paint('ashlar', 0x877e70, { plane: 'xz', blockW: 9, blockD: 6, mortar: true, variance: 0.07 });

export function build(assetId = id, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Dressed stone tavern entry step & landing flush at z = 0 (x = 0..32, z = 0..19)
  // Upper landing step: z = 0..12, y = 0..4 (bullnose tread lip at y=4, z=12)
  // Lower wide entry step: z = 12..19, y = 0..2
  for (let z = 0; z < D; z++) {
    for (let x = 0; x <= 32; x++) {
      const h = hash3(x, 0, z, 11);
      // Lower threshold base y = 0..2
      const maxBaseY = z <= 12 ? 4 : 2;
      for (let y = 0; y <= maxBaseY; y++) {
        const isBullnose = (z === 12 && y === 4) || (z === 19 && y === 2);
        const isTopTread = (y === maxBaseY);
        const isCenterWorn = x >= 14 && x <= 26 && isTopTread;
        let c;
        let mat = 'ashlar';

        if (y === 0) {
          c = STONE_DARK[Math.floor(h * STONE_DARK.length)];
          mat = 'stone';
          if ((x <= 2 || z === 19) && h < 0.22) {
            c = MOSS[Math.floor(hash3(x, y, z, 17) * MOSS.length)];
            mat = 'foliage';
          }
        } else if (isCenterWorn) {
          c = STONE_WORN[Math.floor(hash3(x, y, z, 23) * STONE_WORN.length)];
        } else if (isBullnose) {
          c = STONE_MID[1];
        } else if (isTopTread) {
          c = ashlarXZ(x, y, z);
        } else if (x === 0 || x === 32) {
          c = ashlarZY(x, y, z);
        } else {
          c = ashlarXY(x, y, z);
        }

        // Dry dusty mud specks near boot-scraper area (x = 3..13, z = 13..18)
        if (isTopTread && x >= 3 && x <= 13 && z >= 13 && z <= 18 && hash3(x, y, z, 29) < 0.28) {
          c = SOIL_DUST[Math.floor(hash3(x, y, z, 31) * SOIL_DUST.length)];
          mat = 'soil';
        }
        // Dark recessed mortar joint lines on riser
        if (!isTopTread && y === 2 && z === 12) c = MORTAR;
        g.set(x, y, z, c, mat);
      }
    }
  }

  // Slight raised stone threshold sill bar against the tavern facade (x = 12..30, z = 0..2, y = 5)
  for (let z = 0; z <= 2; z++) {
    for (let x = 12; x <= 30; x++) {
      g.set(x, 5, z, STONE_WORN[(x + z) % STONE_WORN.length], 'ashlar');
    }
  }

  // 2. Forged Iron Boot-Scraper Arch mounted solidly onto left side of lower step (x = 4..12, z = 14..16)
  // Base plate resting flush on y=2 (embedded into step top at y=3)
  for (let z = 14; z <= 16; z++) {
    for (let x = 4; x <= 12; x++) {
      const isBolt = (x === 4 || x === 12) && (z === 14 || z === 16);
      g.set(x, 3, z, isBolt ? BRASS[1] : IRON[0], isBolt ? 'brass' : 'forged_metal');
    }
  }
  // Curved forged iron scrollwork side uprights (x = 5 and x = 11, z = 15, y = 4..10)
  for (const ux of [5, 11]) {
    for (let y = 4; y <= 9; y++) {
      g.set(ux, y, 15, IRON[y % 2], 'forged_metal');
    }
    // Outer decorative iron scroll curl at y = 4..6
    const outX = ux === 5 ? 4 : 12;
    g.set(outX, 4, 15, IRON[1], 'forged_metal');
    g.set(outX, 5, 15, IRON[0], 'forged_metal');
    g.set(outX, 6, 15, FORGED_EDGE[0], 'forged_metal');
    // Brass finial cap atop each upright
    g.set(ux, 10, 15, BRASS[0], 'brass');
  }
  // Horizontal sharp boot-scraper iron blade spanning x = 6..10, y = 6..7, z = 15
  for (let x = 6; x <= 10; x++) {
    g.set(x, 6, 15, IRON[0], 'forged_metal');
    g.set(x, 7, 15, FORGED_EDGE[x % 2], 'iron');
  }
  // Stiff side boot-brush block mounted cleanly on right foot plate (x = 12..14, z = 14..16, y = 3..6)
  for (let y = 3; y <= 6; y++) {
    g.set(14, y, 15, TIMBER_BRUSH[y % 2], 'timber');
    g.set(13, y, 15, BRISTLE[y % 2], 'fur');
    if (y <= 5) {
      g.set(13, y, 14, BRISTLE[0], 'fur');
      g.set(13, y, 16, BRISTLE[1], 'fur');
    }
  }

  // 3. Low Ashlar Stone Lantern Bollard on right side flush at z = 0 (x = 32..43, z = 0..12, y = 0..27)
  // Plinth base (y = 0..2)
  for (let z = 0; z <= 12; z++) {
    for (let x = 32; x <= 43; x++) {
      for (let y = 0; y <= 2; y++) {
        const h = hash3(x, y, z, 61);
        g.set(x, y, z, y === 0 ? STONE_DARK[Math.floor(h * STONE_DARK.length)] : STONE_MID[0], y === 0 ? 'stone' : 'ashlar');
      }
    }
  }
  // Recessed ashlar bollard shaft (x = 33..42, z = 0..11, y = 3..10)
  for (let z = 0; z <= 11; z++) {
    for (let x = 33; x <= 42; x++) {
      for (let y = 3; y <= 10; y++) {
        const onSide = x === 33 || x === 42;
        const onFront = z === 11;
        const isCorner = (x === 33 || x === 42) && (z === 0 || z === 11);
        const isRecess = !isCorner && (onFront || onSide) && y >= 5 && y <= 8 && x >= 35 && x <= 40 && z >= 2 && z <= 9;
        let c = onSide ? ashlarZY(x, y, z) : ashlarXY(x, y, z);
        if (isCorner) c = STONE_WORN[0];
        if (isRecess) c = STONE_DARK[1];
        // Iron anchor collar band around shaft at y = 9
        let mat = 'ashlar';
        if (y === 9 && (onFront || onSide || z === 0)) {
          c = IRON[0];
          mat = 'forged_metal';
        }
        g.set(x, y, z, c, mat);
      }
    }
  }
  // Overhanging chamfered cornice cap (x = 32..43, z = 0..12, y = 11..12)
  for (let z = 0; z <= 12; z++) {
    for (let x = 32; x <= 43; x++) {
      g.set(x, 11, z, STONE_MID[1], 'ashlar');
      const inset = x >= 33 && x <= 42 && z <= 11;
      if (inset) g.set(x, 12, z, STONE_WORN[0], 'ashlar');
    }
  }

  // Iron back-anchor wall strap connecting bollard lantern flush to z = 0 (y = 13..22)
  for (let y = 13; y <= 22; y++) {
    for (let x = 35; x <= 40; x++) {
      g.set(x, y, 0, IRON[y % 2], 'forged_metal');
    }
    if (y === 15 || y === 17 || y === 20) {
      for (let z = 1; z <= 2; z++) {
        g.set(37, y, z, IRON[0], 'forged_metal');
        g.set(38, y, z, IRON[0], 'forged_metal');
      }
    }
  }

  // 4. Forged Iron Lantern Cage & Warm Enclosed Glass Core (NO static open flame!)
  // Lantern floor plate y = 13 (x = 34..41, z = 2..9)
  for (let z = 2; z <= 9; z++) {
    for (let x = 34; x <= 41; x++) {
      g.set(x, 13, z, IRON[0], 'forged_metal');
    }
  }
  // Four corner wrought-iron cage posts (y = 14..21)
  for (const px of [34, 41]) {
    for (const pz of [2, 9]) {
      for (let y = 14; y <= 21; y++) {
        g.set(px, y, pz, IRON[y % 2], 'forged_metal');
      }
    }
  }
  // Mid cage cross-mullions at y = 17
  for (let x = 34; x <= 41; x++) {
    g.set(x, 17, 2, FORGED_EDGE[0], 'iron');
    g.set(x, 17, 9, FORGED_EDGE[0], 'iron');
  }
  for (let z = 2; z <= 9; z++) {
    g.set(34, 17, z, FORGED_EDGE[0], 'iron');
    g.set(41, 17, z, FORGED_EDGE[0], 'iron');
  }
  // Enclosed amber glass housing (x = 35..40, z = 3..8, y = 14..20)
  for (let y = 14; y <= 20; y++) {
    for (let z = 3; z <= 8; z++) {
      for (let x = 35; x <= 40; x++) {
        const isShell = x === 35 || x === 40 || z === 3 || z === 8 || y === 14 || y === 20;
        if (isShell) {
          g.set(x, y, z, GLASS_AMBER[Math.floor(hash3(x, y, z, 113) * GLASS_AMBER.length)], 'glass');
        } else {
          // Warm internal rune-lit lantern core (enclosed inside glass — zero open flame)
          const inner = x >= 37 && x <= 38 && z >= 5 && z <= 6 && y >= 16 && y <= 18;
          g.set(x, y, z, inner ? CORE_GLOW[1] : CORE_GLOW[0], 'emissive_rune');
        }
      }
    }
  }

  // 5. Stepped pyramidal slate/iron hood (y = 22..26) + brass finial knob (y = 27)
  for (let step = 0; step <= 4; step++) {
    const y = 22 + step;
    const x0 = 33 + step;
    const x1 = 42 - step;
    const z0 = Math.max(0, 1 + step);
    const z1 = 10 - step;
    if (x0 > x1 || z0 > z1) continue;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
        g.set(x, y, z, isEdge ? SLATE_HOOD[0] : SLATE_HOOD[1], 'tile');
      }
    }
  }
  // Turned brass finial knob atop hood
  g.set(37, 26, 5, BRASS[0], 'brass');
  g.set(38, 26, 5, BRASS[0], 'brass');
  g.set(37, 27, 5, BRASS[1], 'brass');
  g.set(38, 27, 5, BRASS[2], 'brass');

  // Low wrought-iron handrail scroll connecting bollard side down to step top (x = 30..32, z = 6..7, y = 5..11)
  for (let y = 5; y <= 11; y++) {
    g.set(31, y, 6, IRON[0], 'forged_metal');
  }
  g.set(32, 11, 6, IRON[1], 'forged_metal');
  g.set(31, 11, 5, BRASS[0], 'brass');

  return finish(assetId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(id, ctx);
}

export default build;
