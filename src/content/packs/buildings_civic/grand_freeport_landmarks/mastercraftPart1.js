/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 02 (Carbon-09):
 * Full-pack 24/24 bespoke 1/16m (0.0625m) coastal & harbor architectural landmarks
 * for Greysail Grand Freeport (`pack_c9_grand_freeport_landmarks`).
 */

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

export const FREEPORT_V3_MEASURED_SPANS = Object.freeze({
  c9_fpt_harbor_beacon_lighthouse: [144, 252, 138],
  c9_fpt_airship_mooring_bridge: [202, 179, 109],
  c9_fpt_bronze_tide_clock_arch: [152, 163, 108],
  c9_fpt_octagonal_auction_hall: [193, 205, 167],
  c9_fpt_skylit_market_arcade: [198, 141, 134],
  c9_fpt_four_realms_exchange: [165, 161, 147],
  c9_fpt_grand_adventurers_guild: [205, 223, 175],
  c9_fpt_bounty_recruit_atrium: [152, 119, 132],
  c9_fpt_deepwell_collar_plaza: [188, 156, 178],
  c9_fpt_counterweight_winch_tower: [135, 213, 126],
  c9_fpt_expedition_supply_vault: [173, 136, 145],
  c9_fpt_estate_portal_pavilion: [132, 139, 110],
  c9_fpt_blueprint_model_wharf: [164, 123, 121],
  c9_fpt_freeport_land_chancery: [153, 177, 137],
  c9_fpt_waterwheel_master_smithy: [180, 171, 143],
  c9_fpt_glass_alchemy_orangery: [168, 151, 135],
  c9_fpt_silk_dye_tailor_house: [170, 152, 151],
  c9_fpt_seafront_grand_tavern: [189, 175, 174],
  c9_fpt_open_flame_kitchen_stage: [130, 111, 106],
  c9_fpt_tiered_bard_theater: [176, 123, 146],
  c9_fpt_provenance_vault_hall: [199, 191, 194],
  c9_fpt_realms_compass_fountain: [156, 124, 142],
  c9_fpt_cypress_sea_belvedere: [144, 132, 112],
  c9_fpt_breakwater_angling_pier: [184, 130, 102],
});

let _v3ScopeSeq = 0;

export function buildFreeportV3Landmark(id, ctx = {}) {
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

function buildAlignedSplitPortalColliders(id, halfW, halfD, topY, doorW, doorH) {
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
    mk('submerged_plinth', 'foundation_plinth', -halfW, -SUBMERGED_SHIFT_M, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_masonry', -halfW, 0, halfD - wallT, -halfGap, topY, halfD),
    mk('front_right', 'wall_masonry', halfGap, 0, halfD - wallT, halfW, topY, halfD),
    mk('front_lintel', 'door_lintel', -halfGap, doorH, halfD - wallT, halfGap, topY, halfD),
    mk('rear_wall', 'wall_masonry', -halfW, 0, -halfD, halfW, topY, -halfD + wallT),
    mk('west_wall', 'wall_masonry', -halfW, 0, -halfD + wallT, -halfW + wallT, topY, halfD - wallT),
    mk('east_wall', 'wall_masonry', halfW - wallT, 0, -halfD + wallT, halfW, topY, halfD - wallT),
  ]);
}

export function upgradeFreeportLandmarkEntry(entry, spec) {
  const span = FREEPORT_V3_MEASURED_SPANS[entry.id] || [160, 160, 140];
  const [w, h, d] = span.map((n) => +(n * FREEPORT_V3_VOXEL_M).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);
  const maxY = +(h - SUBMERGED_SHIFT_M).toFixed(5);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: -SUBMERGED_SHIFT_M, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });

  const isHouse = Boolean(HOUSE_CONFIGS[entry.id]);
  const doorClearWidthM = isHouse ? Math.max(39 / 16, Math.min(spec.doorClearWidthM, w - 1.2)) : Math.min(spec.doorClearWidthM, w - 1.2);
  const doorClearHeightM = isHouse ? 52 / 16 : Math.min(spec.doorClearHeightM, Math.max(3.25, maxY - 1.0));
  const topWallY = round4(Math.min(maxY, isHouse ? HOUSE_CONFIGS[entry.id].plate * FREEPORT_V3_VOXEL_M : maxY * 0.72));

  const colliders = buildAlignedSplitPortalColliders(
    entry.id,
    halfW,
    halfD,
    topWallY,
    doorClearWidthM,
    doorClearHeightM
  );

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

  const floors = Object.freeze(
    entry.buildingMeta.floors.map((fl, idx) => {
      const fy = idx === 0 ? 0 : idx === 1 ? 3.5625 : round4(idx * 3.5);
      return Object.freeze({
        ...fl,
        baseY: fy,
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

  const buildingMeta = Object.freeze({
    ...entry.buildingMeta,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
  });

  return upgrade(entry, buildFreeportV3Landmark, FREEPORT_V3_VOXEL_M, span, {
    bounds,
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildFreeportV3Landmark(entry.id, ctx);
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
