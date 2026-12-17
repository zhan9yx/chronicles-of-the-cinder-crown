/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_sawclaw_crab_pincerplate.js
 * Session 5 Phase 5 - Wave P5F25 (Sawclaw Giantcrab Serrated Pincer Plate).
 *
 * Implements the V3.2 Mastercraft monster-part relic
 * `c11_mhb_prt_sawclaw_crab_pincerplate`
 * (`pack_c11_mh_ecosystem_mid_tier_beasts`):
 * - Beveled reef-slate hunter's trophy plinth grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_organic`), fitted with a riveted brass
 *   guild nameplate and twin forged dark-iron cradle stanchions with `g.clear()`
 *   openwork cutouts (`metallic_forged`).
 * - Massive curved crimson-vermilion Sawclaw Giantcrab pincer carapace
 *   (`glazed_ceramic`) sculpted with dorsal chitinous ridges, reef barnacle
 *   encrustations, and a hollowed concave cutaway revealing its pearlescent
 *   celadon-white nacre inner lining (`glazed_ceramic` and `translucent_crystal`).
 * - Wide open upper and lower serrated pincer jaws with razor sawteeth and
 *   crisp V-notch tooth gaps cleanly carved via `g.clear()`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_sawclaw_crab_pincerplate';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 44;
const GRID_D = 36;
const CX = 33;
const CZ = 18;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '锯螯蟹巨钳甲',
  nameEn: 'Sawclaw Giantcrab Serrated Pincer Plate',
  category: 'relic',
  subCategory: 'monster_part_pincer_plate',
  voxelSizeMeters: VOXEL_SIZE,
  materialPart: Object.freeze({
    monster: 'sawclaw_giantcrab',
    element: 'physical_armor_pierce',
    role: 'greatsword_blade_carapace',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['crab', 'pincer', 'carapace', 'monster_part', 'trophy', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.34, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.34, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_sawclaw_pincer',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.19]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the beveled dark reef-slate trophy plinth grounded strictly flush
 * at gy = 0..2 across both LOD0 and LOD1, a riveted brass guild nameplate on
 * the front bevel, and twin forged dark-iron display stanchions with `g.clear()`
 * openwork arches.
 */
function buildTrophyEaselAndPlinth(g, pal) {
  // Beveled dark reef-slate plinth (gy = 0..2)
  for (let dx = -24; dx <= 24; dx++) {
    for (let dz = -11; dz <= 11; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 32) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = Math.abs(dx) >= 23 || Math.abs(dz) >= 10 || Math.abs(dx) + Math.abs(dz) >= 31;
      const topY = isRim ? 1 : 2;
      for (let y = 0; y <= topY; y++) {
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        let col = pal.slateMid;
        if (y === 0) col = pal.slateDark;
        else if (isRim) col = pal.slateLight;
        else col = hash <= 4 ? pal.slateDark : (hash >= 14 ? pal.slateLight : pal.slateMid);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Riveted tarnished-brass trophy nameplate bolted to the front bevel
  for (let dx = -9; dx <= 9; dx++) {
    for (let y = 1; y <= 3; y++) {
      const x = CX + dx;
      const z = CZ + 10;
      if (!inBounds(x, y, z)) continue;
      const isRivet = (Math.abs(dx) === 8) && (y === 1 || y === 3);
      const isEngraved = y === 2 && Math.abs(dx) <= 6 && ((dx & 1) === 0);
      const col = isRivet
        ? pal.brassBright
        : (isEngraved ? pal.brassDark : (y === 3 ? pal.brassBright : pal.brassMid));
      g.set(x, y, z, col, 'metallic_forged');
      if (isRivet && inBounds(x, y, z + 1)) {
        g.set(x, y, z + 1, pal.brassBright, 'metallic_forged');
      }
    }
  }

  // Twin forged iron display stanchions supporting the pincer carapace
  const stanchions = [
    { dx: -13, topY: 14, halfZ: 6 },
    { dx: 8, topY: 16, halfZ: 5 },
  ];
  for (const st of stanchions) {
    const sx = CX + st.dx;
    // Footplate on plinth (gy = 3)
    for (let ox = -2; ox <= 2; ox++) {
      for (let oz = -st.halfZ; oz <= st.halfZ; oz++) {
        const x = sx + ox;
        const z = CZ + oz;
        if (!inBounds(x, 3, z)) continue;
        const isBolt = Math.abs(ox) === 2 && Math.abs(oz) === st.halfZ - 1;
        g.set(x, 3, z, isBolt ? pal.brassMid : pal.ironMid, 'metallic_forged');
      }
    }

    // Upright forged iron cradle frame with openwork cutout via g.clear()
    for (let y = 4; y <= st.topY; y++) {
      const spanZ = st.halfZ - 1;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -spanZ; oz <= spanZ; oz++) {
          const x = sx + ox;
          const z = CZ + oz;
          if (!inBounds(x, y, z)) continue;

          const inOpenwork = y >= 5 && y <= st.topY - 4 && Math.abs(oz) <= spanZ - 2;
          const inSaddle = y >= st.topY - 2 && Math.abs(oz) <= spanZ - 2;
          if (inOpenwork || inSaddle) {
            g.clear(x, y, z);
            continue;
          }
          const col = ox === 0 ? pal.ironHighlight : (y <= 6 ? pal.ironDark : pal.ironMid);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }

    // Rear angled iron stabilizing brace behind the carapace
    for (let y = 4; y <= st.topY + 4; y++) {
      const bz = CZ - st.halfZ - Math.max(0, Math.round((st.topY - y) * 0.25));
      if (!inBounds(sx, y, bz)) continue;
      g.set(sx, y, bz, y % 3 === 0 ? pal.ironHighlight : pal.ironDark, 'metallic_forged');
    }
  }
}

/**
 * 2. Builds the massive curved crimson Sawclaw Giantcrab serrated pincer plate:
 * - Broad vaulted carapace palm (`dx = -25..-1`) with hollowed front cutaway
 *   revealing the pearlescent celadon-white nacre interior (`glazed_ceramic` +
 *   `translucent_crystal`) and calcified reef barnacles near the severed joint.
 * - Sweeping lower fixed jaw (`dx = -3..+27`) with razor-sharp upward sawteeth.
 * - High-arching upper movable dactylus claw (`dx = -5..+25`) curving down to a
 *   hooked apex with downward sawteeth and a crisp `g.clear()` pincer gape.
 */
function buildSawclawPincerPlate(g, pal) {
  // Helper to paint a carapace shell voxel: outer crimson shell vs inner pearlescent nacre
  const setCarapaceVoxel = (x, y, z, isInnerWall, isEdgeBlade, isRidge) => {
    if (!inBounds(x, y, z)) return;
    const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
    if (isEdgeBlade) {
      // Honed ivory-celadon armor-piercing blade edge
      if (hash <= 4) {
        g.set(x, y, z, pal.nacreCrystal, 'translucent_crystal');
      } else {
        g.set(x, y, z, hash <= 12 ? pal.nacreHighlight : pal.bladeIvory, 'glazed_ceramic');
      }
    } else if (isInnerWall) {
      // Pearlescent celadon-white nacreous interior lining
      const wave = Math.sin(x * 0.32 + y * 0.28);
      if (wave > 0.55 && hash <= 7) {
        g.set(x, y, z, pal.nacreCrystal, 'translucent_crystal');
      } else {
        const col = wave > 0.2
          ? pal.nacreHighlight
          : (hash <= 5 ? pal.nacreDeep : pal.nacreCeladon);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    } else {
      // Glossy crimson-vermilion outer armored crab carapace
      let col = pal.shellCrimson;
      if (isRidge) col = hash <= 7 ? pal.shellCoralRidge : pal.shellVermilion;
      else if (hash <= 4) col = pal.shellDark;
      else if (hash >= 15) col = pal.shellVermilion;
      g.set(x, y, z, col, 'glazed_ceramic');
    }
  };

  // A. Broad vaulted carapace palm (dx in [-25..-1], y in [8..32])
  for (let dx = -25; dx <= -1; dx++) {
    const tPalm = (dx + 25) / 24.0; // 0 at severed joint, 1 at jaw bifurcation
    const cy = 18.5 + tPalm * 3.5;
    const halfH = 7.2 + Math.sin(tPalm * Math.PI * 0.82) * 5.2;
    const halfZ = 5.4 + Math.sin(tPalm * Math.PI * 0.78) * 3.2;

    for (let y = Math.floor(cy - halfH - 1); y <= Math.ceil(cy + halfH + 1); y++) {
      for (let dz = -Math.ceil(halfZ + 1); dz <= Math.ceil(halfZ + 1); dz++) {
        const ny = (y - cy) / halfH;
        const nz = dz / halfZ;
        const d = Math.hypot(ny, nz);
        if (d > 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Open cutaway window on the +z front-lower face to showcase the nacre interior
        const inCutawayVoid = d < 0.72 || (dz > 1 && Math.abs(ny) < 0.62 && dx < -5);
        if (inCutawayVoid) {
          g.clear(x, y, z);
          continue;
        }

        // Severed joint rim at dx <= -23
        if (dx <= -23 && d < 0.84) {
          g.set(x, y, z, pal.jointChitinDark, 'matte_organic');
          continue;
        }

        const isInner = d < 0.85 || (dz >= 1 && Math.abs(ny) < 0.72);
        const isDorsalRidge = ny > 0.72 && Math.abs(dz) <= 2 && ((dx % 3) === 0);
        setCarapaceVoxel(x, y, z, isInner, false, isDorsalRidge);

        // Raised armored dorsal spines along top crest
        if (isDorsalRidge && inBounds(x, y + 1, z)) {
          g.set(x, y + 1, z, pal.shellCoralRidge, 'glazed_ceramic');
        }
      }
    }
  }

  // Calcified white reef barnacle clusters encrusted near the carapace base (`matte_organic`)
  const barnacles = [
    { x: CX - 20, y: 16, z: CZ - 5, r: 2.3 },
    { x: CX - 16, y: 24, z: CZ - 6, r: 2.1 },
    { x: CX - 12, y: 13, z: CZ - 5, r: 1.9 },
  ];
  for (const b of barnacles) {
    for (let ox = -2; ox <= 2; ox++) {
      for (let oy = -2; oy <= 2; oy++) {
        for (let oz = -2; oz <= 2; oz++) {
          const dist = Math.hypot(ox, oy, oz);
          if (dist > b.r) continue;
          const x = b.x + ox;
          const y = b.y + oy;
          const z = b.z + oz;
          if (!inBounds(x, y, z)) continue;
          if (dist < 0.9 && oz < 0) {
            g.clear(x, y, z);
            continue;
          }
          g.set(x, y, z, oz <= -1 ? pal.barnacleBright : pal.barnacleMid, 'matte_organic');
        }
      }
    }
  }

  // B. Fixed Lower Saw-Blade Jaw (dx = -3..+27, sweeping gently upward to a sharp point)
  for (let dx = -3; dx <= 27; dx++) {
    const t = (dx + 3) / 30.0; // 0..1
    const yCenter = 13.5 + t * 5.8 + Math.pow(t, 2.0) * 3.8;
    const halfH = (5.2 * (1 - t * 0.78)) + 0.7;
    const halfZ = (4.6 * (1 - t * 0.72)) + 0.8;

    for (let y = Math.floor(yCenter - halfH); y <= Math.ceil(yCenter + halfH); y++) {
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz++) {
        const ny = (y - yCenter) / halfH;
        const nz = dz / halfZ;
        const d = Math.hypot(ny, nz);
        if (d > 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isInnerFace = dz > 0 && ny > -0.35;
        const isBladeEdge = ny > 0.58;
        setCarapaceVoxel(x, y, z, isInnerFace, isBladeEdge, ny < -0.72);
      }
    }

    // Six bold triangular upward sawteeth along the lower jaw's biting edge
    if (dx >= 1 && dx <= 23) {
      const toothPhase = (dx - 1) % 4;
      const toothBaseY = Math.round(yCenter + halfH);
      const toothH = toothPhase === 1 ? 3 : (toothPhase === 2 ? 2 : (toothPhase === 0 ? 1 : 0));
      const x = CX + dx;
      if (toothH === 0) {
        // Crisp V-notch sawtooth gap carved via g.clear()
        for (let oy = 0; oy <= 3; oy++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (inBounds(x, toothBaseY + oy, CZ + dz)) {
              g.clear(x, toothBaseY + oy, CZ + dz);
            }
          }
        }
      } else {
        for (let oy = 1; oy <= toothH; oy++) {
          const zLim = oy === toothH ? 0 : 1;
          for (let dz = -zLim; dz <= zLim; dz++) {
            setCarapaceVoxel(x, toothBaseY + oy, CZ + dz, false, true, false);
          }
        }
      }
    }
  }

  // C. Upper Movable Dactylus Saw-Claw (dx = -5..+25, high scimitar arch hooking down)
  for (let dx = -5; dx <= 25; dx++) {
    const t = (dx + 5) / 30.0; // 0..1
    const yCenter = 28.0 + Math.sin(t * Math.PI * 0.92) * 9.5 - Math.pow(t, 2.6) * 5.2;
    const halfH = (4.6 * (1 - t * 0.76)) + 0.7;
    const halfZ = (4.2 * (1 - t * 0.72)) + 0.8;

    for (let y = Math.floor(yCenter - halfH); y <= Math.ceil(yCenter + halfH); y++) {
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz++) {
        const ny = (y - yCenter) / halfH;
        const nz = dz / halfZ;
        const d = Math.hypot(ny, nz);
        if (d > 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isInnerFace = dz > 0 && ny < 0.35;
        const isBladeEdge = ny < -0.58;
        const isDorsalCrest = ny > 0.72 && ((dx % 3) === 0);
        setCarapaceVoxel(x, y, z, isInnerFace, isBladeEdge, isDorsalCrest);
      }
    }

    // Five downward-pointing razor sawteeth along the upper claw's inner biting edge
    if (dx >= 1 && dx <= 21) {
      const toothPhase = (dx + 1) % 4;
      const toothBaseY = Math.round(yCenter - halfH);
      const toothH = toothPhase === 1 ? 3 : (toothPhase === 2 ? 2 : (toothPhase === 0 ? 1 : 0));
      const x = CX + dx;
      if (toothH === 0) {
        // Crisp sawtooth gap carved via g.clear()
        for (let oy = 0; oy <= 3; oy++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (inBounds(x, toothBaseY - oy, CZ + dz)) {
              g.clear(x, toothBaseY - oy, CZ + dz);
            }
          }
        }
      } else {
        for (let oy = 1; oy <= toothH; oy++) {
          const zLim = oy === toothH ? 0 : 1;
          for (let dz = -zLim; dz <= zLim; dz++) {
            setCarapaceVoxel(x, toothBaseY - oy, CZ + dz, false, true, false);
          }
        }
      }
    }
  }

  // Ensure a clean open gape between upper and lower jaws at the bifurcation root
  for (let dx = -2; dx <= 5; dx++) {
    for (let y = 19; y <= 23; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        if (inBounds(x, y, z)) g.clear(x, y, z);
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Beveled dark reef-slate plinth & barnacle crust (matte_organic)
    slateDark: paint('ashlar', 0x242a30),
    slateMid: paint('ashlar', 0x38414a),
    slateLight: paint('ashlar', 0x525e6a),
    barnacleMid: paint('plaster', 0xc6bfb0),
    barnacleBright: paint('plaster', 0xe6dfd2),
    jointChitinDark: paint('scale', 0x4e1814),
    // Forged dark-iron display stanchions & riveted brass nameplate (metallic_forged)
    ironDark: paint('metal', 0x22262c),
    ironMid: paint('metal', 0x3b424d),
    ironHighlight: paint('metal', 0x626c7c),
    brassDark: paint('metal', 0x74541c),
    brassMid: paint('metal', 0xb88c34),
    brassBright: paint('metal', 0xe8c468),
    // Glossy crimson-vermilion crab carapace & pearlescent celadon-white inner nacre (glazed_ceramic)
    shellDark: paint('glaze', 0x6e1412),
    shellCrimson: paint('glaze', 0xa61e18),
    shellVermilion: paint('glaze', 0xd63422),
    shellCoralRidge: paint('glaze', 0xf0623c),
    nacreDeep: paint('glaze', 0x9ec4ba),
    nacreCeladon: paint('glaze', 0xc2e2d8),
    nacreHighlight: paint('glaze', 0xeaf6f2),
    bladeIvory: paint('glaze', 0xede6d4),
    // Iridescent mother-of-pearl sheen veins (translucent_crystal)
    nacreCrystal: paint('glaze', 0xdcf8f2),
  };

  // 1. Beveled reef-slate plinth, riveted brass plaque & openwork forged iron easel
  buildTrophyEaselAndPlinth(g, pal);

  // 2. Massive curved crimson serrated pincer plate with pearlescent celadon nacre interior
  buildSawclawPincerPlate(g, pal);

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
  min: Object.freeze({ x: -0.24, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.24, y: 0.34, z: 0.12 }),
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
  name: '锯螯蟹巨钳甲',
  nameEn: 'Sawclaw Giantcrab Serrated Pincer Plate',
  lore: '讨伐锯螯礁巨蟹后卸下的赤红锯齿鳌壳，内壁呈珍珠青白光泽而外缘锋利坚硬，稍加打磨即可制成破甲大剑刃面。',
  category: 'relic',
  domain: 'monsters',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'crab', 'pincer', 'carapace', 'monster_part', 'trophy']),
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
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze([
      'matte_organic',
      'metallic_forged',
      'glazed_ceramic',
      'translucent_crystal',
    ]),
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
