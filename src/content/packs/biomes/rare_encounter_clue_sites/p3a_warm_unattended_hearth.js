/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p3a_warm_unattended_hearth.js
 * Phase 3 Wave P3A10 HM Hearth rework (neon01):
 * `c9_clu_warm_unattended_hearth`
 * (余温无人石灶 / Warm Unattended Roadside Hearth).
 *
 * Mysterious roadside dry-stone travel hearth clue site grounded at y = 0:
 * - Irregular roadside dirt, gravel, and mossy turf patch supporting a U-shaped dry-stone
 *   field cobble cooking hearth with soot-blackened hob ledges.
 * - Vivid `emissive_lamp` lingering red-orange coal bed, glowing charred firewood tips, and
 *   low flickering ember flames licking beneath the forgotten tin stew-pot (thick cores visible
 *   across LOD0 and LOD1 under nocturnal moonlight).
 * - Short rear dry-stone draft baffle cowl enclosing an unobstructed vertical draft flue
 *   (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Flat roadside rock with carved wooden stirring spoon, abandoned stitched leather canteen,
 *   and folded wool travel cloak bundle with brass clasp.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c9_clu_warm_unattended_hearth';
export const entryId = ITEM_ID;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'timber', 'fabric', 'forged_metal', 'brass', 'emissive_lamp']);

const VOXEL_SIZE = 0.008;
const DIM_X = 120; // 0.960m
const DIM_Y = 80; // 0.640m
const DIM_Z = 106; // 0.848m

const CX = 60;
const CZ = 53;

// Unobstructed vertical draft flue inside rear dry-stone cowl
const FLUE_X0 = 51;
const FLUE_X1 = 69;
const FLUE_Z0 = 21;
const FLUE_Z1 = 30;
const FLUE_BOTTOM_V = 8;
const FLUE_TOP_V = 74;

export const facadePlan = Object.freeze({
  a: 4,
  b: 115,
  c: 4,
  d: 101,
  grade: 0,
  plate: 30,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const ROADSIDE_FLUE_CHANNEL = Object.freeze({
  id: 'roadside_hearth_stone_cowl_flue',
  kind: 'stone_baffle_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([ROADSIDE_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'warm_unattended_roadside_hearth',
      kind: 'roadside_travel_hearth',
      fireboxCenter: localNominal(60, 10, 52),
      potCenter: localNominal(60, 38, 52),
      flueChannelId: ROADSIDE_FLUE_CHANNEL.id,
      flueTopPos: localNominal(60, FLUE_TOP_V, 25.5),
      topOutlet: localNominal(60, FLUE_TOP_V, 25.5),
      supportsCampCooking: true,
    }),
  ]),
});

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'roadside_clue_hearth',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  materials: CANONICAL_MATERIALS,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hearth_firebox_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'hearth_fuel_mouth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.22, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.12, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'hearth_clue_rock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.3, y: 0.12, z: 0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.48 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_hearth_light',
      kind: 'light',
      socket: 'hearth_firebox_front',
      at: Object.freeze([0, 0.12, 0]),
    }),
    Object.freeze({
      id: 'port_hearth_fuel',
      kind: 'fuel',
      socket: 'hearth_fuel_mouth',
      at: Object.freeze([0, 0.08, 0.06]),
      accepts: Object.freeze(['firewood', 'coal']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_hearth_clue',
      kind: 'clue',
      socket: 'hearth_clue_rock',
      at: Object.freeze([0.3, 0.1, 0.1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '余温无人石灶',
  nameZh: '余温无人石灶',
  nameEn: 'Warm Unattended Roadside Hearth',
  lore: '荒野路旁余温尚存的无主干砌旅人石灶，熏黑石灶膛内红炭余烬与微弱火苗仍明灭闪烁，半截焦木柴端泛着炽光；铁条上架着被遗忘的熏黑锡炖锅，扁石搁着木勺，旁侧遗落皮水囊与折叠斗篷。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(112 * VOXEL_SIZE),
  footprintD: r3(98 * VOXEL_SIZE),
  totalHeightM: r3(75 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['biome', 'clue_site', 'prop', 'roadside', 'hearth', 'flue']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function addEmberFlame(g, fx, baseY, fz, height, baseR, P) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const rad = Math.max(1, Math.round(baseR * (1 - t * 0.72)));
    const swayX = Math.round(Math.sin(t * Math.PI * 1.4 + fx) * 1.1);
    const swayZ = Math.round(Math.cos(t * Math.PI * 1.2 + fz) * 0.9);
    const col = t < 0.38 ? P.emberGold : t < 0.72 ? P.emberMid : P.emberDeep;
    clampBox(
      g,
      fx + swayX - rad,
      baseY + dy,
      fz + swayZ - rad,
      fx + swayX + rad,
      baseY + dy,
      fz + swayZ + rad,
      col,
      'emissive_lamp'
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    earthDark: 0x524538,
    earthMid: 0x6b5b49,
    gravelTan: 0x857867,
    mossDeep: 0x3b592c,
    mossBright: 0x54783c,
    stoneDark: 0x4b4f54,
    stoneMid: 0x676c72,
    stoneLight: 0x83888f,
    stoneWarm: 0x7b7265,
    sootBlack: 0x202225,
    sootMid: 0x323539,
    ashPale: 0x76787a,
    ashDark: 0x4d4f52,
    emberDeep: 0xff3b0a,
    emberMid: 0xff6618,
    emberGold: 0xff9e2c,
    charWoodBlack: 0x242120,
    woodBark: 0x543a24,
    woodSplit: 0xc29c6b,
    spoonWood: 0xb68b57,
    stewBroth: 0x5e3c24,
    tinBlackened: 0x292d33,
    tinMid: 0x484f58,
    tinRim: 0x737c87,
    ironDark: 0x24282d,
    leatherDark: 0x5c3622,
    leatherMid: 0x7e4c2e,
    cloakGreen: 0x3b5441,
    cloakFold: 0x2b3e30,
    cloakEdge: 0x6c6556,
    brassBright: 0xd4aa4a,
  };

  // ---------------------------------------------------------------------------
  // 1. Roadside dirt, gravel & mossy turf patch grounded at y = 0..2
  // ---------------------------------------------------------------------------
  for (let z = 4; z <= 101; z += 1) {
    for (let x = 4; x <= 115; x += 1) {
      const nx = (x - CX) / 55;
      const nz = (z - CZ) / 48;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.02) continue;
      g.set(x, 0, z, P.earthDark, 'stone');
      g.set(x, 1, z, P.earthMid, 'stone');
      if (d2 > 0.72) {
        const mossCol = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? P.mossDeep : P.mossBright;
        g.set(x, 2, z, mossCol, 'stone');
      } else {
        const patch = (Math.floor(x / 8) + Math.floor(z / 8)) % 3;
        g.set(x, 2, z, patch === 0 ? P.earthMid : patch === 1 ? P.gravelTan : P.earthDark, 'stone');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. U-shaped dry-stone travel hearth, blackened hob & short rear baffle flue
  // ---------------------------------------------------------------------------
  for (let y = 2; y <= 30; y += 1) {
    const course = Math.floor((y - 2) / 5);
    const col = y >= 27 ? P.sootMid : course % 3 === 0 ? P.stoneDark : course % 3 === 1 ? P.stoneMid : P.stoneWarm;
    clampBox(g, 35, y, 22, 46, y, 68, col);
    clampBox(g, 74, y, 22, 85, y, 68, col);
    if (y <= 14) {
      clampBox(g, 32, y, 26, 35, y, 64, P.stoneLight);
      clampBox(g, 85, y, 26, 88, y, 64, P.stoneLight);
    }
  }
  clampBox(g, 46, 3, 28, 46, 28, 66, P.sootBlack);
  clampBox(g, 74, 3, 28, 74, 28, 66, P.sootBlack);
  clampBox(g, 34, 29, 32, 47, 30, 68, P.stoneLight);
  clampBox(g, 73, 29, 32, 86, 30, 68, P.stoneLight);

  for (let y = 2; y <= FLUE_TOP_V; y += 1) {
    const t = Math.max(0, (y - 24) / (FLUE_TOP_V - 24));
    const stepT = Math.floor(t * 5) / 5;
    const x0 = Math.round(40 + stepT * 5);
    const x1 = Math.round(80 - stepT * 5);
    const z0 = Math.round(14 + stepT * 2);
    const z1 = Math.round(37 - stepT * 3);
    const isCap = y >= FLUE_TOP_V - 1;
    const course = Math.floor((y - 2) / 5);
    const col = isCap
      ? P.stoneLight
      : course % 3 === 0
        ? P.stoneDark
        : course % 3 === 1
          ? P.stoneMid
          : P.stoneWarm;
    clampBox(g, x0, y, z0, x1, y, z1, col);
  }
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z1, FLUE_X1, 24, 42);
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // Warm ash bed & BLAZING `emissive_lamp` lingering charcoal/ember core inside firebox (z = 40..66)
  clampBox(g, 47, 3, 36, 73, 4, 68, P.ashDark);
  clampBox(g, 49, 4, 39, 71, 5, 65, P.ashPale);

  // Thick glowing red-orange ember mound (`emissive_lamp`, clearly visible in LOD0 & LOD1)
  clampBox(g, 49, 4, 41, 71, 8, 63, P.emberDeep, 'emissive_lamp');
  clampBox(g, 51, 5, 43, 69, 10, 61, P.emberMid, 'emissive_lamp');
  clampBox(g, 55, 6, 47, 65, 12, 57, P.emberGold, 'emissive_lamp');

  // Low flickering lingering ember flames licking under the stew-pot (y = 10..23)
  addEmberFlame(g, 60, 10, 52, 13, 3, P);
  addEmberFlame(g, 55, 9, 55, 9, 2, P);
  addEmberFlame(g, 65, 9, 50, 10, 2, P);
  if (!isLod1) {
    addEmberFlame(g, 62, 9, 58, 7, 2, P);
  }

  // Two half-burned firewood sticks with glowing charred inner tips (`emissive_lamp`) protruding out the mouth
  clampBox(g, 51, 5, 51, 55, 9, 59, P.emberMid, 'emissive_lamp');
  clampBox(g, 51, 5, 59, 55, 8, 63, P.charWoodBlack);
  clampBox(g, 50, 4, 63, 54, 7, 78, P.woodBark);
  clampBox(g, 51, 5, 78, 53, 6, 79, P.woodSplit);

  clampBox(g, 64, 5, 49, 68, 9, 57, P.emberMid, 'emissive_lamp');
  clampBox(g, 64, 5, 57, 68, 8, 62, P.charWoodBlack);
  clampBox(g, 65, 4, 62, 69, 7, 76, P.woodBark);
  clampBox(g, 66, 5, 76, 68, 6, 77, P.woodSplit);

  // ---------------------------------------------------------------------------
  // 3. Forged-iron cooking crossbars & forgotten blackened tin stew-pot
  // ---------------------------------------------------------------------------
  clampBox(g, 40, 30, 46, 80, 31, 48, P.ironDark, 'forged_metal');
  clampBox(g, 40, 30, 56, 80, 31, 58, P.ironDark, 'forged_metal');

  const potCx = 60;
  const potCz = 52;
  for (let y = 32; y <= 44; y += 1) {
    const rad = y === 44 ? 9.4 : y <= 34 ? 8.2 : 9.0;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          if (y >= 35 && d < rad - 1.5) continue;
          const col = y <= 37 ? P.tinBlackened : y >= 43 ? P.tinRim : P.tinMid;
          g.set(potCx + dx, y, potCz + dz, col, 'forged_metal');
        }
      }
    }
  }
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if (Math.hypot(dx, dz) <= 7.0) {
        g.set(potCx + dx, 39, potCz + dz, P.stewBroth, 'stone');
      }
    }
  }
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      if (Math.hypot(dx, dz) <= 8.0) {
        g.set(potCx + 3 + dx, 45, potCz - 2 + dz, P.tinMid, 'forged_metal');
      }
    }
  }
  clampBox(g, potCx + 2, 46, potCz - 3, potCx + 4, 47, potCz - 1, P.brassBright, 'brass');
  strand(
    g,
    [
      [potCx - 9, 43, potCz],
      [potCx - 6, 49, potCz + 4],
      [potCx, 51, potCz + 5],
      [potCx + 6, 49, potCz + 4],
      [potCx + 9, 43, potCz],
    ],
    P.ironDark,
    0,
    'forged_metal'
  );

  // ---------------------------------------------------------------------------
  // 4. Flat roadside rock & forgotten carved wooden stirring spoon
  // ---------------------------------------------------------------------------
  for (let y = 2; y <= 11; y += 1) {
    const shrink = y >= 10 ? 2 : y >= 8 ? 1 : 0;
    const rx = 10 - shrink;
    const rz = 9 - shrink;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.04) {
          const col = y === 11 ? P.stoneLight : y >= 8 ? P.stoneMid : P.stoneDark;
          g.set(97 + dx, y, 65 + dz, col, 'stone');
        }
      }
    }
  }
  strand(g, [[91, 12, 60], [102, 12, 70]], P.spoonWood, 0, 'stone');
  clampBox(g, 90, 12, 59, 94, 13, 63, P.spoonWood);
  clampBox(g, 91, 13, 60, 93, 13, 62, P.stewBroth);

  // ---------------------------------------------------------------------------
  // 5. Abandoned leather canteen & folded travel cloak bundle
  // ---------------------------------------------------------------------------
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 6.2) {
        const col = d >= 5.0 ? P.leatherDark : P.leatherMid;
        clampBox(g, 22, 8 + dy, 48 + dz, 26, 8 + dy, 48 + dz, col);
      }
    }
  }
  clampBox(g, 23, 14, 47, 25, 17, 49, P.brassBright, 'brass');
  strand(g, [[22, 10, 42], [18, 4, 46], [20, 3, 56], [24, 8, 54]], P.leatherDark, 0, 'fabric');

  clampBox(g, 12, 3, 66, 33, 6, 85, P.cloakFold);
  clampBox(g, 13, 7, 67, 32, 10, 84, P.cloakGreen);
  clampBox(g, 15, 11, 69, 30, 12, 82, P.cloakEdge);
  clampBox(g, 21, 3, 65, 24, 12, 86, P.leatherDark);
  clampBox(g, 21, 12, 74, 24, 13, 77, P.brassBright, 'brass');

  // Final authoritative carve of unobstructed rear vertical draft flue (y = 8..76)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);
  ctx.inspectGrid?.(g, 'root');

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  machineSpec,
  kineticParts,
  interactionSockets,
  atomicSpec,
  spec,
  build,
  buildVisual,
});
