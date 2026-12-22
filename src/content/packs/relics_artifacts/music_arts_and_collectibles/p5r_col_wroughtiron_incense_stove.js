/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_wroughtiron_incense_stove.js
 * Session 5 Phase 5 - Wave P5F28 Seat 4 (Wrought-Iron Vine Incense Burner).
 *
 * Implements the V3.2 Mastercraft collectible relic prop
 * `c11_col_wroughtiron_incense_stove`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Four-footed black wrought-iron scroll stand grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`metallic_forged`), rising into an
 *   openwork forged-vine gallery cage with twin scroll handles (openings
 *   carved cleanly via `g.clear()`).
 * - Kiln-fired red-clay terracotta charcoal bowl (`matte_voxel`) nestled inside
 *   the iron vine frame, hollowed with `g.clear()` and filled with pale incense
 *   ash, cedar chips, ambergris incense pellets (`matte_voxel`), and warm
 *   smoldering charcoal embers (`emissive_glow`).
 * - Domed antique-bronze openwork lid (`metallic_forged`) pierced with eight
 *   smoke-vent apertures (`g.clear()`) and crowned with a tiered lotus-bud
 *   bronze finial.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_wroughtiron_incense_stove';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 54;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁艺香薰炉',
  nameEn: 'Wrought-Iron Vine Incense Burner',
  category: 'relic',
  subCategory: 'collectible_incense_burner',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'wroughtiron_cedar_ambergris_censer' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['incense_burner', 'wrought_iron', 'bronze_lid', 'terracotta', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.20, 0.26, 0.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.20, 0.26, 0.16]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'smell_cedar_ambergris_incense',
      kind: 'inspect',
      offset: Object.freeze([0, 0.15, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the black wrought-iron four-footed scroll stand grounded strictly
 * flush at gy = 0..11, openwork vine-scroll gallery cage (gy = 11..28), and
 * twin forged side scroll handles (`metallic_forged`, apertures carved via
 * `g.clear()`).
 */
function buildWroughtIronVineFrame(g, pal) {
  // Four outward-curving wrought-iron scroll feet at diagonal corners (gy = 0..12)
  const legAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of legAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let y = 0; y <= 12; y++) {
      const t = y / 12;
      // Graceful S-scroll leg curve: broad claw foot at y = 0 -> inward waist at y = 6 -> flares to bowl ring at y = 12
      const rad = 14.5 - 2.8 * Math.sin(t * Math.PI) - (y <= 1 ? -1.0 : 0);
      const lx = Math.round(CX + ca * rad);
      const lz = Math.round(CZ + sa * rad);
      const rFoot = y <= 1 ? 2 : 1;
      for (let dx = -rFoot; dx <= rFoot; dx++) {
        for (let dz = -rFoot; dz <= rFoot; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > rFoot + 1) continue;
          const col = y === 0 ? pal.ironDeep : (y % 3 === 0 ? pal.ironHighlight : pal.ironMid);
          setV(g, lx + dx, y, lz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Lower wrought-iron circular stretcher ring tying the four legs together (gy = 4..5)
  for (let y = 4; y <= 5; y++) {
    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        const d = Math.hypot(dx, dz);
        if (d >= 10.6 && d <= 12.8) {
          setV(g, CX + dx, y, CZ + dz, y === 5 ? pal.ironHighlight : pal.ironMid, 'metallic_forged');
        }
      }
    }
  }

  // Bulbous openwork wrought-iron vine-scroll gallery cage cradling the terracotta bowl (gy = 11..28)
  for (let y = 11; y <= 28; y++) {
    const ny = (y - 11) / 17;
    const rCage = 13.0 + 1.8 * Math.sin(ny * Math.PI);
    const isBand = y === 11 || y === 12 || y === 27 || y === 28;

    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -16; dz <= 16; dz++) {
        const d = Math.hypot(dx, dz);
        if (d < rCage - 1.5 || d > rCage) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);

        if (isBand) {
          // Solid riveted upper & lower forged-iron collar bands
          const isStud = (y === 12 || y === 27) && Math.abs(Math.sin(ang * 8.0)) > 0.92;
          setV(g, x, y, z, isStud ? pal.bronzeMid : (y === 28 ? pal.ironHighlight : pal.ironMid), 'metallic_forged');
          continue;
        }

        // Openwork intertwining wrought-iron vine scroll lattice
        const vineA = Math.sin(ang * 4.0 + ny * Math.PI * 2.2);
        const vineB = Math.sin(ang * 4.0 - ny * Math.PI * 2.2);
        const isPost = Math.abs(Math.cos(ang * 2.0 + Math.PI * 0.25)) > 0.93;
        const onVine = Math.abs(vineA) < 0.34 || Math.abs(vineB) < 0.34 || isPost;

        if (onVine) {
          const isRidge = Math.abs(vineA) < 0.14 || Math.abs(vineB) < 0.14;
          setV(g, x, y, z, isRidge ? pal.ironHighlight : pal.ironDeep, 'metallic_forged');
        } else {
          // Pierced lattice window carved cleanly via g.clear()
          g.clear(x, y, z);
        }
      }
    }
  }

  // Twin forged-iron side scroll ear-handles at x = CX +/- (14..19), gy = 17..25
  for (const side of [-1, 1]) {
    for (let y = 17; y <= 25; y++) {
      for (let d = 14; d <= 19; d++) {
        const x = CX + side * d;
        const dy = y - 21;
        const dxLocal = d - 15.8;
        const ell = Math.hypot(dxLocal / 3.1, dy / 3.9);
        if (ell <= 0.56) {
          // Clear open ring eye inside each scroll handle via g.clear()
          for (let oz = -1; oz <= 1; oz++) {
            g.clear(x, y, CZ + oz);
          }
        } else if (ell <= 1.05) {
          for (let oz = -1; oz <= 1; oz++) {
            if (Math.abs(oz) === 1 && ell > 0.92) continue;
            const col = oz === 0 && ell > 0.78 ? pal.ironHighlight : pal.ironMid;
            setV(g, x, y, CZ + oz, col, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * 2. Builds the kiln-fired red-clay terracotta charcoal bowl (`gy = 9..26`,
 * `matte_voxel`) nestled inside the iron cage, cleanly hollowed via `g.clear()`,
 * containing pale incense ash, cedar chips, ambergris pellets, and smoldering
 * glowing charcoal embers (`emissive_glow`).
 */
function buildTerracottaHearthAndIncense(g, pal) {
  // Rounded red-clay terracotta charcoal bowl (gy = 9..26)
  for (let y = 9; y <= 26; y++) {
    const ny = (y - 9) / 17;
    // Rounded bowl silhouette curving from bottom base to rolled rim
    const rOut = y <= 11 ? 6.5 + (y - 9) * 1.9 : 10.3 + 2.3 * Math.sin(ny * Math.PI * 0.78);
    const rIn = y >= 13 ? rOut - 2.1 : 0;

    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (y >= 13 && d < rIn) {
          // Hollow out interior hearth cavity via g.clear()
          g.clear(x, y, z);
          continue;
        }

        const hash = ((x * 13 + y * 7 + z * 19) >>> 0) % 13;
        let col = pal.clayMid;
        if (y >= 25) col = pal.clayRimLight;
        else if (y <= 11 || hash <= 2) col = pal.clayScorched;
        else if (hash >= 10) col = pal.clayBright;
        setV(g, x, y, z, col, 'clay_terracotta');
      }
    }
  }

  // Pale incense ash bed mounded gently inside the terracotta bowl (gy = 13..20)
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 9.1) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topAshY = Math.round(18.5 + 1.8 * Math.cos((d / 9.2) * Math.PI * 0.5));
      for (let y = 13; y <= topAshY; y++) {
        const hash = ((x * 11 + y * 5 + z * 17) >>> 0) % 9;
        const col = y === topAshY && hash <= 3 ? pal.ashLight : (hash <= 2 ? pal.ashShadow : pal.ashMid);
        setV(g, x, y, z, col, 'ash_ember');
      }
    }
  }

  // Smoldering glowing charcoal embers nestled at the heart of the ash bed (gy = 19..22)
  const emberCoords = [
    [0, 0, 2.5],
    [-3, 1, 1.9],
    [2, -2, 2.0],
    [1, 3, 1.8],
  ];
  for (const [ex, ez, er] of emberCoords) {
    const rCeil = Math.ceil(er);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dy = 0; dy <= 2; dy++) {
          const d = Math.hypot(dx, dz, dy * 1.15);
          if (d > er) continue;
          const isHotCore = d <= er * 0.58;
          const col = isHotCore ? pal.emberBrightOrange : pal.emberDeepRed;
          setV(g, CX + ex + dx, 20 + dy, CZ + ez + dz, col, 'emissive_glow');
        }
      }
    }
  }

  // Cedarwood chips & dark-ambergris incense pellets simmering beside the embers (gy = 20..24)
  // Crossed cedarwood slivers on the left-front of the ash mound
  for (let i = -3; i <= 3; i++) {
    setV(g, CX - 4 + i, 21, CZ + 3 + Math.round(i * 0.4), pal.cedarWarm, 'timber_cedar');
    setV(g, CX - 4 + i, 22, CZ + 3 + Math.round(i * 0.4), i === 0 ? pal.emberGoldTip : pal.cedarLight, i === 0 ? 'emissive_glow' : 'timber_cedar');
  }
  // Three rounded ambergris incense pellets resting on the warm ash
  for (const [px, pz] of [[4, 2], [-2, -4], [4, -3]]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        setV(g, CX + px + dx, 21, CZ + pz + dz, pal.ambergrisDark, 'wax_seal');
        setV(g, CX + px + dx, 22, CZ + pz + dz, dx === 0 && dz === 0 ? pal.ambergrisWarm : pal.ambergrisDark, 'wax_seal');
      }
    }
    // Tiny glowing ignition ember dot atop the central pellet
    setV(g, CX + px, 23, CZ + pz, pal.emberBrightOrange, 'emissive_glow');
  }
}

/**
 * 3. Builds the pierced antique-bronze openwork dome lid (`gy = 28..44`) with
 * eight smoke-vent cutouts (`g.clear()`) and a tiered lotus-bud bronze finial
 * (`gy = 44..50`, `metallic_forged`).
 */
function buildPiercedBronzeDomeLid(g, pal) {
  // Lower bronze seating lip & dome body (gy = 28..44)
  for (let y = 28; y <= 44; y++) {
    const ny = (y - 28) / 16;
    // Stepped shoulder transitioning into a graceful convex dome
    const rOut = y <= 29 ? 14.2 : 13.4 * Math.cos(ny * Math.PI * 0.46) + 1.2;
    const rIn = Math.max(0, rOut - 1.9);

    for (let dx = -15; dx <= 15; dx++) {
      for (let dz = -15; dz <= 15; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (d < rIn && y < 43) {
          // Keep underside of dome hollow via g.clear()
          g.clear(x, y, z);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        // Eight rhythmic pierced smoke-vent apertures around the mid-dome (gy = 31..40)
        const ventWave = Math.cos(ang * 8.0);
        const isLowerVent = y >= 31 && y <= 35 && ventWave > 0.48;
        const isUpperVent = y >= 37 && y <= 40 && Math.cos(ang * 8.0 + Math.PI / 8.0) > 0.56;
        if (isLowerVent || isUpperVent) {
          g.clear(x, y, z);
          continue;
        }

        // Patinated antique bronze with warm gold-bronze ribs & subtle verdigris accents
        const isRib = Math.abs(Math.sin(ang * 4.0)) > 0.90 || y === 29 || y === 36 || y === 42;
        const hash = ((x * 7 + y * 11 + z * 5) >>> 0) % 13;
        let col = pal.bronzeMid;
        if (isRib) col = pal.bronzeBright;
        else if (hash <= 2) col = pal.bronzePatina;
        else if (hash >= 10) col = pal.bronzeDark;
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Tiered bronze lotus-bud finial knob crowning the lid (gy = 44..50)
  const finialRadii = [3.4, 2.2, 3.0, 2.6, 1.9, 1.3, 0.8];
  for (let i = 0; i < finialRadii.length; i++) {
    const y = 44 + i;
    const r = finialRadii[i];
    const rCeil = Math.ceil(r);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const col = i >= 4 || i === 2 ? pal.bronzeBright : pal.bronzeMid;
        setV(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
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

  const pal = {
    // Black wrought-iron openwork vine four-footed frame & handles (`metallic_forged`)
    ironDeep: paint('metal', 0x191c20),
    ironMid: paint('metal', 0x2f343c),
    ironHighlight: paint('metal', 0x525a66),
    // Antique pierced bronze lid, patina & finial (`metallic_forged`)
    bronzeDark: paint('metal', 0x624d2a),
    bronzeMid: paint('metal', 0x9b7a3c),
    bronzeBright: paint('metal', 0xd1ad5c),
    bronzePatina: paint('metal', 0x567a68),
    // Kiln-fired red-clay terracotta charcoal bowl (`matte_voxel`)
    clayScorched: paint('ashlar', 0x5c281c),
    clayMid: paint('ashlar', 0x96432c),
    clayBright: paint('ashlar', 0xb6593c),
    clayRimLight: paint('ashlar', 0xc86d4e),
    // Incense ash bed, cedar chips & ambergris pellets (`matte_voxel`)
    ashShadow: paint('plaster', 0x7b7874),
    ashMid: paint('plaster', 0xa8a49c),
    ashLight: paint('plaster', 0xcac6be),
    cedarWarm: paint('timber', 0x8a522a),
    cedarLight: paint('timber', 0xb37442),
    ambergrisDark: paint('ashlar', 0x3a2822),
    ambergrisWarm: paint('ashlar', 0x644638),
    // Warm smoldering charcoal embers inside the hearth (`emissive_glow`)
    emberDeepRed: paint('glaze', 0xd62e14),
    emberBrightOrange: paint('glaze', 0xff6e1a),
    emberGoldTip: paint('glaze', 0xffc84a),
  };

  // 1. Black wrought-iron openwork vine four-footed frame & twin scroll handles
  buildWroughtIronVineFrame(g, pal);

  // 2. Red-clay terracotta charcoal bowl with ash, cedar chips, ambergris & glowing embers
  buildTerracottaHearthAndIncense(g, pal);

  // 3. Pierced antique-bronze openwork dome lid & tiered lotus-bud finial
  buildPiercedBronzeDomeLid(g, pal);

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
  min: Object.freeze({ x: -0.10, y: 0, z: -0.08 }),
  max: Object.freeze({ x: 0.10, y: 0.255, z: 0.08 }),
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
  name: '铁艺香薰炉',
  nameEn: 'Wrought-Iron Vine Incense Burner',
  lore: '黑铁锻打镂空藤蔓四足小香炉，红泥炭钵煨雪松与龙涎香丸，青铜镂花炉盖。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'incense_burner', 'wrought_iron', 'bronze_lid', 'terracotta', 'collectible']),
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
    maxVertices: 60000,
    declaredVertices: 48000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'clay_terracotta', 'timber_cedar', 'wax_seal', 'emissive_glow', 'ash_ember']),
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
