/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_forester_antler_shrine.js
 * Session 5 Phase 5 (Wave P5F15 / Seat neon02) standalone Part R relic module:
 * `c10_run_forester_antler_shrine` (`pack_c10_ancient_ruins_and_shrines`).
 *
 * Hollow-Oak Shed-Antler Forester Shrine (`鹿角守林龛`):
 * - Ancient gnarled oak stump (~1.12m wide x 1.32m tall x 0.84m deep) grounded
 *   strictly flush at y = 0 on mossy forest flagstones and buttressed roots
 *   (`matte_voxel`).
 * - Deeply hollowed arched woodland shrine niche carved cleanly via `g.clear()`,
 *   lined with warm heartwood planks, a carved forest-guardian totem plaque with
 *   subtle glowing emerald forest-rune inlay (`emissive_rune`), and a projecting
 *   cedar offering ledge.
 * - Crowned by a moss-tufted cedar-shingle gable hood and a majestic sweeping pair
 *   of snow-white naturally shed stag antlers bound with a forged-iron strap
 *   (`matte_voxel`, `metallic_forged`).
 * - Offerings on the ledge: textured woodland pinecones, dried forest mushrooms,
 *   and a forged-iron lantern cage housing a glowing ghostly-green fluorite core
 *   (`metallic_forged`, `emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_forester_antler_shrine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 68;
const GRID_D = 44;

const CX = 29;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '鹿角守林龛',
  nameEn: 'Hollow-Oak Shed-Antler Forester Shrine',
  category: 'relic',
  subCategory: 'woodland_shrine',
  voxelSizeMeters: VOXEL_SIZE,
  altarHeightMeters: 0.32,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'shrine_front_pray',
      kind: 'pray_altar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.86 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shrine_offering_ledge',
      kind: 'surface',
      socket: 'shrine_front_pray',
      at: Object.freeze([0, 0.32, 0.20]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['offering', 'lantern', 'small_prop']),
      clearanceM: Object.freeze([0.36, 0.28, 0.22]),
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
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Draws a tapered 3D capsule segment between two voxel coordinates.
 */
function paintTube(g, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, mat) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(4, Math.ceil(dist * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const span = Math.ceil(r);
    for (let dy = -span; dy <= span; dy += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (y < 0) continue;
          setSafe(g, x, y, z, colorFn(x, y, z, t), mat);
        }
      }
    }
  }
}

/**
 * Stamps the mossy woodland flagstone plinth and buttressed ancient oak stump
 * trunk grounded strictly flush at gy = 0, then carves the arched shrine niche.
 */
function buildHollowOakStumpShrine(g, pal) {
  // 1. Irregular mossy forest flagstone base grounded strictly at gy = 0..2
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 0 ? 21.5 : (y === 1 ? 20.5 : 19.2);
    const rz = y === 0 ? 18.0 : (y === 1 ? 17.0 : 15.8);
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const edgeJitter = Math.sin(ang * 5) * 0.9 + Math.cos(ang * 7) * 0.5;
        const d = Math.hypot(dx / (rx + edgeJitter), dz / (rz + edgeJitter));
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isMoss = y === 2 && (d > 0.78 || hash3(x >> 1, y, z >> 1) > 0.74);
        const col = isMoss
          ? (hash3(x, y, z) > 0.5 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z))
          : (y === 0 ? pal.stoneDark(x, y, z) : pal.stoneBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Ancient gnarled oak stump trunk with five buttressed roots (gy = 0..44)
  for (let y = 0; y <= 44; y += 1) {
    const t = y / 44;
    const baseR = 13.6 - t * 1.4;
    const rootFlare = y < 12 ? Math.pow((12 - y) / 12, 1.5) * 5.8 : 0;
    const span = Math.ceil(baseR + rootFlare) + 2;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const rootLobe = Math.pow(Math.max(0, Math.cos(ang * 5 + 0.4)), 2) * rootFlare;
        const barkFlute = Math.sin(ang * 14 + y * 0.08) * 0.55;
        const rOut = baseR + rootLobe + barkFlute;
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isBarkOuter = r >= rOut - 2.0;

        if (isBarkOuter) {
          const isMossPatch =
            (y <= 14 && rootLobe > 1.4 && hash3(x >> 1, y >> 1, z >> 1) > 0.52) ||
            (y >= 34 && z < CZ && hash3(x >> 1, y >> 1, z >> 1) > 0.62);
          const isGroove = barkFlute < -0.22;
          let col;
          if (isMossPatch) {
            col = hash3(x, y, z) > 0.5 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z);
          } else if (isGroove) {
            col = pal.barkDeep(x, y, z);
          } else {
            col = hash3(x, y >> 1, z) > 0.66 ? pal.barkLight(x, y, z) : pal.barkBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        } else {
          // Warm solid oak heartwood interior
          setSafe(g, x, y, z, pal.heartwoodBase(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 3. Carve deep arched woodland shrine niche on front +Z face via g.clear() (gy = 15..38)
  for (let y = 15; y <= 38; y += 1) {
    const halfW = y <= 30 ? 7.5 : Math.sqrt(Math.max(0, 1 - Math.pow((y - 30) / 8.2, 2))) * 7.5;
    for (let z = CZ + 1; z <= CZ + 18; z += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.abs(dx) > halfW) continue;
        // Back wall curved slightly inside stump
        const backZ = CZ + 2 + Math.round((dx * dx) * 0.03);
        if (z >= backZ) {
          g.clear(CX + dx, y, z);
        }
      }
    }
  }

  // 4. Planed cedar back-panel & carved woodland spirit totem plaque with emerald rune inlay
  for (let y = 16; y <= 34; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const x = CX + dx;
      const z = CZ + 2;
      if (y > 30 && Math.hypot(dx, y - 30) > 5.2) continue;
      const isFrame = Math.abs(dx) === 5 || y === 16;
      setSafe(g, x, y, z, isFrame ? pal.barkDeep(x, y, z) : pal.heartwoodWarm(x, y, z), 'matte_voxel');
    }
  }
  // Subtle glowing emerald woodland-spirit stag rune inlaid on center plaque (gy = 21..30)
  const runePts = [
    // Vertical rune trunk
    [0, 22], [0, 23], [0, 24], [0, 25], [0, 26], [0, 27], [0, 28],
    // Branching antler-like rune tines
    [-1, 27], [1, 27], [-2, 28], [2, 28], [-2, 29], [2, 29], [-1, 30], [1, 30],
    [-1, 24], [1, 24], [-2, 25], [2, 25],
  ];
  for (const [dx, y] of runePts) {
    const x = CX + dx;
    const z = CZ + 3;
    setSafe(g, x, y, z, pal.runeEmerald(x, y, z), 'emissive_rune');
  }

  // 5. Projecting rough-hewn cedar offering ledge & notched knee brackets (gy = 12..15)
  for (let y = 14; y <= 15; y += 1) {
    for (let z = CZ + 2; z <= CZ + 16; z += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.hypot(dx / 11.2, (z - (CZ + 6)) / 10.8) > 1.0) continue;
        const x = CX + dx;
        const isEdge = y === 14 || z === CZ + 16 || Math.abs(dx) === 10;
        const col = isEdge ? pal.barkDeep(x, y, z) : pal.heartwoodWarm(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
  // Twin wooden corbel brackets beneath the offering ledge (gy = 9..13)
  for (const side of [-7, 7]) {
    for (let y = 9; y <= 13; y += 1) {
      const zMax = CZ + 10 + (y - 9);
      for (let z = CZ + 8; z <= zMax; z += 1) {
        setSafe(g, CX + side, y, z, pal.barkBase(CX + side, y, z), 'matte_voxel');
        setSafe(g, CX + side + (side < 0 ? 1 : -1), y, z, pal.barkDeep(CX + side, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the weathered cedar-shingle gable roof hood and the majestic sweeping
 * pair of snow-white naturally shed stag antlers bound by a forged-iron strap.
 */
function buildRoofHoodAndShedAntlers(g, pal) {
  // 1. Overlapping cedar-shingle pitched gable roof hood (gy = 41..51)
  for (let y = 41; y <= 51; y += 1) {
    const rise = y - 41; // 0..10
    const halfW = Math.max(1, 17 - Math.round(rise * 1.55));
    const minZ = CZ - 14;
    const maxZ = CZ + 17;
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const isRoofSkin = Math.abs(dx) >= halfW - 2 || y >= 50;
        if (!isRoofSkin && z > CZ + 13) continue;
        const x = CX + dx;
        const isShingleStep = ((z + y) % 3 === 0);
        const isMoss = y >= 45 && z < CZ + 6 && hash3(x >> 1, y, z >> 1) > 0.68;
        let col;
        if (isMoss) {
          col = pal.mossBright(x, y, z);
        } else if (isShingleStep || y === 51) {
          col = pal.shingleDark(x, y, z);
        } else {
          col = pal.shingleBase(x, y, z);
        }
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Central forged-iron antler mounting plate & strap on front gable (gy = 44..49)
  const mountZ = CZ + 17;
  for (let y = 44; y <= 49; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx / 4.2, (y - 46.5) / 2.8) > 1.0) continue;
      const x = CX + dx;
      const isRivet = (Math.abs(dx) === 3 && y === 46) || (dx === 0 && y === 48);
      setSafe(g, x, y, mountZ, isRivet ? pal.ironEdge(x, y, mountZ) : pal.ironForged(x, y, mountZ), 'metallic_forged');
      setSafe(g, x, y, mountZ + 1, pal.ironForged(x, y, mountZ + 1), 'metallic_forged');
    }
  }

  // 3. Sweeping symmetrical pair of snow-white naturally shed stag antlers (gy = 46..66)
  const antlerColor = (x, y, z, t) => {
    if (t > 0.85) return pal.antlerTip(x, y, z);
    return hash3(x, y, z) > 0.6 ? pal.antlerWhite(x, y, z) : pal.antlerIvory(x, y, z);
  };

  for (const s of [-1, 1]) {
    // Main sweeping antler beam (3 smooth segments curving out, up, and slightly forward)
    paintTube(g, CX + s * 2, 47, mountZ + 1, CX + s * 11, 51, mountZ + 2, 1.85, 1.55, antlerColor, 'matte_voxel');
    paintTube(g, CX + s * 11, 51, mountZ + 2, CX + s * 20, 58, mountZ, 1.55, 1.25, antlerColor, 'matte_voxel');
    paintTube(g, CX + s * 20, 58, mountZ, CX + s * 23, 66, mountZ - 2, 1.25, 0.75, antlerColor, 'matte_voxel');

    // Brow tine sweeping forward & slightly up near base
    paintTube(g, CX + s * 6, 49, mountZ + 1, CX + s * 9, 54, mountZ + 5, 1.25, 0.72, antlerColor, 'matte_voxel');

    // Mid trez tine rising steeply inward/upward
    paintTube(g, CX + s * 14, 53, mountZ + 1, CX + s * 14, 62, mountZ + 3, 1.25, 0.72, antlerColor, 'matte_voxel');

    // Upper royal crown fork tines
    paintTube(g, CX + s * 19, 58, mountZ, CX + s * 16, 65, mountZ, 1.1, 0.70, antlerColor, 'matte_voxel');
    paintTube(g, CX + s * 21, 61, mountZ - 1, CX + s * 25, 65, mountZ + 1, 1.0, 0.68, antlerColor, 'matte_voxel');
  }
}

/**
 * Sculpts the woodland offerings resting on the cedar shrine ledge (gy = 16..27):
 * textured pinecones, dried forest mushrooms, and the glowing green fluorite lantern.
 */
function buildOfferingsAndFluoriteLantern(g, pal) {
  // 1. Two textured woodland pinecones on left offering ledge (x = 21..25, z = 28..33, gy = 16..20)
  const cones = [
    { cx: 22, cy: 17, cz: 30, rx: 2.0, ry: 2.5, rz: 2.0 },
    { cx: 25, cy: 17, cz: 32, rx: 1.7, ry: 2.1, rz: 1.7 },
  ];
  for (const cn of cones) {
    for (let dy = -1; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / cn.rx, (dy - 0.5) / cn.ry, dz / cn.rz);
          if (d > 1.0) continue;
          const x = cn.cx + dx;
          const y = cn.cy + dy;
          const z = cn.cz + dz;
          if (y < 16) continue;
          const isScaleTip = ((dx + dy + dz) & 1) === 0;
          setSafe(g, x, y, z, isScaleTip ? pal.pineconeScale(x, y, z) : pal.pineconeDark(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Cluster of dried forest mushrooms at center ledge (x = 27..31, z = 28..33, gy = 16..20)
  const shrooms = [
    { cx: 28, cz: 29, h: 3, r: 2.1 },
    { cx: 30, cz: 32, h: 2, r: 1.8 },
    { cx: 27, cz: 33, h: 2, r: 1.6 },
  ];
  for (const sh of shrooms) {
    // Pale dried mushroom stalk
    for (let dy = 0; dy < sh.h; dy += 1) {
      setSafe(g, sh.cx, 16 + dy, sh.cz, pal.shroomStem(sh.cx, 16 + dy, sh.cz), 'matte_voxel');
    }
    // Dried umber-ochre mushroom cap
    const capY = 16 + sh.h;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > sh.r) continue;
        const x = sh.cx + dx;
        const z = sh.cz + dz;
        setSafe(g, x, capY, z, r < 1.0 ? pal.shroomCapLight(x, capY, z) : pal.shroomCapDark(x, capY, z), 'matte_voxel');
      }
    }
  }

  // 3. Forged-iron lantern cage housing a glowing ghostly-green fluorite crystal core (gy = 16..27)
  const lx = 34;
  const lz = 30;
  // Heavy forged-iron lantern base plate (gy = 16..17)
  for (let y = 16; y <= 17; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        setSafe(g, lx + dx, y, lz + dz, y === 17 ? pal.ironEdge(lx + dx, y, lz + dz) : pal.ironForged(lx + dx, y, lz + dz), 'metallic_forged');
      }
    }
  }
  // Four corner forged-iron cage posts (gy = 18..23)
  for (let y = 18; y <= 23; y += 1) {
    for (const sx of [-2, 2]) {
      for (const sz of [-2, 2]) {
        setSafe(g, lx + sx, y, lz + sz, pal.ironForged(lx + sx, y, lz + sz), 'metallic_forged');
      }
    }
  }
  // Glowing ghostly-green faceted fluorite crystal core inside lantern (gy = 18..23)
  for (let y = 18; y <= 23; y += 1) {
    const rCore = (y === 18 || y === 23) ? 1.1 : 1.75;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rCore) continue;
        const x = lx + dx;
        const z = lz + dz;
        const col = d < 0.85 && y >= 19 && y <= 22
          ? pal.fluoriteBright(x, y, z)
          : pal.fluoriteGreen(x, y, z);
        setSafe(g, x, y, z, col, 'emissive_glow');
      }
    }
  }
  // Stepped forged-iron pyramid lantern roof cap & carrying ring bail (gy = 24..28)
  for (let y = 24; y <= 26; y += 1) {
    const half = 3 - (y - 24);
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        setSafe(g, lx + dx, y, lz + dz, y === 26 ? pal.ironEdge(lx + dx, y, lz + dz) : pal.ironForged(lx + dx, y, lz + dz), 'metallic_forged');
      }
    }
  }
  // Forged-iron carrying bail loop on top of lantern (gy = 27..28)
  setSafe(g, lx - 1, 27, lz, pal.ironEdge(lx - 1, 27, lz), 'metallic_forged');
  setSafe(g, lx + 1, 27, lz, pal.ironEdge(lx + 1, 27, lz), 'metallic_forged');
  setSafe(g, lx, 28, lz, pal.ironEdge(lx, 28, lz), 'metallic_forged');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneBase: paint('plaster', 0x6b706b),
    stoneDark: paint('plaster', 0x454a46),

    barkBase: paint('timber', 0x4d3524),
    barkLight: paint('timber', 0x6b4c35),
    barkDeep: paint('timber', 0x2b1b11),

    heartwoodBase: paint('timber', 0x8a5e39),
    heartwoodWarm: paint('timber', 0xa8784d),
    shingleBase: paint('timber', 0x593d28),
    shingleDark: paint('timber', 0x382416),

    mossBright: paint('plaster', 0x4e853c),
    mossDeep: paint('plaster', 0x2b5424),

    antlerWhite: paint('plaster', 0xf2ede0),
    antlerIvory: paint('plaster', 0xd9d0bd),
    antlerTip: paint('plaster', 0xfcfaf2),

    pineconeScale: paint('timber', 0x7d4c26),
    pineconeDark: paint('timber', 0x422410),
    shroomStem: paint('plaster', 0xd6c4a1),
    shroomCapLight: paint('timber', 0x9c6533),
    shroomCapDark: paint('timber', 0x5c3618),

    ironForged: paint('metal', 0x282d36),
    ironEdge: paint('metal', 0x566070),

    fluoriteGreen: paint('glaze', 0x2de07d),
    fluoriteBright: paint('glaze', 0xa6ffd0),
    runeEmerald: paint('glaze', 0x38d97c),
  };

  // 1. Mossy flagstone plinth & hollowed ancient oak stump shrine grounded at gy = 0
  buildHollowOakStumpShrine(g, pal);

  // 2. Cedar-shingle gable hood & sweeping snow-white shed stag antlers
  buildRoofHoodAndShedAntlers(g, pal);

  // 3. Woodland offerings (pinecones, dried mushrooms) & glowing green fluorite lantern
  buildOfferingsAndFluoriteLantern(g, pal);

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
  min: Object.freeze({ x: -0.52, y: 0, z: -0.43 }),
  max: Object.freeze({ x: 0.52, y: 1.34, z: 0.43 }),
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
    tag: 'relic_shrine',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '鹿角守林龛',
  nameEn: 'Hollow-Oak Shed-Antler Forester Shrine',
  lore: '老橡树桩掏空修筑的林人木龛，以青苔石台与盘根稳固落地，顶覆杉木瓦棚并冠以洁白自然脱落的雄鹿双角；龛内刻林灵符印，龛前奉着松果、干菌与锻铁提架幽绿萤石灯。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'shrine', 'forester', 'antler', 'hollow_oak', 'fluorite_lantern']),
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
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'emissive_glow', 'emissive_rune']),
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
