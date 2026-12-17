/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_pearl_diver_shell_shrine.js
 * Session 5 Phase 5 (Wave P5F15 / Seat neon03) standalone Relic V3.2 module:
 * `c10_run_pearl_diver_shell_shrine` (pack_c10_ancient_ruins_and_shrines).
 *
 * Sculpted Coastal Diver Giant-Shell Shrine
 * (`祈航贝壳龛` / `Coastal Diver Giant-Shell Shrine`):
 * - Two-tier coral-white limestone masonry plinth and fluted altar pedestal
 *   inlaid with nacre tiles, grounded flush at y = 0 across both LOD0 and LOD1
 *   (`matte_voxel` + `glazed_ceramic`).
 * - Monumental fan-fluted giant scallop-and-tridacna shell hood arching over
 *   the sea-facing shrine niche with rosy-coral, pearl-ivory, and iridescent
 *   turquoise-nacre interior bands (`glazed_ceramic` + `matte_voxel`), crowned
 *   by a weathered bronze maritime finial (`metallic_forged`).
 * - Shrine heart holding a luminous sea-blue glass pearl orb (`emissive_glow`)
 *   mounted inside a three-clawed forged-bronze wave cradle (`metallic_forged`).
 * - Draped with fishermen's braided golden-straw peace knots tied with crimson
 *   cord and flanked by small conch shell offerings (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_pearl_diver_shell_shrine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 62;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '祈航贝壳龛',
  nameEn: 'Coastal Diver Giant-Shell Shrine',
  category: 'relic',
  subCategory: 'coastal_shrine',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({ primary: 'coral_limestone', accent: 'giant_shell_nacre' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'shrine', 'coastal', 'shell', 'pearl', 'ancient_ruins']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.25, 1.48, 1.05]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.25, 1.48, 1.05]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'sea_pearl_cradle_ring',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.725, 0.025]),
    minAngleRad: -0.35,
    maxAngleRad: 0.35,
    description: 'Weathered bronze meridian cradle ring embracing the sea-blue glass pearl orb',
  }),
]);

/**
 * Sculpts the two-tier coral-white limestone masonry plinth, fluted altar
 * pedestal, inlaid abalone mosaic strips, and side offering ledges grounded
 * strictly flush at gy = 0..18.
 */
function buildCoralStonePlinthAndPedestal(g, pal) {
  const cx = 28;
  const cz = 24;

  // 1. Two-tier chamfered octagonal coral-white limestone plinth (gy = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const halfW = y <= 2 ? 22 : 18;
    const halfD = y <= 2 ? 18 : 15;
    const octLim = y <= 2 ? 32 : 26;

    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > octLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        const isEdge = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1 || (Math.abs(dx) + Math.abs(dz) >= octLim - 1);
        const isLichen = y <= 2 && isEdge && ((gx * 7 + gz * 13) % 9 === 0);
        const isBlockSeam = (Math.abs(dx) % 6 === 0) || (Math.abs(dz) % 5 === 0);

        let col;
        if (isLichen) {
          col = pal.seaLichen(gx, y, gz);
        } else if (y === 0) {
          col = pal.coralShadow(gx, y, gz);
        } else if (isBlockSeam) {
          col = pal.coralSeam(gx, y, gz);
        } else {
          col = isEdge ? pal.coralBright(gx, y, gz) : pal.coralMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'matte_voxel');
      }
    }
  }

  // 2. Coral-stone altar pedestal body & flared altar table deck (gy = 6..18)
  for (let y = 6; y <= 18; y += 1) {
    const isCornice = y >= 16;
    const halfW = isCornice ? 16 : 13;
    const halfD = isCornice ? 13 : 11;
    const octLim = isCornice ? 24 : 20;

    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > octLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        // Recessed wave-carved front fascia panel inlaid with iridescent nacre mosaic (gy = 9..13, +Z face)
        const isFrontMosaic = y >= 9 && y <= 13 && dz === halfD && Math.abs(dx) <= 7;
        const isBronzeTrim = (y === 8 || y === 14) && dz === halfD && Math.abs(dx) <= 8;

        if (isFrontMosaic) {
          const wave = Math.sin(dx * 0.75 + y * 0.6);
          const col = wave > 0.25 ? pal.nacreTeal(gx, y, gz) : (wave < -0.25 ? pal.nacreRose(gx, y, gz) : pal.nacrePearl(gx, y, gz));
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (isBronzeTrim) {
          g.set(gx, y, gz, pal.bronzeMain(gx, y, gz), 'metallic_forged');
        } else {
          const isFlute = !isCornice && (Math.abs(dx) === halfW || Math.abs(dz) === halfD) && ((dx + dz) % 3 === 0);
          const col = isCornice
            ? pal.coralBright(gx, y, gz)
            : (isFlute ? pal.coralSeam(gx, y, gz) : pal.coralMain(gx, y, gz));
          g.set(gx, y, gz, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts the coral-stone side framing pillars, deep curved apse, and the
 * monumental fan-fluted giant scallop-and-tridacna shell hood arching over
 * the shrine niche (`gy = 18..57`).
 */
function buildGiantShellCanopyAndNiche(g, pal) {
  const cx = 28;
  const cz = 24;

  // 1. Twin coral-stone side pillars flanking the niche (x = cx +/- 12, z = cz-3 .. cz+6, gy = 18..36)
  for (const side of [-1, 1]) {
    const px = cx + side * 12;
    for (let y = 18; y <= 36; y += 1) {
      const isCap = y <= 19 || y >= 35;
      const rPillar = isCap ? 2.6 : 2.1;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) > rPillar) continue;
          const gx = px + dx;
          const gz = cz + 2 + dz;
          const isInlay = y >= 22 && y <= 32 && y % 4 === 0 && dz >= 1;
          if (isInlay) {
            g.set(gx, y, gz, pal.nacreTeal(gx, y, gz), 'glazed_ceramic');
          } else {
            g.set(gx, y, gz, isCap ? pal.coralBright(gx, y, gz) : pal.coralMain(gx, y, gz), 'matte_voxel');
          }
        }
      }
    }
    // Small forged-bronze hanging peg on inner front of each pillar for peace straw knots (gy = 31)
    g.set(px - side * 2, 31, cz + 4, pal.bronzeBright(px - side * 2, 31, cz + 4), 'metallic_forged');
    g.set(px - side * 2, 31, cz + 5, pal.bronzeMain(px - side * 2, 31, cz + 5), 'metallic_forged');
  }

  // 2. Monumental fan-fluted giant shell canopy arching from rear base up and over the niche (gy = 19..56)
  // Shell center sits at (cx, 33, cz - 1), open toward +Z so the inner iridescent ribbed dome frames the pearl!
  const shY = 33.5;
  const shZ = cz - 1.0;

  for (let y = 19; y <= 56; y += 1) {
    for (let z = 6; z <= 37; z += 1) {
      for (let x = 8; x <= 48; x += 1) {
        const dx = x - cx;
        const dy = y - shY;
        const dz = z - shZ;

        // Open front mouth toward +Z for lower/middle niche; canopy hood extends forward over top (dy > 4)
        const frontLimit = dy > 2 ? (4.0 + Math.min(11.0, (dy - 2) * 0.72)) : 2.5;
        if (dz > frontLimit) continue;

        // Ellipsoidal shell radius with 9 deep radial scallop flutes fanning from the lower rear hinge
        const fanAng = Math.atan2(dx, Math.max(2.0, dy + 13.0));
        const ribWave = Math.cos(fanAng * 14.0);
        const rBase = Math.hypot(dx / 17.5, dy / 19.5, dz / 14.5);
        const effR = rBase - ribWave * 0.065;

        // Shell wall thickness between 0.78 and 1.02
        if (effR < 0.78 || effR > 1.02) continue;

        // Scalloped front wave-crest rim edge
        const isFrontRim = dz >= frontLimit - 1.6;
        const isInnerNacre = effR <= 0.87 || isFrontRim;
        const isOuterRibCrest = ribWave > 0.35;

        if (isInnerNacre) {
          // Lustrous iridescent giant-shell interior (`glazed_ceramic`)
          let col;
          if (isFrontRim && ribWave > 0.2) {
            col = pal.shellCoralPink(x, y, z);
          } else if (ribWave > 0.35) {
            col = pal.nacrePearl(x, y, z);
          } else if (dy > 6) {
            col = pal.nacreRose(x, y, z);
          } else {
            col = pal.nacreTeal(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else {
          // Weathered chalky coral-ivory & rose-striated outer shell back (`matte_voxel`)
          const col = isOuterRibCrest ? pal.shellOuterIvory(x, y, z) : pal.shellOuterWarm(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Weathered bronze maritime trident-and-star finial crowning the shell apex (gy = 54..59)
  for (let y = 54; y <= 59; y += 1) {
    g.set(cx, y, cz + 2, pal.bronzeBright(cx, y, cz + 2), 'metallic_forged');
    g.set(cx, y, cz + 1, pal.bronzeMain(cx, y, cz + 1), 'metallic_forged');
  }
  for (let dx = -3; dx <= 3; dx += 1) {
    g.set(cx + dx, 56, cz + 2, pal.bronzeMain(cx + dx, 56, cz + 2), 'metallic_forged');
    if (Math.abs(dx) === 3) {
      g.set(cx + dx, 57, cz + 2, pal.bronzeBright(cx + dx, 57, cz + 2), 'metallic_forged');
      g.set(cx + dx, 58, cz + 2, pal.bronzeBright(cx + dx, 58, cz + 2), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the forged-bronze wave cradle, luminous sea-blue glass pearl orb
 * (`emissive_glow`), braided golden-straw fishermen's peace knots, and coastal
 * conch offerings inside and around the shrine niche.
 */
function buildSeaPearlCradleAndPeaceKnots(g, pal) {
  const cx = 28;
  const cz = 25;

  // 1. Forged-bronze wave-scroll cradle pedestal (gy = 19..25)
  for (let y = 19; y <= 25; y += 1) {
    const rOut = y <= 20 ? 5.6 : (y <= 22 ? 3.2 : 4.4);
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        // Open three-clawed chalice silhouette at y = 23..25
        if (y >= 23 && r < rOut - 1.2) continue;
        if (y === 25 && Math.sin(Math.atan2(dz, dx) * 3) < 0.05) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isVerdigris = ((gx * 5 + y * 7 + gz * 3) % 7) === 0;
        const col = isVerdigris ? pal.bronzeVerdigris(gx, y, gz) : (y >= 24 ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz));
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Luminous sea-blue glass pearl orb (`emissive_glow`, center at gy = 29, r = 4.3)
  const orbY = 29;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 4.35) continue;
        const gx = cx + dx;
        const gy = orbY + dy;
        const gz = cz + dz;
        const isCoreBright = d <= 2.6 || (dy > 1 && dz > 1);
        const col = isCoreBright ? pal.pearlSeaBright(gx, gy, gz) : pal.pearlSeaDeep(gx, gy, gz);
        g.set(gx, gy, gz, col, 'emissive_glow');
      }
    }
  }

  // Delicate forged-bronze meridian cradle ring embracing the sea-blue orb (gy = 25..33)
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 5.2);
    const ry = Math.round(orbY + Math.sin(ang) * 5.2);
    g.set(rx, ry, cz, pal.bronzeBright(rx, ry, cz), 'metallic_forged');
  }

  // 3. Fishermen's braided golden-straw peace knots (`平安草结`) draped on front altar & side pegs
  // Front altar braided straw peace knot & crimson blessing cord (x = cx-6 .. cx+6, z = cz+9..11, gy = 17..20)
  for (let dx = -6; dx <= 6; dx += 1) {
    const gx = cx + dx;
    const archY = 19 + (Math.abs(dx) <= 2 ? 1 : 0);
    const gz = cz + 9;
    const isRedCord = Math.abs(dx) === 0 || Math.abs(dx) === 4;
    const col = isRedCord
      ? pal.knotCrimson(gx, archY, gz)
      : ((dx & 1) === 0 ? pal.strawGold(gx, archY, gz) : pal.strawWarm(gx, archY, gz));
    g.set(gx, archY, gz, col, 'matte_voxel');
    g.set(gx, archY - 1, gz + 1, isRedCord ? pal.knotCrimson(gx, archY - 1, gz + 1) : pal.strawWarm(gx, archY - 1, gz + 1), 'matte_voxel');
    // Hanging braided straw tassels at both ends (dx = +/- 5)
    if (Math.abs(dx) === 5) {
      for (let ty = 15; ty <= 18; ty += 1) {
        g.set(gx, ty, gz + 1, pal.strawGold(gx, ty, gz + 1), 'matte_voxel');
      }
    }
  }

  // Twin hanging fishermen's straw peace knots suspended from pillar bronze pegs (gy = 23..30)
  for (const side of [-1, 1]) {
    const kx = cx + side * 10;
    const kz = cz + 5;
    for (let y = 24; y <= 30; y += 1) {
      const isLoop = y >= 27 && y <= 29;
      const isTie = y === 26;
      if (isLoop) {
        g.set(kx - 1, y, kz, pal.strawGold(kx - 1, y, kz), 'matte_voxel');
        g.set(kx + 1, y, kz, pal.strawWarm(kx + 1, y, kz), 'matte_voxel');
      } else if (isTie) {
        g.set(kx - 1, y, kz, pal.knotCrimson(kx - 1, y, kz), 'matte_voxel');
        g.set(kx, y, kz, pal.knotCrimson(kx, y, kz), 'matte_voxel');
        g.set(kx + 1, y, kz, pal.knotCrimson(kx + 1, y, kz), 'matte_voxel');
      } else {
        g.set(kx, y, kz, pal.strawGold(kx, y, kz), 'matte_voxel');
      }
    }
  }

  // 4. Small coastal diver offerings on the altar flanks: spiral conch shells & tiny bronze incense bowl
  const conches = [
    { x: cx - 8, z: cz + 5, dir: -1 },
    { x: cx + 8, z: cz + 5, dir: 1 },
  ];
  for (const cn of conches) {
    for (let step = 0; step <= 3; step += 1) {
      const rad = Math.max(1, 2 - Math.floor(step / 2));
      for (let dy = 0; dy <= rad; dy += 1) {
        for (let dz = -rad; dz <= rad; dz += 1) {
          const gx = cn.x + step * cn.dir;
          const gy = 19 + dy;
          const gz = cn.z + dz;
          const col = step === 0 ? pal.shellCoralPink(gx, gy, gz) : pal.shellOuterIvory(gx, gy, gz);
          g.set(gx, gy, gz, col, step === 0 ? 'glazed_ceramic' : 'matte_voxel');
        }
      }
    }
  }

  // Small weathered bronze offering bowl on the front-center step (gy = 6..8, z = cz + 13)
  for (let y = 6; y <= 8; y += 1) {
    const rOut = y === 6 ? 2.4 : 3.1;
    const rIn = y === 6 ? 0 : 1.9;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const gx = cx + dx;
        const gz = cz + 13 + dz;
        g.set(gx, y, gz, y === 8 ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz), 'metallic_forged');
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
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    coralShadow: paint('ashlar', 0xbab4a4),
    coralSeam: paint('ashlar', 0xc9c3b4),
    coralMain: paint('ashlar', 0xe6e0d2),
    coralBright: paint('ashlar', 0xf5f1e6),
    seaLichen: paint('plaster', 0x739c88),

    shellOuterWarm: paint('plaster', 0xdfd0bc),
    shellOuterIvory: paint('plaster', 0xf2e9dc),
    shellCoralPink: paint('glaze', 0xe8998d),
    nacrePearl: paint('glaze', 0xf7f2eb),
    nacreRose: paint('glaze', 0xf0c7c9),
    nacreTeal: paint('glaze', 0x78c7c4),

    bronzeMain: paint('metal', 0x8f6b3e),
    bronzeBright: paint('metal', 0xc99c57),
    bronzeVerdigris: paint('metal', 0x528f7e),

    pearlSeaDeep: paint('glaze', 0x1ca8e8),
    pearlSeaBright: paint('glaze', 0x6eeeff),

    strawWarm: paint('thatch', 0xbd9446),
    strawGold: paint('thatch', 0xdec06b),
    knotCrimson: paint('silk', 0xb8302c),
  };

  // 1. Coral-white limestone masonry plinth & altar pedestal grounded at gy = 0
  buildCoralStonePlinthAndPedestal(g, pal);

  // 2. Coral-stone framing pillars & monumental fan-fluted giant shell canopy
  buildGiantShellCanopyAndNiche(g, pal);

  // 3. Forged-bronze wave cradle, luminous sea-blue pearl orb, braided peace knots & conches
  buildSeaPearlCradleAndPeaceKnots(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.575, y: 0, z: -0.475 }),
  max: Object.freeze({ x: 0.575, y: 1.5, z: 0.475 }),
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
    tag: 'prop_relic_shrine',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '祈航贝壳龛',
  nameEn: 'Coastal Diver Giant-Shell Shrine',
  lore: '珊瑚白石砌成双层祭坛基座，斑斓巨贝扇形棱纹拱起海岸祈航小龛，龛心锻铜浪纹托架供奉微光海蓝琉璃珠，龛沿垂挂渔家编织的金色平安草结与海螺供品。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'shrine', 'coastal', 'shell', 'pearl', 'ancient_ruins']),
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
    maxVertices: 48000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'emissive_glow']),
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
