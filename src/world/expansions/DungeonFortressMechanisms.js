/**
 * src/world/expansions/DungeonFortressMechanisms.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) — V14 Expansion (Subagent W5-10)
 * Multi-Scale Modular Fortress Tactical Mechanisms & Interactive Battlefield Set-Piece Base-Class Library.
 *
 * Engineering & Visual Invariants:
 * - Polymorphic `FortressMechanismBase` + 22 distinct tactical, harbor, highway, volcanic & faction mechanism subclasses.
 * - Every mechanism supports three structural scale variants: `compact`, `standard`, and `monumental`
 *   (with genuine structural enrichment on `monumental` siege/world-boss scale, not naive uniform scaling).
 * - Multi-channel physical PBR material separation (Ashlar Stone roughness 0.88 / metalness 0.04,
 *   Seasoned Siege Timber roughness 0.73 / metalness 0.06, Forged Cold-Iron roughness 0.32 / metalness 0.88,
 *   Gilded Dwarven Bronze roughness 0.25 / metalness 0.92, plus Physical Warm/Arcane Emissive Shader).
 * - Ground-flush placement at local `y = 0` with sub-grade leveling masonry skirt (`y < 0`) so mechanisms
 *   never float on uneven dungeon or open-world battlefield slopes.
 * - Strictly ZERO Unicode Emoji characters and ZERO spaced middle-dots anywhere in file.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';
import {
  PolymorphicEntityBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../../registry/PolymorphicBaseClasses.js';

export const FORTRESS_MECHANISM_SCALE_VARIANTS = Object.freeze([
  'compact',
  'standard',
  'monumental',
]);

export const FORTRESS_MECHANISM_VOXEL_SIZES = Object.freeze({
  compact: 0.11,
  standard: 0.16,
  monumental: 0.22,
});

export const FORTRESS_MECHANISM_STATES = Object.freeze({
  IDLE: 'idle',
  ARMED: 'armed',
  ACTIVATED: 'activated',
  TRIGGERED: 'triggered',
  LOCKED: 'locked',
});

export const SURF_STONE = 'stone';
export const SURF_TIMBER = 'timber';
export const SURF_IRON = 'iron';
export const SURF_BRONZE = 'bronze';
export const SURF_EMISSIVE = 'emissive';

export const FORTRESS_PBR_PROFILES = Object.freeze({
  stone: Object.freeze({ roughness: 0.88, metalness: 0.04, labelZh: '粗凿错缝条石' }),
  timber: Object.freeze({ roughness: 0.73, metalness: 0.06, labelZh: '浸油攻城老橡木' }),
  iron: Object.freeze({ roughness: 0.32, metalness: 0.88, labelZh: '锻打冷铁与钢索' }),
  bronze: Object.freeze({ roughness: 0.25, metalness: 0.92, labelZh: '矮人鎏金青铜' }),
  emissive: Object.freeze({ peakHdr: 1.18, labelZh: '奥术符文与炉火余烬' }),
});

/* ============================================================================
 * 1. Deterministic Integer Hash, RNG & Texture Samplers
 * ========================================================================== */

function hashMech3(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 73856093) ^
    Math.imul(y | 0, 19349663) ^
    Math.imul(z | 0, 83492791) ^
    Math.imul(seed | 0, 374761393)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export class FortressMechanismRNG {
  constructor(seedInput = 'fortress-mech-v14') {
    const str = String(seedInput);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    this.state = (h >>> 0) || 0x9e3779b9;
  }

  next() {
    let x = this.state >>> 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = (x >>> 0) || 1;
    return (this.state >>> 0) / 4294967296;
  }

  int(min, maxInclusive) {
    return Math.floor(this.next() * (maxInclusive - min + 1)) + min;
  }

  pick(list) {
    if (!Array.isArray(list) || list.length === 0) return null;
    return list[Math.floor(this.next() * list.length)];
  }
}

function sampleAshlarStoneHex(vx, vy, vz, palette, mortarHex, seed = 0) {
  const courseY = vy >> 1;
  const stagger = (courseY & 1) * 2;
  const bx = (vx + stagger) >> 2;
  const bz = (vz + stagger) >> 2;
  if ((vy & 1) === 0 && ((vx + stagger) & 3) === 0 && (hashMech3(bx, courseY, bz, seed) & 3) === 0) {
    return mortarHex;
  }
  return palette[hashMech3(bx, courseY, bz, seed) % palette.length];
}

function sampleTimberGrainHex(vx, vy, vz, palette, axis = 'z', seed = 0) {
  const plank = axis === 'x' ? (vz >> 1) : axis === 'y' ? (vx >> 1) : (vx >> 1);
  const grain = axis === 'x' ? (vx >> 2) : axis === 'y' ? (vy >> 2) : (vz >> 2);
  return palette[hashMech3(plank, vy, grain, seed) % palette.length];
}

function sampleForgedMetalHex(vx, vy, vz, palette, rivetHex, seed = 0) {
  if (((vx + vz) & 3) === 0 && (vy & 3) === 1 && (hashMech3(vx, vy, vz, seed) & 3) === 0) {
    return rivetHex;
  }
  return palette[hashMech3(vx >> 1, vy >> 1, vz >> 1, seed) % palette.length];
}

/* ============================================================================
 * 2. Shared Physical Multi-Material PBR Palette & Multi-Surface Volume Painter
 * ========================================================================== */

let DEFAULT_FORTRESS_PBR_MATERIALS = null;

export function resolveFortressMechanismPBRMaterials(sharedMats = null) {
  if (!DEFAULT_FORTRESS_PBR_MATERIALS) {
    DEFAULT_FORTRESS_PBR_MATERIALS = {
      stone: createVoxelPBRMaterial({
        roughness: FORTRESS_PBR_PROFILES.stone.roughness,
        metalness: FORTRESS_PBR_PROFILES.stone.metalness,
      }),
      timber: createVoxelPBRMaterial({
        roughness: FORTRESS_PBR_PROFILES.timber.roughness,
        metalness: FORTRESS_PBR_PROFILES.timber.metalness,
      }),
      iron: createVoxelPBRMaterial({
        roughness: FORTRESS_PBR_PROFILES.iron.roughness,
        metalness: FORTRESS_PBR_PROFILES.iron.metalness,
      }),
      bronze: createVoxelPBRMaterial({
        roughness: FORTRESS_PBR_PROFILES.bronze.roughness,
        metalness: FORTRESS_PBR_PROFILES.bronze.metalness,
      }),
      emissive: createVoxelEmissiveMaterial({
        peakHdr: FORTRESS_PBR_PROFILES.emissive.peakHdr,
      }),
    };
    DEFAULT_FORTRESS_PBR_MATERIALS.stone.name = 'FortressStonePBR';
    DEFAULT_FORTRESS_PBR_MATERIALS.timber.name = 'FortressTimberPBR';
    DEFAULT_FORTRESS_PBR_MATERIALS.iron.name = 'FortressForgedIronPBR';
    DEFAULT_FORTRESS_PBR_MATERIALS.bronze.name = 'FortressGildedBronzePBR';
    DEFAULT_FORTRESS_PBR_MATERIALS.emissive.name = 'FortressRunicEmissive';
  }

  if (!sharedMats || typeof sharedMats !== 'object') {
    return DEFAULT_FORTRESS_PBR_MATERIALS;
  }

  return {
    stone: sharedMats.fortressStone || DEFAULT_FORTRESS_PBR_MATERIALS.stone,
    timber: sharedMats.fortressTimber || DEFAULT_FORTRESS_PBR_MATERIALS.timber,
    iron: sharedMats.fortressIron || DEFAULT_FORTRESS_PBR_MATERIALS.iron,
    bronze: sharedMats.fortressBronze || DEFAULT_FORTRESS_PBR_MATERIALS.bronze,
    emissive:
      sharedMats.emissiveMaterial ||
      sharedMats.emissive ||
      DEFAULT_FORTRESS_PBR_MATERIALS.emissive,
  };
}

/**
 * Multi-channel micro-voxel canvas that guarantees mutually exclusive voxel occupancy
 * across Stone, Timber, Forged Iron, Gilded Bronze, and Emissive channels so every surface
 * renders with authentic physical PBR roughness/metalness and zero z-fighting.
 */
export class FortressMultiSurfacePainter {
  constructor(sx, sy, sz, seed = 0) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.seed = seed | 0;
    this.channels = {
      stone: new MicroVoxelVolume(this.sx, this.sy, this.sz),
      timber: new MicroVoxelVolume(this.sx, this.sy, this.sz),
      iron: new MicroVoxelVolume(this.sx, this.sy, this.sz),
      bronze: new MicroVoxelVolume(this.sx, this.sy, this.sz),
    };
    this._counts = { stone: 0, timber: 0, iron: 0, bronze: 0, emissive: 0 };
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  clearVoxel(x, y, z) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.channels.stone.index(ix, iy, iz);
    this.channels.stone.data[idx] = 0;
    this.channels.timber.data[idx] = 0;
    this.channels.iron.data[idx] = 0;
    this.channels.bronze.data[idx] = 0;
  }

  set(x, y, z, colorOrFn, surface = SURF_STONE) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return this;
    const hex = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz) : colorOrFn;
    if (hex === 0 || hex === null || hex === undefined) {
      this.clearVoxel(ix, iy, iz);
      return this;
    }
    this.clearVoxel(ix, iy, iz);

    if (surface === SURF_EMISSIVE) {
      this.channels.stone.set(ix, iy, iz, hex, MAT_EMISSIVE);
      this._counts.emissive++;
    } else if (surface === SURF_IRON) {
      this.channels.iron.set(ix, iy, iz, hex, MAT_METAL);
      this._counts.iron++;
    } else if (surface === SURF_BRONZE) {
      this.channels.bronze.set(ix, iy, iz, hex, MAT_METAL);
      this._counts.bronze++;
    } else if (surface === SURF_TIMBER) {
      this.channels.timber.set(ix, iy, iz, hex, MAT_MATTE);
      this._counts.timber++;
    } else {
      this.channels.stone.set(ix, iy, iz, hex, MAT_MATTE);
      this._counts.stone++;
    }
    return this;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, surface = SURF_STONE) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.floor(Math.max(x0, x1)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.floor(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.floor(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.floor(Math.max(z0, z1)));
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          this.set(x, y, z, colorOrFn, surface);
        }
      }
    }
    return this;
  }

  cylinder(cx, cz, y0, y1, rBottom, rTop, colorOrFn, surface = SURF_STONE) {
    const minY = Math.max(0, Math.floor(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.floor(Math.max(y0, y1)));
    const span = Math.max(1, maxY - minY);
    for (let y = minY; y <= maxY; y++) {
      const t = (y - minY) / span;
      const r = rBottom + (rTop - rBottom) * t;
      if (r <= 0) continue;
      const rSq = r * r;
      const minX = Math.max(0, Math.floor(cx - r - 1));
      const maxX = Math.min(this.sx - 1, Math.ceil(cx + r + 1));
      const minZ = Math.max(0, Math.floor(cz - r - 1));
      const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r + 1));
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dz = z - cz;
          if (dx * dx + dz * dz <= rSq) {
            this.set(x, y, z, colorOrFn, surface);
          }
        }
      }
    }
    return this;
  }

  sphere(cx, cy, cz, radius, colorOrFn, surface = SURF_STONE) {
    const rSq = radius * radius;
    const minX = Math.max(0, Math.floor(cx - radius - 1));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + radius + 1));
    const minY = Math.max(0, Math.floor(cy - radius - 1));
    const maxY = Math.min(this.sy - 1, Math.ceil(cy + radius + 1));
    const minZ = Math.max(0, Math.floor(cz - radius - 1));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + radius + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const dz = z - cz;
          if (dx * dx + dy * dy + dz * dz <= rSq) {
            this.set(x, y, z, colorOrFn, surface);
          }
        }
      }
    }
    return this;
  }

  line3D(x0, y0, z0, x1, y1, z1, thickness, colorOrFn, surface = SURF_IRON) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    const rad = Math.max(0, thickness);
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      const pz = Math.round(z0 + (z1 - z0) * t);
      if (rad <= 0.6) {
        this.set(px, py, pz, colorOrFn, surface);
      } else {
        const r = Math.floor(rad);
        this.box(px - r, py - r, pz - r, px + r, py + r, pz + r, colorOrFn, surface);
      }
    }
    return this;
  }

  chain3D(x0, y0, z0, x1, y1, z1, sagVoxels, linkRadius, colorA, colorB, surface = SURF_IRON) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.35));
    const r = Math.max(0, Math.floor(linkRadius));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sag = Math.sin(t * Math.PI) * sagVoxels;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t - sag);
      const pz = Math.round(z0 + (z1 - z0) * t);
      const col = (i & 1) === 0 ? colorA : colorB;
      if (r <= 0) {
        this.set(px, py, pz, col, surface);
      } else {
        const isVertLink = (i % 2) === 0;
        this.box(
          px - (isVertLink ? 0 : r),
          py - r,
          pz - (isVertLink ? r : 0),
          px + (isVertLink ? 0 : r),
          py + r,
          pz + (isVertLink ? r : 0),
          col,
          surface
        );
      }
    }
    return this;
  }

  buildGeometries(voxelSize, originOffset) {
    const parts = [];
    let totalSolidQuads = 0;
    let totalEmissiveQuads = 0;
    let emissiveGeometry = null;

    for (const key of ['stone', 'timber', 'iron', 'bronze']) {
      if (key === 'stone' && this._counts.stone === 0 && this._counts.emissive === 0) continue;
      if (key !== 'stone' && this._counts[key] === 0) continue;
      const built = buildGreedyVoxelGeometry(this.channels[key], voxelSize, originOffset);
      if (built.geometry && built.geometry.attributes?.position?.count > 0) {
        built.geometry.computeBoundingBox();
        parts.push({ surface: key, geometry: built.geometry });
        totalSolidQuads += built.stats?.solidQuads || 0;
      }
      if (key === 'stone' && built.emissiveGeometry && built.emissiveGeometry.attributes?.position?.count > 0) {
        built.emissiveGeometry.computeBoundingBox();
        emissiveGeometry = built.emissiveGeometry;
        totalEmissiveQuads += built.stats?.emissiveQuads || 0;
      }
    }

    return {
      parts,
      emissiveGeometry,
      stats: {
        solidQuads: totalSolidQuads,
        emissiveQuads: totalEmissiveQuads,
        channelVoxels: { ...this._counts },
      },
    };
  }
}

/* ============================================================================
 * 3. Polymorphic Base Class: FortressMechanismBase
 * ========================================================================== */

const FORTRESS_MECHANISM_GEOMETRY_CACHE = new Map();

export class FortressMechanismBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      id: config.id,
      name: config.nameZh || config.name || config.id,
      nameEn: config.nameEn || config.id,
      tags: config.tags || ['fortress_mechanism'],
      icon: config.icon || 'icon_shield',
      lore: config.loreZh || config.lore || '',
    });

    this.nameZh = this.name;
    this.category = config.category || 'siege_weapon';
    this.supportedVariants = [...FORTRESS_MECHANISM_SCALE_VARIANTS];
    this.baseGrid = config.baseGrid || [26, 26, 26]; // [sx, sy, sz] at standard scale
    this.minFoundationSkirtM = Number(config.minFoundationSkirtM ?? 1.25);
    this.articulatorPivotNorm = config.articulatorPivotNorm || { x: 0.5, y: 0.45, z: 0.5 };
    this.stonePalette = config.stonePalette || [0x686560, 0x57544f, 0x78746d, 0x4b4843];
    this.mortarHex = config.mortarHex ?? 0x2f2d2a;
    this.timberPalette = config.timberPalette || [0x6e4728, 0x5c3a20, 0x805432];
    this.ironPalette = config.ironPalette || [0x333a45, 0x262c35, 0x454e5c];
    this.rivetHex = config.rivetHex ?? 0x94a3b8;
    this.bronzePalette = config.bronzePalette || [0xc69835, 0xa97c22, 0xdfb44c];
    this.runeHex = config.runeHex ?? 0xc89b46;
    this.interactionSpec = {
      skillZh: '工程与战术',
      dc: 13,
      actionPromptZh: `操纵要塞机关：${this.nameZh}`,
      tacticalEffectZh: '改变战场掩体与火力态势',
      cooldownSec: 12,
      ...(config.interactionSpec || {}),
    };
  }

  resolveVariantConfig(scaleVariant = 'standard', seedInput = 0) {
    const variant = FORTRESS_MECHANISM_SCALE_VARIANTS.includes(scaleVariant)
      ? scaleVariant
      : 'standard';
    const voxelSize = FORTRESS_MECHANISM_VOXEL_SIZES[variant];
    const gridMult = variant === 'compact' ? 0.78 : variant === 'monumental' ? 1.38 : 1.0;
    const baseSkirtVoxels = variant === 'compact' ? 4 : variant === 'monumental' ? 6 : 5;
    const minSkirtVoxels = this.minFoundationSkirtM > 0 ? Math.ceil(this.minFoundationSkirtM / voxelSize) : 0;
    const skirtVoxels = Math.max(baseSkirtVoxels, minSkirtVoxels);

    const sx = Math.max(12, Math.round(this.baseGrid[0] * gridMult));
    const aboveY = Math.max(12, Math.round(this.baseGrid[1] * gridMult));
    const sz = Math.max(12, Math.round(this.baseGrid[2] * gridMult));
    const sy = aboveY + skirtVoxels;

    const seedInt =
      typeof seedInput === 'number'
        ? seedInput | 0
        : new FortressMechanismRNG(`${this.id}::${variant}::${seedInput}`).int(1, 999999);

    return {
      variant,
      isCompact: variant === 'compact',
      isStandard: variant === 'standard',
      isMonumental: variant === 'monumental',
      voxelSize,
      gridMult,
      sx,
      sy,
      sz,
      cx: Math.floor(sx * 0.5),
      cz: Math.floor(sz * 0.5),
      groundY: skirtVoxels,
      skirtVoxels,
      foundationSkirtM: Number((skirtVoxels * voxelSize).toFixed(3)),
      widthM: Number((sx * voxelSize).toFixed(3)),
      heightAboveGroundM: Number((aboveY * voxelSize).toFixed(3)),
      totalHeightM: Number((sy * voxelSize).toFixed(3)),
      depthM: Number((sz * voxelSize).toFixed(3)),
      tacticalRadiusM: Number((Math.hypot(sx, sz) * 0.5 * voxelSize).toFixed(3)),
      seedInt,
    };
  }

  stoneFn(seedOffset = 0) {
    const pal = this.stonePalette;
    const mortar = this.mortarHex;
    return (x, y, z) => sampleAshlarStoneHex(x, y, z, pal, mortar, seedOffset);
  }

  timberFn(axis = 'z', seedOffset = 17) {
    const pal = this.timberPalette;
    return (x, y, z) => sampleTimberGrainHex(x, y, z, pal, axis, seedOffset);
  }

  ironFn(seedOffset = 31) {
    const pal = this.ironPalette;
    const riv = this.rivetHex;
    return (x, y, z) => sampleForgedMetalHex(x, y, z, pal, riv, seedOffset);
  }

  bronzeFn(seedOffset = 53) {
    const pal = this.bronzePalette;
    return (x, y, z) => sampleForgedMetalHex(x, y, z, pal, 0xe6cf95, seedOffset);
  }

  /**
   * Leveling rough-ashlar foundation skirt (`y = 0 .. groundY`) guaranteeing zero floating on slopes.
   */
  paintFoundationPlinth(painter, cfg, options = {}) {
    const padX = options.padX ?? 2;
    const padZ = options.padZ ?? 2;
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const bFn = this.bronzeFn(cfg.seedInt);

    // Sub-grade battered stone skirt (y = 0 .. gy - 1)
    painter.box(
      Math.max(0, padX - 1),
      0,
      Math.max(0, padZ - 1),
      Math.min(cfg.sx - 1, cfg.sx - padX),
      gy - 1,
      Math.min(cfg.sz - 1, cfg.sz - padZ),
      sFn,
      SURF_STONE
    );
    // Ground-flush curb deck (y = gy .. gy + 1)
    painter.box(padX, gy, padZ, cfg.sx - 1 - padX, gy + 1, cfg.sz - 1 - padZ, sFn, SURF_STONE);

    // Monumental scale receives corner iron anchor bollards & bronze tie-plates
    if (cfg.isMonumental) {
      const corners = [
        [padX, padZ],
        [cfg.sx - 1 - padX, padZ],
        [padX, cfg.sz - 1 - padZ],
        [cfg.sx - 1 - padX, cfg.sz - 1 - padZ],
      ];
      for (const [bx, bz] of corners) {
        painter.box(
          Math.max(0, bx - 1),
          0,
          Math.max(0, bz - 1),
          Math.min(cfg.sx - 1, bx + 1),
          gy + 3,
          Math.min(cfg.sz - 1, bz + 1),
          this.ironFn(cfg.seedInt),
          SURF_IRON
        );
        painter.set(bx, gy + 4, bz, bFn, SURF_BRONZE);
      }
    }
  }

  // Overridden by subclasses
  sculptStaticStructure(_painter, _cfg, _rng) {}

  // Overridden by subclasses for articulating 3D parts
  sculptArticulatingPart(_painter, _cfg, _rng) {}

  // Overridden by subclasses for live 60-FPS kinematic motion
  applyKinematicAnimation(articulator, animState, _cfg) {
    if (!articulator) return;
    articulator.rotation.y = Math.sin(animState.elapsed * 0.8) * 0.08;
  }

  build3DGroup(options = {}) {
    const variant = options.scaleVariant || options.variant || 'standard';
    const seedBucket = Number(options.seedVariant ?? (options.seed ? Math.abs(hashMech3(1, 2, 3, String(options.seed).length)) % 4 : 0));
    const cfg = this.resolveVariantConfig(variant, seedBucket);
    const mats = resolveFortressMechanismPBRMaterials(options.sharedMats);
    const cacheKey = `fort_mech_v14::${this.id}::${cfg.variant}::b${seedBucket}`;

    let cached = FORTRESS_MECHANISM_GEOMETRY_CACHE.get(cacheKey);
    if (!cached) {
      const rng = new FortressMechanismRNG(`${this.id}::${cfg.variant}::${seedBucket}`);
      const staticPainter = new FortressMultiSurfacePainter(cfg.sx, cfg.sy, cfg.sz, cfg.seedInt);
      const articPainter = new FortressMultiSurfacePainter(cfg.sx, cfg.sy, cfg.sz, cfg.seedInt ^ 0x55aa);

      this.paintFoundationPlinth(staticPainter, cfg);
      this.sculptStaticStructure(staticPainter, cfg, rng);
      this.sculptArticulatingPart(articPainter, cfg, rng);

      // Ground plane y = cfg.groundY maps to world local y = 0.0m; skirt extends to -foundationSkirtM!
      const staticOffset = {
        x: -0.5 * cfg.sx * cfg.voxelSize,
        y: -cfg.groundY * cfg.voxelSize,
        z: -0.5 * cfg.sz * cfg.voxelSize,
      };

      const pivotWorld = {
        x: (this.articulatorPivotNorm.x - 0.5) * cfg.sx * cfg.voxelSize,
        y: (this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY)) * cfg.voxelSize,
        z: (this.articulatorPivotNorm.z - 0.5) * cfg.sz * cfg.voxelSize,
      };
      const articOffset = {
        x: staticOffset.x - pivotWorld.x,
        y: staticOffset.y - pivotWorld.y,
        z: staticOffset.z - pivotWorld.z,
      };

      const staticBuilt = staticPainter.buildGeometries(cfg.voxelSize, staticOffset);
      const articBuilt = articPainter.buildGeometries(cfg.voxelSize, articOffset);

      cached = {
        cfg,
        pivotWorld,
        staticBuilt,
        articBuilt,
      };
      FORTRESS_MECHANISM_GEOMETRY_CACHE.set(cacheKey, cached);
    }

    const group = new THREE.Group();
    group.name = `FortressMechanism_${this.id}_${cfg.variant}`;

    const staticGroup = new THREE.Group();
    staticGroup.name = 'mechanism_static_structure';
    for (const part of cached.staticBuilt.parts) {
      const mesh = new THREE.Mesh(part.geometry, mats[part.surface]);
      mesh.name = `mech_static_${part.surface}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      staticGroup.add(mesh);
    }
    if (cached.staticBuilt.emissiveGeometry) {
      const emMesh = new THREE.Mesh(cached.staticBuilt.emissiveGeometry, mats.emissive);
      emMesh.name = 'mech_static_emissive';
      staticGroup.add(emMesh);
    }
    group.add(staticGroup);

    const articulator = new THREE.Group();
    articulator.name = 'mechanism_articulator';
    articulator.position.set(cached.pivotWorld.x, cached.pivotWorld.y, cached.pivotWorld.z);
    for (const part of cached.articBuilt.parts) {
      const mesh = new THREE.Mesh(part.geometry, mats[part.surface]);
      mesh.name = `mech_artic_${part.surface}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      articulator.add(mesh);
    }
    if (cached.articBuilt.emissiveGeometry) {
      const emMesh = new THREE.Mesh(cached.articBuilt.emissiveGeometry, mats.emissive);
      emMesh.name = 'mech_artic_emissive';
      articulator.add(emMesh);
    }
    group.add(articulator);

    if (options.position) {
      group.position.set(
        Number(options.position.x || 0),
        Number(options.position.y || 0),
        Number(options.position.z || 0)
      );
    }
    if (typeof options.rotationY === 'number') {
      group.rotation.y = options.rotationY;
    }

    const animState = {
      state: options.initialState || FORTRESS_MECHANISM_STATES.ARMED,
      elapsed: Number(options.phaseOffset || 0),
      activationProgress: options.initialState === FORTRESS_MECHANISM_STATES.ACTIVATED ? 1.0 : 0.0,
    };

    const updateFn = (dt = 1 / 60) => {
      const step = Number.isFinite(Number(dt)) ? Math.max(0, Number(dt)) : 1 / 60;
      animState.elapsed += step;
      const target =
        animState.state === FORTRESS_MECHANISM_STATES.ACTIVATED ||
        animState.state === FORTRESS_MECHANISM_STATES.TRIGGERED
          ? 1.0
          : 0.0;
      animState.activationProgress += (target - animState.activationProgress) * Math.min(1, step * 3.5);
      this.applyKinematicAnimation(articulator, animState, cached.cfg);
      return animState;
    };

    const triggerFn = (nextState = null) => {
      if (nextState && Object.values(FORTRESS_MECHANISM_STATES).includes(nextState)) {
        animState.state = nextState;
      } else {
        animState.state =
          animState.state === FORTRESS_MECHANISM_STATES.ACTIVATED
            ? FORTRESS_MECHANISM_STATES.ARMED
            : FORTRESS_MECHANISM_STATES.ACTIVATED;
      }
      group.userData.state = animState.state;
      this.applyKinematicAnimation(articulator, animState, cached.cfg);
      return animState.state;
    };

    this.applyKinematicAnimation(articulator, animState, cached.cfg);

    const surfaceSummary = {};
    for (const part of [...cached.staticBuilt.parts, ...cached.articBuilt.parts]) {
      const mat = mats[part.surface];
      surfaceSummary[part.surface] = {
        roughness: mat.roughness,
        metalness: mat.metalness,
        labelZh: FORTRESS_PBR_PROFILES[part.surface]?.labelZh || part.surface,
      };
    }

    group.userData = {
      interactable: true,
      interactableType: 'fortress_tactical_mechanism',
      mechanismId: this.id,
      archetypeClass: this.constructor.name,
      category: this.category,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      scaleVariant: cached.cfg.variant,
      voxelSize: cached.cfg.voxelSize,
      foundationSkirtM: cached.cfg.foundationSkirtM,
      tacticalRadiusM: cached.cfg.tacticalRadiusM,
      dimensionsMeters: {
        width: cached.cfg.widthM,
        height: cached.cfg.heightAboveGroundM,
        totalHeightWithSkirt: cached.cfg.totalHeightM,
        depth: cached.cfg.depthM,
      },
      pbrMaterialsSummary: surfaceSummary,
      voxelStats: {
        solidQuads:
          (cached.staticBuilt.stats.solidQuads || 0) + (cached.articBuilt.stats.solidQuads || 0),
        emissiveQuads:
          (cached.staticBuilt.stats.emissiveQuads || 0) +
          (cached.articBuilt.stats.emissiveQuads || 0),
      },
      interactionSpec: { ...this.interactionSpec },
      state: animState.state,
      articulator,
      update: updateFn,
      trigger: triggerFn,
    };

    group.update = updateFn;
    group.trigger = triggerFn;
    return group;
  }
}

/* ============================================================================
 * 4. Fourteen Multi-Scale Polymorphic Fortress Mechanism Subclasses
 * ========================================================================== */

/**
 * 1) ColossalSiegeBallistaMechanism — 巨型攻城扭力弩炮台
 */
export class ColossalSiegeBallistaMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_colossal_siege_ballista',
      nameZh: '巨型攻城破龙扭力弩炮',
      nameEn: 'Colossal Dragon-Piercer Siege Ballista',
      category: 'siege_weapon',
      baseGrid: [30, 22, 32],
      articulatorPivotNorm: { x: 0.5, y: 0.44, z: 0.5 },
      tags: ['siege_weapon', 'ranged_artillery', 'anti_dragon'],
      loreZh: '以矮人冷铁齿轮绞盘与双股牛筋扭力簧驱动的重型破甲弩炮，可发射洞穿龙鳞的冷铁倒刺巨矢。',
      interactionSpec: {
        skillZh: '运动或巧手',
        dc: 13,
        actionPromptZh: '摇动冷铁棘轮绞盘，装填破龙重矢瞄准首领',
        tacticalEffectZh: '发射穿甲巨矢造成重创并削弱巨兽护甲或飞行姿态',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    // Octagonal stone turret ring & central iron pintle bearing
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, Math.min(cfg.cx, cfg.cz) - 3, Math.min(cfg.cx, cfg.cz) - 4, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 7, 3.2, 2.6, this.ironFn(cfg.seedInt), SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 5, 4.4, 4.4, this.bronzeFn(cfg.seedInt), SURF_BRONZE);

    // Side bolt ammunition rack on monumental/standard variants
    if (!cfg.isCompact) {
      const rx = cfg.sx - 5;
      p.box(rx - 1, gy + 2, 5, rx + 1, gy + 7, cfg.sz - 6, this.timberFn('z'), SURF_TIMBER);
      for (let b = 0; b < (cfg.isMonumental ? 4 : 2); b++) {
        const by = gy + 4 + b;
        p.box(rx, by, 6, rx, by, cfg.sz - 7, this.ironFn(), SURF_IRON);
      }
    }
  }

  sculptArticulatingPart(p, cfg) {
    const py = cfg.groundY + Math.round((cfg.sy - cfg.groundY) * 0.44);
    const cx = cfg.cx;
    const cz = cfg.cz;
    const armSpan = Math.max(5, cx - 3);
    const stockHalf = Math.max(6, cz - 3);

    // Heavy timber flight stock & iron bolt channel
    p.box(cx - 2, py - 1, cz - stockHalf, cx + 2, py + 1, cz + stockHalf - 2, this.timberFn('z'), SURF_TIMBER);
    p.box(cx - 1, py + 2, cz - stockHalf, cx + 1, py + 2, cz + stockHalf - 3, this.ironFn(), SURF_IRON);

    // Rear cold-iron ratchet winch & brass handwheels
    p.box(cx - 3, py, cz + stockHalf - 5, cx + 3, py + 3, cz + stockHalf - 2, this.ironFn(), SURF_IRON);
    p.cylinder(cx - 4, cz + stockHalf - 3, py + 1, py + 2, 2.2, 2.2, this.bronzeFn(), SURF_BRONZE);
    p.cylinder(cx + 4, cz + stockHalf - 3, py + 1, py + 2, 2.2, 2.2, this.bronzeFn(), SURF_BRONZE);

    // Twin bronze torsion skein cages at front + swept timber bow arms
    const bowZ = cz - stockHalf + 4;
    p.box(cx - 5, py - 2, bowZ - 1, cx - 3, py + 4, bowZ + 2, this.bronzeFn(), SURF_BRONZE);
    p.box(cx + 3, py - 2, bowZ - 1, cx + 5, py + 4, bowZ + 2, this.bronzeFn(), SURF_BRONZE);

    p.line3D(cx - 5, py + 1, bowZ, cx - armSpan, py + 1, bowZ + 6, 1.2, this.timberFn('x'), SURF_TIMBER);
    p.line3D(cx + 5, py + 1, bowZ, cx + armSpan, py + 1, bowZ + 6, 1.2, this.timberFn('x'), SURF_TIMBER);
    // Steel bowstring drawn back to trigger sear
    p.line3D(cx - armSpan, py + 2, bowZ + 6, cx, py + 2, cz + stockHalf - 6, 0.5, 0xcbd5e1, SURF_IRON);
    p.line3D(cx + armSpan, py + 2, bowZ + 6, cx, py + 2, cz + stockHalf - 6, 0.5, 0xcbd5e1, SURF_IRON);

    // Loaded cold-iron dragon-piercer spear bolt with glowing rune tip
    p.box(cx, py + 3, cz - stockHalf - 1, cx, py + 3, cz + stockHalf - 6, 0x94a3b8, SURF_IRON);
    p.box(cx - 1, py + 3, cz - stockHalf - 2, cx + 1, py + 3, cz - stockHalf, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y = Math.sin(animState.elapsed * 0.45) * 0.32;
    articulator.rotation.x = 0.08 + animState.activationProgress * 0.16;
  }
}

/**
 * 2) PortcullisGatehouseMechanism — 升降冷铁闸门楼
 */
export class PortcullisGatehouseMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_portcullis_gatehouse',
      nameZh: '双墩雉堞升降铁闸门楼',
      nameEn: 'Battlemented Iron Portcullis Gatehouse',
      category: 'fortress_gate',
      baseGrid: [34, 34, 18],
      articulatorPivotNorm: { x: 0.5, y: 0.35, z: 0.5 },
      tags: ['fortress_gate', 'chokepoint', 'portcullis'],
      loreZh: '两侧厚重斜撑石砌门墩夹持尖刺冷铁格栅重闸，顶设双滑轮配重铁链横梁，可瞬间封锁要塞咽喉。',
      interactionSpec: {
        skillZh: '运动或盗贼工具',
        dc: 14,
        actionPromptZh: '扳动配重棘轮锁扣，升起或落下千斤铁栅门',
        tacticalEffectZh: '分割战场敌军梯队或打断巨兽直线冲锋',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 3;
    const pierW = Math.max(4, Math.round(cfg.sx * 0.22));
    const z0 = 2;
    const z1 = cfg.sz - 3;

    // Left & right battered ashlar gate piers + iron guide grooves
    p.box(2, gy + 1, z0, 2 + pierW, topY - 4, z1, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.box(cfg.sx - 3 - pierW, gy + 1, z0, cfg.sx - 3, topY - 4, z1, this.stoneFn(cfg.seedInt + 7), SURF_STONE);

    // Overhead machicolated stone lintel arch & crenellations
    p.box(1, topY - 6, z0 - 1, cfg.sx - 2, topY - 2, z1 + 1, this.stoneFn(cfg.seedInt + 13), SURF_STONE);
    for (let x = 1; x <= cfg.sx - 3; x += 4) {
      p.box(x, topY - 1, z0 - 1, Math.min(cfg.sx - 2, x + 2), topY + 1, z0, this.stoneFn(cfg.seedInt), SURF_STONE);
      p.box(x, topY - 1, z1, Math.min(cfg.sx - 2, x + 2), topY + 1, z1 + 1, this.stoneFn(cfg.seedInt), SURF_STONE);
    }

    // Overhead twin bronze chain sheaves & side counterweight chains
    p.cylinder(3 + pierW, cfg.cz, topY - 2, topY + 1, 2.0, 2.0, this.bronzeFn(), SURF_BRONZE);
    p.cylinder(cfg.sx - 4 - pierW, cfg.cz, topY - 2, topY + 1, 2.0, 2.0, this.bronzeFn(), SURF_BRONZE);

    if (cfg.isMonumental) {
      // Flanking wall torch braziers on monumental gatehouse piers
      for (const tx of [2 + Math.floor(pierW * 0.5), cfg.sx - 3 - Math.floor(pierW * 0.5)]) {
        p.box(tx - 1, gy + 10, z1 + 1, tx + 1, gy + 12, z1 + 2, this.ironFn(), SURF_IRON);
        p.set(tx, gy + 13, z1 + 2, 0xff7b00, SURF_EMISSIVE);
      }
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const pierW = Math.max(4, Math.round(cfg.sx * 0.22));
    const gx0 = 3 + pierW;
    const gx1 = cfg.sx - 4 - pierW;
    const gateTop = cfg.sy - 9;

    // Vertical spiked cold-iron bars
    for (let x = gx0; x <= gx1; x += 3) {
      p.box(x, gy + 3, cfg.cz, x, gateTop, cfg.cz, this.ironFn(), SURF_IRON);
      p.set(x, gy + 2, cfg.cz, 0xe2e8f0, SURF_IRON); // Forged bottom spike
    }
    // Horizontal riveted crossbars
    for (let y = gy + 5; y <= gateTop; y += 5) {
      p.box(gx0, y, cfg.cz - 1, gx1, y, cfg.cz + 1, this.ironFn(), SURF_IRON);
    }
    // Top bronze lifting rings
    p.set(gx0 + 1, gateTop + 1, cfg.cz, this.bronzeFn(), SURF_BRONZE);
    p.set(gx1 - 1, gateTop + 1, cfg.cz, this.bronzeFn(), SURF_BRONZE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const liftMax = cfg.heightAboveGroundM * 0.42;
    articulator.position.y =
      cfg.heightAboveGroundM * 0.35 + animState.activationProgress * liftMax;
  }
}

/**
 * 3) RotatingRunicObeliskMechanism — 旋转奥术符文方尖碑
 */
export class RotatingRunicObeliskMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_rotating_runic_obelisk',
      nameZh: '星轨旋转奥术符文方尖碑',
      nameEn: 'Rotating Astral Runic Obelisk',
      category: 'arcane_device',
      baseGrid: [22, 38, 22],
      articulatorPivotNorm: { x: 0.5, y: 0.55, z: 0.5 },
      stonePalette: [0x3b414d, 0x2d323d, 0x4b5361],
      mortarHex: 0x1c2028,
      runeHex: 0xa4bac7,
      tags: ['arcane_device', 'leyline_node', 'obelisk'],
      loreZh: '黑曜花岗岩八角碑座托举悬浮旋转的秘银符文棱碑与青铜星轨环，用于导引或泄压古战场狂暴地脉。',
      interactionSpec: {
        skillZh: '奥秘',
        dc: 14,
        actionPromptZh: '校准星轨青铜环谐振频率，逆转方尖碑地脉极性',
        tacticalEffectZh: '张开反魔力脉冲或驱散首领元素护盾',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const r0 = Math.min(cfg.cx, cfg.cz) - 3;
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 5, r0, r0 - 1.5, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 5, gy + 7, r0 - 2.2, r0 - 2.8, this.bronzeFn(), SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, gy + 7, gy + 8, r0 - 4.0, r0 - 4.0, this.runeHex, SURF_EMISSIVE);

    if (!cfg.isCompact) {
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const px = Math.round(cfg.cx + Math.cos(ang) * (r0 - 1));
        const pz = Math.round(cfg.cz + Math.sin(ang) * (r0 - 1));
        p.box(px - 1, gy + 2, pz - 1, px + 1, gy + 9, pz + 1, this.stoneFn(cfg.seedInt), SURF_STONE);
        p.set(px, gy + 10, pz, this.runeHex, SURF_EMISSIVE);
      }
    }
  }

  sculptArticulatingPart(p, cfg) {
    const yStart = cfg.groundY + 10;
    const yEnd = cfg.sy - 3;
    const span = Math.max(6, yEnd - yStart);
    for (let y = yStart; y <= yEnd - 4; y++) {
      const t = (y - yStart) / span;
      const hw = Math.max(1, Math.round((cfg.isMonumental ? 4.5 : 3.2) * (1 - t * 0.55)));
      p.box(cfg.cx - hw, y, cfg.cz - hw, cfg.cx + hw, y, cfg.cz + hw, this.stoneFn(cfg.seedInt), SURF_STONE);
      if (y % 3 === 0) {
        p.set(cfg.cx, y, cfg.cz + hw, this.runeHex, SURF_EMISSIVE);
        p.set(cfg.cx, y, cfg.cz - hw, this.runeHex, SURF_EMISSIVE);
        p.set(cfg.cx + hw, y, cfg.cz, this.runeHex, SURF_EMISSIVE);
        p.set(cfg.cx - hw, y, cfg.cz, this.runeHex, SURF_EMISSIVE);
      }
    }
    // Gilded pyramidion capstone
    for (let k = 0; k < 4; k++) {
      const r = Math.max(0, 2 - Math.floor(k * 0.6));
      p.box(cfg.cx - r, yEnd - 3 + k, cfg.cz - r, cfg.cx + r, yEnd - 3 + k, cfg.cz + r, k >= 2 ? 0xdce3e8 : this.bronzeFn(), k >= 2 ? SURF_EMISSIVE : SURF_BRONZE);
    }
    // Orbiting bronze astrolabe ring
    const ringR = Math.min(cfg.cx, cfg.cz) - 3;
    const midY = Math.round((yStart + yEnd) * 0.5);
    for (let deg = 0; deg < 360; deg += 10) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(cfg.cx + Math.cos(rad) * ringR);
      const rz = Math.round(cfg.cz + Math.sin(rad) * ringR);
      const ry = midY + Math.round(Math.sin(rad * 2) * 1.5);
      p.set(rx, ry, rz, deg % 30 === 0 ? this.runeHex : this.bronzeFn(), deg % 30 === 0 ? SURF_EMISSIVE : SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const speed = 0.85 + animState.activationProgress * 1.65;
    articulator.rotation.y = animState.elapsed * speed;
    articulator.position.y =
      cfg.heightAboveGroundM * 0.55 + Math.sin(animState.elapsed * 2.2) * 0.08;
  }
}

/**
 * 4) CollapsedDrawbridgeRampMechanism — 坍塌断桥升降跳板
 */
export class CollapsedDrawbridgeRampMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_collapsed_drawbridge_ramp',
      nameZh: '断堑包铁升降吊桥跳板',
      nameEn: 'Collapsed Chasm Drawbridge Ramp',
      category: 'fortress_gate',
      baseGrid: [26, 26, 34],
      articulatorPivotNorm: { x: 0.5, y: 0.25, z: 0.32 },
      tags: ['fortress_gate', 'traversal', 'drawbridge'],
      loreZh: '残破石拱桥台配双柱铁索滑轮绞车，放下包铁老橡木跳板即可跨越熔岩裂隙或护城断壕。',
      interactionSpec: {
        skillZh: '运动或射击断链',
        dc: 12,
        actionPromptZh: '松开双柱铁索绞盘，放下包铁橡木渡桥跳板',
        tacticalEffectZh: '贯通高台与裂隙通道，开辟侧翼包抄走廊',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const pivotZ = Math.round(cfg.sz * 0.32);
    // Stone bridge abutment & twin winch gantries
    p.box(3, gy + 1, 2, cfg.sx - 4, gy + 6, pivotZ + 2, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.box(3, gy + 6, pivotZ - 2, 6, cfg.sy - 4, pivotZ + 1, this.timberFn('y'), SURF_TIMBER);
    p.box(cfg.sx - 7, gy + 6, pivotZ - 2, cfg.sx - 4, cfg.sy - 4, pivotZ + 1, this.timberFn('y'), SURF_TIMBER);
    p.box(3, cfg.sy - 4, pivotZ - 2, cfg.sx - 4, cfg.sy - 2, pivotZ + 1, this.timberFn('x'), SURF_TIMBER);
    // Iron winch drum & chains
    p.cylinder(cfg.cx, pivotZ - 1, gy + 8, gy + 9, 2.2, 2.2, this.ironFn(), SURF_IRON);
    p.box(4, gy + 8, pivotZ - 1, cfg.sx - 5, gy + 9, pivotZ - 1, this.ironFn(), SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const py = cfg.groundY + 5;
    const pz0 = Math.round(cfg.sz * 0.32);
    const pz1 = cfg.sz - 3;
    // Heavy oak plank deck bound with cold-iron edge straps
    p.box(5, py, pz0, cfg.sx - 6, py + 1, pz1, this.timberFn('x'), SURF_TIMBER);
    p.box(5, py, pz0, 6, py + 2, pz1, this.ironFn(), SURF_IRON);
    p.box(cfg.sx - 7, py, pz0, cfg.sx - 6, py + 2, pz1, this.ironFn(), SURF_IRON);
    p.chain3D(6, py + 2, pz1 - 2, 5, cfg.sy - 5, pz0, 1.5, 0, 0x64748b, 0x334155, SURF_IRON);
    p.chain3D(cfg.sx - 7, py + 2, pz1 - 2, cfg.sx - 6, cfg.sy - 5, pz0, 1.5, 0, 0x64748b, 0x334155, SURF_IRON);
  }

  applyKinematicAnimation(articulator, animState) {
    // Raised at ~52 deg when armed/idle, lowers flat to 0 deg when activated
    articulator.rotation.x = -(1.0 - animState.activationProgress) * 0.88;
  }
}

/**
 * 5) PressurePlateFlameJetMechanism — 压力石板地火喷口
 */
export class PressurePlateFlameJetMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_pressure_flame_jet',
      nameZh: '青铜踏板狮首炼金地火喷口',
      nameEn: 'Pressure-Plate Alchemical Flame Nozzle',
      category: 'battlefield_hazard',
      baseGrid: [24, 18, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.35, z: 0.5 },
      runeHex: 0xd46a28,
      tags: ['battlefield_hazard', 'fire_trap', 'pressure_plate'],
      loreZh: '嵌有沉降式青铜压力石板与四向铸铁喷火口的地脉火井，踩踏或引爆即可喷涌灼热龙炎火柱。',
      interactionSpec: {
        skillZh: '察觉或盗贼工具',
        dc: 14,
        actionPromptZh: '卡死青铜压力簧片或引燃地下火油阀引爆喷口',
        tacticalEffectZh: '对踏入机关区的敌群或巨兽腹部喷射烈焰灼烧',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const rOuter = Math.min(cfg.cx, cfg.cz) - 2;
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 3, rOuter, rOuter - 1, this.stoneFn(cfg.seedInt), SURF_STONE);
    // Bronze rimmed pressure collar & 4 cast-iron directional flame nozzles
    p.cylinder(cfg.cx, cfg.cz, gy + 3, gy + 4, rOuter - 2.5, rOuter - 2.5, this.bronzeFn(), SURF_BRONZE);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cfg.cx + dx * (rOuter - 3);
      const nz = cfg.cz + dz * (rOuter - 3);
      p.box(nx - 1, gy + 3, nz - 1, nx + 1, gy + 7, nz + 1, this.ironFn(), SURF_IRON);
      p.set(nx, gy + 7, nz, 0xd97830, SURF_EMISSIVE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    // Depressible central bronze grate + erupting HDR flame plume core
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 5, 3.6, 3.6, this.ironFn(), SURF_IRON);
    const plumeTop = cfg.sy - 2;
    for (let y = gy + 5; y <= plumeTop; y++) {
      const t = (y - (gy + 5)) / Math.max(1, plumeTop - (gy + 5));
      const r = Math.max(0.9, 2.8 * (1 - t * 0.72));
      const col = t > 0.65 ? 0xf0d5a8 : t > 0.3 ? 0xd97830 : 0xa84b2c;
      p.cylinder(cfg.cx, cfg.cz, y, y, r, r, col, SURF_EMISSIVE);
    }
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(animState.elapsed * 4.5));
    const scaleY = 0.25 + (0.35 + 0.65 * animState.activationProgress) * pulse;
    articulator.scale.set(1, scaleY, 1);
    articulator.position.y = cfg.heightAboveGroundM * 0.22;
  }
}

/**
 * 6) DragonBindingChainPylonMechanism — 巨龙束缚铁链桩
 */
export class DragonBindingChainPylonMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_dragon_binding_chain_pylon',
      nameZh: '镇龙玄武岩黑铁束缚巨链桩',
      nameEn: 'Dragon-Binding Black-Iron Chain Pylon',
      category: 'titan_restraint',
      baseGrid: [26, 36, 26],
      articulatorPivotNorm: { x: 0.5, y: 0.68, z: 0.5 },
      stonePalette: [0x2b2930, 0x1f1d24, 0x3a3640],
      mortarHex: 0x3d2420,
      ironPalette: [0x1f242d, 0x2c3340, 0x151920],
      runeHex: 0xb85233,
      tags: ['titan_restraint', 'world_boss', 'dragon_chain'],
      loreZh: '深贯岩层的玄武岩镇龙巨桩，箍有三道冷铁束环与碗口粗的黑铁锁龙链，专为牵制巨龙与深渊泰坦而铸。',
      interactionSpec: {
        skillZh: '运动或奥秘',
        dc: 15,
        actionPromptZh: '激发镇龙血纹锚环，收紧黑铁锁龙巨链束缚巨兽',
        tacticalEffectZh: '强制拽落腾空巨龙或令泰坦首领陷入束缚硬直',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 5;
    // Battered obsidian-basalt monolith bollard tilted slightly backward against colossal tension
    for (let y = gy + 1; y <= topY; y++) {
      const t = (y - gy) / Math.max(1, topY - gy);
      const hw = Math.max(2, Math.round((cfg.isMonumental ? 6.5 : 4.8) * (1 - t * 0.36)));
      const leanZ = Math.round(t * 2.0);
      p.box(cfg.cx - hw, y, cfg.cz - hw - leanZ, cfg.cx + hw, y, cfg.cz + hw - leanZ, this.stoneFn(cfg.seedInt), SURF_STONE);
      // Heavy forged black-iron clamping bands every 6 courses
      if ((y - gy) % 6 === 0) {
        p.box(cfg.cx - hw - 1, y, cfg.cz - hw - leanZ - 1, cfg.cx + hw + 1, y + 1, cfg.cz + hw - leanZ + 1, this.ironFn(), SURF_IRON);
      }
      if ((y - gy) % 4 === 2) {
        p.set(cfg.cx, y, cfg.cz + hw - leanZ, this.runeHex, SURF_EMISSIVE);
      }
    }
    // Ground anchor stay chains
    p.chain3D(cfg.cx - 3, gy + 2, cfg.cz - 5, cfg.cx - 2, Math.round((gy + topY) * 0.65), cfg.cz - 2, 1.0, 1, 0x2c3340, 0x181c24, SURF_IRON);
    p.chain3D(cfg.cx + 3, gy + 2, cfg.cz - 5, cfg.cx + 2, Math.round((gy + topY) * 0.65), cfg.cz - 2, 1.0, 1, 0x2c3340, 0x181c24, SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const ringY = Math.round(cfg.groundY + (cfg.sy - cfg.groundY) * 0.68);
    // Massive forged shackle ring + taut forward dragon-binding heavy chain segment
    p.cylinder(cfg.cx, cfg.cz + 2, ringY - 2, ringY + 2, 3.6, 3.6, this.ironFn(), SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz + 2, ringY - 1, ringY + 1, 1.6, 1.6, 0, SURF_STONE);
    p.chain3D(
      cfg.cx,
      ringY,
      cfg.cz + 3,
      cfg.cx,
      cfg.groundY + 4,
      cfg.sz - 2,
      2.2,
      cfg.isMonumental ? 1 : 0,
      0x333b48,
      0x1a1e26,
      SURF_IRON
    );
    p.sphere(cfg.cx, ringY + 3, cfg.cz, 1.5, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    const strain = 0.05 + animState.activationProgress * 0.09;
    articulator.rotation.z = Math.sin(animState.elapsed * 3.1) * strain;
    articulator.rotation.x = Math.cos(animState.elapsed * 2.3) * (strain * 0.5);
  }
}

/**
 * 7) AncientElevatingAltarMechanism — 古代齿轮升降圣坛
 */
export class AncientElevatingAltarMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_ancient_elevating_altar',
      nameZh: '供贽青铜齿轮升降古圣坛',
      nameEn: 'Ancient Gear-Driven Elevating Sanctuary Altar',
      category: 'ritual_machinery',
      baseGrid: [28, 28, 28],
      articulatorPivotNorm: { x: 0.5, y: 0.35, z: 0.5 },
      stonePalette: [0x827c70, 0x6e685d, 0x968f82],
      mortarHex: 0x3e3a33,
      runeHex: 0xfbbf24,
      tags: ['ritual_machinery', 'altar', 'elevating_platform'],
      loreZh: '四角耸立圣徽导轨柱的远古升降祭坛，嵌入供奉信物后青铜螺杆缓缓托起圣火核心。',
      interactionSpec: {
        skillZh: '宗教或历史',
        dc: 13,
        actionPromptZh: '转动四象青铜螺杆，升起远古供贽圣火核心台',
        tacticalEffectZh: '赋予全队圣域庇护光环并破除古战场死灵瘴气',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const r0 = Math.min(cfg.cx, cfg.cz) - 2;
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, r0, r0 - 1.5, this.stoneFn(cfg.seedInt), SURF_STONE);
    // 4 corner guide pillars with bronze gear racks
    const off = Math.max(4, r0 - 3);
    for (const [dx, dz] of [[-off, -off], [off, -off], [-off, off], [off, off]]) {
      const px = cfg.cx + dx;
      const pz = cfg.cz + dz;
      p.box(px - 1, gy + 4, pz - 1, px + 1, cfg.sy - 5, pz + 1, this.stoneFn(cfg.seedInt), SURF_STONE);
      p.box(px, gy + 4, pz, px, cfg.sy - 4, pz, this.bronzeFn(), SURF_BRONZE);
      p.set(px, cfg.sy - 3, pz, this.runeHex, SURF_EMISSIVE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const rPlat = Math.max(4, Math.min(cfg.cx, cfg.cz) - 6);
    // Elevating bronze-rimmed marble dais + central sacred chalice flame
    p.cylinder(cfg.cx, cfg.cz, gy + 5, gy + 8, rPlat - 1.5, rPlat, this.stoneFn(cfg.seedInt + 9), SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 8, gy + 9, rPlat + 0.4, rPlat + 0.4, this.bronzeFn(), SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, gy + 9, gy + 13, 2.2, 3.0, this.bronzeFn(), SURF_BRONZE);
    p.sphere(cfg.cx, gy + 15, cfg.cz, 2.2, 0xfff3b0, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const lift = animState.activationProgress * (cfg.heightAboveGroundM * 0.34);
    articulator.position.y = cfg.heightAboveGroundM * 0.35 + lift;
    articulator.rotation.y = animState.elapsed * 0.35;
  }
}

/**
 * 8) CounterweightTrebuchetMechanism — 重锤配重攻城投石机
 */
export class CounterweightTrebuchetMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_counterweight_trebuchet',
      nameZh: '重锤配重破城巨型投石机',
      nameEn: 'Counterweight Siege Trebuchet',
      category: 'siege_weapon',
      baseGrid: [26, 36, 34],
      articulatorPivotNorm: { x: 0.5, y: 0.62, z: 0.45 },
      tags: ['siege_weapon', 'artillery', 'trebuchet'],
      loreZh: '双A字老橡木巨架支撑长抛竿与满载铅铁矿石的铆接配重箱，可向百米外砸落燃火巨岩。',
      interactionSpec: {
        skillZh: '运动或工程',
        dc: 14,
        actionPromptZh: '敲落冷铁掣索销钉，释放数吨配重箱抛射火油巨石',
        tacticalEffectZh: '轰击远距离重甲目标或砸塌敌军掩体工事',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const axZ = Math.round(cfg.sz * 0.45);
    const axleY = gy + Math.round((cfg.sy - gy) * 0.62);
    // Timber base sills
    p.box(4, gy + 1, 3, 6, gy + 3, cfg.sz - 4, this.timberFn('z'), SURF_TIMBER);
    p.box(cfg.sx - 7, gy + 1, 3, cfg.sx - 5, gy + 3, cfg.sz - 4, this.timberFn('z'), SURF_TIMBER);
    // Twin A-frame trestle legs converging on iron main axle
    for (const lx of [5, cfg.sx - 6]) {
      p.line3D(lx, gy + 3, 4, lx, axleY, axZ, 1.1, this.timberFn('y'), SURF_TIMBER);
      p.line3D(lx, gy + 3, cfg.sz - 5, lx, axleY, axZ, 1.1, this.timberFn('y'), SURF_TIMBER);
      p.box(lx, Math.round((gy + axleY) * 0.5), 7, lx, Math.round((gy + axleY) * 0.5) + 1, cfg.sz - 8, this.timberFn('z'), SURF_TIMBER);
    }
    p.box(4, axleY, axZ - 1, cfg.sx - 5, axleY + 1, axZ + 1, this.ironFn(), SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const axZ = Math.round(cfg.sz * 0.45);
    const axleY = gy + Math.round((cfg.sy - gy) * 0.62);
    // Long throwing arm + riveted iron-bound counterweight hopper at front + flaming boulder at rear
    p.line3D(cfg.cx, axleY + 3, axZ - 7, cfg.cx, axleY - 5, cfg.sz - 3, 1.2, this.timberFn('z'), SURF_TIMBER);
    p.box(cfg.cx - 3, axleY - 5, axZ - 9, cfg.cx + 3, axleY + 1, axZ - 5, this.ironFn(), SURF_IRON);
    p.box(cfg.cx - 2, axleY - 4, axZ - 8, cfg.cx + 2, axleY, axZ - 6, this.timberFn('x'), SURF_TIMBER);
    p.sphere(cfg.cx, axleY - 5, cfg.sz - 3, 2.1, 0xd97830, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.x = -0.25 + animState.activationProgress * 1.05;
  }
}

/**
 * 9) ArcaneAegisProjectorMechanism — 奥术天穹护盾发生器
 */
export class ArcaneAegisProjectorMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_arcane_aegis_projector',
      nameZh: '三足秘银天穹护盾发生器',
      nameEn: 'Mithril Tripod Arcane Aegis Projector',
      category: 'arcane_device',
      baseGrid: [24, 30, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.58, z: 0.5 },
      stonePalette: [0x4e5966, 0x3b444f, 0x667382],
      runeHex: 0x7da188,
      tags: ['arcane_device', 'aegis_ward', 'defense'],
      loreZh: '星陨议会研发的三足秘银导魔棱镜塔，展开穹顶力场即可抵御巨龙吐息与陨星轰击。',
      interactionSpec: {
        skillZh: '奥秘',
        dc: 13,
        actionPromptZh: '注入魔力激活三足聚焦棱镜，撑开天穹反吐息护盾',
        tacticalEffectZh: '为阵地撑起大范围元素减伤力场护罩',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const r0 = Math.min(cfg.cx, cfg.cz) - 2;
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, r0, r0 - 1, this.stoneFn(cfg.seedInt), SURF_STONE);
    // 3 curved iron/bronze conductor claws converging upward
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const bx = Math.round(cfg.cx + Math.cos(ang) * (r0 - 2));
      const bz = Math.round(cfg.cz + Math.sin(ang) * (r0 - 2));
      const tx = Math.round(cfg.cx + Math.cos(ang) * 4);
      const tz = Math.round(cfg.cz + Math.sin(ang) * 4);
      p.line3D(bx, gy + 4, bz, tx, cfg.sy - 7, tz, 1.0, this.ironFn(), SURF_IRON);
      p.set(tx, cfg.sy - 6, tz, this.bronzeFn(), SURF_BRONZE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const cy = cfg.groundY + Math.round((cfg.sy - cfg.groundY) * 0.58);
    // Floating octahedron aegis crystal & dual orthogonal ward rings
    for (let dy = -4; dy <= 4; dy++) {
      const r = Math.max(0.8, 3.6 - Math.abs(dy) * 0.75);
      p.cylinder(cfg.cx, cfg.cz, cy + dy, cy + dy, r, r, this.runeHex, SURF_EMISSIVE);
    }
    const rr = Math.max(5, Math.min(cfg.cx, cfg.cz) - 4);
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      p.set(Math.round(cfg.cx + Math.cos(rad) * rr), cy, Math.round(cfg.cz + Math.sin(rad) * rr), this.bronzeFn(), SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    articulator.rotation.y = -animState.elapsed * (1.2 + animState.activationProgress * 1.8);
    articulator.rotation.z = Math.sin(animState.elapsed * 1.7) * 0.14;
    articulator.position.y = cfg.heightAboveGroundM * 0.58 + Math.sin(animState.elapsed * 2.5) * 0.06;
  }
}

/**
 * 10) DwarvenOreCraneDerrickMechanism — 矮人魔晶旋臂起重木架
 */
export class DwarvenOreCraneDerrickMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_dwarven_ore_crane',
      nameZh: '矮人重型旋臂魔晶起重吊架',
      nameEn: 'Dwarven Rotary Crystal-Ore Crane Derrick',
      category: 'siege_weapon',
      baseGrid: [28, 36, 28],
      articulatorPivotNorm: { x: 0.42, y: 0.45, z: 0.5 },
      runeHex: 0xc99342,
      tags: ['excavation', 'dwarven', 'crane_derrick'],
      loreZh: '铜砧矿业公会建造的花岗岩压载旋臂起重机，铁链吊斗中满载高能紫晶原矿，可旋转投掷诱爆。',
      interactionSpec: {
        skillZh: '运动或工程',
        dc: 12,
        actionPromptZh: '推动矮人棘轮转盘，旋摆悬臂将高能魔晶矿斗砸入敌阵',
        tacticalEffectZh: '旋转吊臂引发大范围奥术晶簇爆震',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const mx = Math.round(cfg.sx * 0.42);
    p.box(3, gy + 1, 4, mx + 5, gy + 5, cfg.sz - 5, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.cylinder(mx, cfg.cz, gy + 5, gy + 9, 3.0, 2.4, this.ironFn(), SURF_IRON);
    p.cylinder(mx, cfg.cz, gy + 5, gy + 6, 4.0, 4.0, this.bronzeFn(), SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const mx = Math.round(cfg.sx * 0.42);
    const mastTop = cfg.sy - 3;
    const tipX = cfg.sx - 3;
    // Vertical rotating king-post mast + diagonal jib boom + iron tie-rod + suspended crystal ore bucket
    p.box(mx - 1, gy + 9, cfg.cz - 1, mx + 1, mastTop - 2, cfg.cz + 1, this.timberFn('y'), SURF_TIMBER);
    p.line3D(mx + 1, gy + 12, cfg.cz, tipX, mastTop - 2, cfg.cz, 1.2, this.timberFn('x'), SURF_TIMBER);
    p.line3D(mx + 1, mastTop - 3, cfg.cz, tipX - 1, mastTop - 2, cfg.cz, 0.5, this.ironFn(), SURF_IRON);
    // Hanging iron chain + riveted ore skip filled with glowing amethyst mana crystals
    const hookY = gy + 11;
    p.chain3D(tipX - 1, mastTop - 3, cfg.cz, tipX - 1, hookY + 4, cfg.cz, 0, 0, 0x94a3b8, 0x475569, SURF_IRON);
    p.box(tipX - 3, hookY, cfg.cz - 2, tipX + 1, hookY + 3, cfg.cz + 2, this.ironFn(), SURF_IRON);
    p.box(tipX - 2, hookY + 3, cfg.cz - 1, tipX, hookY + 4, cfg.cz + 1, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y =
      Math.sin(animState.elapsed * 0.55) * 0.45 + animState.activationProgress * 0.85;
  }
}

/**
 * 11) SluiceFloodgateWheelMechanism — 千斤断流石闸与止水转轮
 */
export class SluiceFloodgateWheelMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_sluice_floodgate_wheel',
      nameZh: '暗渠千斤断流石闸与青铜止水轮',
      nameEn: 'Heavy Sluice Floodgate & Bronze Handwheel',
      category: 'fortress_gate',
      baseGrid: [28, 30, 18],
      articulatorPivotNorm: { x: 0.5, y: 0.72, z: 0.5 },
      runeHex: 0x7ea1a6,
      tags: ['fortress_gate', 'sluice', 'water_control'],
      loreZh: '用于截断银汞毒潮与护城暗河的包铁花岗岩水闸，顶梁铸有大直径青铜螺杆手轮。',
      interactionSpec: {
        skillZh: '运动',
        dc: 13,
        actionPromptZh: '全力旋动顶梁青铜止水大转轮，砸落千斤花岗岩断流闸',
        tacticalEffectZh: '截断剧毒暗渠或泄洪冲垮敌军前锋阵型',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 4;
    // Left & right sluice channel stone piers + iron screw frame
    p.box(3, gy + 1, 3, 7, topY, cfg.sz - 4, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.box(cfg.sx - 8, gy + 1, 3, cfg.sx - 4, topY, cfg.sz - 4, this.stoneFn(cfg.seedInt + 5), SURF_STONE);
    p.box(3, topY - 2, 3, cfg.sx - 4, topY + 1, cfg.sz - 4, this.ironFn(), SURF_IRON);
    // Heavy granite-and-iron sluice slab inside channel guides
    p.box(8, gy + 2, cfg.cz - 1, cfg.sx - 9, topY - 5, cfg.cz + 1, this.stoneFn(cfg.seedInt + 11), SURF_STONE);
    p.box(8, gy + 4, cfg.cz - 2, cfg.sx - 9, gy + 5, cfg.cz + 2, this.ironFn(), SURF_IRON);
    p.box(cfg.cx, gy + 6, cfg.cz, cfg.cx, topY + 1, cfg.cz, this.ironFn(), SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const wy = cfg.sy - 2;
    const r = Math.max(4, Math.round(cfg.sx * 0.2));
    // Large spoked bronze handwheel atop the screw shaft
    p.cylinder(cfg.cx, cfg.cz, wy - 1, wy, r, r, this.bronzeFn(), SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, wy - 1, wy, r - 1.5, r - 1.5, 0, SURF_STONE);
    p.box(cfg.cx - r, wy - 1, cfg.cz, cfg.cx + r, wy, cfg.cz, this.bronzeFn(), SURF_BRONZE);
    p.box(cfg.cx, wy - 1, cfg.cz - r, cfg.cx, wy, cfg.cz + r, this.bronzeFn(), SURF_BRONZE);
    p.set(cfg.cx, wy + 1, cfg.cz, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y = animState.elapsed * (0.5 + animState.activationProgress * 3.5);
  }
}

/**
 * 12) WarhornSignalBrazierMechanism — 军团盘角战号烽火台
 */
export class WarhornSignalBrazierMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_warhorn_signal_brazier',
      nameZh: '边防军团盘角铜号与狼烟烽火台',
      nameEn: 'Legion Warhorn & Signal Brazier Tower',
      category: 'ritual_machinery',
      baseGrid: [24, 30, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.65, z: 0.5 },
      runeHex: 0xff8800,
      tags: ['signal_beacon', 'reinforcements', 'brazier'],
      loreZh: '设于边塞高地的石砌狼烟台与盘羊巨型青铜战号，吹响号角点燃烽火即可召集巡林卫与公会援军。',
      interactionSpec: {
        skillZh: '表演或体质',
        dc: 12,
        actionPromptZh: '点燃松脂烽火盆并吹响盘角青铜巨号召唤联军',
        tacticalEffectZh: '鼓舞全场友军士气并召来边防骑士弩手协防齐射',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const midY = gy + Math.round((cfg.sy - gy) * 0.48);
    // Battered stone watch-brazier pedestal
    p.box(4, gy + 1, 4, cfg.sx - 5, midY, cfg.sz - 5, this.stoneFn(cfg.seedInt), SURF_STONE);
    // Forged iron fire basket & blazing signal beacon fire
    p.cylinder(cfg.cx, cfg.cz - 2, midY + 1, midY + 5, 3.5, 4.8, this.ironFn(), SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz - 2, midY + 5, midY + 10, 3.4, 0.8, 0xff7b00, SURF_EMISSIVE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const hy = gy + Math.round((cfg.sy - gy) * 0.56);
    // Sweeping curved bronze warhorn mounted on iron yoke facing outward (+Z)
    p.box(cfg.cx - 1, hy - 3, cfg.cz + 3, cfg.cx + 1, hy, cfg.cz + 4, this.ironFn(), SURF_IRON);
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const hz = cfg.cz + 1 + Math.round(t * 7);
      const curY = hy + Math.round(Math.sin(t * Math.PI * 0.8) * 3);
      const rad = 0.9 + t * 2.2;
      p.cylinder(cfg.cx, hz, curY, curY + 1, rad, rad, this.bronzeFn(), SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState) {
    const vib = animState.activationProgress * Math.sin(animState.elapsed * 14.0) * 0.04;
    articulator.rotation.y = Math.sin(animState.elapsed * 0.6) * 0.12 + vib;
  }
}

/**
 * 13) PendulumGuillotineArchMechanism — 钟摆寒铁巨刃断头拱门
 */
export class PendulumGuillotineArchMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_pendulum_guillotine_arch',
      nameZh: '哥特尖拱钟摆寒铁断头巨刃',
      nameEn: 'Gothic Arch Pendulum Guillotine Blade',
      category: 'battlefield_hazard',
      baseGrid: [32, 34, 16],
      articulatorPivotNorm: { x: 0.5, y: 0.78, z: 0.5 },
      tags: ['battlefield_hazard', 'pendulum_blade', 'gauntlet'],
      loreZh: '横跨废墟回廊的哥特石拱机关门，顶轴悬挂新月形寒铁重刃，借钟摆惯性斩断踏入拱门的一切生灵。',
      interactionSpec: {
        skillZh: '盗贼工具或体操',
        dc: 14,
        actionPromptZh: '投掷冷铁楔钉卡住顶梁钟摆棘轮轴承',
        tacticalEffectZh: '锁死钟摆巨刃安全通行，或释放巨刃重创追击魔物',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 3;
    p.box(2, gy + 1, 3, 6, topY - 3, cfg.sz - 4, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.box(cfg.sx - 7, gy + 1, 3, cfg.sx - 3, topY - 3, cfg.sz - 4, this.stoneFn(cfg.seedInt + 3), SURF_STONE);
    p.box(2, topY - 3, 3, cfg.sx - 3, topY, cfg.sz - 4, this.stoneFn(cfg.seedInt + 9), SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, topY - 3, topY - 1, 2.2, 2.2, this.bronzeFn(), SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 5;
    const bladeY = gy + 7;
    // Forged pendulum rod & crescent cold-iron guillotine blade
    p.box(cfg.cx, bladeY + 3, cfg.cz, cfg.cx, topY, cfg.cz, this.ironFn(), SURF_IRON);
    const halfBlade = Math.max(4, Math.round(cfg.sx * 0.22));
    for (let dx = -halfBlade; dx <= halfBlade; dx++) {
      const curve = Math.round((dx * dx) / Math.max(3, halfBlade));
      p.box(cfg.cx + dx, bladeY + curve, cfg.cz, cfg.cx + dx, bladeY + curve + 3, cfg.cz, 0xcbd5e1, SURF_IRON);
    }
  }

  applyKinematicAnimation(articulator, animState) {
    const amp = 0.62 * (1.0 - animState.activationProgress * 0.85);
    articulator.rotation.z = Math.sin(animState.elapsed * 2.4) * amp;
  }
}

/**
 * 14) AstralSunMirrorDialMechanism — 星陨折光聚阳铜镜台
 */
export class AstralSunMirrorDialMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_astral_sun_mirror_dial',
      nameZh: '星陨黄铜叉架折光聚阳镜台',
      nameEn: 'Starfall Heliostat Sun-Mirror Dial',
      category: 'arcane_device',
      baseGrid: [24, 28, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.54, z: 0.5 },
      runeHex: 0xe6cf95,
      tags: ['arcane_device', 'light_refraction', 'heliostat'],
      loreZh: '嵌有周天刻度盘的黄铜叉架折光圆镜，可将天光汇聚成炽白破暗光束，驱散赤雾与亡灵暗影。',
      interactionSpec: {
        skillZh: '奥秘或察觉',
        dc: 13,
        actionPromptZh: '旋转星盘方位角与俯仰铜环，将聚阳光束射向暗影核心',
        tacticalEffectZh: '发射日光折射脉冲驱散迷雾并致盲深渊魔物',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const r0 = Math.min(cfg.cx, cfg.cz) - 3;
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, r0, r0 - 1, this.stoneFn(cfg.seedInt), SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 6, 3.2, 2.4, this.bronzeFn(), SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const cy = cfg.groundY + Math.round((cfg.sy - cfg.groundY) * 0.54);
    const rMirror = Math.max(4, Math.min(cfg.cx, cfg.cz) - 5);
    // Bronze U-fork yoke + polished golden-sun mirror disc
    p.box(cfg.cx - rMirror - 1, cy - rMirror, cfg.cz, cfg.cx + rMirror + 1, cy - rMirror + 1, cfg.cz, this.bronzeFn(), SURF_BRONZE);
    p.box(cfg.cx - rMirror - 1, cy - rMirror, cfg.cz, cfg.cx - rMirror, cy + 1, cfg.cz, this.bronzeFn(), SURF_BRONZE);
    p.box(cfg.cx + rMirror, cy - rMirror, cfg.cz, cfg.cx + rMirror + 1, cy + 1, cfg.cz, this.bronzeFn(), SURF_BRONZE);
    for (let dy = -rMirror + 1; dy <= rMirror - 1; dy++) {
      for (let dx = -rMirror + 1; dx <= rMirror - 1; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= (rMirror - 1) * (rMirror - 1)) {
          const isRim = d2 >= (rMirror - 2.2) * (rMirror - 2.2);
          p.set(cfg.cx + dx, cy + dy, cfg.cz, isRim ? this.bronzeFn() : this.runeHex, isRim ? SURF_BRONZE : SURF_EMISSIVE);
        }
      }
    }
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y = Math.sin(animState.elapsed * 0.5) * 0.4 + animState.activationProgress * 0.75;
    articulator.rotation.x = -0.22 + animState.activationProgress * 0.18;
  }
}

/* ============================================================================
 * 5. Catalog Registration, Factory & Seed-Driven Battlefield Assembler
 * ========================================================================== */


// 15. CoastalHarborCapstanCraneMechanism (海岸码头旋转绞盘货运大吊车)
export class CoastalHarborCapstanCraneMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_coastal_harbor_capstan_crane',
      nameZh: '海岸码头旋转绞盘货运大吊车',
      nameEn: 'Coastal Harbor Capstan Cargo Crane',
      category: 'industrial_hoist',
      minFoundationSkirtM: 1.5,
      baseGrid: [26, 30, 28],
      articulatorPivotNorm: { x: 0.5, y: 0.24, z: 0.36 },
      stonePalette: [0x677078, 0x545d66, 0x7b858e, 0x434a52],
      mortarHex: 0x2a3036,
      timberPalette: [0x6f4a2b, 0x593a20, 0x845a36],
      ironPalette: [0x2e3540, 0x222830, 0x414a58],
      bronzePalette: [0xc69738, 0xa57a24, 0xdfb14e],
      runeHex: 0xfbbf24,
      tags: ['industrial_hoist', 'coastal_harbor', 'capstan_crane', 'cargo_port'],
      loreZh: '灰港与南境海湾花岗岩栈桥上的四柄绞盘旋转大吊车，以青铜转盘与铁箍橡木斜臂起吊海船重桶与货箱。',
      interactionSpec: {
        skillZh: '运动或工程',
        dc: 12,
        actionPromptZh: '推动四柄海港绞盘旋转货运吊臂，将悬吊重货箱摆向栈桥或海船甲板',
        tacticalEffectZh: '旋转吊臂开辟海港甲板登船通道，或砸落货箱阻断敌军冲锋',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const mastZ = Math.max(6, Math.round(cfg.sz * 0.36));
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Sea-weathered granite quay pier & stepped stone turret collar
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 3, cfg.sz - 4, sFn, SURF_STONE);
    p.cylinder(cfg.cx, mastZ, gy + 3, gy + 6, 4.4, 3.8, sFn, SURF_STONE);
    // Bronze slewing turntable ring & iron bearing collar
    p.cylinder(cfg.cx, mastZ, gy + 6, gy + 7, 3.4, 3.2, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, mastZ, gy + 7, gy + 8, 2.4, 2.2, iFn, SURF_IRON);

    // Harbor cast-iron mooring bollards & coiled anchor chain on quay edge
    p.cylinder(5, cfg.sz - 6, gy + 3, gy + 6, 1.3, 1.6, iFn, SURF_IRON);
    p.cylinder(cfg.sx - 6, cfg.sz - 6, gy + 3, gy + 6, 1.3, 1.6, iFn, SURF_IRON);
    p.chain3D(5, gy + 5, cfg.sz - 6, cfg.cx - 4, gy + 4, mastZ + 2, 1.2, 0, 0x3b4350, 0x576173, SURF_IRON);

    // Dockside storm lantern post
    const lx = cfg.sx - 6;
    const lz = 6;
    p.box(lx, gy + 3, lz, lx, gy + 10, lz, iFn, SURF_IRON);
    p.box(lx - 1, gy + 10, lz - 1, lx + 1, gy + 12, lz + 1, bFn, SURF_BRONZE);
    p.set(lx, gy + 11, lz, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      p.box(2, gy + 1, 4, 4, gy + 5, cfg.sz - 5, sFn, SURF_STONE);
      p.box(cfg.sx - 5, gy + 1, 4, cfg.sx - 3, gy + 5, cfg.sz - 5, sFn, SURF_STONE);
      p.box(5, gy + 3, 6, 5, gy + 11, 6, iFn, SURF_IRON);
      p.set(5, gy + 12, 6, this.runeHex, SURF_EMISSIVE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const mastZ = Math.max(6, Math.round(cfg.sz * 0.36));
    const topY = cfg.sy - 3;
    const tipZ = cfg.sz - 3;
    const tFnY = this.timberFn('y');
    const tFnZ = this.timberFn('z');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Rotating king-post oak mast with forged-iron hoops
    p.box(cfg.cx - 1, gy + 7, mastZ - 1, cfg.cx + 1, topY - 3, mastZ + 1, tFnY, SURF_TIMBER);
    p.box(cfg.cx - 2, gy + 9, mastZ - 2, cfg.cx + 2, gy + 10, mastZ + 2, bFn, SURF_BRONZE);
    p.box(cfg.cx - 1, Math.round((gy + topY) * 0.52), mastZ - 1, cfg.cx + 1, Math.round((gy + topY) * 0.52) + 1, mastZ + 1, iFn, SURF_IRON);

    // Four-bar harbor capstan push-bars around lower drum
    const capY = gy + 10;
    p.line3D(cfg.cx - 5, capY, mastZ, cfg.cx + 5, capY, mastZ, 0.5, this.timberFn('x'), SURF_TIMBER);
    p.line3D(cfg.cx, capY, mastZ - 5, cfg.cx, capY, mastZ + 5, 0.5, tFnZ, SURF_TIMBER);

    // Rear counterweight tail box & angled forward harbor jib boom
    p.box(cfg.cx - 2, gy + 13, Math.max(2, mastZ - 6), cfg.cx + 2, gy + 16, mastZ - 2, this.stoneFn(cfg.seedInt + 9), SURF_STONE);
    p.line3D(cfg.cx, topY - 5, mastZ, cfg.cx, topY, tipZ, 1.1, tFnZ, SURF_TIMBER);
    p.line3D(cfg.cx, gy + 12, mastZ + 1, cfg.cx, topY - 2, Math.round((mastZ + tipZ) * 0.62), 0.9, tFnZ, SURF_TIMBER);
    // Top iron tie-rod & bronze pulley sheave at boom tip
    p.line3D(cfg.cx, topY - 3, mastZ, cfg.cx, topY, tipZ - 1, 0.4, iFn, SURF_IRON);
    p.box(cfg.cx - 1, topY - 1, tipZ - 1, cfg.cx + 1, topY + 1, tipZ + 1, bFn, SURF_BRONZE);

    // Hoist cable & suspended iron-strapped sea cargo crate
    const crateTopY = gy + 13;
    p.line3D(cfg.cx, topY - 1, tipZ, cfg.cx, crateTopY, tipZ, 0.5, iFn, SURF_IRON);
    p.box(cfg.cx - 2, crateTopY - 4, tipZ - 2, cfg.cx + 2, crateTopY, tipZ + 2, tFnY, SURF_TIMBER);
    p.box(cfg.cx - 2, crateTopY - 4, tipZ - 2, cfg.cx + 2, crateTopY - 3, tipZ + 2, iFn, SURF_IRON);
    p.box(cfg.cx - 2, crateTopY, tipZ - 2, cfg.cx + 2, crateTopY, tipZ + 2, iFn, SURF_IRON);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y =
      -0.38 + animState.activationProgress * 1.48 + Math.sin(animState.elapsed * 0.55) * 0.04;
    articulator.rotation.x = animState.activationProgress * 0.035;
  }
}

// 16. HighwayTollBarrierGateMechanism (官道/车路配重升降拦马税关横木架)
export class HighwayTollBarrierGateMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_highway_toll_barrier_gate',
      nameZh: '官道配重升降拦马税关横木架',
      nameEn: 'Highway Counterweight Toll Barrier Gate',
      category: 'fortification_gate',
      minFoundationSkirtM: 1.5,
      baseGrid: [32, 22, 18],
      articulatorPivotNorm: { x: 0.24, y: 0.4, z: 0.5 },
      stonePalette: [0x78736a, 0x635f57, 0x8c867c, 0x504c46],
      mortarHex: 0x33302c,
      timberPalette: [0x7c4d2b, 0x623b1f, 0x966139],
      ironPalette: [0x303640, 0x232830, 0x454e5c],
      bronzePalette: [0xc99a38, 0xa87d24, 0xe3b652],
      runeHex: 0xf59e0b,
      tags: ['fortification_gate', 'highway_checkpoint', 'toll_barrier', 'road_network'],
      loreZh: '四级王室官道与商队车路咽喉处的配重升降拦马横木，配铸铁配重箱与税关风灯，验明商队路引后抬杆放行。',
      interactionSpec: {
        skillZh: '游说或巧手',
        dc: 11,
        actionPromptZh: '拨开税关棘轮插销压下石铁配重箱，抬起官道拦马横木',
        tacticalEffectZh: '开启或封锁官道车马关卡，阻滞敌方骑兵冲锋或放行商队驮马',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const pivotX = Math.max(5, Math.round(cfg.sx * 0.24));
    const catchX = cfg.sx - 5;
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Left main masonry toll-gate pivot pillar & iron trunnion fork
    p.box(pivotX - 2, gy + 1, cfg.cz - 3, pivotX + 2, gy + 7, cfg.cz + 3, sFn, SURF_STONE);
    p.box(pivotX - 1, gy + 7, cfg.cz - 2, pivotX - 1, gy + 10, cfg.cz + 2, iFn, SURF_IRON);
    p.box(pivotX + 1, gy + 7, cfg.cz - 2, pivotX + 1, gy + 10, cfg.cz + 2, iFn, SURF_IRON);
    p.set(pivotX, gy + 5, cfg.cz + 3, bFn, SURF_BRONZE);

    // Right stone catch-post & iron rest cradle
    p.box(catchX - 1, gy + 1, cfg.cz - 2, catchX + 1, gy + 7, cfg.cz + 2, sFn, SURF_STONE);
    p.box(catchX - 1, gy + 7, cfg.cz - 2, catchX + 1, gy + 9, cfg.cz - 2, iFn, SURF_IRON);
    p.box(catchX - 1, gy + 7, cfg.cz + 2, catchX + 1, gy + 9, cfg.cz + 2, iFn, SURF_IRON);

    // Toll lantern bracket on main pier
    p.box(pivotX, gy + 10, cfg.cz + 2, pivotX, gy + 13, cfg.cz + 3, iFn, SURF_IRON);
    p.box(pivotX - 1, gy + 12, cfg.cz + 3, pivotX + 1, gy + 14, cfg.cz + 4, bFn, SURF_BRONZE);
    p.set(pivotX, gy + 13, cfg.cz + 4, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      // Sentry guard booth plinth & roadside anti-cavalry iron bollards
      p.box(2, gy + 1, 2, pivotX + 3, gy + 9, cfg.cz - 3, sFn, SURF_STONE);
      p.box(2, gy + 9, 2, pivotX + 3, gy + 11, cfg.cz - 3, this.timberFn('x'), SURF_TIMBER);
      p.cylinder(catchX + 2, cfg.cz + 3, gy + 1, gy + 6, 1.2, 0.8, iFn, SURF_IRON);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const pivotX = Math.max(5, Math.round(cfg.sx * 0.24));
    const catchX = cfg.sx - 4;
    const beamY = cfg.groundY + Math.round((cfg.sy - cfg.groundY) * 0.4);
    const tFn = this.timberFn('x');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Counterweight stone-and-iron tail chest on left of pivot
    const tailX0 = Math.max(1, pivotX - 6);
    p.box(tailX0, beamY - 2, cfg.cz - 2, pivotX - 2, beamY + 2, cfg.cz + 2, iFn, SURF_IRON);
    p.box(tailX0 + 1, beamY - 1, cfg.cz - 1, pivotX - 3, beamY + 1, cfg.cz + 1, this.stoneFn(cfg.seedInt + 11), SURF_STONE);

    // Long highway toll drop-bar boom with alternating iron bands & anti-cavalry spikes
    p.box(tailX0, beamY, cfg.cz - 1, catchX, beamY + 1, cfg.cz + 1, tFn, SURF_TIMBER);
    for (let x = pivotX + 2; x <= catchX - 2; x += 3) {
      p.box(x, beamY, cfg.cz - 1, x, beamY + 1, cfg.cz + 1, (x & 1) === 0 ? iFn : bFn, (x & 1) === 0 ? SURF_IRON : SURF_BRONZE);
      p.set(x, beamY + 2, cfg.cz, iFn, SURF_IRON);
    }

    // Hanging brass warning lantern under mid-boom
    const midX = Math.round((pivotX + catchX) * 0.55);
    p.set(midX, beamY - 1, cfg.cz, iFn, SURF_IRON);
    p.box(midX - 1, beamY - 3, cfg.cz, midX + 1, beamY - 2, cfg.cz, bFn, SURF_BRONZE);
    p.set(midX, beamY - 3, cfg.cz, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.z =
      animState.activationProgress * 1.16 + Math.sin(animState.elapsed * 1.3) * 0.012;
  }
}

// 17. VolcanicMagmaSluiceChannelMechanism (活火山与烬冠教团黑曜熔岩闸门导流槽)
export class VolcanicMagmaSluiceChannelMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_volcanic_magma_sluice_channel',
      nameZh: '黑曜熔岩闸门导流槽机关',
      nameEn: 'Volcanic Obsidian Magma Sluice Channel',
      category: 'hazard_trap',
      minFoundationSkirtM: 1.5,
      baseGrid: [24, 26, 30],
      articulatorPivotNorm: { x: 0.5, y: 0.42, z: 0.5 },
      stonePalette: [0x241f26, 0x19151c, 0x322b36, 0x120f14],
      mortarHex: 0x3b2219,
      timberPalette: [0x3d2419, 0x2b1810, 0x4f3022],
      ironPalette: [0x26252b, 0x1a191f, 0x383640],
      bronzePalette: [0xb86f28, 0x945318, 0xd68938],
      runeHex: 0xc95a26,
      tags: ['hazard_trap', 'volcanic_caldera', 'cinder_crown_cult', 'magma_sluice'],
      loreZh: '裂冠活火山与烬冠教团祭坛的黑曜石导流熔岩槽，旋动赤铜螺杆升起黑铁闸板即可倾泻炽热岩浆洪流。',
      interactionSpec: {
        skillZh: '运动或奥秘',
        dc: 14,
        actionPromptZh: '转动黑曜导流架顶部的赤铜螺杆轮，起降黑铁熔岩断流闸板',
        tacticalEffectZh: '截断或倾泻活火山岩浆火渠，焚烧敌阵或开辟渡槽通路',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Obsidian magma aqueduct walls along Z & glowing molten magma channel bed
    p.box(3, gy + 1, 2, 7, gy + 7, cfg.sz - 3, sFn, SURF_STONE);
    p.box(cfg.sx - 8, gy + 1, 2, cfg.sx - 4, gy + 7, cfg.sz - 3, sFn, SURF_STONE);
    p.box(8, gy + 1, 2, cfg.sx - 9, gy + 2, cfg.sz - 3, sFn, SURF_STONE);
    for (let z = 2; z <= cfg.sz - 3; z++) {
      for (let x = 8; x <= cfg.sx - 9; x++) {
        const magmaHex = ((x + z) % 3 === 0) ? 0xe09a3e : this.runeHex;
        p.set(x, gy + 3, z, magmaHex, SURF_EMISSIVE);
      }
    }

    // Twin obsidian & black-iron sluice gate towers straddling z = cz
    p.box(3, gy + 7, cfg.cz - 3, 7, cfg.sy - 4, cfg.cz + 3, sFn, SURF_STONE);
    p.box(cfg.sx - 8, gy + 7, cfg.cz - 3, cfg.sx - 4, cfg.sy - 4, cfg.cz + 3, sFn, SURF_STONE);
    // Vertical iron gate guide slots & top black-iron screw header beam
    p.box(7, gy + 3, cfg.cz - 1, 7, cfg.sy - 4, cfg.cz + 1, iFn, SURF_IRON);
    p.box(cfg.sx - 8, gy + 3, cfg.cz - 1, cfg.sx - 8, cfg.sy - 4, cfg.cz + 1, iFn, SURF_IRON);
    p.box(3, cfg.sy - 4, cfg.cz - 2, cfg.sx - 4, cfg.sy - 2, cfg.cz + 2, iFn, SURF_IRON);

    // Cinder Crown horned cult crests & ember veins
    p.box(5, cfg.sy - 3, cfg.cz - 2, 5, cfg.sy - 1, cfg.cz - 2, bFn, SURF_BRONZE);
    p.box(cfg.sx - 6, cfg.sy - 3, cfg.cz - 2, cfg.sx - 6, cfg.sy - 1, cfg.cz - 2, bFn, SURF_BRONZE);
    p.set(5, gy + 11, cfg.cz + 3, this.runeHex, SURF_EMISSIVE);
    p.set(cfg.sx - 6, gy + 11, cfg.cz + 3, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      p.cylinder(5, 5, gy + 7, gy + 13, 1.8, 0.7, sFn, SURF_STONE);
      p.cylinder(cfg.sx - 6, 5, gy + 7, gy + 13, 1.8, 0.7, sFn, SURF_STONE);
      p.set(5, gy + 13, 5, 0xe09a3e, SURF_EMISSIVE);
      p.set(cfg.sx - 6, gy + 13, 5, 0xe09a3e, SURF_EMISSIVE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Heavy black-iron & bronze-ribbed magma floodgate slab
    const gateTop = gy + Math.round((cfg.sy - gy) * 0.56);
    p.box(8, gy + 3, cfg.cz - 1, cfg.sx - 9, gateTop, cfg.cz + 1, iFn, SURF_IRON);
    p.box(8, gy + 4, cfg.cz - 1, cfg.sx - 9, gy + 5, cfg.cz + 1, bFn, SURF_BRONZE);
    p.box(8, gateTop - 1, cfg.cz - 1, cfg.sx - 9, gateTop, cfg.cz + 1, bFn, SURF_BRONZE);
    // Glowing magma vent slits in gate face
    p.box(cfg.cx - 2, gy + 7, cfg.cz - 1, cfg.cx - 2, gateTop - 3, cfg.cz + 1, this.runeHex, SURF_EMISSIVE);
    p.box(cfg.cx + 2, gy + 7, cfg.cz - 1, cfg.cx + 2, gateTop - 3, cfg.cz + 1, this.runeHex, SURF_EMISSIVE);

    // Central vertical threaded bronze lift screw & spoked handwheel
    p.box(cfg.cx, gateTop, cfg.cz, cfg.cx, cfg.sy - 2, cfg.cz, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, cfg.sy - 2, cfg.sy - 1, 3.2, 3.2, bFn, SURF_BRONZE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    const tremor = animState.activationProgress * Math.sin(animState.elapsed * 7.5) * 0.012;
    articulator.position.y =
      baseY + animState.activationProgress * cfg.heightAboveGroundM * 0.34 + tremor;
  }
}

// 18. OrcishCoveredBatteringRamMechanism (赤牙兽人军团包铁羊头攻城撞车)
export class OrcishCoveredBatteringRamMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_orcish_covered_battering_ram',
      nameZh: '赤牙兽人包铁羊头攻城撞车',
      nameEn: 'Crimson-Fang Orcish Covered Battering Ram',
      category: 'siege_weapon',
      minFoundationSkirtM: 1.5,
      baseGrid: [24, 24, 32],
      articulatorPivotNorm: { x: 0.5, y: 0.64, z: 0.5 },
      stonePalette: [0x59524a, 0x47413a, 0x6b6359, 0x38332d],
      mortarHex: 0x26221e,
      timberPalette: [0x59361f, 0x422715, 0x704629],
      ironPalette: [0x2b2f36, 0x1e2126, 0x3e444f],
      bronzePalette: [0xb57b2a, 0x915f1b, 0xd1943b],
      runeHex: 0xb85032,
      tags: ['siege_weapon', 'crimson_fang_orcs', 'battering_ram', 'hostile_siege'],
      loreZh: '赤牙兽人军团以百年铁木、包铁斜顶龟甲棚与铸铜弯角羊首锤锻造的重型破城撞车，悬链摆荡可轰碎石砌城门。',
      interactionSpec: {
        skillZh: '运动或力量',
        dc: 14,
        actionPromptZh: '合力拉起悬链荡开赤牙包铁羊头撞木，猛烈轰击前方工事',
        tacticalEffectZh: '发动重型破城冲撞震碎门塞与掩体，并对前方锥形区域造成巨额钝击震荡',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const tFnZ = this.timberFn('z');
    const tFnY = this.timberFn('y');
    const iFn = this.ironFn();

    // Four heavy iron-rimmed siege wheels along left & right chassis beams
    const wheelZs = cfg.isMonumental
      ? [6, cfg.cz, cfg.sz - 7]
      : [7, cfg.sz - 8];
    for (const wz of wheelZs) {
      for (const wx of [4, cfg.sx - 5]) {
        p.box(wx, gy + 2, wz - 2, wx + (wx < cfg.cx ? 1 : -1), gy + 6, wz + 2, tFnY, SURF_TIMBER);
        p.box(wx, gy + 2, wz - 2, wx, gy + 6, wz - 2, iFn, SURF_IRON);
        p.box(wx, gy + 2, wz + 2, wx, gy + 6, wz + 2, iFn, SURF_IRON);
      }
    }

    // Chassis side sills & timber A-frame siege shed posts
    p.box(5, gy + 4, 4, 6, gy + 5, cfg.sz - 5, tFnZ, SURF_TIMBER);
    p.box(cfg.sx - 7, gy + 4, 4, cfg.sx - 6, gy + 5, cfg.sz - 5, tFnZ, SURF_TIMBER);
    for (const pz of [6, cfg.cz, cfg.sz - 7]) {
      p.box(5, gy + 5, pz, 6, gy + 12, pz + 1, tFnY, SURF_TIMBER);
      p.box(cfg.sx - 7, gy + 5, pz, cfg.sx - 6, gy + 12, pz + 1, tFnY, SURF_TIMBER);
    }

    // Pitched armored turtle-shed roof with iron plating & orcish spikes
    const roofBaseY = gy + 12;
    const halfSpan = Math.max(4, cfg.cx - 4);
    for (let step = 0; step <= halfSpan; step++) {
      const ry = roofBaseY + Math.floor(step * 0.75);
      const lx = 4 + step;
      const rx = cfg.sx - 5 - step;
      if (lx > rx || ry >= cfg.sy - 1) break;
      const surf = (step % 3 === 0) ? SURF_IRON : SURF_TIMBER;
      const colFn = (step % 3 === 0) ? iFn : tFnZ;
      p.box(lx, ry, 4, lx, ry + 1, cfg.sz - 5, colFn, surf);
      p.box(rx, ry, 4, rx, ry + 1, cfg.sz - 5, colFn, surf);
    }

    // Menacing front orcish iron tusks & war-ember braziers
    p.line3D(4, gy + 7, cfg.sz - 5, 2, gy + 10, cfg.sz - 2, 0.6, iFn, SURF_IRON);
    p.line3D(cfg.sx - 5, gy + 7, cfg.sz - 5, cfg.sx - 3, gy + 10, cfg.sz - 2, 0.6, iFn, SURF_IRON);
    p.set(5, roofBaseY + 1, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);
    p.set(cfg.sx - 6, roofBaseY + 1, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const ridgeY = gy + Math.round((cfg.sy - gy) * 0.64);
    const ramY = gy + 8;
    const tFnZ = this.timberFn('z');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Twin forged-iron suspension chains from roof ridge to battering trunk
    for (const szPos of [8, cfg.sz - 9]) {
      p.line3D(cfg.cx, ridgeY, szPos, cfg.cx, ramY + 1, szPos, 0.5, iFn, SURF_IRON);
    }

    // Massive iron-banded battering tree trunk
    p.box(cfg.cx - 1, ramY - 1, 5, cfg.cx + 1, ramY + 1, cfg.sz - 5, tFnZ, SURF_TIMBER);
    for (let z = 7; z <= cfg.sz - 7; z += 4) {
      p.box(cfg.cx - 1, ramY - 1, z, cfg.cx + 1, ramY + 1, z, iFn, SURF_IRON);
    }

    // Cast-iron & bronze curled-horn battering ram head at front end
    const headZ = cfg.sz - 4;
    p.box(cfg.cx - 2, ramY - 2, headZ - 2, cfg.cx + 2, ramY + 2, headZ + 1, iFn, SURF_IRON);
    // Curled bronze ram horns & glowing ember eyes
    p.box(cfg.cx - 3, ramY, headZ - 2, cfg.cx - 2, ramY + 2, headZ, bFn, SURF_BRONZE);
    p.box(cfg.cx + 2, ramY, headZ - 2, cfg.cx + 3, ramY + 2, headZ, bFn, SURF_BRONZE);
    p.set(cfg.cx - 1, ramY + 1, headZ + 1, this.runeHex, SURF_EMISSIVE);
    p.set(cfg.cx + 1, ramY + 1, headZ + 1, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    const idleSway = Math.sin(animState.elapsed * 1.2) * 0.045;
    const ramThrust =
      animState.activationProgress * Math.sin(animState.elapsed * 4.4 + 0.8) * 0.34 +
      animState.activationProgress * 0.14;
    articulator.rotation.x = idleSway + ramThrust;
  }
}

// 19. CorsairCoastalCannonBatteryMechanism (黑帆海盗暗礁沉船岸防古铜火炮台)
export class CorsairCoastalCannonBatteryMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_corsair_coastal_cannon_battery',
      nameZh: '黑帆海盗暗礁岸防古铜火炮台',
      nameEn: 'Blacksail Corsair Coastal Bronze Cannon Battery',
      category: 'siege_weapon',
      minFoundationSkirtM: 1.5,
      baseGrid: [24, 22, 28],
      articulatorPivotNorm: { x: 0.5, y: 0.34, z: 0.46 },
      stonePalette: [0x515860, 0x40464d, 0x646c75, 0x32373d],
      mortarHex: 0x23272b,
      timberPalette: [0x63452c, 0x4d3420, 0x78563a],
      ironPalette: [0x2c3138, 0x1f2329, 0x404752],
      bronzePalette: [0xb48832, 0x916b20, 0xd1a246],
      runeHex: 0xf97316,
      tags: ['siege_weapon', 'blacksail_pirates', 'coastal_cannon', 'naval_artillery'],
      loreZh: '黑帆海盗自沉没旗舰打捞改装的岸防重型古铜舰炮，架设于暗礁石垛与船材滑轨之上，轰击近海航道与抢滩敌军。',
      interactionSpec: {
        skillZh: '巧手或工程',
        dc: 13,
        actionPromptZh: '校准舰炮俯仰楔木并以火绳引燃古铜火门发射重型铁弹',
        tacticalEffectZh: '向目标扇区轰出高爆实心炮弹，造成范围破甲轰击与击退震荡',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnX = this.timberFn('x');
    const iFn = this.ironFn();

    // Shipwreck oak gun deck planking
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 2, cfg.sz - 4, tFnX, SURF_TIMBER);

    // Front reef-stone & timber breastwork parapet with central gun embrasure
    p.box(3, gy + 2, cfg.sz - 6, cfg.cx - 4, gy + 8, cfg.sz - 3, sFn, SURF_STONE);
    p.box(cfg.cx + 4, gy + 2, cfg.sz - 6, cfg.sx - 4, gy + 8, cfg.sz - 3, sFn, SURF_STONE);
    p.box(cfg.cx - 3, gy + 2, cfg.sz - 6, cfg.cx + 3, gy + 4, cfg.sz - 3, sFn, SURF_STONE);

    // Stacked pyramid of cast-iron cannonballs (left) & iron-hooped powder keg (right)
    p.box(4, gy + 3, 6, 7, gy + 4, 9, iFn, SURF_IRON);
    p.box(5, gy + 5, 7, 6, gy + 6, 8, iFn, SURF_IRON);
    p.cylinder(cfg.sx - 6, 7, gy + 3, gy + 7, 2.0, 2.0, this.timberFn('y'), SURF_TIMBER);
    p.cylinder(cfg.sx - 6, 7, gy + 4, gy + 4, 2.1, 2.1, iFn, SURF_IRON);
    p.cylinder(cfg.sx - 6, 7, gy + 6, gy + 6, 2.1, 2.1, iFn, SURF_IRON);

    // Smoldering linstock ignition stake
    p.box(cfg.sx - 6, gy + 3, 12, cfg.sx - 6, gy + 8, 12, iFn, SURF_IRON);
    p.set(cfg.sx - 6, gy + 9, 12, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      p.box(cfg.cx - 4, gy + 2, 5, cfg.cx - 3, gy + 3, cfg.sz - 7, iFn, SURF_IRON);
      p.box(cfg.cx + 3, gy + 2, 5, cfg.cx + 4, gy + 3, cfg.sz - 7, iFn, SURF_IRON);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const tFnZ = this.timberFn('z');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Stepped naval oak garrison carriage & four iron truck wheels
    const z0 = 7;
    const z1 = cfg.sz - 8;
    p.box(cfg.cx - 3, gy + 3, z0, cfg.cx - 2, gy + 7, z1, tFnZ, SURF_TIMBER);
    p.box(cfg.cx + 2, gy + 3, z0, cfg.cx + 3, gy + 7, z1, tFnZ, SURF_TIMBER);
    p.box(cfg.cx - 2, gy + 4, z0 + 1, cfg.cx + 2, gy + 5, z1 - 1, tFnZ, SURF_TIMBER);
    for (const wz of [z0 + 1, z1 - 1]) {
      p.box(cfg.cx - 4, gy + 2, wz - 1, cfg.cx - 4, gy + 4, wz + 1, iFn, SURF_IRON);
      p.box(cfg.cx + 4, gy + 2, wz - 1, cfg.cx + 4, gy + 4, wz + 1, iFn, SURF_IRON);
    }

    // Heavy tapered antique-bronze naval cannon barrel with reinforcing astragal rings
    const barrelY = gy + 7;
    const muzzleZ = cfg.sz - 2;
    p.sphere(cfg.cx, barrelY, z0 - 2, 1.5, bFn, SURF_BRONZE);
    for (let z = z0 - 1; z <= muzzleZ; z++) {
      const t = (z - (z0 - 1)) / Math.max(1, muzzleZ - (z0 - 1));
      const rad = 2.4 - t * 0.75;
      const isRing = z === z0 + 1 || z === Math.round((z0 + muzzleZ) * 0.5) || z >= muzzleZ - 1;
      const rEff = isRing ? rad + 0.45 : rad;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d2 = dx * dx + dy * dy;
          if (z === muzzleZ && d2 <= 0.9) {
            p.set(cfg.cx + dx, barrelY + dy, z, this.runeHex, SURF_EMISSIVE);
          } else if (d2 <= rEff * rEff) {
            p.set(cfg.cx + dx, barrelY + dy, z, bFn, SURF_BRONZE);
          }
        }
      }
    }
    // Iron trunnions & touch-hole fuse ember
    p.box(cfg.cx - 3, barrelY, Math.round((z0 + z1) * 0.5), cfg.cx + 3, barrelY, Math.round((z0 + z1) * 0.5), iFn, SURF_IRON);
    p.set(cfg.cx, barrelY + 3, z0 + 1, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseZ = (this.articulatorPivotNorm.z - 0.5) * cfg.sz * cfg.voxelSize;
    const recoil = Math.sin(animState.activationProgress * Math.PI) * cfg.depthM * 0.14;
    articulator.position.z = baseZ - recoil;
    articulator.rotation.x = -0.05 - animState.activationProgress * 0.13;
  }
}

// 20. NecroSoulBellGallowsMechanism (沉钟亡灵天灾随风摇晃的冥火丧钟铜架)
export class NecroSoulBellGallowsMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_necro_soul_bell_gallows',
      nameZh: '沉钟亡灵冥火丧钟铜架',
      nameEn: 'Sunken-Bell Necrotic Soulfire Gallows Belfry',
      category: 'arcane_device',
      minFoundationSkirtM: 1.5,
      baseGrid: [24, 30, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.72, z: 0.5 },
      stonePalette: [0x373f3d, 0x29302e, 0x47524e, 0x1e2422],
      mortarHex: 0x151a19,
      timberPalette: [0x3b322c, 0x2b2420, 0x4d423a],
      ironPalette: [0x22282a, 0x171b1d, 0x333c3f],
      bronzePalette: [0x587865, 0x435e4e, 0x739982],
      runeHex: 0x739980,
      tags: ['arcane_device', 'sunken_undead_scourge', 'soul_bell', 'grimdark_crypt'],
      loreZh: '沉钟腐沼墓园中高耸的歪斜黑铁绞架钟楼，铜绿斑驳的残破丧钟随阴风摇晃，钟腹幽绿冥火每一次敲击皆会震慑生者心神。',
      interactionSpec: {
        skillZh: '宗教或奥秘',
        dc: 14,
        actionPromptZh: '以圣水或重击扣响沉钟铜架，逆转或平息冥火丧钟的亡灵共鸣波',
        tacticalEffectZh: '释放净魂钟鸣震碎周围亡灵护盾，或引发冥火哀鸣压制敌军意志',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 4;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnY = this.timberFn('y');
    const iFn = this.ironFn();

    // Gothic crypt slate plinth & crooked wrought-iron cemetery fence spikes
    p.box(4, gy + 1, 4, cfg.sx - 5, gy + 3, cfg.sz - 5, sFn, SURF_STONE);
    for (let x = 4; x <= cfg.sx - 5; x += 3) {
      p.box(x, gy + 3, 4, x, gy + 6, 4, iFn, SURF_IRON);
      p.box(x, gy + 3, cfg.sz - 5, x, gy + 6, cfg.sz - 5, iFn, SURF_IRON);
    }

    // Twin gallows belfry pillars with stone bases, dark timber shafts & iron arch braces
    const lx = 5;
    const rx = cfg.sx - 6;
    p.box(lx - 1, gy + 3, cfg.cz - 2, lx + 1, gy + 8, cfg.cz + 2, sFn, SURF_STONE);
    p.box(rx - 1, gy + 3, cfg.cz - 2, rx + 1, gy + 8, cfg.cz + 2, sFn, SURF_STONE);
    p.box(lx, gy + 8, cfg.cz - 1, lx + 1, topY, cfg.cz + 1, tFnY, SURF_TIMBER);
    p.box(rx - 1, gy + 8, cfg.cz - 1, rx, topY, cfg.cz + 1, tFnY, SURF_TIMBER);

    // Overhead wrought-iron gallows crossbeam & gothic pointed iron finials
    p.box(lx - 1, topY - 1, cfg.cz - 1, rx + 1, topY, cfg.cz + 1, iFn, SURF_IRON);
    p.line3D(lx + 1, topY - 4, cfg.cz, lx + 4, topY - 1, cfg.cz, 0.6, iFn, SURF_IRON);
    p.line3D(rx - 1, topY - 4, cfg.cz, rx - 4, topY - 1, cfg.cz, 0.6, iFn, SURF_IRON);
    p.box(cfg.cx, topY + 1, cfg.cz, cfg.cx, Math.min(cfg.sy - 1, topY + 3), cfg.cz, iFn, SURF_IRON);

    // Corner eerie emerald soulfire lanterns
    p.set(5, gy + 7, 4, this.runeHex, SURF_EMISSIVE);
    p.set(cfg.sx - 6, gy + 7, 4, this.runeHex, SURF_EMISSIVE);
    p.set(5, gy + 7, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);
    p.set(cfg.sx - 6, gy + 7, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      p.line3D(lx, topY, cfg.cz, cfg.cx, cfg.sy - 1, cfg.cz, 0.7, iFn, SURF_IRON);
      p.line3D(rx, topY, cfg.cz, cfg.cx, cfg.sy - 1, cfg.cz, 0.7, iFn, SURF_IRON);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const yokeY = gy + Math.round((cfg.sy - gy) * 0.72);
    const bellTopY = yokeY - 3;
    const bellLipY = Math.max(gy + 7, bellTopY - 8);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Heavy iron bell yoke & suspension chains
    p.box(cfg.cx - 2, yokeY - 1, cfg.cz - 1, cfg.cx + 2, yokeY, cfg.cz + 1, this.timberFn('x'), SURF_TIMBER);
    p.box(cfg.cx - 1, bellTopY, cfg.cz - 1, cfg.cx + 1, yokeY - 1, cfg.cz + 1, iFn, SURF_IRON);

    // Flared tarnished verdigris-bronze mourning bell with cracked rim
    p.cylinder(cfg.cx, cfg.cz, bellLipY + 2, bellTopY, 3.8, 2.2, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, bellLipY, bellLipY + 2, 4.8, 3.8, bFn, SURF_BRONZE);
    // Crack notch on front bell lip
    p.set(cfg.cx, bellLipY, cfg.cz + 4, 0, SURF_BRONZE);
    p.set(cfg.cx, bellLipY + 1, cfg.cz + 4, 0, SURF_BRONZE);

    // Glowing emerald soulfire clapper suspended inside bell mouth
    p.sphere(cfg.cx, bellLipY - 1, cfg.cz, 1.5, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    const amp = 0.085 + animState.activationProgress * 0.42;
    const freq = 1.35 + animState.activationProgress * 1.5;
    articulator.rotation.z = Math.sin(animState.elapsed * freq) * amp;
    articulator.rotation.x = Math.cos(animState.elapsed * freq * 0.65) * amp * 0.3;
  }
}

// 21. FrostboneMammothTuskhornMechanism (霜骸巨魔冰原巨型猛犸号角震波台)
export class FrostboneMammothTuskhornMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_frostbone_mammoth_tuskhorn',
      nameZh: '霜骸巨魔冰原猛犸号角震波台',
      nameEn: 'Frostbone Glacial Mammoth Tuskhorn Resonator',
      category: 'battlefield_signal',
      minFoundationSkirtM: 1.5,
      baseGrid: [26, 26, 28],
      articulatorPivotNorm: { x: 0.5, y: 0.42, z: 0.44 },
      stonePalette: [0x6c7c8a, 0x566573, 0xdce7ef, 0x45525e],
      mortarHex: 0x28343d,
      timberPalette: [0x4f3b2c, 0x3d2c20, 0x634b38],
      ironPalette: [0x333e4a, 0x252e38, 0x485666],
      bronzePalette: [0xb99445, 0x96752f, 0xd4ae5c],
      runeHex: 0x9ab4c2,
      tags: ['battlefield_signal', 'frostbone_ice_trolls', 'mammoth_warhorn', 'alpine_snow'],
      loreZh: '极北霜脊垭口的霜骸巨魔以远古猛犸巨牙与青铜箍环架设的冰原震波号角，吹响时可掀起凛冬寒潮与雪崩冲击波。',
      interactionSpec: {
        skillZh: '体质或表演',
        dc: 13,
        actionPromptZh: '鼓荡气血吹响冰原猛犸巨牙号角，激荡极寒音爆震波',
        tacticalEffectZh: '向战场释放极寒音波冲击，迟缓敌军行动并震落冰凌碎石',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnY = this.timberFn('y');

    // Glacial slate dais & timber A-frame warhorn cradle
    p.box(4, gy + 1, 4, cfg.sx - 5, gy + 3, cfg.sz - 5, sFn, SURF_STONE);
    p.line3D(6, gy + 3, 9, cfg.cx - 3, gy + 11, 11, 1.0, tFnY, SURF_TIMBER);
    p.line3D(cfg.sx - 7, gy + 3, 9, cfg.cx + 3, gy + 11, 11, 1.0, tFnY, SURF_TIMBER);
    p.line3D(6, gy + 3, cfg.sz - 9, cfg.cx - 3, gy + 12, cfg.sz - 11, 1.0, tFnY, SURF_TIMBER);
    p.line3D(cfg.sx - 7, gy + 3, cfg.sz - 9, cfg.cx + 3, gy + 12, cfg.sz - 11, 1.0, tFnY, SURF_TIMBER);

    // Iron binding chains & subzero ice-rune crystals
    p.chain3D(6, gy + 4, 9, cfg.cx - 2, gy + 10, 11, 0.8, 0, 0x35404d, 0x536375, SURF_IRON);
    p.chain3D(cfg.sx - 7, gy + 4, 9, cfg.cx + 2, gy + 10, 11, 0.8, 0, 0x35404d, 0x536375, SURF_IRON);
    p.box(5, gy + 3, cfg.sz - 6, 6, gy + 7, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);
    p.box(cfg.sx - 7, gy + 3, cfg.sz - 6, cfg.sx - 6, gy + 7, cfg.sz - 5, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      // Flanking curved mammoth-rib totem arches
      p.line3D(3, gy + 3, cfg.cz, 5, gy + 15, cfg.cz, 0.9, () => 0xe2e8f0, SURF_STONE);
      p.line3D(cfg.sx - 4, gy + 3, cfg.cz, cfg.sx - 6, gy + 15, cfg.cz, 0.9, () => 0xe2e8f0, SURF_STONE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const baseH = gy + 8;
    const zStart = 5;
    const zEnd = cfg.sz - 3;
    const bFn = this.bronzeFn();
    const ivoryFn = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xe5e7eb : 0xcbd5e1);

    // Giant sweeping curved mammoth-ivory warhorn with bronze collar bands
    const steps = Math.max(8, zEnd - zStart);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cz = Math.round(zStart + t * (zEnd - zStart));
      const cy = Math.round(baseH + Math.pow(t, 1.65) * (cfg.sy - gy - 14));
      const rad = 1.2 + Math.pow(t, 1.4) * 3.4;
      const isCollar = i === 0 || i === Math.round(steps * 0.35) || i === Math.round(steps * 0.72) || i >= steps - 1;
      const maxR = Math.ceil(rad + 0.5);
      for (let dy = -maxR; dy <= maxR; dy++) {
        for (let dx = -maxR; dx <= maxR; dx++) {
          const d2 = dx * dx + dy * dy;
          if (i >= steps - 1 && d2 <= (rad - 1.1) * (rad - 1.1)) {
            p.set(cfg.cx + dx, cy + dy, cz, this.runeHex, SURF_EMISSIVE);
          } else if (d2 <= rad * rad) {
            p.set(cfg.cx + dx, cy + dy, cz, isCollar ? bFn : ivoryFn, isCollar ? SURF_BRONZE : SURF_STONE);
          }
        }
      }
    }

    // Twin flanking mammoth tusk spurs
    p.line3D(cfg.cx - 3, baseH + 2, cfg.cz, cfg.cx - 5, baseH + 8, zEnd - 2, 0.7, ivoryFn, SURF_STONE);
    p.line3D(cfg.cx + 3, baseH + 2, cfg.cz, cfg.cx + 5, baseH + 8, zEnd - 2, 0.7, ivoryFn, SURF_STONE);
  }

  applyKinematicAnimation(articulator, animState) {
    const tremor = animState.activationProgress * Math.sin(animState.elapsed * 16.0) * 0.024;
    articulator.rotation.x = -0.05 - animState.activationProgress * 0.2 + tremor;
  }
}

// 22. WaystationWellWinchTroughMechanism (驿站车马汲水辘轳吊桶与饮马长槽机关)
export class WaystationWellWinchTroughMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_waystation_well_winch_trough',
      nameZh: '驿站车马汲水辘轳吊桶与饮马长槽',
      nameEn: 'Waystation Well Winch & Horse-Drinking Trough',
      category: 'industrial_hoist',
      minFoundationSkirtM: 1.5,
      baseGrid: [28, 24, 24],
      articulatorPivotNorm: { x: 0.36, y: 0.56, z: 0.5 },
      stonePalette: [0x767067, 0x625c54, 0x8a8379, 0x4f4a43],
      mortarHex: 0x332f2a,
      timberPalette: [0x7a4f2e, 0x623e23, 0x91603a],
      ironPalette: [0x333942, 0x242930, 0x48505c],
      bronzePalette: [0xc79838, 0xa67c24, 0xe0b250],
      runeHex: 0x62838c,
      tags: ['industrial_hoist', 'trade_waystation', 'horse_trough', 'well_winch'],
      loreZh: '商贸驿站与车马行门前的青石古井辘轳与引水饮马长石槽，摇起清冽井水即可供行旅骏马与灰耳驮驴解渴歇脚。',
      interactionSpec: {
        skillZh: '生存或驯兽',
        dc: 10,
        actionPromptZh: '摇动驿站古井木辘轳提上清泉，注满青石饮马长槽',
        tacticalEffectZh: '为随行骏马、灰耳驮驴与冒险小队补给清泉，恢复耐力并驱散燥热疲惫',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const wellX = Math.max(6, Math.round(cfg.sx * 0.36));
    const troughX0 = wellX + 5;
    const troughX1 = cfg.sx - 4;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnY = this.timberFn('y');
    const tFnX = this.timberFn('x');
    const bFn = this.bronzeFn();

    // Circular cobble wellhead curb & deep spring-water core
    p.cylinder(wellX, cfg.cz, gy + 1, gy + 6, 4.2, 4.0, sFn, SURF_STONE);
    p.cylinder(wellX, cfg.cz, gy + 2, gy + 6, 2.5, 2.5, () => 0, SURF_STONE);
    p.cylinder(wellX, cfg.cz, gy + 2, gy + 3, 2.4, 2.4, () => 0x567680, SURF_STONE);

    // Timber A-frame windlass posts & pitched cedar shingle canopy roof over well
    const roofBaseY = gy + 14;
    p.box(wellX - 4, gy + 6, cfg.cz - 1, wellX - 3, roofBaseY, cfg.cz + 1, tFnY, SURF_TIMBER);
    p.box(wellX + 3, gy + 6, cfg.cz - 1, wellX + 4, roofBaseY, cfg.cz + 1, tFnY, SURF_TIMBER);
    for (let step = 0; step <= 4; step++) {
      const ry = roofBaseY + step;
      if (ry >= cfg.sy - 1) break;
      p.box(wellX - 5, ry, cfg.cz - 5 + step, wellX + 5, ry, cfg.cz - 5 + step, tFnX, SURF_TIMBER);
      p.box(wellX - 5, ry, cfg.cz + 5 - step, wellX + 5, ry, cfg.cz + 5 - step, tFnX, SURF_TIMBER);
    }

    // Bronze water spout feeding carved stone horse-drinking long trough
    p.box(wellX + 3, gy + 5, cfg.cz, troughX0, gy + 5, cfg.cz, bFn, SURF_BRONZE);
    p.box(troughX0, gy + 1, cfg.cz - 5, troughX1, gy + 5, cfg.cz + 5, sFn, SURF_STONE);
    p.box(troughX0 + 1, gy + 3, cfg.cz - 4, troughX1 - 1, gy + 4, cfg.cz + 4, () => 0x5b7c85, SURF_STONE);

    // Horse-hitching post & brass ring beside trough
    p.box(troughX1, gy + 5, cfg.cz + 5, troughX1, gy + 9, cfg.cz + 5, tFnY, SURF_TIMBER);
    p.set(troughX1, gy + 8, cfg.cz + 6, bFn, SURF_BRONZE);

    if (cfg.isMonumental) {
      p.box(troughX1, gy + 5, cfg.cz - 5, troughX1, gy + 11, cfg.cz - 5, tFnY, SURF_TIMBER);
      p.set(troughX1, gy + 11, cfg.cz - 5, 0xfbbf24, SURF_EMISSIVE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const wellX = Math.max(6, Math.round(cfg.sx * 0.36));
    const axleY = gy + 11;
    const tFnX = this.timberFn('x');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Horizontal oak windlass drum, bronze ratchet gear & forged-iron hand crank
    p.box(wellX - 3, axleY, cfg.cz, wellX + 3, axleY + 1, cfg.cz, tFnX, SURF_TIMBER);
    p.box(wellX - 3, axleY - 1, cfg.cz - 1, wellX - 3, axleY + 2, cfg.cz + 1, bFn, SURF_BRONZE);
    p.box(wellX - 5, axleY, cfg.cz, wellX - 4, axleY + 2, cfg.cz, iFn, SURF_IRON);
    p.box(wellX - 6, axleY + 2, cfg.cz, wellX - 5, axleY + 2, cfg.cz, tFnX, SURF_TIMBER);

    // Iron hoist chain & iron-hooped oak water bucket filled with spring water
    const bucketTopY = gy + 7;
    p.line3D(wellX, axleY, cfg.cz, wellX, bucketTopY, cfg.cz, 0.4, iFn, SURF_IRON);
    p.cylinder(wellX, cfg.cz, bucketTopY - 3, bucketTopY, 1.5, 1.7, this.timberFn('y'), SURF_TIMBER);
    p.cylinder(wellX, cfg.cz, bucketTopY - 2, bucketTopY - 2, 1.7, 1.7, iFn, SURF_IRON);
    p.set(wellX, bucketTopY, cfg.cz, 0x648690, SURF_STONE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    articulator.position.y =
      baseY + (animState.activationProgress - 0.25) * cfg.heightAboveGroundM * 0.24;
    articulator.rotation.z = Math.sin(animState.elapsed * 1.5) * 0.03;
  }
}


// 23. BrassAstrolabeOrreryMechanism (星穹苦修院黄铜浑天转仪)
export class BrassAstrolabeOrreryMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_brass_astrolabe_orrery',
      nameZh: '星穹黄铜浑天转仪',
      nameEn: 'Astral Monastic Brass Astrolabe & Planetary Orrery',
      category: 'arcane_device',
      minFoundationSkirtM: 1.5,
      baseGrid: [26, 30, 26],
      articulatorPivotNorm: { x: 0.5, y: 0.58, z: 0.5 },
      stonePalette: [0x6e7378, 0x5b6066, 0x82878c, 0x494d52],
      mortarHex: 0x2c2f33,
      timberPalette: [0x66472c, 0x523822, 0x7a5637],
      ironPalette: [0x323942, 0x252b33, 0x454e59],
      bronzePalette: [0xc49a45, 0xa37c2d, 0xd8b362],
      runeHex: 0xd9a84e,
      tags: ['arcane_device', 'astral_monastery', 'astrolabe_orrery', 'neutral_faction'],
      loreZh: '星穹山岳观星苦修院铸造的三环黄铜浑天转仪，花岗岩子午线碑座托举镌刻二十八宿刻度的古旧黄铜赤道环、黄道环与行星齿轮系。',
      interactionSpec: {
        skillZh: '奥秘或宗教',
        dc: 14,
        actionPromptZh: '拨动黄铜子午刻度齿轮，校准三环浑天转仪的星轨岁差合相',
        tacticalEffectZh: '引动星穹折光矩阵揭示隐匿目标，并为友军赋予星轨预知命中加成',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const r0 = Math.min(cfg.cx, cfg.cz) - 2;
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Octagonal alpine granite observatory plinth & inlaid brass compass meridian ring
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, r0, r0 - 1.2, sFn, SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 5, r0 - 2.2, r0 - 2.4, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, gy + 5, gy + 9, 2.8, 2.2, iFn, SURF_IRON);

    // Fixed cold-iron outer meridian cradle U-fork supporting the armillary axis
    const cradleY = gy + Math.round((cfg.sy - gy) * 0.58);
    const forkR = Math.max(5, r0 - 2);
    for (let deg = -85; deg <= 85; deg += 7) {
      const rad = (deg * Math.PI) / 180;
      const fx = Math.round(cfg.cx + Math.sin(rad) * forkR);
      const fy = Math.round(cradleY - Math.cos(rad) * (forkR * 0.78));
      p.box(fx, Math.max(gy + 5, fy), cfg.cz, fx, Math.max(gy + 5, fy) + 1, cfg.cz, iFn, SURF_IRON);
    }

    if (!cfg.isCompact) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const px = cfg.cx + dx * (r0 - 2);
        const pz = cfg.cz + dz * (r0 - 2);
        p.box(px, gy + 4, pz, px, gy + 7, pz, sFn, SURF_STONE);
        p.set(px, gy + 8, pz, bFn, SURF_BRONZE);
      }
    }
    if (cfg.isMonumental) {
      // Four corner monastic bronze sighting alidade posts
      const cOff = Math.max(4, Math.round((r0 - 2) * 0.72));
      for (const [sx, sz] of [[-cOff, -cOff], [cOff, -cOff], [-cOff, cOff], [cOff, cOff]]) {
        p.box(cfg.cx + sx, gy + 4, cfg.cz + sz, cfg.cx + sx, gy + 10, cfg.cz + sz, iFn, SURF_IRON);
        p.box(cfg.cx + sx - 1, gy + 10, cfg.cz + sz, cfg.cx + sx + 1, gy + 10, cfg.cz + sz, bFn, SURF_BRONZE);
        p.set(cfg.cx + sx, gy + 11, cfg.cz + sz, this.runeHex, SURF_EMISSIVE);
      }
    }
  }

  sculptArticulatingPart(p, cfg) {
    const cy = cfg.groundY + Math.round((cfg.sy - cfg.groundY) * 0.58);
    const outerR = Math.max(5, Math.min(cfg.cx, cfg.cz) - 4);
    const innerR = Math.max(3, outerR - 2);
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Tilted antique-brass ecliptic & equatorial armillary rings
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      // Ring 1: Tilted ecliptic brass band
      const x1 = Math.round(cfg.cx + Math.cos(rad) * outerR);
      const z1 = Math.round(cfg.cz + Math.sin(rad) * outerR);
      const y1 = Math.round(cy + Math.sin(rad) * (outerR * 0.42));
      p.set(x1, y1, z1, deg % 45 === 0 ? this.runeHex : bFn, deg % 45 === 0 ? SURF_EMISSIVE : SURF_BRONZE);

      // Ring 2: Orthogonal meridian brass ring
      const x2 = Math.round(cfg.cx + Math.cos(rad) * innerR * 0.35);
      const y2 = Math.round(cy + Math.sin(rad) * innerR);
      const z2 = Math.round(cfg.cz + Math.cos(rad) * innerR);
      p.set(x2, y2, z2, bFn, SURF_BRONZE);
    }

    // Central polar brass spindle, warm astral sun core & geared planetary arms
    p.line3D(cfg.cx - 2, cy - innerR, cfg.cz, cfg.cx + 2, cy + innerR, cfg.cz, 0.5, iFn, SURF_IRON);
    p.sphere(cfg.cx, cy, cfg.cz, cfg.isMonumental ? 2.2 : 1.7, this.runeHex, SURF_EMISSIVE);
    p.line3D(cfg.cx, cy, cfg.cz, cfg.cx + innerR - 1, cy + 1, cfg.cz + 2, 0.4, bFn, SURF_BRONZE);
    p.sphere(cfg.cx + innerR - 1, cy + 1, cfg.cz + 2, 1.1, () => 0x8ea6b4, SURF_STONE);
  }

  applyKinematicAnimation(articulator, animState) {
    const spin = 0.65 + animState.activationProgress * 1.95;
    articulator.rotation.y = animState.elapsed * spin;
    articulator.rotation.z = 0.24 + Math.sin(animState.elapsed * 0.9) * (0.08 + animState.activationProgress * 0.14);
    articulator.rotation.x = Math.cos(animState.elapsed * 0.7) * 0.09;
  }
}

// 24. NomadWindPrayerWheelPillar (敕勒游牧风动铜转经筒柱)
export class NomadWindPrayerWheelPillar extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_nomad_wind_prayer_wheel',
      nameZh: '游牧风动铜转经筒柱',
      nameEn: 'Steppe Nomad Wind-Driven Copper Prayer Wheel Pillar',
      category: 'battlefield_signal',
      minFoundationSkirtM: 1.5,
      baseGrid: [24, 30, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.54, z: 0.5 },
      stonePalette: [0x7a6b57, 0x665847, 0x8c7c66, 0x524739],
      mortarHex: 0x383026,
      timberPalette: [0x6e4829, 0x57381f, 0x855834],
      ironPalette: [0x343a42, 0x262b31, 0x474f59],
      bronzePalette: [0xb87c44, 0x996332, 0xcf9558],
      runeHex: 0xd99b43,
      tags: ['battlefield_signal', 'steppe_nomad_khanate', 'wind_prayer_wheel', 'neutral_faction'],
      loreZh: '高原敕勒游牧汗国立于草甸敖包石台上的风动紫铜转经筒柱，四叶捕风铜杓借高原劲风昼夜旋动经筒，垂挂旧赤陶与粗纺亚麻风幡。',
      interactionSpec: {
        skillZh: '生存或宗教',
        dc: 12,
        actionPromptZh: '顺高原长风拨转紫铜捕风转经筒，系上亚麻祈风幡鼓舞骑队',
        tacticalEffectZh: '激荡高原长风祝福提升小队与战马移动速度，并驱散暗影恐惧',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const topY = cfg.sy - 3;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnY = this.timberFn('y');
    const tFnX = this.timberFn('x');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Stepped plateau sandstone & mossy oboo cairn base
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 4, cfg.sz - 4, sFn, SURF_STONE);
    const lx = 5;
    const rx = cfg.sx - 6;
    // Twin carved steppe timber totem pillars framing the prayer cylinder
    p.box(lx, gy + 4, cfg.cz - 1, lx + 1, topY - 2, cfg.cz + 1, tFnY, SURF_TIMBER);
    p.box(rx - 1, gy + 4, cfg.cz - 1, rx, topY - 2, cfg.cz + 1, tFnY, SURF_TIMBER);

    // Top pitched cedar shingle & antique-brass rain canopy with central spindle bearing
    p.box(lx - 1, topY - 2, cfg.cz - 2, rx + 1, topY - 1, cfg.cz + 2, tFnX, SURF_TIMBER);
    p.box(lx, topY, cfg.cz - 1, rx, topY, cfg.cz + 1, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 6, 2.2, 1.8, iFn, SURF_IRON);
    p.box(cfg.cx, gy + 6, cfg.cz, cfg.cx, topY - 2, cfg.cz, iFn, SURF_IRON);

    // Harmonious weathered antique-terracotta (0x8c4a38) & raw flax-linen (0xe6dcc8) wind streamers
    for (let y = topY - 9; y <= topY - 3; y++) {
      const colL = (y & 1) === 0 ? 0x8c4a38 : 0xe6dcc8;
      const colR = (y & 1) === 0 ? 0x9e7238 : 0xd8ccb8;
      p.set(Math.max(1, lx - 1), y, cfg.cz, colL, SURF_STONE);
      p.set(Math.min(cfg.sx - 2, rx + 1), y, cfg.cz, colR, SURF_STONE);
    }

    if (cfg.isMonumental) {
      // Corner plateau oboo cairn stones & warm butter-lamp niches
      for (const [cxOff, czOff] of [[4, 4], [cfg.sx - 5, 4], [4, cfg.sz - 5], [cfg.sx - 5, cfg.sz - 5]]) {
        p.box(cxOff, gy + 4, czOff, cxOff, gy + 7, czOff, sFn, SURF_STONE);
        p.set(cxOff, gy + 8, czOff, this.runeHex, SURF_EMISSIVE);
      }
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const drumY0 = gy + 8;
    const drumY1 = Math.max(drumY0 + 6, cfg.sy - 8);
    const drumR = cfg.isMonumental ? 4.2 : 3.3;
    const bFn = this.bronzeFn();
    const tFn = this.timberFn('y');
    const iFn = this.ironFn();

    // Embossed copper-bronze prayer cylinder with dark iron collars & warm engraved mantra band
    p.cylinder(cfg.cx, cfg.cz, drumY0, drumY1, drumR, drumR, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, cfg.cz, drumY0, drumY0 + 1, drumR + 0.3, drumR + 0.3, iFn, SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz, drumY1 - 1, drumY1, drumR + 0.3, drumR + 0.3, iFn, SURF_IRON);
    const midY = Math.round((drumY0 + drumY1) * 0.5);
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      p.set(
        Math.round(cfg.cx + Math.cos(rad) * drumR),
        midY,
        Math.round(cfg.cz + Math.sin(rad) * drumR),
        this.runeHex,
        SURF_EMISSIVE
      );
    }

    // Four radial wind-catcher paddles & curved copper anemometer cups driving the drum
    const vaneY = drumY0 - 1;
    const armLen = Math.min(cfg.cx - 3, Math.round(drumR + 3));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      p.line3D(cfg.cx, vaneY, cfg.cz, cfg.cx + dx * armLen, vaneY, cfg.cz + dz * armLen, 0.4, iFn, SURF_IRON);
      p.box(
        cfg.cx + dx * armLen - (dz !== 0 ? 1 : 0),
        vaneY - 1,
        cfg.cz + dz * armLen - (dx !== 0 ? 1 : 0),
        cfg.cx + dx * armLen + (dz !== 0 ? 1 : 0),
        vaneY + 1,
        cfg.cz + dz * armLen + (dx !== 0 ? 1 : 0),
        dx !== 0 ? bFn : tFn,
        dx !== 0 ? SURF_BRONZE : SURF_TIMBER
      );
    }
  }

  applyKinematicAnimation(articulator, animState) {
    const rpm = 1.9 + animState.activationProgress * 3.8;
    articulator.rotation.y = animState.elapsed * rpm;
    articulator.rotation.z = Math.sin(animState.elapsed * 2.1) * 0.025;
  }
}

// 25. ClockworkSteamWinchDerrick (发条考古团蒸汽绞盘吊机)
export class ClockworkSteamWinchDerrick extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_clockwork_steam_winch_derrick',
      nameZh: '发条考古蒸汽绞盘吊机',
      nameEn: 'Clockwork Expedition Steam-Winch Relic Derrick',
      category: 'industrial_hoist',
      minFoundationSkirtM: 1.5,
      baseGrid: [28, 30, 30],
      articulatorPivotNorm: { x: 0.5, y: 0.36, z: 0.42 },
      stonePalette: [0x6e685f, 0x5b564e, 0x827b70, 0x4a453f],
      mortarHex: 0x302d29,
      timberPalette: [0x6e4728, 0x59381e, 0x825633],
      ironPalette: [0x333a42, 0x252a30, 0x464f59],
      bronzePalette: [0xb88442, 0x996a2e, 0xd19d58],
      runeHex: 0xd97a2b,
      tags: ['industrial_hoist', 'clockwork_expedition', 'steam_winch_derrick', 'neutral_faction'],
      loreZh: '发条泰坦遗迹考古发掘团架设的铆接黄铜蒸汽锅炉与双联齿轮绞盘起重机，专用于自深坑吊装沉重的太古青铜碑刻与魔像核心。',
      interactionSpec: {
        skillZh: '工程或巧手',
        dc: 13,
        actionPromptZh: '拉动黄铜蒸汽泄压阀啮合主绞盘齿轮，旋摆吊臂起吊太古遗物巨石',
        tacticalEffectZh: '吊起遗迹石碑开辟掩体或猛然松脱棘轮砸击下方敌对构装体',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const pivotZ = Math.max(7, Math.round(cfg.sz * 0.42));
    const boilerZ = Math.max(4, pivotZ - 5);
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Heavy excavation ashlar ballast platform & bronze slewing gear ring
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 4, cfg.sz - 4, sFn, SURF_STONE);
    p.cylinder(cfg.cx, pivotZ, gy + 4, gy + 6, 4.2, 3.8, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, pivotZ, gy + 6, gy + 9, 2.6, 2.2, iFn, SURF_IRON);

    // Rear vertical riveted copper-brass steam boiler, warm firebox grate & iron smokestack
    p.cylinder(cfg.cx - 4, boilerZ, gy + 4, gy + 13, 2.8, 2.6, bFn, SURF_BRONZE);
    p.box(cfg.cx - 5, gy + 6, boilerZ - 2, cfg.cx - 3, gy + 7, boilerZ + 2, this.runeHex, SURF_EMISSIVE);
    p.box(cfg.cx - 4, gy + 13, boilerZ, cfg.cx - 4, Math.min(cfg.sy - 2, gy + 19), boilerZ, iFn, SURF_IRON);

    // Interlocking clockwork brass flywheel & iron winch drum housing on right flank
    p.box(cfg.cx + 2, gy + 4, boilerZ - 2, cfg.cx + 6, gy + 9, boilerZ + 2, iFn, SURF_IRON);
    p.cylinder(cfg.cx + 7, boilerZ, gy + 6, gy + 10, 2.6, 2.6, bFn, SURF_BRONZE);

    if (cfg.isMonumental) {
      // Twin cold-iron outrigger stabilizer jacks anchored into sub-grade plinth
      p.line3D(2, gy + 1, pivotZ, 5, gy + 6, pivotZ, 0.9, iFn, SURF_IRON);
      p.line3D(cfg.sx - 3, gy + 1, pivotZ, cfg.sx - 6, gy + 6, pivotZ, 0.9, iFn, SURF_IRON);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const pivotZ = Math.max(7, Math.round(cfg.sz * 0.42));
    const tipY = cfg.sy - 3;
    const tipZ = cfg.sz - 3;
    const tFnZ = this.timberFn('z');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Twin-beam timber & cold-iron lattice derrick jib boom + tension tie-rods
    p.line3D(cfg.cx - 2, gy + 8, pivotZ, cfg.cx - 1, tipY - 1, tipZ, 0.9, tFnZ, SURF_TIMBER);
    p.line3D(cfg.cx + 2, gy + 8, pivotZ, cfg.cx + 1, tipY - 1, tipZ, 0.9, tFnZ, SURF_TIMBER);
    p.line3D(cfg.cx, gy + 13, pivotZ - 1, cfg.cx, tipY, tipZ - 1, 0.5, iFn, SURF_IRON);
    p.box(cfg.cx - 2, tipY - 1, tipZ - 1, cfg.cx + 2, tipY + 1, tipZ + 1, bFn, SURF_BRONZE);

    // Forged hoist chain & suspended bronze-banded Titan relic stone tablet
    const relicTopY = gy + 12;
    p.chain3D(cfg.cx, tipY - 1, tipZ, cfg.cx, relicTopY + 1, tipZ, 0, 0, 0x8a95a3, 0x343b44, SURF_IRON);
    p.box(cfg.cx - 2, relicTopY - 4, tipZ - 1, cfg.cx + 2, relicTopY, tipZ + 1, this.stoneFn(cfg.seedInt + 7), SURF_STONE);
    p.box(cfg.cx - 2, relicTopY - 2, tipZ - 1, cfg.cx + 2, relicTopY - 1, tipZ + 1, bFn, SURF_BRONZE);
  }

  applyKinematicAnimation(articulator, animState) {
    articulator.rotation.y =
      Math.sin(animState.elapsed * 0.6) * 0.35 + animState.activationProgress * 1.05;
    articulator.rotation.x = -0.06 + animState.activationProgress * 0.16;
  }
}

// 26. ApothecarySteamAlembicTower (草泽药师蒸汽炼金冷凝塔)
export class ApothecarySteamAlembicTower extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_apothecary_steam_alembic_tower',
      nameZh: '草泽蒸汽炼金冷凝塔',
      nameEn: 'Mistfen Apothecary Copper Steam-Alembic Condenser Tower',
      category: 'arcane_device',
      minFoundationSkirtM: 1.5,
      baseGrid: [26, 30, 26],
      articulatorPivotNorm: { x: 0.44, y: 0.68, z: 0.5 },
      stonePalette: [0x586358, 0x475247, 0x6a7868, 0x394239],
      mortarHex: 0x272e27,
      timberPalette: [0x63442b, 0x4f3520, 0x785335],
      ironPalette: [0x31383b, 0x23292b, 0x444e52],
      bronzePalette: [0xba8346, 0x9c6a34, 0xd49c5e],
      runeHex: 0x73967c,
      tags: ['arcane_device', 'mistfen_apothecary', 'steam_alembic', 'neutral_faction'],
      loreZh: '迷泽草泽药师聚落以覆苔沼石炉膛、锤纹紫铜曲颈蒸馏釜与蛇形盘管木桶构筑的百草冷凝高塔，顶设离心飞球调压摇臂。',
      interactionSpec: {
        skillZh: '医药或自然',
        dc: 13,
        actionPromptZh: '调节塔顶飞球蒸汽减压阀，催化百草蒸馏釜喷洒辟瘴药雾',
        tacticalEffectZh: '向四周扩散百草清瘴药雾，持续恢复盟友生命并净化死灵瘟疫减益',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const retortX = Math.max(7, Math.round(cfg.sx * 0.44));
    const vatX = Math.min(cfg.sx - 6, retortX + 8);
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnY = this.timberFn('y');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Mossy fen-stone furnace hearth + warm herbal charcoal ember grate
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 3, cfg.sz - 4, sFn, SURF_STONE);
    p.cylinder(retortX, cfg.cz, gy + 3, gy + 8, 4.4, 4.0, sFn, SURF_STONE);
    p.box(retortX - 1, gy + 4, cfg.cz + 3, retortX + 1, gy + 6, cfg.cz + 4, 0xd47a2a, SURF_EMISSIVE);

    // Hammered copper-brass bulbous alembic retort dome & vertical distillation column
    p.sphere(retortX, gy + 11, cfg.cz, 4.1, bFn, SURF_BRONZE);
    p.cylinder(retortX, cfg.cz, gy + 14, gy + 19, 2.2, 1.7, bFn, SURF_BRONZE);
    p.cylinder(retortX, cfg.cz, gy + 13, gy + 14, 3.2, 3.2, iFn, SURF_IRON);

    // Timber-staved condenser cooling barrel on right + overhead swan-neck copper vapor pipe
    p.cylinder(vatX, cfg.cz, gy + 3, gy + 14, 3.4, 3.4, tFnY, SURF_TIMBER);
    p.cylinder(vatX, cfg.cz, gy + 6, gy + 6, 3.6, 3.6, iFn, SURF_IRON);
    p.cylinder(vatX, cfg.cz, gy + 11, gy + 11, 3.6, 3.6, iFn, SURF_IRON);
    p.line3D(retortX + 1, gy + 18, cfg.cz, vatX, gy + 14, cfg.cz, 0.8, bFn, SURF_BRONZE);

    // Herbal distillate stone basin collecting muted sage-celadon medicinal essence
    p.box(vatX - 2, gy + 3, cfg.cz + 3, vatX + 2, gy + 5, cfg.cz + 6, sFn, SURF_STONE);
    p.box(vatX - 1, gy + 5, cfg.cz + 4, vatX + 1, gy + 5, cfg.cz + 5, this.runeHex, SURF_EMISSIVE);

    if (cfg.isMonumental) {
      // Secondary copper spirit-receiver vessel & iron inspection platform
      p.cylinder(5, cfg.cz - 4, gy + 3, gy + 10, 2.2, 2.0, bFn, SURF_BRONZE);
      p.line3D(retortX - 3, gy + 12, cfg.cz, 5, gy + 10, cfg.cz - 4, 0.6, bFn, SURF_BRONZE);
    }
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const retortX = Math.max(7, Math.round(cfg.sx * 0.44));
    const govY = gy + Math.round((cfg.sy - gy) * 0.68);
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Centrifugal brass Watt-style steam governor spindle, rocker cross-arm & twin flyballs
    p.box(retortX, govY - 2, cfg.cz, retortX, Math.min(cfg.sy - 2, govY + 5), cfg.cz, iFn, SURF_IRON);
    p.line3D(retortX - 4, govY + 1, cfg.cz, retortX + 4, govY + 1, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.sphere(retortX - 4, govY, cfg.cz, 1.3, bFn, SURF_BRONZE);
    p.sphere(retortX + 4, govY, cfg.cz, 1.3, bFn, SURF_BRONZE);
    p.set(retortX, Math.min(cfg.sy - 2, govY + 5), cfg.cz, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    const speed = 1.6 + animState.activationProgress * 3.4;
    articulator.rotation.y = animState.elapsed * speed;
    articulator.rotation.z = Math.sin(animState.elapsed * 2.8) * (0.06 + animState.activationProgress * 0.1);
    articulator.position.y = baseY + Math.sin(animState.elapsed * 3.6) * 0.04;
  }
}


/* ============================================================================
 * 5. V18 Wave-2 (R2-07): Eight Delicious-in-Dungeon Ecological Puzzles,
 *    Monster-Habit Mechanisms & Subterranean House Living Devices (27..34)
 * ========================================================================== */

/**
 * 27) MimicChestAcousticDiscerningMechanism — 寄居蟹宝箱怪听音辨伪与铁钎卡壳机关
 */
export class MimicChestAcousticDiscerningMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_mimic_chest_acoustic_discerning_puzzle',
      nameZh: '寄居蟹宝箱怪听音辨伪与铁钎卡壳机关',
      nameEn: 'Hermit-Crab Mimic Acoustic Discerning & Iron-Piton Wedge Puzzle',
      category: 'ecological_puzzle',
      minFoundationSkirtM: 1.25,
      baseGrid: [28, 20, 22],
      articulatorPivotNorm: { x: 0.68, y: 0.44, z: 0.44 },
      stonePalette: [0x5d5953, 0x4c4944, 0x6f6a63, 0x3f3c38],
      mortarHex: 0x2b2926,
      timberPalette: [0x6d4527, 0x57361e, 0x825432],
      ironPalette: [0x363e4a, 0x282e38, 0x4b5563],
      bronzePalette: [0xc89938, 0xa87c24, 0xe0b352],
      runeHex: 0xf59e0b,
      tags: ['ecological_puzzle', 'dungeon_meshi', 'mimic_chest', 'acoustic_discerning'],
      loreZh: '并列陈设于迷宫石台上的双联古橡木包铁宝箱，其中一具潜伏着寄居蟹态拟态宝箱怪；可凭听音辨甲壳刮擦声、敲击真眼音叉或以精钢铁钎楔死箱缝安全制服。',
      interactionSpec: {
        skillZh: '察觉或巧手',
        dc: 13,
        actionPromptZh: '倾听箱内甲壳刮擦声并以铁钎楔入箱盖缝隙卡死宝箱怪螯足',
        tacticalEffectZh: '零伤亡制服拟态宝箱怪，收获肥美宝箱怪蟹腿肉与古宝箱秘宝',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnX = this.timberFn('x');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    const leftX0 = 3;
    const leftX1 = Math.max(leftX0 + 6, cfg.cx - 2);
    const rightX0 = Math.min(cfg.sx - 10, cfg.cx + 2);
    const rightX1 = cfg.sx - 4;
    const z0 = Math.max(4, cfg.cz - 4);
    const z1 = Math.min(cfg.sz - 4, cfg.cz + 4);

    // Dual stone vault pedestals & middle tuning-fork resonator anvil
    p.box(2, gy + 1, z0 - 1, cfg.sx - 3, gy + 2, z1 + 1, sFn, SURF_STONE);
    p.box(cfg.cx - 1, gy + 3, z1, cfg.cx + 1, gy + 6, z1 + 1, sFn, SURF_STONE);
    p.box(cfg.cx, gy + 7, z1, cfg.cx, gy + 9, z1, bFn, SURF_BRONZE);

    // Left genuine treasure chest (intact timber coffer + iron straps + brass lockplate)
    p.box(leftX0, gy + 3, z0, leftX1, gy + 9, z1, tFnX, SURF_TIMBER);
    p.box(leftX0 + 1, gy + 10, z0 + 1, leftX1 - 1, gy + 11, z1 - 1, tFnX, SURF_TIMBER);
    for (const bx of [leftX0, leftX1]) {
      p.box(bx, gy + 3, z0, bx, gy + 10, z1, iFn, SURF_IRON);
    }
    const leftMidX = Math.floor((leftX0 + leftX1) * 0.5);
    p.box(leftMidX, gy + 6, z1, leftMidX + 1, gy + 8, z1, bFn, SURF_BRONZE);

    // Right mimic lower chest tub + chitinous crimson-shell lining & subtle amber eye-slits
    p.box(rightX0, gy + 3, z0, rightX1, gy + 7, z1, tFnX, SURF_TIMBER);
    for (const bx of [rightX0, rightX1]) {
      p.box(bx, gy + 3, z0, bx, gy + 7, z1, iFn, SURF_IRON);
    }
    p.box(rightX0 + 1, gy + 7, z0 + 1, rightX1 - 1, gy + 7, z1 - 1, 0x8c3b2b, SURF_STONE);
    p.set(rightX0 + 2, gy + 7, z1, this.runeHex, SURF_EMISSIVE);
    p.set(rightX1 - 2, gy + 7, z1, this.runeHex, SURF_EMISSIVE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const tFnX = this.timberFn('x');
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    const rightX0 = Math.min(cfg.sx - 10, cfg.cx + 2);
    const rightX1 = cfg.sx - 4;
    const z0 = Math.max(4, cfg.cz - 4);
    const z1 = Math.min(cfg.sz - 4, cfg.cz + 4);

    // Articulated mimic upper lid, jagged crab-tooth ridge, tucked claw tips & wedged iron piton
    p.box(rightX0, gy + 8, z0, rightX1, gy + 10, z1, tFnX, SURF_TIMBER);
    p.box(rightX0 + 1, gy + 11, z0 + 1, rightX1 - 1, gy + 11, z1 - 1, tFnX, SURF_TIMBER);
    p.box(rightX0, gy + 8, z0, rightX0, gy + 10, z1, iFn, SURF_IRON);
    p.box(rightX1, gy + 8, z0, rightX1, gy + 10, z1, iFn, SURF_IRON);
    for (let x = rightX0 + 2; x <= rightX1 - 2; x += 2) {
      p.set(x, gy + 8, z1, 0xd6c7b2, SURF_STONE);
    }
    // Crab leg claw segments & Chilchuck-style steel piton jammed into seam
    p.line3D(rightX0 + 2, gy + 8, z1, rightX0 + 1, gy + 7, z1 + 1, 0.6, 0xb84a32, SURF_STONE);
    p.line3D(rightX1 - 2, gy + 8, z1, rightX1 - 1, gy + 7, z1 + 1, 0.6, 0xb84a32, SURF_STONE);
    p.line3D(rightX1 - 1, gy + 8, z1 + 1, rightX1 + 1, gy + 9, z1 + 2, 0.6, iFn, SURF_IRON);
    p.set(Math.floor((rightX0 + rightX1) * 0.5), gy + 9, z1, bFn, SURF_BRONZE);
  }

  applyKinematicAnimation(articulator, animState) {
    const subtleBreath = (1.0 - animState.activationProgress) * Math.max(0, Math.sin(animState.elapsed * 2.6)) * 0.14;
    const pinnedAngle = animState.activationProgress * 0.08;
    articulator.rotation.x = -(subtleBreath + pinnedAngle);
  }
}

/**
 * 28) LivingArmorWormwoodSmokeBrazierMechanism — 苦艾熏香铜炉平息活动铠甲群落机关
 */
export class LivingArmorWormwoodSmokeBrazierMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_living_armor_wormwood_smoke_brazier',
      nameZh: '苦艾熏香铜炉平息活动铠甲群落机关',
      nameEn: 'Wormwood Smoke Brazier & Living-Armor Colony Pacifier',
      category: 'ecological_puzzle',
      minFoundationSkirtM: 1.35,
      baseGrid: [26, 26, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.52, z: 0.5 },
      stonePalette: [0x585c58, 0x474b47, 0x6a706a, 0x3a3e3a],
      mortarHex: 0x262926,
      timberPalette: [0x654328, 0x51351f, 0x7a5233],
      ironPalette: [0x3d4654, 0x2d3440, 0x546073],
      bronzePalette: [0xc4953a, 0xa37826, 0xdcb054],
      runeHex: 0x84cc16,
      tags: ['ecological_puzzle', 'dungeon_meshi', 'living_armor', 'saga_03'],
      loreZh: '四层东廊哨所内的紫铜苦艾熏香炉与地热蒸汽导流管，燃起苦艾药烟即可令铠甲内寄生的软体群生虫受激松脱卸甲，免战寻回老兵罗兰的银婚戒。',
      interactionSpec: {
        skillZh: '自然或生存',
        dc: 12,
        actionPromptZh: '点燃苦艾草药熏炉或旋开地热蒸汽阀，平息活动铠甲软体群落',
        tacticalEffectZh: '令活动铠甲群落无损松脱卸甲，收获老兵银婚戒与鲜活软体贝肉',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Garrison sentry alcove back wall, geothermal copper steam pipe & foreground bronze wormwood brazier
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 2, cfg.sz - 4, sFn, SURF_STONE);
    p.box(4, gy + 3, 3, cfg.sx - 5, gy + 17, 5, sFn, SURF_STONE);
    p.cylinder(6, 6, gy + 3, gy + 13, 1.3, 1.3, bFn, SURF_BRONZE);
    p.line3D(6, gy + 8, 6, cfg.cx - 2, gy + 6, cfg.cz + 3, 0.7, bFn, SURF_BRONZE);

    // Hammered bronze wormwood tripod brazier in front
    const bzZ = Math.min(cfg.sz - 6, cfg.cz + 4);
    p.cylinder(cfg.cx, bzZ, gy + 3, gy + 6, 2.2, 3.4, bFn, SURF_BRONZE);
    p.cylinder(cfg.cx, bzZ, gy + 6, gy + 7, 3.6, 3.8, iFn, SURF_IRON);
    p.box(cfg.cx - 1, gy + 7, bzZ - 1, cfg.cx + 1, gy + 8, bzZ + 1, this.runeHex, SURF_EMISSIVE);

    // Veteran armor greaves & rack base behind brazier
    const armZ = Math.max(6, cfg.cz - 2);
    p.box(cfg.cx - 2, gy + 3, armZ, cfg.cx - 1, gy + 9, armZ + 1, iFn, SURF_IRON);
    p.box(cfg.cx + 1, gy + 3, armZ, cfg.cx + 2, gy + 9, armZ + 1, iFn, SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();
    const armZ = Math.max(6, cfg.cz - 2);
    const bzZ = Math.min(cfg.sz - 6, cfg.cz + 4);

    // Veteran breastplate, helm, chipped oak-leaf left pauldron (saga_03) & silver wedding ring glint
    p.box(cfg.cx - 3, gy + 10, armZ - 1, cfg.cx + 3, gy + 15, armZ + 2, iFn, SURF_IRON);
    p.box(cfg.cx - 5, gy + 13, armZ - 1, cfg.cx - 3, gy + 16, armZ + 1, bFn, SURF_BRONZE);
    p.box(cfg.cx - 2, gy + 16, armZ - 1, cfg.cx + 2, gy + 19, armZ + 1, iFn, SURF_IRON);
    p.set(cfg.cx, gy + 12, armZ + 2, 0xfef08a, SURF_EMISSIVE);

    // Rising herbal wormwood smoke wisps from brazier
    p.sphere(cfg.cx, gy + 10, bzZ, 1.4, this.runeHex, SURF_EMISSIVE);
    p.sphere(cfg.cx + 1, gy + 13, bzZ - 1, 1.2, 0xa3e635, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    const settleDrop = animState.activationProgress * 0.22;
    articulator.position.y = baseY - settleDrop + (1.0 - animState.activationProgress) * Math.sin(animState.elapsed * 2.1) * 0.04;
    articulator.rotation.x = animState.activationProgress * 0.18;
  }
}

/**
 * 29) WalkingMushroomSporeBridgeCultivatorMechanism — 暗河走路菇孢子诱引浮桥机关
 */
export class WalkingMushroomSporeBridgeCultivatorMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_walking_mushroom_spore_bridge_cultivator',
      nameZh: '暗河走路菇孢子诱引浮桥机关',
      nameEn: 'Subterranean River Walking-Mushroom Spore-Bridge Cultivator',
      category: 'ecological_puzzle',
      minFoundationSkirtM: 1.35,
      baseGrid: [28, 22, 28],
      articulatorPivotNorm: { x: 0.5, y: 0.36, z: 0.5 },
      stonePalette: [0x4c565c, 0x3d464b, 0x5c686e, 0x31383c],
      mortarHex: 0x22282b,
      timberPalette: [0xc8b598, 0xb39e7e, 0xdccfba],
      ironPalette: [0x39424a, 0x2b3238, 0x4d5963],
      bronzePalette: [0xc48b45, 0xa67132, 0xdba45e],
      runeHex: 0x38bdf8,
      tags: ['ecological_puzzle', 'dungeon_meshi', 'walking_mushroom', 'spore_bridge'],
      loreZh: '地下暗河断桥浅滩边的谷糠孢子撒播槽，撒入谷糠或发光菌粉即可诱引大型阔伞走路菇聚拢扎根，拼合成天然富有弹性的菌伞浮桥。',
      interactionSpec: {
        skillZh: '自然或生存',
        dc: 12,
        actionPromptZh: '向暗河浅滩撒播谷糠与发光菌粉，诱引阔伞走路菇聚拢结成踏脚浮桥',
        tacticalEffectZh: '贯通暗河断桥跨度并可顺手采摘鲜嫩走路菇伞盖与菌足食材',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnX = this.timberFn('x');
    const bFn = this.bronzeFn();

    // Near & far broken stone bridge abutments + glowing subterranean river channel between them
    p.box(3, gy + 1, 2, cfg.sx - 4, gy + 6, 7, sFn, SURF_STONE);
    p.box(3, gy + 1, cfg.sz - 8, cfg.sx - 4, gy + 6, cfg.sz - 3, sFn, SURF_STONE);
    p.box(3, gy + 1, 8, cfg.sx - 4, gy + 2, cfg.sz - 9, 0x1e3a5f, SURF_STONE);
    for (let x = 5; x <= cfg.sx - 6; x += 4) {
      p.set(x, gy + 2, cfg.cz, this.runeHex, SURF_EMISSIVE);
    }

    // Spore & grain-bran timber feeding trough on near bank
    p.box(4, gy + 7, 3, 10, gy + 9, 6, tFnX, SURF_TIMBER);
    p.box(5, gy + 9, 4, 9, gy + 9, 5, 0xfacc15, SURF_EMISSIVE);
    p.cylinder(cfg.sx - 6, 5, gy + 7, gy + 11, 1.2, 1.0, bFn, SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const stalkFn = this.timberFn('y');
    const capFn = this.bronzeFn();

    // Trio of giant broad-cap Walking Mushrooms aligned across the river gap
    const spots = [
      [cfg.cx - 3, Math.max(9, cfg.cz - 4), 4.0],
      [cfg.cx + 2, cfg.cz, 4.6],
      [cfg.cx - 2, Math.min(cfg.sz - 10, cfg.cz + 4), 4.1],
    ];
    for (const [mx, mz, capR] of spots) {
      // Plump walking-mushroom root-feet & cream stalk
      p.box(mx - 1, gy + 2, mz - 1, mx - 1, gy + 4, mz, stalkFn, SURF_TIMBER);
      p.box(mx + 1, gy + 2, mz, mx + 1, gy + 4, mz + 1, stalkFn, SURF_TIMBER);
      p.cylinder(mx, mz, gy + 3, gy + 7, 1.8, 1.5, stalkFn, SURF_TIMBER);
      // Broad stepped elastic mushroom cap
      p.cylinder(mx, mz, gy + 7, gy + 9, capR, capR * 0.72, capFn, SURF_BRONZE);
      p.cylinder(mx, mz, gy + 9, gy + 10, capR * 0.55, capR * 0.25, capFn, SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    const submergedOffset = (1.0 - animState.activationProgress) * -0.35;
    const gentleBounce = Math.sin(animState.elapsed * 2.4) * 0.03;
    articulator.position.y = baseY + submergedOffset + gentleBounce;
    articulator.rotation.y = (1.0 - animState.activationProgress) * 0.22;
  }
}

/**
 * 30) SunkenCanalSluiceWaterwheelLockMechanism — 沉没水乡黄铜水闸绞盘与水车排水机关
 */
export class SunkenCanalSluiceWaterwheelLockMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_sunken_canal_sluice_waterwheel_lock',
      nameZh: '沉没水乡黄铜水闸绞盘与水车排水机关',
      nameEn: 'Sunken Canal Brass Sluice-Winch & Drainage Waterwheel Lock',
      category: 'hydraulic_lock',
      minFoundationSkirtM: 1.5,
      baseGrid: [30, 26, 24],
      articulatorPivotNorm: { x: 0.35, y: 0.5, z: 0.5 },
      stonePalette: [0x525d63, 0x424b50, 0x647178, 0x353d42],
      mortarHex: 0x23292d,
      timberPalette: [0x66452b, 0x523620, 0x7c5536],
      ironPalette: [0x343d47, 0x262d36, 0x485461],
      bronzePalette: [0xc99a3b, 0xa87e28, 0xe2b454],
      runeHex: 0x22d3ee,
      tags: ['ecological_puzzle', 'sunken_canal', 'waterwheel_sluice', 'saga_05'],
      loreZh: '地下三层半淹水乡街巷的古石运河水闸与黄铜蜗轮排水水车，旋动绞盘排干积水后，可显露盲眼银镜工匠托比亚斯被淹没的地下密室门。',
      interactionSpec: {
        skillZh: '运动或调查',
        dc: 13,
        actionPromptZh: '啮合黄铜水闸蜗轮绞盘，驱动排水水车降低半淹水乡街巷水位',
        tacticalEffectZh: '排干运河暗巷积水，显露银镜工匠托比亚斯的地下玻璃工坊密室门',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Sunken canal masonry lock piers, sluice channel & submerged silver-mirror artisan vault doorway
    p.box(2, gy + 1, 3, 7, gy + 18, cfg.sz - 4, sFn, SURF_STONE);
    p.box(cfg.sx - 8, gy + 1, 3, cfg.sx - 3, gy + 18, cfg.sz - 4, sFn, SURF_STONE);
    p.box(7, gy + 14, 5, cfg.sx - 8, gy + 18, cfg.sz - 6, sFn, SURF_STONE);

    // Submerged silver-mirror workshop secret door frame tucked in lower right pier
    p.box(cfg.sx - 8, gy + 3, cfg.cz - 2, cfg.sx - 8, gy + 10, cfg.cz + 2, bFn, SURF_BRONZE);
    p.box(cfg.sx - 8, gy + 4, cfg.cz - 1, cfg.sx - 8, gy + 9, cfg.cz + 1, this.runeHex, SURF_EMISSIVE);

    // Iron sluice guide rails & top brass worm-gear winch stand
    p.box(8, gy + 2, cfg.cz - 1, 9, gy + 15, cfg.cz + 1, iFn, SURF_IRON);
    p.box(cfg.sx - 10, gy + 2, cfg.cz - 1, cfg.sx - 9, gy + 15, cfg.cz + 1, iFn, SURF_IRON);
    p.cylinder(cfg.cx + 3, cfg.cz, gy + 18, gy + 21, 2.5, 2.2, bFn, SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const wheelX = Math.max(5, Math.round(cfg.sx * 0.35));
    const midY = gy + Math.round((cfg.sy - gy) * 0.5);
    const tFnZ = this.timberFn('z');
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Brass-hubbed timber drainage waterwheel & spokes
    const r = cfg.isMonumental ? 7 : cfg.isCompact ? 4 : 5;
    p.box(wheelX - 2, midY - 1, cfg.cz - 1, wheelX + 2, midY + 1, cfg.cz + 1, iFn, SURF_IRON);
    p.box(wheelX - 1, midY - r, cfg.cz, wheelX + 1, midY + r, cfg.cz, tFnZ, SURF_TIMBER);
    p.box(wheelX - 1, midY, cfg.cz - r, wheelX + 1, midY, cfg.cz + r, tFnZ, SURF_TIMBER);
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const py = Math.round(midY + Math.sin(rad) * r);
      const pz = Math.round(cfg.cz + Math.cos(rad) * r);
      p.box(wheelX - 1, py, pz, wheelX + 1, py, pz, bFn, SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState) {
    const speed = 0.7 + animState.activationProgress * 2.8;
    articulator.rotation.x = animState.elapsed * speed;
  }
}

/**
 * 31) MandrakeHoneyTeaHarvestBedMechanism — 地下花房曼德拉草隔音活采苗圃
 */
export class MandrakeHoneyTeaHarvestBedMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_mandrake_honey_tea_harvest_bed',
      nameZh: '地下花房曼德拉草隔音活采苗圃',
      nameEn: 'Subterranean Conservatory Mandrake Honey-Tea & Earmuff Harvest Bed',
      category: 'ecological_puzzle',
      minFoundationSkirtM: 1.25,
      baseGrid: [24, 22, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.48, z: 0.5 },
      stonePalette: [0x5c5850, 0x4b4841, 0x6e695f, 0x3d3a34],
      mortarHex: 0x2a2823,
      timberPalette: [0x785030, 0x613f25, 0x8f613c],
      ironPalette: [0x38414a, 0x2a3138, 0x4c5863],
      bronzePalette: [0xcf9b3e, 0xad7f2a, 0xe6b65c],
      runeHex: 0x4ade80,
      tags: ['ecological_puzzle', 'dungeon_meshi', 'mandrake_harvest', 'saga_07'],
      loreZh: '地下三层薇薇安女巫花房的阶梯温床，旁置双层绵羊蜂蜡耳罩与温热锡兰蜂蜜红茶铜壶；令百年人形曼德拉参王酣睡后无伤拔出，药力胜硬拔五倍。',
      interactionSpec: {
        skillZh: '自然或医药',
        dc: 13,
        actionPromptZh: '佩戴蜂蜡绵羊绒耳罩并浇灌温热蜂蜜红茶，无伤活采百年曼德拉参王',
        tacticalEffectZh: '避免尖啸音波反噬，无损收获高药力曼德拉草块茎与百年参王信物',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnX = this.timberFn('x');
    const bFn = this.bronzeFn();

    // Raised stone & cedar conservatory planter bed filled with dark fertile humus loam
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 6, cfg.sz - 4, sFn, SURF_STONE);
    p.box(4, gy + 6, 4, cfg.sx - 5, gy + 7, cfg.sz - 5, tFnX, SURF_TIMBER);
    p.box(5, gy + 5, 5, cfg.sx - 6, gy + 7, cfg.sz - 6, 0x3b281c, SURF_STONE);

    // Side timber post hanging sheepwool-beeswax earmuffs & brass teapot of warm honey black tea
    p.box(4, gy + 7, 4, 5, gy + 13, 5, tFnX, SURF_TIMBER);
    p.sphere(5, gy + 12, 6, 1.3, 0xfef3c7, SURF_TIMBER);
    p.cylinder(cfg.sx - 7, 6, gy + 8, gy + 11, 2.0, 1.6, bFn, SURF_BRONZE);
    p.set(cfg.sx - 7, gy + 11, 6, 0xf59e0b, SURF_EMISSIVE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const rootFn = this.timberFn('y');

    // Century-old humanoid Mandrake King root torso, arms & lush emerald leaf crown
    p.cylinder(cfg.cx, cfg.cz, gy + 6, gy + 11, 2.0, 2.4, rootFn, SURF_TIMBER);
    p.sphere(cfg.cx, gy + 12, cfg.cz, 1.8, rootFn, SURF_TIMBER);
    p.line3D(cfg.cx - 3, gy + 10, cfg.cz, cfg.cx + 3, gy + 10, cfg.cz, 0.6, rootFn, SURF_TIMBER);
    p.cylinder(cfg.cx, cfg.cz, gy + 14, gy + 17, 3.2, 1.2, 0x22c55e, SURF_STONE);
    p.set(cfg.cx, gy + 17, cfg.cz, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    const harvestLift = animState.activationProgress * 0.42;
    articulator.position.y = baseY + harvestLift;
    articulator.rotation.z = (1.0 - animState.activationProgress) * Math.sin(animState.elapsed * 3.0) * 0.08;
  }
}

/**
 * 32) DungeonCleanerKeystoneDovetailWallMechanism — 迷宫清道夫不可移动拱心石密码墙
 */
export class DungeonCleanerKeystoneDovetailWallMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_dungeon_cleaner_keystone_dovetail_wall',
      nameZh: '迷宫清道夫不可移动拱心石密码墙',
      nameEn: 'Dungeon-Cleaner Seventh-Column Dovetail Keystone Cipher Wall',
      category: 'cipher_wall',
      minFoundationSkirtM: 1.35,
      baseGrid: [30, 26, 18],
      articulatorPivotNorm: { x: 0.5, y: 0.46, z: 0.5 },
      stonePalette: [0x615d56, 0x504c46, 0x736e66, 0x423f3a],
      mortarHex: 0x2b2926,
      timberPalette: [0x6e4729, 0x593920, 0x825533],
      ironPalette: [0x37404a, 0x293038, 0x4b5663],
      bronzePalette: [0xcc9c3d, 0xab8029, 0xe3b456],
      runeHex: 0xfbbf24,
      tags: ['ecological_puzzle', 'dungeon_meshi', 'dungeon_cleaner', 'saga_10'],
      loreZh: '五层石匠行会厅的一级承重剪力密码墙，强行爆破会招致清道夫硅虫群连夜反击修复；唯按矮人黄铜折尺线索以“三轻两重”轻叩第七列燕尾榫拱心石，拟态砖虫便会自动退让敞开深层捷径。',
      interactionSpec: {
        skillZh: '调查或巧手',
        dc: 13,
        actionPromptZh: '以矮人黄铜折尺定位第七列燕尾榫拱心石，按“三轻两重”节拍叩击',
        tacticalEffectZh: '拟态砖甲虫与营造魔像整齐退开，免战开启通往深层迷宫的隐藏拱门捷径',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Flanking Dwarven ashlar shear-wall piers, corbelled arch lintel & lost-and-found brass ruler niche
    p.box(2, gy + 1, cfg.cz - 3, 7, gy + 20, cfg.cz + 3, sFn, SURF_STONE);
    p.box(cfg.sx - 8, gy + 1, cfg.cz - 3, cfg.sx - 3, gy + 20, cfg.cz + 3, sFn, SURF_STONE);
    p.box(2, gy + 16, cfg.cz - 3, cfg.sx - 3, gy + 21, cfg.cz + 3, sFn, SURF_STONE);

    // Lost-and-found niche on left pier holding Durin's Dwarven brass folding ruler
    p.box(4, gy + 8, cfg.cz + 3, 6, gy + 11, cfg.cz + 3, iFn, SURF_IRON);
    p.box(4, gy + 9, cfg.cz + 3, 6, gy + 9, cfg.cz + 4, bFn, SURF_BRONZE);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt ^ 0x33);
    const bFn = this.bronzeFn();

    // Mimic brick-beetle masonry infill & 7th-column dovetail brass-inlaid keystone
    p.box(8, gy + 2, cfg.cz - 2, cfg.sx - 9, gy + 15, cfg.cz + 2, sFn, SURF_STONE);
    p.box(cfg.cx - 2, gy + 13, cfg.cz - 3, cfg.cx + 2, gy + 16, cfg.cz + 3, bFn, SURF_BRONZE);
    p.set(cfg.cx, gy + 14, cfg.cz + 3, this.runeHex, SURF_EMISSIVE);
    // Subtle cleaner-beetle carapace nodes along mortar courses
    for (let y = gy + 4; y <= gy + 12; y += 4) {
      p.set(cfg.cx - 4, y, cfg.cz + 2, 0x92400e, SURF_BRONZE);
      p.set(cfg.cx + 4, y, cfg.cz + 2, 0x92400e, SURF_BRONZE);
    }
  }

  applyKinematicAnimation(articulator, animState, cfg) {
    const baseZ = (this.articulatorPivotNorm.z - 0.5) * cfg.sz * cfg.voxelSize;
    const baseY = this.articulatorPivotNorm.y * (cfg.sy - cfg.groundY) * cfg.voxelSize;
    // Slides neatly backward and upward into the lintel pocket when unlocked
    articulator.position.z = baseZ - animState.activationProgress * 0.55;
    articulator.position.y = baseY + animState.activationProgress * 1.15;
  }
}

/**
 * 33) SubterraneanCottageHearthStewpotStationMechanism — 地下民居石壁炉与《迷宫饭》铁锅安全屋炊事台
 */
export class SubterraneanCottageHearthStewpotStationMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_subterranean_cottage_hearth_stewpot_station',
      nameZh: '地下民居石壁炉与迷宫饭铁锅安全屋炊事台',
      nameEn: 'Subterranean Cottage Stone Hearth & Monster-Stewpot Cooking Station',
      category: 'subterranean_hearth',
      minFoundationSkirtM: 1.35,
      baseGrid: [28, 26, 24],
      articulatorPivotNorm: { x: 0.5, y: 0.38, z: 0.52 },
      stonePalette: [0x665e55, 0x544d45, 0x786f65, 0x453f38],
      mortarHex: 0x2d2924,
      timberPalette: [0x734a2b, 0x5c3a21, 0x8a5b37],
      ironPalette: [0x2d333b, 0x20252b, 0x404854],
      bronzePalette: [0xc7923e, 0xa6762b, 0xdead58],
      runeHex: 0xf97316,
      tags: ['subterranean_house', 'dungeon_meshi', 'hearth_stewpot', 'safe_haven'],
      loreZh: '地下石砌民居内的烟囱壁炉与悬吊铸铁大炖锅，添柴生火即可就地烹调魔物食材热汤恢复生命与法术位、驱散寒湿疲惫，壁炉木架上还留有前人冒险手记。',
      interactionSpec: {
        skillZh: '生存或厨艺',
        dc: 10,
        actionPromptZh: '在地下房屋石壁炉添柴生火，用铸铁大锅炖煮魔物浓汤并翻阅壁炉架手记',
        tacticalEffectZh: '全队恢复生命值与法术位、消除寒湿疲惫状态，并获取前人迷宫生态手记',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const tFnX = this.timberFn('x');
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Cozy subterranean cottage stone hearth arch, fireback, chimney breast & hearthstone apron
    p.box(3, gy + 1, 3, cfg.sx - 4, gy + 2, cfg.sz - 4, sFn, SURF_STONE);
    p.box(4, gy + 3, 4, 8, gy + 14, cfg.cz + 3, sFn, SURF_STONE);
    p.box(cfg.sx - 9, gy + 3, 4, cfg.sx - 5, gy + 14, cfg.cz + 3, sFn, SURF_STONE);
    p.box(4, gy + 3, 4, cfg.sx - 5, gy + 15, 7, sFn, SURF_STONE);
    p.box(6, gy + 15, 4, cfg.sx - 7, gy + 22, 10, sFn, SURF_STONE);

    // Timber mantelpiece beam + leather-bound adventure journal & brass spice jars
    p.box(3, gy + 14, 7, cfg.sx - 4, gy + 15, cfg.cz + 4, tFnX, SURF_TIMBER);
    p.box(6, gy + 16, 8, 10, gy + 17, 11, 0x7c2d12, SURF_TIMBER);
    p.cylinder(cfg.sx - 8, 9, gy + 16, gy + 18, 1.2, 1.0, bFn, SURF_BRONZE);

    // Glowing hearth firewood logs, iron crane arm & ember bed
    p.box(9, gy + 3, 8, cfg.sx - 10, gy + 4, cfg.cz + 2, tFnX, SURF_TIMBER);
    p.box(10, gy + 4, 9, cfg.sx - 11, gy + 5, cfg.cz + 1, this.runeHex, SURF_EMISSIVE);
    p.line3D(8, gy + 13, cfg.cz, cfg.cx, gy + 13, cfg.cz, 0.7, iFn, SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const iFn = this.ironFn();
    const bFn = this.bronzeFn();

    // Suspended cast-iron monster stewpot, chain hook & simmering golden-cream dungeon soup
    p.box(cfg.cx, gy + 9, cfg.cz, cfg.cx, gy + 13, cfg.cz, iFn, SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz, gy + 5, gy + 9, 3.2, 3.8, iFn, SURF_IRON);
    p.cylinder(cfg.cx, cfg.cz, gy + 8, gy + 9, 3.3, 3.3, 0xfbbf24, SURF_EMISSIVE);
    p.line3D(cfg.cx + 1, gy + 9, cfg.cz, cfg.cx + 3, gy + 11, cfg.cz + 1, 0.5, bFn, SURF_BRONZE);
  }

  applyKinematicAnimation(articulator, animState) {
    const simmerSwing = (0.35 + animState.activationProgress * 0.65) * Math.sin(animState.elapsed * 2.8) * 0.06;
    articulator.rotation.z = simmerSwing;
    articulator.rotation.y = Math.sin(animState.elapsed * 1.4) * 0.08;
  }
}

/**
 * 34) OtherworlderHexagramAstrolabeDialMechanism — 异界穿越者三环浑天六芒星盘解谜台
 */
export class OtherworlderHexagramAstrolabeDialMechanism extends FortressMechanismBase {
  constructor() {
    super({
      id: 'mech_otherworlder_hexagram_astrolabe_dial',
      nameZh: '异界穿越者三环浑天六芒星盘解谜台',
      nameEn: 'Otherworlder Three-Ring Armillary Hexagram Astrolabe Dial',
      category: 'arcane_device',
      minFoundationSkirtM: 1.35,
      baseGrid: [26, 28, 26],
      articulatorPivotNorm: { x: 0.5, y: 0.58, z: 0.5 },
      stonePalette: [0x3e424d, 0x30343d, 0x4f5563, 0x252830],
      mortarHex: 0x1b1e24,
      timberPalette: [0x5e3d24, 0x4a2f1b, 0x734c2e],
      ironPalette: [0x384252, 0x29313d, 0x4d5a6e],
      bronzePalette: [0xd4a442, 0xb3862c, 0xebc063],
      runeHex: 0x60a5fa,
      tags: ['ecological_puzzle', 'otherworlder_astrolabe', 'hexagram_dial', 'saga_02'],
      loreZh: '第六层沉没尖塔书斋内的黑曜三环浑天六芒星盘台，台沿镌刻微积分无穷小求和算符；对照星野诚一“Hoshino 1924”机械怀表 11:42 刻度校对三环星角即可开启异界秘宝匣。',
      interactionSpec: {
        skillZh: '奥术或调查',
        dc: 14,
        actionPromptZh: '对照机械怀表 11:42 刻度与微积分星角，旋转三层微体素符文浑天石环',
        tacticalEffectZh: '三环六芒星芒共鸣对位，弹出沉没尖塔书斋隐藏的异界学者秘宝匣',
      },
    });
  }

  sculptStaticStructure(p, cfg) {
    const gy = cfg.groundY;
    const sFn = this.stoneFn(cfg.seedInt);
    const bFn = this.bronzeFn();
    const iFn = this.ironFn();

    // Octagonal obsidian-ashlar scholar pedestal, pocketwatch reading lectern & recessed relic coffer
    p.cylinder(cfg.cx, cfg.cz, gy + 1, gy + 4, 8.6, 7.6, sFn, SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 4, gy + 10, 5.4, 4.6, sFn, SURF_STONE);
    p.cylinder(cfg.cx, cfg.cz, gy + 9, gy + 10, 5.2, 5.2, bFn, SURF_BRONZE);

    // Front brass pocketwatch cradle & glowing calculus rune strip + coffer drawer
    p.box(cfg.cx - 2, gy + 5, cfg.cz + 4, cfg.cx + 2, gy + 8, cfg.cz + 6, bFn, SURF_BRONZE);
    p.set(cfg.cx, gy + 9, cfg.cz + 5, 0xfef08a, SURF_EMISSIVE);
    p.box(cfg.cx - 3, gy + 2, cfg.cz + 5, cfg.cx + 3, gy + 4, cfg.cz + 7, iFn, SURF_IRON);
  }

  sculptArticulatingPart(p, cfg) {
    const gy = cfg.groundY;
    const midY = gy + Math.round((cfg.sy - gy) * 0.58);
    const rOut = cfg.isMonumental ? 8 : cfg.isCompact ? 5 : 6;
    const rMid = Math.max(3, rOut - 2);
    const bFn = this.bronzeFn();
    const sFn = this.stoneFn(cfg.seedInt ^ 0x77);

    // Three concentric micro-voxel runic stone & gilded-bronze armillary rings + central hexagram star core
    for (let deg = 0; deg < 360; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      const ox = Math.round(cfg.cx + Math.cos(rad) * rOut);
      const oy = Math.round(midY + Math.sin(rad) * rOut);
      p.set(ox, oy, cfg.cz, sFn, SURF_STONE);

      const mx = Math.round(cfg.cx + Math.cos(rad) * rMid);
      const mz = Math.round(cfg.cz + Math.sin(rad) * rMid);
      p.set(mx, midY, mz, bFn, SURF_BRONZE);

      const iy = Math.round(midY + Math.cos(rad) * Math.max(2, rMid - 1));
      const iz = Math.round(cfg.cz + Math.sin(rad) * Math.max(2, rMid - 1));
      p.set(cfg.cx, iy, iz, bFn, SURF_BRONZE);
    }
    // Six-pointed hexagram intersecting bronze struts & central star-calculus crystal
    p.line3D(cfg.cx - 3, midY - 2, cfg.cz, cfg.cx + 3, midY - 2, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.line3D(cfg.cx - 3, midY - 2, cfg.cz, cfg.cx, midY + 3, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.line3D(cfg.cx + 3, midY - 2, cfg.cz, cfg.cx, midY + 3, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.line3D(cfg.cx - 3, midY + 2, cfg.cz, cfg.cx + 3, midY + 2, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.line3D(cfg.cx - 3, midY + 2, cfg.cz, cfg.cx, midY - 3, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.line3D(cfg.cx + 3, midY + 2, cfg.cz, cfg.cx, midY - 3, cfg.cz, 0.5, bFn, SURF_BRONZE);
    p.sphere(cfg.cx, midY, cfg.cz, 1.5, this.runeHex, SURF_EMISSIVE);
  }

  applyKinematicAnimation(articulator, animState) {
    const freeSpin = (1.0 - animState.activationProgress) * animState.elapsed * 0.65;
    const lockedAngle = animState.activationProgress * (Math.PI / 6);
    articulator.rotation.y = freeSpin + lockedAngle;
    articulator.rotation.z = (1.0 - animState.activationProgress) * Math.sin(animState.elapsed * 0.9) * 0.18;
  }
}

export const DUNGEON_MESHI_FORTRESS_MECHANISM_CLASSES = Object.freeze([
  MimicChestAcousticDiscerningMechanism,
  LivingArmorWormwoodSmokeBrazierMechanism,
  WalkingMushroomSporeBridgeCultivatorMechanism,
  SunkenCanalSluiceWaterwheelLockMechanism,
  MandrakeHoneyTeaHarvestBedMechanism,
  DungeonCleanerKeystoneDovetailWallMechanism,
  SubterraneanCottageHearthStewpotStationMechanism,
  OtherworlderHexagramAstrolabeDialMechanism,
]);

export const DUNGEON_MESHI_FORTRESS_MECHANISM_IDS = Object.freeze([
  'mech_mimic_chest_acoustic_discerning_puzzle',
  'mech_living_armor_wormwood_smoke_brazier',
  'mech_walking_mushroom_spore_bridge_cultivator',
  'mech_sunken_canal_sluice_waterwheel_lock',
  'mech_mandrake_honey_tea_harvest_bed',
  'mech_dungeon_cleaner_keystone_dovetail_wall',
  'mech_subterranean_cottage_hearth_stewpot_station',
  'mech_otherworlder_hexagram_astrolabe_dial',
]);

export const FORTRESS_MECHANISM_CLASSES = Object.freeze([
  ColossalSiegeBallistaMechanism,
  PortcullisGatehouseMechanism,
  RotatingRunicObeliskMechanism,
  CollapsedDrawbridgeRampMechanism,
  PressurePlateFlameJetMechanism,
  DragonBindingChainPylonMechanism,
  AncientElevatingAltarMechanism,
  CounterweightTrebuchetMechanism,
  ArcaneAegisProjectorMechanism,
  DwarvenOreCraneDerrickMechanism,
  SluiceFloodgateWheelMechanism,
  WarhornSignalBrazierMechanism,
  PendulumGuillotineArchMechanism,
  AstralSunMirrorDialMechanism,
  CoastalHarborCapstanCraneMechanism,
  HighwayTollBarrierGateMechanism,
  VolcanicMagmaSluiceChannelMechanism,
  OrcishCoveredBatteringRamMechanism,
  CorsairCoastalCannonBatteryMechanism,
  NecroSoulBellGallowsMechanism,
  FrostboneMammothTuskhornMechanism,
  WaystationWellWinchTroughMechanism,
  BrassAstrolabeOrreryMechanism,
  NomadWindPrayerWheelPillar,
  ClockworkSteamWinchDerrick,
  ApothecarySteamAlembicTower,
  MimicChestAcousticDiscerningMechanism,
  LivingArmorWormwoodSmokeBrazierMechanism,
  WalkingMushroomSporeBridgeCultivatorMechanism,
  SunkenCanalSluiceWaterwheelLockMechanism,
  MandrakeHoneyTeaHarvestBedMechanism,
  DungeonCleanerKeystoneDovetailWallMechanism,
  SubterraneanCottageHearthStewpotStationMechanism,
  OtherworlderHexagramAstrolabeDialMechanism,
]);

const MECHANISM_INSTANCE_LIST = FORTRESS_MECHANISM_CLASSES.map((Cls) => new Cls());

export const FORTRESS_MECHANISM_BY_ID = new Map();
const FORTRESS_MECHANISM_OBJECT_MAP = {};

for (const inst of MECHANISM_INSTANCE_LIST) {
  FORTRESS_MECHANISM_BY_ID.set(inst.id, inst);
  const shortAlias = inst.id.replace(/^mech_/, '');
  FORTRESS_MECHANISM_BY_ID.set(shortAlias, inst);
  FORTRESS_MECHANISM_BY_ID.set(inst.constructor.name, inst);
  FORTRESS_MECHANISM_OBJECT_MAP[inst.id] = inst;
  GLOBAL_CONTENT_REGISTRY.registerSetPiece(inst);
}
FORTRESS_MECHANISM_BY_ID.set('BrassAstrolabe OrreryMechanism', FORTRESS_MECHANISM_OBJECT_MAP.mech_brass_astrolabe_orrery);

export const FORTRESS_MECHANISM_ARCHETYPES = Object.freeze(FORTRESS_MECHANISM_OBJECT_MAP);
export const FORTRESS_MECHANISM_LIST = Object.freeze([...MECHANISM_INSTANCE_LIST]);

/**
 * Instantiates a 3D multi-scale (`compact | standard | monumental`) fortress mechanism Group.
 */
export function buildFortressMechanism3D(mechanismId = 'mech_colossal_siege_ballista', options = {}) {
  const inst =
    (mechanismId instanceof FortressMechanismBase ? mechanismId : FORTRESS_MECHANISM_BY_ID.get(String(mechanismId))) ||
    MECHANISM_INSTANCE_LIST[0];
  return inst.build3DGroup(options);
}

/**
 * Seed-driven modular battlefield & dungeon mechanism layout planner:
 * Places non-overlapping `compact / standard / monumental` tactical mechanisms around a ring
 * outside `innerClearRadiusM` and inside `outerRadiusM` so colossal Boss arenas retain an
 * unobstructed central maneuver pit while gaining rich interactive perimeter siege/arcane machinery.
 */
export function assembleBattlefieldMechanismLayout(config = {}) {
  const seed = config.seed || 'cinder-crown-battlefield-mechs-v14';
  const rng = new FortressMechanismRNG(seed);
  const scaleVariant = FORTRESS_MECHANISM_SCALE_VARIANTS.includes(config.scaleVariant)
    ? config.scaleVariant
    : config.arenaTier === 'colossal_world_boss'
      ? 'monumental'
      : config.arenaTier === 'elite_stronghold'
        ? 'standard'
        : 'compact';

  const preferredIds =
    Array.isArray(config.preferredMechanismIds) && config.preferredMechanismIds.length > 0
      ? config.preferredMechanismIds
      : MECHANISM_INSTANCE_LIST.map((m) => m.id);

  const count = Math.max(
    1,
    Number(
      config.count ??
        (scaleVariant === 'monumental' ? 4 : scaleVariant === 'standard' ? 3 : 2)
    )
  );
  const innerClearM = Math.max(4.0, Number(config.innerClearRadiusM ?? 8.0));
  const outerMaxM = Math.max(innerClearM + 3.5, Number(config.outerRadiusM ?? 14.0) - 2.2);
  const ringRadiusM = Number(((innerClearM + outerMaxM) * 0.5).toFixed(2));
  const baseAngle = typeof config.startAngleRad === 'number' ? config.startAngleRad : rng.next() * Math.PI * 2;

  const placements = [];
  for (let i = 0; i < count; i++) {
    const rawId = preferredIds[i % preferredIds.length];
    const mech = FORTRESS_MECHANISM_BY_ID.get(rawId) || MECHANISM_INSTANCE_LIST[i % MECHANISM_INSTANCE_LIST.length];
    const vCfg = mech.resolveVariantConfig(scaleVariant, i);
    const angle = baseAngle + (i / count) * Math.PI * 2;
    const x = Number((Math.cos(angle) * ringRadiusM).toFixed(3));
    const z = Number((Math.sin(angle) * ringRadiusM).toFixed(3));
    // Face inward toward arena center (0, 0, 0)
    const rotationY = Math.atan2(-x, -z);
    placements.push({
      slotIndex: i,
      mechanismId: mech.id,
      nameZh: mech.nameZh,
      scaleVariant,
      localPos: { x, y: 0, z },
      rotationY,
      tacticalRadiusM: vCfg.tacticalRadiusM,
      foundationSkirtM: vCfg.foundationSkirtM,
    });
  }

  return placements;
}

export default {
  FORTRESS_MECHANISM_SCALE_VARIANTS,
  FORTRESS_MECHANISM_VOXEL_SIZES,
  FORTRESS_MECHANISM_STATES,
  FORTRESS_PBR_PROFILES,
  FortressMechanismBase,
  FORTRESS_MECHANISM_CLASSES,
  DUNGEON_MESHI_FORTRESS_MECHANISM_CLASSES,
  DUNGEON_MESHI_FORTRESS_MECHANISM_IDS,
  FORTRESS_MECHANISM_LIST,
  FORTRESS_MECHANISM_ARCHETYPES,
  FORTRESS_MECHANISM_BY_ID,
  resolveFortressMechanismPBRMaterials,
  buildFortressMechanism3D,
  assembleBattlefieldMechanismLayout,
};
