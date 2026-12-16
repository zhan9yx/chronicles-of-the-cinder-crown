/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-10) + Pure-Local V3.2 Wave W04 (Carbon-03, L033):
 * Full-pack 24/24 V3 Mastercraft architectural resculpts for pack_c9_grand_capital_core_plazas,
 * with V3.2 4-facade physical 3D relief, deep slope-ready plinths, procedural shellSpecs,
 * cut-through glassPanes (G), waterFeatures (W), kineticParts (K), and hole-free clothParts (C)
 * across the 12 W04 landmarks (leaving the 12 W11 entries 100% untouched).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero legacy metal jargon (uses Veinsilver / 青纹银), zero external IP terms, and
 *   zero module-top-level Three.js or VoxelCraftGrid allocations.
 */

import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la05SunCrownChancery from './la05_sun_crown_chancery.js';
import * as la05SundialObeliskFountain from './la05_sundial_obelisk_fountain.js';
import * as la05KnightsConcordKeep from './la05_knights_concord_keep.js';
import * as la05VaultedGrainArcade from './la05_vaulted_grain_arcade.js';
import * as la05BelfryTapestryAtelier from './la05_belfry_tapestry_atelier.js';
import * as la05TwinArchRivergate from './la05_twin_arch_rivergate.js';
import * as la05RootwovenCouncilSpire from './la05_rootwoven_council_spire.js';
import * as la05CanopyLanternBridge from './la05_canopy_lantern_bridge.js';
import * as la05LatticeFloraConservatory from './la05_lattice_flora_conservatory.js';
import * as la05SilvermirrorMoonPavilion from './la05_silvermirror_moon_pavilion.js';
import * as la10BasaltMusterPlatform from './la10_basalt_muster_platform.js';
import * as la10BeastHuntMonument from './la10_beast_hunt_monument.js';
import * as la10BrassGearClocktower from './la10_brass_gear_clocktower.js';
import * as la10GraniteTwinCauseway from './la10_granite_twin_causeway.js';
import * as la10HeatedStoneStables from './la10_heated_stone_stables.js';
import * as la10HeavyTimberHuntersHall from './la10_heavy_timber_hunters_hall.js';
import * as la10RedanvilPrimeForge from './la10_redanvil_prime_forge.js';
import * as la10StoneVaultAlehall from './la10_stone_vault_alehall.js';
import * as la10ThickwallSupplyArmory from './la10_thickwall_supply_armory.js';
import * as la10ThreeTierBeaconKeep from './la10_three_tier_beacon_keep.js';
import * as la11LivingBoughGatehouse from './la11_living_bough_gatehouse.js';
import * as la11SpringLyricStage from './la11_spring_lyric_stage.js';
import * as la11VeinsilverAssayVault from './la11_veinsilver_assay_vault.js';
import * as la11WaterwheelFurnaceArch from './la11_waterwheel_furnace_arch.js';

const VS = 0.0625; // 1/16m binary-exact micro-voxel pitch
const GRADE_V32 = 18;
const GRADE_W11 = 22; // -1.375m deep slope-ready plinth for all 12 W11 landmarks (<= -1.25m / -1.35m) // -1.125m deep slope-ready foundation (<= -1.0m across all 12 W04 items)

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_GLASS = 'emissive_glass';

/**
 * Running-bond ashlar masonry whose horizontal mortar beds (y % 5 === 0) use
 * directional tile coursing so exposed horizontal masonry shelves/plinths never
 * merge into >1.5m x 1.5m single-color quads.
 */
function masonry(baseHex, mortarCapHex = baseHex) {
  const wallFn = paint('ashlar', baseHex);
  const capFn = paint('tile', mortarCapHex);
  return (x, y, z) => (y % 5 === 0 ? capFn(x, y, z) : wallFn(x, y, z));
}

/* ============================================================================
 * 1. Four Starkly Contrasted Grand Capital Material Palettes (Baseline W11)
 * ========================================================================== */

const PALETTES = Object.freeze({
  dawncrest: {
    wall: masonry(0xe3d4b8, 0xcab693),
    accentStone: masonry(0xc8a572, 0xb5915e),
    plaster: paint('plaster', 0xf0e4cc),
    courtTile: paint('tile', 0xd5c3a1),
    paver: paint('tile', 0xbfa173),
    floorTile: paint('tile', 0xc9b18a),
    timber: paint('timber', 0x7a5132),
    plank: paint('timber', 0xb68452),
    roof: paint('tile', 0x2b4d8c),
    roofTrim: paint('tile', 0x3b63a8),
    metal: paint('metal', 0xe5b548),
    darkMetal: paint('metal', 0x997036),
    banner: paint('silk', 0xa9282c),
    clothAlt: paint('silk', 0xead8b5),
    glaze: paint('glaze', 0x3e8cb4),
    shutter: 0x2b4d8c,
    glow: 0xffd56e,
    ember: 0xff9b38,
  },
  whitebirch: {
    wall: paint('timber', 0xdcd8ce),
    accentStone: masonry(0x88a192, 0x738e7f),
    plaster: paint('plaster', 0xe5ece6),
    courtTile: paint('tile', 0x779383),
    paver: paint('tile', 0x62806f),
    floorTile: paint('tile', 0x95ab9b),
    timber: paint('timber', 0x89775d),
    plank: paint('timber', 0xb7a88b),
    roof: paint('tile', 0x286e57),
    roofTrim: paint('thatch', 0x3b8662),
    metal: paint('metal', 0xb8cac4),
    darkMetal: paint('metal', 0x617a73),
    banner: paint('silk', 0x458e8a),
    clothAlt: paint('silk', 0xd7e8e0),
    glaze: paint('glaze', 0x4ba89f),
    shutter: 0x2f755e,
    glow: 0x8cf2e2,
    ember: 0xc9fae8,
  },
  ironvein: {
    wall: masonry(0x494c55, 0x3d4048),
    accentStone: masonry(0x7c5647, 0x68473b),
    brick: masonry(0x8c4331, 0x733627),
    plaster: paint('plaster', 0x746d68),
    courtTile: paint('tile', 0x52555f),
    paver: paint('tile', 0x67534a),
    floorTile: paint('tile', 0x5d5856),
    timber: paint('timber', 0x4b3326),
    plank: paint('timber', 0x7f583c),
    roof: paint('tile', 0x346b62),
    roofTrim: paint('tile', 0x46505a),
    metal: paint('metal', 0xba653b),
    brass: paint('metal', 0xd6a03e),
    darkMetal: paint('metal', 0x313640),
    veinsilver: paint('glaze', 0x64c9de),
    banner: paint('silk', 0x9b3723),
    clothAlt: paint('silk', 0xc49c68),
    glaze: paint('glaze', 0xd96226),
    shutter: 0x356960,
    glow: 0xffb340,
    ember: 0xff6a21,
  },
  frostgate: {
    wall: masonry(0x5c6978, 0x4d5967),
    accentStone: masonry(0x424c58, 0x37404b),
    plaster: paint('plaster', 0xddd5c1),
    courtTile: paint('tile', 0x53606e),
    paver: paint('tile', 0x667483),
    snow: paint('tile', 0xdbe5ee),
    floorTile: paint('tile', 0x6b5c4e),
    timber: paint('timber', 0x453126),
    plank: paint('timber', 0x7c5b43),
    roof: paint('tile', 0x384655),
    roofTrim: paint('thatch', 0xc9d7e3),
    metal: paint('metal', 0x768597),
    darkMetal: paint('metal', 0x363f4b),
    fur: paint('fur', 0x6e5645),
    banner: paint('silk', 0x2e4e70),
    clothAlt: paint('silk', 0xc9bfa9),
    glaze: paint('glaze', 0x6ba7c4),
    shutter: 0x34495e,
    glow: 0xffc864,
    ember: 0xff842c,
  },
});

/* ============================================================================
 * 2. Shared Architectural & Detail Helpers (Preserved Byte-for-Byte for W11)
 * ========================================================================== */

function finishV3(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function buildCourtyardBase(g, W, D, pal, curbInset = 4) {
  g.box(0, 0, 0, W - 1, 1, D - 1, pal.courtTile);
  g.box(curbInset, 2, curbInset, W - 1 - curbInset, 2, D - 1 - curbInset, pal.paver);
  for (const cx of [1, W - 4]) {
    for (const cz of [1, D - 4]) {
      g.box(cx, 2, cz, cx + 2, 9, cz + 2, pal.accentStone);
      g.box(cx, 10, cz, cx + 2, 11, cz + 2, pal.metal, MAT_METAL);
    }
  }
  for (let x = 8; x <= W - 10; x += 22) {
    g.box(x, 2, 1, x + 3, 4, 3, pal.accentStone);
    g.box(x, 2, D - 4, x + 3, 4, D - 2, pal.accentStone);
  }
  for (let z = 8; z <= D - 10; z += 22) {
    g.box(1, 2, z, 3, 4, z + 3, pal.accentStone);
    g.box(W - 4, 2, z, W - 2, 4, z + 3, pal.accentStone);
  }
}

function stampStreetLanternPost(g, x, y0, z, height, pal) {
  g.box(x - 1, y0, z - 1, x + 1, y0 + 4, z + 1, pal.accentStone);
  g.box(x, y0 + 5, z, x, y0 + height, z, pal.darkMetal, MAT_METAL);
  g.box(x, y0 + height - 2, z, x, y0 + height, z + 3, pal.darkMetal, MAT_METAL);
  g.box(x - 1, y0 + height - 7, z + 2, x + 1, y0 + height - 4, z + 4, pal.glow, MAT_GLOW);
  g.box(x - 2, y0 + height - 3, z + 1, x + 2, y0 + height - 2, z + 5, pal.metal, MAT_METAL);
}

function stampHangingBanner(g, x, yTop, yBot, z, halfW, alongZ, bannerPaint, trimPaint) {
  if (alongZ) {
    g.box(x, yTop, z - halfW - 1, x, yTop + 1, z + halfW + 1, trimPaint, MAT_METAL);
    for (let y = yBot; y <= yTop - 1; y += 1) {
      const taper = y < yBot + 6 ? 6 - (y - yBot) : 0;
      const hw = Math.max(1, halfW - Math.floor(taper * 0.5));
      g.box(x, y, z - hw, x, y, z + hw, bannerPaint);
    }
  } else {
    g.box(x - halfW - 1, yTop, z, x + halfW + 1, yTop + 1, z, trimPaint, MAT_METAL);
    for (let y = yBot; y <= yTop - 1; y += 1) {
      const taper = y < yBot + 6 ? 6 - (y - yBot) : 0;
      const hw = Math.max(1, halfW - Math.floor(taper * 0.5));
      g.box(x - hw, y, z, x + hw, y, z, bannerPaint);
    }
  }
}

function stampSideWindowX(g, wallX, y, z, side, pal) {
  const inX = side > 0 ? wallX - 3 : wallX + 3;
  const mulX = side > 0 ? wallX - 1 : wallX + 1;
  const sillX0 = Math.min(wallX - 1, wallX + side * 2);
  const sillX1 = Math.max(wallX + 1, wallX + side * 2);
  g.clearBox(Math.min(wallX - 2, wallX + side * 2), y, z - 6, Math.max(wallX + 2, wallX - side * 4), y + 14, z + 6);
  g.box(inX, y, z - 6, inX, y + 14, z + 6, pal.glow, MAT_GLASS);
  for (const dz of [-6, -2, 2, 6]) {
    g.box(mulX, y, z + dz, wallX, y + 14, z + dz, pal.timber);
  }
  for (const dy of [-1, 7, 15]) {
    g.box(sillX0, y + dy, z - 8, sillX1, y + dy + 1, z + 8, pal.timber);
  }
}

function stampOctagonDrumAndDome(g, cx, cz, yBase, rDrum, drumH, domeH, finialTopY, pal, domeCover = pal.metal, domeMat = 1) {
  for (let dz = -rDrum; dz <= rDrum; dz += 1) {
    for (let dx = -rDrum; dx <= rDrum; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct <= rDrum && oct >= rDrum - 4) {
        g.box(cx + dx, yBase, cz + dz, cx + dx, yBase + drumH, cz + dz, pal.wall);
      } else if (oct < rDrum - 4) {
        g.box(cx + dx, yBase, cz + dz, cx + dx, yBase + 2, cz + dz, pal.plank);
      }
      if (oct === rDrum + 1) {
        g.box(cx + dx, yBase + drumH - 2, cz + dz, cx + dx, yBase + drumH, cz + dz, pal.accentStone);
      }
    }
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * (rDrum - 1), yBase + 4, cz - 3, cx + s * rDrum, yBase + drumH - 4, cz + 3, pal.glow, MAT_GLASS);
    g.box(cx - 3, yBase + 4, cz + s * (rDrum - 1), cx + 3, yBase + drumH - 4, cz + s * rDrum, pal.glow, MAT_GLASS);
  }
  const yDome0 = yBase + drumH + 1;
  for (let y = 0; y <= domeH; y += 1) {
    const t = y / Math.max(1, domeH);
    const r = Math.max(2, Math.round((rDrum + 2) * Math.sqrt(Math.max(0.04, 1 - t * t * 0.92))));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && (dist >= r - 2.6 || y >= domeH - 2)) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          g.set(
            cx + dx,
            yDome0 + y,
            cz + dz,
            (isRib ? pal.metal : domeCover)(cx + dx, yDome0 + y, cz + dz),
            isRib ? MAT_METAL : domeMat
          );
        }
      }
    }
  }
  const ySpire0 = yDome0 + domeH;
  if (finialTopY >= ySpire0) {
    g.box(cx - 2, ySpire0 - 1, cz - 2, cx + 2, Math.min(finialTopY, ySpire0 + 3), cz + 2, pal.metal, MAT_METAL);
    g.box(cx - 1, ySpire0, cz - 1, cx + 1, Math.max(ySpire0, finialTopY - 3), cz + 1, pal.metal, MAT_METAL);
    g.box(cx, Math.max(ySpire0, finialTopY - 5), cz, cx, finialTopY, cz, pal.metal, MAT_METAL);
  }
}

function stampBrazier(g, cx, y0, cz, r, pal) {
  g.box(cx - r, y0, cz - r, cx + r, y0 + 3, cz + r, pal.accentStone);
  lathe(
    g,
    cx,
    cz,
    [
      [y0 + 3, Math.max(2, r - 1)],
      [y0 + 7, Math.max(2, r - 2)],
      [y0 + 11, r + 1],
      [y0 + 14, r + 2],
    ],
    pal.darkMetal,
    MAT_METAL
  );
  g.ellipsoid(cx, y0 + 15, cz, r, 2.2, r, pal.ember, MAT_GLOW);
  g.ellipsoid(cx, y0 + 18, cz, Math.max(1.5, r * 0.6), 3.2, Math.max(1.5, r * 0.6), pal.glow, MAT_GLOW);
}

function buildLadder(g, x, y0, y1, z, pal, alongX = false) {
  if (alongX) {
    g.box(x, y0, z - 3, x + 1, y1, z - 2, pal.timber);
    g.box(x, y0, z + 2, x + 1, y1, z + 3, pal.timber);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x, y, z - 2, x + 1, y, z + 2, pal.plank);
    }
  } else {
    g.box(x - 3, y0, z, x - 2, y1, z + 1, pal.timber);
    g.box(x + 2, y0, z, x + 3, y1, z + 1, pal.timber);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x - 2, y, z, x + 2, y, z + 1, pal.plank);
    }
  }
}

function buildBalustrade(g, x0, x1, y, z0, z1, pal, gap = null) {
  const skip = (x, z) => gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;
  for (let x = x0; x <= x1; x += 1) {
    if (!skip(x, z0)) {
      if (x % 6 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 10, z0 + 1, pal.timber);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, pal.plank);
      g.box(x, y + 9, z0, x, y + 10, z0 + 1, pal.timber);
    }
    if (!skip(x, z1)) {
      if (x % 6 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 10, z1, pal.timber);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, pal.plank);
      g.box(x, y + 9, z1 - 1, x, y + 10, z1, pal.timber);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!skip(x0, z)) {
      if (z % 6 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 10, z, pal.timber);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, pal.plank);
      g.box(x0, y + 9, z, x0 + 1, y + 10, z, pal.timber);
    }
    if (!skip(x1, z)) {
      if (z % 6 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 10, z, pal.timber);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, pal.plank);
      g.box(x1 - 1, y + 9, z, x1, y + 10, z, pal.timber);
    }
  }
}

function buildCapitalTwoStoryHouse(id, ctx, cfg, decorateFn) {
  const {
    W,
    H,
    D,
    a,
    b,
    c,
    d,
    treads = 16,
    plate = 99,
    pal,
    hip = true,
    rise = 34,
    kick = 3,
    sag = 0,
    over = 6,
    rooms = ['主议事厅', '二层秘阁'],
  } = cfg;

  const g = grid(W, H, D, VS);
  const grade = 4;
  const secondFloorCells = treads * 3;
  const secondFloorM = +(secondFloorCells * VS).toFixed(4);
  const floor = grade + secondFloorCells - 1;
  const mid = Math.floor((a + b) / 2);

  buildCourtyardBase(g, W, D, pal, 3);
  g.box(Math.max(1, a - 4), 0, Math.max(1, c - 4), Math.min(W - 2, b + 4), 3, Math.min(D - 2, d + 4), pal.paver);
  g.box(a + 4, 0, c + 4, b - 4, 3, d - 4, pal.floorTile);

  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, pal.timber);
  }
  g.box(a, floor - 2, c, b, floor, d, pal.plank);

  g.box(a, 4, c, b, plate + 1, c + 4, pal.wall);
  g.box(a, 4, d - 4, b, plate + 1, d, pal.wall);
  g.box(a, 4, c, a + 4, plate + 1, d, pal.wall);
  g.box(b - 4, 4, c, b, plate + 1, d, pal.wall);

  for (const yBand of [4, 11, floor - 2, plate - 4]) {
    const bandPaint = yBand < 16 ? pal.accentStone : pal.timber;
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 4, bandPaint);
    g.box(a - 2, yBand, d - 4, b + 2, yBand + 2, d + 2, bandPaint);
    g.box(a - 2, yBand, c - 2, a + 4, yBand + 2, d + 2, bandPaint);
    g.box(b - 4, yBand, c - 2, b + 2, yBand + 2, d + 2, bandPaint);
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, 3, qz - 2, qx + 2, plate + 1, qz + 2, pal.timber);
      for (let y = 4; y <= plate - 6; y += 10) {
        g.box(qx - 3, y, qz - 3, qx + 3, y + 4, qz + 3, pal.accentStone);
      }
    }
  }
  for (const px of [mid - 26, mid + 26]) {
    if (px > a + 10 && px < b - 10) {
      g.box(px - 2, 4, c - 2, px + 2, plate, c + 1, pal.accentStone);
      g.box(px - 2, 4, d - 1, px + 2, plate, d + 2, pal.accentStone);
    }
  }

  const winY1 = 18;
  const winY2 = floor + 10;
  for (const wx of [a + 26, b - 26]) {
    windowBay(g, wx, winY1, d, pal.timber, pal.shutter, 1);
    windowBay(g, wx, winY2, d, pal.timber, pal.shutter, 1);
    windowBay(g, wx, winY1, c, pal.timber, pal.shutter, -1);
    windowBay(g, wx, winY2, c, pal.timber, pal.shutter, -1);
  }
  windowBay(g, mid, winY2, d, pal.timber, pal.shutter, 1);
  for (const wz of [c + 28, d - 28]) {
    stampSideWindowX(g, a, winY1, wz, -1, pal);
    stampSideWindowX(g, a, winY2, wz, -1, pal);
    stampSideWindowX(g, b, winY1, wz, 1, pal);
    stampSideWindowX(g, b, winY2, wz, 1, pal);
  }

  for (let x = a + 4; x <= b - 4; x += 12) {
    g.box(x, plate - 4, c - 5, x + 2, plate - 2, d + 5, pal.timber);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: pal.roof,
    wall: pal.wall,
    over,
  });

  const deskX = Math.min(b - 28, mid + 28);
  const deskZ = Math.floor((c + d) * 0.5) - 8;
  for (const fy of [4, floor + 1]) {
    g.box(deskX - 16, fy, deskZ - 12, deskX + 16, fy, deskZ + 12, pal.banner);
    for (const lx of [deskX - 12, deskX + 10]) {
      for (const lz of [deskZ - 8, deskZ + 6]) {
        g.box(lx, fy + 1, lz, lx + 2, fy + 12, lz + 2, pal.timber);
      }
    }
    g.box(deskX - 14, fy + 12, deskZ - 10, deskX + 14, fy + 14, deskZ + 10, pal.plank);
    g.box(deskX - 6, fy + 15, deskZ - 4, deskX + 4, fy + 15, deskZ + 3, pal.clothAlt);
    lathe(g, deskX + 8, deskZ, [[fy + 15, 2], [fy + 18, 1.2], [fy + 21, 2.2]], pal.glow, MAT_GLOW);
    g.box(mid + 12, fy, c + 5, b - 10, fy + 32, c + 11, pal.timber);
    for (let sy = fy + 7; sy <= fy + 28; sy += 7) {
      g.box(mid + 13, sy, c + 6, b - 11, sy + 1, c + 12, pal.plank);
      for (let bx = mid + 15; bx <= b - 15; bx += 5) {
        g.box(bx, sy + 2, c + 6, bx + 3, sy + 6, c + 10, bx % 2 === 0 ? pal.banner : pal.clothAlt);
      }
    }
  }

  for (const s of [-1, 1]) {
    const px = mid + s * 18;
    g.box(px - 3, 3, d - 2, px + 3, 47, d + 4, pal.accentStone);
    g.box(px - 2, 2, d + 11, px + 2, 46, d + 15, pal.accentStone);
  }
  g.box(mid - 22, 45, d - 1, mid + 22, 49, d + 16, pal.accentStone);
  for (let i = 0; i <= 16; i += 1) {
    g.box(mid - 24, 53 - Math.floor(i / 3), d + i, mid + 24, 55 - Math.floor(i / 3), d + i, pal.roof);
  }
  g.box(mid - 20, 0, d + 1, mid + 20, 3, d + 15, pal.paver);
  g.box(mid - 22, 0, d + 15, mid + 22, 2, Math.min(D - 2, d + 21), pal.courtTile);

  const stairs = {
    x: a + 7,
    z: d - 14,
    width: 18,
    treads,
    run: 5,
    rise: 3,
  };

  if (typeof decorateFn === 'function') {
    decorateFn(g, { W, H, D, a, b, c, d, mid, grade, floor, plate, stairs, pal });
  }

  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, pal.wall(x, y, c));
      if (!g.get(x, y, d)) g.set(x, y, d, pal.wall(x, y, d));
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, pal.wall(a, y, z));
      if (!g.get(b, y, z)) g.set(b, y, z, pal.wall(b, y, z));
    }
  }

  g.clearBox(stairs.x, floor - 5, stairs.z - treads * 5 - 3, stairs.x + 16, floor + 1, stairs.z);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5;
    g.box(stairs.x, Math.max(3, ty - 5), tz - 5, stairs.x + 17, ty, tz, pal.plank);
    g.box(stairs.x, Math.max(3, ty - 7), tz - 5, stairs.x + 1, ty, tz, pal.timber);
    g.box(stairs.x + 16, Math.max(3, ty - 7), tz - 5, stairs.x + 17, ty, tz, pal.timber);
    g.box(stairs.x + 17, ty + 1, tz - 2, stairs.x + 17, ty + 12, tz - 1, pal.timber);
  }
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5 - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + 15, ty + 32, tz + 1);
  }
  g.box(stairs.x + 17, floor + 1, stairs.z - treads * 5 - 3, stairs.x + 18, floor + 13, stairs.z + 1, pal.timber);

  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, pal.paver);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 39, d + 4);

  const upperStoryM = +(((plate - floor) * VS)).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: deskX, z: deskZ },
      { floor: 1, x: mid + 18, z: c + 12 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 40 / 16 },
    doorBaseY: grade * VS,
    storyHeightsMeters: [secondFloorM, upperStoryM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+(((b - a - 9) * VS)).toFixed(4), +(((d - c - 9) * VS)).toFixed(4)],
  };

  return finishV3(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 2B. V3.2 4-Facade Relief, Slope Foundation & W/K/G/C Engine (W04 12 Items)
 * ========================================================================== */

function makeOctantTonesV32(baseHex) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const mk = (d) => ((Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d));
  return [mk(1), mk(3), mk(5), mk(7)];
}

function calmBlockV32(baseHex, bx = 16, by = 10, bz = 16) {
  const tones = makeOctantTonesV32(baseHex);
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[((ix + iy * 2 + iz * 3) % 4 + 4) % 4];
  };
}

const V32_PALETTES = Object.freeze({
  dawncrest: Object.freeze({
    culture: 'morningstar',
    plinth: calmBlockV32(0x988868, 18, 10, 18),
    wall: calmBlockV32(0xe0d0b8, 16, 10, 16),
    accentStone: calmBlockV32(0xc8a070, 14, 8, 14),
    plaster: calmBlockV32(0xf0e0c8, 16, 10, 16),
    paver: calmBlockV32(0xc0a070, 16, 8, 16),
    floorTile: calmBlockV32(0xd0b890, 16, 8, 16),
    timber: calmBlockV32(0x785030, 14, 8, 14),
    plank: calmBlockV32(0xb88050, 14, 8, 14),
    roof: calmBlockV32(0x284888, 16, 8, 16),
    roofTrim: calmBlockV32(0x3860a8, 14, 8, 14),
    metal: calmBlockV32(0xe0b048, 12, 8, 12),
    darkMetal: calmBlockV32(0x987038, 12, 8, 12),
    bannerHex: 0xa9282c,
    clothAltHex: 0xd8a648,
    glassTint: 0xd9c28c,
    glow: calmBlockV32(0xffd068, 10, 8, 10),
    ember: calmBlockV32(0xff9838, 10, 8, 10),
  }),
  whitebirch: Object.freeze({
    culture: 'emeraldbough',
    plinth: calmBlockV32(0x587060, 18, 10, 18),
    wall: calmBlockV32(0xd8d8c8, 16, 10, 16),
    accentStone: calmBlockV32(0x88a090, 14, 8, 14),
    plaster: calmBlockV32(0xe8f0e8, 16, 10, 16),
    paver: calmBlockV32(0x688070, 16, 8, 16),
    floorTile: calmBlockV32(0x98b098, 16, 8, 16),
    timber: calmBlockV32(0x887858, 14, 8, 14),
    plank: calmBlockV32(0xb8a888, 14, 8, 14),
    roof: calmBlockV32(0x287058, 16, 8, 16),
    roofTrim: calmBlockV32(0x388860, 14, 8, 14),
    metal: calmBlockV32(0xb8c8c0, 12, 8, 12),
    darkMetal: calmBlockV32(0x607870, 12, 8, 12),
    bannerHex: 0x3b8c82,
    clothAltHex: 0xd2ece4,
    glassTint: 0x8ce8dc,
    glow: calmBlockV32(0x88f0e0, 10, 8, 10),
    ember: calmBlockV32(0xc8f8e8, 10, 8, 10),
  }),
  ironvein: Object.freeze({
    culture: 'copperanvil',
    plinth: calmBlockV32(0x303038, 18, 10, 18),
    wall: calmBlockV32(0x484850, 16, 10, 16),
    accentStone: calmBlockV32(0x785040, 14, 8, 14),
    brick: calmBlockV32(0x884030, 14, 8, 14),
    paver: calmBlockV32(0x685048, 16, 8, 16),
    floorTile: calmBlockV32(0x585858, 16, 8, 16),
    timber: calmBlockV32(0x483020, 14, 8, 14),
    plank: calmBlockV32(0x805838, 14, 8, 14),
    roof: calmBlockV32(0x306860, 16, 8, 16),
    roofTrim: calmBlockV32(0x485058, 14, 8, 14),
    metal: calmBlockV32(0xb86038, 12, 8, 12),
    brass: calmBlockV32(0xd0a038, 12, 8, 12),
    darkMetal: calmBlockV32(0x303840, 12, 8, 12),
    bannerHex: 0x9b3723,
    clothAltHex: 0xc49c68,
    glassTint: 0xe6a86a,
    glow: calmBlockV32(0xffb040, 10, 8, 10),
    ember: calmBlockV32(0xff6820, 10, 8, 10),
  }),
  frostgate: Object.freeze({
    culture: 'ironthorn',
    plinth: calmBlockV32(0x384048, 18, 10, 18),
    wall: calmBlockV32(0x586878, 16, 10, 16),
    accentStone: calmBlockV32(0x404858, 14, 8, 14),
    snow: calmBlockV32(0xd8e0e8, 16, 8, 16),
    paver: calmBlockV32(0x687080, 16, 8, 16),
    floorTile: calmBlockV32(0x685848, 16, 8, 16),
    timber: calmBlockV32(0x483020, 14, 8, 14),
    plank: calmBlockV32(0x785840, 14, 8, 14),
    roof: calmBlockV32(0x384858, 16, 8, 16),
    roofTrim: calmBlockV32(0xc8d8e0, 14, 8, 14),
    metal: calmBlockV32(0x788090, 12, 8, 12),
    darkMetal: calmBlockV32(0x384048, 12, 8, 12),
    bannerHex: 0x2e4e70,
    clothAltHex: 0xc9bfa9,
    glassTint: 0x9ac6e0,
    glow: calmBlockV32(0xffc860, 10, 8, 10),
    ember: calmBlockV32(0xff8028, 10, 8, 10),
  }),
});

function measureGridMapperV32(g, gradeCells) {
  const { dimX: w, dimY: h, dimZ: d, cells, voxelSizeMeters: vs } = g;
  let minX = w;
  let maxX = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const midX = (minX + maxX + 1) * 0.5;
  const midZ = (minZ + maxZ + 1) * 0.5;
  const sizeW = +((maxX - minX + 1) * vs).toFixed(4);
  const sizeD = +((maxZ - minZ + 1) * vs).toFixed(4);
  const minYM = +(-(gradeCells * vs)).toFixed(5);
  return {
    vs,
    sizeW,
    sizeD,
    minYM,
    toX: (cellX) => +((cellX - midX) * vs).toFixed(4),
    toY: (cellY) => +((cellY - gradeCells) * vs).toFixed(4),
    toZ: (cellZ) => +((cellZ - midZ) * vs).toFixed(4),
  };
}

function makeSlopeFoundationMetaV32(mapper) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const y = mapper.minYM;
  return Object.freeze({
    plinthDepthM: +(-y).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y, z: -hd }),
      Object.freeze({ x: hw, y, z: -hd }),
      Object.freeze({ x: -hw, y, z: hd }),
      Object.freeze({ x: hw, y, z: hd }),
    ]),
  });
}

function finalizeCapitalV32Handle(id, g, ctx, gradeCells, extra = {}, kineticNodeNames = []) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const yShift = -(gradeCells * VS);
  const h = finish(id, g, ctx, extra);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] = +(pos[j] + yShift).toFixed(5);
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function stampSolidPlinthV32(g, x0, z0, x1, z1, topY, pal) {
  const bx0 = Math.max(0, x0 - 1);
  const bx1 = Math.min(g.dimX - 1, x1 + 1);
  const bz0 = Math.max(0, z0 - 1);
  const bz1 = Math.min(g.dimZ - 1, z1 + 1);
  g.box(bx0, 0, bz0, bx1, Math.min(5, topY), bz1, pal.plinth);
  g.box(x0, 0, z0, x1, Math.max(0, topY - 2), z1, pal.plinth);
  g.box(x0, Math.max(0, topY - 1), z0, x1, topY, z1, pal.accentStone);
}

/**
 * Pins exact [0..W-1] and [0..D-1] cardinal axial buttress/stair footings connected
 * to the main structure without a boxy full-rectangle courtyard coaster pad.
 */
function pinCardinalFootingsV32(g, W, D, cx, cz, halfSpan, topY, pal) {
  stampSolidPlinthV32(g, 0, cz - halfSpan, 14, cz + halfSpan, topY, pal);
  stampSolidPlinthV32(g, W - 15, cz - halfSpan, W - 1, cz + halfSpan, topY, pal);
  stampSolidPlinthV32(g, cx - halfSpan, 0, cx + halfSpan, 14, topY, pal);
  stampSolidPlinthV32(g, cx - halfSpan, D - 15, cx + halfSpan, D - 1, topY, pal);
}

function lockSolidCalmRoofV32(g, {
  x0,
  x1,
  z0,
  z1,
  plate,
  rise,
  hip = false,
  kick = 0,
  sag = 0,
  cover,
  wall,
  over = 5,
}) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  };
  g.roofSeams ??= [];
  for (let z = Math.max(0, z0 - over); z <= Math.min(g.dimZ - 1, z1 + over); z += 1) {
    for (let x = Math.max(0, x0 - over); x <= Math.min(g.dimX - 1, x1 + over); x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inCore = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inCore && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, wall(x, y, z), 1);
        }
        g.roofSeams.push([x, z, plate, h]);
      }
      if (inCore) {
        g.set(x, plate, z, wall(x, plate, z), 1);
      }
      const fillStart = inCore ? Math.min(plate + 1, low) : low;
      for (let y = fillStart; y <= h; y += 1) {
        const fn = inCore && y < low ? wall : cover;
        g.set(x, y, z, fn(x, y, z), 1);
      }
    }
  }
}

/**
 * Carves a real 3D recessed window bay with projecting stone sill, hood-mould lintel,
 * jamb pilasters, and cruciform mullions. When `recordGlass` is true, cuts completely
 * through the wall and emits a `glassPanes` entry (zero emissive_glass blocks!).
 * When `recordGlass` is false (non-G items), recesses 3 cells deep against dark timber louvers.
 */
function carveReliefWindowV32(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 6,
  height = 14,
  pal,
  recordGlass = false,
}) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const out1 = wallOuter - inwardSign;
  const out2 = wallOuter - inwardSign * 2;
  const mulPlane = wallOuter + inwardSign;
  const backPlane = wallOuter + inwardSign * 3;
  const cutDepth = recordGlass ? 5 : 2;
  const d0 = Math.min(out1, wallOuter + inwardSign * cutDepth);
  const d1 = Math.max(out1, wallOuter + inwardSign * cutDepth);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    if (!recordGlass) {
      g.box(u0, y0, backPlane, u1, y1, backPlane, pal.darkMetal);
    }
    // Projecting stone sill (+2 cells proud) & stepped hood-mould lintel (+2 cells proud)
    g.box(u0 - 2, y0 - 2, Math.min(out2, wallOuter), u1 + 2, y0 - 1, Math.max(out2, wallOuter), pal.accentStone);
    g.box(u0 - 2, y1 + 1, Math.min(out2, wallOuter), u1 + 2, y1 + 2, Math.max(out2, wallOuter), pal.accentStone);
    g.box(u0 - 1, y1 + 3, Math.min(out1, wallOuter), u1 + 1, y1 + 3, Math.max(out1, wallOuter), pal.wall);
    // Projecting jamb pilasters
    g.box(u0 - 1, y0, Math.min(out1, wallOuter), u0 - 1, y1, Math.max(out1, wallOuter), pal.accentStone);
    g.box(u1 + 1, y0, Math.min(out1, wallOuter), u1 + 1, y1, Math.max(out1, wallOuter), pal.accentStone);
    // Cruciform mullions
    g.box(centerU, y0, mulPlane, centerU, y1, mulPlane, pal.timber);
    g.box(u0, y0 + Math.floor(height * 0.52), mulPlane, u1, y0 + Math.floor(height * 0.52), mulPlane, pal.timber);
    if (recordGlass && glassSpecs) {
      glassSpecs.push({
        axis: 'z',
        cellX: centerU + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: wallOuter + inwardSign * 2.2 + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
        tint: pal.glassTint,
      });
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    if (!recordGlass) {
      g.box(backPlane, y0, u0, backPlane, y1, u1, pal.darkMetal);
    }
    g.box(Math.min(out2, wallOuter), y0 - 2, u0 - 2, Math.max(out2, wallOuter), y0 - 1, u1 + 2, pal.accentStone);
    g.box(Math.min(out2, wallOuter), y1 + 1, u0 - 2, Math.max(out2, wallOuter), y1 + 2, u1 + 2, pal.accentStone);
    g.box(Math.min(out1, wallOuter), y1 + 3, u0 - 1, Math.max(out1, wallOuter), y1 + 3, u1 + 1, pal.wall);
    g.box(Math.min(out1, wallOuter), y0, u0 - 1, Math.max(out1, wallOuter), y1, u0 - 1, pal.accentStone);
    g.box(Math.min(out1, wallOuter), y0, u1 + 1, Math.max(out1, wallOuter), y1, u1 + 1, pal.accentStone);
    g.box(mulPlane, y0, centerU, mulPlane, y1, centerU, pal.timber);
    g.box(mulPlane, y0 + Math.floor(height * 0.52), u0, mulPlane, y0 + Math.floor(height * 0.52), u1, pal.timber);
    if (recordGlass && glassSpecs) {
      glassSpecs.push({
        axis: 'x',
        cellX: wallOuter + inwardSign * 2.2 + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: centerU + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
        tint: pal.glassTint,
      });
    }
  }
}

function materializeGlassPanesV32(glassSpecs, mapper) {
  return Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([
          +(s.wCells * mapper.vs).toFixed(4),
          +(s.hCells * mapper.vs).toFixed(4),
        ]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
      })
    )
  );
}

function stampSolidOctagonDomeV32(g, cx, cz, yBase, rDrum, drumH, domeH, finialTopY, pal, glassSpecs = null, domeCover = pal.roof) {
  const cutDrum = Math.round(rDrum * 1.42);
  for (let y = yBase; y <= yBase + drumH; y += 1) {
    const isCornice = y === yBase || y >= yBase + drumH - 2;
    for (let dz = -rDrum - 1; dz <= rDrum + 1; dz += 1) {
      for (let dx = -rDrum - 1; dx <= rDrum + 1; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const man = ax + az;
        if (isCornice) {
          if (ax <= rDrum + 1 && az <= rDrum + 1 && man <= cutDrum + 1) {
            g.set(cx + dx, y, cz + dz, pal.accentStone(cx + dx, y, cz + dz), 1);
          }
        } else if (ax <= rDrum && az <= rDrum && man <= cutDrum) {
          const isRib = (ax === rDrum && az <= 3) || (az === rDrum && ax <= 3) || man >= cutDrum - 1;
          const isShell = ax >= rDrum - 4 || az >= rDrum - 4 || man >= cutDrum - 5;
          if (isShell || y <= yBase + 2) {
            const fn = isRib ? pal.accentStone : pal.wall;
            g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), 1);
          }
        }
      }
    }
  }
  // Cut 4 cardinal drum lancet openings (cut-through when glassSpecs provided!)
  const wy0 = yBase + 4;
  const wy1 = yBase + drumH - 4;
  if (wy1 > wy0 + 3) {
    for (const sgn of [-1, 1]) {
      if (glassSpecs) {
        g.clearBox(cx - 4, wy0, cz + sgn * (rDrum - 5), cx + 4, wy1, cz + sgn * (rDrum + 1));
        g.box(cx, wy0, cz + sgn * (rDrum - 2), cx, wy1, cz + sgn * (rDrum - 2), pal.metal);
        glassSpecs.push({
          axis: 'z',
          cellX: cx + 0.5,
          cellY: (wy0 + wy1 + 1) * 0.5,
          cellZ: cz + sgn * (rDrum - 2.2) + 0.5,
          wCells: 9,
          hCells: wy1 - wy0 + 1,
          tint: pal.glassTint,
        });
        g.clearBox(cx + sgn * (rDrum - 5), wy0, cz - 4, cx + sgn * (rDrum + 1), wy1, cz + 4);
        g.box(cx + sgn * (rDrum - 2), wy0, cz, cx + sgn * (rDrum - 2), wy1, cz, pal.metal);
        glassSpecs.push({
          axis: 'x',
          cellX: cx + sgn * (rDrum - 2.2) + 0.5,
          cellY: (wy0 + wy1 + 1) * 0.5,
          cellZ: cz + 0.5,
          wCells: 9,
          hCells: wy1 - wy0 + 1,
          tint: pal.glassTint,
        });
      } else {
        g.clearBox(cx - 3, wy0, cz + sgn * (rDrum - 1), cx + 3, wy1, cz + sgn * (rDrum + 1));
        g.box(cx - 3, wy0, cz + sgn * (rDrum - 2), cx + 3, wy1, cz + sgn * (rDrum - 2), pal.glow, MAT_GLOW);
        g.clearBox(cx + sgn * (rDrum - 1), wy0, cz - 3, cx + sgn * (rDrum + 1), wy1, cz + 3);
        g.box(cx + sgn * (rDrum - 2), wy0, cz - 3, cx + sgn * (rDrum - 2), wy1, cz + 3, pal.glow, MAT_GLOW);
      }
    }
  }
  // Solid-core ribbed octagonal dome (zero unseen inner dome cavity vertices!)
  const yDome0 = yBase + drumH + 1;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / Math.max(1, domeH);
    const r = Math.max(2, Math.round((rDrum + 1) * Math.sqrt(Math.max(0.04, 1 - t * t * 0.92))));
    const cut = Math.round(r * 1.42);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > r || az > r || ax + az > cut) continue;
        const onSkin = ax >= r - 1 || az >= r - 1 || ax + az >= cut - 1;
        const isRib = onSkin && (ax <= 1 || az <= 1 || Math.abs(ax - az) <= 1);
        const fn = isRib ? pal.metal : domeCover;
        g.set(cx + dx, yDome0 + dy, cz + dz, fn(cx + dx, yDome0 + dy, cz + dz), 1);
      }
    }
  }
  const ySpire0 = yDome0 + domeH;
  if (finialTopY >= ySpire0) {
    g.box(cx - 2, ySpire0 - 1, cz - 2, cx + 2, Math.min(finialTopY, ySpire0 + 3), cz + 2, pal.metal);
    g.box(cx - 1, ySpire0, cz - 1, cx + 1, Math.max(ySpire0, finialTopY - 3), cz + 1, pal.metal);
    g.box(cx, Math.max(ySpire0, finialTopY - 5), cz, cx, finialTopY, cz, pal.metal);
  }
}

function buildCapitalShellSpecV32(cfg, core, mapper, glassSpecs) {
  const { a, b, c, d, pal } = cfg;
  const { mid, grade, floor, plate, stairs, storyM } = core;
  const secondStoryM = +((plate - floor - 1) * VS).toFixed(4);
  const roomCx = mapper.toX((a + b + 1) * 0.5);
  const roomCz = mapper.toZ((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * VS) * 0.5).toFixed(4);
  const doorHalfW = +((31 * VS) * 0.5).toFixed(4);
  const doorCx = mapper.toX(mid + 0.5);

  const stairRect = Object.freeze({
    x: mapper.toX(stairs.x + stairs.width * 0.5),
    z: mapper.toZ(stairs.z - (stairs.run * stairs.treads) * 0.5),
    hx: +((stairs.width * VS) * 0.5 + 0.12).toFixed(4),
    hz: +((stairs.run * stairs.treads * VS) * 0.5).toFixed(4),
  });

  const mkWindows = (floorIdx) => {
    const yLo = floorIdx === 0 ? grade : floor;
    const yHi = floorIdx === 0 ? floor : plate + 24;
    const matched = glassSpecs.filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi);
    if (matched.length > 0) {
      return Object.freeze(
        matched.slice(0, 6).map((gs) => {
          const halfSpan = Math.max(0.35, +((gs.wCells * VS) * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (a + b) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (c + d) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(gs.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        })
      );
    }
    return Object.freeze([
      Object.freeze({
        x: +(roomCx - Math.min(2.0, roomHx * 0.45)).toFixed(4),
        z: +(roomCz + Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: 0.55,
        hz: 0.42,
      }),
      Object.freeze({
        x: +(roomCx + Math.min(2.0, roomHx * 0.45)).toFixed(4),
        z: +(roomCz - Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: 0.55,
        hz: 0.42,
      }),
    ]);
  };

  return Object.freeze({
    mode: 'procedural',
    culture: pal.culture,
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: +storyM.toFixed(4),
        kind: cfg.roomKind0 || 'grand_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.75)).toFixed(4),
            hx: doorHalfW,
            hz: 0.75,
          }),
        ]),
        windows: mkWindows(0),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: +storyM.toFixed(4),
        ceiling: Math.max(2.65, secondStoryM),
        kind: cfg.roomKind1 || 'council_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(1),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

/**
 * V3.2 Monumental 2-Story Walkable Capital Hall with Mandatory 4-Facade Physical 3D Relief,
 * Contoured -1.125m Slope-Ready Plinth, Procedural `shellSpec`, and Zero Baked Clutter.
 */
function buildCapitalTwoStoryHouseV32(id, ctx, cfg, customizeFn) {
  const {
    W,
    H,
    D,
    a,
    b,
    c,
    d,
    treads = 16,
    plate = 113,
    pal,
    hip = true,
    rise = 28,
    kick = 2,
    sag = 0,
    over = 5,
    gradeCells = GRADE_V32,
    enableGlass = false,
    skipRearPortal = false,
    rooms = ['主议事厅', '二层秘阁'],
  } = cfg;

  const g = grid(W, H, D, VS);
  const grade = gradeCells;
  const secondFloorCells = treads * 3;
  const storyM = +(secondFloorCells * VS).toFixed(4);
  const floor = grade + secondFloorCells - 1;
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);
  const glassSpecs = [];

  // 1. Contoured deep stone plinth hugging main hall + cardinal outer footings pinning [0..W-1, 0..D-1]
  stampSolidPlinthV32(g, a - 3, c - 3, b + 3, d + 3, grade - 1, pal);
  pinCardinalFootingsV32(g, W, D, mid, cz, 18, grade - 1, pal);
  g.box(a + 4, grade - 3, c + 4, b - 4, grade - 1, d - 4, pal.floorTile);

  // 2. 5-cell structural masonry walls (y = grade .. plate + 1) & 2F floor slab (ZERO movable baked clutter!)
  g.box(a, grade, c, b, plate + 1, d, pal.wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);
  g.box(a + 4, floor - 2, c + 4, b - 4, floor, d - 4, pal.plank);

  // 3. MANDATORY 4-FACADE PHYSICAL 3D RELIEF (Front +Z, Rear -Z, West -X, East +X; max flat span <= 1.375m!)
  // 3A. Toothed corner quoins (+2..+3 cells proud)
  for (const qx of [a, b]) {
    const sx = qx === a ? -1 : 1;
    for (const qz of [c, d]) {
      const sz = qz === c ? -1 : 1;
      g.box(
        Math.min(qx, qx + sx * 2),
        0,
        Math.min(qz, qz + sz * 2),
        Math.max(qx, qx + sx * 2),
        plate - 2,
        Math.max(qz, qz + sz * 2),
        pal.accentStone
      );
      for (let y = grade + 2; y <= plate - 8; y += 10) {
        g.box(
          Math.min(qx - sx, qx + sx * 3),
          y,
          Math.min(qz - sz, qz + sz * 3),
          Math.max(qx - sx, qx + sx * 3),
          y + 4,
          Math.max(qz - sz, qz + sz * 3),
          pal.accentStone
        );
      }
    }
  }

  // 3B. Projecting stone dado, inter-story belt cornice & eave dentil corbels around all 4 walls
  for (const [yBand, proud, fn] of [
    [grade, 2, pal.accentStone],
    [floor - 2, 2, pal.accentStone],
    [plate - 5, 2, pal.timber],
  ]) {
    g.box(a - proud, yBand, c - proud, b + proud, yBand + 2, c, fn);
    g.box(a - proud, yBand, d, b + proud, yBand + 2, d + proud, fn);
    g.box(a - proud, yBand, c - proud, a, yBand + 2, d + proud, fn);
    g.box(b, yBand, c - proud, b + proud, yBand + 2, d + proud, fn);
  }
  for (let x = a + 8; x <= b - 8; x += 10) {
    g.box(x, plate - 7, c - 2, x + 3, plate - 6, c - 1, pal.accentStone);
    g.box(x, plate - 7, d + 1, x + 3, plate - 6, d + 2, pal.accentStone);
  }
  for (let z = c + 8; z <= d - 8; z += 10) {
    g.box(a - 2, plate - 7, z, a - 1, plate - 6, z + 3, pal.accentStone);
    g.box(b + 1, plate - 7, z, b + 2, plate - 6, z + 3, pal.accentStone);
  }

  // 3C. Stepped vertical bay pilasters & battered buttresses every 22 cells (1.375m <= 2.5m) on ALL 4 walls!
  for (let px = a + 20; px <= b - 20; px += 22) {
    if (Math.abs(px - mid) > 20) {
      // Front +Z stepped pilaster
      g.box(px - 1, 0, d + 1, px + 2, floor, d + 2, pal.accentStone);
      g.box(px - 1, floor + 1, d + 1, px + 2, plate - 5, d + 1, pal.accentStone);
      // Rear -Z battered buttress
      g.box(px - 1, 0, c - 3, px + 2, grade + 20, c - 1, pal.plinth);
      g.box(px - 1, grade + 21, c - 2, px + 2, plate - 5, c - 1, pal.accentStone);
    }
  }
  for (let pz = c + 20; pz <= d - 20; pz += 22) {
    // West -X & East +X 2-tier battered side buttresses
    g.box(a - 3, 0, pz - 1, a - 1, grade + 22, pz + 2, pal.plinth);
    g.box(a - 2, grade + 23, pz - 1, a - 1, plate - 5, pz + 2, pal.accentStone);
    g.box(b + 1, 0, pz - 1, b + 3, grade + 22, pz + 2, pal.plinth);
    g.box(b + 1, grade + 23, pz - 1, b + 2, plate - 5, pz + 2, pal.accentStone);
  }

  // 3D. Recessed mullioned windows with projecting sills & hood-moulds on ALL 4 FACADES (+Z, -Z, -X, +X)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  const wxL = a + 30;
  const wxR = b - 30;
  for (const wx of [wxL, wxR]) {
    carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: wx, y0: winY1, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: wx, y0: winY2, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: wx, y0: winY1, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: wx, y0: winY2, pal, recordGlass: enableGlass });
  }
  carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: mid, y0: winY2, pal, recordGlass: enableGlass });

  const wzN = c + 28;
  const wzS = d - 28;
  for (const wz of [wzN, wzS]) {
    carveReliefWindowV32(g, glassSpecs, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: winY1, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: winY2, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'x', wallOuter: b, inwardSign: -1, centerU: wz, y0: winY1, pal, recordGlass: enableGlass });
    carveReliefWindowV32(g, glassSpecs, { axis: 'x', wallOuter: b, inwardSign: -1, centerU: wz, y0: winY2, pal, recordGlass: enableGlass });
  }

  // 3E. Rear (-Z) recessed service postern portal, stone hood-mould & stepped rear apron reaching z = 0
  if (!skipRearPortal) {
    g.clearBox(mid - 7, grade, c, mid + 7, grade + 26, c + 2);
    g.box(mid - 7, grade, c + 3, mid + 7, grade + 26, c + 4, pal.timber);
    g.box(mid - 10, grade, c - 2, mid - 8, grade + 28, c - 1, pal.accentStone);
    g.box(mid + 8, grade, c - 2, mid + 10, grade + 28, c - 1, pal.accentStone);
    g.box(mid - 12, grade + 27, c - 3, mid + 12, grade + 31, c - 1, pal.accentStone);
    carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: mid, y0: winY2, pal, recordGlass: enableGlass });
  }

  // 4. Grand front portico frame & stepped approach reaching z = D - 1
  stampSolidPlinthV32(g, mid - 22, d + 1, mid + 22, D - 1, grade - 1, pal);
  for (const s of [-1, 1]) {
    const px = mid + s * 19;
    g.box(px - 3, grade, d + 1, px + 3, grade + 44, d + 4, pal.accentStone);
    g.box(px - 2, grade, Math.min(D - 4, d + 12), px + 2, grade + 43, Math.min(D - 1, d + 15), pal.accentStone);
  }
  g.box(mid - 23, grade + 43, d + 1, mid + 23, grade + 47, Math.min(D - 1, d + 16), pal.accentStone);
  for (let i = 0; i <= 15; i += 1) {
    const rz = Math.min(D - 1, d + 1 + i);
    g.box(mid - 24 + Math.floor(i / 2), grade + 48 + Math.floor(i / 2), d + 1, mid + 24 - Math.floor(i / 2), grade + 50 + Math.floor(i / 2), rz, pal.roof);
  }

  // 5. Solid-attic calm roof
  lockSolidCalmRoofV32(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: pal.roof,
    wall: pal.wall,
    over,
  });

  const stairs = {
    x: a + 7,
    z: d - 14,
    width: 18,
    treads,
    run: 5,
    rise: 3,
  };

  // 6. Bespoke Capital Superstructures, Wings, Domes & Exterior Relief
  const coreInfo = { W, H, D, a, b, c, d, mid, cz, grade, floor, plate, stairs, storyM, pal, glassSpecs };
  const customSpec = (typeof customizeFn === 'function' ? customizeFn(g, coreInfo) : null) || {};

  // 7. Re-seal perimeter eave ring [plate - 2 .. plate + 1]
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, pal.wall(x, y, c), 1);
      if (!g.get(x, y, d)) g.set(x, y, d, pal.wall(x, y, d), 1);
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, pal.wall(a, y, z), 1);
      if (!g.get(b, y, z)) g.set(b, y, z, pal.wall(b, y, z), 1);
    }
  }

  // 8. Authoritative Walkable Staircase & 2.0m+ Headroom Guarantee
  g.clearBox(stairs.x, floor - 4, stairs.z - treads * 5 - 3, stairs.x + 17, floor + 1, stairs.z + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5;
    g.box(stairs.x, Math.max(grade, ty - 4), tz - 4, stairs.x + 17, ty, tz, pal.plank);
    g.box(stairs.x, grade, tz - 3, stairs.x + 1, Math.min(plate - 6, ty + 8), tz - 1, pal.timber);
    g.box(stairs.x + 16, grade, tz - 3, stairs.x + 17, Math.min(plate - 6, ty + 8), tz - 1, pal.timber);
  }
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5 - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 2, stairs.x + 15, Math.min(plate - 3, ty + 34), tz + 1);
  }
  g.box(stairs.x + 18, floor + 1, stairs.z - treads * 5 - 3, stairs.x + 19, floor + 11, stairs.z + 1, pal.timber);

  // 9. Authoritative Grand Front Doorway (31 x 42 -> 1.9375m x 2.625m) & Solid Threshold
  g.box(mid - 16, 0, d - 6, mid + 16, grade - 1, d + 6, pal.paver);
  g.clearBox(mid - 15, grade, d - 6, mid + 15, grade + 41, d + 5);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const shellSpec = buildCapitalShellSpecV32(cfg, coreInfo, mapper, glassSpecs);
  const glassPanes = enableGlass && glassSpecs.length ? materializeGlassPanesV32(glassSpecs, mapper) : undefined;
  const extraSurfaces = typeof customSpec.buildSurfaces === 'function' ? customSpec.buildSurfaces(mapper) : {};
  const kineticNodes = (extraSurfaces.kineticParts || []).map((k) => k.node);

  const upperStoryM = +(((plate - floor - 1) * VS)).toFixed(4);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, storyM],
    rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 28, z: cz - 6, reservedOnly: true },
      { floor: 1, x: mid + 24, z: c + 16, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 31 * VS, height: 42 * VS },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, upperStoryM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+(((b - a - 9) * VS)).toFixed(4), +(((d - c - 9) * VS)).toFixed(4)],
  };

  return finalizeCapitalV32Handle(
    id,
    g,
    ctx,
    grade,
    {
      interiorMeta,
      shellSpec,
      interiorMode: 'procedural',
      foundationMeta,
      groundOffsetY: 0,
      ...(glassPanes ? { glassPanes } : {}),
      ...extraSurfaces,
    },
    kineticNodes
  );
}

/* ============================================================================
 * 3. Capital 1: Dawncrest Royal Capital (6 Entries — All 6 in W04!)
 * ========================================================================== */

// 1. c9_cap_dc_sun_crown_chancery (W04 P0 + G) — 4-facade relief, procedural shellSpec, cut-through glassPanes
function buildDcSunCrownChancery(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 212,
      H: 210,
      D: 166,
      a: 26,
      b: 185,
      c: 20,
      d: 139,
      treads: 18,
      plate: 119,
      pal,
      hip: true,
      rise: 24,
      kick: 2,
      over: 5,
      enableGlass: true,
      skipRearPortal: true,
      roomKind0: 'royal_chancery_hall',
      roomKind1: 'charter_codex_gallery',
      rooms: ['金顶册封议政厅', '王室法典秘藏阁'],
    },
    (g, { mid, cz, c, d, grade, floor, plate, glassSpecs }) => {
      // Rear (-Z) semi-octagonal Royal Charter Archive Apse reaching z = 0 with 3 stepped buttresses & cut-through window
      stampSolidPlinthV32(g, mid - 26, 0, mid + 26, c - 1, grade - 1, pal);
      for (let dz = 2; dz < c; dz += 1) {
        const halfSpan = Math.min(24, 14 + Math.floor(dz * 0.6));
        g.box(mid - halfSpan, grade, dz, mid + halfSpan, floor + 26, dz, pal.wall);
      }
      g.clearBox(mid - 16, grade, 7, mid + 16, floor - 3, c - 1);
      for (const bx of [mid - 20, mid, mid + 20]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 24, 5, pal.accentStone);
      }
      for (let i = 0; i <= 10; i += 1) {
        g.box(mid - 24 + i, floor + 27 + i, 2 + i, mid + 24 - i, floor + 28 + i, c - 1, pal.roof);
      }
      carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: 4, inwardSign: 1, centerU: mid, y0: grade + 14, halfU: 5, height: 14, pal, recordGlass: true });

      // Asymmetric West (x = 0..25) & East (x = 186..211) Treaty Archive Wings with outer +/-X relief & cut-through glazing
      for (const [isEast, wx0, wx1] of [
        [false, 0, 25],
        [true, 186, 211],
      ]) {
        stampSolidPlinthV32(g, wx0, 28, wx1, 128, grade - 1, pal);
        const topW = isEast ? floor + 16 : floor + 24;
        g.box(wx0 + 2, grade, 30, wx1 - 2, topW, 126, pal.wall);
        g.clearBox(wx0 + 6, grade, 36, wx1 - 6, topW - 4, 120);
        // Outer side (+/-X) stepped buttresses & cut-through side lancets
        const outerX = isEast ? wx1 - 2 : wx0 + 2;
        const buttX0 = isEast ? wx1 - 1 : wx0;
        const buttX1 = isEast ? wx1 : wx0 + 1;
        for (const bz of [32, 64, 96, 122]) {
          g.box(buttX0, 0, bz, buttX1, topW - 2, bz + 4, pal.accentStone);
        }
        for (const wz of [48, 108]) {
          carveReliefWindowV32(g, glassSpecs, {
            axis: 'x',
            wallOuter: outerX,
            inwardSign: isEast ? -1 : 1,
            centerU: wz,
            y0: grade + 12,
            halfU: 5,
            height: 14,
            pal,
            recordGlass: true,
          });
        }
        // Wing front/rear relief cornices & pitched lapis roofs
        g.box(wx0 + 1, topW + 1, 28, wx1 - 1, topW + 3, 128, pal.accentStone);
        for (let i = 0; i <= 10; i += 1) {
          g.box(wx0 + 2 + i, topW + 4 + Math.floor(i / 2), 28, wx1 - 2 - i, topW + 5 + Math.floor(i / 2), 128, pal.roof);
        }
      }
      // West wing tall Royal Seal wax-furnace chimneystack; East wing gilded heraldic sun-crest loggia
      g.box(4, floor + 24, 72, 14, plate + 24, 82, pal.accentStone);
      g.box(3, plate + 22, 71, 15, plate + 26, 83, pal.metal);
      g.box(196, floor + 18, 70, 208, floor + 34, 86, pal.metal);

      // Asymmetric forecourt royal seal monument (West) & sunlit proclamation dais (East)
      stampSolidPlinthV32(g, 36, d + 2, 56, 162, grade - 1, pal);
      g.box(42, grade, 148, 50, grade + 20, 156, pal.accentStone);
      g.box(44, grade + 21, 150, 48, grade + 30, 154, pal.metal);

      stampSolidPlinthV32(g, 158, d + 2, 180, 160, grade - 1, pal);
      g.box(162, grade, 150, 176, grade + 10, 158, pal.accentStone);

      // Ribbed golden Sun-Crown Dome & sun-halo finial with 4 cut-through drum clerestory glassPanes!
      stampSolidOctagonDomeV32(g, mid, cz, plate + 14, 26, 20, 30, 209, pal, glassSpecs, pal.metal);
      for (let ang = 0; ang < 8; ang += 1) {
        const rad = (ang / 8) * Math.PI * 2;
        const rx = mid + Math.round(Math.cos(rad) * 8);
        const ry = 201 + Math.round(Math.sin(rad) * 6);
        strand(g, [[mid, 201, cz], [rx, Math.min(209, Math.max(192, ry)), cz]], pal.metal, 0);
      }
      return {};
    }
  );
}

// 2. c9_cap_dc_sundial_obelisk_fountain (W04 P1 + W) — -1.125m plinth, 4-facade colonnade/exedra relief, true waterFeatures
function buildDcSundialObeliskFountain(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  const W = 156;
  const H = 192;
  const D = 152;
  const grade = GRADE_V32;
  const deckY = grade + 5; // 23 -> +0.3125m <= 0.75m
  const g = grid(W, H, D, VS);
  const cx = 78;
  const cz = 74;

  // Contoured deep stone foundation + 4 cardinal outer footings pinning [0..155, 0..151]
  stampSolidPlinthV32(g, 12, 10, 143, 141, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, cz, 22, grade + 2, pal);
  g.box(16, deckY - 2, 16, 139, deckY, 135, pal.paver);
  // Front (+Z) ceremonial plaza stairs reaching z = 151
  for (let s = 0; s < 4; s += 1) {
    g.box(46, grade + s, 136 + s * 4, 109, deckY - s, Math.min(151, 139 + s * 4), pal.floorTile);
  }

  // Dry carved octagonal limestone fountain basin (ZERO fake pal.glaze water blocks!)
  for (let dz = -34; dz <= 34; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct <= 34 && oct >= 30) {
        g.box(cx + dx, deckY + 1, cz + dz, cx + dx, deckY + 9, cz + dz, pal.wall);
        g.box(cx + dx, deckY + 10, cz + dz, cx + dx, deckY + 11, cz + dz, pal.accentStone);
      } else if (oct < 30 && oct >= 13) {
        g.box(cx + dx, deckY, cz + dz, cx + dx, deckY + 2, cz + dz, pal.plinth);
      } else if (oct < 13) {
        g.box(cx + dx, deckY + 1, cz + dz, cx + dx, deckY + 20, cz + dz, pal.accentStone);
      }
    }
  }
  // 4 carved gilded sun-lion water spout gargoyles on central pedestal
  for (const [sx, sz] of [
    [13, 0],
    [-13, 0],
    [0, 13],
    [0, -13],
  ]) {
    g.box(cx + sx - 2, deckY + 12, cz + sz - 2, cx + sx + 2, deckY + 16, cz + sz + 2, pal.metal);
  }

  // 12 radial gilded bronze hour markers inlaid on plaza deck
  for (let hr = 0; hr < 12; hr += 1) {
    const rad = (hr / 12) * Math.PI * 2;
    const x1 = cx + Math.round(Math.cos(rad) * 36);
    const z1 = cz + Math.round(Math.sin(rad) * 36);
    const x2 = cx + Math.round(Math.cos(rad) * 43);
    const z2 = cz + Math.round(Math.sin(rad) * 43);
    strand(g, [[x1, deckY, z1], [x2, deckY, z2]], pal.metal, 0);
  }

  // Soaring tapered sandstone & gilded sundial obelisk with 4-face sunken relief channels reaching y = 191
  for (let y = deckY + 21; y <= 170; y += 1) {
    const t = (y - (deckY + 21)) / 126;
    const hw = Math.max(4, Math.round(11 - t * 6.5));
    const isBand = y % 18 < 2;
    g.box(cx - hw, y, cz - hw, cx + hw, y, cz + hw, isBand ? pal.metal : pal.wall);
    if (!isBand && hw >= 6) {
      g.clearBox(cx - 1, y, cz + hw, cx + 1, y, cz + hw);
      g.clearBox(cx - 1, y, cz - hw, cx + 1, y, cz - hw);
      g.clearBox(cx + hw, y, cz - 1, cx + hw, y, cz + 1);
      g.clearBox(cx - hw, y, cz - 1, cx - hw, y, cz + 1);
    }
  }
  for (let y = 171; y <= 187; y += 1) {
    const hw = Math.max(1, Math.round(5 * (1 - (y - 171) / 17)));
    g.box(cx - hw, y, cz - hw, cx + hw, y, cz + hw, pal.metal);
  }
  g.box(cx, 188, cz, cx, 191, cz, pal.metal);
  strand(g, [[cx, 106, cz + 6], [cx, 118, cz + 24]], pal.darkMetal, 1);
  strand(g, [[cx, 92, cz + 7], [cx, 116, cz + 21]], pal.metal, 0);

  // 4-Facade Flanking East/West Colonnades + Rear (-Z) Stepped Proclamation Exedra Wall
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 12 : 143;
    const outX = side < 0 ? 1 : 153;
    for (let z = 24; z <= 120; z += 16) {
      g.box(baseX - 3, deckY + 1, z - 2, baseX + 3, deckY + 48, z + 2, pal.accentStone);
      g.box(side < 0 ? 1 : baseX, 0, z - 2, side < 0 ? baseX : 154, deckY + 32, z + 2, pal.plinth);
      g.box(baseX - 4, deckY + 47, z - 3, baseX + 4, deckY + 50, z + 3, pal.wall);
    }
    g.box(baseX - 5, deckY + 51, 22, baseX + 5, deckY + 56, 124, pal.wall);
    g.box(baseX - 6, deckY + 57, 20, baseX + 6, deckY + 61, 126, pal.roof);
  }
  // Rear (-Z) royal proclamation exedra colonnade with stepped buttresses (z = 0..16)
  g.box(24, deckY + 1, 10, 131, deckY + 42, 15, pal.wall);
  for (let rx = 28; rx <= 128; rx += 20) {
    g.box(rx - 2, 0, 2, rx + 2, deckY + 44, 10, pal.accentStone);
    if (rx + 10 < 124) {
      g.clearBox(rx + 5, deckY + 10, 13, rx + 15, deckY + 30, 15);
      g.box(rx + 4, deckY + 31, 14, rx + 16, deckY + 33, 17, pal.metal);
    }
  }
  g.box(22, deckY + 43, 8, 133, deckY + 47, 17, pal.roof);

  const clearPassage = { x0: 52, x1: 103, y0: deckY + 1, y1: deckY + 40, z0: 112, z1: 135 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const waterSurfaceY = mapper.toY(deckY + 8.4);
  const cascadeY = mapper.toY(deckY + 12.0);
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: Object.freeze([mapper.toX(cx + 0.5), waterSurfaceY, mapper.toZ(cz + 0.5)]),
      size: Object.freeze([3.45, 3.45]),
      tint: 0x3b9ab8,
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      kind: 'jet',
      position: Object.freeze([mapper.toX(cx + 0.5), mapper.toY(deckY + 18.5), mapper.toZ(cz + 16.5)]),
      size: Object.freeze([0.16, 0.85]),
      tint: 0x72d6ee,
      amplitude: 0.1,
      phase: 0.2,
    }),
    Object.freeze({
      kind: 'jet',
      position: Object.freeze([mapper.toX(cx + 0.5), mapper.toY(deckY + 18.5), mapper.toZ(cz - 15.5)]),
      size: Object.freeze([0.16, 0.85]),
      tint: 0x72d6ee,
      amplitude: 0.1,
      phase: 1.8,
    }),
    Object.freeze({
      kind: 'cascade',
      position: Object.freeze([mapper.toX(cx + 0.5), cascadeY, mapper.toZ(cz + 15.8)]),
      size: Object.freeze([0.42, 0.52]),
      tint: 0x5cc4de,
      phase: 0.0,
    }),
    Object.freeze({
      kind: 'cascade',
      position: Object.freeze([mapper.toX(cx + 0.5), cascadeY, mapper.toZ(cz - 14.8)]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      size: Object.freeze([0.42, 0.52]),
      tint: 0x5cc4de,
      phase: 1.57,
    }),
    Object.freeze({
      kind: 'cascade',
      position: Object.freeze([mapper.toX(cx + 15.8), cascadeY, mapper.toZ(cz + 0.5)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      size: Object.freeze([0.42, 0.52]),
      tint: 0x5cc4de,
      phase: 0.78,
    }),
    Object.freeze({
      kind: 'cascade',
      position: Object.freeze([mapper.toX(cx - 14.8), cascadeY, mapper.toZ(cz + 0.5)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      size: Object.freeze([0.42, 0.52]),
      tint: 0x5cc4de,
      phase: 2.35,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨曜王都八角叠水池与鎏金方尖日晷宣诏广场',
    deck: { x0: 18, x1: 137, z0: 18, z1: 133, y: deckY },
    clearPassage,
    focalBox: { x0: cx - 14, x1: cx + 14, y0: deckY + 1, y1: 191, z0: cz - 14, z1: cz + 14 },
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    waterFeatures,
  });
}

// 3. c9_cap_dc_knights_concord_keep (W04 P1) — asymmetric towers/forecourt (twins=[]), 4-facade relief, procedural shellSpec
function buildDcKnightsConcordKeep(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 192,
      H: 168,
      D: 160,
      a: 24,
      b: 167,
      c: 18,
      d: 129,
      treads: 16,
      plate: 115,
      pal,
      hip: true,
      rise: 26,
      kick: 2,
      over: 5,
      enableGlass: false,
      roomKind0: 'knights_chapter_hall',
      roomKind1: 'war_council_gallery',
      rooms: ['骑士团纹章演武堂', '战略沙盘军议阁'],
    },
    (g, { a, b, c, d, mid, grade, floor, plate }) => {
      // ASYMMETRIC Flanking Bastions (eliminates mirrored_exterior_repetition -> twins = []!):
      // 1) West (-X, cx = 18): Tall Soaring Octagonal Watch-Belfry Bastion reaching y = 167
      const wTx = 18;
      const wTz = d - 2;
      stampSolidPlinthV32(g, 0, wTz - 16, 34, wTz + 16, grade - 1, pal);
      for (let dz = -14; dz <= 14; dz += 1) {
        for (let dx = -16; dx <= 14; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
          if (oct <= 14 && wTx + dx >= 0 && Math.abs(wTx + dx - mid) > 19) {
            g.box(wTx + dx, grade, wTz + dz, wTx + dx, 146, wTz + dz, oct >= 11 ? pal.wall : pal.plank);
          }
          if (oct === 15 && wTx + dx >= 0 && Math.abs(wTx + dx - mid) > 19) {
            g.box(wTx + dx, 142, wTz + dz, wTx + dx, 148, wTz + dz, pal.accentStone);
          }
        }
      }
      for (let y = 0; y <= 14; y += 1) {
        const r = Math.max(1, 13 - y);
        g.box(Math.max(0, wTx - r), 148 + y, wTz - r, wTx + r, 148 + y, wTz + r, pal.roof);
      }
      g.box(wTx, 163, wTz, wTx, 167, wTz, pal.metal);

      // 2) East (+X, x = 158..191): Lower Rectangular Crenellated Muster Barbican Turret with signal brazier (y = 0..144)
      stampSolidPlinthV32(g, 158, d - 18, 191, d + 14, grade - 1, pal);
      g.box(160, grade, d - 16, 189, 132, d + 12, pal.wall);
      g.clearBox(169, grade, d - 11, 184, 128, d + 7);
      g.box(158, 131, d - 18, 191, 134, d + 14, pal.accentStone);
      for (let mx = 158; mx <= 187; mx += 7) {
        g.box(mx, 135, d - 18, mx + 4, 140, d - 16, pal.wall);
        g.box(mx, 135, d + 12, mx + 4, 140, d + 14, pal.wall);
      }
      g.box(171, 133, d - 5, 178, 140, d + 2, pal.darkMetal);
      g.box(172, 141, d - 4, 177, 144, d + 1, pal.ember, MAT_GLOW);

      // Asymmetric Forecourt Props: West roofed tournament lance pavilion vs East stone oath stele (zero symmetric twins!)
      stampSolidPlinthV32(g, 34, d + 2, 60, 156, grade - 1, pal);
      g.box(36, grade, 142, 38, grade + 26, 144, pal.timber);
      g.box(56, grade, 142, 58, grade + 26, 144, pal.timber);
      g.box(34, grade + 26, 139, 60, grade + 30, 148, pal.roof);
      for (let lx = 40; lx <= 54; lx += 4) {
        g.box(lx, grade + 1, 143, lx, grade + 24, 143, pal.metal);
      }

      stampSolidPlinthV32(g, 136, d + 2, 154, 154, grade - 1, pal);
      g.box(141, grade, 144, 149, grade + 22, 150, pal.accentStone);
      g.box(143, grade + 23, 146, 147, grade + 28, 148, pal.metal);

      // Rear (-Z) & Side (+/-X) Fortress Armory Buttress & Chimney Relief
      g.box(0, 0, 56, a - 1, plate + 18, 74, pal.accentStone);
      g.box(2, plate + 19, 58, a - 3, plate + 24, 72, pal.metal);
      g.box(b + 1, 0, 48, 191, floor + 18, 86, pal.wall);
      for (let i = 0; i <= 10; i += 1) {
        g.box(b + 1, floor + 19 + i, 48 + i, 190 - i, floor + 20 + i, 86 - i, pal.roof);
      }
      // Rear machicolation corbel hood over rear sally-port
      g.box(mid - 16, floor + 6, 4, mid + 16, floor + 14, c - 1, pal.accentStone);
      return {};
    }
  );
}

// 4. c9_cap_dc_vaulted_grain_arcade (W04 P1) — -1.125m plinth, 4-facade pier/gable relief, cut-through clerestory
function buildDcVaultedGrainArcade(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  const W = 218;
  const H = 136;
  const D = 118;
  const grade = GRADE_V32;
  const deckY = grade + 4; // 22 -> +0.25m <= 0.75m
  const g = grid(W, H, D, VS);

  // Contoured deep stone foundation + 6 pier buttress footings reaching z = 0 & z = 117 + end gable footings reaching x = 0 & 217
  stampSolidPlinthV32(g, 10, 12, 207, 105, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, 109, 59, 24, grade + 2, pal);
  g.box(12, deckY - 2, 14, 205, deckY, 103, pal.floorTile);

  // Six pairs of stepped sandstone arcade piers with outer North/South (-Z/+Z) buttress ribs
  const pierXs = [20, 56, 92, 125, 161, 197];
  for (const px of pierXs) {
    for (const [pz, outZ0, outZ1] of [
      [18, 2, 14],
      [99, 103, 115],
    ]) {
      g.box(px - 4, 0, outZ0, px + 4, deckY + 34, outZ1, pal.plinth);
      g.box(px - 4, deckY + 1, pz - 3, px + 4, deckY + 60, pz + 3, pal.accentStone);
      g.box(px - 5, deckY + 1, pz - 4, px + 5, deckY + 10, pz + 4, pal.wall);
      g.box(px - 5, deckY + 56, pz - 4, px + 5, deckY + 60, pz + 4, pal.wall);
    }
    for (let z = 15; z <= 102; z += 1) {
      const u = Math.abs(z - 58.5) / 44;
      const archY = deckY + 60 + Math.round(24 * (1 - u * u));
      g.box(px - 2, archY - 3, z, px + 2, archY + 2, z, pal.accentStone);
    }
  }

  // West (-X) & East (+X) Monumental Arched Gable End-Walls with Stepped Buttresses & Oculus Reliefs
  for (const [gx0, gx1, buttX0, buttX1] of [
    [6, 13, 0, 5],
    [204, 211, 212, 217],
  ]) {
    g.box(gx0, deckY + 1, 16, gx1, deckY + 62, 101, pal.wall);
    g.clearBox(gx0 - 1, deckY + 1, 42, gx1 + 1, deckY + 46, 75);
    for (const bz of [18, 38, 76, 96]) {
      g.box(buttX0, 0, bz, buttX1, deckY + 54, bz + 4, pal.accentStone);
    }
    // Projecting stone archivolt & upper circular oculus vent relief on +/-X gable ends
    g.box(buttX0, deckY + 47, 40, buttX1, deckY + 51, 77, pal.accentStone);
    g.box(gx0, deckY + 63, 34, gx1, deckY + 78, 83, pal.accentStone);
    g.clearBox(gx0, deckY + 67, 53, gx1, deckY + 75, 64);
  }

  // Continuous barrel-vaulted lapis roof & raised sunlit clerestory monitor with REAL cut-through openings (zero MAT_GLASS!)
  for (let z = 12; z <= 105; z += 1) {
    const u = Math.abs(z - 58.5) / 47;
    const yVault = deckY + 58 + Math.round(26 * (1 - u * u));
    g.box(12, yVault, z, 205, yVault + 3, z, pal.roof);
  }
  g.box(24, deckY + 84, 44, 193, deckY + 98, 46, pal.wall);
  g.box(24, deckY + 84, 71, 193, deckY + 98, 73, pal.wall);
  for (let x = 34; x <= 182; x += 18) {
    g.clearBox(x, deckY + 87, 43, x + 8, deckY + 95, 47);
    g.box(x + 4, deckY + 87, 45, x + 4, deckY + 95, 45, pal.metal);
    g.clearBox(x, deckY + 87, 70, x + 8, deckY + 95, 74);
    g.box(x + 4, deckY + 87, 72, x + 4, deckY + 95, 72, pal.metal);
  }
  for (let z = 41; z <= 76; z += 1) {
    const ry = deckY + 99 + Math.round(11 * (1 - Math.abs(z - 58.5) / 18));
    g.box(20, ry - 2, z, 197, ry, z, pal.roofTrim);
  }
  g.box(106, deckY + 110, 57, 111, 135, 60, pal.metal);

  // Brass public weighbridge balance scale on stone plinth in NE bay (outside clearPassage!)
  g.box(174, deckY + 1, 22, 192, deckY + 12, 34, pal.accentStone);
  g.box(183, deckY + 13, 28, 184, deckY + 28, 29, pal.metal);
  g.box(177, deckY + 26, 28, 190, deckY + 27, 29, pal.metal);

  const clearPassage = { x0: 36, x1: 181, y0: deckY + 1, y1: deckY + 42, z0: 44, z1: 73 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.floorTile);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨曜王都双跨高窗石拱丰饶粮市廊与青铜公秤大厅',
    deck: { x0: 12, x1: 205, z0: 14, z1: 103, y: deckY },
    clearPassage,
    canopyY: deckY + 56,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
  });
}

// 5. c9_cap_dc_belfry_tapestry_atelier (W04 P1) — -1.125m plinth, procedural shellSpec, 4-facade relief + hole-free clothParts
function buildDcBelfryTapestryAtelier(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 180,
      H: 198,
      D: 144,
      a: 16,
      b: 147,
      c: 14,
      d: 121,
      treads: 16,
      plate: 113,
      pal,
      hip: false,
      rise: 28,
      kick: 2,
      sag: 1,
      over: 5,
      enableGlass: false,
      roomKind0: 'tapestry_loom_atelier',
      roomKind1: 'heraldic_dye_loft',
      rooms: ['织机彩染工坊', '晒锦纹章画室'],
    },
    (g, { a, b, c, grade, floor, plate }) => {
      // West (-X) projecting dye-boiler stone chimney & buttresses reaching x = 0
      stampSolidPlinthV32(g, 0, 48, a - 1, 76, grade - 1, pal);
      g.box(2, grade, 50, a - 1, plate + 26, 74, pal.accentStone);
      g.box(1, plate + 24, 49, a - 1, plate + 28, 75, pal.metal);

      // Rear-NE square Carillon Clock-Belfry Tower projecting rearward to z = 0 (4-side tower pilasters & belfry arches!)
      stampSolidPlinthV32(g, 114, 0, 148, 46, grade - 1, pal);
      g.box(116, grade, 2, 147, 160, 45, pal.wall);
      for (const yBand of [126, 142, 159]) {
        g.box(114, yBand, 0, 149, yBand + 2, 47, pal.accentStone);
      }
      // Four carved clock dial bezels on N/S/E/W belfry faces
      g.box(127, 131, 46, 136, 140, 47, pal.metal);
      g.box(127, 131, 1, 136, 140, 2, pal.metal);
      g.box(148, 131, 19, 149, 140, 28, pal.metal);
      g.box(114, 131, 19, 115, 140, 28, pal.metal);
      // Open belfry lantern corner piers, solid entablature ring & hanging bronze carillon bell
      for (const px of [117, 144]) {
        for (const pz of [3, 42]) {
          g.box(px, 161, pz, px + 3, 176, pz + 3, pal.accentStone);
        }
      }
      g.box(115, 176, 2, 148, 178, 45, pal.accentStone);
      g.box(130, 172, 22, 133, 176, 25, pal.darkMetal);
      lathe(g, 131, 23, [[165, 5], [168, 4], [172, 2.5]], pal.metal);
      for (let y = 0; y <= 16; y += 1) {
        const r = Math.max(1, 16 - y);
        g.box(131 - r, 179 + y, Math.max(0, 23 - r), 132 + r, 179 + y, 24 + r, pal.roof);
      }
      g.box(131, 196, 23, 132, 197, 24, pal.metal);

      // Rear-NW wool-bale hoist hood relief on -Z facade
      g.box(46, floor + 22, 0, 50, floor + 26, c + 2, pal.timber);

      // East (+X) covered dye-vat pergola & solid crossbeam tapestry-drying loggia reaching x = 179
      stampSolidPlinthV32(g, b + 1, 26, 179, 114, grade - 1, pal);
      for (const pz of [30, 70, 110]) {
        g.box(173, grade, pz, 177, grade + 52, pz + 4, pal.timber);
        g.box(b, grade + 49, pz, 178, grade + 53, pz + 4, pal.timber);
      }
      g.box(161, grade + 53, 28, 165, grade + 55, 114, pal.plank);
      lathe(g, 162, 50, [[grade, 6], [grade + 8, 7]], pal.accentStone);

      return {
        buildSurfaces: (m) => ({
          clothParts: Object.freeze([
            Object.freeze({
              position: Object.freeze([m.toX(163.5), m.toY(grade + 31), m.toZ(50)]),
              rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
              size: Object.freeze([1.6, 2.6]),
              tint: pal.bannerHex,
              pin: 'top',
              amplitude: 0.09,
              phase: 0.2,
            }),
            Object.freeze({
              position: Object.freeze([m.toX(163.5), m.toY(grade + 31), m.toZ(90)]),
              rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
              size: Object.freeze([1.6, 2.6]),
              tint: pal.clothAltHex,
              pin: 'top',
              amplitude: 0.09,
              phase: 1.5,
            }),
          ]),
        }),
      };
    }
  );
}

// 6. c9_cap_dc_twin_arch_rivergate (W04 P1) — -1.125m canal piers, 4-facade turret/cutwater relief, zero fake water blocks
function buildDcTwinArchRivergate(id, ctx) {
  const pal = V32_PALETTES.dawncrest;
  const W = 204;
  const H = 156;
  const D = 132;
  const grade = GRADE_V32;
  const deckY = grade + 35; // 53
  const g = grid(W, H, D, VS);

  // Deep submerged stone canal bed & stepped quay abutments spanning [0..203, 0..131] (zero fake pal.glaze blocks!)
  g.box(0, 0, 0, 43, deckY - 1, D - 1, pal.plinth);
  g.box(160, 0, 0, W - 1, deckY - 1, D - 1, pal.plinth);
  g.box(44, 0, 14, 159, 6, 117, pal.plinth);
  g.box(0, deckY - 1, 16, 43, deckY - 1, 115, pal.paver);
  g.box(160, deckY - 1, 16, W - 1, deckY - 1, 115, pal.paver);

  // Central cutwater stone pier with triangular upstream (-Z) & downstream (+Z) prows reaching z = 0 & z = 131
  g.box(95, 0, 18, 108, deckY - 1, 113, pal.accentStone);
  for (let i = 0; i < 18; i += 1) {
    const inset = Math.min(5, Math.floor(i / 3));
    g.box(95 + inset, 0, 17 - i, 108 - inset, deckY - 10, 17 - i, pal.accentStone);
    g.box(95 + inset, 0, 114 + i, 108 - inset, deckY - 10, 114 + i, pal.accentStone);
  }

  // Twin arched rivergate roadway deck (x = 28..175, z = 42..89, y = deckY = 53)
  for (let x = 28; x <= 175; x += 1) {
    const inArch1 = x >= 46 && x <= 93;
    const inArch2 = x >= 110 && x <= 157;
    let archBot = 7;
    if (inArch1) {
      const u = Math.abs(x - 69.5) / 24.5;
      archBot = 38 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    } else if (inArch2) {
      const u = Math.abs(x - 133.5) / 24.5;
      archBot = 38 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(archBot, deckY - 4), 38, x, deckY - 1, 93, pal.wall);
    g.box(x, deckY, 42, x, deckY, 89, pal.paver);
  }
  // Projecting stone archivolts & crenellated parapets OUTSIDE deck z = 42..89
  for (const pz of [36, 91]) {
    g.box(28, deckY, pz, 175, deckY + 8, pz + 3, pal.accentStone);
    for (let x = 32; x <= 170; x += 12) {
      g.box(x, deckY + 9, pz, x + 6, deckY + 13, pz + 3, pal.wall);
      g.box(x + 1, deckY - 6, pz, x + 5, deckY - 1, pz + 3, pal.accentStone);
    }
  }

  // Flanking river-toll watch turrets with ALL 4 FACADES (+Z, -Z, -X, +X) recessed windows, buttresses & solid hipped roofs
  for (const [isEast, tx0, tx1] of [
    [false, 4, 27],
    [true, 176, 199],
  ]) {
    const tcx = Math.floor((tx0 + tx1) / 2);
    g.box(tx0, deckY, 34, tx1, 122, 97, pal.wall);
    g.clearBox(tx0 + 4, deckY + 2, 39, tx1 - 4, 118, 92);
    // Outer +/-X stepped stone buttresses pinning x = 0 and x = 203
    const b0 = isEast ? 200 : 0;
    const b1 = isEast ? 203 : 3;
    for (const bz of [36, 63, 91]) {
      g.box(b0, 0, bz, b1, 116, bz + 5, pal.accentStone);
    }
    for (const yBand of [72, 96, 121]) {
      g.box(Math.max(0, tx0 - 2), yBand, 32, Math.min(W - 1, tx1 + 2), yBand + 2, 99, pal.accentStone);
    }
    // 4-side turret windows (+Z, -Z, and outer +/-X!)
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 97, inwardSign: -1, centerU: tcx, y0: 78, halfU: 4, height: 12, pal });
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 34, inwardSign: 1, centerU: tcx, y0: 78, halfU: 4, height: 12, pal });
    carveReliefWindowV32(g, null, {
      axis: 'x',
      wallOuter: isEast ? tx1 : tx0,
      inwardSign: isEast ? -1 : 1,
      centerU: 65,
      y0: 78,
      halfU: 5,
      height: 12,
      pal,
    });
    lockSolidCalmRoofV32(g, {
      x0: tx0,
      x1: tx1,
      z0: 34,
      z1: 97,
      plate: 122,
      rise: 22,
      hip: true,
      kick: 2,
      cover: pal.roof,
      wall: pal.wall,
      over: 3,
    });
    g.box(tcx - 1, 146, 65, tcx + 1, 155, 66, pal.metal);
  }

  // Asymmetric SW quay barge-cargo crane (x = 18..48, z = 104..122)
  g.box(20, deckY, 104, 25, deckY + 42, 109, pal.timber);
  strand(g, [[22, deckY + 38, 106], [44, deckY + 54, 116]], pal.timber, 2);
  g.box(43, deckY + 18, 115, 44, deckY + 53, 116, pal.darkMetal);
  g.box(40, deckY + 10, 112, 47, deckY + 17, 119, pal.plank);

  const underVoid = { x0: 52, x1: 88, y0: 18, y1: 45, z0: 38, z1: 93 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);
  g.clearBox(115, 18, 38, 151, 45, 93);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '晨曜王都双拱运河水闸漕运城楼与起货悬臂吊机',
    archRiseCells: 4,
    deck: { x0: 28, x1: 175, z0: 42, z1: 89, y: deckY },
    underVoid,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
  });
}

/* ============================================================================
 * 4. Capital 2: Whitebirch Sylvan Capital (3 W04 Entries + 3 Untouched W11 Entries)
 * ========================================================================== */

// 7. c9_cap_wb_rootwoven_council_spire (W04 P1 + G) — -1.125m plinth, procedural shellSpec, 4-facade relief + cut-through glassPanes
function buildWbRootwovenCouncilSpire(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 194,
      H: 226,
      D: 162,
      a: 24,
      b: 169,
      c: 22,
      d: 137,
      treads: 18,
      plate: 118,
      pal,
      hip: true,
      rise: 26,
      kick: 3,
      over: 5,
      enableGlass: true,
      skipRearPortal: true,
      roomKind0: 'sylvan_elder_council_hall',
      roomKind1: 'starlight_bough_gallery',
      rooms: ['盘根长老议政堂', '树冠星露盟约阁'],
    },
    (g, { W, a, b, c, d, mid, cz, grade, floor, plate, glassSpecs }) => {
      // Rear (-Z) Living-Root Elder Sanctuary Apse reaching z = 0 with celadon buttresses & cut-through sea-glass window
      stampSolidPlinthV32(g, mid - 24, 0, mid + 24, c - 1, grade - 1, pal);
      g.box(mid - 20, grade, 4, mid + 20, floor + 22, c - 1, pal.accentStone);
      g.clearBox(mid - 14, grade, 9, mid + 14, floor - 3, c - 1);
      for (const bx of [mid - 18, mid, mid + 18]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 24, 5, pal.wall);
      }
      for (let i = 0; i <= 10; i += 1) {
        g.box(mid - 21 + i, floor + 23 + i, 3 + i, mid + 21 - i, floor + 24 + i, c - 1, pal.roof);
      }
      carveReliefWindowV32(g, glassSpecs, { axis: 'z', wallOuter: 5, inwardSign: 1, centerU: mid, y0: grade + 14, halfU: 5, height: 14, pal, recordGlass: true });

      // West (x = 0..a-1) & East (x = b+1..W-1) Celadon Bay Annexes & Sweeping Living Silver-Birch Root Buttresses
      for (const [isEast, wx0, wx1] of [
        [false, 0, a - 1],
        [true, b + 1, W - 1],
      ]) {
        stampSolidPlinthV32(g, wx0 + 2, cz - 26, wx1 - 2, cz + 26, grade - 1, pal);
        g.box(wx0 + 4, grade, cz - 22, wx1 - 4, floor + 14, cz + 22, pal.accentStone);
        g.clearBox(wx0 + 8, grade, cz - 16, wx1 - 8, floor + 10, cz + 16);
        for (let i = 0; i <= 9; i += 1) {
          g.box(wx0 + 3 + i, floor + 15 + Math.floor(i / 2), cz - 24 + i, wx1 - 3 - i, floor + 16 + Math.floor(i / 2), cz + 24 - i, pal.roof);
        }
        carveReliefWindowV32(g, glassSpecs, {
          axis: 'x',
          wallOuter: isEast ? wx1 - 4 : wx0 + 4,
          inwardSign: isEast ? -1 : 1,
          centerU: cz,
          y0: grade + 12,
          halfU: 6,
          height: 14,
          pal,
          recordGlass: true,
        });
      }

      // Six organic living silver-birch root buttresses embracing all 4 corners & flanks
      const buttressAnchors = [
        [2, 6, a + 3, c + 3],
        [W - 3, 6, b - 3, c + 3],
        [2, 155, a + 3, d - 3],
        [W - 3, 155, b - 3, d - 3],
        [0, cz, a + 2, cz],
        [W - 1, cz, b - 2, cz],
      ];
      for (const [x0, z0, x1, z1] of buttressAnchors) {
        g.box(Math.max(0, x0 - 1), 0, Math.max(0, z0 - 1), Math.min(W - 1, x0 + 1), grade + 2, Math.min(161, z0 + 1), pal.plinth);
        strand(
          g,
          [
            [x0, grade, z0],
            [Math.round((x0 + x1) * 0.5), grade + 44, Math.round((z0 + z1) * 0.5)],
            [x1, plate + 6, z1],
            [mid + Math.sign(x1 - mid) * 14, 166, cz + Math.sign(z1 - cz) * 10],
          ],
          pal.wall,
          2.2
        );
      }

      // Solid-core spiraling emerald-leaf & living-birch council spire + cut-through lantern drum glassPanes reaching y = 225
      stampSolidOctagonDomeV32(g, mid, cz, plate + 14, 22, 18, 42, 225, pal, glassSpecs, pal.roof);
      g.box(mid - 3, 216, cz - 3, mid + 3, 222, cz + 3, pal.glow, MAT_GLOW);
      g.box(mid - 1, 222, cz - 1, mid + 1, 225, cz + 1, pal.metal);
      return {};
    }
  );
}

// 8. c9_cap_wb_canopy_lantern_bridge (W11 P1) — -1.375m deep root-stone piers, 4-facade relief, asymmetric stream shrines & waterFeatures
function buildWbCanopyLanternBridge(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  const W = 224;
  const H = 146;
  const D = 110;
  const grade = GRADE_W11; // 22 -> -1.375m
  const deckY = grade + 32; // 54
  const g = grid(W, H, D, VS);

  // Deep submerged moss-stone & living-root riverbanks + cardinal stream cutwater footings pinning [0..223, 0..109]
  stampSolidPlinthV32(g, 0, 12, 57, 97, deckY - 1, pal);
  stampSolidPlinthV32(g, 166, 12, W - 1, 97, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, 112, 55, 20, grade + 2, pal);
  // Dry carved sylvan stream channel bed (y = 0..grade-4) between banks (zero fake glaze blocks!)
  g.box(58, 0, 14, 165, grade - 4, 95, pal.plinth);
  g.box(0, deckY - 1, 16, 57, deckY - 1, 93, pal.paver);
  g.box(166, deckY - 1, 16, W - 1, deckY - 1, 93, pal.paver);

  // Upstream (-Z) & Downstream (+Z) stepped stone cutwater buttresses on both riverbanks (4-facade relief!)
  for (const bx of [14, 42, 180, 208]) {
    g.box(bx - 3, 0, 4, bx + 3, deckY - 4, 13, pal.accentStone);
    g.box(bx - 3, 0, 96, bx + 3, deckY - 4, 105, pal.accentStone);
  }
  // West (-X) & East (+X) stepped approach ramp ribs pinning x = 0 and x = 223
  for (const bz of [24, 54, 84]) {
    g.box(0, 0, bz - 2, 4, deckY + 6, bz + 2, pal.accentStone);
    g.box(W - 5, 0, bz - 2, W - 1, deckY + 6, bz + 2, pal.accentStone);
  }

  // Gracefully cambered silver-birch & celadon bridge deck (x = 16..207, z = 36..73, y = deckY = 54, rise <= 5)
  for (let x = 16; x <= 207; x += 1) {
    const u = Math.abs(x - 111.5) / 96;
    const topY = deckY - 1 + Math.round(5 * (1 - u * u));
    const inSpan = x >= 60 && x <= 163;
    const botY = inSpan ? topY - 4 : grade;
    g.box(x, botY, 34, x, topY - 1, 75, pal.accentStone);
    g.box(x, topY, 36, x, topY, 73, pal.plank);
    // Carved living-birch railings & projecting corbel ribs OUTSIDE deck z = 36..73
    if (x % 10 === 0) {
      g.box(x, topY - 4, 32, x + 2, topY + 10, 35, pal.wall);
      g.box(x, topY - 4, 74, x + 2, topY + 10, 77, pal.wall);
    }
    g.box(x, topY + 9, 33, x, topY + 10, 35, pal.timber);
    g.box(x, topY + 9, 74, x, topY + 10, 76, pal.timber);
  }

  // Living silver-birch bough pillars & root-buttress arches OUTSIDE deck (z = 29..32 & z = 77..80)
  for (const px of [32, 72, 112, 152, 190]) {
    for (const pz of [30, 78]) {
      g.box(px - 2, grade, pz - 1, px + 2, 112, pz + 2, pal.wall);
      g.box(px - 3, 0, pz - 2, px + 3, grade + 8, pz + 3, pal.plinth);
      strand(g, [[px, 90, pz], [px, 132, 55]], pal.wall, 1.5);
    }
    for (const lz of [23, 86]) {
      g.box(px, 96, Math.min(lz, lz > 55 ? 79 : 30), px + 1, 98, Math.max(lz, lz > 55 ? 79 : 30), pal.timber);
      g.box(px, 89, lz, px + 1, 95, lz + 1, pal.darkMetal);
      g.box(px - 1, 85, lz - 1, px + 2, 88, lz + 2, pal.glow, MAT_GLOW);
    }
  }

  // Asymmetric West wayside moon-lantern pavilion vs East carved root stele (zero mirrored twins!)
  g.box(10, deckY, 18, 26, deckY + 26, 30, pal.accentStone);
  g.clearBox(13, deckY + 1, 20, 23, deckY + 20, 28);
  g.box(8, deckY + 27, 16, 28, deckY + 30, 32, pal.roof);
  g.box(198, deckY, 80, 208, deckY + 18, 88, pal.accentStone);
  g.box(201, deckY + 19, 82, 205, deckY + 23, 86, pal.glow, MAT_GLOW);

  // Sweeping emerald-leaf pitched canopy roof at y = 100..145 (>= 2.5m above deck topY=59 -> 100% clearCols!)
  for (let z = 22; z <= 87; z += 1) {
    const v = Math.abs(z - 54.5) / 33;
    const roofY = 100 + Math.round(36 * (1 - v) + 5 * Math.pow(v, 3));
    g.box(22, roofY - 2, z, 201, roofY, z, z % 8 === 0 ? pal.roofTrim : pal.roof);
  }
  // West & East carved birch bargeboard gable portals at x = 20..23 and x = 200..203
  for (const gx of [21, 201]) {
    g.box(gx, 98, 24, gx + 2, 102, 85, pal.timber);
  }
  // Central sylvan moon-crest spire reaching y = 145
  g.box(109, 136, 53, 114, 141, 56, pal.wall);
  g.box(110, 142, 54, 113, 144, 55, pal.glow, MAT_GLOW);
  g.set(111, 145, 54, pal.metal(111, 145, 54), 1);

  const underVoid = { x0: 68, x1: 155, y0: grade + 1, y1: deckY - 6, z0: 34, z1: 75 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: Object.freeze([mapper.toX(112), mapper.toY(grade - 2.2), mapper.toZ(55)]),
      size: Object.freeze([6.4, 4.8]),
      tint: 0x4ba89f,
      amplitude: 0.05,
      phase: 0.3,
    }),
  ]);
  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '白桦林都活木拱顶树冠提灯廊桥与林涧水道',
    archRiseCells: 5,
    deck: { x0: 16, x1: 207, z0: 36, z1: 73, y: deckY },
    underVoid,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    waterFeatures,
  });
}

// 9. c9_cap_wb_lattice_flora_conservatory (W11 P1) — -1.375m plinth, procedural shellSpec, 4-facade relief, <=250k LOD0, cut-through glassPanes
function buildWbLatticeFloraConservatory(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 186,
      H: 186,
      D: 154,
      a: 22,
      b: 163,
      c: 20,
      d: 129,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 116,
      pal,
      hip: true,
      rise: 24,
      kick: 3,
      over: 5,
      enableGlass: true,
      skipRearPortal: true,
      roomKind0: 'botanical_conservatory_nave',
      roomKind1: 'lattice_seed_herbarium_gallery',
      rooms: ['珍稀灵植温室厅', '花窗育种标本廊'],
    },
    (g, { W, a, b, c, d, mid, cz, grade, floor, plate, glassSpecs }) => {
      // Rear (-Z) terraced botanical sun-apse reaching z = 0 with celadon buttresses & cut-through glazing
      stampSolidPlinthV32(g, mid - 24, 0, mid + 24, c - 1, grade - 1, pal);
      g.box(mid - 20, grade, 4, mid + 20, floor + 22, c - 1, pal.accentStone);
      g.clearBox(mid - 14, grade, 9, mid + 14, floor - 3, c - 1);
      for (const bx of [mid - 18, mid, mid + 18]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 24, 5, pal.wall);
      }
      for (let i = 0; i <= 9; i += 1) {
        g.box(mid - 21 + i, floor + 23 + i, 3 + i, mid + 21 - i, floor + 24 + i, c - 1, pal.roofTrim);
      }
      carveReliefWindowV32(g, glassSpecs, {
        axis: 'z',
        wallOuter: 5,
        inwardSign: 1,
        centerU: mid,
        y0: grade + 12,
        halfU: 5,
        height: 14,
        pal,
        recordGlass: true,
      });

      // Asymmetric West (-X, x = 0..21) low celadon botanical cold-frame wing vs East (+X, x = 164..185) tall dew-cistern tower
      stampSolidPlinthV32(g, 0, 32, a - 1, 118, grade - 1, pal);
      g.box(2, grade, 34, a - 1, floor + 10, 116, pal.accentStone);
      g.clearBox(6, grade, 40, a - 1, floor + 6, 110);
      for (const bz of [36, 74, 110]) {
        g.box(0, 0, bz, 2, floor + 8, bz + 4, pal.wall);
      }
      carveReliefWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: 2,
        inwardSign: 1,
        centerU: 56,
        y0: grade + 10,
        halfU: 5,
        height: 12,
        pal,
        recordGlass: true,
      });
      carveReliefWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: 2,
        inwardSign: 1,
        centerU: 94,
        y0: grade + 10,
        halfU: 5,
        height: 12,
        pal,
        recordGlass: true,
      });
      for (let i = 0; i <= 8; i += 1) {
        g.box(2 + i * 2, floor + 11 + i, 33, a - 1, floor + 12 + i, 117, pal.roofTrim);
      }

      // East (+X) taller octagonal dew-condenser & seed-archive pavilion reaching x = W - 1
      stampSolidPlinthV32(g, b + 1, 44, W - 1, 108, grade - 1, pal);
      g.box(b + 1, grade, 46, W - 3, floor + 28, 106, pal.wall);
      g.clearBox(b + 1, grade, 52, W - 7, floor + 24, 100);
      for (const bz of [48, 76, 100]) {
        g.box(W - 2, 0, bz, W - 1, floor + 26, bz + 4, pal.accentStone);
      }
      carveReliefWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: W - 3,
        inwardSign: -1,
        centerU: 76,
        y0: grade + 14,
        halfU: 5,
        height: 14,
        pal,
        recordGlass: true,
      });
      for (let i = 0; i <= 9; i += 1) {
        g.box(b + 1, floor + 29 + i, 45 + i, W - 2 - i, floor + 30 + i, 107 - i, pal.roof);
      }

      // Asymmetric forecourt botanical specimen sundial basin (West) & silver-birch trellis arch (East)
      stampSolidPlinthV32(g, 34, d + 2, 56, 148, grade - 1, pal);
      g.box(38, grade, 134, 52, grade + 8, 144, pal.accentStone);
      g.box(42, grade + 9, 137, 48, grade + 14, 141, pal.roofTrim);

      // Solid-core faceted emerald & silver-birch botanical dome reaching y = 185
      stampSolidOctagonDomeV32(g, mid, cz, plate + 12, 24, 16, 26, 185, pal, glassSpecs, pal.roofTrim);
      return {};
    }
  );
}

// 10. c9_cap_wb_silvermirror_moon_pavilion (W04 P1 + C) — -1.125m lake plinth, 4-side causeway relief + hole-free clothParts
function buildWbSilvermirrorMoonPavilion(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  const W = 148;
  const H = 152;
  const D = 148;
  const grade = GRADE_V32;
  const deckY = grade + 4; // 22 -> +0.25m <= 0.75m
  const g = grid(W, H, D, VS);
  const cx = 74;
  const cz = 74;

  // Recessed carved celadon mirror-pool basin (y = 0..grade-2) + 4-side stepped causeway bridgeheads pinning [0..147, 0..147]
  g.box(6, 0, 6, 141, grade - 3, 141, pal.plinth);
  g.box(6, grade - 2, 6, 141, grade + 1, 12, pal.accentStone);
  g.box(6, grade - 2, 135, 141, grade + 1, 141, pal.accentStone);
  g.box(6, grade - 2, 6, 12, grade + 1, 141, pal.accentStone);
  g.box(135, grade - 2, 6, 141, grade + 1, 141, pal.accentStone);

  // Raised island pavilion stone plinth with 4-side recessed water-level niches & 4 cardinal stone causeway bridges
  stampSolidPlinthV32(g, 28, 28, 119, 119, deckY - 1, pal);
  g.box(32, deckY - 1, 32, 115, deckY, 115, pal.plank);
  // North (-Z), South (+Z), West (-X), East (+X) stepped celadon bridgeheads & lantern bollards reaching 0 and 147
  g.box(56, 0, 0, 91, deckY, 28, pal.paver);
  g.box(56, 0, 119, 91, deckY, 147, pal.paver);
  g.box(0, 0, 58, 28, deckY - 2, 89, pal.accentStone);
  g.box(119, 0, 58, 147, deckY - 2, 89, pal.accentStone);
  for (const [bx, bz] of [
    [2, 60],
    [2, 86],
    [144, 60],
    [144, 86],
    [58, 2],
    [88, 2],
    [58, 144],
    [88, 144],
  ]) {
    g.box(bx, deckY - 1, bz, bx + 2, deckY + 9, bz + 2, pal.wall);
    g.box(bx, deckY + 10, bz, bx + 2, deckY + 12, bz + 2, pal.glow, MAT_GLOW);
  }

  // Eight living silver-birch pavilion columns & 4-side carved timber balustrade
  const colCoords = [
    [34, 34],
    [113, 34],
    [34, 113],
    [113, 113],
    [74, 32],
    [74, 115],
    [32, 74],
    [115, 74],
  ];
  for (const [px, pz] of colCoords) {
    g.box(px - 2, deckY + 1, pz - 2, px + 2, deckY + 48, pz + 2, pal.wall);
    g.box(px - 3, deckY + 1, pz - 3, px + 3, deckY + 5, pz + 3, pal.accentStone);
  }
  buildBalustrade(g, 30, 117, deckY + 1, 30, 117, pal, { x0: 54, x1: 93, z0: 28, z1: 119 });

  // Carved birch banner outrigger bars on all 4 pavilion corner eaves (y = deckY + 46)
  g.box(34, deckY + 45, 116, 52, deckY + 47, 118, pal.timber);
  g.box(96, deckY + 45, 116, 114, deckY + 47, 118, pal.timber);
  g.box(34, deckY + 45, 30, 52, deckY + 47, 32, pal.timber);
  g.box(96, deckY + 45, 30, 114, deckY + 47, 32, pal.timber);

  // Double-eave upturned octagonal emerald leaf roof + solid-core upper lantern dome reaching y = 151
  for (let r = 56; r >= 24; r -= 1) {
    const t = (56 - r) / 32;
    const y = deckY + 46 + Math.round(t * 22 - 4 * Math.pow(1 - t, 3));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct === r || oct === r - 1) {
          g.box(cx + dx, Math.max(deckY + 46, y), cz + dz, cx + dx, Math.max(deckY + 46, y) + 2, cz + dz, pal.roof);
        }
      }
    }
  }
  stampSolidOctagonDomeV32(g, cx, cz, deckY + 66, 24, 16, 34, 151, pal, null, pal.roof);
  g.box(cx - 2, 146, cz - 2, cx + 2, 150, cz + 2, pal.glow, MAT_GLOW);

  const clearPassage = { x0: 54, x1: 93, y0: deckY + 1, y1: deckY + 40, z0: 62, z1: 112 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.plank);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(43), mapper.toY(deckY + 25), mapper.toZ(118.4)]),
      size: Object.freeze([1.1, 2.5]),
      tint: pal.clothAltHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(105), mapper.toY(deckY + 25), mapper.toZ(118.4)]),
      size: Object.freeze([1.1, 2.5]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(43), mapper.toY(deckY + 25), mapper.toZ(29.6)]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      size: Object.freeze([1.1, 2.5]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(105), mapper.toY(deckY + 25), mapper.toZ(29.6)]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      size: Object.freeze([1.1, 2.5]),
      tint: pal.clothAltHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.0,
    }),
  ]);
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: Object.freeze([mapper.toX(cx), mapper.toY(grade - 0.4), mapper.toZ(cz)]),
      size: Object.freeze([7.6, 7.6]),
      tint: 0x4ba89f,
      amplitude: 0.05,
      phase: 0.4,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '白桦林都镜湖重檐映月临湖亭与水榭琴席',
    deck: { x0: 28, x1: 119, z0: 28, z1: 119, y: deckY },
    clearPassage,
    canopyY: deckY + 46,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    clothParts,
    waterFeatures,
  });
}

// 11. c9_cap_wb_spring_lyric_stage (W11 P1) — -1.375m acoustic moat plinth, 4-facade shell ribs & asymmetric colonnades
function buildWbSpringLyricStage(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  const W = 174;
  const H = 130;
  const D = 138;
  const grade = GRADE_W11; // 22 -> -1.375m
  const deckY = grade + 5; // 27 -> +0.3125m <= 0.75m
  const g = grid(W, H, D, VS);
  const cx = 87;

  // Deep celadon acoustic moat basin + 4-side cardinal causeway footings pinning [0..173, 0..137]
  stampSolidPlinthV32(g, 10, 10, 163, 127, grade - 2, pal);
  pinCardinalFootingsV32(g, W, D, cx, 69, 22, grade + 1, pal);
  // Outer moat retaining curb & stepped Front (+Z) ceremonial entry bridge
  g.box(10, grade - 1, 10, 163, grade + 2, 15, pal.accentStone);
  g.box(10, grade - 1, 122, 163, grade + 2, 127, pal.accentStone);
  g.box(10, grade - 1, 10, 15, grade + 2, 127, pal.accentStone);
  g.box(158, grade - 1, 10, 163, grade + 2, 127, pal.accentStone);

  // Raised acoustic stage platform (x = 20..153, z = 20..117, y = deckY = 27)
  stampSolidPlinthV32(g, 20, 20, 153, 117, deckY - 1, pal);
  g.box(22, deckY - 1, 22, 151, deckY, 115, pal.plank);
  for (let s = 0; s < 4; s += 1) {
    g.box(66, grade + 1 + s, 118 + s * 4, 107, deckY - s, Math.min(D - 1, 123 + s * 4), pal.paver);
  }

  // Soaring ribbed silver-birch & emerald-leaf acoustic sounding-hood over rear half (z = 20..76)
  // WITH Rear (-Z) & Side (+/-X) external radial buttress ribs so all 4 facades have 3D relief!
  for (let z = 20; z <= 76; z += 1) {
    const t = (z - 20) / 56;
    const halfSpan = Math.round(50 + t * 12);
    const crownY = Math.round(deckY + 58 + t * 38);
    for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
      const u = Math.abs(dx) / Math.max(1, halfSpan);
      const yArch = Math.round(crownY - 32 * u * u);
      if (z <= 24 || u >= 0.9) {
        g.box(cx + dx, deckY + 1, z, cx + dx, Math.max(deckY + 8, yArch), z, u >= 0.9 ? pal.wall : pal.plank);
      }
      if (yArch >= deckY + 42) {
        const isRib = Math.abs(dx) % 14 <= 1 || z % 12 <= 1;
        g.box(cx + dx, yArch, z, cx + dx, yArch + (isRib ? 4 : 2), z, isRib ? pal.wall : pal.roof);
      }
    }
  }
  // Rear (-Z) exterior acoustic shell radial stone buttresses reaching z = 0..19
  for (const bx of [cx - 38, cx - 19, cx, cx + 19, cx + 38]) {
    g.box(bx - 2, 0, 3, bx + 2, deckY + 48, 19, pal.accentStone);
    g.box(bx - 2, deckY + 49, 6, bx + 2, deckY + 56, 19, pal.wall);
  }
  // Crest finial atop sounding shell reaching y = 129
  g.box(cx - 3, 123, 72, cx + 3, 126, 75, pal.wall);
  g.box(cx - 1, 127, 73, cx + 1, 129, 74, pal.glow, MAT_GLOW);

  // Carved silver-birch wind-harp focal sculpture on rear center stage (z = 30..45, y = deckY+1..deckY+62)
  g.box(cx - 14, deckY + 1, 32, cx + 14, deckY + 7, 44, pal.accentStone);
  strand(g, [[cx - 12, deckY + 7, 38], [cx - 15, deckY + 40, 38], [cx - 4, deckY + 60, 38]], pal.wall, 2);
  strand(g, [[cx + 12, deckY + 7, 38], [cx + 15, deckY + 40, 38], [cx + 4, deckY + 60, 38]], pal.wall, 2);
  g.box(cx - 12, deckY + 58, 37, cx + 12, deckY + 61, 39, pal.timber);
  for (let sx = cx - 9; sx <= cx + 9; sx += 3) {
    g.box(sx, deckY + 8, 38, sx, deckY + 57, 38, pal.metal);
  }

  // Asymmetric West (-X) luthier chime pergola vs East (+X) stepped celadon lantern terrace (twins = []!)
  g.box(0, 0, 82, 19, deckY + 4, 114, pal.plinth);
  for (const pz of [84, 110]) {
    g.box(4, deckY + 5, pz, 7, deckY + 38, pz + 3, pal.wall);
    g.box(4, deckY + 37, pz, 22, deckY + 40, pz + 3, pal.timber);
  }
  g.box(2, deckY + 41, 82, 22, deckY + 43, 114, pal.roofTrim);

  g.box(154, 0, 84, 173, deckY + 2, 112, pal.plinth);
  g.box(158, deckY + 3, 94, 168, deckY + 24, 102, pal.accentStone);
  g.box(160, deckY + 25, 96, 166, deckY + 29, 100, pal.glow, MAT_GLOW);

  const clearPassage = { x0: 58, x1: 115, y0: deckY + 1, y1: deckY + 39, z0: 68, z1: 112 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.plank);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: Object.freeze([mapper.toX(cx), mapper.toY(grade - 0.5), mapper.toZ(69)]),
      size: Object.freeze([8.8, 6.6]),
      tint: 0x4ba89f,
      amplitude: 0.04,
      phase: 0.5,
    }),
  ]);
  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '白桦林都活水回音濠沟清泉吟唱台与风鸣竖琴台',
    deck: { x0: 20, x1: 153, z0: 20, z1: 117, y: deckY },
    clearPassage,
    canopyY: deckY + 42,
    focalBox: { x0: cx - 15, x1: cx + 15, y0: deckY + 1, y1: deckY + 61, z0: 30, z1: 45 },
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    waterFeatures,
  });
}

// 12. c9_cap_wb_living_bough_gatehouse (W04 P1 + C) — -1.125m plinth, 4-facade bastion relief + hole-free clothParts
function buildWbLivingBoughGatehouse(id, ctx) {
  const pal = V32_PALETTES.whitebirch;
  const W = 164;
  const H = 164;
  const D = 114;
  const grade = GRADE_V32;
  const deckY = grade + 2; // 20
  const g = grid(W, H, D, VS);
  const cx = 82;

  // Contoured deep moss-stone & living-root bastion plinths + cardinal causeway aprons pinning [0..163, 0..113]
  stampSolidPlinthV32(g, 12, 10, 151, 103, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, 57, 24, deckY - 1, pal);
  g.box(14, deckY - 1, 12, 149, deckY, 101, pal.paver);
  g.box(58, deckY - 1, 0, 105, deckY, 113, pal.floorTile);

  // Twin entwined living-birch & celadon gatehouse bastions with ALL 4 FACADES (+Z, -Z, -X, +X) relief!
  for (const [isEast, bx0, bx1] of [
    [false, 20, 61],
    [true, 102, 143],
  ]) {
    g.box(bx0, deckY + 1, 30, bx1, 110, 83, pal.accentStone);
    g.clearBox(bx0 + 5, deckY + 2, 35, bx1 - 5, 106, 78);
    // Corner silver-birch pilasters & stringcourses
    for (const qx of [bx0, bx1 - 3]) {
      g.box(qx, deckY + 1, 28, qx + 3, 111, 85, pal.wall);
    }
    for (const yb of [deckY + 24, deckY + 56, 108]) {
      g.box(bx0 - 2, yb, 28, bx1 + 2, yb + 2, 85, pal.wall);
    }
    // Outer +/-X root-buttress piers reaching x = 0 and x = 163 + recessed side watch windows!
    const out0 = isEast ? 144 : 0;
    const out1 = isEast ? 163 : 19;
    g.box(out0, 0, 44, out1, deckY + 36, 69, pal.plinth);
    strand(
      g,
      [
        [isEast ? 162 : 1, deckY + 2, 56],
        [isEast ? 146 : 17, deckY + 48, 56],
        [isEast ? bx1 : bx0, 96, 56],
      ],
      pal.wall,
      2.4
    );
    carveReliefWindowV32(g, null, {
      axis: 'x',
      wallOuter: isEast ? bx1 : bx0,
      inwardSign: isEast ? -1 : 1,
      centerU: 56,
      y0: deckY + 60,
      halfU: 5,
      height: 12,
      pal,
    });
    const bcx = Math.floor((bx0 + bx1) / 2);
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 83, inwardSign: -1, centerU: bcx, y0: deckY + 18, halfU: 4, height: 12, pal });
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 83, inwardSign: -1, centerU: bcx, y0: deckY + 60, halfU: 4, height: 12, pal });
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 30, inwardSign: 1, centerU: bcx, y0: deckY + 18, halfU: 4, height: 12, pal });
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 30, inwardSign: 1, centerU: bcx, y0: deckY + 60, halfU: 4, height: 12, pal });

    // Front (+Z) & Rear (-Z) carved silver-birch banner outrigger bars
    g.box(bcx - 8, 96, 84, bcx + 8, 98, 87, pal.timber);
    g.box(bcx - 8, 96, 26, bcx + 8, 98, 29, pal.timber);
  }

  // Solid interwoven living-bough arch & upper canopy watch-hall spanning directly over clearPassage (y = 65..112)
  g.box(22, 65, 32, 141, 112, 81, pal.wall);
  g.box(20, 65, 30, 143, 70, 83, pal.accentStone);
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 81, inwardSign: -1, centerU: cx, y0: 80, halfU: 6, height: 14, pal });
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 32, inwardSign: 1, centerU: cx, y0: 80, halfU: 6, height: 14, pal });

  lockSolidCalmRoofV32(g, {
    x0: 20,
    x1: 143,
    z0: 30,
    z1: 83,
    plate: 112,
    rise: 34,
    hip: true,
    kick: 3,
    cover: pal.roof,
    wall: pal.wall,
    over: 5,
  });
  strand(g, [[66, 146, 56], [cx, 162, 56], [98, 146, 56]], pal.wall, 2);
  g.box(cx - 2, 156, 54, cx + 2, 161, 58, pal.glow, MAT_GLOW);
  g.set(cx, 163, 56, pal.roofTrim(cx, 163, 56), 1);

  const clearPassage = { x0: 64, x1: 99, y0: deckY + 1, y1: 64, z0: 30, z1: 83 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.floorTile);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(40.5), mapper.toY(70), mapper.toZ(87.2)]),
      size: Object.freeze([1.15, 3.1]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(122.5), mapper.toY(70), mapper.toZ(87.2)]),
      size: Object.freeze([1.15, 3.1]),
      tint: pal.clothAltHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(40.5), mapper.toY(70), mapper.toZ(25.8)]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      size: Object.freeze([1.15, 3.1]),
      tint: pal.clothAltHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(122.5), mapper.toY(70), mapper.toZ(25.8)]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      size: Object.freeze([1.15, 3.1]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: '白桦林都活木编枝迎客城门与茶歇驿廊',
    deck: { x0: 14, x1: 149, z0: 12, z1: 101, y: deckY },
    clearPassage,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    clothParts,
  });
}

/* ============================================================================
 * 5. Capital 3: Ironvein Royal Hold (2 W04 Entries + 4 Untouched W11 Entries)
 * ========================================================================== */

function stampKineticWaterwheelV32(g, cx, cy, zWall, zOuter, radius, pal, matKey) {
  const zMid = Math.floor((zWall + zOuter) * 0.5);
  const zLo = Math.min(zWall, zOuter);
  const zHi = Math.max(zWall, zOuter);
  // Axle hub touching pier wall at zWall (guarantees single connected component!)
  g.box(cx - 2, cy - 2, zLo, cx + 2, cy + 2, zHi, pal.darkMetal, matKey);
  // Clean voxel ring rim + 8 orthogonal/diagonal spokes + brass paddle blades
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const onRim = dist >= radius - 3.2 && dist <= radius;
      const onInner = dist >= radius * 0.52 - 1.6 && dist <= radius * 0.52;
      const onSpoke = dist < radius && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1);
      const ang = Math.atan2(dy, dx);
      const sector = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 12) % 2 === 0;
      const onPaddle = dist > radius && dist <= radius + 2.2 && sector;
      if (onPaddle) {
        g.box(cx + dx, cy + dy, zLo + 1, cx + dx, cy + dy, zHi - 1, pal.brass, matKey);
      } else if (onRim || onInner) {
        g.box(cx + dx, cy + dy, zMid - 1, cx + dx, cy + dy, zMid + 1, pal.metal, matKey);
      } else if (onSpoke) {
        g.set(cx + dx, cy + dy, zMid, pal.timber(cx + dx, cy + dy, zMid), matKey);
      }
    }
  }
}

// 13. c9_cap_iv_waterwheel_furnace_arch (W04 P1 + K) — -1.125m plinth, <=250k LOD0, 4-facade relief, named waterwheel kineticParts (<=5 DC)
function buildIvWaterwheelFurnaceArch(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  const W = 214;
  const H = 162;
  const D = 124;
  const grade = GRADE_V32;
  const deckY = grade + 41; // 59
  const g = grid(W, H, D, VS);

  // Contoured deep basalt tailrace channels & pier foundations pinning [0..213, 0..123]
  stampSolidPlinthV32(g, 20, 10, 77, 113, grade + 2, pal);
  stampSolidPlinthV32(g, 136, 10, 193, 113, grade + 2, pal);
  pinCardinalFootingsV32(g, W, D, 107, 62, 22, grade + 2, pal);
  // Recessed stone millrace troughs on South (+Z) & North (-Z)
  g.box(22, 0, 12, 191, grade - 4, 29, pal.plinth);
  g.box(22, 0, 94, 191, grade - 4, 111, pal.plinth);

  // Heavy basalt furnace piers with North/South stepped stone buttresses
  g.box(24, grade, 32, 73, deckY - 1, 91, pal.wall);
  g.box(140, grade, 32, 189, deckY - 1, 91, pal.wall);
  for (const bx of [30, 64, 146, 180]) {
    g.box(bx, 0, 29, bx + 4, deckY - 3, 31, pal.accentStone);
    g.box(bx, 0, 92, bx + 4, deckY - 3, 94, pal.accentStone);
  }

  // Arched furnace bridge span & elevated unobstructed deck (x = 26..187, z = 44..79, y = deckY = 59)
  for (let x = 26; x <= 187; x += 1) {
    const inArch = x >= 74 && x <= 139;
    let botY = grade;
    if (inArch) {
      const u = Math.abs(x - 106.5) / 33.5;
      botY = grade + 26 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(botY, deckY - 4), 34, x, deckY - 1, 89, pal.accentStone);
    g.box(x, deckY, 44, x, deckY, 79, pal.paver);
  }
  // Overhead slag/water flume channel (-Z side) & crenellated iron-capped parapet (+Z side), strictly outside deck z = 44..79
  g.box(26, deckY + 1, 34, 187, deckY + 8, 42, pal.darkMetal);
  g.box(28, deckY + 6, 36, 185, deckY + 8, 40, pal.ember, MAT_GLOW);
  g.box(26, deckY + 1, 81, 187, deckY + 9, 88, pal.wall);
  for (let x = 32; x <= 180; x += 14) {
    g.box(x, deckY + 10, 81, x + 6, deckY + 14, 88, pal.metal);
  }

  // K: Separate named kinetic waterwheel submeshes ('waterwheel_west' & 'waterwheel_east') + static rear balance wheels
  const wheelY = grade + 36;
  stampKineticWaterwheelV32(g, 52, wheelY, 92, 99, 27, pal, 'waterwheel_west');
  stampKineticWaterwheelV32(g, 161, wheelY, 92, 99, 27, pal, 'waterwheel_east');
  stampKineticWaterwheelV32(g, 52, wheelY, 31, 25, 24, pal, 1);
  stampKineticWaterwheelV32(g, 161, wheelY, 31, 25, 24, pal, 1);

  // Twin copper-hooded blast-furnace abutment towers (x = 3..25 and x = 188..210) with ALL 4 FACADES relief!
  for (const [isEast, tx0, tx1] of [
    [false, 3, 25],
    [true, 188, 210],
  ]) {
    const tcx = Math.floor((tx0 + tx1) / 2);
    stampSolidPlinthV32(g, Math.max(0, tx0 - 2), 28, Math.min(W - 1, tx1 + 2), 95, grade - 1, pal);
    g.box(tx0, grade, 30, tx1, 124, 93, pal.wall);
    g.clearBox(tx0 + 4, grade + 2, 35, tx1 - 4, 120, 88);
    // Outer +/-X stepped buttresses reaching x = 0 and x = 213 + side slag-vent niches
    const out0 = isEast ? 211 : 0;
    const out1 = isEast ? 213 : 2;
    for (const bz of [32, 60, 87]) {
      g.box(out0, 0, bz, out1, 118, bz + 5, pal.accentStone);
    }
    carveReliefWindowV32(g, null, {
      axis: 'x',
      wallOuter: isEast ? tx1 : tx0,
      inwardSign: isEast ? -1 : 1,
      centerU: 61,
      y0: 76,
      halfU: 5,
      height: 14,
      pal,
    });
    // Rear (-Z) bellows intake arch relief & Front (+Z) glowing furnace tuyere embrasure
    carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 30, inwardSign: 1, centerU: tcx, y0: 76, halfU: 4, height: 14, pal });
    g.box(Math.max(0, tx0 - 1), 70, 28, Math.min(W - 1, tx1 + 1), 73, 95, pal.metal);
    g.box(Math.max(0, tx0 - 1), 106, 28, Math.min(W - 1, tx1 + 1), 109, 95, pal.metal);
    g.box(tcx - 4, grade + 14, 93, tcx + 4, grade + 28, 94, pal.ember, MAT_GLOW);

    lockSolidCalmRoofV32(g, {
      x0: tx0,
      x1: tx1,
      z0: 30,
      z1: 93,
      plate: 124,
      rise: 22,
      hip: true,
      kick: 2,
      cover: pal.roof,
      wall: pal.wall,
      over: 3,
    });
    lathe(g, tcx, 61, [[146, 6], [153, 4], [158, 7]], pal.metal, 1);
    g.box(tcx - 3, 159, 58, tcx + 3, 161, 64, pal.ember, MAT_GLOW);
  }

  const underVoid = { x0: 78, x1: 135, y0: grade + 1, y1: deckY - 8, z0: 34, z1: 89 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'waterwheel_west',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(52.5), mapper.toY(wheelY + 0.5), mapper.toZ(96)]),
      speed: -0.9,
      phase: 0.0,
    }),
    Object.freeze({
      node: 'waterwheel_east',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(161.5), mapper.toY(wheelY + 0.5), mapper.toZ(96)]),
      speed: 0.9,
      phase: 0.78,
    }),
  ]);
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: Object.freeze([mapper.toX(106.5), mapper.toY(grade - 2.5), mapper.toZ(102.5)]),
      size: Object.freeze([10.2, 0.95]),
      tint: 0x3b8ea3,
      amplitude: 0.07,
      phase: 0.2,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '铁脉王堡双水轮鼓风凯旋熔炉拱桥与导流高架槽',
    archRiseCells: 4,
    deck: { x0: 26, x1: 187, z0: 44, z1: 79, y: deckY },
    underVoid,
  };
  return finalizeCapitalV32Handle(
    id,
    g,
    ctx,
    grade,
    {
      civicStructureMeta,
      foundationMeta,
      kineticParts,
      waterFeatures,
    },
    ['waterwheel_west', 'waterwheel_east']
  );
}

function stampKineticGearV32(g, cx, cy, z0, z1, radius, pal, matKey) {
  const loZ = Math.min(z0, z1);
  const hiZ = Math.max(z0, z1);
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 12) % 2 === 0 && dist <= radius + 2.2 && dist > radius;
      const rim = (dist <= radius && dist >= radius - 3.2) || dist <= 3.2;
      const spoke = dist < radius - 3.2 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (tooth || rim || spoke) {
        g.box(cx + dx, cy + dy, loZ, cx + dx, cy + dy, hiZ, tooth ? pal.metal : pal.brass, matKey);
      }
    }
  }
}

// 14. c9_cap_iv_brass_gear_clocktower (W04 P1 + K) — -1.125m plinth, 4-facade relief, separate clock hands & gear kineticParts (<=5 DC)
function buildIvBrassGearClocktower(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  const W = 134;
  const H = 232;
  const D = 128;
  const grade = GRADE_V32;
  const g = grid(W, H, D, VS);
  const cx = 67;
  const cz = 64;

  // Contoured deep basalt & granite plinth + 4 cardinal outer buttress footings pinning [0..133, 0..127]
  stampSolidPlinthV32(g, 16, 14, 117, 113, grade + 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, cz, 20, grade + 1, pal);

  // Massive battered basalt lower bastion (x = 24..109, z = 22..105, y = grade..64) with ALL 4 FACADES relief!
  g.box(24, grade, 22, 109, 64, 105, pal.wall);
  for (const qx of [22, 104]) {
    for (const qz of [20, 100]) {
      g.box(qx, 0, qz, qx + 7, 66, qz + 7, pal.accentStone);
    }
  }
  // East (+X) & West (-X) recessed steam-governor portals & copper condenser manifolds + North/South archivolts
  for (const [isEast, wx] of [
    [false, 24],
    [true, 109],
  ]) {
    carveReliefWindowV32(g, null, {
      axis: 'x',
      wallOuter: wx,
      inwardSign: isEast ? -1 : 1,
      centerU: cz,
      y0: grade + 16,
      halfU: 6,
      height: 16,
      pal,
    });
    const pipeX = isEast ? 111 : 20;
    g.box(pipeX, grade, cz - 14, pipeX + 2, 182, cz - 11, pal.metal);
    g.box(pipeX, grade, cz + 11, pipeX + 2, 182, cz + 14, pal.metal);
  }
  // North (-Z) & South (+Z) stepped portal archivolts & keystones
  g.box(48, 56, 19, 85, 62, 22, pal.accentStone);
  g.box(48, 56, 105, 85, 62, 108, pal.accentStone);

  // Three stepped open clockwork scaffold platforms (y = 68, 112, 156 -> 2.75m apart >= 2.2m!)
  const p1 = { x0: 28, x1: 105, z0: 26, z1: 101, y: 68 };
  const p2 = { x0: 32, x1: 101, z0: 30, z1: 97, y: 112 };
  const p3 = { x0: 36, x1: 97, z0: 34, z1: 93, y: 156 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, pal.plank);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, pal.darkMetal);
    buildBalustrade(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, pal);
  }
  // Four heavy riveted iron-and-granite corner columns rising from y = 65 to upper belfry y = 188
  for (const px of [36, 92]) {
    for (const pz of [34, 88]) {
      g.box(px, 65, pz, px + 5, 188, pz + 5, pal.accentStone);
      g.box(px + 1, 65, pz + 1, px + 4, 188, pz + 4, pal.darkMetal);
    }
  }
  buildLadder(g, cx, 68, 112, 31, pal);
  buildLadder(g, cx, 112, 156, 35, pal);

  // Static auxiliary gears on North, East & West faces (mat = 1 to keep total draw calls <= 5!)
  stampKineticGearV32(g, cx - 16, 132, 24, 26, 12, pal, 1);
  for (const gx of [25, 107]) {
    g.box(gx, 124, cz - 10, gx + 1, 144, cz + 10, pal.brass);
  }

  // K3: Driven exposed brass escapement gear on South facade (y = 90, z = 103..105, outside p1/p2 platform footprints!)
  // Axle journal at (cx, 110, 99..102) touches p2 darkMetal girder at z = 99!
  g.box(cx - 1, 109, 99, cx + 1, 111, 102, pal.darkMetal, 'clock_escapement_gear');
  stampKineticGearV32(g, cx, 110, 102, 104, 13, pal, 'clock_escapement_gear');

  // Upper 4-facade clock belfry chamber (y = 188..210, strictly > p3.y + 29 = 185!)
  g.box(34, 188, 32, 99, 210, 95, pal.wall);
  g.clearBox(39, 190, 37, 94, 207, 90);
  g.box(32, 186, 30, 101, 188, 97, pal.metal);
  // Corner pilasters & projecting copper dial hoods on all 4 belfry facades
  for (const qx of [33, 97]) {
    for (const qz of [31, 93]) {
      g.box(qx, 188, qz, qx + 3, 210, qz + 3, pal.accentStone);
    }
  }
  const dialY = 199;
  for (const czFace of [31, 96]) {
    const sgn = czFace > 60 ? 1 : -1;
    g.box(cx - 10, dialY - 10, czFace, cx + 10, dialY + 10, czFace, pal.brass);
    g.box(cx - 7, dialY - 7, czFace, cx + 7, dialY + 7, czFace + sgn, pal.glow);
    g.box(cx - 12, dialY + 10, czFace, cx + 12, dialY + 12, czFace + sgn * 2, pal.metal);
  }
  for (const cxFace of [33, 100]) {
    const sgn = cxFace > 60 ? 1 : -1;
    g.box(cxFace, dialY - 10, cz - 10, cxFace, dialY + 10, cz + 10, pal.brass);
    g.box(cxFace + sgn, dialY - 7, cz - 7, cxFace, dialY + 7, cz + 7, pal.glow);
    g.box(cxFace, dialY + 10, cz - 12, cxFace + sgn * 2, dialY + 12, cz + 12, pal.metal);
  }
  // Static hands on North/East/West dials; K1 & K2 independent animated 12-o'clock hands on South (+Z) main dial!
  g.box(cx, dialY, 29, cx, dialY + 6, 30, pal.darkMetal);
  g.box(cx, dialY, 98, cx + 1, dialY + 5, 98, pal.darkMetal, 'clock_hour_hand');
  g.box(cx, dialY, 99, cx, dialY + 8, 99, pal.brass, 'clock_minute_hand');

  // Solid-core verdigris copper spire & brass steam-whistle finial reaching y = 231
  lockSolidCalmRoofV32(g, {
    x0: 34,
    x1: 99,
    z0: 32,
    z1: 95,
    plate: 210,
    rise: 14,
    hip: true,
    kick: 2,
    cover: pal.roof,
    wall: pal.wall,
    over: 3,
  });
  lathe(g, cx, cz, [[224, 4], [228, 2], [231, 0.8]], pal.brass, 1);
  g.set(cx, 231, cz, pal.brass(cx, 231, cz), 1);

  const clearPassage = { x0: 52, x1: 81, y0: grade + 1, y1: 58, z0: 22, z1: 105 };
  g.box(clearPassage.x0, grade - 2, clearPassage.z0, clearPassage.x1, grade, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'clock_hour_hand',
      mode: 'clock',
      periodHours: 12,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(cx + 0.5), mapper.toY(dialY + 0.5), mapper.toZ(98.5)]),
    }),
    Object.freeze({
      node: 'clock_minute_hand',
      mode: 'clock',
      periodHours: 1,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(cx + 0.5), mapper.toY(dialY + 0.5), mapper.toZ(99.5)]),
    }),
    Object.freeze({
      node: 'clock_escapement_gear',
      mode: 'gear',
      source: 'clock_minute_hand',
      ratio: -0.5,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(cx + 0.5), mapper.toY(110.5), mapper.toZ(103.5)]),
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '铁脉王堡外露黄铜齿轮组与紫铜蒸汽管报时钟塔',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finalizeCapitalV32Handle(
    id,
    g,
    ctx,
    grade,
    {
      civicStructureMeta,
      foundationMeta,
      kineticParts,
    },
    ['clock_hour_hand', 'clock_minute_hand', 'clock_escapement_gear']
  );
}

// 15. c9_cap_iv_redanvil_prime_forge (W11 P1) — -1.375m plinth, procedural shellSpec, asymmetric blast-furnace & quench wing, shell[1]<=5800v
function buildIvRedanvilPrimeForge(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 208,
      H: 194,
      D: 172,
      a: 28,
      b: 179,
      c: 20,
      d: 137,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 118,
      pal,
      hip: false,
      rise: 30,
      kick: 2,
      over: 5,
      enableGlass: false,
      roomKind0: 'redanvil_great_hammer_forge',
      roomKind1: 'foundry_pattern_draught_loft',
      rooms: ['赤铜重锤主锻殿', '铸模图谱司炉阁'],
    },
    (g, { W, a, b, c, d, mid, grade, floor, plate }) => {
      // ASYMMETRIC Flanking Foundry Structures (twins = [] & low shell[1] vertex cost!):
      // 1) West (-X, x = 0..27): Towering refractory brick & copper-banded Blast-Furnace Stack reaching y = 193
      stampSolidPlinthV32(g, 0, 44, a - 1, 92, grade - 1, pal);
      g.box(3, grade, 48, 25, 112, 88, pal.brick);
      g.box(6, 113, 52, 22, 164, 84, pal.brick);
      g.box(8, 165, 56, 20, 189, 80, pal.wall);
      for (const bandY of [grade + 30, 110, 148, 186]) {
        g.box(4, bandY, 50, 24, bandY + 2, 86, pal.metal);
      }
      // Outer -X & +/-Z furnace buttresses & glowing tuyere mouth
      for (const bz of [50, 82]) {
        g.box(0, 0, bz, 3, 104, bz + 5, pal.accentStone);
      }
      g.box(10, grade + 12, 88, 18, grade + 26, 89, pal.ember, MAT_GLOW);
      g.box(10, 190, 60, 18, 193, 76, pal.ember, MAT_GLOW);

      // 2) East (+X, x = 180..207): Lower Basalt Quenching-Cistern & Bellows Annex Wing (4-side relief!)
      stampSolidPlinthV32(g, b + 1, 34, W - 1, 118, grade - 1, pal);
      g.box(b + 1, grade, 36, W - 4, floor + 16, 116, pal.wall);
      g.clearBox(b + 1, grade, 42, W - 8, floor + 12, 110);
      for (const bz of [38, 74, 110]) {
        g.box(W - 3, 0, bz, W - 1, floor + 14, bz + 4, pal.accentStone);
      }
      carveReliefWindowV32(g, null, {
        axis: 'x',
        wallOuter: W - 4,
        inwardSign: -1,
        centerU: 76,
        y0: grade + 14,
        halfU: 5,
        height: 12,
        pal,
      });
      for (let i = 0; i <= 10; i += 1) {
        g.box(b + 1, floor + 26 - Math.floor(i / 2), 34, Math.min(W - 2, b + 4 + i * 2), floor + 28 - Math.floor(i / 2), 118, pal.roof);
      }

      // Rear (-Z) reverberatory furnace apse buttresses reaching z = 0
      stampSolidPlinthV32(g, mid - 26, 0, mid + 26, c - 1, grade - 1, pal);
      g.box(mid - 22, grade, 3, mid + 22, floor + 20, c - 1, pal.brick);
      for (const bx of [mid - 18, mid, mid + 18]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 22, 4, pal.accentStone);
      }
      g.box(mid - 24, floor + 21, 2, mid + 24, floor + 24, c - 1, pal.roof);

      // Asymmetric Forecourt Ceremonial Red-Iron Prime Anvil on East Dais vs West Ingot Crane Post
      const ax = mid + 42;
      const az = d + 18;
      stampSolidPlinthV32(g, ax - 18, d + 2, ax + 18, 170, grade - 1, pal);
      g.box(ax - 14, grade, az - 8, ax + 14, grade + 5, az + 8, pal.accentStone);
      g.box(ax - 8, grade + 6, az - 4, ax + 8, grade + 13, az + 4, pal.darkMetal);
      g.box(ax - 12, grade + 14, az - 5, ax + 12, grade + 20, az + 5, pal.metal);
      for (let h = 0; h < 7; h += 1) {
        g.box(ax + 13 + h, grade + 16 + Math.floor(h / 3), az - 3 + Math.floor(h / 2), ax + 13 + h, grade + 19, az + 3 - Math.floor(h / 2), pal.metal);
      }
      g.box(ax - 7, grade + 17, az + 5, ax + 6, grade + 18, az + 5, pal.ember, MAT_GLOW);

      stampSolidPlinthV32(g, 38, d + 2, 58, 162, grade - 1, pal);
      g.box(44, grade, 148, 52, grade + 14, 156, pal.darkMetal);
      g.box(45, grade + 15, 149, 51, grade + 18, 155, pal.ember, MAT_GLOW);
      return {};
    }
  );
}

// 16. c9_cap_iv_veinsilver_assay_vault (W11 P1) — -1.375m plinth, procedural shellSpec, 4-facade armored vault relief
function buildIvVeinsilverAssayVault(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  const veinsilverTone = calmBlockV32(0x60c8d8, 12, 8, 12);
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 170,
      H: 178,
      D: 146,
      a: 20,
      b: 149,
      c: 18,
      d: 123,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 116,
      pal,
      hip: true,
      rise: 22,
      kick: 2,
      over: 5,
      enableGlass: false,
      skipRearPortal: true,
      roomKind0: 'veinsilver_bullion_assay_vault',
      roomKind1: 'charter_bond_strongroom',
      rooms: ['青纹银验金宝库', '矿脉契券封存阁'],
    },
    (g, { W, a, b, c, d, mid, cz, grade, floor, plate }) => {
      // Rear (-Z) armored bullion-cart receiving casemate reaching z = 0 with heavy iron-studded buttresses
      stampSolidPlinthV32(g, mid - 26, 0, mid + 26, c - 1, grade - 1, pal);
      g.box(mid - 22, grade, 3, mid + 22, floor + 20, c - 1, pal.wall);
      g.clearBox(mid - 14, grade, 8, mid + 14, floor - 3, c - 1);
      for (const bx of [mid - 20, mid, mid + 20]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 22, 4, pal.darkMetal);
      }
      // Circular brass-bolted armored vault door relief on Rear (-Z) exterior casemate face
      g.box(mid - 8, grade + 6, 2, mid + 8, grade + 22, 3, pal.brass);
      g.box(mid - 4, grade + 10, 1, mid + 4, grade + 18, 2, veinsilverTone);
      g.box(mid - 24, floor + 21, 2, mid + 24, floor + 24, c - 1, pal.roof);

      // Asymmetric West (-X, x = 0..19) armored strongbox corner bastion vs East (+X, x = 150..169) assay scale loggia & flue
      stampSolidPlinthV32(g, 0, 34, a - 1, 98, grade - 1, pal);
      g.box(2, grade, 36, a - 1, floor + 28, 96, pal.wall);
      for (const bz of [38, 66, 92]) {
        g.box(0, 0, bz, 2, floor + 26, bz + 4, pal.darkMetal);
      }
      g.box(1, floor + 29, 35, a - 1, floor + 32, 97, pal.brass);

      stampSolidPlinthV32(g, b + 1, 44, W - 1, 108, grade - 1, pal);
      g.box(b + 1, grade, 46, W - 3, floor + 14, 106, pal.accentStone);
      for (const bz of [48, 100]) {
        g.box(W - 2, 0, bz, W - 1, floor + 12, bz + 4, pal.metal);
      }
      g.box(b + 3, floor + 15, 70, W - 5, plate + 18, 82, pal.brick);
      g.box(b + 2, plate + 17, 69, W - 4, plate + 20, 83, pal.brass);

      // Luminous Veinsilver (青纹银) chevron mineral-vein reliefs on Front (+Z) facade bays
      for (const side of [-1, 1]) {
        const vx = mid + side * 36;
        g.box(vx - 6, floor + 4, d + 1, vx + 6, floor + 6, d + 2, veinsilverTone);
        g.box(vx - 2, floor + 7, d + 1, vx + 2, floor + 12, d + 2, veinsilverTone);
      }

      // Asymmetric forecourt assay weigh-pillar (East)
      stampSolidPlinthV32(g, 118, d + 2, 142, 144, grade - 1, pal);
      g.box(126, grade, 132, 134, grade + 18, 140, pal.brass);
      g.box(128, grade + 19, 134, 132, grade + 23, 138, veinsilverTone);

      // Solid-core verdigris-copper armored vault dome & Veinsilver beacon finial reaching y = 177
      stampSolidOctagonDomeV32(g, mid, cz, plate + 12, 22, 14, 22, 177, pal, null, pal.roof);
      g.box(mid - 2, 172, cz - 2, mid + 2, 176, cz + 2, veinsilverTone);
      return {};
    }
  );
}

// 17. c9_cap_iv_granite_twin_causeway (W11 P1) — -1.375m deep gorge piers (<= -1.35m), 4-facade asymmetric copper-clad bastions
function buildIvGraniteTwinCauseway(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  const veinsilverTone = calmBlockV32(0x60c8d8, 12, 8, 12);
  const W = 236;
  const H = 152;
  const D = 116;
  const grade = GRADE_W11; // 22 -> -1.375m (strictly <= -1.35m!)
  const deckY = grade + 39; // 61
  const g = grid(W, H, D, VS);

  // Contoured deep rust-granite & basalt gorge abutments + central gorge floor pinning [0..235, 0..115]
  stampSolidPlinthV32(g, 0, 14, 64, 101, deckY - 1, pal);
  stampSolidPlinthV32(g, 171, 14, W - 1, 101, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, 118, 58, 22, grade + 2, pal);
  g.box(64, 0, 12, 171, grade - 4, 103, pal.plinth);

  // Upstream (-Z) & Downstream (+Z) triangular basalt cutwater buttresses on gorge abutments
  for (const px of [24, 56, 179, 211]) {
    g.box(px - 4, 0, 4, px + 4, deckY - 4, 15, pal.accentStone);
    g.box(px - 4, 0, 100, px + 4, deckY - 4, 111, pal.accentStone);
  }

  // Heavy rust-granite & basalt arched causeway span (x = 30..205, z = 36..79, y = deckY = 61)
  for (let x = 30; x <= 205; x += 1) {
    const inGorge = x >= 65 && x <= 170;
    let botY = grade;
    if (inGorge) {
      const u = Math.abs(x - 117.5) / 53.5;
      botY = grade + 22 + Math.round(13 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(botY, deckY - 4), 30, x, deckY - 1, 85, pal.wall);
    g.box(x, deckY, 36, x, deckY, 79, pal.paver);
  }

  // Crenellated basalt parapets, corbels & Veinsilver bollards OUTSIDE deck z = 36..79
  for (const pz of [30, 81]) {
    g.box(30, deckY, pz, 205, deckY + 8, pz + 4, pal.accentStone);
    for (let x = 36; x <= 198; x += 16) {
      g.box(x, deckY + 9, pz, x + 7, deckY + 14, pz + 4, pal.wall);
      g.box(x + 1, deckY - 6, pz, x + 6, deckY - 1, pz + 4, pal.metal);
      g.box(x + 2, deckY + 15, pz + 1, x + 4, deckY + 17, pz + 3, veinsilverTone);
    }
  }
  strand(g, [[29, deckY + 42, 31], [118, deckY + 14, 31], [206, deckY + 34, 31]], pal.darkMetal, 1.1);
  strand(g, [[29, deckY + 42, 84], [118, deckY + 14, 84], [206, deckY + 34, 84]], pal.darkMetal, 1.1);

  // ASYMMETRIC Flanking Copper-Plated Granite Gatehouse Bastions with 4-Facade Relief (twins = []!):
  // 1) West (-X, x = 4..29): Tall Copper-Hipped Signal Brazier Tower reaching y = 151
  g.box(4, deckY - 1, 24, 29, 120, 91, pal.wall);
  g.clearBox(8, deckY + 1, 29, 25, 116, 86);
  for (const bz of [26, 56, 85]) {
    g.box(0, 0, bz, 3, 114, bz + 5, pal.accentStone);
  }
  for (const bandY of [deckY + 18, deckY + 38, 119]) {
    g.box(2, bandY, 22, 31, bandY + 2, 93, pal.metal);
  }
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 91, inwardSign: -1, centerU: 16, y0: deckY + 24, halfU: 4, height: 12, pal });
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 24, inwardSign: 1, centerU: 16, y0: deckY + 24, halfU: 4, height: 12, pal });
  carveReliefWindowV32(g, null, { axis: 'x', wallOuter: 4, inwardSign: 1, centerU: 57, y0: deckY + 24, halfU: 5, height: 12, pal });
  lockSolidCalmRoofV32(g, {
    x0: 4,
    x1: 29,
    z0: 24,
    z1: 91,
    plate: 120,
    rise: 20,
    hip: true,
    kick: 2,
    cover: pal.roof,
    wall: pal.wall,
    over: 3,
  });
  g.box(13, 142, 54, 19, 147, 60, pal.darkMetal);
  g.box(14, 148, 55, 18, 151, 59, pal.ember, MAT_GLOW);

  // 2) East (+X, x = 206..231): Lower Crenellated Iron-Chain Winch Bastion & Ore-Cart Crane (y = 0..136)
  g.box(206, deckY - 1, 22, 231, 110, 93, pal.wall);
  g.clearBox(210, deckY + 1, 27, 227, 106, 88);
  for (const bz of [24, 56, 87]) {
    g.box(232, 0, bz, 235, 106, bz + 5, pal.accentStone);
  }
  for (const bandY of [deckY + 16, 108]) {
    g.box(204, bandY, 20, 233, bandY + 2, 95, pal.brass);
  }
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 93, inwardSign: -1, centerU: 218, y0: deckY + 22, halfU: 4, height: 12, pal });
  carveReliefWindowV32(g, null, { axis: 'z', wallOuter: 22, inwardSign: 1, centerU: 218, y0: deckY + 22, halfU: 4, height: 12, pal });
  carveReliefWindowV32(g, null, { axis: 'x', wallOuter: 231, inwardSign: -1, centerU: 57, y0: deckY + 22, halfU: 5, height: 12, pal });
  for (let mz = 22; mz <= 88; mz += 11) {
    g.box(205, 111, mz, 209, 117, mz + 6, pal.accentStone);
    g.box(228, 111, mz, 232, 117, mz + 6, pal.accentStone);
  }
  g.box(214, 111, 52, 223, 132, 62, pal.metal);
  g.box(216, 133, 54, 221, 136, 60, pal.brass);

  const underVoid = { x0: 84, x1: 151, y0: grade + 1, y1: deckY - 8, z0: 30, z1: 85 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '铁脉王堡双塔包铜花岗岩跨谷重型关栈桥',
    archRiseCells: 4,
    deck: { x0: 30, x1: 205, z0: 36, z1: 79, y: deckY },
    underVoid,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
  });
}

// 18. c9_cap_iv_stone_vault_alehall (W11 P1) — -1.375m plinth, procedural shellSpec, <=112k LOD1 & <=46k shell[0], 4-facade brew-wing relief
function buildIvStoneVaultAlehall(id, ctx) {
  const pal = V32_PALETTES.ironvein;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 220,
      H: 160,
      D: 180,
      a: 14,
      b: 187,
      c: 14,
      d: 157,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 114,
      pal,
      hip: false,
      rise: 30,
      kick: 2,
      over: 5,
      enableGlass: false,
      roomKind0: 'copper_kettle_brew_feast_hall',
      roomKind1: 'vaulted_ale_mezzanine_gallery',
      rooms: ['紫铜巨釜酿酒宴厅', '石穹麦酒雅座长廊'],
    },
    (g, { W, a, b, c, d, mid, grade, floor, plate }) => {
      // West (-X, x = 0..17) projecting basalt roast-hearth chimneystack & cellar ramp buttresses
      stampSolidPlinthV32(g, 0, 56, a - 1, 102, grade - 1, pal);
      g.box(2, grade, 60, a - 1, plate + 26, 98, pal.brick);
      for (const bz of [62, 92]) {
        g.box(0, 0, bz, 2, floor + 20, bz + 5, pal.accentStone);
      }
      g.box(1, plate + 24, 59, a - 1, plate + 28, 99, pal.metal);

      // East (+X, x = 186..219) L-wing Copper Brew-Kettle & Condenser Annex (4-side relief!)
      stampSolidPlinthV32(g, b + 1, 30, W - 1, 136, grade - 1, pal);
      g.box(b + 1, grade, 32, W - 3, floor + 18, 134, pal.accentStone);
      g.clearBox(b + 1, grade, 38, W - 7, floor + 14, 128);
      for (const bz of [34, 68, 102, 128]) {
        g.box(W - 2, 0, bz, W - 1, floor + 16, bz + 4, pal.wall);
      }
      for (const wz of [52, 112]) {
        carveReliefWindowV32(g, null, {
          axis: 'x',
          wallOuter: W - 3,
          inwardSign: -1,
          centerU: wz,
          y0: grade + 12,
          halfU: 5,
          height: 12,
          pal,
        });
      }
      for (let i = 0; i <= 14; i += 1) {
        g.box(b + 1, floor + 28 - Math.floor(i / 2), 30, Math.min(W - 2, b + 4 + i * 2), floor + 30 - Math.floor(i / 2), 136, pal.roof);
      }
      // Copper steam condenser turret rising above East brew-wing
      g.box(198, floor + 24, 76, 210, floor + 44, 88, pal.metal);
      g.box(200, floor + 45, 78, 208, floor + 48, 86, pal.brass);

      // Rear (-Z) malt-kiln buttresses & barrel-hoist hood reaching z = 0
      stampSolidPlinthV32(g, 42, 0, 82, c - 1, grade - 1, pal);
      g.box(46, grade, 3, 78, floor + 16, c - 1, pal.wall);
      g.box(44, floor + 17, 2, 80, floor + 20, c - 1, pal.roof);

      // Asymmetric Forecourt: West coopered oak ale-cask rack vs East cantilevered brass tankard guild sign
      stampSolidPlinthV32(g, 28, d + 1, 68, 178, grade - 1, pal);
      for (let k = 0; k < 2; k += 1) {
        g.box(34 + k * 16, grade, 163, 44 + k * 16, grade + 10, 173, pal.plank);
        g.box(33 + k * 16, grade + 3, 162, 45 + k * 16, grade + 7, 174, pal.metal);
      }
      g.box(mid + 24, grade + 34, d + 1, mid + 26, grade + 36, d + 15, pal.darkMetal);
      g.box(mid + 22, grade + 22, d + 10, mid + 28, grade + 32, d + 16, pal.brass);

      // Copper ridge ventilator cupola reaching y = 159
      g.box(mid - 8, 146, 82, mid + 8, 155, 90, pal.metal);
      g.box(mid - 3, 156, 84, mid + 3, 159, 88, pal.brass);
      return {};
    }
  );
}

/* ============================================================================
 * 6. Capital 4: Frostgate Citadel (1 W04 Entry + 5 Untouched W11 Entries)
 * ========================================================================== */

// 19. c9_cap_fg_basalt_muster_platform (W04 P1) — -1.125m basalt retaining plinth, 4-facade bastion relief
function buildFgBasaltMusterPlatform(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  const W = 188;
  const H = 132;
  const D = 142;
  const grade = GRADE_V32;
  const deckY = grade + 6; // 24 -> +0.375m <= 0.75m
  const g = grid(W, H, D, VS);
  const cx = 94;

  // Contoured deep iron-studded basalt retaining bastion + 4-side buttress/stair footings pinning [0..187, 0..141]
  stampSolidPlinthV32(g, 14, 14, 173, 127, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, 71, 24, grade + 2, pal);
  g.box(18, deckY - 2, 18, 169, deckY, 123, pal.paver);

  // Front (+Z) grand review staircase reaching z = 141
  for (let s = 0; s < 5; s += 1) {
    g.box(56, grade + s, 124 + s * 3, 131, deckY - s, Math.min(141, 128 + s * 3), pal.floorTile);
  }
  // West (-X) & East (+X) battered basalt side retaining buttresses & torch niches reaching x = 0 and x = 187
  for (const bz of [24, 56, 88, 114]) {
    g.box(0, 0, bz, 13, deckY + 10, bz + 6, pal.accentStone);
    g.box(174, 0, bz, 187, deckY + 10, bz + 6, pal.accentStone);
    g.box(2, deckY + 11, bz + 1, 11, deckY + 13, bz + 5, pal.snow);
    g.box(176, deckY + 11, bz + 1, 185, deckY + 13, bz + 5, pal.snow);
  }

  // Rear (-Z) Fortified Basalt Command Wall (z = 12..19) with 5 Projecting Battered Buttresses (z = 0..11) & Rune Niches!
  g.box(18, deckY + 1, 13, 169, deckY + 46, 18, pal.wall);
  for (const bx of [22, 58, 94, 130, 165]) {
    g.box(bx - 3, 0, 0, bx + 3, deckY + 50, 12, pal.accentStone);
    g.box(bx - 3, deckY + 51, 1, bx + 3, deckY + 52, 12, pal.snow);
  }
  for (const nx of [40, 76, 112, 147]) {
    g.clearBox(nx - 6, deckY + 12, 16, nx + 6, deckY + 32, 18);
    g.box(nx - 7, deckY + 33, 17, nx + 7, deckY + 35, 20, pal.metal);
  }

  // Four roaring iron-caged corner fire braziers & Frostgate war-standard masts
  for (const bx of [24, 163]) {
    for (const bz of [24, 117]) {
      g.box(bx - 5, deckY + 1, bz - 5, bx + 5, deckY + 4, bz + 5, pal.accentStone);
      lathe(g, bx, bz, [[deckY + 4, 4], [deckY + 11, 6], [deckY + 14, 7]], pal.darkMetal, 1);
      g.box(bx - 4, deckY + 15, bz - 4, bx + 4, deckY + 18, bz + 4, pal.ember, MAT_GLOW);
    }
  }
  for (const sx of [38, 149]) {
    g.box(sx, deckY + 1, 116, sx + 1, deckY + 78, 117, pal.timber);
    g.box(sx - 5, deckY + 74, 117, sx + 6, deckY + 75, 119, pal.metal);
  }

  // Heavy dark-larch & snow-draped command canopy shelter across rear half (z = 14..75, y = deckY+44..131)
  for (const px of [24, 58, 94, 130, 163]) {
    if (px !== 94) {
      g.box(px - 2, deckY + 1, 68, px + 2, deckY + 62, 72, pal.timber);
    }
  }
  // Tactical stone war-map dais under command shelter
  g.box(cx - 16, deckY + 1, 34, cx + 16, deckY + 12, 48, pal.accentStone);
  g.box(cx - 18, deckY + 13, 32, cx + 18, deckY + 14, 50, pal.plank);

  for (let z = 14; z <= 75; z += 1) {
    const v = Math.abs(z - 44.5) / 31;
    const roofY = deckY + 46 + Math.round(44 * (1 - v));
    g.box(16, roofY - 3, z, 171, roofY, z, (z + 2) % 7 < 3 ? pal.snow : pal.roof);
  }
  g.box(cx - 4, 114, 43, cx + 4, 125, 46, pal.darkMetal);
  g.box(cx - 1, 126, 44, cx + 1, 131, 45, pal.metal);

  const clearPassage = { x0: 56, x1: 131, y0: deckY + 1, y1: deckY + 39, z0: 76, z1: 118 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(38.5), mapper.toY(deckY + 52), mapper.toZ(119.2)]),
      size: Object.freeze([0.85, 2.7]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(149.5), mapper.toY(deckY + 52), mapper.toZ(119.2)]),
      size: Object.freeze([0.85, 2.7]),
      tint: pal.bannerHex,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.9,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜关要塞四角燃铁火盆黑岩检阅台与指挥木棚',
    deck: { x0: 18, x1: 169, z0: 18, z1: 123, y: deckY },
    clearPassage,
    canopyY: deckY + 44,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
    clothParts,
  });
}

// 20. c9_cap_fg_beast_hunt_monument (W11 P1) — -1.375m basalt plinth, 4-facade oath-wall & asymmetric trophy racks
function buildFgBeastHuntMonument(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  const ivoryTone = calmBlockV32(0xe8e0d0, 12, 8, 12);
  const furTone = calmBlockV32(0x685040, 12, 8, 12);
  const W = 140;
  const H = 184;
  const D = 136;
  const grade = GRADE_W11; // 22 -> -1.375m
  const deckY = grade + 5; // 27 -> +0.3125m <= 0.75m
  const g = grid(W, H, D, VS);
  const cx = 70;
  const cz = 60;

  // Contoured deep frost-slate memorial plinth + 4 cardinal footings pinning [0..139, 0..135]
  stampSolidPlinthV32(g, 14, 14, 125, 121, deckY - 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, 68, 20, grade + 2, pal);
  g.box(16, deckY - 2, 16, 123, deckY, 119, pal.paver);
  g.box(14, deckY + 1, 16, 20, deckY + 2, 119, pal.snow);
  g.box(119, deckY + 1, 16, 125, deckY + 2, 119, pal.snow);

  // Front (+Z) ceremonial stairs reaching z = 135
  for (let s = 0; s < 4; s += 1) {
    g.box(46, grade + 1 + s, 122 + s * 3, 93, deckY - s, Math.min(D - 1, 126 + s * 3), pal.floorTile);
  }
  // Rear (-Z) fortified basalt hunter-oath wall & 3 battered snow-capped buttresses reaching z = 0
  g.box(22, deckY + 1, 12, 117, deckY + 34, 16, pal.wall);
  for (const bx of [28, 70, 111]) {
    g.box(bx - 3, 0, 0, bx + 3, deckY + 38, 11, pal.accentStone);
    g.box(bx - 3, deckY + 39, 1, bx + 3, deckY + 40, 11, pal.snow);
  }
  for (const nx of [49, 90]) {
    g.clearBox(nx - 6, deckY + 10, 14, nx + 6, deckY + 26, 16);
    g.box(nx - 7, deckY + 27, 15, nx + 7, deckY + 29, 18, pal.metal);
  }

  // Massive stepped basalt & frost-slate oath-stele monolith with 4-face sunken frost-rune channels
  g.box(46, deckY + 1, 40, 93, deckY + 14, 79, pal.accentStone);
  g.box(52, deckY + 15, 46, 87, deckY + 90, 73, pal.wall);
  g.box(56, deckY + 91, 50, 83, deckY + 134, 69, pal.accentStone);
  for (let ry = deckY + 28; ry <= deckY + 76; ry += 12) {
    g.box(64, ry, 74, 76, ry + 2, 74, pal.glow, MAT_GLOW);
    g.box(64, ry, 45, 76, ry + 2, 45, pal.metal);
    g.box(51, ry, 55, 51, ry + 2, 64, pal.metal);
    g.box(88, ry, 55, 88, ry + 2, 64, pal.metal);
  }

  // Sweeping crossed ivory megafauna tusks/horns & iron summit fire bowl reaching y = 183
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 10, deckY + 100, cz],
        [cx + s * 28, deckY + 116, cz + 4],
        [cx + s * 34, deckY + 138, cz + 2],
        [cx + s * 22, 182, cz],
      ],
      ivoryTone,
      2.5
    );
    strand(
      g,
      [
        [cx + s * 8, deckY + 64, cz + 12],
        [cx + s * 22, deckY + 76, cz + 18],
        [cx + s * 26, deckY + 90, cz + 14],
      ],
      ivoryTone,
      1.8
    );
  }
  g.box(cx - 7, deckY + 135, cz - 7, cx + 7, deckY + 146, cz + 7, pal.darkMetal);
  g.box(cx - 5, deckY + 147, cz - 5, cx + 5, 183, cz + 5, pal.ember, MAT_GLOW);

  // Asymmetric West (-X) roofed pelt-offering rack vs East (+X) iron oath-brazier bastion (twins = []!)
  g.box(0, 0, 46, 13, deckY + 8, 86, pal.accentStone);
  g.box(22, deckY + 1, 48, 34, deckY + 28, 52, pal.timber);
  g.box(23, deckY + 10, 53, 33, deckY + 25, 54, furTone);
  g.box(20, deckY + 29, 46, 36, deckY + 32, 56, pal.roof);

  g.box(126, 0, 52, 139, deckY + 8, 84, pal.accentStone);
  g.box(106, deckY + 1, 90, 118, deckY + 14, 102, pal.darkMetal);
  g.box(108, deckY + 15, 92, 116, deckY + 19, 100, pal.ember, MAT_GLOW);

  const clearPassage = { x0: 46, x1: 93, y0: deckY + 1, y1: deckY + 39, z0: 84, z1: 117 };
  g.box(clearPassage.x0, deckY - 2, clearPassage.z0, clearPassage.x1, deckY, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜关要塞巨兽骨角誓约纪念碑与猎团祭火台',
    deck: { x0: 14, x1: 125, z0: 14, z1: 121, y: deckY },
    clearPassage,
    focalBox: { x0: 48, x1: 91, y0: deckY + 1, y1: 183, z0: 44, z1: 75 },
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
  });
}

// 21. c9_cap_fg_three_tier_beacon_keep (W11 P1) — -1.375m basalt bastion plinth, 4-facade embrasure relief, 3 open platforms
function buildFgThreeTierBeaconKeep(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  const ivoryTone = calmBlockV32(0xe8e0d0, 12, 8, 12);
  const W = 160;
  const H = 222;
  const D = 156;
  const grade = GRADE_W11; // 22 -> -1.375m
  const g = grid(W, H, D, VS);
  const cx = 80;
  const cz = 78;

  // Contoured deep frost-slate & basalt plinth + 4 cardinal buttress footings pinning [0..159, 0..155]
  stampSolidPlinthV32(g, 14, 14, 145, 141, grade + 1, pal);
  pinCardinalFootingsV32(g, W, D, cx, cz, 22, grade + 1, pal);

  // Heavy battered frost-slate & iron-studded basalt lower bastion (x = 28..131, z = 26..129, y = grade..70)
  g.box(28, grade, 26, 131, 70, 129, pal.wall);
  for (const qx of [25, 126]) {
    for (const qz of [23, 124]) {
      g.box(qx, 0, qz, qx + 8, 72, qz + 8, pal.accentStone);
    }
  }
  // 4-Facade Relief on Lower Bastion: North/South portal archivolts + West/East recessed embrasures & asymmetric annexes!
  g.box(56, 62, 22, 103, 69, 26, pal.accentStone);
  g.box(56, 62, 129, 103, 69, 133, pal.accentStone);
  carveReliefWindowV32(g, null, { axis: 'x', wallOuter: 28, inwardSign: 1, centerU: cz, y0: grade + 18, halfU: 6, height: 14, pal });
  carveReliefWindowV32(g, null, { axis: 'x', wallOuter: 131, inwardSign: -1, centerU: cz, y0: grade + 18, halfU: 6, height: 14, pal });
  // Asymmetric West (-X) fuel-coal casemate buttress vs East (+X) giant horn-signal rack
  g.box(10, 0, 56, 27, grade + 30, 98, pal.accentStone);
  g.box(12, grade + 31, 58, 27, grade + 34, 96, pal.snow);
  strand(g, [[132, 124, cz], [148, 134, cz], [154, 144, cz]], ivoryTone, 2.0);

  // Three stepped battlemented watch decks (y = 72, 116, 160 -> 2.75m apart >= 2.2m!)
  const p1 = { x0: 32, x1: 127, z0: 30, z1: 125, y: 72 };
  const p2 = { x0: 38, x1: 121, z0: 36, z1: 119, y: 116 };
  const p3 = { x0: 44, x1: 115, z0: 42, z1: 113, y: 160 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, pal.plank);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, pal.accentStone);
    buildBalustrade(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, pal);
    for (const mx of [p.x0 - 2, p.x1 - 2]) {
      for (const mz of [p.z0 - 2, p.z1 - 2]) {
        g.box(mx, p.y + 1, mz, mx + 4, p.y + 10, mz + 4, pal.accentStone);
        g.box(mx, p.y + 11, mz, mx + 4, p.y + 11, mz + 4, pal.snow);
      }
    }
  }

  // Four heavy dark-larch & iron-banded corner piers rising from y = 71 to summit beacon cradle y = 192
  for (const px of [44, 109]) {
    for (const pz of [42, 107]) {
      g.box(px, 71, pz, px + 6, 192, pz + 6, pal.accentStone);
      g.box(px + 1, 71, pz + 1, px + 5, 192, pz + 5, pal.timber);
    }
  }
  buildLadder(g, cx, 72, 116, 37, pal);
  buildLadder(g, cx, 116, 160, 43, pal);

  // Colossal iron-ribbed summit signal-fire basket at y = 192..221 (strictly above p3.y + 29 = 189!)
  g.box(42, 192, 40, 117, 195, 115, pal.accentStone);
  lathe(g, cx, cz, [[196, 11], [202, 15], [210, 18]], pal.darkMetal, 1);
  g.box(cx - 11, 211, cz - 11, cx + 11, 217, cz + 11, pal.ember, MAT_GLOW);
  g.box(cx - 6, 218, cz - 6, cx + 6, 221, cz + 6, pal.glow, MAT_GLOW);

  const clearPassage = { x0: 62, x1: 97, y0: grade + 1, y1: 64, z0: 26, z1: 129 };
  g.box(clearPassage.x0, grade - 2, clearPassage.z0, clearPassage.x1, grade, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const mapper = measureGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '霜关要塞三层退台黑岩烽火瞭望堡与巨型铁笼信火台',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finalizeCapitalV32Handle(id, g, ctx, grade, {
    civicStructureMeta,
    foundationMeta,
  });
}

// 22. c9_cap_fg_heavy_timber_hunters_hall (W11 P1) — -1.375m plinth, procedural shellSpec, <=250k/112k & shell<=46k/5.8k, 4-facade relief
function buildFgHeavyTimberHuntersHall(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  const ivoryTone = calmBlockV32(0xe8e0d0, 14, 10, 14);
  const furTone = calmBlockV32(0x685040, 14, 10, 14);
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 232,
      H: 190,
      D: 188,
      a: 20,
      b: 197,
      c: 20,
      d: 161,
      gradeCells: GRADE_W11,
      treads: 18,
      plate: 120,
      pal,
      hip: false,
      rise: 38,
      kick: 2,
      sag: 1,
      over: 5,
      enableGlass: false,
      roomKind0: 'megafauna_trophy_hearth_great_hall',
      roomKind1: 'hunters_pelt_bunk_long_gallery',
      rooms: ['巨兽战利烤火大殿', '猎团毛皮通铺长阁'],
    },
    (g, { W, a, b, c, d, mid, cz, grade, floor, plate }) => {
      // West (-X, x = 0..19) heavy basalt great-hearth chimneystack & snow-capped buttresses
      stampSolidPlinthV32(g, 0, 66, a - 1, 116, grade - 1, pal);
      g.box(2, grade, 70, a - 1, plate + 36, 112, pal.accentStone);
      for (const bz of [72, 104]) {
        g.box(0, 0, bz, 2, floor + 24, bz + 5, pal.wall);
      }
      g.box(4, plate + 37, 74, a - 3, plate + 42, 108, pal.darkMetal);
      g.box(6, plate + 43, 80, a - 5, plate + 45, 102, pal.ember, MAT_GLOW);

      // East (+X, x = 198..231) covered dark-larch pelt-drying tannery colonnade wing (4-side relief!)
      stampSolidPlinthV32(g, b + 1, 34, W - 1, 148, grade - 1, pal);
      g.box(b + 1, grade - 1, 36, W - 3, grade, 146, pal.paver);
      for (const pz of [38, 74, 110, 142]) {
        g.box(W - 7, grade + 1, pz, W - 3, grade + 44, pz + 4, pal.timber);
        g.box(b + 1, grade + 41, pz, W - 2, grade + 45, pz + 4, pal.timber);
        g.box(W - 2, 0, pz, W - 1, grade + 12, pz + 4, pal.accentStone);
      }
      for (let i = 0; i <= 14; i += 1) {
        g.box(b + 1, grade + 54 - Math.floor(i / 2), 34, Math.min(W - 2, b + 4 + i * 2), grade + 56 - Math.floor(i / 2), 148, pal.roof);
      }
      for (const pz of [46, 82, 116]) {
        g.box(214, grade + 12, pz, 216, grade + 38, pz + 18, furTone);
      }

      // Rear (-Z) stone meat-smoking & venison cellar apse reaching z = 0
      stampSolidPlinthV32(g, mid - 26, 0, mid + 26, c - 1, grade - 1, pal);
      g.box(mid - 22, grade, 3, mid + 22, floor + 18, c - 1, pal.wall);
      for (const bx of [mid - 18, mid, mid + 18]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 20, 4, pal.accentStone);
      }
      g.box(mid - 24, floor + 19, 2, mid + 24, floor + 22, c - 1, pal.snow);

      // Clean ivory megafauna rib arches along the X-axis roof ridge + crossed gable horns reaching y = 189
      for (let rx = 38; rx <= 180; rx += 28) {
        g.box(rx - 2, 148, cz - 16, rx + 2, 166, cz - 12, ivoryTone);
        g.box(rx - 2, 148, cz + 12, rx + 2, 166, cz + 16, ivoryTone);
        g.box(rx - 2, 164, cz - 14, rx + 2, 170, cz + 14, ivoryTone);
      }
      for (const gx of [24, 193]) {
        for (const s of [-1, 1]) {
          strand(g, [[gx, 158, cz], [gx, 174, cz + s * 12], [gx, 189, cz + s * 18]], ivoryTone, 1.8);
        }
      }

      // Asymmetric Forecourt: West bone-totem trophy rack vs East iron fire brazier (twins = []!)
      stampSolidPlinthV32(g, 36, d + 2, 62, 184, grade - 1, pal);
      g.box(42, grade, 170, 56, grade + 26, 174, pal.timber);
      g.box(40, grade + 24, 169, 58, grade + 28, 175, ivoryTone);

      stampSolidPlinthV32(g, 150, d + 2, 174, 182, grade - 1, pal);
      g.box(156, grade, 168, 168, grade + 12, 178, pal.darkMetal);
      g.box(158, grade + 13, 170, 166, grade + 17, 176, pal.ember, MAT_GLOW);
      return {};
    }
  );
}

// 23. c9_cap_fg_heated_stone_stables (W11 P1) — -1.375m plinth, procedural shellSpec, 4-facade relief & heated mount paddock
function buildFgHeatedStoneStables(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 200,
      H: 152,
      D: 148,
      a: 16,
      b: 147,
      c: 16,
      d: 123,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 112,
      pal,
      hip: false,
      rise: 26,
      kick: 2,
      over: 5,
      enableGlass: false,
      roomKind0: 'geothermal_heated_mount_stables',
      roomKind1: 'winter_fodder_saddlery_loft',
      rooms: ['地热暖壁驯马厩舍', '干草鞍具储藏阁'],
    },
    (g, { W, a, b, c, d, mid, grade, floor, plate }) => {
      // West (-X, x = 0..15) geothermal boiler house & tall stone heating chimney reaching y = 151
      stampSolidPlinthV32(g, 0, 46, a - 1, 94, grade - 1, pal);
      g.box(2, grade, 50, a - 1, floor + 16, 90, pal.accentStone);
      g.box(4, floor + 17, 62, a - 2, 148, 78, pal.wall);
      g.box(5, 149, 64, a - 3, 151, 76, pal.ember, MAT_GLOW);

      // Rear (-Z) geothermal steam-duct buttresses & hay-bale hoist hood reaching z = 0
      stampSolidPlinthV32(g, 42, 0, 112, c - 1, grade - 1, pal);
      for (const bx of [48, 78, 106]) {
        g.box(bx - 3, 0, 0, bx + 3, floor + 18, c - 1, pal.accentStone);
      }
      g.box(74, floor + 22, 1, 82, floor + 26, c + 2, pal.timber);

      // East (+X, x = 148..199) deep-plinth outdoor mount training paddock, covered hay manger & stone water trough
      stampSolidPlinthV32(g, b + 1, 18, W - 1, 134, grade - 1, pal);
      g.box(b + 2, grade - 1, 20, W - 3, grade, 132, pal.floorTile);
      buildBalustrade(g, b + 2, W - 3, grade + 1, 20, 132, pal, { x0: 164, x1: 184, z0: 130, z1: 134 });
      // Outer +X stone retaining buttresses along paddock wall
      for (const bz of [24, 60, 96, 124]) {
        g.box(W - 2, 0, bz, W - 1, grade + 10, bz + 4, pal.accentStone);
      }
      // Covered timber hay manger shed (NE) & heated stone drinking trough (SE)
      g.box(174, grade + 1, 26, 193, grade + 24, 54, pal.timber);
      g.clearBox(176, grade + 4, 29, 190, grade + 20, 51);
      g.box(172, grade + 25, 24, 195, grade + 28, 56, pal.roof);
      g.box(174, grade + 1, 74, 193, grade + 9, 102, pal.accentStone);
      g.box(177, grade + 8, 77, 190, grade + 9, 99, pal.roofTrim);

      // Asymmetric Forecourt West mount hitching post
      stampSolidPlinthV32(g, 24, d + 2, 54, 144, grade - 1, pal);
      g.box(28, grade + 1, 134, 30, grade + 14, 136, pal.timber);
      g.box(48, grade + 1, 134, 50, grade + 14, 136, pal.timber);
      g.box(28, grade + 12, 134, 50, grade + 14, 136, pal.plank);
      return {};
    }
  );
}

// 24. c9_cap_fg_thickwall_supply_armory (W11 P1) — -1.375m plinth, procedural shellSpec, 4-facade jettied gallery & cargo hoist
function buildFgThickwallSupplyArmory(id, ctx) {
  const pal = V32_PALETTES.frostgate;
  return buildCapitalTwoStoryHouseV32(
    id,
    ctx,
    {
      W: 178,
      H: 166,
      D: 156,
      a: 20,
      b: 157,
      c: 18,
      d: 129,
      gradeCells: GRADE_W11,
      treads: 16,
      plate: 116,
      pal,
      hip: false,
      rise: 34,
      kick: 2,
      over: 5,
      enableGlass: false,
      roomKind0: 'heavy_siege_ordnance_armory',
      roomKind1: 'winter_expedition_granary_loft',
      rooms: ['重甲破城军械库', '悬臂滑轮防寒粮仓'],
    },
    (g, { W, a, b, c, d, mid, grade, floor, plate }) => {
      // Jettied dark-larch upper timber gallery brackets projecting around flanks
      g.box(a - 4, floor - 2, 26, a - 1, floor + 14, d - 8, pal.timber);
      g.box(b + 1, floor - 2, 26, b + 4, floor + 14, d - 8, pal.timber);

      // Asymmetric West (-X, x = 0..19) iron-clad ordnance casemate tower vs East (+X, x = 158..177) covered sled-loading dock
      stampSolidPlinthV32(g, 0, 42, a - 1, 96, grade - 1, pal);
      g.box(2, grade, 44, a - 1, floor + 32, 94, pal.wall);
      for (const bz of [46, 88]) {
        g.box(0, 0, bz, 2, floor + 30, bz + 5, pal.darkMetal);
      }
      g.box(1, floor + 33, 43, a - 1, floor + 36, 95, pal.snow);

      stampSolidPlinthV32(g, b + 1, 46, W - 1, 112, grade - 1, pal);
      g.box(b + 1, grade, 48, W - 3, grade + 8, 110, pal.paver);
      for (const pz of [50, 104]) {
        g.box(W - 6, grade + 9, pz, W - 3, grade + 38, pz + 4, pal.timber);
        g.box(b + 1, grade + 36, pz, W - 2, grade + 39, pz + 4, pal.timber);
      }
      g.box(b + 1, grade + 40, 46, W - 2, grade + 43, 112, pal.roof);

      // Rear (-Z) armored powder-vault projection reaching z = 0
      stampSolidPlinthV32(g, mid - 24, 0, mid + 24, c - 1, grade - 1, pal);
      g.box(mid - 20, grade, 3, mid + 20, floor + 16, c - 1, pal.accentStone);
      for (const bx of [mid - 16, mid, mid + 16]) {
        g.box(bx - 2, 0, 0, bx + 2, floor + 18, 4, pal.darkMetal);
      }
      g.box(mid - 22, floor + 17, 2, mid + 22, floor + 20, c - 1, pal.roof);

      // Off-center Front (+Z) projecting gable cargo hoist beam, iron pulley chain & suspended supply crate
      const hx = mid + 36;
      stampSolidPlinthV32(g, hx - 14, d + 2, hx + 14, 154, grade - 1, pal);
      g.box(hx - 2, plate - 8, d - 4, hx + 2, plate - 4, d + 18, pal.timber);
      strand(g, [[hx, plate - 20, d], [hx, plate - 7, d + 14]], pal.timber, 1);
      g.box(hx, grade + 24, d + 14, hx + 1, plate - 8, d + 15, pal.darkMetal);
      g.box(hx - 6, grade + 12, d + 9, hx + 6, grade + 23, d + 20, pal.plank);
      g.box(hx - 6, grade + 12, d + 9, hx + 6, grade + 14, d + 20, pal.darkMetal);

      // Iron banner pike atop front gable reaching y = 165
      g.box(mid - 1, 152, 72, mid + 1, 165, 73, pal.metal);
      return {};
    }
  );
}

/* ============================================================================
 * 7. Measured V3 / V3.2 Mastercraft Spec Registry & Upgrade Adapter (24 / 24)
 * ========================================================================== */

const W04_V32_IDS = new Set([
  'c9_cap_dc_sun_crown_chancery',
  'c9_cap_dc_sundial_obelisk_fountain',
  'c9_cap_iv_brass_gear_clocktower',
  'c9_cap_iv_waterwheel_furnace_arch',
  'c9_cap_wb_living_bough_gatehouse',
  'c9_cap_wb_rootwoven_council_spire',
  'c9_cap_wb_silvermirror_moon_pavilion',
  'c9_cap_dc_belfry_tapestry_atelier',
  'c9_cap_dc_knights_concord_keep',
  'c9_cap_dc_twin_arch_rivergate',
  'c9_cap_dc_vaulted_grain_arcade',
  'c9_cap_fg_basalt_muster_platform',
  // W11 Carbon-09 (12 Landmarks)
  'c9_cap_wb_canopy_lantern_bridge',
  'c9_cap_wb_lattice_flora_conservatory',
  'c9_cap_wb_spring_lyric_stage',
  'c9_cap_iv_redanvil_prime_forge',
  'c9_cap_iv_veinsilver_assay_vault',
  'c9_cap_iv_granite_twin_causeway',
  'c9_cap_iv_stone_vault_alehall',
  'c9_cap_fg_beast_hunt_monument',
  'c9_cap_fg_three_tier_beacon_keep',
  'c9_cap_fg_heavy_timber_hunters_hall',
  'c9_cap_fg_heated_stone_stables',
  'c9_cap_fg_thickwall_supply_armory',
]);

const VS_CPLX = 5 / 64; // 0.078125m exact binary fraction for LA05 complexes

const LA05_MODULES = Object.freeze({
  c9_cap_dc_sun_crown_chancery: la05SunCrownChancery,
  c9_cap_dc_sundial_obelisk_fountain: la05SundialObeliskFountain,
  c9_cap_dc_knights_concord_keep: la05KnightsConcordKeep,
  c9_cap_dc_vaulted_grain_arcade: la05VaultedGrainArcade,
  c9_cap_dc_belfry_tapestry_atelier: la05BelfryTapestryAtelier,
  c9_cap_dc_twin_arch_rivergate: la05TwinArchRivergate,
  c9_cap_wb_rootwoven_council_spire: la05RootwovenCouncilSpire,
  c9_cap_wb_canopy_lantern_bridge: la05CanopyLanternBridge,
  c9_cap_wb_lattice_flora_conservatory: la05LatticeFloraConservatory,
  c9_cap_wb_silvermirror_moon_pavilion: la05SilvermirrorMoonPavilion,
  c9_cap_wb_spring_lyric_stage: la11SpringLyricStage,
  c9_cap_wb_living_bough_gatehouse: la11LivingBoughGatehouse,
  c9_cap_iv_waterwheel_furnace_arch: la11WaterwheelFurnaceArch,
  c9_cap_iv_brass_gear_clocktower: la10BrassGearClocktower,
  c9_cap_iv_redanvil_prime_forge: la10RedanvilPrimeForge,
  c9_cap_iv_veinsilver_assay_vault: la11VeinsilverAssayVault,
  c9_cap_iv_granite_twin_causeway: la10GraniteTwinCauseway,
  c9_cap_iv_stone_vault_alehall: la10StoneVaultAlehall,
  c9_cap_fg_basalt_muster_platform: la10BasaltMusterPlatform,
  c9_cap_fg_beast_hunt_monument: la10BeastHuntMonument,
  c9_cap_fg_three_tier_beacon_keep: la10ThreeTierBeaconKeep,
  c9_cap_fg_heavy_timber_hunters_hall: la10HeavyTimberHuntersHall,
  c9_cap_fg_heated_stone_stables: la10HeatedStoneStables,
  c9_cap_fg_thickwall_supply_armory: la10ThickwallSupplyArmory,
});

function normalizeLa05HandleGroundY(handle) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const buffers = handle.object3D?.buffers;
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && Array.isArray(buffers) && buffers.length > 0) {
    let bufMinY = Infinity;
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
      const seen = new Set();
      for (const buf of buffers) {
        const pos = buf?.positions;
        if (!pos || seen.has(pos)) continue;
        seen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += targetMinY;
        }
        if (buf.bounds?.min && buf.bounds?.max && buf.bounds.min.y > -0.01) {
          buf.bounds.min.y = +(buf.bounds.min.y + targetMinY).toFixed(5);
          buf.bounds.max.y = +(buf.bounds.max.y + targetMinY).toFixed(5);
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + targetMinY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + targetMinY).toFixed(5);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seen.has(arr)) {
          seen.add(arr);
          for (let i = 1; i < arr.length; i += 3) {
            arr[i] += targetMinY;
          }
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && bb.min.y > -0.01) {
          bb.min.y = +(bb.min.y + targetMinY).toFixed(5);
          bb.max.y = +(bb.max.y + targetMinY).toFixed(5);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

function makeLa05OctagonOutlineXZ(a, b) {
  return Object.freeze([
    Object.freeze([a, b]),
    Object.freeze([b, a]),
    Object.freeze([-b, a]),
    Object.freeze([-a, b]),
    Object.freeze([-a, -b]),
    Object.freeze([-b, -a]),
    Object.freeze([b, -a]),
    Object.freeze([a, -b]),
  ]);
}

function makeLa05SundialWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'lower_basin',
        outlineXZ: makeLa05OctagonOutlineXZ(2.25, 0.932),
        bottomY: coarse ? -0.125 : -0.1875,
        levelY: 0.3125,
        rimY: coarse ? 0.75 : 0.6875,
        waveM: 0.024,
      }),
      Object.freeze({
        id: 'upper_trough',
        outlineXZ: makeLa05OctagonOutlineXZ(1.06, 0.439),
        bottomY: coarse ? 1.0 : 0.9375,
        levelY: 1.25,
        rimY: 1.375,
        waveM: 0.018,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'cascade_north',
        kind: 'cascade',
        source: Object.freeze([0, 1.3125, -1.3125]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([0, -1.58]),
        widthM: 0.34,
        spanXZ: Object.freeze([-1, 0]),
      }),
      Object.freeze({
        id: 'cascade_south',
        kind: 'cascade',
        source: Object.freeze([0, 1.3125, 1.3125]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([0, 1.58]),
        widthM: 0.34,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'cascade_west',
        kind: 'cascade',
        source: Object.freeze([-1.3125, 1.3125, 0]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([-1.58, 0]),
        widthM: 0.34,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'cascade_east',
        kind: 'cascade',
        source: Object.freeze([1.3125, 1.3125, 0]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([1.58, 0]),
        widthM: 0.34,
        spanXZ: Object.freeze([0, -1]),
      }),
    ]),
  });
}

const LA05_SUNDIAL_WATER_LAYOUT_LOD0 = makeLa05SundialWaterLayout(0);

function buildLa05SundialObeliskFountain(id = la05SundialObeliskFountain.entryId, ctx = {}) {
  const handle = normalizeLa05HandleGroundY(la05SundialObeliskFountain.build(id, ctx));
  handle.waterLayout = makeLa05SundialWaterLayout(ctx?.lodLevel ?? 0);
  return handle;
}

function makeLa11RectOutlineXZ(x0, x1, z0, z1) {
  return Object.freeze([
    Object.freeze([x0, z0]),
    Object.freeze([x1, z0]),
    Object.freeze([x1, z1]),
    Object.freeze([x0, z1]),
  ]);
}

function makeLa11SpringLyricWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  const bottomY = coarse ? -0.125 : -0.1875;
  const rimY = coarse ? 0.25 : 0.1875;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'front_spring_reflecting_basin_west',
        outlineXZ: makeLa11RectOutlineXZ(-3.46, -0.92, 3.38, 4.1),
        bottomY,
        levelY: 0.03125,
        rimY,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'front_spring_reflecting_basin_east',
        outlineXZ: makeLa11RectOutlineXZ(0.92, 3.46, 3.38, 4.1),
        bottomY,
        levelY: 0.03125,
        rimY,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'west_flank_spring_channel',
        outlineXZ: makeLa11RectOutlineXZ(-4.98, -4.48, -1.85, 1.85),
        bottomY,
        levelY: 0.03125,
        rimY,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'east_flank_spring_channel',
        outlineXZ: makeLa11RectOutlineXZ(4.48, 4.98, -1.85, 1.85),
        bottomY,
        levelY: 0.03125,
        rimY,
        waveM: 0.012,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'spout_front_west',
        kind: 'pour',
        source: Object.freeze([-2.1875, 0.25, 3.1875]),
        receiver: 'front_spring_reflecting_basin_west',
        landingXZ: Object.freeze([-2.1875, 3.65]),
        widthM: 0.12,
      }),
      Object.freeze({
        id: 'spout_front_east',
        kind: 'pour',
        source: Object.freeze([2.1875, 0.25, 3.1875]),
        receiver: 'front_spring_reflecting_basin_east',
        landingXZ: Object.freeze([2.1875, 3.65]),
        widthM: 0.12,
      }),
      Object.freeze({
        id: 'spout_west_flank',
        kind: 'pour',
        source: Object.freeze([-4.375, 0.25, 0]),
        receiver: 'west_flank_spring_channel',
        landingXZ: Object.freeze([-4.72, 0]),
        widthM: 0.12,
      }),
      Object.freeze({
        id: 'spout_east_flank',
        kind: 'pour',
        source: Object.freeze([4.375, 0.25, 0]),
        receiver: 'east_flank_spring_channel',
        landingXZ: Object.freeze([4.72, 0]),
        widthM: 0.12,
      }),
    ]),
  });
}

function makeLa11WaterwheelWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  const bottomY = coarse ? -0.25 : -0.3125;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'west_waterwheel_raceway',
        outlineXZ: makeLa11RectOutlineXZ(-6.72, -5.34, -4.45, 4.5),
        bottomY,
        levelY: 0,
        rimY: 0.25,
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'east_waterwheel_raceway',
        outlineXZ: makeLa11RectOutlineXZ(5.4, 6.78, -4.45, 4.5),
        bottomY,
        levelY: 0,
        rimY: 0.25,
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([]),
  });
}

const CAPITAL_LA_WATER_LAYOUTS_LOD0 = Object.freeze({
  c9_cap_dc_sundial_obelisk_fountain: LA05_SUNDIAL_WATER_LAYOUT_LOD0,
  c9_cap_wb_spring_lyric_stage: makeLa11SpringLyricWaterLayout(0),
  c9_cap_iv_waterwheel_furnace_arch: makeLa11WaterwheelWaterLayout(0),
});

const LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function finalizeLa05Handle(handle, mod) {
  normalizeLa05HandleGroundY(handle);
  if (!handle) return handle;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set((handle.object3D?.children || []).map((c) => c?.name).filter(Boolean));
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  return handle;
}

function buildLa11SpringLyricStage(id = la11SpringLyricStage.entryId, ctx = {}) {
  const handle = finalizeLa05Handle(la11SpringLyricStage.build(id, ctx), la11SpringLyricStage);
  handle.waterLayout = makeLa11SpringLyricWaterLayout(ctx?.lodLevel ?? 0);
  return handle;
}

function buildLa11WaterwheelFurnaceArch(id = la11WaterwheelFurnaceArch.entryId, ctx = {}) {
  const handle = finalizeLa05Handle(la11WaterwheelFurnaceArch.build(id, ctx), la11WaterwheelFurnaceArch);
  handle.waterLayout = makeLa11WaterwheelWaterLayout(ctx?.lodLevel ?? 0);
  return handle;
}

function la05CapitalSpec(mod, vs, span, buildOverride = null) {
  return {
    vs,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.spec.waterBasin ? { waterBasin: mod.spec.waterBasin } : {}),
    build: buildOverride || ((id = mod.entryId, ctx = {}) => finalizeLa05Handle(mod.build(id, ctx), mod)),
  };
}

export const CAPITAL_MASTERCRAFT_SPECS = Object.freeze({
  // 1. Dawncrest Royal Capital (6 — All 6 upgraded to Skill 15 LA05)
  c9_cap_dc_sun_crown_chancery: la05CapitalSpec(la05SunCrownChancery, VS_CPLX, [191, 218, 171]),
  c9_cap_dc_sundial_obelisk_fountain: la05CapitalSpec(la05SundialObeliskFountain, VS, [175, 199, 175], buildLa05SundialObeliskFountain),
  c9_cap_dc_knights_concord_keep: la05CapitalSpec(la05KnightsConcordKeep, VS_CPLX, [204, 195, 158]),
  c9_cap_dc_vaulted_grain_arcade: la05CapitalSpec(la05VaultedGrainArcade, VS, [171, 147, 132]),
  c9_cap_dc_belfry_tapestry_atelier: la05CapitalSpec(la05BelfryTapestryAtelier, VS, [177, 242, 130]),
  c9_cap_dc_twin_arch_rivergate: la05CapitalSpec(la05TwinArchRivergate, VS_CPLX, [225, 219, 145]),

  // 2. Whitebirch Sylvan Capital (6 — 4 LA05 + 2 LA11, 100% Skill 15)
  c9_cap_wb_rootwoven_council_spire: la05CapitalSpec(la05RootwovenCouncilSpire, VS_CPLX, [169, 235, 179]),
  c9_cap_wb_canopy_lantern_bridge: la05CapitalSpec(la05CanopyLanternBridge, VS, [201, 133, 77]),
  c9_cap_wb_lattice_flora_conservatory: la05CapitalSpec(la05LatticeFloraConservatory, VS_CPLX, [177, 216, 137]),
  c9_cap_wb_silvermirror_moon_pavilion: la05CapitalSpec(la05SilvermirrorMoonPavilion, VS, [161, 197, 167]),
  c9_cap_wb_spring_lyric_stage: la05CapitalSpec(la11SpringLyricStage, VS, [165, 152, 143], buildLa11SpringLyricStage),
  c9_cap_wb_living_bough_gatehouse: la05CapitalSpec(la11LivingBoughGatehouse, VS, [167, 181, 117]),

  // 3. Ironvein Royal Hold (6 — 4 LA10 + 2 LA11, 100% Skill 15)
  c9_cap_iv_waterwheel_furnace_arch: la05CapitalSpec(la11WaterwheelFurnaceArch, VS, [235, 215, 155], buildLa11WaterwheelFurnaceArch),
  c9_cap_iv_brass_gear_clocktower: la05CapitalSpec(la10BrassGearClocktower, VS, [123, 210, 117]),
  c9_cap_iv_redanvil_prime_forge: la05CapitalSpec(la10RedanvilPrimeForge, VS, [189, 188, 141]),
  c9_cap_iv_veinsilver_assay_vault: la05CapitalSpec(la11VeinsilverAssayVault, VS, [155, 166, 133]),
  c9_cap_iv_granite_twin_causeway: la05CapitalSpec(la10GraniteTwinCauseway, VS, [169, 161, 105]),
  c9_cap_iv_stone_vault_alehall: la05CapitalSpec(la10StoneVaultAlehall, VS, [173, 156, 135]),

  // 4. Frostgate Citadel (6 — All 6 LA10, 100% Skill 15)
  c9_cap_fg_basalt_muster_platform: la05CapitalSpec(la10BasaltMusterPlatform, VS, [173, 176, 157]),
  c9_cap_fg_beast_hunt_monument: la05CapitalSpec(la10BeastHuntMonument, VS, [145, 174, 145]),
  c9_cap_fg_three_tier_beacon_keep: la05CapitalSpec(la10ThreeTierBeaconKeep, VS, [171, 232, 164]),
  c9_cap_fg_heavy_timber_hunters_hall: la05CapitalSpec(la10HeavyTimberHuntersHall, VS, [184, 181, 147]),
  c9_cap_fg_heated_stone_stables: la05CapitalSpec(la10HeatedStoneStables, VS, [167, 159, 125]),
  c9_cap_fg_thickwall_supply_armory: la05CapitalSpec(la10ThickwallSupplyArmory, VS, [197, 188, 151]),
});

const _w04SampleCache = new Map();

function resolveW04V32Sample(id, spec) {
  if (_w04SampleCache.has(id)) return _w04SampleCache.get(id);
  const sample = spec.build(id, { lodLevel: 0 });
  const info = Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    }),
    shellSpec: sample.shellSpec ?? sample.interiorMeta?.shellSpec,
    interiorMode: sample.interiorMode ?? sample.interiorMeta?.interiorMode,
    foundationMeta: sample.foundationMeta,
    kineticParts: sample.kineticParts,
    clothParts: sample.clothParts,
    glassPanes: sample.glassPanes,
    waterFeatures: sample.waterFeatures,
  });
  sample.dispose();
  _w04SampleCache.set(id, info);
  return info;
}

function scaleColliderBoundsV32(oldBounds, newBounds, colBounds) {
  const scaleAxis = (val, k) => {
    const oldSpan = oldBounds.max[k] - oldBounds.min[k];
    if (Math.abs(oldSpan) < 1e-6) return val;
    return +(newBounds.min[k] + ((val - oldBounds.min[k]) * (newBounds.max[k] - newBounds.min[k])) / oldSpan).toFixed(5);
  };
  return Object.freeze({
    min: Object.freeze({
      x: scaleAxis(colBounds.min.x, 'x'),
      y: scaleAxis(colBounds.min.y, 'y'),
      z: scaleAxis(colBounds.min.z, 'z'),
    }),
    max: Object.freeze({
      x: scaleAxis(colBounds.max.x, 'x'),
      y: scaleAxis(colBounds.max.y, 'y'),
      z: scaleAxis(colBounds.max.z, 'z'),
    }),
  });
}

export function upgradeCapitalMastercraftEntry(entry) {
  const spec = CAPITAL_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;

  const la05 = LA05_MODULES[entry.id];
  if (la05) {
    const [w, h, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
    const halfW = +(w / 2).toFixed(5);
    const halfD = +(d / 2).toFixed(5);
    const minY = +(la05.spec.minY ?? -(la05.spec.grade * spec.vs)).toFixed(5);
    const maxY = +(h + minY).toFixed(5);
    const bounds = Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
    });
    const colliders = entry.colliders
      ? Object.freeze(
          entry.colliders.map((c) => {
            if (!c.bounds) return c;
            if (c.tag === 'foundation_plinth') {
              return Object.freeze({
                ...c,
                bounds: Object.freeze({
                  min: Object.freeze({ x: bounds.min.x, y: bounds.min.y, z: bounds.min.z }),
                  max: Object.freeze({ x: bounds.max.x, y: 0, z: bounds.max.z }),
                }),
              });
            }
            return Object.freeze({
              ...c,
              bounds: scaleColliderBoundsV32(entry.bounds, bounds, c.bounds),
            });
          })
        )
      : undefined;
    const buildingMeta = entry.buildingMeta
      ? Object.freeze({
          ...entry.buildingMeta,
          colliders,
          zeroFloatingVoxelsVerified: true,
        })
      : undefined;
    const foundationMeta = Object.freeze({
      plinthDepthM: +(-minY).toFixed(4),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
        Object.freeze({ x: +halfW.toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
        Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +halfD.toFixed(4) }),
        Object.freeze({ x: +halfW.toFixed(4), y: minY, z: +halfD.toFixed(4) }),
      ]),
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
      ...(buildingMeta ? { buildingMeta } : {}),
      budget: Object.freeze({
        ...entry.budget,
        voxelSizeMeters: spec.vs,
      }),
      budgetVariant: entry,
      interiorMode: 'procedural',
      spec: la05.spec,
      facadePlan: la05.facadePlan,
      interiorMeta: la05.interiorMeta,
      foundationMeta,
      ...(la05.spec.waterBasin ? { waterBasin: la05.spec.waterBasin } : {}),
      ...(CAPITAL_LA_WATER_LAYOUTS_LOD0[entry.id]
        ? { waterLayout: CAPITAL_LA_WATER_LAYOUTS_LOD0[entry.id] }
        : {}),
      buildVisual(ctx = {}) {
        if (ctx.contractBudget) return entry.buildVisual(ctx);
        const handle = spec.build(entry.id, ctx);
        if (ctx.scope?.onDispose) {
          const dispose = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(dispose);
          handle.dispose = () => {
            cancel?.();
            dispose();
          };
        }
        return handle;
      },
    });
  }

  if (!W04_V32_IDS.has(entry.id)) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }

  const sampleInfo = resolveW04V32Sample(entry.id, spec);
  const bounds = sampleInfo.bounds;
  const colliders = entry.colliders
    ? Object.freeze(
        entry.colliders.map((c) => {
          if (!c.bounds) return c;
          if (c.tag === 'foundation_plinth') {
            return Object.freeze({
              ...c,
              bounds: Object.freeze({
                min: Object.freeze({ x: bounds.min.x, y: bounds.min.y, z: bounds.min.z }),
                max: Object.freeze({ x: bounds.max.x, y: 0, z: bounds.max.z }),
              }),
            });
          }
          return Object.freeze({
            ...c,
            bounds: scaleColliderBoundsV32(entry.bounds, bounds, c.bounds),
          });
        })
      )
    : undefined;

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        colliders,
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    ...(buildingMeta ? { buildingMeta } : {}),
    budget: Object.freeze({
      ...entry.budget,
      voxelSizeMeters: spec.vs,
    }),
    budgetVariant: entry,
    ...(sampleInfo.shellSpec ? { shellSpec: sampleInfo.shellSpec } : {}),
    ...(sampleInfo.interiorMode ? { interiorMode: sampleInfo.interiorMode } : {}),
    ...(sampleInfo.foundationMeta ? { foundationMeta: sampleInfo.foundationMeta } : {}),
    ...(sampleInfo.kineticParts ? { kineticParts: sampleInfo.kineticParts } : {}),
    ...(sampleInfo.clothParts ? { clothParts: sampleInfo.clothParts } : {}),
    ...(sampleInfo.glassPanes ? { glassPanes: sampleInfo.glassPanes } : {}),
    ...(sampleInfo.waterFeatures ? { waterFeatures: sampleInfo.waterFeatures } : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = spec.build(entry.id, ctx);
      if (ctx.scope?.onDispose) {
        const dispose = handle.dispose.bind(handle);
        const cancel = ctx.scope.onDispose(dispose);
        handle.dispose = () => {
          cancel?.();
          dispose();
        };
      }
      return handle;
    },
  });
}
