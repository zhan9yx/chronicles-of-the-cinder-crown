/**
 * src/world/expansions/SettlementsAndArchitectureA.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — Wave-3 Multi-Story Towns & Sacred Architectural Dioramas (Group A)
 *
 * Implements 6 Major Civilized Towns, Hamlets & Sacred Complexes (SETTLEMENTS_GROUP_A)
 * using 0.25m Style-2 MagicaVoxel / Teardown PBR micro-voxel volumes, block-coherent
 * chamfered palettes for < 50ms 6-face Greedy Meshing, exact multi-elevation walkable
 * floor & stair/gangplank bounds, resident NPCs, and frame-driven 3D animations
 * (rotating Windmill 4-blade cloth/wood sails and gilded 3D Brass Armillary Astrolabe).
 *
 * Coordinate Contract:
 *   Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   1 meter = 4 micro-voxels (VOXEL_SIZE = 0.25m).
 *   ZERO Unicode emojis anywhere.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';
import {
  ArchitecturalComplexBase,
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  ARCHITECTURAL_MASSING_TOPOLOGIES,
  ARCHITECTURAL_CONDITION_GRADES,
  ARCHITECTURAL_CONDITION_GRADE_ORDER,
  normalizeArchitecturalConditionGrade,
  deterministicRoll01,
  hashSeedString32,
  GLOBAL_CONTENT_REGISTRY,
} from '../../registry/PolymorphicBaseClasses.js';

export const SETTLEMENT_VOXEL_SIZE = 0.25;

/* ============================================================================
 * Style-2 Block-Coherent Palettes (Quantized-friendly for Fast Greedy Meshing)
 * ========================================================================== */

const PALETTE = Object.freeze({
  // Masonry, Ashlar & Foundations
  STONE_DARK: 0x4b4844,
  STONE_MID: 0x6b665f,
  STONE_LIGHT: 0x888279,
  STONE_QUOIN: 0x9c958b,
  COBBLE_A: 0x736e67,
  COBBLE_B: 0x625d57,
  GRANITE_DARK: 0x474a4f,
  GRANITE_MID: 0x5c6068,
  GRANITE_LIGHT: 0x767b83,
  ALABASTER_MAIN: 0xe6e4de,
  ALABASTER_SHADE: 0xcbc8be,
  ALABASTER_TRIM: 0xf4f2ec,

  // Timber, Half-Timber Plaster & Thatch (Antique Low-Saturation Oil-Painting Harmony, linearSat <= 0.39)
  OAK_DARK: 0x4a382b,
  OAK_MID: 0x5e422c,
  OAK_PLANK_A: 0x6e4d33,
  OAK_PLANK_B: 0x5e422b,
  PLASTER_CREAM: 0xe7dcc6,
  PLASTER_WARM: 0xd9cbb0,
  SAIL_CLOTH_A: 0xede4d2,
  SAIL_CLOTH_B: 0xd9ccb4,
  THATCH_GOLD: 0x998e7b,
  THATCH_DEEP: 0x827868,

  // Harmonized Medieval Oil-Painting Roof Slates, Patina & Terracotta (linearSat <= 0.39, 0 garish red/blue)
  SLATE_DARK: 0x454b52,
  SLATE_MID: 0x535b63,
  SLATE_BLUE: 0x566069,
  TERRACOTTA_A: 0x786660,
  TERRACOTTA_B: 0x695954,
  PATINA_COPPER: 0x586964,

  // Metals (MAT_METAL)
  IRON_DARK: 0x434850,
  IRON_STEEL: 0x737b85,
  COPPER_FORGE: 0x8c5835,
  BRONZE_TRIM: 0x94713b,
  BRASS_GOLD: 0xb8964c,

  // Foliage, Crops, Botanicals, Earth & Myconid Caps (Classical Oil-Painting Saturation)
  SOIL_DARK: 0x4a3828,
  TURF_MOSS: 0x4b6138,
  TURF_MEADOW: 0x5c7344,
  WHEAT_GOLD: 0xc49c46,
  WHEAT_STEM: 0xa17d34,
  PUMPKIN_ORANGE: 0xb56531,
  FLOWER_MADDER: 0x9e5246,
  FLOWER_OCHRE: 0xc29653,
  HERB_SAGE: 0x687c62,
  GRAPE_BURGUNDY: 0x6b2d42,
  AQUEDUCT_WATER: 0x4b7f8f,
  ELDER_BARK_A: 0x523f30,
  ELDER_BARK_B: 0x47382b,
  ELDER_LEAF_A: 0x3b5c41,
  ELDER_LEAF_B: 0x4b6e50,
  ELDER_LEAF_GOLD: 0x857a3b,
  FUNGUS_STALK: 0xcfc7b6,
  FUNGUS_GILL: 0x9c9282,
  CAP_TEAL_MAIN: 0x2c6664,
  CAP_TEAL_RIM: 0x3c7d7a,
  CAP_VIOLET_MAIN: 0x523c69,
  CAP_VIOLET_RIM: 0x684e82,
  CAP_AMBER_MAIN: 0x8f5326,
  CAP_AMBER_RIM: 0xa86432,

  // HDR Emissives (MAT_EMISSIVE)
  GLOW_AMBER_WINDOW: 0xffb84d,
  GLOW_LANTERN: 0xffcf70,
  GLOW_MOLTEN_SLAG: 0xff5917,
  GLOW_MOLTEN_CORE: 0xffaa2b,
  GLOW_STAR_CYAN: 0x5ce1ff,
  GLOW_STAR_GOLD: 0xffdf6b,
  GLOW_STAR_VIOLET: 0xb87aff,
  GLOW_DRUID_EMERALD: 0x2ef29c,
  GLOW_MOON_POOL: 0x63f5ff,
  GLOW_SPORE_TEAL: 0x4cfce8,
  GLOW_SPORE_VIOLET: 0xd49bff,
  GLOW_SPORE_AMBER: 0xffc847,

  // V19 4-Tier Structural Wealth & Decay Pigments (Low-Saturation Oil-Painting Harmony, 0 Garish Roofs)
  MUD_DAUB_OCHRE: 0x9e8863,
  MUD_PLASTER_STAIN: 0x827052,
  WATTLE_LATH_BAMBOO: 0x6b5638,
  ROTTEN_TIMBER: 0x4f4740,
  OILED_PAPER_YELLOW: 0xc8b278,
  MOSS_PATCH_DEEP: 0x4e5c4a,
  IVY_VINE_LEAF: 0x465c3e,
  CHARRED_RAFTER: 0x3d3835,
  SCORCHED_STONE: 0x4a4642,
  BURLAP_TARP_A: 0x8a8173,
  BURLAP_TARP_B: 0x756d61,
  RUSTED_IRON: 0x59453b,
  PLASTER_DAMP_STREAK: 0xb8ad99,
  RIVER_COBBLE_A: 0x69655e,
  RIVER_COBBLE_B: 0x57544e,
  SOOT_BRICK_A: 0x544640,
  SOOT_BRICK_B: 0x453d39,
  CRACKED_JAR_CLAY: 0x6e594d,
  THATCH_STRAW_A: 0x948977,
  THATCH_STRAW_B: 0x7d7465,
  CEDAR_SHINGLE_A: 0x61574e,
  CEDAR_SHINGLE_B: 0x524942,
  WEATHERED_CLAY_A: 0x786760,
  WEATHERED_CLAY_B: 0x665852,
});

/* ============================================================================
 * Local Meter-Space Micro-Voxel Builder (0.25m Resolution + Optional Painter)
 * ========================================================================== */

class LocalDioramaBuilder {
  constructor(minX, minY, minZ, maxX, maxY, maxZ, externalTarget = null) {
    this.minX = minX;
    this.minY = minY;
    this.minZ = minZ;
    this.maxX = maxX;
    this.maxY = maxY;
    this.maxZ = maxZ;
    this.scale = 4; // 4 micro-voxels per meter (0.25m)
    this.originOffset = { x: minX, y: minY, z: minZ };

    this.externalPainter = externalTarget?.painter || null;
    this.worldOrigin = externalTarget?.worldPos || { x: 0, y: 0, z: 0 };

    if (!this.externalPainter) {
      const sx = Math.max(4, Math.round((maxX - minX) * this.scale));
      const sy = Math.max(4, Math.round((maxY - minY) * this.scale));
      const sz = Math.max(4, Math.round((maxZ - minZ) * this.scale));
      this.vol = new MicroVoxelVolume(sx, sy, sz);
    } else {
      this.vol = null;
    }
  }

  _vx(lx) {
    return Math.round((lx - this.minX) * this.scale);
  }

  _vy(ly) {
    return Math.round((ly - this.minY) * this.scale);
  }

  _vz(lz) {
    return Math.round((lz - this.minZ) * this.scale);
  }

  boxM(x0, y0, z0, x1, y1, z1, col, mat = MAT_MATTE) {
    const ax = Math.min(x0, x1);
    const bx = Math.max(x0, x1);
    const ay = Math.min(y0, y1);
    const by = Math.max(y0, y1);
    const az = Math.min(z0, z1);
    const bz = Math.max(z0, z1);

    if (this.externalPainter) {
      const wx = this.worldOrigin.x;
      const wy = this.worldOrigin.y;
      const wz = this.worldOrigin.z;
      this.externalPainter.boxM(ax + wx, ay + wy, az + wz, bx + wx, by + wy, bz + wz, col, mat);
      return this;
    }

    const vx0 = this._vx(ax);
    const vx1 = Math.max(vx0, this._vx(bx) - 1);
    const vy0 = this._vy(ay);
    const vy1 = Math.max(vy0, this._vy(by) - 1);
    const vz0 = this._vz(az);
    const vz1 = Math.max(vz0, this._vz(bz) - 1);
    this.vol.box(vx0, vy0, vz0, vx1, vy1, vz1, col, mat);
    return this;
  }

  carveM(x0, y0, z0, x1, y1, z1) {
    return this.boxM(x0, y0, z0, x1, y1, z1, 0);
  }

  /**
   * Style-2 Chamfered Octagonal Prism around (cx, cz) from y0 to y1 with outer radius r.
   * Composed of 3 overlapping axis-aligned boxes for crisp MagicaVoxel facets and ~92% greedy quad reduction.
   */
  octagonPrismM(cx, cz, y0, y1, r, col, mat = MAT_MATTE) {
    const q = Math.round(r * 4) / 4;
    const c = Math.max(0.25, Math.round(r * 0.7 * 4) / 4);
    const d = Math.max(0.25, Math.round(r * 0.82 * 4) / 4);
    this.boxM(cx - c, y0, cz - q, cx + c, y1, cz + q, col, mat);
    this.boxM(cx - q, y0, cz - c, cx + q, y1, cz + c, col, mat);
    this.boxM(cx - d, y0, cz - d, cx + d, y1, cz + d, col, mat);
    return this;
  }

  /**
   * Builds a block-coherent cobblestone terrace slab whose walkable +Y top surface is exactly yTop.
   */
  cobbleTerrace(x0, yBottom, z0, x1, yTop, z1, baseCol = PALETTE.STONE_MID, cobbleA = PALETTE.COBBLE_A, cobbleB = PALETTE.COBBLE_B) {
    this.boxM(x0, yBottom, z0, x1, yTop - 0.25, z1, baseCol);
    this.boxM(x0, yTop - 0.25, z0, x1, yTop, z1, cobbleA);
    for (let x = x0 + 0.75; x <= x1 - 2.0; x += 2.5) {
      for (let z = z0 + 0.75; z <= z1 - 2.0; z += 2.5) {
        this.boxM(x, yTop - 0.25, z, x + 1.25, yTop, z + 1.25, cobbleB);
      }
    }
    this.boxM(x0, yTop - 0.5, z0, x1, yTop, z0 + 0.25, PALETTE.STONE_QUOIN);
    this.boxM(x0, yTop - 0.5, z1 - 0.25, x1, yTop, z1, PALETTE.STONE_QUOIN);
    this.boxM(x0, yTop - 0.5, z0, x0 + 0.25, yTop, z1, PALETTE.STONE_QUOIN);
    this.boxM(x1 - 0.25, yTop - 0.5, z0, x1, yTop, z1, PALETTE.STONE_QUOIN);
    return this;
  }

  /**
   * Builds a Style-2 half-timbered plaster & dark-oak framed story shell (hollow interior).
   */
  halfTimberShell(x0, y0, z0, x1, y1, z1, plasterCol = PALETTE.PLASTER_CREAM, timberCol = PALETTE.OAK_DARK) {
    const t = 0.5;
    this.boxM(x0, y0, z0, x1, y1, z1, plasterCol);
    this.carveM(x0 + t, y0, z0 + t, x1 - t, y1, z1 - t);

    this.boxM(x0, y0, z0, x1, y0 + 0.25, z0 + 0.25, timberCol);
    this.boxM(x0, y0, z1 - 0.25, x1, y0 + 0.25, z1, timberCol);
    this.boxM(x0, y0, z0, x0 + 0.25, y0 + 0.25, z1, timberCol);
    this.boxM(x1 - 0.25, y0, z0, x1, y0 + 0.25, z1, timberCol);

    this.boxM(x0, y1 - 0.25, z0, x1, y1, z0 + 0.25, timberCol);
    this.boxM(x0, y1 - 0.25, z1 - 0.25, x1, y1, z1, timberCol);
    this.boxM(x0, y1 - 0.25, z0, x0 + 0.25, y1, z1, timberCol);
    this.boxM(x1 - 0.25, y1 - 0.25, z0, x1, y1, z1, timberCol);

    const stepX = Math.max(2.25, (x1 - x0) / 3);
    for (let x = x0; x <= x1 - 0.25; x += stepX) {
      const px = Math.min(x1 - 0.25, Math.round(x * 4) / 4);
      this.boxM(px, y0, z0, px + 0.25, y1, z0 + 0.25, timberCol);
      this.boxM(px, y0, z1 - 0.25, px + 0.25, y1, z1, timberCol);
    }
    this.boxM(x1 - 0.25, y0, z0, x1, y1, z0 + 0.25, timberCol);
    this.boxM(x1 - 0.25, y0, z1 - 0.25, x1, y1, z1, timberCol);

    const stepZ = Math.max(2.25, (z1 - z0) / 3);
    for (let z = z0; z <= z1 - 0.25; z += stepZ) {
      const pz = Math.min(z1 - 0.25, Math.round(z * 4) / 4);
      this.boxM(x0, y0, pz, x0 + 0.25, y1, pz + 0.25, timberCol);
      this.boxM(x1 - 0.25, y0, pz, x1, y1, pz + 0.25, timberCol);
    }
    return this;
  }

  glowingWindowZ(cx, yBottom, zFace, width, height, glowCol = PALETTE.GLOW_AMBER_WINDOW, frameCol = PALETTE.OAK_DARK) {
    const hw = width * 0.5;
    this.boxM(cx - hw - 0.25, yBottom - 0.25, zFace - 0.25, cx + hw + 0.25, yBottom + height + 0.25, zFace + 0.25, frameCol);
    this.boxM(cx - hw, yBottom, zFace - 0.25, cx + hw, yBottom + height, zFace + 0.25, glowCol, MAT_EMISSIVE);
    this.boxM(cx - 0.125, yBottom, zFace - 0.25, cx + 0.125, yBottom + height, zFace + 0.25, frameCol);
    return this;
  }

  glowingWindowX(xFace, yBottom, cz, depth, height, glowCol = PALETTE.GLOW_AMBER_WINDOW, frameCol = PALETTE.OAK_DARK) {
    const hd = depth * 0.5;
    this.boxM(xFace - 0.25, yBottom - 0.25, cz - hd - 0.25, xFace + 0.25, yBottom + height + 0.25, cz + hd + 0.25, frameCol);
    this.boxM(xFace - 0.25, yBottom, cz - hd, xFace + 0.25, yBottom + height, cz + hd, glowCol, MAT_EMISSIVE);
    this.boxM(xFace - 0.25, yBottom, cz - 0.125, xFace + 0.25, yBottom + height, cz + 0.125, frameCol);
    return this;
  }

  pitchedRoof(x0, yBase, z0, x1, z1, height, ridgeAxis = 'x', roofColA = PALETTE.SLATE_MID, roofColB = PALETTE.SLATE_DARK, gableCol = PALETTE.PLASTER_CREAM, trimCol = PALETTE.OAK_DARK) {
    const steps = Math.max(2, Math.round(height * 4));
    const overhang = 0.5;

    if (ridgeAxis === 'x') {
      const halfSpan = (z1 - z0) * 0.5 + overhang;
      const midZ = (z0 + z1) * 0.5;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const curHalf = Math.max(0.25, Math.round(halfSpan * (1 - t0) * 4) / 4);
        const ly = yBase + i * 0.25;
        const col = (i >> 1) % 2 === 0 ? roofColA : roofColB;
        if (curHalf > 0.5) {
          this.boxM(x0, ly, midZ - curHalf + 0.25, x1, ly + 0.25, midZ + curHalf - 0.25, gableCol);
          if (x1 - x0 > 2.0 && curHalf > 1.0) {
            this.carveM(x0 + 0.5, ly, midZ - curHalf + 0.75, x1 - 0.5, ly + 0.25, midZ + curHalf - 0.75);
          }
        }
        this.boxM(x0 - overhang, ly, midZ - curHalf, x1 + overhang, ly + 0.25, midZ - curHalf + 0.5, col);
        this.boxM(x0 - overhang, ly, midZ + curHalf - 0.5, x1 + overhang, ly + 0.25, midZ + curHalf, col);
      }
      this.boxM(x0 - overhang, yBase + steps * 0.25 - 0.25, midZ - 0.25, x1 + overhang, yBase + steps * 0.25 + 0.25, midZ + 0.25, trimCol);
    } else {
      const halfSpan = (x1 - x0) * 0.5 + overhang;
      const midX = (x0 + x1) * 0.5;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const curHalf = Math.max(0.25, Math.round(halfSpan * (1 - t0) * 4) / 4);
        const ly = yBase + i * 0.25;
        const col = (i >> 1) % 2 === 0 ? roofColA : roofColB;
        if (curHalf > 0.5) {
          this.boxM(midX - curHalf + 0.25, ly, z0, midX + curHalf - 0.25, ly + 0.25, z1, gableCol);
          if (z1 - z0 > 2.0 && curHalf > 1.0) {
            this.carveM(midX - curHalf + 0.75, ly, z0 + 0.5, midX + curHalf - 0.75, ly + 0.25, z1 - 0.5);
          }
        }
        this.boxM(midX - curHalf, ly, z0 - overhang, midX - curHalf + 0.5, ly + 0.25, z1 + overhang, col);
        this.boxM(midX + curHalf - 0.5, ly, z0 - overhang, midX + curHalf, ly + 0.25, z1 + overhang, col);
      }
      this.boxM(midX - 0.25, yBase + steps * 0.25 - 0.25, z0 - overhang, midX + 0.25, yBase + steps * 0.25 + 0.25, z1 + overhang, trimCol);
    }
    return this;
  }

  dormerZ(cx, yBase, zFront, dirZ = 1, roofCol = PALETTE.SLATE_DARK, plasterCol = PALETTE.PLASTER_CREAM, glowCol = PALETTE.GLOW_AMBER_WINDOW) {
    const z0 = dirZ > 0 ? zFront - 1.5 : zFront;
    const z1 = dirZ > 0 ? zFront : zFront + 1.5;
    this.boxM(cx - 0.75, yBase, z0, cx + 0.75, yBase + 1.25, z1, plasterCol);
    this.boxM(cx - 1.0, yBase + 1.25, z0 - 0.25, cx + 1.0, yBase + 1.5, z1 + 0.25, roofCol);
    this.boxM(cx - 0.5, yBase + 1.5, z0 - 0.25, cx + 0.5, yBase + 1.75, z1 + 0.25, roofCol);
    const paneZ = dirZ > 0 ? z1 - 0.25 : z0;
    this.boxM(cx - 0.5, yBase + 0.25, paneZ, cx + 0.5, yBase + 1.0, paneZ + 0.25, glowCol, MAT_EMISSIVE);
    return this;
  }

  stairsWithCurbs(x0, z0, x1, z1, yBottom, yTop, climbDir, treadCol = PALETTE.STONE_LIGHT, riserCol = PALETTE.STONE_MID, curbCol = PALETTE.STONE_DARK) {
    const totalRise = yTop - yBottom;
    const steps = Math.max(1, Math.round(totalRise * 4));

    if (climbDir === '+x' || climbDir === '-x') {
      const span = x1 - x0;
      const stepDepth = span / steps;
      for (let i = 0; i < steps; i++) {
        const sy = yBottom + (i + 1) * 0.25;
        const sx0 = climbDir === '+x' ? x0 + i * stepDepth : x1 - (i + 1) * stepDepth;
        const sx1 = climbDir === '+x' ? x0 + (i + 1) * stepDepth : x1 - i * stepDepth;
        this.boxM(sx0, yBottom, z0 + 0.25, sx1, sy - 0.25, z1 - 0.25, riserCol);
        this.boxM(sx0, sy - 0.25, z0 + 0.25, sx1, sy, z1 - 0.25, treadCol);
        if (curbCol !== null) {
          this.boxM(sx0, yBottom, z0, sx1, sy + 0.5, z0 + 0.25, curbCol);
          this.boxM(sx0, yBottom, z1 - 0.25, sx1, sy + 0.5, z1, curbCol);
        }
      }
    } else {
      const span = z1 - z0;
      const stepDepth = span / steps;
      for (let i = 0; i < steps; i++) {
        const sy = yBottom + (i + 1) * 0.25;
        const sz0 = climbDir === '+z' ? z0 + i * stepDepth : z1 - (i + 1) * stepDepth;
        const sz1 = climbDir === '+z' ? z0 + (i + 1) * stepDepth : z1 - i * stepDepth;
        this.boxM(x0 + 0.25, yBottom, sz0, x1 - 0.25, sy - 0.25, sz1, riserCol);
        this.boxM(x0 + 0.25, sy - 0.25, sz0, x1 - 0.25, sy, sz1, treadCol);
        if (curbCol !== null) {
          this.boxM(x0, yBottom, sz0, x0 + 0.25, sy + 0.5, sz1, curbCol);
          this.boxM(x1 - 0.25, yBottom, sz0, x1, sy + 0.5, sz1, curbCol);
        }
      }
    }
    return this;
  }

  lantern(cx, yBase, cz, glowCol = PALETTE.GLOW_LANTERN, metalCol = PALETTE.IRON_DARK) {
    this.boxM(cx - 0.25, yBase, cz - 0.25, cx + 0.25, yBase + 0.25, cz + 0.25, metalCol, MAT_METAL);
    this.boxM(cx - 0.25, yBase + 0.25, cz - 0.25, cx + 0.25, yBase + 0.75, cz + 0.25, glowCol, MAT_EMISSIVE);
    this.boxM(cx - 0.25, yBase + 0.75, cz - 0.25, cx + 0.25, yBase + 1.0, cz + 0.25, metalCol, MAT_METAL);
    return this;
  }

  /**
   * Stamps a continuous -3.0m zero-floating battered masonry & bedrock foundation skirt topped by
   * polychrome patterned cobblestone/flagstone paving at yTop.
   */
  deepPlinthSkirt(x0, z0, x1, z1, yTop = 0.0, baseDark = PALETTE.STONE_DARK, baseMid = PALETTE.STONE_MID, cobbleA = PALETTE.COBBLE_A, cobbleB = PALETTE.COBBLE_B, cobbleAccent = PALETTE.STONE_QUOIN) {
    const skirtBottomY = Math.min(-3.0, Number.isFinite(this.minY) ? this.minY : -3.25);
    this.boxM(x0 - 0.25, skirtBottomY, z0 - 0.25, x1 + 0.25, -1.75, z1 + 0.25, baseDark);
    this.boxM(x0, -1.75, z0, x1, yTop - 0.25, z1, baseMid);
    this.cobbleTerrace(x0, yTop - 0.5, z0, x1, yTop, z1, baseMid, cobbleA, cobbleB);
    for (let x = x0 + 1.25; x <= x1 - 1.75; x += 3.0) {
      for (let z = z0 + 1.25; z <= z1 - 1.75; z += 3.0) {
        this.boxM(x, yTop - 0.25, z, x + 0.75, yTop, z + 0.75, cobbleAccent);
      }
    }
    return this;
  }

  /**
   * Carved stone windowsill flowerbox with harmonious oil-painting sage & madder blossoms.
   */
  windowFlowerboxZ(cx, ySill, zFace, dirZ = 1, width = 1.5) {
    const hw = width * 0.5;
    const z0 = dirZ > 0 ? zFace : zFace - 0.5;
    const z1 = dirZ > 0 ? zFace + 0.5 : zFace;
    this.boxM(cx - hw, ySill - 0.25, z0, cx + hw, ySill, z1, PALETTE.STONE_QUOIN);
    this.boxM(cx - hw, ySill, z0, cx, ySill + 0.25, z1, PALETTE.HERB_SAGE);
    this.boxM(cx, ySill, z0, cx + hw, ySill + 0.25, z1, PALETTE.FLOWER_MADDER);
    return this;
  }

  /**
   * Scrolled wrought-iron protruding shop-sign hanging bracket with carved oak & brass trade sign.
   */
  wroughtIronSignBracketZ(xMount, yArm, zFace, dirZ = 1, signCol = PALETTE.OAK_MID, emblemCol = PALETTE.BRASS_GOLD) {
    const z0 = dirZ > 0 ? zFace : zFace - 1.0;
    const z1 = dirZ > 0 ? zFace + 1.0 : zFace;
    const sz0 = dirZ > 0 ? zFace + 0.25 : zFace - 0.75;
    const sz1 = dirZ > 0 ? zFace + 0.75 : zFace - 0.25;
    this.boxM(xMount - 0.125, yArm, z0, xMount + 0.125, yArm + 0.25, z1, PALETTE.IRON_DARK, MAT_METAL);
    this.boxM(xMount - 0.125, yArm - 0.75, sz0, xMount + 0.125, yArm - 0.25, sz1, signCol);
    this.boxM(xMount - 0.125, yArm - 0.25, sz0, xMount + 0.125, yArm, sz1, emblemCol, MAT_METAL);
    return this;
  }

  /**
   * Corbelled masonry chimney stack with terracotta smoke-flue pots & warm hearth ember mouth.
   */
  chimneyFlueStack(x0, yBase, z0, yTop, stoneCol = PALETTE.STONE_DARK, potCol = PALETTE.TERRACOTTA_A) {
    this.boxM(x0, yBase, z0, x0 + 1.25, yTop - 0.5, z0 + 1.25, stoneCol);
    this.boxM(x0 - 0.25, yTop - 0.75, z0 - 0.25, x0 + 1.5, yTop - 0.5, z0 + 1.5, PALETTE.STONE_QUOIN);
    this.boxM(x0 + 0.25, yTop - 0.5, z0 + 0.25, x0 + 0.5, yTop, z0 + 0.5, potCol);
    this.boxM(x0 + 0.75, yTop - 0.5, z0 + 0.75, x0 + 1.0, yTop, z0 + 1.0, potCol);
    this.boxM(x0 + 0.5, yTop - 0.5, z0 + 0.5, x0 + 0.75, yTop - 0.25, z0 + 0.75, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
    return this;
  }

  /**
   * Street-facing vaulted stone-pillar colonnade (临街连拱石柱骑楼回廊).
   */
  stoneArcadeColonnadeZ(x0, x1, yBase, yTop, zFace, bays = 4, stoneCol = PALETTE.STONE_QUOIN) {
    const span = x1 - x0;
    const step = span / Math.max(1, bays);
    this.boxM(x0, yTop - 0.5, zFace - 0.5, x1, yTop, zFace, stoneCol);
    for (let i = 0; i <= bays; i++) {
      const px = x0 + i * step;
      const c0 = i === bays ? px - 0.5 : px;
      const c1 = i === 0 ? px + 0.5 : Math.min(x1, c0 + 0.5);
      this.boxM(c0, yBase, zFace - 0.5, c1, yTop - 0.5, zFace, stoneCol);
      if (i < bays) {
        const nx = x0 + (i + 1) * step;
        this.boxM(c1, yTop - 0.75, zFace - 0.5, Math.min(nx, c1 + 0.5), yTop - 0.5, zFace, stoneCol);
        this.boxM(Math.max(c1, nx - 1.0), yTop - 0.75, zFace - 0.5, Math.max(c1, nx - 0.5), yTop - 0.5, zFace, stoneCol);
      }
    }
    return this;
  }

  /**
   * 2nd-story corbelled chamfered octagonal Oriel bay window with slate mini-hood & micro-voxel flower box
   * (二层挑出式八角凸肚花窗 + 窗台微体素花箱).
   */
  orielBayWindowZ(
    cx,
    ySill,
    zFace,
    dirZ = 1,
    roofCol = PALETTE.SLATE_DARK,
    frameCol = PALETTE.OAK_DARK,
    glowCol = PALETTE.GLOW_AMBER_WINDOW
  ) {
    const s = dirZ >= 0 ? 1 : -1;
    const zCorbel0 = s > 0 ? zFace : zFace - 0.5;
    const zCorbel1 = s > 0 ? zFace + 0.5 : zFace;
    const zOut0 = s > 0 ? zFace : zFace - 0.75;
    const zOut1 = s > 0 ? zFace + 0.75 : zFace;
    const zTip0 = s > 0 ? zFace + 0.5 : zFace - 0.75;
    const zTip1 = s > 0 ? zFace + 0.75 : zFace - 0.5;

    // Stepped stone & dark-oak corbel bracket underneath bay
    this.boxM(cx - 0.5, ySill - 0.75, zCorbel0, cx + 0.5, ySill - 0.5, zCorbel1, PALETTE.STONE_QUOIN);
    this.boxM(cx - 1.0, ySill - 0.5, zCorbel0, cx + 1.0, ySill - 0.25, zCorbel1, frameCol);
    this.boxM(cx - 0.75, ySill - 0.25, zOut0, cx + 0.75, ySill, zOut1, frameCol);

    // Chamfered octagonal 3-facet bay casement body (wide chamfer base + projecting central facet)
    this.boxM(cx - 1.0, ySill, zCorbel0, cx + 1.0, ySill + 1.5, zCorbel1, frameCol);
    this.boxM(cx - 0.75, ySill, zOut0, cx + 0.75, ySill + 1.5, zOut1, frameCol);
    this.boxM(cx - 0.5, ySill + 0.25, zOut0, cx + 0.5, ySill + 1.25, zOut1, glowCol, MAT_EMISSIVE);
    this.boxM(cx - 0.125, ySill + 0.25, zTip0, cx + 0.125, ySill + 1.25, zTip1, frameCol);
    this.boxM(cx - 0.875, ySill + 0.25, zCorbel0, cx - 0.625, ySill + 1.25, zCorbel1, glowCol, MAT_EMISSIVE);
    this.boxM(cx + 0.625, ySill + 0.25, zCorbel0, cx + 0.875, ySill + 1.25, zCorbel1, glowCol, MAT_EMISSIVE);

    // Micro-voxel windowsill flowerbox along projecting front facet
    this.boxM(cx - 0.625, ySill - 0.25, zTip0, cx + 0.625, ySill, zTip1, PALETTE.STONE_QUOIN);
    this.boxM(cx - 0.5, ySill, zTip0, cx, ySill + 0.25, zTip1, PALETTE.HERB_SAGE);
    this.boxM(cx, ySill, zTip0, cx + 0.5, ySill + 0.25, zTip1, PALETTE.FLOWER_MADDER);

    // Chamfered pitched slate mini-hip hood
    this.boxM(cx - 1.125, ySill + 1.5, zCorbel0, cx + 1.125, ySill + 1.75, zOut1, roofCol);
    this.boxM(cx - 0.625, ySill + 1.75, zCorbel0, cx + 0.625, ySill + 2.0, zCorbel1, PALETTE.STONE_QUOIN);
    return this;
  }

  /**
   * Stepped masonry gable copings & dark-oak timber bargeboard with king-post finial (阶梯山墙封檐板).
   */
  steppedBargeboardGable(
    x0,
    z0,
    x1,
    z1,
    yBase,
    height,
    ridgeAxis = 'x',
    stoneCol = PALETTE.STONE_QUOIN,
    timberCol = PALETTE.OAK_DARK
  ) {
    const steps = Math.max(2, Math.round(height / 0.5));
    if (ridgeAxis === 'x') {
      const midZ = (z0 + z1) * 0.5;
      const halfSpan = (z1 - z0) * 0.5;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const curHalf = Math.max(0.25, halfSpan * (1 - t));
        const sy = yBase + i * 0.5;
        for (const gx of [x0, x1 - 0.25]) {
          this.boxM(gx, sy, midZ - curHalf - 0.25, gx + 0.25, sy + 0.5, midZ - curHalf + 0.25, stoneCol);
          this.boxM(gx, sy, midZ + curHalf - 0.25, gx + 0.25, sy + 0.5, midZ + curHalf + 0.25, stoneCol);
          if (sy >= yBase + 0.25) {
            this.boxM(gx, sy - 0.25, midZ - curHalf, gx + 0.25, sy, midZ - curHalf + 0.25, timberCol);
            this.boxM(gx, sy - 0.25, midZ + curHalf - 0.25, gx + 0.25, sy, midZ + curHalf, timberCol);
          }
        }
      }
      // King-post finial & collar beam on both gable faces
      for (const gx of [x0, x1 - 0.25]) {
        this.boxM(gx, yBase + height * 0.45, midZ - halfSpan * 0.45, gx + 0.25, yBase + height * 0.45 + 0.25, midZ + halfSpan * 0.45, timberCol);
        this.boxM(gx, yBase + height * 0.45, midZ - 0.125, gx + 0.25, yBase + height + 0.5, midZ + 0.125, timberCol);
      }
    } else {
      const midX = (x0 + x1) * 0.5;
      const halfSpan = (x1 - x0) * 0.5;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const curHalf = Math.max(0.25, halfSpan * (1 - t));
        const sy = yBase + i * 0.5;
        for (const gz of [z0, z1 - 0.25]) {
          this.boxM(midX - curHalf - 0.25, sy, gz, midX - curHalf + 0.25, sy + 0.5, gz + 0.25, stoneCol);
          this.boxM(midX + curHalf - 0.25, sy, gz, midX + curHalf + 0.25, sy + 0.5, gz + 0.25, stoneCol);
          if (sy >= yBase + 0.25) {
            this.boxM(midX - curHalf, sy - 0.25, gz, midX - curHalf + 0.25, sy, gz + 0.25, timberCol);
            this.boxM(midX + curHalf - 0.25, sy - 0.25, gz, midX + curHalf, sy, gz + 0.25, timberCol);
          }
        }
      }
      for (const gz of [z0, z1 - 0.25]) {
        this.boxM(midX - halfSpan * 0.45, yBase + height * 0.45, gz, midX + halfSpan * 0.45, yBase + height * 0.45 + 0.25, gz + 0.25, timberCol);
        this.boxM(midX - 0.125, yBase + height * 0.45, gz, midX + 0.125, yBase + height + 0.5, gz + 0.25, timberCol);
      }
    }
    return this;
  }

  /**
   * Twin-flue coursed stone hearth chimney with oversailing cap & dual terracotta smoke pots (双管石砌壁炉烟囱).
   */
  twinFlueStoneChimney(
    x0,
    yBase,
    z0,
    yTop,
    stoneCol = PALETTE.STONE_DARK,
    quoinCol = PALETTE.STONE_QUOIN,
    potCol = PALETTE.TERRACOTTA_A
  ) {
    this.boxM(x0, yBase, z0, x0 + 1.5, yTop - 0.5, z0 + 1.0, stoneCol);
    for (let cy = yBase + 0.5; cy < yTop - 0.75; cy += 1.0) {
      this.boxM(x0, cy, z0, x0 + 0.5, cy + 0.25, z0 + 1.0, quoinCol);
      this.boxM(x0 + 1.0, cy + 0.25, z0, x0 + 1.5, cy + 0.5, z0 + 1.0, quoinCol);
    }
    // Corbelled stone necking & oversailing cap slab
    this.boxM(x0 - 0.25, yTop - 0.75, z0 - 0.25, x0 + 1.75, yTop - 0.5, z0 + 1.25, quoinCol);
    // Twin parallel terracotta smoke-flue pots & warm hearth ember throats
    this.boxM(x0 + 0.125, yTop - 0.5, z0 + 0.25, x0 + 0.625, yTop, z0 + 0.75, potCol);
    this.boxM(x0 + 0.875, yTop - 0.5, z0 + 0.25, x0 + 1.375, yTop, z0 + 0.75, potCol);
    this.boxM(x0 + 0.25, yTop - 0.5, z0 + 0.375, x0 + 0.5, yTop - 0.25, z0 + 0.625, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
    this.boxM(x0 + 1.0, yTop - 0.5, z0 + 0.375, x0 + 1.25, yTop - 0.25, z0 + 0.625, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
    return this;
  }

  /**
   * Dressed bluestone front stoop steps with carved side cheek-blocks (门前青石踏步).
   */
  bluestoneFrontStoopZ(
    cx,
    zFace,
    yTop = 0.25,
    dirZ = 1,
    width = 2.0,
    stoneCol = PALETTE.SLATE_MID,
    curbCol = PALETTE.STONE_QUOIN
  ) {
    const hw = width * 0.5;
    const zNear0 = dirZ >= 0 ? zFace : zFace - 0.5;
    const zNear1 = dirZ >= 0 ? zFace + 0.5 : zFace;
    const zFar0 = dirZ >= 0 ? zFace + 0.5 : zFace - 0.75;
    const zFar1 = dirZ >= 0 ? zFace + 0.75 : zFace - 0.5;
    this.boxM(cx - hw - 0.25, yTop - 0.25, zNear0, cx + hw + 0.25, yTop + 0.25, zNear1, curbCol);
    this.boxM(cx - hw, yTop - 0.25, zNear0, cx + hw, yTop, zNear1, stoneCol);
    this.boxM(cx - hw, yTop - 0.25, zFar0, cx + hw, yTop - 0.05, zFar1, stoneCol);
    return this;
  }

  /**
   * Isekai Adventurers' Guild True-Eye Appraisal Crystal Pedestal (发光真眼鉴定水晶球石座).
   */
  isekaiAppraisalCrystalPedestal(cx, yBase, cz) {
    this.boxM(cx - 0.5, yBase, cz - 0.5, cx + 0.5, yBase + 0.25, cz + 0.5, PALETTE.STONE_QUOIN);
    this.boxM(cx - 0.375, yBase + 0.25, cz - 0.375, cx + 0.375, yBase + 0.75, cz + 0.375, PALETTE.ALABASTER_MAIN);
    this.boxM(cx - 0.375, yBase + 0.75, cz - 0.375, cx + 0.375, yBase + 1.0, cz + 0.375, PALETTE.BRASS_GOLD, MAT_METAL);
    this.boxM(cx - 0.25, yBase + 1.0, cz - 0.25, cx + 0.25, yBase + 1.5, cz + 0.25, PALETTE.GLOW_STAR_CYAN, MAT_EMISSIVE);
    return this;
  }

  /**
   * Delicious-in-Dungeon style tripod black-iron monster stew cauldron hearth (三脚黑铁魔物浓汤大锅灶).
   */
  monsterCulinaryCauldronStall(cx, yBase, cz) {
    this.boxM(cx - 0.75, yBase, cz - 0.75, cx + 0.75, yBase + 0.25, cz + 0.75, PALETTE.STONE_QUOIN);
    this.boxM(cx - 0.375, yBase + 0.25, cz - 0.375, cx + 0.375, yBase + 0.5, cz + 0.375, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
    // Tripod black-iron legs & crossbar
    this.boxM(cx - 0.75, yBase + 0.25, cz - 0.75, cx - 0.5, yBase + 1.75, cz - 0.5, PALETTE.IRON_DARK, MAT_METAL);
    this.boxM(cx + 0.5, yBase + 0.25, cz - 0.75, cx + 0.75, yBase + 1.75, cz - 0.5, PALETTE.IRON_DARK, MAT_METAL);
    this.boxM(cx - 0.125, yBase + 0.25, cz + 0.5, cx + 0.125, yBase + 1.75, cz + 0.75, PALETTE.IRON_DARK, MAT_METAL);
    this.boxM(cx - 0.75, yBase + 1.5, cz - 0.75, cx + 0.75, yBase + 1.75, cz + 0.75, PALETTE.IRON_DARK, MAT_METAL);
    // Black-iron cauldron & bubbling golden monster stew
    this.boxM(cx - 0.5, yBase + 0.5, cz - 0.5, cx + 0.5, yBase + 1.25, cz + 0.5, PALETTE.IRON_DARK, MAT_METAL);
    this.boxM(cx - 0.375, yBase + 1.0, cz - 0.375, cx + 0.375, yBase + 1.25, cz + 0.375, PALETTE.PUMPKIN_ORANGE);
    return this;
  }

  /**
   * Isekai Waystone Resonance Stele with miniature corner buttresses & brass astrolabe halo (异界传送共鸣石碑).
   */
  isekaiWaystoneResonanceMonument(cx, yBase, cz) {
    this.boxM(cx - 1.0, yBase, cz - 1.0, cx + 1.0, yBase + 0.25, cz + 1.0, PALETTE.ALABASTER_SHADE);
    this.boxM(cx - 0.75, yBase + 0.25, cz - 0.75, cx + 0.75, yBase + 0.5, cz + 0.75, PALETTE.ALABASTER_MAIN);
    // 4 miniature corner flying-buttress piers
    for (const [bx, bz] of [[cx - 0.75, cz - 0.75], [cx + 0.5, cz - 0.75], [cx - 0.75, cz + 0.5], [cx + 0.5, cz + 0.5]]) {
      this.boxM(bx, yBase + 0.5, bz, bx + 0.25, yBase + 1.75, bz + 0.25, PALETTE.STONE_QUOIN);
    }
    this.boxM(cx - 0.375, yBase + 0.5, cz - 0.375, cx + 0.375, yBase + 2.5, cz + 0.375, PALETTE.SLATE_BLUE);
    this.boxM(cx - 0.625, yBase + 1.5, cz - 0.625, cx + 0.625, yBase + 1.75, cz + 0.625, PALETTE.BRASS_GOLD, MAT_METAL);
    this.boxM(cx - 0.125, yBase + 0.75, cz - 0.45, cx + 0.125, yBase + 2.25, cz + 0.45, PALETTE.GLOW_STAR_CYAN, MAT_EMISSIVE);
    this.boxM(cx - 0.25, yBase + 2.5, cz - 0.25, cx + 0.25, yBase + 2.75, cz + 0.25, PALETTE.GLOW_STAR_GOLD, MAT_EMISSIVE);
    return this;
  }

  /**
   * V19 Mono-pitch Lean-To Firewood & Water-Cistern Shed (侧披低矮柴房/偏厦 + 劈柴垛 + 水缸 + 破木桶).
   * Slopes outward from attachSide ('-x' | '+x' | '-z') while remaining strictly within [x0..x1, z0..z1].
   */
  leanToFirewoodShed(
    x0,
    yBase,
    z0,
    x1,
    z1,
    highWallY = 2.5,
    lowEaveY = 1.5,
    slopeDir = '+x',
    roofColA = PALETTE.CEDAR_SHINGLE_A,
    roofColB = PALETTE.CEDAR_SHINGLE_B,
    postCol = PALETTE.OAK_DARK
  ) {
    // Ground-connected floor slab & corner support posts
    this.boxM(x0, yBase - 0.25, z0, x1, yBase, z1, PALETTE.COBBLE_B);
    const outerX = slopeDir === '+x' ? x1 - 0.25 : x0;
    for (const pz of [z0, z1 - 0.25]) {
      this.boxM(outerX, yBase, pz, outerX + 0.25, lowEaveY, pz + 0.25, postCol);
    }
    if (z1 - z0 >= 2.25) {
      const midZ = Math.round(((z0 + z1) * 0.5) * 4) / 4;
      this.boxM(outerX, yBase, midZ, outerX + 0.25, lowEaveY, midZ + 0.25, postCol);
    }
    this.boxM(outerX, lowEaveY - 0.25, z0, outerX + 0.25, lowEaveY, z1, postCol);

    // Mono-pitch slanted shingle/thatch roof courses
    const spanX = Math.max(0.5, x1 - x0);
    const cols = Math.max(2, Math.round(spanX * 4));
    for (let i = 0; i < cols; i++) {
      const t = cols > 1 ? i / (cols - 1) : 0;
      const sx0 = slopeDir === '+x' ? x0 + i * 0.25 : x1 - (i + 1) * 0.25;
      const sx1 = sx0 + 0.25;
      const ry = Math.round((highWallY * (1 - t) + lowEaveY * t) * 4) / 4;
      const col = (i & 1) === 0 ? roofColA : roofColB;
      this.boxM(sx0, ry, z0, sx1, ry + 0.25, z1, col);
    }

    // Under-shed stacked split firewood cord (劈柴垛), earthenware water jar (水缸) & weathered barrel (破木桶)
    const innerX0 = slopeDir === '+x' ? x0 : Math.max(x0, x1 - 0.75);
    const innerX1 = slopeDir === '+x' ? Math.min(x1, x0 + 0.75) : x1;
    const zSpan = z1 - z0;
    if (zSpan >= 1.5) {
      const fwZ1 = Math.min(z1 - 0.25, z0 + Math.max(0.75, Math.round((zSpan * 0.45) * 4) / 4));
      for (let ly = yBase; ly < Math.min(lowEaveY - 0.25, yBase + 1.0); ly += 0.25) {
        const logCol = (Math.round(ly * 4) & 1) === 0 ? PALETTE.OAK_PLANK_A : PALETTE.ELDER_BARK_A;
        this.boxM(innerX0, ly, z0 + 0.25, innerX1, ly + 0.25, fwZ1, logCol);
      }
      // Earthenware water cistern jar (水缸)
      const jarZ0 = Math.min(z1 - 0.75, fwZ1 + 0.25);
      if (jarZ0 + 0.5 <= z1) {
        this.boxM(innerX0, yBase, jarZ0, Math.min(x1, innerX0 + 0.5), yBase + 0.75, jarZ0 + 0.5, PALETTE.TERRACOTTA_B);
        this.boxM(innerX0 + 0.125, yBase + 0.5, jarZ0 + 0.125, Math.min(x1, innerX0 + 0.375), yBase + 0.75, jarZ0 + 0.375, PALETTE.AQUEDUCT_WATER);
      }
      // Weathered staved wooden barrel with rusted iron band (破木桶)
      if (z1 - jarZ0 >= 1.25) {
        const brZ0 = z1 - 0.75;
        this.boxM(innerX0, yBase, brZ0, Math.min(x1, innerX0 + 0.5), yBase + 0.75, brZ0 + 0.5, PALETTE.ROTTEN_TIMBER);
        this.boxM(innerX0, yBase + 0.25, brZ0, Math.min(x1, innerX0 + 0.5), yBase + 0.5, brZ0 + 0.5, PALETTE.RUSTED_IRON, MAT_METAL);
      }
    }
    return this;
  }

  /**
   * V19 Cantilevered / Post-Braced Sun & Rain Front Veranda Porch (悬挑遮阳遮雨前廊).
   */
  verandaPorchZ(
    x0,
    x1,
    yFloor,
    zWall,
    depthM = 1.25,
    dirZ = 1,
    eaveHighY = 2.75,
    roofColA = PALETTE.TERRACOTTA_A,
    roofColB = PALETTE.SLATE_MID,
    timberCol = PALETTE.OAK_DARK
  ) {
    const s = dirZ >= 0 ? 1 : -1;
    const zOut = s > 0 ? zWall + depthM : zWall - depthM;
    const zMin = Math.min(zWall, zOut);
    const zMax = Math.max(zWall, zOut);
    const eaveLowY = Math.max(yFloor + 1.75, eaveHighY - 0.75);

    // Porch deck flagstones
    this.boxM(x0, yFloor - 0.25, zMin, x1, yFloor, zMax, PALETTE.COBBLE_A);

    // Corner & mid timber posts + diagonal knee-brace corbels (斜撑牛腿木梁)
    const postZ0 = s > 0 ? zMax - 0.25 : zMin;
    const postXs = [x0, x1 - 0.25];
    if (x1 - x0 >= 3.25) {
      postXs.push(Math.round(((x0 + x1) * 0.5 - 0.125) * 4) / 4);
    }
    for (const px of postXs) {
      this.boxM(px, yFloor, postZ0, px + 0.25, eaveLowY, postZ0 + 0.25, timberCol);
      // Stepped knee brace connecting post back toward wall beam
      const braceZ0 = s > 0 ? postZ0 - 0.25 : postZ0 + 0.25;
      this.boxM(px, eaveLowY - 0.5, Math.min(braceZ0, braceZ0 + 0.25), px + 0.25, eaveLowY, Math.max(braceZ0, braceZ0 + 0.25), timberCol);
    }
    this.boxM(x0, eaveLowY - 0.25, postZ0, x1, eaveLowY, postZ0 + 0.25, timberCol);

    // Slanted veranda roof courses
    const steps = Math.max(2, Math.round(depthM * 4));
    for (let i = 0; i < steps; i++) {
      const t = steps > 1 ? i / (steps - 1) : 0;
      const sz0 = s > 0 ? zWall + i * 0.25 : zWall - (i + 1) * 0.25;
      const ry = Math.round((eaveHighY * (1 - t) + eaveLowY * t) * 4) / 4;
      this.boxM(x0, ry, sz0, x1, ry + 0.25, sz0 + 0.25, (i & 1) ? roofColB : roofColA);
    }
    return this;
  }

  /**
   * V19 External Stepped Coarse-Stone Hearth Chimney (外置阶梯粗石烟囱).
   * Wide battered hearth base at ground, stepping inward cleanly up to roof flue pot.
   */
  externalSteppedStoneChimney(
    x0,
    yBase,
    z0,
    yTop,
    attachAxis = 'x',
    stoneDark = PALETTE.STONE_DARK,
    stoneMid = PALETTE.STONE_MID,
    quoinCol = PALETTE.STONE_QUOIN,
    litEmber = true
  ) {
    const midY1 = yBase + Math.min(2.75, (yTop - yBase) * 0.36);
    const midY2 = yBase + Math.min(5.0, (yTop - yBase) * 0.66);
    if (attachAxis === 'x') {
      // Base wide hearth buttress (1.0m x 1.75m)
      this.boxM(x0, yBase, z0, x0 + 1.0, midY1, z0 + 1.75, stoneDark);
      this.boxM(x0, midY1 - 0.25, z0, x0 + 1.0, midY1, z0 + 1.75, quoinCol);
      // Mid stepped shoulder (0.75m x 1.25m)
      this.boxM(x0, midY1, z0 + 0.25, x0 + 0.75, midY2, z0 + 1.5, stoneMid);
      this.boxM(x0, midY2 - 0.25, z0 + 0.25, x0 + 0.75, midY2, z0 + 1.5, quoinCol);
      // Upper flue stack (0.75m x 0.75m)
      this.boxM(x0, midY2, z0 + 0.5, x0 + 0.75, yTop - 0.25, z0 + 1.25, stoneDark);
      this.boxM(x0, yTop - 0.5, z0 + 0.25, x0 + 0.75, yTop - 0.25, z0 + 1.5, quoinCol);
      this.boxM(x0 + 0.25, yTop - 0.25, z0 + 0.75, x0 + 0.5, yTop, z0 + 1.0, PALETTE.WEATHERED_CLAY_B);
      if (litEmber) {
        this.boxM(x0 + 0.25, yTop - 0.5, z0 + 0.75, x0 + 0.5, yTop - 0.25, z0 + 1.0, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
      }
    } else {
      this.boxM(x0, yBase, z0, x0 + 1.75, midY1, z0 + 1.0, stoneDark);
      this.boxM(x0, midY1 - 0.25, z0, x0 + 1.75, midY1, z0 + 1.0, quoinCol);
      this.boxM(x0 + 0.25, midY1, z0, x0 + 1.5, midY2, z0 + 0.75, stoneMid);
      this.boxM(x0 + 0.25, midY2 - 0.25, z0, x0 + 1.5, midY2, z0 + 0.75, quoinCol);
      this.boxM(x0 + 0.5, midY2, z0, x0 + 1.25, yTop - 0.25, z0 + 0.75, stoneDark);
      this.boxM(x0 + 0.25, yTop - 0.5, z0, x0 + 1.5, yTop - 0.25, z0 + 0.75, quoinCol);
      this.boxM(x0 + 0.75, yTop - 0.25, z0 + 0.25, x0 + 1.0, yTop, z0 + 0.5, PALETTE.WEATHERED_CLAY_B);
      if (litEmber) {
        this.boxM(x0 + 0.75, yTop - 0.5, z0 + 0.25, x0 + 1.0, yTop - 0.25, z0 + 0.5, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
      }
    }
    return this;
  }

  /**
   * V19 Medieval 2nd-Story Jettied Timber Frame Overhang (+0.50m within 0.45m~0.65m spec)
   * with Diagonal Knee-Brace Corbel Beams underneath (中世纪二层挑出木构架 + 斜撑牛腿木梁).
   */
  jettiedUpperTimberStory(
    gx0,
    gz0,
    gx1,
    gz1,
    yJettyFloor,
    yJettyTop,
    overhangM = 0.5,
    jettyFrontZ = true,
    jettySideX = 0,
    plasterCol = PALETTE.PLASTER_CREAM,
    timberCol = PALETTE.OAK_DARK,
    carvedBracketCol = PALETTE.OAK_MID
  ) {
    const oh = Math.round(_clampLocal(overhangM, 0.25, 0.75) * 4) / 4;
    const ux0 = jettySideX < 0 ? gx0 - oh : gx0;
    const ux1 = jettySideX > 0 ? gx1 + oh : gx1;
    const uz0 = gz0;
    const uz1 = jettyFrontZ ? gz1 + oh : gz1;

    // Projecting floor joist plate & bressummer beam
    this.boxM(ux0, yJettyFloor - 0.25, uz0, ux1, yJettyFloor, uz1, timberCol);
    this.halfTimberShell(ux0, yJettyFloor, uz0, ux1, yJettyTop, uz1, plasterCol, timberCol);

    // Diagonal corbel knee-brace brackets under front overhang (+Z)
    if (jettyFrontZ && oh >= 0.25) {
      const step = Math.max(1.25, (gx1 - gx0) / 3);
      for (let bx = gx0; bx <= gx1 - 0.25; bx += step) {
        const px = Math.min(gx1 - 0.25, Math.round(bx * 4) / 4);
        this.boxM(px, yJettyFloor - 0.5, gz1, px + 0.25, yJettyFloor - 0.25, gz1 + oh, carvedBracketCol);
        this.boxM(px, yJettyFloor - 1.0, gz1, px + 0.25, yJettyFloor - 0.5, gz1 + 0.25, timberCol);
      }
    }
    // Diagonal corbel brackets under side overhang
    if (jettySideX !== 0 && oh >= 0.25) {
      const stepZ = Math.max(1.5, (gz1 - gz0) / 3);
      for (let bz = gz0; bz <= gz1 - 0.25; bz += stepZ) {
        const pz = Math.min(gz1 - 0.25, Math.round(bz * 4) / 4);
        if (jettySideX > 0) {
          this.boxM(gx1, yJettyFloor - 0.5, pz, gx1 + oh, yJettyFloor - 0.25, pz + 0.25, carvedBracketCol);
          this.boxM(gx1, yJettyFloor - 1.0, pz, gx1 + 0.25, yJettyFloor - 0.5, pz + 0.25, timberCol);
        } else {
          this.boxM(gx0 - oh, yJettyFloor - 0.5, pz, gx0, yJettyFloor - 0.25, pz + 0.25, carvedBracketCol);
          this.boxM(gx0 - 0.25, yJettyFloor - 1.0, pz, gx0, yJettyFloor - 0.5, pz + 0.25, timberCol);
        }
      }
    }
    return { ux0, uz0, ux1, uz1 };
  }

  /**
   * Half-collapsed soot-blackened brick chimney stack for ramshackle shanties & war-scarred ruins (半塌熏黑砖烟囱).
   */
  halfCollapsedSootBrickChimney(x0, yBase, z0, yNominalTop, seed = 0) {
    const collapseTop = Math.max(yBase + 2.25, Math.round((yNominalTop - 1.25) * 4) / 4);
    const midY = Math.round((yBase + (collapseTop - yBase) * 0.52) * 4) / 4;
    this.boxM(x0, yBase, z0, x0 + 1.0, midY, z0 + 1.5, PALETTE.SOOT_BRICK_A);
    // Wet mossy mud stain at chimney root
    this.boxM(x0, yBase, z0, x0 + 1.0, Math.min(midY, yBase + 0.5), z0 + 1.5, PALETTE.MOSS_PATCH_DEEP);
    // Upper leaning / fractured soot-stained flue courses
    this.boxM(x0, midY, z0 + 0.25, x0 + 0.75, collapseTop - 0.5, z0 + 1.25, PALETTE.SOOT_BRICK_B);
    // Jagged broken brick teeth & black soot lip (missing half the rim)
    const eastHigh = (seed & 1) === 0;
    if (eastHigh) {
      this.boxM(x0, collapseTop - 0.5, z0 + 0.25, x0 + 0.5, collapseTop, z0 + 0.75, PALETTE.CHARRED_RAFTER);
      this.boxM(x0 + 0.25, collapseTop - 0.5, z0 + 0.75, x0 + 0.75, collapseTop - 0.25, z0 + 1.25, PALETTE.SOOT_BRICK_A);
    } else {
      this.boxM(x0 + 0.25, collapseTop - 0.5, z0 + 0.5, x0 + 0.75, collapseTop, z0 + 1.25, PALETTE.CHARRED_RAFTER);
      this.boxM(x0, collapseTop - 0.5, z0 + 0.25, x0 + 0.5, collapseTop - 0.25, z0 + 0.75, PALETTE.SOOT_BRICK_A);
    }
    return this;
  }

  /**
   * Chipped, cracked earthenware water cistern jar leaning against a cottage wall (靠墙破水缸).
   */
  leaningCrackedClayWaterJar(x0, yBase, z0) {
    this.boxM(x0, yBase, z0, x0 + 0.75, yBase + 0.75, z0 + 0.75, PALETTE.CRACKED_JAR_CLAY);
    // Mossy damp base ring
    this.boxM(x0, yBase, z0, x0 + 0.75, yBase + 0.25, z0 + 0.75, PALETTE.MOSS_PATCH_DEEP);
    // Stagnant dark rainwater inside + jagged broken V-notch rim
    this.boxM(x0 + 0.25, yBase + 0.25, z0 + 0.25, x0 + 0.5, yBase + 0.5, z0 + 0.5, PALETTE.AQUEDUCT_WATER);
    this.carveM(x0 + 0.5, yBase + 0.5, z0 + 0.25, x0 + 0.75, yBase + 0.75, z0 + 0.75);
    return this;
  }

  toMeshGroup(materials) {
    const group = buildVoxelMeshGroup(this.vol, SETTLEMENT_VOXEL_SIZE, this.originOffset, materials || {});
    group.traverse((child) => {
      if (child && child.isMesh && child.name !== 'voxel_emissive' && child.geometry) {
        enforceMinLinearLuminanceCieLStar(child.geometry, 0.030);
      }
    });
    return group;
  }
}

/**
 * Guarantees post-AO dark masonry, charred timber, and shadowed stone vertices never crush below
 * CIE L* >= 0.185 (minLinearY = 0.030 corresponds to normalized CIE L* = 0.2004 >= 0.185).
 */
function enforceMinLinearLuminanceCieLStar(geometry, minLinearY = 0.030) {
  const colAttr = geometry?.attributes?.color;
  if (!colAttr || !colAttr.array) return geometry;
  const arr = colAttr.array;
  for (let i = 0; i < arr.length; i += 3) {
    const r = arr[i];
    const g = arr[i + 1];
    const b = arr[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < minLinearY) {
      if (lum > 1e-6) {
        const scale = minLinearY / lum;
        arr[i] = Math.min(1.0, r * scale);
        arr[i + 1] = Math.min(1.0, g * scale);
        arr[i + 2] = Math.min(1.0, b * scale);
      } else {
        arr[i] = minLinearY;
        arr[i + 1] = minLinearY;
        arr[i + 2] = minLinearY;
      }
    }
  }
  colAttr.needsUpdate = true;
  return geometry;
}

/**
 * Helper to translate local floor/stair descriptors to exact world-space coordinates.
 */
function offsetFloors(worldPos, localFloors) {
  return localFloors.map((fl) => ({
    minX: worldPos.x + fl.minX,
    maxX: worldPos.x + fl.maxX,
    minZ: worldPos.z + fl.minZ,
    maxZ: worldPos.z + fl.maxZ,
    y: worldPos.y + fl.y,
    label: fl.label,
  }));
}

function offsetStairs(worldPos, localStairs) {
  return localStairs.map((st) => ({
    id: st.id,
    type: st.type || 'stone_stair',
    label: st.label,
    axis: st.axis,
    minX: worldPos.x + st.minX,
    maxX: worldPos.x + st.maxX,
    minZ: worldPos.z + st.minZ,
    maxZ: worldPos.z + st.maxZ,
    x: worldPos.x + (st.minX + st.maxX) * 0.5,
    z: worldPos.z + (st.minZ + st.maxZ) * 0.5,
    bottomY: worldPos.y + st.bottomY,
    topY: worldPos.y + st.topY,
    bottomExit: {
      x: worldPos.x + st.bottomExit.x,
      y: worldPos.y + st.bottomExit.y,
      z: worldPos.z + st.bottomExit.z,
    },
    topExit: {
      x: worldPos.x + st.topExit.x,
      y: worldPos.y + st.topExit.y,
      z: worldPos.z + st.topExit.z,
    },
  }));
}

function resolveSharedMaterials(materials, referenceGroup) {
  if (materials && materials.pbrMaterial && materials.emissiveMaterial) {
    return materials;
  }
  const resolved = { ...(materials || {}) };
  if (referenceGroup) {
    for (const child of referenceGroup.children) {
      if (child.name === 'voxel_solid' && !resolved.pbrMaterial) {
        resolved.pbrMaterial = child.material;
      } else if (child.name === 'voxel_emissive' && !resolved.emissiveMaterial) {
        resolved.emissiveMaterial = child.material;
      }
    }
  }
  return resolved;
}

/* ============================================================================
 * 1. settlement_greyhaven_port — 灰港河湾渡镇 (Greyhaven Riverport)
 *    worldPos: { x: -245, y: 3.5, z: 45 }
 *    Quay & Piers Y = 3.5m | Moored River-Cog Ship Deck Y = 4.5m | Balcony Y = 7.0m
 * ========================================================================== */

const GREYHAVEN_WORLD_POS = Object.freeze({ x: -245, y: 3.5, z: 45 });

function stampGreyhavenPort(b) {
  // 1. -3.0m Zero-Floating Stone Quay Plinth & Polychrome Quay Terrace (local X: -10.0..+10.0, Z: -8.5..+1.5, walkable top Y = 0.0m -> world 3.5m)
  b.deepPlinthSkirt(-10.0, -8.5, 10.0, 1.5, 0.0, PALETTE.STONE_DARK, PALETTE.STONE_MID, PALETTE.COBBLE_A, PALETTE.COBBLE_B, PALETTE.STONE_QUOIN);
  for (let x = -9.0; x <= 9.0; x += 4.5) {
    b.boxM(x, 0.0, 0.75, x + 0.75, 0.75, 1.5, PALETTE.STONE_QUOIN);
    b.boxM(x + 0.125, 0.75, 0.875, x + 0.625, 1.0, 1.375, PALETTE.IRON_DARK, MAT_METAL);
  }

  // 2. Timber River-Piers extending South over water (Z: +1.5..+5.5, walkable top Y = 0.0m -> world 3.5m)
  b.boxM(-7.5, -0.25, 1.5, 2.5, 0.0, 5.5, PALETTE.OAK_PLANK_A);
  for (let z = 2.0; z <= 5.0; z += 1.0) {
    b.boxM(-7.5, -0.25, z, 2.5, 0.0, z + 0.5, PALETTE.OAK_PLANK_B);
  }
  for (const px of [-7.25, -3.75, -0.5, 2.0]) {
    for (const pz of [2.0, 5.0]) {
      b.boxM(px, -1.5, pz, px + 0.5, 0.25, pz + 0.5, PALETTE.OAK_DARK);
    }
  }
  // East crane cargo jetty (X: +5.0..+9.5, Z: +1.5..+5.25)
  b.boxM(5.0, -0.25, 1.5, 9.5, 0.0, 5.25, PALETTE.OAK_PLANK_A);
  for (const px of [5.25, 8.75]) {
    for (const pz of [2.0, 4.75]) {
      b.boxM(px, -1.5, pz, px + 0.5, 0.5, pz + 0.5, PALETTE.OAK_DARK);
    }
  }

  // 3. Ribbed Timber Gangplank from West Pier (Y = 0.0m) up onto River-Cog Deck (Y = +1.0m -> world 4.5m)
  b.stairsWithCurbs(-3.5, 3.75, -1.0, 6.25, 0.0, 1.0, '+z', PALETTE.OAK_PLANK_A, PALETTE.OAK_MID, PALETTE.OAK_DARK);

  // 4. Moored 3D Micro-Voxel River-Cog Merchant Ship (X: -8.5..+7.5, Z: +6.0..+10.75)
  b.boxM(-6.5, -1.25, 7.0, 3.25, -0.5, 9.75, PALETTE.OAK_DARK);
  b.boxM(-7.5, -0.5, 6.5, 4.5, 0.25, 10.25, PALETTE.OAK_MID);
  b.boxM(-8.5, 0.25, 6.0, 5.5, 1.0, 10.75, PALETTE.OAK_PLANK_B);
  // Tapered bow (+X = East) & bowsprit
  b.boxM(5.5, 0.25, 7.0, 6.75, 1.5, 9.75, PALETTE.OAK_MID);
  b.boxM(6.75, 0.75, 7.75, 7.75, 2.0, 9.0, PALETTE.OAK_DARK);
  b.boxM(7.75, 1.5, 8.125, 9.25, 2.0, 8.625, PALETTE.OAK_DARK);

  // Walkable Main Ship Deck at exact local Y = +1.0m (world Y = 4.5m!)
  b.boxM(-8.0, 0.75, 6.25, 5.25, 1.0, 10.5, PALETTE.OAK_PLANK_A);
  for (let x = -7.25; x <= 4.25; x += 1.5) {
    b.boxM(x, 0.75, 6.25, x + 0.5, 1.0, 10.5, PALETTE.OAK_PLANK_B);
  }
  b.boxM(-1.25, 1.0, 7.75, 1.25, 1.25, 9.25, PALETTE.OAK_DARK); // Cargo hatch
  // Ship bulwarks with gangplank entry gap on North side (X: -3.75..-0.75)
  b.boxM(-8.25, 1.0, 6.0, -3.75, 1.75, 6.25, PALETTE.OAK_DARK);
  b.boxM(-0.75, 1.0, 6.0, 5.5, 1.75, 6.25, PALETTE.OAK_DARK);
  b.boxM(-8.25, 1.0, 10.5, 5.5, 1.75, 10.75, PALETTE.OAK_DARK);

  // Raised Sterncastle / Quarterdeck (X: -8.5..-5.0, walkable top Y = +2.25m -> world 5.75m)
  b.boxM(-8.5, 1.0, 6.25, -5.0, 2.25, 10.5, PALETTE.OAK_MID);
  b.boxM(-8.5, 2.0, 6.25, -5.0, 2.25, 10.5, PALETTE.OAK_PLANK_A);
  b.boxM(-8.75, 1.25, 7.25, -8.25, 1.75, 8.0, PALETTE.GLOW_AMBER_WINDOW, MAT_EMISSIVE);
  b.boxM(-8.75, 1.25, 8.75, -8.25, 1.75, 9.5, PALETTE.GLOW_AMBER_WINDOW, MAT_EMISSIVE);
  b.stairsWithCurbs(-5.0, 7.75, -3.75, 9.25, 1.0, 2.25, '-x', PALETTE.OAK_PLANK_A, PALETTE.OAK_MID, null);
  b.lantern(-8.25, 2.5, 8.375, PALETTE.GLOW_LANTERN);

  // Main Mast, Crow's Nest, Furled Yardarm Sail & Pennant
  b.boxM(-2.125, 1.0, 8.0, -1.375, 8.75, 8.75, PALETTE.OAK_DARK);
  b.boxM(-2.5, 6.25, 7.625, -1.0, 6.75, 9.125, PALETTE.OAK_MID);
  b.boxM(-2.25, 5.5, 6.0, -1.25, 6.0, 10.75, PALETTE.OAK_DARK);
  b.boxM(-2.0, 4.5, 6.25, -1.25, 5.5, 10.5, PALETTE.SAIL_CLOTH_A);
  b.boxM(-1.75, 8.25, 8.25, 0.25, 8.75, 8.5, PALETTE.TERRACOTTA_A);

  // 5. Harbour Wooden Crane on East Quay (X = +6.75, Z = +0.75)
  b.boxM(5.75, 0.0, -0.25, 7.75, 0.75, 1.5, PALETTE.STONE_QUOIN);
  b.boxM(6.25, 0.75, 0.25, 7.25, 5.25, 1.25, PALETTE.OAK_DARK);
  b.boxM(5.5, 1.25, 0.5, 6.0, 3.25, 1.0, PALETTE.OAK_MID);
  // Stepped crane jib & iron chain over cargo jetty
  b.boxM(6.5, 4.75, 1.0, 7.0, 5.5, 2.5, PALETTE.OAK_DARK);
  b.boxM(6.5, 5.5, 2.25, 7.0, 6.25, 3.75, PALETTE.OAK_DARK);
  b.boxM(6.5, 6.25, 3.5, 7.0, 6.75, 4.75, PALETTE.OAK_DARK);
  b.boxM(6.5, 3.0, 4.25, 7.0, 6.25, 4.5, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(6.0, 1.75, 3.75, 7.5, 3.0, 5.0, PALETTE.OAK_PLANK_B);

  // 6. Two-Story Arcaded Harbormaster Customs House, Semi-Open Salty Anchor Tavern & Municipal Astronomical Clock-Turret
  b.boxM(-9.5, 0.0, -8.25, 4.0, 3.5, -2.0, PALETTE.STONE_MID);
  b.carveM(-8.75, 0.0, -7.5, 3.25, 3.25, -2.75);
  b.boxM(-8.75, -0.25, -7.5, 3.25, 0.0, -2.75, PALETTE.OAK_PLANK_B);
  b.boxM(-9.25, 0.0, -6.0, -8.25, 2.25, -4.25, PALETTE.STONE_DARK);
  b.boxM(-8.75, 0.25, -5.5, -8.25, 1.25, -4.75, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
  // Wide Semi-Open Salty Anchor Tavern Ground-Floor Bays (Z = -2.75..-1.75) revealing interior oak bar & hearth!
  b.carveM(-7.5, 0.0, -2.75, -1.5, 2.75, -1.75);
  b.boxM(-7.25, 0.0, -5.25, -3.75, 1.0, -4.5, PALETTE.OAK_MID); // Interior tavern bar counter
  b.boxM(-7.25, 1.0, -5.25, -3.75, 1.25, -4.5, PALETTE.OAK_PLANK_A);
  b.glowingWindowZ(1.25, 1.0, -2.0, 1.75, 1.5, PALETTE.GLOW_AMBER_WINDOW);
  b.glowingWindowX(4.0, 1.0, -5.0, 1.75, 1.5, PALETTE.GLOW_AMBER_WINDOW);

  // Street-Facing Vaulted Stone-Pillar Arcade Colonnade (临街连拱石柱骑楼回廊, Z = -0.5..0.0) supporting Upper Gallery!
  b.stoneArcadeColonnadeZ(-9.5, 6.0, 0.0, 3.25, 0.0, 4, PALETTE.STONE_QUOIN);
  // Open-Air Grapevine Pergola Long Table & Stacked Oak Ale-Barrel Array on West Quay (X: -9.75..-5.5, Z: 0.0..1.25)
  b.boxM(-9.75, 0.0, 0.0, -8.0, 0.75, 1.0, PALETTE.OAK_MID);
  b.boxM(-9.75, 0.75, 0.0, -8.0, 1.5, 1.0, PALETTE.OAK_PLANK_B);
  b.boxM(-9.75, 0.5, 0.0, -8.0, 0.75, 1.0, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(-7.75, 0.0, 0.25, -5.5, 0.75, 1.0, PALETTE.OAK_PLANK_A); // Tavern outdoor long table
  b.boxM(-9.5, 2.75, 0.0, -5.25, 3.0, 0.75, PALETTE.HERB_SAGE); // Grapevine trellis fringe
  b.boxM(-8.5, 2.5, 0.25, -8.0, 2.75, 0.5, PALETTE.GRAPE_BURGUNDY);
  b.boxM(-6.75, 2.5, 0.25, -6.25, 2.75, 0.5, PALETTE.GRAPE_BURGUNDY);

  // Walkable Second-Story Balcony & Jettied Corbelled Upper Floor at exact local Y = +3.5m (world Y = 7.0m!)
  b.boxM(-9.5, 3.25, -8.25, 6.0, 3.5, -0.25, PALETTE.OAK_PLANK_A);
  b.boxM(-9.5, 3.5, -0.5, 6.0, 4.25, -0.25, PALETTE.OAK_DARK);
  b.boxM(-9.5, 3.5, -2.0, -9.25, 4.25, -0.25, PALETTE.OAK_DARK);
  b.boxM(5.75, 3.5, -8.25, 6.0, 4.25, -3.5, PALETTE.OAK_DARK);

  // Exterior Carved Stone Staircase climbing from Quay (Y = 0.0m) to Balcony (Y = +3.5m -> world 7.0m)
  b.boxM(6.0, 0.0, -8.25, 8.75, 3.5, -6.0, PALETTE.STONE_MID);
  b.boxM(5.75, 3.25, -8.25, 8.75, 3.5, -3.5, PALETTE.COBBLE_A);
  b.boxM(8.5, 3.5, -8.25, 8.75, 4.25, -3.5, PALETTE.STONE_QUOIN);
  b.boxM(6.0, 3.5, -8.25, 8.75, 4.25, -8.0, PALETTE.STONE_QUOIN);
  b.stairsWithCurbs(6.0, -3.5, 8.5, 0.5, 0.0, 3.5, '-z', PALETTE.STONE_LIGHT, PALETTE.STONE_MID, PALETTE.STONE_DARK);

  // Jettied Second-Story Half-Timbered Customs House (+0.25m overhang on North/West with oak corbel brackets)
  b.boxM(-9.5, 3.25, -8.5, 4.0, 3.5, -2.0, PALETTE.OAK_DARK);
  b.halfTimberShell(-9.5, 3.5, -8.25, 3.75, 6.5, -2.25, PALETTE.PLASTER_CREAM, PALETTE.OAK_DARK);
  b.carveM(-3.75, 3.5, -2.75, -1.75, 5.75, -2.0);
  b.glowingWindowZ(-6.5, 4.25, -2.25, 1.75, 1.5, PALETTE.GLOW_AMBER_WINDOW);
  b.glowingWindowZ(1.0, 4.25, -2.25, 1.75, 1.5, PALETTE.GLOW_AMBER_WINDOW);
  b.windowFlowerboxZ(-6.5, 4.25, -2.0, 1, 1.5);
  b.windowFlowerboxZ(1.0, 4.25, -2.0, 1, 1.5);
  b.glowingWindowX(3.75, 4.25, -5.0, 1.75, 1.5, PALETTE.GLOW_AMBER_WINDOW);
  b.glowingWindowZ(-2.75, 4.25, -8.25, 2.25, 1.5, PALETTE.GLOW_AMBER_WINDOW);

  b.orielBayWindowZ(-3.75, 4.25, -2.25, 1, PALETTE.SLATE_DARK, PALETTE.OAK_DARK, PALETTE.GLOW_AMBER_WINDOW);
  b.bluestoneFrontStoopZ(1.25, -2.0, 0.25, 1, 1.75, PALETTE.SLATE_MID, PALETTE.STONE_QUOIN);
  b.isekaiAppraisalCrystalPedestal(0.25, 0.0, -5.0);
  b.pitchedRoof(-9.5, 6.5, -8.25, 3.75, -2.25, 2.75, 'x', PALETTE.SLATE_MID, PALETTE.SLATE_DARK, PALETTE.PLASTER_CREAM, PALETTE.OAK_DARK);
  b.steppedBargeboardGable(-9.5, -8.25, 3.75, -2.25, 6.5, 2.75, 'x', PALETTE.STONE_QUOIN, PALETTE.OAK_DARK);
  b.dormerZ(-6.0, 7.0, -1.75, 1, PALETTE.SLATE_DARK, PALETTE.PLASTER_CREAM, PALETTE.GLOW_AMBER_WINDOW);
  b.dormerZ(-1.25, 7.0, -1.75, 1, PALETTE.SLATE_DARK, PALETTE.PLASTER_CREAM, PALETTE.GLOW_AMBER_WINDOW);
  b.twinFlueStoneChimney(-9.25, 3.5, -6.0, 10.25, PALETTE.STONE_DARK, PALETTE.STONE_QUOIN, PALETTE.TERRACOTTA_A);

  // Municipal Harbor Astronomical Clock-Turret rising on East Customs Gable (X: +1.25..+3.75, Z: -6.5..-4.0, Y: 6.5..12.25m)
  b.boxM(1.25, 6.5, -6.5, 3.75, 9.75, -4.0, PALETTE.STONE_QUOIN);
  b.boxM(1.75, 7.5, -4.0, 3.25, 9.0, -3.75, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(2.0, 7.75, -4.0, 3.0, 8.75, -3.75, PALETTE.SLATE_BLUE);
  b.boxM(2.25, 8.0, -4.0, 2.75, 8.5, -3.75, PALETTE.GLOW_LANTERN, MAT_EMISSIVE);
  b.boxM(1.0, 9.75, -6.75, 4.0, 10.0, -3.75, PALETTE.PATINA_COPPER);
  b.octagonPrismM(2.5, -5.25, 10.0, 11.5, 1.25, PALETTE.PATINA_COPPER);
  b.boxM(2.25, 11.5, -5.5, 2.75, 12.25, -5.0, PALETTE.BRASS_GOLD, MAT_METAL);

  // Wrought-Iron Tavern & Customs Sign Brackets + Harbour Lanterns
  b.wroughtIronSignBracketZ(-5.5, 2.75, 0.0, 1, PALETTE.OAK_MID, PALETTE.BRASS_GOLD);
  b.wroughtIronSignBracketZ(3.5, 2.75, 0.0, 1, PALETTE.PATINA_COPPER, PALETTE.BRASS_GOLD);
  b.lantern(-4.5, 2.25, -1.5, PALETTE.GLOW_LANTERN);
  b.lantern(-0.75, 4.25, -0.25, PALETTE.GLOW_LANTERN);
  b.lantern(2.0, 0.75, 5.0, PALETTE.GLOW_LANTERN);
}

function createGreyhavenPort() {
  const localFloors = [
    { minX: -10.0, maxX: 10.0, minZ: -2.0, maxZ: 1.5, y: 0.0, label: '灰港石砌河岸码头 (Stone Quay Y=3.5m)' },
    { minX: -7.5, maxX: 2.5, minZ: 1.5, maxZ: 5.5, y: 0.0, label: '灰港西侧橡木栈桥 (West Timber River-Pier Y=3.5m)' },
    { minX: 5.0, maxX: 9.5, minZ: 1.5, maxZ: 5.25, y: 0.0, label: '灰港起重机装卸栈桥 (Crane Cargo Pier Y=3.5m)' },
    { minX: -8.75, maxX: 3.25, minZ: -7.5, maxZ: -2.0, y: 0.0, label: '港务税关与咸锚酒馆一层 (Customs & Tavern Hall Y=3.5m)' },
    { minX: -5.0, maxX: 5.25, minZ: 6.25, maxZ: 10.5, y: 1.0, label: '停泊商船“灰鸥号”主甲板 (Moored River-Cog Deck Y=4.5m)' },
    { minX: -8.5, maxX: -5.0, minZ: 6.25, maxZ: 10.5, y: 2.25, label: '商船尾楼舵台 (River-Cog Stern Quarterdeck Y=5.75m)' },
    { minX: -9.5, maxX: 6.0, minZ: -2.25, maxZ: -0.25, y: 3.5, label: '港务官二层观河长廊 (Customs House Upper Balcony Y=7.0m)' },
    { minX: 3.75, maxX: 8.75, minZ: -8.25, maxZ: -3.5, y: 3.5, label: '税关东侧石阶二层平台 (East Balcony Landing Y=7.0m)' },
  ];

  const localStairs = [
    {
      id: 'stair_greyhaven_cog_gangplank',
      type: 'gangplank',
      label: '商船登船木跳板 (Pier Y=3.5m -> Cog Deck Y=4.5m)',
      axis: 'z',
      minX: -3.5,
      maxX: -1.0,
      minZ: 3.75,
      maxZ: 6.25,
      bottomY: 0.0,
      topY: 1.0,
      bottomExit: { x: -2.25, y: 0.0, z: 3.5 },
      topExit: { x: -2.25, y: 1.0, z: 6.5 },
    },
    {
      id: 'stair_greyhaven_cog_quarterdeck',
      type: 'wood_stair',
      label: '商船尾楼阶梯 (Main Deck Y=4.5m -> Stern Y=5.75m)',
      axis: 'x',
      minX: -5.0,
      maxX: -3.75,
      minZ: 7.75,
      maxZ: 9.25,
      bottomY: 1.0,
      topY: 2.25,
      bottomExit: { x: -3.5, y: 1.0, z: 8.5 },
      topExit: { x: -5.25, y: 2.25, z: 8.5 },
    },
    {
      id: 'stair_greyhaven_customs_balcony',
      type: 'stone_stair',
      label: '港务税关外置雕花石阶 (Quay Y=3.5m -> Balcony Y=7.0m)',
      axis: 'z',
      minX: 6.0,
      maxX: 8.5,
      minZ: -3.5,
      maxZ: 0.5,
      bottomY: 0.0,
      topY: 3.5,
      bottomExit: { x: 7.25, y: 0.0, z: 0.75 },
      topExit: { x: 7.25, y: 3.5, z: -3.75 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_greyhaven_port',
    name: '灰港河湾渡镇',
    nameEn: 'Greyhaven Riverport',
    category: 'town',
    factionId: 'wayfarer_guild',
    biomeKey: 'river_gorge',
    icon: 'icon_anchor',
    tags: ['town', 'riverport', 'merchant_ship', 'tavern', 'group_a'],
    lore: '扼守西境宽阔河湾的繁忙内河渡镇，青石堤岸边常年停泊着吃水颇深的单桅河舸商船，半木结构的港务税关与咸锚酒馆彻夜悬着暖黄风灯。',
    worldPos: { ...GREYHAVEN_WORLD_POS },
    footprintRadius: 32,
    discoveredOnStart: true,
    floors: offsetFloors(GREYHAVEN_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(GREYHAVEN_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_harbormaster_vance',
        name: '港务官霍尔·万斯',
        nameEn: 'Harbormaster Hal Vance',
        role: 'harbormaster',
        raceId: 'human',
        worldPos: { x: GREYHAVEN_WORLD_POS.x - 1.5, y: 7.0, z: GREYHAVEN_WORLD_POS.z - 1.0 },
      },
      {
        id: 'npc_captain_mirela',
        name: '河舸船长米蕾拉',
        nameEn: 'Cog-Captain Mirela',
        role: 'merchant_captain',
        raceId: 'half_elf',
        worldPos: { x: GREYHAVEN_WORLD_POS.x + 0.5, y: 4.5, z: GREYHAVEN_WORLD_POS.z + 8.5 },
      },
      {
        id: 'npc_tavernkeep_bram',
        name: '咸锚酒馆掌柜布拉姆',
        nameEn: 'Tavernkeep Bram',
        role: 'innkeeper',
        raceId: 'dwarf',
        worldPos: { x: GREYHAVEN_WORLD_POS.x - 3.0, y: 3.5, z: GREYHAVEN_WORLD_POS.z - 1.25 },
      },
    ],
    props: [
      { id: 'prop_greyhaven_crane', label: '河港木制旋臂起重机', localPos: { x: 6.75, y: 0.0, z: 0.75 } },
      { id: 'prop_greyhaven_river_cog', label: '单桅河舸商船“灰鸥号”', localPos: { x: -1.75, y: 1.0, z: 8.5 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -9.0, 10.5, 12.5, 11.25, { painter, worldPos });
      stampGreyhavenPort(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = GREYHAVEN_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -9.0, 10.5, 12.5, 11.25);
      stampGreyhavenPort(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_greyhaven_port';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);
      meshGroup.userData.complexId = 'settlement_greyhaven_port';
      meshGroup.userData.animatedParts = [];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * 2. settlement_copperanvil_hold — 铜砧矮人矿业山城 (Copperanvil Quarry Hold)
 *    worldPos: { x: -220, y: 9.0, z: -195 }
 *    Quarry Plaza & Foundries Y = 9.0m | Upper Stepped Battlements Y = 13.0m
 * ========================================================================== */

const COPPERANVIL_WORLD_POS = Object.freeze({ x: -220, y: 9.0, z: -195 });

function stampDwarvenBeardedPillar(b, cx, zFront) {
  b.boxM(cx - 1.5, 0.0, zFront - 1.5, cx + 1.5, 7.25, zFront + 1.5, PALETTE.GRANITE_MID);
  b.boxM(cx - 1.75, 0.0, zFront - 1.75, cx + 1.75, 1.0, zFront + 1.75, PALETTE.GRANITE_DARK);
  b.boxM(cx - 1.75, 5.75, zFront - 1.5, cx + 1.75, 7.0, zFront + 1.75, PALETTE.BRONZE_TRIM, MAT_METAL);
  b.boxM(cx - 1.25, 5.25, zFront + 1.25, cx + 1.25, 5.75, zFront + 2.0, PALETTE.GRANITE_LIGHT);
  b.boxM(cx - 0.875, 5.0, zFront + 1.5, cx - 0.375, 5.25, zFront + 1.75, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
  b.boxM(cx + 0.375, 5.0, zFront + 1.5, cx + 0.875, 5.25, zFront + 1.75, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
  b.boxM(cx - 0.375, 4.25, zFront + 1.5, cx + 0.375, 5.0, zFront + 2.25, PALETTE.GRANITE_LIGHT);
  b.boxM(cx - 1.25, 3.0, zFront + 1.5, cx + 1.25, 4.25, zFront + 2.0, PALETTE.GRANITE_LIGHT);
  b.boxM(cx - 1.0, 2.0, zFront + 1.5, cx - 0.25, 3.0, zFront + 2.0, PALETTE.STONE_QUOIN);
  b.boxM(cx + 0.25, 2.0, zFront + 1.5, cx + 1.0, 3.0, zFront + 2.0, PALETTE.STONE_QUOIN);
  b.boxM(cx - 1.0, 1.75, zFront + 1.5, cx - 0.25, 2.0, zFront + 2.0, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(cx + 0.25, 1.75, zFront + 1.5, cx + 1.0, 2.0, zFront + 2.0, PALETTE.BRASS_GOLD, MAT_METAL);
}

function stampBlastFurnace(b, cx, cz, pourSignX) {
  b.octagonPrismM(cx, cz, 0.0, 5.25, 2.25, PALETTE.GRANITE_DARK);
  b.octagonPrismM(cx, cz, 5.25, 8.5, 1.5, PALETTE.GRANITE_MID);
  b.octagonPrismM(cx, cz, 2.25, 2.5, 2.35, PALETTE.IRON_DARK, MAT_METAL);
  b.octagonPrismM(cx, cz, 4.75, 5.0, 2.35, PALETTE.IRON_DARK, MAT_METAL);
  b.octagonPrismM(cx, cz, 8.25, 8.75, 1.6, PALETTE.COPPER_FORGE, MAT_METAL);
  b.boxM(cx - 0.75, 8.5, cz - 0.75, cx + 0.75, 8.9, cz + 0.75, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
  b.boxM(cx - 1.0, 0.75, cz + 1.5, cx + 1.0, 2.25, cz + 2.35, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
  const vx0 = pourSignX > 0 ? cx + 1.75 : cx - 3.5;
  const vx1 = pourSignX > 0 ? cx + 3.5 : cx - 1.75;
  b.boxM(vx0, 0.0, cz - 0.75, vx1, 1.0, cz + 0.75, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(vx0 + 0.25, 0.75, cz - 0.5, vx1 - 0.25, 1.15, cz + 0.5, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
}

function stampOreCart(b, cx, cz) {
  b.boxM(cx - 0.75, 0.25, cz - 1.0, cx + 0.75, 0.5, cz + 1.0, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(cx - 0.875, 0.5, cz - 1.125, cx + 0.875, 1.25, cz + 1.125, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(cx - 0.625, 1.0, cz - 0.875, cx + 0.625, 1.5, cz + 0.875, PALETTE.COPPER_FORGE, MAT_METAL);
  b.boxM(cx - 0.375, 1.25, cz - 0.375, cx + 0.375, 1.65, cz + 0.375, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
}

function stampCopperanvilHold(b) {
  // -3.0m Zero-Floating Battered Granite Fortress Plinth & Polychrome Basalt-Granite Plaza Paving
  b.deepPlinthSkirt(-10.25, -9.25, 10.25, 9.25, 0.0, PALETTE.GRANITE_DARK, PALETTE.GRANITE_MID, PALETTE.GRANITE_MID, PALETTE.GRANITE_LIGHT, PALETTE.STONE_QUOIN);

  // Twin-Towered Barbican Cliff-Gatehouse with Heavy Spiked Iron Portcullis & Winch Chains (Y = +4.0m -> world Y = 13.0m)
  b.boxM(-10.25, 0.0, -9.25, 10.25, 4.0, -3.25, PALETTE.GRANITE_MID);
  b.carveM(-2.5, 0.0, -9.25, 2.5, 3.25, -3.0);
  b.boxM(-2.5, -0.25, -9.25, 2.5, 0.0, -3.0, PALETTE.GRANITE_DARK);
  // Spiked Wrought-Iron Portcullis Grate & Horizontal Crossbars + Winch Chains above 2.5m walkable clearance!
  for (let px = -2.25; px <= 2.25; px += 0.75) {
    b.boxM(px, 2.5, -3.5, px + 0.25, 3.5, -3.25, PALETTE.IRON_STEEL, MAT_METAL);
  }
  b.boxM(-2.5, 2.75, -3.5, 2.5, 3.0, -3.25, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(-1.5, 3.5, -3.5, -1.25, 4.75, -3.25, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(1.25, 3.5, -3.5, 1.5, 4.75, -3.25, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(-1.75, 3.25, -3.5, 1.75, 4.0, -2.75, PALETTE.COPPER_FORGE, MAT_METAL);

  // Twin Octagonal Guard Bastion Turrets crowning the Barbican Gatehouse + Cross-Gate Overhead Skybridge Gallery
  b.octagonPrismM(-5.75, -6.25, 4.0, 9.25, 2.0, PALETTE.GRANITE_DARK);
  b.octagonPrismM(5.75, -6.25, 4.0, 9.25, 2.0, PALETTE.GRANITE_DARK);
  b.octagonPrismM(-5.75, -6.25, 9.25, 10.25, 1.5, PALETTE.COPPER_FORGE, MAT_METAL);
  b.octagonPrismM(5.75, -6.25, 9.25, 10.25, 1.5, PALETTE.COPPER_FORGE, MAT_METAL);

  stampDwarvenBeardedPillar(b, -4.25, -3.25);
  stampDwarvenBeardedPillar(b, 4.25, -3.25);
  b.boxM(-6.0, 7.0, -4.75, 6.0, 8.75, -2.5, PALETTE.GRANITE_DARK);
  b.glowingWindowZ(0.0, 7.5, -2.5, 2.0, 1.0, PALETTE.GLOW_AMBER_WINDOW, PALETTE.BRONZE_TRIM);
  b.boxM(-2.25, 8.5, -2.5, 2.25, 9.5, -2.0, PALETTE.BRONZE_TRIM, MAT_METAL);

  // Side quarry wings at walkable local Y = +4.0m (world Y = 13.0m)
  b.boxM(-10.25, 0.0, -3.25, -7.25, 4.0, 2.25, PALETTE.GRANITE_MID);
  b.boxM(7.25, 0.0, -3.25, 10.25, 4.0, 2.25, PALETTE.GRANITE_MID);
  for (let x = -10.25; x <= 9.25; x += 2.25) {
    if (Math.abs(x + 0.5) > 6.0) {
      b.boxM(x, 4.0, -9.25, x + 1.25, 5.0, -8.75, PALETTE.GRANITE_LIGHT);
    }
  }
  for (let z = -9.0; z <= 1.0; z += 2.25) {
    b.boxM(-10.25, 4.0, z, -9.75, 5.0, z + 1.25, PALETTE.GRANITE_LIGHT);
    b.boxM(9.75, 4.0, z, 10.25, 5.0, z + 1.25, PALETTE.GRANITE_LIGHT);
  }

  // Twin Carved Granite Stairs (Y = 0.0m -> Y = +4.0m)
  b.stairsWithCurbs(-10.0, 2.25, -7.5, 8.25, 0.0, 4.0, '-z', PALETTE.GRANITE_LIGHT, PALETTE.GRANITE_MID, PALETTE.GRANITE_DARK);
  b.stairsWithCurbs(7.5, 2.25, 10.0, 8.25, 0.0, 4.0, '-z', PALETTE.GRANITE_LIGHT, PALETTE.GRANITE_MID, PALETTE.GRANITE_DARK);

  // Elevated Stone-Arch Aqueduct Span along West Quarry Edge feeding Quenching Cistern (高架石拱引水石渠段, X: -7.25..-5.75, Z: -3.0..+6.5)
  for (const az of [-2.75, 0.25, 3.25, 6.0]) {
    b.boxM(-7.0, 0.0, az, -6.25, 4.25, az + 0.75, PALETTE.STONE_QUOIN);
  }
  b.boxM(-7.25, 4.25, -3.25, -6.0, 5.25, 6.75, PALETTE.GRANITE_LIGHT);
  b.boxM(-6.875, 4.75, -3.25, -6.375, 5.25, 6.5, PALETTE.AQUEDUCT_WATER);
  b.boxM(-7.0, 0.0, 6.25, -5.5, 1.0, 7.75, PALETTE.GRANITE_LIGHT);
  b.boxM(-6.75, 0.75, 6.5, -5.75, 4.75, 7.0, PALETTE.AQUEDUCT_WATER);

  // Twin Glowing Blast-Furnace Foundries & Semi-Open Streetfront Blacksmith Forge Bay (半开放铁匠铺：红热炭火炉、双角铁砧与兵器陈列架)
  stampBlastFurnace(b, -4.25, 3.25, 1);
  stampBlastFurnace(b, 4.5, 3.25, -1);
  // Covered open-front smithy canopy on SE plaza (X: +2.0..+6.75, Z: +5.75..+8.75)
  b.boxM(2.0, 0.0, 8.25, 6.75, 2.75, 8.75, PALETTE.GRANITE_DARK);
  b.boxM(2.5, 0.25, 7.75, 4.25, 1.5, 8.5, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE); // Red-hot coal forge hearth
  b.boxM(2.0, 2.75, 5.75, 6.75, 3.25, 8.75, PALETTE.OAK_DARK);
  b.boxM(2.0, 0.0, 5.75, 2.5, 2.75, 6.25, PALETTE.OAK_DARK);
  b.boxM(6.25, 0.0, 5.75, 6.75, 2.75, 6.25, PALETTE.OAK_DARK);
  b.boxM(2.25, 0.0, 6.25, 3.5, 0.5, 7.25, PALETTE.GRANITE_DARK);
  b.boxM(2.25, 0.5, 6.5, 3.5, 1.15, 7.25, PALETTE.IRON_STEEL, MAT_METAL); // Horned iron anvil
  // Steel broadsword & warhammer display rack visible from street
  b.boxM(4.75, 0.0, 7.5, 6.25, 2.0, 8.0, PALETTE.OAK_MID);
  b.boxM(5.0, 0.75, 7.25, 5.25, 2.25, 7.5, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(5.75, 0.75, 7.25, 6.0, 2.25, 7.5, PALETTE.BRASS_GOLD, MAT_METAL);
  b.wroughtIronSignBracketZ(2.25, 2.5, 5.75, -1, PALETTE.COPPER_FORGE, PALETTE.BRASS_GOLD);
  b.boxM(5.0, 0.0, 5.75, 6.0, 0.75, 6.5, PALETTE.GRANITE_MID);
  b.boxM(5.25, 0.75, 6.0, 5.75, 1.25, 6.25, PALETTE.BRASS_GOLD, MAT_METAL);
  b.lantern(6.25, 2.0, 5.5, PALETTE.GLOW_STAR_VIOLET);

  // Iron Minecart Tracks & Ore Carts
  for (let z = -9.0; z <= 8.25; z += 1.5) {
    b.boxM(-1.5, 0.0, z, 1.5, 0.25, z + 0.5, PALETTE.OAK_DARK);
  }
  b.boxM(-1.125, 0.0, -9.0, -0.875, 0.25, 8.75, PALETTE.IRON_STEEL, MAT_METAL);
  b.boxM(0.875, 0.0, -9.0, 1.125, 0.25, 8.75, PALETTE.IRON_STEEL, MAT_METAL);

  stampOreCart(b, 0.0, 1.5);
  stampOreCart(b, 0.0, 5.75);

  // Upper battlement forge braziers
  b.boxM(-9.25, 4.0, -1.75, -8.25, 4.75, -0.75, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(-9.0, 4.75, -1.5, -8.5, 5.15, -1.0, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
  b.boxM(8.25, 4.0, -1.75, 9.25, 4.75, -0.75, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(8.5, 4.75, -1.5, 9.0, 5.15, -1.0, PALETTE.GLOW_MOLTEN_CORE, MAT_EMISSIVE);
}

function createCopperanvilHold() {
  const localFloors = [
    { minX: -10.25, maxX: 10.25, minZ: -3.25, maxZ: 9.25, y: 0.0, label: '铜砧采石矿场与双炉铸坊广场 (Quarry & Foundry Yard Y=9.0m)' },
    { minX: -2.5, maxX: 2.5, minZ: -9.25, maxZ: -3.25, y: 0.0, label: '矮人岩门矿轨甬道 (Cliff-Gatehouse Tunnel Y=9.0m)' },
    { minX: -10.25, maxX: -7.25, minZ: -9.25, maxZ: 2.25, y: 4.0, label: '西侧阶梯采石雉堞上层 (West Upper Battlements Y=13.0m)' },
    { minX: 7.25, maxX: 10.25, minZ: -9.25, maxZ: 2.25, y: 4.0, label: '东侧阶梯采石雉堞上层 (East Upper Battlements Y=13.0m)' },
    { minX: -7.25, maxX: 7.25, minZ: -9.25, maxZ: -3.25, y: 4.0, label: '岩门冠顶巡防平台 (Gatehouse Crown Overlook Y=13.0m)' },
  ];

  const localStairs = [
    {
      id: 'stair_copperanvil_west_battlement',
      type: 'stone_stair',
      label: '西侧花岗岩雉堞石阶 (Quarry Y=9.0m -> Battlements Y=13.0m)',
      axis: 'z',
      minX: -10.0,
      maxX: -7.5,
      minZ: 2.25,
      maxZ: 8.25,
      bottomY: 0.0,
      topY: 4.0,
      bottomExit: { x: -8.75, y: 0.0, z: 8.5 },
      topExit: { x: -8.75, y: 4.0, z: 2.0 },
    },
    {
      id: 'stair_copperanvil_east_battlement',
      type: 'stone_stair',
      label: '东侧花岗岩雉堞石阶 (Quarry Y=9.0m -> Battlements Y=13.0m)',
      axis: 'z',
      minX: 7.5,
      maxX: 10.0,
      minZ: 2.25,
      maxZ: 8.25,
      bottomY: 0.0,
      topY: 4.0,
      bottomExit: { x: 8.75, y: 0.0, z: 8.5 },
      topExit: { x: 8.75, y: 4.0, z: 2.0 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_copperanvil_hold',
    name: '铜砧矮人矿业山城',
    nameEn: 'Copperanvil Quarry Hold',
    category: 'stronghold',
    factionId: 'copperanvil_clan',
    biomeKey: 'broken_badlands',
    icon: 'icon_anvil',
    tags: ['stronghold', 'dwarven', 'quarry', 'foundry', 'group_a'],
    lore: '嵌于北境赭石峭壁间的铜砧矮人矿业要塞，两尊巨型长须先祖浮雕石柱镇守岩门，铁轨矿车满载赤铜原矿驶向日夜奔流炽红炉渣的双座鼓风高炉。',
    worldPos: { ...COPPERANVIL_WORLD_POS },
    footprintRadius: 32,
    discoveredOnStart: false,
    floors: offsetFloors(COPPERANVIL_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(COPPERANVIL_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_forgelord_thorek',
        name: '铸炉长索瑞克·铜砧',
        nameEn: 'Forgelord Thorek Copperanvil',
        role: 'master_smith',
        raceId: 'dwarf',
        worldPos: { x: COPPERANVIL_WORLD_POS.x - 2.25, y: 9.0, z: COPPERANVIL_WORLD_POS.z + 5.0 },
      },
      {
        id: 'npc_warden_brunhild',
        name: '岩门守卫官布伦希尔德',
        nameEn: 'Gate-Warden Brunhild',
        role: 'captain',
        raceId: 'dwarf',
        worldPos: { x: COPPERANVIL_WORLD_POS.x + 0.0, y: 13.0, z: COPPERANVIL_WORLD_POS.z - 5.5 },
      },
      {
        id: 'npc_railmaster_korin',
        name: '矿轨调度匠科林',
        nameEn: 'Rail-Master Korin',
        role: 'engineer',
        raceId: 'dwarf',
        worldPos: { x: COPPERANVIL_WORLD_POS.x + 1.75, y: 9.0, z: COPPERANVIL_WORLD_POS.z + 2.0 },
      },
    ],
    props: [
      { id: 'prop_copperanvil_west_furnace', label: '西座赤铜鼓风高炉', localPos: { x: -4.5, y: 0.0, z: 3.25 } },
      { id: 'prop_copperanvil_east_furnace', label: '东座赤铜鼓风高炉', localPos: { x: 4.5, y: 0.0, z: 3.25 } },
      { id: 'prop_copperanvil_ore_carts', label: '铁轨重装矿车组', localPos: { x: 0.0, y: 0.25, z: 3.25 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-10.75, -3.0, -9.75, 10.75, 10.75, 9.75, { painter, worldPos });
      stampCopperanvilHold(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = COPPERANVIL_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-10.75, -3.0, -9.75, 10.75, 10.75, 9.75);
      stampCopperanvilHold(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_copperanvil_hold';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);
      meshGroup.userData.complexId = 'settlement_copperanvil_hold';
      meshGroup.userData.animatedParts = [];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * 3. settlement_goldensheaf_hamlet — 风车麦浪农庄聚落 (Goldensheaf Windmill Hamlet)
 *    worldPos: { x: 95, y: 6.0, z: 185 }
 *    Courtyard & Cottage Y = 6.0m | Crop Terrace Y = 6.75m | Windmill Deck Y = 9.5m
 *    Includes animated 4-blade cloth/wood Windmill Sails (userData.animatedSpin)
 * ========================================================================== */

const GOLDENSHEAF_WORLD_POS = Object.freeze({ x: 95, y: 6.0, z: 185 });

function buildWindmillSailsGroup(materials) {
  const b = new LocalDioramaBuilder(-5.5, -5.5, -0.5, 5.5, 5.5, 0.5);

  b.boxM(-0.5, -0.5, -0.5, 0.5, 0.5, 0.25, PALETTE.OAK_DARK);
  b.boxM(-0.375, -0.375, 0.25, 0.375, 0.375, 0.5, PALETTE.IRON_DARK, MAT_METAL);
  b.boxM(-5.25, -0.25, -0.25, 5.25, 0.25, 0.25, PALETTE.OAK_DARK);
  b.boxM(-0.25, -5.25, -0.25, 0.25, 5.25, 0.25, PALETTE.OAK_DARK);

  // Blade +Y (Top)
  b.boxM(0.25, 1.0, -0.25, 1.75, 5.25, 0.0, PALETTE.SAIL_CLOTH_A);
  for (let y = 1.25; y <= 5.0; y += 1.25) {
    b.boxM(0.25, y, 0.0, 1.75, y + 0.25, 0.25, PALETTE.OAK_MID);
  }
  // Blade -Y (Bottom)
  b.boxM(-1.75, -5.25, -0.25, -0.25, -1.0, 0.0, PALETTE.SAIL_CLOTH_B);
  for (let y = -5.0; y <= -1.25; y += 1.25) {
    b.boxM(-1.75, y, 0.0, -0.25, y + 0.25, 0.25, PALETTE.OAK_MID);
  }
  // Blade +X (East)
  b.boxM(1.0, -1.75, -0.25, 5.25, -0.25, 0.0, PALETTE.SAIL_CLOTH_A);
  for (let x = 1.25; x <= 5.0; x += 1.25) {
    b.boxM(x, -1.75, 0.0, x + 0.25, -0.25, 0.25, PALETTE.OAK_MID);
  }
  // Blade -X (West)
  b.boxM(-5.25, 0.25, -0.25, -1.0, 1.75, 0.0, PALETTE.SAIL_CLOTH_B);
  for (let x = -5.0; x <= -1.25; x += 1.25) {
    b.boxM(x, 0.25, 0.0, x + 0.25, 1.75, 0.25, PALETTE.OAK_MID);
  }

  const sailGroup = b.toMeshGroup(materials);
  sailGroup.name = 'windmill_sails';
  sailGroup.position.set(-4.0, 8.5, -1.25);
  sailGroup.userData.animatedSpin = {
    axis: 'z',
    speed: -0.78,
    phase: 0.0,
  };
  return sailGroup;
}

function stampGoldensheafHamlet(b) {
  // -3.0m Zero-Floating Dry-Stone & Loam Embankment Plinth + Polychrome Cobble Well Courtyard
  b.boxM(-10.25, -3.0, -9.5, 10.25, -1.5, 10.0, PALETTE.STONE_DARK);
  b.boxM(-10.0, -1.5, -9.25, 10.0, -0.25, 9.75, PALETTE.SOIL_DARK);
  b.boxM(-10.0, -0.25, -9.25, 10.0, 0.0, 9.75, PALETTE.TURF_MEADOW);
  b.deepPlinthSkirt(-4.25, -2.5, 4.5, 7.0, 0.0, PALETTE.STONE_DARK, PALETTE.STONE_MID, PALETTE.COBBLE_A, PALETTE.COBBLE_B, PALETTE.STONE_QUOIN);

  // Roofed Stone Well in Courtyard Center (X = 0.0, Z = 2.0)
  b.octagonPrismM(0.0, 2.0, 0.0, 1.0, 1.25, PALETTE.STONE_LIGHT);
  b.octagonPrismM(0.0, 2.0, 0.25, 1.05, 0.75, PALETTE.SLATE_BLUE);
  b.boxM(-1.0, 1.0, 1.875, -0.75, 2.5, 2.125, PALETTE.OAK_DARK);
  b.boxM(0.75, 1.0, 1.875, 1.0, 2.5, 2.125, PALETTE.OAK_DARK);
  b.boxM(-0.875, 2.0, 1.875, 0.875, 2.25, 2.125, PALETTE.OAK_MID);
  b.pitchedRoof(-1.25, 2.5, 1.0, 1.25, 3.0, 1.0, 'x', PALETTE.THATCH_GOLD, PALETTE.THATCH_DEEP, PALETTE.OAK_MID, PALETTE.OAK_DARK);

  // Towering Stone-and-Timber Windmill (centered at X = -4.0, Z = -4.75)
  b.octagonPrismM(-4.0, -4.75, 0.0, 3.5, 3.25, PALETTE.STONE_MID);
  b.carveM(-4.75, 0.0, -2.5, -3.25, 2.25, -1.25);
  // Walkable Windmill Gallery Deck at exact local Y = +3.5m (world Y = 9.5m!)
  b.boxM(-8.0, 3.25, -8.75, 0.25, 3.5, -0.75, PALETTE.OAK_PLANK_A);
  for (const sx of [-7.75, -0.25]) {
    for (const sz of [-8.5, -1.25]) {
      b.boxM(sx, 0.0, sz, sx + 0.5, 3.25, sz + 0.5, PALETTE.OAK_DARK);
    }
  }
  b.boxM(-8.0, 3.5, -8.75, 0.25, 4.25, -8.5, PALETTE.OAK_DARK);
  b.boxM(-8.0, 3.5, -1.0, 0.25, 4.25, -0.75, PALETTE.OAK_DARK);
  b.boxM(-8.0, 3.5, -8.75, -7.75, 4.25, -0.75, PALETTE.OAK_DARK);
  b.boxM(0.0, 3.5, -8.75, 0.25, 4.25, -3.75, PALETTE.OAK_DARK);

  // Exterior Stone & Oak Stair (Y = 0.0m -> Y = +3.5m)
  b.stairsWithCurbs(0.25, -3.5, 5.25, -1.25, 0.0, 3.5, '-x', PALETTE.STONE_LIGHT, PALETTE.STONE_MID, PALETTE.OAK_DARK);

  // Upper Half-Timbered Octagonal Mill Tower & Stepped Dome Cap (Y: 3.5..10.25m)
  b.octagonPrismM(-4.0, -4.75, 3.5, 8.0, 2.5, PALETTE.PLASTER_CREAM);
  for (const [rx, rz] of [[-6.5, -4.75], [-1.5, -4.75], [-4.0, -7.25], [-4.0, -2.25]]) {
    b.boxM(rx - 0.25, 3.5, rz - 0.25, rx + 0.25, 8.0, rz + 0.25, PALETTE.OAK_DARK);
  }
  b.boxM(-4.75, 5.25, -2.5, -3.25, 6.5, -2.0, PALETTE.GLOW_AMBER_WINDOW, MAT_EMISSIVE);
  b.boxM(-1.75, 5.25, -5.5, -1.25, 6.5, -4.0, PALETTE.GLOW_AMBER_WINDOW, MAT_EMISSIVE);
  b.octagonPrismM(-4.0, -4.75, 8.0, 9.0, 2.5, PALETTE.OAK_MID);
  b.octagonPrismM(-4.0, -4.75, 9.0, 9.75, 2.0, PALETTE.SLATE_DARK);
  b.octagonPrismM(-4.0, -4.75, 9.75, 10.25, 1.25, PALETTE.SLATE_MID);
  b.boxM(-4.5, 8.0, -4.75, -3.5, 9.0, -1.25, PALETTE.OAK_DARK);

  // Jettied Half-Timbered Village Bakery & Homestead on East Courtyard (半开放首层面包房：拱形红砖烤窑与长木揉面台)
  b.boxM(4.5, 0.0, 0.5, 9.75, 0.75, 7.0, PALETTE.STONE_MID);
  b.halfTimberShell(4.5, 0.75, 0.5, 9.75, 3.0, 7.0, PALETTE.PLASTER_WARM, PALETTE.OAK_DARK);
  // Carve wide Semi-Open Bakery Front Opening facing the Well Courtyard (X = 4.25..5.25, Z = 2.0..5.75, Y = 0.0..2.5m)
  b.carveM(4.25, 0.0, 2.0, 5.25, 2.5, 5.75);
  b.boxM(4.5, -0.25, 1.0, 9.25, 0.0, 6.5, PALETTE.OAK_PLANK_B);
  // Arched Red-Brick Bread-Baking Kiln Oven along rear interior wall (X: 7.75..9.25, Z: 1.25..3.25) + glowing oven mouth!
  b.boxM(7.75, 0.0, 1.0, 9.25, 2.25, 3.25, PALETTE.TERRACOTTA_A);
  b.boxM(7.5, 0.5, 1.75, 8.0, 1.5, 2.75, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
  // Long Wooden Dough-Kneading & Loaf Counter Table visible directly from courtyard (X: 5.5..6.5, Z: 2.25..5.5)
  b.boxM(5.5, 0.0, 2.25, 6.5, 0.75, 5.5, PALETTE.OAK_MID);
  b.boxM(5.5, 0.75, 2.25, 6.5, 1.0, 5.5, PALETTE.OAK_PLANK_A);
  b.boxM(5.75, 1.0, 2.75, 6.25, 1.25, 3.5, PALETTE.THATCH_GOLD); // Fresh golden bread loaves
  b.boxM(5.75, 1.0, 4.25, 6.25, 1.25, 5.0, PALETTE.SAIL_CLOTH_A); // Flour dough & sack

  // Jettied Cantilevered Half-Timbered Upper Loft (Y: 3.0..4.75m, overhanging +0.25m on all sides with oak corbels)
  b.boxM(4.25, 2.75, 0.25, 10.0, 3.0, 7.25, PALETTE.OAK_DARK);
  b.halfTimberShell(4.25, 3.0, 0.25, 10.0, 4.75, 7.25, PALETTE.PLASTER_CREAM, PALETTE.OAK_DARK);
  b.glowingWindowX(4.25, 3.25, 3.75, 1.75, 1.0, PALETTE.GLOW_AMBER_WINDOW);
  b.glowingWindowZ(7.25, 1.25, 7.0, 1.75, 1.25, PALETTE.GLOW_AMBER_WINDOW);
  b.windowFlowerboxZ(7.25, 1.25, 7.0, 1, 1.5);
  b.orielBayWindowZ(7.25, 3.25, 7.25, 1, PALETTE.THATCH_DEEP, PALETTE.OAK_DARK, PALETTE.GLOW_AMBER_WINDOW);
  b.bluestoneFrontStoopZ(7.25, 7.0, 0.25, 1, 1.75, PALETTE.SLATE_MID, PALETTE.STONE_QUOIN);
  b.monsterCulinaryCauldronStall(3.0, 0.0, 5.75);
  // V19 Attached Side Lean-To Firewood & Water-Cistern Shed beside Goldensheaf Farmhouse (X: 5.5..8.75, Z: -1.25..0.5)
  b.leanToFirewoodShed(5.5, 0.0, -1.25, 8.75, 0.5, 2.25, 1.5, '+x', PALETTE.THATCH_STRAW_A, PALETTE.THATCH_STRAW_B, PALETTE.OAK_DARK);
  b.pitchedRoof(4.25, 4.75, 0.25, 10.0, 7.25, 2.5, 'z', PALETTE.THATCH_GOLD, PALETTE.THATCH_DEEP, PALETTE.PLASTER_CREAM, PALETTE.OAK_MID);
  b.steppedBargeboardGable(4.25, 0.25, 10.0, 7.25, 4.75, 2.5, 'z', PALETTE.STONE_QUOIN, PALETTE.OAK_DARK);
  b.dormerZ(7.25, 5.25, 7.5, 1, PALETTE.THATCH_DEEP, PALETTE.PLASTER_CREAM, PALETTE.GLOW_AMBER_WINDOW);
  b.twinFlueStoneChimney(8.0, 0.75, 1.0, 8.0, PALETTE.TERRACOTTA_B, PALETTE.STONE_QUOIN, PALETTE.TERRACOTTA_A);
  b.wroughtIronSignBracketZ(4.25, 2.5, 1.5, -1, PALETTE.THATCH_GOLD, PALETTE.BRASS_GOLD);
  b.lantern(4.25, 2.25, 6.0, PALETTE.GLOW_LANTERN);

  // Terraced Dry-Stone Wheat & Pumpkin Plots
  b.boxM(-9.75, 0.0, 2.5, -2.5, 0.75, 9.5, PALETTE.STONE_LIGHT);
  b.boxM(-9.25, 0.5, 3.0, -3.0, 0.75, 9.0, PALETTE.SOIL_DARK);
  b.stairsWithCurbs(-2.5, 5.0, -1.0, 7.0, 0.0, 0.75, '-x', PALETTE.STONE_QUOIN, PALETTE.STONE_MID, null);
  for (let z = 3.5; z <= 8.25; z += 1.25) {
    b.boxM(-9.0, 0.75, z, -3.75, 1.5, z + 0.5, PALETTE.WHEAT_STEM);
    b.boxM(-9.0, 1.5, z, -3.75, 1.75, z + 0.5, PALETTE.WHEAT_GOLD);
  }

  b.boxM(5.5, 0.0, -8.75, 9.75, 0.5, -8.5, PALETTE.STONE_LIGHT);
  b.boxM(9.5, 0.0, -8.75, 9.75, 0.5, -1.5, PALETTE.STONE_LIGHT);
  b.boxM(5.75, -0.25, -8.5, 9.5, 0.0, -2.0, PALETTE.SOIL_DARK);
  for (const [px, pz] of [[6.75, -7.5], [8.5, -7.25], [7.0, -5.25], [8.75, -5.0], [6.75, -3.25], [8.5, -3.0]]) {
    b.boxM(px - 0.375, 0.0, pz - 0.375, px + 0.375, 0.5, pz + 0.375, PALETTE.PUMPKIN_ORANGE);
    b.boxM(px - 0.125, 0.5, pz - 0.125, px + 0.125, 0.75, pz + 0.125, PALETTE.TURF_MOSS);
  }
}

function createGoldensheafHamlet() {
  const localFloors = [
    { minX: -4.25, maxX: 4.5, minZ: -2.5, maxZ: 7.0, y: 0.0, label: '石井庭院广场 (Stone Well Courtyard Y=6.0m)' },
    { minX: 4.5, maxX: 9.75, minZ: 0.5, maxZ: 7.0, y: 0.0, label: '茅顶农舍室内 (Thatched Farmhouse Cottage Y=6.0m)' },
    { minX: 5.5, maxX: 9.75, minZ: -8.75, maxZ: -1.5, y: 0.0, label: '干砌石墙南瓜田垄 (Dry-Stone Pumpkin Plot Y=6.0m)' },
    { minX: -9.75, maxX: -2.5, minZ: 2.5, maxZ: 9.5, y: 0.75, label: '高阶金麦梯田 (Terraced Golden Wheat Plot Y=6.75m)' },
    { minX: -8.0, maxX: 0.25, minZ: -8.75, maxZ: -0.75, y: 3.5, label: '风车木廊观景台 (Windmill Timber Deck Y=9.5m)' },
  ];

  const localStairs = [
    {
      id: 'stair_goldensheaf_wheat_terrace',
      type: 'stone_stair',
      label: '麦田干砌石阶 (Courtyard Y=6.0m -> Wheat Terrace Y=6.75m)',
      axis: 'x',
      minX: -2.5,
      maxX: -1.0,
      minZ: 5.0,
      maxZ: 7.0,
      bottomY: 0.0,
      topY: 0.75,
      bottomExit: { x: -0.75, y: 0.0, z: 6.0 },
      topExit: { x: -2.75, y: 0.75, z: 6.0 },
    },
    {
      id: 'stair_goldensheaf_windmill_deck',
      type: 'stone_stair',
      label: '风车外置石木长阶 (Courtyard Y=6.0m -> Windmill Deck Y=9.5m)',
      axis: 'x',
      minX: 0.25,
      maxX: 5.25,
      minZ: -3.5,
      maxZ: -1.25,
      bottomY: 0.0,
      topY: 3.5,
      bottomExit: { x: 5.5, y: 0.0, z: -2.35 },
      topExit: { x: 0.0, y: 3.5, z: -2.35 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_goldensheaf_hamlet',
    name: '风车麦浪农庄聚落',
    nameEn: 'Goldensheaf Windmill Hamlet',
    category: 'hamlet',
    factionId: 'wayfarer_guild',
    biomeKey: 'highland_meadow',
    icon: 'icon_sun',
    tags: ['hamlet', 'windmill', 'farmstead', 'animated_sails', 'group_a'],
    lore: '坐落于南境向阳缓坡上的丰饶农庄聚落，高耸的石木风车伸展着四叶亚麻帆翼迎风缓缓旋转，干砌石墙围拢着金黄麦田、南瓜菜畦与温煦的茅顶农舍。',
    worldPos: { ...GOLDENSHEAF_WORLD_POS },
    footprintRadius: 32,
    discoveredOnStart: true,
    floors: offsetFloors(GOLDENSHEAF_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(GOLDENSHEAF_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_miller_gideon',
        name: '老磨坊主吉迪恩',
        nameEn: 'Master Miller Gideon',
        role: 'merchant_food',
        raceId: 'human',
        worldPos: { x: GOLDENSHEAF_WORLD_POS.x - 1.5, y: 9.5, z: GOLDENSHEAF_WORLD_POS.z - 1.5 },
      },
      {
        id: 'npc_homesteader_clara',
        name: '农庄草药妇克拉拉',
        nameEn: 'Homesteader Clara',
        role: 'herbalist',
        raceId: 'halfling',
        worldPos: { x: GOLDENSHEAF_WORLD_POS.x + 2.5, y: 6.0, z: GOLDENSHEAF_WORLD_POS.z + 2.5 },
      },
    ],
    props: [
      { id: 'prop_goldensheaf_windmill', label: '四叶帆翼石木风车', localPos: { x: -4.0, y: 0.0, z: -4.75 } },
      { id: 'prop_goldensheaf_well', label: '农庄石砌辘轳水井', localPos: { x: 0.0, y: 0.0, z: 2.0 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -9.75, 10.5, 10.75, 10.25, { painter, worldPos });
      stampGoldensheafHamlet(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = GOLDENSHEAF_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -9.75, 10.5, 10.75, 10.25);
      stampGoldensheafHamlet(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_goldensheaf_hamlet';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);

      const sharedMats = resolveSharedMaterials(materials, meshGroup);
      const sailGroup = buildWindmillSailsGroup(sharedMats);
      meshGroup.add(sailGroup);

      meshGroup.userData.complexId = 'settlement_goldensheaf_hamlet';
      meshGroup.userData.animatedParts = [sailGroup];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * 4. settlement_starfall_observatory — 星陨观星高塔 (Starfall Arcane Observatory)
 *    worldPos: { x: 265, y: 11.5, z: -210 }
 *    Crag Portico Y = 11.5m | Mid Landing Y = 14.0m | Observatory Terrace Y = 16.5m
 *    Includes rotating gilded 3D Brass Armillary Astrolabe & glowing star-crystals!
 * ========================================================================== */

const STARFALL_WORLD_POS = Object.freeze({ x: 265, y: 11.5, z: -210 });

function buildArmillaryAstrolabeGroup(materials) {
  const outer = new LocalDioramaBuilder(-2.0, -2.0, -2.0, 2.0, 2.0, 2.0);
  // Crisp chamfered octagonal brass meridian & equatorial rings
  outer.octagonPrismM(0.0, 0.0, -0.25, 0.25, 1.75, PALETTE.BRONZE_TRIM, MAT_METAL);
  outer.carveM(-1.25, -0.25, -1.25, 1.25, 0.25, 1.25);
  // Vertical meridian brass ring
  outer.boxM(-1.75, -1.75, -0.25, 1.75, 1.75, 0.25, PALETTE.BRASS_GOLD, MAT_METAL);
  outer.carveM(-1.25, -1.25, -0.25, 1.25, 1.25, 0.25);
  outer.boxM(-0.125, -2.0, -0.125, 0.125, 2.0, 0.125, PALETTE.BRASS_GOLD, MAT_METAL);

  const outerGroup = outer.toMeshGroup(materials);
  outerGroup.name = 'starfall_armillary_astrolabe';
  outerGroup.position.set(0.0, 7.5, 0.0);
  outerGroup.userData.animatedSpin = {
    axis: 'y',
    speed: 0.65,
    tiltBaseX: 0.28,
    wobbleAmpZ: 0.14,
    wobbleSpeed: 0.9,
    phase: 0.0,
  };

  const inner = new LocalDioramaBuilder(-1.25, -1.25, -1.25, 1.25, 1.25, 1.25);
  inner.boxM(-0.25, -1.125, -1.125, 0.25, 1.125, 1.125, PALETTE.BRASS_GOLD, MAT_METAL);
  inner.carveM(-0.25, -0.75, -0.75, 0.25, 0.75, 0.75);
  inner.boxM(-0.375, -0.375, -0.375, 0.375, 0.375, 0.375, PALETTE.GLOW_STAR_GOLD, MAT_EMISSIVE);

  const innerGroup = inner.toMeshGroup(materials);
  innerGroup.name = 'starfall_astrolabe_ecliptic_core';
  innerGroup.userData.animatedSpin = {
    axis: 'x',
    speed: -1.05,
    phase: 0.4,
  };
  outerGroup.add(innerGroup);

  return { outerGroup, innerGroup };
}

function stampStarfallObservatory(b) {
  // -3.0m Zero-Floating Alpine Crag Battered Plinth & Celestial Alabaster Terrace
  b.octagonPrismM(0.0, 0.25, -3.0, 0.0, 9.0, PALETTE.GRANITE_DARK);
  b.deepPlinthSkirt(-8.25, -8.0, 8.25, 8.75, 0.0, PALETTE.GRANITE_DARK, PALETTE.ALABASTER_SHADE, PALETTE.ALABASTER_MAIN, PALETTE.ALABASTER_TRIM, PALETTE.SLATE_BLUE);

  // Multi-Tier Octagonal White-Stone Arcane Tower & Semi-Open Stained-Glass Scholar Library (Y: 0.0..5.0m)
  b.octagonPrismM(0.0, 0.0, 0.0, 2.5, 5.25, PALETTE.ALABASTER_MAIN);
  b.octagonPrismM(0.0, 0.0, 2.25, 2.5, 5.5, PALETTE.SLATE_BLUE);
  b.octagonPrismM(0.0, 0.0, 2.5, 5.0, 4.75, PALETTE.ALABASTER_TRIM);
  b.octagonPrismM(0.0, 0.0, 4.75, 5.0, 5.5, PALETTE.BRASS_GOLD, MAT_METAL);
  b.octagonPrismM(0.0, 0.0, 4.75, 5.0, 5.25, PALETTE.ALABASTER_TRIM);

  // Carve Semi-Open Scholar Library Rotunda Interior (半开放学者藏书阁：彩色玻璃花窗、木雕藏书架与诵读讲台)
  b.carveM(-3.25, 0.0, -3.25, 3.25, 2.15, 3.25);
  b.boxM(-3.25, -0.25, -3.25, 3.25, 0.0, 3.25, PALETTE.SLATE_BLUE);
  b.carveM(-1.5, 0.0, 3.0, 1.5, 2.0, 5.5);
  // Polychrome Stained-Glass Arched Portal Transom above open South entrance
  b.boxM(-1.75, 0.0, 5.0, -1.5, 2.5, 5.5, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(1.5, 0.0, 5.0, 1.75, 2.5, 5.5, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(-1.5, 2.0, 5.0, -0.5, 2.5, 5.25, PALETTE.GLOW_STAR_CYAN, MAT_EMISSIVE);
  b.boxM(-0.5, 2.0, 5.0, 0.5, 2.5, 5.25, PALETTE.GLOW_STAR_GOLD, MAT_EMISSIVE);
  b.boxM(0.5, 2.0, 5.0, 1.5, 2.5, 5.25, PALETTE.GLOW_STAR_VIOLET, MAT_EMISSIVE);
  // Carved Dark-Oak Multi-Tier Bookshelves & Slanted Scholar Reading Lectern visible right through portal!
  b.boxM(-2.75, 0.0, -3.25, 2.75, 2.0, -2.75, PALETTE.OAK_DARK);
  for (let bx = -2.25; bx <= 2.0; bx += 1.0) {
    b.boxM(bx, 0.5, -2.75, bx + 0.5, 1.0, -2.5, PALETTE.TERRACOTTA_A);
    b.boxM(bx, 1.25, -2.75, bx + 0.5, 1.75, -2.5, PALETTE.PATINA_COPPER);
  }
  b.boxM(-0.75, 0.0, -0.5, 0.75, 1.0, 0.25, PALETTE.OAK_MID); // Reading lectern
  b.boxM(-0.75, 1.0, -0.5, 0.75, 1.25, 0.25, PALETTE.SAIL_CLOTH_A); // Illuminated star-codex
  // Brass Astronomical Horologium Wall Dial on Upper South Facade (Y: 2.75..4.5m, Z: 4.75)
  b.boxM(-1.0, 2.75, 4.75, 1.0, 4.5, 5.0, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(-0.75, 3.0, 4.75, 0.75, 4.25, 5.0, PALETTE.SLATE_BLUE);

  b.glowingWindowZ(0.0, 0.75, -5.25, 1.5, 1.25, PALETTE.GLOW_STAR_CYAN, PALETTE.SLATE_BLUE);
  b.glowingWindowX(-5.25, 0.75, 0.0, 1.5, 1.25, PALETTE.GLOW_STAR_CYAN, PALETTE.SLATE_BLUE);
  b.glowingWindowZ(0.0, 3.0, 4.75, 1.5, 1.25, PALETTE.GLOW_STAR_GOLD, PALETTE.SLATE_BLUE);
  b.glowingWindowX(-4.75, 3.0, 0.0, 1.5, 1.25, PALETTE.GLOW_STAR_CYAN, PALETTE.SLATE_BLUE);

  // Exterior Spiral/Wrap White-Stone Staircase climbing to Observatory Terrace (Y = +5.0m -> world 16.5m)
  b.stairsWithCurbs(5.5, -2.0, 8.0, 4.0, 0.0, 2.5, '-z', PALETTE.ALABASTER_TRIM, PALETTE.ALABASTER_MAIN, PALETTE.ALABASTER_SHADE);

  b.boxM(4.0, 0.0, -7.5, 8.0, 2.5, -2.0, PALETTE.ALABASTER_SHADE);
  b.boxM(4.0, 2.25, -7.5, 8.0, 2.5, -2.0, PALETTE.ALABASTER_TRIM);
  b.boxM(7.75, 2.5, -7.5, 8.0, 3.25, -2.0, PALETTE.SLATE_BLUE);
  b.boxM(4.0, 2.5, -7.5, 8.0, 3.25, -7.25, PALETTE.SLATE_BLUE);

  b.stairsWithCurbs(-2.0, -7.5, 4.0, -5.0, 2.5, 5.0, '-x', PALETTE.ALABASTER_TRIM, PALETTE.ALABASTER_MAIN, PALETTE.ALABASTER_SHADE);
  b.boxM(-5.25, 2.5, -7.5, -2.0, 5.0, -4.5, PALETTE.ALABASTER_MAIN);

  // Open Summit Observatory Terrace at exact local Y = +5.0m (world Y = 16.5m!)
  b.boxM(-3.5, 4.75, -0.25, 3.5, 5.0, 0.25, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(-0.25, 4.75, -3.5, 0.25, 5.0, 3.5, PALETTE.BRASS_GOLD, MAT_METAL);

  b.octagonPrismM(0.0, 0.0, 5.0, 5.5, 1.0, PALETTE.SLATE_BLUE);
  b.boxM(-0.375, 5.25, -0.375, 0.375, 5.65, 0.375, PALETTE.BRASS_GOLD, MAT_METAL);

  b.boxM(-3.75, 5.0, 5.0, 3.75, 5.75, 5.25, PALETTE.ALABASTER_SHADE);
  b.boxM(5.0, 5.0, -3.75, 5.25, 5.75, 3.75, PALETTE.ALABASTER_SHADE);
  b.boxM(-5.25, 5.0, -2.5, -5.0, 5.75, 3.75, PALETTE.ALABASTER_SHADE);
  b.boxM(0.5, 5.0, -5.25, 3.75, 5.75, -5.0, PALETTE.ALABASTER_SHADE);

  const crystalPillars = [
    [-4.25, 5.0, 4.25, PALETTE.GLOW_STAR_CYAN],
    [4.25, 5.0, 4.25, PALETTE.GLOW_STAR_VIOLET],
    [4.25, 5.0, -4.25, PALETTE.GLOW_STAR_CYAN],
    [-4.25, 5.0, -4.25, PALETTE.GLOW_STAR_VIOLET],
  ];
  for (const [px, py, pz, glow] of crystalPillars) {
    b.boxM(px - 0.5, py, pz - 0.5, px + 0.5, py + 1.5, pz + 0.5, PALETTE.ALABASTER_MAIN);
    b.boxM(px - 0.5, py + 1.25, pz - 0.5, px + 0.5, py + 1.5, pz + 0.5, PALETTE.BRASS_GOLD, MAT_METAL);
    b.boxM(px - 0.375, py + 1.75, pz - 0.375, px + 0.375, py + 3.0, pz + 0.375, glow, MAT_EMISSIVE);
    b.boxM(px - 0.125, py + 3.0, pz - 0.125, px + 0.125, py + 3.5, pz + 0.125, glow, MAT_EMISSIVE);
  }

  for (const sx of [-4.25, 4.25]) {
    b.boxM(sx - 0.5, 0.0, 6.75, sx + 0.5, 1.25, 7.75, PALETTE.ALABASTER_SHADE);
    b.boxM(sx - 0.25, 1.25, 7.0, sx + 0.25, 2.5, 7.5, PALETTE.GLOW_STAR_CYAN, MAT_EMISSIVE);
  }
  b.isekaiWaystoneResonanceMonument(-6.5, 0.0, 6.75);
}

function createStarfallObservatory() {
  const localFloors = [
    { minX: -8.25, maxX: 8.25, minZ: -8.0, maxZ: 8.75, y: 0.0, label: '星陨孤峰基座与星图秘库 (Alpine Crag Portico & Archive Y=11.5m)' },
    { minX: 4.0, maxX: 8.0, minZ: -7.5, maxZ: -2.0, y: 2.5, label: '旋梯中层阅星露台 (Mid-Tower Spiral Landing Y=14.0m)' },
    { minX: -5.0, maxX: 5.0, minZ: -5.0, maxZ: 5.0, y: 5.0, label: '塔顶露天星盘观星台 (Open Observatory Terrace Y=16.5m)' },
    { minX: -5.25, maxX: -2.0, minZ: -7.5, maxZ: -4.5, y: 5.0, label: '观星台北侧登顶平台 (North Summit Landing Y=16.5m)' },
  ];

  const localStairs = [
    {
      id: 'stair_starfall_spiral_lower',
      type: 'spiral_stair',
      label: '白石旋梯下段 (Portico Y=11.5m -> Mid Landing Y=14.0m)',
      axis: 'z',
      minX: 5.5,
      maxX: 8.0,
      minZ: -2.0,
      maxZ: 4.0,
      bottomY: 0.0,
      topY: 2.5,
      bottomExit: { x: 6.75, y: 0.0, z: 4.25 },
      topExit: { x: 6.75, y: 2.5, z: -2.25 },
    },
    {
      id: 'stair_starfall_spiral_upper',
      type: 'spiral_stair',
      label: '白石旋梯上段 (Mid Landing Y=14.0m -> Observatory Y=16.5m)',
      axis: 'x',
      minX: -2.0,
      maxX: 4.0,
      minZ: -7.5,
      maxZ: -5.0,
      bottomY: 2.5,
      topY: 5.0,
      bottomExit: { x: 4.25, y: 2.5, z: -6.25 },
      topExit: { x: -2.25, y: 5.0, z: -6.25 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_starfall_observatory',
    name: '星陨观星高塔',
    nameEn: 'Starfall Arcane Observatory',
    category: 'sacred',
    factionId: 'starfall_conclave',
    biomeKey: 'alpine_pine_ridge',
    icon: 'icon_star',
    tags: ['sacred', 'observatory', 'arcane_tower', 'astrolabe', 'group_a'],
    lore: '矗立于东北霜松危崖之巅的多层八角白石奥术高塔，外置盘旋石阶直抵开阔的塔顶观星露台，鎏金黄铜浑天星盘在四枚悬浮星晶簇拥下昼夜自转。',
    worldPos: { ...STARFALL_WORLD_POS },
    footprintRadius: 30,
    discoveredOnStart: false,
    floors: offsetFloors(STARFALL_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(STARFALL_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_astromancer_caelith',
        name: '首席占星师凯莉丝',
        nameEn: 'Arch-Astromancer Caelith',
        role: 'archmage',
        raceId: 'high_elf',
        worldPos: { x: STARFALL_WORLD_POS.x + 2.25, y: 16.5, z: STARFALL_WORLD_POS.z + 2.0 },
      },
      {
        id: 'npc_scribe_orian',
        name: '星图抄写员奥里安',
        nameEn: 'Star-Scribe Orian',
        role: 'scholar',
        raceId: 'tiefling',
        worldPos: { x: STARFALL_WORLD_POS.x - 1.5, y: 11.5, z: STARFALL_WORLD_POS.z + 7.5 },
      },
    ],
    props: [
      { id: 'prop_starfall_astrolabe', label: '旋转鎏金黄铜浑天星盘', localPos: { x: 0.0, y: 7.5, z: 0.0 } },
      { id: 'prop_starfall_crystals', label: '四方星陨共鸣晶柱', localPos: { x: 0.0, y: 5.0, z: 0.0 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-9.25, -3.0, -8.75, 9.25, 9.0, 9.5, { painter, worldPos });
      stampStarfallObservatory(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = STARFALL_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-9.25, -3.0, -8.75, 9.25, 9.0, 9.5);
      stampStarfallObservatory(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_starfall_observatory';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);

      const sharedMats = resolveSharedMaterials(materials, meshGroup);
      const { outerGroup, innerGroup } = buildArmillaryAstrolabeGroup(sharedMats);
      meshGroup.add(outerGroup);

      meshGroup.userData.complexId = 'settlement_starfall_observatory';
      meshGroup.userData.animatedParts = [outerGroup, innerGroup];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * 5. settlement_emerald_grove — 翠环德鲁伊林间圣所 (Emerald Ring Druid Grove)
 *    worldPos: { x: 235, y: 6.5, z: 35 }
 *    Root-Arch Chamber Y = 6.5m | Canopy Platform Y = 10.5m | 7 Ogham Monoliths
 * ========================================================================== */

const EMERALD_GROVE_WORLD_POS = Object.freeze({ x: 235, y: 6.5, z: 35 });

function stampOghamMonolith(b, cx, cz, height = 3.25) {
  b.boxM(cx - 0.75, 0.0, cz - 0.5, cx + 0.75, height, cz + 0.5, PALETTE.STONE_MID);
  b.boxM(cx - 0.5, height, cz - 0.375, cx + 0.5, height + 0.5, cz + 0.375, PALETTE.TURF_MOSS);
  for (let ry = 0.75; ry <= height - 0.5; ry += 0.75) {
    b.boxM(cx - 0.375, ry, cz - 0.55, cx + 0.375, ry + 0.25, cz + 0.55, PALETTE.GLOW_DRUID_EMERALD, MAT_EMISSIVE);
  }
}

function stampEmeraldGrove(b) {
  // -3.0m Zero-Floating Mossy Travertine & Root-Bound Earth Plinth
  b.boxM(-10.25, -3.0, -10.25, 10.25, -1.5, 10.25, PALETTE.STONE_DARK);
  b.boxM(-10.0, -1.5, -10.0, 10.0, -0.25, 10.0, PALETTE.SOIL_DARK);
  b.boxM(-10.0, -0.25, -10.0, 10.0, 0.0, 10.0, PALETTE.TURF_MOSS);
  b.octagonPrismM(0.0, -0.75, -0.25, 0.0, 8.75, PALETTE.STONE_MID);
  b.octagonPrismM(0.0, -0.75, -0.25, 0.0, 7.25, PALETTE.TURF_MOSS);

  // Colossal Hollowed Elder-Oak Sanctuary (centered at X = 0.0, Z = -0.75)
  b.octagonPrismM(0.0, -0.75, 0.0, 4.0, 4.25, PALETTE.ELDER_BARK_A);
  b.octagonPrismM(0.0, -0.75, 4.0, 7.5, 3.25, PALETTE.ELDER_BARK_B);
  // Stepped MagicaVoxel buttress roots radiating outward
  for (const [rx, rz] of [[-4.75, -0.75], [4.75, -0.75], [0.0, -5.5], [0.0, 4.0]]) {
    b.boxM(rx - 0.75, 0.0, rz - 0.75, rx + 0.75, 1.5, rz + 0.75, PALETTE.ELDER_BARK_A);
  }

  // Carve Walkable Hollowed Root-Arch Heart Chamber at Y = 0.0m (world Y = 6.5m)
  b.octagonPrismM(0.0, -0.75, 0.0, 3.25, 2.75, 0);
  b.octagonPrismM(0.0, -0.75, -0.25, 0.0, 3.0, PALETTE.STONE_LIGHT);
  b.carveM(-1.5, 0.0, 1.0, 1.5, 2.75, 5.25); // South root-arch portal
  b.carveM(-5.25, 0.0, -2.0, -1.5, 2.5, 0.5); // West root-arch portal
  b.carveM(1.5, 0.0, -2.0, 5.25, 2.5, 0.5); // East root-arch portal
  b.boxM(-0.5, 0.0, -1.25, 0.5, 0.75, -0.25, PALETTE.STONE_QUOIN);
  b.boxM(-0.375, 0.75, -1.125, 0.375, 1.5, -0.375, PALETTE.GLOW_DRUID_EMERALD, MAT_EMISSIVE);

  // Winding Living-Wood Stair & Walkable Upper Canopy Wooden Platform at Y = +4.0m (world Y = 10.5m!)
  b.stairsWithCurbs(-6.5, -2.0, -4.5, 2.0, 0.0, 2.0, '-z', PALETTE.OAK_PLANK_A, PALETTE.ELDER_BARK_A, PALETTE.ELDER_BARK_B);
  b.boxM(-6.5, 1.5, -5.25, -3.5, 2.0, -2.0, PALETTE.OAK_PLANK_B);
  b.boxM(-6.25, 0.0, -5.0, -5.5, 1.5, -4.25, PALETTE.ELDER_BARK_A);
  b.boxM(-6.5, 2.0, -5.25, -6.25, 2.75, -2.0, PALETTE.OAK_DARK);

  b.stairsWithCurbs(-3.5, -6.0, 0.5, -4.0, 2.0, 4.0, '+x', PALETTE.OAK_PLANK_A, PALETTE.ELDER_BARK_A, PALETTE.ELDER_BARK_B);

  b.boxM(-5.25, 3.75, -6.25, 6.0, 4.0, 4.25, PALETTE.OAK_PLANK_A);
  b.octagonPrismM(0.0, -0.75, 4.0, 7.75, 2.0, PALETTE.ELDER_BARK_A);
  for (const [bx, bz] of [[-4.75, 3.5], [5.25, 3.5], [5.25, -5.5], [-4.75, -5.5]]) {
    b.boxM(bx, 0.0, bz, bx + 0.5, 3.75, bz + 0.5, PALETTE.ELDER_BARK_A);
  }
  b.boxM(-5.25, 4.0, 4.0, 6.0, 4.75, 4.25, PALETTE.OAK_DARK);
  b.boxM(5.75, 4.0, -6.25, 6.0, 4.75, 4.25, PALETTE.OAK_DARK);
  b.boxM(-5.25, 4.0, -3.75, -5.0, 4.75, 4.25, PALETTE.OAK_DARK);
  b.boxM(0.75, 4.0, -6.25, 6.0, 4.75, -6.0, PALETTE.OAK_DARK);

  // Layered Style-2 Stepped Canopy Foliage Tiers
  b.boxM(-6.25, 7.25, -6.75, 6.25, 8.5, 5.0, PALETTE.ELDER_LEAF_A);
  b.boxM(-7.0, 7.75, -5.5, 7.0, 9.0, 3.75, PALETTE.ELDER_LEAF_B);
  b.boxM(-5.0, 9.0, -5.25, 5.0, 10.0, 3.5, PALETTE.ELDER_LEAF_A);
  b.boxM(-3.0, 10.0, -3.5, 3.0, 10.75, 1.5, PALETTE.ELDER_LEAF_GOLD);

  b.lantern(-3.5, 6.25, 2.5, PALETTE.GLOW_DRUID_EMERALD);
  b.lantern(3.75, 6.25, 2.0, PALETTE.GLOW_DRUID_EMERALD);
  b.lantern(3.5, 6.25, -3.75, PALETTE.GLOW_DRUID_EMERALD);

  // Ring of 7 Mossy Ogham Rune Monoliths
  const ringRadius = 8.25;
  for (let k = 0; k < 7; k++) {
    const theta = (k / 7) * Math.PI * 2 + 0.22;
    const mx = Math.round(Math.cos(theta) * ringRadius * 2) / 2;
    const mz = Math.round((-0.5 + Math.sin(theta) * ringRadius) * 2) / 2;
    stampOghamMonolith(b, mx, mz, 3.0 + (k % 2) * 0.5);
  }

  // Herbalist Moon-Pool & Semi-Open Alchemy Herb-Drying Porch Pavilion (半开放炼金草药铺：悬挂晾晒草药廊檐与药剂柜台)
  b.octagonPrismM(5.5, 6.25, -0.25, 0.35, 2.25, PALETTE.STONE_LIGHT);
  b.octagonPrismM(5.5, 6.25, -0.15, 0.15, 1.75, PALETTE.GLOW_MOON_POOL, MAT_EMISSIVE);
  b.boxM(7.5, -0.25, 4.5, 9.75, 0.0, 8.75, PALETTE.COBBLE_A);
  for (const pz of [4.75, 8.5]) {
    b.boxM(7.5, 0.0, pz, 7.75, 2.75, pz + 0.25, PALETTE.OAK_DARK);
    b.boxM(9.5, 0.0, pz, 9.75, 2.75, pz + 0.25, PALETTE.OAK_DARK);
  }
  b.boxM(7.25, 2.75, 4.5, 9.75, 3.0, 8.75, PALETTE.OAK_MID);
  // Hanging drying herb bundles suspended under open porch rafters
  b.boxM(7.5, 2.0, 5.25, 7.75, 2.75, 5.75, PALETTE.HERB_SAGE);
  b.boxM(7.5, 2.0, 6.5, 7.75, 2.75, 7.0, PALETTE.FLOWER_MADDER);
  b.boxM(7.5, 2.0, 7.5, 7.75, 2.75, 8.0, PALETTE.FLOWER_OCHRE);
  // Open-air stone & oak alchemy potion counter with brass alembic & glowing emerald phials
  b.boxM(8.25, 0.0, 5.25, 9.25, 0.75, 8.0, PALETTE.OAK_DARK);
  b.boxM(8.25, 0.75, 5.25, 9.25, 1.0, 8.0, PALETTE.OAK_PLANK_A);
  b.boxM(8.5, 1.0, 5.75, 8.75, 1.5, 6.0, PALETTE.BRASS_GOLD, MAT_METAL);
  b.boxM(8.5, 1.0, 6.75, 8.75, 1.25, 7.0, PALETTE.GLOW_DRUID_EMERALD, MAT_EMISSIVE);
  b.boxM(8.5, 1.0, 7.5, 8.75, 1.25, 7.75, PALETTE.GLOW_LANTERN, MAT_EMISSIVE);
}

function createEmeraldGrove() {
  const localFloors = [
    { minX: -10.0, maxX: 10.0, minZ: -10.0, maxZ: 10.0, y: 0.0, label: '翠环林间圣地与欧甘石环 (Ogham Ring & Moon-Pool Glade Y=6.5m)' },
    { minX: -2.75, maxX: 2.75, minZ: -3.5, maxZ: 1.75, y: 0.0, label: '古橡树洞根拱圣殿 (Elder-Oak Root-Arch Chamber Y=6.5m)' },
    { minX: -6.5, maxX: -3.5, minZ: -5.25, maxZ: -2.0, y: 2.0, label: '古橡中层枝干平台 (Mid-Trunk Bough Landing Y=8.5m)' },
    { minX: 0.5, maxX: 6.0, minZ: -6.25, maxZ: 4.25, y: 4.0, label: '树冠东翼木构平台 (East Upper Canopy Platform Y=10.5m)' },
    { minX: -5.25, maxX: 6.0, minZ: 1.25, maxZ: 4.25, y: 4.0, label: '树冠南翼观林长廊 (South Upper Canopy Platform Y=10.5m)' },
    { minX: -5.25, maxX: -2.0, minZ: -3.75, maxZ: 4.25, y: 4.0, label: '树冠西翼木构平台 (West Upper Canopy Platform Y=10.5m)' },
  ];

  const localStairs = [
    {
      id: 'stair_emerald_root_to_bough',
      type: 'wood_stair',
      label: '古橡树根雕木阶下段 (Glade Y=6.5m -> Mid-Bough Y=8.5m)',
      axis: 'z',
      minX: -6.5,
      maxX: -4.5,
      minZ: -2.0,
      maxZ: 2.0,
      bottomY: 0.0,
      topY: 2.0,
      bottomExit: { x: -5.5, y: 0.0, z: 2.25 },
      topExit: { x: -5.5, y: 2.0, z: -2.25 },
    },
    {
      id: 'stair_emerald_bough_to_canopy',
      type: 'wood_stair',
      label: '古橡树冠雕木阶上段 (Mid-Bough Y=8.5m -> Canopy Platform Y=10.5m)',
      axis: 'x',
      minX: -3.5,
      maxX: 0.5,
      minZ: -6.0,
      maxZ: -4.0,
      bottomY: 2.0,
      topY: 4.0,
      bottomExit: { x: -3.75, y: 2.0, z: -5.0 },
      topExit: { x: 0.75, y: 4.0, z: -5.0 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_emerald_grove',
    name: '翠环德鲁伊林间圣所',
    nameEn: 'Emerald Ring Druid Grove',
    category: 'sacred',
    factionId: 'emerald_circle',
    biomeKey: 'autumn_oak_wood',
    icon: 'icon_leaf',
    tags: ['sacred', 'druid_grove', 'elder_oak', 'ogham_monoliths', 'group_a'],
    lore: '深藏于东境苍翠古林腹地的德鲁伊圣所，中空的千年长者古橡在盘根拱门下庇护着翡翠心种祭坛，七座镌刻发光欧甘符文的苔石巨碑环拱着澄澈月泉。',
    worldPos: { ...EMERALD_GROVE_WORLD_POS },
    footprintRadius: 32,
    discoveredOnStart: false,
    floors: offsetFloors(EMERALD_GROVE_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(EMERALD_GROVE_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_archdruid_sylvara',
        name: '大德鲁伊希尔瓦拉',
        nameEn: 'Archdruid Sylvara',
        role: 'faction_leader',
        raceId: 'wood_elf',
        worldPos: { x: EMERALD_GROVE_WORLD_POS.x + 3.0, y: 10.5, z: EMERALD_GROVE_WORLD_POS.z + 2.5 },
      },
      {
        id: 'npc_keeper_faelan',
        name: '月泉守林人费兰',
        nameEn: 'Moon-Pool Keeper Faelan',
        role: 'apothecary',
        raceId: 'firbolg',
        worldPos: { x: EMERALD_GROVE_WORLD_POS.x + 3.0, y: 6.5, z: EMERALD_GROVE_WORLD_POS.z + 5.25 },
      },
    ],
    props: [
      { id: 'prop_emerald_elder_oak', label: '千年空心长者古橡', localPos: { x: 0.0, y: 0.0, z: -0.75 } },
      { id: 'prop_emerald_moon_pool', label: '草药师新月圣泉', localPos: { x: 5.5, y: 0.0, z: 6.25 } },
      { id: 'prop_emerald_ogham_ring', label: '七曜欧甘符文立石环', localPos: { x: 0.0, y: 0.0, z: -0.5 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -10.5, 10.5, 11.0, 10.5, { painter, worldPos });
      stampEmeraldGrove(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = EMERALD_GROVE_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -10.5, 10.5, 11.0, 10.5);
      stampEmeraldGrove(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_emerald_grove';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);
      meshGroup.userData.complexId = 'settlement_emerald_grove';
      meshGroup.userData.animatedParts = [];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * 6. settlement_myconid_grotto — 幽暗天坑蕈人聚落 (Myconid Sunken Grotto)
 *    worldPos: { x: -75, y: 3.0, z: 235 }
 *    Sunken Terrace Y = 3.0m | Mid Ledge Y = 4.5m | Mushroom-Cap Bridges Y = 6.0m
 * ========================================================================== */

const MYCONID_GROTTO_WORLD_POS = Object.freeze({ x: -75, y: 3.0, z: 235 });

function stampWalkableGiantMushroom(b, cx, cz, yCapTop, radius, mainCol, rimCol, glowCol) {
  b.octagonPrismM(cx, cz, 0.0, yCapTop - 0.75, radius * 0.32, PALETTE.FUNGUS_STALK);
  b.octagonPrismM(cx, cz, yCapTop - 0.75, yCapTop - 0.5, radius * 0.75, PALETTE.FUNGUS_GILL);
  b.octagonPrismM(cx, cz, yCapTop - 0.5, yCapTop - 0.25, radius, rimCol);
  b.octagonPrismM(cx, cz, yCapTop - 0.25, yCapTop, radius * 0.95, mainCol);
  for (const [dx, dz] of [[-radius * 0.45, -radius * 0.35], [radius * 0.45, -radius * 0.35], [-radius * 0.35, radius * 0.45], [radius * 0.4, radius * 0.35]]) {
    const sx = Math.round((cx + dx) * 4) / 4;
    const sz = Math.round((cz + dz) * 4) / 4;
    b.boxM(sx - 0.375, yCapTop - 0.25, sz - 0.375, sx + 0.375, yCapTop, sz + 0.375, glowCol, MAT_EMISSIVE);
  }
}

function stampHighCanopyMushroom(b, cx, cz, yBase, yCrown, radius, mainCol, rimCol, glowCol) {
  b.octagonPrismM(cx, cz, yBase, yCrown - 1.25, radius * 0.26, PALETTE.FUNGUS_STALK);
  b.octagonPrismM(cx, cz, yCrown - 1.25, yCrown - 1.0, radius * 0.8, PALETTE.FUNGUS_GILL);
  b.octagonPrismM(cx, cz, yCrown - 1.0, yCrown - 0.5, radius, rimCol);
  b.octagonPrismM(cx, cz, yCrown - 0.5, yCrown, radius * 0.72, mainCol);
  for (const [dx, dz] of [[-radius * 0.65, 0], [radius * 0.65, 0], [0, -radius * 0.65], [0, radius * 0.65]]) {
    const sx = Math.round((cx + dx) * 4) / 4;
    const sz = Math.round((cz + dz) * 4) / 4;
    b.boxM(sx - 0.25, yCrown - 1.75, sz - 0.25, sx + 0.25, yCrown - 1.0, sz + 0.25, glowCol, MAT_EMISSIVE);
  }
}

function stampSporeLanternPod(b, cx, yBase, cz, glowCol) {
  b.boxM(cx - 0.25, yBase, cz - 0.25, cx + 0.25, yBase + 0.5, cz + 0.25, PALETTE.FUNGUS_STALK);
  b.boxM(cx - 0.375, yBase + 0.5, cz - 0.375, cx + 0.375, yBase + 1.15, cz + 0.375, glowCol, MAT_EMISSIVE);
  b.boxM(cx - 0.5, yBase + 1.15, cz - 0.5, cx + 0.5, yBase + 1.4, cz + 0.5, PALETTE.CAP_VIOLET_MAIN);
}

function stampMyconidGrotto(b) {
  // -3.0m Zero-Floating Sunken Karst Basalt Plinth & Polychrome Slate-Granite Basin Terrace
  b.boxM(-10.25, -3.0, -10.25, 10.25, 0.0, 9.0, PALETTE.GRANITE_DARK);
  b.deepPlinthSkirt(-8.75, -8.0, 8.75, 8.75, 0.0, PALETTE.GRANITE_DARK, PALETTE.GRANITE_MID, PALETTE.GRANITE_MID, PALETTE.SLATE_DARK, PALETTE.GRANITE_LIGHT);
  // Semi-open Underdark Spore-Alchemy Counter under East Grotto Shelf (X: +5.25..+8.25, Z: +5.5..+8.25)
  b.boxM(5.5, 0.0, 7.25, 8.25, 0.75, 8.0, PALETTE.GRANITE_LIGHT);
  b.boxM(5.5, 0.75, 7.25, 8.25, 1.0, 8.0, PALETTE.OAK_PLANK_B);
  b.boxM(6.0, 1.0, 7.5, 6.25, 1.5, 7.75, PALETTE.COPPER_FORGE, MAT_METAL);
  b.boxM(6.75, 1.0, 7.5, 7.0, 1.35, 7.75, PALETTE.GLOW_SPORE_TEAL, MAT_EMISSIVE);
  b.boxM(7.5, 1.0, 7.5, 7.75, 1.35, 7.75, PALETTE.GLOW_SPORE_AMBER, MAT_EMISSIVE);

  // Stepped sinkhole rock walls framing North, West & East grotto rim
  b.boxM(-10.0, 0.0, -10.25, 10.0, 4.25, -8.0, PALETTE.GRANITE_MID);
  b.boxM(-10.0, 0.0, -10.25, -8.75, 3.5, 5.5, PALETTE.GRANITE_DARK);
  b.boxM(8.75, 0.0, -10.25, 10.0, 3.5, 5.5, PALETTE.GRANITE_DARK);

  // Glowing Spore-Circle Council Hearth in Center Basin (X = 0.0, Z = 4.0, Y = 0.0m)
  b.octagonPrismM(0.0, 4.0, -0.25, 0.15, 2.25, PALETTE.CAP_VIOLET_MAIN);
  b.octagonPrismM(0.0, 4.0, -0.1, 0.2, 1.25, PALETTE.GLOW_SPORE_TEAL, MAT_EMISSIVE);

  // Stepped Mid-Terrace Ledge (Y = +1.5m) & Ramp to Walkable Mushroom-Cap Bridges (Y = +3.0m -> world 6.0m!)
  b.stairsWithCurbs(-6.25, 5.0, -3.25, 7.25, 0.0, 1.5, '-x', PALETTE.GRANITE_LIGHT, PALETTE.GRANITE_MID, PALETTE.CAP_AMBER_MAIN);
  b.boxM(-8.75, 0.0, 2.0, -6.25, 1.5, 7.5, PALETTE.GRANITE_MID);
  b.boxM(-8.75, 1.25, 2.0, -6.0, 1.5, 7.5, PALETTE.CAP_AMBER_RIM);
  b.stairsWithCurbs(-8.25, -0.5, -6.25, 2.0, 1.5, 3.0, '-z', PALETTE.FUNGUS_STALK, PALETTE.CAP_AMBER_MAIN, null);

  // Walkable Giant Teal & Violet Shelf-Mushroom Caps + Woven Fungal Bridge at exact local Y = +3.0m (world Y = 6.0m!)
  stampWalkableGiantMushroom(b, -4.75, -3.0, 3.0, 3.5, PALETTE.CAP_TEAL_MAIN, PALETTE.CAP_TEAL_RIM, PALETTE.GLOW_SPORE_TEAL);
  stampWalkableGiantMushroom(b, 4.75, -3.0, 3.0, 3.5, PALETTE.CAP_VIOLET_MAIN, PALETTE.CAP_VIOLET_RIM, PALETTE.GLOW_SPORE_VIOLET);

  b.boxM(-2.0, 2.75, -4.25, 2.0, 3.0, -1.75, PALETTE.FUNGUS_STALK);
  for (let x = -1.75; x <= 1.5; x += 0.75) {
    b.boxM(x, 2.75, -4.25, x + 0.35, 3.0, -1.75, PALETTE.OAK_PLANK_A);
  }
  b.boxM(-1.75, 3.0, -4.25, 1.75, 3.5, -4.0, PALETTE.CAP_TEAL_RIM);
  b.boxM(-1.75, 3.0, -2.0, 1.75, 3.5, -1.75, PALETTE.CAP_VIOLET_RIM);
  b.boxM(-0.375, 3.5, -4.25, 0.375, 3.75, -4.0, PALETTE.GLOW_SPORE_AMBER, MAT_EMISSIVE);
  b.boxM(-0.375, 3.5, -2.0, 0.375, 3.75, -1.75, PALETTE.GLOW_SPORE_AMBER, MAT_EMISSIVE);

  // Towering Upper Umbrella Shelf-Mushrooms sheltering the grotto
  stampHighCanopyMushroom(b, 0.0, -6.75, 3.0, 9.0, 3.75, PALETTE.CAP_VIOLET_MAIN, PALETTE.CAP_VIOLET_RIM, PALETTE.GLOW_SPORE_VIOLET);
  stampHighCanopyMushroom(b, 6.5, 3.5, 0.0, 8.0, 3.0, PALETTE.CAP_AMBER_MAIN, PALETTE.CAP_AMBER_RIM, PALETTE.GLOW_SPORE_AMBER);
  stampHighCanopyMushroom(b, -7.5, -6.75, 3.5, 8.25, 2.5, PALETTE.CAP_TEAL_MAIN, PALETTE.CAP_TEAL_RIM, PALETTE.GLOW_SPORE_TEAL);

  // Luminescent Spore Lantern Pods
  stampSporeLanternPod(b, -3.0, 0.0, 2.75, PALETTE.GLOW_SPORE_TEAL);
  stampSporeLanternPod(b, 3.0, 0.0, 2.75, PALETTE.GLOW_SPORE_VIOLET);
  stampSporeLanternPod(b, 4.25, 0.0, 6.75, PALETTE.GLOW_SPORE_AMBER);
  stampSporeLanternPod(b, -5.0, 3.0, -5.25, PALETTE.GLOW_SPORE_TEAL);
  stampSporeLanternPod(b, 5.0, 3.0, -5.25, PALETTE.GLOW_SPORE_VIOLET);
}

function createMyconidGrotto() {
  const localFloors = [
    { minX: -8.75, maxX: 8.75, minZ: -8.0, maxZ: 8.75, y: 0.0, label: '天坑沉降孢子庭院 (Sunken Spore Basin Terrace Y=3.0m)' },
    { minX: -8.75, maxX: -6.0, minZ: 2.0, maxZ: 7.5, y: 1.5, label: '琥珀层菌中阶岩台 (Mid-Sinkhole Shelf Ledge Y=4.5m)' },
    { minX: -8.0, maxX: -1.5, minZ: -6.25, maxZ: 0.25, y: 3.0, label: '西侧巨型青碧菌盖平台 (West Giant Teal Mushroom Cap Y=6.0m)' },
    { minX: 1.5, maxX: 8.0, minZ: -6.25, maxZ: 0.25, y: 3.0, label: '东侧巨型紫晶菌盖平台 (East Giant Violet Mushroom Cap Y=6.0m)' },
    { minX: -2.0, maxX: 2.0, minZ: -4.25, maxZ: -1.75, y: 3.0, label: '菌丝编织跨盖栈桥 (Mushroom-Cap Suspension Bridge Y=6.0m)' },
  ];

  const localStairs = [
    {
      id: 'stair_myconid_basin_to_mid',
      type: 'stone_stair',
      label: '天坑石灰华阶梯下段 (Basin Y=3.0m -> Mid Ledge Y=4.5m)',
      axis: 'x',
      minX: -6.25,
      maxX: -3.25,
      minZ: 5.0,
      maxZ: 7.25,
      bottomY: 0.0,
      topY: 1.5,
      bottomExit: { x: -3.0, y: 0.0, z: 6.1 },
      topExit: { x: -6.5, y: 1.5, z: 6.1 },
    },
    {
      id: 'stair_myconid_mid_to_cap',
      type: 'fungal_stair',
      label: '菌根盘旋阶梯上段 (Mid Ledge Y=4.5m -> Mushroom-Cap Bridge Y=6.0m)',
      axis: 'z',
      minX: -8.25,
      maxX: -6.25,
      minZ: -0.5,
      maxZ: 2.0,
      bottomY: 1.5,
      topY: 3.0,
      bottomExit: { x: -7.25, y: 1.5, z: 2.25 },
      topExit: { x: -7.25, y: 3.0, z: -0.75 },
    },
  ];

  return new ArchitecturalComplexBase({
    id: 'settlement_myconid_grotto',
    name: '幽暗天坑蕈人聚落',
    nameEn: 'Myconid Sunken Grotto',
    category: 'sacred',
    factionId: 'myconid_sovereignty',
    biomeKey: 'sunken_marsh_ruins',
    icon: 'icon_spore',
    tags: ['sacred', 'myconid', 'sunken_grotto', 'mushroom_bridges', 'group_a'],
    lore: '隐于南境塌陷岩溶天坑底部的幽暗蕈人聚落，青碧、紫晶与琥珀三色巨型层菌如穹伞般庇护着阶梯台地，菌丝栈桥将高处可通行的巨型菌盖连成空中回廊。',
    worldPos: { ...MYCONID_GROTTO_WORLD_POS },
    footprintRadius: 30,
    discoveredOnStart: false,
    floors: offsetFloors(MYCONID_GROTTO_WORLD_POS, localFloors),
    stairsAndLadders: offsetStairs(MYCONID_GROTTO_WORLD_POS, localStairs),
    npcs: [
      {
        id: 'npc_sovereign_bashaloma',
        name: '孢子君主巴萨洛玛',
        nameEn: 'Spore-Sovereign Bashaloma',
        role: 'faction_leader',
        raceId: 'myconid',
        worldPos: { x: MYCONID_GROTTO_WORLD_POS.x + 0.0, y: 6.0, z: MYCONID_GROTTO_WORLD_POS.z - 3.0 },
      },
      {
        id: 'npc_mycologist_lyra',
        name: '幽暗蕈学旅者莱拉',
        nameEn: 'Underdark Mycologist Lyra',
        role: 'alchemist',
        raceId: 'drow',
        worldPos: { x: MYCONID_GROTTO_WORLD_POS.x + 2.5, y: 3.0, z: MYCONID_GROTTO_WORLD_POS.z + 4.0 },
      },
    ],
    props: [
      { id: 'prop_myconid_cap_bridge', label: '青紫双盖菌丝悬桥', localPos: { x: 0.0, y: 3.0, z: -3.0 } },
      { id: 'prop_myconid_spore_hearth', label: '荧光孢子共鸣环', localPos: { x: 0.0, y: 0.0, z: 4.0 } },
    ],
    buildVoxelsFn: (painter, worldPos) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -10.5, 10.5, 9.25, 9.25, { painter, worldPos });
      stampMyconidGrotto(builder);
    },
    buildThreeGroupFn: (materials, _variantSeed, worldPos = MYCONID_GROTTO_WORLD_POS) => {
      const builder = new LocalDioramaBuilder(-10.5, -3.0, -10.5, 10.5, 9.25, 9.25);
      stampMyconidGrotto(builder);
      const meshGroup = builder.toMeshGroup(materials);
      meshGroup.name = 'settlement_myconid_grotto';
      meshGroup.position.set(worldPos.x, worldPos.y, worldPos.z);
      meshGroup.userData.complexId = 'settlement_myconid_grotto';
      meshGroup.userData.animatedParts = [];
      return meshGroup;
    },
  });
}

/* ============================================================================
 * Frame Animation Driver for Group A Settlements (Windmill Sails & Astrolabe)
 * ========================================================================== */

function collectAnimatedSpinTargets(rootGroup) {
  if (!rootGroup || typeof rootGroup !== 'object') return [];
  if (Array.isArray(rootGroup.userData?.animatedParts) && rootGroup.userData.animatedParts.length > 0) {
    return rootGroup.userData.animatedParts;
  }
  if (Array.isArray(rootGroup.userData?._cachedSpinTargets)) {
    return rootGroup.userData._cachedSpinTargets;
  }
  const found = [];
  if (typeof rootGroup.traverse === 'function') {
    rootGroup.traverse((node) => {
      if (node && node.userData && node.userData.animatedSpin) {
        found.push(node);
      }
    });
  }
  if (rootGroup.userData) {
    rootGroup.userData._cachedSpinTargets = found;
  }
  return found;
}

/**
 * Smoothly updates rotating sub-parts (Goldensheaf 4-blade Windmill Sails &
 * Starfall Gilded 3D Brass Armillary Astrolabe rings) each frame.
 */
export function updateSettlementGroupAnimations(group, dt = 0.016, elapsed = undefined) {
  if (!group) return;

  if (Array.isArray(group) || group instanceof Set) {
    for (const item of group) {
      updateSettlementGroupAnimations(item, dt, elapsed);
    }
    return;
  }

  const targets = collectAnimatedSpinTargets(group);
  const safeDt = typeof dt === 'number' && Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const hasElapsed = typeof elapsed === 'number' && Number.isFinite(elapsed);

  for (let i = 0; i < targets.length; i++) {
    const part = targets[i];
    const spin = part?.userData?.animatedSpin;
    if (!spin) continue;

    const speed = Number(spin.speed ?? 0.65);
    const phase = Number(spin.phase ?? 0.0);

    if (safeDt > 0) {
      spin.angle = (typeof spin.angle === 'number' ? spin.angle : phase) + speed * safeDt;
      spin.clock = (typeof spin.clock === 'number' ? spin.clock : 0) + safeDt;
    } else if (hasElapsed) {
      spin.angle = phase + speed * elapsed;
      spin.clock = elapsed;
    } else {
      spin.angle = (typeof spin.angle === 'number' ? spin.angle : phase) + speed * 0.016;
      spin.clock = (typeof spin.clock === 'number' ? spin.clock : 0) + 0.016;
    }

    const axis = spin.axis || 'z';
    if (axis === 'x') {
      part.rotation.x = spin.angle;
    } else if (axis === 'y') {
      part.rotation.y = spin.angle;
      if (typeof spin.tiltBaseX === 'number') {
        part.rotation.x = spin.tiltBaseX;
      }
      if (typeof spin.wobbleAmpZ === 'number') {
        const t = hasElapsed ? elapsed : spin.clock;
        part.rotation.z = Math.sin(t * (spin.wobbleSpeed || 0.9)) * spin.wobbleAmpZ;
      }
    } else {
      part.rotation.z = spin.angle;
    }
  }
}

/* ============================================================================
 * Group A Settlement Collection, JIT Warm-Up & Global Registry Registration
 * ========================================================================== */

/**
 * Pre-warm V8 JIT across LocalDioramaBuilder, buildGreedyVoxelGeometry, and DynamicMeshBuffers
 * so every live `buildStandaloneThreeGroup` call meshes consistently in ~10-25ms (< 50ms).
 */
(function primeSettlementMesherJIT() {
  let sharedWarmMats = null;
  for (let pass = 0; pass < 4; pass++) {
    const wb = new LocalDioramaBuilder(-6.25, -1.25, -6.75, 6.25, 6.25, 6.75);
    wb.cobbleTerrace(-5.5, -0.5, -5.5, 5.5, 0.0, 5.5);
    wb.halfTimberShell(-4.0, 0.0, -4.0, 4.0, 3.0, 4.0);
    wb.octagonPrismM(0.0, 0.0, 0.0, 4.0, 2.25, PALETTE.STONE_MID);
    wb.pitchedRoof(-4.0, 3.0, -4.0, 4.0, 4.0, 2.0, 'x');
    wb.stairsWithCurbs(-5.0, -2.0, -4.0, 2.0, 0.0, 2.0, '+z');
    wb.glowingWindowZ(0.0, 1.0, 4.0, 1.5, 1.0);
    wb.lantern(2.5, 1.0, 4.25);
    // Emit > 2100 quads on pass 0 to tier-up DynamicMeshBuffers._ensureCapacity
    if (pass === 0) {
      for (let x = -5.0; x <= 4.5; x += 0.5) {
        for (let z = -5.0; z <= 4.5; z += 0.5) {
          wb.boxM(x, 0.0, z, x + 0.25, 0.5, z + 0.25, PALETTE.STONE_QUOIN);
        }
      }
    }
    const wg = wb.toMeshGroup(sharedWarmMats);
    if (!sharedWarmMats) {
      sharedWarmMats = resolveSharedMaterials(null, wg);
    }
    wg.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
    });
  }
})();

/* ============================================================================
 * V19 R2-01: Compound Asymmetric Building Massing & 4-Tier Wealth/Decay Builder
 * Eliminates rectangular matchbox silhouettes across all 48 Building Archetypes
 * and renders authentic 4-tier socioeconomic & battle-scarred structural textures.
 * ========================================================================== */

function _clampLocal(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function _snapQ(v) {
  return Math.round(v * 4) / 4;
}

function _hashCell3(a, b, c) {
  let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export const COMPOUND_MASSING_TYPES = Object.freeze({
  L_WING: 'L_wing',
  T_JUNCTION: 'T_junction',
  JETTIED_UPPER: 'jettied_upper',
  LEAN_TO_SHED: 'lean_to_shed',
  COURTYARD_COMPOUND: 'courtyard_compound',
  TURRET_GABLE: 'turret_gable',
});

export const STRUCTURAL_CONDITION_GRADES = ARCHITECTURAL_CONDITION_GRADES;
export const STRUCTURAL_CONDITION_GRADE_LIST = ARCHITECTURAL_CONDITION_GRADE_ORDER;

/**
 * Deterministically resolves one of the 4 wealth & decay grades when options.conditionGrade
 * is not explicitly supplied, based on role character, settlement prosperity, and district ring.
 */
export function resolveBuildingConditionGrade(options = {}) {
  if (options && options.conditionGrade) {
    return normalizeArchitecturalConditionGrade(options.conditionGrade);
  }
  const roleId = String(options.buildingRole || options.roleId || '');
  if (roleId.includes('ruined') || roleId.includes('refugee')) {
    return ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN;
  }
  if (roleId.includes('shanty') || roleId.includes('peasant_hut')) {
    return ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY;
  }
  const pros = String(options.prosperityState || '').toLowerCase();
  if (pros === 'ruined') return ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN;
  if (pros === 'prosperous' && (options.districtRing === 0 || roleId.includes('noble') || roleId.includes('royal') || roleId.includes('guild'))) {
    return ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE;
  }
  const roll = deterministicRoll01(roleId + '::' + String(options.seed ?? 0), 19);
  if (pros === 'weathered') {
    return roll < 0.35
      ? ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY
      : ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER;
  }
  if (roll < 0.14) return ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY;
  if (roll < 0.24) return ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN;
  if (roll < 0.78) return ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER;
  return ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE;
}

function resolveGradePaletteBundle(spec, conditionGrade) {
  const grade = normalizeArchitecturalConditionGrade(conditionGrade);
  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY) {
    return {
      grade,
      plinthDark: PALETTE.STONE_DARK,
      plinthMid: PALETTE.SOIL_DARK,
      yardA: PALETTE.SOIL_DARK,
      yardB: PALETTE.RIVER_COBBLE_B,
      yardAccent: PALETTE.TURF_MOSS,
      wallMain: PALETTE.MUD_DAUB_OCHRE,
      wallAlt: PALETTE.MUD_PLASTER_STAIN,
      wallWainscot: PALETTE.RIVER_COBBLE_B,
      quoinCol: PALETTE.ROTTEN_TIMBER,
      timberCol: PALETTE.ROTTEN_TIMBER,
      bracketCol: PALETTE.ELDER_BARK_A,
      roofA: PALETTE.THATCH_STRAW_B,
      roofB: PALETTE.ROTTEN_TIMBER,
      roofPatch: PALETTE.MOSS_PATCH_DEEP,
      shedRoofA: PALETTE.ROTTEN_TIMBER,
      shedRoofB: PALETTE.THATCH_STRAW_B,
      windowCol: PALETTE.OILED_PAPER_YELLOW,
      windowEmissive: false,
      litChimney: false,
    };
  }

  if (grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN) {
    return {
      grade,
      plinthDark: PALETTE.GRANITE_DARK,
      plinthMid: PALETTE.SCORCHED_STONE,
      yardA: PALETTE.COBBLE_B,
      yardB: PALETTE.SCORCHED_STONE,
      yardAccent: PALETTE.CHARRED_RAFTER,
      wallMain: PALETTE.STONE_MID,
      wallAlt: PALETTE.SCORCHED_STONE,
      wallWainscot: PALETTE.GRANITE_DARK,
      quoinCol: PALETTE.STONE_DARK,
      timberCol: PALETTE.CHARRED_RAFTER,
      bracketCol: PALETTE.ROTTEN_TIMBER,
      roofA: PALETTE.SLATE_DARK,
      roofB: PALETTE.WEATHERED_CLAY_B,
      roofPatch: PALETTE.CHARRED_RAFTER,
      shedRoofA: PALETTE.BURLAP_TARP_A,
      shedRoofB: PALETTE.BURLAP_TARP_B,
      windowCol: PALETTE.CHARRED_RAFTER,
      windowEmissive: false,
      litChimney: false,
    };
  }

  if (grade === ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE) {
    const usePatina = spec.roofFamily === 'patina_copper_slate';
    const useTerra = spec.roofFamily === 'terracotta_slate_mix';
    return {
      grade,
      plinthDark: PALETTE.GRANITE_DARK,
      plinthMid: PALETTE.STONE_MID,
      yardA: PALETTE.COBBLE_A,
      yardB: PALETTE.STONE_LIGHT,
      yardAccent: PALETTE.ALABASTER_SHADE,
      wallMain: spec.wallFamily === 'alabaster_stone' ? PALETTE.ALABASTER_MAIN : PALETTE.PLASTER_CREAM,
      wallAlt: PALETTE.ALABASTER_SHADE,
      wallWainscot: PALETTE.STONE_LIGHT,
      quoinCol: PALETTE.STONE_QUOIN,
      timberCol: PALETTE.OAK_DARK,
      bracketCol: PALETTE.BRONZE_TRIM,
      roofA: usePatina ? PALETTE.PATINA_COPPER : useTerra ? PALETTE.WEATHERED_CLAY_A : PALETTE.SLATE_BLUE,
      roofB: usePatina ? PALETTE.SLATE_BLUE : useTerra ? PALETTE.WEATHERED_CLAY_B : PALETTE.SLATE_DARK,
      roofPatch: PALETTE.PATINA_COPPER,
      shedRoofA: PALETTE.SLATE_MID,
      shedRoofB: PALETTE.SLATE_DARK,
      windowCol: PALETTE.GLOW_AMBER_WINDOW,
      windowEmissive: true,
      litChimney: true,
    };
  }

  // WEATHERED_COMMONER (风霜寻常市井瓦房: 古陶褐瓦与风化板岩错色混铺 + 河卵石墙裙 + 水痕灰泥)
  const isThatch = spec.roofFamily === 'thatch_straw';
  return {
    grade: ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER,
    plinthDark: PALETTE.STONE_DARK,
    plinthMid: PALETTE.STONE_MID,
    yardA: PALETTE.COBBLE_A,
    yardB: PALETTE.COBBLE_B,
    yardAccent: PALETTE.RIVER_COBBLE_A,
    wallMain: PALETTE.PLASTER_WARM,
    wallAlt: PALETTE.PLASTER_DAMP_STREAK,
    wallWainscot: PALETTE.RIVER_COBBLE_A,
    quoinCol: PALETTE.STONE_MID,
    timberCol: PALETTE.OAK_DARK,
    bracketCol: PALETTE.OAK_MID,
    roofA: isThatch ? PALETTE.THATCH_STRAW_A : PALETTE.WEATHERED_CLAY_A,
    roofB: isThatch ? PALETTE.THATCH_STRAW_B : PALETTE.SLATE_MID,
    roofPatch: PALETTE.SLATE_DARK,
    shedRoofA: PALETTE.CEDAR_SHINGLE_A,
    shedRoofB: PALETTE.CEDAR_SHINGLE_B,
    windowCol: PALETTE.GLOW_AMBER_WINDOW,
    windowEmissive: true,
    litChimney: true,
  };
}

function stampGradeWallEnvelope(b, x0, y0, z0, x1, y1, z1, pal, seed = 0) {
  b.halfTimberShell(x0, y0, z0, x1, y1, z1, pal.wallMain, pal.timberCol);
  const grade = pal.grade;

  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY) {
    // Mottled mud-plaster peeling away to expose internal crisscross bamboo/wood wattle ribs
    for (let x = x0 + 0.5; x <= x1 - 1.0; x += 1.25) {
      for (let y = y0 + 0.5; y <= y1 - 0.75; y += 1.0) {
        const h = _hashCell3(Math.round(x * 4), Math.round(y * 4), seed);
        if ((h & 3) === 0) {
          b.boxM(x, y, z1 - 0.25, Math.min(x1 - 0.25, x + 0.75), Math.min(y1 - 0.25, y + 0.5), z1, PALETTE.WATTLE_LATH_BAMBOO);
          b.boxM(x + 0.25, y, z1 - 0.25, Math.min(x1 - 0.25, x + 0.5), Math.min(y1 - 0.25, y + 0.75), z1, PALETTE.MUD_PLASTER_STAIN);
        } else if ((h & 3) === 1) {
          b.boxM(x, y, z0, Math.min(x1 - 0.25, x + 0.75), Math.min(y1 - 0.25, y + 0.5), z0 + 0.25, PALETTE.WATTLE_LATH_BAMBOO);
        }
      }
    }
    // Lower damp mud splash & wet slippery green moss skirt along all 4 wall roots (墙根湿滑青苔泥渍)
    b.boxM(x0, y0, z0, x1, Math.min(y1, y0 + 0.5), z0 + 0.25, PALETTE.MUD_PLASTER_STAIN);
    b.boxM(x0, y0, z1 - 0.25, x1, Math.min(y1, y0 + 0.5), z1, PALETTE.MUD_PLASTER_STAIN);
    for (let mx = x0 + 0.25; mx <= x1 - 0.5; mx += 1.0) {
      const mossH = ((_hashCell3(Math.round(mx * 4), 5, seed) & 1) === 0) ? 0.5 : 0.25;
      b.boxM(mx, y0, z1 - 0.25, Math.min(x1, mx + 0.5), Math.min(y1, y0 + mossH), z1, PALETTE.MOSS_PATCH_DEEP);
      b.boxM(mx, y0, z0, Math.min(x1, mx + 0.5), Math.min(y1, y0 + 0.25), z0 + 0.25, PALETTE.TURF_MOSS);
    }
    for (let mz = z0 + 0.25; mz <= z1 - 0.5; mz += 1.0) {
      b.boxM(x0, y0, mz, x0 + 0.25, Math.min(y1, y0 + 0.25), Math.min(z1, mz + 0.5), PALETTE.MOSS_PATCH_DEEP);
      b.boxM(x1 - 0.25, y0, mz, x1, Math.min(y1, y0 + 0.25), Math.min(z1, mz + 0.5), PALETTE.MOSS_PATCH_DEEP);
    }
  } else if (grade === ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER) {
    // Irregular multi-tone river-cobble wainscot dado (不规则河卵石墙裙)
    const dadoH = Math.min(y1 - 0.5, y0 + 1.0);
    for (let x = x0; x <= x1 - 0.25; x += 0.5) {
      const bump = ((_hashCell3(Math.round(x * 4), 3, seed) & 1) === 0) ? 0.25 : 0.0;
      const col = ((_hashCell3(Math.round(x * 4), 7, seed) & 1) === 0) ? PALETTE.RIVER_COBBLE_A : PALETTE.RIVER_COBBLE_B;
      b.boxM(x, y0, z1 - 0.25, Math.min(x1, x + 0.5), Math.min(y1, dadoH + bump), z1, col);
      b.boxM(x, y0, z0, Math.min(x1, x + 0.5), Math.min(y1, dadoH), z0 + 0.25, col);
    }
    for (let z = z0; z <= z1 - 0.25; z += 0.5) {
      const col = ((_hashCell3(11, Math.round(z * 4), seed) & 1) === 0) ? PALETTE.RIVER_COBBLE_A : PALETTE.RIVER_COBBLE_B;
      b.boxM(x0, y0, z, x0 + 0.25, dadoH, Math.min(z1, z + 0.5), col);
      b.boxM(x1 - 0.25, y0, z, x1, dadoH, Math.min(z1, z + 0.5), col);
    }
    // Vertical rainwater stain streaks under upper eaves (雨水浸渍水痕灰泥)
    for (let x = x0 + 0.75; x <= x1 - 0.75; x += 1.5) {
      b.boxM(x, Math.max(y0 + 1.0, y1 - 1.25), z1 - 0.25, x + 0.25, y1 - 0.25, z1, PALETTE.PLASTER_DAMP_STREAK);
      b.boxM(x, Math.max(y0 + 1.0, y1 - 1.0), z0, x + 0.25, y1 - 0.25, z0 + 0.25, PALETTE.PLASTER_DAMP_STREAK);
    }
  } else if (grade === ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE) {
    // Dressed chamfered ashlar corner quoins & molded stone stringcourse belt (规整切角条石转角)
    for (let y = y0; y <= y1 - 0.5; y += 0.5) {
      const qSpan = (Math.round(y * 2) & 1) === 0 ? 0.75 : 0.5;
      for (const [cx, dirX] of [[x0, 1], [x1, -1]]) {
        const ax = dirX > 0 ? cx : cx - qSpan;
        const bx = dirX > 0 ? cx + qSpan : cx;
        b.boxM(ax, y, z0, bx, y + 0.25, z0 + 0.25, PALETTE.STONE_QUOIN);
        b.boxM(ax, y, z1 - 0.25, bx, y + 0.25, z1, PALETTE.STONE_QUOIN);
      }
      for (const [cz, dirZ] of [[z0, 1], [z1, -1]]) {
        const az = dirZ > 0 ? cz : cz - qSpan;
        const bz = dirZ > 0 ? cz + qSpan : cz;
        b.boxM(x0, y, az, x0 + 0.25, y + 0.25, bz, PALETTE.STONE_QUOIN);
        b.boxM(x1 - 0.25, y, az, x1, y + 0.25, bz, PALETTE.STONE_QUOIN);
      }
    }
    b.boxM(x0, y1 - 0.25, z0, x1, y1, z1, PALETTE.ALABASTER_SHADE);
    if (x1 - x0 > 1.5 && z1 - z0 > 1.5) {
      b.carveM(x0 + 0.5, y0, z0 + 0.5, x1 - 0.5, y1, z1 - 0.5);
    }
  } else {
    // BATTLE_SCARRED_RUIN: Scorched masonry base, soot streaks & damp mossy wall roots
    for (let x = x0 + 0.5; x <= x1 - 0.75; x += 1.25) {
      b.boxM(x, y0, z1 - 0.25, x + 0.5, Math.min(y1, y0 + 1.25), z1, PALETTE.SCORCHED_STONE);
      b.boxM(x, y0, z0, x + 0.5, Math.min(y1, y0 + 1.25), z0 + 0.25, PALETTE.SCORCHED_STONE);
      b.boxM(x, y0, z1 - 0.25, Math.min(x1, x + 0.5), Math.min(y1, y0 + 0.25), z1, PALETTE.MOSS_PATCH_DEEP);
    }
  }
}

function stampGradeWindowZ(b, cx, yBottom, zFace, dirZ, width, height, pal, seed = 0) {
  const hw = _snapQ(width * 0.5);
  const grade = pal.grade;
  const outZ0 = dirZ >= 0 ? zFace : zFace - 0.25;
  const outZ1 = dirZ >= 0 ? zFace + 0.25 : zFace;
  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY) {
    // Torn yellowed oiled-paper pane + criss-cross skewed weathered planks nailed over broken casement (钉着歪斜旧木板的破窗户)
    b.boxM(cx - hw - 0.25, yBottom - 0.25, zFace - 0.25, cx + hw + 0.25, yBottom + height + 0.25, zFace + 0.25, PALETTE.ROTTEN_TIMBER);
    b.boxM(cx - hw, yBottom, zFace - 0.25, cx + hw, yBottom + height, zFace + 0.25, PALETTE.OILED_PAPER_YELLOW);
    // Missing torn corner gap in oiled paper
    b.carveM(cx, yBottom + 0.25, zFace - 0.25, cx + hw, Math.min(yBottom + height, yBottom + 0.75), zFace + 0.25);
    // Skewed stepped planks nailed across window opening
    b.boxM(cx - hw - 0.25, yBottom + 0.25, outZ0, cx + 0.25, yBottom + 0.5, outZ1, PALETTE.OAK_PLANK_B);
    b.boxM(cx - 0.25, yBottom + 0.5, outZ0, cx + hw + 0.25, yBottom + 0.75, outZ1, PALETTE.OAK_PLANK_B);
    if (height >= 1.0) {
      const tiltLow = (seed & 1) === 0;
      b.boxM(cx - hw - 0.25, yBottom + height - (tiltLow ? 0.25 : 0.5), outZ0, cx + 0.25, yBottom + height - (tiltLow ? 0.0 : 0.25), outZ1, PALETTE.ROTTEN_TIMBER);
    }
    return;
  }
  if (grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN) {
    b.boxM(cx - hw - 0.25, yBottom - 0.25, zFace - 0.25, cx + hw + 0.25, yBottom + height, zFace + 0.25, PALETTE.SCORCHED_STONE);
    b.carveM(cx - hw, yBottom, zFace - 0.25, cx + hw, yBottom + height, zFace + 0.25);
    // Skewed charred barricade planks nailed across shattered window
    b.boxM(cx - hw - 0.25, yBottom + 0.25, zFace - 0.25, cx + 0.25, yBottom + 0.5, outZ1, PALETTE.CHARRED_RAFTER);
    b.boxM(cx - 0.25, yBottom + 0.5, zFace - 0.25, cx + hw + 0.25, yBottom + 0.75, outZ1, PALETTE.ROTTEN_TIMBER);
    return;
  }
  b.glowingWindowZ(cx, yBottom, zFace, width, height, pal.windowCol, pal.timberCol);
  if (grade === ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE) {
    b.windowFlowerboxZ(cx, yBottom, dirZ >= 0 ? zFace + 0.25 : zFace - 0.25, dirZ, width);
  }
}

function stampGradePitchedRoof(b, x0, yBase, z0, x1, z1, height, ridgeAxis, pal, overhangM = 0.25, seed = 0) {
  const steps = Math.max(2, Math.round(height * 4));
  const oh = _snapQ(overhangM);
  const grade = pal.grade;

  // Internal timber rafters so shanty holes & battle-ruin breaches reveal authentic 3D rafters underneath!
  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY || grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN) {
    const rafterCol = grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN ? PALETTE.CHARRED_RAFTER : PALETTE.OAK_DARK;
    if (ridgeAxis === 'x') {
      const midZ = _snapQ((z0 + z1) * 0.5);
      b.boxM(x0, yBase + steps * 0.25 - 0.5, midZ - 0.25, x1, yBase + steps * 0.25 - 0.25, midZ + 0.25, rafterCol);
      for (let rx = x0 + 0.5; rx <= x1 - 0.5; rx += 1.0) {
        for (let i = 0; i < steps - 1; i++) {
          const curHalf = Math.max(0.25, _snapQ(((z1 - z0) * 0.5) * (1 - i / steps)));
          const ly = yBase + i * 0.25;
          b.boxM(rx, ly, midZ - curHalf, rx + 0.25, ly + 0.25, midZ - curHalf + 0.25, rafterCol);
          b.boxM(rx, ly, midZ + curHalf - 0.25, rx + 0.25, ly + 0.25, midZ + curHalf, rafterCol);
        }
      }
    } else {
      const midX = _snapQ((x0 + x1) * 0.5);
      b.boxM(midX - 0.25, yBase + steps * 0.25 - 0.5, z0, midX + 0.25, yBase + steps * 0.25 - 0.25, z1, rafterCol);
      for (let rz = z0 + 0.5; rz <= z1 - 0.5; rz += 1.0) {
        for (let i = 0; i < steps - 1; i++) {
          const curHalf = Math.max(0.25, _snapQ(((x1 - x0) * 0.5) * (1 - i / steps)));
          const ly = yBase + i * 0.25;
          b.boxM(midX - curHalf, ly, rz, midX - curHalf + 0.25, ly + 0.25, rz + 0.25, rafterCol);
          b.boxM(midX + curHalf - 0.25, ly, rz, midX + curHalf, ly + 0.25, rz + 0.25, rafterCol);
        }
      }
    }
  }

  if (ridgeAxis === 'x') {
    const halfSpan = (z1 - z0) * 0.5 + oh;
    const midZ = (z0 + z1) * 0.5;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const curHalf = Math.max(0.25, _snapQ(halfSpan * (1 - t0)));
      const ly = yBase + i * 0.25;
      const col = (i >> 1) % 2 === 0 ? pal.roofA : pal.roofB;
      if (curHalf > 0.5) {
        b.boxM(x0, ly, midZ - curHalf + 0.25, x1, ly + 0.25, midZ + curHalf - 0.25, pal.wallMain);
        if (x1 - x0 > 1.5 && curHalf > 0.75) {
          b.carveM(x0 + 0.5, ly, midZ - curHalf + 0.75, x1 - 0.5, ly + 0.25, midZ + curHalf - 0.75);
        }
      }
      b.boxM(x0 - oh, ly, midZ - curHalf, x1 + oh, ly + 0.25, midZ - curHalf + 0.5, col);
      b.boxM(x0 - oh, ly, midZ + curHalf - 0.5, x1 + oh, ly + 0.25, midZ + curHalf, col);

      // Weathered mixed tile/slate patches or shanty deep-moss patches & rafter-exposing gaps
      if (grade === ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER && (i & 1) === 1) {
        for (let px = x0; px <= x1 - 0.75; px += 1.5) {
          if (((_hashCell3(Math.round(px * 4), i, seed) & 1) === 0)) {
            b.boxM(px, ly, midZ + curHalf - 0.5, px + 0.75, ly + 0.25, midZ + curHalf, pal.roofPatch);
          } else {
            b.boxM(px, ly, midZ - curHalf, px + 0.75, ly + 0.25, midZ - curHalf + 0.5, pal.roofPatch);
          }
        }
      } else if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY && i >= 1 && i < steps - 1) {
        // Thick deep-green moss clumps & sagged thatch gaps exposing rafters
        for (let px = x0 + 0.5; px <= x1 - 1.0; px += 1.5) {
          const h = _hashCell3(Math.round(px * 4), i, seed);
          if ((h % 3) === 0) {
            b.boxM(px, ly, midZ + curHalf - 0.5, px + 0.75, ly + 0.5, midZ + curHalf, PALETTE.MOSS_PATCH_DEEP);
          } else if ((h % 4) === 1 && px > x0 + 0.75 && px < x1 - 1.25) {
            b.carveM(px + 0.25, ly, midZ + curHalf - 0.5, px + 0.75, ly + 0.25, midZ + curHalf);
          }
        }
      }
    }
    const ridgeY = yBase + steps * 0.25;
    // Uneven sagging patched thatch ridge dip for ramshackle_shanty (高低不平塌腰补丁茅草屋脊)
    if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY && x1 - x0 >= 2.5) {
      const midX = _snapQ((x0 + x1) * 0.5);
      b.boxM(x0 - oh, ridgeY - 0.25, midZ - 0.25, midX - 0.75, ridgeY + 0.25, midZ + 0.25, pal.timberCol);
      b.boxM(midX - 0.75, ridgeY - 0.5, midZ - 0.5, midX + 0.75, ridgeY, midZ + 0.5, PALETTE.BURLAP_TARP_B);
      b.boxM(midX - 0.5, ridgeY - 0.25, midZ - 0.25, midX + 0.25, ridgeY, midZ + 0.25, PALETTE.MOSS_PATCH_DEEP);
      b.boxM(midX + 0.75, ridgeY - 0.25, midZ - 0.25, x1 + oh, ridgeY + 0.25, midZ + 0.25, pal.timberCol);
    } else {
      b.boxM(x0 - oh, ridgeY - 0.25, midZ - 0.25, x1 + oh, ridgeY + 0.25, midZ + 0.25, pal.timberCol);
    }
    return ridgeY;
  }

  // ridgeAxis === 'z'
  const halfSpan = (x1 - x0) * 0.5 + oh;
  const midX = (x0 + x1) * 0.5;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const curHalf = Math.max(0.25, _snapQ(halfSpan * (1 - t0)));
    const ly = yBase + i * 0.25;
    const col = (i >> 1) % 2 === 0 ? pal.roofA : pal.roofB;
    if (curHalf > 0.5) {
      b.boxM(midX - curHalf + 0.25, ly, z0, midX + curHalf - 0.25, ly + 0.25, z1, pal.wallMain);
      if (z1 - z0 > 1.5 && curHalf > 0.75) {
        b.carveM(midX - curHalf + 0.75, ly, z0 + 0.5, midX + curHalf - 0.75, ly + 0.25, z1 - 0.5);
      }
    }
    b.boxM(midX - curHalf, ly, z0 - oh, midX - curHalf + 0.5, ly + 0.25, z1 + oh, col);
    b.boxM(midX + curHalf - 0.5, ly, z0 - oh, midX + curHalf, ly + 0.25, z1 + oh, col);

    if (grade === ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER && (i & 1) === 1) {
      for (let pz = z0; pz <= z1 - 0.75; pz += 1.5) {
        b.boxM(midX + curHalf - 0.5, ly, pz, midX + curHalf, ly + 0.25, pz + 0.75, pal.roofPatch);
      }
    } else if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY && i >= 1 && i < steps - 1) {
      for (let pz = z0 + 0.5; pz <= z1 - 1.0; pz += 1.5) {
        if (((_hashCell3(i, Math.round(pz * 4), seed) & 1) === 0)) {
          b.boxM(midX - curHalf, ly, pz, midX - curHalf + 0.5, ly + 0.5, pz + 0.75, PALETTE.MOSS_PATCH_DEEP);
        } else if (pz > z0 + 0.75 && pz < z1 - 1.25) {
          b.carveM(midX + curHalf - 0.5, ly, pz + 0.25, midX + curHalf, ly + 0.25, pz + 0.75);
        }
      }
    }
  }
  const ridgeY = yBase + steps * 0.25;
  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY && z1 - z0 >= 2.5) {
    const midZ = _snapQ((z0 + z1) * 0.5);
    b.boxM(midX - 0.25, ridgeY - 0.25, z0 - oh, midX + 0.25, ridgeY + 0.25, midZ - 0.75, pal.timberCol);
    b.boxM(midX - 0.5, ridgeY - 0.5, midZ - 0.75, midX + 0.5, ridgeY, midZ + 0.75, PALETTE.BURLAP_TARP_B);
    b.boxM(midX - 0.25, ridgeY - 0.25, midZ + 0.75, midX + 0.25, ridgeY + 0.25, z1 + oh, pal.timberCol);
  } else {
    b.boxM(midX - 0.25, ridgeY - 0.25, z0 - oh, midX + 0.25, ridgeY + 0.25, z1 + oh, pal.timberCol);
  }
  return ridgeY;
}

function applyFourTierAmbientLifeAndDecayDetails(b, layout, pal, lotBounds, seed = 0) {
  const { core, eaveY } = layout;
  const grade = pal.grade;

  if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY) {
    // 1. Slightly leaning rough bark-covered shoring log prop (略微倾斜的粗糙原木撑柱)
    const propBaseX = Math.max(lotBounds.minX + 0.25, core.x0 - 0.5);
    if (propBaseX < core.x0) {
      const midH = _snapQ(eaveY * 0.5);
      b.boxM(propBaseX, 0.0, core.z1 - 0.75, propBaseX + 0.25, midH, core.z1 - 0.5, PALETTE.ELDER_BARK_A);
      b.boxM(propBaseX + 0.25, midH - 0.25, core.z1 - 0.75, core.x0, eaveY, core.z1 - 0.5, PALETTE.ELDER_BARK_A);
    }
    // 2. Hanging braided dry straw rope under eave (屋檐下挂着干草绳, 6-connected to front wall/eave)
    const ropeX = _snapQ(core.x0 + 0.5);
    const ropeZ = Math.min(lotBounds.maxZ - 0.25, core.z1);
    if (eaveY >= 2.25) {
      b.boxM(ropeX, eaveY - 1.25, ropeZ, ropeX + 0.25, eaveY, ropeZ + 0.25, PALETTE.WHEAT_STEM);
    }
    // 3. Chipped cracked earthenware water cistern jar leaning against cottage wall (靠墙破水缸) & dented rusted bucket
    const jarX = Math.max(lotBounds.minX + 0.25, core.x0 + 0.25);
    const jarZ = Math.min(lotBounds.maxZ - 1.0, core.z1);
    if (jarX + 0.75 <= lotBounds.maxX && jarZ + 0.75 <= lotBounds.maxZ) {
      b.leaningCrackedClayWaterJar(jarX, 0.0, jarZ);
    }
    const bktX = Math.min(lotBounds.maxX - 0.75, core.x1 - 0.75);
    const bktZ = Math.min(lotBounds.maxZ - 0.75, core.z1);
    b.boxM(bktX, 0.0, bktZ, bktX + 0.5, 0.5, bktZ + 0.5, PALETTE.RUSTED_IRON, MAT_METAL);
    return;
  }

  if (grade === ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER) {
    // 1. Exterior wooden laundry pole under window with airing linen & herb-dyed tunic (窗外晾衣杆)
    const poleY = Math.min(eaveY - 0.5, Math.max(2.0, eaveY - 1.5));
    const poleZ = Math.min(lotBounds.maxZ - 0.5, core.z1);
    const pX0 = _snapQ(core.x0 + 0.5);
    const pX1 = Math.min(core.x1 - 0.5, pX0 + 1.75);
    if (pX1 - pX0 >= 1.0 && poleZ + 0.25 <= lotBounds.maxZ) {
      b.boxM(pX0, poleY, core.z1 - 0.25, pX0 + 0.25, poleY + 0.25, poleZ + 0.25, PALETTE.OAK_MID);
      b.boxM(pX1 - 0.25, poleY, core.z1 - 0.25, pX1, poleY + 0.25, poleZ + 0.25, PALETTE.OAK_MID);
      b.boxM(pX0, poleY, poleZ, pX1, poleY + 0.25, poleZ + 0.25, PALETTE.OAK_DARK);
      b.boxM(pX0 + 0.25, poleY - 0.75, poleZ, pX0 + 0.75, poleY, poleZ + 0.25, PALETTE.SAIL_CLOTH_B);
      if (pX1 - pX0 >= 1.5) {
        b.boxM(pX0 + 1.0, poleY - 0.5, poleZ, pX0 + 1.5, poleY, poleZ + 0.25, PALETTE.HERB_SAGE);
      }
    }
    // 2. Woven wicker vegetable baskets by front wall (菜篮)
    const bskX = Math.min(lotBounds.maxX - 1.0, core.x1 - 1.0);
    const bskZ = Math.min(lotBounds.maxZ - 0.75, core.z1);
    b.boxM(bskX, 0.0, bskZ, bskX + 0.75, 0.5, bskZ + 0.5, PALETTE.WHEAT_STEM);
    b.boxM(bskX, 0.25, bskZ, bskX + 0.375, 0.5, bskZ + 0.5, PALETTE.PUMPKIN_ORANGE);
    b.boxM(bskX + 0.375, 0.25, bskZ, bskX + 0.75, 0.5, bskZ + 0.5, PALETTE.HERB_SAGE);
    return;
  }

  if (grade === ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE) {
    // Polychrome painted roof dormer & scrolled wrought-iron warm wall sconces (彩绘老虎窗与锻铁暖光壁灯)
    const midX = _snapQ((core.x0 + core.x1) * 0.5);
    if (core.x1 - core.x0 >= 3.0 && core.z1 <= lotBounds.maxZ - 0.25) {
      b.dormerZ(midX, eaveY + 0.25, core.z1, 1, PALETTE.PATINA_COPPER, PALETTE.ALABASTER_MAIN, PALETTE.GLOW_AMBER_WINDOW);
      // Painted mineral ochre & sage gable trim on dormer
      b.boxM(midX - 1.0, eaveY + 1.5, core.z1 - 0.25, midX + 1.0, eaveY + 1.75, core.z1, PALETTE.BRASS_GOLD, MAT_METAL);
    }
    const sconceZ = Math.min(lotBounds.maxZ - 0.5, core.z1);
    for (const lx of [core.x0 + 0.5, core.x1 - 0.75]) {
      b.boxM(lx, 2.0, core.z1 - 0.25, lx + 0.25, 2.25, sconceZ + 0.25, PALETTE.IRON_DARK, MAT_METAL);
      b.boxM(lx, 1.5, sconceZ, lx + 0.25, 2.0, sconceZ + 0.25, PALETTE.GLOW_LANTERN, MAT_EMISSIVE);
    }
    return;
  }

  // BATTLE_SCARRED_RUIN:
  // 1. Diagonal half-collapsed roof & upper wall fracture exposing charred rafters (半边坍塌焦黑屋架椽条 + 缺角崩裂残垣)
  const breachEast = (seed & 1) === 0;
  const bxCorner = breachEast ? core.x1 : core.x0;
  const bzCorner = core.z0;
  const diagSpan = Math.max(3.5, Math.hypot(core.x1 - core.x0, core.z1 - core.z0));
  if (b.vol) {
    const sx = b.vol.sx;
    const sy = b.vol.sy;
    const sz = b.vol.sz;
    const keepFloorVy = b._vy(1.5);
    const cVx = b._vx(bxCorner);
    const cVz = b._vz(bzCorner);
    const diagVox = diagSpan * 4;
    for (let vz = 0; vz < sz; vz++) {
      for (let vx = 0; vx < sx; vx++) {
        const dNorm = Math.hypot(vx - cVx, vz - cVz) / diagVox;
        if (dNorm < 0.52) {
          const jag = (_hashCell3(vx >> 1, seed, vz >> 1) & 3) - 1;
          const cutVy = Math.max(keepFloorVy, Math.floor(keepFloorVy + Math.pow(dNorm / 0.52, 1.2) * (sy - keepFloorVy) + jag));
          for (let vy = cutVy + 1; vy < sy; vy++) {
            b.vol.set(vx, vy, vz, 0);
          }
          if (cutVy < sy && b.vol.get(vx, cutVy, vz) !== 0) {
            b.vol.set(vx, cutVy, vz, ((vx + vz) & 1) ? PALETTE.CHARRED_RAFTER : PALETTE.SCORCHED_STONE);
          }
        }
      }
    }
  }
  // 2. Exposed surviving charred rafters bridging across broken wall top
  const rafterY = Math.max(1.75, eaveY - 0.5);
  for (let rx = core.x0 + 0.5; rx <= core.x1 - 0.75; rx += 1.0) {
    b.boxM(rx, 0.0, core.z0, rx + 0.25, rafterY, core.z0 + 0.25, PALETTE.SCORCHED_STONE);
    b.boxM(rx, rafterY - 0.25, core.z0, rx + 0.25, rafterY, core.z1, PALETTE.CHARRED_RAFTER);
  }
  // 3. Fallen stone rubble mound & creeping micro-voxel ivy moss up fractured corners (顺着断墙攀爬的微体素常春藤苔藓)
  const ivyX = breachEast ? core.x0 : core.x1 - 0.25;
  for (let iy = 0.0; iy < Math.min(eaveY, 3.25); iy += 0.25) {
    const col = (Math.round(iy * 4) & 1) === 0 ? PALETTE.IVY_VINE_LEAF : PALETTE.MOSS_PATCH_DEEP;
    b.boxM(ivyX, iy, core.z1 - 0.5, ivyX + 0.25, iy + 0.25, core.z1, col);
    if (iy < 1.75) {
      b.boxM(ivyX, iy, core.z1 - 1.0, ivyX + 0.5, iy + 0.25, core.z1 - 0.5, col);
    }
  }
  const rubX0 = breachEast ? Math.max(core.x0, core.x1 - 1.5) : core.x0;
  b.boxM(rubX0, 0.0, core.z0, Math.min(lotBounds.maxX - 0.25, rubX0 + 1.25), 0.75, Math.min(core.z1, core.z0 + 1.25), PALETTE.SCORCHED_STONE);
  b.boxM(rubX0 + 0.25, 0.75, core.z0 + 0.25, Math.min(lotBounds.maxX - 0.25, rubX0 + 0.75), 1.0, Math.min(core.z1, core.z0 + 0.75), PALETTE.CHARRED_RAFTER);

  // 3b. Chipped cracked clay water jar leaning against surviving wall root (靠墙破水缸)
  const rJarX = Math.max(lotBounds.minX + 0.25, core.x0 + 0.25);
  const rJarZ = Math.min(lotBounds.maxZ - 1.0, core.z1);
  if (rJarX + 0.75 <= lotBounds.maxX && rJarZ + 0.75 <= lotBounds.maxZ) {
    b.leaningCrackedClayWaterJar(rJarX, 0.0, rJarZ);
  }

  // 4. Makeshift patched burlap rain-shelter awning propped on poles (临时支起的破麻布遮雨棚)
  const tarpX0 = breachEast ? core.x0 : Math.max(core.x0, core.x1 - 2.25);
  const tarpX1 = Math.min(core.x1, tarpX0 + 2.0);
  const tarpZ1 = Math.min(lotBounds.maxZ - 0.25, core.z1 + 0.75);
  if (tarpX1 - tarpX0 >= 1.25 && tarpZ1 > core.z1) {
    b.boxM(tarpX0, 0.0, tarpZ1 - 0.25, tarpX0 + 0.25, 1.75, tarpZ1, PALETTE.ELDER_BARK_B);
    b.boxM(tarpX1 - 0.25, 0.0, tarpZ1 - 0.25, tarpX1, 1.75, tarpZ1, PALETTE.ELDER_BARK_B);
    b.boxM(tarpX0, 2.0, core.z1 - 0.25, tarpX1, 2.25, core.z1 + 0.25, PALETTE.BURLAP_TARP_A);
    b.boxM(tarpX0, 1.75, core.z1 + 0.25, tarpX1, 2.0, tarpZ1, PALETTE.BURLAP_TARP_B);
  }
}

function stampSignatureRoleMotif(b, spec, layout, pal, lotBounds) {
  const { core, eaveY } = layout;
  const motif = spec.signatureMotif;
  const midX = _snapQ((core.x0 + core.x1) * 0.5);
  const midZ = _snapQ((core.z0 + core.z1) * 0.5);

  if (motif === 'blast_furnace' || motif === 'siege_gantry') {
    const fx = _snapQ(core.x0 + 1.0);
    const fz = _snapQ(core.z0 + 1.0);
    b.octagonPrismM(fx, fz, 0.0, eaveY + 2.0, 0.75, PALETTE.GRANITE_DARK);
    if (pal.litChimney) {
      b.boxM(fx - 0.25, 0.5, fz + 0.5, fx + 0.25, 1.25, fz + 0.75, PALETTE.GLOW_MOLTEN_SLAG, MAT_EMISSIVE);
    }
    const ax = Math.min(lotBounds.maxX - 1.0, core.x1 - 1.0);
    const az = Math.min(lotBounds.maxZ - 0.75, core.z1);
    b.boxM(ax, 0.0, az, ax + 0.75, 0.5, az + 0.5, PALETTE.GRANITE_DARK);
    b.boxM(ax, 0.5, az, ax + 0.75, 0.75, az + 0.5, PALETTE.IRON_STEEL, MAT_METAL);
  } else if (motif === 'astrolabe_spire' || motif === 'belfry_clock' || motif === 'octagonal_rotunda' || motif === 'cantilever_wizard_mushroom' || motif === 'isekai_astrolabe_academy') {
    const spireTop = Math.min(lotBounds.maxY - 1.25, eaveY + 3.25);
    b.octagonPrismM(midX, midZ, eaveY, spireTop, Math.min(1.5, (core.x1 - core.x0) * 0.35), pal.wallMain);
    b.octagonPrismM(midX, midZ, spireTop, spireTop + 0.75, 1.0, pal.roofA);
    b.boxM(midX - 0.25, spireTop + 0.75, midZ - 0.25, midX + 0.25, Math.min(lotBounds.maxY - 0.25, spireTop + 1.25), midZ + 0.25, PALETTE.BRASS_GOLD, MAT_METAL);
  } else if (motif === 'waterwheel_flume' || motif === 'sluice_iron_gear') {
    const wx = Math.max(lotBounds.minX + 0.25, core.x0 - 0.5);
    b.boxM(wx, 0.25, midZ - 1.25, wx + 0.5, 2.75, midZ + 1.25, PALETTE.OAK_MID);
    b.boxM(wx, 1.25, midZ - 1.5, wx + 0.5, 1.75, midZ + 1.5, PALETTE.OAK_DARK);
    b.boxM(wx, 0.0, midZ - 1.5, wx + 0.5, 0.25, midZ + 1.5, PALETTE.AQUEDUCT_WATER);
  } else if (motif === 'cargo_hoist_crane' || motif === 'stonecutter_gantry' || motif === 'harbor_signal_mast') {
    const jibZ1 = Math.min(lotBounds.maxZ - 0.25, core.z1 + 0.75);
    b.boxM(midX - 0.25, eaveY + 0.5, core.z1 - 0.5, midX + 0.25, eaveY + 0.75, jibZ1, PALETTE.OAK_DARK);
    b.boxM(midX - 0.125, eaveY - 1.0, jibZ1 - 0.25, midX + 0.125, eaveY + 0.5, jibZ1, PALETTE.IRON_STEEL, MAT_METAL);
  } else if (motif === 'grapevine_pergola' || motif === 'wine_press_terrace') {
    const pz1 = Math.min(lotBounds.maxZ - 0.25, core.z1 + 1.0);
    if (pz1 > core.z1 + 0.25) {
      b.boxM(core.x0, 2.25, core.z1, core.x1, 2.5, pz1, PALETTE.HERB_SAGE);
      b.boxM(core.x0 + 0.5, 2.0, core.z1 + 0.25, core.x0 + 1.0, 2.25, pz1 - 0.25, PALETTE.GRAPE_BURGUNDY);
    }
  } else if (motif === 'twin_grain_silos') {
    b.octagonPrismM(core.x0 + 1.0, midZ, 0.0, eaveY + 1.25, 0.75, PALETTE.STONE_LIGHT);
    b.octagonPrismM(core.x1 - 1.0, midZ, 0.0, eaveY + 1.25, 0.75, PALETTE.STONE_LIGHT);
  } else if (motif === 'true_eye_appraisal_hall' || motif === 'isekai_guild_hall' || motif === 'waystone_stele_pavilion') {
    const pedZ = Math.min(lotBounds.maxZ - 0.75, core.z1 + 0.25);
    b.boxM(midX - 0.375, 0.0, pedZ - 0.25, midX + 0.375, 0.75, pedZ + 0.25, PALETTE.STONE_QUOIN);
    if (pal.windowEmissive) {
      b.boxM(midX - 0.25, 0.75, pedZ - 0.125, midX + 0.25, 1.25, pedZ + 0.125, PALETTE.GLOW_STAR_CYAN, MAT_EMISSIVE);
    }
  } else if (motif === 'monster_stew_arcade' || motif === 'patched_refugee_cauldron') {
    const cz = Math.min(lotBounds.maxZ - 0.75, core.z1 + 0.25);
    b.boxM(midX - 0.375, 0.0, cz - 0.25, midX + 0.375, 0.5, cz + 0.25, PALETTE.IRON_DARK, MAT_METAL);
    b.boxM(midX - 0.25, 0.5, cz - 0.125, midX + 0.25, 0.75, cz + 0.125, PALETTE.PUMPKIN_ORANGE);
  }
}

/**
 * V19 Polymorphic Compound Asymmetric Building Archetype Class
 * Extends ArchitecturalMassingAndDecayBase (from R1-01 PolymorphicBaseClasses.js)
 * and builds non-matchbox 3D micro-voxel architecture across all 4 structural wealth/decay grades.
 */
export class CompoundAsymmetricBuildingArchetype extends ArchitecturalMassingAndDecayBase {
  constructor(spec = {}) {
    super({
      id: spec.id || ('v19_arch_' + spec.roleId),
      name: spec.nameZh || spec.roleId,
      nameEn: spec.nameEn || spec.roleId,
      buildingRole: spec.roleId,
      voxelSize: SETTLEMENT_VOXEL_SIZE,
      stories: spec.stories ?? 2,
      massingTopology: spec.massingTopology || ARCHITECTURAL_MASSING_TOPOLOGIES.L_WING,
      defaultConditionGrade: spec.defaultConditionGrade || ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER,
      primaryWidthM: (spec.lotBounds.maxX - spec.lotBounds.minX) * 0.66,
      primaryDepthM: (spec.lotBounds.maxZ - spec.lotBounds.minZ) * 0.62,
      primaryWallHeightM: Math.max(2.75, (spec.stories ?? 2) * 2.5),
      foundationSkirtDepthM: 3.25,
      tags: ['v19_compound_architecture', spec.category || 'urban', spec.roleId],
    });

    this.roleId = String(spec.roleId);
    this.category = String(spec.category || 'urban');
    this.roofFamily = String(spec.roofFamily || 'terracotta_slate_mix');
    this.wallFamily = String(spec.wallFamily || 'half_timber_plaster');
    this.signatureMotif = String(spec.signatureMotif || 'standard_artisan');
    this.hasLeanToShed = spec.hasLeanToShed !== false;
    this.hasVerandaPorch = spec.hasVerandaPorch !== false;
    this.hasRoofDormer = spec.hasRoofDormer !== false;
    this.hasExternalChimney = spec.hasExternalChimney !== false;

    this.allowedLotBounds = Object.freeze({
      minX: Number(spec.lotBounds.minX),
      maxX: Number(spec.lotBounds.maxX),
      minZ: Number(spec.lotBounds.minZ),
      maxZ: Number(spec.lotBounds.maxZ),
      minY: -3.25,
      maxY: Number(spec.lotBounds.maxY ?? 12.0),
    });
  }

  buildCompoundVoxelBuilder(options = {}) {
    const conditionGrade = resolveBuildingConditionGrade({
      ...options,
      buildingRole: this.roleId,
    });
    const seedVal = typeof options.seed === 'number'
      ? options.seed
      : hashSeedString32(this.roleId + '::' + conditionGrade + '::' + String(options.variantSeed ?? 0));
    const mirror = (seedVal & 1) === 0 ? 1 : -1;

    const L = options.lotBounds
      ? {
          minX: Number(options.lotBounds.minX),
          maxX: Number(options.lotBounds.maxX),
          minZ: Number(options.lotBounds.minZ),
          maxZ: Number(options.lotBounds.maxZ),
          minY: -3.25,
          maxY: Number(options.lotBounds.maxY ?? this.allowedLotBounds.maxY),
        }
      : this.allowedLotBounds;

    const b = new LocalDioramaBuilder(L.minX, -3.25, L.minZ, L.maxX, L.maxY, L.maxZ, options.externalTarget || null);
    const pal = resolveGradePaletteBundle(this, conditionGrade);

    // Safe inner margin so -3.0m deep plinth skirt (+0.25m batter), roof overhangs (+0.25m), jetties (+0.50m),
    // lean-to sheds, veranda porches, and external chimneys NEVER exceed L.minX..L.maxX / L.minZ..L.maxZ!
    const safeMinX = _snapQ(L.minX + 0.25);
    const safeMaxX = _snapQ(L.maxX - 0.25);
    const safeMinZ = _snapQ(L.minZ + 0.25);
    const safeMaxZ = _snapQ(L.maxZ - 0.25);
    const spanW = safeMaxX - safeMinX;
    const spanD = safeMaxZ - safeMinZ;

    // 1. Continuous -3.0m anti-floating battered foundation skirt & yard terrace strictly inside [L.minX..L.maxX, L.minZ..L.maxZ]
    b.deepPlinthSkirt(
      safeMinX,
      safeMinZ,
      safeMaxX,
      safeMaxZ,
      0.0,
      pal.plinthDark,
      pal.plinthMid,
      pal.yardA,
      pal.yardB,
      pal.yardAccent
    );

    // 2. Asymmetric Main Hall Core (deliberately offset from parcel center to reserve room for side lean-to / wing / porch)
    const shedReserveW = spanW >= 5.0 ? 1.25 : 0.75;
    const frontReserveD = spanD >= 4.5 ? 1.25 : 0.75;
    const jettyInset = (this.massingTopology === COMPOUND_MASSING_TYPES.JETTIED_UPPER || this.stories >= 2) && spanW >= 4.75 ? 0.5 : 0.25;

    const coreX0 = mirror > 0
      ? _snapQ(safeMinX + 0.25 + jettyInset * 0.5)
      : _snapQ(safeMinX + shedReserveW);
    const coreX1 = mirror > 0
      ? _snapQ(safeMaxX - shedReserveW)
      : _snapQ(safeMaxX - 0.25 - jettyInset * 0.5);
    const coreZ0 = _snapQ(safeMinZ + 0.25);
    const coreZ1 = _snapQ(safeMaxZ - frontReserveD);

    const story1H = this.stories === 1 ? 2.5 : 2.5;
    const totalWallH = Math.min(L.maxY - 3.0, _snapQ(2.5 + Math.max(0, this.stories - 1) * 2.0));
    const roofH = Math.min(2.25, Math.max(1.25, _snapQ((coreZ1 - coreZ0) * 0.38)));

    // Ground story shell
    stampGradeWallEnvelope(b, coreX0, 0.0, coreZ0, coreX1, Math.min(story1H, totalWallH), coreZ1, pal, seedVal);

    // Carve front doorway & bluestone stoop
    const doorCx = _snapQ((coreX0 + coreX1) * 0.5);
    b.carveM(doorCx - 0.5, 0.0, coreZ1 - 0.5, doorCx + 0.5, 1.75, coreZ1);
    b.boxM(doorCx - 0.75, 1.75, coreZ1 - 0.25, doorCx + 0.75, 2.0, coreZ1, pal.timberCol);
    if (coreZ1 + 0.5 <= safeMaxZ) {
      b.boxM(doorCx - 0.75, 0.0, coreZ1, doorCx + 0.75, 0.25, coreZ1 + 0.5, PALETTE.SLATE_MID);
    }

    // Upper story: Jettied cantilevered timber frame (+0.50m overhang + diagonal corbel brackets) or stepped masonry upper story
    let upperBox = { ux0: coreX0, uz0: coreZ0, ux1: coreX1, uz1: coreZ1 };
    if (this.stories >= 2 && totalWallH > story1H + 0.75) {
      const canJettyZ = coreZ1 + 0.5 <= safeMaxZ;
      const canJettyX = mirror > 0 ? (coreX0 - 0.5 >= safeMinX) : (coreX1 + 0.5 <= safeMaxX);
      if (
        this.massingTopology === COMPOUND_MASSING_TYPES.JETTIED_UPPER ||
        this.wallFamily === 'half_timber_plaster'
      ) {
        upperBox = b.jettiedUpperTimberStory(
          coreX0,
          coreZ0,
          coreX1,
          coreZ1,
          story1H,
          totalWallH,
          0.5,
          canJettyZ,
          canJettyX ? (mirror > 0 ? -1 : 1) : 0,
          pal.wallMain,
          pal.timberCol,
          pal.bracketCol
        );
      } else {
        stampGradeWallEnvelope(b, coreX0, story1H, coreZ0, coreX1, totalWallH, coreZ1, pal, seedVal + 17);
      }
      stampGradeWindowZ(b, doorCx, story1H + 0.5, upperBox.uz1, 1, 1.0, 1.0, pal, seedVal + 5);
    } else {
      stampGradeWindowZ(b, _snapQ(coreX0 + (coreX1 - coreX0) * 0.28), 0.75, coreZ1, 1, 0.75, 1.0, pal, seedVal + 3);
    }

    // Main pitched roof (0.25m eave clamped within safe parcel bounds)
    const mainOh = (upperBox.ux0 - 0.25 >= safeMinX && upperBox.ux1 + 0.25 <= safeMaxX && upperBox.uz0 - 0.25 >= safeMinZ && upperBox.uz1 + 0.25 <= safeMaxZ)
      ? 0.25
      : 0.0;
    stampGradePitchedRoof(
      b,
      upperBox.ux0,
      totalWallH,
      upperBox.uz0,
      upperBox.ux1,
      upperBox.uz1,
      roofH,
      'x',
      pal,
      mainOh,
      seedVal
    );

    // 3. Compound Secondary Massing Wings: L_wing / T_junction / courtyard_compound / turret_gable
    const wingW = Math.max(1.75, _snapQ((coreX1 - coreX0) * 0.48));
    const wingX0 = mirror > 0 ? coreX0 : _snapQ(coreX1 - wingW);
    const wingX1 = _snapQ(wingX0 + wingW);
    const wingZ1 = _snapQ(Math.min(safeMaxZ - 0.25, coreZ1 + frontReserveD));

    if (
      (this.massingTopology === COMPOUND_MASSING_TYPES.L_WING ||
        this.massingTopology === COMPOUND_MASSING_TYPES.COURTYARD_COMPOUND) &&
      wingZ1 > coreZ1 + 0.25
    ) {
      // Interlocking perpendicular gabled front wing with lower cross-ridge biting into main roof
      const wingTopY = Math.max(2.25, _snapQ(totalWallH - 0.5));
      stampGradeWallEnvelope(b, wingX0, 0.0, _snapQ(coreZ1 - 0.75), wingX1, wingTopY, wingZ1, pal, seedVal + 31);
      stampGradeWindowZ(b, _snapQ((wingX0 + wingX1) * 0.5), 0.75, wingZ1, 1, 0.75, 1.0, pal, seedVal + 37);
      stampGradePitchedRoof(
        b,
        wingX0,
        wingTopY,
        _snapQ(coreZ1 - 1.25),
        wingX1,
        wingZ1,
        Math.min(1.75, roofH),
        'z',
        pal,
        0.0,
        seedVal + 41
      );
      if (this.massingTopology === COMPOUND_MASSING_TYPES.COURTYARD_COMPOUND) {
        // Low courtyard wall & wooden gate lintel enclosing forecourt on opposite side
        const cwX0 = mirror > 0 ? wingX1 : coreX0;
        const cwX1 = mirror > 0 ? coreX1 : wingX0;
        if (cwX1 - cwX0 >= 1.25) {
          b.boxM(cwX0, 0.0, wingZ1 - 0.25, cwX1, 1.25, wingZ1, pal.wallWainscot);
          const gMid = _snapQ((cwX0 + cwX1) * 0.5);
          b.carveM(gMid - 0.375, 0.0, wingZ1 - 0.25, gMid + 0.375, 1.25, wingZ1);
          b.boxM(gMid - 0.625, 1.25, wingZ1 - 0.25, gMid + 0.625, 1.75, wingZ1, pal.roofA);
        }
      }
    } else if (this.massingTopology === COMPOUND_MASSING_TYPES.T_JUNCTION && wingZ1 > coreZ1 + 0.25) {
      // Central projecting T-junction cross-hall ear-room (T型穿堂耳房)
      const tHalf = Math.max(1.0, _snapQ((coreX1 - coreX0) * 0.26));
      const tx0 = _snapQ(doorCx - tHalf);
      const tx1 = _snapQ(doorCx + tHalf);
      const tTopY = Math.max(2.25, _snapQ(totalWallH - 0.25));
      stampGradeWallEnvelope(b, tx0, 0.0, _snapQ(coreZ1 - 0.75), tx1, tTopY, wingZ1, pal, seedVal + 53);
      b.carveM(doorCx - 0.5, 0.0, wingZ1 - 0.5, doorCx + 0.5, 1.75, wingZ1);
      stampGradePitchedRoof(b, tx0, tTopY, _snapQ(coreZ1 - 1.25), tx1, wingZ1, Math.min(1.75, roofH), 'z', pal, 0.0, seedVal + 59);
    } else if (this.massingTopology === COMPOUND_MASSING_TYPES.TURRET_GABLE) {
      // Corner chamfered octagonal watch/stair turret rising above main roof ridge
      const turR = Math.min(1.25, _snapQ(Math.min(spanW, spanD) * 0.22));
      const turCx = mirror > 0 ? _snapQ(coreX0 + turR) : _snapQ(coreX1 - turR);
      const turCz = _snapQ(Math.min(safeMaxZ - turR, coreZ1));
      const turTopY = Math.min(L.maxY - 1.5, _snapQ(totalWallH + roofH + 1.0));
      b.octagonPrismM(turCx, turCz, 0.0, turTopY, turR, pal.wallMain);
      b.octagonPrismM(turCx, turCz, turTopY, turTopY + 0.75, Math.max(0.5, turR - 0.25), pal.roofA);
      b.octagonPrismM(turCx, turCz, turTopY + 0.75, Math.min(L.maxY - 0.25, turTopY + 1.25), 0.35, pal.roofB);
    }

    // 4. Side Mono-Pitch Lean-To Firewood & Cistern Shed (侧披低矮柴房/偏厦 + 劈柴垛 + 水缸 + 破木桶)
    const shedX0 = mirror > 0 ? coreX1 : safeMinX;
    const shedX1 = mirror > 0 ? safeMaxX : coreX0;
    if (this.hasLeanToShed && shedX1 - shedX0 >= 0.75 && coreZ1 - coreZ0 >= 2.25) {
      const sz0 = _snapQ(coreZ0 + 0.25);
      const sz1 = _snapQ(Math.min(coreZ1 - 0.25, sz0 + 2.75));
      b.leanToFirewoodShed(
        shedX0,
        0.0,
        sz0,
        shedX1,
        sz1,
        Math.min(totalWallH, 2.25),
        1.5,
        mirror > 0 ? '+x' : '-x',
        pal.shedRoofA,
        pal.shedRoofB,
        pal.timberCol
      );
    }

    // 5. Front Cantilevered / Post-Braced Sun & Rain Veranda Porch (悬挑遮阳遮雨前廊)
    const porchX0 = (this.massingTopology === COMPOUND_MASSING_TYPES.L_WING && mirror > 0) ? wingX1 : coreX0;
    const porchX1 = (this.massingTopology === COMPOUND_MASSING_TYPES.L_WING && mirror < 0) ? wingX0 : coreX1;
    const porchDepth = _snapQ(Math.min(1.0, safeMaxZ - coreZ1));
    if (
      this.hasVerandaPorch &&
      this.massingTopology !== COMPOUND_MASSING_TYPES.T_JUNCTION &&
      porchX1 - porchX0 >= 1.5 &&
      porchDepth >= 0.5
    ) {
      b.verandaPorchZ(
        porchX0,
        porchX1,
        0.0,
        coreZ1,
        porchDepth,
        1,
        Math.min(totalWallH, 2.5),
        pal.roofA,
        pal.roofB,
        pal.timberCol
      );
    }

    // 6. Roof Daylighting Dormer (屋顶采光老虎窗) & External Stepped Coarse-Stone Chimney (外置阶梯粗石烟囱)
    if (this.hasRoofDormer && pal.grade !== ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE && coreX1 - coreX0 >= 3.0) {
      const dormCol = pal.grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY ? PALETTE.OILED_PAPER_YELLOW : pal.windowCol;
      const dormZ = Math.min(safeMaxZ - 0.25, upperBox.uz1);
      b.boxM(doorCx - 0.5, totalWallH + 0.25, dormZ - 1.0, doorCx + 0.5, totalWallH + 1.0, dormZ, pal.wallMain);
      b.boxM(doorCx - 0.75, totalWallH + 1.0, dormZ - 1.0, doorCx + 0.75, totalWallH + 1.25, dormZ, pal.roofB);
      if (pal.windowEmissive) {
        b.boxM(doorCx - 0.25, totalWallH + 0.25, dormZ - 0.25, doorCx + 0.25, totalWallH + 0.75, dormZ, dormCol, MAT_EMISSIVE);
      } else {
        b.boxM(doorCx - 0.25, totalWallH + 0.25, dormZ - 0.25, doorCx + 0.25, totalWallH + 0.75, dormZ, dormCol);
      }
    }

    if (this.hasExternalChimney) {
      const chTop = Math.min(L.maxY - 0.25, _snapQ(totalWallH + roofH + 0.75));
      const chX = mirror > 0 ? Math.max(safeMinX, coreX0 - 0.75) : Math.min(safeMaxX - 1.0, coreX0 + 0.25);
      const chZ = _snapQ(coreZ0 + 0.25);
      if (chX + 1.0 <= safeMaxX && chZ + 1.75 <= safeMaxZ) {
        if (
          pal.grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY ||
          pal.grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN
        ) {
          b.halfCollapsedSootBrickChimney(chX, 0.0, chZ, chTop, seedVal);
        } else {
          b.externalSteppedStoneChimney(
            chX,
            0.0,
            chZ,
            chTop,
            'x',
            pal.plinthDark,
            pal.plinthMid,
            pal.quoinCol,
            pal.litChimney
          );
        }
      }
    }

    // 7. Role-specific signature architectural motif & 4-tier structural wealth/decay detailing
    const layoutInfo = {
      core: { x0: coreX0, z0: coreZ0, x1: coreX1, z1: coreZ1 },
      upperBox,
      eaveY: totalWallH,
      roofH,
    };
    stampSignatureRoleMotif(b, this, layoutInfo, pal, L);
    applyFourTierAmbientLifeAndDecayDetails(b, layoutInfo, pal, L, seedVal);

    // 8. Provable 6-connected ground BFS filter from vy === 0 (-3.0m foundation base): 0 floating voxels!
    if (b.vol) {
      ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(b.vol);
    }

    return {
      builder: b,
      conditionGrade,
      lotBounds: L,
      massingSummary: this.computeMassingSubVolumes(seedVal),
      decayModifiers: this.resolveDecaySurfaceModifiers(conditionGrade, seedVal),
    };
  }

  buildStandaloneThreeGroup(materials = null, variantSeed = 0, worldPos = { x: 0, y: 0, z: 0 }, options = {}) {
    const built = this.buildCompoundVoxelBuilder({
      ...options,
      variantSeed,
    });
    const group = built.builder.toMeshGroup(materials);
    group.name = 'v19_building_' + this.roleId + '_' + built.conditionGrade;
    group.position.set(Number(worldPos.x ?? 0), Number(worldPos.y ?? 0), Number(worldPos.z ?? 0));
    group.userData.roleId = this.roleId;
    group.userData.archetypeId = this.id;
    group.userData.conditionGrade = built.conditionGrade;
    group.userData.massingTopology = this.massingTopology;
    group.userData.allowedLotBounds = built.lotBounds;
    group.userData.massingSummary = built.massingSummary;
    group.userData.decayModifiers = built.decayModifiers;
    return group;
  }
}

export const V19_BUILDING_ARCHETYPE_SPECS = Object.freeze([
  { roleId: 'blast_furnace_smithy', nameZh: '高炉水轮铁匠锻坊', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'blast_furnace', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 4.75, maxY: 11.5 } },
  { roleId: 'astrolabe_apothecary_spire', nameZh: '八角浑天炼金占星塔', stories: 3, massingTopology: 'turret_gable', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'astrolabe_spire', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.5, maxZ: 4.5, maxY: 13.5 } },
  { roleId: 'cavalry_mount_stables', nameZh: '皇家陆空坐骑马厩驿站', stories: 2, massingTopology: 'L_wing', roofFamily: 'weathered_shingle', wallFamily: 'half_timber_plaster', signatureMotif: 'horse_stalls', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.75, maxZ: 4.75, maxY: 9.5 } },
  { roleId: 'crane_cargo_warehouse', nameZh: '悬臂滑轮商贸货栈', stories: 2, massingTopology: 'jettied_upper', roofFamily: 'aged_slate', wallFamily: 'half_timber_plaster', signatureMotif: 'cargo_hoist_crane', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -4.75, maxZ: 5.0, maxY: 10.5 } },
  { roleId: 'pergola_beer_garden_inn', nameZh: '葡萄架啤酒花园大旅店', stories: 2, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'grapevine_pergola', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -5.0, maxZ: 5.25, maxY: 10.5 } },
  { roleId: 'conservatory_herbal_house', nameZh: '锻铁肋拱琉璃温室药圃', stories: 2, massingTopology: 'T_junction', roofFamily: 'patina_copper_slate', wallFamily: 'coursed_stone', signatureMotif: 'glass_rib_conservatory', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.5, maxZ: 4.5, maxY: 9.0 } },
  { roleId: 'l_wing_courtyard_manor', nameZh: 'L型抱院贵族转角宅邸', stories: 2, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'fountain_forecourt', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -5.25, maxZ: 5.25, maxY: 10.5 } },
  { roleId: 'jetty_overhang_tudor_house', nameZh: '悬楼挑檐半木商住屋', stories: 2, massingTopology: 'jettied_upper', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'standard_artisan', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 10.0 } },
  { roleId: 'twin_gable_cross_roof_house', nameZh: '十字双山墙老虎窗工匠宅', stories: 2, massingTopology: 'T_junction', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'standard_artisan', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -5.0, maxZ: 5.0, maxY: 10.0 } },
  { roleId: 'stepped_terrace_artisan_house', nameZh: '退台露台花箱石砌联排屋', stories: 3, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'coursed_stone', signatureMotif: 'standard_artisan', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -5.0, maxZ: 5.0, maxY: 11.5 } },
  { roleId: 'u_wing_cloister_courtyard', nameZh: 'U型三合回廊书院合院', stories: 2, massingTopology: 'courtyard_compound', roofFamily: 'aged_slate', wallFamily: 'half_timber_plaster', signatureMotif: 'cloister_bell_frame', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -5.0, maxZ: 5.0, maxY: 10.0 } },
  { roleId: 'colonnade_arcade_bazaar_house', nameZh: '拱廊骑楼双层百货商行', stories: 2, massingTopology: 'jettied_upper', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'pointed_arcade', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 4.75, maxY: 10.5 } },
  { roleId: 'brick_kiln_bakery_millhouse', nameZh: '圆穹石窑面包烘焙工坊', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'brick_kiln_oven', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -4.5, maxZ: 4.5, maxY: 9.75 } },
  { roleId: 'sawyer_waterwheel_mill', nameZh: '水轮锯木与木作工坊', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'weathered_shingle', wallFamily: 'half_timber_plaster', signatureMotif: 'waterwheel_flume', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.5, maxZ: 4.5, maxY: 9.25 } },
  { roleId: 'rotunda_scholar_library', nameZh: '圆厅穹顶皇家藏书阁', stories: 3, massingTopology: 'turret_gable', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'octagonal_rotunda', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 12.5 } },
  { roleId: 'corner_turret_oriel_house', nameZh: '街角圆塔悬挑角窗商绅宅', stories: 2, massingTopology: 'turret_gable', roofFamily: 'aged_slate', wallFamily: 'half_timber_plaster', signatureMotif: 'corner_oriel_turret', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -4.75, maxZ: 4.75, maxY: 12.0 } },
  { roleId: 'clocktower_belfry', nameZh: '四面机械巨钟市政钟楼', stories: 3, massingTopology: 'turret_gable', roofFamily: 'patina_copper_slate', wallFamily: 'coursed_stone', signatureMotif: 'belfry_clock', lotBounds: { minX: -4.5, maxX: 4.5, minZ: -4.5, maxZ: 4.75, maxY: 14.5 } },
  { roleId: 'roman_bathhouse_cistern', nameZh: '拱顶温泉浴场与导水石渠', stories: 2, massingTopology: 'courtyard_compound', roofFamily: 'terracotta_slate_mix', wallFamily: 'coursed_stone', signatureMotif: 'steam_bath_cistern', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -5.0, maxZ: 5.0, maxY: 9.0 } },
  { roleId: 'covered_bridge_shop', nameZh: '跨渠石拱悬挑廊桥商铺楼', stories: 2, massingTopology: 'jettied_upper', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'canal_arch_bridge', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -4.75, maxZ: 4.75, maxY: 10.5 } },
  { roleId: 'alchemist_mushroom_tower', nameZh: '歪斜悬挑巫师炼金蘑菇塔', stories: 3, massingTopology: 'turret_gable', roofFamily: 'aged_slate', wallFamily: 'half_timber_plaster', signatureMotif: 'cantilever_wizard_mushroom', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 13.0 } },
  { roleId: 'open_air_amphitheater', nameZh: '半圆石阶吟游诗人露天剧场', stories: 1, massingTopology: 'courtyard_compound', roofFamily: 'terracotta_slate_mix', wallFamily: 'coursed_stone', signatureMotif: 'stepped_amphitheater', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.75, maxZ: 4.75, maxY: 7.5 } },
  { roleId: 'twin_silo_granary_barn', nameZh: '双圆筒锥顶皇家巨型粮仓', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'thatch_straw', wallFamily: 'coursed_stone', signatureMotif: 'twin_grain_silos', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.5, maxZ: 4.5, maxY: 10.75 } },
  { roleId: 'boatyard_slipway_dock', nameZh: '临水斜坡造船坞与木船龙骨架', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'weathered_shingle', wallFamily: 'half_timber_plaster', signatureMotif: 'boat_slipway_keel', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -5.5, maxZ: 5.25, maxY: 9.5 } },
  { roleId: 'guildhall_covered_arcade', nameZh: '双层尖拱石柱商会议事厅', stories: 2, massingTopology: 'T_junction', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'pointed_arcade', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.75, maxZ: 5.0, maxY: 11.5 } },
  { roleId: 'sunken_cellar_tavern', nameZh: '半地下石拱酒窖与木桶露天小馆', stories: 2, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'grapevine_pergola', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -4.75, maxZ: 4.75, maxY: 9.5 } },
  { roleId: 'noble_walled_villa', nameZh: '喷泉前庭铁艺门贵族庄园', stories: 3, massingTopology: 'courtyard_compound', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'fountain_forecourt', defaultConditionGrade: 'prosperous_dressed_stone', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -5.5, maxZ: 5.25, maxY: 11.5 } },
  { roleId: 'thatch_leanto_peasant_hut', nameZh: '不对称茅草披檐农舍与鸡笼柴棚', stories: 1, massingTopology: 'lean_to_shed', roofFamily: 'thatch_straw', wallFamily: 'rough_timber_plank', signatureMotif: 'chicken_coop_woodpile', defaultConditionGrade: 'ramshackle_shanty', lotBounds: { minX: -4.5, maxX: 4.5, minZ: -4.25, maxZ: 4.5, maxY: 7.25 } },
  { roleId: 'timber_shanty_market_row', nameZh: '高低拼搭木板棚户杂货铺排', stories: 1, massingTopology: 'L_wing', roofFamily: 'weathered_shingle', wallFamily: 'rough_timber_plank', signatureMotif: 'uneven_shanty_stalls', defaultConditionGrade: 'ramshackle_shanty', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.25, maxZ: 4.5, maxY: 7.5 } },
  { roleId: 'war_scarred_ruined_shell', nameZh: '战火半塌断梁焦黑石屋残垣', stories: 2, massingTopology: 'L_wing', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'standard_artisan', defaultConditionGrade: 'battle_scarred_ruin', lotBounds: { minX: -4.5, maxX: 4.5, minZ: -4.25, maxZ: 4.25, maxY: 8.75 } },
  { roleId: 'armory_siege_workshop', nameZh: '军工铁甲坊与投石机装配厂', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'siege_gantry', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.75, maxZ: 4.75, maxY: 9.75 } },
  { roleId: 'apothecary_drying_loft', nameZh: '三楼敞廊百草晾晒医馆', stories: 3, massingTopology: 'jettied_upper', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'herb_drying_gallery', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -4.75, maxZ: 4.75, maxY: 11.5 } },
  { roleId: 'monastic_scriptorium_hall', nameZh: '彩窗修道院抄经阁与回廊钟架', stories: 2, massingTopology: 'T_junction', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'cloister_bell_frame', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -5.0, maxZ: 4.75, maxY: 11.5 } },
  { roleId: 'coastal_harbormaster_signal_house', nameZh: '港务海关钟楼与栈桥系船信号司', stories: 3, massingTopology: 'turret_gable', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'harbor_signal_mast', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.5, maxZ: 4.75, maxY: 12.25 } },
  { roleId: 'caravan_mule_donkey_livery_yard', nameZh: '骡马车行大院与灰耳驮驴拴棚', stories: 2, massingTopology: 'courtyard_compound', roofFamily: 'thatch_straw', wallFamily: 'half_timber_plaster', signatureMotif: 'donkey_trough_shed', lotBounds: { minX: -5.75, maxX: 5.5, minZ: -4.75, maxZ: 4.75, maxY: 9.0 } },
  { roleId: 'terraced_vineyard_winery_press', nameZh: '阶梯葡萄藤架与橡木压榨储酒坊', stories: 2, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'wine_press_terrace', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 4.75, maxY: 9.0 } },
  { roleId: 'royal_cartography_globe_hall', nameZh: '青铜浑天地球仪圆厅与皇家舆图晒台', stories: 2, massingTopology: 'turret_gable', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'octagonal_rotunda', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 5.0, maxY: 11.25 } },
  { roleId: 'masons_stonecutter_gantry_yard', nameZh: '石匠行会凿石工场与龙门吊石狮院', stories: 2, massingTopology: 'lean_to_shed', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'stonecutter_gantry', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -4.5, maxZ: 4.75, maxY: 9.5 } },
  { roleId: 'canal_sluice_lockkeeper_house', nameZh: '跨渠水闸控制石屋与巨型锻铁止水齿轮', stories: 2, massingTopology: 'T_junction', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'sluice_iron_gear', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 9.75 } },
  { roleId: 'frontier_log_palisade_watchhouse', nameZh: '原木阶梯瞭望火盆粗木角哨屋', stories: 2, massingTopology: 'turret_gable', roofFamily: 'weathered_shingle', wallFamily: 'rough_timber_plank', signatureMotif: 'palisade_brazier_watch', lotBounds: { minX: -4.5, maxX: 4.5, minZ: -4.5, maxZ: 4.5, maxY: 10.25 } },
  { roleId: 'war_refugee_patched_tent_row', nameZh: '残墙补丁帆布流民帐篷与大铁锅施粥灶', stories: 1, massingTopology: 'lean_to_shed', roofFamily: 'thatch_straw', wallFamily: 'coursed_stone', signatureMotif: 'patched_refugee_cauldron', defaultConditionGrade: 'battle_scarred_ruin', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -4.25, maxZ: 4.5, maxY: 7.25 } },
  { roleId: 'cross_street_skybridge_arcade', nameZh: '跨街双翼飞廊与连拱石柱骑楼楼阁', stories: 3, massingTopology: 'jettied_upper', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'pointed_arcade', lotBounds: { minX: -5.75, maxX: 5.75, minZ: -4.75, maxZ: 4.75, maxY: 11.25 } },
  { roleId: 'elevated_stone_aqueduct_span', nameZh: '双层高架连拱引水石渠与分水泉亭', stories: 2, massingTopology: 'T_junction', roofFamily: 'aged_slate', wallFamily: 'coursed_stone', signatureMotif: 'canal_arch_bridge', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.25, maxZ: 4.5, maxY: 10.25 } },
  { roleId: 'isekai_adventurer_guild_grand_hall', nameZh: '异世界冒险者公会总堂', stories: 2, massingTopology: 'T_junction', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'isekai_guild_hall', lotBounds: { minX: -5.5, maxX: 5.5, minZ: -5.0, maxZ: 5.0, maxY: 11.5 } },
  { roleId: 'arcane_astrolabe_academy_spire', nameZh: '异界星盘魔导学院塔楼', stories: 3, massingTopology: 'turret_gable', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'isekai_astrolabe_academy', lotBounds: { minX: -5.0, maxX: 5.0, minZ: -4.75, maxZ: 4.75, maxY: 13.75 } },
  { roleId: 'monster_culinary_market_arcade', nameZh: '魔物料理与异域香料市集连廊', stories: 2, massingTopology: 'L_wing', roofFamily: 'terracotta_slate_mix', wallFamily: 'half_timber_plaster', signatureMotif: 'monster_stew_arcade', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 4.75, maxY: 9.75 } },
  { roleId: 'magic_core_and_relic_appraisal_exchange', nameZh: '魔石交易与古遗物鉴定行', stories: 2, massingTopology: 'jettied_upper', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'true_eye_appraisal_hall', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 10.75 } },
  { roleId: 'isekai_waystone_plaza_sanctuary', nameZh: '城邦异界传送共鸣碑亭', stories: 2, massingTopology: 'courtyard_compound', roofFamily: 'patina_copper_slate', wallFamily: 'alabaster_stone', signatureMotif: 'waystone_stele_pavilion', lotBounds: { minX: -4.75, maxX: 4.75, minZ: -4.75, maxZ: 4.75, maxY: 11.0 } },
  { roleId: 'otherworld_bathhouse_and_inn', nameZh: '异界风吕汤屋与冒险者旅舍', stories: 3, massingTopology: 'L_wing', roofFamily: 'aged_slate', wallFamily: 'half_timber_plaster', signatureMotif: 'steam_bath_cistern', lotBounds: { minX: -5.25, maxX: 5.25, minZ: -4.75, maxZ: 4.75, maxY: 11.5 } },
]);

export const V19_COMPOUND_BUILDING_ARCHETYPES = Object.freeze(
  V19_BUILDING_ARCHETYPE_SPECS.map((spec) => new CompoundAsymmetricBuildingArchetype(spec))
);

export const V19_BUILDING_ARCHETYPE_REGISTRY = new Map();
for (const arch of V19_COMPOUND_BUILDING_ARCHETYPES) {
  V19_BUILDING_ARCHETYPE_REGISTRY.set(arch.roleId, arch);
  V19_BUILDING_ARCHETYPE_REGISTRY.set(arch.id, arch);
  if (typeof GLOBAL_CONTENT_REGISTRY?.registerArchitecturalMassingArchetype === 'function') {
    GLOBAL_CONTENT_REGISTRY.registerArchitecturalMassingArchetype(arch);
  }
}

export const BUILDING_ARCHETYPE_48_REGISTRY = V19_BUILDING_ARCHETYPE_REGISTRY;

export function getCompoundBuildingArchetype(roleIdOrIndex) {
  if (typeof roleIdOrIndex === 'number' && Number.isFinite(roleIdOrIndex)) {
    const idx = _clampLocal(Math.trunc(roleIdOrIndex), 0, V19_COMPOUND_BUILDING_ARCHETYPES.length - 1);
    return V19_COMPOUND_BUILDING_ARCHETYPES[idx];
  }
  return V19_BUILDING_ARCHETYPE_REGISTRY.get(String(roleIdOrIndex)) || V19_COMPOUND_BUILDING_ARCHETYPES[0];
}

export function buildCompoundAsymmetricBuildingGroup(roleIdOrIndex, options = {}) {
  const arch = getCompoundBuildingArchetype(roleIdOrIndex);
  return arch.buildStandaloneThreeGroup(
    options.materials || null,
    options.variantSeed ?? options.seed ?? 0,
    options.worldPos || { x: 0, y: 0, z: 0 },
    options
  );
}

export const SETTLEMENTS_GROUP_A = Object.freeze([
  createGreyhavenPort(),
  createCopperanvilHold(),
  createGoldensheafHamlet(),
  createStarfallObservatory(),
  createEmeraldGrove(),
  createMyconidGrotto(),
]);

export const ISEKAI_ARCHITECTURAL_MOTIF_BUILDERS = Object.freeze({
  stampOrielBayWindowZ: (builder, cx, ySill, zFace, dirZ = 1) => builder.orielBayWindowZ(cx, ySill, zFace, dirZ),
  stampSteppedBargeboardGable: (builder, x0, z0, x1, z1, yBase, height, ridgeAxis = 'x') =>
    builder.steppedBargeboardGable(x0, z0, x1, z1, yBase, height, ridgeAxis),
  stampTwinFlueStoneChimney: (builder, x0, yBase, z0, yTop) => builder.twinFlueStoneChimney(x0, yBase, z0, yTop),
  stampBluestoneFrontStoopZ: (builder, cx, zFace, yTop = 0.25, dirZ = 1) =>
    builder.bluestoneFrontStoopZ(cx, zFace, yTop, dirZ),
  stampIsekaiAppraisalCrystalPedestal: (builder, cx, yBase, cz) => builder.isekaiAppraisalCrystalPedestal(cx, yBase, cz),
  stampMonsterCulinaryCauldronStall: (builder, cx, yBase, cz) => builder.monsterCulinaryCauldronStall(cx, yBase, cz),
  stampIsekaiWaystoneResonanceMonument: (builder, cx, yBase, cz) => builder.isekaiWaystoneResonanceMonument(cx, yBase, cz),
  stampLeanToFirewoodShed: (builder, x0, yBase, z0, x1, z1, highWallY = 2.5, lowEaveY = 1.5, slopeDir = '+x') =>
    builder.leanToFirewoodShed(x0, yBase, z0, x1, z1, highWallY, lowEaveY, slopeDir),
  stampVerandaPorchZ: (builder, x0, x1, yFloor, zWall, depthM = 1.25, dirZ = 1) =>
    builder.verandaPorchZ(x0, x1, yFloor, zWall, depthM, dirZ),
  stampExternalSteppedStoneChimney: (builder, x0, yBase, z0, yTop, attachAxis = 'x') =>
    builder.externalSteppedStoneChimney(x0, yBase, z0, yTop, attachAxis),
});

export const SETTLEMENTS_GROUP_A_BY_ID = Object.freeze(
  Object.fromEntries(SETTLEMENTS_GROUP_A.map((s) => [s.id, s]))
);

export function registerSettlementsGroupA(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry || typeof registry.registerArchitecturalComplex !== 'function') {
    return SETTLEMENTS_GROUP_A;
  }
  for (const complex of SETTLEMENTS_GROUP_A) {
    registry.registerArchitecturalComplex(complex);
  }
  if (typeof registry.registerArchitecturalMassingArchetype === 'function') {
    for (const arch of V19_COMPOUND_BUILDING_ARCHETYPES) {
      registry.registerArchitecturalMassingArchetype(arch);
    }
  }
  return SETTLEMENTS_GROUP_A;
}

// Auto-register all 6 Group-A settlements into GLOBAL_CONTENT_REGISTRY on module load
registerSettlementsGroupA(GLOBAL_CONTENT_REGISTRY);

export default SETTLEMENTS_GROUP_A;
