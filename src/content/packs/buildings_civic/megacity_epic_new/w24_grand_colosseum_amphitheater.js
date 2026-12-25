/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_grand_colosseum_amphitheater.js
 * Grand Colosseum Amphitheater (mc_grand_colosseum_amphitheater)
 * True 0.0625m (16 voxels/m) 16-Bay Modular Classical Mastercraft Rebuild.
 *
 * Monumental elliptical Roman amphitheater (53.625m x 30.75m x 46.125m) fusing
 * OPT4_CLASSICAL_COLONNADE_COFFERED and OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN:
 * - 16 straight-faceted classical arcade bays placed along the exact 53.625m x 46.125m ellipse
 *   at true 0.0625m resolution (eliminating curved-wall jagged voxel stairsteps & keeping LOD0
 *   lean, crisp, and greedy-mesher optimal)
 * - 3-step dark basalt foundation plinth anchored at y = 0
 * - 3 stacked exterior vaulted arcade orders (Doric, Ionic, Corinthian) with engaged half-columns,
 *   carved semicircular arches, projecting voussoirs, brass keystones, balustrades, and dentil cornices
 * - 4th-tier pierced diamond travertine latticework with lush terraced hanging gardens, golden
 *   blossom accents, cascading ivy vines, and gilded bronze finial urns
 * - Crown timber-and-brass Velarium Masts rising to 30.75m with sweeping draped catenary crimson
 *   sun-awning sails trimmed in gilded bronze
 * - 3-tier stepped travertine Cavea seating bowl with bronze-railed praecinctiones walkways,
 *   radial staircases, podium wall, and cardinal gladiator portals with wrought-iron portcullises
 * - Sunlit raked-sand arena floor with concentric travertine combat rings & hypogeum hatches
 * - Dedicated un-mirrored North (-Z) Imperial Box (Pulvinar) with crimson canopy, throne & braziers
 *
 * Strictly zero `three` imports, zero top-level sync builds, zero `matte_voxel`, zero static water,
 * orthogonal face-tangent `paint()` masonry, exact `VS = 0.0625m`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_grand_colosseum_amphitheater';
export const entryId = id;
export const category = 'buildings_civic';
export const name = 'Grand Colosseum Amphitheater';

const VS = 0.0625; // 16 voxels/m exact unified building resolution

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'fabric',
  'brass',
  'iron',
  'timber',
  'foliage',
  'emissive_rune',
  'tile',
]);

// Rich Mediterranean classical palette (zero cyan/blue static water look, RGB <= 0xf0)
const PAL = Object.freeze({
  travBase: 0xd4c6aa,
  travLight: 0xe6dbc4,
  travWarm: 0xc2b090,
  travShade: 0xa69478,
  basaltDark: 0x3b3c40,
  basaltMid: 0x4f5157,
  basaltTrim: 0x676a72,
  sandMain: 0xd9be8a,
  sandLight: 0xe4cda0,
  sandShade: 0xc2a470,
  crimsonMain: 0x9e232a,
  crimsonDark: 0x73181e,
  brassGold: 0xc99c42,
  brassBright: 0xe0ba62,
  ironDark: 0x2c2f36,
  timberDark: 0x5c3c22,
  timberMid: 0x734d2e,
  foliageDark: 0x2c5227,
  foliageMain: 0x3e6e33,
  foliageLight: 0x588a40,
  blossomGold: 0xd99b2e,
  terraRoof: 0x9c4534,
  flameGlow: 0xffaa38,
});

const BAY_COUNT = 16;
const HALF_X_M = 26.8125;
const HALF_Z_M = 23.0625;
const HEIGHT_M = 30.75;

// Pre-built greedy-mesh-friendly orthogonal surface painters (ZERO u = x+z diagonal stripes)
const pTravXY = paint('ashlar', PAL.travBase, { plane: 'xy', courseH: 12, blockW: 24, variance: 0.032, mortar: false });
const pTravZY = paint('ashlar', PAL.travBase, { plane: 'zy', courseH: 12, blockD: 24, variance: 0.032, mortar: false });
const pTravXZ = paint('ashlar', PAL.travBase, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.03, mortar: false });
const pTravLightXY = paint('ashlar', PAL.travLight, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.025, mortar: false });
const pTravLightZY = paint('ashlar', PAL.travLight, { plane: 'zy', courseH: 10, blockD: 22, variance: 0.025, mortar: false });
const pTravLightXZ = paint('ashlar', PAL.travLight, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.025, mortar: false });
const pTravWarmXY = paint('ashlar', PAL.travWarm, { plane: 'xy', courseH: 12, blockW: 22, variance: 0.03, mortar: false });
const pTravWarmZY = paint('ashlar', PAL.travWarm, { plane: 'zy', courseH: 12, blockD: 22, variance: 0.03, mortar: false });
const pTravWarmXZ = paint('ashlar', PAL.travWarm, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.03, mortar: false });
const pBasaltXY = paint('ashlar', PAL.basaltDark, { plane: 'xy', courseH: 10, blockW: 24, variance: 0.035, mortar: false });
const pBasaltZY = paint('ashlar', PAL.basaltDark, { plane: 'zy', courseH: 10, blockD: 24, variance: 0.035, mortar: false });
const pBasaltXZ = paint('ashlar', PAL.basaltMid, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.032, mortar: false });
const pSandXZ = paint('plaster', PAL.sandMain, { plane: 'xz', variance: 0.03 });
const pTimberXY = paint('timber', PAL.timberDark, { plane: 'xy', plankW: 6, plankLen: 24, variance: 0.035, mortar: false });
const pTimberZY = paint('timber', PAL.timberDark, { plane: 'zy', plankW: 6, plankLen: 24, variance: 0.035, mortar: false });
const pTimberXZ = paint('timber', PAL.timberMid, { plane: 'xz', plankW: 6, plankLen: 24, variance: 0.035, mortar: false });
const pCrimsonXZRaw = paint('silk', PAL.crimsonMain, { plane: 'xz', variance: 0.032 });
const pCrimsonXYRaw = paint('silk', PAL.crimsonMain, { plane: 'xy', variance: 0.032 });
const pTerraXZ = paint('tile', PAL.terraRoof, { plane: 'xz', courseH: 8, blockW: 12, variance: 0.04, mortar: false });
const pFoliageRaw = paint('plaster', PAL.foliageMain, { variance: 0.05 });
const pBrassRaw = paint('metal', PAL.brassGold, { variance: 0.03 });
const pIronRaw = paint('metal', PAL.ironDark, { variance: 0.03 });

// Greedy-mesh-friendly quantized wrappers (preserve crisp tone variation while merging large quads)
const pCrimsonXZ = (x, y, z) => pCrimsonXZRaw(x & ~7, y & ~3, z & ~7);
const pCrimsonXY = (x, y, z) => pCrimsonXYRaw(x & ~7, y & ~3, z & ~7);
const pFoliage = (x, y, z) => pFoliageRaw(x & ~3, y & ~3, z & ~3);
const pBrass = (x, y, z) => pBrassRaw(x & ~3, y & ~3, z & ~3);
const pIron = (x, y, z) => pIronRaw(x & ~3, y & ~3, z & ~3);

const BRUSH_TRAV = { xy: pTravXY, zy: pTravZY, xz: pTravXZ };
const BRUSH_LIGHT = { xy: pTravLightXY, zy: pTravLightZY, xz: pTravLightXZ };
const BRUSH_WARM = { xy: pTravWarmXY, zy: pTravWarmZY, xz: pTravWarmXZ };
const BRUSH_BASALT = { xy: pBasaltXY, zy: pBasaltZY, xz: pBasaltXZ };
const BRUSH_TIMBER = { xy: pTimberXY, zy: pTimberZY, xz: pTimberXZ };

export const bounds = Object.freeze({
  min: Object.freeze({ x: -HALF_X_M, y: 0.0, z: -HALF_Z_M }),
  max: Object.freeze({ x: HALF_X_M, y: HEIGHT_M, z: HALF_Z_M }),
});

export const plinth = Object.freeze({
  baseY: 0.0,
  heightM: 1.875,
  footprintShape: 'elliptical_16_bay_plinth',
  material: 'stone',
  grounded: true,
});

export const slopeBearing = Object.freeze({
  mode: 'elliptical_ring_foundation',
  maxGradeDeg: 8,
  skirtDepthMeters: 1.0,
});

export const fluidContainers = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  styleCodes: Object.freeze(['OPT4_CLASSICAL_COLONNADE_COFFERED', 'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN']),
  dryOnly: true,
  ports: Object.freeze([
    Object.freeze({ id: 'south_triumphal_gate', kind: 'road', at: Object.freeze([0.0, 0.0, HALF_Z_M]) }),
    Object.freeze({ id: 'north_triumphal_gate', kind: 'road', at: Object.freeze([0.0, 0.0, -HALF_Z_M]) }),
    Object.freeze({ id: 'east_gladiator_gate', kind: 'road', at: Object.freeze([HALF_X_M, 0.0, 0.0]) }),
    Object.freeze({ id: 'west_gladiator_gate', kind: 'road', at: Object.freeze([-HALF_X_M, 0.0, 0.0]) }),
  ]),
});

export const megacitySpec = Object.freeze({
  archetype: 'grand_colosseum_amphitheater',
  tier: 'EPIC_LANDMARK',
  voxelSizeMeters: VS,
  envelopeM: Object.freeze({ w: HALF_X_M * 2, h: HEIGHT_M, d: HALF_Z_M * 2 }),
  arcadeTiers: 3,
  bayCount: BAY_COUNT,
  hasHangingGardenAttic: true,
  hasVelariumAwnings: true,
  hasImperialBox: true,
  hasStaticWaterVoxels: false,
});

function paintBox(g, x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar', weatherLow = false) {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    const isTopBot = y === ay || y === by;
    for (let z = az; z <= bz; z += 1) {
      const isZFace = z === az || z === bz;
      for (let x = ax; x <= bx; x += 1) {
        const isXFace = x === ax || x === bx;
        const fn = (isTopBot && !isXFace && !isZFace)
          ? brush.xz
          : (isXFace && !isZFace)
            ? brush.zy
            : brush.xy;
        let col = fn(x, y, z);
        if (weatherLow && y <= 40) {
          col = shadeColorHex(col, y <= 32 ? 0.88 : 0.94, -0.01);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) return null;
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

/**
 * Clone a built handle with exact rigid Y-rotation `(cosA, sinA)` or mirror `(mirrorX, mirrorZ)`
 * baked directly into vertex positions & normals so every child stays at `rotation: [0, 0, 0]`.
 */
function transformHandle(srcHandle, newAssetId, { rotY = 0, mirrorX = false, mirrorZ = false } = {}) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const cosA = Math.cos(rotY);
  const sinA = Math.sin(rotY);
  const hasRot = Math.abs(rotY) > 1e-9;
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    const srcPos = buf.positions;
    const srcNrm = buf.normals;
    const positions = new Float32Array(srcPos.length);
    const normals = new Float32Array(srcNrm.length);
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;

    for (let i = 0; i < srcPos.length; i += 3) {
      let x = mirrorX ? -srcPos[i] : srcPos[i];
      const y = srcPos[i + 1];
      let z = mirrorZ ? -srcPos[i + 2] : srcPos[i + 2];

      let nx = mirrorX ? -srcNrm[i] : srcNrm[i];
      const ny = srcNrm[i + 1];
      let nz = mirrorZ ? -srcNrm[i + 2] : srcNrm[i + 2];

      if (hasRot) {
        const rx = x * cosA + z * sinA;
        const rz = -x * sinA + z * cosA;
        x = rx;
        z = rz;
        const rnx = nx * cosA + nz * sinA;
        const rnz = -nx * sinA + nz * cosA;
        nx = rnx;
        nz = rnz;
      }

      positions[i] = x;
      positions[i + 1] = y;
      positions[i + 2] = z;
      normals[i] = nx;
      normals[i + 1] = ny;
      normals[i + 2] = nz;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }

    if (flipWinding && indices && indices.length) {
      for (let i = 0; i < indices.length; i += 3) {
        const tmp = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = tmp;
      }
    }

    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: colors, itemSize: 3, count: buf.vertexCount },
        },
        index: indices ? { array: indices, count: indices.length } : null,
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const partBounds = {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: partBounds,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };
  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: partBounds,
    stats: srcHandle.stats,
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Helper to carve a clean semicircular arch opening + proud travertine voussoir ring + brass keystone
 * through a straight bay wall facing +Z.
 */
function buildArcadeOrder(g, { cx, yBot, yTop, corniceTop, zOut, zIn, archHalfW, archSpring, archRise, parapetTop, hasLantern, isCorinthian }) {
  const dimX = g.dimX;
  const W = dimX - 1;

  // Main outer & inner structural masonry wall enclosing ambulatory gallery
  paintBox(g, 0, yBot, zOut - 18, W, yTop, zOut, BRUSH_TRAV, 'ashlar', yBot <= 32);
  paintBox(g, 0, yBot, zIn, W, yTop, zIn + 14, BRUSH_WARM, 'ashlar');
  // Radial side pier walls connecting outer wall to inner ambulatory wall (mitering cleanly at +-11.25 deg)
  paintBox(g, 0, yBot, zIn, cx - archHalfW - 4, yTop, zOut, BRUSH_TRAV, 'ashlar');
  paintBox(g, cx + archHalfW + 4, yBot, zIn, W, yTop, zOut, BRUSH_TRAV, 'ashlar');
  // Vaulted ambulatory ceiling slab
  paintBox(g, 0, yTop - 10, zIn, W, yTop, zOut, BRUSH_WARM, 'ashlar');

  // Carve deep semicircular archway straight through outer & inner walls
  g.clearBox(cx - archHalfW, yBot, zIn - 1, cx + archHalfW, archSpring, zOut + 1);
  for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
    const h = Math.round(archRise * Math.sqrt(Math.max(0, 1 - (dx / archHalfW) * (dx / archHalfW))));
    if (h > 0) {
      g.clearBox(cx + dx, archSpring, zIn - 1, cx + dx, archSpring + h, zOut + 1);
    }
  }

  // Carved radial travertine voussoir ring & proud gilded brass keystone on outer +Z face
  const rOut = archHalfW + 6;
  for (let dx = -rOut; dx <= rOut; dx += 1) {
    const hIn = Math.abs(dx) <= archHalfW
      ? Math.ceil(archRise * Math.sqrt(Math.max(0, 1 - (dx / archHalfW) * (dx / archHalfW))))
      : 0;
    const hOut = Math.round((archRise + 6) * Math.sqrt(Math.max(0, 1 - (dx / rOut) * (dx / rOut))));
    const isKey = Math.abs(dx) <= 4;
    if (hOut >= hIn) {
      if (isKey) {
        g.box(cx + dx, archSpring + hIn, zOut - 2, cx + dx, Math.min(yTop, archSpring + hOut + 3), zOut + 3, pBrass, 'brass');
      } else {
        paintBox(g, cx + dx, archSpring + hIn, zOut - 2, cx + dx, Math.min(yTop, archSpring + hOut), zOut + 2, BRUSH_LIGHT, 'ashlar');
      }
    }
  }
  // Carved impost ledges at arch springing line
  paintBox(g, cx - archHalfW - 8, archSpring - 4, zIn, cx - archHalfW, archSpring, zOut + 2, BRUSH_LIGHT, 'ashlar');
  paintBox(g, cx + archHalfW, archSpring - 4, zIn, cx + archHalfW + 8, archSpring, zOut + 2, BRUSH_LIGHT, 'ashlar');

  // Carved travertine balustrade parapet in upper arcade bays (Tiers 2 & 3)
  if (parapetTop > yBot) {
    paintBox(g, cx - archHalfW, yBot, zOut - 10, cx + archHalfW, yBot + 4, zOut - 2, BRUSH_LIGHT, 'ashlar');
    paintBox(g, cx - archHalfW, parapetTop - 3, zOut - 10, cx + archHalfW, parapetTop, zOut - 1, BRUSH_LIGHT, 'ashlar');
    for (let bx = cx - archHalfW + 4; bx <= cx + archHalfW - 4; bx += 8) {
      paintBox(g, bx - 1, yBot + 4, zOut - 8, bx + 1, parapetTop - 3, zOut - 3, BRUSH_TRAV, 'ashlar');
    }
  }

  // Engaged classical half-columns flanking the arch on both pier shoulders
  for (const colX of [10, W - 10]) {
    // Moulded column plinth base
    paintBox(g, colX - 8, yBot, zOut, colX + 8, yBot + 10, zOut + 8, BRUSH_LIGHT, 'ashlar');
    // Engaged shaft with subtle bevel
    paintBox(g, colX - 6, yBot + 11, zOut, colX + 6, yTop - 10, zOut + 6, BRUSH_TRAV, 'ashlar');
    paintBox(g, colX - 4, yBot + 11, zOut + 6, colX + 4, yTop - 10, zOut + 8, BRUSH_LIGHT, 'ashlar');
    // Classical capital (gilded Corinthian collar on Tier 3)
    paintBox(g, colX - 8, yTop - 9, zOut, colX + 8, yTop, zOut + 9, BRUSH_LIGHT, 'ashlar');
    if (isCorinthian) {
      g.box(colX - 8, yTop - 6, zOut + 1, colX + 8, yTop - 3, zOut + 9, pBrass, 'brass');
    }
  }

  // Warm glowing wrought-iron lantern hanging inside Tier 1 ground arch vault
  if (hasLantern) {
    const ly = archSpring + archRise - 18;
    g.box(cx - 1, ly + 8, zOut - 12, cx + 1, archSpring + archRise, zOut - 10, pIron, 'iron');
    g.box(cx - 3, ly + 6, zOut - 14, cx + 3, ly + 8, zOut - 8, pIron, 'iron');
    g.box(cx - 2, ly, zOut - 13, cx + 2, ly + 5, zOut - 9, PAL.flameGlow, 'emissive_rune');
    g.box(cx - 3, ly - 2, zOut - 14, cx + 3, ly, zOut - 8, pBrass, 'brass');
  }

  // Projecting Classical Entablature, Frieze with Bronze Rosettes, Dentils & Cornice
  const cMid = yTop + 5;
  const cUpper = yTop + 9;
  // Architrave + Frieze
  paintBox(g, 0, yTop + 1, zIn, W, cMid, zOut + 4, BRUSH_TRAV, 'ashlar');
  paintBox(g, 0, cMid + 1, zIn, W, cUpper, zOut + 6, BRUSH_LIGHT, 'ashlar');
  // Bronze rosettes mounted on frieze above engaged columns & keystone
  for (const rx of [10, cx, W - 10]) {
    g.box(rx - 3, yTop + 3, zOut + 4, rx + 3, cMid + 1, zOut + 6, pBrass, 'brass');
  }
  // Crisp classical dentil blocks beneath cornice overhang
  for (let dx = 4; dx <= W - 4; dx += 8) {
    paintBox(g, dx, cMid + 1, zOut + 6, dx + 3, cUpper, zOut + 9, BRUSH_LIGHT, 'ashlar');
  }
  // Bold projecting upper cornice corona
  paintBox(g, 0, cUpper + 1, zIn, W, corniceTop, zOut + 11, BRUSH_LIGHT, 'ashlar');
}

/**
 * Module 1: Lower Exterior Arcade Bay (Basalt 3-Step Plinth + Tier 1 Doric + Tier 2 Ionic).
 * Grid: 176 (11.0m W) x 256 (16.0m H, y=0..16.0m) x 104 (6.5m D).
 * Outer wall face aligned at z_local = 84; plinth steps protrude to z_local = 103.
 */
function buildBayArcadeLower(options) {
  const dimX = 176;
  const dimY = 256; // y = 0..255 (16.0m)
  const dimZ = 104;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = Math.floor(dimX * 0.5); // 88
  const zOut1 = 82;
  const zIn1 = 10;

  // 1. 3-Step Monumental Dark Basalt Foundation Plinth (y = 0..29)
  paintBox(g, 0, 0, 0, dimX - 1, 9, 103, BRUSH_BASALT, 'stone');
  paintBox(g, 0, 10, 0, dimX - 1, 19, 96, BRUSH_BASALT, 'stone');
  paintBox(g, 0, 20, 0, dimX - 1, 27, 89, BRUSH_BASALT, 'stone');
  // Pale travertine plinth water-table torus
  paintBox(g, 0, 28, 0, dimX - 1, 29, 86, BRUSH_LIGHT, 'ashlar');

  // 2. Tier 1 Ground Doric Arcade Order (y = 30..135) + Cornice 1 (136..149)
  buildArcadeOrder(g, {
    cx,
    yBot: 30,
    yTop: 135,
    corniceTop: 149,
    zOut: zOut1,
    zIn: zIn1,
    archHalfW: 42,
    archSpring: 86,
    archRise: 34,
    parapetTop: 0,
    hasLantern: true,
    isCorinthian: false,
  });

  // 3. Tier 2 Mid Ionic Arcade Order (y = 150..241, setback 6 vox) + Cornice 2 (242..255)
  buildArcadeOrder(g, {
    cx,
    yBot: 150,
    yTop: 241,
    corniceTop: 255,
    zOut: zOut1 - 6,
    zIn: zIn1,
    archHalfW: 40,
    archSpring: 198,
    archRise: 30,
    parapetTop: 165,
    hasLantern: false,
    isCorinthian: false,
  });

  if (options?.inspectGrid) {
    if (!options._rootInspected) {
      options._rootInspected = true;
      options.inspectGrid(g, 'root');
    } else {
      options.inspectGrid(g, 'bay_arcade_lower');
    }
  }

  const occ = measureOccupied(g);
  const handle = buildCraftAssetHandle(`${id}_bay_arcade_lower`, g, {
    lodLevel: options?.lodLevel ?? 0,
    aoStrength: 0.9,
    heightGroundShade: 0.07,
    pivotOrigin: 'feet_bottom_center',
  });
  return { handle, occ, refZ: 103 };
}

/**
 * Module 2: Upper Exterior Arcade Bay (Tier 3 Corinthian + Tier 4 Hanging Garden Lattice
 * + Crown Timber/Brass Velarium Masts + Sweeping Catenary Crimson Sun-Awnings).
 * Grid: 176 (11.0m W) x 236 (14.75m H, world y = 16.0..30.75m) x 148 (9.25m D).
 * Local z aligns with Module 1 via `z_local_upper = z_local_lower + 44`.
 */
function buildBayArcadeUpper(options) {
  const dimX = 176;
  const dimY = 236; // 256 + 236 = 492 vox = exact 30.75m!
  const dimZ = 148;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = Math.floor(dimX * 0.5); // 88
  const zShift = 44; // Extra inward depth for overhanging crimson Velarium sun-awning!
  const zOut3 = 70 + zShift; // 114 (setback 12 vox from Tier 1)
  const zIn3 = 10 + zShift; // 54

  // 1. Tier 3 Corinthian Arcade Order (local y = 0..87 -> world y = 256..343) + Cornice 3 (88..101 -> 344..357)
  buildArcadeOrder(g, {
    cx,
    yBot: 0,
    yTop: 87,
    corniceTop: 101,
    zOut: zOut3,
    zIn: zIn3,
    archHalfW: 38,
    archSpring: 46,
    archRise: 28,
    parapetTop: 15,
    hasLantern: false,
    isCorinthian: true,
  });

  // 2. Tier 4 Attic Travertine Lattice & Hanging Garden Terrace (local y = 102..177 -> world y = 358..433)
  const zAtticOut = zOut3 - 6; // 108
  const zAtticIn = zIn3 - 4; // 50
  const yAttBot = 102;
  const yAttTop = 177;

  // Attic base deck & heavy crown entablature
  paintBox(g, 0, yAttBot, zAtticIn, dimX - 1, yAttBot + 8, zAtticOut + 6, BRUSH_TRAV, 'ashlar');
  paintBox(g, 0, yAttTop - 7, zAtticIn, dimX - 1, yAttTop, zAtticOut + 7, BRUSH_LIGHT, 'ashlar');

  // Heavy attic corner & flanking pilasters (y = 110..170)
  for (const [px0, px1] of [[0, 22], [dimX - 23, dimX - 1]]) {
    paintBox(g, px0, yAttBot + 8, zAtticIn, px1, yAttTop - 7, zAtticOut + 2, BRUSH_LIGHT, 'ashlar');
    g.box(px0, yAttTop - 13, zAtticOut, px1, yAttTop - 10, zAtticOut + 3, pBrass, 'brass');
  }
  // Intermediate attic framing piers
  for (const px of [58, dimX - 59]) {
    paintBox(g, px - 4, yAttBot + 8, zAtticOut - 6, px + 4, yAttTop - 7, zAtticOut + 1, BRUSH_LIGHT, 'ashlar');
  }

  // Pierced Diamond Travertine Latticework Screen across Attic Bays (2-vox crisp stone bars for clean greedy merge)
  for (let y = yAttBot + 9; y <= yAttTop - 8; y += 2) {
    const gv = (y - yAttBot) >> 1;
    const yEnd = Math.min(yAttTop - 8, y + 1);
    for (let x = 23; x <= dimX - 24; x += 2) {
      const gx = x >> 1;
      const xEnd = Math.min(dimX - 24, x + 1);
      const d1 = ((gx + gv) % 8 + 8) % 8;
      const d2 = ((gx - gv) % 8 + 8) % 8;
      if (d1 < 2 || d2 < 2) {
        g.box(x, y, zAtticOut - 5, xEnd, yEnd, zAtticOut, pTravLightXY(x & ~7, y & ~7, zAtticOut), 'ashlar');
      } else if (y <= yAttBot + 30) {
        g.box(x, y, zAtticOut - 10, xEnd, yEnd, zAtticOut - 7, pFoliage(x, y, zAtticOut), 'foliage');
      }
    }
  }
  // Inner attic arched walkway backing overlooking the cavea
  paintBox(g, 0, yAttBot + 8, zAtticIn, dimX - 1, yAttTop - 7, zAtticIn + 8, BRUSH_WARM, 'ashlar');
  g.clearBox(cx - 34, yAttBot + 16, zAtticIn - 1, cx + 34, yAttTop - 16, zAtticIn + 9);

  // Lush Hanging Garden Planter Beds & Cascading Ivy Vines draping gracefully over Cornice 3!
  paintBox(g, 18, yAttBot + 1, zAtticOut + 1, dimX - 19, yAttBot + 9, zAtticOut + 10, BRUSH_LIGHT, 'ashlar');
  // Continuous terraced garden shrubs along the planter bed (quantized 8-vox hedges for crisp greedy merge)
  for (let x = 20; x <= dimX - 21; x += 8) {
    const waveH = Math.round(14 + Math.sin(x * 0.14) * 4 + Math.cos(x * 0.07) * 3);
    const xEnd = Math.min(dimX - 21, x + 7);
    g.box(x, yAttBot + 8, zAtticOut + 1, xEnd, yAttBot + 8 + waveH, zAtticOut + 11, pFoliage, 'foliage');
    if (x % 16 === 0) {
      g.box(x + 2, yAttBot + 12 + Math.floor(waveH * 0.5), zAtticOut + 10, Math.min(xEnd, x + 5), yAttBot + 14 + Math.floor(waveH * 0.5), zAtticOut + 12, PAL.blossomGold, 'foliage');
    }
  }
  // Asymmetric cascading ivy drapes spilling down below Cornice 3 onto Tier 3 facade
  for (const [vx, vLen, vHalfW] of [[32, 30, 5], [64, 22, 4], [110, 34, 6], [142, 24, 4]]) {
    for (let dy = 0; dy < vLen; dy += 4) {
      const hw = Math.max(2, Math.round(vHalfW * (1 - (dy / vLen) * 0.65)));
      g.box(vx - hw, yAttBot - dy - 3, zOut3 + 1, vx + hw, yAttBot - dy, zOut3 + 6, pFoliage, 'foliage');
    }
  }

  // 3. Crown Velarium Timber/Brass Masts (to exact y = 235 -> world 30.75m!) & Sweeping Crimson Sun-Awnings
  // Twin tall Velarium Masts seated in gilded bronze sockets on each bay's flank piers
  for (const mx of [14, dimX - 15]) {
    // Bronze mounting corbel socket on outer attic crown
    g.box(mx - 5, yAttTop - 16, zAtticOut + 1, mx + 5, yAttTop - 4, zAtticOut + 9, pBrass, 'brass');
    // Tall mast shaft rising to exact top (local y = 235 -> world y = 491 -> 30.75m!)
    paintBox(g, mx - 4, yAttTop - 4, zAtticOut - 1, mx + 4, dimY - 10, zAtticOut + 7, BRUSH_TIMBER, 'timber');
    // Brass binding rings along mast
    for (const ry of [188, 206, 222]) {
      g.box(mx - 5, ry, zAtticOut - 2, mx + 5, ry + 2, zAtticOut + 8, pBrass, 'brass');
    }
    // Gilded bronze finial orb atop mast reaching exact dimY - 1 (235)
    g.box(mx - 4, dimY - 9, zAtticOut - 1, mx + 4, dimY - 3, zAtticOut + 7, pBrass, 'brass');
    g.box(mx - 2, dimY - 2, zAtticOut + 1, mx + 2, dimY - 1, zAtticOut + 5, PAL.brassBright, 'brass');
  }
  // Central gilded bronze urn finial atop attic cornice
  g.box(cx - 5, yAttTop + 1, zAtticOut - 3, cx + 5, yAttTop + 7, zAtticOut + 5, pTravLightXY, 'ashlar');
  g.box(cx - 4, yAttTop + 8, zAtticOut - 2, cx + 4, yAttTop + 16, zAtticOut + 4, pBrass, 'brass');

  // Sweeping Draped Catenary CRIMSON VELARIUM SUN-AWNING SAILS cantilevered inward over the cavea!
  // Uses smooth 4-vox catenary panel bands for razor-sharp awning folds & ultra-lean greedy meshing.
  const zVelOuter = zAtticOut - 2; // 106
  const zVelInner = 4;
  const velDepth = zVelOuter - zVelInner; // 102 vox (6.375m bold overhanging crimson canopy!)
  // Side timber spar booms projecting inward from both masts to carry the crimson awning
  for (const mx of [14, dimX - 15]) {
    for (let z = zVelInner; z <= zVelOuter; z += 4) {
      const tZ = (z - zVelInner) / velDepth;
      const boomY = Math.round((192 + tZ * 28) * 0.5) * 2;
      g.box(mx - 2, boomY, z, mx + 2, boomY + 3, Math.min(zVelOuter, z + 3), pTimberZY, 'timber');
    }
  }
  // Draped crimson fabric awning with catenary sag & gilded bronze borders
  for (let z = zVelInner; z <= zVelOuter; z += 4) {
    const tZ = (z - zVelInner) / velDepth;
    const sideInset = Math.round(((1 - tZ) * 20) * 0.25) * 4;
    const x0 = 15 + sideInset;
    const x1 = dimX - 16 - sideInset;
    const halfSpan = Math.max(1, (x1 - x0) * 0.5);
    const baseY = 192 + tZ * 28;
    const isEdgeBand = z <= zVelInner + 6 || z >= zVelOuter - 6;
    const zEnd = Math.min(zVelOuter, z + 3);

    for (let x = x0; x <= x1; x += 4) {
      const u = (x - cx) / halfSpan;
      const sag = Math.round((10 * Math.max(0, 1 - u * u)) * 0.5) * 2;
      const sy = Math.round((baseY - sag) * 0.5) * 2;
      const xEnd = Math.min(x1, x + 3);
      const isSideTrim = x <= x0 + 4 || x >= x1 - 4;
      const isCenterRib = Math.abs(x - cx) <= 3;
      const col = (isEdgeBand || isSideTrim) ? pBrass : (isCenterRib ? pTimberXZ : pCrimsonXZ);
      const mat = (isEdgeBand || isSideTrim) ? 'brass' : (isCenterRib ? 'timber' : 'fabric');
      g.box(x, sy, z, xEnd, sy + 2, zEnd, col, mat);
    }
  }

  options?.inspectGrid?.(g, 'bay_arcade_upper');

  const occ = measureOccupied(g);
  const handle = buildCraftAssetHandle(`${id}_bay_arcade_upper`, g, {
    lodLevel: options?.lodLevel ?? 0,
    aoStrength: 0.9,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });
  return { handle, occ, refZ: 103 + zShift };
}

/**
 * Module 3: Trapezoidal 3-Tier Classical Cavea Seating Bowl + Podium Wall + Gladiator Portal.
 * Fits directly behind each straight arcade bay (`z_local = 143` joins `bay_arcade_lower` inner wall).
 * Grid: 172 (10.75m W) x 240 (15.0m H, world y = 0..15.0m) x 144 (9.0m radial depth).
 */
function buildBayCaveaWedge(options, isCardinal = false) {
  const dimX = 172;
  const dimY = 240; // world y = 0..239 (15.0m)
  const dimZ = 144; // z = 143 joins inner arcade ring; z = 0..22 is arena podium wall!
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = Math.floor(dimX * 0.5); // 86

  // Helper: trapezoidal half-width tapering inward at 11.25 deg (+4 vox margin for zero gaps)
  const halfWAtZ = (z) => {
    const inwardDist = (dimZ - 1) - z;
    return Math.min(cx, Math.max(30, Math.round(cx - inwardDist * 0.21 + 4)));
  };

  // 1. Grounded Foundation Base & Arena Podium Wall (z = 0..22, y = 0..98)
  for (let z = 0; z <= 22; z += 2) {
    const hw = halfWAtZ(z);
    // Basalt plinth footing
    paintBox(g, cx - hw, 0, z, cx + hw, 32, Math.min(22, z + 1), BRUSH_BASALT, 'stone');
    // Marble-faced travertine podium wall
    paintBox(g, cx - hw, 33, z, cx + hw, 84, Math.min(22, z + 1), BRUSH_TRAV, 'ashlar');
    // Moulded podium cornice coping
    paintBox(g, cx - hw, 85, z, cx + hw, 90, Math.min(22, z + 1), BRUSH_LIGHT, 'ashlar');
  }
  // Bronze protective parapet railing along inner arena podium rim (z = 1..4, y = 91..99)
  const rimHW = halfWAtZ(2);
  g.box(cx - rimHW, 97, 1, cx + rimHW, 99, 4, pBrass, 'brass');
  for (let rx = cx - rimHW + 4; rx <= cx + rimHW - 4; rx += 12) {
    g.box(rx - 1, 91, 1, rx + 1, 97, 4, pBrass, 'brass');
  }

  // 2. Stepped 3-Tier Roman Cavea Seating Bowl (z = 23..143, 15 crisp steps rising y = 92..232)
  const stepCount = 15;
  const stepDepth = 8; // 15 * 8 = 120 vox (z = 23..142)
  for (let s = 0; s < stepCount; s += 1) {
    const z0 = 23 + s * stepDepth;
    const z1 = Math.min(dimZ - 1, z0 + stepDepth - 1);
    const yTop = 96 + s * 9;
    const yBot = Math.max(0, yTop - 22); // Lean vaulted seating shell!
    const hw = halfWAtZ(z0);
    const isPraecinctio = s === 5 || s === 10;

    // Vaulted undercroft support ribs at bay flanks grounded to y = 0
    paintBox(g, cx - hw, 0, z0, cx - hw + 10, yBot, z1, BRUSH_WARM, 'ashlar');
    paintBox(g, cx + hw - 10, 0, z0, cx + hw, yBot, z1, BRUSH_WARM, 'ashlar');

    // Seating bench riser & sunlit travertine tread
    paintBox(g, cx - hw, yBot, z0, cx + hw, yTop - 3, z1, BRUSH_WARM, 'ashlar');
    paintBox(g, cx - hw, yTop - 2, z0, cx + hw, yTop, z1, isPraecinctio ? BRUSH_LIGHT : BRUSH_TRAV, 'ashlar');

    // Bronze divider rail along praecinctio walkways
    if (isPraecinctio) {
      g.box(cx - hw, yTop + 6, z0, cx + hw, yTop + 8, z0 + 2, pBrass, 'brass');
      for (let bx = cx - hw + 6; bx <= cx + hw - 6; bx += 14) {
        g.box(bx - 1, yTop + 1, z0, bx + 1, yTop + 6, z0 + 2, pBrass, 'brass');
      }
    }

    // Central radial stepped stone staircase (scalaria) climbing the cavea
    if (!isPraecinctio) {
      paintBox(g, cx - 7, yTop - 4, z0, cx + 7, yTop - 1, z0 + 3, BRUSH_LIGHT, 'ashlar');
    }
  }

  // 3. Cardinal Gladiator Triumphal Portal with Raised Wrought-Iron Portcullis & Braziers
  if (isCardinal) {
    const pHalfW = 20;
    const pSpring = 64;
    const pRise = 18;
    g.clearBox(cx - pHalfW, 30, 0, cx + pHalfW, pSpring, 34);
    for (let dx = -pHalfW; dx <= pHalfW; dx += 1) {
      const h = Math.round(pRise * Math.sqrt(Math.max(0, 1 - (dx / pHalfW) * (dx / pHalfW))));
      if (h > 0) g.clearBox(cx + dx, pSpring, 0, cx + dx, pSpring + h, 34);
    }
    // Raised wrought-iron portcullis grille inside gladiator gate
    for (let px = cx - pHalfW + 3; px <= cx + pHalfW - 3; px += 5) {
      g.box(px, 56, 6, px + 1, pSpring + pRise, 8, pIron, 'iron');
    }
    for (const py of [58, 66, 74]) {
      g.box(cx - pHalfW + 2, py, 6, cx + pHalfW - 2, py + 1, 8, pIron, 'iron');
    }
    // Twin glowing iron flame sconces flanking cardinal portal
    for (const sx of [cx - pHalfW - 6, cx + pHalfW + 6]) {
      g.box(sx - 2, 58, 0, sx + 2, 64, 3, pIron, 'iron');
      g.box(sx - 2, 65, 0, sx + 2, 70, 3, PAL.flameGlow, 'emissive_rune');
    }
  }

  options?.inspectGrid?.(g, isCardinal ? 'bay_cavea_cardinal' : 'bay_cavea_standard');

  const occ = measureOccupied(g);
  const handle = buildCraftAssetHandle(`${id}_${isCardinal ? 'cavea_card' : 'cavea_std'}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    aoStrength: 0.9,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });
  return { handle, occ };
}

/**
 * Module 4: Elliptical Sunlit Raked-Sand Arena Floor Quadrant (mirrored +-X, +-Z).
 * Grid: 224 (14.0m) x 32 (2.0m) x 184 (11.5m) -> covers entire interior oval floor seamlessly!
 */
function buildArenaFloorQuadrant(options) {
  const dimX = 224;
  const dimY = 32; // y = 0..29 (top sand at y = 29 -> 1.875m, matching plinth top!)
  const dimZ = 184;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const rx = 216;
  const rz = 176;

  for (let z = 0; z < dimZ; z += 1) {
    for (let x = 0; x < dimX; x += 1) {
      const nx = (x + 0.5) / rx;
      const nz = (z + 0.5) / rz;
      const r = Math.hypot(nx, nz);
      if (r > 1.0) continue;

      // Grounded stone sub-slab
      for (let y = 0; y <= 24; y += 1) {
        g.set(x, y, z, PAL.basaltDark, 'stone');
      }
      // Dressed sand layers + concentric arena combat rings + hypogeum timber trapdoors
      const isHatch =
        (x >= 36 && x <= 70 && z >= 20 && z <= 44) ||
        (x >= 96 && x <= 124 && z >= 58 && z <= 78);
      const isMedallion = Math.abs(Math.hypot(x, z) - 34) < 3.0;
      const isOuterRing = Math.abs(r - 0.72) < 0.02;

      for (let y = 25; y <= 29; y += 1) {
        if (isHatch && y >= 28) {
          const isRim = x === 36 || x === 70 || z === 20 || z === 44 || x === 96 || x === 124 || z === 58 || z === 78;
          g.set(x, y, z, isRim ? pIron(x, y, z) : pTimberXZ(x, y, z), isRim ? 'iron' : 'timber');
        } else if ((isMedallion || isOuterRing) && y === 29) {
          g.set(x, y, z, PAL.sandLight, 'sand');
        } else {
          g.set(x, y, z, pSandXZ(x, y, z), 'sand');
        }
      }
    }
  }

  options?.inspectGrid?.(g, 'arena_floor_quadrant');

  const occ = measureOccupied(g);
  const handle = buildCraftAssetHandle(`${id}_arena_floor_q`, g, {
    lodLevel: options?.lodLevel ?? 0,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const ox = +(((occ.minX + occ.maxX + 1) * 0.5) * VS).toFixed(5);
  const oz = +(((occ.minZ + occ.maxZ + 1) * 0.5) * VS).toFixed(5);
  return { handle, ox, oz };
}

/**
 * Module 5: Dedicated Un-Mirrored Hero Imperial Box (Pulvinar) overlooking North (-Z) Arena Rim.
 */
function buildImperialBoxPart(options) {
  const dimX = 112;
  const dimY = 176;
  const dimZ = 68;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = Math.floor(dimX * 0.5); // 56

  // 1. Solid grounded travertine Imperial Loggia Podium
  paintBox(g, 4, 0, 4, dimX - 5, 58, dimZ - 5, BRUSH_TRAV, 'ashlar');
  paintBox(g, 0, 59, 0, dimX - 1, 66, dimZ - 1, BRUSH_LIGHT, 'ashlar');
  // Draped Crimson Imperial Banner with Gold Fringe facing South (+Z) into Arena
  g.box(14, 22, dimZ - 4, dimX - 15, 62, dimZ - 1, pCrimsonXY, 'fabric');
  g.box(14, 18, dimZ - 4, dimX - 15, 22, dimZ - 1, pBrass, 'brass');
  g.box(14, 58, dimZ - 3, dimX - 15, 62, dimZ - 1, pBrass, 'brass');
  g.box(cx - 10, 34, dimZ - 3, cx + 10, 50, dimZ - 1, pBrass, 'brass');

  // 2. Open Imperial Loggia Balustrade, Tapestry Wall & 4 Fluted Corinthian Columns
  paintBox(g, 4, 67, dimZ - 7, dimX - 5, 76, dimZ - 3, BRUSH_LIGHT, 'ashlar');
  paintBox(g, 4, 67, 6, 9, 76, dimZ - 3, BRUSH_LIGHT, 'ashlar');
  paintBox(g, dimX - 10, 67, 6, dimX - 5, 76, dimZ - 3, BRUSH_LIGHT, 'ashlar');
  paintBox(g, 4, 67, 4, dimX - 5, 138, 12, BRUSH_WARM, 'ashlar');
  g.box(22, 74, 12, dimX - 23, 128, 14, pCrimsonXY, 'fabric');
  g.box(22, 74, 13, dimX - 23, 77, 15, pBrass, 'brass');
  g.box(22, 125, 13, dimX - 23, 128, 15, pBrass, 'brass');

  for (const colX of [10, 38, dimX - 39, dimX - 11]) {
    for (const colZ of [10, dimZ - 10]) {
      paintBox(g, colX - 4, 67, colZ - 4, colX + 4, 73, colZ + 4, BRUSH_LIGHT, 'ashlar');
      paintBox(g, colX - 3, 74, colZ - 3, colX + 3, 132, colZ + 3, BRUSH_TRAV, 'ashlar');
      g.box(colX - 5, 133, colZ - 5, colX + 5, 140, colZ + 5, pBrass, 'brass');
    }
  }

  // Carved Marble Dais & Gilded Imperial Throne
  paintBox(g, cx - 14, 67, 18, cx + 14, 73, 42, BRUSH_LIGHT, 'ashlar');
  g.box(cx - 8, 74, 20, cx + 8, 86, 36, pBrass, 'brass');
  g.box(cx - 7, 86, 20, cx + 7, 106, 24, pBrass, 'brass');
  g.box(cx - 5, 86, 24, cx + 5, 92, 34, pCrimsonXZ, 'fabric');

  // Twin Glowing Wrought-Iron & Bronze Imperial Braziers
  for (const bx of [22, dimX - 23]) {
    g.box(bx - 3, 67, dimZ - 18, bx + 3, 78, dimZ - 12, pIron, 'iron');
    g.box(bx - 5, 79, dimZ - 20, bx + 5, 84, dimZ - 10, pBrass, 'brass');
    g.box(bx - 3, 85, dimZ - 18, bx + 3, 93, dimZ - 12, PAL.flameGlow, 'emissive_rune');
  }

  // 3. Classical Coffered Entablature & Curved Crimson Imperial Canopy Roof
  paintBox(g, 0, 141, 0, dimX - 1, 148, dimZ - 1, BRUSH_LIGHT, 'ashlar');
  g.box(2, 144, 0, dimX - 3, 146, dimZ - 1, pBrass, 'brass');
  for (let ry = 0; ry <= 18; ry += 1) {
    const t = ry / 18;
    const insetX = Math.round(t * 28);
    const insetZ = Math.round(t * 18);
    const isTrim = ry === 0 || ry === 18 || ry % 6 === 0;
    const colFn = isTrim ? pBrass : (ry > 12 ? pTerraXZ : pCrimsonXZ);
    const mat = isTrim ? 'brass' : (ry > 12 ? 'tile' : 'fabric');
    g.box(2 + insetX, 149 + ry, 2 + insetZ, dimX - 3 - insetX, 149 + ry, dimZ - 3 - insetZ, colFn, mat);
  }
  g.box(cx - 10, 168, 30, cx + 10, 171, 38, pBrass, 'brass');
  g.box(cx - 3, 171, 32, cx + 3, 175, 36, PAL.brassBright, 'brass');

  options?.inspectGrid?.(g, 'imperial_box_pulvinar');

  const handle = buildCraftAssetHandle(`${id}_imperial_box_pulvinar`, g, {
    lodLevel: options?.lodLevel ?? 0,
    aoStrength: 0.9,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    name: 'imperial_box_pulvinar',
    localOffset: [0, +(30 * VS).toFixed(5), -9.75],
    handle,
  };
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export function build(ctx = {}) {
  const options = (ctx && typeof ctx === 'object')
    ? { ...ctx, _rootInspected: false }
    : { _rootInspected: false };

  // Build only 6 compact, razor-sharp 0.0625m modular archetypes!
  const bayLow = buildBayArcadeLower(options);
  const bayUp = buildBayArcadeUpper(options);
  const caveaStd = buildBayCaveaWedge(options, false);
  const caveaCard = buildBayCaveaWedge(options, true);
  const arenaQ = buildArenaFloorQuadrant(options);
  const impBox = buildImperialBoxPart(options);

  // Local Z offsets from each module's bounding-box center to the outer plinth chord reference line
  const lowCenterZ = (bayLow.occ.minZ + bayLow.occ.maxZ + 1) * 0.5;
  const lowDistInward = (bayLow.refZ + 1 - lowCenterZ) * VS; // Distance from outer plinth face to low center

  const upCenterZ = (bayUp.occ.minZ + bayUp.occ.maxZ + 1) * 0.5;
  const upDistInward = (bayUp.refZ + 1 - upCenterZ) * VS; // Exact aligned distance from outer plinth face to up center

  // Cavea wedge outer face (z = 143) stitches cleanly into inner arcade wall (z = 10 in low -> 94 vox inward from refZ 103)
  const caveaCenterZ = (caveaStd.occ.minZ + caveaStd.occ.maxZ + 1) * 0.5;
  const caveaDistInward = (93 + (144 - caveaCenterZ)) * VS;

  const specs = [];

  // Place 16 straight-faceted classical bays around the exact 53.625m x 46.125m ellipse!
  const stepAngle = (Math.PI * 2) / BAY_COUNT;
  const rxVert = (HALF_X_M - 0.34) / Math.cos(stepAngle * 0.5);
  const rzVert = (HALF_Z_M - 0.09) / Math.cos(stepAngle * 0.5);

  for (let k = 0; k < BAY_COUNT; k += 1) {
    const a0 = (k - 0.5) * stepAngle;
    const a1 = (k + 0.5) * stepAngle;
    const vx0 = rxVert * Math.cos(a0);
    const vz0 = rzVert * Math.sin(a0);
    const vx1 = rxVert * Math.cos(a1);
    const vz1 = rzVert * Math.sin(a1);

    // Midpoint of outer chord face & exact unit outward normal (nx, nz)
    const mx = (vx0 + vx1) * 0.5;
    const mz = (vz0 + vz1) * 0.5;
    const tx = vx1 - vx0;
    const tz = vz1 - vz0;
    const tLen = Math.hypot(tx, tz) || 1;
    // Right-hand outward normal pointing away from origin
    let nx = tz / tLen;
    let nz = -tx / tLen;
    if (nx * mx + nz * mz < 0) {
      nx = -nx;
      nz = -nz;
    }

    // Rotation around Y aligning module's local +Z face with outward normal (nx, nz)
    // With transformHandle: x' = x*cos + z*sin, z' = -x*sin + z*cos -> local +Z maps to (sin, cos)
    const rotY = Math.atan2(nx, nz);
    const isCardinal = (k % 4) === 0;

    // 1. Lower Arcade (Plinth + Tier 1 + Tier 2)
    const hLow = transformHandle(bayLow.handle, `${id}_b${k}_low`, { rotY });
    specs.push({
      name: `bay_${k}_lower`,
      localOffset: [
        +(mx - nx * lowDistInward).toFixed(5),
        0,
        +(mz - nz * lowDistInward).toFixed(5),
      ],
      handle: hLow,
    });

    // 2. Upper Arcade (Tier 3 + Attic Hanging Garden + Crimson Velarium Sails)
    const hUp = transformHandle(bayUp.handle, `${id}_b${k}_up`, { rotY });
    specs.push({
      name: `bay_${k}_upper`,
      localOffset: [
        +(mx - nx * upDistInward).toFixed(5),
        +(256 * VS).toFixed(5),
        +(mz - nz * upDistInward).toFixed(5),
      ],
      handle: hUp,
    });

    // 3. Stepped Cavea Seating Wedge + Arena Podium Wall
    const srcCavea = isCardinal ? caveaCard.handle : caveaStd.handle;
    const hCav = transformHandle(srcCavea, `${id}_b${k}_cavea`, { rotY });
    specs.push({
      name: `bay_${k}_cavea`,
      localOffset: [
        +(mx - nx * caveaDistInward).toFixed(5),
        0,
        +(mz - nz * caveaDistInward).toFixed(5),
      ],
      handle: hCav,
    });
  }

  // 4. Sunlit Raked-Sand Oval Arena Floor (4 mirrored quadrants)
  specs.push(
    { name: 'arena_pp', localOffset: [arenaQ.ox, 0, arenaQ.oz], handle: arenaQ.handle },
    { name: 'arena_np', localOffset: [-arenaQ.ox, 0, arenaQ.oz], handle: transformHandle(arenaQ.handle, `${id}_arena_np`, { mirrorX: true }) },
    { name: 'arena_pn', localOffset: [arenaQ.ox, 0, -arenaQ.oz], handle: transformHandle(arenaQ.handle, `${id}_arena_pn`, { mirrorZ: true }) },
    { name: 'arena_nn', localOffset: [-arenaQ.ox, 0, -arenaQ.oz], handle: transformHandle(arenaQ.handle, `${id}_arena_nn`, { mirrorX: true, mirrorZ: true }) },
  );

  // 5. Dedicated Un-Mirrored Hero Imperial Box (Pulvinar) on North (-Z) Arena Rim
  specs.push(impBox);

  // Dispose prototype handles whose rotated copies replaced them (arenaQ & impBox are live in specs)
  bayLow.handle.dispose();
  bayUp.handle.dispose();
  caveaStd.handle.dispose();
  caveaCard.handle.dispose();

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: { x: s.localOffset[0], y: s.localOffset[1], z: s.localOffset[2] },
    localOffset: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: 'v3_mastercraft',
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: id,
      craftTier: 'v3_mastercraft',
      voxelSizeMeters: VS,
      plinth,
      slopeBearing,
      megacitySpec,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: id,
    name,
    category,
    craftTier: 'v3_mastercraft',
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    plinth,
    slopeBearing,
    fluidContainers,
    atomicSpec,
    megacitySpec,
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  craftTier: 'v3_mastercraft',
  voxelSizeMeters: VS,
  bounds,
  plinth,
  slopeBearing,
  fluidContainers,
  atomicSpec,
  megacitySpec,
  buildVisual,
  build,
});

export const entries = Object.freeze([entry]);
export default build;
