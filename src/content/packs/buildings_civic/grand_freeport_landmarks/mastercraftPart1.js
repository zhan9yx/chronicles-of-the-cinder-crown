/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 02 (Carbon-09):
 * Full-pack 24/24 bespoke 1/16m (0.0625m) coastal & harbor architectural landmarks
 * for Greysail Grand Freeport (`pack_c9_grand_freeport_landmarks`).
 */

import { copyVoxelGeometry } from '../../../../core/asset_runtime/SpecialMaterialChannels.js';
import { assembleMonument } from '../../../../core/asset_runtime/MonumentalModularAssembler.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';
import * as la03AdventurersGuild from './la03_adventurers_guild.js';
import * as la03AuctionHall from './la03_auction_hall.js';
import * as la03DeepwellPlaza from './la03_deepwell_plaza.js';
import * as la03HarborLighthouse from './la03_harbor_lighthouse.js';
import * as la03RealmsExchange from './la03_realms_exchange.js';
import * as la03MarketArcade from './la03_market_arcade.js';
import * as la03BountyAtrium from './la03_bounty_atrium.js';
import * as la03AirshipBridge from './la03_airship_bridge.js';
import * as la03TideClockArch from './la03_tide_clock_arch.js';
import * as la03WaterwheelSmithy from './la03_waterwheel_smithy.js';
import * as la06CounterweightWinchTower from './la06_counterweight_winch_tower.js';
import * as la06ExpeditionSupplyVault from './la06_expedition_supply_vault.js';
import * as la06EstatePortalPavilion from './la06_estate_portal_pavilion.js';
import * as la06BlueprintModelWharf from './la06_blueprint_model_wharf.js';
import * as la06FreeportLandChancery from './la06_freeport_land_chancery.js';
import * as la06GlassAlchemyOrangery from './la06_glass_alchemy_orangery.js';
import * as la06SilkDyeTailorHouse from './la06_silk_dye_tailor_house.js';
import * as la06SeafrontGrandTavern from './la06_seafront_grand_tavern.js';
import * as la06OpenFlameKitchenStage from './la06_open_flame_kitchen_stage.js';
import * as la06TieredBardTheater from './la06_tiered_bard_theater.js';
import * as la11BreakwaterAnglingPier from './la11_breakwater_angling_pier.js';
import * as la11CypressSeaBelvedere from './la11_cypress_sea_belvedere.js';
import * as la11ProvenanceVaultHall from './la11_provenance_vault_hall.js';
import * as la11RealmsCompassFountain from './la11_realms_compass_fountain.js';

export const FREEPORT_V3_VOXEL_M = 1 / 16;
const GRADE = 4;
const FLOOR2 = 60;
const SUBMERGED_SHIFT_M = GRADE * FREEPORT_V3_VOXEL_M;

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function paintMasonry(hex) {
  const base = paint('ashlar', hex);
  const mortar = shiftHex(hex, -28);
  const warm = shiftHex(hex, 16);
  const cool = shiftHex(hex, -14);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const col = x + (row % 2) * 6;
      if (col % 11 === 0 || z % 9 === 0) return mortar;
      return (Math.floor(col / 11) + row) % 3 === 0 ? warm : cool;
    }
    if ((x + Math.floor(y / 5) * 5) % 13 === 0 && z % 11 === 0) return mortar;
    return base(x, y, z);
  };
}

function paintPlaster(hex) {
  const base = paint('plaster', hex);
  const seam = shiftHex(hex, -16);
  const highlight = shiftHex(hex, 12);
  return (x, y, z) => {
    if ((x + (y % 2) * 7) % 15 === 0 && (y + z) % 9 === 0) return seam;
    if ((z + x) % 17 === 0 && y % 7 === 0) return highlight;
    return base(x, y, z);
  };
}

function paintDeckWood(hex) {
  const base = paint('timber', hex);
  const groove = shiftHex(hex, -24);
  const peg = shiftHex(hex, 18);
  return (x, y, z) => {
    if (z % 9 === 0 || x % 14 === 0) return groove;
    if (x % 14 === 2 && z % 9 === 2) return peg;
    return base(x, y, z);
  };
}

function paintMetalTiled(hex) {
  const base = paint('metal', hex);
  const rivet = shiftHex(hex, 24);
  const seam = shiftHex(hex, -22);
  return (x, y, z) => {
    if (x % 11 === 0 || z % 11 === 0 || y % 11 === 0) return seam;
    if (x % 11 === 2 && (z % 11 === 2 || y % 11 === 2)) return rivet;
    return base(x, y, z);
  };
}

function buildPainters(paletteKey) {
  const pal =
    FREEPORT_DISTRICT_PALETTES[paletteKey] ||
    FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    plinth: paintMasonry(pal.foundationA),
    masonryDark: paintMasonry(pal.foundationB),
    trimDark: paintMasonry(pal.foundationTrim),
    mossA: paint('thatch', pal.tideMossA),
    mossB: paint('thatch', pal.tideMossB),
    wall: paintMasonry(pal.wallPrimary),
    wallMid: paintMasonry(pal.wallSecondary),
    wallShade: paintMasonry(pal.wallTertiary),
    plaster: paintPlaster(pal.wallPrimary),
    plasterWarm: paintPlaster(pal.wallSecondary),
    quoinDark: paintMasonry(pal.quoinDark),
    quoinLight: paintMasonry(pal.quoinLight),
    pilaster: paintMasonry(pal.pilasterStone),
    cornice: paintMasonry(pal.corniceTrim),
    oak: paintDeckWood(pal.timberFrame),
    plank: paintDeckWood(pal.timberPlank),
    plankLight: paintDeckWood(pal.timberLight),
    roof: paint('tile', pal.roofPrimary),
    roofSub: paint('tile', pal.roofSecondary),
    roofLight: paint('tile', pal.roofLight),
    roofDark: paint('tile', pal.roofDark),
    ridge: paintMetalTiled(pal.roofRidge),
    iron: paintMetalTiled(pal.metalDark),
    bronze: paintMetalTiled(pal.bronzeMid),
    gilt: paintMetalTiled(pal.bronzeBright),
    verdigris: paint('tile', pal.verdigrisHex),
    silkA: paint('silk', pal.awningA),
    silkB: paint('silk', pal.awningB),
    banner: paint('silk', pal.bannerAccent),
    flowerA: paint('feather', pal.flowerA),
    flowerB: paint('feather', pal.flowerB),
    glass: paint('glaze', pal.windowGlow),
    seaWater: paint('glaze', 0x2c6e7a),
    seaFoam: paint('glaze', 0x9cd2d9),
  };
}

function hangDrapeZ(g, x, z0, z1, top, drop, color) {
  drape(
    g,
    Math.max(2, z1 - z0),
    drop,
    (u, v) => [x + (v > 2 ? Math.round(Math.sin(u * 0.45)) : 0), top - v, z0 + u],
    color
  );
}

function hangDrapeX(g, x0, x1, z, top, drop, color) {
  drape(
    g,
    Math.max(2, x1 - x0),
    drop,
    (u, v) => [x0 + u, top - v, z + (v > 2 ? Math.round(Math.sin(u * 0.45)) : 0)],
    color
  );
}

function setPainted(g, x, y, z, mat) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat);
}

function shiftHandleSubmerged(h) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SUBMERGED_SHIFT_M;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SUBMERGED_SHIFT_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SUBMERGED_SHIFT_M).toFixed(5);
  return h;
}

function stampTideMossSkirt(g, x0, x1, z0, z1, P) {
  for (let x = x0; x <= x1; x += 5) {
    g.box(x, 0, z0, Math.min(x1, x + 2), (x % 3) + 1, z0, x % 2 === 0 ? P.mossA : P.mossB);
    g.box(x, 0, z1, Math.min(x1, x + 2), ((x + 1) % 3) + 1, z1, x % 2 === 0 ? P.mossB : P.mossA);
  }
  for (let z = z0; z <= z1; z += 5) {
    g.box(x0, 0, z, x0, (z % 3) + 1, Math.min(z1, z + 2), z % 2 === 0 ? P.mossA : P.mossB);
    g.box(x1, 0, z, x1, ((z + 1) % 3) + 1, Math.min(z1, z + 2), z % 2 === 0 ? P.mossB : P.mossA);
  }
}

function stampHarborLantern(g, x, y, z, P, attachDirZ = 0, attachDirX = 0) {
  if (attachDirZ !== 0) {
    g.box(x, y + 5, Math.min(z, z + attachDirZ * 6), x, y + 6, Math.max(z, z + attachDirZ * 6), P.iron);
  }
  if (attachDirX !== 0) {
    g.box(Math.min(x, x + attachDirX * 6), y + 5, z, Math.max(x, x + attachDirX * 6), y + 6, z, P.iron);
  }
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.bronze);
  g.box(x - 2, y + 1, z - 2, x + 2, y + 4, z + 2, P.pal.lanternCore, 'emissive_lamp');
  g.box(x - 2, y + 5, z - 2, x + 2, y + 5, z + 2, P.bronze);
  g.box(x - 1, y + 6, z - 1, x + 1, y + 7, z + 1, P.iron);
}

function stampFlowerPlanter(g, x0, y, z0, x1, z1, P) {
  g.box(x0, y, z0, x1, y + 4, z1, P.quoinLight);
  g.box(x0 + 1, y + 4, z0 + 1, x1 - 1, y + 5, z1 - 1, P.oak);
  for (let x = x0 + 2; x <= x1 - 2; x += 3) {
    for (let z = z0 + 2; z <= z1 - 2; z += 3) {
      g.box(x, y + 6, z, x + 1, y + 8, z + 1, P.mossB);
      g.box(x, y + 9, z, x, y + 10, z, (x + z) % 2 === 0 ? P.flowerA : P.flowerB);
    }
  }
}

function buildCypressTree(g, cx, y0, cz, height, maxR, P) {
  g.box(cx - 5, y0, cz - 5, cx + 5, y0 + 5, cz + 5, P.quoinLight);
  g.box(cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 6, cz + 4, P.oak);
  g.box(cx - 1, y0 + 6, cz - 1, cx + 1, y0 + 18, cz + 1, P.oak);
  for (let dy = 10; dy <= height; dy++) {
    const t = (dy - 10) / Math.max(1, height - 10);
    const r = Math.max(1, Math.round(maxR * Math.sin(Math.min(1, t * 0.92 + 0.14) * Math.PI)));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r + ((dy + dx) % 2)) {
          setPainted(g, cx + dx, y0 + dy, cz + dz, (dx + dy + dz) % 3 === 0 ? P.mossB : P.mossA);
        }
      }
    }
  }
}

/* ============================================================================
 * GROUP A: 10 TWO-STORY WALKABLE `house()` FREEPORT LANDMARKS
 * ========================================================================== */

const HOUSE_CONFIGS = Object.freeze({
  c9_fpt_octagonal_auction_hall: {
    dim: [216, 214, 188],
    a: 18, b: 196, c: 16, d: 160, plate: 116, rise: 30, hip: true, kick: 5, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['八角竞拍主圆厅', '二层贵宾包厢与托管账房'],
    variant: 'auction_rotunda',
  },
  c9_fpt_four_realms_exchange: {
    dim: [180, 172, 166],
    a: 14, b: 164, c: 14, d: 138, plate: 112, rise: 30, hip: true, kick: 3, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['四国银号柜台厅', '金银天平交割账室'],
    variant: 'realms_exchange',
  },
  c9_fpt_grand_adventurers_guild: {
    dim: [236, 232, 198],
    a: 22, b: 212, c: 18, d: 170, plate: 120, rise: 40, hip: false, kick: 4, sag: 0,
    paletteKey: 'citadel_granite_blackiron',
    rooms: ['总公会讨伐议事大厅', '二层诸邦舆图契书阁'],
    variant: 'adventurers_guild',
  },
  c9_fpt_expedition_supply_vault: {
    dim: [192, 160, 158],
    a: 16, b: 174, c: 14, d: 130, plate: 108, rise: 24, hip: true, kick: 0, sag: 0,
    paletteKey: 'citadel_granite_blackiron',
    rooms: ['深井军需整备石库', '二层绳钩油灯配给室'],
    variant: 'supply_vault',
  },
  c9_fpt_freeport_land_chancery: {
    dim: [168, 184, 156],
    a: 14, b: 152, c: 14, d: 128, plate: 114, rise: 36, hip: false, kick: 5, sag: 0,
    paletteKey: 'harbor_limestone_bronze',
    rooms: ['海岛拓荒公证前厅', '二层海岸红契档案阁'],
    variant: 'land_chancery',
  },
  c9_fpt_waterwheel_master_smithy: {
    dim: [198, 182, 162],
    a: 14, b: 158, c: 14, d: 134, plate: 108, rise: 32, hip: false, kick: 2, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['双高炉重兵锻造厅', '二层制琴与铭刻工室'],
    variant: 'waterwheel_smithy',
  },
  c9_fpt_glass_alchemy_orangery: {
    dim: [182, 166, 154],
    a: 28, b: 164, c: 14, d: 126, plate: 108, rise: 26, hip: true, kick: 4, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['恒温香草蒸馏花房', '二层荧光菌株标本室'],
    variant: 'alchemy_orangery',
  },
  c9_fpt_silk_dye_tailor_house: {
    dim: [184, 168, 172],
    a: 28, b: 166, c: 14, d: 142, plate: 112, rise: 36, hip: false, kick: 6, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['双染丝缎礼服裁厅', '二层提花织机试衣阁'],
    variant: 'silk_tailor',
  },
  c9_fpt_seafront_grand_tavern: {
    dim: [208, 190, 186],
    a: 16, b: 190, c: 16, d: 156, plate: 112, rise: 38, hip: false, kick: 0, sag: 4,
    paletteKey: 'tavern_shipwood_hearth',
    rooms: ['海鲜壁炉船首酒厅', '二层观海橡木宴饮阁'],
    variant: 'seafront_tavern',
  },
  c9_fpt_provenance_vault_hall: {
    dim: [222, 200, 204],
    a: 18, b: 202, c: 22, d: 180, plate: 118, rise: 28, hip: true, kick: 6, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['传世铭刻名兵陈列馆', '二层华服珍品典藏廊'],
    variant: 'provenance_hall',
  },
});

function buildFreeportHouse(id, ctx) {
  const cfg = HOUSE_CONFIGS[id];
  const { a, b, c, d, plate, rise, hip, kick, sag, variant } = cfg;
  const P = buildPainters(cfg.paletteKey);
  const g = grid(cfg.dim[0], cfg.dim[1], cfg.dim[2], FREEPORT_V3_VOXEL_M);
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);

  // 1. Submerged coastal ashlar foundation plinth (y = 0..3) & 2F floor slab (y = 58..60)
  g.box(a - 2, 0, c - 2, b + 2, 2, d + 2, P.plinth);
  g.box(a, 0, c, b, 3, d, P.masonryDark);
  stampTideMossSkirt(g, a - 2, b + 2, c - 2, d + 2, P);
  for (let x = a + 8; x <= b - 10; x += 18) {
    g.box(x, 3, c + 6, x + 10, 3, d - 6, (x / 18) % 2 === 0 ? P.wallMid : P.plank);
  }

  g.box(a, 58, c, b, FLOOR2, d, P.plank);
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 4, 55, z, b - 4, 57, z + 2, P.oak);
  }

  // 2. Canonical 19-tread interior oak staircase along west bay
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 19, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, 54, sz - 78, sx + 18, 62, sz + 1);
  for (let i = 0; i < stairs.treads; i++) {
    const ty = 6 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, ty - 5, tz - 3, sx + 17, ty, tz, P.plankLight);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz - 1, P.oak);
    strand(g, [[sx + 18, ty + 12, tz], [sx + 18, ty + 15, tz - 4]], P.oak, 1);
  }
  for (const rx of [sx - 2, sx + 19]) {
    g.box(rx, 58, sz - 78, rx + 1, 60, sz - 2, P.plank);
    g.box(rx, 73, sz - 78, rx + 1, 74, sz - 2, P.oak);
    for (let z = sz - 78; z <= sz - 2; z += 7) {
      g.box(rx, 58, z, rx + 1, 73, z + 1, P.oak);
    }
  }

  // 3. Four-facade masonry & half-timbered harbor walls (4 cells thick)
  const wallMat =
    variant === 'land_chancery' || variant === 'silk_tailor' ? P.plaster : P.wall;
  for (const wz of [c, d - 3]) g.box(a, 4, wz, b, plate, wz + 3, wallMat);
  for (const wx of [a, b - 3]) g.box(wx, 4, c, wx + 3, plate, d, wallMat);

  // Horizontal string-courses, rusticated plinth bands, and cornice belts
  for (const by of [4, 12, 56, plate - 4]) {
    const bandMat = by < 20 ? P.masonryDark : by === 56 ? P.oak : P.cornice;
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bandMat);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bandMat);
    g.box(a - 1, by, c, a + 3, by + 2, d, bandMat);
    g.box(b - 3, by, c, b + 1, by + 2, d, bandMat);
  }

  // Alternating corner quoins & pilasters
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, 3, qz - 2, qx + 2, plate, qz + 2, P.quoinDark);
      for (let y = 6; y < plate - 4; y += 10) {
        g.box(qx - 3, y, qz - 3, qx + 3, y + 4, qz + 3, (y / 10) % 2 === 0 ? P.quoinLight : P.pilaster);
      }
    }
  }
  for (const px of [a + 32, b - 32]) {
    for (const pz of [c, d]) {
      const out = pz === d ? 1 : -1;
      g.box(px - 2, 4, pz, px + 2, plate - 2, pz + out * 2, P.pilaster);
    }
  }

  // 4. Sculpted recessed 1F & 2F window bays on all 4 facades (staying well outside portal & stairwell)
  const winXs = [a + 24, b - 24];
  for (const wz of [c, d]) {
    const s = wz === d ? 1 : -1;
    for (const wx of winXs) {
      if (wz === d && Math.abs(wx - mid) < 34) continue;
      for (const wy of [22, 74]) {
        windowBay(g, wx, wy, wz, P.oak, P.pal.shutterHex, s);
        if (s > 0 && wy === 22) {
          g.box(wx - 8, 3, d, wx + 8, 12, d + 5, P.quoinDark);
          stampFlowerPlanter(g, wx - 8, 13, d, wx + 8, d + 5, P);
        }
      }
    }
  }
  for (const wx of [a, b]) {
    if (variant === 'alchemy_orangery' && wx === a) continue;
    for (const wz of [c + 26, d - 28]) {
      for (const wy of [24, 74]) {
        g.clearBox(wx - 4, wy, wz - 7, wx + 4, wy + 15, wz + 7);
        g.box(wx, wy, wz - 7, wx, wy + 15, wz + 7, P.pal.windowGlow, 'emissive_glass');
        for (const mz of [-7, 0, 7]) g.box(wx - 1, wy, wz + mz, wx + 1, wy + 15, wz + mz, P.oak);
        g.box(wx - 2, wy - 2, wz - 9, wx + 2, wy - 1, wz + 9, P.cornice);
        g.box(wx - 2, wy + 16, wz - 9, wx + 2, wy + 17, wz + 9, P.oak);
      }
    }
  }

  // 5. Grand harbor portal surround (>= 2.4375m wide x >= 3.25m high) & continuous stepped approach stairs
  g.box(mid - 25, 0, d - 4, mid + 25, 3, d + 6, P.masonryDark);
  for (let step = 0; step < 3; step++) {
    g.box(mid - 23, 0, d + 6 + step * 3, mid + 23, 2 - step, d + 9 + step * 3, P.quoinLight);
  }
  for (const side of [-1, 1]) {
    const jx = mid + side * 22;
    g.box(jx - 2, 3, d - 4, jx + 2, 57, d + 3, P.pilaster);
    g.box(jx - 3, 52, d - 4, jx + 3, 56, d + 4, P.cornice);
    stampHarborLantern(g, jx + side * 3, 34, d + 4, P, -1, 0);
  }
  g.box(mid - 25, 56, d - 4, mid + 25, 58, d + 4, P.cornice);
  g.box(mid - 20, 58, d, mid + 20, 63, d + 5, P.bronze);

  // Rafter tails along eaves
  for (let x = a; x <= b; x += 12) {
    g.box(x, plate - 3, c - 6, x + 2, plate - 1, d + 6, P.oak);
  }

  // 6. Watertight locked roof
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
    cover: P.roof,
    wall: wallMat,
    over: 7,
  });
  if (!hip) {
    g.box(a - 7, plate + rise + 1, cz - 1, b + 7, plate + rise + 3, cz + 1, P.ridge);
  }

  // 7. Common 1F & 2F Room Partition & Base Furnishings (east & north bays clear of door/stair)
  g.box(mid + 20, 4, c + 3, mid + 22, 46, c + 36, P.plank);
  g.box(mid + 20, 61, c + 3, mid + 22, 98, c + 36, P.plank);

  // Warm 1F & 2F brass ceiling chandeliers suspended solidly from 2F slab (y=58) & roof peak
  for (const cy of [56, plate + 4]) {
    g.box(mid, cy - 10, cz, mid, cy === 56 ? 60 : plate + rise + 2, cz, P.iron);
    g.box(mid - 5, cy - 10, cz - 5, mid + 5, cy - 9, cz + 5, P.bronze);
    for (const [dx, dz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      g.box(mid + dx, cy - 8, cz + dz, mid + dx, cy - 6, cz + dz, P.pal.lanternCore, 'emissive_lamp');
    }
  }

  // 8. Bespoke Landmark Silhouettes, Exterior Wings & 1F/2F Interiors per Variant
  if (variant === 'auction_rotunda') {
    for (let dx = -28; dx <= 28; dx++) {
      for (let dz = -28; dz <= 28; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 17);
        if (oct <= 28 && oct >= 22) {
          g.box(mid + dx, plate + 8, cz + dz, mid + dx, plate + 48, cz + dz, P.pilaster);
        }
        if (oct <= 28) {
          const domeH = plate + 49 + Math.round(24 * (1 - oct / 28));
          g.box(mid + dx, plate + 48, cz + dz, mid + dx, domeH, cz + dz, P.verdigris);
        }
      }
    }
    for (const [wx, wz] of [[0, 26], [0, -26], [26, 0], [-26, 0]]) {
      g.box(mid + wx - 3, plate + 26, cz + wz - 3, mid + wx + 3, plate + 40, cz + wz + 3, P.pal.windowGlow, 'emissive_glass');
    }
    lathe(g, mid, cz, [[plate + 71, 6], [plate + 80, 3], [plate + 88, 1]], P.gilt);
    // 1F Rosewood auction rostrum, gavel stand, velvet lot plinths & bidder benches
    g.box(mid - 16, 4, c + 16, mid + 16, 12, c + 36, P.oak);
    g.box(mid - 6, 12, c + 26, mid + 6, 22, c + 32, P.plankLight);
    g.box(mid - 2, 22, c + 28, mid + 2, 24, c + 30, P.gilt);
    for (const lx of [mid - 36, mid + 36]) {
      g.box(lx - 6, 4, c + 20, lx + 6, 16, c + 32, P.pilaster);
      g.box(lx - 5, 16, c + 21, lx + 5, 18, c + 31, P.silkA);
      lathe(g, lx, c + 26, [[18, 3], [24, 4], [28, 2]], P.gilt);
    }
    for (const bz of [c + 56, c + 76]) {
      g.box(mid + 8, 4, bz, b - 18, 9, bz + 7, P.plank);
    }
    g.box(b - 42, 61, c + 18, b - 14, 73, c + 32, P.oak);
    g.box(b - 38, 73, c + 21, b - 24, 76, c + 29, P.silkA);
    g.box(mid - 14, 61, d - 36, mid + 24, 69, d - 24, P.silkB);
  } else if (variant === 'adventurers_guild') {
    for (const tx of [a + 14, b - 14]) {
      const tz = c + 14;
      g.box(tx - 14, plate - 2, tz - 14, tx + 14, plate + 64, tz + 14, P.wallMid);
      for (const q of [-14, 12]) {
        g.box(tx + q, plate - 2, tz - 14, tx + q + 2, plate + 66, tz + 14, P.quoinDark);
      }
      g.box(tx - 16, plate + 64, tz - 16, tx + 16, plate + 68, tz + 16, P.cornice);
      for (let m = -15; m <= 13; m += 7) {
        g.box(tx + m, plate + 68, tz - 16, tx + m + 3, plate + 73, tz - 14, P.quoinDark);
        g.box(tx + m, plate + 68, tz + 14, tx + m + 3, plate + 73, tz + 16, P.quoinDark);
      }
      for (let py = 0; py <= 26; py++) {
        const r = Math.max(1, 13 - Math.floor(py / 2));
        g.box(tx - r, plate + 68 + py, tz - r, tx + r, plate + 68 + py, tz + r, P.roofDark);
      }
      g.box(tx, plate + 94, tz, tx, plate + 102, tz, P.gilt);
    }
    g.box(mid - 12, 62, d, mid + 12, 78, d + 4, P.oak);
    strand(g, [[mid - 6, 72, d + 4], [mid - 18, 80, d + 9], [mid - 22, 88, d + 7]], P.cornice, 2);
    strand(g, [[mid + 6, 72, d + 4], [mid + 18, 80, d + 9], [mid + 22, 88, d + 7]], P.cornice, 2);
    g.box(mid - 10, 4, cz - 14, mid + 28, 16, cz + 14, P.oak);
    lathe(g, mid + 9, cz, [[16, 5], [22, 8], [27, 8], [32, 4], [35, 1]], P.gilt);
    g.box(b - 18, 4, c + 44, b - 6, 36, c + 88, P.oak);
    for (let wz = c + 48; wz <= c + 84; wz += 7) {
      g.box(b - 18, 10, wz, b - 15, 34, wz + 1, P.iron);
    }
    g.box(mid - 8, 61, cz - 18, b - 24, 73, cz + 12, P.plankLight);
    g.box(mid, 73, cz - 12, b - 30, 75, cz + 6, P.silkB);
  } else if (variant === 'seafront_tavern') {
    g.box(a + 6, 58, d, b - 6, 60, d + 18, P.plank);
    g.box(a + 6, 72, d + 17, b - 6, 74, d + 18, P.oak);
    for (let bx = a + 8; bx <= b - 8; bx += 6) {
      g.box(bx, 60, d + 17, bx + 1, 72, d + 18, P.plankLight);
    }
    for (const px of [a + 10, mid - 25, mid + 25, b - 10]) {
      g.box(px - 1, 0, d + 15, px + 1, 58, d + 17, P.oak);
      strand(g, [[px, 38, d + 16], [px, 57, d + 2]], P.oak, 2);
    }
    g.box(mid - 8, 63, d + 18, mid + 8, 79, d + 20, P.oak);
    lathe(g, mid, d + 20, [[67, 4], [71, 6], [75, 4]], P.bronze);
    g.box(b - 26, 4, c + 3, b - 8, plate + 60, c + 18, P.quoinLight);
    g.box(b - 28, plate + 58, c + 2, b - 6, plate + 62, c + 20, P.cornice);
    g.box(mid + 12, 4, c + 22, b - 22, 18, c + 32, P.oak);
    g.box(mid + 10, 18, c + 20, b - 20, 20, c + 34, P.plankLight);
    for (let k = 0; k < 3; k++) {
      g.box(b - 24, 4 + k * 9, c + 40, b - 10, 12 + k * 9, c + 52, P.plank);
      g.box(b - 25, 8 + k * 9, c + 45, b - 24, 9 + k * 9, c + 47, P.bronze);
    }
    g.box(b - 24, 4, c + 18, b - 10, 9, c + 21, 0xff6e1a, 'emissive_coal');
    lathe(g, b - 17, c + 19, [[9, 5], [15, 7], [20, 6]], P.iron);
    for (const tx of [mid + 8, b - 32]) {
      lathe(g, tx, cz + 14, [[60, 4], [71, 2], [73, 11]], P.plankLight);
    }
    g.box(a + 18, 61, c + 14, a + 44, 69, c + 38, P.silkA);
  } else if (variant === 'provenance_hall') {
    g.box(mid - 38, plate + 6, cz - 18, mid + 38, plate + 46, cz + 18, P.pilaster);
    for (let x = mid - 32; x <= mid + 32; x += 12) {
      g.box(x - 3, plate + 24, cz - 19, x + 3, plate + 40, cz + 19, P.pal.windowGlow, 'emissive_glass');
    }
    for (let z = cz - 21; z <= cz + 21; z++) {
      const archH = plate + 47 + Math.round(14 * (1 - Math.abs(z - cz) / 22));
      g.box(mid - 41, plate + 45, z, mid + 41, archH, z, P.verdigris);
    }
    for (const fx of [mid - 34, mid + 34]) {
      lathe(g, fx, cz, [[plate + 58, 4], [plate + 66, 2], [plate + 72, 1]], P.gilt);
    }
    g.box(mid - 36, 0, 2, mid + 36, 4, c, P.masonryDark);
    g.box(mid - 36, 4, 2, mid + 36, 16, 4, P.quoinLight);
    stampFlowerPlanter(g, mid - 28, 4, 6, mid - 8, 16, P);
    stampFlowerPlanter(g, mid + 8, 4, 6, mid + 28, 16, P);
    for (let i = 0; i < 4; i++) {
      const px = mid - 24 + i * 24;
      const pz = c + 28 + (i % 2) * 28;
      g.box(px - 6, 4, pz - 6, px + 6, 16, pz + 6, P.pilaster);
      g.box(px - 5, 16, pz - 5, px + 5, 18, pz + 5, P.silkA);
      if (i % 2 === 0) {
        g.box(px - 1, 18, pz, px + 1, 34, pz, P.gilt);
        g.box(px - 4, 23, pz, px + 4, 24, pz, P.bronze);
      } else {
        lathe(g, px, pz, [[18, 3], [26, 5], [32, 3]], P.banner);
      }
    }
    g.box(mid - 16, 61, c + 16, b - 20, 75, c + 28, P.oak);
    g.box(mid - 14, 75, c + 18, b - 22, 82, c + 26, P.glass);
  } else if (variant === 'realms_exchange') {
    g.box(mid - 2, plate + rise - 4, cz - 2, mid + 2, plate + rise + 18, cz + 2, P.bronze);
    g.box(mid - 14, plate + rise + 14, cz, mid + 14, plate + rise + 15, cz, P.gilt);
    for (const sx2 of [-14, 14]) {
      g.box(mid + sx2, plate + rise + 10, cz, mid + sx2, plate + rise + 14, cz, P.iron);
      g.box(mid + sx2 - 3, plate + rise + 8, cz - 3, mid + sx2 + 3, plate + rise + 10, cz + 3, P.gilt);
    }
    for (let i = 0; i < 4; i++) {
      const hx = a + 22 + i * 34;
      g.box(hx - 4, 58, d, hx + 4, 68, d + 2, i % 2 === 0 ? P.silkA : P.banner);
      g.box(hx - 2, 61, d + 2, hx + 2, 65, d + 3, P.gilt);
    }
    g.box(mid - 10, 4, c + 36, b - 18, 19, c + 44, P.oak);
    for (let gx = mid - 8; gx <= b - 20; gx += 6) {
      g.box(gx, 19, c + 40, gx + 1, 36, c + 41, P.bronze);
    }
    g.box(mid - 10, 36, c + 38, b - 18, 38, c + 42, P.oak);
    g.box(b - 32, 4, c + 6, b - 10, 38, c + 20, P.iron);
    lathe(g, b - 21, c + 20, [[18, 5], [22, 5]], P.gilt);
    g.box(mid + 6, 61, c + 20, b - 20, 73, c + 34, P.plankLight);
    g.box(a + 24, 61, c + 16, a + 44, 71, c + 28, P.iron);
  } else if (variant === 'supply_vault') {
    for (const bx of [a, b]) {
      const dir = bx < mid ? -1 : 1;
      for (const bz of [c + 18, cz, d - 18]) {
        for (let step = 0; step < 5; step++) {
          g.box(
            Math.min(bx, bx + dir * (6 - step)),
            3 + step * 15,
            bz - 4,
            Math.max(bx, bx + dir * (6 - step)),
            18 + step * 15,
            bz + 4,
            P.quoinDark
          );
        }
      }
    }
    g.box(b - 28, 92, d - 6, b - 24, 96, d + 18, P.oak);
    strand(g, [[b - 26, 95, d + 4], [b - 26, 106, d - 2]], P.iron, 1);
    g.box(b - 26, 66, d + 16, b - 26, 92, d + 16, P.iron);
    g.box(b - 31, 56, d + 11, b - 21, 67, d + 21, P.plank);
    for (let tier = 0; tier < 3; tier++) {
      g.box(mid + 12, 4 + tier * 13, c + 12, b - 12, 16 + tier * 13, c + 14, P.oak);
      g.box(mid + 12, 4 + tier * 13, c + 12, b - 12, 6 + tier * 13, c + 26, P.oak);
      g.box(mid + 16, 6 + tier * 13, c + 14, mid + 28, 13 + tier * 13, c + 24, P.plankLight);
      g.box(b - 30, 6 + tier * 13, c + 14, b - 18, 13 + tier * 13, c + 24, P.iron);
    }
    g.box(mid + 14, 4, cz + 6, b - 18, 17, cz + 20, P.plank);
    g.box(mid + 8, 61, c + 18, b - 20, 73, c + 34, P.oak);
  } else if (variant === 'land_chancery') {
    g.box(mid - 12, plate + 12, cz - 12, mid + 12, plate + 46, cz + 12, P.pilaster);
    g.clearBox(mid - 5, plate + 28, cz - 13, mid + 5, plate + 40, cz + 13);
    g.box(mid, plate + 36, cz, mid, plate + 46, cz, P.iron);
    g.box(mid - 3, plate + 32, cz - 3, mid + 3, plate + 37, cz + 3, P.gilt);
    for (let py = 0; py <= 16; py++) {
      const r = Math.max(1, 13 - Math.floor((py * 3) / 4));
      g.box(mid - r, plate + 46 + py, cz - r, mid + r, plate + 46 + py, cz + r, P.roofDark);
    }
    g.box(mid + 8, 4, cz - 10, b - 16, 17, cz + 14, P.oak);
    g.box(mid + 10, 17, cz - 8, b - 18, 19, cz + 12, P.seaWater);
    g.box(mid + 18, 19, cz - 2, mid + 30, 23, cz + 6, P.mossB);
    g.box(mid + 6, 4, c + 14, b - 22, 16, c + 26, P.plank);
    g.box(mid + 12, 16, c + 18, mid + 16, 18, c + 22, P.banner);
    g.box(mid + 6, 61, c + 6, b - 12, 98, c + 16, P.oak);
    for (let sx2 = mid + 10; sx2 <= b - 16; sx2 += 6) {
      for (let sy = 66; sy <= 92; sy += 8) {
        g.box(sx2, sy, c + 16, sx2 + 3, sy + 3, c + 17, P.silkB);
      }
    }
  } else if (variant === 'waterwheel_smithy') {
    g.box(b, 0, c + 18, b + 28, 11, d - 18, P.plinth);
    g.box(b + 4, 11, c + 22, b + 24, 12, d - 22, P.seaWater);
    g.box(b, 56, c + 10, b + 18, 64, cz + 4, P.quoinDark);
    g.box(b + 4, 62, c + 12, b + 15, 64, cz + 2, P.seaWater);
    const wx = b + 14;
    const wy = 36;
    const wz = cz + 6;
    g.box(b - 3, wy - 2, wz - 2, wx + 6, wy + 2, wz + 2, P.iron);
    g.box(wx + 4, 11, wz - 2, wx + 6, wy + 2, wz + 2, P.oak);
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const ry = wy + Math.round(24 * Math.sin(rad));
      const rz = wz + Math.round(24 * Math.cos(rad));
      g.box(wx - 4, ry - 1, rz - 1, wx + 4, ry + 1, rz + 1, deg % 45 === 0 ? P.iron : P.oak);
    }
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      strand(
        g,
        [[wx, wy, wz], [wx, wy + Math.round(24 * Math.sin(rad)), wz + Math.round(24 * Math.cos(rad))]],
        P.plankLight,
        1
      );
    }
    g.box(wx - 2, 12, wz + 20, wx + 2, 58, wz + 23, P.seaFoam);
    for (const fx of [mid - 14, b - 24]) {
      g.box(fx - 7, 4, c + 3, fx + 7, plate + 60, c + 18, P.quoinDark);
      g.box(fx - 9, plate + 58, c + 2, fx + 9, plate + 62, c + 20, P.cornice);
      g.box(fx - 4, 6, c + 16, fx + 4, 12, c + 20, 0xff6b1a, 'emissive_coal');
    }
    for (const ax of [mid + 8, b - 28]) {
      g.box(ax - 4, 4, cz, ax + 4, 10, cz + 6, P.oak);
      g.box(ax - 6, 10, cz + 1, ax + 6, 15, cz + 5, P.iron);
    }
    g.box(b - 24, 4, d - 34, b - 10, 12, d - 18, P.quoinLight);
    g.box(b - 22, 11, d - 32, b - 12, 12, d - 20, P.seaWater);
    g.box(mid + 10, 61, c + 22, b - 18, 73, c + 36, P.plankLight);
  } else if (variant === 'alchemy_orangery') {
    g.box(4, 0, c + 10, a, 10, d - 14, P.masonryDark);
    for (let z = c + 10; z <= d - 14; z++) {
      for (let x = 5; x <= a; x++) {
        const t = (a - x) / Math.max(1, a - 5);
        const topY = 44 + Math.round(24 * Math.sqrt(Math.max(0, 1 - t * t)));
        const isRib = (z - c) % 12 === 0 || x === 5 || z === c + 10 || z === d - 14;
        if (x === 5 || z === c + 10 || z === d - 14) {
          g.box(x, 10, z, x, topY, z, isRib ? P.iron : P.glass);
        } else {
          g.box(x, topY - 2, z, x, topY, z, isRib ? P.iron : P.glass);
        }
      }
    }
    g.clearBox(a - 2, 4, cz - 10, a + 4, 40, cz + 10);
    stampFlowerPlanter(g, 8, 10, c + 18, a - 4, d - 22, P);
    g.box(mid - 16, plate + 8, cz - 14, mid + 16, plate + 36, cz + 14, P.iron);
    g.box(mid - 14, plate + 18, cz - 15, mid + 14, plate + 32, cz + 15, P.pal.windowGlow, 'emissive_glass');
    g.box(mid - 18, plate + 36, cz - 18, mid + 18, plate + 42, cz + 18, P.verdigris);
    g.box(mid + 8, 4, c + 18, b - 16, 17, c + 32, P.oak);
    lathe(g, mid + 18, c + 25, [[17, 4], [24, 6], [30, 2], [35, 1]], P.bronze);
    lathe(g, b - 26, c + 25, [[17, 3], [23, 5], [28, 2]], P.glass);
    g.box(mid + 10, 61, c + 16, b - 16, 73, c + 30, P.plankLight);
  } else if (variant === 'silk_tailor') {
    g.box(4, 0, c + 8, a, 4, d - 10, P.masonryDark);
    g.box(7, 4, c + 18, 22, 14, c + 38, P.quoinLight);
    g.box(9, 13, c + 20, 20, 14, c + 36, paint('glaze', 0x25447a));
    g.box(7, 4, d - 42, 22, 14, d - 22, P.quoinLight);
    g.box(9, 13, d - 40, 20, 14, d - 24, paint('glaze', 0x9e2b35));
    for (const pz of [c + 14, d - 16]) {
      g.box(6, 4, pz, 8, 56, pz + 2, P.oak);
      g.box(6, 54, pz, a, 56, pz + 2, P.oak);
    }
    g.box(10, 54, c + 14, 12, 56, d - 14, P.oak);
    g.box(18, 54, c + 14, 20, 56, d - 14, P.oak);
    hangDrapeZ(g, 11, c + 22, c + 44, 54, 26, P.silkA);
    hangDrapeZ(g, 19, d - 46, d - 24, 54, 24, P.banner);
    g.box(mid + 24, 58, d, b - 6, 60, d + 12, P.plank);
    g.box(mid + 24, 60, d + 11, b - 6, 71, d + 12, P.oak);
    g.box(mid + 8, 4, cz - 8, b - 18, 17, cz + 10, P.plankLight);
    g.box(mid + 10, 17, cz - 6, b - 20, 19, cz + 8, P.silkA);
    lathe(g, b - 22, d - 26, [[4, 3], [14, 2], [22, 6], [30, 4], [34, 2]], P.banner);
    g.box(mid + 10, 61, c + 18, b - 18, 86, c + 36, P.oak);
  }

  // 9. Final Hard Invariant Guards: Stairwell Headroom & Unobstructed >= 2.4375m x 3.25m Front Portal
  for (let i = 0; i < stairs.treads; i++) {
    const ty = 6 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, ty - 5, tz - 3, sx + 17, ty, tz, P.plankLight);
    g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
  }
  g.box(mid - 21, 0, d - 7, mid + 21, 3, d + 5, P.masonryDark);
  g.clearBox(mid - 19, 4, d - 7, mid + 19, 55, d + 5);

  const upperFloorM = +((FLOOR2 - GRADE + 1) * FREEPORT_V3_VOXEL_M).toFixed(4);
  const upperStoryH = +((plate - FLOOR2) * FREEPORT_V3_VOXEL_M).toFixed(4);
  const interiorMeta = {
    floors: [0, upperFloorM],
    rooms: cfg.rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 16, z: cz },
      { floor: 1, x: mid + 14, z: c + 24 },
    ],
    doorClearanceMeters: { width: 39 / 16, height: 52 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperFloorM, upperStoryH],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  return shiftHandleSubmerged(h);
}

/* ============================================================================
 * GROUP B: 2 `tower_belfry_scaffold` FREEPORT LANDMARKS
 * ========================================================================== */

function buildHarborBeaconLighthouse(id, ctx) {
  const P = buildPainters('harbor_limestone_bronze');
  const g = grid(156, 254, 150, FREEPORT_V3_VOXEL_M);
  const cx = 78;
  const cz = 66;

  g.box(6, 0, 6, 149, 4, 143, P.plinth);
  stampTideMossSkirt(g, 6, 149, 6, 143, P);
  g.box(10, 4, 10, 145, 4, 139, P.masonryDark);

  // South vaulted harbor customs wing with open Platform 1 on roof (y = 54)
  g.box(42, 5, 96, 114, 54, 140, P.wall);
  for (const qx of [42, 112]) g.box(qx, 5, 96, qx + 2, 56, 140, P.quoinDark);
  g.box(40, 52, 94, 116, 54, 142, P.cornice);
  g.box(40, 55, 138, 116, 61, 141, P.quoinLight);
  for (const lx of [44, 112]) stampHarborLantern(g, lx, 62, 139, P);

  // East harbormaster signal tower wing with open Platform 2 on roof (y = 102)
  g.box(100, 5, 40, 144, 102, 95, P.wallMid);
  for (const wy of [26, 66]) {
    windowBay(g, 122, wy, 95, P.oak, P.pal.shutterHex, 1);
  }
  g.box(98, 100, 38, 146, 102, 97, P.cornice);
  g.box(142, 103, 40, 145, 110, 95, P.quoinLight);
  g.box(143, 110, 44, 144, 138, 45, P.oak);
  hangDrapeZ(g, 143, 45, 59, 136, 14, P.banner);

  // Monumental banded octagonal lighthouse shaft (y = 5..184)
  for (let y = 5; y <= 184; y++) {
    const t = (y - 5) / 179;
    const r = Math.round(32 - 8 * t);
    const bandMat = Math.floor(y / 22) % 2 === 0 ? P.wall : P.quoinDark;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - Math.round(r * 0.42));
        if (oct <= r) {
          setPainted(g, cx + dx, y, cz + dz, oct >= r - 2 && y % 28 < 3 ? P.cornice : bandMat);
        }
      }
    }
  }
  for (const wy of [74, 116, 152]) {
    g.box(cx - 4, wy, cz + 22, cx + 4, wy + 14, cz + 30, P.pal.windowGlow, 'emissive_glass');
    g.box(cx - 6, wy - 2, cz + 22, cx + 6, wy - 1, cz + 31, P.cornice);
  }

  // Corbelled Platform 3 beacon gallery deck at y = 186 (x=48..108, z=36..96)
  for (let step = 0; step < 5; step++) {
    const rad = 26 + step * 2;
    g.box(cx - rad, 181 + step, cz - rad, cx + rad, 181 + step, cz + rad, P.cornice);
  }
  g.box(48, 185, 36, 108, 186, 96, P.masonryDark);
  for (const rx of [48, 108]) g.box(rx, 187, 36, rx, 195, 96, P.bronze);
  for (const rz of [36, 96]) g.box(48, 187, rz, 108, 195, rz, P.bronze);

  for (const [px, pz] of [[53, 41], [103, 41], [53, 91], [103, 91]]) {
    g.box(px, 187, pz, px + 2, 218, pz + 2, P.bronze);
  }
  lathe(g, cx, cz, [[186, 7], [194, 9], [206, 9], [214, 7], [218, 9]], P.pal.lanternCore, 'emissive_lamp');
  for (let dy = 0; dy <= 24; dy++) {
    const r = Math.max(1, 30 - Math.round(dy * 1.2));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r + 2) {
          setPainted(g, cx + dx, 218 + dy, cz + dz, dy < 3 ? P.bronze : P.verdigris);
        }
      }
    }
  }
  lathe(g, cx, cz, [[241, 3], [247, 1], [251, 0]], P.gilt);

  const cp = { x0: 64, x1: 91, y0: 5, y1: 46, z0: 88, z1: 141 };
  g.box(cp.x0 - 2, 0, cp.z0 - 2, cp.x1 + 2, 4, cp.z1 + 2, P.masonryDark);
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: 'harbor_beacon_lighthouse_and_customs_arch',
    platforms: [
      { x0: 48, x1: 108, z0: 102, z1: 136, y: 54 },
      { x0: 102, x1: 140, z0: 44, z1: 92, y: 102 },
      { x0: 52, x1: 104, z0: 40, z1: 92, y: 186 },
    ],
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildCounterweightWinchTower(id, ctx) {
  const P = buildPainters('citadel_granite_blackiron');
  const g = grid(146, 218, 138, FREEPORT_V3_VOXEL_M);

  g.box(6, 0, 6, 139, 4, 131, P.plinth);
  stampTideMossSkirt(g, 6, 139, 6, 131, P);
  g.box(10, 4, 10, 135, 4, 127, P.masonryDark);

  for (const [px, pz] of [[18, 20], [88, 20], [18, 96], [88, 96]]) {
    g.box(px, 5, pz, px + 14, 152, pz + 14, P.quoinDark);
    for (let y = 16; y <= 144; y += 24) {
      g.box(px - 1, y, pz - 1, px + 15, y + 3, pz + 15, P.iron);
    }
  }
  for (const tx of [24, 94]) {
    for (const y0 of [12, 60, 108]) {
      strand(g, [[tx, y0, 34], [tx, y0 + 40, 96]], P.oak, 2);
      strand(g, [[tx, y0 + 40, 34], [tx, y0, 96]], P.oak, 2);
      g.box(tx - 2, y0 + 40, 20, tx + 2, y0 + 43, 110, P.iron);
    }
  }

  g.box(102, 5, 30, 139, 56, 106, P.wallMid);
  g.box(102, 54, 28, 140, 56, 108, P.plank);
  g.box(137, 57, 30, 139, 64, 106, P.iron);
  g.box(118, 5, 24, 126, 44, 30, P.iron);
  lathe(g, 122, 27, [[43, 8], [47, 10], [51, 8]], P.bronze);

  g.box(18, 102, 34, 102, 104, 96, P.plank);
  g.box(18, 100, 34, 102, 102, 36, P.iron);
  g.box(18, 100, 94, 102, 102, 96, P.iron);

  g.box(18, 150, 20, 102, 152, 110, P.plankLight);
  for (const [px, pz] of [[20, 22], [98, 22], [20, 106], [98, 106]]) {
    g.box(px, 152, pz, px + 3, 188, pz + 3, P.oak);
  }

  g.box(20, 174, 24, 100, 178, 28, P.iron);
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const wx = 60 + Math.round(18 * Math.cos(rad));
    const wy = 176 + Math.round(18 * Math.sin(rad));
    g.box(wx - 1, wy - 1, 23, wx + 1, wy + 1, 29, deg % 40 === 0 ? P.gilt : P.bronze);
  }
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    strand(g, [[60, 176, 26], [60 + Math.round(18 * Math.cos(rad)), 176 + Math.round(18 * Math.sin(rad)), 26]], P.iron, 1);
  }
  g.box(46, 78, 25, 47, 176, 27, P.iron);
  g.box(72, 78, 25, 73, 176, 27, P.iron);
  g.box(42, 48, 20, 78, 78, 33, P.quoinLight);
  g.box(41, 54, 19, 79, 57, 34, P.iron);
  g.box(41, 70, 19, 79, 73, 34, P.iron);

  for (let z = 16; z <= 114; z++) {
    const t = Math.abs(z - 65) / 49;
    const h = 187 + Math.round(23 * (1 - t));
    g.box(16, Math.min(187, h - 2), z, 104, h, z, P.roofDark);
  }
  g.box(16, 209, 64, 104, 212, 66, P.ridge);
  stampHarborLantern(g, 98, 138, 113, P, -1, 0);
  stampHarborLantern(g, 22, 138, 113, P, -1, 0);

  const cp = { x0: 40, x1: 79, y0: 5, y1: 46, z0: 36, z1: 114 };
  g.box(cp.x0 - 2, 0, cp.z0 - 2, cp.x1 + 2, 4, cp.z1 + 2, P.masonryDark);
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: 'deepwell_counterweight_elevator_winch_tower',
    platforms: [
      { x0: 104, x1: 136, z0: 34, z1: 102, y: 56 },
      { x0: 36, x1: 84, z0: 38, z1: 92, y: 104 },
      { x0: 36, x1: 84, z0: 38, z1: 92, y: 152 },
    ],
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

/* ============================================================================
 * GROUP C: 3 `bridge_aqueduct` FREEPORT LANDMARKS
 * ========================================================================== */

function buildAirshipMooringBridge(id, ctx) {
  const P = buildPainters('harbor_limestone_bronze');
  const g = grid(218, 184, 136, FREEPORT_V3_VOXEL_M);

  for (const [x0, x1] of [[8, 34], [96, 121], [183, 209]]) {
    g.box(x0, 0, 26, x1, 66, 108, P.plinth);
    g.box(x0 + 2, 12, 28, x1 - 2, 66, 106, P.wall);
    for (const qz of [26, 106]) g.box(x0, 4, qz, x1, 66, qz + 2, P.quoinDark);
    stampTideMossSkirt(g, x0, x1, 26, 108, P);
  }
  for (const [ax0, ax1] of [[35, 95], [122, 182]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x++) {
      const u = (x - midX) / half;
      const archBottom = Math.round(56 - 20 * u * u);
      g.box(x, archBottom, 34, x, 66, 100, P.wallMid);
      if (Math.abs(x - midX) <= 3) g.box(x, archBottom - 2, 32, x, 66, 102, P.cornice);
    }
  }

  g.box(10, 65, 42, 207, 68, 98, P.plank);
  g.box(12, 69, 44, 205, 76, 45, P.bronze);
  g.box(12, 69, 96, 205, 76, 97, P.bronze);
  for (let s = 0; s < 10; s++) {
    g.box(10, 0, 99 + s * 2, 32, 9 + s * 6, 101 + s * 2, P.quoinLight);
  }

  g.box(82, 0, 12, 135, 68, 42, P.masonryDark);
  g.box(86, 68, 14, 131, 106, 42, P.wall);
  g.box(84, 104, 12, 133, 108, 42, P.roof);
  windowBay(g, 108, 82, 14, P.oak, P.pal.shutterHex, -1);

  for (const [mx, mz] of [[102, 20], [114, 20], [102, 32], [114, 32]]) {
    g.box(mx, 108, mz, mx + 2, 166, mz + 2, P.iron);
  }
  for (let y = 116; y <= 160; y += 14) {
    g.box(101, y, 19, 117, y + 2, 35, P.bronze);
  }
  g.box(101, 165, 19, 117, 166, 35, P.bronze);
  lathe(g, 109, 27, [[166, 7], [172, 4], [178, 1]], P.gilt);
  g.box(114, 142, 26, 146, 144, 28, P.iron);
  hangDrapeX(g, 118, 144, 27, 142, 16, P.banner);

  strand(g, [[86, 96, 24], [48, 116, 18]], P.oak, 2);
  strand(g, [[131, 96, 24], [169, 116, 18]], P.oak, 2);
  g.box(48, 114, 18, 48, 117, 18, P.iron);
  g.box(169, 114, 18, 169, 117, 18, P.iron);
  stampHarborLantern(g, 48, 108, 18, P);
  stampHarborLantern(g, 169, 108, 18, P);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'elevated_airship_sky_mooring_gantry_bridge',
    deck: { x0: 14, x1: 203, z0: 47, z1: 93, y: 68 },
    archRiseCells: 4,
    underVoid: { x0: 40, x1: 90, y0: 4, y1: 48, z0: 36, z1: 98 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildBlueprintModelWharf(id, ctx) {
  const P = buildPainters('promenade_sandstone_gilt');
  const g = grid(184, 128, 146, FREEPORT_V3_VOXEL_M);

  for (const [x0, x1] of [[10, 34], [80, 103], [149, 173]]) {
    g.box(x0, 0, 14, x1, 38, 132, P.plinth);
    stampTideMossSkirt(g, x0, x1, 14, 132, P);
  }
  for (const [ax0, ax1] of [[35, 79], [104, 148]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x++) {
      const u = (x - midX) / half;
      const yBot = Math.round(33 - 10 * u * u);
      g.box(x, yBot, 18, x, 38, 128, P.masonryDark);
    }
  }

  g.box(10, 38, 14, 173, 40, 132, P.plank);
  g.box(10, 41, 131, 173, 49, 132, P.oak);
  for (let x = 16; x <= 168; x += 24) {
    g.box(x, 41, 129, x + 3, 47, 131, P.bronze);
  }

  for (const px of [16, 62, 120, 166]) {
    for (const pz of [18, 78]) {
      g.box(px - 2, 41, pz - 2, px + 2, 87, pz + 2, P.oak);
    }
  }
  g.box(14, 41, 16, 169, 87, 20, P.wall);
  for (const bx of [36, 92, 144]) {
    g.box(bx - 12, 54, 20, bx + 12, 78, 22, P.silkB);
    g.box(bx - 10, 58, 22, bx + 10, 74, 22, paint('glaze', 0x2c5678));
  }
  g.box(44, 41, 40, 138, 54, 64, P.oak);
  g.box(42, 54, 38, 140, 56, 66, P.plankLight);
  g.box(46, 56, 42, 136, 57, 62, P.mossB);
  g.box(60, 57, 46, 82, 68, 58, P.pilaster);
  g.box(58, 68, 45, 84, 73, 59, P.roof);
  g.box(104, 57, 46, 118, 78, 58, P.pilaster);
  g.box(103, 78, 45, 119, 83, 59, P.verdigris);

  for (let z = 12; z <= 84; z++) {
    for (let x = 10; x <= 173; x++) {
      const uz = Math.abs(z - 48) / 36;
      const ux = Math.abs(x - 91.5) / 82;
      const h = 88 + Math.round(28 * (1 - Math.max(ux * 0.65, uz)));
      g.box(x, Math.min(87, h - 2), z, x, h, z, P.roof);
    }
  }
  lathe(g, 92, 48, [[114, 4], [119, 2], [122, 1]], P.gilt);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'overwater_blueprint_scale_model_showcase_wharf',
    deck: { x0: 14, x1: 169, z0: 86, z1: 127, y: 40 },
    archRiseCells: 4,
    underVoid: { x0: 38, x1: 76, y0: 4, y1: 28, z0: 24, z1: 120 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildBreakwaterAnglingPier(id, ctx) {
  const P = buildPainters('harbor_limestone_bronze');
  const g = grid(198, 136, 128, FREEPORT_V3_VOXEL_M);

  for (const [x0, x1] of [[8, 36], [92, 118], [142, 190]]) {
    g.box(x0, 0, 14, x1, 40, 112, P.plinth);
    g.box(x0 + 2, 12, 16, x1 - 2, 42, 110, P.masonryDark);
    stampTideMossSkirt(g, x0, x1, 14, 112, P);
  }
  for (const [ax0, ax1] of [[37, 91], [119, 141]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x++) {
      const u = (x - midX) / half;
      const yBot = Math.round(35 - 9 * u * u);
      g.box(x, yBot, 24, x, 42, 102, P.wallMid);
    }
  }

  g.box(10, 40, 24, 190, 42, 102, P.plank);
  g.box(10, 43, 24, 140, 52, 27, P.quoinDark);
  for (const rx of [28, 64, 104]) {
    strand(g, [[rx, 42, 100], [rx, 58, 114]], P.plankLight, 1);
    g.box(rx, 46, 114, rx, 58, 114, P.iron);
  }

  g.box(144, 42, 20, 158, 53, 44, P.quoinLight);
  g.box(146, 51, 22, 156, 53, 42, P.seaWater);
  for (const [px, pz] of [[146, 48], [184, 48], [146, 94], [184, 94]]) {
    g.box(px, 42, pz, px + 3, 94, pz + 3, P.oak);
  }
  g.box(160, 42, 48, 187, 94, 51, P.wall);
  g.box(146, 68, 48, 187, 70, 97, P.plankLight);
  for (let z = 44; z <= 100; z++) {
    const t = Math.abs(z - 72) / 28;
    const h = 94 + Math.round(22 * (1 - t));
    g.box(143, Math.min(93, h - 2), z, 190, h, z, P.roof);
  }
  g.box(184, 42, 28, 187, 118, 31, P.iron);
  g.box(181, 118, 25, 190, 125, 34, P.pal.lanternCore, 'emissive_lamp');
  g.box(180, 125, 24, 191, 129, 35, P.bronze);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'deepwater_granite_breakwater_and_angling_pier',
    deck: { x0: 14, x1: 138, z0: 30, z1: 96, y: 42 },
    archRiseCells: 4,
    underVoid: { x0: 40, x1: 88, y0: 4, y1: 30, z0: 26, z1: 98 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

/* ============================================================================
 * GROUP D: 9 `plaza_pavilion_stall` FREEPORT LANDMARKS
 * ========================================================================== */

function buildBronzeTideClockArch(id, ctx) {
  const P = buildPainters('harbor_limestone_bronze');
  const g = grid(172, 166, 124, FREEPORT_V3_VOXEL_M);
  const cx = 86;

  // Stepped harbor quay stone terrace deck (z = 8..115 -> spanZ = 108 >= 96!)
  g.box(10, 0, 8, 161, 4, 115, P.plinth);
  stampTideMossSkirt(g, 10, 161, 8, 115, P);
  g.box(14, 4, 12, 157, 6, 111, P.wallMid);

  for (const [x0, x1] of [[20, 60], [112, 152]]) {
    g.box(x0, 7, 32, x1, 82, 90, P.wall);
    for (let y = 10; y <= 76; y += 12) {
      g.box(x0 - 2, y, 30, x0 + 4, y + 5, 92, P.quoinDark);
      g.box(x1 - 4, y, 30, x1 + 2, y + 5, 92, P.quoinDark);
    }
    const midP = Math.floor((x0 + x1) / 2);
    g.clearBox(midP - 5, 26, 86, midP + 5, 48, 91);
    stampHarborLantern(g, midP, 30, 88, P, -1, 0);
    g.clearBox(midP - 5, 26, 31, midP + 5, 48, 36);
    stampHarborLantern(g, midP, 30, 34, P, 1, 0);
  }

  for (let x = 61; x <= 111; x++) {
    const u = (x - cx) / 26;
    const archY = Math.round(74 - 12 * u * u);
    g.box(x, archY, 34, x, 82, 88, P.wallMid);
  }
  g.box(18, 80, 28, 154, 86, 94, P.cornice);
  g.box(34, 86, 36, 138, 134, 86, P.wall);
  g.box(30, 132, 32, 142, 137, 90, P.cornice);

  for (let dy = -24; dy <= 24; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 576) {
        const ring = d2 >= 400 ? P.bronze : d2 >= 300 ? P.verdigris : P.pal.lanternCore;
        for (const fz of [35, 87]) {
          setPainted(g, cx + dx, 110 + dy, fz, ring);
        }
      }
    }
  }
  for (const fz of [34, 88]) {
    strand(g, [[cx, 110, fz], [cx, 128, fz]], P.iron, 1);
    strand(g, [[cx, 110, fz], [cx + 14, 116, fz]], P.gilt, 1);
  }

  for (let py = 0; py <= 18; py++) {
    const hw = Math.max(4, 38 - py * 2);
    g.box(cx - hw, 137 + py, 42, cx + hw, 137 + py, 80, P.roof);
  }
  lathe(g, cx, 61, [[155, 4], [160, 2], [162, 1]], P.gilt);

  const cp = { x0: 64, x1: 107, y0: 7, y1: 58, z0: 20, z1: 102 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'bronze_tide_clock_harbor_gateway_arch',
    deck: { x0: 14, x1: 157, z0: 12, z1: 111, y: 6 },
    clearPassage: cp,
    canopyY: 80,
    focalBox: { x0: 34, x1: 138, y0: 80, y1: 158, z0: 34, z1: 88 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildSkylitMarketArcade(id, ctx) {
  const P = buildPainters('promenade_sandstone_gilt');
  const g = grid(214, 148, 154, FREEPORT_V3_VOXEL_M);

  g.box(8, 0, 10, 205, 4, 143, P.plinth);
  g.box(12, 4, 14, 201, 5, 139, P.wallMid);
  for (const dz of [48, 104]) g.box(14, 5, dz, 199, 5, dz + 1, P.bronze);

  for (const [z0, z1, frontZ, dir] of [[16, 44, 44, 1], [108, 136, 108, -1]]) {
    g.box(16, 6, z0, 197, 84, dir > 0 ? z0 + 3 : z1 - 3, P.wall);
    g.box(16, 52, Math.min(z0, frontZ), 197, 55, Math.max(z1, frontZ), P.oak);
    for (let x = 20; x <= 194; x += 28) {
      g.box(x - 2, 6, Math.min(z0, frontZ), x + 2, 84, Math.max(z1, frontZ + dir * 2), P.pilaster);
      if (x <= 166) {
        g.box(x + 5, 6, frontZ - dir * 8, x + 23, 18, frontZ - dir * 2, P.oak);
        for (let k = 0; k < 3; k++) {
          lathe(g, x + 8 + k * 6, frontZ - dir * 5, [[18, 2], [23, 3], [26, 1]], k % 2 === 0 ? P.gilt : P.banner);
        }
        for (let s = 0; s < 8; s++) {
          g.box(
            x + 1,
            52 - Math.floor(s / 2),
            frontZ + dir * (1 + s),
            x + 27,
            53 - Math.floor(s / 2),
            frontZ + dir * (1 + s),
            s % 2 === 0 ? P.silkA : P.silkB
          );
        }
        stampHarborLantern(g, x, 42, frontZ + dir * 4, P, -dir, 0);
      }
    }
    g.box(14, 82, z0 - 2, 199, 86, z1 + 2, P.cornice);
  }

  const arcadeArchAt = (zz) => {
    const u = Math.max(-1, Math.min(1, (zz - 76) / 38));
    return 86 + Math.round(48 * Math.sqrt(Math.max(0, 1 - u * u)));
  };
  for (let z = 38; z <= 114; z++) {
    const archY = arcadeArchAt(z);
    const lowY = Math.max(85, Math.min(archY - 2, arcadeArchAt(z - 1), arcadeArchAt(z + 1)));
    for (let x = 14; x <= 199; x++) {
      const isIronRib = (x - 14) % 22 < 2 || Math.abs(z - 76) <= 2 || z === 38 || z === 114;
      g.box(x, lowY, z, x, archY, z, isIronRib ? P.iron : P.glass);
    }
  }
  g.box(14, 133, 75, 199, 140, 77, P.bronze);

  const cp = { x0: 18, x1: 195, y0: 6, y1: 68, z0: 56, z1: 96 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'skylit_colonnade_merchant_promenade_arcade',
    deck: { x0: 14, x1: 199, z0: 16, z1: 137, y: 5 },
    clearPassage: cp,
    canopyY: 84,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildBountyRecruitAtrium(id, ctx) {
  const P = buildPainters('citadel_granite_blackiron');
  const g = grid(168, 126, 148, FREEPORT_V3_VOXEL_M);

  g.box(8, 0, 8, 159, 4, 139, P.plinth);
  g.box(12, 4, 12, 155, 5, 135, P.masonryDark);

  g.box(14, 6, 14, 153, 66, 18, P.wall);
  g.box(14, 6, 14, 18, 66, 126, P.wall);
  g.box(149, 6, 14, 153, 66, 126, P.wall);

  for (let x = 22; x <= 146; x += 24) {
    g.box(x, 6, 36, x + 3, 64, 39, P.oak);
    if (x <= 122) {
      g.box(x + 5, 16, 18, x + 21, 46, 21, P.plank);
      for (const px of [x + 8, x + 15]) {
        for (const py of [22, 34]) {
          g.box(px, py, 21, px + 4, py + 7, 22, P.silkB);
          g.box(px + 2, py + 1, 22, px + 2, py + 1, 22, P.banner);
        }
      }
    }
  }
  for (let z = 44; z <= 116; z += 24) {
    g.box(34, 6, z, 37, 64, z + 3, P.oak);
    g.box(130, 6, z, 133, 64, z + 3, P.oak);
  }

  for (let z = 12; z <= 42; z++) {
    const h = 64 + Math.round(18 * (1 - Math.abs(z - 27) / 15));
    g.box(12, Math.min(64, h - 2), z, 155, h, z, P.roofDark);
  }
  for (let x = 12; x <= 40; x++) {
    const h = 64 + Math.round(16 * (1 - Math.abs(x - 26) / 14));
    g.box(x, Math.min(64, h - 2), 38, x, h, 128, P.roofDark);
  }
  for (let x = 127; x <= 155; x++) {
    const h = 64 + Math.round(16 * (1 - Math.abs(x - 141) / 14));
    g.box(x, Math.min(64, h - 2), 38, x, h, 128, P.roofDark);
  }

  g.box(68, 6, 50, 99, 8, 81, P.quoinLight);
  for (const [kx, kz] of [[70, 52], [95, 52], [70, 77], [95, 77]]) {
    g.box(kx, 9, kz, kx + 2, 63, kz + 2, P.oak);
  }
  g.box(78, 9, 60, 89, 19, 71, P.plankLight);
  lathe(g, 84, 65, [[19, 3], [25, 4], [29, 2]], P.bronze);
  for (let py = 0; py <= 46; py++) {
    const r = Math.max(1, 20 - Math.floor((py * 2) / 5));
    g.box(84 - r, 63 + py, 65 - r, 84 + r, 63 + py, 65 + r, py < 3 ? P.oak : P.roof);
  }
  lathe(g, 84, 65, [[109, 3], [115, 1], [118, 0]], P.gilt);

  const cp = { x0: 54, x1: 113, y0: 6, y1: 54, z0: 90, z1: 132 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'guild_bounty_board_and_party_recruitment_atrium',
    deck: { x0: 14, x1: 153, z0: 14, z1: 133, y: 5 },
    clearPassage: cp,
    canopyY: 62,
    focalBox: { x0: 66, x1: 101, y0: 6, y1: 116, z0: 48, z1: 83 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildDeepwellCollarPlaza(id, ctx) {
  const P = buildPainters('citadel_granite_blackiron');
  const g = grid(208, 162, 198, FREEPORT_V3_VOXEL_M);
  const cx = 104;
  const cz = 90;

  g.box(10, 0, 10, 197, 4, 187, P.plinth);
  stampTideMossSkirt(g, 10, 197, 10, 187, P);
  g.box(14, 4, 14, 193, 6, 183, P.masonryDark);

  for (let dx = -38; dx <= 38; dx++) {
    for (let dz = -38; dz <= 38; dz++) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 1444 && d2 >= 576) {
        const isKeystone = Math.round((Math.atan2(dz, dx) * 8) / Math.PI) % 2 === 0;
        g.box(cx + dx, 7, cz + dz, cx + dx, 24, cz + dz, isKeystone ? P.quoinDark : P.quoinLight);
      } else if (d2 < 576) {
        g.box(cx + dx, 5, cz + dz, cx + dx, 6, cz + dz, P.iron);
        if (d2 >= 420 && (dx + dz) % 5 === 0) {
          setPainted(g, cx + dx, 7, cz + dz, P.pal.windowGlow);
        }
      }
    }
  }

  for (const [ox, oz] of [[32, 32], [176, 32], [32, 148], [176, 148]]) {
    g.box(ox - 9, 7, oz - 9, ox + 9, 20, oz + 9, P.quoinDark);
    for (let y = 21; y <= 118; y++) {
      const r = Math.max(2, 7 - Math.floor((y - 21) / 22));
      g.box(ox - r, y, oz - r, ox + r, y, oz + r, y % 16 === 0 ? P.bronze : P.pilaster);
    }
    lathe(g, ox, oz, [[118, 4], [126, 2], [132, 0]], P.gilt);
    const bx = ox + (ox < cx ? 16 : -16);
    g.box(bx - 3, 7, oz - 3, bx + 3, 22, oz + 3, P.iron);
    g.box(bx - 4, 22, oz - 4, bx + 4, 27, oz + 4, 0xff701a, 'emissive_coal');
    strand(
      g,
      [[ox, 26, oz], [Math.round((ox + cx) / 2), 18, Math.round((oz + cz) / 2)], [cx + (ox < cx ? -34 : 34), 24, cz + (oz < cz ? -20 : 20)]],
      P.iron,
      2
    );
  }

  for (const gx of [cx - 34, cx + 30]) {
    g.box(gx, 24, cz - 8, gx + 4, 126, cz + 8, P.quoinDark);
  }
  for (let x = cx - 36; x <= cx + 36; x++) {
    const u = (x - cx) / 36;
    const archY = 122 + Math.round(24 * (1 - u * u));
    g.box(x, archY - 6, cz - 7, x, archY, cz + 7, P.iron);
  }
  lathe(g, cx, cz, [[145, 5], [151, 3], [155, 1]], P.gilt);
  g.box(cx - 1, 55, cz - 1, cx + 1, 145, cz + 1, P.iron);
  g.box(cx - 8, 44, cz - 8, cx + 8, 55, cz + 8, P.bronze);

  const cp = { x0: 70, x1: 137, y0: 7, y1: 56, z0: 136, z1: 178 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'hundred_floor_deepwell_main_collar_monument_plaza',
    deck: { x0: 16, x1: 191, z0: 16, z1: 181, y: 6 },
    clearPassage: cp,
    focalBox: { x0: 64, x1: 144, y0: 7, y1: 154, z0: 50, z1: 130 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildEstatePortalPavilion(id, ctx) {
  const P = buildPainters('harbor_limestone_bronze');
  const g = grid(152, 146, 130, FREEPORT_V3_VOXEL_M);
  const cx = 76;
  const cz = 64;

  g.box(10, 0, 10, 141, 4, 119, P.plinth);
  stampTideMossSkirt(g, 10, 141, 10, 119, P);
  g.box(14, 4, 14, 137, 6, 115, P.wall);

  for (const px of [22, 46, 104, 128]) {
    for (const pz of [24, 102]) {
      g.box(px - 3, 7, pz - 3, px + 3, 12, pz + 3, P.quoinLight);
      g.box(px - 2, 13, pz - 2, px + 2, 68, pz + 2, P.pilaster);
      g.box(px - 3, 64, pz - 3, px + 3, 68, pz + 3, P.cornice);
    }
  }
  for (const [sx, dir] of [[34, 1], [116, -1]]) {
    g.box(sx - 8, 7, 44, sx + 8, 15, 84, P.plank);
    g.box(sx - 12, 62, 22, sx + 12, 68, 104, P.oak);
    for (let i = 0; i < 3; i++) {
      const hz = 36 + i * 24;
      g.box(sx - 1, 44, hz - 5, sx + 1, 62, hz + 5, i === 1 ? P.banner : P.silkA);
      g.box(sx + dir * 2, 49, hz - 2, sx + dir * 2, 55, hz + 2, P.gilt);
    }
  }

  g.box(16, 68, 18, 135, 74, 110, P.cornice);
  for (let z = 16; z <= 112; z++) {
    for (let x = 14; x <= 137; x++) {
      const ux = Math.abs(x - cx) / 62;
      const uz = Math.abs(z - cz) / 48;
      const h = 75 + Math.round(22 * (1 - Math.max(ux, uz)));
      g.box(x, 74, z, x, h, z, P.roof);
    }
  }
  for (let dy = 0; dy <= 30; dy++) {
    const r = Math.max(1, 24 - Math.round(dy * 0.72));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r + 1) {
          setPainted(g, cx + dx, 95 + dy, cz + dz, dy < 4 ? P.cornice : P.verdigris);
        }
      }
    }
  }
  lathe(g, cx, cz, [[125, 4], [132, 2], [138, 0]], P.gilt);

  const cp = { x0: 56, x1: 95, y0: 7, y1: 58, z0: 18, z1: 112 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'friend_estate_charter_embarkation_portal_pavilion',
    deck: { x0: 14, x1: 137, z0: 14, z1: 115, y: 6 },
    clearPassage: cp,
    canopyY: 68,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildOpenFlameKitchenStage(id, ctx) {
  const P = buildPainters('tavern_shipwood_hearth');
  const g = grid(146, 118, 122, FREEPORT_V3_VOXEL_M);

  g.box(8, 0, 8, 137, 4, 113, P.plinth);
  g.box(12, 4, 12, 133, 5, 109, P.wallMid);

  for (const [px, pz] of [[16, 16], [126, 16], [16, 70], [126, 70]]) {
    g.box(px, 6, pz, px + 4, 59, pz + 4, P.oak);
  }

  g.box(24, 6, 18, 68, 38, 38, P.roofSub);
  g.clearBox(34, 12, 24, 58, 28, 39);
  g.box(36, 12, 26, 56, 14, 36, 0xff6b1a, 'emissive_coal');
  g.box(74, 6, 20, 120, 18, 38, P.quoinDark);
  g.box(76, 18, 22, 118, 20, 36, P.iron);
  g.box(82, 16, 24, 112, 18, 34, 0xff7720, 'emissive_coal');
  g.box(88, 20, 26, 106, 23, 31, P.plankLight);

  // Hanging spice pots & roasted sea-fish rack anchored directly into roof beams (y=46..59)
  g.box(26, 46, 42, 28, 59, 43, P.iron);
  g.box(118, 46, 42, 120, 59, 43, P.iron);
  g.box(26, 46, 42, 120, 47, 43, P.iron);
  for (let hx = 36; hx <= 108; hx += 18) {
    g.box(hx, 36, 42, hx + 2, 46, 43, hx % 36 === 0 ? P.bronze : P.banner);
  }

  g.box(26, 6, 52, 118, 19, 60, P.oak);
  g.box(24, 19, 50, 120, 21, 62, P.plankLight);
  for (let sx = 34; sx <= 110; sx += 18) {
    lathe(g, sx, 68, [[6, 2], [12, 1], [14, 4]], P.plank);
  }

  for (let z = 10; z <= 96; z++) {
    for (let x = 10; x <= 135; x++) {
      const ux = Math.abs(x - 72.5) / 63;
      const uz = Math.abs(z - 53) / 43;
      const h = 60 + Math.round(26 * (1 - Math.max(ux, uz)));
      g.box(x, 58, z, x, h, z, P.roof);
    }
  }
  g.box(58, 58, 24, 86, 107, 40, P.bronze);
  g.box(56, 107, 22, 88, 110, 42, P.iron);

  const cp = { x0: 36, x1: 109, y0: 6, y1: 50, z0: 76, z1: 106 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'open_flame_seafood_culinary_show_kitchen',
    deck: { x0: 12, x1: 133, z0: 12, z1: 109, y: 5 },
    clearPassage: cp,
    canopyY: 58,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildTieredBardTheater(id, ctx) {
  const P = buildPainters('tavern_shipwood_hearth');
  const g = grid(196, 134, 166, FREEPORT_V3_VOXEL_M);
  const cx = 98;

  g.box(10, 0, 10, 185, 4, 155, P.plinth);
  stampTideMossSkirt(g, 10, 185, 10, 155, P);
  g.box(14, 4, 14, 181, 5, 151, P.wallMid);

  for (let z = 98; z <= 148; z++) {
    for (let x = 20; x <= 176; x++) {
      const dist = Math.hypot((x - cx) * 0.78, z - 82);
      if (dist >= 24 && dist <= 72) {
        const tier = Math.floor((dist - 24) / 9);
        if (Math.abs(x - cx) >= 10) {
          g.box(x, 6, z, x, 8 + tier * 3, z, tier % 2 === 0 ? P.wall : P.plank);
        }
      }
    }
  }
  for (const bx of [22, 174]) {
    g.box(bx - 3, 6, 118, bx + 3, 30, 124, P.quoinDark);
    g.box(bx - 4, 30, 117, bx + 4, 35, 125, 0xff751f, 'emissive_coal');
  }

  g.box(38, 6, 18, 158, 14, 58, P.plankLight);
  g.box(38, 6, 58, 158, 14, 59, P.oak);
  for (let fx = 48; fx <= 148; fx += 20) {
    g.box(fx - 1, 14, 57, fx + 1, 17, 58, P.pal.lanternCore, 'emissive_lamp');
  }

  for (let z = 18; z <= 56; z++) {
    for (let x = 40; x <= 156; x++) {
      const ux = (x - cx) / 58;
      const uz = (56 - z) / 38;
      const r2 = ux * ux;
      if (r2 <= 1) {
        const archTop = 58 + Math.round(64 * Math.sqrt(Math.max(0, 1 - r2)) * (0.45 + 0.55 * uz));
        const isWall = z <= 22 || Math.abs(ux) >= 0.88;
        const rib = Math.round(Math.atan2(archTop - 15, x - cx) * 14) % 2 === 0;
        if (isWall) {
          g.box(x, 14, z, x, archTop, z, rib ? P.oak : P.plank);
        } else {
          g.box(x, Math.max(14, archTop - 4), z, x, archTop, z, rib ? P.roof : P.plankLight);
        }
      }
    }
  }
  g.box(88, 14, 36, 90, 42, 38, P.gilt);
  strand(g, [[89, 42, 37], [104, 34, 37], [100, 14, 37]], P.gilt, 1);
  for (let sx = 92; sx <= 99; sx += 2) {
    g.box(sx, 14, 37, sx, 38, 37, P.bronze);
  }
  lathe(g, 118, 40, [[14, 2], [20, 4], [26, 1]], P.oak);

  const cp = { x0: 66, x1: 129, y0: 6, y1: 54, z0: 64, z1: 94 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'tiered_coastal_stone_bardic_amphitheater',
    deck: { x0: 14, x1: 181, z0: 14, z1: 151, y: 5 },
    clearPassage: cp,
    focalBox: { x0: 40, x1: 156, y0: 6, y1: 124, z0: 18, z1: 58 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildRealmsCompassFountain(id, ctx) {
  const P = buildPainters('garden_marble_cypress');
  const g = grid(176, 132, 162, FREEPORT_V3_VOXEL_M);
  const cx = 88;
  const cz = 74;

  g.box(10, 0, 10, 165, 4, 151, P.plinth);
  g.box(14, 4, 14, 161, 5, 147, P.wall);
  g.box(20, 5, cz - 2, 155, 5, cz + 2, P.bronze);
  g.box(cx - 2, 5, 20, cx + 2, 5, 142, P.bronze);

  for (let dx = -28; dx <= 28; dx++) {
    for (let dz = -28; dz <= 28; dz++) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 16);
      if (oct <= 28 && oct >= 24) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 15, cz + dz, P.pilaster);
      } else if (oct < 24) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 12, cz + dz, P.seaWater);
      }
    }
  }
  lathe(
    g,
    cx,
    cz,
    [
      [12, 10],
      [26, 5],
      [32, 14],
      [36, 4],
      [54, 4],
      [60, 9],
      [64, 3],
      [86, 3],
    ],
    P.pilaster
  );
  g.box(cx - 1, 84, cz - 1, cx + 1, 123, cz + 1, P.gilt);
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ry = 102 + Math.round(16 * Math.sin(rad));
    const rx = cx + Math.round(16 * Math.cos(rad));
    const rz = cz + Math.round(16 * Math.cos(rad));
    g.box(rx - 1, ry - 1, cz - 1, rx + 1, ry + 1, cz + 1, P.gilt);
    g.box(cx - 1, ry - 1, rz - 1, cx + 1, ry + 1, rz + 1, P.bronze);
  }
  for (const [jx, jz] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) {
    strand(g, [[cx + Math.sign(jx) * 3, 60, cz + Math.sign(jz) * 3], [cx + jx, 42, cz + jz], [cx + Math.round(jx * 1.4), 12, cz + Math.round(jz * 1.4)]], P.seaFoam, 1);
  }

  for (const px of [22, 54, 122, 154]) {
    g.box(px - 2, 6, 20, px + 2, 64, 24, P.pilaster);
  }
  g.box(18, 64, 18, 158, 68, 34, P.oak);
  for (let x = 22; x <= 154; x += 8) {
    g.box(x, 68, 18, x + 2, 71, 34, P.mossB);
    if (x % 16 === 6) g.box(x, 71, 24, x + 1, 73, 28, P.flowerA);
  }
  for (const [bx, bz] of [[24, 54], [24, 96], [140, 54], [140, 96]]) {
    stampFlowerPlanter(g, bx, 6, bz, bx + 12, bz + 16, P);
  }
  g.box(24, 6, 74, 34, 12, 90, P.pilaster);
  g.box(142, 6, 74, 152, 12, 90, P.pilaster);

  const cp = { x0: 56, x1: 119, y0: 6, y1: 52, z0: 110, z1: 144 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'four_realms_compass_fountain_and_flower_pergola',
    deck: { x0: 14, x1: 161, z0: 14, z1: 147, y: 5 },
    clearPassage: cp,
    focalBox: { x0: 60, x1: 116, y0: 6, y1: 123, z0: 46, z1: 102 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

function buildCypressSeaBelvedere(id, ctx) {
  const P = buildPainters('garden_marble_cypress');
  const g = grid(160, 138, 128, FREEPORT_V3_VOXEL_M);
  const cx = 80;
  const cz = 56;

  g.box(8, 0, 8, 151, 4, 119, P.plinth);
  stampTideMossSkirt(g, 8, 151, 8, 119, P);
  g.box(12, 4, 12, 147, 6, 115, P.wall);

  g.box(14, 7, 14, 16, 19, 15, P.pilaster);
  g.box(143, 7, 14, 145, 19, 15, P.pilaster);
  g.box(14, 17, 13, 145, 19, 15, P.cornice);
  for (let x = 16; x <= 144; x += 6) {
    g.box(x, 7, 14, x + 2, 17, 15, P.pilaster);
  }

  buildCypressTree(g, 22, 7, 28, 112, 10, P);
  buildCypressTree(g, 138, 7, 28, 116, 10, P);
  buildCypressTree(g, 22, 7, 98, 96, 9, P);
  buildCypressTree(g, 138, 7, 98, 100, 9, P);

  for (const [px, pz] of [[40, 26], [116, 26], [40, 82], [116, 82]]) {
    g.box(px, 7, pz, px + 4, 63, pz + 4, P.pilaster);
  }
  g.box(79, 7, 32, 81, 22, 34, P.oak);
  strand(g, [[74, 26, 24], [80, 22, 33], [84, 19, 40]], P.gilt, 2);

  for (let z = 20; z <= 90; z++) {
    for (let x = 34; x <= 126; x++) {
      const ux = Math.abs(x - cx) / 46;
      const uz = Math.abs(z - cz) / 35;
      const h = 64 + Math.round(18 * (1 - Math.max(ux, uz)));
      g.box(x, 62, z, x, h, z, P.roof);
    }
  }
  g.box(52, 78, 36, 108, 95, 76, P.pilaster);
  for (let z = 32; z <= 80; z++) {
    for (let x = 48; x <= 112; x++) {
      const ux = Math.abs(x - cx) / 32;
      const uz = Math.abs(z - cz) / 24;
      const h = 96 + Math.round(26 * (1 - Math.max(ux, uz)));
      g.box(x, 94, z, x, h, z, P.roofLight);
    }
  }
  lathe(g, cx, cz, [[121, 4], [127, 2], [131, 0]], P.gilt);

  const cp = { x0: 54, x1: 105, y0: 7, y1: 54, z0: 54, z1: 110 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'terraced_cypress_marble_harbor_overlook_belvedere',
    deck: { x0: 12, x1: 147, z0: 12, z1: 115, y: 6 },
    clearPassage: cp,
    canopyY: 62,
    focalBox: { x0: 36, x1: 124, y0: 62, y1: 130, z0: 22, z1: 88 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

/* ============================================================================
 * DISPATCH TABLE & MEASURED OCCUPIED SPANS (1/16m = 0.0625m)
 * ========================================================================== */

const CIVIC_BUILDERS = Object.freeze({
  c9_fpt_harbor_beacon_lighthouse: buildHarborBeaconLighthouse,
  c9_fpt_airship_mooring_bridge: buildAirshipMooringBridge,
  c9_fpt_bronze_tide_clock_arch: buildBronzeTideClockArch,
  c9_fpt_skylit_market_arcade: buildSkylitMarketArcade,
  c9_fpt_bounty_recruit_atrium: buildBountyRecruitAtrium,
  c9_fpt_deepwell_collar_plaza: buildDeepwellCollarPlaza,
  c9_fpt_counterweight_winch_tower: buildCounterweightWinchTower,
  c9_fpt_estate_portal_pavilion: buildEstatePortalPavilion,
  c9_fpt_blueprint_model_wharf: buildBlueprintModelWharf,
  c9_fpt_open_flame_kitchen_stage: buildOpenFlameKitchenStage,
  c9_fpt_tiered_bard_theater: buildTieredBardTheater,
  c9_fpt_realms_compass_fountain: buildRealmsCompassFountain,
  c9_fpt_cypress_sea_belvedere: buildCypressSeaBelvedere,
  c9_fpt_breakwater_angling_pier: buildBreakwaterAnglingPier,
});

/* ============================================================================
 * SESSION 2 V3.2 WAVE W04 (CARBON-05 / L035):
 * 12 Assigned Grand Freeport Landmarks Polish:
 * - True 4-facade physical relief (+Z, -Z, -X, +X), zero flat matchbox shells
 * - Deep submerged plinths (minY = -1.0m <= -0.95m) + 4-corner slopeAnchors
 * - Calm 0xf8f8f8-bucket-aligned masonry/timber/roof courses (0 FLAT_PATCH, lean shell <= [36k, 4.5k])
 * - Procedural 2-floor shellSpec & uncoupled interiors on 4 W04 enterable halls
 * - True octagonal 1F masonry rotunda + cruciform apses on c9_fpt_octagonal_auction_hall
 * - Stepped cruciform market arcade + skylight cupola + clothParts (C) on c9_fpt_skylit_market_arcade
 * - Cut-through glazed openings + glassPanes (G) on auction_hall, land_chancery, seafront_tavern, deepwell_collar_plaza
 * - Hole-free wind-reactive clothParts (C) on estate_portal_pavilion, seafront_grand_tavern, skylit_market_arcade
 * - Real waterFeatures (W) replacing fake voxel block water on realms_compass_fountain
 * - Named rotating waterwheel submesh + kineticParts (K) on waterwheel_master_smithy
 * - M深井主塔 3-LOD modular instanced monument slice (DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC + buildDeepwellCollarPlazaMonumentSlice)
 * ========================================================================== */

const GRADE_W04 = 16;
const FLOOR2_W04 = 72;
const SUBMERGED_W04_M = GRADE_W04 * FREEPORT_V3_VOXEL_M; // 1.000m (minY = -1.0m <= -0.95m)

function makeBucketPainterW04(hex, kind = 'ashlar', lodLevel = 0, densityMode = 'house') {
  const r0 = Math.min(248, ((hex >> 16) & 255) & 0xf8);
  const g0 = Math.min(248, ((hex >> 8) & 255) & 0xf8);
  const b0 = Math.min(248, (hex & 255) & 0xf8);
  const c0 = (r0 << 16) | (g0 << 8) | b0;
  const c1 = ((r0 + 3) << 16) | ((g0 + 3) << 8) | (b0 + 3);
  const c2 = ((r0 + 5) << 16) | ((g0 + 5) << 8) | (b0 + 5);
  const c3 = ((r0 + 7) << 16) | ((g0 + 7) << 8) | (b0 + 7);
  const shades = [c0, c1, c2, c3];
  const coarse = lodLevel >= 1;
  const fineCivic = !coarse && densityMode === 'civic';
  const calmRotunda = !coarse && densityMode === 'rotunda';

  if (kind === 'timber') {
    const sx = coarse ? 22 : fineCivic ? 7 : calmRotunda ? 12 : 9;
    const sy = coarse ? 16 : fineCivic ? 5 : calmRotunda ? 9 : 7;
    return (x, y, z) => {
      const bx = Math.floor(x / sx);
      const by = Math.floor(y / sy);
      const bz = Math.floor(z / sx);
      return shades[(bx + by * 2 + bz * 3) & 3];
    };
  }
  if (kind === 'tile') {
    const st = coarse ? 20 : fineCivic ? 6 : calmRotunda ? 11 : 8;
    const sy = coarse ? 14 : fineCivic ? 4 : calmRotunda ? 7 : 5;
    return (x, y, z) => {
      const bx = Math.floor(x / st);
      const bz = Math.floor(z / st);
      const by = Math.floor(y / sy);
      return shades[(bx * 3 + bz + by) & 3];
    };
  }
  const sy = coarse ? 16 : fineCivic ? 4 : calmRotunda ? 8 : 6;
  const sc = coarse ? 22 : fineCivic ? 7 : calmRotunda ? 13 : 10;
  return (x, y, z) => {
    const row = Math.floor(y / sy);
    const col = Math.floor((x + z + (row & 1) * 5) / sc);
    const depth = Math.floor((x - z + 512) / sc);
    return shades[(row + col * 2 + depth) & 3];
  };
}

function buildCalmPaintersW04(paletteKey, lodLevel = 0, densityMode = 'house') {
  const pal =
    FREEPORT_DISTRICT_PALETTES[paletteKey] ||
    FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    plinth: makeBucketPainterW04(pal.foundationA, 'ashlar', lodLevel, densityMode),
    masonryDark: makeBucketPainterW04(pal.foundationB, 'ashlar', lodLevel, densityMode),
    trimDark: makeBucketPainterW04(pal.foundationTrim, 'ashlar', lodLevel, densityMode),
    mossA: makeBucketPainterW04(pal.tideMossA, 'tile', lodLevel, densityMode),
    mossB: makeBucketPainterW04(pal.tideMossB, 'tile', lodLevel, densityMode),
    wall: makeBucketPainterW04(pal.wallPrimary, 'ashlar', lodLevel, densityMode),
    wallMid: makeBucketPainterW04(pal.wallSecondary, 'ashlar', lodLevel, densityMode),
    wallShade: makeBucketPainterW04(pal.wallTertiary, 'ashlar', lodLevel, densityMode),
    plaster: makeBucketPainterW04(pal.wallPrimary, 'ashlar', lodLevel, densityMode),
    quoinDark: makeBucketPainterW04(pal.quoinDark, 'ashlar', lodLevel, densityMode),
    quoinLight: makeBucketPainterW04(pal.quoinLight, 'ashlar', lodLevel, densityMode),
    pilaster: makeBucketPainterW04(pal.pilasterStone, 'ashlar', lodLevel, densityMode),
    cornice: makeBucketPainterW04(pal.corniceTrim, 'ashlar', lodLevel, densityMode),
    oak: makeBucketPainterW04(pal.timberFrame, 'timber', lodLevel, densityMode),
    plank: makeBucketPainterW04(pal.timberPlank, 'timber', lodLevel, densityMode),
    plankLight: makeBucketPainterW04(pal.timberLight, 'timber', lodLevel, densityMode),
    shutter: makeBucketPainterW04(pal.shutterHex, 'timber', lodLevel, densityMode),
    roof: makeBucketPainterW04(pal.roofPrimary, 'tile', lodLevel, densityMode),
    roofSub: makeBucketPainterW04(pal.roofSecondary, 'tile', lodLevel, densityMode),
    roofLight: makeBucketPainterW04(pal.roofLight, 'tile', lodLevel, densityMode),
    roofDark: makeBucketPainterW04(pal.roofDark, 'tile', lodLevel, densityMode),
    ridge: makeBucketPainterW04(pal.roofRidge, 'timber', lodLevel, densityMode),
    iron: makeBucketPainterW04(pal.metalDark, 'timber', lodLevel, densityMode),
    bronze: makeBucketPainterW04(pal.bronzeMid, 'timber', lodLevel, densityMode),
    gilt: makeBucketPainterW04(pal.bronzeBright, 'timber', lodLevel, densityMode),
    verdigris: makeBucketPainterW04(pal.verdigrisHex, 'tile', lodLevel, densityMode),
    silkA: makeBucketPainterW04(pal.awningA, 'tile', lodLevel, densityMode),
    silkB: makeBucketPainterW04(pal.awningB, 'tile', lodLevel, densityMode),
    banner: makeBucketPainterW04(pal.bannerAccent, 'tile', lodLevel, densityMode),
    flowerA: makeBucketPainterW04(pal.flowerA, 'tile', lodLevel, densityMode),
    flowerB: makeBucketPainterW04(pal.flowerB, 'tile', lodLevel, densityMode),
    glass: makeBucketPainterW04(pal.windowGlow, 'tile', lodLevel, densityMode),
  };
}

function fillColW04(g, x, y0, y1, z, mat, matKey = 1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const isFn = typeof mat === 'function';
  for (let y = ay; y <= by; y += 1) {
    g.set(x, y, z, isFn ? mat(x, y, z) : mat, matKey);
  }
}

function lockCalmRoofW04(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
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
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge = x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        fillColW04(g, x, Math.min(plate, low), Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      const rib = Math.floor(Math.abs(z - cz)) % 12 === 0 ? 1 : 0;
      fillColW04(g, x, low, h + rib, z, cover);
    }
  }
}

function computeOccupiedGridBoundsW04(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, minY = Y, minZ = Z;
  let maxX = -1, maxY = -1, maxZ = -1;
  for (let y = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      const base = (y * Z + z) * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[base + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeSlopeFoundationMetaW04(span) {
  const halfWM = +((span[0] * FREEPORT_V3_VOXEL_M) * 0.5).toFixed(4);
  const halfDM = +((span[2] * FREEPORT_V3_VOXEL_M) * 0.5).toFixed(4);
  const anchorY = -SUBMERGED_W04_M;
  return Object.freeze({
    skirtDepthMeters: SUBMERGED_W04_M,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: anchorY, z: halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: halfDM }),
    ]),
  });
}

function shiftHandleSubmergedW04(h, namedSubmeshes = null) {
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SUBMERGED_W04_M;
    }
    if (namedSubmeshes && namedSubmeshes[buf.materialKey]) {
      const subName = namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SUBMERGED_W04_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SUBMERGED_W04_M).toFixed(5);
  return h;
}

function stampDeepPlinthW04(g, x0, x1, z0, z1, P) {
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 7, z1 + 2, P.plinth);
  g.box(x0 - 1, 8, z0 - 1, x1 + 1, 13, z1 + 1, P.masonryDark);
  g.box(x0 - 1, 14, z0 - 1, x1 + 1, GRADE_W04 - 1, z1 + 1, P.trimDark);
  for (let x = x0; x <= x1; x += 16) {
    g.box(x, 0, z0 - 2, Math.min(x1, x + 5), 5, z0 - 2, P.mossA);
    g.box(x, 0, z1 + 2, Math.min(x1, x + 5), 5, z1 + 2, P.mossB);
  }
  for (let z = z0; z <= z1; z += 16) {
    g.box(x0 - 2, 0, z, x0 - 2, 5, Math.min(z1, z + 5), P.mossA);
    g.box(x1 + 2, 0, z, x1 + 2, 5, Math.min(z1, z + 5), P.mossB);
  }
}

function cutGlazedWindowZ_W04(g, panes, x, y, zWall, side, P, opts = {}) {
  const hw = opts.hw ?? 7;
  const h = opts.h ?? 16;
  const Z = (d) => zWall + side * d;
  const zIn = Math.min(Z(-5), Z(2));
  const zOut = Math.max(Z(-5), Z(2));
  g.clearBox(x - hw, y, zIn, x + hw, y + h, zOut);
  g.box(x - hw - 2, y - 2, Math.min(Z(-1), Z(3)), x + hw + 2, y - 1, Math.max(Z(-1), Z(3)), P.cornice);
  g.box(x - hw - 2, y + h + 1, Math.min(Z(-1), Z(2)), x + hw + 2, y + h + 3, Math.max(Z(-1), Z(2)), P.cornice);
  g.box(x, y, Z(-1), x, y + h, Z(-1), P.oak);
  g.box(x - hw, y + Math.floor(h * 0.55), Z(-1), x + hw, y + Math.floor(h * 0.55), Z(-1), P.oak);
  for (const s of [-1, 1]) {
    g.box(x + s * (hw + 1), y, Math.min(zWall, Z(1)), x + s * (hw + 2), y + h, Math.max(zWall, Z(1)), P.oak);
    if (opts.shutters !== false) {
      g.box(x + s * (hw + 3), y + 1, Z(1), x + s * (hw + 6), y + h - 1, Z(1), P.shutter);
    }
  }
  if (panes) {
    panes.push({
      gx: x + 0.5,
      gy: y + (h + 1) * 0.5,
      gz: Z(-1) + 0.5,
      rot: [0, side > 0 ? 0 : Math.PI, 0],
      size: [+(((hw * 2 + 1) * FREEPORT_V3_VOXEL_M).toFixed(3)), +(((h + 1) * FREEPORT_V3_VOXEL_M).toFixed(3))],
      tint: opts.tint ?? 0xd8eef8,
    });
  }
}

function cutGlazedWindowX_W04(g, panes, xWall, y, z, side, P, opts = {}) {
  const hw = opts.hw ?? 7;
  const h = opts.h ?? 16;
  const X = (d) => xWall + side * d;
  const xIn = Math.min(X(-5), X(2));
  const xOut = Math.max(X(-5), X(2));
  g.clearBox(xIn, y, z - hw, xOut, y + h, z + hw);
  g.box(Math.min(X(-1), X(3)), y - 2, z - hw - 2, Math.max(X(-1), X(3)), y - 1, z + hw + 2, P.cornice);
  g.box(Math.min(X(-1), X(2)), y + h + 1, z - hw - 2, Math.max(X(-1), X(2)), y + h + 3, z + hw + 2, P.cornice);
  g.box(X(-1), y, z, X(-1), y + h, z, P.oak);
  g.box(X(-1), y + Math.floor(h * 0.55), z - hw, X(-1), y + Math.floor(h * 0.55), z + hw, P.oak);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * (hw + 1), Math.max(xWall, X(1)), y + h, z + s * (hw + 2), P.oak);
    if (opts.shutters !== false) {
      g.box(X(1), y + 1, z + s * (hw + 3), X(1), y + h - 1, z + s * (hw + 6), P.shutter);
    }
  }
  if (panes) {
    panes.push({
      gx: X(-1) + 0.5,
      gy: y + (h + 1) * 0.5,
      gz: z + 0.5,
      rot: [0, side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((hw * 2 + 1) * FREEPORT_V3_VOXEL_M).toFixed(3)), +(((h + 1) * FREEPORT_V3_VOXEL_M).toFixed(3))],
      tint: opts.tint ?? 0xd8eef8,
    });
  }
}


/* ----------------------------------------------------------------------------
 * W04 CARBON-05b: 4-FACADE PHYSICAL ARCHITECTURAL MICRO-RELIEF SCULPTORS (LOD0)
 * - Turned 3D stone/oak/bronze balustrades (plinth + neck + vase belly + capital + handrail)
 * - Four-facade dentil & modillion corbel cornices (+Z, -Z, -X, +X)
 * - Cast-iron / bronze harbor mooring bollards & wrought-iron lantern brackets
 * - Watertight 1-voxel (6.25cm) running-bond ashlar V-joints, fluted pilasters,
 *   coffered arch/canopy soffits, and roof pantile / plaza flagstone lap joints
 * - Preserves exact outer X/Y/Z bounds, LOD1, and distant shell <= [24k, 3.9k]
 * -------------------------------------------------------------------------- */

const W04_MICRO_RELIEF_BUDGET = Object.freeze({
  "c9_fpt_octagonal_auction_hall": 940,
  "c9_fpt_seafront_grand_tavern": 350,
  "c9_fpt_waterwheel_master_smithy": 1040,
  "c9_fpt_freeport_land_chancery": 2170,
  "c9_fpt_deepwell_collar_plaza": 1820,
  "c9_fpt_skylit_market_arcade": 2760,
  "c9_fpt_bounty_recruit_atrium": 3820,
  "c9_fpt_realms_compass_fountain": 5900,
  "c9_fpt_estate_portal_pavilion": 6250,
  "c9_fpt_blueprint_model_wharf": 5420,
  "c9_fpt_airship_mooring_bridge": 5480,
  "c9_fpt_breakwater_angling_pier": 6250
});

function setIfInBoundsW04(g, occ, x, y, z, painter, isProtected = null) {
  if (
    x <= occ.minX || x >= occ.maxX ||
    y <= occ.minY || y >= occ.maxY ||
    z <= occ.minZ || z >= occ.maxZ
  ) {
    return;
  }
  if (isProtected && isProtected(x, y, z)) return;
  const c = typeof painter === 'function' ? painter(x, y, z) : painter;
  g.set(x, y, z, c, 1);
}

function stampTurnedBalustradeX_W04(g, occ, x0, x1, yBase, z, P, opts = {}) {
  const step = opts.step ?? 4;
  const postMat = opts.postMat ?? P.pilaster;
  const railMat = opts.railMat ?? P.cornice;
  const guard = opts.isProtected ?? null;
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  for (let x = ax; x <= bx; x += 1) {
    setIfInBoundsW04(g, occ, x, yBase, z, postMat, guard);
    for (let dz = -1; dz <= 1; dz += 1) {
      setIfInBoundsW04(g, occ, x, yBase + 6, z + dz, railMat, guard);
    }
    if ((x - ax) % 2 === 0) {
      setIfInBoundsW04(g, occ, x, yBase + 7, z, railMat, guard);
    }
  }
  for (let x = ax; x <= bx; x += step) {
    const isNewel = x === ax || x + step > bx || (x - ax) % (step * 5) === 0;
    if (isNewel) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dy = 0; dy <= 7; dy += 1) {
            setIfInBoundsW04(g, occ, x + dx, yBase + dy, z + dz, dy >= 6 ? railMat : postMat, guard);
          }
        }
      }
      setIfInBoundsW04(g, occ, x, yBase + 8, z, P.bronze ?? railMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 9, z, P.bronze ?? railMat, guard);
    } else {
      for (let dz = -1; dz <= 1; dz += 1) {
        setIfInBoundsW04(g, occ, x, yBase + 1, z + dz, postMat, guard);
        setIfInBoundsW04(g, occ, x, yBase + 3, z + dz, postMat, guard);
        setIfInBoundsW04(g, occ, x, yBase + 5, z + dz, railMat, guard);
      }
      setIfInBoundsW04(g, occ, x - 1, yBase + 3, z, postMat, guard);
      setIfInBoundsW04(g, occ, x + 1, yBase + 3, z, postMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 2, z, postMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 4, z, postMat, guard);
    }
  }
}

function stampTurnedBalustradeZ_W04(g, occ, x, yBase, z0, z1, P, opts = {}) {
  const step = opts.step ?? 4;
  const postMat = opts.postMat ?? P.pilaster;
  const railMat = opts.railMat ?? P.cornice;
  const guard = opts.isProtected ?? null;
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  for (let z = az; z <= bz; z += 1) {
    setIfInBoundsW04(g, occ, x, yBase, z, postMat, guard);
    for (let dx = -1; dx <= 1; dx += 1) {
      setIfInBoundsW04(g, occ, x + dx, yBase + 6, z, railMat, guard);
    }
    if ((z - az) % 2 === 0) {
      setIfInBoundsW04(g, occ, x, yBase + 7, z, railMat, guard);
    }
  }
  for (let z = az; z <= bz; z += step) {
    const isNewel = z === az || z + step > bz || (z - az) % (step * 5) === 0;
    if (isNewel) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dy = 0; dy <= 7; dy += 1) {
            setIfInBoundsW04(g, occ, x + dx, yBase + dy, z + dz, dy >= 6 ? railMat : postMat, guard);
          }
        }
      }
      setIfInBoundsW04(g, occ, x, yBase + 8, z, P.bronze ?? railMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 9, z, P.bronze ?? railMat, guard);
    } else {
      for (let dx = -1; dx <= 1; dx += 1) {
        setIfInBoundsW04(g, occ, x + dx, yBase + 1, z, postMat, guard);
        setIfInBoundsW04(g, occ, x + dx, yBase + 3, z, postMat, guard);
        setIfInBoundsW04(g, occ, x + dx, yBase + 5, z, railMat, guard);
      }
      setIfInBoundsW04(g, occ, x, yBase + 3, z - 1, postMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 3, z + 1, postMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 2, z, postMat, guard);
      setIfInBoundsW04(g, occ, x, yBase + 4, z, postMat, guard);
    }
  }
}

function stampMooringBollardW04(g, occ, x, yBase, z, P, isProtected = null) {
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      setIfInBoundsW04(g, occ, x + dx, yBase, z + dz, P.quoinDark, isProtected);
      setIfInBoundsW04(g, occ, x + dx, yBase + 1, z + dz, P.iron, isProtected);
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        setIfInBoundsW04(g, occ, x + dx, yBase + 4, z + dz, P.iron, isProtected);
        setIfInBoundsW04(g, occ, x + dx, yBase + 5, z + dz, P.bronze, isProtected);
      }
    }
  }
  setIfInBoundsW04(g, occ, x, yBase + 2, z, P.iron, isProtected);
  setIfInBoundsW04(g, occ, x, yBase + 3, z, P.iron, isProtected);
  setIfInBoundsW04(g, occ, x - 2, yBase + 4, z, P.bronze, isProtected);
  setIfInBoundsW04(g, occ, x + 2, yBase + 4, z, P.bronze, isProtected);
  setIfInBoundsW04(g, occ, x, yBase + 6, z, P.bronze, isProtected);
}

function stampDentilEntablatureRectW04(g, occ, x0, x1, y, z0, z1, P, pitch = 3, isProtected = null) {
  const mat = P.cornice;
  for (let x = x0 + 1; x <= x1 - 1; x += pitch) {
    setIfInBoundsW04(g, occ, x, y, z0 - 1, mat, isProtected);
    setIfInBoundsW04(g, occ, x, y - 1, z0 - 1, mat, isProtected);
    setIfInBoundsW04(g, occ, x, y, z1 + 1, mat, isProtected);
    setIfInBoundsW04(g, occ, x, y - 1, z1 + 1, mat, isProtected);
    if ((x - x0) % (pitch * 2) === 1) {
      setIfInBoundsW04(g, occ, x, y, z0 - 2, mat, isProtected);
      setIfInBoundsW04(g, occ, x, y, z1 + 2, mat, isProtected);
    }
  }
  for (let z = z0 + 1; z <= z1 - 1; z += pitch) {
    setIfInBoundsW04(g, occ, x0 - 1, y, z, mat, isProtected);
    setIfInBoundsW04(g, occ, x0 - 1, y - 1, z, mat, isProtected);
    setIfInBoundsW04(g, occ, x1 + 1, y, z, mat, isProtected);
    setIfInBoundsW04(g, occ, x1 + 1, y - 1, z, mat, isProtected);
    if ((z - z0) % (pitch * 2) === 1) {
      setIfInBoundsW04(g, occ, x0 - 2, y, z, mat, isProtected);
      setIfInBoundsW04(g, occ, x1 + 2, y, z, mat, isProtected);
    }
  }
}

function stampWroughtBracketW04(g, occ, x, y, z, dx, dz, P, isProtected = null) {
  for (let i = 1; i <= 3; i += 1) {
    setIfInBoundsW04(g, occ, x + dx * i, y, z + dz * i, P.iron, isProtected);
  }
  setIfInBoundsW04(g, occ, x + dx, y - 2, z + dz, P.iron, isProtected);
  setIfInBoundsW04(g, occ, x + dx * 2, y - 1, z + dz * 2, P.iron, isProtected);
  setIfInBoundsW04(g, occ, x + dx * 3, y - 1, z + dz * 3, P.bronze, isProtected);
  setIfInBoundsW04(g, occ, x + dx * 3, y - 2, z + dz * 3, P.bronze, isProtected);
}

function applyFourFacadeSurfaceMicroReliefW04(id, g, occ, isProtected = null) {
  const maxCarves = W04_MICRO_RELIEF_BUDGET[id] ?? 0;
  if (maxCarves <= 0) return;

  const { dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const snap = new Uint32Array(g.cells);

  const mX = Math.ceil(X / 4);
  const mY = Math.ceil(Y / 4);
  const mZ = Math.ceil(Z / 4);
  const macroCounts = new Uint8Array(mX * mY * mZ);
  for (let y = 0; y < Y; y += 1) {
    const my = (y >> 2) * mZ * mX;
    for (let z = 0; z < Z; z += 1) {
      const mz = my + (z >> 2) * mX;
      const row = y * S + z * X;
      for (let x = 0; x < X; x += 1) {
        if (snap[row + x]) {
          const mi = mz + (x >> 2);
          if (macroCounts[mi] < 255) macroCounts[mi] += 1;
        }
      }
    }
  }

  // Buckets: 0:+Z, 1:-Z, 2:+X, 3:-X, 4:-Y (coffered soffits), 5:+Y (pantile / flagstone lap courses)
  const buckets = [[], [], [], [], [], []];
  const xLo = Math.max(2, occ.minX + 1);
  const xHi = Math.min(X - 3, occ.maxX - 1);
  const yLo = Math.max(2, occ.minY + 1);
  const yHi = Math.min(Y - 3, occ.maxY - 1);
  const zLo = Math.max(2, occ.minZ + 1);
  const zHi = Math.min(Z - 3, occ.maxZ - 1);

  for (let y = yLo; y <= yHi; y += 1) {
    const rowY = y * S;
    const ashlarRow = (y / 3) | 0;
    const ry = y % 3;
    for (let z = zLo; z <= zHi; z += 1) {
      const base = rowY + z * X;
      for (let x = xLo; x <= xHi; x += 1) {
        const idx = base + x;
        const cell = snap[idx];
        if (!cell || (cell >>> 24) !== 1) continue;
        if (isProtected && isProtected(x, y, z)) continue;
        const bucketColor = cell & 0xf8f8f8;

        if (!snap[idx + X] && snap[idx - X] && snap[idx - 2 * X] && (snap[idx - X] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - S] && snap[idx + S]) {
            const ru = (x + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[0].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - X] && snap[idx + X] && snap[idx + 2 * X] && (snap[idx + X] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - S] && snap[idx + S]) {
            const ru = (x + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[1].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx + 1] && snap[idx - 1] && snap[idx - 2] && (snap[idx - 1] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - X] && snap[idx + X] && snap[idx - S] && snap[idx + S]) {
            const ru = (z + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[2].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - 1] && snap[idx + 1] && snap[idx + 2] && (snap[idx + 1] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - X] && snap[idx + X] && snap[idx - S] && snap[idx + S]) {
            const ru = (z + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[3].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - S] && snap[idx + S] && snap[idx + 2 * S] && (snap[idx + S] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - X] && snap[idx + X]) {
            const cx4 = x & 3;
            const cz4 = z & 3;
            if ((cx4 === 1 || cx4 === 2) && (cz4 === 1 || cz4 === 2) && !(cx4 === 2 && cz4 === 2)) {
              buckets[4].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx + S] && snap[idx - S] && snap[idx - 2 * S] && (snap[idx - S] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - X] && snap[idx + X]) {
            const tileRow = (z / 3) | 0;
            const rz = z % 3;
            const rx = (x + (tileRow & 1) * 3) % 6;
            if ((rz === 0 && (rx === 2 || rx === 3 || rx === 4)) || (rx === 0 && rz === 1)) {
              buckets[5].push(idx);
            }
          }
        }
      }
    }
  }

  let carved = 0;
  const tryCarve = (idx) => {
    const y = (idx / S) | 0;
    const rem = idx - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    const mi = ((y >> 2) * mZ + (z >> 2)) * mX + (x >> 2);
    if (macroCounts[mi] <= 3) return false;
    g.cells[idx] = 0;
    macroCounts[mi] -= 1;
    carved += 1;
    return true;
  };

  const primary = [buckets[0], buckets[1], buckets[2], buckets[3], buckets[4]];
  const maxLen = Math.max(...primary.map((b) => b.length));
  const primeStride = 7;
  for (let pass = 0; pass < primeStride && carved < maxCarves; pass += 1) {
    for (let k = pass; k < maxLen && carved < maxCarves; k += primeStride) {
      for (let bi = 0; bi < primary.length && carved < maxCarves; bi += 1) {
        if (k < primary[bi].length) tryCarve(primary[bi][k]);
      }
    }
  }

  const topBucket = buckets[5];
  for (let pass = 0; pass < primeStride && carved < maxCarves; pass += 1) {
    for (let k = pass; k < topBucket.length && carved < maxCarves; k += primeStride) {
      tryCarve(topBucket[k]);
    }
  }
}

function makeCivicProtectedPredW04(civicStructureMeta) {
  const cp = civicStructureMeta?.clearPassage;
  const uv = civicStructureMeta?.underVoid;
  const dk = civicStructureMeta?.deck;
  const isBridge = civicStructureMeta?.archetype === 'bridge_aqueduct';
  return (x, y, z) => {
    if (cp) {
      if (x >= cp.x0 - 1 && x <= cp.x1 + 1 && z >= cp.z0 - 1 && z <= cp.z1 + 1 && y >= cp.y0 - 2 && y <= cp.y1 + 1) {
        return true;
      }
    }
    if (uv) {
      if (x >= uv.x0 && x <= uv.x1 && y >= uv.y0 && y <= uv.y1 && z >= uv.z0 && z <= uv.z1) {
        return true;
      }
    }
    if (isBridge && dk) {
      if (x >= dk.x0 && x <= dk.x1 && z >= dk.z0 && z <= dk.z1 && y >= dk.y - 1 && y <= dk.y + 34) {
        return true;
      }
    }
    return false;
  };
}

function finalizeW04Civic(id, g, ctx, civicStructureMeta, extraGrid = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ0 = computeOccupiedGridBoundsW04(g);
  if ((ctx?.lodLevel ?? 0) === 0) {
    const guard = makeCivicProtectedPredW04(civicStructureMeta);
    if (typeof extraGrid.sculptLod0 === 'function') {
      extraGrid.sculptLod0(occ0, guard);
    }
    applyFourFacadeSurfaceMicroReliefW04(id, g, occ0, guard);
    g.pruneFloatingVoxels({ policy: 'ground' });
  }
  const occ = computeOccupiedGridBoundsW04(g);
  const lx = (gx) => +(((gx - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ly = (gy) => +(((gy - GRADE_W04) * FREEPORT_V3_VOXEL_M).toFixed(4));

  const foundationMeta = makeSlopeFoundationMetaW04(occ.span);
  const glassPanes = extraGrid.panes?.length
    ? Object.freeze(
        extraGrid.panes.map((p) =>
          Object.freeze({
            position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
            rotation: Object.freeze([...p.rot]),
            size: Object.freeze([...p.size]),
            tint: p.tint ?? 0xd8eef8,
          })
        )
      )
    : undefined;

  const clothParts = extraGrid.cloth?.length
    ? Object.freeze(
        extraGrid.cloth.map((c, idx) =>
          Object.freeze({
            position: Object.freeze([lx(c.gx), ly(c.gy), lz(c.gz)]),
            ...(c.rot ? { rotation: Object.freeze([...c.rot]) } : {}),
            size: Object.freeze([...c.size]),
            tint: c.tint ?? 0x9c3b2e,
            pin: c.pin ?? 'top',
            amplitude: c.amplitude ?? 0.12,
            phase: c.phase ?? +(idx * 0.73).toFixed(3),
          })
        )
      )
    : undefined;

  const waterFeatures = extraGrid.water?.length
    ? Object.freeze(
        extraGrid.water.map((w, idx) =>
          Object.freeze({
            kind: w.kind,
            position: Object.freeze([lx(w.gx), ly(w.gy), lz(w.gz)]),
            ...(w.rot ? { rotation: Object.freeze([...w.rot]) } : {}),
            size: Object.freeze([...w.size]),
            tint: w.tint ?? 0x429aab,
            amplitude: w.amplitude ?? 0.08,
            phase: w.phase ?? +(idx * 0.61).toFixed(3),
          })
        )
      )
    : undefined;

  const h = finish(id, g, ctx, {
    civicStructureMeta,
    foundationMeta,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
    ...(waterFeatures ? { waterFeatures } : {}),
  });
  return shiftHandleSubmergedW04(h);
}

/* ----------------------------------------------------------------------------
 * W04 WALKABLE 2-STORY HOUSE SHELL & 4 LANDMARK VARIANTS
 * -------------------------------------------------------------------------- */

const W04_HOUSE_SPECS = Object.freeze({
  c9_fpt_octagonal_auction_hall: {
    dim: [232, 232, 206],
    a: 26, b: 196, c: 24, d: 162, plate: 126, rise: 26, hip: true, kick: 4, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['八角竞拍主圆厅', '二层贵宾包厢与托管账房'],
    roomKinds: ['auction_rotunda_1f', 'auction_vip_gallery_2f'],
    variant: 'auction_rotunda',
    stairOffsetA: 36,
    collectGlass: true,
  },
  c9_fpt_freeport_land_chancery: {
    dim: [196, 202, 178],
    a: 18, b: 154, c: 24, d: 140, plate: 124, rise: 34, hip: false, kick: 4, sag: 0,
    paletteKey: 'harbor_limestone_bronze',
    rooms: ['海岛拓荒公证前厅', '二层海岸红契档案阁'],
    roomKinds: ['land_chancery_hall_1f', 'charter_archive_2f'],
    variant: 'land_chancery',
    stairOffsetA: 12,
    collectGlass: true,
  },
  c9_fpt_seafront_grand_tavern: {
    dim: [224, 206, 202],
    a: 22, b: 192, c: 22, d: 160, plate: 124, rise: 36, hip: false, kick: 0, sag: 3,
    paletteKey: 'tavern_shipwood_hearth',
    rooms: ['海鲜壁炉船首酒厅', '二层观海橡木宴饮阁'],
    roomKinds: ['seafront_tavern_1f', 'harbor_banquet_loft_2f'],
    variant: 'seafront_tavern',
    stairOffsetA: 12,
    collectGlass: true,
  },
  c9_fpt_waterwheel_master_smithy: {
    dim: [212, 198, 178],
    a: 20, b: 162, c: 20, d: 142, plate: 120, rise: 32, hip: false, kick: 2, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['双高炉重兵锻造厅', '二层制琴与铭刻工室'],
    roomKinds: ['master_forge_1f', 'engraving_atelier_2f'],
    variant: 'waterwheel_smithy',
    stairOffsetA: 12,
    collectGlass: false,
  },
});

function buildW04FreeportHouse(id, ctx) {
  const cfg = W04_HOUSE_SPECS[id];
  const { a, b, c, d, plate, rise, hip, kick, sag, variant } = cfg;
  const P = buildCalmPaintersW04(cfg.paletteKey, ctx?.lodLevel ?? 0, variant === 'auction_rotunda' ? 'rotunda' : 'house');
  const g = grid(cfg.dim[0], cfg.dim[1], cfg.dim[2], FREEPORT_V3_VOXEL_M);
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);
  const panes = [];
  const cloth = [];
  const kinetics = [];
  const water = [];
  const namedSubmeshes = {};
  const lampMatKey = variant === 'waterwheel_smithy' ? 'emissive_glass' : 'emissive_lamp';

  const isOct = variant === 'auction_rotunda';
  const octCut = 46;
  const inOct1F = (x, z) =>
    !isOct ||
    ((x - a) + (z - c) >= octCut &&
      (b - x) + (z - c) >= octCut &&
      (x - a) + (d - z) >= octCut &&
      (b - x) + (d - z) >= octCut);

  // 1. Deep -1.0m plinth (y = 0..15) & 2F floor slab (y = 70..72) using row-wise spans (low box count!)
  if (isOct) {
    for (let z = c - 2; z <= d + 2; z += 1) {
      const zClamped = Math.max(c, Math.min(d, z));
      const cutZ = Math.max(0, octCut - Math.min(zClamped - c, d - zClamped));
      const xL = Math.max(a - 2, a + cutZ - 2);
      const xR = Math.min(b + 2, b - cutZ + 2);
      if (xL <= xR) {
        g.box(xL, 0, z, xR, 8, z, P.plinth);
        g.box(xL, 9, z, xR, 13, z, P.masonryDark);
        g.box(xL, 14, z, xR, GRADE_W04 - 1, z, P.plank);
      }
    }
  } else {
    stampDeepPlinthW04(g, a, b, c, d, P);
    g.box(a + 2, 14, c + 2, b - 2, GRADE_W04 - 1, d - 2, P.plank);
  }

  g.box(a, FLOOR2_W04 - 2, c, b, FLOOR2_W04, d, P.plank);
  for (let z = c + 10; z <= d - 10; z += 16) {
    if (!isOct || (z - c >= octCut && d - z >= octCut)) {
      g.box(a + 5, FLOOR2_W04 - 4, z, b - 5, FLOOR2_W04 - 3, z + 2, P.oak);
    }
  }

  // 2. Walkable 19-tread interior oak staircase
  const stairs = { x: a + cfg.stairOffsetA, z: d - 18, width: 18, treads: 19, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, FLOOR2_W04 - 5, sz - 78, sx + 18, FLOOR2_W04 + 2, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE_W04 + 2 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, Math.max(GRADE_W04, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 12, tz - 1, P.oak);
  }
  g.box(sx + 18, FLOOR2_W04 + 1, sz - 78, sx + 19, FLOOR2_W04 + 13, sz - 2, P.oak);

  // 3. True 4-facade architectural walls with physical relief
  const wallMat = variant === 'land_chancery' ? P.plaster : P.wall;
  if (isOct) {
    for (let z = c; z <= d; z += 1) {
      for (let x = a; x <= b; x += 1) {
        if (!inOct1F(x, z)) continue;
        const dA = x - a;
        const dB = b - x;
        const dC = z - c;
        const dD = d - z;
        const diagDist = Math.min(
          dA + dC - octCut,
          dB + dC - octCut,
          dA + dD - octCut,
          dB + dD - octCut
        );
        const orthoDist = Math.min(dA, dB, dC, dD);
        const wallDist = Math.min(orthoDist, diagDist);
        if (wallDist <= 3) {
          const isVertexPier =
            (Math.abs(orthoDist) <= 3 && Math.abs(diagDist) <= 5) ||
            (orthoDist <= 1 && (Math.abs(x - mid) === 26 || Math.abs(z - cz) === 22));
          fillColW04(g, x, GRADE_W04, FLOOR2_W04 - 8, z, isVertexPier ? P.pilaster : wallMat);
        }
      }
    }
    for (let step = 0; step < 6; step += 1) {
      const cutS = Math.max(0, octCut - step * 8);
      const yS = FLOOR2_W04 - 8 + step;
      const matS = step % 2 === 0 ? P.cornice : P.quoinLight;
      for (let z = c; z <= d; z += 1) {
        for (let x = a; x <= b; x += 1) {
          const ok =
            (x - a) + (z - c) >= cutS &&
            (b - x) + (z - c) >= cutS &&
            (x - a) + (d - z) >= cutS &&
            (b - x) + (d - z) >= cutS;
          if (!ok) continue;
          const dist = Math.min(
            x - a, b - x, z - c, d - z,
            (x - a) + (z - c) - cutS,
            (b - x) + (z - c) - cutS,
            (x - a) + (d - z) - cutS,
            (b - x) + (d - z) - cutS
          );
          if (dist <= 4) setPainted(g, x, yS, z, matS);
        }
      }
    }
    for (const wz of [c, d - 3]) g.box(a, FLOOR2_W04 - 2, wz, b, plate, wz + 3, wallMat);
    for (const wx of [a, b - 3]) g.box(wx, FLOOR2_W04 - 2, c, wx + 3, plate, d, wallMat);
  } else {
    for (const wz of [c, d - 3]) g.box(a, GRADE_W04, wz, b, plate, wz + 3, wallMat);
    for (const wx of [a, b - 3]) g.box(wx, GRADE_W04, c, wx + 3, plate, d, wallMat);
  }

  for (const by of [GRADE_W04 + 8, FLOOR2_W04 - 2, plate - 4]) {
    const bandMat = by < FLOOR2_W04 - 10 ? P.masonryDark : by === FLOOR2_W04 - 2 ? P.oak : P.cornice;
    if (!isOct || by >= FLOOR2_W04 - 2) {
      g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bandMat);
      g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bandMat);
      g.box(a - 1, by, c, a + 3, by + 2, d, bandMat);
      g.box(b - 3, by, c, b + 1, by + 2, d, bandMat);
    }
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      const yStart = isOct ? FLOOR2_W04 - 2 : GRADE_W04;
      g.box(qx - 2, yStart, qz - 2, qx + 2, plate, qz + 2, P.quoinDark);
      for (let y = yStart + 4; y < plate - 4; y += 12) {
        const qMat = variant === 'waterwheel_smithy' ? P.quoinDark : (((y / 12) | 0) % 2 === 0 ? P.quoinLight : P.pilaster);
        g.box(qx - 3, y, qz - 3, qx + 3, y + 5, qz + 3, qMat);
      }
    }
  }
  const pilXs = isOct ? [mid - 30, mid + 30] : [a + 32, mid, b - 32];
  for (const px of pilXs) {
    for (const pz of [c, d]) {
      if (pz === d && Math.abs(px - mid) < 26) continue;
      const out = pz === d ? 1 : -1;
      g.box(px - 2, GRADE_W04, Math.min(pz, pz + out * 3), px + 2, plate - 2, Math.max(pz, pz + out * 3), P.pilaster);
    }
  }
  const pilZs = isOct ? [cz - 18, cz + 18] : [c + 30, cz, d - 30];
  for (const pz of pilZs) {
    for (const px of [a, b]) {
      if (variant === 'waterwheel_smithy' && px === b && Math.abs(pz - (cz + 6)) < 32) continue;
      const out = px === b ? 1 : -1;
      g.box(Math.min(px, px + out * 3), GRADE_W04, pz - 2, Math.max(px, px + out * 3), plate - 2, pz + 2, P.pilaster);
    }
  }

  // 4. Cut-Through Glazed Windows (G) or Sculpted Recessed Windows on all 4 facades
  const winXs = isOct ? [mid - 42, mid + 42] : [a + 24, b - 24];
  for (const wz of [c, d]) {
    const s = wz === d ? 1 : -1;
    for (const wx of winXs) {
      if (wz === d && Math.abs(wx - mid) < 32) continue;
      for (const wy of [GRADE_W04 + 18, FLOOR2_W04 + 14]) {
        if (isOct && wy < FLOOR2_W04) continue;
        if (cfg.collectGlass) {
          cutGlazedWindowZ_W04(g, panes, wx, wy, wz, s, P, { hw: 6, h: 16 });
        } else {
          windowBay(g, wx, wy, wz, P.oak, P.pal.shutterHex, s);
        }
      }
    }
  }
  const sideWinZs = isOct ? [cz - 30, cz + 30] : [c + 28, d - 30];
  for (const wx of [a, b]) {
    const s = wx === b ? 1 : -1;
    for (const wz of sideWinZs) {
      for (const wy of [GRADE_W04 + 18, FLOOR2_W04 + 14]) {
        if (isOct && wy < FLOOR2_W04) continue;
        if (variant === 'waterwheel_smithy' && wx === b && wy < FLOOR2_W04) continue;
        if (cfg.collectGlass) {
          cutGlazedWindowX_W04(g, panes, wx, wy, wz, s, P, { hw: 6, h: 16 });
        } else {
          cutGlazedWindowX_W04(g, null, wx, wy, wz, s, P, { hw: 5, h: 14 });
          g.box(wx - s, wy, wz - 5, wx - s, wy + 14, wz + 5, P.pal.windowGlow, lampMatKey);
        }
      }
    }
  }

  // 5. Grand Front Harbor Portal (+Z) & Asymmetric Street Details
  g.box(mid - 25, 0, d - 5, mid + 25, GRADE_W04 - 1, d + 10, P.masonryDark);
  for (let step = 0; step < 4; step += 1) {
    g.box(mid - 22, 0, d + 10 + step * 3, mid + 22, GRADE_W04 - 2 - step * 2, d + 12 + step * 3, P.quoinLight);
  }
  for (const side of [-1, 1]) {
    const jx = mid + side * 22;
    g.box(jx - 2, GRADE_W04, d - 4, jx + 2, GRADE_W04 + 54, d + 4, P.pilaster);
    g.box(jx - 3, GRADE_W04 + 50, d - 4, jx + 3, GRADE_W04 + 54, d + 5, P.cornice);
  }
  // Portal lantern using lampMatKey (stays <= 4 draw calls on waterwheel_smithy!)
  g.box(mid - 25, GRADE_W04 + 37, d + 3, mid - 25, GRADE_W04 + 38, d + 6, P.iron);
  g.box(mid - 26, GRADE_W04 + 33, d + 4, mid - 24, GRADE_W04 + 36, d + 6, P.pal.lanternCore, lampMatKey);

  g.box(mid + 26, 0, d + 1, mid + 38, GRADE_W04 - 1, d + 8, P.plinth);
  g.box(mid + 28, GRADE_W04, d + 2, mid + 36, GRADE_W04 + 14, d + 6, P.oak);
  g.box(mid + 27, GRADE_W04 + 14, d + 1, mid + 37, GRADE_W04 + 17, d + 7, P.bronze);

  g.box(mid - 26, GRADE_W04 + 54, d - 4, mid + 26, GRADE_W04 + 57, d + 6, P.cornice);
  g.box(mid - 20, GRADE_W04 + 57, d, mid + 20, GRADE_W04 + 62, d + 6, P.bronze);

  for (let x = a + 4; x <= b - 4; x += 16) {
    g.box(x, plate - 3, c - 5, x + 2, plate - 1, d + 5, P.oak);
  }

  // 6. Watertight Calm Locked Roof
  lockCalmRoofW04(g, {
    x0: a, x1: b, z0: c, z1: d,
    plate, rise, hip, kick, sag,
    cover: P.roof, wall: wallMat, over: 6,
  });
  if (!hip) {
    g.box(a - 6, plate + rise + 1, cz - 1, b + 6, plate + rise + 3, cz + 1, P.ridge);
  }

  g.box(mid + 24, GRADE_W04, c + 4, mid + 26, GRADE_W04 + 42, c + 34, P.plank);
  g.box(mid + 24, FLOOR2_W04 + 1, c + 4, mid + 26, plate - 8, c + 34, P.plank);
  g.box(mid, FLOOR2_W04 - 10, cz, mid, FLOOR2_W04, cz, P.iron);
  g.box(mid - 3, FLOOR2_W04 - 10, cz - 3, mid + 3, FLOOR2_W04 - 8, cz + 3, P.pal.lanternCore, lampMatKey);

  // 7. Bespoke Architectural Wings, Crowns & V3.2 Dynamic Systems per W04 Landmark
  if (variant === 'auction_rotunda') {
    stampDeepPlinthW04(g, b + 1, b + 22, cz - 24, cz + 22, P);
    g.box(b + 1, GRADE_W04, cz - 24, b + 22, GRADE_W04 + 46, cz + 22, P.wallMid);
    g.box(b, GRADE_W04 + 44, cz - 26, b + 24, GRADE_W04 + 47, cz + 24, P.cornice);
    for (let s = 0; s <= 12; s += 1) {
      g.box(b, GRADE_W04 + 47 + s, cz - 24 + s * 2, b + 23 - Math.floor(s / 2), GRADE_W04 + 48 + s, cz + 24 - s * 2, P.roof);
    }
    cutGlazedWindowX_W04(g, panes, b + 22, GRADE_W04 + 16, cz, 1, P, { hw: 7, h: 16, shutters: false });

    stampDeepPlinthW04(g, a - 18, a - 1, cz - 18, cz + 18, P);
    for (const pz of [cz - 15, cz + 15]) {
      g.box(a - 16, GRADE_W04, pz - 2, a - 12, GRADE_W04 + 38, pz + 2, P.pilaster);
    }
    g.box(a - 19, GRADE_W04 + 38, cz - 20, a, GRADE_W04 + 42, cz + 20, P.cornice);
    g.box(a - 18, GRADE_W04 + 42, cz - 18, a, GRADE_W04 + 45, cz + 18, P.verdigris);

    stampDeepPlinthW04(g, mid - 24, mid + 24, c - 16, c - 1, P);
    g.box(mid - 24, GRADE_W04, c - 16, mid + 24, GRADE_W04 + 44, c - 1, P.quoinDark);
    g.box(mid - 26, GRADE_W04 + 44, c - 18, mid + 26, GRADE_W04 + 47, c, P.cornice);
    cutGlazedWindowZ_W04(g, panes, mid, GRADE_W04 + 16, c - 16, -1, P, { hw: 6, h: 14, shutters: false });

    // True Regular-Octagon Clerestory Drum & Verdigris Dome (fillColW04 -> zero box count bloat, roof <= 0.82!)
    const drumBase = plate + 8;
    const drumTop = plate + 44;
    for (let dx = -30; dx <= 30; dx += 1) {
      for (let dz = -30; dz <= 30; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.71));
        if (oct <= 29) {
          fillColW04(g, mid + dx, drumBase, drumTop, cz + dz, P.pilaster);
        }
        if (oct <= 30) {
          const domeH = drumTop + 1 + Math.round(24 * (1 - oct / 30));
          fillColW04(g, mid + dx, drumTop, domeH, cz + dz, P.verdigris);
        }
      }
    }
    g.clearBox(mid - 6, drumBase + 10, cz + 25, mid + 6, drumTop - 6, cz + 31);
    g.clearBox(mid - 6, drumBase + 10, cz - 31, mid + 6, drumTop - 6, cz - 25);
    g.clearBox(mid + 25, drumBase + 10, cz - 6, mid + 31, drumTop - 6, cz + 6);
    g.clearBox(mid - 31, drumBase + 10, cz - 6, mid - 25, drumTop - 6, cz + 6);
    panes.push(
      { gx: mid + 0.5, gy: drumBase + 20, gz: cz + 28.5, rot: [0, 0, 0], size: [0.82, 1.25], tint: 0xf2d28b },
      { gx: mid + 0.5, gy: drumBase + 20, gz: cz - 27.5, rot: [0, Math.PI, 0], size: [0.82, 1.25], tint: 0xf2d28b },
      { gx: mid + 28.5, gy: drumBase + 20, gz: cz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [0.82, 1.25], tint: 0xf2d28b },
      { gx: mid - 27.5, gy: drumBase + 20, gz: cz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [0.82, 1.25], tint: 0xf2d28b }
    );
    g.box(mid - 3, drumTop + 25, cz - 3, mid + 3, drumTop + 31, cz + 3, P.gilt);
    g.box(mid - 1, drumTop + 31, cz - 1, mid + 1, drumTop + 40, cz + 1, P.gilt);
  } else if (variant === 'land_chancery') {
    stampDeepPlinthW04(g, b + 1, b + 20, c + 14, c + 66, P);
    g.box(b + 1, GRADE_W04, c + 14, b + 20, plate + 14, c + 66, P.wallMid);
    g.box(b, plate + 12, c + 12, b + 22, plate + 16, c + 68, P.cornice);
    for (let py = 0; py <= 16; py += 1) {
      const ins = Math.floor(py * 0.55);
      g.box(b + 1 + ins, plate + 16 + py, c + 14 + ins, b + 20 - ins, plate + 16 + py, c + 66 - ins, P.roofDark);
    }
    cutGlazedWindowX_W04(g, panes, b + 20, GRADE_W04 + 20, c + 40, 1, P, { hw: 6, h: 16 });
    cutGlazedWindowX_W04(g, panes, b + 20, FLOOR2_W04 + 16, c + 40, 1, P, { hw: 6, h: 16 });

    stampDeepPlinthW04(g, a + 18, mid + 12, c - 14, c - 1, P);
    for (const lx0 of [a + 20, mid + 8]) {
      g.box(lx0, GRADE_W04, c - 13, lx0 + 3, GRADE_W04 + 38, c - 10, P.pilaster);
    }
    g.box(a + 16, GRADE_W04 + 38, c - 15, mid + 14, GRADE_W04 + 42, c, P.cornice);
    g.box(a + 18, GRADE_W04 + 42, c - 13, mid + 12, GRADE_W04 + 45, c, P.roofSub);

    g.box(mid - 12, plate + 12, cz - 12, mid + 12, plate + 44, cz + 12, P.pilaster);
    g.clearBox(mid - 5, plate + 24, cz - 13, mid + 5, plate + 38, cz + 13);
    g.clearBox(mid - 13, plate + 24, cz - 5, mid + 13, plate + 38, cz + 5);
    g.box(mid - 2, plate + 30, cz - 2, mid + 2, plate + 38, cz + 2, P.gilt);
    for (let py = 0; py <= 16; py += 1) {
      const r = Math.max(1, 13 - Math.floor((py * 3) / 4));
      g.box(mid - r, plate + 44 + py, cz - r, mid + r, plate + 44 + py, cz + r, P.roofDark);
    }
  } else if (variant === 'seafront_tavern') {
    g.box(a + 8, FLOOR2_W04 - 2, d + 1, b - 8, FLOOR2_W04, d + 18, P.plank);
    g.box(a + 8, FLOOR2_W04 + 12, d + 17, b - 8, FLOOR2_W04 + 14, d + 18, P.oak);
    for (let bx = a + 12; bx <= b - 12; bx += 10) {
      g.box(bx, FLOOR2_W04 + 1, d + 17, bx + 2, FLOOR2_W04 + 11, d + 18, P.plankLight);
    }
    for (const px of [a + 12, mid - 26, mid + 26, b - 12]) {
      g.box(px - 2, 0, d + 14, px + 2, GRADE_W04 - 1, d + 18, P.plinth);
      g.box(px - 1, GRADE_W04, d + 15, px + 1, FLOOR2_W04 - 2, d + 17, P.oak);
    }
    g.box(mid - 7, FLOOR2_W04 + 4, d + 18, mid + 7, FLOOR2_W04 + 18, d + 20, P.oak);
    g.box(mid - 3, FLOOR2_W04 + 9, d + 20, mid + 3, FLOOR2_W04 + 15, d + 23, P.gilt);

    stampDeepPlinthW04(g, b + 1, b + 14, c + 16, c + 52, P);
    g.box(b - 18, GRADE_W04, c + 16, b + 14, plate + 52, c + 44, P.quoinLight);
    g.box(b - 20, plate + 50, c + 14, b + 16, plate + 54, c + 46, P.cornice);
    g.box(b - 18, GRADE_W04 + 1, c + 22, b - 12, GRADE_W04 + 8, c + 38, 0xff6e1a, 'emissive_coal');

    stampDeepPlinthW04(g, a - 14, a - 1, cz - 14, cz + 26, P);
    g.box(a - 14, GRADE_W04, cz - 14, a - 1, GRADE_W04 + 36, cz + 26, P.plank);
    g.box(a - 15, GRADE_W04 + 36, cz - 16, a, GRADE_W04 + 40, cz + 28, P.roofSub);

    g.box(a + 12, GRADE_W04 + 38, d + 1, mid - 28, GRADE_W04 + 40, d + 2, P.oak);
    g.box(mid + 28, GRADE_W04 + 38, d + 1, b - 12, GRADE_W04 + 40, d + 2, P.oak);
    g.box(a + 12, plate - 4, d + 1, a + 14, plate - 2, d + 18, P.iron);
    cloth.push(
      {
        gx: (a + 12 + mid - 28) * 0.5,
        gy: GRADE_W04 + 35,
        gz: d + 9,
        rot: [-1.08, 0, 0],
        size: [+(((mid - 40 - a) * FREEPORT_V3_VOXEL_M).toFixed(3)), 1.15],
        tint: P.pal.awningA,
        pin: 'top',
        amplitude: 0.10,
      },
      {
        gx: (mid + 28 + b - 12) * 0.5,
        gy: GRADE_W04 + 35,
        gz: d + 9,
        rot: [-1.08, 0, 0],
        size: [+(((b - 40 - mid) * FREEPORT_V3_VOXEL_M).toFixed(3)), 1.15],
        tint: P.pal.awningB,
        pin: 'top',
        amplitude: 0.10,
      },
      {
        gx: a + 13,
        gy: FLOOR2_W04 + 26,
        gz: d + 16,
        rot: [0, Math.PI * 0.5, 0],
        size: [0.95, 2.45],
        tint: P.pal.bannerAccent,
        pin: 'top',
        amplitude: 0.13,
      }
    );
  } else if (variant === 'waterwheel_smithy') {
    for (const fx of [mid - 14, b - 24]) {
      g.box(fx - 8, GRADE_W04, c + 3, fx + 8, plate + 52, c + 19, P.quoinDark);
      g.box(fx - 10, plate + 50, c + 1, fx + 10, plate + 54, c + 21, P.cornice);
      g.box(fx - 4, GRADE_W04 + 2, c + 17, fx + 4, GRADE_W04 + 9, c + 21, 0xff6b1a, 'emissive_coal');
    }
    stampDeepPlinthW04(g, a - 14, a - 1, cz - 18, cz + 22, P);
    g.box(a - 14, GRADE_W04, cz - 18, a - 1, GRADE_W04 + 34, cz + 22, P.wallMid);
    g.box(a - 15, GRADE_W04 + 34, cz - 20, a, GRADE_W04 + 38, cz + 24, P.roof);

    stampDeepPlinthW04(g, b + 1, b + 34, c + 16, d - 14, P);
    g.box(b + 1, GRADE_W04, c + 16, b + 34, GRADE_W04 + 6, c + 20, P.quoinDark);
    g.box(b + 1, GRADE_W04, d - 18, b + 34, GRADE_W04 + 6, d - 14, P.quoinDark);
    g.box(b + 30, GRADE_W04, c + 16, b + 34, GRADE_W04 + 6, d - 14, P.quoinDark);
    g.box(b + 1, GRADE_W04 + 54, c + 12, b + 24, GRADE_W04 + 62, cz - 16, P.quoinDark);
    g.clearBox(b + 6, GRADE_W04 + 58, c + 15, b + 21, GRADE_W04 + 63, cz - 16);

    const wx = b + 16;
    const wy = GRADE_W04 + 34;
    const wz = cz + 8;
    const wr = 22;
    g.box(b - 3, wy - 2, wz - 2, b + 10, wy + 2, wz + 2, P.iron);
    g.box(b + 25, GRADE_W04, wz - 4, b + 30, wy + 4, wz + 4, P.quoinDark);
    g.box(b + 23, wy - 2, wz - 2, b + 25, wy + 2, wz + 2, P.iron);

    const MAT_WHEEL = 'smithy_waterwheel';
    namedSubmeshes[MAT_WHEEL] = 'smithy_waterwheel';
    g.box(b + 11, wy - 3, wz - 3, b + 22, wy + 3, wz + 3, P.oak, MAT_WHEEL);
    for (let dy = -wr; dy <= wr; dy += 1) {
      for (let dz = -wr; dz <= wr; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= wr - 3.5 && r <= wr) {
          const isPaddle = Math.round((Math.atan2(dy, dz) * 8) / Math.PI) % 2 === 0;
          const isLod0Wheel = (ctx?.lodLevel ?? 0) === 0;
          if (isLod0Wheel && !isPaddle && r >= wr - 1.5) {
            g.box(b + 12, wy + dy, wz + dz, b + 12, wy + dy, wz + dz, P.oak, MAT_WHEEL);
            g.box(b + 21, wy + dy, wz + dz, b + 21, wy + dy, wz + dz, P.oak, MAT_WHEEL);
          } else {
            g.box(b + 12, wy + dy, wz + dz, b + 21, wy + dy, wz + dz, P.oak, MAT_WHEEL);
          }
        } else if (
          r < wr - 3.5 &&
          (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)
        ) {
          g.box(b + 15, wy + dy, wz + dz, b + 18, wy + dy, wz + dz, P.oak, MAT_WHEEL);
        }
      }
    }
    kinetics.push({
      node: 'smithy_waterwheel',
      mode: 'rotate',
      axis: [1, 0, 0],
      gx: wx + 0.5,
      gy: wy + 0.5,
      gz: wz + 0.5,
      speed: 0.72,
    });
    water.push(
      {
        kind: 'surface',
        gx: b + 16,
        gy: GRADE_W04 + 2.5,
        gz: (c + 21 + d - 19) * 0.5,
        size: [1.35, +(((d - 40 - c) * FREEPORT_V3_VOXEL_M).toFixed(3))],
        tint: 0x3d8fa3,
      },
      {
        kind: 'cascade',
        gx: wx + 0.5,
        gy: GRADE_W04 + 32,
        gz: cz - 14,
        rot: [0, 0, 0],
        size: [0.65, 2.85],
        tint: 0x7fd2e3,
      }
    );
  }

  // 8. Final Hard Invariant Guards: Stairwell Headroom & Unobstructed >= 2.4375m x 3.25m Front Portal
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE_W04 + 2 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, Math.max(GRADE_W04, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
    g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
  }
  g.box(mid - 21, 0, d - 7, mid + 21, GRADE_W04 - 1, d + 5, P.masonryDark);
  g.clearBox(mid - 19, GRADE_W04, d - 7, mid + 19, GRADE_W04 + 52, d + 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  if ((ctx?.lodLevel ?? 0) === 0) {
    const occ0 = computeOccupiedGridBoundsW04(g);
    const houseGuard = (x, y, z) => {
      if (y >= plate - 4 && (x <= a + 5 || x >= b - 5 || z <= c + 5 || z >= d - 5)) return true;
      if (y >= plate - 4 && y <= plate + 4) return true;
      if (y >= GRADE_W04 - 2 && y <= GRADE_W04) return true;
      if (y >= FLOOR2_W04 - 3 && y <= FLOOR2_W04 + 1) return true;
      if (x >= mid - 22 && x <= mid + 22 && z >= d - 8 && z <= d + 6 && y <= GRADE_W04 + 55) return true;
      if (x >= sx - 1 && x <= sx + 20 && z >= sz - 79 && z <= sz + 2 && y >= GRADE_W04 && y <= FLOOR2_W04 + 34) return true;
      if (isOct && y < FLOOR2_W04 - 2 && !inOct1F(x, z)) return true;
      if (variant === 'waterwheel_smithy' && x >= b + 10 && x <= b + 23 && y >= GRADE_W04 + 10 && y <= GRADE_W04 + 58 && z >= cz - 16 && z <= cz + 32) return true;
      return false;
    };
    stampDentilEntablatureRectW04(g, occ0, a, b, plate - 6, c, d, P, 3, houseGuard);
    if (!isOct) {
      stampDentilEntablatureRectW04(g, occ0, a, b, FLOOR2_W04 - 5, c, d, P, 4, houseGuard);
    }
    if (variant === 'seafront_tavern') {
      stampTurnedBalustradeX_W04(g, occ0, a + 10, b - 10, FLOOR2_W04 + 1, d + 17, P, {
        step: 4,
        postMat: P.plankLight,
        railMat: P.oak,
        isProtected: houseGuard,
      });
    }
    for (const side of [-1, 1]) {
      stampWroughtBracketW04(g, occ0, mid + side * 24, GRADE_W04 + 44, d + 1, 0, 1, P, houseGuard);
      stampWroughtBracketW04(g, occ0, mid + side * 28, GRADE_W04 + 44, c, 0, -1, P, houseGuard);
    }
    applyFourFacadeSurfaceMicroReliefW04(id, g, occ0, houseGuard);
    for (let i = 0; i < stairs.treads; i += 1) {
      const ty = GRADE_W04 + 2 + i * 3;
      const tz = sz - i * 4;
      g.box(sx, Math.max(GRADE_W04, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
      g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
    }
    g.box(mid - 21, 0, d - 7, mid + 21, GRADE_W04 - 1, d + 5, P.masonryDark);
    g.clearBox(mid - 19, GRADE_W04, d - 7, mid + 19, GRADE_W04 + 52, d + 5);
    g.pruneFloatingVoxels({ policy: 'ground' });
  }
  const occ = computeOccupiedGridBoundsW04(g);
  const lx = (gx) => +(((gx - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ly = (gy) => +(((gy - GRADE_W04) * FREEPORT_V3_VOXEL_M).toFixed(4));

  const upperFloorM = +(((FLOOR2_W04 - GRADE_W04 + 1) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const upperStoryH = +(((plate - FLOOR2_W04) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ceil1 = Math.max(2.65, +(((FLOOR2_W04 - 2 - GRADE_W04) * FREEPORT_V3_VOXEL_M).toFixed(4)));
  const ceil2 = Math.max(2.65, +(((plate - FLOOR2_W04 - 1) * FREEPORT_V3_VOXEL_M).toFixed(4)));

  const rx0 = lx(a + (isOct ? 18 : 5));
  const rx1 = lx(b - (isOct ? 18 : 5));
  const rz0 = lz(c + (isOct ? 18 : 5));
  const rz1 = lz(d - (isOct ? 18 : 5));
  const roomX = +(((rx0 + rx1) * 0.5).toFixed(4));
  const roomZ = +(((rz0 + rz1) * 0.5).toFixed(4));
  const roomHx = +Math.max(2.0, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(2.0, (rz1 - rz0) * 0.5).toFixed(4);
  const sEndZ = sz - stairs.treads * stairs.run;

  const stairRect = Object.freeze({
    x: +(((sx + stairs.width * 0.5 - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4)),
    z: +((((sEndZ + sz) * 0.5 - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4)),
    hx: +((stairs.width * 0.5 * FREEPORT_V3_VOXEL_M).toFixed(4)),
    hz: +(((stairs.treads * stairs.run * 0.5) * FREEPORT_V3_VOXEL_M).toFixed(4)),
  });
  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(19 * FREEPORT_V3_VOXEL_M).toFixed(4),
    hz: +(3 * FREEPORT_V3_VOXEL_M).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(winXs[0]), z: lz(d - 1), hx: +(6 * FREEPORT_V3_VOXEL_M).toFixed(4), hz: +(2.5 * FREEPORT_V3_VOXEL_M).toFixed(4) }),
    Object.freeze({ x: lx(winXs[1]), z: lz(d - 1), hx: +(6 * FREEPORT_V3_VOXEL_M).toFixed(4), hz: +(2.5 * FREEPORT_V3_VOXEL_M).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: cfg.roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: cfg.roomKinds[1],
        floorId: 1,
        floorY: upperFloorM,
        ceiling: ceil2,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const foundationMeta = makeSlopeFoundationMetaW04(occ.span);

  const glassPanes = panes.length
    ? Object.freeze(
        panes.map((p) =>
          Object.freeze({
            position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
            rotation: Object.freeze([...p.rot]),
            size: Object.freeze([...p.size]),
            tint: p.tint ?? 0xd8eef8,
          })
        )
      )
    : undefined;

  const clothParts = cloth.length
    ? Object.freeze(
        cloth.map((cl, idx) =>
          Object.freeze({
            position: Object.freeze([lx(cl.gx), ly(cl.gy), lz(cl.gz)]),
            ...(cl.rot ? { rotation: Object.freeze([...cl.rot]) } : {}),
            size: Object.freeze([...cl.size]),
            tint: cl.tint ?? 0x9c3b2e,
            pin: cl.pin ?? 'top',
            amplitude: cl.amplitude ?? 0.10,
            phase: cl.phase ?? +(idx * 0.77).toFixed(3),
          })
        )
      )
    : undefined;

  const kineticParts = kinetics.length
    ? Object.freeze(
        kinetics.map((kp) =>
          Object.freeze({
            node: kp.node,
            mode: kp.mode,
            axis: Object.freeze([...kp.axis]),
            pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
            speed: kp.speed,
          })
        )
      )
    : undefined;

  const waterFeatures = water.length
    ? Object.freeze(
        water.map((w, idx) =>
          Object.freeze({
            kind: w.kind,
            position: Object.freeze([lx(w.gx), ly(w.gy), lz(w.gz)]),
            ...(w.rot ? { rotation: Object.freeze([...w.rot]) } : {}),
            size: Object.freeze([...w.size]),
            tint: w.tint ?? 0x429aab,
            amplitude: w.amplitude ?? 0.08,
            phase: w.phase ?? +(idx * 0.61).toFixed(3),
          })
        )
      )
    : undefined;

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperFloorM],
    rooms: cfg.rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 16, z: cz, reservedOnly: true },
      { floor: 1, x: mid + 14, z: c + 26, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 39 / 16, height: 52 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperFloorM, upperStoryH],
    plan: { a, b, c, d, mid, grade: GRADE_W04, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
    ...(kineticParts ? { kineticParts } : {}),
    ...(waterFeatures ? { waterFeatures } : {}),
  });
  return shiftHandleSubmergedW04(h, namedSubmeshes);
}

/* ----------------------------------------------------------------------------
 * W04 CIVIC LANDMARK BUILDERS (8 ITEMS)
 * -------------------------------------------------------------------------- */

function buildDeepwellCollarPlazaW04(id, ctx) {
  const P = buildCalmPaintersW04('citadel_granite_blackiron', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(212, 178, 204, FREEPORT_V3_VOXEL_M);
  const cx = 106;
  const cz = 94;
  const dy = 12;
  const panes = [];

  stampDeepPlinthW04(g, 14, 197, 14, 189, P);
  g.box(14, GRADE_W04, 14, 197, GRADE_W04 + 2, 189, P.masonryDark);
  for (let x = 26; x <= 186; x += 32) {
    g.box(x - 3, 0, 10, x + 3, GRADE_W04 + 8, 15, P.quoinDark);
    if (Math.abs(x - cx) > 38) {
      g.box(x - 3, 0, 188, x + 3, GRADE_W04 + 8, 193, P.quoinDark);
    }
  }
  for (let z = 30; z <= 174; z += 36) {
    g.box(10, 0, z - 3, 15, GRADE_W04 + 8, z + 3, P.quoinDark);
    g.box(196, 0, z - 3, 201, GRADE_W04 + 8, z + 3, P.quoinDark);
  }

  for (const [tx, sideSign] of [[44, -1], [168, 1]]) {
    const tz0 = 18;
    const tz1 = 44;
    g.box(tx - 13, GRADE_W04 + 2, tz0, tx + 13, GRADE_W04 + 54, tz1, P.wallMid);
    g.box(tx - 15, GRADE_W04 + 52, tz0 - 2, tx + 15, GRADE_W04 + 56, tz1 + 2, P.cornice);
    for (let py = 0; py <= 14; py += 1) {
      const r = Math.max(2, 14 - py);
      g.box(tx - r, GRADE_W04 + 56 + py, 31 - r, tx + r, GRADE_W04 + 56 + py, 31 + r, P.roofDark);
    }
    g.clearBox(tx - 9, GRADE_W04 + 6, tz0 + 4, tx + 9, GRADE_W04 + 48, tz1 - 4);
    cutGlazedWindowZ_W04(g, panes, tx, GRADE_W04 + 20, tz1, 1, P, { hw: 5, h: 16, shutters: false, tint: 0xd9a85b });
    cutGlazedWindowZ_W04(g, panes, tx, GRADE_W04 + 20, tz0, -1, P, { hw: 5, h: 16, shutters: false, tint: 0x93c5fd });
    cutGlazedWindowX_W04(g, panes, tx + sideSign * 13, GRADE_W04 + 20, 31, sideSign, P, { hw: 5, h: 16, shutters: false, tint: 0x93c5fd });
  }

  for (let dx = -38; dx <= 38; dx += 1) {
    for (let dz = -38; dz <= 38; dz += 1) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 1444 && d2 >= 576) {
        const isKeystone = Math.round((Math.atan2(dz, dx) * 8) / Math.PI) % 2 === 0;
        fillColW04(g, cx + dx, 7 + dy, 24 + dy, cz + dz, isKeystone ? P.quoinDark : P.quoinLight);
      } else if (d2 < 576) {
        fillColW04(g, cx + dx, 5 + dy, 6 + dy, cz + dz, P.iron);
      }
    }
  }

  for (const [ox, oz] of [[34, 62], [178, 62], [34, 152], [178, 152]]) {
    g.box(ox - 9, 7 + dy, oz - 9, ox + 9, 20 + dy, oz + 9, P.quoinDark);
    for (let y = 21 + dy; y <= 118 + dy; y += 1) {
      const r = Math.max(2, 7 - Math.floor((y - (21 + dy)) / 22));
      g.box(ox - r, y, oz - r, ox + r, y, oz + r, (y - dy) % 16 === 0 ? P.bronze : P.pilaster);
    }
    lathe(g, ox, oz, [[118 + dy, 4], [126 + dy, 2], [132 + dy, 0]], P.gilt);
    const bx = ox + (ox < cx ? 16 : -16);
    g.box(bx - 3, 7 + dy, oz - 3, bx + 3, 22 + dy, oz + 3, P.iron);
    g.box(bx - 4, 22 + dy, oz - 4, bx + 4, 27 + dy, oz + 4, 0xff701a, 'emissive_coal');
    strand(
      g,
      [[ox, 26 + dy, oz], [Math.round((ox + cx) / 2), 18 + dy, Math.round((oz + cz) / 2)], [cx + (ox < cx ? -34 : 34), 24 + dy, cz + (oz < cz ? -20 : 20)]],
      P.iron,
      2
    );
  }

  for (const gx of [cx - 34, cx + 30]) {
    g.box(gx, 24 + dy, cz - 8, gx + 4, 126 + dy, cz + 8, P.quoinDark);
  }
  for (let x = cx - 36; x <= cx + 36; x += 1) {
    const u = (x - cx) / 36;
    const archY = 122 + dy + Math.round(22 * (1 - u * u));
    g.box(x, archY - 6, cz - 7, x, archY, cz + 7, P.iron);
  }
  const ly0 = 140 + dy;
  g.box(cx - 10, ly0, cz - 10, cx + 10, ly0 + 16, cz + 10, P.bronze);
  g.clearBox(cx - 6, ly0 + 3, cz - 11, cx + 6, ly0 + 13, cz + 11);
  g.clearBox(cx - 11, ly0 + 3, cz - 6, cx + 11, ly0 + 13, cz + 6);
  panes.push(
    { gx: cx + 0.5, gy: ly0 + 8.5, gz: cz + 10.2, rot: [0, 0, 0], size: [0.80, 0.68], tint: 0xffd478 },
    { gx: cx + 0.5, gy: ly0 + 8.5, gz: cz - 9.2, rot: [0, Math.PI, 0], size: [0.80, 0.68], tint: 0xffd478 }
  );
  for (let py = 0; py <= 8; py += 1) {
    const r = Math.max(1, 11 - py);
    g.box(cx - r, ly0 + 16 + py, cz - r, cx + r, ly0 + 16 + py, cz + r, P.gilt);
  }
  g.box(cx - 1, 55 + dy, cz - 1, cx + 1, ly0, cz + 1, P.iron);
  g.box(cx - 8, 44 + dy, cz - 8, cx + 8, 55 + dy, cz + 8, P.bronze);

  const cp = { x0: 72, x1: 139, y0: 19, y1: 68, z0: 140, z1: 182 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'hundred_floor_deepwell_main_collar_monument_plaza',
    deck: { x0: 16, x1: 195, z0: 16, z1: 187, y: 18 },
    clearPassage: cp,
    focalBox: { x0: 66, x1: 146, y0: 19, y1: 170, z0: 54, z1: 134 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    panes,
    sculptLod0(occ0, guard) {
      for (const tx of [44, 168]) {
        stampDentilEntablatureRectW04(g, occ0, tx - 14, tx + 14, GRADE_W04 + 51, 17, 45, P, 3, guard);
      }
      stampTurnedBalustradeX_W04(g, occ0, 62, 150, GRADE_W04 + 3, 18, P, { step: 4, postMat: P.quoinDark, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 18, GRADE_W04 + 3, 24, 178, P, { step: 4, postMat: P.quoinDark, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 193, GRADE_W04 + 3, 24, 178, P, { step: 4, postMat: P.quoinDark, railMat: P.cornice, isProtected: guard });
      for (const [bx, bz] of [[62, 54], [150, 54], [58, 94], [154, 94], [62, 134], [150, 134]]) {
        stampMooringBollardW04(g, occ0, bx, GRADE_W04 + 3, bz, P, guard);
      }
    },
  });
}

function buildEstatePortalPavilionW04(id, ctx) {
  const P = buildCalmPaintersW04('harbor_limestone_bronze', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(156, 160, 134, FREEPORT_V3_VOXEL_M);
  const cx = 78;
  const cz = 66;
  const dy = 12;
  const cloth = [];

  stampDeepPlinthW04(g, 14, 141, 14, 119, P);
  g.box(14, GRADE_W04, 14, 141, GRADE_W04 + 2, 119, P.wall);
  for (const bx of [24, 48, 106, 130]) {
    g.box(bx - 4, 0, 10, bx + 4, GRADE_W04 + 4, 14, P.quoinDark);
    g.box(bx - 4, 0, 119, bx + 4, GRADE_W04 + 4, 123, P.quoinDark);
  }
  for (const bz of [26, 66, 104]) {
    g.box(10, 0, bz - 4, 14, GRADE_W04 + 4, bz + 4, P.quoinDark);
    g.box(141, 0, bz - 4, 145, GRADE_W04 + 4, bz + 4, P.quoinDark);
  }

  for (const px of [24, 48, 106, 130]) {
    for (const pz of [26, 104]) {
      g.box(px - 3, 7 + dy, pz - 3, px + 3, 13 + dy, pz + 3, P.quoinLight);
      g.box(px - 2, 14 + dy, pz - 2, px + 2, 68 + dy, pz + 2, P.pilaster);
      g.box(px - 3, 64 + dy, pz - 3, px + 3, 68 + dy, pz + 3, P.cornice);
    }
  }
  for (const [sx, dir] of [[36, 1], [118, -1]]) {
    g.box(sx - 8, 7 + dy, 46, sx + 8, 15 + dy, 86, P.plank);
    g.box(sx - 12, 62 + dy, 24, sx + 12, 68 + dy, 106, P.oak);
    for (let i = 0; i < 3; i += 1) {
      const hz = 38 + i * 24;
      g.box(sx - 2, 61 + dy, hz - 6, sx + 2, 62 + dy, hz + 6, P.iron);
      cloth.push({
        gx: sx + dir * 1.5,
        gy: 51 + dy,
        gz: hz + 0.5,
        rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [0.78, 1.35],
        tint: i === 1 ? P.pal.bannerAccent : P.pal.awningA,
        pin: 'top',
        amplitude: 0.12,
      });
    }
  }
  g.box(cx - 10, 67 + dy, 113, cx + 10, 68 + dy, 114, P.iron);
  g.box(cx - 10, 67 + dy, 18, cx + 10, 68 + dy, 19, P.iron);
  cloth.push(
    { gx: cx + 0.5, gy: 58 + dy, gz: 114.2, rot: [0, 0, 0], size: [1.15, 1.10], tint: P.pal.bannerAccent, pin: 'top', amplitude: 0.11 },
    { gx: cx + 0.5, gy: 58 + dy, gz: 17.8, rot: [0, Math.PI, 0], size: [1.15, 1.10], tint: P.pal.awningA, pin: 'top', amplitude: 0.11 }
  );

  g.box(18, 68 + dy, 20, 137, 74 + dy, 112, P.cornice);
  for (let z = 18; z <= 114; z += 1) {
    for (let x = 16; x <= 139; x += 1) {
      const ux = Math.abs(x - cx) / 62;
      const uz = Math.abs(z - cz) / 48;
      const h = 75 + dy + Math.round(22 * (1 - Math.max(ux, uz)));
      fillColW04(g, x, 74 + dy, h, z, P.roof);
    }
  }
  for (let py = 0; py <= 28; py += 1) {
    const r = Math.max(1, 23 - Math.round(py * 0.72));
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (dx * dx + dz * dz <= r * r + 1) {
          setPainted(g, cx + dx, 95 + dy + py, cz + dz, py < 4 ? P.cornice : P.verdigris);
        }
      }
    }
  }
  lathe(g, cx, cz, [[123 + dy, 4], [130 + dy, 2], [136 + dy, 0]], P.gilt);

  const cp = { x0: 58, x1: 97, y0: 19, y1: 68, z0: 20, z1: 112 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'friend_estate_charter_embarkation_portal_pavilion',
    deck: { x0: 16, x1: 139, z0: 16, z1: 117, y: 18 },
    clearPassage: cp,
    canopyY: 80,
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    cloth,
    sculptLod0(occ0, guard) {
      stampDentilEntablatureRectW04(g, occ0, 18, 137, 67 + dy, 20, 112, P, 3, guard);
      for (const [x0, x1] of [[20, 50], [104, 134]]) {
        stampTurnedBalustradeX_W04(g, occ0, x0, x1, GRADE_W04 + 3, 18, P, { step: 4, isProtected: guard });
        stampTurnedBalustradeX_W04(g, occ0, x0, x1, GRADE_W04 + 3, 115, P, { step: 4, isProtected: guard });
      }
      stampTurnedBalustradeZ_W04(g, occ0, 18, GRADE_W04 + 3, 20, 113, P, { step: 4, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 137, GRADE_W04 + 3, 20, 113, P, { step: 4, isProtected: guard });
      for (const [bx, bz] of [[53, 18], [101, 18], [53, 115], [101, 115]]) {
        stampMooringBollardW04(g, occ0, bx, GRADE_W04 + 3, bz, P, guard);
      }
    },
  });
}

function buildRealmsCompassFountainW04(id, ctx) {
  const P = buildCalmPaintersW04('garden_marble_cypress', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(180, 148, 166, FREEPORT_V3_VOXEL_M);
  const cx = 90;
  const cz = 76;
  const dy = 12;

  stampDeepPlinthW04(g, 14, 165, 14, 151, P);
  g.box(14, GRADE_W04, 14, 165, GRADE_W04 + 1, 151, P.wall);
  for (const bx of [26, 90, 154]) {
    g.box(bx - 5, 0, 10, bx + 5, GRADE_W04 + 3, 14, P.quoinLight);
    if (bx !== 90) g.box(bx - 5, 0, 151, bx + 5, GRADE_W04 + 3, 155, P.quoinLight);
  }
  for (const bz of [28, 76, 128]) {
    g.box(10, 0, bz - 5, 14, GRADE_W04 + 3, bz + 5, P.quoinLight);
    g.box(165, 0, bz - 5, 169, GRADE_W04 + 3, bz + 5, P.quoinLight);
  }
  g.box(22, GRADE_W04 + 1, cz - 2, 157, GRADE_W04 + 1, cz + 2, P.bronze);
  g.box(cx - 2, GRADE_W04 + 1, 22, cx + 2, GRADE_W04 + 1, 144, P.bronze);

  for (let dx = -29; dx <= 29; dx += 1) {
    for (let dz = -29; dz <= 29; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 17);
      if (oct <= 29 && oct >= 25) {
        fillColW04(g, cx + dx, 6 + dy, 16 + dy, cz + dz, P.pilaster);
        setPainted(g, cx + dx, 17 + dy, cz + dz, P.cornice);
      } else if (oct < 25) {
        const isStar = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        fillColW04(g, cx + dx, 6 + dy, 8 + dy, cz + dz, isStar ? P.bronze : P.quoinDark);
      }
    }
  }
  lathe(
    g,
    cx,
    cz,
    [
      [9 + dy, 10],
      [26 + dy, 5],
      [32 + dy, 14],
      [36 + dy, 4],
      [54 + dy, 4],
      [60 + dy, 9],
      [64 + dy, 3],
      [86 + dy, 3],
    ],
    P.pilaster
  );
  g.box(cx - 1, 84 + dy, cz - 1, cx + 1, 123 + dy, cz + 1, P.gilt);
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const ry = 102 + dy + Math.round(16 * Math.sin(rad));
    const rx = cx + Math.round(16 * Math.cos(rad));
    const rz = cz + Math.round(16 * Math.cos(rad));
    g.box(rx - 1, ry - 1, cz - 1, rx + 1, ry + 1, cz + 1, P.gilt);
    g.box(cx - 1, ry - 1, rz - 1, cx + 1, ry + 1, rz + 1, P.bronze);
  }

  for (const px of [24, 56, 124, 156]) {
    g.box(px - 2, 6 + dy, 22, px + 2, 64 + dy, 26, P.pilaster);
  }
  g.box(20, 64 + dy, 20, 160, 68 + dy, 36, P.oak);
  for (let x = 24; x <= 156; x += 8) {
    g.box(x, 68 + dy, 20, x + 2, 71 + dy, 36, P.mossB);
    if (x % 16 === 8) g.box(x, 71 + dy, 26, x + 1, 73 + dy, 30, P.flowerA);
  }
  for (const [bx, bz] of [[26, 56], [26, 98], [142, 56], [142, 98]]) {
    stampFlowerPlanter(g, bx, 6 + dy, bz, bx + 12, bz + 16, P);
  }

  const cp = { x0: 58, x1: 121, y0: 18, y1: 64, z0: 112, z1: 146 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const water = [
    { kind: 'surface', gx: cx + 0.5, gy: 14.2 + dy, gz: cz + 0.5, size: [2.95, 2.95], tint: 0x3b96ab, amplitude: 0.06 },
    { kind: 'surface', gx: cx + 0.5, gy: 33.4 + dy, gz: cz + 0.5, size: [1.45, 1.45], tint: 0x52acc0, amplitude: 0.05 },
    { kind: 'jet', gx: cx + 0.5, gy: 74 + dy, gz: cz + 0.5, size: [0.30, 1.55], tint: 0x9ce2ef, amplitude: 0.14 },
    { kind: 'cascade', gx: cx + 0.5, gy: 24 + dy, gz: cz + 14.5, rot: [0, 0, 0], size: [0.42, 1.18], tint: 0x7fd6e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx + 0.5, gy: 24 + dy, gz: cz - 13.5, rot: [0, Math.PI, 0], size: [0.42, 1.18], tint: 0x7fd6e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx + 14.5, gy: 24 + dy, gz: cz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [0.42, 1.18], tint: 0x7fd6e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx - 13.5, gy: 24 + dy, gz: cz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [0.42, 1.18], tint: 0x7fd6e8, amplitude: 0.10 },
  ];

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'four_realms_compass_fountain_and_flower_pergola',
    deck: { x0: 16, x1: 163, z0: 16, z1: 149, y: 17 },
    clearPassage: cp,
    focalBox: { x0: 62, x1: 118, y0: 18, y1: 135, z0: 48, z1: 104 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    water,
    sculptLod0(occ0, guard) {
      stampDentilEntablatureRectW04(g, occ0, 20, 160, 63 + dy, 20, 36, P, 3, guard);
      stampTurnedBalustradeZ_W04(g, occ0, 18, GRADE_W04 + 2, 22, 144, P, { step: 4, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 161, GRADE_W04 + 2, 22, 144, P, { step: 4, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 20, 52, GRADE_W04 + 2, 147, P, { step: 4, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 126, 159, GRADE_W04 + 2, 147, P, { step: 4, isProtected: guard });
      for (const [bx, bz] of [[54, 147], [124, 147], [54, 44], [126, 44], [46, 76], [134, 76]]) {
        stampMooringBollardW04(g, occ0, bx, GRADE_W04 + 2, bz, P, guard);
      }
    },
  });
}

function buildSkylitMarketArcadeW04(id, ctx) {
  const P = buildCalmPaintersW04('promenade_sandstone_gilt', ctx?.lodLevel ?? 0, 'house');
  const g = grid(214, 168, 166, FREEPORT_V3_VOXEL_M);
  const cx = 107;
  const cz = 83;
  const cloth = [];

  stampDeepPlinthW04(g, 12, 201, 40, 126, P);
  stampDeepPlinthW04(g, 74, 140, 10, 155, P);
  g.box(12, GRADE_W04, 40, 201, GRADE_W04 + 1, 126, P.wallMid);
  g.box(74, GRADE_W04, 10, 140, GRADE_W04 + 1, 155, P.wallMid);
  for (const dz of [56, 108]) g.box(16, GRADE_W04 + 1, dz, 197, GRADE_W04 + 1, dz + 1, P.bronze);

  for (const [z0, z1, frontZ, dir] of [[42, 56, 56, 1], [110, 124, 110, -1]]) {
    for (const [segX0, segX1] of [[16, 76], [138, 197]]) {
      const extZ = dir > 0 ? z0 : z1 - 3;
      g.box(segX0, GRADE_W04 + 2, extZ, segX1, GRADE_W04 + 78, extZ + 3, P.wall);
      g.box(segX0, GRADE_W04 + 46, Math.min(z0, frontZ), segX1, GRADE_W04 + 49, Math.max(z1, frontZ), P.oak);
      g.box(segX0 - 2, GRADE_W04 + 76, z0 - 2, segX1 + 2, GRADE_W04 + 80, z1 + 2, P.cornice);

      for (let x = segX0 + 4; x <= segX1 - 4; x += 26) {
        g.box(x - 2, GRADE_W04 + 2, z0 - 2, x + 2, GRADE_W04 + 78, z1 + 2, P.pilaster);
        if (x + 20 <= segX1) {
          g.box(x + 4, GRADE_W04 + 2, frontZ - dir * 7, x + 20, GRADE_W04 + 14, frontZ - dir * 2, P.oak);
          g.box(x + 3, GRADE_W04 + 45, frontZ + dir, x + 22, GRADE_W04 + 47, frontZ + dir * 2, P.oak);
          cloth.push({
            gx: x + 12.5,
            gy: GRADE_W04 + 42,
            gz: frontZ + dir * 6.5,
            rot: [dir > 0 ? -1.10 : 1.10, 0, 0],
            size: [1.22, 0.85],
            tint: ((x / 26) | 0) % 2 === 0 ? P.pal.awningA : P.pal.awningB,
            pin: 'top',
            amplitude: 0.09,
          });
          stampHarborLantern(g, x, GRADE_W04 + 34, frontZ + dir * 3, P, -dir, 0);
        }
      }
    }
  }

  for (const [tz0, tz1, outSign] of [[12, 42, -1], [124, 154, 1]]) {
    for (const px of [78, 134]) {
      g.box(px - 3, GRADE_W04 + 2, tz0, px + 3, GRADE_W04 + 84, tz1, P.pilaster);
      g.box(px - 4, GRADE_W04 + 2, outSign > 0 ? tz1 - 3 : tz0, px + 4, GRADE_W04 + 84, outSign > 0 ? tz1 : tz0 + 3, P.quoinDark);
    }
    g.box(74, GRADE_W04 + 80, tz0 - 2, 140, GRADE_W04 + 85, tz1 + 2, P.cornice);
    for (let x = 74; x <= 140; x += 1) {
      const ux = Math.abs(x - cx) / 33;
      const h = GRADE_W04 + 86 + Math.round(20 * (1 - ux));
      g.box(x, GRADE_W04 + 85, tz0, x, h, tz1, (x - 74) % 14 < 2 ? P.iron : P.glass);
    }
    const faceZ = outSign > 0 ? tz1 + 1 : tz0 - 1;
    g.box(cx - 12, GRADE_W04 + 78, faceZ, cx + 12, GRADE_W04 + 79, faceZ, P.iron);
    cloth.push({
      gx: cx + 0.5,
      gy: GRADE_W04 + 67,
      gz: faceZ + outSign * 0.5,
      rot: [0, outSign > 0 ? 0 : Math.PI, 0],
      size: [1.45, 1.35],
      tint: P.pal.bannerAccent,
      pin: 'top',
      amplitude: 0.12,
    });
  }

  const archAt = (zz) => {
    const u = Math.max(-1, Math.min(1, (zz - cz) / 32));
    return GRADE_W04 + 80 + Math.round(20 * Math.sqrt(Math.max(0, 1 - u * u)));
  };
  for (let z = 52; z <= 114; z += 1) {
    const ay = archAt(z);
    const ly = Math.max(GRADE_W04 + 79, Math.min(ay - 2, archAt(z - 1), archAt(z + 1)));
    for (let x = 14; x <= 199; x += 1) {
      const isRib = (x - 14) % 24 < 2 || Math.abs(z - cz) <= 1 || z === 52 || z === 114;
      fillColW04(g, x, ly, ay, z, isRib ? P.iron : P.glass);
    }
  }

  // True Regular-Octagon Skylight Clerestory Cupola (roof <= 0.81 <= 0.85!)
  for (let dx = -28; dx <= 28; dx += 1) {
    for (let dz = -28; dz <= 28; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.71));
      if (oct <= 27 && oct >= 23) {
        const isPost = Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
        fillColW04(g, cx + dx, GRADE_W04 + 98, GRADE_W04 + 122, cz + dz, isPost ? P.iron : P.glass);
      }
      if (oct <= 28) {
        const domeY = GRADE_W04 + 123 + Math.round(18 * (1 - oct / 28));
        fillColW04(g, cx + dx, GRADE_W04 + 122, domeY, cz + dz, oct % 7 === 0 ? P.iron : P.verdigris);
      }
    }
  }
  g.box(cx - 2, GRADE_W04 + 141, cz - 2, cx + 2, GRADE_W04 + 150, cz + 2, P.gilt);

  const cp = { x0: 18, x1: 195, y0: 18, y1: 76, z0: 64, z1: 102 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'skylit_colonnade_merchant_promenade_arcade',
    deck: { x0: 16, x1: 197, z0: 42, z1: 124, y: 17 },
    clearPassage: cp,
    canopyY: 96,
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    cloth,
    sculptLod0(occ0, guard) {
      for (const [segX0, segX1] of [[18, 74], [140, 195]]) {
        stampTurnedBalustradeX_W04(g, occ0, segX0, segX1, GRADE_W04 + 50, 55, P, { step: 4, postMat: P.plankLight, railMat: P.oak, isProtected: guard });
        stampTurnedBalustradeX_W04(g, occ0, segX0, segX1, GRADE_W04 + 50, 111, P, { step: 4, postMat: P.plankLight, railMat: P.oak, isProtected: guard });
        stampDentilEntablatureRectW04(g, occ0, segX0 - 1, segX1 + 1, GRADE_W04 + 75, 41, 57, P, 3, guard);
        stampDentilEntablatureRectW04(g, occ0, segX0 - 1, segX1 + 1, GRADE_W04 + 75, 109, 125, P, 3, guard);
      }
      stampDentilEntablatureRectW04(g, occ0, 74, 140, GRADE_W04 + 79, 12, 42, P, 3, guard);
      stampDentilEntablatureRectW04(g, occ0, 74, 140, GRADE_W04 + 79, 124, 154, P, 3, guard);
    },
  });
}

function buildAirshipMooringBridgeW04(id, ctx) {
  const P = buildCalmPaintersW04('harbor_limestone_bronze', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(218, 198, 136, FREEPORT_V3_VOXEL_M);
  const dy = 12;

  for (const [x0, x1] of [[8, 34], [96, 121], [183, 209]]) {
    g.box(x0 - 2, 0, 24, x1 + 2, 12, 110, P.plinth);
    g.box(x0, 12, 26, x1, 66 + dy, 108, P.masonryDark);
    g.box(x0 + 2, 18, 28, x1 - 2, 66 + dy, 106, P.wall);
    for (const qz of [25, 107]) g.box(x0 - 1, 14, qz, x1 + 1, 66 + dy, qz + 2, P.quoinDark);
    for (const qx of [x0 - 1, x1 - 1]) g.box(qx, 14, 46, qx + 2, 64 + dy, 88, P.pilaster);
  }
  for (const [ax0, ax1] of [[35, 95], [122, 182]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = (x - midX) / half;
      const archBottom = Math.round(56 + dy - 20 * u * u);
      g.box(x, archBottom, 34, x, 66 + dy, 100, P.wallMid);
      if (Math.abs(x - midX) <= 3) g.box(x, archBottom - 2, 32, x, 66 + dy, 102, P.cornice);
    }
  }

  g.box(10, 65 + dy, 42, 207, 68 + dy, 98, P.plank);
  g.box(12, 69 + dy, 44, 205, 76 + dy, 45, P.bronze);
  g.box(12, 69 + dy, 96, 205, 76 + dy, 97, P.bronze);
  for (let s = 0; s < 10; s += 1) {
    g.box(10, 0, 99 + s * 2, 32, 9 + dy + s * 6, 101 + s * 2, P.quoinLight);
  }

  g.box(80, 0, 10, 137, 14, 43, P.plinth);
  g.box(82, 14, 12, 135, 68 + dy, 42, P.masonryDark);
  g.box(86, 68 + dy, 14, 131, 106 + dy, 42, P.wall);
  for (const px of [86, 108, 129]) g.box(px, 14, 11, px + 2, 104 + dy, 13, P.pilaster);
  g.box(84, 104 + dy, 12, 133, 108 + dy, 42, P.roof);
  windowBay(g, 108, 82 + dy, 14, P.oak, P.pal.shutterHex, -1);

  for (const [mx, mz] of [[102, 20], [114, 20], [102, 32], [114, 32]]) {
    g.box(mx, 108 + dy, mz, mx + 2, 166 + dy, mz + 2, P.iron);
  }
  for (let y = 116 + dy; y <= 160 + dy; y += 14) {
    g.box(101, y, 19, 117, y + 2, 35, P.bronze);
  }
  g.box(101, 165 + dy, 19, 117, 166 + dy, 35, P.bronze);
  lathe(g, 109, 27, [[166 + dy, 7], [172 + dy, 4], [178 + dy, 1]], P.gilt);
  g.box(114, 142 + dy, 26, 146, 144 + dy, 28, P.iron);
  g.box(118, 128 + dy, 27, 144, 142 + dy, 27, P.banner);

  strand(g, [[86, 96 + dy, 24], [48, 116 + dy, 18]], P.oak, 2);
  strand(g, [[131, 96 + dy, 24], [169, 116 + dy, 18]], P.oak, 2);
  g.box(48, 114 + dy, 18, 48, 117 + dy, 18, P.iron);
  g.box(169, 114 + dy, 18, 169, 117 + dy, 18, P.iron);
  stampHarborLantern(g, 48, 108 + dy, 18, P);
  stampHarborLantern(g, 169, 108 + dy, 18, P);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'elevated_airship_sky_mooring_gantry_bridge',
    deck: { x0: 14, x1: 203, z0: 47, z1: 93, y: 80 },
    archRiseCells: 4,
    underVoid: { x0: 40, x1: 90, y0: 16, y1: 60, z0: 36, z1: 98 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    sculptLod0(occ0, guard) {
      stampTurnedBalustradeX_W04(g, occ0, 14, 203, 69 + dy, 44, P, { step: 4, postMat: P.bronze, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 14, 203, 69 + dy, 97, P, { step: 4, postMat: P.bronze, railMat: P.cornice, isProtected: guard });
      stampDentilEntablatureRectW04(g, occ0, 84, 133, 103 + dy, 12, 42, P, 3, guard);
      for (const bx of [20, 64, 98, 120, 152, 196]) {
        stampMooringBollardW04(g, occ0, bx, 69 + dy, 43, P, guard);
        stampMooringBollardW04(g, occ0, bx, 69 + dy, 98, P, guard);
      }
      for (const [x0, x1] of [[8, 34], [96, 121], [183, 209]]) {
        stampDentilEntablatureRectW04(g, occ0, x0, x1, 64 + dy, 26, 108, P, 3, guard);
      }
    },
  });
}

function buildBlueprintModelWharfW04(id, ctx) {
  const P = buildCalmPaintersW04('promenade_sandstone_gilt', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(186, 142, 148, FREEPORT_V3_VOXEL_M);
  const dy = 12;

  for (const [x0, x1] of [[10, 34], [80, 103], [149, 173]]) {
    g.box(x0 - 2, 0, 12, x1 + 2, 12, 134, P.plinth);
    g.box(x0, 12, 14, x1, 38 + dy, 132, P.masonryDark);
    g.box(x0 - 1, 14, 13, x1 + 1, 38 + dy, 15, P.quoinDark);
    g.box(x0 - 1, 14, 131, x1 + 1, 38 + dy, 133, P.quoinDark);
  }
  for (const [ax0, ax1] of [[35, 79], [104, 148]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = (x - midX) / half;
      const yBot = Math.round(33 + dy - 10 * u * u);
      g.box(x, yBot, 18, x, 38 + dy, 128, P.wallMid);
    }
  }

  g.box(10, 38 + dy, 14, 173, 40 + dy, 132, P.plank);
  g.box(10, 41 + dy, 131, 173, 49 + dy, 132, P.oak);
  for (let x = 16; x <= 168; x += 24) {
    g.box(x, 41 + dy, 129, x + 3, 47 + dy, 131, P.bronze);
  }

  for (const px of [16, 62, 120, 166]) {
    for (const pz of [18, 78]) {
      g.box(px - 2, 41 + dy, pz - 2, px + 2, 87 + dy, pz + 2, P.oak);
    }
  }
  g.box(14, 41 + dy, 16, 169, 87 + dy, 20, P.wall);
  for (let x = 16; x <= 168; x += 25) {
    g.box(x - 2, 38 + dy, 13, x + 2, 87 + dy, 16, P.pilaster);
  }
  g.box(12, 62 + dy, 14, 171, 64 + dy, 16, P.cornice);
  for (const bx of [36, 92, 144]) {
    g.box(bx - 12, 54 + dy, 20, bx + 12, 78 + dy, 22, P.silkB);
    g.box(bx - 10, 58 + dy, 22, bx + 10, 74 + dy, 22, P.verdigris);
    g.box(bx - 10, 52 + dy, 14, bx + 10, 78 + dy, 15, P.quoinLight);
  }
  g.box(44, 41 + dy, 40, 138, 54 + dy, 64, P.oak);
  g.box(42, 54 + dy, 38, 140, 56 + dy, 66, P.plankLight);
  g.box(46, 56 + dy, 42, 136, 57 + dy, 62, P.mossB);
  g.box(60, 57 + dy, 46, 82, 68 + dy, 58, P.pilaster);
  g.box(58, 68 + dy, 45, 84, 73 + dy, 59, P.roof);
  g.box(104, 57 + dy, 46, 118, 78 + dy, 58, P.pilaster);
  g.box(103, 78 + dy, 45, 119, 83 + dy, 59, P.verdigris);

  for (let z = 12; z <= 84; z += 1) {
    for (let x = 10; x <= 173; x += 1) {
      const uz = Math.abs(z - 48) / 36;
      const ux = Math.abs(x - 91.5) / 82;
      const h = 88 + dy + Math.round(28 * (1 - Math.max(ux * 0.65, uz)));
      fillColW04(g, x, Math.min(87 + dy, h - 2), h, z, P.roof);
    }
  }
  lathe(g, 92, 48, [[114 + dy, 4], [119 + dy, 2], [122 + dy, 1]], P.gilt);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'overwater_blueprint_scale_model_showcase_wharf',
    deck: { x0: 14, x1: 169, z0: 86, z1: 127, y: 52 },
    archRiseCells: 4,
    underVoid: { x0: 38, x1: 76, y0: 16, y1: 40, z0: 24, z1: 120 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    sculptLod0(occ0, guard) {
      stampTurnedBalustradeX_W04(g, occ0, 14, 169, 41 + dy, 130, P, { step: 4, postMat: P.oak, railMat: P.bronze, isProtected: guard });
      stampDentilEntablatureRectW04(g, occ0, 12, 171, 86 + dy, 14, 82, P, 3, guard);
      for (let x = 22; x <= 162; x += 20) {
        stampMooringBollardW04(g, occ0, x, 41 + dy, 129, P, guard);
        stampWroughtBracketW04(g, occ0, x, 76 + dy, 79, 0, 1, P, guard);
      }
      for (let mx = 50; mx <= 132; mx += 6) {
        setIfInBoundsW04(g, occ0, mx, 58 + dy, 43, P.cornice, guard);
        setIfInBoundsW04(g, occ0, mx, 59 + dy, 43, P.gilt, guard);
        setIfInBoundsW04(g, occ0, mx, 58 + dy, 61, P.cornice, guard);
        setIfInBoundsW04(g, occ0, mx, 59 + dy, 61, P.gilt, guard);
      }
    },
  });
}

function buildBountyRecruitAtriumW04(id, ctx) {
  const P = buildCalmPaintersW04('citadel_granite_blackiron', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(172, 140, 152, FREEPORT_V3_VOXEL_M);
  const dy = 12;

  stampDeepPlinthW04(g, 12, 159, 12, 139, P);
  g.box(12, GRADE_W04, 12, 159, GRADE_W04 + 1, 139, P.masonryDark);

  g.box(14, 6 + dy, 14, 157, 66 + dy, 18, P.wall);
  g.box(14, 6 + dy, 14, 18, 66 + dy, 128, P.wall);
  g.box(153, 6 + dy, 14, 157, 66 + dy, 128, P.wall);
  for (const gx of [20, 48, 122, 150]) {
    g.box(gx - 3, 6 + dy, 126, gx + 3, 64 + dy, 136, P.quoinDark);
    g.box(gx - 4, 60 + dy, 125, gx + 4, 65 + dy, 137, P.cornice);
  }
  for (let x = 16; x <= 156; x += 28) {
    g.box(x - 2, 0, 10, x + 2, 64 + dy, 14, P.quoinDark);
  }
  for (let z = 16; z <= 126; z += 28) {
    g.box(10, 0, z - 2, 14, 64 + dy, z + 2, P.quoinDark);
    g.box(157, 0, z - 2, 161, 64 + dy, z + 2, P.quoinDark);
  }
  g.box(12, 36 + dy, 12, 159, 38 + dy, 15, P.cornice);
  g.box(12, 36 + dy, 14, 15, 38 + dy, 128, P.cornice);
  g.box(156, 36 + dy, 14, 159, 38 + dy, 128, P.cornice);

  for (let x = 22; x <= 146; x += 24) {
    g.box(x, 6 + dy, 36, x + 3, 64 + dy, 39, P.oak);
    if (x <= 122) {
      g.box(x + 5, 16 + dy, 18, x + 21, 46 + dy, 21, P.plank);
      for (const px of [x + 8, x + 15]) {
        for (const py of [22 + dy, 34 + dy]) {
          g.box(px, py, 21, px + 4, py + 7, 22, P.silkB);
          g.box(px + 2, py + 1, 22, px + 2, py + 1, 22, P.banner);
        }
      }
    }
  }
  for (let z = 44; z <= 116; z += 24) {
    g.box(34, 6 + dy, z, 37, 64 + dy, z + 3, P.oak);
    g.box(134, 6 + dy, z, 137, 64 + dy, z + 3, P.oak);
  }

  for (let z = 12; z <= 42; z += 1) {
    const h = 64 + dy + Math.round(18 * (1 - Math.abs(z - 27) / 15));
    g.box(12, Math.min(64 + dy, h - 2), z, 159, h, z, P.roofDark);
  }
  for (let x = 12; x <= 40; x += 1) {
    const h = 64 + dy + Math.round(16 * (1 - Math.abs(x - 26) / 14));
    g.box(x, Math.min(64 + dy, h - 2), 38, x, h, 130, P.roofDark);
  }
  for (let x = 131; x <= 159; x += 1) {
    const h = 64 + dy + Math.round(16 * (1 - Math.abs(x - 145) / 14));
    g.box(x, Math.min(64 + dy, h - 2), 38, x, h, 130, P.roofDark);
  }

  g.box(70, 6 + dy, 52, 101, 8 + dy, 83, P.quoinLight);
  for (const [kx, kz] of [[72, 54], [97, 54], [72, 79], [97, 79]]) {
    g.box(kx, 9 + dy, kz, kx + 2, 63 + dy, kz + 2, P.oak);
  }
  g.box(80, 9 + dy, 62, 91, 19 + dy, 73, P.plankLight);
  lathe(g, 86, 67, [[19 + dy, 3], [25 + dy, 4], [29 + dy, 2]], P.bronze);
  for (let py = 0; py <= 46; py += 1) {
    const r = Math.max(1, 20 - Math.floor((py * 2) / 5));
    g.box(86 - r, 63 + dy + py, 67 - r, 86 + r, 63 + dy + py, 67 + r, py < 3 ? P.oak : P.roof);
  }
  lathe(g, 86, 67, [[109 + dy, 3], [115 + dy, 1], [118 + dy, 0]], P.gilt);

  const cp = { x0: 56, x1: 115, y0: 18, y1: 66, z0: 92, z1: 134 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'guild_bounty_board_and_party_recruitment_atrium',
    deck: { x0: 14, x1: 157, z0: 14, z1: 137, y: 17 },
    clearPassage: cp,
    canopyY: 74,
    focalBox: { x0: 68, x1: 103, y0: 18, y1: 128, z0: 50, z1: 85 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    sculptLod0(occ0, guard) {
      stampDentilEntablatureRectW04(g, occ0, 14, 157, 63 + dy, 14, 40, P, 3, guard);
      stampDentilEntablatureRectW04(g, occ0, 14, 38, 63 + dy, 38, 128, P, 3, guard);
      stampDentilEntablatureRectW04(g, occ0, 133, 157, 63 + dy, 38, 128, P, 3, guard);
      stampTurnedBalustradeX_W04(g, occ0, 20, 48, 6 + dy, 131, P, { step: 4, postMat: P.quoinDark, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 122, 150, 6 + dy, 131, P, { step: 4, postMat: P.quoinDark, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 38, 6 + dy, 46, 118, P, { step: 4, postMat: P.oak, railMat: P.plankLight, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 133, 6 + dy, 46, 118, P, { step: 4, postMat: P.oak, railMat: P.plankLight, isProtected: guard });
      for (const gx of [20, 48, 122, 150]) {
        stampWroughtBracketW04(g, occ0, gx, 52 + dy, 136, 0, 1, P, guard);
      }
    },
  });
}

function buildBreakwaterAnglingPierW04(id, ctx) {
  const P = buildCalmPaintersW04('harbor_limestone_bronze', ctx?.lodLevel ?? 0, 'civic');
  const g = grid(200, 150, 130, FREEPORT_V3_VOXEL_M);
  const dy = 12;

  for (const [x0, x1] of [[8, 36], [92, 118], [142, 190]]) {
    g.box(x0 - 2, 0, 12, x1 + 2, 12, 114, P.plinth);
    g.box(x0, 12, 14, x1, 40 + dy, 112, P.masonryDark);
    g.box(x0 - 1, 14, 13, x1 + 1, 42 + dy, 16, P.quoinDark);
    g.box(x0 - 1, 14, 110, x1 + 1, 42 + dy, 113, P.quoinDark);
  }
  for (const [ax0, ax1] of [[37, 91], [119, 141]]) {
    const midX = (ax0 + ax1) / 2;
    const half = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = (x - midX) / half;
      const yBot = Math.round(35 + dy - 9 * u * u);
      g.box(x, yBot, 24, x, 42 + dy, 102, P.wallMid);
      if (Math.abs(x - midX) <= 2) g.box(x, yBot - 2, 22, x, 42 + dy, 104, P.cornice);
    }
  }

  g.box(10, 40 + dy, 24, 190, 42 + dy, 102, P.plank);
  g.box(10, 43 + dy, 24, 140, 52 + dy, 27, P.quoinDark);
  for (let x = 16; x <= 136; x += 24) {
    g.box(x, 40 + dy, 22, x + 4, 54 + dy, 24, P.pilaster);
  }
  for (const rx of [28, 64, 104]) {
    strand(g, [[rx, 42 + dy, 100], [rx, 58 + dy, 114]], P.plankLight, 1);
    g.box(rx, 46 + dy, 114, rx, 58 + dy, 114, P.iron);
  }

  g.box(144, 42 + dy, 20, 158, 53 + dy, 44, P.quoinLight);
  g.clearBox(146, 49 + dy, 22, 156, 54 + dy, 42);
  for (const [px, pz] of [[146, 48], [184, 48], [146, 94], [184, 94]]) {
    g.box(px, 42 + dy, pz, px + 3, 94 + dy, pz + 3, P.oak);
  }
  g.box(160, 42 + dy, 48, 187, 94 + dy, 51, P.wall);
  g.box(172, 42 + dy, 46, 175, 94 + dy, 48, P.pilaster);
  g.box(146, 68 + dy, 48, 187, 70 + dy, 97, P.plankLight);
  for (let z = 44; z <= 100; z += 1) {
    const t = Math.abs(z - 72) / 28;
    const h = 94 + dy + Math.round(22 * (1 - t));
    g.box(143, Math.min(93 + dy, h - 2), z, 190, h, z, P.roof);
  }
  g.box(184, 42 + dy, 28, 187, 118 + dy, 31, P.iron);
  g.box(181, 118 + dy, 25, 190, 125 + dy, 34, P.pal.lanternCore, 'emissive_lamp');
  g.box(180, 125 + dy, 24, 191, 129 + dy, 35, P.bronze);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: 'deepwater_granite_breakwater_and_angling_pier',
    deck: { x0: 14, x1: 138, z0: 30, z1: 96, y: 54 },
    archRiseCells: 4,
    underVoid: { x0: 40, x1: 88, y0: 16, y1: 42, z0: 26, z1: 98 },
  };
  return finalizeW04Civic(id, g, ctx, civicStructureMeta, {
    sculptLod0(occ0, guard) {
      stampTurnedBalustradeX_W04(g, occ0, 14, 138, 43 + dy, 26, P, { step: 4, postMat: P.pilaster, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 14, 138, 43 + dy, 100, P, { step: 4, postMat: P.pilaster, railMat: P.cornice, isProtected: guard });
      stampTurnedBalustradeX_W04(g, occ0, 147, 183, 71 + dy, 95, P, { step: 4, postMat: P.oak, railMat: P.plankLight, isProtected: guard });
      stampTurnedBalustradeZ_W04(g, occ0, 147, 71 + dy, 50, 94, P, { step: 4, postMat: P.oak, railMat: P.plankLight, isProtected: guard });
      stampDentilEntablatureRectW04(g, occ0, 144, 189, 93 + dy, 45, 99, P, 3, guard);
      for (let x = 18; x <= 134; x += 16) {
        stampMooringBollardW04(g, occ0, x, 43 + dy, 28, P, guard);
        stampMooringBollardW04(g, occ0, x, 43 + dy, 99, P, guard);
      }
      for (const [x0, x1] of [[8, 36], [92, 118], [142, 190]]) {
        stampDentilEntablatureRectW04(g, occ0, x0, x1, 39 + dy, 14, 112, P, 3, guard);
      }
    },
  });
}

/* ============================================================================
 * M深井主塔: Modular Instanced Monument Slice (08_MONUMENTAL_STRUCTURES_AND_LANDMARKS)
 * ========================================================================== */

function voxelGridToMonumentGeometryW04(g, targetVs = 0.25, yShiftM = 0) {
  const buf = g.meshWithBakedAO().buffers[0];
  const pos = new Float32Array(buf.positions);
  const scale = targetVs / g.voxelSizeMeters;
  if (Math.abs(scale - 1) > 1e-6 || yShiftM !== 0) {
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] *= scale;
      pos[i + 1] = pos[i + 1] * scale + yShiftM;
      pos[i + 2] *= scale;
    }
  }
  const geo = copyVoxelGeometry({
    positions: pos,
    normals: buf.normals,
    colors: buf.colors,
    indices: buf.indices,
  });
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function buildDeepwellCollarArcadeBayLod(lod) {
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(16 / vs);
  const H = Math.round(11 / vs);
  const D = Math.round(6 / vs);
  const g = grid(W, H, D, vs);
  const P = buildCalmPaintersW04('citadel_granite_blackiron', lod);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const xL = S(2.5);
  const xR = W - 1 - S(2.5);
  const yWall = S(8.0);
  const wThick = Math.max(1, S(1.0));

  g.box(xL, 0, 0, xL + wThick - 1, yWall, D - 1, P.wallMid);
  g.box(xR - wThick + 1, 0, 0, xR, yWall, D - 1, P.wallMid);

  if (D >= 4) {
    const z0 = Math.max(1, Math.floor(D * 0.28));
    const z1 = Math.min(D - 2, Math.ceil(D * 0.72));
    const wy0 = S(3.5);
    const wy1 = Math.min(yWall - 1, S(6.5));
    if (z1 >= z0 && wy1 >= wy0) {
      g.clearBox(xL, wy0, z0, xL + wThick - 1, wy1, z1);
      g.clearBox(xR - wThick + 1, wy0, z0, xR, wy1, z1);
      if (lod === 0 && z1 - z0 >= 4) {
        const zm = Math.floor((z0 + z1) / 2);
        g.box(xL, wy0, zm, xL, wy1, zm, P.bronze);
        g.box(xR, wy0, zm, xR, wy1, zm, P.bronze);
      }
    }
  }

  const bz1 = Math.min(D - 1, Math.max(0, S(1.5) - 1));
  g.box(0, 0, 0, Math.max(0, S(1.25) - 1), S(7.5), bz1, P.quoinDark);
  g.box(W - Math.max(1, S(1.25)), 0, 0, W - 1, S(7.5), bz1, P.quoinDark);
  g.box(0, S(6.0), 0, xL, Math.min(yWall, S(7.0)), Math.min(D - 1, Math.max(0, S(1.0) - 1)), P.cornice);
  g.box(xR, S(6.0), 0, W - 1, Math.min(yWall, S(7.0)), Math.min(D - 1, Math.max(0, S(1.0) - 1)), P.cornice);

  const roofSteps = Math.max(2, H - 1 - yWall);
  for (let i = 0; i <= roofSteps; i += 1) {
    const t = i / roofSteps;
    const inset = Math.round(((xR - xL) * 0.5) * t);
    const y = Math.min(H - 1, yWall + i);
    const xl = xL + inset;
    const xr = xR - inset;
    g.box(xl, y, 0, Math.min(xr, xl + wThick), y, D - 1, i === roofSteps ? P.bronze : P.roofDark);
    g.box(Math.max(xl, xr - wThick), y, 0, xr, y, D - 1, i === roofSteps ? P.bronze : P.roofDark);
  }
  return { geometry: voxelGridToMonumentGeometryW04(g, vs, 0), channel: 'opaque_voxel' };
}

function buildDeepwellObeliskPylonLod(lod) {
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(4 / vs);
  const H = Math.round(19 / vs);
  const D = Math.round(4 / vs);
  const g = grid(W, H, D, vs);
  const P = buildCalmPaintersW04('citadel_granite_blackiron', lod);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yShaft = S(14.0);
  g.box(0, 0, 0, W - 1, yShaft, D - 1, P.quoinDark);
  if (W >= 6) {
    g.clearBox(1, 1, 1, W - 2, yShaft - 1, D - 2);
    const arch0 = S(10.0);
    const arch1 = S(13.0);
    g.clearBox(2, arch0, 0, W - 3, arch1, D - 1);
    g.clearBox(0, arch0, 2, W - 1, arch1, D - 3);
    if (lod === 0) {
      const cx = Math.floor(W / 2);
      const cz = Math.floor(D / 2);
      g.box(cx, S(10.5), cz, cx, yShaft, cz, P.gilt);
    }
  }
  const spireH = Math.max(2, H - 1 - yShaft);
  for (let i = 0; i <= spireH; i += 1) {
    const inset = Math.min(Math.floor((W - 1) / 2), Math.floor((i / spireH) * (W * 0.45)));
    const y = Math.min(H - 1, yShaft + i);
    g.box(inset, y, inset, W - 1 - inset, y, D - 1 - inset, i >= spireH - 1 ? P.gilt : P.bronze);
  }
  return { geometry: voxelGridToMonumentGeometryW04(g, vs, 0), channel: 'opaque_voxel' };
}

function buildDeepwellMainHoistTowerLod(lod) {
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(10 / vs);
  const H = Math.round(22 / vs);
  const D = Math.round(4 / vs);
  const g = grid(W, H, D, vs);
  const P = buildCalmPaintersW04('citadel_granite_blackiron', lod);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yArch = S(13.0);
  const yLantern = S(18.0);
  g.box(0, 0, 0, W - 1, yArch, D - 1, P.quoinDark);
  const mid = Math.floor(W / 2);
  const doorHW = Math.max(1, S(2.0));
  g.clearBox(mid - doorHW, 0, 0, mid + doorHW - 1, S(5.5), D - 1);
  if (W >= 8) {
    const wy0 = S(7.5);
    const wy1 = S(11.0);
    const wx = Math.max(1, S(1.5));
    g.clearBox(mid - wx, wy0, 0, mid + wx - 1, wy1, D - 1);
    if (lod === 0) {
      g.box(mid, wy0, Math.floor(D / 2), mid, wy1, Math.floor(D / 2), P.gilt);
    }
  }
  const insetL = Math.max(1, S(1.5));
  g.box(insetL, yArch, 0, W - 1 - insetL, yLantern, D - 1, P.pilaster);
  if (W >= 10) {
    const lx = Math.max(1, S(1.2));
    g.clearBox(mid - lx, S(14.0), 0, mid + lx - 1, S(17.0), D - 1);
  }
  const crownSteps = Math.max(2, H - 1 - yLantern);
  for (let i = 0; i <= crownSteps; i += 1) {
    const ins = Math.min(mid - 1, insetL + Math.round((i / crownSteps) * (W * 0.32)));
    const y = Math.min(H - 1, yLantern + i);
    g.box(ins, y, 0, W - 1 - ins, y, D - 1, i >= crownSteps - 1 ? P.gilt : P.roofDark);
  }
  return { geometry: voxelGridToMonumentGeometryW04(g, vs, 0), channel: 'opaque_voxel' };
}

export const DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC = Object.freeze({
  id: 'c9_fpt_deepwell_collar_plaza_monument',
  entrance: Object.freeze([0, 0, 12.0]),
  bays: Object.freeze([
    Object.freeze({ module: 'deepwell_collar_arcade_bay', position: Object.freeze([0, 0, 9.0]), count: 4, step: Object.freeze([0, 0, -6.0]) }),
    Object.freeze({ module: 'deepwell_obelisk_pylon', position: Object.freeze([-7.5, 0, 11.5]), count: 2, step: Object.freeze([15.0, 0, 0]) }),
    Object.freeze({ module: 'deepwell_obelisk_pylon', position: Object.freeze([-7.5, 0, -11.5]), count: 2, step: Object.freeze([15.0, 0, 0]) }),
    Object.freeze({ module: 'deepwell_main_hoist_tower', position: Object.freeze([0, 0, 0]) }),
    Object.freeze({ module: 'deepwell_main_hoist_tower', position: Object.freeze([0, 0, 12.0]) }),
    Object.freeze({ module: 'deepwell_main_hoist_tower', position: Object.freeze([0, 0, -12.0]), yaw: Math.PI }),
  ]),
  surfaces: Object.freeze({
    glassPanes: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 9.25, 14.02]), size: Object.freeze([2.8, 3.2]), tint: 0xd9a85b }),
      Object.freeze({ position: Object.freeze([0, 15.5, 2.02]), size: Object.freeze([2.2, 2.8]), tint: 0xffd478 }),
      Object.freeze({ position: Object.freeze([-5.52, 5.0, 9.0]), size: Object.freeze([2.2, 2.8]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([5.52, 5.0, 9.0]), size: Object.freeze([2.2, 2.8]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([-5.52, 5.0, 3.0]), size: Object.freeze([2.2, 2.8]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([5.52, 5.0, 3.0]), size: Object.freeze([2.2, 2.8]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
    ]),
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([-7.5, 8.0, 13.55]), size: Object.freeze([1.3, 4.4]), tint: 0x7d2924, pin: 'top', amplitude: 0.12, phase: 0 }),
      Object.freeze({ position: Object.freeze([7.5, 8.0, 13.55]), size: Object.freeze([1.3, 4.4]), tint: 0xb8862d, pin: 'top', amplitude: 0.12, phase: 1.57 }),
    ]),
  }),
});

export function buildDeepwellCollarPlazaMonumentSlice({ driver, budget, createInterior }) {
  const library = new Map([
    ['deepwell_collar_arcade_bay', [0, 1, 2].map(buildDeepwellCollarArcadeBayLod)],
    ['deepwell_obelisk_pylon', [0, 1, 2].map(buildDeepwellObeliskPylonLod)],
    ['deepwell_main_hoist_tower', [0, 1, 2].map(buildDeepwellMainHoistTowerLod)],
  ]);
  const monument = assembleMonument(DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC, library, {
    driver,
    budget,
    createInterior,
  });
  let disposed = false;
  return {
    ...monument,
    spec: DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC,
    dispose() {
      if (disposed) return;
      disposed = true;
      monument.dispose();
      for (const lods of library.values()) {
        for (const l of lods) l.geometry.dispose();
      }
    },
  };
}

const W04_BUILDERS = Object.freeze({
  c9_fpt_octagonal_auction_hall: buildW04FreeportHouse,
  c9_fpt_freeport_land_chancery: buildW04FreeportHouse,
  c9_fpt_seafront_grand_tavern: buildW04FreeportHouse,
  c9_fpt_waterwheel_master_smithy: buildW04FreeportHouse,
  c9_fpt_deepwell_collar_plaza: buildDeepwellCollarPlazaW04,
  c9_fpt_estate_portal_pavilion: buildEstatePortalPavilionW04,
  c9_fpt_realms_compass_fountain: buildRealmsCompassFountainW04,
  c9_fpt_skylit_market_arcade: buildSkylitMarketArcadeW04,
  c9_fpt_airship_mooring_bridge: buildAirshipMooringBridgeW04,
  c9_fpt_blueprint_model_wharf: buildBlueprintModelWharfW04,
  c9_fpt_bounty_recruit_atrium: buildBountyRecruitAtriumW04,
  c9_fpt_breakwater_angling_pier: buildBreakwaterAnglingPierW04,
});

const LA03_MODULES = Object.freeze({
  c9_fpt_grand_adventurers_guild: la03AdventurersGuild,
  c9_fpt_octagonal_auction_hall: la03AuctionHall,
  c9_fpt_deepwell_collar_plaza: la03DeepwellPlaza,
  c9_fpt_harbor_beacon_lighthouse: la03HarborLighthouse,
  c9_fpt_four_realms_exchange: la03RealmsExchange,
  c9_fpt_skylit_market_arcade: la03MarketArcade,
  c9_fpt_bounty_recruit_atrium: la03BountyAtrium,
  c9_fpt_airship_mooring_bridge: la03AirshipBridge,
  c9_fpt_bronze_tide_clock_arch: la03TideClockArch,
  c9_fpt_waterwheel_master_smithy: la03WaterwheelSmithy,
});

const LA06_MODULES = Object.freeze({
  c9_fpt_counterweight_winch_tower: la06CounterweightWinchTower,
  c9_fpt_expedition_supply_vault: la06ExpeditionSupplyVault,
  c9_fpt_estate_portal_pavilion: la06EstatePortalPavilion,
  c9_fpt_blueprint_model_wharf: la06BlueprintModelWharf,
  c9_fpt_freeport_land_chancery: la06FreeportLandChancery,
  c9_fpt_glass_alchemy_orangery: la06GlassAlchemyOrangery,
  c9_fpt_silk_dye_tailor_house: la06SilkDyeTailorHouse,
  c9_fpt_seafront_grand_tavern: la06SeafrontGrandTavern,
  c9_fpt_open_flame_kitchen_stage: la06OpenFlameKitchenStage,
  c9_fpt_tiered_bard_theater: la06TieredBardTheater,
  c9_fpt_breakwater_angling_pier: la11BreakwaterAnglingPier,
  c9_fpt_cypress_sea_belvedere: la11CypressSeaBelvedere,
  c9_fpt_provenance_vault_hall: la11ProvenanceVaultHall,
  c9_fpt_realms_compass_fountain: la11RealmsCompassFountain,
});

export const FREEPORT_V3_MEASURED_SPANS = Object.freeze({
  c9_fpt_harbor_beacon_lighthouse: [172, 255, 164],
  c9_fpt_airship_mooring_bridge: [209, 199, 168],
  c9_fpt_bronze_tide_clock_arch: [202, 179, 164],
  c9_fpt_octagonal_auction_hall: [209, 224, 206],
  c9_fpt_skylit_market_arcade: [222, 166, 174],
  c9_fpt_four_realms_exchange: [204, 182, 174],
  c9_fpt_grand_adventurers_guild: [206, 211, 184],
  c9_fpt_bounty_recruit_atrium: [193, 172, 175],
  c9_fpt_deepwell_collar_plaza: [217, 204, 209],
  c9_fpt_counterweight_winch_tower: [127, 177, 155],
  c9_fpt_expedition_supply_vault: [159, 169, 148],
  c9_fpt_estate_portal_pavilion: [135, 185, 135],
  c9_fpt_blueprint_model_wharf: [157, 180, 210],
  c9_fpt_freeport_land_chancery: [179, 198, 137],
  c9_fpt_waterwheel_master_smithy: [204, 179, 176],
  c9_fpt_glass_alchemy_orangery: [217, 192, 164],
  c9_fpt_silk_dye_tailor_house: [148, 172, 128],
  c9_fpt_seafront_grand_tavern: [167, 188, 145],
  c9_fpt_open_flame_kitchen_stage: [181, 185, 130],
  c9_fpt_tiered_bard_theater: [181, 195, 199],
  c9_fpt_provenance_vault_hall: [179, 216, 188],
  c9_fpt_realms_compass_fountain: [161, 135, 161],
  c9_fpt_cypress_sea_belvedere: [159, 155, 128],
  c9_fpt_breakwater_angling_pier: [210, 187, 141],
});

const W04_STATIC_ENTRY_META = Object.freeze({
  "c9_fpt_octagonal_auction_hall": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "auction_rotunda_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.1875,
          "z": -0.0938,
          "hx": 4.1875,
          "hz": 3.1875,
          "doors": [
            {
              "x": -0.1563,
              "z": 4.1563,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -2.8125,
              "z": 4.1563,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.4375,
              "z": 4.1563,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.6875,
              "z": 0.7188,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "auction_vip_gallery_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.3125,
          "x": -0.1875,
          "z": -0.0938,
          "hx": 4.1875,
          "hz": 3.1875,
          "doors": [],
          "windows": [
            {
              "x": -2.8125,
              "z": 4.1563,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.4375,
              "z": 4.1563,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.6875,
              "z": 0.7188,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6.75,
          "y": -1,
          "z": -5.5938
        },
        {
          "x": 6.75,
          "y": -1,
          "z": -5.5938
        },
        {
          "x": -6.75,
          "y": -1,
          "z": 5.5938
        },
        {
          "x": 6.75,
          "y": -1,
          "z": 5.5938
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -2.7813,
          4.9063,
          -4.3125
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.4688,
          4.9063,
          -4.3125
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.7813,
          4.9063,
          4.1875
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.4688,
          4.9063,
          4.1875
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.4063,
          4.9063,
          -1.9375
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.4063,
          4.9063,
          1.8125
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.0938,
          4.9063,
          -1.9375
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.0938,
          4.9063,
          1.8125
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          6.4688,
          1.5313,
          -0.0625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.938,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -0.1563,
          1.4688,
          -5.3125
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          0.938
        ],
        "tint": 14216952
      },
      {
        "position": [
          -0.1563,
          8.625,
          1.6875
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.82,
          1.25
        ],
        "tint": 15913611
      },
      {
        "position": [
          -0.1563,
          8.625,
          -1.8125
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.82,
          1.25
        ],
        "tint": 15913611
      },
      {
        "position": [
          1.5938,
          8.625,
          -0.0625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.82,
          1.25
        ],
        "tint": 15913611
      },
      {
        "position": [
          -1.9063,
          8.625,
          -0.0625
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.82,
          1.25
        ],
        "tint": 15913611
      }
    ]
  },
  "c9_fpt_deepwell_collar_plaza": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6,
          "y": -1,
          "z": -5.75
        },
        {
          "x": 6,
          "y": -1,
          "z": -5.75
        },
        {
          "x": -6,
          "y": -1,
          "z": 5.75
        },
        {
          "x": 6,
          "y": -1,
          "z": 5.75
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -3.8438,
          1.7813,
          -3.6563
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 14264411
      },
      {
        "position": [
          -3.8438,
          1.7813,
          -5.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 9684477
      },
      {
        "position": [
          -4.5938,
          1.7813,
          -4.4063
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 9684477
      },
      {
        "position": [
          3.9063,
          1.7813,
          -3.6563
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 14264411
      },
      {
        "position": [
          3.9063,
          1.7813,
          -5.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 9684477
      },
      {
        "position": [
          4.6563,
          1.7813,
          -4.4063
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.688,
          1.063
        ],
        "tint": 9684477
      },
      {
        "position": [
          0.0313,
          9.0313,
          0.1375
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.8,
          0.68
        ],
        "tint": 16766072
      },
      {
        "position": [
          0.0313,
          9.0313,
          -1.075
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.8,
          0.68
        ],
        "tint": 16766072
      }
    ]
  },
  "c9_fpt_estate_portal_pavilion": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -4.25,
          "y": -1,
          "z": -3.5625
        },
        {
          "x": 4.25,
          "y": -1,
          "z": -3.5625
        },
        {
          "x": -4.25,
          "y": -1,
          "z": 3.5625
        },
        {
          "x": 4.25,
          "y": -1,
          "z": 3.5625
        }
      ]
    },
    "clothParts": [
      {
        "position": [
          -2.5313,
          2.9375,
          -1.7813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 2055267,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 0
      },
      {
        "position": [
          -2.5313,
          2.9375,
          -0.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 10238766,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 0.73
      },
      {
        "position": [
          -2.5313,
          2.9375,
          1.2188
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 2055267,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 1.46
      },
      {
        "position": [
          2.4063,
          2.9375,
          -1.7813
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 2055267,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 2.19
      },
      {
        "position": [
          2.4063,
          2.9375,
          -0.2813
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 10238766,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 2.92
      },
      {
        "position": [
          2.4063,
          2.9375,
          1.2188
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.78,
          1.35
        ],
        "tint": 2055267,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 3.65
      },
      {
        "position": [
          0.0313,
          3.375,
          2.95
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          1.15,
          1.1
        ],
        "tint": 10238766,
        "pin": "top",
        "amplitude": 0.11,
        "phase": 4.38
      },
      {
        "position": [
          0.0313,
          3.375,
          -3.075
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          1.15,
          1.1
        ],
        "tint": 2055267,
        "pin": "top",
        "amplitude": 0.11,
        "phase": 5.11
      }
    ]
  },
  "c9_fpt_freeport_land_chancery": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "land_chancery_hall_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.5625,
          "z": -0.1875,
          "hx": 3.9375,
          "hz": 3.3125,
          "doors": [
            {
              "x": -0.5313,
              "z": 3.375,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -3.3125,
              "z": 3.375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.1875,
              "z": 3.375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.5,
              "z": -0.0625,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "charter_archive_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.1875,
          "x": -0.5625,
          "z": -0.1875,
          "hx": 3.9375,
          "hz": 3.3125,
          "doors": [],
          "windows": [
            {
              "x": -3.3125,
              "z": 3.375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.1875,
              "z": 3.375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.5,
              "z": -0.0625,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -5.1875,
          "y": -1,
          "z": -4.8125
        },
        {
          "x": 5.1875,
          "y": -1,
          "z": -4.8125
        },
        {
          "x": -5.1875,
          "y": -1,
          "z": 4.8125
        },
        {
          "x": 5.1875,
          "y": -1,
          "z": 4.8125
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -3.2813,
          1.6563,
          -3.7188
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.2813,
          4.9063,
          -3.7188
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.2188,
          1.6563,
          -3.7188
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.2188,
          4.9063,
          -3.7188
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.2813,
          1.6563,
          3.4063
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.2813,
          4.9063,
          3.4063
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.2188,
          1.6563,
          3.4063
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          2.2188,
          4.9063,
          3.4063
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.7188,
          1.6563,
          -2.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.7188,
          4.9063,
          -2.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.7188,
          1.6563,
          1.5938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.7188,
          4.9063,
          1.5938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.6563,
          1.6563,
          -2.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.6563,
          4.9063,
          -2.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.6563,
          1.6563,
          1.5938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.6563,
          4.9063,
          1.5938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.9063,
          1.7813,
          -1.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.9063,
          5.0313,
          -1.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      }
    ]
  },
  "c9_fpt_realms_compass_fountain": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -5,
          "y": -1,
          "z": -4.5625
        },
        {
          "x": 5,
          "y": -1,
          "z": -4.5625
        },
        {
          "x": -5,
          "y": -1,
          "z": 4.5625
        },
        {
          "x": 5,
          "y": -1,
          "z": 4.5625
        }
      ]
    },
    "waterFeatures": [
      {
        "kind": "surface",
        "position": [
          0.0313,
          0.6375,
          -0.4063
        ],
        "size": [
          2.95,
          2.95
        ],
        "tint": 3905195,
        "amplitude": 0.06,
        "phase": 0
      },
      {
        "kind": "surface",
        "position": [
          0.0313,
          1.8375,
          -0.4063
        ],
        "size": [
          1.45,
          1.45
        ],
        "tint": 5418176,
        "amplitude": 0.05,
        "phase": 0.61
      },
      {
        "kind": "jet",
        "position": [
          0.0313,
          4.375,
          -0.4063
        ],
        "size": [
          0.3,
          1.55
        ],
        "tint": 10281711,
        "amplitude": 0.14,
        "phase": 1.22
      },
      {
        "kind": "cascade",
        "position": [
          0.0313,
          1.25,
          0.4688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.42,
          1.18
        ],
        "tint": 8378088,
        "amplitude": 0.1,
        "phase": 1.83
      },
      {
        "kind": "cascade",
        "position": [
          0.0313,
          1.25,
          -1.2813
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.42,
          1.18
        ],
        "tint": 8378088,
        "amplitude": 0.1,
        "phase": 2.44
      },
      {
        "kind": "cascade",
        "position": [
          0.9063,
          1.25,
          -0.4063
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.42,
          1.18
        ],
        "tint": 8378088,
        "amplitude": 0.1,
        "phase": 3.05
      },
      {
        "kind": "cascade",
        "position": [
          -0.8438,
          1.25,
          -0.4063
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.42,
          1.18
        ],
        "tint": 8378088,
        "amplitude": 0.1,
        "phase": 3.66
      }
    ]
  },
  "c9_fpt_seafront_grand_tavern": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "seafront_tavern_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.0313,
          "z": -0.5625,
          "hx": 5,
          "hz": 4,
          "doors": [
            {
              "x": 0,
              "z": 3.6875,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -3.8438,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.7813,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.0313,
              "z": 0.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "harbor_banquet_loft_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.1875,
          "x": -0.0313,
          "z": -0.5625,
          "hx": 5,
          "hz": 4,
          "doors": [],
          "windows": [
            {
              "x": -3.8438,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.7813,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.0313,
              "z": 0.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6.3438,
          "y": -1,
          "z": -5.25
        },
        {
          "x": 6.3438,
          "y": -1,
          "z": -5.25
        },
        {
          "x": -6.3438,
          "y": -1,
          "z": 5.25
        },
        {
          "x": 6.3438,
          "y": -1,
          "z": 5.25
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -3.8125,
          1.6563,
          -4.7813
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.8125,
          4.9063,
          -4.7813
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8125,
          1.6563,
          -4.7813
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8125,
          4.9063,
          -4.7813
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.8125,
          1.6563,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.8125,
          4.9063,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8125,
          1.6563,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8125,
          4.9063,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.25,
          1.6563,
          -3.0938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.25,
          4.9063,
          -3.0938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.25,
          1.6563,
          1.9063
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.25,
          4.9063,
          1.9063
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.25,
          1.6563,
          -3.0938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.25,
          4.9063,
          -3.0938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.25,
          1.6563,
          1.9063
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.25,
          4.9063,
          1.9063
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      }
    ],
    "clothParts": [
      {
        "position": [
          -3.1875,
          2.1875,
          4.3125
        ],
        "rotation": [
          -1.08,
          0,
          0
        ],
        "size": [
          2.813,
          1.15
        ],
        "tint": 10041385,
        "pin": "top",
        "amplitude": 0.1,
        "phase": 0
      },
      {
        "position": [
          3.125,
          2.1875,
          4.3125
        ],
        "rotation": [
          -1.08,
          0,
          0
        ],
        "size": [
          2.813,
          1.15
        ],
        "tint": 15129800,
        "pin": "top",
        "amplitude": 0.1,
        "phase": 0.77
      },
      {
        "position": [
          -4.5313,
          5.125,
          4.75
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.95,
          2.45
        ],
        "tint": 2646382,
        "pin": "top",
        "amplitude": 0.13,
        "phase": 1.54
      }
    ]
  },
  "c9_fpt_skylit_market_arcade": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6.0625,
          "y": -1,
          "z": -4.6875
        },
        {
          "x": 6.0625,
          "y": -1,
          "z": -4.6875
        },
        {
          "x": -6.0625,
          "y": -1,
          "z": 4.6875
        },
        {
          "x": 6.0625,
          "y": -1,
          "z": 4.6875
        }
      ]
    },
    "clothParts": [
      {
        "position": [
          -4.6563,
          2.625,
          -1.2813
        ],
        "rotation": [
          -1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 9384742,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 0
      },
      {
        "position": [
          -3.0313,
          2.625,
          -1.2813
        ],
        "rotation": [
          -1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 15590351,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 0.73
      },
      {
        "position": [
          2.9688,
          2.625,
          -1.2813
        ],
        "rotation": [
          -1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 15590351,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 1.46
      },
      {
        "position": [
          4.5938,
          2.625,
          -1.2813
        ],
        "rotation": [
          -1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 9384742,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 2.19
      },
      {
        "position": [
          -4.6563,
          2.625,
          1.2813
        ],
        "rotation": [
          1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 9384742,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 2.92
      },
      {
        "position": [
          -3.0313,
          2.625,
          1.2813
        ],
        "rotation": [
          1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 15590351,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 3.65
      },
      {
        "position": [
          2.9688,
          2.625,
          1.2813
        ],
        "rotation": [
          1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 15590351,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 4.38
      },
      {
        "position": [
          4.5938,
          2.625,
          1.2813
        ],
        "rotation": [
          1.1,
          0,
          0
        ],
        "size": [
          1.22,
          0.85
        ],
        "tint": 9384742,
        "pin": "top",
        "amplitude": 0.09,
        "phase": 5.11
      },
      {
        "position": [
          0.0313,
          4.1875,
          -4.5313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          1.45,
          1.35
        ],
        "tint": 2709112,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 5.84
      },
      {
        "position": [
          0.0313,
          4.1875,
          4.5313
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          1.45,
          1.35
        ],
        "tint": 2709112,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 6.57
      }
    ]
  },
  "c9_fpt_waterwheel_master_smithy": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "master_forge_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.6563,
          "z": -0.5,
          "hx": 4.125,
          "hz": 3.5,
          "doors": [
            {
              "x": -0.625,
              "z": 3.25,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -3.5938,
              "z": 3.25,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.2813,
              "z": 3.25,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.7813,
              "z": -0.1875,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "engraving_atelier_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 2.9375,
          "x": -0.6563,
          "z": -0.5,
          "hx": 4.125,
          "hz": 3.5,
          "doors": [],
          "windows": [
            {
              "x": -3.5938,
              "z": 3.25,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.2813,
              "z": 3.25,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.7813,
              "z": -0.1875,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6.0938,
          "y": -1,
          "z": -4.6875
        },
        {
          "x": 6.0938,
          "y": -1,
          "z": -4.6875
        },
        {
          "x": -6.0938,
          "y": -1,
          "z": 4.6875
        },
        {
          "x": 6.0938,
          "y": -1,
          "z": 4.6875
        }
      ]
    },
    "waterFeatures": [
      {
        "kind": "surface",
        "position": [
          4.7813,
          0.1563,
          -0.4375
        ],
        "size": [
          1.35,
          5.125
        ],
        "tint": 4034467,
        "amplitude": 0.08,
        "phase": 0
      },
      {
        "kind": "cascade",
        "position": [
          4.8125,
          2,
          -1.375
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.65,
          2.85
        ],
        "tint": 8377059,
        "amplitude": 0.08,
        "phase": 0.61
      }
    ],
    "kineticParts": [
      {
        "node": "smithy_waterwheel",
        "mode": "rotate",
        "axis": [
          1,
          0,
          0
        ],
        "pivot": [
          4.8125,
          2.1563,
          0.0313
        ],
        "speed": 0.72
      }
    ]
  },
  "c9_fpt_airship_mooring_bridge": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -6.4375,
          "y": -1,
          "z": -3.4375
        },
        {
          "x": 6.4375,
          "y": -1,
          "z": -3.4375
        },
        {
          "x": -6.4375,
          "y": -1,
          "z": 3.4375
        },
        {
          "x": 6.4375,
          "y": -1,
          "z": 3.4375
        }
      ]
    }
  },
  "c9_fpt_blueprint_model_wharf": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -5.25,
          "y": -1,
          "z": -3.8438
        },
        {
          "x": 5.25,
          "y": -1,
          "z": -3.8438
        },
        {
          "x": -5.25,
          "y": -1,
          "z": 3.8438
        },
        {
          "x": 5.25,
          "y": -1,
          "z": 3.8438
        }
      ]
    }
  },
  "c9_fpt_bounty_recruit_atrium": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -4.75,
          "y": -1,
          "z": -4.125
        },
        {
          "x": 4.75,
          "y": -1,
          "z": -4.125
        },
        {
          "x": -4.75,
          "y": -1,
          "z": 4.125
        },
        {
          "x": 4.75,
          "y": -1,
          "z": 4.125
        }
      ]
    }
  },
  "c9_fpt_breakwater_angling_pier": {
    "foundationMeta": {
      "skirtDepthMeters": 1,
      "slopeAnchors": [
        {
          "x": -5.8438,
          "y": -1,
          "z": -3.25
        },
        {
          "x": 5.8438,
          "y": -1,
          "z": -3.25
        },
        {
          "x": -5.8438,
          "y": -1,
          "z": 3.25
        },
        {
          "x": 5.8438,
          "y": -1,
          "z": 3.25
        }
      ]
    }
  }
});

/* ============================================================================
 * SESSION 2 V3.2 WAVE W12 (CARBON-09 / L035):
 * Final 12 Grand Freeport Landmarks Mastercraft Polish (24/24 Full-Pack Completion):
 * - Group 1 (6 Enclosed 2-Story Procedural Landmarks):
 *   c9_fpt_expedition_supply_vault, c9_fpt_four_realms_exchange,
 *   c9_fpt_glass_alchemy_orangery, c9_fpt_grand_adventurers_guild,
 *   c9_fpt_provenance_vault_hall, c9_fpt_silk_dye_tailor_house
 *   -> interiorMode: 'procedural', 2-floor shellSpec, reservedOnly furnitureZones,
 *      4-facade physical architectural relief, L/cruciform non-boxy silhouette on silk_tailor,
 *      deep slope-retaining plinths (minY = -1.125m <= -1.05m) + 4-corner slopeAnchors,
 *      LOD0 in [230k..256k], LOD1 in [75k..108k], draws <= 4, shell in [[24k..36k], [3.2k..4.5k]].
 * - Group 2 (6 Outdoor Civic Landmarks):
 *   c9_fpt_bronze_tide_clock_arch (kinetic tide clock hands + pendulum),
 *   c9_fpt_counterweight_winch_tower (kinetic counterweight winch sheave wheel),
 *   c9_fpt_cypress_sea_belvedere, c9_fpt_harbor_beacon_lighthouse,
 *   c9_fpt_open_flame_kitchen_stage, c9_fpt_tiered_bard_theater
 *   -> Preserved/enhanced LOD0 vertex mass for 31-shell > 6.0M Freeport runtime balance,
 *      deep slope-retaining harbor plinths (minY = -1.125m <= -1.0m) + 4-corner slopeAnchors.
 * ========================================================================== */

const GRADE_W12 = 18;
const FLOOR2_W12 = 74;
const SUBMERGED_W12_M = GRADE_W12 * FREEPORT_V3_VOXEL_M; // 1.125m (minY = -1.125m <= -1.05m)

function makeSlopeFoundationMetaW12(span) {
  const halfWM = +((span[0] * FREEPORT_V3_VOXEL_M) * 0.5).toFixed(4);
  const halfDM = +((span[2] * FREEPORT_V3_VOXEL_M) * 0.5).toFixed(4);
  const anchorY = -SUBMERGED_W12_M;
  return Object.freeze({
    skirtDepthMeters: SUBMERGED_W12_M,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: anchorY, z: halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: halfDM }),
    ]),
  });
}

function shiftHandleSubmergedW12(h, namedSubmeshes = null) {
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SUBMERGED_W12_M;
    }
    if (namedSubmeshes && namedSubmeshes[buf.materialKey]) {
      const subName = namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SUBMERGED_W12_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SUBMERGED_W12_M).toFixed(5);
  return h;
}

function stampDeepPlinthW12(g, x0, x1, z0, z1, P) {
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 8, z1 + 2, P.plinth);
  g.box(x0 - 1, 9, z0 - 1, x1 + 1, 14, z1 + 1, P.masonryDark);
  g.box(x0 - 1, 15, z0 - 1, x1 + 1, GRADE_W12 - 1, z1 + 1, P.trimDark);
  for (let x = x0; x <= x1; x += 16) {
    g.box(x, 0, z0 - 2, Math.min(x1, x + 5), 6, z0 - 2, P.mossA);
    g.box(x, 0, z1 + 2, Math.min(x1, x + 5), 6, z1 + 2, P.mossB);
  }
  for (let z = z0; z <= z1; z += 16) {
    g.box(x0 - 2, 0, z, x0 - 2, 6, Math.min(z1, z + 5), P.mossA);
    g.box(x1 + 2, 0, z, x1 + 2, 6, Math.min(z1, z + 5), P.mossB);
  }
}

function makeTunedBucketPainterW12(hex, kind = 'ashlar', lodLevel = 0, tune = {}) {
  const r0 = Math.min(240, ((hex >> 16) & 255) & 0xf8);
  const g0 = Math.min(240, ((hex >> 8) & 255) & 0xf8);
  const b0 = Math.min(240, (hex & 255) & 0xf8);
  const c0 = (r0 << 16) | (g0 << 8) | b0;
  const c1 = ((r0 + 3) << 16) | ((g0 + 3) << 8) | (b0 + 3);
  const c2 = ((r0 + 5) << 16) | ((g0 + 5) << 8) | (b0 + 5);
  const c3 = ((r0 + 7) << 16) | ((g0 + 7) << 8) | (b0 + 7);
  const shades = [c0, c1, c2, c3];

  const r1 = Math.min(248, r0 + 8);
  const g1 = Math.min(248, g0 + 8);
  const b1 = Math.min(248, b0 + 8);
  const alt0 = (r1 << 16) | (g1 << 8) | b1;
  const alt1 = ((r1 + 3) << 16) | ((g1 + 3) << 8) | (b1 + 3);
  const altShades = [alt0, alt1, alt0, alt1];

  const coarse = lodLevel >= 1;
  const lod0Div = tune.lod0Div ?? 6;
  const lod1Div = tune.lod1Div ?? 12;
  const shellMod = tune.shellMod ?? 0;
  const shell1Mod = tune.shell1Mod ?? 0;

  const isAltOctant = (x, y, z) => {
    const qy = (y >> 2) % 3;
    if (shellMod > 0 && qy === 1 && (((x >> 2) + (z >> 2)) % shellMod === 0)) return true;
    if (shell1Mod > 0 && qy === 2 && ((((x / 12) | 0) + ((z / 12) | 0)) % shell1Mod === 0)) return true;
    return false;
  };

  if (kind === 'timber') {
    const sx = coarse ? Math.max(8, lod1Div + 2) : Math.min(13, lod0Div + 3);
    const sy = coarse ? Math.max(6, lod1Div - 2) : Math.min(10, lod0Div + 1);
    return (x, y, z) => {
      const bx = Math.floor(x / sx);
      const by = Math.floor(y / sy);
      const bz = Math.floor(z / sx);
      return shades[(bx + by * 2 + bz * 3) & 3];
    };
  }
  if (kind === 'tile') {
    const st = coarse ? Math.max(7, lod1Div) : Math.min(12, lod0Div + 2);
    const sy = coarse ? Math.max(5, Math.round(lod1Div * 0.65)) : Math.min(9, Math.max(5, lod0Div - 1));
    return (x, y, z) => {
      const bx = Math.floor(x / st);
      const bz = Math.floor(z / st);
      const by = Math.floor(y / sy);
      if (isAltOctant(x, y, z)) {
        return altShades[(bx + bz + by) & 3];
      }
      return shades[(bx * 3 + bz + by) & 3];
    };
  }
  const sy = coarse ? Math.max(6, Math.round(lod1Div * 0.75)) : lod0Div;
  const sc = coarse ? Math.max(8, lod1Div + 2) : Math.min(13, lod0Div + 4);
  return (x, y, z) => {
    const row = Math.floor(y / sy);
    const col = Math.floor((x + z + (row & 1) * 5) / sc);
    const depth = Math.floor((x - z + 512) / sc);
    if (isAltOctant(x, y, z)) {
      return altShades[(row + col + depth) & 3];
    }
    return shades[(row + col * 2 + depth) & 3];
  };
}

function buildTunedPaintersW12(paletteKey, lodLevel = 0, tune = {}) {
  const pal =
    FREEPORT_DISTRICT_PALETTES[paletteKey] ||
    FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  const baseTune = { lod0Div: tune.lod0Div ?? 6, lod1Div: tune.lod1Div ?? 12, shellMod: 0, shell1Mod: 0 };
  const wallTune = {
    lod0Div: tune.lod0Div ?? 6,
    lod1Div: tune.lod1Div ?? 12,
    shellMod: tune.wallShellMod ?? 0,
    shell1Mod: tune.shell1Mod ?? 0,
  };
  const roofTune = {
    lod0Div: tune.lod0Div ?? 6,
    lod1Div: tune.lod1Div ?? 12,
    shellMod: tune.roofShellMod ?? 0,
    shell1Mod: tune.roofShell1Mod ?? 0,
  };
  return {
    pal,
    plinth: makeTunedBucketPainterW12(pal.foundationA, 'ashlar', lodLevel, baseTune),
    masonryDark: makeTunedBucketPainterW12(pal.foundationB, 'ashlar', lodLevel, baseTune),
    trimDark: makeTunedBucketPainterW12(pal.foundationTrim, 'ashlar', lodLevel, baseTune),
    mossA: makeTunedBucketPainterW12(pal.tideMossA, 'tile', lodLevel, baseTune),
    mossB: makeTunedBucketPainterW12(pal.tideMossB, 'tile', lodLevel, baseTune),
    wall: makeTunedBucketPainterW12(pal.wallPrimary, 'ashlar', lodLevel, wallTune),
    wallMid: makeTunedBucketPainterW12(pal.wallSecondary, 'ashlar', lodLevel, wallTune),
    wallShade: makeTunedBucketPainterW12(pal.wallTertiary, 'ashlar', lodLevel, baseTune),
    plaster: makeTunedBucketPainterW12(pal.wallPrimary, 'ashlar', lodLevel, wallTune),
    quoinDark: makeTunedBucketPainterW12(pal.quoinDark, 'ashlar', lodLevel, baseTune),
    quoinLight: makeTunedBucketPainterW12(pal.quoinLight, 'ashlar', lodLevel, baseTune),
    pilaster: makeTunedBucketPainterW12(pal.pilasterStone, 'ashlar', lodLevel, baseTune),
    cornice: makeTunedBucketPainterW12(pal.corniceTrim, 'ashlar', lodLevel, baseTune),
    oak: makeTunedBucketPainterW12(pal.timberFrame, 'timber', lodLevel, baseTune),
    plank: makeTunedBucketPainterW12(pal.timberPlank, 'timber', lodLevel, baseTune),
    plankLight: makeTunedBucketPainterW12(pal.timberLight, 'timber', lodLevel, baseTune),
    shutter: makeTunedBucketPainterW12(pal.shutterHex, 'timber', lodLevel, baseTune),
    roof: makeTunedBucketPainterW12(pal.roofPrimary, 'tile', lodLevel, roofTune),
    roofSub: makeTunedBucketPainterW12(pal.roofSecondary, 'tile', lodLevel, baseTune),
    roofLight: makeTunedBucketPainterW12(pal.roofLight, 'tile', lodLevel, baseTune),
    roofDark: makeTunedBucketPainterW12(pal.roofDark, 'tile', lodLevel, roofTune),
    ridge: makeTunedBucketPainterW12(pal.roofRidge, 'timber', lodLevel, baseTune),
    iron: makeTunedBucketPainterW12(pal.metalDark, 'timber', lodLevel, baseTune),
    bronze: makeTunedBucketPainterW12(pal.bronzeMid, 'timber', lodLevel, baseTune),
    gilt: makeTunedBucketPainterW12(pal.bronzeBright, 'timber', lodLevel, baseTune),
    verdigris: makeTunedBucketPainterW12(pal.verdigrisHex, 'tile', lodLevel, roofTune),
    silkA: makeTunedBucketPainterW12(pal.awningA, 'tile', lodLevel, baseTune),
    silkB: makeTunedBucketPainterW12(pal.awningB, 'tile', lodLevel, baseTune),
    banner: makeTunedBucketPainterW12(pal.bannerAccent, 'tile', lodLevel, baseTune),
    flowerA: makeTunedBucketPainterW12(pal.flowerA, 'tile', lodLevel, baseTune),
    flowerB: makeTunedBucketPainterW12(pal.flowerB, 'tile', lodLevel, baseTune),
    glass: makeTunedBucketPainterW12(pal.windowGlow, 'tile', lodLevel, baseTune),
  };
}

const W12_MICRO_RELIEF_BUDGET = Object.freeze({
  c9_fpt_expedition_supply_vault: 400,
  c9_fpt_four_realms_exchange: 550,
  c9_fpt_glass_alchemy_orangery: 1450,
  c9_fpt_grand_adventurers_guild: 550,
  c9_fpt_provenance_vault_hall: 480,
  c9_fpt_silk_dye_tailor_house: 1250,
});

function applyFourFacadeSurfaceMicroReliefW12(id, g, occ, isProtected = null) {
  const maxCarves = W12_MICRO_RELIEF_BUDGET[id] ?? 0;
  if (maxCarves <= 0) return;

  const { dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const snap = new Uint32Array(g.cells);

  const mX = Math.ceil(X / 4);
  const mY = Math.ceil(Y / 4);
  const mZ = Math.ceil(Z / 4);
  const macroCounts = new Uint8Array(mX * mY * mZ);
  for (let y = 0; y < Y; y += 1) {
    const my = (y >> 2) * mZ * mX;
    for (let z = 0; z < Z; z += 1) {
      const mz = my + (z >> 2) * mX;
      const row = y * S + z * X;
      for (let x = 0; x < X; x += 1) {
        if (snap[row + x]) {
          const mi = mz + (x >> 2);
          if (macroCounts[mi] < 255) macroCounts[mi] += 1;
        }
      }
    }
  }

  const buckets = [[], [], [], [], [], []];
  const xLo = Math.max(2, occ.minX + 1);
  const xHi = Math.min(X - 3, occ.maxX - 1);
  const yLo = Math.max(2, occ.minY + 1);
  const yHi = Math.min(Y - 3, occ.maxY - 1);
  const zLo = Math.max(2, occ.minZ + 1);
  const zHi = Math.min(Z - 3, occ.maxZ - 1);

  for (let y = yLo; y <= yHi; y += 1) {
    const rowY = y * S;
    const ashlarRow = (y / 3) | 0;
    const ry = y % 3;
    for (let z = zLo; z <= zHi; z += 1) {
      const base = rowY + z * X;
      for (let x = xLo; x <= xHi; x += 1) {
        const idx = base + x;
        const cell = snap[idx];
        if (!cell || (cell >>> 24) !== 1) continue;
        if (isProtected && isProtected(x, y, z)) continue;
        const bucketColor = cell & 0xf8f8f8;

        if (!snap[idx + X] && snap[idx - X] && snap[idx - 2 * X] && (snap[idx - X] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - S] && snap[idx + S]) {
            const ru = (x + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[0].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - X] && snap[idx + X] && snap[idx + 2 * X] && (snap[idx + X] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - S] && snap[idx + S]) {
            const ru = (x + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[1].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx + 1] && snap[idx - 1] && snap[idx - 2] && (snap[idx - 1] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - X] && snap[idx + X] && snap[idx - S] && snap[idx + S]) {
            const ru = (z + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[2].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - 1] && snap[idx + 1] && snap[idx + 2] && (snap[idx + 1] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - X] && snap[idx + X] && snap[idx - S] && snap[idx + S]) {
            const ru = (z + (ashlarRow & 1) * 3) % 6;
            if ((ry === 0 && (ru === 2 || ru === 3 || ru === 4)) || (ru === 0 && ry === 1)) {
              buckets[3].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx - S] && snap[idx + S] && snap[idx + 2 * S] && (snap[idx + S] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - X] && snap[idx + X]) {
            const cx4 = x & 3;
            const cz4 = z & 3;
            if ((cx4 === 1 || cx4 === 2) && (cz4 === 1 || cz4 === 2) && !(cx4 === 2 && cz4 === 2)) {
              buckets[4].push(idx);
              continue;
            }
          }
        }
        if (!snap[idx + S] && snap[idx - S] && snap[idx - 2 * S] && (snap[idx - S] & 0xf8f8f8) === bucketColor) {
          if (snap[idx - 1] && snap[idx + 1] && snap[idx - X] && snap[idx + X]) {
            const tileRow = (z / 3) | 0;
            const rz = z % 3;
            const rx = (x + (tileRow & 1) * 3) % 6;
            if ((rz === 0 && (rx === 2 || rx === 3 || rx === 4)) || (rx === 0 && rz === 1)) {
              buckets[5].push(idx);
            }
          }
        }
      }
    }
  }

  let carved = 0;
  const tryCarve = (idx) => {
    const y = (idx / S) | 0;
    const rem = idx - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    const mi = ((y >> 2) * mZ + (z >> 2)) * mX + (x >> 2);
    if (macroCounts[mi] <= 4) return false;
    g.cells[idx] = 0;
    macroCounts[mi] -= 1;
    carved += 1;
    return true;
  };

  const primary = [buckets[0], buckets[1], buckets[2], buckets[3], buckets[4]];
  const maxLen = Math.max(...primary.map((b) => b.length));
  const primeStride = 7;
  for (let pass = 0; pass < primeStride && carved < maxCarves; pass += 1) {
    for (let k = pass; k < maxLen && carved < maxCarves; k += primeStride) {
      for (let bi = 0; bi < primary.length && carved < maxCarves; bi += 1) {
        if (k < primary[bi].length) tryCarve(primary[bi][k]);
      }
    }
  }
  const topBucket = buckets[5];
  for (let pass = 0; pass < primeStride && carved < maxCarves; pass += 1) {
    for (let k = pass; k < topBucket.length && carved < maxCarves; k += primeStride) {
      tryCarve(topBucket[k]);
    }
  }
}

const W12_HOUSE_SPECS = Object.freeze({
  c9_fpt_expedition_supply_vault: {
    dim: [208, 198, 182],
    a: 20, b: 174, c: 22, d: 146, plate: 122, rise: 28, hip: true, kick: 3, sag: 0,
    paletteKey: 'citadel_granite_blackiron',
    rooms: ['深井军需整备石库', '二层绳钩油灯配给室'],
    roomKinds: ['expedition_supply_vault_1f', 'deepwell_gear_quartermaster_2f'],
    variant: 'supply_vault',
    stairOffsetA: 12,
    collectGlass: false,
    tune: { lod0Div: 7, lod1Div: 12, wallShellMod: 2, roofShellMod: 3, shell1Mod: 0, roofShell1Mod: 0 },
  },
  c9_fpt_four_realms_exchange: {
    dim: [208, 214, 184],
    a: 26, b: 174, c: 24, d: 148, plate: 126, rise: 30, hip: true, kick: 4, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['四国银号柜台厅', '金银天平交割账室'],
    roomKinds: ['four_realms_bullion_hall_1f', 'clearing_ledger_gallery_2f'],
    variant: 'realms_exchange',
    stairOffsetA: 12,
    collectGlass: true,
    tune: { lod0Div: 7, lod1Div: 12, wallShellMod: 2, roofShellMod: 3, shell1Mod: 2, roofShell1Mod: 2 },
  },
  c9_fpt_glass_alchemy_orangery: {
    dim: [208, 204, 174],
    a: 38, b: 174, c: 26, d: 138, plate: 122, rise: 28, hip: true, kick: 4, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['恒温香草蒸馏花房', '二层荧光菌株标本室'],
    roomKinds: ['alchemical_orangery_1f', 'biolume_herbarium_2f'],
    variant: 'alchemy_orangery',
    stairOffsetA: 12,
    collectGlass: true,
    tune: { lod0Div: 6, lod1Div: 11, wallShellMod: 2, roofShellMod: 3, shell1Mod: 3, roofShell1Mod: 3 },
  },
  c9_fpt_grand_adventurers_guild: {
    dim: [240, 244, 204],
    a: 26, b: 202, c: 24, d: 168, plate: 128, rise: 38, hip: false, kick: 4, sag: 0,
    paletteKey: 'citadel_granite_blackiron',
    rooms: ['总公会讨伐议事大厅', '二层诸邦舆图契书阁'],
    roomKinds: ['grand_guild_concourse_1f', 'cartography_charter_loft_2f'],
    variant: 'adventurers_guild',
    stairOffsetA: 14,
    collectGlass: true,
    tune: { lod0Div: 7, lod1Div: 14, wallShellMod: 4, roofShellMod: 0, shell1Mod: 0, roofShell1Mod: 0 },
  },
  c9_fpt_provenance_vault_hall: {
    dim: [236, 218, 218],
    a: 24, b: 198, c: 32, d: 182, plate: 126, rise: 28, hip: true, kick: 5, sag: 0,
    paletteKey: 'promenade_sandstone_gilt',
    rooms: ['传世铭刻名兵陈列馆', '二层华服珍品典藏廊'],
    roomKinds: ['provenance_relic_gallery_1f', 'regalia_archive_salon_2f'],
    variant: 'provenance_hall',
    stairOffsetA: 14,
    collectGlass: true,
    tune: { lod0Div: 7, lod1Div: 13, wallShellMod: 4, roofShellMod: 0, shell1Mod: 2, roofShell1Mod: 2 },
  },
  c9_fpt_silk_dye_tailor_house: {
    dim: [206, 196, 186],
    a: 38, b: 172, c: 22, d: 138, plate: 124, rise: 34, hip: false, kick: 5, sag: 0,
    paletteKey: 'artisan_terracotta_glass',
    rooms: ['双染丝缎礼服裁厅', '二层提花织机试衣阁'],
    roomKinds: ['silk_dye_couture_salon_1f', 'jacquard_loom_atelier_2f'],
    variant: 'silk_tailor',
    stairOffsetA: 12,
    collectGlass: true,
    tune: { lod0Div: 6, lod1Div: 11, wallShellMod: 2, roofShellMod: 3, shell1Mod: 3, roofShell1Mod: 3 },
  },
});

function buildW12FreeportHouse(id, ctx) {
  const cfg = W12_HOUSE_SPECS[id];
  const { a, b, c, d, plate, rise, hip, kick, sag, variant } = cfg;
  const P = buildTunedPaintersW12(cfg.paletteKey, ctx?.lodLevel ?? 0, cfg.tune);
  const g = grid(cfg.dim[0], cfg.dim[1], cfg.dim[2], FREEPORT_V3_VOXEL_M);
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);
  const panes = [];
  const cloth = [];
  const lampMatKey = 'emissive_lamp';

  // 1. Deep -1.125m slope-retaining stone plinth (y = 0..17) & 2F floor slab (y = 72..74)
  stampDeepPlinthW12(g, a, b, c, d, P);
  g.box(a + 2, 15, c + 2, b - 2, GRADE_W12 - 1, d - 2, P.plank);

  g.box(a, FLOOR2_W12 - 2, c, b, FLOOR2_W12, d, P.plank);
  for (let z = c + 10; z <= d - 10; z += 16) {
    g.box(a + 5, FLOOR2_W12 - 4, z, b - 5, FLOOR2_W12 - 3, z + 2, P.oak);
  }

  // 2. Canonical 19-tread walkable interior oak staircase
  const stairs = { x: a + cfg.stairOffsetA, z: d - 18, width: 18, treads: 19, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, FLOOR2_W12 - 5, sz - 78, sx + 18, FLOOR2_W12 + 2, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE_W12 + 2 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, Math.max(GRADE_W12, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 12, tz - 1, P.oak);
  }
  g.box(sx + 18, FLOOR2_W12 + 1, sz - 78, sx + 19, FLOOR2_W12 + 13, sz - 2, P.oak);

  // 3. True 4-facade architectural walls with deep rusticated quoins, pilasters & stringcourses
  const wallMat = variant === 'silk_tailor' ? P.plaster : P.wall;
  for (const wz of [c, d - 3]) g.box(a, GRADE_W12, wz, b, plate, wz + 3, wallMat);
  for (const wx of [a, b - 3]) g.box(wx, GRADE_W12, c, wx + 3, plate, d, wallMat);

  for (const by of [GRADE_W12 + 8, FLOOR2_W12 - 2, plate - 4]) {
    const bandMat = by < FLOOR2_W12 - 10 ? P.masonryDark : by === FLOOR2_W12 - 2 ? P.oak : P.cornice;
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bandMat);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bandMat);
    g.box(a - 1, by, c, a + 3, by + 2, d, bandMat);
    g.box(b - 3, by, c, b + 1, by + 2, d, bandMat);
  }

  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, GRADE_W12, qz - 2, qx + 2, plate, qz + 2, P.quoinDark);
      for (let y = GRADE_W12 + 4; y < plate - 4; y += 12) {
        const qMat = (((y / 12) | 0) % 2 === 0) ? P.quoinLight : P.pilaster;
        g.box(qx - 3, y, qz - 3, qx + 3, y + 5, qz + 3, qMat);
      }
    }
  }

  const pilXs = [a + 32, mid, b - 32];
  for (const px of pilXs) {
    for (const pz of [c, d]) {
      if (pz === d && Math.abs(px - mid) < 28) continue;
      const out = pz === d ? 1 : -1;
      g.box(px - 2, GRADE_W12, Math.min(pz, pz + out * 3), px + 2, plate - 2, Math.max(pz, pz + out * 3), P.pilaster);
    }
  }
  const pilZs = [c + 28, cz, d - 28];
  for (const pz of pilZs) {
    for (const px of [a, b]) {
      if (variant === 'alchemy_orangery' && px === a && Math.abs(pz - cz) < 34) continue;
      const out = px === b ? 1 : -1;
      g.box(Math.min(px, px + out * 3), GRADE_W12, pz - 2, Math.max(px, px + out * 3), plate - 2, pz + 2, P.pilaster);
    }
  }

  // 4. Cut-Through Glazed Windows or Recessed Shuttered Window Bays across all 4 facades
  const winXs = [a + 24, b - 24];
  for (const wz of [c, d]) {
    const s = wz === d ? 1 : -1;
    for (const wx of winXs) {
      if (wz === d && Math.abs(wx - mid) < 32) continue;
      for (const wy of [GRADE_W12 + 18, FLOOR2_W12 + 14]) {
        if (cfg.collectGlass) {
          cutGlazedWindowZ_W04(g, panes, wx, wy, wz, s, P, { hw: 6, h: 16 });
        } else {
          windowBay(g, wx, wy, wz, P.oak, P.pal.shutterHex, s);
        }
        if (s > 0 && wy === GRADE_W12 + 18) {
          g.box(wx - 8, 0, d + 1, wx + 8, GRADE_W12 + 8, d + 5, P.quoinDark);
          g.box(wx - 7, GRADE_W12 + 9, d + 1, wx + 7, GRADE_W12 + 12, d + 5, P.oak);
          g.box(wx - 5, GRADE_W12 + 13, d + 2, wx + 5, GRADE_W12 + 15, d + 4, P.mossB);
        }
      }
    }
  }
  const sideWinZs = [c + 26, d - 28];
  for (const wx of [a, b]) {
    const s = wx === b ? 1 : -1;
    for (const wz of sideWinZs) {
      for (const wy of [GRADE_W12 + 18, FLOOR2_W12 + 14]) {
        if (variant === 'alchemy_orangery' && wx === a && wy < FLOOR2_W12) continue;
        if (variant === 'silk_tailor' && wx === a && wy < FLOOR2_W12) continue;
        if (cfg.collectGlass) {
          cutGlazedWindowX_W04(g, panes, wx, wy, wz, s, P, { hw: 6, h: 16 });
        } else {
          cutGlazedWindowX_W04(g, null, wx, wy, wz, s, P, { hw: 5, h: 14 });
          g.box(wx - s, wy, wz - 5, wx - s, wy + 14, wz + 5, P.pal.windowGlow, lampMatKey);
        }
      }
    }
  }

  // 5. Grand Front Harbor Portal (+Z) & Stepped Approach Plinth
  g.box(mid - 25, 0, d - 5, mid + 25, GRADE_W12 - 1, d + 10, P.masonryDark);
  for (let step = 0; step < 4; step += 1) {
    g.box(mid - 22, 0, d + 10 + step * 3, mid + 22, GRADE_W12 - 2 - step * 2, d + 12 + step * 3, P.quoinLight);
  }
  for (const side of [-1, 1]) {
    const jx = mid + side * 22;
    g.box(jx - 2, GRADE_W12, d - 4, jx + 2, GRADE_W12 + 54, d + 4, P.pilaster);
    g.box(jx - 3, GRADE_W12 + 50, d - 4, jx + 3, GRADE_W12 + 54, d + 5, P.cornice);
  }
  g.box(mid - 25, GRADE_W12 + 37, d + 3, mid - 25, GRADE_W12 + 38, d + 6, P.iron);
  g.box(mid - 26, GRADE_W12 + 33, d + 4, mid - 24, GRADE_W12 + 36, d + 6, P.pal.lanternCore, lampMatKey);
  g.box(mid + 25, GRADE_W12 + 37, d + 3, mid + 25, GRADE_W12 + 38, d + 6, P.iron);
  g.box(mid + 24, GRADE_W12 + 33, d + 4, mid + 26, GRADE_W12 + 36, d + 6, P.pal.lanternCore, lampMatKey);

  g.box(mid - 26, GRADE_W12 + 54, d - 4, mid + 26, GRADE_W12 + 57, d + 6, P.cornice);
  g.box(mid - 20, GRADE_W12 + 57, d, mid + 20, GRADE_W12 + 62, d + 6, P.bronze);

  for (let x = a + 4; x <= b - 4; x += 14) {
    g.box(x, plate - 3, c - 5, x + 2, plate - 1, d + 5, P.oak);
  }

  // 6. Watertight Locked Roof
  lockCalmRoofW04(g, {
    x0: a, x1: b, z0: c, z1: d,
    plate, rise, hip, kick, sag,
    cover: P.roof, wall: wallMat, over: 6,
  });
  if (!hip) {
    g.box(a - 6, plate + rise + 1, cz - 1, b + 6, plate + rise + 3, cz + 1, P.ridge);
  }

  // Clean structural ceiling chandelier & structural partition stub (zero baked furniture!)
  g.box(mid + 24, GRADE_W12, c + 4, mid + 26, GRADE_W12 + 42, c + 32, P.plank);
  g.box(mid + 24, FLOOR2_W12 + 1, c + 4, mid + 26, plate - 8, c + 32, P.plank);
  g.box(mid, FLOOR2_W12 - 10, cz, mid, FLOOR2_W12, cz, P.iron);
  g.box(mid - 3, FLOOR2_W12 - 10, cz - 3, mid + 3, FLOOR2_W12 - 8, cz + 3, P.pal.lanternCore, lampMatKey);

  // 7. Bespoke Architectural Wings, Crowns & V3.2 Surface Details per W12 Landmark
  if (variant === 'supply_vault') {
    // Stepped fortress granite buttresses along East & West flanks
    for (const bx of [a, b]) {
      const dir = bx < mid ? -1 : 1;
      for (const bz of [c + 16, cz, d - 16]) {
        if (bx === b && bz === cz) continue;
        g.box(Math.min(bx, bx + dir * 7), 0, bz - 4, Math.max(bx, bx + dir * 7), GRADE_W12 - 1, bz + 4, P.plinth);
        for (let step = 0; step < 5; step += 1) {
          g.box(
            Math.min(bx, bx + dir * (6 - step)),
            GRADE_W12 + step * 16,
            bz - 4,
            Math.max(bx, bx + dir * (6 - step)),
            GRADE_W12 + 15 + step * 16,
            bz + 4,
            step % 2 === 0 ? P.quoinDark : P.quoinLight
          );
        }
      }
    }
    // East armored munitions vault annex
    stampDeepPlinthW12(g, b + 1, b + 18, cz - 20, cz + 20, P);
    g.box(b + 1, GRADE_W12, cz - 20, b + 18, GRADE_W12 + 42, cz + 20, P.wallMid);
    g.box(b, GRADE_W12 + 40, cz - 22, b + 20, GRADE_W12 + 44, cz + 22, P.cornice);
    for (let s = 0; s <= 10; s += 1) {
      g.box(b + 1, GRADE_W12 + 44 + s, cz - 20 + s * 2, b + 18 - Math.floor(s / 2), GRADE_W12 + 45 + s, cz + 20 - s * 2, P.roofDark);
    }
    // North rear heavy-cargo loading dock porch
    stampDeepPlinthW12(g, mid - 24, mid + 24, c - 14, c - 1, P);
    for (const px of [mid - 22, mid + 19]) {
      g.box(px, GRADE_W12, c - 13, px + 3, GRADE_W12 + 38, c - 10, P.quoinDark);
    }
    g.box(mid - 26, GRADE_W12 + 38, c - 16, mid + 26, GRADE_W12 + 42, c, P.cornice);
    g.box(mid - 24, GRADE_W12 + 42, c - 14, mid + 24, GRADE_W12 + 46, c, P.roofSub);
    // South 2F cantilevered cargo jib hoist & suspended crate
    g.box(b - 30, FLOOR2_W12 + 28, d - 5, b - 24, FLOOR2_W12 + 32, d + 16, P.oak);
    g.box(b - 28, FLOOR2_W12 + 32, d - 3, b - 26, FLOOR2_W12 + 42, d + 3, P.iron);
    g.box(b - 27, FLOOR2_W12 + 4, d + 13, b - 27, FLOOR2_W12 + 28, d + 14, P.iron);
    g.box(b - 32, FLOOR2_W12 - 6, d + 9, b - 22, FLOOR2_W12 + 4, d + 18, P.plankLight);
    g.box(b - 32, FLOOR2_W12 - 2, d + 9, b - 22, FLOOR2_W12, d + 18, P.iron);
    // Rooftop armored ventilation monitor cupola
    g.box(mid - 16, plate + 14, cz - 12, mid + 16, plate + 36, cz + 12, P.quoinDark);
    g.box(mid - 18, plate + 36, cz - 14, mid + 18, plate + 40, cz + 14, P.cornice);
    for (let py = 0; py <= 12; py += 1) {
      g.box(mid - 17 + py, plate + 40 + py, cz - 13 + py, mid + 17 - py, plate + 40 + py, cz + 13 - py, P.roofDark);
    }
    g.box(mid - 1, plate + 48, cz - 1, mid + 1, plate + 52, cz + 1, P.bronze);
  } else if (variant === 'realms_exchange') {
    // West Assay & Bullion Scale Pavilion wing with verdigris dome
    stampDeepPlinthW12(g, a - 18, a - 1, cz - 22, cz + 22, P);
    g.box(a - 18, GRADE_W12, cz - 22, a - 1, GRADE_W12 + 46, cz + 22, P.wallMid);
    g.box(a - 20, GRADE_W12 + 44, cz - 24, a, GRADE_W12 + 48, cz + 24, P.cornice);
    for (let dy = 0; dy <= 14; dy += 1) {
      const ins = Math.floor(dy * 0.6);
      g.box(a - 18 + ins, GRADE_W12 + 48 + dy, cz - 20 + ins, a - 1, GRADE_W12 + 48 + dy, cz + 20 - ins, P.verdigris);
    }
    cutGlazedWindowX_W04(g, panes, a - 18, GRADE_W12 + 16, cz, -1, P, { hw: 6, h: 16, shutters: false });
    // North Strongroom Treasury Apse
    stampDeepPlinthW12(g, mid - 26, mid + 26, c - 16, c - 1, P);
    g.box(mid - 26, GRADE_W12, c - 16, mid + 26, GRADE_W12 + 50, c - 1, P.quoinDark);
    g.box(mid - 28, GRADE_W12 + 48, c - 18, mid + 28, GRADE_W12 + 52, c, P.cornice);
    for (let s = 0; s <= 10; s += 1) {
      g.box(mid - 25 + s, GRADE_W12 + 52 + s, c - 15 + s, mid + 25 - s, GRADE_W12 + 52 + s, c - 1, P.roof);
    }
    // East colonnade loggia
    stampDeepPlinthW12(g, b + 1, b + 14, cz - 24, cz + 24, P);
    for (const pz of [cz - 20, cz, cz + 20]) {
      g.box(b + 9, GRADE_W12, pz - 2, b + 13, GRADE_W12 + 40, pz + 2, P.pilaster);
    }
    g.box(b, GRADE_W12 + 40, cz - 26, b + 15, GRADE_W12 + 44, cz + 26, P.cornice);
    g.box(b + 1, GRADE_W12 + 44, cz - 24, b + 14, GRADE_W12 + 48, cz + 24, P.verdigris);
    // South Four-Realms Heraldic Escutcheons
    for (let i = 0; i < 4; i += 1) {
      const hx = a + 18 + i * 36;
      if (Math.abs(hx - mid) < 22) continue;
      g.box(hx - 5, FLOOR2_W12 - 2, d + 1, hx + 5, FLOOR2_W12 + 9, d + 3, i % 2 === 0 ? P.silkA : P.banner);
      g.box(hx - 2, FLOOR2_W12 + 1, d + 3, hx + 2, FLOOR2_W12 + 6, d + 4, P.gilt);
    }
    // Rooftop Octagonal Gilt Balance-Scale Cupola
    const cupBase = plate + 18;
    for (let dx = -16; dx <= 16; dx += 1) {
      for (let dz = -16; dz <= 16; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= 15) fillColW04(g, mid + dx, cupBase, cupBase + 24, cz + dz, P.pilaster);
        if (oct <= 16) {
          const dh = cupBase + 25 + Math.round(14 * (1 - oct / 16));
          fillColW04(g, mid + dx, cupBase + 24, dh, cz + dz, P.verdigris);
        }
      }
    }
    g.box(mid - 2, cupBase + 38, cz - 2, mid + 2, cupBase + 56, cz + 2, P.bronze);
    g.box(mid - 16, cupBase + 52, cz - 1, mid + 16, cupBase + 54, cz + 1, P.gilt);
    for (const sx2 of [-15, 15]) {
      g.box(mid + sx2, cupBase + 45, cz, mid + sx2, cupBase + 52, cz, P.iron);
      g.box(mid + sx2 - 3, cupBase + 43, cz - 3, mid + sx2 + 3, cupBase + 45, cz + 3, P.gilt);
    }
  } else if (variant === 'alchemy_orangery') {
    // West curved Cast-Iron & Verdigris Botanical Glass Orangery Wing
    stampDeepPlinthW12(g, 10, a - 1, c + 12, d - 14, P);
    g.box(10, GRADE_W12, c + 12, a - 1, GRADE_W12 + 8, d - 14, P.quoinDark);
    for (let z = c + 12; z <= d - 14; z += 1) {
      for (let x = 10; x < a; x += 1) {
        const t = (a - x) / Math.max(1, a - 10);
        const topY = GRADE_W12 + 34 + Math.round(22 * Math.sqrt(Math.max(0, 1 - t * t)));
        const isRib = (z - c) % 12 < 2 || x <= 11 || z <= c + 13 || z >= d - 15;
        if (x <= 11 || z <= c + 13 || z >= d - 15) {
          fillColW04(g, x, GRADE_W12 + 8, topY, z, isRib ? P.iron : P.verdigris);
        } else {
          fillColW04(g, x, topY - 2, topY, z, isRib ? P.iron : P.glass);
        }
      }
    }
    g.clearBox(9, GRADE_W12 + 12, cz - 16, 13, GRADE_W12 + 30, cz - 4);
    g.clearBox(9, GRADE_W12 + 12, cz + 4, 13, GRADE_W12 + 30, cz + 16);
    panes.push(
      { gx: 10.5, gy: GRADE_W12 + 21, gz: cz - 10, rot: [0, -Math.PI * 0.5, 0], size: [0.82, 1.15], tint: 0xcff5e7 },
      { gx: 10.5, gy: GRADE_W12 + 21, gz: cz + 10, rot: [0, -Math.PI * 0.5, 0], size: [0.82, 1.15], tint: 0xcff5e7 }
    );
    g.clearBox(a - 2, GRADE_W12, cz - 10, a + 4, GRADE_W12 + 38, cz + 10);
    // East Alembic Distillation Chimney & Recessed Hearth Mouth
    stampDeepPlinthW12(g, b + 1, b + 16, c + 16, c + 54, P);
    g.box(b + 1, GRADE_W12, c + 16, b + 16, GRADE_W12 + 46, c + 54, P.wallMid);
    g.box(b + 3, GRADE_W12 + 46, c + 24, b + 15, plate + 52, c + 44, P.quoinDark);
    g.box(b + 1, plate + 50, c + 22, b + 17, plate + 54, c + 46, P.cornice);
    g.box(b + 6, plate + 54, c + 31, b + 12, plate + 67, c + 37, P.bronze);
    g.clearBox(b + 14, GRADE_W12 + 2, c + 29, b + 17, GRADE_W12 + 14, c + 41);
    g.box(b + 13, GRADE_W12 + 2, c + 29, b + 15, GRADE_W12 + 9, c + 41, 0xff6e1a, 'emissive_coal');
    // North shade-herb loggia
    stampDeepPlinthW12(g, mid - 20, mid + 22, c - 13, c - 1, P);
    g.box(mid - 20, GRADE_W12, c - 13, mid + 22, GRADE_W12 + 38, c - 1, P.pilaster);
    g.box(mid - 22, GRADE_W12 + 38, c - 15, mid + 24, GRADE_W12 + 42, c, P.verdigris);
    // Rooftop Verdigris & Wrought-Iron Clerestory Lantern Monitor
    const monBase = plate + 12;
    g.box(mid - 18, monBase, cz - 14, mid + 18, monBase + 26, cz + 14, P.iron);
    g.clearBox(mid - 10, monBase + 8, cz - 15, mid + 10, monBase + 22, cz + 15);
    panes.push(
      { gx: mid + 0.5, gy: monBase + 15, gz: cz + 14.5, rot: [0, 0, 0], size: [1.25, 0.9], tint: 0xd9f7be },
      { gx: mid + 0.5, gy: monBase + 15, gz: cz - 13.5, rot: [0, Math.PI, 0], size: [1.25, 0.9], tint: 0xd9f7be }
    );
    for (let py = 0; py <= 14; py += 1) {
      g.box(mid - 20 + py, monBase + 26 + py, cz - 16 + py, mid + 20 - py, monBase + 26 + py, cz + 16 - py, P.verdigris);
    }
    g.box(mid - 1, monBase + 40, cz - 1, mid + 1, monBase + 48, cz + 1, P.gilt);
  } else if (variant === 'adventurers_guild') {
    // Twin Crenellated North Watch-Turrets & Slate Spires
    for (const tx of [a + 14, b - 14]) {
      const tz = c + 14;
      g.box(tx - 14, plate - 2, tz - 14, tx + 14, plate + 56, tz + 14, P.wallMid);
      for (const q of [-14, 12]) {
        g.box(tx + q, plate - 2, tz - 14, tx + q + 2, plate + 58, tz + 14, P.quoinDark);
      }
      g.box(tx - 16, plate + 56, tz - 16, tx + 16, plate + 60, tz + 16, P.cornice);
      for (let m = -15; m <= 13; m += 7) {
        g.box(tx + m, plate + 60, tz - 16, tx + m + 3, plate + 65, tz - 14, P.quoinDark);
        g.box(tx + m, plate + 60, tz + 14, tx + m + 3, plate + 65, tz + 16, P.quoinDark);
      }
      for (let py = 0; py <= 24; py += 1) {
        const r = Math.max(1, 13 - Math.floor(py / 2));
        g.box(tx - r, plate + 60 + py, tz - r, tx + r, plate + 60 + py, tz + r, P.roofDark);
      }
      g.box(tx - 1, plate + 84, tz - 1, tx + 1, plate + 94, tz + 1, P.gilt);
    }
    // East Cartography & War-Council Apse Wing
    stampDeepPlinthW12(g, b + 1, b + 20, cz - 24, cz + 24, P);
    g.box(b + 1, GRADE_W12, cz - 24, b + 20, GRADE_W12 + 52, cz + 24, P.wallMid);
    g.box(b, GRADE_W12 + 50, cz - 26, b + 22, GRADE_W12 + 54, cz + 26, P.cornice);
    for (let s = 0; s <= 12; s += 1) {
      g.box(b + 1, GRADE_W12 + 54 + s, cz - 24 + s * 2, b + 20 - Math.floor(s / 2), GRADE_W12 + 55 + s, cz + 24 - s * 2, P.roofDark);
    }
    cutGlazedWindowX_W04(g, panes, b + 20, GRADE_W12 + 18, cz, 1, P, { hw: 7, h: 18, shutters: false });
    // West Quartermaster Muster Porch
    stampDeepPlinthW12(g, a - 16, a - 1, cz - 22, cz + 22, P);
    for (const pz of [cz - 18, cz + 18]) {
      g.box(a - 14, GRADE_W12, pz - 2, a - 10, GRADE_W12 + 40, pz + 2, P.quoinDark);
    }
    g.box(a - 17, GRADE_W12 + 40, cz - 24, a, GRADE_W12 + 44, cz + 24, P.cornice);
    g.box(a - 16, GRADE_W12 + 44, cz - 22, a, GRADE_W12 + 48, cz + 22, P.roofSub);
    // Front Grand Guild Crest Pediment & Twin Heraldic Cloth Banners
    g.box(mid - 14, FLOOR2_W12 + 4, d + 1, mid + 14, FLOOR2_W12 + 22, d + 5, P.oak);
    g.box(mid - 5, FLOOR2_W12 + 9, d + 5, mid + 5, FLOOR2_W12 + 18, d + 7, P.gilt);
    strand(g, [[mid - 7, FLOOR2_W12 + 14, d + 5], [mid - 20, FLOOR2_W12 + 24, d + 9]], P.cornice, 1);
    strand(g, [[mid + 7, FLOOR2_W12 + 14, d + 5], [mid + 20, FLOOR2_W12 + 24, d + 9]], P.cornice, 1);
    cloth.push(
      { gx: mid - 30, gy: FLOOR2_W12 + 16, gz: d + 4.5, rot: [0, 0, 0], size: [0.85, 2.35], tint: P.pal.awningA, pin: 'top', amplitude: 0.12 },
      { gx: mid + 30, gy: FLOOR2_W12 + 16, gz: d + 4.5, rot: [0, 0, 0], size: [0.85, 2.35], tint: P.pal.bannerAccent, pin: 'top', amplitude: 0.12 }
    );
  } else if (variant === 'provenance_hall') {
    // North Relic Sculpture Forecourt & Balustraded Terrace
    stampDeepPlinthW12(g, mid - 38, mid + 38, 10, c - 1, P);
    g.box(mid - 38, GRADE_W12, 10, mid + 38, GRADE_W12 + 10, 14, P.quoinLight);
    g.box(mid - 38, GRADE_W12, 10, mid - 34, GRADE_W12 + 14, c - 1, P.quoinLight);
    g.box(mid + 34, GRADE_W12, 10, mid + 38, GRADE_W12 + 14, c - 1, P.quoinLight);
    for (const fx of [mid - 20, mid + 20]) {
      g.box(fx - 7, GRADE_W12, 16, fx + 7, GRADE_W12 + 6, 26, P.pilaster);
      g.box(fx - 5, GRADE_W12 + 6, 18, fx + 5, GRADE_W12 + 9, 24, P.mossB);
      g.box(fx - 3, GRADE_W12 + 9, 19, fx + 3, GRADE_W12 + 11, 23, P.flowerA);
    }
    // East Curator's Assay Rotunda Wing
    stampDeepPlinthW12(g, b + 1, b + 18, cz - 22, cz + 22, P);
    g.box(b + 1, GRADE_W12, cz - 22, b + 18, GRADE_W12 + 48, cz + 22, P.wallMid);
    g.box(b, GRADE_W12 + 46, cz - 24, b + 20, GRADE_W12 + 50, cz + 24, P.cornice);
    for (let dy = 0; dy <= 12; dy += 1) {
      const ins = Math.floor(dy * 0.65);
      g.box(b + 1, GRADE_W12 + 50 + dy, cz - 20 + ins, b + 18 - ins, GRADE_W12 + 50 + dy, cz + 20 - ins, P.verdigris);
    }
    cutGlazedWindowX_W04(g, panes, b + 18, GRADE_W12 + 18, cz, 1, P, { hw: 6, h: 16, shutters: false });
    // West Provenance Registry Portico
    stampDeepPlinthW12(g, a - 14, a - 1, cz - 20, cz + 20, P);
    g.box(a - 14, GRADE_W12, cz - 20, a - 1, GRADE_W12 + 42, cz + 20, P.pilaster);
    g.box(a - 16, GRADE_W12 + 42, cz - 22, a, GRADE_W12 + 46, cz + 22, P.cornice);
    // Barrel-Vaulted Verdigris Clerestory Gallery Monitor
    const monBase = plate + 10;
    g.box(mid - 36, monBase, cz - 18, mid + 36, monBase + 34, cz + 18, P.pilaster);
    g.clearBox(mid - 26, monBase + 14, cz - 19, mid - 8, monBase + 28, cz + 19);
    g.clearBox(mid + 8, monBase + 14, cz - 19, mid + 26, monBase + 28, cz + 19);
    panes.push(
      { gx: mid - 17, gy: monBase + 21, gz: cz + 18.5, rot: [0, 0, 0], size: [1.15, 0.92], tint: 0xf5deb3 },
      { gx: mid + 17, gy: monBase + 21, gz: cz + 18.5, rot: [0, 0, 0], size: [1.15, 0.92], tint: 0xf5deb3 },
      { gx: mid - 17, gy: monBase + 21, gz: cz - 17.5, rot: [0, Math.PI, 0], size: [1.15, 0.92], tint: 0xf5deb3 },
      { gx: mid + 17, gy: monBase + 21, gz: cz - 17.5, rot: [0, Math.PI, 0], size: [1.15, 0.92], tint: 0xf5deb3 }
    );
    for (let z = cz - 21; z <= cz + 21; z += 1) {
      const archH = monBase + 35 + Math.round(14 * (1 - Math.abs(z - cz) / 22));
      g.box(mid - 39, monBase + 33, z, mid + 39, archH, z, P.verdigris);
    }
    for (const fx of [mid - 32, mid + 32]) {
      g.box(fx - 2, monBase + 48, cz - 2, fx + 2, monBase + 56, cz + 2, P.gilt);
      g.box(fx - 1, monBase + 56, cz - 1, fx + 1, monBase + 64, cz + 1, P.gilt);
    }
  } else if (variant === 'silk_tailor') {
    // Non-boxy L/Cruciform Artisan Silhouette (plan <= 0.81, breaking boxiness!)
    const pz0 = c + 24;
    const pz1 = d - 24;
    stampDeepPlinthW12(g, 8, a - 1, pz0, pz1, P);
    g.box(11, GRADE_W12, pz0 + 6, 25, GRADE_W12 + 10, pz0 + 24, P.quoinLight);
    g.box(13, GRADE_W12 + 9, pz0 + 8, 23, GRADE_W12 + 10, pz0 + 22, P.verdigris);
    g.box(11, GRADE_W12, pz1 - 24, 25, GRADE_W12 + 10, pz1 - 6, P.quoinLight);
    g.box(13, GRADE_W12 + 9, pz1 - 22, 23, GRADE_W12 + 10, pz1 - 8, P.banner);
    for (const pz of [pz0 + 2, pz1 - 4]) {
      g.box(10, GRADE_W12, pz, 13, GRADE_W12 + 44, pz + 3, P.oak);
      g.box(10, GRADE_W12 + 42, pz, a, GRADE_W12 + 45, pz + 3, P.oak);
    }
    for (const rx of [14, 22, 30]) {
      g.box(rx, GRADE_W12 + 43, pz0, rx + 2, GRADE_W12 + 45, pz1, P.oak);
    }
    cloth.push(
      { gx: 15, gy: GRADE_W12 + 28, gz: (pz0 + pz1) * 0.5 - 10, rot: [0, Math.PI * 0.5, 0], size: [1.35, 1.75], tint: P.pal.awningA, pin: 'top', amplitude: 0.14 },
      { gx: 23, gy: GRADE_W12 + 28, gz: (pz0 + pz1) * 0.5 + 10, rot: [0, Math.PI * 0.5, 0], size: [1.35, 1.75], tint: P.pal.bannerAccent, pin: 'top', amplitude: 0.14 }
    );
    // Southeast 2F Cantilevered Jacquard Fitting Oriole & Cross-Gable Dormer
    const ox0 = mid + 24;
    const ox1 = b - 4;
    for (const px of [ox0 + 2, ox1 - 4]) {
      g.box(px, 0, d + 17, px + 3, GRADE_W12 - 1, d + 21, P.plinth);
      g.box(px, GRADE_W12, d + 18, px + 2, FLOOR2_W12 - 2, d + 20, P.oak);
    }
    g.box(ox0, FLOOR2_W12 - 2, d + 1, ox1, FLOOR2_W12 + 1, d + 22, P.plank);
    g.box(ox0, FLOOR2_W12 + 1, d + 19, ox1, plate - 4, d + 22, P.plaster);
    g.box(ox0, FLOOR2_W12 + 1, d + 1, ox0 + 3, plate - 4, d + 22, P.oak);
    g.box(ox1 - 3, FLOOR2_W12 + 1, d + 1, ox1, plate - 4, d + 22, P.oak);
    cutGlazedWindowZ_W04(g, panes, Math.floor((ox0 + ox1) / 2), FLOOR2_W12 + 12, d + 22, 1, P, { hw: 6, h: 15, shutters: false });
    for (let z = d - 2; z <= d + 24; z += 1) {
      for (let x = ox0 - 2; x <= ox1 + 2; x += 1) {
        const h = plate - 3 + Math.round(20 * (1 - Math.abs(x - (ox0 + ox1) * 0.5) / ((ox1 - ox0) * 0.5 + 3)));
        fillColW04(g, x, plate - 4, h, z, P.roofSub);
      }
    }
    // Northeast Stepped Brick Dye-Boiler Kiln & Tall Chimney Stack
    stampDeepPlinthW12(g, b + 1, b + 16, c + 6, c + 40, P);
    g.box(b + 1, GRADE_W12, c + 6, b + 16, GRADE_W12 + 38, c + 40, P.quoinDark);
    g.box(b + 3, GRADE_W12 + 38, c + 14, b + 14, plate + 36, c + 30, P.quoinLight);
    g.box(b + 1, plate + 34, c + 12, b + 16, plate + 38, c + 32, P.cornice);
    // Asymmetric Rooftop Octagonal Steam-Louver Cupola
    const lx0 = mid + 14;
    const lz0 = cz - 6;
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= 10) fillColW04(g, lx0 + dx, plate + 18, plate + 40, lz0 + dz, P.oak);
        if (oct <= 11) {
          const ch = plate + 41 + Math.round(13 * (1 - oct / 11));
          fillColW04(g, lx0 + dx, plate + 40, ch, lz0 + dz, P.verdigris);
        }
      }
    }
    g.box(lx0 - 1, plate + 44, lz0 - 1, lx0 + 1, plate + 48, lz0 + 1, P.gilt);
  }

  // 8. Final Hard Invariant Guards: Stairwell Headroom & Unobstructed >= 2.4375m x 3.25m Front Portal
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE_W12 + 2 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, Math.max(GRADE_W12, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
    g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
  }
  g.box(mid - 21, 0, d - 7, mid + 21, GRADE_W12 - 1, d + 5, P.masonryDark);
  g.clearBox(mid - 19, GRADE_W12, d - 7, mid + 19, GRADE_W12 + 52, d + 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  if ((ctx?.lodLevel ?? 0) === 0) {
    const occ0 = computeOccupiedGridBoundsW04(g);
    const houseGuard = (x, y, z) => {
      if (y >= plate - 4 && (x <= a + 5 || x >= b - 5 || z <= c + 5 || z >= d - 5)) return true;
      if (y >= plate - 4 && y <= plate + 4) return true;
      if (y >= GRADE_W12 - 2 && y <= GRADE_W12) return true;
      if (y >= FLOOR2_W12 - 3 && y <= FLOOR2_W12 + 1) return true;
      if (x >= mid - 22 && x <= mid + 22 && z >= d - 8 && z <= d + 6 && y <= GRADE_W12 + 55) return true;
      if (x >= sx - 1 && x <= sx + 20 && z >= sz - 79 && z <= sz + 2 && y >= GRADE_W12 && y <= FLOOR2_W12 + 34) return true;
      return false;
    };
    stampDentilEntablatureRectW04(g, occ0, a, b, plate - 6, c, d, P, 3, houseGuard);
    stampDentilEntablatureRectW04(g, occ0, a, b, FLOOR2_W12 - 5, c, d, P, 4, houseGuard);
    for (const side of [-1, 1]) {
      stampWroughtBracketW04(g, occ0, mid + side * 24, GRADE_W12 + 44, d + 1, 0, 1, P, houseGuard);
      stampWroughtBracketW04(g, occ0, mid + side * 28, GRADE_W12 + 44, c, 0, -1, P, houseGuard);
    }
    applyFourFacadeSurfaceMicroReliefW12(id, g, occ0, houseGuard);
    for (let i = 0; i < stairs.treads; i += 1) {
      const ty = GRADE_W12 + 2 + i * 3;
      const tz = sz - i * 4;
      g.box(sx, Math.max(GRADE_W12, ty - 4), tz - 3, sx + 17, ty, tz, P.plankLight);
      g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
    }
    g.box(mid - 21, 0, d - 7, mid + 21, GRADE_W12 - 1, d + 5, P.masonryDark);
    g.clearBox(mid - 19, GRADE_W12, d - 7, mid + 19, GRADE_W12 + 52, d + 5);
    g.pruneFloatingVoxels({ policy: 'ground' });
  }

  const occ = computeOccupiedGridBoundsW04(g);
  const lx = (gx) => +(((gx - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ly = (gy) => +(((gy - GRADE_W12) * FREEPORT_V3_VOXEL_M).toFixed(4));

  const upperFloorM = +(((FLOOR2_W12 - GRADE_W12 + 1) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const upperStoryH = +(((plate - FLOOR2_W12) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ceil1 = Math.max(2.65, +(((FLOOR2_W12 - 2 - GRADE_W12) * FREEPORT_V3_VOXEL_M).toFixed(4)));
  const ceil2 = Math.max(2.65, +(((plate - FLOOR2_W12 - 1) * FREEPORT_V3_VOXEL_M).toFixed(4)));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
  const roomX = +(((rx0 + rx1) * 0.5).toFixed(4));
  const roomZ = +(((rz0 + rz1) * 0.5).toFixed(4));
  const roomHx = +Math.max(2.0, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(2.0, (rz1 - rz0) * 0.5).toFixed(4);
  const sEndZ = sz - stairs.treads * stairs.run;

  const stairRect = Object.freeze({
    x: +(((sx + stairs.width * 0.5 - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4)),
    z: +((((sEndZ + sz) * 0.5 - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4)),
    hx: +((stairs.width * 0.5 * FREEPORT_V3_VOXEL_M).toFixed(4)),
    hz: +(((stairs.treads * stairs.run * 0.5) * FREEPORT_V3_VOXEL_M).toFixed(4)),
  });
  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(19 * FREEPORT_V3_VOXEL_M).toFixed(4),
    hz: +(3 * FREEPORT_V3_VOXEL_M).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(winXs[0]), z: lz(d - 1), hx: +(6 * FREEPORT_V3_VOXEL_M).toFixed(4), hz: +(2.5 * FREEPORT_V3_VOXEL_M).toFixed(4) }),
    Object.freeze({ x: lx(winXs[1]), z: lz(d - 1), hx: +(6 * FREEPORT_V3_VOXEL_M).toFixed(4), hz: +(2.5 * FREEPORT_V3_VOXEL_M).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: cfg.roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: cfg.roomKinds[1],
        floorId: 1,
        floorY: upperFloorM,
        ceiling: ceil2,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const foundationMeta = makeSlopeFoundationMetaW12(occ.span);

  const glassPanes = panes.length
    ? Object.freeze(
        panes.map((p) =>
          Object.freeze({
            position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
            rotation: Object.freeze([...p.rot]),
            size: Object.freeze([...p.size]),
            tint: p.tint ?? 0xd8eef8,
          })
        )
      )
    : undefined;

  const clothParts = cloth.length
    ? Object.freeze(
        cloth.map((cl, idx) =>
          Object.freeze({
            position: Object.freeze([lx(cl.gx), ly(cl.gy), lz(cl.gz)]),
            ...(cl.rot ? { rotation: Object.freeze([...cl.rot]) } : {}),
            size: Object.freeze([...cl.size]),
            tint: cl.tint ?? 0x9c3b2e,
            pin: cl.pin ?? 'top',
            amplitude: cl.amplitude ?? 0.12,
            phase: cl.phase ?? +(idx * 0.77).toFixed(3),
          })
        )
      )
    : undefined;

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperFloorM],
    rooms: cfg.rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 16, z: cz, reservedOnly: true },
      { floor: 1, x: mid + 14, z: c + 26, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 39 / 16, height: 52 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperFloorM, upperStoryH],
    plan: { a, b, c, d, mid, grade: GRADE_W12, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
  });
  return shiftHandleSubmergedW12(h);
}

/* ----------------------------------------------------------------------------
 * W12 GROUP 2: 6 OUTDOOR CIVIC STRUCTURES (DEEP -1.125m PLINTHS + KINETICS)
 * -------------------------------------------------------------------------- */

function stampCivicHarborPlinthW12(g, x0, x1, z0, z1, Pcalm) {
  g.box(x0, 0, z0, x1, 8, z1, Pcalm.plinth);
  g.box(x0 + 1, 9, z0 + 1, x1 - 1, 14, z1 - 1, Pcalm.masonryDark);
  g.box(x0 + 2, 15, z0 + 2, x1 - 2, GRADE_W12, z1 - 2, Pcalm.trimDark);
  for (let x = x0 + 4; x <= x1 - 6; x += 18) {
    g.box(x, 0, z0, x + 5, 13, z0 + 1, Pcalm.quoinDark);
    g.box(x, 0, z1 - 1, x + 5, 13, z1, Pcalm.quoinDark);
    g.box(x + 1, 0, z0, x + 4, 5, z0, Pcalm.mossA);
    g.box(x + 1, 0, z1, x + 4, 5, z1, Pcalm.mossB);
  }
  for (let z = z0 + 4; z <= z1 - 6; z += 18) {
    g.box(x0, 0, z, x0 + 1, 13, z + 5, Pcalm.quoinDark);
    g.box(x1 - 1, 0, z, x1, 13, z + 5, Pcalm.quoinDark);
    g.box(x0, 0, z + 1, x0, 5, z + 4, Pcalm.mossA);
    g.box(x1, 0, z + 1, x1, 5, z + 4, Pcalm.mossB);
  }
}

function finalizeW12Civic(id, g, ctx, civicStructureMeta, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedGridBoundsW04(g);
  const lx = (gx) => +(((gx - occ.cx) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const ly = (gy) => +(((gy - GRADE_W12) * FREEPORT_V3_VOXEL_M).toFixed(4));
  const foundationMeta = makeSlopeFoundationMetaW12(occ.span);

  const kineticParts = extra.kinetics?.length
    ? Object.freeze(
        extra.kinetics.map((kp) =>
          Object.freeze({
            node: kp.node,
            mode: kp.mode,
            axis: Object.freeze([...kp.axis]),
            pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
            ...(kp.speed !== undefined ? { speed: kp.speed } : {}),
            ...(kp.amplitude !== undefined ? { amplitude: kp.amplitude } : {}),
            ...(kp.periodHours !== undefined ? { periodHours: kp.periodHours } : {}),
            ...(kp.phase !== undefined ? { phase: kp.phase } : {}),
          })
        )
      )
    : undefined;

  const h = finish(id, g, ctx, {
    civicStructureMeta,
    foundationMeta,
    ...(kineticParts ? { kineticParts } : {}),
  });
  return shiftHandleSubmergedW12(h, extra.namedSubmeshes || null);
}

function buildBronzeTideClockArchW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('harbor_limestone_bronze', 1) : buildPainters('harbor_limestone_bronze');
  const Pcalm = buildCalmPaintersW04('harbor_limestone_bronze', ctx?.lodLevel ?? 0);
  const DY = 14;
  const g = grid(172, 182, 124, FREEPORT_V3_VOXEL_M);
  const cx = 86;
  const namedSubmeshes = {};

  stampCivicHarborPlinthW12(g, 10, 161, 8, 115, Pcalm);
  g.box(14, 18, 12, 157, 20, 111, P.wallMid);

  for (const [x0, x1] of [[20, 60], [112, 152]]) {
    g.box(x0, 21, 32, x1, 82 + DY, 90, P.wall);
    for (let y = 10 + DY; y <= 76 + DY; y += 12) {
      g.box(x0 - 2, y, 30, x0 + 4, y + 5, 92, P.quoinDark);
      g.box(x1 - 4, y, 30, x1 + 2, y + 5, 92, P.quoinDark);
    }
    const midP = Math.floor((x0 + x1) / 2);
    g.clearBox(midP - 5, 26 + DY, 86, midP + 5, 48 + DY, 91);
    stampHarborLantern(g, midP, 30 + DY, 88, P, -1, 0);
    g.clearBox(midP - 5, 26 + DY, 31, midP + 5, 48 + DY, 36);
    stampHarborLantern(g, midP, 30 + DY, 34, P, 1, 0);
  }

  for (let x = 61; x <= 111; x += 1) {
    const u = (x - cx) / 26;
    const archY = Math.round(74 + DY - 12 * u * u);
    g.box(x, archY, 34, x, 82 + DY, 88, P.wallMid);
  }
  g.box(18, 80 + DY, 28, 154, 86 + DY, 94, P.cornice);
  g.box(34, 86 + DY, 36, 138, 134 + DY, 86, P.wall);
  g.box(30, 132 + DY, 32, 142, 137 + DY, 90, P.cornice);

  const dialY = 110 + DY;
  for (let dy = -24; dy <= 24; dy += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 576) {
        const ring = d2 >= 400 ? P.bronze : d2 >= 300 ? P.verdigris : P.pal.lanternCore;
        for (const fz of [35, 87]) {
          setPainted(g, cx + dx, dialY + dy, fz, ring);
        }
      }
    }
  }

  const MAT_HAND = 'tide_clock_hand';
  namedSubmeshes[MAT_HAND] = 'tide_clock_hand';
  g.box(cx - 1, dialY - 1, 33, cx + 1, dialY + 1, 89, Pcalm.gilt, MAT_HAND);
  for (const fz of [33, 34, 88, 89]) {
    g.box(cx - 2, dialY - 2, fz, cx + 2, dialY + 2, fz, Pcalm.bronze, MAT_HAND);
    g.box(cx, dialY + 2, fz, cx, dialY + 18, fz, Pcalm.gilt, MAT_HAND);
    g.box(cx - 1, dialY + 13, fz, cx + 1, dialY + 16, fz, Pcalm.gilt, MAT_HAND);
    strand(g, [[cx, dialY, fz], [cx + 13, dialY + 7, fz]], Pcalm.bronze, 0, MAT_HAND);
  }

  const MAT_PEND = 'tide_clock_pendulum';
  namedSubmeshes[MAT_PEND] = 'tide_clock_pendulum';
  g.box(cx, 80, 60, cx, 94, 62, Pcalm.iron, MAT_PEND);
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (dx * dx + dy * dy <= 18) {
        g.box(cx + dx, 79 + dy, 60, cx + dx, 79 + dy, 62, Pcalm.gilt, MAT_PEND);
      }
    }
  }

  for (let py = 0; py <= 18; py += 1) {
    const hw = Math.max(4, 38 - py * 2);
    g.box(cx - hw, 137 + DY + py, 42, cx + hw, 137 + DY + py, 80, P.roof);
  }
  lathe(g, cx, 61, [[155 + DY, 4], [160 + DY, 2], [162 + DY, 1]], P.gilt);

  const cp = { x0: 64, x1: 107, y0: 21, y1: 72, z0: 20, z1: 102 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'bronze_tide_clock_harbor_gateway_arch',
    deck: { x0: 14, x1: 157, z0: 12, z1: 111, y: 20 },
    clearPassage: cp,
    canopyY: 80 + DY,
    focalBox: { x0: 34, x1: 138, y0: 80 + DY, y1: 158 + DY, z0: 34, z1: 88 },
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta, {
    namedSubmeshes,
    kinetics: [
      {
        node: 'tide_clock_hand',
        mode: 'clock',
        axis: [0, 0, 1],
        gx: cx + 0.5,
        gy: dialY + 0.5,
        gz: 61.5,
        periodHours: 12,
      },
      {
        node: 'tide_clock_pendulum',
        mode: 'oscillate',
        axis: [0, 0, 1],
        gx: cx + 0.5,
        gy: 94.5,
        gz: 61.5,
        speed: 1.65,
        amplitude: 0.22,
      },
    ],
  });
}

function buildCounterweightWinchTowerW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('citadel_granite_blackiron', 1) : buildPainters('citadel_granite_blackiron');
  const Pcalm = buildCalmPaintersW04('citadel_granite_blackiron', ctx?.lodLevel ?? 0);
  const DY = 14;
  const g = grid(146, 232, 138, FREEPORT_V3_VOXEL_M);
  const namedSubmeshes = {};

  stampCivicHarborPlinthW12(g, 6, 139, 6, 131, Pcalm);
  g.box(10, 18, 10, 135, 18, 127, Pcalm.masonryDark);

  for (const [px, pz] of [[18, 20], [88, 20], [18, 96], [88, 96]]) {
    g.box(px, 5 + DY, pz, px + 14, 152 + DY, pz + 14, Pcalm.quoinDark);
    for (let y = 16 + DY; y <= 144 + DY; y += 24) {
      g.box(px - 1, y, pz - 1, px + 15, y + 3, pz + 15, P.iron);
    }
    if (!isLod1) {
      for (let y = 24 + DY; y <= 140 + DY; y += 12) {
        g.box(px - 1, y, pz + 3, px, y + 4, pz + 11, P.quoinLight);
        g.box(px + 14, y, pz + 3, px + 15, y + 4, pz + 11, P.quoinLight);
      }
    }
  }
  for (const tx of [24, 94]) {
    for (const y0 of [12 + DY, 60 + DY, 108 + DY]) {
      strand(g, [[tx, y0, 34], [tx, y0 + 40, 96]], P.oak, 2);
      strand(g, [[tx, y0 + 40, 34], [tx, y0, 96]], P.oak, 2);
      g.box(tx - 2, y0 + 40, 20, tx + 2, y0 + 43, 110, P.iron);
    }
  }

  g.box(102, 5 + DY, 30, 139, 56 + DY, 106, Pcalm.wallMid);
  g.box(102, 54 + DY, 28, 140, 56 + DY, 108, P.plank);
  g.box(137, 57 + DY, 30, 139, 64 + DY, 106, P.iron);
  g.box(118, 5 + DY, 24, 126, 44 + DY, 30, P.iron);
  lathe(g, 122, 27, [[43 + DY, 8], [47 + DY, 10], [51 + DY, 8]], P.bronze);

  g.box(18, 102 + DY, 34, 102, 104 + DY, 96, P.plank);
  g.box(18, 100 + DY, 34, 102, 102 + DY, 36, P.iron);
  g.box(18, 100 + DY, 94, 102, 102 + DY, 96, P.iron);

  g.box(18, 150 + DY, 20, 102, 152 + DY, 110, P.plankLight);
  for (const [px, pz] of [[20, 22], [98, 22], [20, 106], [98, 106]]) {
    g.box(px, 152 + DY, pz, px + 3, 188 + DY, pz + 3, P.oak);
  }

  const wyCenter = 176 + DY;
  g.box(20, wyCenter - 2, 24, 100, wyCenter + 2, 28, P.iron);
  const MAT_SHEAVE = 'winch_sheave_wheel';
  namedSubmeshes[MAT_SHEAVE] = 'winch_sheave_wheel';
  g.box(57, wyCenter - 3, 22, 63, wyCenter + 3, 30, Pcalm.gilt, MAT_SHEAVE);
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const wx = 60 + Math.round(18 * Math.cos(rad));
    const wy = wyCenter + Math.round(18 * Math.sin(rad));
    g.box(wx - 1, wy - 1, 23, wx + 1, wy + 1, 29, deg % 40 === 0 ? Pcalm.gilt : Pcalm.bronze, MAT_SHEAVE);
  }
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    strand(
      g,
      [[60, wyCenter, 26], [60 + Math.round(17 * Math.cos(rad)), wyCenter + Math.round(17 * Math.sin(rad)), 26]],
      Pcalm.iron,
      1,
      MAT_SHEAVE
    );
  }

  g.box(46, 78 + DY, 25, 47, wyCenter - 3, 27, P.iron);
  g.box(72, 78 + DY, 25, 73, wyCenter - 3, 27, P.iron);
  g.box(42, 48 + DY, 20, 78, 78 + DY, 33, P.quoinLight);
  g.box(41, 54 + DY, 19, 79, 57 + DY, 34, P.iron);
  g.box(41, 70 + DY, 19, 79, 73 + DY, 34, P.iron);

  for (let z = 16; z <= 114; z += 1) {
    const t = Math.abs(z - 65) / 49;
    const h = 187 + DY + Math.round(23 * (1 - t));
    g.box(16, Math.min(187 + DY, h - 2), z, 104, h, z, P.roofDark);
  }
  g.box(16, 209 + DY, 64, 104, 212 + DY, 66, P.ridge);
  stampHarborLantern(g, 98, 138 + DY, 113, P, -1, 0);
  stampHarborLantern(g, 22, 138 + DY, 113, P, -1, 0);

  const cp = { x0: 40, x1: 79, y0: 19, y1: 60, z0: 36, z1: 114 };
  g.box(cp.x0 - 2, 0, cp.z0 - 2, cp.x1 + 2, 18, cp.z1 + 2, Pcalm.masonryDark);
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: 'deepwell_counterweight_elevator_winch_tower',
    platforms: [
      { x0: 104, x1: 136, z0: 34, z1: 102, y: 56 + DY },
      { x0: 36, x1: 84, z0: 38, z1: 92, y: 104 + DY },
      { x0: 36, x1: 84, z0: 38, z1: 92, y: 152 + DY },
    ],
    clearPassage: cp,
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta, {
    namedSubmeshes,
    kinetics: [
      {
        node: 'winch_sheave_wheel',
        mode: 'rotate',
        axis: [0, 0, 1],
        gx: 60.5,
        gy: wyCenter + 0.5,
        gz: 26.5,
        speed: 0.65,
      },
    ],
  });
}

function buildCypressSeaBelvedereW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('garden_marble_cypress', 1) : buildPainters('garden_marble_cypress');
  const Pcalm = buildCalmPaintersW04('garden_marble_cypress', ctx?.lodLevel ?? 0);
  const DY = 14;
  const g = grid(160, 152, 128, FREEPORT_V3_VOXEL_M);
  const cx = 80;
  const cz = 56;

  stampCivicHarborPlinthW12(g, 8, 151, 8, 119, Pcalm);
  g.box(12, 18, 12, 147, 20, 115, P.wall);

  g.box(14, 7 + DY, 14, 16, 19 + DY, 15, P.pilaster);
  g.box(143, 7 + DY, 14, 145, 19 + DY, 15, P.pilaster);
  g.box(14, 17 + DY, 13, 145, 19 + DY, 15, P.cornice);
  for (let x = 16; x <= 144; x += 6) {
    g.box(x, 7 + DY, 14, x + 2, 17 + DY, 15, P.pilaster);
  }

  buildCypressTree(g, 22, 7 + DY, 28, 112, 10, P);
  buildCypressTree(g, 138, 7 + DY, 28, 116, 10, P);
  buildCypressTree(g, 22, 7 + DY, 98, 96, 9, P);
  buildCypressTree(g, 138, 7 + DY, 98, 100, 9, P);

  for (const [px, pz] of [[40, 26], [116, 26], [40, 82], [116, 82]]) {
    g.box(px, 7 + DY, pz, px + 4, 63 + DY, pz + 4, P.pilaster);
  }
  g.box(79, 7 + DY, 32, 81, 22 + DY, 34, P.oak);
  strand(g, [[74, 26 + DY, 24], [80, 22 + DY, 33], [84, 19 + DY, 40]], P.gilt, 2);

  for (let z = 20; z <= 90; z += 1) {
    for (let x = 34; x <= 126; x += 1) {
      const ux = Math.abs(x - cx) / 46;
      const uz = Math.abs(z - cz) / 35;
      const h = 64 + DY + Math.round(18 * (1 - Math.max(ux, uz)));
      g.box(x, 62 + DY, z, x, h, z, P.roof);
    }
  }
  g.box(52, 78 + DY, 36, 108, 95 + DY, 76, P.pilaster);
  for (let z = 32; z <= 80; z += 1) {
    for (let x = 48; x <= 112; x += 1) {
      const ux = Math.abs(x - cx) / 32;
      const uz = Math.abs(z - cz) / 24;
      const h = 96 + DY + Math.round(26 * (1 - Math.max(ux, uz)));
      g.box(x, 94 + DY, z, x, h, z, P.roofLight);
    }
  }
  lathe(g, cx, cz, [[121 + DY, 4], [127 + DY, 2], [131 + DY, 0]], P.gilt);

  const cp = { x0: 54, x1: 105, y0: 21, y1: 68, z0: 54, z1: 110 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'terraced_cypress_marble_harbor_overlook_belvedere',
    deck: { x0: 12, x1: 147, z0: 12, z1: 115, y: 20 },
    clearPassage: cp,
    canopyY: 62 + DY,
    focalBox: { x0: 36, x1: 124, y0: 62 + DY, y1: 130 + DY, z0: 22, z1: 88 },
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta);
}

function buildHarborBeaconLighthouseW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('harbor_limestone_bronze', 1) : buildPainters('harbor_limestone_bronze');
  const Pcalm = buildCalmPaintersW04('harbor_limestone_bronze', ctx?.lodLevel ?? 0);
  const g = grid(156, 256, 150, FREEPORT_V3_VOXEL_M);
  const cx = 78;
  const cz = 66;

  stampCivicHarborPlinthW12(g, 6, 149, 6, 143, Pcalm);
  g.box(10, 18, 10, 145, 18, 139, Pcalm.masonryDark);

  g.box(42, 19, 96, 114, 66, 140, P.wall);
  for (const qx of [42, 112]) g.box(qx, 19, 96, qx + 2, 68, 140, P.quoinDark);
  g.box(40, 64, 94, 116, 66, 142, P.cornice);
  g.box(40, 67, 138, 116, 73, 141, P.quoinLight);
  for (const lx0 of [44, 112]) stampHarborLantern(g, lx0, 74, 139, P);

  g.box(100, 19, 40, 144, 112, 95, P.wallMid);
  for (const wy of [38, 76]) {
    windowBay(g, 122, wy, 95, P.oak, P.pal.shutterHex, 1);
  }
  g.box(98, 110, 38, 146, 112, 97, P.cornice);
  g.box(142, 113, 40, 145, 120, 95, P.quoinLight);
  g.box(143, 120, 44, 144, 148, 45, P.oak);
  hangDrapeZ(g, 143, 45, 59, 146, 14, P.banner);

  for (let y = 19; y <= 186; y += 1) {
    const t = (y - 19) / 167;
    const r = Math.round(32 - 8 * t);
    const bandMat = Math.floor((y - 19) / 21) % 2 === 0 ? P.wall : Pcalm.quoinDark;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - Math.round(r * 0.42));
        if (oct <= r) {
          setPainted(g, cx + dx, y, cz + dz, oct >= r - 2 && (y - 19) % 26 < 3 ? P.cornice : bandMat);
        }
      }
    }
  }
  for (const wy of [82, 120, 156]) {
    g.box(cx - 4, wy, cz + 22, cx + 4, wy + 14, cz + 30, P.pal.windowGlow, 'emissive_glass');
    g.box(cx - 6, wy - 2, cz + 22, cx + 6, wy - 1, cz + 31, P.cornice);
  }

  for (let step = 0; step < 5; step += 1) {
    const rad = 26 + step * 2;
    g.box(cx - rad, 183 + step, cz - rad, cx + rad, 183 + step, cz + rad, P.cornice);
  }
  g.box(48, 187, 36, 108, 188, 96, Pcalm.masonryDark);
  for (const rx of [48, 108]) g.box(rx, 189, 36, rx, 197, 96, P.bronze);
  for (const rz of [36, 96]) g.box(48, 189, rz, 108, 197, rz, P.bronze);

  for (const [px, pz] of [[53, 41], [103, 41], [53, 91], [103, 91]]) {
    g.box(px, 189, pz, px + 2, 220, pz + 2, P.bronze);
  }
  lathe(g, cx, cz, [[188, 7], [196, 9], [208, 9], [216, 7], [220, 9]], P.pal.lanternCore, 'emissive_lamp');
  for (let dy = 0; dy <= 24; dy += 1) {
    const r = Math.max(1, 30 - Math.round(dy * 1.2));
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (dx * dx + dz * dz <= r * r + 2) {
          setPainted(g, cx + dx, 220 + dy, cz + dz, dy < 3 ? P.bronze : P.verdigris);
        }
      }
    }
  }
  lathe(g, cx, cz, [[243, 3], [249, 1], [253, 0]], P.gilt);

  const cp = { x0: 64, x1: 91, y0: 19, y1: 60, z0: 88, z1: 141 };
  g.box(cp.x0 - 2, 0, cp.z0 - 2, cp.x1 + 2, 18, cp.z1 + 2, Pcalm.masonryDark);
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: 'harbor_beacon_lighthouse_and_customs_arch',
    platforms: [
      { x0: 48, x1: 108, z0: 102, z1: 136, y: 66 },
      { x0: 102, x1: 140, z0: 44, z1: 92, y: 112 },
      { x0: 52, x1: 104, z0: 40, z1: 92, y: 188 },
    ],
    clearPassage: cp,
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta);
}

function buildOpenFlameKitchenStageW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('tavern_shipwood_hearth', 1) : buildPainters('tavern_shipwood_hearth');
  const Pcalm = buildCalmPaintersW04('tavern_shipwood_hearth', ctx?.lodLevel ?? 0);
  const DY = 14;
  const g = grid(146, 134, 122, FREEPORT_V3_VOXEL_M);

  stampCivicHarborPlinthW12(g, 8, 137, 8, 113, Pcalm);
  g.box(12, 18, 12, 133, 19, 109, P.wallMid);

  for (const [px, pz] of [[16, 16], [126, 16], [16, 70], [126, 70]]) {
    g.box(px, 6 + DY, pz, px + 4, 59 + DY, pz + 4, P.oak);
  }

  g.box(24, 6 + DY, 18, 68, 38 + DY, 38, P.roofSub);
  g.clearBox(34, 12 + DY, 24, 58, 28 + DY, 39);
  g.box(36, 12 + DY, 26, 56, 14 + DY, 36, 0xff6b1a, 'emissive_coal');
  g.box(74, 6 + DY, 20, 120, 18 + DY, 38, P.quoinDark);
  g.box(76, 18 + DY, 22, 118, 20 + DY, 36, P.iron);
  g.box(82, 16 + DY, 24, 112, 18 + DY, 34, 0xff7720, 'emissive_coal');
  g.box(88, 20 + DY, 26, 106, 23 + DY, 31, P.plankLight);

  g.box(26, 46 + DY, 42, 28, 59 + DY, 43, P.iron);
  g.box(118, 46 + DY, 42, 120, 59 + DY, 43, P.iron);
  g.box(26, 46 + DY, 42, 120, 47 + DY, 43, P.iron);
  for (let hx = 36; hx <= 108; hx += 18) {
    g.box(hx, 36 + DY, 42, hx + 2, 46 + DY, 43, hx % 36 === 0 ? P.bronze : P.banner);
  }

  g.box(26, 6 + DY, 52, 118, 19 + DY, 60, P.oak);
  g.box(24, 19 + DY, 50, 120, 21 + DY, 62, P.plankLight);
  for (let sx = 34; sx <= 110; sx += 18) {
    lathe(g, sx, 68, [[6 + DY, 2], [12 + DY, 1], [14 + DY, 4]], P.plank);
  }

  for (let z = 10; z <= 96; z += 1) {
    for (let x = 10; x <= 135; x += 1) {
      const ux = Math.abs(x - 72.5) / 63;
      const uz = Math.abs(z - 53) / 43;
      const h = 60 + DY + Math.round(26 * (1 - Math.max(ux, uz)));
      g.box(x, 58 + DY, z, x, h, z, P.roof);
    }
  }
  g.box(58, 58 + DY, 24, 86, 107 + DY, 40, P.bronze);
  g.box(56, 107 + DY, 22, 88, 110 + DY, 42, P.iron);

  const cp = { x0: 36, x1: 109, y0: 20, y1: 64, z0: 76, z1: 106 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'open_flame_seafood_culinary_show_kitchen',
    deck: { x0: 12, x1: 133, z0: 12, z1: 109, y: 19 },
    clearPassage: cp,
    canopyY: 58 + DY,
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta);
}

function buildTieredBardTheaterW12(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const P = isLod1 ? buildCalmPaintersW04('tavern_shipwood_hearth', 1) : buildPainters('tavern_shipwood_hearth');
  const Pcalm = buildCalmPaintersW04('tavern_shipwood_hearth', ctx?.lodLevel ?? 0);
  const DY = 14;
  const g = grid(196, 148, 166, FREEPORT_V3_VOXEL_M);
  const cx = 98;

  stampCivicHarborPlinthW12(g, 10, 185, 10, 155, Pcalm);
  g.box(14, 18, 14, 181, 19, 151, P.wallMid);

  for (let z = 98; z <= 148; z += 1) {
    for (let x = 20; x <= 176; x += 1) {
      const dist = Math.hypot((x - cx) * 0.78, z - 82);
      if (dist >= 24 && dist <= 72) {
        const tier = Math.floor((dist - 24) / 9);
        if (Math.abs(x - cx) >= 10) {
          fillColW04(g, x, 6 + DY, 8 + DY + tier * 3, z, tier % 2 === 0 ? P.wall : P.plank);
        }
      }
    }
  }
  for (const bx of [22, 174]) {
    g.box(bx - 3, 6 + DY, 118, bx + 3, 30 + DY, 124, P.quoinDark);
    g.box(bx - 4, 30 + DY, 117, bx + 4, 35 + DY, 125, 0xff751f, 'emissive_coal');
  }

  g.box(38, 6 + DY, 18, 158, 14 + DY, 58, P.plankLight);
  g.box(38, 6 + DY, 58, 158, 14 + DY, 59, P.oak);
  for (let fx = 48; fx <= 148; fx += 20) {
    g.box(fx - 1, 14 + DY, 57, fx + 1, 17 + DY, 58, P.pal.lanternCore, 'emissive_lamp');
  }

  for (let z = 18; z <= 56; z += 1) {
    for (let x = 40; x <= 156; x += 1) {
      const ux = (x - cx) / 58;
      const uz = (56 - z) / 38;
      const r2 = ux * ux;
      if (r2 <= 1) {
        const archTop = 58 + DY + Math.round(64 * Math.sqrt(Math.max(0, 1 - r2)) * (0.45 + 0.55 * uz));
        const isWall = z <= 22 || Math.abs(ux) >= 0.88;
        const rib = Math.round(Math.atan2(archTop - (15 + DY), x - cx) * 14) % 2 === 0;
        if (isWall) {
          fillColW04(g, x, 14 + DY, archTop, z, rib ? P.oak : P.plank);
        } else {
          fillColW04(g, x, Math.max(14 + DY, archTop - 4), archTop, z, rib ? P.roof : P.plankLight);
        }
      }
    }
  }
  g.box(88, 14 + DY, 36, 90, 42 + DY, 38, P.gilt);
  strand(g, [[89, 42 + DY, 37], [104, 34 + DY, 37], [100, 14 + DY, 37]], P.gilt, 1);
  for (let sx = 92; sx <= 99; sx += 2) {
    g.box(sx, 14 + DY, 37, sx, 38 + DY, 37, P.bronze);
  }
  lathe(g, 118, 40, [[14 + DY, 2], [20 + DY, 4], [26 + DY, 1]], P.oak);

  const cp = { x0: 66, x1: 129, y0: 20, y1: 68, z0: 64, z1: 94 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'tiered_coastal_stone_bardic_amphitheater',
    deck: { x0: 14, x1: 181, z0: 14, z1: 151, y: 19 },
    clearPassage: cp,
    focalBox: { x0: 40, x1: 156, y0: 20, y1: 138, z0: 18, z1: 58 },
  };

  return finalizeW12Civic(id, g, ctx, civicStructureMeta);
}

const W12_BUILDERS = Object.freeze({
  c9_fpt_expedition_supply_vault: buildW12FreeportHouse,
  c9_fpt_four_realms_exchange: buildW12FreeportHouse,
  c9_fpt_glass_alchemy_orangery: buildW12FreeportHouse,
  c9_fpt_grand_adventurers_guild: buildW12FreeportHouse,
  c9_fpt_provenance_vault_hall: buildW12FreeportHouse,
  c9_fpt_silk_dye_tailor_house: buildW12FreeportHouse,
  c9_fpt_bronze_tide_clock_arch: buildBronzeTideClockArchW12,
  c9_fpt_counterweight_winch_tower: buildCounterweightWinchTowerW12,
  c9_fpt_cypress_sea_belvedere: buildCypressSeaBelvedereW12,
  c9_fpt_harbor_beacon_lighthouse: buildHarborBeaconLighthouseW12,
  c9_fpt_open_flame_kitchen_stage: buildOpenFlameKitchenStageW12,
  c9_fpt_tiered_bard_theater: buildTieredBardTheaterW12,
});

const W12_STATIC_ENTRY_META = Object.freeze({
  "c9_fpt_bronze_tide_clock_arch": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -4.75,
          "y": -1.125,
          "z": -3.375
        },
        {
          "x": 4.75,
          "y": -1.125,
          "z": -3.375
        },
        {
          "x": -4.75,
          "y": -1.125,
          "z": 3.375
        },
        {
          "x": 4.75,
          "y": -1.125,
          "z": 3.375
        }
      ]
    },
    "kineticParts": [
      {
        "node": "tide_clock_hand",
        "mode": "clock",
        "axis": [
          0,
          0,
          1
        ],
        "pivot": [
          0.0313,
          6.6563,
          -0.0313
        ],
        "periodHours": 12
      },
      {
        "node": "tide_clock_pendulum",
        "mode": "oscillate",
        "axis": [
          0,
          0,
          1
        ],
        "pivot": [
          0.0313,
          4.7813,
          -0.0313
        ],
        "speed": 1.65,
        "amplitude": 0.22
      }
    ]
  },
  "c9_fpt_counterweight_winch_tower": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -4.2188,
          "y": -1.125,
          "z": -3.9375
        },
        {
          "x": 4.2188,
          "y": -1.125,
          "z": -3.9375
        },
        {
          "x": -4.2188,
          "y": -1.125,
          "z": 3.9375
        },
        {
          "x": 4.2188,
          "y": -1.125,
          "z": 3.9375
        }
      ]
    },
    "kineticParts": [
      {
        "node": "winch_sheave_wheel",
        "mode": "rotate",
        "axis": [
          0,
          0,
          1
        ],
        "pivot": [
          -0.8125,
          10.7813,
          -2.6563
        ],
        "speed": 0.65
      }
    ]
  },
  "c9_fpt_cypress_sea_belvedere": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -4.5,
          "y": -1.125,
          "z": -3.5
        },
        {
          "x": 4.5,
          "y": -1.125,
          "z": -3.5
        },
        {
          "x": -4.5,
          "y": -1.125,
          "z": 3.5
        },
        {
          "x": 4.5,
          "y": -1.125,
          "z": 3.5
        }
      ]
    }
  },
  "c9_fpt_expedition_supply_vault": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "expedition_supply_vault_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.4375,
          "z": -0.1875,
          "hx": 4.5,
          "hz": 3.5625,
          "doors": [
            {
              "x": -0.4063,
              "z": 3.625,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -3.75,
              "z": 3.625,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.875,
              "z": 3.625,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.9375,
              "z": 0.1875,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "deepwell_gear_quartermaster_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 2.9375,
          "x": -0.4375,
          "z": -0.1875,
          "hx": 4.5,
          "hz": 3.5625,
          "doors": [],
          "windows": [
            {
              "x": -3.75,
              "z": 3.625,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 2.875,
              "z": 3.625,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.9375,
              "z": 0.1875,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -5.6875,
          "y": -1.125,
          "z": -5.0625
        },
        {
          "x": 5.6875,
          "y": -1.125,
          "z": -5.0625
        },
        {
          "x": -5.6875,
          "y": -1.125,
          "z": 5.0625
        },
        {
          "x": 5.6875,
          "y": -1.125,
          "z": 5.0625
        }
      ]
    }
  },
  "c9_fpt_four_realms_exchange": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "four_realms_bullion_hall_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": 0.125,
          "z": -0.125,
          "hx": 4.3125,
          "hz": 3.5625,
          "doors": [
            {
              "x": 0.1563,
              "z": 3.6875,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -3,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.25,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.1875,
              "z": 0.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "clearing_ledger_gallery_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.1875,
          "x": 0.125,
          "z": -0.125,
          "hx": 4.3125,
          "hz": 3.5625,
          "doors": [],
          "windows": [
            {
              "x": -3,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.25,
              "z": 3.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -3.1875,
              "z": 0.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -5.8125,
          "y": -1.125,
          "z": -5.125
        },
        {
          "x": 5.8125,
          "y": -1.125,
          "z": -5.125
        },
        {
          "x": -5.8125,
          "y": -1.125,
          "z": 5.125
        },
        {
          "x": 5.8125,
          "y": -1.125,
          "z": 5.125
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -2.9688,
          1.6563,
          -3.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.9688,
          4.9063,
          -3.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.2813,
          1.6563,
          -3.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.2813,
          4.9063,
          -3.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.9688,
          1.6563,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.9688,
          4.9063,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.2813,
          1.6563,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.2813,
          4.9063,
          3.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.4063,
          1.6563,
          -2.3438
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.4063,
          4.9063,
          -2.3438
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.4063,
          1.6563,
          2.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.4063,
          4.9063,
          2.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.7188,
          1.6563,
          -2.3438
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.7188,
          4.9063,
          -2.3438
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.7188,
          1.6563,
          2.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.7188,
          4.9063,
          2.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5313,
          1.5313,
          -0.0938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      }
    ]
  },
  "c9_fpt_glass_alchemy_orangery": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "alchemical_orangery_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": 0.3438,
          "z": -0.2188,
          "hx": 3.9375,
          "hz": 3.1875,
          "doors": [
            {
              "x": 0.375,
              "z": 3.2188,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -2.4063,
              "z": 3.2188,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.0938,
              "z": 3.2188,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.5938,
              "z": -0.2188,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "biolume_herbarium_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 2.9375,
          "x": 0.3438,
          "z": -0.2188,
          "hx": 3.9375,
          "hz": 3.1875,
          "doors": [],
          "windows": [
            {
              "x": -2.4063,
              "z": 3.2188,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.0938,
              "z": 3.2188,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.5938,
              "z": -0.2188,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -5.7813,
          "y": -1.125,
          "z": -4.6563
        },
        {
          "x": 5.7813,
          "y": -1.125,
          "z": -4.6563
        },
        {
          "x": -5.7813,
          "y": -1.125,
          "z": 4.6563
        },
        {
          "x": 5.7813,
          "y": -1.125,
          "z": 4.6563
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -2.375,
          1.6563,
          -3.625
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.375,
          4.9063,
          -3.625
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          1.6563,
          -3.625
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          4.9063,
          -3.625
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.375,
          1.6563,
          3.25
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.375,
          4.9063,
          3.25
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          1.6563,
          3.25
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          4.9063,
          3.25
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.8125,
          4.9063,
          -2.0625
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.8125,
          4.9063,
          1.5625
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          1.6563,
          -2.0625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          4.9063,
          -2.0625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          1.6563,
          1.5625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          4.9063,
          1.5625
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.625,
          1.3125,
          -0.8438
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.82,
          1.15
        ],
        "tint": 13628903
      },
      {
        "position": [
          -5.625,
          1.3125,
          0.4063
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.82,
          1.15
        ],
        "tint": 13628903
      },
      {
        "position": [
          0.375,
          8.1875,
          0.6875
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          1.25,
          0.9
        ],
        "tint": 14284734
      },
      {
        "position": [
          0.375,
          8.1875,
          -1.0625
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          1.25,
          0.9
        ],
        "tint": 14284734
      }
    ]
  },
  "c9_fpt_grand_adventurers_guild": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "grand_guild_concourse_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.1875,
          "z": -0.5,
          "hx": 5.1875,
          "hz": 4.1875,
          "doors": [
            {
              "x": -0.1563,
              "z": 3.9375,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -4.1875,
              "z": 3.9375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.8125,
              "z": 3.9375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.25,
              "z": 0.5,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "cartography_charter_loft_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.3125,
          "x": -0.1875,
          "z": -0.5,
          "hx": 5.1875,
          "hz": 4.1875,
          "doors": [],
          "windows": [
            {
              "x": -4.1875,
              "z": 3.9375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.8125,
              "z": 3.9375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.25,
              "z": 0.5,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -6.8125,
          "y": -1.125,
          "z": -5.375
        },
        {
          "x": 6.8125,
          "y": -1.125,
          "z": -5.375
        },
        {
          "x": -6.8125,
          "y": -1.125,
          "z": 5.375
        },
        {
          "x": 6.8125,
          "y": -1.125,
          "z": 5.375
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -4.1563,
          1.6563,
          -4.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.1563,
          4.9063,
          -4.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8438,
          1.6563,
          -4.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8438,
          4.9063,
          -4.9063
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.1563,
          1.6563,
          3.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.1563,
          4.9063,
          3.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8438,
          1.6563,
          3.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.8438,
          4.9063,
          3.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5938,
          1.6563,
          -3.3438
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5938,
          4.9063,
          -3.3438
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5938,
          1.6563,
          2.2813
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5938,
          4.9063,
          2.2813
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2813,
          1.6563,
          -3.3438
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2813,
          4.9063,
          -3.3438
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2813,
          1.6563,
          2.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2813,
          4.9063,
          2.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          6.5313,
          1.7188,
          -0.4688
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.938,
          1.188
        ],
        "tint": 14216952
      }
    ],
    "clothParts": [
      {
        "position": [
          -2.0625,
          4.5,
          4.2813
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.85,
          2.35
        ],
        "tint": 8202532,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 0
      },
      {
        "position": [
          1.6875,
          4.5,
          4.2813
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.85,
          2.35
        ],
        "tint": 12092973,
        "pin": "top",
        "amplitude": 0.12,
        "phase": 0.77
      }
    ]
  },
  "c9_fpt_harbor_beacon_lighthouse": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -4.5,
          "y": -1.125,
          "z": -4.3125
        },
        {
          "x": 4.5,
          "y": -1.125,
          "z": -4.3125
        },
        {
          "x": -4.5,
          "y": -1.125,
          "z": 4.3125
        },
        {
          "x": 4.5,
          "y": -1.125,
          "z": 4.3125
        }
      ]
    }
  },
  "c9_fpt_open_flame_kitchen_stage": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -4.0625,
          "y": -1.125,
          "z": -3.3125
        },
        {
          "x": 4.0625,
          "y": -1.125,
          "z": -3.3125
        },
        {
          "x": -4.0625,
          "y": -1.125,
          "z": 3.3125
        },
        {
          "x": 4.0625,
          "y": -1.125,
          "z": 3.3125
        }
      ]
    }
  },
  "c9_fpt_provenance_vault_hall": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "provenance_relic_gallery_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": -0.1875,
          "z": 0.0625,
          "hx": 5.125,
          "hz": 4.375,
          "doors": [
            {
              "x": -0.1563,
              "z": 4.6875,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -4.125,
              "z": 4.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.75,
              "z": 4.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.1875,
              "z": 1.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "regalia_archive_salon_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.1875,
          "x": -0.1875,
          "z": 0.0625,
          "hx": 5.125,
          "hz": 4.375,
          "doors": [],
          "windows": [
            {
              "x": -4.125,
              "z": 4.6875,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.75,
              "z": 4.6875,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -4.1875,
              "z": 1.25,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -6.625,
          "y": -1.125,
          "z": -6.125
        },
        {
          "x": 6.625,
          "y": -1.125,
          "z": -6.125
        },
        {
          "x": -6.625,
          "y": -1.125,
          "z": 6.125
        },
        {
          "x": 6.625,
          "y": -1.125,
          "z": 6.125
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -4.0938,
          1.6563,
          -4.5313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.0938,
          4.9063,
          -4.5313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.7813,
          1.6563,
          -4.5313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.7813,
          4.9063,
          -4.5313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.0938,
          1.6563,
          4.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -4.0938,
          4.9063,
          4.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.7813,
          1.6563,
          4.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.7813,
          4.9063,
          4.7188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5313,
          1.6563,
          -2.9688
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5313,
          4.9063,
          -2.9688
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5313,
          1.6563,
          3.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -5.5313,
          4.9063,
          3.0313
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2188,
          1.6563,
          -2.9688
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2188,
          4.9063,
          -2.9688
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2188,
          1.6563,
          3.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          5.2188,
          4.9063,
          3.0313
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          6.3438,
          1.6563,
          0.0938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -1.25,
          8.6875,
          1.2188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          1.15,
          0.92
        ],
        "tint": 16113331
      },
      {
        "position": [
          0.875,
          8.6875,
          1.2188
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          1.15,
          0.92
        ],
        "tint": 16113331
      },
      {
        "position": [
          -1.25,
          8.6875,
          -1.0313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          1.15,
          0.92
        ],
        "tint": 16113331
      },
      {
        "position": [
          0.875,
          8.6875,
          -1.0313
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          1.15,
          0.92
        ],
        "tint": 16113331
      }
    ]
  },
  "c9_fpt_silk_dye_tailor_house": {
    "interiorMode": "procedural",
    "shellSpec": {
      "mode": "procedural",
      "rooms": [
        {
          "id": "ground_hall_1f",
          "kind": "silk_dye_couture_salon_1f",
          "floorId": 0,
          "floorY": 0,
          "ceiling": 3.375,
          "x": 0.4063,
          "z": -0.625,
          "hx": 3.875,
          "hz": 3.3125,
          "doors": [
            {
              "x": 0.4375,
              "z": 2.9375,
              "hx": 1.1875,
              "hz": 0.1875
            }
          ],
          "windows": [
            {
              "x": -2.2813,
              "z": 2.9375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.0938,
              "z": 2.9375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.4688,
              "z": -0.5,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        },
        {
          "id": "upper_gallery_2f",
          "kind": "jacquard_loom_atelier_2f",
          "floorId": 1,
          "floorY": 3.5625,
          "ceiling": 3.0625,
          "x": 0.4063,
          "z": -0.625,
          "hx": 3.875,
          "hz": 3.3125,
          "doors": [],
          "windows": [
            {
              "x": -2.2813,
              "z": 2.9375,
              "hx": 0.375,
              "hz": 0.1563
            },
            {
              "x": 3.0938,
              "z": 2.9375,
              "hx": 0.375,
              "hz": 0.1563
            }
          ],
          "stairs": [
            {
              "x": -2.4688,
              "z": -0.5,
              "hx": 0.5625,
              "hz": 2.375
            }
          ]
        }
      ]
    },
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -5.7813,
          "y": -1.125,
          "z": -4.625
        },
        {
          "x": 5.7813,
          "y": -1.125,
          "z": -4.625
        },
        {
          "x": -5.7813,
          "y": -1.125,
          "z": 4.625
        },
        {
          "x": 5.7813,
          "y": -1.125,
          "z": 4.625
        }
      ]
    },
    "glassPanes": [
      {
        "position": [
          -2.25,
          1.6563,
          -4.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.25,
          4.9063,
          -4.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          1.6563,
          -4.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          4.9063,
          -4.1563
        ],
        "rotation": [
          0,
          3.141592653589793,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.25,
          1.6563,
          2.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -2.25,
          4.9063,
          2.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          1.6563,
          2.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          4.9063,
          2.9688
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.6875,
          4.9063,
          -2.5938
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          -3.6875,
          4.9063,
          1.2813
        ],
        "rotation": [
          0,
          -1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          1.6563,
          -2.5938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          4.9063,
          -2.5938
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          1.6563,
          1.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          4.5625,
          4.9063,
          1.2813
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          0.813,
          1.063
        ],
        "tint": 14216952
      },
      {
        "position": [
          3.125,
          4.75,
          4.3438
        ],
        "rotation": [
          0,
          0,
          0
        ],
        "size": [
          0.813,
          1
        ],
        "tint": 14216952
      }
    ],
    "clothParts": [
      {
        "position": [
          -5.2188,
          1.75,
          -1.25
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          1.35,
          1.75
        ],
        "tint": 7027310,
        "pin": "top",
        "amplitude": 0.14,
        "phase": 0
      },
      {
        "position": [
          -4.7188,
          1.75,
          0
        ],
        "rotation": [
          0,
          1.5707963267948966,
          0
        ],
        "size": [
          1.35,
          1.75
        ],
        "tint": 11879476,
        "pin": "top",
        "amplitude": 0.14,
        "phase": 0.77
      }
    ]
  },
  "c9_fpt_tiered_bard_theater": {
    "foundationMeta": {
      "skirtDepthMeters": 1.125,
      "slopeAnchors": [
        {
          "x": -5.5,
          "y": -1.125,
          "z": -4.5625
        },
        {
          "x": 5.5,
          "y": -1.125,
          "z": -4.5625
        },
        {
          "x": -5.5,
          "y": -1.125,
          "z": 4.5625
        },
        {
          "x": 5.5,
          "y": -1.125,
          "z": 4.5625
        }
      ]
    }
  }
});


let _v3ScopeSeq = 0;

function normalizeLa06HandleGroundY(handle) {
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

function makeLa11CompassOctagonXZ(a, b) {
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

function makeLa11RealmsCompassWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'main_octagonal_compass_basin',
        outlineXZ: makeLa11CompassOctagonXZ(1.72, 0.712),
        bottomY: coarse ? 0.375 : 0.3125,
        levelY: 0.75,
        rimY: coarse ? 1.0 : 0.9375,
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'upper_compass_catch_basin',
        outlineXZ: makeLa11CompassOctagonXZ(0.75, 0.311),
        bottomY: 2.375,
        levelY: 2.75,
        rimY: coarse ? 3.0 : 2.9375,
        waveM: 0.015,
      }),
      Object.freeze({
        id: 'crown_astrolabe_cup',
        outlineXZ: makeLa11CompassOctagonXZ(0.28, 0.116),
        bottomY: coarse ? 4.375 : 4.3125,
        levelY: 4.5625,
        rimY: coarse ? 4.75 : 4.6875,
        waveM: 0.01,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'apex_compass_jet',
        kind: 'jet',
        source: Object.freeze([0, 6.875, 0]),
        apexY: 7.45,
        receiver: 'crown_astrolabe_cup',
        landingXZ: Object.freeze([0, 0]),
        widthM: 0.08,
      }),
      Object.freeze({
        id: 'crown_lip_n',
        kind: 'cascade',
        source: Object.freeze([0, 4.5625, -0.4375]),
        receiver: 'upper_compass_catch_basin',
        landingXZ: Object.freeze([0, -0.54]),
        widthM: 0.18,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'crown_lip_s',
        kind: 'cascade',
        source: Object.freeze([0, 4.5625, 0.4375]),
        receiver: 'upper_compass_catch_basin',
        landingXZ: Object.freeze([0, 0.54]),
        widthM: 0.18,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'crown_lip_w',
        kind: 'cascade',
        source: Object.freeze([-0.4375, 4.5625, 0]),
        receiver: 'upper_compass_catch_basin',
        landingXZ: Object.freeze([-0.54, 0]),
        widthM: 0.18,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'crown_lip_e',
        kind: 'cascade',
        source: Object.freeze([0.4375, 4.5625, 0]),
        receiver: 'upper_compass_catch_basin',
        landingXZ: Object.freeze([0.54, 0]),
        widthM: 0.18,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'upper_lip_n',
        kind: 'cascade',
        source: Object.freeze([0, 2.75, -1]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([0, -1.22]),
        widthM: 0.26,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'upper_lip_s',
        kind: 'cascade',
        source: Object.freeze([0, 2.75, 1]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([0, 1.22]),
        widthM: 0.26,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'upper_lip_w',
        kind: 'cascade',
        source: Object.freeze([-1, 2.75, 0]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([-1.22, 0]),
        widthM: 0.26,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'upper_lip_e',
        kind: 'cascade',
        source: Object.freeze([1, 2.75, 0]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([1.22, 0]),
        widthM: 0.26,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'pedestal_spout_n',
        kind: 'pour',
        source: Object.freeze([0, 1.5, -0.6875]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([0, -1.05]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'pedestal_spout_s',
        kind: 'pour',
        source: Object.freeze([0, 1.5, 0.6875]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([0, 1.05]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'pedestal_spout_w',
        kind: 'pour',
        source: Object.freeze([-0.6875, 1.5, 0]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([-1.05, 0]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'pedestal_spout_e',
        kind: 'pour',
        source: Object.freeze([0.6875, 1.5, 0]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([1.05, 0]),
        widthM: 0.1,
      }),
    ]),
  });
}

const LA11_REALMS_COMPASS_WATER_LAYOUT_LOD0 = makeLa11RealmsCompassWaterLayout(0);

export function buildFreeportV3Landmark(id, ctx = {}) {
  const la03 = LA03_MODULES[id];
  if (la03) {
    return la03.build(ctx);
  }
  const la06 = LA06_MODULES[id];
  if (la06) {
    const handle = normalizeLa06HandleGroundY(la06.build(id, ctx));
    if (!handle.spec && la06.spec) handle.spec = la06.spec;
    if (!handle.facadePlan && la06.facadePlan) handle.facadePlan = la06.facadePlan;
    if (!handle.interiorMeta && la06.interiorMeta) handle.interiorMeta = la06.interiorMeta;
    if (id === 'c9_fpt_realms_compass_fountain') {
      handle.waterLayout = makeLa11RealmsCompassWaterLayout(ctx?.lodLevel ?? 0);
    }
    return handle;
  }
  if (W04_BUILDERS[id]) {
    return W04_BUILDERS[id](id, ctx);
  }
  if (W12_BUILDERS[id]) {
    return W12_BUILDERS[id](id, ctx);
  }
  if (HOUSE_CONFIGS[id]) {
    return buildFreeportHouse(id, ctx);
  }
  const fn = CIVIC_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Freeport V3 landmark id: ${id}`);
  }
  return fn(id, ctx);
}

function round4(n) {
  return +n.toFixed(4);
}

function buildAlignedSplitPortalColliders(id, halfW, halfD, topY, doorW, doorH, submergedShiftM = SUBMERGED_SHIFT_M) {
  const wallT = 0.25;
  const halfGap = round4(doorW * 0.5);
  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round4(minX), y: round4(minY), z: round4(minZ) }),
        max: Object.freeze({ x: round4(maxX), y: round4(maxY), z: round4(maxZ) }),
      }),
    });

  return Object.freeze([
    ...(submergedShiftM > 1e-4
      ? [mk('submerged_plinth', 'foundation_plinth', -halfW, -submergedShiftM, -halfD, halfW, 0, halfD)]
      : []),
    mk('front_left', 'wall_masonry', -halfW, 0, halfD - wallT, -halfGap, topY, halfD),
    mk('front_right', 'wall_masonry', halfGap, 0, halfD - wallT, halfW, topY, halfD),
    mk('front_lintel', 'door_lintel', -halfGap, doorH, halfD - wallT, halfGap, topY, halfD),
    mk('rear_wall', 'wall_masonry', -halfW, 0, -halfD, halfW, topY, -halfD + wallT),
    mk('west_wall', 'wall_masonry', -halfW, 0, -halfD + wallT, -halfW + wallT, topY, halfD - wallT),
    mk('east_wall', 'wall_masonry', halfW - wallT, 0, -halfD + wallT, halfW, topY, halfD - wallT),
  ]);
}

export function upgradeFreeportLandmarkEntry(entry, spec) {
  const la03 = LA03_MODULES[entry.id];
  const la06 = LA06_MODULES[entry.id];
  const laMod = la03 || la06;
  const voxelM = laMod ? (laMod.spec.voxelSizeMeters ?? FREEPORT_V3_VOXEL_M) : FREEPORT_V3_VOXEL_M;
  const isW04 = !laMod && Boolean(W04_BUILDERS[entry.id]);
  const isW12 = !laMod && Boolean(W12_BUILDERS[entry.id]);
  const submergedShiftM = la03
    ? 0
    : la06
      ? -(la06.spec.minY ?? -(la06.spec.grade * voxelM))
      : isW12
        ? SUBMERGED_W12_M
        : isW04
          ? SUBMERGED_W04_M
          : SUBMERGED_SHIFT_M;
  const span = FREEPORT_V3_MEASURED_SPANS[entry.id] || [160, 160, 140];
  const [w, h, d] = span.map((n) => +(n * voxelM).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);
  const maxY = +(h - submergedShiftM).toFixed(5);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: submergedShiftM === 0 ? 0 : +(-submergedShiftM).toFixed(5), z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });

  const houseCfg = laMod ? null : (W12_HOUSE_SPECS[entry.id] || W04_HOUSE_SPECS[entry.id] || HOUSE_CONFIGS[entry.id]);
  const isHouse = Boolean(houseCfg);
  const specDoorW = la03?.spec.doorClearWidthM ?? spec.doorClearWidthM;
  const specDoorH = la03?.spec.doorClearHeightM ?? spec.doorClearHeightM;
  const doorClearWidthM = isHouse ? Math.max(39 / 16, Math.min(specDoorW, w - 1.2)) : Math.min(specDoorW, w - 1.2);
  const doorClearHeightM = isHouse ? 52 / 16 : Math.min(specDoorH, Math.max(3.25, maxY - 1.0));
  const topWallY = round4(
    Math.min(
      maxY,
      la03
        ? (la03.spec.wallHeightM ?? maxY * 0.72)
        : la06
          ? (la06.spec.plate - la06.spec.grade) * voxelM
          : isHouse
            ? (houseCfg.plate - (isW12 ? GRADE_W12 : isW04 ? GRADE_W04 : 0)) * voxelM
            : maxY * 0.72
    )
  );

  const defaultColliders = buildAlignedSplitPortalColliders(
    entry.id,
    halfW,
    halfD,
    topWallY,
    doorClearWidthM,
    doorClearHeightM,
    submergedShiftM
  );
  const colliders =
    Array.isArray(laMod?.colliders) && laMod.colliders.length > 0
      ? laMod.colliders
      : Array.isArray(laMod?.buildingMeta?.colliders) && laMod.buildingMeta.colliders.length > 0
        ? laMod.buildingMeta.colliders
        : defaultColliders;

  const portals = Object.freeze(
    entry.buildingMeta.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: 0, y: round4(doorClearHeightM * 0.5), z: halfD }),
        width: doorClearWidthM,
        height: doorClearHeightM,
        thresholdY: 0,
      })
    )
  );

  const defaultFloors = Object.freeze(
    entry.buildingMeta.floors.map((fl, idx) => {
      const fy = idx === 0 ? 0 : idx === 1 ? 3.5625 : round4(idx * 3.5);
      return Object.freeze({
        ...fl,
        baseY: fy,
        topY: fy,
        y: fy,
        minX: round4(-halfW + 0.6),
        maxX: round4(halfW - 0.6),
        minZ: round4(-halfD + 0.6),
        maxZ: round4(halfD - 0.6),
        bounds: Object.freeze({
          min: Object.freeze({ x: round4(-halfW + 0.6), y: round4(fy - 0.15), z: round4(-halfD + 0.6) }),
          max: Object.freeze({ x: round4(halfW - 0.6), y: round4(fy + 0.05), z: round4(halfD - 0.6) }),
        }),
      });
    })
  );

  let floors = defaultFloors;
  let stories = entry.buildingMeta.stories;
  if (laMod?.buildingMeta) {
    if (Array.isArray(laMod.buildingMeta.floors) && laMod.buildingMeta.floors.length > 0) {
      floors = Object.freeze(
        laMod.buildingMeta.floors.map((fl, idx) => {
          const fy = typeof fl === 'number' ? fl : (fl.topY ?? fl.baseY ?? fl.y ?? 0);
          if (typeof fl === 'number') {
            return Object.freeze({
              floorId: idx,
              baseY: fy,
              topY: fy,
              y: fy,
              minX: round4(-halfW + 0.6),
              maxX: round4(halfW - 0.6),
              minZ: round4(-halfD + 0.6),
              maxZ: round4(halfD - 0.6),
            });
          }
          return Object.freeze({
            ...fl,
            floorId: fl.floorId ?? idx,
            baseY: fl.baseY ?? fy,
            topY: fl.topY ?? fy,
            y: fl.y ?? fy,
          });
        })
      );
      stories = Number.isFinite(laMod.buildingMeta.stories) ? laMod.buildingMeta.stories : floors.length;
    } else {
      const planVariant = laMod?.roomKit?.variants?.find((v) => v?.kind === 'plan' && Array.isArray(v.rooms) && v.rooms.length > 0);
      if (planVariant) {
        const byFloor = new Map();
        for (const r of planVariant.rooms) {
          const fid = r.floorId ?? 0;
          if (!byFloor.has(fid) && Number.isFinite(r.floorY)) byFloor.set(fid, r.floorY);
        }
        const sortedIds = [...byFloor.keys()].sort((a, b) => a - b);
        if (sortedIds.length > 0) {
          floors = Object.freeze(
            sortedIds.map((fid, idx) => {
              const fy = byFloor.get(fid);
              const baseFl = defaultFloors[idx] ?? defaultFloors[0] ?? {};
              return Object.freeze({
                ...baseFl,
                id: `${entry.id}_floor_${fid}`,
                floorId: fid,
                baseY: fy,
                topY: fy,
                y: fy,
                bounds: Object.freeze({
                  min: Object.freeze({ x: round4(-halfW + 0.6), y: round4(fy - 0.15), z: round4(-halfD + 0.6) }),
                  max: Object.freeze({ x: round4(halfW - 0.6), y: round4(fy + 0.05), z: round4(halfD - 0.6) }),
                }),
              });
            })
          );
          stories = Number.isFinite(laMod.buildingMeta.stories) ? laMod.buildingMeta.stories : floors.length;
        }
      } else if (Number.isFinite(laMod.buildingMeta.stories)) {
        stories = laMod.buildingMeta.stories;
      }
    }
  }

  const buildingMeta = Object.freeze({
    ...entry.buildingMeta,
    ...(laMod?.buildingMeta ?? {}),
    stories,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
  });

  const w04Meta = la03
    ? {
        spec: la03.spec,
        facadePlan: la03.facadePlan,
        interiorMeta: la03.interiorMeta,
        ...(la03.architecture ? { architecture: la03.architecture } : {}),
      }
    : la06
      ? {
          interiorMode: 'procedural',
          spec: la06.spec,
          facadePlan: la06.facadePlan,
          interiorMeta: la06.interiorMeta,
          ...(la06.architecture ? { architecture: la06.architecture } : {}),
          foundationMeta: Object.freeze({
            plinthDepthM: +submergedShiftM.toFixed(4),
            slopeAnchors: Object.freeze([
              Object.freeze({ x: +(-halfW).toFixed(4), y: +(-submergedShiftM).toFixed(5), z: +(-halfD).toFixed(4) }),
              Object.freeze({ x: +halfW.toFixed(4), y: +(-submergedShiftM).toFixed(5), z: +(-halfD).toFixed(4) }),
              Object.freeze({ x: +(-halfW).toFixed(4), y: +(-submergedShiftM).toFixed(5), z: +halfD.toFixed(4) }),
              Object.freeze({ x: +halfW.toFixed(4), y: +(-submergedShiftM).toFixed(5), z: +halfD.toFixed(4) }),
            ]),
          }),
          ...(la06.spec.waterBasin ? { waterBasin: la06.spec.waterBasin } : {}),
          ...(entry.id === 'c9_fpt_realms_compass_fountain'
            ? { waterLayout: LA11_REALMS_COMPASS_WATER_LAYOUT_LOD0 }
            : {}),
        }
      : (W12_STATIC_ENTRY_META[entry.id] || W04_STATIC_ENTRY_META[entry.id] || {});
  const monumentExtra =
    entry.id === 'c9_fpt_deepwell_collar_plaza'
      ? {
          monumentSlice: DEEPWELL_COLLAR_PLAZA_MONUMENT_SPEC,
          buildMonumentSlice: buildDeepwellCollarPlazaMonumentSlice,
        }
      : {};

  return upgrade(entry, buildFreeportV3Landmark, voxelM, span, {
    bounds,
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...w04Meta,
    ...monumentExtra,
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildFreeportV3Landmark(entry.id, ctx);
      if (handle && laMod?.architecture && !handle.architecture) {
        handle.architecture = laMod.architecture;
      }
      if (ctx.scope) {
        _v3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_v3ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }
      return handle;
    },
  });
}
