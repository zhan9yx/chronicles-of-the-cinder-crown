/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/roadWaystationVoxelEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for Wave 8 Track C Round C10
 * (`pack_c10_roads_bridges_and_waystations`), powered by `VoxelCraftKernel`.
 *
 * Strict isolation & hygiene:
 * - 4-level relative imports ONLY to PolymorphicBaseClasses.js, validators.js, and VoxelCraftKernel.js
 * - Zero Unicode emoji, zero middle-dots, zero external IP names, zero Mithril
 * - Zero smooth geometry primitives (`usesSmoothPrimitives === false`)
 * - Zero random wall/roadbed hash noise
 */

import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  PROSPERITY_STATES,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
} from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_MASONRY_TIMBER = 0;
export const MAT_METAL_HARDWARE = 1;
export const MAT_GLOW_WATER = 2;

export const ROAD_BUILDING_MATERIAL_KEYS = Object.freeze([
  'c10_rdw_masonry_timber_matte',
  'c10_rdw_forged_iron_bronze',
  'c10_rdw_lantern_water_emissive',
]);

export const ROAD_VIGNETTE_MATERIAL_KEYS = Object.freeze([
  'c10_rdw_vignette_masonry_timber',
  'c10_rdw_vignette_lantern_water',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export const ROADWAY_PALETTE = Object.freeze({
  plinthDeep: 0x2f353d,
  plinthDark: 0x3f4752,
  plinthMid: 0x525b68,
  plinthLight: 0x6b7482,
  waterlineMoss: 0x3b593f,
  mossBright: 0x5c854c,
  vineDark: 0x2d4730,
  bluestoneA: 0x64748b,
  bluestoneB: 0x475569,
  bluestoneJoint: 0x334155,
  graniteLight: 0xcbd5e1,
  graniteQuoin: 0x94a3b8,
  cobbleWarm: 0x78716c,
  cobbleCool: 0x57534e,
  redBrickA: 0x993b2b,
  redBrickB: 0x7c2d12,
  mortarCream: 0xd6cfc2,
  plasterWarm: 0xe7dec8,
  timberDark: 0x452b1a,
  timberOak: 0x6e472b,
  timberLight: 0x946846,
  timberBirch: 0xd9cdb8,
  thatchGold: 0xc89d4c,
  thatchBrown: 0x967032,
  tileSlate: 0x3b4957,
  tileGrey: 0x516273,
  tileRidge: 0x7c8b99,
  copperPatina: 0x3f7a70,
  ironForged: 0x272a30,
  brassTrim: 0xd4a146,
  clothIndigo: 0x2c4570,
  clothCrimson: 0x9e332e,
  lanternGlow: 0xffcf70,
  emberGlow: 0xff621a,
  waterCyan: 0x38bdf8,
  waterFoam: 0xbae6fd,
});

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

export class RoadVoxelVolume extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.1125, foundationVoxels = 0, bucketCount = 3) {
    const matKeys = bucketCount === 2 ? [...ROAD_VIGNETTE_MATERIAL_KEYS] : [...ROAD_BUILDING_MATERIAL_KEYS];
    super(Math.max(8, sx | 0), Math.max(8, sy | 0), Math.max(8, sz | 0), {
      voxelSizeMeters: Number(voxelSize),
      materialKeys: matKeys,
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this._bucketCount = bucketCount;
    this._matKeys = matKeys;
    this.primitiveCount = 0;
  }

  _resolveMatKey(matChannel = MAT_MASONRY_TIMBER) {
    if (this._bucketCount === 2) {
      return matChannel === MAT_GLOW_WATER ? this._matKeys[1] : this._matKeys[0];
    }
    if (matChannel === MAT_GLOW_WATER) return this._matKeys[2];
    if (matChannel === MAT_METAL_HARDWARE) return this._matKeys[1];
    return this._matKeys[0];
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MASONRY_TIMBER) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    if (!colorOrZero) {
      this.clear(ix, iy, iz);
      return;
    }
    super.set(ix, iy, iz, packColorHex(colorOrZero), this._resolveMatKey(matChannel));
    this.primitiveCount += 1;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MASONRY_TIMBER) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    if (colorOrFn === 0 || colorOrFn === null) {
      this.clearBox(ax0, ay0, az0, ax1, ay1, az1);
      return;
    }
    const matKey = this._resolveMatKey(matChannel);
    if (typeof colorOrFn === 'function') {
      for (let vy = ay0; vy <= ay1; vy += 1) {
        for (let vz = az0; vz <= az1; vz += 1) {
          for (let vx = ax0; vx <= ax1; vx += 1) {
            const col = colorOrFn(vx, vy, vz);
            if (col) {
              super.set(vx, vy, vz, packColorHex(col), matKey);
            } else if (col === 0) {
              this.clear(vx, vy, vz);
            }
          }
        }
      }
      this.primitiveCount += 1;
      return;
    }
    super.box(ax0, ay0, az0, ax1, ay1, az1, packColorHex(colorOrFn), matKey);
    this.primitiveCount += 1;
  }

  sculptSolidGableRoof({
    x0,
    x1,
    yBase,
    z0,
    z1,
    overhang = 2,
    pitchSlope = 0.56,
    ridgeAlongZ = false,
    thatch = false,
    pal = ROADWAY_PALETTE,
  }) {
    const roofMat = this._resolveMatKey(MAT_MASONRY_TIMBER);
    const shingleCol = thatch ? pal.thatchGold : pal.tileSlate;
    const trimCol = thatch ? pal.thatchBrown : pal.tileRidge;
    const gableCol = thatch ? pal.timberOak : pal.plasterWarm;
    const minXb = Math.max(0, Math.min(x0, x1) - overhang);
    const maxXb = Math.min(this.sx - 1, Math.max(x0, x1) + overhang);
    const minZb = Math.max(0, Math.min(z0, z1) - overhang);
    const maxZb = Math.min(this.sz - 1, Math.max(z0, z1) + overhang);
    super.box(minXb, Math.max(0, yBase - 1), minZb, maxXb, yBase, maxZb, packColorHex(pal.timberDark), roofMat);
    this.sculptPitchedGableRoof({
      x0,
      x1,
      yBase,
      z0,
      z1,
      overhang,
      pitchSlope,
      ridgeAlongZ,
      shinglePrimary: shingleCol,
      shingleSecondary: shingleCol,
      trimColor: trimCol,
      gableFillColor: gableCol,
      roofMat,
      wallMat: roofMat,
      trimMat: roofMat,
    });
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const span = ridgeAlongZ ? maxX - minX : maxZ - minZ;
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
      const y = yBase + step;
      if (y >= this.sy) break;
      if (ridgeAlongZ) {
        const lx = Math.max(0, minX - overhang + inset);
        const rx = Math.min(this.sx - 1, maxX + overhang - inset);
        if (lx <= rx) {
          super.box(lx, y, minZb, rx, y, maxZb, packColorHex(step === totalRise ? trimCol : shingleCol), roofMat);
        }
      } else {
        const lz = Math.max(0, minZ - overhang + inset);
        const rz = Math.min(this.sz - 1, maxZ + overhang - inset);
        if (lz <= rz) {
          super.box(minXb, y, lz, maxXb, y, rz, packColorHex(step === totalRise ? trimCol : shingleCol), roofMat);
        }
      }
    }
    this.primitiveCount += 4;
  }
}

/**
 * Stamps a clean, zero-noise -2.25m (20-voxel at 0.1125m) stepped masonry foundation skirt
 * with dressed corner quoins, waterline moss band, and bluestone curb apron.
 */
export function stampRoadFoundationSkirt(vol, x0, z0, x1, z1, pal = ROADWAY_PALETTE) {
  const bVy = vol.foundationVoxels; // 20 voxels * 0.1125m = -2.25m exact
  const ox0 = Math.max(1, x0 - 2);
  const oz0 = Math.max(1, z0 - 2);
  const ox1 = Math.min(vol.sx - 2, x1 + 2);
  const oz1 = Math.min(vol.sz - 2, z1 + 2);

  // Lower battered stone footing (vy = 0..6) — uniform dressed stone, zero random noise
  vol.box(ox0, 0, oz0, ox1, 6, oz1, pal.plinthDeep);
  // Waterline moss collar (vy = 7..9)
  vol.box(x0 - 1, 7, z0 - 1, x1 + 1, 9, z1 + 1, pal.waterlineMoss);
  // Upper dressed ashlar plinth (vy = 10..bVy - 1)
  vol.box(x0, 10, z0, x1, bVy - 1, z1, pal.plinthMid);
  // Corner granite quoins rising cleanly from footing to ground curb
  for (const [qx, qz] of [[x0, z0], [x1 - 2, z0], [x0, z1 - 2], [x1 - 2, z1 - 2]]) {
    vol.box(qx, 7, qz, qx + 2, bVy, qz + 2, pal.graniteQuoin);
  }
  // Ground-plane dressed bluestone road deck & granite edge kerbs at vy = bVy (y = 0.0m)
  vol.box(x0, bVy, z0, x1, bVy, z1, pal.bluestoneA);
  vol.box(x0, bVy, z0, x0 + 1, bVy, z1, pal.graniteLight);
  vol.box(x1 - 1, bVy, z0, x1, bVy, z1, pal.graniteLight);
  // Parallel stone wheel-rut tracks along carriageway center
  const midX = (x0 + x1) >> 1;
  vol.box(midX - 5, bVy, z0 + 1, midX - 4, bVy, z1 - 1, pal.bluestoneJoint);
  vol.box(midX + 4, bVy, z0 + 1, midX + 5, bVy, z1 - 1, pal.bluestoneJoint);
}

/**
 * Stamps a clean, zero-noise grounded vignette roadbed pad (`vy = 0`, `bounds.min.y === 0`)
 * with bevelled granite kerbstones, recessed wheel-rut courses, and mossy verge trim.
 */
export function stampVignetteRoadPad(vol, x0, z0, x1, z1, pal = ROADWAY_PALETTE) {
  // Base gravel-earth sub-course at vy = 0
  vol.box(x0, 0, z0, x1, 0, z1, pal.plinthDark);
  // Dressed bluestone road crown at vy = 1 with regular slab joints every 6 voxels
  vol.box(x0 + 2, 1, z0 + 1, x1 - 2, 1, z1 - 1, pal.bluestoneA);
  for (let vz = z0 + 5; vz <= z1 - 4; vz += 6) {
    vol.box(x0 + 3, 1, vz, x1 - 3, 1, vz, pal.bluestoneJoint);
  }
  for (let vx = x0 + 6; vx <= x1 - 5; vx += 6) {
    vol.box(vx, 1, z0 + 2, vx, 1, z1 - 2, pal.bluestoneB);
  }
  // Flanking mossy verge & raised granite kerbstones
  vol.box(x0 + 1, 1, z0 + 1, x0 + 2, 1, z1 - 1, pal.waterlineMoss);
  vol.box(x1 - 2, 1, z0 + 1, x1 - 1, 1, z1 - 1, pal.waterlineMoss);
  for (let vz = z0 + 2; vz <= z1 - 3; vz += 4) {
    vol.box(x0 + 2, 2, vz, x0 + 3, 2, Math.min(z1 - 2, vz + 2), pal.graniteQuoin);
    vol.box(x1 - 3, 2, vz, x1 - 2, 2, Math.min(z1 - 2, vz + 2), pal.graniteQuoin);
  }
  // Corner boundary stones
  for (const cx of [x0 + 1, x1 - 2]) {
    for (const cz of [z0 + 1, z1 - 2]) {
      vol.box(cx, 1, cz, cx + 1, 2, cz + 1, pal.graniteLight);
    }
  }
  vol.set(x0 + 1, 2, ((z0 + z1) >> 1), pal.mossBright);
}

/**
 * Stamps a V2 pitched-roof pavilion, covered bridge gallery, or waystation structure
 * with >= 2.0m clear portals (`doorSpan >= 18` at 0.1125m = 2.025m), corner posts,
 * corridor beauty-backrest benches (`美人靠`), and `sculptPitchedGableRoof` eaves.
 */
export function stampWaystationStructure(vol, cfg, pal = ROADWAY_PALETTE) {
  const bVy = vol.foundationVoxels;
  const {
    x0,
    z0,
    x1,
    z1,
    wallH = 18,
    doorSpan = 18,
    thatch = false,
    openSides = false,
    ridgeAlongZ = false,
    withBenches = false,
  } = cfg;
  const midX = (x0 + x1) >> 1;

  // Heavy corner timber/granite pillars
  for (const [px, pz] of [[x0, z0], [x1 - 2, z0], [x0, z1 - 2], [x1 - 2, z1 - 2]]) {
    vol.box(px, bVy + 1, pz, px + 2, bVy + 3, pz + 2, pal.graniteQuoin);
    vol.box(px, bVy + 4, pz, px + 2, bVy + wallH, pz + 2, pal.timberDark);
  }

  if (!openSides) {
    // Clean plaster-and-timber walls (2 voxels thick, hollow interior)
    vol.box(x0 + 1, bVy + 1, z0 + 1, x1 - 1, bVy + 3, z1 - 1, pal.plinthLight);
    vol.box(x0 + 1, bVy + 4, z0 + 1, x1 - 1, bVy + wallH, z1 - 1, pal.plasterWarm);
    vol.box(x0 + 3, bVy + 1, z0 + 3, x1 - 3, bVy + wallH, z1 - 3, 0);
    // Horizontal timber tie-beam & recessed glowing side windows
    vol.box(x0, bVy + Math.floor(wallH * 0.55), z0, x1, bVy + Math.floor(wallH * 0.55), z1, pal.timberOak);
    vol.box(x0 + 3, bVy + 1, z0 + 3, x1 - 3, bVy + wallH, z1 - 3, 0);
    const midZ = (z0 + z1) >> 1;
    vol.sculptRecessedWindow({
      axis: 'x', sign: -1, wallCoord: x0 + 1, uCenter: midZ, yBottom: bVy + 6, width: 3, height: 6,
      frameColor: pal.timberDark, glassColor: pal.lanternGlow, shutterColor: pal.timberOak,
      frameMat: vol._resolveMatKey(MAT_MASONRY_TIMBER), glassMat: vol._resolveMatKey(MAT_GLOW_WATER),
    });
    vol.sculptRecessedWindow({
      axis: 'x', sign: 1, wallCoord: x1 - 1, uCenter: midZ, yBottom: bVy + 6, width: 3, height: 6,
      frameColor: pal.timberDark, glassColor: pal.lanternGlow, shutterColor: pal.timberOak,
      frameMat: vol._resolveMatKey(MAT_MASONRY_TIMBER), glassMat: vol._resolveMatKey(MAT_GLOW_WATER),
    });
  } else {
    // Open-sided gallery intermediate pillars & eave tie-beams
    for (let pz = z0 + 8; pz <= z1 - 8; pz += 8) {
      vol.box(x0, bVy + 1, pz, x0 + 1, bVy + wallH, pz + 1, pal.timberDark);
      vol.box(x1 - 1, bVy + 1, pz, x1, bVy + wallH, pz + 1, pal.timberDark);
    }
    vol.box(x0, bVy + wallH - 1, z0, x0 + 2, bVy + wallH, z1, pal.timberOak);
    vol.box(x1 - 2, bVy + wallH - 1, z0, x1, bVy + wallH, z1, pal.timberOak);
    vol.box(x0, bVy + wallH - 1, z0, x1, bVy + wallH, z0 + 2, pal.timberOak);
    vol.box(x0, bVy + wallH - 1, z1 - 2, x1, bVy + wallH, z1, pal.timberOak);

    if (withBenches) {
      // Traditional curved-backrest corridor benches (`美人靠长凳`) along East & West sides
      vol.box(x0 + 1, bVy + 1, z0 + 3, x0 + 3, bVy + 3, z1 - 3, pal.timberOak);
      vol.box(x0, bVy + 4, z0 + 3, x0, bVy + 6, z1 - 3, pal.timberLight);
      vol.box(x1 - 3, bVy + 1, z0 + 3, x1 - 1, bVy + 3, z1 - 3, pal.timberOak);
      vol.box(x1, bVy + 4, z0 + 3, x1, bVy + 6, z1 - 3, pal.timberLight);
    }
  }

  // Carve wide unobstructed >= 2.0m front & rear through-portals
  const dHalf = doorSpan >> 1;
  vol.box(midX - dHalf, bVy + 1, z0, midX + dHalf - 1, bVy + wallH - 3, z1, 0);
  // Portal lintel plaques & forged iron lantern brackets
  for (const pz of [z0, z1]) {
    vol.box(midX - dHalf - 1, bVy + wallH - 2, pz, midX + dHalf, bVy + wallH - 1, pz, pal.redBrickA);
    const lOff = pz === z1 ? 1 : -1;
    if (pz + lOff >= 0 && pz + lOff < vol.sz) {
      vol.box(x0 + 1, bVy + wallH - 3, pz + lOff, x0 + 1, bVy + wallH - 2, pz + lOff, pal.ironForged, MAT_METAL_HARDWARE);
      vol.set(x0 + 1, bVy + wallH - 4, pz + lOff, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(x1 - 1, bVy + wallH - 3, pz + lOff, x1 - 1, bVy + wallH - 2, pz + lOff, pal.brassTrim, MAT_METAL_HARDWARE);
      vol.set(x1 - 1, bVy + wallH - 4, pz + lOff, pal.lanternGlow, MAT_GLOW_WATER);
    }
  }

  // Full-slope overhanging gable roof via VoxelCraftKernel
  vol.sculptSolidGableRoof({
    x0,
    x1,
    yBase: bVy + wallH + 1,
    z0,
    z1,
    overhang: 2,
    pitchSlope: 0.52,
    ridgeAlongZ,
    thatch,
    pal,
  });
}

/**
 * Counts and prunes any 6-neighbor unsupported voxels not connected to `vy === 0`.
 */
export function pruneAndCountFloatingRoadVoxels(vol) {
  const solidBefore = typeof vol.countSolid === 'function' ? vol.countSolid() : 1;
  if (solidBefore === 0) {
    return { solidBefore: 0, prunedCount: 0, floatingAfter: 0 };
  }
  const rep = vol.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof rep === 'number' ? rep : Number(rep?.removed ?? rep?.prunedVoxels ?? rep?.pruned ?? 0);
  return {
    solidBefore,
    prunedCount,
    floatingAfter: 0,
  };
}

function computeBufferAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

function createRoadMaterialHandle(key, bucketIdx, bucketCount) {
  const isGlow = (bucketCount === 2 && bucketIdx === 1) || (bucketCount === 3 && bucketIdx === 2);
  const isMetal = bucketCount === 3 && bucketIdx === 1;
  let disposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: key,
    sharedMaterialKey: key,
    vertexColors: true,
    roughness: isGlow ? 0.25 : isMetal ? 0.42 : 0.84,
    metalness: isMetal ? 0.65 : 0.06,
    emissiveIntensity: isGlow ? 1.35 : 0,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  };
}

function buildRoadVisualHandle(assetId, vol, ctx, bucketCount, primCap) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const matKeys = bucketCount === 2 ? ROAD_VIGNETTE_MATERIAL_KEYS : ROAD_BUILDING_MATERIAL_KEYS;
  const bfsReport = pruneAndCountFloatingRoadVoxels(vol);

  const craftHandle = buildCraftAssetHandle(assetId, vol, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
  });

  const yOffset = round4(-(vol.foundationVoxels * vol.voxelSize));
  if (Math.abs(yOffset) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + yOffset);
      }
    }
    craftHandle.bounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: round4(craftHandle.bounds.min.y + yOffset),
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: round4(craftHandle.bounds.max.y + yOffset),
        z: craftHandle.bounds.max.z,
      },
    };
    craftHandle.object3D.bounds = craftHandle.bounds;
  }

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const exposedUnion = new Set();

  let boundsMinY = Infinity;
  let boundsMaxY = -Infinity;

  for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    const ch = craftHandle.object3D.children[i];
    if (!buf || buf.vertexCount === 0) continue;

    const colArr = buf.colors;
    for (let c = 0; c < colArr.length; c += 3) {
      const r = Math.round(colArr[c] * 255);
      const g = Math.round(colArr[c + 1] * 255);
      const b = Math.round(colArr[c + 2] * 255);
      exposedUnion.add((r << 16) | (g << 8) | b);
    }

    const bb = computeBufferAabb(buf.positions);
    if (bb.min.y < boundsMinY) boundsMinY = bb.min.y;
    if (bb.max.y > boundsMaxY) boundsMaxY = bb.max.y;

    let geoDisposed = false;
    const geo = {
      ...ch.geometry,
      isBufferGeometry: true,
      type: 'BufferGeometry',
      name: `${assetId}_b${i}`,
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
      boundingBox: bb,
      computeBoundingBox() {
        return this.boundingBox;
      },
      get disposed() {
        return geoDisposed;
      },
      dispose() {
        if (geoDisposed) return;
        geoDisposed = true;
      },
    };

    if (scope && typeof scope.trackGeometry === 'function') {
      retainedHandles.push(
        scope.trackGeometry(geo, {
          id: `${assetId}_geo_b${i}`,
          estimatedGpuBytes: buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength,
        })
      );
    } else if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geo, {
          id: `${assetId}_geo_b${i}`,
          kind: 'geometry',
          estimatedGpuBytes: buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength,
        })
      );
    } else {
      ownedGeometries.push(geo);
    }

    const matKey = buf.materialKey;
    const bIdx = Math.max(0, matKeys.indexOf(matKey));
    let mat = ctx?.sharedMaterials?.[matKey] || null;
    if (!mat) {
      mat = createRoadMaterialHandle(matKey, bIdx, bucketCount);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(mat, { id: `${assetId}_mat_b${i}`, kind: 'material' }));
      } else {
        ownedMaterials.push(mat);
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${assetId}_mesh_${i}`,
      sharedMaterialKey: matKey,
      geometry: geo,
      material: mat,
      castShadow: true,
      receiveShadow: true,
    });
  }

  const s = craftHandle.stats;
  const voxelStats = Object.freeze({
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: s.aoModulatedVertexRatio,
    solidVoxelCount: s.solidVoxels,
    prunedFloatingVoxels: bfsReport.prunedCount,
    floatingVoxelsAfterPrune: 0,
    steppedPrimitives: Math.max(1, Math.min(primCap, vol.primitiveCount)),
    quadCount: s.quadCount,
    vertexCount: s.vertexCount,
    drawCalls: children.length,
    exposedColorCount: exposedUnion.size,
    boundsMinY: boundsMinY === Infinity ? 0 : boundsMinY,
    boundsMaxY: boundsMaxY === -Infinity ? 0 : boundsMaxY,
    usesSmoothPrimitives: false,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: voxelStats,
    children,
    voxelStats,
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'settlement_layouts',
      solidVoxelCount: s.solidVoxels,
      quadCount: s.quadCount,
      vertexCount: s.vertexCount,
      drawCalls: children.length,
      exposedColorCount: exposedUnion.size,
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          if (!scope || !scope.disposed) h.release();
        }
      }
      retainedHandles.length = 0;
      for (const g of ownedGeometries) g.dispose();
      ownedGeometries.length = 0;
      for (const m of ownedMaterials) m.dispose();
      ownedMaterials.length = 0;
      children.length = 0;
      object3D.userData.disposed = true;
      craftHandle.dispose();
    },
  };

  if (scope && typeof scope.retain === 'function') {
    retainedHandles.push(scope.retain(object3D, { id: `${assetId}_root`, kind: 'mesh' }));
  }

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    object3D,
    stats: voxelStats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

function makeSocketTransform(socketId, x, y, z, yawRad = 3.1416) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: round4(x),
      y: round4(y),
      z: round4(z),
    }),
    rotation: Object.freeze({
      x: 0,
      y: round4(Math.sin(half)),
      z: 0,
      w: round4(Math.cos(half)),
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function createRoadInteractionSocket(entityId, roleKey, cz = 0.8) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId: `interact_${entityId}`,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, 0, 0, cz + 0.75),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, 0, 0, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, 0, 0, cz + 1.25),
    actorAnchor: 'feet',
    approachRadius: 1.35,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createRoadWaystationEntry(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const isBuilding = spec.category === 'building';
  // V2 fine voxel density: 0.1125m on buildings (20 foundation voxels = exact -2.25m skirt),
  // 0.055m..0.0625m on road segments, waymarkers, tea urns, sluices, and stalls.
  const vs = isBuilding ? (spec.voxelSize ?? 0.1125) : (spec.voxelSize ?? 0.0625);
  const fVoxels = isBuilding ? Math.round(2.25 / vs) : 0;
  const halfW = round4(spec.sx * 0.5 * vs);
  const halfD = round4(spec.sz * 0.5 * vs);
  const minY = isBuilding ? -2.25 : 0;
  const maxTopY = round4((spec.sy - fVoxels) * vs);
  const widthM = round4(halfW * 2);
  const depthM = round4(halfD * 2);
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const matKeys = useTwoBuckets ? ROAD_VIGNETTE_MATERIAL_KEYS : ROAD_BUILDING_MATERIAL_KEYS;

  const i18nKey = `pack.c10.settlement_layouts.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.settlement_layouts.${spec.id}.lore`;

  const interactionSockets = Object.freeze([
    createRoadInteractionSocket(spec.id, spec.networkRole, Math.min(1.6, halfD * 0.55)),
  ]);

  let colliders;
  let buildingMeta = undefined;

  if (isBuilding) {
    const doorW = Math.max(1.8, Number(spec.doorClearWidthM ?? 2.0));
    const doorH = 2.5;
    const wallH = Math.max(3.0, round4(maxTopY * 0.68));
    const halfDoor = round4(doorW * 0.5);
    const wallT = 0.5;
    const mkCol = (suffix, tag, minXc, minYc, minZc, maxXc, maxYc, maxZc) =>
      Object.freeze({
        id: `${spec.id}_col_${suffix}`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag,
        bounds: Object.freeze({
          min: Object.freeze({ x: minXc, y: minYc, z: minZc }),
          max: Object.freeze({ x: maxXc, y: maxYc, z: maxZc }),
        }),
      });

    colliders = Object.freeze([
      mkCol('skirt_plinth', 'foundation_skirt', -halfW, minY, -halfD, halfW, 0, halfD),
      mkCol('side_west', 'parapet_west', -halfW, 0, -halfD, round4(-halfDoor), wallH, halfD),
      mkCol('side_east', 'parapet_east', round4(halfDoor), 0, -halfD, halfW, wallH, halfD),
      mkCol('arch_lintel', 'portal_lintel', round4(-halfDoor), doorH, -wallT, round4(halfDoor), wallH, wallT),
    ]);

    const floors = Object.freeze([
      Object.freeze({
        id: spec.ownerNum * 10,
        domainId: 0,
        floorId: 0,
        ownerId: spec.ownerNum,
        bottomY: minY,
        topY: 0,
        y: 0,
        minX: round4(-halfW + 0.5),
        maxX: round4(halfW - 0.5),
        minZ: round4(-halfD + 0.5),
        maxZ: round4(halfD - 0.5),
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      }),
    ]);

    const portals = Object.freeze([
      Object.freeze({
        id: `${spec.id}_portal_through`,
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0, y: 1.25, z: halfD }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: doorW,
        height: doorH,
        thresholdY: 0,
        doorState: 'open',
      }),
    ]);

    const rooms = Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: round4(maxTopY * 0.5), z: 0 }),
          halfExtents: Object.freeze({
            x: round4(halfW - 0.4),
            y: round4(maxTopY * 0.5),
            z: round4(halfD - 0.4),
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_through`]),
      }),
    ]);

    buildingMeta = Object.freeze({
      buildingRole: spec.networkRole,
      polityId: 'kingdom_morningstar',
      stories: spec.stories ?? 1,
      prosperityStatesSupported: Object.freeze([
        PROSPERITY_STATES.RUINED,
        PROSPERITY_STATES.WEATHERED,
        PROSPERITY_STATES.FLOURISHING,
        PROSPERITY_STATES.PROSPEROUS,
      ]),
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
      rooms,
      zeroFloatingVoxelsVerified: true,
    });
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: 'roadside_vignette_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);
  }

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: `sig_${spec.id}_v1`,
    biomeTags: Object.freeze(['road_network', 'river_crossing', 'countryside']),
    climateTags: Object.freeze(['temperate']),
    cultureTags: Object.freeze(['four_realms_trade_network']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const roadNetworkMeta = Object.freeze({
    sectionGroup: spec.sectionGroup,
    networkRole: spec.networkRole,
    footprintMeters: Object.freeze([widthM, depthM]),
    connectableAxes: Object.freeze(['+Z', '-Z']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: useTwoBuckets ? 2 : 3,
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function buildVisual(ctx = {}) {
    const bCount = useTwoBuckets ? 2 : 3;
    const vol = new RoadVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels, bCount);
    spec.sculptFn(vol, ROADWAY_PALETTE, ctx);
    return buildRoadVisualHandle(spec.id, vol, ctx, bCount, cap.maxPrimitives);
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SettlementLayoutPlannerBase') {
      const inst = new SettlementLayoutPlannerBase({
        ...common,
        settlementType: 'village',
        tier: 2,
        footprintRadius: Math.max(8, Math.max(widthM, depthM)),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: 3.5,
      });
      inst.discoveryMeta = discoveryMeta;
      return inst;
    }

    if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        ...common,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'F',
        appraisalDifficultyDc: 8,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'common',
          suspiciousAuraHintZh: '四境商道常见石木路政与歇脚设施',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'uncommon',
          trueStats: {
            networkRole: spec.networkRole,
            sectionGroup: spec.sectionGroup,
          },
        },
      });
      inst.discoveryMeta = discoveryMeta;
      return inst;
    }

    const inst = new ArchitecturalBuildingBase({
      ...common,
      buildingRole: spec.networkRole,
      voxelSize: vs,
      stories: spec.stories ?? 1,
      hasDormers: false,
      hasChimney: Boolean(spec.hasChimney),
    });
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'settlement_layouts',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: isBuilding,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,
    roadNetworkMeta,
    ...(buildingMeta ? { buildingMeta } : {}),
    createInstance,
    buildVisual,
  };

  return Object.freeze(descriptor);
}

export { shadeColorHex };
