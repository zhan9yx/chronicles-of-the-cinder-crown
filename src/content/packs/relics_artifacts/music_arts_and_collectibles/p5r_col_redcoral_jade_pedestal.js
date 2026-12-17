/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_redcoral_jade_pedestal.js
 * Session 5 Phase 5 - Wave P5F27 Seat 4 (Crimson Coral Tree on Celadon Jade Pedestal).
 *
 * Implements the V3.2 Mastercraft collectible relic prop
 * `c11_col_redcoral_jade_pedestal`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Tiered celadon-white jade Sumeru pedestal grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`translucent_crystal`), featuring openworked
 *   base arches carved via `g.clear()`, a recessed waist sculpted with
 *   sea-cliff and diagonal wave reliefs, and a flared lotus-molded upper deck.
 * - Chased forged-gold lotus collar ring securing the coral root into the jade
 *   socket, paired with delicate gilded pin-caps (`metallic_forged`).
 * - Glossy multi-branch imperial crimson coral tree (`glazed_ceramic`) fanning
 *   into six gnarled, forked organic boughs adorned with ten suspended lustrous
 *   white sea pearls (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_redcoral_jade_pedestal';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 66;
const GRID_D = 48;
const CX = 27;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红珊瑚玉座',
  nameEn: 'Crimson Coral Tree on Celadon Jade Pedestal',
  category: 'relic',
  subCategory: 'collectible_coral_jade_ornament',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'palace_crimson_coral_jade_sumeru_treasure' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['red_coral', 'jade_pedestal', 'sumeru_base', 'pearl', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.31, 0.18]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.31, 0.18]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'admire_coral_jade_pedestal',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.18]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x, y, z) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the celadon-white jade Sumeru pedestal grounded strictly flush at
 * gy = 0..15 (`translucent_crystal`), carved with lower openwork arches
 * (`g.clear()`), sea-cliff and diagonal wave reliefs along the recessed waist,
 * and a flared lotus-molded top deck with gilded corner accents.
 */
function buildCeladonJadeSumeruPedestal(g, pal) {
  for (let y = 0; y <= 15; y++) {
    // Classic Sumeru silhouette: broad stepped foot -> pinched relief waist -> flared upper lotus deck
    let hw;
    let hd;
    if (y <= 2) {
      hw = 17;
      hd = 13;
    } else if (y <= 4) {
      hw = 15;
      hd = 11;
    } else if (y <= 10) {
      hw = 13;
      hd = 9;
    } else if (y <= 12) {
      hw = 15;
      hd = 11;
    } else {
      hw = 16;
      hd = 12;
    }

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        // Softly chamfered Sumeru corners
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 3) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Openworked arch cutouts along the grounded lower skirt (gy = 0..2) via g.clear()
        const inFrontBackArch = y <= 2 && Math.abs(dx) <= 6 && Math.abs(dz) >= hd - 3 && (y < 2 || Math.abs(dx) <= 4);
        const inSideArch = y <= 2 && Math.abs(dz) <= 4 && Math.abs(dx) >= hw - 3 && (y < 2 || Math.abs(dz) <= 2);
        if (inFrontBackArch || inSideArch) {
          g.clear(x, y, z);
          continue;
        }

        // Recessed top mounting socket for the coral trunk & gold collar (gy = 14..15)
        if (y >= 14 && Math.hypot(dx, dz) <= 4.2) {
          g.clear(x, y, z);
          continue;
        }

        // Delicate forged-gold corner brackets on the flared upper deck rim (gy = 14..15)
        const isGoldCorner =
          (y === 14 || y === 15) &&
          Math.abs(dx) + Math.abs(dz) >= hw + hd - 6 &&
          (Math.abs(dx) >= hw - 2 || Math.abs(dz) >= hd - 2);
        if (isGoldCorner) {
          setV(g, x, y, z, y === 15 ? pal.goldBright : pal.goldMid, 'metallic_forged');
          continue;
        }

        // Sea-cliff & diagonal wave relief carvings on the pinched Sumeru waist (gy = 5..10)
        const onWaistSurface = y >= 5 && y <= 10 && (Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1);
        if (onWaistSurface) {
          const u = Math.abs(dz) >= hd - 1 ? dx : dz;
          // Central tri-peaked sea-cliff crag rising from diagonal sea-wave stripes
          const cliffHeight = 5 + Math.max(0, 5.2 - Math.abs(u) * 0.72) + (Math.abs(Math.abs(u) - 4) < 1.3 ? 1.8 : 0);
          const isCliffRock = y <= cliffHeight && Math.abs(u) <= 6;
          const isWaveStripe = ((Math.abs(u) + y * 2) % 3 === 0) && y <= 8;

          let col = pal.jadeCeladon;
          if (isCliffRock) {
            col = y >= cliffHeight - 1.1 ? pal.jadeWhite : pal.jadeDeepVein;
          } else if (isWaveStripe) {
            col = pal.jadePaleGlow;
          } else {
            col = pal.jadeShadow;
          }
          setV(g, x, y, z, col, 'translucent_crystal');
          continue;
        }

        // Carved upright lotus-petal molding on the flared shoulder (gy = 11..13)
        if (y >= 11 && y <= 13 && (Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1)) {
          const u = Math.abs(dz) >= hd - 1 ? dx : dz;
          const isPetalRib = Math.abs(u) % 3 === 0;
          setV(g, x, y, z, isPetalRib ? pal.jadeWhite : pal.jadeCeladon, 'translucent_crystal');
          continue;
        }

        // Translucent celadon-white jade body with natural subtle mineral veining
        const vein = Math.sin(dx * 0.35 + y * 0.55 + dz * 0.25);
        let col = pal.jadeCeladon;
        if (y === 15 || vein > 0.65) col = pal.jadeWhite;
        else if (y === 0 || vein < -0.65) col = pal.jadeDeepVein;
        else if (((x * 7 + y * 13 + z * 5) >>> 0) % 11 === 0) col = pal.jadePaleGlow;
        setV(g, x, y, z, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * 2. Builds the chased forged-gold lotus collar securing the crimson coral
 * trunk onto the celadon-white jade Sumeru pedestal (`gy = 14..18`).
 */
function buildGoldMountingCollar(g, pal) {
  for (let y = 14; y <= 18; y++) {
    const rad = y === 14 ? 5.4 : (y <= 16 ? 4.8 : 4.2);
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const ang = Math.atan2(dz, dx);
        // Scalloped lotus-petal upper rim at y = 17..18
        if (y >= 17 && d > 2.8 && Math.cos(ang * 8.0) < 0.2) continue;
        const col = y >= 17 || d >= rad - 0.8 ? pal.goldBright : pal.goldMid;
        setV(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Helper: sculpts an organic gnarled crimson coral branch along 3D control
 * points with glossy coral glaze and natural nodular bumps (`glazed_ceramic`).
 */
function buildCoralBranch(g, pts, rStart, rEnd, pal) {
  const segCount = pts.length - 1;
  for (let s = 0; s < segCount; s++) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(10, Math.ceil(dist * 2.8));

    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const tGlobal = (s + f) / segCount;
      const px = x0 + (x1 - x0) * f;
      const py = y0 + (y1 - y0) * f;
      const pz = z0 + (z1 - z0) * f;

      // Subtle organic coral node swell along the branch
      const nodeSwell = 1.0 + 0.14 * Math.sin(tGlobal * Math.PI * 7.0);
      const rad = (rStart + (rEnd - rStart) * tGlobal) * nodeSwell;
      const rCeil = Math.ceil(rad);

      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dz = -rCeil; dz <= rCeil; dz++) {
            const d = Math.hypot(dx, dy, dz);
            if (d > rad) continue;
            const vx = Math.round(px + dx);
            const vy = Math.round(py + dy);
            const vz = Math.round(pz + dz);

            let col = pal.coralCrimson;
            if (tGlobal > 0.84 && dy >= 0) col = pal.coralTipLight;
            else if (dy > 0 && d >= rad - 0.8) col = pal.coralBright;
            else if (dy < -0.5 || ((vx * 7 + vy * 11 + vz * 13) >>> 0) % 9 === 0) col = pal.coralDeep;
            setV(g, vx, vy, vz, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Helper: suspends a lustrous white sea pearl (`glazed_ceramic`) with a tiny
 * forged-gold mounting pin-cap (`metallic_forged`) directly beneath a coral twig.
 */
function addSuspendedSeaPearl(g, px, py, pz, pal, radius = 1.75) {
  // Gold pin-cap connecting the pearl to the coral bough above
  setV(g, px, py + 2, pz, pal.goldBright, 'metallic_forged');
  setV(g, px, py + 1, pz, pal.goldMid, 'metallic_forged');

  const rCeil = Math.ceil(radius);
  for (let dx = -rCeil; dx <= rCeil; dx++) {
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > radius) continue;
        let col = pal.pearlCream;
        if (dy > 0 && dx + dz >= 0) col = pal.pearlLuster;
        else if (dy < -0.6) col = pal.pearlShadow;
        setV(g, px + dx, py + dy, pz + dz, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * 3. Sculpts the multi-branch imperial crimson coral tree (`gy = 15..61`,
 * `glazed_ceramic`) fanning into six spreading gnarled boughs, draped with
 * ten lustrous white sea pearls (`glazed_ceramic` + `metallic_forged` caps).
 */
function buildCrimsonCoralTreeAndPearls(g, pal) {
  // Central gnarled main trunk rising from the gold collar
  buildCoralBranch(
    g,
    [
      [CX, 15, CZ],
      [CX - 0.5, 22, CZ + 0.5],
      [CX + 1.0, 29, CZ - 0.5],
      [CX - 1.0, 37, CZ - 1.0],
      [CX + 0.5, 47, CZ],
      [CX + 2.5, 56, CZ + 1.0],
      [CX + 1.0, 61, CZ + 0.5],
    ],
    3.1,
    1.15,
    pal
  );

  // Left major sweeping bough & upper sub-fork
  buildCoralBranch(
    g,
    [
      [CX - 0.5, 25, CZ + 0.5],
      [CX - 7.0, 31, CZ + 2.0],
      [CX - 13.5, 38, CZ + 3.0],
      [CX - 18.0, 46, CZ + 1.5],
      [CX - 20.0, 52, CZ + 0.5],
    ],
    2.4,
    1.05,
    pal
  );
  buildCoralBranch(
    g,
    [
      [CX - 9.0, 33, CZ + 2.2],
      [CX - 11.5, 42, CZ - 3.5],
      [CX - 13.5, 50, CZ - 6.5],
      [CX - 12.0, 56, CZ - 7.5],
    ],
    1.85,
    0.95,
    pal
  );

  // Right major sweeping bough & secondary forward fork
  buildCoralBranch(
    g,
    [
      [CX + 1.0, 28, CZ - 0.5],
      [CX + 7.5, 33, CZ - 2.0],
      [CX + 14.0, 40, CZ - 1.5],
      [CX + 18.5, 48, CZ - 0.5],
      [CX + 20.0, 54, CZ + 0.5],
    ],
    2.35,
    1.05,
    pal
  );
  buildCoralBranch(
    g,
    [
      [CX + 8.5, 34, CZ - 1.5],
      [CX + 11.5, 41, CZ + 4.5],
      [CX + 13.5, 48, CZ + 8.0],
      [CX + 12.0, 54, CZ + 9.0],
    ],
    1.8,
    0.95,
    pal
  );

  // Front arching coral spray for rich 3D depth
  buildCoralBranch(
    g,
    [
      [CX - 0.5, 32, CZ],
      [CX - 2.5, 38, CZ + 6.0],
      [CX - 4.0, 45, CZ + 10.0],
      [CX - 3.0, 51, CZ + 11.0],
    ],
    1.85,
    0.95,
    pal
  );

  // Rear-upper balancing crown fork
  buildCoralBranch(
    g,
    [
      [CX - 0.5, 38, CZ - 1.0],
      [CX + 2.0, 45, CZ - 6.5],
      [CX + 4.5, 52, CZ - 9.5],
      [CX + 3.5, 58, CZ - 9.0],
    ],
    1.8,
    0.95,
    pal
  );

  // Ten lustrous white sea pearls suspended beneath the arching coral branches
  addSuspendedSeaPearl(g, CX - 13, 35, CZ + 3, pal, 1.85);
  addSuspendedSeaPearl(g, CX - 18, 44, CZ + 1, pal, 1.7);
  addSuspendedSeaPearl(g, CX - 12, 47, CZ - 6, pal, 1.75);
  addSuspendedSeaPearl(g, CX + 13, 37, CZ - 2, pal, 1.85);
  addSuspendedSeaPearl(g, CX + 18, 46, CZ, pal, 1.7);
  addSuspendedSeaPearl(g, CX + 12, 45, CZ + 7, pal, 1.75);
  addSuspendedSeaPearl(g, CX - 3, 42, CZ + 9, pal, 1.8);
  addSuspendedSeaPearl(g, CX + 4, 49, CZ - 9, pal, 1.75);
  addSuspendedSeaPearl(g, CX + 2, 54, CZ + 1, pal, 1.7);
  addSuspendedSeaPearl(g, CX - 5, 29, CZ + 2, pal, 1.8);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });

  const pal = {
    // Celadon-white jade Sumeru pedestal with sea-cliff reliefs (`translucent_crystal`)
    jadeDeepVein: paint('glaze', 0x769e8e),
    jadeShadow: paint('glaze', 0x90b5a6),
    jadeCeladon: paint('glaze', 0xb4d4c6),
    jadePaleGlow: paint('glaze', 0xd2e8de),
    jadeWhite: paint('glaze', 0xeaf4ef),
    // Forged-gold lotus collar, deck accents & pearl pin-caps (`metallic_forged`)
    goldMid: paint('metal', 0xc69632),
    goldBright: paint('metal', 0xf3cf66),
    // Glossy crimson multi-branch coral tree (`glazed_ceramic`)
    coralDeep: paint('glaze', 0x7e101c),
    coralCrimson: paint('glaze', 0xba1c2c),
    coralBright: paint('glaze', 0xe23842),
    coralTipLight: paint('glaze', 0xf66b6e),
    // Lustrous white sea pearls (`glazed_ceramic`)
    pearlShadow: paint('glaze', 0xcfd2d8),
    pearlCream: paint('glaze', 0xedeae4),
    pearlLuster: paint('glaze', 0xfcfbf8),
  };

  // 1. Celadon-white jade Sumeru pedestal carved with sea-cliff & wave reliefs
  buildCeladonJadeSumeruPedestal(g, pal);

  // 2. Chased forged-gold lotus collar ring securing the coral trunk
  buildGoldMountingCollar(g, pal);

  // 3. Multi-branch imperial crimson coral tree hung with lustrous white sea pearls
  buildCrimsonCoralTreeAndPearls(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.085 }),
  max: Object.freeze({ x: 0.115, y: 0.315, z: 0.085 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '红珊瑚玉座',
  nameEn: 'Crimson Coral Tree on Celadon Jade Pedestal',
  lore: '绯红多枝珊瑚树挂白珍珠粒，稳植于雕有海水江崖纹的青白玉石须弥座上。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'red_coral', 'jade_pedestal', 'sumeru_base', 'pearl', 'collectible']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['translucent_crystal', 'glazed_ceramic', 'metallic_forged']),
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
