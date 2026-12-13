/**
 * src/world/InteriorPropsAndMicroDetails.js
 * Chronicles of the Cinder Crown - V16 Expanded 36-Class World, Outskirts, Territory Border,
 * Neutral Enclave & Battlefield Micro-Voxel Prop Archetype Library (0.06m - 0.08m)
 *
 * Capabilities:
 *   1. Preserves and re-exports 100% of existing set-pieces, polymorphic wayside classes,
 *      shared 6-tier physical PBR materials, and SetPieceInstancer3D from
 *      ./expansions/InteriorPropsAndMicroDetails.js.
 *   2. Adds 36 brand-new grounded micro-voxel (0.06m - 0.08m) open-world prop archetypes
 *      in WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES:
 *        A. Territory Boundary & Heraldic Banner Monuments (8 classes)
 *        B. Town Street, Workshop & Livelihood Props (14 classes)
 *        C. Neutral Faction Enclave, Expedition & Battlefield Props (14 classes)
 *   3. Strictly enforces weathered, low-saturation earthy wood, wrought iron, aged bronze,
 *      terracotta, ashlar stone, slate, and unbleached ochre/linen palettes (0 harsh high-saturation
 *      red/blue color clashes) and a -0.42m stepped stone/earth foundation plinth below Y = 0
 *      so slopes never expose floating corners.
 *   4. Exports buildWorldPropArchetype3D(propType, options) and
 *      buildOutskirtsAndEnclavePropsForMacroWorld(macroGraph, options) for causal placement
 *      across settlement territory influence belts, neutral enclaves, and highway choke points
 *      with 0 road-center obstruction and 0 water/lava overlap.
 *
 * Hygiene Contract:
 *   ZERO Unicode emojis and ZERO spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import { PolymorphicEntityBase, GLOBAL_CONTENT_REGISTRY } from '../registry/PolymorphicBaseClasses.js';
import {
  SET_PIECE_GEOMETRY_CACHE,
  PROP_PBR_MATERIAL_SPECS,
  PROP_PBR_MATERIAL_TIERS,
  getSharedPropMaterials,
  SET_PIECE_BY_ID,
  SET_PIECE_LIBRARY,
  SetPieceInstancer3D,
  WaysideAndTerritoryMicroPropBase,
  WAYSIDE_AND_TERRITORY_PROP_CLASSES,
  WAYSIDE_AND_TERRITORY_PROP_LIST,
  WAYSIDE_AND_TERRITORY_PROP_CATALOG,
  buildCausalRoadAndBorderPropsForMacroWorld,
} from './expansions/InteriorPropsAndMicroDetails.js';

export * from './expansions/InteriorPropsAndMicroDetails.js';
export default SetPieceInstancer3D;

/* ============================================================================
 * 1. Physical PBR Tier Tags & Muted Realistic Earthy Palettes (0 Harsh Red/Blue)
 * ========================================================================== */

const TIER_IDX_POLISHED_STEEL = 0;
const TIER_IDX_GILDED_BRASS = 1;
const TIER_IDX_FORGED_IRON = 2;
const TIER_IDX_OAK_TIMBER = 3;
const TIER_IDX_WOVEN_FABRIC = 4;
const TIER_IDX_CERAMIC_STONE = 5;

const FLAG_STEEL = ((TIER_IDX_POLISHED_STEEL + 1) << 2) | MAT_METAL;
const FLAG_BRASS = ((TIER_IDX_GILDED_BRASS + 1) << 2) | MAT_METAL;
const FLAG_IRON = ((TIER_IDX_FORGED_IRON + 1) << 2) | MAT_METAL;
const FLAG_TIMBER = ((TIER_IDX_OAK_TIMBER + 1) << 2) | MAT_MATTE;
const FLAG_FABRIC = ((TIER_IDX_WOVEN_FABRIC + 1) << 2) | MAT_MATTE;
const FLAG_STONE = ((TIER_IDX_CERAMIC_STONE + 1) << 2) | MAT_MATTE;
const FLAG_GLOW = MAT_EMISSIVE;

const PAL = Object.freeze({
  OAK_MID: 0x6b4d34,
  OAK_DARK: 0x543b27,
  OAK_LIGHT: 0x7d5d41,
  CEDAR_DARK: 0x4b3626,
  CEDAR_SHINGLE: 0x5c4432,
  BARK_UMBER: 0x453324,
  BIRCH_BARK: 0xb8b0a2,
  HEARTWOOD: 0x9c7e5a,

  ASHLAR_LIGHT: 0x948d82,
  ASHLAR_MID: 0x80796f,
  ASHLAR_DARK: 0x69635a,
  MOSS_STONE: 0x616856,
  MOSS_CREST: 0x586649,
  SLATE_TILE: 0x545b5f,
  SLATE_DARK: 0x444a4e,
  BASALT_DARK: 0x454347,
  BASALT_MID: 0x575459,
  RAMMED_EARTH: 0x7a6853,

  TERRACOTTA: 0x91583f,
  TERRACOTTA_DARK: 0x784732,
  TERRACOTTA_LIGHT: 0xa3694e,

  IRON_DARK: 0x383b40,
  IRON_MID: 0x4c5057,
  STEEL_BLADE: 0x8d9399,
  STEEL_EDGE: 0xa4aab0,
  BRASS_AGED: 0x9e7d47,
  BRONZE_PATINA: 0x7d6844,
  COPPER_WARM: 0x966143,

  LINEN_CREAM: 0xcfc2ab,
  BURLAP_TAN: 0xb09a78,
  OCHRE_CLOTH: 0xa88450,
  RUST_BANNER: 0x824c3b,
  SAGE_HERB: 0x687359,
  STRAW_GOLD: 0xb89b5c,
  HIDE_TAWNY: 0x96714d,
  BONE_AGED: 0xc9c0af,
  WATER_DARK: 0x485b61,

  GLOW_EMBER: 0xe37a36,
  GLOW_LANTERN: 0xf0b565,
  GLOW_MOONSTONE: 0xb4d6cf,

  // V18 Light-Anime Isekai & Dungeon Meshi Ecological Palettes (Painterly Muted Harmony)
  RUBY_GARNET: 0x8a3b36,
  CHILI_RUSSET: 0x944838,
  SCORPION_SHELL: 0x8c4435,
  MANA_COBALT_MUTED: 0x456682,
  SLIME_TEAL: 0x4d8a87,
  SLIME_MINT: 0x74aba0,
  AMETHYST_DEEP: 0x5c4770,
  AMETHYST_MID: 0x786091,
  CREAM_BROTH: 0xe0d5bc,
  SHROOM_CAP_TAN: 0x9c7756,
  SHROOM_CAP_DUSK: 0x5d6775,
  LEEK_GREEN: 0x607a4e,
  MANDRAKE_ROOT: 0xb5956b,
  MANDRAKE_LEAF: 0x547047,
  GOLD_HOARD: 0xc49c45,
  GOLD_BRIGHT: 0xd9ba68,
  SILVER_RANK: 0xa6acb2,
  PETRIFIED_STONE: 0x868883,
  PETRIFIED_SHADOW: 0x676a65,
  CHARCOAL_CLOTH: 0x33353b,
  ABYSS_VIOLET_CLOTH: 0x4a3b54,

  GLOW_ASTRAL_CYAN: 0x78d4cf,
  GLOW_AMETHYST: 0xb08ae0,
  GLOW_BIOLUM_SHROOM: 0x7ad4b4,
  GLOW_RUBY_POTION: 0xd4584c,
  GLOW_MANA_AZURE: 0x68b4d8,
  GLOW_EMERALD_ALCHEM: 0x7cc778,

  // V19 Weathered Shabby Street, Storefront, Harbor Wharf & Cozy Leased Pet Home Palettes
  ROTTED_TIMBER: 0x433529,
  MUD_RUT_BROWN: 0x4f3e2e,
  MUD_WET_DARK: 0x3b2f24,
  COBWEB_SILK: 0xc8c5bd,
  RUST_IRON_FLAKED: 0x6b4534,
  BARNACLE_LIME: 0xaba696,
  BAMBOO_GOLDEN: 0xa68d56,
  BAMBOO_AGED: 0x877246,
  CRUSHED_ICE_WHITE: 0xd4e2e6,
  SILVER_FISH_SCALE: 0x9aa8b2,
  WICKER_WARM: 0x9e7a4c,
  CERAMIC_GLAZE_CREAM: 0xd9cfc0,
  JERKY_DRIED_MEAT: 0x733a2d,
  WOOL_TERRACOTTA: 0x96523e,
  WOOL_MUSTARD: 0xb8924f,
  WOOL_INDIGO_MUTED: 0x465569,
  CHALK_SLATE_BOARD: 0x353b3e,
  CHALK_SCRIPT_IVORY: 0xd6d0c2,
  CANDLE_WAX_IVORY: 0xe3d8c1,
  LAVENDER_DRIED: 0x766582,
  STEAM_MIST_PALE: 0xd2d8dc,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3i(x, y, z, seed = 131) {
  let n = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 374761393);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >>> 16) & 0xff) * factor), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 0xff) * factor), 0, 255);
  const b = clamp(Math.round((hex & 0xff) * factor), 0, 255);
  return (r << 16) | (g << 8) | b;
}

/* ============================================================================
 * 2. Metric Micro-Voxel Prop Painter & 6-Tier PBR Contact-AO Geometry Compiler
 * ========================================================================== */

class WorldPropPainter {
  constructor(boundsM, voxelSize = 0.065) {
    this.voxelSize = clamp(Number(voxelSize) || 0.065, 0.045, 0.095);
    this.invVs = 1.0 / this.voxelSize;
    this.minX = boundsM.minX;
    this.maxX = boundsM.maxX;
    this.minY = boundsM.minY;
    this.maxY = boundsM.maxY;
    this.minZ = boundsM.minZ;
    this.maxZ = boundsM.maxZ;
    this.sx = Math.max(4, Math.ceil((this.maxX - this.minX) * this.invVs));
    this.sy = Math.max(4, Math.ceil((this.maxY - this.minY) * this.invVs));
    this.sz = Math.max(4, Math.ceil((this.maxZ - this.minZ) * this.invVs));
    this.volume = new MicroVoxelVolume(this.sx, this.sy, this.sz);
  }

  _ix(x) {
    return Math.floor((x - this.minX) * this.invVs);
  }

  _iy(y) {
    return Math.floor((y - this.minY) * this.invVs);
  }

  _iz(z) {
    return Math.floor((z - this.minZ) * this.invVs);
  }

  boxM(x0, y0, z0, x1, y1, z1, hexOrFn, flag = FLAG_STONE) {
    const ix0 = clamp(this._ix(Math.min(x0, x1)), 0, this.sx - 1);
    const ix1 = clamp(this._ix(Math.max(x0, x1) - 1e-5), 0, this.sx - 1);
    const iy0 = clamp(this._iy(Math.min(y0, y1)), 0, this.sy - 1);
    const iy1 = clamp(this._iy(Math.max(y0, y1) - 1e-5), 0, this.sy - 1);
    const iz0 = clamp(this._iz(Math.min(z0, z1)), 0, this.sz - 1);
    const iz1 = clamp(this._iz(Math.max(z0, z1) - 1e-5), 0, this.sz - 1);
    const isFn = typeof hexOrFn === 'function';
    const vs = this.voxelSize;

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const col = isFn ? hexOrFn(wx, wy, wz, ix, iy, iz) : hexOrFn;
          if (col === 0) this.volume.set(ix, iy, iz, 0);
          else this.volume.set(ix, iy, iz, col, flag);
        }
      }
    }
    return this;
  }

  stoneBoxM(x0, y0, z0, x1, y1, z1, baseHex = PAL.ASHLAR_MID, mortarHex = PAL.ASHLAR_DARK, seed = 101) {
    return this.boxM(
      x0,
      y0,
      z0,
      x1,
      y1,
      z1,
      (wx, wy, wz, ix, iy, iz) => {
        const course = Math.floor((wy + 16.0) / 0.19);
        const fy = (wy + 16.0) / 0.19 - course;
        const stag = (course & 1) * 0.18;
        const cell = Math.floor((wx + wz + stag + 32.0) / 0.34);
        const fu = (wx + wz + stag + 32.0) / 0.34 - cell;
        if (fy < 0.14 || fu < 0.12) return mortarHex;
        const j = 0.92 + 0.15 * hash3i(cell, course, iz >> 2, seed);
        return shadeHex(baseHex, j);
      },
      FLAG_STONE
    );
  }

  woodBoxM(x0, y0, z0, x1, y1, z1, baseHex = PAL.OAK_MID, seed = 207) {
    return this.boxM(
      x0,
      y0,
      z0,
      x1,
      y1,
      z1,
      (_wx, _wy, _wz, ix, iy, iz) => {
        const g = 0.92 + 0.14 * hash3i(ix >> 1, iy >> 1, iz >> 1, seed);
        return shadeHex(baseHex, g);
      },
      FLAG_TIMBER
    );
  }

  cylinderM(cx, y0, y1, cz, rOuter, rInner = 0, hexOrFn = PAL.ASHLAR_MID, flag = FLAG_STONE) {
    const ix0 = clamp(this._ix(cx - rOuter), 0, this.sx - 1);
    const ix1 = clamp(this._ix(cx + rOuter), 0, this.sx - 1);
    const iy0 = clamp(this._iy(Math.min(y0, y1)), 0, this.sy - 1);
    const iy1 = clamp(this._iy(Math.max(y0, y1) - 1e-5), 0, this.sy - 1);
    const iz0 = clamp(this._iz(cz - rOuter), 0, this.sz - 1);
    const iz1 = clamp(this._iz(cz + rOuter), 0, this.sz - 1);
    const rOutSq = rOuter * rOuter;
    const rInSq = rInner > 0 ? rInner * rInner : -1;
    const isFn = typeof hexOrFn === 'function';
    const vs = this.voxelSize;

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        const dz = wz - cz;
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const dx = wx - cx;
          const dSq = dx * dx + dz * dz;
          if (dSq <= rOutSq && dSq >= rInSq) {
            const col = isFn ? hexOrFn(wx, wy, wz, ix, iy, iz) : hexOrFn;
            if (col !== 0) this.volume.set(ix, iy, iz, col, flag);
          }
        }
      }
    }
    return this;
  }

  sphereOrEllipsoidM(cx, cy, cz, rx, ry, rz, hexOrFn, flag = FLAG_STONE) {
    const ix0 = clamp(this._ix(cx - rx), 0, this.sx - 1);
    const ix1 = clamp(this._ix(cx + rx), 0, this.sx - 1);
    const iy0 = clamp(this._iy(cy - ry), 0, this.sy - 1);
    const iy1 = clamp(this._iy(cy + ry), 0, this.sy - 1);
    const iz0 = clamp(this._iz(cz - rz), 0, this.sz - 1);
    const iz1 = clamp(this._iz(cz + rz), 0, this.sz - 1);
    const isFn = typeof hexOrFn === 'function';
    const vs = this.voxelSize;

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      const ny = (wy - cy) / Math.max(0.02, ry);
      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.minZ + (iz + 0.5) * vs;
        const nz = (wz - cz) / Math.max(0.02, rz);
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.minX + (ix + 0.5) * vs;
          const nx = (wx - cx) / Math.max(0.02, rx);
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const col = isFn ? hexOrFn(wx, wy, wz, ix, iy, iz) : hexOrFn;
            if (col !== 0) this.volume.set(ix, iy, iz, col, flag);
          }
        }
      }
    }
    return this;
  }

  coneOrPyramidM(cx, cz, yBase, heightM, rBase, rTop, octagonal, hexOrFn, flag = FLAG_STONE) {
    const iy0 = clamp(this._iy(yBase), 0, this.sy - 1);
    const iy1 = clamp(this._iy(yBase + heightM), 0, this.sy - 1);
    const vs = this.voxelSize;
    const isFn = typeof hexOrFn === 'function';

    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      const t = clamp((wy - yBase) / Math.max(0.02, heightM), 0, 1);
      const r = rBase + (rTop - rBase) * t;
      const ix0 = clamp(this._ix(cx - r - vs), 0, this.sx - 1);
      const ix1 = clamp(this._ix(cx + r + vs), 0, this.sx - 1);
      const iz0 = clamp(this._iz(cz - r - vs), 0, this.sz - 1);
      const iz1 = clamp(this._iz(cz + r + vs), 0, this.sz - 1);
      for (let iz = iz0; iz <= iz1; iz++) {
        const dz = Math.abs(this.minZ + (iz + 0.5) * vs - cz);
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = Math.abs(this.minX + (ix + 0.5) * vs - cx);
          const d = octagonal ? Math.max(dx, dz, (dx + dz) * 0.7071) : Math.hypot(dx, dz);
          if (d <= r) {
            const col = isFn ? hexOrFn(this.minX + (ix + 0.5) * vs, wy, this.minZ + (iz + 0.5) * vs, t) : hexOrFn;
            if (col !== 0) this.volume.set(ix, iy, iz, col, flag);
          }
        }
      }
    }
    return this;
  }

  lineM(ax, ay, az, bx, by, bz, radiusM, hexColor, flag = FLAG_TIMBER) {
    const dist = Math.hypot(bx - ax, by - ay, bz - az);
    const steps = Math.max(2, Math.ceil(dist * this.invVs * 1.6));
    const rVox = clamp(Math.round(Math.min(0.65, Math.max(0.02, radiusM)) * this.invVs), 0, 10);
    const rSq = (rVox + 0.35) * (rVox + 0.35);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = this._ix(ax + (bx - ax) * t);
      const cy = this._iy(ay + (by - ay) * t);
      const cz = this._iz(az + (bz - az) * t);
      for (let dy = -rVox; dy <= rVox; dy++) {
        const iy = cy + dy;
        if (iy < 0 || iy >= this.sy) continue;
        for (let dz = -rVox; dz <= rVox; dz++) {
          const iz = cz + dz;
          if (iz < 0 || iz >= this.sz) continue;
          for (let dx = -rVox; dx <= rVox; dx++) {
            if (dx * dx + dy * dy + dz * dz <= rSq) {
              const ix = cx + dx;
              if (ix >= 0 && ix < this.sx) {
                this.volume.set(ix, iy, iz, hexColor, flag);
              }
            }
          }
        }
      }
    }
    return this;
  }

  gableRoofM(x0, x1, z0, z1, yEave, yRidge, ridgeAxis, tileHexA = PAL.SLATE_TILE, tileHexB = PAL.SLATE_DARK) {
    const vs = this.voxelSize;
    const span = ridgeAxis === 'x' ? Math.max(0.08, (z1 - z0) * 0.5) : Math.max(0.08, (x1 - x0) * 0.5);
    const mid = ridgeAxis === 'x' ? 0.5 * (z0 + z1) : 0.5 * (x0 + x1);
    const ix0 = clamp(this._ix(x0), 0, this.sx - 1);
    const ix1 = clamp(this._ix(x1), 0, this.sx - 1);
    const iz0 = clamp(this._iz(z0), 0, this.sz - 1);
    const iz1 = clamp(this._iz(z1), 0, this.sz - 1);

    for (let iz = iz0; iz <= iz1; iz++) {
      const wz = this.minZ + (iz + 0.5) * vs;
      for (let ix = ix0; ix <= ix1; ix++) {
        const wx = this.minX + (ix + 0.5) * vs;
        const d = ridgeAxis === 'x' ? Math.abs(wz - mid) : Math.abs(wx - mid);
        const u = clamp(1.0 - d / span, 0, 1);
        const topY = yEave + (yRidge - yEave) * u;
        const iy0 = clamp(this._iy(topY - 0.14), 0, this.sy - 1);
        const iy1 = clamp(this._iy(topY), 0, this.sy - 1);
        const row = Math.floor(u * 8);
        const col = (row & 1) === 0 ? tileHexA : tileHexB;
        for (let iy = iy0; iy <= iy1; iy++) {
          this.volume.set(ix, iy, iz, col, FLAG_STONE);
        }
      }
    }
    return this;
  }

  wheelM(cx, cy, cz, radiusM, halfThickM, axis = 'x', woodHex = PAL.OAK_DARK, rimHex = PAL.IRON_MID) {
    const steps = 32;
    for (let i = 0; i < steps; i++) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 1) / steps) * Math.PI * 2;
      if (axis === 'x') {
        this.lineM(cx, cy + Math.sin(a0) * radiusM, cz + Math.cos(a0) * radiusM, cx, cy + Math.sin(a1) * radiusM, cz + Math.cos(a1) * radiusM, halfThickM, rimHex, FLAG_IRON);
        this.lineM(cx, cy + Math.sin(a0) * (radiusM - 0.05), cz + Math.cos(a0) * (radiusM - 0.05), cx, cy + Math.sin(a1) * (radiusM - 0.05), cz + Math.cos(a1) * (radiusM - 0.05), halfThickM * 0.9, woodHex, FLAG_TIMBER);
      } else {
        this.lineM(cx + Math.cos(a0) * radiusM, cy + Math.sin(a0) * radiusM, cz, cx + Math.cos(a1) * radiusM, cy + Math.sin(a1) * radiusM, cz, halfThickM, rimHex, FLAG_IRON);
      }
    }
    for (let sp = 0; sp < 8; sp++) {
      const a = (sp / 8) * Math.PI * 2;
      if (axis === 'x') {
        this.lineM(cx, cy, cz, cx, cy + Math.sin(a) * (radiusM - 0.04), cz + Math.cos(a) * (radiusM - 0.04), halfThickM * 0.65, woodHex, FLAG_TIMBER);
      } else {
        this.lineM(cx, cy, cz, cx + Math.cos(a) * (radiusM - 0.04), cy + Math.sin(a) * (radiusM - 0.04), cz, halfThickM * 0.65, woodHex, FLAG_TIMBER);
      }
    }
    if (axis === 'x') {
      this.boxM(cx - halfThickM * 1.4, cy - 0.10, cz - 0.10, cx + halfThickM * 1.4, cy + 0.10, cz + 0.10, rimHex, FLAG_IRON);
    } else {
      this.boxM(cx - 0.10, cy - 0.10, cz - halfThickM * 1.4, cx + 0.10, cy + 0.10, cz + halfThickM * 1.4, rimHex, FLAG_IRON);
    }
    return this;
  }

  barrelM(cx, y0, heightM, cz, rMid, staveHex = PAL.OAK_MID, hoopHex = PAL.IRON_DARK) {
    const iy0 = clamp(this._iy(y0), 0, this.sy - 1);
    const iy1 = clamp(this._iy(y0 + heightM), 0, this.sy - 1);
    const vs = this.voxelSize;
    for (let iy = iy0; iy <= iy1; iy++) {
      const wy = this.minY + (iy + 0.5) * vs;
      const t = clamp((wy - y0) / Math.max(0.05, heightM), 0, 1);
      const bulge = 1.0 - 0.34 * (t - 0.5) * (t - 0.5);
      const r = rMid * bulge;
      const isHoop = (t > 0.14 && t < 0.23) || (t > 0.77 && t < 0.86);
      this.cylinderM(cx, wy - vs * 0.55, wy + vs * 0.55, cz, isHoop ? r + 0.015 : r, 0, isHoop ? hoopHex : staveHex, isHoop ? FLAG_IRON : FLAG_TIMBER);
    }
    return this;
  }

  /**
   * Stepped -0.44m grounded rubble/cobble/earth foundation plinth + surface apron skirt
   * guaranteeing 0 floating corners on sloped outskirts terrain.
   */
  groundedPlinthM(halfX, halfZ, theme = 'ashlar', seed = 401) {
    const topHex =
      theme === 'basalt'
        ? PAL.BASALT_MID
        : theme === 'earth'
          ? PAL.RAMMED_EARTH
          : theme === 'moss'
            ? PAL.MOSS_STONE
            : PAL.ASHLAR_MID;
    const lowHex =
      theme === 'basalt'
        ? PAL.BASALT_DARK
        : theme === 'earth'
          ? PAL.CEDAR_DARK
          : PAL.ASHLAR_DARK;

    // Deep sub-grade footing (-0.48m .. -0.14m)
    this.stoneBoxM(-halfX - 0.10, -0.48, -halfZ - 0.10, halfX + 0.10, -0.14, halfZ + 0.10, lowHex, PAL.BASALT_DARK, seed + 19);
    // Flush curb & compacted courtyard pad (-0.14m .. +0.05m)
    this.stoneBoxM(-halfX, -0.14, -halfZ, halfX, 0.05, halfZ, topHex, lowHex, seed);
    return this;
  }

  carveBoxM(x0, y0, z0, x1, y1, z1) {
    return this.boxM(x0, y0, z0, x1, y1, z1, 0);
  }

  indoorFloorPadM(halfX, halfZ, padHex = PAL.OAK_DARK, flag = FLAG_TIMBER) {
    return this.boxM(-halfX, -0.02, -halfZ, halfX, 0.02, halfZ, padHex, flag);
  }
}

function sliceGreedyGeometryIntoPropTiers(solidGeom, painter) {
  if (!solidGeom || !solidGeom.getAttribute('position') || solidGeom.getAttribute('position').count === 0) {
    return [];
  }
  const posAttr = solidGeom.getAttribute('position');
  const normAttr = solidGeom.getAttribute('normal');
  const colAttr = solidGeom.getAttribute('color');
  const uvAttr = solidGeom.getAttribute('uv');
  const cavAttr = solidGeom.getAttribute('aCavity');
  const idxAttr = solidGeom.getIndex();

  const vCount = posAttr.count;
  const quadCount = (vCount / 4) | 0;
  const posArr = posAttr.array;
  const normArr = normAttr.array;
  const colArr = colAttr.array;
  const uvArr = uvAttr.array;
  const cavArr = cavAttr ? cavAttr.array : new Float32Array(vCount);
  const idxArr = idxAttr.array;

  // Bake physical ground-contact & soffit Ambient Occlusion around Y = 0..0.32m
  for (let v = 0; v < vCount; v++) {
    const p3 = v * 3;
    const py = posArr[p3 + 1];
    const ny = normArr[p3 + 1];
    let occ = 0.0;
    if (py < 0.0) {
      occ = 0.34;
    } else if (py < 0.34) {
      const t = 1.0 - py / 0.34;
      occ = t * t * 0.32;
    }
    if (ny < -0.45 && py > 0.02 && py < 0.85) {
      occ = Math.min(0.46, occ + 0.20);
    }
    cavArr[v] = Math.min(0.95, cavArr[v] + occ);
    colArr[p3] *= 1.0 - occ * 1.02;
    colArr[p3 + 1] *= 1.0 - occ * 0.98;
    colArr[p3 + 2] *= 1.0 - occ * 0.88;
  }

  const vol = painter.volume;
  const vs = painter.voxelSize;
  const numTiers = PROP_PBR_MATERIAL_SPECS.length;
  const quadTiers = new Uint8Array(quadCount);
  const tierCounts = new Int32Array(numTiers);

  for (let q = 0; q < quadCount; q++) {
    const b = q * 12;
    const cx = 0.25 * (posArr[b] + posArr[b + 3] + posArr[b + 6] + posArr[b + 9]);
    const cy = 0.25 * (posArr[b + 1] + posArr[b + 4] + posArr[b + 7] + posArr[b + 10]);
    const cz = 0.25 * (posArr[b + 2] + posArr[b + 5] + posArr[b + 8] + posArr[b + 11]);
    const vx = clamp(Math.floor((cx - painter.minX - normArr[b] * vs * 0.5) / vs), 0, vol.sx - 1);
    const vy = clamp(Math.floor((cy - painter.minY - normArr[b + 1] * vs * 0.5) / vs), 0, vol.sy - 1);
    const vz = clamp(Math.floor((cz - painter.minZ - normArr[b + 2] * vs * 0.5) / vs), 0, vol.sz - 1);
    const raw = vol.data[vy * vol.strideY + vz * vol.strideZ + vx];
    const tag = (raw >>> 26) & 0x0f;
    const tIdx = tag >= 1 && tag <= 6 ? tag - 1 : TIER_IDX_CERAMIC_STONE;
    quadTiers[q] = tIdx;
    tierCounts[tIdx]++;
  }

  const slices = [];
  for (let tIdx = 0; tIdx < numTiers; tIdx++) {
    const qTotal = tierCounts[tIdx];
    if (qTotal <= 0) continue;
    const spec = PROP_PBR_MATERIAL_SPECS[tIdx];
    const tVCount = qTotal * 4;
    const tICount = qTotal * 6;
    const tPos = new Float32Array(qTotal * 12);
    const tNorm = new Float32Array(qTotal * 12);
    const tCol = new Float32Array(qTotal * 12);
    const tUv = new Float32Array(qTotal * 8);
    const tMetal = new Float32Array(tVCount);
    const tCav = new Float32Array(tVCount);
    const tIndices = tVCount <= 65535 ? new Uint16Array(tICount) : new Uint32Array(tICount);
    if (spec.isMetallic) tMetal.fill(1.0);

    let wq = 0;
    for (let q = 0; q < quadCount; q++) {
      if (quadTiers[q] !== tIdx) continue;
      const sP = q * 12;
      const dP = wq * 12;
      for (let k = 0; k < 12; k++) {
        tPos[dP + k] = posArr[sP + k];
        tNorm[dP + k] = normArr[sP + k];
        tCol[dP + k] = colArr[sP + k];
      }
      const sU = q * 8;
      const dU = wq * 8;
      for (let k = 0; k < 8; k++) tUv[dU + k] = uvArr[sU + k];
      const sV = q * 4;
      const dV = wq * 4;
      for (let k = 0; k < 4; k++) tCav[dV + k] = cavArr[sV + k];
      const sI = q * 6;
      const dI = wq * 6;
      for (let k = 0; k < 6; k++) tIndices[dI + k] = dV + (idxArr[sI + k] - sV);
      wq++;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(tNorm, 3));
    g.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(tUv, 2));
    g.setAttribute('aMetal', new THREE.BufferAttribute(tMetal, 1));
    g.setAttribute('aCavity', new THREE.BufferAttribute(tCav, 1));
    g.setIndex(new THREE.BufferAttribute(tIndices, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    slices.push({
      tierIndex: tIdx,
      tierKey: spec.key,
      quadCount: qTotal,
      geometry: g,
    });
  }
  return slices;
}

/* ============================================================================
 * 3. Sculptors for All 36 World, Outskirts, Enclave & Battlefield Archetypes
 * ========================================================================== */

const RAW_WORLD_OUTSKIRTS_ARCHETYPE_DEFS = [
  // ================= A. Territory Boundary & Banner Monuments (8) =================
  {
    id: 'kingdom_heraldic_boundary_obelisk',
    className: 'KingdomHeraldicBoundaryObelisk',
    nameZh: '王国浮雕纹章石界碑',
    nameEn: 'Kingdom Heraldic Relief Stone Boundary Obelisk',
    group: 'territory_boundary',
    voxelSize: 0.065,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.68, 0.68, 'ashlar', 101);
      p.stoneBoxM(-0.54, 0.05, -0.54, 0.54, 0.42, 0.54, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 102);
      p.stoneBoxM(-0.42, 0.42, -0.42, 0.42, 0.64, 0.42, PAL.ASHLAR_LIGHT, PAL.ASHLAR_MID, 103);
      p.coneOrPyramidM(0, 0, 0.64, 1.92, 0.36, 0.22, true, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.boxM(-0.20, 1.28, 0.24, 0.20, 1.84, 0.35, PAL.BRASS_AGED, FLAG_BRASS);
      p.boxM(-0.12, 1.40, 0.33, 0.12, 1.72, 0.38, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.stoneBoxM(-0.30, 2.54, -0.30, 0.30, 2.70, 0.30, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 104);
      p.coneOrPyramidM(0, 0, 2.70, 0.52, 0.26, 0.02, false, PAL.ASHLAR_LIGHT, FLAG_STONE);
    },
    bounds: { minX: -0.9, maxX: 0.9, minY: -0.48, maxY: 3.35, minZ: -0.9, maxZ: 0.9 },
  },
  {
    id: 'dwarven_rune_brazier_pillar',
    className: 'DwarvenRuneBrazierPillar',
    nameZh: '矮人赤铁符文火盆界柱',
    nameEn: 'Dwarven Hematite Rune Brazier Boundary Pillar',
    group: 'territory_boundary',
    voxelSize: 0.065,
    blockingRadius: 0.95,
    hasLight: true,
    lightConfig: { colorHex: 0xe3843b, intensity: 1.25, distance: 8.8, decay: 2.0, localOffset: { x: 0, y: 2.28, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.72, 0.72, 'basalt', 111);
      p.stoneBoxM(-0.56, 0.05, -0.56, 0.56, 0.44, 0.56, PAL.BASALT_MID, PAL.BASALT_DARK, 112);
      p.coneOrPyramidM(0, 0, 0.44, 1.38, 0.42, 0.34, true, PAL.BASALT_MID, FLAG_STONE);
      for (const ry of [0.76, 1.18, 1.56]) {
        p.boxM(-0.39, ry, -0.39, 0.39, ry + 0.09, 0.39, PAL.COPPER_WARM, FLAG_BRASS);
      }
      p.boxM(-0.08, 0.88, 0.34, 0.08, 1.48, 0.40, PAL.GLOW_EMBER, FLAG_GLOW);
      p.coneOrPyramidM(0, 0, 1.82, 0.36, 0.32, 0.56, true, PAL.IRON_DARK, FLAG_IRON);
      p.cylinderM(0, 2.06, 2.26, 0, 0.42, 0, PAL.GLOW_EMBER, FLAG_GLOW);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.78;
        p.boxM(Math.cos(a) * 0.48 - 0.06, 2.10, Math.sin(a) * 0.48 - 0.06, Math.cos(a) * 0.48 + 0.06, 2.38, Math.sin(a) * 0.48 + 0.06, PAL.IRON_MID, FLAG_IRON);
      }
    },
    bounds: { minX: -0.95, maxX: 0.95, minY: -0.48, maxY: 2.55, minZ: -0.95, maxZ: 0.95 },
  },
  {
    id: 'elven_moonstone_way_lantern',
    className: 'ElvenMoonstoneWayLantern',
    nameZh: '精灵苔石月光引路灯台',
    nameEn: 'Elven Moss-Stone Moonstone Wayfinding Lantern',
    group: 'territory_boundary',
    voxelSize: 0.06,
    blockingRadius: 0.85,
    hasLight: true,
    lightConfig: { colorHex: 0xb6dbd2, intensity: 1.05, distance: 8.2, decay: 2.0, localOffset: { x: 0.28, y: 2.18, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.62, 0.62, 'moss', 121);
      p.cylinderM(0, 0.05, 0.42, 0, 0.46, 0, PAL.MOSS_STONE, FLAG_STONE);
      p.coneOrPyramidM(0, 0, 0.42, 1.35, 0.28, 0.16, false, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.14, 0.55, 0.12, 0.20, 0.14, 0.18, PAL.MOSS_CREST, FLAG_STONE);
      p.lineM(0, 1.72, 0, 0.18, 2.46, 0, 0.08, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.lineM(0.18, 2.46, 0, 0.36, 2.38, 0, 0.065, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.coneOrPyramidM(0.36, 0, 2.22, 0.16, 0.20, 0.04, false, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.36, 2.04, 0, 0.14, 0.20, 0.14, PAL.GLOW_MOONSTONE, FLAG_GLOW);
      p.coneOrPyramidM(0.36, 0, 1.76, 0.12, 0.04, 0.13, false, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -0.85, maxX: 0.85, minY: -0.48, maxY: 2.68, minZ: -0.85, maxZ: 0.85 },
  },
  {
    id: 'nomad_prayer_ovoo_cairn',
    className: 'NomadPrayerOvooCairn',
    nameZh: '游牧风马布幡玛尼石敖包',
    nameEn: 'Nomad Wind-Horse Linen Pennant Stone Ovoo Cairn',
    group: 'territory_boundary',
    voxelSize: 0.068,
    blockingRadius: 1.22,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 1.02, 'earth', 131);
      p.coneOrPyramidM(0, 0, 0.05, 1.18, 0.88, 0.28, false, (wx, wy, wz) => {
        const h = hash3i(Math.floor(wx * 5), Math.floor(wy * 6), Math.floor(wz * 5), 133);
        return h < 0.35 ? PAL.ASHLAR_MID : h < 0.72 ? PAL.ASHLAR_DARK : PAL.MOSS_STONE;
      }, FLAG_STONE);
      p.cylinderM(0, 1.05, 2.95, 0, 0.075, 0, PAL.CEDAR_DARK, FLAG_TIMBER);
      // Bleached horn crown
      p.lineM(-0.04, 1.25, 0.24, -0.34, 1.56, 0.34, 0.055, PAL.BONE_AGED, FLAG_STONE);
      p.lineM(0.04, 1.25, 0.24, 0.34, 1.56, 0.34, 0.055, PAL.BONE_AGED, FLAG_STONE);
      // Muted ochre, unbleached linen, sage & weathered terracotta pennants (0 bright red/blue!)
      const flagColors = [PAL.LINEN_CREAM, PAL.OCHRE_CLOTH, PAL.SAGE_HERB, PAL.TERRACOTTA];
      for (let dir = 0; dir < 4; dir++) {
        const a = (dir / 4) * Math.PI * 2 + 0.35;
        const ex = Math.cos(a) * 0.82;
        const ez = Math.sin(a) * 0.82;
        p.lineM(0, 2.65, 0, ex, 1.15, ez, 0.035, PAL.BURLAP_TAN, FLAG_FABRIC);
        for (let f = 1; f <= 3; f++) {
          const t = f / 4;
          const fx = ex * t;
          const fz = ez * t;
          const fy = 2.65 + (1.15 - 2.65) * t;
          p.boxM(fx - 0.07, fy - 0.22, fz - 0.07, fx + 0.07, fy, fz + 0.07, flagColors[(dir + f) & 3], FLAG_FABRIC);
        }
      }
    },
    bounds: { minX: -1.2, maxX: 1.2, minY: -0.48, maxY: 3.1, minZ: -1.2, maxZ: 1.2 },
  },
  {
    id: 'druid_antler_moss_totem',
    className: 'DruidAntlerMossTotem',
    nameZh: '德鲁伊鹿角青苔石图腾',
    nameEn: 'Druid Stag-Antler and Moss-Stone Sanctuary Totem',
    group: 'territory_boundary',
    voxelSize: 0.065,
    blockingRadius: 0.95,
    hasLight: true,
    lightConfig: { colorHex: 0xd9b86c, intensity: 0.85, distance: 7.2, decay: 2.0, localOffset: { x: 0, y: 1.55, z: 0.18 } },
    sculpt(p) {
      p.groundedPlinthM(0.74, 0.74, 'moss', 141);
      p.stoneBoxM(-0.34, 0.05, -0.26, 0.34, 2.05, 0.26, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 142);
      p.sphereOrEllipsoidM(-0.24, 0.85, 0.16, 0.22, 0.36, 0.18, PAL.MOSS_CREST, FLAG_STONE);
      p.sphereOrEllipsoidM(0.22, 1.65, -0.14, 0.22, 0.28, 0.18, PAL.MOSS_CREST, FLAG_STONE);
      p.boxM(-0.38, 1.18, -0.30, 0.38, 1.32, 0.30, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0, 1.54, 0.20, 0.11, 0.15, 0.09, PAL.GLOW_LANTERN, FLAG_GLOW);
      // Branching stag antlers
      for (const s of [-1, 1]) {
        p.lineM(s * 0.14, 2.02, 0, s * 0.58, 2.52, 0.08, 0.06, PAL.BONE_AGED, FLAG_STONE);
        p.lineM(s * 0.58, 2.52, 0.08, s * 0.76, 2.92, 0.16, 0.05, PAL.BONE_AGED, FLAG_STONE);
        p.lineM(s * 0.38, 2.32, 0.05, s * 0.42, 2.74, 0.24, 0.045, PAL.BONE_AGED, FLAG_STONE);
        p.lineM(s * 0.56, 2.52, 0.08, s * 0.82, 2.68, -0.12, 0.045, PAL.BONE_AGED, FLAG_STONE);
      }
    },
    bounds: { minX: -1.0, maxX: 1.0, minY: -0.48, maxY: 3.1, minZ: -0.9, maxZ: 0.9 },
  },
  {
    id: 'monastic_carved_stone_lantern',
    className: 'MonasticCarvedStoneLantern',
    nameZh: '隐修院石雕禅灯笼',
    nameEn: 'Monastic Carved Granite Pagoda Sanctuary Lantern',
    group: 'territory_boundary',
    voxelSize: 0.06,
    blockingRadius: 0.84,
    hasLight: true,
    lightConfig: { colorHex: 0xefc078, intensity: 1.0, distance: 7.8, decay: 2.0, localOffset: { x: 0, y: 1.58, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.62, 0.62, 'ashlar', 151);
      p.coneOrPyramidM(0, 0, 0.05, 0.30, 0.50, 0.32, true, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.35, 1.24, 0, 0.18, 0, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.coneOrPyramidM(0, 0, 1.24, 0.18, 0.22, 0.38, true, PAL.ASHLAR_MID, FLAG_STONE);
      // Hollow lattice lantern chamber with warm candle core
      for (const sx of [-0.22, 0.22]) {
        for (const sz of [-0.22, 0.22]) {
          p.boxM(sx - 0.05, 1.42, sz - 0.05, sx + 0.05, 1.82, sz + 0.05, PAL.ASHLAR_LIGHT, FLAG_STONE);
        }
      }
      p.cylinderM(0, 1.46, 1.76, 0, 0.14, 0, PAL.GLOW_LANTERN, FLAG_GLOW);
      // Curved pagoda umbrella roof + lotus finial
      p.coneOrPyramidM(0, 0, 1.82, 0.36, 0.56, 0.12, true, PAL.SLATE_TILE, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 2.26, 0, 0.11, 0.14, 0.11, PAL.ASHLAR_LIGHT, FLAG_STONE);
    },
    bounds: { minX: -0.85, maxX: 0.85, minY: -0.48, maxY: 2.5, minZ: -0.85, maxZ: 0.85 },
  },
  {
    id: 'free_league_truce_banner_pole',
    className: 'FreeLeagueTruceBannerPole',
    nameZh: '自由商盟白赭双色停战旗杆',
    nameEn: 'Free Merchant League Ivory and Ochre Truce Banner Standard',
    group: 'territory_boundary',
    voxelSize: 0.065,
    blockingRadius: 0.88,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.64, 0.64, 'ashlar', 161);
      p.stoneBoxM(-0.42, 0.05, -0.42, 0.42, 0.52, 0.42, PAL.ASHLAR_LIGHT, PAL.ASHLAR_MID, 162);
      p.cylinderM(0, 0.50, 3.35, 0, 0.085, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.boxM(-0.12, 0.52, -0.12, 0.12, 0.70, 0.12, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(0, 3.44, 0, 0.12, 0.14, 0.12, PAL.BRASS_AGED, FLAG_BRASS);
      p.woodBoxM(-0.56, 3.06, -0.06, 0.56, 3.16, 0.06, PAL.OAK_MID, 163);
      // Warm unbleached ivory-linen & ochre-umber split truce banner with bronze scale emblem
      p.boxM(-0.46, 1.38, 0.02, 0.0, 3.06, 0.09, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.0, 1.54, 0.02, 0.46, 3.06, 0.09, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.boxM(-0.16, 2.24, 0.08, 0.16, 2.56, 0.13, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -0.85, maxX: 0.85, minY: -0.48, maxY: 3.65, minZ: -0.85, maxZ: 0.85 },
  },
  {
    id: 'hostile_skull_iron_cresset',
    className: 'HostileSkullIronCresset',
    nameZh: '敌对暗域黑铁颅骨火炬桩',
    nameEn: 'Hostile Dark-Domain Spiked Iron and Beast-Skull Cresset',
    group: 'territory_boundary',
    voxelSize: 0.065,
    blockingRadius: 0.90,
    hasLight: true,
    lightConfig: { colorHex: 0xd9682b, intensity: 1.2, distance: 8.5, decay: 2.0, localOffset: { x: 0, y: 2.18, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.66, 0.66, 'basalt', 171);
      p.coneOrPyramidM(0, 0, 0.05, 0.48, 0.52, 0.24, true, PAL.BASALT_DARK, FLAG_STONE);
      p.cylinderM(0, 0.48, 2.02, 0, 0.10, 0, PAL.IRON_DARK, FLAG_IRON);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        p.lineM(Math.cos(a) * 0.34, 0.12, Math.sin(a) * 0.34, Math.cos(a) * 0.10, 1.05, Math.sin(a) * 0.10, 0.05, PAL.IRON_MID, FLAG_IRON);
        p.lineM(Math.cos(a) * 0.12, 1.88, Math.sin(a) * 0.12, Math.cos(a) * 0.34, 2.42, Math.sin(a) * 0.34, 0.045, PAL.IRON_DARK, FLAG_IRON);
      }
      p.cylinderM(0, 1.98, 2.28, 0, 0.24, 0, PAL.GLOW_EMBER, FLAG_GLOW);
      // Horned beast skull mounted on front of iron pike
      p.sphereOrEllipsoidM(0, 1.42, 0.20, 0.16, 0.20, 0.16, PAL.BONE_AGED, FLAG_STONE);
      p.lineM(-0.12, 1.52, 0.22, -0.38, 1.76, 0.32, 0.045, PAL.BONE_AGED, FLAG_STONE);
      p.lineM(0.12, 1.52, 0.22, 0.38, 1.76, 0.32, 0.045, PAL.BONE_AGED, FLAG_STONE);
    },
    bounds: { minX: -0.88, maxX: 0.88, minY: -0.48, maxY: 2.6, minZ: -0.88, maxZ: 0.88 },
  },

  // ================= B. Town Market, Workshop & Livelihood Props (14) =================
  {
    id: 'wooden_two_wheel_handcart',
    className: 'WoodenTwoWheelHandcart',
    nameZh: '装满麻袋木桶的双轮木板推车',
    nameEn: 'Loaded Burlap-Sack and Barrel Two-Wheel Wooden Handcart',
    group: 'town_workshop_livelihood',
    voxelSize: 0.065,
    blockingRadius: 1.32,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.95, 1.24, 'earth', 201);
      p.wheelM(-0.66, 0.46, -0.10, 0.42, 0.055, 'x', PAL.OAK_DARK, PAL.IRON_MID);
      p.wheelM(0.66, 0.46, -0.10, 0.42, 0.055, 'x', PAL.OAK_DARK, PAL.IRON_MID);
      p.boxM(-0.72, 0.41, -0.15, 0.72, 0.51, -0.05, PAL.OAK_DARK, FLAG_TIMBER);
      // Plank cart bed & slatted side rails
      p.woodBoxM(-0.56, 0.50, -0.86, 0.56, 0.62, 0.58, PAL.OAK_MID, 202);
      p.woodBoxM(-0.58, 0.62, -0.86, -0.48, 0.98, 0.56, PAL.OAK_LIGHT, 203);
      p.woodBoxM(0.48, 0.62, -0.86, 0.58, 0.98, 0.56, PAL.OAK_LIGHT, 204);
      p.woodBoxM(-0.56, 0.62, -0.88, 0.56, 1.02, -0.78, PAL.OAK_DARK, 205);
      // Forward pulling handles resting on front prop leg
      p.lineM(-0.46, 0.55, 0.56, -0.42, 0.34, 1.14, 0.05, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.46, 0.55, 0.56, 0.42, 0.34, 1.14, 0.05, PAL.OAK_DARK, FLAG_TIMBER);
      p.woodBoxM(-0.44, 0.05, 0.98, -0.34, 0.36, 1.08, PAL.OAK_DARK, 206);
      p.woodBoxM(0.34, 0.05, 0.98, 0.44, 0.36, 1.08, PAL.OAK_DARK, 207);
      // Cargo: oak barrel + plump burlap grain sacks
      p.barrelM(-0.18, 0.62, 0.66, -0.36, 0.24, PAL.OAK_MID, PAL.IRON_DARK);
      p.sphereOrEllipsoidM(0.22, 0.80, -0.22, 0.22, 0.19, 0.30, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.04, 0.82, 0.22, 0.28, 0.18, 0.22, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -1.15, maxX: 1.15, minY: -0.48, maxY: 1.45, minZ: -1.42, maxZ: 1.42 },
  },
  {
    id: 'grain_sack_and_barrel_stack',
    className: 'GrainSackAndBarrelStack',
    nameZh: '粮袋与橡木酒桶金字塔堆',
    nameEn: 'Stacked Oak Cask and Burlap Grain-Sack Supply Pyramid',
    group: 'town_workshop_livelihood',
    voxelSize: 0.065,
    blockingRadius: 1.25,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.96, 'ashlar', 211);
      p.woodBoxM(-0.92, 0.05, -0.82, 0.92, 0.16, 0.82, PAL.OAK_DARK, 212);
      p.barrelM(-0.46, 0.16, 0.78, -0.26, 0.30, PAL.OAK_MID, PAL.IRON_DARK);
      p.barrelM(-0.44, 0.16, 0.78, 0.38, 0.30, PAL.OAK_LIGHT, PAL.IRON_DARK);
      p.barrelM(-0.45, 0.94, 0.68, 0.06, 0.26, PAL.OAK_MID, PAL.IRON_MID);
      // Pyramid of burlap grain sacks on right half
      p.sphereOrEllipsoidM(0.32, 0.34, -0.32, 0.32, 0.20, 0.24, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.34, 0.34, 0.24, 0.32, 0.20, 0.24, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.32, 0.66, -0.04, 0.29, 0.19, 0.26, PAL.OCHRE_CLOTH, FLAG_FABRIC);
    },
    bounds: { minX: -1.2, maxX: 1.2, minY: -0.48, maxY: 1.8, minZ: -1.15, maxZ: 1.15 },
  },
  {
    id: 'terracotta_amphora_wine_rack',
    className: 'TerracottaAmphoraWineRack',
    nameZh: '古陶双耳酒瓮木架',
    nameEn: 'Oak Timber Rack of Two-Handled Terracotta Wine Amphorae',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.08,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.66, 'ashlar', 221);
      for (const px of [-0.78, 0.0, 0.78]) {
        p.woodBoxM(px - 0.06, 0.05, -0.38, px + 0.06, 1.38, -0.26, PAL.OAK_DARK, 222);
        p.woodBoxM(px - 0.06, 0.05, 0.26, px + 0.06, 1.38, 0.38, PAL.OAK_DARK, 223);
      }
      for (const ry of [0.34, 0.96]) {
        p.woodBoxM(-0.84, ry, -0.38, 0.84, ry + 0.10, -0.24, PAL.OAK_MID, 224);
        p.woodBoxM(-0.84, ry, 0.24, 0.84, ry + 0.10, 0.38, PAL.OAK_MID, 225);
      }
      for (const ax of [-0.42, 0.42]) {
        for (const ay of [0.46, 1.08]) {
          p.sphereOrEllipsoidM(ax, ay + 0.18, 0, 0.20, 0.28, 0.20, PAL.TERRACOTTA, FLAG_STONE);
          p.cylinderM(ax, ay + 0.42, ay + 0.58, 0, 0.08, 0, PAL.TERRACOTTA_DARK, FLAG_STONE);
          p.cylinderM(ax, ay + 0.56, ay + 0.63, 0, 0.065, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
        }
      }
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.85, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'blacksmith_anvil_and_quench_trough',
    className: 'BlacksmithAnvilAndQuenchTrough',
    nameZh: '露天铁砧、锻锤与冒热气淬火石槽',
    nameEn: 'Outdoor Forged-Steel Anvil Stump and Stone Quench Trough',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.24,
    hasLight: true,
    lightConfig: { colorHex: 0xe07838, intensity: 0.72, distance: 6.2, decay: 2.0, localOffset: { x: -0.42, y: 0.92, z: 0.05 } },
    sculpt(p) {
      p.groundedPlinthM(1.08, 0.82, 'basalt', 231);
      // Heavy oak stump + London-pattern horned anvil
      p.cylinderM(-0.42, 0.05, 0.56, 0, 0.32, 0, PAL.BARK_UMBER, FLAG_TIMBER);
      p.boxM(-0.42 - 0.34, 0.36, -0.34, -0.42 + 0.34, 0.44, 0.34, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(-0.62, 0.56, -0.16, -0.22, 0.86, 0.16, PAL.IRON_MID, FLAG_IRON);
      p.boxM(-0.68, 0.84, -0.18, -0.14, 0.98, 0.18, PAL.STEEL_BLADE, FLAG_STEEL);
      p.coneOrPyramidM(-0.14, 0, 0.86, 0.10, 0.14, 0.03, false, PAL.STEEL_BLADE, FLAG_STEEL);
      p.lineM(-0.88, 0.91, 0, -0.66, 0.91, 0, 0.07, PAL.STEEL_BLADE, FLAG_STEEL);
      // Glowing hot iron bar + hammer on anvil face
      p.boxM(-0.56, 0.98, -0.04, -0.24, 1.03, 0.04, PAL.GLOW_EMBER, FLAG_GLOW);
      // Carved stone quench trough on right
      p.stoneBoxM(0.14, 0.05, -0.46, 0.88, 0.68, 0.46, PAL.ASHLAR_DARK, PAL.BASALT_DARK, 232);
      p.boxM(0.24, 0.24, -0.36, 0.78, 0.60, 0.36, PAL.WATER_DARK, FLAG_STONE);
    },
    bounds: { minX: -1.24, maxX: 1.24, minY: -0.48, maxY: 1.3, minZ: -0.98, maxZ: 0.98 },
  },
  {
    id: 'armorer_weapon_and_shield_rack',
    className: 'ArmorerWeaponAndShieldRack',
    nameZh: '长矛剑盾陈列木架',
    nameEn: 'Armorer Oak A-Frame Spear, Broadsword and Buckler Rack',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.15,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.68, 'ashlar', 241);
      for (const sx of [-0.78, 0.78]) {
        p.lineM(sx, 0.05, -0.34, sx, 1.56, 0, 0.065, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.34, sx, 1.56, 0, 0.065, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.woodBoxM(-0.86, 0.46, -0.18, 0.86, 0.56, 0.18, PAL.OAK_MID, 242);
      p.woodBoxM(-0.86, 1.24, -0.10, 0.86, 1.34, 0.10, PAL.OAK_MID, 243);
      // Upright spears & broadswords
      for (const wx of [-0.54, -0.18, 0.18, 0.54]) {
        p.cylinderM(wx, 0.14, 1.88, -0.04, 0.035, 0, PAL.OAK_LIGHT, FLAG_TIMBER);
        p.coneOrPyramidM(wx, -0.04, 1.88, 0.28, 0.065, 0.01, false, PAL.STEEL_BLADE, FLAG_STEEL);
      }
      // Two round bossed shields hung on front rail
      for (const [shX, rimCol] of [[-0.36, PAL.OCHRE_CLOTH], [0.36, PAL.RUST_BANNER]]) {
        p.wheelM(shX, 0.92, 0.20, 0.30, 0.04, 'z', rimCol, PAL.IRON_MID);
        p.sphereOrEllipsoidM(shX, 0.92, 0.24, 0.09, 0.09, 0.06, PAL.STEEL_BLADE, FLAG_STEEL);
      }
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 2.28, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'cobble_courtyard_winch_well',
    className: 'CobbleCourtyardWinchWell',
    nameZh: '带木绞盘瓦顶的石砌古井',
    nameEn: 'Cobblestone Courtyard Well with Oak Winch and Slate Canopy',
    group: 'town_workshop_livelihood',
    voxelSize: 0.065,
    blockingRadius: 1.22,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 1.04, 'ashlar', 251);
      p.cylinderM(0, 0.05, 0.84, 0, 0.78, 0.54, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.05, 0.48, 0, 0.54, 0, PAL.WATER_DARK, FLAG_STONE);
      p.cylinderM(0, 0.78, 0.90, 0, 0.83, 0.52, PAL.ASHLAR_LIGHT, FLAG_STONE);
      for (const sx of [-0.66, 0.66]) {
        p.woodBoxM(sx - 0.07, 0.84, -0.07, sx + 0.07, 2.18, 0.07, PAL.OAK_DARK, 252);
      }
      // Winch drum, iron crank, rope & bucket
      p.boxM(-0.62, 1.50, -0.08, 0.62, 1.66, 0.08, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.boxM(0.66, 1.54, -0.04, 0.82, 1.62, 0.24, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0, 1.50, 0, 0, 0.96, 0, 0.03, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.barrelM(0, 0.72, 0.26, 0, 0.14, PAL.OAK_MID, PAL.IRON_DARK);
      p.gableRoofM(-0.92, 0.92, -0.78, 0.78, 2.12, 2.68, 'x', PAL.SLATE_TILE, PAL.SLATE_DARK);
    },
    bounds: { minX: -1.2, maxX: 1.2, minY: -0.48, maxY: 2.82, minZ: -1.2, maxZ: 1.2 },
  },
  {
    id: 'town_bounty_notice_kiosk',
    className: 'TownBountyNoticeKiosk',
    nameZh: '四柱瓦顶皇榜告示亭柱',
    nameEn: 'Four-Post Terracotta-Roofed Town Bounty and Decree Kiosk',
    group: 'town_workshop_livelihood',
    voxelSize: 0.065,
    blockingRadius: 1.18,
    hasLight: true,
    lightConfig: { colorHex: 0xefb96b, intensity: 0.85, distance: 7.5, decay: 2.0, localOffset: { x: 0, y: 1.95, z: 0.55 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.98, 'ashlar', 261);
      for (const sx of [-0.68, 0.68]) {
        for (const sz of [-0.68, 0.68]) {
          p.stoneBoxM(sx - 0.12, 0.05, sz - 0.12, sx + 0.12, 0.32, sz + 0.12, PAL.ASHLAR_LIGHT, PAL.ASHLAR_DARK, 262);
          p.woodBoxM(sx - 0.07, 0.32, sz - 0.07, sx + 0.07, 2.22, sz + 0.07, PAL.OAK_DARK, 263);
        }
      }
      // Central octagonal notice board column pinned with parchment scrolls
      p.woodBoxM(-0.46, 0.78, -0.14, 0.46, 1.96, 0.14, PAL.OAK_MID, 264);
      p.boxM(-0.36, 1.04, 0.13, -0.04, 1.78, 0.18, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.06, 1.18, 0.13, 0.36, 1.74, 0.18, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.boxM(-0.24, 1.10, 0.17, -0.16, 1.18, 0.20, PAL.TERRACOTTA, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 2.02, 0.48, 0.08, 0.11, 0.08, PAL.GLOW_LANTERN, FLAG_GLOW);
      // Weathered antique terracotta 4-slope hip/pyramid roof
      p.coneOrPyramidM(0, 0, 2.18, 0.74, 1.02, 0.08, true, PAL.TERRACOTTA, FLAG_STONE);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 3.05, minZ: -1.18, maxZ: 1.18 },
  },
  {
    id: 'fish_and_meat_drying_timber_rack',
    aliases: ['fish_and_meat_drying_ timber_rack'],
    className: 'FishAndMeatDryingTimberRack',
    nameZh: '海港与边村晾晒鱼干熏肉木架',
    nameEn: 'Harbor and Hamlet A-Frame Salted-Fish and Smoked-Meat Drying Rack',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.16,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.72, 'earth', 271);
      for (const sx of [-0.84, 0.84]) {
        p.lineM(sx, 0.05, -0.44, sx, 1.92, 0, 0.06, PAL.CEDAR_DARK, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.44, sx, 1.92, 0, 0.06, PAL.CEDAR_DARK, FLAG_TIMBER);
      }
      p.lineM(-0.94, 1.84, 0, 0.94, 1.84, 0, 0.055, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.90, 1.18, 0.18, 0.90, 1.18, 0.18, 0.05, PAL.OAK_MID, FLAG_TIMBER);
      // Hanging cured fish & smoked meat cuts + salt basket beneath
      for (let i = -3; i <= 3; i++) {
        const fx = i * 0.22;
        p.boxM(fx - 0.05, 1.34, -0.04, fx + 0.05, 1.78, 0.04, (i & 1) === 0 ? PAL.BIRCH_BARK : PAL.TERRACOTTA_DARK, FLAG_FABRIC);
      }
      for (let i = -2; i <= 2; i++) {
        const fx = i * 0.28;
        p.boxM(fx - 0.05, 0.74, 0.14, fx + 0.05, 1.12, 0.22, PAL.BIRCH_BARK, FLAG_FABRIC);
      }
      p.cylinderM(-0.32, 0.05, 0.36, -0.12, 0.24, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 2.1, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'split_firewood_log_pile',
    className: 'SplitFirewoodLogPile',
    nameZh: '劈柴原木堆与伐木斧墩',
    nameEn: 'Stacked Split-Firewood Cord and Chopping Block with Axe',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.06, 0.76, 'earth', 281);
      for (const sx of [-0.88, 0.28]) {
        p.woodBoxM(sx - 0.05, 0.05, -0.34, sx + 0.05, 1.08, -0.24, PAL.CEDAR_DARK, 282);
        p.woodBoxM(sx - 0.05, 0.05, 0.24, sx + 0.05, 1.08, 0.34, PAL.CEDAR_DARK, 283);
      }
      for (let row = 0; row < 4; row++) {
        const y = 0.16 + row * 0.19;
        for (let col = 0; col < 5 - (row >> 1); col++) {
          const x = -0.74 + col * 0.21 + (row & 1) * 0.08;
          p.lineM(x, y, -0.32, x, y, 0.32, 0.085, (col + row) & 1 ? PAL.HEARTWOOD : PAL.BARK_UMBER, FLAG_TIMBER);
        }
      }
      // Chopping stump + embedded steel splitting axe on right
      p.cylinderM(0.66, 0.05, 0.62, 0.06, 0.26, 0, PAL.BARK_UMBER, FLAG_TIMBER);
      p.cylinderM(0.66, 0.58, 0.64, 0.06, 0.23, 0, PAL.HEARTWOOD, FLAG_TIMBER);
      p.boxM(0.58, 0.62, -0.02, 0.74, 0.78, 0.06, PAL.STEEL_BLADE, FLAG_STEEL);
      p.lineM(0.66, 0.74, 0.02, 0.88, 1.18, 0.16, 0.04, PAL.OAK_LIGHT, FLAG_TIMBER);
    },
    bounds: { minX: -1.2, maxX: 1.2, minY: -0.48, maxY: 1.35, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'tanner_stretched_hide_frame',
    className: 'TannerStretchedHideFrame',
    nameZh: '皮匠绷皮木框',
    nameEn: 'Tanner Laced Timber Hide-Stretching Frame and Scraping Tub',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.15,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.78, 'earth', 291);
      // Slightly tilted timber rectangle + rear kick-struts
      p.lineM(-0.78, 0.05, 0.16, -0.78, 1.68, -0.14, 0.065, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.78, 0.05, 0.16, 0.78, 1.68, -0.14, 0.065, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(-0.82, 1.64, -0.14, 0.82, 1.64, -0.14, 0.065, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.82, 0.24, 0.12, 0.82, 0.24, 0.12, 0.065, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.78, 1.28, -0.06, -0.78, 0.05, -0.56, 0.05, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.lineM(0.78, 1.28, -0.06, 0.78, 0.05, -0.56, 0.05, PAL.CEDAR_DARK, FLAG_TIMBER);
      // Stretched tawny leather pelt inside frame + soaking tub
      p.boxM(-0.56, 0.44, -0.04, 0.56, 1.46, 0.04, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.barrelM(0.52, 0.05, 0.44, 0.42, 0.24, PAL.OAK_MID, PAL.IRON_DARK);
    },
    bounds: { minX: -1.16, maxX: 1.16, minY: -0.48, maxY: 1.86, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'woven_market_produce_baskets',
    className: 'WovenMarketProduceBaskets',
    nameZh: '盛满苹果南瓜谷物的藤编竹筐组',
    nameEn: 'Woven Wicker Market Baskets of Russet Apples, Gourds and Grain',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.06,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.92, 0.86, 'ashlar', 301);
      const baskets = [
        [-0.36, -0.22, 0.30, 0.46, PAL.TERRACOTTA],
        [0.34, -0.18, 0.28, 0.42, PAL.OCHRE_CLOTH],
        [-0.04, 0.34, 0.32, 0.38, PAL.STRAW_GOLD],
        [0.44, 0.36, 0.22, 0.34, PAL.SAGE_HERB],
      ];
      for (const [bx, bz, r, h, cropCol] of baskets) {
        p.coneOrPyramidM(bx, bz, 0.05, h, r * 0.82, r, false, PAL.BURLAP_TAN, FLAG_FABRIC);
        p.sphereOrEllipsoidM(bx, 0.05 + h, bz, r * 0.86, 0.14, r * 0.86, cropCol, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.06, maxX: 1.06, minY: -0.48, maxY: 0.95, minZ: -1.02, maxZ: 1.02 },
  },
  {
    id: 'stone_horse_hitching_rail_with_hay',
    className: 'StoneHorseHitchingRailWithHay',
    nameZh: '带干草饲架的条石拴马长栏',
    nameEn: 'Ashlar Pier Horse Hitching Rail with Slatted Hay Manger',
    group: 'town_workshop_livelihood',
    voxelSize: 0.065,
    blockingRadius: 1.38,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.28, 0.76, 'ashlar', 311);
      for (const px of [-1.02, 1.02]) {
        p.stoneBoxM(px - 0.18, 0.05, -0.22, px + 0.18, 1.24, 0.22, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 312);
        p.boxM(px - 0.06, 0.92, 0.20, px + 0.06, 1.04, 0.30, PAL.IRON_MID, FLAG_IRON);
      }
      p.woodBoxM(-1.08, 1.02, -0.07, 1.08, 1.15, 0.07, PAL.OAK_DARK, 313);
      // Slatted hay crib & golden-ochre hay fill
      p.woodBoxM(-0.76, 0.38, -0.46, 0.76, 0.84, -0.06, PAL.OAK_MID, 314);
      p.boxM(-0.68, 0.56, -0.40, 0.68, 0.96, -0.12, PAL.STRAW_GOLD, FLAG_FABRIC);
    },
    bounds: { minX: -1.44, maxX: 1.44, minY: -0.48, maxY: 1.4, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'street_drainage_stone_fountain_basin',
    className: 'StreetDrainageStoneFountainBasin',
    nameZh: '街角石雕吐水壁泉池',
    nameEn: 'Street-Corner Carved Stone Lion-Spout Wall Fountain and Basin',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.88, 'ashlar', 321);
      // Carved stele backplate
      p.stoneBoxM(-0.68, 0.05, -0.56, 0.68, 1.72, -0.24, PAL.ASHLAR_LIGHT, PAL.ASHLAR_MID, 322);
      p.coneOrPyramidM(0, -0.40, 1.72, 0.34, 0.64, 0.14, true, PAL.ASHLAR_MID, FLAG_STONE);
      // Bronze lion spout + water basin
      p.sphereOrEllipsoidM(0, 1.18, -0.18, 0.16, 0.16, 0.12, PAL.BRASS_AGED, FLAG_BRASS);
      p.boxM(-0.04, 0.48, -0.08, 0.04, 1.14, 0.06, PAL.GLOW_MOONSTONE, FLAG_STONE);
      p.cylinderM(0, 0.05, 0.56, 0.06, 0.62, 0.44, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.08, 0.46, 0.06, 0.45, 0, PAL.WATER_DARK, FLAG_STONE);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 2.2, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'carpenter_sawhorse_workbench',
    className: 'CarpenterSawhorseWorkbench',
    nameZh: '木匠锯木架与刨花工作台',
    nameEn: 'Carpenter Joinery Workbench, Frame Saw and Timber Sawhorse',
    group: 'town_workshop_livelihood',
    voxelSize: 0.06,
    blockingRadius: 1.24,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.08, 0.86, 'earth', 331);
      // Heavy joiner bench on back half
      for (const lx of [-0.78, 0.78]) {
        for (const lz of [-0.54, -0.06]) {
          p.woodBoxM(lx - 0.06, 0.05, lz - 0.06, lx + 0.06, 0.84, lz + 0.06, PAL.OAK_DARK, 332);
        }
      }
      p.woodBoxM(-0.92, 0.84, -0.62, 0.92, 0.96, 0.02, PAL.OAK_LIGHT, 333);
      // Hand plane, vise & wood shavings
      p.woodBoxM(-0.34, 0.96, -0.38, -0.08, 1.08, -0.22, PAL.OAK_DARK, 334);
      p.boxM(0.24, 0.96, -0.44, 0.58, 1.03, -0.16, PAL.STRAW_GOLD, FLAG_FABRIC);
      // Front sawhorse + timber beam & steel saw blade
      p.woodBoxM(-0.56, 0.05, 0.34, 0.46, 0.58, 0.52, PAL.CEDAR_DARK, 335);
      p.woodBoxM(-0.74, 0.58, 0.30, 0.78, 0.74, 0.54, PAL.HEARTWOOD, 336);
      p.boxM(0.12, 0.64, 0.22, 0.18, 1.04, 0.62, PAL.STEEL_BLADE, FLAG_STEEL);
    },
    bounds: { minX: -1.24, maxX: 1.24, minY: -0.48, maxY: 1.25, minZ: -1.02, maxZ: 1.02 },
  },

  // ================= C. Neutral Enclave Camp, Expedition & Battlefield Props (14) =================
  {
    id: 'nomad_felt_saddle_and_kumis_churn',
    className: 'NomadFeltSaddleAndKumisChurn',
    nameZh: '游牧雕花马鞍架与皮囊马奶搅拌桶',
    nameEn: 'Nomad Embroidered Felt Saddle Stand and Leather Kumis Churn',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.76, 'earth', 401);
      // A-frame wooden saddle trestle + wool felt saddle blanket & pommel
      p.lineM(-0.62, 0.05, -0.34, -0.62, 0.92, 0, 0.055, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(-0.62, 0.05, 0.34, -0.62, 0.92, 0, 0.055, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.14, 0.05, -0.34, 0.14, 0.92, 0, 0.055, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.14, 0.05, 0.34, 0.14, 0.92, 0, 0.055, PAL.OAK_DARK, FLAG_TIMBER);
      p.woodBoxM(-0.68, 0.86, -0.08, 0.20, 0.98, 0.08, PAL.OAK_MID, 402);
      p.boxM(-0.56, 0.56, -0.30, 0.08, 1.04, 0.30, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.boxM(-0.52, 0.96, -0.20, 0.04, 1.14, 0.20, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.woodBoxM(-0.54, 1.06, -0.14, -0.42, 1.28, 0.14, PAL.CEDAR_DARK, 403);
      // Tall staved leather/wood kumis churn + wooden dasher stick on right
      p.barrelM(0.56, 0.05, 0.86, 0.04, 0.22, PAL.HIDE_TAWNY, PAL.BURLAP_TAN);
      p.cylinderM(0.56, 0.86, 1.38, 0.04, 0.035, 0, PAL.OAK_LIGHT, FLAG_TIMBER);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.55, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'apothecary_copper_alembic_bench',
    className: 'ApothecaryCopperAlembicBench',
    nameZh: '草泽药师古铜曲颈蒸馏台与药瓶架',
    nameEn: 'Apothecary Oak Bench with Copper Swan-Neck Alembic and Herb Jars',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.18,
    hasLight: true,
    lightConfig: { colorHex: 0xe69c4c, intensity: 0.78, distance: 6.5, decay: 2.0, localOffset: { x: -0.34, y: 1.02, z: 0.05 } },
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.74, 'moss', 411);
      for (const lx of [-0.78, 0.78]) {
        for (const lz of [-0.36, 0.36]) {
          p.woodBoxM(lx - 0.06, 0.05, lz - 0.06, lx + 0.06, 0.86, lz + 0.06, PAL.CEDAR_DARK, 412);
        }
      }
      p.woodBoxM(-0.88, 0.86, -0.44, 0.88, 0.96, 0.44, PAL.OAK_MID, 413);
      // Copper alembic retort + spirit burner + condenser coil jar
      p.boxM(-0.48, 0.96, -0.10, -0.20, 1.08, 0.18, PAL.GLOW_EMBER, FLAG_GLOW);
      p.sphereOrEllipsoidM(-0.34, 1.24, 0.04, 0.18, 0.20, 0.18, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(-0.34, 1.42, 0.04, 0.06, 1.52, 0.04, 0.05, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(0.06, 1.52, 0.04, 0.16, 1.18, 0.04, 0.045, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0.16, 0.96, 1.24, 0.04, 0.12, 0, PAL.TERRACOTTA, FLAG_STONE);
      // Back herb shelf with ceramic & sage jars
      p.woodBoxM(0.28, 0.96, -0.38, 0.82, 1.48, -0.18, PAL.OAK_DARK, 414);
      p.cylinderM(0.42, 1.48, 1.68, -0.28, 0.08, 0, PAL.SAGE_HERB, FLAG_STONE);
      p.cylinderM(0.66, 1.48, 1.66, -0.28, 0.08, 0, PAL.LINEN_CREAM, FLAG_STONE);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.85, minZ: -0.9, maxZ: 0.9 },
  },
  {
    id: 'herbal_hanging_drying_trellis',
    className: 'HerbalHangingDryingTrellis',
    nameZh: '百草悬吊晒药棚架',
    nameEn: 'Herbalist Four-Post Timber Drying Pergola with Hanging Herb Bundles',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.065,
    blockingRadius: 1.22,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.88, 'moss', 421);
      for (const sx of [-0.82, 0.82]) {
        for (const sz of [-0.58, 0.58]) {
          p.woodBoxM(sx - 0.06, 0.05, sz - 0.06, sx + 0.06, 2.12, sz + 0.06, PAL.CEDAR_DARK, 422);
        }
      }
      for (let z = -0.54; z <= 0.56; z += 0.27) {
        p.woodBoxM(-0.92, 2.06, z - 0.04, 0.92, 2.16, z + 0.04, PAL.OAK_MID, 423);
      }
      const herbCols = [PAL.SAGE_HERB, PAL.OCHRE_CLOTH, PAL.MOSS_CREST, PAL.LINEN_CREAM];
      for (let ix = -2; ix <= 2; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          const hx = ix * 0.32;
          const hz = iz * 0.34;
          p.coneOrPyramidM(hx, hz, 1.48, 0.54, 0.11, 0.03, false, herbCols[(ix + iz + 8) & 3], FLAG_FABRIC);
        }
      }
      p.woodBoxM(-0.56, 0.05, -0.32, 0.56, 0.48, 0.32, PAL.OAK_LIGHT, 424);
    },
    bounds: { minX: -1.2, maxX: 1.2, minY: -0.48, maxY: 2.32, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'archaeology_brass_theodolite_tripod',
    className: 'ArchaeologyBrassTheodoliteTripod',
    nameZh: '考古黄铜经纬测量三脚架',
    nameEn: 'Scholarly Expedition Brass Theodolite and Ash-Wood Surveyor Tripod',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.058,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.68, 0.68, 'ashlar', 431);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.3;
        p.lineM(Math.cos(a) * 0.48, 0.05, Math.sin(a) * 0.48, 0, 1.38, 0, 0.042, PAL.OAK_MID, FLAG_TIMBER);
      }
      p.cylinderM(0, 1.34, 1.48, 0, 0.14, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.boxM(-0.08, 1.48, -0.08, 0.08, 1.72, 0.08, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(0, 1.66, -0.28, 0, 1.72, 0.32, 0.06, PAL.BRASS_AGED, FLAG_BRASS);
      p.wheelM(0.10, 1.64, 0, 0.14, 0.025, 'x', PAL.BRASS_AGED, PAL.BRASS_AGED);
      // Rolled leather scroll case at tripod foot
      p.cylinderM(0.22, 0.05, 0.52, -0.18, 0.085, 0, PAL.HIDE_TAWNY, FLAG_FABRIC);
    },
    bounds: { minX: -0.85, maxX: 0.85, minY: -0.48, maxY: 1.95, minZ: -0.85, maxZ: 0.85 },
  },
  {
    id: 'excavated_relic_crate_and_tablet',
    className: 'ExcavatedRelicCrateAndTablet',
    nameZh: '半开木箱与古石碑残片',
    nameEn: 'Pried-Open Expedition Packing Crate and Runic Stone Tablet Fragment',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.84, 'ashlar', 441);
      p.woodBoxM(-0.68, 0.05, -0.46, 0.32, 0.72, 0.42, PAL.OAK_MID, 442);
      p.boxM(-0.58, 0.54, -0.36, 0.22, 0.74, 0.32, PAL.STRAW_GOLD, FLAG_FABRIC);
      // Carved ancient stone tablet emerging at an angle from packing straw
      p.stoneBoxM(-0.34, 0.62, -0.12, 0.14, 1.34, 0.08, PAL.ASHLAR_LIGHT, PAL.ASHLAR_DARK, 443);
      // Leaning wooden crate lid + iron crowbar on right
      p.lineM(0.36, 0.05, 0.32, 0.68, 0.68, -0.22, 0.18, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.lineM(0.42, 0.08, 0.38, 0.74, 0.42, 0.12, 0.035, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.5, minZ: -0.98, maxZ: 0.98 },
  },
  {
    id: 'campfire_iron_tripod_cauldron',
    className: 'CampfireIronTripodCauldron',
    nameZh: '旅人三脚铁架吊锅篝火',
    nameEn: 'Wayfarer Cobble-Ring Campfire with Wrought-Iron Tripod Stew Cauldron',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.08,
    hasLight: true,
    lightConfig: { colorHex: 0xeb8c3b, intensity: 1.28, distance: 8.6, decay: 2.0, localOffset: { x: 0, y: 0.42, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.92, 0.92, 'earth', 451);
      p.cylinderM(0, 0.05, 0.24, 0, 0.56, 0.36, PAL.ASHLAR_DARK, FLAG_STONE);
      p.lineM(-0.28, 0.10, -0.16, 0.28, 0.22, 0.16, 0.065, PAL.BARK_UMBER, FLAG_TIMBER);
      p.lineM(-0.18, 0.10, 0.26, 0.20, 0.22, -0.26, 0.065, PAL.BARK_UMBER, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0, 0.24, 0, 0.22, 0.16, 0.22, PAL.GLOW_EMBER, FLAG_GLOW);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.5;
        p.lineM(Math.cos(a) * 0.64, 0.05, Math.sin(a) * 0.64, 0, 1.56, 0, 0.04, PAL.IRON_DARK, FLAG_IRON);
      }
      p.lineM(0, 1.52, 0, 0, 0.88, 0, 0.028, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(0, 0.68, 0, 0.26, 0.22, 0.26, PAL.IRON_DARK, FLAG_IRON);
      p.cylinderM(0, 0.80, 0.86, 0, 0.20, 0, PAL.OCHRE_CLOTH, FLAG_FABRIC);
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 1.72, minZ: -1.08, maxZ: 1.08 },
  },
  {
    id: 'camel_and_donkey_pack_cargo_pile',
    className: 'CamelAndDonkeyPackCargoPile',
    nameZh: '卸下的驮驴与骆驼皮革货篓及卷毯堆',
    nameEn: 'Unloaded Pack-Donkey Leather Panniers and Rolled Caravan Carpets',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.15,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.86, 'earth', 461);
      p.boxM(-0.82, 0.05, -0.68, 0.82, 0.11, 0.68, PAL.BURLAP_TAN, FLAG_FABRIC);
      // Twin wicker-and-leather pack panniers joined by saddle strap
      p.woodBoxM(-0.66, 0.11, -0.38, -0.14, 0.68, 0.34, PAL.HIDE_TAWNY, 462);
      p.woodBoxM(0.14, 0.11, -0.38, 0.66, 0.68, 0.34, PAL.HIDE_TAWNY, 463);
      p.boxM(-0.22, 0.56, -0.22, 0.22, 0.72, 0.18, PAL.CEDAR_DARK, FLAG_TIMBER);
      // Rolled ochre & linen bedrolls across top + brass kettle
      p.lineM(-0.48, 0.78, -0.12, 0.48, 0.78, -0.12, 0.14, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.lineM(-0.42, 0.76, 0.18, 0.42, 0.76, 0.18, 0.12, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.56, 0.24, 0.48, 0.13, 0.13, 0.13, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 1.15, minZ: -1.02, maxZ: 1.02 },
  },
  {
    id: 'siege_cheval_de_frise_barricade',
    className: 'SiegeChevalDeFriseBarricade',
    nameZh: '削尖原木铁刺拒马障',
    nameEn: 'Iron-Bound Sharpened Timber Cheval-de-Frise Field Barricade',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.065,
    blockingRadius: 1.36,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.24, 0.78, 'earth', 471);
      p.lineM(-1.08, 0.62, 0, 1.08, 0.62, 0, 0.13, PAL.CEDAR_DARK, FLAG_TIMBER);
      for (const sx of [-0.82, -0.28, 0.28, 0.82]) {
        p.lineM(sx, 0.05, -0.58, sx, 1.24, 0.58, 0.065, PAL.OAK_MID, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.58, sx, 1.24, -0.58, 0.065, PAL.OAK_MID, FLAG_TIMBER);
        p.coneOrPyramidM(sx, 0.58, 1.18, 0.20, 0.07, 0.01, false, PAL.IRON_MID, FLAG_IRON);
        p.coneOrPyramidM(sx, -0.58, 1.18, 0.20, 0.07, 0.01, false, PAL.IRON_MID, FLAG_IRON);
        p.boxM(sx - 0.08, 0.50, -0.14, sx + 0.08, 0.74, 0.14, PAL.IRON_DARK, FLAG_IRON);
      }
    },
    bounds: { minX: -1.42, maxX: 1.42, minY: -0.48, maxY: 1.52, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'ironbound_powder_keg_pallet',
    className: 'IronboundPowderKegPallet',
    nameZh: '箍铁火药桶与炮弹托盘',
    nameEn: 'Iron-Bound Black-Powder Kegs and Cast-Iron Shot Munitions Pallet',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.88, 'ashlar', 481);
      p.woodBoxM(-0.84, 0.05, -0.74, 0.84, 0.16, 0.74, PAL.OAK_DARK, 482);
      p.barrelM(-0.38, 0.16, 0.62, -0.24, 0.24, PAL.CEDAR_DARK, PAL.IRON_MID);
      p.barrelM(-0.38, 0.16, 0.62, 0.30, 0.24, PAL.CEDAR_DARK, PAL.IRON_MID);
      p.barrelM(-0.38, 0.78, 0.56, 0.03, 0.22, PAL.OAK_DARK, PAL.IRON_MID);
      // Pyramid of dark cast-iron round shot + oiled canvas tarpaulin
      for (const [cx, cz] of [[0.28, -0.24], [0.54, -0.24], [0.28, 0.04], [0.54, 0.04]]) {
        p.sphereOrEllipsoidM(cx, 0.28, cz, 0.13, 0.13, 0.13, PAL.IRON_DARK, FLAG_IRON);
      }
      p.sphereOrEllipsoidM(0.41, 0.48, -0.10, 0.13, 0.13, 0.13, PAL.IRON_MID, FLAG_IRON);
      p.boxM(0.18, 0.16, 0.24, 0.72, 0.42, 0.64, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.5, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'battlefield_broken_wagon_wheel_wreck',
    className: 'BattlefieldBrokenWagonWheelWreck',
    nameZh: '古战场折断车轮残骸与斜插残剑旗',
    nameEn: 'Ancient Battlefield Shattered Wagon Wheel, Rusted Blade and Tattered Standard',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.065,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.92, 'earth', 491);
      // Half-buried tilted wagon wheel + broken axle beam
      p.wheelM(-0.24, 0.34, 0.08, 0.48, 0.055, 'z', PAL.CEDAR_DARK, PAL.IRON_DARK);
      p.lineM(-0.74, 0.12, -0.28, 0.42, 0.44, 0.26, 0.075, PAL.OAK_DARK, FLAG_TIMBER);
      // Tilted rusted broadsword & tattered weathered ochre-rust banner spear (0 bright red!)
      p.lineM(0.32, 0.05, -0.18, 0.46, 1.18, -0.06, 0.045, PAL.STEEL_BLADE, FLAG_STEEL);
      p.boxM(0.28, 0.94, -0.12, 0.62, 1.00, -0.04, PAL.IRON_MID, FLAG_IRON);
      p.lineM(-0.46, 0.05, -0.32, -0.62, 2.08, -0.20, 0.045, PAL.OAK_DARK, FLAG_TIMBER);
      p.boxM(-0.60, 1.24, -0.18, -0.14, 1.96, -0.10, PAL.RUST_BANNER, FLAG_FABRIC);
      p.boxM(-0.44, 1.42, -0.17, -0.18, 1.82, -0.09, PAL.OCHRE_CLOTH, FLAG_FABRIC);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 2.25, minZ: -1.08, maxZ: 1.08 },
  },
  {
    id: 'monastic_bronze_gong_frame',
    className: 'MonasticBronzeGongFrame',
    nameZh: '云顶隐修院青铜云锣木架',
    nameEn: 'Cloud-Peak Monastic Cedar Frame and Hammered Bronze Cloud Gong',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.16,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.66, 'ashlar', 501);
      for (const sx of [-0.74, 0.74]) {
        p.stoneBoxM(sx - 0.16, 0.05, -0.24, sx + 0.16, 0.28, 0.24, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 502);
        p.woodBoxM(sx - 0.07, 0.28, -0.07, sx + 0.07, 2.16, 0.07, PAL.CEDAR_DARK, 503);
      }
      p.woodBoxM(-0.96, 2.08, -0.09, 0.96, 2.22, 0.09, PAL.CEDAR_DARK, 504);
      p.woodBoxM(-0.84, 1.84, -0.06, 0.84, 1.94, 0.06, PAL.OAK_MID, 505);
      // Hammered aged-bronze disc gong + central boss + hanging cords
      p.lineM(-0.24, 1.86, 0, -0.20, 1.54, 0, 0.03, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.lineM(0.24, 1.86, 0, 0.20, 1.54, 0, 0.03, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0, 1.22, 0, 0.44, 0.44, 0.06, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0, 1.22, 0.05, 0.13, 0.13, 0.06, PAL.COPPER_WARM, FLAG_BRASS);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 2.38, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'beehive_straw_skep_stand',
    className: 'BeehiveStrawSkepStand',
    nameZh: '林间草编蜂箱台',
    nameEn: 'Woodland Timber Stand with Three Coiled-Straw Bee Skeps',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.058,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.66, 'moss', 511);
      for (const lx of [-0.74, 0.74]) {
        p.stoneBoxM(lx - 0.10, 0.05, -0.24, lx + 0.10, 0.42, 0.24, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 512);
      }
      p.woodBoxM(-0.88, 0.42, -0.32, 0.88, 0.52, 0.32, PAL.OAK_MID, 513);
      for (const bx of [-0.54, 0.0, 0.54]) {
        p.coneOrPyramidM(bx, 0, 0.52, 0.52, 0.23, 0.07, false, (wx, wy, wz) => {
          const ring = Math.floor((wy - 0.52) / 0.09);
          return (ring & 1) === 0 ? PAL.STRAW_GOLD : PAL.BURLAP_TAN;
        }, FLAG_FABRIC);
        p.coneOrPyramidM(bx, 0, 0.98, 0.14, 0.14, 0.02, false, PAL.TERRACOTTA, FLAG_STONE);
        p.boxM(bx - 0.05, 0.54, 0.18, bx + 0.05, 0.62, 0.26, PAL.CEDAR_DARK, FLAG_TIMBER);
      }
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.28, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'coastal_lobster_pot_and_anchor_pile',
    className: 'CoastalLobsterPotAndAnchorPile',
    nameZh: '海湾捕虾竹笼、浮球与锈铁锚堆',
    nameEn: 'Coastal Slatted Lobster Pots, Net Floats and Rusted Iron Anchor Pile',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.06,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.88, 'ashlar', 521);
      // Two arched wooden slatted lobster traps
      p.woodBoxM(-0.76, 0.05, -0.42, -0.06, 0.46, 0.18, PAL.OAK_MID, 522);
      p.woodBoxM(-0.68, 0.46, -0.34, -0.14, 0.84, 0.12, PAL.OAK_LIGHT, 523);
      // Coiled hemp hawser + cork/terracotta net floats
      p.cylinderM(0.38, 0.05, 0.28, 0.32, 0.28, 0.10, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.22, 0.18, 0.44, 0.11, 0.11, 0.11, PAL.TERRACOTTA, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.02, 0.18, 0.48, 0.10, 0.10, 0.10, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      // Leaning heavy forged-iron Admiralty anchor
      p.lineM(0.36, 0.12, -0.38, 0.22, 1.26, -0.08, 0.065, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.06, 1.14, -0.12, 0.50, 1.14, -0.04, 0.05, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.02, 0.26, -0.42, 0.36, 0.12, -0.38, 0.065, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0.70, 0.26, -0.34, 0.36, 0.12, -0.38, 0.065, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.44, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'stone_wayside_offering_cairn',
    className: 'StoneWaysideOfferingCairn',
    nameZh: '山径旅人祈福小石龛',
    nameEn: 'Mountain-Trail Stacked Dry-Stone Traveler Offering Niche and Cairn',
    group: 'enclave_camp_battlefield',
    voxelSize: 0.058,
    blockingRadius: 0.84,
    hasLight: true,
    lightConfig: { colorHex: 0xefb96b, intensity: 0.72, distance: 6.0, decay: 2.0, localOffset: { x: 0, y: 0.96, z: 0.14 } },
    sculpt(p) {
      p.groundedPlinthM(0.66, 0.62, 'moss', 531);
      p.stoneBoxM(-0.48, 0.05, -0.40, 0.48, 0.72, 0.38, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 532);
      // Recessed stone shrine niche + guardian statuette + warm votive candle
      p.stoneBoxM(-0.42, 0.72, -0.36, -0.22, 1.32, 0.30, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 533);
      p.stoneBoxM(0.22, 0.72, -0.36, 0.42, 1.32, 0.30, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 534);
      p.stoneBoxM(-0.42, 0.72, -0.38, 0.42, 1.32, -0.14, PAL.ASHLAR_DARK, PAL.BASALT_DARK, 535);
      p.cylinderM(0, 0.74, 1.14, -0.02, 0.09, 0, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.sphereOrEllipsoidM(0.10, 0.82, 0.14, 0.05, 0.07, 0.05, PAL.GLOW_LANTERN, FLAG_GLOW);
      p.gableRoofM(-0.54, 0.54, -0.44, 0.40, 1.30, 1.66, 'x', PAL.CEDAR_SHINGLE, PAL.CEDAR_DARK);
    },
    bounds: { minX: -0.84, maxX: 0.84, minY: -0.48, maxY: 1.82, minZ: -0.82, maxZ: 0.82 },
  },

  // ================= D. V17 Town Semi-Open Workshops & Street Performance (8) =================
  {
    id: 'twin_bellows_forge_and_quench_trough',
    className: 'TwinBellowsForgeAndQuenchTrough',
    nameZh: '双风箱锻铁炉与淬火石槽',
    nameEn: 'Twin-Bellows Blacksmith Stone Forge Hearth and Granite Quenching Trough',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.28,
    hasLight: true,
    lightConfig: { colorHex: 0xe37f38, intensity: 1.18, distance: 8.2, decay: 2.0, localOffset: { x: -0.10, y: 0.96, z: 0.05 } },
    sculpt(p) {
      p.groundedPlinthM(1.16, 0.86, 'basalt', 601);
      // Stone forge hearth body + coal bed + glowing forge embers + tapered iron smoke hood
      p.stoneBoxM(-0.52, 0.05, -0.46, 0.34, 0.78, 0.34, PAL.BASALT_MID, PAL.BASALT_DARK, 602);
      p.boxM(-0.36, 0.76, -0.28, 0.18, 0.88, 0.18, PAL.IRON_DARK, FLAG_IRON);
      p.sphereOrEllipsoidM(-0.09, 0.89, -0.05, 0.22, 0.09, 0.18, PAL.GLOW_EMBER, FLAG_GLOW);
      p.coneOrPyramidM(-0.09, -0.06, 1.24, 0.72, 0.48, 0.18, true, PAL.IRON_DARK, FLAG_IRON);
      p.cylinderM(-0.09, 1.94, 2.34, -0.06, 0.16, 0, PAL.IRON_MID, FLAG_IRON);
      // Left & rear twin leather-and-oak bellows with brass air tuyeres
      for (const [bx, bz] of [[-0.86, -0.18], [-0.86, 0.24]]) {
        p.woodBoxM(bx - 0.22, 0.05, bz - 0.14, bx + 0.16, 0.42, bz + 0.14, PAL.OAK_DARK, 603);
        p.sphereOrEllipsoidM(bx - 0.02, 0.56, bz, 0.24, 0.16, 0.15, PAL.HIDE_TAWNY, FLAG_FABRIC);
        p.woodBoxM(bx - 0.24, 0.66, bz - 0.14, bx + 0.18, 0.74, bz + 0.14, PAL.OAK_MID, 604);
        p.lineM(bx + 0.18, 0.58, bz, -0.48, 0.76, bz * 0.5, 0.045, PAL.BRASS_AGED, FLAG_BRASS);
      }
      // Carved granite quenching water trough + resting forged tongs
      p.stoneBoxM(0.44, 0.05, -0.42, 1.04, 0.56, 0.44, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 605);
      p.boxM(0.52, 0.42, -0.34, 0.96, 0.52, 0.36, PAL.WATER_DARK, FLAG_STONE);
      p.lineM(0.40, 0.58, 0.12, 0.98, 0.60, -0.14, 0.035, PAL.STEEL_BLADE, FLAG_STEEL);
    },
    bounds: { minX: -1.32, maxX: 1.32, minY: -0.48, maxY: 2.45, minZ: -1.02, maxZ: 1.02 },
  },
  {
    id: 'bakery_peel_and_golden_loaf_display',
    className: 'BakeryPeelAndGoldenLoafDisplay',
    nameZh: '面包房长柄木铲与金黄麦包陈列篮',
    nameEn: 'Bakery Long-Handled Wooden Peel and Woven Golden Wheat Loaf Display Baskets',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.04,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.92, 0.68, 'ashlar', 611);
      // Weathered oak bakery display table + lower flour sack shelf
      for (const [lx, lz] of [[-0.68, -0.38], [0.68, -0.38], [-0.68, 0.38], [0.68, 0.38]]) {
        p.woodBoxM(lx - 0.06, 0.05, lz - 0.06, lx + 0.06, 0.76, lz + 0.06, PAL.OAK_DARK, 612);
      }
      p.woodBoxM(-0.76, 0.74, -0.46, 0.76, 0.84, 0.46, PAL.OAK_MID, 613);
      p.sphereOrEllipsoidM(-0.34, 0.28, 0.04, 0.24, 0.22, 0.20, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Two woven wicker bread baskets filled with golden sourdough & braided loaves
      for (const cx of [-0.36, 0.28]) {
        p.boxM(cx - 0.28, 0.84, -0.30, cx + 0.28, 1.02, 0.30, PAL.BURLAP_TAN, FLAG_FABRIC);
        p.sphereOrEllipsoidM(cx - 0.10, 1.06, -0.08, 0.14, 0.10, 0.12, PAL.OCHRE_CLOTH, FLAG_FABRIC);
        p.sphereOrEllipsoidM(cx + 0.11, 1.07, 0.08, 0.15, 0.10, 0.11, PAL.STRAW_GOLD, FLAG_FABRIC);
        p.sphereOrEllipsoidM(cx, 1.12, -0.02, 0.13, 0.09, 0.11, PAL.HEARTWOOD, FLAG_TIMBER);
      }
      // Long-handled wooden baker's peel leaning on right end
      p.lineM(0.78, 0.06, 0.24, 0.62, 1.68, -0.12, 0.038, PAL.HEARTWOOD, FLAG_TIMBER);
      p.woodBoxM(0.68, 0.06, 0.12, 0.88, 0.44, 0.34, PAL.OAK_LIGHT, 614);
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 1.82, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'tavern_bard_stage_and_lute_stand',
    className: 'TavernBardStageAndLuteStand',
    nameZh: '酒馆吟游诗人木台与鲁特琴谱架',
    nameEn: 'Tavern Bard Oak Performance Dais with Lute Cradle and Parchment Music Stand',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.24,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b868, intensity: 0.92, distance: 7.4, decay: 2.0, localOffset: { x: 0.56, y: 0.64, z: 0.44 } },
    sculpt(p) {
      p.groundedPlinthM(1.06, 0.96, 'ashlar', 621);
      // Octagonal pegged oak performance stage + brass corner studs
      p.coneOrPyramidM(0, 0, 0.05, 0.24, 0.94, 0.90, true, PAL.OAK_MID, FLAG_TIMBER);
      p.coneOrPyramidM(0, 0, 0.26, 0.06, 0.92, 0.92, true, PAL.OAK_LIGHT, FLAG_TIMBER);
      // Carved music stand + open parchment songbook
      p.cylinderM(-0.18, 0.32, 1.08, 0.22, 0.05, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.woodBoxM(-0.40, 1.04, 0.14, 0.04, 1.28, 0.30, PAL.CEDAR_SHINGLE, 622);
      p.boxM(-0.36, 1.08, 0.26, 0.00, 1.25, 0.33, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Pear-bodied wooden lute resting on cradle stand + stool + warm stage lantern
      p.cylinderM(0.32, 0.32, 0.66, -0.18, 0.18, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0.28, 0.64, 0.16, 0.18, 0.24, 0.12, PAL.HEARTWOOD, FLAG_TIMBER);
      p.lineM(0.28, 0.84, 0.16, 0.24, 1.32, 0.10, 0.042, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.cylinderM(0.56, 0.32, 0.52, 0.44, 0.10, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.56, 0.58, 0.44, 0.07, 0.10, 0.07, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.22, maxX: 1.22, minY: -0.48, maxY: 1.56, minZ: -1.12, maxZ: 1.12 },
  },
  {
    id: 'herbalist_copper_still_and_herb_cabinet',
    className: 'HerbalistCopperStillAndHerbCabinet',
    nameZh: '草药铺紫铜蒸馏器与药材抽屉柜',
    nameEn: 'Herbalist Red-Copper Alembic Still and Multi-Drawer Apothecary Herb Cabinet',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.12,
    hasLight: true,
    lightConfig: { colorHex: 0xe38842, intensity: 0.78, distance: 6.4, decay: 2.0, localOffset: { x: 0.44, y: 0.68, z: 0.12 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.66, 'ashlar', 631);
      // Multi-drawer walnut apothecary herb chest on left (-X) with aged brass pulls
      p.woodBoxM(-0.82, 0.05, -0.34, 0.06, 1.46, 0.26, PAL.CEDAR_DARK, 632);
      for (const dy of [0.24, 0.56, 0.88, 1.18]) {
        for (const dx of [-0.64, -0.38, -0.12]) {
          p.woodBoxM(dx - 0.10, dy, 0.24, dx + 0.10, dy + 0.22, 0.30, PAL.OAK_MID, 633);
          p.boxM(dx - 0.03, dy + 0.09, 0.29, dx + 0.03, dy + 0.14, 0.33, PAL.BRASS_AGED, FLAG_BRASS);
        }
      }
      p.sphereOrEllipsoidM(-0.38, 1.56, -0.02, 0.24, 0.12, 0.16, PAL.SAGE_HERB, FLAG_FABRIC);
      // Oak still bench + copper alembic boiler + swan neck + condenser barrel on right (+X)
      p.woodBoxM(0.10, 0.05, -0.32, 0.84, 0.62, 0.28, PAL.OAK_DARK, 634);
      p.boxM(0.24, 0.62, -0.08, 0.46, 0.72, 0.14, PAL.GLOW_EMBER, FLAG_GLOW);
      p.sphereOrEllipsoidM(0.35, 0.92, 0.03, 0.20, 0.22, 0.20, PAL.COPPER_WARM, FLAG_BRASS);
      p.coneOrPyramidM(0.35, 0.03, 1.10, 0.26, 0.14, 0.04, false, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(0.35, 1.34, 0.03, 0.66, 1.06, 0.03, 0.042, PAL.BRASS_AGED, FLAG_BRASS);
      p.barrelM(0.68, 0.62, 0.44, 0.03, 0.15, PAL.OAK_MID, PAL.IRON_MID);
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 1.82, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'library_slanted_vellum_codex_lectern',
    className: 'LibrarySlantedVellumCodexLectern',
    nameZh: '藏书阁斜置羊皮圣典诵经台',
    nameEn: 'Scriptorium Carved Oak Slanted Lectern with Brass-Clasped Vellum Codex',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 0.86,
    hasLight: true,
    lightConfig: { colorHex: 0xf2bf72, intensity: 0.84, distance: 6.6, decay: 2.0, localOffset: { x: 0.34, y: 1.36, z: 0.06 } },
    sculpt(p) {
      p.groundedPlinthM(0.66, 0.62, 'ashlar', 641);
      // Stepped oak lectern base + fluted pedestal + lower tome shelf
      p.woodBoxM(-0.44, 0.05, -0.38, 0.44, 0.22, 0.38, PAL.CEDAR_DARK, 642);
      p.woodBoxM(-0.26, 0.22, -0.24, 0.26, 1.08, 0.24, PAL.OAK_DARK, 643);
      p.boxM(-0.18, 0.42, -0.18, 0.18, 0.56, 0.26, PAL.TERRACOTTA_DARK, FLAG_FABRIC);
      // Slanted lectern reading desk + open vellum codex with brass clasps
      p.lineM(-0.42, 1.24, -0.26, -0.42, 1.04, 0.30, 0.06, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(0.42, 1.24, -0.26, 0.42, 1.04, 0.30, 0.06, PAL.OAK_MID, FLAG_TIMBER);
      p.woodBoxM(-0.46, 1.06, -0.28, 0.46, 1.22, 0.30, PAL.OAK_MID, 644);
      p.boxM(-0.36, 1.22, -0.20, -0.02, 1.30, 0.22, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.02, 1.22, -0.20, 0.36, 1.30, 0.22, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.03, 1.20, -0.22, 0.03, 1.31, 0.24, PAL.BRASS_AGED, FLAG_BRASS);
      // Side brass candlestick
      p.cylinderM(0.36, 1.20, 1.40, -0.16, 0.045, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.36, 1.45, -0.16, 0.045, 0.07, 0.045, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -0.84, maxX: 0.84, minY: -0.48, maxY: 1.66, minZ: -0.80, maxZ: 0.80 },
  },
  {
    id: 'clocktower_brass_pendulum_gearbox',
    className: 'ClocktowerBrassPendulumGearbox',
    nameZh: '市政钟楼黄铜摆锤齿轮箱',
    nameEn: 'Civic Clocktower Open Wrought-Iron Escapement Frame and Brass Pendulum Gearbox',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.06,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.86, 0.74, 'ashlar', 651);
      // Wrought-iron & oak escapement cage posts
      for (const [px, pz] of [[-0.62, -0.46], [0.62, -0.46], [-0.62, 0.46], [0.62, 0.46]]) {
        p.boxM(px - 0.06, 0.05, pz - 0.06, px + 0.06, 2.18, pz + 0.06, PAL.IRON_DARK, FLAG_IRON);
      }
      p.boxM(-0.68, 1.18, -0.52, 0.68, 1.28, 0.52, PAL.IRON_MID, FLAG_IRON);
      p.boxM(-0.68, 2.12, -0.52, 0.68, 2.24, 0.52, PAL.OAK_DARK, FLAG_TIMBER);
      // Interlocking toothed brass cogwheels + central escapement shaft
      p.wheelM(-0.22, 1.68, 0.0, 0.36, 0.06, 'z', PAL.BRASS_AGED, PAL.BRASS_AGED);
      p.wheelM(0.26, 1.52, 0.12, 0.26, 0.06, 'z', PAL.BRONZE_PATINA, PAL.BRASS_AGED);
      p.wheelM(0.0, 1.86, -0.16, 0.22, 0.05, 'x', PAL.BRASS_AGED, PAL.COPPER_WARM);
      // Swinging brass bob pendulum + twin hanging iron drive weights
      p.lineM(0.0, 1.68, 0.04, 0.16, 0.48, 0.04, 0.035, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.18, 0.42, 0.04, 0.16, 0.16, 0.08, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(-0.38, 0.36, 0.84, -0.22, 0.10, 0, PAL.IRON_MID, FLAG_IRON);
      p.cylinderM(0.40, 0.52, 0.98, -0.22, 0.10, 0, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.48, maxY: 2.40, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'street_corner_bronze_lion_wall_fountain',
    className: 'StreetCornerBronzeLionWallFountain',
    nameZh: '街角铜狮首饮水壁泉',
    nameEn: 'Street-Corner Carved Limestone Stele with Patina-Bronze Lion Spout and Basin',
    group: 'town_workshop_livelihood',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 0.96,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.82, 0.76, 'moss', 661);
      // Limestone backing stele with pediment cornice
      p.stoneBoxM(-0.58, 0.05, -0.52, 0.58, 1.78, -0.14, PAL.ASHLAR_LIGHT, PAL.ASHLAR_MID, 662);
      p.gableRoofM(-0.66, 0.66, -0.58, -0.06, 1.76, 2.04, 'x', PAL.ASHLAR_MID, PAL.MOSS_STONE);
      // Semicircular front stone drinking basin + dark water pool
      p.cylinderM(0, 0.05, 0.62, 0.08, 0.54, 0, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.44, 0.58, 0.08, 0.42, 0, PAL.WATER_DARK, FLAG_STONE);
      // Patina-bronze lion head relief medallion + water jet
      p.sphereOrEllipsoidM(0, 1.18, -0.08, 0.22, 0.24, 0.14, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.sphereOrEllipsoidM(0, 1.14, 0.04, 0.12, 0.12, 0.10, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(0, 1.06, 0.10, 0, 0.56, 0.16, 0.035, PAL.WATER_DARK, FLAG_STONE);
    },
    bounds: { minX: -0.98, maxX: 0.98, minY: -0.48, maxY: 2.18, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'guild_heraldic_cast_iron_banner_bracket',
    className: 'GuildHeraldicCastIronBannerBracket',
    nameZh: '行会纹章铸铁挑旗架',
    nameEn: 'Guild Heraldic Wrought-Iron Cantilever Banner Mast with Tapestry Pennant',
    group: 'territory_boundary',
    v17Domain: 'town_workshop_performance',
    isV17Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 0.94,
    hasLight: true,
    lightConfig: { colorHex: 0xefb768, intensity: 0.95, distance: 7.8, decay: 2.0, localOffset: { x: 0.58, y: 2.34, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.68, 0.68, 'ashlar', 671);
      p.stoneBoxM(-0.42, 0.05, -0.42, 0.16, 0.68, 0.42, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 672);
      p.cylinderM(-0.14, 0.68, 3.12, 0, 0.09, 0, PAL.IRON_DARK, FLAG_IRON);
      // Cantilever wrought-iron crossbar & diagonal scroll brace
      p.boxM(-0.14, 2.78, -0.05, 0.76, 2.88, 0.05, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.14, 2.18, 0, 0.56, 2.80, 0, 0.045, PAL.IRON_MID, FLAG_IRON);
      // Muted rust-terracotta & antique ochre double-tail guild tapestry banner (0 bright red/blue)
      p.boxM(0.06, 1.34, -0.03, 0.64, 2.76, 0.03, (wx, wy) => {
        if (Math.abs(wx - 0.35) < 0.12 && wy > 1.88 && wy < 2.36) return PAL.BRASS_AGED;
        return wx < 0.14 || wx > 0.56 ? PAL.OCHRE_CLOTH : PAL.RUST_BANNER;
      }, FLAG_FABRIC);
      // Hanging guild lantern at outer tip
      p.sphereOrEllipsoidM(0.72, 2.48, 0, 0.09, 0.13, 0.09, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -0.88, maxX: 0.96, minY: -0.48, maxY: 3.26, minZ: -0.86, maxZ: 0.86 },
  },

  // ================= E. V17 Frontier Garrison Siege & Road Patrol (8) =================
  {
    id: 'trebuchet_counterweight_stone_shot_pile',
    className: 'TrebuchetCounterweightStoneShotPile',
    nameZh: '投石机配重圆石弹药堆',
    nameEn: 'Trebuchet Timber Cribbing Rack with Dressed Granite Shot Pyramid and Ballast Box',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.22,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.06, 0.86, 'earth', 681);
      // Heavy timber cribbing frame preventing round stone shot from rolling
      p.woodBoxM(-0.88, 0.05, -0.58, 0.28, 0.24, -0.44, PAL.OAK_DARK, 682);
      p.woodBoxM(-0.88, 0.05, 0.44, 0.28, 0.24, 0.58, PAL.OAK_DARK, 683);
      p.woodBoxM(-0.88, 0.05, -0.58, -0.74, 0.24, 0.58, PAL.OAK_DARK, 684);
      p.woodBoxM(0.14, 0.05, -0.58, 0.28, 0.24, 0.58, PAL.OAK_DARK, 685);
      // Pyramidal stack of dressed granite trebuchet spheres
      const layer1 = [[-0.52, -0.22], [-0.08, -0.22], [-0.52, 0.22], [-0.08, 0.22]];
      for (const [sx, sz] of layer1) {
        p.sphereOrEllipsoidM(sx, 0.26, sz, 0.21, 0.21, 0.21, PAL.ASHLAR_MID, FLAG_STONE);
      }
      p.sphereOrEllipsoidM(-0.30, 0.58, 0.0, 0.22, 0.22, 0.22, PAL.ASHLAR_LIGHT, FLAG_STONE);
      // Iron-strapped counterweight ballast crate beside shot rack
      p.woodBoxM(0.36, 0.05, -0.44, 0.90, 0.78, 0.42, PAL.CEDAR_DARK, 686);
      p.boxM(0.34, 0.36, -0.46, 0.92, 0.46, 0.44, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.34, 0.68, -0.46, 0.92, 0.78, 0.44, PAL.IRON_DARK, FLAG_IRON);
    },
    bounds: { minX: -1.24, maxX: 1.24, minY: -0.48, maxY: 1.05, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'siege_ballista_giant_bolt_crate',
    className: 'SiegeBallistaGiantBoltCrate',
    nameZh: '攻城床弩巨箭匣',
    nameEn: 'Iron-Bound Open Siege Ballista Munitions Chest with Steel-Tipped Javelin Bolts',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.16,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.72, 'earth', 691);
      // Angled iron-strapped oak munitions chest
      p.woodBoxM(-0.84, 0.05, -0.42, 0.76, 0.56, 0.42, PAL.OAK_DARK, 692);
      for (const ix of [-0.72, 0.0, 0.64]) {
        p.boxM(ix - 0.05, 0.05, -0.44, ix + 0.05, 0.58, 0.44, PAL.IRON_DARK, FLAG_IRON);
      }
      // 6 heavy siege ballista javelin bolts projecting diagonally with steel broadheads
      for (const bz of [-0.24, -0.08, 0.08, 0.24]) {
        p.lineM(-0.66, 0.34, bz, 0.86, 0.98, bz, 0.042, PAL.HEARTWOOD, FLAG_TIMBER);
        p.coneOrPyramidM(0.90, bz, 0.94, 0.22, 0.08, 0.01, false, PAL.STEEL_BLADE, FLAG_STEEL);
        p.boxM(-0.72, 0.30, bz - 0.05, -0.54, 0.40, bz + 0.05, PAL.HIDE_TAWNY, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.20, maxX: 1.20, minY: -0.48, maxY: 1.32, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'lifting_checkpoint_toll_barrier_gate',
    className: 'LiftingCheckpointTollBarrierGate',
    nameZh: '可升降拒马税卡横杆',
    nameEn: 'Counterweighted Lifting Military Checkpoint Toll Boom Barrier and Lantern Stanchion',
    group: 'territory_boundary',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.064,
    blockingRadius: 1.42,
    hasLight: true,
    lightConfig: { colorHex: 0xefb464, intensity: 0.96, distance: 7.6, decay: 2.0, localOffset: { x: -0.84, y: 1.54, z: 0.22 } },
    sculpt(p) {
      p.groundedPlinthM(1.38, 0.66, 'ashlar', 701);
      // Left pivot stanchion + stone counterweight box + right notched catch post
      p.stoneBoxM(-1.12, 0.05, -0.34, -0.68, 1.22, 0.34, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 702);
      p.woodBoxM(0.92, 0.05, -0.18, 1.16, 1.08, 0.18, PAL.OAK_DARK, 703);
      // Tilted striped oak boom pole + stone/iron counterweight block on -X tail
      p.stoneBoxM(-1.34, 0.88, -0.22, -1.02, 1.32, 0.22, PAL.BASALT_MID, PAL.IRON_DARK, 704);
      p.lineM(-1.18, 1.12, 0, 1.26, 1.36, 0, 0.075, PAL.OAK_LIGHT, FLAG_TIMBER);
      for (const bx of [-0.42, 0.16, 0.74]) {
        p.boxM(bx - 0.10, 1.12, -0.09, bx + 0.10, 1.36, 0.09, PAL.RUST_BANNER, FLAG_FABRIC);
      }
      // Toll lantern on pivot stanchion
      p.sphereOrEllipsoidM(-0.84, 1.44, 0.24, 0.08, 0.12, 0.08, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.56, maxX: 1.56, minY: -0.48, maxY: 1.72, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'patrol_guard_halberd_and_torch_rack',
    className: 'PatrolGuardHalberdAndTorchRack',
    nameZh: '巡逻卫兵长戟火把武器架',
    nameEn: 'Road-Patrol Garrison Oak Weapon Stand with Steel Halberds, Shield and Pitch Torch',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.04,
    hasLight: true,
    lightConfig: { colorHex: 0xe88b3f, intensity: 1.04, distance: 7.8, decay: 2.0, localOffset: { x: 0.66, y: 1.66, z: 0.14 } },
    sculpt(p) {
      p.groundedPlinthM(0.92, 0.64, 'ashlar', 711);
      // A-frame garrison oak rack
      p.woodBoxM(-0.74, 0.05, -0.32, 0.74, 0.18, 0.32, PAL.OAK_DARK, 712);
      p.lineM(-0.66, 0.18, -0.24, -0.66, 1.32, 0.0, 0.055, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(0.66, 0.18, -0.24, 0.66, 1.32, 0.0, 0.055, PAL.OAK_MID, FLAG_TIMBER);
      p.woodBoxM(-0.72, 1.12, -0.08, 0.72, 1.24, 0.08, PAL.OAK_DARK, 713);
      // 4 upright steel-headed patrol halberds + round iron-boss patrol shield
      for (const hx of [-0.46, -0.18, 0.10, 0.38]) {
        p.cylinderM(hx, 0.18, 2.04, 0.02, 0.032, 0, PAL.HEARTWOOD, FLAG_TIMBER);
        p.boxM(hx - 0.02, 1.82, -0.02, hx + 0.16, 2.08, 0.06, PAL.STEEL_BLADE, FLAG_STEEL);
        p.coneOrPyramidM(hx, 0.02, 2.04, 0.24, 0.04, 0.01, false, PAL.STEEL_EDGE, FLAG_STEEL);
      }
      p.sphereOrEllipsoidM(-0.24, 0.56, 0.22, 0.28, 0.28, 0.07, PAL.OAK_DARK, FLAG_TIMBER);
      p.sphereOrEllipsoidM(-0.24, 0.56, 0.28, 0.09, 0.09, 0.05, PAL.IRON_MID, FLAG_IRON);
      // Lit pitch torch in iron cresset bracket on right post
      p.lineM(0.66, 1.18, 0.06, 0.70, 1.62, 0.16, 0.042, PAL.IRON_DARK, FLAG_IRON);
      p.sphereOrEllipsoidM(0.70, 1.68, 0.16, 0.08, 0.12, 0.08, PAL.GLOW_EMBER, FLAG_GLOW);
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 2.38, minZ: -0.80, maxZ: 0.80 },
  },
  {
    id: 'garrison_sand_table_tactical_desk',
    className: 'GarrisonSandTableTacticalDesk',
    nameZh: '军营沙盘推演木桌',
    nameEn: 'Frontier Garrison Oak Trestle Tactical Relief Sand-Table with Command Markers',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.16,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.78, 'ashlar', 721);
      // Stout X-trestle oak war table + raised sand tray rim
      for (const tx of [-0.68, 0.68]) {
        p.lineM(tx, 0.05, -0.44, tx, 0.82, 0.44, 0.06, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(tx, 0.05, 0.44, tx, 0.82, -0.44, 0.06, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.woodBoxM(-0.88, 0.78, -0.58, 0.88, 0.94, 0.58, PAL.OAK_MID, 722);
      // Miniature terrain relief sand-bed + river channel + brass/iron tactical markers + rolled map
      p.boxM(-0.76, 0.88, -0.46, 0.56, 0.98, 0.46, (wx, _wy, wz) => {
        if (Math.abs(wx * 0.6 + wz) < 0.12) return PAL.WATER_DARK;
        return PAL.BURLAP_TAN;
      }, FLAG_STONE);
      p.coneOrPyramidM(-0.36, -0.14, 0.96, 0.20, 0.24, 0.05, false, PAL.MOSS_STONE, FLAG_STONE);
      p.coneOrPyramidM(0.18, 0.16, 0.96, 0.16, 0.20, 0.06, false, PAL.RAMMED_EARTH, FLAG_STONE);
      p.cylinderM(-0.12, 0.98, 1.14, 0.08, 0.04, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0.32, 0.98, 1.14, -0.18, 0.04, 0, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.60, 0.94, -0.36, 0.78, 1.04, 0.36, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.28, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'battle_trophy_battered_shield_banner_stake',
    className: 'BattleTrophyBatteredShieldBannerStake',
    nameZh: '战利品破损盾旗桩',
    nameEn: 'Battlefield Victory Timber Stake with Battered Shields, Broadsword and Tattered Pennant',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 0.96,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.76, 0.76, 'earth', 731);
      // Rubble cairn base + tall notched victory timber post + crossbar
      p.coneOrPyramidM(0, 0, 0.05, 0.42, 0.56, 0.24, false, PAL.BASALT_MID, FLAG_STONE);
      p.lineM(-0.04, 0.12, 0, 0.06, 2.48, 0, 0.075, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.lineM(-0.54, 1.56, 0.02, 0.56, 1.66, -0.02, 0.05, PAL.OAK_DARK, FLAG_TIMBER);
      // Two battered shields + crossed steel broadsword + tattered ochre/rust pennant
      p.sphereOrEllipsoidM(-0.18, 1.22, 0.12, 0.26, 0.32, 0.07, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(0.22, 1.08, -0.10, 0.24, 0.26, 0.07, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.42, 0.88, 0.16, 0.36, 1.78, 0.14, 0.036, PAL.STEEL_BLADE, FLAG_STEEL);
      p.boxM(0.06, 1.72, -0.03, 0.58, 2.36, 0.03, (wx) => (wx > 0.36 ? PAL.OCHRE_CLOTH : PAL.RUST_BANNER), FLAG_FABRIC);
    },
    bounds: { minX: -0.94, maxX: 0.94, minY: -0.48, maxY: 2.62, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'frontier_beacon_copper_oil_brazier',
    className: 'FrontierBeaconCopperOilBrazier',
    nameZh: '边防烽火铜油盆',
    nameEn: 'Frontier Signal Watchtower Riveted Patina-Copper Fire-Oil Brazier Cauldron',
    group: 'territory_boundary',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.08,
    hasLight: true,
    lightConfig: { colorHex: 0xe88035, intensity: 1.32, distance: 9.6, decay: 2.0, localOffset: { x: 0, y: 1.62, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.88, 'basalt', 741);
      // Battered stone beacon plinth + iron tripod cradle + wide riveted copper oil cauldron
      p.coneOrPyramidM(0, 0, 0.05, 0.86, 0.68, 0.48, true, PAL.BASALT_MID, FLAG_STONE);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.78;
        p.lineM(Math.cos(a) * 0.42, 0.88, Math.sin(a) * 0.42, Math.cos(a) * 0.54, 1.44, Math.sin(a) * 0.54, 0.055, PAL.IRON_DARK, FLAG_IRON);
      }
      p.coneOrPyramidM(0, 0, 1.04, 0.42, 0.32, 0.62, false, PAL.COPPER_WARM, FLAG_BRASS);
      p.cylinderM(0, 1.38, 1.48, 0, 0.64, 0.52, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.sphereOrEllipsoidM(0, 1.48, 0, 0.48, 0.16, 0.48, PAL.GLOW_EMBER, FLAG_GLOW);
      // Small pitch-oil supply keg beside plinth
      p.barrelM(0.62, 0.05, 0.48, 0.46, 0.18, PAL.CEDAR_DARK, PAL.IRON_DARK);
    },
    bounds: { minX: -1.06, maxX: 1.06, minY: -0.48, maxY: 1.82, minZ: -1.06, maxZ: 1.06 },
  },
  {
    id: 'field_medical_bandage_and_salve_chest',
    className: 'FieldMedicalBandageAndSalveChest',
    nameZh: '行军医疗绷带药箱',
    nameEn: 'Campaign Surgeon Brass-Bound Cedar Medical Chest with Linen Bandages and Salve Jars',
    group: 'enclave_camp_battlefield',
    v17Domain: 'frontier_siege_patrol',
    isV17Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.78, 0.62, 'earth', 751);
      // Low field litter/pallet + open brass-bound cedar medical chest + tilted lid
      p.woodBoxM(-0.64, 0.05, -0.42, 0.64, 0.18, 0.42, PAL.OAK_DARK, 752);
      p.woodBoxM(-0.48, 0.18, -0.28, 0.48, 0.58, 0.26, PAL.CEDAR_SHINGLE, 753);
      p.boxM(-0.50, 0.36, -0.30, 0.50, 0.44, 0.28, PAL.BRASS_AGED, FLAG_BRASS);
      p.woodBoxM(-0.48, 0.58, -0.34, 0.48, 0.98, -0.22, PAL.CEDAR_DARK, 754);
      // Rolled unbleached linen bandages + celadon/terracotta salve crocks inside chest
      for (const bx of [-0.30, -0.12, 0.06]) {
        p.cylinderM(bx, 0.52, 0.68, 0.04, 0.075, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
      }
      p.cylinderM(0.26, 0.52, 0.72, -0.02, 0.08, 0, PAL.SAGE_HERB, FLAG_STONE);
      p.cylinderM(0.34, 0.52, 0.68, 0.12, 0.07, 0, PAL.TERRACOTTA, FLAG_STONE);
    },
    bounds: { minX: -0.94, maxX: 0.94, minY: -0.48, maxY: 1.14, minZ: -0.78, maxZ: 0.78 },
  },

  // ================= F. V17 Hydrological Riverbank & Wildlife Habitat Ecology (8) =================
  {
    id: 'stream_willow_woven_fish_weir_trap',
    className: 'StreamWillowWovenFishWeirTrap',
    nameZh: '溪流柳编捕鱼簖笼',
    nameEn: 'Creekside Driven Stake Weir and Conical Woven Willow-Osier Fish Trap Basket',
    group: 'enclave_camp_battlefield',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.02,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.68, 'moss', 761);
      // Driven willow weir stakes along stream bank
      for (const sx of [-0.64, -0.32, 0.0, 0.32, 0.64]) {
        p.cylinderM(sx, 0.05, 0.88 + (sx === 0 ? 0.12 : 0), -0.26, 0.042, 0, PAL.BARK_UMBER, FLAG_TIMBER);
      }
      p.lineM(-0.66, 0.54, -0.26, 0.66, 0.56, -0.26, 0.035, PAL.BURLAP_TAN, FLAG_FABRIC);
      // Conical woven willow fish trap lying horizontally + catch creel basket
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        const x = -0.52 + t * 0.98;
        const r = 0.28 * (1.0 - t * 0.68);
        const col = (i & 1) === 0 ? PAL.BURLAP_TAN : PAL.STRAW_GOLD;
        p.sphereOrEllipsoidM(x, 0.32, 0.12, 0.06, r, r, col, FLAG_FABRIC);
      }
      p.cylinderM(0.56, 0.05, 0.42, 0.18, 0.18, 0, PAL.OAK_LIGHT, FLAG_TIMBER);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.48, maxY: 1.16, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'harbor_bamboo_lobster_pot_and_net_winch',
    className: 'HarborBambooLobsterPotAndNetWinch',
    nameZh: '海港竹编龙虾笼与渔网绞车',
    nameEn: 'Harbor Hand-Crank Timber Fishing-Net Winch and Vaulted Bamboo Lobster Pots',
    group: 'town_workshop_livelihood',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.78, 'ashlar', 771);
      // Timber net winch frame + horizontal drum + iron ratchet crank + draped olive hemp net
      p.woodBoxM(-0.82, 0.05, -0.34, -0.66, 1.06, 0.34, PAL.OAK_DARK, 772);
      p.woodBoxM(-0.14, 0.05, -0.34, 0.02, 1.06, 0.34, PAL.OAK_DARK, 773);
      p.lineM(-0.78, 0.82, 0, 0.08, 0.82, 0, 0.14, PAL.HEARTWOOD, FLAG_TIMBER);
      p.wheelM(0.08, 0.82, 0, 0.28, 0.04, 'x', PAL.IRON_MID, PAL.IRON_DARK);
      p.sphereOrEllipsoidM(-0.40, 0.56, 0.18, 0.28, 0.34, 0.20, PAL.SAGE_HERB, FLAG_FABRIC);
      // Two vaulted bamboo lobster pots stacked on right (+X) + cork buoys
      p.boxM(0.18, 0.05, -0.32, 0.86, 0.44, 0.28, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.boxM(0.24, 0.44, -0.24, 0.80, 0.78, 0.22, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.52, 0.86, 0.0, 0.09, 0.09, 0.09, PAL.TERRACOTTA_LIGHT, FLAG_STONE);
    },
    bounds: { minX: -1.20, maxX: 1.20, minY: -0.48, maxY: 1.26, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'riverbank_gold_panning_timber_sluice',
    className: 'RiverbankGoldPanningTimberSluice',
    nameZh: '河滩淘金木溜槽',
    nameEn: 'Riverbank Inclined Timber Gold-Panning Riffle Sluice Box and Prospector Pan',
    group: 'enclave_camp_battlefield',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.24,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.12, 0.68, 'moss', 781);
      // Tall feed-end timber trestle (-X) & low discharge trestle (+X)
      p.woodBoxM(-0.88, 0.05, -0.32, -0.72, 1.04, 0.32, PAL.OAK_DARK, 782);
      p.woodBoxM(0.56, 0.05, -0.30, 0.72, 0.48, 0.30, PAL.OAK_DARK, 783);
      // Inclined wooden sluice trough + water hopper + riffle bars with brass-gold glints
      p.lineM(-0.86, 1.02, -0.22, 0.88, 0.42, -0.22, 0.07, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.86, 1.02, 0.22, 0.88, 0.42, 0.22, 0.07, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(-0.86, 0.94, 0.0, 0.88, 0.34, 0.0, 0.18, PAL.WATER_DARK, FLAG_STONE);
      p.woodBoxM(-0.96, 1.02, -0.28, -0.56, 1.32, 0.28, PAL.OAK_LIGHT, 784);
      for (const rx of [-0.36, -0.04, 0.28, 0.58]) {
        const ry = 0.78 - (rx + 0.36) * 0.34;
        p.boxM(rx - 0.03, ry, -0.18, rx + 0.03, ry + 0.08, 0.18, PAL.BRASS_AGED, FLAG_BRASS);
      }
      // Prospector iron gold-panning dish at foot of sluice
      p.cylinderM(0.84, 0.05, 0.16, 0.36, 0.20, 0, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -1.28, maxX: 1.28, minY: -0.48, maxY: 1.48, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'water_sawmill_log_chute_skid_rack',
    className: 'WaterSawmillLogChuteSkidRack',
    nameZh: '水力锯木坊原木滑道架',
    nameEn: 'Water-Powered Sawmill Heavy Timber Skidway Chute with Debarked Sawlogs',
    group: 'town_workshop_livelihood',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.064,
    blockingRadius: 1.32,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.18, 0.82, 'earth', 791);
      // Heavy timber skidway bents & iron-shod slide rails
      for (const bx of [-0.84, 0.0, 0.84]) {
        p.woodBoxM(bx - 0.10, 0.05, -0.56, bx + 0.10, 0.52, 0.56, PAL.OAK_DARK, 792);
      }
      p.boxM(-1.06, 0.50, -0.38, 1.06, 0.60, -0.24, PAL.IRON_MID, FLAG_IRON);
      p.boxM(-1.06, 0.50, 0.24, 1.06, 0.60, 0.38, PAL.IRON_MID, FLAG_IRON);
      // Two massive pine/oak sawlogs with dark bark & bright heartwood end-grain
      for (const [lz, ly] of [[-0.18, 0.78], [0.20, 0.78]]) {
        p.lineM(-1.02, ly, lz, 1.02, ly, lz, 0.18, PAL.BARK_UMBER, FLAG_TIMBER);
        p.sphereOrEllipsoidM(-1.02, ly, lz, 0.05, 0.16, 0.16, PAL.HEARTWOOD, FLAG_TIMBER);
        p.sphereOrEllipsoidM(1.02, ly, lz, 0.05, 0.16, 0.16, PAL.HEARTWOOD, FLAG_TIMBER);
      }
      p.lineM(0.32, 0.98, 0.0, 0.96, 0.98, 0.0, 0.16, PAL.OAK_LIGHT, FLAG_TIMBER);
    },
    bounds: { minX: -1.36, maxX: 1.36, minY: -0.48, maxY: 1.28, minZ: -0.98, maxZ: 0.98 },
  },
  {
    id: 'alpine_pilgrim_mani_stone_lantern_niche',
    className: 'AlpinePilgrimManiStoneLanternNiche',
    nameZh: '高山朝圣玛尼石风灯龛',
    nameEn: 'Alpine Pass Carved Mani-Stone Cairn Wall and Wind-Shielded Butter-Lamp Niche',
    group: 'territory_boundary',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 0.98,
    hasLight: true,
    lightConfig: { colorHex: 0xf2bc6e, intensity: 0.88, distance: 7.2, decay: 2.0, localOffset: { x: 0, y: 1.14, z: 0.16 } },
    sculpt(p) {
      p.groundedPlinthM(0.84, 0.68, 'ashlar', 801);
      // Layered dry-stone carved slate & granite mani-stone wall
      p.stoneBoxM(-0.68, 0.05, -0.42, 0.68, 0.88, 0.36, PAL.SLATE_TILE, PAL.SLATE_DARK, 802);
      p.stoneBoxM(-0.48, 0.88, -0.36, -0.22, 1.46, 0.32, PAL.ASHLAR_LIGHT, PAL.SLATE_DARK, 803);
      p.stoneBoxM(0.22, 0.88, -0.36, 0.48, 1.46, 0.32, PAL.ASHLAR_LIGHT, PAL.SLATE_DARK, 804);
      p.stoneBoxM(-0.48, 0.88, -0.38, 0.48, 1.46, -0.10, PAL.SLATE_DARK, PAL.BASALT_DARK, 805);
      // Warm butter-lamp bronze cup inside recessed wind-shielded niche + slate cap roof
      p.cylinderM(0, 0.88, 1.04, 0.08, 0.10, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0, 1.12, 0.08, 0.07, 0.10, 0.07, PAL.GLOW_LANTERN, FLAG_GLOW);
      p.gableRoofM(-0.58, 0.58, -0.44, 0.40, 1.44, 1.78, 'x', PAL.SLATE_TILE, PAL.SLATE_DARK);
    },
    bounds: { minX: -1.02, maxX: 1.02, minY: -0.48, maxY: 1.94, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'forest_hunter_smoked_meat_wooden_rack',
    className: 'ForestHunterSmokedMeatWoodenRack',
    nameZh: '林间猎人熏肉木架',
    nameEn: 'Woodland Hunter Peeled-Log Smokehouse A-Frame Rack over Alder Embers',
    group: 'enclave_camp_battlefield',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.08,
    hasLight: true,
    lightConfig: { colorHex: 0xdf7b38, intensity: 0.82, distance: 6.4, decay: 2.0, localOffset: { x: 0, y: 0.28, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.94, 0.74, 'earth', 811);
      // Ring of cobbles & smoldering alder-smoke embers on ground
      p.cylinderM(0, 0.05, 0.20, 0, 0.36, 0.24, PAL.ASHLAR_DARK, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 0.14, 0, 0.18, 0.06, 0.18, PAL.GLOW_EMBER, FLAG_GLOW);
      // Peeled-log A-frame legs + smoking crossbeam + bark rain-canopy
      for (const sx of [-0.68, 0.68]) {
        p.lineM(sx, 0.05, -0.46, sx, 1.48, 0.0, 0.055, PAL.BARK_UMBER, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.46, sx, 1.48, 0.0, 0.055, PAL.BARK_UMBER, FLAG_TIMBER);
      }
      p.lineM(-0.76, 1.36, 0, 0.76, 1.36, 0, 0.05, PAL.OAK_MID, FLAG_TIMBER);
      for (const mx of [-0.42, -0.14, 0.14, 0.42]) {
        p.sphereOrEllipsoidM(mx, 0.96, 0, 0.10, 0.28, 0.08, (mx > 0 ? PAL.TERRACOTTA_DARK : PAL.HIDE_TAWNY), FLAG_FABRIC);
      }
      p.gableRoofM(-0.82, 0.82, -0.38, 0.38, 1.48, 1.76, 'x', PAL.CEDAR_SHINGLE, PAL.BARK_UMBER);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.90, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'nomad_kumis_fermenting_leather_sack_frame',
    className: 'NomadKumisFermentingLeatherSackFrame',
    nameZh: '游牧马奶酒发酵皮囊架',
    nameEn: 'Steppe Nomad Lashed Birch Frame Suspending Stitched Horsehide Kumis Fermentation Sack',
    group: 'enclave_camp_battlefield',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.02,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.72, 'earth', 821);
      // Lashed birch-and-cedar A-frame crossbar rack
      for (const sx of [-0.62, 0.62]) {
        p.lineM(sx, 0.05, -0.42, sx, 1.46, 0, 0.05, PAL.BIRCH_BARK, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.42, sx, 1.46, 0, 0.05, PAL.BIRCH_BARK, FLAG_TIMBER);
      }
      p.lineM(-0.70, 1.38, 0, 0.70, 1.38, 0, 0.055, PAL.CEDAR_DARK, FLAG_TIMBER);
      // Plump suspended horsehide fermentation sack + protruding wooden churning paddle + stoneware bowls
      p.sphereOrEllipsoidM(-0.08, 0.78, 0, 0.32, 0.42, 0.24, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.lineM(-0.08, 1.12, 0, 0.06, 1.66, 0.04, 0.036, PAL.HEARTWOOD, FLAG_TIMBER);
      p.woodBoxM(0.28, 0.05, -0.22, 0.62, 0.36, 0.22, PAL.OAK_MID, 822);
      p.cylinderM(0.44, 0.36, 0.48, 0.0, 0.10, 0, PAL.LINEN_CREAM, FLAG_STONE);
    },
    bounds: { minX: -1.06, maxX: 1.06, minY: -0.48, maxY: 1.80, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'ancient_ruin_stone_stele_rubbing_table',
    className: 'AncientRuinStoneSteleRubbingTable',
    nameZh: '古遗迹拓印石碑案',
    nameEn: 'Ancient Ruin Inscribed Mossy Stele with Parchment Rubbing Sheet and Scholar Ink Desk',
    group: 'enclave_camp_battlefield',
    v17Domain: 'hydro_ecology_heritage',
    isV17Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.82, 'moss', 831);
      // Ancient mossy tortoise/lotus stone plinth + tall inscribed stele + pressed rubbing paper
      p.stoneBoxM(-0.62, 0.05, -0.52, 0.16, 0.36, -0.06, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 832);
      p.stoneBoxM(-0.50, 0.36, -0.38, 0.04, 1.88, -0.18, PAL.ASHLAR_MID, PAL.SLATE_DARK, 833);
      p.coneOrPyramidM(-0.23, -0.28, 1.86, 0.26, 0.32, 0.12, true, PAL.MOSS_STONE, FLAG_STONE);
      p.boxM(-0.42, 0.66, -0.18, -0.04, 1.56, -0.14, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Low scholar rubbing worktable in front (+Z) with inkstone & rolled rubbing scrolls
      p.woodBoxM(-0.18, 0.05, 0.10, 0.72, 0.56, 0.54, PAL.OAK_DARK, 834);
      p.boxM(-0.06, 0.56, 0.18, 0.36, 0.62, 0.46, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.44, 0.56, 0.22, 0.62, 0.64, 0.40, PAL.BASALT_DARK, FLAG_STONE);
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 2.24, minZ: -0.98, maxZ: 0.98 },
  },

  // ================= G. V18 Isekai Guild, Summoning & Appraisal Core Props (8) =================
  {
    id: 'isekai_summoning_hexagram_altar',
    className: 'IsekaiSummoningHexagramAltar',
    nameZh: '异界勇者召唤六芒星符文石坛',
    nameEn: 'Isekai Hero Summoning Hexagram Runic Stone Altar with Corner Mana Pylons',
    group: 'territory_boundary',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.48,
    hasLight: true,
    lightConfig: { colorHex: 0x78d4cf, intensity: 1.26, distance: 9.2, decay: 2.0, localOffset: { x: 0, y: 0.68, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(1.32, 1.32, 'ashlar', 901);
      // Two-tier octagonal carved summoning dais
      p.coneOrPyramidM(0, 0, 0.05, 0.20, 1.18, 1.12, true, PAL.ASHLAR_MID, FLAG_STONE);
      p.coneOrPyramidM(0, 0, 0.25, 0.18, 0.96, 0.92, true, PAL.ASHLAR_LIGHT, FLAG_STONE);
      // Recessed astral rune ring & interlocking 6-pointed hexagram channels
      p.cylinderM(0, 0.39, 0.45, 0, 0.78, 0.70, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      const rHex = 0.68;
      for (let tri = 0; tri < 2; tri++) {
        const phase = tri * (Math.PI / 3);
        for (let k = 0; k < 3; k++) {
          const a0 = phase + (k * 2 * Math.PI) / 3;
          const a1 = phase + (((k + 1) % 3) * 2 * Math.PI) / 3;
          p.lineM(
            Math.cos(a0) * rHex, 0.43, Math.sin(a0) * rHex,
            Math.cos(a1) * rHex, 0.43, Math.sin(a1) * rHex,
            0.036, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW
          );
        }
      }
      p.cylinderM(0, 0.41, 0.46, 0, 0.16, 0, PAL.GLOW_AMETHYST, FLAG_GLOW);
      // Four corner runic pedestals with brass cradles & faceted mana crystal obelisks
      for (const [cx, cz] of [[-0.96, -0.96], [0.96, -0.96], [-0.96, 0.96], [0.96, 0.96]]) {
        p.stoneBoxM(cx - 0.18, 0.05, cz - 0.18, cx + 0.18, 0.92, cz + 0.18, PAL.ASHLAR_DARK, PAL.BASALT_DARK, 902);
        p.boxM(cx - 0.20, 0.86, cz - 0.20, cx + 0.20, 0.98, cz + 0.20, PAL.BRASS_AGED, FLAG_BRASS);
        p.coneOrPyramidM(cx, cz, 0.98, 0.46, 0.13, 0.02, true, PAL.GLOW_AMETHYST, FLAG_GLOW);
      }
    },
    bounds: { minX: -1.48, maxX: 1.48, minY: -0.48, maxY: 1.62, minZ: -1.48, maxZ: 1.48 },
  },
  {
    id: 'appraisal_crystal_orb_pedestal',
    className: 'AppraisalCrystalOrbPedestal',
    nameZh: '真眼鉴定水晶球雕花石座',
    nameEn: 'True-Eye Status Appraisal Refractive Crystal Orb on Carved Pedestal',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 0.88,
    hasLight: true,
    lightConfig: { colorHex: 0x8ad8d6, intensity: 1.05, distance: 7.4, decay: 2.0, localOffset: { x: 0, y: 1.32, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.68, 0.68, 'ashlar', 911);
      // Carved octagonal pedestal base, fluted column & velvet-lined capital dish
      p.coneOrPyramidM(0, 0, 0.05, 0.26, 0.52, 0.34, true, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.30, 0.96, 0, 0.22, 0, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.coneOrPyramidM(0, 0, 0.94, 0.18, 0.22, 0.40, true, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.cylinderM(0, 1.10, 1.17, 0, 0.30, 0, PAL.ABYSS_VIOLET_CLOTH, FLAG_FABRIC);
      // Four gilded brass dragon-claw prongs embracing the orb
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.785;
        p.lineM(Math.cos(a) * 0.26, 1.12, Math.sin(a) * 0.26, Math.cos(a) * 0.28, 1.44, Math.sin(a) * 0.28, 0.036, PAL.GOLD_HOARD, FLAG_BRASS);
      }
      // Multi-layered refractive micro-voxel crystal sphere (faceted celadon-teal outer shell + glowing astral core)
      p.sphereOrEllipsoidM(0, 1.38, 0, 0.24, 0.24, 0.24, (wx, wy, wz) => {
        const r = Math.hypot(wx, wy - 1.38, wz);
        if (r > 0.19 && Math.abs(wx) < 0.08 && wz > 0.08) return 0; // refractive window aperture
        return wy > 1.42 ? PAL.SLIME_MINT : PAL.SLIME_TEAL;
      }, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 1.38, 0, 0.14, 0.14, 0.14, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      // Front status parchment plaque
      p.boxM(-0.18, 0.98, 0.32, 0.18, 1.10, 0.40, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.48, maxY: 1.76, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'guild_reception_counter_desk',
    className: 'GuildReceptionCounterDesk',
    nameZh: '冒险者公会接待木台',
    nameEn: 'Adventurers Guild Oak Reception Counter with Seal Box, Quill, Scale and Rank Tags',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.34,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b868, intensity: 0.88, distance: 7.0, decay: 2.0, localOffset: { x: -0.78, y: 1.24, z: 0.12 } },
    sculpt(p) {
      p.groundedPlinthM(1.22, 0.74, 'ashlar', 921);
      // Paneled oak reception counter body, brass foot-rail & overhanging walnut transaction counter
      p.woodBoxM(-1.06, 0.05, -0.36, 1.06, 1.02, 0.34, PAL.OAK_DARK, 922);
      for (const px of [-0.72, 0.0, 0.72]) {
        p.woodBoxM(px - 0.24, 0.20, 0.32, px + 0.24, 0.86, 0.38, PAL.OAK_MID, 923);
      }
      p.lineM(-1.02, 0.16, 0.46, 1.02, 0.16, 0.46, 0.032, PAL.BRASS_AGED, FLAG_BRASS);
      p.woodBoxM(-1.12, 1.00, -0.44, 1.12, 1.10, 0.44, PAL.HEARTWOOD, 924);
      // Clerk desk lantern (-X) + open guild registry ledger + ceramic inkwell & white goose-feather quill
      p.cylinderM(-0.86, 1.10, 1.32, 0.08, 0.09, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(-0.86, 1.36, 0.08, 0.07, 0.10, 0.07, PAL.GLOW_LANTERN, FLAG_GLOW);
      p.boxM(-0.48, 1.10, -0.16, -0.04, 1.16, 0.20, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.cylinderM(0.06, 1.10, 1.20, -0.14, 0.05, 0, PAL.BASALT_DARK, FLAG_STONE);
      p.lineM(0.06, 1.18, -0.14, 0.18, 1.46, -0.22, 0.028, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Guild seal lacquer box & brass stamp
      p.boxM(0.16, 1.10, 0.04, 0.38, 1.20, 0.24, PAL.RUBY_GARNET, FLAG_TIMBER);
      p.cylinderM(0.27, 1.20, 1.30, 0.14, 0.04, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      // Miniature brass weigh scale
      p.cylinderM(0.54, 1.10, 1.38, -0.04, 0.03, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(0.40, 1.36, -0.04, 0.68, 1.36, -0.04, 0.025, PAL.BRASS_AGED, FLAG_BRASS);
      // Stepped wood stand displaying Bronze, Silver & Gold adventurer rank tags (+X)
      p.woodBoxM(0.76, 1.10, -0.22, 1.02, 1.34, 0.22, PAL.CEDAR_DARK, 925);
      p.boxM(0.80, 1.34, 0.10, 0.98, 1.48, 0.15, PAL.COPPER_WARM, FLAG_BRASS);
      p.boxM(0.80, 1.36, -0.02, 0.98, 1.52, 0.03, PAL.SILVER_RANK, FLAG_STEEL);
      p.boxM(0.80, 1.38, -0.15, 0.98, 1.56, -0.10, PAL.GOLD_BRIGHT, FLAG_BRASS);
    },
    bounds: { minX: -1.38, maxX: 1.38, minY: -0.48, maxY: 1.70, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'guild_bounty_pinboard_arch',
    className: 'GuildBountyPinboardArch',
    nameZh: '冒险者公会双柱有顶讨伐悬赏木牌坊',
    nameEn: 'Adventurers Guild Roofed Twin-Post Subjugation Bounty Board with S-Rank Wanted Notices',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.36,
    hasLight: true,
    lightConfig: { colorHex: 0xf2bc6e, intensity: 0.94, distance: 7.8, decay: 2.0, localOffset: { x: 0, y: 2.18, z: 0.28 } },
    sculpt(p) {
      p.groundedPlinthM(1.24, 0.68, 'ashlar', 931);
      // Stone post shoes & twin heavy cedar columns
      for (const sx of [-0.96, 0.96]) {
        p.stoneBoxM(sx - 0.16, 0.05, -0.22, sx + 0.16, 0.34, 0.22, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 932);
        p.woodBoxM(sx - 0.09, 0.34, -0.10, sx + 0.09, 2.34, 0.10, PAL.CEDAR_DARK, 933);
      }
      // Framed oak & cork bounty board panel
      p.woodBoxM(-0.92, 0.78, -0.08, 0.92, 2.04, 0.08, PAL.OAK_MID, 934);
      p.woodBoxM(-0.96, 0.74, -0.12, 0.96, 0.84, 0.12, PAL.OAK_DARK, 935);
      // Overlapping parchment quest commissions + prominent S-Rank crimson-garnet wax-sealed subjugation decree
      const flyers = [
        [-0.78, 1.44, -0.42, 1.90, PAL.LINEN_CREAM],
        [-0.74, 0.92, -0.36, 1.36, PAL.BURLAP_TAN],
        [-0.24, 1.24, 0.26, 1.92, PAL.LINEN_CREAM],
        [0.36, 1.42, 0.76, 1.88, PAL.OCHRE_CLOTH],
        [0.34, 0.90, 0.78, 1.34, PAL.LINEN_CREAM],
      ];
      for (const [x0, y0, x1, y1, col] of flyers) {
        p.boxM(x0, y0, 0.07, x1, y1, 0.12, col, FLAG_FABRIC);
      }
      // S-Rank wax seal & iron pinning dagger on central high-priority notice
      p.boxM(-0.14, 1.74, 0.11, 0.14, 1.84, 0.15, PAL.RUBY_GARNET, FLAG_STONE);
      p.cylinderM(0.14, 1.32, 1.42, 0.13, 0.055, 0, PAL.RUBY_GARNET, FLAG_STONE);
      p.lineM(-0.56, 1.86, 0.22, -0.56, 1.86, 0.08, 0.025, PAL.STEEL_BLADE, FLAG_STEEL);
      // Pitched cedar-shingle rain roof + hanging guild lantern
      p.gableRoofM(-1.18, 1.18, -0.50, 0.50, 2.28, 2.74, 'x', PAL.CEDAR_SHINGLE, PAL.CEDAR_DARK);
      p.sphereOrEllipsoidM(0, 2.16, 0.28, 0.08, 0.11, 0.08, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.40, maxX: 1.40, minY: -0.48, maxY: 2.88, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'magic_core_exchange_scale',
    className: 'MagicCoreExchangeScale',
    nameZh: '魔石魔核品阶称重黄铜天平台与分类晶匣',
    nameEn: 'Guild Magic-Core Grade Assaying Brass Balance Scale and Sorted Mana-Crystal Coffers',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.12,
    hasLight: true,
    lightConfig: { colorHex: 0xa68ad9, intensity: 0.92, distance: 6.8, decay: 2.0, localOffset: { x: 0.22, y: 1.12, z: 0.06 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.68, 'ashlar', 941);
      // Stone-and-oak exchange assaying table
      p.stoneBoxM(-0.84, 0.05, -0.40, -0.56, 0.86, 0.40, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 942);
      p.stoneBoxM(0.56, 0.05, -0.40, 0.84, 0.86, 0.40, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 943);
      p.woodBoxM(-0.90, 0.86, -0.46, 0.90, 0.96, 0.46, PAL.OAK_DARK, 944);
      // Precision brass balance beam on left (-X) with suspended pans holding glowing monster cores
      p.cylinderM(-0.36, 0.96, 1.66, 0.0, 0.045, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(-0.68, 1.60, 0.0, -0.04, 1.64, 0.0, 0.03, PAL.GOLD_HOARD, FLAG_BRASS);
      for (const [px, py, glowCol] of [[-0.68, 1.24, PAL.GLOW_AMETHYST], [-0.04, 1.28, PAL.GOLD_BRIGHT]]) {
        p.lineM(px, py + 0.36, 0, px, py + 0.04, 0, 0.02, PAL.BRASS_AGED, FLAG_BRASS);
        p.cylinderM(px, py, py + 0.05, 0, 0.14, 0, PAL.BRASS_AGED, FLAG_BRASS);
        p.sphereOrEllipsoidM(px, py + 0.09, 0, 0.08, 0.08, 0.08, glowCol, glowCol === PAL.GLOW_AMETHYST ? FLAG_GLOW : FLAG_BRASS);
      }
      // Partitioned oak sorting coffer on right (+X) filled with graded mana cores (cyan, violet, amber)
      p.woodBoxM(0.18, 0.96, -0.30, 0.80, 1.14, 0.30, PAL.CEDAR_DARK, 945);
      p.sphereOrEllipsoidM(0.32, 1.15, -0.08, 0.09, 0.08, 0.09, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      p.sphereOrEllipsoidM(0.50, 1.16, 0.06, 0.10, 0.09, 0.10, PAL.GLOW_AMETHYST, FLAG_GLOW);
      p.sphereOrEllipsoidM(0.68, 1.15, -0.06, 0.09, 0.08, 0.09, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 1.80, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'spatial_bag_merchant_rack',
    className: 'SpatialBagMerchantRack',
    nameZh: '次元收纳皮囊与魔法卷轴展售货架',
    nameEn: 'Dimensional Storage Pouch and Wax-Sealed Magic Scroll Merchant Display Rack',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.14,
    hasLight: true,
    lightConfig: { colorHex: 0x7ad4cf, intensity: 0.84, distance: 6.4, decay: 2.0, localOffset: { x: 0.0, y: 1.38, z: 0.14 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.68, 'ashlar', 951);
      // Two-tier oak merchant display stand with upper hanging rail & lower scroll cubby chest
      for (const sx of [-0.78, 0.78]) {
        p.woodBoxM(sx - 0.07, 0.05, -0.34, sx + 0.07, 1.88, 0.34, PAL.OAK_DARK, 952);
      }
      p.woodBoxM(-0.82, 0.14, -0.32, 0.82, 0.84, 0.28, PAL.OAK_MID, 953);
      p.lineM(-0.82, 1.78, 0.04, 0.82, 1.78, 0.04, 0.045, PAL.BRASS_AGED, FLAG_BRASS);
      p.gableRoofM(-0.90, 0.90, -0.44, 0.44, 1.86, 2.14, 'x', PAL.OCHRE_CLOTH, PAL.RUST_BANNER);
      // Three suspended enchanted spatial leather bags with gold runic drawstrings (middle bag glowing with dimensional aperture)
      const bags = [
        [-0.46, PAL.HIDE_TAWNY, false],
        [0.0, PAL.ABYSS_VIOLET_CLOTH, true],
        [0.46, PAL.SAGE_HERB, false],
      ];
      for (const [bx, col, isOpen] of bags) {
        p.lineM(bx, 1.78, 0.04, bx, 1.54, 0.04, 0.025, PAL.GOLD_HOARD, FLAG_BRASS);
        p.sphereOrEllipsoidM(bx, 1.32, 0.04, 0.18, 0.22, 0.16, col, FLAG_FABRIC);
        p.cylinderM(bx, 1.48, 1.55, 0.04, 0.11, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);
        if (isOpen) {
          p.sphereOrEllipsoidM(bx, 1.56, 0.06, 0.09, 0.06, 0.09, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
        }
      }
      // Bundled magic scroll cylinders protruding from lower cubby slots
      for (const sx of [-0.52, -0.26, 0.0, 0.26, 0.52]) {
        p.lineM(sx, 0.48, -0.18, sx, 0.56, 0.36, 0.065, PAL.LINEN_CREAM, FLAG_FABRIC);
        p.boxM(sx - 0.04, 0.50, 0.26, sx + 0.04, 0.58, 0.32, PAL.RUBY_GARNET, FLAG_STONE);
      }
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 2.26, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'holy_sword_stone_plinth',
    className: 'HolySwordStonePlinth',
    nameZh: '插于封印古岩中的勇者圣剑石座',
    nameEn: 'Hero Holy Broadsword Embedded in Runic Sealing Boulder Plinth',
    group: 'territory_boundary',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.04,
    hasLight: true,
    lightConfig: { colorHex: 0x8ce0d8, intensity: 1.14, distance: 8.4, decay: 2.0, localOffset: { x: 0, y: 1.42, z: 0.08 } },
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.88, 'moss', 961);
      // Stepped ancient sanctuary plinth + mossy fissured granite sealing rock
      p.coneOrPyramidM(0, 0, 0.05, 0.24, 0.78, 0.68, true, PAL.MOSS_STONE, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 0.58, 0, 0.54, 0.42, 0.48, (wx, wy, wz) => {
        return wy < 0.46 && (wx + wz) > 0.12 ? PAL.MOSS_CREST : PAL.ASHLAR_MID;
      }, FLAG_STONE);
      // Glowing seal rune veins along rock cleft
      p.lineM(-0.32, 0.68, 0.28, 0.28, 0.86, -0.24, 0.032, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      // Embedded Hero's Holy Broadsword (tilted slightly back for heroic silhouette)
      p.lineM(0.0, 0.78, 0.02, -0.08, 1.72, -0.06, 0.068, PAL.STEEL_EDGE, FLAG_STEEL);
      p.lineM(0.0, 0.82, 0.03, -0.07, 1.62, -0.05, 0.028, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      // Winged gilded crossguard, leather grip & astral pommel jewel
      p.lineM(-0.36, 1.70, -0.06, 0.20, 1.76, -0.06, 0.052, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.lineM(-0.08, 1.73, -0.06, -0.10, 2.04, -0.08, 0.042, PAL.ABYSS_VIOLET_CLOTH, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.11, 2.10, -0.09, 0.07, 0.07, 0.07, PAL.GOLD_BRIGHT, FLAG_BRASS);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.48, maxY: 2.26, minZ: -1.04, maxZ: 1.04 },
  },
  {
    id: 'isekai_waystone_teleport_gate',
    className: 'IsekaiWaystoneTeleportGate',
    nameZh: '异界星盘传送共鸣石门',
    nameEn: 'Isekai Astrolabe Waystone Teleportation Resonance Archway',
    group: 'territory_boundary',
    v18Domain: 'isekai_guild_summon',
    isV18Expansion: true,
    voxelSize: 0.064,
    blockingRadius: 1.46,
    hasLight: true,
    lightConfig: { colorHex: 0x7ad4cf, intensity: 1.30, distance: 9.6, decay: 2.0, localOffset: { x: 0, y: 1.56, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(1.30, 0.96, 'ashlar', 971);
      // Circular astrolabe threshold slab with concentric brass & glowing cyan rings
      p.cylinderM(0, 0.05, 0.22, 0, 1.04, 0, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0, 0.20, 0.25, 0, 0.76, 0.66, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0, 0.21, 0.26, 0, 0.46, 0.36, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      // Twin carved waystone monolith jambs + stepped lintel arch
      for (const sx of [-0.88, 0.88]) {
        p.stoneBoxM(sx - 0.22, 0.18, -0.24, sx + 0.22, 2.42, 0.24, PAL.ASHLAR_LIGHT, PAL.ASHLAR_DARK, 972);
        p.boxM(sx - 0.05, 0.64, 0.22, sx + 0.05, 2.02, 0.27, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      }
      p.stoneBoxM(-1.14, 2.38, -0.28, 1.14, 2.76, 0.28, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 973);
      // Crown astrolabe brass ring & central resonance star crystal
      p.wheelM(0, 2.98, 0, 0.38, 0.045, 'z', PAL.GOLD_HOARD, PAL.BRASS_AGED);
      p.sphereOrEllipsoidM(0, 2.98, 0, 0.12, 0.16, 0.10, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
    },
    bounds: { minX: -1.46, maxX: 1.46, minY: -0.48, maxY: 3.46, minZ: -1.16, maxZ: 1.16 },
  },

  // ================= H. V18 Dungeon Meshi Subterranean Gastronomy, Foraging & Camp (10) =================
  {
    id: 'dungeon_meshi_cast_iron_hotpot',
    className: 'DungeonMeshiCastIronHotpot',
    nameZh: '迷宫饭三角铁架黑铁蝎子走路菇浓汤大锅',
    nameEn: 'Dungeon Meshi Wrought-Iron Tripod Black Cauldron Simmering Creamy Scorpion and Walking-Mushroom Hotpot',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.14,
    hasLight: true,
    lightConfig: { colorHex: 0xeb8438, intensity: 1.28, distance: 8.6, decay: 2.0, localOffset: { x: 0, y: 0.36, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.98, 'moss', 1001);
      // Ring of dungeon cobblestones + crossed charred firewood & glowing red-amber coals
      p.cylinderM(0, 0.05, 0.24, 0, 0.58, 0.38, PAL.MOSS_STONE, FLAG_STONE);
      p.lineM(-0.32, 0.10, -0.18, 0.32, 0.20, 0.18, 0.06, PAL.BARK_UMBER, FLAG_TIMBER);
      p.lineM(-0.20, 0.10, 0.30, 0.22, 0.20, -0.30, 0.06, PAL.BARK_UMBER, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0, 0.20, 0, 0.26, 0.12, 0.26, PAL.GLOW_EMBER, FLAG_GLOW);
      // Heavy wrought-iron tripod & chain suspending wide cast-iron hotpot
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.42;
        p.lineM(Math.cos(a) * 0.72, 0.05, Math.sin(a) * 0.72, 0, 1.62, 0, 0.042, PAL.IRON_DARK, FLAG_IRON);
      }
      p.lineM(0, 1.58, 0, 0, 0.96, 0, 0.028, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(0, 0.66, 0, 0.42, 0.26, 0.42, PAL.IRON_DARK, FLAG_IRON);
      p.cylinderM(0, 0.76, 0.86, 0, 0.44, 0.36, PAL.IRON_MID, FLAG_IRON);
      // Simmering creamy-white scorpion & walking-mushroom stew inside the pot!
      p.cylinderM(0, 0.76, 0.83, 0, 0.36, 0, PAL.CREAM_BROTH, FLAG_FABRIC);
      // Cooked russet-red Giant Scorpion claw & arched segmented tail emerging from broth
      p.lineM(-0.14, 0.82, 0.06, -0.30, 1.02, 0.18, 0.055, PAL.SCORPION_SHELL, FLAG_STONE);
      p.lineM(0.12, 0.82, -0.06, 0.26, 1.06, -0.14, 0.052, PAL.SCORPION_SHELL, FLAG_STONE);
      p.lineM(0.26, 1.06, -0.14, 0.14, 1.14, -0.04, 0.042, PAL.SCORPION_SHELL, FLAG_STONE);
      // Plump Walking-Mushroom caps & green chopped dungeon leeks
      p.sphereOrEllipsoidM(0.04, 0.88, 0.14, 0.11, 0.08, 0.11, PAL.SHROOM_CAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.08, 0.87, -0.14, 0.10, 0.07, 0.10, PAL.SHROOM_CAP_TAN, FLAG_FABRIC);
      p.boxM(-0.04, 0.82, -0.04, 0.12, 0.87, 0.06, PAL.LEEK_GREEN, FLAG_FABRIC);
      // Prep stump with wooden ladle & bowls beside fire
      p.cylinderM(0.66, 0.05, 0.40, 0.44, 0.18, 0, PAL.OAK_MID, FLAG_TIMBER);
      p.cylinderM(0.66, 0.40, 0.50, 0.44, 0.10, 0, PAL.TERRACOTTA, FLAG_STONE);
    },
    bounds: { minX: -1.14, maxX: 1.14, minY: -0.48, maxY: 1.76, minZ: -1.14, maxZ: 1.14 },
  },
  {
    id: 'monster_skewer_stone_hearth',
    className: 'MonsterSkewerStoneHearth',
    nameZh: '魔物肉串炙烤石灶与香料研磨石臼',
    nameEn: 'Subterranean Stone Roasting Hearth with Rotating Monster-Meat Skewers and Spice Mortar',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.16,
    hasLight: true,
    lightConfig: { colorHex: 0xe67e35, intensity: 1.14, distance: 7.8, decay: 2.0, localOffset: { x: -0.18, y: 0.56, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.76, 'moss', 1011);
      // U-shaped fieldstone roasting pit + glowing coal bed
      p.stoneBoxM(-0.84, 0.05, -0.44, 0.36, 0.48, 0.44, PAL.ASHLAR_DARK, PAL.BASALT_DARK, 1012);
      p.boxM(-0.68, 0.36, -0.28, 0.20, 0.50, 0.28, PAL.GLOW_EMBER, FLAG_GLOW);
      // Iron Y-fork spit brackets + 2 monster-meat & vegetable skewers
      for (const sx of [-0.74, 0.26]) {
        p.boxM(sx - 0.04, 0.48, -0.24, sx + 0.04, 0.88, 0.24, PAL.IRON_DARK, FLAG_IRON);
      }
      for (const sz of [-0.12, 0.12]) {
        p.lineM(-0.82, 0.82, sz, 0.38, 0.82, sz, 0.025, PAL.IRON_MID, FLAG_IRON);
        for (let k = 0; k < 4; k++) {
          const mx = -0.56 + k * 0.22;
          const col = (k & 1) === 0 ? PAL.TERRACOTTA_DARK : (k === 1 ? PAL.LEEK_GREEN : PAL.HIDE_TAWNY);
          p.sphereOrEllipsoidM(mx, 0.82, sz, 0.09, 0.11, 0.10, col, FLAG_FABRIC);
        }
      }
      // Side prep slab (+X) with carved granite spice mortar, pestle & herb oil bottle
      p.stoneBoxM(0.38, 0.05, -0.38, 0.88, 0.56, 0.38, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1013);
      p.cylinderM(0.62, 0.56, 0.76, -0.06, 0.15, 0.08, PAL.ASHLAR_LIGHT, FLAG_STONE);
      p.lineM(0.62, 0.66, -0.06, 0.72, 0.90, 0.02, 0.035, PAL.ASHLAR_MID, FLAG_STONE);
      p.cylinderM(0.66, 0.56, 0.78, 0.20, 0.07, 0, PAL.TERRACOTTA, FLAG_STONE);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.12, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'slime_gel_drying_frame',
    className: 'SlimeGelDryingFrame',
    nameZh: '史莱姆凝胶晾晒切面竹木架',
    nameEn: 'Dungeon Forager Split-Bamboo Drying Rack Draped with Translucent Teal Slime Gelatin Strips',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.14,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.00, 0.70, 'moss', 1021);
      // Bamboo-toned A-frame legs + upper & middle drying crossbars
      for (const sx of [-0.80, 0.80]) {
        p.lineM(sx, 0.05, -0.42, sx, 1.78, 0, 0.05, PAL.STRAW_GOLD, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.42, sx, 1.78, 0, 0.05, PAL.STRAW_GOLD, FLAG_TIMBER);
      }
      p.lineM(-0.90, 1.70, 0, 0.90, 1.70, 0, 0.045, PAL.HEARTWOOD, FLAG_TIMBER);
      p.lineM(-0.86, 1.06, 0.18, 0.86, 1.06, 0.18, 0.042, PAL.HEARTWOOD, FLAG_TIMBER);
      // Hanging cyan-teal & mint-jade sliced slime gelatin ribbons!
      for (let i = -3; i <= 3; i++) {
        const gx = i * 0.20;
        const col = (i & 1) === 0 ? PAL.SLIME_TEAL : PAL.SLIME_MINT;
        p.boxM(gx - 0.055, 1.14, -0.04, gx + 0.055, 1.68, 0.04, col, FLAG_STONE);
      }
      for (let i = -2; i <= 2; i++) {
        const gx = i * 0.26;
        p.boxM(gx - 0.05, 0.56, 0.14, gx + 0.05, 1.04, 0.22, PAL.SLIME_MINT, FLAG_STONE);
      }
      // Woven wicker slime-noodle cutting tray on ground
      p.boxM(-0.48, 0.05, -0.32, 0.48, 0.16, 0.08, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -1.16, maxX: 1.16, minY: -0.48, maxY: 1.94, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'mandrake_earmuff_planter_box',
    className: 'MandrakeEarmuffPlanterBox',
    nameZh: '培育曼德拉草的厚木隔音种植箱与防尖叫耳罩',
    nameEn: 'Heavy Sound-Insulated Oak Mandrake Planter Box with Padded Anti-Scream Earmuffs',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.055,
    blockingRadius: 1.08,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.94, 0.72, 'earth', 1031);
      // Double-walled iron-strapped oak planter box filled with rich dark soil
      p.woodBoxM(-0.78, 0.05, -0.44, 0.34, 0.64, 0.44, PAL.OAK_DARK, 1032);
      p.boxM(-0.80, 0.48, -0.46, 0.36, 0.56, 0.46, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(-0.68, 0.54, -0.34, 0.24, 0.64, 0.34, PAL.BARK_UMBER, FLAG_STONE);
      // Sprouting mandrake leaf rosettes inside soil
      for (const [mx, mz] of [[-0.48, -0.10], [-0.20, 0.12], [0.04, -0.08]]) {
        p.sphereOrEllipsoidM(mx, 0.74, mz, 0.16, 0.14, 0.16, PAL.MANDRAKE_LEAF, FLAG_FABRIC);
        p.coneOrPyramidM(mx, mz, 0.72, 0.24, 0.12, 0.02, false, PAL.LEEK_GREEN, FLAG_FABRIC);
      }
      // Side potting stool (+X) with freshly harvested humanoid mandrake root & thick cotton-leather earmuffs!
      p.woodBoxM(0.38, 0.05, -0.36, 0.82, 0.48, 0.36, PAL.OAK_MID, 1033);
      p.sphereOrEllipsoidM(0.54, 0.56, -0.14, 0.09, 0.08, 0.14, PAL.MANDRAKE_ROOT, FLAG_FABRIC);
      // Padded anti-scream earmuffs (arched iron headband + twin plump wool/leather ear-cups)
      p.sphereOrEllipsoidM(0.52, 0.57, 0.16, 0.08, 0.09, 0.07, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.72, 0.57, 0.16, 0.08, 0.09, 0.07, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.lineM(0.52, 0.64, 0.16, 0.62, 0.76, 0.16, 0.028, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.lineM(0.62, 0.76, 0.16, 0.72, 0.64, 0.16, 0.028, PAL.HIDE_TAWNY, FLAG_FABRIC);
    },
    bounds: { minX: -1.10, maxX: 1.10, minY: -0.48, maxY: 1.08, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'living_armor_discarded_shell_pile',
    className: 'LivingArmorDiscardedShellPile',
    nameZh: '被剥离软体后整齐堆叠的活动铠甲空壳与盾牌堆',
    nameEn: 'Shucked Living-Armor Empty Plate Cuirasses, Visored Helms and Heater Shields Pile',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.06,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.92, 0.84, 'moss', 1041);
      // Stacked empty steel cuirasses & pauldrons
      p.sphereOrEllipsoidM(-0.24, 0.28, -0.06, 0.30, 0.24, 0.24, PAL.STEEL_BLADE, FLAG_STEEL);
      p.sphereOrEllipsoidM(0.20, 0.26, -0.14, 0.28, 0.22, 0.24, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(-0.04, 0.56, -0.08, 0.26, 0.22, 0.22, PAL.STEEL_EDGE, FLAG_STEEL);
      // Overturned visored knight helms (showing amber mollusk-hinge interior) + leaning heater shield & shucking knife
      p.sphereOrEllipsoidM(-0.36, 0.20, 0.34, 0.16, 0.16, 0.16, PAL.STEEL_BLADE, FLAG_STEEL);
      p.sphereOrEllipsoidM(-0.36, 0.22, 0.36, 0.10, 0.08, 0.10, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.boxM(0.24, 0.08, 0.16, 0.68, 0.72, 0.26, PAL.STEEL_BLADE, FLAG_STEEL);
      p.boxM(0.36, 0.24, 0.25, 0.56, 0.56, 0.30, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(-0.08, 0.10, 0.38, 0.16, 0.12, 0.28, 0.03, PAL.STEEL_EDGE, FLAG_STEEL);
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 0.96, minZ: -1.00, maxZ: 1.00 },
  },
  {
    id: 'mimic_warning_chain_chest',
    className: 'MimicWarningChainChest',
    nameZh: '缠绕警示铁链与封印符纸的迷宫宝箱陈设',
    nameEn: 'Chain-Bound Quarantine Dungeon Treasure Chest Sealed with Warning Talismans',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.055,
    blockingRadius: 0.96,
    hasLight: true,
    lightConfig: { colorHex: 0xe69c46, intensity: 0.68, distance: 5.6, decay: 2.0, localOffset: { x: 0, y: 0.52, z: 0.28 } },
    sculpt(p) {
      p.groundedPlinthM(0.82, 0.68, 'moss', 1051);
      // Vaulted-lid oak & wrought-iron dungeon chest
      p.woodBoxM(-0.52, 0.05, -0.34, 0.52, 0.48, 0.34, PAL.OAK_DARK, 1052);
      p.cylinderM(0, 0.46, 0.46, 0, 0.01, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0, 0.48, 0, 0.52, 0.22, 0.34, PAL.CEDAR_DARK, FLAG_TIMBER);
      for (const ix of [-0.42, 0.0, 0.42]) {
        p.boxM(ix - 0.05, 0.05, -0.36, ix + 0.05, 0.66, 0.36, PAL.IRON_DARK, FLAG_IRON);
      }
      // Subtle glowing amber mimic-eye glint & ivory fang tips along front lid crack
      p.boxM(-0.18, 0.46, 0.32, 0.18, 0.50, 0.37, PAL.GLOW_LANTERN, FLAG_GLOW);
      for (const fx of [-0.14, -0.05, 0.05, 0.14]) {
        p.boxM(fx - 0.02, 0.43, 0.34, fx + 0.02, 0.48, 0.38, PAL.BONE_AGED, FLAG_STONE);
      }
      // Criss-crossing forged quarantine chains + heavy brass padlock + paper sealing talismans
      p.lineM(-0.54, 0.10, -0.36, 0.54, 0.68, 0.36, 0.042, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0.54, 0.10, -0.36, -0.54, 0.68, 0.36, 0.042, PAL.IRON_MID, FLAG_IRON);
      p.boxM(-0.08, 0.28, 0.35, 0.08, 0.44, 0.43, PAL.BRASS_AGED, FLAG_BRASS);
      p.boxM(-0.32, 0.34, 0.34, -0.18, 0.58, 0.39, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.20, 0.32, 0.34, 0.34, 0.56, 0.39, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.28, 0.42, 0.38, -0.22, 0.50, 0.41, PAL.RUBY_GARNET, FLAG_STONE);
    },
    bounds: { minX: -0.98, maxX: 0.98, minY: -0.48, maxY: 0.92, minZ: -0.84, maxZ: 0.84 },
  },
  {
    id: 'subterranean_giant_glow_shroom_cluster',
    className: 'SubterraneanGiantGlowShroomCluster',
    nameZh: '三株高低簇拥的地下发光巨型荧光伞菇簇',
    nameEn: 'Tri-Tiered Subterranean Bioluminescent Giant Canopy Mushroom Cluster',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.18,
    hasLight: true,
    lightConfig: { colorHex: 0x7ad4b4, intensity: 1.22, distance: 9.0, decay: 2.0, localOffset: { x: 0, y: 1.48, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.98, 0.94, 'moss', 1061);
      p.sphereOrEllipsoidM(0, 0.18, 0, 0.72, 0.22, 0.68, PAL.MOSS_STONE, FLAG_STONE);
      // Three tiered giant bioluminescent mushrooms (matriarch 2.15m, mid 1.48m, low 0.96m)
      const shrooms = [
        [-0.10, -0.08, 1.88, 0.58, 0.13],
        [0.38, 0.22, 1.28, 0.42, 0.10],
        [-0.44, 0.26, 0.82, 0.32, 0.08],
      ];
      for (const [sx, sz, h, capR, stemR] of shrooms) {
        p.lineM(sx * 0.6, 0.12, sz * 0.6, sx, h - 0.06, sz, stemR, PAL.LINEN_CREAM, FLAG_FABRIC);
        // Glowing bioluminescent gill underside
        p.cylinderM(sx, h - 0.10, h, sz, capR * 0.88, 0, PAL.GLOW_BIOLUM_SHROOM, FLAG_GLOW);
        // Domed spotted dusk-slate & teal upper mushroom cap
        p.sphereOrEllipsoidM(sx, h, sz, capR, capR * 0.46, capR, (wx, wy, wz) => {
          const spot = hash3i(Math.floor(wx * 7), Math.floor(wy * 7), Math.floor(wz * 7), 1063);
          return spot > 0.82 ? PAL.GLOW_BIOLUM_SHROOM : PAL.SHROOM_CAP_DUSK;
        }, FLAG_STONE);
      }
    },
    bounds: { minX: -1.16, maxX: 1.16, minY: -0.48, maxY: 2.32, minZ: -1.12, maxZ: 1.12 },
  },
  {
    id: 'dungeon_moss_stone_well',
    className: 'DungeonMossStoneWell',
    nameZh: '地下黄金乡青苔石砌辘轳水井与木桶',
    nameEn: 'Golden-Kingdom Subterranean Mossy Ashlar Windlass Well and Brass-Bound Oak Bucket',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.20,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.02, 1.02, 'moss', 1071);
      // Moss-draped circular dungeon masonry well curb + deep subterranean water shaft
      p.cylinderM(0, 0.05, 0.82, 0, 0.76, 0.52, (wx, wy, wz) => {
        return (wx * 3 + wy * 5 + wz * 2) % 1.1 > 0.55 ? PAL.MOSS_STONE : PAL.ASHLAR_MID;
      }, FLAG_STONE);
      p.cylinderM(0, 0.05, 0.44, 0, 0.52, 0, PAL.WATER_DARK, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.56, 0.36, 0.44, 0.24, 0.22, 0.18, PAL.MOSS_CREST, FLAG_STONE);
      // Twin carved timber uprights, crossbeam, iron crank & side oak water bucket
      for (const sx of [-0.64, 0.64]) {
        p.woodBoxM(sx - 0.07, 0.78, -0.08, sx + 0.07, 1.98, 0.08, PAL.CEDAR_DARK, 1072);
      }
      p.woodBoxM(-0.78, 1.92, -0.12, 0.78, 2.06, 0.12, PAL.OAK_DARK, 1073);
      p.lineM(-0.60, 1.48, 0, 0.60, 1.48, 0, 0.09, PAL.OAK_MID, FLAG_TIMBER);
      p.lineM(0.64, 1.48, 0, 0.78, 1.28, 0.18, 0.035, PAL.IRON_MID, FLAG_IRON);
      p.barrelM(0.58, 0.82, 0.28, 0.22, 0.13, PAL.OAK_LIGHT, PAL.BRASS_AGED);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 2.20, minZ: -1.18, maxZ: 1.18 },
  },
  {
    id: 'adventurer_camp_tent_and_pack',
    className: 'AdventurerCampTentAndPack',
    nameZh: '迷宫探险队双坡帆布矮帐、行军睡袋与铁锅背架',
    nameEn: 'Dungeon Expedition A-Frame Canvas Pup-Tent, Bedroll and Skillet Backpack Rig',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.38,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b868, intensity: 0.86, distance: 6.8, decay: 2.0, localOffset: { x: 0.78, y: 0.56, z: 0.42 } },
    sculpt(p) {
      p.groundedPlinthM(1.24, 1.06, 'earth', 1081);
      // Dual-slope A-frame expedition canvas pup-tent (-X side)
      p.woodBoxM(-0.34, 0.05, -0.82, -0.24, 1.22, -0.72, PAL.OAK_DARK, 1082);
      p.woodBoxM(-0.34, 0.05, 0.68, -0.24, 1.22, 0.78, PAL.OAK_DARK, 1083);
      p.gableRoofM(-1.06, 0.48, -0.80, 0.76, 0.08, 1.20, 'z', PAL.BURLAP_TAN, PAL.SAGE_HERB);
      // Rolled ochre wool sleeping bag protruding from tent entrance
      p.lineM(-0.36, 0.18, 0.20, -0.24, 0.18, 0.88, 0.15, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      // Explorer backpack frame (+X side) strapped with black iron skillet & brass camp lantern
      p.woodBoxM(0.56, 0.05, -0.22, 0.96, 0.78, 0.18, PAL.HIDE_TAWNY, 1084);
      p.sphereOrEllipsoidM(0.76, 0.84, -0.02, 0.22, 0.12, 0.16, PAL.SAGE_HERB, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.98, 0.48, -0.02, 0.05, 0.18, 0.18, PAL.IRON_DARK, FLAG_IRON);
      p.sphereOrEllipsoidM(0.78, 0.36, 0.42, 0.08, 0.11, 0.08, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.40, maxX: 1.40, minY: -0.48, maxY: 1.38, minZ: -1.22, maxZ: 1.22 },
  },
  {
    id: 'spice_and_dried_meat_hanging_rack',
    className: 'SpiceAndDriedMeatHangingRack',
    nameZh: '地下猎人安全屋风干魔物火腿与红椒蒜辫挂架',
    nameEn: 'Dungeon Safe-Room Pantry Rack Hanging Cured Monster Hams, Russet Chili Ristras and Garlic Braids',
    group: 'enclave_camp_battlefield',
    v18Domain: 'dungeon_meshi_ecology',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.14,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.00, 0.66, 'ashlar', 1091);
      for (const sx of [-0.80, 0.80]) {
        p.woodBoxM(sx - 0.07, 0.05, -0.28, sx + 0.07, 1.88, 0.28, PAL.OAK_DARK, 1092);
      }
      p.woodBoxM(-0.88, 1.78, -0.10, 0.88, 1.90, 0.10, PAL.CEDAR_DARK, 1093);
      // Cured monster hams, white garlic braids & dried russet chili strings
      p.sphereOrEllipsoidM(-0.48, 1.32, 0, 0.14, 0.34, 0.12, PAL.TERRACOTTA_DARK, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.0, 1.30, 0, 0.15, 0.36, 0.12, PAL.HIDE_TAWNY, FLAG_FABRIC);
      for (let k = 0; k < 5; k++) {
        p.sphereOrEllipsoidM(-0.22, 1.66 - k * 0.11, 0.02, 0.06, 0.06, 0.06, PAL.LINEN_CREAM, FLAG_FABRIC);
        p.sphereOrEllipsoidM(0.32, 1.66 - k * 0.11, 0.02, 0.06, 0.07, 0.05, PAL.CHILI_RUSSET, FLAG_FABRIC);
      }
      p.coneOrPyramidM(0.56, 0, 1.24, 0.50, 0.10, 0.03, false, PAL.SAGE_HERB, FLAG_FABRIC);
      // Stoneware curing salt barrel beneath rack
      p.barrelM(-0.44, 0.05, 0.48, 0.08, 0.20, PAL.OAK_MID, PAL.IRON_DARK);
    },
    bounds: { minX: -1.16, maxX: 1.16, minY: -0.48, maxY: 2.04, minZ: -0.82, maxZ: 0.82 },
  },

  // ================= I. V18 Isekai Workshop, Dungeon Interior & Fantasy Streetscape (14) =================
  {
    id: 'alchemy_retort_distiller_table',
    className: 'AlchemyRetortDistillerTable',
    nameZh: '异界炼金曲颈瓶螺旋冷凝实验台',
    nameEn: 'Isekai Alchemist Spiral-Condenser Retort Table with Glowing Emerald and Amber Elixir Flasks',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.16,
    hasLight: true,
    lightConfig: { colorHex: 0x86cf84, intensity: 0.96, distance: 7.2, decay: 2.0, localOffset: { x: 0.24, y: 1.16, z: 0.06 } },
    sculpt(p) {
      p.groundedPlinthM(1.00, 0.70, 'ashlar', 1101);
      for (const [lx, lz] of [[-0.80, -0.36], [0.80, -0.36], [-0.80, 0.36], [0.80, 0.36]]) {
        p.woodBoxM(lx - 0.06, 0.05, lz - 0.06, lx + 0.06, 0.86, lz + 0.06, PAL.OAK_DARK, 1102);
      }
      p.stoneBoxM(-0.88, 0.86, -0.44, 0.88, 0.96, 0.44, PAL.SLATE_DARK, PAL.BASALT_DARK, 1103);
      // Burner & retort flask (-X), helical brass condenser coil (center), emerald & amber elixir flasks (+X)
      p.boxM(-0.62, 0.96, -0.10, -0.38, 1.08, 0.14, PAL.GLOW_EMBER, FLAG_GLOW);
      p.sphereOrEllipsoidM(-0.50, 1.26, 0.02, 0.16, 0.18, 0.16, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(-0.50, 1.42, 0.02, -0.06, 1.54, 0.02, 0.04, PAL.BRASS_AGED, FLAG_BRASS);
      for (let c = 0; c < 4; c++) {
        const cy = 1.46 - c * 0.10;
        p.cylinderM(-0.04, cy - 0.03, cy + 0.03, 0.02, 0.10, 0.05, PAL.BRASS_AGED, FLAG_BRASS);
      }
      p.sphereOrEllipsoidM(0.28, 1.12, 0.06, 0.14, 0.16, 0.14, PAL.GLOW_EMERALD_ALCHEM, FLAG_GLOW);
      p.cylinderM(0.28, 1.26, 1.38, 0.06, 0.05, 0, PAL.SLIME_MINT, FLAG_STONE);
      p.sphereOrEllipsoidM(0.60, 1.10, -0.08, 0.12, 0.14, 0.12, PAL.GLOW_LANTERN, FLAG_GLOW);
      p.cylinderM(0.60, 1.22, 1.34, -0.08, 0.045, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -1.16, maxX: 1.16, minY: -0.48, maxY: 1.70, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'mana_potion_crate_stack',
    className: 'ManaPotionCrateStack',
    nameZh: '红蓝魔药玻璃瓶木箱堆',
    nameEn: 'Stacked Slatted Apothecary Crates of Ruby Health and Azure Mana Glass Potion Flasks',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.055,
    blockingRadius: 1.06,
    hasLight: true,
    lightConfig: { colorHex: 0x7ab8d9, intensity: 0.88, distance: 6.6, decay: 2.0, localOffset: { x: 0.0, y: 0.88, z: 0.08 } },
    sculpt(p) {
      p.groundedPlinthM(0.90, 0.78, 'ashlar', 1111);
      // Lower closed crate (-X), lower ruby-potion crate (+X), and upper open azure-mana crate
      p.woodBoxM(-0.74, 0.05, -0.42, -0.04, 0.56, 0.36, PAL.OAK_DARK, 1112);
      p.woodBoxM(0.02, 0.05, -0.38, 0.74, 0.44, 0.38, PAL.OAK_MID, 1113);
      p.boxM(0.08, 0.34, -0.32, 0.68, 0.44, 0.32, PAL.STRAW_GOLD, FLAG_FABRIC);
      for (const [bx, bz] of [[0.22, -0.14], [0.52, -0.14], [0.22, 0.14], [0.52, 0.14]]) {
        p.sphereOrEllipsoidM(bx, 0.50, bz, 0.09, 0.10, 0.09, PAL.RUBY_GARNET, FLAG_STONE);
        p.sphereOrEllipsoidM(bx, 0.52, bz, 0.06, 0.07, 0.06, PAL.GLOW_RUBY_POTION, FLAG_GLOW);
        p.cylinderM(bx, 0.58, 0.65, bz, 0.035, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
      }
      // Upper open crate holding glowing azure mana flasks
      p.woodBoxM(-0.68, 0.56, -0.34, 0.02, 0.94, 0.30, PAL.OAK_LIGHT, 1114);
      p.boxM(-0.62, 0.84, -0.28, -0.04, 0.94, 0.24, PAL.STRAW_GOLD, FLAG_FABRIC);
      for (const [bx, bz] of [[-0.48, -0.10], [-0.18, -0.10], [-0.48, 0.12], [-0.18, 0.12]]) {
        p.sphereOrEllipsoidM(bx, 1.00, bz, 0.09, 0.10, 0.09, PAL.MANA_COBALT_MUTED, FLAG_STONE);
        p.sphereOrEllipsoidM(bx, 1.02, bz, 0.06, 0.07, 0.06, PAL.GLOW_MANA_AZURE, FLAG_GLOW);
        p.cylinderM(bx, 1.08, 1.15, bz, 0.035, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.06, maxX: 1.06, minY: -0.48, maxY: 1.30, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'runic_dungeon_depth_milestone',
    className: 'RunicDungeonDepthMilestone',
    nameZh: '迷宫层数与生态警示符文石碑',
    nameEn: 'Labyrinth Stratum Depth Milestone and Monster-Ecology Warning Runic Stele',
    group: 'territory_boundary',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 0.88,
    hasLight: true,
    lightConfig: { colorHex: 0x78d4cf, intensity: 0.92, distance: 7.2, decay: 2.0, localOffset: { x: 0, y: 1.36, z: 0.18 } },
    sculpt(p) {
      p.groundedPlinthM(0.70, 0.64, 'moss', 1121);
      p.stoneBoxM(-0.48, 0.05, -0.36, 0.48, 0.36, 0.36, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1122);
      p.stoneBoxM(-0.36, 0.36, -0.22, 0.36, 1.96, 0.22, PAL.SLATE_DARK, PAL.BASALT_DARK, 1123);
      p.coneOrPyramidM(0, 0, 1.96, 0.32, 0.36, 0.06, true, PAL.MOSS_STONE, FLAG_STONE);
      // Glowing cyan floor-depth stratum notches + bronze monster warning relief plate
      for (const ry of [1.18, 1.42, 1.66]) {
        p.boxM(-0.22, ry, 0.20, 0.22, ry + 0.06, 0.25, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      }
      p.boxM(-0.24, 0.62, 0.20, 0.24, 1.02, 0.26, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -0.88, maxX: 0.88, minY: -0.48, maxY: 2.42, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'sunken_house_fireplace_hearth',
    className: 'SunkenHouseFireplaceHearth',
    nameZh: '地下古民居石砌壁炉与铜壶',
    nameEn: 'Subterranean Golden-Village Stone Hearth Fireplace with Mantelpiece and Hanging Copper Kettle',
    group: 'enclave_camp_battlefield',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.24,
    hasLight: true,
    lightConfig: { colorHex: 0xeb8438, intensity: 1.20, distance: 8.2, decay: 2.0, localOffset: { x: 0, y: 0.48, z: 0.14 } },
    sculpt(p) {
      p.groundedPlinthM(1.08, 0.74, 'moss', 1131);
      // Left & right hearth piers, rear fireback wall, oak mantelpiece & tapered stone chimney breast
      p.stoneBoxM(-0.88, 0.05, -0.46, -0.46, 1.24, 0.34, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 1132);
      p.stoneBoxM(0.46, 0.05, -0.46, 0.88, 1.24, 0.34, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 1133);
      p.stoneBoxM(-0.48, 0.05, -0.48, 0.48, 1.24, -0.18, PAL.BASALT_DARK, PAL.ASHLAR_DARK, 1134);
      p.stoneBoxM(-0.88, 1.02, -0.46, 0.88, 1.26, 0.34, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1135);
      p.woodBoxM(-0.96, 1.26, -0.48, 0.96, 1.38, 0.42, PAL.OAK_DARK, 1136);
      p.coneOrPyramidM(0, -0.12, 1.38, 0.96, 0.68, 0.38, true, PAL.ASHLAR_MID, FLAG_STONE);
      // Glowing hearth logs + swinging iron crane suspending warm red-copper kettle
      p.sphereOrEllipsoidM(0, 0.22, 0.02, 0.28, 0.12, 0.18, PAL.GLOW_EMBER, FLAG_GLOW);
      p.lineM(-0.44, 0.78, -0.02, 0.08, 0.78, 0.06, 0.032, PAL.IRON_DARK, FLAG_IRON);
      p.sphereOrEllipsoidM(0.04, 0.52, 0.06, 0.16, 0.14, 0.16, PAL.COPPER_WARM, FLAG_BRASS);
    },
    bounds: { minX: -1.24, maxX: 1.24, minY: -0.48, maxY: 2.48, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'explorer_journal_lectern',
    className: 'ExplorerJournalLectern',
    nameZh: '摊开前人探险手记的木制诵读台',
    nameEn: 'Dungeon Explorer Field Lectern with Open Bestiary Sketchbook, Brass Compass and Tallow Candle',
    group: 'enclave_camp_battlefield',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.055,
    blockingRadius: 0.86,
    hasLight: true,
    lightConfig: { colorHex: 0xf0bc6e, intensity: 0.82, distance: 6.4, decay: 2.0, localOffset: { x: -0.30, y: 1.32, z: -0.10 } },
    sculpt(p) {
      p.groundedPlinthM(0.68, 0.64, 'moss', 1141);
      p.stoneBoxM(-0.38, 0.05, -0.34, 0.38, 0.36, 0.34, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1142);
      p.woodBoxM(-0.18, 0.36, -0.18, 0.18, 1.06, 0.18, PAL.OAK_DARK, 1143);
      p.woodBoxM(-0.46, 1.04, -0.30, 0.46, 1.18, 0.30, PAL.OAK_MID, 1144);
      // Open field-ecology leather journal + brass compass + tallow candle
      p.boxM(-0.36, 1.18, -0.20, 0.24, 1.25, 0.22, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.boxM(-0.32, 1.22, -0.16, -0.06, 1.28, 0.18, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.02, 1.22, -0.16, 0.22, 1.28, 0.18, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.cylinderM(0.34, 1.18, 1.25, 0.10, 0.08, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(-0.34, 1.18, 1.34, -0.16, 0.04, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.34, 1.38, -0.16, 0.04, 0.06, 0.04, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.48, maxY: 1.58, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'subterranean_sluice_wheel_gear',
    className: 'SubterraneanSluiceWheelGear',
    nameZh: '暗河水闸黄铜齿轮绞盘',
    nameEn: 'Subterranean Aqueduct Sluice-Gate Brass Reduction Gear and Iron Chain Winch',
    group: 'enclave_camp_battlefield',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.10,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.94, 0.74, 'moss', 1151);
      // Twin mossy ashlar winch cheeks flanking central sluice chain well
      p.stoneBoxM(-0.74, 0.05, -0.36, -0.36, 1.18, 0.36, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1152);
      p.stoneBoxM(0.36, 0.05, -0.36, 0.74, 1.18, 0.36, PAL.MOSS_STONE, PAL.ASHLAR_DARK, 1153);
      p.lineM(-0.56, 0.96, 0, 0.68, 0.96, 0, 0.09, PAL.IRON_DARK, FLAG_IRON);
      // Interlocking brass reduction gear + spoked operator handwheel + vertical hoisting chain
      p.wheelM(-0.22, 0.96, 0, 0.38, 0.055, 'x', PAL.BRASS_AGED, PAL.GOLD_HOARD);
      p.wheelM(0.24, 0.96, 0, 0.28, 0.05, 'x', PAL.BRONZE_PATINA, PAL.IRON_MID);
      p.wheelM(0.80, 0.96, 0, 0.44, 0.045, 'x', PAL.OAK_MID, PAL.BRASS_AGED);
      p.lineM(0.02, 0.96, 0, 0.02, 0.05, 0, 0.045, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.56, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'petrified_adventurer_statue',
    className: 'PetrifiedAdventurerStatue',
    nameZh: '被鸡蛇兽石化的持盾冒险者微体素石像',
    nameEn: 'Cockatrice-Petrified Shield-Bearing Adventurer Limestone Statue',
    group: 'enclave_camp_battlefield',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.055,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.74, 0.74, 'moss', 1161);
      // Cracked dungeon flagstone footing + dropped stone-encrusted short sword
      p.cylinderM(0, 0.05, 0.20, 0, 0.52, 0, PAL.ASHLAR_DARK, FLAG_STONE);
      p.lineM(0.18, 0.22, 0.28, 0.46, 0.24, 0.08, 0.038, PAL.PETRIFIED_SHADOW, FLAG_STONE);
      // Petrified adventurer in defensive recoil stance: boots, legs, cloaked torso, helmeted head, raised shield!
      p.boxM(-0.22, 0.20, -0.10, -0.06, 0.78, 0.08, PAL.PETRIFIED_SHADOW, FLAG_STONE);
      p.boxM(0.08, 0.20, -0.18, 0.24, 0.78, 0.00, PAL.PETRIFIED_SHADOW, FLAG_STONE);
      p.boxM(-0.22, 0.76, -0.14, 0.22, 1.38, 0.12, PAL.PETRIFIED_STONE, FLAG_STONE);
      // Flowing petrified cloak &moss patches on shoulder
      p.lineM(0.0, 1.34, -0.12, 0.06, 0.36, -0.34, 0.18, PAL.PETRIFIED_SHADOW, FLAG_STONE);
      p.sphereOrEllipsoidM(0.18, 1.36, -0.06, 0.12, 0.08, 0.12, PAL.MOSS_CREST, FLAG_STONE);
      // Turned visored head + recoiling right arm + raised petrified heater shield (+Z)
      p.sphereOrEllipsoidM(0.02, 1.56, -0.02, 0.15, 0.17, 0.15, PAL.PETRIFIED_STONE, FLAG_STONE);
      p.lineM(0.20, 1.28, 0.0, 0.40, 1.54, -0.10, 0.07, PAL.PETRIFIED_STONE, FLAG_STONE);
      p.lineM(-0.20, 1.24, 0.04, -0.14, 1.18, 0.28, 0.07, PAL.PETRIFIED_STONE, FLAG_STONE);
      p.boxM(-0.34, 0.86, 0.26, 0.14, 1.46, 0.35, PAL.PETRIFIED_STONE, FLAG_STONE);
    },
    bounds: { minX: -0.92, maxX: 0.92, minY: -0.48, maxY: 1.88, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'dragon_hoard_coin_and_chalice_mound',
    className: 'DragonHoardCoinAndChaliceMound',
    nameZh: '炎龙巢穴金币金杯秘宝堆',
    nameEn: 'Dragon Lair Shimmering Gold-Coin Mound with Jewel Coffer, Crown and Golden Chalices',
    group: 'enclave_camp_battlefield',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.22,
    hasLight: true,
    lightConfig: { colorHex: 0xf2c464, intensity: 1.06, distance: 7.8, decay: 2.0, localOffset: { x: 0, y: 0.74, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(1.06, 0.98, 'basalt', 1171);
      // glittering stepped drift of minted gold coins
      p.coneOrPyramidM(0, 0, 0.05, 0.56, 0.88, 0.22, false, (wx, wy, wz) => {
        const g = hash3i(Math.floor(wx * 11), Math.floor(wy * 11), Math.floor(wz * 11), 1173);
        return g > 0.48 ? PAL.GOLD_BRIGHT : PAL.GOLD_HOARD;
      }, FLAG_BRASS);
      // Half-buried ornate treasure coffer, golden goblets & astral crown jewel
      p.woodBoxM(-0.52, 0.22, -0.24, -0.06, 0.58, 0.18, PAL.CEDAR_DARK, 1172);
      p.boxM(-0.54, 0.44, -0.26, -0.04, 0.54, 0.20, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.cylinderM(0.32, 0.34, 0.62, 0.14, 0.09, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.cylinderM(0.10, 0.52, 0.66, -0.04, 0.16, 0.11, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.10, 0.68, 0.10, 0.06, 0.06, 0.06, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      p.sphereOrEllipsoidM(-0.24, 0.62, 0.02, 0.06, 0.06, 0.06, PAL.GLOW_RUBY_POTION, FLAG_GLOW);
    },
    bounds: { minX: -1.22, maxX: 1.22, minY: -0.48, maxY: 0.94, minZ: -1.14, maxZ: 1.14 },
  },
  {
    id: 'dullahan_black_iron_banner',
    className: 'DullahanBlackIronBanner',
    nameZh: '魔王军黑铁残破战旗与骨矛架',
    nameEn: 'Demon-Army Dullahan Black-Iron Standard and Crossed Bone-Pike Rack',
    group: 'territory_boundary',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.062,
    blockingRadius: 1.04,
    hasLight: true,
    lightConfig: { colorHex: 0x7ad4cf, intensity: 0.96, distance: 7.6, decay: 2.0, localOffset: { x: 0, y: 2.18, z: 0.16 } },
    sculpt(p) {
      p.groundedPlinthM(0.84, 0.78, 'basalt', 1181);
      p.coneOrPyramidM(0, 0, 0.05, 0.44, 0.62, 0.30, true, PAL.BASALT_DARK, FLAG_STONE);
      p.cylinderM(0, 0.44, 2.94, 0, 0.08, 0, PAL.IRON_DARK, FLAG_IRON);
      // Crossed monster-bone pikes at base
      p.lineM(-0.56, 0.14, 0.18, 0.48, 1.78, 0.12, 0.045, PAL.BONE_AGED, FLAG_STONE);
      p.lineM(0.56, 0.14, 0.18, -0.48, 1.78, 0.12, 0.045, PAL.BONE_AGED, FLAG_STONE);
      // Spiked black-iron crossbar + tattered charcoal & abyss-violet war banner + soul-flame visor crest
      p.boxM(-0.58, 2.66, -0.06, 0.58, 2.76, 0.06, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(-0.46, 1.22, -0.03, 0.46, 2.66, 0.03, (wx, wy) => {
        if (wy < 1.54 && Math.abs(wx) < 0.14) return 0; // swallowtail notch
        return Math.abs(wx) < 0.22 ? PAL.ABYSS_VIOLET_CLOTH : PAL.CHARCOAL_CLOTH;
      }, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0, 2.18, 0.08, 0.11, 0.13, 0.08, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.48, maxY: 3.12, minZ: -0.96, maxZ: 0.96 },
  },
  {
    id: 'crystal_leyline_cluster_spire',
    className: 'CrystalLeylineClusterSpire',
    nameZh: '天然魔素紫晶簇石笋',
    nameEn: 'Natural Mana-Leyline Diverging Amethyst Crystal Spire Outcrop',
    group: 'territory_boundary',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.06,
    blockingRadius: 1.08,
    hasLight: true,
    lightConfig: { colorHex: 0xb08ae0, intensity: 1.24, distance: 8.8, decay: 2.0, localOffset: { x: 0, y: 1.38, z: 0 } },
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.88, 'basalt', 1191);
      p.coneOrPyramidM(0, 0, 0.05, 0.42, 0.74, 0.46, true, PAL.BASALT_MID, FLAG_STONE);
      // Central tall hexagonal amethyst spire + 4 angled satellite crystal prisms
      p.coneOrPyramidM(0, 0, 0.34, 1.88, 0.28, 0.04, true, (wx, wy) => {
        return wy > 1.42 ? PAL.GLOW_AMETHYST : PAL.AMETHYST_MID;
      }, FLAG_GLOW);
      const prongs = [
        [-0.36, -0.18, -0.58, 1.44, -0.28],
        [0.38, -0.14, 0.62, 1.36, -0.22],
        [-0.24, 0.34, -0.44, 1.22, 0.54],
        [0.28, 0.30, 0.48, 1.52, 0.46],
      ];
      for (const [x0, z0, x1, y1, z1] of prongs) {
        p.lineM(x0, 0.28, z0, x1, y1, z1, 0.13, PAL.AMETHYST_DEEP, FLAG_STONE);
        p.sphereOrEllipsoidM(x1, y1 + 0.04, z1, 0.09, 0.12, 0.09, PAL.GLOW_AMETHYST, FLAG_GLOW);
      }
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 2.38, minZ: -1.08, maxZ: 1.08 },
  },
  {
    id: 'wooden_barrel_tap_ale_stand',
    className: 'WoodenBarrelTapAleStand',
    nameZh: '酒馆橡木龙头麦酒桶架',
    nameEn: 'Guild-Tavern Horizontal Master Ale Cask Cradle with Brass Spigot and Frothy Steins',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.80, 'ashlar', 1201);
      // Heavy notched oak cradle trestle
      p.woodBoxM(-0.74, 0.05, -0.42, 0.52, 0.56, -0.26, PAL.OAK_DARK, 1202);
      p.woodBoxM(-0.74, 0.05, 0.14, 0.52, 0.56, 0.30, PAL.OAK_DARK, 1203);
      // Massive horizontal staved oak ale tun + iron hoops + brass tap spigot
      p.lineM(-0.10, 0.88, -0.50, -0.10, 0.88, 0.40, 0.38, PAL.OAK_MID, FLAG_TIMBER);
      p.cylinderM(-0.10, 0.86, 0.90, 0.38, 0.36, 0.30, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.10, 0.68, 0.40, -0.10, 0.62, 0.56, 0.04, PAL.BRASS_AGED, FLAG_BRASS);
      // Front drip board & two frothy guild ale mugs
      p.woodBoxM(-0.42, 0.05, 0.38, 0.38, 0.24, 0.62, PAL.CEDAR_DARK, 1204);
      for (const mx of [-0.10, 0.18]) {
        p.cylinderM(mx, 0.24, 0.44, 0.50, 0.08, 0, PAL.OAK_LIGHT, FLAG_TIMBER);
        p.sphereOrEllipsoidM(mx, 0.46, 0.50, 0.085, 0.05, 0.085, PAL.LINEN_CREAM, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 1.44, minZ: -0.96, maxZ: 0.96 },
  },
  {
    id: 'clockwork_automaton_repair_bench',
    className: 'ClockworkAutomatonRepairBench',
    nameZh: '发条魔偶检修台',
    nameEn: 'Artificer Clockwork Automaton Golem Torso Overhaul Workbench and Brass Gear Rack',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.056,
    blockingRadius: 1.18,
    hasLight: true,
    lightConfig: { colorHex: 0x7ad4cf, intensity: 0.88, distance: 6.6, decay: 2.0, localOffset: { x: -0.14, y: 1.24, z: 0.14 } },
    sculpt(p) {
      p.groundedPlinthM(1.02, 0.74, 'ashlar', 1211);
      // Iron-framed artificer workbench + pegboard tool rack
      p.woodBoxM(-0.88, 0.05, -0.42, 0.88, 0.86, 0.40, PAL.OAK_DARK, 1212);
      p.boxM(-0.92, 0.84, -0.46, 0.92, 0.94, 0.44, PAL.IRON_MID, FLAG_IRON);
      p.woodBoxM(-0.88, 0.94, -0.44, 0.88, 1.66, -0.34, PAL.CEDAR_DARK, 1213);
      // Half-assembled bronze & steel clockwork automaton torso + glowing cyan ocular core + winding key
      p.boxM(-0.36, 0.94, -0.12, 0.08, 1.38, 0.20, PAL.BRONZE_PATINA, FLAG_BRASS);
      p.sphereOrEllipsoidM(-0.14, 1.48, 0.04, 0.13, 0.14, 0.13, PAL.STEEL_BLADE, FLAG_STEEL);
      p.sphereOrEllipsoidM(-0.14, 1.48, 0.15, 0.05, 0.05, 0.04, PAL.GLOW_ASTRAL_CYAN, FLAG_GLOW);
      p.wheelM(-0.40, 1.24, 0.04, 0.16, 0.04, 'x', PAL.BRASS_AGED, PAL.GOLD_HOARD);
      // Spare cogwheel & steel wrench on right (+X)
      p.wheelM(0.48, 0.98, 0.04, 0.22, 0.035, 'z', PAL.BRASS_AGED, PAL.BRASS_AGED);
      p.lineM(0.28, 1.28, -0.32, 0.64, 1.42, -0.32, 0.035, PAL.STEEL_EDGE, FLAG_STEEL);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.82, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'golden_orchard_fruit_basket_cart',
    className: 'GoldenOrchardFruitBasketCart',
    nameZh: '黄金乡金果手推独轮木车',
    nameEn: 'Golden-Kingdom Subterranean Orchard Wooden Wheelbarrow Heaped with Luminous Golden Fruit',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.22,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.84, 1.10, 'moss', 1221);
      // Front iron-rimmed wooden wheel (-Z), flared plank hopper & rear handles/legs (+Z)
      p.wheelM(0, 0.34, -0.68, 0.30, 0.05, 'x', PAL.OAK_DARK, PAL.IRON_MID);
      p.lineM(-0.34, 0.34, -0.68, -0.42, 0.58, 0.88, 0.048, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.34, 0.34, -0.68, 0.42, 0.58, 0.88, 0.048, PAL.OAK_DARK, FLAG_TIMBER);
      p.woodBoxM(-0.42, 0.05, 0.42, -0.32, 0.52, 0.52, PAL.OAK_DARK, 1222);
      p.woodBoxM(0.32, 0.05, 0.42, 0.42, 0.52, 0.52, PAL.OAK_DARK, 1223);
      p.woodBoxM(-0.44, 0.44, -0.42, 0.44, 0.84, 0.46, PAL.OAK_MID, 1224);
      // Wicker baskets overflowing with golden orchard fruits & leafy sprigs
      p.cylinderM(0, 0.80, 0.96, 0.02, 0.36, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
      for (const [fx, fy, fz] of [[-0.16, 0.98, -0.12], [0.16, 0.98, -0.10], [0.0, 1.04, 0.12], [-0.14, 0.96, 0.20], [0.18, 0.96, 0.18]]) {
        p.sphereOrEllipsoidM(fx, fy, fz, 0.11, 0.11, 0.11, PAL.GOLD_BRIGHT, FLAG_BRASS);
      }
      p.sphereOrEllipsoidM(0.0, 1.08, -0.02, 0.16, 0.06, 0.10, PAL.LEEK_GREEN, FLAG_FABRIC);
    },
    bounds: { minX: -1.00, maxX: 1.00, minY: -0.48, maxY: 1.28, minZ: -1.26, maxZ: 1.26 },
  },
  {
    id: 'guild_rank_trophy_cabinet',
    className: 'GuildRankTrophyCabinet',
    nameZh: '公会讨伐魔物角冠标本陈列柜',
    nameEn: 'Adventurers Guild Walnut Trophy Cabinet Displaying Subjugated Behemoth Horns and Monster Core',
    group: 'town_workshop_livelihood',
    v18Domain: 'isekai_workshop_labyrinth',
    isV18Expansion: true,
    voxelSize: 0.058,
    blockingRadius: 1.12,
    hasLight: true,
    lightConfig: { colorHex: 0xb08ae0, intensity: 0.86, distance: 6.6, decay: 2.0, localOffset: { x: 0.24, y: 1.54, z: 0.12 } },
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.64, 'ashlar', 1231);
      // Walnut trophy cabinet carcass: lower double-door base + open upper display vitrine + pediment crown
      p.woodBoxM(-0.78, 0.05, -0.34, 0.78, 0.74, 0.28, PAL.CEDAR_DARK, 1232);
      p.woodBoxM(-0.78, 0.74, -0.34, 0.78, 2.02, -0.18, PAL.CEDAR_DARK, 1233);
      p.woodBoxM(-0.78, 0.74, -0.34, -0.66, 2.02, 0.26, PAL.OAK_DARK, 1234);
      p.woodBoxM(0.66, 0.74, -0.34, 0.78, 2.02, 0.26, PAL.OAK_DARK, 1235);
      p.woodBoxM(-0.76, 1.36, -0.26, 0.76, 1.44, 0.24, PAL.OAK_MID, 1236);
      p.gableRoofM(-0.84, 0.84, -0.38, 0.32, 2.00, 2.26, 'x', PAL.CEDAR_DARK, PAL.OAK_DARK);
      // Middle shelf: mounted Behemoth/Minotaur horn crown on brass heraldic plaque
      p.boxM(-0.24, 0.86, -0.18, 0.24, 1.16, -0.10, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(-0.10, 1.02, -0.08, -0.48, 1.24, 0.14, 0.055, PAL.BONE_AGED, FLAG_STONE);
      p.lineM(0.10, 1.02, -0.08, 0.48, 1.24, 0.14, 0.055, PAL.BONE_AGED, FLAG_STONE);
      // Upper shelf: gilded chalice trophy (-X) & mounted S-rank amethyst monster core (+X)
      p.cylinderM(-0.30, 1.44, 1.74, 0.0, 0.10, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.cylinderM(0.26, 1.44, 1.56, 0.0, 0.12, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.26, 1.68, 0.0, 0.12, 0.14, 0.12, PAL.GLOW_AMETHYST, FLAG_GLOW);
    },
    bounds: { minX: -1.12, maxX: 1.12, minY: -0.48, maxY: 2.40, minZ: -0.80, maxZ: 0.80 },
  },

  /* ------------------------------------------------------------------------
   * V19 EXPANSION - GROUP A: Shabby Street & Weathered Wilderness Clutter (8)
   * ---------------------------------------------------------------------- */
  {
    id: 'chipped_leaky_hooped_barrel',
    className: 'ChippedLeakyHoopedBarrel',
    nameZh: '缺口漏水箍铁破木桶',
    nameEn: 'Chipped Stave Leaking Rusted-Hoop Broken Wooden Barrel with Wet Puddle',
    group: 'town_workshop_livelihood',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['leaky_broken_barrel', 'broken_water_barrel'],
    voxelSize: 0.048,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.72, 0.72, 'earth', 1901);
      // Wet puddle spread across muddy earth apron (+X/+Z leak side)
      p.cylinderM(0.22, 0.03, 0.08, 0.20, 0.42, 0, PAL.WATER_DARK, FLAG_STONE);
      p.cylinderM(0.36, 0.03, 0.07, 0.30, 0.24, 0, PAL.WATER_DARK, FLAG_STONE);
      // Outer weathered oak stave barrel shell + lower intact rusted hoop
      p.barrelM(-0.06, 0.05, 0.96, -0.04, 0.40, PAL.OAK_DARK, PAL.RUST_IRON_FLAKED);
      // Hollow out barrel interior and fill lower half with dark stagnant rainwater
      p.cylinderM(-0.06, 0.14, 1.04, -0.04, 0.30, 0, 0);
      p.cylinderM(-0.06, 0.14, 0.56, -0.04, 0.31, 0, PAL.WATER_DARK, FLAG_STONE);
      // Carve jagged broken stave notches along +X and +Z upper rim
      p.carveBoxM(0.10, 0.62, -0.10, 0.42, 1.06, 0.18);
      p.carveBoxM(-0.14, 0.76, 0.16, 0.14, 1.06, 0.42);
      p.carveBoxM(-0.42, 0.84, -0.16, -0.22, 1.06, 0.08);
      // Snapped upper iron hoop drooping diagonally & fallen stave plank on mud
      p.lineM(-0.38, 0.74, -0.06, 0.30, 0.46, 0.26, 0.032, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.boxM(0.14, 0.08, 0.06, 0.22, 0.60, 0.14, PAL.WATER_DARK, FLAG_STONE);
      p.woodBoxM(0.24, 0.05, -0.36, 0.56, 0.12, -0.18, PAL.ROTTED_TIMBER, 1902);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.48, maxY: 1.16, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'leaning_broken_rung_ladder',
    className: 'LeaningBrokenRungLadder',
    nameZh: '斜靠墙角的断档旧木梯',
    nameEn: 'Weathered Leaning Timber Wall-Corner Ladder with Snapped Missing Rungs',
    group: 'town_workshop_livelihood',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['broken_wooden_ladder', 'shabby_leaning_ladder'],
    voxelSize: 0.050,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.76, 0.74, 'moss', 1905);
      // Low crumbled mossy stone wall-corner stub at -Z for physical leaning anchor
      p.stoneBoxM(-0.62, 0.05, -0.56, 0.62, 1.62, -0.34, PAL.ASHLAR_DARK, PAL.MOSS_STONE, 1906);
      p.carveBoxM(0.24, 1.24, -0.58, 0.64, 1.66, -0.32);
      p.boxM(-0.60, 0.05, -0.34, -0.22, 0.24, -0.22, PAL.MOSS_CREST, FLAG_FABRIC);
      // Twin canted weathered oak ladder side-rails leaning from Z=+0.46 up to wall at Z=-0.30
      p.lineM(-0.30, 0.05, 0.46, -0.26, 2.02, -0.30, 0.048, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.28, 0.05, 0.48, 0.24, 1.96, -0.30, 0.048, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      // 6 rungs: rungs 1, 3, 5 intact (slightly crooked), rungs 2 & 4 snapped mid-span!
      const rungSpecs = [
        { t: 0.14, intact: true, tilt: 0.02 },
        { t: 0.30, intact: false, stubLeft: true },
        { t: 0.46, intact: true, tilt: -0.03 },
        { t: 0.62, intact: false, stubLeft: false },
        { t: 0.78, intact: true, tilt: 0.02 },
        { t: 0.92, intact: true, tilt: -0.01 },
      ];
      for (const rs of rungSpecs) {
        const yL = 0.05 + 1.97 * rs.t;
        const zL = 0.46 + (-0.76) * rs.t;
        if (rs.intact) {
          p.lineM(-0.28, yL, zL, 0.26, yL + rs.tilt, zL, 0.034, PAL.OAK_MID, FLAG_TIMBER);
        } else if (rs.stubLeft) {
          p.lineM(-0.28, yL, zL, -0.06, yL - 0.05, zL + 0.03, 0.032, PAL.ROTTED_TIMBER, FLAG_TIMBER);
        } else {
          p.lineM(0.06, yL - 0.06, zL + 0.02, 0.26, yL, zL, 0.032, PAL.ROTTED_TIMBER, FLAG_TIMBER);
        }
      }
      // Fallen broken wooden rung & frayed hemp lashing on ground
      p.lineM(-0.18, 0.08, 0.12, 0.24, 0.08, 0.26, 0.034, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.cylinderM(-0.28, 1.52, 1.62, -0.12, 0.07, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -0.90, maxX: 0.90, minY: -0.48, maxY: 2.16, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'patched_burlap_grain_sack_pile',
    className: 'PatchedBurlapGrainSackPile',
    nameZh: '打着麻布补丁的粮袋堆',
    nameEn: 'Burlap-Patched Slumped Grain Sack Pile with Broken Pallet and Spilled Wheat',
    group: 'town_workshop_livelihood',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['patched_grain_sacks', 'burlap_sack_pile'],
    voxelSize: 0.050,
    blockingRadius: 1.02,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.76, 'earth', 1911);
      // Cracked damp timber pallet with one missing corner slat
      for (let sx = -0.68; sx <= 0.64; sx += 0.24) {
        const zEnd = sx > 0.35 ? 0.26 : 0.56;
        p.woodBoxM(sx, 0.05, -0.54, sx + 0.16, 0.13, zEnd, PAL.ROTTED_TIMBER, 1912);
      }
      // Bottom 3 slumped grain sacks + 1 top cross-stacked sack
      p.sphereOrEllipsoidM(-0.32, 0.32, -0.10, 0.34, 0.22, 0.28, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.26, 0.30, -0.12, 0.34, 0.21, 0.27, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.02, 0.28, 0.26, 0.32, 0.20, 0.25, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.06, 0.62, -0.06, 0.33, 0.20, 0.25, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Tied sack-neck knots & ears
      p.coneOrPyramidM(-0.62, -0.10, 0.30, 0.16, 0.11, 0.04, false, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.coneOrPyramidM(0.56, -0.12, 0.28, 0.16, 0.11, 0.04, false, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      p.coneOrPyramidM(-0.06, -0.32, 0.64, 0.16, 0.11, 0.04, false, PAL.RUST_BANNER, FLAG_FABRIC);
      // Distinct stitched square cloth patches across worn sack bellies
      p.boxM(-0.46, 0.42, 0.04, -0.24, 0.52, 0.20, PAL.RUST_BANNER, FLAG_FABRIC);
      p.boxM(0.14, 0.38, 0.02, 0.36, 0.49, 0.18, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.18, 0.74, -0.14, 0.06, 0.83, 0.06, PAL.SAGE_HERB, FLAG_FABRIC);
      // Small golden wheat grain spill leaking onto pallet & mud at +X/+Z
      p.coneOrPyramidM(0.42, 0.28, 0.05, 0.16, 0.22, 0.03, false, PAL.STRAW_GOLD, FLAG_FABRIC);
    },
    bounds: { minX: -1.02, maxX: 1.02, minY: -0.48, maxY: 1.00, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'mossy_shattered_amphora_shards',
    className: 'MossyShatteredAmphoraShards',
    nameZh: '覆苔碎陶罐残片',
    nameEn: 'Moss-Overgrown Shattered Terracotta Amphora Belly and Scattered Ceramic Shards',
    group: 'enclave_camp_battlefield',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['shattered_terracotta_jars', 'mossy_pottery_shards'],
    voxelSize: 0.048,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.78, 0.74, 'moss', 1915);
      // Main broken terracotta storage amphora base (-X), hollowed out with jagged rim
      p.sphereOrEllipsoidM(-0.18, 0.36, -0.08, 0.34, 0.34, 0.34, PAL.TERRACOTTA, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.18, 0.42, -0.08, 0.25, 0.30, 0.25, 0);
      p.carveBoxM(-0.56, 0.48, -0.46, 0.20, 0.80, 0.30);
      p.carveBoxM(-0.16, 0.30, 0.02, 0.20, 0.56, 0.32);
      // Damp earth & moss cushion growing inside broken belly
      p.cylinderM(-0.18, 0.10, 0.28, -0.08, 0.22, 0, PAL.MUD_RUT_BROWN, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.22, 0.30, -0.10, 0.16, 0.08, 0.14, PAL.MOSS_CREST, FLAG_FABRIC);
      // Severed amphora neck + ear-handle lying sideways on +X/+Z + curved shards
      p.cylinderM(0.30, 0.06, 0.26, 0.16, 0.16, 0.10, PAL.TERRACOTTA_DARK, FLAG_STONE);
      p.lineM(0.24, 0.22, 0.04, 0.42, 0.14, 0.26, 0.036, PAL.TERRACOTTA_LIGHT, FLAG_STONE);
      p.boxM(0.08, 0.05, -0.38, 0.34, 0.14, -0.16, PAL.TERRACOTTA, FLAG_STONE);
      p.boxM(-0.48, 0.05, 0.24, -0.24, 0.13, 0.44, PAL.TERRACOTTA_DARK, FLAG_STONE);
      p.sphereOrEllipsoidM(0.18, 0.14, -0.24, 0.14, 0.06, 0.12, PAL.MOSS_STONE, FLAG_FABRIC);
    },
    bounds: { minX: -0.92, maxX: 0.92, minY: -0.48, maxY: 0.92, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'broken_tilted_wooden_wheelbarrow',
    className: 'BrokenTiltedWoodenWheelbarrow',
    nameZh: '破损独轮木推车',
    nameEn: 'Collapsed Tilted Wooden Hand-Wheelbarrow with Broken Wheel Rim and Snapped Leg',
    group: 'enclave_camp_battlefield',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['broken_wheelbarrow', 'wrecked_handcart'],
    voxelSize: 0.052,
    blockingRadius: 1.16,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.84, 1.06, 'earth', 1921);
      // Damaged front spoked wheel at -Z with carved missing rim wedge, sunk slightly in mud
      p.wheelM(-0.04, 0.24, -0.66, 0.28, 0.048, 'x', PAL.ROTTED_TIMBER, PAL.RUST_IRON_FLAKED);
      p.carveBoxM(-0.18, 0.36, -0.96, 0.12, 0.56, -0.68);
      // Canted frame shafts: left leg intact (+0.48m), right rear leg snapped short (+0.16m) so barrow lists toward +X
      p.lineM(-0.30, 0.24, -0.66, -0.38, 0.52, 0.84, 0.046, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.24, 0.22, -0.66, 0.38, 0.24, 0.82, 0.046, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.woodBoxM(-0.40, 0.05, 0.42, -0.30, 0.50, 0.52, PAL.OAK_DARK, 1922);
      p.woodBoxM(0.32, 0.05, 0.42, 0.42, 0.20, 0.52, PAL.ROTTED_TIMBER, 1923);
      // Tilted plank cargo tray with missing side boards & muddy cobble clods inside
      p.woodBoxM(-0.38, 0.32, -0.40, 0.02, 0.72, 0.44, PAL.OAK_MID, 1924);
      p.woodBoxM(-0.02, 0.20, -0.40, 0.38, 0.56, 0.44, PAL.ROTTED_TIMBER, 1925);
      p.carveBoxM(-0.28, 0.42, -0.30, 0.28, 0.76, 0.34);
      p.carveBoxM(0.14, 0.34, -0.14, 0.42, 0.62, 0.22);
      p.sphereOrEllipsoidM(0.06, 0.34, 0.04, 0.22, 0.12, 0.24, PAL.MUD_RUT_BROWN, FLAG_STONE);
      p.lineM(0.44, 0.07, -0.10, 0.64, 0.09, 0.32, 0.036, PAL.ROTTED_TIMBER, FLAG_TIMBER);
    },
    bounds: { minX: -0.98, maxX: 0.98, minY: -0.48, maxY: 0.96, minZ: -1.20, maxZ: 1.20 },
  },
  {
    id: 'salted_dried_fish_bamboo_aframe',
    className: 'SaltedDriedFishBambooAframe',
    nameZh: '晾晒咸鱼干的竹木三角架',
    nameEn: 'Woven-Lashed Bamboo A-Frame Trestle Rack Hung with Salted Silver Dried Fish',
    group: 'town_workshop_livelihood',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['dried_fish_bamboo_rack', 'salted_fish_aframe'],
    voxelSize: 0.050,
    blockingRadius: 1.12,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.66, 'earth', 1927);
      // Left & right crossed bamboo A-frame end legs + hemp lashings
      for (const sx of [-0.74, 0.74]) {
        p.lineM(sx, 0.05, -0.44, sx, 1.56, 0.04, 0.044, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.44, sx, 1.56, -0.04, 0.044, PAL.BAMBOO_AGED, FLAG_TIMBER);
        p.lineM(sx, 0.56, -0.28, sx, 0.56, 0.28, 0.034, PAL.BAMBOO_AGED, FLAG_TIMBER);
        p.sphereOrEllipsoidM(sx, 1.46, 0.0, 0.07, 0.07, 0.07, PAL.BURLAP_TAN, FLAG_FABRIC);
      }
      // Upper & mid horizontal bamboo drying poles
      p.lineM(-0.86, 1.46, 0.0, 0.86, 1.46, 0.0, 0.042, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      p.lineM(-0.80, 0.96, 0.16, 0.80, 0.96, 0.16, 0.036, PAL.BAMBOO_AGED, FLAG_TIMBER);
      // 6 hanging salted dried fish along top bar + 4 smaller split fish on lower bar
      for (const fx of [-0.56, -0.34, -0.12, 0.12, 0.34, 0.56]) {
        p.lineM(fx, 1.34, 0.0, fx, 1.46, 0.0, 0.022, PAL.LINEN_CREAM, FLAG_FABRIC);
        p.sphereOrEllipsoidM(fx, 1.18, 0.0, 0.055, 0.16, 0.035, PAL.SILVER_FISH_SCALE, FLAG_STONE);
        p.boxM(fx - 0.05, 0.98, -0.02, fx + 0.05, 1.05, 0.02, PAL.LINEN_CREAM, FLAG_FABRIC);
      }
      for (const fx of [-0.44, -0.14, 0.16, 0.46]) {
        p.sphereOrEllipsoidM(fx, 0.74, 0.16, 0.05, 0.13, 0.03, PAL.BONE_AGED, FLAG_FABRIC);
      }
      // Coarse sea-salt tub underneath
      p.cylinderM(-0.24, 0.05, 0.28, -0.14, 0.22, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.coneOrPyramidM(-0.24, -0.14, 0.26, 0.10, 0.18, 0.04, false, PAL.LINEN_CREAM, FLAG_STONE);
    },
    bounds: { minX: -1.10, maxX: 1.10, minY: -0.48, maxY: 1.72, minZ: -0.80, maxZ: 0.80 },
  },
  {
    id: 'cobwebbed_rotted_timber_crate',
    className: 'CobwebbedRottedTimberCrate',
    nameZh: '结满蛛网的朽木箱',
    nameEn: 'Cobweb-Draped Rotted Slatted Timber Storage Crate with Collapsed Corner',
    group: 'enclave_camp_battlefield',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['rotted_wooden_crate', 'cobweb_crate'],
    voxelSize: 0.048,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.76, 0.72, 'moss', 1931);
      // Dark rotted plank crate shell + hollowed dark interior + broken upper-front corner gap
      p.woodBoxM(-0.52, 0.05, -0.46, 0.52, 0.92, 0.46, PAL.ROTTED_TIMBER, 1932);
      p.carveBoxM(-0.42, 0.14, -0.36, 0.42, 0.84, 0.36);
      p.carveBoxM(0.06, 0.52, 0.26, 0.54, 0.94, 0.48);
      p.carveBoxM(-0.24, 0.82, -0.22, 0.46, 0.94, 0.38);
      // Rusted corner iron straps & diagonal brace
      p.boxM(-0.54, 0.05, -0.48, -0.44, 0.92, -0.38, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.boxM(-0.54, 0.05, 0.38, -0.44, 0.92, 0.48, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.lineM(-0.48, 0.12, 0.44, 0.06, 0.78, 0.44, 0.038, PAL.OAK_DARK, FLAG_TIMBER);
      // Stepped pale-silk cobweb canopies spanning broken top cavity and front-left corner
      p.lineM(0.04, 0.88, -0.34, 0.48, 0.54, 0.42, 0.024, PAL.COBWEB_SILK, FLAG_FABRIC);
      p.lineM(-0.18, 0.88, 0.36, 0.48, 0.72, -0.10, 0.024, PAL.COBWEB_SILK, FLAG_FABRIC);
      p.lineM(0.18, 0.88, -0.18, 0.36, 0.56, 0.42, 0.022, PAL.COBWEB_SILK, FLAG_FABRIC);
      p.lineM(-0.52, 0.86, 0.46, -0.22, 0.52, 0.48, 0.022, PAL.COBWEB_SILK, FLAG_FABRIC);
      p.lineM(-0.52, 0.68, 0.46, -0.34, 0.88, 0.48, 0.022, PAL.COBWEB_SILK, FLAG_FABRIC);
      // Creeping corner moss & fallen pried lid board
      p.sphereOrEllipsoidM(-0.48, 0.14, 0.44, 0.16, 0.09, 0.12, PAL.MOSS_CREST, FLAG_FABRIC);
      p.woodBoxM(0.26, 0.05, 0.46, 0.62, 0.12, 0.62, PAL.ROTTED_TIMBER, 1933);
    },
    bounds: { minX: -0.90, maxX: 0.90, minY: -0.48, maxY: 1.08, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'mud_rut_plank_duckboards',
    className: 'MudRutPlankDuckboards',
    nameZh: '泥泞车辙垫路旧木板',
    nameEn: 'Mud-Rutted Cart Track Spanned by Crooked Weathered Duckboard Planks',
    group: 'enclave_camp_battlefield',
    v19Domain: 'shabby_street_clutter',
    isV19Expansion: true,
    aliases: ['muddy_road_planks', 'duckboard_mud_ruts'],
    voxelSize: 0.054,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.06, 0.92, 'earth', 1937);
      // Raised muddy verge banks + two deep parallel waterlogged wagon-wheel ruts along X
      p.boxM(-1.04, 0.04, -0.88, 1.04, 0.16, 0.88, PAL.MUD_RUT_BROWN, FLAG_STONE);
      p.carveBoxM(-1.06, 0.07, -0.52, 1.06, 0.20, -0.20);
      p.carveBoxM(-1.06, 0.07, 0.20, 1.06, 0.20, 0.52);
      p.boxM(-1.04, 0.04, -0.50, 1.04, 0.08, -0.22, PAL.WATER_DARK, FLAG_STONE);
      p.boxM(-1.04, 0.04, 0.22, 1.04, 0.08, 0.50, PAL.MUD_WET_DARK, FLAG_STONE);
      // 5 uneven salvage oak & rotted cedar planks laid across and along the mud ruts
      p.woodBoxM(-0.86, 0.13, -0.74, -0.54, 0.21, 0.72, PAL.OAK_DARK, 1938);
      p.woodBoxM(-0.42, 0.13, -0.68, -0.10, 0.21, 0.78, PAL.ROTTED_TIMBER, 1939);
      p.carveBoxM(-0.42, 0.12, 0.52, -0.10, 0.22, 0.80);
      p.woodBoxM(0.04, 0.14, -0.78, 0.36, 0.22, 0.68, PAL.OAK_MID, 1940);
      p.lineM(0.50, 0.16, -0.72, 0.78, 0.15, 0.74, 0.11, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      // Longitudinal wheel-runner plank + mud splatter & iron nails
      p.woodBoxM(-0.78, 0.20, -0.46, 0.52, 0.26, -0.24, PAL.CEDAR_SHINGLE, 1941);
      p.sphereOrEllipsoidM(-0.18, 0.23, -0.34, 0.14, 0.04, 0.10, PAL.MUD_RUT_BROWN, FLAG_STONE);
      p.boxM(-0.70, 0.21, -0.60, -0.64, 0.24, -0.54, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.20, 0.22, 0.52, 0.26, 0.25, 0.58, PAL.IRON_DARK, FLAG_IRON);
    },
    bounds: { minX: -1.20, maxX: 1.20, minY: -0.48, maxY: 0.44, minZ: -1.06, maxZ: 1.06 },
  },

  /* ------------------------------------------------------------------------
   * V19 EXPANSION - GROUP B: Physical Storefront & Workshop Facades (7)
   * ---------------------------------------------------------------------- */
  {
    id: 'brass_twin_pan_scale_and_abacus',
    className: 'BrassTwinPanScaleAndAbacus',
    nameZh: '黄铜双盘台秤与算盘组合',
    nameEn: 'Merchant Counter Gilded-Brass Twin-Pan Balance Scale, Brass Weights and Hardwood Abacus',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['merchant_scale_and_abacus', 'brass_balance_scale_abacus'],
    voxelSize: 0.046,
    blockingRadius: 1.02,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.88, 0.62, 'ashlar', 1945);
      // Merchant storefront oak counter pedestal + green-baize felt blotter pad
      p.woodBoxM(-0.76, 0.05, -0.42, 0.76, 0.86, 0.42, PAL.OAK_DARK, 1946);
      p.woodBoxM(-0.82, 0.84, -0.48, 0.82, 0.94, 0.48, PAL.OAK_MID, 1947);
      p.boxM(-0.68, 0.93, -0.34, 0.68, 0.96, 0.34, PAL.SAGE_HERB, FLAG_FABRIC);
      // Left (-X): Brass twin-pan balance scale (stepped base, pillar, crossbeam, chains, twin pans & weights)
      p.cylinderM(-0.32, 0.96, 1.05, 0.0, 0.16, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(-0.32, 1.05, 1.56, 0.0, 0.045, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.lineM(-0.62, 1.52, 0.0, -0.02, 1.52, 0.0, 0.032, PAL.GOLD_BRIGHT, FLAG_BRASS);
      for (const px of [-0.60, -0.04]) {
        p.lineM(px, 1.52, 0.0, px - 0.08, 1.18, 0.0, 0.018, PAL.BRASS_AGED, FLAG_BRASS);
        p.lineM(px, 1.52, 0.0, px + 0.08, 1.18, 0.0, 0.018, PAL.BRASS_AGED, FLAG_BRASS);
        p.cylinderM(px, 1.13, 1.19, 0.0, 0.14, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);
      }
      // Tiered brass calibration weights beside scale
      p.cylinderM(-0.32, 0.96, 1.08, 0.24, 0.055, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(-0.20, 0.96, 1.05, 0.24, 0.042, 0, PAL.BRASS_AGED, FLAG_BRASS);
      // Right (+X): Framed hardwood merchant abacus with reckoner bar & stepped brass bead rows + ledger scroll
      p.woodBoxM(0.14, 0.96, -0.22, 0.66, 1.03, 0.16, PAL.CEDAR_DARK, 1948);
      p.carveBoxM(0.20, 0.98, -0.16, 0.60, 1.04, 0.10);
      p.woodBoxM(0.18, 0.98, -0.06, 0.62, 1.03, -0.01, PAL.OAK_DARK, 1949);
      for (let rx = 0.24; rx <= 0.56; rx += 0.08) {
        p.boxM(rx, 0.98, -0.14, rx + 0.045, 1.03, 0.08, PAL.GOLD_HOARD, FLAG_BRASS);
      }
      p.cylinderM(0.40, 0.96, 1.04, 0.28, 0.06, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -1.02, maxX: 1.02, minY: -0.48, maxY: 1.70, minZ: -0.76, maxZ: 0.76 },
  },
  {
    id: 'peddler_shoulder_pole_pots_sandals',
    className: 'PeddlerShoulderPolePotsSandals',
    nameZh: '挂满铁锅草鞋的货郎挑担',
    nameEn: 'Traveling Peddler Bamboo Shoulder-Pole Cargo Baskets Hung with Iron Pots and Straw Sandals',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['peddler_cargo_pole', 'hawker_pots_sandals_rack'],
    voxelSize: 0.050,
    blockingRadius: 1.18,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(1.04, 0.66, 'ashlar', 1951);
      // Twin two-tier woven bamboo cargo chests at -X and +X + arched bamboo upright frames
      for (const cx of [-0.62, 0.62]) {
        p.cylinderM(cx, 0.05, 0.58, 0.0, 0.34, 0, PAL.BAMBOO_AGED, FLAG_TIMBER);
        p.cylinderM(cx, 0.58, 0.92, 0.0, 0.30, 0, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.boxM(cx - 0.22, 0.92, -0.18, cx + 0.22, 1.00, 0.18, PAL.OCHRE_CLOTH, FLAG_FABRIC);
        p.lineM(cx, 0.58, -0.30, cx, 1.38, -0.10, 0.036, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.lineM(cx, 0.58, 0.30, cx, 1.38, 0.10, 0.036, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      }
      // Curved flexible bamboo shoulder carrying pole resting across both upright yokes
      p.lineM(-0.92, 1.32, 0.0, 0.0, 1.42, 0.0, 0.045, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      p.lineM(0.0, 1.42, 0.0, 0.92, 1.32, 0.0, 0.045, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      // Hanging cast-iron skillets & round-bottom wok pots (-X & center-left)
      p.sphereOrEllipsoidM(-0.26, 0.98, 0.18, 0.18, 0.18, 0.08, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.26, 1.14, 0.16, -0.26, 1.38, 0.02, 0.024, PAL.IRON_MID, FLAG_IRON);
      p.sphereOrEllipsoidM(-0.88, 0.86, 0.12, 0.15, 0.15, 0.07, PAL.IRON_MID, FLAG_IRON);
      // Hanging pairs of woven golden straw sandals (+X & center-right) + copper ladle
      for (const [sx, sy, sz] of [[0.24, 1.06, 0.16], [0.36, 1.02, 0.18], [0.88, 0.92, 0.14], [0.88, 0.72, 0.16]]) {
        p.lineM(sx, sy + 0.14, sz, sx, 1.34, 0.02, 0.018, PAL.BURLAP_TAN, FLAG_FABRIC);
        p.sphereOrEllipsoidM(sx, sy, sz, 0.065, 0.13, 0.035, PAL.STRAW_GOLD, FLAG_FABRIC);
      }
      p.lineM(0.02, 0.92, -0.14, 0.02, 1.40, 0.0, 0.024, PAL.COPPER_WARM, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.02, 0.88, -0.16, 0.07, 0.06, 0.07, PAL.COPPER_WARM, FLAG_BRASS);
    },
    bounds: { minX: -1.18, maxX: 1.18, minY: -0.48, maxY: 1.58, minZ: -0.80, maxZ: 0.80 },
  },
  {
    id: 'steaming_blacksmith_quench_tub',
    className: 'SteamingBlacksmithQuenchTub',
    nameZh: '铁匠淬火冒汽黑水桶',
    nameEn: 'Char-Darkened Iron-Hooped Blacksmith Quench Water Tub with Red-Hot Tongs and Rising Steam',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['blacksmith_quench_barrel', 'steaming_quench_tub'],
    voxelSize: 0.048,
    blockingRadius: 0.90,
    hasLight: true,
    lightConfig: { colorHex: 0xe37a36, intensity: 0.82, distance: 5.4, decay: 2.0, localOffset: { x: 0.06, y: 0.92, z: 0.04 } },
    sculpt(p) {
      p.groundedPlinthM(0.76, 0.76, 'basalt', 1955);
      // Heavy charred-oak wide quench tub bound with 3 thick forged-iron hoops
      p.barrelM(0, 0.05, 0.84, 0, 0.46, PAL.CEDAR_DARK, PAL.IRON_DARK);
      p.cylinderM(0, 0.42, 0.50, 0, 0.47, 0, PAL.IRON_MID, FLAG_IRON);
      // Hollow upper rim & fill with dark oil-sheen quench water
      p.cylinderM(0, 0.70, 0.92, 0, 0.37, 0, 0);
      p.cylinderM(0, 0.68, 0.76, 0, 0.37, 0, PAL.WATER_DARK, FLAG_STONE);
      // Long blacksmith iron tongs resting across rim plunging a glowing ember-orange blade into water
      p.lineM(-0.52, 0.96, -0.18, 0.06, 0.76, 0.02, 0.032, PAL.IRON_MID, FLAG_IRON);
      p.lineM(-0.48, 0.90, -0.08, 0.08, 0.76, 0.04, 0.032, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.02, 0.72, -0.04, 0.18, 0.84, 0.10, PAL.GLOW_EMBER, FLAG_GLOW);
      // Billowing stepped pale-white steam puffs rising above quench water surface
      p.sphereOrEllipsoidM(0.08, 0.92, 0.04, 0.14, 0.10, 0.14, PAL.STEAM_MIST_PALE, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.04, 1.08, 0.08, 0.17, 0.12, 0.15, PAL.STEAM_MIST_PALE, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.10, 1.26, -0.02, 0.13, 0.11, 0.13, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Quenched steel horseshoe & hammer resting beside tub base
      p.lineM(0.46, 0.08, 0.24, 0.58, 0.42, 0.18, 0.036, PAL.OAK_MID, FLAG_TIMBER);
      p.boxM(0.50, 0.38, 0.10, 0.66, 0.48, 0.26, PAL.IRON_MID, FLAG_IRON);
    },
    bounds: { minX: -0.90, maxX: 0.90, minY: -0.48, maxY: 1.46, minZ: -0.90, maxZ: 0.90 },
  },
  {
    id: 'treadle_sandstone_grindstone_frame',
    className: 'TreadleSandstoneGrindstoneFrame',
    nameZh: '磨刀砂轮架',
    nameEn: 'Cutler Foot-Treadle Sandstone Sharpening Grindstone Wheel Frame and Drip Horn',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['sharpening_grindstone_rack', 'sandstone_grindstone_wheel'],
    voxelSize: 0.048,
    blockingRadius: 0.98,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.84, 0.68, 'ashlar', 1961);
      // Mortised oak 4-legged A-trough frame + splash water trough under wheel
      for (const sx of [-0.26, 0.26]) {
        p.lineM(sx, 0.05, -0.48, sx, 0.84, -0.26, 0.048, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(sx, 0.05, 0.48, sx, 0.84, 0.26, 0.048, PAL.OAK_DARK, FLAG_TIMBER);
        p.woodBoxM(sx - 0.05, 0.78, -0.44, sx + 0.05, 0.90, 0.44, PAL.OAK_MID, 1962);
      }
      p.woodBoxM(-0.22, 0.52, -0.36, 0.22, 0.78, 0.36, PAL.CEDAR_DARK, 1963);
      // Thick stepped circular buff-sandstone grindstone wheel rotating in Y-Z plane (axis X)
      for (let ix = -0.12; ix <= 0.12; ix += 0.04) {
        p.wheelM(ix, 0.92, 0.0, 0.34, 0.032, 'x', PAL.BURLAP_TAN, PAL.RAMMED_EARTH);
      }
      p.sphereOrEllipsoidM(0.0, 0.92, 0.0, 0.13, 0.26, 0.26, PAL.BURLAP_TAN, FLAG_STONE);
      // Iron axle, crank arm (+X), pitman rod & wooden foot-treadle pedal board
      p.lineM(-0.36, 0.92, 0.0, 0.42, 0.92, 0.0, 0.035, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.40, 0.92, 0.0, 0.40, 0.78, 0.14, 0.030, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0.40, 0.78, 0.14, 0.38, 0.16, 0.28, 0.024, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0.28, 0.07, -0.24, 0.42, 0.16, 0.34, 0.044, PAL.OAK_LIGHT, FLAG_TIMBER);
      // Overhead wooden post holding copper drip-water cup over sandstone wheel
      p.lineM(-0.26, 0.88, -0.34, -0.26, 1.44, -0.12, 0.036, PAL.OAK_DARK, FLAG_TIMBER);
      p.coneOrPyramidM(-0.04, -0.06, 1.30, 0.18, 0.03, 0.09, false, PAL.COPPER_WARM, FLAG_BRASS);
    },
    bounds: { minX: -0.98, maxX: 0.98, minY: -0.48, maxY: 1.62, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'apothecary_stone_mortar_pestle_stand',
    className: 'ApothecaryStoneMortarPestleStand',
    nameZh: '药铺捣药石臼',
    nameEn: 'Apothecary Heavy Carved Bluestone Herb-Pounding Mortar Bowl, Pestle and Ceramic Jar',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['herb_stone_mortar', 'apothecary_mortar_pestle'],
    voxelSize: 0.046,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.72, 0.68, 'ashlar', 1965);
      // Stout iron-bound timber stump pedestal cradling octagonal bluestone mortar
      p.cylinderM(-0.08, 0.05, 0.48, 0.0, 0.34, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.cylinderM(-0.08, 0.36, 0.44, 0.0, 0.35, 0, PAL.IRON_DARK, FLAG_IRON);
      p.coneOrPyramidM(-0.08, 0.0, 0.46, 0.48, 0.32, 0.38, true, PAL.BASALT_MID, FLAG_STONE);
      // Carve deep mortar basin & fill lower cavity with crushed green-gold medicinal herbs
      p.cylinderM(-0.08, 0.64, 0.98, 0.0, 0.24, 0, 0);
      p.cylinderM(-0.08, 0.62, 0.74, 0.0, 0.23, 0, PAL.SAGE_HERB, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.06, 0.75, 0.02, 0.14, 0.05, 0.12, PAL.MANDRAKE_ROOT, FLAG_FABRIC);
      // Heavy stone-headed hardwood pestle leaning out of mortar bowl
      p.lineM(-0.14, 0.70, -0.04, 0.18, 1.24, 0.18, 0.048, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.sphereOrEllipsoidM(-0.14, 0.72, -0.04, 0.09, 0.09, 0.09, PAL.ASHLAR_LIGHT, FLAG_STONE);
      // Side low oak stool with sealed ceramic medicine jar & brass herb scoop
      p.woodBoxM(0.28, 0.05, -0.24, 0.58, 0.38, 0.14, PAL.OAK_MID, 1966);
      p.cylinderM(0.43, 0.38, 0.62, -0.05, 0.11, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.boxM(0.36, 0.60, -0.12, 0.50, 0.66, 0.02, PAL.RUST_BANNER, FLAG_FABRIC);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.48, maxY: 1.38, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'herbal_bamboo_winnowing_drying_trays',
    className: 'HerbalBambooWinnowingDryingTrays',
    nameZh: '晾药竹匾架',
    nameEn: 'Slanted Bamboo Trestle Rack Holding Round Woven Winnowing Trays of Sun-Dried Herbs',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['bamboo_herb_drying_trays', 'apothecary_bamboo_sieve_rack'],
    voxelSize: 0.048,
    blockingRadius: 1.08,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.94, 0.74, 'ashlar', 1971);
      // Stepped two-tier slanted bamboo sun-drying stand
      for (const sx of [-0.72, 0.72]) {
        p.lineM(sx, 0.05, 0.48, sx, 0.76, 0.48, 0.042, PAL.BAMBOO_AGED, FLAG_TIMBER);
        p.lineM(sx, 0.05, -0.46, sx, 1.28, -0.46, 0.042, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.lineM(sx, 0.66, 0.50, sx, 1.22, -0.48, 0.040, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.lineM(sx, 0.36, 0.48, sx, 0.36, -0.46, 0.034, PAL.BAMBOO_AGED, FLAG_TIMBER);
      }
      p.lineM(-0.78, 0.72, 0.36, 0.78, 0.72, 0.36, 0.036, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      p.lineM(-0.78, 0.96, -0.04, 0.78, 0.96, -0.04, 0.036, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      p.lineM(-0.78, 1.18, -0.40, 0.78, 1.18, -0.40, 0.036, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      // Two round shallow woven-bamboo winnowing trays on upper rails + one ground basket tray
      const trays = [
        { cx: -0.36, cy: 0.92, cz: 0.04, herbHex: PAL.SAGE_HERB },
        { cx: 0.36, cy: 0.98, cz: -0.06, herbHex: PAL.MANDRAKE_ROOT },
        { cx: 0.0, cy: 0.38, cz: 0.14, herbHex: PAL.CHILI_RUSSET },
      ];
      for (const tr of trays) {
        p.cylinderM(tr.cx, tr.cy, tr.cy + 0.10, tr.cz, 0.32, 0, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.cylinderM(tr.cx, tr.cy + 0.04, tr.cy + 0.11, tr.cz, 0.27, 0, PAL.BAMBOO_AGED, FLAG_FABRIC);
        p.sphereOrEllipsoidM(tr.cx, tr.cy + 0.09, tr.cz, 0.22, 0.05, 0.22, tr.herbHex, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.08, maxX: 1.08, minY: -0.48, maxY: 1.44, minZ: -0.88, maxZ: 0.88 },
  },
  {
    id: 'tavern_daily_hot_soup_chalkboard_sign',
    className: 'TavernDailyHotSoupChalkboardSign',
    nameZh: '酒馆门前今日热汤黑板木立牌',
    nameEn: 'Tavern Doorstep A-Frame Slate Chalkboard Menu Easel Featuring Daily Hot Soup',
    group: 'town_workshop_livelihood',
    v19Domain: 'physical_storefront_workshop',
    isV19Expansion: true,
    aliases: ['tavern_chalkboard_easel', 'daily_soup_menu_board'],
    voxelSize: 0.046,
    blockingRadius: 0.82,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b565, intensity: 0.68, distance: 4.8, decay: 2.0, localOffset: { x: 0.0, y: 1.38, z: 0.22 } },
    sculpt(p) {
      p.groundedPlinthM(0.66, 0.62, 'ashlar', 1975);
      // Hinged A-frame oak easel legs + brass stay-chain
      for (const sx of [-0.38, 0.38]) {
        p.lineM(sx, 0.05, 0.36, sx, 1.32, 0.02, 0.042, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(sx, 0.05, -0.36, sx, 1.32, -0.02, 0.042, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.lineM(-0.38, 0.42, 0.24, -0.38, 0.42, -0.24, 0.022, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(0.38, 0.42, 0.24, 0.38, 0.42, -0.24, 0.022, PAL.BRASS_AGED, FLAG_BRASS);
      // Front & rear framed dark slate chalkboard panels
      p.woodBoxM(-0.38, 0.34, 0.04, 0.38, 1.24, 0.26, PAL.OAK_MID, 1976);
      p.woodBoxM(-0.38, 0.34, -0.26, 0.38, 1.24, -0.04, PAL.OAK_MID, 1977);
      p.boxM(-0.31, 0.42, 0.14, 0.31, 1.16, 0.28, PAL.CHALK_SLATE_BOARD, FLAG_STONE);
      p.boxM(-0.31, 0.42, -0.28, 0.31, 1.16, -0.14, PAL.CHALK_SLATE_BOARD, FLAG_STONE);
      // Ivory chalk illustration of a steaming soup bowl & menu lines on front & back boards
      for (const sz of [0.28, -0.28]) {
        const z0 = sz > 0 ? 0.26 : -0.30;
        const z1 = sz > 0 ? 0.30 : -0.26;
        p.boxM(-0.22, 1.02, z0, 0.22, 1.08, z1, PAL.CHALK_SCRIPT_IVORY, FLAG_STONE);
        p.boxM(-0.16, 0.74, z0, 0.16, 0.86, z1, PAL.GOLD_BRIGHT, FLAG_STONE);
        p.boxM(-0.08, 0.90, z0, -0.03, 0.98, z1, PAL.CHALK_SCRIPT_IVORY, FLAG_STONE);
        p.boxM(0.04, 0.90, z0, 0.09, 0.98, z1, PAL.CHALK_SCRIPT_IVORY, FLAG_STONE);
        p.boxM(-0.20, 0.60, z0, 0.20, 0.65, z1, PAL.CHALK_SCRIPT_IVORY, FLAG_STONE);
        p.boxM(-0.18, 0.49, z0, 0.14, 0.54, z1, PAL.CHALK_SCRIPT_IVORY, FLAG_STONE);
      }
      // Top ridge cap + small brass lantern bracket lighting the menu at dusk
      p.woodBoxM(-0.44, 1.24, -0.10, 0.44, 1.34, 0.10, PAL.CEDAR_DARK, 1978);
      p.lineM(0.0, 1.32, 0.06, 0.0, 1.44, 0.24, 0.026, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.0, 1.36, 0.24, 0.06, 0.07, 0.06, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -0.80, maxX: 0.80, minY: -0.48, maxY: 1.58, minZ: -0.76, maxZ: 0.76 },
  },

  /* ------------------------------------------------------------------------
   * V19 EXPANSION - GROUP C: Harbor Wharf & Shipboard Life Props (6)
   * ---------------------------------------------------------------------- */
  {
    id: 'spiral_coiled_hemp_hawser_bollard',
    className: 'SpiralCoiledHempHawserBollard',
    nameZh: '盘成螺旋的粗麻缆绳桩',
    nameEn: 'Harbor Pier Iron-Capped Mooring Bollard Surrounded by Spirally Coiled Hemp Hawser',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['mooring_hawser_bollard', 'coiled_rope_pier_bollard'],
    voxelSize: 0.048,
    blockingRadius: 0.94,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.80, 0.80, 'ashlar', 1981);
      // Heavy timber wharf decking pad over stone quay
      p.woodBoxM(-0.74, 0.04, -0.74, 0.74, 0.12, 0.74, PAL.OAK_DARK, 1982);
      // Stout cast-iron & heartwood mooring bollard post (-X/-Z offset) with cross mooring horn
      p.cylinderM(-0.18, 0.12, 0.96, -0.14, 0.20, 0, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.cylinderM(-0.18, 0.78, 1.04, -0.14, 0.23, 0, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.46, 0.86, -0.14, 0.10, 0.86, -0.14, 0.048, PAL.IRON_MID, FLAG_IRON);
      // Twin figure-turn hemp hawser wraps around bollard waist leading down to spiral deck coil
      p.cylinderM(-0.18, 0.44, 0.64, -0.14, 0.25, 0.18, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.lineM(-0.04, 0.48, -0.02, 0.22, 0.18, 0.18, 0.052, PAL.BURLAP_TAN, FLAG_FABRIC);
      // Multi-ring concentric & stacked spiral coil of thick braided hemp hawser (+X/+Z)
      p.cylinderM(0.22, 0.12, 0.24, 0.20, 0.44, 0.30, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.cylinderM(0.22, 0.12, 0.28, 0.20, 0.31, 0.17, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.cylinderM(0.22, 0.12, 0.32, 0.20, 0.18, 0.0, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.cylinderM(0.22, 0.24, 0.38, 0.20, 0.32, 0.16, PAL.OCHRE_CLOTH, FLAG_FABRIC);
    },
    bounds: { minX: -0.94, maxX: 0.94, minY: -0.48, maxY: 1.18, minZ: -0.94, maxZ: 0.94 },
  },
  {
    id: 'rusted_barnacle_heavy_iron_anchor',
    className: 'RustedBarnacleHeavyIronAnchor',
    nameZh: '生锈藤壶大铁锚',
    nameEn: 'Monumental Rusted Forged-Iron Admiralty Ship Anchor Encrusted with Sea Barnacles',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['barnacle_ship_anchor', 'rusted_harbor_anchor'],
    voxelSize: 0.052,
    blockingRadius: 1.14,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.86, 'basalt', 1985);
      // Heavy tarred timber chock block supporting tilted anchor shank
      p.woodBoxM(-0.34, 0.05, -0.32, 0.34, 0.38, 0.04, PAL.ROTTED_TIMBER, 1986);
      // Angled forged-iron anchor shank + top shackle ring + transverse oak-and-iron anchor stock
      p.lineM(0.0, 0.22, 0.44, 0.0, 1.54, -0.26, 0.088, PAL.IRON_DARK, FLAG_IRON);
      p.wheelM(0.0, 1.68, -0.32, 0.16, 0.042, 'z', PAL.RUST_IRON_FLAKED, PAL.IRON_MID);
      p.woodBoxM(-0.62, 1.24, -0.28, 0.62, 1.40, -0.10, PAL.OAK_DARK, 1987);
      p.boxM(-0.32, 1.22, -0.30, -0.22, 1.42, -0.08, PAL.IRON_MID, FLAG_IRON);
      p.boxM(0.22, 1.22, -0.30, 0.32, 1.42, -0.08, PAL.IRON_MID, FLAG_IRON);
      // Curved sweeping crown arms & broad triangular iron flukes at base (+Z)
      p.lineM(0.0, 0.20, 0.44, -0.58, 0.56, 0.32, 0.082, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.0, 0.20, 0.44, 0.58, 0.56, 0.32, 0.082, PAL.IRON_DARK, FLAG_IRON);
      p.coneOrPyramidM(-0.60, 0.30, 0.46, 0.28, 0.20, 0.04, false, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.coneOrPyramidM(0.60, 0.30, 0.46, 0.28, 0.20, 0.04, false, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      // Mottled rust patches, pale calcareous barnacle clusters & sea-kelp strand
      p.sphereOrEllipsoidM(-0.28, 0.36, 0.40, 0.11, 0.09, 0.11, PAL.BARNACLE_LIME, FLAG_STONE);
      p.sphereOrEllipsoidM(0.18, 0.30, 0.42, 0.12, 0.08, 0.10, PAL.BARNACLE_LIME, FLAG_STONE);
      p.sphereOrEllipsoidM(0.04, 0.78, 0.14, 0.11, 0.10, 0.10, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.sphereOrEllipsoidM(-0.08, 0.94, 0.06, 0.09, 0.08, 0.09, PAL.BARNACLE_LIME, FLAG_STONE);
      p.lineM(0.04, 1.10, -0.04, 0.22, 0.52, 0.18, 0.035, PAL.MOSS_CREST, FLAG_FABRIC);
    },
    bounds: { minX: -1.10, maxX: 1.10, minY: -0.48, maxY: 1.94, minZ: -1.00, maxZ: 1.00 },
  },
  {
    id: 'stacked_bamboo_crab_trap_pots',
    className: 'StackedBambooCrabTrapPots',
    nameZh: '捕蟹竹笼堆',
    nameEn: 'Stacked Woven-Bamboo Domed Crab Trap Pots with Funnel Throats and Buoy Floats',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['bamboo_crab_pots', 'harbor_crab_trap_stack'],
    voxelSize: 0.048,
    blockingRadius: 1.04,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.90, 0.78, 'ashlar', 1991);
      // Two bottom woven-bamboo domed crab pots + one stacked top pot + coiled float lines
      const pots = [
        { cx: -0.36, y0: 0.05, cz: -0.06, hex: PAL.BAMBOO_GOLDEN },
        { cx: 0.34, y0: 0.05, cz: -0.04, hex: PAL.BAMBOO_AGED },
        { cx: -0.02, y0: 0.48, cz: -0.06, hex: PAL.BAMBOO_GOLDEN },
      ];
      for (const pt of pots) {
        p.cylinderM(pt.cx, pt.y0, pt.y0 + 0.34, pt.cz, 0.32, 0, pt.hex, FLAG_TIMBER);
        p.sphereOrEllipsoidM(pt.cx, pt.y0 + 0.34, pt.cz, 0.32, 0.16, 0.32, pt.hex, FLAG_TIMBER);
        // Sunken dark entry throat funnel at crown + side lattice band
        p.cylinderM(pt.cx, pt.y0 + 0.36, pt.y0 + 0.52, pt.cz, 0.10, 0, 0);
        p.cylinderM(pt.cx, pt.y0 + 0.32, pt.y0 + 0.38, pt.cz, 0.11, 0, PAL.ROTTED_TIMBER, FLAG_TIMBER);
        p.cylinderM(pt.cx, pt.y0 + 0.16, pt.y0 + 0.22, pt.cz, 0.33, 0.29, PAL.BURLAP_TAN, FLAG_FABRIC);
      }
      // Hemp haul-rope & painted cork/wood marker buoy floats in front (+Z)
      p.lineM(-0.02, 0.88, -0.02, 0.24, 0.14, 0.44, 0.028, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.26, 0.14, 0.46, 0.11, 0.08, 0.11, PAL.RUST_BANNER, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0.04, 0.13, 0.48, 0.10, 0.08, 0.10, PAL.LINEN_CREAM, FLAG_TIMBER);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.48, maxY: 1.12, minZ: -0.92, maxZ: 0.92 },
  },
  {
    id: 'iced_silver_fish_wooden_crate',
    className: 'IcedSilverFishWoodenCrate',
    nameZh: '装满冰块银鱼的木鱼箱',
    nameEn: 'Wharf Fish-Market Slatted Pine Crate Packed with Crushed Ice and Fresh Silver Sea Fish',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['iced_fish_crate', 'fresh_catch_ice_box'],
    voxelSize: 0.046,
    blockingRadius: 0.96,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.82, 0.68, 'ashlar', 1995);
      // Heavy slatted pine fish crate with corner posts & hemp rope side handles
      p.woodBoxM(-0.62, 0.05, -0.44, 0.62, 0.64, 0.44, PAL.OAK_LIGHT, 1996);
      p.carveBoxM(-0.53, 0.14, -0.35, 0.53, 0.66, 0.35);
      for (const cx of [-0.63, 0.55]) {
        for (const cz of [-0.45, 0.37]) {
          p.woodBoxM(cx, 0.05, cz, cx + 0.08, 0.68, cz + 0.08, PAL.OAK_DARK, 1997);
        }
      }
      p.lineM(-0.66, 0.44, -0.14, -0.66, 0.44, 0.14, 0.032, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.lineM(0.66, 0.44, -0.14, 0.66, 0.44, 0.14, 0.032, PAL.BURLAP_TAN, FLAG_FABRIC);
      // Brimming bed of glistening stepped crushed ice chunks
      p.boxM(-0.53, 0.14, -0.35, 0.53, 0.56, 0.35, PAL.CRUSHED_ICE_WHITE, FLAG_STONE);
      for (const [ix, iz, h] of [[-0.32, -0.16, 0.66], [0.06, -0.18, 0.68], [0.34, 0.12, 0.65], [-0.18, 0.18, 0.67]]) {
        p.boxM(ix - 0.12, 0.54, iz - 0.10, ix + 0.12, h, iz + 0.10, PAL.CRUSHED_ICE_WHITE, FLAG_STONE);
      }
      // 5 silver-scaled sea fish nestled obliquely into the crushed ice bed
      const fishes = [
        [-0.36, 0.64, 0.02, -0.10, 0.72, -0.18],
        [-0.12, 0.65, 0.22, 0.18, 0.73, 0.04],
        [0.14, 0.64, -0.22, 0.42, 0.71, -0.04],
        [0.22, 0.63, 0.24, 0.46, 0.70, 0.08],
        [-0.44, 0.62, -0.20, -0.22, 0.69, -0.02],
      ];
      for (const [ax, ay, az, bx, by, bz] of fishes) {
        p.lineM(ax, ay, az, bx, by, bz, 0.052, PAL.SILVER_FISH_SCALE, FLAG_STEEL);
        p.boxM(ax - 0.04, ay - 0.02, az - 0.04, ax + 0.04, ay + 0.05, az + 0.04, PAL.MANA_COBALT_MUTED, FLAG_STEEL);
      }
    },
    bounds: { minX: -0.96, maxX: 0.96, minY: -0.48, maxY: 0.88, minZ: -0.82, maxZ: 0.82 },
  },
  {
    id: 'captain_brass_divider_sea_chart_table',
    className: 'CaptainBrassDividerSeaChartTable',
    nameZh: '船长黄铜海图圆规桌',
    nameEn: 'Ship Captain Mahogany Fiddle-Railed Sea-Chart Table with Brass Dividers, Compass and Spyglass',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['captain_sea_chart_desk', 'navigation_chart_table'],
    voxelSize: 0.048,
    blockingRadius: 1.12,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b565, intensity: 0.74, distance: 5.6, decay: 2.0, localOffset: { x: -0.52, y: 1.16, z: -0.22 } },
    sculpt(p) {
      p.groundedPlinthM(0.96, 0.72, 'ashlar', 2001);
      // Four turned mahogany cabin legs, lower chart-scroll stretcher shelf & raised storm fiddle-rail tabletop
      for (const lx of [-0.72, 0.72]) {
        for (const lz of [-0.42, 0.42]) {
          p.woodBoxM(lx - 0.06, 0.05, lz - 0.06, lx + 0.06, 0.86, lz + 0.06, PAL.CEDAR_DARK, 2002);
        }
      }
      p.woodBoxM(-0.72, 0.24, -0.38, 0.72, 0.30, 0.38, PAL.OAK_DARK, 2003);
      p.cylinderM(-0.20, 0.30, 0.40, 0.0, 0.08, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.woodBoxM(-0.82, 0.84, -0.52, 0.82, 0.94, 0.52, PAL.CEDAR_DARK, 2004);
      // Raised anti-roll sea fiddle-rails around perimeter + unrolled vellum nautical sea chart
      p.woodBoxM(-0.84, 0.94, -0.54, 0.84, 1.00, -0.48, PAL.OAK_MID, 2005);
      p.woodBoxM(-0.84, 0.94, 0.48, 0.84, 1.00, 0.54, PAL.OAK_MID, 2006);
      p.boxM(-0.56, 0.94, -0.38, 0.46, 0.97, 0.38, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.lineM(-0.38, 0.97, -0.20, 0.24, 0.97, 0.18, 0.020, PAL.MANA_COBALT_MUTED, FLAG_FABRIC);
      // Standing open two-legged brass navigation dividers/compasses, brass spyglass & gimbaled ship lantern
      p.lineM(-0.06, 0.97, -0.06, 0.02, 1.24, 0.02, 0.022, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.lineM(0.12, 0.97, 0.08, 0.02, 1.24, 0.02, 0.022, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.lineM(0.32, 0.99, -0.26, 0.68, 0.99, -0.12, 0.042, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0.56, 0.94, 1.04, 0.24, 0.11, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(-0.62, 0.94, 1.18, -0.26, 0.09, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.sphereOrEllipsoidM(-0.62, 1.10, -0.26, 0.06, 0.07, 0.06, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -1.10, maxX: 1.10, minY: -0.48, maxY: 1.38, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'stormproof_mast_bronze_ship_bell',
    className: 'StormproofMastBronzeShipBell',
    nameZh: '防风桅杆铜钟',
    nameEn: 'Stormproof Mast-Bracketed Patinated Bronze Ship Watch-Bell with Storm Hood and Lanyard',
    group: 'town_workshop_livelihood',
    v19Domain: 'harbor_wharf_voyage',
    isV19Expansion: true,
    aliases: ['mast_ship_bronze_bell', 'stormproof_harbor_bell'],
    voxelSize: 0.048,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      p.groundedPlinthM(0.72, 0.72, 'ashlar', 2011);
      // Heavy iron-collared ship-mast timber post (-Z) bolted to deck flange
      p.cylinderM(0.0, 0.05, 0.18, -0.18, 0.32, 0, PAL.IRON_DARK, FLAG_IRON);
      p.cylinderM(0.0, 0.16, 1.98, -0.18, 0.18, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.cylinderM(0.0, 1.24, 1.34, -0.18, 0.20, 0, PAL.IRON_MID, FLAG_IRON);
      p.cylinderM(0.0, 1.72, 1.82, -0.18, 0.20, 0, PAL.IRON_MID, FLAG_IRON);
      // Forged-iron forward cantilever bracket & stormproof pitched copper hood canopy (+Z)
      p.lineM(0.0, 1.76, -0.04, 0.0, 1.76, 0.34, 0.042, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.0, 1.32, -0.04, 0.0, 1.74, 0.28, 0.034, PAL.IRON_MID, FLAG_IRON);
      p.gableRoofM(-0.28, 0.28, 0.04, 0.52, 1.76, 1.94, 'z', PAL.BRONZE_PATINA, PAL.COPPER_WARM);
      // Flared patinated-bronze ship's bell + flared lip + iron clapper & braided white bell-rope lanyard
      p.coneOrPyramidM(0.0, 0.28, 1.34, 0.38, 0.22, 0.11, false, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(0.0, 1.30, 1.38, 0.28, 0.25, 0.16, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.0, 1.26, 0.28, 0.05, 0.06, 0.05, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.0, 1.24, 0.28, 0.04, 0.82, 0.32, 0.022, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.04, 0.80, 0.32, 0.045, 0.055, 0.045, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.48, maxY: 2.12, minZ: -0.86, maxZ: 0.86 },
  },

  /* ------------------------------------------------------------------------
   * V19 EXPANSION - GROUP D: Cozy Leased Home & Companion Pet Props (7)
   * Flush indoor floor contact (Y >= -0.02m) so furniture sits cleanly on
   * leased room, cottage, apartment & shop floors with zero floor protrusion.
   * ---------------------------------------------------------------------- */
  {
    id: 'cushioned_wicker_pet_dog_bed',
    className: 'CushionedWickerPetDogBed',
    nameZh: '铺着软垫的柳条宠物狗窝',
    nameEn: 'Cozy Braided-Wicker Oval Pet Dog Basket Lined with Quilted Fleece Cushion and Bone Pillow',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['wicker_pet_dog_bed', 'cozy_dog_basket'],
    voxelSize: 0.045,
    blockingRadius: 0.72,
    hasLight: false,
    sculpt(p) {
      p.indoorFloorPadM(0.58, 0.46, PAL.BURLAP_TAN, FLAG_FABRIC);
      // Oval braided warm-wicker outer basket wall + hollowed nest + dipped front entry threshold (+Z)
      p.sphereOrEllipsoidM(0.0, 0.18, 0.0, 0.54, 0.20, 0.42, PAL.WICKER_WARM, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0.0, 0.24, 0.0, 0.43, 0.18, 0.32, 0);
      p.carveBoxM(-0.60, 0.28, -0.48, 0.60, 0.46, 0.48);
      p.carveBoxM(-0.22, 0.12, 0.22, 0.22, 0.30, 0.48);
      // Plump quilted cream-linen & warm-terracotta plaid fleece pet mattress inside basket
      p.sphereOrEllipsoidM(0.0, 0.12, -0.02, 0.42, 0.09, 0.31, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.34, 0.14, -0.22, -0.06, 0.22, 0.14, PAL.WOOL_TERRACOTTA, FLAG_FABRIC);
      // Stitched bone-shaped plush chew toy resting on cushion (+X)
      p.lineM(0.10, 0.20, -0.06, 0.28, 0.20, 0.08, 0.032, PAL.BONE_AGED, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.09, 0.20, -0.07, 0.05, 0.04, 0.05, PAL.BONE_AGED, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.29, 0.20, 0.09, 0.05, 0.04, 0.05, PAL.BONE_AGED, FLAG_FABRIC);
    },
    bounds: { minX: -0.72, maxX: 0.72, minY: -0.04, maxY: 0.46, minZ: -0.60, maxZ: 0.60 },
  },
  {
    id: 'two_tier_cat_tree_and_ceramic_twin_bowls',
    className: 'TwoTierCatTreeAndCeramicTwinBowls',
    nameZh: '双层猫爬架与盛满清水肉干的陶瓷宠物双碗',
    nameEn: 'Two-Tier Sisal Cat Climbing Tree Condo with Glazed Ceramic Water and Meat-Jerky Twin Pet Bowls',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['cat_tree_and_pet_bowls', 'two_tier_cat_tree', 'ceramic_pet_twin_bowls'],
    voxelSize: 0.045,
    blockingRadius: 0.92,
    hasLight: false,
    sculpt(p) {
      // Base oak floorboard uniting left (-X) two-tier cat tree & right (+X) feeding mat
      p.woodBoxM(-0.74, -0.02, -0.44, 0.74, 0.05, 0.44, PAL.OAK_MID, 2021);
      // Left (-X): Cozy lower cat cubby condo box with arched front entry + sisal scratching columns
      p.boxM(-0.68, 0.05, -0.34, -0.14, 0.54, 0.24, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.carveBoxM(-0.58, 0.10, -0.24, -0.24, 0.46, 0.14);
      p.carveBoxM(-0.50, 0.10, 0.12, -0.32, 0.38, 0.28);
      // Tier-1 mid lounging platform + tall sisal-wrapped post up to Tier-2 cushioned observation perch
      p.cylinderM(-0.04, 0.05, 0.78, -0.18, 0.075, 0, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.boxM(-0.52, 0.76, -0.34, 0.12, 0.84, 0.22, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.cylinderM(-0.34, 0.54, 1.28, -0.06, 0.075, 0, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.boxM(-0.62, 1.26, -0.32, -0.06, 1.36, 0.20, PAL.WOOL_MUSTARD, FLAG_FABRIC);
      p.boxM(-0.62, 1.36, -0.32, -0.06, 1.44, -0.24, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Dangling wool pom-pom cat teaser ball hanging under top perch
      p.lineM(-0.08, 1.26, 0.14, -0.08, 1.02, 0.14, 0.016, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(-0.08, 0.98, 0.14, 0.055, 0.055, 0.055, PAL.WOOL_TERRACOTTA, FLAG_FABRIC);
      // Right (+X): Raised wooden feeding stand holding glazed cream-ceramic twin pet bowls
      p.woodBoxM(0.20, 0.05, -0.22, 0.70, 0.14, 0.36, PAL.OAK_DARK, 2022);
      // Bowl 1 (-Z): Glazed ceramic bowl filled with clean fresh azure water
      p.cylinderM(0.45, 0.14, 0.27, -0.06, 0.13, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.cylinderM(0.45, 0.20, 0.26, -0.06, 0.10, 0, PAL.GLOW_MANA_AZURE, FLAG_STONE);
      // Bowl 2 (+Z): Glazed ceramic bowl heaped with savory roasted meat jerky strips
      p.cylinderM(0.45, 0.14, 0.27, 0.22, 0.13, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.sphereOrEllipsoidM(0.45, 0.26, 0.22, 0.10, 0.06, 0.10, PAL.JERKY_DRIED_MEAT, FLAG_FABRIC);
    },
    bounds: { minX: -0.88, maxX: 0.88, minY: -0.04, maxY: 1.56, minZ: -0.58, maxZ: 0.58 },
  },
  {
    id: 'fireplace_brass_split_firewood_holder',
    className: 'FireplaceBrassSplitFirewoodHolder',
    nameZh: '壁炉劈柴铜架',
    nameEn: 'Hearthside Curved Gilded-Brass Split-Firewood Cradle Rack and Brass Fireplace Poker Set',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['brass_firewood_holder', 'hearth_log_cradle'],
    voxelSize: 0.045,
    blockingRadius: 0.80,
    hasLight: false,
    sculpt(p) {
      p.indoorFloorPadM(0.64, 0.44, PAL.SLATE_DARK, FLAG_STONE);
      // Twin U-curved gilded-brass & wrought-iron cradle arches (-Z and +Z) with ball finials
      for (const cz of [-0.26, 0.26]) {
        p.boxM(-0.46, 0.02, cz - 0.04, -0.34, 0.12, cz + 0.04, PAL.BRASS_AGED, FLAG_BRASS);
        p.boxM(0.14, 0.02, cz - 0.04, 0.26, 0.12, cz + 0.04, PAL.BRASS_AGED, FLAG_BRASS);
        p.lineM(-0.44, 0.56, cz, -0.34, 0.12, cz, 0.032, PAL.GOLD_HOARD, FLAG_BRASS);
        p.lineM(-0.34, 0.12, cz, 0.14, 0.12, cz, 0.032, PAL.GOLD_HOARD, FLAG_BRASS);
        p.lineM(0.14, 0.12, cz, 0.24, 0.56, cz, 0.032, PAL.GOLD_HOARD, FLAG_BRASS);
        p.sphereOrEllipsoidM(-0.45, 0.60, cz, 0.05, 0.05, 0.05, PAL.GOLD_BRIGHT, FLAG_BRASS);
        p.sphereOrEllipsoidM(0.25, 0.60, cz, 0.05, 0.05, 0.05, PAL.GOLD_BRIGHT, FLAG_BRASS);
      }
      p.lineM(-0.34, 0.12, -0.28, -0.34, 0.12, 0.28, 0.028, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.14, 0.12, -0.28, 0.14, 0.12, 0.28, 0.028, PAL.IRON_DARK, FLAG_IRON);
      // Pyramid stack of split oak heartwood & white-birch firewood logs along Z
      const logs = [
        [-0.24, 0.20, PAL.OAK_DARK],
        [-0.10, 0.20, PAL.BIRCH_BARK],
        [0.04, 0.20, PAL.HEARTWOOD],
        [-0.17, 0.33, PAL.HEARTWOOD],
        [-0.03, 0.33, PAL.OAK_MID],
        [-0.10, 0.45, PAL.BIRCH_BARK],
      ];
      for (const [lx, ly, hex] of logs) {
        p.lineM(lx, ly, -0.36, lx, ly, 0.36, 0.062, hex, FLAG_TIMBER);
      }
      // Companion standing brass fireplace tool stand (+X) with poker, tongs & ash shovel
      p.cylinderM(0.46, 0.02, 0.09, 0.0, 0.14, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0.46, 0.09, 0.86, 0.0, 0.028, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.lineM(0.40, 0.14, -0.08, 0.44, 0.80, -0.04, 0.020, PAL.IRON_MID, FLAG_IRON);
      p.lineM(0.52, 0.14, 0.08, 0.48, 0.80, 0.04, 0.020, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -0.76, maxX: 0.76, minY: -0.04, maxY: 0.98, minZ: -0.56, maxZ: 0.56 },
  },
  {
    id: 'dried_herb_bouquet_kitchen_ceiling_beam',
    className: 'DriedHerbBouquetKitchenCeilingBeam',
    nameZh: '挂着干花草束的厨房木横梁',
    nameEn: 'Hand-Hewn Kitchen Oak Ceiling Tie-Beam Hung with Inverted Dried Herb, Lavender and Garlic Bouquets',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['kitchen_herb_ceiling_beam', 'hanging_dried_flower_beam'],
    voxelSize: 0.048,
    blockingRadius: 1.10,
    hasLight: false,
    sculpt(p) {
      // Exposed hand-hewn oak ceiling beam (Y = 1.96..2.18m) with wall corbel brackets at +-X
      // so placing at room floor Y = 0 suspends the aromatic herb beam overhead at true cottage height!
      p.woodBoxM(-1.08, 1.96, -0.14, 1.08, 2.18, 0.14, PAL.OAK_DARK, 2025);
      p.woodBoxM(-1.08, 1.66, -0.16, -0.86, 1.96, 0.16, PAL.CEDAR_DARK, 2026);
      p.woodBoxM(0.86, 1.66, -0.16, 1.08, 1.96, 0.16, PAL.CEDAR_DARK, 2027);
      p.boxM(-0.56, 1.94, -0.16, -0.48, 2.20, 0.16, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.48, 1.94, -0.16, 0.56, 2.20, 0.16, PAL.IRON_DARK, FLAG_IRON);
      // 6 inverted dried botanical bouquets hanging from iron S-hooks & hemp twine
      const bouquets = [
        { x: -0.70, z: 0.06, len: 0.44, col: PAL.LAVENDER_DRIED },
        { x: -0.40, z: -0.05, len: 0.48, col: PAL.SAGE_HERB },
        { x: -0.12, z: 0.07, len: 0.42, col: PAL.WOOL_MUSTARD },
        { x: 0.16, z: -0.06, len: 0.50, col: PAL.CHILI_RUSSET },
        { x: 0.42, z: 0.05, len: 0.44, col: PAL.LINEN_CREAM },
        { x: 0.70, z: -0.04, len: 0.46, col: PAL.LAVENDER_DRIED },
      ];
      for (const bq of bouquets) {
        p.lineM(bq.x, 1.96, bq.z, bq.x, 1.80, bq.z, 0.022, PAL.BURLAP_TAN, FLAG_FABRIC);
        p.coneOrPyramidM(bq.x, bq.z, 1.90 - bq.len, bq.len - 0.08, 0.13, 0.04, false, bq.col, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.20, maxX: 1.20, minY: 1.28, maxY: 2.30, minZ: -0.34, maxZ: 0.34 },
  },
  {
    id: 'handwoven_geometric_wool_warm_rug',
    className: 'HandwovenGeometricWoolWarmRug',
    nameZh: '手织几何纹羊毛暖地毯',
    nameEn: 'Handwoven Flat-Weave Geometric Diamond Medallion Warm Wool Area Rug with Cream Fringe',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['geometric_wool_rug', 'cozy_woven_floor_rug'],
    voxelSize: 0.046,
    blockingRadius: 0.15,
    hasLight: false,
    sculpt(p) {
      // Flush woven wool carpet pile (Y = 0.00..0.06m) with geometric diamond medallion & border pattern
      p.boxM(
        -1.08,
        0.0,
        -0.74,
        1.08,
        0.055,
        0.74,
        (wx, _wy, wz) => {
          const ax = Math.abs(wx);
          const az = Math.abs(wz);
          // Outer cream & muted-indigo frame border
          if (ax > 0.96 || az > 0.62) return PAL.WOOL_INDIGO_MUTED;
          if (ax > 0.86 || az > 0.52) return PAL.WOOL_MUSTARD;
          // Stepped central & twin flanking geometric diamond medallions
          const dCenter = ax * 0.78 + az * 1.15;
          if (dCenter < 0.22) return PAL.LINEN_CREAM;
          if (dCenter < 0.36) return PAL.WOOL_MUSTARD;
          if (dCenter < 0.50) return PAL.WOOL_INDIGO_MUTED;
          const dSide = Math.abs(ax - 0.58) + az * 1.1;
          if (dSide < 0.18) return PAL.LINEN_CREAM;
          if (dSide < 0.28) return PAL.WOOL_MUSTARD;
          return PAL.WOOL_TERRACOTTA;
        },
        FLAG_FABRIC
      );
      // Combed ivory wool fringe tassels along both -X and +X short ends
      for (let fz = -0.68; fz <= 0.68; fz += 0.10) {
        p.boxM(-1.20, 0.0, fz - 0.025, -1.08, 0.04, fz + 0.025, PAL.LINEN_CREAM, FLAG_FABRIC);
        p.boxM(1.08, 0.0, fz - 0.025, 1.20, 0.04, fz + 0.025, PAL.LINEN_CREAM, FLAG_FABRIC);
      }
    },
    bounds: { minX: -1.30, maxX: 1.30, minY: -0.02, maxY: 0.16, minZ: -0.86, maxZ: 0.86 },
  },
  {
    id: 'heirloom_oak_curved_rocking_chair',
    className: 'HeirloomOakCurvedRockingChair',
    nameZh: '老橡木摇椅',
    nameEn: 'Heirloom Curved-Runner Oak Spindle Rocking Chair with Warm Woven Cushion and Wool Shawl',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['oak_rocking_chair', 'cozy_rocker_chair'],
    voxelSize: 0.045,
    blockingRadius: 0.68,
    hasLight: false,
    sculpt(p) {
      // Twin curved oak rocker runners resting cleanly on Y = 0.00m at center-tangent
      for (const rx of [-0.28, 0.28]) {
        p.lineM(rx, 0.10, -0.50, rx, 0.02, -0.16, 0.036, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(rx, 0.02, -0.16, rx, 0.02, 0.16, 0.038, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(rx, 0.02, 0.16, rx, 0.11, 0.52, 0.036, PAL.OAK_DARK, FLAG_TIMBER);
        // Four chair legs & cross-stretchers rising from runners to contoured seat
        p.lineM(rx, 0.04, -0.24, rx, 0.46, -0.22, 0.036, PAL.OAK_MID, FLAG_TIMBER);
        p.lineM(rx, 0.04, 0.22, rx, 0.46, 0.22, 0.036, PAL.OAK_MID, FLAG_TIMBER);
      }
      p.lineM(-0.28, 0.22, 0.22, 0.28, 0.22, 0.22, 0.026, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(-0.28, 0.22, -0.22, 0.28, 0.22, -0.22, 0.026, PAL.OAK_DARK, FLAG_TIMBER);
      // Saddle-contoured oak seat + quilted mustard seat cushion
      p.woodBoxM(-0.32, 0.44, -0.26, 0.32, 0.51, 0.28, PAL.OAK_MID, 2031);
      p.boxM(-0.27, 0.51, -0.20, 0.27, 0.57, 0.24, PAL.WOOL_MUSTARD, FLAG_FABRIC);
      // Slightly reclined spindle-slat high backrest (-Z) + curved crest rail & folded wool throw shawl
      p.lineM(-0.30, 0.48, -0.22, -0.30, 1.12, -0.36, 0.036, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.30, 0.48, -0.22, 0.30, 1.12, -0.36, 0.036, PAL.OAK_DARK, FLAG_TIMBER);
      for (const sx of [-0.18, -0.06, 0.06, 0.18]) {
        p.lineM(sx, 0.50, -0.22, sx, 1.08, -0.35, 0.022, PAL.OAK_LIGHT, FLAG_TIMBER);
      }
      p.woodBoxM(-0.33, 1.06, -0.39, 0.33, 1.16, -0.31, PAL.OAK_MID, 2032);
      p.boxM(0.04, 0.94, -0.41, 0.28, 1.17, -0.27, PAL.WOOL_TERRACOTTA, FLAG_FABRIC);
      // Scrolled oak armrests
      for (const ax of [-0.31, 0.31]) {
        p.lineM(ax, 0.48, 0.22, ax, 0.68, 0.24, 0.030, PAL.OAK_MID, FLAG_TIMBER);
        p.lineM(ax, 0.70, -0.26, ax, 0.68, 0.28, 0.036, PAL.OAK_LIGHT, FLAG_TIMBER);
      }
    },
    bounds: { minX: -0.52, maxX: 0.52, minY: -0.02, maxY: 1.28, minZ: -0.64, maxZ: 0.64 },
  },
  {
    id: 'bedside_warm_glow_brass_candlestick',
    className: 'BedsideWarmGlowBrassCandlestick',
    nameZh: '床头微光铜烛台',
    nameEn: 'Bedside Oak Night-Stand Topped with Ring-Handled Saucer Brass Candlestick and Glowing Beeswax Taper',
    group: 'town_workshop_livelihood',
    v19Domain: 'cozy_rental_pet_home',
    isV19Expansion: true,
    isIndoorRentalProp: true,
    aliases: ['bedside_brass_candlestick', 'warm_candle_nightstand'],
    voxelSize: 0.045,
    blockingRadius: 0.52,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b565, intensity: 0.66, distance: 4.6, decay: 2.0, localOffset: { x: -0.06, y: 0.94, z: -0.02 } },
    sculpt(p) {
      // Compact 4-legged carved oak bedside night-table (Y = 0.00..0.64m) with lower book shelf
      for (const lx of [-0.24, 0.24]) {
        for (const lz of [-0.22, 0.22]) {
          p.woodBoxM(lx - 0.04, 0.0, lz - 0.04, lx + 0.04, 0.60, lz + 0.04, PAL.OAK_DARK, 2035);
        }
      }
      p.woodBoxM(-0.24, 0.16, -0.20, 0.24, 0.21, 0.20, PAL.OAK_MID, 2036);
      p.woodBoxM(-0.30, 0.58, -0.28, 0.30, 0.65, 0.28, PAL.OAK_LIGHT, 2037);
      p.boxM(-0.20, 0.64, -0.18, 0.20, 0.66, 0.18, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Chamberstick saucer-base gilded-brass candlestick with finger-ring carry loop (-X)
      p.cylinderM(-0.06, 0.66, 0.71, -0.02, 0.12, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(-0.06, 0.70, 0.78, -0.02, 0.045, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.lineM(-0.18, 0.69, -0.02, -0.23, 0.75, -0.02, 0.022, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.lineM(-0.23, 0.75, -0.02, -0.16, 0.75, -0.02, 0.022, PAL.GOLD_BRIGHT, FLAG_BRASS);
      // Ivory beeswax taper candle + warm glowing amber flame drop
      p.cylinderM(-0.06, 0.76, 0.92, -0.02, 0.034, 0, PAL.CANDLE_WAX_IVORY, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.06, 0.96, -0.02, 0.036, 0.055, 0.036, PAL.GLOW_LANTERN, FLAG_GLOW);
      // Leather-bound bedtime storybook with brass clasp resting beside candle (+X)
      p.boxM(0.06, 0.66, -0.12, 0.24, 0.73, 0.14, PAL.RUST_BANNER, FLAG_FABRIC);
      p.boxM(0.08, 0.67, -0.10, 0.23, 0.72, 0.12, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -0.46, maxX: 0.46, minY: -0.02, maxY: 1.12, minZ: -0.44, maxZ: 0.44 },
  },

  /* ==========================================================================
   * V19 R8-10: +24 Specialized Building Interior Landmarks (16) & Remote Rustic
   *            Hamlet / Shabby Rental Cottage Weathered Furniture Props (8)
   *            (Total Micro-Voxel Prop Library: 161 -> 185)
   * ======================================================================== */

  // [162 / 24-01] 皇家拍卖行红绒鎏金竞拍讲台与木槌座
  {
    id: 'royal_auction_velvet_gavel_rostrum',
    className: 'RoyalAuctionVelvetGavelRostrum',
    nameZh: '皇家拍卖行红绒鎏金竞拍讲台与木槌座',
    nameEn: 'Royal Auction House Crimson-Velvet Gilded Rostrum Podium with Rosewood Gavel and Soundblock',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'royal_auction_house',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['auction_rostrum_podium', 'auction_gavel_lectern'],
    voxelSize: 0.044,
    blockingRadius: 0.88,
    hasLight: false,
    sculpt(p) {
      // Two-stepped walnut auctioneer dais carpeted in garnet-crimson velvet with gilded brass trim
      p.woodBoxM(-0.76, 0.0, -0.62, 0.76, 0.12, 0.62, PAL.OAK_DARK, 3101);
      p.boxM(-0.68, 0.11, -0.54, 0.68, 0.14, 0.54, PAL.RUBY_GARNET, FLAG_FABRIC);
      p.boxM(-0.76, 0.10, 0.58, 0.76, 0.13, 0.63, PAL.GOLD_HOARD, FLAG_BRASS);
      p.woodBoxM(-0.60, 0.13, -0.48, 0.60, 0.25, 0.44, PAL.OAK_MID, 3102);
      p.boxM(-0.54, 0.24, -0.42, 0.54, 0.27, 0.38, PAL.RUBY_GARNET, FLAG_FABRIC);

      // Carved walnut podium column & paneled front rostrum (+Z facing bidders)
      p.woodBoxM(-0.46, 0.26, -0.10, 0.46, 1.12, 0.32, PAL.OAK_DARK, 3103);
      p.woodBoxM(-0.52, 0.26, 0.28, -0.42, 1.16, 0.36, PAL.OAK_LIGHT, 3104);
      p.woodBoxM(0.42, 0.26, 0.28, 0.52, 1.16, 0.36, PAL.OAK_LIGHT, 3105);
      // Gilded brass moldings & hanging royal garnet velvet front banner with crown emblem
      p.boxM(-0.52, 1.12, -0.14, 0.52, 1.18, 0.38, PAL.GOLD_HOARD, FLAG_BRASS);
      p.boxM(-0.30, 0.44, 0.32, 0.30, 1.06, 0.37, PAL.RUBY_GARNET, FLAG_FABRIC);
      p.boxM(-0.30, 0.40, 0.33, 0.30, 0.45, 0.38, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.boxM(-0.12, 0.72, 0.36, 0.12, 0.86, 0.40, PAL.GOLD_BRIGHT, FLAG_BRASS);

      // Slanted auctioneer reading ledge, lot ledger, polished soundblock & rosewood gavel + brass bell
      p.woodBoxM(-0.50, 1.16, -0.16, 0.50, 1.24, 0.34, PAL.OAK_LIGHT, 3106);
      p.boxM(-0.38, 1.24, -0.06, -0.04, 1.28, 0.20, PAL.LINEN_CREAM, FLAG_FABRIC);
      // Circular stepped hardwood soundblock & gavel (+X)
      p.cylinderM(0.18, 1.24, 1.30, 0.08, 0.11, 0, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.cylinderM(0.18, 1.28, 1.31, 0.08, 0.08, 0, PAL.BRASS_AGED, FLAG_BRASS);
      p.lineM(0.04, 1.33, -0.04, 0.22, 1.33, 0.10, 0.022, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.boxM(0.18, 1.30, 0.04, 0.28, 1.38, 0.16, PAL.CEDAR_DARK, FLAG_TIMBER);
      p.boxM(0.21, 1.30, 0.05, 0.25, 1.39, 0.15, PAL.GOLD_BRIGHT, FLAG_BRASS);
      // Small brass lot-closing call bell
      p.coneOrPyramidM(0.38, 0.16, 1.24, 0.09, 0.06, 0.02, false, PAL.GOLD_BRIGHT, FLAG_BRASS);
    },
    bounds: { minX: -0.88, maxX: 0.88, minY: -0.02, maxY: 1.50, minZ: -0.74, maxZ: 0.74 },
  },

  // [163 / 24-02] 王城牢狱墙挂铁镣架
  {
    id: 'citadel_jail_wall_shackle_rack',
    className: 'CitadelJailWallShackleRack',
    nameZh: '王城牢狱墙挂铁镣架',
    nameEn: 'Citadel Dungeon Iron-Strapped Oak Wall Board Hanging Forged Wrist Manacles and Fetter Chains',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'citadel_prison_dungeon',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['prison_iron_shackle_rack', 'dungeon_manacle_board'],
    voxelSize: 0.042,
    blockingRadius: 0.65,
    hasLight: false,
    sculpt(p) {
      // Dressed bluestone base blocks & dark smoked-oak upright rack frame against dungeon wall
      p.stoneBoxM(-0.68, 0.0, -0.24, -0.44, 0.22, 0.20, PAL.BASALT_MID, PAL.BASALT_DARK, 3111);
      p.stoneBoxM(0.44, 0.0, -0.24, 0.68, 0.22, 0.20, PAL.BASALT_MID, PAL.BASALT_DARK, 3112);
      p.woodBoxM(-0.60, 0.18, -0.14, -0.48, 1.80, -0.02, PAL.OAK_DARK, 3113);
      p.woodBoxM(0.48, 0.18, -0.14, 0.60, 1.80, -0.02, PAL.OAK_DARK, 3114);
      p.woodBoxM(-0.64, 0.96, -0.16, 0.64, 1.74, -0.06, PAL.CEDAR_DARK, 3115);

      // Heavy wrought-iron horizontal peg rails with forged rivets
      p.boxM(-0.66, 1.56, -0.07, 0.66, 1.64, 0.03, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(-0.66, 1.04, -0.07, 0.66, 1.12, 0.03, PAL.IRON_DARK, FLAG_IRON);

      // Three hanging forged-iron chain & manacle sets across X = -0.38, 0.0, +0.38
      for (const sx of [-0.38, 0.0, 0.38]) {
        p.boxM(sx - 0.03, 1.56, 0.02, sx + 0.03, 1.63, 0.12, PAL.IRON_MID, FLAG_IRON);
        p.lineM(sx, 1.58, 0.09, sx - 0.06, 1.24, 0.09, 0.024, PAL.IRON_DARK, FLAG_IRON);
        p.lineM(sx, 1.58, 0.09, sx + 0.06, 1.24, 0.09, 0.024, PAL.IRON_DARK, FLAG_IRON);
        // Open circular stepped iron wrist/ankle cuffs at bottom of chains
        p.cylinderM(sx - 0.07, 1.12, 1.25, 0.09, 0.075, 0.04, PAL.IRON_MID, FLAG_IRON);
        p.cylinderM(sx + 0.07, 1.12, 1.25, 0.09, 0.075, 0.04, PAL.IRON_MID, FLAG_IRON);
      }
      // Lower heavy ball-and-chain fetter resting on floor stone & iron key ring on right hook
      p.sphereOrEllipsoidM(-0.22, 0.15, 0.10, 0.13, 0.13, 0.13, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(-0.22, 0.24, 0.10, 0.04, 1.06, 0.06, 0.026, PAL.IRON_MID, FLAG_IRON);
      p.cylinderM(0.48, 0.90, 1.04, 0.08, 0.08, 0.045, PAL.BRASS_AGED, FLAG_BRASS);
    },
    bounds: { minX: -0.78, maxX: 0.78, minY: -0.02, maxY: 1.92, minZ: -0.32, maxZ: 0.34 },
  },

  // [164 / 24-03] 狱卒登记木案
  {
    id: 'jailer_warden_ledger_wooden_desk',
    className: 'JailerWardenLedgerWoodenDesk',
    nameZh: '狱卒登记木案',
    nameEn: 'Citadel Jailer Scarred Oak Registry Desk with Iron Key Ring, Prisoner Ledger and Cage Lantern',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'citadel_prison_dungeon',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['warden_registry_desk', 'prison_guard_ledger_table'],
    voxelSize: 0.044,
    blockingRadius: 0.86,
    hasLight: true,
    lightConfig: { colorHex: 0xe8a856, intensity: 0.72, distance: 5.5, decay: 2.0, localOffset: { x: 0.42, y: 0.98, z: -0.14 } },
    sculpt(p) {
      // Heavy iron-reinforced dark oak warden table legs, stretcher bar & lockable drawer apron
      for (const lx of [-0.58, 0.58]) {
        for (const lz of [-0.32, 0.32]) {
          p.woodBoxM(lx - 0.055, 0.0, lz - 0.055, lx + 0.055, 0.74, lz + 0.055, PAL.OAK_DARK, 3121);
          p.boxM(lx - 0.06, 0.66, lz - 0.06, lx + 0.06, 0.74, lz + 0.06, PAL.IRON_DARK, FLAG_IRON);
        }
      }
      p.woodBoxM(-0.56, 0.14, -0.04, 0.56, 0.20, 0.04, PAL.OAK_DARK, 3122);
      p.woodBoxM(-0.56, 0.56, -0.30, 0.56, 0.73, 0.30, PAL.CEDAR_DARK, 3123);
      p.boxM(-0.08, 0.62, 0.29, 0.08, 0.67, 0.33, PAL.IRON_MID, FLAG_IRON);
      // Thick scarred oak tabletop
      p.woodBoxM(-0.68, 0.73, -0.40, 0.68, 0.80, 0.40, PAL.OAK_MID, 3124);

      // Open prisoner intake ledger book, stone inkwell & goose-quill pen
      p.boxM(-0.34, 0.80, -0.16, 0.14, 0.84, 0.20, PAL.BARK_UMBER, FLAG_FABRIC);
      p.boxM(-0.31, 0.83, -0.13, -0.11, 0.86, 0.17, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(-0.09, 0.83, -0.13, 0.11, 0.86, 0.17, PAL.BONE_AGED, FLAG_FABRIC);
      p.cylinderM(0.22, 0.80, 0.88, -0.14, 0.05, 0, PAL.IRON_DARK, FLAG_IRON);
      p.lineM(0.22, 0.87, -0.14, 0.30, 1.04, -0.20, 0.018, PAL.LINEN_CREAM, FLAG_FABRIC);

      // Heavy iron cell-key ring (-X) & wrought-iron guard lantern (+X)
      p.cylinderM(-0.48, 0.80, 0.84, 0.10, 0.09, 0.05, PAL.IRON_MID, FLAG_IRON);
      p.boxM(-0.46, 0.80, 0.16, -0.36, 0.83, 0.24, PAL.BRASS_AGED, FLAG_BRASS);
      p.boxM(0.34, 0.80, -0.22, 0.50, 0.85, -0.06, PAL.IRON_DARK, FLAG_IRON);
      p.boxM(0.37, 0.85, -0.19, 0.47, 1.02, -0.09, PAL.GLOW_LANTERN, FLAG_GLOW);
      p.coneOrPyramidM(0.42, -0.14, 1.02, 0.10, 0.11, 0.03, true, PAL.IRON_DARK, FLAG_IRON);
    },
    bounds: { minX: -0.78, maxX: 0.78, minY: -0.02, maxY: 1.24, minZ: -0.52, maxZ: 0.52 },
  },

  // [165 / 24-04] 锦绣成衣庄全身立裁木人模特
  {
    id: 'tailor_draped_wooden_dress_mannequin',
    className: 'TailorDrapedWoodenDressMannequin',
    nameZh: '锦绣成衣庄全身立裁木人模特',
    nameEn: 'Couture Tailor Full-Body Turned-Walnut Dressmaker Mannequin Draped in Dyed Silk Gown',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'tailor_fashion_atelier',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['tailor_dress_mannequin', 'couture_tailor_dummy'],
    voxelSize: 0.042,
    blockingRadius: 0.52,
    hasLight: false,
    sculpt(p) {
      // Turned walnut three-foot tripod base & gilded-brass central stand spindle
      for (let k = 0; k < 3; k++) {
        const ang = (k / 3) * Math.PI * 2 + 0.52;
        p.lineM(0, 0.14, 0, Math.cos(ang) * 0.28, 0.02, Math.sin(ang) * 0.28, 0.038, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.cylinderM(0, 0.04, 0.22, 0, 0.08, 0, PAL.OAK_MID, FLAG_TIMBER);
      p.cylinderM(0, 0.22, 1.66, 0, 0.032, 0, PAL.GOLD_HOARD, FLAG_BRASS);

      // Pleated indigo-silk A-line gown skirt (Y = 0.42..0.98m) with ochre-gold embroidered hem
      p.coneOrPyramidM(0, 0, 0.42, 0.56, 0.31, 0.14, false, (wx, wy, wz) => {
        if (wy < 0.48) return PAL.GOLD_HOARD;
        const pleat = Math.floor((Math.atan2(wz, wx) + Math.PI) * 5) & 1;
        return pleat ? PAL.WOOL_INDIGO_MUTED : PAL.MANA_COBALT_MUTED;
      }, FLAG_FABRIC);

      // Sculpted linen dressmaker torso & fitted garnet-velvet bodice + ochre sash belt
      p.sphereOrEllipsoidM(0, 1.16, 0, 0.19, 0.24, 0.14, PAL.RUBY_GARNET, FLAG_FABRIC);
      p.cylinderM(0, 0.96, 1.04, 0, 0.15, 0, PAL.OCHRE_CLOTH, FLAG_FABRIC);
      // Exposed cream canvas neckline & turned walnut neck-cap finial + tailor measuring tape
      p.cylinderM(0, 1.36, 1.50, 0, 0.09, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0, 1.58, 0, 0.06, 0.08, 0.06, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(-0.11, 1.40, 0.08, -0.14, 0.88, 0.17, 0.020, PAL.WOOL_MUSTARD, FLAG_FABRIC);
    },
    bounds: { minX: -0.44, maxX: 0.44, minY: -0.02, maxY: 1.76, minZ: -0.44, maxZ: 0.44 },
  },

  // [166 / 24-05] 晾晒五彩绸缎挂架
  {
    id: 'multicolor_silk_satin_drying_rack',
    className: 'MulticolorSilkSatinDryingRack',
    nameZh: '晾晒五彩绸缎挂架',
    nameEn: 'Tailor Atelier Cedar A-Frame Textile Rack Hanging Five-Color Dyed Silk and Satin Bolts',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'tailor_fashion_atelier',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['silk_bolt_hanging_rack', 'five_color_satin_rack'],
    voxelSize: 0.044,
    blockingRadius: 0.85,
    hasLight: false,
    sculpt(p) {
      // Twin cedar A-frame end trestles with brass rod finials
      for (const sx of [-0.68, 0.68]) {
        p.woodBoxM(sx - 0.05, 0.0, -0.34, sx + 0.05, 0.08, 0.34, PAL.OAK_DARK, 3141);
        p.lineM(sx, 0.06, -0.28, sx, 1.74, -0.08, 0.038, PAL.CEDAR_SHINGLE, FLAG_TIMBER);
        p.lineM(sx, 0.06, 0.28, sx, 1.74, 0.08, 0.038, PAL.CEDAR_SHINGLE, FLAG_TIMBER);
        p.sphereOrEllipsoidM(sx, 1.78, 0, 0.055, 0.055, 0.055, PAL.GOLD_HOARD, FLAG_BRASS);
      }
      // Upper and offset mid horizontal hanging bars
      p.woodBoxM(-0.74, 1.66, -0.05, 0.74, 1.73, 0.05, PAL.OAK_LIGHT, 3142);
      p.woodBoxM(-0.72, 1.18, 0.10, 0.72, 1.24, 0.18, PAL.OAK_LIGHT, 3143);

      // Five cascading painterly dyed silk & satin fabric bolts draped over upper & mid bars
      const bolts = [
        { x0: -0.56, x1: -0.36, col: PAL.RUBY_GARNET, yBot: 0.44, zMid: 0.0 },
        { x0: -0.30, x1: -0.10, col: PAL.WOOL_MUSTARD, yBot: 0.52, zMid: 0.0 },
        { x0: -0.04, x1: 0.16, col: PAL.SLIME_TEAL, yBot: 0.40, zMid: 0.0 },
        { x0: 0.22, x1: 0.42, col: PAL.WOOL_INDIGO_MUTED, yBot: 0.50, zMid: 0.0 },
        { x0: 0.46, x1: 0.62, col: PAL.AMETHYST_MID, yBot: 0.48, zMid: 0.0 },
      ];
      for (const b of bolts) {
        p.boxM(b.x0, b.yBot, b.zMid - 0.08, b.x1, 1.75, b.zMid - 0.02, b.col, FLAG_FABRIC);
        p.boxM(b.x0, b.yBot + 0.08, b.zMid + 0.02, b.x1, 1.75, b.zMid + 0.08, shadeHex(b.col, 1.08), FLAG_FABRIC);
        p.boxM(b.x0, 1.71, b.zMid - 0.07, b.x1, 1.76, b.zMid + 0.07, shadeHex(b.col, 1.14), FLAG_FABRIC);
      }
      // Cream silk lace runner draped over front mid bar
      p.boxM(-0.42, 0.36, 0.14, 0.08, 1.26, 0.21, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -0.84, maxX: 0.84, minY: -0.02, maxY: 1.90, minZ: -0.44, maxZ: 0.44 },
  },

  // [167 / 24-06] 天籁乐器坊墙挂多琴陈列架
  {
    id: 'luthier_multi_instrument_wall_rack',
    className: 'LuthierMultiInstrumentWallRack',
    nameZh: '天籁乐器坊墙挂多琴陈列架',
    nameEn: 'Luthier Conservatory Walnut Display Wall Rack Holding Pear Lute, Lap Harp, Viol and Flutes',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'bardic_luthier_conservatory',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['instrument_shop_wall_rack', 'multi_lute_display_frame'],
    voxelSize: 0.042,
    blockingRadius: 0.78,
    hasLight: false,
    sculpt(p) {
      // Walnut wainscoting back display frame & velvet-lined lower instrument shelf
      p.woodBoxM(-0.76, 0.0, -0.22, 0.76, 0.10, 0.24, PAL.OAK_DARK, 3151);
      p.woodBoxM(-0.74, 0.10, -0.18, 0.74, 1.84, -0.08, PAL.CEDAR_DARK, 3152);
      p.woodBoxM(-0.72, 0.34, -0.10, 0.72, 0.42, 0.22, PAL.OAK_MID, 3153);
      p.boxM(-0.68, 0.41, -0.06, 0.68, 0.44, 0.18, PAL.RUBY_GARNET, FLAG_FABRIC);

      // Brass padded instrument hanger yokes along upper rail
      for (const hx of [-0.46, 0.0, 0.46]) {
        p.boxM(hx - 0.05, 1.56, -0.08, hx + 0.05, 1.63, 0.10, PAL.GOLD_HOARD, FLAG_BRASS);
      }

      // Left (-0.46): Pear-bodied spruce & walnut Concert Lute
      p.sphereOrEllipsoidM(-0.46, 0.94, 0.06, 0.17, 0.23, 0.10, PAL.HEARTWOOD, FLAG_TIMBER);
      p.cylinderM(-0.46, 0.94, 0.98, 0.13, 0.055, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.boxM(-0.49, 1.14, 0.03, -0.43, 1.64, 0.09, PAL.OAK_DARK, FLAG_TIMBER);

      // Center (0.0): Carved Golden Lap Harp with vertical brass strings
      p.lineM(-0.14, 0.78, 0.06, -0.14, 1.58, 0.06, 0.034, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.lineM(-0.14, 0.78, 0.06, 0.15, 0.94, 0.06, 0.044, PAL.HEARTWOOD, FLAG_TIMBER);
      p.lineM(-0.14, 1.58, 0.06, 0.15, 1.40, 0.06, 0.034, PAL.GOLD_HOARD, FLAG_BRASS);
      for (const sx of [-0.08, -0.02, 0.04, 0.10]) {
        p.lineM(sx, 0.88, 0.06, sx, 1.46, 0.06, 0.015, PAL.GOLD_BRIGHT, FLAG_BRASS);
      }

      // Right (+0.46): Bowed Viol / Fiddle + horsehair bow
      p.sphereOrEllipsoidM(0.46, 0.90, 0.06, 0.13, 0.16, 0.07, PAL.TERRACOTTA, FLAG_TIMBER);
      p.sphereOrEllipsoidM(0.46, 1.10, 0.06, 0.10, 0.12, 0.06, PAL.TERRACOTTA, FLAG_TIMBER);
      p.boxM(0.43, 1.20, 0.03, 0.49, 1.64, 0.08, PAL.OAK_DARK, FLAG_TIMBER);
      p.lineM(0.62, 0.76, 0.05, 0.62, 1.56, 0.05, 0.016, PAL.HEARTWOOD, FLAG_TIMBER);

      // Lower shelf: Bamboo flute & brass-jingle hand tambourine
      p.lineM(-0.52, 0.47, 0.08, -0.06, 0.47, 0.10, 0.024, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      p.cylinderM(0.32, 0.44, 0.51, 0.08, 0.13, 0.09, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.cylinderM(0.32, 0.49, 0.52, 0.08, 0.11, 0, PAL.LINEN_CREAM, FLAG_FABRIC);
    },
    bounds: { minX: -0.86, maxX: 0.86, minY: -0.02, maxY: 1.94, minZ: -0.30, maxZ: 0.34 },
  },

  // [168 / 24-07] 雕花乐谱台
  {
    id: 'carved_walnut_sheet_music_stand',
    className: 'CarvedWalnutSheetMusicStand',
    nameZh: '雕花乐谱台',
    nameEn: 'Carved Walnut Lyre-Scroll Bardic Sheet Music Stand with Open Parchment Score and Brass Clips',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'bardic_luthier_conservatory',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['ornate_music_lectern', 'bardic_score_stand'],
    voxelSize: 0.042,
    blockingRadius: 0.46,
    hasLight: false,
    sculpt(p) {
      // Three-claw carved walnut tripod feet & brass height adjustment sleeve
      for (let k = 0; k < 3; k++) {
        const ang = (k / 3) * Math.PI * 2 + 0.26;
        p.lineM(0, 0.16, 0, Math.cos(ang) * 0.26, 0.02, Math.sin(ang) * 0.26, 0.034, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.cylinderM(0, 0.12, 0.68, 0, 0.045, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.cylinderM(0, 0.66, 0.76, 0, 0.054, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(0, 0.74, 1.04, 0, 0.032, 0, PAL.GOLD_BRIGHT, FLAG_BRASS);

      // Tilted lyre-carved walnut music rest tray & bottom page ledge
      for (let row = 0; row < 7; row++) {
        const t = row / 6;
        const wy = 0.96 + t * 0.32;
        const wz = 0.12 - t * 0.18;
        p.woodBoxM(-0.30, wy, wz - 0.025, 0.30, wy + 0.055, wz + 0.025, PAL.OAK_MID, 3161 + row);
        if (row >= 1 && row <= 5) {
          // Open twin-page ivory vellum sheet music with dark inked staff bars
          const pageCol = (row & 1) ? PAL.LINEN_CREAM : PAL.BONE_AGED;
          p.boxM(-0.25, wy + 0.02, wz + 0.02, -0.02, wy + 0.065, wz + 0.055, pageCol, FLAG_FABRIC);
          p.boxM(0.02, wy + 0.02, wz + 0.02, 0.25, wy + 0.065, wz + 0.055, pageCol, FLAG_FABRIC);
        }
      }
      p.woodBoxM(-0.32, 0.93, 0.10, 0.32, 0.99, 0.20, PAL.OAK_LIGHT, 3169);
      p.boxM(-0.22, 0.96, 0.18, -0.16, 1.03, 0.22, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.boxM(0.16, 0.96, 0.18, 0.22, 1.03, 0.22, PAL.GOLD_BRIGHT, FLAG_BRASS);
    },
    bounds: { minX: -0.42, maxX: 0.42, minY: -0.02, maxY: 1.42, minZ: -0.36, maxZ: 0.36 },
  },

  // [169 / 24-08] 芬芳鲜花铺三层杉木鲜花水桶架
  {
    id: 'florist_three_tier_cedar_flower_bucket_rack',
    className: 'FloristThreeTierCedarFlowerBucketRack',
    nameZh: '芬芳鲜花铺三层杉木鲜花水桶架',
    nameEn: 'Florist Three-Tier Stepped Cedar Stand with Six Iron-Hooped Flower Buckets in Full Bloom',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'florist_botanical_conservatory',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['five_color_flower_barrel', 'three_tier_florist_stand'],
    voxelSize: 0.044,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      // Three-tier stepped aromatic cedar display rack frame
      for (const sx of [-0.64, 0.64]) {
        p.woodBoxM(sx - 0.05, 0.0, -0.44, sx + 0.05, 0.96, -0.34, PAL.CEDAR_DARK, 3171);
        p.woodBoxM(sx - 0.05, 0.0, 0.34, sx + 0.05, 0.32, 0.44, PAL.CEDAR_DARK, 3172);
        p.lineM(sx, 0.30, 0.38, sx, 0.94, -0.38, 0.040, PAL.CEDAR_SHINGLE, FLAG_TIMBER);
      }
      const tiers = [
        { yShelf: 0.16, zCenter: 0.26, blooms: [PAL.RUBY_GARNET, PAL.GOLD_BRIGHT, PAL.LINEN_CREAM] },
        { yShelf: 0.50, zCenter: -0.02, blooms: [PAL.LAVENDER_DRIED, PAL.WOOL_TERRACOTTA, PAL.WOOL_MUSTARD] },
        { yShelf: 0.84, zCenter: -0.30, blooms: [PAL.LINEN_CREAM, PAL.RUBY_GARNET, PAL.AMETHYST_MID] },
      ];
      for (let t = 0; t < tiers.length; t++) {
        const tr = tiers[t];
        p.woodBoxM(-0.66, tr.yShelf, tr.zCenter - 0.16, 0.66, tr.yShelf + 0.06, tr.zCenter + 0.16, PAL.OAK_LIGHT, 3175 + t);
        for (let b = 0; b < 3; b++) {
          const bx = (b - 1) * 0.40;
          // Coopered cedar water bucket with forged iron hoops
          p.barrelM(bx, tr.yShelf + 0.06, 0.28, tr.zCenter, 0.13, PAL.OAK_MID, PAL.IRON_DARK);
          // Leafy green stems & vibrant painterly blossom crown
          p.sphereOrEllipsoidM(bx, tr.yShelf + 0.38, tr.zCenter, 0.15, 0.10, 0.15, PAL.LEEK_GREEN, FLAG_FABRIC);
          p.sphereOrEllipsoidM(bx, tr.yShelf + 0.46, tr.zCenter, 0.14, 0.11, 0.14, tr.blooms[b], FLAG_FABRIC);
        }
      }
    },
    bounds: { minX: -0.80, maxX: 0.80, minY: -0.02, maxY: 1.48, minZ: -0.58, maxZ: 0.58 },
  },

  // [170 / 24-09] 铜浇花壶台
  {
    id: 'florist_copper_watering_can_potting_table',
    className: 'FloristCopperWateringCanPottingTable',
    nameZh: '铜浇花壶台',
    nameEn: 'Florist Cedar Potting Bench with Long-Spout Burnished Copper Watering Can and Terracotta Pots',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'florist_botanical_conservatory',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['copper_watering_can_bench', 'florist_potting_table'],
    voxelSize: 0.044,
    blockingRadius: 0.78,
    hasLight: false,
    sculpt(p) {
      // Four cedar legs, lower terracotta pot storage slat shelf & raised-backboard potting tabletop
      for (const lx of [-0.54, 0.54]) {
        for (const lz of [-0.28, 0.28]) {
          p.woodBoxM(lx - 0.045, 0.0, lz - 0.045, lx + 0.045, 0.78, lz + 0.045, PAL.CEDAR_DARK, 3181);
        }
      }
      p.woodBoxM(-0.54, 0.18, -0.26, 0.54, 0.24, 0.26, PAL.OAK_MID, 3182);
      p.woodBoxM(-0.60, 0.76, -0.34, 0.60, 0.83, 0.34, PAL.OAK_LIGHT, 3183);
      p.woodBoxM(-0.60, 0.83, -0.34, 0.60, 1.06, -0.28, PAL.CEDAR_SHINGLE, 3184);

      // Stacked empty terracotta pots on lower shelf
      p.coneOrPyramidM(-0.26, 0.0, 0.24, 0.22, 0.10, 0.14, false, PAL.TERRACOTTA, FLAG_STONE);
      p.coneOrPyramidM(0.18, 0.02, 0.24, 0.20, 0.09, 0.13, false, PAL.TERRACOTTA_DARK, FLAG_STONE);

      // Signature Burnished Copper Rosette Watering Can (-X on benchtop)
      p.cylinderM(-0.22, 0.83, 1.08, 0.02, 0.13, 0, PAL.COPPER_WARM, FLAG_BRASS);
      p.cylinderM(-0.22, 1.06, 1.10, 0.02, 0.10, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      // Curved copper carry handle & long diagonal pouring spout ending in brass sprinkler rose
      p.lineM(-0.35, 0.90, 0.02, -0.38, 1.16, 0.02, 0.024, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(-0.38, 1.16, 0.02, -0.14, 1.16, 0.02, 0.024, PAL.COPPER_WARM, FLAG_BRASS);
      p.lineM(-0.10, 0.90, 0.02, 0.12, 1.14, 0.02, 0.026, PAL.COPPER_WARM, FLAG_BRASS);
      p.sphereOrEllipsoidM(0.14, 1.16, 0.02, 0.045, 0.045, 0.045, PAL.GOLD_BRIGHT, FLAG_BRASS);

      // Potted blooming seedling & steel garden shears (+X)
      p.coneOrPyramidM(0.32, -0.04, 0.83, 0.18, 0.08, 0.12, false, PAL.TERRACOTTA, FLAG_STONE);
      p.sphereOrEllipsoidM(0.32, 1.06, -0.04, 0.11, 0.09, 0.11, PAL.LEEK_GREEN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.32, 1.14, -0.04, 0.08, 0.07, 0.08, PAL.GOLD_BRIGHT, FLAG_FABRIC);
      p.lineM(0.14, 0.85, 0.18, 0.34, 0.85, 0.24, 0.018, PAL.STEEL_BLADE, FLAG_STEEL);
    },
    bounds: { minX: -0.72, maxX: 0.72, minY: -0.02, maxY: 1.30, minZ: -0.46, maxZ: 0.46 },
  },

  // [171 / 24-10] 百兽萌宠铺双层原木猫爬架
  {
    id: 'pet_shop_two_tier_log_cat_climb_tower',
    className: 'PetShopTwoTierLogCatClimbTower',
    nameZh: '百兽萌宠铺双层原木猫爬架',
    nameEn: 'Menagerie Pet Shop Two-Tier Natural Bark Log Cat Climbing Tower with Sisal Posts and Cubby',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'companion_pet_menagerie',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['pet_shop_log_cat_tower', 'bark_log_feline_perch'],
    voxelSize: 0.044,
    blockingRadius: 0.68,
    hasLight: false,
    sculpt(p) {
      // Heavy wide natural timber base slab covered with woven wool mat
      p.woodBoxM(-0.48, 0.0, -0.42, 0.48, 0.08, 0.42, PAL.BARK_UMBER, 3191);
      p.boxM(-0.42, 0.07, -0.36, 0.42, 0.10, 0.36, PAL.BURLAP_TAN, FLAG_FABRIC);

      // Twin natural bark & sisal-rope wrapped tree-trunk columns
      p.cylinderM(-0.22, 0.08, 0.68, -0.06, 0.095, 0, (_x, wy) => (wy > 0.20 && wy < 0.56 ? PAL.STRAW_GOLD : PAL.BARK_UMBER), FLAG_FABRIC);
      p.cylinderM(0.20, 0.08, 1.30, 0.04, 0.095, 0, (_x, wy) => (wy > 0.32 && wy < 1.12 ? PAL.BURLAP_TAN : PAL.BARK_UMBER), FLAG_FABRIC);

      // Tier 1 (Y = 0.66..1.02m): Hollowed cedar log cat nap cubby & ramp plank
      p.woodBoxM(-0.44, 0.66, -0.30, 0.08, 0.73, 0.24, PAL.OAK_MID, 3192);
      p.cylinderM(-0.18, 0.72, 1.04, -0.04, 0.20, 0.13, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.carveBoxM(-0.28, 0.75, 0.04, -0.08, 0.96, 0.24);
      p.boxM(-0.26, 0.73, -0.12, -0.10, 0.77, 0.10, PAL.WOOL_TERRACOTTA, FLAG_FABRIC);
      p.lineM(-0.34, 0.08, 0.32, -0.26, 0.68, 0.16, 0.048, PAL.OAK_MID, FLAG_TIMBER);

      // Tier 2 (Y = 1.28..1.44m): Top padded observation crown perch & dangling teaser ball
      p.cylinderM(0.18, 1.28, 1.36, 0.04, 0.26, 0, PAL.OAK_LIGHT, FLAG_TIMBER);
      p.cylinderM(0.18, 1.35, 1.43, 0.04, 0.24, 0.17, PAL.WOOL_MUSTARD, FLAG_FABRIC);
      p.boxM(0.06, 1.34, -0.08, 0.30, 1.38, 0.16, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.lineM(0.38, 1.28, 0.16, 0.38, 1.04, 0.18, 0.014, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.38, 1.00, 0.18, 0.048, 0.048, 0.048, PAL.RUBY_GARNET, FLAG_FABRIC);
    },
    bounds: { minX: -0.60, maxX: 0.60, minY: -0.02, maxY: 1.56, minZ: -0.54, maxZ: 0.54 },
  },

  // [172 / 24-11] 鸟栖铜环架
  {
    id: 'pet_shop_brass_hoop_bird_perch_stand',
    className: 'PetShopBrassHoopBirdPerchStand',
    nameZh: '鸟栖铜环架',
    nameEn: 'Menagerie Gilded-Brass Circular Hoop Avian Perch Stand with Natural Wood Crossbar and Seed Cups',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'companion_pet_menagerie',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['brass_ring_bird_perch', 'avian_hoop_stand'],
    voxelSize: 0.040,
    blockingRadius: 0.50,
    hasLight: false,
    sculpt(p) {
      // Weighted ashlar-and-walnut octagonal pedestal base & seed-catcher saucer tray
      p.cylinderM(0, 0.0, 0.10, 0, 0.24, 0, PAL.OAK_DARK, FLAG_TIMBER);
      p.cylinderM(0, 0.10, 0.82, 0, 0.034, 0, PAL.GOLD_HOARD, FLAG_BRASS);
      p.cylinderM(0, 0.78, 0.84, 0, 0.26, 0.21, PAL.BRASS_AGED, FLAG_BRASS);
      p.cylinderM(0, 0.77, 0.80, 0, 0.22, 0, PAL.OAK_MID, FLAG_TIMBER);

      // Large suspended circular gilded-brass avian hoop (center Y = 1.24m, radius = 0.34m)
      const cy = 1.24;
      const rad = 0.33;
      const segs = 24;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        p.lineM(
          Math.cos(a0) * rad,
          cy + Math.sin(a0) * rad,
          0,
          Math.cos(a1) * rad,
          cy + Math.sin(a1) * rad,
          0,
          0.022,
          PAL.GOLD_BRIGHT,
          FLAG_BRASS
        );
      }
      p.cylinderM(0, 0.80, 0.93, 0, 0.032, 0, PAL.GOLD_HOARD, FLAG_BRASS);

      // Natural debarked fruitwood perch crossbar + twin glazed ceramic seed & water cups + tiny bell
      p.lineM(-0.32, 1.18, 0, 0.32, 1.18, 0, 0.028, PAL.HEARTWOOD, FLAG_TIMBER);
      p.cylinderM(-0.24, 1.18, 1.26, 0.06, 0.055, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.cylinderM(0.24, 1.18, 1.26, 0.06, 0.055, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.coneOrPyramidM(0, 0, 1.46, 0.08, 0.045, 0.018, false, PAL.GOLD_BRIGHT, FLAG_BRASS);
    },
    bounds: { minX: -0.46, maxX: 0.46, minY: -0.02, maxY: 1.68, minZ: -0.38, maxZ: 0.38 },
  },

  // [173 / 24-12] 四方车马大驿站班车时刻木牌
  {
    id: 'coaching_inn_timetable_wooden_board',
    className: 'CoachingInnTimetableWoodenBoard',
    nameZh: '四方车马大驿站班车时刻木牌',
    nameEn: 'Grand Coaching Post Station Shingled Timber Carriage Departure Timetable Board with Dispatch Bell',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'grand_coaching_post_station',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['post_house_schedule_board', 'carriage_timetable_sign'],
    voxelSize: 0.045,
    blockingRadius: 0.84,
    hasLight: true,
    lightConfig: { colorHex: 0xf0b565, intensity: 0.68, distance: 5.5, decay: 2.0, localOffset: { x: 0.68, y: 1.48, z: 0.16 } },
    sculpt(p) {
      // Twin dressed stone footings & heavy oak upright posts
      p.stoneBoxM(-0.66, 0.0, -0.22, -0.44, 0.20, 0.22, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 3201);
      p.stoneBoxM(0.44, 0.0, -0.22, 0.66, 0.20, 0.22, PAL.ASHLAR_MID, PAL.ASHLAR_DARK, 3202);
      p.woodBoxM(-0.59, 0.18, -0.07, -0.49, 1.78, 0.07, PAL.OAK_DARK, 3203);
      p.woodBoxM(0.49, 0.18, -0.07, 0.59, 1.78, 0.07, PAL.OAK_DARK, 3204);

      // Framed dark-slate carriage departure timetable board with ivory route strips & brass plaques
      p.woodBoxM(-0.52, 0.66, -0.06, 0.52, 1.66, 0.06, PAL.OAK_MID, 3205);
      p.boxM(-0.46, 0.72, -0.07, 0.46, 1.58, 0.07, PAL.CHALK_SLATE_BOARD, FLAG_STONE);
      for (let r = 0; r < 4; r++) {
        const ry = 0.82 + r * 0.19;
        p.boxM(-0.40, ry, 0.06, -0.14, ry + 0.09, 0.09, PAL.BRASS_AGED, FLAG_BRASS);
        p.boxM(-0.08, ry + 0.01, 0.06, 0.38, ry + 0.08, 0.09, PAL.CHALK_SCRIPT_IVORY, FLAG_FABRIC);
      }

      // Pitched cedar-shingle rain canopy hood + brass departure bell & hanging coaching lantern (+X)
      p.gableRoofM(-0.70, 0.70, -0.26, 0.26, 1.72, 1.94, 'x', PAL.CEDAR_SHINGLE, PAL.CEDAR_DARK);
      p.boxM(0.58, 1.54, 0.0, 0.74, 1.60, 0.06, PAL.IRON_DARK, FLAG_IRON);
      p.coneOrPyramidM(0.70, 0.03, 1.38, 0.14, 0.09, 0.03, false, PAL.GOLD_BRIGHT, FLAG_BRASS);
      p.boxM(0.64, 1.44, 0.12, 0.74, 1.56, 0.22, PAL.GLOW_LANTERN, FLAG_GLOW);
    },
    bounds: { minX: -0.84, maxX: 0.86, minY: -0.02, maxY: 2.04, minZ: -0.36, maxZ: 0.36 },
  },

  // [174 / 24-13] 马鞍草料架
  {
    id: 'post_station_saddle_and_fodder_rack',
    className: 'PostStationSaddleAndFodderRack',
    nameZh: '马鞍草料架',
    nameEn: 'Coaching Post Station Timber Saddle-Horse Stand with Stitched Leather Saddle and Sweet-Hay Manger',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'grand_coaching_post_station',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['saddle_and_hay_rack', 'coaching_tack_fodder_stand'],
    voxelSize: 0.045,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      // Left side (-X): Sturdy A-frame oak saddle horse straddled by tawny leather riding saddle & brass stirrups
      for (const sz of [-0.34, 0.34]) {
        p.lineM(-0.56, 0.0, sz, -0.34, 0.96, sz, 0.040, PAL.OAK_DARK, FLAG_TIMBER);
        p.lineM(-0.12, 0.0, sz, -0.34, 0.96, sz, 0.040, PAL.OAK_DARK, FLAG_TIMBER);
      }
      p.woodBoxM(-0.39, 0.92, -0.40, -0.29, 1.00, 0.40, PAL.OAK_MID, 3211);
      // Saddle blanket, contoured leather saddle seat, pommel/cantle & hanging brass stirrups
      p.boxM(-0.54, 0.74, -0.30, -0.14, 1.03, 0.30, PAL.WOOL_TERRACOTTA, FLAG_FABRIC);
      p.boxM(-0.50, 0.84, -0.24, -0.18, 1.08, 0.24, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.boxM(-0.42, 1.06, -0.26, -0.26, 1.18, -0.16, PAL.BARK_UMBER, FLAG_FABRIC);
      p.boxM(-0.42, 1.06, 0.14, -0.26, 1.16, 0.24, PAL.BARK_UMBER, FLAG_FABRIC);
      p.lineM(-0.55, 0.92, 0.02, -0.57, 0.56, 0.02, 0.020, PAL.BARK_UMBER, FLAG_FABRIC);
      p.cylinderM(-0.57, 0.48, 0.56, 0.02, 0.055, 0.03, PAL.GOLD_HOARD, FLAG_BRASS);

      // Right side (+X): Slatted oak fodder crib overflowing with golden hay + wooden oat bucket
      p.woodBoxM(0.06, 0.0, -0.34, 0.66, 0.56, 0.34, PAL.OAK_DARK, 3212);
      p.carveBoxM(0.13, 0.14, -0.27, 0.59, 0.58, 0.27);
      p.boxM(0.12, 0.28, -0.28, 0.60, 0.74, 0.28, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.36, 0.74, 0.0, 0.26, 0.14, 0.24, PAL.STRAW_GOLD, FLAG_FABRIC);
      p.barrelM(0.56, 0.0, 0.34, 0.42, 0.13, PAL.OAK_LIGHT, PAL.IRON_MID);
    },
    bounds: { minX: -0.76, maxX: 0.78, minY: -0.02, maxY: 1.30, minZ: -0.54, maxZ: 0.64 },
  },

  // [175 / 24-14] 木石建材行切角石砖样板台
  {
    id: 'building_supply_chamfered_ashlar_sample_bench',
    className: 'BuildingSupplyChamferedAshlarSampleBench',
    nameZh: '木石建材行切角石砖样板台',
    nameEn: 'Masonry and Timber Supply Yard Display Bench Showcasing Chamfered Ashlar Blocks and Roof Tile Swatches',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'timber_stone_masonry_yard',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['masonry_stone_sample_table', 'ashlar_brick_display_bench'],
    voxelSize: 0.044,
    blockingRadius: 0.84,
    hasLight: false,
    sculpt(p) {
      // Heavy mortised timber masonry display bench with lower stone-slab storage rack
      for (const lx of [-0.58, 0.58]) {
        for (const lz of [-0.30, 0.30]) {
          p.woodBoxM(lx - 0.055, 0.0, lz - 0.055, lx + 0.055, 0.74, lz + 0.055, PAL.OAK_DARK, 3221);
        }
      }
      p.woodBoxM(-0.58, 0.16, -0.28, 0.58, 0.22, 0.28, PAL.OAK_MID, 3222);
      p.woodBoxM(-0.66, 0.72, -0.36, 0.66, 0.80, 0.36, PAL.OAK_LIGHT, 3223);

      // Lower shelf stacked timber beam & bluestone kerb samples
      p.stoneBoxM(-0.48, 0.22, -0.20, -0.04, 0.38, 0.20, PAL.BASALT_MID, PAL.BASALT_DARK, 3224);
      p.woodBoxM(0.06, 0.22, -0.22, 0.50, 0.36, 0.22, PAL.HEARTWOOD, 3225);

      // Top Left (-X): Stepped chamfered-corner limestone & basalt dressed ashlar sample blocks
      p.stoneBoxM(-0.56, 0.80, -0.24, -0.18, 1.08, 0.16, PAL.ASHLAR_LIGHT, PAL.ASHLAR_MID, 3226);
      p.carveBoxM(-0.24, 1.02, 0.10, -0.17, 1.09, 0.17);
      p.stoneBoxM(-0.46, 1.08, -0.18, -0.22, 1.24, 0.06, PAL.BASALT_MID, PAL.BASALT_DARK, 3227);

      // Top Center: Inclined sample rack displaying terracotta clay tiles & blue-grey slate shingles
      p.boxM(-0.08, 0.80, -0.22, 0.22, 1.04, 0.02, PAL.TERRACOTTA, FLAG_STONE);
      p.boxM(-0.06, 0.86, 0.02, 0.24, 1.12, 0.22, PAL.SLATE_TILE, FLAG_STONE);

      // Top Right (+X): Brass mason L-square, plumb bob & forged steel stone-chisel + mallet
      p.boxM(0.32, 0.80, -0.18, 0.56, 0.83, -0.12, PAL.GOLD_HOARD, FLAG_BRASS);
      p.boxM(0.32, 0.80, -0.18, 0.38, 0.83, 0.14, PAL.GOLD_HOARD, FLAG_BRASS);
      p.lineM(0.44, 0.82, 0.04, 0.56, 0.82, 0.22, 0.020, PAL.STEEL_BLADE, FLAG_STEEL);
    },
    bounds: { minX: -0.76, maxX: 0.76, minY: -0.02, maxY: 1.36, minZ: -0.48, maxZ: 0.48 },
  },

  // [176 / 24-15] 巧匠家具行带刨花木工长刨台
  {
    id: 'cabinetmaker_long_planing_bench_with_curls',
    className: 'CabinetmakerLongPlaningBenchWithCurls',
    nameZh: '巧匠家具行带刨花木工长刨台',
    nameEn: 'Master Cabinetmaker Long Joinery Planing Workbench with Leg Vise, Jack Plane and Golden Wood Shavings',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'master_cabinetmaker_joinery',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['joiner_planing_workbench', 'carpenter_shavings_bench'],
    voxelSize: 0.044,
    blockingRadius: 0.94,
    hasLight: false,
    sculpt(p) {
      // Heavy seasoned beechwood trestle legs, mortised stretchers & front leg-vise screw
      for (const lx of [-0.72, 0.72]) {
        for (const lz of [-0.28, 0.28]) {
          p.woodBoxM(lx - 0.055, 0.0, lz - 0.055, lx + 0.055, 0.78, lz + 0.055, PAL.OAK_MID, 3231);
        }
        p.woodBoxM(lx - 0.05, 0.16, -0.28, lx + 0.05, 0.24, 0.28, PAL.OAK_DARK, 3232);
      }
      p.woodBoxM(-0.72, 0.18, -0.04, 0.72, 0.25, 0.04, PAL.OAK_DARK, 3233);
      // Thick butcher-block joiner benchtop with recessed rear tool well (-Z) & front wooden vise (-X, +Z)
      p.woodBoxM(-0.84, 0.76, -0.34, 0.84, 0.85, 0.34, PAL.HEARTWOOD, 3234);
      p.carveBoxM(-0.74, 0.81, -0.30, 0.74, 0.86, -0.18);
      p.woodBoxM(-0.66, 0.32, 0.34, -0.50, 0.84, 0.42, PAL.OAK_DARK, 3235);
      p.lineM(-0.58, 0.62, 0.30, -0.58, 0.62, 0.50, 0.024, PAL.IRON_MID, FLAG_IRON);
      p.lineM(-0.58, 0.52, 0.48, -0.58, 0.72, 0.48, 0.018, PAL.OAK_LIGHT, FLAG_TIMBER);

      // Freshly planed golden heartwood plank clamped on bench + traditional wooden jack-plane with steel iron
      p.woodBoxM(-0.52, 0.85, -0.04, 0.46, 0.91, 0.20, PAL.OAK_LIGHT, 3236);
      p.woodBoxM(-0.10, 0.91, 0.02, 0.24, 1.00, 0.14, PAL.OAK_DARK, 3237);
      p.lineM(0.04, 0.93, 0.08, 0.10, 1.07, 0.08, 0.024, PAL.STEEL_EDGE, FLAG_STEEL);
      p.lineM(-0.08, 0.99, 0.08, -0.14, 1.06, 0.08, 0.020, PAL.HEARTWOOD, FLAG_TIMBER);

      // Curled golden wood-shaving spirals piled beside plane AND scattered on floor beneath bench
      for (const [cx, cy, cz] of [[0.32, 0.93, 0.08], [0.42, 0.92, 0.15], [0.54, 0.87, 0.04], [0.18, 0.03, 0.36], [0.34, 0.03, 0.28], [-0.12, 0.03, 0.38]]) {
        p.cylinderM(cx, cy - 0.02, cy + 0.04, cz, 0.055, 0.022, PAL.STRAW_GOLD, FLAG_TIMBER);
      }
    },
    bounds: { minX: -0.94, maxX: 0.94, minY: -0.02, maxY: 1.20, minZ: -0.46, maxZ: 0.58 },
  },

  // [177 / 24-16] 珍馐大酒楼多层竹蒸笼与红绸酒坛备餐柜
  {
    id: 'grand_restaurant_bamboo_steamer_and_wine_cabinet',
    className: 'GrandRestaurantBambooSteamerAndWineCabinet',
    nameZh: '珍馐大酒楼多层竹蒸笼与红绸酒坛备餐柜',
    nameEn: 'Grand Banquet Restaurant Carved Sideboard with Multi-Tier Bamboo Steamers and Crimson-Sealed Wine Jars',
    group: 'town_workshop_livelihood',
    v19Domain: 'specialized_shop_interior',
    buildingType: 'grand_banquet_restaurant',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['restaurant_steamer_wine_counter', 'banquet_wine_jar_sideboard'],
    voxelSize: 0.044,
    blockingRadius: 0.86,
    hasLight: false,
    sculpt(p) {
      // Polished walnut banquet service counter with brass corner fittings & lower wine-jar cubbies
      p.woodBoxM(-0.68, 0.0, -0.34, 0.68, 0.86, 0.34, PAL.OAK_DARK, 3241);
      p.carveBoxM(-0.60, 0.12, -0.26, -0.04, 0.72, 0.35);
      p.carveBoxM(0.04, 0.12, -0.26, 0.60, 0.72, 0.35);
      p.woodBoxM(-0.72, 0.84, -0.38, 0.72, 0.92, 0.38, PAL.OAK_MID, 3242);
      p.boxM(-0.72, 0.85, 0.35, 0.72, 0.91, 0.39, PAL.GOLD_HOARD, FLAG_BRASS);

      // Two clay-sealed vintage Huadiao wine jars wrapped in garnet-red cloth covers inside lower cubbies + 1 on top
      for (const [jx, jy, jz] of [[-0.32, 0.12, 0.02], [0.32, 0.12, 0.02], [0.38, 0.92, -0.04]]) {
        p.sphereOrEllipsoidM(jx, jy + 0.20, jz, 0.16, 0.20, 0.16, PAL.TERRACOTTA_DARK, FLAG_STONE);
        p.cylinderM(jx, jy + 0.36, jy + 0.44, jz, 0.09, 0, PAL.RUBY_GARNET, FLAG_FABRIC);
        p.boxM(jx - 0.12, jy + 0.34, jz - 0.12, jx + 0.12, jy + 0.39, jz + 0.12, PAL.RUBY_GARNET, FLAG_FABRIC);
      }

      // Three-tier stacked golden-bamboo dim-sum steamer baskets (-X on counter) + porcelain tea/soup bowls
      for (let tier = 0; tier < 3; tier++) {
        const sy = 0.92 + tier * 0.13;
        p.cylinderM(-0.28, sy, sy + 0.12, 0.02, 0.20, 0, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
        p.cylinderM(-0.28, sy + 0.10, sy + 0.13, 0.02, 0.21, 0.17, PAL.BAMBOO_AGED, FLAG_TIMBER);
      }
      p.coneOrPyramidM(-0.28, 0.02, 1.31, 0.09, 0.20, 0.04, false, PAL.BAMBOO_GOLDEN, FLAG_TIMBER);
      // Glazed cream-and-cobalt porcelain serving bowls (center)
      p.cylinderM(0.06, 0.92, 1.01, 0.10, 0.09, 0, PAL.CERAMIC_GLAZE_CREAM, FLAG_STONE);
      p.cylinderM(0.06, 0.98, 1.01, 0.10, 0.095, 0.07, PAL.MANA_COBALT_MUTED, FLAG_STONE);
    },
    bounds: { minX: -0.82, maxX: 0.82, minY: -0.02, maxY: 1.50, minZ: -0.48, maxZ: 0.48 },
  },

  // =========================================================================
  // Part B: 偏远寒村与破旧出租屋沧桑陈设 (8 款 —— 0 金边红木，纯粗木/补丁麻布/裂陶/朽木!)
  // =========================================================================

  // [178 / 24-17] 缺角补丁粗木矮桌
  {
    id: 'chipped_patched_rough_wood_low_table',
    className: 'ChippedPatchedRoughWoodLowTable',
    nameZh: '缺角补丁粗木矮桌',
    nameEn: 'Chipped-Corner Rough-Sawn Pine Low Cottage Table Patched with Scrap Plank and Stone Leg Shim',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['shabby_patched_low_table', 'broken_corner_peasant_table'],
    voxelSize: 0.042,
    blockingRadius: 0.72,
    hasLight: false,
    sculpt(p) {
      // Three rough bark-edged legs + one shortened front-right leg propped up on a flat grey river stone!
      p.woodBoxM(-0.52, 0.0, -0.32, -0.43, 0.46, -0.23, PAL.ROTTED_TIMBER, 3301);
      p.woodBoxM(0.43, 0.0, -0.32, 0.52, 0.46, -0.23, PAL.BARK_UMBER, 3302);
      p.woodBoxM(-0.52, 0.0, 0.23, -0.43, 0.46, 0.32, PAL.BARK_UMBER, 3303);
      // Shimmed short leg (+X, +Z) sitting on rough flat stone
      p.stoneBoxM(0.40, 0.0, 0.20, 0.55, 0.08, 0.35, PAL.ASHLAR_DARK, PAL.BASALT_DARK, 3304);
      p.woodBoxM(0.43, 0.08, 0.23, 0.52, 0.46, 0.32, PAL.ROTTED_TIMBER, 3305);

      // Rough uneven plank tabletop (Y = 0.45..0.52m) with plank gaps & jagged broken-off front-right corner!
      p.woodBoxM(-0.60, 0.45, -0.38, 0.60, 0.51, -0.14, PAL.MUD_RUT_BROWN, 3306);
      p.woodBoxM(-0.60, 0.445, -0.12, 0.58, 0.515, 0.12, PAL.ROTTED_TIMBER, 3307);
      p.woodBoxM(-0.60, 0.45, 0.14, 0.60, 0.51, 0.38, PAL.BARK_UMBER, 3308);
      // Carve away chipped/broken front-right corner & central split crack
      p.carveBoxM(0.38, 0.43, 0.20, 0.64, 0.55, 0.42);
      p.carveBoxM(-0.08, 0.44, -0.02, 0.12, 0.53, 0.04);

      // Nailed lighter driftwood patch board & flaked rusty iron mending strap bridging the crack + coarse clay bowl
      p.woodBoxM(-0.18, 0.51, -0.10, 0.22, 0.545, 0.10, PAL.BAMBOO_AGED, 3309);
      p.boxM(-0.24, 0.51, 0.14, 0.10, 0.535, 0.20, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      p.cylinderM(-0.34, 0.51, 0.59, -0.06, 0.09, 0.06, PAL.TERRACOTTA_DARK, FLAG_STONE);
    },
    bounds: { minX: -0.72, maxX: 0.72, minY: -0.02, maxY: 0.70, minZ: -0.50, maxZ: 0.50 },
  },

  // [179 / 24-18] 稻草麻布地铺草垫
  {
    id: 'straw_burlap_floor_sleeping_mat',
    className: 'StrawBurlapFloorSleepingMat',
    nameZh: '稻草麻布地铺草垫',
    nameEn: 'Humble Rustic Straw-Stuffed Floor Sleeping Pallet Covered with Patched Coarse Burlap and Sack Pillow',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['peasant_straw_bed_mat', 'shabby_burlap_bedroll'],
    voxelSize: 0.044,
    blockingRadius: 0.35,
    hasLight: false,
    sculpt(p) {
      // Base layer of bound dry golden-brown straw bundles with frayed wisps poking out along edges
      p.boxM(-0.92, 0.0, -0.48, 0.92, 0.08, 0.48, (wx, _wy, wz, ix, _iy, iz) => {
        const n = hash3i(ix, 3, iz, 3311);
        return n > 0.55 ? PAL.STRAW_GOLD : PAL.BAMBOO_AGED;
      }, FLAG_FABRIC);
      for (let s = -0.80; s <= 0.80; s += 0.22) {
        p.boxM(s - 0.04, 0.0, 0.48, s + 0.03, 0.045, 0.57, PAL.STRAW_GOLD, FLAG_FABRIC);
        p.boxM(s - 0.03, 0.0, -0.56, s + 0.04, 0.045, -0.48, PAL.BAMBOO_AGED, FLAG_FABRIC);
      }

      // Worn coarse burlap top coverlet + two stitched homespun patches (muted grey-brown & faded ochre)
      p.boxM(-0.84, 0.07, -0.43, 0.78, 0.12, 0.43, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.boxM(-0.18, 0.11, -0.26, 0.16, 0.135, 0.06, PAL.MUD_RUT_BROWN, FLAG_FABRIC);
      p.boxM(0.28, 0.11, 0.08, 0.56, 0.135, 0.34, PAL.LINEN_CREAM, FLAG_FABRIC);

      // Tied straw-stuffed sackcloth bolster pillow at head (-X) & crumpled rough blanket fold (+X)
      p.sphereOrEllipsoidM(-0.64, 0.16, 0.0, 0.16, 0.085, 0.32, PAL.HIDE_TAWNY, FLAG_FABRIC);
      p.boxM(0.36, 0.11, -0.40, 0.74, 0.17, 0.40, PAL.RAMMED_EARTH, FLAG_FABRIC);
    },
    bounds: { minX: -1.04, maxX: 1.04, minY: -0.02, maxY: 0.32, minZ: -0.66, maxZ: 0.66 },
  },

  // [180 / 24-19] 裂纹陶瓦泥炉灶
  {
    id: 'cracked_clay_tile_mud_hearth_stove',
    className: 'CrackedClayTileMudHearthStove',
    nameZh: '裂纹陶瓦泥炉灶',
    nameEn: 'Weathered Cracked Adobe-Mud Country Cookstove Patched with Broken Clay Tiles and Sooty Iron Pot',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['cracked_mud_cookstove', 'peasant_clay_hearth_stove'],
    voxelSize: 0.044,
    blockingRadius: 0.76,
    hasLight: true,
    lightConfig: { colorHex: 0xd96b2b, intensity: 0.54, distance: 4.2, decay: 2.0, localOffset: { x: 0.0, y: 0.24, z: 0.36 } },
    sculpt(p) {
      // Compacted mud-brick & cracked rammed-earth stove body (Y = 0.00..0.64m)
      p.boxM(-0.54, 0.0, -0.42, 0.54, 0.64, 0.42, (wx, wy, wz, ix, iy, iz) => {
        // Diagonal shrinkage crack lines scored into adobe plaster
        if (Math.abs(wx - (wy - 0.32) * 0.55 - 0.22) < 0.032 && wz > 0.30) return PAL.MUD_WET_DARK;
        if (Math.abs(wx + (wy - 0.28) * 0.45 + 0.28) < 0.030 && wz > 0.30) return PAL.MUD_WET_DARK;
        const n = hash3i(ix >> 1, iy >> 1, iz >> 1, 3321);
        return n > 0.6 ? PAL.RAMMED_EARTH : PAL.MUD_RUT_BROWN;
      }, FLAG_STONE);

      // Arched front firebox opening (+Z), soot stains above mouth & dull glowing charcoal embers inside
      p.carveBoxM(-0.18, 0.06, 0.06, 0.18, 0.36, 0.45);
      p.boxM(-0.22, 0.36, 0.38, 0.22, 0.50, 0.43, PAL.CHARCOAL_CLOTH, FLAG_STONE);
      p.boxM(-0.12, 0.07, 0.12, 0.12, 0.14, 0.30, PAL.GLOW_EMBER, FLAG_GLOW);

      // Broken curved clay roof-tile shards mortared around top rim & stubby rear clay smoke flue (-Z)
      p.boxM(-0.56, 0.60, -0.44, -0.10, 0.67, 0.44, PAL.TERRACOTTA_DARK, FLAG_STONE);
      p.boxM(0.08, 0.60, -0.44, 0.56, 0.66, 0.38, PAL.TERRACOTTA, FLAG_STONE);
      p.cylinderM(-0.34, 0.64, 1.08, -0.26, 0.12, 0.065, PAL.TERRACOTTA_DARK, FLAG_STONE);

      // Blackened soot-crusted cast-iron cauldron sunk into stove ring + mismatched warped wooden lid & dry twigs
      p.sphereOrEllipsoidM(0.10, 0.64, 0.04, 0.23, 0.16, 0.23, PAL.IRON_DARK, FLAG_IRON);
      p.woodBoxM(-0.10, 0.74, -0.16, 0.30, 0.79, 0.24, PAL.ROTTED_TIMBER, 3325);
      p.lineM(0.32, 0.03, 0.48, 0.58, 0.06, 0.36, 0.025, PAL.BARK_UMBER, FLAG_TIMBER);
    },
    bounds: { minX: -0.68, maxX: 0.68, minY: -0.02, maxY: 1.18, minZ: -0.56, maxZ: 0.60 },
  },

  // [181 / 24-20] 接屋顶漏雨的旧木盆
  {
    id: 'roof_leak_catching_old_wooden_tub',
    className: 'RoofLeakCatchingOldWoodenTub',
    nameZh: '接屋顶漏雨的旧木盆',
    nameEn: 'Weathered Stave Wooden Wash-Tub Placed on Damp Rag to Catch Dripping Roof Rainwater',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['leaky_roof_wooden_basin', 'rain_drip_catch_tub'],
    voxelSize: 0.040,
    blockingRadius: 0.48,
    hasLight: false,
    sculpt(p) {
      // Folded damp burlap floor rag absorbing splashes beneath the old wooden tub
      p.boxM(-0.42, 0.0, -0.38, 0.44, 0.035, 0.40, PAL.MUD_RUT_BROWN, FLAG_FABRIC);
      p.boxM(-0.36, 0.02, -0.34, 0.38, 0.045, 0.34, PAL.BURLAP_TAN, FLAG_FABRIC);

      // Flared weathered stave wooden wash-tub with a slipped rusty iron hoop & two chipped rim staves
      p.coneOrPyramidM(0, 0, 0.03, 0.30, 0.26, 0.33, false, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.cylinderM(0, 0.08, 0.34, 0, 0.27, 0, PAL.WATER_DARK, FLAG_STONE);
      p.cylinderM(0, 0.14, 0.19, 0, 0.31, 0.26, PAL.RUST_IRON_FLAKED, FLAG_IRON);
      // Chipped stave gap on upper rim (+X)
      p.carveBoxM(0.24, 0.27, -0.08, 0.36, 0.36, 0.08);
      //Hollow interior above water surface (Y = 0.23..0.34m) + pale concentric raindrop ripple ring on water!
      p.carveBoxM(-0.22, 0.23, -0.22, 0.22, 0.35, 0.22);
      p.cylinderM(0, 0.20, 0.23, 0, 0.25, 0, PAL.WATER_DARK, FLAG_STONE);
      p.cylinderM(0, 0.22, 0.238, 0, 0.12, 0.08, PAL.STEAM_MIST_PALE, FLAG_STONE);
      p.sphereOrEllipsoidM(0, 0.24, 0, 0.025, 0.03, 0.025, PAL.CRUSHED_ICE_WHITE, FLAG_STONE);
    },
    bounds: { minX: -0.52, maxX: 0.52, minY: -0.02, maxY: 0.44, minZ: -0.50, maxZ: 0.50 },
  },

  // [182 / 24-21] 捆麻绳断腿木凳
  {
    id: 'hemp_lashed_broken_leg_wooden_stool',
    className: 'HempLashedBrokenLegWoodenStool',
    nameZh: '捆麻绳断腿木凳',
    nameEn: 'Rickety Peasant Wooden Stool with Fractured Leg Splinted and Bound in Coarse Hemp Rope',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['rope_tied_broken_stool', 'shabby_mended_wooden_stool'],
    voxelSize: 0.038,
    blockingRadius: 0.40,
    hasLight: false,
    sculpt(p) {
      // Three intact splayed rough-hewn legs
      p.lineM(-0.22, 0.0, -0.14, -0.17, 0.42, -0.10, 0.032, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.lineM(0.22, 0.0, -0.14, 0.17, 0.42, -0.10, 0.032, PAL.BARK_UMBER, FLAG_TIMBER);
      p.lineM(-0.22, 0.0, 0.14, -0.17, 0.42, 0.10, 0.032, PAL.BARK_UMBER, FLAG_TIMBER);

      // Fourth fractured front-right leg (+X, +Z): offset splint stick + thick cross-lashed hemp rope binding!
      p.lineM(0.25, 0.0, 0.16, 0.19, 0.21, 0.12, 0.032, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.lineM(0.21, 0.20, 0.13, 0.17, 0.42, 0.10, 0.032, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.woodBoxM(0.20, 0.10, 0.09, 0.26, 0.34, 0.16, PAL.BAMBOO_AGED, 3341);
      p.cylinderM(0.21, 0.15, 0.30, 0.12, 0.062, 0, PAL.BURLAP_TAN, FLAG_FABRIC);

      // Rope cross-brace tying front & back legs together so stool doesn't collapse
      p.lineM(-0.19, 0.20, 0.12, 0.20, 0.22, 0.12, 0.020, PAL.STRAW_GOLD, FLAG_FABRIC);

      // Slightly tilted, split-plank rough wooden seat slab (Y = 0.41..0.47m)
      p.woodBoxM(-0.28, 0.41, -0.18, 0.28, 0.47, -0.01, PAL.MUD_RUT_BROWN, 3342);
      p.woodBoxM(-0.28, 0.40, 0.01, 0.27, 0.465, 0.18, PAL.ROTTED_TIMBER, 3343);
    },
    bounds: { minX: -0.38, maxX: 0.38, minY: -0.02, maxY: 0.58, minZ: -0.30, maxZ: 0.30 },
  },

  // [183 / 24-22] 挂玉米辣椒串的歪斜木架
  {
    id: 'crooked_drying_corn_and_chili_wooden_rack',
    className: 'CrookedDryingCornAndChiliWoodenRack',
    nameZh: '挂玉米辣椒串的歪斜木架',
    nameEn: 'Crooked Rough-Pole Rustic Drying Frame Hung with Braided Golden Maize Cobs and Russet Chili Strings',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['corn_and_chili_drying_rack', 'rustic_harvest_hanging_frame'],
    voxelSize: 0.044,
    blockingRadius: 0.78,
    hasLight: false,
    sculpt(p) {
      // Asymmetrically leaning unpeeled pole A-frames (-X post taller than +X post -> visibly crooked crossbar!)
      p.lineM(-0.62, 0.0, -0.26, -0.54, 1.66, -0.04, 0.040, PAL.BARK_UMBER, FLAG_TIMBER);
      p.lineM(-0.60, 0.0, 0.26, -0.54, 1.66, 0.04, 0.040, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.lineM(0.60, 0.0, -0.24, 0.54, 1.48, -0.04, 0.040, PAL.ROTTED_TIMBER, FLAG_TIMBER);
      p.lineM(0.62, 0.0, 0.24, 0.54, 1.48, 0.04, 0.040, PAL.BARK_UMBER, FLAG_TIMBER);
      // Slanted top ridge pole lashed with hemp twine knots
      p.lineM(-0.66, 1.64, 0.0, 0.66, 1.46, 0.0, 0.038, PAL.MUD_RUT_BROWN, FLAG_TIMBER);
      p.sphereOrEllipsoidM(-0.54, 1.63, 0.0, 0.065, 0.065, 0.065, PAL.BURLAP_TAN, FLAG_FABRIC);
      p.sphereOrEllipsoidM(0.54, 1.47, 0.0, 0.065, 0.065, 0.065, PAL.BURLAP_TAN, FLAG_FABRIC);

      // Alternating hanging strings of golden dried corn cobs & earthy russet-red dried chili peppers
      const garlands = [
        { x: -0.36, yTop: 1.60, isCorn: true, len: 0.82 },
        { x: -0.14, yTop: 1.57, isCorn: false, len: 0.88 },
        { x: 0.08, yTop: 1.54, isCorn: true, len: 0.78 },
        { x: 0.30, yTop: 1.51, isCorn: false, len: 0.84 },
      ];
      for (const g of garlands) {
        p.lineM(g.x, g.yTop, 0.0, g.x, g.yTop - g.len, 0.0, 0.018, PAL.STRAW_GOLD, FLAG_FABRIC);
        const clusters = 5;
        for (let c = 0; c < clusters; c++) {
          const cy = g.yTop - 0.14 - c * 0.15;
          const col = g.isCorn ? (c & 1 ? PAL.STRAW_GOLD : PAL.WOOL_MUSTARD) : (c & 1 ? PAL.CHILI_RUSSET : PAL.RUBY_GARNET);
          const rx = g.isCorn ? 0.085 : 0.075;
          p.sphereOrEllipsoidM(g.x, cy, (c & 1 ? 0.03 : -0.03), rx, 0.065, rx, col, FLAG_FABRIC);
        }
      }
    },
    bounds: { minX: -0.78, maxX: 0.78, minY: -0.02, maxY: 1.78, minZ: -0.40, maxZ: 0.40 },
  },

  // [184 / 24-23] 粗陶咸菜坛
  {
    id: 'coarse_stoneware_pickled_vegetable_jar',
    className: 'CoarseStonewarePickledVegetableJar',
    nameZh: '粗陶咸菜坛',
    nameEn: 'Unglazed Coarse Brown-Stoneware Water-Seal Pickled Vegetable Crock Weighted with River Cobble',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['rustic_pickle_crock_jar', 'stoneware_kimchi_pickle_vat'],
    voxelSize: 0.038,
    blockingRadius: 0.46,
    hasLight: false,
    sculpt(p) {
      // Main squat bulging coarse earthenware pickle crock (-X = -0.08) resting on flat slate slab
      p.stoneBoxM(-0.34, 0.0, -0.28, 0.34, 0.05, 0.28, PAL.SLATE_DARK, PAL.BASALT_DARK, 3361);
      p.sphereOrEllipsoidM(-0.06, 0.30, 0.0, 0.24, 0.26, 0.24, PAL.TERRACOTTA_DARK, FLAG_STONE);
      p.cylinderM(-0.06, 0.05, 0.16, 0.0, 0.17, 0, PAL.BARK_UMBER, FLAG_STONE);
      // Signature wide water-seal moat rim collar + inverted clay dome bowl cap + grey river-stone weight on top!
      p.cylinderM(-0.06, 0.50, 0.58, 0.0, 0.17, 0.11, PAL.TERRACOTTA, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.06, 0.58, 0.0, 0.11, 0.075, 0.11, PAL.TERRACOTTA_LIGHT, FLAG_STONE);
      p.sphereOrEllipsoidM(-0.06, 0.66, 0.0, 0.075, 0.05, 0.06, PAL.ASHLAR_MID, FLAG_STONE);

      // Companion small coarse salt/garlic clay jar (+X = +0.22) tied with hemp string & cloth cover
      p.sphereOrEllipsoidM(0.21, 0.17, 0.06, 0.11, 0.13, 0.11, PAL.MUD_RUT_BROWN, FLAG_STONE);
      p.cylinderM(0.21, 0.27, 0.33, 0.06, 0.085, 0, PAL.BURLAP_TAN, FLAG_FABRIC);
    },
    bounds: { minX: -0.42, maxX: 0.42, minY: -0.02, maxY: 0.78, minZ: -0.38, maxZ: 0.38 },
  },

  // [185 / 24-24] 补丁麻布门帘
  {
    id: 'patched_burlap_doorway_curtain',
    className: 'PatchedBurlapDoorwayCurtain',
    nameZh: '补丁麻布门帘',
    nameEn: 'Weathered Timber Doorframe Hanging Split Two-Panel Frayed Burlap Draft Curtain with Stitched Patches',
    group: 'town_workshop_livelihood',
    v19Domain: 'rustic_shabby_interior',
    buildingType: 'rustic_hamlet_cottage',
    isV19Expansion: true,
    isV19SpecializedOrShabby24: true,
    isIndoorRentalProp: true,
    aliases: ['shabby_burlap_door_drape', 'patched_sackcloth_curtain'],
    voxelSize: 0.044,
    blockingRadius: 0.32,
    hasLight: false,
    sculpt(p) {
      // Rough-hewn cottage doorway jamb posts & barked cross-lintel pole
      p.woodBoxM(-0.56, 0.0, -0.08, -0.46, 1.94, 0.08, PAL.ROTTED_TIMBER, 3371);
      p.woodBoxM(0.46, 0.0, -0.08, 0.56, 1.94, 0.08, PAL.ROTTED_TIMBER, 3372);
      p.lineM(-0.62, 1.90, 0.0, 0.62, 1.88, 0.0, 0.042, PAL.BARK_UMBER, FLAG_TIMBER);

      // Left & Right split hanging coarse burlap curtain panels (Y = 0.16..1.86m) with vertical wave folds & center gap
      for (const [side, x0, x1] of [[-1, -0.44, -0.03], [1, 0.03, 0.44]]) {
        p.boxM(x0, 0.18, -0.04, x1, 1.86, 0.04, (wx, wy, _wz, ix, iy) => {
          if (wy < 0.24 && ((ix + iy) % 3 === 0)) return 0; // frayed bottom threads
          const fold = Math.sin(wx * 18.0) > 0.2 ? 1.05 : 0.94;
          return shadeHex(side < 0 ? PAL.BURLAP_TAN : PAL.RAMMED_EARTH, fold);
        }, FLAG_FABRIC);
      }
      // Contrasting homespun fabric patches stitched onto worn curtain holes
      p.boxM(-0.34, 0.92, -0.05, -0.14, 1.18, 0.05, PAL.LINEN_CREAM, FLAG_FABRIC);
      p.boxM(0.12, 0.52, -0.05, 0.36, 0.78, 0.05, PAL.MUD_RUT_BROWN, FLAG_FABRIC);
      p.boxM(0.16, 1.36, -0.05, 0.34, 1.56, 0.05, PAL.OCHRE_CLOTH, FLAG_FABRIC);
    },
    bounds: { minX: -0.70, maxX: 0.70, minY: -0.02, maxY: 2.04, minZ: -0.22, maxZ: 0.22 },
  },
];

/* ============================================================================
 * 4. Template Compilation, Caching & Polymorphic Registration
 * ========================================================================== */

export const WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE = new Map();
export const MAX_WORLD_OUTSKIRTS_PROP_TEMPLATE_LRU = 96;
export const WORLD_AND_OUTSKIRTS_PROP_BY_ID = Object.create(null);
export const WORLD_AND_OUTSKIRTS_PROP_REGISTRY = new Map();

function deriveLightweightBoundsFootprint(bounds) {
  const b = bounds || { minX: -0.7, maxX: 0.7, minY: -0.44, maxY: 1.5, minZ: -0.7, maxZ: 0.7 };
  const minX = Number.isFinite(b.minX) ? b.minX : -0.7;
  const maxX = Number.isFinite(b.maxX) ? b.maxX : 0.7;
  const maxY = Number.isFinite(b.maxY) ? b.maxY : 1.5;
  const minZ = Number.isFinite(b.minZ) ? b.minZ : -0.7;
  const maxZ = Number.isFinite(b.maxZ) ? b.maxZ : 0.7;
  return {
    width: Number(Math.max(0.2, maxX - minX).toFixed(3)),
    height: Number(Math.max(0.4, maxY).toFixed(3)),
    depth: Number(Math.max(0.2, maxZ - minZ).toFixed(3)),
  };
}

function touchWorldOutskirtsPropLru(id, tpl) {
  if (WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.has(id)) {
    WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.delete(id);
  }
  WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.set(id, tpl);
  SET_PIECE_GEOMETRY_CACHE.set(id, tpl);
  while (WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.size > MAX_WORLD_OUTSKIRTS_PROP_TEMPLATE_LRU) {
    const oldestKey = WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.keys().next().value;
    if (oldestKey === undefined) break;
    WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.delete(oldestKey);
    SET_PIECE_GEOMETRY_CACHE.delete(oldestKey);
  }
}

function compileWorldOutskirtsPropTemplate(def) {
  let tpl = WORLD_OUTSKIRTS_PROP_TEMPLATE_CACHE.get(def.id);
  if (tpl) {
    touchWorldOutskirtsPropLru(def.id, tpl);
    return tpl;
  }

  const painter = new WorldPropPainter(def.bounds, def.voxelSize);
  def.sculpt(painter);

  const origin = {
    x: painter.minX,
    y: painter.minY,
    z: painter.minZ,
  };
  const meshed = buildGreedyVoxelGeometry(painter.volume, painter.voxelSize, origin);
  const tierSlices = sliceGreedyGeometryIntoPropTiers(meshed.geometry, painter);
  if (meshed.geometry) {
    meshed.geometry.dispose();
  }

  let emissiveGeometry = null;
  if (meshed.emissiveGeometry && meshed.emissiveGeometry.getAttribute('position')?.count > 0) {
    emissiveGeometry = meshed.emissiveGeometry;
    emissiveGeometry.computeBoundingBox();
    emissiveGeometry.computeBoundingSphere();
  } else if (meshed.emissiveGeometry) {
    meshed.emissiveGeometry.dispose();
  }

  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const sl of tierSlices) {
    const bb = sl.geometry.boundingBox;
    if (bb) {
      if (bb.min.x < minX) minX = bb.min.x;
      if (bb.max.x > maxX) maxX = bb.max.x;
      if (bb.min.y < minY) minY = bb.min.y;
      if (bb.max.y > maxY) maxY = bb.max.y;
      if (bb.min.z < minZ) minZ = bb.min.z;
      if (bb.max.z > maxZ) maxZ = bb.max.z;
    }
  }

  const primarySlice = tierSlices.reduce(
    (best, cur) => (!best || cur.quadCount > best.quadCount ? cur : best),
    null
  );

  tpl = {
    id: def.id,
    className: def.className,
    solidName: `${def.id}_solid`,
    emissiveName: `${def.id}_emissive`,
    groupName: `WorldProp_${def.id}`,
    solidGeometry: primarySlice ? primarySlice.geometry : null,
    tierSlices,
    emissiveGeometry,
    hasSolid: tierSlices.length > 0,
    hasEmissive: Boolean(emissiveGeometry),
    stats: meshed.stats,
    baseYOffsetM: Number((Number.isFinite(minY) ? minY : -0.44).toFixed(3)),
    boundsMinY: Number.isFinite(minY) ? minY : -0.44,
    boundsMaxY: Number.isFinite(maxY) ? maxY : 1.5,
    dimensions: {
      width: Number((Number.isFinite(maxX - minX) ? maxX - minX : 1.4).toFixed(3)),
      height: Number((Number.isFinite(maxY) ? Math.max(0.4, maxY) : 1.5).toFixed(3)),
      depth: Number((Number.isFinite(maxZ - minZ) ? maxZ - minZ : 1.4).toFixed(3)),
    },
  };

  touchWorldOutskirtsPropLru(def.id, tpl);
  const regArch = WORLD_AND_OUTSKIRTS_PROP_BY_ID[def.id];
  if (regArch) {
    regArch.footprint = { ...tpl.dimensions };
    regArch.materialTiers = tpl.tierSlices.map((s) => s.tierKey);
  }
  return tpl;
}

export class WorldOutskirtsPropArchetype extends PolymorphicEntityBase {
  constructor(def) {
    super({
      id: def.id,
      name: def.nameZh,
      nameEn: def.nameEn,
      tags: ['world_prop', 'outskirts_prop', def.group],
      icon: 'icon_compass',
      lore: `${def.nameZh} (${def.nameEn})`,
    });
    this.propType = def.id;
    this.propId = def.id;
    this.className = def.className;
    this.nameZh = def.nameZh;
    this.group = def.group;
    this.category = def.group;
    this.voxelSize = def.voxelSize;
    this.plinthDepthM = 0.48;
    this.blockingRadius = def.blockingRadius;
    this.hasLight = Boolean(def.hasLight);
    this.lightConfig = def.lightConfig || null;
    this.aliases = Array.isArray(def.aliases) ? [...def.aliases] : [];
    this.v19Domain = def.v19Domain || null;
    this.buildingType = def.buildingType || null;
    this.isV19Expansion = Boolean(def.isV19Expansion);
    this.isV19SpecializedOrShabby24 = Boolean(def.isV19SpecializedOrShabby24);
    this.isIndoorRentalProp = Boolean(def.isIndoorRentalProp);
    this.footprint = deriveLightweightBoundsFootprint(def.bounds);
    this.materialTiers = ['coarse_ceramic_stone', 'weathered_oak_timber'];
    this._def = def;
  }

  getTemplate() {
    const tpl = compileWorldOutskirtsPropTemplate(this._def);
    this.footprint = { ...tpl.dimensions };
    this.materialTiers = tpl.tierSlices.map((s) => s.tierKey);
    return tpl;
  }

  build(options = {}) {
    return buildWorldPropArchetype3D(this.id, options);
  }

  buildMeshGroup(materials = null) {
    return buildWorldPropArchetype3D(this.id, { materials });
  }

  spawn(worldPos = { x: 0, y: 0, z: 0 }, yaw = 0, materials = null) {
    return buildWorldPropArchetype3D(this.id, { worldPos, yaw, materials });
  }
}

const _builtArchetypeList = RAW_WORLD_OUTSKIRTS_ARCHETYPE_DEFS.map((def) => {
  const arch = new WorldOutskirtsPropArchetype(def);
  const allKeys = [
    arch.id,
    arch.className,
    arch.nameZh,
    `prop_${arch.id}`,
    ...arch.aliases,
  ];
  for (const key of allKeys) {
    WORLD_AND_OUTSKIRTS_PROP_BY_ID[key] = arch;
    WORLD_AND_OUTSKIRTS_PROP_REGISTRY.set(key, arch);
  }
  // Also bridge into SET_PIECE_BY_ID & GLOBAL_CONTENT_REGISTRY so SetPieceInstancer3D.spawnSetPiece works seamlessly!
  SET_PIECE_BY_ID[arch.id] = arch;
  SET_PIECE_BY_ID[`prop_${arch.id}`] = arch;
  SET_PIECE_BY_ID[arch.className] = arch;
  for (const al of arch.aliases) {
    SET_PIECE_BY_ID[al] = arch;
  }
  GLOBAL_CONTENT_REGISTRY.registerSetPiece(arch);
  return arch;
});

// Attach non-enumerable lookup conveniences on the full 60-element (36 V16 + 24 V17) WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES Array
Object.defineProperty(_builtArchetypeList, 'byId', {
  value: WORLD_AND_OUTSKIRTS_PROP_BY_ID,
  enumerable: false,
});
Object.defineProperty(_builtArchetypeList, 'get', {
  value: (key) => WORLD_AND_OUTSKIRTS_PROP_REGISTRY.get(String(key || '').trim()) || null,
  enumerable: false,
});

export const WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES = Object.freeze(_builtArchetypeList);
export const V17_WORKSHOP_SIEGE_ECOLOGY_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => Boolean(a._def?.isV17Expansion))
);
export const V18_ISEKAI_AND_DUNGEON_MESHI_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => Boolean(a._def?.isV18Expansion))
);
export const V19_SHABBY_STOREFRONT_HARBOR_RENTAL_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => Boolean(a._def?.isV19Expansion))
);
export const V19_SHABBY_CLUTTER_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'shabby_street_clutter')
);
export const V19_STOREFRONT_WORKSHOP_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'physical_storefront_workshop')
);
export const V19_HARBOR_VOYAGE_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'harbor_wharf_voyage')
);
export const V19_COZY_RENTAL_PET_PROP_ARCHETYPES = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'cozy_rental_pet_home')
);
export const V19_SPECIALIZED_AND_SHABBY_PROPS_24 = Object.freeze(
  _builtArchetypeList.filter((a) => Boolean(a.isV19SpecializedOrShabby24))
);
export const V19_SPECIALIZED_SHOP_INTERIOR_PROPS_16 = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'specialized_shop_interior')
);
export const V19_SHABBY_HAMLET_INTERIOR_PROPS_8 = Object.freeze(
  _builtArchetypeList.filter((a) => a.v19Domain === 'rustic_shabby_interior')
);
export const ALL_SIXTY_WORLD_PROP_ARCHETYPES = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES;
export const ALL_NINETY_TWO_WORLD_PROP_ARCHETYPES = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES;
export const ALL_ONE_HUNDRED_TWENTY_WORLD_PROP_ARCHETYPES = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES;
export const ALL_ONE_HUNDRED_FORTY_FOUR_WORLD_PROP_ARCHETYPES = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES;

/**
 * Returns all 185 canonical micro-voxel 3D prop IDs (41 SET_PIECE_LIBRARY + 144 WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES).
 */
export function listAllMicroVoxelPropIds() {
  const ids = [];
  for (let i = 0; i < SET_PIECE_LIBRARY.length; i++) ids.push(SET_PIECE_LIBRARY[i].id);
  for (let i = 0; i < WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES.length; i++) {
    ids.push(WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES[i].id);
  }
  return ids;
}

/**
 * Builds a pre-arranged cozy leased-room & companion-pet interior prop ensemble THREE.Group
 * suitable for immediate placement inside rented cottages, upstairs shop quarters, or hearth corners.
 */
export function buildCozyRentalInteriorPropSet3D(options = {}) {
  const root = new THREE.Group();
  root.name = 'CozyRentalAndPetInteriorPropSet3D';
  const layout = [
    { id: 'handwoven_geometric_wool_warm_rug', x: 0.0, y: 0.0, z: 0.0, yaw: 0.0 },
    { id: 'heirloom_oak_curved_rocking_chair', x: -0.78, y: 0.0, z: -0.28, yaw: 0.38 },
    { id: 'bedside_warm_glow_brass_candlestick', x: -1.42, y: 0.0, z: -0.44, yaw: 0.08 },
    { id: 'fireplace_brass_split_firewood_holder', x: 1.26, y: 0.0, z: -0.52, yaw: -0.24 },
    { id: 'cushioned_wicker_pet_dog_bed', x: 0.64, y: 0.0, z: 0.42, yaw: -0.32 },
    { id: 'two_tier_cat_tree_and_ceramic_twin_bowls', x: -1.46, y: 0.0, z: 0.68, yaw: 0.22 },
    { id: 'dried_herb_bouquet_kitchen_ceiling_beam', x: 0.0, y: 0.0, z: -0.82, yaw: 0.0 },
  ];
  for (const item of layout) {
    const node = buildWorldPropArchetype3D(item.id, {
      worldPos: { x: item.x, y: item.y, z: item.z },
      yaw: item.yaw,
      materials: options.materials || null,
      disablePointLights: options.disablePointLights,
    });
    root.add(node);
  }
  return root;
}

/**
 * Builds a pre-arranged remote rustic hamlet / shabby cottage interior furniture ensemble THREE.Group
 * (strictly 0 gold-trimmed mahogany — rough patched low table, straw sleeping mat, cracked mud stove,
 * leaky-roof catch tub, hemp-lashed broken-leg stool, crooked corn-and-chili rack, pickle crock & burlap curtain).
 */
export function buildShabbyRusticHamletInteriorPropSet3D(options = {}) {
  const root = new THREE.Group();
  root.name = 'ShabbyRusticHamletInteriorPropSet3D';
  const layout = [
    { id: 'straw_burlap_floor_sleeping_mat', x: -1.15, y: 0.0, z: -0.55, yaw: 0.04 },
    { id: 'chipped_patched_rough_wood_low_table', x: 0.10, y: 0.0, z: 0.10, yaw: -0.08 },
    { id: 'hemp_lashed_broken_leg_wooden_stool', x: 0.12, y: 0.0, z: 0.78, yaw: 0.26 },
    { id: 'cracked_clay_tile_mud_hearth_stove', x: 1.35, y: 0.0, z: -0.58, yaw: -0.15 },
    { id: 'coarse_stoneware_pickled_vegetable_jar', x: 1.48, y: 0.0, z: 0.36, yaw: 0.42 },
    { id: 'roof_leak_catching_old_wooden_tub', x: -0.58, y: 0.0, z: 0.56, yaw: 0.18 },
    { id: 'crooked_drying_corn_and_chili_wooden_rack', x: -1.36, y: 0.0, z: 0.62, yaw: 0.34 },
    { id: 'patched_burlap_doorway_curtain', x: 0.0, y: 0.0, z: 1.45, yaw: 0.0 },
  ];
  for (const item of layout) {
    const node = buildWorldPropArchetype3D(item.id, {
      worldPos: { x: item.x, y: item.y, z: item.z },
      yaw: item.yaw,
      materials: options.materials || null,
      disablePointLights: options.disablePointLights,
    });
    root.add(node);
  }
  return root;
}

/**
 * Builds the signature 3D micro-voxel interior landmark prop ensemble for any of the
 * specialized urban/kingdom buildings or rustic hamlet dwellings.
 */
export function buildSpecializedBuildingInteriorPropSet3D(buildingType = 'royal_auction_house', options = {}) {
  const key = String(buildingType || '').toLowerCase().trim();
  if (key.includes('shabby') || key.includes('hamlet') || key.includes('poor') || key.includes('cottage')) {
    return buildShabbyRusticHamletInteriorPropSet3D(options);
  }
  const matched = V19_SPECIALIZED_SHOP_INTERIOR_PROPS_16.filter(
    (a) => a.buildingType === key || (a.buildingType && a.buildingType.includes(key))
  );
  const picks = matched.length > 0 ? matched : [V19_SPECIALIZED_SHOP_INTERIOR_PROPS_16[0]];
  const root = new THREE.Group();
  root.name = `SpecializedBuildingInteriorProps_${key || 'default'}`;
  for (let i = 0; i < picks.length; i++) {
    const xOff = (i - (picks.length - 1) * 0.5) * 1.65;
    const node = buildWorldPropArchetype3D(picks[i].id, {
      worldPos: { x: xOff, y: 0.0, z: 0.0 },
      yaw: 0.0,
      materials: options.materials || null,
      disablePointLights: options.disablePointLights,
    });
    root.add(node);
  }
  return root;
}

/**
 * Builds a ready-to-render 3D THREE.Group for any of the 36 expanded world/outskirts/enclave
 * prop archetypes (with automatic fallback to existing SET_PIECE_BY_ID props).
 *
 * @param {string} propType Prop archetype id, alias, or explicit className
 * @param {object} [options]
 * @returns {THREE.Group}
 */
export function buildWorldPropArchetype3D(propType, options = {}) {
  const rawKey = String(propType || '').trim();
  const normalizedKey = rawKey.replace(/\s+/g, '');
  const arch =
    WORLD_AND_OUTSKIRTS_PROP_REGISTRY.get(rawKey) ||
    WORLD_AND_OUTSKIRTS_PROP_REGISTRY.get(normalizedKey) ||
    null;

  if (!arch) {
    if (SET_PIECE_BY_ID[rawKey] || SET_PIECE_BY_ID[normalizedKey]) {
      const targetId = SET_PIECE_BY_ID[rawKey] ? rawKey : normalizedKey;
      const g = SetPieceInstancer3D.spawnSetPiece(
        targetId,
        options.worldPos || options.position || null,
        options.yaw || 0,
        options.materials || null
      );
      if (options.scale && Number.isFinite(options.scale)) {
        g.scale.setScalar(options.scale);
      }
      return g;
    }
    throw new Error(`[buildWorldPropArchetype3D] Unknown world prop archetype: "${propType}"`);
  }

  const tpl = arch.getTemplate();
  const sharedMats = getSharedPropMaterials();
  const customMats = options.materials || null;
  const tierMaterials =
    customMats && Array.isArray(customMats.tierMaterials) && customMats.tierMaterials.length === PROP_PBR_MATERIAL_SPECS.length
      ? customMats.tierMaterials
      : sharedMats.tierMaterials;
  const emissiveMat = customMats?.emissiveMaterial || sharedMats.emissiveMaterial;
  const disablePointLights = Boolean(options.disablePointLights ?? customMats?.disablePointLights ?? false);

  const group = new THREE.Group();
  group.name = tpl.groupName;

  const pos = options.worldPos || options.position || null;
  if (pos) {
    if (Array.isArray(pos)) {
      group.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
    } else {
      group.position.set(pos.x || 0, pos.y || 0, pos.z || 0);
    }
  }
  if (options.yaw) {
    group.rotation.y = Number(options.yaw) || 0;
  }
  if (options.scale && Number.isFinite(options.scale)) {
    group.scale.setScalar(Number(options.scale));
  }

  for (let i = 0; i < tpl.tierSlices.length; i++) {
    const sl = tpl.tierSlices[i];
    const mesh = new THREE.Mesh(sl.geometry, tierMaterials[sl.tierIndex] || sharedMats.pbrMaterial);
    mesh.name = i === 0 ? tpl.solidName : `${arch.id}_${sl.tierKey}_solid`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.sharedCachedGeometry = true;
    mesh.userData.materialTier = sl.tierKey;
    group.add(mesh);
  }

  if (tpl.hasEmissive && tpl.emissiveGeometry) {
    const emMesh = new THREE.Mesh(tpl.emissiveGeometry, emissiveMat);
    emMesh.name = tpl.emissiveName;
    emMesh.userData.sharedCachedGeometry = true;
    group.add(emMesh);
  }

  if (arch.hasLight && arch.lightConfig && !disablePointLights) {
    const lc = arch.lightConfig;
    const pt = new THREE.PointLight(lc.colorHex, lc.intensity, lc.distance, lc.decay ?? 2.0);
    pt.name = `${arch.id}_glow_light`;
    pt.castShadow = false;
    const off = lc.localOffset || { x: 0, y: 1.4, z: 0 };
    pt.position.set(off.x || 0, off.y || 0, off.z || 0);
    Object.defineProperty(pt.userData, '_govBaseIntensity', {
      get() {
        return null;
      },
      set() {},
      configurable: true,
      enumerable: false,
    });
    group.add(pt);
    group.userData.pointLight = pt;
  }

  group.userData.propType = arch.id;
  group.userData.setPieceId = arch.id;
  group.userData.className = arch.className;
  group.userData.category = arch.group;
  group.userData.blockingRadius = arch.blockingRadius;
  group.userData.baseYOffsetM = tpl.baseYOffsetM;
  group.userData.boundsMinY = tpl.boundsMinY;
  group.userData.boundsMaxY = tpl.boundsMaxY;
  group.userData.footprint = { ...tpl.dimensions };
  group.userData.materialTiers = arch.materialTiers;

  return group;
}

/* ============================================================================
 * 5. Causal Continental Outskirts, Territory Belt, Neutral Enclave & Highway
 *    Chokepoint Placement Solver: buildOutskirtsAndEnclavePropsForMacroWorld
 * ========================================================================== */

function sampleMacroHeightSafe(macroGraph, wx, wz) {
  if (macroGraph && typeof macroGraph.getSurfaceElevation === 'function') {
    return macroGraph.getSurfaceElevation(wx, wz);
  }
  if (macroGraph && typeof macroGraph.sampleMacro === 'function') {
    const s = macroGraph.sampleMacro(wx, wz);
    return s.walkableY ?? s.height ?? 6.0;
  }
  if (macroGraph && typeof macroGraph.getHeightAt === 'function') {
    return macroGraph.getHeightAt(wx, wz);
  }
  return 6.0;
}

function validateOutskirtsPropCandidate(macroGraph, wx, wz, propType, placedList, minSpacingM = 6.5) {
  const arch = WORLD_AND_OUTSKIRTS_PROP_REGISTRY.get(propType);
  if (!arch) return null;
  const blockR = arch.blockingRadius || 1.0;
  const halfBound = Math.max(400, Number(macroGraph?.halfSize ?? 1408) - 40);
  if (Math.abs(wx) > halfBound || Math.abs(wz) > halfBound) return null;

  // Protect Sunny Riverbend Homestead (-24.5, 14.5)
  if (wx >= -35.5 && wx <= -12.5 && wz >= 4.5 && wz <= 24.5) return null;

  // 1. Strict 0-road-center & 0-bridge check across all 54 roads
  let clearanceFromRoadEdgeM = 99.0;
  if (macroGraph && typeof macroGraph.queryRoadAt === 'function') {
    const rq = macroGraph.queryRoadAt(wx, wz);
    if (rq) {
      if (rq.onRoad || rq.isBridge) return null;
      const fullW = Number(rq.fullWidth || rq.width || 0);
      if (fullW > 0 && typeof rq.distanceToCenterM === 'number') {
        clearanceFromRoadEdgeM = rq.distanceToCenterM - fullW * 0.5;
        if (clearanceFromRoadEdgeM < blockR * 0.65 + 0.55) return null;
      }
    }
    const rimR = Math.max(0.55, blockR * 0.72);
    for (const [ox, oz] of [[rimR, 0], [-rimR, 0], [0, rimR], [0, -rimR]]) {
      const rqRim = macroGraph.queryRoadAt(wx + ox, wz + oz);
      if (rqRim && (rqRim.onRoad || rqRim.isBridge)) return null;
    }
  }

  // 2. Strict 0-water & 0-lava check
  const seaLvl = Number(macroGraph?.seaLevel ?? 3.8);
  if (macroGraph && typeof macroGraph.sampleMacro === 'function') {
    const s = macroGraph.sampleMacro(wx, wz);
    if (s.isWater || s.isOcean || s.isLake || s.isRiver || s.isWaterfall || s.isLava) return null;
    if ((s.riverFactor ?? 0) > 0.32 || (s.roadFactor ?? 0) > 0.40) return null;
    if ((s.cliffiness ?? 0) > 0.58) return null;
    if (s.macroZone === 'ocean_coast' && s.height <= seaLvl + 0.22) return null;
  } else if (macroGraph && typeof macroGraph.getMacroLandformDetailAt === 'function') {
    const det = macroGraph.getMacroLandformDetailAt(wx, wz);
    if (det.isWater || det.isOcean || det.isLake || det.isRiver || det.isWaterfall || det.isLava) return null;
    if ((det.cliffiness ?? 0) > 0.58 || (det.slope ?? 0) > 0.62) return null;
  }

  // 3. Multi-corner ground relief guard (prevents overhang placement; -0.44m plinth absorbs up to 0.88m local relief)
  const centerY = sampleMacroHeightSafe(macroGraph, wx, wz);
  let minY = centerY;
  let maxY = centerY;
  const probeR = Math.max(0.50, blockR * 0.6);
  for (const [ox, oz] of [[probeR, 0], [-probeR, 0], [0, probeR], [0, -probeR]]) {
    const cy = sampleMacroHeightSafe(macroGraph, wx + ox, wz + oz);
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  }
  if (maxY - minY > 0.86) return null;

  // 4. Spacing guard
  const minSq = minSpacingM * minSpacingM;
  for (let i = 0; i < placedList.length; i++) {
    const dx = wx - placedList[i].x;
    const dz = wz - placedList[i].z;
    if (dx * dx + dz * dz < minSq) return null;
  }

  return {
    x: Number(wx.toFixed(3)),
    y: Number(centerY.toFixed(3)),
    z: Number(wz.toFixed(3)),
    groundElevationM: Number(centerY.toFixed(3)),
    slopeSpanM: Number((maxY - minY).toFixed(3)),
    clearanceFromRoadEdgeM: Number(Math.min(99, clearanceFromRoadEdgeM).toFixed(3)),
    blockingRadius: blockR,
  };
}

/**
 * Generates causally sited open-world, settlement-outskirts territory extension,
 * neutral-enclave courtyard, and highway-chokepoint prop placements across MacroWorldGraph,
 * ensuring all 36 expanded archetypes are represented cleanly with 0 road obstruction & 0 water overlap.
 */
export function buildOutskirtsAndEnclavePropsForMacroWorld(macroGraph, options = {}) {
  if (!macroGraph) {
    const empty = [];
    return Object.assign(empty, {
      placements: empty,
      byCategory: { territory_boundary: [], town_workshop_livelihood: [], enclave_camp_battlefield: [] },
      countsByPropType: {},
      stats: { total: 0, distinctPropTypes: 0 },
    });
  }

  const minSpacingM = Math.max(4.5, Number(options.minSpacingM ?? 7.5));
  const placements = [];
  const byCategory = {
    territory_boundary: [],
    town_workshop_livelihood: [],
    enclave_camp_battlefield: [],
  };
  const countsByPropType = Object.create(null);

  const tryCommit = (propType, wx, wz, yaw, meta = {}) => {
    const valid = validateOutskirtsPropCandidate(macroGraph, wx, wz, propType, placements, minSpacingM);
    if (!valid) return false;
    const arch = WORLD_AND_OUTSKIRTS_PROP_REGISTRY.get(propType);
    const idx = placements.length + 1;
    const rec = {
      id: `outskirts_prop_${String(idx).padStart(3, '0')}_${arch.id}`,
      propType: arch.id,
      typeId: arch.id,
      propId: arch.id,
      propClass: arch.className,
      category: arch.group,
      zoneRole: meta.zoneRole || 'settlement_outskirts',
      factionTag: meta.factionTag || 'kingdom_civil',
      settlementId: meta.settlementId || null,
      x: valid.x,
      y: valid.y,
      z: valid.z,
      worldPos: { x: valid.x, y: valid.y, z: valid.z },
      yaw: Number((yaw || 0).toFixed(4)),
      scale: Number((meta.scale || 1.0).toFixed(3)),
      blockingRadius: valid.blockingRadius,
      groundElevationM: valid.groundElevationM,
      slopeSpanM: valid.slopeSpanM,
      clearanceFromRoadEdgeM: valid.clearanceFromRoadEdgeM,
      label: meta.label || arch.nameZh,
    };
    placements.push(rec);
    (byCategory[arch.group] || (byCategory[arch.group] = [])).push(rec);
    countsByPropType[arch.id] = (countsByPropType[arch.id] || 0) + 1;
    return true;
  };

  const settlements =
    (typeof macroGraph.getMacroSettlementPlacements === 'function'
      ? macroGraph.getMacroSettlementPlacements()
      : macroGraph.macroSettlementPlacements) || [];

  const townOutskirtsPool = [
    'wooden_two_wheel_handcart',
    'grain_sack_and_barrel_stack',
    'terracotta_amphora_wine_rack',
    'blacksmith_anvil_and_quench_trough',
    'twin_bellows_forge_and_quench_trough',
    'bakery_peel_and_golden_loaf_display',
    'tavern_bard_stage_and_lute_stand',
    'herbalist_copper_still_and_herb_cabinet',
    'library_slanted_vellum_codex_lectern',
    'clocktower_brass_pendulum_gearbox',
    'street_corner_bronze_lion_wall_fountain',
    'guild_heraldic_cast_iron_banner_bracket',
    'water_sawmill_log_chute_skid_rack',
    'armorer_weapon_and_shield_rack',
    'cobble_courtyard_winch_well',
    'town_bounty_notice_kiosk',
    'split_firewood_log_pile',
    'tanner_stretched_hide_frame',
    'woven_market_produce_baskets',
    'stone_horse_hitching_rail_with_hay',
    'street_drainage_stone_fountain_basin',
    'carpenter_sawhorse_workbench',
    'fish_and_meat_drying_timber_rack',
  ];

  // 1. Settlement Gate Outskirts & Cultural Territory Influence Belts (20 settlements)
  for (let sIdx = 0; sIdx < settlements.length; sIdx++) {
    const st = settlements[sIdx];
    const coreR = Number(st.radius || 30.0);
    const outerR = Math.max(coreR + 14.0, Number(st.blendRadius || coreR * 1.45));
    const idStr = String(st.id || st.kingdomId || '').toLowerCase();
    const isCoastal = st.z > 580 || idStr.includes('harbor') || idStr.includes('coral') || idStr.includes('seagull');
    const isDwarven = idStr.includes('copper') || idStr.includes('ironvein') || idStr.includes('mine');
    const isElven = idStr.includes('emerald') || idStr.includes('whitebirch') || idStr.includes('birch');

    const boundaryProp = isDwarven
      ? 'dwarven_rune_brazier_pillar'
      : isElven
        ? 'elven_moonstone_way_lantern'
        : isCoastal
          ? 'free_league_truce_banner_pole'
          : 'kingdom_heraldic_boundary_obelisk';

    // Territory boundary markers along outer influence ring
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + sIdx * 0.61;
      for (const rTry of [outerR + 4.0, outerR + 11.0, outerR - 4.0]) {
        const px = st.x + Math.cos(ang) * rTry;
        const pz = st.z + Math.sin(ang) * rTry;
        if (
          tryCommit(boundaryProp, px, pz, Math.atan2(px - st.x, pz - st.z), {
            zoneRole: 'territory_influence_border',
            settlementId: st.id,
            factionTag: isDwarven ? 'dwarven_hold' : isElven ? 'elven_realm' : 'royal_kingdom',
            label: `${st.nameZh || st.id}城郊疆域界标`,
          })
        ) {
          break;
        }
      }
    }

    // Livelihood & workshop clusters in the gate-apron extension belt (coreR + 5m .. outerR)
    const propQuota = coreR >= 60 ? 6 : coreR >= 36 ? 4 : 3;
    let placedNearSt = 0;
    for (let a = 0; a < 14 && placedNearSt < propQuota; a++) {
      const ang = (a / 14) * Math.PI * 2 + sIdx * 0.37;
      const rMid = coreR + 6.5 + (a % 3) * 5.5;
      const px = st.x + Math.cos(ang) * rMid;
      const pz = st.z + Math.sin(ang) * rMid;
      const pick =
        isCoastal && a % 3 === 0
          ? a % 2 === 0
            ? 'fish_and_meat_drying_timber_rack'
            : 'coastal_lobster_pot_and_anchor_pile'
          : townOutskirtsPool[(sIdx * 3 + a) % townOutskirtsPool.length];
      if (
        tryCommit(pick, px, pz, Math.atan2(st.x - px, st.z - pz) + 0.4, {
          zoneRole: 'settlement_outskirts_apron',
          settlementId: st.id,
          label: `${st.nameZh || st.id}城郊外延院落陈设`,
        })
      ) {
        placedNearSt++;
      }
    }
  }

  // 2. Neutral Faction Enclaves, Steppe Camps, Forest Druid Groves, Monasteries & Excavation Sites
  const neutralEnclaves =
    (typeof macroGraph.getNeutralEnclaves === 'function' ? macroGraph.getNeutralEnclaves() : null) || [
      { id: 'enclave_high_plateau_nomads', x: -660, z: -280, r: 26, theme: 'nomad' },
      { id: 'enclave_steppe_pasture_camp', x: -510, z: -150, r: 22, theme: 'nomad' },
      { id: 'enclave_sylvan_druid_circle', x: 860, z: 240, r: 26, theme: 'druid' },
      { id: 'enclave_mistwood_herbal_haven', x: 680, z: -90, r: 22, theme: 'apothecary' },
      { id: 'enclave_skyglass_monastery', x: -560, z: -380, r: 24, theme: 'monastic' },
      { id: 'enclave_frostspine_hermitage', x: 185, z: -870, r: 24, theme: 'monastic' },
      { id: 'enclave_alluvial_aqueduct_dig', x: 430, z: 195, r: 24, theme: 'archaeology' },
      { id: 'enclave_south_bay_fishers', x: -65, z: 720, r: 22, theme: 'coastal' },
      { id: 'enclave_east_bay_truce_market', x: 825, z: 775, r: 24, theme: 'coastal' },
    ];

  const themeLoadouts = {
    nomad: [
      'nomad_prayer_ovoo_cairn',
      'nomad_kumis_fermenting_leather_sack_frame',
      'nomad_felt_saddle_and_kumis_churn',
      'camel_and_donkey_pack_cargo_pile',
      'campfire_iron_tripod_cauldron',
    ],
    druid: [
      'druid_antler_moss_totem',
      'forest_hunter_smoked_meat_wooden_rack',
      'stream_willow_woven_fish_weir_trap',
      'beehive_straw_skep_stand',
      'herbal_hanging_drying_trellis',
    ],
    apothecary: [
      'herbalist_copper_still_and_herb_cabinet',
      'apothecary_copper_alembic_bench',
      'riverbank_gold_panning_timber_sluice',
      'herbal_hanging_drying_trellis',
      'beehive_straw_skep_stand',
    ],
    monastic: [
      'alpine_pilgrim_mani_stone_lantern_niche',
      'library_slanted_vellum_codex_lectern',
      'monastic_carved_stone_lantern',
      'monastic_bronze_gong_frame',
      'stone_wayside_offering_cairn',
    ],
    archaeology: [
      'ancient_ruin_stone_stele_rubbing_table',
      'archaeology_brass_theodolite_tripod',
      'excavated_relic_crate_and_tablet',
      'riverbank_gold_panning_timber_sluice',
      'camel_and_donkey_pack_cargo_pile',
    ],
    coastal: [
      'harbor_bamboo_lobster_pot_and_net_winch',
      'coastal_lobster_pot_and_anchor_pile',
      'stream_willow_woven_fish_weir_trap',
      'fish_and_meat_drying_timber_rack',
      'free_league_truce_banner_pole',
    ],
  };

  for (let eIdx = 0; eIdx < neutralEnclaves.length; eIdx++) {
    const enc = neutralEnclaves[eIdx];
    const cx = enc.x ?? enc.centerX ?? 0;
    const cz = enc.z ?? enc.centerZ ?? 0;
    const baseR = Number(enc.r ?? enc.radius ?? 22.0);
    const rawTheme = String(enc.theme || enc.factionType || enc.id || '').toLowerCase();
    const themeKey = rawTheme.includes('nomad')
      ? 'nomad'
      : rawTheme.includes('druid')
        ? 'druid'
        : rawTheme.includes('apoth') || rawTheme.includes('herb')
          ? 'apothecary'
          : rawTheme.includes('monas') || rawTheme.includes('hermit')
            ? 'monastic'
            : rawTheme.includes('arch') || rawTheme.includes('dig') || rawTheme.includes('ruin')
              ? 'archaeology'
              : 'coastal';
    const loadout = themeLoadouts[themeKey];

    for (let k = 0; k < loadout.length; k++) {
      const propId = loadout[k];
      let done = false;
      for (let ring = 0; ring < 5 && !done; ring++) {
        const rad = baseR * 0.45 + ring * 7.5;
        for (let step = 0; step < 8 && !done; step++) {
          const ang = ((k * 2 + step) / 8) * Math.PI * 2 + eIdx * 0.5;
          const px = cx + Math.cos(ang) * rad;
          const pz = cz + Math.sin(ang) * rad;
          if (
            tryCommit(propId, px, pz, Math.atan2(cx - px, cz - pz), {
              zoneRole: 'neutral_enclave_courtyard',
              factionTag: `neutral_${themeKey}`,
              settlementId: enc.id || null,
              label: `${enc.nameZh || enc.id}中立营地陈设`,
            })
          ) {
            done = true;
          }
        }
      }
    }
  }

  // 3. Hostile Domain Outer Approaches & Highway Chokepoints / Ancient Battlefields
  const hostileDomains =
    (typeof macroGraph.getHostileFactionDomains === 'function'
      ? macroGraph.getHostileFactionDomains()
      : macroGraph.hostileFactionDomains) || [];

  const chokepointLoadout = [
    'trebuchet_counterweight_stone_shot_pile',
    'siege_ballista_giant_bolt_crate',
    'lifting_checkpoint_toll_barrier_gate',
    'patrol_guard_halberd_and_torch_rack',
    'garrison_sand_table_tactical_desk',
    'battle_trophy_battered_shield_banner_stake',
    'frontier_beacon_copper_oil_brazier',
    'field_medical_bandage_and_salve_chest',
    'hostile_skull_iron_cresset',
    'siege_cheval_de_frise_barricade',
    'ironbound_powder_keg_pallet',
    'battlefield_broken_wagon_wheel_wreck',
  ];

  for (let dIdx = 0; dIdx < hostileDomains.length; dIdx++) {
    const hd = hostileDomains[dIdx];
    const borderR = Number(hd.radius || 125.0) + 10.0;
    for (let k = 0; k < chokepointLoadout.length; k++) {
      const propId = chokepointLoadout[k];
      let done = false;
      for (let step = 0; step < 16 && !done; step++) {
        const ang = ((k * 4 + step) / 16) * Math.PI * 2 + dIdx * 0.43;
        const px = hd.x + Math.cos(ang) * (borderR + (step % 3) * 8.0);
        const pz = hd.z + Math.sin(ang) * (borderR + (step % 3) * 8.0);
        if (
          tryCommit(propId, px, pz, Math.atan2(px - hd.x, pz - hd.z), {
            zoneRole: 'hostile_frontier_chokepoint',
            factionTag: hd.factionId || 'hostile_frontier',
            label: `${hd.nameZh || hd.id}前线缓冲带战备陈设`,
          })
        ) {
          done = true;
        }
      }
    }
  }

  // 4. Preserve exact 227 baseline placements for the original 60 V16+V17 archetypes
  const baselineLimit = Math.min(60, WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES.length);
  for (let i = 0; i < baselineLimit; i++) {
    const arch = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES[i];
    if (countsByPropType[arch.id]) continue;
    let placedFallback = false;
    for (let r = 85; r <= 780 && !placedFallback; r += 38) {
      for (let a = 0; a < 16 && !placedFallback; a++) {
        const ang = ((a + i) / 16) * Math.PI * 2;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        if (
          tryCommit(arch.id, px, pz, ang + Math.PI, {
            zoneRole: 'wayside_wilderness_outpost',
            label: arch.nameZh,
          })
        ) {
          placedFallback = true;
        }
      }
    }
  }

  // 5. V18 Causal Placements: Adventurers Guild Aprons, Roadside Relays, Arcane Sanctuaries & Labyrinth Entrances
  const v18GuildAndStreetPool = [
    'guild_reception_counter_desk',
    'guild_bounty_pinboard_arch',
    'appraisal_crystal_orb_pedestal',
    'magic_core_exchange_scale',
    'spatial_bag_merchant_rack',
    'guild_rank_trophy_cabinet',
    'wooden_barrel_tap_ale_stand',
    'mana_potion_crate_stack',
    'clockwork_automaton_repair_bench',
    'golden_orchard_fruit_basket_cart',
    'alchemy_retort_distiller_table',
  ];

  for (let sIdx = 0; sIdx < settlements.length; sIdx++) {
    const st = settlements[sIdx];
    const coreR = Number(st.radius || 30.0);
    const guildQuota = coreR >= 56 ? 3 : coreR >= 34 ? 2 : 1;
    let placedGuild = 0;
    for (let g = 0; g < 12 && placedGuild < guildQuota; g++) {
      const ang = (g / 12) * Math.PI * 2 + sIdx * 0.53 + 0.24;
      const rad = coreR + 9.5 + (g % 3) * 5.0;
      const px = st.x + Math.cos(ang) * rad;
      const pz = st.z + Math.sin(ang) * rad;
      const propId = v18GuildAndStreetPool[(sIdx * 2 + g) % v18GuildAndStreetPool.length];
      if (
        tryCommit(propId, px, pz, Math.atan2(st.x - px, st.z - pz), {
          zoneRole: 'adventurers_guild_plaza_outskirts',
          settlementId: st.id,
          factionTag: 'adventurers_guild',
          label: `${st.nameZh || st.id}公会外坪与市井陈设`,
        })
      ) {
        placedGuild++;
      }
    }
  }

  // Roadside Relay Posts & Teleport Waystone Nodes near Road Network Nodes
  const roadNodes = Array.isArray(macroGraph.roadNodes) ? macroGraph.roadNodes : [];
  const v18RelayPool = [
    'isekai_waystone_teleport_gate',
    'adventurer_camp_tent_and_pack',
    'wooden_barrel_tap_ale_stand',
    'mana_potion_crate_stack',
    'explorer_journal_lectern',
    'golden_orchard_fruit_basket_cart',
  ];
  for (let rIdx = 0; rIdx < roadNodes.length && rIdx < 18; rIdx += 2) {
    const rn = roadNodes[rIdx];
    const rx = Number(rn?.x);
    const rz = Number(rn?.z);
    if (!Number.isFinite(rx) || !Number.isFinite(rz)) continue;
    const propId = v18RelayPool[(rIdx >> 1) % v18RelayPool.length];
    for (let step = 0; step < 10; step++) {
      const ang = (step / 10) * Math.PI * 2 + rIdx * 0.41;
      const dist = 11.5 + (step % 3) * 4.5;
      if (
        tryCommit(propId, rx + Math.cos(ang) * dist, rz + Math.sin(ang) * dist, ang + Math.PI, {
          zoneRole: 'roadside_relay_waystone',
          factionTag: 'wayfarer_guild',
          label: '官道驿站与传送共鸣点陈设',
        })
      ) {
        break;
      }
    }
  }

  // Arcane Sanctuaries & Leyline Nodes around Neutral Enclaves
  const v18ArcaneSanctuaryPool = [
    'isekai_summoning_hexagram_altar',
    'holy_sword_stone_plinth',
    'crystal_leyline_cluster_spire',
    'alchemy_retort_distiller_table',
    'appraisal_crystal_orb_pedestal',
    'mandrake_earmuff_planter_box',
    'slime_gel_drying_frame',
  ];
  for (let eIdx = 0; eIdx < neutralEnclaves.length; eIdx++) {
    const enc = neutralEnclaves[eIdx];
    const cx = enc.x ?? enc.centerX ?? 0;
    const cz = enc.z ?? enc.centerZ ?? 0;
    const baseR = Number(enc.r ?? enc.radius ?? 22.0);
    for (let m = 0; m < 2; m++) {
      const propId = v18ArcaneSanctuaryPool[(eIdx * 2 + m) % v18ArcaneSanctuaryPool.length];
      let placedArc = false;
      for (let step = 0; step < 12 && !placedArc; step++) {
        const ang = (step / 12) * Math.PI * 2 + eIdx * 0.67 + m * 1.1;
        const rad = baseR + 7.0 + (step % 3) * 5.5;
        if (
          tryCommit(propId, cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad, ang + Math.PI, {
            zoneRole: 'arcane_sanctuary_enclave',
            factionTag: 'arcane_sanctuary',
            settlementId: enc.id || null,
            label: `${enc.nameZh || enc.id}魔导圣所与采集工坊陈设`,
          })
        ) {
          placedArc = true;
        }
      }
    }
  }

  // Overworld Labyrinth Entrances: Dungeon Meshi Camp, Ecology & Warning Steles
  const labyrinthEntranceAnchors = [
    { id: 'gate_mill_gorge_starter_rift', x: -16.5, z: -15.5 },
    { id: 'gate_goblin_outpost_warren', x: -108, z: -84 },
    { id: 'gate_emerald_grove_root_sanctum', x: 242, z: 44 },
    { id: 'gate_myconid_spore_catacomb', x: -66, z: 236 },
    { id: 'gate_sunken_abbey_bell_vault', x: -158, z: 118 },
    { id: 'gate_high_town_undercity', x: 186, z: -92 },
    { id: 'gate_blackwake_abyssal_siphon', x: -278, z: 146 },
    { id: 'gate_copperanvil_deep_furnace', x: -218, z: -194 },
    { id: 'gate_silverwatch_trial_keep', x: 164, z: 152 },
    { id: 'gate_frostridge_mirror_glacier', x: 176, z: -286 },
    { id: 'gate_starfall_floating_aincrad', x: 264, z: -196 },
    { id: 'gate_abyss_cinder_aincrad_citadel', x: -18, z: -306 },
  ];

  const v18LabyrinthEntrancePool = [
    'dungeon_meshi_cast_iron_hotpot',
    'monster_skewer_stone_hearth',
    'slime_gel_drying_frame',
    'mandrake_earmuff_planter_box',
    'living_armor_discarded_shell_pile',
    'mimic_warning_chain_chest',
    'subterranean_giant_glow_shroom_cluster',
    'dungeon_moss_stone_well',
    'adventurer_camp_tent_and_pack',
    'spice_and_dried_meat_hanging_rack',
    'runic_dungeon_depth_milestone',
    'sunken_house_fireplace_hearth',
    'explorer_journal_lectern',
    'subterranean_sluice_wheel_gear',
    'petrified_adventurer_statue',
    'dragon_hoard_coin_and_chalice_mound',
    'dullahan_black_iron_banner',
    'crystal_leyline_cluster_spire',
  ];

  for (let lIdx = 0; lIdx < labyrinthEntranceAnchors.length; lIdx++) {
    const gate = labyrinthEntranceAnchors[lIdx];
    let placedGate = 0;
    for (let k = 0; k < 3; k++) {
      const propId = v18LabyrinthEntrancePool[(lIdx * 2 + k) % v18LabyrinthEntrancePool.length];
      for (let step = 0; step < 14; step++) {
        const ang = ((k * 4 + step) / 14) * Math.PI * 2 + lIdx * 0.49;
        const rad = 16.5 + (step % 4) * 5.5;
        const px = gate.x + Math.cos(ang) * rad;
        const pz = gate.z + Math.sin(ang) * rad;
        if (
          tryCommit(propId, px, pz, Math.atan2(gate.x - px, gate.z - pz), {
            zoneRole: 'labyrinth_entrance_camp',
            factionTag: 'labyrinth_expedition',
            settlementId: gate.id,
            label: '迷宫入口探险露营与生态警示陈设',
          })
        ) {
          placedGate++;
          break;
        }
      }
      if (placedGate >= 3) break;
    }
  }

  // 5B. V19 Causal Placements: Harbor Wharves, Storefront Workshop Aprons & Shabby Back-Alley/Wayside Clutter
  const v19HarborPool = [
    'spiral_coiled_hemp_hawser_bollard',
    'rusted_barnacle_heavy_iron_anchor',
    'stacked_bamboo_crab_trap_pots',
    'iced_silver_fish_wooden_crate',
    'captain_brass_divider_sea_chart_table',
    'stormproof_mast_bronze_ship_bell',
    'salted_dried_fish_bamboo_aframe',
  ];
  const v19StorefrontAndShabbyPool = [
    'brass_twin_pan_scale_and_abacus',
    'peddler_shoulder_pole_pots_sandals',
    'steaming_blacksmith_quench_tub',
    'treadle_sandstone_grindstone_frame',
    'apothecary_stone_mortar_pestle_stand',
    'herbal_bamboo_winnowing_drying_trays',
    'tavern_daily_hot_soup_chalkboard_sign',
    'chipped_leaky_hooped_barrel',
    'leaning_broken_rung_ladder',
    'patched_burlap_grain_sack_pile',
    'mossy_shattered_amphora_shards',
    'broken_tilted_wooden_wheelbarrow',
    'cobwebbed_rotted_timber_crate',
    'mud_rut_plank_duckboards',
  ];

  for (let sIdx = 0; sIdx < settlements.length; sIdx++) {
    const st = settlements[sIdx];
    const coreR = Number(st.radius || 30.0);
    const idStr = String(st.id || st.kingdomId || '').toLowerCase();
    const isCoastal = st.z > 580 || idStr.includes('harbor') || idStr.includes('coral') || idStr.includes('seagull');
    const pool = isCoastal ? v19HarborPool : v19StorefrontAndShabbyPool;
    const quota = coreR >= 56 ? 2 : 1;
    let addedV19 = 0;
    for (let step = 0; step < 12 && addedV19 < quota; step++) {
      const ang = (step / 12) * Math.PI * 2 + sIdx * 0.71 + 0.39;
      const rad = coreR + 12.0 + (step % 3) * 5.0;
      const px = st.x + Math.cos(ang) * rad;
      const pz = st.z + Math.sin(ang) * rad;
      const propId = pool[(sIdx * 2 + step) % pool.length];
      if (
        tryCommit(propId, px, pz, Math.atan2(st.x - px, st.z - pz), {
          zoneRole: isCoastal ? 'harbor_wharf_apron' : 'storefront_and_backstreet_apron',
          settlementId: st.id,
          factionTag: isCoastal ? 'maritime_harbor' : 'town_commerce',
          label: isCoastal ? `${st.nameZh || st.id}海港码头船务陈设` : `${st.nameZh || st.id}街巷商铺与沧桑杂物`,
        })
      ) {
        addedV19++;
      }
    }
  }

  // 6. Guarantee 100% coverage across all outdoor world/outskirts prop archetypes (indoor rental props stay indoor-only unless requested)
  for (let i = baselineLimit; i < WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES.length; i++) {
    const arch = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES[i];
    if (arch.isIndoorRentalProp && !options.includeIndoorPropsInOutskirts) continue;
    if (countsByPropType[arch.id]) continue;
    let placedFallback = false;
    for (let r = 95; r <= 820 && !placedFallback; r += 36) {
      for (let a = 0; a < 18 && !placedFallback; a++) {
        const ang = ((a + i) / 18) * Math.PI * 2;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        if (
          tryCommit(arch.id, px, pz, ang + Math.PI, {
            zoneRole: 'labyrinth_and_guild_wayside',
            label: arch.nameZh,
          })
        ) {
          placedFallback = true;
        }
      }
    }
  }

  const stats = {
    total: placements.length,
    baselinePreservedCount: Math.min(227, placements.length),
    v18AddedPlacementsCount: Math.max(0, placements.length - 227),
    distinctPropTypes: Object.keys(countsByPropType).length,
    territoryBoundaryCount: byCategory.territory_boundary.length,
    townWorkshopLivelihoodCount: byCategory.town_workshop_livelihood.length,
    enclaveCampBattlefieldCount: byCategory.enclave_camp_battlefield.length,
  };

  return Object.assign(placements, {
    placements,
    byCategory,
    countsByPropType,
    stats,
  });
}

export function generateWorldAndOutskirtsPropPlacements(macroGraph, options = {}) {
  return buildOutskirtsAndEnclavePropsForMacroWorld(macroGraph, options);
}

export function spawnOutskirtsAndEnclavePropsForMacroWorld(macroGraph, targetParent = null, options = {}) {
  const placements = buildOutskirtsAndEnclavePropsForMacroWorld(macroGraph, options);
  const parent = targetParent || new THREE.Group();
  parent.name = 'WorldAndOutskirtsProps3D';
  const instances = [];
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    const node = buildWorldPropArchetype3D(p.propType, {
      worldPos: p.worldPos,
      yaw: p.yaw,
      scale: p.scale,
      materials: options.materials || null,
      disablePointLights: options.disablePointLights,
    });
    node.userData.placementId = p.id;
    node.userData.zoneRole = p.zoneRole;
    node.userData.factionTag = p.factionTag;
    node.userData.label = p.label;
    parent.add(node);
    instances.push(node);
  }
  return { group: parent, instances, placements, stats: placements.stats };
}
