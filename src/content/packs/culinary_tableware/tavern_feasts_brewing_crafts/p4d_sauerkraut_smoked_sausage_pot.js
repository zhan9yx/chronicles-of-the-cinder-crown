/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_sauerkraut_smoked_sausage_pot.js
 * Session 5 Phase 4 (Wave P4F29 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_sauerkraut_smoked_sausage_pot` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Sauerkraut Smoked Sausage Pot (`酸菜熏肠炖锅` / `Sauerkraut Smoked Sausage Pot`):
 * - Braided rustic reed trivet grounded strictly flush at y = 0 (`matte_voxel`).
 * - Squat burgundy-enameled cast-iron Dutch oven pot (`glazed_ceramic`) with
 *   cream-enameled interior, seasoned black cast-iron rim collar (`metallic_forged`),
 *   and twin loop handles.
 * - Brimming with bubbling golden-ivory shredded sauerkraut broth (`translucent_crystal`),
 *   thick smoky mahogany kielbasa sausage links, halved smoked pork ribs with
 *   exposed bone tips, dark blue-indigo juniper berries, an olive bay leaf, and
 *   gentle rising translucent steam wisps.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_sauerkraut_smoked_sausage_pot';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 32;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '酸菜熏肠炖锅',
  nameEn: 'Sauerkraut Smoked Sausage Pot',
  category: 'small_prop',
  subCategory: 'culinary_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 4, style: 'enameled_dutch_oven' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['sauerkraut', 'sausage', 'kielbasa', 'dutch_oven', 'stew', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.17, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.17, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the braided rustic trivet grounded strictly flush at gy = 0.
 */
function buildBraidedTrivet(g, pal, isLod1) {
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 18.8],
      [1, 19.8],
      [2, 19.2],
    ],
    pal.reedBase,
    'matte_voxel',
  );

  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 19.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const ang = Math.atan2(dz, dx);
      const ringIdx = Math.floor(r / 2.5);
      const isGroove = Math.abs(r - ringIdx * 2.5) < 0.42;
      const isStitch = !isLod1 && r > 6 && Math.abs(((ang + Math.PI) * 10 / (Math.PI * 2)) % 1 - 0.5) < 0.08;
      if (isStitch) {
        setSafe(g, x, 2, z, pal.reedBind(x, 2, z), 'matte_voxel');
      } else if (isGroove) {
        setSafe(g, x, 2, z, pal.reedDark(x, 2, z), 'matte_voxel');
      } else if ((ringIdx + Math.floor(ang * 4)) % 2 === 0) {
        setSafe(g, x, 2, z, pal.reedLight(x, 2, z), 'matte_voxel');
      }
      if (r >= 18.4 && r <= 19.8) {
        setSafe(g, x, 1, z, pal.reedDark(x, 1, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the squat enameled cast-iron Dutch oven pot (gy = 3..15).
 */
function potRadiusAt(y) {
  if (y <= 4) return 13.8 + (y - 3) * 1.1;
  if (y <= 14) return 14.9 + ((y - 4) / 10) * 1.2;
  return 16.4;
}

/**
 * Sculpts the squat burgundy-enameled cast-iron Dutch oven pot with twin loop
 * handles and seasoned matte-black cast-iron rim (`glazed_ceramic` + `metallic_forged`).
 */
function buildEnameledDutchOven(g, pal) {
  // 1. Solid Dutch oven bottom (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = potRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, CX + dx, y, CZ + dz, pal.enamelDeep(CX + dx, y, CZ + dz), 'glazed_ceramic');
      }
    }
  }

  // 2. Squat enameled exterior walls, cream enameled interior & black iron rim (gy = 5..15)
  for (let y = 5; y <= 15; y += 1) {
    const rOut = potRadiusAt(y);
    const rIn = rOut - 2.0;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 15) {
          // Exposed seasoned matte-black cast-iron lip collar
          setSafe(g, x, y, z, r >= rOut - 0.8 ? pal.ironEdge(x, y, z) : pal.ironRim(x, y, z), 'metallic_forged');
        } else if (r <= rIn + 0.85) {
          // Warm cream enameled interior wall
          setSafe(g, x, y, z, pal.enamelCream(x, y, z), 'glazed_ceramic');
        } else {
          // Deep burgundy-crimson enamel exterior gradient
          const col = y >= 11 ? pal.enamelBright(x, y, z) : (y <= 7 ? pal.enamelDeep(x, y, z) : pal.enamelMid(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Twin enameled loop handles at -X and +X (gy = 12..14)
  for (const sx of [-1, 1]) {
    for (let y = 12; y <= 14; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let step = 0; step <= 4; step += 1) {
          const x = CX + sx * (16 + step);
          const z = CZ + dz;
          const isLoop = step === 4 || Math.abs(dz) >= 3 || y === 14;
          if (!isLoop) continue;
          if (step === 4 && Math.abs(dz) === 4) continue;
          const col = y === 14 ? pal.enamelBright(x, y, z) : pal.enamelDeep(x, y, z);
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the Dutch oven with bubbling golden-ivory shredded sauerkraut broth,
 * thick smoky mahogany kielbasa sausage links, halved smoked pork ribs,
 * juniper berries, bay leaf, and gentle rising translucent steam.
 */
function buildSauerkrautSausagesAndSteam(g, pal, isLod1) {
  const brothY = 13;

  // 1. Simmering golden-ivory shredded sauerkraut broth (gy = 5..14)
  for (let y = 5; y <= brothY; y += 1) {
    const rFill = potRadiusAt(y) - 2.05;
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);
        if (y >= brothY - 1) {
          // Shredded sauerkraut strands floating in bubbling translucent golden broth
          const isShred = Math.sin(x * 0.9 + z * 0.6) > 0.25;
          if (y === brothY && isShred && h > 0.35) {
            const kCol = h > 0.72 ? pal.krautIvory(x, y, z) : pal.krautGold(x, y, z);
            setSafe(g, x, y, z, kCol, 'matte_voxel');
          } else {
            const bCol = h > 0.78 ? pal.brothBubble(x, y, z) : pal.brothGolden(x, y, z);
            setSafe(g, x, y, z, bCol, 'translucent_crystal');
          }
        } else {
          setSafe(g, x, y, z, pal.krautGold(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // Extra heaped shredded sauerkraut mound rising to gy = 14..15 in center
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 10.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const wave = Math.sin(dx * 0.8 - dz * 0.7) * 0.5 + hash3(x, 14, z);
      if (wave > 0.72) {
        setSafe(g, x, 14, z, wave > 1.1 ? pal.krautIvory(x, 14, z) : pal.krautGold(x, 14, z), 'matte_voxel');
      }
    }
  }

  // 2. Two thick smoky mahogany kielbasa sausage links coiled on top (gy = 13..17)
  const links = [
    { startAng: -2.45, endAng: -0.25, rad: 7.4, yLift: 14.8 },
    { startAng: 0.35, endAng: 2.35, rad: 7.2, yLift: 15.0 },
  ];
  for (const lk of links) {
    const steps = 22;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const ang = lk.startAng + (lk.endAng - lk.startAng) * t;
      const sx = CX + Math.cos(ang) * lk.rad;
      const sz = CZ + Math.sin(ang) * lk.rad;
      const sy = lk.yLift + Math.sin(t * Math.PI) * 0.8;
      const endTaper = t < 0.14 ? 0.65 + (t / 0.14) * 0.35 : (t > 0.86 ? 0.65 + ((1 - t) / 0.14) * 0.35 : 1.0);
      const tubeR = 2.35 * endTaper;
      const isScore = !isLod1 && (i % 4 === 2);

      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            const d = Math.hypot(dx, dy, dz);
            if (d > tubeR) continue;
            const x = Math.round(sx + dx);
            const y = Math.round(sy + dy);
            const z = Math.round(sz + dz);
            if (isScore && dy >= 1) {
              setSafe(g, x, y, z, pal.kielbasaScore(x, y, z), 'matte_voxel');
            } else if (dy >= 1 && d > tubeR - 0.8 && hash3(x, y, z) > 0.45) {
              setSafe(g, x, y, z, pal.kielbasaGlaze(x, y, z), 'glazed_ceramic');
            } else {
              const col = hash3(x, y, z) > 0.5 ? pal.kielbasaMahogany(x, y, z) : pal.kielbasaSmoked(x, y, z);
              setSafe(g, x, y, z, col, 'matte_voxel');
            }
          }
        }
      }
    }
  }

  // 3. Two halved smoked pork ribs nestled across the center with pale bone tips (gy = 13..17)
  const ribs = [
    { cx: CX - 2, cz: CZ + 1, dxDir: 1, dzDir: -1 },
    { cx: CX + 3, cz: CZ - 2, dxDir: -1, dzDir: 1 },
  ];
  for (const rb of ribs) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx / 3.1, (dy - 1.2) / 2.1, dz / 2.2);
          if (d > 1.0) continue;
          const x = rb.cx + dx;
          const y = 14 + dy;
          const z = rb.cz + dz;
          const isBoneEnd = (dx * rb.dxDir) >= 2 && dy >= 1;
          const col = isBoneEnd
            ? pal.ribBone(x, y, z)
            : (dy === 3 ? pal.ribGlaze(x, y, z) : pal.ribMeat(x, y, z));
          setSafe(g, x, y, z, col, isBoneEnd ? 'matte_voxel' : (dy === 3 ? 'glazed_ceramic' : 'matte_voxel'));
        }
      }
    }
  }

  // 4. Olive bay leaf & dark indigo juniper berries tucked atop the sauerkraut
  for (let i = -3; i <= 3; i += 1) {
    const bx = CX + i;
    const bz = CZ + 8;
    const span = Math.abs(i) >= 2 ? 0 : 1;
    for (let dz = -span; dz <= span; dz += 1) {
      setSafe(g, bx, 15, bz + dz, dz === 0 ? pal.bayVein(bx, 15, bz + dz) : pal.bayLeaf(bx, 15, bz + dz), 'matte_voxel');
    }
  }
  const junipers = [
    [CX - 8, CZ - 2], [CX + 8, CZ + 1], [CX - 3, CZ - 9],
    [CX + 4, CZ + 8], [CX, CZ - 4], [CX - 5, CZ + 5],
  ];
  for (let i = 0; i < junipers.length; i += 1) {
    if (isLod1 && i % 2 === 1) continue;
    const [jx, jz] = junipers[i];
    setSafe(g, jx, 15, jz, pal.juniperBerry(jx, 15, jz), 'glazed_ceramic');
  }

  // 5. Gentle rising translucent steam wisps above the hot Dutch oven (gy = 18..28)
  const wisps = isLod1
    ? [{ bx: CX, bz: CZ, phase: 0.6, hMax: 7 }]
    : [
        { bx: CX - 3, bz: CZ - 2, phase: 0.3, hMax: 10 },
        { bx: CX + 4, bz: CZ + 1, phase: 2.3, hMax: 9 },
        { bx: CX - 1, bz: CZ + 4, phase: 4.2, hMax: 8 },
      ];
  for (const w of wisps) {
    for (let i = 0; i <= w.hMax; i += 1) {
      const sy = 18 + i;
      const sx = Math.round(w.bx + Math.sin(i * 0.65 + w.phase) * 1.5);
      const sz = Math.round(w.bz + Math.cos(i * 0.55 + w.phase) * 1.3);
      setSafe(g, sx, sy, sz, pal.steamMist(sx, sy, sz), 'translucent_crystal');
      if (i >= 2 && i <= w.hMax - 2) {
        setSafe(g, sx + 1, sy, sz, pal.steamSoft(sx + 1, sy, sz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    reedBase: paint('plaster', 0xb89354),
    reedLight: paint('plaster', 0xd4b272),
    reedDark: paint('timber', 0x8a6834),
    reedBind: paint('timber', 0x634620),

    enamelBright: paint('glaze', 0xa62629),
    enamelMid: paint('glaze', 0x821b1e),
    enamelDeep: paint('glaze', 0x571013),
    enamelCream: paint('glaze', 0xf0e7d3),

    ironRim: paint('metal', 0x242830),
    ironEdge: paint('metal', 0x454c59),

    krautIvory: paint('plaster', 0xf2e4b3),
    krautGold: paint('plaster', 0xd9be73),
    brothGolden: paint('glaze', 0xe6c873),
    brothBubble: paint('glaze', 0xfaf0c5),

    kielbasaMahogany: paint('timber', 0x7d2d17),
    kielbasaSmoked: paint('timber', 0x541b0c),
    kielbasaScore: paint('plaster', 0xb86646),
    kielbasaGlaze: paint('glaze', 0xa33f1f),

    ribMeat: paint('timber', 0x6b2c1a),
    ribGlaze: paint('glaze', 0x8f3f21),
    ribBone: paint('plaster', 0xede6d5),

    bayLeaf: paint('silk', 0x59703c),
    bayVein: paint('silk', 0x7e965b),
    juniperBerry: paint('glaze', 0x2c385c),

    steamMist: paint('glaze', 0xf2f7fa),
    steamSoft: paint('glaze', 0xd8e6ed),
  };

  // 1. Braided rustic trivet grounded strictly flush at gy = 0
  buildBraidedTrivet(g, pal, isLod1);

  // 2. Squat burgundy-enameled cast-iron Dutch oven pot with twin loop handles
  buildEnameledDutchOven(g, pal);

  // 3. Shredded sauerkraut broth, kielbasa links, smoked ribs, juniper, bay leaf & steam
  buildSauerkrautSausagesAndSteam(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.120, y: 0, z: -0.120 }),
  max: Object.freeze({ x: 0.120, y: 0.174, z: 0.120 }),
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
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '酸菜熏肠炖锅',
  nameEn: 'Sauerkraut Smoked Sausage Pot',
  lore: '酒红珐琅铸铁双耳矮炖锅稳坐于手工草编隔热垫上，锅内翻滚着金白酸菜浓汤，盘卧着厚实烟熏红褐基尔巴萨香肠与半剖熏猪肋排，点缀靛蓝杜松子、月桂叶与袅袅热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'sauerkraut', 'sausage', 'dutch_oven', 'tavern_feast']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c7_tav_sauerkraut_smoked_sausage_pot_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.747,
    "floorY": 0.031,
    "rimY": 0.148,
    "innerBoundsM": {
      "min": [
        -0.089,
        0.031,
        -0.084
      ],
      "max": [
        0.089,
        0.148,
        0.084
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.148,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.071
    },
    "pourPort": {
      "localPos": [
        0.08,
        0.148,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.029
    }
  }),
]);
