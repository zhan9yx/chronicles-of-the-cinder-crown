/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_amber_butterfly_frame.js
 * Session 5 Phase 5 (Wave P5F25 / Seat neon02) standalone Part R relic module:
 * `c11_col_amber_butterfly_frame` (`pack_c11_music_arts_and_collectibles`).
 *
 * Amber Butterfly Specimen Frame (琥珀蝶标本):
 * - Stepped purple-red rosewood standing pedestal and open backlit display frame
 *   grounded strictly flush at y = 0 (`matte_voxel`), supported by twin rear easel
 *   buttresses and hollowed through its window aperture (`g.clear()`).
 * - Four forged-brass L-corner clasps, inner brass bezel clips, and a front riveted
 *   brass specimen nameplate on the pedestal (`metallic_forged`).
 * - Clear honey-gold ancient pine-resin amber slab (`translucent_crystal`) set into
 *   the backlit aperture with beveled golden edges and tiny trapped air inclusions
 *   carved via `g.clear()`.
 * - Spread-winged Blue Morpho Swallowtail butterfly encapsulated at the heart of the
 *   amber, sculpted with dark velvet-black body, antennae, and wing margins
 *   (`matte_voxel`) framing shimmering iridescent sapphire-cyan wing scales and twin
 *   swallowtail streamers (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_amber_butterfly_frame';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 52;
const GRID_D = 26;

const CX = 23;
const CZ = 13;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '琥珀蝶标本',
  nameEn: 'Amber Butterfly Specimen Frame',
  category: 'relic',
  subCategory: 'natural_history_curio',
  voxelSizeMeters: VOXEL_SIZE,
  specimenType: 'blue_morpho_swallowtail_amber',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'amber_frame_inspect',
      kind: 'inspect_curio',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.34 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'amber_specimen_curio',
      kind: 'clue',
      socket: 'amber_frame_inspect',
      at: Object.freeze([0, 0.21, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Builds the stepped purple-red rosewood pedestal grounded strictly flush at
 * y = 0, the open backlit standing frame (`g.clear()` aperture), twin rear
 * easel buttresses, forged-brass corner clasps, and front riveted nameplate.
 */
function buildRosewoodStandingFrame(g, pal) {
  // 1. Stepped rosewood pedestal foot (y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const shrink = y <= 1 ? 0 : (y <= 3 ? 2 : 3);
    const xMin = 6 + shrink;
    const xMax = 40 - shrink;
    const zMin = 6 + Math.floor(shrink * 0.6);
    const zMax = 20 - Math.floor(shrink * 0.6);

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 2) continue;
        const isEdge = x === xMin || x === xMax || z === zMin || z === zMax || corner === 2;
        const p = y === 0 ? pal.rosewoodDark : (isEdge ? pal.rosewoodHighlight : pal.rosewoodMid);
        setSafe(g, x, y, z, p(x, y, z), 'timber_walnut');
      }
    }
  }

  // Front riveted forged-brass specimen nameplate on the pedestal front (y = 1..3, z = 19..20)
  for (let x = 16; x <= 30; x += 1) {
    for (let y = 1; y <= 3; y += 1) {
      const isBorder = x === 16 || x === 30 || y === 1 || y === 3;
      const isRivet = (x === 17 || x === 29) && y === 2;
      const isScript = y === 2 && x >= 19 && x <= 27 && x % 2 === 1;
      const p = isRivet
        ? pal.brassGold
        : isBorder
          ? pal.brassAged
          : isScript
            ? pal.rosewoodDark
            : pal.brassBright;
      setSafe(g, x, y, 20, p(x, y, 20), 'metallic_forged');
    }
  }

  // 2. Upright molded rosewood display frame (x = 8..38, y = 5..47, z = 11..15)
  for (let x = 8; x <= 38; x += 1) {
    for (let y = 5; y <= 47; y += 1) {
      const inOuter = x >= 8 && x <= 38 && y >= 5 && y <= 47;
      if (!inOuter) continue;
      // Softly chamfered outer corners
      const corner = Math.min(x - 8, 38 - x) + Math.min(y - 5, 47 - y);
      if (corner < 2) continue;

      const isMolding = x === 8 || x === 38 || y === 5 || y === 47 || x === 11 || x === 35 || y === 8 || y === 44;
      for (let z = 11; z <= 15; z += 1) {
        const p = (z === 11 || z === 15)
          ? (isMolding ? pal.rosewoodHighlight : pal.rosewoodMid)
          : pal.rosewoodDark;
        setSafe(g, x, y, z, p(x, y, z), 'timber_walnut');
      }
    }
  }

  // Carve completely open backlit window aperture through the frame via g.clear()
  for (let x = 12; x <= 34; x += 1) {
    for (let y = 9; y <= 43; y += 1) {
      for (let z = 11; z <= 15; z += 1) {
        clearSafe(g, x, y, z);
      }
    }
  }

  // Top rosewood finial crest molding (y = 48..49)
  for (let x = 16; x <= 30; x += 1) {
    const hCap = Math.abs(x - CX) <= 3 ? 49 : 48;
    for (let y = 48; y <= hCap; y += 1) {
      for (let z = 12; z <= 14; z += 1) {
        setSafe(g, x, y, z, pal.rosewoodHighlight(x, y, z), 'timber_walnut');
      }
    }
  }
  setSafe(g, CX, 50, CZ, pal.brassGold(CX, 50, CZ), 'metallic_forged');

  // 3. Twin curved rear rosewood easel buttresses bracing the frame onto the pedestal
  for (const bx of [13, 33]) {
    for (let step = 0; step <= 12; step += 1) {
      const t = step / 12;
      const y = Math.round(4 + t * 14);
      const z = Math.round(7 + t * 4);
      for (let dx = -1; dx <= 1; dx += 1) {
        setSafe(g, bx + dx, y, z, pal.rosewoodMid(bx + dx, y, z), 'timber_walnut');
        setSafe(g, bx + dx, y, z + 1, pal.rosewoodDark(bx + dx, y, z + 1), 'timber_walnut');
      }
    }
  }

  // 4. Four ornamental forged-brass L-corner clasps wrapping the frame corners
  const corners = [
    [8, 5, 1, 1],
    [38, 5, -1, 1],
    [8, 47, 1, -1],
    [38, 47, -1, -1],
  ];
  for (const [cx0, cy0, sx, sy] of corners) {
    for (let a = 0; a <= 5; a += 1) {
      for (let b = 0; b <= 2; b += 1) {
        if (a === 0 && b === 0) continue;
        // Horizontal arm & vertical arm of L-clasp
        const pts = [
          [cx0 + sx * a, cy0 + sy * b],
          [cx0 + sx * b, cy0 + sy * a],
        ];
        for (const [px, py] of pts) {
          const isRivet = (a === 4 && b === 1);
          const p = isRivet ? pal.brassGold : (b === 0 ? pal.brassAged : pal.brassBright);
          setSafe(g, px, py, 16, p(px, py, 16), 'metallic_forged');
          setSafe(g, px, py, 10, p(px, py, 10), 'metallic_forged');
        }
      }
    }
  }

  // Inner slender brass bezel frame lining the backlit window opening (z = 12..14)
  for (let x = 11; x <= 35; x += 1) {
    for (const y of [8, 44]) {
      setSafe(g, x, y, 12, pal.brassMid(x, y, 12), 'metallic_forged');
      setSafe(g, x, y, 14, pal.brassBright(x, y, 14), 'metallic_forged');
    }
  }
  for (let y = 9; y <= 43; y += 1) {
    for (const x of [11, 35]) {
      setSafe(g, x, y, 12, pal.brassMid(x, y, 12), 'metallic_forged');
      setSafe(g, x, y, 14, pal.brassBright(x, y, 14), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the clear honey-gold ancient pine-resin amber slab (`translucent_crystal`)
 * and encapsulates the spread-winged Blue Morpho Swallowtail butterfly
 * (`emissive_glow` iridescent blue scales + `matte_voxel` velvet-black thorax,
 * antennae, and wing borders) right at the luminous center plane.
 */
function buildAmberSlabAndButterfly(g, pal) {
  const bcy = 26;

  // 1. Clear honey-gold ancient pine-resin amber slab filling the backlit aperture
  for (let x = 12; x <= 34; x += 1) {
    for (let y = 9; y <= 43; y += 1) {
      const nx = (x - CX) / 11.5;
      const ny = (y - bcy) / 17.5;
      const r2 = nx * nx + ny * ny;
      const isEdge = x <= 13 || x >= 33 || y <= 10 || y >= 42;
      const h = hash3(x, y, CZ);

      // Gentle convex amber slab thickness: z = 12..14 everywhere, plus domed z = 15 in center
      const zMax = r2 <= 0.72 ? 15 : 14;
      const zMin = r2 <= 0.72 ? 11 : 12;

      for (let z = zMin; z <= zMax; z += 1) {
        let p = pal.amberGold;
        if (isEdge || r2 > 0.88) {
          p = pal.amberCognac;
        } else if (z === 15 || z === 11) {
          p = h > 0.65 ? pal.amberSun : pal.amberHoney;
        } else if (h < 0.25) {
          p = pal.amberDeep;
        }
        setSafe(g, x, y, z, p(x, y, z), 'translucent_crystal');
      }
    }
  }

  // Two tiny trapped ancient air-bubble inclusions near amber margins via g.clear()
  clearSafe(g, 15, 39, 13);
  clearSafe(g, 31, 13, 13);

  // 2. Spread-winged Blue Morpho Swallowtail Butterfly embedded at z = 13..14
  // Bilateral wing sculpting (dx = -10..10, dy = -12..10 around (CX, bcy))
  for (let dx = -10; dx <= 10; dx += 1) {
    const adx = Math.abs(dx);
    for (let dy = -12; dy <= 10; dy += 1) {
      const x = CX + dx;
      const y = bcy + dy;

      // Forewing: graceful upward-sweeping teardrop arch (adx in 1..10, dy in -1..9)
      const fwU = (adx - 5.2) / 5.2;
      const fwV = (dy - (2.2 + adx * 0.42)) / (4.3 - Math.max(0, adx - 7) * 0.45);
      const inForewing = adx >= 1 && (fwU * fwU + fwV * fwV <= 1.0);

      // Hindwing: rounded lower lobe (adx in 1..7, dy in -8..0)
      const hwU = (adx - 3.6) / 3.8;
      const hwV = (dy + 4.0) / 4.2;
      const inHindwing = adx >= 1 && dy <= 0 && (hwU * hwU + hwV * hwV <= 1.0);

      // Twin swallowtail streamers extending downward from lower hindwing
      const onTail = (adx === 3 && dy <= -8 && dy >= -11) || (adx === 4 && dy === -10);

      if (!inForewing && !inHindwing && !onTail) continue;

      const isForeBorder = inForewing && (fwU * fwU + fwV * fwV > 0.70 || adx >= 9);
      const isHindBorder = inHindwing && (hwU * hwU + hwV * hwV > 0.72);
      const isSpot = (isForeBorder && adx === 8 && (dy === 5 || dy === 7))
        || (isHindBorder && adx === 5 && dy === -6);
      const isVein = (inForewing && Math.abs(dy - Math.round(adx * 0.55)) === 0 && adx >= 3 && adx <= 7);

      if (onTail || ((isForeBorder || isHindBorder) && !isSpot)) {
        // Velvet-black swallowtail wing margin
        setSafe(g, x, y, 13, pal.wingBlack(x, y, 13), 'chitin_shell');
        setSafe(g, x, y, 14, pal.wingIndigo(x, y, 14), 'chitin_shell');
      } else {
        // Shimmering iridescent Blue Morpho wing scales (`emissive_glow`)
        const pScale = isSpot
          ? pal.morphoSpark
          : isVein
            ? pal.morphoDeep
            : adx <= 5
              ? pal.morphoBright
              : pal.morphoCyan;
        setSafe(g, x, y, 13, pScale(x, y, 13), 'emissive_glow');
        setSafe(g, x, y, 14, pScale(x, y, 14), 'emissive_glow');
      }
    }
  }

  // 3. Velvet-black butterfly head, thorax, tapered abdomen & delicate clubbed antennae
  for (let dy = -6; dy <= 4; dy += 1) {
    const pBody = dy >= 1 && dy <= 3 ? pal.wingIndigo : pal.wingBlack;
    setSafe(g, CX, bcy + dy, 13, pBody(CX, bcy + dy, 13), 'chitin_shell');
    setSafe(g, CX, bcy + dy, 14, pBody(CX, bcy + dy, 14), 'chitin_shell');
  }
  // Delicate arched antennae rising from the head (dy = 5..8)
  const antennae = [
    [CX - 1, bcy + 5],
    [CX - 2, bcy + 6],
    [CX - 2, bcy + 7],
    [CX - 3, bcy + 8],
    [CX + 1, bcy + 5],
    [CX + 2, bcy + 6],
    [CX + 2, bcy + 7],
    [CX + 3, bcy + 8],
  ];
  for (const [ax, ay] of antennae) {
    setSafe(g, ax, ay, 13, pal.wingBlack(ax, ay, 13), 'chitin_shell');
    setSafe(g, ax, ay, 14, pal.wingBlack(ax, ay, 14), 'chitin_shell');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    rosewoodDark: paint('timber', 0x260f12),
    rosewoodMid: paint('timber', 0x3f181d),
    rosewoodHighlight: paint('timber', 0x59242a),

    brassAged: paint('metal', 0x705326),
    brassMid: paint('metal', 0x9c7838),
    brassBright: paint('metal', 0xc89d48),
    brassGold: paint('metal', 0xe6be5c),

    amberCognac: paint('glaze', 0xa64b0c),
    amberDeep: paint('glaze', 0xc46614),
    amberGold: paint('glaze', 0xe08d1e),
    amberHoney: paint('glaze', 0xf2ad30),
    amberSun: paint('glaze', 0xffd15c),

    wingBlack: paint('silk', 0x181a24),
    wingIndigo: paint('silk', 0x222942),

    morphoDeep: paint('glaze', 0x165ce0),
    morphoCyan: paint('glaze', 0x22a6ff),
    morphoBright: paint('glaze', 0x4cd4ff),
    morphoSpark: paint('glaze', 0xb8f4ff),
  };

  buildRosewoodStandingFrame(g, pal);
  buildAmberSlabAndButterfly(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.06 }),
  max: Object.freeze({ x: 0.14, y: 0.408, z: 0.06 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '琥珀蝶标本',
  nameEn: 'Amber Butterfly Specimen Frame',
  lore: '澄澈金黄的古松脂琥珀将一只展翅蓝闪凤蝶完整封存其中，嵌于带鎏金铜包角与铭牌的紫檀立式透光木框内，迎光细看蝶翼幽蓝鳞粉与双尾突熠熠生辉。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'amber', 'butterfly', 'specimen_frame', 'rosewood']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 16000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'timber_walnut', 'translucent_crystal', 'chitin_shell', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
