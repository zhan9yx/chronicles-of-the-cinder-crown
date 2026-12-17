/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_crossroad_windward_stele.js
 * Session 5 Phase 5 - Wave P5F15 (Crossroad Cloud-Carved Windward Stele).
 *
 * Implements the V3.2 Mastercraft relic landmark prop
 * `c10_run_crossroad_windward_stele`
 * (`pack_c10_ancient_ruins_and_shrines`):
 * - Two-tier stepped weathered bluestone plinth grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, reinforced with bronze mortise clamps
 *   (`matte_organic`, `metallic_forged`).
 * - Thick carved bluestone windward stele shaft featuring recessed front and
 *   back inscription panels with four-direction mileage markings, relief
 *   warding cloud-scrolls, and a softly gleaming central ward medallion
 *   (`emissive_glow`).
 * - Heavy stepped stone capstone roof with upturned eaves draped in lush
 *   ancient olive-emerald moss.
 * - Front-left pedestal ledge carries a forged-iron crossroad wayfinder storm
 *   lantern with glowing amber flame core (`emissive_glow`) and translucent
 *   lantern glass (`translucent_crystal`); front-right ledge holds a carved
 *   stone offering dish piled with orchard fruits.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_crossroad_windward_stele';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 104;
const GRID_D = 56;
const CX = 31;
const CZ = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '路口镇风碑',
  nameEn: 'Crossroad Cloud-Carved Windward Stele',
  category: 'relic',
  subCategory: 'shrine_windward_stele',
  voxelSizeMeters: VOXEL_SIZE,
  landmark: Object.freeze({ role: 'crossroad_wayfinder_stele', lightSource: 'wayfinder_lantern' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stele', 'crossroad', 'windward', 'bluestone', 'lantern', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.12, 1.96, 1.00]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.12, 1.96, 1.00]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'read_stele',
      kind: 'inspect',
      offset: Object.freeze([0, 1.15, 0.58]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the two-tier stepped bluestone plinth grounded strictly flush at
 * gy = 0..15 across both LOD0 and LOD1, with beveled moldings, moss crevices,
 * and a forward-extending offering & lantern apron (+Z).
 */
function buildSteppedBluestonePlinth(g, pal) {
  // Tier 1 broad base slab (gy = 0..6): dx in [-26..26], dz in [-19..23]
  for (let y = 0; y <= 6; y++) {
    const inset = y === 6 ? 1 : 0;
    for (let dx = -26 + inset; dx <= 26 - inset; dx++) {
      for (let dz = -19 + inset; dz <= 23 - inset; dz++) {
        // Chamfered plinth corners
        const ax = Math.abs(dx);
        const az = Math.max(-dz, dz - 4);
        if (ax + az > 42 - inset) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        const isSeam = (dx === 0 || dz === 0 || Math.abs(dx) === 13) && y >= 1 && y <= 5;
        const isMossCrevice = y === 6 && hash <= 2 && (Math.abs(dx) >= 16 || dz <= -12);

        let col = pal.stoneMid;
        if (isMossCrevice) col = hash === 0 ? pal.mossBright : pal.mossMid;
        else if (y === 0) col = pal.stoneDark;
        else if (isSeam) col = pal.stoneShadow;
        else if (hash <= 3) col = pal.stoneDark;
        else if (hash >= 16) col = pal.stoneLight;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Tier 2 upper stele pedestal & front offering shelf (gy = 7..14)
  for (let y = 7; y <= 14; y++) {
    const isCornice = y === 13 || y === 14;
    const hw = isCornice ? 22 : 20;
    const minDz = isCornice ? -14 : -13;
    const maxDz = isCornice ? 19 : 18;

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = minDz; dz <= maxDz; dz++) {
        if (Math.abs(dx) === hw && (dz === minDz || dz === maxDz)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 17;
        // Carved cloud-band relief frieze along y = 10..11 on the pedestal sides
        const isFrieze = (y === 10 || y === 11) && (Math.abs(dx) === hw || dz === maxDz || dz === minDz);
        const cloudWave = Math.sin((dx + dz) * 0.45) > 0.2;

        let col = pal.stoneMid;
        if (isFrieze && cloudWave) col = pal.stoneCarveLight;
        else if (y === 14 && hash <= 1 && Math.abs(dx) >= 14) col = pal.mossDark;
        else if (y === 14) col = pal.stoneLight;
        else if (hash <= 3) col = pal.stoneDark;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Four weathered bronze mortise clamps anchoring the stele collar onto the plinth (gy = 15..18)
  for (const sx of [-13, 13]) {
    for (const sz of [-6, 4]) {
      for (let y = 15; y <= 18; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            const x = CX + sx + dx;
            const z = CZ + sz + dz;
            if (!inBounds(x, y, z)) continue;
            g.set(x, y, z, y === 18 ? pal.bronzeBright : pal.bronzeDark, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * 2. Sculpts the thick carved bluestone windward stele shaft (gy = 15..78)
 * centered at (CX, CZ - 2) with recessed front/back inscription panels,
 * four-direction mileage markings, cloud-scroll borders, and a softly glowing
 * central wind-warding rune medallion (`emissive_glow`).
 */
function buildWindwardSteleShaft(g, pal) {
  const scz = CZ - 2;

  for (let y = 15; y <= 78; y++) {
    // Gentle classical taper from base (hw=14, hd=6) to shoulder (hw=12, hd=5)
    const t = (y - 15) / 63;
    const hw = Math.round(14 - t * 1.6);
    const hd = y <= 20 ? 6 : 5;

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        // Beveled vertical stone corners
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;

        const x = CX + dx;
        const z = scz + dz;
        if (!inBounds(x, y, z)) continue;

        const onFrontFace = dz === hd;
        const onBackFace = dz === -hd;
        const inPanel = Math.abs(dx) <= hw - 3 && y >= 22 && y <= 72;

        // Carve recessed tablet panel 1 voxel deep on front and back faces
        if ((onFrontFace || onBackFace) && inPanel) {
          // Leave raised relief cloud-scroll border frame inside the panel perimeter
          const isInnerFrame =
            Math.abs(dx) === hw - 3 || y === 22 || y === 72 ||
            (y === 65 && Math.abs(dx) <= hw - 4);
          if (!isInnerFrame) {
            continue;
          }
        }

        const onPanelFloor = (dz === hd - 1 || dz === -(hd - 1)) && inPanel;
        const hash = ((x * 31 + y * 17 + z * 19) >>> 0) % 19;

        if (onPanelFloor) {
          // Central wind-warding cloud & compass medallion (y = 52..62)
          const rMed = Math.hypot(dx, y - 57);
          const isMedRing = rMed >= 3.6 && rMed <= 5.0;
          const isMedCore = rMed <= 2.1;
          // Four-direction mileage glyph columns below the medallion (y = 26..48)
          const inGlyphCol = y >= 26 && y <= 48 && (Math.abs(dx) === 6 || Math.abs(dx) === 2);
          const isGlyphStroke = inGlyphCol && (((y + Math.abs(dx) * 3) % 4) !== 0);
          // Cloud-scroll header relief (y = 66..71)
          const isCloudHeader = y >= 66 && y <= 71 && (Math.sin(dx * 0.75 + y * 0.6) > 0.25);

          if (dz === hd - 1 && (isMedCore || (isMedRing && (dx === 0 || y === 57)))) {
            // Softly glowing ancient wind-ward rune accent on the front medallion
            g.set(x, y, z, isMedCore ? pal.runeWarmGlow : pal.runeCyanGlow, 'emissive_glow');
          } else if (isMedRing || isCloudHeader) {
            g.set(x, y, z, pal.stoneCarveLight, 'matte_organic');
          } else if (isGlyphStroke) {
            g.set(x, y, z, pal.stoneShadow, 'matte_organic');
          } else {
            g.set(x, y, z, hash <= 3 ? pal.stoneDark : pal.stonePanel, 'matte_organic');
          }
        } else {
          // Outer weathered bluestone shaft with side wind-flute grooves & moss flecks
          const isSideFlute = Math.abs(dx) === hw && Math.abs(dz) === 1 && y >= 24 && y <= 72 && (y % 6 !== 0);
          const isMossCreep = y >= 68 && hash <= 2 && Math.abs(dx) >= hw - 2;
          let col = pal.stoneMid;
          if (isMossCreep) col = hash === 0 ? pal.mossBright : pal.mossMid;
          else if (isSideFlute) col = pal.stoneShadow;
          else if (hash <= 3) col = pal.stoneDark;
          else if (hash >= 16) col = pal.stoneLight;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 3. Builds the heavy stepped hipped-eave bluestone capstone roof (gy = 78..97)
 * with upturned cloud-scroll corner eaves and thick ancient moss blankets.
 */
function buildMossyStoneCapstone(g, pal) {
  const scz = CZ - 2;

  // Lower bracket neck & flared eave skirt (gy = 78..83)
  for (let y = 78; y <= 83; y++) {
    const spread = y <= 79 ? 2 : (y <= 81 ? 5 : 7);
    const hw = 13 + spread;
    const hd = 6 + Math.round(spread * 0.72);

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        // Upturned corner eave tips
        const cornerLift = (Math.abs(dx) >= hw - 2 && Math.abs(dz) >= hd - 2) ? 1 : 0;
        const x = CX + dx;
        const z = scz + dz;
        const fy = y + cornerLift;
        if (!inBounds(x, fy, z)) continue;

        const hash = ((x * 23 + fy * 13 + z * 29) >>> 0) % 15;
        const isEaveEdge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        let col = pal.stoneMid;
        if (y === 83 && isEaveEdge && hash <= 6) col = hash <= 2 ? pal.mossBright : pal.mossMid;
        else if (isEaveEdge) col = pal.stoneCarveLight;
        else if (hash <= 3) col = pal.stoneDark;
        g.set(x, fy, z, col, 'matte_organic');
      }
    }
  }

  // Stepped hipped capstone roof slopes draped with thick ancient moss (gy = 84..94)
  for (let y = 84; y <= 94; y++) {
    const t = (y - 84) / 10;
    const hw = Math.max(4, Math.round(19 * (1 - t * 0.72)));
    const hd = Math.max(2, Math.round(10 * (1 - t * 0.78)));

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        const x = CX + dx;
        const z = scz + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterSlope = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1 || y === 94;
        const hash = ((x * 19 + y * 31 + z * 11) >>> 0) % 13;
        // Rich organic moss patches hugging the upper roof slopes, especially on the -X / -Z windward side
        const mossBias = (dx < 4 ? 2 : 0) + (dz < 2 ? 2 : 0);
        const isMoss = isOuterSlope && (hash < 5 + mossBias);

        let col = pal.stoneMid;
        if (isMoss) {
          col = hash <= 2 ? pal.mossBright : (hash <= 5 ? pal.mossMid : pal.mossDark);
        } else if (Math.abs(dx) === hw || Math.abs(dz) === hd) {
          col = pal.stoneLight;
        } else {
          col = pal.stoneDark;
        }
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Carved stone cloud-ridge finial crowning the capstone peak (gy = 95..98)
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const h = 95 + (Math.abs(dx) <= 2 ? 2 : (Math.abs(dx) === 5 ? 1 : 0));
      for (let y = 95; y <= h; y++) {
        const x = CX + dx;
        const z = scz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === h ? pal.stoneCarveLight : pal.stoneMid;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 4. Places the forged-iron crossroad wayfinder storm lantern on the front-left
 * pedestal ledge (`lx = CX - 13, lz = CZ + 12, gy = 15..33`) with warm amber
 * glowing flame (`emissive_glow`) and translucent storm glass (`translucent_crystal`).
 */
function buildWayfinderLantern(g, pal) {
  const lx = CX - 13;
  const lz = CZ + 12;

  // Octagonal forged-iron lantern base (gy = 15..17)
  for (let y = 15; y <= 17; y++) {
    const rMax = y === 15 ? 4.4 : 3.8;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.hypot(dx, dz) > rMax) continue;
        g.set(lx + dx, y, lz + dz, y === 17 ? pal.ironHighlight : pal.ironBody, 'metallic_forged');
      }
    }
  }

  // Open lantern chamber (gy = 18..26): 4 corner iron mullions, translucent glass panes & glowing flame core
  for (let y = 18; y <= 26; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const x = lx + dx;
        const z = lz + dz;
        if (!inBounds(x, y, z)) continue;

        if (ax === 3 && az === 3) {
          // Four sturdy forged-iron corner mullions
          g.set(x, y, z, y % 3 === 0 ? pal.ironHighlight : pal.ironBody, 'metallic_forged');
        } else if (ax === 3 || az === 3) {
          // Thin translucent warm-tinted storm glass panes
          g.set(x, y, z, pal.lanternGlass, 'translucent_crystal');
        } else if (ax <= 1 && az <= 1 && y >= 19 && y <= 24) {
          // Warm flickering amber-gold wayfinder flame core (`emissive_glow`)
          const isHotCenter = ax === 0 && az === 0 && y >= 20 && y <= 23;
          g.set(x, y, z, isHotCenter ? pal.flameBright : pal.flameWarm, 'emissive_glow');
        }
      }
    }
  }

  // Stepped vented pyramidal iron lantern hood & top bail ring (gy = 27..33)
  for (let y = 27; y <= 31; y++) {
    const half = Math.max(1, 5 - (y - 27));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (Math.abs(dx) === half && Math.abs(dz) === half && half >= 3) continue;
        g.set(lx + dx, y, lz + dz, y === 27 ? pal.ironHighlight : pal.ironDark, 'metallic_forged');
      }
    }
  }
  // Top hanging ring (gy = 32..34)
  g.set(lx - 1, 32, lz, pal.ironHighlight, 'metallic_forged');
  g.set(lx + 1, 32, lz, pal.ironHighlight, 'metallic_forged');
  g.set(lx - 1, 33, lz, pal.ironHighlight, 'metallic_forged');
  g.set(lx + 1, 33, lz, pal.ironHighlight, 'metallic_forged');
  g.set(lx, 34, lz, pal.ironHighlight, 'metallic_forged');
}

/**
 * 5. Places a carved stone offering dish piled with colorful orchard fruits
 * (crimson apples, golden pears, and oranges) on the front-right pedestal ledge.
 */
function buildFruitOfferings(g, pal) {
  const ox = CX + 13;
  const oz = CZ + 12;

  // Low carved stone offering bowl (gy = 15..17)
  for (let y = 15; y <= 17; y++) {
    const outerR = y === 15 ? 4.2 : (y === 16 ? 5.2 : 5.6);
    const innerR = y <= 15 ? 0 : 4.2;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = ox + dx;
        const z = oz + dz;
        if (!inBounds(x, y, z)) continue;
        if (r >= innerR) {
          g.set(x, y, z, y === 17 ? pal.stoneCarveLight : pal.stoneDark, 'matte_organic');
        }
      }
    }
  }

  // Four plump traveler offering fruits stacked neatly in the dish (gy = 16..22)
  const fruits = [
    { x: ox - 2, y: 17, z: oz - 1, r: 2.0, col: pal.appleRed, hi: pal.appleBright },
    { x: ox + 2, y: 17, z: oz - 1, r: 2.0, col: pal.orangeFruit, hi: pal.pearGold },
    { x: ox, y: 17, z: oz + 2, r: 2.0, col: pal.pearGold, hi: pal.pearBright },
    { x: ox, y: 20, z: oz, r: 1.8, col: pal.appleRed, hi: pal.appleBright },
  ];
  for (const fr of fruits) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -1; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dy, dz) > fr.r) continue;
          const x = fr.x + dx;
          const y = fr.y + dy;
          const z = fr.z + dz;
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, dy >= 1 ? fr.hi : fr.col, 'matte_organic');
        }
      }
    }
    // Tiny green leaf accent on top fruit
    if (inBounds(fr.x, fr.y + 2, fr.z)) {
      g.set(fr.x, fr.y + 2, fr.z, pal.mossBright, 'matte_organic');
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
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Weathered bluestone ashlar & carved relief stone
    stoneShadow: paint('ashlar', 0x353c45),
    stoneDark: paint('ashlar', 0x4b5561),
    stoneMid: paint('ashlar', 0x64707d),
    stonePanel: paint('ashlar', 0x586370),
    stoneLight: paint('ashlar', 0x7d8a96),
    stoneCarveLight: paint('ashlar', 0x94a1ad),
    // Ancient olive-emerald moss blankets
    mossDark: paint('silk', 0x2c4d28),
    mossMid: paint('silk', 0x436e36),
    mossBright: paint('silk', 0x629446),
    // Forged iron wayfinder lantern & bronze stele mortise clamps (metallic_forged)
    ironDark: paint('metal', 0x1e2126),
    ironBody: paint('metal', 0x2f333a),
    ironHighlight: paint('metal', 0x4e545e),
    bronzeDark: paint('metal', 0x6b512c),
    bronzeBright: paint('metal', 0x9c783e),
    // Warm amber lantern flame & subtle stele ward medallion glow (emissive_glow)
    flameWarm: paint('glaze', 0xff8c28),
    flameBright: paint('glaze', 0xffdc78),
    runeWarmGlow: paint('glaze', 0xffb84d),
    runeCyanGlow: paint('glaze', 0x72d8e8),
    // Storm lantern translucent glass (translucent_crystal)
    lanternGlass: paint('glaze', 0xf2e4c2),
    // Traveler fruit offerings (matte_organic)
    appleRed: paint('timber', 0xb82824),
    appleBright: paint('timber', 0xdc4434),
    orangeFruit: paint('timber', 0xdc7222),
    pearGold: paint('plaster', 0xd8b238),
    pearBright: paint('plaster', 0xedd25c),
  };

  // 1. Two-tier stepped weathered bluestone plinth grounded flush at gy = 0..14
  buildSteppedBluestonePlinth(g, pal);

  // 2. Carved bluestone windward stele shaft with mileage markings & ward medallion
  buildWindwardSteleShaft(g, pal);

  // 3. Stepped hipped-eave bluestone capstone draped in ancient moss
  buildMossyStoneCapstone(g, pal);

  // 4. Forged-iron crossroad wayfinder storm lantern with glowing flame core
  buildWayfinderLantern(g, pal);

  // 5. Carved stone offering dish piled with orchard fruits
  buildFruitOfferings(g, pal);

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
  min: Object.freeze({ x: -0.560, y: 0, z: -0.500 }),
  max: Object.freeze({ x: 0.560, y: 1.980, z: 0.500 }),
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
  name: '路口镇风碑',
  nameEn: 'Crossroad Cloud-Carved Windward Stele',
  lore: '岔路中央矗立刻有四方里程与驱邪云纹的厚重青石碑，碑帽覆着苍苔，碑座置有指路风灯与供果。',
  category: 'relic',
  domain: 'biomes',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'stele', 'crossroad', 'windward', 'bluestone', 'ruins']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'medium_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'emissive_glow', 'translucent_crystal']),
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
